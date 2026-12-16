"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Human Physiology & Organ Systems."""

from __future__ import annotations

from typing import Any

PHYSIOLOGY_UNITS: list[dict[str, Any]] = [
    {
        "id": "physio1-homeostasis",
        "code": "Unit 1",
        "title": "Homeostasis, Feedback Loops & Starling Fluid Compartments",
        "subtitle": "Set-Points, Negative vs Positive Feedback & Capillary Starling Forces",
        "duration_min": 20,
        "accent": "#f43f5e",
        "description": "See why biology lives inside dynamic steady-state corridors—from baroreceptor negative loops to positive oxytocin/clotting cascades and hydrostatic vs oncotic capillary balance.",
        "key_concepts": ["Negative Feedback", "Positive Feedforward", "Starling Capillary Forces", "Oncotic Pressure π", "ECF vs ICF Osmolarity"],
    },
    {
        "id": "physio2-cardio",
        "code": "Unit 2",
        "title": "Cardiovascular Hemodynamics, PV Loops & Poiseuille r⁴ Flow",
        "subtitle": "Frank-Starling Preload, Afterload Ejection Fraction & Arteriolar Tone",
        "duration_min": 24,
        "accent": "#fb7185",
        "description": "Unite CO = HR × SV and MAP = CO × TPR with the four valve-snap corners of the LV Pressure-Volume loop and the dramatic fourth-power vascular control of radius r⁴.",
        "key_concepts": ["PV Loop 4 Phases", "Frank-Starling Curve", "Poiseuille TPR ∝ 1/r⁴", "Ejection Fraction", "Baroreceptor Reflex"],
    },
    {
        "id": "physio3-respiratory",
        "code": "Unit 3",
        "title": "Respiratory Mechanics, Bohr Shift & Gas Transport",
        "subtitle": "Boyle's Negative-Pressure Breathing, Cooperative Hb & Bicarbonate Buffer",
        "duration_min": 22,
        "accent": "#38bdf8",
        "description": "Watch diaphragm volume expansion pull air inward, surf hemoglobin's sigmoidal saturation curve, and use active-muscle acidity (Bohr right shift) to dump oxygen right where mitochondria burn fuel.",
        "key_concepts": ["Boyle's Law Breathing", "Bohr Right Shift (CADET)", "Fetal HbF vs Adult HbA", "CO₂ Chloride Shift", "V/Q Matching"],
    },
    {
        "id": "physio4-renal",
        "code": "Unit 4",
        "title": "Renal Countercurrent Multiplier, Nephron & Acid-Base Balance",
        "subtitle": "Glomerular Filtration, Loop of Henle Osmolarity & Winter's ABG Compensation",
        "duration_min": 24,
        "accent": "#14b8a6",
        "description": "Follow plasma filtrate from Bowman's capsule down the water-permeable descending limb and salt-pumping ascending limb while ALD and ADH tune body water and H⁺/HCO₃⁻ balance.",
        "key_concepts": ["GFR Starling Balance", "Countercurrent Multiplier", "ADH Aquaporin-2", "RAAS & Aldosterone", "Winter's ABG Compensation"],
    },
    {
        "id": "physio5-endocrine",
        "code": "Unit 5",
        "title": "Endocrine Axes, Peptide vs Steroid Signaling & Fuel Control",
        "subtitle": "HPA Stress Cascade, Insulin GLUT4 vs Glucagon & GPCR vs Nuclear Receptors",
        "duration_min": 20,
        "accent": "#f59e0b",
        "description": "Distinguish rapid surface GPCR peptide waves from slow nuclear-transcription steroid pulses across the HPA cortisol axis, anterior pituitary FLAT PEG, and insulin/glucagon homeostasis.",
        "key_concepts": ["Peptide vs Steroid Action", "Anterior Pituitary FLAT PEG", "HPA Cortisol Feedback", "Insulin vs Glucagon", "Thyroid & PTH/Calcitonin"],
    },
    {
        "id": "physio6-immune",
        "code": "Unit 6",
        "title": "Innate & Adaptive Immunity: MHC Rule of 8 & Memory Clones",
        "subtitle": "Toll-Like Pattern Recognition, MHC Class I/II, Clonal Selection & IgG Memory",
        "duration_min": 22,
        "accent": "#a855f7",
        "description": "Decode how every nucleated cell displays internal threats on MHC I to CD8+ killers while professional APCs instruct CD4+ helpers via MHC II to launch long-lived IgG memory.",
        "key_concepts": ["Innate Barriers & Complement", "MHC I (CD8) vs MHC II (CD4)", "Somatic Recombination", "Clonal Selection", "Primary vs Secondary IgG"],
    },
]

