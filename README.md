# Kolla Prashanth — Full-Stack & AI Engineer Portfolio

Modern dual-mode portfolio (`Hire Me` for recruiters ⇄ `Services` for freelance clients) featuring:
- **All GitHub projects synced** (`scripts/sync_github.py`) + curated resume highlights (`PetCare`, `Safeguarding Journeys`)
- **Interactive Architecture Inspector** (Reverse Proxy, LightRAG Pipeline, Multi-Tenant SaaS, IEEE CV Pipeline)
- **LightRAG-style AI Chatbot** (`Ask Prashanth AI`) with hybrid Entity-Graph + BM25 retrieval, SSE streaming, citations, Gemini/OpenAI support, and zero-key offline fallback
- **Command Palette (`Ctrl+K`)**, evidence-backed Skills Matrix, IEEE Xplore publication, demo video showcase, and dual-tab Contact / Quote form
- **Production Reverse Proxy Stack** via Docker Compose + Nginx (TLS 1.2/1.3, Certbot, rate limits, security headers, SSE no-buffering, byte-range media streaming)

## Quick Start (Local Dev)

1. **Optional env setup:**
   ```bash
   cp .env.example .env
   # Add GEMINI_API_KEY (or OPENAI_API_KEY) for live LLM answers; works offline without keys.
   ```
2. **Sync GitHub repos & build RAG index:**
   ```bash
   python scripts/sync_github.py
   python scripts/index_rag.py
   ```
3. **Run Backend (FastAPI):**
   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r backend/requirements.txt
   uvicorn app.main:app --app-dir backend --reload --port 8000
   ```
4. **Run Frontend (React + Vite):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Docker + Nginx Reverse Proxy

```bash
docker compose up --build
```
- Only port `80` is exposed via Nginx (`frontend` and `backend` stay on the isolated internal Docker network).
- Open `http://localhost` (API health: `http://localhost/api/health`).

### Production with HTTPS (Certbot)
Set `DOMAIN=yourdomain.com` in `.env`, bootstrap the initial Let's Encrypt cert, then launch:
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## Updating Content
- **Resume / Skills / Links:** edit `data/profile.json`
- **Projects:** edit `data/project_overrides.json` and run `python scripts/sync_github.py` (or `--apply-overrides` offline)
- **Videos:** add YouTube/Loom/MP4 URLs in `data/videos.json` and set `"published": true`
- **Services / FAQ:** edit `data/services.md`
- **Rebuild RAG Index:** run `python scripts/index_rag.py`
