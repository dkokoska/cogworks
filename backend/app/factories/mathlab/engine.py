"""Safe SymPy 1D curve / derivative / root and 2D contour / gradient-field plotting engine."""

from __future__ import annotations

import math
from typing import Any

import sympy as sp

from app.core.math_solver import (
    _FUNC_DEF_RE,
    _has_unsupported_syntax,
    _preprocess_for_sympy,
    _safe_parse,
    analyze_formula,
)


def _safe_float(val: Any) -> float | None:
    if isinstance(val, bool) or not isinstance(val, (int, float)):
        return None
    f = float(val)
    if not math.isfinite(f) or abs(f) > 1e6:
        return None
    return round(f, 5)


def _extract_target_expr(raw: str) -> tuple[sp.Expr | None, list[sp.Symbol]]:
    sympy_text = _preprocess_for_sympy(raw)
    if _has_unsupported_syntax(sympy_text):
        return None, []

    var_order: list[str] = []
    if "=" in sympy_text:
        lhs_raw, rhs_raw = [p.strip() for p in sympy_text.split("=", 1)]
        if not lhs_raw or not rhs_raw:
            return None, []
        func_match = _FUNC_DEF_RE.match(lhs_raw)
        if func_match:
            var_order = [a.strip() for a in func_match.group(2).split(",")]
            expr = _safe_parse(rhs_raw)
        else:
            lhs_expr = _safe_parse(lhs_raw)
            rhs_expr = _safe_parse(rhs_raw)
            if lhs_expr.is_Symbol and len(rhs_expr.free_symbols) >= 1 and lhs_expr not in rhs_expr.free_symbols:
                expr = rhs_expr
            else:
                expr = sp.simplify(lhs_expr - rhs_expr)
    else:
        expr = _safe_parse(sympy_text)

    syms = sorted(
        expr.free_symbols,
        key=lambda s: (var_order.index(s.name) if s.name in var_order else 999, s.name),
    )
    return expr, syms


def plot_and_analyze_formula(
    formula: str,
    x_min: float = -6.0,
    x_max: float = 6.0,
    y_min: float = -6.0,
    y_max: float = 6.0,
    samples: int = 150,
    grid_size: int = 34,
) -> dict[str, Any]:
    """Analyze a formula symbolically and generate 1D or 2D plotting coordinates safely."""
    analysis = analyze_formula(formula)
    x_lo = max(-200.0, min(195.0, float(x_min)))
    x_hi = max(x_lo + 0.5, min(200.0, float(x_max)))
    y_lo = max(-200.0, min(195.0, float(y_min)))
    y_hi = max(y_lo + 0.5, min(200.0, float(y_max)))

    plot: dict[str, Any] = {
        "mode": "none",
        "var_x": None,
        "var_y": None,
        "x_min": round(x_lo, 3),
        "x_max": round(x_hi, 3),
        "y_min": round(y_lo, 3),
        "y_max": round(y_hi, 3),
        "points": [],
        "roots": [],
        "extrema": [],
        "grid_size": 0,
        "z_grid": [],
        "z_min": 0.0,
        "z_max": 0.0,
        "vectors": [],
    }

    if not analysis.get("parsed"):
        return {"analysis": analysis, "plot": plot}

    try:
        expr, syms = _extract_target_expr(formula)
    except Exception:
        return {"analysis": analysis, "plot": plot}

    if expr is None:
        return {"analysis": analysis, "plot": plot}

    if len(syms) == 1:
        vx = syms[0]
        n_pts = max(60, min(240, int(samples)))
        dx_expr = sp.diff(expr, vx)
        fn_y = sp.lambdify(vx, expr, modules=["math"])
        fn_dy = sp.lambdify(vx, dx_expr, modules=["math"])

        points: list[dict[str, Any]] = []
        step = (x_hi - x_lo) / (n_pts - 1)
        for i in range(n_pts):
            xv = x_lo + i * step
            yv = None
            dyv = None
            try:
                yv = _safe_float(fn_y(xv))
            except Exception:
                yv = None
            try:
                dyv = _safe_float(fn_dy(xv))
            except Exception:
                dyv = None
            points.append({"x": round(xv, 4), "y": yv, "dy": dyv})

        roots: list[dict[str, float]] = []
        extrema: list[dict[str, float]] = []
        if sp.count_ops(expr) <= 25:
            try:
                for r in sp.solve(expr, vx)[:6]:
                    rv = complex(sp.N(r))
                    if abs(rv.imag) < 1e-8 and x_lo <= rv.real <= x_hi:
                        roots.append({"x": round(rv.real, 4), "y": 0.0})
            except Exception:
                pass
            try:
                for ex in sp.solve(dx_expr, vx)[:6]:
                    ev = complex(sp.N(ex))
                    if abs(ev.imag) < 1e-8 and x_lo <= ev.real <= x_hi:
                        yv_ex = _safe_float(fn_y(ev.real))
                        if yv_ex is not None:
                            extrema.append({"x": round(ev.real, 4), "y": yv_ex})
            except Exception:
                pass

        plot.update(
            {
                "mode": "1d",
                "var_x": vx.name,
                "points": points,
                "roots": roots,
                "extrema": extrema,
            }
        )
    elif len(syms) == 2:
        vx, vy = syms[0], syms[1]
        g_size = max(16, min(42, int(grid_size)))
        gx_expr = sp.diff(expr, vx)
        gy_expr = sp.diff(expr, vy)
        fn_z = sp.lambdify((vx, vy), expr, modules=["math"])
        fn_gx = sp.lambdify((vx, vy), gx_expr, modules=["math"])
        fn_gy = sp.lambdify((vx, vy), gy_expr, modules=["math"])

        z_grid: list[list[float | None]] = []
        finite_zs: list[float] = []
        for r in range(g_size):
            yv = y_lo + (r / (g_size - 1)) * (y_hi - y_lo)
            row_vals: list[float | None] = []
            for c in range(g_size):
                xv = x_lo + (c / (g_size - 1)) * (x_hi - x_lo)
                try:
                    zv = _safe_float(fn_z(xv, yv))
                except Exception:
                    zv = None
                row_vals.append(zv)
                if zv is not None:
                    finite_zs.append(zv)
            z_grid.append(row_vals)

        z_min = min(finite_zs) if finite_zs else 0.0
        z_max = max(finite_zs) if finite_zs else 1.0
        if abs(z_max - z_min) < 1e-9:
            z_max = z_min + 1.0

        vectors: list[dict[str, float]] = []
        v_steps = 8
        for r in range(v_steps):
            yv = y_lo + ((r + 0.5) / v_steps) * (y_hi - y_lo)
            for c in range(v_steps):
                xv = x_lo + ((c + 0.5) / v_steps) * (x_hi - x_lo)
                try:
                    gx_v = _safe_float(fn_gx(xv, yv))
                    gy_v = _safe_float(fn_gy(xv, yv))
                except Exception:
                    gx_v, gy_v = None, None
                if gx_v is not None and gy_v is not None:
                    vectors.append({"x": round(xv, 3), "y": round(yv, 3), "gx": gx_v, "gy": gy_v})

        plot.update(
            {
                "mode": "2d",
                "var_x": vx.name,
                "var_y": vy.name,
                "grid_size": g_size,
                "z_grid": z_grid,
                "z_min": round(z_min, 4),
                "z_max": round(z_max, 4),
                "vectors": vectors,
            }
        )

    return {"analysis": analysis, "plot": plot}
