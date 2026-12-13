"""Built-in Inkwell rubrics, writing labs, rhetorical atlas, and SRS deck."""

from __future__ import annotations

INKWELL_UNITS = [
    {
        "id": "w1-thesis",
        "code": "Unit 1",
        "title": "Thesis & Claim Precision",
        "subtitle": "Arguable Claims, Stakes & Qualification",
        "description": "Upgrade vague topic announcements into defensible, nuanced claims with clear causal stakes.",
        "accent": "#8b5cf6",
        "key_concepts": ["Arguable Claim vs Topic", "Causal Tension ('Although X, Y because Z')", "Scope Qualification"],
        "estimated_minutes": 20,
    },
    {
        "id": "w2-evidence",
        "code": "Unit 2",
        "title": "Evidence & Commentary Ratio",
        "subtitle": "Quotes as Anchors, Warranting & Synthesis",
        "description": "Never leave a quotation stranded; build explicit warrants showing HOW evidence proves the claim.",
        "accent": "#6366f1",
        "key_concepts": ["2:1 Commentary-to-Evidence", "Quote Weaving", "Explicit Warrants", "Counterargument Integration"],
        "estimated_minutes": 25,
    },
    {
        "id": "w3-fluency",
        "code": "Unit 3",
        "title": "Sentence Fluency & Burstiness",
        "subtitle": "Cadence Variety, Active Verbs & Concision",
        "description": "Eliminate robotic uniform cadence and filler nominalizations with sharp syntax variation.",
        "accent": "#06b6d4",
        "key_concepts": ["Sentence-Length Burstiness", "Active Agents vs Nominalization", "Periodic vs Cumulative Clauses"],
        "estimated_minutes": 25,
    },
    {
        "id": "w4-revision",
        "code": "Unit 4",
        "title": "Revision Surgery & Integrity",
        "subtitle": "Macro-Structure, Citation Format & Authentic Voice",
        "description": "Diagnose paragraph cohesion, spot synthetic AI cliché tells, and revise drafts systematically.",
        "accent": "#10b981",
        "key_concepts": ["Reverse Outlining", "Cohesion & Transitions", "AI Stylometric Tells", "Rubric Calibration"],
        "estimated_minutes": 25,
    },
]

