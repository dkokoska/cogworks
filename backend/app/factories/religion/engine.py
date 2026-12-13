"""Deterministic engines for Lineage & Schism Timeline, Global 8+1 Comparative Framework & Mind-Tech Synchrony."""

from __future__ import annotations

import math
from typing import Any

TRADITION_PROFILES: dict[str, dict[str, Any]] = {
    "judaism": {
        "id": "judaism",
        "name": "Judaism",
        "family": "Abrahamic",
        "origin_year": -1200,
        "accent": "#38bdf8",
        "branches": ["Orthodox", "Conservative", "Reform", "Kabbalah (Mystical)"],
        "core_text": "Tanakh + Talmud (Mishnah & Gemara)",
        "primary_goal": "Covenantal Repair (Tikkun Olam) & Halakhic Sanctification",
        "axes": {
            "time_linearity": 88,
            "canon_centralization": 84,
            "transcendence": 92,
            "orthopraxy_weight": 94,
            "signaling_cost": 88,
            "communal_focus": 90,
        },
        "core_axiom": "Ethical monotheism bound by Halakha (law-in-practice) and recursive multi-generational debate (Midrash/Talmud).",
    },
    "christianity": {
        "id": "christianity",
        "name": "Christianity",
        "family": "Abrahamic",
        "origin_year": 30,
        "accent": "#818cf8",
        "branches": ["Catholic", "Eastern Orthodox", "Protestant", "Mystic / Quakers"],
        "core_text": "Old & New Testaments + Conciliar Creeds",
        "primary_goal": "Grace, Incarnational Redemption & Agape Communion",
        "axes": {
            "time_linearity": 96,
            "canon_centralization": 82,
            "transcendence": 85,
            "orthopraxy_weight": 54,
            "signaling_cost": 62,
            "communal_focus": 80,
        },
        "core_axiom": "History arcs linearly toward redemption; creed (orthodoxy) and sacrificial love (agape) bind universal congregations beyond ethnicity.",
    },
    "islam": {
        "id": "islam",
        "name": "Islam",
        "family": "Abrahamic",
        "origin_year": 610,
        "accent": "#10b981",
        "branches": ["Sunni (Hanafi/Shafi'i/etc.)", "Shia (Twelver/Ismaili)", "Sufi (Tasawwuf)"],
        "core_text": "Qur'an + Hadith (Isnad Chain) + Fiqh",
        "primary_goal": "Tawhid (Radical Oneness) & Submission in Justice",
        "axes": {
            "time_linearity": 94,
            "canon_centralization": 96,
            "transcendence": 98,
            "orthopraxy_weight": 92,
            "signaling_cost": 85,
            "communal_focus": 92,
        },
        "core_axiom": "Uncompromising monotheism (Tawhid) anchored in an Arabic phonetic canon, Hadith authentication graphs (Isnad), and daily fivefold rhythm.",
    },
    "hinduism": {
        "id": "hinduism",
        "name": "Hinduism (Sanatana Dharma)",
        "family": "Dharmic",
        "origin_year": -1500,
        "accent": "#f97316",
        "branches": ["Advaita Vedanta", "Vishishtadvaita", "Bhakti", "Shaiva / Shakta", "Yoga"],
        "core_text": "Vedas, Upanishads, Bhagavad Gita & Sutras",
        "primary_goal": "Moksha (Liberation from Samsara) via Karma, Bhakti, or Jnana",
        "axes": {
            "time_linearity": 14,
            "canon_centralization": 36,
            "transcendence": 55,
            "orthopraxy_weight": 78,
            "signaling_cost": 68,
            "communal_focus": 64,
        },
        "core_axiom": "Vast cyclic cosmology (Yugas) holding non-dual metaphysics (Brahman = Atman in Advaita) alongside devotional pluralism and oral Vedic checksums.",
    },
    "buddhism": {
        "id": "buddhism",
        "name": "Buddhism",
        "family": "Dharmic",
        "origin_year": -500,
        "accent": "#fbbf24",
        "branches": ["Theravada", "Mahayana (Zen / Madhyamaka / Pure Land)", "Vajrayana"],
        "core_text": "Pali Canon (Tipitaka) + Mahayana Sutras + Abhidharma",
        "primary_goal": "Nirvana & Cessation of Dukkha via Deconstructing Self-Grasping",
        "axes": {
            "time_linearity": 26,
            "canon_centralization": 48,
            "transcendence": 38,
            "orthopraxy_weight": 82,
            "signaling_cost": 74,
            "communal_focus": 68,
        },
        "core_axiom": "No-Self (Anatta) and Dependent Origination (Pratītyasamutpāda): suffering arises from mistaking fluid processes for solid egos.",
    },
    "daoism": {
        "id": "daoism",
        "name": "Daoism",
        "family": "East Asian",
        "origin_year": -400,
        "accent": "#14b8a6",
        "branches": ["Philosophical Daojia", "Quanzhen Monastic", "Zhengyi Ritualist"],
        "core_text": "Dao De Jing + Zhuangzi + Daozang",
        "primary_goal": "Wu Wei (Effortless Flow with Spontaneity / Ziran)",
        "axes": {
            "time_linearity": 18,
            "canon_centralization": 22,
            "transcendence": 28,
            "orthopraxy_weight": 58,
            "signaling_cost": 34,
            "communal_focus": 35,
        },
        "core_axiom": "Dynamic balance (Yin–Yang) where rigid over-control backfires; align action with ecological gradients rather than forcing outcomes.",
    },
    "confucianism": {
        "id": "confucianism",
        "name": "Confucianism (Ruism)",
        "family": "East Asian",
        "origin_year": -500,
        "accent": "#ec4899",
        "branches": ["Classical Ru", "Neo-Confucianism (Zhu Xi / Wang Yangming)"],
        "core_text": "Four Books & Five Classics (Analects, Mencius)",
        "primary_goal": "Ren (Benevolence) & Social Harmony via Li (Ritual Tuning)",
        "axes": {
            "time_linearity": 52,
            "canon_centralization": 76,
            "transcendence": 24,
            "orthopraxy_weight": 95,
            "signaling_cost": 78,
            "communal_focus": 96,
        },
        "core_axiom": "Ethics scales upward from self-cultivation -> family -> polity; embodied ritual (Li) shapes moral instinct faster than abstract decrees.",
    },
    "sikhism": {
        "id": "sikhism",
        "name": "Sikhism (Sikhi)",
        "family": "Synthesis / Dharmic",
        "origin_year": 1499,
        "accent": "#a855f7",
        "branches": ["Khalsa Panth", "Nanakpanthi", "Udasis / Sevapanthi"],
        "core_text": "Guru Granth Sahib (Living Eternal Guru)",
        "primary_goal": "Ik Onkar Realization via Naam Simran, Honest Work & Seva",
        "axes": {
            "time_linearity": 68,
            "canon_centralization": 94,
            "transcendence": 76,
            "orthopraxy_weight": 86,
            "signaling_cost": 92,
            "communal_focus": 94,
        },
        "core_axiom": "Locks a canonical poetic scripture as permanent Guru while blending One Creator (Ik Onkar), egalitarian Langar kitchens, and visible Khalsa commitment.",
    },
    "stoic_secular": {
        "id": "stoic_secular",
        "name": "Stoic & Secular Humanist",
        "family": "Philosophical Baseline",
        "origin_year": -300,
        "accent": "#06b6d4",
        "branches": ["Stoicism (Epictetus/Marcus)", "Naturalist Humanism", "Utilitarian / Rawlsian"],
        "core_text": "Enchiridion, Meditations, Hume's Enquiry, Empirical Science",
        "primary_goal": "Eudaimonia via Reason, Agency Calibration & Empirical Flourishing",
        "axes": {
            "time_linearity": 72,
            "canon_centralization": 15,
            "transcendence": 8,
            "orthopraxy_weight": 60,
            "signaling_cost": 22,
            "communal_focus": 56,
        },
        "core_axiom": "Moral legitimacy derives from falsifiable reason, empathy, and separating controllable volition from external fortune—with zero appeal to revelation.",
    },
}

