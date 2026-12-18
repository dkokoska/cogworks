"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Pharmacology, Dosing & Immunology (pharma)."""

from __future__ import annotations

from typing import Any

PHARMA_UNITS: list[dict[str, Any]] = [
    {
        "id": "ph1-pk-adme",
        "code": "Unit 1",
        "title": "ADME, Clearance, Half-Life & Steady-State Accumulation",
        "subtitle": "First-Order Exponential Decay, Volume of Distribution V_d & 4–5 Half-Lives to Steady State",
        "duration_min": 22,
        "accent": "#14b8a6",
        "description": (
            "Follow a drug molecule from Absorption and Distribution into hepatic Metabolism and renal Excretion! "
            "Compute how half-life t_{1/2} = 0.693 V_d / CL sets steady-state plateau timing cleanly in 4–5 half-lives."
        ),
        "key_concepts": [
            "ADME Cascade",
            "Elimination Half-Life t_1/2",
            "Volume of Distribution V_d",
            "First-Order Clearance CL",
            "Steady-State Plateau",
        ],
    },
    {
        "id": "ph2-loading-renal",
        "code": "Unit 2",
        "title": "Loading Doses, Therapeutic Windows & Renal Dose Adjustment",
        "subtitle": "Crossing MEC Immediately Without Breaching Toxic MTC Ceilings Under Impaired Clearance",
        "duration_min": 23,
        "accent": "#38bdf8",
        "description": (
            "Skip agonizing multi-day buildup during emergency sepsis or arrhythmia! Administer a one-shot loading dose (V_d * C_target) "
            "to enter the MEC–MTC window at hour 0, and learn when declining GFR requires slashing maintenance rates."
        ),
        "key_concepts": [
            "Therapeutic Window (MEC–MTC)",
            "Loading Dose Calculation",
            "Therapeutic Index (TI)",
            "Renal Clearance Scaling",
            "Zero vs First-Order Saturation",
        ],
    },
    {
        "id": "ph3-receptor-pd",
        "code": "Unit 3",
        "title": "Hill Receptor Binding, Antagonists & Partial Agonists",
        "subtitle": "Surmountable Competitive Right-Shifts vs Unsurmountable Non-Competitive E_max Collapse",
        "duration_min": 24,
        "accent": "#a855f7",
        "description": (
            "Separate potency (EC_50) cleanly from intrinsic efficacy (E_max)! Contrast competitive blockers (Narcan vs opioids) overcome by "
            "higher agonist concentrations against irreversible allosteric inhibitors capping maximum ceiling response permanently."
        ),
        "key_concepts": [
            "Potency (EC_50) vs E_max",
            "Hill Equation & Cooperativity",
            "Competitive Rightward Shift",
            "Non-Competitive Ceiling Drop",
            "Partial Agonist Shielding",
        ],
    },
    {
        "id": "ph4-innate-adaptive",
        "code": "Unit 4",
        "title": "Innate Barriers, MHC Antigen Presentation & Clonal Expansion",
        "subtitle": "Rapid Pattern Recognition vs Delayed Specific B-Cell & T-Cell Receptor Selection",
        "duration_min": 23,
        "accent": "#f59e0b",
        "description": (
            "See why naive infections trigger a painful week-long pathogen surge: only 1 in 100,000 lymphocytes carries the matching clone, "
            "requiring dendritic MHC activation and exponential mitotic divisions before antibodies crest."
        ),
        "key_concepts": [
            "PAMP Toll-Like Receptors",
            "MHC I vs MHC II Presentation",
            "Clonal Selection Theory",
            "Cytokine Fever Loops",
            "Somatic Hypermutation",
        ],
    },
    {
        "id": "ph5-memory-vaccines",
        "code": "Unit 5",
        "title": "Primary vs. Secondary IgG Memory & Vaccine Immunokinetics",
        "subtitle": "Pre-Armed Memory B-Cells Clearing 10x Pathogens Asymptomatically Before Day 3",
        "duration_min": 22,
        "accent": "#10b981",
        "description": (
            "Contrast a naive infection peaking near symptomatic hospital thresholds against a vaccinated memory response whose pre-formed clones "
            "and high-affinity IgG antibodies extinguish an identical viral challenge silently within days."
        ),
        "key_concepts": [
            "IgM First-Responder vs IgG",
            "Affinity Maturation",
            "Secondary Memory Kinetics",
            "mRNA & Subunit Priming",
            "Herd Immunity Threshold",
        ],
    },
    {
        "id": "ph6-amr-evolution",
        "code": "Unit 6",
        "title": "Mutant Selection Windows & Antibiotic Resistance Evolution",
        "subtitle": "Why Half-Measures Between MIC & MPC Breed Superbugs — and Why Combo Therapy Works",
        "duration_min": 25,
        "accent": "#f43f5e",
        "description": (
            "Watch evolutionary selection operate live inside one patient! Dosing weakly inside the Mutant Selection Window kills sensitive flora "
            "while leaving resistant mutants unopposed—whereas exceeding MPC or pairing dual drugs slams resistance shut cleanly."
        ),
        "key_concepts": [
            "MIC vs Mutant Prevention MPC",
            "Mutant Selection Window (MSW)",
            "Competitive Release",
            "Course Completion Timing",
            "Combination Therapy Synergy",
        ],
    },
]

PK_PRESETS: list[dict[str, Any]] = [
    {
        "id": "standard_maintenance",
        "label": "Standard Maintenance (100 mg q8h · Reaches MEC at 8h)",
        "dose_mg": 100.0,
        "interval_h": 8.0,
        "half_life_h": 8.0,
        "loading_mult": 1.0,
        "clearance_scale": 1.0,
        "note": "Constant dosing requires waiting 8+ hours to climb past MEC (12 mg/L), settling safely around ~14–20 mg/L after ~4–5 half-lives.",
    },
    {
        "id": "loading_dose_instant",
        "label": "2.0x Loading Dose Bolus (Hits Window at Hour 0!)",
        "dose_mg": 100.0,
        "interval_h": 8.0,
        "half_life_h": 8.0,
        "loading_mult": 2.0,
        "clearance_scale": 1.0,
        "note": "Doubling only the first dose (200 mg) lands directly inside the 12–25 mg/L therapeutic zone at t=0 without changing long-term steady state!",
    },
    {
        "id": "renal_impairment_toxic",
        "label": "Impaired Renal Clearance (CL 0.40x · Toxic Creep >38 mg/L!)",
        "dose_mg": 100.0,
        "interval_h": 8.0,
        "half_life_h": 8.0,
        "loading_mult": 1.0,
        "clearance_scale": 0.4,
        "note": "Slashing kidney clearance 60% lengthens effective half-life 2.5x—causing normal 100 mg q8h doses to climb straight past 25 mg/L toxicity!",
    },
    {
        "id": "subtherapeutic_underdose",
        "label": "Subtherapeutic Underdose (40 mg q12h · Never Reaches MEC)",
        "dose_mg": 40.0,
        "interval_h": 12.0,
        "half_life_h": 8.0,
        "loading_mult": 1.0,
        "clearance_scale": 1.0,
        "note": "Peak concentrations stall around ~6 mg/L far below Minimum Effective Concentration (12 mg/L), giving zero clinical benefit.",
    },
]

RECEPTOR_PRESETS: list[dict[str, Any]] = [
    {
        "id": "full_agonist_baseline",
        "label": "Full Agonist Baseline (EC50=10 nM · Emax=100%)",
        "mode": "full_agonist",
        "inhibitor_conc": 0.0,
        "hill_n": 1.5,
        "note": "Full agonist alone activates 50% response at EC50=10 nM and saturates near full 100% Emax at micromolar doses.",
    },
    {
        "id": "competitive_shift_right",
        "label": "Competitive Blocker (+40 nM -> 5x Right Shift, Same Emax)",
        "mode": "competitive",
        "inhibitor_conc": 40.0,
        "hill_n": 1.5,
        "note": "Competitive antagonists compete reversibly for the orthosteric pocket: raising agonist 5x overcomes the block to recover full 100% Emax!",
    },
    {
        "id": "noncompetitive_cap_drop",
        "label": "Non-Competitive Allosteric (+20 nM -> Emax Drops 33.3%!)",
        "mode": "noncompetitive",
        "inhibitor_conc": 20.0,
        "hill_n": 1.5,
        "note": "Binding an allosteric or covalent site freezes receptor throughput—meaning EVEN 1000x extra agonist cannot push past capped Emax!",
    },
    {
        "id": "partial_agonist_ceiling",
        "label": "Partial Agonist (Emax=55% Built-In Overdose Ceiling)",
        "mode": "partial_agonist",
        "inhibitor_conc": 0.0,
        "hill_n": 1.5,
        "note": "Sub-maximal receptor efficacy (like buprenorphine) reaches 55% plateau cleanly, capping respiratory depression even at saturating concentrations.",
    },
]

