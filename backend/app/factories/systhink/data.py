"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SM-2 cards for Systems Thinking & Mental Models."""

from __future__ import annotations

from typing import Any

SYSTHINK_UNITS: list[dict[str, Any]] = [
    {
        "id": "st1-stocks",
        "code": "Unit 1",
        "title": "Stocks, Flows & Information Delays",
        "subtitle": "Bathtub Dynamics, Accumulation Inertia, Step Shocks & Bullwhip Oscillations",
        "duration_min": 18,
        "accent": "#14b8a6",
        "description": "See why a system's state (stocks) changes only through inflows minus outflows, and how even rational feedback controllers create violent overshoots and bullwhip oscillations when information or shipping delays sit in the loop.",
        "key_concepts": ["Stock vs Flow", "Accumulation Lag", "Information Delay", "Overshoot & Oscillation", "Bullwhip Effect"],
    },
    {
        "id": "st2-loops",
        "code": "Unit 2",
        "title": "Reinforcing & Balancing Feedback Loops",
        "subtitle": "Polarity (+/−), Even vs. Odd Loop Counting, Exponential Snowballs & Homeostasis",
        "duration_min": 20,
        "accent": "#06b6d4",
        "description": "Distinguish Reinforcing loops (even count of opposite arrows: compounding growth or death spirals) from Balancing loops (odd count: thermostats, hunger, market clearing, immune response).",
        "key_concepts": ["Reinforcing Loop (R)", "Balancing Loop (B)", "Causal Polarity (+/-)", "Thermostat Goal-Seeking", "Loop Dominance Shifts"],
    },
    {
        "id": "st3-archetypes",
        "code": "Unit 3",
        "title": "System Archetypes & Structural Traps",
        "subtitle": "Shifting the Burden, Limits to Growth, Tragedy of the Commons & The Cobra Effect",
        "duration_min": 24,
        "accent": "#f59e0b",
        "description": "Recognize recurring structural stories across engineering, personal habits, business, and policy—where well-meaning interventions worsen the root symptom or exhaust a shared resource.",
        "key_concepts": ["Shifting the Burden", "Limits to Growth", "Tragedy of the Commons", "Cobra Effect", "Fixes That Fail"],
    },
    {
        "id": "st4-leverage",
        "code": "Unit 4",
        "title": "Meadows' 12 Leverage Points",
        "subtitle": "Why Parameter Tweaks Fail While Feedback Rules, Information Flows & System Goals Transform Outcomes",
        "duration_min": 22,
        "accent": "#8b5cf6",
        "description": "Climb Donella Meadows' 12-level hierarchy from #12 (constants and quotas) up through #6 (real-time information transparency), #5 (rules and incentives), #3 (goals), and #1 (transcending paradigms).",
        "key_concepts": ["Parameters (#12)", "Buffers & Delays (#11/#9)", "Information Flows (#6)", "Rules & Incentives (#5)", "System Goals (#3)"],
    },
    {
        "id": "st5-ripples",
        "code": "Unit 5",
        "title": "Second- & Third-Order Consequences",
        "subtitle": "Induced Demand, Goodhart Adaptation, Chesterton's Fence & Designing Safeguards",
        "duration_min": 20,
        "accent": "#f43f5e",
        "description": "Map how people, teams, and markets actively adapt *around* policies across 6, 12, and 36 months—turning intuitive 1st-order wins into surprising 2nd- and 3rd-order equilibria.",
        "key_concepts": ["1st/2nd/3rd-Order Effects", "Chesterton's Fence", "Goodhart's Law", "Campbell's Law", "Policy Guardrails"],
    },
    {
        "id": "st6-models",
        "code": "Unit 6",
        "title": "Weaving the Polymath Mental-Model Lattice",
        "subtitle": "Connecting Systems Loops to Causal DAGs, Cognitive Biases, Incentives & Decision Pre-Mortems",
        "duration_min": 22,
        "accent": "#10b981",
        "description": "Combine systems dynamics with causal logic, Bayes base-rate checks, human working-memory constraints, and Decision Forge pre-mortems so big choices survive real-world friction.",
        "key_concepts": ["Mental-Model Lattice", "Requisite Variety", "Pre-Mortem Synthesis", "System Boundaries", "Adaptive Navigation"],
    },
]

