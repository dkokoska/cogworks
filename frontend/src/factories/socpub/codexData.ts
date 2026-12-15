import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { SocpubLabAction } from "../../core/types";

export const SOCPUB_CODEX_CHAPTERS: CodexChapter<SocpubLabAction>[] = [
  {
    id: "socpub-ch1-biostats",
    unitId: "soc1-biostats",
    chapterNum: 1,
    code: "Chapter 1 · Bayes & 2×2 Diagnostics",
    title: "Sensitivity, Specificity, PPV Traps & NNT Math",
    subtitle: "Why a 99% Accurate Test Still Produces 80% False Positives at Low Prevalence",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "Why does a test with 99% Sensitivity and 98% Specificity turn out right LESS than 20% of the time when you screen a healthy college campus—and how does a confirmatory test fix it?",
    keyTakeaway:
      "**Sensitivity** (`TP/(TP+FN)`) and **Specificity** (`TN/(TN+FP)`) stay fixed inside the assay; **PPV** and **NPV** climb or crash with **prevalence**. On treatment trials, always divide `1 / ARR` for **NNT** rather than trusting relative risk headlines.",
    featuredDemoId: "socpub-biostats",
    featuredDemoLabel: "Trigger Base-Rate Paradox",
    labId: "soc-lab-1",
    labTitle: "Lab 1: Bayes Prevalence Trap & 2×2 Lab",
    sections: [
      {
        id: "socpub-1-snout",
        heading: "1. SnOUT vs. SpPIN & Prevalence Enrichment",
        body: "Use high Sensitivity to rule **OUT** when negative (`SnOUT`, tiny False Negatives), and high Specificity to rule **IN** when positive (`SpPIN`, tiny False Positives). Likelihood Ratios (`LR+ = Sens/(1−Spec)`, `LR− = (1−Sens)/Spec`) translate pre-test odds into post-test odds cleanly across any prevalence.",
        links: [
          {
            label: "Run 0.5% Prevalence HIV Screen",
            description: "Compare 49 TP vs 199 FP in 10,000 asymptomatic patients",
            kind: "sandbox",
            action: { tab: "biostats-lab", biostatsPreset: "hiv_elisa" },
          },
          {
            label: "Jump to 25% ER Troponin Triage",
            description: "Watch PPV surge with higher pre-test probability while Sens/Spec hold",
            kind: "sandbox",
            action: { tab: "biostats-lab", biostatsPreset: "troponin_chest_pain" },
          },
        ],
      },
      {
        id: "socpub-1-nnt",
        heading: "2. Odds Ratio, Relative Risk, ARR & NNT",
        body: "Relative Risk (`[a/(a+b)] / [c/(c+d)]`) requires measured incidence (Cohort or RCT), whereas Odds Ratio (`ad/bc`) works in Case-Control designs and approximates RR when disease prevalence is under 10%. Clinical significance lives in Absolute Risk Reduction (`ARR`) and **Number Needed to Treat (`1 / ARR`)**.",
        links: [
          {
            label: "Inspect Statin 40% RRR vs NNT = 50",
            description: "Contrast relative headline reduction against 2.0% absolute difference",
            kind: "sandbox",
            action: { tab: "biostats-lab", biostatsPreset: "statin_trial" },
          },
        ],
      },
    ],
  },
  {
    id: "socpub-ch2-epi",
    unitId: "soc2-epi",
    chapterNum: 2,
    code: "Chapter 2 · Evidence & Bias",
    title: "Epidemiology, Confounding & Kaplan-Meier Survival",
    subtitle: "Separating Causal Drugs from Coffee-Drinker Confounders and Screening Clock Tricks",
    accent: "#10b981",
    readMinutes: 6,
    hook: "How can an early screening test double 5-year post-diagnosis survival rates without saving a single extra year of human life?",
    keyTakeaway:
      "**Confounders** distort crude ratios across all subgroups until randomized, matched, or stratified; **Lead-Time Bias** starts the survival stopwatch earlier without moving age at death; **Case-Control** yields **Odds Ratio only**.",
    featuredDemoId: "socpub-epi",
    featuredDemoLabel: "Inject Confounding & Lead-Time Bias",
    labId: "soc-lab-2",
    labTitle: "Lab 2: Study Designs & Kaplan-Meier",
    sections: [
      {
        id: "socpub-2-designs",
        heading: "1. Picking the Study & Metric That Matches the Data",
        body: "**RCTs** randomize away unmeasured confounding (`RR / HR / NNT`). **Cohorts** track forward from exposure (`RR`). **Case-Control** samples backward from rare outcomes (`OR` only, vulnerable to Differential Recall Bias). **Cross-Sectional** snapshots yield **Prevalence only**.",
        links: [
          {
            label: "Catch the Coffee & Lung Cancer Confounder",
            description: "Watch smoking inflate crude cohort RR before stratification restores HR ≈ 1.0",
            kind: "sandbox",
            action: { tab: "epi-lab", epiPreset: "coffee_confounder" },
          },
          {
            label: "Explore Rare Mesothelioma Case-Control",
            description: "See Recall Bias inflate OR by +38% when retrospective memory differs",
            kind: "sandbox",
            action: { tab: "epi-lab", epiPreset: "mesothelioma_case_control" },
          },
        ],
      },
      {
        id: "socpub-2-km",
        heading: "2. Reading Kaplan-Meier Step Curves & Bias",
        body: "Kaplan-Meier curves drop at each observed event and preserve censored patients until dropout. Watch carefully for **Lead-Time Bias** (moving `t=0` earlier) and **Length-Time Bias** (periodic exams disproportionately catching slow tumors).",
        links: [
          {
            label: "Trigger +14 Month Lead-Time Bias",
            description: "See apparent Kaplan-Meier gain separate from unchanged biological mortality",
            kind: "sandbox",
            action: { tab: "epi-lab", epiPreset: "cancer_lead_time" },
          },
        ],
      },
    ],
  },
  {
    id: "socpub-ch3-sociology",
    unitId: "soc3-sociology",
    chapterNum: 3,
    code: "Chapter 3 · Sociological Lenses",
    title: "Functionalism, Conflict Theory, Symbolic Interactionism & Medicalization",
    subtitle: "Four Lenses on Why Patients Miss Meds, Trust Doctors, or Carry Stigma",
    accent: "#8b5cf6",
    readMinutes: 6,
    hook: "When a child returns to the ER three times with uncontrolled asthma, is the clinic missing a biologic prescription, a housing law, or the meaning of an inhaler in class?",
    keyTakeaway:
      "**Functionalism** (`Sick Role`, equilibrium) and **Conflict Theory** (`power`, class stratification) explain **macro** institutions; **Symbolic Interactionism** (`stigma`, dramaturgy) and **Social Constructionism** (`medicalization`) decode **micro** exam-room meaning.",
    featuredDemoId: "socpub-lens",
    featuredDemoLabel: "Switch All 4 Lenses on Live Cases",
    labId: "soc-lab-3",
    labTitle: "Lab 3: 4 Sociological Lenses & Medicalization",
    sections: [
      {
        id: "socpub-3-lenses",
        heading: "1. Macro Structure vs. Micro Encounter",
        body: "Parsons' **Sick Role** grants temporary exemption in exchange for cooperating toward recovery. **Conflict Theory** asks whose insurance copays, zoning pollution, or paid-leave gaps manufacture illness. **Symbolic Interactionism** (`Goffman Front/Back Stage`, `Mead I/Me`) traces stigma and white-coat rapport.",
        links: [
          {
            label: "Audit Pediatric Asthma Across Lenses",
            description: "Contrast landlord mold/diesel zoning vs school spacer embarrassment",
            kind: "sandbox",
            action: { tab: "lens-lab", lensMode: "sdoh", caseId: "uncontrolled_asthma", paradigm: "conflict" },
          },
          {
            label: "Analyze Workplace Pain Stigma",
            description: "Inspect Goffman front-stage stoicism and Medicalization in occupational pain",
            kind: "sandbox",
            action: { tab: "lens-lab", lensMode: "sdoh", caseId: "opioid_stigma", paradigm: "symbolic" },
          },
        ],
      },
    ],
  },
  {
    id: "socpub-ch4-sdoh",
    unitId: "soc4-sdoh",
    chapterNum: 4,
    code: "Chapter 4 · Social Determinants",
    title: "SDOH Equity Gradients, Intersectionality & Demographic Transition",
    subtitle: "Why Zip Code, Transit, and Autonomy Predict Mortality Better Than Cholesterol Alone",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "In the Whitehall studies, every single British civil servant had universal healthcare—so why did mortality still climb at every rung down the employment ladder?",
    keyTakeaway:
      "**Social Determinants of Health** (`Economic`, `Education`, `Healthcare Access`, `Neighborhood`, `Social Community`) plus **Intersectionality** shape chronic stress (**Allostatic Load**) and readmission risk far outside hospital walls.",
    labId: "soc-lab-4",
    labTitle: "Lab 4: Social Determinants Interventions",
    sections: [
      {
        id: "socpub-4-sdoh",
        heading: "1. Upstream Interventions & Demographic Transition",
        body: "Investing in housing quality, nurse-navigated transit, and literacy lowers 30-day readmissions more reliably than scolding discharge flyers. Across nations, **Demographic Transition Stage 2** drops mortality first (sanitation/vaccines -> population surge) before **Stage 3/4** fertility declines and chronic diseases dominate (**Epidemiologic Transition**).",
        links: [
          {
            label: "Model Rural Obstetric Desert Intervention",
            description: "Adjust SDOH access & income sliders to shift readmission risk live",
            kind: "sandbox",
            action: { tab: "lens-lab", lensMode: "sdoh", caseId: "rural_maternal", paradigm: "conflict" },
          },
        ],
      },
    ],
  },
  {
    id: "socpub-ch5-development",
    unitId: "soc5-development",
    chapterNum: 5,
    code: "Chapter 5 · Development & Social Psych",
    title: "Piaget, Erikson, Kohlberg & Why Smart Clinicians Misattribute",
    subtitle: "Developmental Milestones Alongside FAE, Asch Conformity & Stereotype Threat",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "A 5-year-old cries that a tall skinny dosing cup holds 'more' amoxicillin than a wide cup, while an attending calls a bus-delayed patient 'unmotivated.' Which twin cognitive stages & attribution errors fired?",
    keyTakeaway:
      "Track **Piaget** (`Sensorimotor -> Preoperational centration -> Concrete conservation -> Formal`), **Erikson** (`Identity -> Intimacy -> Generativity -> Integrity`), **Kohlberg** (`reasoning, not action`), and **FAE / Actor-Observer / Stereotype Threat**.",
    labId: "soc-lab-5",
    labTitle: "Lab 5: Piaget, Erikson & Attribution Cases",
    sections: [
      {
        id: "socpub-5-cases",
        heading: "1. Mastering Lifespan & Social Psych Stems",
        body: "Separate **Fundamental Attribution Error** (blaming others' character over external bus cuts) from **Self-Serving Bias** (protecting our own ego), and remember Asch showed **1 true ally** slashes normative conformity while **Vygotsky's ZPD** turns clinical apprenticeship into safe scaffolding.",
        links: [
          {
            label: "Solve Developmental & FAE Clinical Cases",
            description: "Work through MCAT-caliber patient vignettes with trap diagnostics",
            kind: "sandbox",
            action: { tab: "lens-lab", lensMode: "cases" },
          },
        ],
      },
    ],
  },
  {
    id: "socpub-ch6-clinical",
    unitId: "soc6-clinical",
    chapterNum: 6,
    code: "Chapter 6 · Clinical Psych & DSM-5",
    title: "Biopsychosocial Medicine, Diathesis-Stress & DSM-5 Thresholds",
    subtitle: "Separating Bipolar I vs II, Clusters A/B/C & HPA Allostatic Load",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "If identical twins share 100% of their nuclear DNA, why is schizophrenia concordance only ~48% rather than 100%?",
    keyTakeaway:
      "The **Biopsychosocial** and **Diathesis-Stress** models explain how genetic predisposition interacts with HPA-axis stress and social trauma. On DSM-5 exams, sort **Weird (Cluster A)**, **Wild (Cluster B)**, and **Worried (Cluster C)** cleanly, and remember a single psychotic/hospitalized **Mania = Bipolar I**.",
    labId: "soc-lab-6",
    labTitle: "Lab 6: DSM-5 & Clinical Vignette Matcher",
    sections: [
      {
        id: "socpub-6-dsm",
        heading: "1. Precision Differential Thresholds",
        body: "Distinguish **Schizoid** (zero desire for closeness, Cluster A) from **Avoidant** (desires closeness, fears rejection, Cluster C); **Somatic Symptom** (distress over genuine physical symptom) from **Illness Anxiety** (health worry with minimal physical symptoms); and track **Transtheoretical Stages of Change** (`Precontemplation -> Maintenance`).",
        links: [
          {
            label: "Run Clinical & DSM-5 Vignettes",
            description: "Classify Borderline splitting, Bipolar I vs II, and Diathesis-Stress",
            kind: "sandbox",
            action: { tab: "lens-lab", lensMode: "cases" },
          },
          {
            label: "Drill 24 Pre-Med SM-2 Cards",
            description: "Review all high-yield biostats, epi, sociology & DSM-5 cards",
            kind: "sandbox",
            action: { tab: "drills" },
          },
        ],
      },
    ],
  },
];
