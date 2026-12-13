"""Deterministic simulation helpers for Classical Physics & Thermodynamics."""

from __future__ import annotations

import math
from typing import Any


def simulate_projectile(
    speed_ms: float,
    angle_deg: float,
    gravity_ms2: float = 9.81,
    drag_coeff: float = 0.0,
) -> dict[str, Any]:
    """Simulate 2D projectile trajectory numerically (with optional quadratic air drag)."""
    v0 = max(1.0, min(120.0, float(speed_ms)))
    ang = max(5.0, min(88.0, float(angle_deg)))
    g = max(0.5, min(30.0, float(gravity_ms2)))
    k = max(0.0, min(0.08, float(drag_coeff)))

    rad = math.radians(ang)
    vx = v0 * math.cos(rad)
    vy = v0 * math.sin(rad)

    if k == 0.0:
        flight_time = (2.0 * vy) / g
        range_m = vx * flight_time
        max_height = (vy * vy) / (2.0 * g)
        impact_speed = math.hypot(vx, -vy)
        points = []
        steps = 24
        for i in range(steps + 1):
            t = (flight_time * i) / steps
            px = vx * t
            py = max(0.0, vy * t - 0.5 * g * t * t)
            points.append({"t": round(t, 3), "x": round(px, 3), "y": round(py, 3)})
        return {
            "speed_ms": round(v0, 2),
            "angle_deg": round(ang, 2),
            "gravity_ms2": round(g, 2),
            "drag_coeff": 0.0,
            "range_m": round(range_m, 2),
            "max_height_m": round(max_height, 2),
            "flight_time_s": round(flight_time, 2),
            "impact_speed_ms": round(impact_speed, 2),
            "points": points,
        }

    dt = 0.02
    x = 0.0
    y = 0.0
    t = 0.0
    max_height = 0.0
    points = [{"t": 0.0, "x": 0.0, "y": 0.0}]
    for _ in range(3000):
        spd = math.hypot(vx, vy)
        ax = -k * spd * vx
        ay = -g - k * spd * vy
        vx_next = vx + ax * dt
        vy_next = vy + ay * dt
        x_next = x + vx * dt
        y_next = y + vy * dt
        t_next = t + dt
        if y_next <= 0.0 and t > 0.0:
            frac = y / max(1e-9, y - y_next)
            x = x + (x_next - x) * frac
            t = t + dt * frac
            vx = vx + (vx_next - vx) * frac
            vy = vy + (vy_next - vy) * frac
            points.append({"t": round(t, 3), "x": round(x, 3), "y": 0.0})
            break
        x, y, t, vx, vy = x_next, y_next, t_next, vx_next, vy_next
        if y > max_height:
            max_height = y
        if len(points) < 60:
            points.append({"t": round(t, 3), "x": round(x, 3), "y": round(y, 3)})

    return {
        "speed_ms": round(v0, 2),
        "angle_deg": round(ang, 2),
        "gravity_ms2": round(g, 2),
        "drag_coeff": round(k, 4),
        "range_m": round(x, 2),
        "max_height_m": round(max_height, 2),
        "flight_time_s": round(t, 2),
        "impact_speed_ms": round(math.hypot(vx, vy), 2),
        "points": points,
    }


def analyze_wave_superposition(
    freq1_hz: float,
    freq2_hz: float,
    phase_deg: float = 0.0,
    harmonic_n: int = 1,
) -> dict[str, Any]:
    """Compute wave beat frequency, phase interference factor, and standing harmonic nodes."""
    f1 = max(0.2, min(20.0, float(freq1_hz)))
    f2 = max(0.2, min(20.0, float(freq2_hz)))
    phase = float(phase_deg) % 360.0
    n = max(1, min(8, int(harmonic_n)))

    beat_hz = round(abs(f1 - f2), 3)
    constructive_factor = round(abs(math.cos(math.radians(phase) / 2.0)), 3)
    if beat_hz < 0.05:
        if constructive_factor >= 0.85:
            regime = "Constructive Interference"
        elif constructive_factor <= 0.15:
            regime = "Destructive Cancellation"
        else:
            regime = "Partial Phase Shift"
    else:
        regime = f"Beat Envelope ({beat_hz:.2f} Hz)"

    return {
        "freq1_hz": round(f1, 2),
        "freq2_hz": round(f2, 2),
        "phase_deg": round(phase, 1),
        "beat_hz": beat_hz,
        "constructive_factor": constructive_factor,
        "regime": regime,
        "harmonic_n": n,
        "nodes_count": n + 1,
        "antinodes_count": n,
        "wavelength_ratio": round(2.0 / n, 3),
    }


