"""Deterministic mathematical engines for Information Theory & Discrete Math:
1. Shannon Entropy H(X), Self-Information & Optimal Prefix Huffman Coding
2. Cross-Entropy H(P, Q), Forward vs Reverse KL Divergence, JSD & Perplexity 2^H
3. Shannon-Hartley Channel Capacity, Binary Symmetric Channel C(p) & Hamming (7,4) Single-Bit ECC
"""

from __future__ import annotations

import heapq
import math
from typing import Any


def analyze_shannon_huffman(
    text: str = "AAAABBBCCD",
    custom_probs: list[float] | None = None,
) -> dict[str, Any]:
    """Compute exact Shannon entropy H(X), redundancy, optimal Huffman prefix codes & savings."""
    raw = (text or "").strip()
    if not raw and not custom_probs:
        raw = "AAAABBBCCD"

    counts: dict[str, int] = {}
    if custom_probs:
        for idx, p in enumerate(custom_probs[:12]):
            sym = chr(ord("A") + idx)
            counts[sym] = max(1, int(round(max(0.001, float(p)) * 1000)))
        sample_seq = "".join(sym * max(1, cnt // 50) for sym, cnt in counts.items()) or "ABCD"
    else:
        sample_seq = raw[:240]
        for ch in sample_seq:
            label = "␣" if ch == " " else ch
            counts[label] = counts.get(label, 0) + 1

    total = max(1, sum(counts.values()))
    symbols = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))

    # Build canonical Huffman binary tree
    heap: list[tuple[int, int, Any]] = []
    uid = 0
    for sym, cnt in symbols:
        heapq.heappush(heap, (cnt, uid, sym))
        uid += 1

    codes: dict[str, str] = {}
    if len(symbols) == 1:
        codes[symbols[0][0]] = "0"
    else:
        while len(heap) > 1:
            c1, _, n1 = heapq.heappop(heap)
            c2, _, n2 = heapq.heappop(heap)
            heapq.heappush(heap, (c1 + c2, uid, (n1, n2)))
            uid += 1

        def _walk(node: Any, prefix: str) -> None:
            if isinstance(node, str):
                codes[node] = prefix or "0"
            else:
                _walk(node[0], prefix + "0")
                _walk(node[1], prefix + "1")

        _walk(heap[0][2], "")

    entropy = 0.0
    avg_code_len = 0.0
    codebook: list[dict[str, Any]] = []

    for sym, cnt in symbols:
        p = cnt / total
        self_info = -math.log2(p)
        cw = codes[sym]
        clen = len(cw)
        entropy += p * self_info
        avg_code_len += p * clen
        codebook.append(
            {
                "symbol": sym,
                "count": cnt,
                "prob": round(p, 4),
                "self_info_bits": round(self_info, 3),
                "codeword": cw,
                "code_len": clen,
            }
        )

    k = max(1, len(symbols))
    max_entropy = math.log2(k) if k > 1 else 1.0
    fixed_len_bits = max(1, math.ceil(math.log2(k))) if k > 1 else 1
    redundancy_pct = max(0.0, (1.0 - (entropy / max_entropy)) * 100.0) if max_entropy > 0 else 0.0
    compression_saving_pct = max(0.0, (1.0 - (avg_code_len / fixed_len_bits)) * 100.0)

    if custom_probs:
        encoded_bits = "".join(codes[sym] for sym in list(counts.keys())[:10])
    else:
        encoded_bits = "".join(codes["␣" if ch == " " else ch] for ch in sample_seq[:32])

    intuition = (
        f"Across {k} distinct symbols, Shannon Entropy H(X) = {entropy:.3f} bits/sym "
        f"(vs {fixed_len_bits:.0f}-bit fixed encoding, max {max_entropy:.3f} bits). "
        f"Optimal Huffman achieves {avg_code_len:.3f} bits/sym ({compression_saving_pct:.1f}% savings) with zero prefix ambiguity!"
    )

    return {
        "symbol_count": k,
        "total_tokens": len(sample_seq),
        "entropy_bits": round(entropy, 4),
        "max_entropy_bits": round(max_entropy, 4),
        "redundancy_pct": round(redundancy_pct, 1),
        "avg_code_len": round(avg_code_len, 4),
        "fixed_len_bits": fixed_len_bits,
        "compression_saving_pct": round(compression_saving_pct, 1),
        "codebook": codebook,
        "encoded_preview": encoded_bits[:72],
        "intuition": intuition,
    }


