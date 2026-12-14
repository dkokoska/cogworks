import type { ScoopIssue } from "../../core/types";
import { computeFlatplan } from "./flatplan";

export type PreflightFixAction =
  | { type: "select_story"; storyId: number }
  | { type: "open_masthead" }
  | { type: "open_flatplan"; sectionId?: number | null };

export interface PreflightWarning {
  id: string;
  text: string;
  action?: PreflightFixAction;
}

export interface PreflightResult {
  estPages: number;
  warnings: PreflightWarning[];
}

export function computeScoopPreflight(issue: ScoopIssue | null): PreflightResult {
  if (!issue) return { estPages: 1, warnings: [] };
  const stories = issue.stories || [];
  const articleStories = stories.filter((s) => s.slot !== "photo" && s.slot !== "section");
  const wordsPerPage =
    issue.font_scale === "compact" ? 560 : issue.font_scale === "large" ? 360 : 450;
  const estPages = Math.max(
    1,
    Math.ceil(
      ((issue.total_words || 0) + ((issue.editors_letter || "").trim() ? 100 : 0)) / wordsPerPage
    )
  );
  const warnings: PreflightWarning[] = [];

  if (stories.length === 0) {
    warnings.push({ id: "empty", text: "Edition has 0 stories yet." });
  } else if (articleStories.length > 0) {
    const lead = articleStories.find((s) => s.slot === "lead") || articleStories[0];
    if (lead && !lead.image_url) {
      warnings.push({
        id: "lead-art",
        text: `Lead story "${lead.headline.slice(0, 34)}" has no illustration or photo.`,
        action: { type: "select_story", storyId: lead.id },
      });
    }

    const isLongIssue = stories.length > 20;
    const perStoryCap = isLongIssue ? 8 : Number.POSITIVE_INFINITY;
    let perStoryEmitted = 0;
    let suppressedCount = 0;

    for (const st of articleStories) {
      const b = (st.byline || "").trim();
      if (!b || /^(n\/?a|none|unknown|staff writer)$/i.test(b)) {
        if (perStoryEmitted < perStoryCap) {
          warnings.push({
            id: `byline-${st.id}`,
            text: `Check author byline ("${b || "Empty"}") on "${st.headline.slice(0, 30)}".`,
            action: { type: "select_story", storyId: st.id },
          });
          perStoryEmitted += 1;
        } else {
          suppressedCount += 1;
        }
      }
      if (!(st.pull_quote || "").trim()) {
        if (perStoryEmitted < perStoryCap) {
          warnings.push({
            id: `pq-${st.id}`,
            text: `Missing pull quote on "${st.headline.slice(0, 32)}".`,
            action: { type: "select_story", storyId: st.id },
          });
          perStoryEmitted += 1;
        } else {
          suppressedCount += 1;
        }
      }
    }

    if (suppressedCount > 0) {
      warnings.push({
        id: "longform-capped-warnings",
        text: `+${suppressedCount} additional byline / pull-quote items across long edition (review in Flatplan).`,
        action: { type: "open_flatplan" },
      });
    }
  }

  if (stories.length > 0 && (issue.sections?.length || 0) > 0) {
    const fp = computeFlatplan(issue);
    for (const sec of fp.sections) {
      if (sec.targetPages > 0 && sec.estPages > sec.targetPages + 1) {
        warnings.push({
          id: `sec-budget-${sec.id ?? "front"}`,
          text: `Section "${sec.title.slice(0, 26)}" is at ~${Math.ceil(sec.estPages)} pp (target ${sec.targetPages} pp).`,
          action: { type: "open_flatplan", sectionId: sec.id },
        });
      }
    }
  }

  if (estPages >= 12 && articleStories.length > 0) {
    const draftCount = articleStories.filter(
      (s) => (s.editorial_status || "draft") === "draft"
    ).length;
    if (draftCount > 0) {
      warnings.push({
        id: "draft-remaining",
        text: `${draftCount} ${draftCount === 1 ? "story" : "stories"} still marked Draft — review status in Flatplan before printing.`,
        action: { type: "open_flatplan" },
      });
    }
  }

  if (!(issue.editors_letter || "").trim()) {
    warnings.push({
      id: "letter",
      text: "Editor's Letter is blank (optional welcome note).",
      action: { type: "open_masthead" },
    });
  }

  return { estPages, warnings };
}
