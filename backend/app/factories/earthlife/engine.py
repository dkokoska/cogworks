"""Deterministic scientific engines for Evolution, Population Genetics, Ecology & Planetary Climate."""

from __future__ import annotations

import math
import random
from typing import Any


def simulate_popgen(
    p0: float = 0.2,
    w_aa: float = 1.0,
    w_ab: float = 1.0,
    w_bb: float = 0.8,
    pop_size_n: int = 100,
    generations: int = 60,
    seed: int = 42,
) -> dict[str, Any]:
    """Simulate deterministic natural selection + seeded stochastic Wright-Fisher drift over discrete generations."""
    p_init = max(0.01, min(0.99, float(p0)))
    fit_aa = max(0.0, min(2.0, float(w_aa)))
    fit_ab = max(0.0, min(2.0, float(w_ab)))
    fit_bb = max(0.0, min(2.0, float(w_bb)))
    n_pop = max(10, min(10000, int(pop_size_n)))
    gens = max(10, min(120, int(generations)))

    rng = random.Random(int(seed))
    p_det = p_init
    p_drift = p_init
    drift_fixed_gen: int | None = None

    series: list[dict[str, float]] = []

    def _step_selection(p_cur: float) -> tuple[float, float]:
        q_cur = 1.0 - p_cur
        w_bar = (p_cur**2) * fit_aa + 2.0 * p_cur * q_cur * fit_ab + (q_cur**2) * fit_bb
        if w_bar <= 1e-12:
            return p_cur, 0.0
        p_next = ((p_cur**2) * fit_aa + p_cur * q_cur * fit_ab) / w_bar
        return max(0.0, min(1.0, p_next)), w_bar

    for g in range(gens + 1):
        q_det = 1.0 - p_det
        _, w_bar = _step_selection(p_det)
        series.append(
            {
                "gen": float(g),
                "p_det": round(p_det, 4),
                "p_drift": round(p_drift, 4),
                "het_det": round(2.0 * p_det * q_det, 4),
                "mean_fitness": round(w_bar, 4),
            }
        )
        if g == gens:
            break

        p_det, _ = _step_selection(p_det)

        # Wright-Fisher stochastic sampling of 2N chromosomes post-selection
        if 0.0 < p_drift < 1.0:
            p_sel_drift, _ = _step_selection(p_drift)
            draws = 2 * n_pop
            # Normal approximation if 2N very large for fast deterministic speed, exact Bernoulli sum up to 2N=1200
            if draws <= 1200:
                a_count = sum(1 for _ in range(draws) if rng.random() < p_sel_drift)
                p_drift = a_count / float(draws)
            else:
                mean = draws * p_sel_drift
                sd = math.sqrt(draws * p_sel_drift * (1.0 - p_sel_drift))
                a_count = max(0, min(draws, round(rng.gauss(mean, sd))))
                p_drift = a_count / float(draws)
            if drift_fixed_gen is None and (p_drift <= 0.0 or p_drift >= 1.0):
                drift_fixed_gen = g + 1

    # Classify selection regime & polymorphic equilibrium p*
    eq_p: float | None = None
    if fit_ab > fit_aa and fit_ab > fit_bb:
        regime = "Heterozygote Advantage (Balancing Selection)"
        denom = (fit_ab - fit_aa) + (fit_ab - fit_bb)
        if denom > 1e-12:
            eq_p = round((fit_ab - fit_bb) / denom, 4)
    elif fit_ab < fit_aa and fit_ab < fit_bb:
        regime = "Disruptive Underdominance (Unstable Threshold)"
        denom = (fit_aa - fit_ab) + (fit_bb - fit_ab)
        if denom > 1e-12:
            eq_p = round((fit_bb - fit_ab) / denom, 4)
    elif abs(fit_aa - fit_ab) < 1e-6 and abs(fit_ab - fit_bb) < 1e-6:
        regime = "Pure Neutral Drift (No Selection)"
    elif fit_aa >= fit_ab >= fit_bb:
        regime = "Directional Selection Favoring Allele A"
        eq_p = 1.0
    else:
        regime = "Directional Selection Favoring Allele a"
        eq_p = 0.0

    sel_strength = max(abs(fit_aa - fit_bb), abs(fit_ab - fit_bb))
    two_n_s = round(2.0 * n_pop * sel_strength, 2)
    drift_dominant = two_n_s < 1.0

    insight = (
        f"{regime}: deterministic p({gens}) = {p_det:.3f} vs Wright–Fisher (N={n_pop}) p({gens}) = {p_drift:.3f}. "
        + (f"Interior polymorphism equilibrium p* = {eq_p:.3f}. " if (eq_p is not None and 0.0 < eq_p < 1.0) else "")
        + f"|2Ns| = {two_n_s:.2f} → "
        + ("Genetic drift overwhelms weak selection here!" if drift_dominant else "Selection dominates stochastic drift in this regime.")
    )

    return {
        "p0": p_init,
        "w_aa": fit_aa,
        "w_ab": fit_ab,
        "w_bb": fit_bb,
        "pop_size_n": n_pop,
        "generations": gens,
        "seed": seed,
        "regime": regime,
        "equilibrium_p": eq_p,
        "two_n_s": two_n_s,
        "drift_dominant": drift_dominant,
        "drift_fixed_gen": drift_fixed_gen,
        "final_p_det": round(p_det, 4),
        "final_p_drift": round(p_drift, 4),
        "series": series,
        "insight": insight,
    }


