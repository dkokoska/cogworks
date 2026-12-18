"""Deterministic pure-Python Unit Circle/Waves, Law of Cosines Triangle, Conics & 3D Spatial Scaling engines (geometry)."""

from __future__ import annotations

import math
from typing import Any


def _clamp(val: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, float(val)))


def evaluate_unit_circle(
    angle_deg: float = 30.0,
    radius: float = 1.0,
    freq: float = 1.0,
) -> dict[str, Any]:
    ang = _clamp(angle_deg, 0.0, 360.0)
    r = _clamp(radius, 0.5, 3.0)
    f = _clamp(freq, 0.5, 3.0)
    rad = math.radians(ang)

    c_raw = math.cos(rad)
    s_raw = math.sin(rad)
    cos_v = round(c_raw, 4)
    sin_v = round(s_raw, 4)
    tan_v = None if abs(c_raw) < 1e-4 else round(math.tan(rad), 3)

    ang_mod = ang % 360.0
    if abs(ang_mod % 90.0) < 1e-6:
        quad = "Axis"
    elif ang_mod < 90.0:
        quad = "Q1"
    elif ang_mod < 180.0:
        quad = "Q2"
    elif ang_mod < 270.0:
        quad = "Q3"
    else:
        quad = "Q4"

    wave: list[dict[str, float]] = []
    for k in range(37):
        d = k * 10.0
        dr = math.radians(d)
        wave.append(
            {
                "deg": d,
                "sin_val": round(r * math.sin(f * dr), 3),
                "cos_val": round(r * math.cos(f * dr), 3),
            }
        )

    return {
        "angle_deg": round(ang, 1),
        "radius": round(r, 2),
        "freq": round(f, 2),
        "radians": round(rad, 4),
        "cos_val": cos_v,
        "sin_val": sin_v,
        "tan_val": tan_v,
        "x": round(r * c_raw, 3),
        "y": round(r * s_raw, 3),
        "quadrant": quad,
        "arc_length": round(r * rad, 3),
        "pythagorean_check": round(cos_v * cos_v + sin_v * sin_v, 4),
        "wave": wave,
        "summary": (
            f"Unit Circle (θ={ang:.1f}°, r={r:.2f}, freq={f:.1f}x): "
            f"cos={cos_v:.3f}, sin={sin_v:.3f} ({quad}), arc={round(r*rad,2)}."
        ),
    }


def evaluate_triangle(
    side_a: float = 3.0,
    side_b: float = 4.0,
    angle_c_deg: float = 90.0,
) -> dict[str, Any]:
    a = _clamp(side_a, 1.0, 12.0)
    b = _clamp(side_b, 1.0, 12.0)
    ang_c = _clamp(angle_c_deg, 10.0, 165.0)
    c_rad = math.radians(ang_c)

    c_sq = a * a + b * b - 2.0 * a * b * math.cos(c_rad)
    side_c = math.sqrt(max(1e-6, c_sq))
    cos_a = _clamp((b * b + side_c * side_c - a * a) / (2.0 * b * side_c), -1.0, 1.0)
    ang_a = math.degrees(math.acos(cos_a))
    ang_b = 180.0 - ang_a - ang_c

    area = round(0.5 * a * b * math.sin(c_rad), 2)
    perim = round(a + b + side_c, 2)
    pythag_delta = round(side_c * side_c - (a * a + b * b), 2)
    max_ang = max(ang_a, ang_b, ang_c)

    if abs(max_ang - 90.0) < 0.5:
        classification = "right"
    elif max_ang > 90.0:
        classification = "obtuse"
    else:
        classification = "acute"

    return {
        "side_a": round(a, 2),
        "side_b": round(b, 2),
        "angle_c_deg": round(ang_c, 1),
        "side_c": round(side_c, 3),
        "angle_a_deg": round(ang_a, 1),
        "angle_b_deg": round(ang_b, 1),
        "area": area,
        "perimeter": perim,
        "pythag_delta": pythag_delta,
        "classification": classification,
        "vertices": [
            {"x": 0.0, "y": 0.0},
            {"x": round(a, 3), "y": 0.0},
            {"x": round(b * math.cos(c_rad), 3), "y": round(b * math.sin(c_rad), 3)},
        ],
        "summary": (
            f"Triangle ({a:.1f}, {b:.1f}, ∠C={ang_c:.1f}°): c={round(side_c,2)}, "
            f"area={area}, class={classification} (Δpythag={pythag_delta})."
        ),
    }