PHYSIOLOGY_LABS: list[dict[str, Any]] = [
    {
        "id": "physiolab-1-cardio",
        "unit_id": "physio2-cardio",
        "title": "Lab 1 · Stretch Frank-Starling Preload & Halve Arteriolar Radius",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "See why halving arteriole radius spikes TPR 16x and trace all four valve openings on a PV loop.",
        "steps": [
            {"id": "physio1-s1", "title": "Inspect Baseline Resting PV Loop", "instruction": "Open Cardio & PV Loop Lab at 72 bpm, 120 mL EDV, and note CO (~5.0 L/min), EF (~58%), and MAP (~93 mmHg).", "intuition": "The area enclosed inside the PV loop equals external stroke work per heartbeat.", "takeaway": "Baseline healthy EF sits around 55–65%, leaving ventricular reserve for exercise.", "action": {"tab": "cardio-lab", "heartRateBpm": 72, "preloadEdvMl": 120, "afterloadMmhg": 90, "contractility": 1.0, "arterioleRadiusFactor": 1.0}},
            {"id": "physio1-s2", "title": "Simulate Exercise Sympathetic Surge", "instruction": "Set HR = 145 bpm, Preload = 145 mL, Contractility = 1.45, Radius = 1.25x (muscle vasodilation).", "intuition": "Sympathetic beta-1 drive raises HR and contractility (shrinking ESV) while local metabolites dilate skeletal muscle arterioles so MAP stays safe as CO triples!", "takeaway": "Matching contractility + active vasodilation boosts Cardiac Output massively without hypertensive blowout.", "action": {"tab": "cardio-lab", "heartRateBpm": 145, "preloadEdvMl": 145, "afterloadMmhg": 100, "contractility": 1.45, "arterioleRadiusFactor": 1.25}},
            {"id": "physio1-s3", "title": "Test Poiseuille 1/r⁴ Arteriolar Constriction", "instruction": "Drop Arteriole Radius Factor to 0.50x while keeping normal preload.", "intuition": "Halving vessel radius multiplies Total Peripheral Resistance by 2⁴ = 16x, slamming LV ejection into a steep afterload wall.", "takeaway": "Arteriolar radius is the single highest-leverage resistance knob in the circulation.", "action": {"tab": "cardio-lab", "heartRateBpm": 72, "preloadEdvMl": 120, "afterloadMmhg": 110, "contractility": 1.0, "arterioleRadiusFactor": 0.50}},
        ],
    },
    {
        "id": "physiolab-2-bohr",
        "unit_id": "physio3-respiratory",
        "title": "Lab 2 · Drive the Bohr Shift Inside Working Muscle",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Compare flat high-altitude loading with working-muscle acidosis unloading along hemoglobin's cooperative S-curve.",
        "steps": [
            {"id": "physio2-s1", "title": "Compare Adult HbA vs Fetal HbF & Myoglobin", "instruction": "Open O₂ Bohr & Renal ABG Lab and toggle Adult HbA, Fetal HbF, and Myoglobin.", "intuition": "Fetal HbF (missing His143 2,3-BPG binding) sits left of maternal HbA so placenta oxygen flows cleanly to the fetus, while myoglobin acts as a last-ditch hypoxic reserve.", "takeaway": "Left-shifted oxygen curves load easier; right-shifted curves unload easier.", "action": {"tab": "resp-renal-lab", "hbType": "fetal", "ph": 7.40, "paco2Mmhg": 40, "tempC": 37}},
            {"id": "physio2-s2", "title": "Trigger Working-Muscle Bohr Right Shift", "instruction": "Switch back to Adult HbA, drop pH to 7.15, raise PaCO₂ to 60 mmHg and Temp to 39.5°C.", "intuition": "Warm, acidic, CO₂-rich tissues stabilize Hb's taut T-state—raising P50 and unloading dramatically more O₂ across the exact same arterial-to-venous PO₂ drop!", "takeaway": "CADET faces Right: CO₂, Acid, 2,3-BPG, Exercise, Temperature.", "action": {"tab": "resp-renal-lab", "hbType": "adult", "ph": 7.15, "paco2Mmhg": 60, "tempC": 39.5, "bpgFactor": 1.3}},
            {"id": "physio2-s3", "title": "Test Winter's Metabolic Acidosis Compensation", "instruction": "Set HCO₃⁻ = 14 mEq/L and PaCO₂ = 29 mmHg inside the ABG & Nephron panel.", "intuition": "Winter's equation predicts PaCO₂ ≈ 1.5(14) + 8 = 29 mmHg—confirming healthy carotid-body Kussmaul hyperventilation compensating metabolic acidosis.", "takeaway": "Lungs compensate metabolic shifts in minutes; kidneys compensate respiratory shifts over days.", "action": {"tab": "resp-renal-lab", "hbType": "adult", "ph": 7.30, "paco2Mmhg": 29, "hco3Meq": 14}},
        ],
    },
    {
        "id": "physiolab-3-endo",
        "unit_id": "physio5-endocrine",
        "title": "Lab 3 · Contrast Type 1 vs Type 2 Diabetes & Fasting Fuel Loops",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Compare insulin deficiency against receptor resistance after a 75 g oral glucose load.",
        "steps": [
            {"id": "physio3-s1", "title": "Trace Normal 75g Post-Meal Insulin Pulse", "instruction": "Open Endocrine & Immune Lab in Glucose mode at sensitivity 1.0 and beta capacity 1.0.", "intuition": "Insulin spikes promptly to dock GLUT4 vesicles on muscle/fat while suppressing glucagon, clearing the 75g surge safely below 140 mg/dL by 2 hours.", "takeaway": "Healthy homeostasis resolves blood sugar spikes smoothly within ~120 minutes.", "action": {"tab": "endo-immune-lab", "endoMode": "glucose", "carbLoadG": 75, "insulinSensitivity": 1.0, "betaCellCapacity": 1.0}},
            {"id": "physio3-s2", "title": "Induce Type 2 Insulin Resistance", "instruction": "Drop Insulin Sensitivity to 0.25 while keeping beta capacity at 1.15.", "intuition": "Early Type 2 diabetes shows compensatory HYPERinsulinemia yet persistent hyperglycemia because target tissues ignore GLUT4 signaling.", "takeaway": "High insulin + high glucose distinguishes Type 2 resistance from autoimmune Type 1 absence.", "action": {"tab": "endo-immune-lab", "endoMode": "glucose", "carbLoadG": 75, "insulinSensitivity": 0.25, "betaCellCapacity": 1.15}},
            {"id": "physio3-s3", "title": "Simulate Type 1 Beta-Cell Depletion", "instruction": "Keep Sensitivity at 1.0 and drop Beta-Cell Capacity to 0.08.", "intuition": "Zero beta-cell insulin leaves glucose marooned above the renal reabsorption threshold (>180 mg/dL) while unchecked glucagon drives lipolysis and ketogenesis.", "takeaway": "Without insulin braking alpha cells, DKA floods blood with acidic ketone bodies.", "action": {"tab": "endo-immune-lab", "endoMode": "glucose", "carbLoadG": 75, "insulinSensitivity": 1.0, "betaCellCapacity": 0.08}},
        ],
    },
    {
        "id": "physiolab-4-immune",
        "unit_id": "physio6-immune",
        "title": "Lab 4 · Compare Primary Naive Lag vs Secondary Memory Anamnesis",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Observe IgM→IgG class switching and why vaccines cut viral replication before symptoms start.",
        "steps": [
            {"id": "physio4-s1", "title": "Measure Primary Infection 7-Day Lag", "instruction": "Switch Endocrine & Immune Lab to Immune Mode (Primary Exposure).", "intuition": "Naive B and T cells need days for clonal expansion and somatic hypermutation—allowing viral load to surge before IgM peaks around Day 9.", "takeaway": "Primary exposure builds the blueprint; high-affinity IgG arrives later.", "action": {"tab": "endo-immune-lab", "endoMode": "immune", "exposureType": "primary"}},
            {"id": "physio4-s2", "title": "Trigger Secondary Anamnestic IgG Surge", "instruction": "Switch to Secondary Exposure and compare peak IgG and viral burden.", "intuition": "Pre-existing memory B cells launch massive class-switched IgG within 24–48 hours—neutralizing pathogen before tissue damage accumulates.", "takeaway": "Secondary IgG peaks 5x+ higher and roughly 5x faster than primary exposure.", "action": {"tab": "endo-immune-lab", "endoMode": "immune", "exposureType": "secondary"}},
            {"id": "physio4-s3", "title": "Drill Organ & MCAT Physiology Questions", "instruction": "Verify high-yield kidney, MHC, and Bohr mechanics in Proving Grounds.", "intuition": "Organ physiology integrates fluid physics directly with molecular biochemistry.", "takeaway": "Connect every equation back to a physical compartment.", "action": {"tab": "drills", "unitId": "physio4-renal"}},
        ],
    },
]

