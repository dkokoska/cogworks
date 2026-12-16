"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SM-2 cards for Financial Literacy & Equity Analysis."""

from __future__ import annotations

from typing import Any

FINLIT_UNITS: list[dict[str, Any]] = [
    {
        "id": "fl1-wealth",
        "code": "Unit 1",
        "title": "Personal Finance, Tax Wrappers & Compounding Fee Drag",
        "subtitle": "Real Inflation-Adjusted Returns, Expense Ratio Erosion, Roth/401k Wrappers & Wash-Sale Discipline",
        "duration_min": 18,
        "accent": "#22c55e",
        "description": "See why a 1.0% annual fee steals >20% of 30-year compounded terminal wealth, compare nominal vs inflation-adjusted returns, and manage capital-gains tax brackets cleanly.",
        "key_concepts": ["Real vs Nominal Return", "Expense Ratio Drag", "Tax-Advantaged Wrappers", "Long-Term Capital Gains", "Wash-Sale 30-Day Rule"],
    },
    {
        "id": "fl2-multiples",
        "code": "Unit 2",
        "title": "Valuation Multiples, ROIC Quality & Value Trap Radar",
        "subtitle": "P/E, Forward P/E, PEG, EV/EBITDA, P/FCF & Separating Cheap Compounders from Melting Ice Cubes",
        "duration_min": 22,
        "accent": "#10b981",
        "description": "Compare equity vs enterprise multiples, verify whether Return on Invested Capital clears ~10% Cost of Capital, and spot Value Traps with collapsing margins.",
        "key_concepts": ["Forward P/E vs PEG", "EV/EBITDA vs P/FCF", "ROIC > WACC Moat", "Margin Quality", "Value Trap Detection"],
    },
    {
        "id": "fl3-factors",
        "code": "Unit 3",
        "title": "Multi-Factor Equity Scoring & Macro Market Regimes",
        "subtitle": "Value, Quality, Momentum & Low-Volatility Factors Plus Fed Rate & Yield-Curve Rotation",
        "duration_min": 20,
        "accent": "#34d399",
        "description": "Combine uncorrelated Value, Quality, Balance-Sheet & Momentum scores cleanly—and understand why rising Treasury yields rotate sectors from high-duration growth toward cash-rich value.",
        "key_concepts": ["Multi-Factor Composite", "Momentum + Quality Pairing", "Fed Discount Pressure", "Credit Spreads & VIX", "Sector Rotation"],
    },
    {
        "id": "fl4-technicals",
        "code": "Unit 4",
        "title": "Price Action, S/R Zones, Volume & Capitulation Setups",
        "subtitle": "Reading OHLCV Candles, Support/Resistance Memory, Moving Averages & Dead-Cat Traps",
        "duration_min": 22,
        "accent": "#38bdf8",
        "description": "Distinguish high-volume accumulation breakouts and washed-out capitulation bottoms from weak low-volume dead-cat bounces below declining 200-day moving averages.",
        "key_concepts": ["OHLCV Tape", "Support & Resistance Flip", "200-DMA Trend Filter", "RSI & Volume Confirmation", "Dead-Cat Bounce Risk"],
    },
    {
        "id": "fl5-filings",
        "code": "Unit 5",
        "title": "SEC Filings, Form 4 Insider Clusters & SBC Dilution",
        "subtitle": "Separating Open-Market Executive Skin-in-the-Game From 10b5-1 Sales & Share Dilution",
        "duration_min": 20,
        "accent": "#f59e0b",
        "description": "Inspect 10-K/10-Q cash vs debt traps, recognize true bullish SEC Form 4 multi-insider open-market cluster buys, ignore scheduled 10b5-1 noise, and audit Stock-Based Compensation.",
        "key_concepts": ["SEC 10-K / 10-Q Audit", "Form 4 Cluster Buys", "10b5-1 Scheduled Plans", "Buybacks vs SBC Dilution", "Earnings Guidance Beats"],
    },
    {
        "id": "fl6-sizing",
        "code": "Unit 6",
        "title": "Position Sizing, Multi-Tranche Scaling & Trade Expectancy",
        "subtitle": "Drawdown Asymmetry (-50% Needs +100%), Stop-Based Sizing & Closed-Trade Expectancy",
        "duration_min": 24,
        "accent": "#ec4899",
        "description": "Size every entry strictly from account risk % divided by stop-loss distance, scale across staged tranches cleanly, and track long-run Expectancy R = Win%·AvgWin − Loss%·AvgLoss.",
        "key_concepts": ["Drawdown Asymmetry", "Risk-% Position Sizing", "Multi-Tranche Scaling", "Expectancy (R-Multiple)", "Closed-Trade Journal"],
    },
]

