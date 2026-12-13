"""Deterministic calculation helpers for Visual Algebra, Ratios & Logarithms."""

from __future__ import annotations

import math
from typing import Any


def solve_linear_system(m1: float, b1: float, m2: float, b2: float) -> dict[str, Any]:
    """Find intersection point and regime for two lines y = m1*x + b1 and y = m2*x + b2."""
    denom = float(m1) - float(m2)
    if abs(denom) < 1e-6:
        coincident = abs(float(b1) - float(b2)) < 1e-6
        return {
            "regime": "Coincident Infinite Solutions" if coincident else "Parallel Zero Solutions",
            "x": None,
            "y": None,
            "parallel": True,
            "coincident": coincident,
        }
    x = (float(b2) - float(b1)) / denom
    y = float(m1) * x + float(b1)
    return {
        "regime": "Unique Intersection",
        "x": round(x, 3),
        "y": round(y, 3),
        "parallel": False,
        "coincident": False,
    }


def analyze_exp_log(base: float, exponent: float) -> dict[str, Any]:
    """Compute exponential growth value and logarithmic inverse metrics."""
    b = max(1.1, min(10.0, float(base)))
    x = max(-6.0, min(10.0, float(exponent)))
    val = b**x
    doubling_steps = math.log(2.0, b)
    ph_analog = max(0.0, min(14.0, 7.0 - x))
    return {
        "base": round(b, 2),
        "exponent": round(x, 2),
        "value": round(val, 4),
        "log_check": round(math.log(val, b), 4),
        "doubling_period": round(doubling_steps, 3),
        "ph_scale_sample": round(ph_analog, 2),
    }


def analyze_quadratic(a: float, h: float, k: float) -> dict[str, Any]:
    """Inspect vertex-form parabola y = a*(x - h)^2 + k for roots and curvature."""
    aa = float(a) if abs(float(a)) >= 0.05 else 0.05
    hh = float(h)
    kk = float(k)
    # y = 0 => (x - h)^2 = -k / a
    rhs = -kk / aa
    if rhs > 1e-6:
        r = math.sqrt(rhs)
        roots = [round(hh - r, 3), round(hh + r, 3)]
        root_kind = "Two Real X-Intercepts"
    elif abs(rhs) <= 1e-6:
        roots = [round(hh, 3)]
        root_kind = "Double Tangent Root at Vertex"
    else:
        roots = []
        root_kind = "Zero Real Roots (Complex Conjugate Pair)"
    return {
        "a": round(aa, 2),
        "h": round(hh, 2),
        "k": round(kk, 2),
        "vertex": [round(hh, 2), round(kk, 2)],
        "y_intercept": round(aa * (hh * hh) + kk, 3),
        "opens": "Upward (Convex)" if aa > 0 else "Downward (Concave)",
        "root_kind": root_kind,
        "roots": roots,
    }