PHYSIOLOGY_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "physio-q01", "unit_id": "physio1-homeostasis", "question": "Which Starling force directly opposes capillary hydrostatic filtration and pulls water BACK into the venous end of systemic capillaries?", "options": ["Interstitial fluid hydrostatic pressure", "Plasma colloid osmotic (oncotic) pressure from albumin", "Arteriolar systolic pressure", "Lymphatic muscular squeeze"], "correct_index": 1, "explanation": "Circulating plasma proteins (chiefly hepatic albumin) cannot cross capillary walls easily, creating inward osmotic pull (~25 mmHg) that reclaims interstitial fluid."},
    {"id": "physio-q02", "unit_id": "physio1-homeostasis", "question": "Which physiological process relies on a self-amplifying POSITIVE feedback loop until a discrete endpoint terminates it?", "options": ["Baroreceptor stabilization of arterial blood pressure", "Oxytocin-driven uterine contractions and labor progression", "PTH restoration of serum ionized Ca²⁺", "Insulin clearing post-prandial glucose"], "correct_index": 1, "explanation": "Cervical stretch stimulates pituitary oxytocin release, driving stronger contractions and greater stretch until birth breaks the cycle."},
    {"id": "physio-q03", "unit_id": "physio2-cardio", "question": "During the four corners of a Left Ventricular Pressure-Volume loop, when does the Mitral Valve snap SHUT and isovolumetric contraction begin?", "options": ["Top-left corner (end-systole)", "Bottom-right corner (end-diastolic volume EDV, as LV pressure exceeds LA pressure)", "Top-right corner (aortic opening)", "Mid-diastolic rapid filling"], "correct_index": 1, "explanation": "At end-diastole (bottom-right), the LV is maximally filled (EDV); initial systole pushes LV pressure above LA pressure, slamming the mitral valve shut (S1 'lub')."},
    {"id": "physio-q04", "unit_id": "physio2-cardio", "question": "If sympathetic vasoconstriction reduces skeletal-muscle arteriole radius to 50% of baseline while pressure gradient stays constant, local blood flow drops by what factor?", "options": ["To 1/2", "To 1/4", "To 1/8", "To 1/16 (Poiseuille Q ∝ r⁴)"], "correct_index": 3, "explanation": "By Poiseuille's Law, resistance R ∝ 1/r⁴, so halving radius multiplies resistance 16-fold and reduces flow to (0.5)⁴ = 1/16."},
    {"id": "physio-q05", "unit_id": "physio3-respiratory", "question": "Why does metabolic acidosis (low pH) and elevated temperature inside sprinting skeletal muscle shift the O₂-Hb curve to the RIGHT?", "options": ["Tightens R-state oxyhemoglobin binding", "Stabilizes the low-affinity T-state (higher P50), accelerating oxygen release to working tissues", "Denatures heme iron permanently", "Converts adult HbA into fetal HbF"], "correct_index": 1, "explanation": "The Bohr effect protonates key histidine residues on deoxy-Hb, raising P50 so hemoglobin unloads more O₂ at tissue PO₂ (~25–40 mmHg)."},
    {"id": "physio-q06", "unit_id": "physio3-respiratory", "question": "How is the majority (~70%) of tissue-generated CO₂ transported through venous blood back to the lungs?", "options": ["Dissolved free CO₂ gas in plasma", "Converted by RBC carbonic anhydrase into plasma bicarbonate (HCO₃⁻) via the chloride shift", "Bound to heme Fe²⁺ in place of oxygen", "Stored inside platelets"], "correct_index": 1, "explanation": "CO₂ diffuses into RBCs, forms H₂CO₃ -> H⁺ + HCO₃⁻ via carbonic anhydrase, and HCO₃⁻ exits via Band 3 exchanger in exchange for Cl⁻."},
    {"id": "physio-q07", "unit_id": "physio4-renal", "question": "In the renal nephron, which segment pumps Na⁺/K⁺/2Cl⁻ outward while remaining IMPERMEABLE to water, creating the medullary osmotic gradient?", "options": ["Descending thin limb of Henle", "Thick ascending limb of the Loop of Henle", "Proximal convoluted tubule", "Collecting duct under high ADH"], "correct_index": 1, "explanation": "The thick ascending limb actively exports Na⁺, K⁺, and 2Cl⁻ via NKCC2 into the medulla without letting water follow, diluting tubular urine and salting the interstitium."},
    {"id": "physio-q08", "unit_id": "physio4-renal", "question": "A patient has ABG pH = 7.28, HCO₃⁻ = 14 mEq/L, and PaCO₂ = 29 mmHg. Using Winter's formula (1.5×HCO₃⁻ + 8 ± 2), what is the acid-base state?", "options": ["Uncompensated Respiratory Acidosis", "Metabolic Acidosis with appropriate respiratory compensation", "Metabolic Alkalosis", "Mixed Respiratory Alkalosis"], "correct_index": 1, "explanation": "Low pH + low HCO₃⁻ signals primary metabolic acidosis; Winter's rule predicts PaCO₂ = 1.5(14)+8 = 29 mmHg, matching the patient's hyperventilation."},
    {"id": "physio-q09", "unit_id": "physio5-endocrine", "question": "Contrast how peptide/catecholamine hormones (like insulin/epinephrine) signal target cells versus steroid/thyroid hormones (like cortisol/T3):", "options": ["Both cross the plasma membrane freely and bind chromatin directly", "Peptides bind cell-surface receptors triggering fast cAMP/kinase cascades; steroids diffuse inside to bind intracellular nuclear transcription factors", "Steroids act in milliseconds via ion channels while peptides take days", "Only peptides require carrier proteins in blood"], "correct_index": 1, "explanation": "Hydrophilic peptides trigger rapid second-messenger amplification at surface receptors; lipophilic steroids alter gene transcription slowly over hours."},
    {"id": "physio-q10", "unit_id": "physio5-endocrine", "question": "Which anterior pituitary hormones directly stimulate target endocrine glands (remembering FLAT PEG)?", "options": ["Oxytocin and ADH only", "FSH, LH, ACTH, and TSH (tropic hormones targeting gonads, adrenal cortex & thyroid)", "Prolactin and Growth Hormone are synthesized in the posterior pituitary", "Cortisol and Aldosterone"], "correct_index": 1, "explanation": "The first four letters of FLAT PEG (FSH, LH, ACTH, TSH) are tropic anterior pituitary hormones governing downstream endocrine glands."},
    {"id": "physio-q11", "unit_id": "physio6-immune", "question": "Why must a healthy somatic cell presenting viral protein fragments use MHC Class I rather than MHC Class II?", "options": ["MHC I is restricted exclusively to B lymphocytes", "All nucleated cells express MHC I to signal CD8+ cytotoxic T cells (1 × 8 = 8) to eliminate infected cells directly", "MHC I triggers IgE degranulation in mast cells", "CD8+ T cells ignore MHC I completely"], "correct_index": 1, "explanation": "Rule of 8: MHC I × CD8 = 8 (endogenous cytosolic antigens on every nucleated cell); MHC II × CD4 = 8 (exogenous phagocytosed antigens on professional APCs)."},
    {"id": "physio-q12", "unit_id": "physio6-immune", "question": "Why does re-exposure to a pathogen or booster vaccine clear infection far faster than first exposure?", "options": ["Naive neutrophils mutate randomly during sleep", "Memory B & T cells undergo rapid clonal expansion and secrete massive class-switched high-affinity IgG within 1–2 days", "Primary IgM permanently circulates for 60 years", "Complement proteins double permanently"], "correct_index": 1, "explanation": "Affinity-matured memory B cells bypass slow primary selection, launching an anamnestic IgG surge 5–50x stronger within ~24–48 hours."},
]

