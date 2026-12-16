"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Quantitative Finance & Accounting Mechanics."""

from __future__ import annotations

from typing import Any

QUANTFIN_UNITS: list[dict[str, Any]] = [
    {
        "id": "qf1-statements",
        "code": "Unit 1",
        "title": "Accounting Mechanics: Linking Income, Balance Sheet & Cash Flow",
        "subtitle": "Why Assets = Liabilities + Equity Every Second & How Accrual Net Income Misleads Without Cash Flow",
        "duration_min": 20,
        "accent": "#10b981",
        "description": "Trace double-entry balance equations live, convert accrual Net Income via D&A and CapEx adjustments into Unlevered Free Cash Flow, and spot working-capital traps.",
        "key_concepts": ["Assets = Liab + Equity", "Accrual vs Cash Bridge", "D&A Add-Back", "Working Capital Drain", "EBITDA vs FCF"],
    },
    {
        "id": "qf2-tvm-dcf",
        "code": "Unit 2",
        "title": "Time Value of Money, Discounted Cash Flow & Terminal Value",
        "subtitle": "Compounding, Net Present Value, Gordon Growth Perpetuity & Terminal Sensitivity",
        "duration_min": 24,
        "accent": "#34d399",
        "description": "Discount 5-year Free Cash Flows back to Enterprise Value, subtract Net Debt cleanly to recover Equity Value per Share, and diagnose Terminal Value domination.",
        "key_concepts": ["PV Discount Factor", "Unlevered FCF", "Gordon Growth FCF/(WACC−g)", "Enterprise vs Equity Value", "Duration Risk"],
    },
    {
        "id": "qf3-capm-wacc",
        "code": "Unit 3",
        "title": "Cost of Capital (WACC), CAPM Beta & Modigliani–Miller",
        "subtitle": "Pricing Systematic Market Beta vs Diversifiable Idiosyncratic Noise & Debt Tax Shields",
        "duration_min": 22,
        "accent": "#14b8a6",
        "description": "Compute CAPM equity cost Rf + β(ERP), blend after-tax debt cost into WACC, and apply Modigliani–Miller capital-structure invariance with bankruptcy frictions.",
        "key_concepts": ["CAPM β Systematic Risk", "After-Tax WACC", "Debt Tax Shield", "Modigliani–Miller", "Leverage Amplification"],
    },
    {
        "id": "qf4-options-bs",
        "code": "Unit 4",
        "title": "Options Payoffs, Put–Call Parity & Black–Scholes Greeks",
        "subtitle": "Dynamic Delta Hedging, Convex Gamma Windfalls, Theta Decay & Implied Volatility",
        "duration_min": 26,
        "accent": "#f59e0b",
        "description": "Decompose option value into intrinsic + extrinsic convexity, verify no-arbitrage Put–Call Parity C − P = S − Ke^(-rT), and track Delta/Gamma/Vega/Theta Greeks.",
        "key_concepts": ["Put–Call Parity", "Intrinsic vs Extrinsic Value", "Delta & Gamma Convexity", "Theta Time Decay", "Implied Vol Surface"],
    },
    {
        "id": "qf5-portfolio-risk",
        "code": "Unit 5",
        "title": "Markowitz Efficient Frontier, Covariance & Sharpe Optimization",
        "subtitle": "Why Negative Correlation Crushes Volatility Without Sacrificing Expected Return",
        "duration_min": 22,
        "accent": "#6366f1",
        "description": "Sweep 2-asset weights across changing correlations ρ ∈ [−0.95, +0.95], isolate the Global Minimum-Variance point, and maximize Sharpe Ratio along the Tangency Portfolio.",
        "key_concepts": ["Covariance Diversification", "Efficient Frontier Curve", "Max-Sharpe Tangency", "Tail VaR / Fat Tails", "Kelly Criterion Sizing"],
    },
    {
        "id": "qf6-credit-macros",
        "code": "Unit 6",
        "title": "Fixed Income Duration, Convexity & Sovereign Credit Feedbacks",
        "subtitle": "Bond Price–Yield Inverses, Macaulay Duration & Leverage Liquidity Spirals",
        "duration_min": 20,
        "accent": "#ec4899",
        "description": "Calculate why zero-coupon long-duration bonds plunge faster than short bills when yields jump, and trace how forced margin liquidations turn illiquidity into insolvency.",
        "key_concepts": ["Yield vs Price Inverse", "Modified Duration", "Bond Convexity", "Credit Spreads", "Mark-to-Market Margin Calls"],
    },
]

