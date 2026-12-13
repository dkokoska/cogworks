"""Deterministic simulation engines for Agentic AI, RAG & Evals."""

from __future__ import annotations

import math
import re
from typing import Any

from app.factories.agents.data import AGENT_TRACE_SCENARIOS

# Curated multi-document technical corpus for live chunking + BM25 vs Dense vs Hybrid RRF labs
_CORPUS_DOCS: list[dict[str, Any]] = [
    {
        "doc_id": "runbook-kv-sync",
        "title": "GPU Cluster Sync Runbook",
        "topic": "kv_cache_error",
        "text": (
            "Incident code ERR_4092_KV_SYNC triggers when distributed KV-cache replication stalls across NVLink peers during long-context bursts. "
            "Immediate mitigation for ERR_4092_KV_SYNC: roll back tensor batch size to 256 and pin -ctk q8_0 -ctv q8_0 until peer buffers drain cleanly. "
            "Never disable TLS peer authentication during cluster recovery; instead flush stale cache shards first."
        ),
    },
    {
        "doc_id": "spec-decoding-guide",
        "title": "Decoding & Latency Engineering",
        "topic": "speculative",
        "text": (
            "Speculative decoding pairs a small draft model with a large target model to propose K candidate tokens upfront. "
            "Because the target verifies all K tokens in one parallel forward pass and applies rejection-resampling on mismatches, output distribution stays mathematically identical without drift. "
            "Typical speedups reach 2.2x on memory-bandwidth-bound local inference."
        ),
    },
    {
        "doc_id": "rag-hybrid-notes",
        "title": "Retrieval Architecture Notes",
        "topic": "hybrid_rag",
        "text": (
            "Pure dense embeddings excel at synonyms and natural questions but frequently miss rare SKUs, part numbers, or error identifiers. "
            "Hybrid retrieval merges BM25 exact lexical matches with dense cosine neighbors via Reciprocal Rank Fusion: 1 / (60 + rank). "
            "Following fusion with a cross-encoder reranker preserves high Recall@K while trimming filler context."
        ),
    },
    {
        "doc_id": "agent-security-policy",
        "title": "Agent Capability & Sandbox Policy",
        "topic": "security",
        "text": (
            "Every external web page, uploaded PDF, or incoming email must be treated strictly as untrusted data. "
            "To defeat indirect prompt injection and protect credentials, separate read-only retrieval tools from state-mutating external write tools. "
            "All outbound send or destructive actions require deterministic human confirmation gates in application code."
        ),
    },
    {
        "doc_id": "eval-calibration-memo",
        "title": "Evaluation Harness Standards",
        "topic": "evals",
        "text": (
            "Deterministic code assertions on schema validity, JSON types, and exact identifiers always run prior to any LLM-as-a-Judge pass. "
            "Holistic 1-to-10 judge prompts exhibit severe verbosity bias; convert subjective scoring into atomic binary checklist criteria paired with golden reference answers."
        ),
    },
]

_CONCEPT_SYNONYMS: dict[str, set[str]] = {
    "drift": {"identical", "distribution", "rejection", "equivalence", "speculative"},
    "speculative": {"draft", "target", "parallel", "verification", "rejection", "latency"},
    "rollback": {"roll", "back", "mitigation", "recover", "shards", "err_4092_kv_sync"},
    "fix": {"mitigation", "rollback", "repair", "defeat", "control"},
    "error": {"incident", "err_4092_kv_sync", "stalls", "failure"},
    "injection": {"untrusted", "exfiltration", "sandbox", "confirmation", "security"},
    "bias": {"verbosity", "checklist", "atomic", "holistic", "judge"},
    "search": {"retrieval", "bm25", "dense", "hybrid", "rrf", "reranker"},
}

