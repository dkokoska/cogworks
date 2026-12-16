"""Curriculum, 18-step labs, 12 quizzes, 6 rubrics, atlas, glossary, and 24 SRS cards for Economics & Game Theory."""

from __future__ import annotations

from typing import Any

ECONOMICS_UNITS: list[dict[str, Any]] = [
    {
        "id": "econ1-scarcity",
        "code": "Unit 1",
        "title": "Tradeoffs, Opportunity Cost & Marginal Thinking",
        "subtitle": "Why Nothing Free Is Truly Free—And Sunk Costs Shouldn't Trap You",
        "description": "Measure every choice by the next-best alternative sacrificed cleanly, thinking strictly at the next marginal hour or dollar.",
        "accent": "#eab308",
        "key_concepts": ["Opportunity Cost", "Sunk Cost Fallacy", "Marginal Benefit vs Cost", "Comparative Advantage"],
        "duration_min": 20,
    },
    {
        "id": "econ2-markets",
        "code": "Unit 2",
        "title": "Supply, Demand, Shocks & Price Signals",
        "subtitle": "How Decentralized Prices Coordinate Resources Better Than Guessing",
        "description": "Shift demand & supply curves visually and watch price ceilings spark shortages while market prices balance scarcity.",
        "accent": "#22c55e",
        "key_concepts": ["Equilibrium Clearing", "Demand vs Quantity Moved", "Price Ceiling Shortage", "Elasticity"],
        "duration_min": 22,
    },
    {
        "id": "econ3-incentives",
        "code": "Unit 3",
        "title": "Incentives, Externalities & Unintended Consequences",
        "subtitle": "Why Good Intentions Backfire When Rules Ignore People's Incentives",
        "description": "Diagnose Goodhart's Law, Cobra Effects, Moral Hazard, and how externalities explain pollution pricing vs free commons.",
        "accent": "#f97316",
        "key_concepts": ["Negative Externalities", "Goodhart's Law", "Tragedy of the Commons", "Moral Hazard"],
        "duration_min": 22,
    },
    {
        "id": "econ4-gametheory",
        "code": "Unit 4",
        "title": "Nash Equilibria & Prisoner's Dilemma Cooperation",
        "subtitle": "When Individually Rational Moves Produce Collectively Worse Traps",
        "description": "Run repeated game tournaments pitting Always Defect vs Tit-for-Tat vs Grudger—discovering how iteration unlocks cooperation.",
        "accent": "#8b5cf6",
        "key_concepts": ["Dominant Strategy", "Nash Equilibrium", "Shadow of the Future", "Tit-for-Tat Strategy"],
        "duration_min": 24,
    },
    {
        "id": "econ5-compounding",
        "code": "Unit 5",
        "title": "Time Value of Money, Rule of 72 & Real Yield",
        "subtitle": "Compounding Wealth, Discounting Futures & Outpacing Inflation",
        "description": "Separate flashy nominal returns from true inflation-adjusted purchasing power using Rule-of-72 doubling intuition.",
        "accent": "#06b6d4",
        "key_concepts": ["Compound Growth", "Inflation Purchasing Power", "Rule of 72", "Risk vs Diversification"],
        "duration_min": 22,
    },
    {
        "id": "econ6-macro",
        "code": "Unit 6",
        "title": "Productivity, Money Supply & Macro Feedback Loops",
        "subtitle": "Why Inflation Chases Too Few Goods, Central Bank Rates & Recessions",
        "description": "Trace how aggregate supply, central bank interest levers, and real technological productivity govern living standards.",
        "accent": "#3b82f6",
        "key_concepts": ["Real Productivity Growth", "Interest Rate Braking", "Supply Shock vs Demand Boom", "Debt Cycles"],
        "duration_min": 24,
    },
]

