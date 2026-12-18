"""Deterministic evaluators for PID physics, s-plane Root Locus, Kalman sensor fusion & 2-link Robotics/LQR."""

from __future__ import annotations

import cmath
import math
import random
from typing import Any


def evaluate_pid_response(
    mode: str = "hover",
    kp: float = 5.2,
    ki: float = 1.6,
    kd: float = 3.0,
    setpoint: float = 1.0,
    disturbance: float = 0.0,
    anti_windup: bool = True,
) -> dict[str, Any]:
    """Simulate a discrete-time hover thruster (with constant bias) or inverted pendulum under PID."""
    clean_mode = "pendulum" if mode == "pendulum" else "hover"
    kp_v = max(0.0, min(30.0, float(kp)))
    ki_v = max(0.0, min(12.0, float(ki)))
    kd_v = max(0.0, min(15.0, float(kd)))
    sp = max(-2.0, min(2.0, float(setpoint)))
    dist = max(-3.0, min(3.0, float(disturbance)))

    dt = 0.02
    steps = 250  # 5.0s horizon
    y = 0.0
    v = 0.0
    integral = 0.0
    u_limit = 8.0 if clean_mode == "pendulum" else 5.0
    gravity_bias = 0.0 if clean_mode == "pendulum" else 0.7

    trace: list[dict[str, float]] = []
    max_y = 0.0
    rise_time_s: float | None = None
    last_outside_settling = 0.0
    target = 0.0 if clean_mode == "pendulum" else sp
    if clean_mode == "pendulum":
        # Initial angular perturbation or disturbance test
        y = 0.32 if abs(sp) < 0.05 else max(-0.6, min(0.6, 0.35 * sp))
        target = 0.0

    for step in range(steps):
        t = step * dt
        err = target - y
        # Wind / impulse disturbance kick around t=1.6s
        kick = dist if 1.6 <= t <= 1.8 else 0.0

        p_term = kp_v * err
        d_term = -kd_v * v  # derivative on measurement avoids kick
        i_candidate = integral + err * dt
        i_term = ki_v * i_candidate
        u_raw = p_term + i_term + d_term

        u_sat = max(-u_limit, min(u_limit, u_raw))
        # Conditional integration anti-windup
        if anti_windup and (u_raw != u_sat) and ((u_raw > 0 and err > 0) or (u_raw < 0 and err < 0)):
            pass
        else:
            integral = i_candidate
            i_term = ki_v * integral

        if clean_mode == "pendulum":
            # Linearized inverted pendulum: y'' = +2.5 y - 0.35 y' + u + kick
            acc = 2.5 * y - 0.35 * v + u_sat + kick
        else:
            # Rocket/drone hover against gravity bias & air damping
            acc = u_sat - gravity_bias - 0.75 * v + kick

        v += acc * dt
        y += v * dt
        y = max(-6.0, min(6.0, y))

        if clean_mode == "hover":
            max_y = max(max_y, y)
            if rise_time_s is None and abs(target) > 0.1 and (y / target) >= 0.9:
                rise_time_s = round(t, 2)
        else:
            max_y = max(max_y, abs(y))

        tol = 0.04 if clean_mode == "pendulum" else max(0.03, 0.03 * abs(target))
        if abs(target - y) > tol:
            last_outside_settling = t

        if step % 2 == 0 or step == steps - 1:
            trace.append(
                {
                    "t": round(t, 2),
                    "y": round(y, 4),
                    "u": round(u_sat, 3),
                    "p_term": round(p_term, 3),
                    "i_term": round(i_term, 3),
                    "d_term": round(d_term, 3),
                }
            )

    final_err = abs(target - y)
    if clean_mode == "hover" and abs(target) > 1e-6:
        overshoot_pct = round(max(0.0, ((max_y - target) / abs(target)) * 100.0), 1)
    else:
        overshoot_pct = round(max_y * 100.0, 1)

    is_stable = final_err < 0.25 and max_y < 4.5
    if not is_stable:
        summary = f"Unstable / diverging {clean_mode} response (final error {final_err:.2f}). Raise damping Kd or Kp."
    elif clean_mode == "hover" and final_err >= 0.05 and ki_v < 0.05:
        summary = f"Steady-state gravity droop ({final_err:.2f}) because Ki = 0 cannot trim constant bias."
    elif overshoot_pct > 25.0 and not anti_windup:
        summary = f"Integral windup spiked overshoot to {overshoot_pct:.1f}% while thrusters hit ±{u_limit:.0f} limits."
    else:
        summary = f"Stable {clean_mode}: overshoot {overshoot_pct:.1f}%, steady error {final_err:.3f}, settles ~{last_outside_settling:.2f}s."

    return {
        "mode": clean_mode,
        "kp": round(kp_v, 3),
        "ki": round(ki_v, 3),
        "kd": round(kd_v, 3),
        "setpoint": round(sp, 3),
        "anti_windup": bool(anti_windup),
        "overshoot_pct": overshoot_pct,
        "rise_time_s": rise_time_s,
        "settling_time_s": round(last_outside_settling, 2),
        "steady_state_error": round(final_err, 4),
        "is_stable": is_stable,
        "peak_value": round(max_y, 4),
        "summary": summary,
        "trace": trace,
    }


