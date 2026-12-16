"""Curriculum units, guided labs, quiz bank, rubric challenges, deep & wide Atlas, Philosophy of Religion, Books & Influencers, glossary & SRS cards."""

from __future__ import annotations

from typing import Any

from app.factories.religion.engine import TRADITION_PROFILES

RELIGION_UNITS: list[dict[str, Any]] = [
    {
        "id": "rel1-lineage",
        "code": "Unit 1",
        "title": "Axial Roots, Phylogenetic Lineages & Schism Engines",
        "subtitle": "How Traditions Diverge, Merge & Routinize Charisma From 2200 BCE to Effective Altruism",
        "duration_min": 22,
        "accent": "#fbbf24",
        "description": "Map Abrahamic, Dharmic, East Asian & Philosophical Worldviews as evolving cultural phylogenies shaped by exile, printing presses, and syncretism.",
        "key_concepts": ["Axial Age Pivot", "Routinization of Charisma", "Rabbinic Portable Pivot", "Sunni–Shia & Reformation", "Secular Pledges"],
    },
    {
        "id": "rel2-metaphysics",
        "code": "Unit 2",
        "title": "Metaphysics & First-Cause Logic (Aquinas vs. Nāgārjuna)",
        "subtitle": "Necessary Being, Linear vs. Cyclic Time & Dialectical Thinkers Head-to-Head",
        "duration_min": 24,
        "accent": "#818cf8",
        "description": "Contrast Transcendent Creator architectures, Immanent Non-Dual Brahman, Nāgārjuna's Tetralemma emptiness, Stoic Logos & Humean Naturalism.",
        "key_concepts": ["Necessary Ground", "Pratītyasamutpāda", "Tetralemma (Catuṣkoṭi)", "Advaita Non-Duality", "Hume's Composition Critique"],
    },
    {
        "id": "rel3-canon",
        "code": "Unit 3",
        "title": "Textual Philology, Oral Checksums & Hermeneutic Protocols",
        "subtitle": "Vedic Recitation Fault-Tolerance, Hadith Isnad Graphs & Allegorical Error-Handling",
        "duration_min": 22,
        "accent": "#38bdf8",
        "description": "Examine how canons transmit fidelity across millennia via 11-way Vedic permutations, Masoretic counters, and Averroes/Maimonides' Two-Books rules.",
        "key_concepts": ["Vedic Oral Checksums", "Isnad Authentication Graph", "Masoretic Parity Counters", "Two-Books Rule", "Hermeneutic Elasticity"],
    },
    {
        "id": "rel4-ethics",
        "code": "Unit 4",
        "title": "Moral Engines & Side-by-Side Dilemma Derivations",
        "subtitle": "Life-Saving Overrides, Theodicy Trade-Offs & Redistribution From Zakāt to EA 10%",
        "duration_min": 22,
        "accent": "#ec4899",
        "description": "Compare Jewish Pikuach Nefesh, Islamic Darura, Confucian Quan, Stoic Dichotomy, and Effective Altruism's marginal utility under hard dilemmas.",
        "key_concepts": ["Pikuach Nefesh", "Darura & Zakāt", "Karma vs Free-Will Theodicy", "Confucian Quan", "EA 10% Pledge"],
    },
    {
        "id": "rel5-gametheory",
        "code": "Unit 5",
        "title": "Evolutionary Game Theory, Costly Signaling & Institutions",
        "subtitle": "Why Difficult Rituals Deter Free-Riders & Sustain High-Trust Communities",
        "duration_min": 22,
        "accent": "#10b981",
        "description": "Analyze Henrich/Sosis Costly Signaling (CREDs), Ibn Khaldūn's Asabiyyah cycles, and Langar/Khalsa anti-corruption institutional locks.",
        "key_concepts": ["Costly Signaling (CREDs)", "Free-Rider Screening", "Asabiyyah Cycles", "Institutional Locks", "Supernatural Punishment Prosociality"],
    },
    {
        "id": "rel6-mindtech",
        "code": "Unit 6",
        "title": "Contemplative Mind-Tech, Kuramoto Synchrony & Brain Networks",
        "subtitle": "How Rhythm, Collective Chant & Breath Quieting Modulate the Predictive Brain",
        "duration_min": 22,
        "accent": "#14b8a6",
        "description": "Connect Kuramoto collective phase-locking, 0.1 Hz respiratory-vagal resonance, and Default Mode Network (DMN) deconstruction across traditions.",
        "key_concepts": ["Kuramoto Order Parameter R", "0.1 Hz Vagal Resonance", "DMN Quietening", "Predictive Prior Relaxation", "Havruta vs Non-Dual"],
    },
    {
        "id": "rel7-philosophy",
        "code": "Unit 7",
        "title": "Philosophy of Religion, Open Canons & Secular Moral Engines",
        "subtitle": "Modal Proofs, Evidential Evil, Joseph Smith's Restorationism & EA / Stoic Calculi",
        "duration_min": 24,
        "accent": "#60a5fa",
        "description": "Stress-test formal Cosmological, Fine-Tuning, Ontological & Evidential Evil proofs, analyze LDS open-canon finitism & Iannaccone CREDs, and compare Stoicism, Humanism & Effective Altruism.",
        "key_concepts": ["Modal S5 Proof", "Evidential Evil & Hiddenness", "Open Canon (Joseph Smith)", "Iannaccone Strictness", "EA 10% & Parfit"],
    },
]

