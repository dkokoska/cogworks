"""Deterministic simulation helpers for Cognitive Psychology, Memory & Decision Science."""

from __future__ import annotations

import math
from typing import Any


def simulate_forgetting_curve(days: int = 30, mode: str = "sm2_spaced") -> dict[str, Any]:
    """Compare Ebbinghaus decay under one-night cramming vs. SM-2 expanding spaced reviews."""
    horizon = max(1, min(60, int(days)))
    review_days = [1, 3, 7, 16, 30]
    retention = 100.0
    if mode == "cram":
        # Rapid exponential forgetting from initial massed stability s = 2.1 days
        retention = 100.0 * math.exp(-horizon / 2.4)
        stability_days = 2.4
    else:
        # SM-2 retrieval strengthens memory stability at each expanding review checkpoint
        stability = 2.4
        last_t = 0
        for rd in review_days:
            if rd <= horizon:
                stability *= 2.15
                last_t = rd
        retention = 100.0 * math.exp(-max(0, horizon - last_t) / stability)
        stability_days = stability

    return {
        "days": horizon,
        "mode": mode,
        "retention_pct": round(max(1.0, min(100.0, retention)), 1),
        "stability_days": round(stability_days, 1),
    }


def analyze_working_memory(raw_items: int = 12, chunked: bool = True, task_switches: int = 0) -> dict[str, Any]:
    """Evaluate Cowan ~4-chunk working memory capacity & attention residue load."""
    items = max(1, min(20, int(raw_items)))
    switches = max(0, min(10, int(task_switches)))
    slots_needed = math.ceil(items / 3) if chunked else items
    effective_cap = max(1.5, 4.0 - switches * 0.45)
    overloaded = slots_needed > effective_cap
    recall_pct = min(100.0, round((effective_cap / max(1, slots_needed)) * 100.0, 1))
    return {
        "raw_items": items,
        "chunked": bool(chunked),
        "slots_needed": slots_needed,
        "effective_capacity": round(effective_cap, 2),
        "overloaded": overloaded,
        "estimated_recall_pct": recall_pct,
    }


def evaluate_bias_frame(anchor_high: bool = True, loss_framed: bool = True) -> dict[str, Any]:
    """Model anchoring shift and Prospect Theory (~2x loss aversion asymmetry)."""
    estimated_price = 185.0 if anchor_high else 95.0
    risk_seeking = bool(loss_framed)
    return {
        "anchor_high": bool(anchor_high),
        "loss_framed": bool(loss_framed),
        "estimated_price": estimated_price,
        "prospect_multiplier": 2.25 if loss_framed else 1.0,
        "risk_appetite": "Risk-Seeking to Dodge Sure Loss" if risk_seeking else "Risk-Averse to Lock Sure Gain",
    }
