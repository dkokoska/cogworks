import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildAthenaDrawerContext,
  buildAthenaNoteHeading,
  buildAthenaTranscriptForCodex,
} from "../src/core/athenaDrawer.ts";
import type { FactoryInfo } from "../src/core/types.ts";

const SAMPLE_CALCULUS: FactoryInfo = {
  id: "calculus",
  name: "Visual Calculus & Change",
  subtitle: "Derivatives, Integrals & Gradients",
  domain: "Math · Change & Optimization",
  description: "",
  accent_color: "#6366f1",
  icon: "activity",
  wing: "lore",
  status: "active",
  tags: [],
  highlights: [],
  has_playbook: true,
  has_portable: true,
  metrics: {},
};

const SAMPLE_MATHLAB: FactoryInfo = {
  ...SAMPLE_CALCULUS,
  id: "mathlab",
  name: "Formula & Graph Workbench",
  subtitle: "1D Curves & 2D Contours",
  wing: "forge",
};

const SAMPLE_CISSP: FactoryInfo = {
  ...SAMPLE_CALCULUS,
  id: "cissp",
  name: "CISSP Mastery Studio",
  subtitle: "8-Domain Adaptive CAT Exam",
  wing: "missions",
};

describe("buildAthenaDrawerContext", () => {
  it("builds Hub context cleanly when no active factory is open", () => {
    const ctx = buildAthenaDrawerContext({ activeFactory: null });
    assert.equal(ctx.factoryId, "hub");
    assert.equal(ctx.contextKey, "athena-drawer-hub");
    assert.equal(ctx.scopeLabel, "Curiosity Factory Hub");
    assert.equal(ctx.topic, "CogWorks Curiosity Factory");
    assert.equal(ctx.canOpenFullTab, false);
    assert.equal(ctx.chips.length, 4);
    assert.ok(ctx.contextText.includes("Curiosity Factory Hub"));
  });

  it("builds scoped Lore studio context with active tab and allows Atlas & Athena jump", () => {
    const ctx = buildAthenaDrawerContext({
      activeFactory: SAMPLE_CALCULUS,
      activeTabLabel: "Slope & Tangents",
    });
    assert.equal(ctx.factoryId, "calculus");
    assert.equal(ctx.contextKey, "athena-drawer-calculus");
    assert.equal(ctx.scopeLabel, "Visual Calculus & Change · Slope & Tangents");
    assert.equal(ctx.topic, "Visual Calculus & Change: Slope & Tangents");
    assert.equal(ctx.canOpenFullTab, true);
    assert.ok(ctx.contextText.includes("Studio: Visual Calculus & Change"));
    assert.ok(ctx.contextText.includes("Subtitle: Derivatives, Integrals & Gradients"));
    assert.ok(ctx.contextText.includes("Current View: Slope & Tangents"));
  });

  it("disables full Atlas & Athena tab jump for Forge and Missions studios", () => {
    const forgeCtx = buildAthenaDrawerContext({ activeFactory: SAMPLE_MATHLAB });
    assert.equal(forgeCtx.canOpenFullTab, false);

    const missionCtx = buildAthenaDrawerContext({ activeFactory: SAMPLE_CISSP });
    assert.equal(missionCtx.canOpenFullTab, false);
  });

  it("honors explicit AthenaDrawerRequest overrides", () => {
    const ctx = buildAthenaDrawerContext({
      activeFactory: SAMPLE_CALCULUS,
      activeTabLabel: "Codex",
      request: {
        factoryId: "calculus",
        topic: "Secant Line",
        contextText: 'Highlighted excerpt: "Secant Line"',
      },
    });
    assert.equal(ctx.topic, "Secant Line");
    assert.ok(ctx.contextText.includes('Highlighted excerpt: "Secant Line"'));
  });
});

describe("buildAthenaNoteHeading", () => {
  it("prefers concise user question and falls back to topic or chapterTitle", () => {
    assert.equal(
      buildAthenaNoteHeading({
        userQuestion: "  Why does   the tangent   flatten? ",
        topic: "Limits",
        chapterTitle: "Secants",
      }),
      "Athena Note: Why does the tangent flatten?"
    );

    const longQuestion = "x".repeat(120);
    assert.equal(
      buildAthenaNoteHeading({
        userQuestion: longQuestion,
        topic: "Chain Rule Gears",
      }),
      "Athena Note: Chain Rule Gears"
    );

    assert.equal(
      buildAthenaNoteHeading({ chapterTitle: "Integrals" }),
      "Athena Note: Integrals"
    );
    assert.equal(buildAthenaNoteHeading({}), "Athena Study Note");
  });
});

describe("buildAthenaTranscriptForCodex", () => {
  it("formats turns cleanly and caps oversized transcripts by keeping most recent turns", () => {
    const empty = buildAthenaTranscriptForCodex([{ role: "user", content: "   " }]);
    assert.equal(empty, "");

    const formatted = buildAthenaTranscriptForCodex(
      [
        { role: "user", content: "What is a secant?" },
        { role: "assistant", content: "A line cutting two points on a curve." },
      ],
      "Limits"
    );
    assert.ok(formatted.startsWith("### Topic: Limits"));
    assert.ok(formatted.includes("**Question:** What is a secant?"));
    assert.ok(formatted.includes("**Athena:** A line cutting two points on a curve."));

    const hugeMsgs = Array.from({ length: 10 }, (_, idx) => ({
      role: idx % 2 === 0 ? "user" : "assistant",
      content: `Turn-${idx} ` + "a".repeat(2500),
    }));
    const capped = buildAthenaTranscriptForCodex(hugeMsgs, "Big Topic");
    assert.ok(capped.length <= 11500);
    assert.ok(capped.includes("Turn-9"));
    assert.equal(capped.includes("Turn-0"), false);
  });
});
