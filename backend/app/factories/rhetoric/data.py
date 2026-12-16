"""Curriculum, 18-step labs, 12 quizzes, 6 rubrics, atlas, glossary, and 24 SRS cards for Writing, Rhetoric & Argument Lab."""

from __future__ import annotations

from typing import Any

RHETORIC_UNITS: list[dict[str, Any]] = [
    {
        "id": "rhet1-thesis",
        "code": "Unit 1",
        "title": "Claims, Falsifiable Theses & The Argument Skeleton",
        "subtitle": "How Strong Theses Take a Defensible Stand Instead of Summarizing Topics",
        "description": "Upgrade vague summaries ('Social media affects teens') into sharp causal, contestable claims backed cleanly by evidence.",
        "accent": "#ec4899",
        "key_concepts": ["Contestable Thesis", "Claim -> Evidence -> Warrant", "Scope Constraint", "Toulmin Architecture"],
        "duration_min": 20,
    },
    {
        "id": "rhet2-steelman",
        "code": "Unit 2",
        "title": "Steelmanning, Counterarguments & Concessions",
        "subtitle": "Defeating Opponents' Strongest Case Rather Than Punching Weak Strawmen",
        "description": "See why addressing the smartest possible counter-objection triples reader trust—turning persuasive prose airtight.",
        "accent": "#8b5cf6",
        "key_concepts": ["Steelman vs Strawman", "Strategic Concession", "Preemptive Rebuttal", "Audience Ethos"],
        "duration_min": 22,
    },
    {
        "id": "rhet3-evidence",
        "code": "Unit 3",
        "title": "Primary Evidence, Quotes & The Logical Warrant Bridge",
        "subtitle": "Why Dumping Raw Statistics Fails Without Explaining WHY They Prove Your Point",
        "description": "Connect concrete facts cleanly back to thesis mechanics instead of leaving orphan quotes dangling in paragraphs.",
        "accent": "#06b6d4",
        "key_concepts": ["Logical Warrant", "Concrete Detail vs Fluff", "Source Hierarchy", "Cherry-Picking Guard"],
        "duration_min": 22,
    },
    {
        "id": "rhet4-clarity",
        "code": "Unit 4",
        "title": "Active Verbs, Concise Cuts & Killing Bureaucratic Bloat",
        "subtitle": "Replacing Zombie Nouns ('Make a Utilization') With Vivid Action ('Use')",
        "description": "Strip bloated nominalizations, empty filler hedges, and sluggish passive voice—watching clarity jump immediately.",
        "accent": "#10b981",
        "key_concepts": ["De-Nominalize Actions", "Active Agent Subjects", "Filler Purge", "Zinsser Trim Rule"],
        "duration_min": 20,
    },
    {
        "id": "rhet5-rhythm",
        "code": "Unit 5",
        "title": "Sentence Cadence, Burstiness & Authentic Voice",
        "subtitle": "Why Alternating Crisp 5-Word Strikes & Flowing Sentences Outshines Flat AI Prose",
        "description": "Plot live sentence-length waveforms to hear prose music—seeing directly why uniform 18-word LLM paragraphs read robotic.",
        "accent": "#f59e0b",
        "key_concepts": ["Prosody & Burstiness", "End-Focus Stress", "Anti-Cliché Precision", "Human Field Specificity"],
        "duration_min": 22,
    },
    {
        "id": "rhet6-revision",
        "code": "Unit 6",
        "title": "Two-Pass Drafting, Synthesis & Editing Discipline",
        "subtitle": "Separating Messy Fast Exploration From Ruthless Structural Refinement",
        "description": "Break blank-page freeze cleanly by drafting wild first, cutting whole weak paragraphs second, and polishing Inkwell-ready final prose.",
        "accent": "#3b82f6",
        "key_concepts": ["Structure First, Copy Second", "Kill Your Darlings", "Topic Sentence Transitions", "Inkwell Studio Bridge"],
        "duration_min": 22,
    },
]

