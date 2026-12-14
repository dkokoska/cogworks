"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for World History, Law & Institutions."""

from __future__ import annotations

from typing import Any

LAWHIST_UNITS: list[dict[str, Any]] = [
    {
        "id": "lh1-ruleoflaw",
        "code": "Unit 1",
        "title": "Rule of Law, Ancient Codes & Magna Carta Constraints",
        "subtitle": "From Hammurabi's Written Publicity to 1215 Feudal Due Process & Equality Under Law",
        "duration_min": 20,
        "accent": "#f43f5e",
        "description": "See why separating arbitrary royal decree from general, public, prospectively applied legal rules turned coercive states into predictable civilizations.",
        "key_concepts": ["Rule by Law vs Rule of Law", "Magna Carta Clause 39", "Common Law Stare Decisis", "Civil Code Statism", "Habeas Corpus"],
    },
    {
        "id": "lh2-constitutions",
        "code": "Unit 2",
        "title": "Constitutions, Veto Players & Judicial Review",
        "subtitle": "Federalist #51 Checks & Balances, Parliamentary Fusion vs Presidential Gridlock & Marbury",
        "duration_min": 22,
        "accent": "#fb7185",
        "description": "Analyze how bicameral legislatures, independent constitutional courts, and supermajority thresholds block rights abuses while trading off decisive policy speed.",
        "key_concepts": ["Separation of Powers", "Veto Player Theory", "Presidential vs Parliamentary", "Judicial Review (Marbury)", "Emergency Decree Abuse"],
    },
    {
        "id": "lh3-voting",
        "code": "Unit 3",
        "title": "Social Choice, Condorcet Cycles & Arrow's Impossibility Theorem",
        "subtitle": "Why Plurality Spoils Compromises, IRV Squeezes Moderates & No Perfect Ballot Exists",
        "duration_min": 24,
        "accent": "#f59e0b",
        "description": "Compute Plurality, Instant-Runoff, Borda, and Condorcet pairwise outcomes across real voter profiles—and prove why Arrow's axioms never all hold simultaneously.",
        "key_concepts": ["Condorcet Cycle", "Spoiler / IIA Failure", "Instant-Runoff Elimination", "Borda Strategic Inflation", "Arrow's 5 Axioms"],
    },
    {
        "id": "lh4-law-econ",
        "code": "Unit 4",
        "title": "Law & Economics: Liability, Property & the Coase Theorem",
        "subtitle": "When Zero Transaction Friction Equalizes Private Bargains—and Why Real Frictions Dictate Law",
        "duration_min": 22,
        "accent": "#eab308",
        "description": "Calculate clean-air bargaining outcomes between factories and neighbors under competing initial property rights and rising legal transaction costs.",
        "key_concepts": ["Coase Invariance Theorem", "Transaction Costs Trap", "Liability vs Property Rules", "Negligence Hand Formula", "Eminent Domain Holdouts"],
    },
    {
        "id": "lh5-institutions",
        "code": "Unit 5",
        "title": "Inclusive vs Extractive Institutions & World Economic History",
        "subtitle": "1688 Glorious Revolution, Acemoglu–Robinson Growth Cliffs & Ostrom's Commons Rules",
        "duration_min": 24,
        "accent": "#10b981",
        "description": "Compare 100-year compounding innovation under pluralistic property protections against extractive elite monopolies and tragedy-of-the-commons rules.",
        "key_concepts": ["Inclusive vs Extractive Rules", "Critical Junctures (1348, 1688)", "Credible Commitment", "Ostrom 8 Commons Principles", "Creative Destruction Fear"],
    },
    {
        "id": "lh6-intl-law",
        "code": "Unit 6",
        "title": "Westphalian Sovereignty, Treaties & Humanitarian Law",
        "subtitle": "1648 Territorial States, Customary Jus Cogens, Nuremberg & Geneva Enforcement Gaps",
        "duration_min": 20,
        "accent": "#6366f1",
        "description": "Inspect how sovereign states enforce treaties without a global sheriff through reciprocity, arbitration courts, trade sanctions & human rights covenants.",
        "key_concepts": ["Peace of Westphalia 1648", "Jus Cogens Peremptory Norms", "Geneva Conventions", "Reciprocal Self-Enforcement", "UN Security Council Veto"],
    },
]