def analyze_heat_conduction(
    k_w_mk: float,
    t_hot_c: float,
    t_cold_c: float,
    length_m: float = 0.25,
) -> dict[str, Any]:
    """Compute steady-state Fourier heat flux and Carnot thermodynamic efficiency bound."""
    k = max(0.01, min(1000.0, float(k_w_mk)))
    th = max(float(t_cold_c) + 1.0, min(1500.0, float(t_hot_c)))
    tc = max(-200.0, min(th - 1.0, float(t_cold_c)))
    L = max(0.01, min(5.0, float(length_m)))

    delta_t = th - tc
    flux_w_m2 = k * (delta_t / L)
    th_k = th + 273.15
    tc_k = tc + 273.15
    carnot_eff = max(0.0, 1.0 - (tc_k / th_k))

    if k >= 200.0:
        tier = "Rapid Metallic Conductor"
    elif k >= 20.0:
        tier = "Moderate Metal Conductor"
    else:
        tier = "Thermal Insulator"

    return {
        "k_w_mk": round(k, 2),
        "t_hot_c": round(th, 1),
        "t_cold_c": round(tc, 1),
        "delta_t_c": round(delta_t, 1),
        "length_m": round(L, 3),
        "heat_flux_w_m2": round(flux_w_m2, 1),
        "carnot_max_efficiency_pct": round(carnot_eff * 100.0, 2),
        "conductor_tier": tier,
    }


def analyze_mechanics_and_collisions(
    mode: str = "collision",
    m1_kg: float = 4.0,
    v1_ms: float = 6.0,
    m2_kg: float = 2.0,
    v2_ms: float = -3.0,
    restitution: float = 1.0,
    incline_deg: float = 28.0,
    mu_static: float = 0.45,
    mu_kinetic: float = 0.30,
    track_height_m: float = 24.0,
) -> dict[str, Any]:
    """Simulate 1D collisions (momentum/restitution), incline FBD friction, and energy-track conservation."""
    if mode == "incline":
        mass = max(0.5, min(200.0, float(m1_kg)))
        theta = max(2.0, min(85.0, float(incline_deg)))
        mu_s = max(0.0, min(1.2, float(mu_static)))
        mu_k = max(0.0, min(mu_s, float(mu_kinetic)))
        g = 9.81
        rad = math.radians(theta)
        weight_n = mass * g
        f_parallel = weight_n * math.sin(rad)
        normal_n = weight_n * math.cos(rad)
        f_static_max = mu_s * normal_n
        f_kinetic = mu_k * normal_n
        slips = f_parallel > f_static_max
        net_force = max(0.0, f_parallel - f_kinetic) if slips else 0.0
        accel = net_force / mass if slips else 0.0
        crit_angle = math.degrees(math.atan(mu_s)) if mu_s > 0 else 0.0
        return {
            "mode": "incline",
            "mass_kg": round(mass, 2),
            "incline_deg": round(theta, 1),
            "weight_n": round(weight_n, 2),
            "f_parallel_n": round(f_parallel, 2),
            "normal_n": round(normal_n, 2),
            "f_static_max_n": round(f_static_max, 2),
            "f_kinetic_n": round(f_kinetic, 2),
            "slips": slips,
            "net_force_n": round(net_force, 2),
            "accel_ms2": round(accel, 2),
            "critical_slip_deg": round(crit_angle, 1),
            "intuition": (
                f"Block SLIPS at {accel:.2f} m/s² because gravity down-slope ({f_parallel:.1f} N) exceeds max static friction ({f_static_max:.1f} N)."
                if slips
                else f"Block HOLDS STILL (0 m/s²): static friction matches down-slope gravity ({f_parallel:.1f} N <= max {f_static_max:.1f} N)."
            ),
        }

    if mode == "coaster":
        h0 = max(5.0, min(80.0, float(track_height_m)))
        mass = max(10.0, min(1000.0, float(m1_kg)))
        g = 9.81
        total_e = mass * g * h0
        profile_fracs = [1.0, 0.72, 0.35, 0.05, 0.32, 0.62, 0.50, 0.15, 0.42, 0.20, 0.0, 0.25]
        points = []
        for idx, frac in enumerate(profile_fracs):
            h = round(h0 * frac, 2)
            pe = round(mass * g * h, 1)
            ke = round(max(0.0, total_e - pe), 1)
            v = round(math.sqrt(max(0.0, 2.0 * g * (h0 - h))), 2)
            points.append({"idx": idx, "x_pct": round((idx / (len(profile_fracs) - 1)) * 100.0, 1), "height_m": h, "speed_ms": v, "pe_j": pe, "ke_j": ke})
        return {
            "mode": "coaster",
            "mass_kg": round(mass, 1),
            "start_height_m": round(h0, 1),
            "total_energy_j": round(total_e, 1),
            "max_speed_ms": round(math.sqrt(2.0 * g * h0), 2),
            "points": points,
            "intuition": f"Path shape cancels out cleanly: at h=0, total mgh ({total_e:.0f} J) flips into max speed {math.sqrt(2.0 * g * h0):.1f} m/s regardless of track curves.",
        }

    # Default: collision
    m1 = max(0.5, min(100.0, float(m1_kg)))
    m2 = max(0.5, min(100.0, float(m2_kg)))
    u1 = max(-25.0, min(25.0, float(v1_ms)))
    u2 = max(-25.0, min(25.0, float(v2_ms)))
    e = max(0.0, min(1.0, float(restitution)))

    p_init = m1 * u1 + m2 * u2
    v1_final = (m1 * u1 + m2 * u2 + m2 * e * (u2 - u1)) / (m1 + m2)
    v2_final = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / (m1 + m2)
    ke_init = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2
    ke_final = 0.5 * m1 * v1_final * v1_final + 0.5 * m2 * v2_final * v2_final
    ke_lost = max(0.0, ke_init - ke_final)
    loss_pct = (ke_lost / ke_init * 100.0) if ke_init > 1e-6 else 0.0
    impulse_j = abs(m1 * (v1_final - u1))

    return {
        "mode": "collision",
        "m1_kg": round(m1, 2),
        "m2_kg": round(m2, 2),
        "v1_initial": round(u1, 2),
        "v2_initial": round(u2, 2),
        "restitution": round(e, 2),
        "p_initial": round(p_init, 2),
        "p_final": round(m1 * v1_final + m2 * v2_final, 2),
        "v1_final": round(v1_final, 2),
        "v2_final": round(v2_final, 2),
        "ke_initial_j": round(ke_init, 1),
        "ke_final_j": round(ke_final, 1),
        "ke_lost_pct": round(loss_pct, 1),
        "impulse_ns": round(impulse_j, 2),
        "regime": "Elastic Bounce" if e >= 0.95 else ("Perfectly Inelastic (Stuck Together)" if e <= 0.05 else "Partial Inelastic"),
        "intuition": f"Linear momentum holds identically ({p_init:.1f} kg·m/s before & after), while {loss_pct:.1f}% kinetic energy converted into heat/sound at restitution e={e:.2f}.",
    }