FINLIT_LABS: list[dict[str, Any]] = [
    {
        "id": "fllab-1-screener",
        "title": "Lab 1: Multi-Factor Equity Screener & Value Trap Radar",
        "unit_id": "fl2-multiples",
        "goal": "Contrast a durable 28% ROIC compounder against a 6.5× P/E shrinking Value Trap.",
        "steps": [
            {"id": "fl1-s1", "title": "Inspect Value Trap Warning", "instruction": "Select the Value Trap preset (P/E 6.5×, Rev Growth −9%, ROIC 4.5%, Debt 4.8×).", "intuition": "Low P/E without ROIC or cash flow signals structural decline, not a bargain.", "takeaway": "Always cross-check multiples with ROIC, FCF Margin & Leverage.", "action": {"tab": "screener-lab", "preset": "value_trap"}},
            {"id": "fl1-s2", "title": "Score a Quality Compounder", "instruction": "Switch to Quality Compounder (ROIC 28%, FCF Margin 26%, Debt 0.6×).", "intuition": "High ROIC reinvested above WACC compounds intrinsic value exponentially.", "takeaway": "Composite Value + Quality + Balance-Sheet scoring avoids single-metric traps.", "action": {"tab": "screener-lab", "preset": "quality_compounder"}},
        ],
    },
    {
        "id": "fllab-2-technicals",
        "title": "Lab 2: Technical S/R Tape & SEC Form 4 Filings",
        "unit_id": "fl4-technicals",
        "goal": "Distinguish Accumulation Breakouts from Dead-Cat Traps and audit Form 4 buys vs 10b5-1 sales.",
        "steps": [
            {"id": "fl2-s1", "title": "Confirm Breakout With 1.8× Volume", "instruction": "Open Technicals & Filings Lab under Breakout Accumulation with 3 Form 4 cluster buys.", "intuition": "Breakouts above resistance backed by institutional volume and insider cash buys carry asymmetric follow-through.", "takeaway": "Price + Volume + Filings alignment outperforms isolated indicators.", "action": {"tab": "technicals-lab", "regime": "breakout_accumulation"}},
        ],
    },
    {
        "id": "fllab-3-sizing",
        "title": "Lab 3: Position Sizing, Tranches & 30-Yr Fee Drag",
        "unit_id": "fl6-sizing",
        "goal": "Protect capital from -50% drawdown math using 1% risk sizing, multi-tranche scaling & 0.05% low-fee compounding.",
        "steps": [
            {"id": "fl3-s1", "title": "Compare 3-Tranche Sizing & Fee Drag", "instruction": "Open Sizing & Wealth Lab to inspect 1% stop-based sizing and toggle to 30-Yr Compounding.", "intuition": "Fixed dollar risk caps worst-case losses while low expense ratios save hundreds of thousands over decades.", "takeaway": "Play offense on entries only after sizing downside strictly.", "action": {"tab": "sizing-lab", "mode": "sizing"}},
        ],
    },
    {
        "id": "fllab-4-synthesis",
        "title": "Lab 4: Financial Literacy & Analysis Mastery Drills",
        "unit_id": "fl5-filings",
        "goal": "Verify Units 1–6 concepts across diagnostics and open-ended rubric synthesis.",
        "steps": [
            {"id": "fl4-s1", "title": "Complete Financial Analysis Drills", "instruction": "Pass Units 1–6 quiz & rubric scenarios in Proving Grounds.", "intuition": "Combining valuation quality, tape confirmation, clean filings & risk sizing builds durable investing discipline.", "takeaway": "Process repeatability beats isolated stock tips every time.", "action": {"tab": "drills", "unitId": "fl1-wealth"}},
        ],
    },
]