IMMUNITY_PRESETS: list[dict[str, Any]] = [
    {
        "id": "primary_naive_infection",
        "label": "Naive Primary Infection (Pathogen Surges 64 -> Fever Day 4–12)",
        "memory_primed": False,
        "immune_strength": 1.0,
        "virulence_rate": 0.85,
        "note": "With rare unprimed B-cell clones (B=1), viruses replicate past 60+ symptomatic units before antibody clonal expansion clears them by Day 12.75!",
    },
    {
        "id": "secondary_memory_shield",
        "label": "Vaccinated Memory Response (Silent Clearance < Day 2!)",
        "memory_primed": True,
        "immune_strength": 1.0,
        "virulence_rate": 0.85,
        "note": "Memory B-cells and baseline IgG neutralize the exact same 0.85-growth pathogen immediately at peak 5.0—zero symptoms, cleared in ~1.5 days!",
    },
    {
        "id": "immunocompromised_delay",
        "label": "Immunocompromised Slow Clonal Surge (0.45x -> Day 20+)",
        "memory_primed": False,
        "immune_strength": 0.45,
        "virulence_rate": 0.85,
        "note": "Weak B-cell proliferation (0.45x) lets high pathogen load linger past 75+ units for nearly three full weeks before delayed clearance.",
    },
    {
        "id": "rapid_virulence_challenge",
        "label": "High-Virulence Variant With Memory Shield (Rate 1.35)",
        "memory_primed": True,
        "immune_strength": 1.0,
        "virulence_rate": 1.35,
        "note": "Even against a fast-replicating pathogen variant (1.35), pre-armed memory shuts down replication completely below symptomatic limits!",
    },
]

RESISTANCE_PRESETS: list[dict[str, Any]] = [
    {
        "id": "mutant_selection_window",
        "label": "Mutant Selection Window (C=4.5 · Superbug Takeover 98%!)",
        "antibiotic_conc": 4.5,
        "stop_day": 10,
        "combo_therapy": False,
        "note": "Sitting between MIC (2.0) and MPC (8.0) wipes out helpful sensitive competitors while letting resistant mutants sweep nearly 100% dominance!",
    },
    {
        "id": "full_course_above_mpc",
        "label": "Full 10-Day Course Above MPC (C=12.0 -> 100% Eradicated!)",
        "antibiotic_conc": 12.0,
        "stop_day": 10,
        "combo_therapy": False,
        "note": "Hitting cleanly above Mutant Prevention Concentration (12.0 > 8.0) through Day 10 clears BOTH sensitive and resistant bacteria completely.",
    },
    {
        "id": "early_stop_day3_relapse",
        "label": "Stop Antibiotics Early Day 3 (C=12.0 -> Relapse & Resurgence!)",
        "antibiotic_conc": 12.0,
        "stop_day": 3,
        "combo_therapy": False,
        "note": "Quitting treatment the moment fever drops at Day 3 lets surviving bacteria surge right back up toward carrying capacity 120!",
    },
    {
        "id": "dual_combo_synergy",
        "label": "Dual Combo Therapy (C=6.5 · Drops MPC 8.0 -> 3.5 -> Cured!)",
        "antibiotic_conc": 6.5,
        "stop_day": 10,
        "combo_therapy": True,
        "note": "Requiring simultaneous double mutations slashes MPC from 8.0 down to 3.5—clearing infection completely at safer moderate concentrations!",
    },
]

