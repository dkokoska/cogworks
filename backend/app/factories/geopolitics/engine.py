"""Maritime chokepoint trade, imperial overstretch, and deterrence stability models."""

from __future__ import annotations

from typing import Any

CHOKEPOINTS: dict[str, dict[str, Any]] = {
    "suez": {"label": "Suez Canal", "share_pct": 12.0, "extra_days": 14.0, "cost_mult": 0.28, "reroute": "Cape of Good Hope (+14 days)"},
    "malacca": {"label": "Strait of Malacca", "share_pct": 25.0, "extra_days": 11.0, "cost_mult": 0.35, "reroute": "Sunda / Lombok Straits (+11 days)"},
    "hormuz": {"label": "Strait of Hormuz", "share_pct": 20.0, "extra_days": 9.0, "cost_mult": 0.42, "reroute": "Overland Red Sea pipelines / Atlantic swing"},
    "panama": {"label": "Panama Canal", "share_pct": 6.0, "extra_days": 16.0, "cost_mult": 0.22, "reroute": "Cape Horn / US rail landbridge (+16 days)"},
    "bosporus": {"label": "Turkish Straits", "share_pct": 4.0, "extra_days": 7.0, "cost_mult": 0.14, "reroute": "Danube / Baltic rail & Atlantic grain lanes"},
}


def analyze_chokepoint_trade(
    blocked_points: list[str] | None = None,
    tariff_pct: float = 5.0,
) -> dict[str, Any]:
    """Model global shipping reroutes, freight spikes, and resilience score across chokepoint disruptions."""
    blocked = [p for p in (blocked_points or []) if p in CHOKEPOINTS]
    tariff = max(0.0, min(50.0, float(tariff_pct)))

    extra_days = 0.0
    cost_mult = 1.0 + (tariff / 100.0)
    trade_exposed = 0.0
    reroutes: list[str] = []

    for key in blocked:
        info = CHOKEPOINTS[key]
        extra_days += info["extra_days"]
        cost_mult += info["cost_mult"]
        trade_exposed += info["share_pct"]
        reroutes.append(f"{info['label']} -> {info['reroute']}")

    resilience = max(5.0, min(100.0, 100.0 - trade_exposed * 1.15 - tariff * 0.45))

    return {
        "blocked_points": blocked,
        "tariff_pct": round(tariff, 1),
        "extra_transit_days": round(extra_days, 1),
        "freight_cost_multiplier": round(cost_mult, 2),
        "trade_exposed_pct": round(min(100.0, trade_exposed), 1),
        "resilience_score": round(resilience, 1),
        "reroutes": reroutes or ["All 5 maritime chokepoints open — nominal global shipping cadence."],
    }


def analyze_imperial_overstretch(
    radius_scale: float = 1.0,
    tax_rate_pct: float = 22.0,
    frontier_threat: float = 40.0,
) -> dict[str, Any]:
    """Compare diminishing core tax revenues against superlinear border garrison & logistics costs."""
    r = max(0.3, min(3.0, float(radius_scale)))
    tax = max(5.0, min(55.0, float(tax_rate_pct)))
    threat = max(10.0, min(100.0, float(frontier_threat)))

    # Diminishing tax extraction efficiency at high rates + sub-quadratic revenue growth vs perimeter burden
    tax_efficiency = (tax / 22.0) * max(0.35, 1.0 - max(0.0, tax - 28.0) * 0.015)
    revenue = 120.0 * (r ** 1.35) * tax_efficiency
    logistics_cost = 48.0 * (r ** 2.25) * (0.45 + threat / 75.0)
    net_surplus = revenue - logistics_cost
    overstretched = net_surplus < 0.0

    # Sample curve across r = 0.3 .. 2.8 for plotting
    curve = []
    best_r = 0.3
    best_surplus = -1e9
    for idx in range(26):
        ri = 0.3 + idx * 0.1
        rev_i = 120.0 * (ri ** 1.35) * tax_efficiency
        cost_i = 48.0 * (ri ** 2.25) * (0.45 + threat / 75.0)
        net_i = rev_i - cost_i
        if net_i > best_surplus:
            best_surplus = net_i
            best_r = ri
        curve.append({"radius": round(ri, 2), "revenue": round(rev_i, 1), "cost": round(cost_i, 1), "surplus": round(net_i, 1)})

    return {
        "radius_scale": round(r, 2),
        "tax_rate_pct": round(tax, 1),
        "frontier_threat": round(threat, 1),
        "revenue": round(revenue, 1),
        "logistics_cost": round(logistics_cost, 1),
        "net_surplus": round(net_surplus, 1),
        "overstretched": overstretched,
        "optimal_radius": round(best_r, 2),
        "status": "Imperial Overstretch Crisis (Deficit Spiral)" if overstretched else "Fiscal Surplus (Sustainable Frontier)",
        "curve": curve,
    }


def analyze_deterrence_crisis(
    growth_gap: float = 55.0,
    arms_reactivity: float = 60.0,
    signaling_clarity: float = 70.0,
    diplomacy_buffer: float = 65.0,
) -> dict[str, Any]:
    """Compute Security Dilemma / Thucydides Trap escalation risk score and regime."""
    gg = max(0.0, min(100.0, float(growth_gap)))
    ar = max(0.0, min(100.0, float(arms_reactivity)))
    sc = max(0.0, min(100.0, float(signaling_clarity)))
    db = max(0.0, min(100.0, float(diplomacy_buffer)))

    risk = 0.45 * gg + 0.45 * ar - 0.32 * sc - 0.30 * db + 22.0
    risk = max(2.0, min(99.0, risk))

    if risk >= 65.0:
        regime = "Escalation Spiral (1914 Alliance Cascade Risk)"
    elif risk >= 38.0:
        regime = "Fragile Balance (Needs Verification & Off-Ramps)"
    else:
        regime = "Stable Deterrence (Clear Redlines + Backchannels)"

    return {
        "growth_gap": round(gg, 1),
        "arms_reactivity": round(ar, 1),
        "signaling_clarity": round(sc, 1),
        "diplomacy_buffer": round(db, 1),
        "escalation_risk": round(risk, 1),
        "regime": regime,
    }