FINLIT_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "fl-q01", "unit_id": "fl1-wealth", "question": "Investor A pays a 0.04% index fee and Investor B pays a 1.04% active fee on identical 8.5% gross returns over 30 years. Roughly how much terminal wealth does B lose purely to fees?", "options": ["Strictly 1% at the end", "Over ~24% of final portfolio value due to compounded drag on lost returns", "Zero if markets rise", "Only 1.04% of Year 1 contributions"], "correct_index": 1, "explanation": "Annual percentage fees compound out of the exponential base every single year, slicing ~24% off 30-year ending wealth."},
    {"id": "fl-q02", "unit_id": "fl1-wealth", "question": "If you sell a losing stock at a tax loss and repurchase the exact same ticker 14 days later in a taxable account, what happens under the IRS Wash-Sale Rule?", "options": ["Tax loss doubles", "The current tax deduction is disallowed and folded into the replacement shares' cost basis", "Capital gains rate drops to 0%", "Broker deletes the shares"], "correct_index": 1, "explanation": "Rebuying substantially identical shares within 30 days before or after defers the loss into your adjusted basis."},
    {"id": "fl-q03", "unit_id": "fl2-multiples", "question": "Why does a company trading at just 6× P/E with 4% ROIC and −10% revenue growth often turn into a Value Trap?", "options": ["Low P/E always doubles next quarter", "When ROIC sits below the cost of capital and revenue shrinks, eroding intrinsic value compresses the 'E' denominator faster than price falls", "High Debt boosts P/E", "Value Traps pay huge dividends safely forever"], "correct_index": 1, "explanation": "Multiples mean nothing without underlying business quality; shrinking earnings turn 'cheap' 6× into 20× effortlessly."},
    {"id": "fl-q04", "unit_id": "fl2-multiples", "question": "Why do analysts use EV/EBITDA or EV/FCF rather than plain Market-Cap P/E when comparing two companies with vastly different debt loads?", "options": ["P/E includes cash automatically", "Enterprise Value counts Net Debt + Equity together, preventing heavy debt leverage from artificially depressing price multiples", "EBITDA ignores taxes permanently", "Market Cap is illegal for banks"], "correct_index": 1, "explanation": "EV/EBITDA puts debt-free and heavily levered firms on an apples-to-apples capital-structure footing."},
    {"id": "fl-q05", "unit_id": "fl3-factors", "question": "Why do Quality and Momentum often pair better together in a multi-factor equity screen than pure Deep Value alone?", "options": ["Quality buys expensive hype blindly", "Momentum avoids catching falling Value Traps too early while Quality ensures profitable balance sheets back the trend", "Factors eliminate all bear markets", "Momentum lowers dividend yield intentionally"], "correct_index": 1, "explanation": "Pairing Quality + Value + Momentum helps filter out structurally broken cheap stocks and fragile unprofitable rallies."},
    {"id": "fl-q06", "unit_id": "fl3-factors", "question": "When inflation spikes and the Federal Reserve hikes 10-year real yields sharply higher, which stocks typically compress hardest on valuation?", "options": ["Short-duration cash utilities with 7% FCF yield", "Long-duration speculative growth firms whose cash flows sit 10+ years out", "Money market treasury funds", "Debt-free gold miners"], "correct_index": 1, "explanation": "Higher discount rates disproportionately reduce the present value of distant terminal cash flows."},
    {"id": "fl-q07", "unit_id": "fl4-technicals", "question": "A stock breaks above 6-month horizontal resistance on 2.3× average daily volume and holds above its rising 200-DMA. What does high volume signify?", "options": ["Retail error", "Institutional participation & supply absorption validating the breakout rather than a thin illiquid spike", "Guaranteed dividend cut", "Wash sale trigger"], "correct_index": 1, "explanation": "Volume confirms genuine capital commitment absorbing overhead sellers at key structural levels."},
    {"id": "fl-q08", "unit_id": "fl4-technicals", "question": "After an earnings plunge, a stock bounces +12% over 3 days on shrinking volume straight into its declining 50-DMA & old breakdown support. This classic trap is:", "options": ["Confirmed accumulation breakout", "A Dead-Cat Bounce into overhead trapped supply", "Bullish golden cross", "Capitulation short squeeze forever"], "correct_index": 1, "explanation": "Old support flips into overhead resistance where underwater bagholders sell rallies cleanly on weak volume."},
    {"id": "fl-q09", "unit_id": "fl5-filings", "question": "You open SEC EDGAR Form 4 filings: Ticker X shows a CEO's pre-scheduled 10b5-1 sale of 5% of vested options, whereas Ticker Y shows the CEO, CFO & 2 Directors buying $1.5M on the open market with personal cash. Which carries real informational edge?", "options": ["Ticker X's scheduled sale means bankruptcy tomorrow", "Ticker Y's multi-insider open-market cash Cluster Buy signals high-conviction inside undervaluation", "Both carry identical negative meaning", "10b5-1 buys happen automatically without consent"], "correct_index": 1, "explanation": "Executives sell shares routinely for taxes, tuition, or 10b5-1 diversification—they spend personal cash buying open-market shares for one reason!"},
    {"id": "fl-q10", "unit_id": "fl5-filings", "question": "Company Z boasts '$200M share buybacks' cleanly in press releases, yet diluted share count rose +3% because Stock-Based Compensation (SBC) totaled $320M. What actually happened to shareholders?", "options": ["Free cash flow doubled automatically", "Buybacks merely masked partial dilution—per-share ownership STILL shrank by net $120M dilution!", "EPS grew automatically", "SBC creates zero real cost to owners"], "correct_index": 1, "explanation": "Real economic buybacks reduce diluted share count; paying employees $320M in equity is a real transfer from existing owners."},
    {"id": "fl-q11", "unit_id": "fl6-sizing", "question": "If a concentrated speculative bet falls −50% from peak value, what exact percentage gain does your capital need just to get back to breakeven?", "options": ["+50%", "+75%", "+100% (doubling remaining capital!)", "+150%"], "correct_index": 2, "explanation": "Dropping from $100 to $50 requires earning +$50 on a $50 base = +100%. Drawdown asymmetry makes risk sizing vital."},
    {"id": "fl-q12", "unit_id": "fl6-sizing", "question": "With a $100,000 portfolio, strict 1% max loss ($1,000) per trade, entry $50, and technical stop-loss $45 ($5 risk/share), what is the disciplined maximum position size?", "options": ["$50,000 (1,000 shares)", "200 shares ($10,000 position = 10% weight, risking strictly $1,000 if stopped)", "20 shares ($1,000 position)", "100 shares"], "correct_index": 1, "explanation": "Position Size = Risk Dollars ($1,000) / Stop Risk per Share ($5) = 200 shares ($10,000 notional)."},
]

