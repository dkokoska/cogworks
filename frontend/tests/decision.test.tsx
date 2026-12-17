import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { DecisionCase } from "../src/core/types";
import { DecisionEvMatrixLab } from "../src/factories/decision/components/DecisionEvMatrixLab";
import {
  buildDecisionMemoMarkdown,
  buildPrintableDecisionMemoHtml,
  DECISION_TEMPLATES,
  filterDecisionCases,
} from "../src/factories/decision/helpers";

function makeCase(overrides: Partial<DecisionCase> = {}): DecisionCase {
  return {
    id: 7,
    slug: "monolith-vs-microservices",
    title: "Monolith <SQLite> vs Microservices",
    case_type: "decision",
    context_text: "Two engineers handle 100 req/s.",
    proposed_action: "Keep modular monolith",
    is_builtin: false,
    steelman: {
      for_case: "High dev velocity and zero distributed failures.",
      against_case: "Single-node vertical scaling ceiling.",
      crux: "Queue latency stays under 50ms p99.",
    },
    biases: [
      {
        name: "Resume-Driven Complexity",
        severity: "high",
        evidence: "Assuming Google-scale tooling is needed prematurely.",
        lore_factory_id: "distsys",
        lore_tab: "raft-lab",
        lore_title: "Distributed Systems",
      },
    ],
    premortem: [
      {
        failure_mode: "Write lock contention",
        probability_pct: 25,
        impact: "Medium",
        mitigation: "Isolate batch jobs into async queue.",
      },
    ],
    base_rate: {
      reference_class: "Small-team SaaS backends",
      prior_pct: 70,
      evidence_lr: 1.8,
      notes: "Strong base-rate advantage for simplicity.",
    },
    verdict: "Keep modular monolith for 12 months.",
    confidence_pct: 80,
    decision_status: "decided",
    journal: {
      chosen_action: "Modular monolith + worker queue",
      reversal_trigger: "Sustained >200ms lock waits",
      review_date: "2027-03-01",
      outcome_notes: "Smooth velocity so far.",
    },
    ev_model: {
      prior_pct: 70,
      evidence_lr: 1.8,
      compare_enabled: true,
    },
    model_used: "offline-forge",
    ...overrides,
  };
}

describe("Decision Forge helpers", () => {
  it("exposes starter templates and filters cases by status & query", () => {
    assert.ok(DECISION_TEMPLATES.length >= 4);
    const list = [
      makeCase({ id: 1, title: "Career Leap", decision_status: "open", verdict: "Test runway first." }),
      makeCase({ id: 2, title: "Solar Battery", decision_status: "decided", verdict: "Wait 2 years on storage." }),
      makeCase({ id: 3, title: "Monolith Queue", decision_status: "reviewed", verdict: "Verified faster deploys." }),
    ];

    assert.equal(filterDecisionCases(list, { status: "decided" }).length, 1);
    assert.equal(filterDecisionCases(list, { status: "reviewed" })[0].id, 3);
    assert.equal(filterDecisionCases(list, { query: "runway" }).length, 1);
  });

  it("builds Markdown and HTML-escaped printable Decision Memos", () => {
    const c = makeCase();
    const md = buildDecisionMemoMarkdown(c);
    assert.match(md, /# Monolith <SQLite> vs Microservices/);
    assert.match(md, /## Decision Journal/);
    assert.match(md, /Modular monolith \+ worker queue/);

    const html = buildPrintableDecisionMemoHtml(c);
    assert.match(html, /<!doctype html>/i);
    assert.match(html, /Monolith &lt;SQLite&gt; vs Microservices/);
    assert.ok(!html.includes("<SQLite>"));
  });
});

describe("DecisionEvMatrixLab Option A vs B render", () => {
  it("renders Option A vs Option B comparison & Save EV Model controls", () => {
    const html = renderToStaticMarkup(
      <DecisionEvMatrixLab activeCase={makeCase()} onSaveEvModel={async () => {}} />
    );
    assert.match(html, /Compare Option A vs\. Option B/);
    assert.match(html, /Save EV Model to Case/);
    assert.match(html, /Comparator/);
  });
});
