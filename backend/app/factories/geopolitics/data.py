"""Curriculum units, guided labs, quiz bank, rubric challenges, atlas, glossary & SRS cards for Systems & Geopolitics."""

from __future__ import annotations

from typing import Any

GEOPOLITICS_UNITS: list[dict[str, Any]] = [
    {
        "id": "geo1-chokepoints",
        "code": "Unit 1",
        "title": "Geography, Rivers & Maritime Chokepoints",
        "subtitle": "Why Sea Freight Costs 20x Less Than Overland Trucking & Concentrates at Narrow Straits",
        "duration_min": 20,
        "accent": "#fb923c",
        "description": "Navigable rivers and narrow straits (Malacca, Suez, Hormuz, Panama) concentrate global commerce onto thin bottlenecks.",
        "key_concepts": ["Maritime Cost Edge", "Suez & Malacca", "Strait of Hormuz", "Navigable Basins", "Reroute Latency"],
    },
    {
        "id": "geo2-trade",
        "code": "Unit 2",
        "title": "Trade Networks & Comparative Advantage",
        "subtitle": "Silk Roads, Silver Flows & Why Specialized Networks Beat Autarky Until Shocks Hit",
        "duration_min": 20,
        "accent": "#f59e0b",
        "description": "Cross-regional exchange creates mutual wealth through specialization, yet tightly coupled hubs propagate tariffs and shortages fast.",
        "key_concepts": ["Comparative Advantage", "Hub-and-Spoke Trade", "Tariff Friction", "Efficiency vs Resilience", "Friendshoring"],
    },
    {
        "id": "geo3-empires",
        "code": "Unit 3",
        "title": "Fiscal-Military States & Imperial Overstretch",
        "subtitle": "Paul Kennedy's Law: Why Logistics & Garrison Bills Outgrow Empire Borders",
        "duration_min": 22,
        "accent": "#ef4444",
        "description": "Tax yields grow sub-linearly with distance while garrison logistics compound superlinearly along stretched frontiers (Rome, Ming, Spain).",
        "key_concepts": ["Imperial Overstretch", "Loss-of-Strength Gradient", "Fiscal Capacity", "Coin Debasement", "Frontier Cost Curve"],
    },
    {
        "id": "geo4-alliances",
        "code": "Unit 4",
        "title": "Balance of Power & Alliance Cascades",
        "subtitle": "Balancing vs. Bandwagoning & How Rigid Mobilization Timetables Sparked 1914",
        "duration_min": 20,
        "accent": "#8b5cf6",
        "description": "Tripolar and multipolar systems create subtle coalition math where one rigid defensive treaty turns a local crisis continental.",
        "key_concepts": ["Balancing Coalition", "Chain-Ganging", "Buck-Passing", "July 1914 Timetables", "Bipolar vs Multipolar"],
    },
    {
        "id": "geo5-deterrence",
        "code": "Unit 5",
        "title": "Deterrence, Signaling & Thucydides Traps",
        "subtitle": "Breaking the Security Dilemma With Costly Signals & Face-Saving Off-Ramps",
        "duration_min": 22,
        "accent": "#06b6d4",
        "description": "When defensive preparations look identical to offensive buildup, rising vs established powers risk spirals unless hotlines and redlines clarify intent.",
        "key_concepts": ["Security Dilemma", "Thucydides Trap", "Costly Signaling", "Crisis Hotlines", "Face-Saving Off-Ramps"],
    },
    {
        "id": "geo6-supply",
        "code": "Unit 6",
        "title": "Energy, Semiconductors & Modern Supply Chains",
        "subtitle": "EUV Lithography, Critical Minerals & Geopolitical Chokepoints Beyond Water",
        "duration_min": 20,
        "accent": "#10b981",
        "description": "Modern geopolitics extends maritime chokepoint logic into precision manufacturing hubs, subsea fiber cables, and energy grid corridors.",
        "key_concepts": ["Semiconductor Bottlenecks", "Critical Minerals", "Subsea Cables", "Strategic Reserves", "Dual-Use Tech"],
    },
]

