import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildAthenaDrawerContext } from "../src/core/athenaDrawer.ts";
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
    assert.equal(ctx.scopeLabel, "Curiosity Studio Hub");
    assert.equal(ctx.topic, "CogWorks Curiosity Studio");
    assert.equal(ctx.canOpenFullTab, false);
    assert.equal(ctx.chips.length, 4);
    assert.ok(ctx.contextText.includes("Curiosity Studio Hub"));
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