LINEAGE_NODES: list[dict[str, Any]] = [
    {"id": "ancient-near-east", "label": "Ancient Near East & Bronze Myths", "year": -2200, "trunk": "Abrahamic", "parent": None, "y": 18, "accent": "#94a3b8", "summary": "Law codes (Hammurabi), temple-city reciprocity & early covenant motifs."},
    {"id": "israelite-judaism", "label": "Israelite -> Second Temple Judaism", "year": -1200, "trunk": "Abrahamic", "parent": "ancient-near-east", "y": 18, "accent": "#38bdf8", "summary": "Portable text canonization after exile: temple sacrifice pivots to Torah study & synagogue."},
    {"id": "rabbinic-judaism", "label": "Rabbinic Talmud & Kabbalah", "year": 200, "trunk": "Abrahamic", "parent": "israelite-judaism", "y": 10, "accent": "#38bdf8", "summary": "70 CE Temple fall -> distributed Halakhic jurisprudence across Mishnah & Gemara."},
    {"id": "early-christianity", "label": "Jesus Movement -> Nicene Orthodoxy", "year": 30, "trunk": "Abrahamic", "parent": "israelite-judaism", "y": 28, "accent": "#818cf8", "summary": "Universalizes Jewish apocalyptic hope to Gentiles; 325 CE Nicaea formalizes Trinity Creed."},
    {"id": "reformation-split", "label": "1054 Schism & 1517 Reformation", "year": 1517, "trunk": "Abrahamic", "parent": "early-christianity", "y": 24, "accent": "#818cf8", "summary": "Papal centralization fractures into Catholic, Orthodox & print-accelerated Protestant branches."},
    {"id": "islam-emergence", "label": "Islam (Sunni, Shia & Sufi)", "year": 610, "trunk": "Abrahamic", "parent": "israelite-judaism", "y": 40, "accent": "#10b981", "summary": "Recited Arabic canon + Isnad source verification graph; succession splits Sunni/Shia in 632 CE."},
    {"id": "indus-vedic", "label": "Vedic Tradition & Oral Checksums", "year": -1500, "trunk": "Dharmic", "parent": None, "y": 58, "accent": "#f97316", "summary": "11 recitation permutations (Pathas) preserve Rigveda orally for millennia without writing."},
    {"id": "upanishadic-hinduism", "label": "Upanishads -> Advaita & Bhakti", "year": -700, "trunk": "Dharmic", "parent": "indus-vedic", "y": 54, "accent": "#f97316", "summary": "Interiorizes external fire ritual into Brahman/Atman non-duality and devotional synthesis."},
    {"id": "sramana-buddhism", "label": "Buddhism (Theravada -> Mahayana -> Zen)", "year": -500, "trunk": "Dharmic", "parent": "indus-vedic", "y": 68, "accent": "#fbbf24", "summary": "Rejects caste & eternal soul (Atman); Ashoka's missions & Silk Road synthesize Vajrayana/Chan."},
    {"id": "sikhism-synthesis", "label": "Sikhism & Khalsa (Guru Nanak 1499)", "year": 1499, "trunk": "Synthesis & Secular", "parent": "upanishadic-hinduism", "y": 48, "accent": "#a855f7", "summary": "Dialogues with Sant & Sufi currents; canonizes Adi Granth as final non-human living Guru."},
    {"id": "axial-china", "label": "Spring-Autumn Axial Matrix", "year": -600, "trunk": "East Asian", "parent": None, "y": 84, "accent": "#94a3b8", "summary": "Hundred Schools of Thought debate statecraft, virtue & ecology amid warring kingdoms."},
    {"id": "confucian-ruism", "label": "Confucianism & Neo-Confucianism", "year": -500, "trunk": "East Asian", "parent": "axial-china", "y": 80, "accent": "#ec4899", "summary": "Codifies Li (ritual etiquette), meritocratic civil exams & later Song metaphysical synthesis."},
    {"id": "daoism-path", "label": "Daoism (Laozi, Zhuangzi & Chan Bridge)", "year": -400, "trunk": "East Asian", "parent": "axial-china", "y": 90, "accent": "#14b8a6", "summary": "Skeptical perspectivism & Wu Wei; cross-pollinates Indian Mahayana into Chinese Chan/Zen."},
    {"id": "stoic-secular-line", "label": "Greco-Stoic -> Enlightenment Pluralism", "year": -300, "trunk": "Synthesis & Secular", "parent": None, "y": 96, "accent": "#06b6d4", "summary": "Stoic logos, Spinoza's immanence, Hume's empiricism & modern secular ethical frameworks."},
]

