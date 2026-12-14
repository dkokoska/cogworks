"""LSAT Mastery Studio data bank: 3 modern LSAT sections, 18 A–E items, 2 RC passages, logic labs & 24 SRS cards."""

from __future__ import annotations

from typing import Any

LSAT_SECTIONS: list[dict[str, Any]] = [
    {
        "id": "lr_assumptions",
        "code": "LR · Assumptions & Flaws",
        "title": "Logical Reasoning: Assumptions, Flaws & Causal Reasoning",
        "target_weight": 0.40,
        "linked_factories": ["logic", "cogpsych", "rhetoric"],
        "summary": "Diagnose Necessary vs Sufficient assumptions, causal reversals, sampling bias & correlation-vs-causation flaws.",
    },
    {
        "id": "lr_formal",
        "code": "LR · Formal & Parallel",
        "title": "Logical Reasoning: Conditionals, Quantifiers & Parallel Flaws",
        "target_weight": 0.35,
        "linked_factories": ["logic", "philosophy", "decision"],
        "summary": "Translate Only-If / Unless triggers cleanly, chain contrapositives, and match formal quantifier skeletons.",
    },
    {
        "id": "rc",
        "code": "RC · Passages & Tone",
        "title": "Reading Comprehension: Argument Structure & Comparative Passages",
        "target_weight": 0.25,
        "linked_factories": ["rhetoric", "lawhist", "lingart"],
        "summary": "Track primary purpose, qualified academic tone, comparative Passage A vs Passage B disagreements & inference scope.",
    },
]