FINLIT_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "fl-r1", "unit_id": "fl2-multiples", "topic": "Value Trap Diagnosis", "prompt": "Why can two stocks BOTH trade at 9× Forward P/E yet one turns out to be a great value buy while the other loses 60%?", "rubric_criteria": ["Compare ROIC vs Cost of Capital", "Check Revenue/Margin trend & FCF conversion", "Audit Debt/EBITDA & capital allocation"], "model_answer": "A cheap 9× P/E stock with 20% ROIC, net cash, and steady free cash flow merely suffers temporary cycle pessimism; a 9× P/E stock with 4% ROIC, shrinking sales, negative FCF, and 4.5× Debt/EBITDA is eroding intrinsic value faster than the low multiple implies."},
    {"id": "fl-r2", "unit_id": "fl5-filings", "topic": "Form 4 & SBC Reality Check", "prompt": "Explain why investors treat scheduled 10b5-1 insider sales lightly while tracking open-market Cluster Buys and SBC dilution closely.", "rubric_criteria": ["Distinguish automated 10b5-1 diversification/tax sales from discretionary open-market buys", "Note multi-insider cluster conviction", "Track net diluted share count rather than gross buybacks"], "model_answer": "Insiders sell shares under pre-scheduled 10b5-1 plans for tax withholding, estate planning, or diversification; discretionary open-market cash buys by multiple executives occur only when insiders judge risk/reward favorable. Meanwhile, buybacks offset by massive SBC fail to shrink diluted share count."},
    {"id": "fl-r3", "unit_id": "fl6-sizing", "topic": "Stop-Based Sizing & Staged Tranches", "prompt": "Describe how 1% risk-budget sizing plus 3-tranche scaling protects both capital survival and behavioral discipline during earnings volatility.", "rubric_criteria": ["Formula: Risk $ / Stop distance per share", "Prevent -50% drawdown math trap", "Reserve Tranches 2–3 for confirmation or lower support"], "model_answer": "Dividing $ Risk (e.g. 1% of account) by ($ Entry − $ Stop) locks worst-case loss cleanly before clicking buy, while deploying in 3 staged tranches prevents committing full size right into a noisy gap and allows adding after support holds."},
    {"id": "fl-r4", "unit_id": "fl1-wealth", "topic": "Fee Drag & Tax-Aware Compounding", "prompt": "Explain the triple drag of high advisory/fund fees, short-term turnover taxes, and inflation on 30-year retirement compounding.", "rubric_criteria": ["Exponential fee compounding gap", "Long-term vs short-term capital gains", "Nominal vs real purchasing power"], "model_answer": "Every 1% of recurring expense ratio and unnecessary short-term tax realization reduces the net compounding exponent c_net = r − fee − tax − inflation every year, shrinking real purchasing power substantially over 30 years."},
]