ECONOMICS_LABS: list[dict[str, Any]] = [
    {
        "id": "econ-lab-1",
        "unit_id": "econ1-scarcity",
        "title": "Lab 1: Opportunity Cost & Sunk Cost Decisions",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Separate unrecoverable sunk past cash from forward-looking marginal tradeoffs.",
        "steps": [
            {"id": "econ-l1-s1", "title": "Read Codex Ch. 1", "instruction": "Study why opportunity cost measures your best forgone path.", "intuition": "Even a 'free' 2-hour movie ticket still costs the 2 hours you couldn't spend sleeping, working, or studying.", "takeaway": "Ignore sunk costs; optimize forward marginal gain.", "action": {"tab": "codex", "codexUnitId": "econ1-scarcity"}},
            {"id": "econ-l1-s2", "title": "Check Micro Rules Atlas", "instruction": "Review Micro & Strategy summary tables in Atlas.", "intuition": "Comparative advantage means even if one person is faster at BOTH tasks, specializing by lowest opportunity cost still creates surplus.", "takeaway": "Specialization beats self-sufficiency.", "action": {"tab": "atlas", "atlasSection": "micro"}},
            {"id": "econ-l1-s3", "title": "Drill Marginal Logic", "instruction": "Complete Unit 1 questions in Proving Grounds.", "intuition": "Only future avoidable costs belong inside next-step choices.", "takeaway": "Always ask: 'Compared to what else?'", "action": {"tab": "drills", "unitId": "econ1-scarcity"}},
        ],
    },
    {
        "id": "econ-lab-2",
        "unit_id": "econ2-markets",
        "title": "Lab 2: Shifting Supply/Demand & Price Ceilings",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Shift demand & supply curves and measure exact shortage created by a binding price cap.",
        "steps": [
            {"id": "econ-l2-s1", "title": "Read Ch. 2 Price Signals", "instruction": "Distinguish curve shifts from movements along a curve.", "intuition": "Higher prices don't mean 'less demand curve'—people slide along the same curve buying fewer units!", "takeaway": "Prices carry distributed scarcity signals fast.", "action": {"tab": "codex", "codexUnitId": "econ2-markets"}},
            {"id": "econ-l2-s2", "title": "Trigger Binding Shortage", "instruction": "Activate Price Ceiling below Equilibrium inside Supply/Demand Lab.", "intuition": "Capping prices below market clearing causes Quantity Demanded to soar past Quantity Supplied.", "takeaway": "Price ceilings produce persistent queues and shortages.", "action": {"tab": "market-lab"}},
            {"id": "econ-l2-s3", "title": "Answer Market Shocks", "instruction": "Lock Unit 2 questions cleanly.", "intuition": "Rising input costs shift Supply left (higher price, lower volume).", "takeaway": "Always shift the specific affected side first.", "action": {"tab": "drills", "unitId": "econ2-markets"}},
        ],
    },
    {
        "id": "econ-lab-3",
        "unit_id": "econ3-incentives",
        "title": "Lab 3: Goodhart's Law & Externalities",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Diagnose when poorly designed targets get gamed cleanly instead of helping outcomes.",
        "steps": [
            {"id": "econ-l3-s1", "title": "Read Ch. 3 Incentives", "instruction": "Explore Cobra Effects, Commons & Externalities.", "intuition": "Paying bounties per dead cobra incentivized locals to breed cobras indoors for cash!", "takeaway": "When a metric becomes a target, it ceases to be a good metric.", "action": {"tab": "codex", "codexUnitId": "econ3-incentives"}},
            {"id": "econ-l3-s2", "title": "Spot Commons Collapse", "instruction": "Inspect Strategy Atlas notes on Commons & Externalities.", "intuition": "Unpriced shared pastures incentivize over-grazing because gains stay private while depletion spreads across everyone.", "takeaway": "Pricing negative spillovers aligns private & social costs.", "action": {"tab": "atlas", "atlasSection": "strategy"}},
            {"id": "econ-l3-s3", "title": "Drill Incentive Traps", "instruction": "Test Unit 3 questions in Proving Grounds.", "intuition": "Look for hidden third-party costs outside the buyer-seller contract.", "takeaway": "Measure outcomes, not easy proxy counts.", "action": {"tab": "drills", "unitId": "econ3-incentives"}},
        ],
    },
    {
        "id": "econ-lab-4",
        "unit_id": "econ4-gametheory",
        "title": "Lab 4: Prisoner's Dilemma & Tit-for-Tat Arena",
        "difficulty": "Stretch",
        "duration_min": 18,
        "goal": "Simulate one-shot defection vs repeated Tit-for-Tat mutual cooperation across 20 rounds.",
        "steps": [
            {"id": "econ-l4-s1", "title": "Read Ch. 4 Game Theory", "instruction": "Study Nash Equilibrium vs Pareto Best Outcome.", "intuition": "Defect-Defect locks both suspects into jail even though mutual silence beats it—because neither can gain alone by switching.", "takeaway": "Nash Equilibrium != Best Possible Collective Outcome.", "action": {"tab": "codex", "codexUnitId": "econ4-gametheory"}},
            {"id": "econ-l4-s2", "title": "Run Iterated Matchups", "instruction": "Pit Tit-for-Tat vs Always Defect and Tit-for-Tat vs Tit-for-Tat.", "intuition": "In single-shot plays Defection dominates; over 20 repeated plays cooperative reciprocation wins total score!", "takeaway": "Shadow of the future transforms betrayal math.", "action": {"tab": "gametheory-lab"}},
            {"id": "econ-l4-s3", "title": "Test Strategy Drills", "instruction": "Complete Unit 4 Game Theory quizzes.", "intuition": "Nice, retaliatory, forgiving, and clear rules define classic Tit-for-Tat.", "takeaway": "Design clear repeat incentives everywhere.", "action": {"tab": "drills", "unitId": "econ4-gametheory"}},
        ],
    },
    {
        "id": "econ-lab-5",
        "unit_id": "econ5-compounding",
        "title": "Lab 5: Real Yield vs Inflation Purchasing Power",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Compare nominal account totals against real inflation-eroded value across 30 years.",
        "steps": [
            {"id": "econ-l5-s1", "title": "Read Ch. 5 Real Yield", "instruction": "Understand why `Real ≈ Nominal − Inflation` governs wealth.", "intuition": "A 2% bank yield under 5% inflation loses 3% real groceries every single year silently!", "takeaway": "Think always in real inflation-adjusted dollars.", "action": {"tab": "codex", "codexUnitId": "econ5-compounding"}},
            {"id": "econ-l5-s2", "title": "Sweep Compound Curves", "instruction": "Raise Years and test Inflation spikes inside Compound Lab.", "intuition": "Use `72 / real_rate` to estimate real purchasing-power doubling time in your head cleanly.", "takeaway": "Time + real rate beat brief late sprints.", "action": {"tab": "compound-lab"}},
            {"id": "econ-l5-s3", "title": "Lock Compounding Quiz", "instruction": "Verify Rule-of-72 math cleanly in drills.", "intuition": "7% real compounding turns $1 into ~$7.60 purchasing power in 30 years.", "takeaway": "Start small early instead of chasing late leverage.", "action": {"tab": "drills", "unitId": "econ5-compounding"}},
        ],
    },
    {
        "id": "econ-lab-6",
        "unit_id": "econ6-macro",
        "title": "Lab 6: Inflation, Productivity & Interest Levers",
        "difficulty": "Stretch",
        "duration_min": 18,
        "goal": "Trace how raising policy interest rates cools overheating demand and protects price stability.",
        "steps": [
            {"id": "econ-l6-s1", "title": "Read Ch. 6 Macro Loops", "instruction": "Connect money volume, productivity, and central bank rates.", "intuition": "Printing money without raising real factory output pushes prices up cleanly without adding groceries.", "takeaway": "Real productivity—never printed paper—drives long-run wealth.", "action": {"tab": "codex", "codexUnitId": "econ6-macro"}},
            {"id": "econ-l6-s2", "title": "Simulate Demand vs Inflation", "instruction": "Test Demand Boom + Inflation Drag inside Market & Compound Labs.", "intuition": "Raising rates increases borrowing opportunity cost, slowing speculative spending.", "takeaway": "Monetary policy trades near-term cooling for inflation control.", "action": {"tab": "compound-lab"}},
            {"id": "econ-l6-s3", "title": "Finish Macro Assessment", "instruction": "Answer Unit 6 quizzes cleanly.", "intuition": "Distinguish supply-chain price spikes from excessive money-demand booms.", "takeaway": "Diagnose supply vs demand roots before prescribing fixes.", "action": {"tab": "drills", "unitId": "econ6-macro"}},
        ],
    },
]

