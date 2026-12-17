import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCodexRemixPrompts,
  buildCodexSectionAthenaRequest,
  buildPlayChallengeAthenaRequest,
  buildPlayLabBriefAthenaRequest,
  buildShowMeBeatAthenaRequest,
} from "../src/core/loreAthenaHelpers.ts";

describe("buildPlayChallengeAthenaRequest", () => {
  it("opens in Hints mode before unlock and Direct mode after unlock", () => {
    const hintReq = buildPlayChallengeAthenaRequest({
      factoryId: "calculus",
      factoryName: "Visual Calculus & Change",
      title: "Shrink Δx Below 0.05",
      hint: "Drag the secant slider near zero.",
      achieved: false,
    });
    assert.equal(hintReq.revealAnswer, false);
    assert.equal(hintReq.factoryId, "calculus");
    assert.equal(hintReq.topic, "Shrink Δx Below 0.05");
    assert.ok(hintReq.prompt?.includes("Socratic nudge"));
    assert.ok(hintReq.contextText?.includes("Visual Calculus & Change"));

    const whyReq = buildPlayChallengeAthenaRequest({
      factoryId: "calculus",
      factoryName: "Visual Calculus & Change",
      title: "Shrink Δx Below 0.05",
      hint: "Drag the secant slider near zero.",
      achieved: true,
    });
    assert.equal(whyReq.revealAnswer, true);
    assert.ok(whyReq.prompt?.includes("explain intuitively why"));
    assert.ok(whyReq.contextText?.includes("Discovered"));
  });
});

describe("buildShowMeBeatAthenaRequest", () => {
  it("embeds demo title, step badge, headline, narration, and takeaway", () => {
    const req = buildShowMeBeatAthenaRequest({
      factoryId: "calculus",
      demoTitle: "Shrink Δx Into the Instantaneous Tangent",
      beatBadge: "Step 2 · Energy Peak",
      beatHeadline: "Secant converges to tangent slope",
      beatBubble: "The two points coalesce smoothly.",
      beatTakeaway: "Derivatives measure instantaneous local rate.",
    });
    assert.equal(req.revealAnswer, true);
    assert.equal(req.topic, "Secant converges to tangent slope");
    assert.ok(req.contextText?.includes("Demo: Shrink Δx Into the Instantaneous Tangent"));
    assert.ok(req.contextText?.includes("Step: Step 2 · Energy Peak"));
    assert.ok(req.contextText?.includes("Why It Matters: Derivatives measure instantaneous local rate."));
  });
});

describe("buildPlayLabBriefAthenaRequest", () => {
  it("includes lab title, models text, tryFirst, and optional paired unit", () => {
    const req = buildPlayLabBriefAthenaRequest({
      factoryId: "music",
      title: "Harmonic Series & Timbre",
      whatItModels: "Overtones as integer frequency multiples.",
      tryFirst: "Toggle odd harmonics only for clarinet flavor.",
      pairedUnitTitle: "Overtone Physics",
    });
    assert.equal(req.revealAnswer, true);
    assert.equal(req.topic, "Harmonic Series & Timbre");
    assert.ok(req.contextText?.includes("What It Models: Overtones as integer frequency multiples."));
    assert.ok(req.contextText?.includes("Paired Codex Unit: Overtone Physics"));
  });
});

describe("buildCodexRemixPrompts", () => {
  it("returns 3 domain-generic prompts without chemistry-only leaks", () => {
    const remixes = buildCodexRemixPrompts({
      factoryName: "Visual Calculus & Change",
      chapterTitle: "Secants to Instantaneous Tangents",
      keyTakeaway: "Shrinking Δx turns average slope into instantaneous slope.",
    });
    assert.equal(remixes.length, 3);
    for (const r of remixes) {
      assert.ok(r.prompt.includes("Secants to Instantaneous Tangents"));
      assert.ok(r.prompt.includes("Visual Calculus & Change"));
      assert.ok(r.contextText.includes("Core Takeaway: Shrinking Δx turns average slope into instantaneous slope."));
      assert.equal(/molecules|orbital/i.test(r.prompt), false);
    }
  });
});

describe("buildCodexSectionAthenaRequest", () => {
  it("strips numeric prefixes, bounds excerpt length, and opens in Direct mode", () => {
    const longBody = "x".repeat(900);
    const req = buildCodexSectionAthenaRequest({
      factoryId: "music",
      factoryName: "Music Theory & Acoustics",
      chapterTitle: "Just Intonation",
      sectionHeading: "2. The Pythagorean Comma",
      sectionBody: longBody,
      keyTakeaway: "Pure fifths never close an octave circle cleanly.",
    });
    assert.equal(req.revealAnswer, true);
    assert.equal(req.topic, "The Pythagorean Comma");
    assert.ok(req.prompt?.includes('"The Pythagorean Comma"'));
    assert.ok((req.contextText?.length || 0) < 820);
  });
});