RELIGION_LABS: list[dict[str, Any]] = [
    {
        "id": "rlab-1-lineage",
        "unit_id": "rel1-lineage",
        "title": "Lab 1 · Scrub the Axial Age & Branching Schisms",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Trace how Temple loss, succession crises, and printing presses split major branches across 4,000 years.",
        "steps": [
            {"id": "rl1-s1", "title": "Inspect the Axial Age Pivot (-500 BCE)", "instruction": "Set the Timeline Scrubber near -450 BCE in Lineage & Schism Lab.", "intuition": "Buddha, Confucius, Upanishads & Prophets emerge almost simultaneously.", "takeaway": "Urbanization & literacy shift focus from ritual bargains to interior ethics.", "action": {"tab": "lineage-lab", "eraYear": -450, "focusTrunk": "all"}},
            {"id": "rl1-s2", "title": "Trace 70 CE Temple Collapse -> Portable Text", "instruction": "Advance the scrubber past 100 CE and inspect Rabbinic vs Early Christian split.", "intuition": "Destroying the physical center forces survival into distributed debate networks.", "takeaway": "Portable text networks outlast fixed stone temples cleanly.", "action": {"tab": "lineage-lab", "eraYear": 250, "focusTrunk": "Abrahamic"}},
            {"id": "rl1-s3", "title": "Witness 1517 Print & Modern Secular Splits", "instruction": "Slide to 2026 CE and compare Khalsa lock-in against Humanism & EA.", "intuition": "Replication tech and rationalism reshape organizational engines continually.", "takeaway": "Technology & institutional rules shape worldviews as deeply as ideas.", "action": {"tab": "lineage-lab", "eraYear": 2026, "focusTrunk": "all"}},
        ],
    },
    {
        "id": "rlab-2-metaphysics",
        "unit_id": "rel2-metaphysics",
        "title": "Lab 2 · Pit Aquinas vs. Nāgārjuna & Compare Secular Worldviews",
        "difficulty": "Core",
        "duration_min": 12,
        "goal": "Overlay 6-axis topologies across religious & secular worldviews and run First Cause dialectics.",
        "steps": [
            {"id": "rl2-s1", "title": "Overlay Judaism, Buddhism & Effective Altruism", "instruction": "Open Axiomatic Dilemma Arena and select Judaism + Buddhism + Effective Altruism.", "intuition": "Spot EA matching Abrahamic linear time & high tithing rigor while remaining strictly naturalistic.", "takeaway": "Secular movements often rebuild structural moral engines once housed inside religion.", "action": {"tab": "framework-lab", "dilemmaId": "first_cause", "traditions": ["judaism", "buddhism", "effective_altruism"]}},
            {"id": "rl2-s2", "title": "Examine the Aquinas vs Nāgārjuna Clash", "instruction": "Compare Christianity, Buddhism & Stoicism on First Cause.", "intuition": "Aquinas demands a Necessary Ground; Nāgārjuna proves fixed essence blocks causality; Stoics posit immanent Logos.", "takeaway": "Each system stays internally rigorous once you inspect its core axioms.", "action": {"tab": "framework-lab", "dilemmaId": "first_cause", "traditions": ["christianity", "buddhism", "stoicism"]}},
            {"id": "rl2-s3", "title": "Explore Philosophy of Religion Arena in Atlas", "instruction": "Open the Philosophy of Religion section in Atlas & Coach.", "intuition": "See formal Cosmological, Ontological & Evil arguments pitted against counter-arguments.", "takeaway": "Bridges directly into formal Metaphysics & Epistemology.", "action": {"tab": "atlas", "atlasSection": "philosophy"}},
        ],
    },
    {
        "id": "rlab-3-canon",
        "unit_id": "rel3-canon",
        "title": "Lab 3 · Compare Error-Correction & Hermeneutics",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Test how ancient canons fight bit-rot and reconcile scripture with empirical science.",
        "steps": [
            {"id": "rl3-s1", "title": "Run 'Science vs Literal Text' Dilemma", "instruction": "Switch Dilemma Arena to Reason vs Revelation across Judaism, Islam & Secular Humanism.", "intuition": "Maimonides & Averroes codify allegorical escape valves explicitly.", "takeaway": "Hermeneutic Elasticity predicts how smoothly a tradition absorbs new science.", "action": {"tab": "framework-lab", "dilemmaId": "reason_vs_revelation", "traditions": ["judaism", "islam", "humanism"]}},
            {"id": "rl3-s2", "title": "Inspect Books & Influencers Library", "instruction": "Open Atlas -> Books & Influencers and filter Entry Guides & Critiques.", "intuition": "Pair primary classics alongside modern historical-critical and anthropological studies.", "takeaway": "Deep comparative fluency demands both insiders' classics and outsiders' critiques.", "action": {"tab": "atlas", "atlasSection": "library"}},
            {"id": "rl3-s3", "title": "Audit Thinker Cards in Atlas", "instruction": "Review Maimonides, Al-Ghazālī, Plantinga, Mackie & Spinoza.", "intuition": "Internal philosophical critics shaped theology just as deeply as outsiders.", "takeaway": "Strong traditions wrestle openly with their own sharpest rationalists.", "action": {"tab": "atlas", "atlasSection": "thinkers"}},
        ],
    },
    {
        "id": "rlab-4-ethics",
        "unit_id": "rel4-ethics",
        "title": "Lab 4 · Moral Override & Wealth Redistribution Stress-Test",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Compare life-saving escape valves and tithing/redistribution from Zakāt to EA's 10% Pledge.",
        "steps": [
            {"id": "rl4-s1", "title": "Test 'Truth vs. Life' Override Protocols", "instruction": "Load Truth vs Life across Judaism, Islam, Confucianism & Stoicism.", "intuition": "Pikuach Nefesh, Darura, and Quan override formalism to save life, while Stoicism guards virtue.", "takeaway": "Inspecting hard edge cases exposes real ethical priorities fast.", "action": {"tab": "framework-lab", "dilemmaId": "truth_vs_life", "traditions": ["judaism", "islam", "stoicism"]}},
            {"id": "rl4-s2", "title": "Compare Zakāt, Dasvandh & EA's 10% Pledge", "instruction": "Switch to Wealth & Interest across Islam, Sikhism & Effective Altruism.", "intuition": "All three institutionalize disciplined systematic wealth sharing against self-indulgence.", "takeaway": "EA mirrors classic tithing ethics cleanly inside utilitarian economics.", "action": {"tab": "framework-lab", "dilemmaId": "wealth_and_interest", "traditions": ["islam", "sikhism", "effective_altruism"]}},
            {"id": "rl4-s3", "title": "Practice Unit 4 Diagnostics", "instruction": "Answer ethics derivation checks in Proving Grounds.", "intuition": "Spot how deontological, karmic, Stoic, and utilitarian engines frame tradeoffs.", "takeaway": "Ethical coherence can be audited like formal logic.", "action": {"tab": "drills", "unitId": "rel4-ethics"}},
        ],
    },
    {
        "id": "rlab-5-gametheory",
        "unit_id": "rel5-gametheory",
        "title": "Lab 5 · Defeat Free-Riders With Costly Signaling",
        "difficulty": "Intermediate",
        "duration_min": 10,
        "goal": "Simulate how high-cost rituals and Kuramoto collective synchrony prevent community collapse.",
        "steps": [
            {"id": "rl5-s1", "title": "Drop Ritual Cost to 15 (Watch Collapse)", "instruction": "Open Mind-Tech & Synchrony Sim and set Cost=15, Temptation=75, Coupling=0.4.", "intuition": "Cheap-talk groups let opportunistic defectors exploit trust without paying in.", "takeaway": "Low-barrier communes struggle to sustain mutual aid under stress.", "action": {"tab": "mindtech-lab", "mindtechPreset": {"mode": "synchrony", "coupling_k": 0.4, "ritual_cost": 15, "free_rider_temptation": 75}}},
            {"id": "rl5-s2", "title": "Raise Coupling K=2.1 & Cost=65 (Equilibrium)", "instruction": "Increase Coupling K above 2.0 and Cost around 65 while keeping Temptation=75.", "intuition": "Synchronized shared cost filters non-committed fakers cleanly and stabilizes trust.", "takeaway": "Seemingly 'irrational' taboos solve classic Prisoner's Dilemma defection!", "action": {"tab": "mindtech-lab", "mindtechPreset": {"mode": "synchrony", "coupling_k": 2.1, "ritual_cost": 65, "free_rider_temptation": 75}}},
            {"id": "rl5-s3", "title": "Read Ch. 5 on CREDs & Asabiyyah", "instruction": "Explore Sosis's commune survival studies and Ibn Khaldūn's solidarity curve.", "intuition": "Costly communes outlasted secular ones 4x longer in 19th-century US records.", "takeaway": "Evolutionary game theory explains why costly rituals persist globally.", "action": {"tab": "codex", "codexUnitId": "rel5-gametheory"}},
        ],
    },
    {
        "id": "rlab-6-mindtech",
        "unit_id": "rel6-mindtech",
        "title": "Lab 6 · Tune 0.1 Hz Breath & Contemplative Brain States",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Compare Śamatha, Dhikr chanting, and Non-Dual attention on vagal coherence & DMN chatter.",
        "steps": [
            {"id": "rl6-s1", "title": "Hit the 6.0 BPM Vagal Resonance Sweet Spot", "instruction": "Switch Mind-Tech Lab to Contemplative Brain-State mode and test 6.0 breaths/min.", "intuition": "Rosary chants, Yoga Pranayama & Dhikr independently converge near 5.5–6.0 bpm (0.1 Hz).", "takeaway": "Cross-cultural traditions rediscovered heart-lung baroreflex resonance independently!", "action": {"tab": "mindtech-lab", "mindtechPreset": {"mode": "mindtech", "practice_preset": "dhikr", "breath_bpm": 6.0, "attention_anchor": 78}}},
            {"id": "rl6-s2", "title": "Test Non-Dual vs Śamatha DMN Quieting", "instruction": "Switch preset to Non-Dual / Vipassanā and raise Attentional Anchor to 90.", "intuition": "Suspending goal-seeking lowers Default Mode Network self-referential chatter.", "takeaway": "Contemplative traditions operate as systematic consciousness engineering.", "action": {"tab": "mindtech-lab", "mindtechPreset": {"mode": "mindtech", "practice_preset": "nondual", "breath_bpm": 6.0, "attention_anchor": 90}}},
            {"id": "rl6-s3", "title": "Complete Mind-Tech Drills & Teach Back", "instruction": "Test Unit 6 recall and debate a thinker in Atlas & Coach.", "intuition": "Bridging neuroscience and ancient manuals reveals concrete mechanisms.", "takeaway": "Rational inquiry deepens awe rather than flattening it.", "action": {"tab": "drills", "unitId": "rel6-mindtech"}},
        ],
    },
    {
        "id": "rlab-7-philosophy",
        "unit_id": "rel7-philosophy",
        "title": "Lab 7 · Philosophy of Religion, Open Canons & Credence Audit",
        "difficulty": "Core",
        "duration_min": 12,
        "goal": "Log personal credence sliders on 6 formal arguments, compare LDS open-canon tithing vs EA, and curate your Reading List.",
        "steps": [
            {"id": "rl7-s1", "title": "Audit 6 Philosophy of Religion Arenas", "instruction": "Open Atlas -> Philosophy of Religion and dial your 0-100% credence sliders across Cosmological, Ontological & Evil arguments.", "intuition": "Putting explicit odds on each argument separates deductive validity from hidden prior assumptions.", "takeaway": "Prepares your conceptual bridge straight into our standalone Philosophy factory.", "action": {"tab": "atlas", "atlasSection": "philosophy"}},
            {"id": "rl7-s2", "title": "Compare LDS, Christianity & Effective Altruism", "instruction": "Open Dilemma Arena and compare Latter-day Saints, Christianity & Effective Altruism on Wealth & Tithing.", "intuition": "Both LDS Restorationism and EA institutionalize costly 10% pledges despite opposite supernatural premises.", "takeaway": "Iannaccone Strict-Church economics operates cleanly across both religious and secular groups.", "action": {"tab": "framework-lab", "dilemmaId": "wealth_and_interest", "traditions": ["latter_day_saints", "christianity", "effective_altruism"]}},
            {"id": "rl7-s3", "title": "Build Your Comparative Reading List", "instruction": "Open Atlas -> Books & Influencers and bookmark Entry Guides, Classics & Critiques.", "intuition": "Pairing insider classics (Maimonides, Joseph Smith) with sharp critiques (Brodie, Mackie, Hume) builds real fluency.", "takeaway": "Save primary discussions in the Socratic Tutor to track evolving credences over time.", "action": {"tab": "atlas", "atlasSection": "library"}},
        ],
    },
]