ECONOMICS_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "econ-q1", "unit_id": "econ1-scarcity", "question": "You bought a non-refundable $80 concert ticket, then wake up with a bad flu. In rational economic thinking, how should that spent $80 factor into going tonight?", "options": ["It shouldn't (`sunk cost`) — compare only tonight's comfort vs recovery value cleanly!", "Go suffer so the $80 isn't wasted", "Count half ($40) as benefit", "Double spending with snacks"], "correct_index": 0, "explanation": "Spent $80 stays gone regardless of choice; rational marginal thinking maximizes future outcome from now onward."},
    {"id": "econ-q2", "unit_id": "econ1-scarcity", "question": "A brilliant surgeon also types faster than anyone in town. Why should she STILL hire an assistant to handle typing?", "options": ["Comparative advantage—her opportunity cost per hour typing is lost surgery hours worth far more!", "Typing speed declines with medical licenses", "Tax laws ban multitasking", "Absolute speed doesn't apply in offices"], "correct_index": 0, "explanation": "Comparative advantage assigns tasks by lowest forgone opportunity cost, growing total output for both people cleanly!"},
    {"id": "econ-q3", "unit_id": "econ2-markets", "question": "When city council enforces a strict rent ceiling **below** the market-clearing equilibrium price, what reliably follows?", "options": ["Persistent housing **shortage** (`Quantity Demanded > Quantity Supplied`) plus waitlists & deferred upkeep", "Landlords build luxury towers faster", "Surplus empty apartments pile up", "Market price shifts above cap automatically"], "correct_index": 0, "explanation": "Low artificial price invites more demand while discouraging new apartment construction, creating a permanent shortage gap."},
    {"id": "econ-q4", "unit_id": "econ2-markets", "question": "Cold frost destroys half the orange harvest. How do curves shift and what happens to equilibrium orange juice price & volume?", "options": ["Supply shifts LEFT -> equilibrium price rises, quantity drops cleanly", "Demand shifts RIGHT", "Supply shifts RIGHT -> price falls", "Equilibrium stays frozen"], "correct_index": 0, "explanation": "Supply contraction pushes the curve leftward/upward, raising price to ration scarce fruit cleanly."},
    {"id": "econ-q5", "unit_id": "econ3-incentives", "question": "A bug-bounty metric pays programmers per fixed bug ticket. Soon developers write buggy code secretly just to fix it later. This illustrates:", "options": ["Goodhart's Law / Cobra Effect ('when a metric becomes a target, it gets gamed!')", "Law of Diminishing Returns", "Ricardian Equivalence", "Perfect Market Competition"], "correct_index": 0, "explanation": "Paying raw ticket counts incentivizes generating tickets rather than healthy software."},
    {"id": "econ-q6", "unit_id": "econ3-incentives", "question": "Why does an unowned ocean fishery suffer rapid overfishing even when every captain knows stocks will crash cleanly?", "options": ["Tragedy of the Commons: taking 1 more fish earns 100% private gain while depletion pain splits across everyone!", "Oceans lack supply curves", "Boats run without fuel costs", "Opportunity cost equals infinity"], "correct_index": 0, "explanation": "Misaligned private gain vs shared public cost overuses unpriced common pools unless quotas or rights internalize cost."},
    {"id": "econ-q7", "unit_id": "econ4-gametheory", "question": "In a single one-shot Prisoner's Dilemma, why do BOTH rational players end up Defecting even though mutual Cooperation gives both more?", "options": ["Defection dominates regardless of opponent's move—locking into an inferior **Nash Equilibrium**", "Cooperation violates math bounds", "Payoffs aren't symmetric", "Tit-for-Tat bans first moves"], "correct_index": 0, "explanation": "Since switching unilaterally from Mutual Cooperation yields higher personal gain, one-shot self-interest traps both players."},
    {"id": "econ-q8", "unit_id": "econ4-gametheory", "question": "Across Robert Axelrod's repeated Prisoner's Dilemma tournaments, which simple rule consistently outperformed backstabbers?", "options": ["**Tit-for-Tat** (start nice, mirror partner's prior move cleanly—retaliate once then forgive!)", "Always Defect blindly", "Random coin flip", "Grudger forever without forgiveness"], "correct_index": 0, "explanation": "Repeated play turns reputation and proportional reciprocity into long-run cooperative winners cleanly."},
    {"id": "econ-q9", "unit_id": "econ5-compounding", "question": "Using the **Rule of 72**, roughly how many years does a `6%` real annual return take to double purchasing power cleanly?", "options": ["`72 / 6 = 12 years`!", "`6 years`", "`36 years`", "`24 years`"], "correct_index": 0, "explanation": "`72 ÷ r(%)` closely approximates `ln(2)/ln(1+r)` across realistic compound growth rates."},
    {"id": "econ-q10", "unit_id": "econ5-compounding", "question": "Your savings account pays `4%` interest while inflation runs `6%`. What happens to your real purchasing power after a year?", "options": ["Shrinks roughly `~2%` (`real return negative!`) — bank balances rise numerically while buying fewer goods", "Grows `+10%`", "Doubles in 18 years", "Stays exact parity"], "correct_index": 0, "explanation": "Always subtract inflation (`Nominal ~ Real + Inflation`) to measure true command over goods cleanly."},
    {"id": "econ-q11", "unit_id": "econ6-macro", "question": "Ultimately, what single factor sustainably raises an entire country's average real standard of living over 50 years?", "options": ["**Productivity per worker** (tools, energy, science, software & organization generating more value per hour)", "Printing larger currency bills", "Price freezes on every shelf", "Halving interest rates below zero forever"], "correct_index": 0, "explanation": "Money only claims goods; long-run prosperity expands strictly when societies produce more real output per hour worked."},
    {"id": "econ-q12", "unit_id": "econ6-macro", "question": "When central banks raise benchmark interest rates aggressively during high inflation, what primary mechanism cools prices?", "options": ["Borrowing turns costlier and saving turns attractive, cooling excess demand so money chases goods less aggressively", "Factories immediately print cheaper inputs", "Taxes jump 100%", "Currency disappears cleanly"], "correct_index": 0, "explanation": "Higher rates increase the opportunity cost of spending today vs holding cash/bonds, easing demand pressure."},
]