FINLIT_SRS_CARDS: list[dict[str, Any]] = [
    {"id": "fl-srs-01", "unit_id": "fl1-wealth", "topic": "Real vs. Nominal Return", "difficulty": "easy", "card_type": "Wealth", "front": "If your portfolio earns +8% nominal return during +3% inflation, what is your true purchasing-power Real Return?", "back": "Approximately `8% − 3% = +5%` (exact Fisher equation: `(1.08 / 1.03) − 1 = +4.85%`).", "hint": "Subtract inflation from nominal growth", "formula_or_smiles": "1 + r_real = (1 + r_nom) / (1 + i)"},
    {"id": "fl-srs-02", "unit_id": "fl1-wealth", "topic": "Compounded Fee Drag", "difficulty": "easy", "card_type": "Wealth", "front": "Why does a 1.0% annual fee reduce 30-year ending wealth by ~24% rather than just 1%?", "back": "Fees drain money OUT of your compounding base every single year—stealing not only the fee dollars, but 30 years of future growth on those dollars!", "hint": "Compound exponent drops 8.5% → 7.5% × 30y", "formula_or_smiles": "(1.075/1.085)^30 ≈ 0.757 (−24%)"},
    {"id": "fl-srs-03", "unit_id": "fl1-wealth", "topic": "Tax-Advantaged Wrappers", "difficulty": "easy", "card_type": "Tax", "front": "Contrast Traditional 401(k)/IRA vs. Roth IRA compounding cleanly.", "back": "Traditional gives pre-tax deduction NOW and taxes ordinary withdrawals later; Roth pays tax NOW cleanly and compounds tax-FREE forever (optimal when current marginal tax rate ≤ retirement rate).", "hint": "Pay tax on seed (Roth) vs harvest (Trad)", "formula_or_smiles": "Roth: Post-Tax Seed → Tax-Free Harvest"},
    {"id": "fl-srs-04", "unit_id": "fl1-wealth", "topic": "IRS 30-Day Wash-Sale Rule", "difficulty": "medium", "card_type": "Tax", "front": "When does selling at a loss for tax-loss harvesting trigger a Wash Sale?", "back": "When you buy a 'substantially identical' security within 30 days BEFORE or AFTER the loss sale—deferring the loss into replacement cost basis.", "hint": "61-day window (±30 days around sale)", "formula_or_smiles": "Window: [Sale − 30d, Sale + 30d]"},
    {"id": "fl-srs-05", "unit_id": "fl2-multiples", "topic": "PEG Ratio Valuation Anchor", "difficulty": "easy", "card_type": "Multiples", "front": "How is the PEG Ratio defined and why does it refine raw P/E comparison across growth rates?", "back": "`PEG = P/E ÷ Annual Earnings Growth %`. Paying 30× P/E for durable 30% growth (`PEG = 1.0`) is often cheaper than 15× P/E for 5% growth (`PEG = 3.0`)!", "hint": "Price-to-Earnings ÷ Growth %", "formula_or_smiles": "PEG = (P/E) / EPS_Growth_%"},
    {"id": "fl-srs-06", "unit_id": "fl2-multiples", "topic": "ROIC vs. WACC Moat Test", "difficulty": "medium", "card_type": "Quality", "front": "When does rapid corporate revenue growth actually DESTROY shareholder intrinsic value?", "back": "Whenever Return on Invested Capital (`ROIC`) sits BELOW Cost of Capital (`WACC`)—each new dollar reinvested earns less than investors require!", "hint": "Moat requires ROIC > WACC", "formula_or_smiles": "Value Creation ⇔ ROIC > WACC"},
    {"id": "fl-srs-07", "unit_id": "fl2-multiples", "topic": "EV/EBITDA Capital Neutrality", "difficulty": "medium", "card_type": "Multiples", "front": "Why is Enterprise Value (`EV = Market Cap + Debt − Cash`) paired with EBITDA/UFCF rather than Net Income?", "back": "Because EBITDA & Unlevered FCF belong to BOTH debt and equity holders pre-interest, making EV/EBITDA invariant to leverage distortions cleanly!", "hint": "Match numerator claimants to denominator claimants", "formula_or_smiles": "EV = Equity + Debt − Cash"},
    {"id": "fl-srs-08", "unit_id": "fl2-multiples", "topic": "Anatomy of a Value Trap", "difficulty": "easy", "card_type": "Screening", "front": "Name 3 classic hallmarks separating a toxic Value Trap from a legitimate Deep Value bargain.", "back": "1) Shrinking top-line sales & eroding margins, 2) Weak/negative FCF & ROIC < 8%, 3) Heavy Debt/EBITDA > 3.5× risking dilution or restructuring!", "hint": "Shrinking sales + low ROIC + high debt", "formula_or_smiles": "Value Trap = Low P/E + Decay + Leverage"},
    {"id": "fl-srs-09", "unit_id": "fl3-factors", "topic": "Value + Quality + Momentum Triad", "difficulty": "medium", "card_type": "Factors", "front": "Why do quantitative factor screens combine Value, Quality, and Price Momentum simultaneously?", "back": "Value alone catches falling knives; Momentum alone chases bubbly hype; Quality + Value + Momentum buys durable cash flows at fair prices ALREADY attracting accumulation!", "hint": "Each factor hedges the other's blindspot", "formula_or_smiles": "Score = wV·Value + wQ·Quality + wM·Momentum"},
    {"id": "fl-srs-10", "unit_id": "fl3-factors", "topic": "Long-Duration Equity Rate Sensitivity", "difficulty": "medium", "card_type": "Macro", "front": "Why do zero-profit high-multiple tech stocks plunge harder than profitable value staples when 10Y Treasury yields surge?", "back": "When cash flows sit far in Years 8–20, higher discount rates shrink distant present values steeply (`duration risk`), contracting headline multiples cleanly.", "hint": "Distant cash flows = high rate duration", "formula_or_smiles": "ΔP/P ≈ −Duration × Δr"},
    {"id": "fl-srs-11", "unit_id": "fl3-factors", "topic": "Operating Leverage Whip", "difficulty": "medium", "card_type": "Quality", "front": "What happens to a software or airline business with 80% fixed costs when revenue grows vs dips ±10%?", "back": "High Operating Leverage magnifies EBIT swings violently both ways—making downturns brutal when debt sits atop fixed-cost operations!", "hint": "Fixed costs amplify both upside & downside", "formula_or_smiles": "DOL = %ΔEBIT / %ΔSales"},
    {"id": "fl-srs-12", "unit_id": "fl3-factors", "topic": "Credit Spreads & VIX Regime Radar", "difficulty": "easy", "card_type": "Macro", "front": "What does widening High-Yield Credit Spread (HY OAS) tell equity analysts even before S&P 500 earnings fall?", "back": "Bond desks are demanding steep extra yield for default risk—signaling tighter corporate refinancing liquidity ahead!", "hint": "Credit markets often smell stress before equities", "formula_or_smiles": "Spread = HY_Yield − Treasury_Yield"},
    {"id": "fl-srs-13", "unit_id": "fl4-technicals", "topic": "Support-Turned-Resistance Polarity", "difficulty": "easy", "card_type": "Technicals", "front": "Why does an old broken Price Support zone routinely act as stubborn Resistance on later bounces?", "back": "Investors who bought near old support and got trapped underwater eagerly sell at breakeven when price returns—creating overhead supply!", "hint": "Trapped bagholder breakeven memory", "formula_or_smiles": "Broken Floor → Overhead Supply Ceiling"},
    {"id": "fl-srs-14", "unit_id": "fl4-technicals", "topic": "Volume Confirmation Rule", "difficulty": "easy", "card_type": "Technicals", "front": "Why do seasoned tape readers distrust a price breakout occurring on 0.6× below-average volume?", "back": "Low-volume drift lacks institutional accumulation and frequently reverses sharply (`fakeout`) once overhead liquidity sells.", "hint": "Institutions leave volume footprints (>1.5×)", "formula_or_smiles": "Valid Breakout ⇒ Price Break + Vol > 1.5× Avg"},
    {"id": "fl-srs-15", "unit_id": "fl4-technicals", "topic": "200-Day Moving Average Regime Filter", "difficulty": "easy", "card_type": "Technicals", "front": "How do trend and multi-factor terminals use the 200-Day Moving Average (`200-DMA`) cleanly?", "back": "As a long-term trend regime divider: rallies below a declining 200-DMA carry higher failure/dead-cat risk than pullbacks above a rising 200-DMA.", "hint": "Paul Tudor Jones: nothing good happens below 200-DMA", "formula_or_smiles": "Regime: Price vs 200-DMA + Slope"},
    {"id": "fl-srs-16", "unit_id": "fl4-technicals", "topic": "Bullish RSI Divergence vs Overbought", "difficulty": "medium", "card_type": "Technicals", "front": "Price makes a lower low while 14-day RSI prints a HIGHER low—what does this momentum divergence warn?", "back": "Downside selling momentum is exhausting itself cleanly before price turns—setting up potential capitulation reversal!", "hint": "Momentum turns before price lows", "formula_or_smiles": "Lower Price Low + Higher RSI Low = Exhaustion"},
    {"id": "fl-srs-17", "unit_id": "fl5-filings", "topic": "SEC Form 4 Open-Market Cluster Buys", "difficulty": "easy", "card_type": "Filings", "front": "Why do analysts rank multi-executive open-market Form 4 BUYS far higher than routine Form 4 executive sales?", "back": "Insiders sell constantly for taxes, mortgages, or 10b5-1 plans; spending personal after-tax cash alongside peers signals shared insider valuation conviction!", "hint": "Many reasons to sell; ONE reason to buy with cash", "formula_or_smiles": "Cluster Cash Buys > Scheduled 10b5-1 Sales"},
    {"id": "fl-srs-18", "unit_id": "fl5-filings", "topic": "10b5-1 Scheduled Trading Plans", "difficulty": "easy", "card_type": "Filings", "front": "When you spot a Form 4 executive sale flagged `'Pursuant to a Rule 10b5-1 trading plan'`, what does that mean?", "back": "The sale schedule was locked months earlier during an open window for automatic diversification/liquidity—usually non-informational noise!", "hint": "Pre-committed autopilot sale", "formula_or_smiles": "Rule 10b5-1 = Pre-Scheduled Non-Discretionary"},
    {"id": "fl-srs-19", "unit_id": "fl5-filings", "topic": "SBC & Net Share Shrink", "difficulty": "medium", "card_type": "Filings", "front": "How do you check whether management's announced '$500M share repurchase' actually increased your ownership slice?", "back": "Compare Diluted Share Count year-over-year in the 10-K/10-Q! If Stock-Based Compensation exceeds buybacks, diluted shares STILL grow!", "hint": "Check Diluted Shares YoY, not press-release headlines", "formula_or_smiles": "Net Yield = (Buybacks − SBC) / Market Cap"},
    {"id": "fl-srs-20", "unit_id": "fl5-filings", "topic": "10-K Footnote Cash-vs-Debt Audit", "difficulty": "medium", "card_type": "Filings", "front": "Beyond headline Earnings, which two items in a 10-Q/10-K immediately warn of liquidity crunch risk?", "back": "1) Near-term Debt Maturity Walls + Floating-Rate Interest Coverage < 3×; 2) Receivables/Inventory growing much faster than Revenue!", "hint": "Near-term debt maturities + working-capital bloat", "formula_or_smiles": "Interest Coverage = EBIT / Interest ≥ 3×"},
    {"id": "fl-srs-21", "unit_id": "fl6-sizing", "topic": "Drawdown Recovery Asymmetry", "difficulty": "easy", "card_type": "Risk", "front": "State the mathematical formula for the percentage gain required to recover from a `−d%` portfolio drawdown.", "back": "`Required Gain = d / (1 − d)`. A −20% drop needs +25%; −50% needs +100%; −80% needs a brutal +400% just to reach breakeven!", "hint": "Loss ÷ Remaining Base", "formula_or_smiles": "Gain_req = Loss / (1 − Loss)"},
    {"id": "fl-srs-22", "unit_id": "fl6-sizing", "topic": "Risk-Based Position Sizing Formula", "difficulty": "easy", "card_type": "Risk", "front": "Given Account Equity `A`, Max Risk `r%`, Entry `E`, and Stop `S`, calculate exact Shares to buy cleanly.", "back": "`Shares = (A · r) / (E − S)`. Tightening stops allows larger position weights while capping dollar portfolio drawdown identically!", "hint": "Dollar Risk Budget ÷ Per-Share Stop Distance", "formula_or_smiles": "Shares = (Account × Risk%) / (Entry − Stop)"},
    {"id": "fl-srs-23", "unit_id": "fl6-sizing", "topic": "Multi-Tranche Scaling Logic", "difficulty": "medium", "card_type": "Execution", "front": "Why do disciplined equity pads split entries across 2–4 staged tranches rather than firing 100% all at once?", "back": "Starter tranches eliminate FOMO paralysis while reserving secondary dry powder for breakout confirmation or planned deeper support levels without exceeding total risk budget!", "hint": "Starter pilot + confirmation / support adds", "formula_or_smiles": "Σ(Tranche_i × Risk_i) ≤ Total Risk Budget"},
    {"id": "fl-srs-24", "unit_id": "fl6-sizing", "topic": "Closed-Trade Expectancy (R)", "difficulty": "medium", "card_type": "Performance", "front": "A trader wins only 40% of trades (`Loss Rate = 60%`) yet earns +$3,000 when right vs −$1,000 when wrong (`3R`). Is this strategy profitable?", "back": "YES! `Expectancy = (0.40 × 3R) − (0.60 × 1R) = +0.60R` per trade! Win rate alone means nothing without Reward-to-Risk ratio.", "hint": "Win%·AvgWin − Loss%·AvgLoss", "formula_or_smiles": "E[R] = p·R_win − (1−p)·1"},
]

