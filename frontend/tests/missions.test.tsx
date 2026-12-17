import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { DeepDiveDossier } from "../src/core/types";
import { formatElapsedClock } from "../src/core/components/ExamStudyTools";
import {
  buildFrontierCoachContextText,
  buildFrontierCoachStarters,
} from "../src/factories/deepdive/helpers";

const SAMPLE_DOSSIER: DeepDiveDossier = {
  id: 1,
  slug: "riemann-hypothesis",
  title: "The Riemann Hypothesis",
  subtitle: "Where Prime Numbers Turn Into Quantum Harmonics",
  tagline: "Connecting nontrivial zeta zeros on Re(s) = 1/2 to the prime staircase.",
  accent_color: "#06b6d4",
  is_builtin: true,
  has_riemann_lab: true,
  visualizer_kind: "riemann",
  why_now: [
    {
      badge: "Number Theory",
      title: "Tightest Prime Error Bound",
      detail: "Equivalent to sqrt(x) log(x) deviation from Li(x).",
    },
  ],
  depth_ladder: {
    intuition: {
      heading: "Music of the Primes",
      summary: "Zeros act like harmonic waves sculpting prime jumps.",
      body: "Each non-trivial zero contributes a wave over log(x).",
    },
    college: {
      heading: "Analytic Continuation & Functional Equation",
      summary: "Extending sum 1/n^s past Re(s) > 1.",
      body: "Reflection across s -> 1 - s reveals critical strip symmetry.",
    },
    frontier: {
      heading: "Hilbert–Pólya & Zero Density",
      summary: "Hunting a self-adjoint operator matching GUE spacings.",
      body: "Montgomery–Odlyzko pair correlation aligns with random Hermitian matrices.",
    },
  },
  key_formulas: [
    {
      label: "Euler Product Formula",
      latex: "\\zeta(s) = \\prod_p (1 - p^{-s})^{-1}",
      note: "Bridges primes p directly to the analytic zeta function.",
    },
  ],
  lore_links: [
    { factory_id: "calculus", tab: "codex", title: "Calculus", reason: "Complex series & limits" },
  ],
  milestones: [],
  notes: [
    {
      id: "n1",
      heading: "Guth–Maynard Zero Density Bound",
      source_label: "arxiv.org",
      body: "Improves zero density estimates near Re(s)=3/4.",
      takeaway: "Sharpens prime gap bounds in short intervals.",
      model_used: "offline",
      created_at: "2026-12-17T00:00:00Z",
    },
  ],
};

describe("Missions Wing helpers", () => {
  it("formats elapsed exam pace clocks cleanly", () => {
    assert.equal(formatElapsedClock(0), "0:00");
    assert.equal(formatElapsedClock(9), "0:09");
    assert.equal(formatElapsedClock(72), "1:12");
    assert.equal(formatElapsedClock(125), "2:05");
  });

  it("builds Frontier Coach context with active Depth Ladder tier, equations, and drops", () => {
    const ctx = buildFrontierCoachContextText(SAMPLE_DOSSIER, "frontier");
    assert.ok(ctx.includes("The Riemann Hypothesis"));
    assert.ok(ctx.includes("Tier 3 · Research Frontier"));
    assert.ok(ctx.includes("Montgomery–Odlyzko"));
    assert.ok(ctx.includes("Euler Product Formula"));
    assert.ok(ctx.includes("Guth–Maynard Zero Density Bound"));
  });

  it("builds targeted 1-click Frontier Coach starter chips", () => {
    const starters = buildFrontierCoachStarters(SAMPLE_DOSSIER, "college");
    assert.equal(starters.length, 4);
    assert.ok(starters.some((s) => s.label.includes("Tier 2 · College Math")));
    assert.ok(starters.some((s) => s.label.includes("Euler Product Formula")));
  });
});