ECONOMICS_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "econ-rub-1", "unit_id": "econ1-scarcity", "topic": "Opportunity Cost & Sunk Cost Discipline", "prompt": "A software company already spent $400k building an unused feature nobody wants. Should they spend another $200k finishing it so the $400k isn't 'wasted'? Explain clearly.", "rubric_criteria": ["Label $400k strictly an unrecoverable Sunk Cost", "Compare marginal `$200k` remaining spend against best alternative project (Opportunity Cost)", "Recommend stopping if expected return `< next-best $200k` project"], "model_answer": "No—the $400k is an unrecoverable sunk cost whether you ship or delete today. Only ask whether spending the next $200k creates more marginal value than investing that same $200k engineering time elsewhere."},
    {"id": "econ-rub-2", "unit_id": "econ2-markets", "topic": "Price Signals & Shortage Mechanics", "prompt": "After a hurricane knocks out ice & generator trucks, why do economists caution that strict anti-price-gouging caps often leave stores empty faster than market prices?", "rubric_criteria": ["Articulate buyer hoarding incentive when prices lock artificially low", "Explain high local prices incentivize out-of-state truckers to rush emergency supply in quickly", "Acknowledge fairness tradeoffs cleanly (e.g. vouchers/aid rather than blind caps)"], "model_answer": "Locking ice at pre-storm prices removes incentives to conserve (`first buyer grabs 10 bags`) AND kills profit motivation for out-of-state suppliers to haul extra generators across flooded roads—turning scarce supply into bare shelves."},
    {"id": "econ-rub-3", "unit_id": "econ3-incentives", "topic": "Externalities & Internalizing Spillovers", "prompt": "Why does a factory dumping free smoke into town air overproduce relative to true social optimum, and how do Pigouvian taxes fix incentives cleanly?", "rubric_criteria": ["Distinguish private production cost from external health/cleanup harm borne by bystanders", "Show factory stops only where private benefit = social cost once pollution is priced", "Contrast banning vs pricing flexibility cleanly"], "model_answer": "Without pollution fees, the factory sees cheap private costs while neighbors pay health bills (`negative externality`). Pricing emissions cleanly forces managers to weigh real social damage, adopting scrubbers naturally whenever abatement beats tax."},
    {"id": "econ-rub-4", "unit_id": "econ4-gametheory", "topic": "Escaping Prisoner's Dilemma Loops", "prompt": "Explain cleanly why two rival gas stations across an intersection slash profits in one-time price wars yet maintain stable margins when competing daily for years.", "rubric_criteria": ["Define one-shot Dominant Defection (`underbid -> Nash Equilibrium`) cleanly", "Show repeated interaction introduces retaliation threat (`Shadow of the Future`)", "Reference Tit-for-Tat conditional restraint cleanly"], "model_answer": "If interaction happened once, undercutting wins today's customers immediately. Competing daily lets rivals match price cuts within minutes (`Tit-for-Tat`), turning tomorrow's lost margin larger than today's temporary windfall."},
    {"id": "econ-rub-5", "unit_id": "econ5-compounding", "topic": "Rule of 72 & Silent Inflation Erosion", "prompt": "Compare investing $10k at `7%` nominal return when inflation is `2%` vs `6%` over 30 years.", "rubric_criteria": ["Compute real rate difference (`~5%` vs `~1%` real yield)", "Apply Rule of 72 (`14.4 yrs` vs `72 yrs` real doubling!)", "Conclude huge real purchasing power divergence despite identical `7%` nominal headlines"], "model_answer": "Both portfolios look identical on nominal paper statements (`7%`), yet under 2% inflation real wealth doubles roughly every ~14 years (`4×+` over 30 yrs), whereas under 6% inflation real purchasing power barely budges (`~1%` real rate doubles in 72 yrs)!"},
    {"id": "econ-rub-6", "unit_id": "econ6-macro", "topic": "Productivity vs Monetary Stimulus", "prompt": "Explain simply why doubling every citizen's checking account overnight wouldn't make society twice as wealthy.", "rubric_criteria": ["Contrast money paper claims against real supply of housing, food & energy", "Trace excess demand chasing unchanged goods straight into price inflation", "Anchor true long-run wealth cleanly on real output productivity"], "model_answer": "Dollars are claims on goods, not goods themselves. Doubling cash without adding factories, farms, or homes makes everyone bid twice as high for identical groceries—raising prices rather than real prosperity."},
]

