import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { ScoopIssue, ScoopStory } from "../src/core/types";
import { IssuePreviewCanvas } from "../src/factories/scoop/components/IssuePreviewCanvas";
import { ScoopFlatplanView } from "../src/factories/scoop/components/ScoopFlatplanView";
import { computeFlatplan } from "../src/factories/scoop/flatplan";
import { computeScoopPreflight } from "../src/factories/scoop/preflight";
import { applyMarkdownFormat, RichArticleBody } from "../src/factories/scoop/utils/richText";

function makeStory(overrides: Partial<ScoopStory> = {}): ScoopStory {
  return {
    id: 1,
    issue_id: 1,
    source_kind: "external",
    inkwell_submission_id: null,
    slot: "feature",
    position: 0,
    kicker: "SCIENCE",
    headline: "Community Microgrids Scale Up",
    subhead: "Neighborhood solar batteries cut summer outages.",
    byline: "Elena Brooks",
    dateline: "OAKRIDGE",
    pull_quote: "Shared storage kept every clinic online during August peak load.",
    body: "Paragraph one with solid reporting.\n\nParagraph two with details.",
    image_url: "/api/factories/scoop/media/sample.jpg",
    image_layout: "banner",
    image_caption: "Microgrid control room",
    image_credit: "Press Pool",
    image_fit: "cover",
    image_position: "center",
    image_height: 0,
    col_span: 1,
    box_height: 0,
    page_break_before: false,
    word_count: 150,
    ...overrides,
  };
}

function makeIssue(overrides: Partial<ScoopIssue> = {}): ScoopIssue {
  return {
    id: 1,
    masthead: "The CogWorks Dispatch",
    tagline: "Student Voices & Local Reporting",
    issue_label: "Vol. 1",
    publish_date: "Dec 14, 2026",
    format_style: "newspaper",
    paper_theme: "newsprint",
    accent_color: "#b91c1c",
    font_scale: "standard",
    editors_letter: "Welcome to our winter edition.",
    logo_url: "",
    colophon: "Typeset with Scoop",
    sidebar_widgets: [],
    media_assets: [],
    is_builtin: false,
    story_count: 1,
    total_words: 450,
    stories: [makeStory({ slot: "lead" })],
    ...overrides,
  };
}

describe("computeScoopPreflight", () => {
  it("returns 1 page and zero warnings when issue is null", () => {
    const res = computeScoopPreflight(null);
    assert.equal(res.estPages, 1);
    assert.deepEqual(res.warnings, []);
  });

  it("flags an empty edition", () => {
    const res = computeScoopPreflight(makeIssue({ stories: [], total_words: 0 }));
    assert.ok(res.warnings.some((w) => w.id === "empty"));
  });

  it("ignores photo boxes and section dividers, even when section divider is first", () => {
    const issue = makeIssue({
      stories: [
        makeStory({
          id: 10,
          slot: "section",
          position: 0,
          headline: "SCIENCE DESK",
          byline: "",
          pull_quote: "",
          image_url: "",
          word_count: 0,
        }),
        makeStory({
          id: 11,
          slot: "photo",
          position: 1,
          headline: "Campus Photo",
          byline: "",
          pull_quote: "",
          image_url: "/api/factories/scoop/media/photo.jpg",
          word_count: 0,
        }),
        makeStory({
          id: 12,
          slot: "lead",
          position: 2,
          byline: "Maya Patel",
          pull_quote: "Key quote from reporting.",
          image_url: "/api/factories/scoop/media/lead.jpg",
        }),
      ],
    });
    const res = computeScoopPreflight(issue);
    assert.equal(res.warnings.length, 0);
  });

  it("flags missing lead art, placeholder bylines, missing pull quote, and blank editor letter", () => {
    const issue = makeIssue({
      editors_letter: "   ",
      stories: [
        makeStory({ id: 20, slot: "lead", byline: "Staff Writer", pull_quote: "", image_url: "" }),
        makeStory({ id: 21, slot: "feature", byline: "N/A", pull_quote: "Good quote", image_url: "" }),
        makeStory({ id: 22, slot: "brief", byline: "", pull_quote: "Another quote", image_url: "" }),
      ],
    });
    const res = computeScoopPreflight(issue);
    const ids = new Set(res.warnings.map((w) => w.id));
    assert.ok(ids.has("lead-art"));
    assert.ok(ids.has("byline-20"));
    assert.ok(ids.has("byline-21"));
    assert.ok(ids.has("byline-22"));
    assert.ok(ids.has("pq-20"));
    assert.ok(ids.has("letter"));

    const leadArtWarn = res.warnings.find((w) => w.id === "lead-art");
    assert.deepEqual(leadArtWarn?.action, { type: "select_story", storyId: 20 });
    const letterWarn = res.warnings.find((w) => w.id === "letter");
    assert.deepEqual(letterWarn?.action, { type: "open_masthead" });
  });

  it("scales estimated pages by font_scale", () => {
    const base = makeIssue({ total_words: 1500, editors_letter: "" });
    const compact = computeScoopPreflight({ ...base, font_scale: "compact" }).estPages;
    const standard = computeScoopPreflight({ ...base, font_scale: "standard" }).estPages;
    const large = computeScoopPreflight({ ...base, font_scale: "large" }).estPages;
    assert.ok(compact <= standard && standard <= large);
    assert.ok(compact < large);
  });
});