PHYSIOLOGY_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "physio-rub-1", "unit_id": "physio2-cardio", "topic": "Frank-Starling vs Poiseuille Reflex During Hemorrhage", "prompt": "Suppose acute blood loss drops venous return (EDV) by 25%. Explain step-by-step how Starling preload, the baroreceptor reflex, Poiseuille radius control, and RAAS stabilize Mean Arterial Pressure.", "rubric_criteria": ["Lower EDV drops Stroke Volume immediately via reduced myocardial stretch (Frank-Starling)", "Carotid/aortic baroreceptors drop firing rate -> sympathetic surge raises HR, contractility, and arteriolar constriction (R ∝ 1/r⁴)", "Reduced renal perfusion triggers renin -> Ang II vasoconstriction + aldosterone Na⁺/H₂O retention and ADH thirst"], "model_answer": "Acute blood loss shrinks venous return (EDV), dropping stroke volume along the Frank-Starling curve and lowering MAP. Carotid sinus and aortic arch baroreceptors sense less stretch, disinhibiting sympathetic outflow: HR rises, beta-1 contractility shrinks ESV, and alpha-1 constriction shrinks arteriolar radius (boosting TPR by 1/r⁴). Slower renal RAAS activation (Ang II + aldosterone) and ADH then restore intravascular volume."},
    {"id": "physio-rub-2", "unit_id": "physio3-respiratory", "topic": "Physiological Utility of the Bohr Shift", "prompt": "Why is it vital that Hemoglobin's O₂ affinity drops in working muscle (right shift) yet stays tight across pulmonary capillaries at high altitude?", "rubric_criteria": ["Working muscle produces H⁺, CO₂, and heat, shifting P50 right via Bohr effect to unload O₂ cleanly", "Lung alveoli have high PO₂ (~100 mmHg on the flat upper plateau) and lower CO₂/higher pH, keeping arterial saturation high", "Myoglobin (P50 ~2.8 mmHg) acts downstream as an emergency tissue oxygen sink"], "model_answer": "On the sigmoidal Hill curve, pulmonary loading sits on the flat upper plateau (~100 mmHg PO₂) where lower lung CO₂ shifts Hb slightly left for >97% capture even at moderate altitude. Inside active muscle (PO₂ 20–40 mmHg on the steep middle slope), lactic acid H⁺, CO₂, and heat shift the curve right (higher P50), dramatically multiplying O₂ unloading right where mitochondria demand ATP."},
    {"id": "physio-rub-3", "unit_id": "physio4-renal", "topic": "Countercurrent Multiplier & ADH Concentrating Urine", "prompt": "Explain why kidney collecting ducts can ONLY produce concentrated urine if BOTH the Loop of Henle countercurrent salt gradient AND ADH (vasopressin) are present.", "rubric_criteria": ["Thick ascending limb actively pumps Na⁺/K⁺/2Cl⁻ out impermeably to water, building a 300->1200 mOsm medullary gradient", "Descending limb loses water passively into that hyperosmotic interstitium", "ADH inserts AQP2 water channels into collecting duct principal cells so water exits passively down the gradient"], "model_answer": "The Loop of Henle works like a two-tube osmotic battery: the thick ascending limb pumps Na⁺/K⁺/2Cl⁻ out without water permeability, building a 1,200 mOsm/L deep medullary gradient while the vasa recta preserves it. However, without hypothalamic ADH (vasopressin) inserting Aquaporin-2 pores into the collecting duct, filtrate stays trapped inside and exits dilute; with ADH, water rushes osmotically into the salty medulla."},
    {"id": "physio-rub-4", "unit_id": "physio6-immune", "topic": "Primary vs Secondary Immunity & MHC Rule of 8", "prompt": "Trace how a viral infection activates BOTH MHC I cellular killing and MHC II humoral IgG memory, contrasting Day 3 vs Day 28 (or re-infection).", "rubric_criteria": ["Infected epithelial cells load endogenous viral peptides on MHC I -> CD8+ cytotoxic T apoptosis", "Dendritic APCs phagocytose debris, display on MHC II -> activate CD4+ helper T cells", "CD4+ cytokines co-stimulate B cells -> IgM->IgG class switch + memory cells yielding rapid secondary clearance"], "model_answer": "Any nucleated epithelial cell harboring replicating virus displays endogenous fragments on MHC Class I to activate CD8+ cytotoxic T cells (killing viral factories). Meanwhile, dendritic APCs engulf viral antigens and present them on MHC Class II to CD4+ Helper T cells, which supply IL-4/CD40L help to drive B-cell clonal expansion, somatic hypermutation, IgM-to-IgG switching, and memory B cells that crush re-infection within 48 hours."},
]