RHETORIC_LABS: list[dict[str, Any]] = [
    {
        "id": "rhet-lab-1",
        "unit_id": "rhet1-thesis",
        "title": "Lab 1: Engineering a Bulletproof Toulmin Argument",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Assemble Claim, Concrete Evidence, Explicit Warrant & Steelman Counterargument inside the Blueprint Lab.",
        "steps": [
            {"id": "rhet-l1-s1", "title": "Read Codex Ch. 1", "instruction": "Contrast vague topic announcements against contestable theses.", "intuition": "If no reasonable human could disagree with your thesis, it isn't an argument yet—it's just a summary!", "takeaway": "Take a clear falsifiable stance + logical why.", "action": {"tab": "codex", "codexUnitId": "rhet1-thesis"}},
            {"id": "rhet-l1-s2", "title": "Build Argument Blueprint", "instruction": "Toggle Claim, Evidence, Warrant & Steelman inside Argument Builder.", "intuition": "Notice score stays incomplete whenever the logical Warrant bridge connecting Data -> Claim is missing!", "takeaway": "Evidence never speaks automatically without Warrant explanation.", "action": {"tab": "argument-lab"}},
            {"id": "rhet-l1-s3", "title": "Lock Thesis Diagnostics", "instruction": "Complete Unit 1 questions in Proving Grounds.", "intuition": "Scoped claims ('Among urban high schools...') beat sweeping absolutes ('Always everywhere!').", "takeaway": "Sharpen scope to defend cleanly.", "action": {"tab": "drills", "unitId": "rhet1-thesis"}},
        ],
    },
    {
        "id": "rhet-lab-2",
        "unit_id": "rhet2-steelman",
        "title": "Lab 2: Steelmanning Opposition Strongholds",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Practice restating rival viewpoints at maximum fairness before isolating where your evidence still holds.",
        "steps": [
            {"id": "rhet-l2-s1", "title": "Read Ch. 2 Steelmanning", "instruction": "Contrast Strawman caricatures vs. Steelman concessions.", "intuition": "When skeptical readers feel you genuinely understood their best worry, defenses lower instantly!", "takeaway": "Concede truth openly, pivot smoothly.", "action": {"tab": "codex", "codexUnitId": "rhet2-steelman"}},
            {"id": "rhet-l2-s2", "title": "Add Steelman Layer", "instruction": "Toggle Steelman Counterargument ON in Argument Lab.", "intuition": "Watch overall persuasive resilience jump from 'Developable' straight to 'Steelman-Resilient'!", "takeaway": "Preempt objections inside paragraph 2 or 4.", "action": {"tab": "argument-lab"}},
            {"id": "rhet-l2-s3", "title": "Inspect Structure Atlas", "instruction": "Review Structure & Craft cards in Atlas.", "intuition": "Weak counterarguments fool nobody; honest strongest counterpoints lock credibility.", "takeaway": "Respect readers' intelligence.", "action": {"tab": "atlas", "atlasSection": "structure"}},
        ],
    },
    {
        "id": "rhet-lab-3",
        "unit_id": "rhet3-evidence",
        "title": "Lab 3: Evidence Specificity vs. Generic Fluff",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Swap vague abstractions for concrete nouns, grounded numbers & explicit warrants.",
        "steps": [
            {"id": "rhet-l3-s1", "title": "Read Ch. 3 Evidence", "instruction": "See why proper nouns and measurements outshine clichés.", "intuition": "'Bus Lane 4 at 138°F under pin oaks' anchors reality instantly compared to 'high urban heat'.", "takeaway": "Concrete evidence builds unshakable ethos.", "action": {"tab": "codex", "codexUnitId": "rhet3-evidence"}},
            {"id": "rhet-l3-s2", "title": "Test Evidence Density", "instruction": "Raise Evidence count from 0 -> 2 inside Argument Blueprint.", "intuition": "Two independent concrete proofs with clear warrants crush ten hand-wavy adjectives.", "takeaway": "Bridge every quote directly back to Thesis.", "action": {"tab": "argument-lab"}},
            {"id": "rhet-l3-s3", "title": "Check Craft Guidelines", "instruction": "Review Writing Craft rules inside Atlas.", "intuition": "Never cherry-pick outlier anecdotes while ignoring clear baseline trends.", "takeaway": "Honest evidence outlasts spin.", "action": {"tab": "atlas", "atlasSection": "craft"}},
        ],
    },
    {
        "id": "rhet-lab-4",
        "unit_id": "rhet4-clarity",
        "title": "Lab 4: Zinsser Bloat Cutting & Active Verbs",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Strip zombie nominalizations, wordy prepositions & empty hedges down by >40%.",
        "steps": [
            {"id": "rhet-l4-s1", "title": "Read Ch. 4 Clarity Cuts", "instruction": "Learn to spot zombie nouns (`implementation of`) and weak passive agents.", "intuition": "'The team implemented' beats 'The implementation was carried out by the team' on every clarity metric cleanly!", "takeaway": "Put real actors inside subject + strong verb.", "action": {"tab": "codex", "codexUnitId": "rhet4-clarity"}},
            {"id": "rhet-l4-s2", "title": "Run Clarity Cut Passes", "instruction": "Toggle All 3 Editing Passes inside Clarity Lab & measure cut %.", "intuition": "Watch word bloat plunge from 46 words down below 20 words without losing ONE drop of meaning!", "takeaway": "Tighter sentences hit twice as hard.", "action": {"tab": "clarity-lab"}},
            {"id": "rhet-l4-s3", "title": "Lock Clarity Drills", "instruction": "Finish Unit 4 editing questions cleanly.", "intuition": "Words like 'in order to', 'due to the fact that', and 'very' almost always cut cleanly for free.", "takeaway": "Clutter hides weak thinking; simplicity exposes truth.", "action": {"tab": "drills", "unitId": "rhet4-clarity"}},
        ],
    },
    {
        "id": "rhet-lab-5",
        "unit_id": "rhet5-rhythm",
        "title": "Lab 5: Sentence Rhythm, Music & Burstiness",
        "difficulty": "Stretch",
        "duration_min": 18,
        "goal": "Plot uniform robotic prose against varied human sentence-length waveforms.",
        "steps": [
            {"id": "rhet-l5-s1", "title": "Read Ch. 5 Prosody", "instruction": "Compare Gary Provost's sentence music rule against uniform AI cadence.", "intuition": "Five-word punches wake sleepy readers right after 28-word narrative sweeps—connecting straight to Inkwell's AI stylometrics!", "takeaway": "Sentence variation (`Burstiness`) creates rhythm.", "action": {"tab": "codex", "codexUnitId": "rhet5-rhythm"}},
            {"id": "rhet-l5-s2", "title": "Contrast Waveforms Live", "instruction": "Flip Robotic Uniform vs Varied Human inside Sentence Rhythm Lab.", "intuition": "Spot flatline standard deviation (`sd ~ 1.2`) turn immediately into vibrant peaks (`sd > 8.0`).", "takeaway": "Read drafts aloud to catch flat cadence.", "action": {"tab": "rhythm-lab"}},
            {"id": "rhet-l5-s3", "title": "Bridge to Inkwell Studio", "instruction": "Follow the Inkwell Writing Studio Bridge Portal below Rhythm Lab.", "intuition": "Practice grading & revising real essays with these exact clarity + rhythm tools!", "takeaway": "Lore craft directly sharpens Wield studio writing.", "action": {"tab": "drills", "unitId": "rhet5-rhythm"}},
        ],
    },
    {
        "id": "rhet-lab-6",
        "unit_id": "rhet6-revision",
        "title": "Lab 6: Separating First Draft Flow From Ruthless Editing",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Adopt two-pass writing workflows (`Creator vs Editor`) so perfectionism stops freezing drafts.",
        "steps": [
            {"id": "rhet-l6-s1", "title": "Read Ch. 6 Revision", "instruction": "Study why editing while typing kills momentum.", "intuition": "Writers freeze staring at paragraph 1 because the strict inner editor criticizes words before ideas exist.", "takeaway": "Draft fast imperfectly; revise ruthlessly later.", "action": {"tab": "codex", "codexUnitId": "rhet6-revision"}},
            {"id": "rhet-l6-s2", "title": "Check Final Polish Tools", "instruction": "Combine Argument + Clarity cuts together.", "intuition": "Structural cuts (deleting whole off-topic sections) save more time than polishing commas inside weak paragraphs.", "takeaway": "Macro structure before micro punctuation.", "action": {"tab": "clarity-lab"}},
            {"id": "rhet-l6-s3", "title": "Complete Rhetoric Assessment", "instruction": "Finish Unit 6 quizzes cleanly.", "intuition": "Put your punchiest key news cleanly at the END of sentences (`end-focus emphasis`)!", "takeaway": "Ready for full essays inside Inkwell!", "action": {"tab": "drills", "unitId": "rhet6-revision"}},
        ],
    },
]

