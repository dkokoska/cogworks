import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { ReligionLabAction } from "../../core/types";

export const RELIGION_CODEX_CHAPTERS: CodexChapter<ReligionLabAction>[] = [
  {
    id: "rel-ch1-lineage",
    unitId: "rel1-lineage",
    chapterNum: 1,
    code: "Chapter 1 · Phylogeny & Schisms",
    title: "Axial Lineages, Portable Canons & Why Religions Split",
    subtitle: "Cultural Phylogenetics, Weber's Routinization of Charisma & Print Shocks",
    accent: "#fbbf24",
    readMinutes: 6,
    hook: "Around 500 BCE, Buddhism, Confucius, the Upanishads, and Hebrew Prophets independently inverted ancient sacrifice into interior ethics—so why did their descendants split like branching phylogenetic trees?",
    keyTakeaway:
      "Religions evolve under real physical and institutional constraints: destroying a temple forces a pivot to portable text (Rabbinic 70 CE), founder death forces succession protocols (Sunni/Shia 632 CE), and cheap printing accelerates hermeneutic fission (1517 CE).",
    featuredDemoId: "religion-lineage",
    featuredDemoLabel: "Scrub 4,000 Years Live",
    labId: "rlab-1-lineage",
    labTitle: "Lab 1: Lineage & Schism Map",
    sections: [
      {
        id: "rel-1-axial",
        heading: "1. The Axial Age Phase Transition (~800–300 BCE)",
        body: "Pre-Axial religion operated mostly as **contractual maintenance**: kings and priests sacrificed grain or cattle to appease storm gods and stabilize harvests. As Iron Age cities, coinage, and alphabetic/brush literacy spread across Eurasia, an independent convergence occurred in four corridors simultaneously.\n\nWhether through Buddha diagnosing psychological craving (*Dukkha*), Confucius anchoring civic empathy (*Ren*), Upanishadic sages turning fire altars inward into breath and awareness, or Jeremiah demanding justice over temple pomp, **ethics decoupled from local geography and bloodlines.**",
        callout: {
          kind: "analogy",
          title: "Local Server -> Distributed Cloud",
          body: "Pre-Axial cults were tied to a single mountain, river, or kingly altar. Axial traditions refactored religion into a **portable operating system** that ran in diaspora, monastic roads, or cosmopolitan cities.",
        },
        links: [
          {
            label: "Scrub the Axial Convergence",
            description: "Slide the timeline to -450 BCE and watch 4 trunks branch concurrently",
            kind: "sandbox",
            action: { tab: "lineage-lab", eraYear: -450, focusTrunk: "all" },
          },
        ],
      },
      {
        id: "rel-1-schism",
        heading: "2. Catastrophe, Routinization & Distribution Cost",
        body: "When an institution survives beyond its founder, Max Weber showed it confronts the **Routinization of Charisma**: how do you replace living revelation with predictable governance?\n\n- **Single-Point Destruction (70 CE):** When Rome razed Jerusalem's Temple, Yochanan ben Zakkai pivoted core Judaism into **Talmudic debate + distributed synagogues**, ensuring exile never extinguished transmission.\n- **Succession Branching (632 CE):** Islam split into Sunni (consensus caliphate) and Shia (charismatic prophetic bloodline), later developing Sufi direct-experience orders.\n- **Replication Shocks (1517 vs. 1708):** Vernacular printing lowered Bible reproduction cost nearly to zero, triggering rapid denominational fission. Conversely, Sikhism's tenth Guru (Gobind Singh) solved future personality cults permanently by canonizing the **Guru Granth Sahib** as final Eternal Guru.",
        callout: {
          kind: "rule",
          title: "Three Forces Behind Religious Splits",
          body: "Major schisms rarely erupt over abstract grammar alone—look for **(1) Succession vacuum**, **(2) Geographic translation shocks** (e.g., Buddhism meeting Daoist China -> Chan/Zen), or **(3) Media replication cost collapse**.",
        },
      },
    ],
  },
  {
    id: "rel-ch2-metaphysics",
    unitId: "rel2-metaphysics",
    chapterNum: 2,
    code: "Chapter 2 · Dialectical Metaphysics",
    title: "Aquinas vs. Nāgārjuna: First Cause, Time & Tetralemma Logic",
    subtitle: "Comparing Transcendent Grounds, Cyclic Time, Non-Duality & Humean Empiricism",
    accent: "#818cf8",
    readMinutes: 7,
    hook: "Put Thomas Aquinas and the Buddhist logician Nāgārjuna in the same seminar room arguing whether reality needs an Uncaused Ground—both offer razor-sharp deductions from opposing axioms.",
    keyTakeaway:
      "Classical theological debates hinge on clean structural pivots: hierarchical sustaining Ground (Aquinas/Maimonides) vs. mutual causal dependence without fixed essence (Nāgārjuna) vs. immanent non-dual consciousness (Śaṅkara) vs. skeptical naturalism (Hume).",
    featuredDemoId: "religion-framework",
    featuredDemoLabel: "Run Dialectical Arena",
    labId: "rlab-2-metaphysics",
    labTitle: "Lab 2: Axiomatic Arena",
    sections: [
      {
        id: "rel-2-clash",
        heading: "1. Aquinas's Sustaining Chain vs. Nāgārjuna's Web",
        body: "Popular debates caricature Aquinas as asking *'Who pushed the first domino 14 billion years ago?'* In fact, Aquinas explicitly granted an infinite past could exist—his **hierarchical causal series** asks what sustains borrowed, contingent existence *right now* (like a chandelier hanging via a chain requiring a ceiling anchor, regardless of chain length).\n\nCounter-move from **Nāgārjuna** (*Mūlamadhyamakakārikā*, c. 200 CE): suppose any entity held wholly independent, self-sufficient essence (*svabhāva*). If it truly needed nothing outside itself, it would be immutable, unreacting, and incapable of causing anything new! Therefore real causation proves things exist **only** through mutual relational dependence (*pratītyasamutpāda*)—needing zero sovereign ceiling anchor.",
        callout: {
          kind: "myth",
          title: "Emptiness != Void Nothingness",
          body: "In Madhyamaka Buddhism, *Śūnyatā* ('emptiness') does NOT mean 'nothing exists.' It means **zero isolated self-essence**—the exact relational openness allowing change, dialogue, and physics to run.",
        },
        links: [
          {
            label: "Debate First Cause in Dilemma Arena",
            description: "Overlay Christianity, Buddhism & Stoicism on 6-axis topology",
            kind: "sandbox",
            action: { tab: "framework-lab", dilemmaId: "first_cause", traditions: ["christianity", "buddhism", "stoicism"] },
          },
        ],
      },
      {
        id: "rel-2-tetralemma",
        heading: "2. Linear Horizons, Cyclic Yugas & Catuṣkoṭi Logic",
        body: "Notice how time topology alters existential urgency:\n\n- **Abrahamic Linear Arc:** Creation $\\to$ Covenant History $\\to$ Final Judgment. Every finite life carries unrepeatable cosmic stakes.\n- **Dharmic Cyclic Spiral:** Cosmic *Kalpas* expand and dissolve eternally. Time isn't running out; liberation (*Moksha* / *Nirvana*) steps perpendicular out of the wheel.\n- **Four-Cornered Filter (*Catuṣkoṭi*):** Classical Indian logic stress-tests metaphysical claims against four exhaustive bins: $P$, $\\neg P$, $P \\land \\neg P$, and $\\neg(P \\lor \\neg P)$.\n\nMeanwhile, **David Hume** challenges all cosmic projections at the root: observing ordered parts inside the universe never justifies inferring a single cosmic Designer for the whole (**Fallacy of Composition**).",
        callout: {
          kind: "analogy",
          title: "Cartesian Graph vs. Polar Wheel",
          body: "Linear history draws moral stakes along an open timeline ($t_0 \\to t_{\\text{end}}$); Dharmic models draw consciousness along repeating polar cycles where awakening shifts the *radial altitude*, not the clock angle.",
        },
      },
    ],
  },
  {
    id: "rel-ch3-canon",
    unitId: "rel3-canon",
    chapterNum: 3,
    code: "Chapter 3 · Canon Engineering",
    title: "Vedic Oral Checksums, Isnad Graphs & Two-Books Error Handling",
    subtitle: "How Pre-Digital Cultures Beat Scribal Bit-Rot & Integrated Empirical Science",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "How did Brahmin reciters transmit the 10,600 verses of the Rigveda orally across 3,000 years with fewer letter discrepancies than many medieval parchment manuscripts?",
    keyTakeaway:
      "Religious traditions engineered remarkably rigorous information-preservation protocols: 11-way Vedic permutation checksums, Islamic Isnad provenance DAGs, Masoretic parity counts, and Averroes/Maimonides' Two-Books allegorical update rules.",
    labId: "rlab-3-canon",
    labTitle: "Lab 3: Hermeneutic Protocol",
    sections: [
      {
        id: "rel-3-checksums",
        heading: "1. Phonetic Error-Correction Codes Before Parchment",
        body: "Writing was once viewed skeptically in South Asia—ink fades and sleepy scribes skip lines. Instead, Vedic schools encoded the Sanskrit hymns inside **11 interlocking recitation permutations (*Pathas*)**:\n\n- **Samhita:** Continuous natural chanting.\n- **Krama & Jata:** Interleaving words forward-backward ($A\\text{–}B, B\\text{–}A, A\\text{–}B$).\n- **Ghana-patha:** Complex sliding windows ($A\\text{–}B, B\\text{–}A, A\\text{–}B\\text{–}C, C\\text{–}B\\text{–}A, A\\text{–}B\\text{–}C$).\n\nBecause pitch accent, length, and neighboring consonants lock together in multiple directions, mutating even one syllable breaks the permutation parity instantly. Jewish Masoretic scholars built an ink-and-scroll equivalent: logging **exact middle letters, rare-word counts, and line sums** around margins so copyists flagged single-character bit-rot immediately.",
        callout: {
          kind: "rule",
          title: "Isnad = Cryptographic Provenance Chain",
          body: "In early Islam, scholars did not merely archive a Hadith statement (*Matn*)—they attached its complete narrator graph (*Isnad*: 'A heard from B who heard from C') plus biographical reliability audits (*Ilm al-Rijal*) to reject weak links systematically.",
        },
      },
      {
        id: "rel-3-twobooks",
        heading: "2. Hermeneutic Elasticity: Reason vs. Literal Text",
        body: "Every text written in ancient idioms eventually collides with astronomy, geology, or historical stemmatics. What prevents the system from shattering?\n\nBoth **Moses Maimonides** (*Guide for the Perplexed*) and **Ibn Rushd / Averroes** (*Decisive Treatise*) codified an identical legal rule: **demonstratively proven empirical truth cannot contradict true revelation.** Therefore, whenever physics or biology refutes a literal verse, reading it literally becomes the theological error—triggering mandatory allegorical interpretation (*Ta'wil* / *Sod*). In contrast, hyper-literalist branches (*Sola Scriptura* fundamentalism) trade hermeneutic elasticity away for crisp populist certainty—leaving zero cushion when empirical data updates.",
        links: [
          {
            label: "Run 'Science vs Literal Text' in Arena",
            description: "Compare Two-Books doctrines across Judaism, Islam & Stoicism",
            kind: "sandbox",
            action: { tab: "framework-lab", dilemmaId: "reason_vs_revelation", traditions: ["judaism", "islam", "stoicism"] },
          },
        ],
      },
    ],
  },
  {
    id: "rel-ch4-ethics",
    unitId: "rel4-ethics",
    chapterNum: 4,
    code: "Chapter 4 · Moral Engines",
    title: "Deontological Overrides, Theodicy & Economic Stabilization",
    subtitle: "Why Pikuach Nefesh, Darura & Confucian Quan Converge Under Life-or-Death Edge Cases",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Suppose obeying a sacred dietary or Sabbath rule would let an innocent bystander die—nearly every durable tradition quietly ships an emergency override compiler flag.",
    keyTakeaway:
      "Inspecting concrete edge-case dilemmas reveals structural convergence beneath contrasting metaphors: survival overrides (*Pikuach Nefesh*, *Darura*, *Quan*, *Upāya*), competing theodicies, and wealth anti-concentration locks (*Shemittah*, *Zakāt*, *Langar*).",
    labId: "rlab-4-ethics",
    labTitle: "Lab 4: Moral Edge Cases",
    sections: [
      {
        id: "rel-4-overrides",
        heading: "1. Emergency Exception Handlers in Sacred Law",
        body: "Caricatures treat religious law as brittle stone tablets. In mature legal traditions, rules operate like **priority-ranked interrupt handlers**:\n\n- **Judaism (*Pikuach Nefesh*):** Saving a human life doesn't merely excuse violating Sabbath or kosher rules—breaking the ritual becomes **halakhically mandatory** (*'you shall live by them, not die by them'*).\n- **Islam (*Al-Darurat Tubih al-Mahzurat*):** Necessity overrides formal prohibitions (Qur'an 2:173), ranking Preservation of Life above ritual purity.\n- **Confucianism (*Quan*):** Mencius explicitly compares clinging to formal etiquette instead of grabbing a drowning relative's hand to 'acting like a wolf.'\n- **Mahayana Buddhism (*Upāya*):** Compassionate intention (*Karuṇā*) outranks literal Vinaya rules under acute harm.",
        links: [
          {
            label: "Compare 'Truth vs. Life' Side-by-Side",
            description: "Inspect axiom -> reasoning -> verdict across 3 traditions",
            kind: "sandbox",
            action: { tab: "framework-lab", dilemmaId: "truth_vs_life", traditions: ["judaism", "islam", "stoicism"] },
          },
        ],
      },
      {
        id: "rel-4-theodicy-econ",
        heading: "2. Theodicy Engineering & Anti-Usury Solidarity Locks",
        body: "How do moral systems survive innocent tragedy and widening inequality?\n\nOn suffering, **Abrahamic** thinkers wrestle with Free Will, divine protest (Job), and co-suffering (the Cross), whereas **Buddhism** bypasses cosmic courtroom defense altogether via the **Two Arrows model**: biological pain ($1^{\\text{st}}$ arrow) is inevitable; reactive craving and narrative panic ($2^{\\text{nd}}$ arrow) is structural software we can debug.\n\nOn economics, unchecked compounding interest strips struggling households while inflating oligarchies. Notice the parallel macroeconomic defenses: Mosaic 7-year debt resets (*Shemittah*), Islamic *Ribā* prohibition paired with a 2.5% annual *Zakāt* wealth circulation tax, and Guru Nanak's **Vand Chakko + free daily Langar kitchens** mixing kings and laborers on one floor.",
      },
    ],
  },
  {
    id: "rel-ch5-gametheory",
    unitId: "rel5-gametheory",
    chapterNum: 5,
    code: "Chapter 5 · Evolutionary Systems",
    title: "Costly Signaling, Free-Rider Defense & Ibn Khaldūn Cycles",
    subtitle: "Why Tough Rituals Stabilize Trust Better Than Frictionless Convenience",
    accent: "#10b981",
    readMinutes: 6,
    hook: "In 19th-century American communes, why did demanding religious communities outlast comfortable secular communes roughly four-to-one?",
    keyTakeaway:
      "Strict dietary rules, garments, and shared hardships solve the Public Goods Free-Rider Problem via Credibility-Enhancing Displays ($E_{\\text{net}} = B_{\\text{coop}} - C_{\\text{signal}}$), turning community trust into an enforceable equilibrium.",
    featuredDemoId: "religion-mindtech",
    featuredDemoLabel: "Simulate Costly Rituals",
    labId: "rlab-5-gametheory",
    labTitle: "Lab 5: Free-Rider Sim",
    sections: [
      {
        id: "rel-5-creds",
        heading: "1. Cheap Talk Fails When Trust Stakes Climb",
        body: "Imagine a community offering mutual famine insurance, childcare, and interest-free credit without collateral. If membership costs *zero*, opportunistic free-riders join purely to harvest benefits and vanish during crises—driving honest members out in a classic tragedy of the commons.\n\nCognitive anthropologists **Joseph Henrich** and **Richard Sosis** proved why seemingly odd taboos flourish globally: **Credibility-Enhancing Displays (CREDs)**. Keeping strict kosher/halal kitchens, waking at dawn, abstaining during harvests, or wearing visible markers ($5$ Ks, yarmulke, saffron robes) imposes a real sunk cost $C_{\\text{signal}}$ that cheats hate paying. When net gain favors cooperators ($E_{\\text{net}} = B_{\\text{coop}} - C_{\\text{signal}} > 0$ only for true members), communal trust locks in—until austerity exceeds $\\sim 88\\%$ and triggers burnout.",
        callout: {
          kind: "rule",
          title: "Goldilocks Zone of Ritual Cost",
          body: "Too cheap $\\to$ free-rider collapse. Moderate/high observable cost + shared rhythm $\\to$ 4× survival edge. Extreme coercive austerity $\\to$ exhaustion & defection.",
        },
        links: [
          {
            label: "Break & Fix Free-Rider Defense Live",
            description: "Drop Ritual Cost to 15, then raise Coupling K & Cost to restore trust",
            kind: "sandbox",
            action: { tab: "mindtech-lab", mindtechPreset: { mode: "synchrony", coupling_k: 0.4, ritual_cost: 15, free_rider_temptation: 75 } },
          },
        ],
      },
      {
        id: "rel-5-asabiyyah",
        heading: "2. Ibn Khaldūn's Asabiyyah Curve & Institutional Locks",
        body: "Writing in 1377 (*Muqaddimah*), historian **Ibn Khaldūn** modeled what happens *after* a high-trust movement wins wealth and cities. Shared desert/frontier hardship forges fierce **Asabiyyah** (group solidarity). Over 3–4 urban generations, rulers tax citizens passively, hire mercenaries, and replace mutual sacrifice with luxury—softening cohesion right before the next austere periphery movement sweeps them aside.",
      },
    ],
  },
  {
    id: "rel-ch6-mindtech",
    unitId: "rel6-mindtech",
    chapterNum: 6,
    code: "Chapter 6 · Contemplative Tech",
    title: "Kuramoto Ritual Synchrony, 0.1 Hz Resonance & DMN Quieting",
    subtitle: "Reverse-Engineering Collective Chant & Meditation With Neuroscience and Oscillator Math",
    accent: "#14b8a6",
    readMinutes: 6,
    hook: "From Catholic Rosary recitations to Sufi Dhikr and Yoga Pranayama, independent traditions converged on ~6 breaths per minute—the exact resonant peak of the human cardiac-vagal baroreflex.",
    keyTakeaway:
      "Contemplative rituals are disciplined cognitive technologies: rhythmic group chanting drives Kuramoto phase-locking ($R = \\left|\\frac{1}{N}\\sum e^{i\\theta_j}\\right|$), ~0.1 Hz pacing entrains vagal calm, and focused/non-dual attention quiets predictive Default Mode ego-chatter.",
    labId: "rlab-6-mindtech",
    labTitle: "Lab 6: Mind-Tech Lab",
    sections: [
      {
        id: "rel-6-kuramoto",
        heading: "1. Coupled Oscillators: From Chanting to Prosocial Bonding",
        body: "Watch twenty strangers sing, sway, or recite *Dhikr* or choral liturgy together. Their internal rhythms act like **Kuramoto coupled oscillators**:\n\n$$R = \\left|\\frac{1}{N} \\sum_{j=1}^{N} e^{i\\theta_j}\\right|$$\n\nBelow a critical mutual coupling strength $K_c$, individuals drift out of phase ($R \\approx 0.15$). Once shared pulse/voice coupling crosses $K_c$, phase-locking snaps smoothly toward $R > 0.85$. Neurobiologically, synchronous muscular effort triggers coordinated endorphin release and **self-other boundary softening**, translating physical rhythm directly into group solidarity.",
        links: [
          {
            label: "Tune Kuramoto Coupling K & 0.1 Hz Breath",
            description: "Watch 24 phase oscillators lock live + test 5 contemplative brain presets",
            kind: "sandbox",
            action: { tab: "mindtech-lab", mindtechPreset: { mode: "mindtech", practice_preset: "dhikr", breath_bpm: 6.0, attention_anchor: 78 } },
          },
        ],
      },
      {
        id: "rel-6-dmn",
        heading: "2. DMN Quieting & Predictive Prior Relaxation",
        body: "Meanwhile, solitary contemplative manuals target specific neural bottlenecks:\n\n- **0.1 Hz Respiration (~6 bpm):** Aligns heart-rate oscillations directly with blood-pressure Mayer waves, boosting parasympathetic vagal tone.\n- **Śamatha (Focused Anchor):** Locking onto breath sensations starves the **Default Mode Network (DMN)**—the brain's autobiographical worry generator.\n- **Vipassanā & Non-Dual (Zen / Advaita):** Rather than suppressing thoughts forcefully, open monitoring lowers the precision weight on rigid top-down *'I am a threatened solid ego'* priors—producing both emotional resilience and awe.\n\nCompare that with **Rabbinic Havruta**: paired argumentative study intentionally maintains *high* cognitive engagement to keep intellectual rigor sharp without ego attachment.",
        callout: {
          kind: "analogy",
          title: "Closing Background Tabs vs. Defragging Beliefs",
          body: "Śamatha closes noisy mental browser tabs so RAM stabilizes; Non-Dual / Vipassanā pauses the narrator process itself so raw sensory clarity shines without stale fear priors.",
        },
      },
    ],
  },
  {
    id: "rel-ch7-philosophy",
    unitId: "rel7-philosophy",
    chapterNum: 7,
    code: "Chapter 7 · Philosophy & Modern Engines",
    title: "Philosophy of Religion, Open Canons (Joseph Smith) & Secular Ethics",
    subtitle: "Modal Proofs, Evidential Evil, Restorationist Theology & EA / Stoic Moral Calculi",
    accent: "#60a5fa",
    readMinutes: 7,
    hook: "How do formal Philosophy of Religion proofs, Joseph Smith's open-canon American Restorationism, and Peter Singer's 10% secular altruism stress-test ancient axioms in the modern era?",
    keyTakeaway:
      "Comparative religion flows straight into analytic Philosophy: modal/evidential arguments test theism probabilistically, Latter-day Saint Restorationism illustrates open prophetic canons & strict-church CREDs live, and Stoicism, Humanism & EA rebuild ethical architecture without supernatural premises.",
    featuredDemoId: "religion-framework",
    featuredDemoLabel: "Test All 16 Worldviews",
    labId: "rlab-7-philosophy",
    labTitle: "Lab 7: Philosophy & Open Canons",
    sections: [
      {
        id: "rel-7-phil-religion",
        heading: "1. Six Formal Arenas of Philosophy of Religion",
        body: "Analytic Philosophy of Religion translates theological intuition into formal logic and Bayesian probability:\n\n- **Cosmological & Fine-Tuning:** Aquinas's hierarchical Contingency vs. Hume's Fallacy of Composition, plus cosmic constant odds $\\Lambda$ under Design vs. Multiverse selection.\n- **S5 Modal Ontological Proof:** Anselm & Alvin Plantinga show $\\diamond\\square G \\implies \\square G$, while Graham Oppy constructs symmetric parodies proving maximal naturalistic voids with identical syntax.\n- **Evidential Evil & Divine Hiddenness:** J.L. Mackie's Logical Evil softened after Free-Will defenses, yet William Rowe's pre-human fawn suffering and J.L. Schellenberg's earnest non-believers sharply challenge an all-loving omnipotent planner.\n- **Wagers vs. Clifford:** Pascal's infinite-utility gamble vs. W.K. Clifford's evidential ethics and Many-Gods payoff matrices.",
        links: [
          {
            label: "Open 6 Philosophy of Religion Arenas",
            description: "Log your personal credence sliders and debate thinkers with the AI Tutor",
            kind: "sandbox",
            action: { tab: "atlas", atlasSection: "philosophy" },
          },
        ],
      },
      {
        id: "rel-7-lds-open-canon",
        heading: "2. Open Canon, Finitism & Strict-Church Solidarity (Joseph Smith & LDS)",
        body: "Most world religions seal their scriptures centuries after founding. **Joseph Smith (1805–1844)** launched an arresting counter-experiment in American religious history: **reopening the canon** via the *Book of Mormon*, *Doctrine & Covenants*, and ongoing living prophecy.\n\n- **Theological Innovation (Embodied Finitism):** In his 1844 *King Follett Discourse*, Smith rejected *creatio ex nihilo* and immaterial Nicene substance—teaching that primal matter and conscious 'intelligences' are uncreated and eternal, and that God operates within unbreakable natural/agency laws.\n- **Succession & Sociological CREDs:** Following Smith's 1844 assassination, Quorum leadership under Brigham Young split from lineal succession (Community of Christ). Economists like **Laurence Iannaccone** cite LDS 10% tithing, abstinence norms (Word of Wisdom), and unpaid lay bishops/storehouses as a textbook case of *Strict Churches Are Strong*.",
        callout: {
          kind: "rule",
          title: "Real-Time Comparative Laboratory",
          body: "Comparing LDS finitist theodicy alongside Zoroastrian dualism shows how relaxing classical 'creation out of nothing' dissolves traditional omnipotence contradictions—while inviting historical-critical scrutiny.",
        },
        links: [
          {
            label: "Inspect Joseph Smith on Lineage & Dilemma Matrix",
            description: "Overlay Latter-day Saints alongside Catholicism & Effective Altruism",
            kind: "sandbox",
            action: { tab: "framework-lab", dilemmaId: "wealth_and_interest", traditions: ["latter_day_saints", "christianity", "effective_altruism"] },
          },
        ],
      },
      {
        id: "rel-7-secular-engines",
        heading: "3. Secular Moral Engines: Stoicism, Humanism & Effective Altruism",
        body: "Dropping supernatural revelation leaves three distinct naturalistic worldviews inside our 16-worldview matrix:\n\n- **Stoicism:** Trains inner rational judgment (*prohairesis*) and emotional resilience toward indifferent external fortune.\n- **Secular Humanism:** Grounds civil rights, egalitarian justice (*Rawls's Veil of Ignorance*), and scientific empiricism without cosmic teleology.\n- **Effective Altruism (EA):** Reconstructs high-urgency ethical commitment inside utilitarian calculus—combining Parfit's Reductionist loosened ego borders, Peter Singer's impartial rescue rule, and a 10% Giving What We Can income pledge.",
      },
    ],
  },
];