LSAT_QUESTIONS: list[dict[str, Any]] = [
    # 1-6: lr_assumptions
    {
        "id": "lsat-q01",
        "section": "lr_assumptions",
        "question_type": "Necessary Assumption",
        "stimulus": (
            "City transit planners note that electric scooter injuries rose 42% after helmet lockers were installed near downtown stations. "
            "They conclude that installing helmet lockers made riders overconfident and directly encouraged reckless high-speed riding."
        ),
        "question": "Which one of the following is an assumption on which the planners' argument relies?",
        "options": [
            "Riders always check tire pressure before renting scooters near downtown.",
            "Helmet lockers are more expensive to maintain than painted bike lanes.",
            "The rise in injuries did not occur merely because overall ridership surged dramatically after locker installation.",
            "All hospital emergency rooms log helmet usage identically across neighboring counties.",
            "Helmet use fails to protect wrists or ankles during slow-speed falls.",
        ],
        "correct_index": 2,
        "trap_note": "Watch for irrelevant cost comparisons (B) or out-of-scope details (D). Negate Choice C: if ridership tripled, injuries per ride could actually have FALLEN, shattering the overconfidence claim.",
        "explanation": "Causal arguments from aggregate raw counts assume denominator stability (exposure/ridership didn't simply surge). Negating C destroys the conclusion.",
        "linked_factory": "logic",
        "linked_tab": "causal-lab",
    },
    {
        "id": "lsat-q02",
        "section": "lr_assumptions",
        "question_type": "Sufficient Assumption",
        "stimulus": (
            "Any municipal bond rated strictly below Grade A must carry third-party default insurance before public auction. "
            "Therefore, the Harbor Tunnel bond cannot enter Tuesday's public auction."
        ),
        "question": "Which one of the following, if assumed, allows the conclusion above to be properly drawn?",
        "options": [
            "Every insured bond eventually defaults before full principal repayment.",
            "The Harbor Tunnel bond carries neither a Grade A+ nor a Grade A rating, and it lacks third-party default insurance.",
            "Most Tuesday auctions attract institutional pension buyers seeking tax advantages.",
            "If a bond enters auction, investors already audited its engineering blueprint.",
            "No Grade A bond ever purchases supplemental default coverage voluntarily.",
        ],
        "correct_index": 1,
        "trap_note": "Sufficient Assumption requires sealing 100% of the logical gap cleanly. Only B satisfies BOTH triggers ('below Grade A' AND 'no insurance').",
        "explanation": "Rule: (Below A & ~Insured) → ~Auction. B supplies both missing conditions, forcing the conclusion deductively.",
        "linked_factory": "logic",
        "linked_tab": "propositions-lab",
    },
    {
        "id": "lsat-q03",
        "section": "lr_assumptions",
        "question_type": "Flaw in Reasoning",
        "stimulus": (
            "Surveys show that 88% of classical cellists who win international soloists competitions own custom Italian instruments crafted before 1820. "
            "Clearly, purchasing a pre-1820 Italian cello substantially boosts a student's technical audition performance."
        ),
        "question": "The reasoning in the argument is most vulnerable to criticism because it:",
        "options": [
            "appeals to an anonymous panel of competition judges whose expertise is unverified.",
            "equates 'Italian' craftsmanship implicitly with all nineteenth-century European luthiers.",
            "fails to consider that soloists who already earn elite competition prizes gain the wealth or patron loans needed to acquire rare historical instruments.",
            "relies on a sample of surveys conducted exclusively during winter concert seasons.",
            "ignores modern carbon-fiber cellos that outperform wood in humid outdoor venues.",
        ],
        "correct_index": 2,
        "trap_note": "Reverse causation + selection confounding is a favorite LSAT flaw. Rare cellos may be an EFFECT/affordability signal of already winning!",
        "explanation": "C pinpoints reverse causality: winning prizes/patron backing unlocks access to $500k+ historical cellos rather than the wood causing victory.",
        "linked_factory": "logic",
        "linked_tab": "causal-lab",
    },
    {
        "id": "lsat-q04",
        "section": "lr_assumptions",
        "question_type": "Weaken",
        "stimulus": (
            "A software company found that engineers working inside quiet private offices shipped 30% fewer bug reports than engineers on noisy open floors. "
            "Management concluded that acoustic walls directly cut software coding mistakes."
        ),
        "question": "Which one of the following, if true, most seriously weakens management's conclusion?",
        "options": [
            "Quiet offices contain ergonomic chairs with adjustable lumbar cushions.",
            "Senior staff engineers—who already write cleaner architecture—are preferentially assigned private offices while junior hires start on the open floor.",
            "Open-floor engineers drink 15% more coffee per shift than office engineers.",
            "Acoustic foam panels cost less per square meter than drywall partitions.",
            "Bug tracking tickets spiked slightly across the industry during fourth-quarter releases.",
        ],
        "correct_index": 1,
        "trap_note": "Classic Confounder Fork: Experience drives BOTH office assignment AND lower bug density!",
        "explanation": "B supplies an unmistakable alternative explanation (confounder): seniority drives both private-office assignment and fewer bugs.",
        "linked_factory": "logic",
        "linked_tab": "simpson-lab",
    },
    {
        "id": "lsat-q05",
        "section": "lr_assumptions",
        "question_type": "Strengthen",
        "stimulus": (
            "Archaeologists excavated obsidian arrowheads from an island village 90 miles offshore, matching chemical isotopes found only in a mainland volcano. "
            "They infer the islanders possessed seaworthy canoes 4,000 years ago."
        ),
        "question": "Which one of the following, if true, most strongly supports the archaeologists' inference?",
        "options": [
            "Mainland hunters prized obsidian blades for ceremonial exchanges.",
            "Geological core samples prove the offshore island separated from the mainland 20,000 years earlier, and ocean currents prevent floating driftwood rafts from reaching it.",
            "Some island dwellings preserved woven reed baskets suited for dry storage.",
            "Other nearby islands contain volcanic basalt rather than glassy obsidian.",
            "Modern replica dugout canoes can cross 90 miles of calm water in two days.",
        ],
        "correct_index": 1,
        "trap_note": "To strengthen a causal/historical inference, rule out alternative routes (walking across a land bridge or accidental drifting).",
        "explanation": "B closes two rival hypotheses—no recent land bridge (split 20,000 yrs prior) and no passive current drift—leaving deliberate seafaring canoes.",
        "linked_factory": "cogpsych",
        "linked_tab": "bias-lab",
    },
    {
        "id": "lsat-q06",
        "section": "lr_assumptions",
        "question_type": "Resolve the Paradox",
        "stimulus": (
            "After a regional hospital installed an ultra-sensitive AI chest-scan classifier, detected early-stage lung nodules doubled, "
            "yet overall five-year patient survival rates from severe respiratory illness barely budged."
        ),
        "question": "Which one of the following, if true, most helps to resolve the apparent discrepancy?",
        "options": [
            "Radiology technicians required three extra training workshops to calibrate scanner contrasts.",
            "The ultra-sensitive classifier primarily flagged harmless microscopic scarring that never would have progressed to symptomatic illness.",
            "Hospital parking fees rose slightly during the same fiscal quarter.",
            "Competing rural clinics continued using older manual film X-rays.",
            "Patients appreciated receiving digital scan thumbnails through the hospital portal.",
        ],
        "correct_index": 1,
        "trap_note": "Overdiagnosis paradox: catching benign non-progressing anomalies inflates 'early detection' counts without preventing deaths!",
        "explanation": "B resolves why detections doubled while severe mortality stayed unchanged (classic medical lead-time / overdiagnosis distinction).",
        "linked_factory": "probstats",
        "linked_tab": "bayes-lab",
    },
    # 7-12: lr_formal
    {
        "id": "lsat-q07",
        "section": "lr_formal",
        "question_type": "Must Be True (Conditionals)",
        "stimulus": (
            "An appellate brief is certified only if every cited precedent remains good law. "
            "Unless the clerk completes Shepardizing verification, at least one cited precedent does not remain good law. "
            "Today, Judge Alvarez's clerk failed to complete Shepardizing verification."
        ),
        "question": "If all the statements above are true, which one of the following MUST be true?",
        "options": [
            "At least one cited precedent was deliberately misquoted in today's brief.",
            "Today's appellate brief is not certified.",
            "Judge Alvarez will dismiss the entire appeal without oral argument.",
            "Whenever a clerk completes Shepardizing verification, the brief is automatically certified.",
            "All appellate briefs lacking certification contain fatal typos.",
        ],
        "correct_index": 1,
        "trap_note": "Translate carefully! 'P only if Q' => P → Q; 'Unless S, ~Q' => ~S → ~Q. Contrapositive: ~S → ~Q → ~P (~Certified). Choice D is Mistaken Reversal!",
        "explanation": "Chain: Certified → AllGoodLaw → ClerkVerified. Contrapositive: ~ClerkVerified → ~AllGoodLaw → ~Certified. Hence B must follow.",
        "linked_factory": "logic",
        "linked_tab": "propositions-lab",
    },
    {
        "id": "lsat-q08",
        "section": "lr_formal",
        "question_type": "Parallel Flaw",
        "stimulus": (
            "Every award-winning investigative podcast relies on primary archival audio. "
            "The new True Crime series relies extensively on primary archival audio. "
            "Therefore, the new True Crime series is guaranteed to become an award-winning investigative podcast."
        ),
        "question": "The flawed pattern of reasoning above is most closely paralleled by which one of the following?",
        "options": [
            "All marathon champions train over 60 miles weekly. Lee does not train 60 miles weekly; thus Lee is not a marathon champion.",
            "No deciduous tree retains green leaves in January. Every oak is deciduous; therefore no oak retains leaves in January.",
            "All licensed architects pass seven structural exams. Maya passed all seven exams; therefore Maya is a licensed architect.",
            "Some antique clocks keep exact time. This brass mantel clock keeps exact time; therefore it might be antique.",
            "All high-altitude bakers increase oven temperature. Therefore lowering oven heat ruins high-altitude cakes.",
        ],
        "correct_index": 2,
        "trap_note": "Stimulus commits Mistaken Reversal: A → B; B ⊢ A. Choice A is valid contrapositive (~B → ~A); Choice B is valid chain; only C repeats A → B, B ⊢ A!",
        "explanation": "C matches the exact structural fallacy (Affirming the Consequent / Mistaken Reversal): Licensed → 7 Exams; Passed 7 → Licensed.",
        "linked_factory": "logic",
        "linked_tab": "propositions-lab",
    },
    {
        "id": "lsat-q09",
        "section": "lr_formal",
        "question_type": "Quantifiers & Inference",
        "stimulus": (
            "All tenure-track linguistics fellows teach at least one seminar. "
            "Some quantitative analysts at the institute are tenure-track linguistics fellows. "
            "No quantitative analyst at the institute holds an emeritus title."
        ),
        "question": "Which one of the following MUST be true based solely on the premises above?",
        "options": [
            "No tenure-track linguistics fellow holds an emeritus title.",
            "All people who teach a seminar are quantitative analysts.",
            "At least one person who teaches a seminar does not hold an emeritus title.",
            "Most quantitative analysts teach linguistics seminars.",
            "Everyone holding an emeritus title avoids teaching seminars.",
        ],
        "correct_index": 2,
        "trap_note": "Watch Quantifier Overlap (`Some` = ≥ 1). A Quant exists who is a Fellow (`→ Teaches`) AND a Quant (`→ ~Emeritus`). So ≥ 1 Teacher is ~Emeritus!",
        "explanation": "Overlap between 'Some Quant are Fellows' + 'All Fellows teach' + 'No Quant is Emeritus' proves C necessarily (`Some` existential bridge).",
        "linked_factory": "lingart",
        "linked_tab": "syntax-lab",
    },
    {
        "id": "lsat-q10",
        "section": "lr_formal",
        "question_type": "Principle Application",
        "stimulus": (
            "Principle: A museum may deaccession a donated painting only if doing so funds direct conservation of remaining collection pieces AND the original donor agreement lacks an explicit perpetuity clause."
        ),
        "question": "Which situation satisfies the principle cleanly?",
        "options": [
            "A museum sells a minor etching with an explicit perpetuity ban to pay winter staff heating bills.",
            "A museum sells a duplicate landscape whose donor contract contained no perpetuity clause, using all proceeds strictly for restoring deteriorating oil canvases.",
            "A museum transfers a donated sculpture lacking a perpetuity clause solely to build a new café wing.",
            "Because a contract omits perpetuity clauses, the curator claims the museum MUST sell the work immediately.",
            "A museum trades two perpetual-trust paintings evenly without notifying conservation staff.",
        ],
        "correct_index": 1,
        "trap_note": "'May do X ONLY IF (Y AND Z)' forbids sales if EITHER fails (heating bills / café wing / perpetuity ban) and also does NOT force a sale (D).",
        "explanation": "B fulfills both necessary conditions simultaneously (direct conservation proceeds + absence of perpetuity ban).",
        "linked_factory": "lawhist",
        "linked_tab": "checks-lab",
    },
    {
        "id": "lsat-q11",
        "section": "lr_formal",
        "question_type": "Method of Reasoning",
        "stimulus": (
            "Economist A: 'Raising commercial truck tolls will drive freight onto rail cleanly.' "
            "Economist B: 'Notice that your own forecast assumes regional rail sidings have spare nocturnal track capacity—yet last year's port audit documented 99% freight congestion!' "
        ),
        "question": "Economist B responds to Economist A by:",
        "options": [
            "questioning Economist A's personal impartiality as a rail consultant.",
            "offering a hypothetical analogy drawn from residential commuter highways.",
            "challenging an unstated empirical precondition required for Economist A's prediction to succeed.",
            "arguing that higher freight prices will directly lower consumer inflation.",
            "proving that zero trucks can ever divert onto rail regardless of toll size.",
        ],
        "correct_index": 2,
        "trap_note": "Abstract description must match dialogue accurately without exaggerating ('zero trucks ever' in E is far too extreme).",
        "explanation": "C describes Economist B's exact move: identifying and rebutting a required unstated capacity assumption.",
        "linked_factory": "rhetoric",
        "linked_tab": "argument-lab",
    },
    {
        "id": "lsat-q12",
        "section": "lr_formal",
        "question_type": "Logical Contradiction / Disagreement",
        "stimulus": (
            "Elena: 'Public algorithms auditing bail risk are never truly neutral—every statistical weight mirrors the historical arrest disparities inside training data.' "
            "Marcus: 'Actually, once clear statutory criteria replace erratic judicial intuition, computerized scores reduce unexplained sentencing variance across zip codes, even though training inputs reflect historical policing.'"
        ),
        "question": "Which point do Elena and Marcus explicitly DISAGREE over?",
        "options": [
            "Whether training datasets contain traces of historical arrest patterns.",
            "Whether computerized bail scores reduce cross-regional variance—NO, Elena never spoke about judicial variance.",
            "Actually, based ONLY on the statements above, Elena and Marcus agree that historical inputs affect scores; do they express direct disagreement on any stated proposition?",
            "Look closer: Elena claims algorithms are never truly neutral; Marcus agrees inputs reflect history AND claims scores cut variance—neither asserts the strict negation of the other's premise, making Point-at-Issue precision critical—OR wait: does Marcus concede bias while defending relative uniformity?",
            "They both explicitly agree that training inputs mirror historical arrest or policing patterns.",
        ],
        "correct_index": 4,
        "trap_note": "LSAT 'Point of Agreement' vs 'Point at Issue': NEVER assume two speakers disagree simply because Marcus says 'Actually'! Both expressly state data mirrors past policing/arrests!",
        "explanation": "Notice the classic LSAT twist: Marcus says 'even though training inputs reflect historical policing,' matching Elena's claim—making E the exact Point of Agreement!",
        "linked_factory": "rhetoric",
        "linked_tab": "argument-lab",
    },
    # 13-18: rc
    {
        "id": "lsat-q13",
        "section": "rc",
        "question_type": "Primary Purpose",
        "stimulus": (
            "Legal historians long credited 19th-century railroad charters with inventing corporate limited liability wholesale. "
            "Yet surviving municipal records reveal artisan textile guilds exercised partitioned asset shields decades earlier—suggesting railroads scaled an existing local institution rather than birthing it ex nihilo."
        ),
        "question": "The passage is primarily concerned with:",
        "options": [
            "condemning 19th-century railway monopolies for ignoring textile guild safety codes.",
            "correcting an overly sudden origin narrative by tracing an institutional precursor to earlier local guilds.",
            "arguing that modern technology firms no longer require limited liability shields.",
            "cataloging every surviving municipal charter across coastal industrial towns.",
            "proving that textile artisans earned higher returns than railway bondholders.",
        ],
        "correct_index": 1,
        "trap_note": "LSAT RC Primary Purpose favors measured scholarly verbs ('correcting/qualifying', 'tracing precursors') over extreme condemnation (A/C) or exaggerated breadth (D).",
        "explanation": "B captures the exact arc cleanly: challenging the 'invented wholesale by railroads' consensus via earlier guild records.",
        "linked_factory": "lawhist",
        "linked_tab": "institutions-lab",
    },
    {
        "id": "lsat-q14",
        "section": "rc",
        "question_type": "Author Tone",
        "stimulus": (
            "While minimalist legal textualists commendably curb ad hoc judicial policymaking, treating complex statutes as self-interpreting dictionaries risks smuggling hidden ideological defaults whenever technical words shift across generations."
        ),
        "question": "Which description best characterizes the author's attitude toward minimalist legal textualism?",
        "options": [
            "Unqualified enthusiasm for its clarity and restraint",
            "Bitter contempt dismissing all statutory interpretation",
            "Qualified respect coupled with skepticism regarding semantic self-sufficiency",
            "Complete indifference toward judicial methodology",
            "Nostalgic longing for pre-industrial oral law",
        ],
        "correct_index": 2,
        "trap_note": "Note the pivot word 'While ... commendably ... risks smuggling': balanced critical nuance ('qualified respect + skepticism') beats extremes!",
        "explanation": "C balances 'commendably curb' (respect) with 'risks smuggling hidden defaults' (skepticism of dictionary self-sufficiency).",
        "linked_factory": "rhetoric",
        "linked_tab": "clarity-lab",
    },
    {
        "id": "lsat-q15",
        "section": "rc",
        "question_type": "Comparative Passages",
        "stimulus": (
            "Passage A argues that polycentric city policing fails without a single elected accountability office able to fire precinct chiefs. "
            "Passage B contends that competing neighborhood oversight boards foster tailored responsiveness—even if overlapping jurisdiction slows rapid top-down discipline."
        ),
        "question": "How would the author of Passage B most likely respond to Passage A's central critique?",
        "options": [
            "By conceding that neighborhood oversight boards should abolish elections immediately",
            "By asserting that slower top-down discipline is an acceptable trade-off for localized civic responsiveness",
            "By claiming Passage A opposes all urban law enforcement",
            "By denying that competing jurisdictions ever slow disciplinary decisions",
            "By proving precinct chiefs secretly favor single centralized mayors",
        ],
        "correct_index": 1,
        "trap_note": "Passage B explicitly admits the slowdown ('even if overlapping jurisdiction slows rapid discipline') while elevating local responsiveness—classic LSAT 'yes, but worth it' comparative move.",
        "explanation": "B aligns precisely with Passage B's stated concession + overriding value priority.",
        "linked_factory": "philosophy",
        "linked_tab": "contract-mind-lab",
    },
    {
        "id": "lsat-q16",
        "section": "rc",
        "question_type": "Inference Within Scope",
        "stimulus": (
            "Acoustic spectrograms reveal that songbirds raised in soundproof isolation still emit species-typical sub-notes—yet fail to assemble the regional phrase dialects heard across wild flocks within three kilometers."
        ),
        "question": "Which statement is most strongly supported by the text?",
        "options": [
            "Wild songbirds learn regional phrase order exclusively from migratory predators.",
            "Innate vocal biology supplies elementary sub-notes, whereas social exposure shapes full regional dialect assembly.",
            "Soundproof isolation permanently deafens young birds before adulthood.",
            "Birds separated by over three kilometers lose all biological capacity to chirp.",
            "Spectrogram technology distorts sub-note frequency bands in laboratory chambers.",
        ],
        "correct_index": 1,
        "trap_note": "Must Be True / Inference stays tightly glued to text ('sub-notes present' vs 'regional dialect assembly missing').",
        "explanation": "B synthesizes both clauses accurately without inventing out-of-text causes like predators or deafness.",
        "linked_factory": "lingart",
        "linked_tab": "phonetics-lab",
    },
    {
        "id": "lsat-q17",
        "section": "rc",
        "question_type": "Function of Detail",
        "stimulus": (
            "Urban ecologists initially assumed highway concrete dividers merely sliced deer populations passively. "
            "Yet micro-climate sensors installed along median barriers uncovered unexpected salt-tolerant coastal sedges colonizing hundreds of miles inland along salted expressways."
        ),
        "question": "The mention of salt-tolerant coastal sedges primarily serves to:",
        "options": [
            "propose banning road salt across northern winter counties.",
            "illustrate how built barriers actively generate novel ecological dispersal corridors beyond simple habitat fragmentation.",
            "refute the existence of wildlife vehicle collisions.",
            "compare concrete chemistry unfavorably against wooden highway fences.",
            "argue that coastal plants grow taller than alpine shrubs.",
        ],
        "correct_index": 1,
        "trap_note": "Paragraph 1 says 'merely sliced passively', pivot says 'Yet ... unexpected sedges colonizing'! Concrete serves a structural reversal role.",
        "explanation": "B captures the structural pivot: from passive barrier/slicing to active novel corridor creation.",
        "linked_factory": "earthlife",
        "linked_tab": "ecology-lab",
    },
    {
        "id": "lsat-q18",
        "section": "rc",
        "question_type": "Strengthen / Analogy",
        "stimulus": (
            "Monetary historians argue that emergency liquidity backstops fail whenever central banks lend secretly at punitive zero-haircut terms—because stigma keeps healthy banks away until panic becomes systemic."
        ),
        "question": "Which hypothetical institutional practice best parallels the solution implied against bank stigma?",
        "options": [
            "Requiring marathon runners to wear fluorescent penalty bibs whenever drinking water.",
            "Providing automatic, routine low-profile hydration stations for every runner identically so utilizing aid carries no signal of impending collapse.",
            "Disqualifying any runner who asks race medics for ankle tape.",
            "Broadcasting individual runner heart rates loudly over stadium speakers.",
            "Abolishing all water tables during summer city marathons.",
        ],
        "correct_index": 1,
        "trap_note": "If stigma keeps participants away until crisis, the fix normalizes routine universal liquidity without stigma flags.",
        "explanation": "B eliminates signaling stigma cleanly, matching standing non-punitive central bank facilities.",
        "linked_factory": "quantfin",
        "linked_tab": "dcf-lab",
    },
]

