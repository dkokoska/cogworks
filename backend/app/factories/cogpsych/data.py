"""Curriculum, 18-step labs, 12 quizzes, 6 rubrics, atlas, glossary, and 24 SRS cards for Cognitive Psychology."""

from __future__ import annotations

from typing import Any

COGPSYCH_UNITS: list[dict[str, Any]] = [
    {
        "id": "psy1-workingmem",
        "code": "Unit 1",
        "title": "Attention Bottlenecks, Working Memory & Chunking",
        "subtitle": "Why Human RAM Holds Only ~4 Chunks—And How Experts Pack 12 Digits Easily",
        "description": "Measure Cowan's 4-slot working memory bottleneck live and watch meaningful chunking rescue instant recall without extra effort.",
        "accent": "#8b5cf6",
        "key_concepts": ["4±1 Chunk Limit", "Cognitive Load Theory", "Semantic Chunking", "Cocktail Party Filter"],
        "duration_min": 20,
    },
    {
        "id": "psy2-retrieval",
        "code": "Unit 2",
        "title": "Forgetting Curves, Active Recall & Why CogWorks Uses SM-2",
        "subtitle": "The Surprising Brain Science Behind Desirable Difficulty & Expanding Reviews",
        "description": "Watch Ebbinghaus forgetting decay crush one-night cramming while expanding SM-2 intervals lock concepts past 85% across 30 days.",
        "accent": "#06b6d4",
        "key_concepts": ["Ebbinghaus Decay", "Testing Effect (Active Recall)", "Spaced Repetition (SM-2)", "Desirable Difficulty"],
        "duration_min": 22,
    },
    {
        "id": "psy3-attention",
        "code": "Unit 3",
        "title": "Multitasking Illusion, Attention Residue & Sleep Consolidation",
        "subtitle": "Why Phone Notifications Drain IQ Points & Why REM/Deep Sleep Rewrites Synapses",
        "description": "See why rapid task-switching leaves sticky 'attention residue'—plus how nighttime sleep transfers fragile hippocampal facts to durable neocortex.",
        "accent": "#3b82f6",
        "key_concepts": ["Context Switch Tax", "Attention Residue", "Slow-Wave Replay", "REM Insight Linking"],
        "duration_min": 22,
    },
    {
        "id": "psy4-dualprocess",
        "code": "Unit 4",
        "title": "System 1 Snap Intuition vs. System 2 Deliberate Checks",
        "subtitle": "Why Bat-and-Ball Puzzles Trick Smart Engineers Unless They Pause",
        "description": "Diagnose when effortless pattern-matching intuition shines—and when System 2 must catch base-rate or math traps.",
        "accent": "#10b981",
        "key_concepts": ["System 1 Fast Heuristics", "System 2 Effortful Verify", "Cognitive Reflection", "Expert Intuition Limits"],
        "duration_min": 20,
    },
    {
        "id": "psy5-biases",
        "code": "Unit 5",
        "title": "Cognitive Biases, Anchoring, Framing & Loss Aversion",
        "subtitle": "Why Losing $100 Hurts Twice as Hard as Finding $100 Feels Good",
        "description": "Experiment with random high/low number anchors, Prospect Theory asymmetry, and vivid Availability distortions.",
        "accent": "#f97316",
        "key_concepts": ["Prospect Theory (2× Pain)", "Anchoring Pull", "Availability Heuristic", "Confirmation Bias"],
        "duration_min": 22,
    },
    {
        "id": "psy6-habits",
        "code": "Unit 6",
        "title": "Cue-Routine-Reward Loops, Friction & Motivation Design",
        "subtitle": "Engineering Your Environment So Good Habits Run Effortlessly",
        "description": "Design trigger cues, trim startup friction down to 20 seconds, and pair extrinsic curiosity with intrinsic mastery.",
        "accent": "#eab308",
        "key_concepts": ["Habit Loop (Cue-Craving-Action)", "20-Second Friction Rule", "Interleaving Subjects", "Implementation Intentions"],
        "duration_min": 22,
    },
]