DEFAULT_INKWELL_RUBRICS = [
    {
        "id": "expository",
        "name": "Expository Rubric (6-Trait)",
        "rubric_type": "Expository",
        "scoring_mode": "points",
        "total_points": 125.0,
        "grade_level": "Middle School (6-8)",
        "description": "6-trait analytic expository matrix (125 pts) across Ideas, Organization, Word Choice, Sentence Fluency, Conventions, and Format.",
        "is_builtin": True,
        "criteria": [
            {
                "name": "IDEAS",
                "max_points": 30,
                "weight": 24.0,
                "description": "Topic clarity, focus, accuracy; thesis statement and topic sentences thoroughly supported by quality details.",
                "levels": [
                    {"label": "Not Yet", "points": 10, "description": "Very little control; length inadequate to determine quality"},
                    {"label": "Emerging", "points": 15, "description": "Several inaccuracies; poorly developed"},
                    {"label": "Developing", "points": 20, "description": "Developing, but still several weaknesses"},
                    {"label": "Effective", "points": 25, "description": "Strengths outweigh weaknesses; could deepen evidence"},
                    {"label": "Strong", "points": 30, "description": "Outstanding; rich, accurate support throughout"},
                ],
            },
            {
                "name": "ORGANIZATION",
                "max_points": 30,
                "weight": 24.0,
                "description": "Clear thesis, cohesive intro/conclusion, focused topic sentences, logical order, transitions, pacing.",
                "levels": [
                    {"label": "Not Yet", "points": 10, "description": "Very little control"},
                    {"label": "Emerging", "points": 15, "description": "Many structural weaknesses"},
                    {"label": "Developing", "points": 20, "description": "Developing, uneven transitions"},
                    {"label": "Effective", "points": 25, "description": "Logical flow; minor pacing gaps"},
                    {"label": "Strong", "points": 30, "description": "Seamless architecture and transitions"},
                ],
            },
            {
                "name": "WORD CHOICE",
                "max_points": 15,
                "weight": 12.0,
                "description": "Effective, precise vocabulary and tone; active verbs and accurate domain phrasing.",
                "levels": [
                    {"label": "Not Yet", "points": 3, "description": "Very little control"},
                    {"label": "Emerging", "points": 6, "description": "Repetitive or imprecise diction"},
                    {"label": "Developing", "points": 9, "description": "Serviceable but generic phrasing"},
                    {"label": "Effective", "points": 12, "description": "Accurate and clear word choice"},
                    {"label": "Strong", "points": 15, "description": "Highly vivid, precise, and economical"},
                ],
            },
            {
                "name": "SENTENCE FLUENCY",
                "max_points": 15,
                "weight": 12.0,
                "description": "Variety in sentence length, structure, and openings; natural rhythm and clarity.",
                "levels": [
                    {"label": "Not Yet", "points": 3, "description": "Choppy or incoherent syntax"},
                    {"label": "Emerging", "points": 6, "description": "Frequent awkward phrasing"},
                    {"label": "Developing", "points": 9, "description": "Repetitive sentence openings/lengths"},
                    {"label": "Effective", "points": 12, "description": "Smooth flow with some cadence variety"},
                    {"label": "Strong", "points": 15, "description": "Effortless cadence and intentional variety"},
                ],
            },
            {
                "name": "CONVENTIONS",
                "max_points": 20,
                "weight": 16.0,
                "description": "Grammar, punctuation, spelling, consistent verb tense, zero fragments/run-ons.",
                "levels": [
                    {"label": "Not Yet", "points": 4, "description": "Errors obscure meaning"},
                    {"label": "Emerging", "points": 8, "description": "Many mechanical errors"},
                    {"label": "Developing", "points": 12, "description": "Several noticeable errors"},
                    {"label": "Effective", "points": 16, "description": "Mostly clean; minor slips"},
                    {"label": "Strong", "points": 20, "description": "Clean mechanics throughout"},
                ],
            },
            {
                "name": "FORMAT",
                "max_points": 15,
                "weight": 12.0,
                "description": "Title, spacing, parenthetical citations, and target length compliance.",
                "levels": [
                    {"label": "Not Yet", "points": 3, "description": "Missing citations/formatting"},
                    {"label": "Emerging", "points": 6, "description": "Major length or citation gaps"},
                    {"label": "Developing", "points": 9, "description": "Incomplete formatting/citations"},
                    {"label": "Effective", "points": 12, "description": "Meets almost all format targets"},
                    {"label": "Strong", "points": 15, "description": "Complete formatting and citations"},
                ],
            },
        ],
    },
    {
        "id": "argumentative",
        "name": "Argumentative & Persuasive Matrix",
        "rubric_type": "Argumentative",
        "scoring_mode": "points",
        "total_points": 100.0,
        "grade_level": "Middle School (6-8)",
        "description": "Evaluates debatable claim strength, evidence warranting, counterargument concession/rebuttal, organization, and style.",
        "is_builtin": True,
        "criteria": [
            {"name": "CLAIM & THESIS", "max_points": 20, "weight": 20.0, "description": "Clear, nuanced, defensible thesis establishing stakes and line of reasoning.", "levels": []},
            {"name": "EVIDENCE & WARRANTS", "max_points": 30, "weight": 30.0, "description": "Specific credible evidence paired with explicit analytical reasoning.", "levels": []},
            {"name": "COUNTERARGUMENT", "max_points": 20, "weight": 20.0, "description": "Fairly characterizes opposing view and refutes or qualifies it persuasively.", "levels": []},
            {"name": "ORGANIZATION & FLOW", "max_points": 15, "weight": 15.0, "description": "Logical progression of topic claims and cohesive transitions.", "levels": []},
            {"name": "STYLE & CONVENTIONS", "max_points": 15, "weight": 15.0, "description": "Commanding academic voice, varied syntax, clean mechanics.", "levels": []},
        ],
    },
    {
        "id": "literary",
        "name": "Literary Analysis Matrix",
        "rubric_type": "Literary Analysis",
        "scoring_mode": "points",
        "total_points": 100.0,
        "grade_level": "AP / Honors",
        "description": "Assesses interpretive claims, embedded textual quotations, close-reading of craft/device, coherence, and mechanics.",
        "is_builtin": True,
        "criteria": [
            {"name": "INTERPRETIVE THESIS", "max_points": 20, "weight": 20.0, "description": "Insightful claim about theme/meaning rather than plot summary.", "levels": []},
            {"name": "TEXTUAL EVIDENCE", "max_points": 25, "weight": 25.0, "description": "Well-chosen, smoothly embedded short quotes with citations.", "levels": []},
            {"name": "CLOSE READING & CRAFT", "max_points": 30, "weight": 30.0, "description": "Analyzes diction, syntax, imagery, or structure rather than paraphrasing.", "levels": []},
            {"name": "COHERENCE", "max_points": 15, "weight": 15.0, "description": "Tight paragraph unity tying back to thesis.", "levels": []},
            {"name": "MECHANICS", "max_points": 10, "weight": 10.0, "description": "Literary present tense and error-free prose.", "levels": []},
        ],
    },
]

