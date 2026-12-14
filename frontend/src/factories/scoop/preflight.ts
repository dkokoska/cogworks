import type { ScoopIssue } from "../../core/types";

export type PreflightFixAction =
  | { type: "select_story"; storyId: number }
  | { type: "open_masthead" };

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
    for (const st of articleStories) {
      const b = (st.byline || "").trim();
      if (!b || /^(n\/?a|none|unknown|staff writer)$/i.test(b)) {
        warnings.push({
          id: `byline-${st.id}`,
          text: `Check author byline ("${b || "Empty"}") on "${st.headline.slice(0, 30)}".`,
          action: { type: "select_story", storyId: st.id },
        });
      }
      if (!(st.pull_quote || "").trim()) {
        warnings.push({
          id: `pq-${st.id}`,
          text: `Missing pull quote on "${st.headline.slice(0, 32)}".`,
          action: { type: "select_story", storyId: st.id },
        });
      }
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
