"""Lightweight hybrid Knowledge-Graph + BM25 chunk retriever (LightRAG-style).

Builds an entity graph linking skills, projects, experience, services, and the
IEEE publication so multi-hop questions (e.g., "Which projects use JWT + Docker?")
retrieve connected evidence with zero heavy database overhead.
"""
from __future__ import annotations

import json
import math
import re
from collections import Counter, defaultdict
from dataclasses import dataclass
from typing import Any

from .config import settings
from .data_loader import data_version, load_portfolio_bundle

TOKEN_RE = re.compile(r"[a-z0-9][a-z0-9+#._-]*")
STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for",
    "from", "has", "have", "he", "his", "how", "i", "in", "is", "it", "me", "my",
    "of", "on", "or", "tell", "that", "the", "this", "to", "what", "when", "where",
    "which", "who", "will", "with", "you", "your", "about", "any", "give", "show",
}

HIRING_TERMS = {"hire", "hiring", "job", "role", "resume", "cv", "interview", "full-time", "fulltime", "salary", "recruiter", "intern", "sde", "engineer", "availability", "notice"}
SERVICE_TERMS = {"service", "services", "freelance", "client", "quote", "price", "pricing", "cost", "build", "website", "deploy", "deployment", "nginx", "reverse proxy", "frontend", "backend", "chatbot", "project quote"}


@dataclass
class DocChunk:
    id: str
    kind: str  # project | experience | profile | publication | service | video
    title: str
    text: str
    url: str = ""
    entities: list[str] | None = None
    section: str = ""


def _tokenize(text: str) -> list[str]:
    return [t for t in TOKEN_RE.findall(text.lower()) if len(t) > 1 and t not in STOPWORDS]


