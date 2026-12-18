import { ArrowRight, CheckCircle2, Compass, X } from "lucide-react";
import type { AgentsLabAction, CyberLabAction, LlmLabAction, MlLabAction, OrgoLabAction, QuantumLabAction } from "../types";

export interface TourStep<TAction = any> {
  title: string;
  body: string;
  hint: string;
  action?: TAction;
}

export const ORGO_TOUR_STEPS: TourStep<OrgoLabAction>[] = [
  {
    title: "1. Curriculum Skill Tree",
    body: "Six structured units take you from ARIO pKa logic and stereochemistry all the way to carbonyl synthesis and spectroscopy.",
    hint: "Toggle 'Learning Mode' in the top bar anytime to show or hide amber Intuition coaching boxes.",
    action: { tab: "overview" },
  },
  {
    title: "2. Step-by-Step Curved-Arrow Reactions",
    body: "Inspect 10 classic reactions step-by-step with nucleophile/electrophile highlighting and live Reaction Coordinate Energy Diagrams.",
    hint: "Try stepping through SN2 Walden Inversion or Hydroboration-Oxidation.",
    action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "sn2-walden" },
  },
  {
    title: "3. Interactive SN/E Matrix & Live RDKit Inspector",
    body: "Adjust substrate steric bulk, nucleophile vs base, solvent polarity, and heat — then inspect SMILES structures for chiral R/S centers.",
    hint: "Watch 1° → 3° or NaCN → KOtBu flip SN2 vs E2 instantly.",
    action: { tab: "reaction-lab", subtab: "simulator", smiles: "CC[C@H](O)C" },
  },
  {
    title: "4. Unknown Spectroscopy Puzzles (IR + ¹H NMR)",
    body: "Click diagnostic peaks on interactive IR and ¹H NMR spectra to unlock clues, compute IHD, and match against RDKit-rendered candidates.",
    hint: "Watch the 4.1 ppm quartet + 1.26 ppm triplet ethyl fingerprint in Mystery 2!",
    action: { tab: "spectroscopy", mysteryId: "spec-ethyl-acetate" },
  },
  {
    title: "5. Spaced Repetition (SM-2) + Rubric Grader + Socratic AI",
    body: "Lock in high-yield rules with flashcards, test deep reasoning against open-ended rubrics, and ask local Ollama Gemma 4 for hints.",
    hint: "Press Space to flip cards and 1–4 to rate your recall!",
    action: { tab: "drills" },
  },
];

export const QUANTUM_TOUR_STEPS: TourStep<QuantumLabAction>[] = [
  {
    title: "1. Quantum Skill Tree",
    body: "Move cleanly from 1D wavefunctions and barrier tunneling into Dirac operators, Bloch sphere phase rotations, and Bell entanglement.",
    hint: "Each unit tracks its own SM-2 flashcards.",
    action: { tab: "overview" },
  },
  {
    title: "2. 1D Well Wavefunctions & Superposition",
    body: "Adjust quantum number n, box width L, and mix a 2nd eigenstate with variable phase φ to watch interference break symmetry.",
    hint: "Notice how n=3 shows exactly 2 interior nodes!",
    action: { tab: "wave-lab", wavePreset: { n: 1, width_nm: 1.0, mix_n2: 2, phase_rad: 0 } },
  },
  {
    title: "3. Exponential Barrier Tunneling",
    body: "Sweep particle energy E below barrier V₀ and double wall thickness L to witness exponential transmission drop.",
    hint: "This exact physics drives Scanning Tunneling Microscopes.",
    action: { tab: "wave-lab", tunnelPreset: { energy_ev: 2.0, barrier_ev: 4.0, width_nm: 0.3 } },
  },
  {
    title: "4. 3D Bloch Sphere & Bell Entanglement",
    body: "Apply H, S, Z gates on the Bloch sphere, then load Bell Pair |Φ+> to verify reduced purity Tr(ρA²) drops to 0.50!",
    hint: "Try H → Z → H to confirm interference acts like an X bit flip.",
    action: { tab: "circuit-lab", circuitPresetId: "bell-phi-plus" },
  },
  {
    title: "5. SM-2 Recall & Quantum Socratic Tutor",
    body: "Drill 24 core quantum flashcards and test open-ended derivations against analytical rubrics.",
    hint: "Use Hint vs Full Explain in Atlas & Tutor anytime.",
    action: { tab: "drills" },
  },
];

export const CYBER_TOUR_STEPS: TourStep<CyberLabAction>[] = [
  {
    title: "1. Cybersecurity Defense Path",
    body: "Six core security units spanning threat boundaries, TLS 1.3, cryptography, OWASP patching, cloud IAM, and SOC triage.",
    hint: "Learning Mode highlights attacker vs defender mental models.",
    action: { tab: "overview" },
  },
  {
    title: "2. TLS 1.3 Handshake & JWT Breakables",
    body: "Step through TLS 1.3 ECDHE flights, flip misconfiguration toggles, inspect real alg:none / tampered JWTs, and compare PBKDF2 vs SHA-256.",
    hint: "Check why Base64URL JWT payloads are readable without any secret!",
    action: { tab: "crypto-lab", jwtScenario: "alg_none" },
  },
  {
    title: "3. OWASP Code Patch Bench & SOC Log Triage",
    body: "Spot SQLi, XSS, IDOR, SSRF, and Path Traversal bugs in real snippets, then isolate IOCs across auth/WAF/EDR/CloudTrail logs.",
    hint: "Check Incident 1 to see credential stuffing IOCs highlighted cleanly.",
    action: { tab: "defense-bench", owaspId: "owasp-sqli" },
  },
  {
    title: "4. Security Matrix, Headers & Socratic Coach",
    body: "Reference the Crypto Primitive Selector, Security Headers baseline, MITRE ATT&CK flow, and 24 SRS defense cards.",
    hint: "Press Space and 1–4 inside Drills & SRS.",
    action: { tab: "drills" },
  },
];

export const INKWELL_TOUR_STEPS: TourStep<{ tab: "grader" | "rubrics" | "history" | "coach" }>[] = [
  {
    title: "1. Essay Grader & Batch Queue",
    body: "Paste or drop .txt/.md/.docx/.pdf/images, pick a rubric, grade single or batch drafts with inline Student/Period tagging, and inspect annotated line edits.",
    hint: "Click 'Sample' to test trait scoring, stylometrics, Annotated Essay & SpeedGrader export in 1 click!",
    action: { tab: "grader" },
  },
  {
    title: "2. Review Queue, Triage & Class Insights",
    body: "Triage unreviewed student submissions with Prev/Next steppers, inline rubric score overrides, annotated essays, Save & Approve + Next, and 10-bucket error taxonomies.",
    hint: "Use 'Review Batch in Queue →' right after grading a stack to triage pending papers in sequence.",
    action: { tab: "history" },
  },
  {
    title: "3. Rubrics, File Extraction & Assignments",
    body: "Import rubric documents directly, clone or customize analytic matrices across General, Pre-Med & Chem PhD tracks, and organize classroom assignments.",
    hint: "Use 'Import Rubric File' to parse criteria automatically from .docx or PDF rubrics.",
    action: { tab: "rubrics" },
  },
  {
    title: "4. Rhetoric Atlas & Writing Coach",
    body: "Reference high-leverage rhetorical moves, precision transitions, and logical fallacy fixes alongside your context-aware AI writing coach.",
    hint: "Use this workspace anytime for quick model phrasing or conference preparation.",
    action: { tab: "coach" },
  },
];

export const DISTILLER_TOUR_STEPS: TourStep<{ tab: "workbench" | "library" | "coach" }>[] = [
  {
    title: "1. Multi-Modal Source Intake & Lenses",
    body: "Drop PDF/DOCX/TXT/images, fetch any public article or Wikipedia URL, or test with built-in Samples — then pick a Distillation Lens (Study Guide, Research Paper, Exam Prep, Executive Brief).",
    hint: "Leave Lore studio on Auto-detect to match across all 49 CogWorks studios automatically.",
    action: { tab: "workbench" },
  },
  {
    title: "2. Tabbed Brief Workspace & Editable SM-2 Deck",
    body: "Inspect Summary & Claims alongside extracted Glossary terms, Check Questions, Formulas, and inline-editable SM-2 Flashcards before minting them into spaced repetition.",
    hint: "Promote any Glossary definition into a flashcard with 1 click!",
    action: { tab: "workbench" },
  },
  {
    title: "3. Cross-Studio Routing & Study Sheets",
    body: "Route distilled briefs into any Lore Codex chapter, attach or spin up a new Target Deep Dive dossier, teach back in Feynman, audit claims in Decision Forge, or draft into Scoop.",
    hint: "Use Copy Markdown or Print Sheet in the header for portable offline study handouts.",
    action: { tab: "workbench" },
  },
  {
    title: "4. Searchable Saved Briefs Library",
    body: "Filter past briefs by keyword, target Lore studio, or source type and inspect SM-2, Codex, Deep Dive, and Scoop routing badges at a glance.",
    hint: "Switch to Distiller Coach anytime for deeper Socratic follow-ups on the active brief.",
    action: { tab: "library" },
  },
];

export const DECISION_TOUR_STEPS: TourStep<{ tab: "forge" | "pipeline" | "ev-lab" | "coach" }>[] = [
  {
    title: "1. Focused Case Intake, Steelman & Bias Radar",
    body: "Stress-test life decisions, debates, or articles using 1-click Starter Templates or file uploads, inspect the Steelman For/Against/Crux, and audit cognitive biases & pre-mortem failure modes.",
    hint: "Click Edit Case to refine the Verdict, Confidence %, or Steelman directly in SQLite.",
    action: { tab: "forge" },
  },
  {
    title: "2. Decision Journal & Multi-Studio Exports",
    body: "Track each case from Open → Decided → Reviewed with your chosen action, reversal trigger, and later outcome retrospective — or Copy Markdown, Print Memo, Teach Back in Feynman, and Draft in Scoop.",
    hint: "Click Promote to 4-Lens Pipeline to graduate any case into full Systems → Bias → Steelman → Feynman analysis.",
    action: { tab: "forge" },
  },
  {
    title: "3. 4-Lens Thinking Pipeline",
    body: "Walk complex decisions sequentially through Systems Loops & Delays, Bias/Falsifier checks, Steelman/Pre-Mortem, and a 1-page Feynman Executive Brief.",
    hint: "Export completed pipelines straight into Scoop or Inkwell anytime.",
    action: { tab: "pipeline" },
  },
  {
    title: "4. Bayesian EV Lab & Option A vs. B Compare",
    body: "Update base rates with likelihood ratios, toggle Two-Way vs One-Way Door regret weights, run Option A vs. Option B head-to-head, and save the calibrated model back to your active case.",
    hint: "Use Save EV Model to Case so your tuned Prior & LR travel with the case.",
    action: { tab: "ev-lab" },
  },
];

export const FEYNMAN_TOUR_STEPS: TourStep<{ tab: "teach" | "log" | "coach" }>[] = [
  {
    title: "1. Pick a Concept & Audience Persona",
    body: "Choose from all 18 curated concept prompts across domains, enter your own topic, or hit Surprise Concept, then select who you are explaining it to (12-Year-Old, Skeptical Engineer, Socratic Peer, or Executive).",
    hint: "Use the Prompts drawer to filter curated starters by AI Stack, Foundations, Chem & Bio, or Core Ideas.",
    action: { tab: "teach" },
  },
  {
    title: "2. Zero-Grade Clarity Audit & Next Pass",
    body: "Spot vague filler, undefined jargon, and hidden assumptions with zero numeric grades; click any follow-up question to load it into Pass #2 or stress-test against another persona.",
    hint: "Use Stress-Test vs. Persona to test how a completely different listener challenges your explanation.",
    action: { tab: "teach" },
  },
  {
    title: "3. In-Character Persona Sparring",
    body: "Spar live in character with the active persona loaded with your exact draft and audit gaps, switch personas on the fly, or fire 1-click gap starter chips directly into the Coach.",
    hint: "Each persona maintains its own sparring thread so you can compare tough follow-up questions side by side.",
    action: { tab: "coach" },
  },
  {
    title: "4. Clarity Log & Cross-Studio Bridges",
    body: "Search and filter past teach-backs, expand Pass #1 → #N history to restore any earlier draft, and mint SM-2 Flashcards, save Lore Codex study notes, or graduate drafts into Inkwell.",
    hint: "Use Send / Route ▾ on the Teach-Back banner anytime you finish a clean pass.",
    action: { tab: "log" },
  },
];

export const MATHLAB_TOUR_STEPS: TourStep<{ tab: "workbench" | "saved" | "coach" }>[] = [
  {
    title: "1. Formula Input, Curves & 12 Presets",
    body: "Enter any 1D curve, equation, explicit derivative/integral, or 2D surface, layer up to 3 comparison curves with exact intersection pins, or pick from 12 categorized starter presets.",
    hint: "Use Examples ▾ to filter presets across 1D Curves, Live Sliders, Compare Curves, Calculus & 2D Surfaces.",
    action: { tab: "workbench" },
  },
  {
    title: "2. Live Tangent, Shaded Area & Animated Sliders",
    body: "Scroll to zoom cleanly around your cursor, toggle Live Tangent or Shaded Definite Integral ∫[a, b] area, animate parameter sliders with Play/Pause, and export crisp PNGs.",
    hint: "Drag a or b in the Definite Integral bar below the canvas to see net signed area vs. +Above and −Below.",
    action: { tab: "workbench" },
  },
  {
    title: "3. Symbolic Steps, Table & Cross-Studio Routing",
    body: "Inspect SymPy rule steps, evaluate plugged-in values synced with live sliders, or open Send / Route ▾ to teach back in Feynman, save a Lore Codex note, or mint SM-2 flashcards.",
    hint: "Click Explain Locally anytime for a SymPy-verified plain-language walkthrough.",
    action: { tab: "workbench" },
  },
  {
    title: "4. Full-State Worksheets & Context-Aware Math Coach",
    body: "Search saved worksheets that preserve comparison curves, slider values, and notes — or jump to Math Coach loaded with your exact derivatives, integral, roots, and areas.",
    hint: "Edit worksheet titles and observation notes directly from Saved Worksheets.",
    action: { tab: "saved" },
  },
];