QUANTFIN_LABS: list[dict[str, Any]] = [
    {
        "id": "qflab-1-dcf",
        "unit_id": "qf2-tvm-dcf",
        "title": "Lab 1 · Value a High-Growth Tech Cash Engine & Stress WACC Sensitivity",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "See how 2% WACC jumps slash Gordon Growth Terminal Value dramatically on long-duration cash flows.",
        "steps": [
            {"id": "qf1-s1", "title": "Bridge Accounting Profits to Unlevered FCF & Share Price", "instruction": "Open 3-Statement DCF Lab at 12% growth, 22% EBIT margin, WACC 9.5% and inspect Enterprise vs Equity Value.", "intuition": "Only cash left AFTER reinvesting CapEx above D&A actually belongs to investors—net of Net Debt!", "takeaway": "Revenue headlines don't value equity; WACC-discounted Free Cash Flow does.", "action": {"tab": "dcf-lab", "growthPct": 12, "waccPct": 9.5}},
            {"id": "qf1-s2", "title": "Shock Interest Rates (WACC 8% → 12%)", "instruction": "Raise WACC from 8% to 12% and observe Implied Share Price & Terminal Value share drop cleanly.", "intuition": "Because distant year-5+ cash flows divide by (WACC − g), rising rates hit growth stocks disproportionately harder!", "takeaway": "Long-duration growth valuations behave like high-duration bonds.", "action": {"tab": "dcf-lab", "growthPct": 22, "waccPct": 12.0}},
        ],
    },
    {
        "id": "qflab-2-options",
        "unit_id": "qf4-options-bs",
        "title": "Lab 2 · Verify Put–Call Parity & Explore Black–Scholes Convexity",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Decompose Intrinsic vs Time Value and watch Implied Volatility boost Call & Put values simultaneously.",
        "steps": [
            {"id": "qf2-s1", "title": "Spike Volatility on an At-the-Money Option (σ 15% → 50%)", "instruction": "Open Black–Scholes Lab with Spot=100, Strike=100, and drag Vol from 15% to 50%.", "intuition": "Higher volatility expands upside uncapped while downside floors cleanly at $0—making BOTH Calls and Puts strictly more valuable (Vega > 0)!", "takeaway": "Options price convexity & asymmetric dispersion, not directional drift.", "action": {"tab": "options-lab", "spot": 100, "strike": 100, "volPct": 50}},
        ],
    },
    {
        "id": "qflab-3-portfolio",
        "unit_id": "qf5-portfolio-risk",
        "title": "Lab 3 · Bend the Markowitz Frontier With Negative Correlation",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Create a 'Free Lunch' risk reduction purely by pairing uncorrelated/anti-correlated assets.",
        "steps": [
            {"id": "qf3-s1", "title": "Flip Asset Correlation ρ from +0.85 to −0.50", "instruction": "Open Markowitz Frontier Lab and drag Correlation ρ down to −0.50.", "intuition": "When bonds rally on exact days equities dip, portfolio variance drops far below the naive weighted average—bending the frontier sharply left!", "takeaway": "Diversification is the closest thing to a mathematical free lunch in finance.", "action": {"tab": "portfolio-lab", "corr": -0.5, "weightA": 0.45}},
        ],
    },
    {
        "id": "qflab-4-synthesis",
        "unit_id": "qf6-credit-macros",
        "title": "Lab 4 · Drill Accounting Identities, CAPM & Derivatives",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Master 3-statement bridges, WACC, Black–Scholes Greeks & Duration.",
        "steps": [
            {"id": "qf4-s1", "title": "Complete Quant Finance Drills", "instruction": "Solve Units 1–6 assessments in Proving Grounds.", "intuition": "Every valuation model connects cash timing, volatility dispersion, and correlation geometry cleanly.", "takeaway": "Follow cash flows, risk-adjusted discount rates, and convexity asymmetrically.", "action": {"tab": "drills", "unitId": "qf1-statements"}},
        ],
    },
]