def analyze_physics_em_basics(
    voltage_v: float = 12.0,
    r1_ohm: float = 4.0,
    r2_ohm: float = 8.0,
    circuit_mode: str = "series",
    b_tesla: float = 0.8,
    coil_speed_rpm: float = 1200.0,
) -> dict[str, Any]:
    """Compute Ohm/Kirchhoff series vs parallel circuits and spinning-coil Faraday peak EMF."""
    v = max(1.0, min(240.0, float(voltage_v)))
    r1 = max(1.0, min(100.0, float(r1_ohm)))
    r2 = max(1.0, min(100.0, float(r2_ohm)))
    b = max(0.05, min(5.0, float(b_tesla)))
    rpm = max(0.0, min(6000.0, float(coil_speed_rpm)))

    if circuit_mode == "parallel":
        r_eq = (r1 * r2) / (r1 + r2)
        i_total = v / r_eq
        i1 = v / r1
        i2 = v / r2
    else:
        r_eq = r1 + r2
        i_total = v / r_eq
        i1 = i_total
        i2 = i_total

    power_w = v * i_total
    # 50-turn coil of area 0.01 m^2
    omega = (rpm * 2.0 * math.pi) / 60.0
    peak_emf_v = 50.0 * b * 0.01 * omega

    return {
        "voltage_v": round(v, 1),
        "r1_ohm": round(r1, 1),
        "r2_ohm": round(r2, 1),
        "circuit_mode": "parallel" if circuit_mode == "parallel" else "series",
        "r_eq_ohm": round(r_eq, 2),
        "i_total_a": round(i_total, 2),
        "i1_a": round(i1, 2),
        "i2_a": round(i2, 2),
        "power_w": round(power_w, 1),
        "b_tesla": round(b, 2),
        "coil_speed_rpm": round(rpm, 0),
        "peak_emf_v": round(peak_emf_v, 2),
        "intuition": (
            f"Parallel branches share full {v:.0f} V drop cleanly, cutting R_eq to {r_eq:.2f} Ω ({i_total:.2f} A total). "
            f"Spinning the magnet at {rpm:.0f} RPM sweeps flux continuously to induce {peak_emf_v:.1f} V peak AC!"
            if circuit_mode == "parallel"
            else f"Series resistors stack resistance to {r_eq:.1f} Ω so identical {i_total:.2f} A flows through both. Spin >0 RPM to generate {peak_emf_v:.1f} V!"
        ),
    }