def _solve_poly_roots(coeffs: list[float]) -> list[complex]:
    """Durand–Kerner polynomial root solver for real leading-normalized polynomials."""
    while len(coeffs) > 1 and abs(coeffs[0]) < 1e-12:
        coeffs = coeffs[1:]
    deg = len(coeffs) - 1
    if deg <= 0:
        return []
    if deg == 1:
        return [complex(-coeffs[1] / coeffs[0], 0.0)]
    norm = [c / coeffs[0] for c in coeffs]
    if deg == 2:
        b, c = norm[1], norm[2]
        disc = cmath.sqrt(b * b - 4.0 * c)
        return [(-b + disc) / 2.0, (-b - disc) / 2.0]

    # Durand–Kerner for degree >= 3
    radius = 1.0 + max(abs(c) for c in norm[1:])
    roots = [
        radius * cmath.exp(2j * math.pi * k / deg + 0.17j)
        for k in range(deg)
    ]
    for _ in range(90):
        max_step = 0.0
        for i in range(deg):
            z = roots[i]
            val = 1.0 + 0j
            for c in norm[1:]:
                val = val * z + c
            denom = 1.0 + 0j
            for j in range(deg):
                if i != j:
                    diff = z - roots[j]
                    denom *= diff if abs(diff) > 1e-12 else 1e-12 + 0j
            delta = val / denom
            roots[i] = z - delta
            max_step = max(max_step, abs(delta))
        if max_step < 1e-9:
            break
    roots.sort(key=lambda r: (r.real, abs(r.imag)))
    return roots


def _eval_plant_freq(plant_id: str, k: float, w: float, delay_s: float) -> complex:
    s = 1j * w
    if plant_id == "second_order_clean":
        g = k / ((s + 1.0) * (s + 3.0))
    elif plant_id == "lead_compensator":
        g = k * (s + 2.5) / (s * (s + 1.0) * (s + 8.0))
    elif plant_id == "time_delay_instability":
        g = k * 2.0 / (s * (s + 1.5))
    elif plant_id == "non_minimum_phase":
        g = k * (2.0 - s) / ((s + 1.0) * (s + 3.0))
    else:  # three_pole_breakaway
        g = k / (s * (s + 2.0) * (s + 4.0))
    if delay_s > 0.0:
        g *= cmath.exp(-1j * w * delay_s)
    return g