RHETORIC_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "rhet-q1", "unit_id": "rhet1-thesis", "question": "Which sentence functions as a genuinely strong, **contestable thesis** rather than an empty topic announcement?", "options": ["'Replacing early morning high-school bells with 8:30 AM starts lifts student attendance cleanly by aligning with adolescent circadian biology.'", "'This essay will examine high-school start times and sleep.'", "'Sleep is very important for teenagers everywhere.'", "'Schools exist in cities and towns.'"], "correct_index": 0, "explanation": "It commits to a specific debatable causal mechanism that evidence can support or challenge cleanly."},
    {"id": "rhet-q2", "unit_id": "rhet1-thesis", "question": "Inside Toulmin argument structure, what job does the **Warrant** perform?", "options": ["Explicitly explains WHY your cited evidence actually supports your thesis claim!", "Counts page margins", "Lists opponent personal insults", "Summarizes biography"], "correct_index": 0, "explanation": "Never leave a quote or chart dangling—spell out the logical bridge connecting data to your conclusion."},
    {"id": "rhet-q3", "unit_id": "rhet2-steelman", "question": "How does **Steelmanning** differ fundamentally from a **Strawman** attack?", "options": ["Steelmanning presents and answers the opponent's STRONGEST reasonable version rather than mocking a weak caricature!", "Steelmanning refuses all counterarguments", "Strawmanning cites primary research", "Steelmanning increases word count randomly"], "correct_index": 0, "explanation": "Refuting the toughest opposing worry persuades neutral readers infinitely more than cheap caricatures."},
    {"id": "rhet-q4", "unit_id": "rhet2-steelman", "question": "When is conceding a genuine limitation inside your own essay actually a persuasive win?", "options": ["Almost always—acknowledging honest boundaries (`Ethos`) proves you weigh reality rather than hiding flaws!", "Never—admitting caveats destroys essays", "Only inside footnotes", "Strictly in fiction"], "correct_index": 0, "explanation": "Scoped honest arguments hold together cleanly under skeptical cross-examination."},
    {"id": "rhet-q5", "unit_id": "rhet3-evidence", "question": "Why does specific grounded detail ('Bus Lane 4 reached 138°F while pin oaks measured 91°F') beat vague praise ('shade provides significant sustainability benefits')?", "options": ["Concrete names, sensory units, and measurements anchor real authority AND break generic AI patterns cleanly!", "Vague prose uses too few syllables", "Adjectives never carry tone", "Concrete nouns shorten essays past minimums"], "correct_index": 0, "explanation": "Specific observations prove authentic first-hand research or sharp close reading."},
    {"id": "rhet-q6", "unit_id": "rhet3-evidence", "question": "What common mistake happens when dropping a long block quote straight at the end of a paragraph without follow-up?", "options": ["An **orphan quote**: readers don't see which specific phrase matters or why it proves your point!", "Excessive burstiness", "Active verb overload", "Double passive check"], "correct_index": 0, "explanation": "Always introduce context briefly before a quote AND analyze its key words immediately afterward."},
    {"id": "rhet-q7", "unit_id": "rhet4-clarity", "question": "Apply the active-verb de-nominalization fix cleanly to: *'Due to the fact that the committee made a decision to utilize simpler rules...'*", "options": ["'Because the committee chose simpler rules...'", "'Because utilization of simpler rules was decided upon...'", "'In light of the committee's decision-making process...' ", "'It was decided to make use of simplicity...'"], "correct_index": 0, "explanation": "Turning 'due to the fact that' -> 'because' and 'made a decision to utilize' -> 'chose' cuts 10 words cleanly!"},
    {"id": "rhet-q8", "unit_id": "rhet4-clarity", "question": "When IS passive voice actually stronger than active voice (`e.g., 'The glass was shattered' vs. 'Someone shattered the glass')?", "options": ["When the acted-upon object IS your paragraph's true topic OR the actor is genuinely unknown/irrelevant!", "Never—ban every 'was' everywhere", "To hide responsibility awkwardly", "Whenever inflating essay length"], "correct_index": 0, "explanation": "Keep sentence topics cohesive across transitions—sometimes passive voice keeps focus squarely on the subject!"},
    {"id": "rhet-q9", "unit_id": "rhet5-rhythm", "question": "What rhythmic signal (`Burstiness`) separates engaging human prose cleanly from average default LLM text?", "options": ["Intentional contrast between short crisp 4–7 word punches and longer flowing analytical sentences!", "Keeping every single sentence strictly between 18 and 21 words", "Stacking phrases like 'in today's fast-paced world' and 'delve into tapestry'", "Using zero punctuation marks"], "correct_index": 0, "explanation": "Uniform medium-length sentences lull readers asleep cleanly; varied cadence holds attention."},
    {"id": "rhet-q10", "unit_id": "rhet5-rhythm", "question": "Under the **End-Focus Stress Rule**, where should the newest, sharpest surprise inside a sentence usually sit?", "options": ["Right at the final emphasized beat before the period!", "Buried inside parenthetical middle clauses", "In the first two filler words", "Separated into footnotes"], "correct_index": 0, "explanation": "Listeners naturally emphasize final words—save punchlines and surprises for sentence endings!"},
    {"id": "rhet-q11", "unit_id": "rhet6-revision", "question": "Why should writers separate **Drafting** (`Pass 1`) completely from **Line-Editing** (`Pass 2`)?", "options": ["Editing sentences mid-draft interrupts idea generation (`writer's block`) AND risks polishing paragraphs that later get cut whole!", "Editing software requires saving first", "Ideas only emerge without grammar", "First drafts must never exceed 100 words"], "correct_index": 0, "explanation": "Build rough architecture first, verify paragraph flow second, then trim clutter sentence-by-sentence cleanly!"},
    {"id": "rhet-q12", "unit_id": "rhet6-revision", "question": "In reverse outlining (`revision step`), you read ONLY your opening sentence per paragraph cleanly in sequence. What should you check?", "options": ["Does every paragraph advance a distinct logical beat in a clear causal arc—with zero wandering repeats?", "Whether fonts match perfectly", "Whether all adjectives exceed 8 letters", "Counting semicolon spacing"], "correct_index": 0, "explanation": "Reverse outlining immediately catches duplicated points, missing bridges, and structural drift!"},
]

