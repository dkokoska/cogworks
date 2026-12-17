import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { MathLabPlotResult, MathLabPreset, MathLabWorksheet } from "../src/core/types";
import {
  buildMathCoachContextText,
  buildMathCoachStarters,
  computeShadedIntegral,
  computeTangentLine,
  filterMathLabWorksheets,
  filterPresetsByTag,
  getCodexChaptersForFactory,
  getPresetCategories,
  inferDefaultLoreStudioForFormula,
} from "../src/factories/mathlab/helpers";

describe("Formula Graph Workbench (mathlab) helpers", () => {
  it("computes shaded definite integral positive, negative, and net area accurately", () => {
    // Linear f(x) = x over [-2, 2] -> +Area = 2, -Area = 2, Net = 0
    const linearPts = Array.from({ length: 41 }, (_, i) => {
      const x = -2 + i * 0.1;
      return { x, y: x };
    });
    const zeroCross = computeShadedIntegral(linearPts, -2, 2);
    assert.ok(zeroCross !== null);
    assert.ok(Math.abs(zeroCross.positiveArea - 2) < 1e-3);
    assert.ok(Math.abs(zeroCross.negativeArea - 2) < 1e-3);
    assert.ok(Math.abs(zeroCross.netArea) < 1e-3);

    // Constant f(x) = 3 over [1, 4] -> Net = 9
    const constPts = [
      { x: 0, y: 3 },
      { x: 2.5, y: 3 },
      { x: 5, y: 3 },
    ];
    const rect = computeShadedIntegral(constPts, 1, 4);
    assert.ok(rect !== null);
    assert.ok(Math.abs(rect.netArea - 9) < 1e-4);
  });

  it("computes live tangent line equation cleanly", () => {
    const quadPts = Array.from({ length: 41 }, (_, i) => {
      const x = -2 + i * 0.2;
      return { x, y: x * x, dy: 2 * x };
    });
    const tan = computeTangentLine(quadPts, 2.0);
    assert.ok(tan !== null);
    assert.equal(tan.x0, 2);
    assert.equal(tan.slope, 4);
    assert.equal(tan.intercept, -4);
    assert.equal(tan.equationText, "T(x) = 4.00x − 4.00");
  });

  it("filters saved worksheets by title, formula, notes, and comparison curves", () => {
    const list: MathLabWorksheet[] = [
      {
        id: 1,
        title: "Damped Oscillator",
        formula: "f(x) = a*sin(b*x)",
        extra_formulas: ["g(x) = 0.2*x"],
        params: { a: 1.5, b: 2.0 },
        notes: "Watch decay envelope",
        x_min: -4,
        x_max: 4,
        y_min: -2,
        y_max: 2,
      },
      {
        id: 2,
        title: "Cubic Roots",
        formula: "f(x) = x^3 - 3x",
        extra_formulas: [],
        params: {},
        notes: "Local extrema at +-1",
        x_min: -3.5,
        x_max: 3.5,
        y_min: -6,
        y_max: 6,
      },
    ];

    assert.equal(filterMathLabWorksheets(list, "").length, 2);
    assert.deepEqual(
      filterMathLabWorksheets(list, "envelope").map((w) => w.id),
      [1]
    );
    assert.deepEqual(
      filterMathLabWorksheets(list, "0.2*x").map((w) => w.id),
      [1]
    );
    assert.deepEqual(
      filterMathLabWorksheets(list, "extrema").map((w) => w.id),
      [2]
    );
  });

  it("supports preset category filtering, Lore studio inference, and Coach context", () => {
    const presets: MathLabPreset[] = [
      {
        id: "a",
        title: "Cubic",
        formula: "f(x) = x^3",
        tag: "1D Curve",
        x_min: -3,
        x_max: 3,
        y_min: -6,
        y_max: 6,
        note: "",
      },
      {
        id: "b",
        title: "Sigmoid",
        formula: "f(x) = 1 / (1 + exp(-k*(x - c)))",
        tag: "Live Sliders",
        x_min: -6,
        x_max: 6,
        y_min: -0.2,
        y_max: 1.2,
        note: "",
      },
    ];

    assert.deepEqual(getPresetCategories(presets), ["All", "1D Curve", "Live Sliders"]);
    assert.equal(filterPresetsByTag(presets, "Live Sliders").length, 1);
    assert.equal(inferDefaultLoreStudioForFormula("f(x) = 1 / (1 + exp(-k*(x - c)))"), "ml");
    assert.equal(inferDefaultLoreStudioForFormula("L(x, y) = 0.05 x^2 + 5 y^2", "2d"), "ml");
    assert.equal(inferDefaultLoreStudioForFormula("f(x) = exp(-(x - m)^2 / (2*s^2))"), "probstats");
    assert.ok(getCodexChaptersForFactory("calculus").length >= 1);

    const mockResult: MathLabPlotResult = {
      analysis: {
        parsed: true,
        kind: "function_def",
        normalized_latex: "x^3 - 3x",
        simplified: "x^3 - 3*x",
        factored: "x*(x^2 - 3)",
        expanded: "",
        variables: ["x"],
        derivatives: [{ label: "d/dx", expr: "3*x^2 - 3" }],
        integral: "x^4/4 - 3*x^2/2 + C",
        solutions: ["x = -sqrt(3)", "x = 0", "x = sqrt(3)"],
        rule_steps: [],
      },
      plot: {
        mode: "1d",
        var_x: "x",
        var_y: null,
        x_min: -3.5,
        x_max: 3.5,
        y_min: -6,
        y_max: 6,
        points: [],
        roots: [{ x: 0, y: 0 }],
        extrema: [{ x: -1, y: 2 }, { x: 1, y: -2 }],
        grid_size: 0,
        z_grid: [],
        z_min: 0,
        z_max: 0,
        vectors: [],
        intersections: [{ x: 2, y: 2, label: "g(x)" }],
      },
    };

    const ctx = buildMathCoachContextText({
      formula: "f(x) = x^3 - 3x",
      extraFormulas: ["g(x) = x"],
      paramValues: { a: 1.5 },
      bounds: { xMin: -3.5, xMax: 3.5, yMin: -6, yMax: 6 },
      result: mockResult,
      integralSummary: { a: 0, b: 2, netArea: -2, positiveArea: 0.5, negativeArea: 2.5, sampleCount: 21 },
    });
    assert.ok(ctx.includes("3*x^2 - 3"));
    assert.ok(ctx.includes("x^4/4"));
    assert.ok(ctx.includes("a = 1.5"));
    assert.ok(ctx.includes("Net Area = -2.000"));

    const starters = buildMathCoachStarters({
      formula: "f(x) = x^3 - 3x",
      result: mockResult,
      integralSummary: { a: 0, b: 2, netArea: -2, positiveArea: 0.5, negativeArea: 2.5, sampleCount: 21 },
    });
    assert.ok(starters.length >= 4);
    assert.ok(starters.some((s) => s.id === "deriv-extrema"));
    assert.ok(starters.some((s) => s.id === "area-meaning"));
  });
});
