import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { FinlitLabAction } from "../../core/types";

export const FINLIT_CODEX_CHAPTERS: CodexChapter<FinlitLabAction>[] = [
  {
    id: "fl-ch1-wealth",
    unitId: "fl1-wealth",
    chapterNum: 1,
    code: "Chapter 1 · Wealth & Fee Math",
    title: "Real Inflation-Adjusted Returns, Tax Wrappers & Compounding Fee Drag",
    subtitle: "Why Small Annual Fees & Unnecessary Short-Term Turnover Quietly Eat Decades of Wealth",
    accent: "#22c55e",
    readMinutes: 6,
    hook: "Wait—if a fund only charges 1.0% a year vs a 0.04% index ETF, why does that 'tiny' 1% gap wipe out roughly one-quarter of your retirement nest egg over 30 years?",
    keyTakeaway:
      "Recurring fees come directly off the exponential growth rate `c_net = r − fee − inf`, compounding against you across decades—whereas low-fee tax wrappers preserve the base.",
    featuredDemoId: "finlit-sizing",
    featuredDemoLabel: "Simulate 30-Yr Fee Drag & Inflation",
    labId: "fllab-3-sizing",
    labTitle: "Lab 3: Sizing & Fee Drag Lab",
    sections: [
      {
        id: "fl-1-wrappers",
        heading: "1. Roth vs. Traditional Wrappers & Wash Sales",
        body: "Pay tax on the seed (Roth) when current marginal rates are lower than future spending brackets, or take the upfront deduction (Traditional 401k/IRA). In taxable accounts, never repurchase a harvested loss ticker within ±30 days (`Wash-Sale Rule`).",
        links: [
          {
            label: "Run 30-Yr Compounding & Fee Drag",
            description: "Compare 0.05% index fees vs 0.85%–1.50% active fee erosion",
            kind: "sandbox",
            action: { tab: "sizing-lab", mode: "compounding" },
          },
        ],
      },
    ],
  },
  {
    id: "fl-ch2-multiples",
    unitId: "fl2-multiples",
    chapterNum: 2,
    code: "Chapter 2 · Multiples & ROIC Moats",
    title: "Forward P/E, PEG, EV/EBITDA & Spotting Value Traps Before Buying",
    subtitle: "Separating Durable 25% ROIC Compounders From Shrinking 6× P/E Ice Cubes",
    accent: "#22c55e",
    readMinutes: 6,
    hook: "Why does buying the cheapest P/E stock on a basic screener routinely lead straight into dividend cuts and −50% drawdowns?",
    keyTakeaway:
      "A low multiple only means cheapness when **ROIC exceeds Cost of Capital (~10%)**, **Free Cash Flow** is durable, and **Debt/EBITDA** stays manageable.",
    featuredDemoId: "finlit-screener",
    featuredDemoLabel: "Test Quality vs. Value Trap",
    labId: "fllab-1-screener",
    labTitle: "Lab 1: Multi-Factor Equity Screener",
    sections: [
      {
        id: "fl-2-traps",
        heading: "1. Enterprise Value Neutralizes Debt Tricks",
        body: "Two stocks with identical `10× P/E` aren't equal if Firm B holds `4.8× Debt/EBITDA`. Always pair `EV/EBITDA` or `P/FCF` with `ROIC` inside the Equity Screener.",
        links: [
          {
            label: "Trigger Value Trap Warning",
            description: "Inspect 6.5× P/E with −9% revenue & 4.8× Debt/EBITDA",
            kind: "sandbox",
            action: { tab: "screener-lab", preset: "value_trap" },
          },
        ],
      },
    ],
  },
  {
    id: "fl-ch3-factors",
    unitId: "fl3-factors",
    chapterNum: 3,
    code: "Chapter 3 · Factors & Macro Regimes",
    title: "Value + Quality + Momentum Composites & Treasury Yield Duration",
    subtitle: "Why Blending Uncorrelated Equity Factors Protects Against Single-Style Winters",
    accent: "#22c55e",
    readMinutes: 6,
    hook: "Why do quantitative equity terminals score Value, Quality, Balance Sheet, and Momentum together instead of sorting solely on lowest P/E?",
    keyTakeaway:
      "**Quality + Value + Momentum** combines business durability, reasonable entry multiples, and institutional accumulation—avoiding early falling-knife Value Traps.",
    labId: "fllab-1-screener",
    labTitle: "Lab 1: Multi-Factor Equity Screener",
    sections: [
      {
        id: "fl-3-macro",
        heading: "1. Credit Spreads & Rate Duration Shifts",
        body: "When 10-year real Treasury yields climb or High-Yield credit spreads widen, long-duration speculative multiples re-rate sharply downward in favor of self-funding FCF machines.",
      },
    ],
  },
  {
    id: "fl-ch4-technicals",
    unitId: "fl4-technicals",
    chapterNum: 4,
    code: "Chapter 4 · OHLCV Tape & S/R",
    title: "Support/Resistance Memory, 200-DMA Regimes & Dead-Cat Bounces",
    subtitle: "Using Volume Confirmation & Structure to Avoid Fighting Overhead Supply",
    accent: "#22c55e",
    readMinutes: 6,
    hook: "Why does broken price support almost always turn into stubborn overhead resistance when weak stocks bounce 12% after a crash?",
    keyTakeaway:
      "Confirm breakouts cleanly above Support/Resistance with **1.5×+ volume** above a rising **200-DMA** rather than chasing fading bounces into trapped sellers.",
    featuredDemoId: "finlit-technicals",
    featuredDemoLabel: "Compare Breakout vs. Dead-Cat Tape",
    labId: "fllab-2-technicals",
    labTitle: "Lab 2: Technicals & Form 4 Filings",
    sections: [
      {
        id: "fl-4-tape",
        heading: "1. Volume Footprints & Capitulation",
        body: "Institutional accumulation leaves high-volume footprints; thin-volume dead-cat rallies beneath declining moving averages frequently fade back to new lows.",
        links: [
          {
            label: "Inspect Accumulation Breakout Tape",
            description: "Examine OHLCV candles, S/R boundaries & RSI",
            kind: "sandbox",
            action: { tab: "technicals-lab", regime: "breakout_accumulation" },
          },
        ],
      },
    ],
  },
  {
    id: "fl-ch5-filings",
    unitId: "fl5-filings",
    chapterNum: 5,
    code: "Chapter 5 · SEC Filings & Insiders",
    title: "SEC 10-K/10-Q Cash Audits, Form 4 Cluster Buys & 10b5-1 Noise",
    subtitle: "Reading Executive Skin-in-the-Game and True Diluted Share Shrink",
    accent: "#22c55e",
    readMinutes: 5,
    hook: "Executives sell company shares all the time cleanly for taxes or estate diversification—so what filing signal makes seasoned analysts sit up immediately?",
    keyTakeaway:
      "Multi-executive **open-market Form 4 cash Cluster Buys** signal shared undervaluation conviction, while comparing **Share Buybacks minus SBC** exposes net share dilution.",
    labId: "fllab-2-technicals",
    labTitle: "Lab 2: Technicals & Form 4 Filings",
    sections: [
      {
        id: "fl-5-edgar",
        heading: "1. Separating 10b5-1 Routine Sales From Real Signals",
        body: "Check footnotes cleanly: automated Rule 10b5-1 sales are scheduled months ahead, whereas multiple directors writing personal after-tax checks in open-market Form 4s reflect discretionary conviction.",
      },
    ],
  },
  {
    id: "fl-ch6-sizing",
    unitId: "fl6-sizing",
    chapterNum: 6,
    code: "Chapter 6 · Sizing & Expectancy",
    title: "Drawdown Asymmetry, Stop-Based Position Sizing & Multi-Tranche Scaling",
    subtitle: "Why Survival Math Requires Capping Risk Per Position Before Hitting Buy",
    accent: "#22c55e",
    readMinutes: 6,
    hook: "How can a systematic trader lose 60% of their trades and STILL compound wealth smoothly while a 75%-win-rate trader blows up cleanly?",
    keyTakeaway:
      "**Expectancy** `E[R] = Win%·AvgWin − Loss%·1R` governs profitability, and sizing shares via `(Account × Risk%) / (Entry − Stop)` prevents catastrophic −50% drawdowns (+100% needed to recover!).",
    featuredDemoId: "finlit-sizing",
    featuredDemoLabel: "Size 3-Tranche Entry & Risk Budget",
    labId: "fllab-3-sizing",
    labTitle: "Lab 3: Sizing & Fee Drag Lab",
    sections: [
      {
        id: "fl-6-tranches",
        heading: "1. Staging Entries Across 2–4 Tranches",
        body: "Scaling via staged starter, confirmation, and support tranches removes all-or-nothing timing regret while strictly honoring your maximum portfolio dollar risk cap.",
        links: [
          {
            label: "Open Position Sizing & Tranche Pad",
            description: "Calculate max shares, stop %, tranche plan & R expectancy",
            kind: "sandbox",
            action: { tab: "sizing-lab", mode: "sizing" },
          },
        ],
      },
    ],
  },
];
