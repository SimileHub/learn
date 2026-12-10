import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone

from .models import Task, TaskCreate

DEFAULT_DB = "tasks.db"


def db_path() -> str:
    return os.getenv("TASKS_DB", DEFAULT_DB)


@contextmanager
def db():
    conn = sqlite3.connect(db_path())
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    with db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                done INTEGER NOT NULL DEFAULT 0,
                priority TEXT NOT NULL DEFAULT 'medium',
                created_at TEXT NOT NULL
            )
            """
        )


def _to_task(row: sqlite3.Row) -> Task:
    return Task(
        id=row["id"],
        title=row["title"],
        done=bool(row["done"]),
        priority=row["priority"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


def list_tasks(
    done: bool | None = None,
    limit: int = 50,
    offset: int = 0,
) -> list[Task]:
    sql = "SELECT * FROM tasks"
    params: list[object] = []

    if done is not None:
        sql += " WHERE done = ?"
        params.append(1 if done else 0)

    sql += " ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])

    with db() as conn:
        rows = conn.execute(sql, params).fetchall()
    return [_to_task(row) for row in rows]


def get_task(task_id: int) -> Task | None:
    with db() as conn:
        row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    return _to_task(row) if row else None


def create_task(payload: TaskCreate) -> Task:
    now = datetime.now(timezone.utc).isoformat()
    with db() as conn:
        cursor = conn.execute(
            "INSERT INTO tasks (title, done, priority, created_at) VALUES (?, ?, ?, ?)",
            (payload.title, int(payload.done), payload.priority, now),
        )
        row = conn.execute(
            "SELECT * FROM tasks WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    return _to_task(row)


def update_task(task_id: int, changes: dict[str, object]) -> Task | None:
    if not changes:
        return get_task(task_id)

    fields: list[str] = []
    values: list[object] = []
    for key, value in changes.items():
        fields.append(f"{key} = ?")
        values.append(int(value) if key == "done" else value)

    values.append(task_id)
    with db() as conn:
        conn.execute(
            f"UPDATE tasks SET {', '.join(fields)} WHERE id = ?",
            values,
        )
        row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    return _to_task(row) if row else None


def delete_task(task_id: int) -> bool:
    with db() as conn:
        cursor = conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    return cursor.rowcount > 0
