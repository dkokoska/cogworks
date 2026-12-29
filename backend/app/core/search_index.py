"""Universal local-first SQLite FTS5 + optional Ollama embedding hybrid search index."""

from __future__ import annotations

import hashlib
import json
import re
import time
from pathlib import Path
from typing import Any, Optional

import numpy as np
import requests
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import database
from app.core.ai_engine import get_ai_config
from app.core.models import CodexNote, SavedTutorDiscussion, SrsCard
from app.core.registry import FACTORIES_BY_ID, REGISTERED_FACTORIES
from app.factories.deepdive.models import DeepDiveDossier
from app.factories.distiller.models import DistillerBrief
from app.factories.inkwell.models import InkwellSubmission
from app.factories.scoop.models import ScoopStory

_EMBED_MODEL_CACHE: dict[str, tuple[float, str]] = {}
_EMBED_CACHE_TTL_SEC = 60.0
_PREFERRED_EMBED_PREFIXES = ("embeddinggemma", "nomic-embed", "mxbai-embed", "bge-", "all-minilm")


def _ensure_tables(conn) -> None:
    conn.exec_driver_sql(
        """
        CREATE VIRTUAL TABLE IF NOT EXISTS cogworks_search_fts USING fts5(
            doc_id UNINDEXED,
            kind UNINDEXED,
            factory_id UNINDEXED,
            ref_id UNINDEXED,
            title,
            body,
            tokenize='porter unicode61'
        );
        """
    )
    conn.exec_driver_sql(
        """
        CREATE TABLE IF NOT EXISTS search_embeddings (
            doc_id TEXT PRIMARY KEY,
            model TEXT NOT NULL,
            content_hash TEXT NOT NULL,
            vector_blob BLOB NOT NULL
        );
        """
    )


def _sanitize_fts_tokens(raw: str) -> list[str]:
    return [tok for tok in re.findall(r"[A-Za-z0-9_]+", raw or "") if len(tok) >= 1][:10]


def _build_fts_expr(tokens: list[str], joiner: str = "AND") -> str:
    if not tokens:
        return ""
    parts = [f'"{tok}"*' if len(tok) >= 2 else f'"{tok}"' for tok in tokens]
    return f" {joiner} ".join(parts)


def _default_tab_for_kind(kind: str) -> str:
    return {
        "studio": "overview",
        "codex": "codex",
        "note": "codex",
        "srs": "drills",
        "discussion": "atlas",
        "deepdive": "brief",
        "distiller": "library",
        "scoop": "newsroom",
        "inkwell": "history",
    }.get(kind, "overview")


def _embedded_codex_docs() -> list[tuple[str, str, str, str, str, str]]:
    """Extract factory metadata + embedded codex chapters if embeddedData.json is present."""
    docs: list[tuple[str, str, str, str, str, str]] = []
    for spec in REGISTERED_FACTORIES:
        body = " ".join(
            [
                spec.subtitle or "",
                spec.description or "",
                spec.domain or "",
                " ".join(spec.tags or []),
                " ".join(spec.highlights or []),
            ]
        ).strip()
        docs.append((f"studio:{spec.id}", "studio", spec.id, spec.id, spec.name, body))

    embedded_path = database.BACKEND_DIR.parent / "frontend" / "src" / "standalone" / "embeddedData.json"
    if not embedded_path.is_file():
        return docs
    try:
        data = json.loads(embedded_path.read_text(encoding="utf-8"))
    except Exception:
        return docs

    for fid, fdata in data.items():
        if not isinstance(fdata, dict):
            continue
        curriculum = fdata.get("curriculum")
        if not isinstance(curriculum, dict):
            continue
        chapters = curriculum.get("units") or curriculum.get("chapters") or curriculum.get("modules") or []
        if not isinstance(chapters, list):
            continue
        for ch in chapters:
            if not isinstance(ch, dict):
                continue
            cid = str(ch.get("id") or ch.get("code") or "")
            title = str(ch.get("title") or ch.get("name") or cid).strip()
            if not cid or not title:
                continue
            parts: list[str] = [
                str(ch.get("subtitle") or ""),
                str(ch.get("summary") or ch.get("description") or ch.get("hook") or ""),
                str(ch.get("key_takeaway") or ch.get("keyTakeaway") or ""),
            ]
            for sec in ch.get("sections") or []:
                if isinstance(sec, dict):
                    parts.append(str(sec.get("heading") or sec.get("title") or ""))
                    parts.append(str(sec.get("body") or sec.get("content") or ""))
            body = " ".join(p for p in parts if p).strip()[:8000]
            docs.append((f"codex:{fid}:{cid}", "codex", fid, cid, title, body))
    return docs


