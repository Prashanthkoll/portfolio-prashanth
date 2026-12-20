"""Persistent storage for inquiries & optional cloud content overrides.

Supports:
- PostgreSQL (Neon / Supabase / Render) whenever DATABASE_URL starts with postgres:// or postgresql://
- SQLite zero-config default for local dev & VPS Docker Compose
"""
from __future__ import annotations

import json
import logging
import sqlite3
import time
from collections import defaultdict, deque
from pathlib import Path
from typing import Any

from .config import settings

logger = logging.getLogger("portfolio.storage")


def is_postgres_url(url: str) -> bool:
    return url.startswith("postgres://") or url.startswith("postgresql://")


def _normalize_pg_url(url: str) -> str:
    if url.startswith("postgres://"):
        return "postgresql://" + url[len("postgres://"):]
    return url


def _sqlite_path() -> Path:
    url = settings.database_url
    if url.startswith("sqlite:///"):
        p = Path(url.replace("sqlite:///", "", 1))
    else:
        p = settings.data_dir / "portfolio.db"
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


class ContactStore:
    def __init__(self) -> None:
        self.use_pg = is_postgres_url(settings.database_url)
        self.pg_url = _normalize_pg_url(settings.database_url) if self.use_pg else ""
        self.db_path: Path | None = None
        self._init_schema()

    def _ensure_sqlite_path(self) -> Path:
        if self.db_path is None:
            self.db_path = _sqlite_path()
        return self.db_path

    def _pg_connect(self):
        import psycopg  # type: ignore

        return psycopg.connect(self.pg_url, connect_timeout=10)

    def _sqlite_connect(self) -> sqlite3.Connection:
        return sqlite3.connect(self._ensure_sqlite_path(), timeout=10)

    def _init_schema(self) -> None:
        if self.use_pg:
            try:
                with self._pg_connect() as conn:
                    with conn.cursor() as cur:
                        cur.execute(
                            """
                            CREATE TABLE IF NOT EXISTS inquiries (
                                id SERIAL PRIMARY KEY,
                                inquiry_type TEXT NOT NULL,
                                name TEXT NOT NULL,
                                email TEXT NOT NULL,
                                company TEXT DEFAULT '',
                                services_json TEXT DEFAULT '[]',
                                budget TEXT DEFAULT '',
                                timeline TEXT DEFAULT '',
                                message TEXT NOT NULL,
                                created_at TIMESTAMPTZ DEFAULT NOW()
                            )
                            """
                        )
                        cur.execute(
                            """
                            CREATE TABLE IF NOT EXISTS content_overrides (
                                file_key TEXT PRIMARY KEY,
                                content TEXT NOT NULL,
                                updated_at TIMESTAMPTZ DEFAULT NOW()
                            )
                            """
                        )
                    conn.commit()
                logger.info("Storage backend ready: postgresql")
                return
            except Exception as exc:
                # Never crash startup if cloud DB is temporarily unreachable; fall back cleanly
                logger.warning("PostgreSQL init failed (%s); falling back to SQLite.", type(exc).__name__)
                self.use_pg = False

        with self._sqlite_connect() as conn:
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
        logger.info("Storage backend ready: sqlite (%s)", self.db_path)

    def save_inquiry(self, payload: dict[str, Any]) -> int:
        args = (
            payload["inquiry_type"],
            payload["name"],
            payload["email"],
            payload.get("company", ""),
            json.dumps(payload.get("services", [])),
            payload.get("budget", ""),
            payload.get("timeline", ""),
            payload["message"],
        )
        if self.use_pg:
            with self._pg_connect() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO inquiries
                            (inquiry_type, name, email, company, services_json, budget, timeline, message)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                        RETURNING id
                        """,
                        args,
                    )
                    new_id = int(cur.fetchone()[0])
                conn.commit()
                return new_id

        with self._sqlite_connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO inquiries
                    (inquiry_type, name, email, company, services_json, budget, timeline, message)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                args,
            )
            conn.commit()
            return int(cur.lastrowid)

    def count_inquiries(self) -> int:
        if self.use_pg:
            with self._pg_connect() as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT COUNT(*) FROM inquiries")
                    return int(cur.fetchone()[0])
        with self._sqlite_connect() as conn:
            row = conn.execute("SELECT COUNT(*) FROM inquiries").fetchone()
            return int(row[0]) if row else 0

    def list_inquiries(self, limit: int = 100) -> list[dict[str, Any]]:
        if self.use_pg:
            with self._pg_connect() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT id, inquiry_type, name, email, company, services_json, budget, timeline, message, created_at
                        FROM inquiries ORDER BY id DESC LIMIT %s
                        """,
                        (limit,),
                    )
                    cols = [d.name for d in cur.description]
                    out: list[dict[str, Any]] = []
                    for row in cur.fetchall():
                        item = dict(zip(cols, row))
                        item["created_at"] = str(item["created_at"])
                        try:
                            item["services"] = json.loads(item.pop("services_json") or "[]")
                        except Exception:
                            item["services"] = []
                        out.append(item)
                    return out

        with self._sqlite_connect() as conn:
            conn.row_factory = sqlite3.Row
            rows = conn.execute(
                """
                SELECT id, inquiry_type, name, email, company, services_json, budget, timeline, message, created_at
                FROM inquiries ORDER BY id DESC LIMIT ?
                """,
                (limit,),
            ).fetchall()
            out = []
            for r in rows:
                item = dict(r)
                try:
                    item["services"] = json.loads(item.pop("services_json") or "[]")
                except Exception:
                    item["services"] = []
                out.append(item)
            return out

    def delete_inquiry(self, inquiry_id: int) -> bool:
        if self.use_pg:
            with self._pg_connect() as conn:
                with conn.cursor() as cur:
                    cur.execute("DELETE FROM inquiries WHERE id = %s", (inquiry_id,))
                    deleted = cur.rowcount > 0
                conn.commit()
                return deleted
        with self._sqlite_connect() as conn:
            cur = conn.execute("DELETE FROM inquiries WHERE id = ?", (inquiry_id,))
            conn.commit()
            return cur.rowcount > 0

    def backend_name(self) -> str:
        return "postgresql" if self.use_pg else "sqlite"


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