RHETORIC_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "rhet-rub-1", "unit_id": "rhet1-thesis", "topic": "Upgrading a Topic Into a Contestable Thesis", "prompt": "Rewrite this weak announcement into a sharp contestable thesis with a logical mechanism: *'This paper talks about how homework has pros and cons for middle school students.'*", "rubric_criteria": ["Commit to a clear debatable claim rather than 'both pros and cons'", "Name concrete mechanism / boundary condition cleanly", "Avoid robotic 'In this essay I will discuss' boilerplate"], "model_answer": "Capping nightly middle-school homework cleanly at 30 minutes of targeted spaced retrieval beats two-hour busywork worksheets by preserving family sleep without lowering math retention."},
    {"id": "rhet-rub-2", "unit_id": "rhet2-steelman", "topic": "Crafting an Honest Steelman Rebuttal", "prompt": "Write a 3-sentence counterargument + rebuttal defending why an opponent's STRONGEST objection to banning smartphones in schools still leaves a clean solution.", "rubric_criteria": ["State opponent's best fair concern (e.g., parent emergency reach / learning tools)", "Concede legitimacy without mocking", "Pivot cleanly to targeted fix (e.g., Yondr pouches + main-office reachability)"], "model_answer": "Parents reasonably worry that locking phones in hallways could slow family coordination during sudden emergencies or medical schedules. Even granting that real safety priority, classroom lockable pouches paired with dedicated main-office lines preserve instant parent contact while halting 6 hours of TikTok notification drift inside class."},
    {"id": "rhet-rub-3", "unit_id": "rhet3-evidence", "topic": "Replacing Orphan Quotes With Warrants", "prompt": "Why does dropping a quote or statistic straight after a claim leave readers unconvinced unless followed by a Warrant sentence?", "rubric_criteria": ["Explain data/quotes don't interpret themselves identically for every reader", "Show Warrant links concrete detail directly back onto Claim logic", "Contrast passive summary against active analysis cleanly"], "model_answer": "Readers can interpret raw statistics differently unless you guide their eye directly. A strong warrant unpacks the exact words or numbers from your source—showing why that specific evidence proves your broader claim."},
    {"id": "rhet-rub-4", "unit_id": "rhet4-clarity", "topic": "De-Cluttering Zombie Prose", "prompt": "Trim this bloated 28-word sentence cleanly below 12 crisp active words without losing meaning: *'It is important to note that in order to achieve an improvement in performance, regular practice must be utilized by musicians.'*", "rubric_criteria": ["Eliminate filler openers ('It is important to note that')", "Replace nominalizations ('achieve an improvement', 'be utilized') with strong active verb", "Put clear subject ('Musicians') acting first smoothly"], "model_answer": "Musicians improve through consistent, deliberate practice. (6 clean active words replacing 28!)"},
    {"id": "rhet-rub-5", "unit_id": "rhet5-rhythm", "topic": "Using Burstiness & End-Focus Emphasis", "prompt": "Explain cleanly why alternating short 5-word sentences alongside longer 22-word clauses improves comprehension and authentic voice.", "rubric_criteria": ["Contrast varied rhythm against monotonous medium-length AI prose", "Describe short sentences creating crisp structural pause/emphasis", "Mention End-Focus position carrying main takeaway smoothly"], "model_answer": "Long analytical sentences connect nuance and cause, while sudden 4–6 word strikes act like exclamation marks without using '!'—resetting reader attention and defeating flat uniform LLM pacing."},
    {"id": "rhet-rub-6", "unit_id": "rhet6-revision", "topic": "Reverse Outlining & Macro Revision", "prompt": "Why should a writer reverse-outline a messy draft BEFORE polishing grammar or hunting fancy synonyms?", "rubric_criteria": ["Spot misplaced/redundant whole paragraphs cleanly first", "Avoid wasting careful copy-editing on sentences that later get deleted", "Verify smooth narrative arc across topic sentences"], "model_answer": "Polishing word choice inside a misplaced or redundant paragraph wastes hours if structural surgery cuts that whole section later. Reverse outlining fixes narrative order cleanly from macro down to micro!"},
]