def rebuild_search_index(db: Session) -> dict[str, int]:
    """Rebuild the SQLite FTS5 index across built-in studios/codex and live user artifacts."""
    docs: list[tuple[str, str, str, str, str, str]] = _embedded_codex_docs()
    counts: dict[str, int] = {}

    for c in db.scalars(select(SrsCard)).all():
        body = " ".join([c.topic or "", c.front or "", c.back or "", c.hint or "", c.formula_or_smiles or ""]).strip()
        docs.append((f"srs:{c.id}", "srs", c.factory_id, c.unit_id, c.topic or c.front[:80], body))

    for n in db.scalars(select(CodexNote)).all():
        body = " ".join([n.body or "", n.callout_title or "", n.callout_body or ""]).strip()
        docs.append((f"note:{n.id}", "note", n.factory_id, n.chapter_id, n.heading, body))

    for d in db.scalars(select(SavedTutorDiscussion)).all():
        body = " ".join([d.topic or "", d.summary_preview or "", (d.messages_json or "")[:4000]]).strip()
        docs.append((f"discussion:{d.id}", "discussion", d.factory_id, d.context_key, d.title, body))

    for dd in db.scalars(select(DeepDiveDossier)).all():
        body = " ".join([dd.subtitle or "", dd.tagline or "", (dd.why_now_json or "")[:1000], (dd.depth_ladder_json or "")[:4000]]).strip()
        docs.append((f"deepdive:{dd.id}", "deepdive", "deepdive", str(dd.id), dd.title, body))

    for br in db.scalars(select(DistillerBrief)).all():
        body = " ".join([br.summary or "", (br.source_excerpt or "")[:2000], (br.claims_json or "")[:1500]]).strip()
        docs.append((f"distiller:{br.id}", "distiller", "distiller", str(br.id), br.title, body))

    for st in db.scalars(select(ScoopStory)).all():
        body = " ".join([st.subhead or "", st.pull_quote or "", (st.body or "")[:4000]]).strip()
        docs.append((f"scoop:{st.id}", "scoop", "scoop", str(st.issue_id), st.headline, body))

    for sub in db.scalars(select(InkwellSubmission)).all():
        body = " ".join([sub.student_name or "", (sub.essay_text or "")[:3000]]).strip()
        docs.append((f"inkwell:{sub.id}", "inkwell", "inkwell", str(sub.id), sub.title or f"Submission #{sub.id}", body))

    with database.engine.begin() as conn:
        _ensure_tables(conn)
        conn.exec_driver_sql("DELETE FROM cogworks_search_fts;")
        for row in docs:
            conn.exec_driver_sql(
                "INSERT INTO cogworks_search_fts(doc_id, kind, factory_id, ref_id, title, body) VALUES (?, ?, ?, ?, ?, ?);",
                row,
            )
            counts[row[1]] = counts.get(row[1], 0) + 1

    return {"total": len(docs), "by_kind": counts}


def ensure_search_index(db: Session) -> None:
    """Lazily populate the FTS5 index if missing or empty."""
    with database.engine.begin() as conn:
        _ensure_tables(conn)
        count = int(conn.exec_driver_sql("SELECT COUNT(*) FROM cogworks_search_fts;").scalar() or 0)
    if count == 0:
        rebuild_search_index(db)


