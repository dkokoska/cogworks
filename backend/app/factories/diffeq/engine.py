"""Deterministic mathematical & dynamical engines for Differential Equations, Chaos & Complex Systems:
1. 2D Linear Phase Portraits, Eigenvalues & Trace-Determinant Classifier
2. Coupled Nonlinear ODEs: SIR Epidemics (R0 / Herd Immunity) & Lotka-Volterra Predator-Prey
3. Discrete Bifurcations & Continuous Chaos: Logistic Map Feigenbaum Tree + 3D Lorenz Attractor
"""

from __future__ import annotations

import math
from typing import Any


def analyze_phase_portrait(
    damping_c: float = 0.4,
    stiffness_k: float = 2.0,
    mass_m: float = 1.0,
    x0: float = 2.0,
    v0: float = 0.0,
    preset: str = "custom",
) -> dict[str, Any]:
    """Compute eigenvalues, trace-determinant classification, 9x9 vector field & RK4 trajectory."""
    m = max(0.25, min(4.0, float(mass_m)))
    c = float(damping_c)
    k = float(stiffness_k)
    init_x = float(x0)
    init_v = float(v0)

    if preset == "underdamped":
        m, c, k, init_x, init_v = 1.0, 0.4, 2.0, 2.0, 0.0
    elif preset == "critical":
        m, c, k, init_x, init_v = 1.0, 2.828, 2.0, 2.0, 0.8
    elif preset == "overdamped":
        m, c, k, init_x, init_v = 1.0, 4.0, 2.0, 2.0, 0.0
    elif preset == "center":
        m, c, k, init_x, init_v = 1.0, 0.0, 2.0, 2.0, 0.0
    elif preset == "saddle":
        m, c, k, init_x, init_v = 1.0, 0.2, -1.6, 1.5, -1.0
    elif preset == "spiral_source":
        m, c, k, init_x, init_v = 1.0, -0.45, 2.0, 0.45, 0.0

    c = max(-2.5, min(6.0, c))
    k = max(-4.0, min(6.0, k))
    init_x = max(-2.5, min(2.5, init_x))
    init_v = max(-2.5, min(2.5, init_v))

    # System: x' = v, v' = -(k/m)*x - (c/m)*v  => A = [[0, 1], [-k/m, -c/m]]
    tau = -c / m
    det = k / m
    disc = tau * tau - 4.0 * det

    if disc >= 0.0:
        sq = math.sqrt(disc)
        l1 = 0.5 * (tau + sq)
        l2 = 0.5 * (tau - sq)
        eig1_str = f"{l1:+.3f}"
        eig2_str = f"{l2:+.3f}"
    else:
        re = 0.5 * tau
        im = 0.5 * math.sqrt(-disc)
        eig1_str = f"{re:+.3f} + {im:.3f}i"
        eig2_str = f"{re:+.3f} - {im:.3f}i"

    if det < -1e-6:
        classification = "Saddle Point (Unstable)"
    elif abs(tau) < 0.03 and det > 0.0:
        classification = "Neutral Center (Closed Orbits)"
    elif tau < 0.0:
        if disc < -1e-4:
            classification = "Stable Spiral (Underdamped)"
        elif abs(disc) <= 0.06:
            classification = "Critically Damped Node"
        else:
            classification = "Stable Node (Overdamped)"
    else:
        if disc < -1e-4:
            classification = "Unstable Spiral Source"
        else:
            classification = "Unstable Node"

    # 9x9 normalized vector field grid for x, v in [-2.4..2.4]
    vector_field: list[dict[str, float]] = []
    coords = [-2.4, -1.8, -1.2, -0.6, 0.0, 0.6, 1.2, 1.8, 2.4]
    for gx in coords:
        for gv in coords:
            dx = gv
            dv = -(k / m) * gx - (c / m) * gv
            mag = math.hypot(dx, dv)
            if mag > 1e-6:
                nx = dx / mag
                nv = dv / mag
            else:
                nx, nv = 0.0, 0.0
            vector_field.append(
                {"x": gx, "v": gv, "dx": round(nx, 3), "dv": round(nv, 3), "mag": round(mag, 3)}
            )

    # RK4 integration dt=0.04 over 150 steps (6.0 seconds)
    dt = 0.04
    x, v = init_x, init_v
    trajectory: list[dict[str, float]] = []

    def _f(xx: float, vv: float) -> tuple[float, float]:
        return vv, -(k / m) * xx - (c / m) * vv

    for step in range(151):
        trajectory.append({"t": round(step * dt, 2), "x": round(x, 3), "v": round(v, 3)})
        k1x, k1v = _f(x, v)
        k2x, k2v = _f(x + 0.5 * dt * k1x, v + 0.5 * dt * k1v)
        k3x, k3v = _f(x + 0.5 * dt * k2x, v + 0.5 * dt * k2v)
        k4x, k4v = _f(x + dt * k3x, v + dt * k3v)
        x = max(-6.0, min(6.0, x + (dt / 6.0) * (k1x + 2.0 * k2x + 2.0 * k3x + k4x)))
        v = max(-6.0, min(6.0, v + (dt / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v)))

    intuition = (
        f"Trace τ = {tau:+.2f}, Determinant Δ = {det:+.2f}, Discriminant τ²−4Δ = {disc:+.2f}. "
        f"Eigenvalues λ = ({eig1_str}, {eig2_str}) -> {classification}."
    )

    return {
        "mass_m": round(m, 2),
        "damping_c": round(c, 3),
        "stiffness_k": round(k, 2),
        "trace": round(tau, 3),
        "det": round(det, 3),
        "discriminant": round(disc, 3),
        "eig1_str": eig1_str,
        "eig2_str": eig2_str,
        "classification": classification,
        "vector_field": vector_field,
        "trajectory": trajectory,
        "intuition": intuition,
    }


