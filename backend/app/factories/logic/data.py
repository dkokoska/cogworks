"""Curriculum, 18-step labs, 12 quizzes, 6 rubrics, atlas, glossary, and 24 SRS cards for Logic & Causal Reasoning."""

from __future__ import annotations

from typing import Any

LOGIC_UNITS: list[dict[str, Any]] = [
    {
        "id": "log1-propositions",
        "code": "Unit 1",
        "title": "Propositional Logic, Truth Tables & Necessary vs. Sufficient",
        "subtitle": "Why 'If P Then Q' Means Contrapositive 'If Not Q Then Not P'—Never Reverse!",
        "description": "Test Boolean gates (`AND`, `OR`, `XOR`, `P -> Q`) interactively and eliminate the #1 Converse Error in legal, code & STEM thinking.",
        "accent": "#10b981",
        "key_concepts": ["P -> Q Truth Table", "Contrapositive Equivalence", "Converse Error Fallacy", "De Morgan Laws"],
        "duration_min": 20,
    },
    {
        "id": "log2-fallacies",
        "code": "Unit 2",
        "title": "Valid vs. Sound Reasoning & Everyday Argument Fallacies",
        "subtitle": "How False Premises Break Perfectly Valid Logic—And Spot Ad Hominem / False Dilemmas",
        "description": "Separate structural deductive validity (`if premises true -> conclusion forced`) from real-world premise truth (`Soundness`), plus classic fallacy traps.",
        "accent": "#06b6d4",
        "key_concepts": ["Validity vs Soundness", "False Dilemma", "Affirming the Consequent", "Burden of Proof"],
        "duration_min": 22,
    },
    {
        "id": "log3-causation",
        "code": "Unit 3",
        "title": "Correlation vs. Causation, Confounders & Causal DAGs",
        "subtitle": "Why Ice Cream Doesn't Cause Drownings—And Why Adjusting for Colliders Invents Fake Links",
        "description": "Draw Fork Confounders (`Z -> X, Z -> Y`), Chain Mediators, and surprising Collider Selection Bias traps using visual Causal DAGs.",
        "accent": "#8b5cf6",
        "key_concepts": ["Fork Confounder (Summer Heat)", "Chain Mediator", "Collider Selection Bias", "Randomized Experiments"],
        "duration_min": 24,
    },
    {
        "id": "log4-simpson",
        "code": "Unit 4",
        "title": "Simpson's Paradox & Selection / Survivorship Traps",
        "subtitle": "How Pooled Averages Can Reverse the Exact Winner Across Every Single Subgroup",
        "description": "Inspect live hospital case-severity mix until Treatment B beats A in BOTH Mild and Severe patients—yet loses the pooled total!",
        "accent": "#f59e0b",
        "key_concepts": ["Weighted Subgroup Reversal", "Simpson's Paradox", "WWII Bomber Survivorship Bias", "Denominator Check"],
        "duration_min": 22,
    },
    {
        "id": "log5-falsify",
        "code": "Unit 5",
        "title": "Falsifiability, Occam's Razor & Bayesian Updating",
        "subtitle": "Why Unfalsifiable Claims Explain Nothing—And How Evidence Shifts Odds Cleanly",
        "description": "Combine Karl Popper's falsifiability razor with Bayesian likelihood ratios to weight surprising vs expected evidence accurately.",
        "accent": "#3b82f6",
        "key_concepts": ["Popper Falsifiability", "Likelihood Ratio", "Occam's Complexity Tax", "Diagnostic Evidence"],
        "duration_min": 22,
    },
    {
        "id": "log6-calibration",
        "code": "Unit 6",
        "title": "Probabilistic Calibration, Fermi Estimation & Decision Hygiene",
        "subtitle": "Thinking in Odds Instead of Binary Absolutes—And Pre-Mortems Before Committing",
        "description": "Learn Brier-score calibration (`saying 70% means right ~7 in 10`), back-of-the-envelope Fermi checks, and prospective hindsight pre-mortems.",
        "accent": "#ec4899",
        "key_concepts": ["Probabilistic Calibration", "Fermi Order Estimation", "Pre-Mortem Audit", "Steelman Synthesis"],
        "duration_min": 22,
    },
]