GEOPOLITICS_LABS: list[dict[str, Any]] = [
    {
        "id": "glab-1-chokepoints",
        "unit_id": "geo1-chokepoints",
        "title": "Lab 1 · Block Suez & Malacca Live",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Block maritime straits and watch transit days and freight multipliers surge.",
        "steps": [
            {"id": "gl1-s1", "title": "Inspect Open Global Baseline", "instruction": "Open Maritime Chokepoint Lab with all 5 straits open.", "intuition": "Nominal shipping keeps resilience near 98/100.", "takeaway": "Low friction relies invisibly on open canal/strait transit.", "action": {"tab": "trade-lab", "blockedPoints": [], "tariffPct": 5}},
            {"id": "gl1-s2", "title": "Block Suez Canal (+14d Detour)", "instruction": "Toggle Suez Canal closed to route vessels around the Cape of Good Hope.", "intuition": "Every container tied up for 14 extra days effectively shrinks global fleet capacity.", "takeaway": "Time delays multiply freight spot prices faster than distance alone.", "action": {"tab": "trade-lab", "blockedPoints": ["suez"], "tariffPct": 5}},
            {"id": "gl1-s3", "title": "Dual Chokepoint Shock (Suez + Malacca)", "instruction": "Close both Suez and Malacca to stress-test global supply resilience.", "intuition": "Combined East–West corridor congestion hits resilience sharply (< 55/100).", "takeaway": "Redundant overland/alt-strait corridors stabilize supply networks.", "action": {"tab": "trade-lab", "blockedPoints": ["suez", "malacca"], "tariffPct": 10}},
        ],
    },
    {
        "id": "glab-2-trade",
        "unit_id": "geo2-trade",
        "title": "Lab 2 · Efficiency vs. Resilience Trade-Off",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Measure how tariff barriers stack atop chokepoint shipping costs.",
        "steps": [
            {"id": "gl2-s1", "title": "Sweep Tariff Friction to 35%", "instruction": "Slide Tariff Friction up to 35% in Chokepoint Trade Lab.", "intuition": "Tariffs tax cross-border efficiency without blocking water lanes.", "takeaway": "Policy friction compounds shipping disruption non-linearly.", "action": {"tab": "trade-lab", "blockedPoints": ["hormuz"], "tariffPct": 35}},
            {"id": "gl2-s2", "title": "Inspect Trade Reference Table", "instruction": "Review Chokepoint shares inside the Atlas.", "intuition": "Malacca and Hormuz carry nearly half of global seaborne energy/trade.", "takeaway": "Geography concentrates network centrality into tiny sea lanes.", "action": {"tab": "atlas", "atlasSection": "chokepoints"}},
            {"id": "gl2-s3", "title": "Read Ch. 2 on Trade Networks", "instruction": "Explore why specialization works until hub shocks cascade.", "intuition": "Single-source efficiency optimizes unit cost while elevating tail fragility.", "takeaway": "Buffers (inventories, multi-sourcing) buy resilience cleanly.", "action": {"tab": "codex", "codexUnitId": "geo2-trade"}},
        ],
    },
    {
        "id": "glab-3-overstretch",
        "unit_id": "geo3-empires",
        "title": "Lab 3 · Hit the Imperial Overstretch Cliff",
        "difficulty": "Core",
        "duration_min": 12,
        "goal": "Expand imperial radius past the optimal frontier and watch fiscal surplus flip into deficit.",
        "steps": [
            {"id": "gl3-s1", "title": "Check Compact Core Surplus", "instruction": "Set Radius Scale = 1.0 in Imperial Overstretch Lab.", "intuition": "A compact fertile core yields strong surplus above border upkeep.", "takeaway": "Healthy empires sit to the left of the cost-revenue crossover.", "action": {"tab": "empire-lab", "empirePreset": {"radius_scale": 1.0, "tax_rate_pct": 22, "frontier_threat": 40}}},
            {"id": "gl3-s2", "title": "Over-Expand to Radius 2.3", "instruction": "Push Territorial Radius to 2.3 and observe Logistics Curve cross Revenue.", "intuition": "Distant provinces pay thin taxes after governors & supply wagons eat their cut.", "takeaway": "Beyond optimal radius, every added mile weakens core stability!", "action": {"tab": "empire-lab", "empirePreset": {"radius_scale": 2.3, "tax_rate_pct": 22, "frontier_threat": 60}}},
            {"id": "gl3-s3", "title": "Test Heavy Tax Extraction (45%)", "instruction": "Raise Tax Rate past 45% to watch diminishing Laffer returns.", "intuition": "Over-taxing core merchants shrinks the tax base through flight and revolt.", "takeaway": "Sustainable states require productive cores, never pure coercion.", "action": {"tab": "empire-lab", "empirePreset": {"radius_scale": 1.6, "tax_rate_pct": 45, "frontier_threat": 50}}},
        ],
    },
    {
        "id": "glab-4-alliances",
        "unit_id": "geo4-alliances",
        "title": "Lab 4 · Compare 1914 vs. 1962 Alliance Math",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Contrast rigid alliance chain-ganging against clear crisis backchannels.",
        "steps": [
            {"id": "gl4-s1", "title": "Load 1914 July Crisis Scenario", "instruction": "Click the 1914 July Crisis preset inside Deterrence Lab.", "intuition": "High arms reactivity + blurred redlines + weak diplomacy drive risk > 75%.", "takeaway": "Rigid mobilization schedules trap leaders before diplomats react.", "action": {"tab": "deterrence-lab", "deterrencePreset": "1914"}},
            {"id": "gl4-s2", "title": "Switch to 1962 Cuban De-escalation", "instruction": "Click the 1962 Cuban De-escalation preset and inspect the drop in risk.", "intuition": "Direct backchannels + clear redlines + face-saving trade turn spirals around.", "takeaway": "Giving an adversary a dignified exit lowers catastrophe odds dramatically.", "action": {"tab": "deterrence-lab", "deterrencePreset": "1962"}},
            {"id": "gl4-s3", "title": "Inspect Alliance Cycles in Codex", "instruction": "Read Ch. 4 on Balancing vs Buck-Passing coalitions.", "intuition": "States balance against rising hegemons unless collective-action delays split them.", "takeaway": "Alliance design either stabilizes deterrence or automates escalation.", "action": {"tab": "codex", "codexUnitId": "geo4-alliances"}},
        ],
    },
    {
        "id": "glab-5-deterrence",
        "unit_id": "geo5-deterrence",
        "title": "Lab 5 · Defuse the Security Dilemma",
        "difficulty": "Intermediate",
        "duration_min": 10,
        "goal": "Tune Signaling Clarity and Diplomatic Off-Ramps while growth gaps remain high.",
        "steps": [
            {"id": "gl5-s1", "title": "Fix Clear Redlines", "instruction": "Raise Signaling Clarity from 30 to 85 while holding Growth Gap at 70.", "intuition": "Ambiguity invites miscalculation; clear verifiable limits reduce surprise fear.", "takeaway": "Deterrence works best when redlines are narrow, public, and credible.", "action": {"tab": "deterrence-lab", "deterrencePreset": "balanced"}},
            {"id": "gl5-s2", "title": "Quiz on Thucydides Traps", "instruction": "Complete Unit 5 questions inside Proving Grounds.", "intuition": "Rapid power shifts raise fear—war is never automatic when diplomacy stays open.", "takeaway": "Structural pressure creates risk; leadership choices decide outcome.", "action": {"tab": "drills", "unitId": "geo5-deterrence"}},
            {"id": "gl5-s3", "title": "Explore Atlas Strategy Grid", "instruction": "Review Costly Signals vs Cheap Talk in Strategy Atlas.", "intuition": "Cheap words convince nobody; observable constraints prove restraint.", "takeaway": "Institutional verification turns promises into durable stability.", "action": {"tab": "atlas", "atlasSection": "strategy"}},
        ],
    },
    {
        "id": "glab-6-supply",
        "unit_id": "geo6-supply",
        "title": "Lab 6 · Modern Tech & Mineral Chokepoints",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Connect classic sea chokepoints to modern EUV lithography, neon, and energy corridors.",
        "steps": [
            {"id": "gl6-s1", "title": "Read Ch. 6 on Semiconductor Bottlenecks", "instruction": "Open Codex Ch. 6 to map EUV, foundry, and mineral nodes.", "intuition": "One single cleanroom specialty factory can mimic an ancient mountain pass.", "takeaway": "Modern supply chains replaced geographic monopolies with precision-tech monopolies.", "action": {"tab": "codex", "codexUnitId": "geo6-supply"}},
            {"id": "gl6-s2", "title": "Audit Real Trade Decisions in Decision Forge", "instruction": "Consider how strategic stockpiles change expected utility.", "intuition": "Just-in-time maximizes calm-year ROI; just-in-case buys tail survival.", "takeaway": "Optimal resilience balances inventory holding cost against disruption exposure.", "action": {"tab": "atlas", "tutorTopic": "Semiconductor Geopolitics", "tutorPrompt": "Why do single-node industrial chokepoints behave like modern Straits of Malacca?"}},
            {"id": "gl6-s3", "title": "Complete Systems History Drills", "instruction": "Finish the Unit 6 check in Proving Grounds.", "intuition": "Seeing history through logistics and incentives unifies eras seamlessly.", "takeaway": "Systems constraints endure even as technologies change completely.", "action": {"tab": "drills", "unitId": "geo6-supply"}},
        ],
    },
]

