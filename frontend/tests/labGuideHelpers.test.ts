import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  findFirstIncompleteStepIndex,
  findLabForContext,
  getLabStepActionMeta,
} from "../src/core/labGuideHelpers.ts";

describe("getLabStepActionMeta", () => {
  const sampleTabs = [
    { id: "codex", label: "Codex" },
    { id: "bigo-lab", label: "Big-O Race" },
    { id: "drills", label: "Proving Grounds" },
    { id: "atlas", label: "Atlas & Coach" },
  ];

  it("maps codex, drills, atlas, overview, and Play Lab tabs accurately", () => {
    assert.deepEqual(getLabStepActionMeta({ tab: "codex" }, sampleTabs), {
      label: "Open Codex",
      tabId: "codex",
    });
    assert.deepEqual(getLabStepActionMeta({ tab: "drills" }, sampleTabs), {
      label: "Open Proving Grounds",
      tabId: "drills",
    });
    assert.deepEqual(getLabStepActionMeta({ tab: "atlas" }, sampleTabs), {
      label: "Open Atlas & Coach",
      tabId: "atlas",
    });
    assert.deepEqual(getLabStepActionMeta({ tab: "overview" }, sampleTabs), {
      label: "Open Explore Map",
      tabId: "overview",
    });
    assert.deepEqual(getLabStepActionMeta({ tab: "bigo-lab" }, sampleTabs), {
      label: "Open Big-O Race",
      tabId: "bigo-lab",
    });
    assert.deepEqual(getLabStepActionMeta({ tab: "other-lab" }, sampleTabs), {
      label: "Open Play Lab",
      tabId: "other-lab",
    });
    assert.deepEqual(getLabStepActionMeta(undefined, sampleTabs), {
      label: "Jump to Step",
    });
  });
});

describe("findFirstIncompleteStepIndex", () => {
  it("returns the first incomplete step index or 0 when all are completed", () => {
    const steps = [{ id: "s1" }, { id: "s2" }, { id: "s3" }];
    assert.equal(findFirstIncompleteStepIndex(steps, {}), 0);
    assert.equal(findFirstIncompleteStepIndex(steps, { s1: true }), 1);
    assert.equal(findFirstIncompleteStepIndex(steps, { s1: true, s3: true }), 1);
    assert.equal(
      findFirstIncompleteStepIndex(steps, { s1: true, s2: true, s3: true }),
      0
    );
    assert.equal(findFirstIncompleteStepIndex([], {}), 0);
  });
});

describe("findLabForContext", () => {
  const labs = [
    {
      id: "lab-1",
      unit_id: "u1",
      steps: [{ id: "s1", action: { tab: "codex" } }, { id: "s2", action: { tab: "bigo-lab" } }],
    },
    {
      id: "lab-2",
      unit_id: "u2",
      steps: [{ id: "s3", action: { tab: "search-sort-lab" } }],
    },
  ];

  it("prioritizes labId, then unitId, then activeTab, then first lab", () => {
    assert.equal(findLabForContext(labs, { labId: "lab-2", unitId: "u1" }), "lab-2");
    assert.equal(findLabForContext(labs, { unitId: "u2", activeTab: "bigo-lab" }), "lab-2");
    assert.equal(findLabForContext(labs, { activeTab: "search-sort-lab" }), "lab-2");
    assert.equal(findLabForContext(labs, { activeTab: "unknown" }), "lab-1");
    assert.equal(findLabForContext([], { activeTab: "codex" }), "");
  });
});