def _normalize_dist(weights: list[float], n: int = 4) -> list[float]:
    clean = [max(1e-4, float(w)) for w in (weights[:n] if weights else [])]
    while len(clean) < n:
        clean.append(0.1)
    s = sum(clean)
    return [x / s for x in clean]


def analyze_kl_cross_entropy(
    p_weights: list[float] | None = None,
    q_weights: list[float] | None = None,
    labels: list[str] | None = None,
) -> dict[str, Any]:
    """Compute Entropy H(P), Cross-Entropy H(P,Q), Forward & Reverse KL Divergence, JSD & Perplexity."""
    p = _normalize_dist(p_weights or [0.70, 0.20, 0.08, 0.02], 4)
    q = _normalize_dist(q_weights or [0.40, 0.30, 0.20, 0.10], 4)
    tok_labels = list((labels or ["Token A", "Token B", "Token C", "Token D"])[:4])
    while len(tok_labels) < 4:
        tok_labels.append(f"Token {chr(65 + len(tok_labels))}")

    h_p = 0.0
    h_pq = 0.0
    kl_pq = 0.0
    kl_qp = 0.0
    jsd = 0.0
    breakdown: list[dict[str, Any]] = []

    for idx in range(4):
        pi = p[idx]
        qi = q[idx]
        mi = 0.5 * (pi + qi)
        h_p += -pi * math.log2(pi)
        surprise_q = -math.log2(qi)
        h_pq += pi * surprise_q
        contrib_pq = pi * math.log2(pi / qi)
        contrib_qp = qi * math.log2(qi / pi)
        kl_pq += contrib_pq
        kl_qp += contrib_qp
        jsd += 0.5 * (pi * math.log2(pi / mi) + qi * math.log2(qi / mi))
        breakdown.append(
            {
                "label": tok_labels[idx],
                "p": round(pi, 4),
                "q": round(qi, 4),
                "surprise_q_bits": round(surprise_q, 3),
                "kl_contrib": round(contrib_pq, 4),
            }
        )

    kl_pq = max(0.0, kl_pq)
    kl_qp = max(0.0, kl_qp)
    jsd = max(0.0, jsd)
    perplexity = 2.0**h_pq

    if kl_pq < 0.01:
        verdict = "Calibrated Match (Model Q ≈ True Distribution P)"
    elif kl_pq > kl_qp * 1.35:
        verdict = "Overconfident Blindspot: D_KL(P||Q) explodes where Q under-guesses likely P outcomes!"
    else:
        verdict = "Divergent Forecast: Extra Cross-Entropy Bits Lost Per Token"

    intuition = (
        f"True H(P) = {h_p:.3f} bits; Model Cross-Entropy H(P,Q) = {h_pq:.3f} bits "
        f"(Perplexity = {perplexity:.2f} effective choices). Forward KL(P||Q) = {kl_pq:.3f} vs Reverse KL(Q||P) = {kl_qp:.3f} bits."
    )

    return {
        "h_p_bits": round(h_p, 4),
        "cross_entropy_bits": round(h_pq, 4),
        "forward_kl_bits": round(kl_pq, 4),
        "reverse_kl_bits": round(kl_qp, 4),
        "jsd_bits": round(jsd, 4),
        "perplexity": round(perplexity, 2),
        "verdict": verdict,
        "breakdown": breakdown,
        "intuition": intuition,
    }


def _binary_entropy(p: float) -> float:
    if p <= 1e-9 or p >= 1.0 - 1e-9:
        return 0.0
    return -p * math.log2(p) - (1.0 - p) * math.log2(1.0 - p)