def _detect_ollama_embed_model(ollama_url: str) -> str:
    now = time.monotonic()
    cached = _EMBED_MODEL_CACHE.get(ollama_url)
    if cached and (now - cached[0]) < _EMBED_CACHE_TTL_SEC:
        return cached[1]
    model = ""
    try:
        resp = requests.get(f"{ollama_url}/api/tags", timeout=0.6)
        if resp.status_code == 200:
            names = [str(m.get("name") or "") for m in resp.json().get("models", []) if isinstance(m, dict)]
            for pref in _PREFERRED_EMBED_PREFIXES:
                match = next((n for n in names if pref in n.lower()), "")
                if match:
                    model = match
                    break
    except Exception:
        model = ""
    _EMBED_MODEL_CACHE[ollama_url] = (now, model)
    return model


def _fetch_embedding(ollama_url: str, model: str, text: str) -> Optional[np.ndarray]:
    try:
        resp = requests.post(
            f"{ollama_url}/api/embeddings",
            json={"model": model, "prompt": text[:1500]},
            timeout=2.5,
        )
        if resp.status_code != 200:
            return None
        vec = resp.json().get("embedding")
        if not isinstance(vec, list) or not vec:
            return None
        arr = np.asarray(vec, dtype=np.float32)
        norm = float(np.linalg.norm(arr))
        if norm <= 0.0:
            return None
        return arr / norm
    except Exception:
        return None


