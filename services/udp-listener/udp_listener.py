"""CityLinks UDP sensor listener.

Receives plain-text UDP packets from bin sensor gateways and updates the
corresponding row in the PostgreSQL `trash_bins` table:

    "full" | "half" | "empty"   -> trash_bins.status     (fill level, via LoRa)
    "true" | "false"            -> trash_bins.fire_alarm (via 433 MHz link)

All configuration comes from environment variables (see .env.example);
no credentials or deployment specifics are hardcoded.

Configuration and the psycopg2 import happen when the listener starts, not
at import time, so the packet parsing and database-update logic can be
unit-tested without a database driver or credentials present.
"""

import os
import socket
import sys
import traceback

STATUS_MESSAGES = ("full", "half", "empty")
FIRE_ALARM_MESSAGES = ("true", "false")

connection_pool = None


def parse_message(message):
    """Parse a gateway packet into a (column, value) update, or None.

    Gateways may pad packets with whitespace or a trailing NUL byte, and
    casing is not guaranteed, so normalize before matching.
    """
    normalized = message.strip().strip("\x00").strip().lower()
    if normalized in STATUS_MESSAGES:
        return ("status", normalized)
    if normalized in FIRE_ALARM_MESSAGES:
        return ("fire_alarm", normalized == "true")
    return None


def _required_env(name):
    value = os.environ.get(name)
    if not value:
        raise SystemExit(f"Missing required environment variable: {name}")
    return value


def init_db_pool():
    """Initialize PostgreSQL connection pool from environment variables."""
    global connection_pool

    db_host = os.environ.get("DB_HOST", "127.0.0.1")
    db_name = os.environ.get("DB_NAME", "bin_db")
    db_user = os.environ.get("DB_USER", "postgres")
    db_password = _required_env("DB_PASSWORD")

    try:
        db_port = int(os.environ.get("DB_PORT", "5432"))
        import psycopg2.pool

        print(f"Attempting to connect to PostgreSQL at {db_host}:{db_port}")
        print(f"Database: {db_name}, User: {db_user}")
        connection_pool = psycopg2.pool.SimpleConnectionPool(
            1, 10,
            host=db_host,
            port=db_port,
            database=db_name,
            user=db_user,
            password=db_password,
        )
        if connection_pool:
            print("PostgreSQL connection pool created successfully")
            return True
    except Exception as e:
        print(f"Failed to create connection pool: {e}")
        print(f"Error type: {type(e).__name__}")
        return False


def update_database(message, target_id, pool=None):
    """Update the trash_bins table based on the received message.

    Returns True only when a row was actually updated, so a dropped
    packet (no pool, unknown message, database error, or a target id
    that matches no bin) is never reported as a success.
    """
    pool = pool if pool is not None else connection_pool
    if not pool:
        print("Connection pool not available, skipping database update")
        return False

    parsed = parse_message(message)
    if parsed is None:
        print(f"Unknown message type: '{message.strip().lower()}' - ignoring")
        return False
    column, value = parsed
    print(f"Processing message: '{message.strip().lower()}'")

    conn = None
    broken = False
    try:
        conn = pool.getconn()
        cursor = conn.cursor()
        try:
            # `column` only ever comes from parse_message's fixed set.
            query = f"UPDATE trash_bins SET {column} = %s WHERE id = %s"
            cursor.execute(query, (value, target_id))
            print(f"Updating {column} to: {value!r}")
            rows_affected = cursor.rowcount
            conn.commit()
            print(f"Rows affected: {rows_affected}")
        finally:
            cursor.close()
        if rows_affected == 0:
            # A mistyped TARGET_BIN_ID would otherwise look exactly
            # like a successful update while every reading is lost.
            print(f"Warning: no trash_bins row with id {target_id!r}; "
                  "packet not recorded")
            return False
        print("Database updated successfully")
        return True
    except Exception as e:
        print(f"Database error: {e}")
        print(f"Error type: {type(e).__name__}")
        traceback.print_exc()
        if conn is not None:
            try:
                conn.rollback()
                print("Transaction rolled back")
            except Exception:
                # A connection that cannot even roll back is dead; do not
                # return it to the pool for the next packet to reuse.
                broken = True
    finally:
        if conn is not None:
            pool.putconn(conn, close=broken or bool(getattr(conn, "closed", 0)))
    return False


def main():
    """Listen for UDP packets and apply them to the database."""
    # UUID of the trash_bins row these packets update (single-bin pilot).
    # TODO: include the bin id in the packet payload to support multiple bins.
    target_id = _required_env("TARGET_BIN_ID")
    udp_ip = os.environ.get("UDP_IP", "0.0.0.0")
    try:
        udp_port = int(os.environ.get("UDP_PORT", "53727"))
    except ValueError:
        print(f"Invalid UDP_PORT: {os.environ.get('UDP_PORT')!r}")
        return 2

    print("Starting UDP to PostgreSQL listener...")
    if not init_db_pool():
        # Listening without a database would silently drop every
        # packet for as long as the process stays up. Exit nonzero
        # instead so a supervisor restarts us once the DB is back.
        print("Database unavailable; not listening, exiting")
        return 1

    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.bind((udp_ip, udp_port))
        print(f"Listening for UDP packets on {udp_ip}:{udp_port}")
        print(f"Target bin ID: {target_id}")
        print("Accepting messages:")
        print("  - Status: 'full', 'half', 'empty'")
        print("  - Fire Alarm: 'true', 'false'")
        print("Press Ctrl+C to stop")
    except Exception as e:
        print(f"Failed to create UDP socket: {e}")
        print(f"Error type: {type(e).__name__}")
        if connection_pool:
            connection_pool.closeall()
        return 1

    try:
        while True:
            try:
                data, addr = sock.recvfrom(1024)
                message = data.decode("utf-8").strip()
                print(f"\n--- New packet received from {addr}: '{message}' ---")
                update_database(message, target_id)
            except Exception as e:
                print(f"Error processing packet: {e}")
                print(f"Error type: {type(e).__name__}")
                traceback.print_exc()
    except KeyboardInterrupt:
        print("\nStopping listener...")
    finally:
        sock.close()
        if connection_pool:
            connection_pool.closeall()
        print("Closed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