RHETORIC_ATLAS: dict[str, Any] = {
    "structure": [
        {"concept": "Toulmin 4-Part Core", "spec": "Claim + Evidence + Warrant + Steelman", "intuition": "Every strong paragraph proves ONE concrete piece advancing your central thesis!"},
        {"concept": "Steelman Before Rebuttal", "spec": "Strongest fair objection -> Pivot", "intuition": "Answering the smartest counter-case turns skeptical readers into allies cleanly."},
        {"concept": "Reverse Outline Check", "spec": "Read topic sentences end-to-end", "intuition": "Exposes rambling detours, duplicated beats, and weak transitions instantly."},
    ],
    "craft": [
        {"concept": "Zinsser Clutter Test", "spec": "Cut 'in order to', zombie nouns, 'very'", "intuition": "Every wasted word dilutes meaning—strip scaffolding until clear verbs carry weight."},
        {"concept": "Burstiness Rhythm", "spec": "Mix `5-word` punches + `22-word` builds", "intuition": "Sentence variety defeats robotic uniformity and powers Inkwell's human voice metrics."},
        {"concept": "End-Focus Stress", "spec": "Main point lands at final word before `.`", "intuition": "Human memory remembers sentence beginnings slightly and sentence endings strongly!"},
    ],
    "glossary": [
        {"term": "Contestable Thesis", "category": "Unit 1 · Claims", "definition": "Falsifiable central argument staking a clear stance reasonable people could debate with evidence."},
        {"term": "Toulmin Model", "category": "Unit 1 · Claims", "definition": "Practical argument framework uniting Claim, Grounds (Evidence), Logical Warrant, and Backing/Qualifier."},
        {"term": "Logical Warrant", "category": "Unit 1 · Claims", "definition": "Bridge explaining explicitly WHY your evidence supports your claim rather than leaving data silent."},
        {"term": "Scope Constraint", "category": "Unit 1 · Claims", "definition": "Honest boundary condition (`when / where / who`) keeping generalizations cleanly defensible."},
        {"term": "Steelman", "category": "Unit 2 · Rebuttal", "definition": "Reconstructing an opponent's strongest possible good-faith argument before responding cleanly."},
        {"term": "Strawman", "category": "Unit 2 · Rebuttal", "definition": "Logical fallacy distorting rival views into easy-to-knock-over caricatures."},
        {"term": "Ethos", "category": "Unit 2 · Rebuttal", "definition": "Writer trustworthiness earned through fair concessions, accuracy, and concrete honesty."},
        {"term": "Orphan Quote", "category": "Unit 3 · Evidence", "definition": "Unanchored quotation dropped cold into prose without introduction or subsequent warrant analysis."},
        {"term": "Concrete vs. Abstract", "category": "Unit 3 · Evidence", "definition": "Sensory specifics, proper names, and numbers replacing generic fog words (`outcomes`, `aspects`)."},
        {"term": "Cherry-Picking", "category": "Unit 3 · Evidence", "definition": "Selectively citing flattering examples while hiding stronger contradicting baselines."},
        {"term": "Nominalization", "category": "Unit 4 · Clarity", "definition": "Smothering lively verbs inside sluggish noun suffixes (`conduct an investigation` -> `investigate`)."},
        {"term": "Active Agent Subject", "category": "Unit 4 · Clarity", "definition": "Naming who actually performs action cleanly in the grammatical subject slot."},
        {"term": "Passive Voice (Strategic)", "category": "Unit 4 · Clarity", "definition": "Object-first construction kept intentionally when the recipient is the cohesive topic or actor is unknown."},
        {"term": "Hedge / Filler Bloat", "category": "Unit 4 · Clarity", "definition": "Meaningless stalling openers (`It is important to note that`) ready for immediate deletion."},
        {"term": "Burstiness", "category": "Unit 5 · Rhythm", "definition": "Statistical variance in sentence length and cadence creating lively human prosody."},
        {"term": "Prosody", "category": "Unit 5 · Rhythm", "definition": "Audible rhythm, emphasis, and pacing music heard when strong writing is read aloud."},
        {"term": "End-Focus Principle", "category": "Unit 5 · Rhythm", "definition": "Placing the newest, strongest emphasis cleanly at the end stress slot of a sentence."},
        {"term": "AI Stylometric Tell", "category": "Unit 5 · Rhythm", "definition": "Flat uniform cadence paired with cliché stacks (`tapestry`, `delve`, `multifaceted`) lacking real specifics."},
        {"term": "Reverse Outlining", "category": "Unit 6 · Revision", "definition": "Extracting topic sentences from an existing draft to test overall logical flow before line-editing."},
        {"term": "Two-Pass Drafting", "category": "Unit 6 · Revision", "definition": "Generating raw exploration rapidly first (`creator`), then auditing structure and cuts cold (`editor`)."},
    ],
}

