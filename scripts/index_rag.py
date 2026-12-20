"""Build persistent portfolio RAG knowledge-graph + chunk index.

Usage:
    python scripts/index_rag.py
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.config import settings  # noqa: E402
from app.rag_engine import rag_engine  # noqa: E402


def main() -> None:
    rag_engine.build()
    settings.rag_storage_dir.mkdir(parents=True, exist_ok=True)
    out = settings.rag_storage_dir / "portfolio_graph.json"
    graph = rag_engine.export_graph()
    out.write_text(json.dumps(graph, indent=2, ensure_ascii=False), encoding="utf-8")
    print(
        f"Indexed {graph['chunk_count']} chunks and {graph['entity_count']} entities -> {out.relative_to(ROOT)}"
    )


if __name__ == "__main__":
    main()
