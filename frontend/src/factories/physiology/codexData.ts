import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { PhysiologyLabAction } from "../../core/types";

export const PHYSIOLOGY_CODEX_CHAPTERS: CodexChapter<PhysiologyLabAction>[] = [
  {
    id: "physio-ch1-homeostasis",
    unitId: "physio1-homeostasis",
    chapterNum: 1,
    code: "Chapter 1 · Homeostasis & Fluid Spaces",
    title: "Negative Loops, Milieu Intérieur & Starling Capillary Exchange",
    subtitle: "How 40 Trillion Cells Keep Internal Temp, pH & Fluid Volume Locked Tight",
    accent: "#f43f5e",
    readMinutes: 6,
    hook: "A healthy human plasma pH sits inside a razor-thin 7.35–7.45 corridor despite burning tons of CO₂ and metabolic acids across a lifetime. How do open living systems resist thermodynamic drift?",
    keyTakeaway:
      "Negative-feedback set-points stabilize arterial pressure, glucose, and pH around target corridors, while capillary Starling forces balance outward blood pressure against inward plasma albumin osmotic pull.",
    featuredDemoId: "physio-cardio",
    featuredDemoLabel: "Explore Hemodynamic Loops",
    labId: "physiolab-1-cardio",
    labTitle: "Lab 1: Homeostatic & PV Loops",
    sections: [
      {
        id: "physio-1-feedback",
        heading: "1. Dynamic Feedback vs Feedforward Adaptation",
        body: "Claude Bernard's *milieu intérieur*—later formalized by Walter Cannon as **Homeostasis**—runs on sensors, central integrators, and opposing effectors. **Negative feedback** cancels deviation (baroreceptors lowering HR when blood pressure climbs; insulin clearing post-meal sugar), whereas rare **positive feedback** amplifies surges toward an endpoint (uterine oxytocin contractions during delivery, platelet clotting cascades, or the rapid Na⁺ action-potential upstroke).",
      },
      {
        id: "physio-1-starling",
        heading: "2. The 60–40–20 Water Rule & Starling Capillary Forces",
        body: "Total body water equals ~60% of body mass: **40% Intracellular (ICF)** plus **20% Extracellular (ECF = ~15% interstitial + ~5% blood plasma)**. Along systemic capillaries, hydrostatic pressure (~35 mmHg arteriolar end) pushes water outward, while non-diffusible hepatic **albumin** exerts inward **oncotic pressure (π ≈ 25 mmHg)** to reclaim ~90% back on the venous end—leaving ~3 L/day returned smoothly via lymphatics. Severely low albumin collapses π and floods interstitial space into clinical edema.",
      },
    ],
  },
  {
    id: "physio-ch2-cardio",
    unitId: "physio2-cardio",
    chapterNum: 2,
    code: "Chapter 2 · Cardiovascular Hemodynamics",
    title: "LV Pressure-Volume Loops, Frank-Starling & Poiseuille r⁴ Resistance",
    subtitle: "MAP = CO × TPR & Why Arteriolar Smooth Muscle Governs Whole-Body Flow",
    accent: "#fb7185",
    readMinutes: 7,
    hook: "If you sprint uphill, skeletal muscle perfusion jumps 15× without blowing out delicate cerebral capillaries—even though the same heart pumps through one shared aortic trunk!",
    keyTakeaway:
      "By Poiseuille's Law (R ∝ 1/r⁴), doubling vessel radius cuts resistance 16-fold; meanwhile Frank-Starling preload automatically matches ventricular Stroke Volume to venous return.",
    featuredDemoId: "physio-cardio",
    featuredDemoLabel: "Pump Live PV Loop",
    labId: "physiolab-1-cardio",
    labTitle: "Lab 1: Cardio & PV Loop Lab",
    sections: [
      {
        id: "physio-2-pvloop",
        heading: "1. Reading the 4 Corners of the Left Ventricular PV Loop",
        body: "Tracing counter-clockwise around the Pressure-Volume box: **Bottom-Right (EDV ~120 mL)** -> Mitral Valve snaps shut (S1 *lub*) -> **Vertical Upstroke (Isovolumetric Contraction)** -> **Top-Right (~80 mmHg)** Aortic Valve blows open -> **Upper Arch (Ejection down to ESV ~50 mL)** -> **Top-Left** Aortic Valve snaps shut (S2 *dub*) -> **Vertical Drop (Isovolumetric Relaxation)** -> **Bottom-Left** Mitral opens for diastolic filling. The area inside equals external cardiac **Stroke Work**!",
        links: [
          {
            label: "Pump Exercise vs Vasoconstriction PV Loops",
            description: "Watch ESV shrink with contractility and afterload soar at r = 0.5x",
            kind: "sandbox",
            action: { tab: "cardio-lab", heartRateBpm: 145, preloadEdvMl: 145, contractility: 1.45, arterioleRadiusFactor: 1.25 },
          },
        ],
      },
      {
        id: "physio-2-poiseuille",
        heading: "2. Poiseuille's Fourth Power & Frank-Starling Reserve",
        body: "Because vascular resistance follows **R = 8ηL / (π r⁴)**, halving arteriolar radius multiplies resistance **16×** (`1 / 0.5⁴`)! During exercise, local metabolic vasodilators (adenosine, CO₂, K⁺, low pH) widen working-muscle arterioles while sympathetic tone raises Heart Rate, Contractility, and venous squeeze (raising Preload EDV along the **Frank-Starling curve**).",
      },
    ],
  },
  {
    id: "physio-ch3-respiratory",
    unitId: "physio3-respiratory",
    chapterNum: 3,
    code: "Chapter 3 · Respiratory & Bohr O₂",
    title: "Negative-Pressure Breathing, Cooperative Hb & the Bohr Right Shift",
    subtitle: "Why Hb Grabs Tightly in Cool Lungs Yet Dumps Oxygen Into Hot Acidic Muscle",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "Both lungs and legs use the exact same Hemoglobin protein—so why does Hb grip 98% O₂ inside alveolar air yet release O₂ eagerly into your working quadriceps?",
    keyTakeaway:
      "Cooperative T->R quaternary conformational change gives Hb a sigmoidal curve, while active-muscle acidity, CO₂, heat, and 2,3-BPG shift P50 RIGHT (Bohr Effect) to dump extra O₂ automatically.",
    featuredDemoId: "physio-bohr",
    featuredDemoLabel: "Trigger Working-Muscle Bohr Shift",
    labId: "physiolab-2-bohr",
    labTitle: "Lab 2: Bohr O₂ & Renal ABG Lab",
    sections: [
      {
        id: "physio-3-boyle",
        heading: "1. Boyle's Vacuum, Surfactant & Chloride Shift CO₂ Transport",
        body: "Inhalation contracts the diaphragm downward, expanding thoracic volume so alveolar pressure dips ~1–2 mmHg below atmosphere (`P₁V₁ = P₂V₂`). Inside microscopic alveoli, **Type II pneumocyte surfactant (DPPC)** cuts surface tension `T` so smaller alveoli don't collapse into big ones under **Laplace's Law (`P = 2T / r`)**. Leaving tissues, ~70% of waste CO₂ converts inside RBCs via carbonic anhydrase into plasma **HCO₃⁻**, swapped 1:1 with Cl⁻ (**Hamburger Chloride Shift**).",
      },
      {
        id: "physio-3-bohr",
        heading: "2. Cooperative Sigmoid vs Fetal HbF & Myoglobin",
        body: "Single-chain muscle **Myoglobin** traces a tight hyperbolic curve (`P50 ≈ 2.8 mmHg`) hoarding emergency O₂ until severe hypoxia. Tetrameric **Adult HbA** (`P50 ≈ 26.8 mmHg`, Hill `n ≈ 2.8`) sits on a flat upper plateau above 80 mmHg yet plunges steeply across tissue 20–40 mmHg. **CADET faces Right** (↑**C**O₂, ↑**A**cid/↓pH, ↑2,3-**B**PG, **E**xercise, ↑**T**emp) raises P50 to unload O₂; **Fetal HbF** ignores 2,3-BPG, staying left-shifted (`P50 ≈ 19 mmHg`) to extract O₂ across the placenta!",
        links: [
          {
            label: "Compare HbA, HbF, Myoglobin & Bohr Shifts",
            description: "Drop pH to 7.15 and boost PaCO₂ to see tissue O₂ unloading jump",
            kind: "sandbox",
            action: { tab: "resp-renal-lab", hbType: "adult", ph: 7.15, paco2Mmhg: 60, tempC: 39.5 },
          },
        ],
      },
    ],
  },
  {
    id: "physio-ch4-renal",
    unitId: "physio4-renal",
    chapterNum: 4,
    code: "Chapter 4 · Nephron & Acid-Base",
    title: "Countercurrent Salt Batteries, ADH/Aldosterone & Winter's ABG Law",
    subtitle: "Filtering 180 Liters of Blood Daily Down to 1.5 Liters Without Losing Sugar",
    accent: "#14b8a6",
    readMinutes: 7,
    hook: "Your kidneys filter your entire plasma volume sixty times a day—and reclaim 99% of the water, 100% of glucose, and exactly the right proton load to keep arterial pH locked at 7.40.",
    keyTakeaway:
      "The Loop of Henle separates water exit (descending limb) from active Na⁺/K⁺/2Cl⁻ salt pumping (water-impermeable thick ascending limb) to build a 1,200 mOsm medullary osmotic battery driven by ADH & Aldosterone.",
    featuredDemoId: "physio-bohr",
    featuredDemoLabel: "Run Winter's ABG Diagnoser",
    labId: "physiolab-2-bohr",
    labTitle: "Lab 2: ABG & Renal Compensation",
    sections: [
      {
        id: "physio-4-loop",
        heading: "1. Two Tubes, Opposite Permeabilities: Countercurrent Multiplication",
        body: "Bowman's capsule Starling filtration pushes ~125 mL/min (**GFR**) into the Proximal Convoluted Tubule (which rescues 100% of amino acids and glucose up to the ~180 mg/dL `Tm` threshold). Down the thin **Descending Limb**, pure water exits osmotically into salty medulla. Rounding the hairpin into the **Thick Ascending Limb**, **NKCC2** pumps Na⁺/K⁺/2Cl⁻ outward while blocking water—concentrating deep medulla up to 1,200 mOsm/L so **ADH (Aquaporin-2)** can concentrate urine whenever dehydrated.",
      },
      {
        id: "physio-4-abg",
        heading: "2. Henderson-Hasselbalch ABG & Winter's Formula",
        body: "Arterial pH tracks **`pH = 6.1 + log10([HCO₃⁻] / (0.03 × PaCO₂))`**. Lungs regulate volatile CO₂ in seconds; kidneys tune [HCO₃⁻] and excrete H⁺/NH₄⁺ over days. During primary Metabolic Acidosis (low HCO₃⁻), healthy carotid bodies trigger Kussmaul hyperventilation obeying **Winter's Formula (`Expected PaCO₂ = 1.5 × [HCO₃⁻] + 8 ± 2`)**. Meanwhile **Aldosterone** (via RAAS) boosts ENaC Na⁺ rescue and ROMK K⁺ secretion in collecting-duct principal cells.",
        links: [
          {
            label: "Diagnose Acid-Base Disorders & Winter's Rule",
            description: "Adjust PaCO₂ and HCO₃⁻ live in the ABG & Nephron bench",
            kind: "sandbox",
            action: { tab: "resp-renal-lab", paco2Mmhg: 29, hco3Meq: 14, ph: 7.30 },
          },
        ],
      },
    ],
  },
  {
    id: "physio-ch5-endocrine",
    unitId: "physio5-endocrine",
    chapterNum: 5,
    code: "Chapter 5 · Endocrine Axes & Metabolism",
    title: "Peptide vs Steroid Signaling, HPA Stress & Insulin/Glucagon Loops",
    subtitle: "Fast Membrane GPCR Cascades vs Slow Nuclear DNA Transcription",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Both Insulin and Cortisol cruise side-by-side through the same bloodstream—yet Epinephrine surges blood sugar in seconds while Cortisol reshapes immune genes over hours.",
    keyTakeaway:
      "Water-soluble peptides/catecholamines trigger fast surface second-messenger cascades (cAMP, IP₃, RTKs), while lipophilic steroids & thyroid hormones cross membranes to reprogram nuclear transcription.",
    featuredDemoId: "physio-endo",
    featuredDemoLabel: "Simulate Type 1 vs Type 2 Glucose",
    labId: "physiolab-3-endo",
    labTitle: "Lab 3: Glucose-Insulin Loop",
    sections: [
      {
        id: "physio-5-tropic",
        heading: "1. Hypothalamus -> Anterior Pituitary (FLAT PEG) -> Target Gland",
        body: "Hydrophilic **FLAT PEG** anterior pituitary hormones divide cleanly into **Tropic** (**F**SH, **L**H, **A**CTH, **T**SH controlling gonads, adrenal cortex & thyroid) and **Direct** (**P**rolactin, **E**ndorphins, **G**H). Posterior pituitary stores hypothalamic **ADH** and **Oxytocin** directly along axonal terminals. Under stress, **CRH -> ACTH -> Cortisol** feeds back negatively onto both hypothalamus and pituitary.",
      },
      {
        id: "physio-5-glucose",
        heading: "2. Fed Insulin (GLUT4) vs Fasted Glucagon & Diabetes Pathophysiology",
        body: "After meals, pancreatic β-cells release **Insulin**, phosphorylating RTKs to dock **GLUT4** glucose channels onto muscle/fat while halting hepatic gluconeogenesis. Between meals, α-cells secrete **Glucagon**, activating cAMP/PKA glycogen breakdown. In **Type 1 Diabetes**, destroyed β-cells yield near-zero insulin + soaring glucose/ketones; in early **Type 2 Diabetes**, peripheral GLUT4 resistance forces hyperinsulinemia alongside high post-meal glucose.",
        links: [
          {
            label: "Compare Normal, Type 1 & Type 2 Diabetes Curves",
            description: "Tune beta-cell reserve & peripheral insulin sensitivity live",
            kind: "sandbox",
            action: { tab: "endo-immune-lab", endoMode: "glucose", carbLoadG: 75, insulinSensitivity: 0.25, betaCellCapacity: 1.15 },
          },
        ],
      },
    ],
  },
  {
    id: "physio-ch6-immune",
    unitId: "physio6-immune",
    chapterNum: 6,
    code: "Chapter 6 · Innate & Adaptive Immunity",
    title: "Toll-Like Sentinels, MHC Rule of 8 & IgG Anamnestic Memory",
    subtitle: "How Recombining B & T Cells Learn Any Pathogen Without Attacking Self",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Your genome holds ~20,000 genes—yet your B-cell receptors recognize billions of unfamiliar bacterial and viral shapes on sight. How can finite DNA code near-infinite defense?",
    keyTakeaway:
      "V(D)J somatic DNA shuffling generates vast clonal diversity during maturation; MHC I (CD8+ killers) guards every nucleated cell internally while MHC II (CD4+ helpers) orchestrates IgM->IgG memory.",
    featuredDemoId: "physio-endo",
    featuredDemoLabel: "Compare Primary vs Secondary IgG",
    labId: "physiolab-4-immune",
    labTitle: "Lab 4: Primary vs Memory Immunity",
    sections: [
      {
        id: "physio-6-mhc",
        heading: "1. Innate PAMPs, Missing Self (NK) & the MHC Rule of 8",
        body: "Immediate **Innate Immunity** senses conserved microbial patterns (LPS, dsRNA) via Toll-Like Receptors, triggering neutrophil phagocytosis and complement membrane-attack lysis. Meanwhile, **MHC Class I** sits on ALL nucleated cells presenting internal cytosolic/viral peptides to **CD8+ Cytotoxic T cells (`1 × 8 = 8`)**—and if a virus hides by deleting MHC I, **NK cells** kill it for *'missing self'*. Professional APCs use **MHC Class II** (`2 × 4 = 8`) to instruct **CD4+ Helper T cells**.",
      },
      {
        id: "physio-6-memory",
        heading: "2. Clonal Selection, Class Switching & Secondary IgG Surges",
        body: "First pathogen exposure requires ~5–7 days for rare naive B/T clones to expand and switch from early pentameric **IgM** to high-affinity **IgG** (plus mucosal dimer **IgA** or mast-cell **IgE**). On second encounter—or after vaccination—affinity-matured **Memory B cells** erupt within 24–48 hours with 5–50× higher IgG titers, sterilizing infection before symptoms develop.",
        links: [
          {
            label: "Contrast Primary Infection vs Secondary Vaccine Recall",
            description: "Watch the IgM->IgG lag evaporate in the Immune Memory Lab",
            kind: "sandbox",
            action: { tab: "endo-immune-lab", endoMode: "immune", exposureType: "secondary" },
          },
        ],
      },
    ],
  },
];
