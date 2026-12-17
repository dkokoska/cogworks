import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { DecisionCase } from "../src/core/types";
import { DecisionEvMatrixLab } from "../src/factories/decision/components/DecisionEvMatrixLab";
import {
  buildDecisionMemoMarkdown,
  buildPrintableDecisionMemoHtml,
  computeEvSensitivity,
  computeSyncedScenarioWeights,
  DECISION_TEMPLATES,
  describeLikelihoodRatio,
  describeRegretWeight,
  filterDecisionCases,
  formatEvValue,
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
  it("computes posterior-synced weights, EV sensitivity thresholds & plain-English labels", () => {
    const synced = computeSyncedScenarioWeights(70, 30, 70);
    assert.equal(synced.upside, 21);
    assert.equal(synced.base, 49);
    assert.equal(synced.downside, 30);

    const sens = computeEvSensitivity({
      posteriorPct: 50,
      upsideShare: 0.4,
      upsidePayoff: 100,
      basePayoff: 50,
      downPayoff: -50,
      regretWeight: 0.5,
      reversible: true,
    });
    assert.ok(sens.breakevenPct !== null && sens.breakevenPct > 40 && sens.breakevenPct < 55);
    assert.ok(sens.lrToStrongGo !== null && sens.lrToStrongGo > 1.8 && sens.lrToStrongGo < 1.9);

    assert.equal(describeLikelihoodRatio(3.5), "Strong decisive proof");
    assert.equal(describeRegretWeight(0.85), "Heavy tail-risk protection");
    assert.equal(formatEvValue(24.5, "$k"), "+$24.5k");
    assert.equal(formatEvValue(-12, "hrs"), "-12.0 hrs");
  });
});

describe("DecisionEvMatrixLab Option A vs B render", () => {
  it("renders Option A vs Option B comparison, Sensitivity, Sync & Save EV Model controls", () => {
    const html = renderToStaticMarkup(
      <DecisionEvMatrixLab activeCase={makeCase()} onSaveEvModel={async () => {}} />
    );
    assert.match(html, /How it works/);
    assert.match(html, /Comparing Option A vs\. B/);
    assert.match(html, /Save EV Model to Case/);
    assert.match(html, /Option A Payoff Shapes:/);
    assert.match(html, /Feeds Step 2:/);
    assert.match(html, /Linked to Step 1/);
    assert.match(html, /Upside vs\. Base Split/);
    assert.match(html, /Step 3 · Downside Guardrails/);
    assert.match(html, /What Flips This Decision\?/);
    assert.match(html, /Reference Class:/);
    assert.match(html, /Comparator/);

    const singleHtml = renderToStaticMarkup(
      <DecisionEvMatrixLab
        activeCase={makeCase({ ev_model: { compare_enabled: false } })}
        onSaveEvModel={async () => {}}
      />
    );
    assert.match(singleHtml, /Scoring Option A:/);
    assert.match(singleHtml, /Keep modular monolith/);
  });
});