INKWELL_GUIDED_LABS = [
    {
        "id": "wlab-1-thesis",
        "unit_id": "w1-thesis",
        "title": "Lab 1: Turning Topics into Tension-Driven Theses",
        "difficulty": "Beginner",
        "duration_min": 8,
        "goal": "Diagnose flat descriptive thesis statements and rewrite them with causal stakes ('Although X, Y because Z').",
        "steps": [
            {
                "id": "w-lab1-s1",
                "title": "Spot the Three-Part Thesis Formula",
                "instruction": "Open the Writing Atlas and inspect the Thesis & Rhetorical Moves patterns (Concession + Claim + Causal Mechanism).",
                "intuition": "A thesis needs friction: if nobody could reasonably argue the opposite, you only have a fact announcement, not an argument.",
                "takeaway": "Use 'Although [counter-consideration], [focused claim] because [analytical mechanism]' to lock structure immediately.",
                "action": {"tab": "atlas", "atlasSection": "moves"},
            },
            {
                "id": "w-lab1-s2",
                "title": "Grade a Draft in the Essay Studio",
                "instruction": "Load the Sample Draft inside Essay Grader, run evaluation against the 6-Trait Expository Rubric, and inspect IDEAS vs ORGANIZATION.",
                "intuition": "Seeing exact criterion point loss makes vague feedback ('needs work') concrete and fixable.",
                "takeaway": "Align drafts explicitly to rubric trait descriptors before polishing sentences.",
                "action": {"tab": "grader"},
            },
        ],
    },
    {
        "id": "wlab-2-evidence",
        "unit_id": "w2-evidence",
        "title": "Lab 2: Evidence Weaving & Warrant Surgery",
        "difficulty": "Intermediate",
        "duration_min": 10,
        "goal": "Eliminate 'quote bombs' by embedding short snippets and expanding analytical warrants.",
        "steps": [
            {
                "id": "w-lab2-s1",
                "title": "Practice the 2:1 Commentary Rule",
                "instruction": "Review Unit 2 flashcards covering Quote Weaving, Explicit Warrants, and Avoiding Summary Drift.",
                "intuition": "Evidence doesn't speak for itself — the reader needs YOUR analytical bridge explaining which exact word/detail proves your claim.",
                "takeaway": "Aim for at least two sentences of specific analysis per quoted phrase or data point.",
                "action": {"tab": "srs", "unitId": "w2-evidence"},
            },
            {
                "id": "w-lab2-s2",
                "title": "Compare Dual-Judge Rubric Calibration",
                "instruction": "After grading an essay, click 'Run Dual-Judge Calibration' to inspect how two independent scoring passes weigh IDEAS vs CONVENTIONS.",
                "intuition": "Comparing independent grading passes surfaces borderline criterion judgments fast so teachers stay fair and consistent.",
                "takeaway": "Human teachers own final overrides; AI judges draft fast structured baselines.",
                "action": {"tab": "grader"},
            },
        ],
    },
    {
        "id": "wlab-3-fluency",
        "unit_id": "w3-fluency",
        "title": "Lab 3: Sentence Burstiness & Authentic Voice",
        "difficulty": "Intermediate",
        "duration_min": 8,
        "goal": "Read stylometric cadence signals (sentence length std dev, vocabulary diversity, and cliché traps) to craft human prose.",
        "steps": [
            {
                "id": "w-lab3-s1",
                "title": "Measure Sentence Length Variance (Burstiness)",
                "instruction": "Grade a smooth sample vs a choppy 15-word-every-sentence paragraph and compare Stylometrics Burstiness & Cliché hits.",
                "intuition": "Human writers naturally pair a crisp 6-word punchline after a complex 28-word periodic sentence; synthetic LLM prose hovers around identical ~18-word lengths.",
                "takeaway": "Mix short punchy sentences with layered subordinate clauses to sharpen rhythm.",
                "action": {"tab": "grader"},
            },
            {
                "id": "w-lab3-s2",
                "title": "Replace Generic Transitions",
                "instruction": "Browse the High-Precision Transitions table in the Rhetoric Atlas to swap 'Furthermore/In conclusion' for logical connectors.",
                "intuition": "Words like 'In addition' signal a grocery list; 'Conversely', 'Consequently', and 'Compounding this flaw' show genuine thought progression.",
                "takeaway": "Let each transition name the exact logical relationship between paragraphs.",
                "action": {"tab": "atlas", "atlasSection": "transitions"},
            },
        ],
    },
    {
        "id": "wlab-4-revision",
        "unit_id": "w4-revision",
        "title": "Lab 4: Class Insights & Targeted Mini-Lessons",
        "difficulty": "Intermediate",
        "duration_min": 8,
        "goal": "Aggregate graded submissions to detect the weakest rubric trait and generate a 45-minute remediation lesson.",
        "steps": [
            {
                "id": "w-lab4-s1",
                "title": "Inspect Weakest Criterion Analytics",
                "instruction": "Open History & Insights after grading 1+ essays to view score distribution and weakest trait breakdown.",
                "intuition": "Instead of re-teaching everything, pinpointing the single lowest-scoring trait focuses class time where scores move fastest.",
                "takeaway": "Track class-wide criterion averages alongside individual draft revisions.",
                "action": {"tab": "insights"},
            },
            {
                "id": "w-lab4-s2",
                "title": "Coach Draft Revision with the Writing Coach",
                "instruction": "Ask the Writing Coach in Atlas & Coach how to cut passive voice and nominalizations from a thesis paragraph.",
                "intuition": "Active subjects performing concrete verbs cut wordiness by 25% instantly.",
                "takeaway": "Revise macro logic first, paragraph cohesion second, line-level diction last.",
                "action": {"tab": "atlas", "tutorTopic": "Concision & Active Voice", "tutorPrompt": "Coach me on spotting nominalizations and turning weak 'There are/It is' openings into active analytical prose."},
            },
        ],
    },
]

