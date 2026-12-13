"""Curriculum units, guided labs, quiz bank, rubric challenges, atlas, glossary & SRS cards for Comparative Religion."""

from __future__ import annotations

from typing import Any

from app.factories.religion.engine import TRADITION_PROFILES

RELIGION_UNITS: list[dict[str, Any]] = [
    {
        "id": "rel1-lineage",
        "code": "Unit 1",
        "title": "Axial Roots, Phylogenetic Lineages & Schism Engines",
        "subtitle": "How Traditions Diverge, Merge & Routinize Charisma From 2200 BCE to Today",
        "duration_min": 22,
        "accent": "#fbbf24",
        "description": "Map Abrahamic, Dharmic, and East Asian branches as evolving cultural phylogenies shaped by exile, printing presses, and syncretism.",
        "key_concepts": ["Axial Age Pivot", "Routinization of Charisma", "Rabbinic Portable Pivot", "Sunni–Shia & Reformation", "Silk Road Syncretism"],
    },
    {
        "id": "rel2-metaphysics",
        "code": "Unit 2",
        "title": "Metaphysics & First-Cause Logic (Aquinas vs. Nāgārjuna)",
        "subtitle": "Necessary Being, Linear vs. Cyclic Time & Dialectical Thinkers Head-to-Head",
        "duration_min": 24,
        "accent": "#818cf8",
        "description": "Contrast Transcendent Creator architectures, Immanent Non-Dual Brahman, Nāgārjuna's Tetralemma emptiness, and Secular Naturalism.",
        "key_concepts": ["Necessary Ground", "Pratītyasamutpāda", "Tetralemma (Catuṣkoṭi)", "Advaita Non-Duality", "Hume's Composition Critique"],
    },
    {
        "id": "rel3-canon",
        "code": "Unit 3",
        "title": "Textual Philology, Oral Checksums & Hermeneutic Protocols",
        "subtitle": "Vedic Recitation Fault-Tolerance, Hadith Isnad Graphs & Allegorical Error-Handling",
        "duration_min": 22,
        "accent": "#38bdf8",
        "description": "Examine how religions transmit fidelity across millennia via 11-way Vedic permutations, Masoretic counters, and Averroes/Maimonides' Two-Books rules.",
        "key_concepts": ["Vedic Oral Checksums", "Isnad Authentication Graph", "Masoretic Parity Counters", "Two-Books Rule", "Hermeneutic Elasticity"],
    },
    {
        "id": "rel4-ethics",
        "code": "Unit 4",
        "title": "Moral Engines & Side-by-Side Dilemma Derivations",
        "subtitle": "Life-Saving Overrides, Theodicy Trade-Offs & Wealth Anti-Usury Architecture",
        "duration_min": 22,
        "accent": "#ec4899",
        "description": "See why Jewish Pikuach Nefesh, Islamic Darura, Confucian Quan, and Buddhist Upāya solve hard edge-case dilemmas from radically different axioms.",
        "key_concepts": ["Pikuach Nefesh", "Darura & Zakāt", "Karma vs Free-Will Theodicy", "Confucian Quan", "Upāya & Ahimsa"],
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
            {"id": "rl1-s1", "title": "Inspect the Axial Age Pivot (-500 BCE)", "instruction": "Set the Timeline Scrubber near -500 BCE in Lineage & Schism Lab.", "intuition": "Buddha, Confucius, Upanishads & Prophets emerge almost simultaneously.", "takeaway": "Urbanization & literacy shift focus from ritual bargains to interior ethics.", "action": {"tab": "lineage-lab", "eraYear": -450, "focusTrunk": "all"}},
            {"id": "rl1-s2", "title": "Trace 70 CE Temple Collapse -> Portable Text", "instruction": "Advance the scrubber past 100 CE and inspect Rabbinic vs Early Christian split.", "intuition": "Destroying the physical center forces survival into distributed debate networks.", "takeaway": "Portable text networks outlast fixed stone temples cleanly.", "action": {"tab": "lineage-lab", "eraYear": 250, "focusTrunk": "Abrahamic"}},
            {"id": "rl1-s3", "title": "Witness 1517 Print & 1499 Sikh Synthesis", "instruction": "Slide to 1700 CE and compare Protestant fragmentation with Khalsa institutional lock-in.", "intuition": "Replication tech changes schism velocity dramatically.", "takeaway": "Technology & institutional rules shape theology as deeply as ideas.", "action": {"tab": "lineage-lab", "eraYear": 1700, "focusTrunk": "all"}},
        ],
    },
    {
        "id": "rlab-2-metaphysics",
        "unit_id": "rel2-metaphysics",
        "title": "Lab 2 · Pit Aquinas vs. Nāgārjuna on First Cause",
        "difficulty": "Core",
        "duration_min": 12,
        "goal": "Overlay 6-axis religious topologies and run the First Cause dialectical confrontation.",
        "steps": [
            {"id": "rl2-s1", "title": "Overlay Judaism, Buddhism & Secular Naturalism", "instruction": "Open Axiomatic Dilemma Arena and select Judaism + Buddhism + Stoic/Secular.", "intuition": "Spot sharp divergence on Time Linearity, Transcendence & Signaling Cost.", "takeaway": "Traditions aren't merely answering the same question differently—their axioms diverge.", "action": {"tab": "framework-lab", "dilemmaId": "first_cause", "traditions": ["judaism", "buddhism", "stoic_secular"]}},
            {"id": "rl2-s2", "title": "Examine the Aquinas vs Nāgārjuna Clash", "instruction": "Read the dialectical matchup card and trace both arguments cleanly.", "intuition": "Aquinas demands a Necessary Ground; Nāgārjuna proves fixed independent essence blocks causality.", "takeaway": "Both sides stay internally rigorous once you accept their core premise.", "action": {"tab": "framework-lab", "dilemmaId": "first_cause", "traditions": ["christianity", "buddhism", "hinduism"]}},
            {"id": "rl2-s3", "title": "Open Ch. 2 Dialectical Codex", "instruction": "Read Codex Ch. 2 on Catuṣkoṭi Tetralemma and Cyclic vs Linear time.", "intuition": "Four-cornered logic breaks strict Western Excluded Middle habits.", "takeaway": "Formal logic clarifies why East-West metaphysics talk past each other without translation.", "action": {"tab": "codex", "codexUnitId": "rel2-metaphysics"}},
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
            {"id": "rl3-s1", "title": "Run 'Science vs Literal Text' Dilemma", "instruction": "Switch the Dilemma Arena to Reason vs Revelation across Judaism, Islam, Buddhism & Christianity.", "intuition": "Maimonides & Averroes codify allegorical escape valves explicitly.", "takeaway": "Hermeneutic Elasticity predicts how smoothly a tradition absorbs new science.", "action": {"tab": "framework-lab", "dilemmaId": "reason_vs_revelation", "traditions": ["judaism", "islam", "buddhism"]}},
            {"id": "rl3-s2", "title": "Inspect Vedic Oral Checksums in Codex", "instruction": "Open Codex Ch. 3 to see how Ghana-patha forward-back permutations beat early parchment drift.", "intuition": "Permutation memorization acts like cryptographic Hamming parity checks.", "takeaway": "Oral traditions can achieve higher bit-fidelity than careless copying.", "action": {"tab": "codex", "codexUnitId": "rel3-canon"}},
            {"id": "rl3-s3", "title": "Audit Thinker Cards in Atlas", "instruction": "Review Maimonides, Al-Ghazālī & Spinoza inside Dialectical Thinkers Atlas.", "intuition": "Internal philosophical critics shaped theology just as deeply as outsiders.", "takeaway": "Strong traditions wrestle openly with their own sharpest rationalists.", "action": {"tab": "atlas", "atlasSection": "thinkers"}},
        ],
    },
    {
        "id": "rlab-4-ethics",
        "unit_id": "rel4-ethics",
        "title": "Lab 4 · Moral Override & Economic Rule Stress-Test",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Compare life-saving escape valves and anti-usury redistribution across civilizations.",
        "steps": [
            {"id": "rl4-s1", "title": "Test 'Truth vs. Life' Override Protocols", "instruction": "Load the Truth vs Life dilemma across Judaism, Islam, Confucianism & Stoic/Secular.", "intuition": "Pikuach Nefesh, Darura, and Quan independently converge on human survival over formalism.", "takeaway": "Different starting axioms often converge on identical safety overrides.", "action": {"tab": "framework-lab", "dilemmaId": "truth_vs_life", "traditions": ["judaism", "islam", "confucianism", "stoic_secular"]}},
            {"id": "rl4-s2", "title": "Inspect Wealth & Anti-Free-Rider Design", "instruction": "Switch to Wealth & Interest and compare Shemittah, Zakāt & Langar.", "intuition": "Compounding debt concentration destroys group solidarity without systemic resets.", "takeaway": "Ancient ethics double as macroeconomic stabilization protocols.", "action": {"tab": "framework-lab", "dilemmaId": "wealth_and_interest", "traditions": ["judaism", "islam", "sikhism"]}},
            {"id": "rl4-s3", "title": "Practice Unit 4 Diagnostics", "instruction": "Answer ethics derivation checks in Play & Refresh.", "intuition": "Spot how deontological, karmic, and virtue frameworks frame tradeoffs.", "takeaway": "Ethical coherence can be audited like formal software logic.", "action": {"tab": "drills", "unitId": "rel4-ethics"}},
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
]

RELIGION_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "rel-q1", "unit_id": "rel1-lineage", "question": "After Rome destroyed the Second Temple in 70 CE, how did Rabbinic Judaism survive without its central altar?", "options": ["Wait passively for foreign restoration", "Pivoted core protocol from localized sacrifice to distributed Torah/Talmud debate and synagogues", "Banned written commentary completely", "Merged directly into Stoic politics"], "correct_index": 1, "explanation": "Moving authority from physical geography to a portable textual-legal protocol made Judaism resilient across diaspora."},
    {"id": "rel-q2", "unit_id": "rel1-lineage", "question": "How did Guru Gobind Singh structurally prevent future corrupt human succession cults in Sikhism (1708)?", "options": ["Appointed hereditary monarchs", "Declared the canonical scripture (Guru Granth Sahib) the final Eternal Guru alongside communal Khalsa decision-making", "Outlawed congregations", "Converted to silent monasticism"], "correct_index": 1, "explanation": "Freezing canonical authority inside an invariant text ended charismatic succession crises."},
    {"id": "rel-q3", "unit_id": "rel2-metaphysics", "question": "What is Nāgārjuna's sharpest philosophical counter-attack against Aquinas-style self-existent First Causes (svabhāva)?", "options": ["Only numbers exist", "Anything possessing wholly independent, self-contained essence would be frozen and incapable of causal interaction or change", "Time runs backward", "Logic never applies to language"], "correct_index": 1, "explanation": "If X depends on nothing else, X cannot be altered to produce new effects—hence interdependent emptiness (Śūnyatā) enables causality."},
    {"id": "rel-q4", "unit_id": "rel2-metaphysics", "question": "In Nāgārjuna's Catuṣkoṭi (Tetralemma), what are the 4 logical options tested and rejected for any ultimate metaphysical predicate?", "options": ["Up, Down, Left, Right", "Is, Is Not, Both Is & Is Not, Neither Is nor Is Not", "Past, Present, Future, Eternal", "True, Probable, False, Random"], "correct_index": 1, "explanation": "Tetralemma systematically exposes hidden reification whenever concepts claim absolute unconditioned essence."},
    {"id": "rel-q5", "unit_id": "rel3-canon", "question": "How did Vedic Brahmins preserve the 10,000+ verse Rigveda orally with near-zero drift for ~3,000 years?", "options": ["Carving stones annually", "Training 11 interlocking forward-backward permutation patterns (Pathas like Ghana-patha) acting as parity checksums", "Restricting verses to 10 lines", "Singing at random pitch"], "correct_index": 1, "explanation": "Because every syllable appeared inside multiple ordered permutations, dropping or flipping even one accent broke the pattern loudly."},
    {"id": "rel-q6", "unit_id": "rel3-canon", "question": "What rule did BOTH Maimonides (Judaism) and Ibn Rushd/Averroes (Islam) endorse when proven science conflicted with literal scripture?", "options": ["Burn astronomy books", "Truth cannot contradict truth: reinterpret the literal surface verse allegorically", "Split the universe into two incompatible truths", "Halt science permanently"], "correct_index": 1, "explanation": "Both medieval rationalists treated demonstrative empirical proof as a trigger for allegorical hermeneutics (Ta'wil / Peshat-Sod)."},
    {"id": "rel-q7", "unit_id": "rel4-ethics", "question": "In Jewish Pikuach Nefesh, Islamic Darura, and Confucian Quan, what happens when a formal ritual rule threatens an innocent life?", "options": ["The ritual holds unconditionally", "The rule explicitly overrides/suspends in favor of preserving human life", "A random lot decides", "The rule doubles in strictness"], "correct_index": 1, "explanation": "Despite differing metaphysics, major legal-ethical traditions independently built life-saving exception handlers."},
    {"id": "rel-q8", "unit_id": "rel4-ethics", "question": "Why does David Hume's 'Bundle Theory' align remarkably closely with the Buddhist doctrine of Anatta (No-Self)?", "options": ["Both defend an immortal soul", "Both report that careful introspection observes shifting streams of sensations/thoughts—never an unchanging static 'I'", "Both reject causality completely", "Both worship the Sun"], "correct_index": 1, "explanation": "Centuries apart, Hume and early Abhidharma reached strikingly parallel empiricist diagnoses of personal identity."},
    {"id": "rel-q9", "unit_id": "rel5-gametheory", "question": "Under Evolutionary Costly Signaling (CREDs), why do demanding dietary, dress, or ritual rules often HELP communities survive?", "options": ["They impress outsiders visually", "Unfakeable time/sacrifice costs screen out opportunistic free-riders, raising internal trust", "They reduce calories automatically", "They shorten meetings"], "correct_index": 1, "explanation": "Sosis showed 19th-century religious communes with higher costly obligations lasted roughly 4x longer than low-cost secular peers."},
    {"id": "rel-q10", "unit_id": "rel6-mindtech", "question": "What common physiological cadence do Rosary chanting, Yoga Pranayama, and rhythmic Sufi Dhikr converge toward (~5.5–6 cycles/min)?", "options": ["1.0 Hz hyperventilation", "~0.1 Hz respiratory-heart rate resonance maximizing baroreflex & vagal coherence", "2.5 Hz sprint cadence", "Random apnea bursts"], "correct_index": 1, "explanation": "Empirical ECG studies show ~6 breaths/min (~10-second cycles) aligns heart-rate variability oscillations cleanly with blood-pressure Mayer waves."},
]

