import type {
  ScoopEditorialStatus,
  ScoopIssue,
  ScoopSection,
  ScoopStory,
} from "../../core/types";

export interface FlatplanPageEntry {
  storyId: number;
  headline: string;
  byline: string;
  slot: string;
  wordCount: number;
  editorialStatus: ScoopEditorialStatus;
  sectionId: number | null;
  sectionTitle: string;
  accentColor: string;
  isContinuation: boolean;
  startPage: number;
  endPage: number;
}

export interface FlatplanPage {
  pageNumber: number;
  side: "cover" | "verso" | "recto" | "back";
  isBlankRectoSpacer: boolean;
  sectionId: number | null;
  sectionTitle: string;
  accentColor: string;
  items: FlatplanPageEntry[];
}

export interface FlatplanSpread {
  index: number;
  label: string;
  leftPage: FlatplanPage | null;
  rightPage: FlatplanPage | null;
}

export interface FlatplanSectionSummary {
  id: number | null;
  title: string;
  kicker: string;
  accentColor: string;
  startPage: number;
  endPage: number;
  estPages: number;
  targetPages: number;
  startOnRecto: boolean;
  insertedBlankVerso: boolean;
  wordCount: number;
  storyCount: number;
  statusCounts: Record<ScoopEditorialStatus, number>;
}

export interface FlatplanSummary {
  estPages: number;
  paddedPages: number;
  spineMmCream: number;
  spineMmWhite: number;
  spineInchesCream: number;
  spineInchesWhite: number;
  statusCounts: Record<ScoopEditorialStatus, number>;
  sections: FlatplanSectionSummary[];
  spreads: FlatplanSpread[];
}

function wordsPerPageFor(scale?: string): number {
  if (scale === "compact") return 560;
  if (scale === "large") return 360;
  return 450;
}

export function estimateStoryPagesClient(
  story: ScoopStory,
  fontScale?: string
): number {
  if (story.target_pages && story.target_pages > 0) {
    return story.target_pages;
  }
  if (story.slot === "section") return 0.25;
  if (story.slot === "photo") return 0.5;
  const wpp = wordsPerPageFor(fontScale);
  const wc = story.word_count || 0;
  const minPages = story.slot === "brief" ? 0.25 : 0.35;
  const est = Math.max(minPages, wc / wpp + (story.image_url ? 0.25 : 0));
  return Math.round(est * 100) / 100;
}