INKWELL_SRS_CARDS = [
    {"id": "inkwell-srs-01", "unit_id": "w1-thesis", "topic": "Arguable Thesis", "difficulty": "core", "card_type": "rule", "front": "What separates a strong analytical thesis from a plot/topic announcement?", "back": "An arguable claim takes a defensible position that answers HOW or WHY with clear stakes — a reasonable reader could disagree with it.", "hint": "Could someone argue the opposite?", "formula_or_smiles": "Although X, Y because Z"},
    {"id": "inkwell-srs-02", "unit_id": "w1-thesis", "topic": "Line of Reasoning", "difficulty": "core", "card_type": "concept", "front": "What is a 'Line of Reasoning' across body paragraphs?", "back": "Each paragraph's topic claim builds logically on the previous one in causal sequence toward the thesis — rather than repeating isolated '3 reasons' lists.", "hint": "Therefore / Because > First / Second / Third.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-03", "unit_id": "w1-thesis", "topic": "Qualification", "difficulty": "intermediate", "card_type": "concept", "front": "Why do absolute words ('always', 'never', 'proves completely') weaken academic essays?", "back": "A single counterexample collapses an absolute claim; qualifying scope ('primarily', 'under urban pressure', 'frequently') builds credibility.", "hint": "Nuance inoculates against obvious objections.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-04", "unit_id": "w1-thesis", "topic": "Stakes / So What?", "difficulty": "core", "card_type": "concept", "front": "How should an analytical conclusion avoid feeling like a copy-paste summary of the intro?", "back": "Synthesize how the essay's parts interact and broaden outward to historical, ethical, or interpretive implications ('so what?').", "hint": "Elevate — don't merely repeat.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-05", "unit_id": "w1-thesis", "topic": "Concessive Structure", "difficulty": "core", "card_type": "formula", "front": "Explain the rhetorical strength of opening a thesis with 'Although...' or 'While...'", "back": "It signals fairness by acknowledging the strongest counter-pressure up front before pivoting cleanly to your overriding claim.", "hint": "Steals the opponent's thunder early.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-06", "unit_id": "w2-evidence", "topic": "Warranting", "difficulty": "core", "card_type": "concept", "front": "In Toulmin argumentation, what are Claim, Data (Evidence), and Warrant?", "back": "Claim = what you assert; Data = quote/fact/number; Warrant = explicit logical bridge explaining WHY that evidence proves that claim.", "hint": "Never make the reader guess why a quote matters.", "formula_or_smiles": "Claim <- Warrant <- Data"},
    {"id": "inkwell-srs-07", "unit_id": "w2-evidence", "topic": "Quote Weaving", "difficulty": "core", "card_type": "rule", "front": "How do you fix a 'dropped quote' (standalone quoted sentence)?", "back": "Syntactically weave the crucial 4–10 words directly inside your own analytical sentence frame with speaker/context Attribution.", "hint": "Anchor quotes to your grammar.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-08", "unit_id": "w2-evidence", "topic": "Close Reading", "difficulty": "intermediate", "card_type": "concept", "front": "In literary analysis, what distinguishes paraphrase from close reading?", "back": "Paraphrase restates WHAT happens; close reading dissects HOW specific diction, metaphor, syntax, or juxtaposition generates tone and meaning.", "hint": "Zoom into specific words or structural contrasts.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-09", "unit_id": "w2-evidence", "topic": "Strawman Trap", "difficulty": "core", "card_type": "trap", "front": "What is 'Strawmanning' in a counterargument paragraph, and how is 'Steelmanning' stronger?", "back": "Strawmanning knocks down a weak caricature of opposing views; steelmanning addresses the opponent's strongest legitimate point before refuting or qualifying it.", "hint": "Refute the best version of the counter-case.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-10", "unit_id": "w2-evidence", "topic": "Evidence-Commentary Ratio", "difficulty": "core", "card_type": "rule", "front": "What target ratio should analytical commentary maintain relative to quotation/summary?", "back": "At least 2:1 commentary-to-evidence so your own reasoning drives the paragraph rather than strings of block quotes.", "hint": "Twice as much analysis as citation.", "formula_or_smiles": "2:1 Analysis"},
    {"id": "inkwell-srs-11", "unit_id": "w3-fluency", "topic": "Burstiness", "difficulty": "core", "card_type": "concept", "front": "What is 'Sentence Burstiness' in stylometry and prose craft?", "back": "Natural variation in sentence lengths and structures — alternating crisp short statements with complex multi-clause sentences rather than robotic 18-word uniformity.", "hint": "Contrast short punch with long sweep.", "formula_or_smiles": "σ(len) > 5 words"},
    {"id": "inkwell-srs-12", "unit_id": "w3-fluency", "topic": "Nominalization", "difficulty": "intermediate", "card_type": "trap", "front": "Spot the nominalization trap in: 'The implementation of reforms caused an improvement in outcomes.' Rewrite actively.", "back": "Turns strong verbs into clunky nouns ('implementation', 'improvement'). Fix: 'Implementing reforms improved outcomes.'", "hint": "Rescue the hidden verbs ending in -tion/-ment!", "formula_or_smiles": ""},
    {"id": "inkwell-srs-13", "unit_id": "w3-fluency", "topic": "Active vs Passive", "difficulty": "core", "card_type": "rule", "front": "When should you cut passive voice ('mistakes were made'), and when is passive actually preferred?", "back": "Cut passive when it hides the responsible actor or bloats prose. Keep passive when the recipient/process matters more than the actor (e.g. lab methods).", "hint": "Clarity of agency.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-14", "unit_id": "w3-fluency", "topic": "Known-New Cohesion", "difficulty": "intermediate", "card_type": "rule", "front": "Explain the Known-New Contract between adjacent sentences.", "back": "Open sentence B with information already familiar from the end of sentence A, then place the new surprising idea at the emphatic end of sentence B.", "hint": "Chain old context -> new stress.", "formula_or_smiles": "[Old] -> [New]"},
    {"id": "inkwell-srs-15", "unit_id": "w3-fluency", "topic": "Emphatic End Position", "difficulty": "intermediate", "card_type": "concept", "front": "Where do readers naturally place the highest cognitive stress in an English sentence?", "back": "At the final stress position just before the period — put your sharpest claim word there instead of trailing off on minor prepositions.", "hint": "Save the punch for last.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-16", "unit_id": "w4-revision", "topic": "Reverse Outlining", "difficulty": "core", "card_type": "rule", "front": "How do you perform a Reverse Outline on a finished rough draft?", "back": "In the margin beside every paragraph, summarize in <=10 words what it SAYS and what it DOES for the thesis — exposing redundancies and gaps immediately.", "hint": "Outline AFTER drafting to test real structure.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-17", "unit_id": "w4-revision", "topic": "AI Cliché Tells", "difficulty": "core", "card_type": "spec", "front": "Name 4 common synthetic LLM phrasing tells flagged in writing integrity reviews.", "back": "'Delve into', 'tapestry of', 'in conclusion it is clear', 'testament to', 'moreover/furthermore' stacked every paragraph, paired with flat uniform sentence lengths.", "hint": "Ornate filler verbs + flat cadence.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-18", "unit_id": "w4-revision", "topic": "Literary Present Tense", "difficulty": "core", "card_type": "rule", "front": "Why do essays on novels/poems use present tense ('Shakespeare exposes...') even though the author died centuries ago?", "back": "The text itself remains alive every time a reader opens it, so actions inside the work occur in enduring literary present tense (historical context stays past).", "hint": "Author's life = past; text's moves = present.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-19", "unit_id": "w4-revision", "topic": "Analytic vs Holistic", "difficulty": "core", "card_type": "concept", "front": "Why does Inkwell use multi-trait analytic rubrics instead of a single letter grade?", "back": "Separate trait scores (Ideas, Organization, Word Choice, Fluency, Conventions, Format) show learners exactly WHERE points dropped and enable targeted revision.", "hint": "Actionable diagnostics > single opaque number.", "formula_or_smiles": ""},
    {"id": "inkwell-srs-20", "unit_id": "w4-revision", "topic": "Dual-Judge Calibration", "difficulty": "intermediate", "card_type": "concept", "front": "Why compare local Gemma 4 vs Cloud Gemini on the exact same rubric criteria?", "back": "Agreement across independent models validates clear traits, while large per-trait divergences spotlight subtle essays needing direct human review.", "hint": "Calibration flags edge cases.", "formula_or_smiles": ""},
]