SYSTHINK_LABS: list[dict[str, Any]] = [
    {
        "id": "stlab-1-stocks",
        "title": "Lab 1: Bathtub Delays & the Bullwhip Spike",
        "unit_id": "st1-stocks",
        "goal": "Prove how a tiny perception delay turns a calm feedback loop into violent overshoot.",
        "steps": [
            {"id": "st1-s1", "title": "Inspect Instant Feedback (Delay = 0)", "instruction": "Run Supply Chain Bullwhip with delay_steps=0 and observe smooth post-shock recovery.", "intuition": "When inflow reacts to current inventory without lag, overshoot stays near zero.", "takeaway": "Instant visibility stabilizes balancing loops.", "action": {"tab": "stocks-lab", "preset": "supply_bullwhip"}},
            {"id": "st1-s2", "title": "Inject a 5-Step Reporting Delay", "instruction": "Raise Delay Steps to 5 with Gain 0.55 and compare the Overshoot %.", "intuition": "Managers over-order while seeing stale shortages long after stock has recovered.", "takeaway": "Never crank feedback gain without shortening reporting delay first.", "action": {"tab": "stocks-lab", "preset": "supply_bullwhip"}},
            {"id": "st1-s3", "title": "Test Burnout vs. Recovery Buffer", "instruction": "Switch preset to Sleep Debt & Caffeine Loop to see biological accumulation inertia.", "intuition": "Fatigue is a slow stock; acute stimulants mask the gauge without refilling sleep.", "takeaway": "Stocks only shift at the rate of real inflows.", "action": {"tab": "stocks-lab", "preset": "sleep_burnout"}},
        ],
    },
    {
        "id": "stlab-2-archetypes",
        "title": "Lab 2: Anatomy of Systemic Traps & Custom Loops",
        "unit_id": "st3-archetypes",
        "goal": "Trace Shifting the Burden, Tragedy of the Commons & build your own R/B causal loop.",
        "steps": [
            {"id": "st2-s1", "title": "Trigger Shifting the Burden", "instruction": "Set Short-Term Fix to 0.85 and Root Investment to 0.10 in Archetypes Lab.", "intuition": "Quick patches suppress symptoms quickly while quietly atrophying root capability.", "takeaway": "Ask whether each patch strengthens or weakens the system's underlying capacity.", "action": {"tab": "archetype-lab", "archetype": "shifting_burden"}},
            {"id": "st2-s2", "title": "Crash a Shared Commons", "instruction": "Select Tragedy of the Commons and raise Shared Extractors past sustainable yield.", "intuition": "Each actor captures 100% of marginal gain while the depletion cost is socialized across all.", "takeaway": "Fix commons via privatization, quotas, or mutual coercion—never moral appeals alone.", "action": {"tab": "archetype-lab", "archetype": "tragedy_commons"}},
            {"id": "st2-s3", "title": "Wire a Custom Causal Loop", "instruction": "Open Custom Loop Builder inside Archetypes Lab and test an even vs. odd minus loop.", "intuition": "Loop behavior depends on link polarities around a closed cycle, not wishful intent.", "takeaway": "Even negatives reinforce (R); odd negatives balance (B).", "action": {"tab": "archetype-lab", "mode": "builder"}},
        ],
    },
    {
        "id": "stlab-3-leverage",
        "title": "Lab 3: Climbing Meadows' 12 Leverage Points",
        "unit_id": "st4-leverage",
        "goal": "Contrast brittle #12 parameter quotas against #6 information flows and #3 system goals.",
        "steps": [
            {"id": "st3-s1", "title": "Measure a #12 Parameter Quirk", "instruction": "Inspect Product Team Velocity & On-Call at Level #12 (Constants/KPI Quotas).", "intuition": "Changing a headcount number or sprint point target pushes back immediately through homeostasis.", "takeaway": "Parameters are easiest to tweak and weakest to stick.", "action": {"tab": "leverage-lab", "scenario": "product_team", "level": 12}},
            {"id": "st3-s2", "title": "Unlock #6 Information Flow & #3 Goal", "instruction": "Click Level #6 (Error/Queue Visibility) then Level #3 (Goal Redefinition).", "intuition": "Making live consequences visible to the decision-maker beats top-down nagging.", "takeaway": "Restoring feedback where action occurs is often the highest-ROI practical move.", "action": {"tab": "leverage-lab", "scenario": "product_team", "level": 6}},
            {"id": "st3-s3", "title": "Solve Urban Induced Demand", "instruction": "Switch scenario to Urban Gridlock and compare #12 Road Widening vs #5 Congestion Rules.", "intuition": "Road space shifts mode choice until travel delay climbs right back to tolerance.", "takeaway": "Systems preserve equilibrium unless the governing goal or rule shifts.", "action": {"tab": "leverage-lab", "scenario": "urban_traffic", "level": 5}},
        ],
    },
    {
        "id": "stlab-4-ripples",
        "title": "Lab 4: 2nd/3rd-Order Ripple Mapping & Decision Handoff",
        "unit_id": "st5-ripples",
        "goal": "Anticipate adaptive blowback before shipping a policy, strategy, or personal rule.",
        "steps": [
            {"id": "st4-s1", "title": "Audit the Cobra Bounty", "instruction": "Open Ripple Mapper on Cobra Bounty / Bug-Count Bonus to see 3rd-order gaming.", "intuition": "Whatever you pay people directly to optimize becomes a manufacturing target.", "takeaway": "Every proxy metric fails when incentives become high-stakes (Goodhart's Law).", "action": {"tab": "ripples-lab", "scenario": "cobra_bounty"}},
            {"id": "st4-s2", "title": "Map Your Own Custom Policy", "instruction": "Enter a real rule or strategy in Custom Ripple Mapper and run Chesterton's Fence check.", "intuition": "Before tearing down an annoying rule, trace what silent failure mode it was holding back.", "takeaway": "Pair every bold move with a counter-metric and exit trigger.", "action": {"tab": "ripples-lab", "scenario": "custom"}},
        ],
    },
    {
        "id": "stlab-5-limits",
        "title": "Lab 5: Limits to Growth & Early Saturation",
        "unit_id": "st2-loops",
        "goal": "See why pushing harder on the growth engine stalls while relieving the constraint unlocks compounding.",
        "steps": [
            {"id": "st5-s1", "title": "Hit the Growth Ceiling", "instruction": "Open Limits to Growth in Archetypes Lab with high Growth Drive.", "intuition": "As growth accelerates, it feeds a hidden balancing bottleneck (support backlog or congestion).", "takeaway": "Remove the limiting constraint rather than pushing harder on the growth engine.", "action": {"tab": "archetype-lab", "archetype": "limits_growth"}},
        ],
    },
    {
        "id": "stlab-6-lattice",
        "title": "Lab 6: From Systemic Loop to Decision Pre-Mortem",
        "unit_id": "st6-models",
        "goal": "Hand a mapped systemic risk directly into Decision & Argument Forge and Feynman.",
        "steps": [
            {"id": "st6-s1", "title": "Weave to Decision Forge", "instruction": "From any Archetype or Ripple map, click 'Stress-Test in Decision Forge'.", "intuition": "System maps uncover failure modes; Decision Forge weighs Steelman evidence & Bayesian EV.", "takeaway": "Loops + Logic + Pre-Mortems form one unified clear-thinking habit.", "action": {"tab": "ripples-lab", "scenario": "rto_mandate"}},
        ],
    },
]

