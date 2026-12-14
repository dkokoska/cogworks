import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { QuantfinLabAction } from "../../core/types";

export const QUANTFIN_CODEX_CHAPTERS: CodexChapter<QuantfinLabAction>[] = [
  {
    id: "qf-ch1-statements",
    unitId: "qf1-statements",
    chapterNum: 1,
    code: "Chapter 1 · 3-Statement Engine",
    title: "Accrual Accounting vs. Cash Truth & the Working-Capital Bridge",
    subtitle: "Why Income Statements Can Boast Record Profits While Cash Vaults Bleed Dry",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Why did booming retail chains and fast-growing hardware startups go bankrupt in quarters showing record Net Income?",
    keyTakeaway:
      "GAAP revenue tracks earned delivery under **accrual matching**, whereas survival depends on **Unlevered Free Cash Flow**: `NOPAT + D&A − CapEx − ΔNWC`.",
    featuredDemoId: "quantfin-dcf",
    featuredDemoLabel: "Trace 3-Statement Cash Bridge",
    labId: "qflab-1-dcf",
    labTitle: "Lab 1: 3-Statement DCF Waterfall",
    sections: [
      {
        id: "qf-1-identity",
        heading: "1. The Accounting Identity & Capitalization Trap",
        body: "Assets always equal Liabilities plus Equity. Buying a $10M factory swaps Cash for PP&E on the Balance Sheet cleanly—only annual **Depreciation** touches the Income Statement later, masking Day-1 cash outflow unless you track Investing Cash Flows & CapEx.",
        links: [
          {
            label: "Open 3-Statement DCF Bridge",
            description: "Inspect Year-1 NOPAT + D&A − CapEx bridge to UFCF",
            kind: "sandbox",
            action: { tab: "dcf-lab", growthPct: 12, waccPct: 9.5 },
          },
        ],
      },
      {
        id: "qf-1-nwc",
        heading: "2. Working Capital Is a Cash Sponge",
        body: "Unpaid Accounts Receivable (`ΔAR > 0`) and warehouse Inventory (`ΔInv > 0`) tie up cash even as Sales rise. Only Deferred Revenue (`ΔDR > 0`) collects cash *before* service delivery.",
      },
    ],
  },
  {
    id: "qf-ch2-tvm",
    unitId: "qf2-tvm-dcf",
    chapterNum: 2,
    code: "Chapter 2 · Time Value & DCF",
    title: "Discounted Cash Flow, Gordon Growth & Enterprise vs. Equity Value",
    subtitle: "Why One Basis Point in Terminal Spread Moves Multi-Billion Valuations",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Why does rising interest-rate inflation crush high-growth tech valuations twice as hard as utilities?",
    keyTakeaway:
      "Distal Year-5+ cash flows sit inside **Terminal Value** `FCF₅(1+g)/(WACC−g)`, giving long-duration growth stocks massive effective interest-rate duration.",
    featuredDemoId: "quantfin-dcf",
    featuredDemoLabel: "Shock WACC 8% → 12%",
    labId: "qflab-1-dcf",
    labTitle: "Lab 1: 3-Statement DCF Waterfall",
    sections: [
      {
        id: "qf-2-ev-eq",
        heading: "1. Enterprise Value vs. Equity Value Bridge",
        body: "`Enterprise Value` buys the entire operating engine (debt + equity combined) via unlevered FCF discounted at WACC. Subtracting `Net Debt = Total Debt − Cash` yields **Equity Value** belonging solely to shareholders.",
        links: [
          {
            label: "Shock Discount Rate WACC → 12%",
            description: "Watch Terminal Value % share and Share Price compress",
            kind: "sandbox",
            action: { tab: "dcf-lab", growthPct: 22, waccPct: 12.0 },
          },
        ],
      },
    ],
  },
  {
    id: "qf-ch3-wacc",
    unitId: "qf3-capm-wacc",
    chapterNum: 3,
    code: "Chapter 3 · CAPM & Cost of Capital",
    title: "Systematic Beta, Equity Risk Premium & Tax-Shielded WACC",
    subtitle: "Pricing Diversifiable vs. Non-Diversifiable Market Risk",
    accent: "#10b981",
    readMinutes: 5,
    hook: "Investors refuse to pay you extra expected return for risks you could eliminate cleanly for free via a broad index fund.",
    keyTakeaway:
      "Only systematic market covariance (**β**) commands higher required equity return `k_e = R_f + β·ERP`, while interest deductibility lowers after-tax debt cost `k_d(1−τ)`.",
    labId: "qflab-3-portfolio",
    labTitle: "Lab 3: Markowitz Frontier",
    sections: [
      {
        id: "qf-3-wacc",
        heading: "1. Balancing Leverage Against Distress",
        body: "Blending cheaper after-tax debt initially lowers WACC (Modigliani–Miller with tax shield), until bankruptcy distress costs and widening credit spreads push marginal borrowing rates steeply up.",
      },
    ],
  },
  {
    id: "qf-ch4-options",
    unitId: "qf4-options-bs",
    chapterNum: 4,
    code: "Chapter 4 · Options & Black-Scholes",
    title: "Dynamic Delta-Hedging, Convex Payoffs & Black–Scholes Greeks",
    subtitle: "Why Option Value Depends on Volatility σ Rather Than Expected Stock Drift",
    accent: "#10b981",
    readMinutes: 7,
    hook: "How can two traders disagree completely on whether a stock will rise or fall—yet agree to the penny on its fair Call option price?",
    keyTakeaway:
      "Replicating a continuous **Δ-hedged** position eliminates directional market drift μ, turning option pricing into the heat diffusion equation scaled by volatility **σ²**.",
    featuredDemoId: "quantfin-options",
    featuredDemoLabel: "Explore Black-Scholes Greeks",
    labId: "qflab-2-options",
    labTitle: "Lab 2: Black–Scholes Greeks Lab",
    sections: [
      {
        id: "qf-4-vega",
        heading: "1. Why Volatility Helps Both Calls AND Puts (Vega > 0)",
        body: "Payoffs floor cleanly at zero while upside expands without cap. Greater volatility widens dispersion, lifting both calls and puts via Jensen's inequality on convex payoffs.",
        links: [
          {
            label: "Spike Volatility σ → 50%",
            description: "Compare intrinsic value vs time convexity across Greeks",
            kind: "sandbox",
            action: { tab: "options-lab", spot: 100, strike: 100, volPct: 50 },
          },
        ],
      },
    ],
  },
  {
    id: "qf-ch5-portfolio",
    unitId: "qf5-portfolio-risk",
    chapterNum: 5,
    code: "Chapter 5 · Markowitz Frontier",
    title: "Covariance Cancellation, Sharpe Tangency & Kelly Sizing",
    subtitle: "How Combining Two Risky Assets Reduces Portfolio Variance Below Either Asset",
    accent: "#10b981",
    readMinutes: 6,
    hook: "When can adding a volatile asset with lower return *raise* your portfolio return per unit of risk?",
    keyTakeaway:
      "When cross-asset correlation `ρ < +1`, variance cross-term `2w₁w₂ρσ₁σ₂` shrinks below linear weight averages, bowing the Efficient Frontier cleanly leftward.",
    featuredDemoId: "quantfin-portfolio",
    featuredDemoLabel: "Bend the Efficient Frontier",
    labId: "qflab-3-portfolio",
    labTitle: "Lab 3: Markowitz Frontier",
    sections: [
      {
        id: "qf-5-cal",
        heading: "1. Separation Theorem & Max-Sharpe Tangency",
        body: "Blending the risk-free Treasury rate with the unique **Max-Sharpe Tangency Portfolio** beats every standalone risky combination on the Capital Allocation Line.",
        links: [
          {
            label: "Test Negative Correlation ρ = −0.50",
            description: "Watch diversification risk savings & Sharpe ratio surge",
            kind: "sandbox",
            action: { tab: "portfolio-lab", corr: -0.5, weightA: 0.45 },
          },
        ],
      },
    ],
  },
  {
    id: "qf-ch6-credit",
    unitId: "qf6-credit-macros",
    chapterNum: 6,
    code: "Chapter 6 · Fixed Income & Liquidity",
    title: "Bond Duration, Modified Convexity & Equity-as-Call-Option",
    subtitle: "Merton Structural Credit Risk & Yield-Curve Shifts",
    accent: "#10b981",
    readMinutes: 5,
    hook: "Why does corporate equity legally mirror a Call Option written on firm assets at the Debt face-value strike?",
    keyTakeaway:
      "**Modified Duration** gives linear price sensitivity `ΔP/P ≈ −D_mod·Δy`, while positive **Convexity** slows losses as yields spike and amplifies gains when rates drop.",
    labId: "qflab-4-synthesis",
    labTitle: "Lab 4: Quant Finance Drills",
    sections: [
      {
        id: "qf-6-merton",
        heading: "1. Merton Credit & Liquidation Waterfall",
        body: "Equity captures unlimited upside above debt principal `K` while Limited Liability caps loss at zero—making highly levered equity behave as an out-of-the-money Call option.",
      },
    ],
  },
];
