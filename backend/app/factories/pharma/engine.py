"""Deterministic pure-Python Pharmacokinetics, Receptor Hill PD, Adaptive Immunity & AMR engines (pharma)."""

from __future__ import annotations

import math
from typing import Any


def evaluate_pk_dosing(
    dose_mg: float = 100.0,
    interval_h: float = 8.0,
    half_life_h: float = 8.0,
    loading_mult: float = 1.0,
    clearance_scale: float = 1.0,
) -> dict[str, Any]:
    dose = max(20.0, min(250.0, float(dose_mg)))
    tau = max(4.0, min(24.0, float(interval_h)))
    t_half = max(2.0, min(24.0, float(half_life_h)))
    load_m = max(1.0, min(3.0, float(loading_mult)))
    cl = max(0.25, min(1.5, float(clearance_scale)))

    vd = 10.0
    mec = 12.0
    mtc = 25.0
    ke = (math.log(2.0) / t_half) * cl
    c = 0.0
    dt = 0.5
    pts: list[dict[str, float]] = []
    profile: list[dict[str, float]] = []

    for step in range(int(72.0 / dt) + 1):
        t = step * dt
        if abs(t % tau) < 1e-6:
            d_add = dose * load_m if step == 0 else dose
            c += d_add / vd
        val = round(c, 2)
        pts.append({"hour": t, "conc": val})
        if step % 2 == 0:
            profile.append({"hour": t, "conc": val})
        c *= math.exp(-ke * dt)

    all_vals = [p["conc"] for p in pts]
    late_vals = [p["conc"] for p in pts if p["hour"] >= 36.0]
    peak_conc = round(max(all_vals), 1)
    trough_ss = round(min(late_vals), 1)
    ss_avg = round(sum(late_vals) / len(late_vals), 1)
    time_to_mec = next((p["hour"] for p in pts if p["conc"] >= mec), None)
    in_window_h = round(sum(1 for v in all_vals if mec <= v <= mtc) * dt, 1)
    toxic_h = round(sum(1 for v in all_vals if v > mtc) * dt, 1)

    if toxic_h > 0:
        status = "toxic_accumulation"
    elif in_window_h == 0:
        status = "subtherapeutic"
    else:
        status = "therapeutic"

    return {
        "dose_mg": round(dose, 1),
        "interval_h": round(tau, 1),
        "half_life_h": round(t_half, 1),
        "loading_mult": round(load_m, 2),
        "clearance_scale": round(cl, 2),
        "mec_mg_l": mec,
        "mtc_mg_l": mtc,
        "peak_conc": peak_conc,
        "trough_ss": trough_ss,
        "ss_avg": ss_avg,
        "time_to_mec_h": time_to_mec,
        "in_window_h": in_window_h,
        "toxic_h": toxic_h,
        "status": status,
        "profile": profile,
        "summary": (
            f"PK ({dose:.0f} mg q{tau:.0f}h, t1/2={t_half:.1f}h, load={load_m:.1f}x, CL={cl:.2f}x): "
            f"peak={peak_conc} mg/L, in-window={in_window_h}h, toxic={toxic_h}h ({status})."
        ),
    }


def evaluate_receptor_pd(
    mode: str = "full_agonist",
    inhibitor_conc: float = 0.0,
    hill_n: float = 1.5,
) -> dict[str, Any]:
    m = mode if mode in ("full_agonist", "competitive", "noncompetitive", "partial_agonist") else "full_agonist"
    inh = max(0.0, min(80.0, float(inhibitor_conc)))
    n = max(0.5, min(3.0, float(hill_n)))
    ec50_base = 10.0
    ki = 10.0

    if m == "competitive":
        ec50 = ec50_base * (1.0 + inh / ki)
        emax = 100.0
        surmountable = True
    elif m == "noncompetitive":
        ec50 = ec50_base
        emax = 100.0 / (1.0 + inh / ki)
        surmountable = False
    elif m == "partial_agonist":
        ec50 = ec50_base
        emax = 55.0
        surmountable = False
    else:
        ec50 = ec50_base
        emax = 100.0
        surmountable = True

    def _hill(c_val: float, e_max: float, ec: float) -> float:
        return e_max * (c_val ** n) / ((ec ** n) + (c_val ** n))

    curve = []
    for idx in range(25):
        log_c = round(-1.0 + idx * 0.2, 1)
        conc = 10.0 ** log_c
        curve.append(
            {
                "log_c": log_c,
                "conc_nm": round(conc, 2),
                "effect": round(_hill(conc, emax, ec50), 1),
                "baseline_effect": round(_hill(conc, 100.0, ec50_base), 1),
            }
        )

    eff_10 = round(_hill(10.0, emax, ec50), 1)
    eff_1000 = round(_hill(1000.0, emax, ec50), 1)

    return {
        "mode": m,
        "inhibitor_conc": round(inh, 1),
        "hill_n": round(n, 2),
        "ec50_nm": round(ec50, 1),
        "emax_pct": round(emax, 1),
        "fold_shift": round(ec50 / ec50_base, 2),
        "surmountable": surmountable,
        "effect_at_10nm": eff_10,
        "effect_at_1000nm": eff_1000,
        "curve": curve,
        "summary": (
            f"Hill PD ({m}, [I]={inh:.1f} nM, n={n:.1f}): "
            f"EC50={ec50:.1f} nM ({round(ec50/ec50_base,2)}x), Emax={emax:.1f}%."
        ),
    }