export const DEEPDIVE_TOUR_STEPS: TourStep<{ tab: "brief" | "lab" | "distill" | "coach" }>[] = [
  {
    title: "1. Living Frontier Dossiers & 3-Tier Depth Ladder",
    body: "Switch across flagship and custom dossiers, step cleanly from Intuition → College Math → Research Frontier, click any key equation for Formula Lab, and jump into linked Lore studios.",
    hint: "Click Mint SM-2 Cards on any dossier to save its intuition & equations into Proving Grounds.",
    action: { tab: "brief" },
  },
  {
    title: "2. Interactive Frontier Visualizer",
    body: "Probe live mathematical and scientific simulations tuned to flagship topics (Riemann Zeta zeros, P vs NP, Protein Folding, QEC, Fusion Lawson, Mechanistic Interp & more).",
    hint: "Each flagship dossier pairs conceptual exposition with an interactive workbench.",
    action: { tab: "lab" },
  },
  {
    title: "3. Distill Drop (URL, PDF & Notes)",
    body: "Paste any public arXiv, Wikipedia, or research article URL, drop PDFs/images, or paste source excerpts to distill updates straight into your living dossier.",
    hint: "Use Fetch URL to pull clean article prose right into the Distill Drop box.",
    action: { tab: "distill" },
  },
  {
    title: "4. Context-Aware Frontier Coach",
    body: "Spar with the Frontier Coach pre-loaded with your active Depth Ladder tier, key equations, and distilled paper drops — or launch a 1-click intuition starter chip.",
    hint: "Switch between Tiers 1–3 right inside Coach to shift the depth of questioning.",
    action: { tab: "coach" },
  },
];

export const ML_TOUR_STEPS: TourStep<MlLabAction>[] = [
  {
    title: "1. ML & Deep Learning Path",
    body: "Six core mathematical units covering optimizers, backprop Jacobians, bias–variance regularization, GBDT boosting, normalization, and contrastive geometry.",
    hint: "Learning Mode highlights intuition before algebra.",
    action: { tab: "overview" },
  },
  {
    title: "2. Optimizer & Backprop Simulators",
    body: "Watch SGD oscillate and blow up in ill-conditioned ravines while AdamW converges cleanly, then test sigmoid vs GELU + residual gradient flow across 12 layers.",
    hint: "Toggle Residuals ON to watch Layer-1 gradient starvation vanish immediately.",
    action: { tab: "opt-lab", optimizerPreset: { surface: "ill_conditioned_ravine", optimizer: "adamw", lr: 0.25 } },
  },
  {
    title: "3. Bias–Variance & Rare-Event Thresholds",
    body: "Fit exact Ridge polynomials against noisy sine data and inspect why 98% accuracy lies when positive prevalence drops to 5%.",
    hint: "Check PR-AUC alongside Precision/Recall.",
    action: { tab: "gen-lab", bvPreset: { degree: 10, reg_lambda: 0.0, noise: 0.35 } },
  },
  {
    title: "4. 24-Card SM-2 Recall & Atlas",
    body: "Drill optimizer, Jacobian, boosting, and contrastive concepts with spaced repetition and AI rubric challenges.",
    hint: "Use Space / 1-4 inside Drills & SRS.",
    action: { tab: "drills" },
  },
];

export const LLM_TOUR_STEPS: TourStep<LlmLabAction>[] = [
  {
    title: "1. Transformers & LLMs Architecture Path",
    body: "Six units going from BPE tokenization and embedding geometry straight into scaled dot-product attention, KV caches, decoding, and quantization.",
    hint: "Connect every concept directly to local inference flags.",
    action: { tab: "overview" },
  },
  {
    title: "2. Self-Attention & Embedding Geometry",
    body: "Inspect live N x N QK^T/sqrt(d_k) matrices across head modes, toggle causal masking, and test semantic vector analogies.",
    hint: "Try Uniform Sink mode to spot BOS attention sinks.",
    action: { tab: "attn-lab", headMode: "syntax_anchor", causalMask: true },
  },
  {
    title: "3. Logit Sampling & GPU VRAM Budgeting",
    body: "Watch temperature, top_k, top_p, and repeat_penalty reshape candidate probabilities, then calculate exact Q4_K_M + Q8_0 KV-cache footprints.",
    hint: "Matches llama.cpp flags like -ctk q8_0 -ctv q8_0.",
    action: { tab: "samp-lab", samplingPreset: { preset: "code_completion", temperature: 0.8, top_k: 5, top_p: 0.95 } },
  },
  {
    title: "4. 24-Card SM-2 Recall & Decoder Atlas",
    body: "Master prefill vs decode bottlenecks, RoPE, GQA, LoRA merging, and DPO alignment.",
    hint: "Ask the Socratic Tutor for deeper derivations anytime.",
    action: { tab: "drills" },
  },
];

export const AGENTS_TOUR_STEPS: TourStep<AgentsLabAction>[] = [
  {
    title: "1. Agentic AI, RAG & Evals Path",
    body: "Six production systems units spanning structured contracts, hybrid retrieval, context compaction, circuit breakers, eval calibration, and prompt security.",
    hint: "Reliable agents are built from deterministic harnesses around the model.",
    action: { tab: "overview" },
  },
  {
    title: "2. Hybrid RRF RAG Sandbox",
    body: "Compare BM25, Dense vectors, and Hybrid RRF fusion on exact error codes vs conceptual queries while tuning chunk size and top-K.",
    hint: "Watch Dense fail on ERR_4092_KV_SYNC until Hybrid RRF recovers it #1.",
    action: { tab: "rag-lab", ragPreset: { query: "ERR_4092_KV_SYNC rollback", mode: "hybrid_rrf", chunk_size: 220, top_k: 3 } },
  },
  {
    title: "3. Trace Debugger & Eval Bias Harness",
    body: "Patch 5 broken agent execution traces and expose uncalibrated LLM-Judge verbosity illusions against an 8-case golden suite.",
    hint: "Test Verbose Fluff v3 under Verbosity-Biased mode.",
    action: { tab: "eval-lab", traceId: "trace-retry-loop" },
  },
  {
    title: "4. 24-Card SM-2 Recall & Reliability Atlas",
    body: "Drill RRF, Lethal Trifecta defenses, circuit breakers, and eval invariants with spaced repetition.",
    hint: "Use Atlas tables as quick production design checklists.",
    action: { tab: "drills" },
  },
];

export const GENCHEM_TOUR_STEPS: TourStep[] = [
  {
    title: "1. Curiosity-First Chemistry Overview",
    body: "Pick any unit hook, open its interactive Codex chapter, or launch directly into 3D shapes, phase transitions, and titrations.",
    hint: "Click Show Me inside any toy to watch Story Bubbles drive controls live.",
    action: { tab: "overview" },
  },
  {
    title: "2. VSEPR 3D Shapes & Supercritical Phases",
    body: "Compare polar bent H₂O against linear CO₂ dipoles—then push CO₂ across its critical point into a supercritical coffee extractor.",
    hint: "Switch Water and CO₂ on the Phase Diagram to see why dry ice sublimes at 1 atm.",
    action: { tab: "shape-lab", vseprId: "h2o", phasePreset: { substance: "co2", temp_c: 42, pressure_atm: 85 } },
  },
  {
    title: "3. Titration Curves & Le Chatelier Shifts",
    body: "Surf acetic acid's flat buffer plateau at pH = pKa, snap past phenolphthalein's color shift, and squeeze Haber ammonia synthesis.",
    hint: "Drag NaOH to 12.5 mL to lock onto exact half-equivalence.",
    action: { tab: "titration-lab", titrationPreset: { acid_id: "acetic", base_ml: 12.5, indicator_id: "universal" } },
  },
  {
    title: "4. 24 Flashcards, Codex & AI Coaching",
    body: "Test concepts in SM-2 spaced repetition, open the GenChem Codex, or ask the Socratic Tutor without spoilers.",
    hint: "Use Atlas VSEPR & periodic trend cards anytime while solving.",
    action: { tab: "drills" },
  },
];

export const BIOCHEM_TOUR_STEPS: TourStep[] = [
  {
    title: "1. Molecular Machines & Medicine Overview",
    body: "See how enzymes accelerate cellular life, how DNA mutations alter folded proteins, and how medicines sneak past the blood–brain barrier.",
    hint: "Read the 6 Biochemistry Codex chapters with live lab links inside.",
    action: { tab: "overview" },
  },
  {
    title: "2. Michaelis–Menten Kinetics & Drug Inhibitors",
    body: "Compare Competitive blockers vs Non-Competitive allosteric switches vs Uncompetitive locks across live reaction velocity curves.",
    hint: "Notice Competitive drugs recover Vmax at high substrate while Non-Competitive drops Vmax permanently.",
    action: { tab: "enzyme-lab", kineticsPreset: { vmax: 100, km: 20, inhibitor_type: "competitive", inhibitor_conc: 30, ki: 15 } },
  },
  {
    title: "3. Sickle-Cell Codon Bench & RDKit BBB Rules",
    body: "Flip 1 base in Hemoglobin β (GAG → GTG) and audit Caffeine, Aspirin, and Penicillin against Lipinski & CNS BBB thresholds.",
    hint: "Click Sickle-Cell Missense, then test Caffeine's TPSA ≤ 90 Å² score.",
    action: { tab: "codon-lab", mutationPreset: "sickle_missense", smiles: "Cn1cnc2c1c(=O)n(c(=O)n2C)C" },
  },
  {
    title: "4. 24 Biochem Cards & Socratic Tutor",
    body: "Lock enzyme kinetics, amino acid chemistry, bioenergetics, and prodrug tricks into memory.",
    hint: "Check the Atlas amino acid and bioenergetics yield reference tables.",
    action: { tab: "drills" },
  },
];

export const CULINARY_TOUR_STEPS: TourStep[] = [
  {
    title: "1. Everyday Kitchen Chemistry Overview",
    body: "Turn pan heat, baking soda pH, egg-yolk lecithin, and flavor chemistry into intuitive superpowers at the stove.",
    hint: "Every unit opens both an interactive Codex chapter and hands-on lab.",
    action: { tab: "overview" },
  },
  {
    title: "2. Maillard Browning vs. Creamy Emulsions",
    body: "Break through the 100°C evaporative steam barrier for mahogany crust—and shrink oil droplets with whisk shear into silky mayo.",
    hint: "Drop moisture below 15% and raise pH slightly to watch Maillard pyrazines surge.",
    action: { tab: "heat-lab", maillardPreset: { temp_c: 185, moisture_pct: 12, ph: 7.5, minutes: 4 }, emulsionPreset: { oil_pct: 70, emulsifier_level: 75, shear_energy: 85 } },
  },
  {
    title: "3. RDKit Flavor & Sensory Receptor Explorer",
    body: "Compare spicy greasy Capsaicin (TRPV1) against cooling Menthol (TRPM8) and sweet volatile Vanillin in real 2D chemistry.",
    hint: "Watch high cLogP explain why chili spice blooms in warm oil and dissolves in whole milk.",
    action: { tab: "flavor-lab", smiles: "COc1cc(CNC(=O)CCCC/C=C/C(C)C)ccc1O" },
  },
  {
    title: "4. Kitchen Temperature Atlas & Flashcards",
    body: "Check exact steak myosin (55°C) vs braise collagen (85°C) thresholds and drill flavor pairings in SM-2 decks.",
    hint: "Visit the Atlas tab for an instant chef's temperature & flavor-pairing guide.",
    action: { tab: "atlas" },
  },
];

export const CISSP_TOUR_STEPS: TourStep[] = [
  {
    title: "1. Adaptive CAT & 8-Domain Readiness Radar",
    body: "Launch a Rasch-adaptive CISSP CAT exam weighted across all 8 ISC2 domains (700/1000 pass bar) and watch your domain radar update live.",
    hint: "Focus on weakest-domain drills or generate fresh AI Manager-Lens scenarios anytime.",
    action: { tab: "cat" },
  },
  {
    title: "2. Think Like a Manager Dilemma Arena",
    body: "Train on FIRST / BEST / MOST leadership questions using the 5-step ISC2 Priority Ladder so you avoid tempting technician traps.",
    hint: "Human life safety and legal governance always outrank quick technical fixes.",
    action: { tab: "dilemmas" },
  },
  {
    title: "3. Risk / BCP & Formal Security Model Labs",
    body: "Experiment live with SLE/ALE/ROI math, MTD >= RTO + WRT recovery timelines, Bell-LaPadula/Biba/Clark-Wilson rules, and Kerberos 5 steps.",
    hint: "Flip between Bell-LaPadula (No Write Down) and Biba (No Write Up) in one click.",
    action: { tab: "labs" },
  },
  {
    title: "4. 8-Domain Codex, SM-2 Deck & AI CISO Coach",
    body: "Read concise exam blueprints linked straight to drills, drill 32 high-yield flashcards, or debate dilemmas with the Socratic CISO Coach.",
    hint: "Use SM-2 spaced repetition daily to lock down confusable distinctions.",
    action: { tab: "codex" },
  },
];

