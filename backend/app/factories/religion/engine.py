"""Deterministic engines for Lineage & Schism Timeline, Global 16-Worldview Framework & Mind-Tech Synchrony."""

from __future__ import annotations

import math
from typing import Any

AXIS_DEFINITIONS: list[dict[str, str]] = [
    {
        "key": "time_linearity",
        "label": "Linear Time",
        "low_label": "0 = Cyclic / Eternal",
        "high_label": "100 = Directional Arrow",
        "description": "Whether cosmic history repeats in great cycles or moves irreversibly toward redemption, justice, or cosmic risk.",
    },
    {
        "key": "canon_centralization",
        "label": "Canon Centrality",
        "low_label": "0 = Open / Fluid",
        "high_label": "100 = Tightly Fixed",
        "description": "How strongly authority anchors to a formal scripture, open-prophetic canon, or codified legal corpus.",
    },
    {
        "key": "transcendence",
        "label": "Transcendence",
        "low_label": "0 = Immanent / Natural",
        "high_label": "100 = Creator Beyond Nature",
        "description": "Degree to which ultimate grounding sits beyond physical spacetime versus immanently inside nature or consciousness.",
    },
    {
        "key": "orthopraxy_weight",
        "label": "Orthopraxy Weight",
        "low_label": "0 = Creed / Attitude",
        "high_label": "100 = Embodied Rules",
        "description": "Emphasis on right daily practice, vows, tithing, or ethical protocol over purely abstract belief.",
    },
    {
        "key": "signaling_cost",
        "label": "Signaling Cost",
        "low_label": "0 = Low Barrier",
        "high_label": "100 = High CREDs Filter",
        "description": "Observable time, diet, tithing, or lifestyle commitments that screen out opportunistic free-riders.",
    },
    {
        "key": "communal_focus",
        "label": "Communal Bond",
        "low_label": "0 = Solitary Path",
        "high_label": "100 = Mutual-Aid Polity",
        "description": "Strength of dense civic, congregational, or kinship mutual-aid structures.",
    },
]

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
    "latter_day_saints": {
        "id": "latter_day_saints",
        "name": "Latter-day Saints (Mormonism)",
        "family": "Abrahamic · Restorationist",
        "origin_year": 1830,
        "accent": "#60a5fa",
        "branches": [
            "Church of Jesus Christ of Latter-day Saints (LDS)",
            "Community of Christ (RLDS)",
            "Independent Restorationist",
        ],
        "core_text": "Bible + Book of Mormon + Doctrine & Covenants + Pearl of Great Price",
        "primary_goal": "Eternal Progression (Exaltation), Living Prophecy & Covenant Zion Community",
        "axes": {
            "time_linearity": 95,
            "canon_centralization": 96,
            "transcendence": 68,
            "orthopraxy_weight": 91,
            "signaling_cost": 93,
            "communal_focus": 96,
        },
        "core_axiom": "Open canon under living prophecy paired with embodied divine materiality, eternal uncreated intelligences, 10% tithing, and high-trust lay mutual-aid networks.",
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
    "stoicism": {
        "id": "stoicism",
        "name": "Stoicism",
        "family": "Philosophical Worldview",
        "origin_year": -300,
        "accent": "#06b6d4",
        "branches": ["Early Stoa (Zeno / Chrysippus)", "Roman Stoa (Epictetus / Seneca / Marcus)", "Modern Stoicism"],
        "core_text": "Discourses & Enchiridion, Letters from a Stoic, Meditations",
        "primary_goal": "Eudaimonia via Virtue Ethics, Logos Alignment & Dichotomy of Control",
        "axes": {
            "time_linearity": 45,
            "canon_centralization": 28,
            "transcendence": 34,
            "orthopraxy_weight": 84,
            "signaling_cost": 42,
            "communal_focus": 68,
        },
        "core_axiom": "Virtue is the sole good; inner serenity comes from separating controllable volition from indifferent external events within cosmopolitan duty.",
    },
    "humanism": {
        "id": "humanism",
        "name": "Secular Humanism",
        "family": "Philosophical Worldview",
        "origin_year": 1750,
        "accent": "#38bdf8",
        "branches": ["Enlightenment Empiricism", "Rawlsian Liberal Humanism", "Scientific Naturalism"],
        "core_text": "Hume's Enquiry, Mill's Utilitarianism / On Liberty, Rawls's Theory of Justice",
        "primary_goal": "Human Dignity & Flourishing via Falsifiable Reason & Mutual Empathy",
        "axes": {
            "time_linearity": 82,
            "canon_centralization": 14,
            "transcendence": 6,
            "orthopraxy_weight": 52,
            "signaling_cost": 20,
            "communal_focus": 72,
        },
        "core_axiom": "Moral authority requires zero supernatural appeals—ground ethics in empirical empathy, testable evidence, and pluralistic social contracts.",
    },
    "effective_altruism": {
        "id": "effective_altruism",
        "name": "Effective Altruism (EA)",
        "family": "Philosophical Worldview",
        "origin_year": 2009,
        "accent": "#22d3ee",
        "branches": ["Global Health & Poverty", "Animal Welfare / Sentientism", "Longtermism & X-Risk"],
        "core_text": "Famine, Affluence & Morality; Doing Good Better; What We Owe the Future",
        "primary_goal": "Maximize Expected Welfare per Dollar/Hour Across Distance & Future Generations",
        "axes": {
            "time_linearity": 96,
            "canon_centralization": 32,
            "transcendence": 5,
            "orthopraxy_weight": 88,
            "signaling_cost": 76,
            "communal_focus": 84,
        },
        "core_axiom": "Secular moral circle expansion + quantified philanthropy: binds a costly 10% income pledge and urgent cosmic time-horizon onto utilitarian math.",
    },
    "zoroastrianism": {
        "id": "zoroastrianism",
        "name": "Zoroastrianism (Mazdayasna)",
        "family": "Historical Root · Ancient Iran",
        "origin_year": -1000,
        "accent": "#f59e0b",
        "branches": ["Parsis", "Iranian Zoroastrians", "Zurvanism (historical)"],
        "core_text": "Avesta (Gathas of Zarathustra)",
        "primary_goal": "Align Free Choice with Asha (Truth/Cosmic Order) Over Druj (Deceit)",
        "axes": {
            "time_linearity": 94,
            "canon_centralization": 72,
            "transcendence": 88,
            "orthopraxy_weight": 82,
            "signaling_cost": 76,
            "communal_focus": 80,
        },
        "core_axiom": "Perhaps the oldest prophetic cosmic-battle dualism: angels, demons, final resurrection & moral accountability profoundly influenced Second Temple Judaism, Christianity & Islam.",
    },
    "jainism": {
        "id": "jainism",
        "name": "Jainism (Śramaṇa Asceticism)",
        "family": "Historical Root · Dharmic",
        "origin_year": -550,
        "accent": "#fb7185",
        "branches": ["Digambara (Sky-Clad)", "Śvetāmbara (White-Clad)"],
        "core_text": "Āgamas & Tattvārtha Sūtra",
        "primary_goal": "Kevala Jñāna (Omniscient Soul Liberation) via Extreme Ahimsā",
        "axes": {
            "time_linearity": 12,
            "canon_centralization": 64,
            "transcendence": 18,
            "orthopraxy_weight": 98,
            "signaling_cost": 98,
            "communal_focus": 74,
        },
        "core_axiom": "Zero Creator God + radical non-violence (Ahimsā) paired with Anekāntavāda (no single human vantage captures whole truth)—influencing Gandhi profoundly.",
    },
    "shinto": {
        "id": "shinto",
        "name": "Shinto (Way of the Kami)",
        "family": "Historical Root · East Asian",
        "origin_year": -300,
        "accent": "#f472b6",
        "branches": ["Shrine Shinto (Jinja)", "Folk Shinto", "Sect Shinto"],
        "core_text": "Kojiki & Nihon Shoki (Oral -> 712 CE)",
        "primary_goal": "Makoto (Sincere Heart) & Kegare Cleansing in Harmony With Sacred Ecology",
        "axes": {
            "time_linearity": 28,
            "canon_centralization": 18,
            "transcendence": 22,
            "orthopraxy_weight": 84,
            "signaling_cost": 44,
            "communal_focus": 82,
        },
        "core_axiom": "Exemplifies immanent orthopraxy without written dogma: sacred awe (Kami) resides in waterfalls, cedar groves, and crafts—coexisting syncretically with Buddhism (Shinbutsu-shūgō).",
    },
    "indigenous_animism": {
        "id": "indigenous_animism",
        "name": "Indigenous & Animist Relational Systems",
        "family": "Historical Root · Global Oral",
        "origin_year": -2200,
        "accent": "#34d399",
        "branches": ["Americas (Turtle Island / Andes)", "Australian Dreaming", "West African / Yoruba"],
        "core_text": "Oral Songlines, Seasonal Ceremony & Kinship Reciprocity Law",
        "primary_goal": "Maintain Multi-Species Ecological Reciprocity Across Generations",
        "axes": {
            "time_linearity": 16,
            "canon_centralization": 15,
            "transcendence": 20,
            "orthopraxy_weight": 90,
            "signaling_cost": 70,
            "communal_focus": 95,
        },
        "core_axiom": "Pre-doctrinal baseline of human spirituality: rather than worshipping an absentee sky king, treat forests, rivers & ancestors as persons locked inside reciprocal obligations.",
    },
}