GEOPOLITICS_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "geo-q1", "unit_id": "geo1-chokepoints", "question": "Blocking the Suez Canal forces Europe–Asia container ships to reroute via:", "options": ["Panama Canal", "Cape of Good Hope around southern Africa (+10–14 days)", "Bosporus Strait", "St. Lawrence Seaway"], "correct_index": 1, "explanation": "Rounding Africa adds ~3,500–6,000 nautical miles and roughly 10–14 transit days."},
    {"id": "geo-q2", "unit_id": "geo1-chokepoints", "question": "Why have navigable rivers and coasts historically hosted wealthier states than landlocked mountain interiors?", "options": ["Higher rainfall", "Water transport moves bulk cargo ~10–20x cheaper per ton-mile than overland pack/road haulage", "Better soil color", "Lack of winter"], "correct_index": 1, "explanation": "Low friction on water binds broad agricultural markets and tax bases into unified economies."},
    {"id": "geo-q3", "unit_id": "geo2-trade", "question": "In global trade networks, shifting strictly to ultra-lean 'Just-in-Time' single-sourcing improves:", "options": ["Shock resilience", "Unit cost efficiency in calm periods, while amplifying cascade fragility during shocks", "Military manpower", "Currency gold backing"], "correct_index": 1, "explanation": "Thin buffers maximize short-term return on capital while sacrificing surge slack."},
    {"id": "geo-q4", "unit_id": "geo2-trade", "question": "Why does comparative advantage encourage specialization even if one country can make everything cheaply?", "options": ["Taxes forbid imports", "Relative opportunity cost favors trading what each produces with lowest foregone output", "Ships must stay balanced", "Gold requires trade"], "correct_index": 1, "explanation": "Ricardo showed mutual gains come from differing relative opportunity costs, not absolute advantage."},
    {"id": "geo-q5", "unit_id": "geo3-empires", "question": "Paul Kennedy's 'Imperial Overstretch' occurs when:", "options": ["Citizens learn too many languages", "Superlinear garrison, frontier & logistics costs exceed sub-linear core tax capacity", "Navy ships become too fast", "Peace treaties last too long"], "correct_index": 1, "explanation": "Force-projection power decays with distance (loss-of-strength gradient) while military obligations compound."},
    {"id": "geo-q6", "unit_id": "geo3-empires", "question": "How did historic overstretched empires repeatedly attempt to plug chronic fiscal deficits (often worsening inflation)?", "options": ["Cutting army size peacefully immediately", "Coin debasement / currency printing without productivity backing", "Freeing all tariffs", "Building canals across deserts"], "correct_index": 1, "explanation": "From late Rome to early modern Spain, debasing silver coins bridged payroll briefly before triggering inflation spirals."},
    {"id": "geo-q7", "unit_id": "geo4-alliances", "question": "In July 1914, what alliance dynamic turned a regional Balkan assassination into World War I?", "options": ["Buck-passing isolation", "Chain-ganging via rigid offensive rail mobilization timetables", "Complete naval blockade", "Nuclear deterrence"], "correct_index": 1, "explanation": "Interlocking treaties and mobilization-equals-war railway schedules left diplomats zero buffer time."},
    {"id": "geo-q8", "unit_id": "geo4-alliances", "question": "What does 'Balancing' mean in realist international systems?", "options": ["Equalizing trade tariffs daily", "Smaller/rival powers teaming up against the strongest threatening hegemon", "Splitting oceans in half", "Joining the strongest winner"], "correct_index": 1, "explanation": "States coalesce against concentrated power to preserve autonomy (unlike weaker 'bandwagoning')."},
    {"id": "geo-q9", "unit_id": "geo5-deterrence", "question": "What drives the 'Security Dilemma' between two cautious rivals?", "options": ["Lack of maps", "One side's defensive armor or missiles look offensive to the other, triggering mutual arms spirals", "Excess diplomatic hotlines", "Overproduction of grain"], "correct_index": 1, "explanation": "When defensive and offensive capabilities look indistinguishable, mutual fear raises threat without ill intent."},
    {"id": "geo-q10", "unit_id": "geo5-deterrence", "question": "Which combination best helped defuse the 1962 Cuban Missile Crisis vs the 1914 July Crisis?", "options": ["Secret mobilization timetables", "Direct backchannel communication, clear redlines, and a face-saving mutual concession", "Zero diplomacy and public ultimatums only", "Closing all embassies"], "correct_index": 1, "explanation": "Kennedy and Khrushchev used private backchannels and reciprocal concessions to step back from escalation."},
    {"id": "geo-q11", "unit_id": "geo6-supply", "question": "Why are cutting-edge semiconductor supply chains compared to maritime chokepoints?", "options": ["Chips only travel by sailboat", "Extreme concentration of EUV lithography machines and leading-edge fabs in just a handful of cities", "Silicon is rarer than gold", "Servers run on crude oil"], "correct_index": 1, "explanation": "A single company's EUV mirrors or one island's fab share creates tight network bottlenecks."},
    {"id": "geo-q12", "unit_id": "geo6-supply", "question": "Strategic petroleum and mineral stockpiles function inside national systems primarily as:", "options": ["Permanent consumer price controls", "Surge buffers buying time to adapt routes and production during acute disruptions", "Export tariffs", "Military weapons"], "correct_index": 1, "explanation": "Reserves convert brittle just-in-time dependency into survivable adaptation windows."},
]

