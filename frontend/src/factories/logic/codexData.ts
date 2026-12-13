import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { LogicLabAction } from "../../core/types";

export const LOGIC_CODEX_CHAPTERS: CodexChapter<LogicLabAction>[] = [
  {
    id: "log-ch-1",
    unitId: "log1-propositions",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Truth Tables, Contrapositives & De Morgan Symmetry",
    subtitle: "Why 'If P -> Q' Matches '~Q -> ~P', Never Converse 'Q -> P'",
    accent: "#10b981",
    readMinutes: 5,
    hook: "Suppose *'If server memory leaks (`P`), latency spikes (`Q`).'* When alerts fire with high latency (`Q`), why do tired engineers waste hours restarting memory when the network switch choked cleanly instead?",
    keyTakeaway:
      "`P -> Q` means `P` is sufficient for `Q`—not the sole possible cause! Its **Contrapositive `~Q -> ~P`** is 100% equivalent, while swapping to `Q -> P` (`Converse Error`) is a classic fallacy.",
    labId: "log-lab-1",
    labTitle: "Lab 1: Truth Gates",
    featuredDemoId: "logic-truth-contrapositive",
    featuredDemoLabel: "Verify Contrapositive Equivalence Live",
    sections: [
      {
        id: "log1-boolean",
        heading: "1. Four Rows Tell the Whole Story",
        body: "- **`P -> Q` fails ONLY at `(P=True, Q=False)`:** An empty promise holds true anytime `P` is False!\n- **De Morgan Negation:** `!(A && B) ≡ (!A || !B)` and `!(A || B) ≡ (!A && !B)`.",
        callout: {
          kind: "rule",
          title: "Sufficient vs. Necessary Compass",
          body: "Rain is sufficient for wet streets; wetness is merely necessary for rain—sprinklers and melted snow can make `Q` true without `P`!",
        },
        links: [
          { label: "Verify Truth Tables & De Morgan", description: "Compare P -> Q against Converse and Contrapositive rows", kind: "sandbox", action: { tab: "truth-lab" } },
        ],
      },
    ],
  },
  {
    id: "log-ch-2",
    unitId: "log2-fallacies",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Validity vs. Soundness & Everyday Fallacies",
    subtitle: "Separating Airtight Structure From False Starting Premises",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "An argument claims cleanly: *'1. All AI models understand feelings. 2. Chatbots are AI models. Therefore chatbots feel pain.'* Wait—is the logic flawed, or is Premise 1?",
    keyTakeaway:
      "**Valid** deductions guarantee conclusions *assuming* premises hold true; **Sound** arguments demand BOTH valid logical form AND empirically true premises!",
    labId: "log-lab-2",
    labTitle: "Lab 2: Structural Audit",
    sections: [
      {
        id: "log2-sound",
        heading: "1. Two Checks Every Debate Needs",
        body: "- **Structure Audit:** Do premises actually entail the conclusion (`no False Dilemmas, no Converse jumps`)?\n- **Premise Audit:** Are those starting claims backed by honest real-world measurements?",
        callout: {
          kind: "myth",
          title: "Unbeatable Logic Chains Prove Reality",
          body: "A valid deduction running on wrong starting premises simply moves error cleanly from top to bottom (`Garbage In -> Derived Garbage Out`)!",
        },
        links: [
          { label: "Inspect Formal Logic Atlas", description: "Review Validity, De Morgan & Causal schemas", kind: "atlas", action: { tab: "atlas", atlasSection: "formal" } },
        ],
      },
    ],
  },
  {
    id: "log-ch-3",
    unitId: "log3-causation",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Causal DAGs: Fork Confounders vs. Collider Bias",
    subtitle: "Why Blindly Controlling Variables Sometimes CREATES Fake Bias",
    accent: "#8b5cf6",
    readMinutes: 6,
    hook: "Adjusting for Summer Heat (`Fork`) erases fake Ice-Cream-causes-Drowning correlations cleanly. So why does adjusting for ICU Admission (`Collider`) suddenly invent a FAKE protective link between Smoking and Kidney Failure?",
    keyTakeaway:
      "Draw causal arrows BEFORE computing statistics: control **Fork Confounders (`X <- Z -> Y`)**, leave **Chain Mediators (`X -> M -> Y`)** open for total effects, and NEVER condition on **Colliders (`X -> Z <- Y`)**!",
    labId: "log-lab-3",
    labTitle: "Lab 3: Causal DAGs",
    featuredDemoId: "logic-causal-collider",
    featuredDemoLabel: "Trigger Collider Selection Bias Live",
    sections: [
      {
        id: "log3-dags",
        heading: "1. Judea Pearl's Three Graph Motifs",
        body: "- **Fork (`Z -> X, Y`):** Control `Z` to eliminate confounder illusions.\n- **Chain (`X -> M -> Y`):** Effect flows through intermediate `M`.\n- **Collider (`X -> Z <- Y`):** Selecting strictly `Z=True` builds artificial inverse tradeoffs (`Berkson's Paradox`)!",
        callout: {
          kind: "analogy",
          title: "Hollywood Talent vs. Looks",
          body: "If casting favors high Acting OR great Looks (`Collider`), filtering ONLY famous stars makes talent and looks look negatively correlated even when totally independent in life!",
        },
        links: [
          { label: "Simulate Fork vs Collider DAGs", description: "Toggle conditioning on middle node Z interactively", kind: "sandbox", action: { tab: "causal-lab" } },
        ],
      },
    ],
  },
  {
    id: "log-ch-4",
    unitId: "log4-simpson",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Simpson's Paradox & Survivorship Selection Traps",
    subtitle: "How Pooled Totals Can Reverse Every Single Subgroup Winner",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Doctor B beats Doctor A among Mild cases (`96% vs 92%`) AND beats Doctor A among Severe emergencies (`60% vs 50%`)—yet total pooled stats crown Doctor A! Should you fire Doctor B?",
    keyTakeaway:
      "Unequal case-difficulty weights flip aggregate sums cleanly (`Simpson's Paradox`). Always ask *who ran harder cases* and inspect missing denominators (`Wald WWII Bombers`)!",
    labId: "log-lab-4",
    labTitle: "Lab 4: Simpson's Paradox",
    featuredDemoId: "logic-simpson-flip",
    featuredDemoLabel: "Flip Pooled Winners via Subgroup Mix",
    sections: [
      {
        id: "log4-paradox",
        heading: "1. Reading Both Disaggregated Strata & Pools",
        body: "- **Subgroup Reversal:** If Clinic B takes `80%` Severe traumas while A gets `85%` easy checkups, total average misleads cleanly!\n- **Survivorship Guard:** Never measure bullet holes strictly on planes that flew home!",
        callout: {
          kind: "rule",
          title: "Always Hunt Hidden Group Weights",
          body: "Whenever an aggregate metric clashes dramatically with every broken-out subgroup trend, check group-mix severity immediately!",
        },
        links: [
          { label: "Invert Simpson's Averages Live", description: "Slide Mild vs Severe mix shares interactively", kind: "sandbox", action: { tab: "simpson-lab" } },
        ],
      },
    ],
  },
  {
    id: "log-ch-5",
    unitId: "log5-falsify",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Falsifiability, Occam's Razor & Bayesian Updating",
    subtitle: "Why Theories Explaining Everything Predict Nothing",
    accent: "#3b82f6",
    readMinutes: 5,
    hook: "A psychic claims *'My aura senses good outcomes cleanly—and whenever things go wrong, skeptical vibes blocked my reading!'* Why can zero data ever challenge that excuse?",
    keyTakeaway:
      "**Popper's Falsifiability** pairs naturally with **Bayesian Likelihood Ratios**: genuine evidence favors Hypothesis `H` strictly when `P(Evidence | H) >> P(Evidence | Alternative)`!",
    labId: "log-lab-5",
    labTitle: "Lab 5: Diagnostic Tests",
    sections: [
      {
        id: "log5-popper",
        heading: "1. Risky Predictions Earn Credit",
        body: "- **Likelihood Ratio `LR = 1`:** Clues that occur identically under BOTH theories teach zero new facts.\n- **Occam's Parsimony:** Avoid inventing untestable free excuses to rescue failing models!",
        callout: {
          kind: "rule",
          title: "The Refutation Question",
          body: "Ask honestly before collecting data: *'What specific measurable observation would prove my pet hypothesis WRONG?'*",
        },
        links: [
          { label: "Check Paradox & Causality Atlas", description: "Inspect summary paradox rules", kind: "atlas", action: { tab: "atlas", atlasSection: "causality" } },
        ],
      },
    ],
  },
  {
    id: "log-ch-6",
    unitId: "log6-calibration",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Calibration, Fermi Bounds & Pre-Mortem Hygiene",
    subtitle: "Thinking in Probabilities & Finding Fatal Bugs Before Launch",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Why do optimistic launch meetings praise bold 100% timelines politely—yet asking *'Assume 1 year ahead we failed completely; write down why'* unlocks critical hidden warnings in 5 minutes?",
    keyTakeaway:
      "Replace brittle binary bragging (`100% sure!`) with **Calibrated Odds** (`75%` hits ~3 in 4), **Fermi `10×` sanity checks**, and **Pre-Mortems** making candor safe early.",
    labId: "log-lab-6",
    labTitle: "Lab 6: Decision Hygiene",
    sections: [
      {
        id: "log6-premortem",
        heading: "1. Complete Core Ideas Synthesis",
        body: "- **Calibration:** Track whether `'80%'` guesses land right ~80% over time cleanly.\n- **Fermi Orders:** Catch `100×` spreadsheet blunders with 20-second physical bounds.\n- **CogWorks Pattern Loop:** `Logic -> ProbStats -> CogPsych -> Rhetoric`!",
        callout: {
          kind: "analogy",
          title: "Cockpit Pre-Flight Checklist",
          body: "Seasoned pilots don't skip checklists hoping memory works—decision hygiene turns blind luck into repeatable clarity!",
        },
        links: [
          { label: "Complete Logic & Calibration Drills", description: "Lock Unit 6 quizzes & rubrics", kind: "refresh", action: { tab: "drills", unitId: "log6-calibration" } },
        ],
      },
    ],
  },
];
