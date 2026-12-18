"""Deterministic pure-Python Perceptual Color/WCAG, Typography Grid, Gestalt & Camera Optics engines (design)."""

from __future__ import annotations

import math
from typing import Any


def _clamp(val: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, float(val)))


def _round_half_up(val: float) -> int:
    return int(math.floor(val + 0.5))


def _srgb_to_linear(u: float) -> float:
    u = _clamp(u, 0.0, 1.0)
    return u / 12.92 if u <= 0.04045 else ((u + 0.055) / 1.055) ** 2.4


def _linear_to_srgb(u: float) -> float:
    u = _clamp(u, 0.0, 1.0)
    return 12.92 * u if u <= 0.0031308 else 1.055 * (u ** (1.0 / 2.4)) - 0.055


def _rgb_to_hex(r: float, g: float, b: float) -> str:
    ri = max(0, min(255, int(math.floor(_clamp(r, 0.0, 1.0) * 255.0 + 0.5))))
    gi = max(0, min(255, int(math.floor(_clamp(g, 0.0, 1.0) * 255.0 + 0.5))))
    bi = max(0, min(255, int(math.floor(_clamp(b, 0.0, 1.0) * 255.0 + 0.5))))
    return f"#{ri:02x}{gi:02x}{bi:02x}"


def _hsl_to_srgb(hue_deg: float, sat: float, lit: float) -> tuple[float, float, float]:
    h = hue_deg % 360.0
    c = (1.0 - abs(2.0 * lit - 1.0)) * sat
    x = c * (1.0 - abs(((h / 60.0) % 2.0) - 1.0))
    m = lit - c / 2.0
    if h < 60.0:
        rp, gp, bp = c, x, 0.0
    elif h < 120.0:
        rp, gp, bp = x, c, 0.0
    elif h < 180.0:
        rp, gp, bp = 0.0, c, x
    elif h < 240.0:
        rp, gp, bp = 0.0, x, c
    elif h < 300.0:
        rp, gp, bp = x, 0.0, c
    else:
        rp, gp, bp = c, 0.0, x
    return (_clamp(rp + m, 0.0, 1.0), _clamp(gp + m, 0.0, 1.0), _clamp(bp + m, 0.0, 1.0))


def _oklch_to_srgb(L: float, C: float, hue_deg: float) -> tuple[float, float, float, float, bool]:
    hr = math.radians(hue_deg)
    a = C * math.cos(hr)
    b = C * math.sin(hr)
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l3, m3, s3 = l_ ** 3, m_ ** 3, s_ ** 3
    r_lin = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3
    g_lin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3
    b_lin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3
    clipped = (
        r_lin < 0.0
        or r_lin > 1.0
        or g_lin < 0.0
        or g_lin > 1.0
        or b_lin < 0.0
        or b_lin > 1.0
    )
    rc, gc, bc = _clamp(r_lin, 0.0, 1.0), _clamp(g_lin, 0.0, 1.0), _clamp(b_lin, 0.0, 1.0)
    lum = 0.2126 * rc + 0.7152 * gc + 0.0722 * bc
    return (_linear_to_srgb(rc), _linear_to_srgb(gc), _linear_to_srgb(bc), lum, clipped)


def _wcag_ratio(y1: float, y2: float) -> float:
    hi = max(y1, y2)
    lo = min(y1, y2)
    return (hi + 0.05) / (lo + 0.05)


def _wcag_grade(ratio: float) -> str:
    if ratio >= 7.0:
        return "AAA"
    if ratio >= 4.5:
        return "AA"
    if ratio >= 3.0:
        return "AA-Large"
    return "FAIL"