PHYSIOLOGY_SRS_CARDS: list[dict[str, str]] = [
    {"id": "physio-srs-01", "unit_id": "physio1-homeostasis", "topic": "Starling Capillary Exchange", "difficulty": "easy", "card_type": "Recall", "front": "Which two Starling forces push fluid OUT of capillaries vs pull fluid BACK IN?", "back": "Capillary hydrostatic pressure (Pc) + interstitial oncotic pressure push OUT; plasma albumin oncotic pressure (πc) + interstitial hydrostatic pressure pull IN.", "hint": "Hydrostatic pushes, albumin pulls", "formula_or_smiles": "J_v = Kf [(Pc - Pi) - σ(πc - πi)]"},
    {"id": "physio-srs-02", "unit_id": "physio1-homeostasis", "topic": "Body Water Compartments", "difficulty": "easy", "card_type": "Recall", "front": "State the 60-40-20 rule for total body water across Intracellular vs Extracellular compartments.", "back": "Total Body Water ≈ 60% body mass: 40% Intracellular (ICF) + 20% Extracellular (ECF = ~15% interstitial + ~5% plasma).", "hint": "2/3 inside cells, 1/3 outside", "formula_or_smiles": "TBW = 40% ICF + 20% ECF"},
    {"id": "physio-srs-03", "unit_id": "physio1-homeostasis", "topic": "Negative vs Positive Loops", "difficulty": "easy", "card_type": "Concept", "front": "How do negative feedback and positive feedback differ in physiological purpose?", "back": "Negative feedback stabilizes variables around a set-point (BP, glucose, temperature); positive feedback amplifies toward a fast decisive endpoint (oxytocin birth, clotting cascade, Na⁺ AP upstroke).", "hint": "Stabilize vs Complete Event", "formula_or_smiles": "Negative = Anchor | Positive = Spike"},
    {"id": "physio-srs-04", "unit_id": "physio1-homeostasis", "topic": "Albumin Edema Mechanism", "difficulty": "medium", "card_type": "Clinical", "front": "Why does severe liver failure or nephrotic syndrome cause generalized peripheral edema (ascites/swelling)?", "back": "Loss of plasma albumin collapses capillary oncotic pressure (πc), leaving outward hydrostatic pressure unopposed so fluid floods interstitial tissue.", "hint": "Lost inward osmotic pull", "formula_or_smiles": "↓Albumin -> ↓πc -> Edema"},
    {"id": "physio-srs-05", "unit_id": "physio2-cardio", "topic": "Cardiac Output & MAP", "difficulty": "easy", "card_type": "Formula", "front": "Write the two master hemodynamic identities linking Heart Rate, Stroke Volume, Resistance, and Mean Arterial Pressure.", "back": "CO = HR × SV (≈ 70 bpm × 70 mL ≈ 5 L/min); MAP ≈ CO × TPR = ⅔ Diastolic + ⅓ Systolic.", "hint": "Resting MAP ~93 mmHg", "formula_or_smiles": "MAP = CO × TPR = HR × SV × TPR"},
    {"id": "physio-srs-06", "unit_id": "physio2-cardio", "topic": "PV Loop Corners & Sounds", "difficulty": "medium", "card_type": "Concept", "front": "Which valve events trigger the S1 ('lub') and S2 ('dub') heart sounds on the LV Pressure-Volume loop?", "back": "S1 ('lub') = Mitral/Tricuspid AV valves slam shut at bottom-right (EDV); S2 ('dub') = Aortic/Pulmonic semilunar valves snap shut at top-left (ESV).", "hint": "Bottom-right S1, top-left S2", "formula_or_smiles": "S1 = MV Close | S2 = AV Close"},
    {"id": "physio-srs-07", "unit_id": "physio2-cardio", "topic": "Frank-Starling Law", "difficulty": "easy", "card_type": "Concept", "front": "What physical mechanism makes higher venous return (EDV) pump a larger Stroke Volume automatically?", "back": "Stretching cardiac sarcomeres toward optimal actin-myosin overlap (~2.2 μm) and raising troponin-C Ca²⁺ sensitivity increases active systolic force.", "hint": "Sarcomere length-tension", "formula_or_smiles": "↑EDV -> ↑Preload -> ↑SV"},
    {"id": "physio-srs-08", "unit_id": "physio2-cardio", "topic": "Poiseuille Resistance r⁴", "difficulty": "medium", "card_type": "Physics", "front": "Why do arterioles regulate systemic blood pressure far more powerfully than large aorta elastic arteries?", "back": "Arteriolar smooth muscle modulates radius r inside R = 8ηL / (πr⁴) — doubling radius cuts resistance 16x; halving jumps resistance 16x!", "hint": "Fourth power of radius", "formula_or_smiles": "R ∝ 1 / r⁴"},
    {"id": "physio-srs-09", "unit_id": "physio3-respiratory", "topic": "Bohr Shift CADET", "difficulty": "easy", "card_type": "Recall", "front": "Name the 5 factors shifting the O₂-Hemoglobin curve RIGHT (CADET face Right), and state what happens to P50.", "back": "↑CO₂, ↑Acid (↓pH), ↑2,3-BPG, Exercise, ↑Temp -> P50 increases -> lowers O₂ affinity so hemoglobin unloads MORE O₂ in tissues.", "hint": "Right = Release O₂", "formula_or_smiles": "↑H⁺, CO₂, BPG, Temp -> ↑P50"},
    {"id": "physio-srs-10", "unit_id": "physio3-respiratory", "topic": "Fetal HbF vs Adult HbA", "difficulty": "medium", "card_type": "Biochem", "front": "Why does Fetal Hemoglobin (α₂γ₂) sit LEFT of Adult Hemoglobin (α₂β₂) across the placental barrier?", "back": "Fetal γ-chains lack the positively charged β-His143 residue that binds 2,3-BPG, preventing T-state stabilization and giving HbF lower P50 (~19 vs 27 mmHg) to strip maternal O₂.", "hint": "2,3-BPG ignores HbF", "formula_or_smiles": "P50(HbF) ≈ 19 < P50(HbA) ≈ 27"},
    {"id": "physio-srs-11", "unit_id": "physio3-respiratory", "topic": "Surfactant & Laplace Law", "difficulty": "medium", "card_type": "Physics", "front": "By Laplace's Law (P = 2T/r), why would smaller alveoli collapse into larger ones without pulmonary surfactant?", "back": "Smaller radius r increases collapsing inward pressure P = 2T/r. Amphipathic DPPC surfactant from Type II pneumocytes slashes surface tension T proportionally more in small alveoli.", "hint": "Type II pneumocytes cut T", "formula_or_smiles": "P = 2T / r"},
    {"id": "physio-srs-12", "unit_id": "physio3-respiratory", "topic": "Bicarbonate Chloride Shift", "difficulty": "medium", "card_type": "Physio", "front": "In peripheral venous capillaries, how does the Hamburger chloride shift stabilize RBC electrical neutrality?", "back": "As carbonic anhydrase makes HCO₃⁻ from tissue CO₂, HCO₃⁻ exports into plasma in 1:1 exchange for inward Cl⁻ via AE1 antiporters, while H⁺ buffers onto deoxy-Hb.", "hint": "HCO₃⁻ out, Cl⁻ in", "formula_or_smiles": "CO₂ + H₂O <-> H⁺ + HCO₃⁻"},
    {"id": "physio-srs-13", "unit_id": "physio4-renal", "topic": "Nephron Loop Permeability", "difficulty": "easy", "card_type": "Recall", "front": "Contrast water and salt permeability in the Descending vs Thick Ascending Limb of the Loop of Henle.", "back": "Descending: passively permeable to WATER ONLY (concentrates filtrate to ~1200 mOsm). Thick Ascending: impermeable to water, actively pumps Na⁺/K⁺/2Cl⁻ out (dilutes filtrate).", "hint": "Down = Water out | Up = Salt out", "formula_or_smiles": "DL = H₂O | TAL = Na/K/2Cl"},
    {"id": "physio-srs-14", "unit_id": "physio4-renal", "topic": "ADH vs Aldosterone", "difficulty": "easy", "card_type": "Distinction", "front": "How do ADH (vasopressin) and Aldosterone differ in what they change: plasma osmolarity vs blood volume/pressure?", "back": "ADH inserts AQP2 pores to reabsorb pure WATER -> lowers plasma osmolarity AND raises volume. Aldosterone upregulates ENaC Na⁺ (+ isotonic water) & K⁺ excretion -> raises volume/BP without lowering osmolarity.", "hint": "ADH = pure water; Aldo = salt + K⁺ out", "formula_or_smiles": "ADH -> AQP2 | Aldo -> ENaC/ROMK"},
    {"id": "physio-srs-15", "unit_id": "physio4-renal", "topic": "Winter's Formula ABG", "difficulty": "medium", "card_type": "Formula", "front": "State Winter's Formula to verify appropriate respiratory compensation in Metabolic Acidosis.", "back": "Expected PaCO₂ = 1.5 × [HCO₃⁻] + 8 ± 2 mmHg. Measured PaCO₂ above this band indicates an additional respiratory acidosis.", "hint": "1.5 * bicarb + 8 +/- 2", "formula_or_smiles": "PaCO₂ ≈ 1.5[HCO₃⁻] + 8 ± 2"},
    {"id": "physio-srs-16", "unit_id": "physio4-renal", "topic": "Renal Glucose Threshold", "difficulty": "easy", "card_type": "Physio", "front": "Above roughly what plasma glucose concentration do SGLT2 transporters saturate, spilling sugar into urine (glucosuria)?", "back": "~180–200 mg/dL (transport maximum Tm reached in proximal convoluted tubule -> osmotic diuresis/polyuria).", "hint": "Classic diabetes symptom", "formula_or_smiles": "Threshold ≈ 180 mg/dL"},
    {"id": "physio-srs-17", "unit_id": "physio5-endocrine", "topic": "Peptide vs Steroid Speed", "difficulty": "easy", "card_type": "Distinction", "front": "Compare onset speed, transport, and receptor location of Peptide/Catecholamine vs Steroid/Thyroid hormones.", "back": "Peptides/Epi: free in plasma, bind surface GPCR/RTKs, seconds-to-minutes phosphorylation cascades. Steroids/T4: albumin/globulin-bound, diffuse across bilayer, nuclear DNA transcription (hours).", "hint": "Surface fast vs Nuclear slow", "formula_or_smiles": "cAMP/IP3 vs Nuclear DNA"},
    {"id": "physio-srs-18", "unit_id": "physio5-endocrine", "topic": "Insulin vs Glucagon", "difficulty": "easy", "card_type": "Metabolism", "front": "Which hormone inserts GLUT4 channels into skeletal muscle/adipocytes, and which activates PKA glycogenolysis during fasting?", "back": "Insulin (pancreatic β-cells) triggers GLUT4 translocation + glycogen synthesis; Glucagon (α-cells) activates cAMP/PKA hepatic glycogenolysis & gluconeogenesis.", "hint": "Fed anabolic vs Fasted catabolic", "formula_or_smiles": "Insulin = GLUT4 | Glucagon = PKA"},
    {"id": "physio-srs-19", "unit_id": "physio5-endocrine", "topic": "Calcium: PTH vs Calcitonin", "difficulty": "easy", "card_type": "Endocrine", "front": "How do Parathyroid Hormone (PTH) and Calcitonin regulate serum Ca²⁺ and renal phosphate?", "back": "PTH RAISES serum Ca²⁺ (osteoclast resorption, renal Ca²⁺ rescue, Calcitriol gut uptake) while excreting phosphate (PO₄³⁻ down). Calcitonin mildly tones down bone resorption.", "hint": "PTH = phosphate trashing hormone", "formula_or_smiles": "PTH: ↑Ca²⁺, ↓PO₄³⁻"},
    {"id": "physio-srs-20", "unit_id": "physio5-endocrine", "topic": "HPA Negative Feedback", "difficulty": "medium", "card_type": "Endocrine", "front": "Trace the 3-tier HPA stress axis and explain why chronic exogenous prednisone shrinks the adrenal cortex.", "back": "CRH (hypothalamus) -> ACTH (ant. pituitary) -> Cortisol (adrenal cortex). Exogenous steroids feedback-inhibit CRH/ACTH, starving the adrenal cortex of trophic stimulation.", "hint": "Short & long negative loops", "formula_or_smiles": "CRH -> ACTH -> Cortisol"},
    {"id": "physio-srs-21", "unit_id": "physio6-immune", "topic": "MHC Rule of 8", "difficulty": "easy", "card_type": "Recall", "front": "Apply the immunological Rule of 8 to match MHC Class I and II to their T-cell co-receptors and antigen sources.", "back": "MHC I (all nucleated cells, endogenous/viral peptides) × CD8+ (cytotoxic killers) = 8; MHC II (macrophages/dendritic/B APCs, exogenous phagocytosed peptides) × CD4+ (helpers) = 8.", "hint": "1x8 = 8, 2x4 = 8", "formula_or_smiles": "MHC I -> CD8 | MHC II -> CD4"},
    {"id": "physio-srs-22", "unit_id": "physio6-immune", "topic": "Adaptive vs Innate", "difficulty": "easy", "card_type": "Concept", "front": "Contrast Innate immunity speed and receptor specificity with Adaptive B/T cell immunity.", "back": "Innate (skin, neutrophils, macrophages, NK, complement): immediate, germ-line encoded PAMPs/TLRs, no antigenic memory. Adaptive: delayed primary lag, V(D)J hypervariable specificity, potent memory.", "hint": "PAMPs immediate vs V(D)J memory", "formula_or_smiles": "Innate = Fast/Broad | Adaptive = Clonal"},
    {"id": "physio-srs-23", "unit_id": "physio6-immune", "topic": "Antibody Isotypes IgM vs IgG", "difficulty": "medium", "card_type": "Immunology", "front": "Compare the structure and clinical roles of IgM, IgG, IgA, and IgE.", "back": "IgM: pentamer, first primary antibody & strong complement activator. IgG: monomer, dominant secondary memory isotype crossing the placenta. IgA: mucosal dimer. IgE: mast-cell allergy/parasite trigger.", "hint": "GAMED mnemonic", "formula_or_smiles": "Primary = IgM | Secondary = IgG"},
    {"id": "physio-srs-24", "unit_id": "physio6-immune", "topic": "NK Cells & Missing Self", "difficulty": "medium", "card_type": "Immunology", "front": "If a virus or tumor cell deletes MHC Class I to hide from CD8+ cytotoxic T cells, which innate lymphocyte kills it?", "back": "Natural Killer (NK) cells detect 'missing self' (absent MHC I inhibitory signal) and release perforin/granzymes to induce apoptosis.", "hint": "T cells want MHC I on; NK kills MHC I off", "formula_or_smiles": "Missing MHC I -> NK Apoptosis"},
]