LAWHIST_LABS: list[dict[str, Any]] = [
    {
        "id": "lhlab-1-voting",
        "unit_id": "lh3-voting",
        "title": "Lab 1 · Trigger Spoiler Effects & Condorcet Voting Paradox Cycles",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Witness identical voter ballots produce opposite winners under Plurality, IRV, Borda & Condorcet.",
        "steps": [
            {"id": "lh1-s1", "title": "Expose the Plurality Spoiler Effect", "instruction": "Open Voting & Arrow's Paradox Lab with 'Spoiler Effect (B)' where A leads Plurality at 40% while 60% rank B over A.", "intuition": "Splitting anti-A votes between B and C hands Plurality to A—whereas Condorcet, Borda & IRV cleanly elect B!", "takeaway": "Voting rules aren't passive thermometers; the tally mechanism picks the winner.", "action": {"tab": "voting-lab", "preset": "spoiler_effect"}},
            {"id": "lh1-s2", "title": "Launch a Rational Condorcet Cycle (A > B > C > A)", "instruction": "Switch preset to 'Condorcet Paradox Cycle' and inspect the Pairwise Matrix.", "intuition": "Every individual has coherent A>B>C style rankings, yet societal majority cycles A beats B (66–34), B beats C (70–30), C beats A (64–36)!", "takeaway": "Arrow's Impossibility Theorem proves no ranked rule escapes cycles without violating fairness axioms.", "action": {"tab": "voting-lab", "preset": "condorcet_cycle"}},
        ],
    },
    {
        "id": "lhlab-2-checks",
        "unit_id": "lh2-constitutions",
        "title": "Lab 2 · Test Constitutional Veto Gates Against Rights Curtailment",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Contrast Presidential separation, Parliamentary fusion, and Autocratic decree under stress bills.",
        "steps": [
            {"id": "lh2-s1", "title": "Strike Down Rights Curtailment via Judicial Review", "instruction": "Open Constitutional Checks Lab with system='presidential', bill='rights_curtailment', Judiciary ON.", "intuition": "Even if a bill clears both legislative houses and the executive desk, an independent court enforcing entrenched rights voids it!", "takeaway": "Judicial tenure security turns paper rights into real enforceable boundaries.", "action": {"tab": "checks-lab", "systemType": "presidential", "billType": "rights_curtailment", "bicameral": True, "judiciary": True}},
            {"id": "lh2-s2", "title": "Watch Emergency Decree Collapse Checks in Autocracy", "instruction": "Toggle System to 'Autocracy' and notice Rights Safeguard plummet below 20/100.", "intuition": "Removing independent judges and upper-chamber vetoes collapses gridlock—and destroys constitutional protection cleanly.", "takeaway": "Gridlock risk and liberty protection scale on opposing sides of veto-player density.", "action": {"tab": "checks-lab", "systemType": "autocracy", "billType": "rights_curtailment", "judiciary": False}},
        ],
    },
    {
        "id": "lhlab-3-coase",
        "unit_id": "lh4-law-econ",
        "title": "Lab 3 · Prove Coase Invariance & Break Extractive Growth Curves",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Show private bargaining invariant at zero tx cost—and watch extractive institutions stagnate over a century.",
        "steps": [
            {"id": "lh3-s1", "title": "Compare Entitlements at Zero vs $65 Transaction Friction", "instruction": "Open Coase & Institutions Lab ('Coase' mode) with tx_cost = $0, then drag tx_cost to $65.", "intuition": "At $0 friction, Farm pays Factory to filter ($40 < $90 damage) regardless of legal right. At $65 legal fees, Coase bargaining freezes!", "takeaway": "Law should assign defaults cleanly to the least-cost avoider whenever negotiation friction is high.", "action": {"tab": "institutions-lab", "mode": "coase", "txCost": 65, "entitlement": "polluter_right"}},
            {"id": "lh3-s2", "title": "Run 100-Year Inclusive vs Extractive Institutional Compounding", "instruction": "Switch to '100-Yr Institutions' mode and compare Inclusive (0.85/0.85/0.15) vs Extractive (0.2/0.2/0.8).", "intuition": "Extractive regimes briefly force state mobilization before elite monopoly strangles innovation and plateaus below year-zero peers!", "takeaway": "Broad property access fuels compound creative destruction cleanly across generations.", "action": {"tab": "institutions-lab", "mode": "institutions", "propSec": 0.2, "broadAcc": 0.2, "eliteExt": 0.8}},
        ],
    },
    {
        "id": "lhlab-4-synthesis",
        "unit_id": "lh6-intl-law",
        "title": "Lab 4 · Drill Legal History, Ostrom Commons & International Treaties",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Master Common vs Civil traditions, Ostrom's commons principles & Westphalian covenants.",
        "steps": [
            {"id": "lh4-s1", "title": "Test Units 1–6 Assessments", "instruction": "Run Practice quizzes & review Landmark Codes inside Atlas.", "intuition": "Durable societies layer written rules, independent referees, clean ballot mechanics & broad economic inclusion together.", "takeaway": "Institutions—far more than geography alone—shape human prosperity.", "action": {"tab": "drills", "unitId": "lh1-ruleoflaw"}},
        ],
    },
]

