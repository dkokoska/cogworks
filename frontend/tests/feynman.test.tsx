import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { FeynmanConceptPrompt, FeynmanPersona, FeynmanSession } from "../src/core/types";
import {
  buildSparringContextText,
  buildSparringStarters,
  filterConceptPrompts,
  filterFeynmanSessions,
  getCodexChaptersForFactory,
  getPassDeltaSummary,
  getPromptDomains,
} from "../src/factories/feynman/helpers";

const SAMPLE_PERSONA: FeynmanPersona = {
  id: "skeptical_engineer",
  label: "Skeptical Engineer",
  tagline: "Tests edge cases, scaling bottlenecks, boundary conditions & failure modes",
  voice: "Pragmatic, quantitative, asks where your analogy breaks under stress.",
  accent: "#38bdf8",
};

function makeSession(overrides: Partial<FeynmanSession> = {}): FeynmanSession {
  return {
    id: 10,
    slug: "quantum-tunneling",
    concept_title: "Why Quantum Tunneling Passes Walls",
    source_factory_id: "quantum",
    audience_persona: "curious_kid",
    user_explanation: "A particle behaves like a wave whose tail decays through a thin barrier.",
    revision_count: 1,
    audit: {
      clarity_summary: "Strong wave metaphor; tighten boundary decay.",
      what_landed: ["Uses a continuous wave model rather than a classical marble."],
      hand_waving: [
        {
          phrase: "essentially decays through",
          issue: "'essentially' compresses the exponential attenuation step.",
          probe: "Why doesn't the amplitude drop to zero inside the wall?",
        },
      ],
      hidden_assumptions: ["Assumes barrier height stays finite rather than infinite."],
      follow_up_questions: [
        "[Curious 12-Year-Old] What happens when the barrier doubles in thickness?",
      ],
      lore_jumps: [],
      next_challenge: "Explain how barrier thickness controls exponential transmission odds.",
    },
    history: [
      {
        revision: 1,
        persona: "curious_kid",
        explanation: "A particle behaves like a wave whose tail decays through a thin barrier.",
        clarity_summary: "Strong wave metaphor; tighten boundary decay.",
        hand_waving_count: 1,
        created_at: "2026-12-17T10:00:00Z",
      },
    ],
    model_used: "offline-feynman",
    is_builtin: false,
    ...overrides,
  };
}

describe("Feynman Teach-Back Studio helpers", () => {
  it("builds rich in-character sparring context without numeric grades", () => {
    const sess = makeSession();
    const ctx = buildSparringContextText({
      conceptTitle: sess.concept_title,
      explanation: sess.user_explanation,
      persona: SAMPLE_PERSONA,
      audit: sess.audit,
    });
    assert.ok(ctx.includes("Skeptical Engineer"));
    assert.ok(ctx.includes(SAMPLE_PERSONA.voice));
    assert.ok(ctx.includes("ZERO grades"));
    assert.ok(ctx.includes("essentially decays through"));
    assert.ok(ctx.includes("Assumes barrier height stays finite"));
    assert.ok(ctx.includes("continuous wave") || ctx.includes(sess.user_explanation));
  });

  it("extracts gap starter chips from audit and falls back cleanly without an audit", () => {
    const sess = makeSession();
    const chips = buildSparringStarters({
      conceptTitle: sess.concept_title,
      persona: SAMPLE_PERSONA,
      audit: sess.audit,
    });
    assert.ok(chips.some((c) => c.kind === "hand_wave" && c.label.includes("essentially decays")));
    assert.ok(chips.some((c) => c.kind === "assumption"));
    assert.ok(chips.some((c) => c.kind === "followup"));

    const fallbackChips = buildSparringStarters({
      conceptTitle: "Eigenvalues",
      persona: SAMPLE_PERSONA,
      audit: undefined,
    });
    assert.equal(fallbackChips.length, 2);
    assert.ok(fallbackChips.every((c) => c.kind === "persona"));
  });

  it("filters Clarity Log sessions by query, persona, and clarity status", () => {
    const cleanSess = makeSession({
      id: 1,
      concept_title: "Why Gradient Descent Zig-Zags",
      audience_persona: "skeptical_engineer",
      source_factory_id: "ml",
      audit: {
        ...makeSession().audit,
        hand_waving: [],
      },
    });
    const roughSess = makeSession({
      id: 2,
      concept_title: "How Action Potentials Fire",
      audience_persona: "curious_kid",
      source_factory_id: "neuro",
    });
    const list = [cleanSess, roughSess];

    assert.equal(filterFeynmanSessions(list, { query: "", persona: "all", status: "all" }).length, 2);
    assert.equal(filterFeynmanSessions(list, { query: "neuro", persona: "all", status: "all" }).length, 1);
    assert.equal(filterFeynmanSessions(list, { query: "", persona: "skeptical_engineer", status: "all" }).length, 1);
    assert.deepEqual(
      filterFeynmanSessions(list, { query: "", persona: "all", status: "clean" }).map((s) => s.id),
      [1]
    );
    assert.deepEqual(
      filterFeynmanSessions(list, { query: "", persona: "all", status: "needs_tightening" }).map((s) => s.id),
      [2]
    );
  });

  it("computes multi-pass hand-wave delta accurately regardless of history ordering", () => {
    const improvedSess = makeSession({
      revision_count: 3,
      audit: { ...makeSession().audit, hand_waving: [] },
      history: [
        {
          revision: 3,
          persona: "skeptical_engineer",
          explanation: "Pass 3 clean",
          clarity_summary: "Clean pass",
          hand_waving_count: 0,
          created_at: "2026-12-17T12:00:00Z",
        },
        {
          revision: 2,
          persona: "curious_kid",
          explanation: "Pass 2",
          clarity_summary: "1 flag left",
          hand_waving_count: 1,
          created_at: "2026-12-17T11:00:00Z",
        },
        {
          revision: 1,
          persona: "curious_kid",
          explanation: "Pass 1",
          clarity_summary: "3 flags",
          hand_waving_count: 3,
          created_at: "2026-12-17T10:00:00Z",
        },
      ],
    });
    const delta = getPassDeltaSummary(improvedSess);
    assert.equal(delta.passCount, 3);
    assert.equal(delta.firstFlags, 3);
    assert.equal(delta.latestFlags, 0);
    assert.equal(delta.improved, true);
    assert.equal(delta.isClean, true);
  });

  it("surfaces all 18 concept prompt domains without slicing", () => {
    const prompts: FeynmanConceptPrompt[] = Array.from({ length: 18 }, (_, i) => ({
      id: `p-${i}`,
      concept_title: `Concept ${i + 1}`,
      factory_id: "ml",
      tab: "opt-lab",
      domain: i < 6 ? "AI Stack" : i < 12 ? "Foundations" : "Chem & Bio",
      nudge: "Explain without buzzwords.",
    }));

    assert.deepEqual(getPromptDomains(prompts), ["All", "AI Stack", "Foundations", "Chem & Bio"]);
    assert.equal(filterConceptPrompts(prompts, "All").length, 18);
    assert.equal(filterConceptPrompts(prompts, "Foundations").length, 6);
    assert.ok(getCodexChaptersForFactory("ml").length >= 1);
  });
});