SCHISM_EVENTS: list[dict[str, Any]] = [
    {
        "id": "axial-pivot",
        "year": -500,
        "title": "Axial Age Pivot (~800–300 BCE)",
        "trunk": "Global Convergence",
        "driver": "Urbanization + Iron Literacy",
        "mechanism": "Shifts religion from transactional king/crop bribes toward universal interior conscience (Buddha, Confucius, Prophets, Socrates).",
        "branch_outcome": "Ethics detaches from tribe; introspective contemplative methods emerge independently across 4 regions.",
    },
    {
        "id": "temple-pivot-70",
        "year": 70,
        "title": "Destruction of Second Temple -> Rabbinic Pivot (70 CE)",
        "trunk": "Abrahamic",
        "driver": "Catastrophic Single-Point Failure",
        "mechanism": "With sacrifice architecture destroyed, Yochanan ben Zakkai shifts core protocol from geographic altar -> portable text & debate.",
        "branch_outcome": "Creates decentralized resilient network; births Talmudic jurisprudence and separates Rabbinic Judaism from early Christianity.",
    },
    {
        "id": "nicaea-325",
        "year": 325,
        "title": "First Council of Nicaea (325 CE)",
        "trunk": "Abrahamic",
        "driver": "Imperial Standardization vs Heterodoxy",
        "mechanism": "Converts loose house-church diversity into a formal state-backed Creed specifying exact ontological parity (Homoousios).",
        "branch_outcome": "Suppresses Arianism structurally; elevates orthodoxy (right belief) as the primary boundary marker.",
    },
    {
        "id": "sunni-shia-632",
        "year": 632,
        "title": "Succession Split: Sunni & Shia + Isnad Science (632 CE)",
        "trunk": "Abrahamic",
        "driver": "Charismatic Founder Succession",
        "mechanism": "Weber's Routinization of Charisma: elected consensus elderhood (Caliphate / Sunni) vs sacred prophetic lineage (Imamate / Shia).",
        "branch_outcome": "Parallel Hadith cryptographic graph (Isnad) tracks transmission provenance to filter forged reports.",
    },
    {
        "id": "chan-syncretism",
        "year": 520,
        "title": "Buddhism Meets Daoism -> Chan / Zen Synthesis",
        "trunk": "Dharmic",
        "driver": "Cross-Cultural Translation Layer",
        "mechanism": "Translators map Sanskrit Śūnyatā (emptiness) using Daoist terms (Dao, Wu Wei), stripping scholastic metaphysics into direct pointing.",
        "branch_outcome": "Produces Chan (China) and Zen (Japan)—hyper-pragmatic meditative minimalism.",
    },
    {
        "id": "sikh-guru-seal",
        "year": 1699,
        "title": "Guru Gobind Singh Seals Khalsa & Living Scripture (1699–1708)",
        "trunk": "Synthesis & Secular",
        "driver": "Solving Human Guru Corruption Forever",
        "mechanism": "Prevents future sectarian personality cults by freezing the Adi Granth as eternal Guru and encoding democratic Khalsa brotherhood.",
        "branch_outcome": "Combines high-cost visible identity markers (5 Ks) with non-exclusive monotheism & community kitchens.",
    },
    {
        "id": "reformation-print",
        "year": 1517,
        "title": "Luther, Printing Press & Sola Scriptura (1517 CE)",
        "trunk": "Abrahamic",
        "driver": "Distribution Cost Collapse (Printing)",
        "mechanism": "Lowering Bible replication cost + vernacular translations breaks clerical gatekeeping; individual interpretation fractures rapidly.",
        "branch_outcome": "Rapid institutional schism explosion (thousands of denominations) alongside universal literacy.",
    },
    {
        "id": "spinoza-hume-shift",
        "year": 1750,
        "title": "Historical-Critical Philology & Enlightenment Critique",
        "trunk": "Synthesis & Secular",
        "driver": "Stemmatics, Textual Criticism & Empiricism",
        "mechanism": "Spinoza & Hume apply source criticism, causal skepticism & empirical probability to miracles and scripture.",
        "branch_outcome": "Founds secular pluralism & academic comparative religion alongside modernist religious reform.",
    },
]