LOGIC_LABS: list[dict[str, Any]] = [
    {
        "id": "log-lab-1",
        "unit_id": "log1-propositions",
        "title": "Lab 1: Proving Contrapositives & De Morgan Laws",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Flip `P -> Q` vs Converse `Q -> P` vs Contrapositive `~Q -> ~P` interactively.",
        "steps": [
            {"id": "log-l1-s1", "title": "Read Codex Ch. 1", "instruction": "Inspect why `P -> Q` only fails when `P = True` and `Q = False`.", "intuition": "'If it's raining, streets get wet' NEVER breaks on a dry day when a fire hydrant sprays wet streets (`P=F, Q=T`)!", "takeaway": "Always match `P -> Q` strictly with `~Q -> ~P`.", "action": {"tab": "codex", "codexUnitId": "log1-propositions"}},
            {"id": "log-l1-s2", "title": "Test Truth Tables Live", "instruction": "Flip operators & check De Morgan `!(A && B) === (!A || !B)` inside Truth Gate Lab.", "intuition": "Notice `P -> Q` and its Contrapositive share 100% identical True/False rows across all 4 combinations.", "takeaway": "Never confuse Sufficient condition (`P`) with Necessary (`Q`).", "action": {"tab": "truth-lab"}},
            {"id": "log-l1-s3", "title": "Lock Boolean Drills", "instruction": "Complete Unit 1 questions cleanly inside Proving Grounds.", "intuition": "Programmers use De Morgan negations daily to simplify tangled `if` guards.", "takeaway": "Invert AND <-> OR whenever distributing NOT.", "action": {"tab": "drills", "unitId": "log1-propositions"}},
        ],
    },
    {
        "id": "log-lab-2",
        "unit_id": "log2-fallacies",
        "title": "Lab 2: Spotting Structural vs. Premise Traps",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Distinguish structurally invalid deductions from unsound false premises cleanly.",
        "steps": [
            {"id": "log-l2-s1", "title": "Read Ch. 2 Validity vs Soundness", "instruction": "Examine why structurally valid deductions can still produce nonsense conclusions.", "intuition": "Even flawless algebra collapses if you feed bogus input premises (`Garbage In -> Validly Derived Garbage Out`).", "takeaway": "Audit BOTH inference form AND premise evidence.", "action": {"tab": "codex", "codexUnitId": "log2-fallacies"}},
            {"id": "log-l2-s2", "title": "Review Formal Rules Atlas", "instruction": "Check Formal & Causal Tables inside Atlas & Coach.", "intuition": "False Dilemmas pretend only 2 extremes exist (`either ban completely or zero rules`) hiding middle solutions.", "takeaway": "Hunt unspoken missing options cleanly.", "action": {"tab": "atlas", "atlasSection": "formal"}},
            {"id": "log-l2-s3", "title": "Drill Fallacy Detection", "instruction": "Answer Unit 2 argument quizzes cleanly.", "intuition": "Affirming the consequent (`Streets wet -> Must have rained`) breaks instantly whenever sprinklers exist!", "takeaway": "Ask: 'What else could produce Q?'", "action": {"tab": "drills", "unitId": "log2-fallacies"}},
        ],
    },
    {
        "id": "log-lab-3",
        "unit_id": "log3-causation",
        "title": "Lab 3: Confounders vs. Hidden Collider Bias in DAGs",
        "difficulty": "Stretch",
        "duration_min": 18,
        "goal": "Flip Fork, Chain & Collider DAGs and see when controlling for a variable fixes vs. CORRUPTS data!",
        "steps": [
            {"id": "log-l3-s1", "title": "Read Ch. 3 Causal DAGs", "instruction": "Learn Judea Pearl's 3 elementary graph motifs: Fork, Chain & Collider.", "intuition": "Controlling a **Fork** (`Summer Heat`) kills fake ice-cream-to-drowning bias—yet controlling a **Collider** (`Hollywood fame/acting-looks`) CREATES fake negative correlation cleanly!", "takeaway": "Never blindly throw every column into regression controls!", "action": {"tab": "codex", "codexUnitId": "log3-causation"}},
            {"id": "log-l3-s2", "title": "Toggle Control Inside Causal Lab", "instruction": "Switch Fork vs Collider and toggle 'Condition on Z' inside Causal DAG Lab.", "intuition": "Watch Fork bias turn GREEN when controlled while Collider bias flashes RED the instant you filter by Z!", "takeaway": "Selection bias IS hidden Collider conditioning.", "action": {"tab": "causal-lab"}},
            {"id": "log-l3-s3", "title": "Test Causal Logic", "instruction": "Complete Unit 3 quizzes inside Proving Grounds.", "intuition": "Randomization breaks incoming confounder arrows cleanly (`RCT gold standard`).", "takeaway": "Draw causal arrows before trusting correlations.", "action": {"tab": "drills", "unitId": "log3-causation"}},
        ],
    },
    {
        "id": "log-lab-4",
        "unit_id": "log4-simpson",
        "title": "Lab 4: Triggering & Solving Simpson's Paradox",
        "difficulty": "Stretch",
        "duration_min": 18,
        "goal": "Adjust subgroup severity mix until pooled averages falsely invert subgroup winners.",
        "steps": [
            {"id": "log-l4-s1", "title": "Read Ch. 4 Simpson & Survivorship", "instruction": "Review UC Berkeley admissions & WWII bomber armor stories.", "intuition": "Abraham Wald put armor where surviving planes had ZERO bullet holes—because planes hit in engines never flew home to count!", "takeaway": "Inspect the UNSEEN denominator before concluding.", "action": {"tab": "codex", "codexUnitId": "log4-simpson"}},
            {"id": "log-l4-s2", "title": "Trigger Pooled Inversion", "instruction": "Slide Treatment A Mild share high & Treatment B Mild share low in Simpson's Lab.", "intuition": "See Treatment B win BOTH Mild (`96% > 92%`) and Severe (`60% > 50%`) yet still score LOWER pooled overall!", "takeaway": "Unequal difficulty mix reverses naive aggregate averages.", "action": {"tab": "simpson-lab"}},
            {"id": "log-l4-s3", "title": "Inspect Causality Atlas", "instruction": "Check Causality Paradox summaries inside Atlas.", "intuition": "Always disaggregate confounded case-mix subgroups—never mix unequal weights blindly.", "takeaway": "Ask: 'What hidden severity variable shifted group size?'", "action": {"tab": "atlas", "atlasSection": "causality"}},
        ],
    },
    {
        "id": "log-lab-5",
        "unit_id": "log5-falsify",
        "title": "Lab 5: Falsifiability & Diagnostic Evidence",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Distinguish risky testable predictions from unfalsifiable rubber theories.",
        "steps": [
            {"id": "log-l5-s1", "title": "Read Ch. 5 Popper & Bayes", "instruction": "Study why theories compatible with EVERY outcome teach zero knowledge.", "intuition": "Evidence ONLY updates your belief cleanly when `P(Evidence | Hypothesis)` sharply beats `P(Evidence | Alternative)`!", "takeaway": "Always ask: 'What observation WOULD prove me wrong?'", "action": {"tab": "codex", "codexUnitId": "log5-falsify"}},
            {"id": "log-l5-s2", "title": "Verify Bridge to Bayes", "instruction": "Check Logic -> Probability Bayes Grid connection.", "intuition": "Non-diagnostic evidence (`would happen either way`) leaves posterior belief untouched!", "takeaway": "Demand likelihood discrimination, not vague consistency.", "action": {"tab": "simpson-lab"}},
            {"id": "log-l5-s3", "title": "Complete Falsifiability Drills", "instruction": "Lock Unit 5 quizzes cleanly.", "intuition": "Occam's Razor penalizes gratuitous extra free parameters that dodge refutation.", "takeaway": "Simple risky predictions win science cleanly.", "action": {"tab": "drills", "unitId": "log5-falsify"}},
        ],
    },
    {
        "id": "log-lab-6",
        "unit_id": "log6-calibration",
        "title": "Lab 6: Probabilistic Calibration & Pre-Mortem Hygiene",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Replace false 100% certainty with calibrated odds, Fermi checks & Pre-Mortems.",
        "steps": [
            {"id": "log-l6-s1", "title": "Read Ch. 6 Calibration", "instruction": "Learn why '70% confident' means accepting you'll miss 3 out of 10 times cleanly.", "intuition": "Saying `'99% certain'` yet missing 30% of predictions reveals severe overconfidence calibration.", "takeaway": "Separate confidence degree from social bravado.", "action": {"tab": "codex", "codexUnitId": "log6-calibration"}},
            {"id": "log-l6-s2", "title": "Audit Decision Checklist", "instruction": "Inspect Calibration & Pre-Mortem checklist inside Causal Lab.", "intuition": "Gary Klein's **Pre-Mortem** imagines a project already failed 1 year ahead—making teams surface buried risks safely before launch!", "takeaway": "Fermi bounds + Pre-Mortems stop preventable failures.", "action": {"tab": "causal-lab"}},
            {"id": "log-l6-s3", "title": "Finish Logic Assessment", "instruction": "Complete Unit 6 quizzes cleanly.", "intuition": "Combine Rhetoric's clarity, CogPsych's bias awareness, and Logic's causal rigor across CogWorks!", "takeaway": "Core critical thinking toolkit unlocked!", "action": {"tab": "drills", "unitId": "log6-calibration"}},
        ],
    },
]