SYSTHINK_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "st-q1",
        "unit_id": "st1-stocks",
        "question": "A product team notices support tickets (stock) have climbed to 800, even though weekly new bug inflows have dropped below weekly bug-fix outflows. What happens to the backlog right now?",
        "options": [
            "The backlog continues rising until inflows hit zero",
            "The backlog begins shrinking immediately because outflow > inflow",
            "The backlog freezes permanently at 800",
            "It doubles unless a new quota is set",
        ],
        "correct_index": 1,
        "explanation": "A stock rises when Inflow > Outflow and falls whenever Outflow > Inflow—even if inflows are still positive.",
    },
    {
        "id": "st-q2",
        "unit_id": "st1-stocks",
        "question": "Why does increasing the reaction gain (aggressiveness) of a feedback controller inside a system with long delays usually make things worse?",
        "options": [
            "It eliminates all equilibrium points",
            "Over-correcting against stale perception guarantees violent overshoot and sustained oscillation (bullwhip effect)",
            "It converts reinforcing loops into static stocks",
            "Delays cancel out high feedback gain mathematically",
        ],
        "correct_index": 1,
        "explanation": "When decisions rely on delayed information, strong corrections keep pushing after the target is crossed, producing classic overshoot and oscillation.",
    },
    {
        "id": "st-q3",
        "unit_id": "st2-loops",
        "question": "You trace a 4-node closed causal loop with links: (+), (−), (+), (−). Is this feedback loop Reinforcing or Balancing?",
        "options": [
            "Reinforcing (R) — an even number of negative links leaves net positive feedback",
            "Balancing (B) — any negative link forces stability",
            "Neutral — opposite pairs erase each other completely",
            "Indeterminate without knowing initial units",
        ],
        "correct_index": 0,
        "explanation": "In causal loop diagrams, an even count of negative (−) links around a closed cycle multiplies to (+), creating a self-amplifying Reinforcing (R) loop.",
    },
    {
        "id": "st-q4",
        "unit_id": "st2-loops",
        "question": "Which real-world example best illustrates a Balancing (B) feedback loop?",
        "options": [
            "Compound interest accumulating in an untouched savings account",
            "Viral word-of-mouth user referrals",
            "Sweating when core body temperature rises above 37°C to cool back down",
            "Panic bank runs accelerating withdrawals",
        ],
        "correct_index": 2,
        "explanation": "Homeostasis (thermostats, sweating, hunger) opposes deviations from a goal state—classic Balancing feedback.",
    },
    {
        "id": "st-q5",
        "unit_id": "st3-archetypes",
        "question": "In the 'Shifting the Burden' archetype, why do quick symptomatic fixes become addictive over time?",
        "options": [
            "They increase root system capacity directly",
            "They trigger a reinforcing side-effect loop that erodes capability for the fundamental solution",
            "They completely remove all delays from the system",
            "Users stop noticing symptoms permanently",
        ],
        "correct_index": 1,
        "explanation": "Symptomatic relief reduces urgency to invest in fundamental capacity, which slowly weakens root resilience and forces even heavier reliance on the quick fix.",
    },
    {
        "id": "st-q6",
        "unit_id": "st3-archetypes",
        "question": "In 'Limits to Growth', an organization tries to restore stalling growth solely by doubling down on sales/marketing spend while onboarding quality collapses. What is the fundamental mistake?",
        "options": [
            "Pushing harder on the Reinforcing growth engine instead of relieving the Balancing limiting constraint",
            "Ignoring Chesterton's Fence",
            "Using too many parameters at Meadows Level 12",
            "Having zero feedback loops",
        ],
        "correct_index": 0,
        "explanation": "When a system approaches a bottleneck, pushing the growth engine harder triggers stronger balancing pushback. Relief comes from removing or expanding the limiting factor.",
    },
    {
        "id": "st-q7",
        "unit_id": "st4-leverage",
        "question": "On Donella Meadows' 12 Leverage Points scale, why are Level #12 tweaks (changing numbers, tax percentages, or KPI quotas) usually the lowest-leverage interventions?",
        "options": [
            "Numbers are hard to measure",
            "Parameters rarely alter feedback structures, incentives, or goals, so the system quickly routes around them",
            "Only paradigms can ever change numeric outcomes",
            "Parameters cause infinite oscillation by definition",
        ],
        "correct_index": 1,
        "explanation": "Unless a system is already near a tipping threshold, tweaking static constants leaves all underlying balancing and reinforcing loops intact.",
    },
    {
        "id": "st-q8",
        "unit_id": "st4-leverage",
        "question": "Placing live household power meters in front hallways (instead of hiding usage in basements) dropped electricity consumption by ~30%. Which Meadows Leverage Point is this?",
        "options": [
            "#12 Constants & Parameters",
            "#10 Material Stock Structure",
            "#6 Structure of Information Flows",
            "#2 Paradigm Mindset",
        ],
        "correct_index": 2,
        "explanation": "Giving decision-makers timely, low-friction visibility into consequences (#6 Information Flows) creates an instant missing feedback loop without coercive rules.",
    },
    {
        "id": "st-q9",
        "unit_id": "st5-ripples",
        "question": "A software company pays developers a cash bonus per bug fixed—and soon total bug counts triple because engineers write subtle bugs to fix later. Which two principles explain this?",
        "options": [
            "Braess's Paradox & Homeostasis",
            "Goodhart's Law & the Cobra Effect",
            "Ashby's Requisite Variety & Churn",
            "Jevons Paradox & Osmosis",
        ],
        "correct_index": 1,
        "explanation": "When a measure becomes a high-stakes target it ceases to be a good measure (Goodhart's Law), and perverse incentives make people worsen the problem to earn the reward (Cobra Effect).",
    },
    {
        "id": "st-q10",
        "unit_id": "st5-ripples",
        "question": "What does Chesterton's Fence advise before removing a seemingly outdated rule, safeguard, or abstraction layer?",
        "options": [
            "Delete it immediately and restore only if production crashes",
            "First understand why the rule was originally built and what failure mode it still silently prevents",
            "Increase KPI targets to force speed",
            "Always keep every historical rule forever",
        ],
        "correct_index": 1,
        "explanation": "Chesterton's Fence warns that an institutional fence whose purpose isn't understood may be preventing a hidden 2nd-order hazard.",
    },
    {
        "id": "st-q11",
        "unit_id": "st6-models",
        "question": "According to W. Ross Ashby's Law of Requisite Variety, what does a controller (or leadership team) need to govern a complex, fast-changing environment?",
        "options": [
            "One rigid universal rule applied uniformly",
            "At least as much internal behavioral repertoire/adaptability as the variety of disturbances it must handle",
            "Maximum bureaucratic hierarchy",
            "Eliminating all local autonomy",
        ],
        "correct_index": 1,
        "explanation": "Only variety can absorb variety: overly rigid, monolithic rules break when confronted with diverse edge cases.",
    },
    {
        "id": "st-q12",
        "unit_id": "st6-models",
        "question": "When a company widens a congested highway, commuter mode shifts and induced trips return rush-hour travel times to the original standstill—sometimes even worse via Braess's Paradox. Which studio pair helps test this cleanly?",
        "options": [
            "Stocks/Loops + Pre-Mortem Decision Forge",
            "Music Synthesis + Formula Plotter",
            "Culinary Emulsions + Optics",
            "Cell Osmosis + NMR",
        ],
        "correct_index": 0,
        "explanation": "Mapping adaptive balancing loops (travel tolerance equilibrium) alongside Pre-Mortem decision testing exposes induced-demand illusions before spending capital.",
    },
]