COGPSYCH_LABS: list[dict[str, Any]] = [
    {
        "id": "psy-lab-1",
        "unit_id": "psy1-workingmem",
        "title": "Lab 1: Breaking the 4-Chunk Working Memory Ceiling",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Compare memorizing 12 isolated digits against 4 familiar meaningful chunks.",
        "steps": [
            {"id": "psy-l1-s1", "title": "Read Codex Ch. 1", "instruction": "Inspect why Cowan's ~4-slot buffer overflows on raw details.", "intuition": "A phone number `177614921969` collapses instantly once chunked into 3 historic years: `1776 · 1492 · 1969`!", "takeaway": "Long-term schema libraries let chunks hold massive info.", "action": {"tab": "codex", "codexUnitId": "psy1-workingmem"}},
            {"id": "psy-l1-s2", "title": "Test Chunking & Switch Tax", "instruction": "Toggle Chunking ON vs OFF and add Task Switches in Working Memory Lab.", "intuition": "Watch slot pressure plummet from 12 overloaded items down to 4 effortless chunks—then see multitasking eat half your slots!", "takeaway": "Single-task cleanly when building new mental chunks.", "action": {"tab": "chunking-lab"}},
            {"id": "psy-l1-s3", "title": "Lock Memory Drills", "instruction": "Answer Unit 1 quizzes cleanly in Proving Grounds.", "intuition": "Cognitive Load Theory splits intrinsic, germane, and extraneous clutter load.", "takeaway": "Strip UI & lecture clutter to protect working memory.", "action": {"tab": "drills", "unitId": "psy1-workingmem"}},
        ],
    },
    {
        "id": "psy-lab-2",
        "unit_id": "psy2-retrieval",
        "title": "Lab 2: Ebbinghaus Decay vs. CogWorks' Own SM-2 Engine",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Plot 30-day retention curves for Cramming vs. Spaced Repetition + Active Recall.",
        "steps": [
            {"id": "psy-l2-s1", "title": "Read Ch. 2 Retrieval Science", "instruction": "See why struggling slightly to recall strengthens synapses.", "intuition": "Highlighting feels comforting because text looks fluent, yet zero effortful retrieval fires zero memory stabilization!", "takeaway": "Active recall + spacing literally drives CogWorks SRS.", "action": {"tab": "codex", "codexUnitId": "psy2-retrieval"}},
            {"id": "psy-l2-s2", "title": "Plot 30-Day Forgetting Curves", "instruction": "Toggle Cramming vs SM-2 Spaced Reviews inside Forgetting Curve Lab.", "intuition": "Notice Cramming plunges under 15% by Day 7 while just 4 spaced reviews lock retention > 85% cleanly!", "takeaway": "20 mins spread across 4 days crushes 2 hours crammed once.", "action": {"tab": "forgetting-lab"}},
            {"id": "psy-l2-s3", "title": "Test Recall Quizzes", "instruction": "Verify Testing Effect principles cleanly.", "intuition": "Effortful retrieval before checking answers maximizes long-term retention even on initial misses.", "takeaway": "Test yourself before rereading solutions.", "action": {"tab": "drills", "unitId": "psy2-retrieval"}},
        ],
    },
    {
        "id": "psy-lab-3",
        "unit_id": "psy3-attention",
        "title": "Lab 3: Attention Residue & Sleep Synaptic Replay",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Quantify how rapid chat/tab switching shrinks available reasoning capacity.",
        "steps": [
            {"id": "psy-l3-s1", "title": "Read Ch. 3 Attention & Sleep", "instruction": "Review Sophie Leroy's Attention Residue & sleep replay mechanics.", "intuition": "Glancing at one work message leaves cognitive threads stuck thinking about that unfinished task for 15–20 minutes!", "takeaway": "Batch messages; guard 45-min uninterrupted focus blocks.", "action": {"tab": "codex", "codexUnitId": "psy3-attention"}},
            {"id": "psy-l3-s2", "title": "Simulate Switch-Cost Drag", "instruction": "Slide Task Switches up inside Working Memory Lab.", "intuition": "Watch usable working slots drop straight below overload limits!", "takeaway": "Deep reasoning + chat multitasking physically compete for prefrontal focus.", "action": {"tab": "chunking-lab"}},
            {"id": "psy-l3-s3", "title": "Inspect Memory Atlas", "instruction": "Browse Memory Architecture reference specs inside Atlas.", "intuition": "All-nighters sabotage the exact deep sleep replay stage consolidating what you studied!", "takeaway": "Sleep right after learning cements retention.", "action": {"tab": "atlas", "atlasSection": "memory"}},
        ],
    },
    {
        "id": "psy-lab-4",
        "unit_id": "psy4-dualprocess",
        "title": "Lab 4: System 1 Snap Guesses vs. System 2 Verification",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Diagnose classic Cognitive Reflection illusions (`Bat & Ball`) using System 2 pauses.",
        "steps": [
            {"id": "psy-l4-s1", "title": "Read Ch. 4 Dual Process", "instruction": "Contrast Kahneman's effortless System 1 vs deliberate System 2.", "intuition": "'Bat + Ball cost $1.10; bat costs $1 MORE than ball': fast System 1 yells `$0.10`, until System 2 checks `$1.10 + $0.10 = $1.20` (`real answer: $0.05`)!", "takeaway": "Verify easy math answers algebraically whenever intuition feels suspiciously neat.", "action": {"tab": "codex", "codexUnitId": "psy4-dualprocess"}},
            {"id": "psy-l4-s2", "title": "Probe Reflection Bias", "instruction": "Run Framing & Anchor scenarios inside Cognitive Bias Lab.", "intuition": "System 1 latches fast onto vivid stories and opening numbers unless System 2 steps in calmly.", "takeaway": "Slow down intentionally on high-stakes numbers.", "action": {"tab": "bias-lab"}},
            {"id": "psy-l4-s3", "title": "Complete Unit 4 Drills", "instruction": "Test Cognitive Reflection scenarios cleanly.", "intuition": "Chess masters' System 1 works accurately strictly because 10,000+ feedback cycles built valid chunks!", "takeaway": "Intuition shines in stable repetitive domains, not noisy ones.", "action": {"tab": "drills", "unitId": "psy4-dualprocess"}},
        ],
    },
    {
        "id": "psy-lab-5",
        "unit_id": "psy5-biases",
        "title": "Lab 5: Prospect Theory, Anchoring & Availability",
        "difficulty": "Stretch",
        "duration_min": 18,
        "goal": "Measure how identical statistical odds reverse risk appetite cleanly under Gain vs Loss framing.",
        "steps": [
            {"id": "psy-l5-s1", "title": "Read Ch. 5 Biases", "instruction": "Examine Loss Aversion asymmetry (`~2×`), Anchoring & Confirmation bias.", "intuition": "'90% lean meat' sells smoothly while identical '10% fat' gets rejected—same reality, different System 1 frame!", "takeaway": "Reframe big decisions both positively and negatively.", "action": {"tab": "codex", "codexUnitId": "psy5-biases"}},
            {"id": "psy-l5-s2", "title": "Compare Bias Traps Live", "instruction": "Flip High/Low Anchors & Gain/Loss Framing inside Bias Arena.", "intuition": "Notice random meaningless anchors pull bids substantially, while loss framing turns cautious savers into risk-gamblers!", "takeaway": "Generate independent base-rate estimates BEFORE hearing price anchors.", "action": {"tab": "bias-lab"}},
            {"id": "psy-l5-s3", "title": "Inspect Biases Atlas", "instruction": "Review Bias Debiasing Checklist in Atlas.", "intuition": "Confirmation bias collects supportive anecdotes—actively seek disconfirming evidence!", "takeaway": "Pre-commit objective decision criteria before checking outcomes.", "action": {"tab": "atlas", "atlasSection": "biases"}},
        ],
    },
    {
        "id": "psy-lab-6",
        "unit_id": "psy6-habits",
        "title": "Lab 6: Designing Frictionless Curiosity & Learning Habits",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Apply 20-second startup friction design, subject interleaving & if-then implementation plans.",
        "steps": [
            {"id": "psy-l6-s1", "title": "Read Ch. 6 Habits", "instruction": "Understand Cue -> Craving -> Response -> Reward mechanics.", "intuition": "CogWorks keeps Quick Spark streaks and Play Labs 1-click ready directly to cut startup activation energy cleanly below 20 seconds!", "takeaway": "Make good habits 1 click away; bury distractions 3 clicks deep.", "action": {"tab": "codex", "codexUnitId": "psy6-habits"}},
            {"id": "psy-l6-s2", "title": "Check Spaced Interleaving", "instruction": "Verify why mixing related subjects beats blocking 1 topic for 3 hours.", "intuition": "Switching between Orgo & GenChem or Algebra & Physics forces continuous strategy selection instead of autopilot!", "takeaway": "Interleaving feels harder now, yet builds durable transfer later.", "action": {"tab": "forgetting-lab"}},
            {"id": "psy-l6-s3", "title": "Lock Habit Principles", "instruction": "Finish Unit 6 quizzes cleanly.", "intuition": "Pair concrete 'When X happens -> I will open Y for 5 min' cues.", "takeaway": "Environment shapes repetition effortlessly.", "action": {"tab": "drills", "unitId": "psy6-habits"}},
        ],
    },
]

