import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { DeepDiveDossier, DistillerBrief, FactoryInfo, ScoopIssue } from "../src/core/types";
import { DistillerBriefPanel } from "../src/factories/distiller/components/DistillerBriefPanel";
import {
  buildBriefMarkdown,
  buildPrintableBriefHtml,
  filterDistillerBriefs,
  getCodexChaptersForFactory,
} from "../src/factories/distiller/helpers";

function makeBrief(overrides: Partial<DistillerBrief> = {}): DistillerBrief {
  return {
    id: 42,
    title: "Eyring Transition-State & Kinetic Isotope Effects",
    source_type: "url",
    source_label: "chem.libretexts.org",
    target_factory_id: "pchem",
    lens: "exam_prep",
    source_excerpt: "Full source excerpt covering zero-point energy differences between C-H and C-D bonds.",
    summary: "Replacing C-H with C-D lowers reactant ZPE and slows rate-determining cleavage.",
    claims: [
      "Heavier deuterium lowers zero-point vibrational energy.",
      "Primary KIE magnitudes typically span 2 to 7 at 298 K.",
    ],
    formulas: [{ label: "Eyring Equation", latex: "k = (k_B T / h) \\exp(-\\Delta G^{\\ddagger} / R T)" }],
    glossary: [{ term: "Zero-Point Energy", definition: "Lowest quantized vibrational state energy at 0 K." }],
    questions: ["Why does C-D cleavage show a larger barrier than C-H cleavage?"],
    flashcards: [
      {
        topic: "Primary KIE",
        front: "Why does C-D react slower than C-H in a rate-determining cleavage step?",
        back: "Lower C-D zero-point energy widens the activation barrier to the transition state.",
        hint: "Compare reactant ground-state wells.",
        formula_or_smiles: "k_H / k_D > 1",
        minted: false,
      },
    ],
    minted_count: 0,
    sent_to_codex: false,
    sent_to_codex_chapter: "",
    sent_to_deepdive_slug: "",
    sent_to_scoop_issue_id: 0,
    model_used: "offline-distiller",
    created_at: "2026-12-17T12:00:00Z",
    ...overrides,
  };
}

describe("Source Distiller helpers", () => {
  it("resolves real Codex chapters per Lore studio including Unit 0", () => {
    const orgoChapters = getCodexChaptersForFactory("orgo");
    assert.ok(orgoChapters.some((ch) => ch.id === "orgo-ch-0" && ch.chapterNum === 0));
    assert.ok(orgoChapters.some((ch) => ch.id === "orgo-ch-1" && ch.chapterNum === 1));

    const fallback = getCodexChaptersForFactory("unknown-studio");
    assert.equal(fallback[0].id, "unknown-studio-ch-0");
  });

  it("exports Markdown and safely escaped printable HTML", () => {
    const brief = makeBrief({ title: "Acid <Base> & Salt Equilibrium" });
    const md = buildBriefMarkdown(brief, "Physical Chemistry");
    assert.match(md, /# Acid <Base> & Salt Equilibrium/);
    assert.match(md, /## Glossary/);
    assert.match(md, /Zero-Point Energy/);
    assert.match(md, /## SM-2 Flashcards/);

    const html = buildPrintableBriefHtml(brief, "Physical Chemistry");
    assert.match(html, /<!doctype html>/i);
    assert.match(html, /Acid &lt;Base&gt; &amp; Salt Equilibrium/);
    assert.ok(!html.includes("<Base>"));
  });

  it("filters Saved Briefs by search query, studio, and source type", () => {
    const list = [
      makeBrief({ id: 1, title: "Prime Editing", target_factory_id: "molbio", source_type: "text", claims: ["Nickase avoids DSBs."] }),
      makeBrief({ id: 2, title: "Eyring Kinetics", target_factory_id: "pchem", source_type: "url" }),
      makeBrief({ id: 3, title: "GQA Attention", target_factory_id: "llm", source_type: "upload", claims: ["Reduces KV cache memory bandwidth."] }),
    ];

    assert.equal(filterDistillerBriefs(list, { factoryId: "pchem" }).length, 1);
    assert.equal(filterDistillerBriefs(list, { sourceType: "upload" })[0].id, 3);
    assert.equal(filterDistillerBriefs(list, { query: "deuterium" }).length, 1);
    assert.equal(filterDistillerBriefs(list, { query: "nonexistent" }).length, 0);
  });
});

describe("DistillerBriefPanel render", () => {
  it("renders tabbed brief controls, dossier picker, Codex unit picker, Feynman & Scoop bridges", () => {
    const loreFactories: FactoryInfo[] = [
      {
        id: "pchem",
        name: "Physical Chemistry",
        wing: "lore",
        tagline: "",
        description: "",
        accent: "#38bdf8",
        icon: "atom",
      } as FactoryInfo,
    ];
    const dossiers: DeepDiveDossier[] = [
      {
        id: 1,
        slug: "protein-folding",
        title: "Protein Folding Funnel",
        subtitle: "",
        tagline: "",
        accent_color: "#38bdf8",
        is_builtin: true,
        has_riemann_lab: false,
        why_now: [],
        depth_ladder: {
          intuition: { heading: "", summary: "", body: "" },
          college: { heading: "", summary: "", body: "" },
          frontier: { heading: "", summary: "", body: "" },
        },
        key_formulas: [],
        lore_links: [],
        milestones: [],
        notes: [],
      },
    ];
    const scoopIssues: ScoopIssue[] = [
      {
        id: 9,
        masthead: "The Meridian Review",
        tagline: "",
        issue_label: "Vol. 1",
        publish_date: "",
        format_style: "magazine",
        paper_theme: "cream",
        accent_color: "#b91c1c",
        font_scale: "standard",
        editors_letter: "",
        is_builtin: true,
        stories: [],
        story_count: 0,
      },
    ];

    const html = renderToStaticMarkup(
      <DistillerBriefPanel
        brief={makeBrief()}
        loreFactories={loreFactories}
        dossiers={dossiers}
        scoopIssues={scoopIssues}
        onBriefUpdated={() => {}}
        onLaunchFactory={() => {}}
        onSendToFeynman={() => {}}
        onBanner={() => {}}
      />
    );

    assert.match(html, /Overview &amp; Claims/);
    assert.match(html, /Flashcards \(1\)/);
    assert.match(html, /Glossary &amp; Questions \(2\)/);
    assert.match(html, /Formulas &amp; Source \(1\)/);
    assert.match(html, /Create New Dossier from Brief/);
    assert.match(html, /Draft Story in Scoop/);
    assert.match(html, /Teach Back in Feynman/);
    assert.match(html, /Copy Markdown/);
    assert.match(html, /Print Sheet/);
  });
});
