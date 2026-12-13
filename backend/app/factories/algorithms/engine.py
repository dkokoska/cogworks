"""Deterministic simulation helpers for Algorithms & Data Structures."""

from __future__ import annotations

import math
from typing import Any


def compare_bigo(n: int = 32) -> dict[str, Any]:
    """Compare operation growth across O(1), O(log N), O(N), O(N log N), O(N^2), and capped O(2^N)."""
    size = max(2, min(1000, int(n)))
    log2_n = round(math.log2(size), 2)
    n_log_n = round(size * math.log2(size), 1)
    n_sq = size * size
    exp_capped = 2 ** min(size, 30)
    return {
        "n": size,
        "o_1": 1,
        "o_log_n": log2_n,
        "o_n": size,
        "o_n_log_n": n_log_n,
        "o_n2": n_sq,
        "o_2n_capped": exp_capped,
        "exp_saturated": size > 30,
    }


def simulate_search(size: int = 32, target_index: int = 23) -> dict[str, Any]:
    """Compare steps for Linear Scan O(N), Binary Search O(log N), and Hash Bucket Lookup O(1)."""
    n = max(4, min(1024, int(size)))
    idx = max(0, min(n - 1, int(target_index)))
    linear_steps = idx + 1

    lo, hi = 0, n - 1
    binary_probes: list[int] = []
    while lo <= hi:
        mid = (lo + hi) // 2
        binary_probes.append(mid)
        if mid == idx:
            break
        if mid < idx:
            lo = mid + 1
        else:
            hi = mid - 1

    return {
        "size": n,
        "target_index": idx,
        "linear_steps": linear_steps,
        "binary_steps": len(binary_probes),
        "binary_probes": binary_probes,
        "hash_steps": 1,
        "speedup_vs_linear": round(linear_steps / max(1, len(binary_probes)), 2),
    }


def compare_fib_dp(n: int = 12) -> dict[str, Any]:
    """Compare naive exponential recursion call count against memoized Dynamic Programming calls."""
    k = max(1, min(30, int(n)))
    naive_calls = 1
    a, b = 1, 1
    for i in range(2, k + 1):
        c = a + b + 1
        a, b = b, c
        if i == k:
            naive_calls = c
    if k <= 1:
        naive_calls = 1
    dp_calls = k + 1 if k <= 1 else 2 * k - 1
    return {
        "n": k,
        "naive_calls": naive_calls,
        "dp_calls": dp_calls,
        "calls_saved": max(0, naive_calls - dp_calls),
    }