GEOPOLITICS_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "geo-rub1", "topic": "Maritime Chokepoint Leverage", "prompt": "Explain why disrupting one 20-mile strait can raise inflation across continents far from the conflict.", "rubric_criteria": ["Low sea vs land freight ratio", "Forced multi-week reroutes absorb vessel capacity", "Insurance + energy/component ripple across supply chains"], "model_answer": "Global bulk goods depend on narrow straits like Suez or Malacca; closing one forces ~2-week detours around continents, tying up ~15–25% of effective fleet capacity while spiking marine insurance and downstream manufacturing wait times."},
    {"id": "geo-rub2", "topic": "Comparative Advantage vs Fragility", "prompt": "How do you balance pure cost-minimization against geopolitical supply-chain resilience?", "rubric_criteria": ["Cost-efficiency of geographic concentration", "Tail-risk exposure to disruption", "Buffers via multi-sourcing or strategic reserves"], "model_answer": "Concentrating production in one lowest-cost cluster maximizes calm-year margins but invites catastrophic single-point failure; adding 'China+1' or regional redundancy + buffers trades small unit cost for system survival."},
    {"id": "geo-rub3", "topic": "Imperial Overstretch Curve", "prompt": "Why does conquering distant frontier provinces often weaken rather than strengthen an empire's budget?", "rubric_criteria": ["Loss-of-strength gradient with distance", "Superlinear garrison/logistics upkeep", "Diminishing net tax yield after local friction"], "model_answer": "While productive core provinces generate strong net tax surpluses, distant frontiers cost exponentially more to supply and defend than they yield in net taxes, turning expansion fiscal-negative."},
    {"id": "geo-rub4", "topic": "1914 Chain-Ganging", "prompt": "Why do rigid automatic alliance commitments increase systemic war risk during local crises?", "rubric_criteria": ["Local dispute escalates automatically", "Loss of diplomatic buffer / time pressure", "Contrast with flexible or conditional guarantees"], "model_answer": "Automatic mobilization treaties force major powers to back reckless allies or fear losing an unrecoverable first-mover timetable, compressing weeks of diplomacy into hours."},
    {"id": "geo-rub5", "topic": "Defusing Thucydides Traps", "prompt": "What structural steps prevent rising-vs-established power rivalry from collapsing into war?", "rubric_criteria": ["Address Security Dilemma misperception", "Maintain high-bandwidth backchannels / hotlines", "Design costly credible signals & face-saving off-ramps"], "model_answer": "Clearly distinguishing defensive boundaries, preserving private high-level channels, and building institutional trade/verification guardrails let both powers compete safely without accidental escalation."},
    {"id": "geo-rub6", "topic": "Tech & Mineral Chokepoints", "prompt": "Compare an ancient maritime chokepoint (like Constantinople/Malacca) to a modern semiconductor chokepoint.", "rubric_criteria": ["Single narrow node carrying global dependence", "Asymmetric leverage vs vulnerability", "Resilience requires expensive multi-year diversification"], "model_answer": "Just as control over narrow straits taxed medieval trade, monopolies over EUV optics or advanced packaging create choke leverage today—taking years and billions in capex to duplicate safely."},
]

