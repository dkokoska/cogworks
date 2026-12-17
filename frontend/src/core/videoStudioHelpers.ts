import type { AthenaDrawerRequest } from "./athenaDrawer";
import type { ExplainerSlide, StudioVideoItem } from "./types";

export interface PipJumpChip {
  id: string;
  seconds: number;
  timestamp: string;
  label: string;
  source: "bookmark" | "outline";
}

function formatShortTimestamp(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

/**
 * Build a contextual Athena drawer request from a StudioVideoItem (and optional active slide).
 */
export function buildVideoAthenaRequest(
  video: StudioVideoItem,
  activeSlide?: ExplainerSlide | null
): AthenaDrawerRequest {
  const factoryId =
    video.factory_id && video.factory_id !== "global" ? video.factory_id : undefined;

  const isExplainerWithSlide = video.kind === "explainer" && Boolean(activeSlide?.title);
  const topic = isExplainerWithSlide
    ? `${video.title}: ${activeSlide!.title}`
    : video.title;

  const prompt = isExplainerWithSlide
    ? `Walk me through slide "${activeSlide!.title}" from "${video.title}" in plain English with a concrete example.`
    : `Help me unpack the core intuition and key takeaways from the video "${video.title}".`;

  const lines: string[] = [`Video (${video.kind.replace("_", " ")}): ${video.title}`];
  if (video.channel_name?.trim()) {
    lines.push(`Channel: ${video.channel_name.trim()}`);
  }
  if (video.description?.trim()) {
    lines.push(`Notes: ${video.description.trim().slice(0, 400)}`);
  }
  if (video.study?.summary?.trim()) {
    lines.push(`Study Summary: ${video.study.summary.trim().slice(0, 600)}`);
  }
  const outline = video.study?.outline || [];
  if (outline.length > 0) {
    const items = outline
      .slice(0, 5)
      .map((o) => `- [${o.timestamp}] ${o.title}${o.takeaway ? `: ${o.takeaway}` : ""}`);
    lines.push(`Key Timestamps:\n${items.join("\n")}`);
  }
  if (activeSlide) {
    lines.push(`Active Slide: ${activeSlide.title}`);
    if (activeSlide.equation?.trim()) {
      lines.push(`Equation: ${activeSlide.equation.trim()}`);
    }
    if (activeSlide.bullets?.length) {
      lines.push(`Bullets: ${activeSlide.bullets.join(" | ")}`);
    }
    if (activeSlide.narration?.trim()) {
      lines.push(`Narration: ${activeSlide.narration.trim().slice(0, 450)}`);
    }
  }

  return {
    factoryId,
    topic: topic.slice(0, 120),
    prompt,
    contextText: lines.join("\n"),
    revealAnswer: true,
  };
}

/**
 * Merge video bookmarks + Gemini outline points into a sorted, deduplicated timestamp jump bar for PiP.
 */
export function getVideoPipJumpChips(video: StudioVideoItem, maxChips = 8): PipJumpChip[] {
  const seenBuckets = new Set<number>();
  const chips: PipJumpChip[] = [];

  for (const bm of video.bookmarks || []) {
    const sec = Math.max(0, Math.round(bm.seconds || 0));
    const bucket = Math.floor(sec / 2);
    if (seenBuckets.has(bucket)) continue;
    seenBuckets.add(bucket);
    chips.push({
      id: `bm-${bm.id || sec}`,
      seconds: sec,
      timestamp: bm.timestamp || formatShortTimestamp(sec),
      label: (bm.label || `Bookmark ${formatShortTimestamp(sec)}`).trim(),
      source: "bookmark",
    });
  }

  for (let i = 0; i < (video.study?.outline || []).length; i++) {
    const item = video.study!.outline![i];
    const sec = Math.max(0, Math.round(item.seconds || 0));
    const bucket = Math.floor(sec / 2);
    if (seenBuckets.has(bucket)) continue;
    seenBuckets.add(bucket);
    chips.push({
      id: `out-${i}-${sec}`,
      seconds: sec,
      timestamp: item.timestamp || formatShortTimestamp(sec),
      label: (item.title || `Section ${i + 1}`).trim(),
      source: "outline",
    });
  }

  chips.sort((a, b) => a.seconds - b.seconds);
  return chips.slice(0, Math.max(0, maxChips));
}

/**
 * Client-side filter for Video Studio & Media Library lists across query, kind, and studio ID.
 */
export function filterStudioVideos(
  videos: StudioVideoItem[],
  opts: { query?: string; kind?: string; studioId?: string }
): StudioVideoItem[] {
  const q = (opts.query || "").trim().toLowerCase();
  const kind = (opts.kind || "all").trim();
  const studioId = (opts.studioId || "all").trim();

  return videos.filter((v) => {
    if (kind && kind !== "all" && v.kind !== kind) return false;
    if (studioId && studioId !== "all" && v.factory_id !== studioId) return false;
    if (!q) return true;
    const haystack = [
      v.title,
      v.description,
      v.channel_name,
      v.factory_name,
      v.context_title,
      v.study?.summary,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

/**
 * Move an Explainer slide from fromIdx to toIdx cleanly without mutating the source array.
 */
export function reorderExplainerSlides(
  slides: ExplainerSlide[],
  fromIdx: number,
  toIdx: number
): ExplainerSlide[] {
  const copy = [...slides];
  if (
    fromIdx < 0 ||
    toIdx < 0 ||
    fromIdx >= copy.length ||
    toIdx >= copy.length ||
    fromIdx === toIdx
  ) {
    return copy;
  }
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(toIdx, 0, moved);
  return copy;
}

/**
 * Remove an Explainer slide safely while always keeping at least one slide in the deck.
 */
export function deleteExplainerSlide(
  slides: ExplainerSlide[],
  removeIdx: number
): ExplainerSlide[] {
  if (slides.length <= 1 || removeIdx < 0 || removeIdx >= slides.length) {
    return [...slides];
  }
  return slides.filter((_, idx) => idx !== removeIdx);
}