def analyze_channel_hamming(
    bandwidth_mhz: float = 20.0,
    snr_db: float = 15.0,
    bsc_flip_p: float = 0.05,
    data_bits: str = "1011",
    flip_bit_pos: int = 3,
) -> dict[str, Any]:
    """Compute Shannon-Hartley Mbps limit, Binary Symmetric Channel C(p) & genuine Hamming (7,4) syndrome repair."""
    bw = max(1.0, min(200.0, float(bandwidth_mhz)))
    snr_db_val = max(-10.0, min(40.0, float(snr_db)))
    snr_linear = 10.0 ** (snr_db_val / 10.0)
    spectral_efficiency = math.log2(1.0 + snr_linear)
    capacity_mbps = bw * spectral_efficiency

    flip_p = max(0.0, min(0.5, float(bsc_flip_p)))
    bsc_h2 = _binary_entropy(flip_p)
    bsc_capacity = max(0.0, 1.0 - bsc_h2)

    bsc_curve: list[dict[str, float]] = []
    for idx in range(21):
        pp = idx * 0.025
        bsc_curve.append({"p": round(pp, 3), "capacity": round(max(0.0, 1.0 - _binary_entropy(pp)), 3)})

    # Hamming (7,4) single-error-correcting code
    raw_bits = "".join(ch for ch in (data_bits or "1011") if ch in {"0", "1"})
    clean_data = (raw_bits + "0000")[:4]
    d1, d2, d3, d4 = (int(clean_data[i]) for i in range(4))

    p1 = d1 ^ d2 ^ d4
    p2 = d1 ^ d3 ^ d4
    p3 = d2 ^ d3 ^ d4
    encoded = [p1, p2, d1, p3, d2, d3, d4]  # 1-indexed positions 1..7

    flip_pos = int(flip_bit_pos)
    received = list(encoded)
    if 1 <= flip_pos <= 7:
        received[flip_pos - 1] ^= 1
    else:
        flip_pos = 0

    r1, r2, r3, r4, r5, r6, r7 = received
    s1 = r1 ^ r3 ^ r5 ^ r7
    s2 = r2 ^ r3 ^ r6 ^ r7
    s3 = r4 ^ r5 ^ r6 ^ r7
    syndrome_pos = s1 + 2 * s2 + 4 * s3

    corrected = list(received)
    if 1 <= syndrome_pos <= 7:
        corrected[syndrome_pos - 1] ^= 1

    decoded_data = f"{corrected[2]}{corrected[4]}{corrected[5]}{corrected[6]}"
    recovery_success = decoded_data == clean_data

    intuition = (
        f"Shannon-Hartley ceiling: {bw:.0f} MHz × log₂(1 + {snr_linear:.1f}) = {capacity_mbps:.1f} Mbps. "
        f"BSC flip rate p={flip_p:.2f} yields capacity {bsc_capacity:.3f} bits/use. "
        f"Hamming (7,4) syndrome ({s3}{s2}{s1}₂ = pos {syndrome_pos}) {'cleanly restored ' + clean_data if recovery_success else 'checked payload'}!"
    )

    return {
        "bandwidth_mhz": round(bw, 1),
        "snr_db": round(snr_db_val, 1),
        "snr_linear": round(snr_linear, 2),
        "spectral_efficiency_bps_hz": round(spectral_efficiency, 2),
        "capacity_mbps": round(capacity_mbps, 2),
        "bsc_flip_p": round(flip_p, 3),
        "bsc_entropy_bits": round(bsc_h2, 3),
        "bsc_capacity_bits": round(bsc_capacity, 3),
        "bsc_curve": bsc_curve,
        "clean_data": clean_data,
        "encoded_bits": "".join(str(b) for b in encoded),
        "flip_bit_pos": flip_pos,
        "received_bits": "".join(str(b) for b in received),
        "syndrome_bits": f"{s3}{s2}{s1}",
        "syndrome_pos": syndrome_pos,
        "corrected_bits": "".join(str(b) for b in corrected),
        "decoded_data": decoded_data,
        "recovery_success": recovery_success,
        "intuition": intuition,
    }