GEOPOLITICS_GLOSSARY: list[dict[str, str]] = [
    {"term": "Maritime Chokepoint", "category": "Geography", "intuition": "Narrow sea lane (Suez, Malacca, Hormuz, Panama) carrying disproportionate global freight."},
    {"term": "Loss-of-Strength Gradient", "category": "Logistics", "intuition": "Kenneth Boulding's law: military and administrative power decays steeply with distance from core."},
    {"term": "Imperial Overstretch", "category": "History", "intuition": "Paul Kennedy's trap where distant security commitments exceed sustainable core economic output."},
    {"term": "Fiscal-Military State", "category": "Systems", "intuition": "Taxation, sovereign bond credit, and logistics machinery financing sustained naval/land power."},
    {"term": "Comparative Advantage", "category": "Trade", "intuition": "Focusing on goods with lowest relative opportunity cost so bilateral exchange creates surplus."},
    {"term": "Just-in-Time vs Resilience", "category": "Supply Chain", "intuition": "Trading zero-inventory efficiency for strategic buffers against shocks."},
    {"term": "Friendshoring", "category": "Supply Chain", "intuition": "Relocating critical factories into politically aligned partner nations despite higher labor cost."},
    {"term": "Balancing", "category": "Alliances", "intuition": "Coalition formation by rival states to counter a rising dominant power."},
    {"term": "Bandwagoning", "category": "Alliances", "intuition": "Aligning with a stronger threatening power rather than uniting against it."},
    {"term": "Chain-Ganging", "category": "Alliances", "intuition": "Tight treaties dragging major powers into reckless allies' local conflicts."},
    {"term": "Buck-Passing", "category": "Alliances", "intuition": "Waiting for another rival to pay the blood/treasure cost of checking an aggressor."},
    {"term": "Security Dilemma", "category": "Deterrence", "intuition": "Defensive moves by State A threaten State B, sparking arms races neither wanted."},
    {"term": "Thucydides Trap", "category": "Deterrence", "intuition": "Structural stress when a rising challenger threatens an established power's primacy."},
    {"term": "Costly Signaling", "category": "Strategy", "intuition": "Actions hard to fake (deployed assets, verifiable treaties) proving genuine resolve or restraint."},
    {"term": "Strategic Off-Ramp", "category": "Diplomacy", "intuition": "Face-saving mutual concession allowing rivals to exit crises without domestic humiliation."},
    {"term": "Deterrence by Denial", "category": "Strategy", "intuition": "Making aggression physically unlikely to succeed quickly, reducing temptation."},
    {"term": "Heartland vs Rimland", "category": "Geography", "intuition": "Mackinder/Spykman contrast between Eurasian interior rail vs coastal maritime trade belts."},
    {"term": "Subsea Cable Chokepoint", "category": "Modern", "intuition": "Narrow coastal landing corridors (Red Sea, Luzon, Atlantic) carrying >95% of internet traffic."},
    {"term": "Strategic Reserve", "category": "Resilience", "intuition": "Stockpiled fuel, grain, or chips buying adaptation time during acute cutoff shocks."},
    {"term": "Coin Debasement", "category": "Fiscal", "intuition": "Shrinking precious-metal content in money to stretch payroll, fueling historical inflation."},
]

