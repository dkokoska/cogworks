import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { SysthinkLabAction } from "../../core/types";

export const SYSTHINK_CODEX_CHAPTERS: CodexChapter<SysthinkLabAction>[] = [
  {
    id: "st-ch1-stocks",
    unitId: "st1-stocks",
    chapterNum: 1,
    code: "Chapter 1 · Bathtubs & Lags",
    title: "Stocks, Flows & Why Information Delays Trigger Bullwhip Swings",
    subtitle: "Why Rational Managers Over-Order When Gauges Update Three Weeks Late",
    accent: "#14b8a6",
    readMinutes: 6,
    hook: "Wait—why can cutting new defects in HALF still leave total open tickets climbing, and why does reacting faster to a delayed inventory report cause wilder warehouse swings?",
    keyTakeaway:
      "A **stock** rises whenever **Inflow > Outflow** and only falls when **Outflow > Inflow**—while **information delays** inside a feedback loop convert calm corrections into violent bullwhip overshoots.",
    featuredDemoId: "systhink-stocks",
    featuredDemoLabel: "Trigger Delay Bullwhip",
    labId: "stlab-1-stocks",
    labTitle: "Lab 1: Bathtub Delays & Bullwhip",
    sections: [
      {
        id: "st-1-inertia",
        heading: "1. Stock Inertia & Bathtub Math",
        body: "Inventory, technical debt, atmospheric CO2, and sleep deficits are **stocks**: they integrate `Inflow − Outflow` over time. Even when policy shifts cut inflows immediately, existing accumulation takes time to drain.",
        links: [
          {
            label: "Compare Delay = 0 vs Delay = 5",
            description: "Watch delayed perception push inventory into +30% overshoot",
            kind: "sandbox",
            action: { tab: "stocks-lab", preset: "supply_bullwhip" },
          },
          {
            label: "Inspect Sleep Debt Inertia",
            description: "Compare biological recovery reserve vs acute drain",
            kind: "sandbox",
            action: { tab: "stocks-lab", preset: "sleep_burnout" },
          },
        ],
      },
    ],
  },
  {
    id: "st-ch2-loops",
    unitId: "st2-loops",
    chapterNum: 2,
    code: "Chapter 2 · R & B Loops",
    title: "Reinforcing & Balancing Feedback Loops",
    subtitle: "Counting Negative Polarities Around Any Closed Causal Cycle",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "How can one identical graph diagram simultaneously describe compound growth, runaway debt spirals, and thermostat stability simply by flipping a single link polarity?",
    keyTakeaway:
      "Trace arrows around a closed cycle and count **opposite (−)** links: an **EVEN** count creates a self-amplifying **Reinforcing (R)** loop; an **ODD** count creates a goal-seeking **Balancing (B)** loop.",
    featuredDemoId: "systhink-archetypes",
    featuredDemoLabel: "Explore Loops & Builder",
    labId: "stlab-5-limits",
    labTitle: "Lab 5: Limits to Growth",
    sections: [
      {
        id: "st-2-polarity",
        heading: "1. S-Curves Are Loop Dominance Shifts",
        body: "Viral products and microbial colonies trace S-curves because a **Reinforcing (R)** engine drives early acceleration while a **Balancing (B)** saturation constraint quietly grows until it steals dominance.",
        links: [
          {
            label: "Open Custom Loop Builder",
            description: "Wire your own R/B feedback nodes and auto-detect loop polarity",
            kind: "sandbox",
            action: { tab: "archetype-lab", mode: "builder" },
          },
        ],
      },
    ],
  },
  {
    id: "st-ch3-archetypes",
    unitId: "st3-archetypes",
    chapterNum: 3,
    code: "Chapter 3 · Structural Traps",
    title: "System Archetypes: Shifting the Burden, Commons & Cobra Effects",
    subtitle: "Why Well-Meaning Fixes Quietly Atrophy Root Capacity or Destroy Shared Pools",
    accent: "#f59e0b",
    readMinutes: 7,
    hook: "Why does paying engineers a bonus per bug fixed—or citizens a rupee per dead cobra—reliably cause the total number of bugs and cobras to explode?",
    keyTakeaway:
      "**Shifting the Burden** trades fast symptom relief for slow root decay; **Tragedy of the Commons** arises from `+1 private gain vs -1/N shared cost`; and **Cobra Effects** turn proxy rewards into problem factories.",
    featuredDemoId: "systhink-archetypes",
    featuredDemoLabel: "Trigger Shifting the Burden",
    labId: "stlab-2-archetypes",
    labTitle: "Lab 2: System Archetypes",
    sections: [
      {
        id: "st-3-traps",
        heading: "1. Escape Structural Traps Cleanly",
        body: "Never fight a systemic trap with sheer willpower alone: preserve root investment inside Shifting the Burden, meter shared extractions inside Commons, and pair KPIs with opposing quality guardrails against Cobra gaming.",
        links: [
          {
            label: "Simulate Tragedy of the Commons",
            description: "Test fleet extractors against natural carrying capacity",
            kind: "sandbox",
            action: { tab: "archetype-lab", archetype: "tragedy_commons" },
          },
          {
            label: "Simulate Cobra Bounty Blowback",
            description: "Watch Reported KPIs rise while real health worsens",
            kind: "sandbox",
            action: { tab: "archetype-lab", archetype: "cobra_effect" },
          },
        ],
      },
    ],
  },
  {
    id: "st-ch4-leverage",
    unitId: "st4-leverage",
    chapterNum: 4,
    code: "Chapter 4 · Leverage Points",
    title: "Donella Meadows' 12 Leverage Points Hierarchy",
    subtitle: "Why Level #12 Constant Tweaks Bounce Back While #6 Info Flows & #3 Goals Transform Systems",
    accent: "#8b5cf6",
    readMinutes: 7,
    hook: "When Donella Meadows ranked every way human beings try to change complex systems from #12 (least effective) up to #1 (most powerful), why did tax rates, budgets, and KPI quotas land dead last at #12?",
    keyTakeaway:
      "Changing numeric **parameters (#12)** rarely overcomes entrenched loops; high leverage comes from restoring missing **information flows (#6)**, rewriting **incentive rules (#5)**, and shifting the **system goal (#3)**.",
    featuredDemoId: "systhink-leverage",
    featuredDemoLabel: "Climb Meadows' 12 Levers",
    labId: "stlab-3-leverage",
    labTitle: "Lab 3: Meadows' 12 Leverage Points",
    sections: [
      {
        id: "st-4-ladder",
        heading: "1. High-ROI Practical Sweet Spots (#6, #5, #3)",
        body: "Placing electricity meters in front hallways (#6 Info Flow) or aligning error budgets on pull requests transforms equilibrium naturally—often with less political resistance than coercive #12 micromanagement.",
        links: [
          {
            label: "Compare #12 vs #6 vs #3 on Tech Teams",
            description: "Inspect concrete interventions up the full 12-step ladder",
            kind: "sandbox",
            action: { tab: "leverage-lab", scenario: "product_team", level: 6 },
          },
          {
            label: "Solve Urban Induced Demand",
            description: "Compare road widening (#12) vs vehicle-access goal shifts (#3)",
            kind: "sandbox",
            action: { tab: "leverage-lab", scenario: "urban_traffic", level: 3 },
          },
        ],
      },
    ],
  },
  {
    id: "st-ch5-ripples",
    unitId: "st5-ripples",
    chapterNum: 5,
    code: "Chapter 5 · 2nd/3rd-Order",
    title: "Second- & Third-Order Consequences & Chesterton's Fence",
    subtitle: "And Then What? Tracing Actor Adaptation Across 6, 12 & 36 Months",
    accent: "#f43f5e",
    readMinutes: 6,
    hook: "First-level thinking asks: 'Does wiping out all idle warehouse buffers improve quarterly cash flow?' Second-level thinking asks: 'And what happens when one supplier sneezes?'",
    keyTakeaway:
      "Every bold policy alters incentives and triggers **2nd-order actor adaptation**. Pair every change with a **Chesterton's Fence** audit and an opposing quality guardrail before rollout.",
    featuredDemoId: "systhink-ripples",
    featuredDemoLabel: "Map 2nd/3rd-Order Ripples",
    labId: "stlab-4-ripples",
    labTitle: "Lab 4: Ripple Mapper",
    sections: [
      {
        id: "st-5-guardrails",
        heading: "1. Design Before Demolition",
        body: "Chesterton's Fence reminds reformers not to dismantle an annoying rule until they identify which silent catastrophe it quietly prevented.",
        links: [
          {
            label: "Map Zero-Buffer JIT Supply Risk",
            description: "Trace quarterly margin gain -> tail-shock shutdowns",
            kind: "sandbox",
            action: { tab: "ripples-lab", scenario: "zero_buffer_jit" },
          },
          {
            label: "Analyze Your Own Rule or Policy",
            description: "Generate a custom 1st/2nd/3rd-order cascade + guardrail",
            kind: "sandbox",
            action: { tab: "ripples-lab", scenario: "custom" },
          },
        ],
      },
    ],
  },
  {
    id: "st-ch6-lattice",
    unitId: "st6-models",
    chapterNum: 6,
    code: "Chapter 6 · Polymath Lattice",
    title: "Weaving Systems Thinking Across Logic, Biases, Incentives & Decisions",
    subtitle: "Connecting Loops -> Causal DAGs -> Pre-Mortems -> Feynman Clarity",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Why does relying on a single mental model guarantee blind spots—just like a carpenter carrying only a hammer?",
    keyTakeaway:
      "Spot feedback traps in **Systems Thinking**, verify causal arrows in **Logic**, price probability & incentives in **ProbStats / Economics**, and stress-test real moves inside **Decision Forge** and **Feynman**.",
    featuredDemoId: "systhink-ripples",
    featuredDemoLabel: "Test Full Decision Handoff",
    labId: "stlab-6-lattice",
    labTitle: "Lab 6: Polymath Weaving",
    sections: [
      {
        id: "st-6-weave",
        heading: "1. Ashby's Requisite Variety & Munger's Lattice",
        body: "Ashby's Law proves a decision-maker needs mental variety matching the world's complexity. Use 1-click CogWorks bridges to move seamlessly from system dynamics into Pre-Mortem decision testing.",
        links: [
          {
            label: "Test Decision Forge Weaving",
            description: "Map RTO / Bounty ripples and send straight into Decision Forge",
            kind: "sandbox",
            action: { tab: "ripples-lab", scenario: "rto_mandate" },
          },
        ],
      },
    ],
  },
];
