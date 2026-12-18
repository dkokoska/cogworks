"""Deterministic scientific simulation & analysis engines for Artificial Life, Morphogenesis & Emergence (alife)."""

from __future__ import annotations

import math
import random
from typing import Any


def _clamp(val: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, val))


def evaluate_ca_lenia(
    *,
    mode: str = "lenia",
    mu: float = 0.15,
    sigma: float = 0.017,
    kernel_radius: int = 13,
    dt: float = 0.1,
    density: float = 0.28,
) -> dict[str, Any]:
    """Evaluate Continuous Lenia Gaussian growth dynamics and discrete Conway B3/S23 regimes."""
    norm_mode = "conway" if str(mode).strip().lower() in {"conway", "life", "b3s23"} else "lenia"
    mu_c = _clamp(float(mu), 0.02, 0.5)
    sigma_c = _clamp(float(sigma), 0.005, 0.12)
    r_c = int(_clamp(float(kernel_radius), 3, 25))
    dt_c = _clamp(float(dt), 0.01, 0.5)
    dens_c = _clamp(float(density), 0.02, 0.95)

    growth_curve: list[dict[str, float]] = []
    for i in range(41):
        u = round(i * 0.0125, 4)  # 0.0 .. 0.5
        g = 2.0 * math.exp(-((u - mu_c) ** 2) / (2.0 * sigma_c * sigma_c)) - 1.0
        growth_curve.append({"u": u, "g": round(g, 4)})

    if norm_mode == "conway":
        # Conway B3/S23 sits near discrete edge-of-chaos Class IV; effective lambda ~ 8/24..0.28
        if dens_c < 0.08:
            regime = "underpopulated_fade"
            verdict = "Underpopulated (< 8% active): sparse cells decay quickly into empty still-lifes."
        elif dens_c > 0.65:
            regime = "overcrowded_collapse"
            verdict = "Overcrowded (> 65% active): B3/S23 suffocates neighbors >3 into sudden contraction."
        else:
            regime = "class_iv_edge_of_chaos"
            verdict = "Class IV Edge of Chaos (B3/S23): gliders propagate information while oscillators stabilize memory."
        langton_lambda = round(0.26 + 0.06 * (0.35 - abs(dens_c - 0.35)), 3)
        band_half_width = round(1.1774 * sigma_c, 4)  # G(u) = 0 crosses where |u-mu| = sigma * sqrt(2 ln 2)
    else:
        band_half_width = round(math.sqrt(2.0 * math.log(2.0)) * sigma_c, 4)
        # Positive growth window width = 2 * band_half_width
        if mu_c > 0.29 and sigma_c < 0.025:
            regime = "starvation_extinction"
            verdict = (
                f"Extinction Trap (μ={mu_c:.2f} too high): ring integrals rarely reach {mu_c:.2f}, so G(u) < 0 erases structure."
            )
        elif sigma_c >= 0.055 or mu_c <= 0.08:
            regime = "runaway_saturation"
            verdict = (
                f"Overgrowth Flood (μ={mu_c:.2f}, σ={sigma_c:.3f}): overly permissive positive growth band saturates the canvas uniformly."
            )
        elif 0.12 <= mu_c <= 0.27 and 0.012 <= sigma_c <= 0.042:
            regime = "self_sustaining_soliton"
            verdict = (
                f"Autopoietic Soliton Band (μ={mu_c:.2f}, σ={sigma_c:.3f}): leading edge grows cleanly while trailing ring decays, stabilizing Orbium/Geminium."
            )
        else:
            regime = "oscillating_turbulence"
            verdict = (
                f"Oscillating Boundary Regime (μ={mu_c:.2f}, σ={sigma_c:.3f}): droplets pulse, split, and collide continuously near instability."
            )
        langton_lambda = round(_clamp(0.18 + band_half_width * 4.5, 0.05, 0.92), 3)

    return {
        "mode": norm_mode,
        "mu": round(mu_c, 4),
        "sigma": round(sigma_c, 4),
        "kernel_radius": r_c,
        "dt": round(dt_c, 3),
        "density": round(dens_c, 3),
        "growth_band_low": round(max(0.0, mu_c - band_half_width), 4),
        "growth_band_high": round(min(1.0, mu_c + band_half_width), 4),
        "langton_lambda_est": langton_lambda,
        "regime": regime,
        "verdict": verdict,
        "growth_curve": growth_curve,
    }