DILEMMA_MATRIX: dict[str, dict[str, Any]] = {
    "first_cause": {
        "id": "first_cause",
        "title": "Why Is There Something Rather Than Nothing? (First Cause vs. Dependent Loops)",
        "question": "Must an explanatory chain end in a Necessary Ground—or is every node empty and interdependent?",
        "thinker_a": "Thomas Aquinas (Summa Theologiae · Five Ways)",
        "thesis_a": "An infinite regress of merely instrumental causes explains nothing now; reality requires a non-contingent Pure Act (Ipsum Esse Subsistens) holding existence open at every instant.",
        "thinker_b": "Nāgārjuna (Mūlamadhyamakakārikā · Tetralemma)",
        "thesis_b": "Anything possessing self-sufficient independent essence (svabhāva) would be frozen and incapable of interacting! Things exist ONLY via mutual dependence (pratītyasamutpāda)—requiring zero Unmoved Creator.",
        "synthesis_tension": "Stalemate pivot: Do explanatory chains bottom out asymmetrically in a Necessary One, or coherently in a symmetric relation-web?",
        "traditions": {
            "judaism": {"axiom": "Ein Sof + Creation ex nihilo", "reasoning": "Maimonides applies negative theology: we prove God exists as Necessary Ground, while finite language cannot predicate positive attributes onto Infinite Reality.", "verdict": "Necessary Infinite Source beyond images"},
            "christianity": {"axiom": "Ipsum Esse Subsistens (Being Itself)", "reasoning": "Aquinas distinguishes temporal origin from ontological sustenance: even an eternal universe still needs a present Uncaused Sustainer.", "verdict": "Transcendent Triune Creator & Ground"},
            "islam": {"axiom": "Wājib al-Wujūd (Necessary Existent)", "reasoning": "Ibn Sīnā (Avicenna) & Al-Ghazālī debate whether creation is eternal emanation or direct volitional act—both insist contingency implies a One.", "verdict": "Al-Aḥad (Absolute Indivisible Necessity)"},
            "hinduism": {"axiom": "Brahman (Non-Dual Consciousness)", "reasoning": "Why ask for a separate creator? Rigveda's Nasadiya Sukta even asks whether cosmic ground 'knows or does not know'; Advaita identifies existence itself as Brahman.", "verdict": "Self-manifesting cyclic Consciousness"},
            "buddhism": {"axiom": "Pratītyasamutpāda (Mutual Causation)", "reasoning": "The Buddha lists cosmic origin among unanswerable 'poisoned arrow' questions; Nāgārjuna proves first-cause essence violates change itself.", "verdict": "Beginningless interdependent network (No Creator)"},
            "daoism": {"axiom": "Ziran (Self-So Spontaneity)", "reasoning": "Dao De Jing Ch. 42: Dao births One -> Two -> Ten Thousand Things without planning or ego—pattern emerges bottom-up from Tao.", "verdict": "Immanent nameless generative flow"},
            "confucianism": {"axiom": "Tian (Heaven as Moral Order)", "reasoning": "Confucius brackets spirits ('Not yet able to serve people, how serve ghosts?'): cosmic ground matters only insofar as moral pattern operates humanely.", "verdict": "Pragmatic suspension of metaphysics"},
            "sikhism": {"axiom": "Ik Onkar (One Creative Reality)", "reasoning": "Guru Nanak opens the Guru Granth Sahib with Ik Onkar: Creator permeates creation (Immanent + Transcendent) without arbitrary incarnation.", "verdict": "Infinite Formless Architect present in creation"},
            "stoic_secular": {"axiom": "Brute Fact / Cosmological Naturalism", "reasoning": "David Hume's Dialogues: even if each part has a cause, asking for a cause of the *whole* commits the Fallacy of Composition.", "verdict": "Suspend supernatural claims; follow physics"},
        },
    },
    "problem_of_suffering": {
        "id": "problem_of_suffering",
        "title": "Why Does Innocent Suffering Exist? (Theodicy vs. Structural Diagnosis)",
        "question": "If reality is orderly, just, or merciful, how do you account for undeserved tragedy?",
        "thinker_a": "Al-Ghazālī & Job Tradition (Sovereign Trust & Soul-Making)",
        "thesis_a": "Suffering tests moral authenticity beyond finite human vantage; free love and moral courage cannot logically exist inside a padded-foam determinism.",
        "thinker_b": "David Hume & Epicurus (Evidentiary Critique + Dharma Cure)",
        "thesis_b": "Asymmetric gratuitous suffering (like childhood disease or natural disasters) cuts sharply against an omnipotent, all-loving planner unless you drop omnipotence or treat suffering non-theistically as Dukkha.",
        "synthesis_tension": "Compare Free-Will/Mystery Theodicies vs. Karma Accounting vs. Buddhism's pure engineering approach ('pull the arrow, drop cosmic blame').",
        "traditions": {
            "judaism": {"axiom": "Job's Protest + Hidden Face (Hester Panim)", "reasoning": "Judaism canonizes arguing directly with God (Abraham, Job, Elie Wiesel) rather than pretending pain is secretly nice.", "verdict": "Repair evil urgently (Pikuach Nefesh)"},
            "christianity": {"axiom": "Free Will + Crucified Solidarity", "reasoning": "Evil enters via finite freedom; uniquely, Christianity claims God personally enters and suffers inside history via the Cross.", "verdict": "Co-suffering redemption"},
            "islam": {"axiom": "Sabr (Steadfastness) + Divine Wisdom", "reasoning": "Life is explicitly an arena of trial (fitnah) calibrating moral character for an eternal horizon beyond earthly ledger balancing.", "verdict": "Active mercy paired with radical trust"},
            "hinduism": {"axiom": "Karma & Multi-Life Conservation Law", "reasoning": "Pain isn't capricious divine cruelty—it reflects accumulated past-action momentum across lifetimes, preserving ultimate agency.", "verdict": "Cosmic conservation of moral momentum"},
            "buddhism": {"axiom": "Four Noble Truths (Diagnostic Loop)", "reasoning": "Zero cosmic judge to defend: physical pain (1st arrow) is biological, while mental suffering (2nd arrow) is self-inflicted craving we can engineer away.", "verdict": "Structural debugging, not justification"},
            "daoism": {"axiom": "Heaven & Earth Are Non-Partisan (Straw Dogs)", "reasoning": "Laozi argues nature doesn't play moral favorites—floods and spring rain obey impartial natural rhythm; tragedy happens when humans cling blindly.", "verdict": "Impartial cosmos; adapt gracefully"},
            "confucianism": {"axiom": "Suffering = Systemic Moral Neglect", "reasoning": "Don't blame ghosts: famine and cruelty indicate broken institutions and failed leadership duties (Ren failure).", "verdict": "Fix governance, family & education"},
            "sikhism": {"axiom": "Hukam (Divine Order) + Active Defense", "reasoning": "Accept irreversible loss with equanimity (Hukam), yet fight tyrannical human oppression fearlessly as Sant-Sipahi (Saint-Soldier).", "verdict": "Accept natural order; resist tyranny"},
            "stoic_secular": {"axiom": "Dichotomy of Control (Epictetus)", "reasoning": "Nature is indifferent to human wishes; suffering doubles when we demand external luck obey us instead of mastering our rational judgment.", "verdict": "Reduce harm empirically; fortify judgment"},
        },
    },
    "truth_vs_life": {
        "id": "truth_vs_life",
        "title": "Deontological Rule vs. Life-Saving Override (The Forbidden Action)",
        "question": "Suppose breaking a sacred rule is the ONLY way to save innocent lives—does the system override or hold firm?",
        "thinker_a": "Maimonides (Mishneh Torah · Pikuach Nefesh)",
        "thesis_a": "Scripture says 'you shall LIVE by them'—nearly every ritual law automatically halts before danger to human life.",
        "thinker_b": "Immanuel Kant / Rigid Rule Deontologists",
        "thesis_b": "Wait—if moral exceptions bend whenever outcomes look convenient, doesn't sacred duty collapse into opportunistic consequentialism?",
        "synthesis_tension": "Every resilient tradition encodes escape valves (Pikuach Nefesh, Darura, Upāya)—yet flags specific non-negotiable redlines.",
        "traditions": {
            "judaism": {"axiom": "Pikuach Nefesh (Save a Life)", "reasoning": "Breaking Shabbat or dietary law to save a life isn't merely permitted—it is OBLIGATORY (excluding only idolatry, murder, grave sexual abuse).", "verdict": "Override rule to save life"},
            "christianity": {"axiom": "Sabbath Made for Man + Martyr Redline", "reasoning": "Jesus heals on Sabbath directly challenging legalism ('mercy, not sacrifice'), while Augustine forbids direct lying/murder even to spare pain.", "verdict": "Mercy beats ritual; core moral redlines hold"},
            "islam": {"axiom": "Darura (Necessity Permits the Forbidden)", "reasoning": "Qur'an 2:173 explicitly waives dietary prohibitions under starvation/duress without sin; Islamic jurisprudence ranks Life above ritual strictness.", "verdict": "Al-Darurat Tubih al-Mahzurat (Override under duress)"},
            "hinduism": {"axiom": "Apad-Dharma (Emergency Ethics)", "reasoning": "Dharmasastra law codifies emergency overrides when survival is threatened, while Bhagavad Gita debates competing duties directly.", "verdict": "Context-tiered duty (Ahimsa primary)"},
            "buddhism": {"axiom": "Upāya (Skillful Means) vs Karuṇā", "reasoning": "Mahayana explicitly permits bending literal Vinaya precepts if motivated purely by selfless compassion to prevent severe harm.", "verdict": "Intention + compassion overrides rigidity"},
            "daoism": {"axiom": "Spontaneous Flexibility over Dead Rules", "reasoning": "A fixed rulebook applied blindly to novel danger violates Dao—vitality outranks abstract etiquette.", "verdict": "Adapt flexibly to preserve life"},
            "confucianism": {"axiom": "Quan (Moral Weighing / Discretion)", "reasoning": "Mencius famously rules: ritual forbids men and women touching hands—except to pull a drowning sister-in-law out of water!", "verdict": "Quan weighs life over formal etiquette"},
            "sikhism": {"axiom": "Sarbat da Bhala (Welfare of All)", "reasoning": "Service and protecting innocent life sit at the core; symbolic fasts or ritual taboos never supersede human dignity.", "verdict": "Protect innocent life unconditionally"},
            "stoic_secular": {"axiom": "Rule Consequentialism & Triage", "reasoning": "Moral rules are heuristics calibrated for human flourishing; when threshold harm spikes asymmetrically, duty flips cleanly.", "verdict": "Save lives; audit downstream precedent"},
        },
    },
    "nature_of_self": {
        "id": "nature_of_self",
        "title": "What Is 'You'? (Immortal Soul vs. Empty Bundle vs. Relational Role)",
        "question": "Is there an enduring kernel inside your mind—or are you a verb masquerading as a noun?",
        "thinker_a": "Śaṅkara (Advaita Vedanta) & Descartes",
        "thesis_a": "Doubt all contents of experience, yet witness consciousness (Ātman / Witness) stays invariant beneath changing thoughts—unchanging pure awareness.",
        "thinker_b": "Buddha (Anatta) & David Hume (Bundle Theory)",
        "thesis_b": "Inspect introspection honestly: you find thoughts, sensations, and habits passing like frames in a film, NEVER an unchanging driver sitting behind them.",
        "synthesis_tension": "The sharpest East-West empirical mind debate: Witness Awareness vs. Process-Only No-Self vs. Embodied Relational Self.",
        "traditions": {
            "judaism": {"axiom": "Nefesh + Embodied Covenant", "reasoning": "Early Hebrew scripture treats human being as unified animated clay, only later absorbing soul-resurrection syntheses.", "verdict": "Integrated embodied moral agent"},
            "christianity": {"axiom": "Immortal Soul + Bodily Resurrection", "reasoning": "Aquinas blends Aristotle (soul as form of the body) with personal survival preserving individual identity eternally.", "verdict": "Distinct eternal personhood"},
            "islam": {"axiom": "Nafs / Rūḥ Returned to Creator", "reasoning": "Individual moral accountability stays preserved across death toward final resurrection without dissolving identity into pantheism.", "verdict": "Accountable enduring individual spirit"},
            "hinduism": {"axiom": "Ātman = Brahman (Advaita) vs Distinct Jīva", "reasoning": "Advaita equates your deepest awareness with universal Brahman; Bhakti/Dvaita preserves an eternal loving relational distinction.", "verdict": "Indestructible Witness Consciousness"},
            "buddhism": {"axiom": "Anatta (No Independent Self)", "reasoning": "Five Aggregates (form, feeling, perception, impulses, consciousness) stream moment-to-moment like a candle flame passing heat without an eternal wax-soul.", "verdict": "Process pattern without permanent kernel"},
            "daoism": {"axiom": "Zhuangzi's Butterfly & Fluid Self", "reasoning": "Fixed ego is a rigid knot; waking/dreaming transformations dissolve artificial borders between organism and cosmos.", "verdict": "Ecological phase inside transforming flow"},
            "confucianism": {"axiom": "Relational Nexus Self", "reasoning": "There is zero 'atomistic isolated self'—who you are consists of your active web of filial, civic, and mentored duties.", "verdict": "Node in a web of sacred relationships"},
            "sikhism": {"axiom": "Joti (Inner Light) dissolving Ego (Haumai)", "reasoning": "The individual trap is *Haumai* (selfish I-ness); liberating awareness sees the same One Light animating all beings.", "verdict": "Drop ego-shell to reflect One Light"},
            "stoic_secular": {"axiom": "Connectome + Predictive Brain Model", "reasoning": "Neuroscience & Hume align cleanly: the 'self' is an adaptive narrative user-interface constructed by predictive neural networks.", "verdict": "Emergent biological process model"},
        },
    },
    "wealth_and_interest": {
        "id": "wealth_and_interest",
        "title": "Wealth, Usury & Free-Rider Redistribution (Economic Game Theory)",
        "question": "How do religious moral engines stop wealth concentration and predatory debt traps from fracturing community trust?",
        "thinker_a": "Ibn Khaldūn (Muqaddimah) & Islamic/Judaic Anti-Usury Law",
        "thesis_a": "Unrestricted compounding debt extracts guaranteed returns from struggling neighbors without sharing risk—eroding social cohesion (*Asabiyyah*).",
        "thinker_b": "Protestant Ethic & Wealth-Trusteeship Models",
        "thesis_b": "Zero-risk capital paralysis starves productive enterprise; disciplined thrift, equitable profit-sharing (Mudarabah), and systemic tithing scale charity further.",
        "synthesis_tension": "Every durable tradition taxes private accumulation and restricts debt spirals to keep communal solidarity from tearing.",
        "traditions": {
            "judaism": {"axiom": "Shemittah (7-Yr Debt Release) & Tzedakah", "reasoning": "Literally resets poverty loops every 7/50 years (Jubilee) and ranks anonymous charity giving self-sufficiency highest.", "verdict": "Periodic debt resets + justice (not mere pity)"},
            "christianity": {"axiom": "Zero-Usury Tradition -> Stewardship & Tithe", "reasoning": "Medieval Scholastics banned interest on consumption loans; later Calvinism framed honest productive work + generosity as stewardship.", "verdict": "Wealth is temporary stewardship, never idol"},
            "islam": {"axiom": "Ribā Ban + Zakāt (2.5% Wealth Tax)", "reasoning": "Replaces fixed predatory interest with risk-sharing equity (Mudarabah) and enforces a mandatory annual wealth circulation tax (Zakāt).", "verdict": "Risk-sharing finance + mandatory redistribution"},
            "hinduism": {"axiom": "Artha Disciplined by Dharma", "reasoning": "Purusharthas explicitly endorse legitimate wealth creation (Artha)—strictly bounded inside ethical fairness and Dāna generosity.", "verdict": "Prosperity valid only inside Dharma guardrails"},
            "buddhism": {"axiom": "Right Livelihood & Sangha Reciprocity", "reasoning": "Laity generates ethical commerce (banning arms/poisons/exploitation) to sustain monastics, while monastics hold minimal personal property.", "verdict": "Interdependent non-harming economy"},
            "daoism": {"axiom": "Sufficiency & Anti-Hoarding (Ch. 9/44)", "reasoning": "Excessive hoarding creates fragility and invites theft; contentment lowers systemic envy and over-extraction.", "verdict": "Know when 'enough' stops escalation"},
            "confucianism": {"axiom": "Righteousness (Yi) Precedes Profit (Li)", "reasoning": "Markets work cleanly only when civic trust and shame restrain pure rent-seeking.", "verdict": "Moral credibility governs commerce"},
            "sikhism": {"axiom": "Kirat Karo + Vand Chakko (Work + Share)", "reasoning": "Rejects ascetic begging: Guru Nanak pairs honest productive labor with sharing 10% (Dasvandh) and free daily Langar meals for anyone.", "verdict": "Honest earnings + open universal table"},
            "stoic_secular": {"axiom": "Rawlsian Veil & Public Goods", "reasoning": "Incentivize wealth creation while designing progressive safety nets any citizen would endorse from behind a Veil of Ignorance.", "verdict": "Markets + insurance against tail poverty"},
        },
    },
    "reason_vs_revelation": {
        "id": "reason_vs_revelation",
        "title": "When Empirical Science Clashes With Literal Text (Hermeneutic Protocol)",
        "question": "Suppose telescope/fossil/historical data contradicts a literal reading of scripture—what is the tradition's official error-handling rule?",
        "thinker_a": "Maimonides, Averroes & Augustine (Two Books Doctrine)",
        "thesis_a": "Truth cannot contradict truth! Whenever proven natural science clashes with literal scripture, the fault lies in reading poetic allegory as physics.",
        "thinker_b": "Literalist Sola Scriptura / Anti-Rationalism",
        "thesis_b": "Wait—if human interpreters keep re-metaphorizing every inconvenient verse, where is the fixed anchor preventing scripture from saying anything you wish?",
        "synthesis_tension": "Hermeneutic Elasticity: flexible traditions absorb Galileo & Darwin gracefully yet risk dilution; rigid literalism preserves cohesion yet breaks on empirical contact.",
        "traditions": {
            "judaism": {"axiom": "Torah Speaks in Human Language (Midrash)", "reasoning": "Maimonides declares he'd reinterpret Genesis immediately if Aristotle proved cosmic eternity; Talmud explicitly states 'Torah is not in Heaven'—human reason adjudicates.", "verdict": "Allegorical reinterpretation mandatory"},
            "christianity": {"axiom": "Augustine De Genesi -> Protestant Split", "reasoning": "Augustine warned Christians not to spout embarrassing pseudoscience from Genesis; Catholic/Orthodox reconcile evolution while fundamentalists hold strict literalism.", "verdict": "Two-Books unity vs. literalist rift"},
            "islam": {"axiom": "Ibn Rushd (Averroes) Decisive Treatise", "reasoning": "Averroes rules as Islamic law that demonstratively proven reason mandates allegorical reading (Ta'wil) of surface scripture.", "verdict": "Reason & revelation converge when read deeply"},
            "hinduism": {"axiom": "Śruti vs Empirical Perception (Pramāṇa)", "reasoning": "Classical Nyāya & Advaita affirm perception/inference rule empirical fact—scripture speaks where sense instruments cannot reach.", "verdict": "Empirical pramāṇa governs physical facts"},
            "buddhism": {"axiom": "Kalama Sutta & Dalai Lama Principle", "reasoning": "Test teachings like gold in fire; the 14th Dalai Lama explicitly stated Buddhism must revise any cosmology disproven by science.", "verdict": "Empirical revision built into core axiom"},
            "daoism": {"axiom": "Texts as Fingers, Not the Moon", "reasoning": "Words merely sketch subtle natural patterns; clinging rigidly to archaic metaphors misses living empirical nature.", "verdict": "Hold words lightly; watch nature directly"},
            "confucianism": {"axiom": "Investigate Things (Gewu) for Truth", "reasoning": "Zhu Xi anchors self-cultivation directly in *Gewu* ('investigating the principles of things')—welcoming natural observation.", "verdict": "Empirical study strengthens wisdom"},
            "sikhism": {"axiom": "Truth-Centered Realism", "reasoning": "Guru Nanak mocks superstitious rituals and cosmologies outright; Guru Granth Sahib treats vast multi-world cosmos poetically without anti-science dogma.", "verdict": "Reject superstition; embrace Truth"},
            "stoic_secular": {"axiom": "Bayesian Falsification", "reasoning": "No text holds privileged immunity from evidence: update priors immediately proportional to reproducible data.", "verdict": "Evidence always overrides authority"},
        },
    },
}