def analyze_coupled_dynamics(
    mode: str = "sir",
    beta: float = 0.45,
    gamma: float = 0.15,
    vaccination_pct: float = 0.0,
    initial_infected_pct: float = 1.0,
    alpha: float = 0.8,
    pred_beta: float = 0.35,
    delta: float = 0.18,
    pred_gamma: float = 0.45,
    prey0: float = 3.0,
    pred0: float = 1.5,
) -> dict[str, Any]:
    """Simulate either SIR Epidemic trajectories (with R0 & herd immunity) or Lotka-Volterra Predator-Prey."""
    clean_mode = "lotka" if mode == "lotka" else "sir"

    if clean_mode == "sir":
        b = max(0.05, min(1.5, float(beta)))
        g = max(0.04, min(0.8, float(gamma)))
        vax = max(0.0, min(95.0, float(vaccination_pct)))
        inf0_pct = max(0.2, min(20.0, float(initial_infected_pct)))

        r_val = vax / 100.0
        i_val = min(1.0 - r_val, inf0_pct / 100.0)
        s_val = max(0.0, 1.0 - r_val - i_val)

        r0 = b / g
        r_eff = r0 * s_val
        herd_immunity_pct = max(0.0, (1.0 - 1.0 / r0) * 100.0) if r0 > 1.0 else 0.0

        dt = 0.5
        steps = 240  # 120 days
        sir_series: list[dict[str, float]] = []
        peak_infected = i_val * 100.0
        peak_day = 0.0

        def _sir_derivs(ss: float, ii: float) -> tuple[float, float, float]:
            ds = -b * ss * ii
            di = b * ss * ii - g * ii
            dr = g * ii
            return ds, di, dr

        for idx in range(steps + 1):
            day = idx * dt
            if i_val * 100.0 > peak_infected:
                peak_infected = i_val * 100.0
                peak_day = day
            if idx % 4 == 0:
                sir_series.append(
                    {
                        "day": round(day, 1),
                        "s_pct": round(s_val * 100.0, 2),
                        "i_pct": round(i_val * 100.0, 2),
                        "r_pct": round(r_val * 100.0, 2),
                    }
                )
            k1 = _sir_derivs(s_val, i_val)
            k2 = _sir_derivs(s_val + 0.5 * dt * k1[0], i_val + 0.5 * dt * k1[1])
            k3 = _sir_derivs(s_val + 0.5 * dt * k2[0], i_val + 0.5 * dt * k2[1])
            k4 = _sir_derivs(s_val + dt * k3[0], i_val + dt * k3[1])

            s_val = max(0.0, min(1.0, s_val + (dt / 6.0) * (k1[0] + 2.0 * k2[0] + 2.0 * k3[0] + k4[0])))
            i_val = max(0.0, min(1.0, i_val + (dt / 6.0) * (k1[1] + 2.0 * k2[1] + 2.0 * k3[1] + k4[1])))
            r_val = max(0.0, min(1.0, 1.0 - s_val - i_val))

        final_attack_pct = max(0.0, (r_val * 100.0) - vax)
        if r_eff <= 1.0:
            epidemic_verdict = f"Contained Below Herd Threshold (R_eff = {r_eff:.2f} <= 1.0)"
        else:
            epidemic_verdict = f"Epidemic Wave Driven by R_eff = {r_eff:.2f} (Peak {peak_infected:.1f}% on Day {peak_day:.0f})"

        intuition = (
            f"Basic reproduction number R₀ = β/γ = {r0:.2f} -> Herd immunity requires {herd_immunity_pct:.1f}% immune. "
            f"With {vax:.0f}% vaccinated initially, R_eff = {r_eff:.2f}; {epidemic_verdict}."
        )
        return {
            "mode": "sir",
            "r0": round(r0, 2),
            "r_eff": round(r_eff, 2),
            "herd_immunity_pct": round(herd_immunity_pct, 1),
            "peak_infected_pct": round(peak_infected, 1),
            "peak_day": round(peak_day, 1),
            "final_attack_pct": round(final_attack_pct, 1),
            "epidemic_verdict": epidemic_verdict,
            "sir_series": sir_series,
            "intuition": intuition,
        }

    # Lotka-Volterra predator-prey RK4
    a = max(0.1, min(2.0, float(alpha)))
    pb = max(0.08, min(1.2, float(pred_beta)))
    d = max(0.05, min(1.0, float(delta)))
    pg = max(0.1, min(1.8, float(pred_gamma)))
    x = max(0.2, min(12.0, float(prey0)))
    y = max(0.2, min(12.0, float(pred0)))

    eq_prey = pg / d
    eq_pred = a / pb

    dt = 0.05
    steps = 720  # t = 0..36
    sample_every = 6
    lotka_series: list[dict[str, float]] = []

    def _lv(xx: float, yy: float) -> tuple[float, float]:
        return a * xx - pb * xx * yy, d * xx * yy - pg * yy

    for idx in range(steps + 1):
        if idx % sample_every == 0:
            lotka_series.append({"t": round(idx * dt, 2), "prey": round(x, 3), "pred": round(y, 3)})
        k1 = _lv(x, y)
        k2 = _lv(max(0.01, x + 0.5 * dt * k1[0]), max(0.01, y + 0.5 * dt * k1[1]))
        k3 = _lv(max(0.01, x + 0.5 * dt * k2[0]), max(0.01, y + 0.5 * dt * k2[1]))
        k4 = _lv(max(0.01, x + dt * k3[0]), max(0.01, y + dt * k3[1]))
        x = max(0.01, min(25.0, x + (dt / 6.0) * (k1[0] + 2.0 * k2[0] + 2.0 * k3[0] + k4[0])))
        y = max(0.01, min(25.0, y + (dt / 6.0) * (k1[1] + 2.0 * k2[1] + 2.0 * k3[1] + k4[1])))

    intuition = (
        f"Coexistence fixed point sits at Prey* = γ/δ = {eq_prey:.2f}, Predator* = α/β = {eq_pred:.2f}. "
        f"Prey blooms trigger lagged Predator surges cleanly around closed neutrally stable orbits!"
    )
    return {
        "mode": "lotka",
        "eq_prey": round(eq_prey, 2),
        "eq_pred": round(eq_pred, 2),
        "lotka_series": lotka_series,
        "intuition": intuition,
    }