RHETORIC_SRS_CARDS: list[dict[str, str]] = [
    {"id": "rhet-srs-01", "unit_id": "rhet1-thesis", "topic": "Thesis Litmus Test", "difficulty": "core", "card_type": "rule", "front": "What fast litmus test immediately distinguishes a true **Thesis** from a bland Topic Summary?", "back": "Ask: *'Could a thoughtful person reasonably argue the opposite?'* If nobody could disagree, it's summary—not a contestable thesis!", "hint": "Contestable claim.", "formula_or_smiles": "Summary != Arguable Claim"},
    {"id": "rhet-srs-02", "unit_id": "rhet1-thesis", "topic": "Toulmin Missing Link", "difficulty": "core", "card_type": "concept", "front": "In `Claim + Evidence + Warrant`, what breaks when writers stop right after dropping a number or quote?", "back": "Missing **Warrant**! Readers don't automatically connect *how* your evidence proves your claim unless you spell out the bridge.", "hint": "Connect Data -> Claim.", "formula_or_smiles": "Data + Warrant => Proof"},
    {"id": "rhet-srs-03", "unit_id": "rhet1-thesis", "topic": "Precision Scope Guard", "difficulty": "core", "card_type": "concept", "front": "Why do 'all / always / never' absolutes collapse easily under counterexamples compared to scoped claims?", "back": "One counterexample shatters an absolute; precise scope (`when X holds`) protects credibility cleanly!", "hint": "Define boundaries.", "formula_or_smiles": "Scoped Claim beats Always/Never"},
    {"id": "rhet-srs-04", "unit_id": "rhet1-thesis", "topic": "No 'This Essay Will' Signpost", "difficulty": "core", "card_type": "rule", "front": "Replace weak meta-filler `'In this essay I will argue that homework hurts sleep'` cleanly.", "back": "Cut the announcement and state the claim directly: `'Excess nightly homework undermines adolescent sleep recovery.'`", "hint": "Delete 'In this essay'.", "formula_or_smiles": "Direct stance > Meta-announcement"},
    {"id": "rhet-srs-05", "unit_id": "rhet2-steelman", "topic": "Steelman Definition", "difficulty": "core", "card_type": "distinction", "front": "Contrast **Strawman** against **Steelman** in persuasive writing.", "back": "Strawman mocks a feeble fake distortion; **Steelman** builds and answers the opponent's strongest possible good-faith point!", "hint": "Attack strongest rival.", "formula_or_smiles": "Steelman = Max Fair Rival"},
    {"id": "rhet-srs-06", "unit_id": "rhet2-steelman", "topic": "Why Concessions Win Trust", "difficulty": "core", "card_type": "concept", "front": "Why does admitting a fair counter-concern (`Yes, pouches require office backup`) STRENGTHEN your persuasive power?", "back": "Skeptical readers stop hunting for blind spots once they see you weigh real tradeoffs honestly (**Ethos**)!", "hint": "Build Ethos honesty.", "formula_or_smiles": "Fair Concession => High Ethos"},
    {"id": "rhet-srs-07", "unit_id": "rhet2-steelman", "topic": "Pivot Connector Precision", "difficulty": "core", "card_type": "concept", "front": "When pivoting cleanly from a conceded objection back to your main case, what rhythm works best?", "back": "'Even granting [strong concern], [scoped solution / overriding evidence] holds...'—never dismiss opponents angrily.", "hint": "Grant, then anchor.", "formula_or_smiles": "Grant X; However Y holds"},
    {"id": "rhet-srs-08", "unit_id": "rhet2-steelman", "topic": "Preempting Skepticism Early", "difficulty": "stretch", "card_type": "concept", "front": "Why answer a glaring obvious counter-objection EARLY rather than hiding it until the last paragraph?", "back": "Unanswered nagging questions distract skeptical readers through every middle paragraph until resolved!", "hint": "Clear distraction fast.", "formula_or_smiles": "Clear major hurdle early"},
    {"id": "rhet-srs-09", "unit_id": "rhet3-evidence", "topic": "Concrete Anchor Rule", "difficulty": "core", "card_type": "rule", "front": "Why does a concrete observation (`138°F blacktop beside Bus Lane 4`) beat generic abstraction (`substantial thermal metrics`)?", "back": "Proper nouns, physical sights, and numbers prove authentic grounded observation—crushing fuzzy AI filler!", "hint": "Show, don't float.", "formula_or_smiles": "Concrete Noun > Vague Fog"},
    {"id": "rhet-srs-10", "unit_id": "rhet3-evidence", "topic": "Fix Orphan Quotes", "difficulty": "core", "card_type": "concept", "front": "Never let a quotation open OR close a paragraph alone. Follow what 3-step sandwich cleanly?", "back": "**1. Lead-in context -> 2. Quote -> 3. Unpack key words/warrant!**", "hint": "Lead -> Quote -> Unpack.", "formula_or_smiles": "Context + Quote + Warrant"},
    {"id": "rhet-srs-11", "unit_id": "rhet3-evidence", "topic": "Cherry-Picking Bias", "difficulty": "core", "card_type": "concept", "front": "Why can picking two favorable dates out of a 10-year chart deceive both writers and readers?", "back": "Unrepresentative cherry-picking hides baseline volatility (`Logic: Confounding/Baseline`) and collapses under peer review.", "hint": "Check full baseline.", "formula_or_smiles": "Baseline beats Anecdote"},
    {"id": "rhet-srs-12", "unit_id": "rhet3-evidence", "topic": "Primary vs Secondary Sources", "difficulty": "core", "card_type": "distinction", "front": "Why trace claims directly back toward **Primary Evidence** (`raw study / original document`) rather than stopping at hearsay summaries?", "back": "Each summary layer loses nuance or distorts sample caveats; primary data reveals exact scope!", "hint": "Verify at source.", "formula_or_smiles": "Primary Data > 3rd-hand Quote"},
    {"id": "rhet-srs-13", "unit_id": "rhet4-clarity", "topic": "Kill Zombie Nominalizations", "difficulty": "core", "card_type": "rule", "front": "Translate bloated noun-heavy prose cleanly into vivid verbs: `'Conduct an examination of the data'` -> ?", "back": "**`'Examine the data'`** — freeing hidden verbs buried inside `-tion/-ment` nouns cuts half the words!", "hint": "Unpack -tion verbs.", "formula_or_smiles": "Verb > Conduct a [Noun] of"},
    {"id": "rhet-srs-14", "unit_id": "rhet4-clarity", "topic": "William Zinsser Clutter Test", "difficulty": "core", "card_type": "rule", "front": "Name 3 instant-cut clutter phrases you can delete silently on Sight Pass 1.", "back": "`in order to` (-> `to`), `due to the fact that` (-> `because`), `it is important to note that` (-> DELETE)!", "hint": "Cut hollow openers.", "formula_or_smiles": "Clarity = Remove waste"},
    {"id": "rhet-srs-15", "unit_id": "rhet4-clarity", "topic": "Weak Intensifier Illusion", "difficulty": "core", "card_type": "concept", "front": "How do `'very'`, `'really'`, and `'extremely'` usually signal you should pick a stronger root word?", "back": "`Very quiet` -> **hushed**; `very fast` -> **sprinting**; `very angry` -> **furious**. Strong nouns & verbs need zero crutches!", "hint": "Replace 'very + weak adj'.", "formula_or_smiles": "Precise Word > Very + Adj"},
    {"id": "rhet-srs-16", "unit_id": "rhet4-clarity", "topic": "Strategic Passive Choice", "difficulty": "stretch", "card_type": "distinction", "front": "When does keeping Passive Voice cleanly improve paragraph flow over forced Active Voice?", "back": "When the receiver (`'The DNA strand was cut by EcoRI'`) connects seamlessly onto the previous sentence's subject topic (`cohesion`)!", "hint": "Old info left, new right.", "formula_or_smiles": "Cohesion guides Voice"},
    {"id": "rhet-srs-17", "unit_id": "rhet5-rhythm", "topic": "Burstiness vs Monotony", "difficulty": "core", "card_type": "concept", "front": "Why does reading monotonous 18-word LLM paragraphs quickly exhaust human focus—and how does **Burstiness** fix it?", "back": "Mixing 4-word crisp punches with 24-word flowing builds restores acoustic music and spotlights turning points!", "hint": "Vary sentence spans.", "formula_or_smiles": "High SD => Engaging Rhythm"},
    {"id": "rhet-srs-18", "unit_id": "rhet5-rhythm", "topic": "End-Focus Stress Position", "difficulty": "core", "card_type": "rule", "front": "Where inside any sentence does natural human emphasis fall heaviest?", "back": "Right on the **final words before the period**—never bury your sharpest point behind weak trailing qualifiers!", "hint": "Save best for last.", "formula_or_smiles": "Period Stress = Peak Impact"},
    {"id": "rhet-srs-19", "unit_id": "rhet5-rhythm", "topic": "Spot LLM Stylometric Clichés", "difficulty": "core", "card_type": "concept", "front": "List 4 dead-giveaway LLM stock clichés monitored inside Inkwell's AI Stylometry lens.", "back": "`delve`, `tapestry`, `underscores`, `in today's fast-paced world` (plus `multifaceted`, `pivotal`, `paramount`)!", "hint": "Hollow formal buzzwords.", "formula_or_smiles": "Concrete Voice beats Clichés"},
    {"id": "rhet-srs-20", "unit_id": "rhet5-rhythm", "topic": "Read Aloud Ear Check", "difficulty": "core", "card_type": "concept", "front": "Why does reading a finished paragraph aloud reveal stumbling syntax your silent eyes missed twice?", "back": "Speaking forces lungs to follow natural punctuation beats—catching breathless run-ons and awkward consonant knots instantly!", "hint": "Listen to breathing.", "formula_or_smiles": "Mouth trips => Reader trips"},
    {"id": "rhet-srs-21", "unit_id": "rhet6-revision", "topic": "Creator vs Editor Separation", "difficulty": "core", "card_type": "rule", "front": "How does separating **Messy First Draft** from **Ruthless Second-Pass Editor** cure blank-page procrastination?", "back": "Stopping the internal critic during Draft 1 unlocks momentum cleanly (`Cognitive Load`); structural trimming shines later!", "hint": "Two separate hats.", "formula_or_smiles": "Draft Fast -> Cut Cold"},
    {"id": "rhet-srs-22", "unit_id": "rhet6-revision", "topic": "Reverse Outlining Power", "difficulty": "core", "card_type": "concept", "front": "How do you run a 3-minute **Reverse Outline** on a completed draft?", "back": "Copy ONLY the 1st sentence (`claim`) of each paragraph cleanly into a bullet list—testing order, missing steps & repeats!", "hint": "Topic sentences alone.", "formula_or_smiles": "Skeleton check before commas"},
    {"id": "rhet-srs-23", "unit_id": "rhet6-revision", "topic": "Cohesive Old -> New Bridge", "difficulty": "stretch", "card_type": "concept", "front": "Why should sentences generally open with familiar (`old`) concepts and end with (`new`) discoveries?", "back": "Opening on familiar territory hooks smoothly onto the prior sentence while delivering fresh insight into the End-Focus slot!", "hint": "Old -> New chaining.", "formula_or_smiles": "[Familiar] -> [Surprise]."},
    {"id": "rhet-srs-24", "unit_id": "rhet6-revision", "topic": "From Lore Rhetoric to Wield Inkwell", "difficulty": "core", "card_type": "concept", "front": "How do Rhetoric's Blueprint + Clarity Cuts + Rhythm Labs connect directly into Inkwell Writing Studio?", "back": "Lore Rhetoric trains thesis, evidence, active verbs & human cadence before you draft, batch-upload, and grade real essays inside Inkwell!", "hint": "Lore skills feed Wield.", "formula_or_smiles": "Rhetoric (Lore) -> Inkwell (Wield)"},
]


def get_full_rhetoric_curriculum() -> dict[str, Any]:
    """Return full public Writing, Rhetoric & Argument Lab curriculum payload."""
    return {
        "factory_id": "rhetoric",
        "title": "Writing, Rhetoric & Argument Lab",
        "subtitle": "Contestable Theses, Steelmanning, Warrants, Active Clarity Cuts & Sentence Burstiness",
        "units": RHETORIC_UNITS,
        "labs": RHETORIC_LABS,
        "quiz_questions": RHETORIC_QUIZ_QUESTIONS,
        "rubric_challenges": RHETORIC_RUBRIC_CHALLENGES,
        "atlas": RHETORIC_ATLAS,
        "glossary": RHETORIC_ATLAS["glossary"],
    }