export function computeFlatplan(issue: ScoopIssue | null): FlatplanSummary {
  if (!issue) {
    return {
      estPages: 1,
      paddedPages: 2,
      spineMmCream: 0.12,
      spineMmWhite: 0.1,
      spineInchesCream: 0.005,
      spineInchesWhite: 0.004,
      statusCounts: { draft: 0, review: 0, ready: 0 },
      sections: [],
      spreads: [],
    };
  }

  const sectionsOrdered: ScoopSection[] = [...(issue.sections || [])].sort(
    (a, b) => a.position - b.position || a.id - b.id
  );
  const storiesOrdered: ScoopStory[] = [...(issue.stories || [])].sort(
    (a, b) => a.position - b.position || a.id - b.id
  );

  const validSectionIds = new Set(sectionsOrdered.map((s) => s.id));
  const grouped = new Map<number | null, ScoopStory[]>();
  grouped.set(null, []);
  for (const sec of sectionsOrdered) grouped.set(sec.id, []);
  for (const st of storiesOrdered) {
    const sid =
      st.section_id !== undefined && st.section_id !== null && validSectionIds.has(st.section_id)
        ? st.section_id
        : null;
    grouped.get(sid)!.push(st);
  }

  const groups: Array<{ sec: ScoopSection | null; stories: ScoopStory[] }> = [];
  if (grouped.get(null)!.length > 0 || sectionsOrdered.length === 0) {
    groups.push({ sec: null, stories: grouped.get(null)! });
  }
  for (const sec of sectionsOrdered) {
    groups.push({ sec, stories: grouped.get(sec.id) || [] });
  }

  const coverEnabled = Boolean(issue.cover_page_enabled);
  let pagesUsed = (coverEnabled ? 1 : 0) + ((issue.editors_letter || "").trim() ? 0.35 : 0);
  const statusCounts: Record<ScoopEditorialStatus, number> = {
    draft: 0,
    review: 0,
    ready: 0,
  };
  const sectionSummaries: FlatplanSectionSummary[] = [];
  const pageMap = new Map<number, FlatplanPage>();

  const ensurePage = (
    pageNum: number,
    meta: { sectionId: number | null; sectionTitle: string; accentColor: string }
  ): FlatplanPage => {
    const existing = pageMap.get(pageNum);
    if (existing) {
      if (!existing.sectionTitle && meta.sectionTitle) {
        existing.sectionId = meta.sectionId;
        existing.sectionTitle = meta.sectionTitle;
        existing.accentColor = meta.accentColor;
      }
      return existing;
    }
    const page: FlatplanPage = {
      pageNumber: pageNum,
      side: pageNum === 1 ? "cover" : pageNum % 2 === 0 ? "verso" : "recto",
      isBlankRectoSpacer: false,
      sectionId: meta.sectionId,
      sectionTitle: meta.sectionTitle,
      accentColor: meta.accentColor,
      items: [],
    };
    pageMap.set(pageNum, page);
    return page;
  };

  if (coverEnabled) {
    ensurePage(1, {
      sectionId: null,
      sectionTitle: "Front Cover",
      accentColor: issue.accent_color || "#b91c1c",
    });
  }

  for (const { sec, stories } of groups) {
    const secId = sec ? sec.id : null;
    const secTitle = sec ? sec.title : "Front Matter & Features";
    const secAccent = (sec?.accent_color || "").trim() || issue.accent_color || "#b91c1c";
    let insertedBlankVerso = false;

    if (sec && sec.start_on_recto) {
      if (pagesUsed > Math.floor(pagesUsed)) {
        pagesUsed = Math.ceil(pagesUsed);
      }
      const nextPage = Math.floor(pagesUsed) + 1;
      if (nextPage % 2 === 0) {
        const blankPage = ensurePage(nextPage, {
          sectionId: secId,
          sectionTitle: secTitle,
          accentColor: secAccent,
        });
        blankPage.isBlankRectoSpacer = true;
        pagesUsed += 1;
        insertedBlankVerso = true;
      }
    }

    const secStartPage = Math.floor(pagesUsed) + 1;
    let secWords = 0;
    let secEstSum = 0;
    const secStatus: Record<ScoopEditorialStatus, number> = {
      draft: 0,
      review: 0,
      ready: 0,
    };

    for (const st of stories) {
      if (st.page_break_before && pagesUsed > Math.floor(pagesUsed)) {
        pagesUsed = Math.ceil(pagesUsed);
      }
      const stPages = estimateStoryPagesClient(st, issue.font_scale);
      secEstSum += stPages;
      const startPage = Math.floor(pagesUsed) + 1;
      pagesUsed += stPages;
      const endPage = Math.max(startPage, Math.ceil(pagesUsed));

      const status: ScoopEditorialStatus =
        st.editorial_status === "ready" || st.editorial_status === "review"
          ? st.editorial_status
          : "draft";
      if (st.slot !== "photo" && st.slot !== "section") {
        secWords += st.word_count || 0;
        secStatus[status] += 1;
        statusCounts[status] += 1;
      }

      for (let p = startPage; p <= endPage; p++) {
        const pageObj = ensurePage(p, {
          sectionId: secId,
          sectionTitle: secTitle,
          accentColor: secAccent,
        });
        pageObj.items.push({
          storyId: st.id,
          headline: st.headline,
          byline: st.byline,
          slot: st.slot,
          wordCount: st.word_count || 0,
          editorialStatus: status,
          sectionId: secId,
          sectionTitle: secTitle,
          accentColor: secAccent,
          isContinuation: p > startPage,
          startPage,
          endPage,
        });
      }
    }

    if (sec && stories.length === 0) {
      ensurePage(secStartPage, {
        sectionId: secId,
        sectionTitle: secTitle,
        accentColor: secAccent,
      });
      pagesUsed += 0.5;
    }

    const secEndPage = Math.max(secStartPage, Math.ceil(Math.max(1, pagesUsed)));
    sectionSummaries.push({
      id: secId,
      title: secTitle,
      kicker: sec ? sec.kicker : "FRONT MATTER",
      accentColor: secAccent,
      startPage: secStartPage,
      endPage: secEndPage,
      estPages: Math.round(secEstSum * 100) / 100,
      targetPages: sec ? sec.target_pages || 0 : 0,
      startOnRecto: sec ? Boolean(sec.start_on_recto) : false,
      insertedBlankVerso,
      wordCount: secWords,
      storyCount: stories.length,
      statusCounts: secStatus,
    });
  }

  const estPages = Math.max(1, Math.ceil(Math.max(1, pagesUsed)));
  const paddedPages = Math.max(2, estPages % 2 === 0 ? estPages : estPages + 1);
  const spineMmCream = Math.round((paddedPages / 2) * 0.115 * 100) / 100;
  const spineMmWhite = Math.round((paddedPages / 2) * 0.097 * 100) / 100;
  const spineInchesCream = Math.round((spineMmCream / 25.4) * 1000) / 1000;
  const spineInchesWhite = Math.round((spineMmWhite / 25.4) * 1000) / 1000;

  const getPage = (p: number): FlatplanPage =>
    pageMap.get(p) || {
      pageNumber: p,
      side: p === 1 ? "cover" : p === paddedPages ? "back" : p % 2 === 0 ? "verso" : "recto",
      isBlankRectoSpacer: false,
      sectionId: null,
      sectionTitle: "",
      accentColor: issue.accent_color || "#b91c1c",
      items: [],
    };

  const spreads: FlatplanSpread[] = [];
  spreads.push({
    index: 0,
    label: "Front Cover (p. 1)",
    leftPage: null,
    rightPage: getPage(1),
  });
  for (let p = 2; p < paddedPages; p += 2) {
    spreads.push({
      index: spreads.length,
      label: `Spread ${p}–${p + 1}`,
      leftPage: getPage(p),
      rightPage: getPage(p + 1),
    });
  }
  const backPage = getPage(paddedPages);
  backPage.side = "back";
  spreads.push({
    index: spreads.length,
    label: `Back Cover (p. ${paddedPages})`,
    leftPage: backPage,
    rightPage: null,
  });

  return {
    estPages,
    paddedPages,
    spineMmCream,
    spineMmWhite,
    spineInchesCream,
    spineInchesWhite,
    statusCounts,
    sections: sectionSummaries,
    spreads,
  };
}
