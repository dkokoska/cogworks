"""Deterministic simulation helpers for Economics & Game Theory."""

from __future__ import annotations

from typing import Any


def solve_market_equilibrium(demand_shift: float = 0.0, supply_shift: float = 0.0, price_cap: float | None = None) -> dict[str, Any]:
    """Solve linear market equilibrium Q_d = 100 + d_shift - P, Q_s = 20 + s_shift + P, plus ceiling check."""
    d_int = 100.0 + float(demand_shift)
    s_int = 20.0 + float(supply_shift)
    eq_price = max(5.0, (d_int - s_int) / 2.0)
    eq_qty = max(0.0, d_int - eq_price)

    effective_price = eq_price
    shortage = 0.0
    surplus = 0.0
    regime = "Market Clearing Equilibrium"
    if price_cap is not None and float(price_cap) < eq_price:
        effective_price = max(5.0, float(price_cap))
        qd = max(0.0, d_int - effective_price)
        qs = max(0.0, s_int + effective_price)
        shortage = max(0.0, qd - qs)
        regime = "Binding Price Ceiling (Shortage!)"

    return {
        "eq_price": round(eq_price, 2),
        "eq_quantity": round(eq_qty, 2),
        "effective_price": round(effective_price, 2),
        "shortage": round(shortage, 2),
        "surplus": round(surplus, 2),
        "regime": regime,
    }


def simulate_prisoners_dilemma(strat_a: str = "tit_for_tat", strat_b: str = "always_defect", rounds: int = 20) -> dict[str, Any]:
    """Run repeated Prisoner's Dilemma tournament (CC=3/3, CD=0/5, DC=5/0, DD=1/1)."""
    n = max(1, min(100, int(rounds)))
    score_a = 0
    score_b = 0
    last_a = "C"
    last_b = "C"
    grudge_a = False
    grudge_b = False

    def choose(strat: str, r_idx: int, opp_last: str, grudge: bool) -> tuple[str, bool]:
        if strat == "always_cooperate":
            return "C", False
        if strat == "always_defect":
            return "D", True
        if strat == "grudger":
            new_grudge = grudge or (r_idx > 0 and opp_last == "D")
            return ("D" if new_grudge else "C"), new_grudge
        # tit_for_tat
        return ("C" if r_idx == 0 else opp_last), False

    for r in range(n):
        ma, grudge_a = choose(strat_a, r, last_b, grudge_a)
        mb, grudge_b = choose(strat_b, r, last_a, grudge_b)
        if ma == "C" and mb == "C":
            score_a += 3
            score_b += 3
        elif ma == "C" and mb == "D":
            score_b += 5
        elif ma == "D" and mb == "C":
            score_a += 5
        else:
            score_a += 1
            score_b += 1
        last_a, last_b = ma, mb

    return {
        "rounds": n,
        "strat_a": strat_a,
        "strat_b": strat_b,
        "score_a": score_a,
        "score_b": score_b,
        "avg_a": round(score_a / n, 2),
        "avg_b": round(score_b / n, 2),
    }


def analyze_real_compounding(principal: float = 1000.0, nominal_rate_pct: float = 8.0, inflation_pct: float = 3.0, years: int = 20) -> dict[str, Any]:
    """Compare nominal compound growth against inflation-adjusted real purchasing power + Rule of 72."""
    p = max(1.0, float(principal))
    r_nom = float(nominal_rate_pct) / 100.0
    inf = float(inflation_pct) / 100.0
    t = max(1, min(60, int(years)))

    nominal_end = p * ((1.0 + r_nom) ** t)
    real_rate = ((1.0 + r_nom) / max(0.01, 1.0 + inf)) - 1.0
    real_end = p * ((1.0 + real_rate) ** t)
    rule72 = round(72.0 / max(0.5, abs(nominal_rate_pct - inflation_pct)), 1)

    return {
        "principal": round(p, 2),
        "years": t,
        "nominal_end": round(nominal_end, 2),
        "real_end": round(real_end, 2),
        "real_rate_pct": round(real_rate * 100.0, 2),
        "real_doubling_years": rule72,
    }
