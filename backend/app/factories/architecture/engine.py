"""Deterministic pure-Python structural statics, urban traffic, thermal envelope & seismic TMD engines."""

from __future__ import annotations

import math
from typing import Any


def evaluate_warren_truss(
    load_kn: float = 120.0,
    truss_height_m: float = 3.5,
    load_pos: str = "center",
    capacity_kn: float = 160.0,
) -> dict[str, Any]:
    p = max(10.0, min(250.0, float(load_kn)))
    h = max(1.5, min(6.0, float(truss_height_m)))
    cap = max(40.0, min(300.0, float(capacity_kn)))
    pos = load_pos if load_pos in ("left", "center", "right") else "center"

    if pos == "left":
        p1, p2 = p, 0.0
    elif pos == "right":
        p1, p2 = 0.0, p
    else:
        p1, p2 = p * 0.5, p * 0.5

    ra = (2.0 * p1 + p2) / 3.0
    rb = (p1 + 2.0 * p2) / 3.0
    l_diag = math.hypot(2.0, h)
    sin_t = h / l_diag
    cos_t = 2.0 / l_diag

    f5 = -ra / sin_t
    f0 = -f5 * cos_t
    f6 = -f5
    f3 = (f5 - f6) * cos_t
    f7 = (p1 - ra) / sin_t
    f1 = f0 + (f6 - f7) * cos_t
    f8 = -f7
    f4 = f3 + (f7 - f8) * cos_t
    f9 = rb / sin_t
    f2 = rb * (2.0 / h)
    f10 = -rb / sin_t

    nodes = [
        {"id": 0, "x": 0.0, "y": 0.0, "support": "pin", "load_kn": 0.0},
        {"id": 1, "x": 4.0, "y": 0.0, "support": "none", "load_kn": round(p1, 1)},
        {"id": 2, "x": 8.0, "y": 0.0, "support": "none", "load_kn": round(p2, 1)},
        {"id": 3, "x": 12.0, "y": 0.0, "support": "roller", "load_kn": 0.0},
        {"id": 4, "x": 2.0, "y": round(h, 2), "support": "none", "load_kn": 0.0},
        {"id": 5, "x": 6.0, "y": round(h, 2), "support": "none", "load_kn": 0.0},
        {"id": 6, "x": 10.0, "y": round(h, 2), "support": "none", "load_kn": 0.0},
    ]

    spec = [
        ("M0", 0, 1, "bottom_chord", f0),
        ("M1", 1, 2, "bottom_chord", f1),
        ("M2", 2, 3, "bottom_chord", f2),
        ("M3", 4, 5, "top_chord", f3),
        ("M4", 5, 6, "top_chord", f4),
        ("M5", 0, 4, "diagonal", f5),
        ("M6", 4, 1, "diagonal", f6),
        ("M7", 1, 5, "diagonal", f7),
        ("M8", 5, 2, "diagonal", f8),
        ("M9", 2, 6, "diagonal", f9),
        ("M10", 6, 3, "diagonal", f10),
    ]

    members: list[dict[str, Any]] = []
    max_abs = 0.0
    overloaded_count = 0
    for mid, u, v, grp, fval in spec:
        af = abs(fval)
        if af > max_abs:
            max_abs = af
        state = "zero" if af < 0.05 else ("tension" if fval > 0 else "compression")
        util = round((af / cap) * 100.0, 1)
        over = af > cap
        if over:
            overloaded_count += 1
        members.append(
            {
                "id": mid,
                "u": u,
                "v": v,
                "group": grp,
                "force_kn": round(fval, 1),
                "state": state,
                "utilization_pct": util,
                "overloaded": over,
            }
        )

    fos = round(cap / max(1e-6, max_abs), 2)
    return {
        "load_kn": round(p, 1),
        "truss_height_m": round(h, 2),
        "load_pos": pos,
        "capacity_kn": round(cap, 1),
        "reaction_left_kn": round(ra, 1),
        "reaction_right_kn": round(rb, 1),
        "max_abs_force_kn": round(max_abs, 1),
        "factor_of_safety": fos,
        "overloaded_count": overloaded_count,
        "nodes": nodes,
        "members": members,
        "summary": (
            f"Warren Truss (P={p:.0f} kN @ {pos}, H={h:.1f} m): max |F|={max_abs:.1f} kN "
            f"(FoS={fos:.2f}" + (f", {overloaded_count} OVERLOADED" if overloaded_count else ", SAFE") + ")."
        ),
    }


