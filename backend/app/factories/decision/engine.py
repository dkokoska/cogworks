"""Bayesian base-rate updating and Expected Value / Regret calculation engine."""

from __future__ import annotations

from typing import Any


def analyze_expected_value(
    prior_pct: float = 55.0,
    evidence_lr: float = 1.6,
    scenarios: list[dict[str, Any]] | None = None,
    regret_weight: float = 0.35,
    reversible: bool = True,
) -> dict[str, Any]:
    """Compute Bayesian posterior odds, normalized scenario EV, downside exposure, and regret-adjusted score."""
    prior_p = max(0.01, min(0.99, float(prior_pct) / 100.0))
    lr = max(0.1, min(10.0, float(evidence_lr)))
    r_weight = max(0.0, min(1.0, float(regret_weight)))

    prior_odds = prior_p / (1.0 - prior_p)
    post_odds = prior_odds * lr
    post_p = post_odds / (1.0 + post_odds)
    posterior_pct = round(post_p * 100.0, 2)

    default_scenarios = [
        {"label": "Upside Breakthrough", "prob": 35.0, "payoff": 80.0},
        {"label": "Base / Expected Outcome", "prob": 45.0, "payoff": 30.0},
        {"label": "Downside / Pre-Mortem Hit", "prob": 20.0, "payoff": -45.0},
    ]
    raw_scen = scenarios if scenarios and len(scenarios) > 0 else default_scenarios
    total_w = sum(max(0.0, float(s.get("prob", 0.0))) for s in raw_scen)
    if total_w <= 0:
        total_w = float(len(raw_scen))

    normalized: list[dict[str, Any]] = []
    ev = 0.0
    downside_ev = 0.0
    upside_ev = 0.0

    for idx, sc in enumerate(raw_scen):
        raw_prob = max(0.0, float(sc.get("prob", 0.0)))
        prob = raw_prob / total_w if sum(max(0.0, float(x.get("prob", 0.0))) for x in raw_scen) > 0 else 1.0 / len(raw_scen)
        payoff = float(sc.get("payoff", 0.0))
        contrib = prob * payoff
        ev += contrib
        if payoff < 0:
            downside_ev += abs(contrib)
        else:
            upside_ev += contrib
        normalized.append(
            {
                "label": str(sc.get("label") or f"Scenario {idx + 1}"),
                "prob_pct": round(prob * 100.0, 1),
                "payoff": round(payoff, 2),
                "contribution": round(contrib, 2),
            }
        )

    door_multiplier = 1.0 if reversible else 1.5
    regret_penalty = downside_ev * r_weight * door_multiplier
    regret_adjusted = ev - regret_penalty

    if posterior_pct >= 65 and regret_adjusted > 5:
        stance = "Strong Go — Positive EV & Bayesian Support"
    elif regret_adjusted >= 0:
        stance = "Conditional Go — Run Low-Cost Test / Tighten Mitigation"
    else:
        stance = "Pause / Redesign — Downside-Weighted Risk Exceeds Upside"

    return {
        "prior_pct": round(prior_p * 100.0, 1),
        "evidence_lr": round(lr, 2),
        "prior_odds": round(prior_odds, 3),
        "posterior_odds": round(post_odds, 3),
        "posterior_pct": posterior_pct,
        "reversible": bool(reversible),
        "door_type": "Two-Way Door (Reversible)" if reversible else "One-Way Door (High-Stakes)",
        "expected_value": round(ev, 2),
        "upside_contribution": round(upside_ev, 2),
        "downside_exposure": round(downside_ev, 2),
        "regret_adjusted_utility": round(regret_adjusted, 2),
        "stance": stance,
        "scenarios": normalized,
    }
