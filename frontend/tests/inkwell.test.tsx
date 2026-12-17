import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { InkwellSubmission } from "../src/core/types";
import {
  AnnotatedEssayView,
  buildEssayAnnotations,
} from "../src/factories/inkwell/components/AnnotatedEssayView";
import { HistoryInsightsTab } from "../src/factories/inkwell/tabs/HistoryInsightsTab";

function makeSubmission(overrides: Partial<InkwellSubmission> = {}): InkwellSubmission {
  return {
    id: 1,
    title: "Solar Microgrids in Rural Towns",
    student_name: "Maya Lin",
    class_period: "Period 2",
    assignment_id: null,
    assignment_name: "Argument Essay",
    grade_level: "High School",
    rubric_id: "argumentative",
    rubric_name: "Argumentative Essay",
    essay_text:
      "Many people think solar microgrids are expensive. In conclusion, this technology helps towns stay powered during storms.",
    word_count: 19,
    overall_score: 88,
    earned_points: 88,
    max_points: 100,
    scoring_mode: "points",
    letter_grade: "B+",
    summary: "Strong claim backed by concrete storm resilience example.",
    criteria_scores: [
      { name: "Thesis", weight: 50, max_points: 50, score: 45, level_label: "Strong", feedback: "Clear claim" },
      { name: "Evidence", weight: 50, max_points: 50, score: 43, level_label: "Solid", feedback: "Add cost data" },
    ],
    strengths: ["Clear civic framing"],
    improvements: ["Trim filler opener"],
    line_edits: [
      {
        original: "Many people think",
        suggestion: "Municipal energy audits show",
        reason: "Replace vague generalization with verifiable attribution.",
      },
    ],
    ai_risk_level: "Low",
    ai_risk_score: 14,
    teacher_notes: "",
    is_reviewed: false,
    model_used: "heuristic",
    created_at: "2026-12-17T12:00:00Z",
    ...overrides,
  };
}

describe("Inkwell Annotated Essay & Review Queue", () => {
  it("buildEssayAnnotations splits non-overlapping edit and AI flag segments cleanly without losing characters", () => {
    const essay =
      "Many people think solar microgrids are expensive. In conclusion, this technology helps towns stay powered.";
    const segments = buildEssayAnnotations(
      essay,
      [
        {
          original: "Many people think",
          suggestion: "Municipal audits show",
          reason: "Avoid vague appeals",
        },
      ],
      ["In conclusion, this technology helps towns stay powered."]
    );

    const reconstructed = segments.map((s) => s.text).join("");
    assert.equal(reconstructed, essay);
    assert.equal(segments.filter((s) => s.kind === "edit").length, 1);
    assert.equal(segments.filter((s) => s.kind === "ai_flag").length, 1);
  });

  it("renders AnnotatedEssayView with legend pills, Apply Edit button, and highlighted essay text", () => {
    const sub = makeSubmission();
    const html = renderToStaticMarkup(
      <AnnotatedEssayView
        essayText={sub.essay_text || ""}
        lineEdits={sub.line_edits}
        flaggedExcerpts={["In conclusion, this technology helps towns"]}
        onApplyLineEdit={() => {}}
      />
    );
    assert.ok(html.includes('data-inkwell-annotated-essay="true"'));
    assert.ok(html.includes("1 Line Edit"));
    assert.ok(html.includes("1 AI Flag"));
    assert.ok(html.includes('data-inkwell-apply-edit-btn="true"'));
    assert.ok(html.includes("Municipal energy audits show"));
  });

  it("renders Review Queue progress bar, Unreviewed filter, and Reviewed vs Pending badges", () => {
    const subs = [
      makeSubmission({ id: 1, title: "Pending Draft One", is_reviewed: false }),
      makeSubmission({ id: 2, title: "Completed Draft Two", student_name: "Liam Brooks", is_reviewed: true }),
    ];
    const html = renderToStaticMarkup(
      <HistoryInsightsTab
        submissions={subs}
        assignments={[]}
        onRefresh={() => {}}
        onReviseDraft={() => {}}
      />
    );
    assert.ok(html.includes('data-inkwell-review-progress="true"'));
    assert.ok(html.includes('data-inkwell-unreviewed-filter="true"'));
    assert.ok(html.includes("Unreviewed (1)"));
    assert.ok(html.includes("1 pending"));
    assert.ok(html.includes("✓ Reviewed"));
    assert.ok(html.includes("Pending Draft One"));
    assert.ok(html.includes("Completed Draft Two"));
  });
});