def evaluate_adaptive_immunity(
    memory_primed: bool = False,
    immune_strength: float = 1.0,
    virulence_rate: float = 0.85,
) -> dict[str, Any]:
    mem = bool(memory_primed)
    strength = max(0.3, min(1.5, float(immune_strength)))
    vir = max(0.4, min(1.5, float(virulence_rate)))

    p_load = 5.0
    b_cells = 18.0 if mem else 1.0
    ab = 12.0 if mem else 0.2
    dt = 0.25

    peak_p = p_load
    peak_a = ab
    clear_day: float | None = None
    series: list[dict[str, float]] = []

    for step in range(int(24.0 / dt) + 1):
        day = step * dt
        if p_load > peak_p:
            peak_p = p_load
        if ab > peak_a:
            peak_a = ab
        if clear_day is None and day >= 1.0 and p_load < 1.0:
            clear_day = day
        if step % 4 == 0:
            series.append(
                {
                    "day": int(day),
                    "pathogen": round(p_load, 2),
                    "b_cells": round(b_cells, 2),
                    "antibody": round(ab, 2),
                }
            )
        dp = vir * p_load * (1.0 - p_load / 120.0) - 0.14 * ab * p_load
        db = 0.38 * strength * b_cells * (p_load / (p_load + 8.0)) * (1.0 - b_cells / 80.0)
        da = 0.32 * b_cells * (p_load / (p_load + 4.0)) - 0.12 * ab
        p_load = max(0.0, p_load + dp * dt)
        b_cells = max(0.5, b_cells + db * dt)
        ab = max(0.0, ab + da * dt)

    symptomatic = peak_p >= 25.0
    return {
        "memory_primed": mem,
        "immune_strength": round(strength, 2),
        "virulence_rate": round(vir, 2),
        "peak_pathogen": round(peak_p, 1),
        "peak_antibody": round(peak_a, 1),
        "clearance_day": clear_day,
        "symptomatic": symptomatic,
        "series": series,
        "summary": (
            f"Immunity ({'Memory' if mem else 'Naive'}, str={strength:.2f}x, vir={vir:.2f}): "
            f"peak pathogen={peak_p:.1f}, cleared="
            + (f"Day {clear_day:.2f}" if clear_day is not None else ">24d")
            + (" · ASYMPTOMATIC" if not symptomatic else " · SYMPTOMATIC")
        ),
    }


def evaluate_resistance_evolution(
    antibiotic_conc: float = 4.5,
    stop_day: int = 10,
    combo_therapy: bool = False,
) -> dict[str, Any]:
    conc = max(0.0, min(15.0, float(antibiotic_conc)))
    stop_d = max(1, min(14, int(stop_day)))
    combo = bool(combo_therapy)

    mic = 2.0
    mpc = 3.5 if combo else 8.0
    s_pop = 95.0
    r_pop = 0.5
    dt = 0.25
    series: list[dict[str, float]] = []

    for step in range(int(14.0 / dt) + 1):
        day = step * dt
        if step % 4 == 0:
            series.append(
                {
                    "day": int(day),
                    "sensitive": round(s_pop, 2),
                    "resistant": round(r_pop, 2),
                    "total": round(s_pop + r_pop, 2),
                }
            )
        if step == int(14.0 / dt):
            break
        c_eff = conc if day < stop_d else 0.0
        k_s_max = 1.95 if combo else 1.60
        kill_s = k_s_max * (c_eff * c_eff) / (c_eff * c_eff + mic * mic)
        kill_r = 1.50 * (c_eff * c_eff) / (c_eff * c_eff + mpc * mpc)
        tot = s_pop + r_pop
        ds = 0.85 * s_pop * (1.0 - tot / 120.0) - kill_s * s_pop
        dr = 0.72 * r_pop * (1.0 - tot / 120.0) - kill_r * r_pop + 0.002 * s_pop
        s_pop = max(0.0, s_pop + ds * dt)
        r_pop = max(0.0, r_pop + dr * dt)
        if s_pop < 0.05:
            s_pop = 0.0
        if r_pop < 0.05:
            r_pop = 0.0

    end_s = round(s_pop, 1)
    end_r = round(r_pop, 1)
    end_tot = s_pop + r_pop
    r_share = round((r_pop / max(1e-6, end_tot)) * 100.0, 1) if end_tot > 0.1 else 0.0
    cleared = end_tot < 0.5
    in_msw = (not combo) and (2.0 < conc < 8.0)

    if cleared:
        outcome = "eradicated"
    elif r_share >= 50.0:
        outcome = "resistant_takeover"
    else:
        outcome = "sensitive_relapse"

    return {
        "antibiotic_conc": round(conc, 1),
        "stop_day": stop_d,
        "combo_therapy": combo,
        "mic": mic,
        "mpc": mpc,
        "end_sensitive": end_s,
        "end_resistant": end_r,
        "resistant_share_pct": r_share,
        "cleared": cleared,
        "in_msw": in_msw,
        "outcome": outcome,
        "series": series,
        "summary": (
            f"AMR Dynamics (C={conc:.1f} vs MIC={mic}/MPC={mpc}, stop=d{stop_d}): "
            f"outcome={outcome}, resistant={r_share}%."
        ),
    }