FINLIT_RATIOS: list[dict[str, str]] = [
    {"name": "PEG Ratio", "value": "(Price / EPS) / Growth%", "meaning": "Adjusts P/E valuation cleanly for expected multi-year earnings compounding speed."},
    {"name": "ROIC (Return on Invested Capital)", "value": "NOPAT / (Debt + Equity − Cash)", "meaning": "Core moat yardstick; durable value creation requires ROIC > ~10% Cost of Capital."},
    {"name": "Drawdown Recovery Asymmetry", "value": "Recovery% = Loss% / (1 − Loss%)", "meaning": "Proves why avoiding −50% drawdowns (+100% needed) beats chasing extreme beta."},
    {"name": "Position Sizing Formula", "value": "Shares = (Account × Risk%) / (Entry − Stop)", "meaning": "Locks worst-case portfolio hit cleanly before any entry order executes."},
    {"name": "Trade Expectancy (R-Multiple)", "value": "E[R] = Win% × AvgWin_R − Loss% × 1R", "meaning": "Proves a 40% win-rate system with 3:1 winners beats a 70% win-rate with giant tail losses."},
]

FINLIT_PARADOXES: list[dict[str, str]] = [
    {"title": "The Cheap-P/E Value Trap", "paradox": "Why do stocks trading at 6× P/E frequently underperform stocks at 25× P/E over 5 years?", "resolution": "Shrinking revenue & ROIC below WACC destroy book capital while debt turns low P/E into solvency dilution."},
    {"title": "Loss-vs-Gain Compounding Asymmetry", "paradox": "Winning +50% followed by losing −50% leaves you down −25%, NOT flat at 0%!", "resolution": "Multiplicative geometric growth punishes deep variance (`1.5 × 0.5 = 0.75`); capping left-tail drawdowns preserves geometric CAGR."},
    {"title": "10b5-1 Insider Sell Alarm", "paradox": "Investors panic when a CEO sells $5M of stock—yet share price climbs +30% over the next year.", "resolution": "Automated 10b5-1 plans pay tax withholdings & diversify concentrated net worth; open-market Cluster Buys hold far higher signal."},
    {"title": "The 1% Active Fee Erosion Illusion", "paradox": "Paying 1.0% vs 0.04% sounds tiny each quarter yet forfeits ~24% of 30-year ending wealth.", "resolution": "Exponential interest compounds out of remaining balance annually, magnifying even small fee drags across decades."},
]

