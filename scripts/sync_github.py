"""Sync all public GitHub repos into data/projects.json (stdlib only, low-token).

Usage:
    python scripts/sync_github.py
    GITHUB_USERNAME=prashanthkoll python scripts/sync_github.py
"""
from __future__ import annotations

import json
import os
import re
import ssl
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
PROJECTS_FILE = DATA_DIR / "projects.json"
OVERRIDES_FILE = DATA_DIR / "project_overrides.json"
PROFILE_FILE = DATA_DIR / "profile.json"
MAX_README_CHARS = 1200


def load_dotenv_minimal(path: Path) -> None:
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        os.environ.setdefault(key.strip(), val.strip().strip('"').strip("'"))


def build_ssl_context() -> ssl.SSLContext:
    try:
        import certifi  # type: ignore

        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


SSL_CONTEXT = build_ssl_context()


def gh_request(url: str, token: str, accept: str = "application/vnd.github+json") -> tuple[int, str]:
    headers = {
        "User-Agent": "Portfolio-Prashanth-Sync/1.0",
        "Accept": accept,
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20, context=SSL_CONTEXT) as resp:
            return resp.status, resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        return exc.code, ""
    except urllib.error.URLError as exc:
        print(f"Network error: {exc.reason}", file=sys.stderr)
        sys.exit(1)


def clean_readme(text: str) -> str:
    text = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", text)  # strip images/badges
    text = re.sub(r"<[^>]+>", " ", text)  # strip raw HTML
    text = re.sub(r"\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)", "", text)
    text = re.sub(r"\+?\d[\d\s\-]{8,14}\d", "[phone hidden]", text)  # redact raw phone numbers
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) > MAX_README_CHARS:
        text = text[:MAX_README_CHARS].rsplit(" ", 1)[0] + "..."
    return text


def infer_category(repo: dict[str, Any], readme: str) -> str:
    blob = " ".join([
        repo.get("name", ""),
        repo.get("description") or "",
        repo.get("language") or "",
        " ".join(repo.get("topics") or []),
        readme[:400],
    ]).lower()
    if any(k in blob for k in ("lightrag", "graphrag", "rag", "llm", "chatbot", "gemini", "openai", "langchain")):
        return "AI & RAG"
    if any(k in blob for k in ("raspberry", "opencv", "driver", "sensor", "iot", "fatigue")):
        return "Embedded/CV"
    if any(k in blob for k in ("flutter", "dart", "android", "mobile")):
        return "Mobile"
    if any(k in blob for k in ("react", "django", "full-stack", "fullstack", "saas", "ecommerce", "e-commerce")):
        return "Full-Stack"
    if any(k in blob for k in ("drf", "fastapi", "laravel", "api", "backend", "jwt", "postgres")):
        return "Backend"
    if any(k in blob for k in ("html", "css", "clone", "portfolio", "frontend", "ui")):
        return "Frontend"
    return "Other"


def fetch_all_repos(username: str, token: str) -> list[dict[str, Any]]:
    repos: list[dict[str, Any]] = []
    page = 1
    while True:
        url = f"https://api.github.com/users/{username}/repos?per_page=100&sort=updated&page={page}"
        status, body = gh_request(url, token)
        if status == 404:
            print(f"GitHub user '{username}' not found.", file=sys.stderr)
            sys.exit(1)
        if status == 403:
            print("GitHub API rate limit hit. Add GITHUB_TOKEN in .env and retry.", file=sys.stderr)
            sys.exit(1)
        if status != 200:
            print(f"GitHub API returned HTTP {status}.", file=sys.stderr)
            sys.exit(1)
        batch = json.loads(body)
        if not batch:
            break
        repos.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return repos


def load_overrides() -> dict[str, dict[str, Any]]:
    if not OVERRIDES_FILE.exists():
        return {}
    raw = json.loads(OVERRIDES_FILE.read_text(encoding="utf-8"))
    return {k.lower(): v for k, v in raw.get("repos", {}).items()}