def analyze_chaos_attractor(
    mode: str = "logistic",
    r: float = 3.75,
    x0: float = 0.4,
    eps: float = 1e-4,
    sigma: float = 10.0,
    rho: float = 28.0,
    beta: float = 2.667,
) -> dict[str, Any]:
    """Simulate either Logistic Map period-doubling chaos + bifurcation diagram OR 3D Lorenz butterfly divergence."""
    clean_mode = "lorenz" if mode == "lorenz" else "logistic"

    if clean_mode == "logistic":
        r_val = max(0.5, min(3.99, float(r)))
        xa = max(0.01, min(0.99, float(x0)))
        delta_eps = max(1e-7, min(0.05, float(eps)))
        xb = min(0.999, xa + delta_eps)

        orbit_series: list[dict[str, float]] = []
        a_cur, b_cur = xa, xb
        for n in range(55):
            orbit_series.append(
                {
                    "n": float(n),
                    "x_a": round(a_cur, 5),
                    "x_b": round(b_cur, 5),
                    "diff": round(abs(a_cur - b_cur), 5),
                }
            )
            a_cur = r_val * a_cur * (1.0 - a_cur)
            b_cur = r_val * b_cur * (1.0 - b_cur)

        # Lyapunov exponent after 120 transient iterations over 200 samples
        x_lyap = xa
        for _ in range(120):
            x_lyap = r_val * x_lyap * (1.0 - x_lyap)
        lyap_sum = 0.0
        for _ in range(200):
            deriv = abs(r_val * (1.0 - 2.0 * x_lyap))
            lyap_sum += math.log(max(1e-12, deriv))
            x_lyap = r_val * x_lyap * (1.0 - x_lyap)
        lyapunov = lyap_sum / 200.0

        # Regime classification
        if r_val <= 3.0:
            regime = "Single Stable Fixed Point"
        elif r_val <= 3.449:
            regime = "Period-2 Bifurcation Cycle"
        elif r_val <= 3.5699:
            regime = "Period-Doubling Cascade (Period 4/8+)"
        elif lyapunov > 0.01:
            regime = "Deterministic Chaos (Positive Lyapunov λ > 0)"
        else:
            regime = "Periodic Island Inside Chaotic Window"

        # Compact bifurcation scatter diagram (r in 2.4..3.98)
        bifurcation_points: list[dict[str, float]] = []
        for idx in range(70):
            r_scan = 2.4 + (1.58 * idx / 69.0)
            xs = 0.37
            for _ in range(120):
                xs = r_scan * xs * (1.0 - xs)
            seen: set[int] = set()
            for _ in range(24):
                xs = r_scan * xs * (1.0 - xs)
                bucket = int(round(xs * 250))
                if bucket not in seen:
                    seen.add(bucket)
                    bifurcation_points.append({"r": round(r_scan, 3), "x": round(xs, 3)})
                    if len(seen) >= 10:
                        break

        intuition = (
            f"At r = {r_val:.2f}, empirical Lyapunov λ = {lyapunov:+.3f} -> {regime}. "
            f"Two trajectories separated by only {delta_eps:.0e} {'diverge wildly within ~15 steps!' if lyapunov > 0.01 else 'lock cleanly onto the same orbit.'}"
        )
        return {
            "mode": "logistic",
            "r": round(r_val, 3),
            "lyapunov": round(lyapunov, 4),
            "regime": regime,
            "orbit_series": orbit_series,
            "bifurcation_points": bifurcation_points,
            "intuition": intuition,
        }

    # Lorenz 3D RK4 butterfly sensitivity
    sig = max(2.0, min(20.0, float(sigma)))
    rh = max(1.0, min(40.0, float(rho)))
    bet = max(0.5, min(6.0, float(beta)))
    d0 = max(1e-6, min(0.5, float(eps)))

    s1 = [1.0, 1.0, 1.0]
    s2 = [1.0 + d0, 1.0, 1.0]
    dt = 0.015
    steps = 1100  # t = 0..16.5
    sample_every = 5
    lorenz_trace: list[dict[str, float]] = []
    max_div = 0.0
    horizon_t: float | None = None

    def _lorenz(st: list[float]) -> tuple[float, float, float]:
        xx, yy, zz = st
        return (
            sig * (yy - xx),
            xx * (rh - zz) - yy,
            xx * yy - bet * zz,
        )

    def _rk4_step(st: list[float]) -> list[float]:
        k1 = _lorenz(st)
        k2 = _lorenz([st[i] + 0.5 * dt * k1[i] for i in range(3)])
        k3 = _lorenz([st[i] + 0.5 * dt * k2[i] for i in range(3)])
        k4 = _lorenz([st[i] + dt * k3[i] for i in range(3)])
        return [
            max(-85.0, min(85.0, st[i] + (dt / 6.0) * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i])))
            for i in range(3)
        ]

    for idx in range(steps + 1):
        t_cur = idx * dt
        dist = math.sqrt(sum((s1[i] - s2[i]) ** 2 for i in range(3)))
        if dist > max_div:
            max_div = dist
        if horizon_t is None and dist >= 1.0:
            horizon_t = round(t_cur, 2)
        if idx % sample_every == 0:
            lorenz_trace.append(
                {
                    "t": round(t_cur, 2),
                    "x1": round(s1[0], 2),
                    "z1": round(s1[2], 2),
                    "x2": round(s2[0], 2),
                    "z2": round(s2[2], 2),
                    "dist": round(dist, 3),
                }
            )
        s1 = _rk4_step(s1)
        s2 = _rk4_step(s2)

    if rh < 1.0:
        lorenz_regime = "Origin Stable Fixed Point"
    elif rh < 24.74:
        lorenz_regime = "Transient -> TwoConvective Spiral Fixed Points"
    else:
        lorenz_regime = "Chaotic Lorenz Butterfly Strange Attractor"

    intuition = (
        f"ρ = {rh:.1f} -> {lorenz_regime}. Initial separation Δx₀ = {d0:.1e} peaks at distance {max_div:.1f}"
        + (f" (crossing unit separation around t ≈ {horizon_t:.1f})." if horizon_t is not None else ".")
    )
    return {
        "mode": "lorenz",
        "rho": round(rh, 2),
        "sigma": round(sig, 2),
        "beta": round(bet, 3),
        "lorenz_regime": lorenz_regime,
        "max_divergence": round(max_div, 2),
        "horizon_t": horizon_t,
        "lorenz_trace": lorenz_trace,
        "intuition": intuition,
    }