SYSTHINK_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "st-rubric-1",
        "unit_id": "st1-stocks",
        "topic": "Hiring & Onboarding Bullwhip",
        "prompt": "A fast-growing team sees support wait times double. Hiring and training new engineers takes 6 months (delay). Explain why aggressive hiring at month 0 often swings the team from severe understaffing at month 3 to expensive overstaffing at month 12.",
        "rubric_criteria": ["Stock vs flow inertia", "6-month perception & capacity delay", "Over-correction past equilibrium causing bullwhip oscillation"],
        "model_answer": "Trained engineers are a slow stock fed by a 6-month onboarding pipeline. Aggressive hiring responds to current ticket strain while incoming hires are still invisible, so arrivals surge months after demand settles and overshoot equilibrium.",
    },
    {
        "id": "st-rubric-2",
        "unit_id": "st3-archetypes",
        "topic": "Breaking Shifting the Burden",
        "prompt": "Identify a real habit, organizational patch, or technical workaround that exhibits 'Shifting the Burden'. Trace both the symptomatic relief loop and the side-effect capability erosion loop, then propose a dual-track exit strategy.",
        "rubric_criteria": ["Identify balancing quick-fix loop", "Identify reinforcing dependency/atrophy loop", "Bridge short-term triage while deliberately rebuilding root capacity"],
        "model_answer": "Using overtime patches lowers acute outage symptoms (fast B loop) while eroding test hygiene and engineer stamina (reinforcing side-effect R loop). Exiting requires temporary throttling alongside protected refactor capacity.",
    },
    {
        "id": "st-rubric-3",
        "unit_id": "st4-leverage",
        "topic": "Meadows Leverage Hierarchy",
        "prompt": "Take a typical #12 parameter fix (such as setting a 99.9% uptime mandate or raising speed-limit fines) and redesign the intervention at Level #6 (Information Flow) and Level #3 (Goal).",
        "rubric_criteria": ["Explain why #12 parameter pushback happens", "Concrete #6 real-time visibility feedback design", "Concrete #3 goal alignment shift"],
        "model_answer": "Top-down numeric quotas meet policy resistance because actors keep old incentives. Putting live customer error impact on PRs (#6 Info Flow) and rewarding reliability alongside delivery (#3 Goal) shifts equilibrium cleanly.",
    },
    {
        "id": "st-rubric-4",
        "unit_id": "st5-ripples",
        "topic": "2nd- & 3rd-Order Goodhart Blowback",
        "prompt": "Suppose an organization introduces a strict single metric for high-stakes bonuses (e.g., lines of code shipped, tickets closed, or test scores alone). Trace 1st-, 2nd-, and 3rd-order consequences and add a guardrail metric.",
        "rubric_criteria": ["1st-order visible metric bump", "2nd-order gaming/cherry-picking", "3rd-order trust erosion & guardrail design"],
        "model_answer": "1st-order dashboard scores climb; 2nd-order ticket-splitting or teaching-to-the-test emerges; 3rd-order trust collapses as real quality drops. Counter with opposing quality guardrails and qualitative sampling.",
    },
    {
        "id": "st-rubric-5",
        "unit_id": "st3-archetypes",
        "topic": "Governing Shared Commons",
        "prompt": "How can a shared pool (cloud compute quota, meeting calendar slots, or groundwater aquifer) avoid Tragedy of the Commons using Elinor Ostrom's or Meadows' principles rather than pure goodwill?",
        "rubric_criteria": ["Individual benefit vs shared cost asymmetry", "Transparent boundary/usage metering", "Graduated sanctions or tradable caps"],
        "model_answer": "Moral appeals fail when extraction gives 100% private gain against 1/N shared depletion cost. Transparent quota metering, team-level cost visibility (#6), and graduated caps realign private and common incentives.",
    },
    {
        "id": "st-rubric-6",
        "unit_id": "st6-models",
        "topic": "Chesterton's Fence Audit",
        "prompt": "Your team wants to delete a complex legacy policy or service module that looks redundant. Walk through a Chesterton's Fence audit + 2nd-order ripple check before deciding.",
        "rubric_criteria": ["Historical hypothesis for why fence exists", "Check hidden edge-case load", "Safe reversible canary vs irreversible teardown"],
        "model_answer": "Ask what silent tail failure the legacy rule blocked, verify edge-case dependencies, and test removal as a reversible Two-Way Door canary with monitoring before deleting permanently.",
    },
]