describe("applyMarkdownFormat", () => {
  it("wraps selected text with bold and italic markers", () => {
    const ta = { selectionStart: 6, selectionEnd: 11 } as HTMLTextAreaElement;
    const bold = applyMarkdownFormat(ta, "Hello world today", "bold");
    assert.equal(bold.nextValue, "Hello **world** today");
    assert.equal(bold.selStart, 8);
    assert.equal(bold.selEnd, 13);

    const italic = applyMarkdownFormat(ta, "Hello world today", "italic");
    assert.equal(italic.nextValue, "Hello *world* today");
    assert.equal(italic.selStart, 7);
    assert.equal(italic.selEnd, 12);
  });

  it("inserts default placeholders and paragraph breaks for block formats when textarea is null", () => {
    const heading = applyMarkdownFormat(null, "Intro", "heading");
    assert.equal(heading.nextValue, "Intro\n\n## Section Subheading");

    const bullets = applyMarkdownFormat(null, "Intro", "bullets");
    assert.equal(bullets.nextValue, "Intro\n\n- First key point\n- Second key point");

    const quote = applyMarkdownFormat(null, "Intro", "quote");
    assert.equal(quote.nextValue, "Intro\n\n> Notable quote or callout line");

    const rule = applyMarkdownFormat(null, "Intro", "rule");
    assert.equal(rule.nextValue, "Intro\n\n---\n\n");
  });

  it("formats selected multi-line text into bullet points and blockquotes cleanly", () => {
    const text = "alpha\nbeta";
    const ta = { selectionStart: 0, selectionEnd: text.length } as HTMLTextAreaElement;
    assert.equal(applyMarkdownFormat(ta, text, "bullets").nextValue, "- alpha\n- beta");
    assert.equal(applyMarkdownFormat(ta, text, "quote").nextValue, "> alpha\n> beta");
  });
});