PRACTICE_PRESETS: dict[str, dict[str, Any]] = {
    "shamatha": {
        "name": "Śamatha / Anāpānasati (Focused Breath Anchor)",
        "tradition": "Buddhism · Theravāda / Tibetan",
        "mechanism": "Locks predictive attention onto tactile breath sensations, starving default-mode self-narrative loops.",
        "dmn_gain": 1.15,
        "clarity_bonus": 14.0,
    },
    "vipassana": {
        "name": "Vipassanā / Open Monitoring (Phenomenal Tracking)",
        "tradition": "Buddhism · Insight",
        "mechanism": "Tracks rising and passing sensations without emotional reactivity, lowering prior prediction weighting.",
        "dmn_gain": 1.08,
        "clarity_bonus": 18.0,
    },
    "dhikr": {
        "name": "Dhikr / Hesychast Jesus Prayer (Rhythmic Resonance)",
        "tradition": "Sufi Islam · Eastern Orthodox",
        "mechanism": "Pairs vocal/silent mantra with slow 0.1 Hz exhalation pacing to entrain heart-rate variability and vagal calm.",
        "dmn_gain": 1.05,
        "clarity_bonus": 12.0,
    },
    "nondual": {
        "name": "Shikantaza / Ātma-Vichāra (Non-Dual Objectless)",
        "tradition": "Zen Buddhism · Advaita Vedānta",
        "mechanism": "Suspends goal-seeking altogether, collapsing subject-object predictive tension.",
        "dmn_gain": 1.22,
        "clarity_bonus": 16.0,
    },
    "havruta": {
        "name": "Havruta Dialectical Debate (High-Engagement Study)",
        "tradition": "Rabbinic Judaism · Scholastic",
        "mechanism": "Alternates intense adversarial thesis-testing with partner empathy—high cognitive arousal paired with low ego defensiveness.",
        "dmn_gain": 0.85,
        "clarity_bonus": 22.0,
    },
}


