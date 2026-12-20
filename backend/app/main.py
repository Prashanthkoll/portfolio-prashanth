"""FastAPI backend for Kolla Prashanth's portfolio, LightRAG chatbot & contact API."""
from __future__ import annotations

import asyncio
import json
from collections.abc import AsyncIterator
from typing import Literal

import httpx
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from .admin_routes import router as admin_router
from .config import settings
from .data_loader import data_version, load_portfolio_bundle
from .llm_client import active_llm_provider, stream_answer
from .mailer import send_contact_notification
from .rag_engine import rag_engine
from .storage import contact_store, rate_limiter

_is_prod = settings.app_env.lower() == "production"
app = FastAPI(
    title="Kolla Prashanth Portfolio API",
    version="1.0.0",
    docs_url=None if _is_prod else "/docs",
    redoc_url=None if _is_prod else "/redoc",
    openapi_url=None if _is_prod else "/openapi.json",
)
app.include_router(admin_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=600)
    mode: Literal["recruiter", "client"] = "recruiter"


class ContactRequest(BaseModel):
    inquiry_type: Literal["hiring", "service", "general"] = "general"
    name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=180, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    company: str = Field(default="", max_length=120)
    services: list[str] = Field(default_factory=list, max_length=10)
    budget: str = Field(default="", max_length=80)
    timeline: str = Field(default="", max_length=80)
    message: str = Field(..., min_length=10, max_length=2500)
    website: str = Field(default="", max_length=200)  # honeypot field
    turnstile_token: str = Field(default="", max_length=2048)


def _client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    return fwd or (request.client.host if request.client else "unknown")


@app.get("/api/health")
async def health(response: Response) -> dict:
    response.headers["Cache-Control"] = "no-store"
    bundle = load_portfolio_bundle()
    return {
        "status": "ok",
        "service": "portfolio-api",
        "env": settings.app_env,
        "db": contact_store.backend_name(),
        "version": bundle.get("version", ""),
        "llm_provider": active_llm_provider(),
        "rag": rag_engine.stats(),
        "github_synced_at": bundle["projects_meta"].get("synced_at", ""),
        "total_projects": bundle["projects_meta"].get("total_repos", 0),
    }


@app.get("/api/portfolio")
async def get_portfolio(response: Response) -> dict:
    response.headers["Cache-Control"] = "no-store"
    return load_portfolio_bundle()


@app.get("/api/events")
async def live_events(request: Request) -> StreamingResponse:
    """SSE stream that notifies open browsers the moment any data/ file changes."""

    async def event_stream() -> AsyncIterator[str]:
        last = data_version()
        yield f"data: {json.dumps({'type': 'ready', 'version': last})}\n\n"
        ticks = 0
        while True:
            if await request.is_disconnected():
                break
            await asyncio.sleep(2.0)
            current = data_version()
            if current != last:
                last = current
                rag_engine.ensure_fresh()
                yield f"data: {json.dumps({'type': 'updated', 'version': current})}\n\n"
            else:
                ticks += 1
                if ticks % 15 == 0:
                    yield ": keepalive\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.get("/api/projects")
async def get_projects(response: Response, category: str = "", featured: bool | None = None) -> dict:
    response.headers["Cache-Control"] = "no-store"
    bundle = load_portfolio_bundle()
    items = bundle["projects"]
    if category and category.lower() != "all":
        items = [p for p in items if p.get("category", "").lower() == category.lower()]
    if featured is not None:
        items = [p for p in items if bool(p.get("featured")) == featured]
    return {"meta": bundle["projects_meta"], "projects": items}


@app.post("/api/chat")
async def chat(req: ChatRequest, request: Request) -> StreamingResponse:
    ip = _client_ip(request)
    if not rate_limiter.allow(f"chat:{ip}", settings.chat_rate_limit_per_min):
        raise HTTPException(status_code=429, detail="Too many requests. Please wait a minute.")

    question = req.message.strip()[: settings.max_chat_chars]
    intent = rag_engine.detect_intent(question)
    hits = rag_engine.retrieve(question, top_k=5)
    citations = [
        {"id": h["id"], "kind": h["kind"], "title": h["title"], "url": h["url"], "section": h["section"]}
        for h in hits[:4]
    ]
    provider, token_stream = await stream_answer(question, hits, req.mode, intent)

    async def sse() -> AsyncIterator[str]:
        yield f"data: {json.dumps({'type': 'meta', 'provider': provider, 'intent': intent, 'citations': citations})}\n\n"
        async for chunk in token_stream:
            yield f"data: {json.dumps({'type': 'token', 'content': chunk})}\n\n"
        yield f"data: {json.dumps({'type': 'done'})}\n\n"

    return StreamingResponse(
        sse(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


async def _verify_turnstile(token: str, ip: str) -> bool:
    if not settings.turnstile_secret_key:
        return True
    if not token:
        return False
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(
                "https://challenges.cloudflare.com/turnstile/v0/siteverify",
                data={"secret": settings.turnstile_secret_key, "response": token, "remoteip": ip},
            )
            return bool(resp.json().get("success"))
    except Exception:
        return False


@app.post("/api/contact")
async def submit_contact(req: ContactRequest, request: Request) -> dict:
    # Honeypot trap for bots
    if req.website.strip():
        return {"ok": True, "id": 0, "notified": False}

    ip = _client_ip(request)
    if not rate_limiter.allow(f"contact:{ip}", settings.contact_rate_limit_per_min):
        raise HTTPException(status_code=429, detail="Too many submissions. Please try again shortly.")

    if not await _verify_turnstile(req.turnstile_token, ip):
        raise HTTPException(status_code=400, detail="Verification failed. Please try again.")

    data = req.model_dump(exclude={"website", "turnstile_token"})
    inquiry_id = contact_store.save_inquiry(data)
    notified = await send_contact_notification(data, inquiry_id)
    return {"ok": True, "id": inquiry_id, "notified": notified}