FINLIT_PIONEERS: list[dict[str, str]] = [
    {"id": "graham", "name": "Benjamin Graham", "era": "1894–1976", "tradition": "Value Investing & Margin of Safety", "core_idea": "Framed stocks as fractional business ownership evaluated against Mr. Market's mood swings with strict balance-sheet margin of safety."},
    {"id": "bogle", "name": "John C. Bogle", "era": "1929–2019", "tradition": "Index & Fee-Drag Arithmetic", "core_idea": "Proved Cost Matters Hypothesis: market returns minus aggregate fees dictate investors keep exponentially more via ultra-low-cost indexing."},
    {"id": "lynch", "name": "Peter Lynch", "era": "1944–present", "tradition": "GARP & PEG Screening", "core_idea": "Popularized Growth-At-a-Reasonable-Price (PEG ≤ 1), tenbagger fundamentals, and everyday channel research."},
    {"id": "greenblatt", "name": "Joel Greenblatt", "era": "1957–present", "tradition": "Magic Formula (Earnings Yield + ROIC)", "core_idea": "Combined cheap valuation (EBIT/EV) with high Return on Capital cleanly into systematic multi-factor screening."},
    {"id": "marks", "name": "Howard Marks", "era": "1946–present", "tradition": "Second-Level Thinking & Cycles", "core_idea": "Demonstrated risk equals permanent loss probability across credit/sentiment cycles rather than textbook volatility alone."},
]

