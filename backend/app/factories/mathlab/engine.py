"""Safe SymPy 1D curve / derivative / root and 2D contour / gradient-field plotting engine."""

from __future__ import annotations

import math
from typing import Any

import sympy as sp

from app.core.math_solver import (
    _FUNC_DEF_RE,
    _format_expr,
    _has_unsupported_syntax,
    _parse_calculus_op,
    _pick_calculus_var,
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


def _extract_target_expr(raw: str) -> tuple[sp.Expr | None, list[sp.Symbol], list[str], str]:
    trimmed = raw.strip()
    calc_op, calc_inner, calc_var_name = _parse_calculus_op(trimmed)
    if calc_op in ("diff", "integrate"):
        inner_sympy = _preprocess_for_sympy(calc_inner)
        if _has_unsupported_syntax(inner_sympy):
            return None, [], [], trimmed
        inner_expr = _safe_parse(inner_sympy)
        target_var = _pick_calculus_var(inner_expr, calc_var_name)
        if calc_op == "diff":
            expr = sp.simplify(sp.diff(inner_expr, target_var))
            label = f"d/d{target_var.name}({_format_expr(inner_expr)})"
        else:
            expr = sp.simplify(sp.integrate(inner_expr, target_var))
            if expr.has(sp.Integral, sp.Piecewise, sp.meijerg, sp.hyper):
                return None, [], [], trimmed
            label = f"∫({_format_expr(inner_expr)}) d{target_var.name}"
        syms = sorted(
            expr.free_symbols | {target_var},
            key=lambda s: (0 if s == target_var else 1, s.name),
        )
        return expr, syms, [target_var.name], label

    sympy_text = _preprocess_for_sympy(trimmed)
    if _has_unsupported_syntax(sympy_text):
        return None, [], [], trimmed

    var_order: list[str] = []
    label = trimmed
    if "=" in sympy_text:
        lhs_raw, rhs_raw = [p.strip() for p in sympy_text.split("=", 1)]
        if not lhs_raw or not rhs_raw:
            return None, [], [], trimmed
        func_match = _FUNC_DEF_RE.match(lhs_raw)
        if func_match:
            var_order = [a.strip() for a in func_match.group(2).split(",")]
            label = lhs_raw.strip()
            expr = _safe_parse(rhs_raw)
        else:
            lhs_expr = _safe_parse(lhs_raw)
            rhs_expr = _safe_parse(rhs_raw)
            if lhs_expr.is_Symbol and len(rhs_expr.free_symbols) >= 1 and lhs_expr not in rhs_expr.free_symbols:
                expr = rhs_expr
                label = lhs_raw
            else:
                expr = sp.simplify(lhs_expr - rhs_expr)
    else:
        expr = _safe_parse(sympy_text)

    syms = sorted(
        expr.free_symbols,
        key=lambda s: (var_order.index(s.name) if s.name in var_order else 999, s.name),
    )
    return expr, syms, var_order, label


def _split_axes_and_params(
    syms: list[sp.Symbol],
    var_order: list[str],
    params: dict[str, float] | None,
) -> tuple[list[sp.Symbol], list[sp.Symbol]]:
    """Partition free symbols into plotted coordinate axes (1 or 2) and slider parameters."""
    sym_by_name = {s.name: s for s in syms}
    if var_order:
        axes: list[sp.Symbol] = []
        for vn in var_order[:2]:
            axes.append(sym_by_name.get(vn, sp.Symbol(vn)))
        axis_names = {a.name for a in axes}
        param_syms = [s for s in syms if s.name not in axis_names]
        return axes, param_syms

    if len(syms) == 0:
        return [], []
    if len(syms) == 1:
        return [syms[0]], []

    explicit_params = set(params.keys()) if params else set()
    if "x" in sym_by_name and "y" in sym_by_name and "x" not in explicit_params and "y" not in explicit_params:
        axes = [sym_by_name["x"], sym_by_name["y"]]
        param_syms = [s for s in syms if s.name not in {"x", "y"}]
        return axes, param_syms

    for preferred in ("x", "t", "theta"):
        if preferred in sym_by_name and preferred not in explicit_params:
            axis = sym_by_name[preferred]
            return [axis], [s for s in syms if s.name != preferred]

    if len(syms) == 2 and not any(s.name in explicit_params for s in syms):
        return syms[:2], []

    unflagged = [s for s in syms if s.name not in explicit_params]
    primary_axis = unflagged[0] if unflagged else syms[0]
    return [primary_axis], [s for s in syms if s.name != primary_axis.name]


def _param_slider_meta(name: str, val: float) -> dict[str, Any]:
    span = max(5.0, math.ceil(abs(val) * 1.5))
    return {
        "name": name,
        "value": round(val, 4),
        "min": round(-span, 2),
        "max": round(span, 2),
        "step": 0.1,
    }


def _find_1d_intersections(
    primary_expr: sp.Expr,
    extra_expr: sp.Expr,
    vx: sp.Symbol,
    x_lo: float,
    x_hi: float,
    pts_primary: list[dict[str, Any]],
    pts_extra: list[dict[str, Any]],
    fn_primary: Any,
    label: str,
) -> list[dict[str, Any]]:
    found: list[dict[str, Any]] = []

    def _add(ix: float, iy: float) -> None:
        if not (math.isfinite(ix) and math.isfinite(iy)):
            return
        if ix < x_lo - 1e-6 or ix > x_hi + 1e-6 or abs(iy) > 1e5:
            return
        if any(abs(existing["x"] - ix) < 1e-2 for existing in found):
            return
        found.append({"x": round(ix, 4), "y": round(iy, 4), "label": label})

    diff_expr = sp.simplify(primary_expr - extra_expr)
    if diff_expr == 0:
        return found

    if sp.count_ops(diff_expr) <= 25:
        try:
            for sol in sp.solve(diff_expr, vx)[:6]:
                cv = complex(sp.N(sol))
                if abs(cv.imag) < 1e-7 and x_lo <= cv.real <= x_hi:
                    yv = _safe_float(fn_primary(cv.real))
                    if yv is not None:
                        _add(cv.real, yv)
        except Exception:
            pass

    for idx in range(len(pts_primary) - 1):
        p1, p2 = pts_primary[idx], pts_primary[idx + 1]
        e1, e2 = pts_extra[idx], pts_extra[idx + 1]
        if p1["y"] is None or p2["y"] is None or e1["y"] is None or e2["y"] is None:
            continue
        d1 = p1["y"] - e1["y"]
        d2 = p2["y"] - e2["y"]
        if abs(d1) < 1e-4:
            _add(p1["x"], p1["y"])
        elif (d1 < 0 < d2) or (d1 > 0 > d2):
            denom = d1 - d2
            if abs(denom) > 1e-12:
                frac = d1 / denom
                ix = p1["x"] + frac * (p2["x"] - p1["x"])
                iy = _safe_float(fn_primary(ix))
                if iy is None:
                    iy = p1["y"] + frac * (p2["y"] - p1["y"])
                _add(ix, iy)
    return found[:6]


def plot_and_analyze_formula(
    formula: str,
    x_min: float = -6.0,
    x_max: float = 6.0,
    y_min: float = -6.0,
    y_max: float = 6.0,
    samples: int = 150,
    grid_size: int = 34,
    params: dict[str, float] | None = None,
    extra_formulas: list[str] | None = None,
) -> dict[str, Any]:
    """Analyze a formula symbolically and generate 1D/2D plots, sliders, and multi-curve intersections."""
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
        "parameters": [],
        "extra_series": [],
        "intersections": [],
    }

    if not analysis.get("parsed"):
        return {"analysis": analysis, "plot": plot}

    try:
        expr, syms, var_order, _ = _extract_target_expr(formula)
    except Exception:
        return {"analysis": analysis, "plot": plot}

    if expr is None:
        return {"analysis": analysis, "plot": plot}

    axis_syms, param_syms = _split_axes_and_params(syms, var_order, params)
    resolved_params: dict[str, float] = {}
    param_meta: list[dict[str, Any]] = []
    for ps in param_syms[:6]:
        raw_val = (params or {}).get(ps.name, 1.0)
        val = max(-1000.0, min(1000.0, float(raw_val)))
        resolved_params[ps.name] = val
        param_meta.append(_param_slider_meta(ps.name, val))

    subs_expr = expr.subs({sp.Symbol(k): sp.Float(v) for k, v in resolved_params.items()}) if resolved_params else expr

    if len(axis_syms) == 1:
        vx = axis_syms[0]
        n_pts = max(60, min(240, int(samples)))
        dx_expr = sp.diff(subs_expr, vx)
        fn_y = sp.lambdify(vx, subs_expr, modules=["math"])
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
        if sp.count_ops(subs_expr) <= 25:
            try:
                for r in sp.solve(subs_expr, vx)[:6]:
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

        extra_series: list[dict[str, Any]] = []
        intersections: list[dict[str, Any]] = []
        for idx, raw_ef in enumerate((extra_formulas or [])[:4]):
            ef = (raw_ef or "").strip()
            if not ef:
                continue
            sid = f"extra_{idx + 1}"
            try:
                ex_expr, ex_syms, ex_order, ex_label = _extract_target_expr(ef)
                if ex_expr is None:
                    extra_series.append({"id": sid, "formula": ef, "label": ef, "points": [], "error": "Could not parse expression"})
                    continue
                ex_axes, ex_params = _split_axes_and_params(ex_syms, ex_order, params)
                if len(ex_axes) > 1:
                    extra_series.append({"id": sid, "formula": ef, "label": ex_label, "points": [], "error": "Comparison curves must depend on 1 variable"})
                    continue
                if ex_axes and ex_axes[0].name != vx.name:
                    ex_expr = ex_expr.subs(ex_axes[0], vx)
                for ps in ex_params:
                    if ps.name != vx.name and ps.name not in resolved_params:
                        val = max(-1000.0, min(1000.0, float((params or {}).get(ps.name, 1.0))))
                        resolved_params[ps.name] = val
                        if len(param_meta) < 6:
                            param_meta.append(_param_slider_meta(ps.name, val))
                ex_sub = ex_expr.subs({sp.Symbol(k): sp.Float(v) for k, v in resolved_params.items()}) if resolved_params else ex_expr
                fn_ex = sp.lambdify(vx, ex_sub, modules=["math"])
                ex_pts: list[dict[str, Any]] = []
                for p in points:
                    try:
                        ey = _safe_float(fn_ex(p["x"]))
                    except Exception:
                        ey = None
                    ex_pts.append({"x": p["x"], "y": ey})
                extra_series.append(
                    {
                        "id": sid,
                        "formula": ef,
                        "label": ex_label,
                        "points": ex_pts,
                        "error": None,
                    }
                )
                intersections.extend(
                    _find_1d_intersections(
                        subs_expr,
                        ex_sub,
                        vx,
                        x_lo,
                        x_hi,
                        points,
                        ex_pts,
                        fn_y,
                        ex_label,
                    )
                )
            except Exception:
                extra_series.append({"id": sid, "formula": ef, "label": ef, "points": [], "error": "Could not evaluate comparison curve"})

        plot.update(
            {
                "mode": "1d",
                "var_x": vx.name,
                "points": points,
                "roots": roots,
                "extrema": extrema,
                "parameters": param_meta,
                "extra_series": extra_series,
                "intersections": intersections[:12],
            }
        )
    elif len(axis_syms) == 2:
        vx, vy = axis_syms[0], axis_syms[1]
        g_size = max(16, min(42, int(grid_size)))
        gx_expr = sp.diff(subs_expr, vx)
        gy_expr = sp.diff(subs_expr, vy)
        fn_z = sp.lambdify((vx, vy), subs_expr, modules=["math"])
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
                "parameters": param_meta,
            }
        )

    return {"analysis": analysis, "plot": plot}
