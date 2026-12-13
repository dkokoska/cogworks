"""Deterministic Bayesian posterior and distribution helpers for Probability & Monte Carlo."""

from __future__ import annotations

import math
from typing import Any


def analyze_bayes_posterior(
    prevalence_pct: float,
    sensitivity_pct: float,
    false_positive_pct: float,
    population: int = 1000,
) -> dict[str, Any]:
    """Compute icon-array counts (TP, FP, TN, FN) and Bayes posterior P(Event | Positive)."""
    prev = max(0.0001, min(0.9999, prevalence_pct / 100.0))
    sens = max(0.0, min(1.0, sensitivity_pct / 100.0))
    fpr = max(0.0, min(1.0, false_positive_pct / 100.0))

    tp = prev * sens
    fn = prev * (1.0 - sens)
    fp = (1.0 - prev) * fpr
    tn = (1.0 - prev) * (1.0 - fpr)
    pos_total = tp + fp
    posterior = (tp / pos_total) if pos_total > 1e-9 else 0.0

    return {
        "prevalence_pct": round(prevalence_pct, 2),
        "sensitivity_pct": round(sensitivity_pct, 2),
        "false_positive_pct": round(false_positive_pct, 2),
        "population": population,
        "tp_count": round(tp * population, 1),
        "fp_count": round(fp * population, 1),
        "fn_count": round(fn * population, 1),
        "tn_count": round(tn * population, 1),
        "positive_total": round(pos_total * population, 1),
        "posterior_pct": round(posterior * 100.0, 2),
        "false_discovery_pct": round((1.0 - posterior) * 100.0, 2),
    }


def analyze_clt_standard_error(pop_std: float, sample_n: int) -> dict[str, Any]:
    """Compute sample-mean Standard Error sigma / sqrt(N) cleanly."""
    n = max(1, sample_n)
    se = pop_std / math.sqrt(n)
    return {
        "pop_std": round(pop_std, 4),
        "sample_n": n,
        "standard_error": round(se, 4),
        "width_reduction_factor": round(math.sqrt(n), 3),
    }
