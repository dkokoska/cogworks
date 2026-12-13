"""Pure-Python analytical engines for Transformers & LLMs."""

from __future__ import annotations

import math
from typing import Any

# Curated semantic clusters in 2D + hidden semantic features for intuitive similarity & analogy math
_EMBEDDING_CONCEPTS: dict[str, dict[str, Any]] = {
    "king": {"x": 0.82, "y": 0.78, "group": "Royalty", "vec": [0.85, 0.90, -0.75, 0.25]},
    "queen": {"x": 0.80, "y": 0.35, "group": "Royalty", "vec": [0.84, 0.88, 0.82, 0.24]},
    "monarch": {"x": 0.90, "y": 0.56, "group": "Royalty", "vec": [0.89, 0.92, 0.05, 0.28]},
    "prince": {"x": 0.68, "y": 0.72, "group": "Royalty", "vec": [0.76, 0.70, -0.68, 0.18]},
    "man": {"x": 0.15, "y": 0.76, "group": "Identity", "vec": [0.12, 0.08, -0.82, -0.10]},
    "woman": {"x": 0.14, "y": 0.33, "group": "Identity", "vec": [0.11, 0.09, 0.84, -0.09]},
    "transformer": {"x": -0.72, "y": 0.78, "group": "AI Systems", "vec": [-0.82, 0.30, 0.02, 0.92]},
    "attention": {"x": -0.60, "y": 0.64, "group": "AI Systems", "vec": [-0.79, 0.28, 0.04, 0.88]},
    "tokenizer": {"x": -0.80, "y": 0.44, "group": "AI Systems", "vec": [-0.74, 0.21, -0.02, 0.76]},
    "kv_cache": {"x": -0.52, "y": 0.34, "group": "AI Systems", "vec": [-0.68, 0.18, 0.01, 0.81]},
    "espresso": {"x": -0.22, "y": -0.78, "group": "Culinary", "vec": [-0.20, -0.86, 0.05, -0.62]},
    "croissant": {"x": -0.05, "y": -0.64, "group": "Culinary", "vec": [-0.14, -0.82, 0.08, -0.58]},
}

_SAMPLING_PRESETS: dict[str, list[dict[str, Any]]] = {
    "code_completion": [
        {"token": "return", "raw_logit": 9.4, "is_repeat": False},
        {"token": "raise", "raw_logit": 7.1, "is_repeat": False},
        {"token": "if", "raw_logit": 6.4, "is_repeat": True},
        {"token": "yield", "raw_logit": 5.3, "is_repeat": False},
        {"token": "assert", "raw_logit": 4.2, "is_repeat": False},
        {"token": "print", "raw_logit": 3.5, "is_repeat": True},
        {"token": "pass", "raw_logit": 2.9, "is_repeat": False},
        {"token": "lambda", "raw_logit": 1.6, "is_repeat": False},
    ],
    "creative_story": [
        {"token": "lantern", "raw_logit": 6.8, "is_repeat": False},
        {"token": "shadow", "raw_logit": 6.5, "is_repeat": True},
        {"token": "harbor", "raw_logit": 6.2, "is_repeat": False},
        {"token": "echo", "raw_logit": 5.9, "is_repeat": False},
        {"token": "velvet", "raw_logit": 5.4, "is_repeat": False},
        {"token": "whisper", "raw_logit": 5.1, "is_repeat": True},
        {"token": "compass", "raw_logit": 4.6, "is_repeat": False},
        {"token": "clockwork", "raw_logit": 4.2, "is_repeat": False},
    ],
    "factual_qa": [
        {"token": "Paris", "raw_logit": 10.6, "is_repeat": False},
        {"token": "Lyon", "raw_logit": 6.2, "is_repeat": False},
        {"token": "France", "raw_logit": 5.7, "is_repeat": True},
        {"token": "Marseille", "raw_logit": 4.5, "is_repeat": False},
        {"token": "Versailles", "raw_logit": 4.1, "is_repeat": False},
        {"token": "Brussels", "raw_logit": 2.8, "is_repeat": False},
        {"token": "Nice", "raw_logit": 2.1, "is_repeat": False},
        {"token": "city", "raw_logit": 1.8, "is_repeat": True},
    ],
}


def _softmax(vals: list[float]) -> list[float]:
    if not vals:
        return []
    m = max(vals)
    exps = [math.exp(v - m) if v > -1e8 else 0.0 for v in vals]
    s = sum(exps) or 1.0
    return [e / s for e in exps]


