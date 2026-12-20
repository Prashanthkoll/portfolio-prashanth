"""Basic API & RAG verification tests."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.main import app  # noqa: E402
from app.rag_engine import rag_engine  # noqa: E402

client = TestClient(app)


def test_health_endpoint() -> None:
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["total_projects"] >= 19
    assert data["rag"]["chunks"] > 10


def test_portfolio_masks_phone_by_default() -> None:
    resp = client.get("/api/portfolio")
    assert resp.status_code == 200
    assert resp.headers.get("cache-control") == "no-store"
    data = resp.json()
    assert data["profile"]["name"] == "Kolla Prashanth"
    assert data["profile"]["phone"] == ""
    assert len(data["services"]) >= 4
    assert data["version"]


def test_dynamic_reload_on_file_edit(tmp_path: Path, monkeypatch) -> None:
    import shutil
    from app import data_loader
    from app.config import settings

    data_copy = tmp_path / "data"
    shutil.copytree(settings.data_dir, data_copy)
    monkeypatch.setattr(data_loader, "settings", type("S", (), {"data_dir": data_copy})())
    data_loader.clear_portfolio_cache()

    v1 = data_loader.load_portfolio_bundle()["version"]
    videos_file = data_copy / "videos.json"
    vdata = json.loads(videos_file.read_text(encoding="utf-8"))
    vdata["videos"].append({
        "id": "live-edit-test",
        "title": "Hot Reload Test Video",
        "category": "Demo",
        "duration": "1:00",
        "url": "https://youtu.be/dQw4w9WgXcQ",
        "poster": "",
        "related_skills": ["FastAPI"],
        "description": "Added dynamically without restart.",
        "published": True,
    })
    videos_file.write_text(json.dumps(vdata), encoding="utf-8")

    b2 = data_loader.load_portfolio_bundle()
    assert b2["version"] != v1
    assert any(v["id"] == "live-edit-test" for v in b2["videos"])
    data_loader.clear_portfolio_cache()


def test_rag_multihop_retrieval() -> None:
    hits = rag_engine.retrieve("Which projects use Django and Docker or CI/CD?", top_k=5)
    titles = " ".join(h["title"].lower() for h in hits)
    assert any(k in titles for k in ("petcare", "habot", "shopesphere"))


def test_chat_sse_offline_fallback() -> None:
    resp = client.post(
        "/api/chat",
        json={"message": "Tell me about Prashanth's IEEE publication and driver monitoring project", "mode": "recruiter"},
    )
    assert resp.status_code == 200
    assert "text/event-stream" in resp.headers["content-type"]
    events = [
        json.loads(line[6:])
        for line in resp.text.splitlines()
        if line.startswith("data: ")
    ]
    assert events[0]["type"] == "meta"
    assert events[-1]["type"] == "done"
    full_text = "".join(e.get("content", "") for e in events if e["type"] == "token")
    assert "Safeguarding" in full_text or "IEEE" in full_text


def test_contact_honeypot_ignores_bots() -> None:
    resp = client.post(
        "/api/contact",
        json={
            "inquiry_type": "general",
            "name": "Spam Bot",
            "email": "bot@example.com",
            "message": "Automated spam message should be dropped silently.",
            "website": "https://spam.example",
        },
    )
    assert resp.status_code == 200
    assert resp.json()["id"] == 0


def test_contact_saves_valid_inquiry() -> None:
    resp = client.post(
        "/api/contact",
        json={
            "inquiry_type": "service",
            "name": "Test Client",
            "email": "client@example.com",
            "company": "Acme Corp",
            "services": ["Backend", "Deployment"],
            "message": "Looking for a Django API deployed with Docker and Nginx reverse proxy.",
        },
    )
    assert resp.status_code == 200
    assert resp.json()["ok"] is True
    assert resp.json()["id"] >= 1


def test_admin_fail_closed_and_auth(monkeypatch) -> None:
    from app import admin_routes

    # Fail closed when ADMIN_TOKEN is blank
    monkeypatch.setattr(admin_routes, "settings", type("S", (), {
        **admin_routes.settings.__dict__,
        "admin_token": "",
    })())
    assert client.get("/api/admin/verify").status_code == 503

    # Reject wrong token, allow right token
    monkeypatch.setattr(admin_routes, "settings", type("S", (), {
        **admin_routes.settings.__dict__,
        "admin_token": "test-secret-token",
    })())
    assert client.get("/api/admin/verify", headers={"Authorization": "Bearer wrong"}).status_code == 401
    ok = client.get("/api/admin/verify", headers={"Authorization": "Bearer test-secret-token"})
    assert ok.status_code == 200
    assert "videos" in ok.json()["files"]

    # Reject arbitrary path keys
    bad_file = client.get("/api/admin/files/../.env", headers={"Authorization": "Bearer test-secret-token"})
    assert bad_file.status_code == 404
    inq = client.get("/api/admin/inquiries", headers={"Authorization": "Bearer test-secret-token"})
    assert inq.status_code == 200
    assert len(inq.json()["inquiries"]) >= 1