QUANTFIN_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "qf-q01", "unit_id": "qf1-statements", "question": "If a profitable software firm reports $10M Net Income while $12M in new customer invoices sit unpaid in Accounts Receivable, what happens to Operating Cash Flow?", "options": ["Cash rises +$22M", "Working capital tie-up subtracts $12M, leaving Operating Cash Flow NEGATIVE (−$2M) despite positive GAAP profit!", "Depreciation doubles", "Balance sheet goes out of balance"], "correct_index": 1, "explanation": "GAAP revenue recognizes sales upon delivery before cash lands; surging unpaid Accounts Receivable drains operating cash."},
    {"id": "qf-q02", "unit_id": "qf1-statements", "question": "When a company purchases a $10M machine with cash, how does the 3-Statement model reflect it on Day 1?", "options": ["-$10M Expense hits Income Statement immediately", "Cash (Asset) drops −$10M and PP&E (Asset) rises +$10M on Balance Sheet while −$10M sits in Cash Flow from Investing—Net Income stays untouched until Depreciation!", "Equity drops −$10M immediately", "Debt increases +$10M"], "correct_index": 1, "explanation": "Capitalizing PP&E swaps one asset for another cleanly, smoothing Income Statement expense over useful life via D&A."},
    {"id": "qf-q03", "unit_id": "qf2-tvm-dcf", "question": "Using Gordon Growth TV = FCF₅(1 + g) / (WACC − g), why does raising discount rate WACC from 8% to 10% crush fast-growth valuations far harder than stable value firms?", "options": ["Value firms ignore math", "Far-future cash flows dominate EV in growth firms and divide cleanly by smaller (WACC − g) spreads, magnifying sensitivity!", "High WACC lowers taxes", "Growth lowers beta"], "correct_index": 1, "explanation": "Just like 30-year zero-coupon bonds, long equity duration amplifies PV sensitivity to discount-rate shifts."},
    {"id": "qf-q04", "unit_id": "qf2-tvm-dcf", "question": "Once you sum discounted Unlevered Free Cash Flows to get Enterprise Value (EV = $500M), how do you convert to Equity Value with $120M Debt and $40M Cash?", "options": ["Equity = $500M + $120M + $40M", "Subtract Net Debt ($120M − $40M = $80M) → Equity Value = $420M!", "Ignore Debt completely", "Multiply EV by WACC"], "correct_index": 1, "explanation": "EV belongs to ALL capital providers (Debt + Equity − Cash); lenders have first claim on $80M net debt."},
    {"id": "qf-q05", "unit_id": "qf3-capm-wacc", "question": "According to CAPM, why doesn't a standalone startup with huge idiosyncratic coin-flip failure risk command an astronomically higher expected return premium than a diversified index?", "options": ["Startups never fail", "Diversified portfolios diversify away idiosyncratic noise for FREE—markets only pay a risk premium for non-diversifiable SYSTEMATIC Market Beta (β)!", "CAPM bans small stocks", "Debt pays zero interest"], "correct_index": 1, "explanation": "E[R] = Rf + β(Rm − Rf): investors only demand compensation for covariance with economy-wide downturns."},
    {"id": "qf-q06", "unit_id": "qf3-capm-wacc", "question": "Why does corporate Interest Expense make Debt cheaper inside After-Tax WACC than its pre-tax coupon yield?", "options": ["Bonds never mature", "Interest deductibility lowers taxable income (`r_d · (1 − Tax Rate)`), creating a corporate Tax Shield!", "Inflation erases principal daily", "Equity holders don't vote"], "correct_index": 1, "explanation": "Whereas dividends come out of after-tax earnings, interest expense reduces pre-tax income—subsidized by (1−t)."},
    {"id": "qf-q07", "unit_id": "qf4-options-bs", "question": "What does Put–Call Parity C − P = S − K e^(−rT) forbid for European options sharing identical Strike K and Expiry T?", "options": ["Options trading on Tuesdays", "A Call and Put with matching K & T diverging from a synthetic forward (long stock + borrowed PV strike)—locking riskless arbitrage!", "Puts beating Calls in crashes", "Dividends changing prices"], "correct_index": 1, "explanation": "Long Call + Short Put duplicates stock exposure at expiration K identically, locking their relative difference rigidly."},
    {"id": "qf-q08", "unit_id": "qf4-options-bs", "question": "Why is an At-the-Money option's Vega (sensitivity to Volatility σ) ALWAYS strictly positive—for BOTH Calls and Puts?", "options": ["High volatility pays extra dividends", "Limited downside ($0 floor) plus uncapped directional dispersion raises expected terminal payoff symmetrically!", "Theta drops to zero", "Risk-free rate turns negative"], "correct_index": 1, "explanation": "Convexity turns symmetric wider spread into higher option value regardless of whether it's a Call or Put."},
    {"id": "qf-q09", "unit_id": "qf4-options-bs", "question": "What Option Greek measures how rapidly Delta accelerates when the underlying stock moves—driving nonlinear hedging costs?", "options": ["Vega", "Gamma (∂Δ/∂S = ∂²V/∂S² — the curvature of option value!)", "Rho", "Sharpe Ratio"], "correct_index": 1, "explanation": "High Gamma near expiry ATM forces market makers to rebalance hedges rapidly across sharp moves."},
    {"id": "qf-q10", "unit_id": "qf5-portfolio-risk", "question": "Two assets each have 20% annual volatility. If you hold 50/50 with correlation ρ = 0.0, what is the portfolio volatility?", "options": ["20.0% (no change)", "√(0.5²×20² + 0.5²×20²) = 14.14% (29% risk drop with ZERO loss of average return!)", "40.0%", "0.0%"], "correct_index": 1, "explanation": "Uncorrelated variances add quadratically (`σ²/2`), pulling standard deviation down by 1/√2 immediately."},
    {"id": "qf-q11", "unit_id": "qf5-portfolio-risk", "question": "In repeated favorable bets with edge p and payoff odds b, what fatal mistake does betting MORE than the Kelly Criterion fraction f* cause?", "options": ["Zero returns forever", "Over-betting raises variance faster than arithmetic mean until compounding geometric wealth plunges toward zero ruin!", "Interest rates double", "Tax brackets fall"], "correct_index": 1, "explanation": "Volatility drag (−σ²/2) penalizes over-leverage quadratically—past 2× Kelly, expected log growth turns strictly negative!"},
    {"id": "qf-q12", "unit_id": "qf6-credit-macros", "question": "If a bond portfolio holds a Modified Duration of 12 years and interest rates jump sharply by +2.0%, roughly how much does the bond price drop instantaneously?", "options": ["+24% gain", "Approximately −24% loss (−Duration × Δy)!", "−2% loss", "Unchanged"], "correct_index": 1, "explanation": "Bond prices move inversely with market yields linearly via −D_mod × Δy (slightly cushioned upward by positive Convexity)."},
]