RELIGION_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "rel-q1", "unit_id": "rel1-lineage", "question": "After Rome destroyed the Second Temple in 70 CE, how did Rabbinic Judaism survive without its central altar?", "options": ["Wait passively for foreign restoration", "Pivoted core protocol from localized sacrifice to distributed Torah/Talmud debate and synagogues", "Banned written commentary completely", "Merged directly into Stoic politics"], "correct_index": 1, "explanation": "Moving authority from physical geography to a portable textual-legal protocol made Judaism resilient across diaspora."},
    {"id": "rel-q2", "unit_id": "rel1-lineage", "question": "How did Guru Gobind Singh structurally prevent future corrupt human succession cults in Sikhism (1708)?", "options": ["Appointed hereditary monarchs", "Declared the canonical scripture (Guru Granth Sahib) the final Eternal Guru alongside communal Khalsa decision-making", "Outlawed congregations", "Converted to silent monasticism"], "correct_index": 1, "explanation": "Freezing canonical authority inside an invariant text ended charismatic succession crises."},
    {"id": "rel-q3", "unit_id": "rel2-metaphysics", "question": "What is Nāgārjuna's sharpest philosophical counter-attack against Aquinas-style self-existent First Causes (svabhāva)?", "options": ["Only numbers exist", "Anything possessing wholly independent, self-contained essence would be frozen and incapable of causal interaction or change", "Time runs backward", "Logic never applies to language"], "correct_index": 1, "explanation": "If X depends on nothing else, X cannot be altered to produce new effects—hence interdependent emptiness (Śūnyatā) enables causality."},
    {"id": "rel-q4", "unit_id": "rel2-metaphysics", "question": "In Nāgārjuna's Catuṣkoṭi (Tetralemma), what are the 4 logical options tested and rejected for any ultimate metaphysical predicate?", "options": ["Up, Down, Left, Right", "Is, Is Not, Both Is & Is Not, Neither Is nor Is Not", "Past, Present, Future, Eternal", "True, Probable, False, Random"], "correct_index": 1, "explanation": "Tetralemma systematically exposes hidden reification whenever concepts claim absolute unconditioned essence."},
    {"id": "rel-q5", "unit_id": "rel3-canon", "question": "How did Vedic Brahmins preserve the 10,000+ verse Rigveda orally with near-zero drift for ~3,000 years?", "options": ["Carving stones annually", "Training 11 interlocking forward-backward permutation patterns (Pathas like Ghana-patha) acting as parity checksums", "Restricting verses to 10 lines", "Singing at random pitch"], "correct_index": 1, "explanation": "Because every syllable appeared inside multiple ordered permutations, dropping or flipping even one accent broke the pattern loudly."},
    {"id": "rel-q6", "unit_id": "rel3-canon", "question": "What rule did BOTH Maimonides (Judaism) and Ibn Rushd/Averroes (Islam) endorse when proven science conflicted with literal scripture?", "options": ["Burn astronomy books", "Truth cannot contradict truth: reinterpret the literal surface verse allegorically", "Split the universe into two incompatible truths", "Halt science permanently"], "correct_index": 1, "explanation": "Both medieval rationalists treated demonstrative empirical proof as a trigger for allegorical hermeneutics (Ta'wil / Peshat-Sod)."},
    {"id": "rel-q7", "unit_id": "rel4-ethics", "question": "In Jewish Pikuach Nefesh, Islamic Darura, and Confucian Quan, what happens when a formal ritual rule threatens an innocent life?", "options": ["The ritual holds unconditionally", "The rule explicitly overrides/suspends in favor of preserving human life", "A random lot decides", "The rule doubles in strictness"], "correct_index": 1, "explanation": "Despite differing metaphysics, major legal-ethical traditions independently built life-saving exception handlers."},
    {"id": "rel-q8", "unit_id": "rel4-ethics", "question": "Which modern secular movement explicitly mirrors religious tithing (e.g., 10% Dasvandh) and linear high-stakes futures without supernatural axioms?", "options": ["Pyrrhonian Skepticism", "Effective Altruism (Giving What We Can pledge + Longtermism)", "Classical Legalism", "Pure Fatalism"], "correct_index": 1, "explanation": "Effective Altruism combines a 10% income pledge, moral-circle expansion, and urgent future risk math inside naturalistic ethics."},
    {"id": "rel-q9", "unit_id": "rel5-gametheory", "question": "Under Evolutionary Costly Signaling (CREDs), why do demanding dietary, dress, or ritual rules often HELP communities survive?", "options": ["They impress outsiders visually", "Unfakeable time/sacrifice costs screen out opportunistic free-riders, raising internal trust", "They reduce calories automatically", "They shorten meetings"], "correct_index": 1, "explanation": "Sosis showed 19th-century religious communes with higher costly obligations lasted roughly 4x longer than low-cost secular peers."},
    {"id": "rel-q10", "unit_id": "rel6-mindtech", "question": "What common physiological cadence do Rosary chanting, Yoga Pranayama, and rhythmic Sufi Dhikr converge toward (~5.5–6 cycles/min)?", "options": ["1.0 Hz hyperventilation", "~0.1 Hz respiratory-heart rate resonance maximizing baroreflex & vagal coherence", "2.5 Hz sprint cadence", "Random apnea bursts"], "correct_index": 1, "explanation": "Empirical ECG studies show ~6 breaths/min (~10-second cycles) aligns heart-rate variability oscillations cleanly with blood-pressure Mayer waves."},
    {"id": "rel-q11", "unit_id": "rel1-lineage", "question": "What structurally distinguishes Joseph Smith's Restorationist canon and LDS succession from mainstream Protestantism?", "options": ["Refusing all written scriptures", "Adding an open prophetic canon (Book of Mormon, D&C) alongside Quorum of the Twelve apostolic succession vs. lineal leadership after 1844", "Adopting Nicene immaterialism exclusively", "Rejecting all lay participation"], "correct_index": 1, "explanation": "Latter-day Saints demonstrate real-time open-canon formation, rejecting creatio ex nihilo while routing 1844 succession through Quorum vs. lineal branches."},
    {"id": "rel-q12", "unit_id": "rel5-gametheory", "question": "How does Laurence Iannaccone's 'Strict Church' economics model explain thriving high-commitment communities like the LDS Church or Orthodox congregations?", "options": ["Strictly higher subsidies from governments", "Moderate-to-high costly signaling rules (tithing, Word of Wisdom, time service) raise average commitment and crowd out free-riders", "Eliminating all shared norms completely", "Charging market interest on charity"], "correct_index": 1, "explanation": "Iannaccone (1994) showed high screening costs deter lukewarm free-riders so earnest members invest deeper mutual aid and lay ministry."},
    {"id": "rel-q13", "unit_id": "rel2-metaphysics", "question": "What problem does Jain Anekāntavāda (sevenfold modal predication / Syādvāda) directly target?", "options": ["Refuting arithmetic", "Treating one partial perspective on complex reality as the complete absolute truth (dogmatic absolutism)", "Rejecting karma laws", "Elevating animal sacrifice"], "correct_index": 1, "explanation": "Like the parable of the Blind Men and the Elephant, Anekāntavāda encodes perspectival humility without collapsing into pure skepticism."},
    {"id": "rel-q14", "unit_id": "rel4-ethics", "question": "How does classical Zoroastrian theology solve Epicurus's Logical Problem of Evil differently from Aquinas?", "options": ["Denies suffering exists", "Limits initial cosmic power via dualism: Ahura Mazda is wholly good yet opposes a real rival chaos-spirit (Angra Mainyu)", "Treats all gods as illusions", "Claims animals suffer nothing"], "correct_index": 1, "explanation": "Zarathustra preserves divine goodness cleanly by rejecting sole authorship of evil, casting humans as allies of Asha against Druj."},
    {"id": "rel-q15", "unit_id": "rel7-philosophy", "question": "Where does philosopher Graham Oppy attack Alvin Plantinga's S5 Modal Ontological Argument?", "options": ["Saying S5 modal logic is invalid everywhere", "Showing symmetric S5 premises can equally prove parodies (e.g., a Maximally Great Naturalistic Void or Evil Anti-God)", "Claiming nobody believes in necessary truth", "Ignoring premise 1 completely"], "correct_index": 1, "explanation": "Both pro- and anti-theistic modal maximal claims appear equally coherent pre-evidence, shifting the debate onto prior plausibility."},
    {"id": "rel-q16", "unit_id": "rel7-philosophy", "question": "In Philosophy of Religion, how do William Rowe's fawn example and J.L. Schellenberg's Divine Hiddenness differ from J.L. Mackie's Logical Evil?", "options": ["They reject science completely", "They argue not logical impossibility, but steep Bayesian/probabilistic improbability against an all-loving interventionist planner", "They prove polytheism mathematically", "They endorse Pascal's Wager unconditionally"], "correct_index": 1, "explanation": "Most analytic philosophers shifted from deductive impossibility (Mackie) to evidential odds (gratuitous animal pain & non-resistant non-belief)."},
]

RELIGION_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "rel-rub1", "topic": "Aquinas vs Nāgārjuna Dialectics", "prompt": "Put Thomas Aquinas and Nāgārjuna in the same room debating 'Does reality require an Uncaused First Cause?' State each thinker's strongest point fairly.", "rubric_criteria": ["Aquinas distinguishes hierarchical sustaining cause vs infinite linear regress", "Nāgārjuna argues independent self-essence (svabhāva) prevents change/relation", "Clear pivot identifying the disagreement over grounding vs mutual dependence"], "model_answer": "Aquinas argues present contingent existence requires a non-contingent Pure Act sustaining every link right now (not merely a first domino in the past). Nāgārjuna counters that anything holding self-sufficient essence (svabhāva) could never enter dependent causal relationships at all—meaning reality works purely through interdependent emptiness (pratītyasamutpāda)."},
    {"id": "rel-rub2", "topic": "Costly Signaling & Free-Rider Defense", "prompt": "Why do groups with stricter, harder-to-fake rituals often enjoy HIGHER mutual aid and lower collapse rates than ultra-convenient groups?", "rubric_criteria": ["Identifies the Public Goods Free-Rider Problem", "Explains how observable sunk costs screen out cheap-talk opportunists (CREDs)", "Notes the upper burnout bound where austerity becomes destructive"], "model_answer": "Whenever groups offer shared insurance, childcare, or trust without screening, free-riders take benefits without contributing. Demanding, hard-to-fake rituals act as Credibility Enhancing Displays (CREDs) ensuring only genuinely committed members stay inside the trust ring—until excessive cost causes attrition."},
    {"id": "rel-rub3", "topic": "Oral Checksums vs Scribal Drift", "prompt": "Compare how Vedic Patha permutations and Islamic Isnad chains solve the engineering problem of transmitting texts/claims accurately without printing presses.", "rubric_criteria": ["Explains Vedic forward-backward syllabic permutations as phonetic error detection", "Explains Hadith Isnad provenance graphs tracking transmission chains", "Contrasts error-detection redundancy with single-line manuscript copying drift"], "model_answer": "Vedic schools paired memorization with 11 algorithmic word-order permutations so a single altered vowel broke interlocking cross-checks immediately. Islamic scholars attached citation graphs (Isnad) grading every narrator's reliability and overlap to audit oral reports systematically."},
    {"id": "rel-rub4", "topic": "Kuramoto Synchrony & Predictive Mind-Tech", "prompt": "Explain both the collective social effect (Kuramoto synchrony) AND individual brain effect (DMN & 0.1 Hz resonance) of structured chant/meditation rituals.", "rubric_criteria": ["Kuramoto phase-locking strengthens group cohesion via shared rhythm/effort", "0.1 Hz breathing synchronizes baroreflex / vagal tone", "Focused/non-dual attention down-regulates Default Mode Network self-chatter"], "model_answer": "Shared rhythmic chant pulls diverse individuals into Kuramoto phase-locking (high order parameter R), amplifying prosocial trust. Simultaneously, ~6 bpm breathing resonates with the 0.1 Hz vagal baroreflex while sustained attentional anchoring quiets predictive DMN ego-narration."},
    {"id": "rel-rub5", "topic": "Philosophy of Religion: Evidential Evil & Modal Proofs", "prompt": "Contrast Plantinga's S5 Modal Ontological / Free-Will arguments with Rowe's Evidential Evil & Schellenberg's Divine Hiddenness. Where does Bayesian credence pivot?", "rubric_criteria": ["Explains Modal S5 possibility-to-necessity jump and Oppy parity objection", "Distinguishes free-will defense from gratuitous animal suffering (Rowe) or non-resistant non-belief (Schellenberg)", "Identifies how priors and suffering-scope move posterior credence"], "model_answer": "Plantinga shifts evil from logical impossibility via free will and rescues Anselm inside S5 logic—yet Oppy shows symmetric modal parodies equalize Premise 1. Meanwhile Rowe's pre-human suffering and Schellenberg's earnest non-believers challenge all-loving personal planning probabilistically."},
    {"id": "rel-rub6", "topic": "Joseph Smith, Open Canon & Strict-Church CREDs", "prompt": "Analyze the Latter-day Saint (Mormon) Restoration structurally: how do open canon, finite/embodied theology, and Iannaccone strict-church CREDs reinforce cohesion while creating philological tension?", "rubric_criteria": ["Identifies open prophetic canon + rejection of creatio ex nihilo / Nicene immaterialism", "Explains 1844 succession split and 10% tithing + Word of Wisdom + lay mutual aid as CREDs", "Notes historical/philological friction around the Book of Mormon"], "model_answer": "Joseph Smith reopened prophecy and canonized embodied finitist theology that avoids ex-nihilo omnipotence paradoxes. Paired with Iannaccone-style CREDs (10% tithing, abstinence norms, unpaid lay callings, Zion welfare), cohesion scales strongly—balanced against sharp historical-critical disputes over ancient origins."},
]