RELIGION_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "rel-rub1", "topic": "Aquinas vs Nāgārjuna Dialectics", "prompt": "Put Thomas Aquinas and Nāgārjuna in the same room debating 'Does reality require an Uncaused First Cause?' State each thinker's strongest point fairly.", "rubric_criteria": ["Aquinas distinguishes hierarchical sustaining cause vs infinite linear regress", "Nāgārjuna argues independent self-essence (svabhāva) prevents change/relation", "Clear pivot identifying the disagreement over grounding vs mutual dependence"], "model_answer": "Aquinas argues present contingent existence requires a non-contingent Pure Act sustaining every link right now (not merely a first domino in the past). Nāgārjuna counters that anything holding self-sufficient essence (svabhāva) could never enter dependent causal relationships at all—meaning reality works purely through interdependent emptiness (pratītyasamutpāda)."},
    {"id": "rel-rub2", "topic": "Costly Signaling & Free-Rider Defense", "prompt": "Why do groups with stricter, harder-to-fake rituals often enjoy HIGHER mutual aid and lower collapse rates than ultra-convenient groups?", "rubric_criteria": ["Identifies the Public Goods Free-Rider Problem", "Explains how observable sunk costs screen out cheap-talk opportunists (CREDs)", "Notes the upper burnout bound where austerity becomes destructive"], "model_answer": "Whenever groups offer shared insurance, childcare, or trust without screening, free-riders take benefits without contributing. Demanding, hard-to-fake rituals act as Credibility Enhancing Displays (CREDs) ensuring only genuinely committed members stay inside the trust ring—until excessive cost causes attrition."},
    {"id": "rel-rub3", "topic": "Oral Checksums vs Scribal Drift", "prompt": "Compare how Vedic Patha permutations and Islamic Isnad chains solve the engineering problem of transmitting texts/claims accurately without printing presses.", "rubric_criteria": ["Explains Vedic forward-backward syllabic permutations as phonetic error detection", "Explains Hadith Isnad provenance graphs tracking transmission chains", "Contrasts error-detection redundancy with single-line manuscript copying drift"], "model_answer": "Vedic schools paired memorization with 11 algorithmic word-order permutations so a single altered vowel broke interlocking cross-checks immediately. Islamic scholars attached citation graphs (Isnad) grading every narrator's reliability and overlap to audit oral reports systematically."},
    {"id": "rel-rub4", "topic": "Kuramoto Synchrony & Predictive Mind-Tech", "prompt": "Explain both the collective social effect (Kuramoto synchrony) AND individual brain effect (DMN & 0.1 Hz resonance) of structured chant/meditation rituals.", "rubric_criteria": ["Kuramoto phase-locking strengthens group cohesion via shared rhythm/effort", "0.1 Hz breathing synchronizes baroreflex / vagal tone", "Focused/non-dual attention down-regulates Default Mode Network self-chatter"], "model_answer": "Shared rhythmic chant pulls diverse individuals into Kuramoto phase-locking (high order parameter R), amplifying prosocial trust. Simultaneously, ~6 bpm breathing resonates with the 0.1 Hz vagal baroreflex while sustained attentional anchoring quiets predictive DMN ego-narration."},
]