ECONOMICS_ATLAS: dict[str, Any] = {
    "micro": [
        {"concept": "Opportunity Cost Rule", "spec": "Value = Gain − Best Forgone Alternative", "intuition": "Includes invisible time & capital tied up even in cash-free choices; ignores past sunk costs cleanly."},
        {"concept": "Equilibrium Clearing", "spec": "`Qd(P*) = Qs(P*)`", "intuition": "Artificially capping `P < P*` causes shortages; floors `P > P*` cause surplus piles."},
        {"concept": "Rule of 72 Real Growth", "spec": "`Years to Double ≈ 72 / Real Rate %`", "intuition": "Real wealth depends on `(Nominal − Inflation)`, never headline nominal percentage alone!"},
    ],
    "strategy": [
        {"concept": "Nash Equilibrium", "spec": "Zero unilateral incentive to deviate", "intuition": "Stable doesn't mean optimal! Both players defecting beats neither in one-shot Prisoner's Dilemmas."},
        {"concept": "Tit-for-Tat Reciprocity", "spec": "Nice -> Retaliatory -> Forgiving -> Clear", "intuition": "Repeated games unlock sustainable cooperation once defection meets swift finite pushback."},
        {"concept": "Goodhart's Law", "spec": "Target metric -> Gaming distortion", "intuition": "Incentivize raw ticket counts or test prep blindly and systems optimize proxies over truth."},
    ],
    "glossary": [
        {"term": "Opportunity Cost", "category": "Unit 1 · Tradeoffs", "definition": "Value of the single next-best alternative automatically forfeited whenever choosing one path over another."},
        {"term": "Sunk Cost Fallacy", "category": "Unit 1 · Tradeoffs", "definition": "Irrationally throwing good future money/time after unrecoverable past expenses already spent."},
        {"term": "Marginal Analysis", "category": "Unit 1 · Tradeoffs", "definition": "Deciding strictly by comparing extra gain vs. extra cost of the NEXT single incremental unit."},
        {"term": "Comparative Advantage", "category": "Unit 1 · Tradeoffs", "definition": "Ability to produce a good at LOWER opportunity cost than partners—making trade win-win even for top experts."},
        {"term": "Market Equilibrium", "category": "Unit 2 · Markets", "definition": "Price point where buyer quantity demanded exactly matches seller quantity supplied (`0` shortage/surplus)."},
        {"term": "Price Ceiling Shortage", "category": "Unit 2 · Markets", "definition": "Excess demand gap forced whenever government legally caps prices below market-clearing equilibrium."},
        {"term": "Price Elasticity", "category": "Unit 2 · Markets", "definition": "Responsiveness of quantity bought/sold to price jumps (`%ΔQ / %ΔP`)—tiny for insulin, large for soda brands."},
        {"term": "Negative Externality", "category": "Unit 3 · Incentives", "definition": "Unpriced spillover cost imposed onto uninvolved bystanders (smoke, congestion, noise)."},
        {"term": "Goodhart's Law", "category": "Unit 3 · Incentives", "definition": "Adage warning that once a measurement becomes an incentive target, actors game the metric rather than goal."},
        {"term": "Tragedy of the Commons", "category": "Unit 3 · Incentives", "definition": "Depletion of shared unpriced resources when individual extraction gains stay private while ruin is shared."},
        {"term": "Moral Hazard", "category": "Unit 3 · Incentives", "definition": "Taking excessive risk whenever someone else silently absorbs losses (`bailouts / hidden insurance`)."},
        {"term": "Nash Equilibrium", "category": "Unit 4 · Game Theory", "definition": "Strategy profile where no single player improves payoff by changing ONLY their own choice alone."},
        {"term": "Dominant Strategy", "category": "Unit 4 · Game Theory", "definition": "Move guaranteeing higher personal payoff regardless of whichever strategy opponents pick."},
        {"term": "Prisoner's Dilemma", "category": "Unit 4 · Game Theory", "definition": "Canonical game where individual defection incentives trap both parties below mutual cooperation."},
        {"term": "Tit-for-Tat", "category": "Unit 4 · Game Theory", "definition": "Iterated strategy starting cooperative, echoing opponent's previous round, punishing betrayal proportionally cleanly."},
        {"term": "Rule of 72", "category": "Unit 5 · Finance", "definition": "Mental shortcut (`72 / %_rate`) estimating exact years required to double a compounding quantity."},
        {"term": "Real vs. Nominal Return", "category": "Unit 5 · Finance", "definition": "Actual purchasing power change after stripping inflation erosion vs raw printed dollar gain."},
        {"term": "Inflation", "category": "Unit 6 · Macro", "definition": "Broad sustained rise in price levels—or equivalently erosion in each currency unit's purchasing power."},
        {"term": "Productivity", "category": "Unit 6 · Macro", "definition": "Real goods and useful services generated per hour worked—ultimate engine of living standards."},
        {"term": "Monetary Rate Lever", "category": "Unit 6 · Macro", "definition": "Central bank interest benchmark shifting borrowing cost across households and firms cleanly."},
    ],
}

