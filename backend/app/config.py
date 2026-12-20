"""Application configuration loaded cleanly from environment variables."""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
# In Docker, data/profile.json lives directly under /app (BASE_DIR); locally it lives one level up.
PROJECT_ROOT = BASE_DIR if (BASE_DIR / "data" / "profile.json").exists() else BASE_DIR.parent
load_dotenv(PROJECT_ROOT / ".env")
load_dotenv(BASE_DIR / ".env")


def _resolve_dir(env_name: str, fallback: Path) -> Path:
    val = os.getenv(env_name, "").strip()
    return Path(val).resolve() if val else fallback


def _safe_int(env_name: str, default: int) -> int:
    raw = os.getenv(env_name, "").strip()
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    app_env: str = os.getenv("APP_ENV", "development")
    data_dir: Path = _resolve_dir("DATA_DIR", PROJECT_ROOT / "data")
    rag_storage_dir: Path = _resolve_dir("RAG_STORAGE_DIR", PROJECT_ROOT / "rag_storage")
    database_url: str = os.getenv("DATABASE_URL", f"sqlite:///{(PROJECT_ROOT / 'data' / 'portfolio.db').as_posix()}")

    cors_origins: tuple[str, ...] = tuple(
        o.strip()
        for o in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:80,http://localhost",
        ).split(",")
        if o.strip()
    )

    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "").strip()
    openai_model: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()
    use_lightrag_lib: bool = os.getenv("USE_LIGHTRAG_LIB", "false").lower() == "true"

    chat_rate_limit_per_min: int = _safe_int("CHAT_RATE_LIMIT_PER_MIN", 12)
    contact_rate_limit_per_min: int = _safe_int("CONTACT_RATE_LIMIT_PER_MIN", 5)
    max_chat_chars: int = _safe_int("MAX_CHAT_CHARS", 600)

    contact_to_email: str = os.getenv("CONTACT_TO_EMAIL", "prashanthkolla2003@gmail.com").strip()
    resend_api_key: str = os.getenv("RESEND_API_KEY", "").strip()
    smtp_host: str = os.getenv("SMTP_HOST", "").strip()
    smtp_port: int = _safe_int("SMTP_PORT", 587)
    smtp_user: str = os.getenv("SMTP_USER", "").strip()
    smtp_pass: str = os.getenv("SMTP_PASS", "").strip()
    turnstile_secret_key: str = os.getenv("TURNSTILE_SECRET_KEY", "").strip()
    admin_token: str = os.getenv("ADMIN_TOKEN", "").strip()


settings = Settings()