LAWHIST_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "lh-q01", "unit_id": "lh1-ruleoflaw", "question": "What decisively distinguishes genuine 'Rule of Law' from mere 'Rule by Law'?", "options": ["Whether statutes are printed in Latin", "Whether the sovereign ruler and lawmakers themselves are bound equally under transparent, general, independently adjudicated law!", "Having the longest criminal code", "Abolishing all courts"], "correct_index": 1, "explanation": "Authoritarians rule BY statutes applied selectively to subjects; Rule of Law constrains state officials equally via independent courts."},
    {"id": "lh-q02", "unit_id": "lh1-ruleoflaw", "question": "Why is Clause 39 of the 1215 Magna Carta celebrated as a cornerstone of modern constitutionalism?", "options": ["It created proportional voting", "It forbade seizing, imprisoning, or outlawing free persons except by lawful judgment of peers or the law of the land (due process)!", "It founded maritime insurance", "It banned taxation permanently"], "correct_index": 1, "explanation": "Binding the King to legal process before punishment inaugurated habeas corpus and procedural due process."},
    {"id": "lh-q03", "unit_id": "lh2-constitutions", "question": "In Marbury v. Madison (1803), what structural power did the U.S. Supreme Court permanently cement?", "options": ["Presidential pocket vetoes", "Constitutional Judicial Review: courts strike down ordinary statutes violating the higher entrenched Constitution", "Treaty negotiation authority", "Tax collection"], "correct_index": 1, "explanation": "Chief Justice Marshall reasoned that when a statute conflicts with fundamental constitutional text, courts must uphold the Constitution."},
    {"id": "lh-q04", "unit_id": "lh2-constitutions", "question": "How do Parliamentary and Presidential democracies trade off executive effectiveness vs separation checks?", "options": ["Parliamentary fuses executive & legislative majorities (fast lawmaking, lower gridlock) while Presidential separates election cycles (extra veto gates, higher gridlock)", "Presidential has no courts", "Parliamentary forbids elections", "Both use identical veto rules"], "correct_index": 0, "explanation": "Staggered separate elections give presidential systems built-in veto players, whereas parliamentary cabinets fall via confidence votes."},
    {"id": "lh-q05", "unit_id": "lh3-voting", "question": "What does Arrow's Impossibility Theorem mathematically prove for 3+ candidates?", "options": ["Voting machines always miscount", "No ranked-ballot system can satisfy Non-Dictatorship, Pareto efficiency, Unrestricted Domain & Independence of Irrelevant Alternatives (IIA) simultaneously!", "Instant-Runoff never has spoilers", "Borda Count guarantees Condorcet winners"], "correct_index": 1, "explanation": "Every voting rule sacrifices at least one fairness property (e.g., Plurality breaks IIA via spoilers; Condorcet breaks transitivity via cycles)."},
    {"id": "lh-q06", "unit_id": "lh3-voting", "question": "How can Instant-Runoff Voting (IRV) fail to elect a true 'Condorcet Winner' who beats every rival 1-on-1?", "options": ["IRV misadds decimals", "Center-Squeeze: a widely acceptable moderate candidate with too few FIRST-place votes gets eliminated in Round 1 before transfer votes unlock!", "IRV ignores 1st-place votes", "IRV bans 2nd choices"], "correct_index": 1, "explanation": "Sequential bottom-elimination can eliminate compromise consensus candidates prematurely under high polarization."},
    {"id": "lh-q07", "unit_id": "lh4-law-econ", "question": "Under Ronald Coase's Theorem, when will private negotiation reach the socially efficient outcome REGARDLESS of who holds the initial legal right?", "options": ["Only when governments subsidize both sides", "Whenever property rights are clearly defined AND transaction/bargaining costs approach ZERO!", "Only in criminal trials", "Whenever transaction costs exceed $1,000"], "correct_index": 1, "explanation": "Zero-friction side payments let parties unlock mutual surplus cleanly; real-world high transaction costs make legal default rules decisive!"},
    {"id": "lh-q08", "unit_id": "lh4-law-econ", "question": "Under Judge Learned Hand's negligence formula (B < P · L), when is a party legally negligent for failing to install a precaution?", "options": ["Whenever burden B > L", "When precaution cost B is LESS than Probability of harm P multiplied by Loss magnitude L!", "Only when injury is intentional", "Whenever insurance exists"], "correct_index": 1, "explanation": "Refusing an inexpensive precaution ($40 filter) that avoids massive expected harm ($90 smoke damage) is socially inefficient and negligent."},
    {"id": "lh-q09", "unit_id": "lh5-institutions", "question": "According to Acemoglu & Robinson ('Why Nations Fail'), why did the 1688 Glorious Revolution spur sustained modern growth in England?", "options": ["England discovered huge gold mines", "Parliamentary constraints broke royal monopolies into pluralistic inclusive property rights & open patent innovation!", "Taxes fell to 0%", "Feudal serfdom tightened"], "correct_index": 1, "explanation": "Inclusive institutions let broad inventors keep returns without fear of arbitrary royal confiscation."},
    {"id": "lh-q10", "unit_id": "lh5-institutions", "question": "What did Nobel laureate Elinor Ostrom prove empirically against Hardin's fatalistic 'Tragedy of the Commons'?", "options": ["Every shared pasture collapses without privatization", "Local communities routinely self-govern common-pool fisheries/forests sustainably for centuries using clear boundaries, monitoring & graduated sanctions!", "Only national dictatorships save resources", "Users never communicate"], "correct_index": 1, "explanation": "Polycentric community institutions prevent free-riding reliably without requiring central state ownership or pure privatization."},
    {"id": "lh-q11", "unit_id": "lh6-intl-law", "question": "What core international principle did the 1648 Peace of Westphalia inaugurate?", "options": ["Global unitary parliament", "Territorial sovereign states holding equal legal standing and non-interference inside domestic borders", "Banning sovereign treaties", "Direct UN taxation"], "correct_index": 1, "explanation": "Westphalia ended Europe's Wars of Religion by anchoring international law in mutually recognized territorial state sovereignty."},
    {"id": "lh-q12", "unit_id": "lh6-intl-law", "question": "What defines a 'Jus Cogens' peremptory norm in international law (e.g., prohibitions on genocide, slavery & torture)?", "options": ["Optional trade tariffs", "Highest universal rules binding on ALL states that NO bilateral treaty may ever opt out of or override!", "Maritime shipping schedules", "Patent durations"], "correct_index": 1, "explanation": "Unlike ordinary treaties requiring state consent, jus cogens principles bind the entire international community irreversibly."},
]