def simulate_ecology(
    mode: str = "hawk_dove",
    resource_v: float = 40.0,
    injury_cost_c: float = 100.0,
    init_hawk: float = 0.15,
    apex_removed: bool = False,
) -> dict[str, Any]:
    """Evaluate Evolutionary Game Theory (Hawk-Dove ESS) or 3-tier Yellowstone Trophic Cascade."""
    selected_mode = "trophic_cascade" if mode == "trophic_cascade" else "hawk_dove"

    v = max(5.0, min(200.0, float(resource_v)))
    c = max(5.0, min(300.0, float(injury_cost_c)))
    p0 = max(0.02, min(0.98, float(init_hawk)))

    # 1. Hawk-Dove Evolutionary Game Theory
    ess_hawk = 1.0 if v >= c else round(v / c, 4)
    payoff_matrix = {
        "hh": round((v - c) / 2.0, 2),
        "hd": round(v, 2),
        "dh": 0.0,
        "dd": round(v / 2.0, 2),
    }
    baseline_fit = 50.0
    p_cur = p0
    ess_series: list[dict[str, float]] = []
    for gen in range(51):
        e_hawk = p_cur * payoff_matrix["hh"] + (1.0 - p_cur) * payoff_matrix["hd"]
        e_dove = p_cur * payoff_matrix["dh"] + (1.0 - p_cur) * payoff_matrix["dd"]
        avg_pay = p_cur * e_hawk + (1.0 - p_cur) * e_dove
        ess_series.append(
            {
                "gen": float(gen),
                "p_hawk": round(p_cur, 4),
                "p_dove": round(1.0 - p_cur, 4),
                "w_hawk": round(e_hawk, 2),
                "w_dove": round(e_dove, 2),
                "avg_payoff": round(avg_pay, 2),
            }
        )
        # Smooth discrete replicator dynamics step
        fit_h = max(1.0, baseline_fit + e_hawk)
        fit_d = max(1.0, baseline_fit + e_dove)
        w_bar = p_cur * fit_h + (1.0 - p_cur) * fit_d
        p_cur = max(0.0, min(1.0, p_cur * (fit_h / w_bar)))

    # 2. 3-Tier Trophic Cascade (Producers P, Herbivores H, Apex Predators A)
    p_bio = 65.0
    h_bio = 42.0
    a_bio = 0.0 if apex_removed else 18.0
    dt = 0.15
    trophic_series: list[dict[str, float]] = []
    for step in range(61):
        trophic_series.append(
            {
                "year": round(step * 0.5, 1),
                "producers": round(p_bio, 2),
                "herbivores": round(h_bio, 2),
                "apex_predators": round(a_bio, 2),
            }
        )
        dp = 0.55 * p_bio * (1.0 - p_bio / 100.0) - 0.0085 * p_bio * h_bio
        dh = 0.0048 * p_bio * h_bio - 0.14 * h_bio - 0.015 * h_bio * a_bio
        if apex_removed:
            da = -a_bio
        else:
            da = 0.0045 * h_bio * a_bio - 0.14 * a_bio
        p_bio = max(2.0, min(100.0, p_bio + dt * dp))
        h_bio = max(2.0, min(140.0, h_bio + dt * dh))
        a_bio = 0.0 if apex_removed else max(2.0, min(60.0, a_bio + dt * da))

    final_trophic = trophic_series[-1]
    erosion_index = round(max(5.0, min(95.0, 95.0 - final_trophic["producers"] * 0.88)), 1)

    if selected_mode == "hawk_dove":
        insight = (
            f"Hawk–Dove ESS: with V={v:.0f} and injury cost C={c:.0f}, "
            + (
                f"V >= C makes pure Hawk (p* = 1.00) evolutionarily stable!"
                if v >= c
                else f"mixed ESS settles at p*_Hawk = V/C = {ess_hawk:.2f} ({ess_hawk*100:.0f}% Hawks, {(1-ess_hawk)*100:.0f}% Doves) where expected payoffs equalize."
            )
        )
    else:
        insight = (
            f"Yellowstone Cascade ({'Apex Wolves REMOVED' if apex_removed else 'Apex Wolves INTACT'}): "
            f"Producers settle at {final_trophic['producers']:.1f}% cover, Herbivores at {final_trophic['herbivores']:.1f}, "
            f"and riverbank erosion index = {erosion_index:.1f}%."
        )

    return {
        "mode": selected_mode,
        "resource_v": v,
        "injury_cost_c": c,
        "init_hawk": p0,
        "ess_hawk": ess_hawk,
        "payoff_matrix": payoff_matrix,
        "ess_series": ess_series,
        "apex_removed": bool(apex_removed),
        "trophic_series": trophic_series,
        "final_producers": final_trophic["producers"],
        "final_herbivores": final_trophic["herbivores"],
        "final_apex": final_trophic["apex_predators"],
        "erosion_index": erosion_index,
        "insight": insight,
    }