COGPSYCH_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "psy-q1", "unit_id": "psy1-workingmem", "question": "Roughly how many independent unfamiliar items (`chunks`) can human Working Memory juggle cleanly at once before dropping pieces?", "options": ["`~4 ± 1` active chunks!", "`50` items", "`1,000` bytes", "`1` bit only"], "correct_index": 0, "explanation": "Nelson Cowan's landmark research updated earlier '7±2' estimates down to `~4` distinct chunks unless grouped meaningfully."},
    {"id": "psy-q2", "unit_id": "psy1-workingmem", "question": "Why can a chess Grandmaster reconstruct a 24-piece real game board after a 5-second glance while scoring no better than novices on randomly scattered pieces?", "options": ["Long-term chess schemas group coherent positions into `~4` familiar tactical chunks—random noise breaks chunking cleanly!", "Grandmasters have 4× larger retinas", "Random boards reflect brighter glare", "Working memory grows strictly by age"], "correct_index": 0, "explanation": "Expertise resides in rich Long-Term Memory schemas that pack vast detail neatly inside 4 Working Memory slots."},
    {"id": "psy-q3", "unit_id": "psy2-retrieval", "question": "Two students study 3 hours total: Maya highlights notes smoothly for 3 hours Tuesday night; Leo reads 45 min + self-quizzes across Tue, Thu & Sun (`CogWorks SM-2` style). Who recalls far more next month?", "options": ["Leo—combining **Active Retrieval** effort + **Expanding Spacing** forces synaptic consolidation while avoiding fluency illusions!", "Maya—longer continuous cram sessions double memory", "Identical because total hours equal 3", "Highlighting colors imprint faster"], "correct_index": 0, "explanation": "Passive rereading creates deceptive familiarity (`Illusion of Competence`), whereas spaced retrieval rebuilds durable recall pathways."},
    {"id": "psy-q4", "unit_id": "psy2-retrieval", "question": "What does **'Desirable Difficulty'** mean in learning science?", "options": ["Introducing manageable cognitive struggle (`self-testing`, `interleaving`, `spacing`) that slows instant ease while multiplying durable mastery!", "Making fonts tiny and blurry unnecessarily", "Studying random unrelated trivia at midnight", "Skipping foundational prerequisites"], "correct_index": 0, "explanation": "Effortful retrieval (`not pointless confusion!`) tells the brain 'this concept matters—reinforce neural links!'"},
    {"id": "psy-q5", "unit_id": "psy3-attention", "question": "What happens cognitively during `'Attention Residue'` (`Sophie Leroy`) when you glance at an email ping mid-task before immediately switching back?", "options": ["Part of your working executive bandwidth stays stuck processing the unresolved message for ~15+ minutes—degrading deep focus!", "Brain clocks run 2× faster immediately", "Memory deletes morning notes", "Switch cost hits strictly 0.1 seconds"], "correct_index": 0, "explanation": "Switching context isn't instant CPU register flipping—residual thoughts linger whenever tasks remain open."},
    {"id": "psy-q6", "unit_id": "psy3-attention", "question": "Why does pulling an all-nighter right after heavy studying hurt long-term retention severely even if you survive tomorrow's quiz?", "options": ["Deep slow-wave & REM sleep replay hippocampal memories cleanly into permanent neocortical networks—skipping sleep forfeits consolidation!", "Eyes absorb less textbook ink at night", "ATP drops to zero permanently", "Synapses erase everything past midnight"], "correct_index": 0, "explanation": "Sleep acts as the brain's nightly commit/sync pass converting volatile daytime traces into lasting long-term schemas."},
    {"id": "psy-q7", "unit_id": "psy4-dualprocess", "question": "A bat and ball cost `$1.10` total; the bat costs `$1.00` MORE than the ball. Why does effortless System 1 jump straight to `$0.10`, and what is the true price?", "options": ["System 1 splits visually into `1.00 + 0.10`; System 2 Algebra proves Ball = **`$0.05`** (`$1.05 + $0.05 = $1.10`)!", "`$0.10` is actually correct", "Ball costs `$0.50`", "Cannot solve without calculus"], "correct_index": 0, "explanation": "Always verify neat snap-answers whenever System 1 yells a suspiciously clean number immediately!"},
    {"id": "psy-q8", "unit_id": "psy4-dualprocess", "question": "When IS expert **System 1 intuition** reliably accurate vs. famously untrustworthy?", "options": ["Accurate in stable, high-validity domains with fast clear feedback (`firefighting, chess, radiology`); weak in noisy long-lag realms (`stock picking, politics`)", "Always superior to math everywhere", "Never works outside sports", "Identical across all professions"], "correct_index": 0, "explanation": "As Kahneman & Klein proved together, valid intuition requires predictable statistical regularities + rapid unambiguous feedback."},
    {"id": "psy-q9", "unit_id": "psy5-biases", "question": "Under Kahneman & Tversky's **Prospect Theory**, how do humans typically react toward symmetrical Gain vs. Loss risks?", "options": ["Losing `$100` hurts roughly `~2×` as intensely as winning `$100` feels good—making people cautious (`risk-averse`) on Gains yet desperate (`risk-seeking`) dodging Losses!", "Humans evaluate pure expected dollar value linearly", "Gains hurt twice as much as losses", "Probability never shapes emotion"], "correct_index": 0, "explanation": "Asymmetric loss pain explains why investors hold losing trades too long while selling winners prematurely."},
    {"id": "psy-q10", "unit_id": "psy5-biases", "question": "People fear dramatic shark attacks far more than slippery bath mats or heart disease despite vastly higher real risks. Which cognitive bias drives this?", "options": ["**Availability Heuristic** — vividly recalled dramatic stories feel artificially probable cleanly!", "Gambler's Fallacy", "Sunk Cost Fallacy", "Dunning-Kruger inversion"], "correct_index": 0, "explanation": "System 1 judges likelihood by how easily vivid examples spring into memory rather than true statistical base rates."},
    {"id": "psy-q11", "unit_id": "psy6-habits", "question": "Why does **Interleaving** mixed chemistry or math problem types beat practicing 30 identical template exercises in a row (`blocking`)?", "options": ["Interleaving forces your brain to choose *which strategy/pattern fits* each prompt rather than running mindless muscle autopilot!", "Blocking deletes short-term memory", "Mixed sheets contain easier numbers", "Color ink stays fresher"], "correct_index": 0, "explanation": "Real exams and real life never announce which chapter applies—interleaving practices strategy recognition!"},
    {"id": "psy-q12", "unit_id": "psy6-habits", "question": "To build a consistent daily CogWorks curiosity habit cleanly, what does behavioral design recommend altering FIRST?", "options": ["Shrink startup **Friction** (`1 click < 20s`) + bind clear Context Cues (`'After morning coffee, do 1 Quick Cog'`) rather than waiting for willpower spikes!", "Promise 3-hour weekend marathons", "Wait for inspiration weekly", "Disable visual progress completely"], "correct_index": 0, "explanation": "Environment friction beats raw willpower reliability over months."},
]

