"""Deterministic simulation helpers for Formal Logic, Causal Reasoning & Critical Thinking."""

from __future__ import annotations

from typing import Any


def evaluate_truth_table(op: str = "implies") -> dict[str, Any]:
    """Compute exact 4-row Boolean truth table and contrapositive equivalence check."""
    rows = []
    for p in (True, False):
        for q in (True, False):
            if op == "and":
                out = p and q
            elif op == "or":
                out = p or q
            elif op == "xor":
                out = p != q
            elif op == "iff":
                out = p == q
            else:
                out = (not p) or q  # p -> q
            rows.append({"p": p, "q": q, "result": out, "contrapositive": (q or (not p)) if op == "implies" else None})
    return {
        "op": op,
        "rows": rows,
        "true_count": sum(1 for r in rows if r["result"]),
    }


def simulate_simpsons_paradox(mild_share_a: float = 0.85, mild_share_b: float = 0.2) -> dict[str, Any]:
    """Demonstrate how unequal subgroup weights reverse pooled average vs within-group rankings."""
    total_per_group = 100
    a_mild = int(round(max(0.05, min(0.95, float(mild_share_a))) * total_per_group))
    a_sev = total_per_group - a_mild
    b_mild = int(round(max(0.05, min(0.95, float(mild_share_b))) * total_per_group))
    b_sev = total_per_group - b_mild

    # Treatment B beats A inside BOTH subgroups cleanly (Mild: 96% vs 92%; Severe: 60% vs 50%)
    a_mild_rec = round(a_mild * 0.92)
    a_sev_rec = round(a_sev * 0.50)
    b_mild_rec = round(b_mild * 0.96)
    b_sev_rec = round(b_sev * 0.60)

    pooled_a = (a_mild_rec + a_sev_rec) / total_per_group
    pooled_b = (b_mild_rec + b_sev_rec) / total_per_group
    paradox_triggered = pooled_a > pooled_b

    return {
        "a_pooled_pct": round(pooled_a * 100.0, 1),
        "b_pooled_pct": round(pooled_b * 100.0, 1),
        "within_mild": {"a_pct": 92.0, "b_pct": 96.0},
        "within_severe": {"a_pct": 50.0, "b_pct": 60.0},
        "paradox_triggered": paradox_triggered,
    }


def analyze_causal_dag(structure: str = "fork_confounder", condition_middle: bool = False) -> dict[str, Any]:
    """Explain when conditioning on variable Z closes bias (Confounder/Mediator) or OPENS fake correlation (Collider!)."""
    if structure == "collider":
        spurious_link = bool(condition_middle)
        verdict = (
            "Collider Bias OPENED! Conditioning on shared outcome Z invents fake correlation between independent X & Y!"
            if condition_middle
            else "Safe (Unconditioned): independent X & Y share zero genuine causal association."
        )
    elif structure == "chain":
        spurious_link = not bool(condition_middle)
        verdict = (
            "Mediator Blocked: controlling for intermediate step M masks real X -> M -> Y effect."
            if condition_middle
            else "Causal Path Open: X flows honestly through M to Y."
        )
    else:
        # fork_confounder
        spurious_link = not bool(condition_middle)
        verdict = (
            "Confounder Controlled: adjusting for common cause Z eliminates fake X <-> Y correlation cleanly!"
            if condition_middle
            else "Confounded Illusion! Shared cause Z creates fake correlation between X & Y (Ice Cream <-> Drowning via Summer Heat!)."
        )
    return {
        "structure": structure,
        "condition_middle": bool(condition_middle),
        "spurious_bias_active": spurious_link,
        "verdict": verdict,
    }
