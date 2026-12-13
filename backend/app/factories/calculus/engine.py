"""Deterministic simulation helpers for Visual Calculus & Change."""

from __future__ import annotations

import math
from typing import Any


def _eval_fn(fn_id: str, x: float) -> tuple[float, float]:
    if fn_id == "sine":
        return 2.0 * math.sin(x), 2.0 * math.cos(x)
    if fn_id == "cubic":
        return 0.25 * x * x * x - 1.5 * x, 0.75 * x * x - 1.5
    # Default smooth quadratic bowl
    return 0.5 * x * x - 1.0, x


def analyze_derivative(fn_id: str = "quadratic", x: float = 1.5, dx: float = 0.5) -> dict[str, Any]:
    """Compare secant chord slope (f(x+dx)-f(x))/dx against exact tangent derivative f'(x)."""
    h = max(0.001, min(3.0, float(dx)))
    fx, exact_df = _eval_fn(fn_id, float(x))
    fx_h, _ = _eval_fn(fn_id, float(x) + h)
    secant_slope = (fx_h - fx) / h
    return {
        "fn_id": fn_id,
        "x": round(float(x), 3),
        "dx": round(h, 4),
        "fx": round(fx, 4),
        "secant_slope": round(secant_slope, 4),
        "exact_derivative": round(exact_df, 4),
        "error": round(abs(secant_slope - exact_df), 4),
    }


def compute_riemann_sum(fn_id: str = "quadratic", a: float = 0.0, b: float = 3.0, n: int = 10) -> dict[str, Any]:
    """Compute midpoint Riemann rectangle approximation against continuous integral."""
    aa = float(a)
    bb = max(aa + 0.1, float(b))
    steps = max(2, min(200, int(n)))
    width = (bb - aa) / steps
    approx = 0.0
    for i in range(steps):
        mid = aa + (i + 0.5) * width
        val, _ = _eval_fn(fn_id, mid)
        approx += val * width

    if fn_id == "sine":
        exact = (-2.0 * math.cos(bb)) - (-2.0 * math.cos(aa))
    elif fn_id == "cubic":
        def antideriv_c(t: float) -> float:
            return (0.25 / 4.0) * t**4 - 0.75 * t**2
        exact = antideriv_c(bb) - antideriv_c(aa)
    else:
        def antideriv_q(t: float) -> float:
            return (0.5 / 3.0) * t**3 - t
        exact = antideriv_q(bb) - antideriv_q(aa)

    return {
        "fn_id": fn_id,
        "a": round(aa, 2),
        "b": round(bb, 2),
        "n": steps,
        "riemann_area": round(approx, 4),
        "exact_integral": round(exact, 4),
        "abs_error": round(abs(approx - exact), 4),
    }


def compute_gradient_2d(surface: str = "bowl", x: float = 1.5, y: float = 1.0) -> dict[str, Any]:
    """Return surface height f(x, y) and uphill gradient vector (df/dx, df/dy)."""
    xv = float(x)
    yv = float(y)
    if surface == "saddle":
        val = 0.5 * (xv * xv - yv * yv)
        gx, gy = xv, -yv
    else:
        val = 0.5 * (xv * xv + 2.0 * yv * yv)
        gx, gy = xv, 2.0 * yv
    mag = math.hypot(gx, gy)
    return {
        "surface": surface,
        "x": round(xv, 3),
        "y": round(yv, 3),
        "value": round(val, 4),
        "grad_x": round(gx, 4),
        "grad_y": round(gy, 4),
        "grad_norm": round(mag, 4),
    }
