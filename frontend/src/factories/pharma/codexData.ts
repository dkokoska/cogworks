import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { PharmaLabAction } from "../../core/types";

export const PHARMA_CODEX_CHAPTERS: CodexChapter<PharmaLabAction>[] = [
  {
    id: "ph-ch1-pk",
    unitId: "ph1-pk-adme",
    chapterNum: 1,
    code: "Unit 1 · Pharmacokinetics & Half-Life",
    title: "ADME Cascades, Volume of Distribution & Why Steady State Takes 4–5 Half-Lives",
    subtitle: "First-Order Sawtooth Accumulation vs. Elimination Clearance",
    accent: "#14b8a6",
    readMinutes: 6,
    hook: "Giving a giant daily pill instead of a normal one does NOT get a patient to steady-state plateau any faster—only elimination half-life t_{1/2} sets the clock!",
    keyTakeaway:
      "First-order drugs with $t_{1/2} = \\frac{0.693 V_d}{\\text{CL}}$ reach $93.8\\%$ of steady state in **4 half-lives** and $96.9\\%$ in **5 half-lives**, strictly independent of dose magnitude.",
    featuredDemoId: "pharma-pk",
    featuredDemoLabel: "Watch Sawtooth Build Up",
    labId: "ph-lab-1",
    labTitle: "Lab 1: Multi-Dose Steady State & Loading Boluses",
    sections: [
      {
        id: "ph-1-sawtooth",
        heading: "1. Geometric Accumulation & Steady-State Balance",
        body: "At equilibrium, dosing input rate $\\text{Dose}/\\tau$ matches organ elimination $\\text{CL}\\cdot C_{ss,\\text{avg}}$. Doubling dose doubles final plasma height without accelerating buildup speed.",
        links: [
          {
            label: "Run 72h Multi-Dose PK Simulator",
            description: "Inspect 100 mg q8h climbing past MEC (12 mg/L)",
            kind: "sandbox",
            action: { tab: "pk-lab", pkPreset: "standard_maintenance" },
          },
        ],
      },
    ],
  },
  {
    id: "ph-ch2-loading",
    unitId: "ph2-loading-renal",
    chapterNum: 2,
    code: "Unit 2 · Loading & Renal Adjustments",
    title: "Urgent Loading Boluses, Narrow Windows & Kidney Impairment Creep",
    subtitle: "Why Vancomycin & Aminoglycosides Demand Rapid Initial Fill Plus Maintenance Cuts",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Cutting a septic kidney-failure patient's urgent FIRST loading dose is a classic clinical blunder—initial distribution volume V_d never shrank with their GFR!",
    keyTakeaway:
      "**Loading dose** ($V_d \\cdot C_{\\text{target}}$) fills the distribution tank immediately at $t=0$ regardless of kidney function; **Maintenance rate** must fall proportionally when renal $\\text{CL}$ drops.",
    featuredDemoId: "pharma-pk",
    featuredDemoLabel: "Fix Renal Toxicity Creep",
    labId: "ph-lab-2",
    labTitle: "Lab 2: Renal Clearance Toxicity Creep",
    sections: [
      {
        id: "ph-2-renal",
        heading: "1. Load Full, Maintain Reduced",
        body: "When glomerular filtration drops $60\\%$, standard q8h dosing stacks sawtooth peaks straight into nephrotoxic red zones above $25\\text{ mg/L}$ unless interval $\\tau$ widens or maintenance dose scales down.",
        links: [
          {
            label: "Test Renal Impairment Creep (CL 0.40x)",
            description: "Watch toxic accumulation >38 mg/L & rescue it live",
            kind: "sandbox",
            action: { tab: "pk-lab", pkPreset: "renal_impairment_toxic" },
          },
        ],
      },
    ],
  },
  {
    id: "ph-ch3-receptor",
    unitId: "ph3-receptor-pd",
    chapterNum: 3,
    code: "Unit 3 · Receptor Pharmacodynamics",
    title: "Hill Sigmoids, Competitive Shifts & Unsurmountable Ceilings",
    subtitle: "Potency (EC50) vs. Intrinsic Efficacy (Emax) in Agonists and Antagonists",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Adding Narcan shifts fentanyl's curve right so extra agonist could still win—yet an irreversible blocker chops ceiling Emax downward forever!",
    keyTakeaway:
      "**Competitive antagonists** inflate apparent $\\text{EC}_{50}' = \\text{EC}_{50}(1 + [I]/K_i)$ while leaving $E_{\\max}=100\\%$ surmountable; **Non-competitive** blockers cap $E_{\\max}$ irreversibly.",
    featuredDemoId: "pharma-receptor",
    featuredDemoLabel: "Compare Antagonist Curves Live",
    labId: "ph-lab-3",
    labTitle: "Lab 3: Hill Potency vs Efficacy & Antagonist Curves",
    sections: [
      {
        id: "ph-3-schild",
        heading: "1. Orthosteric Right-Shift vs Allosteric Ceiling Drop",
        body: "In semi-log concentration space, **partial agonists** ($E_{\\max}=55\\%$) offer built-in clinical ceilings that activate receptors safely alone yet blunt overdose from full agonists.",
        links: [
          {
            label: "Launch Receptor Hill PD Lab",
            description: "Overlay competitive +40 nM shift vs allosteric +20 nM drop",
            kind: "sandbox",
            action: { tab: "receptor-lab", receptorPreset: "competitive_shift_right" },
          },
        ],
      },
    ],
  },
  {
    id: "ph-ch4-clonal",
    unitId: "ph4-innate-adaptive",
    chapterNum: 4,
    code: "Unit 4 · Innate & Adaptive Clonal Dynamics",
    title: "Why Fevers Last Five Days: Pattern PAMPs, MHC & Clonal Selection",
    subtitle: "The Exponential Race Between Viral Doubling and Naive Lymphocyte Mitosis",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Your bone marrow generates billions of random antibodies BEFORE birth just in case a brand-new pandemic virus exists on Earth—only 1 in 100,000 matches!",
    keyTakeaway:
      "Innate Toll-like receptors buy hours via fever, while **adaptive immunity** needs days of mitotic **clonal expansion** from rare naive B-cells ($B_0=1$) before antibodies reverse pathogen growth.",
    featuredDemoId: "pharma-immunity",
    featuredDemoLabel: "Simulate Naive Clonal Lag",
    labId: "ph-lab-4",
    labTitle: "Lab 4: Naive Clonal Delay & Immunological Dynamics",
    sections: [
      {
        id: "ph-4-mhc",
        heading: "1. Two-Signal Activation & Clonal Timing",
        body: "All nucleated cells expose internal peptides on **MHC Class I** to CD8+ killers, while professional dendritic APCs license **CD4+ helpers** via **MHC Class II** plus costimulatory danger PAMPs.",
        links: [
          {
            label: "Run Naive Infection Challenge",
            description: "Watch pathogen breach 60+ symptomatic threshold before Day 12 clear",
            kind: "sandbox",
            action: { tab: "immunity-lab", immunityPreset: "primary_naive_infection" },
          },
        ],
      },
    ],
  },
  {
    id: "ph-ch5-memory",
    unitId: "ph5-memory-vaccines",
    chapterNum: 5,
    code: "Unit 5 · Immunological Memory & Vaccines",
    title: "Primary IgM Lag vs. Vaccinated IgG Sterilizing Clearance",
    subtitle: "How Pre-Expanded Memory Clones Win the ODE Race Before Symptoms Begin",
    accent: "#10b981",
    readMinutes: 5,
    hook: "A vaccine does not build a brick wall inside your nose—it moves Day 10's plasma-cell antibody factory forward to Hour 0 so net viral growth turns negative immediately!",
    keyTakeaway:
      "Pre-expanded **memory B-cells** plus affinity-matured **IgG** crush identical viral challenges silently below symptom thresholds in $<2\\text{ days}$ and lower herd coverage barriers $p_c = 1 - 1/R_0$.",
    featuredDemoId: "pharma-immunity",
    featuredDemoLabel: "Switch Memory Shield On",
    labId: "ph-lab-5",
    labTitle: "Lab 5: Vaccine Memory Shield vs Naive Surge",
    sections: [
      {
        id: "ph-5-herd",
        heading: "1. Somatic Hypermutation & Herd Thresholds",
        body: "Germinal centers Darwinian-select tighter B-cell receptors across boosts, turning fast variants ($r=1.35$) from severe outbreaks into brief asymptomatic blips.",
        links: [
          {
            label: "Trigger Secondary Memory Response",
            description: "Contrast Naive peak 64 vs Vaccinated peak 5.0 live",
            kind: "sandbox",
            action: { tab: "immunity-lab", immunityPreset: "secondary_memory_shield" },
          },
        ],
      },
    ],
  },
  {
    id: "ph-ch6-amr",
    unitId: "ph6-amr-evolution",
    chapterNum: 6,
    code: "Unit 6 · Antibiotic Resistance Evolution",
    title: "Mutant Selection Windows, Competitive Release & Dual Combination Therapy",
    subtitle: "Why Partial Dosing Breeds Superbugs Faster Than No Antibiotic at All",
    accent: "#f43f5e",
    readMinutes: 6,
    hook: "Dosing inside the Mutant Selection Window (MIC < C < MPC) kills ONLY the friendly wild-type competitors starving resistant mutants—handing superbugs 100% of your tissue niche!",
    keyTakeaway:
      "Clear bacterial threats strictly **above MPC** or stack non-cross-resistant **combination therapy** (dropping simultaneous double-escape odds to $p_1 \\cdot p_2 \\approx 10^{-14}$), and never stop courses on Day 3!",
    featuredDemoId: "pharma-resistance",
    featuredDemoLabel: "Escape the Selection Window",
    labId: "ph-lab-6",
    labTitle: "Lab 6: Mutant Selection Windows & Dual Combo Cure",
    sections: [
      {
        id: "ph-6-combo",
        heading: "1. Competitive Release & Synergy Math",
        body: "Pairing two drugs cuts Mutant Prevention Concentration from $8.0$ down to $3.5$—eradicating infections cleanly at safer moderate concentrations without creating superbug takeover.",
        links: [
          {
            label: "Open Antibiotic Resistance Lab",
            description: "Compare C=4.5 superbug takeover against Dual Combo cure",
            kind: "sandbox",
            action: { tab: "resistance-lab", resistancePreset: "mutant_selection_window" },
          },
        ],
      },
    ],
  },
];