QUANTFIN_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "qf-rub-1", "unit_id": "qf1-statements", "topic": "Tracing Accrual Profit Traps & 3-Statement Cash Bridges", "prompt": "Explain why a booming company with $20M GAAP Net Income can still go bankrupt from cash exhaustion, tracing Working Capital and CapEx cleanly through all 3 financial statements.", "rubric_criteria": ["Distinguishes accrual revenue/profit recognition from physical Cash Flow Timing", "Traces +D&A add-back vs −CapEx outflow and Accounts Receivable/Inventory Working Capital drains", "Connects ending Cash Flow delta straight onto Balance Sheet Cash"], "model_answer": "GAAP Net Income books revenue at sale and smooths CapEx slowly via D&A, masking sudden cash drains. If fast growth spikes unpaid Accounts Receivable ($15M) and upfront factory CapEx ($12M) simultaneously, Operating + Investing Cash Flow flips deeply negative despite $20M reported earnings—depleting Balance Sheet cash unless external liquidity bridges the gap."},
    {"id": "qf-rub-2", "unit_id": "qf2-tvm-dcf", "topic": "Why Growth Equities Act Like Long-Duration Bonds", "prompt": "Show how Gordon Growth Terminal Value dominates high-growth DCF models and explain why a +2% jump in WACC compresses growth stock multiples far harder than mature cash cows.", "rubric_criteria": ["Writes Unlevered FCF & Gordon Growth TV = FCF₅(1+g)/(WACC−g)", "Explains 60–80% of growth EV sits in terminal perpetuity decades ahead", "Shows small (WACC − g) denominator amplifies discount-rate sensitivity just like bond Duration"], "model_answer": "Fast-growing businesses reinvest near-term cash into CapEx/R&D so >75% of intrinsic Enterprise Value sits in Terminal Value FCF₅(1+g)/(WACC−g). Just as 30-year zero-coupon bonds carry massive Macaulay Duration, tightening a narrow (WACC − g) spread (e.g., 5% → 7%) slashes Terminal Present Value by over 35% immediately."},
    {"id": "qf-rub-3", "unit_id": "qf4-options-bs", "topic": "Put–Call Parity & Convex Option Payoffs", "prompt": "Derive no-arbitrage Put–Call Parity conceptually, contrast Intrinsic vs Extrinsic time value, and explain why volatility boosts Calls & Puts alike.", "rubric_criteria": ["States C − P = S − K e^(−rT) replication portfolio", "Separates immediate exercise Intrinsic value from probability-weighted Extrinsic time/volatility value", "Explains positive Vega and Gamma convexity turning variance into upside optionality"], "model_answer": "Holding Long Call + Short Put yields exact net payoff (S_T − K) at expiration—replicated by Long Stock + Zero-Coupon Borrowing K e^(-rT), forcing C − P = S − K e^(-rT). Because option losses stop cold at $0 while upside remains uncapped, wider volatility dispersion pushes both Call and Put fair values strictly higher (Vega > 0)."},
    {"id": "qf-rub-4", "unit_id": "qf5-portfolio-risk", "topic": "Markowitz Diversification & Kelly Geometric Drag", "prompt": "Demonstrate how ρ <= 0 cuts Markowitz portfolio volatility below weighted individual volatilities without losing expected return, and connect variance drag (−σ²/2) to the Kelly Criterion limit.", "rubric_criteria": ["Writes 2-asset variance formula with covariance 2 w_a w_b ρ σ_a σ_b term", "Identifies Max-Sharpe Tangency and Minimum-Variance points along bent frontier", "Explains geometric compounding g ≈ μ − σ²/2 punishing over-leverage"], "model_answer": "Because portfolio variance shrinks rapidly whenever correlation ρ < 1 via the covariance cross-term, blending two risky assets can yield higher Sharpe ratios than either asset solo. Crucially, multi-period wealth compounds geometrically at μ − σ²/2—meaning excessive leverage shoots variance up quadratically until compounding growth flips negative past twice the Kelly optimum."},
]