ECONOMICS_SRS_CARDS: list[dict[str, str]] = [
    {"id": "econ-srs-01", "unit_id": "econ1-scarcity", "topic": "Opportunity Cost Defined", "difficulty": "core", "card_type": "definition", "front": "What is the TRUE economic cost of spending Saturday afternoon at a free concert?", "back": "Your **Opportunity Cost**—the value of the single best alternative activity (sleep, wages, family project) given up!", "hint": "Best forgone option.", "formula_or_smiles": "True Cost = Explicit + Forgone"},
    {"id": "econ-srs-02", "unit_id": "econ1-scarcity", "topic": "Sunk Cost Discipline", "difficulty": "core", "card_type": "rule", "front": "Why must rational decisions ignore unrecoverable past money (`sunk costs`) completely?", "back": "Because past spending cannot change regardless of choice—decisions should compare strictly **future marginal benefit vs. marginal cost**!", "hint": "Look forward cleanly.", "formula_or_smiles": "Ignore past unrecoverable spend"},
    {"id": "econ-srs-03", "unit_id": "econ1-scarcity", "topic": "Comparative Advantage Win", "difficulty": "core", "card_type": "concept", "front": "If Alex beats Sam at BOTH coding AND cooking, why do BOTH still gain by trading instead of working solo?", "back": "**Comparative Advantage**: Alex focuses where Alex's *margin over Sam* is widest (lower opportunity cost per dish/module), growing combined total output!", "hint": "Lowest opportunity cost wins.", "formula_or_smiles": "Trade by relative cost"},
    {"id": "econ-srs-04", "unit_id": "econ1-scarcity", "topic": "Marginal Stopping Rule", "difficulty": "core", "card_type": "rule", "front": "When does adding one more worker, study hour, or ad dollar STOP making sense?", "back": "The moment **Marginal Benefit (`MB`) drops below Marginal Cost (`MC`)**!", "hint": "Set MB = MC.", "formula_or_smiles": "Optimum => MB == MC"},
    {"id": "econ-srs-05", "unit_id": "econ2-markets", "topic": "Demand vs Quantity Demanded", "difficulty": "core", "card_type": "distinction", "front": "Does raising coffee prices shift the entire Demand curve, or move buyers along the curve?", "back": "A price jump moves along the SAME curve (**Quantity Demanded** falls); only outside factors (income, tastes, substitutes) shift the whole Demand curve!", "hint": "Price slides; outside shocks shift.", "formula_or_smiles": "Price => Slide | Shock => Shift"},
    {"id": "econ-srs-06", "unit_id": "econ2-markets", "topic": "Binding Price Ceiling Effect", "difficulty": "core", "card_type": "concept", "front": "What happens cleanly whenever law locks price `P_cap` strictly BELOW market equilibrium `P*`?", "back": "Persistent **Shortage** (`Q_demanded > Q_supplied`), waiting queues, quality corners cut & informal side-markets!", "hint": "Ceiling below clears? Shortage!", "formula_or_smiles": "P_cap < P* => Shortage"},
    {"id": "econ-srs-07", "unit_id": "econ2-markets", "topic": "Price as Distributed Information", "difficulty": "core", "card_type": "concept", "front": "How do jumping tin prices alert millions of firms worldwide without a central committee memo?", "back": "Higher price signals rising scarcity cleanly—immediately rewarding conservation by buyers and extra mining/substitutes by sellers!", "hint": "Hayek price signal.", "formula_or_smiles": "Price = Scarcity Signal"},
    {"id": "econ-srs-08", "unit_id": "econ2-markets", "topic": "Inelastic Good Burden", "difficulty": "stretch", "card_type": "concept", "front": "Why do heavy taxes on essential medicine or fuel hit buyers' wallets harder than taxes on restaurant desserts?", "back": "Demand for essentials is **inelastic** (few easy substitutes), letting sellers pass most tax upward onto stubborn buyers cleanly!", "hint": "Low elasticity absorbs tax.", "formula_or_smiles": "Inelastic side pays tax"},
    {"id": "econ-srs-09", "unit_id": "econ3-incentives", "topic": "Goodhart's Law / Cobra Effect", "difficulty": "core", "card_type": "rule", "front": "State Goodhart's Law in one crisp sentence.", "back": "'When a measure becomes a target, it ceases to be a good measure'—because actors optimize the proxy metric rather than true intent cleanly!", "hint": "Bounty on cobras -> cobra farms.", "formula_or_smiles": "Target metric => Gaming"},
    {"id": "econ-srs-10", "unit_id": "econ3-incentives", "topic": "Fixing Negative Externalities", "difficulty": "core", "card_type": "concept", "front": "How does a Pigouvian pollution fee repair broken market prices cleanly?", "back": "It adds bystander harm right onto factory unit cost (`internalizing the externality`) so firms pollute only when clean gains exceed real damage!", "hint": "Price the spillover harm.", "formula_or_smiles": "Social Cost = Priv + Ext"},
    {"id": "econ-srs-11", "unit_id": "econ3-incentives", "topic": "Tragedy of the Commons", "difficulty": "core", "card_type": "concept", "front": "Explain cleanly why unregulated shared aquifers run dry faster than privately metered ones.", "back": "Each user pockets 100% of water pumped today while sharing depletion damage equally—creating a rush to pump before neighbors do!", "hint": "Private gain, shared ruin.", "formula_or_smiles": "Unpriced pool => Overuse"},
    {"id": "econ-srs-12", "unit_id": "econ3-incentives", "topic": "Moral Hazard Trap", "difficulty": "core", "card_type": "definition", "front": "What is **Moral Hazard** in banking, insurance, or engineering teams?", "back": "Taking riskier bets cleanly because someone else pays the downside consequences if things fail!", "hint": "Heads I win, tails you pay.", "formula_or_smiles": "Insulated downside => Riskier bets"},
    {"id": "econ-srs-13", "unit_id": "econ4-gametheory", "topic": "Nash vs Pareto Outcome", "difficulty": "core", "card_type": "distinction", "front": "Why does a Nash Equilibrium NOT guarantee the best collective payoff (`Pareto optimum`)?", "back": "Nash checks only unilateral 1-player moves (`nobody profits leaving alone`); simultaneous collective shifts could rescue BOTH players!", "hint": "Trapped by distrust.", "formula_or_smiles": "Nash != Pareto Optimal"},
    {"id": "econ-srs-14", "unit_id": "econ4-gametheory", "topic": "Shadow of the Future", "difficulty": "core", "card_type": "concept", "front": "What flips Prisoner's Dilemma betrayal cleanly into stable mutual cooperation across real relationships?", "back": "**Repeated interaction** (`Shadow of the Future`): tomorrow's lost trust and retaliation outweigh today's one-time cheating bonus!", "hint": "One-shot vs Repeat.", "formula_or_smiles": "Repeat game enables trust"},
    {"id": "econ-srs-15", "unit_id": "econ4-gametheory", "topic": "Tit-for-Tat Winning Traits", "difficulty": "core", "card_type": "rule", "front": "List the 4 traits making **Tit-for-Tat** crush ruthless strategies across iterated tournaments.", "back": "(1) **Nice** (cooperates first), (2) **Retaliatory** (punishes defection fast), (3) **Forgiving** (returns to C immediately), (4) **Clear**!", "hint": "Start C, mirror last.", "formula_or_smiles": "Nice + Firm + Forgiving"},
    {"id": "econ-srs-16", "unit_id": "econ4-gametheory", "topic": "Credible Commitment Signals", "difficulty": "stretch", "card_type": "concept", "front": "Why do burning boats or escrow deposits change rivals' strategic moves when cheap verbal promises fail?", "back": "Changing your own future payoffs eliminates defection options credibly—making threats/promises believable!", "hint": "Costly signals lock games.", "formula_or_smiles": "Credibility beats cheap talk"},
    {"id": "econ-srs-17", "unit_id": "econ5-compounding", "topic": "Rule of 72 Shortcut", "difficulty": "core", "card_type": "formula", "front": "Estimate doubling years cleanly at `8%` real compounding using the Rule of 72.", "back": "`72 / 8 = 9 years` (and `18 years` for `4×`, `27 years` for `8×`)!", "hint": "Divide 72 by %.", "formula_or_smiles": "t_double ~= 72 / r"},
    {"id": "econ-srs-18", "unit_id": "econ5-compounding", "topic": "Fisher Real Return Equation", "difficulty": "core", "card_type": "formula", "front": "You earn `9%` nominal investment yield while inflation measures `4%`. What is your approximate **real growth**?", "back": "`~5% real` (`(1.09 / 1.04) − 1 ≈ 4.8%`) purchasing power growth per year!", "hint": "Subtract inflation.", "formula_or_smiles": "Real ~= Nominal - Inflation"},
    {"id": "econ-srs-19", "unit_id": "econ5-compounding", "topic": "Early Time Horizon Leverage", "difficulty": "core", "card_type": "concept", "front": "Why can saving small amounts at age 22 cleanly beat saving double per month starting at age 42?", "back": "Exponential compounding bends upward steepest in final decades—losing the first 20 years chops off the biggest multiplier!", "hint": "Exponent power lives in time T.", "formula_or_smiles": "(1+r)^T beats 2x late"},
    {"id": "econ-srs-20", "unit_id": "econ5-compounding", "topic": "Volatility Drag Myth", "difficulty": "stretch", "card_type": "concept", "front": "An asset rises `+50%` one year and drops `−50%` the next (`arithmetic mean = 0%`). Did you break even?", "back": "NO! `1.50 × 0.50 = 0.75` (`−25%` real loss!) — volatility drags compounding downward (`geometric < arithmetic`)!", "hint": "Cross-links Algebra Ch. 1.", "formula_or_smiles": "1.5 * 0.5 = 0.75 (-25%)"},
    {"id": "econ-srs-21", "unit_id": "econ6-macro", "topic": "Engine of Living Standards", "difficulty": "core", "card_type": "concept", "front": "In macroeconomics, what ultimately determines real median wages and living standards over decades?", "back": "**Labor Productivity** (output of real goods/services created per hour via energy, tooling, skill & technology)!", "hint": "Real output per hour.", "formula_or_smiles": "Prosperity ~ Output / Hour"},
    {"id": "econ-srs-22", "unit_id": "econ6-macro", "topic": "Supply Shock vs Demand Boom", "difficulty": "core", "card_type": "distinction", "front": "How do rising prices from a **Supply Shock** (`oil embargo`) look radically different from an overheating **Demand Boom**?", "back": "Demand booms push prices UP *alongside* surging output/hiring; Supply shocks push prices UP *while* output & hiring fall (**stagflation** risk)!", "hint": "Watch GDP volume vs price.", "formula_or_smiles": "Demand: P^ Q^ | Supply: P^ Qv"},
    {"id": "econ-srs-23", "unit_id": "econ6-macro", "topic": "Central Bank Rate Brake", "difficulty": "core", "card_type": "concept", "front": "Why do central banks hike short-term interest rates to fight stubborn demand-driven inflation?", "back": "Higher borrowing rates raise opportunity cost of spending today vs holding safe yields—cooling credit expansion cleanly!", "hint": "Make credit costlier.", "formula_or_smiles": "Higher Rate => Cooler Demand"},
    {"id": "econ-srs-24", "unit_id": "econ6-macro", "topic": "GDP Broken Window Fallacy", "difficulty": "core", "card_type": "concept", "front": "If a storm breaks 1,000 windows and homeowners pay glaziers $500k to fix them, did society become $500k richer?", "back": "NO! Seeing only glazier receipts ignores the invisible **unbuilt shoes/books** that $500k would otherwise have created (`Bastiat's Seen vs. Unseen`)!", "hint": "Destruction isn't growth.", "formula_or_smiles": "Destruction != Wealth"},
]


def get_full_economics_curriculum() -> dict[str, Any]:
    """Return full public Economics & Game Theory curriculum payload."""
    return {
        "factory_id": "economics",
        "title": "Economics & Game Theory",
        "subtitle": "Opportunity Cost, Market Equilibrium, Incentives, Nash Equilibria, Compounding & Macro Feedback",
        "units": ECONOMICS_UNITS,
        "labs": ECONOMICS_LABS,
        "quiz_questions": ECONOMICS_QUIZ_QUESTIONS,
        "rubric_challenges": ECONOMICS_RUBRIC_CHALLENGES,
        "atlas": ECONOMICS_ATLAS,
        "glossary": ECONOMICS_ATLAS["glossary"],
    }