PHARMA_LABS: list[dict[str, Any]] = [
    {
        "id": "ph-lab-1",
        "unit_id": "ph1-pk-adme",
        "title": "Lab 1: Multi-Dose Steady State & Loading Boluses",
        "target_tab": "pk-lab",
        "goal": "Contrast slow maintenance climbing against instant therapeutic-window loading.",
        "steps": [
            {
                "id": "ph-1-s1",
                "title": "Watch maintenance plateau climb",
                "instruction": "Run Standard Maintenance (100 mg q8h) and observe 8h delay before crossing MEC (12 mg/L).",
                "intuition": "Repeated equal doses accumulate geometrically until hourly elimination matches hourly dose input.",
                "takeaway": "Steady state takes ~4–5 half-lives regardless of dose magnitude!",
                "action": {"tab": "pk-lab", "pkPreset": "standard_maintenance"},
            },
            {
                "id": "ph-1-s2",
                "title": "Enter therapeutic window at Hour 0",
                "instruction": "Select 2.0x Loading Dose Bolus to hit 20 mg/L at t=0 cleanly without exceeding toxic 25 mg/L.",
                "intuition": "Loading dose depends strictly on Volume of Distribution V_d, never on kidney clearance.",
                "takeaway": "Load once for rapid onset, then maintain smoothly on clearance-matched schedules.",
                "action": {"tab": "pk-lab", "pkPreset": "loading_dose_instant"},
            },
            {
                "id": "ph-1-s3",
                "title": "Detect subtherapeutic trough failure",
                "instruction": "Load Subtherapeutic Underdose (40 mg q12h) to confirm why chronic low doses fail entirely.",
                "intuition": "Clearance drains each bolus too low before steady accumulation crosses threshold MEC.",
                "takeaway": "Both dose and dosing interval must keep steady-state troughs near efficacy targets.",
                "action": {"tab": "pk-lab", "pkPreset": "subtherapeutic_underdose"},
            },
        ],
    },
    {
        "id": "ph-lab-2",
        "unit_id": "ph2-loading-renal",
        "title": "Lab 2: Renal Clearance Toxicity Creep",
        "target_tab": "pk-lab",
        "goal": "See why declining GFR turns safe standard dosing toxic unless intervals widen.",
        "steps": [
            {
                "id": "ph-2-s1",
                "title": "Simulate 60% renal impairment",
                "instruction": "Load Impaired Renal Clearance (CL 0.40x) and watch concentration surpass 38 mg/L.",
                "intuition": "Reduced clearance stretches half-life proportionally, stacking boluses higher on every q8h dose.",
                "takeaway": "Unadjusted chronic dosing in CKD accumulates past MTC within 48 hours!",
                "action": {"tab": "pk-lab", "pkPreset": "renal_impairment_toxic"},
            },
            {
                "id": "ph-2-s2",
                "title": "Rescue window by extending interval",
                "instruction": "Keep CL=0.40x fixed and widen interval τ from 8h up to 18h or cut dose cleanly down below 25 mg/L.",
                "intuition": "Matching input rate Dose/τ cleanly to reduced CL restores exact target steady-state average.",
                "takeaway": "Cut maintenance rate proportionally to creatinine clearance reduction!",
                "action": {"tab": "pk-lab", "pkPreset": "renal_impairment_toxic"},
            },
            {
                "id": "ph-2-s3",
                "title": "Verify independent loading rule",
                "instruction": "Notice why even renal-impaired ICU patients STILL need a full loading bolus initially if urgent.",
                "intuition": "Initial fill volume V_d stays unchanged while elimination slows.",
                "takeaway": "Load full, maintain reduced!",
                "action": {"tab": "pk-lab", "pkPreset": "loading_dose_instant"},
            },
        ],
    },
    {
        "id": "ph-lab-3",
        "unit_id": "ph3-receptor-pd",
        "title": "Lab 3: Hill Potency vs Efficacy & Antagonist Curves",
        "target_tab": "receptor-lab",
        "goal": "Separate surmountable competitive right-shifts from unsurmountable E_max ceilings.",
        "steps": [
            {
                "id": "ph-3-s1",
                "title": "Benchmark full agonist curve",
                "instruction": "Load Full Agonist Baseline (EC50=10 nM, Emax=100%) on semi-log axes.",
                "intuition": "Hill sigmoids span ~2 log units smoothly across fractional receptor occupancy.",
                "takeaway": "EC50 pins horizontal potency position; Emax sets vertical efficacy ceiling.",
                "action": {"tab": "receptor-lab", "receptorPreset": "full_agonist_baseline"},
            },
            {
                "id": "ph-3-s2",
                "title": "Shift potency cleanly right",
                "instruction": "Select Competitive Blocker (+40 nM) and verify EC50 jumps 5x to 50 nM while E(1000) still reaches ~99%!",
                "intuition": "Mass-action agonist flooding outcompetes reversible blockers off shared pockets.",
                "takeaway": "Competitive antagonists decrease potency ONLY—Emax remains 100% surmountable.",
                "action": {"tab": "receptor-lab", "receptorPreset": "competitive_shift_right"},
            },
            {
                "id": "ph-3-s3",
                "title": "Crush Emax irreversibly",
                "instruction": "Compare Non-Competitive Allosteric (+20 nM -> Emax=33.3%) and Partial Agonist built-in ceilings.",
                "intuition": "Destroying or silencing functional receptors drops maximum output ceiling irreversibly.",
                "takeaway": "Non-competitive blockers drop Emax; competitive blockers raise EC50.",
                "action": {"tab": "receptor-lab", "receptorPreset": "noncompetitive_cap_drop"},
            },
        ],
    },
    {
        "id": "ph-lab-4",
        "unit_id": "ph4-innate-adaptive",
        "title": "Lab 4: Naive Clonal Delay & Immunological Dynamics",
        "target_tab": "immunity-lab",
        "goal": "Trace why primary infection peaks painfully while weakened immunity lags weeks.",
        "steps": [
            {
                "id": "ph-4-s1",
                "title": "Simulate naive primary exposure",
                "instruction": "Load Naive Primary Infection (B=1) and observe pathogen surge to 64 before Day 12.75 clearance.",
                "intuition": "Rare matching clones must divide exponentially across days before antibodies outpace growth.",
                "takeaway": "Symptomatic fevers mark the race between viral doubling and clonal expansion.",
                "action": {"tab": "immunity-lab", "immunityPreset": "primary_naive_infection"},
            },
            {
                "id": "ph-4-s2",
                "title": "Test immunocompromised defense",
                "instruction": "Switch to Immunocompromised Slow Clonal Surge (0.45x) and note clearance drags past Day 20.",
                "intuition": "Slowing adaptive proliferation lets pathogen load linger near ceiling carrying density.",
                "takeaway": "Adaptive clonal speed sets acute symptom duration and mortality odds.",
                "action": {"tab": "immunity-lab", "immunityPreset": "immunocompromised_delay"},
            },
            {
                "id": "ph-4-s3",
                "title": "Adjust virulence rate slider",
                "instruction": "Raise virulence up to 1.3 without memory and watch how small headstarts widen peak severity.",
                "intuition": "Pathogen doubling time competes head-to-head against antigen-presenting priming speed.",
                "takeaway": "Innate fever buys precious days while adaptive immunity arms.",
                "action": {"tab": "immunity-lab", "immunityPreset": "primary_naive_infection"},
            },
        ],
    },
    {
        "id": "ph-lab-5",
        "unit_id": "ph5-memory-vaccines",
        "title": "Lab 5: Vaccine Memory Shield vs Naive Surge",
        "target_tab": "immunity-lab",
        "goal": "Quantify how memory B-cells eliminate symptomatic infection silently.",
        "steps": [
            {
                "id": "ph-5-s1",
                "title": "Engage pre-armed vaccine memory",
                "instruction": "Select Vaccinated Memory Response (memory=True) and confirm peak pathogen stays flat at 5.0!",
                "intuition": "Pre-existing IgG + 18x initial B-cells slam net viral growth rate negative at Hour 0.",
                "takeaway": "Vaccines win the exponential race BEFORE the pathogen crosses symptom thresholds.",
                "action": {"tab": "immunity-lab", "immunityPreset": "secondary_memory_shield"},
            },
            {
                "id": "ph-5-s2",
                "title": "Challenge memory with fast variant",
                "instruction": "Load High-Virulence Variant With Memory Shield (rate=1.35) -> still clears silently by Day 2.75!",
                "intuition": "Even elevated replication gets crushed cleanly when high-affinity IgG already circulates.",
                "takeaway": "Affinity-matured memory cushions mild variant escape gracefully.",
                "action": {"tab": "immunity-lab", "immunityPreset": "rapid_virulence_challenge"},
            },
            {
                "id": "ph-5-s3",
                "title": "Compare memory vs primary AUC",
                "instruction": "Toggle Memory OFF then ON cleanly while watching peak pathogen collapse >90%.",
                "intuition": "Stopping replication early limits viral shedding and transmission to neighbors.",
                "takeaway": "Secondary kinetics cut both personal illness AND community R_eff.",
                "action": {"tab": "immunity-lab", "immunityPreset": "secondary_memory_shield"},
            },
        ],
    },
    {
        "id": "ph-lab-6",
        "unit_id": "ph6-amr-evolution",
        "title": "Lab 6: Mutant Selection Windows & Dual Combo Cure",
        "target_tab": "resistance-lab",
        "goal": "Observe superbug competitive release inside MSW vs clearance above MPC or combo.",
        "steps": [
            {
                "id": "ph-6-s1",
                "title": "Breed superbugs inside MSW",
                "instruction": "Run Mutant Selection Window (C=4.5) and watch resistant share skyrocket past 97%!",
                "intuition": "Antibiotic clears helpful sensitive flora competing for space, handing 100% nutrient niche to resistant mutants.",
                "takeaway": "Sub-MPC dosing triggers evolutionary Competitive Release!",
                "action": {"tab": "resistance-lab", "resistancePreset": "mutant_selection_window"},
            },
            {
                "id": "ph-6-s2",
                "title": "Expose quitting Day 3 trap",
                "instruction": "Compare Full 10-Day Course (eradicated) vs Stop Early Day 3 (sensitive relapse up to 115!).",
                "intuition": "Symptom relief Day 3 leaves billions of bacteria primed for regrowth if dosing ends early.",
                "takeaway": "Complete prescribed high-dose courses past MPC or combine targets cleanly!",
                "action": {"tab": "resistance-lab", "resistancePreset": "early_stop_day3_relapse"},
            },
            {
                "id": "ph-6-s3",
                "title": "Crush resistance with Dual Combo",
                "instruction": "Load Dual Combo Therapy (C=6.5) lowering effective MPC from 8.0 down to 3.5 -> 100% eradicated!",
                "intuition": "Two independent mechanisms require exponentially rarer simultaneous escape mutations.",
                "takeaway": "Combination therapy shuts the Mutant Selection Window cleanly.",
                "action": {"tab": "resistance-lab", "resistancePreset": "dual_combo_synergy"},
            },
        ],
    },
]