QUANTFIN_SRS_CARDS: list[dict[str, str]] = [
    {"id": "qf-srs-01", "unit_id": "qf1-statements", "topic": "Accounting Balance Identity", "difficulty": "easy", "card_type": "Formula", "front": "State the Fundamental Accounting Equation linking all Balance Sheet accounts.", "back": "Assets = Liabilities + Shareholders' Equity (every economic event touches at least two entries maintaining balance instantaneously!).", "hint": "Everything owned == Claims against it", "formula_or_smiles": "A = L + E"},
    {"id": "qf-srs-02", "unit_id": "qf1-statements", "topic": "Unlevered Free Cash Flow (UFCF)", "difficulty": "easy", "card_type": "Formula", "front": "Compute Unlevered Free Cash Flow cleanly from EBIT, Tax rate t, D&A, CapEx & ΔNWC.", "back": "UFCF = EBIT·(1 − t) + D&A − CapEx − ΔNetWorkingCapital — pure cash available to Debt + Equity before interest payments.", "hint": "NOPAT + non-cash D&A - reinvestment", "formula_or_smiles": "UFCF = NOPAT + D&A − CapEx − ΔNWC"},
    {"id": "qf-srs-03", "unit_id": "qf1-statements", "topic": "Working Capital Cash Drain Rule", "difficulty": "medium", "card_type": "Bridge", "front": "When Inventory or Accounts Receivable INCREASES over the year, is that a Cash INFLOW or OUTFLOW?", "back": "Cash OUTFLOW! You spent cash buying unsold boxes or delivered goods without collecting customer payment yet.", "hint": "Asset ↑ = Cash ↓", "formula_or_smiles": "ΔNonCashAsset ↑ → Cash ↓"},
    {"id": "qf-srs-04", "unit_id": "qf1-statements", "topic": "Why EBITDA Fails as Cash Proxy", "difficulty": "medium", "card_type": "Pitfall", "front": "Why can valuing capital-intensive airlines or chip fabs strictly on EV/EBITDA hide severe cash bleed?", "back": "EBITDA ignores recurring heavy Capital Expenditures (CapEx) and cash taxes needed just to keep existing jets or EUV fabs running!", "hint": "EBITDA ignores CapEx & taxes", "formula_or_smiles": "UFCF ≈ EBITDA − Taxes − CapEx"},
    {"id": "qf-srs-05", "unit_id": "qf2-tvm-dcf", "topic": "Gordon Growth Perpetuity", "difficulty": "easy", "card_type": "Formula", "front": "Write the Gordon Growth Terminal Value formula for Year-5 FCF growing forever at constant rate g < WACC.", "back": "TV₅ = FCF₅ · (1 + g) / (WACC − g), then discount back 5 years via / (1 + WACC)⁵ cleanly!", "hint": "Next-yr FCF / (r - g)", "formula_or_smiles": "TV = FCF₅(1+g) / (WACC−g)"},
    {"id": "qf-srs-06", "unit_id": "qf2-tvm-dcf", "topic": "Enterprise Value to Equity Bridge", "difficulty": "easy", "card_type": "Valuation", "front": "How do you convert Enterprise Value (EV) to Equity Value (Market Cap)?", "back": "Equity Value = Enterprise Value − Total Debt − Preferred/Minority + Cash (equivalently EV − Net Debt!).", "hint": "Subtract net debt", "formula_or_smiles": "Equity = EV − Net Debt"},
    {"id": "qf-srs-07", "unit_id": "qf2-tvm-dcf", "topic": "Rule of 72 Mental Compounding", "difficulty": "easy", "card_type": "Rule", "front": "Estimate years to DOUBLE capital at nominal compound return r% using the Rule of 72.", "back": "Years ≈ 72 / r (derived cleanly from ln(2) ≈ 0.693 adjusted slightly for discrete annual compounding).", "hint": "Divide 72 by annual rate %", "formula_or_smiles": "t_2x ≈ 72 / r%"},
    {"id": "qf-srs-08", "unit_id": "qf2-tvm-dcf", "topic": "NPV vs IRR Trap", "difficulty": "hard", "card_type": "Valuation", "front": "When ranking mutually exclusive projects of different sizes ($1M at 40% IRR vs $50M at 20% IRR), which metric wins and why?", "back": "Net Present Value (NPV) wins! IRR measures percentage efficiency while ignoring capital scale & unrealistically assumes reinvestment at high IRR.", "hint": "NPV measures total wealth dollars created", "formula_or_smiles": "Pick Highest NPV ($)"},
    {"id": "qf-srs-09", "unit_id": "qf3-capm-wacc", "topic": "CAPM Cost of Equity", "difficulty": "easy", "card_type": "Formula", "front": "State the Capital Asset Pricing Model (CAPM) expected return equation.", "back": "E[R_i] = R_f + β_i · (E[R_m] − R_f) — market compensates systematic covariance β, never diversifiable noise.", "hint": "Risk-free + Beta × Market ERP", "formula_or_smiles": "Ke = Rf + β(Rm − Rf)"},
    {"id": "qf-srs-10", "unit_id": "qf3-capm-wacc", "topic": "After-Tax WACC Formula", "difficulty": "medium", "card_type": "Formula", "front": "Write the Weighted Average Cost of Capital (WACC) formula blending Equity E and Debt D.", "back": "WACC = (E/V)·K_e + (D/V)·K_d·(1 − TaxRate), where V = E + D at market weights.", "hint": "Debt enjoys (1 - tax) shield", "formula_or_smiles": "WACC = w_e Ke + w_d Kd(1−t)"},
    {"id": "qf-srs-11", "unit_id": "qf3-capm-wacc", "topic": "Modigliani–Miller Propositions", "difficulty": "medium", "card_type": "Theory", "front": "In a frictionless zero-tax world, does slicing a firm 90% debt / 10% equity raise total Enterprise Value?", "back": "No (M&M Irrelevance)! Higher leverage just concentrates risk linearly onto remaining equity so WACC stays flat (until taxes & distress break symmetry).", "hint": "Slicing pizza doesn't bake extra crust", "formula_or_smiles": "No Taxes/Distress → V_L = V_U"},
    {"id": "qf-srs-12", "unit_id": "qf3-capm-wacc", "topic": "ROIC vs WACC Value Creation", "difficulty": "medium", "card_type": "Strategy", "front": "Why does revenue growth DESTROY shareholder value whenever Return on Invested Capital (ROIC) < WACC?", "back": "Each new dollar deployed earns less than investors' opportunity cost WACC—burning intrinsic wealth faster the quicker it grows!", "hint": "Growth only creates value when ROIC > WACC", "formula_or_smiles": "Spread = ROIC − WACC"},
    {"id": "qf-srs-13", "unit_id": "qf4-options-bs", "topic": "Put–Call Parity Equation", "difficulty": "medium", "card_type": "Formula", "front": "Write the no-arbitrage Put–Call Parity identity for European options (Spot S, Strike K, rate r, time T).", "back": "C − P = S − K · e^(−rT) (equivalently C + PV(K) = P + S).", "hint": "Call minus Put equals Forward PV", "formula_or_smiles": "C − P = S − K e^(−rT)"},
    {"id": "qf-srs-14", "unit_id": "qf4-options-bs", "topic": "Option Intrinsic vs Extrinsic Value", "difficulty": "easy", "card_type": "Options", "front": "Why does an Out-of-the-Money option (`S=$95, K=$100` Call) with $0 Intrinsic Value still trade for positive dollars before expiry?", "back": "Extrinsic Time/Volatility value! Remaining time + positive σ preserve non-zero probability of expiring > $100 with zero downside below $0.", "hint": "Remaining time + volatility odds", "formula_or_smiles": "Price = Intrinsic + Extrinsic(σ,T)"},
    {"id": "qf-srs-15", "unit_id": "qf4-options-bs", "topic": "Delta, Gamma & Vega Intuition", "difficulty": "medium", "card_type": "Greeks", "front": "Match the 3 core Option Greeks (Delta Δ, Gamma Γ, Vega ν) to what changes.", "back": "Delta Δ = ∂V/∂S (price move sensitivity); Gamma Γ = ∂²V/∂S² (Delta acceleration/convexity); Vega ν = ∂V/∂σ (volatility sensitivity).", "hint": "Slope, Curvature, Vol sensitivity", "formula_or_smiles": "Δ=∂V/∂S | Γ=∂Δ/∂S | ν=∂V/∂σ"},
    {"id": "qf-srs-16", "unit_id": "qf4-options-bs", "topic": "Theta Decay vs Long Gamma", "difficulty": "hard", "card_type": "Trading", "front": "Why must option buyers generally pay daily negative Theta decay in exchange for positive Gamma?", "back": "No free lunch: Black–Scholes PDE forces ½σ²S²Γ + rSΔ + Θ = rV — owning convex Gamma requires paying time-bleed Theta unless realized volatility exceeds implied!", "hint": "Gamma & Theta sit on opposite sides of BS PDE", "formula_or_smiles": "Realized σ > Implied σ beats Θ"},
    {"id": "qf-srs-17", "unit_id": "qf5-portfolio-risk", "topic": "2-Asset Portfolio Variance", "difficulty": "medium", "card_type": "Formula", "front": "Write exact variance σ_p² of weights (w_A, w_B) across two assets with correlation ρ.", "back": "σ_p² = w_A²σ_A² + w_B²σ_B² + 2 w_A w_B ρ σ_A σ_B — lower ρ bends risk leftward cleanly!", "hint": "Include cross covariance 2 w1 w2 ρ σ1 σ2", "formula_or_smiles": "σp² = w₁²σ₁² + w₂²σ₂² + 2w₁w₂ρσ₁σ₂"},
    {"id": "qf-srs-18", "unit_id": "qf5-portfolio-risk", "topic": "Sharpe Ratio Formula", "difficulty": "easy", "card_type": "Formula", "front": "Define the Sharpe Ratio measuring excess return per unit of total volatility.", "back": "Sharpe = (E[R_p] − R_f) / σ_p — maximized along the Capital Market Line at the Tangency Portfolio.", "hint": "Excess return / standard deviation", "formula_or_smiles": "SR = (Rp − Rf) / σp"},
    {"id": "qf-srs-19", "unit_id": "qf5-portfolio-risk", "topic": "Arithmetic vs Geometric Drag", "difficulty": "medium", "card_type": "Math", "front": "Why does +50% followed by −50% leave you at −25% total wealth rather than 0%?", "back": "Compounding obeys Geometric growth ≈ Arithmetic Mean − ½σ²: volatility imposes an unavoidable quadratic compounding drag!", "hint": "1.5 × 0.5 = 0.75!", "formula_or_smiles": "g ≈ μ − ½ σ²"},
    {"id": "qf-srs-20", "unit_id": "qf5-portfolio-risk", "topic": "Kelly Criterion Growth Optimal Bet", "difficulty": "hard", "card_type": "Sizing", "front": "Why do quant funds routinely bet 'Half-Kelly' rather than Full-Kelly?", "back": "Half-Kelly captures ~75% of maximum log-wealth growth rate while slashing drawdowns & model-estimation ruin risk cleanly!", "hint": "75% growth for 1/4 variance", "formula_or_smiles": "½ Kelly → 75% Growth, ¼ Var"},
    {"id": "qf-srs-21", "unit_id": "qf6-credit-macros", "topic": "Bond Price vs Yield Inverse", "difficulty": "easy", "card_type": "Fixed Income", "front": "Estimate percentage bond price change for a +Δy yield jump given Modified Duration D_mod.", "back": "ΔP / P ≈ −D_mod · Δy + ½ · Convexity · (Δy)² — prices fall sharply when market yields rise.", "hint": "Minus Modified Duration times Δy", "formula_or_smiles": "ΔP/P ≈ −D_mod · Δy"},
    {"id": "qf-srs-22", "unit_id": "qf6-credit-macros", "topic": "Duration vs Convexity Bonus", "difficulty": "medium", "card_type": "Fixed Income", "front": "For fixed-coupon option-free bonds, why does positive Convexity soften losses when rates surge and amplify gains when rates fall?", "back": "Bond price-yield curve bows upward (concave up): tangent linear Duration overestimates downside losses and underestimates rally gains!", "hint": "Curvature helps both ways", "formula_or_smiles": "+½ Convexity (Δy)² >= 0"},
    {"id": "qf-srs-23", "unit_id": "qf6-credit-macros", "topic": "Illiquidity vs Insolvency Spiral", "difficulty": "medium", "card_type": "Credit", "front": "How can a solvent bank holding ultra-safe long Treasuries collapse overnight (2023 SVB pattern)?", "back": "Duration mismatch: rate hikes triggered unrealized mark-to-market losses on long bonds; rapid uninsured deposit runs forced fire-sales locking losses in permanently!", "hint": "Short demand deposits vs unhedged long duration", "formula_or_smiles": "Short Funding + Long Duration = Run"},
    {"id": "qf-srs-24", "unit_id": "qf6-credit-macros", "topic": "No-Arbitrage / Law of One Price", "difficulty": "easy", "card_type": "Principle", "front": "State the single unifying principle underlying DCF, Forward Contracts & Black–Scholes PDE alike.", "back": "The Law of One Price (Zero Arbitrage): two portfolios producing identical future cash flows across all states MUST cost identical dollars today!", "hint": "Identical state payoffs = identical price", "formula_or_smiles": "Identical Payoffs ⇒ Same Price"},
]