describe("RichArticleBody", () => {
  const palette = {
    bg: "#f4efe4",
    card: "#ebe4d5",
    ink: "#1c1917",
    muted: "#57534e",
    border: "#c5bba4",
  };

  it("renders headings, lists, blockquotes, rules, inline emphasis, dropCap & keeps dropCap dateline separate from first paragraph", () => {
    const body = [
      "## Section Lead",
      "---",
      "Opening sentence with **bold** and *italic*.",
      "Closing paragraph without dateline.",
      "- Item **one**\n- Item two",
      "> Shared quote\n> Second line",
    ].join("\n\n");

    const dropCapHtml = renderToStaticMarkup(
      <RichArticleBody body={body} dateline="COGWORKS" accent="#b91c1c" palette={palette} dropCap />
    );

    assert.ok(dropCapHtml.includes("<h3"));
    assert.ok(dropCapHtml.includes("Section Lead</h3>"));
    assert.ok(dropCapHtml.includes("<hr"));
    assert.ok(dropCapHtml.includes("<strong>bold</strong>"));
    assert.ok(dropCapHtml.includes("<em>italic</em>"));
    assert.ok(dropCapHtml.includes("<ul"));
    assert.ok(dropCapHtml.includes("<li>Item <strong>one</strong></li>"));
    assert.ok(dropCapHtml.includes("<blockquote"));
    assert.ok(dropCapHtml.includes('data-scoop-lead-dateline="true"'));
    assert.ok(!dropCapHtml.includes("COGWORKS — "));
    assert.equal(dropCapHtml.match(/first-letter:float-left/g)?.length, 1);

    const inlineHtml = renderToStaticMarkup(
      <RichArticleBody body={body} dateline="COGWORKS" accent="#b91c1c" palette={palette} dropCap={false} />
    );
    assert.ok(inlineHtml.includes("COGWORKS — "));
    assert.equal(inlineHtml.match(/COGWORKS — /g)?.length, 1);
  });

  it("escapes raw HTML/script payloads rather than emitting executable tags", () => {
    const html = renderToStaticMarkup(
      <RichArticleBody
        body={"Unsafe **<script>alert(1)</script>** probe"}
        accent="#b91c1c"
        palette={palette}
      />
    );
    assert.ok(!html.includes("<script>"));
    assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  });
});

describe("computeFlatplan and long-issue preflight", () => {
  it("computes facing spreads, recto blank versos, spine widths, and status tallies", () => {
    const issue = makeIssue({
      editors_letter: "",
      sections: [
        {
          id: 1,
          issue_id: 1,
          title: "Part One",
          kicker: "PART I",
          subtitle: "",
          position: 0,
          accent_color: "#0f766e",
          target_pages: 1,
          start_on_recto: false,
        },
        {
          id: 2,
          issue_id: 1,
          title: "Part Two",
          kicker: "PART II",
          subtitle: "",
          position: 1,
          accent_color: "#1d4ed8",
          target_pages: 4,
          start_on_recto: true,
        },
      ],
      stories: [
        makeStory({ id: 1, section_id: 1, word_count: 450, image_url: "", editorial_status: "ready" }),
        makeStory({ id: 2, section_id: 2, word_count: 900, image_url: "", editorial_status: "review" }),
      ],
    });
    const fp = computeFlatplan(issue);
    assert.equal(fp.statusCounts.ready, 1);
    assert.equal(fp.statusCounts.review, 1);
    const sec2 = fp.sections.find((s) => s.id === 2);
    assert.ok(sec2);
    assert.equal(sec2.insertedBlankVerso, true);
    assert.equal(sec2.startPage % 2, 1);
    assert.equal(fp.spreads[0].leftPage, null);
    assert.equal(fp.spreads[0].rightPage?.pageNumber, 1);
    assert.equal(fp.spreads[fp.spreads.length - 1].rightPage, null);
    assert.ok(fp.spineMmCream > fp.spineMmWhite && fp.spineMmWhite > 0);
  });

  it("caps repetitive warnings on 25+ story issues and flags section page-budget overflow", () => {
    const stories: ScoopStory[] = Array.from({ length: 24 }, (_, idx) =>
      makeStory({
        id: idx + 1,
        section_id: 10,
        slot: idx === 0 ? "lead" : "feature",
        byline: "Staff Writer",
        pull_quote: "",
        word_count: 900,
        image_url: "",
        editorial_status: "draft",
      })
    );
    const issue = makeIssue({
      total_words: 24 * 900,
      sections: [
        {
          id: 10,
          issue_id: 1,
          title: "Oversized Section",
          kicker: "FEATURES",
          subtitle: "",
          position: 0,
          accent_color: "#b91c1c",
          target_pages: 4,
          start_on_recto: false,
        },
      ],
      stories,
    });
    const pre = computeScoopPreflight(issue);
    assert.ok(pre.warnings.some((w) => w.id === "longform-capped-warnings"));
    assert.ok(pre.warnings.some((w) => w.id === "sec-budget-10"));
    assert.ok(pre.warnings.some((w) => w.id === "draft-remaining"));
    assert.ok(pre.warnings.length <= 15);
  });
});