def evaluate_turing_reaction(
    *,
    feed_f: float = 0.0367,
    kill_k: float = 0.0649,
    d_u: float = 0.16,
    d_v: float = 0.08,
) -> dict[str, Any]:
    """Analyze Gray-Scott Turing instability, nontrivial steady states, and morphological regime."""
    f = _clamp(float(feed_f), 0.004, 0.11)
    k = _clamp(float(kill_k), 0.02, 0.09)
    du = _clamp(float(d_u), 0.02, 0.4)
    dv = _clamp(float(d_v), 0.01, 0.4)

    diffusion_ratio = round(du / dv, 3)
    discriminant = 1.0 - (4.0 * ((f + k) ** 2)) / f
    has_supercritical = discriminant >= 0.0
    # Classic Pearson spots/mitosis/coral sit in the subcritical dissipative window slightly below Δ = 0
    in_active_morphospace = (has_supercritical or discriminant >= -0.45) and 0.008 <= f <= 0.095 and 0.032 <= k <= 0.069
    turing_unstable = in_active_morphospace and diffusion_ratio >= 1.25

    u_star = 1.0
    v_star = 0.0
    if has_supercritical:
        sqrt_d = math.sqrt(max(0.0, discriminant))
        u_star = round(0.5 * (1.0 - sqrt_d), 4)
        v_star = round((f / (f + k)) * (1.0 - u_star), 4)

    # Characteristic wavelength scales ~ sqrt(Dv / (f + k))
    wavelength_px = round(1.8 * math.sqrt(dv / max(0.01, f + k)), 2)

    if not in_active_morphospace or k > 0.069:
        regime = "homogeneous_extinction"
        pattern_label = "Uniform Decay (U=1, V=0)"
        explanation = (
            f"Discriminant Δ = {discriminant:.3f} (excess kill k={k:.4f} or starved feed f={f:.4f}): autocatalyst V dies out faster than feed replenishes it."
        )
    elif diffusion_ratio < 1.25:
        regime = "no_diffusion_separation"
        pattern_label = "Uniform Soup (Needs D_u > D_v)"
        explanation = (
            f"Diffusion ratio D_u/D_v = {diffusion_ratio:.2f} is too close to 1.0; Turing symmetry breaking requires substrate/inhibitor U to out-diffuse local autocatalyst V."
        )
    elif abs(f - 0.0367) <= 0.008 and abs(k - 0.0649) <= 0.003:
        regime = "mitosis"
        pattern_label = "Cell-Like Mitosis & Dividing Drops"
        explanation = "Spots elongate, starve their interior U core, and pinch cleanly into dividing daughter droplets."
    elif k >= 0.063 and f <= 0.042:
        regime = "spots"
        pattern_label = "Hexagonal Leopard Spots"
        explanation = "Higher kill rate k pinches off bridges early, isolating repulsive steady spots at spacing ~" + f"{wavelength_px:.1f} cells."
    elif f >= 0.045 and k >= 0.059:
        regime = "coral" if f < 0.060 else "solitons"
        pattern_label = "Dendritic Coral Growth" if regime == "coral" else "Traveling U-Skate Solitons"
        explanation = (
            "Strong feed replenishment sustains branching finger tips with sharp lateral inhibition."
            if regime == "coral"
            else "High-feed pulses maintain dynamic traveling U-skate solitons."
        )
    elif f <= 0.022 and k <= 0.052:
        regime = "waves"
        pattern_label = "Excitable Concentric / Spiral Waves"
        explanation = "Low kill threshold allows excitable wavefronts to sweep continuously across the dish."
    else:
        regime = "labyrinth"
        pattern_label = "Labyrinth Stripes & Fingerprint Ridges"
        explanation = "Balanced activation and fast U replenishment lock Turing waves into interconnected stripe mazes."

    return {
        "feed_f": round(f, 5),
        "kill_k": round(k, 5),
        "d_u": round(du, 4),
        "d_v": round(dv, 4),
        "diffusion_ratio": diffusion_ratio,
        "discriminant": round(discriminant, 4),
        "turing_instability": turing_unstable,
        "steady_u": u_star,
        "steady_v": v_star,
        "wavelength_cells": wavelength_px,
        "regime": regime,
        "pattern_label": pattern_label,
        "explanation": explanation,
    }