def evaluate_braess_traffic(
    shortcut_open: bool = True,
    shortcut_delay: float = 0.0,
    demand_scale: float = 1.0,
) -> dict[str, Any]:
    d = max(0.0, min(35.0, float(shortcut_delay)))
    scale = max(0.5, min(1.5, float(demand_scale)))
    c_val = 45.0 * scale
    closed_commute = 45.0 + 0.5 * c_val

    def _eq_at(open_flag: bool, delay_val: float) -> tuple[float, float]:
        if not open_flag:
            return closed_commute, 0.0
        z_raw = (45.0 - 0.5 * c_val - delay_val) / (0.5 * c_val)
        z_val = max(0.0, min(1.0, z_raw))
        eq_t = c_val * (1.0 + z_val) + delay_val if z_val >= 1.0 else 45.0 + 0.5 * c_val * (1.0 + z_val)
        return eq_t, z_val

    eq_commute, z = _eq_at(bool(shortcut_open), d)
    delta = round(eq_commute - closed_commute, 2)
    paradox_active = delta > 0.1
    poa = round(eq_commute / min(closed_commute, eq_commute), 3)

    top_share = round((1.0 - z) * 0.5, 3)
    bottom_share = round((1.0 - z) * 0.5, 3)

    toll_curve = []
    for td in range(0, 36, 2):
        t_eq, t_z = _eq_at(True, float(td))
        toll_curve.append({"toll_min": td, "commute_min": round(t_eq, 1), "shortcut_pct": round(t_z * 100.0, 1)})

    return {
        "shortcut_open": bool(shortcut_open),
        "shortcut_delay": round(d, 1),
        "demand_scale": round(scale, 2),
        "closed_commute_min": round(closed_commute, 1),
        "eq_commute_min": round(eq_commute, 1),
        "delta_min": round(delta, 1),
        "paradox_active": paradox_active,
        "price_of_anarchy": poa,
        "shortcut_share": round(z, 3),
        "top_share": top_share,
        "bottom_share": bottom_share,
        "edge_flows": {
            "s_a": round((1.0 + z) * 0.5, 3),
            "a_e": round((1.0 - z) * 0.5, 3),
            "s_b": round((1.0 - z) * 0.5, 3),
            "b_e": round((1.0 + z) * 0.5, 3),
            "a_b": round(z, 3),
        },
        "toll_curve": toll_curve,
        "summary": (
            f"Braess Network ({'OPEN' if shortcut_open else 'CLOSED'}, toll={d:.0f}m, demand={scale:.2f}x): "
            f"commute {eq_commute:.1f} min (vs closed {closed_commute:.1f} min, Δ={delta:+.1f} min)."
        ),
    }


def evaluate_passive_solar(
    season: str = "winter",
    overhang_m: float = 1.0,
    thermal_mass: float = 3.0,
    r_value: float = 32.0,
) -> dict[str, Any]:
    sea = "summer" if season == "summer" else "winter"
    ov = max(0.0, min(2.0, float(overhang_m)))
    mass = max(0.5, min(4.0, float(thermal_mass)))
    rval = max(5.0, min(40.0, float(r_value)))

    alt_deg = 73.0 if sea == "summer" else 27.0
    t_mean = 25.5 if sea == "summer" else 4.0
    t_amp = 7.5 if sea == "summer" else 5.0
    sun_peak = 4.8 if sea == "summer" else 4.1

    shade_m = ov * math.tan(math.radians(alt_deg))
    f_sun = max(0.0, min(1.0, 1.0 - shade_m / 2.0))
    c_cap = 2.4 * mass
    r_eff = rval / 2.2
    temp_in = 21.0
    dt = 0.25

    hourly: list[dict[str, float]] = []
    for step in range(4 * 96):
        hr = (step * dt) % 24.0
        t_out = t_mean - t_amp * math.cos(2.0 * math.pi * (hr - 3.0) / 24.0)
        q_sol = sun_peak * math.sin(math.pi * (hr - 6.0) / 12.0) if 6.0 <= hr <= 18.0 else 0.0
        q_int = 0.45
        q_vent = (t_out - temp_in) * 0.45 if (sea == "summer" and (hr >= 22.0 or hr <= 6.0) and t_out < temp_in) else 0.0
        dtemp = (q_sol * f_sun + q_int + q_vent + (t_out - temp_in) / r_eff) / c_cap
        temp_in += dtemp * dt
        if step >= 4 * 72 and step % 4 == 0:
            hourly.append(
                {
                    "hour": int(hr),
                    "t_out": round(t_out, 1),
                    "t_in": round(temp_in, 1),
                    "solar_kw": round(q_sol * f_sun, 2),
                }
            )

    in_vals = [pt["t_in"] for pt in hourly]
    min_c = min(in_vals)
    max_c = max(in_vals)
    swing_c = round(max_c - min_c, 1)
    comfort_hrs = sum(1 for v in in_vals if 18.5 <= v <= 25.5)
    sunlit_pct = round(f_sun * 100.0, 1)

    return {
        "season": sea,
        "overhang_m": round(ov, 2),
        "thermal_mass": round(mass, 2),
        "r_value": round(rval, 1),
        "solar_alt_deg": alt_deg,
        "sunlit_pct": sunlit_pct,
        "comfort_hours": comfort_hrs,
        "min_indoor_c": min_c,
        "max_indoor_c": max_c,
        "daily_swing_c": swing_c,
        "hourly": hourly,
        "summary": (
            f"Passive Solar ({sea}, overhang={ov:.1f}m, R-{rval:.0f}): sunlit={sunlit_pct}%, "
            f"indoor {min_c}–{max_c}°C ({comfort_hrs}/24h comfort)."
        ),
    }