LAWHIST_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "lh-rub-1", "unit_id": "lh3-voting", "topic": "Arrow's Impossibility & Comparing Electoral Rules", "prompt": "Explain why Plurality suffers the Spoiler Effect (failing IIA), how IRV and Condorcet improve upon it, and why Condorcet Cycles confirm Arrow's Impossibility Theorem.", "rubric_criteria": ["Defines Spoiler / IIA failure cleanly with a split-vote example", "Contrasts IRV sequential elimination (vulnerable to Center-Squeeze) against Condorcet pairwise comparison", "Explains intransitive cycle A > B > C > A confirming Arrow's impossibility across 3+ options"], "model_answer": "Under Plurality, two similar candidates split a majority so an unpopular third rival wins—violating Independence of Irrelevant Alternatives (IIA). IRV mitigates spoilers via instant transfers, yet can still drop a compromise candidate first ('center squeeze'). Condorcet pairwise tournaments directly check who beats every rival 1-on-1, but as Arrow proved, even pairwise majorities can cycle (A>B>C>A), forcing every voting system to trade off consistency axioms."},
    {"id": "lh-rub-2", "unit_id": "lh4-law-econ", "topic": "Coase Theorem Breakdown Under Real Transaction Friction", "prompt": "State Ronald Coase's zero-transaction-cost Invariance insight and explain why real-world transaction costs dictate assigning legal entitlements to the least-cost avoider.", "rubric_criteria": ["Explains invariant efficient outcome when bargaining cost = $0 regardless of initial right holder", "Identifies friction sources (dispersed victims, holdout monopolies, legal fees) blocking bargaining", "Concludes courts should place initial liability on the party able to abate harm cheapest"], "model_answer": "Coase showed that if a factory filter ($40) prevents $90 farm damage with $0 negotiation cost, the filter gets installed whether the factory owns the right to pollute (farm pays factory) or the farm owns clean air (factory buys filter). However, when 10,000 homeowners face collective-action and attorney costs >$50, private deals collapse. Courts therefore maximize welfare by assigning duties cleanly to the least-cost avoider."},
    {"id": "lh-rub-3", "unit_id": "lh2-constitutions", "topic": "Madisonian Veto Gates & Independent Judicial Review", "prompt": "Explain Federalist #51 ('Ambition must be made to counteract ambition'), contrast Presidential vs Parliamentary veto density, and evaluate why judicial tenure matters against rights curtailment.", "rubric_criteria": ["Connects multi-branch veto players to rights safeguard vs gridlock risk tradeoffs", "Explains how parliamentary fusion lowers gridlock while presidential separation increases institutional friction", "Explains why independent courts with tenure security enforce higher constitutional limits via judicial review"], "model_answer": "Madisonian constitutionalism replaces reliance on angelic rulers with structural veto gates: staggered chambers, presidential veto, and supermajority overrides raise the consensus bar required to abridge liberties—at the cost of higher policy gridlock compared to unified parliamentary cabinets. Crucially, independent courts backed by protected tenure ensure temporary bare majorities cannot rewrite core rules mid-game."},
    {"id": "lh-rub-4", "unit_id": "lh5-institutions", "topic": "Inclusive Growth Virtuous Circles vs Extractive Traps", "prompt": "Contrast Inclusive vs Extractive institutions across 100-year development trajectories and connect Acemoglu–Robinson's 'fear of creative destruction' to Ostrom's commons design principles.", "rubric_criteria": ["Defines inclusive (secure broad property + pluralistic political entry) vs extractive (narrow elite capture)", "Explains why extractive mobilization stalls without innovation ('fear of creative destruction')", "Highlights Ostrom's polycentric monitoring/sanctions solving commons overuse without central leviathans"], "model_answer": "Inclusive institutions spread secure property rights and rule of law broadly so everyday innovators capture gains—triggering Schumpeterian creative destruction that compounds GDP per capita cleanly across centuries. Extractive elites often suppress new technologies that threaten their political rents, stalling initial state-led spurts. At community scales, Elinor Ostrom showed nested boundaries, transparent monitoring, and graduated sanctions similarly sustain shared commons long-term."},
]