def evaluate_bioelectric_morphospace(
    *,
    cut_position: float = 0.5,
    gap_junction_pct: float = 100.0,
    tail_depolarize: bool = False,
    second_cut: bool = False,
    previous_two_headed: bool = False,
) -> dict[str, Any]:
    """Simulate 18-segment bioelectric tissue polarity and persistent planarian regeneration memory."""
    cut_pos = _clamp(float(cut_position), 0.2, 0.8)
    gj_pct = _clamp(float(gap_junction_pct), 0.0, 100.0)
    tail_depol = bool(tail_depolarize)
    is_second_cut = bool(second_cut) or bool(previous_two_headed)

    n_seg = 18
    # Baseline normal AP voltage gradient: -20 mV anterior head pole -> -68 mV posterior tail pole
    v_normal = [-20.0 - (48.0 * i) / (n_seg - 1) for i in range(n_seg)]
    coupling = gj_pct / 100.0

    segments: list[dict[str, Any]] = []
    if is_second_cut:
        # Altered 2-head attractor memory executes symmetrically even at 100% gap junctions
        for i in range(n_seg):
            dist_edge = min(i, n_seg - 1 - i) / ((n_seg - 1) / 2.0)  # 0 at poles, 1 at center
            v = -20.0 - 22.0 * dist_edge
            role = "head_pole" if i <= 2 or i >= n_seg - 3 else "trunk"
            segments.append({"index": i, "v_mem_mv": round(v, 1), "role": role})
        anatomy = "two_headed_planarian"
        headline = "Two-Headed Planarian Regenerated (Persistent Attractor Memory)"
        explanation = (
            "With NO drugs and 0% DNA edits, cutting the previously rewritten worm re-activates its symmetrical two-head voltage attractor—both ends exceed the -30 mV head threshold."
        )
    elif tail_depol:
        # Posterior ionophore overrides tail end toward depolarized head potential
        for i in range(n_seg):
            base = v_normal[i]
            tail_pull = math.exp(-((n_seg - 1 - i) / 4.2) ** 2) * 44.0
            v = base + tail_pull * (0.45 + 0.55 * (1.0 - 0.35 * coupling))
            role = "head_pole" if v >= -32.0 else "trunk"
            segments.append({"index": i, "v_mem_mv": round(v, 1), "role": role})
        anatomy = "two_headed_planarian"
        headline = "Ectopic Posterior Head Induced via Depolarization"
        explanation = (
            "Forcing the posterior blastema toward -22 mV shifts tissue voltage across the anterior bifurcation point, compiling a second complete head—head genes activate locally without modifying DNA."
        )
    elif gj_pct < 35.0:
        # Gap-junction blockade decouples posterior fragment from anterior hyperpolarizing clamp
        decouple = (35.0 - gj_pct) / 35.0
        for i in range(n_seg):
            dist_edge = min(i, n_seg - 1 - i) / ((n_seg - 1) / 2.0)
            two_head_v = -20.0 - 22.0 * dist_edge
            v = (1.0 - decouple) * v_normal[i] + decouple * two_head_v
            role = "head_pole" if v >= -32.0 else ("tail_pole" if v <= -56.0 else "trunk")
            segments.append({"index": i, "v_mem_mv": round(v, 1), "role": role})
        anatomy = "two_headed_planarian"
        headline = "Gap-Junction Blockade Broke Long-Range Polarity -> Two Heads"
        explanation = (
            f"At {gj_pct:.0f}% connexin/innexin conductance, long-range electrical signaling between poles breaks down; the severed posterior wound defaults into an autonomous head attractor (~ -20 mV)."
        )
    else:
        for i in range(n_seg):
            # Subtle coupling tension smoothing
            v = v_normal[i]
            role = "head_pole" if i <= 2 else ("tail_pole" if i >= n_seg - 3 else "trunk")
            segments.append({"index": i, "v_mem_mv": round(v, 1), "role": role})
        anatomy = "normal_1head"
        headline = "Normal Wild-Type Single Head & Tail Regeneration"
        explanation = (
            f"Gap junctions ({gj_pct:.0f}% coupled) propagate the intact anterior-to-posterior voltage slope smoothly across the cut at {int(round(cut_pos * 100))}%, restoring single-head morphology."
        )

    return {
        "cut_position": round(cut_pos, 2),
        "gap_junction_pct": round(gj_pct, 1),
        "tail_depolarize": tail_depol,
        "second_cut": is_second_cut,
        "dna_mutations": 0,
        "head_count": 2 if anatomy == "two_headed_planarian" else 1,
        "anatomy": anatomy,
        "headline": headline,
        "explanation": explanation,
        "segments": segments,
    }


def _fitness_2d(x: float, y: float) -> float:
    """Deceptive 2D landscape: alluring medium peak near (0.28, 0.30) + high global peak at (0.80, 0.78) across a valley."""
    local_peak = 0.62 * math.exp(-(((x - 0.28) ** 2 + (y - 0.30) ** 2) / 0.022))
    global_peak = 1.00 * math.exp(-(((x - 0.80) ** 2 + (y - 0.78) ** 2) / 0.016))
    ridge = 0.14 * math.exp(-(((x - y) ** 2) / 0.05))
    valley = -0.22 * math.exp(-(((x - 0.54) ** 2 + (y - 0.54) ** 2) / 0.018))
    return _clamp(0.08 + local_peak + global_peak + ridge + valley, 0.01, 1.05)


