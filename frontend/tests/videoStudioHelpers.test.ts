import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ExplainerSlide, StudioVideoItem } from "../src/core/types.ts";
import {
  buildVideoAthenaRequest,
  deleteExplainerSlide,
  filterStudioVideos,
  getVideoPipJumpChips,
  reorderExplainerSlides,
} from "../src/core/videoStudioHelpers.ts";

const SAMPLE_YT: StudioVideoItem = {
  id: 1,
  factory_id: "calculus",
  factory_name: "Visual Calculus & Change",
  context_key: "calc1-limits",
  context_title: "Secants to Tangents",
  kind: "youtube",
  title: "Why Derivatives Capture Instantaneous Change",
  description: "Zooming in on smooth curves until secants turn linear.",
  source_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  youtube_id: "dQw4w9WgXcQ",
  channel_name: "3Blue1Brown",
  thumbnail_url: "",
  start_seconds: 0,
  duration_seconds: 600,
  status: "ready",
  error_message: "",
  model_used: "gemini",
  media_url: "",
  bookmarks: [
    { id: "b1", seconds: 95, timestamp: "01:35", label: "Zooming in", note: "" },
    { id: "b2", seconds: 15, timestamp: "00:15", label: "Paradox hook", note: "" },
  ],
  study: {
    summary: "Local linearity turns average slopes into derivatives.",
    outline: [
      { timestamp: "00:15", seconds: 15, title: "Intro Duplicate", takeaway: "Skipped because bookmark wins" },
      { timestamp: "03:20", seconds: 200, title: "Limit of dx -> 0", takeaway: "Approaching tangent" },
    ],
  },
  storyboard: null,
  youtube_meta: null,
  clip_config: null,
};

const SAMPLE_SLIDES: ExplainerSlide[] = [
  { title: "Slide 1", bullets: ["Point A"], narration: "First narration", equation: "f(x) = x^2" },
  { title: "Slide 2", bullets: ["Point B"], narration: "Second narration" },
  { title: "Slide 3", bullets: ["Point C"], narration: "Third narration" },
];

const SAMPLE_EXPLAINER: StudioVideoItem = {
  ...SAMPLE_YT,
  id: 2,
  factory_id: "global",
  factory_name: "Media Library",
  channel_name: "",
  kind: "explainer",
  title: "Gradient Descent Explainer",
  study: null,
  bookmarks: [],
  storyboard: { slides: SAMPLE_SLIDES },
};

describe("buildVideoAthenaRequest", () => {
  it("builds contextual request from YouTube study summary and outline", () => {
    const req = buildVideoAthenaRequest(SAMPLE_YT);
    assert.equal(req.factoryId, "calculus");
    assert.equal(req.topic, "Why Derivatives Capture Instantaneous Change");
    assert.equal(req.revealAnswer, true);
    assert.ok(req.contextText?.includes("3Blue1Brown"));
    assert.ok(req.contextText?.includes("Study Summary: Local linearity"));
    assert.ok(req.contextText?.includes("[03:20] Limit of dx -> 0"));
  });

  it("focuses Explainer request on the active slide and omits global factoryId", () => {
    const req = buildVideoAthenaRequest(SAMPLE_EXPLAINER, SAMPLE_SLIDES[0]);
    assert.equal(req.factoryId, undefined);
    assert.equal(req.topic, "Gradient Descent Explainer: Slide 1");
    assert.ok(req.prompt?.includes('slide "Slide 1"'));
    assert.ok(req.contextText?.includes("Equation: f(x) = x^2"));
    assert.ok(req.contextText?.includes("Narration: First narration"));
  });
});

describe("getVideoPipJumpChips", () => {
  it("merges bookmarks and outline, deduplicates timestamps, and sorts chronologically", () => {
    const chips = getVideoPipJumpChips(SAMPLE_YT, 8);
    assert.equal(chips.length, 3);
    assert.deepEqual(
      chips.map((c) => [c.seconds, c.label, c.source]),
      [
        [15, "Paradox hook", "bookmark"],
        [95, "Zooming in", "bookmark"],
        [200, "Limit of dx -> 0", "outline"],
      ]
    );
  });
});

describe("filterStudioVideos", () => {
  it("filters cleanly by query, kind, and studioId", () => {
    const list = [SAMPLE_YT, SAMPLE_EXPLAINER];
    assert.equal(filterStudioVideos(list, { query: "3blue1brown" }).length, 1);
    assert.equal(filterStudioVideos(list, { kind: "explainer" })[0].id, 2);
    assert.equal(filterStudioVideos(list, { studioId: "calculus" })[0].id, 1);
    assert.equal(filterStudioVideos(list, { studioId: "physics" }).length, 0);
  });
});

describe("reorderExplainerSlides & deleteExplainerSlide", () => {
  it("reorders slides cleanly without mutating original array", () => {
    const moved = reorderExplainerSlides(SAMPLE_SLIDES, 0, 2);
    assert.deepEqual(
      moved.map((s) => s.title),
      ["Slide 2", "Slide 3", "Slide 1"]
    );
    assert.equal(SAMPLE_SLIDES[0].title, "Slide 1");
    assert.deepEqual(
      reorderExplainerSlides(SAMPLE_SLIDES, -1, 2).map((s) => s.title),
      ["Slide 1", "Slide 2", "Slide 3"]
    );
  });

  it("deletes a slide when >= 2 slides exist and preserves single-slide decks", () => {
    const trimmed = deleteExplainerSlide(SAMPLE_SLIDES, 1);
    assert.deepEqual(
      trimmed.map((s) => s.title),
      ["Slide 1", "Slide 3"]
    );
    const single = [SAMPLE_SLIDES[0]];
    assert.equal(deleteExplainerSlide(single, 0).length, 1);
  });
});