def evaluate_conic(
    eccentricity: float = 0.65,
    semi_latus: float = 3.0,
) -> dict[str, Any]:
    e = _clamp(eccentricity, 0.0, 2.2)
    p = _clamp(semi_latus, 1.0, 6.0)

    if e < 0.03:
        ctype = "circle"
    elif e < 0.99:
        ctype = "ellipse"
    elif e <= 1.01:
        ctype = "parabola"
    else:
        ctype = "hyperbola"

    bound = e < 0.99
    peri = round(p / (1.0 + e), 2)
    apo = round(p / (1.0 - e), 2) if bound else None
    denom = abs(1.0 - e * e)
    semi_a = round(p / denom, 2) if denom > 0.02 else None
    semi_b = round(p / math.sqrt(denom), 2) if denom > 0.02 else None

    points: list[dict[str, float]] = []
    for k in range(48):
        th = (2.0 * math.pi * k) / 48.0
        d = 1.0 + e * math.cos(th)
        if d > 0.18:
            r = min(14.0, p / d)
            px = _clamp(r * math.cos(th), -12.0, 12.0)
            py = _clamp(r * math.sin(th), -12.0, 12.0)
            points.append({"x": round(px, 2), "y": round(py, 2)})

    return {
        "eccentricity": round(e, 2),
        "semi_latus": round(p, 2),
        "conic_type": ctype,
        "bound_orbit": bound,
        "periapsis": peri,
        "apoapsis": apo,
        "semi_major_a": semi_a,
        "semi_minor_b": semi_b,
        "points": points,
        "summary": (
            f"Conic (e={e:.2f}, p={p:.1f}): type={ctype}, "
            f"r_min={peri}, r_max={apo if apo is not None else '∞'}."
        ),
    }


def evaluate_spatial_3d(
    shape: str = "cube",
    scale_k: float = 2.0,
    yaw_deg: float = 35.0,
    pitch_deg: float = 22.0,
) -> dict[str, Any]:
    sh = shape if shape in ("cube", "sphere", "cone", "pyramid") else "cube"
    k = _clamp(scale_k, 0.5, 4.0)
    yaw = math.radians(_clamp(yaw_deg, -180.0, 180.0))
    pitch = math.radians(_clamp(pitch_deg, -80.0, 80.0))

    if sh == "sphere":
        sa = 4.0 * math.pi * k * k
        vol = (4.0 / 3.0) * math.pi * (k ** 3)
        verts = []
        edge_idx: list[tuple[int, int]] = []
        for lat_i in range(4):
            phi = (-0.5 + (lat_i + 1) / 5.0) * math.pi
            for lon_i in range(8):
                th = (2.0 * math.pi * lon_i) / 8.0
                verts.append((k * math.cos(phi) * math.cos(th), k * math.sin(phi), k * math.cos(phi) * math.sin(th)))
                cur = lat_i * 8 + lon_i
                nxt = lat_i * 8 + ((lon_i + 1) % 8)
                edge_idx.append((cur, nxt))
                if lat_i > 0:
                    edge_idx.append(((lat_i - 1) * 8 + lon_i, cur))
    elif sh == "cone":
        sa = math.pi * k * k * (1.0 + math.sqrt(5.0))
        vol = (2.0 / 3.0) * math.pi * (k ** 3)
        verts = [(k * math.cos(2 * math.pi * i / 8.0), -k, k * math.sin(2 * math.pi * i / 8.0)) for i in range(8)]
        verts.append((0.0, k, 0.0))
        edge_idx = [(i, (i + 1) % 8) for i in range(8)] + [(i, 8) for i in range(8)]
    elif sh == "pyramid":
        sa = (k * k) * (1.0 + 2.0 * math.sqrt(1.25))
        vol = (1.0 / 3.0) * (k ** 3)
        h = k * 0.65
        verts = [(-h, -h, -h), (h, -h, -h), (h, -h, h), (-h, -h, h), (0.0, h * 1.4, 0.0)]
        edge_idx = [(0, 1), (1, 2), (2, 3), (3, 0), (0, 4), (1, 4), (2, 4), (3, 4)]
    else:
        sa = 6.0 * (k * k)
        vol = k ** 3
        h = k * 0.55
        verts = [
            (-h, -h, -h), (h, -h, -h), (h, h, -h), (-h, h, -h),
            (-h, -h, h), (h, -h, h), (h, h, h), (-h, h, h),
        ]
        edge_idx = [(0, 1), (1, 2), (2, 3), (3, 0), (4, 5), (5, 6), (6, 7), (7, 4), (0, 4), (1, 5), (2, 6), (3, 7)]

    cy, sy = math.cos(yaw), math.sin(yaw)
    cp, sp = math.cos(pitch), math.sin(pitch)

    def _proj(pt: tuple[float, float, float]) -> tuple[float, float]:
        x0, y0, z0 = pt
        x1 = x0 * cy + z0 * sy
        z1 = -x0 * sy + z0 * cy
        y2 = y0 * cp - z1 * sp
        return (round(155.0 + x1 * 22.0, 1), round(98.0 - y2 * 22.0, 1))

    proj_pts = [_proj(v) for v in verts]
    edges = [
        {"x1": proj_pts[u][0], "y1": proj_pts[u][1], "x2": proj_pts[v][0], "y2": proj_pts[v][1]}
        for u, v in edge_idx
    ]

    return {
        "shape": sh,
        "scale_k": round(k, 2),
        "yaw_deg": round(math.degrees(yaw), 1),
        "pitch_deg": round(math.degrees(pitch), 1),
        "surface_area": round(sa, 2),
        "volume": round(vol, 2),
        "area_multiplier": round(k * k, 2),
        "volume_multiplier": round(k ** 3, 2),
        "sa_to_vol_ratio": round(sa / max(1e-6, vol), 3),
        "projected_edges": edges,
        "summary": (
            f"3D {sh.title()} (k={k:.2f}x): Area={sa:.1f} ({k*k:.2f}x), "
            f"Vol={vol:.1f} ({k**3:.2f}x), SA/V={round(sa/max(1e-6,vol),2)}."
        ),
    }