RELIGION_ATLAS: dict[str, Any] = {
    "traditions": [
        {
            "id": tid,
            "name": prof["name"],
            "family": prof["family"],
            "branches": ", ".join(prof["branches"]),
            "core_text": prof["core_text"],
            "goal": prof["primary_goal"],
            "axiom": prof["core_axiom"],
        }
        for tid, prof in TRADITION_PROFILES.items()
    ],
    "thinkers": [
        {"name": "Thomas Aquinas (1225–1274)", "tradition": "Christianity · Scholastic", "thesis": "Faith & Aristotelian reason harmonize; Five Ways prove Pure Act sustaining contingent reality.", "counter": "Nāgārjuna & Hume question whether causal principles inside nature extrapolate safely outside it."},
        {"name": "Nāgārjuna (c. 150–250 CE)", "tradition": "Buddhism · Madhyamaka", "thesis": "Catuṣkoṭi Tetralemma proves nothing holds intrinsic essence (svabhāva); emptiness enables causality.", "counter": "Nyāya & Thomist realists argue relations without grounded terms collapse into nihilistic infinite regress."},
        {"name": "Moses Maimonides (1138–1204)", "tradition": "Judaism · Rationalist", "thesis": "Guide for the Perplexed: negative theology + allegorical reinterpretation whenever science proves fact.", "counter": "Kabbalists & later Pietists worried pure Aristotelian apophatic God feels cold to lived prayer."},
        {"name": "Al-Ghazālī (1058–1111)", "tradition": "Islam · Ash'ari / Sufi", "thesis": "Critiqued deductive necessity in causation (Incoherence of the Philosophers), fusing rigorous Fiqh with Sufi direct experience.", "counter": "Ibn Rushd (Averroes) rebutted that denying secondary natural causality undermines rational science itself."},
        {"name": "Zhuangzi (4th c. BCE)", "tradition": "Daoism · Perspectivist", "thesis": "Every categorical boundary depends on a vantage point; mastery (Cook Ding) flows via Wu Wei without forced ego.", "counter": "Confucian & Legalist critics argued pure perspectivism dissolves civic duty and shared justice."},
        {"name": "Confucius / Mengzi (551–289 BCE)", "tradition": "Confucianism · Ruism", "thesis": "Ritual discipline (Li) and filial cultivation train natural moral sympathy (Ren) into stable governance.", "counter": "Daoists & Mohists mocked ornate mourning hierarchies as artificial waste vs. universal impartial care."},
        {"name": "Ādi Śaṅkara (8th c. CE)", "tradition": "Hinduism · Advaita Vedānta", "thesis": "Only non-dual Brahman is unconditionally real; separation (Maya) stems from superposing finite limits onto Witness Awareness.", "counter": "Rāmānuja & Madhva defended qualified dualism: love (Bhakti) requires both Lover and Beloved."},
        {"name": "Guru Nanak (1469–1539)", "tradition": "Sikhism · Ik Onkar", "thesis": "Transcends Hindu/Muslim sectarian formalism via One Creative Light, honest householder work & egalitarian Langar.", "counter": "Rigid orthodox clergy opposed flattening caste and priestly ritual privileges."},
        {"name": "Baruch Spinoza (1632–1677)", "tradition": "Rationalist Pantheism / Biblical Criticism", "thesis": "Deus sive Natura (God or Nature) as one infinite intelligible substance; pioneered historical-critical Bible analysis.", "counter": "Both Synagogue elders and orthodox Cartesians condemned stripping divine teleology and miracles."},
        {"name": "David Hume (1711–1776)", "tradition": "Secular Empiricist Baseline", "thesis": "Anatomized custom, 'Bundle Self' skepticism, miracle probability bounds, and the Is–Ought Guillotine.", "counter": "Transcendentalists & rationalist theologians counter that pure empiricism sneaks rational norms back through experience."},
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
    {"term": "Pratītyasamutpāda", "category": "Buddhism", "intuition": "Dependent Origination: every phenomenon arises only through mutual network conditions without independent self-essence."},
    {"term": "Catuṣkoṭi (Tetralemma)", "category": "Logic", "intuition": "Four-cornered logical filter (Is / Is Not / Both / Neither) deployed by Nāgārjuna to collapse rigid metaphysical labels."},
    {"term": "Śūnyatā", "category": "Buddhism", "intuition": "Emptiness of inherent isolated essence—not a void, but the relational openness making change possible."},
    {"term": "Ātman / Brahman", "category": "Hinduism", "intuition": "Individual witness awareness (Ātman) and ultimate cosmic ground (Brahman), identical in Advaita Vedānta."},
    {"term": "Wu Wei", "category": "Daoism", "intuition": "Effortless non-forcing action aligned with natural momentum rather than anxious micromanagement."},
    {"term": "Li & Ren", "category": "Confucianism", "intuition": "Embodied ritual etiquette (Li) training humane empathetic virtue (Ren) across relationships."},
    {"term": "Tawhid", "category": "Islam", "intuition": "Radical indivisible Oneness of God rejecting idols, intermediaries, or partitioned divinity."},
    {"term": "Isnad", "category": "Philology", "intuition": "Attributed chain of transmitters attached to a Hadith report so scholars can audit provenance like a citation DAG."},
    {"term": "Pikuach Nefesh / Darura", "category": "Ethics", "intuition": "Explicit religious emergency rules overriding formal ritual prohibitions whenever human life is at stake."},
    {"term": "Theodicy", "category": "Philosophy", "intuition": "Attempts to reconcile an omnipotent benevolent deity with innocent suffering (or alternatives like Karma / Dukkha)."},
    {"term": "Pramāṇa", "category": "Epistemology", "intuition": "Indian philosophical framework classifying valid sources of knowledge (perception, inference, reliable testimony)."},
    {"term": "Ik Onkar & Langar", "category": "Sikhism", "intuition": "One Creative Reality paired with a free communal kitchen deliberately mixing castes and strangers equally."},
    {"term": "Kuramoto Synchrony (R)", "category": "Mind-Tech", "intuition": "Mathematical order parameter `0..1` measuring how tightly chanting or moving participants phase-lock."},
    {"term": "Default Mode Network (DMN)", "category": "Neuroscience", "intuition": "Brain network generating self-narrative time-travel and rumination; down-regulated during focused/non-dual practice."},
    {"term": "Routinization of Charisma", "category": "Sociology", "intuition": "Max Weber's model of how fragile visionary movements convert into enduring legal-textual institutions."},
    {"term": "Asabiyyah", "category": "Sociology", "intuition": "Ibn Khaldūn's measure of deep group solidarity decaying over urban comfort generations."},
    {"term": "Stemmatics", "category": "Philology", "intuition": "Reconstructing manuscript copying trees via shared scribal errors like evolutionary DNA phylogenetics."},
]

RELIGION_SRS_CARDS: list[dict[str, Any]] = [
    {"id": f"rel-srs-{i+1}", "unit_id": u_id, "topic": topic, "difficulty": diff, "card_type": "concept", "front": front, "back": back, "hint": hint, "formula_or_smiles": formula}
    for i, (u_id, topic, diff, front, back, hint, formula) in enumerate([
        ("rel1-lineage", "Axial Age Pivot", "foundational", "What shared shift defines Jaspers's Axial Age (~800–200 BCE) across India, China, Levant & Greece?", "Religions pivoted from transactional crop/war bargains with local gods toward universal ethics & interior reflection.", "Buddha, Confucius, Prophets, Socrates.", "Urbanization -> Ethics"),
        ("rel1-lineage", "70 CE Rabbinic Pivot", "core", "How did Judaism survive the 70 CE destruction of the Jerusalem Temple without collapsing?", "Yochanan ben Zakkai shifted the core protocol from a single geographic altar to portable Torah study, debate, and synagogues.", "Decentralized text vs physical building.", "Temple -> Portable Canon"),
        ("rel1-lineage", "Routinization of Charisma", "core", "What institutional crisis triggers schisms (like Sunni/Shia or monastic splits) right after a founder dies?", "Max Weber's 'Routinization of Charisma': followers clash over whether authority passes via bloodline, elected council, or canonized text.", "Who holds legitimacy after Day 1?", "Charisma -> Office / Text"),
        ("rel1-lineage", "Printing Press Schism", "core", "Why did the 1517 Reformation fragment into many more denominations than earlier medieval schisms?", "Vernacular printing collapsed text distribution costs and removed clerical gatekeeping over private interpretation.", "Cost of copying dropped sharply.", "1/Cost_print -> Fission"),
        ("rel2-metaphysics", "Aquinas Uncaused Ground", "core", "Why does Thomas Aquinas distinguish a vertical sustaining cause from a past horizontal domino chain?", "Even an eternally old universe needs a non-contingent Necessary Ground (Pure Act) holding existence open at every present instant.", "Not 'who pushed first domino'.", "Sustaining Ground != Temporal Start"),
        ("rel2-metaphysics", "Nāgārjuna on Svabhāva", "core", "How does Nāgārjuna critique self-existent independent First Causes or eternal substances?", "Anything truly independent (svabhāva) would be changeless and isolated—incapable of causing or interacting with anything else.", "Dependence enables causation.", "No Svabhava -> Causal Web"),
        ("rel2-metaphysics", "Catuṣkoṭi Tetralemma", "core", "Name the four corners tested in Nāgārjuna's Tetralemma.", "Is, Is Not, Both Is & Is Not, and Neither Is nor Is Not.", "Beyond binary A or ~A.", "{P, ~P, P&~P, ~P&~~P}"),
        ("rel2-metaphysics", "Anatta vs Bundle Theory", "foundational", "Which 18th-century Scottish philosopher arrived at a self-skepticism strikingly parallel to Buddhist Anatta?", "David Hume: introspection reveals a shifting bundle of impressions/thoughts rather than an enduring static owner.", "Empiricist introspection test.", "Bundle of Perceptions"),
        ("rel3-canon", "Vedic Oral Checksums", "core", "How did Vedic reciters preserve ancient hymns orally with lower drift than many medieval manuscripts?", "Through 11 interlocking permutation patterns (Pathas) acting like algorithmic parity checks across syllable order.", "Forward-backward error checking.", "11 Patha Permutations"),
        ("rel3-canon", "Isnad Citation Graphs", "foundational", "What engineering purpose does the 'Isnad' chain serve before a Hadith report?", "Tracks exact human transmission lineage so scholars can audit honesty, overlap, and weak links like a provenance DAG.", "Graph of narrators.", "Matn + Isnad Graph"),
        ("rel3-canon", "Hermeneutic Elasticity", "core", "What rule did Maimonides and Ibn Rushd (Averroes) share for resolving clashes between science and literal scripture?", "Proven natural truth mandates allegorical reinterpretation of surface metaphor, since truth cannot contradict truth.", "Two Books cannot clash.", "Proof => Allegorical Ta'wil"),
        ("rel3-canon", "Masoretic Margin Parity", "core", "Why did Jewish Masoretic scribes log exact letter, middle-word, and frequency counts around Bible margins?", "To catch single-letter copy errors automatically like modern hash/checksum verification.", "Middle letter of Torah marked.", "Parity & Word-Counts"),
        ("rel4-ethics", "Life-Saving Escape Valves", "foundational", "Name the Jewish and Islamic legal doctrines that explicitly suspend ritual rules to save human life.", "Jewish Pikuach Nefesh and Islamic Darura (necessity overrides formal prohibition).", "'Live by them, not die.'", "Life > Ritual Rule"),
        ("rel4-ethics", "Confucian Quan", "core", "How does Mencius resolve the conflict between strict etiquette and pulling a drowning sister-in-law from water?", "Via Quan (moral weighing/discretion): failing to save a life using literal etiquette makes one 'a wolf.'", "Situational weighting over rigidity.", "Quan(Life) > Li(Form)"),
        ("rel4-ethics", "Second Arrow of Dukkha", "foundational", "In early Buddhism's 'Two Arrows' model, which component is avoidable even when physical misfortune strikes?", "The 'second arrow'—mental resistance, panic, and ego-narrative piled onto raw physical pain (the first arrow).", "Biological signal vs craving loop.", "Pain (1st) != Suffering (2nd)"),
        ("rel4-ethics", "Economic Trust Locks", "core", "How do Jewish Shemittah, Islamic Zakāt/Ribā-ban, and Sikh Langar target the same structural risk?", "All three counteract compounding wealth/debt concentration so inequality doesn't shatter community solidarity.", "Resets + mandatory circulation.", "Shared Equity > Debt Spiral"),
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