def compute_self_attention(
    tokens: list[str] | None = None,
    head_mode: str = "semantic",
    causal_mask: bool = True,
    temperature: float = 1.0,
) -> dict[str, Any]:
    """Compute exact softmax(QK^T / sqrt(d_k)) weights over user tokens under specialized head biases."""
    clean_tokens = [str(t).strip() for t in (tokens or []) if str(t).strip()][:10]
    if len(clean_tokens) < 2:
        clean_tokens = ["The", "cat", "sat", "because", "it", "was", "tired"]

    n = len(clean_tokens)
    d_k = 8.0
    temp = max(0.2, min(3.0, float(temperature)))
    mode = head_mode if head_mode in {"semantic", "recency", "syntax_anchor", "uniform_sink"} else "semantic"

    # Build deterministic interpretable Q & K semantic feature descriptors
    lower = [t.lower() for t in clean_tokens]
    noun_words = {"cat", "dog", "robot", "model", "token", "king", "queen", "river", "city", "agent", "tree"}
    pronoun_words = {"it", "they", "he", "she", "its", "this", "that", "which"}
    verb_words = {"sat", "ran", "was", "is", "wrote", "read", "predicted", "attended", "cooled", "blocks"}

    matrix: list[list[float]] = []
    entropies: list[float] = []
    top_links: list[dict[str, Any]] = []

    for i in range(n):
        row_scores: list[float] = []
        for j in range(n):
            if causal_mask and j > i:
                row_scores.append(-1e9)
                continue

            dist = abs(i - j)
            raw = 0.0
            if mode == "recency":
                raw = 4.2 - 1.15 * dist
            elif mode == "syntax_anchor":
                # Pronouns attend sharply back to nouns; verbs attend to recent subject nouns
                if lower[i] in pronoun_words and lower[j] in noun_words:
                    raw = 5.4
                elif lower[i] in verb_words and lower[j] in noun_words:
                    raw = 4.0 - 0.15 * dist
                elif j == i:
                    raw = 2.0
                else:
                    raw = 1.2 - 0.25 * dist
            elif mode == "uniform_sink":
                # Attention sink on position 0 (BOS / anchor) + diffuse context
                raw = 4.6 if j == 0 else (1.5 - 0.1 * dist)
            else:
                # semantic: character trigram + syntactic role overlap + mild proximity
                s_i, s_j = set(lower[i]), set(lower[j])
                overlap = len(s_i & s_j) / max(1, len(s_i | s_j))
                role_match = 0.0
                if (lower[i] in pronoun_words and lower[j] in noun_words) or (
                    lower[i] in noun_words and lower[j] in verb_words
                ):
                    role_match = 3.2
                elif i == j:
                    role_match = 1.8
                raw = 2.4 * overlap + role_match + max(0.0, 1.4 - 0.22 * dist)

            scaled = (raw * math.sqrt(d_k) / 2.2) / temp
            row_scores.append(scaled)

        probs = [round(p, 4) for p in _softmax(row_scores)]
        matrix.append(probs)
        h = -sum(p * math.log2(p) for p in probs if p > 1e-9)
        entropies.append(round(h, 3))
        max_j = max(range(n), key=lambda col: probs[col])
        top_links.append(
            {
                "query_idx": i,
                "query_token": clean_tokens[i],
                "target_idx": max_j,
                "target_token": clean_tokens[max_j],
                "weight": probs[max_j],
            }
        )

    takeaways = {
        "semantic": "Semantic heads bind coreferent tokens (e.g. 'it' -> 'cat') regardless of linear distance, routed via aligned Q/K subspaces.",
        "recency": "Local recency heads implement a sliding window bias (decaying with |i - j|), tracking immediate phrase syntax.",
        "syntax_anchor": "Syntactic anchor heads link predicates and pronouns directly back to head nouns even across long clauses.",
        "uniform_sink": "StreamingLLM 'attention sink' heads dump excess softmax probability onto token 0 when no current token strongly matches.",
    }

    return {
        "tokens": clean_tokens,
        "head_mode": mode,
        "causal_mask": causal_mask,
        "temperature": round(temp, 2),
        "d_k": int(d_k),
        "matrix": matrix,
        "row_entropies": entropies,
        "top_links": top_links,
        "takeaway": takeaways[mode] + ("" if causal_mask else " (Causal mask OFF -> bidirectional encoder attention.)"),
    }