LOGIC_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "log-q1", "unit_id": "log1-propositions", "question": "Rule: *'If a network port is encrypted (`P`), then raw plaintext sniffer reads fail (`Q`).'* Which statement is **strictly logically equivalent**?", "options": ["Contrapositive: *'If a raw plaintext sniffer read succeeds (`~Q`), then the port is NOT encrypted (`~P`)!'*", "Converse: *'If sniffer reads fail (`Q`), port is encrypted (`P`).'*", "Inverse: *'If not encrypted (`~P`), sniffer reads succeed (`~Q`).'*", "`P AND ~Q`"], "correct_index": 0, "explanation": "`P -> Q` ALWAYS shares identical truth values with `~Q -> ~P` (Contrapositive), never Converse/Inverse!"},
    {"id": "log-q2", "unit_id": "log1-propositions", "question": "Apply **De Morgan's Law** cleanly to simplify the code guard `NOT (is_admin AND has_mfa)`:", "options": ["`(!is_admin) OR (!has_mfa)`", "`(!is_admin) AND (!has_mfa)`", "`is_admin OR has_mfa`", "`!is_admin -> has_mfa`"], "correct_index": 0, "explanation": "Distributing `NOT` across parentheses flips `AND` into `OR` cleanly (`!(A && B) == (!A || !B)`)."},
    {"id": "log-q3", "unit_id": "log2-fallacies", "question": "Argument: *'1. All cats breathe fire. 2. Whiskers is a cat. Therefore: Whiskers breathes fire.'* Describe this argument precisely:", "options": ["Structurally **VALID** deduction (`truth-preserving form`), yet **UNSOUND** because Premise 1 is empirically false!", "Invalid AND sound", "Valid AND sound", "Strawman paradox"], "correct_index": 0, "explanation": "Validity tests strict logical link (`if 1 & 2 held, 3 follows`); Soundness demands BOTH valid structure AND true premises!"},
    {"id": "log-q4", "unit_id": "log2-fallacies", "question": "'You can either support deleting all homework completely or you hate kids resting.' This tactic exemplifies:", "options": ["**False Dilemma / False Dichotomy** — hiding intermediate realistic alternatives!", "Appeal to Base Rates", "Contrapositive Inversion", "Survivorship Bias"], "correct_index": 0, "explanation": "False dilemmas squeeze nuanced policy spaces artificially into two extreme caricatures."},
    {"id": "log-q5", "unit_id": "log3-causation", "question": "Ice cream sales and accidental drownings rise sharply every July together. What causal structure explains this cleanly?", "options": ["**Fork Confounder** (`Summer Heat -> Ice Cream` AND `Summer Heat -> Swimming/Drownings`) — conditioning on Heat removes the link!", "Ice cream directly weakens swimmers", "Collider Selection Bias", "Chain Mediation"], "correct_index": 0, "explanation": "Common cause `Z` drives both `X` and `Y` independently without `X -> Y` causation."},
    {"id": "log-q6", "unit_id": "log3-causation", "question": "Wait—when can *controlling* for a third variable `Z` actually **CREATE** fake negative correlation between two totally independent traits (`acting talent` and `attractiveness`)?", "options": ["Whenever `Z` is a **Collider** (`Talent -> Hollywood Stardom <- Looks`): filtering strictly on Stars creates fake inverse correlation!", "Only on Fork Confounders", "Only in linear regressions with 1 column", "Never—adding controls always lowers bias"], "correct_index": 0, "explanation": "Collider selection bias (`Berkson's paradox`) appears wherever selection filters on a shared downstream effect!"},
    {"id": "log-q7", "unit_id": "log4-simpson", "question": "Hospital B beats Hospital A cleanly among Mild patients AND beats Hospital A cleanly among Severe patients—yet Hospital A reports higher total survival! How?", "options": ["**Simpson's Paradox**: Hospital B handled mostly Severe cases while A treated mostly easy Mild cases (`unequal group weights`)!", "Arithmetic bug in survival decimals", "De Morgan inversion", "B had smaller random errors"], "correct_index": 0, "explanation": "Pooling unequal severity mixes tilts weighted averages opposite every uniform subgroup comparison cleanly."},
    {"id": "log-q8", "unit_id": "log4-simpson", "question": "Statistician Abraham Wald inspected bullet holes on returning WWII bombers and ordered extra armor onto **UNHIT** engine spots. Why?", "options": ["**Survivorship Bias**: planes shot in engines crashed unseen over the sea—returning fleets showed ONLY survivable wounds!", "Wings naturally deflected bullets", "Aluminum weighed less near tails", "Engines held spare fuel"], "correct_index": 0, "explanation": "Counting only survivors ignores missing denominators hidden below the waterline."},
    {"id": "log-q9", "unit_id": "log5-falsify", "question": "According to Karl Popper, what separates scientific predictions cleanly from clever pseudoscientific stories?", "options": ["**Falsifiability**: making bold risky predictions that specific observable evidence *could cleanly prove false*!", "Confirming with vague after-the-fact excuses", "Using complicated Greek terms", "Requiring 100% unanimous votes"], "correct_index": 0, "explanation": "If every conceivable measurement still 'confirms' your hypothesis, your theory holds zero predictive power."},
    {"id": "log-q10", "unit_id": "log5-falsify", "question": "In Bayesian evidence testing, when does observing clue `E` shift zero rational probability toward Hypothesis `H` (`Likelihood Ratio = 1`)?", "options": ["Whenever `E` occurs at identical frequency under BOTH `H` AND `~H` (`completely non-diagnostic`)!", "Whenever `E` happens to align with intuition", "Only when `P(H) = 0.5`", "Whenever sample size exceeds 100"], "correct_index": 0, "explanation": "Good diagnostic tests occur far more often under one hypothesis than alternatives (`P(E|H) >> P(E|~H)`)."},
    {"id": "log-q11", "unit_id": "log6-calibration", "question": "A well-calibrated forecaster issues `'70% chance of rain'` across 100 forecasts over a year. Roughly how many should actually rain?", "options": ["**`~70` days** — calibration checks whether stated odds match real-world empirical frequency!", "`100` days (if skilled)", "`50` days", "`0` misses allowed"], "correct_index": 0, "explanation": "Saying 70% yet raining 95% means underconfidence; raining 35% means severe overconfidence calibration."},
    {"id": "log-q12", "unit_id": "log6-calibration", "question": "Before launching a risky product, how does Gary Klein's **Pre-Mortem** overcome blind groupthink optimism cleanly?", "options": ["Assumes *'Imagine 1 year ahead this project FAILED catastrophically—write down why'* cleanly legitimizing early risk spotting!", "Votes publicly with hands raised", "Repeats SWOT hype slogans", "Bans critical feedback till launch"], "correct_index": 0, "explanation": "Prospective hindsight breaks loyalty hesitation cleanly—inviting smart critique before irreversible damage happens."},
]

