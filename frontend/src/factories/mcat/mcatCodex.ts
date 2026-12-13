import type { CodexChapter } from "../../core/components/LoreCodexTab";

export interface McatLabAction {
  tab: "exam" | "cars" | "labs" | "codex" | "recall";
  sectionFilter?: "cpbs" | "cars" | "bbls" | "psbb";
  labSubTab?: "biochem-buffer" | "kinetics-physio" | "equations";
  tutorTopic?: string;
  tutorPrompt?: string;
}

export const MCAT_CODEX_CHAPTERS: CodexChapter<McatLabAction>[] = [
  {
    id: "mcat-ch1-cpbs",
    unitId: "cpbs",
    chapterNum: 1,
    code: "CPBS · 25%",
    title: "Chemical & Physical Foundations (CPBS)",
    subtitle: "Henderson-Hasselbalch Buffers, Electrochemistry, Fluids, Circuits & Optics",
    accent: "#38bdf8",
    readMinutes: 8,
    hook: "CPBS rewards fast dimensional sanity checks over brute memorization—nearly every physics passage hinges on scaling laws (r⁴ Poiseuille flow, RC time constants, diopters P = 1/f) paired with aqueous pKa chemistry.",
    keyTakeaway: "Track units religiously (kJ vs J on ΔG = ΔH − TΔS; meters for diopters; MΩ × pF = ms). AnOx / RedCat holds for BOTH galvanic and electrolytic cells.",
    sections: [
      {
        id: "cpbs-buffers",
        heading: "1. Henderson-Hasselbalch, Titrations & Thermodynamics",
        body: "Buffers resist pH shifts best inside `pKa ± 1`, where `[A-]/[HA]` spans `0.1` to `10`. At the half-equivalence point (`[A-] = [HA]`), `pH = pKa` directly.\n\n| Condition | ΔH | ΔS | Spontaneity (`ΔG = ΔH − TΔS`) |\n| :--- | :--- | :--- | :--- |\n| Exothermic + Disorder | `< 0` | `> 0` | Spontaneous at ALL T |\n| Exothermic + Ordered | `< 0` | `< 0` | Spontaneous only at LOW T (`T < ΔH/ΔS`) |\n| Endothermic + Disorder | `> 0` | `> 0` | Spontaneous only at HIGH T (`T > ΔH/ΔS`) |",
        callout: {
          kind: "rule",
          title: "Unit Trap: ΔH (kJ) vs ΔS (J/K)",
          body: "Convert `ΔH` to Joules (`×1000`) or `ΔS` to kJ (`÷1000`) before plugging into `T = ΔH / ΔS`!",
        },
        links: [
          {
            label: "Open Buffer & Peptide Lab",
            description: "Tune pKa and [Base]/[Acid] ratio live with titration curve",
            kind: "sandbox",
            action: { tab: "labs", labSubTab: "biochem-buffer" },
          },
        ],
      },
      {
        id: "cpbs-fluids-circuits",
        heading: "2. Poiseuille r⁴ Hemodynamics, RC Neuronal Membranes & Lenses",
        body: "Blood vessels obey `Q = (π ΔP r⁴)/(8 η L)`: squeezing arteriole radius in half spikes resistance `16×` and cuts flow to `1/16`. For axons, myelination raises membrane resistance `R_m` while lowering capacitance `C_m`, dramatically boosting speed.\n\nIn optics, remember **SUV / UVR**: diverging lenses (`f < 0`, used to fix myopia) and convex mirrors *always* create **Upright, Virtual, Reduced** images (`i < 0`).",
        links: [
          {
            label: "Open Poiseuille & Kinetics Lab",
            description: "Slide arteriole radius & ΔP perfusion live",
            kind: "sandbox",
            action: { tab: "labs", labSubTab: "kinetics-physio" },
          },
          {
            label: "Drill CPBS Questions",
            description: "Launch focused 8-question CPBS practice drill",
            kind: "lab",
            action: { tab: "exam", sectionFilter: "cpbs" },
          },
        ],
      },
    ],
  },
  {
    id: "mcat-ch2-cars",
    unitId: "cars",
    chapterNum: 2,
    code: "CARS · 25%",
    title: "Critical Analysis & Reasoning Skills (CARS)",
    subtitle: "Authorial Voice Tracking, Trap Elimination & Beyond-the-Text Analogies",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "CARS tests zero outside facts—yet brings more bright science students low than physics because distractors sound smart, true in the real world, and completely unsupported by the author's specific thesis.",
    keyTakeaway: "Eliminate Extreme ('always/never'), Out-of-Scope (true outside fact absent from passage), and Voice-Swap choices where a reported view is falsely pinned on the author.",
    sections: [
      {
        id: "cars-structure",
        heading: "1. Contrastive Turns ('Yet / However') & Paragraph Mapping",
        body: "Track *who is speaking* at all times. Authors routinely spend Paragraph 1 summarizing an opponent's popular dogma (*'Conventional historians assume...'*) before pivoting on **yet / nevertheless / alas** in Paragraph 2.\n\nAlways verify AAMC's 3 question archetypes:\n- **Comprehension**: Main idea, tone, author attitude (prefer nuanced over extreme adjectives).\n- **Within-the-Text**: Function of a quote, assumption, or logical implication.\n- **Beyond-the-Text**: Apply the exact abstract mechanism onto a new scenario, or identify evidence that strengthens/weakens.",
        callout: {
          kind: "myth",
          title: "Real-World Knowledge Is a Liability in CARS",
          body: "Even if Option D states an undeniable historical or scientific fact outside the passage, cross it out instantly if the passage text never authorizes it.",
        },
        links: [
          {
            label: "Open CARS Passage Studio",
            description: "Highlight passages & diagnose Comprehension/Within/Beyond skills",
            kind: "sandbox",
            action: { tab: "cars" },
          },
        ],
      },
    ],
  },
  {
    id: "mcat-ch3-bbls",
    unitId: "bbls",
    chapterNum: 3,
    code: "BBLS · 25%",
    title: "Biological & Biochemical Foundations (BBLS)",
    subtitle: "Amino Acid Charge/pI, Enzyme Inhibitors, Metabolism & Physiology",
    accent: "#10b981",
    readMinutes: 9,
    hook: "Nearly half of BBLS runs through protein chemistry and experimental enzyme graphs—if you know amino acid side-chain pKas, Lineweaver-Burk intercepts, and PAGE electrophoresis cold, passages turn transparent.",
    keyTakeaway: "Side chains charged at pH 7.4: D/E (-1), K/R (+1), H (~0, pKa 6.0). Uncompetitive inhibitors lower BOTH Km & Vmax equally (parallel Lineweaver-Burk lines).",
    sections: [
      {
        id: "bbls-aa",
        heading: "1. Amino Acids, Peptide pI & Ion-Exchange / PAGE",
        body: "At physiological pH 7.4: **Asp (D, 3.9)** and **Glu (E, 4.1)** are `-1`; **Lys (K, 10.5)** and **Arg (R, 12.5)** are `+1`; **His (H, 6.0)** sits mostly neutral (`~+0.04`). If `pH < pI`, net charge is positive (`+`) -> migrates to the negative **Cathode (-)**; if `pH > pI`, net charge is negative (`-`) -> migrates to the positive **Anode (+)**.",
        links: [
          {
            label: "Simulate Peptide pI & Gel Shift",
            description: "Type DEKRH, KDEL, or custom motifs and plot titration vs pH",
            kind: "sandbox",
            action: { tab: "labs", labSubTab: "biochem-buffer" },
          },
        ],
      },
      {
        id: "bbls-kinetics",
        heading: "2. Lineweaver-Burk Inhibition Signatures & Metabolic Switches",
        body: "| Inhibitor Type | Binds | Km_app | Vmax_app | Lineweaver-Burk Signature |\n| :--- | :--- | :--- | :--- | :--- |\n| **Competitive** | Free `E` | Increases | Unchanged | Intersects on **y-axis** (`1/Vmax`) |\n| **Uncompetitive** | `ES` complex | Decreases | Decreases | **Parallel lines** (slope `Km/Vmax` unchanged) |\n| **Noncompetitive** | `E` & `ES` equally | Unchanged | Decreases | Intersects on **x-axis** (`-1/Km`) |",
        links: [
          {
            label: "Open Lineweaver-Burk Plotter",
            description: "Flip inhibitors & inspect x/y intercept shifts live",
            kind: "sandbox",
            action: { tab: "labs", labSubTab: "kinetics-physio" },
          },
          {
            label: "Drill BBLS Questions",
            description: "Practice PKM2, Lac Operon, Renal & Immunology stems",
            kind: "lab",
            action: { tab: "exam", sectionFilter: "bbls" },
          },
        ],
      },
    ],
  },
  {
    id: "mcat-ch4-psbb",
    unitId: "psbb",
    chapterNum: 4,
    code: "PSBB · 25%",
    title: "Psychological, Social & Biological Foundations (PSBB)",
    subtitle: "Learning, Memory Systems, Experimental Validity & Sociological Lenses",
    accent: "#f59e0b",
    readMinutes: 7,
    hook: "PSBB blends neurobiology and experimental research methodology with nuanced distinctions between look-alike sociology and psychology theories—especially differential attrition, Signal Detection, and attribution biases.",
    keyTakeaway: "Watch study validity traps (confounders vs mediators, differential dropout bias). Contrast Macro sociology (Functionalism, Conflict) against Micro (Symbolic Interactionism).",
    sections: [
      {
        id: "psbb-memory-learning",
        heading: "1. Operant Schedules, Signal Detection & Hippocampal Dissociation",
        body: "- **Variable Ratio (VR)**: Highest response rate, minimal pause, slowest extinction (gambling).\n- **Signal Detection (`d'`) vs Criterion**: A liberal threshold increases BOTH **Hits** and **False Alarms** without changing true sensitivity `d'`.\n- **Memory Split**: Hippocampus consolidates *explicit declarative* memories; basal ganglia/cerebellum store *implicit procedural* motor habits.",
        links: [
          {
            label: "Drill PSBB Questions",
            description: "Practice HPA cortisol, Signal Detection, Attrition & Sociology stems",
            kind: "lab",
            action: { tab: "exam", sectionFilter: "psbb" },
          },
          {
            label: "Open High-Yield Flashcards",
            description: "Drill Piaget, Erikson, Weber's Law & EEG sleep stages",
            kind: "refresh",
            action: { tab: "recall", tutorTopic: "PSBB Theories & Validity" },
          },
        ],
      },
    ],
  },
];
