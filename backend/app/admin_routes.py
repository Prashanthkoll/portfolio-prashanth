"""Protected /api/admin/* endpoints for live content editing, inbox & GitHub sync.

Security rules:
- Fail-closed: returns 503 if ADMIN_TOKEN is not configured in .env.
- Constant-time bearer token check + per-IP failure rate limiting.
- Strict allowlist of editable data/ files (zero arbitrary path access).
"""
from __future__ import annotations

import json
import secrets
import subprocess
import sys
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field

from .config import PROJECT_ROOT, settings
from .data_loader import clear_portfolio_cache, data_version
from .rag_engine import rag_engine
from .storage import contact_store, rate_limiter

router = APIRouter(prefix="/api/admin", tags=["admin"])

ALLOWED_FILES: dict[str, tuple[str, str]] = {
    "profile": ("profile.json", "json"),
    "projects": ("projects.json", "json"),
    "overrides": ("project_overrides.json", "json"),
    "videos": ("videos.json", "json"),
    "services": ("services.json", "json"),
    "stories": ("stories.md", "markdown"),
}


def _client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    return fwd or (request.client.host if request.client else "unknown")


def require_admin(request: Request) -> None:
    if not settings.admin_token:
        raise HTTPException(
            status_code=503,
            detail="Admin dashboard disabled. Set ADMIN_TOKEN in .env and restart the backend.",
        )
    ip = _client_ip(request)
    auth = request.headers.get("authorization", "")
    token = auth[7:].strip() if auth.lower().startswith("bearer ") else ""
    if not token or not secrets.compare_digest(token, settings.admin_token):
        if not rate_limiter.allow(f"admin-fail:{ip}", 10):
            raise HTTPException(status_code=429, detail="Too many failed attempts. Wait a minute.")
        raise HTTPException(status_code=401, detail="Invalid admin token.")


class SaveFileRequest(BaseModel):
    content: str = Field(..., max_length=500_000)


def _persist_rag() -> dict[str, Any]:
    clear_portfolio_cache()
    rag_engine.build()
    settings.rag_storage_dir.mkdir(parents=True, exist_ok=True)
    graph = rag_engine.export_graph()
    out = settings.rag_storage_dir / "portfolio_graph.json"
    out.write_text(json.dumps(graph, indent=2, ensure_ascii=False), encoding="utf-8")
    return {"chunks": graph["chunk_count"], "entities": graph["entity_count"], "version": data_version()}


@router.get("/verify")
def verify(_: None = Depends(require_admin)) -> dict[str, Any]:
    return {"ok": True, "files": list(ALLOWED_FILES.keys()), "rag": rag_engine.stats()}


@router.get("/inquiries")
def list_inquiries(response: Response, _: None = Depends(require_admin)) -> dict[str, Any]:
    response.headers["Cache-Control"] = "no-store"
    return {"inquiries": contact_store.list_inquiries()}


@router.delete("/inquiries/{inquiry_id}")
def delete_inquiry(inquiry_id: int, _: None = Depends(require_admin)) -> dict[str, Any]:
    deleted = contact_store.delete_inquiry(inquiry_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Inquiry not found.")
    return {"ok": True, "id": inquiry_id}


@router.get("/files/{file_key}")
def get_file(file_key: str, response: Response, _: None = Depends(require_admin)) -> dict[str, Any]:
    response.headers["Cache-Control"] = "no-store"
    if file_key not in ALLOWED_FILES:
        raise HTTPException(status_code=404, detail="Unknown file key.")
    filename, kind = ALLOWED_FILES[file_key]
    path = settings.data_dir / filename
    content = path.read_text(encoding="utf-8") if path.exists() else ("{}" if kind == "json" else "")
    return {"key": file_key, "filename": filename, "kind": kind, "content": content}


@router.put("/files/{file_key}")
def save_file(file_key: str, req: SaveFileRequest, _: None = Depends(require_admin)) -> dict[str, Any]:
    if file_key not in ALLOWED_FILES:
        raise HTTPException(status_code=404, detail="Unknown file key.")
    filename, kind = ALLOWED_FILES[file_key]
    text = req.content
    if kind == "json":
        try:
            parsed = json.loads(text)
            text = json.dumps(parsed, indent=2, ensure_ascii=False) + "\n"
        except json.JSONDecodeError as exc:
            raise HTTPException(status_code=400, detail=f"Invalid JSON: {exc.msg} (line {exc.lineno})") from exc

    path = settings.data_dir / filename
    tmp = path.with_suffix(path.suffix + ".tmp")
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp.write_text(text, encoding="utf-8")
    tmp.replace(path)

    rag_info = _persist_rag()
    return {"ok": True, "key": file_key, "filename": filename, "rag": rag_info}


@router.post("/sync-github")
def sync_github(_: None = Depends(require_admin)) -> dict[str, Any]:
    script = PROJECT_ROOT / "scripts" / "sync_github.py"
    if not script.exists():
        raise HTTPException(status_code=404, detail="sync_github.py not found.")
    try:
        proc = subprocess.run(
            [sys.executable, str(script)],
            cwd=str(PROJECT_ROOT),
            capture_output=True,
            text=True,
            timeout=90,
        )
    except subprocess.TimeoutExpired as exc:
        raise HTTPException(status_code=504, detail="GitHub sync timed out.") from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"GitHub sync failed: {type(exc).__name__}") from exc
    if proc.returncode != 0:
        raise HTTPException(status_code=500, detail=(proc.stderr or "GitHub sync failed.")[:300])
    rag_info = _persist_rag()
    return {"ok": True, "summary": proc.stdout.strip()[:1200], "rag": rag_info}


@router.post("/rebuild-rag")
def rebuild_rag(_: None = Depends(require_admin)) -> dict[str, Any]:
    return {"ok": True, "rag": _persist_rag()}