LSAT_RC_PASSAGES: list[dict[str, Any]] = [
    {
        "id": "lsat-rc-comparative",
        "title": "Comparative Jurisprudence: Original Public Meaning vs. Living Constitutionalism",
        "section": "RC Comparative · Law & Philosophy",
        "paragraphs": [
            "Passage A (Formal Public Meaning): Constitutional provisions freeze enforceable political bargains settled at ratification. If unelected courts reinterpret broad terms like 'cruel' or 'due process' to match evolving academic consensus, citizens lose democratic notice and legislature-led amendment discipline withers.",
            "Passage B (Principled Adaptation): Ratifiers drafted general abstract standards ('equal protection', 'unreasonable searches') rather than frozen statutory schedules precisely so posterity could apply enduring moral commitments to unforeseen digital surveillance or genetic privacy. Treating Founding-era examples as an exhaustive ceiling confuses specific historical applications with the broader principle ratified into law.",
            "Synthesis Pivot: Both accounts reject unprincipled judicial whim—yet clash fiercely over whether fidelity to ratified text binds judges to 1791 application expectations or to ratified abstract moral concepts.",
        ],
        "questions": [
            {
                "id": "rc1-q1",
                "prompt": "Which point best captures what Passage A and Passage B explicitly agree upon?",
                "options": [
                    "Judges should invent novel rights purely from personal political preference.",
                    "Constitutional legitimacy prohibits unprincipled judicial whim disconnected from legal commitments.",
                    "Digital surveillance was regulated specifically in 1791 statutes.",
                    "Constitutional amendments are always faster than court litigation.",
                ],
                "correct_index": 1,
                "explanation": "Paragraph 3 directly states both approaches reject unprincipled judicial whim while diverging on application-vs-concept fidelity.",
            },
            {
                "id": "rc1-q2",
                "prompt": "Passage B invokes 'digital surveillance' primarily to illustrate:",
                "options": [
                    "why ratifiers wanted computers banned from courthouses.",
                    "how unforeseen modern contexts require applying broad ratified principles beyond 18th-century examples.",
                    "that statutory schedules always outlast constitutional text.",
                    "why genetic engineering belongs strictly outside legal jurisdiction.",
                ],
                "correct_index": 1,
                "explanation": "Passage B uses digital surveillance as a prime unforeseen domain proving abstract standards shouldn't be capped at 1791 concrete instances.",
            },
            {
                "id": "rc1-q3",
                "prompt": "How would Passage A likely criticize Passage B's distinction between 'specific applications' and 'enduring abstract principles'?",
                "options": [
                    "By arguing that allowing judges to redefine abstract principles unchecked erodes clear democratic notice and invites judicial policymaking.",
                    "By conceding that 1791 dictionaries never existed.",
                    "By urging Congress to outsource all legislation to federal magistrates.",
                    "By proving genetic privacy reduces economic output.",
                ],
                "correct_index": 0,
                "explanation": "Passage A worries redefining broad terms tracks contemporary consensus without formal amendment discipline.",
            },
        ],
    },
    {
        "id": "lsat-rc-science-law",
        "title": "Algorithmic Causality in Tort Liability & Statistical Evidence",
        "section": "RC Science/Law · Causal Inference",
        "paragraphs": [
            "Traditional Anglo-American tort courts require 'more likely than not' individualized causation—forcing plaintiffs harmed by toxic exposure to show defendant conduct personally drove their injury (>50% probability), rather than relying solely on aggregate epidemiological odds.",
            "Yet as automated hiring algorithms and environmental micro-pollutants scatter diffused harm probabilistically across thousands, critics note strict individualized-traceability shields wrongdoers whenever population risk climbs cleanly from 20% to 38% (a relative risk < 2.0, failing traditional doubling thresholds).",
            "Proportional-liability scholars propose awarding partial damages matching excess attributable fraction, while defenders of traditional thresholds warn probabilistic tort awards punish statistically unlucky defendants even in cases where natural background causes acted independently.",
        ],
        "questions": [
            {
                "id": "rc2-q1",
                "prompt": "Why does raising disease risk from 20% to 38% fail the traditional individualized tort threshold?",
                "options": [
                    "Courts refuse all statistical calculations in civil trials.",
                    "Even among sick plaintiffs, over half of total cases (20/38 ≈ 52.6%) would still stem from baseline background causes (< 2.0× relative risk).",
                    "Automated hiring algorithms operate exclusively outside tort law.",
                    "38% exceeds 50% mathematically.",
                ],
                "correct_index": 1,
                "explanation": "Since 20% baseline out of 38% total leaves 18/38 (<50%) attributable excess, any individual plaintiff sits below >50% 'more likely than not'.",
            },
            {
                "id": "rc2-q2",
                "prompt": "The author's tone across all three paragraphs is best described as:",
                "options": [
                    "passionate advocacy demanding abolition of jury trials.",
                    "analytical exposition weighing reform proposals against doctrinal objections cleanly.",
                    "dismissive satire mocking environmental plaintiffs.",
                    "resigned pessimism claiming statistics cannot measure excess risk.",
                ],
                "correct_index": 1,
                "explanation": "The passage neutrally contrasts proportional-liability arguments against background-causation fairness concerns.",
            },
            {
                "id": "rc2-q3",
                "prompt": "Defenders of traditional thresholds would most closely align with which legal worry?",
                "options": [
                    "Statistical excess payouts could force firms to pay damages for harms they did not actually cause.",
                    "Epidemiological studies underestimate smartphone battery drain.",
                    "Plaintiffs routinely receive zero background medical care.",
                    "Proportional awards pay 100% damages even for 1% risk bumps.",
                ],
                "correct_index": 0,
                "explanation": "Paragraph 3 warns proportional awards risk punishing defendants even where natural background causes acted independently.",
            },
        ],
    },
]