def _rerank_with_embeddings(
    ollama_url: str,
    embed_model: str,
    query: str,
    candidates: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    q_vec = _fetch_embedding(ollama_url, embed_model, query)
    if q_vec is None or not candidates:
        return candidates

    # Phase 1: short DB read to check cached embeddings (no HTTP calls under lock).
    hashes: list[str] = []
    texts: list[str] = []
    cached_vecs: list[Optional[np.ndarray]] = []
    with database.engine.begin() as conn:
        _ensure_tables(conn)
        for item in candidates:
            text = f"{item['title']}\n{item['body']}"[:1500]
            h = hashlib.sha256(text.encode("utf-8", errors="ignore")).hexdigest()
            texts.append(text)
            hashes.append(h)
            cached_row = conn.exec_driver_sql(
                "SELECT model, content_hash, vector_blob FROM search_embeddings WHERE doc_id = ?;",
                (item["doc_id"],),
            ).fetchone()
            if cached_row and cached_row[0] == embed_model and cached_row[1] == h:
                cached_vecs.append(np.frombuffer(cached_row[2], dtype=np.float32))
            else:
                cached_vecs.append(None)

    # Phase 2: fetch missing embeddings from Ollama outside any SQLite transaction.
    new_rows: list[tuple[str, str, str, bytes]] = []
    sem_scores: list[tuple[int, float]] = []
    for idx, item in enumerate(candidates):
        vec = cached_vecs[idx]
        if vec is None:
            vec = _fetch_embedding(ollama_url, embed_model, texts[idx])
            if vec is not None:
                new_rows.append((item["doc_id"], embed_model, hashes[idx], vec.tobytes()))
        if vec is not None and vec.shape == q_vec.shape:
            sem_scores.append((idx, float(np.dot(q_vec, vec))))

    # Phase 3: short batch write for any newly fetched embeddings.
    if new_rows:
        with database.engine.begin() as conn:
            _ensure_tables(conn)
            for doc_id, model_name, content_hash, blob in new_rows:
                conn.exec_driver_sql(
                    "INSERT OR REPLACE INTO search_embeddings(doc_id, model, content_hash, vector_blob) VALUES (?, ?, ?, ?);",
                    (doc_id, model_name, content_hash, blob),
                )

    if not sem_scores:
        return candidates

    sem_order = [idx for idx, _ in sorted(sem_scores, key=lambda x: x[1], reverse=True)]
    rrf: dict[int, float] = {}
    k = 60.0
    for rank, idx in enumerate(range(len(candidates)), start=1):
        rrf[idx] = rrf.get(idx, 0.0) + 1.0 / (k + rank)
    for rank, idx in enumerate(sem_order, start=1):
        rrf[idx] = rrf.get(idx, 0.0) + 1.0 / (k + rank)

    ranked_indices = sorted(range(len(candidates)), key=lambda i: rrf.get(i, 0.0), reverse=True)
    out = []
    for i in ranked_indices:
        row = dict(candidates[i])
        row["score"] = round(rrf.get(i, 0.0), 5)
        out.append(row)
    return out


def _make_snippet(body: str, tokens: list[str], max_len: int = 180) -> str:
    clean = re.sub(r"\s+", " ", body or "").strip()
    if not clean:
        return ""
    low = clean.lower()
    pos = -1
    for tok in tokens:
        idx = low.find(tok.lower())
        if idx >= 0:
            pos = idx
            break
    if pos <= 0 or len(clean) <= max_len:
        return clean[:max_len] + ("…" if len(clean) > max_len else "")
    start = max(0, pos - 50)
    snippet = clean[start : start + max_len]
    return ("…" if start > 0 else "") + snippet + ("…" if start + max_len < len(clean) else "")


def search_library(
    db: Session,
    query: str,
    *,
    kind: Optional[str] = None,
    factory_id: Optional[str] = None,
    mode: str = "hybrid",
    limit: int = 15,
) -> dict[str, Any]:
    """Run FTS5 BM25 search with optional local Ollama embedding RRF rerank."""
    raw_q = (query or "").strip()
    tokens = _sanitize_fts_tokens(raw_q)
    if not tokens:
        return {"query": raw_q, "mode_used": "fts5", "total": 0, "results": []}

    ensure_search_index(db)
    eff_limit = max(1, min(int(limit or 15), 50))
    cand_limit = min(40, eff_limit * 2)

    def _run_fts(expr: str) -> list[tuple[Any, ...]]:
        where = ["cogworks_search_fts MATCH ?"]
        params: list[Any] = [expr]
        if kind:
            where.append("kind = ?")
            params.append(kind.strip().lower())
        if factory_id:
            where.append("factory_id = ?")
            params.append(factory_id.strip())
        params.append(cand_limit)
        sql = (
            "SELECT doc_id, kind, factory_id, ref_id, title, body, bm25(cogworks_search_fts) AS rank "
            f"FROM cogworks_search_fts WHERE {' AND '.join(where)} ORDER BY rank LIMIT ?;"
        )
        with database.engine.connect() as conn:
            return conn.exec_driver_sql(sql, tuple(params)).fetchall()

    rows = _run_fts(_build_fts_expr(tokens, "AND"))
    if not rows and len(tokens) > 1:
        rows = _run_fts(_build_fts_expr(tokens, "OR"))

    candidates: list[dict[str, Any]] = []
    for r in rows:
        spec = FACTORIES_BY_ID.get(str(r[2]))
        candidates.append(
            {
                "doc_id": str(r[0]),
                "kind": str(r[1]),
                "factory_id": str(r[2]),
                "factory_name": spec.name if spec else str(r[2]).title(),
                "ref_id": str(r[3]),
                "title": str(r[4]),
                "body": str(r[5]),
                "snippet": _make_snippet(str(r[5]), tokens),
                "score": round(float(-r[6]) if r[6] is not None else 0.0, 4),
                "tab": _default_tab_for_kind(str(r[1])),
            }
        )

    mode_used = "fts5"
    if (mode or "hybrid").strip().lower() == "hybrid" and candidates:
        cfg = get_ai_config(db, include_secret=False)
        if cfg.get("provider_mode") in {"ollama", "hybrid"}:
            embed_model = _detect_ollama_embed_model(cfg["ollama_url"])
            if embed_model:
                candidates = _rerank_with_embeddings(cfg["ollama_url"], embed_model, raw_q, candidates[:12]) + candidates[12:]
                mode_used = f"hybrid:{embed_model}"

    trimmed = []
    for item in candidates[:eff_limit]:
        clean_item = {k: v for k, v in item.items() if k != "body"}
        trimmed.append(clean_item)

    return {
        "query": raw_q,
        "mode_used": mode_used,
        "total": len(trimmed),
        "results": trimmed,
    }