LINEAGE_NODES: list[dict[str, Any]] = [
    {"id": "ancient-near-east", "label": "Ancient Near East & Bronze Myths", "year": -2200, "trunk": "Abrahamic", "parent": None, "y": 14, "accent": "#94a3b8", "summary": "Law codes (Hammurabi), temple-city reciprocity & early covenant motifs."},
    {"id": "zoroastrian-roots", "label": "Zoroastrianism (Asha vs. Druj)", "year": -1000, "trunk": "Abrahamic", "parent": "ancient-near-east", "y": 6, "accent": "#f59e0b", "summary": "Cosmic moral dualism, angelic hosts, final resurrection & free-will judgment influencing Second Temple traditions."},
    {"id": "israelite-judaism", "label": "Israelite -> Second Temple Judaism", "year": -1200, "trunk": "Abrahamic", "parent": "ancient-near-east", "y": 18, "accent": "#38bdf8", "summary": "Portable text canonization after exile: temple sacrifice pivots to Torah study & synagogue."},
    {"id": "rabbinic-judaism", "label": "Rabbinic Talmud & Kabbalah", "year": 200, "trunk": "Abrahamic", "parent": "israelite-judaism", "y": 10, "accent": "#38bdf8", "summary": "70 CE Temple fall -> distributed Halakhic jurisprudence across Mishnah & Gemara."},
    {"id": "early-christianity", "label": "Jesus Movement -> Nicene Orthodoxy", "year": 30, "trunk": "Abrahamic", "parent": "israelite-judaism", "y": 24, "accent": "#818cf8", "summary": "Universalizes Jewish apocalyptic hope to Gentiles; 325 CE Nicaea formalizes Trinity Creed."},
    {"id": "reformation-split", "label": "1054 Schism & 1517 Reformation", "year": 1517, "trunk": "Abrahamic", "parent": "early-christianity", "y": 20, "accent": "#818cf8", "summary": "Papal centralization fractures into Catholic, Orthodox & print-accelerated Protestant branches."},
    {"id": "lds-restoration", "label": "Latter-day Saints (Joseph Smith 1830)", "year": 1830, "trunk": "Abrahamic", "parent": "reformation-split", "y": 29, "accent": "#60a5fa", "summary": "Open-canon Restorationism adding the Book of Mormon, living prophecy, eternal progression & high-trust Zion lay solidarity."},
    {"id": "islam-emergence", "label": "Islam (Sunni, Shia & Sufi)", "year": 610, "trunk": "Abrahamic", "parent": "israelite-judaism", "y": 36, "accent": "#10b981", "summary": "Recited Arabic canon + Isnad source verification graph; succession splits Sunni/Shia in 632 CE."},
    {"id": "indus-vedic", "label": "Vedic Tradition & Oral Checksums", "year": -1500, "trunk": "Dharmic", "parent": None, "y": 49, "accent": "#f97316", "summary": "11 recitation permutations (Pathas) preserve Rigveda orally for millennia without writing."},
    {"id": "upanishadic-hinduism", "label": "Upanishads -> Advaita & Bhakti", "year": -700, "trunk": "Dharmic", "parent": "indus-vedic", "y": 44, "accent": "#f97316", "summary": "Interiorizes external fire ritual into Brahman/Atman non-duality and devotional synthesis."},
    {"id": "sramana-jainism", "label": "Jainism (Mahāvīra & Anekāntavāda)", "year": -550, "trunk": "Dharmic", "parent": "indus-vedic", "y": 54, "accent": "#fb7185", "summary": "No Creator God; maximal non-violence (Ahimsā), strict asceticism, and seven-valued perspectival logic (Anekāntavāda)."},
    {"id": "sramana-buddhism", "label": "Buddhism (Theravada -> Mahayana -> Zen)", "year": -500, "trunk": "Dharmic", "parent": "indus-vedic", "y": 62, "accent": "#fbbf24", "summary": "Rejects caste & eternal soul (Atman); Ashoka's missions & Silk Road synthesize Vajrayana/Chan."},
    {"id": "sikhism-synthesis", "label": "Sikhism & Khalsa (Guru Nanak 1499)", "year": 1499, "trunk": "Synthesis & Secular", "parent": "upanishadic-hinduism", "y": 41, "accent": "#a855f7", "summary": "Dialogues with Sant & Sufi currents; canonizes Adi Granth as final non-human living Guru."},
    {"id": "axial-china", "label": "Spring-Autumn Axial Matrix", "year": -600, "trunk": "East Asian", "parent": None, "y": 71, "accent": "#94a3b8", "summary": "Hundred Schools of Thought debate statecraft, virtue & ecology amid warring kingdoms."},
    {"id": "confucian-ruism", "label": "Confucianism & Neo-Confucianism", "year": -500, "trunk": "East Asian", "parent": "axial-china", "y": 67, "accent": "#ec4899", "summary": "Codifies Li (ritual etiquette), meritocratic civil exams & later Song metaphysical synthesis."},
    {"id": "daoism-path", "label": "Daoism (Laozi, Zhuangzi & Chan Bridge)", "year": -400, "trunk": "East Asian", "parent": "axial-china", "y": 75, "accent": "#14b8a6", "summary": "Skeptical perspectivism & Wu Wei; cross-pollinates Indian Mahayana into Chinese Chan/Zen."},
    {"id": "shinto-kami", "label": "Shinto (Kami Ecology & Shinbutsu)", "year": -300, "trunk": "East Asian", "parent": None, "y": 82, "accent": "#f472b6", "summary": "Immanent sacred ecology (Kami) without rigid written dogma; coexisted syncretically with Japanese Buddhism for 1,400 years."},
    {"id": "stoicism-stoa", "label": "Classical Stoicism (Zeno -> Marcus Aurelius)", "year": -300, "trunk": "Synthesis & Secular", "parent": None, "y": 89, "accent": "#06b6d4", "summary": "Cosmopolitan duty, prohairesis (agency calibration) & rational nature philosophy."},
    {"id": "humanism-enlightenment", "label": "Enlightenment & Secular Humanism", "year": 1750, "trunk": "Synthesis & Secular", "parent": "stoicism-stoa", "y": 93, "accent": "#38bdf8", "summary": "Spinoza, Hume & Rawls replace revealed authority with empirical dignity and rights."},
    {"id": "effective-altruism-node", "label": "Effective Altruism (Giving Pledge & X-Risk)", "year": 2009, "trunk": "Synthesis & Secular", "parent": "humanism-enlightenment", "y": 97, "accent": "#22d3ee", "summary": "Applies quantified expected value, 10% tithing pledges & deep-future ethical circles globally."},
]

SYNCRETISM_EDGES: list[dict[str, Any]] = [
    {"from": "zoroastrian-roots", "to": "israelite-judaism", "label": "Persian cosmic dualism & eschatology", "accent": "#f59e0b"},
    {"from": "sramana-buddhism", "to": "daoism-path", "label": "Chan / Zen synthesis", "accent": "#14b8a6"},
    {"from": "islam-emergence", "to": "sikhism-synthesis", "label": "Sufi-Bhakti bridge", "accent": "#a855f7"},
    {"from": "sramana-buddhism", "to": "shinto-kami", "label": "Shinbutsu-shūgō", "accent": "#f472b6"},
]