FINLIT_GLOSSARY: list[dict[str, str]] = [
    {"term": "ROIC", "category": "Quality", "explanation": "Return on Invested Capital (`NOPAT / Invested Capital`); beats WACC only when a true economic moat exists."},
    {"term": "Value Trap", "category": "Valuation", "explanation": "Deceptively low P/E multiple backed by shrinking earnings, weak FCF, low ROIC, or crushing debt."},
    {"term": "Form 4 Cluster Buy", "category": "Filings", "explanation": "Multiple corporate executives/directors simultaneously buying shares on the open market with personal cash."},
    {"term": "Rule 10b5-1 Plan", "category": "Filings", "explanation": "Pre-scheduled automated insider trading plan designed to pay taxes/diversify cleanly without MNPI signals."},
    {"term": "Stock-Based Comp (SBC)", "category": "Accounting", "explanation": "Equity paid to staff that dilutes existing shareholders unless offset by even larger real share buybacks."},
    {"term": "R-Multiple & Expectancy", "category": "Risk Sizing", "explanation": "Expressing trade profit/loss in multiples of initial risked stop budget (`E[R] = Win%·AvgW − Loss%`)."},
]

FINLIT_LIBRARY: list[dict[str, str]] = [
    {"title": "The Intelligent Investor", "author": "Benjamin Graham", "category": "Foundations", "why": "Cornerstone treatise on Mr. Market temperament and Margin of Safety."},
    {"title": "The Little Book That Beats the Market", "author": "Joel Greenblatt", "category": "Multi-Factor", "why": "Crystal-clear fusion of Earnings Yield + Return on Invested Capital."},
    {"title": "The Little Book of Common Sense Investing", "author": "John C. Bogle", "category": "Wealth & Fees", "why": "Arithmetic proof of why fee drag and turnover decide net compounding."},
    {"title": "The Most Important Thing", "author": "Howard Marks", "category": "Risk & Cycles", "why": "Sharp guide to second-level thinking, credit cycles & drawdown avoidance."},
]


def get_full_finlit_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "finlit",
        "title": "Financial Literacy, Markets & Equity Analysis",
        "subtitle": "Personal Wealth, Valuation Multiples, Multi-Factor Screens, OHLCV Tape, SEC Filings & Risk Sizing",
        "units": FINLIT_UNITS,
        "labs": FINLIT_LABS,
        "quiz_questions": FINLIT_QUIZ_QUESTIONS,
        "rubric_challenges": FINLIT_RUBRIC_CHALLENGES,
        "srs_cards": FINLIT_SRS_CARDS,
        "glossary": FINLIT_GLOSSARY,
        "ratios": FINLIT_RATIOS,
        "paradoxes": FINLIT_PARADOXES,
        "pioneers": FINLIT_PIONEERS,
        "library": FINLIT_LIBRARY,
    }
