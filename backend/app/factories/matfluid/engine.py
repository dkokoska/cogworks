"""Deterministic physics engines for Material Stress-Strain Failure, Airfoil Aerodynamics & Heat Engines."""

from __future__ import annotations

import math
from typing import Any

_MATERIALS: dict[str, dict[str, Any]] = {
    "steel_1045": {
        "id": "steel_1045",
        "name": "1045 Carbon Steel (Ductile Alloy)",
        "e_gpa": 205.0,
        "yield_mpa": 450.0,
        "uts_mpa": 625.0,
        "fracture_strain_pct": 14.0,
        "mode": "Ductile (Plastic Necking Before Snap)",
    },
    "aluminum_6061": {
        "id": "aluminum_6061",
        "name": "6061-T6 Aerospace Aluminum",
        "e_gpa": 69.0,
        "yield_mpa": 276.0,
        "uts_mpa": 310.0,
        "fracture_strain_pct": 12.0,
        "mode": "Ductile Lightweight Structural",
    },
    "titanium_ti64": {
        "id": "titanium_ti64",
        "name": "Ti-6Al-4V Grade 5 Titanium",
        "e_gpa": 114.0,
        "yield_mpa": 880.0,
        "uts_mpa": 950.0,
        "fracture_strain_pct": 10.0,
        "mode": "High Strength-to-Weight Ductile",
    },
    "carbon_fiber": {
        "id": "carbon_fiber",
        "name": "CFRP Carbon-Epoxy Composite",
        "e_gpa": 135.0,
        "yield_mpa": 1450.0,
        "uts_mpa": 1500.0,
        "fracture_strain_pct": 1.2,
        "mode": "Anisotropic High-Stiffness Brittle Snap",
    },
    "borosilicate_glass": {
        "id": "borosilicate_glass",
        "name": "Borosilicate Ceramic Glass",
        "e_gpa": 64.0,
        "yield_mpa": 110.0,
        "uts_mpa": 110.0,
        "fracture_strain_pct": 0.18,
        "mode": "Griffith Brittle Fracture (Zero Plastic Warning)",
    },
    "elastomer_rubber": {
        "id": "elastomer_rubber",
        "name": "Vulcanized Silicone Elastomer",
        "e_gpa": 0.05,
        "yield_mpa": 12.0,
        "uts_mpa": 16.0,
        "fracture_strain_pct": 35.0,
        "mode": "Hyperelastic Crosslinked Chains",
    },
}


def simulate_stress_strain(
    material: str = "steel_1045",
    applied_strain_pct: float = 0.5,
) -> dict[str, Any]:
    """Evaluate Hooke's Law elastic limit, plastic work hardening, fracture failure & toughness curve."""
    mat = _MATERIALS.get(material, _MATERIALS["steel_1045"])
    eps_pct = max(0.0, min(16.0, float(applied_strain_pct)))
    e_mpa = mat["e_gpa"] * 1000.0
    eps_y_pct = (mat["yield_mpa"] / max(1e-6, e_mpa)) * 100.0
    eps_frac = mat["fracture_strain_pct"]

    def _stress_at(e_pct: float) -> float:
        if e_pct > eps_frac:
            return 0.0
        if e_pct <= eps_y_pct:
            return e_mpa * (e_pct / 100.0)
        # Smooth parabolic plastic hardening between yield and UTS, slight necking near fracture
        t = (e_pct - eps_y_pct) / max(1e-6, (eps_frac - eps_y_pct))
        if t < 0.72:
            s_t = t / 0.72
            return mat["yield_mpa"] + (mat["uts_mpa"] - mat["yield_mpa"]) * (2.0 * s_t - s_t * s_t)
        neck = (t - 0.72) / 0.28
        return mat["uts_mpa"] - (mat["uts_mpa"] - mat["yield_mpa"] * 0.88) * (neck**1.6)

    current_stress = round(_stress_at(eps_pct), 1)
    if eps_pct > eps_frac:
        state = "FRACTURED (Material Failed)"
    elif eps_pct > eps_y_pct:
        state = "PLASTIC YIELDING (Permanent Deformation)"
    else:
        state = "ELASTIC REGION (Hooke Linear Rebound)"

    safety_factor = round(mat["yield_mpa"] / max(0.1, current_stress), 2) if eps_pct <= eps_frac else 0.0

    # 31-point curve up to min(max(eps_frac * 1.15, 2.0), 16.0)
    max_plot = max(2.0, min(16.0, max(eps_frac * 1.12, eps_pct * 1.1)))
    curve: list[dict[str, float]] = []
    area_mj_m3 = 0.0
    prev_e = 0.0
    prev_s = 0.0
    for i in range(31):
        ep = max_plot * (i / 30.0)
        st = _stress_at(ep)
        curve.append({"strain_pct": round(ep, 3), "stress_mpa": round(st, 1)})
        if i > 0:
            area_mj_m3 += 0.5 * (prev_s + st) * ((ep - prev_e) / 100.0)
        prev_e, prev_s = ep, st

    insight = (
        f"{mat['name']} (E={mat['e_gpa']} GPa, σ_y={mat['yield_mpa']} MPa, Fracture={eps_frac}%): "
        f"at ε={eps_pct:.2f}%, stress = {current_stress:.1f} MPa [{state}]. Curve toughness ≈ {area_mj_m3:.1f} MJ/m³."
    )

    return {
        "material": mat["id"],
        "name": mat["name"],
        "mode": mat["mode"],
        "e_gpa": mat["e_gpa"],
        "yield_mpa": mat["yield_mpa"],
        "uts_mpa": mat["uts_mpa"],
        "yield_strain_pct": round(eps_y_pct, 3),
        "fracture_strain_pct": eps_frac,
        "applied_strain_pct": eps_pct,
        "current_stress_mpa": current_stress,
        "state": state,
        "safety_factor": safety_factor,
        "toughness_mj_m3": round(area_mj_m3, 1),
        "curve": curve,
        "all_materials": [{"id": m["id"], "name": m["name"]} for m in _MATERIALS.values()],
        "insight": insight,
    }