def evaluate_root_locus(
    plant_id: str = "three_pole_breakaway",
    gain_k: float = 10.0,
    delay_s: float = 0.0,
) -> dict[str, Any]:
    """Evaluate closed-loop s-plane poles, Gain/Phase/Delay margins for canonical control plants."""
    k = max(0.05, min(80.0, float(gain_k)))
    tau = max(0.0, min(1.5, float(delay_s)))

    open_zeros: list[float] = []
    if plant_id == "second_order_clean":
        open_poles = [-1.0, -3.0]
        coeffs = [1.0, 4.0, 3.0 + k]
    elif plant_id == "lead_compensator":
        open_poles = [0.0, -1.0, -8.0]
        open_zeros = [-2.5]
        # s(s+1)(s+8) + k(s+2.5) = s^3 + 9s^2 + (8+k)s + 2.5k
        coeffs = [1.0, 9.0, 8.0 + k, 2.5 * k]
    elif plant_id == "time_delay_instability":
        open_poles = [0.0, -1.5]
        if tau <= 1e-4:
            coeffs = [1.0, 1.5, 2.0 * k]
        else:
            # 1st-order Pade approximation: e^{-s*tau} ~ (2/tau - s) / (2/tau + s)
            a = 2.0 / tau
            # s(s+1.5)(s+a) + 2k(a - s) = s^3 + (1.5+a)s^2 + (1.5a - 2k)s + 2ka
            coeffs = [1.0, 1.5 + a, 1.5 * a - 2.0 * k, 2.0 * k * a]
    elif plant_id == "non_minimum_phase":
        open_poles = [-1.0, -3.0]
        open_zeros = [2.0]
        # (s+1)(s+3) + k(2 - s) = s^2 + (4 - k)s + (3 + 2k)
        coeffs = [1.0, 4.0 - k, 3.0 + 2.0 * k]
    else:
        plant_id = "three_pole_breakaway"
        open_poles = [0.0, -2.0, -4.0]
        coeffs = [1.0, 6.0, 8.0, k]

    roots = _solve_poly_roots(coeffs)

    # Frequency sweep to extract Gain Margin & Phase Margin cleanly
    ws = [0.04 * (1.032 ** i) for i in range(230)]  # ~0.04 to ~55 rad/s
    unwrapped_phases: list[float] = []
    mags: list[float] = []
    prev_ph: float | None = None
    for w in ws:
        val = _eval_plant_freq(plant_id, k, w, tau)
        mags.append(abs(val))
        raw_ph = math.degrees(cmath.phase(val))
        # Ensure continuous negative-going phase for causal open-loop integrators
        if prev_ph is None:
            while raw_ph > 0.0:
                raw_ph -= 360.0
        else:
            while raw_ph - prev_ph > 180.0:
                raw_ph -= 360.0
            while raw_ph - prev_ph < -180.0:
                raw_ph += 360.0
        unwrapped_phases.append(raw_ph)
        prev_ph = raw_ph

    pm_deg = 180.0
    w_gc = 0.0
    for i in range(1, len(ws)):
        if mags[i - 1] >= 1.0 and mags[i] <= 1.0:
            frac = (1.0 - mags[i - 1]) / (mags[i] - mags[i - 1] or -1e-9)
            w_gc = ws[i - 1] + frac * (ws[i] - ws[i - 1])
            ph_gc = unwrapped_phases[i - 1] + frac * (unwrapped_phases[i] - unwrapped_phases[i - 1])
            pm_deg = 180.0 + ph_gc
            break
    if w_gc == 0.0 and mags and mags[0] < 1.0:
        pm_deg = 95.0

    gm_db = 40.0
    for i in range(1, len(ws)):
        if unwrapped_phases[i - 1] >= -180.0 and unwrapped_phases[i] <= -180.0:
            frac = (-180.0 - unwrapped_phases[i - 1]) / (unwrapped_phases[i] - unwrapped_phases[i - 1] or -1e-9)
            mag_pc = mags[i - 1] + frac * (mags[i] - mags[i - 1])
            gm_db = 20.0 * math.log10(1.0 / max(1e-4, mag_pc))
            break

    delay_margin_s = (math.radians(pm_deg) / w_gc) if (w_gc > 1e-4 and pm_deg > 0.0) else (0.0 if pm_deg <= 0.0 else 9.9)
    roots_lhp = all(r.real < -1e-4 for r in roots)
    bibo_stable = roots_lhp and (pm_deg > 0.0 or w_gc == 0.0)

    max_real = max((r.real for r in roots), default=-1.0)
    if not bibo_stable:
        regime = "unstable_rhp"
        summary = f"UNSTABLE: pole Re(s)={max_real:+.2f}, Phase Margin {pm_deg:.1f}° — closed-loop grows unbounded!"
    elif pm_deg < 28.0:
        regime = "lightly_damped"
        summary = f"Marginal stability: Phase Margin {pm_deg:.1f}° (< 30°) causes resonant ringing."
    else:
        regime = "well_damped"
        summary = f"Stable LHP: GM {gm_db:.1f} dB, PM {pm_deg:.1f}°, delay margin {min(9.9, delay_margin_s):.2f}s."

    return {
        "plant_id": plant_id,
        "gain_k": round(k, 2),
        "delay_s": round(tau, 3),
        "bibo_stable": bibo_stable,
        "gain_margin_db": round(min(40.0, max(-30.0, gm_db)), 2),
        "phase_margin_deg": round(max(-120.0, min(140.0, pm_deg)), 1),
        "delay_margin_s": round(min(9.9, max(0.0, delay_margin_s)), 3),
        "regime": regime,
        "summary": summary,
        "open_poles": open_poles,
        "open_zeros": open_zeros,
        "poles": [
            {"re": round(r.real, 4), "im": round(r.imag, 4)}
            for r in roots
        ],
    }