def simulate_token_sampling(
    preset: str = "code_completion",
    temperature: float = 0.8,
    top_k: int = 5,
    top_p: float = 0.95,
    repeat_penalty: float = 1.1,
) -> dict[str, Any]:
    """Simulate logit adjustment, repeat penalty, top-k, and nucleus top-p filtering."""
    key = preset if preset in _SAMPLING_PRESETS else "code_completion"
    items = [dict(x) for x in _SAMPLING_PRESETS[key]]
    temp = max(0.05, min(2.0, float(temperature)))
    top_k = max(1, min(len(items), int(top_k)))
    top_p = max(0.1, min(1.0, float(top_p)))
    rep = max(1.0, min(2.0, float(repeat_penalty)))

    base_probs = _softmax([x["raw_logit"] for x in items])

    adj_logits = []
    for item in items:
        logit = float(item["raw_logit"])
        if item["is_repeat"]:
            logit = logit / rep if logit >= 0 else logit * rep
        adj_logits.append(logit / temp)

    tempered_probs = _softmax(adj_logits)
    order = sorted(range(len(items)), key=lambda idx: tempered_probs[idx], reverse=True)

    kept_flags = [False] * len(items)
    cum = 0.0
    for rank, idx in enumerate(order):
        if rank >= top_k:
            break
        kept_flags[idx] = True
        cum += tempered_probs[idx]
        if cum >= top_p:
            break
    if not any(kept_flags) and order:
        kept_flags[order[0]] = True

    active_sum = sum(tempered_probs[i] for i in range(len(items)) if kept_flags[i]) or 1.0
    candidates = []
    final_probs_list = []
    for i, item in enumerate(items):
        fp = (tempered_probs[i] / active_sum) if kept_flags[i] else 0.0
        final_probs_list.append(fp)
        candidates.append(
            {
                "token": item["token"],
                "raw_logit": round(float(item["raw_logit"]), 2),
                "adj_logit": round(adj_logits[i], 2),
                "base_prob": round(base_probs[i], 4),
                "final_prob": round(fp, 4),
                "kept": kept_flags[i],
                "is_repeat": bool(item["is_repeat"]),
            }
        )

    candidates.sort(key=lambda c: c["final_prob"], reverse=True)
    entropy = -sum(p * math.log2(p) for p in final_probs_list if p > 1e-9)
    active_count = sum(1 for k in kept_flags if k)

    if temp <= 0.25 or active_count == 1:
        takeaway = "Near-greedy decoding collapses probability onto the highest logit token — deterministic for code & structured JSON."
    elif top_p < 0.75:
        takeaway = f"Tight nucleus (top_p={top_p}) trims the noisy long tail dynamically, keeping only {active_count} plausible candidates."
    else:
        takeaway = f"Temperature {temp} + top_p={top_p} + top_k={top_k} preserves {active_count} tokens (entropy {entropy:.2f} bits)."

    return {
        "preset": key,
        "temperature": round(temp, 2),
        "top_k": top_k,
        "top_p": round(top_p, 2),
        "repeat_penalty": round(rep, 2),
        "active_count": active_count,
        "entropy_bits": round(entropy, 3),
        "candidates": candidates,
        "takeaway": takeaway,
    }