def simulate_airfoil_fluid(
    airspeed_ms: float = 55.0,
    aoa_deg: float = 6.0,
    chord_m: float = 1.5,
    fluid: str = "air",
) -> dict[str, Any]:
    """Compute Reynolds Number, aerodynamic lift C_L, induced/parasitic C_D, stall drop & L/D polar."""
    v = max(0.5, min(280.0, float(airspeed_ms)))
    aoa = max(-6.0, min(24.0, float(aoa_deg)))
    c = max(0.1, min(10.0, float(chord_m)))
    is_water = str(fluid).lower() == "water"
    rho = 998.0 if is_water else 1.225
    mu = 1.002e-3 if is_water else 1.81e-5

    reynolds = (rho * v * c) / mu
    if reynolds < 2300:
        flow_regime = "Laminar Viscosity-Dominated"
    elif reynolds < 5e5:
        flow_regime = "Transitional Boundary Layer"
    else:
        flow_regime = "High-Re Turbulent Boundary Layer"

    def _cl_cd(deg: float) -> tuple[float, float]:
        # Thin symmetric/slightly cambered airfoil C_L0=0.22, linear slope ~0.105/deg up to stall ~14.5 deg
        if deg <= 14.5:
            cl = 0.22 + 0.105 * deg
            cd = 0.014 + (cl * cl) / (math.pi * 0.82 * 7.5)
        else:
            # Post-stall flow separation: C_L drops steeply while pressure drag C_D explodes
            over = deg - 14.5
            peak_cl = 0.22 + 0.105 * 14.5
            cl = max(0.45, peak_cl - 0.135 * over)
            cd = 0.014 + (cl * cl) / (math.pi * 0.82 * 7.5) + 0.048 * over
        return cl, cd

    cl_val, cd_val = _cl_cd(aoa)
    q_pa = 0.5 * rho * v * v
    lift_n_per_m = q_pa * c * cl_val
    drag_n_per_m = q_pa * c * cd_val
    l_over_d = cl_val / max(1e-5, cd_val)
    stalled = aoa > 14.5

    polar: list[dict[str, float]] = []
    for deg in range(-4, 24, 2):
        c_l, c_d = _cl_cd(float(deg))
        polar.append({"aoa": float(deg), "cl": round(c_l, 3), "cd": round(c_d, 3), "ld": round(c_l / max(1e-5, c_d), 1)})

    insight = (
        f"{'Water Hydrofoil' if is_water else 'Air Wing'} at v={v:.1f} m/s, α={aoa:.1f}° (Re = {reynolds:.2e} [{flow_regime}]): "
        f"C_L={cl_val:.2f}, C_D={cd_val:.3f} → L/D={l_over_d:.1f} ({lift_n_per_m:,.0f} N/m lift). "
        + ("STALLED! Upper-surface flow separated (>14.5°): C_L drops while form drag surges." if stalled else "Attached smooth flow turning air downward smoothly.")
    )

    return {
        "fluid": "water" if is_water else "air",
        "airspeed_ms": v,
        "aoa_deg": aoa,
        "chord_m": c,
        "reynolds": reynolds,
        "flow_regime": flow_regime,
        "q_pa": round(q_pa, 1),
        "cl": round(cl_val, 3),
        "cd": round(cd_val, 4),
        "l_over_d": round(l_over_d, 1),
        "lift_n_m": round(lift_n_per_m, 1),
        "drag_n_m": round(drag_n_per_m, 1),
        "stalled": stalled,
        "polar": polar,
        "insight": insight,
    }