def analyze_lineage_snapshot(
    era_year: int = 1550,
    focus_trunk: str = "all",
    selected_event_id: str = "",
) -> dict[str, Any]:
    """Return active lineage nodes, parent edges, and schism events visible up to era_year."""
    clamped_year = max(-2200, min(2026, int(era_year)))
    visible_nodes = [
        n
        for n in LINEAGE_NODES
        if n["year"] <= clamped_year and (focus_trunk == "all" or n["trunk"] == focus_trunk)
    ]
    visible_ids = {n["id"] for n in visible_nodes}
    edges = [
        {"from": n["parent"], "to": n["id"], "trunk": n["trunk"], "accent": n["accent"]}
        for n in visible_nodes
        if n["parent"] and n["parent"] in visible_ids
    ]
    events_in_era = [
        e
        for e in SCHISM_EVENTS
        if e["year"] <= clamped_year and (focus_trunk == "all" or e["trunk"] in {focus_trunk, "Global Convergence"})
    ]
    active_event = next((e for e in events_in_era if e["id"] == selected_event_id), None)
    if not active_event and events_in_era:
        active_event = events_in_era[-1]
    return {
        "era_year": clamped_year,
        "focus_trunk": focus_trunk,
        "visible_nodes": visible_nodes,
        "edges": edges,
        "events": events_in_era,
        "active_event": active_event,
        "active_branch_count": len(visible_nodes),
    }


