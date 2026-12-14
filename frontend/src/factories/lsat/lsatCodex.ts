import type { CodexChapter } from "../../core/components/LoreCodexTab";

export interface LsatLabAction {
  tab: "exam" | "rc" | "labs" | "codex" | "recall";
  sectionFilter?: string;
}

export const LSAT_CODEX_CHAPTERS: CodexChapter<LsatLabAction>[] = [
  {
    id: "lsat-ch1-assumptions",
    unitId: "lr_assumptions",
    chapterNum: 1,
    code: "Chapter 1 · Assumptions & Causal Flaws",
    title: "Necessary vs. Sufficient Assumptions & The Negation Test",
    subtitle: "Separating Unstated Floor Requirements From Conclusion-Sealing Rules",
    accent: "#e11d48",
    readMinutes: 6,
    hook: "How do top 175+ scorers distinguish an answer choice that MUST be true for an argument to stand from an extreme distractor that merely sounds helpful?",
    keyTakeaway:
      "**Necessary Assumptions** are the modest unstated floor (`negating it breaks the argument`), whereas **Sufficient Assumptions** seal 100% of the premise-to-conclusion gap deductively.",
    sections: [
      {
        id: "lsat-1-negation",
        heading: "1. The LSAT Negation Test & Causal Confounders",
        body: "Always watch out for raw-count numerators mistaken for incidence rates (`exposure denominators`), reverse causality (`Y → X`), and common confounders (`Z`). Negate your candidate Necessary Assumption mentally—if the author's conclusion immediately falls apart, you locked the right choice.",
        links: [
          {
            label: "Launch 120–180 Assumption Drill",
            description: "Practice Necessary, Sufficient, Weaken & Paradox items live",
            kind: "sandbox",
            action: { tab: "exam", sectionFilter: "lr_assumptions" },
          },
        ],
      },
    ],
  },
  {
    id: "lsat-ch2-conditionals",
    unitId: "lr_formal",
    chapterNum: 2,
    code: "Chapter 2 · Formal Logic & Contrapositives",
    title: "Sufficient vs. Necessary Triggers, Unless-Translation & Quantifiers",
    subtitle: "Eliminating Mistaken Reversals and Quantifier Scope Creep Permanently",
    accent: "#e11d48",
    readMinutes: 6,
    hook: "Why does translating `'P only if Q'` backward (`Q → P` instead of `P → Q`) ruin whole chains of Parallel Flaw and Must Be True questions?",
    keyTakeaway:
      "`If / All / Every` open the arrow tail (`A →`); `Only if / Must / Requires` anchor the arrowhead (`→ B`); `Unless` means `If NOT` cleanly.",
    sections: [
      {
        id: "lsat-2-demorgan",
        heading: "1. Chaining Contrapositives & De Morgan Negations",
        body: "Negating `(A AND B)` yields `(~A OR ~B)`, and `Some` (`≥ 1`) never upgrades into `Most` (`>50%`) or `All`. Open the Logic Labs tab to test contrapositive chains interactively.",
        links: [
          {
            label: "Open Contrapositive & Negation Labs",
            description: "Build chains & test De Morgan deductions cleanly",
            kind: "sandbox",
            action: { tab: "labs" },
          },
        ],
      },
    ],
  },
  {
    id: "lsat-ch3-rc",
    unitId: "rc",
    chapterNum: 3,
    code: "Chapter 3 · Reading Comprehension Architecture",
    title: "VIEWSTAMP Passage Mapping, Tone Calibration & Comparative Passages",
    subtitle: "Reading for Argumentative Skeleton & Authorial Voice Without Slowing Down",
    accent: "#e11d48",
    readMinutes: 6,
    hook: "Why do fast readers miss RC questions by falling for true facts cited by an opponent whom the passage author later refutes?",
    keyTakeaway:
      "Tag **who holds each view** (`[Author]` vs `[Critics]`), highlight pivot markers (`Yet`, `However`), and match measured academic tone (`qualified skepticism`, never extreme outrage).",
    sections: [
      {
        id: "lsat-3-comp",
        heading: "1. Comparative Passage A vs. Passage B Bridges",
        body: "Practice highlighting claims inside our Comparative Jurisprudence and Statistical Tort Liability passages under RC Passages.",
        links: [
          {
            label: "Open RC Comparative Passages",
            description: "Read, highlight claims & check answers cleanly",
            kind: "sandbox",
            action: { tab: "rc" },
          },
        ],
      },
    ],
  },
  {
    id: "lsat-ch4-metacognition",
    unitId: "lr_assumptions",
    chapterNum: 4,
    code: "Chapter 4 · Exam Pacing & Lore Bridges",
    title: "Wrong-Answer Stripping, Pacing Discipline & Cross-Studio Lore Remediation",
    subtitle: "Converting Every Missed Trap Question Into Permanent Domain Pattern Recognition",
    accent: "#e11d48",
    readMinutes: 5,
    hook: "Most score jumps from 155 to 170+ come not from reading faster—but from spotting why all four wrong choices fail inside 5 seconds.",
    keyTakeaway:
      "Use test-day **strikethrough elimination** right next to every A–E choice, diagnose your exact trap, and jump directly into CogWorks `logic`, `rhetoric`, or `lawhist` labs to seal weak spots.",
    sections: [
      {
        id: "lsat-4-remediation",
        heading: "1. Translating Missed Questions Into Lore Mastery",
        body: "After confirming each answer inside the 120–180 Simulator, read the Trap Diagnostic note and click the direct Lore bridge button (`logic`, `rhetoric`, `lawhist`, `philosophy`) to attack the root blindspot immediately.",
        links: [
          {
            label: "Open 120–180 LSAT Simulator",
            description: "Practice A–E drills with live strikethrough elimination",
            kind: "sandbox",
            action: { tab: "exam" },
          },
        ],
      },
    ],
  },
];