COGPSYCH_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "psy-rub-1", "unit_id": "psy1-workingmem", "topic": "Chunking & Cognitive Load in Teaching", "prompt": "Why does throwing 15 disconnected equations onto one dense lecture slide overwhelm learners—and how does **Chunking** fix it cleanly?", "rubric_criteria": ["Cite `~4±1` Working Memory chunk ceiling", "Show grouping concepts under coherent narrative patterns (`schemas`) reduces load cleanly", "Contrast intrinsic/germane thought vs extraneous clutter"], "model_answer": "Raw slides hit Cowan's 4-slot working memory limit immediately, causing earlier formulas to fall out before connections form. Grouping details into 3 named meaningful patterns (`schemas`) compresses load cleanly into durable long-term chunks."},
    {"id": "psy-rub-2", "unit_id": "psy2-retrieval", "topic": "Why Fluency Feels Like Mastery (And Fails)", "prompt": "Explain cleanly why a student can reread a textbook chapter 4 times until every paragraph 'makes total sense', yet blank out cold during tomorrow's quiz.", "rubric_criteria": ["Identify **Illusion of Competence / Processing Fluency** from passive rereading", "Contrast recognition (`text looks familiar`) vs unassisted generative **Active Recall**", "Recommend spaced self-testing + SM-2 intervals cleanly"], "model_answer": "Recognizing words on an open page tests visual familiarity (`fluency`), never unassisted recall from blank paper. Only active retrieval (`quizzes, flashcards, explaining aloud`) spaced over days forces the brain to rebuild real retrieval cues."},
    {"id": "psy-rub-3", "unit_id": "psy3-attention", "topic": "Why Deep Work Protects Against Attention Residue", "prompt": "Explain mechanistically why splitting 90 minutes into three quiet 30-min deep blocks crushes working for 90 minutes while glancing at chat every 4 minutes.", "rubric_criteria": ["Describe Sophie Leroy's **Attention Residue** persisting across switches", "Show repeated context switching steals scarce prefrontal working memory slots", "Conclude batching notifications protects uninterrupted reasoning throughput"], "model_answer": "Every quick chat glance starts an unresolved background cognitive loop (`attention residue`), shrinking usable working memory slots even after returning tabs. Deep uninterrupted blocks eliminate switch tax cleanly."},
    {"id": "psy-rub-4", "unit_id": "psy4-dualprocess", "topic": "Calibrating System 1 vs. System 2", "prompt": "Give one real situation where you SHOULD trust fast System 1 intuition and one where you MUST force slow System 2 math/logic.", "rubric_criteria": ["Identify high-validity domain with vast instant feedback (experienced driver/nurse/chess) for System 1", "Identify noisy statistical/base-rate or framing trap (`rare test positive`, `Bat & Ball`) requiring System 2", "Explain the underlying feedback validity difference cleanly"], "model_answer": "Trust an experienced paramedic's instant System 1 shock recognition because years of rapid biological feedback trained valid pattern chunks; override System 1 with System 2 formulas on medical test base rates (`Bayes`), mortgage compounding, or anchored negotiations."},
    {"id": "psy-rub-5", "unit_id": "psy5-biases", "topic": "Escaping Anchoring & Loss Framing", "prompt": "A used car dealer opens with `$28,000` (`high anchor`) on a car worth `$19,000`. Explain cleanly why even people who KNOW `$28,000` is inflated still over-bid—and how to neutralize anchors.", "rubric_criteria": ["Explain automatic System 1 anchoring/insufficient downward adjustment", "Note even irrelevant numbers nudge System 1 guesses", "Recommend generating independent pre-anchors (Blue Book, alternative walk-away price) beforehand cleanly"], "model_answer": "System 1 latches onto `$28,000` subconsciously and adjusts downward just enough to look reasonable—still landing too high! Protect yourself cleanly by computing independent market comparables and walk-away limits BEFORE hearing seller numbers."},
    {"id": "psy-rub-6", "unit_id": "psy6-habits", "topic": "Designing CogWorks-Style Learning Environments", "prompt": "Why does placing a guitar beside your couch (2-second grab) triple yearly practice hours compared to keeping it packed inside a closet case (`20-second friction rule`)?", "rubric_criteria": ["Explain Cue visibility + Activation Energy friction threshold", "Connect effortless startup directly to habit loop (`Cue -> Action -> Reward`)", "Contrast daily small compounding repetitions vs rare willpower binges"], "model_answer": "Human action follows path-of-least-resistance friction cleanly: adding 20 seconds of case zippers silently kills tired evening motivation, whereas keeping tools visible and 1-click ready triggers consistent daily repetitions that compound effortlessly."},
]

