"""Dynamic portfolio data loader with automatic mtime-based hot reload & privacy redaction."""
from __future__ import annotations

import hashlib
import json
import re
from typing import Any

from .config import settings

PHONE_RE = re.compile(r"\+?\d[\d\s\-]{8,14}\d")
WATCHED_FILES = ("profile.json", "projects.json", "videos.json", "services.json", "services.md", "stories.md")

_cached_version: str = ""
_cached_bundle: dict[str, Any] | None = None


def _read_json(name: str, default: Any) -> Any:
    path = settings.data_dir / name
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def _read_text(name: str, default: str = "") -> str:
    path = settings.data_dir / name
    if not path.exists():
        return default
    return path.read_text(encoding="utf-8")


def data_version() -> str:
    """Lightweight stat()-based version hash across data/ files (updates instantly on edit)."""
    h = hashlib.sha1()
    for name in WATCHED_FILES:
        p = settings.data_dir / name
        if p.exists():
            st = p.stat()
            h.update(f"{name}:{st.st_mtime_ns}:{st.st_size};".encode("utf-8"))
        else:
            h.update(f"{name}:missing;".encode("utf-8"))
    return h.hexdigest()[:16]


def load_portfolio_bundle() -> dict[str, Any]:
    global _cached_version, _cached_bundle
    current = data_version()
    if _cached_bundle is not None and current == _cached_version:
        return _cached_bundle

    profile: dict[str, Any] = _read_json("profile.json", {})
    projects_data: dict[str, Any] = _read_json("projects.json", {"projects": [], "total_repos": 0})
    videos_data: dict[str, Any] = _read_json("videos.json", {"videos": []})
    services_data: dict[str, Any] = _read_json("services.json", {"services": [], "process_steps": []})
    services_md = _read_text("services.md", "")
    stories_md = _read_text("stories.md", "")

    public_profile = dict(profile)
    if not public_profile.get("show_phone_publicly", False):
        public_profile["phone"] = ""

    published_videos = [v for v in videos_data.get("videos", []) if v.get("published")]

    _cached_bundle = {
        "version": current,
        "profile": public_profile,
        "projects_meta": {
            "username": projects_data.get("username", "prashanthkoll"),
            "synced_at": projects_data.get("synced_at", ""),
            "github_repo_count": projects_data.get("github_repo_count", projects_data.get("total_repos", 0)),
            "total_repos": projects_data.get("total_repos", len(projects_data.get("projects", []))),
        },
        "projects": projects_data.get("projects", []),
        "videos": published_videos,
        "services": services_data.get("services", []),
        "process_steps": services_data.get("process_steps", []),
        "services_md": PHONE_RE.sub("[phone hidden]", services_md),
        "stories_md": PHONE_RE.sub("[phone hidden]", stories_md),
    }
    _cached_version = current
    return _cached_bundle


def clear_portfolio_cache() -> None:
    global _cached_version, _cached_bundle
    _cached_version = ""
    _cached_bundle = None