class HybridPortfolioRAG:
    def __init__(self) -> None:
        self.chunks: list[DocChunk] = []
        self.entity_to_chunks: dict[str, set[int]] = defaultdict(set)
        self.doc_freqs: Counter[str] = Counter()
        self.chunk_tfs: list[Counter[str]] = []
        self.avg_dl: float = 1.0
        self.mode: str = "hybrid-graph-bm25"
        self.index_version: str = ""
        self.build()

    def ensure_fresh(self) -> bool:
        """Rebuild in-memory RAG graph immediately whenever data/ files change."""
        current = data_version()
        if current != self.index_version:
            self.build()
            return True
        return False

    def build(self) -> None:
        bundle = load_portfolio_bundle()
        self.index_version = bundle.get("version", data_version())
        profile = bundle["profile"]
        projects = bundle["projects"]
        services_md = bundle["services_md"]
        videos = bundle["videos"]

        chunks: list[DocChunk] = []

        # Profile & summary
        skill_flat = sorted({s for vals in profile.get("skills", {}).values() for s in vals})
        chunks.append(DocChunk(
            id="profile-summary",
            kind="profile",
            title=f"{profile.get('name', 'Kolla Prashanth')} — Overview & Links",
            text=(
                f"{profile.get('name')} | {profile.get('headline')} ({profile.get('subheadline')}). "
                f"Location: {profile.get('location')}. Availability: {profile.get('availability')}. "
                f"Summary: {profile.get('summary')} "
                f"Email: {profile.get('email')}. GitHub: {profile.get('links', {}).get('github')}. "
                f"LinkedIn: {profile.get('links', {}).get('linkedin')}. "
                f"Skills: {', '.join(skill_flat)}."
            ),
            url=profile.get("links", {}).get("linkedin", ""),
            entities=[s.lower() for s in skill_flat] + ["prashanth", "summary", "contact", "skills"],
            section="#skills",
        ))

        # Experience
        for idx, exp in enumerate(profile.get("experience", [])):
            bullets = " ".join(exp.get("highlights", []))
            blob = f"{exp.get('role')} at {exp.get('company')} ({exp.get('period')}, {exp.get('location')}). {bullets}"
            ents = _extract_matching_entities(blob, skill_flat) + [exp.get("company", "").lower(), "experience"]
            chunks.append(DocChunk(
                id=f"exp-{idx}",
                kind="experience",
                title=f"{exp.get('role')} — {exp.get('company')}",
                text=blob,
                entities=ents,
                section="#experience",
            ))

        # Publication
        pub = profile.get("publication")
        if pub:
            chunks.append(DocChunk(
                id="ieee-publication",
                kind="publication",
                title=pub.get("title", "IEEE Publication"),
                text=f"IEEE Publication: {pub.get('title')}. Venue: {pub.get('venue')}. Context: {pub.get('context')}. URL: {pub.get('url')}.",
                url=pub.get("url", ""),
                entities=["ieee", "publication", "research", "paper", "raspberry pi", "opencv", "driver monitoring"],
                section="#publication",
            ))

        # Education
        edu_text = " | ".join(f"{e['degree']} at {e['institution']} ({e['score']}, {e['year']})" for e in profile.get("education", []))
        if edu_text:
            chunks.append(DocChunk(
                id="education",
                kind="profile",
                title="Education",
                text=f"Education: {edu_text}",
                entities=["education", "degree", "b.tech", "cgpa", "mits"],
                section="#publication",
            ))

        # Certifications & Training
        certs = profile.get("certifications", [])
        if certs:
            cert_text = " | ".join(f"{c['title']} from {c['issuer']} ({c['year']})" for c in certs)
            note = profile.get("verification_note", "")
            chunks.append(DocChunk(
                id="certifications",
                kind="profile",
                title="Certifications & Online Internships",
                text=f"Certifications & Online Internships: {cert_text}. {note} Private documents such as offer letters, payment bills, and clearance forms are not published online and are shared only when directly requested by verified recruiters.",
                entities=["certificate", "certificates", "certification", "certifications", "aicl", "pantech", "machine learning", "full stack", "internship", "recommendation"],
                section="#credentials",
            ))

        # Services
        if services_md:
            for s_idx, block in enumerate(re.split(r"\n##\s+", services_md)):
                block = block.strip()
                if not block:
                    continue
                first_line = block.splitlines()[0].lstrip("#").strip()
                ents = _extract_matching_entities(block, skill_flat) + ["services", "freelance", "deploy", "pricing"]
                chunks.append(DocChunk(
                    id=f"service-{s_idx}",
                    kind="service",
                    title=f"Service: {first_line}",
                    text=block,
                    entities=ents,
                    section="#services",
                ))

        # Real-world engineering stories & problem-solving log
        stories_md = bundle.get("stories_md", "")
        if stories_md:
            for st_idx, block in enumerate(re.split(r"\n##\s+", stories_md)):
                block = block.strip()
                if not block or block.startswith("# "):
                    continue
                first_line = block.splitlines()[0].lstrip("#").strip()
                ents = _extract_matching_entities(block, skill_flat) + ["problem", "challenge", "solved", "experience", "debug", "production", "internship"]
                chunks.append(DocChunk(
                    id=f"story-{st_idx}",
                    kind="experience",
                    title=f"Case Study: {first_line}",
                    text=block,
                    entities=ents,
                    section="#experience",
                ))

        # Projects (all synced GitHub + resume highlights)
        for p in projects:
            if p.get("category") == "Profile":
                continue
            stack_str = ", ".join(p.get("stack", []))
            highlights = " ".join(p.get("highlights", []))
            metrics = ", ".join(p.get("metrics", []))
            blob = (
                f"Project: {p.get('title')} (repo: {p.get('repo_name')}). "
                f"Category: {p.get('category')}. Stack: {stack_str}. Metrics: {metrics}. "
                f"Description: {p.get('description')}. {highlights}. "
                f"Live URL: {p.get('homepage') or 'none'}. GitHub: {p.get('url')}. "
                f"README summary: {p.get('readme_excerpt', '')[:600]}"
            )
            ents = list({
                *(s.lower() for s in p.get("stack", [])),
                *(t.lower() for t in p.get("topics", [])),
                p.get("category", "").lower(),
                p.get("repo_name", "").lower(),
                *_extract_matching_entities(blob, skill_flat),
            })
            chunks.append(DocChunk(
                id=f"proj-{p['id']}",
                kind="project",
                title=p.get("title", p["repo_name"]),
                text=blob,
                url=p.get("homepage") or p.get("url", ""),
                entities=ents,
                section=f"#project:{p['id']}",
            ))

        # Published videos
        for v in videos:
            blob = f"Demo Video: {v.get('title')} ({v.get('category')}). {v.get('description')} Skills: {', '.join(v.get('related_skills', []))}."
            chunks.append(DocChunk(
                id=f"vid-{v['id']}",
                kind="video",
                title=v.get("title", "Demo Video"),
                text=blob,
                url=v.get("url", ""),
                entities=[s.lower() for s in v.get("related_skills", [])] + ["video", "demo"],
                section="#videos",
            ))

        self.chunks = chunks
        self.entity_to_chunks.clear()
        self.doc_freqs.clear()
        self.chunk_tfs = []

        total_len = 0
        for i, ch in enumerate(chunks):
            for ent in ch.entities or []:
                self.entity_to_chunks[ent].add(i)
            tf = Counter(_tokenize(f"{ch.title} {ch.text}"))
            self.chunk_tfs.append(tf)
            total_len += sum(tf.values())
            for term in tf:
                self.doc_freqs[term] += 1
        self.avg_dl = (total_len / len(chunks)) if chunks else 1.0

    def detect_intent(self, query: str) -> str:
        ql = query.lower()
        h_score = sum(1 for t in HIRING_TERMS if t in ql)
        s_score = sum(1 for t in SERVICE_TERMS if t in ql)
        if s_score > h_score and s_score > 0:
            return "services"
        if h_score > 0:
            return "hiring"
        return "general"

    def retrieve(self, query: str, top_k: int = 5) -> list[dict[str, Any]]:
        self.ensure_fresh()
        q_tokens = _tokenize(query)
        ql = query.lower()
        n = len(self.chunks)
        if not n:
            return []

        scores: dict[int, float] = defaultdict(float)

        # 1. BM25 lexical scoring
        k1, b = 1.4, 0.75
        for i, tf in enumerate(self.chunk_tfs):
            dl = sum(tf.values()) or 1
            for qt in q_tokens:
                if qt not in tf:
                    continue
                df = self.doc_freqs[qt]
                idf = math.log((n - df + 0.5) / (df + 0.5) + 1.0)
                num = tf[qt] * (k1 + 1.0)
                den = tf[qt] + k1 * (1.0 - b + b * (dl / self.avg_dl))
                scores[i] += idf * (num / den)

        # 2. Knowledge-graph entity boost (multi-hop LightRAG-style edge lookup)
        matched_entities = [e for e in self.entity_to_chunks if len(e) >= 2 and e in ql]
        for ent in matched_entities:
            for idx in self.entity_to_chunks[ent]:
                scores[idx] += 2.2

        # 3. Intent boost
        intent = self.detect_intent(query)
        for i, ch in enumerate(self.chunks):
            if intent == "services" and ch.kind == "service":
                scores[i] += 2.5
            elif intent == "hiring" and ch.kind in ("profile", "experience", "publication"):
                scores[i] += 1.2

        ranked = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        top = [idx for idx, sc in ranked[:top_k] if sc > 0.1]
        if not top:
            top = [0]

        return [
            {
                "id": self.chunks[i].id,
                "kind": self.chunks[i].kind,
                "title": self.chunks[i].title,
                "text": self.chunks[i].text,
                "url": self.chunks[i].url,
                "section": self.chunks[i].section,
                "score": round(scores[i], 3),
            }
            for i in top
        ]

    def stats(self) -> dict[str, Any]:
        self.ensure_fresh()
        persisted = (settings.rag_storage_dir / "portfolio_graph.json").exists()
        return {
            "mode": self.mode,
            "version": self.index_version,
            "chunks": len(self.chunks),
            "entities": len(self.entity_to_chunks),
            "persisted_index": persisted,
        }

    def export_graph(self) -> dict[str, Any]:
        edges = [
            {"entity": ent, "chunk_ids": [self.chunks[i].id for i in sorted(idxs)]}
            for ent, idxs in sorted(self.entity_to_chunks.items())
            if idxs
        ]
        return {
            "mode": self.mode,
            "chunk_count": len(self.chunks),
            "entity_count": len(edges),
            "chunks": [c.__dict__ for c in self.chunks],
            "graph_edges": edges,
        }


def _extract_matching_entities(text: str, skills: list[str]) -> list[str]:
    tl = text.lower()
    extra = ["django", "drf", "react", "flutter", "docker", "jwt", "rbac", "postgresql", "mysql", "mongodb", "rag", "lightrag", "graph rag", "ci/cd", "nginx", "reverse proxy", "opencv", "raspberry pi", "vercel", "fastapi", "laravel", "python", "javascript"]
    found = set()
    for term in skills + extra:
        t = term.lower().split(" (")[0].strip()
        if len(t) >= 2 and t in tl:
            found.add(t)
    return sorted(found)


rag_engine = HybridPortfolioRAG()


def load_persisted_graph_summary() -> dict[str, Any] | None:
    p = settings.rag_storage_dir / "portfolio_graph.json"
    if not p.exists():
        return None
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        return {"chunks": data.get("chunk_count", 0), "entities": data.get("entity_count", 0)}
    except Exception:
        return None
