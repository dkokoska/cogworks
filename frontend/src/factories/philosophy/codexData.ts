import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { PhilosophyLabAction } from "../../core/types";

export const PHILOSOPHY_CODEX_CHAPTERS: CodexChapter<PhilosophyLabAction>[] = [
  {
    id: "phil-ch1-epistemology",
    unitId: "phil1-epistemology",
    chapterNum: 1,
    code: "Chapter 1 · Epistemology",
    title: "Skepticism, Gettier Counterexamples & Global Pramāṇas",
    subtitle: "Descartes' Doubt, the Münchhausen Trilemma, Quine's Web & Indian Nyāya Means of Knowledge",
    accent: "#c084fc",
    readMinutes: 7,
    hook: "You glance at a wall clock reading 3:14 PM right as it truly is 3:14 PM—except the clock broke 12 hours ago. Do you actually *know* the time?",
    keyTakeaway:
      "Gettier broke Justified True Belief by exposing epistemic luck. Instead of brittle foundational axioms alone, Quinean Holism (Neurath's Boat) and Indian Nyāya Pramāṇas stress-test beliefs against coherent experience and reliable causal channels.",
    featuredDemoId: "phil-epistemology",
    featuredDemoLabel: "Shock the Web of Belief",
    labId: "plab-2-epistemology",
    labTitle: "Lab 2: Web of Belief & Trilemma",
    sections: [
      {
        id: "phil-1-gettier",
        heading: "1. Why 'Justified True Belief' Breaks + the Münchhausen Trilemma",
        body: "For 2,400 years after Plato's *Theaetetus*, epistemology modeled knowledge as **Justified True Belief (JTB)**. In 1963, Edmund Gettier shattered JTB with 3-page counterexamples: epistemic luck lets you hold a justified belief that is true purely by accident.\n\nMeanwhile, pushing *any* reason further runs headfirst into the **Münchhausen (Agrippa's) Trilemma**:\n1. **Foundationalism (Dogmatic Halt):** Stop at basic axioms or sense-data (*Cogito*, self-evident axioms)—leaving those bedrocks vulnerable.\n2. **Coherentism (Circularity):** Beliefs justify one another inside an interlocking web.\n3. **Infinitism (Regress):** Every reason demands an endless chain of further reasons.",
        callout: {
          kind: "analogy",
          title: "Neurath's Boat at Sea",
          body: "Otto Neurath compared human knowledge to sailors rebuilding a wooden ship on the open ocean: we can never dry-dock the whole vessel down to pure Cartesian bedrock—we stand on one plank while repairing the next.",
        },
        links: [
          {
            label: "Shock Sense Data in Belief-Web Lab",
            description: "Compare how Foundationalism vs Quinean Coherentism absorb skeptical shocks",
            kind: "sandbox",
            action: { tab: "epistemology-lab", epiMode: "trilemma_web", architecture: "coherentism", shockNodeId: "sense_data" },
          },
        ],
      },
      {
        id: "phil-1-pramana",
        heading: "2. Nyāya Pramāṇas & Zhuangzi's Perspective Shift",
        body: "Sixteen centuries before Peirce and Quine, India's **Nyāya** school formalized **4 Pramāṇas** (reliable means of acquisition): perception (*pratyakṣa*), inference (*anumāṇa*), comparison (*upamāna*), and trustworthy testimony (*śabda*). Instead of paralyzing Cartesian doubt, Nyāya validates methods by *pravṛtti-sāmarthya*—whether acting on them reliably succeeds.\n\nDaoist sage **Zhuangzi** adds epistemic humility from the opposite direction: waking life might feel just as indisputable to a dreamer as a butterfly's wings, so wisdom holds categories lightly without freezing one vantage point.",
      },
    ],
  },
  {
    id: "phil-ch2-metaphysics",
    unitId: "phil2-metaphysics",
    chapterNum: 2,
    code: "Chapter 2 · Metaphysics & Identity",
    title: "The Ship of Theseus, Personal Identity & Nāgārjuna's Emptiness",
    subtitle: "Substances vs. Parfit's Relation R, Bundle Theory & Buddhist Pratītyasamutpāda",
    accent: "#818cf8",
    readMinutes: 7,
    hook: "If a Mars Teletransporter scans your connectome, atomizes you on Earth, and rebuilds 'you' cleanly on Mars—did you commute to Mars or die?",
    keyTakeaway:
      "Both Derek Parfit and ancient Buddhist philosophy (Nāgasena's Chariot & Nāgārjuna's Madhyamaka) dissolve an all-or-nothing ego-substance: what matters for survival is overlapping psychological continuity (Relation R) grounded in interdependence.",
    featuredDemoId: "phil-intuition",
    featuredDemoLabel: "Test Identity Puzzles",
    labId: "plab-3-metaphysics",
    labTitle: "Lab 3: Mind & Identity Matrix",
    sections: [
      {
        id: "phil-2-branching",
        heading: "1. Branching Teletransportation Refutes Strict Numerical Identity",
        body: "Suppose every rotting plank on the **Ship of Theseus** is swapped until zero original timber remains—and a collector rebuilds a second ship out of the discarded planks. Which is Theseus's ship? Even worse: suppose the **Mars Teletransporter** fails to vaporize your Earth body, leaving both Earth-You and Mars-You alive.\n\nNumerical identity is **one-to-one** and transitive; one person cannot literally be two distinct observers. Derek Parfit argues this proves we never possessed an indivisible Cartesian 'ego' in the first place. All that exists is **Relation R**: gradual overlapping chains of memory, personality, and intention.",
      },
      {
        id: "phil-2-sunyata",
        heading: "2. Hume's Bundle Self, Śūnyatā & Two Truths",
        body: "When David Hume peered inside his mind looking for a fixed 'I', he found only a swift *bundle of perceptions*. Fifteen centuries earlier, **Nāgārjuna** formalized this across all physical and mental objects via **Emptiness (Śūnyatā)**:\n\n- **Conventional Truth (*saṃvṛti*):** Ships, chairs, and commitments work cleanly for everyday life.\n- **Ultimate Truth (*paramārtha*):** Nothing possesses isolated self-essence (*svabhāva*). If an acorn or mind had permanent isolated essence, it could never transform, learn, or cause anything else.",
      },
    ],
  },
  {
    id: "phil-ch3-ethics",
    unitId: "phil3-ethics",
    chapterNum: 3,
    code: "Chapter 3 · Normative Ethics",
    title: "Utility vs. Kantian Dignity vs. Virtue, Confucian Ren & Mohism",
    subtitle: "Trolley vs. Transplant, the Experience Machine & Rawlsian Reflective Equilibrium",
    accent: "#10b981",
    readMinutes: 7,
    hook: "Most people eagerly pull a lever to sacrifice 1 worker to save 5 on train tracks—yet recoil in horror if a surgeon harvests 1 healthy visitor to save 5 patients. Why?",
    keyTakeaway:
      "Every clean ethical rule bites a bullet somewhere: Utilitarianism struggles with rights violations, Kant struggles with rigid truth rules, and Virtue/Confucian ethics roots judgment in cultivated character—so Rawlsian Reflective Equilibrium balances principles against intuitions.",
    featuredDemoId: "phil-intuition",
    featuredDemoLabel: "Audit Your Moral Coherence",
    labId: "plab-1-equilibrium",
    labTitle: "Lab 1: Intuition & Equilibrium",
    sections: [
      {
        id: "phil-3-clash",
        heading: "1. Four Global Engines of Right Action",
        body: "Compare how four enduring frameworks evaluate the exact same crisis:\n\n- **Consequentialism (Mill, Singer) & Mohism (Mozi):** Mozi argued ~400 BCE for **Jiān Ài** (impartial universal care) judged by public welfare results, anticipating Bentham's hedonic calculus.\n- **Kantian Deontology:** Persons possess dignity rather than a price. Under Kant's **Humanity Formula**, you may never use an unconsenting person *merely as a causal means* (stopping the Harvest Surgeon even at net -4 lives).\n- **Aristotelian Virtue & Confucian *Ren* (仁):** Ethics cannot reduce to spreadsheets; it flows from cultivated *phronēsis* (practical wisdom) and graded relational care (*Ren* / *Shu* reciprocity).",
        links: [
          {
            label: "Run the Intuition Contradiction Detector",
            description: "Pick responses across 8 puzzles and watch Reflective Equilibrium flag hidden splits",
            kind: "sandbox",
            action: { tab: "intuition-lab", preset: "mixed" },
          },
        ],
      },
      {
        id: "phil-3-experience",
        heading: "2. Nozick's Experience Machine & Non-Hedonic Value",
        body: "If subjective pleasure were the sole currency of value, plugging permanently into **Nozick's Experience Machine** would be mandatory. Yet most humans hesitate: we want to *actually do* worthwhile things, be real friends, and stay anchored to truth—pushing ethics toward pluralism or Sen's Capabilities.",
      },
    ],
  },
  {
    id: "phil-ch4-political",
    unitId: "phil4-political",
    chapterNum: 4,
    code: "Chapter 4 · Political Philosophy",
    title: "Rawls' Veil of Ignorance, Nozick Entitlement, Sen & Ubuntu",
    subtitle: "Contractarianism, Difference Principle vs. Self-Ownership & Capabilities Justice",
    accent: "#f59e0b",
    readMinutes: 7,
    hook: "Before you know whether you will be born a gifted billionaire heir or chronically ill in a neglected district, what tax and property rules would you vote for?",
    keyTakeaway:
      "Behind the Veil of Ignorance, high risk aversion favors Rawls' Difference Principle (lifting the Q1 floor), while Nozick challenges patterned redistribution from self-ownership—and Amartya Sen + Ubuntu shift focus to real human capabilities.",
    featuredDemoId: "phil-veil-mind",
    featuredDemoLabel: "Simulate Rawls' Veil",
    labId: "plab-6-political-justice",
    labTitle: "Lab 6: Veil of Ignorance Lab",
    sections: [
      {
        id: "phil-4-veil",
        heading: "1. John Rawls vs. Harsanyi vs. Robert Nozick",
        body: "In *A Theory of Justice* (1971), **John Rawls** asked rational agents to design constitutional rules behind a **Veil of Ignorance** concealing their class, DNA, and luck:\n\n1. **Maximin (Rawls):** Maximize the floor of the least-advantaged quintile (Q1).\n2. **Equiprobability Expected Utility (Harsanyi):** Maximize average utility assuming a 1-in-N chance of living every life.\n3. **Entitlement Theory (Nozick):** Rejects forced pattern redistribution whenever holdings came from voluntary exchanges—asking via Wilt Chamberlain why peaceful consent shouldn't produce inequality.",
        links: [
          {
            label: "Tune Inequality & Risk Behind the Veil",
            description: "Compare Q1–Q5 quintiles, Gini & expected utility across Rawls, Harsanyi & Nozick",
            kind: "sandbox",
            action: { tab: "contract-mind-lab", cmMode: "veil" },
          },
        ],
      },
      {
        id: "phil-4-global",
        heading: "2. Amartya Sen's Nyāya & Southern African Ubuntu",
        body: "**Amartya Sen** distinguishes idealized institutional blueprints (*Nīti*) from realized lived freedom (**Nyāya** / *Capabilities Approach*): two citizens earning identical income differ wildly if one lacks clean water or mobility.\n\nMeanwhile, **Ubuntu** (*'Umuntu ngumuntu ngabantu'*) challenges atomic social contracts altogether: individual dignity and freedom co-arise through reciprocal community solidarity.",
      },
    ],
  },
  {
    id: "phil-ch5-mind-ai",
    unitId: "phil5-mind-ai",
    chapterNum: 5,
    code: "Chapter 5 · Mind & AI",
    title: "Qualia, Mary's Room, Searle's Chinese Room & Machine Minds",
    subtitle: "The Hard Problem, Functionalism, Panpsychism & Frontier Autonomous Agents",
    accent: "#06b6d4",
    readMinutes: 7,
    hook: "A super-neuroscientist raised in monochrome knows every equation of red cones and V4 cortex—yet when she finally sees a ripe red tomato, does she learn a brand-new fact?",
    keyTakeaway:
      "Cognitive science explains attention, speech, and tool-use ('Easy Problems'), yet subjective phenomenal feel ('Hard Problem' qualia) keeps Physicalism, Functionalism, Panpsychism, and Illusionism locked in debate—directly shaping how we evaluate Frontier AI.",
    featuredDemoId: "phil-veil-mind",
    featuredDemoLabel: "Score AI Agency & Qualia",
    labId: "plab-5-mind-ai",
    labTitle: "Lab 5: Mind, AI & Qualia",
    sections: [
      {
        id: "phil-5-hard-problem",
        heading: "1. Easy Problems vs. Chalmers' Hard Problem",
        body: "Even if a complete connectome tracks every neurotransmitter across cortical columns, **David Chalmers** asks why any physical computation feels like *something* from the inside (**qualia**). Frank Jackson's **Mary's Room** sharpens this:\n\n- **Non-Physicalists / Dual-Aspect:** Mary gains genuine new knowledge of phenomenal redness.\n- **Ability / Phenomenal Concept Replies:** Mary only acquires a practical skill or accesses the exact same physical state through an inside indexical pointer.",
      },
      {
        id: "phil-5-ai",
        heading: "2. Chinese Room, Multiple Realizability & Frontier AI",
        body: "John Searle's **Chinese Room** claims formal syntax can never generate semantic understanding on its own. Functionalists hit back with the **Systems Reply**: single neurons don't understand English either—the whole causal organization + embodied world grounding does.\n\nWhen scoring modern autonomous AI agents, keeping **functional agency** separate from **phenomenal sentience** protects us from both gullible anthropomorphism and carbon chauvinism.",
      },
    ],
  },
  {
    id: "phil-ch6-science-freewill",
    unitId: "phil6-freewill-science",
    chapterNum: 6,
    code: "Chapter 6 · Free Will & Science",
    title: "Compatibilism, Frankfurt Cases & Popper vs. Kuhn Paradigms",
    subtitle: "Reasons-Responsive Agency Inside Determinism & Duhem–Quine Theory Shifts",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "When Uranus wobbled off Newton's orbit predictions in 1820, astronomers didn't discard gravity—they posited an invisible planet (Neptune). When is saving a theory good science vs. pseudoscience?",
    keyTakeaway:
      "Real science operates between Karl Popper's bold falsifiability and Thomas Kuhn's paradigm inertia, protecting core laws behind auxiliary assumptions until anomalies break the dam. Similarly, Compatibilism anchors human agency inside deterministic physics via endorsed values.",
    featuredDemoId: "phil-epistemology",
    featuredDemoLabel: "Run Popper vs Kuhn Lab",
    labId: "plab-7-science-freewill",
    labTitle: "Lab 7: Paradigms & Free Will",
    sections: [
      {
        id: "phil-6-science",
        heading: "1. Falsification, Duhem–Quine Holism & Kuhn's Crisis Threshold",
        body: "Karl Popper drew the clean line: astrology bends every forecast to fit, whereas Einstein risked General Relativity on 1919 eclipse starlight bending. Yet **Duhem–Quine Holism** proved experiments never test an isolated equation—only *Core Theory + Instruments + Auxiliary Hypotheses*.\n\n**Imre Lakatos** and **Thomas Kuhn** showed normal science absorbs anomalies inside a protective belt until cumulative crisis flips the entire paradigm (Ptolemy → Copernicus, Phlogiston → Lavoisier).",
        links: [
          {
            label: "Plot 20-Epoch Crisis & Bayesian Shifts",
            description: "Watch Popper trigger immediately while Kuhn waits for critical anomaly inertia",
            kind: "sandbox",
            action: { tab: "epistemology-lab", epiMode: "science_shift" },
          },
        ],
      },
      {
        id: "phil-6-freewill",
        heading: "2. Compatibilism vs. Hard Incompatibilism",
        body: "Does a deterministic universe (or quantum coin flip) erase moral responsibility? **Hard Determinists** (Spinoza, Sapolsky) say ultimate cosmic credit collapses—replacing retribution with reform and quarantine. **Compatibilists** (Hume, Stoics, Dennett, Frankfurt) counter that freedom means acting smoothly on your reflectively endorsed desires without coercion.",
      },
    ],
  },
  {
    id: "phil-ch7-east-west",
    unitId: "phil7-east-west",
    chapterNum: 7,
    code: "Chapter 7 · East–West Existentialism",
    title: "Daoist Wuwei, Kyoto 'Pure Experience' & Existential Meaning",
    subtitle: "Zhuangzi, Advaita, Nishida Kitarō, Nietzsche, Beauvoir & Situated Freedom",
    accent: "#ec4899",
    readMinutes: 7,
    hook: "Once ancient dogmas fade, how do free agents avoid nihilism without clinging to rigid dogma—from Parisian cafés to Kyoto Zen monasteries?",
    keyTakeaway:
      "Both Simone de Beauvoir's Ethics of Ambiguity and Japanese Kyoto School / Daoist thought reject atomistic egoism: freedom flourishes in open-eyed engagement with fluid context (Wuwei) and mutual liberation with others.",
    featuredDemoId: "phil-intuition",
    featuredDemoLabel: "Test Zhuangzi's Butterfly",
    labId: "plab-4-lineage",
    labTitle: "Lab 4: 2,600-Yr Global Map",
    sections: [
      {
        id: "phil-7-exist",
        heading: "1. Existence Precedes Essence & Avoiding 'Bad Faith'",
        body: "Kierkegaard, Nietzsche, Sartre, and **Simone de Beauvoir** inverted Aristotle: humans arrive without a built-in blueprint—our concrete choices *author* who we become. Fleeing that responsibility by hiding behind rigid social scripts (*'I had no choice, that's just my job'*) is **Bad Faith**. Beauvoir stressed this freedom is never solitary: dominating others contracts the open world needed for genuine reciprocity.",
      },
      {
        id: "phil-7-kyoto",
        heading: "2. Nishida Kitarō & Eastern Bridges to Modern Philosophy",
        body: "Founding Japan's **Kyoto School**, **Nishida Kitarō** (1911) fused Kantian epistemology and Husserlian phenomenology with Zen **Pure Experience** (*junsui keiken*) prior to subject-object splits—launching a century of global East–West philosophy alongside Garfield, Ganeri, Sen, and Nussbaum.",
      },
    ],
  },
];