describe("IssuePreviewCanvas section boundaries & scoped order", () => {
  it("keeps section divider ahead of feature story when sectionScoped is true", () => {
    const issue = makeIssue({
      format_style: "magazine",
      paper_theme: "cream",
      editors_letter: "",
      sections: [
        {
          id: 2,
          issue_id: 1,
          title: "Science & Ideas",
          kicker: "SECTION",
          subtitle: "",
          position: 0,
          accent_color: "#0f766e",
          target_pages: 0,
          start_on_recto: false,
        },
      ],
      stories: [
        makeStory({ id: 30, section_id: 2, slot: "section", position: 0, headline: "SCIENCE & IDEAS", word_count: 0 }),
        makeStory({ id: 31, section_id: 2, slot: "feature", position: 1, headline: "Climate Essay", dateline: "RESEARCH ESSAY" }),
      ],
    });
    const html = renderToStaticMarkup(<IssuePreviewCanvas issue={issue} sectionScoped />);
    const dividerPos = html.indexOf('data-scoop-section-divider="30"');
    const storyPos = html.indexOf('data-scoop-story-id="31"');
    assert.ok(dividerPos !== -1 && storyPos !== -1 && dividerPos < storyPos);
  });

  it("renders automatic section boundary headers between stories in different sections", () => {
    const issue = makeIssue({
      format_style: "magazine",
      paper_theme: "cream",
      editors_letter: "",
      sections: [
        {
          id: 1,
          issue_id: 1,
          title: "Science & Ideas",
          kicker: "SCIENCE",
          subtitle: "",
          position: 0,
          accent_color: "#0f766e",
          target_pages: 0,
          start_on_recto: false,
        },
        {
          id: 2,
          issue_id: 1,
          title: "Voices",
          kicker: "VOICES",
          subtitle: "",
          position: 1,
          accent_color: "#1d4ed8",
          target_pages: 0,
          start_on_recto: false,
        },
      ],
      stories: [
        makeStory({ id: 1, section_id: null, slot: "lead", position: 0, headline: "Cover Lead" }),
        makeStory({ id: 2, section_id: 1, slot: "feature", position: 1, headline: "Climate Feature" }),
        makeStory({ id: 3, section_id: 2, slot: "feature", position: 2, headline: "Voices Feature" }),
      ],
    });
    const html = renderToStaticMarkup(<IssuePreviewCanvas issue={issue} sectionScoped={false} />);
    const sec1Hdr = html.indexOf('data-scoop-auto-section-header="1"');
    const story2Pos = html.indexOf('data-scoop-story-id="2"');
    const sec2Hdr = html.indexOf('data-scoop-auto-section-header="2"');
    const story3Pos = html.indexOf('data-scoop-story-id="3"');
    assert.ok(sec1Hdr !== -1 && story2Pos !== -1 && sec2Hdr !== -1 && story3Pos !== -1);
    assert.ok(sec1Hdr < story2Pos && story2Pos < sec2Hdr && sec2Hdr < story3Pos);
  });
});

