import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { CogPsychLabAction } from "../../core/types";

export const COGPSYCH_CODEX_CHAPTERS: CodexChapter<CogPsychLabAction>[] = [
  {
    id: "psy-ch-1",
    unitId: "psy1-workingmem",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Working Memory Limits & Semantic Chunking",
    subtitle: "Why Brains Hold Only ~4 Slots—And How Patterns Pack 12 Digits Easily",
    accent: "#8b5cf6",
    readMinutes: 5,
    hook: "Try holding 12 random digits `1-7-7-6-1-4-9-2-1-9-6-9` silently for 20 seconds while answering one question. Now read `1776 · 1492 · 1969`. Why did difficulty vanish immediately?",
    keyTakeaway:
      "Cowan's working memory ceiling caps active awareness near **`~4 ± 1` chunks**. Grouping isolated pieces into familiar **long-term schemas** compresses huge complexity neatly inside 4 slots!",
    labId: "psy-lab-1",
    labTitle: "Lab 1: Memory Chunking",
    featuredDemoId: "cogpsych-chunking",
    featuredDemoLabel: "Test 4-Chunk Memory & Task Switches",
    sections: [
      {
        id: "psy1-slots",
        heading: "1. Managing Cognitive Load",
        body: "- **4 Slots Total:** Unfamiliar symbols eat 1 slot apiece.\n- **Schema Packing:** Naming patterns (`ARIO`, `Toulmin`, `Big-O`) turns 6 details into 1 fluent chunk!",
        callout: {
          kind: "analogy",
          title: "CPU Registers vs. Long-Term SSD",
          body: "Your brain's Working Memory acts like tiny ultra-fast L1 CPU registers (`~4 items`), while Long-Term Memory schemas compress multi-item bundles seamlessly!",
        },
        links: [
          { label: "Simulate Chunking & Switch Drag", description: "Compare raw vs grouped slots cleanly", kind: "sandbox", action: { tab: "chunking-lab" } },
        ],
      },
    ],
  },
  {
    id: "psy-ch-2",
    unitId: "psy2-retrieval",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Forgetting Curves, Active Recall & Why CogWorks Uses SM-2",
    subtitle: "The Science Inside Every Proving Grounds Flashcard",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "Reading a clear page twice feels effortless and convincing—yet two weeks later 85% evaporates. Why does spacing tricky 30-second self-quizzes defeat 2-hour cram sessions?",
    keyTakeaway:
      "**Active Recall + Expanding Intervals (SM-2)** harnesses *Desirable Difficulty*: rescuing a memory right as it starts fading doubles synaptic stability cleanly.",
    labId: "psy-lab-2",
    labTitle: "Lab 2: Forgetting Curves",
    featuredDemoId: "cogpsych-forgetting",
    featuredDemoLabel: "Plot Cramming vs SM-2 Spacing",
    sections: [
      {
        id: "psy2-sm2",
        heading: "1. Fluency Illusion vs. Retrieval Strength",
        body: "- **Rereading Trap:** Recognizing words on an open page proves visual fluency—never independent recall!\n- **SM-2 Curve:** Reviewing cleanly at `1d -> 3d -> 7d -> 16d` keeps 30-day mastery past `85%` in a fraction of total study minutes.",
        callout: {
          kind: "myth",
          title: "Smooth Studying Means Deep Learning",
          body: "Passive comfort is misleading! Mild retrieval effort before checking an answer is the exact signal triggering synaptic hardening.",
        },
        links: [
          { label: "Compare Cramming vs SM-2 Curves Live", description: "Sweep Day 1..30 forgetting curves", kind: "sandbox", action: { tab: "forgetting-lab" } },
        ],
      },
    ],
  },
  {
    id: "psy-ch-3",
    unitId: "psy3-attention",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Attention Residue & Overnight Sleep Replay",
    subtitle: "Why Quick Notification Glances Cost 15+ Minutes & Sleep Commits Learning",
    accent: "#3b82f6",
    readMinutes: 5,
    hook: "Peek at just ONE incoming message while debugging a sticky bug, then switch immediately back—why does your focus still feel smeared and foggy?",
    keyTakeaway:
      "Rapid switching creates **Attention Residue**, leaving background prefrontal capacity trapped on half-open threads, while deep & REM **Sleep** physically consolidates daytime learning!",
    labId: "psy-lab-3",
    labTitle: "Lab 3: Switch Costs",
    sections: [
      {
        id: "psy3-sleep",
        heading: "1. Protect Deep Blocks + Nightly Sync",
        body: "- **Batch Pings:** Mute alerts for 30–45 minute focus blocks.\n- **Sleep Consolidation:** Never sacrifice sleep to cram—nocturnal replay locks daytime connections!",
        callout: {
          kind: "rule",
          title: "One Unresolved Tab Costs Real Slots",
          body: "Close extra notifications completely during tough problem-solving so all 4 working-memory slots stay available!",
        },
        links: [
          { label: "Measure Multitasking Slot Loss", description: "Slide task switches up in Working Memory Lab", kind: "sandbox", action: { tab: "chunking-lab" } },
        ],
      },
    ],
  },
  {
    id: "psy-ch-4",
    unitId: "psy4-dualprocess",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "System 1 Snap Intuition vs. System 2 Deliberate Checks",
    subtitle: "Why Bat-and-Ball Traps Smart Minds Unless System 2 Steps In",
    accent: "#10b981",
    readMinutes: 5,
    hook: "A bat and ball cost `$1.10`. The bat costs `$1.00` MORE than the ball. Why do even PhD engineers instinctively answer `$0.10` before double-checking?",
    keyTakeaway:
      "Fast associative **System 1** grabs neat visible patterns effortlessly (`WYSIATI`); deliberate **System 2** catches arithmetic, probability, and base-rate traps.",
    labId: "psy-lab-4",
    labTitle: "Lab 4: Dual Process",
    sections: [
      {
        id: "psy4-dual",
        heading: "1. Valid Intuition vs. Misleading Stories",
        body: "- **System 1 Shines:** Stable, high-validity domains with immediate feedback (`chess, driving, bedside triage`).\n- **System 2 Needed:** Rare statistical probabilities, framing reversals & multi-step economics.",
        callout: {
          kind: "analogy",
          title: "Autopilot vs. Manual Override",
          body: "Autopilot saves energy across smooth highways—manual System 2 checks keep you safe at tricky unmarked intersections!",
        },
        links: [
          { label: "Test Reflection & Biases", description: "Probe framing & anchor shifts live", kind: "sandbox", action: { tab: "bias-lab" } },
        ],
      },
    ],
  },
  {
    id: "psy-ch-5",
    unitId: "psy5-biases",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Prospect Theory, Anchoring & Cognitive Biases",
    subtitle: "Why Losing $100 Stings Twice as Hard as Winning $100 Feels Good",
    accent: "#f97316",
    readMinutes: 6,
    hook: "Why do investors sell winning stocks nervously too early yet stubbornly refuse to sell crashing losers—taking wild risks hoping simply to 'break even'?",
    keyTakeaway:
      "**Loss Aversion (`~2×`)**, **Anchoring Pull**, and **Availability Bias** distort raw probability cleanly unless we pause, reframe gains vs losses symmetrically, and check independent baselines!",
    labId: "psy-lab-5",
    labTitle: "Lab 5: Bias Arena",
    featuredDemoId: "cogpsych-biases",
    featuredDemoLabel: "Flip Loss Framing & High Anchors",
    sections: [
      {
        id: "psy5-debias",
        heading: "1. Practical Debiasing Playbook",
        body: "- **Anchor Guard:** Compute independent market value BEFORE listening to opening bids.\n- **Frame Test:** Flip '95% survival' into '5% mortality' cleanly—good choices survive reframing!",
        callout: {
          kind: "rule",
          title: "Flip the Frame Twice",
          body: "Whenever an offer feels urgent or scary, write the exact same math both as a Gain and as a Loss before deciding!",
        },
        links: [
          { label: "Simulate Framing & Anchors Live", description: "Toggle Gain vs Loss frames & price anchors", kind: "sandbox", action: { tab: "bias-lab" } },
        ],
      },
    ],
  },
  {
    id: "psy-ch-6",
    unitId: "psy6-habits",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Cue-Routine-Reward Loops & Frictionless Habits",
    subtitle: "Why 20-Second Setup Beats Superhero Willpower Over Long Horizons",
    accent: "#eab308",
    readMinutes: 5,
    hook: "Why do people practice guitar 3× more often sitting it upright beside the sofa than storing it neatly zippered inside a closet?",
    keyTakeaway:
      "Tiny startup barriers decide daily follow-through. Shrink good-habit **Friction** below 20 seconds, **interleave** playful subjects (`CogWorks Play Shelf`), and bind **When X -> Do Y** cues cleanly!",
    labId: "psy-lab-6",
    labTitle: "Lab 6: Habit Design",
    sections: [
      {
        id: "psy6-friction",
        heading: "1. Engineering Family Learning Habits",
        body: "- **20-Second Rule:** One-click entry (`Continue Where You Left Off`) beats buried menus.\n- **Interleaving Mix:** Alternating Physics, Rhetoric, Algorithms & Chemistry sharpens strategy selection!",
        callout: {
          kind: "rule",
          title: "Design the Environment First",
          body: "Make curiosity effortless to start (`1 click`) and noisy distractions slightly annoying (`phone outside room`).",
        },
        links: [
          { label: "Review Bias & Habit Reference", description: "Inspect summary tables in Atlas", kind: "atlas", action: { tab: "atlas", atlasSection: "biases" } },
        ],
      },
    ],
  },
];