PHARMA_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "ph-q1",
        "unit_id": "ph1-pk-adme",
        "question": "Ignoring loading doses, approximately how many elimination half-lives (t_{1/2}) does ANY first-order drug take to reach >93% of steady-state plateau?",
        "options": [
            "1 half-life",
            "4 to 5 half-lives (independent of dose size!)",
            "10 to 15 half-lives",
            "Depends inversely on dose magnitude in mg",
        ],
        "correct_index": 1,
        "explanation": "By geometric decay (1 - 0.5^n), 4 half-lives hits 93.8% and 5 half-lives reaches 96.9% regardless of mg size!",
    },
    {
        "id": "ph-q2",
        "unit_id": "ph1-pk-adme",
        "question": "How do Volume of Distribution (V_d) and Clearance (CL) govern elimination half-life t_{1/2}?",
        "options": [
            "t_{1/2} = 0.693 * V_d / CL (larger tissue sequestration V_d lengthens half-life; faster organ CL shortens it)",
            "t_{1/2} = CL / V_d directly",
            "t_{1/2} rises quadratically with patient height",
            "V_d only changes absorption, never half-life",
        ],
        "correct_index": 0,
        "explanation": "High lipophilic tissue volume V_d hides drugs out of blood reach, slowing clearance and extending half-life cleanly.",
    },
    {
        "id": "ph-q3",
        "unit_id": "ph2-loading-renal",
        "question": "A septic ICU patient has severe kidney injury (CL dropped 60%). Should you reduce their initial urgent Loading Dose, their Maintenance Rate, or both?",
        "options": [
            "Reduce BOTH loading and maintenance immediately",
            "Keep full Loading Dose (depends only on V_d!), and reduce Maintenance Rate proportionally to fallen CL",
            "Keep Maintenance full and double Loading",
            "Wait 5 half-lives without loading doses",
        ],
        "correct_index": 1,
        "explanation": "Loading Dose fills distribution tank V_d to target MEC at hour 0; only ongoing Maintenance Dose tracks kidney elimination CL!",
    },
    {
        "id": "ph-q4",
        "unit_id": "ph2-loading-renal",
        "question": "What does a wide Therapeutic Index (TD_50 / ED_50 = 100 vs TI = 2 for warfarin/lithium) indicate clinically?",
        "options": [
            "Wide safety buffer between effective concentrations (MEC) and toxic threshold ceilings (MTC)",
            "Drug gets cleared faster by kidneys",
            "Drug requires IV administration strictly",
            "Zero receptor binding occurs in brain",
        ],
        "correct_index": 0,
        "explanation": "Narrow Therapeutic Index drugs require frequent blood monitoring because tiny clearance drops breach toxicity MTC cleanly.",
    },
    {
        "id": "ph-q5",
        "unit_id": "ph3-receptor-pd",
        "question": "How does adding a reversible Competitive Antagonist transform a full agonist's semi-log Hill dose–response curve?",
        "options": [
            "Shifts EC_50 strictly RIGHT (lower apparent potency) while keeping full E_max = 100% surmountable!",
            "Shifts EC_50 left toward zero",
            "Slashes maximum achievable E_max ceiling irreversibly",
            "Eliminates Hill slope cooperativity cleanly",
        ],
        "correct_index": 0,
        "explanation": "Flooding more agonist competes directly against reversible inhibitors at shared active sites to restore 100% maximum effect.",
    },
    {
        "id": "ph-q6",
        "unit_id": "ph3-receptor-pd",
        "question": "Why can't even a 1,000x agonist surge restore full 100% E_max in the presence of a Non-Competitive (or irreversible) antagonist?",
        "options": [
            "Non-competitive blockers destroy functional receptors or lock allosteric sites regardless of orthosteric agonist excess!",
            "Agonists precipitate out of blood above 100 nM",
            "Kidney clearance doubles instantaneously",
            "Non-competitive antagonists alter EC_50 leftward",
        ],
        "correct_index": 0,
        "explanation": "When total available downstream receptors drop, the system ceiling E_max compresses downward permanently until new receptors synthesize.",
    },
    {
        "id": "ph-q7",
        "unit_id": "ph3-receptor-pd",
        "question": "Why can administering a Partial Agonist (Emax=55%) to someone saturated on a Full Agonist unexpectedly precipitate acute withdrawal?",
        "options": [
            "Displacing 100%-efficacy full agonists from receptors with high-affinity 55%-efficacy partial blockers drops net tissue signaling sharply!",
            "Partial agonists block liver cytochrome enzymes",
            "Partial agonists act solely as pure non-competitive inhibitors",
            "They invert Hill coefficients negative",
        ],
        "correct_index": 0,
        "explanation": "Replacing full 100% agonist occupancy with a lower-ceiling 55% partial agonist reduces overall receptor activation acutely.",
    },
    {
        "id": "ph-q8",
        "unit_id": "ph4-innate-adaptive",
        "question": "Why do primary naive infections surge painfully for ~5–10 days before specific IgG antibodies bring pathogen counts down?",
        "options": [
            "Out of billions of diverse lymphocytes, only rare antigen-specific clones activate via MHC and must divide exponentially!",
            "Stomach acid neutralizes native antibodies during Day 1",
            "Antibodies cannot bind bacteria above 37°C",
            "Vaccines weaken innate macrophage phagocytosis",
        ],
        "correct_index": 0,
        "explanation": "Clonal selection + exponential division from 1 rare B-cell takes ~7–10 days to synthesize protective antibody titers.",
    },
    {
        "id": "ph-q9",
        "unit_id": "ph5-memory-vaccines",
        "question": "Why did our Secondary Memory Immunity simulation clear the EXACT same viral challenge asymptomatically by Day 1.5 instead of peaking at 64 on Day 12?",
        "options": [
            "Memory B-cells plus lingering affinity-matured IgG start ~18–60x higher, pushing net pathogen growth negative immediately!",
            "Pathogens stop dividing in memory hosts",
            "Secondary responses bypass B-cells completely",
            "Adaptive fever turns lower by 5°C",
        ],
        "correct_index": 0,
        "explanation": "Higher starting clonal pool and affinity-matured antibodies extinguish infection long before tissue damage crosses symptom threshold.",
    },
    {
        "id": "ph-q10",
        "unit_id": "ph6-amr-evolution",
        "question": "What happens when antibiotic concentration sits inside the Mutant Selection Window (MIC < C < MPC, e.g., C=4.5 between 2 and 8)?",
        "options": [
            "Kills wild-type sensitive competitors cleanly while sparing pre-existing resistant mutants—driving explosive ~98% superbug takeover!",
            "Eradicates both sensitive and resistant bacteria equally fast",
            "Mutates antibiotic chemistry safely back into vitamins",
            "Prevents all horizontal gene transfer permanently",
        ],
        "correct_index": 0,
        "explanation": "Ecological Competitive Release frees all space and nutrients directly for resistant strains whenever C stalls below MPC!",
    },
    {
        "id": "ph-q11",
        "unit_id": "ph6-amr-evolution",
        "question": "Why can quitting an effective C=12 antibiotic course prematurely on Day 3 cause clinical relapse even if no resistant superbugs took over?",
        "options": [
            "Residual dormant/surviving bacteria rebound exponentially once antibiotic pressure vanishes before immune clearance finishes!",
            "Antibiotics boost pathogen division after 72 hours",
            "Liver enzymes turn remaining bacteria harmless",
            "Volume of distribution shrinks to zero",
        ],
        "correct_index": 0,
        "explanation": "Stopping therapy purely on early symptom improvement leaves small viable bacterial reservoirs ready to regrow smoothly.",
    },
    {
        "id": "ph-q12",
        "unit_id": "ph6-amr-evolution",
        "question": "How did pairing Dual Combo Antibiotics eradicate infection completely at C=6.5 where single-drug C=4.5 bred resistance?",
        "options": [
            "Independent lethal targets cut Mutant Prevention Concentration cleanly (MPC 8.0 -> 3.5), closing the selection window!",
            "Combining drugs freezes renal clearance to zero",
            "Single bacteria divide 10x slower permanently under salt",
            "Combination drugs replace adaptive IgG antibodies",
        ],
        "correct_index": 0,
        "explanation": "Requiring simultaneous multi-target resistance slashes MPC dramatically below achievable safe serum concentrations (HIV HAART / TB standard!).",
    },
]