QUANTFIN_FORMULAS: list[dict[str, str]] = [
    {"name": "Unlevered Free Cash Flow", "value": "EBIT(1−t) + D&A − CapEx − ΔNWC", "meaning": "True distributable pre-interest enterprise cash flow powering DCF models."},
    {"name": "Gordon Growth Terminal Value", "value": "FCF₅(1+g) / (WACC − g)", "meaning": "Captures perpetual steady-state value; hypersensitive to WACC spreads."},
    {"name": "Put–Call Parity", "value": "C − P = S − K e^(−rT)", "meaning": "Enforces zero-arbitrage bounds linking European Calls, Puts, Stock & Bonds."},
    {"name": "Geometric Compounding Drag", "value": "g ≈ μ − ½ σ²", "meaning": "Explains why large drawdowns & over-levered Kelly bets destroy long-run wealth."},
    {"name": "Bond Modified Duration", "value": "ΔP/P ≈ −D_mod · Δy", "meaning": "Linear sensitivity mapping interest-rate shifts directly to bond portfolio returns."},
]

QUANTFIN_PARADOXES: list[dict[str, str]] = [
    {"title": "Profitable Companies Going Bankrupt on Cash", "paradox": "A startup celebrates surging +60% GAAP Net Income every quarter right up until missing payroll permanently!", "resolution": "Working capital drains (uncollected receivables/inventory) plus heavy CapEx consume physical cash faster than accrual earnings record it."},
    {"title": "High Volatility Helps Calls AND Puts Simultaneously", "paradox": "How can greater chaos raise the price of BOTH upside bullish Calls and downside bearish Puts simultaneously?", "resolution": "Options truncate losses cleanly at $0 while leaving gains uncapped—positive dispersion benefits buyers on whichever side explodes."},
    {"title": "Diversification Lowers Risk Without Lowering Expected Return", "paradox": "Mixing two 20%-volatility stocks shouldn't average out below 20%—yet 50/50 uncorrelated weights yield 14.1%!", "resolution": "Variances add cleanly through covariance cross-terms; opposing daily zigzags cancel out while arithmetic mean returns stay weighted intact."},
    {"title": "Safe AAA Long Treasuries Bankrupting a Bank", "paradox": "Zero credit default happened on US Treasury notes—yet rate hikes forced insolvency!", "resolution": "10–30yr Duration mismatch against instant-withdrawal uninsured deposits turns temporary yield rises into realized fire-sale losses during runs."},
]