LSAT_CONDITIONAL_PRESETS: list[dict[str, Any]] = [
    {
        "id": "law_brief",
        "title": "Appellate Brief Certification Chain",
        "statements": [
            "1. A brief is Certified ONLY IF all precedents remain Good Law (Cert → Good).",
            "2. UNLESS the clerk runs Shepardizing, NOT all precedents remain Good Law (~Shep → ~Good, i.e., Good → Shep).",
            "3. Fact: Today the clerk did NOT run Shepardizing (~Shep).",
        ],
        "chain_formula": "Cert → Good → Shep  |  Contrapositive: ~Shep → ~Good → ~Cert",
        "valid_deduction": "~Cert",
        "options": [
            {"id": "~Cert", "label": "Therefore: Brief is NOT Certified (~Cert)"},
            {"id": "Cert", "label": "Therefore: If Shep is run tomorrow, Brief MUST be Certified (Shep → Cert)"},
            {"id": "~Shep_causes_typ", "label": "Therefore: Brief contains deliberate misquotes"},
        ],
        "explanation": "Fact `~Shep` triggers the contrapositive chain cleanly: `~Shep → ~Good → ~Cert`. Claiming `Shep → Cert` is Mistaken Reversal!",
    },
    {
        "id": "jury_delib",
        "title": "Contract Formation & Consideration",
        "statements": [
            "1. NO binding contract forms WITHOUT mutual consideration (Contract → Consideration).",
            "2. WHENEVER mutual consideration exists AND capacity holds, an enforceable duty arises ((Consid & Cap) → Duty).",
            "3. Fact: An enforceable duty did NOT arise (~Duty).",
        ],
        "chain_formula": "~Duty → ~(Consid & Cap) ≡ ~Consid OR ~Cap",
        "valid_deduction": "~Consid_or_~Cap",
        "options": [
            {"id": "~Consid_or_~Cap", "label": "Therefore: EITHER no consideration OR no capacity (~Consid OR ~Cap)"},
            {"id": "~Contract_must", "label": "Therefore: Mutual consideration definitely did NOT exist (~Consid alone)"},
            {"id": "Duty_implies_Consid", "label": "Therefore: Whenever Duty exists, Contract must hold"},
        ],
        "explanation": "By De Morgan's Law, negating an `AND` prerequisite `(A & B) → C` given `~C` yields `~A OR ~B` (could fail via Capacity alone!).",
    },
    {
        "id": "grant_award",
        "title": "Public Fellowship Quantifier Overlap",
        "statements": [
            "1. ALL finalists submit a writing portfolio (Finalist → Portfolio).",
            "2. SOME public-interest interns are finalists (∃x: Intern & Finalist).",
            "3. NO public-interest intern holds a paid corporate fellowship (Intern → ~Corp).",
        ],
        "chain_formula": "∃x (Intern & Finalist) + Finalist → Portfolio + Intern → ~Corp  ⇒  ∃x (Portfolio & ~Corp)",
        "valid_deduction": "some_port_no_corp",
        "options": [
            {"id": "some_port_no_corp", "label": "At least one person who submitted a portfolio lacks a corporate fellowship"},
            {"id": "no_finalist_corp", "label": "NO finalists anywhere hold corporate fellowships"},
            {"id": "all_port_intern", "label": "All portfolio submitters are public-interest interns"},
        ],
        "explanation": "`SOME` (`≥ 1`) only carries one bridging individual cleanly: `Portfolio & ~Corp`. Never inflate `Some` into `NO`/`ALL`!",
    },
    {
        "id": "zoning_permit",
        "title": "Unless-To-If/Not Translation",
        "statements": [
            "1. A café cannot serve sidewalk coffee UNLESS both Fire Clearance AND Curb Slope pass (~(Fire & Slope) → ~Serve ≡ Serve → (Fire & Slope)).",
            "2. Fact: The café legally serves sidewalk coffee today (Serve).",
        ],
        "chain_formula": "Serve → (Fire & Slope)  +  Serve  ⇒  Fire AND Slope both passed!",
        "valid_deduction": "both_fire_and_slope",
        "options": [
            {"id": "both_fire_and_slope", "label": "Both Fire Clearance AND Curb Slope passed"},
            {"id": "slope_only", "label": "Curb Slope passed, though Fire Clearance might have failed"},
            {"id": "reverse_permit", "label": "Passing Fire + Slope guarantees café profit"},
        ],
        "explanation": "`Unless` becomes the Necessary Condition cleanly: negate Serve? Wait: `Cannot Serve unless (Fire & Slope)` gives `Serve → (Fire & Slope)`, so active `Serve` proves BOTH!",
    },
]