COGPSYCH_ATLAS: dict[str, Any] = {
    "memory": [
        {"concept": "Cowan Working Memory Cap", "spec": "`~4 ± 1` active mental chunks", "intuition": "Group raw trivia into coherent frameworks so Working Memory never overflows."},
        {"concept": "SM-2 Spacing vs Cramming", "spec": "`~85%+` 30-day recall vs `< 15%`", "intuition": "Expanding intervals (`1d -> 3d -> 7d -> 16d`) force synaptic strengthening cleanly."},
        {"concept": "Sleep Consolidation", "spec": "Slow-Wave replay -> Neocortex", "intuition": "All-nighters bypass the exact nocturnal cycle cementing daytime study into schemas."},
    ],
    "biases": [
        {"concept": "Prospect Theory Asymmetry", "spec": "Loss Pain `~2×` Gain Pleasure", "intuition": "Fear of sure loss flips conservative planners recklessly risk-seeking cleanly."},
        {"concept": "Anchoring Bias", "spec": "First number pulls subsequent bids", "intuition": "Pre-write independent market estimates BEFORE hearing rival anchors!"},
        {"concept": "Attention Residue Tax", "spec": "Unfinished threads drain `~15 min`", "intuition": "Batch notifications instead of rapid tab switching inside complex reasoning."},
    ],
    "glossary": [
        {"term": "Working Memory", "category": "Unit 1 · Memory", "definition": "Prefrontal active mental scratchpad holding and manipulating roughly `4 ± 1` chunks temporarily."},
        {"term": "Chunking", "category": "Unit 1 · Memory", "definition": "Packing dense isolated elements into meaningful familiar schemas (`1776-1492` -> 2 historic years)."},
        {"term": "Cognitive Load Theory", "category": "Unit 1 · Memory", "definition": "Instructional model balancing essential task complexity against wasteful distracting UI/prose clutter."},
        {"term": "Ebbinghaus Forgetting Curve", "category": "Unit 2 · Retrieval", "definition": "Rapid exponential decay curve describing memory loss hours/days after passive exposure without recall."},
        {"term": "Testing Effect (Active Recall)", "category": "Unit 2 · Retrieval", "definition": "Finding that effortful memory retrieval strengthens retention dramatically more than passive rereading."},
        {"term": "Spaced Repetition (SM-2)", "category": "Unit 2 · Retrieval", "definition": "Algorithm scheduling recall checkpoints right before forgetting—expanding intervals exponentially (`CogWorks core`)."},
        {"term": "Desirable Difficulty", "category": "Unit 2 · Retrieval", "definition": "Productive mental challenge (spacing, self-quizzing, interleaving) yielding lasting flexible transfer."},
        {"term": "Illusion of Competence", "category": "Unit 2 · Retrieval", "definition": "Mistaking easy fluency while staring at open notes for true independent exam recall."},
        {"term": "Attention Residue", "category": "Unit 3 · Attention", "definition": "Lingering prefrontal focus stuck on unfinished prior tasks after rapidly switching contexts."},
        {"term": "Sleep Consolidation", "category": "Unit 3 · Attention", "definition": "Nocturnal neural replay stabilizing fragile daytime memories cleanly into permanent cortical schemas."},
        {"term": "System 1 Thinking", "category": "Unit 4 · Dual Process", "definition": "Automatic, rapid, associative pattern-matching engine running silently with zero perceived effort."},
        {"term": "System 2 Thinking", "category": "Unit 4 · Dual Process", "definition": "Slow, effortful, deliberate analytical mode handling multi-step math, logic & bias checks."},
        {"term": "Cognitive Reflection", "category": "Unit 4 · Dual Process", "definition": "Habitual ability to pause and override seductive wrong snap System 1 guesses (`Bat & Ball`)."},
        {"term": "Prospect Theory", "category": "Unit 5 · Biases", "definition": "Behavioral model proving people feel losses ~2× more acutely than equivalent gains—inverting risk choices."},
        {"term": "Anchoring Bias", "category": "Unit 5 · Biases", "definition": "Over-reliance on an initial exposed number (`sticker price`, `first offer`) during uncertain estimation."},
        {"term": "Availability Heuristic", "category": "Unit 5 · Biases", "definition": "Estimating probability from how vividly dramatic examples come to mind rather than actual base rates."},
        {"term": "Confirmation Bias", "category": "Unit 5 · Biases", "definition": "Selectively noticing and remembering evidence confirming pre-existing beliefs while discarding counter-evidence."},
        {"term": "Interleaving", "category": "Unit 6 · Habits", "definition": "Mixing diverse concept types within study sessions so brains learn to select strategies—not just drill templates."},
        {"term": "Activation Friction", "category": "Unit 6 · Habits", "definition": "Tiny startup steps (`20-second rule`) deciding whether positive habits fire automatically or get skipped."},
        {"term": "Implementation Intention", "category": "Unit 6 · Habits", "definition": "Explicit `'When [Situation X], I will immediately do [Action Y]'` plan doubling follow-through reliability."},
    ],
}

