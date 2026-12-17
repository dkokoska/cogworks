import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildShowMeContext,
  canGraphCardFormula,
  matchBestToyDemo,
  shouldShowCodexLink,
} from "../src/core/provingShowMe.ts";

describe("matchBestToyDemo", () => {
  it("matches calculus secant/tangent card to calculus-slope demo", () => {
    const demo = matchBestToyDemo({
      factoryId: "calculus",
      unitId: "calc1-limits",
      topic: "Secant -> Tangent Transition",
      question: "Visually, how does a secant line turn into a tangent line?",
      answer: "Slide the second point infinitely close toward x until the chord aligns cleanly with local curve tilt.",
    });
    assert.ok(demo);
    assert.equal(demo.id, "calculus-slope");
    assert.equal(demo.tab, "slope-lab");
  });

  it("matches calculus gradient card to calculus-gradient demo", () => {
    const demo = matchBestToyDemo({
      factoryId: "calculus",
      unitId: "calc6-gradients",
      topic: "2D Gradient Descent",
      question: "Which way does the hiker step along contours?",
      answer: "Follow steepest ascent or descent along gradient vectors.",
    });
    assert.ok(demo);
    assert.equal(demo.id, "calculus-gradient");
    assert.equal(demo.tab, "gradient-lab");
  });

  it("falls back cleanly when no keyword overlaps and returns null when studio has no demos", () => {
    const fallback = matchBestToyDemo({
      factoryId: "calculus",
      topic: "Unrelated zzz",
      question: "qqq",
      answer: "rrr",
    });
    assert.ok(fallback);
    assert.equal(fallback.factoryId, "calculus");

    const none = matchBestToyDemo({
      factoryId: "nonexistent-studio",
      topic: "Anything",
      question: "Q",
      answer: "A",
    });
    assert.equal(none, null);
  });
});

describe("canGraphCardFormula", () => {
  it("accepts plottable algebraic and equation formulas", () => {
    assert.equal(canGraphCardFormula("calculus", "f(x) = x^2"), true);
    assert.equal(canGraphCardFormula("calculus", "y = sin(x) / x"), true);
    assert.equal(canGraphCardFormula("physics", "E = m*c^2"), true);
  });

  it("rejects SMILES, arrow/limit-only notation, empty strings, and plain prose", () => {
    assert.equal(canGraphCardFormula("orgo", "CC(=O)O"), false);
    assert.equal(canGraphCardFormula("calculus", "lim_(Δx -> 0) Δy/Δx"), false);
    assert.equal(canGraphCardFormula("calculus", ""), false);
    assert.equal(canGraphCardFormula("calculus", "Think about instantaneous slope"), false);
  });
});

describe("buildShowMeContext", () => {
  it("builds deterministic contextKey, embeds card details, and returns 4 walkthrough chips", () => {
    const ctx1 = buildShowMeContext({
      id: "Card #12",
      source: "flashcard",
      factoryId: "calculus",
      unitId: "calc1-limits",
      topic: "Secant -> Tangent Transition",
      question: "Visually, how does a secant line turn into a tangent line?",
      answer: "Slide x + Δx toward x until Δx -> 0.",
      hint: "Shrink Δx",
      formulaOrSmiles: "lim_(Δx -> 0) Δy/Δx",
      userAttempt: "You zoom in until it looks flat",
    });
    const ctx2 = buildShowMeContext({
      id: "Card #12",
      source: "flashcard",
      factoryId: "calculus",
      topic: "Secant -> Tangent Transition",
      question: "Visually, how does a secant line turn into a tangent line?",
      answer: "Slide x + Δx toward x until Δx -> 0.",
    });

    assert.equal(ctx1.contextKey, ctx2.contextKey);
    assert.equal(ctx1.contextKey, "showme-calculus-flashcard-card-12");
    assert.ok(ctx1.contextText.includes("Visually, how does a secant line turn into a tangent line?"));
    assert.ok(ctx1.contextText.includes("Slide x + Δx toward x until Δx -> 0."));
    assert.ok(ctx1.contextText.includes("Key Formula / Takeaway: lim_(Δx -> 0) Δy/Δx"));
    assert.ok(ctx1.contextText.includes("Card Hint: Shrink Δx"));
    assert.ok(ctx1.contextText.includes("Learner's Attempt: You zoom in until it looks flat"));
    assert.equal(ctx1.chips.length, 4);
    assert.ok(ctx1.chips.every((c) => c.trim().length > 0));
  });
});

describe("shouldShowCodexLink", () => {
  it("returns true only for Lore studios with a specific unitId", () => {
    assert.equal(shouldShowCodexLink("calculus", "calc1-limits"), true);
    assert.equal(shouldShowCodexLink("calculus", "ALL"), false);
    assert.equal(shouldShowCodexLink("calculus", ""), false);
    assert.equal(shouldShowCodexLink("calculus", undefined), false);
    assert.equal(shouldShowCodexLink("cissp", "cissp-d1"), false);
    assert.equal(shouldShowCodexLink("mathlab", "unit-1"), false);
  });
});