def evaluate_color_contrast(
    hue_deg: float = 240.0,
    lightness: float = 0.50,
    chroma: float = 0.14,
    bg_hex_mode: str = "dark",
) -> dict[str, Any]:
    h = _clamp(hue_deg, 0.0, 360.0)
    l_val = _clamp(lightness, 0.15, 0.92)
    c_val = _clamp(chroma, 0.0, 0.28)
    bg_mode = "light" if str(bg_hex_mode).lower() == "light" else "dark"

    if bg_mode == "light":
        bg_hex = "#f8fafc"
        bg_lum = 0.2126 * _srgb_to_linear(248.0 / 255.0) + 0.7152 * _srgb_to_linear(250.0 / 255.0) + 0.0722 * _srgb_to_linear(252.0 / 255.0)
    else:
        bg_hex = "#0f172a"
        bg_lum = 0.2126 * _srgb_to_linear(15.0 / 255.0) + 0.7152 * _srgb_to_linear(23.0 / 255.0) + 0.0722 * _srgb_to_linear(42.0 / 255.0)

    hr, hg, hb = _hsl_to_srgb(h, 0.85, l_val)
    hsl_lum = 0.2126 * _srgb_to_linear(hr) + 0.7152 * _srgb_to_linear(hg) + 0.0722 * _srgb_to_linear(hb)
    hsl_contrast = round(_wcag_ratio(hsl_lum, bg_lum), 2)
    hsl_hex = _rgb_to_hex(hr, hg, hb)
    hsl_wcag = _wcag_grade(hsl_contrast)

    okr, okg, okb, ok_lum, clipped = _oklch_to_srgb(l_val, c_val, h)
    ok_contrast = round(_wcag_ratio(ok_lum, bg_lum), 2)
    ok_hex = _rgb_to_hex(okr, okg, okb)
    ok_wcag = _wcag_grade(ok_contrast)

    sweep: list[dict[str, Any]] = []
    for k in range(12):
        hue_s = k * 30.0
        shr, shg, shb = _hsl_to_srgb(hue_s, 0.85, l_val)
        s_hsl_lum = 0.2126 * _srgb_to_linear(shr) + 0.7152 * _srgb_to_linear(shg) + 0.0722 * _srgb_to_linear(shb)
        sokr, sokg, sokb, s_ok_lum, _ = _oklch_to_srgb(l_val, c_val, hue_s)
        sweep.append(
            {
                "hue_deg": int(hue_s),
                "hsl_lum": round(s_hsl_lum, 3),
                "oklch_lum": round(s_ok_lum, 3),
                "hsl_hex": _rgb_to_hex(shr, shg, shb),
                "oklch_hex": _rgb_to_hex(sokr, sokg, sokb),
            }
        )

    hsl_lums = [pt["hsl_lum"] for pt in sweep]
    ok_lums = [pt["oklch_lum"] for pt in sweep]
    hsl_swing = round(max(hsl_lums) - min(hsl_lums), 3)
    ok_swing = round(max(ok_lums) - min(ok_lums), 3)

    return {
        "hue_deg": round(h, 1),
        "lightness": round(l_val, 2),
        "chroma": round(c_val, 3),
        "bg_hex_mode": bg_mode,
        "bg_hex": bg_hex,
        "hsl_hex": hsl_hex,
        "hsl_lum": round(hsl_lum, 3),
        "hsl_contrast": hsl_contrast,
        "hsl_wcag": hsl_wcag,
        "oklch_hex": ok_hex,
        "oklch_lum": round(ok_lum, 3),
        "oklch_contrast": ok_contrast,
        "oklch_wcag": ok_wcag,
        "gamut_clipped": clipped,
        "hsl_lum_swing": hsl_swing,
        "oklch_lum_swing": ok_swing,
        "sweep": sweep,
        "summary": (
            f"Color (H={h:.0f}, L={l_val:.2f}, C={c_val:.2f}, bg={bg_mode}): "
            f"HSL={hsl_contrast}:1 ({hsl_wcag}, swing {hsl_swing}), "
            f"OKLCH={ok_contrast}:1 ({ok_wcag}, swing {ok_swing})."
        ),
    }


