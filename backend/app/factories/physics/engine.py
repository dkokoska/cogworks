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