LSAT_NEGATION_CASES: list[dict[str, Any]] = [
    {
        "id": "neg_transit",
        "title": "Scooter Injuries vs. Helmet Lockers",
        "stimulus": "Scooter injuries jumped 42% after stations installed free helmet lockers → Conclusion: Helmets caused reckless overconfident riding.",
        "options": [
            "Overall scooter rides did NOT quadruple immediately after lockers opened alongside downtown festivals.",
            "Riders prefer matte black helmets over neon yellow helmets.",
            "Hospitals employ more triage nurses on holiday weekends.",
        ],
        "correct_index": 0,
        "negated_correct": "NEGATED: Overall scooter rides DID quadruple (e.g. 4× rides, +42% injuries ⇒ injury RATE per mile actually plunged −64%!), shattering the reckless-overconfidence argument!",
        "explanation": "Correct Necessary Assumptions die instantaneously when negated cleanly!",
    },
    {
        "id": "neg_nutrition",
        "title": "Vitamin Labels vs. Store Revenue",
        "stimulus": "Customers bought 25% fewer sugary cereals after red calorie warning stickers appeared → Conclusion: Red stickers persuaded shoppers to value nutrition higher.",
        "options": [
            "Groceries did NOT silently hike sugary cereal prices +40% during the exact same week as the stickers.",
            "Shoppers read cereal boxes only inside physical aisles, never online.",
            "Printing red stickers uses slightly costlier ink than blue barcodes.",
        ],
        "correct_index": 0,
        "negated_correct": "NEGATED: Groceries DID hike sugary cereal prices +40% that same week—meaning price shock (not nutrition stickers!) drove the 25% sales drop!",
        "explanation": "Ruling out an obvious simultaneous confounder (price spike) is strictly necessary for the causal conclusion.",
    },
    {
        "id": "neg_sleep",
        "title": "Acoustic White Noise & REM Latency",
        "stimulus": "Volunteers exposed to brown-noise fans fell asleep 12 minutes faster than silence controls → Conclusion: Steady acoustic masking accelerates neural sleep onset.",
        "options": [
            "The volunteers assigned to brown-noise fans were NOT already far more sleep-deprived entering the night than silence controls.",
            "White-noise machines run well on standard 110V household outlets.",
            "Some volunteers wake briefly around dawn regardless of fan volume.",
        ],
        "correct_index": 0,
        "negated_correct": "NEGATED: Brown-noise volunteers WERE far more sleep-deprived entering the trial—meaning extreme fatigue alone explains faster sleep onset!",
        "explanation": "A randomized trial conclusion assumes group baseline equivalence (no baseline sleep-debt confounder).",
    },
    {
        "id": "neg_software",
        "title": "Pair Programming Defect Rates",
        "stimulus": "Team Alpha ships code using pair programming and generates 50% fewer production crashes than Team Beta → Conclusion: Pair programming reduces coding bugs.",
        "options": [
            "Team Alpha does NOT own strictly simple static marketing pages while Team Beta runs real-time distributed payment ledgers.",
            "Pair programmers frequently share dual 4K monitors.",
            "Team Beta holds its daily sprint standup 15 minutes earlier.",
        ],
        "correct_index": 0,
        "negated_correct": "NEGATED: Team Alpha DOES run trivial static pages while Beta runs complex payments—task difficulty asymmetry demolishes the causal comparison!",
        "explanation": "Whenever comparing Group A vs Group B cleanly, comparable task complexity is strictly required.",
    },
]

