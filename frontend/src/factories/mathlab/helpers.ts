import { ALL_CODEX_SOURCES } from "../../core/loreRegistry";
import type {
  MathLabPlotResult,
  MathLabPreset,
  MathLabWorksheet,
} from "../../core/types";

export interface ShadedIntegralSummary {
  a: number;
  b: number;
  netArea: number;
  positiveArea: number;
  negativeArea: number;
  sampleCount: number;
}

export interface TangentLineInfo {
  x0: number;
  y0: number;
  slope: number;
  intercept: number;
  equationText: string;
}

export interface MathCoachStarterChip {
  id: string;
  label: string;
  prompt: string;
}

export interface CodexChapterOption {
  id: string;
  chapterNum: number;
  label: string;
}

export function getCodexChaptersForFactory(factoryId: string): CodexChapterOption[] {
  const cleanId = (factoryId || "").trim().toLowerCase();
  const source = ALL_CODEX_SOURCES.find((entry) => entry.factoryId === cleanId);
  if (!source || !source.chapters.length) {
    return [{ id: `${cleanId || "calculus"}-ch-0`, chapterNum: 0, label: "Unit 0 · Before You Begin" }];
  }
  return source.chapters
    .filter((ch) => Boolean(ch && ch.id))
    .map((ch) => ({
      id: ch.id,
      chapterNum: ch.chapterNum,
      label: ch.chapterNum === 0 ? `Unit 0 · ${ch.title}` : `Ch. ${ch.chapterNum} · ${ch.title}`,
    }));
}

function interpolateYAt(
  points: Array<{ x: number; y: number | null }>,
  xTarget: number
): number | null {
  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (Math.abs(pt.x - xTarget) < 1e-9) {
      return pt.y !== null && Number.isFinite(pt.y) ? pt.y : null;
    }
    if (i < points.length - 1) {
      const next = points[i + 1];
      if (pt.x <= xTarget && xTarget <= next.x) {
        if (
          pt.y === null ||
          next.y === null ||
          !Number.isFinite(pt.y) ||
          !Number.isFinite(next.y)
        ) {
          return null;
        }
        const dx = next.x - pt.x;
        if (Math.abs(dx) < 1e-12) return pt.y;
        const frac = (xTarget - pt.x) / dx;
        return pt.y + frac * (next.y - pt.y);
      }
    }
  }
  return null;
}

export function computeShadedIntegral(
  points: Array<{ x: number; y: number | null }>,
  a: number,
  b: number
): ShadedIntegralSummary | null {
  if (!points || points.length < 2 || !Number.isFinite(a) || !Number.isFinite(b)) {
    return null;
  }
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const sign = b >= a ? 1 : -1;

  if (Math.abs(hi - lo) < 1e-7) {
    return { a, b, netArea: 0, positiveArea: 0, negativeArea: 0, sampleCount: 0 };
  }

  const samples: Array<{ x: number; y: number | null }> = [];
  const yLo = interpolateYAt(points, lo);
  samples.push({ x: lo, y: yLo });

  for (const pt of points) {
    if (pt.x > lo + 1e-9 && pt.x < hi - 1e-9) {
      samples.push({ x: pt.x, y: pt.y !== null && Number.isFinite(pt.y) ? pt.y : null });
    }
  }

  const yHi = interpolateYAt(points, hi);
  samples.push({ x: hi, y: yHi });

  let posArea = 0;
  let negArea = 0;
  let validSegments = 0;

  for (let i = 0; i < samples.length - 1; i++) {
    const p1 = samples[i];
    const p2 = samples[i + 1];
    if (p1.y === null || p2.y === null) continue;
    const dx = p2.x - p1.x;
    if (dx <= 0) continue;
    validSegments += 1;
    const y1 = p1.y;
    const y2 = p2.y;

    if ((y1 > 0 && y2 < 0) || (y1 < 0 && y2 > 0)) {
      const zeroFrac = Math.abs(y1) / (Math.abs(y1) + Math.abs(y2));
      const dx1 = dx * zeroFrac;
      const dx2 = dx * (1 - zeroFrac);
      const a1 = 0.5 * y1 * dx1;
      const a2 = 0.5 * y2 * dx2;
      if (a1 >= 0) posArea += a1;
      else negArea += Math.abs(a1);
      if (a2 >= 0) posArea += a2;
      else negArea += Math.abs(a2);
    } else {
      const area = 0.5 * (y1 + y2) * dx;
      if (area >= 0) posArea += area;
      else negArea += Math.abs(area);
    }
  }

  if (validSegments === 0) return null;
  const rawNet = posArea - negArea;
  return {
    a,
    b,
    netArea: Number((rawNet * sign).toFixed(4)),
    positiveArea: Number(posArea.toFixed(4)),
    negativeArea: Number(negArea.toFixed(4)),
    sampleCount: samples.length,
  };
}