INKWELL_ATLAS = {
    "moves": [
        {"move": "Tension-Driven Thesis", "template": "Although [counter-evidence], [text/policy] reveals [claim] because [mechanism].", "why": "Establishes complexity, stakes, and causal structure in 1 sentence."},
        {"move": "Evidence Warrant Bridge", "template": "By choosing [specific diction/data], [author] signals that [concept], which confirms...", "why": "Proves how the quote supports the topic claim rather than paraphrasing."},
        {"move": "Concession & Pivot", "template": "Critics rightly note [valid point]; however, this perspective overlooks [crucial constraint]...", "why": "Demonstrates intellectual honesty before strengthening your position."},
        {"move": "Synthesis Elevation", "template": "Seen together, [pattern A] and [pattern B] suggest that [broader stake]...", "why": "Turns a list of paragraphs into an integrated conclusion."},
    ],
    "transitions": [
        {"function": "Contrast / Tension", "weak": "But / On the other hand", "strong": "Conversely • Yet this overlooks • Paradoxically • Despite that constraint"},
        {"function": "Causation / Warrant", "weak": "So / Because of this", "strong": "Consequently • Precisely because • This mechanism drives • Therefore"},
        {"function": "Amplification / Layering", "weak": "Also / Furthermore", "strong": "Compounding this flaw • Extending that logic • More decisively"},
        {"function": "Concession", "weak": "Even though", "strong": "Granted • Admittedly • While X accounts for..., it fails to explain"},
    ],
    "fallacies": [
        {"fallacy": "Strawman", "spot": "Misrepresenting opponent's weakest fringe argument as their core thesis.", "fix": "Steelman their strongest premise before refuting."},
        {"fallacy": "Post Hoc (False Cause)", "spot": "Assuming A caused B solely because A happened before B.", "fix": "Identify confounding variables or causal mechanism."},
        {"fallacy": "Hasty Generalization", "spot": "Claiming a universal rule from 1–2 cherry-picked anecdotes.", "fix": "Qualify scope cleanly and cite representative evidence."},
        {"fallacy": "False Dichotomy", "spot": "Forcing an issue into only two extreme options ('Either X or total ruin').", "fix": "Acknowledge middle-ground hybrids and trade-offs."},
    ],
}