_TRADITION_METADATA: dict[str, dict[str, Any]] = {
    "judaism": {
        "influencers": [
            {"name": "Moses Maimonides", "era": "1138–1204", "role": "Codifier of Mishneh Torah & rationalist negative theology"},
            {"name": "Rabbi Abraham Heschel", "era": "1907–1972", "role": "Theology of divine pathos & civil-rights prophecy"},
            {"name": "Rabbi Jonathan Sacks", "era": "1948–2020", "role": "Modern bridge between Halakha, covenant & pluralist science"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Jewish Literacy", "author": "Joseph Telushkin", "year": "1991", "difficulty": "Accessible", "why_changed_field": "Maps 3,500 years of history, ethics, festivals, and Talmudic debate cleanly in clear thematic chapters."},
            {"tier": "Primary Classic", "title": "The Guide for the Perplexed", "author": "Moses Maimonides", "year": "1190", "difficulty": "Deep", "why_changed_field": "Landmark synthesis harmonizing Aristotelian physics with Torah via negative theology & allegory."},
            {"tier": "Sharp Critique", "title": "Tractatus Theologico-Politicus", "author": "Baruch Spinoza", "year": "1670", "difficulty": "Deep", "why_changed_field": "Launched modern biblical source criticism and secular democratic political philosophy."},
        ],
    },
    "christianity": {
        "influencers": [
            {"name": "Augustine of Hippo", "era": "354–430", "role": "Shaped Western grace, Confessions & Two-Books hermeneutics"},
            {"name": "Thomas Aquinas", "era": "1225–1274", "role": "Master architect of Scholastic reason + Five Ways"},
            {"name": "Bart Ehrman / Alvin Plantinga", "era": "Contemporary", "role": "Opposite modern poles: NT textual criticism vs Reformed epistemology"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Christianity: The First Three Thousand Years", "author": "Diarmaid MacCulloch", "year": "2009", "difficulty": "Accessible", "why_changed_field": "Definitive non-sectarian sweep tracing Eastern, Western & Global branches with scholarly precision."},
            {"tier": "Primary Classic", "title": "Confessions (plus Summa Five Ways)", "author": "Augustine / Aquinas", "year": "397 / 1274", "difficulty": "Intermediate", "why_changed_field": "Invented Western interior autobiography and the benchmark synthesis of faith with Aristotelian logic."},
            {"tier": "Sharp Critique", "title": "Misquoting Jesus", "author": "Bart D. Ehrman", "year": "2005", "difficulty": "Accessible", "why_changed_field": "Demystified New Testament manuscript stemmatics and intentional/accidental scribal variants for general readers."},
        ],
    },
    "islam": {
        "influencers": [
            {"name": "Al-Ghazālī", "era": "1058–1111", "role": "Reconciled Sunni Fiqh jurisprudence with Sufi direct realization"},
            {"name": "Ibn Rushd (Averroes)", "era": "1126–1198", "role": "Defended philosophical naturalism & scientific harmony in Islamic law"},
            {"name": "Ibn Khaldūn", "era": "1332–1406", "role": "Founded quantitative sociological cycles (Asabiyyah)"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "No god but God", "author": "Reza Aslan", "year": "2005", "difficulty": "Accessible", "why_changed_field": "Contextualizes early Arabia, Sunni/Shia succession, Isnad and modern reform cleanly."},
            {"tier": "Primary Classic", "title": "Deliverance from Error (al-Munqidh)", "author": "Al-Ghazālī", "year": "1108", "difficulty": "Intermediate", "why_changed_field": "Descartes-like epistemic crisis narrative unpacking Kalām, philosophy & mystical empiricism."},
            {"tier": "Sharp Critique", "title": "Decisive Treatise & The Muqaddimah", "author": "Ibn Rushd / Ibn Khaldūn", "year": "1179 / 1377", "difficulty": "Deep", "why_changed_field": "Anchored legal defense of demonstrative science plus structural sociological critique of dynastic cycles."},
        ],
    },
    "latter_day_saints": {
        "influencers": [
            {"name": "Joseph Smith", "era": "1805–1844", "role": "Founder-prophet reopening biblical canon & teaching embodied eternal progression"},
            {"name": "Brigham Young", "era": "1801–1877", "role": "Consolidated Quorum succession, Great Basin pioneer settlements & mutual-aid polity"},
            {"name": "Richard Bushman / Terryl Givens", "era": "Contemporary", "role": "Landmark historical biography & intellectual theology of Restorationism"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Mormonism: A Very Short Introduction", "author": "Richard Lyman Bushman", "year": "2008", "difficulty": "Accessible", "why_changed_field": "Concise, even-handed overview of Joseph Smith, open prophecy, temple liturgy & lay organization."},
            {"tier": "Primary Classic", "title": "The Book of Mormon & King Follett Discourse", "author": "Joseph Smith", "year": "1830 / 1844", "difficulty": "Intermediate", "why_changed_field": "Anchor scripture of American Restorationism plus Smith's bold finitist cosmology of eternal intelligences."},
            {"tier": "Sharp Critique", "title": "No Man Knows My History", "author": "Fawn M. Brodie", "year": "1945", "difficulty": "Intermediate", "why_changed_field": "Classic naturalistic psychobiography interrogating golden-plate origins, 19th-century context & prophetic charisma."},
        ],
    },
    "hinduism": {
        "influencers": [
            {"name": "Ādi Śaṅkara", "era": "8th c. CE", "role": "Systematized strict non-dual Advaita Vedānta"},
            {"name": "Rāmānuja", "era": "1017–1137", "role": "Countered Advaita with relational Vishishtadvaita Bhakti"},
            {"name": "Swami Vivekananda / Wendy Doniger", "era": "1893 / Modern", "role": "Modern Yoga synthesis vs. pluralist textual scholarship"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "The Hindus: An Alternative History", "author": "Wendy Doniger", "year": "2009", "difficulty": "Intermediate", "why_changed_field": "Maps pluralistic Sanskrit, vernacular Bhakti, women & regional traditions beyond monolithic stereotypes."},
            {"tier": "Primary Classic", "title": "The Upanishads & Bhagavad Gita", "author": "Trans. Eknath Easwaran / Olivelle", "year": "~600 BCE", "difficulty": "Accessible", "why_changed_field": "Turns Vedic fire sacrifice inward into non-dual awareness, Karma Yoga & competing duties."},
            {"tier": "Sharp Critique", "title": "Annihilation of Caste", "author": "B.R. Ambedkar", "year": "1936", "difficulty": "Accessible", "why_changed_field": "Devastating rational and sociological critique of inherited varna hierarchy from inside modern India."},
        ],
    },
    "buddhism": {
        "influencers": [
            {"name": "Nāgārjuna", "era": "c. 150–250 CE", "role": "Deconstructed intrinsic essence via Catuṣkoṭi logic"},
            {"name": "Dōgen", "era": "1200–1253", "role": "Soto Zen phenomenology of time-being (Uji) & Shikantaza"},
            {"name": "Jay Garfield / Evan Thompson", "era": "Contemporary", "role": "Brings Madhyamaka into analytic philosophy & cognitive neuroscience"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Why Buddhism Is True", "author": "Robert Wright", "year": "2017", "difficulty": "Accessible", "why_changed_field": "Connects evolutionary psychology, modular brain illusions & Vipassanā empirically without mysticism."},
            {"tier": "Primary Classic", "title": "Fundamental Wisdom of the Middle Way", "author": "Nāgārjuna (trans. Garfield)", "year": "~200 CE", "difficulty": "Deep", "why_changed_field": "Arguably the sharpest metaphysical critique of substance and causation in world philosophy."},
            {"tier": "Sharp Critique", "title": "Why I Am Not a Buddhist", "author": "Evan Thompson", "year": "2020", "difficulty": "Intermediate", "why_changed_field": "Dismantles 'Buddhist exceptionalism' and naive neuro-reductionist mindfulness hype with cognitive rigor."},
        ],
    },
    "daoism": {
        "influencers": [
            {"name": "Laozi & Zhuangzi", "era": "6th–4th c. BCE", "role": "Paradox, Wu Wei spontaneity & relativistic perspectivism"},
            {"name": "Guo Xiang", "era": "d. 312 CE", "role": "Edited Zhuangzi into Neo-Daoist self-transformation metaphysics"},
            {"name": "Edward Slingerland", "era": "Contemporary", "role": "Links Wu Wei directly to dual-process neuroscience & hypofrontality"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Trying Not to Try", "author": "Edward Slingerland", "year": "2014", "difficulty": "Accessible", "why_changed_field": "Bridges ancient Wu Wei with cognitive science on why forcing spontaneity kills flow."},
            {"tier": "Primary Classic", "title": "Zhuangzi: The Complete Writings", "author": "Zhuangzi (trans. Ziporyn)", "year": "~300 BCE", "difficulty": "Intermediate", "why_changed_field": "Hilarious, razor-sharp anti-dogmatic parables dismantling artificial human binaries."},
            {"tier": "Sharp Critique", "title": "Disputers of the Tao", "author": "A.C. Graham", "year": "1989", "difficulty": "Deep", "why_changed_field": "Traces historical tensions between Mohist/Confucian civic ethics and Daoist skepticism."},
        ],
    },
    "confucianism": {
        "influencers": [
            {"name": "Confucius & Mencius", "era": "551–289 BCE", "role": "Ritual harmony (Li), innate moral sprouts & Quan discretion"},
            {"name": "Xunzi & Zhu Xi", "era": "3rd c. BCE / 12th c. CE", "role": "Human nature debates & Neo-Confucian Investigation of Things"},
            {"name": "Martha Nussbaum / Michael Puett", "era": "Contemporary", "role": "Revived ritual performance & relational ethics in Western academies"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "The Path: What Chinese Philosophers Can Teach Us", "author": "Michael Puett & Christine Gross-Loh", "year": "2016", "difficulty": "Accessible", "why_changed_field": "Shows Confucian ritual as deliberate behavioral training rather than rigid authoritarian rules."},
            {"tier": "Primary Classic", "title": "The Analects & Mencius", "author": "Trans. Edward Slingerland / Bryan Van Norden", "year": "~400 BCE", "difficulty": "Accessible", "why_changed_field": "Foundational relational virtue manual shaping 2,400 years of East Asian civic architecture."},
            {"tier": "Sharp Critique", "title": "Critique of Confucian Ethics (Mozi & Legalists)", "author": "Mozi / Han Feizi", "year": "~400–230 BCE", "difficulty": "Intermediate", "why_changed_field": "Exposed nepotistic bias inside filial piety via impartial consequentialism (Jian Ai) and institutional incentives."},
        ],
    },
    "sikhism": {
        "influencers": [
            {"name": "Guru Nanak", "era": "1469–1539", "role": "Founder uniting Ik Onkar, anti-caste Langar & honest householder labor"},
            {"name": "Guru Arjan & Guru Gobind Singh", "era": "1563–1708", "role": "Compiled Adi Granth & sealed eternal textual Guruship + Khalsa"},
            {"name": "Nikky-Guninder Kaur Singh", "era": "Contemporary", "role": "Leading philological interpreter of Guru Granth Sahib aesthetics"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "The Sikhs", "author": "Patwant Singh / Arvind-Pal Mandair", "year": "1999 / 2013", "difficulty": "Accessible", "why_changed_field": "Traces Sikhi from Nanak's philosophical synthesis to egalitarian Khalsa institutional resilience."},
            {"tier": "Primary Classic", "title": "Japji Sahib (Opening Hymn of Guru Granth Sahib)", "author": "Guru Nanak (trans. Mandair)", "year": "~1530", "difficulty": "Intermediate", "why_changed_field": "Poetic epistemology dismantling empty formalism and Haumai (ego-separation) via Hukam."},
            {"tier": "Sharp Critique", "title": "History & Textual Debates in Sikhi", "author": "W.H. McLeod", "year": "1968", "difficulty": "Intermediate", "why_changed_field": "Applied strict Western historical-critical philology to Janamsakhi hagiographies, sparking vigorous debate."},
        ],
    },
    "stoicism": {
        "influencers": [
            {"name": "Zeno of Citium & Chrysippus", "era": "c. 334–206 BCE", "role": "Built propositional Stoic logic, determinism & virtue ethics"},
            {"name": "Epictetus, Seneca & Marcus Aurelius", "era": "1st–2nd c. CE", "role": "Slave, senator & emperor proving psychological agency across roles"},
            {"name": "Massimo Pigliucci / Donald Robertson", "era": "Contemporary", "role": "Linked Stoic cognitive practices directly to CBT & REBT therapy"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "How to Be a Stoic", "author": "Massimo Pigliucci", "year": "2017", "difficulty": "Accessible", "why_changed_field": "Translates Epictetus's Dichotomy of Control & three disciplines cleanly into modern life."},
            {"tier": "Primary Classic", "title": "Meditations & Enchiridion", "author": "Marcus Aurelius / Epictetus (trans. Hays)", "year": "~125–175 CE", "difficulty": "Accessible", "why_changed_field": "Private battle-tent reminders on anger, mortality & cosmopolitan duty—zero preaching."},
            {"tier": "Sharp Critique", "title": "Therapy of Desire & Neo-Stoic Critiques", "author": "Martha Nussbaum / Nietzsche", "year": "1994 / 1886", "difficulty": "Deep", "why_changed_field": "Questions whether extirpating grief and fragile personal attachment sacrifices full humanity."},
        ],
    },
    "humanism": {
        "influencers": [
            {"name": "David Hume & John Stuart Mill", "era": "1711–1873", "role": "Empiricist skepticism, harm principle & secular utilitarianism"},
            {"name": "John Rawls & Martha Nussbaum", "era": "20th–21st c.", "role": "Veil of Ignorance pluralist justice & Capabilities Approach"},
            {"name": "Daniel Dennett / Anthony Grayling", "era": "Contemporary", "role": "Naturalistic study of religion as evolved cognitive phenomenon"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Breaking the Spell: Religion as a Natural Phenomenon", "author": "Daniel Dennett", "year": "2006", "difficulty": "Accessible", "why_changed_field": "Applies cognitive evolution & memetics to study religious architecture objectively."},
            {"tier": "Primary Classic", "title": "Dialogues Concerning Natural Religion & Theory of Justice", "author": "David Hume / John Rawls", "year": "1779 / 1971", "difficulty": "Deep", "why_changed_field": "Dismantled naive design arguments while deriving fair secular social contracts cleanly."},
            {"tier": "Sharp Critique", "title": "After Virtue & Righteous Mind", "author": "Alasdair MacIntyre / Jonathan Haidt", "year": "1981 / 2012", "difficulty": "Intermediate", "why_changed_field": "Argues Enlightenment individualism underweights binding sanctity, loyalty, and shared tradition."},
        ],
    },
    "effective_altruism": {
        "influencers": [
            {"name": "Peter Singer", "era": "1946–Present", "role": "Drowning Child argument, global poverty duty & animal liberation"},
            {"name": "Toby Ord & William MacAskill", "era": "Contemporary", "role": "Giving What We Can 10% pledge, GiveWell metrics & Longtermism"},
            {"name": "Derek Parfit", "era": "1942–2017", "role": "Non-identity problem & population ethics founding EA's theoretical core"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Doing Good Better", "author": "William MacAskill", "year": "2015", "difficulty": "Accessible", "why_changed_field": "Turns altruistic compassion into quantitative ITN triage (Importance, Tractability, Neglectedness)."},
            {"tier": "Primary Classic", "title": "The Life You Can Save & What We Owe the Future", "author": "Peter Singer / MacAskill", "year": "2009 / 2022", "difficulty": "Intermediate", "why_changed_field": "Applies Singer's global rescue imperative alongside deep-future existential risk secular eschatology."},
            {"tier": "Sharp Critique", "title": "The Good It Promises, the Harm It Does", "author": "Amia Srinivasan / Alice Crary (Eds.)", "year": "2023", "difficulty": "Intermediate", "why_changed_field": "Critiques EA's billionaire alignment, structural injustice blind spots & speculative expected-value traps."},
        ],
    },
    "zoroastrianism": {
        "root_tier": "root",
        "influencers": [
            {"name": "Zarathustra (Zoroaster)", "era": "c. 1500–1000 BCE", "role": "Transformed polytheistic sacrifice into ethical Good Thought / Word / Deed choice"},
            {"name": "Mary Boyce", "era": "1920–2006", "role": "Mapped Avestan continuity & Near Eastern ideological diffusion"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Zoroastrians: Their Religious Beliefs and Practices", "author": "Mary Boyce", "year": "1979", "difficulty": "Accessible", "why_changed_field": "Classic historical survey of Zoroastrian cosmology and Parsi endurance."},
            {"tier": "Primary Classic", "title": "The Gathas of Zarathustra", "author": "Trans. Stanley Insler", "year": "~1000 BCE", "difficulty": "Deep", "why_changed_field": "Poetic hymns introducing cosmic moral choice (Asha vs Druj)."},
            {"tier": "Sharp Critique", "title": "In Search of Zarathustra", "author": "Paul Kriwaczek", "year": "2002", "difficulty": "Accessible", "why_changed_field": "Questions romantic over-attribution while tracing undeniable Persian bridges to Abrahamic eschatology."},
        ],
    },
    "jainism": {
        "root_tier": "root",
        "influencers": [
            {"name": "Mahāvīra", "era": "6th c. BCE", "role": "24th Tīrthaṅkara systematizing Ahimsā, Aparigraha & Anekāntavāda"},
            {"name": "Kundakunda & Umāsvāti", "era": "2nd–5th c. CE", "role": "Codified Jain seven-valued modal logic (Syādvāda)"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "The Jaina Path of Purification", "author": "Padmanabh S. Jaini", "year": "1979", "difficulty": "Intermediate", "why_changed_field": "Gold-standard breakdown of Jain karma particles, vows & monastic rigor."},
            {"tier": "Primary Classic", "title": "Tattvārtha Sūtra (That Which Is)", "author": "Umāsvāti", "year": "~200 CE", "difficulty": "Deep", "why_changed_field": "Accepted across both Jain sects; defines epistemological realism & liberation."},
            {"tier": "Sharp Critique", "title": "Anekāntavāda & Modern Epistemology", "author": "Jonardon Ganeri", "year": "2001", "difficulty": "Deep", "why_changed_field": "Evaluates whether Syādvāda sevenfold predication solves relativism cleanly."},
        ],
    },
    "shinto": {
        "root_tier": "root",
        "influencers": [
            {"name": "Motoori Norinaga", "era": "1730–1801", "role": "Kokugaku philologist recovering pre-Confucian Shinto aesthetics (Mono no aware)"},
            {"name": "Helen Hardacre", "era": "Contemporary", "role": "Dissected Folk Shinto vs. Meiji State-Shinto political engineering"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Shinto: A History", "author": "Helen Hardacre", "year": "2017", "difficulty": "Intermediate", "why_changed_field": "Separates ancient Kami nature-veneration cleanly from 19th-century State Shinto inventions."},
            {"tier": "Primary Classic", "title": "Kojiki (Records of Ancient Matters)", "author": "Ō no Yasumaro (trans. Philippi)", "year": "712 CE", "difficulty": "Intermediate", "why_changed_field": "Oral-myth anthology anchoring Japanese seasonal aesthetics & sacred geography."},
            {"tier": "Sharp Critique", "title": "A New History of Shinto", "author": "John Breen & Mark Teeuwen", "year": "2010", "difficulty": "Intermediate", "why_changed_field": "Shows how modern 'pure Shinto' categories were curated out of medieval Buddhist-Kami hybrids."},
        ],
    },
    "indigenous_animism": {
        "root_tier": "root",
        "influencers": [
            {"name": "Robin Wall Kimmerer", "era": "Contemporary", "role": "Botanist weaving Potawatomi Gift-Economy & ecological restoration"},
            {"name": "Tyson Yunkaporta / Graham Harvey", "era": "Contemporary", "role": "Reclaimed Relational Animism as sophisticated systems modeling"},
        ],
        "reading_ladder": [
            {"tier": "Entry Guide", "title": "Braiding Sweetgrass", "author": "Robin Wall Kimmerer", "year": "2013", "difficulty": "Accessible", "why_changed_field": "Synthesizes botany with Indigenous Gift-Reciprocity ecology poetically and rigorously."},
            {"tier": "Primary Classic", "title": "Sand Talk / Yoruba Oral Divination (Ifá)", "author": "Tyson Yunkaporta / Wande Abimbola", "year": "2019", "difficulty": "Accessible", "why_changed_field": "Demonstrates Indigenous knowledge networks & combinatorial oral memory compression."},
            {"tier": "Sharp Critique", "title": "Animism: Respecting the Living World", "author": "Graham Harvey", "year": "2005", "difficulty": "Intermediate", "why_changed_field": "Replaces colonial 'primitive superstition' caricatures with relational ontology critique."},
        ],
    },
}

_BUILTIN_TRADITIONS = [
    {
        "id": tid,
        "name": prof["name"],
        "family": prof["family"],
        "branches": ", ".join(prof["branches"]),
        "core_text": prof["core_text"],
        "goal": prof["primary_goal"],
        "axiom": prof["core_axiom"],
        "interactive": True,
        "root_tier": _TRADITION_METADATA[tid].get("root_tier", "core"),
        "influencers": _TRADITION_METADATA[tid]["influencers"],
        "reading_ladder": _TRADITION_METADATA[tid]["reading_ladder"],
    }
    for tid, prof in TRADITION_PROFILES.items()
]

RELIGION_ATLAS: dict[str, Any] = {
    "traditions": _BUILTIN_TRADITIONS,
    "thinkers": [
        {"name": "Thomas Aquinas (1225–1274)", "tradition": "Christianity · Scholastic", "thesis": "Faith & Aristotelian reason harmonize; Five Ways prove Pure Act sustaining contingent reality.", "counter": "Nāgārjuna & Hume question whether causal principles inside nature extrapolate safely outside it."},
        {"name": "Nāgārjuna (c. 150–250 CE)", "tradition": "Buddhism · Madhyamaka", "thesis": "Catuṣkoṭi Tetralemma proves nothing holds intrinsic essence (svabhāva); emptiness enables causality.", "counter": "Nyāya & Thomist realists argue relations without grounded terms collapse into nihilistic infinite regress."},
        {"name": "Moses Maimonides (1138–1204)", "tradition": "Judaism · Rationalist", "thesis": "Guide for the Perplexed: negative theology + allegorical reinterpretation whenever science proves fact.", "counter": "Kabbalists & later Pietists worried pure Aristotelian apophatic God feels cold to lived prayer."},
        {"name": "Al-Ghazālī (1058–1111)", "tradition": "Islam · Ash'ari / Sufi", "thesis": "Critiqued deductive necessity in causation (Incoherence of the Philosophers), fusing rigorous Fiqh with Sufi direct experience.", "counter": "Ibn Rushd (Averroes) rebutted that denying secondary natural causality undermines rational science itself."},
        {"name": "Zhuangzi (4th c. BCE)", "tradition": "Daoism · Perspectivist", "thesis": "Every categorical boundary depends on a vantage point; mastery (Cook Ding) flows via Wu Wei without forced ego.", "counter": "Confucian & Legalist critics argued pure perspectivism dissolves civic duty and shared justice."},
        {"name": "Confucius / Mengzi (551–289 BCE)", "tradition": "Confucianism · Ruism", "thesis": "Ritual discipline (Li) and filial cultivation train natural moral sympathy (Ren) into stable governance.", "counter": "Daoists & Mohists mocked ornate mourning hierarchies as artificial waste vs. universal impartial care."},
        {"name": "Ādi Śaṅkara (8th c. CE)", "tradition": "Hinduism · Advaita Vedānta", "thesis": "Only non-dual Brahman is unconditionally real; separation (Maya) stems from superposing finite limits onto Witness Awareness.", "counter": "Rāmānuja & Madhva defended qualified dualism: love (Bhakti) requires both Lover and Beloved."},
        {"name": "Guru Nanak (1469–1539)", "tradition": "Sikhism · Ik Onkar", "thesis": "Transcends Hindu/Muslim sectarian formalism via One Creative Light, honest householder work & egalitarian Langar.", "counter": "Rigid orthodox clergy opposed flattening caste and priestly ritual privileges."},
        {"name": "Epictetus & Marcus Aurelius (1st–2nd c. CE)", "tradition": "Stoicism · Roman Stoa", "thesis": "Dichotomy of Control: internal rational choice (prohairesis) suffices for flourishing regardless of fortune or status.", "counter": "Critics like Martha Nussbaum warn radical detachment undervalues vulnerable love and political grief."},
        {"name": "Baruch Spinoza (1632–1677)", "tradition": "Rationalist Pantheism / Text Criticism", "thesis": "Deus sive Natura (God or Nature) as one infinite intelligible substance; pioneered historical-critical Bible analysis.", "counter": "Orthodox theologians condemned stripping divine teleology and miracles from scripture."},
        {"name": "David Hume (1711–1776)", "tradition": "Secular Humanism · Empiricist", "thesis": "Anatomized custom, 'Bundle Self' skepticism, miracle probability bounds, and the Is–Ought Guillotine.", "counter": "Rationalists & Reformed epistemologists object that strict skepticism undermines induction itself."},
        {"name": "Alvin Plantinga (1932–Present)", "tradition": "Analytic Philosophy of Religion", "thesis": "Modally revived Ontological proof, Evolutionary Argument Against Naturalism & properly basic religious belief.", "counter": "Graham Oppy & naturalists argue modal symmetry grants equal footing to 'Great Pumpkin' parodies."},
        {"name": "J.L. Mackie (1917–1981)", "tradition": "Secular Analytic Skeptic", "thesis": "Miracle of Theism: sharpest Logical Problem of Evil & error-theory skepticism about objective cosmic values.", "counter": "Plantinga's Free-Will Defense convinced most philosophers to pivot from logical impossibility to evidential probability."},
        {"name": "Peter Singer (1946–Present)", "tradition": "Effective Altruism · Utilitarian", "thesis": "Distance doesn't discount moral urgency: affluent excess spent on trivial luxuries over dying strangers fails Drowning Child logic.", "counter": "Deontologists & relational ethicists protest erasing special loyalty to kin, neighbors, and rights."},
        {"name": "Derek Parfit (1942–2017)", "tradition": "Humanism / EA · Reductionist", "thesis": "Identity breaks down into psychological continuity (Relation R); weakening fixed ego lowers fear of death & widens altruism.", "counter": "Personhood realists argue moral agency and legal accountability break without an enduring subject."},
        {"name": "Joseph Smith (1805–1844)", "tradition": "Latter-day Saints · Restorationist", "thesis": "Reopened scriptural canon with living prophecy, non-Nicene social Trinity, eternal co-existent intelligences, and mutual-aid Zion covenants.", "counter": "Traditional Christians oppose non-Nicene finitism, while historical-critical scholars scrutinize 19th-century origins of Restoration texts."},
        {"name": "Joseph Henrich (1968–Present)", "tradition": "Cultural Evolution & CREDs", "thesis": "Costly signals, WEIRD psychology & supernatural policing scaled impersonal human trust from clans into civilizations.", "counter": "Purely rationalist theologians insist institutional usefulness never settles metaphysical truth claims."},
    ],
    "library": [
        {"title": "A History of God", "author": "Karen Armstrong", "year": "1993", "scope": "Abrahamic + Comparative", "tier": "Comparative & Systems", "difficulty": "Accessible", "why_changed_field": "Showed how the concept of 'God' evolved dynamically across millennia alongside philosophy and crisis."},
        {"title": "The Sacred and the Profane", "author": "Mircea Eliade", "year": "1957", "scope": "Phenomenology of Religion", "tier": "Comparative & Systems", "difficulty": "Accessible", "why_changed_field": "Classic anatomy of sacred space, cyclic myth vs historical time, and ritual renewal."},
        {"title": "The Varieties of Religious Experience", "author": "William James", "year": "1902", "scope": "Psychology & Pragmatism", "tier": "Primary Classic", "difficulty": "Intermediate", "why_changed_field": "Empirically classified mystical, saintly & divided-soul states long before fMRI scanners existed."},
        {"title": "The World's Religions", "author": "Huston Smith", "year": "1958", "scope": "Global Big-8 Classic", "tier": "Entry Guide", "difficulty": "Accessible", "why_changed_field": "Benchmark sympathetic introduction steelmanning the highest ideals of every major tradition."},
        {"title": "The WEIRDest People in the World", "author": "Joseph Henrich", "year": "2020", "scope": "Evolutionary Anthropology", "tier": "Comparative & Systems", "difficulty": "Intermediate", "why_changed_field": "Demonstrated how Western Church cousin-marriage bans rewired kinship, trust & modern secular individualism."},
        {"title": "The Righteous Mind", "author": "Jonathan Haidt", "year": "2012", "scope": "Moral Psychology", "tier": "Comparative & Systems", "difficulty": "Accessible", "why_changed_field": "Explains why moral tribes diverge cleanly across Care, Fairness, Loyalty, Authority & Sanctity axes."},
        {"title": "The Miracle of Theism", "author": "J.L. Mackie", "year": "1982", "scope": "Philosophy of Religion", "tier": "Sharp Critique", "difficulty": "Deep", "why_changed_field": "Widely regarded as the clearest philosophical audit testing every classic argument for and against theism."},
        {"title": "Warranted Christian Belief", "author": "Alvin Plantinga", "year": "2000", "scope": "Philosophy of Religion", "tier": "Primary Classic", "difficulty": "Deep", "why_changed_field": "Forced analytic philosophy to take Reformed epistemology and evolutionary naturalism critiques seriously."},
        {"title": "Reasons and Persons", "author": "Derek Parfit", "year": "1984", "scope": "Secular / EA Foundations", "tier": "Primary Classic", "difficulty": "Deep", "why_changed_field": "Converged independently with Buddhist Anatta while launching modern population ethics & Effective Altruism."},
        {"title": "Doing Good Better", "author": "William MacAskill", "year": "2015", "scope": "Effective Altruism", "tier": "Entry Guide", "difficulty": "Accessible", "why_changed_field": "Codified quantified triage, 10% Giving pledges, and counterfactual moral impact."},
        {"title": "How to Be a Stoic", "author": "Massimo Pigliucci", "year": "2017", "scope": "Stoicism", "tier": "Entry Guide", "difficulty": "Accessible", "why_changed_field": "Built a crisp practical bridge between Epictetus's ancient logic/ethics and modern CBT."},
        {"title": "Misquoting Jesus", "author": "Bart D. Ehrman", "year": "2005", "scope": "Textual Philology", "tier": "Sharp Critique", "difficulty": "Accessible", "why_changed_field": "Exposed manuscript transmission realities and scribal edits across ancient Christian codices."},
        {"title": "Why Buddhism Is True", "author": "Robert Wright", "year": "2017", "scope": "Buddhism & Cognitive Sci", "tier": "Comparative & Systems", "difficulty": "Accessible", "why_changed_field": "Grounded No-Self and meditation cleanly inside evolutionary neuroscience without dogma."},
        {"title": "Not in God's Name", "author": "Rabbi Jonathan Sacks", "year": "2015", "scope": "Abrahamic Textual Ethics", "tier": "Comparative & Systems", "difficulty": "Accessible", "why_changed_field": "Diagnosed pathological dualism in Abrahamic violence using game theory & close reading of Genesis."},
        {"title": "Religion Explained", "author": "Pascal Boyer", "year": "2001", "scope": "Cognitive Science of Religion", "tier": "Comparative & Systems", "difficulty": "Intermediate", "why_changed_field": "Explains why minimally counterintuitive concepts stick so effortlessly in human memory."},
        {"title": "Joseph Smith: Rough Stone Rolling", "author": "Richard Lyman Bushman", "year": "2005", "scope": "Latter-day Saints", "tier": "Comparative & Systems", "difficulty": "Intermediate", "why_changed_field": "Acclaimed cultural biography balancing sympathetic archival immersion with rigorous academic candor."},
        {"title": "Why Strict Churches Are Strong", "author": "Laurence Iannaccone", "year": "1994", "scope": "Economics of Religion", "tier": "Comparative & Systems", "difficulty": "Intermediate", "why_changed_field": "Formalized rational-choice free-rider screening proving why costly lifestyle standards boost church commitment."},
    ],
    "philosophy_of_religion": [
        {
            "id": "cosmological",
            "title": "1. Cosmological & Contingency Arguments",
            "core_formulation": "Every contingent state depends -> No infinite hierarchical regress -> Necessary Ground",
            "pro_label": "Kalam, Aquinas & Leibniz PSR",
            "pro_case": "Borrowing existence right now cannot sustain itself unless anchored in a Necessary Existent (Wājib al-Wujūd / Pure Act) whose essence IS existence.",
            "pro_thinkers": "Aristotle, Ibn Sīnā, Thomas Aquinas, Leibniz, W.L. Craig",
            "con_label": "Humean Composition, Brute Fact & Nāgārjuna",
            "con_case": "Explaining internal parts never proves the whole needs an external cause; the universe may be brute, or depend purely symmetrically via Pratītyasamutpāda.",
            "con_thinkers": "David Hume, Bertrand Russell, Nāgārjuna, Sean Carroll",
            "credence_pivot": "Even if a Necessary Ground exists, bridging from 'Impersonal Ground' to 'Personal Lawgiver' needs a huge second leap.",
            "key_books": "Aquinas's Summa (I q.2) vs. Hume's Dialogues & Nāgārjuna's MMK",
        },
        {
            "id": "teleological",
            "title": "2. Teleological, Fine-Tuning & Evolutionary Debunking",
            "core_formulation": "P(ConstantsPermitLife | Chance) << P(ConstantsPermitLife | Design)",
            "pro_label": "Bayesian Fine-Tuning & Intelligibility",
            "pro_case": "Small tweaks to cosmological constant Λ, strong force, or quark ratios forbid atoms/stars—strongly raising likelihood ratios under purposeful calibration.",
            "pro_thinkers": "Robin Collins, Richard Swinburne, Paul Davies",
            "con_label": "Anthropic Multiverse & Darwinian Selection",
            "con_case": "Observer selection ensures we only measure life-permitting pockets across an eternal multiverse—and Sharon Street's debunking targets moral/theistic intuitions.",
            "con_thinkers": "Richard Dawkins, Max Tegmark, Victor Stenger, Sharon Street",
            "credence_pivot": "Do cosmic constants reflect intentional calibration, or observer selection inside a vast physical ensemble?",
            "key_books": "Swinburne's Existence of God vs. Mackie's Miracle of Theism",
        },
        {
            "id": "ontological",
            "title": "3. Ontological Arguments (Anselm -> Gödel's Modal Proof)",
            "core_formulation": "◊□G ∧ (□G -> ∀worlds G) => □G  (in S5 Modal Logic)",
            "pro_label": "Anselm & Plantinga's Modal S5",
            "pro_case": "Maximal greatness entails necessary existence across all possible worlds. If such a being is even genuinely possible in S5 logic, it exists necessarily.",
            "pro_thinkers": "Anselm, Descartes, Kurt Gödel, Alvin Plantinga",
            "con_label": "Kant's Predicate Rule & Oppy Parodies",
            "con_case": "Existence isn't a real property added to concepts, and identical S5 syntax equally proves a 'Maximally Great Empty Universe' or Gaunilo's Lost Island!",
            "con_thinkers": "Gaunilo, Immanuel Kant, Graham Oppy",
            "credence_pivot": "The battle sits entirely in Modal Premise 1: whether maximal necessary greatness is genuinely coherently possible.",
            "key_books": "Plantinga's Nature of Necessity vs. Oppy's Ontological Arguments",
        },
        {
            "id": "evil_hiddenness",
            "title": "4. Problem of Evil & Divine Hiddenness",
            "core_formulation": "(Omnipotent ∧ Omniscient ∧ Omnibenevolent) vs. Apparent Gratuitous Suffering",
            "pro_label": "Free-Will, Soul-Making & Karma/Buddhist Bypasses",
            "pro_case": "True moral love requires uncoerced freedom (Plantinga), finite souls mature through peril (Hick)—or Eastern models drop an omnipotent planner completely.",
            "pro_thinkers": "Alvin Plantinga, John Hick, Eleonore Stump, Śāntideva",
            "con_label": "Logical Evil, Rowe's Fawn & Schellenberg Hiddenness",
            "con_case": "Slow animal suffering before humans existed (Rowe) and sincere non-resistant non-believers (Schellenberg) drop benevolent-planner odds steeply.",
            "con_thinkers": "J.L. Mackie, William Rowe, J.L. Schellenberg",
            "credence_pivot": "Why would an infinitely loving creator allow terrible harm or stay silent before honest seekers?",
            "key_books": "Mackie's Evil & Omnipotence vs. Schellenberg's Divine Hiddenness",
        },
        {
            "id": "epistemology",
            "title": "5. Religious Epistemology: Pragmatism vs. Evidentialism",
            "core_formulation": "Expected Decision Utility vs. W.K. Clifford's Evidential Proportion Rule",
            "pro_label": "Pascal's Wager, James & Reformed Epistemology",
            "pro_case": "Under forced life choices where evidence stays underdetermined (William James) or finite stakes meet infinite payoffs (Pascal), trust can be rationally warranted.",
            "pro_thinkers": "Blaise Pascal, William James, Søren Kierkegaard, Alvin Plantinga",
            "con_label": "Clifford's Ethics of Belief & Many-Gods Critique",
            "con_case": "Clifford: it is wrong everywhere to believe on insufficient evidence. Plus Pascal collapses when competing mutually punishing deities crowd the payoff matrix!",
            "con_thinkers": "W.K. Clifford, Alan Hájek, Paul Draper",
            "credence_pivot": "Are worldviews hypotheses graded strictly like physics, or lived existential commitments under uncertainty?",
            "key_books": "William James's Will to Believe vs. Clifford's Ethics of Belief",
        },
        {
            "id": "language_mysticism",
            "title": "6. Religious Language, Mysticism & Cognitive Science",
            "core_formulation": "Falsifiability vs. Apophatic Negation vs. Predictive Brain Priors",
            "pro_label": "Via Negativa, Language Games & Mystical Core",
            "pro_case": "Maimonides & Wittgenstein show sacred speech expresses lived form-of-life, humility, and non-dual phenomenology rather than crude lab predictions.",
            "pro_thinkers": "Maimonides, Wittgenstein, William James, Meister Eckhart",
            "con_label": "Flew's Gardener & Neural Constructivism",
            "con_case": "Antony Flew warns claims qualified endlessly die 'the death of a thousand qualifications'—and predictive-brain models generate oceanic unity deterministically.",
            "con_thinkers": "A.J. Ayer, Antony Flew, Steven Katz, Pascal Boyer",
            "credence_pivot": "Does contemplative awe reveal deeper reality, or illuminate remarkable plastic capacities inside biological minds?",
            "key_books": "Maimonides' Guide vs. Flew's Theology & Falsification; Boyer's Religion Explained",
        },
    ],
    "mechanisms": [
        {"name": "Costly Signaling (CREDs)", "formula": "Net_Trust = B_coop - C_defection", "role": "Unfakeable visible commitments screen opportunistic free-riders and stabilize public goods."},
        {"name": "Vedic Patha Checksums", "formula": "11 Permutation Forms", "role": "Forward-backward syllabic interlocking turns human memory into error-detecting phonetic code."},
        {"name": "Catuṣkoṭi Tetralemma", "formula": "P, ¬P, (P∧¬P), ¬(P∨¬P)", "role": "Systematic 4-way refutation dissolving hidden metaphysical reification."},
        {"name": "Kuramoto Phase-Locking", "formula": "R = |1/N ∑ e^(iθ_j)|", "role": "Chanting/dancing together pulls divergent individual oscillators into cohesive collective synchrony."},
        {"name": "0.1 Hz Vagal Resonance", "formula": "f ≈ 6 breaths/min = 0.1 Hz", "role": "Synchronizes respiratory sinus arrhythmia with Mayer blood-pressure waves cleanly."},
        {"name": "Routinization of Charisma", "formula": "Founder -> Canon / Office", "role": "Max Weber's law: movements either encode durable offices/texts on founder death or split."},
        {"name": "Hermeneutic Elasticity", "formula": "Literal <-> Allegorical (Ta'wil)", "role": "Escape valves like Two-Books & Midrash let traditions integrate astronomy/biology without shattering."},
        {"name": "Asabiyyah Cycles (Ibn Khaldūn)", "formula": "Solidarity -> Luxury -> Fragility", "role": "Explains ~4-generation rise and softening of cohesive frontier movements into urban empires."},
    ],
}

RELIGION_GLOSSARY: list[dict[str, str]] = [
    {"term": "Axial Age", "category": "History", "intuition": "Karl Jaspers's term for ~800–200 BCE when Buddha, Confucius, Prophets & Greek philosophy independently centered ethics & introspection."},
    {"term": "Orthodoxy vs Orthopraxy", "category": "Taxonomy", "intuition": "Emphasizing right creed/belief (typical in Christian creeds) vs. right daily practice/law (Halakha, Fiqh, Confucian Li)."},
    {"term": "Costly Signaling (CREDs)", "category": "Game Theory", "intuition": "Credibility-Enhancing Displays: costly rituals/taboos that prove sincere group commitment because fakers won't pay the price."},
    {"term": "Effective Altruism (EA)", "category": "Worldviews", "intuition": "Secular philosophy uniting Singer's impartial rescue imperative, Giving What We Can 10% pledges & quantified triage."},
    {"term": "Dichotomy of Control (Prohairesis)", "category": "Stoicism", "intuition": "Epictetus's core distinction separating controllable rational assent from indifferent external fortune."},
    {"term": "Anekāntavāda", "category": "Jainism", "intuition": "Many-sided pluralism: no single narrow proposition exhausts multi-aspectual reality (Blind Men & Elephant)."},
    {"term": "Pratītyasamutpāda", "category": "Buddhism", "intuition": "Dependent Origination: every phenomenon arises only through mutual network conditions without independent self-essence."},
    {"term": "Catuṣkoṭi (Tetralemma)", "category": "Logic", "intuition": "Four-cornered logical filter (Is / Is Not / Both / Neither) deployed by Nāgārjuna to collapse rigid metaphysical labels."},
    {"term": "Śūnyatā", "category": "Buddhism", "intuition": "Emptiness of inherent isolated essence—not a void, but the relational openness making change possible."},
    {"term": "Ātman / Brahman", "category": "Hinduism", "intuition": "Individual witness awareness (Ātman) and ultimate cosmic ground (Brahman), identical in Advaita Vedānta."},
    {"term": "Wu Wei", "category": "Daoism", "intuition": "Effortless non-forcing action aligned with natural momentum rather than anxious micromanagement."},
    {"term": "Li & Ren", "category": "Confucianism", "intuition": "Embodied ritual etiquette (Li) training humane empathetic virtue (Ren) across relationships."},
    {"term": "Tawhid & Isnad", "category": "Islam", "intuition": "Radical indivisible Oneness (Tawhid) alongside cryptographic narrator provenance chains (Isnad)."},
    {"term": "Pikuach Nefesh / Darura", "category": "Ethics", "intuition": "Explicit religious emergency rules overriding formal ritual prohibitions whenever human life is at stake."},
    {"term": "Theodicy & Hiddenness", "category": "Phil. of Religion", "intuition": "Reconciling omnipotent benevolence with gratuitous suffering and sincere non-resistant non-belief."},
    {"term": "Ik Onkar & Langar", "category": "Sikhism", "intuition": "One Creative Reality paired with a free communal kitchen deliberately mixing castes and strangers equally."},
    {"term": "Kuramoto Synchrony (R)", "category": "Mind-Tech", "intuition": "Mathematical order parameter `0..1` measuring how tightly chanting or moving participants phase-lock."},
    {"term": "Default Mode Network (DMN)", "category": "Neuroscience", "intuition": "Brain network generating self-narrative time-travel and rumination; down-regulated during focused/non-dual practice."},
    {"term": "Routinization of Charisma", "category": "Sociology", "intuition": "Max Weber's model of how fragile visionary movements convert into enduring legal-textual institutions."},
    {"term": "Asabiyyah", "category": "Sociology", "intuition": "Ibn Khaldūn's measure of deep group solidarity decaying over urban comfort generations."},
    {"term": "Open Canon & Living Prophecy", "category": "Restorationism", "intuition": "The principle that revelation and canon remain open rather than sealed inside first-century antiquity."},
    {"term": "Eternal Progression (Theosis)", "category": "LDS Theology", "intuition": "Embodied uncreated intelligences advancing ethically and relationally alongside a finite, loving cosmic parent."},
    {"term": "Evidential Problem of Evil", "category": "Phil. of Religion", "intuition": "Rowe & Schellenberg's Bayesian objection: gratuitous animal suffering and sincere non-belief sharply lower omnibenevolent planner odds."},
    {"term": "Iannaccone Strictness Effect", "category": "Economics of Religion", "intuition": "High behavioral screening costs (tithing, diet, dress) weed out lukewarm free-riders and raise per-member mutual aid."},
]

RELIGION_SRS_CARDS: list[dict[str, Any]] = [
    {"id": f"rel-srs-{i+1}", "unit_id": u_id, "topic": topic, "difficulty": diff, "card_type": "concept", "front": front, "back": back, "hint": hint, "formula_or_smiles": formula}
    for i, (u_id, topic, diff, front, back, hint, formula) in enumerate([
        ("rel1-lineage", "Axial Age Pivot", "foundational", "What shared shift defines Jaspers's Axial Age (~800–200 BCE) across India, China, Levant & Greece?", "Religions pivoted from transactional crop/war bargains with local gods toward universal ethics & interior reflection.", "Buddha, Confucius, Prophets, Stoics.", "Urbanization -> Ethics"),
        ("rel1-lineage", "70 CE Rabbinic Pivot", "core", "How did Judaism survive the 70 CE destruction of the Jerusalem Temple without collapsing?", "Yochanan ben Zakkai shifted the core protocol from a single geographic altar to portable Torah study, debate, and synagogues.", "Decentralized text vs physical building.", "Temple -> Portable Canon"),
        ("rel1-lineage", "Routinization of Charisma", "core", "What institutional crisis triggers schisms (like Sunni/Shia or monastic splits) right after a founder dies?", "Max Weber's 'Routinization of Charisma': followers clash over whether authority passes via bloodline, elected council, or canonized text.", "Who holds legitimacy after Day 1?", "Charisma -> Office / Text"),
        ("rel1-lineage", "Printing Press Schism", "core", "Why did the 1517 Reformation fragment into many more denominations than earlier medieval schisms?", "Vernacular printing collapsed text distribution costs and removed clerical gatekeeping over private interpretation.", "Cost of copying dropped sharply.", "1/Cost_print -> Fission"),
        ("rel2-metaphysics", "Aquinas Uncaused Ground", "core", "Why does Thomas Aquinas distinguish a vertical sustaining cause from a past horizontal domino chain?", "Even an eternally old universe needs a non-contingent Necessary Ground (Pure Act) holding existence open at every present instant.", "Not 'who pushed first domino'.", "Sustaining Ground != Temporal Start"),
        ("rel2-metaphysics", "Nāgārjuna on Svabhāva", "core", "How does Nāgārjuna critique self-existent independent First Causes or eternal substances?", "Anything truly independent (svabhāva) would be changeless and isolated—incapable of causing or interacting with anything else.", "Dependence enables causation.", "No Svabhava -> Causal Web"),
        ("rel2-metaphysics", "Catuṣkoṭi Tetralemma", "core", "Name the four corners tested in Nāgārjuna's Tetralemma.", "Is, Is Not, Both Is & Is Not, and Neither Is nor Is Not.", "Beyond binary A or ~A.", "{P, ~P, P&~P, ~P&~~P}"),
        ("rel2-metaphysics", "Anatta vs Parfit Reductionism", "foundational", "How does Derek Parfit's Reductionism converge with Buddhist Anatta while powering Effective Altruism?", "Reducing personal identity to psychological continuity weakens rigid ego borders, making distant/future strangers count equally.", "Reasons and Persons (1984).", "Relation R -> Impartiality"),
        ("rel3-canon", "Vedic Oral Checksums", "core", "How did Vedic reciters preserve ancient hymns orally with lower drift than many medieval manuscripts?", "Through 11 interlocking permutation patterns (Pathas) acting like algorithmic parity checks across syllable order.", "Forward-backward error checking.", "11 Patha Permutations"),
        ("rel3-canon", "Isnad Citation Graphs", "foundational", "What engineering purpose does the 'Isnad' chain serve before a Hadith report?", "Tracks exact human transmission lineage so scholars can audit honesty, overlap, and weak links like a provenance DAG.", "Graph of narrators.", "Matn + Isnad Graph"),
        ("rel3-canon", "Hermeneutic Elasticity", "core", "What rule did Maimonides and Ibn Rushd (Averroes) share for resolving clashes between science and literal scripture?", "Proven natural truth mandates allegorical reinterpretation of surface metaphor, since truth cannot contradict truth.", "Two Books cannot clash.", "Proof => Allegorical Ta'wil"),
        ("rel3-canon", "Plantinga vs Many-Gods", "core", "Where do S5 Modal Ontological proofs and Pascal's Wager draw their sharpest modern philosophical critiques?", "Modal proofs face Gaunilo/Oppy coherence parodies on Premise 1, while Pascal collapses when rival deities alter the payoff matrix.", "Oppy & Hájek objections.", "Modal Symmetry / Many-Gods"),
        ("rel4-ethics", "Life-Saving Escape Valves", "foundational", "Name the Jewish and Islamic legal doctrines that explicitly suspend ritual rules to save human life.", "Jewish Pikuach Nefesh and Islamic Darura (necessity overrides formal prohibition).", "'Live by them, not die.'", "Life > Ritual Rule"),
        ("rel4-ethics", "Confucian Quan", "core", "How does Mencius resolve the conflict between strict etiquette and pulling a drowning sister-in-law from water?", "Via Quan (moral weighing/discretion): failing to save a life using literal etiquette makes one 'a wolf.'", "Situational weighting over rigidity.", "Quan(Life) > Li(Form)"),
        ("rel4-ethics", "Second Arrow of Dukkha", "foundational", "In early Buddhism's 'Two Arrows' model, which component is avoidable even when physical misfortune strikes?", "The 'second arrow'—mental resistance, panic, and ego-narrative piled onto raw physical pain (the first arrow).", "Biological signal vs craving loop.", "Pain (1st) != Suffering (2nd)"),
        ("rel4-ethics", "Secular Tithing (EA 10%)", "core", "How do Sikh 10% Dasvandh, Islamic Zakāt, and Effective Altruism's Giving What We Can pledge mirror one another?", "All three counter selfish comfort via habitual systematic income/wealth pledges funding high-impact public welfare.", "Singer + MacAskill.", "10% Pledge / Audited ROI"),
        ("rel5-gametheory", "Costly Signaling (CREDs)", "core", "How does Joseph Henrich's / Richard Sosis's Costly Signaling theory explain strict religious taboos?", "Hard-to-fake time, diet, or ritual sacrifices filter out opportunistic free-riders and prove genuine cooperative intent.", "Cheap talk fails to screen.", "B_trust - C_signal > 0"),
        ("rel5-gametheory", "Commune Survival Gap", "core", "In Sosis & Bressler's historical dataset of 19th-century US communes, which survived longer: secular or costly religious ones?", "Religious communes imposing costly obligations lasted roughly ~4× longer due to tighter free-rider screening.", "200 communes tracked.", "~4x Survival Advantage"),
        ("rel5-gametheory", "Asabiyyah Cycles", "core", "According to Ibn Khaldūn (1377), why do austere founding movements gradually lose cohesion after conquering rich cities?", "Urban luxury and outsourced mercenaries erode the shared hardship solidarity (Asabiyyah) that built their power.", "4-generation cycle in Muqaddimah.", "High Asabiyyah -> Luxury Decay"),
        ("rel5-gametheory", "Egalitarian Langar Design", "foundational", "How does the Sikh Langar (free communal kitchen) act as social anti-caste technology?", "Requiring kings and laborers to sit side-by-side on the floor sharing identical food breaks hierarchy in embodied action.", "Orthopraxy rewires status.", "Equal Floor + Open Table"),
        ("rel6-mindtech", "Kuramoto Order R", "core", "In collective chanting or ritual dance, what does the Kuramoto order parameter `R` measure (0 to 1)?", "Degree of phase synchrony across participants—rising steeply once mutual coupling K crosses critical threshold Kc.", "0 = random, 1 = phase-locked.", "R = |1/N sum e^(i theta)|"),
        ("rel6-mindtech", "0.1 Hz Resonance Cadence", "core", "Why do Catholic Rosaries, Yoga Pranayama, and rhythmic Dhikr cluster near ~5.5–6 breaths per minute?", "At ~0.1 Hz (~10s/cycle), respiratory sinus arrhythmia resonates directly with arterial baroreflex blood-pressure waves.", "Physiological vagal resonance.", "6 bpm = 0.1 Hz Peak"),
        ("rel6-mindtech", "DMN Quietening", "foundational", "What neural network typically shows reduced activity and looser self-boundary loops during deep Śamatha or Non-Dual practice?", "The Default Mode Network (DMN)—especially posterior cingulate & medial prefrontal self-narrative hubs.", "Task-negative ruminative hub.", "Anchor -> Low DMN Gain"),
        ("rel6-mindtech", "Predictive Prior Relaxation", "core", "In modern computational neuroscience (REBUS / predictive coding), how do deep contemplative states alter perception?", "By temporarily loosening rigid top-down ego/world priors so fresh sensory evidence updates smoothly.", "Precision-weighting balance.", "Relaxed Top-Down Priors"),
    ])
]


def get_full_religion_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "religion",
        "units": RELIGION_UNITS,
        "labs": RELIGION_LABS,
        "quiz_questions": RELIGION_QUIZ_QUESTIONS,
        "rubric_challenges": RELIGION_RUBRIC_CHALLENGES,
        "atlas": RELIGION_ATLAS,
        "glossary": RELIGION_GLOSSARY,
    }