export const GAMEDESIGN_TOUR_STEPS: TourStep[] = [
  {
    title: "1. Curiosity-First Game Design Overview",
    body: "Six UE5-flavored units spanning Coyote Time & Input Buffers, Hitstop Juice, Flow Channels, GAS Combat Math, Loot Pity & Diegetic Conveyance.",
    hint: "Click Show Me inside any toy for animated Story Bubbles driving controls live.",
    action: { tab: "overview" },
  },
  {
    title: "2. Playable Game Feel & Juice Canvas",
    body: "Control the 60fps Canvas character (or toggle Auto-Bot!) while tuning Coyote Time, Jump Buffer, Fall GravityScale, Hitstop & Camera Trauma live.",
    hint: "Switch 'Dead Prototype' -> 'Celeste-Tight' and strike the sparring dummy!",
    action: { tab: "feel-lab", feelPreset: "celeste" },
  },
  {
    title: "3. Combat GAS Math & Pity Economy Sim",
    body: "Contrast Additive vs Multiplicative buff scaling on TTK, inspect asymptotic armor EHP, and run 500-trial Loot Pity Monte Carlo simulations.",
    hint: "Watch Soft + Hard Pity chop off cruel 100-pull dry streaks cleanly.",
    action: { tab: "economy-lab", economySection: "combat" },
  },
  {
    title: "4. 6-Chapter Codex, Flashcards & Game Director Coach",
    body: "Explore the 6-chapter Codex, reinforce 24 SM-2 cards, and ask the Socratic Game Director Coach why feel levers work.",
    hint: "Use the Atlas Feel & GAS tables whenever tuning new prototypes.",
    action: { tab: "drills" },
  },
];

export const GAMEENG_TOUR_STEPS: TourStep[] = [
  {
    title: "1. UE5 Game Systems Overview",
    body: "Six core engineering pillars: 3D Vectors & Quaternions, Fixed Timesteps, A* & Vision Raycasts, Seeded PCG Procgen, C++/BP Architecture, and Netcode.",
    hint: "Every lab lets you poke math and networking failures live in the browser.",
    action: { tab: "overview" },
  },
  {
    title: "2. Paintable Pathfinding Race & Stealth Cone",
    body: "Draw mud swamps and brick walls to pit BFS vs Dijkstra vs A*, then move the player around pillars against a live dot-product + raycast Stealth Guard!",
    hint: "Watch BFS ignore 4x mud penalties while A* routes cleanly around them.",
    action: { tab: "ai-lab", algo: "astar", focusStealth: true },
  },
  {
    title: "3. Seeded PCG Worlds & Replication Rewind",
    body: "Carve Cellular Caves, BSP Dungeons & Perlin Biomes, then test Client Prediction & Server Hitbox Rewind under 180ms Ping + Packet Loss.",
    hint: "Click 'Fire Shot' at 180ms ping to compare missed naive shots vs Lag-Comp Rewind.",
    action: { tab: "world-net-lab", procgenAlgo: "cellular_caves", netMode: "lag_comp_rewind", pingMs: 180 },
  },
  {
    title: "4. 6-Chapter UE5 Codex, SM-2 & Architect Coach",
    body: "Master dot/cross math, fixed-dt accumulators, and UE5 replication patterns across 24 spaced-repetition cards and the AI Engine Coach.",
    hint: "Check Vector & UE5 Pattern cheatsheets inside the Atlas anytime.",
    action: { tab: "drills" },
  },
];

export const LINALG_TOUR_STEPS: TourStep[] = [
  {
    title: "1. Shared Visual Linear Algebra Foundation",
    body: "Six visual units powering Quantum qubits, LLM embeddings, PCA compression, and 3D Game cameras directly from geometry.",
    hint: "Explore any Codex unit or jump straight onto the draggable basis grid.",
    action: { tab: "overview" },
  },
  {
    title: "2. Drag Basis Arrows & Trigger det = 0 Collapse",
    body: "Pull transformed î and ĵ vectors live, watch mirror reflections flip determinant negative, and toggle real Eigenvector invariant rays.",
    hint: "Try Rotate 45° to watch all real eigenvectors disappear!",
    action: { tab: "matrix-lab" },
  },
  {
    title: "3. Dot Products, Stealth Cones & PCA Compression",
    body: "Switch Dot Projection seamlessly across Geometry, UE5 Stealth FOV & LLM Cosine, then paint point clouds in PCA/SVD Lab.",
    hint: "Click anywhere in PCA/SVD Lab to re-aim PC1 live.",
    action: { tab: "dot-lab" },
  },
  {
    title: "4. 24 Flashcards, Codex & Coach",
    body: "Lock basis span, rank deficiency, trace/det eigenvalue shortcuts, and SVD compression into SM-2 memory.",
    hint: "Check Canonical Warps inside Atlas anytime.",
    action: { tab: "drills" },
  },
];

export const PROBSTATS_TOUR_STEPS: TourStep[] = [
  {
    title: "1. Probability, Statistics & Monte Carlo Overview",
    body: "Build intuition for base rates, skewed distributions, Central Limit bell emergence, and stochastic simulation.",
    hint: "Supports ML, LLMs, Quantum measurement odds, and Game Economy RNG directly.",
    action: { tab: "overview" },
  },
  {
    title: "2. 1,000-Dot Bayes Base-Rate Grid",
    body: "See visually why a 95%-accurate detector on a 1% rare issue still produces ~84% false positive alerts unless prevalence rises.",
    hint: "Slide Prevalence vs False-Positive Rate to watch orange false alarms shrink.",
    action: { tab: "bayes-lab" },
  },
  {
    title: "3. Central Limit Morph & Monte Carlo π Darts",
    body: "Crank Sample Size N = 1 -> 30 to turn bimodal/skewed shapes Gaussian, then toss thousands of π darts and verify coin independence.",
    hint: "Notice post-5-streak coin tosses stay cleanly near 50%!",
    action: { tab: "clt-lab" },
  },
  {
    title: "4. 24 Flashcards, Reference & Coach",
    body: "Drill Bayes odds updating, Geometric tails, `σ/√N` poll scaling, and p99 latency metrics.",
    hint: "Review Bayes Odds & Classic Distributions inside Atlas.",
    action: { tab: "drills" },
  },
];

export const NETWORKING_TOUR_STEPS: TourStep[] = [
  {
    title: "1. Networking & Internet Internals Overview",
    body: "Trace packets from Link-layer MAC hops and IPv4 CIDR binary masks up to TCP congestion, DNS delegation, and HTTP/2–3 streams.",
    hint: "Shared foundation powering Cyber, CISSP, Agent APIs, and Multiplayer Netcode.",
    action: { tab: "overview" },
  },
  {
    title: "2. TCP 3-Way Handshake & AIMD Drop Lab",
    body: "Watch SYN/SYN-ACK/ACK setup complete, inject packet drops, and inspect TCP's multiplicative half-cut sawtooth live.",
    hint: "Adjust RTT to feel how latency slows high-speed pipe recovery.",
    action: { tab: "handshake-lab" },
  },
  {
    title: "3. DNS Hierarchy, HTTP/2 & Binary CIDR Slicer",
    body: "Trace cold Root -> TLD -> Auth lookups vs instant Cache Hits, cure HoL stalls via HTTP/2, and test Longest-Prefix Match routing.",
    hint: "Probe `10.42.8.150` in CIDR Lab to watch `/25` beat `/16` and `/0`!",
    action: { tab: "subnet-lab" },
  },
  {
    title: "4. 24 Flashcards, Layer Tables & Systems Coach",
    body: "Reinforce MAC vs IP scopes, `/26` usable hosts, DNS TTL migrations, and HTTP/3 QUIC gains.",
    hint: "Browse Service Ports & 4-Layer stack reference inside Atlas.",
    action: { tab: "drills" },
  },
];

export const PHYSICS_TOUR_STEPS: TourStep[] = [
  {
    title: "1. Classical Physics & Thermodynamics Blueprint",
    body: "Six visual units rebuilding kinematics, Newton force pairs, conservation & impulse, waves/harmonics, Fourier heat & Carnot limits, and EM induction.",
    hint: "Acts as the bridge straight into Quantum Mechanics, Kitchen Chemistry, and Game Engineering.",
    action: { tab: "overview" },
  },
  {
    title: "2. Launch Projectiles Across Earth, Moon & Drag",
    body: "See horizontal vx glide steady while vertical vy crosses zero at peak height, then toggle Moon gravity and quadratic air drag.",
    hint: "Try lining up 45° @ 30 m/s cleanly onto the target pad.",
    action: { tab: "projectile-lab" },
  },
  {
    title: "3. Cancel Waves 180° & Race Heat Diffusion Bars",
    body: "Test destructive noise cancellation and standing string harmonics in Waves Lab, then race Copper vs Cast Iron vs Wood in Thermo Heat Lab.",
    hint: "Watch Fourier k = 401 vs 16 separate metallic conductors cleanly!",
    action: { tab: "thermo-lab" },
  },
  {
    title: "4. 24 Flashcards, Physics Codex & AI Coach",
    body: "Drill kinetic squared braking (`4×`), Carnot Kelvin efficiency, and Faraday changing-flux laws across SM-2 flashcards.",
    hint: "Browse Mechanics, Thermo & Waves/EM equations inside Atlas anytime.",
    action: { tab: "drills" },
  },
];

export const ALGEBRA_TOUR_STEPS: TourStep<import("../types").AlgebraLabAction>[] = [
  {
    title: "1. Tier 0 Gateway Into Chemistry, Physics & ML",
    body: "Explore how percentage multipliers, line intersections, powers/logarithms, and vertex parabolas form the shared math backbone across CogWorks.",
    hint: "Jump into Lines & Systems anytime or follow guided labs.",
    action: { tab: "overview" },
  },
  {
    title: "2. Intersect Lines, Trigger 90° Slopes & Parallel Locks",
    body: "Drag slopes m₁, m₂ and watch perpendicular intersections or zero-solution parallel locks link directly into Matrices.",
    hint: "Try 90° Pair and Parallel Lock presets right inside the canvas.",
    action: { tab: "balance-lab" },
  },
  {
    title: "3. Flip Log Scales & Inspect Vertex Parabolas",
    body: "Fold negative exponents cleanly into fractions (`b⁻ⁿ = 1/bⁿ`), toggle Log10 axis view, and sweep discriminant roots from 2 -> 1 -> 0.",
    hint: "Every Play Lab bridges straight to its next upper CogWorks factory.",
    action: { tab: "exp-log-lab" },
  },
  {
    title: "4. 24 Flashcards, Algebra Codex & AI Coach",
    body: "Drill percent reversal traps (`+25%` vs `−20%`), zero/negative exponent laws, and quadratic discriminants via SM-2 flashcards.",
    hint: "Filter glossary terms inside Atlas & Coach anytime.",
    action: { tab: "drills" },
  },
];

export const CALCULUS_TOUR_STEPS: TourStep<import("../types").CalculusLabAction>[] = [
  {
    title: "1. Rebuilding Derivatives, Integrals & Gradients Visually",
    body: "Replace dusty memorized formulas with animated secant zooms, Riemann rectangle sums, and 2D contour gradient vectors.",
    hint: "Every Calculus unit powers Physics motion and Machine Learning.",
    action: { tab: "overview" },
  },
  {
    title: "2. Shrink Δx Secants Onto Instantaneous Tangents",
    body: "Watch average slope Δy/Δx glide smoothly into tangent slope f'(x) as Step Width Δx narrows toward zero.",
    hint: "Watch tangent sign switch cleanly from climbing (+) to flat zero apex to descending (−).",
    action: { tab: "slope-lab" },
  },
  {
    title: "3. Stack Riemann Rectangles & Walk 2D Gradient Hills",
    body: "Increase slice count N until jagged staircase error collapses, then follow `-∇f` steepest descent inside 2D contour valleys.",
    hint: "Bridge portals jump straight into Physics Kinematics or ML Descent.",
    action: { tab: "gradient-lab" },
  },
  {
    title: "4. 24 Flashcards, Calculus Codex & AI Coach",
    body: "Practice chain rule amplification, product rule geometry, and Fundamental Theorem area cancellation with SM-2 cards.",
    hint: "Ask Socratic AI Tutor to explain any slope or partial gradient intuitively.",
    action: { tab: "drills" },
  },
];

export const SYSTEMS_TOUR_STEPS: TourStep<import("../types").SystemsLabAction>[] = [
  {
    title: "1. What Happens Under the Hood in C++, UE5 & Cyber",
    body: "Peek below high-level scripts to see Stack unwinding, Heap RAII pointers, 64-byte L1 cache lines, and 16.6ms game frame budgets.",
    hint: "Systems intuition connects Game Engine Blueprints, C++ & Security exploits.",
    action: { tab: "overview" },
  },
  {
    title: "2. Watch Scope Returns Free Stack — Or Leak Raw Heap",
    body: "Allocate variables onto Stack vs Heap, return from scope, and toggle RAII unique_ptr to stop memory leaks without GC pauses.",
    hint: "Notice Use-After-Free risk appears the moment dangling pointers stay behind.",
    action: { tab: "memory-lab" },
  },
  {
    title: "3. Race L1 Cache Sweeps & Spot 16.6ms GC Frame Hitches",
    body: "Benchmark contiguous AoS/SoA memory loops against linked-list pointer chasing, then simulate Stop-the-World GC hitches on 60Hz games.",
    hint: "Jump directly to Game Engineering or Cybersecurity via Bridge Portals.",
    action: { tab: "gc-lab" },
  },
  {
    title: "4. 24 Flashcards, Systems Codex & AI Coach",
    body: "Master Stack vs Heap lifetimes, cache spatial locality, AoS->SoA hot loops, and atomic locks across 24 spaced-repetition cards.",
    hint: "Inspect C++ vs GC reference tables inside Atlas & Coach.",
    action: { tab: "drills" },
  },
];