SYSTHINK_LAWS: list[dict[str, str]] = [
    {"name": "Meadows' Leverage Hierarchy", "formula": "Goals (#3) > Rules (#5) > Info (#6) > Constants (#12)", "meaning": "Changing parameters rarely shifts entrenched systems; changing feedback visibility, incentives, and core goals does."},
    {"name": "Forrester's Counterintuitive Principle", "formula": "Symptom Locus ≠ Root Cause Locus", "meaning": "In complex non-linear systems, the obvious local point of pressure often produces opposite results elsewhere."},
    {"name": "Goodhart's Law", "formula": "Target(M) -> Failure(M)", "meaning": "When a statistical proxy becomes a high-stakes optimization target, people game the proxy and break its original meaning."},
    {"name": "Cobra Effect", "formula": "Reward(−Symptom) -> +Breed(Symptom)", "meaning": "Paying to eradicate an unwanted outcome without gating supply can incentivize agents to manufacture more of it."},
    {"name": "Braess's Paradox", "formula": "+Road Link -> +Congestion (Selfish Equilibrium)", "meaning": "Adding extra capacity to a congested network can worsen total travel time by shifting Nash equilibrium flows."},
    {"name": "Jevons Paradox", "formula": "+Efficiency -> −Unit Cost -> +Total Demand", "meaning": "Making an input or compute resource cheaper/faster frequently boosts total consumption rather than shrinking it."},
    {"name": "Chesterton's Fence", "formula": "Understand Purpose -> Before Removal", "meaning": "Never tear down an inherited rule, barrier, or check until you know what failure mode it was quietly holding back."},
    {"name": "Ashby's Law of Requisite Variety", "formula": "V(Controller) >= V(Environment)", "meaning": "A regulatory system needs at least as many distinct responses as the environment has disturbances."},
    {"name": "Theory of Constraints", "formula": "Throughput = Throughput(Bottleneck)", "meaning": "Optimizing any non-bottleneck step creates zero net system gain and usually adds WIP inventory."},
    {"name": "Campbell's Law", "formula": "High Stakes -> Corrupts Social Indicators", "meaning": "The greater the rewards/penalties attached to any quantitative metric, the stronger the pressure to distort the underlying process."},
]

SYSTHINK_PARADOXES: list[dict[str, str]] = [
    {"title": "Worse-Before-Better Trade-Off", "paradox": "Root fixes (like paying down tech debt or training) initially slow output while quick hacks look productive right away.", "resolution": "Leaders judged on short time horizons starve fundamental loops and lock in permanent decline."},
    {"title": "Policy Resistance (Squeezing the Balloon)", "paradox": "Pushing harder on one symptom causes adaptive actors elsewhere to push back with equal force.", "resolution": "Align actor goals or share information transparency rather than declaring war on equilibrium behavior."},
    {"title": "Efficiency Fragility vs. Slack", "paradox": "Eliminating every idle buffer maximizes quarterly utilization—until a minor supply shock stalls the entire factory.", "resolution": "Reserve strategic buffers (#11) where downstream halt costs exceed holding costs."},
    {"title": "Local Rationality, Global Ruin", "paradox": "Every fisher, driver, or team optimizes cleanly inside their personal frame while destroying the collective asset.", "resolution": "Internalize externalities so individual feedback mirrors system health."},
    {"title": "The Induced Demand Loop", "paradox": "Widening highways clears traffic on Monday and brings gridlock right back worse by year two.", "resolution": "Equilibrium is governed by traveler wait tolerance, not concrete lane count."},
    {"title": "Success to the Successful", "paradox": "Slightly ahead competitors receive extra funding and exposure, compounding small initial luck into monopoly lock-in.", "resolution": "Introduce periodic resets, open standards, or anti-monopoly balancing feedback."},
]

SYSTHINK_PIONEERS: list[dict[str, str]] = [
    {"id": "meadows", "name": "Donella Meadows", "era": "1941–2001", "tradition": "System Dynamics · 12 Leverage Points", "core_idea": "Co-authored The Limits to Growth and codified the 12-level Leverage Points hierarchy for intervening in complex systems."},
    {"id": "forrester", "name": "Jay Forrester", "era": "1918–2016", "tradition": "MIT System Dynamics · Industrial Loops", "core_idea": "Discovered the supply-chain bullwhip effect and modeled non-linear stocks, flows, and time delays with feedback differential systems."},
    {"id": "senge", "name": "Peter Senge", "era": "1947–present", "tradition": "Organizational Learning · Archetypes", "core_idea": "Popularized System Archetypes (Shifting the Burden, Limits to Growth, Tragedy of the Commons) in The Fifth Discipline."},
    {"id": "ashby", "name": "W. Ross Ashby", "era": "1903–1972", "tradition": "Cybernetics · Requisite Variety", "core_idea": "Formulated the Law of Requisite Variety and homeostatic regulation in living and engineered adaptive controllers."},
    {"id": "goldratt", "name": "Eliyahu M. Goldratt", "era": "1947–2011", "tradition": "Theory of Constraints · Throughput", "core_idea": "Showed in The Goal that a chain's overall throughput is strictly bounded by its single weakest constraint."},
    {"id": "munger", "name": "Charlie Munger", "era": "1924–2023", "tradition": "Polymath Lattice · Inversion & Lollapalooza", "core_idea": "Advocated building a multidisciplinary latticework of mental models, inverting failure modes, and spotting compounding biases."},
]