def analyze_comparative_framework(
    tradition_ids: list[str] | None = None,
    dilemma_id: str = "first_cause",
) -> dict[str, Any]:
    """Compare selected traditions across 6 structural axes plus side-by-side dilemma & thinker debate."""
    valid_ids = [tid for tid in (tradition_ids or ["judaism", "buddhism", "stoic_secular"]) if tid in TRADITION_PROFILES]
    if not valid_ids:
        valid_ids = ["judaism", "buddhism", "stoic_secular"]
    valid_ids = valid_ids[:4]

    dilemma = DILEMMA_MATRIX.get(dilemma_id) or DILEMMA_MATRIX["first_cause"]
    compared = []
    for tid in valid_ids:
        prof = TRADITION_PROFILES[tid]
        resp = dilemma["traditions"].get(tid, {})
        compared.append(
            {
                "id": tid,
                "name": prof["name"],
                "family": prof["family"],
                "accent": prof["accent"],
                "axes": prof["axes"],
                "branches": prof["branches"],
                "core_text": prof["core_text"],
                "primary_goal": prof["primary_goal"],
                "core_axiom": prof["core_axiom"],
                "dilemma_axiom": resp.get("axiom", ""),
                "dilemma_reasoning": resp.get("reasoning", ""),
                "dilemma_verdict": resp.get("verdict", ""),
            }
        )

    return {
        "dilemma": {
            "id": dilemma["id"],
            "title": dilemma["title"],
            "question": dilemma["question"],
            "thinker_a": dilemma["thinker_a"],
            "thesis_a": dilemma["thesis_a"],
            "thinker_b": dilemma["thinker_b"],
            "thesis_b": dilemma["thesis_b"],
            "synthesis_tension": dilemma["synthesis_tension"],
        },
        "compared": compared,
        "all_traditions": [
            {"id": k, "name": v["name"], "family": v["family"], "accent": v["accent"]}
            for k, v in TRADITION_PROFILES.items()
        ],
        "all_dilemmas": [
            {"id": k, "title": v["title"]} for k, v in DILEMMA_MATRIX.items()
        ],
    }