PHYSIOLOGY_ORGAN_SYSTEMS: list[dict[str, str]] = [
    {"name": "Cardiovascular Loop", "flow_or_metric": "CO = HR × SV (~5 L/min) | MAP = CO × TPR", "key_physics": "Poiseuille 1/r⁴ arteriolar throttling, Frank-Starling sarcomere stretch & S1/S2 pressure-valve snapping."},
    {"name": "Respiratory Gas Exchange", "flow_or_metric": "Minute Ventilation ~6 L/min | P50 ≈ 26.8 mmHg", "key_physics": "Boyle's law sub-atmospheric pull, DPPC surfactant reducing Laplace tension 2T/r, and Bohr CO₂/H⁺ right-shift."},
    {"name": "Renal Nephron Filter", "flow_or_metric": "GFR ~125 mL/min (~180 L/day) | Urine ~1.5 L/day", "key_physics": "Loop of Henle 300->1200 mOsm countercurrent salt battery, AQP2 ADH pores & PCT/DCT H⁺/HCO₃⁻ buffering."},
    {"name": "Endocrine Metabolic Axis", "flow_or_metric": "Fasting Glucose 70–99 mg/dL | Post-meal <140 mg/dL", "key_physics": "Insulin/Glucagon antagonism, GLUT4 uptake kinetics, HPA CRH->ACTH->Cortisol & slow steroid transcription."},
    {"name": "Immune Surveillance Network", "flow_or_metric": "Primary Lag ~7d vs Secondary Memory ~1.5d", "key_physics": "V(D)J clonal selection, MHC Class I (CD8+) vs II (CD4+) Rule of 8, NK missing-self & IgG anamnestic memory."},
    {"name": "GI & Hepatic Portal Triad", "flow_or_metric": "Micellar fat chylomicrons -> Thoracic duct", "key_physics": "Vagal/enteric pacemaker waves, bile salt emulsification, and first-pass liver glycogen/urea processing."},
]