PHARMA_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "ph-r1",
        "unit_id": "ph1-pk-adme",
        "topic": "Half-Life & Steady-State Timing vs Magnitude",
        "prompt": "Explain why doubling a daily maintenance dose doubles steady-state plasma concentration C_ss cleanly yet leaves the TIME to reach steady state unchanged.",
        "rubric_criteria": [
            "States steady state scales linearly with dosing rate (Dose/tau) / Clearance",
            "Shows fraction of steady state remaining after k doses follows 0.5^n depending strictly on half-life t_{1/2}",
            "Explains why reaching >90% plateau takes 4–5 half-lives regardless of mg size",
        ],
        "model_answer": "Steady-state plasma height is directly proportional to Dose/(tau * CL). However, the exponential approach fraction (1 - e^{-k_e t}) depends exclusively on elimination rate k_e = ln(2)/t_{1/2}—so doubling mg doubles height cleanly after the exact same 4–5 half-lives.",
    },
    {
        "id": "ph-r2",
        "unit_id": "ph2-loading-renal",
        "topic": "Loading Bolus vs Maintenance Under Renal Failure",
        "prompt": "Walk through how you safely dose a nephrotoxic narrow-TI antibiotic in an ICU patient with GFR reduced by 60%.",
        "rubric_criteria": [
            "Administers unreduced initial Loading Dose calculated from V_d * target C to cross MEC at hour 0",
            "Scales down ongoing maintenance rate (lower dose or wider tau) proportionally to 0.40x clearance",
            "Prevents slow toxic accumulation above MTC threshold",
        ],
        "model_answer": "Because V_d stays normal in acute renal injury, give a full Loading Dose immediately to enter the therapeutic window on Day 0. Then slash ongoing Maintenance Dose (or extend dosing intervals 2.5x) so reduced renal clearance never stacks troughs past toxic MTC.",
    },
    {
        "id": "ph-r3",
        "unit_id": "ph3-receptor-pd",
        "topic": "Competitive vs Non-Competitive Antagonist Clinical Rescue",
        "prompt": "Contrast reversing an opioid overdose via competitive Naloxone (Narcan) against an irreversible covalent antagonist bound to target receptors.",
        "rubric_criteria": [
            "Shows competitive blockers shift agonist EC_50 right without reducing E_max ceiling",
            "Notes raising agonist or antagonist concentrations reversibly tilts receptor occupancy ratios",
            "Explains non-competitive / irreversible blockers compress E_max irreversibly regardless of agonist flooding",
        ],
        "model_answer": "Competitive blockers compete symmetrically at the binding site—higher Naloxone shifts opioid EC_50 steeply right to restore breathing, and extreme agonist doses can re-displace it. Non-competitive blockers disable receptors outright, depressing maximal E_max ceiling regardless of agonist excess.",
    },
    {
        "id": "ph-r4",
        "unit_id": "ph4-innate-adaptive",
        "topic": "Clonal Expansion Delay in Naive Infection",
        "prompt": "Why does a first infection trigger fever and rising pathogen loads for roughly a week even inside a healthy young immune system?",
        "rubric_criteria": [
            "Notes pre-exposure clone frequency is tiny (~1 in 10^5 naive lymphocytes)",
            "Traces APC MHC presentation, clonal selection & exponential B/T mitosis time lag",
            "Explains innate inflammation buys containment time before peak antibody titers arrive",
        ],
        "model_answer": "Naive immunity holds only minuscule precursor clones matching a novel antigen. Dendritic MHC presentation plus serial exponential doublings require 5–10 days before neutralizing antibodies match viral replication speeds.",
    },
    {
        "id": "ph-r5",
        "unit_id": "ph5-memory-vaccines",
        "topic": "Memory Kinetics & Asymptomatic Sterilizing Immunity",
        "prompt": "Contrast quantitative curves between Primary Infection and Vaccinated Secondary Exposure—why do most symptoms disappear entirely?",
        "rubric_criteria": [
            "Points out enlarged initial memory B/T pool and elevated baseline high-affinity IgG",
            "Shows instant antibody surge pushes net viral dP/dt < 0 far below symptomatic threshold",
            "Identifies faster somatic affinity maturation improving neutralization potency",
        ],
        "model_answer": "Memory hosts begin with pre-expanded antigen-specific clones and affinity-matured IgG. When re-exposed, instant neutralization pins pathogen growth cleanly below tissue-damage/symptom thresholds (~5 units vs 64 naive) and clears infection within ~1–2 days.",
    },
    {
        "id": "ph-r6",
        "unit_id": "ph6-amr-evolution",
        "topic": "Mutant Selection Window & Combination Synergy",
        "prompt": "Why is taking HALF-STRENGTH leftover antibiotics worse evolutionary medicine than either hitting cleanly above MPC or using dual-drug therapy?",
        "rubric_criteria": [
            "Defines Mutant Selection Window (MIC < Conc < MPC) killing sensitive competitors selectively",
            "Explains Competitive Release removes resource limits cleanly for pre-existing resistant mutants",
            "Shows dual-drug combinations cut single-mutation escape probability quadratically, dropping effective MPC",
        ],
        "model_answer": "Concentrations inside MIC < C < MPC wipe out helpful sensitive competitors without killing partially resistant mutants—causing rapid Competitive Release takeover (>95% resistant). Exceeding MPC or pairing dual drugs requires nearly impossible simultaneous escape mutations.",
    },
]

PHARMA_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "A.V. Hill & Langley — Receptor Occupancy Law (1905–1910)",
        "finding": "Formulated reversible drug–receptor mass action kinetics & cooperative Hill binding sigmoids separating potency from ceiling efficacy.",
        "lesson": "Receptors act like saturable molecular locks—never linear proportional switches!",
    },
    {
        "title": "Gerhard Domagk & Alexander Fleming — Penicillin Era (1928–1944)",
        "finding": "Transformed bacterial pneumonia and wound infections from fatal roulette into 90%+ curable targets—while warning immediately of resistance under low doses!",
        "lesson": "Fleming warned explicitly in his 1945 Nobel lecture against sub-lethal underdosing.",
    },
    {
        "title": "Macfarlane Burnet — Clonal Selection Theory (1957)",
        "finding": "Proved the immune system pre-generates diverse random B/T receptors first—then selectively expands ONLY clones matching invading antigens.",
        "lesson": "Evolution inside your lymph nodes creates lifetime vaccine memory without knowing tomorrow's microbes.",
    },
    {
        "title": "Rowland & Tozer — Clinical Pharmacokinetics (1970s–Modern)",
        "finding": "Unified V_d loading math, renal clearance scaling & therapeutic-window TDM to slash organ toxicity in ICU hospital care.",
        "lesson": "Load for volume, maintain for clearance!",
    },
    {
        "title": "Drlica — Mutant Selection Window (MIC vs MPC, 2003)",
        "finding": "Showed sub-MPC concentrations drive competitive release of resistant bacteria while dual combination regimens close the window cleanly.",
        "lesson": "In evolutionary medicine, half-strength dosing trains the exact adversary you wanted to kill.",
    },
    {
        "title": "Triple-Drug HIV HAART & mRNA Vaccines (1996–2023)",
        "finding": "Paired independent viral enzyme inhibitors (crushing escape odds cleanly) with programmable antigen priming bypassing slow primary clonal lags.",
        "lesson": "Multi-target synergy + pre-armed immunological memory defeat even fast-mutating pathogens.",
    },
]

PHARMA_LIBRARY: list[dict[str, str]] = [
    {
        "title": "Basic & Clinical Pharmacology (15th Ed.)",
        "author": "Bertram G. Katzung",
        "category": "Canonical Medical Text",
        "why": "Crystal-clear foundation bridging PK clearance/half-lives, loading doses & competitive vs non-competitive PD curves.",
    },
    {
        "title": "Janeway's Immunobiology",
        "author": "Kenneth Murphy & Casey Weaver",
        "category": "Immunology Bible",
        "why": "Definitive mechanistic narrative connecting innate TLRs, MHC presentation, clonal expansion & durable vaccine memory.",
    },
    {
        "title": "How the Immune System Works",
        "author": "Lauren M. Sompayrac",
        "category": "Intuitive Primer",
        "why": "Fast, witty conceptual walkthrough making B/T clonal expansion and primary/secondary kinetics click effortlessly.",
    },
    {
        "title": "Goodman & Gilman's The Pharmacological Basis of Therapeutics",
        "author": "Laurence Brunton et al.",
        "category": "Reference Encyclopaedia",
        "why": "Gold-standard clinical reference linking receptor pharmacology directly to real antimicrobial resistance & ICU dosing.",
    },
]