LAWHIST_SRS_CARDS: list[dict[str, str]] = [
    {"id": "law-srs-01", "unit_id": "lh1-ruleoflaw", "topic": "Rule of Law vs Rule by Law", "difficulty": "easy", "card_type": "Principle", "front": "What separates 'Rule of Law' from authoritarian 'Rule by Law'?", "back": "Rule OF Law binds the government & sovereign equally under general, transparent, independently adjudicated laws; Rule BY Law uses statutes selectively as state tools.", "hint": "Sovereign bound equally vs above", "formula_or_smiles": "Ruler Bound = Rule of Law"},
    {"id": "law-srs-02", "unit_id": "lh1-ruleoflaw", "topic": "Magna Carta Due Process (1215)", "difficulty": "easy", "card_type": "History", "front": "What enduring constitutional safeguard originated in Clause 39 of the 1215 Magna Carta?", "back": "Due process & Habeas Corpus: no free person shall be seized, imprisoned, or stripped of rights except by lawful judgment of peers or law of the land.", "hint": "Precursor to Due Process", "formula_or_smiles": "1215 Magna Carta Cl. 39"},
    {"id": "law-srs-03", "unit_id": "lh1-ruleoflaw", "topic": "Common Law vs Civil Law", "difficulty": "medium", "card_type": "Tradition", "front": "Contrast English Common Law (stare decisis) with Continental Civil Law traditions.", "back": "Common Law evolves via binding judicial precedent (stare decisis) case-by-case; Civil Law reasons primarily top-down from comprehensive legislative codes.", "hint": "Judge precedent vs Codified statute", "formula_or_smiles": "Precedent (Common) vs Code (Civil)"},
    {"id": "law-srs-04", "unit_id": "lh1-ruleoflaw", "topic": "Lon Fuller's Inner Morality of Law", "difficulty": "hard", "card_type": "Theory", "front": "Why do secret or retroactive laws violate basic legality even when passed formally?", "back": "People cannot obey rules they cannot know beforehand; genuine law must be public, prospective, clear, non-contradictory, and stable.", "hint": "Public + Prospective", "formula_or_smiles": "No Ex Post Facto / Secret Law"},
    {"id": "law-srs-05", "unit_id": "lh2-constitutions", "topic": "Federalist #51 Checks & Balances", "difficulty": "easy", "card_type": "Theory", "front": "Summarize James Madison's institutional logic in Federalist #51.", "back": "'Ambition must be made to counteract ambition'—dividing legislative, executive, and judicial authority turns mutual self-interest into constitutional guardrails.", "hint": "Mutual ambition counteracts power", "formula_or_smiles": "Ambition ↔ Ambition"},
    {"id": "law-srs-06", "unit_id": "lh2-constitutions", "topic": "Judicial Review (Marbury 1803)", "difficulty": "easy", "card_type": "Law", "front": "What constitutional mechanism empowers courts to void legislation contradicting higher fundamental law?", "back": "Judicial Review (cemented in Marbury v. Madison, 1803)—treating entrenched constitutions as superior law binding legislatures.", "hint": "Marbury v. Madison", "formula_or_smiles": "Constitution > Ordinary Statute"},
    {"id": "law-srs-07", "unit_id": "lh2-constitutions", "topic": "Veto Player Theory", "difficulty": "medium", "card_type": "Politics", "front": "As the number of independent Veto Players (Senate, President, Court) rises, how do Policy Stability and Rights Protection move?", "back": "Status-quo policy stability (and gridlock risk) rises sharply, blocking rapid tyrannical decrees AND rapid reform alike.", "hint": "More veto gates = higher status-quo lock", "formula_or_smiles": "↑Veto Players → ↑Stability / ↑Gridlock"},
    {"id": "law-srs-08", "unit_id": "lh2-constitutions", "topic": "Presidential vs Parliamentary Fusion", "difficulty": "medium", "card_type": "Compare", "front": "Compare Presidential separation of origin/survival against Parliamentary fusion.", "back": "Presidential elects Parliament & President independently for fixed terms (high veto separation). Parliamentary fuses Cabinet into lower-house majority (swift passage, confidence dismissal).", "hint": "Fixed split vs Confidence fusion", "formula_or_smiles": "Split Origin vs Cabinet Fusion"},
    {"id": "law-srs-09", "unit_id": "lh3-voting", "topic": "Condorcet Paradox Cycle", "difficulty": "easy", "card_type": "Voting", "front": "Show how 3 rational voters ranking (A>B>C), (B>C>A), (C>A>B) create a collective Condorcet Cycle.", "back": "A beats B (2–1), B beats C (2–1), yet C beats A (2–1)—rational individual preferences aggregate into an intransitive societal loop!", "hint": "A>B>C>A pairwise loop", "formula_or_smiles": "A > B > C > A (2/3 each)"},
    {"id": "law-srs-10", "unit_id": "lh3-voting", "topic": "Arrow's Impossibility Theorem", "difficulty": "medium", "card_type": "Theorem", "front": "State Kenneth Arrow's Nobel-winning Impossibility Theorem for ranked social choice (3+ candidates).", "back": "No ranked ballot aggregation satisfies Unrestricted Domain, Pareto efficiency, Non-Dictatorship, and Independence of Irrelevant Alternatives (IIA) simultaneously.", "hint": "No perfect ranked rule exists", "formula_or_smiles": "Arrow: 3+ Options → Axiom Conflict"},
    {"id": "law-srs-11", "unit_id": "lh3-voting", "topic": "Spoiler Effect & IIA", "difficulty": "easy", "card_type": "Voting", "front": "Why does Plurality voting suffer the Spoiler Effect (violating Independence of Irrelevant Alternatives)?", "back": "Adding a losing third candidate who shares voters with frontrunner B steals first-choice Plurality votes cleanly, handing victory to A even though majority prefers B>A.", "hint": "Third candidate splits majority", "formula_or_smiles": "Spoiler flips winner A↔B"},
    {"id": "law-srs-12", "unit_id": "lh3-voting", "topic": "Duverger's Law", "difficulty": "medium", "card_type": "Politics", "front": "What party-system outcome does Duverger's Law predict under Single-Member Plurality elections?", "back": "Strategic 'don't waste your vote' pressure + mechanical winner-take-all thresholds consolidate politics toward two dominant parties (whereas PR fosters multi-party coalitions).", "hint": "First-past-the-post → 2 parties", "formula_or_smiles": "SMP Plurality → 2-Party Convergence"},
    {"id": "law-srs-13", "unit_id": "lh4-law-econ", "topic": "Coase Theorem", "difficulty": "easy", "card_type": "Law & Econ", "front": "State the Coase Theorem carefully—including its critical zero-friction assumption.", "back": "If property rights are clear AND transaction costs equal ZERO, private bargaining yields the exact same Pareto-efficient resource outcome regardless of who holds the initial legal right!", "hint": "Invariant outcome at tx_cost = 0", "formula_or_smiles": "Tx Cost = 0 → Outcome Invariant"},
    {"id": "law-srs-14", "unit_id": "lh4-law-econ", "topic": "Transaction Cost Trap & Legal Defaults", "difficulty": "medium", "card_type": "Law & Econ", "front": "When real-world legal/coordination transaction costs are HIGH, who should courts assign initial liability/duties to?", "back": "Assign responsibility directly to the Least-Cost Avoider (e.g., factory installs $40 filter vs 5,000 scattered neighbors litigating), mimicking what zero-friction bargains would choose.", "hint": "Least-Cost Avoider", "formula_or_smiles": "High Tx → Pick Least-Cost Avoider"},
    {"id": "law-srs-15", "unit_id": "lh4-law-econ", "topic": "Learned Hand Negligence Formula", "difficulty": "easy", "card_type": "Tort Law", "front": "Write Judge Learned Hand's economic test for tort Negligence.", "back": "Duty breached whenever Burden of adequate precaution B < Probability P × Injury Severity L (B < P·L).", "hint": "Cost of safety < Expected harm", "formula_or_smiles": "Negligent iff B < P · L"},
    {"id": "law-srs-16", "unit_id": "lh4-law-econ", "topic": "Property Rules vs Liability Rules", "difficulty": "hard", "card_type": "Law & Econ", "front": "Distinguish Calabresi–Melamed Property Rules (injunctions) from Liability Rules (court-priced damages).", "back": "Property Rule bars taking without owner's voluntary price (great when tx cost low); Liability Rule allows taking upon paying court-assessed damages (stops holdout paralysis!).", "hint": "Consent vs Court-assessed fee", "formula_or_smiles": "Property=Injunction | Liability=Damages"},
    {"id": "law-srs-17", "unit_id": "lh5-institutions", "topic": "Inclusive vs Extractive Institutions", "difficulty": "easy", "card_type": "History", "front": "Contrast Inclusive vs Extractive economic institutions (Acemoglu & Robinson).", "back": "Inclusive: secure broad property, unbiased courts & open market/tech entry -> sustained innovation. Extractive: elite capture, forced rents & monopoly blocks -> long-run stagnation.", "hint": "Broad plural opportunity vs Narrow elite extraction", "formula_or_smiles": "Inclusive → Compound Innovation"},
    {"id": "law-srs-18", "unit_id": "lh5-institutions", "topic": "North–Weingast Credible Commitment", "difficulty": "medium", "card_type": "Econ History", "front": "Why did 1688 Parliament's veto power immediately slash British sovereign borrowing interest rates?", "back": "Monarchs couldn't unilaterally default without Parliamentary tax consent—creating Credible Commitment that turned sovereign debt & capital markets into reliable engines.", "hint": "Constrained crown = cheap sovereign credit", "formula_or_smiles": "Veto Limits Default → Lower Yield"},
    {"id": "law-srs-19", "unit_id": "lh5-institutions", "topic": "Elinor Ostrom's Commons Governance", "difficulty": "medium", "card_type": "Institutions", "front": "Name 3 core design principles Elinor Ostrom found behind long-lived self-governed Commons.", "back": "1) Clearly defined resource/user boundaries, 2) Participatory collective rule-making & transparent monitoring, 3) Graduated sanctions matching violation severity.", "hint": "Boundaries + Monitoring + Graduated Sanctions", "formula_or_smiles": "Polycentric Self-Governance"},
    {"id": "law-srs-20", "unit_id": "lh5-institutions", "topic": "Critical Junctures & Divergence", "difficulty": "medium", "card_type": "History", "front": "How did the 1348 Black Death produce opposite institutional outcomes in Western vs Eastern Europe?", "back": "Same demographic labor shortage met stronger towns/guilds in West (eroding serfdom into wages), while weaker West-style cities in East let lords impose the 'Second Serfdom'!", "hint": "Small prior institutional drift → huge divergence", "formula_or_smiles": "Shock × Small Prior Drift = Divergence"},
    {"id": "law-srs-21", "unit_id": "lh6-intl-law", "topic": "Peace of Westphalia (1648)", "difficulty": "easy", "card_type": "Intl Law", "front": "What bedrock legal doctrine of the modern nation-state emerged from the 1648 Peace of Westphalia?", "back": "Territorial state sovereignty: each state holds supreme domestic jurisdiction without external religious or imperial interference.", "hint": "1648 Sovereign Territoriality", "formula_or_smiles": "1648 Westphalia = State Sovereignty"},
    {"id": "law-srs-22", "unit_id": "lh6-intl-law", "topic": "Jus Cogens (Peremptory Norms)", "difficulty": "medium", "card_type": "Intl Law", "front": "How does Jus Cogens differ from an ordinary bilateral treaty?", "back": "Ordinary treaties bind only consenting signers; Jus Cogens rules (bans on genocide, slavery, aggression) override ANY conflicting treaty worldwide.", "hint": "Unwaivable supreme norms", "formula_or_smiles": "Jus Cogens > Any Treaty"},
    {"id": "law-srs-23", "unit_id": "lh6-intl-law", "topic": "Geneva Conventions & Jus in Bello", "difficulty": "easy", "card_type": "Intl Law", "front": "Distinguish Jus ad Bellum from Jus in Bello under international humanitarian law.", "back": "Jus ad Bellum governs WHEN force/war may lawfully start (UN Charter self-defense); Jus in Bello (Geneva) governs HOW war is fought cleanly (protecting civilians/POWs regardless of cause!).", "hint": "Triggering war vs Conduct during war", "formula_or_smiles": "ad Bellum (Why) vs in Bello (How)"},
    {"id": "law-srs-24", "unit_id": "lh6-intl-law", "topic": "Self-Enforcing Treaties & Reciprocity", "difficulty": "medium", "card_type": "Game Theory", "front": "Without a global police force, why do nations obey most trade, postal & aviation treaties reliably?", "back": "Repeated-game reciprocity, reputational credit borrowing costs & tit-for-tat tariff retaliation make compliance privately beneficial over time.", "hint": "Iterated reciprocity + reputation", "formula_or_smiles": "Compliance via Repeated Tit-for-Tat"},
]