export function computeTangentLine(
  points: Array<{ x: number; y: number | null; dy: number | null }>,
  xTarget: number
): TangentLineInfo | null {
  const valid = points.filter(
    (p) =>
      p.y !== null &&
      p.dy !== null &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y) &&
      Number.isFinite(p.dy)
  );
  if (valid.length === 0) return null;

  let nearest = valid[0];
  let bestDist = Math.abs(valid[0].x - xTarget);
  for (let i = 1; i < valid.length; i++) {
    const d = Math.abs(valid[i].x - xTarget);
    if (d < bestDist) {
      bestDist = d;
      nearest = valid[i];
    }
  }

  const x0 = nearest.x;
  const y0 = nearest.y as number;
  const slope = nearest.dy as number;
  const intercept = y0 - slope * x0;

  let equationText: string;
  if (Math.abs(slope) < 1e-4) {
    equationText = `T(x) = ${intercept.toFixed(2)}`;
  } else {
    const sign = intercept >= 0 ? "+" : "−";
    equationText = `T(x) = ${slope.toFixed(2)}x ${sign} ${Math.abs(intercept).toFixed(2)}`;
  }

  return {
    x0,
    y0,
    slope,
    intercept,
    equationText,
  };
}

export function filterMathLabWorksheets(
  worksheets: MathLabWorksheet[],
  query: string
): MathLabWorksheet[] {
  const q = query.trim().toLowerCase();
  if (!q) return worksheets;
  return worksheets.filter((ws) => {
    const haystack = [
      ws.title,
      ws.formula,
      ws.notes || "",
      ...(ws.extra_formulas || []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function getPresetCategories(presets: MathLabPreset[]): string[] {
  const tags: string[] = [];
  for (const p of presets) {
    if (p.tag && !tags.includes(p.tag)) {
      tags.push(p.tag);
    }
  }
  return ["All", ...tags];
}

export function filterPresetsByTag(
  presets: MathLabPreset[],
  tag: string
): MathLabPreset[] {
  if (!tag || tag === "All") return presets;
  return presets.filter((p) => p.tag === tag);
}

export function inferDefaultLoreStudioForFormula(formula: string, mode?: string): string {
  const low = formula.toLowerCase();
  if (low.includes("l(x") || low.includes("sigmoid") || (low.includes("exp(-") && low.includes("1 /"))) {
    return "ml";
  }
  if (low.includes("bell") || (low.includes("exp(-") && low.includes("s^2"))) {
    return "probstats";
  }
  if (low.includes("sin") || low.includes("cos") || low.includes("ripple")) {
    return low.includes("t") ? "physics" : "calculus";
  }
  if (mode === "2d" || low.includes("d/dx") || low.includes("diff") || low.includes("integrate") || low.includes("∫")) {
    return "calculus";
  }
  if (low.includes("=") && !low.includes("f(") && !low.includes("g(") && !low.includes("y =")) {
    return "algebra";
  }
  return "calculus";
}

export function buildMathCoachContextText(params: {
  formula: string;
  extraFormulas: string[];
  paramValues: Record<string, number>;
  bounds: { xMin: number; xMax: number; yMin: number; yMax: number };
  result: MathLabPlotResult | null;
  integralSummary: ShadedIntegralSummary | null;
}): string {
  const lines: string[] = [
    `Primary Formula: ${params.formula}`,
    `Viewport Bounds: x in [${params.bounds.xMin}, ${params.bounds.xMax}], y in [${params.bounds.yMin}, ${params.bounds.yMax}]`,
  ];

  const activeExtras = params.extraFormulas.map((s) => s.trim()).filter(Boolean);
  if (activeExtras.length > 0) {
    lines.push(`Comparison Curves: ${activeExtras.join(" ; ")}`);
  }

  const sliderKeys = Object.keys(params.paramValues);
  if (sliderKeys.length > 0) {
    lines.push(
      `Active Live Sliders: ${sliderKeys.map((k) => `${k} = ${params.paramValues[k]}`).join(", ")}`
    );
  }

  const analysis = params.result?.analysis;
  const plot = params.result?.plot;
  if (analysis?.parsed) {
    lines.push(`SymPy Kind: ${analysis.kind} (${plot?.mode === "2d" ? "2D Surface" : "1D Curve"})`);
    if (analysis.simplified) lines.push(`Simplified: ${analysis.simplified}`);
    if (analysis.factored) lines.push(`Factored: ${analysis.factored}`);
    if (analysis.derivatives?.length) {
      lines.push(
        `Derivatives: ${analysis.derivatives.map((d) => `${d.label}: ${d.expr}`).join(" | ")}`
      );
    }
    if (analysis.integral) lines.push(`Indefinite Integral: ${analysis.integral}`);
    if (analysis.solutions?.length) {
      lines.push(`Solutions / Critical Points: ${analysis.solutions.join(", ")}`);
    }
  }

  if (plot?.mode === "1d") {
    if (plot.roots?.length) {
      lines.push(`Plotted Roots: ${plot.roots.map((r) => `x=${r.x}`).join(", ")}`);
    }
    if (plot.extrema?.length) {
      lines.push(`Plotted Extrema: ${plot.extrema.map((e) => `(${e.x}, ${e.y})`).join(", ")}`);
    }
    if (plot.intersections?.length) {
      lines.push(
        `Curve Intersections: ${plot.intersections.map((ix) => `${ix.label} at (${ix.x}, ${ix.y})`).join(", ")}`
      );
    }
  } else if (plot?.mode === "2d") {
    lines.push(`2D Surface Range: z in [${plot.z_min}, ${plot.z_max}]`);
  }

  if (params.integralSummary) {
    lines.push(
      `Active Shaded Definite Integral [${params.integralSummary.a.toFixed(2)}, ${params.integralSummary.b.toFixed(2)}]: Net Area = ${params.integralSummary.netArea.toFixed(3)} (+Above: ${params.integralSummary.positiveArea.toFixed(3)}, -Below: ${params.integralSummary.negativeArea.toFixed(3)})`
    );
  }

  return lines.join("\n");
}

export function buildMathCoachStarters(params: {
  formula: string;
  result: MathLabPlotResult | null;
  integralSummary: ShadedIntegralSummary | null;
}): MathCoachStarterChip[] {
  const f = params.formula.trim() || "this formula";
  const chips: MathCoachStarterChip[] = [];
  const analysis = params.result?.analysis;
  const plot = params.result?.plot;

  if (plot?.mode === "2d") {
    chips.push({
      id: "surface-shape",
      label: "Explain contour & −∇f arrows",
      prompt: `Explain intuitively what the contour level curves and steepest-descent (−∇f) arrows reveal about ${f}.`,
    });
  } else if (analysis?.derivatives?.length) {
    chips.push({
      id: "deriv-extrema",
      label: "Connect f'(x) to peaks & valleys",
      prompt: `Walk me through how the derivative (${analysis.derivatives[0].expr}) explains where ${f} rises, falls, and hits extrema.`,
    });
  }

  if (params.integralSummary) {
    chips.push({
      id: "area-meaning",
      label: `Why is net area ${params.integralSummary.netArea.toFixed(2)}?`,
      prompt: `Explain geometrically why the definite integral of ${f} over [${params.integralSummary.a.toFixed(2)}, ${params.integralSummary.b.toFixed(2)}] yields net area ${params.integralSummary.netArea.toFixed(3)}.`,
    });
  } else if (analysis?.integral) {
    chips.push({
      id: "antideriv",
      label: "Geometric meaning of ∫f(x)dx",
      prompt: `Give me an intuitive geometric interpretation of the antiderivative (${analysis.integral}) for ${f}.`,
    });
  }

  if (plot?.intersections?.length) {
    chips.push({
      id: "intersections",
      label: "Solve the curve intersections",
      prompt: `Show step-by-step how to find where ${f} crosses the comparison curve(s) around (${plot.intersections[0].x}, ${plot.intersections[0].y}).`,
    });
  }

  chips.push(
    {
      id: "real-world",
      label: "Where does this appear in the real world?",
      prompt: `What real-world system in physics, ML, or engineering is modeled by ${f}?`,
    },
    {
      id: "quiz-me",
      label: "Quiz me with 1 intuition check",
      prompt: `Ask me one crisp Socratic question about ${f} without spoiling the answer so I can test my intuition.`,
    }
  );

  return chips.slice(0, 5);
}
