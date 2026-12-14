import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { LingartLabAction } from "../../core/types";

export const LINGART_CODEX_CHAPTERS: CodexChapter<LingartLabAction>[] = [
  {
    id: "la-ch1-phonetics",
    unitId: "la1-phonetics",
    chapterNum: 1,
    code: "Chapter 1 · Acoustic Phonetics",
    title: "Formant Frequencies F1/F2 & the Physical Geography of the IPA Chart",
    subtitle: "Why Tongue Height Maps Inversely to F1 and Frontness Maps Directly to F2",
    accent: "#2dd4bf",
    readMinutes: 6,
    hook: "Human throats are adjustable acoustic pipes: how do two numbers (`F1`, `F2` in Hz) locate every spoken vowel from `/i/` ('beet') to `/ɑ/` ('father') cleanly?",
    keyTakeaway:
      "Opening the jaw lowers the tongue and raises **F1** (`280 → 760 Hz`); pulling the tongue backward lowers **F2** (`2250 → 900 Hz`) cleanly.",
    featuredDemoId: "lingart-phonetics",
    featuredDemoLabel: "Explore IPA Vowel Space",
    labId: "lalab-1-phonetics",
    labTitle: "Lab 1: Phonetics & Grimm's Law",
    sections: [
      {
        id: "la-1-trapezoid",
        heading: "1. Sweeping Jaw Height vs Tongue Frontness",
        body: "Drag `F1` and `F2` inside IPA Phonetics Lab to watch the orange vocal-tract target sweep directly between `/i/`, `/æ/`, `/ɑ/`, `/u/`, and neutral Schwa `/ə/`.",
        links: [
          {
            label: "Jump From High-Front /i/ to Low-Back /ɑ/",
            description: "Inspect formant acoustics inside the IPA trapezoid",
            kind: "sandbox",
            action: { tab: "phonetics-lab", f1Hz: 760, f2Hz: 1100, rounded: false },
          },
        ],
      },
    ],
  },
  {
    id: "la-ch2-syntax",
    unitId: "la2-syntax",
    chapterNum: 2,
    code: "Chapter 2 · Generative Syntax",
    title: "Hierarchical Constituency Trees & Structural Ambiguity",
    subtitle: "Why Sentences Are Nested Trees Rather Than Flat Word Beads",
    accent: "#14b8a6",
    readMinutes: 6,
    hook: "Wait—did *you* use the telescope, or was the *astronomer* holding it? Identical words in identical order snap into opposite meanings!",
    keyTakeaway:
      "Mental grammar parses hierarchical **constituency trees** (`VP` vs `NP` attachment) and obeys **Syntax Autonomy** (`Colorless green ideas sleep furiously`).",
    featuredDemoId: "lingart-syntax",
    featuredDemoLabel: "Rewire Syntax Parse Trees",
    labId: "lalab-2-syntax",
    labTitle: "Lab 2: Constituency Trees",
    sections: [
      {
        id: "la-2-trees",
        heading: "1. Prepositional Attachment & Chomsky's Autonomy",
        body: "Toggle Tree A vs Tree B inside Syntax Trees Lab to watch the `PP` branch jump physically from the Verb Phrase to the Noun Phrase.",
        links: [
          {
            label: "Flip 'with the telescope' Attachment",
            description: "Toggle VP instrument vs NP astronomer modifier tree",
            kind: "sandbox",
            action: { tab: "syntax-lab", sentenceId: "telescope", interpretation: "B" },
          },
          {
            label: "Test 'Colorless green ideas sleep furiously'",
            description: "Verify grammatical hierarchy beats scrambled probability",
            kind: "sandbox",
            action: { tab: "syntax-lab", sentenceId: "colorless_green", interpretation: "A" },
          },
        ],
      },
    ],
  },
  {
    id: "la-ch3-evolution",
    unitId: "la3-evolution",
    chapterNum: 3,
    code: "Chapter 3 · Grimm's Law",
    title: "Historical Sound Laws & the Alphabet Compression Revolution",
    subtitle: "Tracking PIE *pṓds → Latin pēs → English 'foot' Without Exception",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Why does *paternal* use a `p` while *father* starts with `f`—even though both came from the exact same spoken ancestor word?",
    keyTakeaway:
      "**Grimm's Law** transformed PIE voiceless stops (`*p, *t, *k`) into Germanic fricatives (`f, θ, h`) and voiced stops (`*b, *d, *g`) into (`p, t, k`) across entire vocabularies systematically.",
    labId: "lalab-1-phonetics",
    labTitle: "Lab 1: Grimm's Cognate Tracker",
    sections: [
      {
        id: "la-3-cognates",
        heading: "1. Phonemic Compression & Regular Sound Laws",
        body: "Inspect PIE `*pṓds` inside Phonetics & Grimm's Lab: two blind historical consonant shifts (`*p → f` and `*d → t`) turn Latin *ped-* cleanly into English *foot*!",
        links: [
          {
            label: "Trace Double Shift (*pṓds → foot)",
            description: "Inspect Latin/Greek vs English/German cognate pairs",
            kind: "sandbox",
            action: { tab: "phonetics-lab", cognateId: "ped" },
          },
        ],
      },
    ],
  },
  {
    id: "la-ch4-pragmatics",
    unitId: "la4-pragmatics",
    chapterNum: 4,
    code: "Chapter 4 · Pragmatics",
    title: "Grice's Cooperative Maxims, Implicature & Speech Acts",
    subtitle: "Computing Unspoken Intent Beyond Literal Semantics",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "Asking 'Can you pass the salt?' literally asks about muscle ability—yet passing only 'Yes' violates human conversation completely.",
    keyTakeaway:
      "Speakers compute indirect meaning whenever someone bends **Grice's Maxims** (Quantity, Quality, Relation, Manner), while institutional **Performative Speech Acts** mutate legal/social reality instantly.",
    labId: "lalab-4-synthesis",
    labTitle: "Lab 4: Pragmatics & Art Drills",
    sections: [
      {
        id: "la-4-grice",
        heading: "1. Saussure's Sign & Weak Sapir–Whorf",
        body: "Strong linguistic determinism fails cleanly, yet habitual categories nudge attention—building on Saussure's insight that meaning arises systematically from sign contrast rather than essence.",
      },
    ],
  },
  {
    id: "la-ch5-visual",
    unitId: "la5-visual",
    chapterNum: 5,
    code: "Chapter 5 · Visual Optics",
    title: "Brunelleschi Linear Perspective, φ Proportion & Opponent Color",
    subtitle: "Projecting 3D Space Onto 2D Geometry & Retinal Push-Pull Contrast",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "How did Renaissance painters jump abruptly from flat medieval gold-leaf backgrounds to hauntingly deep hallways?",
    keyTakeaway:
      "Every depth-orthogonal ray converges onto a single **Vanishing Point** pinned on the eye-level **Horizon Line**, paired with **Golden Ratio `φ ≈ 1.618`** breaks and antagonistic **R–G / Y–B** color contrast.",
    featuredDemoId: "lingart-visual",
    featuredDemoLabel: "Tune Perspective & Color",
    labId: "lalab-3-visual",
    labTitle: "Lab 3: Perspective & Arch Lab",
    sections: [
      {
        id: "la-5-persp",
        heading: "1. Horizon Lines & Color Harmonies",
        body: "Move the Vanishing Point `(X, Y)` live inside Visual Lab and compare Complementary vs Triadic HSL opponent palettes.",
        links: [
          {
            label: "Launch 1-Point Perspective & Golden Ratio Grid",
            description: "Sweep Horizon Eye Level and color harmony wheels",
            kind: "sandbox",
            action: { tab: "visual-lab", mode: "perspective", harmony: "triadic" },
          },
        ],
      },
    ],
  },
  {
    id: "la-ch6-architecture",
    unitId: "la6-architecture",
    chapterNum: 6,
    code: "Chapter 6 · Masonry Statics",
    title: "Stone Lintels, Outward Arch Thrust (H = wL²/8h) & Gothic Ribs",
    subtitle: "Why Flat Beams Snap Under Tension While Inverted Catenaries Stand Pure Compression",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "Stone crushes magnificently under heavy compression yet snaps like chalk when stretched slightly—so how did medieval builders roof 40-meter halls in stone?",
    keyTakeaway:
      "Flat beams suffer quadratic **`wL²/8`** tensile cracks; curving weight into **Pointed Gothic arches** cuts horizontal thrust **`H = wL²/(8h)`**, letting exterior **flying buttresses** clear walls for glass.",
    featuredDemoId: "lingart-visual",
    featuredDemoLabel: "Break Lintel vs Pointed Arch",
    labId: "lalab-3-visual",
    labTitle: "Lab 3: Arch & Lintel Statics",
    sections: [
      {
        id: "la-6-statics",
        heading: "1. Bending Fracture vs Compression Force Lines",
        body: "Set Span = 16 m on `Stone Lintel` to watch bottom tensile fracture stress surge, then switch to `Pointed Gothic` and lift Rise `h` to slash outward horizontal thrust!",
        links: [
          {
            label: "Compare Stone Lintel vs Tall Pointed Gothic Arch",
            description: "Inspect H = wL²/(8h) lateral thrust reduction",
            kind: "sandbox",
            action: { tab: "visual-lab", mode: "arch", structureType: "pointed_gothic", spanM: 16, riseM: 11 },
          },
        ],
      },
    ],
  },
];