PHARMA_GLOSSARY: list[dict[str, str]] = [
    {"term": "Pharmacokinetics (PK)", "definition": "What the body does to the drug across time: Absorption, Distribution, Metabolism & Excretion (ADME)."},
    {"term": "Pharmacodynamics (PD)", "definition": "What the drug does to the body at receptors: affinity, potency EC_50, Hill slope & efficacy E_max."},
    {"term": "Elimination Half-Life (t_1/2)", "definition": "Time for serum concentration to drop 50% (0.693 V_d / CL); governs time to steady state (4–5 t_1/2)."},
    {"term": "Volume of Distribution (V_d)", "definition": "Apparent fluid volume tying administered dose directly to initial serum concentration (Dose / C_0)."},
    {"term": "Clearance (CL)", "definition": "Blood plasma volume scrubbed clean of drug per hour (L/h); sets maintenance dosing rate at steady state."},
    {"term": "Loading Dose", "definition": "Initial high bolus (V_d * C_target) filling tissues into the therapeutic window immediately at hour 0."},
    {"term": "Therapeutic Window (MEC–MTC)", "definition": "Safe plasma concentration band bounded below by Minimum Effective (MEC) and above by Toxic (MTC) limits."},
    {"term": "EC_50 (Potency)", "definition": "Agonist concentration producing 50% of maximal drug response—smaller EC_50 means higher potency."},
    {"term": "E_max (Intrinsic Efficacy)", "definition": "Maximum ceiling clinical response achievable regardless of saturating agonist dose."},
    {"term": "Competitive Antagonist", "definition": "Reversible active-site blocker shifting EC_50 rightward while leaving E_max=100% fully surmountable."},
    {"term": "Non-Competitive Antagonist", "definition": "Allosteric or covalent blocker capping maximal E_max downward irreversibly even under agonist excess."},
    {"term": "Partial Agonist", "definition": "Ligand binding receptors with sub-maximal intrinsic ceiling (e.g., 55%), blocking stronger full agonists."},
    {"term": "Clonal Selection & Expansion", "definition": "Targeted proliferation of rare antigen-matched B/T lymphocytes taking ~5–10 days during naive infection."},
    {"term": "Secondary Memory Response", "definition": "Rapid high-affinity IgG antibody wave from memory B-cells clearing re-exposures asymptomatically."},
    {"term": "MIC (Minimum Inhibitory Conc.)", "definition": "Lowest antibiotic concentration halting visible growth of wild-type sensitive bacteria."},
    {"term": "MPC (Mutant Prevention Conc.)", "definition": "Higher concentration required to suppress growth of single-step antibiotic-resistant mutants cleanly."},
    {"term": "Mutant Selection Window (MSW)", "definition": "Dangerous dosing zone (MIC < C < MPC) killing sensitive competitors while breeding resistant superbugs."},
    {"term": "Competitive Release", "definition": "Explosive surge of minority resistant mutants once sub-optimal antibiotics clear competing sensitive flora."},
]

PHARMA_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "zvio_riFvQE",
        "title": "Pharmacokinetics Made Easy — ADME, Half-Life & Clearance",
        "channel": "Speed Pharmacology",
        "focus": "Volume of distribution, first-order half-lives, loading vs maintenance",
    },
    {
        "youtube_id": "wX-y0M_t-Ww",
        "title": "Pharmacodynamics Made Easy — Agonists, Antagonists & EC50",
        "channel": "Speed Pharmacology",
        "focus": "Competitive right-shift vs non-competitive ceiling drop & partial agonists",
    },
    {
        "youtube_id": "zQGOcOUBi6s",
        "title": "The Immune System Explained I — Bacteria Infection & Memory",
        "channel": "Kurzgesagt – In a Nutshell",
        "focus": "Innate phagocytes, dendritic MHC priming & adaptive B/T antibody surge",
    },
    {
        "youtube_id": "znQK8odjzxI",
        "title": "The Antibiotic Apocalypse Explained",
        "channel": "Kurzgesagt – In a Nutshell",
        "focus": "Evolutionary selection of resistant superbugs & antimicrobial stewardship",
    },
]