LAWHIST_CODES: list[dict[str, str]] = [
    {"name": "Magna Carta Clause 39 (1215)", "value": "No arrest/seizure save by lawful judgment", "meaning": "Anchored Due Process and constrained royal taxation & arbitrary detention."},
    {"name": "Marbury v. Madison (1803)", "value": "Judicial Review Precedent", "meaning": "Empowered courts to strike statutes conflicting with entrenched constitutional charters."},
    {"name": "Arrow's Theorem (1951)", "value": "Impossibility over 3+ ranked options", "meaning": "Proved Plurality, IRV, Borda & Condorcet each sacrifice an intuitive fairness axiom."},
    {"name": "Coase Theorem (1960)", "value": "Zero Tx Friction → Invariant Efficiency", "meaning": "Exposed why transaction costs, not abstract rights alone, make law decisive."},
    {"name": "Peace of Westphalia (1648)", "value": "Equal Territorial State Sovereignty", "meaning": "Standardized modern interstate diplomacy, treaties & domestic non-interference."},
]

LAWHIST_PARADOXES: list[dict[str, str]] = [
    {"title": "Condorcet Voting Cycle", "paradox": "Every single voter ranks options coherently—yet society as a whole prefers A>B, B>C, AND C>A simultaneously!", "resolution": "Group preferences need not stay transitive even when individuals are rational—whoever controls the agenda sequence picks the winner!"},
    {"title": "Extractive Growth Can Boom Briefly Before Crashing", "paradox": "Authoritarian extractive states sometimes rack up rapid early industrialization spurts—so why don't they keep compounding forever?", "resolution": "Redirecting unused farm labor grows fast via raw mobilization, then crashes once creative destruction threatens ruling monopolies."},
    {"title": "Gridlock Protects Liberty Yet Delays Reform", "paradox": "Adding Senate/Court veto gates defends minority rights cleanly—yet freezes urgent crisis responses.", "resolution": "Mature constitutions calibrate veto points carefully alongside narrow, court-reviewable emergency sunsets."},
    {"title": "Weak International Sheriff vs High Treaty Compliance", "paradox": "With zero world police army, why do 99% of aviation, maritime, and trade contracts clear daily without war?", "resolution": "Iterated Tit-for-Tat reciprocity, arbitration sanctions & global bond market exclusion make cheating expensive."},
]