PHYSIOLOGY_CLINICAL_PARADOXES: list[dict[str, str]] = [
    {"title": "Hyperventilation Syncope vs Panic", "paradox": "Someone breathing frantically feels short of breath yet passes out from too LITTLE CO₂!", "resolution": "Blowing off PaCO₂ shifts blood alkaline (respiratory alkalosis), constricting cerebral arterioles (cutting brain perfusion) while left-shifting Hb so it refuses to drop O₂!"},
    {"title": "Kussmaul Deep Breathing in DKA", "paradox": "Why does a diabetic kidney/metabolic crisis cause rapid deep panting despite healthy lungs?", "resolution": "Ketoacid accumulation slashes pH; carotid chemoreceptors drive Kussmaul ventilation to dump CO₂ (Winter's formula), pulling Henderson-Hasselbalch pH back toward 7.40."},
    {"title": "High-Altitude Polycythemia & 2,3-BPG", "paradox": "Why do climbers at 4,500m upregulate 2,3-BPG (right-shifting Hb) when air already has low oxygen?", "resolution": "Because arterial loading at altitude still saturates reasonably (~85%), the bottleneck is unloading O₂ in tissues—rising 2,3-BPG steepens capillary unloading!"},
    {"title": "Type 2 Hyperinsulinemia With Starving Cells", "paradox": "Early Type 2 diabetics have 3× normal blood insulin yet their cells act starved of glucose.", "resolution": "Post-receptor IRS/PI3K desensitization blocks GLUT4 vesicle docking—demonstrating why receptor signaling capacity matters more than raw hormone concentration."},
]