SYSTHINK_LIBRARY: list[dict[str, str]] = [
    {"title": "Thinking in Systems: A Primer", "author": "Donella H. Meadows", "category": "Foundations", "why": "The clearest gateway to stocks, flows, delays, archetypes, and the 12 Leverage Points."},
    {"title": "The Fifth Discipline", "author": "Peter M. Senge", "category": "Archetypes & Orgs", "why": "Definitive field guide to organizational loops, Shifting the Burden, and shared learning traps."},
    {"title": "The Goal", "author": "Eliyahu M. Goldratt", "category": "Bottlenecks & Flow", "why": "Unforgettable narrative proof that local efficiency outside the bottleneck destroys system throughput."},
    {"title": "Systems Bible (Systemantics)", "author": "John Gall", "category": "Complex Failures", "why": "Sharp aphorisms explaining why giant monolithic systems fail while small working ones evolve safely."},
    {"title": "Poor Charlie's Almanack", "author": "Charlie Munger & Peter Kaufman", "category": "Mental Models", "why": "Classic synthesis of inversion, incentives, physics/bio/econ lattices, and Second-Order thinking."},
    {"title": "Governing the Commons", "author": "Elinor Ostrom", "category": "Commons & Governance", "why": "Nobel-winning empirical proof of the 8 design principles that rescue shared resources without top-down Leviathans."},
]

SYSTHINK_GLOSSARY: list[dict[str, str]] = [
    {"term": "Stock", "category": "Dynamics", "explanation": "An observable accumulation at a snapshot in time (inventory, technical debt, trust, sleep deficit, CO2)."},
    {"term": "Flow", "category": "Dynamics", "explanation": "A rate of change entering or leaving a stock per unit time (shipments/week, bugs merged/day)."},
    {"term": "Information Delay", "category": "Dynamics", "explanation": "Time gap between a physical stock changing and decision-makers noticing or acting on the change."},
    {"term": "Reinforcing Loop (R)", "category": "Feedback", "explanation": "Self-amplifying cycle with an even number of negative links that compounds growth or collapse."},
    {"term": "Balancing Loop (B)", "category": "Feedback", "explanation": "Goal-seeking, stabilizing cycle with an odd number of negative links that resists deviation."},
    {"term": "Dynamic Equilibrium", "category": "Dynamics", "explanation": "State where Inflow equals Outflow so the stock stays constant even while material flows through."},
    {"term": "Bullwhip Effect", "category": "Dynamics", "explanation": "Small upstream demand ripples amplified into huge inventory swings by multi-tier delays and local over-reactions."},
    {"term": "Shifting the Burden", "category": "Archetypes", "explanation": "Archetype where fast symptomatic relief quietly erodes capability to fix the fundamental cause."},
    {"term": "Limits to Growth", "category": "Archetypes", "explanation": "Archetype where reinforcing expansion runs into a rising balancing constraint unless the bottleneck is eased."},
    {"term": "Tragedy of the Commons", "category": "Archetypes", "explanation": "Archetype where privately captured benefits and shared depletion costs exhaust a common resource pool."},
    {"term": "Meadows Leverage Point", "category": "Intervention", "explanation": "A place within a complex system where a targeted shift creates outsized persistent behavioral change."},
    {"term": "Goodhart's Law", "category": "Incentives", "explanation": "Once an indicator becomes a high-stakes optimization target, agents game it until it stops measuring reality."},
    {"term": "Cobra Effect", "category": "Incentives", "explanation": "Perverse incentive where rewarding problem reduction leads actors to breed or manufacture the problem itself."},
    {"term": "Chesterton's Fence", "category": "Mental Models", "explanation": "Rule of prudence: establish why an existing constraint exists before removing it."},
    {"term": "Second-Order Effect", "category": "Mental Models", "explanation": "Consequence triggered not directly by an action, but by how actors and loops adapt after the 1st-order change."},
    {"term": "Requisite Variety", "category": "Cybernetics", "explanation": "Ashby's law: a controller must possess at least as much variety as the system perturbations it regulates."},
]