INKWELL_GLOSSARY = [
    {"term": "Arguable Thesis", "category": "Thesis", "intuition": "A claim someone could plausibly contest, grounded in why/how rather than plot summary.", "action": {"tab": "atlas", "atlasSection": "moves"}},
    {"term": "Warrant", "category": "Argument", "intuition": "The analytical bridge explaining WHY your chosen evidence proves your claim.", "action": {"tab": "srs", "unitId": "w2-evidence"}},
    {"term": "Quote Weaving", "category": "Evidence", "intuition": "Integrating essential short phrases smoothly into your own sentence grammar instead of dropping standalone quotes.", "action": {"tab": "grader"}},
    {"term": "Nominalization", "category": "Style", "intuition": "Bloat caused by turning crisp verbs into heavy nouns ('make a decision' vs 'decide').", "action": {"tab": "atlas", "tutorTopic": "Concision"}},
    {"term": "Burstiness", "category": "Stylometrics", "intuition": "Natural variance in sentence lengths that distinguishes rhythmic human prose from flat uniform AI cadence.", "action": {"tab": "grader"}},
    {"term": "Known-New Contract", "category": "Cohesion", "intuition": "Starting sentences with familiar context from the previous sentence and landing new ideas at the end.", "action": {"tab": "srs", "unitId": "w3-fluency"}},
    {"term": "Reverse Outline", "category": "Revision", "intuition": "Summarizing what each paragraph actually does AFTER drafting to expose structural detours.", "action": {"tab": "srs", "unitId": "w4-revision"}},
    {"term": "Steelmanning", "category": "Rhetoric", "intuition": "Addressing the strongest possible form of an opposing argument before rebutting it.", "action": {"tab": "atlas", "atlasSection": "fallacies"}},
    {"term": "Analytic Rubric", "category": "Assessment", "intuition": "Scoring distinct traits separately (Ideas, Org, Fluency, Conventions) so feedback points directly to repairs.", "action": {"tab": "rubrics"}},
    {"term": "Dual-Judge Calibration", "category": "Assessment", "intuition": "Running two independent evaluators to spot borderline criterion scores for teacher review.", "action": {"tab": "grader"}},
    {"term": "Vocab Diversity (TTR)", "category": "Stylometrics", "intuition": "Ratio of unique words to total words; tracks lexical richness vs repetitive phrasing.", "action": {"tab": "grader"}},
    {"term": "Flesch-Kincaid Grade", "category": "Stylometrics", "intuition": "Readability metric combining sentence length and syllables/word to check grade-level calibration.", "action": {"tab": "grader"}},
    {"term": "Literary Present", "category": "Conventions", "intuition": "Treating actions inside literature as occurring in the present tense while keeping biography in past tense.", "action": {"tab": "srs", "unitId": "w4-revision"}},
    {"term": "Topic Claim", "category": "Organization", "intuition": "Opening a paragraph with an arguable sub-claim rather than a plot fact.", "action": {"tab": "grader"}},
    {"term": "Post Hoc Fallacy", "category": "Logic", "intuition": "Confusing chronological sequence with causal proof.", "action": {"tab": "atlas", "atlasSection": "fallacies"}},
    {"term": "Line Edit", "category": "Revision", "intuition": "Targeted sentence-level surgery replacing wordy or vague phrasing with sharp wording and a clear why.", "action": {"tab": "grader"}},
]


