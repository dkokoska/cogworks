import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildObsidianVaultFiles,
  buildZipUint8Array,
  computeFsrsNextClient,
  computeNextIntervalsClientWithMode,
  maskGeminiKey,
  parseAudioBriefingJson,
  parseCodexDeepDiveJson,
  parseConceptBridgeJson,
  parseRubricGradeJson,
  searchEmbeddedLibrary,
} from "../src/standalone/standaloneCapabilities";

describe("standaloneCapabilities", () => {
  it("computes monotonic FSRS-5 intervals for a brand-new card and respects desired retention", () => {
    const nowMs = Date.UTC(2026, 11, 28, 12, 0, 0);
    const again = computeFsrsNextClient({ rating: 1, desired_retention: 0.9, nowMs });
    const hard = computeFsrsNextClient({ rating: 2, desired_retention: 0.9, nowMs });
    const good = computeFsrsNextClient({ rating: 3, desired_retention: 0.9, nowMs });
    const easy = computeFsrsNextClient({ rating: 4, desired_retention: 0.9, nowMs });

    assert.equal(again.label, "10m");
    assert.equal(again.lapses, 1);
    assert.equal(again.state, "learning");
    assert.ok(hard.interval_days >= 1);
    assert.ok(good.interval_days >= hard.interval_days);
    assert.ok(easy.interval_days >= good.interval_days);
    assert.ok(easy.fsrs_stability > good.fsrs_stability);

    // Subsequent recall should grow stability; lapse should reduce stability
    const afterRecall = computeFsrsNextClient({
      stability: good.fsrs_stability,
      difficulty: good.fsrs_difficulty,
      elapsed_days: good.interval_days,
      repetitions: good.repetitions,
      lapses: good.lapses,
      rating: 3,
      desired_retention: 0.9,
      nowMs,
    });
    assert.ok(afterRecall.fsrs_stability > good.fsrs_stability);

    const higherRet = computeFsrsNextClient({
      stability: afterRecall.fsrs_stability,
      difficulty: afterRecall.fsrs_difficulty,
      elapsed_days: 5,
      repetitions: afterRecall.repetitions,
      lapses: 0,
      rating: 3,
      desired_retention: 0.96,
      nowMs,
    });
    const lowerRet = computeFsrsNextClient({
      stability: afterRecall.fsrs_stability,
      difficulty: afterRecall.fsrs_difficulty,
      elapsed_days: 5,
      repetitions: afterRecall.repetitions,
      lapses: 0,
      rating: 3,
      desired_retention: 0.82,
      nowMs,
    });
    assert.ok(higherRet.interval_days < lowerRet.interval_days);

    const afterLapse = computeFsrsNextClient({
      stability: afterRecall.fsrs_stability,
      difficulty: afterRecall.fsrs_difficulty,
      elapsed_days: 10,
      repetitions: afterRecall.repetitions,
      lapses: 0,
      rating: 1,
      desired_retention: 0.9,
      nowMs,
    });
    assert.ok(afterLapse.fsrs_stability <= afterRecall.fsrs_stability);
    assert.equal(afterLapse.lapses, 1);

    const fsrsLabels = computeNextIntervalsClientWithMode(
      { ease_factor: 2.5, interval_days: 0, repetitions: 0, lapses: 0, last_reviewed_at: null },
      { scheduler: "fsrs", desired_retention: 0.9 },
      nowMs
    );
    assert.equal(fsrsLabels["1"], "10m");
    assert.ok(fsrsLabels["4"].endsWith("d"));
  });

  it("searches across embedded curricula, glossary, cards, and user notes", () => {
    const fakeEmbedded = {
      suite: { id: "cogworks", name: "CogWorks", tagline: "", version: "3.6.0" },
      factories: [
        { id: "infotheory", name: "Information Theory & Discrete Math" },
        { id: "orgo", name: "Organic Chemistry" },
      ],
      infotheory: {
        curriculum: {
          units: [{ id: "u1", title: "Shannon Entropy & Surprise", hook: "How many bits measure uncertainty?", sections: [] }],
          labs: [{ id: "l1", title: "Huffman Coding Tree", summary: "Compress symbols by entropy" }],
          glossary: [{ term: "KL Divergence", definition: "Relative entropy between two distributions" }],
        },
      },
      orgo: {
        curriculum: { units: [], labs: [], glossary: [] },
      },
    };
    const res = searchEmbeddedLibrary(
      fakeEmbedded,
      {
        codex_notes: [
          {
            id: 1,
            factory_id: "infotheory",
            chapter_id: "u1",
            source_type: "manual",
            lens: "note",
            heading: "My Entropy Intuition",
            body: "Entropy peaks at uniform probabilities.",
            model_used: "user",
            created_at: "2026-12-28T00:00:00Z",
          },
        ],
        cards: [
          {
            id: "c1",
            factory_id: "infotheory",
            unit_id: "u1",
            topic: "Cross-Entropy",
            difficulty: "core",
            card_type: "concept",
            front: "What does cross-entropy measure?",
            back: "Entropy plus KL divergence",
            hint: "",
            formula_or_smiles: "",
            ease_factor: 2.5,
            interval_days: 0,
            repetitions: 0,
            lapses: 0,
            state: "new",
            is_due: true,
            due_at: null,
            last_reviewed_at: null,
            next_intervals: {},
          },
        ],
      },
      "entropy",
      { limit: 10 }
    );
    assert.equal(res.mode_used, "client-fts");
    assert.ok(res.total >= 4);
    assert.ok(res.results.some((h) => h.kind === "codex" && h.title.includes("Shannon Entropy")));
    assert.ok(res.results.some((h) => h.kind === "note"));
    assert.ok(res.results.some((h) => h.kind === "card"));
  });

  it("builds a valid PKZIP archive for the Obsidian Vault export", () => {
    const files = buildObsidianVaultFiles(
      {
        codex_notes: [
          {
            id: 42,
            factory_id: "orgo",
            chapter_id: "u1",
            source_type: "manual",
            lens: "note",
            heading: "Walden Inversion",
            body: "Backside attack inverts stereocenter. [[stereochemistry]]",
            model_used: "user",
            created_at: "2026-12-28T00:00:00Z",
          },
        ],
        saved_tutor_discussions: [],
        cards: [],
        deepdive_dossiers: [],
        lab_steps: { "step-1": true },
        srs_settings: { scheduler: "fsrs", desired_retention: 0.9 },
      },
      { suite: { version: "3.6.0" } }
    );

    assert.ok(files.some((f) => f.path === "README.md"));
    assert.ok(files.some((f) => f.path === "Progress.json"));
    const noteFile = files.find((f) => f.path.startsWith("Codex Notes/"));
    assert.ok(noteFile);
    assert.ok(String(noteFile.content).includes("[[orgo]]"));

    const zip = buildZipUint8Array(files);
    const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    // Local file header magic: PK\x03\x04
    assert.equal(dv.getUint32(0, true), 0x04034b50);
    // End of central directory magic: PK\x05\x06 at tail - 22
    assert.equal(dv.getUint32(zip.length - 22, true), 0x06054b50);
    assert.equal(dv.getUint16(zip.length - 12, true), files.length);
  });

  it("masks Gemini API keys safely and parses Audio Briefing JSON", () => {
    assert.equal(maskGeminiKey(""), "");
    assert.equal(maskGeminiKey("short"), "••••");
    assert.equal(maskGeminiKey("AIzaSy1234567890abcd"), "AIza…abcd");

    const turns = parseAudioBriefingJson(
      '```json\n{"turns":[{"speaker":"Host","text":"Why does entropy rise?"},{"speaker":"Athena","text":"Because more microstates exist."}]}\n```',
      "Entropy"
    );
    assert.equal(turns.length, 2);
    assert.equal(turns[0].speaker, "Host");
    assert.equal(turns[1].speaker, "Athena");
  });

  it("parses structured JSON for Deep Dives, Concept Bridges, and Rubric Grading with safe fallbacks", () => {
    const deep = parseCodexDeepDiveJson(
      '```json\n{"heading":"SN2 Backside Attack","body":"Inversion happens in one concerted step.","callout_kind":"rule","callout_title":"Stereochemistry","callout_body":"R flips to S when priorities match."}\n```',
      "Fallback Heading"
    );
    assert.equal(deep.heading, "SN2 Backside Attack");
    assert.equal(deep.callout_title, "Stereochemistry");

    const deepFallback = parseCodexDeepDiveJson("Plain prose fallback", "Fallback Heading");
    assert.equal(deepFallback.heading, "Fallback Heading");
    assert.equal(deepFallback.body, "Plain prose fallback");

    const bridge = parseConceptBridgeJson(
      '{"headline":"Entropy ↔ Compression","shared_pattern":"Both count minimum bits.","shared_formula":"H = -sum p log p","in_a":"Thermodynamics","in_b":"Huffman coding","mini_challenge":"Double alphabet size."}',
      "pchem",
      "infotheory"
    );
    assert.equal(bridge.headline, "Entropy ↔ Compression");
    assert.equal(bridge.shared_formula, "H = -sum p log p");

    const grade = parseRubricGradeJson(
      '{"score":88,"verdict":"Strong Mastery","criteria_scores":[{"criterion":"Mentions inversion","met":true}],"strengths":["Clear mechanism"],"gaps":[],"next_step":"Add solvent effect.","model_answer":"Ref"}',
      ["Mentions inversion"],
      "Ref"
    );
    assert.equal(grade.score, 88);
    assert.equal(grade.verdict, "Strong Mastery");
    assert.equal(grade.criteria_scores[0].met, true);
  });
});