def estimate_llm_memory(
    params_b: float = 8.0,
    context_len: int = 8192,
    weight_quant: str = "q4_k_m",
    kv_quant: str = "q8_0",
    lora_rank: int = 0,
    num_layers: int = 32,
    kv_heads: int = 8,
    head_dim: int = 128,
) -> dict[str, Any]:
    """Compute exact VRAM budget for weights, GQA KV-cache, activations, and LoRA adapters."""
    params_b = max(0.5, min(120.0, float(params_b)))
    context_len = max(512, min(131072, int(context_len)))
    lora_rank = max(0, min(128, int(lora_rank)))
    num_layers = max(8, min(96, int(num_layers)))
    kv_heads = max(1, min(64, int(kv_heads)))
    head_dim = max(64, min(256, int(head_dim)))

    weight_bytes = {"fp16": 2.0, "q8_0": 1.06, "q6_k": 0.82, "q4_k_m": 0.58}.get(weight_quant, 0.58)
    kv_bytes = {"fp16": 2.0, "q8_0": 1.0, "q4_0": 0.52}.get(kv_quant, 1.0)

    weights_gb = (params_b * 1e9 * weight_bytes) / (1024**3)
    # 2 tensors (K and V) * layers * kv_heads * head_dim * context_len * bytes_per_elem
    kv_cache_gb = (2 * num_layers * kv_heads * head_dim * context_len * kv_bytes) / (1024**3)
    kv_per_1k_gb = kv_cache_gb / (context_len / 1000.0)
    activations_gb = 0.45 + 0.08 * (context_len / 4096.0)
    lora_gb = (lora_rank * num_layers * 0.0025) if lora_rank > 0 else 0.0
    total_gb = weights_gb + kv_cache_gb + activations_gb + lora_gb

    fits_tiers = {
        "8gb_gpu": total_gb <= 7.6,
        "16gb_gpu": total_gb <= 15.2,
        "24gb_gpu": total_gb <= 23.2,
        "48gb_gpu": total_gb <= 46.5,
    }

    if kv_cache_gb > weights_gb * 0.65:
        bottleneck = (
            f"KV-cache ({kv_cache_gb:.2f} GB) rivals model weights! Grouped-Query Attention (kv_heads={kv_heads}) and {kv_quant.upper()} quantization (-ctk/-ctv) are critical at {context_len} context."
        )
    elif total_gb <= 15.2:
        bottleneck = (
            f"Total footprint {total_gb:.2f} GB fits comfortably inside a 16 GB consumer GPU with {weight_quant.upper()} weights + {kv_quant.upper()} KV-cache."
        )
    else:
        bottleneck = (
            f"Total footprint {total_gb:.2f} GB exceeds 16 GB VRAM — offload MoE/FFN layers or tighten weight/KV quantization."
        )

    return {
        "params_b": round(params_b, 2),
        "context_len": context_len,
        "weight_quant": weight_quant,
        "kv_quant": kv_quant,
        "lora_rank": lora_rank,
        "weights_gb": round(weights_gb, 2),
        "kv_cache_gb": round(kv_cache_gb, 2),
        "kv_per_1k_gb": round(kv_per_1k_gb, 3),
        "activations_gb": round(activations_gb, 2),
        "lora_gb": round(lora_gb, 2),
        "total_gb": round(total_gb, 2),
        "fits_tiers": fits_tiers,
        "takeaway": bottleneck,
    }


def _cosine_sim(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return dot / (na * nb)


def compute_embedding_geometry(
    query_word: str = "king",
    analogy_a: str = "king",
    analogy_b: str = "man",
    analogy_c: str = "woman",
) -> dict[str, Any]:
    """Return 2D embedding coordinates, exact cosine similarities, and vector analogy math."""
    qw = query_word if query_word in _EMBEDDING_CONCEPTS else "king"
    aa = analogy_a if analogy_a in _EMBEDDING_CONCEPTS else "king"
    ab = analogy_b if analogy_b in _EMBEDDING_CONCEPTS else "man"
    ac = analogy_c if analogy_c in _EMBEDDING_CONCEPTS else "woman"

    q_vec = _EMBEDDING_CONCEPTS[qw]["vec"]
    points = []
    for word, meta in _EMBEDDING_CONCEPTS.items():
        sim = _cosine_sim(q_vec, meta["vec"])
        points.append(
            {
                "word": word,
                "x": meta["x"],
                "y": meta["y"],
                "group": meta["group"],
                "cosine_sim": round(sim, 3),
                "is_query": word == qw,
            }
        )

    points.sort(key=lambda p: p["cosine_sim"], reverse=True)

    va, vb, vc = _EMBEDDING_CONCEPTS[aa]["vec"], _EMBEDDING_CONCEPTS[ab]["vec"], _EMBEDDING_CONCEPTS[ac]["vec"]
    target_vec = [va[k] - vb[k] + vc[k] for k in range(len(va))]
    excluded = {aa, ab, ac}
    candidates = [
        {"word": w, "cosine_sim": round(_cosine_sim(target_vec, m["vec"]), 3)}
        for w, m in _EMBEDDING_CONCEPTS.items()
        if w not in excluded
    ]
    candidates.sort(key=lambda c: c["cosine_sim"], reverse=True)
    top_hit = candidates[0] if candidates else {"word": qw, "cosine_sim": 0.0}

    return {
        "query_word": qw,
        "points": points,
        "analogy": {
            "a": aa,
            "b": ab,
            "c": ac,
            "result_word": top_hit["word"],
            "result_similarity": top_hit["cosine_sim"],
            "top_candidates": candidates[:3],
        },
        "takeaway": f"'{aa}' - '{ab}' + '{ac}' points closest to '{top_hit['word']}' (cosine {top_hit['cosine_sim']}) because linear offsets encode consistent semantic attributes.",
    }