QUANTFIN_PIONEERS: list[dict[str, str]] = [
    {"id": "pacioli", "name": "Luca Pacioli", "era": "1447–1517", "tradition": "Double-Entry Bookkeeping", "core_idea": "Published Venetian Assets = Liabilities + Equity ledger balancing in 1494, powering scalable merchant credit worldwide."},
    {"id": "graham", "name": "Benjamin Graham", "era": "1894–1976", "tradition": "Intrinsic Value & Margin of Safety", "core_idea": "Treated shares as partial claims on discounted enterprise cash flows, insulating buyers via wide Margins of Safety."},
    {"id": "markowitz", "name": "Harry Markowitz", "era": "1927–2023", "tradition": "Modern Portfolio Theory", "core_idea": "Proved risk must be measured by portfolio covariance rather than isolated asset volatility, birthing the Efficient Frontier."},
    {"id": "modigliani_miller", "name": "Modigliani & Miller", "era": "1958", "tradition": "Corporate Finance Theory", "core_idea": "Used pure no-arbitrage proof to show financing mix doesn't create value absent taxes/bankruptcy frictions."},
    {"id": "black_scholes", "name": "Black, Scholes & Merton", "era": "1973", "tradition": "Continuous-Time Derivatives", "core_idea": "Replicating option payoffs dynamically via risk-neutral delta hedging transformed derivatives & financial engineering."},
]

