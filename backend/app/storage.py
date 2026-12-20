"""Contact inquiry persistence (SQLite zero-config default) + sliding-window rate limiter."""
from __future__ import annotations

import json
import sqlite3
import time
from collections import defaultdict, deque
from pathlib import Path
from typing import Any

from .config import settings


def _sqlite_path() -> Path:
    url = settings.database_url
    if url.startswith("sqlite:///"):
        p = Path(url.replace("sqlite:///", "", 1))
    else:
        # Fallback path if postgres driver isn't installed in lean mode
        p = settings.data_dir / "portfolio.db"
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


class ContactStore:
    def __init__(self) -> None:
        self.db_path = _sqlite_path()
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        return sqlite3.connect(self.db_path, timeout=10)

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS inquiries (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    inquiry_type TEXT NOT NULL,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL,
                    company TEXT,
                    services_json TEXT,
                    budget TEXT,
                    timeline TEXT,
                    message TEXT NOT NULL,
                    created_at TEXT DEFAULT (datetime('now'))
                )
                """
            )
            conn.commit()

    def save_inquiry(self, payload: dict[str, Any]) -> int:
        with self._connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO inquiries
                    (inquiry_type, name, email, company, services_json, budget, timeline, message)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    payload["inquiry_type"],
                    payload["name"],
                    payload["email"],
                    payload.get("company", ""),
                    json.dumps(payload.get("services", [])),
                    payload.get("budget", ""),
                    payload.get("timeline", ""),
                    payload["message"],
                ),
            )
            conn.commit()
            return int(cur.lastrowid)

    def count_inquiries(self) -> int:
        with self._connect() as conn:
            row = conn.execute("SELECT COUNT(*) FROM inquiries").fetchone()
            return int(row[0]) if row else 0

    def list_inquiries(self, limit: int = 100) -> list[dict[str, Any]]:
        with self._connect() as conn:
            conn.row_factory = sqlite3.Row
            rows = conn.execute(
                """
                SELECT id, inquiry_type, name, email, company, services_json, budget, timeline, message, created_at
                FROM inquiries ORDER BY id DESC LIMIT ?
                """,
                (limit,),
            ).fetchall()
            out: list[dict[str, Any]] = []
            for r in rows:
                item = dict(r)
                try:
                    item["services"] = json.loads(item.pop("services_json") or "[]")
                except Exception:
                    item["services"] = []
                out.append(item)
            return out

    def delete_inquiry(self, inquiry_id: int) -> bool:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM inquiries WHERE id = ?", (inquiry_id,))
            conn.commit()
            return cur.rowcount > 0


class RateLimiter:
    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str, max_per_min: int) -> bool:
        now = time.monotonic()
        window = self._hits[key]
        while window and now - window[0] > 60.0:
            window.popleft()
        if len(window) >= max_per_min:
            return False
        window.append(now)
        return True


contact_store = ContactStore()
rate_limiter = RateLimiter()