SYSTHINK_SRS_CARDS: list[dict[str, str]] = [
    {"id": "systhink-srs-01", "unit_id": "st1-stocks", "topic": "Stock vs. Flow", "difficulty": "core", "card_type": "concept", "front": "If weekly inflow falls by half, does a stock immediately fall?", "back": "Only if inflow drops BELOW outflow. As long as Inflow > Outflow, the stock keeps rising, just more slowly.", "hint": "Think bathtub water level.", "formula_or_smiles": "dS/dt = Inflow - Outflow"},
    {"id": "systhink-srs-02", "unit_id": "st1-stocks", "topic": "Accumulation Inertia", "difficulty": "core", "card_type": "concept", "front": "Why can you not change a large stock instantaneously even with dramatic policy announcements?", "back": "Stocks change only as fast as net flow integrates over time—accumulated culture, CO2, debt, or inventory creates physical inertia.", "hint": "Bathtub drain speed.", "formula_or_smiles": "S(t) = S(0) + integral(In - Out)"},
    {"id": "systhink-srs-03", "unit_id": "st1-stocks", "topic": "Delay-Driven Oscillation", "difficulty": "intermediate", "card_type": "mechanism", "front": "What causes a goal-seeking Balancing loop to oscillate wildly around its target?", "back": "Information or physical delays combined with aggressive feedback gain—the controller pushes past equilibrium before stale gauges update.", "hint": "Hot/cold shower lag.", "formula_or_smiles": "Action(t) = k * (Target - Stock(t - tau))"},
    {"id": "systhink-srs-04", "unit_id": "st1-stocks", "topic": "Bullwhip Effect", "difficulty": "core", "card_type": "application", "front": "Why do small retail demand shifts amplify up a multi-tier supply chain?", "back": "Each tier sees delayed batch orders and adds safety buffers on top of local forecasts, magnifying upstream variance.", "hint": "Forrester's Beer Game.", "formula_or_smiles": "Var(Factory) >> Var(Retail)"},
    {"id": "systhink-srs-05", "unit_id": "st2-loops", "topic": "Loop Polarity Counting", "difficulty": "core", "card_type": "concept", "front": "How do you determine instantly if any closed causal loop is Reinforcing (R) or Balancing (B)?", "back": "Count the negative (−) opposite links around the cycle: EVEN (0, 2, 4...) = Reinforcing (R); ODD (1, 3...) = Balancing (B).", "hint": "Multiply +1 and -1 signs.", "formula_or_smiles": "prod(signs) == +1 -> R | -1 -> B"},
    {"id": "systhink-srs-06", "unit_id": "st2-loops", "topic": "Reinforcing Loops", "difficulty": "core", "card_type": "concept", "front": "Why are Reinforcing loops double-edged swords?", "back": "The same self-amplifying structure powers both compounding virtuous growth and runaway vicious spirals.", "hint": "Direction depends on initial push.", "formula_or_smiles": "+X -> +Y -> +X"},
    {"id": "systhink-srs-07", "unit_id": "st2-loops", "topic": "Balancing Loops", "difficulty": "core", "card_type": "concept", "front": "Why do well-crafted KPI pushes often stall back near old levels?", "back": "Hidden Balancing loops (fatigue, policy resistance, mode shift, or capacity caps) fight deviations away from equilibrium.", "hint": "Homeostasis.", "formula_or_smiles": "Gap = Goal - State"},
    {"id": "systhink-srs-08", "unit_id": "st2-loops", "topic": "Dominance Shifts", "difficulty": "intermediate", "card_type": "mechanism", "front": "What explains an S-curve logistic lifecycle in terms of feedback loops?", "back": "Early on, a Reinforcing (R) loop dominates (exponential climb); later, a saturation Balancing (B) loop takes dominance and flattens growth.", "hint": "Two competing loops.", "formula_or_smiles": "R_early -> B_late"},
    {"id": "systhink-srs-09", "unit_id": "st3-archetypes", "topic": "Shifting the Burden", "difficulty": "core", "card_type": "archetype", "front": "What are the three interconnected loops in 'Shifting the Burden'?", "back": "1) Fast symptomatic fix (B), 2) Slow fundamental solution (B with delay), and 3) An addictive side-effect loop (R) that atrophies root capacity.", "hint": "Patches weaken roots.", "formula_or_smiles": "Fix -> -Root_Cap -> +Symptom"},
    {"id": "systhink-srs-10", "unit_id": "st3-archetypes", "topic": "Limits to Growth", "difficulty": "core", "card_type": "archetype", "front": "In 'Limits to Growth', where should you intervene when growth plateaus?", "back": "Weaken or expand the limiting Balancing constraint—never push harder on the Reinforcing growth engine.", "hint": "Goldratt bottleneck rule.", "formula_or_smiles": "Find B_constraint"},
    {"id": "systhink-srs-11", "unit_id": "st3-archetypes", "topic": "Tragedy of the Commons", "difficulty": "core", "card_type": "archetype", "front": "What structural incentive flaw drives the Tragedy of the Commons?", "back": "Each user captures 100% of private upside per unit extracted while depletion cost is divided across everyone.", "hint": "Asymmetric payoff.", "formula_or_smiles": "+1 Private vs -1/N Shared"},
    {"id": "systhink-srs-12", "unit_id": "st3-archetypes", "topic": "Cobra Effect", "difficulty": "core", "card_type": "archetype", "front": "What defines the Cobra Effect archetype?", "back": "An incentive meant to solve a problem induces people to create or farm more of the problem to collect the reward.", "hint": "Delhi bounty story.", "formula_or_smiles": "Bounty(Problem) -> +Supply(Problem)"},
    {"id": "systhink-srs-13", "unit_id": "st4-leverage", "topic": "Leverage #12 Parameters", "difficulty": "core", "card_type": "leverage", "front": "Why are Meadows #12 Parameter changes (tax rates, target numbers, budgets) usually low leverage?", "back": "They don't change the underlying loops, delays, or goals, so the system preserves its long-run behavior.", "hint": "Bottom of Meadows' ladder.", "formula_or_smiles": "Level 12: Constants"},
    {"id": "systhink-srs-14", "unit_id": "st4-leverage", "topic": "Leverage #11 Buffers", "difficulty": "intermediate", "card_type": "leverage", "front": "What is the trade-off of Meadows #11 Stabilizing Buffers (safety inventory, cash reserves, slack)?", "back": "Large buffers absorb shocks cleanly without panic, at the cost of lower short-run efficiency and slower agility.", "hint": "Cash vs JIT.", "formula_or_smiles": "Buffer = Shock Absorber"},
    {"id": "systhink-srs-15", "unit_id": "st4-leverage", "topic": "Leverage #6 Info Flows", "difficulty": "core", "card_type": "leverage", "front": "Why is adding a #6 real-time Information Flow so cost-effective?", "back": "Putting direct feedback right where a choice is made often transforms behavior spontaneously—cheaper and sturdier than policing rules.", "hint": "Front-hall electric meter.", "formula_or_smiles": "Missing Loop -> Restored"},
    {"id": "systhink-srs-16", "unit_id": "st4-leverage", "topic": "Leverage #3 System Goals", "difficulty": "intermediate", "card_type": "leverage", "front": "What happens when you change a system's #3 Goal (e.g., from Utilization % to Flow Throughput)?", "back": "Every lower loop, rule, KPI, and buffer re-aligns automatically to serve the new goal.", "hint": "Top operational lever.", "formula_or_smiles": "Level 3 > Level 5 > Level 12"},
    {"id": "systhink-srs-17", "unit_id": "st5-ripples", "topic": "Goodhart's Law", "difficulty": "core", "card_type": "law", "front": "State Goodhart's Law in systems terms.", "back": "When a correlated indicator becomes a high-stakes optimization target, actors game the metric until correlation breaks.", "hint": "Proxy vs reality.", "formula_or_smiles": "Optimize(Proxy) -> Breaks(Intent)"},
    {"id": "systhink-srs-18", "unit_id": "st5-ripples", "topic": "Chesterton's Fence", "difficulty": "core", "card_type": "law", "front": "Why does Chesterton's Fence matter for software refactors and policy reform?", "back": "Legacy constraints often serve as hidden balancing safeguards; removing them blindly resurfaces forgotten failure modes.", "hint": "Ask why it was built.", "formula_or_smiles": "Why(Constraint) -> Before(Delete)"},
    {"id": "systhink-srs-19", "unit_id": "st5-ripples", "topic": "Jevons & Induced Demand", "difficulty": "intermediate", "card_type": "paradox", "front": "Why do faster chips or wider highways often *increase* total energy or congestion?", "back": "Lower unit cost / lower initial delay attracts new demand and unlocks previously uneconomical use cases (rebound loop).", "hint": "Cheap -> More usage.", "formula_or_smiles": "-Cost -> +Demand -> +TotalUse"},
    {"id": "systhink-srs-20", "unit_id": "st5-ripples", "topic": "Pairwise Guardrails", "difficulty": "core", "card_type": "practice", "front": "How do healthy engineering and business metrics defend against Goodhart's Law?", "back": "Pair speed/output metrics with countervailing quality or sustainability guardrails (e.g., deploy speed paired with change-failure rate).", "hint": "Opposing metric pair.", "formula_or_smiles": "Output KPI + Quality Guardrail"},
    {"id": "systhink-srs-21", "unit_id": "st6-models", "topic": "Requisite Variety", "difficulty": "intermediate", "card_type": "law", "front": "What does Ashby's Law of Requisite Variety require for effective governance?", "back": "The regulator must match the diversity of scenarios in the environment; uniform monolithic mandates fail on heterogeneous cases.", "hint": "Variety absorbs variety.", "formula_or_smiles": "H(Regulator) >= H(Disturbance)"},
    {"id": "systhink-srs-22", "unit_id": "st6-models", "topic": "Theory of Constraints", "difficulty": "core", "card_type": "practice", "front": "Why does speeding up a worker upstream of a factory bottleneck fail to lift shipments?", "back": "It simply piles extra unfinished inventory in front of the bottleneck; system flow equals bottleneck throughput.", "hint": "Herbie on the trail.", "formula_or_smiles": "Flow = min(Stage_i)"},
    {"id": "systhink-srs-23", "unit_id": "st6-models", "topic": "Inversion", "difficulty": "core", "card_type": "practice", "front": "How does Charlie Munger's Inversion mental model integrate with Systems Thinking?", "back": "Ask 'What reinforcing loops would guarantee catastrophe?' and design structural barriers against them before chasing upside.", "hint": "Pre-mortem thinking.", "formula_or_smiles": "Invert -> Guarantee Failure -> Block"},
    {"id": "systhink-srs-24", "unit_id": "st6-models", "topic": "System Boundaries", "difficulty": "core", "card_type": "concept", "front": "Why are 'system boundaries' human analytical choices rather than physical walls?", "back": "Drawing the boundary too narrowly hides externalized costs (like burnout or pollution) that bounce back as surprise 3rd-order failures.", "hint": "Where did we stop looking?", "formula_or_smiles": "Narrow Scope -> Blindspot"},
]


def get_full_systhink_curriculum() -> dict[str, Any]:
    """Return complete Systems Thinking & Mental Models curriculum payload."""
    return {
        "factory_id": "systhink",
        "title": "Systems Thinking & Mental Models",
        "subtitle": "Stocks, Delays, Causal Loop Builder, 12 Leverage Points & Second-Order Ripple Mapping",
        "units": SYSTHINK_UNITS,
        "labs": SYSTHINK_LABS,
        "quiz_questions": SYSTHINK_QUIZ_QUESTIONS,
        "rubric_challenges": SYSTHINK_RUBRIC_CHALLENGES,
        "srs_cards": SYSTHINK_SRS_CARDS,
        "laws": SYSTHINK_LAWS,
        "paradoxes": SYSTHINK_PARADOXES,
        "pioneers": SYSTHINK_PIONEERS,
        "library": SYSTHINK_LIBRARY,
        "glossary": SYSTHINK_GLOSSARY,
        "srs_count": len(SYSTHINK_SRS_CARDS),
    }