PHYSIOLOGY_THINKERS: list[dict[str, str]] = [
    {"id": "harvey", "name": "William Harvey", "era": "1578–1657", "tradition": "Closed Circulation", "core_idea": "Calculated total blood volume pumped per hour to prove the heart drives a continuous closed circuit."},
    {"id": "bernard", "name": "Claude Bernard", "era": "1813–1878", "tradition": "Milieu Intérieur", "core_idea": "Coined the constancy of the internal environment as the fundamental condition for free independent life."},
    {"id": "cannon", "name": "Walter Bradford Cannon", "era": "1871–1945", "tradition": "Homeostasis & Fight-or-Flight", "core_idea": "Named homeostasis and mapped sympathetic adrenal emergency mobilization."},
    {"id": "starling", "name": "Ernest Starling", "era": "1866–1927", "tradition": "Cardiac & Capillary Physics", "core_idea": "Formulated both Frank-Starling preload pumping and capillary hydrostatic vs oncotic exchange—and discovered hormones (secretin)."},
    {"id": "bohr", "name": "Christian Bohr", "era": "1855–1911", "tradition": "Respiratory Cooperative Transport", "core_idea": "Discovered that rising CO₂ and acidity right-shift hemoglobin's curve to dump O₂ straight into hard-working muscles."},
    {"id": "henderson_hasselbalch", "name": "Henderson & Hasselbalch", "era": "1908–1917", "tradition": "Quantitative Acid-Base", "core_idea": "Unified alveolar CO₂ ventilation and renal HCO₃⁻ balance inside one logarithmic arterial pH equation."},
    {"id": "yalow", "name": "Rosalyn Yalow", "era": "1921–2011", "tradition": "Radioimmunoassay", "core_idea": "Measured picomolar insulin directly—proving Type 2 diabetics suffer target insulin resistance rather than hormone absence."},
    {"id": "tonegawa", "name": "Susumu Tonegawa", "era": "1939–present", "tradition": "Immunogenetics", "core_idea": "Solved the antibody diversity paradox via somatic V(D)J DNA recombination across developing B cells."},
]

PHYSIOLOGY_GLOSSARY: list[dict[str, str]] = [
    {"term": "Homeostasis", "category": "Systems", "intuition": "Dynamic physiological steady-state maintained inside narrow bounds via sensors, integrators, and negative-feedback effectors."},
    {"term": "Frank-Starling Law", "category": "Cardio", "intuition": "Greater venous end-diastolic stretch strengthens actin-myosin overlap, automatically boosting stroke volume to match inflow."},
    {"term": "Poiseuille's Law", "category": "Hemodynamics", "intuition": "Resistance R = 8ηL/(πr⁴) means arteriolar radius controls blood flow to the fourth power."},
    {"term": "Ejection Fraction (EF)", "category": "Cardio", "intuition": "Fraction of end-diastolic LV blood ejected per beat: (EDV − ESV)/EDV, normally ~55–70%."},
    {"term": "Bohr Effect", "category": "Respiratory", "intuition": "Elevated H⁺, CO₂, temp, or 2,3-BPG stabilizes taut deoxy-Hb, raising P50 (right shift) to unload more O₂ in active tissues."},
    {"term": "Oncotic Pressure (π)", "category": "Fluid Balance", "intuition": "Inward osmotic pull generated by non-diffusible plasma proteins (chiefly albumin) opposing capillary hydrostatic filtration."},
    {"term": "Countercurrent Multiplier", "category": "Renal", "intuition": "Active NKCC2 salt pumping in the water-impermeable ascending limb creates a 300->1200 mOsm medullary battery for urine concentration."},
    {"term": "Winter's Formula", "category": "Acid-Base", "intuition": "Predicts compensatory hyperventilation PaCO₂ = 1.5[HCO₃⁻] + 8 ± 2 mmHg during metabolic acidosis."},
    {"term": "GLUT4 Translocation", "category": "Endocrine", "intuition": "Insulin-stimulated vesicle fusion placing glucose transporters onto skeletal muscle and adipocyte membranes."},
    {"term": "HPA Axis", "category": "Endocrine", "intuition": "Hypothalamic CRH -> Anterior pituitary ACTH -> Adrenal cortex cortisol stress loop with negative feedback."},
    {"term": "MHC Class I vs II", "category": "Immunology", "intuition": "Rule of 8: nucleated MHC I presents internal peptides to CD8+ killers; APC MHC II presents engulfed peptides to CD4+ helpers."},
    {"term": "Anamnestic Response", "category": "Immunology", "intuition": "Memory B/T secondary wave erupting within 24–48h with massive high-affinity IgG that neutralizes re-infection cleanly."},
]

PHYSIOLOGY_LIBRARY: list[dict[str, str]] = [
    {"title": "Medical Physiology", "author": "Walter F. Boron & Emile L. Boulpaep", "category": "Comprehensive Reference", "why": "Deep molecular-to-organ quantitative synthesis of membrane transport, Starling loops, nephron gradients & endocrine axes."},
    {"title": "Vander's Human Physiology", "author": "Eric P. Widmaier, Hershel Raff & Kevin T. Strang", "category": "Core Undergraduate", "why": "Crystal-clear homeostatic flowcharts and feedback diagrams ideal for first-principles mastery."},
    {"title": "Physiology (Board Review / Costanzo)", "author": "Linda S. Costanzo", "category": "High-Yield Integration", "why": "Gold-standard intuition builder linking Poiseuille, PV loops, Winter's ABG & endocrine cascades step-by-step."},
    {"title": "West's Respiratory Physiology", "author": "John B. West & Andrew M. Luks", "category": "Classic Monograph", "why": "Compact, intuitive masterclass on lung compliance, V/Q matching, Bohr shifts & gas exchange."},
    {"title": "Cellular and Molecular Immunology", "author": "Abul K. Abbas, Andrew H. Lichtman & Shiv Pillai", "category": "Immunology Core", "why": "Unpacks MHC Rule of 8, V(D)J recombination, cytokine signaling & memory recall cleanly."},
]


def get_full_physiology_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "physiology",
        "title": "Human Physiology & Organ Systems",
        "subtitle": "Cardio PV Loops, Bohr O₂ Curves, Renal Countercurrent Gradients, Endocrine Feedback & Immunity",
        "units": PHYSIOLOGY_UNITS,
        "labs": PHYSIOLOGY_LABS,
        "quiz_questions": PHYSIOLOGY_QUIZ_QUESTIONS,
        "rubric_challenges": PHYSIOLOGY_RUBRIC_CHALLENGES,
        "srs_cards": PHYSIOLOGY_SRS_CARDS,
        "glossary": PHYSIOLOGY_GLOSSARY,
        "organ_systems": PHYSIOLOGY_ORGAN_SYSTEMS,
        "clinical_paradoxes": PHYSIOLOGY_CLINICAL_PARADOXES,
        "thinkers": PHYSIOLOGY_THINKERS,
        "library": PHYSIOLOGY_LIBRARY,
    }