LSAT_SRS_CARDS: list[dict[str, Any]] = [
    {"id": "lsat-srs-01", "unit_id": "lr_assumptions", "topic": "Sufficient vs. Necessary Signal Words", "difficulty": "easy", "card_type": "Logic", "front": "Classify `'If'`, `'All'`, `'Every'`, `'Any'` vs `'Only if'`, `'Must'`, `'Requires'`, `'Depends on'`.", "back": "`If/All/Every/Any` flag the SUFFICIENT left arrow tail (`A →`); `Only if / Must / Requires` flag the NECESSARY right arrow head (`→ B`).", "hint": "Tail vs Arrowhead", "formula_or_smiles": "All A are B ⇒ A → B | A only if B ⇒ A → B"},
    {"id": "lsat-srs-02", "unit_id": "lr_assumptions", "topic": "The LSAT 'Unless' Mechanical Rule", "difficulty": "medium", "card_type": "Logic", "front": "How do you translate `'No treaty binds UNLESS both parliaments ratify'` (`A unless B`) cleanly every time?", "back": "Replace `'unless'` with `'if not'`: If BOTH do NOT ratify, No treaty binds (`~Both → ~Binds`). Equivalently by contrapositive: `Binds → Both`!", "hint": "Unless = If Not → Contrapose", "formula_or_smiles": "P unless Q  ≡  ~Q → P  ≡  ~P → Q"},
    {"id": "lsat-srs-03", "unit_id": "lr_assumptions", "topic": "Necessary Assumption Negation Test", "difficulty": "easy", "card_type": "Strategy", "front": "What does the LSAT Negation Test guarantee about the ONE correct Necessary Assumption choice?", "back": "Logically negating the true Necessary Assumption SHATTERS the argument's conclusion completely—whereas negating any wrong choice leaves the conclusion intact!", "hint": "Negate candidate → Conclusion collapses", "formula_or_smiles": "Arg Valid? Needs A  ⇔  ~A breaks Conclusion"},
    {"id": "lsat-srs-04", "unit_id": "lr_assumptions", "topic": "Sufficient vs. Necessary Assumption Trap", "difficulty": "medium", "card_type": "Strategy", "front": "How do Sufficient Assumption questions differ sharply from Necessary Assumption questions in scope?", "back": "Sufficient Assumptions can bring STRONG brand-new rules guaranteeing 100% conclusion proof (`Prem + Choice ⊢ Concl`); Necessary Assumptions are modest must-haves never introducing extreme leaps!", "hint": "Sufficient = Strong Hammer; Necessary = Quiet Floor", "formula_or_smiles": "Suff: Choice ⇒ Concl | Nec: Concl requires Choice"},
    {"id": "lsat-srs-05", "unit_id": "lr_formal", "topic": "Mistaken Reversal & Mistaken Negation", "difficulty": "easy", "card_type": "Fallacy", "front": "Given `A → B`, identify the TWO classic conditional fallacies LSAT trap answers use constantly.", "back": "1) Mistaken Reversal (`B → A`, Affirming the Consequent). 2) Mistaken Negation (`~A → ~B`, Denying the Antecedent). ONLY the Contrapositive `~B → ~A` is valid!", "hint": "Never swap OR negate without doing BOTH", "formula_or_smiles": "Valid: A→B ⇔ ~B→~A | Traps: B→A, ~A→~B"},
    {"id": "lsat-srs-06", "unit_id": "lr_formal", "topic": "De Morgan's Law on Contrapositives", "difficulty": "medium", "card_type": "Logic", "front": "Take the exact Contrapositive of `(A AND B) → C` and `(A OR B) → C`.", "back": "`(A & B) → C` contraposes to `~C → (~A OR ~B)` (flip AND ↔ OR!). `(A OR B) → C` contraposes to `~C → (~A AND ~B)`!", "hint": "Negating flips AND ↔ OR cleanly", "formula_or_smiles": "~(A∧B) ≡ ¬A∨¬B  |  ~(A∨B) ≡ ¬A∧¬B"},
    {"id": "lsat-srs-07", "unit_id": "lr_formal", "topic": "Quantifier Strength Ladder", "difficulty": "easy", "card_type": "Quantifiers", "front": "Compare logical strength across `'Some'`, `'Most'`, and `'All'`—and what is the exact logical negation of `'Some'` vs `'Most'`?", "back": "`Some` = at least 1 (`1..100%`, negated = `None / 0%`). `Most` = strictly `>50%` (negated = `≤ 50%` / NOT most, NOT 'few'). `All` = `100%` (negated = `Some are not`).", "hint": "Most = 51%+; Some = 1%+", "formula_or_smiles": "¬(∀x Px) ≡ ∃x ¬Px | Most ≡ >50%"},
    {"id": "lsat-srs-08", "unit_id": "lr_formal", "topic": "Double-'Most' Overlap Principle", "difficulty": "medium", "card_type": "Quantifiers", "front": "If `Most A are B` AND `Most A are C`, what GUARANTEED deduction MUST follow inside finite set A?", "back": "Since both groups occupy `>50%` inside the EXACT SAME set A, at least ONE A MUST belong to both B and C (`Some B are C` via Pigeonhole)!", "hint": ">50% + >50% inside same circle forces overlap", "formula_or_smiles": "Most(A→B) ∧ Most(A→C) ⊢ Some(B ∧ C)"},
    {"id": "lsat-srs-09", "unit_id": "lr_assumptions", "topic": "Correlation ≠ Causation Checklist", "difficulty": "easy", "card_type": "Causal", "front": "Name the THREE rival causal stories LSAT Weaken/Flaw questions invoke whenever an author claims `X causes Y` from correlation.", "back": "1) Reverse Causation (`Y → X`). 2) Third Common Confounder (`Z → X` and `Z → Y`). 3) Pure Coincidence / Selection Bias!", "hint": "Reverse, Confounder, Coincidence", "formula_or_smiles": "Corr(X,Y) ⇏ X→Y"},
    {"id": "lsat-srs-10", "unit_id": "lr_assumptions", "topic": "Numbers vs. Percentages Fallacy", "difficulty": "medium", "card_type": "Fallacy", "front": "A highway reports '400 crashes in daylight vs 120 at midnight → Daylight driving is riskier!' What statistical error occurred?", "back": "Denominator Neglect (Base-Rate Fallacy): 10× more cars drive at noon than midnight—crash RATE per million miles could actually be much HIGHER at midnight!", "hint": "Raw numerator vs Rate denominator", "formula_or_smiles": "Raw Count ≠ Probability Rate (Count/Exposure)"},
    {"id": "lsat-srs-11", "unit_id": "lr_assumptions", "topic": "Part-to-Whole & Whole-to-Part Fallacies", "difficulty": "easy", "card_type": "Fallacy", "front": "Contrast the Fallacy of Composition vs. the Fallacy of Division on LSAT stimuli.", "back": "Composition: assuming what holds for EACH part holds for the whole team (`All 5 stars shoot → championship team`). Division: assuming a whole's average applies to every individual member!", "hint": "Parts→Whole vs Whole→Parts", "formula_or_smiles": "Composition (Part→All) ≠ Division (All→Part)"},
    {"id": "lsat-srs-12", "unit_id": "lr_assumptions", "topic": "Absence of Evidence Fallacy", "difficulty": "easy", "card_type": "Fallacy", "front": "'No fossil of Species X has ever been unearthed inside Valley V; therefore Species X never lived in Valley V.' Name the flaw.", "back": "Appeal to Ignorance (`Argumentum ad Ignorantiam`): treating lack of current evidence as conclusive proof of non-existence!", "hint": "Lack of proof ≠ proof of absence", "formula_or_smiles": "~Proven(X) ⇏ Proven(~X)"},
    {"id": "lsat-srs-13", "unit_id": "lr_assumptions", "topic": "Equivocation Shift Fallacy", "difficulty": "medium", "card_type": "Fallacy", "front": "Watch carefully when a word like `'law'`, `'right'`, `'fair'`, or `'average'` shifts meaning mid-argument.", "back": "Equivocation: silently sliding from scientific `'law'` (empirical regularity) or colloquial `'fair'` to legal `'statutory law'` invalidates the conclusion!", "hint": "Identical word ≠ identical concept", "formula_or_smiles": "Term₁ (Sense A) ≠ Term₂ (Sense B)"},
    {"id": "lsat-srs-14", "unit_id": "lr_assumptions", "topic": "Survey Self-Selection Bias", "difficulty": "easy", "card_type": "Sampling", "front": "Why does an optional call-in or magazine survey of 10,000 respondents still fail population generalization?", "back": "Sample size never fixes Non-Representative Self-Selection Bias: angry or polarized volunteers differ systematically from silent non-responders!", "hint": "N=10,000 non-random still fails", "formula_or_smiles": "Voluntary Poll ≠ Random Sample"},
    {"id": "lsat-srs-15", "unit_id": "lr_formal", "topic": "Must Be True Scope Check", "difficulty": "easy", "card_type": "Strategy", "front": "In LSAT `'Must Be True'` / `'Most Strongly Supported'` questions, why do extreme words (`always`, `never`, `only`, `impossible`) fail ~90% of the time?", "back": "Modest, bounded claims (`some`, `not necessarily`, `can occur`) stay safely proved by text, whereas absolute extremes go wildly beyond evidence!", "hint": "Soft modesty wins Must Be True", "formula_or_smiles": "Avoid Extreme Quantifiers unless All/None given"},
    {"id": "lsat-srs-16", "unit_id": "lr_formal", "topic": "Point at Issue Precision", "difficulty": "medium", "card_type": "Strategy", "front": "What strict test must the ONE correct answer pass in a Two-Speaker Point at Issue question?", "back": "Speaker 1 MUST visibly say YES (`agree`) and Speaker 2 MUST visibly say NO (`disagree`)—never pick topics where only one speaker voiced an opinion!", "hint": "One YES + One NO strictly", "formula_or_smiles": "Issue(P) ⇔ Author₁(P)=True ∧ Author₂(P)=False"},
    {"id": "lsat-srs-17", "unit_id": "lr_formal", "topic": "Ad Hominem vs. Legitimate Conflict Audit", "difficulty": "medium", "card_type": "Fallacy", "front": "'Dr. Lee sits on the solar lobby board, so her grid calculations must be wrong.' Why is this invalid?", "back": "Abusive/Circumstantial Ad Hominem: criticizing motive or funding instead of checking the mathematical soundness of Dr. Lee's grid argument itself!", "hint": "Attack the logic, not the messenger's paycheck", "formula_or_smiles": "Biased(Speaker) ⇏ False(Argument)"},
    {"id": "lsat-srs-18", "unit_id": "rc", "topic": "VIEWSTAMP Structural Reading", "difficulty": "easy", "card_type": "RC", "front": "While skimming an LSAT Reading Comprehension passage for structure rather than trivia, what 4 anchors matter most?", "back": "1) Main Thesis/Conclusion. 2) Viewpoints (Author vs Critics/Historians). 3) Pivot Words (`Yet`, `However`, `Nevertheless`). 4) Tone (qualified skepticism vs advocacy)!", "hint": "Who thinks what, and where did it pivot?", "formula_or_smiles": "Structure + Viewpoints + Pivots + Tone"},
    {"id": "lsat-srs-19", "unit_id": "rc", "topic": "Authorial Voice Separation", "difficulty": "medium", "card_type": "RC", "front": "In RC, when a passage says `'Classical jurists believed contracts formed strictly through...`', how do wrong choices trap hurried readers?", "back": "Viewpoint Confusion Trap! Attributing an old scholar's refuted theory straight to the passage Author—always tag WHO owns every claim!", "hint": "Keep Author voice separate from cited opponents", "formula_or_smiles": "Tag Every Claim: [Author] vs [Traditionalists]"},
    {"id": "lsat-srs-20", "unit_id": "rc", "topic": "Comparative Passage Relationship Verbs", "difficulty": "easy", "card_type": "RC", "front": "Name the top 3 relationships Passage B bears to Passage A in Comparative Reading Comprehension.", "back": "1) Narrow Scope Application (A gives broad law; B tests concrete case). 2) Direct Counterargument / Rebuttal. 3) Complementary Perspective on shared phenomenon!", "hint": "Principle↔Case, Attack, Complement", "formula_or_smiles": "Compare A & B: Scope · Disagreement · Concession"},
    {"id": "lsat-srs-21", "unit_id": "rc", "topic": "Function of Paragraph/Example Questions", "difficulty": "medium", "card_type": "RC", "front": "If an RC question asks `'The author mentions salted highway sedges in line 24 primarily in order to...'`, where should you check first?", "back": "Read the topic sentence IMMEDIATELY BEFORE the example! Examples exist solely to prove, illustrate, or contrast the surrounding argumentative claim.", "hint": "Look ABOVE the example for the 'Why'", "formula_or_smiles": "Example Purpose = Claim Directly Supporting It"},
    {"id": "lsat-srs-22", "unit_id": "rc", "topic": "Academic Tone Calibration", "difficulty": "easy", "card_type": "RC", "front": "Why are options like `'fervent endorsement'`, `'scathing ridicule'`, and `'total indifference'` almost always wrong for LSAT Author Tone?", "back": "LSAT passages are drawn from measured law reviews and science journals—true tone is overwhelmingly `'qualified approval'`, `'cautious skepticism'`, or `'analytical neutrality'`!", "hint": "Moderate academic phrasing dominates", "formula_or_smiles": "Qualified Praise / Nuanced Critique > Extremes"},
    {"id": "lsat-srs-23", "unit_id": "lr_assumptions", "topic": "Either/Or False Dilemma Flaw", "difficulty": "easy", "card_type": "Fallacy", "front": "'Either we ban all downtown cars completely or pedestrian safety can never improve.' Identify the hidden structural fallacy.", "back": "False Dichotomy (False Dilemma): artificially forcing two extreme poles while ignoring viable middle policies (speed cameras, separated bike lanes, pedestrian plazas)!", "hint": "Binary extreme hides middle spectrum", "formula_or_smiles": "A ∨ B ignores C, D, E..."},
    {"id": "lsat-srs-24", "unit_id": "rc", "topic": "2024+ Modern LSAT Format Structure", "difficulty": "easy", "card_type": "Exam", "front": "Following removal of Analytical Reasoning (Logic Games) in August 2024, how is the modern scored LSAT structured on 120–180 scale?", "back": "Two scored Logical Reasoning sections (~50–52 Qs) + One scored Reading Comprehension section (~27 Qs) + One unscored experimental section, scored 120–180 (median ~152)!", "hint": "2 LR + 1 RC + 1 Experimental (120–180)", "formula_or_smiles": "Scored: 2×LR + 1×RC → Scaled 120–180"},
]


def get_full_lsat_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "lsat",
        "title": "LSAT Mastery Studio",
        "subtitle": "120–180 Adaptive Logical Reasoning & Comparative Reading Comprehension Trainer",
        "sections": LSAT_SECTIONS,
        "questions": LSAT_QUESTIONS,
        "rc_passages": LSAT_RC_PASSAGES,
        "conditional_presets": LSAT_CONDITIONAL_PRESETS,
        "negation_cases": LSAT_NEGATION_CASES,
        "srs_cards": LSAT_SRS_CARDS,
    }
