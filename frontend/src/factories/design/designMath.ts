import type {
  DesignColorResult,
  DesignGestaltResult,
  DesignOpticsResult,
  DesignTypographyResult,
} from "../../core/types";

const clamp = (val: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, val));
const round1 = (x: number) => Math.round(x * 10) / 10;
const round2 = (x: number) => Math.round(x * 100) / 100;
const round3 = (x: number) => Math.round(x * 1000) / 1000;
const round4 = (x: number) => Math.round(x * 10000) / 10000;

function srgbToLinear(u: number): number {
  const c = clamp(u, 0, 1);
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(u: number): number {
  const c = clamp(u, 0, 1);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function toHex(r: number, g: number, b: number): string {
  const ch = (v: number) =>
    Math.max(0, Math.min(255, Math.round(clamp(v, 0, 1) * 255)))
      .toString(16)
      .padStart(2, "0");
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

function hslToSrgb(hueDeg: number, sat: number, lit: number): [number, number, number] {
  const h = ((hueDeg % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * lit - 1)) * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lit - c / 2;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (h < 60) [rp, gp, bp] = [c, x, 0];
  else if (h < 120) [rp, gp, bp] = [x, c, 0];
  else if (h < 180) [rp, gp, bp] = [0, c, x];
  else if (h < 240) [rp, gp, bp] = [0, x, c];
  else if (h < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return [clamp(rp + m, 0, 1), clamp(gp + m, 0, 1), clamp(bp + m, 0, 1)];
}

function oklchToSrgb(
  L: number,
  C: number,
  hueDeg: number
): { r: number; g: number; b: number; lum: number; clipped: boolean } {
  const hr = (hueDeg * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;
  const rLin = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;
  const clipped = rLin < 0 || rLin > 1 || gLin < 0 || gLin > 1 || bLin < 0 || bLin > 1;
  const rc = clamp(rLin, 0, 1);
  const gc = clamp(gLin, 0, 1);
  const bc = clamp(bLin, 0, 1);
  const lum = 0.2126 * rc + 0.7152 * gc + 0.0722 * bc;
  return { r: linearToSrgb(rc), g: linearToSrgb(gc), b: linearToSrgb(bc), lum, clipped };
}

function wcagRatio(y1: number, y2: number): number {
  const hi = Math.max(y1, y2);
  const lo = Math.min(y1, y2);
  return (hi + 0.05) / (lo + 0.05);
}

function wcagGrade(ratio: number): "AAA" | "AA" | "AA-Large" | "FAIL" {
  if (ratio >= 7.0) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3.0) return "AA-Large";
  return "FAIL";
}

export function evaluateColorContrast({
  hueDeg = 240,
  lightness = 0.5,
  chroma = 0.14,
  bgHexMode = "dark",
}: {
  hueDeg?: number;
  lightness?: number;
  chroma?: number;
  bgHexMode?: "dark" | "light";
} = {}): DesignColorResult {
  const h = clamp(hueDeg, 0, 360);
  const lVal = clamp(lightness, 0.15, 0.92);
  const cVal = clamp(chroma, 0, 0.28);
  const bgMode: "dark" | "light" = bgHexMode === "light" ? "light" : "dark";

  const bgHex = bgMode === "light" ? "#f8fafc" : "#0f172a";
  const bgLum =
    bgMode === "light"
      ? 0.2126 * srgbToLinear(248 / 255) + 0.7152 * srgbToLinear(250 / 255) + 0.0722 * srgbToLinear(252 / 255)
      : 0.2126 * srgbToLinear(15 / 255) + 0.7152 * srgbToLinear(23 / 255) + 0.0722 * srgbToLinear(42 / 255);

  const [hr, hg, hb] = hslToSrgb(h, 0.85, lVal);
  const hslLum = 0.2126 * srgbToLinear(hr) + 0.7152 * srgbToLinear(hg) + 0.0722 * srgbToLinear(hb);
  const hslContrast = round2(wcagRatio(hslLum, bgLum));
  const hslHex = toHex(hr, hg, hb);
  const hslWcag = wcagGrade(hslContrast);

  const ok = oklchToSrgb(lVal, cVal, h);
  const okContrast = round2(wcagRatio(ok.lum, bgLum));
  const okHex = toHex(ok.r, ok.g, ok.b);
  const okWcag = wcagGrade(okContrast);

  const sweep: DesignColorResult["sweep"] = [];
  for (let k = 0; k < 12; k++) {
    const hueS = k * 30;
    const [shr, shg, shb] = hslToSrgb(hueS, 0.85, lVal);
    const sHslLum = 0.2126 * srgbToLinear(shr) + 0.7152 * srgbToLinear(shg) + 0.0722 * srgbToLinear(shb);
    const sok = oklchToSrgb(lVal, cVal, hueS);
    sweep.push({
      hue_deg: hueS,
      hsl_lum: round3(sHslLum),
      oklch_lum: round3(sok.lum),
      hsl_hex: toHex(shr, shg, shb),
      oklch_hex: toHex(sok.r, sok.g, sok.b),
    });
  }

  const hslLums = sweep.map((pt) => pt.hsl_lum);
  const okLums = sweep.map((pt) => pt.oklch_lum);
  const hslSwing = round3(Math.max(...hslLums) - Math.min(...hslLums));
  const okSwing = round3(Math.max(...okLums) - Math.min(...okLums));

  return {
    hue_deg: round1(h),
    lightness: round2(lVal),
    chroma: round3(cVal),
    bg_hex_mode: bgMode,
    bg_hex: bgHex,
    hsl_hex: hslHex,
    hsl_lum: round3(hslLum),
    hsl_contrast: hslContrast,
    hsl_wcag: hslWcag,
    oklch_hex: okHex,
    oklch_lum: round3(ok.lum),
    oklch_contrast: okContrast,
    oklch_wcag: okWcag,
    gamut_clipped: ok.clipped,
    hsl_lum_swing: hslSwing,
    oklch_lum_swing: okSwing,
    sweep,
    summary: `Color (H=${h.toFixed(0)}, L=${lVal.toFixed(2)}, C=${cVal.toFixed(2)}, bg=${bgMode}): HSL=${hslContrast}:1 (${hslWcag}, swing ${hslSwing}), OKLCH=${okContrast}:1 (${okWcag}, swing ${okSwing}).`,
  };
}

export function evaluateTypographyGrid({
  basePx = 16,
  scaleRatio = 1.25,
  lineHeight = 1.55,
  measureCh = 64,
  gridUnitPx = 8,
}: {
  basePx?: number;
  scaleRatio?: number;
  lineHeight?: number;
  measureCh?: number;
  gridUnitPx?: number;
} = {}): DesignTypographyResult {
  const base = clamp(basePx, 12, 24);
  const ratio = clamp(scaleRatio, 1.067, 1.618);
  const lh = clamp(lineHeight, 1.0, 2.2);
  const measure = clamp(measureCh, 28, 115);
  const grid = clamp(gridUnitPx, 4, 12);

  const names = ["body", "h5", "h4", "h3", "h2", "h1"];
  const steps: DesignTypographyResult["steps"] = names.map((role, k) => {
    const size_px = round1(base * Math.pow(ratio, k));
    const raw_line_px = round1(size_px * lh);
    const snapped_line_px = round1(Math.max(grid, Math.round(raw_line_px / grid) * grid));
    const overshoot_px = round2(size_px * 0.02);
    return { role, size_px, raw_line_px, snapped_line_px, overshoot_px };
  });

  const h1Ratio = round2(Math.pow(ratio, 5));
  const idealLh = Math.max(1.35, Math.min(1.75, 1.35 + 0.003 * (measure - 45)));
  const measurePen = measure >= 45 && measure <= 75 ? 0 : Math.min(45, (Math.abs(measure - 60) - 15) * 1.1);
  const lhPen = Math.abs(lh - idealLh) * 45;
  const hierPen = h1Ratio < 1.8 ? 22 : 0;
  const readability = round1(Math.max(10, Math.min(100, 100 - measurePen - lhPen - hierPen)));

  const regime: DesignTypographyResult["regime"] =
    measure > 78
      ? "wall_of_text"
      : measure < 44 || lh < 1.25
        ? "cramped_tight"
        : h1Ratio < 1.8
          ? "flat_hierarchy"
          : "optimal_editorial";

  return {
    base_px: round1(base),
    scale_ratio: round3(ratio),
    line_height: round2(lh),
    measure_ch: round1(measure),
    grid_unit_px: round1(grid),
    h1_body_ratio: h1Ratio,
    ideal_line_height: round2(idealLh),
    readability_score: readability,
    regime,
    steps,
    summary: `Type Scale (base=${base.toFixed(0)}px, r=${ratio.toFixed(3)}, lh=${lh.toFixed(2)}, measure=${measure.toFixed(0)}ch): H1/Body=${h1Ratio}x, Readability=${readability}/100 (${regime}).`,
  };
}

export function evaluateGestaltHierarchy({
  innerGapPx = 10,
  outerGapPx = 40,
  colorContrast = 0.8,
  commonRegion = true,
  accentRatio = 0.16,
}: {
  innerGapPx?: number;
  outerGapPx?: number;
  colorContrast?: number;
  commonRegion?: boolean;
  accentRatio?: number;
} = {}): DesignGestaltResult {
  const innerG = clamp(innerGapPx, 4, 48);
  const outerG = clamp(outerGapPx, 8, 80);
  const contrast = clamp(colorContrast, 0, 1);
  const region = Boolean(commonRegion);
  const accent = clamp(accentRatio, 0.05, 0.85);

  const proxRatio = round2(outerG / Math.max(1, innerG));
  const accentCount = Math.max(1, Math.min(12, Math.round(12 * accent)));

  const tiles: DesignGestaltResult["tiles"] = [];
  let idx = 0;
  for (let cluster = 0; cluster < 3; cluster++) {
    const cx = 22 + cluster * (2 * 18 + innerG + outerG);
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        tiles.push({
          id: idx,
          cluster,
          x: round1(cx + dx * (18 + innerG)),
          y: round1(34 + dy * (18 + innerG)),
          is_accent: idx < accentCount,
        });
        idx++;
      }
    }
  }

  const dominantCue: DesignGestaltResult["dominant_cue"] =
    region && proxRatio < 1.6
      ? "common_region"
      : proxRatio >= 1.6
        ? "proximity"
        : contrast >= 0.55
          ? "similarity"
          : "ambiguous_soup";

  const proxScore = Math.min(100, Math.max(0, (proxRatio - 1) * 34));
  const simScore = contrast * 35;
  const regBoost = region ? 52 : 0;
  const groupingClarity = round1(Math.min(100, Math.max(8, 0.72 * proxScore + simScore + regBoost)));

  const popout =
    accent >= 0.08 && accent <= 0.25 ? 98 : accent < 0.08 ? 68 : Math.max(12, 98 - (accent - 0.25) * 165);
  const popoutScore = round1(popout);
  const hierarchyScore = round1(0.55 * groupingClarity + 0.45 * popoutScore);
  const scanTimeMs = Math.round(180 + (100 - hierarchyScore) * 11.5);

  const verdict: DesignGestaltResult["verdict"] =
    accent >= 0.5
      ? "cluttered_overhighlight"
      : groupingClarity < 50
        ? "ambiguous_grid"
        : region && proxRatio < 1.6
          ? "region_anchored"
          : "crisp_hierarchy";

  return {
    inner_gap_px: round1(innerG),
    outer_gap_px: round1(outerG),
    proximity_ratio: proxRatio,
    color_contrast: round2(contrast),
    common_region: region,
    accent_ratio: round2(accent),
    accent_count: accentCount,
    dominant_cue: dominantCue,
    grouping_clarity: groupingClarity,
    popout_score: popoutScore,
    hierarchy_score: hierarchyScore,
    scan_time_ms: scanTimeMs,
    verdict,
    tiles,
    summary: `Gestalt (${dominantCue}, ratio=${proxRatio}x, accent=${accentCount}/12): hierarchy=${hierarchyScore}/100, scan=${scanTimeMs} ms (${verdict}).`,
  };
}

export function evaluateCameraOptics({
  focalLengthMm = 85,
  apertureF = 1.4,
  subjectDistM = 2.0,
  sensorCrop = 1.0,
}: {
  focalLengthMm?: number;
  apertureF?: number;
  subjectDistM?: number;
  sensorCrop?: number;
} = {}): DesignOpticsResult {
  const f = clamp(focalLengthMm, 16, 200);
  const N = clamp(apertureF, 1.4, 22);
  const sM = clamp(subjectDistM, 0.5, 30);
  const crop = clamp(sensorCrop, 1.0, 2.0);

  const cocMm = round4(0.03 / crop);
  const eqFocal = round1(f * crop);
  const fovDeg = round1(((2 * Math.atan(36 / crop / (2 * f))) * 180) / Math.PI);
  const pupilMm = round1(f / N);

  const HMm = (f * f) / (N * cocMm) + f;
  const hyperfocalM = round2(HMm / 1000);

  const sMm = sM * 1000;
  const nearM = round2((sMm * (HMm - f)) / Math.max(1, HMm + sMm - 2 * f) / 1000);
  const infiniteDof = sMm >= HMm;
  let farM: number | null = null;
  let dofM: number | null = null;
  if (!infiniteDof) {
    farM = round2((sMm * (HMm - f)) / Math.max(1, HMm - sMm) / 1000);
    dofM = round3(farM - nearM);
  }

  const maxDistM = Math.max(12, round1(sM * 3));
  const blurProfile: DesignOpticsResult["blur_profile"] = [];
  for (let k = 0; k < 25; k++) {
    const dM = 0.5 + (maxDistM - 0.5) * (k / 24);
    const dMm = dM * 1000;
    const blurMm = ((f * f) / (N * Math.max(1, sMm - f))) * (Math.abs(dMm - sMm) / Math.max(1, dMm));
    blurProfile.push({
      dist_m: round2(dM),
      blur_mm: round4(blurMm),
      in_focus: blurMm <= cocMm,
    });
  }

  const bgDistMm = Math.max(10, sM * 3) * 1000;
  const bgBlurMm = ((f * f) / (N * Math.max(1, sMm - f))) * (Math.abs(bgDistMm - sMm) / bgDistMm);
  const bgBokehRatio = round1(bgBlurMm / cocMm);

  return {
    focal_length_mm: round1(f),
    aperture_f: round1(N),
    subject_dist_m: round2(sM),
    sensor_crop: round2(crop),
    coc_mm: cocMm,
    eq_focal_mm: eqFocal,
    fov_deg: fovDeg,
    pupil_mm: pupilMm,
    hyperfocal_m: hyperfocalM,
    near_m: nearM,
    far_m: farM,
    dof_m: dofM,
    infinite_dof: infiniteDof,
    bg_bokeh_ratio: bgBokehRatio,
    blur_profile: blurProfile,
    summary: `Optics (${f.toFixed(0)}mm f/${N.toFixed(1)} @ ${sM.toFixed(1)}m, ${crop.toFixed(1)}x crop): DoF=${dofM === null ? "Infinite" : `${dofM.toFixed(3)}m`}, H=${hyperfocalM}m, bokeh=${bgBokehRatio}x CoC.`,
  };
}