COGPSYCH_SRS_CARDS: list[dict[str, str]] = [
    {"id": "psy-srs-01", "unit_id": "psy1-workingmem", "topic": "Cowan 4-Chunk Ceiling", "difficulty": "core", "card_type": "formula", "front": "What realistic capacity ceiling (`Cowan`) holds active thoughts in Working Memory simultaneously?", "back": "Roughly **`4 ± 1` chunks**—never `50` raw details!", "hint": "Modern update to 7±2.", "formula_or_smiles": "WM Capacity ~= 4 +/- 1 chunks"},
    {"id": "psy-srs-02", "unit_id": "psy1-workingmem", "topic": "How Experts Defy Memory Limits", "difficulty": "core", "card_type": "concept", "front": "If Working Memory stays locked near `4` slots for everyone, how do Chess Masters or Senior Engineers hold whole systems in mind?", "back": "**Chunking**: Long-Term Memory schemas pack dozens of tiny parts into ONE named meaningful chunk!", "hint": "Schema compression.", "formula_or_smiles": "Schema compresses 10 facts -> 1 chunk"},
    {"id": "psy-srs-03", "unit_id": "psy1-workingmem", "topic": "Extraneous Cognitive Load", "difficulty": "core", "card_type": "distinction", "front": "Why does removing decorative jargon & visual noise boost learning cleanly without simplifying the core science?", "back": "Cutting **Extraneous Load** frees scarce Working Memory slots for genuine conceptual linking (**Germane Load**)!", "hint": "Clean slides win.", "formula_or_smiles": "Cut Extraneous -> Boost Germane"},
    {"id": "psy-srs-04", "unit_id": "psy1-workingmem", "topic": "Chunking Practice Strategy", "difficulty": "core", "card_type": "rule", "front": "Explain why memorizing `149217761969` is effortless once read as `1492 · 1776 · 1969`.", "back": "Twelve isolated digits drop from `12` overload items cleanly down to `3` stored historical chunks fitting right inside 4 slots!", "hint": "12 items -> 3 schemas.", "formula_or_smiles": "12 digits -> 3 chunks"},
    {"id": "psy-srs-05", "unit_id": "psy2-retrieval", "topic": "Testing Effect (Active Recall)", "difficulty": "core", "card_type": "rule", "front": "Why does closing notes and struggling to recall beats rereading highlighted paragraphs cleanly 3× in 30-day exams?", "back": "Unassisted **Active Recall** rebuilds neural retrieval paths directly; passive rereading only tests easy visual familiarity!", "hint": "Struggle strengthens synapses.", "formula_or_smiles": "Retrieve > Re-read"},
    {"id": "psy-srs-06", "unit_id": "psy2-retrieval", "topic": "Why CogWorks Uses SM-2 Spacing", "difficulty": "core", "card_type": "concept", "front": "Why does reviewing a flashcard cleanly at expanding gaps (`1d -> 6d -> 15d`) beat 5 straight repeats in one sitting?", "back": "Reviewing right before forgetting maximizes retrieval friction per minute—multiplying long-term stability (`SM-2`)!", "hint": "Time gap = multiplier.", "formula_or_smiles": "Expanding gaps => High stability"},
    {"id": "psy-srs-07", "unit_id": "psy2-retrieval", "topic": "Illusion of Competence Trap", "difficulty": "core", "card_type": "concept", "front": "Why do students feel 100% confident right after watching a clean video lecture yet freeze on blank practice problems?", "back": "**Fluency Illusion**: following someone else's clean flow feels effortless because answers stay visible right in front of you!", "hint": "Watching != Executing.", "formula_or_smiles": "Fluency != Transfer Mastery"},
    {"id": "psy-srs-08", "unit_id": "psy2-retrieval", "topic": "Desirable Difficulty Principle", "difficulty": "core", "card_type": "definition", "front": "Define **Desirable Difficulty** (`Bjork`) without confusing it with bad course design.", "back": "Intentional learning effort (`testing, spacing, interleaving`) that lowers instant comfort while boosting deep durable retention!", "hint": "Productive struggle.", "formula_or_smiles": "Hard now => Durable forever"},
    {"id": "psy-srs-09", "unit_id": "psy3-attention", "topic": "Attention Residue Mechanism", "difficulty": "core", "card_type": "concept", "front": "What steals IQ points right after answering one 'quick 10-second Slack ping' mid-problem?", "back": "**Attention Residue** (`Leroy`): open unfinished thoughts linger silently across ~15+ minutes stealing scarce Working Memory slots!", "hint": "Sticky context switches.", "formula_or_smiles": "Switch pings bleed WM"},
    {"id": "psy-srs-10", "unit_id": "psy3-attention", "topic": "Sleep Replay Function", "difficulty": "core", "card_type": "concept", "front": "Why is sleeping 8 hours *after* learning new formulas more effective than staying up cramming past 2 AM?", "back": "Slow-Wave & REM sleep actively replay daytime neural traces from fragile hippocampus into permanent cortical long-term networks!", "hint": "Nocturnal memory commit.", "formula_or_smiles": "Sleep consolidates synapses"},
    {"id": "psy-srs-11", "unit_id": "psy3-attention", "topic": "Chunked Pomodoro vs Ping Chaos", "difficulty": "core", "card_type": "rule", "front": "Contrast two `30-minute` phone-in-another-room focus sprints against two hours of split-screen phone glancing.", "back": "Zero Attention Residue protects full 4-slot Working Memory capacity cleanly during deep coding/writing flows!", "hint": "Guard unbroken blocks.", "formula_or_smiles": "Deep 30m > Fragmented 120m"},
    {"id": "psy-srs-12", "unit_id": "psy3-attention", "topic": "Incubation Walk Breakthroughs", "difficulty": "stretch", "card_type": "concept", "front": "Why do stubborn bugs or math solutions frequently pop into mind cleanly during a relaxed shower or walk?", "back": "Stepping away turns off stuck System 2 fixation cleanly while quiet Default-Mode background associations link distant ideas!", "hint": "Focused vs Diffuse modes.", "formula_or_smiles": "Diffuse walk unlocks fixation"},
    {"id": "psy-srs-13", "unit_id": "psy4-dualprocess", "topic": "Bat & Ball System 1 Trap", "difficulty": "core", "card_type": "rule", "front": "Bat + ball = `$1.10`; bat costs `$1.00` more than ball. Why must System 2 catch `$0.10` cleanly?", "back": "`$1.10 + $0.10 = $1.20` fails check! Setting `x + (x + 1.00) = 1.10` yields Ball = **`$0.05`** (`Bat = $1.05`) cleanly!", "hint": "Verify 2 equations.", "formula_or_smiles": "x + (x+1) = 1.10 => x=0.05"},
    {"id": "psy-srs-14", "unit_id": "psy4-dualprocess", "topic": "When Expert Intuition Works", "difficulty": "core", "card_type": "distinction", "front": "Identify the two mandatory preconditions (`Kahneman + Klein`) before trusting Expert System 1 gut intuition.", "back": "(1) An environment with **stable predictable patterns**, AND (2) thousands of hours of **rapid unambiguous feedback**!", "hint": "Check feedback validity.", "formula_or_smiles": "Regular World + Fast Feedback"},
    {"id": "psy-srs-15", "unit_id": "psy4-dualprocess", "topic": "Cognitive Miser Tendency", "difficulty": "core", "card_type": "concept", "front": "Why does human thinking default straight onto System 1 shortcuts whenever stressed, rushed, or tired?", "back": "System 2 analytic checking consumes heavy prefrontal energy—so brains (`cognitive misers`) economize unless triggered intentionally!", "hint": "System 2 costs calories/focus.", "formula_or_smiles": "Stress => Lazy System 1 default"},
    {"id": "psy-srs-16", "unit_id": "psy4-dualprocess", "topic": "WYSIATI Bias Rule", "difficulty": "stretch", "card_type": "concept", "front": "What does Kahneman's acronym **WYSIATI** (`What You See Is All There Is`) warn decision-makers against?", "back": "System 1 spins rock-solid stories effortlessly from 3 visible fragments—completely ignoring absent denominators and missing unseen facts!", "hint": "Check missing data.", "formula_or_smiles": "Check absent baselines"},
    {"id": "psy-srs-17", "unit_id": "psy5-biases", "topic": "Loss Aversion Asymmetry", "difficulty": "core", "card_type": "formula", "front": "Compare emotional pain of losing `$100` against equal pleasure of gaining `$100` under Prospect Theory.", "back": "Losses sting roughly **`2× to 2.5×` more painfully** than equivalent gains delight!", "hint": "~2x steep loss curve.", "formula_or_smiles": "|Loss Pain| ~= 2.2x Gain"},
    {"id": "psy-srs-18", "unit_id": "psy5-biases", "topic": "Gain vs Loss Risk Flip", "difficulty": "core", "card_type": "distinction", "front": "Why do identical odds flip people from **cautious** on gains (`Take sure $500!`) to **gambling** facing sure loss (`Risk losing $1000!`)?", "back": "People lock guaranteed upside joyfully yet take big desperate gambles trying desperately to dodge a certain painful loss!", "hint": "Prospect S-curve flip.", "formula_or_smiles": "Gain: Safe | Loss: Gamble"},
    {"id": "psy-srs-19", "unit_id": "psy5-biases", "topic": "Anchoring Defense Protocol", "difficulty": "core", "card_type": "rule", "front": "How do smart negotiators prevent crazy opening numbers (`High Anchors`) from distorting their counteroffers?", "back": "Write down independent objective market comps and walk-away limits **BEFORE** hearing an opponent's anchor—and challenge anchors structurally!", "hint": "Bring your own anchor.", "formula_or_smiles": "Pre-compute independent valuation"},
    {"id": "psy-srs-20", "unit_id": "psy5-biases", "topic": "Availability vs Base Rates", "difficulty": "core", "card_type": "concept", "front": "How do dramatic news clips trick System 1's **Availability Heuristic**—and what CogWorks tool neutralizes it?", "back": "Vivid mental ease masquerades as high statistical likelihood; checking true `ProbStats` **1,000-dot Base Rates** restores truth cleanly!", "hint": "Cross-links Bayes Grid.", "formula_or_smiles": "Vividness != Base Rate"},
    {"id": "psy-srs-21", "unit_id": "psy6-habits", "topic": "20-Second Friction Law", "difficulty": "core", "card_type": "rule", "front": "How does **Shawn Achor's 20-Second Rule** transform procrastination cleanly without relying on superhero willpower?", "back": "Shrink good-habit startup steps under 20 seconds (`bookmark tab, instrument out`) and push bad habits past 20 seconds (`phone in hall`)!", "hint": "Change path resistance.", "formula_or_smiles": "Startup < 20s => Consistent Action"},
    {"id": "psy-srs-22", "unit_id": "psy6-habits", "topic": "Why Interleaving Works", "difficulty": "core", "card_type": "concept", "front": "Contrast Blocked practice (`AAAA BBBB`) against **Interleaved** practice (`ABAC BCB A`) across multiple units.", "back": "Interleaving forces strategy identification *every* question (`which pattern applies?`) rather than mindlessly copying the previous template!", "hint": "Strategy selection muscle.", "formula_or_smiles": "Interleave => Strategy Discrimination"},
    {"id": "psy-srs-23", "unit_id": "psy6-habits", "topic": "Implementation Intentions", "difficulty": "core", "card_type": "formula", "front": "Write an **If-Then Implementation Intention** template (`Gollwitzer`) proven to double goal follow-through.", "back": "`'If/When [Time/Location Cue], then I will immediately perform [Specific 5-Min Behavior]!'`", "hint": "Bind Action -> Exact Cue.", "formula_or_smiles": "When [Cue] => Then [Action]"},
    {"id": "psy-srs-24", "unit_id": "psy6-habits", "topic": "Intrinsic Curiosity vs Bribes", "difficulty": "core", "card_type": "concept", "front": "Why does CogWorks replace punitive test grades with open Play Labs, `Why It Matters` hooks, and light Streaks?", "back": "Autonomy, competence & vivid curiosity fuel sustained **Intrinsic Motivation** cleanly over years without test burnout!", "hint": "Self-Determination Theory.", "formula_or_smiles": "Curiosity + Play > Grade Fear"},
]


def get_full_cogpsych_curriculum() -> dict[str, Any]:
    """Return full public Cognitive Psychology, Memory & Decision Science curriculum payload."""
    return {
        "factory_id": "cogpsych",
        "title": "Cognitive Psych, Memory & Decision Science",
        "subtitle": "Working Memory Chunking, SM-2 Forgetting Curves, Attention Residue, System 1/2 & Biases",
        "units": COGPSYCH_UNITS,
        "labs": COGPSYCH_LABS,
        "quiz_questions": COGPSYCH_QUIZ_QUESTIONS,
        "rubric_challenges": COGPSYCH_RUBRIC_CHALLENGES,
        "atlas": COGPSYCH_ATLAS,
        "glossary": COGPSYCH_ATLAS["glossary"],
    }