def analyze_mindtech_synchrony(
    mode: str = "synchrony",
    coupling_k: float = 1.6,
    breath_bpm: float = 6.0,
    ritual_cost: float = 55.0,
    free_rider_temptation: float = 45.0,
    attention_anchor: float = 70.0,
    practice_preset: str = "shamatha",
) -> dict[str, Any]:
    """Compute Kuramoto collective ritual synchrony, free-rider resilience & 0.1Hz contemplative DMN dynamics."""
    k = max(0.0, min(4.0, float(coupling_k)))
    bpm = max(3.5, min(18.0, float(breath_bpm)))
    cost = max(0.0, min(100.0, float(ritual_cost)))
    temptation = max(0.0, min(100.0, float(free_rider_temptation)))
    anchor = max(5.0, min(100.0, float(attention_anchor)))
    preset = PRACTICE_PRESETS.get(practice_preset) or PRACTICE_PRESETS["shamatha"]

    # Deterministic Kuramoto N=24 ring trajectory over 32 steps
    n_agents = 24
    omega = [0.65 * math.sin(2.3 * i + 0.4) for i in range(n_agents)]
    theta = [((i * 1.73) % (2.0 * math.pi)) for i in range(n_agents)]
    r_series: list[float] = []
    dt = 0.25
    for _step in range(32):
        cx = sum(math.cos(t) for t in theta) / n_agents
        sx = sum(math.sin(t) for t in theta) / n_agents
        r_val = math.hypot(cx, sx)
        r_series.append(round(r_val, 3))
        mean_psi = math.atan2(sx, cx)
        theta = [
            (theta[i] + dt * (omega[i] + k * r_val * math.sin(mean_psi - theta[i]))) % (2.0 * math.pi)
            for i in range(n_agents)
        ]

    final_r = r_series[-1]

    # Costly Signaling / CREDs game-theory equilibrium (Sosis / Henrich logic)
    # High synchrony + observable moderate-high ritual cost filters cheap fakers -> high cooperation
    synergy_bonus = final_r * 22.0
    net_defense = cost + synergy_bonus - 0.85 * temptation
    coop_stability = max(4.0, min(99.0, 52.0 + 0.65 * net_defense - (max(0.0, cost - 88.0) * 0.6)))
    if cost > 88.0:
        coop_regime = "Excessive Austerity Burnout (Attrition Risk)"
    elif coop_stability >= 68.0:
        coop_regime = "High-Trust Cooperative Equilibrium (CREDs Active)"
    elif coop_stability >= 42.0:
        coop_regime = "Mixed Equilibrium (Moderate Leakage)"
    else:
        coop_regime = "Free-Rider Collapse (Cost Too Cheap to Screen)"

    # Mind-Tech Vagal Coherence (peaking near 0.1 Hz = 6.0 bpm) & DMN Suppression
    freq_hz = bpm / 60.0
    resonance_dist = (bpm - 6.0) / 3.4
    vagal_coherence = round(max(12.0, min(99.0, 96.0 * math.exp(-0.5 * resonance_dist * resonance_dist))), 1)
    dmn_suppression = round(
        max(5.0, min(95.0, (0.55 * anchor + 0.30 * vagal_coherence) * preset["dmn_gain"] * 0.85)),
        1,
    )
    cognitive_clarity = round(
        max(10.0, min(99.0, 0.50 * dmn_suppression + 0.35 * vagal_coherence + preset["clarity_bonus"])),
        1,
    )

    insight = (
        f"With coupling K={k:.2f}, collective phase synchrony converges to R={final_r:.2f}. "
        f"At cost={cost:.0f} vs temptation={temptation:.0f}, regime is '{coop_regime}'."
        if mode == "synchrony"
        else f"{preset['name']} at {bpm:.1f} breaths/min ({freq_hz:.3f} Hz): vagal coherence is {vagal_coherence}% and DMN chatter suppression reaches {dmn_suppression}%."
    )

    return {
        "mode": mode,
        "final_synchrony_r": round(final_r, 3),
        "r_trajectory": r_series,
        "agent_phases": [round(t, 3) for t in theta],
        "cooperation_stability": round(coop_stability, 1),
        "cooperation_regime": coop_regime,
        "vagal_coherence": vagal_coherence,
        "breath_hz": round(freq_hz, 3),
        "dmn_suppression": dmn_suppression,
        "cognitive_clarity": cognitive_clarity,
        "preset_info": preset,
        "insight": insight,
    }
