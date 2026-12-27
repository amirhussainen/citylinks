"""Tests for udp_listener packet parsing and database updates.

Run from this directory:  python3 -m unittest test_udp_listener -v
No psycopg2 or database is needed; a fake pool stands in for PostgreSQL.
"""

import unittest

import udp_listener


class FakeCursor:
    def __init__(self, conn):
        self.conn = conn
        self.rowcount = 1
        self.closed = False

    def execute(self, query, params):
        if self.conn.fail_execute:
            raise RuntimeError("connection lost")
        self.conn.executed.append((query, params))

    def close(self):
        self.closed = True


class FakeConnection:
    def __init__(self, fail_execute=False, fail_rollback=False):
        self.executed = []
        self.committed = False
        self.rolled_back = False
        self.closed = 0
        self.fail_execute = fail_execute
        self.fail_rollback = fail_rollback
        self.cursor_obj = FakeCursor(self)

    def cursor(self):
        return self.cursor_obj

    def commit(self):
        self.committed = True

    def rollback(self):
        if self.fail_rollback:
            raise RuntimeError("connection already closed")
        self.rolled_back = True


class FakePool:
    def __init__(self, conn):
        self.conn = conn
        self.returned = []

    def getconn(self):
        return self.conn

    def putconn(self, conn, close=False):
        self.returned.append((conn, close))


class ParseMessageTest(unittest.TestCase):
    def test_status_messages(self):
        for message in ("full", "half", "empty"):
            self.assertEqual(
                udp_listener.parse_message(message), ("status", message)
            )

    def test_fire_alarm_messages(self):
        self.assertEqual(
            udp_listener.parse_message("true"), ("fire_alarm", True)
        )
        self.assertEqual(
            udp_listener.parse_message("false"), ("fire_alarm", False)
        )

    def test_normalizes_case_whitespace_and_nul_padding(self):
        self.assertEqual(
            udp_listener.parse_message("  FULL\r\n"), ("status", "full")
        )
        self.assertEqual(
            udp_listener.parse_message("half\x00"), ("status", "half")
        )
        self.assertEqual(
            udp_listener.parse_message(" True \x00"), ("fire_alarm", True)
        )

    def test_unknown_messages(self):
        for message in ("", "full!", "1", "on", "full half"):
            self.assertIsNone(udp_listener.parse_message(message))


class UpdateDatabaseTest(unittest.TestCase):
    def run_update(self, message, conn=None):
        conn = conn or FakeConnection()
        pool = FakePool(conn)
        udp_listener.update_database(message, "bin-1", pool=pool)
        return conn, pool

    def test_status_update_commits_and_returns_connection(self):
        conn, pool = self.run_update("full")
        self.assertEqual(
            conn.executed,
            [("UPDATE trash_bins SET status = %s WHERE id = %s",
              ("full", "bin-1"))],
        )
        self.assertTrue(conn.committed)
        self.assertTrue(conn.cursor_obj.closed)
        self.assertEqual(pool.returned, [(conn, False)])

    def test_fire_alarm_update(self):
        conn, _ = self.run_update("false")
        self.assertEqual(
            conn.executed,
            [("UPDATE trash_bins SET fire_alarm = %s WHERE id = %s",
              (False, "bin-1"))],
        )

    def test_unknown_message_never_touches_database(self):
        conn, pool = self.run_update("garbage")
        self.assertEqual(conn.executed, [])
        self.assertFalse(conn.committed)
        self.assertEqual(pool.returned, [])

    def test_database_error_rolls_back_and_closes_cursor(self):
        conn, pool = self.run_update(
            "full", FakeConnection(fail_execute=True)
        )
        self.assertTrue(conn.rolled_back)
        self.assertTrue(conn.cursor_obj.closed)
        self.assertEqual(pool.returned, [(conn, False)])

    def test_dead_connection_is_not_returned_to_pool(self):
        conn, pool = self.run_update(
            "full", FakeConnection(fail_execute=True, fail_rollback=True)
        )
        self.assertEqual(pool.returned, [(conn, True)])


if __name__ == "__main__":
    unittest.main()