def evaluate_evolution_landscape(
    *,
    search_mode: str = "novelty",
    mutation_rate: float = 0.12,
    population_size: int = 36,
    selection_pressure: float = 0.75,
    generations: int = 28,
    seed: int = 42,
) -> dict[str, Any]:
    """Run deterministic evolutionary search comparing Objective, Novelty Search, and Hybrid Quality-Diversity."""
    mode = str(search_mode).strip().lower()
    if mode not in {"objective", "novelty", "hybrid"}:
        mode = "novelty"
    mut = _clamp(float(mutation_rate), 0.02, 0.60)
    pop_n = int(_clamp(float(population_size), 12, 80))
    pressure = _clamp(float(selection_pressure), 0.1, 1.0)
    gens = int(_clamp(float(generations), 5, 60))

    rng = random.Random(int(seed))
    # Spawn cluster near deceptive local peak (0.22, 0.24)
    pop: list[tuple[float, float]] = [
        (_clamp(0.20 + rng.gauss(0.0, 0.04), 0.02, 0.98), _clamp(0.22 + rng.gauss(0.0, 0.04), 0.02, 0.98))
        for _ in range(pop_n)
    ]
    archive: list[tuple[float, float]] = list(pop[:6])

    history: list[dict[str, float]] = []
    peak_discovered_gen: int | None = None

    for g in range(gens):
        fits = [_fitness_2d(x, y) for x, y in pop]
        best_f = max(fits)
        # Global summit region around (0.80, 0.78)
        found_global_now = any(((x - 0.80) ** 2 + (y - 0.78) ** 2) < 0.014 for x, y in pop)
        if found_global_now and peak_discovered_gen is None:
            peak_discovered_gen = g

        # Behavioral spread (RMS std of x,y)
        mean_x = sum(p[0] for p in pop) / pop_n
        mean_y = sum(p[1] for p in pop) / pop_n
        diversity = math.sqrt(sum((p[0] - mean_x) ** 2 + (p[1] - mean_y) ** 2 for p in pop) / pop_n)
        history.append(
            {
                "gen": g,
                "best_fitness": round(best_f, 4),
                "mean_fitness": round(sum(fits) / pop_n, 4),
                "diversity": round(diversity, 4),
            }
        )

        # Compute selection scores
        ref_pool = pop + archive[-80:]
        scores: list[float] = []
        for idx, (x, y) in enumerate(pop):
            dists = sorted(math.hypot(x - rx, y - ry) for rx, ry in ref_pool)
            k_nn = dists[1:6]
            nov = sum(k_nn) / max(1, len(k_nn))
            if mode == "objective":
                scores.append(fits[idx])
            elif mode == "novelty":
                scores.append(nov)
            else:
                scores.append(0.52 * fits[idx] + 0.48 * _clamp(nov * 3.2, 0.0, 1.0))

        # Rank selection + offspring mutation
        ranked = sorted(range(pop_n), key=lambda i: scores[i], reverse=True)
        elite_count = max(2, int(round(pop_n * (1.0 - 0.7 * pressure))))
        parents = [pop[i] for i in ranked[:elite_count]]

        # Add most novel individuals to archive
        if mode in {"novelty", "hybrid"}:
            best_novel_idx = max(range(pop_n), key=lambda i: scores[i])
            archive.append(pop[best_novel_idx])

        next_pop: list[tuple[float, float]] = [parents[0]] if mode != "novelty" else []
        while len(next_pop) < pop_n:
            px, py = parents[rng.randrange(len(parents))]
            nx = _clamp(px + rng.gauss(0.0, mut * 0.45), 0.02, 0.98)
            ny = _clamp(py + rng.gauss(0.0, mut * 0.45), 0.02, 0.98)
            next_pop.append((nx, ny))
        pop = next_pop

    final_fits = [_fitness_2d(x, y) for x, y in pop]
    best_final = round(max(final_fits), 4)
    escaped_local = peak_discovered_gen is not None

    if mut >= 0.36:
        verdict = (
            f"Error Catastrophe (mutation={mut:.2f}): high stochastic drift scatters offspring off discovered peaks faster than selection can preserve them."
        )
    elif escaped_local:
        verdict = (
            f"Valley Crossed (global peak reached @ gen {peak_discovered_gen}): behavioral exploration uncovered stepping stones across the deceptive moat (max fitness {best_final:.2f})."
        )
    else:
        verdict = (
            f"Trapped in Local Basin (max fitness {best_final:.2f}): greedy selection climbed the nearby 0.62 peak and penalized crossing the low-fitness valley."
        )

    return {
        "search_mode": mode,
        "mutation_rate": round(mut, 3),
        "population_size": pop_n,
        "selection_pressure": round(pressure, 2),
        "generations": gens,
        "escaped_local_optimum": escaped_local,
        "peak_discovered_gen": peak_discovered_gen,
        "best_fitness": best_final,
        "final_diversity": history[-1]["diversity"] if history else 0.0,
        "verdict": verdict,
        "history": history,
        "final_agents": [
            {"x": round(x, 3), "y": round(y, 3), "fitness": round(f, 3)}
            for (x, y), f in zip(pop, final_fits)
        ],
    }