LOGIC_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "log-rub-1", "unit_id": "log1-propositions", "topic": "Exposing the Converse Fallacy", "prompt": "Suppose *'If server RAM overflows (`P`), app latency spikes (`Q`).'* Today latency spiked (`Q`). Why is claiming *'Therefore RAM definitely overflowed (`P`)!'* a classic logical fallacy?", "rubric_criteria": ["Name **Affirming the Consequent / Converse Fallacy** cleanly", "Explain `P -> Q` allows OTHER independent causes (`disk stall, network drop`) to make `Q` true while `P` stays false", "Contrast valid **Contrapositive** (`if latency normal ~Q -> RAM didn't overflow ~P`)"], "model_answer": "Claiming `Q => P` commits the Converse Fallacy (Affirming the Consequent): a database lock, GC pause, or packet drop could spike latency cleanly even with plenty of free RAM! What DOES follow validly is the Contrapositive: if latency stayed rock-solid (`~Q`), RAM could not have overflowed (`~P`)."},
    {"id": "log-rub-2", "unit_id": "log2-fallacies", "topic": "Distinguishing Validity vs. Soundness", "prompt": "Why can two completely opposite policy arguments BOTH be deductively **valid**, yet at most one be **sound**?", "rubric_criteria": ["Define **Validity** cleanly as conditional structural preservation (`if premises held, conclusion follows`)", "Define **Soundness** requiring BOTH valid form AND factually true premises", "Connect checking underlying evidence before accepting any airtight chain"], "model_answer": "Validity only guarantees conclusions follow *if* starting premises are true—so contradictory starting assumptions cleanly yield opposite valid chains. Soundness demands auditing factual truth in the premises themselves so only truth-grounded logic holds up."},
    {"id": "log-rub-3", "unit_id": "log3-causation", "topic": "Fork Confounder vs. Collider Selection Trap", "prompt": "Why is controlling for Age helpful when studying Coffee vs Heart Risk (`Fork Confounder`), yet selecting patients exclusively inside an ICU (`Collider`) creates fake protective links between Smoking and Kidney Disease?", "rubric_criteria": ["Identify Age as shared upstream **Fork** causing both coffee habits and heart risk—controlling breaks bias", "Identify ICU admission as shared downstream **Collider** triggered by multiple severe illnesses (`Berkson's paradox`)", "Explain conditioning on shared effect forces negative trade-off among admitted survivors cleanly"], "model_answer": "Age sits upstream causing both variables (`Fork`), so stratifying by age isolates true coffee effects cleanly. Conversely, severe Smoking OR Kidney failure both send people to the ICU (`Collider`): among ICU patients without Kidney failure, Smoking must explain why they landed there, creating spurious negative correlation!"},
    {"id": "log-rub-4", "unit_id": "log4-simpson", "topic": "Resolving Simpson's Paradox Weights", "prompt": "Why can Clinic B beat Clinic A on Mild cases AND beat Clinic A on Critical cases cleanly, yet have a LOWER total survival percentage?", "rubric_criteria": ["Identify confounding case-severity mix weighting pooled totals unevenly", "Show how Clinic B taking 85% critical patients drags its weighted average below Clinic A's 85% easy mild pool", "Conclude subgroup-stratified comparisons dictate true causal performance cleanly"], "model_answer": "Total pooled survival averages across unequal mixes of easy vs hard patients. If Clinic B gets routed almost all life-threatening traumas (`~60%` baseline) while Clinic A treats mostly mild sprains (`~92%` baseline), Clinic B outperforms inside BOTH severity groups yet reports lower pooled overall numbers—Simpson's Paradox!"},
    {"id": "log-rub-5", "unit_id": "log5-falsify", "topic": "Falsifiability & Likelihood Ratios", "prompt": "A horoscopist explains every surprise afterward cleanly ('Mars retrograde explains delays, OR if smooth, Jupiter balanced Mars!'). Why does Karl Popper call this non-scientific?", "rubric_criteria": ["Identify **Unfalsifiability**: post-hoc escapes ensure NO possible outcome contradicts the claim", "Connect Bayesian **Likelihood Ratio ≈ 1**: prediction assigns identical comfort to contradictory events", "Explain genuine theories stick their neck out cleanly risking refutation"], "model_answer": "A claim flexible enough to celebrate BOTH success AND failure predicts nothing cleanly (`Likelihood Ratio = 1`). Popper showed knowledge grows strictly from risky theories naming concrete observable conditions under which they'd admit being wrong."},
    {"id": "log-rub-6", "unit_id": "log6-calibration", "topic": "Pre-Mortem & Calibration Hygiene", "prompt": "Explain cleanly how combining Fermi order-of-magnitude checks (`10× sanity bounds`), Brier odds calibration, and a Pre-Mortem reduces costly real-world blunders.", "rubric_criteria": ["Show Fermi math catches `100×` spreadsheet/hype nonsense quickly", "Show calibrated odds express nuanced uncertainty instead of false 100% certainties", "Show Pre-Mortems counter optimism bias by normalizing critique before commitment"], "model_answer": "Fermi bounds filter out physically impossible budgets (`wrong by 100×`) in 30 seconds; calibrated probabilities (`75% vs 99%`) preserve intellectual honesty for contingency buffers; and Pre-Mortems make doubting plans safe before resources lock in!"},
]