def apply_overrides_offline() -> None:
    """Re-apply project_overrides.json & resume_only_highlights onto existing data/projects.json without network."""
    if not PROJECTS_FILE.exists():
        print("data/projects.json not found. Run without --apply-overrides first.", file=sys.stderr)
        sys.exit(1)
    data = json.loads(PROJECTS_FILE.read_text(encoding="utf-8"))
    raw_ov = json.loads(OVERRIDES_FILE.read_text(encoding="utf-8")) if OVERRIDES_FILE.exists() else {}
    overrides = {k.lower(): v for k, v in raw_ov.get("repos", {}).items()}
    extras = raw_ov.get("resume_only_highlights", [])

    # Drop previously injected extras so re-applying is idempotent
    existing = [p for p in data.get("projects", []) if not p.get("private_or_external")]
    merged: list[dict[str, Any]] = []
    for p in existing:
        ov = overrides.get(p["repo_name"].lower(), {})
        for key in ("title", "description", "category", "featured", "stack", "metrics", "highlights", "video_url", "architecture_key", "url", "homepage"):
            if key in ov:
                p[key] = ov[key]
        if p.get("readme_excerpt"):
            p["readme_excerpt"] = re.sub(r"\+?\d[\d\s\-]{8,14}\d", "[phone hidden]", p["readme_excerpt"])
        merged.append(p)
    existing_ids = {p["id"] for p in merged}
    for ex in extras:
        if ex["id"] not in existing_ids:
            merged.append(ex)

    merged.sort(key=lambda p: p.get("updated_at", ""), reverse=True)
    merged.sort(key=lambda p: p.get("stars", 0), reverse=True)
    merged.sort(key=lambda p: p.get("is_fork", False))
    merged.sort(key=lambda p: not p.get("featured", False))

    data["projects"] = merged
    data["github_repo_count"] = len(existing)
    data["total_repos"] = len(merged)
    PROJECTS_FILE.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Applied overrides offline: {len(existing)} GitHub repos + {len(extras)} resume highlights = {len(merged)} total")


def main() -> None:
    if "--apply-overrides" in sys.argv:
        apply_overrides_offline()
        return
    load_dotenv_minimal(ROOT / ".env")
    profile = json.loads(PROFILE_FILE.read_text(encoding="utf-8")) if PROFILE_FILE.exists() else {}
    username = os.getenv("GITHUB_USERNAME") or profile.get("github_username") or "prashanthkoll"
    token = os.getenv("GITHUB_TOKEN", "")
    overrides = load_overrides()

    raw_repos = fetch_all_repos(username, token)
    projects: list[dict[str, Any]] = []

    for r in raw_repos:
        name = r["name"]
        readme_url = f"https://api.github.com/repos/{username}/{name}/readme"
        status, readme_raw = gh_request(readme_url, token, accept="application/vnd.github.raw+json")
        excerpt = clean_readme(readme_raw) if status == 200 else ""
        ov = overrides.get(name.lower(), {})

        item: dict[str, Any] = {
            "id": name.lower(),
            "repo_name": name,
            "title": ov.get("title", name.replace("-", " ").replace("_", " ").title()),
            "description": ov.get("description") or r.get("description") or "",
            "category": ov.get("category") or infer_category(r, excerpt),
            "featured": bool(ov.get("featured", False)),
            "is_fork": bool(r.get("fork", False)),
            "archived": bool(r.get("archived", False)),
            "language": r.get("language") or "",
            "topics": r.get("topics") or [],
            "stack": ov.get("stack") or ([r["language"]] if r.get("language") else []),
            "stars": r.get("stargazers_count", 0),
            "forks": r.get("forks_count", 0),
            "url": ov.get("url") or r["html_url"],
            "homepage": ov.get("homepage") or r.get("homepage") or "",
            "video_url": ov.get("video_url", ""),
            "highlights": ov.get("highlights", []),
            "metrics": ov.get("metrics", []),
            "architecture_key": ov.get("architecture_key", ""),
            "updated_at": (r.get("pushed_at") or r.get("updated_at") or "")[:10],
            "readme_excerpt": excerpt,
        }
        projects.append(item)

    projects.sort(key=lambda p: (not p["featured"], p["is_fork"], -(p["stars"]), p["updated_at"]), reverse=False)
    # Re-sort with newest first within same featured/fork/star tier
    raw_ov = json.loads(OVERRIDES_FILE.read_text(encoding="utf-8")) if OVERRIDES_FILE.exists() else {}
    extras = raw_ov.get("resume_only_highlights", [])
    existing_ids = {p["id"] for p in projects}
    gh_count = len(projects)
    for ex in extras:
        if ex["id"] not in existing_ids:
            projects.append(ex)

    projects.sort(key=lambda p: p["updated_at"], reverse=True)
    projects.sort(key=lambda p: p["stars"], reverse=True)
    projects.sort(key=lambda p: p["is_fork"])
    projects.sort(key=lambda p: not p["featured"])

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    payload = {
        "username": username,
        "synced_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "github_repo_count": gh_count,
        "total_repos": len(projects),
        "projects": projects,
    }
    PROJECTS_FILE.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")

    # Compact summary only (low-token output)
    print(f"Synced {len(projects)} repos for '{username}' -> data/projects.json")
    for p in projects[:15]:
        flag = "*" if p["featured"] else "-"
        print(f"  {flag} {p['repo_name']} [{p['category']}] ({p['language'] or 'n/a'}, {p['stars']} stars)")
    if len(projects) > 15:
        print(f"  ... and {len(projects) - 15} more")


if __name__ == "__main__":
    main()