_CLIMATE_PRESETS: dict[str, dict[str, Any]] = {
    "preindustrial": {"label": "Pre-Industrial Earth (1750)", "albedo": 0.30, "solar_wm2": 1361.0, "co2_ppm": 280.0, "gh_base_c": 33.0},
    "modern": {"label": "Modern Earth (2025)", "albedo": 0.30, "solar_wm2": 1361.0, "co2_ppm": 425.0, "gh_base_c": 33.0},
    "doubled_co2": {"label": "2× CO₂ Equilibrium (560 ppm)", "albedo": 0.30, "solar_wm2": 1361.0, "co2_ppm": 560.0, "gh_base_c": 33.0},
    "snowball_earth": {"label": "Neoproterozoic Snowball Earth", "albedo": 0.62, "solar_wm2": 1280.0, "co2_ppm": 280.0, "gh_base_c": 33.0},
    "mars": {"label": "Mars (Thin CO₂ Envelope)", "albedo": 0.25, "solar_wm2": 589.0, "co2_ppm": 280.0, "gh_base_c": 5.0},
    "venus": {"label": "Venus (Runaway Greenhouse)", "albedo": 0.77, "solar_wm2": 2613.0, "co2_ppm": 280.0, "gh_base_c": 506.0},
}


def simulate_climate_ebm(
    albedo: float = 0.30,
    solar_wm2: float = 1361.0,
    co2_ppm: float = 425.0,
    sensitivity_c_per_doubling: float = 3.0,
    preset: str | None = None,
) -> dict[str, Any]:
    """Compute Stefan-Boltzmann planetary radiative balance, Myhre CO₂ forcing & ice-albedo regime."""
    sigma = 5.670374419e-8
    gh_base_c = 33.0
    label = "Custom Planetary Energy Balance"

    if preset and preset in _CLIMATE_PRESETS:
        cfg = _CLIMATE_PRESETS[preset]
        alpha = float(cfg["albedo"])
        s0 = float(cfg["solar_wm2"])
        co2 = float(cfg["co2_ppm"])
        gh_base_c = float(cfg["gh_base_c"])
        label = str(cfg["label"])
    else:
        alpha = max(0.05, min(0.85, float(albedo)))
        s0 = max(300.0, min(3000.0, float(solar_wm2)))
        co2 = max(100.0, min(2000.0, float(co2_ppm)))

    ecs = max(1.5, min(6.0, float(sensitivity_c_per_doubling)))

    # 1. Absorbed solar radiation S_abs = (1 - α) * S_0 / 4
    s_abs = (1.0 - alpha) * s0 / 4.0
    t_bare_k = (s_abs / sigma) ** 0.25
    t_bare_c = t_bare_k - 273.15

    # 2. Myhre et al. (1998) CO₂ radiative forcing relative to 280 ppm: ΔF = 5.35 * ln(C / 280)
    delta_f_wm2 = 5.35 * math.log(co2 / 280.0)
    # 1 doubling = 5.35 * ln(2) ≈ 3.708 W/m² -> scales cleanly to ECS °C
    forcing_per_doubling = 5.35 * math.log(2.0)
    delta_t_co2 = (delta_f_wm2 / forcing_per_doubling) * ecs

    # Natural non-CO2 + baseline 280ppm Earth greenhouse effect (+33°C) + CO2 perturbation
    t_surface_c = t_bare_c + gh_base_c + delta_t_co2
    greenhouse_total_c = gh_base_c + delta_t_co2

    # Qualitative planetary ice-line & climate regime
    if t_surface_c <= -15.0:
        regime = "Snowball Earth / Frozen World"
        ice_line_lat = 0.0
    elif t_surface_c <= 8.0:
        regime = "Glacial Ice Age"
        ice_line_lat = round(max(25.0, min(60.0, 45.0 + (t_surface_c - 5.0) * 1.6)), 1)
    elif t_surface_c <= 22.0:
        regime = "Temperate Habitable"
        ice_line_lat = round(max(55.0, min(88.0, 68.0 + (t_surface_c - 14.7) * 2.2)), 1)
    elif t_surface_c <= 80.0:
        regime = "Ice-Free Hothouse"
        ice_line_lat = 90.0
    else:
        regime = "Runaway Super-Greenhouse"
        ice_line_lat = 90.0

    # Sweep curve from 140 to 1600 ppm CO₂ at current albedo & S_0
    co2_curve: list[dict[str, float]] = []
    for step_co2 in (140, 180, 220, 280, 350, 425, 560, 750, 1000, 1300, 1600):
        df = 5.35 * math.log(step_co2 / 280.0)
        dt_c = (df / forcing_per_doubling) * ecs
        co2_curve.append(
            {
                "co2_ppm": float(step_co2),
                "forcing_wm2": round(df, 2),
                "t_surface_c": round(t_bare_c + gh_base_c + dt_c, 2),
            }
        )

    insight = (
        f"{label}: Absorbed solar = {s_abs:.1f} W/m² → bare-rock Stefan–Boltzmann equilibrium = {t_bare_c:.1f}°C. "
        f"With greenhouse warming (+{greenhouse_total_c:.1f}°C, CO₂ forcing ΔF = {delta_f_wm2:+.2f} W/m²), surface settles at {t_surface_c:.1f}°C ({regime})."
    )

    return {
        "preset": preset or "custom",
        "label": label,
        "albedo": round(alpha, 3),
        "solar_wm2": round(s0, 1),
        "co2_ppm": round(co2, 1),
        "ecs_c": round(ecs, 2),
        "absorbed_wm2": round(s_abs, 2),
        "t_bare_k": round(t_bare_k, 2),
        "t_bare_c": round(t_bare_c, 2),
        "delta_f_wm2": round(delta_f_wm2, 2),
        "greenhouse_warming_c": round(greenhouse_total_c, 2),
        "t_surface_c": round(t_surface_c, 2),
        "ice_line_lat": ice_line_lat,
        "regime": regime,
        "co2_curve": co2_curve,
        "insight": insight,
    }