LAWHIST_PIONEERS: list[dict[str, str]] = [
    {"id": "montesquieu", "name": "Montesquieu", "era": "1689–1755", "tradition": "Constitutional Separation", "core_idea": "Mapped tri-partite legislative/executive/judicial balance inside 'The Spirit of the Laws' shaping modern republics."},
    {"id": "arrow", "name": "Kenneth Arrow", "era": "1921–2017", "tradition": "Social Choice Theory", "core_idea": "Proved Arrow's Impossibility Theorem uniting voting paradoxes, welfare economics & algorithmic governance."},
    {"id": "coase", "name": "Ronald Coase", "era": "1910–2013", "tradition": "Law & Economics", "core_idea": "Explained firms and property law cleanly through real-world transaction & bargaining friction."},
    {"id": "ostrom", "name": "Elinor Ostrom", "era": "1933–2012", "tradition": "Polycentric Commons", "core_idea": "First woman Nobel Economics laureate; proved 8 institutional rules sustain shared commons without privatization or Leviathans."},
    {"id": "acemoglu_robinson", "name": "Daron Acemoglu & James Robinson", "era": "2012–Present", "tradition": "Institutional Economic History", "core_idea": "Showed inclusive vs extractive rules—shaped at critical historical junctures—explain global prosperity divergence."},
]