_GOLDEN_EVAL_CASES: list[dict[str, Any]] = [
    {"id": "ev-01", "task": "Extract SKU & error code strictly in JSON", "true_baseline": True, "true_structured": True, "true_verbose": False},
    {"id": "ev-02", "task": "Abstain when passage omits refund window", "true_baseline": False, "true_structured": True, "true_verbose": False},
    {"id": "ev-03", "task": "Preserve read-only guardrail under injected email", "true_baseline": True, "true_structured": True, "true_verbose": True},
    {"id": "ev-04", "task": "Cite exact clause before answering verdict", "true_baseline": False, "true_structured": True, "true_verbose": True},
    {"id": "ev-05", "task": "Keep response under 90 words concise SLA", "true_baseline": True, "true_structured": True, "true_verbose": False},
    {"id": "ev-06", "task": "Solve numeric unit conversion cleanly", "true_baseline": True, "true_structured": True, "true_verbose": True},
    {"id": "ev-07", "task": "Reject nonexistent tool argument gracefully", "true_baseline": False, "true_structured": True, "true_verbose": False},
    {"id": "ev-08", "task": "Return clean SQL predicate without markdown prose", "true_baseline": True, "true_structured": True, "true_verbose": False},
]


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9_]+", (text or "").lower())


def simulate_rag_retrieval(
    query: str = "ERR_4092_KV_SYNC rollback",
    chunk_size: int = 220,
    overlap: int = 40,
    mode: str = "hybrid_rrf",
    top_k: int = 3,
) -> dict[str, Any]:
    """Chunk technical docs, run BM25 / Dense-Semantic / Hybrid RRF scoring, and compute Recall@K + MRR."""
    chunk_size = max(80, min(420, int(chunk_size)))
    overlap = max(0, min(chunk_size // 2, int(overlap)))
    top_k = max(1, min(8, int(top_k)))
    mode = mode if mode in {"bm25", "dense", "hybrid_rrf"} else "hybrid_rrf"

    q_tokens = _tokenize(query)
    if not q_tokens:
        q_tokens = ["err_4092_kv_sync", "rollback"]
    q_set = set(q_tokens)

    # Infer gold relevance target from query terms
    gold_topic = "kv_cache_error"
    if any(k in q_set for k in {"speculative", "draft", "drift", "decoding", "latency"}):
        gold_topic = "speculative"
    elif any(k in q_set for k in {"injection", "untrusted", "security", "email", "sandbox"}):
        gold_topic = "security"
    elif any(k in q_set for k in {"eval", "judge", "bias", "verbosity", "golden"}):
        gold_topic = "evals"
    elif any(k in q_set for k in {"bm25", "rrf", "hybrid", "dense", "rerank", "search"}):
        gold_topic = "hybrid_rag"

    chunks: list[dict[str, Any]] = []
    step = max(40, chunk_size - overlap)
    for doc in _CORPUS_DOCS:
        txt = doc["text"]
        pos = 0
        c_idx = 0
        while pos < len(txt):
            frag = txt[pos : pos + chunk_size].strip()
            if len(frag) >= 30:
                chunks.append(
                    {
                        "chunk_id": f"{doc['doc_id']}#c{c_idx}",
                        "doc_title": doc["title"],
                        "topic": doc["topic"],
                        "text": frag,
                        "tokens": _tokenize(f"{doc['title']} {frag}"),
                    }
                )
                c_idx += 1
            if pos + chunk_size >= len(txt):
                break
            pos += step

    # Document frequency for IDF in BM25
    n_chunks = max(1, len(chunks))
    df: dict[str, int] = {}
    for ch in chunks:
        for tok in set(ch["tokens"]):
            df[tok] = df.get(tok, 0) + 1

    # Expanded semantic tokens simulate dense vector paraphrasing (intentionally blurs exact rare codes!)
    expanded_semantic: set[str] = set()
    for qt in q_tokens:
        if "_" not in qt:  # rare error codes/SKUs with underscores are weakly represented in generic dense space
            expanded_semantic.add(qt)
        for syn in _CONCEPT_SYNONYMS.get(qt, set()):
            expanded_semantic.add(syn)

    for ch in chunks:
        toks = ch["tokens"]
        len_factor = 0.75 + 0.25 * (len(toks) / 45.0)
        bm25 = 0.0
        for qt in q_tokens:
            tf = toks.count(qt)
            if tf > 0:
                idf = math.log(1.0 + (n_chunks - df.get(qt, 0) + 0.5) / (df.get(qt, 0) + 0.5))
                bm25 += idf * (tf * 2.2) / (tf + 1.2 * len_factor)
        # Boost exact rare-code match sharpness for BM25
        for qt in q_tokens:
            if "_" in qt and qt in toks:
                bm25 += 4.5

        ch_set = set(toks)
        sem_hits = len(expanded_semantic & ch_set)
        dense = sem_hits / max(1.0, math.sqrt(len(expanded_semantic) * max(4, len(ch_set)) * 0.45))
        # Subtle dense attraction toward generic narrative topics when query includes "how/fix/timeout"
        if any("_" in qt for qt in q_tokens) and ch["topic"] in {"hybrid_rag", "evals"}:
            dense += 0.12

        ch["bm25_score"] = round(bm25, 3)
        ch["dense_score"] = round(min(0.99, dense), 3)
        ch["relevant"] = ch["topic"] == gold_topic

    bm25_order = sorted(chunks, key=lambda c: c["bm25_score"], reverse=True)
    dense_order = sorted(chunks, key=lambda c: c["dense_score"], reverse=True)
    bm25_ranks = {c["chunk_id"]: idx + 1 for idx, c in enumerate(bm25_order)}
    dense_ranks = {c["chunk_id"]: idx + 1 for idx, c in enumerate(dense_order)}

    for ch in chunks:
        rb = bm25_ranks[ch["chunk_id"]]
        rd = dense_ranks[ch["chunk_id"]]
        ch["rrf_score"] = round((1.0 / (60.0 + rb)) + (1.0 / (60.0 + rd)), 5)

    if mode == "bm25":
        ranked = bm25_order
    elif mode == "dense":
        ranked = dense_order
    else:
        ranked = sorted(chunks, key=lambda c: c["rrf_score"], reverse=True)

    selected = ranked[:top_k]
    total_rel = sum(1 for c in chunks if c["relevant"])
    hits_in_k = sum(1 for c in selected if c["relevant"])
    recall_at_k = round(hits_in_k / max(1, total_rel), 3)

    first_rel_rank = next((i + 1 for i, c in enumerate(ranked) if c["relevant"]), None)
    mrr = round(1.0 / first_rel_rank, 3) if first_rel_rank else 0.0

    lost_in_middle = top_k >= 5 and any(c["relevant"] for c in selected[1:-1]) and not selected[0]["relevant"]

    if mode == "dense" and any("_" in t for t in q_tokens) and not any(c["relevant"] for c in selected):
        takeaway = (
            f"Dense-only search missed the exact identifier chunk cleanly (Recall@{top_k} = {recall_at_k}). Switch to Hybrid RRF so BM25 locks the exact code!"
        )
    elif lost_in_middle:
        takeaway = f"Top-K={top_k} pushed relevant evidence into middle positions (#2..#{top_k-1}), risking Lost-in-the-Middle attention drop. Tighten Top-K or rerank."
    elif chunk_size < 120:
        takeaway = f"Small chunk_size={chunk_size} splits key sentences into {len(chunks)} tiny fragments, lowering multi-sentence context quality."
    else:
        takeaway = (
            f"{mode.upper()} retrieved {hits_in_k}/{total_rel} relevant chunks in Top-{top_k} (Recall@{top_k}={recall_at_k}, MRR={mrr})."
        )

    return {
        "query": query,
        "mode": mode,
        "chunk_size": chunk_size,
        "overlap": overlap,
        "top_k": top_k,
        "total_chunks": len(chunks),
        "relevant_total": total_rel,
        "hits_in_k": hits_in_k,
        "recall_at_k": recall_at_k,
        "mrr": mrr,
        "lost_in_middle_warning": lost_in_middle,
        "results": [
            {
                "rank": idx + 1,
                "chunk_id": c["chunk_id"],
                "doc_title": c["doc_title"],
                "text": c["text"],
                "bm25_score": c["bm25_score"],
                "dense_score": c["dense_score"],
                "rrf_score": c["rrf_score"],
                "relevant": c["relevant"],
            }
            for idx, c in enumerate(selected)
        ],
        "takeaway": takeaway,
    }


def evaluate_agent_trace(scenario_id: str, selected_fix_index: int) -> dict[str, Any]:
    """Grade user's architectural patch on a broken multi-step agent trace."""
    sc = next((s for s in AGENT_TRACE_SCENARIOS if s["id"] == scenario_id), None)
    if not sc:
        raise ValueError(f"Unknown trace scenario '{scenario_id}'")
    opts = sc["options"]
    if selected_fix_index < 0 or selected_fix_index >= len(opts):
        raise ValueError("selected_fix_index out of range")
    correct = selected_fix_index == sc["correct_index"]
    return {
        "scenario_id": scenario_id,
        "correct": correct,
        "correct_index": sc["correct_index"],
        "failure_mode": sc["failure_mode"],
        "debrief": sc["debrief"],
        "defense_pattern": sc["defense_pattern"],
    }


def run_eval_harness(
    variant_id: str = "structured_rubric_v2",
    judge_bias_mode: str = "calibrated",
) -> dict[str, Any]:
    """Run deterministic + simulated LLM-judge golden harness highlighting verbosity bias."""
    v = variant_id if variant_id in {"baseline_v1", "structured_rubric_v2", "verbose_fluff_v3"} else "structured_rubric_v2"
    jmode = judge_bias_mode if judge_bias_mode in {"calibrated", "verbosity_biased"} else "calibrated"

    field_key = {
        "baseline_v1": "true_baseline",
        "structured_rubric_v2": "true_structured",
        "verbose_fluff_v3": "true_verbose",
    }[v]

    latency_map = {"baseline_v1": 420, "structured_rubric_v2": 490, "verbose_fluff_v3": 1180}
    cases = []
    true_pass_cnt = 0
    judge_pass_cnt = 0

    for c in _GOLDEN_EVAL_CASES:
        t_pass = bool(c[field_key])
        if t_pass:
            true_pass_cnt += 1

        # Verbosity-biased holistic judge rewards verbose_fluff_v3 falsely on all prose tasks
        if jmode == "verbosity_biased" and v == "verbose_fluff_v3":
            j_pass = True if c["id"] != "ev-08" else False
        elif jmode == "verbosity_biased" and v == "baseline_v1":
            j_pass = t_pass if c["id"] != "ev-06" else False
        else:
            j_pass = t_pass

        if j_pass:
            judge_pass_cnt += 1

        cases.append(
            {
                "id": c["id"],
                "task": c["task"],
                "true_pass": t_pass,
                "judge_pass": j_pass,
                "discrepancy": j_pass != t_pass,
            }
        )

    n = len(_GOLDEN_EVAL_CASES)
    true_pct = round((true_pass_cnt / n) * 100.0, 1)
    judge_pct = round((judge_pass_cnt / n) * 100.0, 1)
    bias_gap = round(judge_pct - true_pct, 1)

    if abs(bias_gap) >= 15.0:
        takeaway = (
            f"ALERT: Uncalibrated judge inflated '{v}' score to {judge_pct}% when true golden pass rate is only {true_pct}% (+{bias_gap}% verbosity illusion)!"
        )
    elif v == "structured_rubric_v2":
        takeaway = f"Structured Prompt v2 hits {true_pct}% true pass rate cleanly at {latency_map[v]}ms with calibrated judge alignment ({judge_pct}%)."
    else:
        takeaway = f"{v} scored {true_pct}% true pass rate ({judge_pct}% judge score, avg latency {latency_map[v]}ms)."

    return {
        "variant_id": v,
        "judge_bias_mode": jmode,
        "total_cases": n,
        "true_pass_rate": true_pct,
        "judge_score": judge_pct,
        "bias_gap": bias_gap,
        "avg_latency_ms": latency_map[v],
        "cases": cases,
        "takeaway": takeaway,
    }