QUANTFIN_GLOSSARY: list[dict[str, str]] = [
    {"term": "Unlevered FCF", "category": "Accounting", "intuition": "Cash generated by operations after taxes and CapEx reinvestment, prior to debt interest or buybacks."},
    {"term": "WACC", "category": "Corporate Finance", "intuition": "Blended after-tax hurdle rate weighting Equity CAPM cost and Debt yield."},
    {"term": "Put–Call Parity", "category": "Derivatives", "intuition": "Arbitrage identity forcing C − P = S − K e^(−rT) across identical strikes and maturities."},
    {"term": "Sharpe Ratio", "category": "Portfolio Risk", "intuition": "Excess portfolio return above the risk-free rate divided by standard deviation."},
    {"term": "Modified Duration", "category": "Fixed Income", "intuition": "First-order percentage price drop on a bond when market interest rates tick up 1%."},
    {"term": "Kelly Criterion", "category": "Quantitative Sizing", "intuition": "Unique leverage fraction maximizing long-run logarithmic compounded wealth without ruin."},
]

QUANTFIN_LIBRARY: list[dict[str, str]] = [
    {"title": "Investment Valuation", "author": "Aswath Damodaran", "category": "DCF & Corporate Finance", "why": "Comprehensive transparent mechanics linking 3 financial statements to WACC and Terminal Value."},
    {"title": "Options, Futures, and Other Derivatives", "author": "John C. Hull", "category": "Derivatives & Greeks", "why": "Gold-standard intuition behind Black–Scholes PDE, Put–Call Parity & hedging Greeks."},
    {"title": "The Intelligent Investor / Margin of Safety", "author": "Benjamin Graham / Seth Klarman", "category": "Value & Risk Discipline", "why": "Timeless mindset separating intrinsic business cash flows from Mr. Market volatility."},
    {"title": "Fortune's Formula", "author": "William Poundstone", "category": "Kelly & Portfolio Math", "why": "Bridges Shannon information entropy straight to Ed Thorp's quant portfolios & variance drag."},
]


def get_full_quantfin_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "quantfin",
        "title": "Quantitative Finance & Accounting Mechanics",
        "subtitle": "3-Statement DCF Valuation, Black–Scholes Greeks & Markowitz Efficient Frontier",
        "units": QUANTFIN_UNITS,
        "labs": QUANTFIN_LABS,
        "quiz_questions": QUANTFIN_QUIZ_QUESTIONS,
        "rubric_challenges": QUANTFIN_RUBRIC_CHALLENGES,
        "srs_cards": QUANTFIN_SRS_CARDS,
        "glossary": QUANTFIN_GLOSSARY,
        "formulas": QUANTFIN_FORMULAS,
        "paradoxes": QUANTFIN_PARADOXES,
        "pioneers": QUANTFIN_PIONEERS,
        "library": QUANTFIN_LIBRARY,
    }