LOGIC_ATLAS: dict[str, Any] = {
    "formal": [
        {"concept": "Implication Equivalence", "spec": "`P -> Q  ≡  ~Q -> ~P` (Contrapositive)", "intuition": "Never swap straight to Converse `Q -> P`; different causes can share identical symptoms!"},
        {"concept": "De Morgan Negation", "spec": "`!(A && B) ≡ !A || !B`", "intuition": "Flipping `AND <-> OR` distributes `NOT` cleanly across Boolean conditions."},
        {"concept": "Validity vs. Soundness", "spec": "Sound = Valid Structure + True Premises", "intuition": "A brilliant deductive engine still outputs garbage if starting assumptions fail truth checks."},
    ],
    "causality": [
        {"concept": "Fork Confounder (`X <- Z -> Y`)", "spec": "Control for `Z` to block fake bias", "intuition": "Adjusting for Summer Heat eliminates spurious Ice Cream <-> Drowning correlation cleanly."},
        {"concept": "Collider (`X -> Z <- Y`)", "spec": "Do NOT control/filter on shared `Z`!", "intuition": "Filtering strictly onto ICU patients or winners invents fake negative tradeoffs (`Berkson bias`)."},
        {"concept": "Simpson's Paradox", "spec": "Subgroup winners invert in pooled sum", "intuition": "Compare strictly within balanced severity/weight strata rather than lopsided totals cleanly."},
    ],
    "glossary": [
        {"term": "Implication (`P -> Q`)", "category": "Unit 1 · Propositional", "definition": "Logical conditional false ONLY when sufficient cause `P` holds True while necessary outcome `Q` fails False."},
        {"term": "Contrapositive (`~Q -> ~P`)", "category": "Unit 1 · Propositional", "definition": "Exact logically equivalent reformulation flipping both order and negation of an `If P then Q` rule."},
        {"term": "Converse Error (Affirming Consequent)", "category": "Unit 1 · Propositional", "definition": "Fallacy assuming `Q` proves `P` despite multiple independent pathways capable of producing `Q`."},
        {"term": "De Morgan's Laws", "category": "Unit 1 · Propositional", "definition": "Symmetry transforming negated conjunctions/disjunctions cleanly: `!(A&&B) = !A||!B` and `!(A||B) = !A&&!B`."},
        {"term": "Deductive Validity", "category": "Unit 2 · Arguments", "definition": "Structural guarantee that IF all premises hold true, conclusion MUST follow unavoidably."},
        {"term": "Soundness", "category": "Unit 2 · Arguments", "definition": "Gold standard holding strictly when an argument is BOTH deductively valid AND starts from true premises."},
        {"term": "False Dilemma", "category": "Unit 2 · Arguments", "definition": "Manipulative fallacy shrinking multi-option choices falsely down to two extreme alternatives."},
        {"term": "Causal DAG", "category": "Unit 3 · Causality", "definition": "Directed Acyclic Graph drawing explicit cause -> effect arrows (`Pearl`) to choose valid controls cleanly."},
        {"term": "Fork Confounder (`X <- Z -> Y`)", "category": "Unit 3 · Causality", "definition": "Common upstream cause creating non-causal correlation until properly conditioned/adjusted."},
        {"term": "Collider Bias (`X -> Z <- Y`)", "category": "Unit 3 · Causality", "definition": "Spurious correlation manufactured whenever analysis filters onto a shared downstream consequence."},
        {"term": "Chain Mediator (`X -> M -> Y`)", "category": "Unit 3 · Causality", "definition": "Intermediate causal mechanism transmitting effect cleanly—over-controlling it hides real causes."},
        {"term": "Simpson's Paradox", "category": "Unit 4 · Paradoxes", "definition": "Statistical trend reversal where Option B wins every uniform subgroup yet loses pooled totals due to unequal case weights."},
        {"term": "Survivorship Bias", "category": "Unit 4 · Paradoxes", "definition": "Distortion caused by observing visible survivors while missing invisible dropped/crashed cases (`Wald bombers`)."},
        {"term": "Denominator Blindness", "category": "Unit 4 · Paradoxes", "definition": "Counting shocking numerator incidents cleanly while ignoring baseline exposure volume."},
        {"term": "Falsifiability", "category": "Unit 5 · Epistemology", "definition": "Karl Popper's criterion demanding theories risk concrete observable predictions that could refute them."},
        {"term": "Likelihood Ratio", "category": "Unit 5 · Epistemology", "definition": "Diagnostic strength comparing `P(Data | Theory A) / P(Data | Theory B)`—`1.0` adds zero information."},
        {"term": "Occam's Razor", "category": "Unit 5 · Epistemology", "definition": "Preference for simplest hypotheses carrying fewest ad-hoc epicycles when predictions match equally."},
        {"term": "Calibration (Brier)", "category": "Unit 6 · Decisions", "definition": "Degree to which stated probability percentages (`70%`) match true long-run empirical hit frequencies."},
        {"term": "Fermi Estimation", "category": "Unit 6 · Decisions", "definition": "Factoring rough physical quantities to pin answers within factors of 10 cleanly in seconds."},
        {"term": "Pre-Mortem", "category": "Unit 6 · Decisions", "definition": "Prospective hindsight exercise imagining future failure before launch to uncover suppressed risks early."},
    ],
}