GEOPOLITICS_ATLAS: dict[str, Any] = {
    "chokepoints": [
        {"strait": "Strait of Malacca", "share": "~25% global trade", "detour": "Lombok/Sunda (+11 days)"},
        {"strait": "Strait of Hormuz", "share": "~20% global oil/LNG", "detour": "Limited overland pipelines"},
        {"strait": "Suez Canal", "share": "~12% global trade", "detour": "Cape of Good Hope (+14 days)"},
        {"strait": "Panama Canal", "share": "~6% global trade", "detour": "Cape Horn / US rail (+16 days)"},
    ],
    "cycles": [
        {"era": "Late Roman Empire", "trigger": "Frontier expansion + silver denarius debasement", "lesson": "Logistics > core tax base"},
        {"era": "16th–17th C. Spain", "trigger": "Multi-front wars outpacing New World silver", "lesson": "Debt defaults crush credit"},
        {"era": "July 1914 Europe", "trigger": "Rigid mobilization rail plans + chain-ganging", "lesson": "Time compression kills diplomacy"},
        {"era": "October 1962", "trigger": "Hotline backchannels + reciprocal concessions", "lesson": "Clear signals + off-ramps work"},
    ],
    "strategy": [
        {"lever": "Clear Redlines", "role": "Prevents accidental miscalculation", "cost": "Needs credible enforcement"},
        {"lever": "Hotlines & Backchannels", "role": "Separates signaling from panic", "cost": "Requires calm domestic politics"},
        {"lever": "Supply Redundancy", "role": "Neutralizes single-strait coercion", "cost": "Higher baseline inventory cost"},
    ],
}