def evaluate_kalman_fusion(
    q_noise: float = 0.14,
    r_noise: float = 1.4,
    gps_dropout: bool = False,
    steps: int = 40,
    seed: int = 7,
) -> dict[str, Any]:
    """Run a 1D (position, velocity) discrete Kalman Filter fusing noisy GPS + drifting IMU."""
    q_val = max(0.005, min(5.0, float(q_noise)))
    r_val = max(0.05, min(8.0, float(r_noise)))
    n_steps = max(20, min(80, int(steps)))
    rng = random.Random(int(seed))

    dt = 0.25
    # State vector x = [pos, vel]
    x_est = [0.0, 1.0]
    p00, p01, p10, p11 = 1.0, 0.0, 0.0, 0.5
    q00 = q_val * (dt ** 2)
    q11 = q_val * 0.45

    imu_pos = 0.0
    imu_bias = 0.22
    series: list[dict[str, float | None]] = []

    sq_err_gps = 0.0
    count_gps = 0
    sq_err_imu = 0.0
    sq_err_kf = 0.0
    final_gain = 0.5
    max_sigma = 0.0

    for k in range(n_steps):
        t = k * dt
        truth_pos = 1.4 * t + 1.8 * math.sin(0.55 * t)
        truth_vel = 1.4 + 1.8 * 0.55 * math.cos(0.55 * t)

        # Predict step: F = [[1, dt], [0, 1]]
        pred_pos = x_est[0] + dt * x_est[1]
        pred_vel = x_est[1]

        pp00 = p00 + dt * (p10 + p01) + dt * dt * p11 + q00
        pp01 = p01 + dt * p11
        pp10 = p10 + dt * p11
        pp11 = p11 + q11

        # IMU velocity integration with steady drift bias + process noise
        imu_vel = truth_vel + imu_bias + rng.gauss(0.0, 0.14)
        imu_pos += imu_vel * dt

        in_tunnel = bool(gps_dropout) and (14 <= k <= 27)
        gps_meas: float | None = None
        if not in_tunnel:
            gps_meas = truth_pos + rng.gauss(0.0, math.sqrt(r_val))
            # Update step: H = [1, 0]
            s_cov = pp00 + r_val
            k0 = pp00 / s_cov
            k1 = pp10 / s_cov
            innov = gps_meas - pred_pos

            x_est[0] = pred_pos + k0 * innov
            x_est[1] = pred_vel + k1 * innov

            p00 = (1.0 - k0) * pp00
            p01 = (1.0 - k0) * pp01
            p10 = pp10 - k1 * pp00
            p11 = max(1e-4, pp11 - k1 * pp01)
            final_gain = k0

            sq_err_gps += (gps_meas - truth_pos) ** 2
            count_gps += 1
        else:
            x_est[0] = pred_pos
            x_est[1] = pred_vel
            p00, p01, p10, p11 = pp00, pp01, pp10, pp11

        sigma = math.sqrt(max(1e-5, p00))
        max_sigma = max(max_sigma, sigma)
        sq_err_imu += (imu_pos - truth_pos) ** 2
        sq_err_kf += (x_est[0] - truth_pos) ** 2

        series.append(
            {
                "t": round(t, 2),
                "truth": round(truth_pos, 3),
                "gps": round(gps_meas, 3) if gps_meas is not None else None,
                "imu": round(imu_pos, 3),
                "est": round(x_est[0], 3),
                "sigma": round(sigma, 3),
            }
        )

    gps_rmse = math.sqrt(sq_err_gps / max(1, count_gps))
    imu_rmse = math.sqrt(sq_err_imu / n_steps)
    kf_rmse = math.sqrt(sq_err_kf / n_steps)
    ref_best = min(gps_rmse, imu_rmse)
    improvement_pct = ((ref_best - kf_rmse) / max(1e-4, ref_best)) * 100.0

    summary = (
        f"GPS blackout steps 14–27: 2σ corridor widened to ±{2*max_sigma:.2f}m before snapping back on re-lock."
        if gps_dropout
        else f"Kalman RMSE {kf_rmse:.3f}m vs GPS {gps_rmse:.3f}m & drifting IMU {imu_rmse:.3f}m (Gain K={final_gain:.2f})."
    )

    return {
        "q_noise": round(q_val, 3),
        "r_noise": round(r_val, 3),
        "gps_dropout": bool(gps_dropout),
        "gps_rmse": round(gps_rmse, 3),
        "imu_rmse": round(imu_rmse, 3),
        "kalman_rmse": round(kf_rmse, 3),
        "improvement_pct": round(improvement_pct, 1),
        "final_gain": round(final_gain, 3),
        "max_sigma": round(max_sigma, 3),
        "summary": summary,
        "series": series,
    }


