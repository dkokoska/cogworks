import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { EconomicsLabAction } from "../../core/types";

export const ECONOMICS_CODEX_CHAPTERS: CodexChapter<EconomicsLabAction>[] = [
  {
    id: "econ-ch-1",
    unitId: "econ1-scarcity",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Tradeoffs, Opportunity Cost & Marginal Thinking",
    subtitle: "Why Free Tickets Aren't Free & Sunk Costs Belong in the Past",
    accent: "#eab308",
    readMinutes: 5,
    hook: "You pre-paid $80 for concert seats, then caught a miserable cold. Why does going 'to get my money's worth' make you doubly worse off?",
    keyTakeaway:
      "Every decision compares ONLY marginal future benefits against your best forgone alternative (**Opportunity Cost**)—never past unrecoverable **Sunk Costs**.",
    labId: "econ-lab-1",
    labTitle: "Lab 1: Opportunity Cost",
    sections: [
      {
        id: "econ1-sunk",
        heading: "1. Three Pillars of Tradeoff Clarity",
        body: "- **Opportunity Cost:** True price of any hour/dollar equals the value of your single best forgone alternative.\n- **Marginal Stop:** Keep adding effort only while Marginal Benefit exceeds Marginal Cost (`MB >= MC`).\n- **Comparative Advantage:** Even top performers gain by delegating tasks with lower relative margin.",
        callout: {
          kind: "myth",
          title: "The Sunk Cost Trap",
          body: "Whether you go sick or rest home cleanly, that $80 cash is already gone. Only compare tomorrow's recovery vs. tonight's fun!",
        },
        links: [
          { label: "Open Micro & Strategy Atlas", description: "Compare tradeoff & game laws side by side", kind: "atlas", action: { tab: "atlas", atlasSection: "micro" } },
        ],
      },
    ],
  },
  {
    id: "econ-ch-2",
    unitId: "econ2-markets",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Supply, Demand, Shocks & Price Signals",
    subtitle: "Decentralized Scarcity Sensors & Why Price Ceilings Cause Shortages",
    accent: "#22c55e",
    readMinutes: 6,
    hook: "If a surprise cold snap wipes out half the citrus crop and city hall passes a law capping orange juice at yesterday's $3 price, why do supermarket shelves empty before noon?",
    keyTakeaway:
      "Market clearing `P*` equates willingness to buy with willingness to supply. Capping price artificially below `P*` expands demand while shrinking supply—locking in shortages and queues.",
    labId: "econ-lab-2",
    labTitle: "Lab 2: Price Ceilings",
    featuredDemoId: "econ-market-ceiling",
    featuredDemoLabel: "Trigger a Price-Ceiling Shortage",
    sections: [
      {
        id: "econ2-cap",
        heading: "1. Curve Shifts vs. Binding Caps",
        body: "- **Curve Shift:** External shocks (frost, wages, tech breakthroughs) shift entire lines left or right.\n- **Price Cap (`P_cap < P*`):** Buyers demand `Qd`, sellers ship only `Qs`, leaving `Qd - Qs` unfulfilled shortages.",
        callout: {
          kind: "rule",
          title: "Supply Shocks vs. Price Movements",
          body: "Higher price never 'lowers the demand curve'—it moves buyers along the same curve toward fewer purchases.",
        },
        links: [
          { label: "Shift Supply & Demand Live", description: "Test demand shocks and binding price ceilings", kind: "sandbox", action: { tab: "market-lab" } },
        ],
      },
    ],
  },
  {
    id: "econ-ch-3",
    unitId: "econ3-incentives",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Incentives, Externalities & Cobra Effects",
    subtitle: "Designing Metrics & Rules That People Won't Quietly Game",
    accent: "#f97316",
    readMinutes: 6,
    hook: "When colonial governors offered cash bounties per dead cobra to clear snakes from Delhi, locals quickly launched secret indoor cobra-breeding farms for profit!",
    keyTakeaway:
      "**People respond to real incentives—not noble slogans**. Goodhart's Law warns that proxy targets get gamed cleanly, while unpriced negative externalities ruin shared commons.",
    labId: "econ-lab-3",
    labTitle: "Lab 3: Incentives & Commons",
    sections: [
      {
        id: "econ3-goodhart",
        heading: "1. Aligning Private & Social Payoffs",
        body: "- **Negative Externality:** Polluters gain private profit while neighbors breathe smoke.\n- **Commons Trap:** Shared unowned fisheries invite over-extraction before rivals grab them.\n- **Fix:** Metered quotas, pollution prices, or outcome accountability align private gain with public health.",
        callout: {
          kind: "analogy",
          title: "Goodhart's Law on Metrics",
          body: "Reward support reps purely for fast ticket closes and they start marking half-solved chats 'Done' cleanly!",
        },
        links: [
          { label: "Inspect Strategy & Incentive Rules", description: "Review Nash vs Goodhart summaries", kind: "atlas", action: { tab: "atlas", atlasSection: "strategy" } },
        ],
      },
    ],
  },
  {
    id: "econ-ch-4",
    unitId: "econ4-gametheory",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Nash Equilibria & Prisoner's Dilemma Cooperation",
    subtitle: "How Repeated Play Unlocks Cooperation Through Tit-for-Tat",
    accent: "#8b5cf6",
    readMinutes: 6,
    hook: "In a single one-shot game, betraying your partner earns strictly more cash whether they cooperate or defect—yet in 20 repeated rounds, cutthroat defectors finish dead last!",
    keyTakeaway:
      "One-shot incentives trap players in inferior **Nash Equilibria** (`Defect-Defect`). **Iteration ('Shadow of the Future')** turns **Tit-for-Tat** reciprocity into the long-run winning rule!",
    labId: "econ-lab-4",
    labTitle: "Lab 4: Prisoner's Dilemma",
    featuredDemoId: "econ-tit-for-tat",
    featuredDemoLabel: "Run Iterated Game Tournament",
    sections: [
      {
        id: "econ4-tft",
        heading: "1. Escaping Betrayal Traps",
        body: "- **One-Shot (`r = 1`):** Dominant Defection gives `DD (1/1) < CC (3/3)`.\n- **Iterated (`r = 20`):** Nice + Retaliatory + Forgiving **Tit-for-Tat** locks mutual cooperation `3` pts/round cleanly against friends while blocking exploiters!",
        callout: {
          kind: "rule",
          title: "Why Trust Needs Consequences",
          body: "'Always Cooperate' gets robbed blindly; forgiving retaliation ('Tit-for-Tat') keeps cooperation safe without spiraling into permanent grudges.",
        },
        links: [
          { label: "Battle Strategies in Game Theory Lab", description: "Simulate 20-round iterated Prisoner's Dilemma live", kind: "sandbox", action: { tab: "gametheory-lab" } },
        ],
      },
    ],
  },
  {
    id: "econ-ch-5",
    unitId: "econ5-compounding",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Time Value of Money, Rule of 72 & Real Yield",
    subtitle: "Outpacing Silent Inflation Erosion Over Multi-Decade Horizons",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "Doubling your portfolio in 10 years sounds amazing—unless groceries also doubled over the same decade, leaving your actual **purchasing power** frozen flat at `0%` real growth!",
    keyTakeaway:
      "Always track **Real Return (`≈ Nominal − Inflation`)** and apply the mental **Rule of 72 (`72 / real_%`)** to spot true doubling horizons cleanly.",
    labId: "econ-lab-5",
    labTitle: "Lab 5: Real Compounding",
    sections: [
      {
        id: "econ5-real",
        heading: "1. Exponential Leverage & Purchasing Power",
        body: "- **Rule of 72:** At `6%` real growth, purchasing power doubles every `~12 years` (`4×` in 24 yrs, `8×` in 36 yrs).\n- **Volatility Tax:** Losing `-50%` requires `+100%` just to recover (`Algebra Ch. 1`!).",
        callout: {
          kind: "myth",
          title: "Nominal Account Illusions",
          body: "A `4%` bank CD during `6%` inflation quietly shrinks your grocery-buying ability by `~2%` per year even as statement dollars climb!",
        },
        links: [
          { label: "Simulate Nominal vs Real Compounding", description: "Compare inflation erosion over 10–40 years", kind: "sandbox", action: { tab: "compound-lab" } },
        ],
      },
    ],
  },
  {
    id: "econ-ch-6",
    unitId: "econ6-macro",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Productivity, Money Supply & Macro Feedback",
    subtitle: "Why Output Per Hour Governs Prosperity & How Rates Cool Demand",
    accent: "#3b82f6",
    readMinutes: 6,
    hook: "If printing $1,000,000 into every family's bank account tonight doubled spending without creating a single extra house, farm, or power plant—what changes tomorrow morning?",
    keyTakeaway:
      "Living standards climb strictly when **Real Productivity** delivers more goods per hour worked. Money only tracks claims; too much cash chasing too few goods pushes inflation cleanly upward until higher interest rates cool borrowing.",
    labId: "econ-lab-6",
    labTitle: "Lab 6: Macro Systems",
    sections: [
      {
        id: "econ6-prod",
        heading: "1. Demand Booms vs. Supply Shocks",
        body: "- **Demand Boom:** Excess spending pushes prices UP alongside booming orders -> Rate hikes cool credit.\n- **Supply Shock:** Scarcity pushes costs UP while factories slow -> Rate hikes alone can't conjure missing oil or grain overnight!",
        callout: {
          kind: "analogy",
          title: "Auction Tickets vs. Stadium Seats",
          body: "Printing twice as many tickets when a concert stadium stays capped at 10,000 chairs simply doubles ticket auction prices—never seating extra fans!",
        },
        links: [
          { label: "Practice Macro Scenarios", description: "Complete Unit 6 quizzes cleanly", kind: "refresh", action: { tab: "drills", unitId: "econ6-macro" } },
        ],
      },
    ],
  },
];