PHARMA_SRS_CARDS: list[dict[str, Any]] = [
    # Unit 1
    {"id": "ph-c1", "unit_id": "ph1-pk-adme", "topic": "Half-Life & Steady State", "difficulty": "easy", "card_type": "formula", "front": "How many elimination half-lives does ANY constant maintenance regimen take to exceed 93% of steady-state plasma levels?", "back": "4 to 5 half-lives (4 t_{1/2} = 93.8%, 5 t_{1/2} = 96.9%), strictly independent of dose size!", "hint": "Geometric sum 1 - 0.5^n.", "formula_or_smiles": "t_ss = 4..5 * t_1/2"},
    {"id": "ph-c2", "unit_id": "ph1-pk-adme", "topic": "Half-Life Equation", "difficulty": "medium", "card_type": "formula", "front": "Write the fundamental PK formula relating elimination half-life t_{1/2}, Volume of Distribution V_d, and Clearance CL.", "back": "t_{1/2} = 0.693 * V_d / CL — larger tissue volume extends half-life; faster clearance shortens it!", "hint": "ln(2) ≈ 0.693.", "formula_or_smiles": "t_1/2 = 0.693 * V_d / CL"},
    {"id": "ph-c3", "unit_id": "ph1-pk-adme", "topic": "ADME Acronym", "difficulty": "easy", "card_type": "concept", "front": "Define the four ADME pillars spanning Pharmacokinetics.", "back": "Absorption (gut/IV to blood), Distribution (blood to tissue V_d), Metabolism (liver CYP breakdown) & Excretion (kidney/bile removal).", "hint": "What the body does to the drug.", "formula_or_smiles": "A-D-M-E"},
    {"id": "ph-c4", "unit_id": "ph1-pk-adme", "topic": "First-Order Decay", "difficulty": "easy", "card_type": "concept", "front": "What distinguishes First-Order elimination (most drugs) from Zero-Order saturation (alcohol, high phenytoin)?", "back": "First-order eliminates a constant FRACTION per hour (clean exponential t_{1/2}); Zero-order eliminates a fixed mg/hr because enzymes saturate!", "hint": "Constant % vs constant mg.", "formula_or_smiles": "1st: Rate ~ [C] | 0th: Constant"},
    {"id": "ph-c5", "unit_id": "ph1-pk-adme", "topic": "Bioavailability (F)", "difficulty": "medium", "card_type": "formula", "front": "What is oral Bioavailability F, and why does First-Pass hepatic metabolism slash propranolol or morphine F cleanly below 100%?", "back": "F = AUC_oral / AUC_IV; gut portal blood passes straight through liver enzymes BEFORE entering systemic circulation!", "hint": "IV F = 1.0 by definition.", "formula_or_smiles": "F = Fraction reaching systemic blood"},
    {"id": "ph-c6", "unit_id": "ph1-pk-adme", "topic": "Dose Rate Balance", "difficulty": "medium", "card_type": "formula", "front": "At steady state, write the equilibrium equation linking Dosing Rate to Clearance and C_{ss,avg}.", "back": "Maintenance Rate (F * Dose / tau) = CL * C_{ss,avg} — doubling dose doubles C_{ss} cleanly!", "hint": "Input rate equals output rate.", "formula_or_smiles": "Dose / tau = CL * C_ss"},

    # Unit 2
    {"id": "ph-c7", "unit_id": "ph2-loading-renal", "topic": "Loading Dose Formula", "difficulty": "easy", "card_type": "formula", "front": "Write the clinical formula for an urgent IV Loading Dose targeting initial plasma level C_target.", "back": "Loading Dose = V_d * C_target / F (notice kidney Clearance CL NEVER enters Loading Dose math!)", "hint": "Fill distribution tank V_d immediately.", "formula_or_smiles": "LD = V_d * C_target"},
    {"id": "ph-c8", "unit_id": "ph2-loading-renal", "topic": "Renal Clearance Rule", "difficulty": "medium", "card_type": "intuition", "front": "In chronic kidney disease (GFR cut 60%), which changes dramatically: Loading Dose or Maintenance Dose?", "back": "Keep full Loading Dose (V_d unchanged) cleanly, while cutting Maintenance Dose (or widening interval) proportional to fallen CL!", "hint": "Load for V_d; maintain for CL.", "formula_or_smiles": "Full LD + Reduced MD"},
    {"id": "ph-c9", "unit_id": "ph2-loading-renal", "topic": "Therapeutic Window", "difficulty": "easy", "card_type": "concept", "front": "Define the clinical bounds MEC and MTC framing the Therapeutic Window.", "back": "Minimum Effective Concentration (MEC) below which therapy fails, up to Minimum Toxic Concentration (MTC) above which harm starts.", "hint": "Goal: keep troughs >= MEC and peaks <= MTC.", "formula_or_smiles": "MEC <= Plasma [C] <= MTC"},
    {"id": "ph-c10", "unit_id": "ph2-loading-renal", "topic": "Therapeutic Index", "difficulty": "easy", "card_type": "formula", "front": "Contrast Therapeutic Index TI = TD_50 / ED_50 for penicillin (~100+) vs warfarin/digoxin/lithium (~2).", "back": "Low-TI narrow-window drugs tolerate tiny PK variance and require close serum monitoring vs wide safety margins.", "hint": "Ratio of toxic median to effective median.", "formula_or_smiles": "TI = TD_50 / ED_50"},
    {"id": "ph-c11", "unit_id": "ph2-loading-renal", "topic": "Ion Trapping Excretion", "difficulty": "hard", "card_type": "intuition", "front": "Why does alkalinizing urine via sodium bicarbonate speed excretion of aspirin (weak acid overdose)?", "back": "High pH shifts weak acid HA -> ionized A^- cleanly inside kidney tubules, trapping polarity away from lipid reabsorption!", "hint": "Charged ions cannot cross renal lipid membranes.", "formula_or_smiles": "Base urine traps weak acids"},
    {"id": "ph-c12", "unit_id": "ph2-loading-renal", "topic": "Splitting Dose Intervals", "difficulty": "medium", "card_type": "intuition", "front": "How can giving 50 mg q4h instead of 100 mg q8h help a drug with narrow MEC–MTC window without altering C_{ss,avg}?", "back": "Smaller more frequent doses keep identical daily mg/hr average while shrinking peak-to-trough swings cleanly inside [MEC, MTC]!", "hint": "Smooths sawtooth oscillations.", "formula_or_smiles": "Smaller tau cuts Peak-Trough swing"},

    # Unit 3
    {"id": "ph-c13", "unit_id": "ph3-receptor-pd", "topic": "Potency vs Efficacy", "difficulty": "easy", "card_type": "concept", "front": "On semi-log dose–response plots, which axis pins Drug Potency (EC_50) vs Intrinsic Efficacy (E_max)?", "back": "EC_50 is horizontal left/right shift (mg/nM needed); E_max is vertical plateau height ceiling (% maximal effect)!", "hint": "Left = more potent; Higher = more efficacious.", "formula_or_smiles": "EC_50 (X) vs E_max (Y)"},
    {"id": "ph-c14", "unit_id": "ph3-receptor-pd", "topic": "Competitive Antagonist", "difficulty": "medium", "card_type": "formula", "front": "How does competitive inhibitor concentration [I] shift apparent agonist EC_50 cleanly via the Gaddum–Schild equation?", "back": "EC_50' = EC_50 * (1 + [I] / K_i) — shifting curves right while preserving E_max = 100% fully surmountable!", "hint": "Schild fold shift.", "formula_or_smiles": "EC50' = EC50 * (1 + [I]/Ki)"},
    {"id": "ph-c15", "unit_id": "ph3-receptor-pd", "topic": "Non-Competitive Antagonist", "difficulty": "medium", "card_type": "concept", "front": "Contrast Non-Competitive inhibition against Competitive blockade cleanly on E_max and EC_50.", "back": "Non-competitive blockers slash E_max downward (E_max / (1 + [I]/K_i)) irreversibly with little EC_50 change—NEVER surmountable!", "hint": "Ceiling collapses downward.", "formula_or_smiles": "E_max drops; EC_50 unchanged"},
    {"id": "ph-c16", "unit_id": "ph3-receptor-pd", "topic": "Partial Agonist Paradox", "difficulty": "hard", "card_type": "intuition", "front": "How can a single molecule act as an agonist ALONE yet behave functionally as an antagonist alongside a full agonist?", "back": "Partial agonists hold E_max < 100% (e.g., 55%): alone they stimulate 55%, yet outcompeting full agonists drags tissue signaling DOWN from 100% to 55%!", "hint": "Precipitated withdrawal mechanism.", "formula_or_smiles": "E_max_partial < 100%"},
    {"id": "ph-c17", "unit_id": "ph3-receptor-pd", "topic": "Hill Coefficient n", "difficulty": "medium", "card_type": "formula", "front": "What does raising Hill exponent n > 1 vs n < 1 do cleanly to a receptor concentration–response curve?", "back": "Positive cooperativity n > 1 steepens binding into a sharp digital ON/OFF switch; n < 1 stretches wide shallow responses!", "hint": "E = E_max * C^n / (EC_50^n + C^n).", "formula_or_smiles": "Hill slope n = steepness"},
    {"id": "ph-c18", "unit_id": "ph3-receptor-pd", "topic": "Spare Receptors", "difficulty": "hard", "card_type": "concept", "front": "When maximal physiological response occurs cleanly at <10% receptor occupancy (K_d >> EC_50), what explains it?", "back": "Spare receptor reserve amplifies downstream G-protein signals smoothly—so small irreversible blocks shift EC_50 right FIRST before E_max drops!", "hint": "Amplification reserve buffers early loss.", "formula_or_smiles": "EC_50 < K_d via Reserve"},

    # Unit 4
    {"id": "ph-c19", "unit_id": "ph4-innate-adaptive", "topic": "Innate vs Adaptive Timing", "difficulty": "easy", "card_type": "concept", "front": "Contrast Innate vs Adaptive immune speed, specificity, and memory.", "back": "Innate fires in minutes via germline PAMPs with zero memory; Adaptive takes 5–10 days for precision clonal expansion + durable memory!", "hint": "Fast broad guard vs custom sniper factory.", "formula_or_smiles": "Innate (Min) vs Adaptive (Days)"},
    {"id": "ph-c20", "unit_id": "ph4-innate-adaptive", "topic": "MHC Class I vs II", "difficulty": "medium", "card_type": "concept", "front": "Which cells express MHC Class I vs MHC Class II, and which T-cell lineages inspect each?", "back": "ALL nucleated cells show endogenous MHC I to CD8+ killers; Professional APCs display exogenous peptides on MHC II to CD4+ helpers!", "hint": "Rule of 8: I x 8 = 8, II x 4 = 8.", "formula_or_smiles": "MHC-I -> CD8 | MHC-II -> CD4"},
    {"id": "ph-c21", "unit_id": "ph4-innate-adaptive", "topic": "Clonal Selection Mechanism", "difficulty": "medium", "card_type": "concept", "front": "Do B-cells mutate their receptors AFTER seeing viruses to fit them, or are diverse clones made BEFORE infection?", "back": "V(D)J recombination pre-builds ~10^9 random specificities BEFORE birth—invading antigens strictly SELECT & expand pre-existing matches!", "hint": "Burnet's pre-built lock library.", "formula_or_smiles": "Pre-built V(D)J -> Selection"},
    {"id": "ph-c22", "unit_id": "ph4-innate-adaptive", "topic": "Pathogen Peak Delay", "difficulty": "easy", "card_type": "intuition", "front": "Why does an unprimed viral infection double cleanly into symptomatic fever before antibodies bring it down near Day 10?", "back": "A single rare specific B-cell takes ~10–15 mitotic cell cycles to proliferate into enough antibody plasma factories to reverse dP/dt!", "hint": "Exponential race between virus and lymphocytes.", "formula_or_smiles": "Slow naive B -> High Peak P"},
    {"id": "ph-c23", "unit_id": "ph4-innate-adaptive", "topic": "TLR Pattern Sensing", "difficulty": "easy", "card_type": "concept", "front": "How do dendritic cells recognize bacterial invaders instantly without ever seeing that specific species before?", "back": "Toll-Like Receptors bind conserved non-human pathogen molecules (LPS, flagellin, dsRNA) impossible to mutate away!", "hint": "PAMPs trigger co-stimulation.", "formula_or_smiles": "PAMP + TLR -> Dendritic Licensing"},
    {"id": "ph-c24", "unit_id": "ph4-innate-adaptive", "topic": "B-Cell T-Cell Co-Stimulation", "difficulty": "hard", "card_type": "concept", "front": "Why do protein antigens require TWO signals (BCR bind + CD4 T-helper CD40L handshake) to trigger B-cell class switching?", "back": "Two-factor verification prevents rogue self-reactive B-cells from blasting autoimmune antibodies unilaterally!", "hint": "Signal 1 + Signal 2 safety gate.", "formula_or_smiles": "Signal 1 + Signal 2 -> Class Switch"},

    # Unit 5
    {"id": "ph-c25", "unit_id": "ph5-memory-vaccines", "topic": "Primary IgM vs Secondary IgG", "difficulty": "easy", "card_type": "concept", "front": "Contrast antibody class, lag time, and peak magnitude in Primary vs Secondary immune responses.", "back": "Primary shows slow weak IgM then modest IgG after ~10 days; Secondary blasts 10x stronger affinity-matured IgG in 1–3 days!", "hint": "Immediate high-affinity shield.", "formula_or_smiles": "2nd Response: Faster, Stronger IgG"},
    {"id": "ph-c26", "unit_id": "ph5-memory-vaccines", "topic": "Somatic Hypermutation", "difficulty": "medium", "card_type": "concept", "front": "Where and how do antibodies evolve 100x tighter binding affinity over successive weeks or booster shots?", "back": "Inside lymph node Germinal Centers, AID introduces point mutations in B-cell receptors competing for limited antigen survival signals!", "hint": "Darwinian selection inside lymph nodes.", "formula_or_smiles": "Germinal Center Selection -> Affinity"},
    {"id": "ph-c27", "unit_id": "ph5-memory-vaccines", "topic": "Sterilizing Asymptomatic Shield", "difficulty": "easy", "card_type": "intuition", "front": "How do vaccines prevent symptomatic disease even without putting a physical shield around nose cells?", "back": "Elevated baseline IgG + pre-expanded memory cells turn dP/dt negative cleanly at Day 0–1 long before pathogen bursts trigger inflammation!", "hint": "Wins the differential-equation race early.", "formula_or_smiles": "Peak P < Symptom Threshold"},
    {"id": "ph-c28", "unit_id": "ph5-memory-vaccines", "topic": "Adjuvant Function", "difficulty": "medium", "card_type": "concept", "front": "Why do purified subunit protein vaccines often require adjuvants (like alum or lipid nanoparticles) to build durable immunity?", "back": "Pure proteins trigger Signal 1 without Signal 2 alarm—adjuvants mimic PAMP danger cues activating dendritic MHC/CD80 licensing!", "hint": "Supplying innate danger context.", "formula_or_smiles": "Antigen + Adjuvant = Robust Memory"},
    {"id": "ph-c29", "unit_id": "ph5-memory-vaccines", "topic": "mRNA Class I Pathway", "difficulty": "medium", "card_type": "concept", "front": "Why do mRNA vaccines build strong CD8 killer T-cells alongside antibodies compared to dead protein shots?", "back": "Synthesizing viral spike proteins inside host cytoplasm feeds endogenous MHC Class I presentation directly alongside external MHC II!", "hint": "Inside translation triggers both MHC I & II.", "formula_or_smiles": "Endogenous Spike -> MHC I + II"},
    {"id": "ph-c30", "unit_id": "ph5-memory-vaccines", "topic": "Herd Threshold Formula", "difficulty": "medium", "card_type": "formula", "front": "Given basic reproduction number R_0 (e.g., measles R_0 ≈ 15), compute critical vaccine coverage p_c halting outbreaks.", "back": "p_c = 1 − 1/R_0 (for R_0 = 15, p_c = 14/15 ≈ 93.3% immunity needed cleanly).", "hint": "Forces R_eff = R_0 * (1 - p) < 1.", "formula_or_smiles": "p_c = 1 - 1 / R_0"},

    # Unit 6
    {"id": "ph-c31", "unit_id": "ph6-amr-evolution", "topic": "Mutant Selection Window", "difficulty": "easy", "card_type": "formula", "front": "Define the dangerous Mutant Selection Window (MSW) in antibiotic pharmacodynamics.", "back": "Concentrations strictly ABOVE wild-type MIC yet BELOW Mutant Prevention Concentration (MIC < C < MPC) selecting selectively for superbugs!", "hint": "Between 2.0 and 8.0 in our simulator.", "formula_or_smiles": "MIC < C < MPC = MSW Danger"},
    {"id": "ph-c32", "unit_id": "ph6-amr-evolution", "topic": "Competitive Release", "difficulty": "medium", "card_type": "intuition", "front": "How do trace low-dose antibiotics actually GROW resistant bacterial counts faster than giving zero antibiotics?",
            "back": "Sensitive bacteria normally starve minor resistant mutants of nutrients/space; sub-MPC drugs kill ONLY sensitive rivals, releasing mutants!", "hint": "Clearing competitors lets mutants explode.", "formula_or_smiles": "Kill Sensitive -> Free Mutant Niche"},
    {"id": "ph-c33", "unit_id": "ph6-amr-evolution", "topic": "Early Stop Day 3 Hazard", "difficulty": "easy", "card_type": "intuition", "front": "Why do doctors warn sharply against stopping antibiotics the day fever breaks?",
            "back": "Dropping tissue levels early leaves hardy residual subpopulations rebounding smoothly toward original infectious loads.", "hint": "Course length finishes clearance past zero rebound.", "formula_or_smiles": "Early Stop -> Bacterial Relapse"},
    {"id": "ph-c34", "unit_id": "ph6-amr-evolution", "topic": "Combination Synergy Math", "difficulty": "medium", "card_type": "formula", "front": "If single-drug resistance arises cleanly at probability 10^{-7} per cell, what is dual-mutation probability under non-cross-resistant Combo Therapy?",
            "back": "10^{-7} x 10^{-7} = 10^{-14} — far rarer than total bacteria inside an infected human, crashing effective MPC cleanly!", "hint": "Independent target probability multiplication.", "formula_or_smiles": "p(R1 & R2) = p^2 << 1/Cells"},
    {"id": "ph-c35", "unit_id": "ph6-amr-evolution", "topic": "Beta-Lactam vs Efflux Pumps", "difficulty": "medium", "card_type": "concept", "front": "Name two distinct molecular tricks bacteria evolve to raise effective MIC/MPC.", "back": "Enzymatic drug destruction (beta-lactamases chewing penicillin) or membrane efflux pumps actively spitting antibiotics back out!", "hint": "Chew it up or pump it out.", "formula_or_smiles": "Destroy Enzyme | Efflux Pump | Mutate Target"},
    {"id": "ph-c36", "unit_id": "ph6-amr-evolution", "topic": "Fitness Cost & Stewardship", "difficulty": "easy", "card_type": "intuition", "front": "Why do many resistant superbugs lose ground back toward sensitive wild-type strains once antibiotic selection stops long-term?", "back": "Carrying extra resistance pumps/enzymes burns extra ATP growth budget (notice r_R=0.72 < r_S=0.85)—so stewardship helps sensitive flora win!", "hint": "Notice wild-type grows faster without drug!", "formula_or_smiles": "No Drug -> Sensitive Outgrows Mutant"},
]


def get_full_pharma_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "pharma",
        "title": "Pharmacology, Dosing & Immunology",
        "subtitle": "PK/PD Therapeutic Window & Loading Doses, Hill Agonist/Antagonist Curves, Adaptive Clonal Immunity & Antibiotic Resistance",
        "units": PHARMA_UNITS,
        "labs": PHARMA_LABS,
        "pk_presets": PK_PRESETS,
        "receptor_presets": RECEPTOR_PRESETS,
        "immunity_presets": IMMUNITY_PRESETS,
        "resistance_presets": RESISTANCE_PRESETS,
        "quiz_questions": PHARMA_QUIZ_QUESTIONS,
        "rubric_challenges": PHARMA_RUBRIC_CHALLENGES,
        "landmarks": PHARMA_LANDMARKS,
        "library": PHARMA_LIBRARY,
        "glossary": PHARMA_GLOSSARY,
        "related_videos": PHARMA_RELATED_VIDEOS,
        "srs_cards": PHARMA_SRS_CARDS,
    }
