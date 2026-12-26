"""CityLinks UDP sensor listener.

Receives plain-text UDP packets from bin sensor gateways and updates the
corresponding row in the PostgreSQL `trash_bins` table:

    "full" | "half" | "empty"   -> trash_bins.status     (fill level, via LoRa)
    "true" | "false"            -> trash_bins.fire_alarm (via 433 MHz link)

All configuration comes from environment variables (see .env.example);
no credentials or deployment specifics are hardcoded.
"""

import os
import socket

import psycopg2
from psycopg2 import pool

# PostgreSQL connection (FILL_ME via environment, see .env.example)
DB_HOST = os.environ.get("DB_HOST", "127.0.0.1")
DB_PORT = int(os.environ.get("DB_PORT", "5432"))
DB_NAME = os.environ.get("DB_NAME", "bin_db")
DB_USER = os.environ.get("DB_USER", "postgres")
DB_PASSWORD = os.environ["DB_PASSWORD"]  # required, no default

# UDP configuration
UDP_IP = os.environ.get("UDP_IP", "0.0.0.0")
UDP_PORT = int(os.environ.get("UDP_PORT", "53727"))

# UUID of the trash_bins row these packets update (single-bin pilot setup).
# TODO: include the bin id in the packet payload to support multiple bins.
TARGET_ID = os.environ["TARGET_BIN_ID"]  # required, no default

connection_pool = None


def init_db_pool():
    """Initialize PostgreSQL connection pool."""
    global connection_pool
    try:
        print(f"Attempting to connect to PostgreSQL at {DB_HOST}:{DB_PORT}")
        print(f"Database: {DB_NAME}, User: {DB_USER}")
        connection_pool = psycopg2.pool.SimpleConnectionPool(
            1, 10,
            host=DB_HOST,
            port=DB_PORT,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASSWORD,
        )
        if connection_pool:
            print("PostgreSQL connection pool created successfully")
            return True
    except Exception as e:
        print(f"Failed to create connection pool: {e}")
        print(f"Error type: {type(e).__name__}")
        return False


def update_database(message):
    """Update the trash_bins table based on the received message."""
    if not connection_pool:
        print("Connection pool not available, skipping database update")
        return

    conn = None
    try:
        conn = connection_pool.getconn()
        cursor = conn.cursor()

        message_lower = message.lower()
        print(f"Processing message: '{message_lower}'")

        if message_lower in ["full", "half", "empty"]:
            # Status update from LoRa
            query = "UPDATE trash_bins SET status = %s WHERE id = %s"
            cursor.execute(query, (message_lower, TARGET_ID))
            print(f"Updating status to: '{message_lower}'")

        elif message_lower in ["true", "false"]:
            # Fire alarm update from 433MHz
            fire_alarm_value = message_lower == "true"
            query = "UPDATE trash_bins SET fire_alarm = %s WHERE id = %s"
            cursor.execute(query, (fire_alarm_value, TARGET_ID))
            print(f"Updating fire_alarm to: {fire_alarm_value}")

        else:
            print(f"Unknown message type: '{message_lower}' - ignoring")
            cursor.close()
            return

        conn.commit()
        print(f"Rows affected: {cursor.rowcount}")
        cursor.close()
        print("Database updated successfully")

    except Exception as e:
        print(f"Database error: {e}")
        print(f"Error type: {type(e).__name__}")
        import traceback
        traceback.print_exc()
        if conn:
            conn.rollback()
            print("Transaction rolled back")
    finally:
        if conn:
            connection_pool.putconn(conn)


def main():
    """Listen for UDP packets and apply them to the database."""
    print("Starting UDP to PostgreSQL listener...")
    init_db_pool()

    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.bind((UDP_IP, UDP_PORT))
        print(f"Listening for UDP packets on {UDP_IP}:{UDP_PORT}")
        print(f"Target bin ID: {TARGET_ID}")
        print("Accepting messages:")
        print("  - Status: 'full', 'half', 'empty'")
        print("  - Fire Alarm: 'true', 'false'")
        print("Press Ctrl+C to stop")
    except Exception as e:
        print(f"Failed to create UDP socket: {e}")
        print(f"Error type: {type(e).__name__}")
        return

    try:
        while True:
            try:
                data, addr = sock.recvfrom(1024)
                message = data.decode("utf-8").strip()
                print(f"\n--- New packet received from {addr}: '{message}' ---")
                update_database(message)
            except Exception as e:
                print(f"Error processing packet: {e}")
                print(f"Error type: {type(e).__name__}")
                import traceback
                traceback.print_exc()
    except KeyboardInterrupt:
        print("\nStopping listener...")
    finally:
        sock.close()
        if connection_pool:
            connection_pool.closeall()
        print("Closed")


if __name__ == "__main__":
    main()