export const CELLBIO_TOUR_STEPS: TourStep<import("../types").CellBioLabAction>[] = [
  {
    title: "1. Living Compartments, Energy & Inherited Code",
    body: "Bridge General Chemistry straight into Biochemistry through eukaryotic cells, lipid membranes, ATP proton turbines, DNA, and Punnett squares.",
    hint: "Click any unit's Sandbox button to jump directly into its simulator.",
    action: { tab: "overview" },
  },
  {
    title: "2. Test Hypotonic Swell vs 0.9% Isotonic IV Saline",
    body: "Slide external solute concentration from pure distilled water (`0.0 M`) to brine (`1.2 M`) and watch net water collisions respond live.",
    hint: "Water always chases higher dissolved solute concentration.",
    action: { tab: "membrane-lab" },
  },
  {
    title: "3. Spin the H⁺ ATP Turbine & Simulate +100 Punnett Births",
    body: "Compare `~32 ATP` Aerobic O₂ against `2 ATP` fermentation, then cross `Aa × Aa` alleles to verify `25% : 50% : 25%` ratios.",
    hint: "Bridge portals connect straight into Biochemistry Enzymes & Probability.",
    action: { tab: "punnett-lab" },
  },
  {
    title: "4. 24 Flashcards, Cell Bio Codex & AI Coach",
    body: "Drill Chargaff DNA symmetries (`%A=%T, %G=%C`), semi-conservative copying, and Mendelian independence with SM-2 cards.",
    hint: "Review side-by-side Organelle & Genetics specs inside Atlas.",
    action: { tab: "drills" },
  },
];

export const ALGORITHMS_TOUR_STEPS: TourStep<import("../types").AlgorithmsLabAction>[] = [
  { title: "1. Pattern Intuition Over Memorized Proofs", body: "Connect Big-O curve exponents, O(1) Hash lookups, Binary halving, Graphs & Dynamic Programming.", hint: "Start in Big-O Race or pick any unit card.", action: { tab: "overview" } },
  { title: "2. Race Big-O Growth Curves & Flip Log10 View", body: "Watch exponential O(2ⁿ) explode past O(N log N) and compare Binary halving against linear scans.", hint: "Every Play Lab connects straight into Systems or Game Eng.", action: { tab: "bigo-lab" } },
  { title: "3. Collapse Exponential Call Trees With DP Memo", body: "Toggle Memoization Cache ON inside Fibonacci's call tree to see overlapping states turn instant.", hint: "Check Time-Space tradeoffs in Atlas anytime.", action: { tab: "dp-tree-lab" } },
  { title: "4. 24 SM-2 Flashcards & Pattern Codex", body: "Reinforce binary midpoint bounds, DAG cycle guards & DP recurrence transitions.", hint: "Drill cleanly in Proving Grounds anytime.", action: { tab: "drills" } },
];

export const ECONOMICS_TOUR_STEPS: TourStep<import("../types").EconomicsLabAction>[] = [
  { title: "1. Incentives, Markets & Strategic Patterns", body: "See opportunity costs, market clearing signals, Goodhart traps, Nash equilibria & inflation-adjusted compounding.", hint: "Jump straight into Market or Game Theory Play Labs.", action: { tab: "overview" } },
  { title: "2. Shift Supply & Demand Into Price Ceilings", body: "Inject frost shocks and turn on Price Caps below clearing equilibrium to measure exact shortages.", hint: "Compare line clearing directly with Algebra Systems.", action: { tab: "market-lab" } },
  { title: "3. Battle Tit-for-Tat Across Repeated Rounds", body: "See why 1-shot betrayal flips straight into cooperative winning once games repeat across 20+ rounds.", hint: "Explore Nominal vs Real Yield in Real Compounding.", action: { tab: "gametheory-lab" } },
  { title: "4. 24 SM-2 Cards & Economics Coach", body: "Test Rule of 72 math, sunk-cost discipline & Nash vs Pareto tradeoffs.", hint: "Browse Strategy rules inside Atlas.", action: { tab: "drills" } },
];

export const RHETORIC_TOUR_STEPS: TourStep<import("../types").RhetoricLabAction>[] = [
  { title: "1. Compelling Arguments & Clarity Craft", body: "Learn contestable theses, explicit warrants, Steelmanning, Zinsser trimming & human voice feeding Inkwell Studio.", hint: "Assemble live arguments inside Argument Builder.", action: { tab: "overview" } },
  { title: "2. Build 100/100 Steelman Argument Blueprints", body: "Toggle Claim, Proofs, Warrant & Steelman Rebuttal to see why evidence requires explicit bridge warrants.", hint: "Follow Inkwell Bridge Portals once drafts are ready!", action: { tab: "argument-lab" } },
  { title: "3. Cut Bloat >65% & Plot Sentence Burstiness", body: "Run Zinsser revision passes cleanly and contrast monotonous AI cadence against lively varied sentence waveforms.", hint: "Listen to sentence rhythm before submitting essays.", action: { tab: "rhythm-lab" } },
  { title: "4. 24 SM-2 Flashcards & Writing Coach", body: "Drill de-nominalization fixes, End-Focus emphasis & Reverse Outlining.", hint: "Pair directly with Inkwell Studio rubrics!", action: { tab: "drills" } },
];

export const COGPSYCH_TOUR_STEPS: TourStep<import("../types").CogPsychLabAction>[] = [
  { title: "1. Understand How Your Brain Learns & Decides", body: "Explore Cowan's ~4-chunk limit, why CogWorks relies on SM-2 spacing, attention residue & Prospect biases.", hint: "Explore Forgetting Curves or Working Memory labs first.", action: { tab: "overview" } },
  { title: "2. Compare 1-Night Cramming vs SM-2 Spacing", body: "Plot 30-day retention curves showing expanding active retrieval beating marathon cramming 5×.", hint: "See why CogWorks quizzes feel mildly challenging on purpose!", action: { tab: "forgetting-lab" } },
  { title: "3. Pack 4 Chunks & Trigger Prospect Bias Flips", body: "Test semantic chunking alongside context-switch residue, then flip Gain vs Loss frames inside Bias Arena.", hint: "Bridge straight into ProbStats Bayes Grid to cure Availability bias.", action: { tab: "bias-lab" } },
  { title: "4. 24 SM-2 Flashcards & Decision Science Coach", body: "Master System 1/2 guards, 20-second habit friction & sleep consolidation.", hint: "Review Debiasing Checklists in Atlas.", action: { tab: "drills" } },
];

export const LOGIC_TOUR_STEPS: TourStep<import("../types").LogicLabAction>[] = [
  { title: "1. Structure, Causality & Critical Calibration", body: "Spot Converse fallacies, invert pooled numbers in Simpson's Paradox & untangle Causal DAG colliders.", hint: "Jump directly into Simpson Paradox or Causal DAGs.", action: { tab: "overview" } },
  { title: "2. Verify Contrapositives & De Morgan Symmetry", body: "See why P->Q matches ~Q->~P identically across all 4 Boolean cases while Converse Q->P breaks!", hint: "Useful across code conditionals, proofs & everyday debate.", action: { tab: "truth-lab" } },
  { title: "3. Trigger Simpson's Paradox & Collider DAG Bias", body: "Slide hospital severity weights cleanly and observe why controlling Colliders creates fake bias.", hint: "Check Judea Pearl's Fork/Chain/Collider motifs.", action: { tab: "causal-lab" } },
  { title: "4. 24 SM-2 Flashcards & Critical Reasoning Coach", body: "Practice Popper falsifiability, Fermi sanity checks & Pre-Mortem risk hygiene.", hint: "Complete all 12 diagnostics inside Proving Grounds.", action: { tab: "drills" } },
];

export const MUSIC_TOUR_STEPS: TourStep<import("../types").MusicLabAction>[] = [
  { title: "1. Harmonics, Ratios & World Rhythms", body: "Explore why instruments sound distinct at the same pitch, why 12-TET detunes thirds, and how Euclid powers rhythms.", hint: "Start in Harmonic Synth or Euclidean Wheel.", action: { tab: "overview" } },
  { title: "2. Sculpt 8 Overtones Live", body: "Flip between pure Sine, Clarinet odd harmonics, and Sawtooth recipes while watching Spectral Centroid climb.", hint: "Hit Hear Composite Sound to audition your wave.", action: { tab: "wave-lab", wavePreset: "saw" } },
  { title: "3. Catch 12-TET Beats vs Pure 5:4", body: "Compare Just 5:4 vs Equal Tempered Major 3rd (+13.7 cents error) and trigger V7 tritone tension.", hint: "Notice how beat frequency disappears at pure ratios.", action: { tab: "chord-lab", semitones: 4 } },
  { title: "4. Spin Dual-Ring Euclidean Polyrhythms", body: "Watch Tresillo E(3,8) and 3:4 Hemiola rings realign at LCM steps.", hint: "Practice 24 SM-2 cards in Proving Grounds.", action: { tab: "rhythm-lab", rhythmPreset: "tresillo" } },
];

export const ASTRO_TOUR_STEPS: TourStep<import("../types").AstroLabAction>[] = [
  { title: "1. Orbits, Stars & Spacetime", body: "Travel from Keplerian slingshots and Stellar H-R lifecycles to cosmic redshift and event horizons.", hint: "Jump directly into Kepler Orbits.", action: { tab: "overview" } },
  { title: "2. Stretch Eccentric Comets", body: "Raise eccentricity e to watch perihelion speed spike while equal-area sweeps hold steady.", hint: "Double star mass to see Period shrink!", action: { tab: "orbit-lab", orbitPreset: { mass_solar: 1.0, semi_major_au: 1.5, eccentricity: 0.7 } } },
  { title: "3. Forge Light vs Massive Stars", body: "Slide mass from 0.3 M☉ to 15 M☉ and watch lifetime drop from >200 Gyr down to ~11 Myr!", hint: "Inspect Wien peak color shift simultaneously.", action: { tab: "star-lab", massSolar: 12 } },
  { title: "4. Stretch Redshift & Approach Horizons", body: "Slide galaxy distance to shift H-alpha into IR and bring probes near 1.08 Rs.", hint: "Verify insights in Proving Grounds.", action: { tab: "cosmos-lab" } },
];