SCHISM_EVENTS: list[dict[str, Any]] = [
    {
        "id": "axial-pivot",
        "year": -500,
        "title": "Axial Age Pivot (~800–300 BCE)",
        "trunk": "Global Convergence",
        "driver": "Urbanization + Iron Literacy",
        "mechanism": "Shifts religion from transactional king/crop bribes toward universal interior conscience (Buddha, Mahāvīra, Confucius, Prophets, Stoics).",
        "branch_outcome": "Ethics detaches from tribe; introspective contemplative methods emerge independently across Eurasia.",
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
        "id": "chan-syncretism",
        "year": 520,
        "title": "Buddhism Meets Daoism -> Chan / Zen Synthesis",
        "trunk": "Dharmic",
        "driver": "Cross-Cultural Translation Layer",
        "mechanism": "Translators map Sanskrit Śūnyatā (emptiness) using Daoist terms (Dao, Wu Wei), stripping scholastic metaphysics into direct pointing.",
        "branch_outcome": "Produces Chan (China) and Zen (Japan)—hyper-pragmatic meditative minimalism, alongside Japanese Shinbutsu-shūgō with Shinto.",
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
        "id": "reformation-print",
        "year": 1517,
        "title": "Luther, Printing Press & Sola Scriptura (1517 CE)",
        "trunk": "Abrahamic",
        "driver": "Distribution Cost Collapse (Printing)",
        "mechanism": "Lowering Bible replication cost + vernacular translations breaks clerical gatekeeping; individual interpretation fractures rapidly.",
        "branch_outcome": "Rapid institutional schism explosion (thousands of denominations) alongside universal literacy.",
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
        "id": "spinoza-hume-shift",
        "year": 1750,
        "title": "Historical-Critical Philology & Enlightenment Critique",
        "trunk": "Synthesis & Secular",
        "driver": "Stemmatics, Textual Criticism & Empiricism",
        "mechanism": "Spinoza & Hume apply source criticism, causal skepticism & empirical probability to miracles and scripture.",
        "branch_outcome": "Founds secular pluralism & academic comparative religion alongside modernist religious reform.",
    },
    {
        "id": "lds-restoration-1830",
        "year": 1830,
        "title": "Joseph Smith, Open Canon & 1844 Succession Pivot (1830–1847)",
        "trunk": "Abrahamic",
        "driver": "Living Prophecy + Restorationist Canon + Frontier Cohesion",
        "mechanism": "Joseph Smith rejects Protestant closed-canon limits via the Book of Mormon and ongoing revelation; after his 1844 assassination, the 1844–47 succession crisis splits apostolic Quorum leadership (Brigham Young -> Utah LDS) from lineal family succession (Community of Christ).",
        "branch_outcome": "Demonstrates real-time canon birth, extreme high-trust cooperative mutual aid (bishops' storehouses, Word of Wisdom CREDs), and a non-Nicene embodied social Trinity.",
    },
    {
        "id": "ea-pledge-2009",
        "year": 2009,
        "title": "Effective Altruism: Secular Tithing & Longtermism (2009+ CE)",
        "trunk": "Synthesis & Secular",
        "driver": "Global Cost-Effectiveness Metrics & Moral Circle Expansion",
        "mechanism": "Toby Ord & Will MacAskill launch Giving What We Can (10% lifelong income pledge) combining utilitarian math with secular eschatological risk.",
        "branch_outcome": "Recreates costly signaling, moral urgency, and charitable tithing architectures completely inside naturalistic ethics.",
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
            "latter_day_saints": {"axiom": "Eternal Co-Existent Matter & Intelligences (No Ex Nihilo)", "reasoning": "Joseph Smith's King Follett Discourse rejects creatio ex nihilo outright: matter/element and primal 'intelligences' are uncreated and eternal; God organizes pre-existing reality as embodied Architect.", "verdict": "Embodied Organizer of eternal element & intelligences"},
            "hinduism": {"axiom": "Brahman (Non-Dual Consciousness)", "reasoning": "Why ask for a separate creator? Rigveda's Nasadiya Sukta asks whether cosmic ground 'knows or does not know'; Advaita identifies existence itself as Brahman.", "verdict": "Self-manifesting cyclic Consciousness"},
            "buddhism": {"axiom": "Pratītyasamutpāda (Mutual Causation)", "reasoning": "The Buddha lists cosmic origin among unanswerable 'poisoned arrow' questions; Nāgārjuna proves first-cause essence violates change itself.", "verdict": "Beginningless interdependent network (No Creator)"},
            "daoism": {"axiom": "Ziran (Self-So Spontaneity)", "reasoning": "Dao De Jing Ch. 42: Dao births One -> Two -> Ten Thousand Things without planning or ego—pattern emerges bottom-up from Tao.", "verdict": "Immanent nameless generative flow"},
            "confucianism": {"axiom": "Tian (Heaven as Moral Order)", "reasoning": "Confucius brackets spirits ('Not yet able to serve people, how serve ghosts?'): cosmic ground matters only insofar as moral pattern operates humanely.", "verdict": "Pragmatic suspension of metaphysics"},
            "sikhism": {"axiom": "Ik Onkar (One Creative Reality)", "reasoning": "Guru Nanak opens the Guru Granth Sahib with Ik Onkar: Creator permeates creation (Immanent + Transcendent) without arbitrary incarnation.", "verdict": "Infinite Formless Architect present in creation"},
            "stoicism": {"axiom": "Immanent Rational Logos (Pneuma)", "reasoning": "Early Stoics treat cosmos itself as a single ordered, deterministic living system unified by active rational fire—no external non-material creator needed.", "verdict": "Self-ordering eternal immanent Logos"},
            "humanism": {"axiom": "Humean Composition Critique & Brute Fact", "reasoning": "David Hume's Dialogues: explaining every internal part never proves the whole cosmos has an external cause; physics stops at natural laws/quantum vacuum.", "verdict": "Suspend supernatural claims; track empirical cosmology"},
            "effective_altruism": {"axiom": "Defer Cosmology -> Focus on Sentient Future", "reasoning": "Cosmological origins remain empirically open; what alters expected action is whether finite civilizations exist who can suffer or thrive.", "verdict": "Metaphysically agnostic; urgency sits in conscious stakes"},
            "zoroastrianism": {"axiom": "Ahura Mazda (Wise Creator) Opposed by Angra Mainyu", "reasoning": "Uncreated good Wisdom (Ahura Mazda) structures cosmic truth (Asha) against a real antagonistic spirit of chaos and deceit (Druj) inside finite history.", "verdict": "Good Cosmic Architect opposed temporarily by Chaos"},
            "jainism": {"axiom": "Uncreated Eternal Universe (Loka) — Zero Creator", "reasoning": "Jain logic rejects a Creator God outright: eternal souls (Jīvas) and matter (Ajīva) interact via invariant natural laws without a cosmic judge.", "verdict": "Beginningless lawful cosmos; no Creator"},
            "shinto": {"axiom": "Musubi (Generative Vitality Born of Primordial Flux)", "reasoning": "The Kojiki begins with spontaneous differentiation of heaven/earth and sacred Kami fertility (Musubi) without creation from nothing.", "verdict": "Spontaneous generative emergence of Kami"},
            "indigenous_animism": {"axiom": "Original Relational Emergence (Dreaming / Origin Songlines)", "reasoning": "Cosmos unfolds through ancestral and land-person transformations; meaning lies in kinship reciprocity rather than an abstract Watchmaker proof.", "verdict": "Kinship emergence grounded in living place"},
        },
    },
    "problem_of_suffering": {
        "id": "problem_of_suffering",
        "title": "Why Does Innocent Suffering Exist? (Theodicy vs. Structural Diagnosis)",
        "question": "If reality is orderly, just, or merciful, how do you account for undeserved tragedy?",
        "thinker_a": "Al-Ghazālī & Job Tradition (Sovereign Trust & Soul-Making)",
        "thesis_a": "Suffering tests moral authenticity beyond finite human vantage; free love and moral courage cannot logically exist inside a padded-foam determinism.",
        "thinker_b": "J.L. Mackie & David Hume (Logical/Evidentiary Evil + Buddha's Cure)",
        "thesis_b": "Gratuitous suffering (disease, natural disaster) cuts sharply against an omnipotent, wholly benevolent planner—unless you drop omnipotence or treat suffering non-theistically as Dukkha.",
        "synthesis_tension": "Compare Free-Will/Mystery Theodicies vs. Finitism (LDS/Zoroastrian limits on raw matter/evil) vs. Karma vs. EA's empirical elimination.",
        "traditions": {
            "judaism": {"axiom": "Job's Protest + Hidden Face (Hester Panim)", "reasoning": "Judaism canonizes arguing directly with God (Abraham, Job, Elie Wiesel) rather than pretending pain is secretly nice.", "verdict": "Repair evil urgently (Pikuach Nefesh)"},
            "christianity": {"axiom": "Free Will + Crucified Solidarity", "reasoning": "Evil enters via finite freedom; uniquely, Christianity claims God personally enters and suffers inside history via the Cross.", "verdict": "Co-suffering redemption"},
            "islam": {"axiom": "Sabr (Steadfastness) + Divine Wisdom", "reasoning": "Life is explicitly an arena of trial (fitnah) calibrating moral character for an eternal horizon beyond earthly ledger balancing.", "verdict": "Active mercy paired with radical trust"},
            "latter_day_saints": {"axiom": "Finitism & Eternal Agency Constraints (D&C 93 / 122)", "reasoning": "Unusually among Abrahamic faiths, LDS theology limits classical omnipotence coherently: God cannot abolish uncreated agency or natural laws of eternal matter—mortality exists so embodied souls gain experiential wisdom ('all these things shall give thee experience').", "verdict": "God weeps & coaches finite souls through unbreakable agency"},
            "hinduism": {"axiom": "Karma & Multi-Life Conservation Law", "reasoning": "Pain isn't capricious divine cruelty—it reflects accumulated past-action momentum across lifetimes, preserving ultimate agency.", "verdict": "Cosmic conservation of moral momentum"},
            "buddhism": {"axiom": "Four Noble Truths (Diagnostic Loop)", "reasoning": "Zero cosmic judge to defend: physical pain (1st arrow) is biological, while mental suffering (2nd arrow) is self-inflicted craving we can engineer away.", "verdict": "Structural debugging, not justification"},
            "daoism": {"axiom": "Heaven & Earth Are Non-Partisan (Straw Dogs)", "reasoning": "Laozi argues nature doesn't play moral favorites—floods and spring rain obey impartial natural rhythm; tragedy happens when humans cling blindly.", "verdict": "Impartial cosmos; adapt gracefully"},
            "confucianism": {"axiom": "Suffering = Systemic Moral Neglect", "reasoning": "Don't blame ghosts: famine and cruelty indicate broken institutions and failed leadership duties (Ren failure).", "verdict": "Fix governance, family & education"},
            "sikhism": {"axiom": "Hukam (Divine Order) + Active Defense", "reasoning": "Accept irreversible loss with equanimity (Hukam), yet fight tyrannical human oppression fearlessly as Sant-Sipahi (Saint-Soldier).", "verdict": "Accept natural order; resist tyranny"},
            "stoicism": {"axiom": "Dichotomy of Control & Amor Fati", "reasoning": "Epictetus: illness and loss sit outside prohairesis (choice)—suffering multiplies when we judge external fortune 'evil' instead of exercising virtue.", "verdict": "Master judgment; turn obstacles into training"},
            "humanism": {"axiom": "Zero Cosmic Theodicy Needed", "reasoning": "Natural suffering isn't deserved punishment or divine lesson—it's unguided biology/physics calling for medicine, justice, and mutual solidarity.", "verdict": "Relieve suffering empathetically; drop excuses"},
            "effective_altruism": {"axiom": "Neglectedness × Tractability × Scale", "reasoning": "Why accept preventable malaria, factory farming, or poverty? Direct every spare unit toward highest-impact empirical suffering reduction.", "verdict": "Quantify & abolish preventable suffering fast"},
            "zoroastrianism": {"axiom": "Limited Goodness Under Real Adversarial Attack", "reasoning": "Solves Epicurus/Mackie directly by denying Ahura Mazda created evil: suffering is inflicted by a real rival destructive force (Angra Mainyu) whom humans must help defeat.", "verdict": "Partner with Truth to defeat finite Evil"},
            "jainism": {"axiom": "Fine-Grained Karmic Matter (Pudgala)", "reasoning": "Zero divine torturer: emotional passions stick karmic particles to souls; ethical discipline and non-violence wash the weight clean.", "verdict": "Non-theistic karmic self-purification"},
            "shinto": {"axiom": "Kegare (Stagnation / Ritual Impurity) Re-Harmonized", "reasoning": "Misfortune reflects disrupted flow (Kegare) between humans, ancestors, and nature—treated by purification (Misogi) and mending ecological respect.", "verdict": "Purify stagnation and restore harmony"},
            "indigenous_animism": {"axiom": "Broken Reciprocity With Non-Human Relatives", "reasoning": "Ecological crisis and social malaise signal violated gift-treaties with land, animals, and ancestors—healed through ceremony and repair.", "verdict": "Repair broken kinship reciprocity"},
        },
    },
    "truth_vs_life": {
        "id": "truth_vs_life",
        "title": "Deontological Rule vs. Life-Saving Override (The Forbidden Action)",
        "question": "Suppose breaking a sacred rule is the ONLY way to save innocent lives—does the system override or hold firm?",
        "thinker_a": "Maimonides (Mishneh Torah · Pikuach Nefesh) & Peter Singer",
        "thesis_a": "Law exists so humans flourish ('you shall LIVE by them')—nearly every formal prohibition must yield to prevent severe irreversible loss of sentient life.",
        "thinker_b": "Immanuel Kant & Rigid Deontology",
        "thesis_b": "If every core constraint bends whenever outcome math looks convenient, universal moral duties collapse into short-term expediency and rule erosion.",
        "synthesis_tension": "Every resilient tradition encodes escape valves (Pikuach Nefesh, Darura, Quan, Upāya)—while EA pushes pure expected-welfare overrides to their logical edge.",
        "traditions": {
            "judaism": {"axiom": "Pikuach Nefesh (Save a Life)", "reasoning": "Breaking Shabbat or dietary law to save a life isn't merely permitted—it is OBLIGATORY (excluding only idolatry, murder, grave sexual abuse).", "verdict": "Override rule to save life"},
            "christianity": {"axiom": "Sabbath Made for Man + Martyr Redline", "reasoning": "Jesus heals on Sabbath directly challenging legalism ('mercy, not sacrifice'), while Augustine forbids direct lying/murder even to spare pain.", "verdict": "Mercy beats ritual; core moral redlines hold"},
            "islam": {"axiom": "Darura (Necessity Permits the Forbidden)", "reasoning": "Qur'an 2:173 explicitly waives dietary prohibitions under starvation/duress without sin; Islamic jurisprudence ranks Life above ritual strictness.", "verdict": "Al-Darurat Tubih al-Mahzurat (Override under duress)"},
            "latter_day_saints": {"axiom": "Nephi / Preservation & Living Exception Priority", "reasoning": "Book of Mormon opens on an acute moral-rule paradox (Nephi & Laban), while modern LDS handbooks explicitly permit Sunday/Word-of-Wisdom exceptions to preserve life, health, and emergency mutual aid.", "verdict": "Living guidance & emergency mercy suspend ritual rules"},
            "hinduism": {"axiom": "Apad-Dharma (Emergency Ethics)", "reasoning": "Dharmasastra law codifies emergency overrides when survival is threatened, while Bhagavad Gita debates competing duties directly.", "verdict": "Context-tiered duty (Ahimsa primary)"},
            "buddhism": {"axiom": "Upāya (Skillful Means) vs Karuṇā", "reasoning": "Mahayana explicitly permits bending literal Vinaya precepts if motivated purely by selfless compassion to prevent severe harm.", "verdict": "Intention + compassion overrides rigidity"},
            "daoism": {"axiom": "Spontaneous Flexibility over Dead Rules", "reasoning": "A fixed rulebook applied blindly to novel danger violates Dao—vitality outranks abstract etiquette.", "verdict": "Adapt flexibly to preserve life"},
            "confucianism": {"axiom": "Quan (Moral Weighing / Discretion)", "reasoning": "Mencius famously rules: ritual forbids men and women touching hands—except to pull a drowning sister-in-law out of water!", "verdict": "Quan weighs life over formal etiquette"},
            "sikhism": {"axiom": "Sarbat da Bhala (Welfare of All)", "reasoning": "Service and protecting innocent life sit at the core; symbolic fasts or ritual taboos never supersede human dignity.", "verdict": "Protect innocent life unconditionally"},
            "stoicism": {"axiom": "Virtue Cannot Trade Honor for Expediency", "reasoning": "Saving physical life matters (a preferred indifferent), yet Seneca & Epictetus refuse moral betrayal/cruelty even under threat of death.", "verdict": "Save lives—never betray rational virtue"},
            "humanism": {"axiom": "Threshold Rights & Social Contract Triage", "reasoning": "Formal norms protect fairness over time; under acute mortal emergencies human life outranks procedural ritual unless precedent invites systemic abuse.", "verdict": "Save lives; preserve institutional safeguards"},
            "effective_altruism": {"axiom": "Expected Value Welfare Calculus", "reasoning": "Formal taboos carry zero intrinsic weight compared to expected QALYs/wellbeing—though long-term norm collapse lowers expected future value.", "verdict": "Maximize expected wellbeing transparently"},
            "zoroastrianism": {"axiom": "Asha Chooses Active Protection of Living Creation", "reasoning": "Preserving good life (people, cattle, fire, water) against death (Druj) is the supreme ethical mandate over minor purity strictures.", "verdict": "Preserve living creation against chaos"},
            "jainism": {"axiom": "Radical Ahimsā Holds Even Under Threat", "reasoning": "Unusually strict: Jain ascetics refuse violence or falsehood even at cost to their own life—distinguishing self-defense from unprovoked harm for laypeople only.", "verdict": "Hold Ahimsā tightly (hard deontic floor)"},
            "shinto": {"axiom": "Sincere Pragmatic Care for Living Community", "reasoning": "Lacking rigid doctrinal commandments, saving community life naturally outranks festival taboos before routine purification resets.", "verdict": "Protect life, purify afterward"},
            "indigenous_animism": {"axiom": "Kinship Survival & Gratitude Protocol", "reasoning": "Hunting or cutting sacred bark under urgent survival need is permitted when performed with explicit permission ceremony and zero waste.", "verdict": "Urgent need + explicit gratitude ritual"},
        },
    },
    "nature_of_self": {
        "id": "nature_of_self",
        "title": "What Is 'You'? (Immortal Soul vs. Empty Bundle vs. Relational Role)",
        "question": "Is there an enduring kernel inside your mind—or are you a verb masquerading as a noun?",
        "thinker_a": "Ādi Śaṅkara (Advaita Vedanta) & Descartes",
        "thesis_a": "Doubt all contents of experience, yet witness consciousness (Ātman / Witness) stays invariant beneath changing thoughts—unchanging pure awareness.",
        "thinker_b": "Buddha (Anatta), David Hume & Derek Parfit (Reductionism)",
        "thesis_b": "Inspect introspection honestly: you find passing perceptions and psychological continuity chains (Parfit's Relation R), NEVER an indivisible soul-kernel.",
        "synthesis_tension": "Parfit's Secular Reductionism converges directly with Buddhist Anatta: dropping ego boundaries actually softens death anxiety and boosts altruism!",
        "traditions": {
            "judaism": {"axiom": "Nefesh + Embodied Covenant", "reasoning": "Early Hebrew scripture treats human being as unified animated clay, only later absorbing soul-resurrection syntheses.", "verdict": "Integrated embodied moral agent"},
            "christianity": {"axiom": "Immortal Soul + Bodily Resurrection", "reasoning": "Aquinas blends Aristotle (soul as form of the body) with personal survival preserving individual identity eternally.", "verdict": "Distinct eternal personhood"},
            "islam": {"axiom": "Nafs / Rūḥ Returned to Creator", "reasoning": "Individual moral accountability stays preserved across death toward final resurrection without dissolving identity into pantheism.", "verdict": "Accountable enduring individual spirit"},
            "latter_day_saints": {"axiom": "Eternal Co-Existent Intelligence -> Spirit Body -> Resurrected Flesh", "reasoning": "Rejects immaterial 'ghost' metaphysics (D&C 131: 'All spirit is matter'): your deepest awareness existed eternally as an uncreated 'intelligence' clothed progressively in spirit and physical flesh.", "verdict": "Embodied eternal material intelligence"},
            "hinduism": {"axiom": "Ātman = Brahman (Advaita) vs Distinct Jīva", "reasoning": "Advaita equates your deepest awareness with universal Brahman; Bhakti/Dvaita preserves an eternal loving relational distinction.", "verdict": "Indestructible Witness Consciousness"},
            "buddhism": {"axiom": "Anatta (No Independent Self)", "reasoning": "Five Aggregates stream moment-to-moment like a candle flame passing heat without an eternal wax-soul.", "verdict": "Process pattern without permanent kernel"},
            "daoism": {"axiom": "Zhuangzi's Butterfly & Fluid Self", "reasoning": "Fixed ego is a rigid knot; waking/dreaming transformations dissolve artificial borders between organism and cosmos.", "verdict": "Ecological phase inside transforming flow"},
            "confucianism": {"axiom": "Relational Nexus Self", "reasoning": "There is zero 'atomistic isolated self'—who you are consists of your active web of filial, civic, and mentored duties.", "verdict": "Node in a web of sacred relationships"},
            "sikhism": {"axiom": "Joti (Inner Light) dissolving Ego (Haumai)", "reasoning": "The individual trap is Haumai (selfish I-ness); liberating awareness sees the same One Light animating all beings.", "verdict": "Drop ego-shell to reflect One Light"},
            "stoicism": {"axiom": "Prohairesis (Moral Volition) Inside Cosmic City", "reasoning": "Marcus Aurelius treats body and mood as fleeting loaners; your true self is solely your active rational faculty of assent.", "verdict": "Trained faculty of choice amid flux"},
            "humanism": {"axiom": "Emergent Connectome & Narrative Agency", "reasoning": "Neuroscience locates mind inside embodied neural networks; personal continuity relies on memory, body, and social responsibility.", "verdict": "Emergent biological & narrative agent"},
            "effective_altruism": {"axiom": "Parfitian Reductionism -> Impartiality", "reasoning": "Following Derek Parfit (Reasons and Persons), personal identity is merely overlapping psychological continuity—meaning 'future strangers' count just as much as 'future me'!", "verdict": "Loosened ego boundaries widen moral circle"},
            "zoroastrianism": {"axiom": "Urvan (Soul) + Daēnā (Self-Formed Moral Double)", "reasoning": "Your choices literally sculpt your spiritual companion (Daēnā), met at the Chinvat Bridge as your accumulated moral identity.", "verdict": "Accountable moral self facing its own mirror"},
            "jainism": {"axiom": "Infinite Distinct Jīvas (Individual Conscious Monads)", "reasoning": "Against Buddhism's Anatta and Advaita's single Brahman, Jainism posits countless eternal irreducible conscious souls (Jīvas) capable of omniscience.", "verdict": "Countless eternal irreducible pure souls"},
            "shinto": {"axiom": "Mitama (Relational Soul-Echoes) & Ecological Continuity", "reasoning": "Personal spirit remains woven into household ancestors, crafts, and local Kamigami rather than detaching into solitary abstraction.", "verdict": "Relational spirit rooted in family & place"},
            "indigenous_animism": {"axiom": "Porous Multi-Species Kinship Self", "reasoning": "Personhood is shared across humans, wolves, rivers, and ancestors; identity is measured by who you feed and listen to.", "verdict": "Distributed kinship across living landscape"},
        },
    },
    "wealth_and_interest": {
        "id": "wealth_and_interest",
        "title": "Wealth, Tithing & Redistribution (From Shemittah & Zakāt to EA's 10% Pledge)",
        "question": "How do moral architectures prevent compounding inequality and turn personal income into public solidarity?",
        "thinker_a": "Ibn Khaldūn (Asabiyyah) & Peter Singer (Drowning Child)",
        "thesis_a": "Excessive extraction fractures communal trust—whereas sacrificing modest luxury to prevent severe distant suffering is an obvious moral imperative.",
        "thinker_b": "Market Incentives & Partial Special Obligations",
        "thesis_b": "Zero-risk capital paralysis and extreme impersonal tithing strain family bonds and economic growth unless balanced with civic partiality.",
        "synthesis_tension": "Compare Mosaic Shemittah, Islamic 2.5% Zakāt, LDS 10% Tithing/Fast Offerings, Sikh Dasvandh, and EA's secular 10% pledge!",
        "traditions": {
            "judaism": {"axiom": "Shemittah (7-Yr Debt Release) & Tzedakah", "reasoning": "Literally resets poverty loops every 7/50 years (Jubilee) and ranks anonymous charity giving self-sufficiency highest.", "verdict": "Periodic debt resets + justice (not mere pity)"},
            "christianity": {"axiom": "Zero-Usury Tradition -> Stewardship & Tithe", "reasoning": "Medieval Scholastics banned interest on consumption loans; later Calvinism framed honest productive work + generosity as stewardship.", "verdict": "Wealth is temporary stewardship, never idol"},
            "islam": {"axiom": "Ribā Ban + Zakāt (2.5% Wealth Tax)", "reasoning": "Replaces fixed predatory interest with risk-sharing equity (Mudarabah) and enforces a mandatory annual wealth circulation tax (Zakāt).", "verdict": "Risk-sharing finance + mandatory redistribution"},
            "latter_day_saints": {"axiom": "Law of Tithing (10%) + Fast Offerings + Zion Welfare", "reasoning": "Combines a strict 10% income tithe (essential for temple recommends—a powerful credible signal), monthly 24-hour fast donations, and unpaid lay bishops running self-reliance storehouses.", "verdict": "High-commitment 10% tithe + volunteer mutual-aid storehouse"},
            "hinduism": {"axiom": "Artha Disciplined by Dharma", "reasoning": "Purusharthas explicitly endorse legitimate wealth creation (Artha)—strictly bounded inside ethical fairness and Dāna generosity.", "verdict": "Prosperity valid only inside Dharma guardrails"},
            "buddhism": {"axiom": "Right Livelihood & Sangha Reciprocity", "reasoning": "Laity generates ethical commerce (banning arms/poisons/exploitation) to sustain monastics, while monastics hold minimal personal property.", "verdict": "Interdependent non-harming economy"},
            "daoism": {"axiom": "Sufficiency & Anti-Hoarding (Ch. 9/44)", "reasoning": "Excessive hoarding creates fragility and invites theft; contentment lowers systemic envy and over-extraction.", "verdict": "Know when 'enough' stops escalation"},
            "confucianism": {"axiom": "Righteousness (Yi) Precedes Profit (Li)", "reasoning": "Markets work cleanly only when civic trust and shame restrain pure rent-seeking.", "verdict": "Moral credibility governs commerce"},
            "sikhism": {"axiom": "Kirat Karo + Vand Chakko (Work + Share)", "reasoning": "Rejects ascetic begging: Guru Nanak pairs honest productive labor with sharing 10% (Dasvandh) and free daily Langar meals for anyone.", "verdict": "Honest earnings + open universal table"},
            "stoicism": {"axiom": "Wealth Is a Preferred Indifferent", "reasoning": "Seneca insists money is clean to use for justice yet toxic to worship: 'Make yourself able to sleep well without a fortune tomorrow.'", "verdict": "Generous detachment; never let assets own you"},
            "humanism": {"axiom": "Rawlsian Veil & Public Goods", "reasoning": "Incentivize productive growth while enforcing fair progressive safety nets any citizen would endorse behind a Veil of Ignorance.", "verdict": "Markets + insurance against structural poverty"},
            "effective_altruism": {"axiom": "10% Pledge + Marginal Utility of Charity", "reasoning": "Singer's Drowning Child + MacAskill: giving 10% (Giving What We Can) toward evidence-vetted bednets/deworming mirrors secular tithing with audited ROI!", "verdict": "Costly secular pledge + GiveWell evidence triage"},
            "zoroastrianism": {"axiom": "Constructive Prosperity + Parsi Philanthropy", "reasoning": "Rejects world-negating poverty praise: productive wealth builds hospitals, schools, and irrigation so Asha flourishes materially.", "verdict": "Wealth as trustee tool against poverty (Druj)"},
            "jainism": {"axiom": "Aparigraha (Non-Possessiveness) Caps Greed", "reasoning": "Monks own zero property; wealthy Jain merchants take explicit Parimāṇa-vrata vows limiting lifetime maximum accumulation and funding animal sanctuaries.", "verdict": "Voluntary wealth ceilings + compassionate trust"},
            "shinto": {"axiom": "Kegare-Free Craft & Gratitude Harvest Offerings", "reasoning": "Treats honest craft, shrine maintenance, and seasonal festival redistribution as honoring the Kami feeding the district.", "verdict": "Honorable craft & communal festival circulation"},
            "indigenous_animism": {"axiom": "Gift-Economy Status by Giving Away", "reasoning": "In Potlatch and gift systems, hoarding degrades prestige while ceremonial redistribution proves abundance and strengthens inter-band insurance.", "verdict": "Hoarding equals poverty; generosity equals wealth"},
        },
    },
    "reason_vs_revelation": {
        "id": "reason_vs_revelation",
        "title": "When Empirical Science Clashes With Literal Text (Hermeneutic Protocol)",
        "question": "Suppose telescope/fossil/historical data contradicts a literal reading of canon—what is the error-handling rule?",
        "thinker_a": "Maimonides, Averroes & Augustine (Two Books Doctrine)",
        "thesis_a": "Truth cannot contradict truth! Whenever proven natural science clashes with literal scripture, the fault lies in reading poetic allegory as physics.",
        "thinker_b": "Literalist Sola Scriptura / Anti-Rationalism",
        "thesis_b": "Wait—if human interpreters keep re-metaphorizing every inconvenient verse, where is the fixed anchor preventing scripture from saying anything you wish?",
        "synthesis_tension": "Hermeneutic Elasticity: flexible traditions absorb Galileo & Darwin gracefully yet risk dilution; rigid literalism preserves cohesion yet breaks on empirical contact.",
        "traditions": {
            "judaism": {"axiom": "Torah Speaks in Human Language (Midrash)", "reasoning": "Maimonides declares he'd reinterpret Genesis immediately if Aristotle proved cosmic eternity; Talmud states 'Torah is not in Heaven.'", "verdict": "Allegorical reinterpretation mandatory"},
            "christianity": {"axiom": "Augustine De Genesi -> Protestant Split", "reasoning": "Augustine warned Christians not to spout embarrassing pseudoscience from Genesis; Catholic/Orthodox reconcile evolution while fundamentalists hold literalism.", "verdict": "Two-Books unity vs. literalist rift"},
            "islam": {"axiom": "Ibn Rushd (Averroes) Decisive Treatise", "reasoning": "Averroes rules as Islamic law that demonstratively proven reason mandates allegorical reading (Ta'wil) of surface scripture.", "verdict": "Reason & revelation converge when read deeply"},
            "latter_day_saints": {"axiom": "Open Canon + 'All Truth in One Great Whole'", "reasoning": "Brigham Young & modern LDS universities treat evolution and geology comfortably under continuous revelation—yet the Book of Mormon raises acute historical/archaeological & philological friction for apologists vs critics.", "verdict": "Open to modern science; acute friction on historicity"},
            "hinduism": {"axiom": "Śruti vs Empirical Perception (Pramāṇa)", "reasoning": "Classical Nyāya & Advaita affirm perception/inference rule empirical fact—scripture speaks where sense instruments cannot reach.", "verdict": "Empirical pramāṇa governs physical facts"},
            "buddhism": {"axiom": "Kalama Sutta & Dalai Lama Principle", "reasoning": "Test teachings like gold in fire; the 14th Dalai Lama explicitly stated Buddhism must revise any cosmology disproven by science.", "verdict": "Empirical revision built into core axiom"},
            "daoism": {"axiom": "Texts as Fingers, Not the Moon", "reasoning": "Words merely sketch subtle natural patterns; clinging rigidly to archaic metaphors misses living empirical nature.", "verdict": "Hold words lightly; watch nature directly"},
            "confucianism": {"axiom": "Investigate Things (Gewu) for Truth", "reasoning": "Zhu Xi anchors self-cultivation directly in Gewu ('investigating the principles of things')—welcoming natural observation.", "verdict": "Empirical study strengthens wisdom"},
            "sikhism": {"axiom": "Truth-Centered Realism", "reasoning": "Guru Nanak mocks superstitious rituals outright; Guru Granth Sahib treats vast multi-world cosmos poetically without anti-science dogma.", "verdict": "Reject superstition; embrace Truth"},
            "stoicism": {"axiom": "Empirical Katalepsis & Logos Inquiry", "reasoning": "Marcus Aurelius vows: 'If anyone proves me mistaken in thought or deed, I will gladly change—I seek truth, which never harmed anyone.'", "verdict": "Science updates Stoic physics cleanly"},
            "humanism": {"axiom": "Bayesian Falsification & Critical Method", "reasoning": "Sacred canons hold zero epistemic immunity: historical philology, archaeology, and peer-reviewed evidence always outrank ancient authority.", "verdict": "Reproducible evidence outranks every text"},
            "effective_altruism": {"axiom": "Bayesian Credence Updating & Scout Mindset", "reasoning": "Borrowing Julia Galef's Scout Mindset: treat even EA orthodoxy (e.g. deworming ROI or longtermist weights) as falsifiable hypotheses under new data.", "verdict": "Update philanthropic priors continuously on data"},
            "zoroastrianism": {"axiom": "Vohu Manah (Good Mind) Tested by Wisdom", "reasoning": "Zarathustra invites listeners to weigh teachings with their 'clear mind' (Vohu Manah), aligning cosmic Truth (Asha) with honest inquiry.", "verdict": "Wisdom validates harmony between Asha & fact"},
            "jainism": {"axiom": "Anekāntavāda Perspectives vs Ancient Cosmology", "reasoning": "Sevenfold Syādvāda logic welcomes multi-aspect empirical inquiry conceptually, while orthodox Jain cosmology retains tension with astrophysics.", "verdict": "Strong logical pluralism; textual cosmos tension"},
            "shinto": {"axiom": "Zero Inerrant Scripture Clash", "reasoning": "Kojiki is honored as mythic heritage rather than physics textbook, allowing Japanese science and shrine ritual to coexist frictionlessly.", "verdict": "Mythic ecology & lab science separate cleanly"},
            "indigenous_animism": {"axiom": "Multi-Generational Ecological Observation (TEK)", "reasoning": "Traditional Ecological Knowledge (controlled burns, hydrology, migration calendars) operates as long-horizon empirical feedback integrated into story.", "verdict": "Stories encode multi-century empirical ecology"},
        },
    },
    "nonhuman_minds": {
        "id": "nonhuman_minds",
        "title": "Moral Circle: Animals, Ecosystems & Non-Human / AI Minds",
        "question": "Does moral standing belong exclusively to human image-bearers—or expand evenly across all sentient/living systems?",
        "thinker_a": "Mahāvīra (Jain Ahimsā) & Peter Singer (Sentientism)",
        "thesis_a": "The capacity to suffer and experience—not species taxonomy or substrate—determines moral weight. Factory cruelty, speciesism, and disregarding future digital minds fail impartial ethics.",
        "thinker_b": "Aristotle, Aquinas & Anthropocentric Covenant Hierarchy",
        "thesis_b": "Rational moral agents bearing covenant dignity or reciprocal duties carry qualitatively thicker moral status than non-rational beasts or artificial artifacts.",
        "synthesis_tension": "Where classical Abrahamic stewardship prioritizes humanity, Dharmic Ahimsā, Animist personhood, and EA sentientism redraw the moral circle drastically.",
        "traditions": {
            "judaism": {"axiom": "Tza'ar Ba'alei Chaim + Bal Tashchit", "reasoning": "Halakha bans gratuitous animal cruelty and ecological waste (Bal Tashchit), while placing human Imago Dei clearly at top of life triage.", "verdict": "Tiered stewardship balancing human primacy & animal care"},
            "christianity": {"axiom": "Dominion Reframed as Franciscan Stewardship", "reasoning": "Thomist orthodoxy ranked animals strictly instrumental, yet Francis of Assisi and modern eco-theology reassert cosmic creation care.", "verdict": "Human Imago Dei primacy paired with stewardship"},
            "islam": {"axiom": "Qur'an 6:38: Animals Are Communities (Ummah) Like You", "reasoning": "Scripture calls animals communities under divine care and bans senseless sport hunting, while permitting lawful humane slaughter.", "verdict": "Stewarded respect under Khalifah trusteeship"},
            "latter_day_saints": {"axiom": "Living Spirits in Every Creature (D&C 77 & Word of Wisdom)", "reasoning": "Moses 3 / D&C 77 teach animals and even the Earth possess living spirits destined for resurrection; Word of Wisdom advises sparing meat use.", "verdict": "High creation dignity paired with stewardly restraint"},
            "hinduism": {"axiom": "Universal Consciousness + Sacred Ahimsā", "reasoning": "Because the same divine life animates cows, rivers, and humans across rebirths, reverence and vegetarian norms flourish widely.", "verdict": "Non-human reverence & Ahimsā restraint"},
            "buddhism": {"axiom": "First Precept + Bodhisattva Vow for All Sentient Beings", "reasoning": "Every sentient animal experiences Dukkha and can travel toward awakening; loving-kindness (Mettā) radiates outward without species barriers.", "verdict": "All sentient beings fall inside compassion vows"},
            "daoism": {"axiom": "Zhuangzi's 'Happy Fish' & Equalizing Things", "reasoning": "Humans aren't cosmic kings—rivers, birds, and marshes belong to one organic balance whose self-ordering flow we distort at our peril.", "verdict": "Decenter human hubris inside whole Dao"},
            "confucianism": {"axiom": "Graded Love (Chengyu) From Kin Outward", "reasoning": "Mencius praises feeling compassion for a frightened ox—yet insists moral duty rightly radiates strongest near family before distant strangers or animals.", "verdict": "Empathy for animals within graded human circles"},
            "sikhism": {"axiom": "Guru Granth Sahib: Creation Shares One Light", "reasoning": "Langar serves exclusively vegetarian meals so any visitor can dine without harm, honoring the One Creator animating all species.", "verdict": "Inclusive vegetarian hospitality & stewardship"},
            "stoicism": {"axiom": "Oikeiosis Centered on Rational Cosmopolis", "reasoning": "Classical Stoics drew a sharp line around rational agents ('gods and humans share Logos'), prompting modern Stoics to update animal ethics empirically.", "verdict": "Classical rational boundary; modern empathy updates"},
            "humanism": {"axiom": "Evidence-Tracked Welfare & Ecological Rights", "reasoning": "Rejects arbitrary divine species hierarchies: neurobiology of pain extends protections to vertebrates, ecosystems, and potentially sentient future systems.", "verdict": "Sentience & empirical capacity set moral duties"},
            "effective_altruism": {"axiom": "Substrate-Neutral Sentientism (Animals + Digital Minds)", "reasoning": "EA treats factory-farmed chickens (billions suffering yearly) and potential digital/AI minds with huge QALY weight purely on capacity for experience.", "verdict": "Radical non-speciesist sentience equality"},
            "zoroastrianism": {"axiom": "Amesha Spentas: Guardians of Cattle, Earth & Water", "reasoning": "Zarathustra fiercely defends the Soul of the Cow against cattle-raiding cruelty; protecting helpful animals is literal service to Asha.", "verdict": "Active moral protection of domestic & wild life"},
            "jainism": {"axiom": "Absolute Bio-Centric Ahimsā (1-to-5-Sense Beings)", "reasoning": "Most thorough non-human ethic on Earth: classifies even micro-organisms and plants into five sensory tiers, banning harm systematically.", "verdict": "Maximum bio-centric non-violence across all life"},
            "shinto": {"axiom": "Yaoyorozu no Kami (8 Million Sacred Presences)", "reasoning": "Ancient cedars, foxes, stones, and tools hold dignity; even broken sewing needles receive gratitude memorials (Hari-Kuyō).", "verdict": "Reverent gratitude toward natural & crafted beings"},
            "indigenous_animism": {"axiom": "Non-Human Persons & Treaty Reciprocity", "reasoning": "Wolves, salmon, rivers, and forests aren't 'resources'—they are elder kin holding legal/ceremonial standing ('All Our Relations').", "verdict": "Full multi-species personhood & reciprocity"},
        },
    },
    "mortality_and_meaning": {
        "id": "mortality_and_meaning",
        "title": "Death, Afterlife & Meaning: Linear Eternity vs. Rebirth vs. Finite Life",
        "question": "If consciousness ends at biological death, does life lose meaning—or does scarcity make this moment infinitely precious?",
        "thinker_a": "Kant / Dostoevsky & Eternal-Progression Theism",
        "thesis_a": "Without an enduring moral horizon where justice reconciles virtue and suffering, cosmic morality risks collapsing into arbitrary temporary noise.",
        "thinker_b": "Epicurus, Zhuangzi & Secular Finitism",
        "thesis_b": "Death cannot harm what isn't there ('when death is, I am not'). Borrowing infinite eternity can actually cheapen present tenderness; finite scarcity creates urgency!",
        "synthesis_tension": "Test how Resurrection, LDS Exaltation, Cyclic Liberation, Daoist transformation, and Secular/EA urgency frame meaning under mortality.",
        "traditions": {
            "judaism": {"axiom": "This-Worldly Mitzvot ('Choose Life') + Subtle World-to-Come", "reasoning": "Torah focuses obsessively on repairing THIS world here and now rather than obsessing over heaven maps.", "verdict": "Sanctify present life; leave eternity in trust"},
            "christianity": {"axiom": "Resurrection Hope Defeating Death's Sting", "reasoning": "Paul insists without resurrection faith is empty—eternal reconciled communion preserves individuality forever.", "verdict": "Physical & spiritual resurrection anchors hope"},
            "islam": {"axiom": "Barzakh -> Day of Reckoning -> Jannah", "reasoning": "Mortality reminds humans they are transient travelers auditing every deed toward eternal accountability and mercy.", "verdict": "Finite life as decisive ethical exam"},
            "latter_day_saints": {"axiom": "Plan of Salvation + Spirit World + Three Kingdoms + Exaltation", "reasoning": "Virtually eliminates perpetual torment for most humanity via proxy temple ordinances and multi-tiered kingdoms of glory while affirming eternal family bonds.", "verdict": "Optimistic multi-tier eternal progression & kinship"},
            "hinduism": {"axiom": "Samsara Cycle -> Moksha Beyond Birth & Death", "reasoning": "One death isn't the end—it's shedding worn clothing across infinite lifetimes until realizing your deathless Witness nature (Ātman).", "verdict": "Outgrow rebirth through non-dual liberation"},
            "buddhism": {"axiom": "Maranasati (Mindfulness of Impermanence)", "reasoning": "Every breath is non-repeatable; contemplating decay cuts trivial ego grudges instantly and awakens compassionate urgency right now.", "verdict": "Embrace impermanence to dissolve fear now"},
            "daoism": {"axiom": "Zhuangzi Drumming on a Tub at His Wife's Funeral", "reasoning": "Death merely reverses seasons inside one transforming ecosystem—like winter turning gently back into spring.", "verdict": "Transform peacefully alongside natural seasons"},
            "confucianism": {"axiom": "Cultural Immortality in Lineage, Virtue & Words", "reasoning": "Confucius avoids afterlife speculation: you endure in children raised with virtue, civic institutions, and lasting noble conduct.", "verdict": "Endure via civic virtue & ancestral memory"},
            "sikhism": {"axiom": "Merge Drop Back Into the Ocean (Joti Jot)", "reasoning": "Guru Nanak treats earthly breath as a brief loan; loving remembrance (Simran) dissolves fear of death completely.", "verdict": "Harmonious union of spark with Light"},
            "stoicism": {"axiom": "Memento Mori & Symmetrical Non-Existence", "reasoning": "Seneca: dying every day prepares you for exit gracefully; eternity isn't needed for a single day of virtue to be complete.", "verdict": "Finite virtue needs zero infinite duration"},
            "humanism": {"axiom": "Finitude Creates Scarcity Value & Empathy", "reasoning": "Precisely because each human life is brief and irreplaceable, preventing cruel suffering and creating beauty right now matters maximally.", "verdict": "Precious uniqueness inside one mortal life"},
            "effective_altruism": {"axiom": "Individual Mortality vs. Vast Astronomical Future", "reasoning": "Individuals perish, yet humanity/civilization could flourish across billions of future Earth-lifetimes unless truncated by existential risk.", "verdict": "Urgently protect vast future sentient lives"},
            "zoroastrianism": {"axiom": "Individual Judgment + Final Cosmic Renewal (Frashokereti)", "reasoning": "Pioneered individual post-mortem bridge scrutiny culminating in a decisive historical victory over evil and renewed immortal Earth.", "verdict": "Historical victory & bodily renewal"},
            "jainism": {"axiom": "Ascend Above Karma (Siddhashila Eternal Bliss)", "reasoning": "Shedding all eight karmic fetters frees the pure soul upward to infinite peaceful consciousness—never forced into rebirth again.", "verdict": "Self-won eternal omniscient stillness"},
            "shinto": {"axiom": "Ancestors Refine Into Protective Guardian Kami", "reasoning": "Through seasonal rites (Obon) and gratitude, departed ancestors remain quietly close in mountain groves and family shrines.", "verdict": "Continue as honored ancestral presence"},
            "indigenous_animism": {"axiom": "Ancestors & Land Carry Stories Across Time", "reasoning": "Linear vs individual death softens inside 7-generation responsibility: you borrow bones and water from elders and descendants alike.", "verdict": "Generational continuity embedded in land"},
        },
    },
    "pluralism_and_truth": {
        "id": "pluralism_and_truth",
        "title": "Rival Truth Claims: Exclusivism vs. Inclusivism vs. Anekāntavāda",
        "question": "If sincere, brilliant practitioners in rival faiths report opposing ultimate truths, who is right—one, several, or a deeper pattern?",
        "thinker_a": "Mahāvīra (Anekāntavāda) & John Hick (Pluralist Hypothesis)",
        "thesis_a": "No finite language captures Infinite Reality completely: rival traditions reflect authentic yet partial facets (Blind Men & Elephant) or shared human ethical convergences.",
        "thinker_b": "Logical Non-Contradiction & Exclusivist Soteriology",
        "thesis_b": "Contradictory propositions ('Jesus is literal God incarnate' vs 'God has zero partners') CANNOT both be literally true—pluralism risks patronizing what believers actually assert!",
        "synthesis_tension": "Can traditions uphold firm intellectual coherence without demeaning outsiders' virtue and direct mystical experience?",
        "traditions": {
            "judaism": {"axiom": "Seven Noahide Paths (Righteous of All Nations)", "reasoning": "Unlike universal conversion faiths, Rabbinic Judaism insists non-Jews never need to convert to hold full place in the World-to-Come—ethical justice suffices.", "verdict": "Covenant particularity + salvific pluralism"},
            "christianity": {"axiom": "Exclusivism vs. Rahner's 'Anonymous Christian' Inclusivism", "reasoning": "Classic exclusivity rests on unique atonement, while post-Vatican II inclusivism recognizes genuine truth/grace rays operating globally.", "verdict": "Center on Christ; range from strict exclusivity to inclusivism"},
            "islam": {"axiom": "Ahl al-Kitab (People of the Book) + Final Correction", "reasoning": "Honors earlier prophets (Moses, Jesus) as true messengers while holding the uncorrupted Qur'an as final arbiter over doctrinal splits.", "verdict": "Shared prophetic lineage; final canonical criterion"},
            "latter_day_saints": {"axiom": "Unprecedented Posthumous Proxy Inclusivism + Exclusive Priesthood Keys", "reasoning": "Pairs bold truth-exclusivity on priesthood authority with the widest afterlife inclusivism in Abrahamic history: virtually everyone learns & chooses after death!", "verdict": "Exclusive mortal keys + vast universal afterlife grace"},
            "hinduism": {"axiom": "'Truth Is One, Sages Call It Many Names' (Rigveda 1.164)", "reasoning": "Bhagavad Gita endorses diverse temperament paths (Jnana, Bhakti, Karma), yet schools still clash fiercely on dual vs non-dual metaphysics.", "verdict": "High devotional pluralism; sharp philosophical debate"},
            "buddhism": {"axiom": "Skillful Dharma Grading (Four Noble Truths Empirical)", "reasoning": "Measures doctrines practically by whether they dissolve greed, hatred, and delusion—respecting virtue anywhere without accepting Creator metaphysics.", "verdict": "Pragmatic liberation test over tribal labels"},
            "daoism": {"axiom": "Zhuangzi's 'Even Words Have Wind' Perspectivism", "reasoning": "Human 'Right vs Wrong' splits always presuppose a local hinge; wisdom laughs gently at anyone claiming cosmic monopoly over naming.", "verdict": "Humility toward every dogmatic boundary"},
            "confucianism": {"axiom": "Harmony Without Forced Sameness (He Er Bu Tong)", "reasoning": "Confucius teaches the noble person seeks harmony without conformity—evaluating regimes by civil peace and filial virtue.", "verdict": "Civic ethical convergence over creedal uniformity"},
            "sikhism": {"axiom": "Neither Hindu Nor Muslim Labels Hold Monopoly", "reasoning": "Guru Nanak declared 'There is no Hindu, there is no Muslim' in the spirit—placing lived compassion and truth above sectarian badges.", "verdict": "Shared One Light across honest seekers"},
            "stoicism": {"axiom": "Rational Cosmopolis Across All Nations", "reasoning": "Marcus Aurelius celebrates truth wherever found (quoting Epicurus daily!), judging systems by rational virtue and social care.", "verdict": "Eclectic truth-seeking governed by Logos"},
            "humanism": {"axiom": "Methodological Naturalism + Civic Freedom of Conscience", "reasoning": "Defends equal civil rights for every peaceful worldview legally while grading factual claims strictly via shared empirical evidence.", "verdict": "Equal civic dignity; uniform epistemic standards"},
            "effective_altruism": {"axiom": "Worldview Diversification & Moral Uncertainty", "reasoning": "Will MacAskill formalizes Moral Uncertainty math: divide philanthropic bets cleanly across plausible ethical theories rather than going all-in on dogma.", "verdict": "Explicitly price uncertainty across rival theories"},
            "zoroastrianism": {"axiom": "Good Thoughts/Words/Deeds Unite Righteous Seekers", "reasoning": "While dualism sharply divides Truth (Asha) from Deceit (Druj), righteous actions across peoples align automatically with Asha.", "verdict": "Moral alignment over ethnic boundary"},
            "jainism": {"axiom": "Anekāntavāda & Syādvāda (Canonical Pluralism Engine)", "reasoning": "Literally built intellectual pluralism into seven-valued logic: 'In some respect P, in some respect not-P...' opposing dogmatic fanaticism philosophically.", "verdict": "Formal epistemological pluralism"},
            "shinto": {"axiom": "Multi-Tradition Syncretism (Born Shinto, Married Christian, Buried Buddhist)", "reasoning": "Treats traditions like seasonal tools rather than mutually jealous belief tribes—natural integration across shrines and temples.", "verdict": "Low-friction ritual complementarity"},
            "indigenous_animism": {"axiom": "Different Lands Teach Different Ceremonies", "reasoning": "Never missionary: neighboring nations naturally hold distinct treaties and songs suited to their own watersheds and animals.", "verdict": "Place-rooted pluralism without universalizing dogma"},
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
    """Return active lineage nodes, parent edges, syncretism links, and schism events visible up to era_year."""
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
    syncretism_edges = [
        e for e in SYNCRETISM_EDGES if e["from"] in visible_ids and e["to"] in visible_ids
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
        "syncretism_edges": syncretism_edges,
        "events": events_in_era,
        "active_event": active_event,
        "active_branch_count": len(visible_nodes),
    }


def analyze_comparative_framework(
    tradition_ids: list[str] | None = None,
    dilemma_id: str = "first_cause",
) -> dict[str, Any]:
    """Compare selected traditions across 6 structural axes plus side-by-side dilemma & thinker debate."""
    aliases = {
        "stoic_secular": "stoicism",
        "mormonism": "latter_day_saints",
        "lds": "latter_day_saints",
    }
    normalized = [aliases.get(tid, tid) for tid in (tradition_ids or ["judaism", "buddhism", "effective_altruism"])]
    valid_ids = list(dict.fromkeys(tid for tid in normalized if tid in TRADITION_PROFILES))
    if not valid_ids:
        valid_ids = ["judaism", "buddhism", "effective_altruism"]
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
        "axes_meta": AXIS_DEFINITIONS,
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
