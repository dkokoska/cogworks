import type { CodexChapter } from "../../core/components/LoreCodexTab";

export interface ChemQualLabAction {
  tab: "exam" | "oral" | "chalk" | "codex" | "recall";
  track?: string;
  divisionFilter?: string;
  oralCaseId?: string;
}

export const CHEMQUAL_CODEX_CHAPTERS: CodexChapter<ChemQualLabAction>[] = [
  {
    id: "chemqual-ch1-written",
    unitId: "org_physorg",
    chapterNum: 1,
    code: "Chapter 1 · ACS & Departmental Written Quals",
    title: "Diagnosing Mechanism, Orbital Parity & Rate-Determining Traps Fast",
    subtitle: "Broad 4-Division Strategy Across Org/PhysOrg, P-Chem, Inorganic & Analytical",
    accent: "#f97316",
    readMinutes: 6,
    hook: "Most graduate students miss qualifying exam problems not from forgetting reaction names, but from swapping $\\sigma^+$ vs $\\sigma^-$, forgetting $4n$ thermal conrotation, or assuming a minor 2% conformer makes minor product.",
    keyTakeaway:
      "Triage every written question by **symmetry/electron count**, **thermodynamic vs kinetic control** (Curtin-Hammett!), and **diagnostic spectroscopic proof** ($^1\\text{H}$/$^{13}\\text{C}$ HMBC, $\\nu(\\text{CO})$, $\\Delta E_p = 59/n\\text{ mV}$).",
    sections: [
      {
        id: "cq-1-s1",
        heading: "1. Pick-Your-Track vs Cumulative Exams (Cumes)",
        body: "Practice both cumulative broad exams covering all four divisions and focused track drills targeting your doctoral specialization (`Organic/PhysOrg`, `P-Chem/Quantum`, `Inorganic/Catalysis`, `Analytical/Spec`). Every explanation links straight back to interactive Lore studios.",
        links: [
          {
            label: "Launch Broad 4-Division Qual Simulator",
            description: "Run mixed PhD exam items with instant trap notes & Lore jump links",
            kind: "sandbox",
            action: { tab: "exam", track: "broad_core", divisionFilter: "" },
          },
        ],
      },
    ],
  },
  {
    id: "chemqual-ch2-oral",
    unitId: "inorg_cat",
    chapterNum: 2,
    code: "Chapter 2 · 2nd-Year Oral Candidacy Defense",
    title: "Surviving Adversarial Committee Questions & Experimental Controls",
    subtitle: "Why Committees Probe Poisoning Tests, Alternative Mechanisms & Falsifiability",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "You finish slide 12 of your G2 candidacy defense and a professor asks calmly: 'How do you know leached nanoparticles aren't running your cross-coupling—or that an EC chemical step isn't masquerading as slow $k^0$?'",
    keyTakeaway:
      "Never answer with hand-waving or generic 'we'll optimize conditions.' Name the **exact decisive control** (`Hg(0) drop test + Maitlis 3-phase`, `isotope-labeled KIE`, `Grubbs G with suspect included`, or `transient absorption series`) and what opposite outcome falsifies your hypothesis.",
    sections: [
      {
        id: "cq-2-s1",
        heading: "1. The 4-Pillar Oral Committee Framework",
        body: "Strong PhD defenses consistently hit four bases: **(1) Decisive falsification / poisoning control**, **(2) Elementary step & thermodynamic isolation**, **(3) Spectroscopic / kinetic quantitative metric**, and **(4) Orthogonal substrate or solvent perturbation test**.",
        links: [
          {
            label: "Enter Oral Committee Defense Arena",
            description: "Defend Suzuki catalysis, Marcus Inverted dyads & 2D NMR trace isolation",
            kind: "sandbox",
            action: { tab: "oral", oralCaseId: "oral_suzuki_cat" },
          },
        ],
      },
    ],
  },
  {
    id: "chemqual-ch3-chalk",
    unitId: "pchem_quantum",
    chapterNum: 3,
    code: "Chapter 3 · Rapid Chalk-Talk Fluency",
    title: "60-Second Whiteboarding Without Notes or Calculators",
    subtitle: "Drawing Frost Circles, Vaska 16e- Counts, Franck-Condon & Van Deemter Cold",
    accent: "#10b981",
    readMinutes: 5,
    hook: "When handed a dry-erase marker in an oral exam, hesitation kills confidence. Fluent chemists anchor on three numbers: Frost vertex-down ($\\alpha \\pm 2\\beta$), $i_p \\propto n^{3/2}\\nu^{1/2}$, and $\\Delta E_p = 59/n\\text{ mV}$.",
    keyTakeaway:
      "Rapid chalk-talk checks burn core visual heuristics into working memory so complex committee follow-ups assemble from first principles in seconds.",
    sections: [
      {
        id: "cq-3-s1",
        heading: "1. Eight High-Frequency Chalkboard Traps",
        body: "Drill electrocyclic diastereomer flips, nonlinear V-shaped Hammett breaks, $q_{\\text{rot}}$ vs $q_{\\text{vib}}$ orders of magnitude, Vaska's complex electron counting, and surface vs diffusing CV scaling.",
        links: [
          {
            label: "Practice Rapid Chalk-Talk Drills",
            description: "Test all 8 whiteboard checkpoints with step-by-step proofs",
            kind: "sandbox",
            action: { tab: "chalk" },
          },
        ],
      },
    ],
  },
  {
    id: "chemqual-ch4-writing",
    unitId: "analyt_spec",
    chapterNum: 4,
    code: "Chapter 4 · JACS, GRFP & Original Proposals",
    title: "Grant & Manuscript Calibration via Inkwell Chem PhD Rubrics",
    subtitle: "Polishing 2nd-Year Original Research Proposals (ORP) & NSF GRFP Statements",
    accent: "#ec4899",
    readMinutes: 5,
    hook: "Great experiments still fail funding and candidacy reviews if your Aims read like trial-and-error screening or your Supporting Information omits HRMS ppm precision and mechanistic controls.",
    keyTakeaway:
      "Use CogWorks' dedicated **Inkwell · Chem PhD / Graduate Research** rubrics (`JACS Manuscript & SI`, `NSF GRFP / F31 Plan`, `2nd-Year Candidacy / ORP`) inside Press to audit draft aims before committee submission.",
    sections: [
      {
        id: "cq-4-s1",
        heading: "1. Auditing Aims Before Submission",
        body: "Verify that every experimental aim pairs a sharp falsifiable chemical hypothesis with concrete fallback routes, HRMS (<5 ppm) / 2D NMR characterization standards, and isotope or poisoning control plans.",
      },
    ],
  },
];