GEOPOLITICS_SRS_CARDS: list[dict[str, Any]] = [
    {"id": f"geo-srs-{i+1}", "unit_id": u_id, "topic": topic, "difficulty": diff, "card_type": "concept", "front": front, "back": back, "hint": hint, "formula_or_smiles": formula}
    for i, (u_id, topic, diff, front, back, hint, formula) in enumerate([
        ("geo1-chokepoints", "Maritime Freight Edge", "foundational", "Roughly how much cheaper is deep-sea container shipping per ton-mile than overland trucking?", "~10–20x cheaper—making oceans global highways rather than barriers.", "Low water drag vs road fuel.", "Water << Rail << Road"),
        ("geo1-chokepoints", "Suez Detour Cost", "foundational", "What happens to shipping capacity when ships skip Suez for the Cape of Good Hope?", "Adding ~14 extra days per trip locks up vessels longer, shrinking effective fleet supply.", "Fleet capacity ~ Trips/yr.", "+14 days detour"),
        ("geo1-chokepoints", "Strait of Malacca", "core", "Why is the narrow Strait of Malacca critical to East Asian economies?", "~25% of global trade and most Persian Gulf energy bound for East Asia funnels through it.", "Indian Ocean <-> Pacific.", "~25% global seaborne"),
        ("geo1-chokepoints", "Hormuz Energy", "core", "Roughly what share of global seaborne petroleum/LNG transits the Strait of Hormuz?", "~20%, with limited pipeline bypass capacity.", "Persian Gulf exit.", "~20% global oil/LNG"),
        ("geo2-trade", "Comparative Advantage", "core", "What determines profitable trade specialization under Ricardo's rule?", "Lowest relative opportunity cost—even if one partner leads in absolute productivity.", "Relative vs absolute edge.", "min Opportunity Cost"),
        ("geo2-trade", "Just-in-Time Fragility", "core", "Why do ultra-lean supply chains amplify minor port closures into empty shelves?", "Zero buffer inventory transmits delay pulses straight downstream.", "Slack absorbs variance.", "JIT Cost < Buffer Survival"),
        ("geo2-trade", "Hub Vulnerability", "foundational", "Why can taxing or sanctioning one upstream hub break global production?", "Scale-free networks concentrate specialized inputs in very few hubs.", "High betweenness centrality.", "Hub-and-Spoke Risk"),
        ("geo2-trade", "Friendshoring Trade-off", "core", "What cost does friendshoring accept in exchange for supply security?", "Higher unit costs and duplicated capex in exchange for political reliability.", "Efficiency vs resilience.", "Cost up / Tail Risk down"),
        ("geo3-empires", "Imperial Overstretch", "core", "Define Paul Kennedy's Imperial Overstretch.", "External military/garrison commitments expanding faster than the productive core economy can fund.", "Logistics outruns GDP.", "Cost(R^2.2) > Rev(R^1.3)"),
        ("geo3-empires", "Loss-of-Strength Gradient", "core", "How does a state's military power scale as operations move farther from home?", "Decays steeply due to fuel, food, spares, and vulnerable supply tails.", "Boulding's spatial law.", "Power ~ 1 / Distance"),
        ("geo3-empires", "Tax Elasticity Limit", "core", "Why can't an overstretched state endlessly hike taxes to pay frontier armies?", "High coercive taxation shrinks commerce and sparks tax flight or rebellion.", "Productive base erodes.", "Laffer Tax Limit"),
        ("geo3-empires", "Fiscal-Military Engine", "foundational", "Why did 18th-century Britain outlast larger rivals fiscally?", "Transparent Parliament taxes + Bank of England sovereign bonds kept borrowing cheap.", "Credit trust beats bullion.", "Low Yield Debt Capacity"),
        ("geo4-alliances", "Chain-Ganging", "core", "How does chain-ganging turn a minor ally's gamble into great-power war?", "Tight unconditional treaties force patrons to back allies for fear of alliance collapse.", "1914 Serbia–Austria–Russia.", "Rigid Pact Cascade"),
        ("geo4-alliances", "Buck-Passing", "core", "What is buck-passing in multipolar politics?", "Hopeful waiting for another neighbor to stop a rising aggressor first.", "1930s Europe paralysis.", "Collective Action Delay"),
        ("geo4-alliances", "Balancing vs Bandwagoning", "foundational", "How do threatened powers typically react under classic Balance-of-Power dynamics?", "They coalesce (balance) against the strongest rising threat rather than surrendering to it.", "Preserve independence.", "Coalition checks Hegemon"),
        ("geo4-alliances", "Mobilization Trap", "core", "Why did 1914 European rail mobilization schedules accelerate war?", "Once mobilization started, pausing looked like losing first-strike frontier advantage.", "Zero pause button.", "Offense-Dominant Fear"),
        ("geo5-deterrence", "Security Dilemma", "core", "Why can purely defensive weapons still trigger an arms race?", "Rivals cannot verify benign intent when weapons look identical to offensive buildup.", "Uncertainty + Anarchy.", "Def_A looks like Off_A"),
        ("geo5-deterrence", "Thucydides Trap", "foundational", "What two shifts create Thucydides' classical conflict danger?", "Rapid growth in a rising power paired with acute status/security anxiety in the incumbent.", "Athenian rise vs Spartan fear.", "Power Parity Transition"),
        ("geo5-deterrence", "Costly Signaling", "core", "Why do 'costly signals' stabilize crises better than press statements?", "Sunk commitments or verifiable constraints cannot be faked cheaply.", "Separates resolve from bluff.", "Credible Cost > Cheap Talk"),
        ("geo5-deterrence", "Face-Saving Off-Ramp", "core", "Why did private concessions in 1962 (Jupiter missiles in Turkey) resolve Cuba peacefully?", "It let Khrushchev exit without total domestic defeat while satisfying US security goals.", "Dignified de-escalation.", "Reciprocal Exit Ramp"),
        ("geo6-supply", "EUV Chokepoint", "core", "Why is advanced sub-5nm chip fabrication a modern geopolitical chokepoint?", "Only one vendor builds EUV scanners and only two regions hold mass-scale leading fabs.", "Precision supply concentration.", "Single-Node Bottleneck"),
        ("geo6-supply", "Subsea Fiber Corridors", "foundational", "Where do over 95% of intercontinental cloud and financial bits travel?", "Armored undersea fiber-optic cables funneled through coastal straits (e.g. Red Sea).", "Satellites carry tiny fraction.", "Subsea > 95% Bits"),
        ("geo6-supply", "Strategic Stockpiles", "core", "What strategic advantage do 90-day oil or mineral reserves give a state?", "Prevents panic coercion during brief embargoes while alternative suppliers ramp up.", "Time buffer = leverage.", "Buffer Days > Coercion Shock"),
        ("geo6-supply", "Energy Density Shift", "core", "How does moving from fossil sea-lanes to solar/battery tech shift geopolitical exposure?", "Shifts reliance from continuous daily oil flows to upfront critical mineral refining & grid fabs.", "Flow choke -> Capex mineral.", "Oil Flows -> Mineral Refining"),
    ])
]


def get_full_geopolitics_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "geopolitics",
        "title": "History of Systems, Trade & Geopolitics",
        "subtitle": "Maritime Chokepoints, Imperial Overstretch Curves, Alliance Cascades & Deterrence",
        "units": GEOPOLITICS_UNITS,
        "labs": GEOPOLITICS_LABS,
        "quiz_questions": GEOPOLITICS_QUIZ_QUESTIONS,
        "rubric_challenges": GEOPOLITICS_RUBRIC_CHALLENGES,
        "atlas": GEOPOLITICS_ATLAS,
        "glossary": GEOPOLITICS_GLOSSARY,
    }