def evaluate_typography_grid(
    base_px: float = 16.0,
    scale_ratio: float = 1.25,
    line_height: float = 1.55,
    measure_ch: float = 64.0,
    grid_unit_px: float = 8.0,
) -> dict[str, Any]:
    base = _clamp(base_px, 12.0, 24.0)
    ratio = _clamp(scale_ratio, 1.067, 1.618)
    lh = _clamp(line_height, 1.0, 2.2)
    measure = _clamp(measure_ch, 28.0, 115.0)
    grid = _clamp(grid_unit_px, 4.0, 12.0)

    names = ["body", "h5", "h4", "h3", "h2", "h1"]
    steps: list[dict[str, Any]] = []
    for k, name in enumerate(names):
        sz = round(base * (ratio ** k), 1)
        raw_line = round(sz * lh, 1)
        snapped = max(grid, float(_round_half_up(raw_line / grid)) * grid)
        overshoot = round(sz * 0.02, 2)
        steps.append(
            {
                "role": name,
                "size_px": sz,
                "raw_line_px": raw_line,
                "snapped_line_px": round(snapped, 1),
                "overshoot_px": overshoot,
            }
        )

    h1_ratio = round(ratio ** 5, 2)
    ideal_lh = max(1.35, min(1.75, 1.35 + 0.003 * (measure - 45.0)))
    if 45.0 <= measure <= 75.0:
        measure_pen = 0.0
    else:
        measure_pen = min(45.0, (abs(measure - 60.0) - 15.0) * 1.1)
    lh_pen = abs(lh - ideal_lh) * 45.0
    hier_pen = 22.0 if h1_ratio < 1.8 else 0.0
    readability = round(max(10.0, min(100.0, 100.0 - measure_pen - lh_pen - hier_pen)), 1)

    if measure > 78.0:
        regime = "wall_of_text"
    elif measure < 44.0 or lh < 1.25:
        regime = "cramped_tight"
    elif h1_ratio < 1.8:
        regime = "flat_hierarchy"
    else:
        regime = "optimal_editorial"

    return {
        "base_px": round(base, 1),
        "scale_ratio": round(ratio, 3),
        "line_height": round(lh, 2),
        "measure_ch": round(measure, 1),
        "grid_unit_px": round(grid, 1),
        "h1_body_ratio": h1_ratio,
        "ideal_line_height": round(ideal_lh, 2),
        "readability_score": readability,
        "regime": regime,
        "steps": steps,
        "summary": (
            f"Type Scale (base={base:.0f}px, r={ratio:.3f}, lh={lh:.2f}, measure={measure:.0f}ch): "
            f"H1/Body={h1_ratio}x, Readability={readability}/100 ({regime})."
        ),
    }


def evaluate_gestalt_hierarchy(
    inner_gap_px: float = 10.0,
    outer_gap_px: float = 40.0,
    color_contrast: float = 0.80,
    common_region: bool = True,
    accent_ratio: float = 0.16,
) -> dict[str, Any]:
    inner_g = _clamp(inner_gap_px, 4.0, 48.0)
    outer_g = _clamp(outer_gap_px, 8.0, 80.0)
    contrast = _clamp(color_contrast, 0.0, 1.0)
    region = bool(common_region)
    accent = _clamp(accent_ratio, 0.05, 0.85)

    prox_ratio = round(outer_g / max(1.0, inner_g), 2)
    accent_count = max(1, min(12, _round_half_up(12.0 * accent)))

    tiles: list[dict[str, Any]] = []
    idx = 0
    for cluster in range(3):
        cx = 22.0 + cluster * (2.0 * 18.0 + inner_g + outer_g)
        for dy in range(2):
            for dx in range(2):
                tiles.append(
                    {
                        "id": idx,
                        "cluster": cluster,
                        "x": round(cx + dx * (18.0 + inner_g), 1),
                        "y": round(34.0 + dy * (18.0 + inner_g), 1),
                        "is_accent": idx < accent_count,
                    }
                )
                idx += 1

    if region and prox_ratio < 1.6:
        dominant_cue = "common_region"
    elif prox_ratio >= 1.6:
        dominant_cue = "proximity"
    elif contrast >= 0.55:
        dominant_cue = "similarity"
    else:
        dominant_cue = "ambiguous_soup"

    prox_score = min(100.0, max(0.0, (prox_ratio - 1.0) * 34.0))
    sim_score = contrast * 35.0
    reg_boost = 52.0 if region else 0.0
    grouping_clarity = round(min(100.0, max(8.0, 0.72 * prox_score + sim_score + reg_boost)), 1)

    if 0.08 <= accent <= 0.25:
        popout = 98.0
    elif accent < 0.08:
        popout = 68.0
    else:
        popout = max(12.0, 98.0 - (accent - 0.25) * 165.0)
    popout_score = round(popout, 1)

    hierarchy_score = round(0.55 * grouping_clarity + 0.45 * popout_score, 1)
    scan_time_ms = _round_half_up(180.0 + (100.0 - hierarchy_score) * 11.5)

    if accent >= 0.50:
        verdict = "cluttered_overhighlight"
    elif grouping_clarity < 50.0:
        verdict = "ambiguous_grid"
    elif region and prox_ratio < 1.6:
        verdict = "region_anchored"
    else:
        verdict = "crisp_hierarchy"

    return {
        "inner_gap_px": round(inner_g, 1),
        "outer_gap_px": round(outer_g, 1),
        "proximity_ratio": prox_ratio,
        "color_contrast": round(contrast, 2),
        "common_region": region,
        "accent_ratio": round(accent, 2),
        "accent_count": accent_count,
        "dominant_cue": dominant_cue,
        "grouping_clarity": grouping_clarity,
        "popout_score": popout_score,
        "hierarchy_score": hierarchy_score,
        "scan_time_ms": scan_time_ms,
        "verdict": verdict,
        "tiles": tiles,
        "summary": (
            f"Gestalt ({dominant_cue}, ratio={prox_ratio}x, accent={accent_count}/12): "
            f"hierarchy={hierarchy_score}/100, scan={scan_time_ms} ms ({verdict})."
        ),
    }