def evaluate_robotics_lqr(
    target_x: float = 1.15,
    target_y: float = 0.85,
    l1: float = 1.0,
    l2: float = 0.85,
    elbow_up: bool = True,
    q_weight: float = 12.0,
    r_weight: float = 1.0,
) -> dict[str, Any]:
    """Solve planar 2-link IK, Jacobian manipulability & exact double-integrator CARE LQR gains."""
    tx = float(target_x)
    ty = float(target_y)
    link1 = max(0.3, min(2.0, float(l1)))
    link2 = max(0.25, min(2.0, float(l2)))
    qw = max(0.2, min(100.0, float(q_weight)))
    rw = max(0.1, min(20.0, float(r_weight)))

    r_dist = math.hypot(tx, ty)
    r_min = abs(link1 - link2) + 1e-4
    r_max = link1 + link2 - 1e-4
    reachable = (abs(link1 - link2) <= r_dist <= link1 + link2)

    cx, cy = tx, ty
    if not reachable and r_dist > 1e-6:
        clamped_r = max(r_min, min(r_max, r_dist))
        scale = clamped_r / r_dist
        cx, cy = tx * scale, ty * scale
    elif r_dist <= 1e-6:
        cx, cy = r_min, 0.0

    r_eff_sq = cx * cx + cy * cy
    cos_t2 = max(-1.0, min(1.0, (r_eff_sq - link1 * link1 - link2 * link2) / (2.0 * link1 * link2)))
    theta2 = math.acos(cos_t2)
    if elbow_up:
        theta2 = -theta2

    k_1 = link1 + link2 * math.cos(theta2)
    k_2 = link2 * math.sin(theta2)
    theta1 = math.atan2(cy, cx) - math.atan2(k_2, k_1)

    manipulability = abs(link1 * link2 * math.sin(theta2))
    near_singularity = manipulability < 0.24

    # Exact CARE LQR for double integrator x'' = u with Q = diag(qw, 0.15*qw), R = rw
    k1_lqr = math.sqrt(qw / rw)
    k2_lqr = math.sqrt(2.0 * k1_lqr + 0.15 * qw / rw)
    natural_freq = math.sqrt(k1_lqr)
    damping_ratio = k2_lqr / (2.0 * natural_freq)
    effort_score = round(k1_lqr, 2)

    if not reachable:
        summary = f"Out of annular workspace [{abs(link1-link2):.2f}, {link1+link2:.2f}]m — clamped safely onto reach boundary."
    elif near_singularity:
        summary = f"Singularity warning (μ={manipulability:.3f}): sin(θ₂) → 0 collapses radial Jacobian mobility!"
    else:
        summary = f"Clean {'elbow-up' if elbow_up else 'elbow-down'} IK (μ={manipulability:.2f}); LQR K=[{k1_lqr:.2f}, {k2_lqr:.2f}], ζ={damping_ratio:.2f}."

    return {
        "target_x": round(tx, 3),
        "target_y": round(ty, 3),
        "reachable": reachable,
        "theta1_deg": round(math.degrees(theta1), 1),
        "theta2_deg": round(math.degrees(theta2), 1),
        "manipulability": round(manipulability, 3),
        "near_singularity": near_singularity,
        "lqr_k": [round(k1_lqr, 3), round(k2_lqr, 3)],
        "damping_ratio": round(damping_ratio, 3),
        "natural_freq": round(natural_freq, 3),
        "effort_score": effort_score,
        "summary": summary,
    }