def _modal_amp(freq_hz: float, mu: float, gam: float, z2: float, base_isolated: bool) -> float:
    f1 = 0.10 if base_isolated else 0.25
    w1 = 2.0 * math.pi * f1
    m1 = 1.0
    k1 = w1 * w1
    c1 = 2.0 * 0.02 * w1
    m2 = mu
    w2 = gam * w1
    k2 = m2 * w2 * w2
    c2 = 2.0 * z2 * m2 * w2
    w = 2.0 * math.pi * freq_hz
    if mu <= 1e-6:
        return k1 / math.hypot(k1 - m1 * w * w, w * c1)
    z11 = complex(k1 + k2 - m1 * w * w, w * (c1 + c2))
    z12 = complex(-k2, -w * c2)
    z22 = complex(k2 - m2 * w * w, w * c2)
    det = z11 * z22 - z12 * z12
    x1 = (m1 * z22 - z12 * m2) / det
    return k1 * abs(x1)


def evaluate_seismic_damper(
    tmd_mass_ratio: float = 0.05,
    tmd_tuning: float = 0.95,
    tmd_damping: float = 0.14,
    quake_freq_hz: float = 0.25,
    base_isolated: bool = False,
) -> dict[str, Any]:
    mu = max(0.0, min(0.12, float(tmd_mass_ratio)))
    gam = max(0.6, min(1.4, float(tmd_tuning)))
    z2 = max(0.02, min(0.35, float(tmd_damping)))
    fq = max(0.05, min(0.60, float(quake_freq_hz)))
    iso = bool(base_isolated)

    q_amp = round(_modal_amp(fq, mu, gam, z2, iso), 2)
    bare_q_amp = round(_modal_amp(fq, 0.0, 0.95, 0.14, False), 2)
    reduction_pct = round(max(0.0, (1.0 - q_amp / max(0.01, bare_q_amp)) * 100.0), 1)
    peak_amp = round(max(_modal_amp(0.05 + i * 0.01, mu, gam, z2, iso) for i in range(56)), 2)
    collapse_risk = q_amp >= 12.0

    spectrum = []
    for i in range(51):
        f_pt = round(0.05 + i * 0.01, 2)
        spectrum.append(
            {
                "freq_hz": f_pt,
                "amp": round(_modal_amp(f_pt, mu, gam, z2, iso), 2),
                "bare_amp": round(_modal_amp(f_pt, 0.0, 0.95, 0.14, False), 2),
            }
        )

    return {
        "tmd_mass_ratio": round(mu, 3),
        "tmd_tuning": round(gam, 2),
        "tmd_damping": round(z2, 2),
        "quake_freq_hz": round(fq, 2),
        "base_isolated": iso,
        "quake_amp": q_amp,
        "bare_quake_amp": bare_q_amp,
        "sway_reduction_pct": reduction_pct,
        "peak_amp": peak_amp,
        "collapse_risk": collapse_risk,
        "spectrum": spectrum,
        "summary": (
            f"Seismic Response (μ={mu:.2f}, γ={gam:.2f}, iso={iso} @ {fq:.2f} Hz): "
            f"sway={q_amp:.2f}x (vs bare {bare_q_amp:.2f}x, −{reduction_pct}%)."
        ),
    }