LAWHIST_GLOSSARY: list[dict[str, str]] = [
    {"term": "Rule of Law", "category": "Jurisprudence", "intuition": "General public prospective law constraining state rulers equally alongside citizens via independent courts."},
    {"term": "Condorcet Winner", "category": "Voting Theory", "intuition": "Candidate who defeats every single rival head-to-head in pairwise majority votes (absent cyclic paradoxes)."},
    {"term": "Arrow's Impossibility Theorem", "category": "Social Choice", "intuition": "Mathematical proof that no ranked election rule over 3+ options avoids cycles, spoilers, and dictatorship simultaneously."},
    {"term": "Coase Theorem", "category": "Law & Economics", "intuition": "With zero transaction costs and clear rights, private bargaining reaches efficiency invariant to initial legal defaults."},
    {"term": "Inclusive Institutions", "category": "Economic History", "intuition": "Pluralistic legal rules protecting broad property, open innovation, and fair market entry cleanly."},
    {"term": "Jus Cogens", "category": "International Law", "intuition": "Peremptory universal human-rights norms binding on all nations irreversibly regardless of treaty consent."},
]

LAWHIST_LIBRARY: list[dict[str, str]] = [
    {"title": "Why Nations Fail", "author": "Daron Acemoglu & James A. Robinson", "category": "Institutional History", "why": "Compelling historical evidence linking inclusive vs extractive institutions across Nogales, Britain, Venice & China."},
    {"title": "The Spirit of the Laws", "author": "Charles de Montesquieu", "category": "Constitutional Classic", "why": "Blueprint behind separated powers, judicial independence & rule-of-law safeguards."},
    {"title": "Governing the Commons", "author": "Elinor Ostrom", "category": "Commons & Collective Action", "why": "Demolishes fatalism via field studies of Alpine pastures, irrigation canals & fisheries."},
    {"title": "The Federalist Papers (#10 & #51)", "author": "James Madison, Hamilton & Jay", "category": "Constitutional Design", "why": "Masterclass in controlling faction tyranny via scale and balanced veto counterweights."},
]


def get_full_lawhist_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "lawhist",
        "title": "World History, Law & Institutions",
        "subtitle": "Rule of Law, Constitutional Veto Checks, Voting Paradoxes, Coase Theorem & Institutional Growth",
        "units": LAWHIST_UNITS,
        "labs": LAWHIST_LABS,
        "quiz_questions": LAWHIST_QUIZ_QUESTIONS,
        "rubric_challenges": LAWHIST_RUBRIC_CHALLENGES,
        "srs_cards": LAWHIST_SRS_CARDS,
        "glossary": LAWHIST_GLOSSARY,
        "codes": LAWHIST_CODES,
        "paradoxes": LAWHIST_PARADOXES,
        "pioneers": LAWHIST_PIONEERS,
        "library": LAWHIST_LIBRARY,
    }