export const GEOPOLITICS_TOUR_STEPS: TourStep<import("../types").GeopoliticsLabAction>[] = [
  { title: "1. Geography, Fiscal Cliffs & Deterrence", body: "See history through systems: narrow maritime straits, imperial logistics curves, and crisis stability.", hint: "Open Maritime Chokepoints Lab first.", action: { tab: "overview" } },
  { title: "2. Close Suez & Malacca Live", body: "Click strait nodes to inspect +14d Cape reroutes and supply-chain resilience drops.", hint: "Add tariff friction to stack shocks.", action: { tab: "trade-lab", blockedPoints: ["suez"] } },
  { title: "3. Cross the Overstretch Threshold", body: "Expand territorial reach past optimal radius until superlinear frontier costs flip surplus negative.", hint: "Test 1914 vs 1962 presets next!", action: { tab: "empire-lab" } },
  { title: "4. Defuse Thucydides Escalation Spirals", body: "Raise signaling clarity and backchannel hotlines while growth gaps stay high.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "deterrence-lab" } },
];

export const RELIGION_TOUR_STEPS: TourStep<import("../types").ReligionLabAction>[] = [
  { title: "1. Systems, Philology & Dialectics", body: "Explore 16 religious & secular worldviews (from Abrahamic, Dharmic & LDS Restorationism to Stoicism & Effective Altruism).", hint: "Begin with the Lineage & Schism Timeline.", action: { tab: "overview" } },
  { title: "2. Scrub 4,000 Years of Splits & Syncretism", body: "See why 70 CE Temple loss, 632 CE succession, and 1517 print drove major religious branching.", hint: "Switch to Dilemma Arena next.", action: { tab: "lineage-lab", eraYear: 1700, focusTrunk: "all" } },
  { title: "3. Pit Dialectical Thinkers Head-to-Head", body: "Overlay 3 traditions on a 6-axis topology radar and compare Aquinas vs Nāgārjuna or Pikuach Nefesh vs Darura.", hint: "Ask the AI Tutor to moderate any debate live.", action: { tab: "framework-lab", dilemmaId: "first_cause", traditions: ["christianity", "buddhism", "stoicism"] } },
  { title: "4. Tune Kuramoto Ritual & 0.1 Hz Mind-Tech", body: "Simulate costly-signaling free-rider defense and watch 6 bpm breathing quiet Default Mode chatter.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "mindtech-lab" } },
];

export const PHILOSOPHY_TOUR_STEPS: TourStep<import("../types").PhilosophyLabAction>[] = [
  { title: "1. East & West Philosophical Synthesis", body: "Explore 7 units pairing Analytic, Continental, Indian (Nyāya, Madhyamaka), Chinese (Confucian, Daoist, Mohist), Falsafa & Ubuntu traditions.", hint: "Start in the Intuition & Reflective Equilibrium Engine.", action: { tab: "overview" } },
  { title: "2. Expose Contradictions in Your Own Intuitions", body: "Compare Trolley, Transplant, Experience Machine, Mary's Room & Chinese Room to see which global schools match you—and where splits appear.", hint: "Next, shock a Quinean Belief Web.", action: { tab: "intuition-lab", preset: "mixed" } },
  { title: "3. Shock Belief Webs & Simulate Kuhn Crises", body: "Target nodes in the Münchhausen Trilemma SVG or track Popper vs. Kuhn vs. Bayes over 20 scientific epochs.", hint: "Switch to Veil of Ignorance & AI Mind Matrix next.", action: { tab: "epistemology-lab", epiMode: "trilemma_web", architecture: "coherentism", shockNodeId: "sense_data" } },
  { title: "4. Rawls' Veil, Mind/AI Matrix & Credence Sliders", body: "Tune inequality behind the Veil, evaluate AI agency vs qualia, and record your credences on 8 PhilPapers Open Problems.", hint: "Challenge 18 Thinkers directly in Atlas & Coach.", action: { tab: "contract-mind-lab", cmMode: "veil" } },
];

export const EM_TOUR_STEPS: TourStep<import("../types").EmLabAction>[] = [
  { title: "1. Fields, Circuits & Optical Waves", body: "Trace Coulomb vector fields, RC/RLC circuit phase resonance, Faraday AC coils & fiber-optic light.", hint: "Start in the 2D Electric Field Sandbox.", action: { tab: "overview" } },
  { title: "2. Map Dipoles & Gauss Flux", body: "Toggle +/− dipoles vs +/+ repulsion nulls and inspect closed Gaussian surface flux.", hint: "Next, time RC charging & spin Faraday generators.", action: { tab: "field-lab", preset: "dipole" } },
  { title: "3. Spin AC Coils & Hit RLC f₀", body: "Watch AC voltage lead magnetic flux by 90° and tune driving frequency onto RLC resonance.", hint: "Jump to the Optics Bench next.", action: { tab: "circuit-lab", circuitMode: "faraday" } },
  { title: "4. Trap Fiber Lasers & Cancel Glare", body: "Cross the Snell critical angle for Total Internal Reflection and tune nanometer anti-glare thin films.", hint: "Lock concepts in Proving Grounds.", action: { tab: "optics-lab", opticsMode: "snell" } },
];

export const RELATIVITY_TOUR_STEPS: TourStep<import("../types").RelativityLabAction>[] = [
  { title: "1. Light Cones, Gravity & Fundamental Fields", body: "Bridge Einstein's Minkowski spacetime and GPS satellite relativity directly into nuclear binding and particle physics.", hint: "Start by pushing β toward 0.98c.", action: { tab: "overview" } },
  { title: "2. Break Twin Paradox Symmetry", body: "See how boosted x' planes of simultaneity tilt toward 45° and jump across Earth years at turnaround.", hint: "Check real satellite clocks next.", action: { tab: "spacetime-lab", beta: 0.85 } },
  { title: "3. Calibrate +38.7 μs/d GPS Drift", body: "Compare ISS 400 km vs GPS 20,200 km to see SR slowdown battle GR height speedup.", hint: "Climb the Iron-56 curve next.", action: { tab: "gravity-lab", altitudeKm: 20200 } },
  { title: "4. Fe-56 Binding & 17 Standard Model Fields", body: "Contrast D-T fusion against U-235 fission and inspect quarks, leptons & gauge bosons.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "particles-lab", reactionId: "dt_fusion" } },
];

export const MCAT_TOUR_STEPS: TourStep<{ tab: "exam" | "cars" | "labs" | "codex" | "recall" }>[] = [
  { title: "1. AAMC 472–528 Mission Readiness", body: "Simulate 4-section mixes across CPBS, CARS, BBLS & PSBB with test-day strikethrough elimination and one-click Lore review jumps.", hint: "Start a 12-question 4-Section Mix or drill a target section.", action: { tab: "exam" } },
  { title: "2. Master CARS Passage Highlighting", body: "Click any paragraph to highlight claims and diagnose Comprehension, Within-Text, and Beyond-Text trap archetypes.", hint: "Highlight contrast pivots ('yet', 'however') first.", action: { tab: "cars" } },
  { title: "3. Peptide pI, Buffers & Lineweaver-Burk", body: "Compute peptide net charge & electrophoresis migration, inspect competitive/uncompetitive Lineweaver-Burk intercepts, and test Poiseuille r⁴.", hint: "Compare all 20 amino acids in the live reference grid.", action: { tab: "labs" } },
  { title: "4. 4-Section Codex & 32 SM-2 Flashcards", body: "Read condensed MCAT blueprints and drill spaced-repetition cards + Socratic MCAT Coach diagnostics.", hint: "Review weak Lore foundations straight from the Exam Radar.", action: { tab: "recall" } },
];

export const PHYSIOLOGY_TOUR_STEPS: TourStep<import("../types").PhysiologyLabAction>[] = [
  { title: "1. Whole-Body Fluid & Feedback Engineering", body: "Connect cellular transport up into LV Pressure-Volume loops, Poiseuille r⁴ vascular control, Bohr O₂ unloading, nephron gradients & immune recall.", hint: "Open Cardio & PV Loops Lab next.", action: { tab: "overview" } },
  { title: "2. Pump LV PV Loops & Test Poiseuille 1/r⁴", body: "Toggle Exercise vs Vasoconstriction r = 0.5x to watch resistance jump 16x and Frank-Starling preload shift Stroke Volume.", hint: "Compare systolic vs diastolic changes live.", action: { tab: "cardio-lab", arterioleRadiusFactor: 0.5 } },
  { title: "3. Trigger Working-Muscle Bohr Right Shift & ABG", body: "Drop muscle pH to 7.15 for O₂ release, compare Fetal HbF, and test Winter's metabolic acidosis formula.", hint: "Check Endocrine & Immunity next.", action: { tab: "resp-renal-lab", ph: 7.15, paco2Mmhg: 60 } },
  { title: "4. Contrast T1D/T2D & Secondary IgG Memory", body: "Simulate insulin resistance vs beta-cell failure, then compare 7-day naive lag against 48-hour secondary IgG recall.", hint: "Drill 24 MCAT-ready cards in Proving Grounds.", action: { tab: "endo-immune-lab", endoMode: "immune", exposureType: "secondary" } },
];

export const NEURO_TOUR_STEPS: TourStep<import("../types").NeuroLabAction>[] = [
  { title: "1. From 5nm Ion Batteries to Mind & Lesions", body: "Simulate 4-ODE Hodgkin-Huxley spikes, NMDA Mg²⁺ synaptic plasticity, retinal edge amplification, Patient H.M. amnesia & Sleep EEG waves.", hint: "Start in Hodgkin-Huxley Neuron Lab.", action: { tab: "overview" } },
  { title: "2. Fire Spikes, Block With TTX & Test Hyperkalemia", body: "Watch fast Nav m-gates and h-inactivation drive spikes—then push blood K⁺ to 14 mM to trigger depolarization block.", hint: "Toggle Myelin OFF/ON to compare cable speeds.", action: { tab: "neuron-lab", stimUa: 15, kOutMm: 4.0 } },
  { title: "3. Eject NMDA Mg²⁺ for LTP or Clamp With Benzos", body: "Tighten EPSP intervals below membrane τ with postsynaptic pairing ON to unlock Ca²⁺ LTP weight gain.", hint: "Inspect Sensory & Clinical Circuits next.", action: { tab: "synapse-lab", epspCount: 4, isiMs: 6, pairedPostDepol: true } },
  { title: "4. Retinal Lateral Inhibition & Lesion Syndromes", body: "Cancel uniform floodlighting via center-surround subtraction, toggle Patient H.M.'s hippocampal lesion, and inspect N3/REM EEGs.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "circuits-lab", circuitId: "hippocampus_memory", lesionNode: "lesion" } },
];

export const DIFFEQ_TOUR_STEPS: TourStep<import("../types").DiffEqLabAction>[] = [
  { title: "1. Geometry of Time-Evolving Reality", body: "Move beyond static formulas: inspect 2D vector fields, SIR epidemic flattening, Lotka-Volterra cycles, and Lorenz butterfly chaos.", hint: "Open Phase Portraits Lab first.", action: { tab: "overview" } },
  { title: "2. Trace-Determinant Parabola Sweep", body: "Toggle Underdamped Spiral -> Critical Damping -> Saddle Point to see eigenvalues steer phase flow.", hint: "Test SIR vs Lotka-Volterra next.", action: { tab: "phase-lab", preset: "underdamped" } },
  { title: "3. Cross 1 − 1/R₀ Herd Immunity", body: "Slide initial vaccination past 66.7% for R₀ = 3.0 to knock R_eff < 1 immediately, then inspect predator-prey lag.", hint: "Enter Deterministic Chaos next.", action: { tab: "coupled-lab", coupledMode: "sir", beta: 0.45, gamma: 0.15, vaccinationPct: 70 } },
  { title: "4. Feigenbaum Period-Doubling & Lorenz 3D", body: "Push growth r to 3.85 so twin curves separate wildly, then explore 3D Lorenz wings.", hint: "Drill 24 SM-2 cards in Proving Grounds.", action: { tab: "chaos-lab", chaosMode: "logistic", r: 3.85 } },
];

export const INFOTHEORY_TOUR_STEPS: TourStep<import("../types").InfoTheoryLabAction>[] = [
  { title: "1. Surprise, Loss & Noisy Wires", body: "Connect lossless Huffman compression, Transformer Cross-Entropy / Perplexity, Hamming (7,4) self-healing ECC & Birthday bounds.", hint: "Open Entropy & Huffman Lab first.", action: { tab: "overview" } },
  { title: "2. Build Optimal Prefix Trees Against H(X)", body: "Compress skewed streams below 2 bits/sym with zero separator commas and check uniform max entropy.", hint: "Explore KL Divergence & Perplexity next.", action: { tab: "entropy-lab", sampleText: "AAAAAAAAAABBBBCCDE" } },
  { title: "3. Compare Forward vs Reverse KL & Perplexity", body: "See zero-probability blindspots blow up H(P,Q) = H(P) + D_KL(P||Q) and watch Perplexity 2^H soar.", hint: "Corrupt a wire inside Channel & Hamming next.", action: { tab: "kl-lab", pWeights: [0.75, 0.15, 0.08, 0.02], qWeights: [0.04, 0.46, 0.3, 0.2] } },
  { title: "4. Self-Repair Bits With Hamming (7,4) Syndrome", body: "Click any of the 7 wire bits to inject noise and watch binary parity syndrome point straight to the damaged wire.", hint: "Drill 24 SM-2 cards in Proving Grounds.", action: { tab: "channel-lab", dataBits: "1011", flipPos: 5, bscP: 0.05 } },
];

export const COMPORG_TOUR_STEPS: TourStep<import("../types").ComporgLabAction>[] = [
  { title: "1. Silicon to Pipelined RISC CPUs", body: "Trace computation bottom-up: complementary CMOS FETs, universal NAND logic, two's complement ALUs, and 5-stage instruction pipelines.", hint: "Open CMOS & NAND Gates Lab first.", action: { tab: "overview" } },
  { title: "2. Probe CMOS Power V² & 4-NAND XOR", body: "Toggle input switches A/B, verify parallel PMOS vs series NMOS paths, and test why voltage Vdd scales dynamic power quadratically.", hint: "Switch to the 4-Bit Ripple ALU next.", action: { tab: "gates-lab", gate: "NAND_XOR", a: 1, b: 0, vdd: 1.4 } },
  { title: "3. Catch 4-Bit Signed Overflow (V = c3 ⊕ c4)", body: "Add 7 + 1 inside signed 4-bit mode to watch Flag V=1 light up while Flag C=0 distinguishes signed from unsigned arithmetic.", hint: "Enter the 5-Stage Pipeline simulator next.", action: { tab: "alu-lab", a: 7, b: 1, op: "ADD", signedMode: true } },
  { title: "4. Eliminate RAW Stalls via Bypass Forwarding", body: "Turn EX→EX forwarding OFF then ON across dependent ALU instructions, and inspect why LW still requires 1 Load-Use bubble.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "pipeline-lab", programId: "raw_alu", forwarding: true, branchPredictor: "dynamic" } },
];

export const EARTHLIFE_TOUR_STEPS: TourStep<import("../types").EarthlifeLabAction>[] = [
  { title: "1. Living World & Planetary Dynamics", body: "Unify population genetics, evolutionary game theory, trophic food webs, and Stefan–Boltzmann radiative climate equilibrium.", hint: "Start in PopGen & Wright–Fisher Drift.", action: { tab: "overview" } },
  { title: "2. Balance Sickle-Cell Selection vs Island Drift", body: "Run balancing heterozygote advantage at N=3000, then shrink N to 20 so 2Ns < 1 lets stochastic sampling drift swamp selection.", hint: "Open ESS & Trophic Web next.", action: { tab: "popgen-lab", p0: 0.15, wAa: 0.85, wAb: 1.0, wBb: 0.65, popSizeN: 3000 } },
  { title: "3. Solve Hawk–Dove V/C & Yellowstone Wolves", body: "Track replicators converging on p*_Hawk = V/C, then remove apex wolves to witness herbivores collapsing riparian willows.", hint: "Probe Planetary Climate Balance next.", action: { tab: "ecology-lab", mode: "trophic_cascade", apexRemoved: true } },
  { title: "4. Measure Bare-Rock Earth, 2× CO₂ & Snowball Ice", body: "Compute −18.3°C Stefan–Boltzmann radiation balance, +3.71 W/m² CO₂ doubling forcing, and α = 0.62 Snowball Earth freeze.", hint: "Drill 24 SM-2 cards in Proving Grounds.", action: { tab: "climate-lab", preset: "doubled_co2", sensitivity: 3.0 } },
];

export const LAWHIST_TOUR_STEPS: TourStep<import("../types").LawhistLabAction>[] = [
  { title: "1. Rules, Parliaments & Institutional Wealth", body: "Bridge history, constitutional design, Arrow's Impossibility voting paradoxes & Coase transaction economics cleanly.", hint: "Start with Voting & Arrow's Paradox.", action: { tab: "overview" } },
  { title: "2. Expose Plurality Spoilers & Condorcet Cycles", body: "Evaluate identical ranked ballots simultaneously under Plurality, IRV, Borda & Condorcet pairwise matchups.", hint: "Test Constitutional Veto Checks next.", action: { tab: "voting-lab", preset: "condorcet_cycle" } },
  { title: "3. Defend Rights via Judicial Review", body: "Toggle Bicameral Senate and Independent Judiciary vetoes against rights-curtailment bills, then compare Autocracy.", hint: "Inspect Coase & 100-Yr Institutions next.", action: { tab: "checks-lab", systemType: "presidential", billType: "rights_curtailment", bicameral: true, judiciary: true } },
  { title: "4. Coase Invariance & 100-Yr Inclusive Growth", body: "Contrast $0 vs $65 legal friction on pollution bargaining, then chart 100-year GDP divergence under inclusive vs extractive rules.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "institutions-lab", mode: "coase", txCost: 65, entitlement: "polluter_right" } },
];

export const LINGART_TOUR_STEPS: TourStep<import("../types").LingartLabAction>[] = [
  { title: "1. Spoken Acoustics, Parse Trees & Architecture", body: "Connect speech vowel formants (F1/F2) and Grimm's sound shifts straight into generative syntax trees & Gothic stone compression.", hint: "Start inside IPA Phonetics & Grimm's Lab.", action: { tab: "overview" } },
  { title: "2. Plot Vowels Across F1/F2 Acoustic Space", body: "Sweep jaw openness F1 and tongue frontness F2 between /i/ and /ɑ/, then inspect double Grimm shifts in *pṓds → foot.", hint: "Rewire Syntax Trees next.", action: { tab: "phonetics-lab", f1Hz: 760, f2Hz: 1100, cognateId: "ped" } },
  { title: "3. Split Constituency Ambiguity Trees", body: "Switch 'I saw the astronomer with the telescope' between VP-instrument and NP-modifier trees, plus Chomsky's Colorless Green Ideas.", hint: "Test Arch Statics & Perspective next.", action: { tab: "syntax-lab", sentenceId: "telescope", interpretation: "B" } },
  { title: "4. Snap Lintels vs Raise Pointed Gothic Thrust", body: "Compare tensile cracks on flat 16m beams against steep compression arches, then open 1-point Linear Perspective & Color Harmonies.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "visual-lab", mode: "arch", structureType: "pointed_gothic", spanM: 16, riseM: 11 } },
];

export const QUANTFIN_TOUR_STEPS: TourStep<import("../types").QuantfinLabAction>[] = [
  { title: "1. Cash Truth, Convexity & Frontier Math", body: "Link Income Statements, Balance Sheets & DCF cash bridges straight to Black–Scholes option Greeks and Markowitz portfolios.", hint: "Start in the 3-Statement DCF Waterfall.", action: { tab: "overview" } },
  { title: "2. Shock Growth & WACC Rate Duration", body: "Raise WACC from 9.5% to 12% to watch distant Terminal Value cash flows compress Implied Share Price cleanly.", hint: "Inspect Option Volatility Vega next.", action: { tab: "dcf-lab", growthPct: 22, waccPct: 12.0 } },
  { title: "3. Measure Option Vega & Daily Theta Decay", body: "Spike volatility σ to 50% at Spot = Strike ($100) to verify both Calls and Puts climb from asymmetric payoff floors.", hint: "Solve the Markowitz Efficient Frontier next.", action: { tab: "options-lab", spot: 100, strike: 100, volPct: 50 } },
  { title: "4. Bend Portfolio Risk via Correlation ρ", body: "Drag correlation ρ down to −0.50 to see portfolio variance drop well below weighted asset risk and lock the Max-Sharpe tangency.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "portfolio-lab", corr: -0.5, weightA: 0.45 } },
];

export const MATFLUID_TOUR_STEPS: TourStep<import("../types").MatfluidLabAction>[] = [
  { title: "1. Atomic Lattices, Airfoils & Jet Engines", body: "Connect crystal dislocation slip and fracture toughness straight into airfoil boundary-layer stall and Carnot/Brayton engines.", hint: "Start in the Stress–Strain Tensile Lab.", action: { tab: "overview" } },
  { title: "2. Trigger Brittle Snap vs Ductile Steel Yield", body: "Test Borosilicate Glass at 0.25% strain for instant brittle fracture, then compare ductile Steel 1045 plastic work hardening.", hint: "Stall an Airfoil past 14.5° next.", action: { tab: "stress-lab", material: "borosilicate_glass", strainPct: 0.25 } },
  { title: "3. Cross Critical Stall Angle α = 14.5°", body: "Raise Angle of Attack to 18° to separate boundary flow and toggle Air vs Water Reynolds regimes.", hint: "Push Brayton Jet Efficiency next.", action: { tab: "aero-lab", airspeed: 55, aoa: 18, fluid: "air" } },
  { title: "4. Push Compression Ratio & T_hot Toward Carnot", body: "Compare Carnot ceilings against Otto, Brayton & Rankine P-V work loops.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "engine-lab", cycle: "brayton", tHot: 1700, compRatio: 24 } },
];

export const DISTSYS_TOUR_STEPS: TourStep<import("../types").DistsysLabAction>[] = [
  { title: "1. Quorums, Consistent Rings & Tail Budgets", body: "Inject real cluster splits, test virtual-node cache rebalancing, and tame M/M/1 queueing latency spikes cleanly.", hint: "Start in the Raft Consensus & CAP Lab.", action: { tab: "overview" } },
  { title: "2. Inject a 2–2–1 Quorum Partition", body: "Compare strict CP safely halting minority/quorum-less islands against AP divergent split-brain log writes.", hint: "Scale Consistent Hash Shards next.", action: { tab: "raft-lab", scenario: "split_2_2_1", capMode: "cp" } },
  { title: "3. Slash Shard Skew via Virtual Nodes", body: "Boost virtual nodes 1 → 32 during 4 → 5 scale-out to hold key churn near ~20% instead of ~80% Modulo churn.", hint: "Rescue overloaded queues next.", action: { tab: "sharding-lab", numServers: 4, vnodes: 32 } },
  { title: "4. Turn Load Shedding ON at 98% Utilization", body: "Cut extreme tail amplification across k=20 parallel RPCs by failing fast with bounded queues.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "queue-lab", arrivalRps: 98, fanoutK: 20, backpressure: true } },
];

export const LSAT_TOUR_STEPS: TourStep<{ tab: "exam" | "rc" | "labs" | "codex" | "recall" }>[] = [
  { title: "1. 120–180 LSAT Diagnostic Arena", body: "Practice modern post-2024 5-choice Logical Reasoning & Reading Comprehension drills with strikethrough elimination and instant Lore remediation links.", hint: "Launch a 12-question Mixed Diagnostic or targeted LR drill.", action: { tab: "exam" } },
  { title: "2. Highlight Comparative RC Passages", body: "Tag contrasting claims across Passage A vs Passage B and verify structural purpose, tone & inference questions cleanly.", hint: "Click any paragraph to toggle golden study highlights.", action: { tab: "rc" } },
  { title: "3. Master Contrapositives & The Negation Test", body: "Verify why Mistaken Reversals fail and watch true Necessary Assumptions shatter arguments immediately when negated.", hint: "Explore all 4 legal rule chains in Logic Labs.", action: { tab: "labs" } },
  { title: "4. Strategy Codex & 24 SM-2 Cards", body: "Lock indicator words (`Only if`, `Unless`, `Most`) permanently via spaced-repetition cards and Socratic coaching.", hint: "Review due cards right after finishing a drill.", action: { tab: "recall" } },
];

export const FINLIT_TOUR_STEPS: TourStep<import("../types").FinlitLabAction>[] = [
  { title: "1. Markets, Valuation & Risk Literacy", body: "Connect compounding fees, multi-factor quality screens, OHLCV tape, SEC Form 4 filings & strict position sizing cleanly.", hint: "Start in the Equity Screener Lab.", action: { tab: "overview" } },
  { title: "2. Expose Shrinking 6.5× P/E Value Traps", body: "Contrast 28% ROIC compounders against high-leverage Value Traps across 4 factor pillars.", hint: "Inspect Price Action & SEC Form 4s next.", action: { tab: "screener-lab", preset: "value_trap" } },
  { title: "3. Read S/R Breakouts & Insider Cluster Buys", body: "Pair 1.8× volume breakouts above resistance with discretionary Form 4 cash buys vs 10b5-1 autopilot noise.", hint: "Size trades & 30-Yr Compounding next.", action: { tab: "technicals-lab", regime: "breakout_accumulation" } },
  { title: "4. Lock 1% Stop Sizing & Crush Fee Drag", body: "Plan multi-tranche entries off stop risk and compare 0.05% index compounding against 0.85% fee erosion.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "sizing-lab", mode: "sizing" } },
];

export const SYSTHINK_TOUR_STEPS: TourStep<import("../types").SysthinkLabAction>[] = [
  { title: "1. Systems Thinking & Mental Models", body: "Move beyond linear cause-and-effect: see stocks, delays, R/B loops, archetypes & 2nd/3rd-order cascades.", hint: "Start in the Stocks & Bullwhip Delay Lab.", action: { tab: "overview" } },
  { title: "2. Trigger Delay-Driven Bullwhip Swings", body: "Compare Delay = 0 vs Delay = 5 steps after a sudden shock to see how perception lag creates +30% overshoot.", hint: "Explore System Archetypes & Loop Builder next.", action: { tab: "stocks-lab", preset: "supply_bullwhip" } },
  { title: "3. Diagnose Traps & Climb Meadows' 12 Levers", body: "Test Shifting the Burden, wire custom R/B loops, and compare #12 parameter quotas vs #6 info flows & #3 goals.", hint: "Trace 2nd/3rd-order ripples next.", action: { tab: "leverage-lab", scenario: "product_team", level: 6 } },
  { title: "4. Map Ripples & Weave to Decision Forge", body: "Audit Chesterton's Fence hazards and hand cases straight into Decision Forge Pre-Mortems or Feynman teach-backs.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "ripples-lab", scenario: "cobra_bounty" } },
];

export const SOCPUB_TOUR_STEPS: TourStep<import("../types").SocpubLabAction>[] = [
  { title: "1. Pre-Med Biostatistics, Epi & Sociology", body: "Bridge Bayesian screening math, clinical trial design & Kaplan-Meier survival with sociology, SDOH equity & DSM-5 psychology.", hint: "Start in the Biostats & PPV Paradox Lab.", action: { tab: "overview" } },
  { title: "2. Expose the Low-Prevalence PPV Crash", body: "Watch why 99% Sensitivity + 98% Specificity yields <20% PPV at 0.5% prevalence—and compute NNT = 1 / ARR cleanly.", hint: "Explore Epidemiology & Kaplan-Meier next.", action: { tab: "biostats-lab", biostatsPreset: "hiv_elisa" } },
  { title: "3. Catch Confounding & Lead-Time Bias", body: "Contrast Randomized Trials vs Case-Control Odds Ratios and test how smoking confounders or early dx distort survival.", hint: "Inspect Sociology Lenses, SDOH & DSM-5 cases next.", action: { tab: "epi-lab", epiPreset: "coffee_confounder" } },
  { title: "4. Reframe Clinics & Drill DSM-5 Vignettes", body: "Dial SDOH interventions or switch to the 8 Piaget/Erikson/Kohlberg/DSM-5 vignettes and 24 SM-2 flashcards.", hint: "Finish with Proving Grounds.", action: { tab: "lens-lab", lensMode: "sdoh", caseId: "uncontrolled_asthma", paradigm: "conflict" } },
];

export const MOLBIO_TOUR_STEPS: TourStep<import("../types").MolbioLabAction>[] = [
  { title: "1. Molecular Bench Methods & Microbiology", body: "Master SDS-PAGE reducing vs non-reducing gels, SNoW DRoP blots, circular/linear digests, clinical pedigrees & antimicrobial targets.", hint: "Start in Gels, Blots & PCR Lab.", action: { tab: "overview" } },
  { title: "2. Separate Covalent Disulfides on SDS-PAGE", body: "Toggle IgG Antibody between Native, Non-Reducing SDS (150 kDa), Reducing +DTT (50 + 25 kDa) and Western Blot detection.", hint: "Check Pedigree Solver & cM Linkage next.", action: { tab: "gel-lab", gelMode: "protein", proteinPreset: "igg_antibody" } },
  { title: "3. Solve Clinical Pedigrees in 5 Seconds", body: "Use father->son and affected-daughter rule-outs on 5 clinical pedigrees, or order 3 linked genes on the cM chromosome bar.", hint: "Explore Microbes & Lac Operon next.", action: { tab: "pedigree-lab", pedMode: "pedigree" } },
  { title: "4. Gram− Barriers, Antivirals & Lac Operon", body: "See why Vancomycin bounces off E. coli outer LPS porins, block HIV Reverse Transcriptase, or flip Glucose/Lactose operon switches.", hint: "Review 24 SM-2 cards in Proving Grounds.", action: { tab: "micro-lab", microMode: "pathogen", organismId: "e_coli", drugId: "vancomycin" } },
];

export const PCHEM_TOUR_STEPS: TourStep<import("../types").PchemLabAction>[] = [
  { title: "1. Physical Chemistry: Microstates to Macroscopic Kinetics", body: "Connect canonical partition functions Q, Huckel pi-MO Frost circles, Morse anharmonicity, binary phase lever rules & Marcus electron transfer.", hint: "Start in Stat Mech & Eyring Lab.", action: { tab: "overview" } },
  { title: "2. Observe Quantum Heat-Capacity Freeze-Out", body: "Sweep temperature across H2, N2 & CO2 to watch frozen vibrational modes unlock toward classical equipartition and test Eyring Delta S_ddagger.", hint: "Check Huckel MOs & Morse next.", action: { tab: "statmech-lab", moleculeId: "n2", tempK: 300 } },
  { title: "3. Solve Frost Circles & Morse Franck-Condon Shifts", body: "Compare closed-shell 4n+2 benzene against antiaromatic 4n cyclobutadiene diradicals, then test vertical vibronic excitation on a Morse well.", hint: "Explore Phase Lever Rule & Marcus Theory next.", action: { tab: "quantum-mo-lab", quantumMode: "huckel", systemId: "cyclobutadiene" } },
  { title: "4. Cross Into the Marcus Inverted Region", body: "Measure binary eutectic solder lever fractions or sweep -Delta G0 past lambda to watch outer-sphere electron transfer slow down paradoxically.", hint: "Drill 24 SM-2 qual cards in Proving Grounds.", action: { tab: "phase-kinetics-lab", phaseMode: "marcus" } },
];

export const INORG_TOUR_STEPS: TourStep<import("../types").InorgLabAction>[] = [
  { title: "1. Inorganic, Symmetry & Organometallic Chemistry", body: "Bridge point-group character tables, Crystal Field spin crossover & color chemistry with 18-electron catalytic cycles.", hint: "Start in Symmetry & CT Lab.", action: { tab: "overview" } },
  { title: "2. Prove Inversion Symmetry via Mutual Exclusion", body: "Compare centrosymmetric XeF4 (D4h) and SF6 (Oh) against polar NH3 (C3v) in full Character Tables.", hint: "Check Crystal Field & Spin next.", action: { tab: "symmetry-lab", symMolId: "xef4" } },
  { title: "3. Flip High-Spin H2O vs Low-Spin CN- & Color", body: "Toggle coordination geometries (Oh, Td, Square Planar), d1–d10 counts, and ligands to observe CFSE, mu_eff & color shifts.", hint: "Walk Suzuki & Wilkinson catalytic cycles next.", action: { tab: "cft-lab", dCount: 6, geometry: "octahedral", ligandId: "cn" } },
  { title: "4. Count 18e⁻ Complexes & Walk Catalytic Loops", body: "Contrast 18e⁻ Ferrocene against 16e⁻ Wilkinson's catalyst, then step through Oxidative Addition, Transmetallation & Reductive Elimination.", hint: "Drill 24 SM-2 cards in Proving Grounds.", action: { tab: "organomet-lab", omMode: "cycle", cycleId: "suzuki" } },
];

export const ANALYT_TOUR_STEPS: TourStep<import("../types").AnalytLabAction>[] = [
  { title: "1. Analytical Chemistry & Structure Elucidation", body: "Unite 2D NMR, HRMS exact mass & binomial isotope patterns with Van Deemter separations, Cyclic Voltammetry & calibration statistics.", hint: "Start with 2D NMR & HRMS Unknown Detective.", action: { tab: "overview" } },
  { title: "2. Crack Unknowns with Isotopes & HMBC", body: "Catch 1:1 Br vs 3:1 Cl M+2 signatures and Nitrogen Rule odd masses, then confirm connectivity via HMBC cross-peaks and 2D structure reveals.", hint: "Compare UHPLC vs HPLC next.", action: { tab: "spec-lab", specMode: "unknown", specUnknownId: "4_bromoacetophenone" } },
  { title: "3. Flatten Van Deemter C-Term Loss in UHPLC", body: "Sweep mobile-phase velocity and selectivity alpha to observe sub-2 um C*u gains and Purnell baseline resolution.", hint: "Inspect CV duck curves & Grubbs outliers next.", action: { tab: "chrom-lab", chromColumn: "uhplc_1_7um", chromFlow: 0.7 } },
  { title: "4. Diagnose CV Reversibility & Outlier Rejection", body: "Drive k0 down or scan rate nu up on the Cyclic Voltammetry duck curve, or inject an outlier into OLS calibration to verify Grubbs G.", hint: "Drill 24 SM-2 cards in Proving Grounds.", action: { tab: "cv-lab", cvMode: "cv", cvScanRate: 250, cvK0: 0.002 } },
];

export const CHEMQUAL_TOUR_STEPS: TourStep<import("../../factories/chemqual/chemqualCodex").ChemQualLabAction>[] = [
  { title: "1. Chem PhD Quals & Oral Defense Mission", body: "Unite 4-division written qualifying exams, 2nd-year oral committee defense drills & Inkwell Chem PhD manuscript/GRFP rubrics.", hint: "Pick a cumulative or divisional track first.", action: { tab: "exam" } },
  { title: "2. Practice 2nd-Year Oral Committee Pushback", body: "Defend homogeneous Pd catalysis, Marcus Inverted Region lifetimes & 2D NMR isolation with decisive poisoning & isotope controls.", hint: "Check Chalk-Talk drills next.", action: { tab: "oral", oralCaseId: "oral_suzuki_cat" } },
  { title: "3. Master 60-Second Chalk-Talk Checks", body: "Test Woodward-Hoffmann flips, Frost circles, Vaska 16e- counting & CV scan-rate diagnostics.", hint: "Review 24 Qualifying Cards & AI Committee Coach.", action: { tab: "chalk" } },
  { title: "4. Drill 24 Qual Cards & Coach", body: "Lock in high-yield traps via spaced repetition and open Inkwell Chem PhD Rubrics to polish GRFP/ORP proposals.", hint: "Click Finish Tour to begin.", action: { tab: "recall" } },
];

export const ALIFE_TOUR_STEPS: TourStep<import("../types").AlifeLabAction>[] = [
  { title: "1. Artificial Life, Morphogenesis & Emergence", body: "Discover how living coherence emerges without blueprints across Cellular Automata, Continuous Lenia, Gray–Scott PDEs, Bioelectric Morphospace & Open-Ended Evolution.", hint: "Start with Conway Life & Lenia solitons.", action: { tab: "overview" } },
  { title: "2. Pilot Lenia Orbium Solitons", body: "Smooth binary grids into continuous densities [0, 1], ring convolutions K(r), and Gaussian growth bands G(u; μ, σ).", hint: "Check Gray–Scott Turing Patterns next.", action: { tab: "lenia-lab", caMode: "lenia", leniaPreset: "lenia_orbium" } },
  { title: "3. Grow Gray–Scott Mitosis & Break Polarity", body: "Click across the (f, k) phase map to flip dividing cells into zebra stripes, then induce a 2-headed planarian via gap-junction blockade with 0% DNA edits.", hint: "Escape deceptive valleys in Evolution Lab next.", action: { tab: "bioelectric-lab", bioPreset: "two_head_gj" } },
  { title: "4. Escape Traps via Novelty Search", body: "Compare greedy Objective climbers stalling on local peaks against Novelty Search crossing valleys—then test 36 cards in Proving Grounds.", hint: "Explore Companion Michael Levin & SFI talks in Atlas too!", action: { tab: "evolution-lab", evoPreset: "novelty_breakthrough" } },
];

export const SIGNALS_TOUR_STEPS: TourStep<import("../types").SignalsLabAction>[] = [
  { title: "1. Signal Processing, DSP & Acoustics", body: "See every time signal, acoustic wave, digital filter, and 2D image through orthogonal frequency geometry and complex unit-circle dynamics.", hint: "Start in the Fourier Synth & Spectrogram Lab.", action: { tab: "overview" } },
  { title: "2. Sculpt Harmonics & Inspect Spectral Waterfalls", body: "Stack odd harmonics into a square wave, verify Parseval energy balance, and watch the Gabor STFT waterfall track harmonics in time and frequency.", hint: "Break Nyquist next in Nyquist & Windows.", action: { tab: "fourier-lab", fourierPreset: "square_wave" } },
  { title: "3. Fold Phantom Aliases & Tame Window Leakage", body: "Sample a 17 Hz tone at 20 Hz to watch it masquerade as 3 Hz, engage the analog anti-alias lowpass, and swap Rectangular for Blackman windows.", hint: "Sculpt Z-Plane poles & zeros next.", action: { tab: "nyquist-lab", nyquistPreset: "wagon_wheel_alias" } },
  { title: "4. Carve 60 Hz Notches on Z-Plane & Clean 2D k-Space", body: "Place zeros right on the unit circle vs. poles just inside (|p| < 1), then paint away periodic stripe spikes directly inside 2D image k-space.", hint: "Test 36 SM-2 flashcards in Proving Grounds.", action: { tab: "fft2d-lab", fft2dPreset: "rings_scanlines", fft2dMask: "notch_stripes" } },
];

export const CONTROL_TOUR_STEPS: TourStep<import("../types").ControlLabAction>[] = [
  { title: "1. Control Theory, Cybernetics & Robotics", body: "Unite closed-loop PID stabilization, complex s-plane Root Locus margins, optimal Kalman sensor fusion, LQR state feedback & 2-link robot kinematics.", hint: "Start in the PID Rocket & Pendulum Rig.", action: { tab: "overview" } },
  { title: "2. Expose Gravity Droop, Windup & Pendulum Balance", body: "Trigger integral windup during thruster saturation or balance an open-loop unstable inverted pendulum against live wind impulses.", hint: "Check s-Plane Root Locus next.", action: { tab: "pid-lab", pidPreset: "pendulum_balance" } },
  { title: "3. Push s-Plane Poles Past Stability & Transport Lag", body: "Slide Gain K past K=48 on 1/[s(s+2)(s+4)] or raise latency τ until Phase Margin drops negative.", hint: "Fuse GPS + IMU through a tunnel blackout next.", action: { tab: "kalman-lab", kalmanPreset: "gps_tunnel_dropout" } },
  { title: "4. Drag 2-Link IK Near Singularities & Sweep LQR", body: "Toggle elbow-up vs elbow-down, drive μ = |L1 L2 sin θ2| toward singular extension, and test Q vs R Riccati effort.", hint: "Drill 36 SM-2 cards in Proving Grounds.", action: { tab: "robotics-lab", roboticsPreset: "singular_stretch" } },
];

export const NETWORKS_TOUR_STEPS: TourStep<import("../types").NetworksLabAction>[] = [
  { title: "1. Network Science, Percolation & Synchronization", body: "Explore how local link shortcuts, super-hubs, percolation thresholds & mutual oscillator coupling create sharp collective transitions.", hint: "Start in Topology & Hub Attack Forge.", action: { tab: "overview" } },
  { title: "2. Rewire Small Worlds & Shatter Scale-Free Hubs", body: "Slide Watts–Strogatz p to watch paths collapse while triangles survive, then compare Random Fault vs Targeted Hub Attack on Barabási–Albert hubs.", hint: "Cross 2D Percolation pc=0.593 next.", action: { tab: "topology-lab", topologyPreset: "targeted_hub_collapse" } },
  { title: "3. Flip Across Critical Percolation & Herd Shields", body: "Push site density across p_c = 0.593 or switch to SIR Hub Vaccination to crush cascades with 20% targeted doses.", hint: "Sync Kuramoto fireflies next.", action: { tab: "percolation-lab", percolationPreset: "hub_vaccination_shield" } },
  { title: "4. Synchronize Fireflies & Melt Ising Spin Fractals", body: "Push coupling K past Kc to ignite emergent coherence r → 1, then explore Ising Tc = 2.269 and spectral PageRank flow.", hint: "Review 36 SM-2 flashcards in Proving Grounds.", action: { tab: "kuramoto-lab", kuramotoPreset: "locked_fireflies" } },
];

export const BAYESIAN_TOUR_STEPS: TourStep<import("../types").BayesianLabAction>[] = [
  { title: "1. Active Inference, Bayesian MCMC & Causal Discovery", body: "Master gradient-driven HMC sampling, Pearl do(X) DAG surgery, Karl Friston's Expected Free Energy & conjugate Thompson Bandits.", hint: "Start in the MCMC & HMC Ridge Sampler.", action: { tab: "overview" } },
  { title: "2. Glide Along Banana Ridges with HMC Momentum", body: "Compare Random-Walk MH stalling near one corner against symplectic Leapfrog HMC sweeping the whole crescent posterior.", hint: "Slice causal confounders next.", action: { tab: "mcmc-lab", mcmcPreset: "banana_hmc" } },
  { title: "3. Perform Pearl do(X) Surgery & Dodge Collider Traps", body: "Sever incoming arrows Z → X to neutralize Simpson's Paradox, then turn on Berkson collider conditioning Z to watch false negative correlation appear.", hint: "Forage epistemic cues next.", action: { tab: "causal-lab", causalPreset: "do_surgery_fix" } },
  { title: "4. Balance Epistemic Curiosity & Bandit Exploration", body: "Inspect how Expected Free Energy chooses cue inspection before harvesting, then race Thompson Sampling against UCB1 & ε-greedy under drift.", hint: "Review 36 SM-2 cards in Proving Grounds.", action: { tab: "activeinf-lab", activeInfPreset: "active_epistemic_cue" } },
];

export const TOPOLOGY_TOUR_STEPS: TourStep<import("../types").TopologyLabAction>[] = [
  { title: "1. Topology, Differential Geometry & Knot Theory", body: "Explore rubber-sheet invariants V−E+F, Gauss–Bonnet curvature conservation, curved-space holonomy, Jones polynomials & Vietoris–Rips barcodes.", hint: "Start in the Euler & Gauss–Bonnet 3D Surface Rig.", action: { tab: "overview" } },
  { title: "2. Dent a Sphere Without Breaking Gauss–Bonnet", body: "Sweep Bump Dent Amplitude on a sphere to create negative saddle curvature pockets—and watch total ∬ K dA remain pinned at +4π!", hint: "Test spherical vs hyperbolic holonomy next.", action: { tab: "euler-lab", eulerPreset: "sphere_dented" } },
  { title: "3. Walk a Spherical Octant & Shrink Hyperbolic Triangles", body: "Trace three 90° spherical turns for a +90° parallel-transport rotation, then switch to Poincaré Disk K=−1 to see angle sums drop below 180°.", hint: "Check knot chirality with V_K(t) next.", action: { tab: "holonomy-lab", holonomyPreset: "sphere_octant_90" } },
  { title: "4. Separate Knots & Sweep Persistent Homology", body: "Reflect the right-handed Trefoil 3₁ to test V(t) ≠ V(t⁻¹), then sweep Vietoris–Rips radius ε across noisy circles to spot H₁ cycles.", hint: "Review 36 SM-2 cards in Proving Grounds.", action: { tab: "knots-lab", knotPreset: "trefoil_chiral" } },
];

export const QCOMP_TOUR_STEPS: TourStep<import("../types").QcompLabAction>[] = [
  { title: "1. Quantum Computing, Circuits & Error Correction", body: "Build Bell & GHZ entangled states, run O(√N) Grover search, test Shor 9-qubit stabilizer parity codes, and trace BB84 wiretap alarms.", hint: "Start in Bell Circuits & CHSH Nonlocality.", action: { tab: "overview" } },
  { title: "2. Entangle Bell Φ⁺ Past Classical Limits", body: "Turn CNOT ON and OFF to watch entanglement entropy swing between 0.0 and 1.0 ebit and push CHSH straight up to 2.828 > 2.", hint: "Run O(√N) Grover Amplification next.", action: { tab: "circuit-lab", circuitPreset: "bell_phi_plus" } },
  { title: "3. Peak Grover at k=3 & Spot Over-Rotation", body: "See target |1011⟩ surge to 96.1% in 3 steps on N=16, then test k=6 to watch unitary over-rotation drop probability down to 2%!", hint: "Inject Pauli faults in Stabilizer QEC next.", action: { tab: "grover-lab", groverPreset: "grover_optimal_k3" } },
  { title: "4. Fix Y Errors in Shor-9 & Catch Eve in BB84", body: "Compare 3-qubit bit-flip Z blindspots against Shor's 9-qubit code, then turn Eve intercept up in BB84 past the 11% Shor–Preskill bound.", hint: "Drill 36 SM-2 cards in Proving Grounds.", action: { tab: "qec-lab", qecPreset: "shor9_y_corrected" } },
];

export const RLWORLD_TOUR_STEPS: TourStep<import("../types").RlworldLabAction>[] = [
  { title: "1. Reinforcement Learning, Control Games & World Models", body: "Solve Bellman MDPs on icy lava bridges, pit Q-Learning vs. SARSA on cliffs, test AlphaZero PUCT search, and tame Goodhart reward hacking.", hint: "Start on Explore Map or launch Bellman MDP.", action: { tab: "overview" } },
  { title: "2. Watch Bellman Value Iteration Reroute Under Slip", body: "Compare slip=0.0 (fast low road) against slip=0.35 (safe upper bridge) as dynamic programming prices perpendicular lava danger!", hint: "Switch to Q vs. SARSA Cliffs next.", action: { tab: "mdp-lab", mdpPreset: "icy_slip_detour" } },
  { title: "3. Q-Learning Cliff Edge vs. SARSA Safety Rim", body: "Run 500 ε-greedy episodes: off-policy Q-Learning hugs the fatal cliff edge for max return while on-policy SARSA climbs the safe rim.", hint: "Explore AlphaZero PUCT tree search next.", action: { tab: "cliff-lab", cliffPreset: "sarsa_safe_rim" } },
  { title: "4. Escape PUCT Traps & Curb Goodhart Over-Optimization", body: "Give PUCT enough simulations to refute high-prior Trap A onto Move B, then test Goodhart's inverted-U collapse with and without KL β.", hint: "Drill 36 SM-2 cards in Proving Grounds.", action: { tab: "align-lab", alignPreset: "goodhart_boat_hack" } },
];

export const ZKCRYPTO_TOUR_STEPS: TourStep<import("../types").ZkcryptoLabAction>[] = [
  { title: "1. Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices", body: "Explore Elliptic Curve ECDH mod 97, Shamir threshold polynomials mod 257, 3-Coloring ZKPs, and Babai LWE lattices.", hint: "Start on Explore Map or launch ECC & ECDH.", action: { tab: "overview" } },
  { title: "2. Trace ECDH Hops & Cyclic Wrap Negation", body: "Check Alice and Bob converge onto identical shared S = d_A d_B G, then test Alice=88 to watch 88G mirror vertically to (0,95) = −G.", hint: "Open Shamir Vault next.", action: { tab: "ecc-lab", eccPreset: "order_wrap_boundary" } },
  { title: "3. Expose Zero-Leakage at k−1 Shamir Shares", body: "Remove one trustee share in Shamir (k=3) and inspect 3 rival parabolas hitting those exact points while pointing to conflicting secrets!", hint: "Challenge the Zero-Knowledge Prover next.", action: { tab: "shamir-lab", shamirPreset: "short_by_one_zero_leak" } },
  { title: "4. Catch ZKP Cheaters & Break Skewed Lattices", body: "Catch a cheating 3-coloring prover via (8/9)^R soundness, then watch skewed public bases miss Babai CVP while Goldilocks noise protects LWE.", hint: "Drill 36 SM-2 cards in Proving Grounds.", action: { tab: "lwe-lab", lwePreset: "bad_basis_babai_fail" } },
];

export const ARCHITECTURE_TOUR_STEPS: TourStep<import("../types").ArchitectureLabAction>[] = [
  { title: "1. Architecture, Structures & Urban Systems", body: "Solve 2D Warren trusses live, trigger Braess's Paradox in traffic, tune seasonal solar eaves, and tame 25x skyscraper seismic sway.", hint: "Start on Explore Map or launch Truss Statics.", action: { tab: "overview" } },
  { title: "2. Overload Shallow Trusses vs Deep Spans", body: "Shrink Warren truss height from 3.5 m to 1.5 m to watch chord stress shoot up to 240 kN past yield limits without extra traffic!", hint: "Trigger Braess's Paradox next.", action: { tab: "truss-lab", trussPreset: "shallow_truss_overload" } },
  { title: "3. Speed Everyone Up by Closing One Road", body: "Open the A→B express link and watch commutes slow from 67.5 to 90.0 min (+22.5 min worse!), then close or toll it.", hint: "Explore Passive Solar overhangs next.", action: { tab: "braess-lab", braessPreset: "braess_shortcut_paradox" } },
  { title: "4. Passive Solar Comfort & Taipei 101 Seismic TMD", body: "Match 73°/27° solstices passively with a 1 m overhang, then hang Taipei 101's pendulum (μ=5%) to cut 25x earthquake sway by 80%.", hint: "Drill 36 SM-2 cards in Proving Grounds.", action: { tab: "seismic-lab", seismicPreset: "taipei_tmd_tuned" } },
];

export const PHARMA_TOUR_STEPS: TourStep<import("../types").PharmaLabAction>[] = [
  { title: "1. Pharmacology, Dosing & Immunology", body: "Simulate 72h PK therapeutic windows, Hill receptor antagonists, adaptive vaccine memory, and antibiotic Mutant Selection Windows.", hint: "Start on Explore Map or launch PK & Dosing.", action: { tab: "overview" } },
  { title: "2. Loading Boluses & Renal Toxicity Creep", body: "Use a 2.0x loading bolus to hit the 12–25 mg/L window at Hour 0, then trigger CL=0.40x renal creep past 38 mg/L.", hint: "Compare Competitive vs Non-Competitive curves next.", action: { tab: "pk-lab", pkPreset: "loading_dose_instant" } },
  { title: "3. Competitive EC50 Shift vs Non-Competitive Cap", body: "Shift potency 5x right cleanly while preserving 100% Emax—then watch irreversible blocks cap Emax at 33.3%.", hint: "Engage Vaccine Memory Shield next.", action: { tab: "receptor-lab", receptorPreset: "competitive_shift_right" } },
  { title: "4. Vaccine Memory & Escaping Superbug MSW", body: "Extinguish infection silently below symptoms in <2 days, then stop antibiotic resistance via Dual Combo synergy.", hint: "Drill 36 SM-2 cards in Proving Grounds.", action: { tab: "resistance-lab", resistancePreset: "dual_combo_synergy" } },
];

export const DESIGN_TOUR_STEPS: TourStep<import("../types").DesignLabAction>[] = [
  { title: "1. Visual Design, Typography & Color Science", body: "Compare HSL vs perceptual OKLCH lightness, snap modular type onto 8px grids, test Gestalt scan latency & sweep camera DoF optics.", hint: "Start on Explore Map or launch Color & WCAG.", action: { tab: "overview" } },
  { title: "2. Fix the HSL Luminance Trap via OKLCH", body: "At HSL L=0.50, blue collapses below 2.0:1 FAIL while yellow glares—switch to OKLCH L=0.72 for uniform AAA dark-UI contrast!", hint: "Inspect Modular Type & Measure next.", action: { tab: "color-lab", colorPreset: "oklch_uniform_palette" } },
  { title: "3. Modular Scales & Sparse Gestalt Pop-Out", body: "Compare 64ch Major Third prose against 110ch wall-of-text, then see why keeping accents <20% slashes eye search time.", hint: "Launch Camera Optics DoF next.", action: { tab: "gestalt-lab", gestaltPreset: "crisp_proximity_clusters" } },
  { title: "4. 85mm f/1.4 Bokeh vs 24mm f/11 Hyperfocal", body: "Sweep aperture and focus distance to jump smoothly between razor 4 cm portraits and infinite hyperfocal landscapes.", hint: "Practice 36 SM-2 cards in Proving Grounds.", action: { tab: "optics-lab", opticsPreset: "portrait_85mm_bokeh" } },
];

export const GEOMETRY_TOUR_STEPS: TourStep<import("../types").GeometryLabAction>[] = [
  { title: "1. Visual Geometry, Trig & Spatial Intuition", body: "Connect triangle rigidity & Law of Cosines straight into Unit Circle rotation, polar conic orbits & Galileo's 3D Square–Cube law.", hint: "Start on Explore Map or spin the Unit Circle.", action: { tab: "overview" } },
  { title: "2. Spin Unit Circle & Unroll Sine Waves", body: "Check sin(30°)=0.500, flip signs across Q3 225°, hit vertical tangent ∞ at 90°, and watch 2x frequency pack wave cycles.", hint: "Inspect Triangles & Law of Cosines next.", action: { tab: "unit-circle-lab", unitCirclePreset: "special_30_deg" } },
  { title: "3. Watch Law of Cosines Pivot Past 90°", body: "Load 3–4–5 right triangles (Δ=0) then widen ∠C to 120° so negative cos(C) makes c² exceed a² + b² cleanly.", hint: "Explore Polar Conics & 3D Wireframes next.", action: { tab: "triangle-lab", trianglePreset: "obtuse_wide_120" } },
  { title: "4. Escape Orbit Conics & 3D Square–Cube Scaling", body: "Contrast e=0.65 Kepler ellipses vs e=1.50 hyperbolas, then double a cube to watch 4x area fall behind 8x volume!", hint: "Drill 36 SM-2 cards in Proving Grounds.", action: { tab: "spatial-lab", spatialPreset: "double_cube_8x_volume" } },
];

export const CODING_TOUR_STEPS: TourStep<import("../types").CodingLabAction>[] = [
  { title: "1. Programming Foundations & How Code Runs", body: "See inside executing programs: trace mutable references over time, push & pop stack frames, short-circuit branches & inspect data structures.", hint: "Start on Explore Map or step Execution Traces.", action: { tab: "overview" } },
  { title: "2. Expose the b = a Reference Alias Bug", body: "Step line-by-line through `alias_mutation` to watch `a[0] = 50` alter `b[0]` simultaneously until `.copy()` creates an independent container.", hint: "Inspect Call Stack & Memoization next.", action: { tab: "exec-lab", execPreset: "alias_ref_trap" } },
  { title: "3. Slash Recursive Fibonacci Calls With Memoization", body: "Compare `fib(6)` running 25 branching calls vs flipping Memoize ON to cache results down to 11 calls—and test missing-base-case overflow!", hint: "Explore Arrays vs HashMaps next.", action: { tab: "stack-lab", stackPreset: "fib_memo_cached" } },
  { title: "4. Pick O(1) Hash Maps Over O(n) Scans", body: "Contrast Array front-insertion shifts (32 shifts) against 1-op contiguous Array indexing & Hash Table O(1) key lookups.", hint: "Drill 36 SM-2 cards in Proving Grounds.", action: { tab: "collections-lab", collectionsPreset: "hash_o1_key" } },
];

export const GEOSCIENCE_TOUR_STEPS: TourStep<import("../types").GeoscienceLabAction>[] = [
  { title: "1. Earth Science, Geology & Weather Systems", body: "Travel from Earth's molten metallic core out through tectonic trenches, Coriolis storm belts, mountain rain shadows & ocean conveyors.", hint: "Start on Explore Map or simulate Plate Boundaries.", action: { tab: "overview" } },
  { title: "2. Subduct Oceans vs Raise the Himalayas", body: "Compare dense oceanic slab subduction (-11 km trench & 600+ km deep quakes) against buoyant continental collision uplift!", hint: "Inspect Seismic Waves & 104° Core Shadows next.", action: { tab: "plate-lab", platePreset: "mariana_subduction" } },
  { title: "3. Probe Earth's Liquid Outer Core Beyond 104°", body: "Watch shear S-waves vanish past θ=104° proving liquid metal below the mantle—while Mw 9.0 unleashes ~1,000,000x Mw 5.0 energy!", hint: "Explore Coriolis Spin & Rain Shadows next.", action: { tab: "seismic-lab", seismicPreset: "liquid_core_shadow" } },
  { title: "4. Zero-Coriolis Equator, Rain Shadows & AMOC Melt", body: "Test why boiling 30°C equatorial waters never spin cyclones, warm leeward Chinook valleys & glacial meltwater AMOC shutdown.", hint: "Drill 36 SM-2 cards in Proving Grounds.", action: { tab: "climate-lab", climatePreset: "meltwater_amoc_collapse" } },
];

export function GuidedTour<TAction = any>({
  stepIndex,
  steps,
  onSelectStep,
  onClose,
}: {
  stepIndex: number;
  steps: TourStep<TAction>[];
  onSelectStep: (idx: number) => void;
  onClose: () => void;
}) {
  const step = steps[stepIndex];
  if (!step) return null;
  const isLast = stepIndex >= steps.length - 1;

  return (
    <div className="mb-4 rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-950/60 via-slate-900/95 to-indigo-950/60 p-4 shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <Compass className="h-4 w-4" />
            <span>Guided Walkthrough ({stepIndex + 1} / {steps.length})</span>
          </div>
          <h3 className="text-base font-semibold text-white">{step.title}</h3>
          <p className="mt-1 text-sm text-slate-200">{step.body}</p>
          <p className="mt-1.5 text-xs text-emerald-200/80">{step.hint}</p>
        </div>
        <div className="flex items-center gap-2">
          {stepIndex > 0 && (
            <button
              onClick={() => onSelectStep(stepIndex - 1)}
              className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              Back
            </button>
          )}
          {!isLast ? (
            <button
              onClick={() => onSelectStep(stepIndex + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Next Step
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Finish Tour
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close guided tour"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