describe("Scoop Print Craft: Discrete Sheets, Magazine TOC, Distinct Pull Quotes & Binding Mode", () => {
  it("renders discrete US Letter sheet cards with running headers/folios and no overlay line", () => {
    const issue = makeIssue({
      format_style: "magazine",
      paper_theme: "cream",
      editors_letter: "Welcome to our test edition.",
      sidebar_widgets: [{ id: "w1", kind: "facts", title: "Fast Facts", items: ["Item 1", "Item 2"] }],
      stories: [
        makeStory({ id: 1, slot: "lead", position: 0, headline: "Cover Essay", word_count: 300 }),
        makeStory({
          id: 2,
          slot: "feature",
          position: 1,
          headline: "Second Sheet Feature",
          page_break_before: true,
          word_count: 600,
        }),
      ],
    });
    const html = renderToStaticMarkup(<IssuePreviewCanvas issue={issue} sheetMode />);
    assert.ok(html.includes('data-scoop-sheet-page="1"'));
    assert.ok(html.includes('data-scoop-sheet-page="2"'));
    assert.ok(html.includes('data-scoop-sheet-running-header="2"'));
    assert.ok(html.includes("Page 1 of 2"));
    assert.ok(html.includes("Page 2 of 2"));
    assert.ok(!html.includes("Page 1 End"));
  });

  it("renders in-proof Magazine Contents TOC and rule-styled pull quotes", () => {
    const issue = makeIssue({
      format_style: "magazine",
      paper_theme: "cream",
      stories: [
        makeStory({ id: 1, slot: "lead", position: 0, headline: "Cover Essay", pull_quote: "Lead quote text." }),
        makeStory({ id: 2, slot: "feature", position: 1, headline: "Feature Two", pull_quote: "Second quote." }),
        makeStory({ id: 3, slot: "feature", position: 2, headline: "Feature Three", pull_quote: "" }),
      ],
    });
    const html = renderToStaticMarkup(<IssuePreviewCanvas issue={issue} />);
    assert.ok(html.includes('data-scoop-mag-toc="true"'));
    assert.ok(html.includes('data-scoop-pull-quote="true"'));
    assert.ok(html.includes("border-t-2 border-b"));
  });

  it("switches Flatplan binding mode between Saddle-Stitch (<36 pp) and Perfect-Bound (>=36 pp)", () => {
    const noopAsync = async () => {};
    const noop = () => {};
    const thinIssue = makeIssue({
      total_words: 1500,
      stories: [makeStory({ id: 1, slot: "lead", word_count: 1500 })],
    });
    const thinHtml = renderToStaticMarkup(
      <ScoopFlatplanView
        issue={thinIssue}
        onOpenSectionProof={noop}
        onSelectStoryInProof={noop}
        onCreateSection={noopAsync}
        onMoveSection={noopAsync}
        onDeleteSection={noopAsync}
        onToggleSectionRecto={noopAsync}
        onMoveStoryToSection={noopAsync}
      />
    );
    assert.ok(thinHtml.includes('data-scoop-binding-mode="saddle_stitch"'));
    assert.ok(thinHtml.includes("Saddle-Stitch Binding"));

    const thickStories = Array.from({ length: 20 }, (_, i) =>
      makeStory({ id: i + 1, slot: i === 0 ? "lead" : "feature", position: i, word_count: 900 })
    );
    const thickIssue = makeIssue({ total_words: 18000, stories: thickStories });
    const thickHtml = renderToStaticMarkup(
      <ScoopFlatplanView
        issue={thickIssue}
        onOpenSectionProof={noop}
        onSelectStoryInProof={noop}
        onCreateSection={noopAsync}
        onMoveSection={noopAsync}
        onDeleteSection={noopAsync}
        onToggleSectionRecto={noopAsync}
        onMoveStoryToSection={noopAsync}
      />
    );
    assert.ok(thickHtml.includes('data-scoop-binding-mode="perfect_bound"'));
    assert.ok(thickHtml.includes("Perfect-Bound Spine"));
  });

  it("renders Spread Ladder story tiles as draggable role=button divs inside droppable page cards", () => {
    const noopAsync = async () => {};
    const noop = () => {};
    const issue = makeIssue({
      stories: [makeStory({ id: 77, slot: "lead", headline: "Draggable Spread Story" })],
    });
    const html = renderToStaticMarkup(
      <ScoopFlatplanView
        issue={issue}
        onOpenSectionProof={noop}
        onSelectStoryInProof={noop}
        onCreateSection={noopAsync}
        onMoveSection={noopAsync}
        onDeleteSection={noopAsync}
        onToggleSectionRecto={noopAsync}
        onMoveStoryToSection={noopAsync}
        onDropStoryInFlatplan={noopAsync}
      />
    );
    assert.ok(html.includes('data-scoop-flatplan-page="1"'));
    assert.ok(html.includes('role="button"'));
    assert.ok(html.includes('draggable="true"'));
    assert.ok(html.includes('data-scoop-flatplan-story="77"'));
    assert.ok(!html.includes('<button type="button" draggable="true"'));
  });

  it("renders per-story 2-column and 3-column prose CSS classes in Magazine Page Proof", () => {
    const issue = makeIssue({
      format_style: "magazine",
      paper_theme: "cream",
      editors_letter: "",
      stories: [
        makeStory({ id: 10, slot: "lead", text_columns: 2, headline: "Two-Col Magazine Lead" }),
        makeStory({ id: 11, slot: "feature", col_span: 2, text_columns: 3, headline: "Three-Col Feature" }),
      ],
    });
    const html = renderToStaticMarkup(
      <IssuePreviewCanvas issue={issue} onDropStory={() => {}} onResizeStory={() => {}} />
    );
    assert.ok(html.includes('data-text-cols="2"'));
    assert.ok(html.includes("md:columns-2"));
    assert.ok(html.includes('data-text-cols="3"'));
    assert.ok(html.includes("md:columns-3"));
    assert.ok(html.includes("Text: 2c"));
    assert.ok(html.includes("Text: 3c"));
  });

  it("renders a prominent section-aware dropzone when viewing an empty scoped section", () => {
    const emptyIssue = makeIssue({
      format_style: "magazine",
      paper_theme: "cream",
      stories: [],
    });
    const html = renderToStaticMarkup(
      <IssuePreviewCanvas
        issue={emptyIssue}
        sectionScoped
        activeSectionLabel="The Funnies"
        onDropStoryToCanvas={() => {}}
      />
    );
    assert.ok(html.includes('data-scoop-empty-dropzone="true"'));
    assert.ok(html.includes("The Funnies"));
    assert.ok(html.includes("Drag any story or photo box from Lineup"));
    assert.ok(!html.includes("No stories in this edition yet"));
  });

  it("shifts flatplan pages by +1 and renders dedicated Front Cover in Proof & Discrete Sheet Mode", () => {
    const issue = makeIssue({
      format_style: "magazine",
      paper_theme: "cream",
      cover_page_enabled: true,
      cover_teasers: [
        { kicker: "SCIENCE", headline: "Quantum Mirrors" },
        { kicker: "VOICES", headline: "Notes on Craft" },
      ],
      stories: [
        makeStory({ id: 101, slot: "lead", headline: "Lead Cover Story" }),
        makeStory({ id: 102, slot: "feature", headline: "Inside Feature" }),
        makeStory({ id: 103, slot: "column", headline: "Back Column" }),
      ],
    });
    const fp = computeFlatplan(issue);
    assert.equal(fp.spreads[0].rightPage?.sectionTitle, "Front Cover");
    assert.equal(fp.spreads[1].leftPage?.items[0].headline, "Lead Cover Story");

    const continuousHtml = renderToStaticMarkup(<IssuePreviewCanvas issue={issue} />);
    assert.ok(continuousHtml.includes('data-scoop-cover-page="true"'));
    assert.ok(continuousHtml.includes("Quantum Mirrors"));
    assert.ok(continuousHtml.includes("Inside Edition"));

    const sheetHtml = renderToStaticMarkup(<IssuePreviewCanvas issue={issue} sheetMode />);
    assert.ok(sheetHtml.includes('data-scoop-sheet-page="1"'));
    assert.ok(sheetHtml.includes('data-scoop-sheet-page="2"'));
    assert.ok(sheetHtml.includes('data-scoop-cover-page="true"'));
    assert.ok(sheetHtml.includes('data-scoop-mag-toc="true"'));
  });

  it("renders a dedicated Front Cover card on Spread Ladder Page 1 instead of Padding / Open Folio when Cover Mode is enabled", () => {
    const noopAsync = async () => {};
    const noop = () => {};
    const issue = makeIssue({
      format_style: "magazine",
      cover_page_enabled: true,
      stories: [
        makeStory({ id: 201, slot: "lead", headline: "Winter Cover Essay" }),
        makeStory({ id: 202, slot: "feature", headline: "Second Feature" }),
      ],
    });
    const html = renderToStaticMarkup(
      <ScoopFlatplanView
        issue={issue}
        onOpenSectionProof={noop}
        onSelectStoryInProof={noop}
        onCreateSection={noopAsync}
        onMoveSection={noopAsync}
        onDeleteSection={noopAsync}
        onToggleSectionRecto={noopAsync}
        onMoveStoryToSection={noopAsync}
        onDropStoryInFlatplan={noopAsync}
      />
    );
    assert.ok(html.includes('data-scoop-flatplan-cover-card="true"'));
    assert.ok(html.includes("Winter Cover Essay"));
    assert.ok(html.includes("Drop any story here to set Cover Lead"));
  });
});
