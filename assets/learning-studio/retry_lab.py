"""Run with python3 retry_lab.py. Uses only fictional data in memory.

One student, one session choice per request. The caller reuses a request
ID on retries and chooses a fresh ID for a separate registration.
The lab models sequential requests, not concurrent clients or network I/O.
"""

import sqlite3
from contextlib import closing


class Conflict(ValueError):
    """A retry changed the original request."""


def register(db, key, session, *, deduplicate, failure=None):
    if not key or not session:
        raise ValueError("Both fields are required")
    if failure == "before":
        raise TimeoutError("No reply")
    with db:
        if deduplicate:
            prior = db.execute(
                "SELECT id, session FROM booking WHERE request_id = ?", (key,)
            ).fetchone()
            if prior:
                if prior[1] != session:
                    raise Conflict("Same request ID, different session")
                return prior[0]
        receipt = db.execute(
            "INSERT INTO booking(request_id, session) VALUES (?, ?)", (key, session)
        ).lastrowid
    # The transaction has committed. Only the reply goes missing.
    if failure == "after":
        raise TimeoutError("No reply")
    return receipt


def rows(db):
    return db.execute("SELECT id, request_id, session FROM booking ORDER BY id").fetchall()


def check(actual, expected):
    if actual != expected:
        raise AssertionError(f"Expected {expected!r}, got {actual!r}")


def experiment(deduplicate, failure):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE booking(id INTEGER PRIMARY KEY, request_id TEXT NOT NULL, session TEXT NOT NULL)")
        if deduplicate:
            db.execute("CREATE UNIQUE INDEX one_request ON booking(request_id)")

        def submit(key="A", session="morning", fail=None):
            return register(db, key, session, deduplicate=deduplicate, failure=fail)

        first = [(1, "A", "morning")]
        try:
            submit(fail=failure)
        except TimeoutError:
            before = rows(db)
        else:
            raise AssertionError("Expected the first call to time out")
        check(before, [] if failure == "before" else first)

        receipt = submit()
        duplicate = failure == "after" and not deduplicate
        expected = first + ([(2, "A", "morning")] if duplicate else [])
        check(rows(db), expected)
        check(receipt, len(expected))
        mode = "reuse ID" if deduplicate else "insert each time"
        print(f"{mode:<17} {failure:<7} {len(before):>6} {len(rows(db)):>6} {receipt:>8}")

        if deduplicate:
            check(submit(), 1)
            try:
                submit(session="afternoon")
            except Conflict:
                check(rows(db), first)
            else:
                raise AssertionError("Changed session should conflict")
            check(submit(key="B"), 2)
            check(rows(db), first + [(2, "B", "morning")])


if __name__ == "__main__":
    print("Rows before and after one retry. Loss is relative to the write.")
    print("Strategy          Loss    Before  After  Receipt")
    for strategy in (False, True):
        for loss in ("before", "after"):
            experiment(strategy, loss)
    print("Checks passed, including the intentional duplicate in the unguarded case.")