def evaluate_camera_optics(
    focal_length_mm: float = 85.0,
    aperture_f: float = 1.4,
    subject_dist_m: float = 2.0,
    sensor_crop: float = 1.0,
) -> dict[str, Any]:
    f = _clamp(focal_length_mm, 16.0, 200.0)
    N = _clamp(aperture_f, 1.4, 22.0)
    s_m = _clamp(subject_dist_m, 0.5, 30.0)
    crop = _clamp(sensor_crop, 1.0, 2.0)

    coc_mm = round(0.030 / crop, 4)
    eq_focal = round(f * crop, 1)
    fov_deg = round(math.degrees(2.0 * math.atan((36.0 / crop) / (2.0 * f))), 1)
    pupil_mm = round(f / N, 1)

    H_mm = (f * f) / (N * coc_mm) + f
    hyperfocal_m = round(H_mm / 1000.0, 2)

    s_mm = s_m * 1000.0
    near_m = round((s_mm * (H_mm - f)) / max(1.0, H_mm + s_mm - 2.0 * f) / 1000.0, 2)
    infinite_dof = s_mm >= H_mm
    if infinite_dof:
        far_m = None
        dof_m = None
    else:
        far_raw = (s_mm * (H_mm - f)) / max(1.0, H_mm - s_mm) / 1000.0
        far_m = round(far_raw, 2)
        dof_m = round(far_m - near_m, 3)

    max_dist_m = max(12.0, round(s_m * 3.0, 1))
    blur_profile: list[dict[str, Any]] = []
    for k in range(25):
        d_m = 0.5 + (max_dist_m - 0.5) * (k / 24.0)
        d_mm = d_m * 1000.0
        blur_mm = ((f * f) / (N * max(1.0, s_mm - f))) * (abs(d_mm - s_mm) / max(1.0, d_mm))
        blur_profile.append(
            {
                "dist_m": round(d_m, 2),
                "blur_mm": round(blur_mm, 4),
                "in_focus": blur_mm <= coc_mm,
            }
        )

    bg_dist_mm = max(10.0, s_m * 3.0) * 1000.0
    bg_blur_mm = ((f * f) / (N * max(1.0, s_mm - f))) * (abs(bg_dist_mm - s_mm) / bg_dist_mm)
    bg_bokeh_ratio = round(bg_blur_mm / coc_mm, 1)

    return {
        "focal_length_mm": round(f, 1),
        "aperture_f": round(N, 1),
        "subject_dist_m": round(s_m, 2),
        "sensor_crop": round(crop, 2),
        "coc_mm": coc_mm,
        "eq_focal_mm": eq_focal,
        "fov_deg": fov_deg,
        "pupil_mm": pupil_mm,
        "hyperfocal_m": hyperfocal_m,
        "near_m": near_m,
        "far_m": far_m,
        "dof_m": dof_m,
        "infinite_dof": infinite_dof,
        "bg_bokeh_ratio": bg_bokeh_ratio,
        "blur_profile": blur_profile,
        "summary": (
            f"Optics ({f:.0f}mm f/{N:.1f} @ {s_m:.1f}m, {crop:.1f}x crop): "
            f"DoF={'Infinite' if dof_m is None else f'{dof_m:.3f}m'}, H={hyperfocal_m}m, bokeh={bg_bokeh_ratio}x CoC."
        ),
    }