def simulate_heat_engine(
    cycle: str = "brayton",
    t_cold_k: float = 300.0,
    t_hot_k: float = 1500.0,
    comp_ratio: float = 12.0,
    gamma: float = 1.4,
) -> dict[str, Any]:
    """Compare Carnot ceiling vs Otto, Brayton, and Rankine engine efficiencies and PV loop."""
    cyc = cycle if cycle in {"otto", "brayton", "rankine", "carnot"} else "brayton"
    tc = max(150.0, min(600.0, float(t_cold_k)))
    th = max(tc + 150.0, min(2600.0, float(t_hot_k)))
    rc = max(2.0, min(40.0, float(comp_ratio)))
    gam = max(1.15, min(1.67, float(gamma)))

    carnot_eff = 1.0 - (tc / th)
    if cyc == "carnot":
        real_eff = carnot_eff
    elif cyc == "otto":
        real_eff = min(carnot_eff * 0.92, 1.0 - (rc ** (1.0 - gam)))
    elif cyc == "brayton":
        real_eff = min(carnot_eff * 0.92, 1.0 - (rc ** ((1.0 - gam) / gam)))
    else:  # rankine steam power plant proxy bounded cleanly under Carnot
        real_eff = carnot_eff * 0.62

    # Specific heat added q_in (kJ/kg, ideal gas cv/cp scale proxy) & net work
    cp_kj = 1.005
    q_in_kj = max(120.0, cp_kj * (th - tc * (rc ** ((gam - 1.0) / gam)))) if cyc == "brayton" else 0.718 * (th - tc)
    q_in_kj = max(180.0, min(2400.0, q_in_kj))
    w_net_kj = q_in_kj * real_eff
    q_reject_kj = q_in_kj - w_net_kj

    # Illustrative closed P-V loop coordinates (normalized V 1..rc, P 1..P_max)
    p1 = 1.0
    v1 = float(rc)
    v2 = 1.0
    p2 = p1 * (rc ** gam)
    p3 = min(120.0, p2 * (th / max(300.0, tc * (rc ** (gam - 1.0)))))
    p3 = max(p2 + 2.0, p3)
    v3 = 1.0 if cyc == "otto" else min(float(rc) * 0.7, 1.0 + 0.25 * (th / 1000.0))
    p4 = max(1.2, p3 * ((v3 / v1) ** gam))
    pv_loop = [
        {"v": round(v1, 2), "p": round(p1, 2), "state": "1 (Intake)"},
        {"v": round(v2, 2), "p": round(p2, 2), "state": "2 (Compress)"},
        {"v": round(v3, 2), "p": round(p3, 2), "state": "3 (Peak Burn)"},
        {"v": round(v1, 2), "p": round(p4, 2), "state": "4 (Expand)"},
        {"v": round(v1, 2), "p": round(p1, 2), "state": "1 (Exhaust)"},
    ]

    insight = (
        f"{cyc.title()} Cycle (T_hot={th:.0f}K, T_cold={tc:.0f}K, ratio r={rc:.1f}): "
        f"Thermal Efficiency η = {real_eff*100:.1f}% vs Carnot theoretical ceiling {carnot_eff*100:.1f}%! "
        f"Net Work = {w_net_kj:.0f} kJ/kg | Rejected Waste Heat = {q_reject_kj:.0f} kJ/kg."
    )

    return {
        "cycle": cyc,
        "t_cold_k": tc,
        "t_hot_k": th,
        "comp_ratio": rc,
        "gamma": gam,
        "carnot_eff_pct": round(carnot_eff * 100.0, 2),
        "cycle_eff_pct": round(real_eff * 100.0, 2),
        "q_in_kj": round(q_in_kj, 1),
        "w_net_kj": round(w_net_kj, 1),
        "q_reject_kj": round(q_reject_kj, 1),
        "pv_loop": pv_loop,
        "insight": insight,
    }
