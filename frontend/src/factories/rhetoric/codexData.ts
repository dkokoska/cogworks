import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { RhetoricLabAction } from "../../core/types";

export const RHETORIC_CODEX_CHAPTERS: CodexChapter<RhetoricLabAction>[] = [
  {
    id: "rhet-ch-1",
    unitId: "rhet1-thesis",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Contestable Theses & The Argument Skeleton",
    subtitle: "Why Strong Writing Takes a Risk Instead of Announcing Topics",
    accent: "#ec4899",
    readMinutes: 5,
    hook: "Most essays stall in paragraph one because the opening reads like a textbook table of contents (*'This paper explores homework'*). How do we convert neutral summaries into magnetic arguments?",
    keyTakeaway:
      "A real thesis stakes a falsifiable **Claim** backed by **Evidence** and connected through an explicit logical **Warrant** explaining *why* that evidence proves your claim!",
    labId: "rhet-lab-1",
    labTitle: "Lab 1: Toulmin Skeleton",
    featuredDemoId: "rhetoric-blueprint",
    featuredDemoLabel: "Assemble Toulmin Argument Blueprint",
    sections: [
      {
        id: "rhet1-toulmin",
        heading: "1. Claim + Data + Warrant",
        body: "- **Litmus Test:** Could a sharp classmate disagree cleanly?\n- **Scope Guard:** Prefer precise conditions (`30 min targeted practice`) over brittle absolutes (`always forever`).",
        callout: {
          kind: "rule",
          title: "Never Drop Data Without a Warrant",
          body: "Statistics and quotes don't interpret themselves—always write the connecting 'therefore because...' bridge!",
        },
        links: [
          { label: "Build a Toulmin Argument Live", description: "Toggle Claim, Evidence, Warrant & Steelman blocks", kind: "sandbox", action: { tab: "argument-lab" } },
        ],
      },
    ],
  },
  {
    id: "rhet-ch-2",
    unitId: "rhet2-steelman",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Steelmanning, Concessions & Reader Ethos",
    subtitle: "Defeating Opponents' Strongest Case Rather Than Strawmen",
    accent: "#8b5cf6",
    readMinutes: 6,
    hook: "Why does conceding your skeptic's best valid point right inside paragraph 2 make your own conclusion dramatically MORE persuasive?",
    keyTakeaway:
      "**Strawmanning** insults fake weak arguments and convinces only people who already agreed. **Steelmanning** addresses the smartest counter-case honestly—winning trust across skeptics cleanly.",
    labId: "rhet-lab-2",
    labTitle: "Lab 2: Steelman Rebuttals",
    sections: [
      {
        id: "rhet2-ethos",
        heading: "1. Fair Concession -> Targeted Pivot",
        body: "- **Address real fears first:** State your opponent's worry clearly enough that they'd nod 'Yes, that's exactly my point.'\n- **Pivot cleanly:** Show why targeted tradeoffs or stronger evidence still leave your thesis standing.",
        callout: {
          kind: "analogy",
          title: "Trust Signals in Debate",
          body: "Admitting nuance signals intellectual honesty (`Ethos`), disarming defensive readers instantly.",
        },
        links: [
          { label: "Inspect Rhetoric Structure Atlas", description: "Review Toulmin & Reverse-Outline specs", kind: "atlas", action: { tab: "atlas", atlasSection: "structure" } },
        ],
      },
    ],
  },
  {
    id: "rhet-ch-3",
    unitId: "rhet3-evidence",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Concrete Evidence & Primary Source Precision",
    subtitle: "Replacing Generic Fog Words With Grounded Details",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "Compare *'Urban greenery offers multifaceted benefits'* against *'At 3 PM beside Bus Lane 4, unshaded asphalt hits 138°F while oak canopy cools air 47°'*. Why does the second stick forever?",
    keyTakeaway:
      "Specific proper nouns, measured quantities, and primary evidence defeat vague hand-waving—and distinguish genuine human observation cleanly from hollow LLM prose.",
    labId: "rhet-lab-3",
    labTitle: "Lab 3: Grounded Evidence",
    sections: [
      {
        id: "rhet3-sandwich",
        heading: "1. The 3-Part Quote Sandwich",
        body: "- **1. Lead-in context:** Who ran the experiment or wrote the primary source?\n- **2. Quote / Fact:** Keep quoted fragments tight!\n- **3. Warrant unpack:** Connect exact quoted language back to your claim.",
        callout: {
          kind: "myth",
          title: "Long Block Quotes Never Look Smarter",
          body: "Dropping 6 unanalyzed lines looks like padding; quoting 7 sharp words and dissecting them wins top rubric marks cleanly!",
        },
        links: [
          { label: "Practice Argument Assembly", description: "Compare 0 vs 2 grounded proofs cleanly", kind: "sandbox", action: { tab: "argument-lab" } },
        ],
      },
    ],
  },
  {
    id: "rhet-ch-4",
    unitId: "rhet4-clarity",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Active Verbs, Zinsser Cuts & Killing Zombie Nouns",
    subtitle: "Trimming 45% Bloat Without Losing One Drop of Meaning",
    accent: "#10b981",
    readMinutes: 5,
    hook: "*'It is important to note that a thorough examination was conducted by the board in order to utilize simpler procedures.'* How fast can you cut those 23 words down to 6?",
    keyTakeaway:
      "Put real actors in the subject (`The board`), unleash direct verbs (`examined`), unpack zombie `-tion` nouns, and strip hollow openers (`in order to`, `very`).",
    labId: "rhet-lab-4",
    labTitle: "Lab 4: Clarity Cuts",
    featuredDemoId: "rhetoric-cuts",
    featuredDemoLabel: "Cut Bloated Prose 50%",
    sections: [
      {
        id: "rhet4-trim",
        heading: "1. Three Instant Revision Passes",
        body: "- **Pass 1:** Delete throat-clearing (`It is important to note that`).\n- **Pass 2:** Revive zombie nominalizations (`made a decision` -> `decided`).\n- **Pass 3:** Name active agents clearly.",
        callout: {
          kind: "rule",
          title: "William Zinsser's Rule",
          body: "Clutter is the official language used by institutions to hide fearful or foggy thinking—strip sentences down to load-bearing beams!",
        },
        links: [
          { label: "Run Live Clarity Cut Passes", description: "Watch word bloat plunge interactively", kind: "sandbox", action: { tab: "clarity-lab" } },
        ],
      },
    ],
  },
  {
    id: "rhet-ch-5",
    unitId: "rhet5-rhythm",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Sentence Rhythm, Burstiness & Authentic Voice",
    subtitle: "Why Alternating 5-Word Strikes & Flowing Sentences Sounds Human",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Read six 19-word sentences back-to-back and your eyes glaze over cleanly. Drop one four-word surprise right after a 26-word buildup—and readers snap awake!",
    keyTakeaway:
      "**Burstiness** (contrasting sentence lengths) paired with **End-Focus Stress** (placing peak surprises right at the period) creates unforgettable human voice.",
    labId: "rhet-lab-5",
    labTitle: "Lab 5: Rhythm & Burstiness",
    sections: [
      {
        id: "rhet5-music",
        heading: "1. Defeating Flat Uniform Cadence",
        body: "- **AI Cadence Signature:** Uniform 16–22 word clauses + formal filler stacks (`delve`, `tapestry`).\n- **Human Voice Signature:** Uneven musical cadence + concrete details + punchy short turning sentences!",
        callout: {
          kind: "analogy",
          title: "Sentences Are Percussion & Melody",
          body: "Good writing reads like spoken music—read aloud cleanly, notice where your breath pauses, and break metronome monotony!",
        },
        links: [
          { label: "Plot Sentence Burstiness Live", description: "Compare Robotic vs Vibrant waveforms", kind: "sandbox", action: { tab: "rhythm-lab" } },
        ],
      },
    ],
  },
  {
    id: "rhet-ch-6",
    unitId: "rhet6-revision",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Two-Pass Drafting, Reverse Outlining & Editing",
    subtitle: "Creating Wildly First, Auditing Structure Cold Second",
    accent: "#3b82f6",
    readMinutes: 6,
    hook: "Why do smart students stare frozen at blinking white cursors for 45 minutes? Because they let their strict Copy-Editor critique Draft 1 before ideas exist!",
    keyTakeaway:
      "Keep **Drafting** (`Creator`) strictly separate from **Revision** (`Editor`): run a 3-minute **Reverse Outline** checking paragraph order before polishing individual sentences for Inkwell.",
    labId: "rhet-lab-6",
    labTitle: "Lab 6: Two-Pass Craft",
    sections: [
      {
        id: "rhet6-flow",
        heading: "1. Macro Architecture -> Micro Polish",
        body: "- **Old -> New Cohesion:** Start sentences on familiar threads and place fresh claims in End-Focus.\n- **Bridge to Wield:** Take finished essays into **Inkwell Writing Studio** for rubric + AI stylometric coaching!",
        callout: {
          kind: "rule",
          title: "Never Polish Condemned Rooms",
          body: "Fix essay flow and delete off-topic blocks BEFORE tuning commas or synonyms!",
        },
        links: [
          { label: "Review Rhetoric Craft Reference", description: "Check Zinsser + End-Focus rules", kind: "atlas", action: { tab: "atlas", atlasSection: "craft" } },
        ],
      },
    ],
  },
];