def get_full_inkwell_curriculum() -> dict:
    return {
        "factory_id": "inkwell",
        "title": "Inkwell Writing & Rhetoric Lab",
        "subtitle": "Analytic Rubric Grading, Stylometrics, Dual-Judge & Revision Coaching",
        "units": INKWELL_UNITS,
        "labs": INKWELL_GUIDED_LABS,
        "atlas": INKWELL_ATLAS,
        "glossary": INKWELL_GLOSSARY,
        "sample_draft": {
            "title": "Why Cities Need Shaded Canopy Before Peak Summer",
            "grade_level": "Middle School (6-8)",
            "prompt_text": "Write an evidence-based expository essay explaining how urban design choices alter heat resilience.",
            "essay_text": (
                "Walk down an unshaded asphalt boulevard in mid-July and your shoes practically feel the radiant oven beneath them. "
                "Although white reflective roofs help cool individual buildings, expanding dense urban tree canopy cuts neighborhood heat deaths far more decisively because shade simultaneously blocks solar absorption and cools street-level air via evapotranspiration.\n\n"
                "Dark pavement stores daytime heat like a battery and releases it long after sunset, preventing vulnerable residents from recovering overnight. "
                "When planners plant continuous street trees along transit corridors, leaf cover intercepts radiation before it reaches concrete in the first place. "
                "In contrast to mechanical air conditioning—which dumps waste heat directly back into alleys—urban canopy removes thermal energy cleanly while stabilizing stormwater runoff.\n\n"
                "Admittedly, trees require decades to mature and steady municipal watering budgets. Yet cities cannot wait on purely indoor cooling grids that fail during heat-wave blackouts. "
                "Treating street shade as essential public infrastructure rather than optional decoration turns fragile neighborhoods into resilient habitats."
            ),
        },
    }