LOGIC_SRS_CARDS: list[dict[str, str]] = [
    {"id": "log-srs-01", "unit_id": "log1-propositions", "topic": "Contrapositive Rule", "difficulty": "core", "card_type": "rule", "front": "What statement shares 100% IDENTICAL truth values across all 4 rows with `'If P, then Q'` (`P -> Q`)?", "back": "Its **Contrapositive: `'If NOT Q, then NOT P'`** (`~Q -> ~P`)—NEVER the Converse (`Q -> P`)!", "hint": "Flip AND negate both sides.", "formula_or_smiles": "(P -> Q) <=> (~Q -> ~P)"},
    {"id": "log-srs-02", "unit_id": "log1-propositions", "topic": "When Implication Breaks", "difficulty": "core", "card_type": "formula", "front": "Out of the 4 Boolean cases (`TT, TF, FT, FF`), WHICH SINGLE ROW breaks `'If P, then Q'` (`False`)?", "back": "ONLY **`P = True` combined with `Q = False`**! (`Promise kept unless P happens and Q fails!`).", "hint": "Broken promise test.", "formula_or_smiles": "False ONLY at (T, F)"},
    {"id": "log-srs-03", "unit_id": "log1-propositions", "topic": "De Morgan Symmetry", "difficulty": "core", "card_type": "formula", "front": "Simplify `NOT (fast AND cheap)` cleanly using De Morgan's Law.", "back": "**`(NOT fast) OR (NOT cheap)`** — negating an `AND` flips straight into an `OR`!", "hint": "Distribute NOT, flip op.", "formula_or_smiles": "!(A && B) = !A || !B"},
    {"id": "log-srs-04", "unit_id": "log1-propositions", "topic": "Necessary vs Sufficient", "difficulty": "core", "card_type": "distinction", "front": "If `Rain -> Wet Street`, clarify cleanly which condition is **Sufficient** and which is **Necessary**.", "back": "Rain is **Sufficient** (guarantees wetness), while Wetness is **Necessary** (must hold whenever rain occurs—though sprinklers can also wet streets!).", "hint": "Cause sufficient, effect necessary.", "formula_or_smiles": "P sufficient; Q necessary"},
    {"id": "log-srs-05", "unit_id": "log2-fallacies", "topic": "Valid vs Sound", "difficulty": "core", "card_type": "distinction", "front": "How can an argument be 100% logically **Valid** yet completely **Unsound**?", "back": "Validity measures structure only (`conclusion follows if premises hold`); **Soundness** ALSO requires factually TRUE starting premises!", "hint": "True input check.", "formula_or_smiles": "Sound = Valid + True Premises"},
    {"id": "log-srs-06", "unit_id": "log2-fallacies", "topic": "Converse Fallacy Spotter", "difficulty": "core", "card_type": "concept", "front": "'If infected with rare virus X, patient runs fever. Sam has fever -> Sam has virus X.' Name this error!", "back": "**Affirming the Consequent (`Converse Fallacy`)**—colds, flu, and sepsis ALSO trigger fever cleanly!", "hint": "Multiple alternative causes.", "formula_or_smiles": "Q true !=> P unique cause"},
    {"id": "log-srs-07", "unit_id": "log2-fallacies", "topic": "False Dilemma Counter", "difficulty": "core", "card_type": "concept", "front": "How do you dismantle a **False Dilemma** (`'Either shut down all cars or kids breathe poison'`) smoothly?", "back": "Surface concrete overlooked middle options cleanly (`cleaner catalytic standards, electric buses, congestion tolls`)!", "hint": "Hunt missing middle.", "formula_or_smiles": "Expose hidden option C"},
    {"id": "log-srs-08", "unit_id": "log2-fallacies", "topic": "Motte-and-Bailey Defense", "difficulty": "stretch", "card_type": "concept", "front": "Spot **Motte-and-Bailey** arguing: defending wild bold claim `X`, then retreating to boring platitude `Y` when challenged.", "back": "Pin down the exact substantive claim at stake cleanly instead of letting critics blur radical assertions into obvious truisms!", "hint": "Retreat from castle to modest yard.", "formula_or_smiles": "Pin exact thesis scope"},
    {"id": "log-srs-09", "unit_id": "log3-causation", "topic": "Fork Confounder Fix", "difficulty": "core", "card_type": "concept", "front": "In a **Fork Confounder** (`Z -> X` and `Z -> Y`, e.g., Summer Heat -> Ice Cream & Drownings), how do you erase spurious bias?", "back": "**Condition / Control on `Z`** (compare July pools directly against July pools cleanly)!", "hint": "Block shared upstream root.", "formula_or_smiles": "Control Z closes Fork"},
    {"id": "log-srs-10", "unit_id": "log3-causation", "topic": "Collider Bias Paradox", "difficulty": "stretch", "card_type": "concept", "front": "In a **Collider** (`Talent -> Fame <- Looks`), what happens if you analyze ONLY famous stars (`condition on Fame`)?", "back": "Conditioning on a Collider **CREATES FAKE CORRELATION** (`e.g., negative slope between looks and talent`) where ZERO existed across humanity!", "hint": "Do NOT adjust colliders!", "formula_or_smiles": "Condition Collider => Opens Bias"},
    {"id": "log-srs-11", "unit_id": "log3-causation", "topic": "Why RCTs Prove Causation", "difficulty": "core", "card_type": "concept", "front": "On a Causal DAG, how does a Randomized Controlled Trial (`coin-flip treatment`) defeat hidden confounders you haven't even named yet?", "back": "Random coin assignment cuts EVERY incoming arrow into Treatment cleanly—guaranteeing groups balance both known and unknown confounders!", "hint": "Cut incoming arrows.", "formula_or_smiles": "Randomization removes confounders"},
    {"id": "log-srs-12", "unit_id": "log3-causation", "topic": "Mediator Over-Control", "difficulty": "stretch", "card_type": "concept", "front": "Testing if smoking causes heart attacks (`Smoke -> Artery Plaque -> Heart Attack`), why shouldn't you adjust away `Artery Plaque`?", "back": "Plaque is a **Chain Mediator** along the exact causal path—controlling it blocks seeing smoking's true total harm cleanly!", "hint": "Don't control mediators.", "formula_or_smiles": "Keep Chain X -> M -> Y open"},
    {"id": "log-srs-13", "unit_id": "log4-simpson", "topic": "Simpson's Paradox Essence", "difficulty": "core", "card_type": "concept", "front": "How can Treatment B beat A inside BOTH Mild (`96% > 92%`) and Severe (`60% > 50%`) cases, yet trail A pooled overall?", "back": "If B got assigned mostly high-mortality Severe patients while A got mostly easy Mild cases, **unbalanced subgroup weights** invert the pooled average cleanly!", "hint": "Disaggregate confounded weights.", "formula_or_smiles": "Check severity weights first"},
    {"id": "log-srs-14", "unit_id": "log4-simpson", "topic": "Wald Bomber Survivorship Lesson", "difficulty": "core", "card_type": "concept", "front": "Why did Abraham Wald armor bomber **engines** (`with ZERO visible bullet marks on survivors`) rather than wings (`peppered with holes`)?", "back": "**Survivorship Bias**: planes taking engine hits crashed out at sea (`missing denominator`)—only resilient wing hits made it home!", "hint": "Ask where missing cases went.", "formula_or_smiles": "Check unseen crashed pool"},
    {"id": "log-srs-15", "unit_id": "log4-simpson", "topic": "Berkson Selection Distortion", "difficulty": "stretch", "card_type": "concept", "front": "Why do college admissions or hospital samples often show weird negative correlations between positive traits (`sports vs academics`)?", "back": "**Collider selection**: scoring high in EITHER gets you admitted cleanly—lowering the other trait needed inside the admitted club!", "hint": "Club gate creates inverse illusion.", "formula_or_smiles": "Admission = Collider gate"},
    {"id": "log-srs-16", "unit_id": "log4-simpson", "topic": "Denominator Verification", "difficulty": "core", "card_type": "rule", "front": "'City X doubled ER bike visits this year -> cycling grew 2× deadlier!' What mandatory denominator must check first?", "back": "Total miles/trips cycled! If ridership tripled (`3×`), per-mile injury risk actually DROPPED cleanly by `~33%`!", "hint": "Always divide by exposure.", "formula_or_smiles": "Rate = Events / Exposure"},
    {"id": "log-srs-17", "unit_id": "log5-falsify", "topic": "Popper Falsifiability Test", "difficulty": "core", "card_type": "rule", "front": "Before praising any explanatory theory cleanly, what single razor question exposes unfalsifiable fluff?", "back": "**'What concrete observable experiment, if it turned out the opposite way, would actually convince you the theory is FALSE?'**", "hint": "Name a test that can fail.", "formula_or_smiles": "Test must risk refutation"},
    {"id": "log-srs-18", "unit_id": "log5-falsify", "topic": "Bayesian Diagnostic Weight", "difficulty": "core", "card_type": "formula", "front": "Why does finding `'a wet sidewalk'` prove almost nothing (`L ≈ 1`) between Sprinklers vs Rain unless you know baseline probabilities?", "back": "Both `Sprinklers` and `Rain` produce wet concrete cleanly—only evidence skewed heavily toward ONE theory (`Likelihood Ratio >> 1`) updates odds!", "hint": "Compare P(E|H1) vs P(E|H2).", "formula_or_smiles": "LR = P(E|H) / P(E|~H)"},
    {"id": "log-srs-19", "unit_id": "log5-falsify", "topic": "Occam's Razor Intuition", "difficulty": "core", "card_type": "concept", "front": "Between two models fitting today's data equally cleanly, why bet first on the simpler model with fewer arbitrary knobs (`Occam`)?", "back": "Simpler theories spread prior odds tightly onto narrow risky predictions (higher `Bayes factor` when confirmed & less `ML` overfitting!).", "hint": "Fewer free parameters.", "formula_or_smiles": "Parsimony beats Overfitting"},
    {"id": "log-srs-20", "unit_id": "log5-falsify", "topic": "No-Free-Lunch Overfit Guard", "difficulty": "core", "card_type": "concept", "front": "Why does tweaking an explanation *after* seeing data cleanly lose predictive credit vs pre-registered predictions?", "back": "Post-hoc parameter tuning always overfits random noise cleanly—pre-stated predictions prevent fooling ourselves!", "hint": "Cross-links ML overfitting.", "formula_or_smiles": "Out-of-sample test wins"},
    {"id": "log-srs-21", "unit_id": "log6-calibration", "topic": "Calibrated 70% Odds", "difficulty": "core", "card_type": "definition", "front": "What does true **Probabilistic Calibration** require when someone predicts `80%` likelihood across 50 events?", "back": "Events actually occur right near `~80%` (`~40 / 50`) cleanly—NOT `50%` (overconfident) or `98%` (underconfident)!", "hint": "Confidence matches hit rate.", "formula_or_smiles": "Forecast % == Realized Freq %"},
    {"id": "log-srs-22", "unit_id": "log6-calibration", "topic": "Fermi Order-of-Magnitude Check", "difficulty": "core", "card_type": "concept", "front": "How does **Fermi Estimation** verify bold numeric claims in 20 seconds without spreadsheets?", "back": "Multiply rough factor bounds cleanly (`e.g. 300M people × 0.3 cars / 25 mpg`) catching absurd `100×` decimal errors instantly!", "hint": "Powers of 10 sanity.", "formula_or_smiles": "Catch 10x-100x errors fast"},
    {"id": "log-srs-23", "unit_id": "log6-calibration", "topic": "Gary Klein Pre-Mortem", "difficulty": "core", "card_type": "rule", "front": "Describe the 5-minute **Pre-Mortem** technique catching fatal project flaws BEFORE launch.", "back": "Gather the team and state: *'Crystal ball says our launch failed miserably in 12 months—spend 5 minutes writing why!'*", "hint": "Assume failure prospectively.", "formula_or_smiles": "Prospective Hindsight => Candor"},
    {"id": "log-srs-24", "unit_id": "log6-calibration", "topic": "CogWorks Critical Synthesis", "difficulty": "core", "card_type": "concept", "front": "How do **Logic**, **ProbStats**, **CogPsych**, and **Rhetoric** combine into resilient real-world thinking?", "back": "Logic checks structure & causality, ProbStats scales base rates, CogPsych spots framing/anchors, and Rhetoric communicates cleanly without fluff!", "hint": "Complete Core Ideas loop.", "formula_or_smiles": "Logic + Stats + Psych + Rhetoric"},
]


def get_full_logic_curriculum() -> dict[str, Any]:
    """Return full public Formal Logic, Causal Reasoning & Critical Thinking curriculum payload."""
    return {
        "factory_id": "logic",
        "title": "Formal Logic, Causal Reasoning & Critical Thinking",
        "subtitle": "Truth Tables, Contrapositives, Causal DAGs, Simpson's Paradox, Falsifiability & Calibration",
        "units": LOGIC_UNITS,
        "labs": LOGIC_LABS,
        "quiz_questions": LOGIC_QUIZ_QUESTIONS,
        "rubric_challenges": LOGIC_RUBRIC_CHALLENGES,
        "atlas": LOGIC_ATLAS,
        "glossary": LOGIC_ATLAS["glossary"],
    }
