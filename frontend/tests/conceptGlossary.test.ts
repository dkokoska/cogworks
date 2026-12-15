import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getFactoryConcepts,
  lookupConcept,
  segmentTextWithConcepts,
} from "../src/core/conceptGlossary.ts";

describe("conceptGlossary word boundary & ambiguity precision", () => {
  it("never false-tags inside words or ambiguous bare words like prior, cent, limit, trace", () => {
    const prose =
      "We must prioritize core work, deprioritize trivial tickets, and respect priorities prior to release without percent errors or evanescent waves crossing unlimited spans.";
    const hits = segmentTextWithConcepts(prose, "decision").filter((s) => s.type === "concept");
    assert.deepEqual(
      hits.map((h) => h.text),
      []
    );
  });

  it("matches unambiguous compound phrases even when one component word is ambiguous", () => {
    const hits = segmentTextWithConcepts(
      "Ignore prior to launch noise, but compute Bayesian prior odds alongside expected value.",
      "decision"
    ).filter((s) => s.type === "concept");
    const terms = hits.map((h) => h.entry?.term);
    assert.ok(terms.includes("Bayesian Updating"));
    assert.ok(terms.includes("Expected Value"));
  });
});

describe("curated deep concepts & studio back-links", () => {
  it("tags Chesterton's Fence (straight & curly apostrophe), Cobra Effect, Goodhart's Law, Pre-Mortem, and Surrogation", () => {
    const sample =
      "Before removing code reviews, check Chesterton’s Fence and Chesterton's Fence, guard against Goodhart's Law, the Cobra Effect, and Surrogation with a Pre-Mortem and Base Rate Neglect check.";
    const segs = segmentTextWithConcepts(sample, "decision").filter((s) => s.type === "concept");
    const matchedTerms = segs.map((s) => s.entry?.term);
    assert.ok(matchedTerms.includes("Chesterton's Fence"));
    assert.ok(matchedTerms.includes("Goodhart's Law"));
    assert.ok(matchedTerms.includes("Cobra Effect"));
    assert.ok(matchedTerms.includes("Surrogation"));
    assert.ok(matchedTerms.includes("Pre-Mortem"));
    assert.ok(matchedTerms.includes("Base Rate Neglect"));

    const cobra = segs.find((s) => s.entry?.term === "Cobra Effect")?.entry;
    assert.equal(cobra?.factoryId, "systhink");
  });

  it("tags architecture & algorithm concepts like Strangler-Fig, Raft Consensus, Consistent Hashing, Little's Law", () => {
    const sample =
      "Use the Strangler-Fig Pattern rather than a rewrite, verify Raft Consensus and Consistent Hashing, and size queues with Little's Law.";
    const segs = segmentTextWithConcepts(sample, "decision").filter((s) => s.type === "concept");
    const matchedTerms = segs.map((s) => s.entry?.term);
    assert.ok(matchedTerms.includes("Strangler-Fig Pattern"));
    assert.ok(matchedTerms.includes("Raft Consensus"));
    assert.ok(matchedTerms.includes("Consistent Hashing"));
    assert.ok(matchedTerms.includes("Little's Law"));
  });

  it("supports lookupConcept for curly apostrophes and suppressed single words", () => {
    assert.equal(lookupConcept("Chesterton’s Fence")?.term, "Chesterton's Fence");
    assert.ok(lookupConcept("Prior", "probstats"));
  });

  it("indexes newer studios like systhink, finlit, lsat, and distsys in getFactoryConcepts", () => {
    for (const fid of ["systhink", "finlit", "decision", "distsys", "lsat"]) {
      const items = getFactoryConcepts(fid, 12);
      assert.ok(items.length >= 6, `Expected >= 6 concepts for ${fid}, got ${items.length}`);
    }
  });
});
