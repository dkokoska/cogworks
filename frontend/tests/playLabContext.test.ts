import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildPlayLabBriefData,
  findPairedCodexChapter,
  rankLabConcepts,
  resolveStartPlayTab,
} from "../src/core/playLabContext.ts";

describe("resolveStartPlayTab", () => {
  it("prefers lastPlayTab, then featuredTab, then first tab", () => {
    const tabs = ["wave-lab", "double-slit", "circuit-lab"];
    assert.equal(resolveStartPlayTab(tabs, "circuit-lab", "wave-lab"), "circuit-lab");
    assert.equal(resolveStartPlayTab(tabs, null, "wave-lab"), "wave-lab");
    assert.equal(resolveStartPlayTab(tabs, "missing-tab", "double-slit"), "double-slit");
    assert.equal(resolveStartPlayTab(tabs, null, "missing-featured"), "wave-lab");
    assert.equal(resolveStartPlayTab([], null, "wave-lab"), null);
  });
});

describe("findPairedCodexChapter", () => {
  const sampleChapters: any[] = [
    {
      id: "ch0",
      unitId: "u0",
      chapterNum: 0,
      code: "Ch 0",
      title: "Start Here",
      subtitle: "Intro",
      accent: "#06b6d4",
      readMinutes: 3,
      hook: "Intro hook",
      keyTakeaway: "Intro takeaway",
      sections: [],
    },
    {
      id: "ch1",
      unitId: "u1",
      chapterNum: 1,
      code: "Ch 1",
      title: "Standing Waves & Interference",
      subtitle: "Double-slit photons & nodes",
      accent: "#06b6d4",
      readMinutes: 5,
      hook: "Particles behave like interfering waves until measured.",
      keyTakeaway: "Born rule gives detection probabilities.",
      labId: "lab-1",
      labTitle: "Lab 1: Standing Waves",
      sections: [
        {
          id: "s1",
          heading: "Box Walls",
          body: "...",
          links: [
            {
              label: "Launch n=3 wave",
              description: "Inspect three half-waves in a 1D well.",
              kind: "sandbox",
              action: { tab: "wave-lab" },
            },
          ],
        },
      ],
    },
    {
      id: "ch2",
      unitId: "u2",
      chapterNum: 2,
      code: "Ch 2",
      title: "Tunneling Barriers",
      subtitle: "Evanescent waves",
      accent: "#06b6d4",
      readMinutes: 5,
      hook: "Quantum waves leak past finite barriers.",
      keyTakeaway: "Transmission decays exponentially with barrier thickness.",
      sections: [],
    },
  ];

  it("matches explicit action.tab links first and skips Chapter 0", () => {
    const ch = findPairedCodexChapter(sampleChapters, "wave-lab");
    assert.equal(ch?.id, "ch1");
    assert.equal(ch?.chapterNum, 1);
    assert.equal(ch?.firstSandboxHint, "Inspect three half-waves in a 1D well.");
  });

  it("falls back to keyword overlap when no explicit link matches the lab tab", () => {
    const ch = findPairedCodexChapter(
      sampleChapters,
      "double-slit",
      undefined,
      "Double-Slit Photons",
      "Fire single photons & collapse interference"
    );
    assert.equal(ch?.id, "ch1");
  });
});

describe("buildPlayLabBriefData & rankLabConcepts", () => {
  it("builds What It Models and Try This First cleanly across signals", () => {
    const brief = buildPlayLabBriefData({
      factoryId: "quantum",
      activeTab: "wave-lab",
      tabLabel: "Wave & Tunneling",
      tabTagline: "Standing wavefunctions",
      curiosity: {
        whyItMatters: "Why",
        powers: [],
        featuredToy: {
          label: "Try Tunneling Lab",
          tab: "wave-lab",
          demoId: "quantum-tunnel",
          teaser: "Send quantum waves straight through impossible energy barriers",
        },
        rabbitHoles: [
          {
            title: "Send a Particle Through a Wall",
            why: "Watch evanescent waves leak through a barrier",
            tab: "wave-lab",
            demoId: "quantum-tunnel",
          },
        ],
        sandboxLabels: {
          "wave-lab": {
            title: "Quantum Wave & Tunneling",
            detail: "Simulated standing waves and barrier tunneling transmission",
          },
        },
      },
      pairedChapter: {
        id: "ch1",
        chapterNum: 1,
        title: "Waves",
        subtitle: "Sub",
        hook: "Why quantized waves trap particles.",
        keyTakeaway: "Takeaway",
      },
    });

    assert.equal(brief.isFeatured, true);
    assert.equal(brief.title, "Quantum Wave & Tunneling");
    assert.match(brief.tryFirst, /Send a Particle Through a Wall/);
    assert.match(brief.whatItModels, /^Simulate standing waves/);
  });

  it("ranks concepts mentioned in context text first", () => {
    const concepts: any[] = [
      { id: "1", term: "Hamiltonian", category: "QM", explanation: "Total energy", aliases: [] },
      { id: "2", term: "Tunneling", category: "QM", explanation: "Barrier leak", aliases: ["tunnel"] },
      { id: "3", term: "Superposition", category: "QM", explanation: "Combined states", aliases: [] },
    ];
    const ranked = rankLabConcepts(concepts, "Watch quantum waves tunnel through energy barriers", 2);
    assert.equal(ranked.length, 2);
    assert.equal(ranked[0].term, "Tunneling");
  });
});
