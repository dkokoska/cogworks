"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Evolution, Ecology & Earth Systems."""

from __future__ import annotations

from typing import Any

EARTHLIFE_UNITS: list[dict[str, Any]] = [
    {
        "id": "el1-selection",
        "code": "Unit 1",
        "title": "Natural Selection, Fitness Landscapes & Adaptation",
        "subtitle": "Variation, Differential Reproductive Success, Sexual Selection & Evolutionary Constraints",
        "duration_min": 20,
        "accent": "#84cc16",
        "description": "See why evolution needs zero foresight: heritable variation plus non-random reproductive survival climbs local fitness peaks while leaving historic constraints behind.",
        "key_concepts": ["Variation + Inheritance + Selection", "Relative Fitness w_i", "Adaptive Peaks & Tradeoffs", "Sexual Selection", "Extended Phenotypes"],
    },
    {
        "id": "el2-popgen",
        "code": "Unit 2",
        "title": "Population Genetics: Hardy–Weinberg & Wright–Fisher Drift",
        "subtitle": "When 2Ns < 1 Lets Random Sampling Overpower Natural Selection & How Sickle-Cell Balances",
        "duration_min": 24,
        "accent": "#22c55e",
        "description": "Derive the Hardy–Weinberg p² + 2pq + q² = 1 null baseline, compute balancing polymorphism under heterozygote advantage, and simulate Wright–Fisher bottleneck drift.",
        "key_concepts": ["Hardy–Weinberg Equilibrium", "Selection Coefficient s", "Heterozygote Advantage p*", "Wright–Fisher 2N Sampling", "Founder Bottlenecks"],
    },
    {
        "id": "el3-game-speciation",
        "code": "Unit 3",
        "title": "Speciation, Phylogenetics & Evolutionary Game Theory",
        "subtitle": "Cladistics, Allopatric Splitting & Maynard Smith's Hawk–Dove ESS Balance p* = V/C",
        "duration_min": 24,
        "accent": "#10b981",
        "description": "Read evolutionary trees by shared derived characters (synapomorphies) and calculate frequency-dependent Evolutionarily Stable Strategies where payoffs depend on rivals.",
        "key_concepts": ["Allopatric & Sympatric Speciation", "Biological Species Concept", "Monophyletic Clades", "Hawk–Dove ESS V/C", "Kin Selection Hamilton rB > C"],
    },
    {
        "id": "el4-ecology",
        "code": "Unit 4",
        "title": "Trophic Cascades, Niches & Biogeochemical Cycles",
        "subtitle": "The 10% Energy Pyramid, Yellowstone Wolf–Elk–Willow Cascades & Carbon/Nitrogen Loops",
        "duration_min": 22,
        "accent": "#14b8a6",
        "description": "Track solar energy decaying ~90% per trophic step, see how removing apex predators reshapes entire river ecosystems, and trace global carbon and nitrogen reservoirs.",
        "key_concepts": ["10% Trophic Rule", "Top-Down Trophic Cascade", "Keystone Species", "Competitive Exclusion", "Fast vs Slow Carbon Cycle"],
    },
    {
        "id": "el5-climate",
        "code": "Unit 5",
        "title": "Planetary Energy Balance, Albedo & Radiative Greenhouse Forcing",
        "subtitle": "Stefan–Boltzmann Bare Rock (−18.3°C), Ice-Albedo Loops & Logarithmic CO₂ Forcing",
        "duration_min": 26,
        "accent": "#0ea5e9",
        "description": "Compute Earth's bare-rock temperature from solar flux and albedo α, quantify why GHGs trap infrared outgoing photons (+33°C), and model ΔF = 5.35 ln(C/C₀).",
        "key_concepts": ["Stefan–Boltzmann T⁴ Balance", "Planetary Albedo α", "Greenhouse IR Opacity", "Logarithmic CO₂ Forcing", "Ice-Albedo Positive Feedback"],
    },
    {
        "id": "el6-deeptime",
        "code": "Unit 6",
        "title": "Plate Tectonics, Milankovitch Cycles & Deep-Time Extinctions",
        "subtitle": "4.54 Ga Earth, Mantle Convection, Orbital Precession & the Big Five Mass Extinctions",
        "duration_min": 22,
        "accent": "#f59e0b",
        "description": "Unify sea-floor magnetic stripes, carbonate-silicate planetary thermostats over million-year timescales, Milankovitch 100-kyr glaciations, and Chicxulub iridium boundaries.",
        "key_concepts": ["Sea-Floor Spreading", "Carbonate-Silicate Thermostat", "Milankovitch Eccentricity/Tilt", "Cambrian Explosion", "K–Pg & Permian Extinctions"],
    },
]

EARTHLIFE_LABS: list[dict[str, Any]] = [
    {
        "id": "ellab-1-popgen",
        "unit_id": "el2-popgen",
        "title": "Lab 1 · Balance Sickle-Cell Selection & Watch Small-Population Drift Hijack Evolution",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Contrast smooth deterministic selection equilibrium against stochastic Wright–Fisher random walks across population sizes.",
        "steps": [
            {"id": "el1-s1", "title": "Find Balanced Equilibrium (Heterozygote Advantage)", "instruction": "Open PopGen & Drift Lab with w_AA = 0.85, w_Aa = 1.0, w_aa = 0.65, N = 3000.", "intuition": "Because heterozygotes out-survive BOTH homozygotes, neither deleterious allele disappears—settling cleanly near p* ≈ 0.70 (classic malaria–sickle-cell polymorphism)!", "takeaway": "Balancing selection preserves genetic diversity in large populations.", "action": {"tab": "popgen-lab", "p0": 0.15, "wAa": 0.85, "wAb": 1.0, "wBb": 0.65, "popSizeN": 3000}},
            {"id": "el1-s2", "title": "Shrink Island Population to N = 20", "instruction": "Keep weak directional advantage (w_AA = 1.0, w_Aa = 0.98, w_aa = 0.95) and drop N down to 20.", "intuition": "With 2Ns < 1, random sampling fluctuations bounce allele frequencies wildly—even fixing or losing beneficial alleles purely by luck!", "takeaway": "Conservation bottlenecks strip variation regardless of adaptive merit.", "action": {"tab": "popgen-lab", "p0": 0.35, "wAa": 1.0, "wAb": 0.98, "wBb": 0.95, "popSizeN": 20}},
        ],
    },
    {
        "id": "ellab-2-ecology",
        "unit_id": "el3-game-speciation",
        "title": "Lab 2 · Solve Hawk–Dove ESS Equilibria & Collapse a Yellowstone Cascade",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Predict frequency-dependent behavioral splits V/C and trigger an apex-predator trophic collapse.",
        "steps": [
            {"id": "el2-s1", "title": "Converge onto Hawk–Dove Mixed ESS (V=40, C=100)", "instruction": "Open Ecology & Game Theory Lab with Resource V = 40, Injury Cost C = 100.", "intuition": "Whenever injury costs outweigh the prize (C > V), pure Hawks bleed each other out—settling stably at p*_Hawk = 40/100 = 40%!", "takeaway": "ESS mixes arise without central coordination because fitness is frequency-dependent.", "action": {"tab": "ecology-lab", "mode": "hawk_dove", "resourceV": 40, "injuryCostC": 100, "initHawk": 0.15}},
            {"id": "el2-s2", "title": "Remove Apex Wolves From Yellowstone Cascade", "instruction": "Switch to Trophic Cascade mode and toggle Apex Predators Removed = ON.", "intuition": "Without top-down predation, herbivore numbers spike and strip riparian willows bare, destabilizing riverbanks across the basin!", "takeaway": "Apex predators engineer hydrology and plant diversity via trophic cascades.", "action": {"tab": "ecology-lab", "mode": "trophic_cascade", "apexRemoved": True}},
        ],
    },
    {
        "id": "ellab-3-climate",
        "unit_id": "el5-climate",
        "title": "Lab 3 · Compare Bare-Rock Earth (−18°C), Doubled CO₂ & Snowball Albedo Lock",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Measure Earth's natural +33°C greenhouse blanket, logarithmic CO₂ sensitivity, and high-albedo ice lock.",
        "steps": [
            {"id": "el3-s1", "title": "Measure Pre-Industrial Baseline vs Doubled CO₂", "instruction": "Open Planetary Climate EBM Lab on 'Pre-Industrial 280 ppm' and then switch to '2× CO₂ (560 ppm)'.", "intuition": "Bare rock freezes at −18.3°C, baseline greenhouse warms Earth to +14.7°C, and doubling CO₂ adds ΔF = +3.71 W/m² → +3.0°C ECS!", "takeaway": "Radiative forcing scales logarithmically in CO₂ yet triggers fast water-vapor feedbacks.", "action": {"tab": "climate-lab", "preset": "doubled_co2", "sensitivity": 3.0}},
            {"id": "el3-s2", "title": "Trigger Ice-Albedo Snowball Earth (α = 0.62)", "instruction": "Click the 'Snowball Earth' planetary preset.", "intuition": "Reflecting 62% of sunlight back to space drops global equilibrium well below −20°C—locking oceans under thick glaciers until volcanoes pump mega-CO₂!", "takeaway": "Ice-albedo feedback creates bistable climatic tipping points.", "action": {"tab": "climate-lab", "preset": "snowball_earth"}},
        ],
    },
    {
        "id": "ellab-4-deeptime",
        "unit_id": "el6-deeptime",
        "title": "Lab 4 · Drill Tectonics, Mass Extinctions & Evolutionary Paradoxes",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Connect deep-time rock thermostats, evolutionary paradoxes, and biogeochemical loops.",
        "steps": [
            {"id": "el4-s1", "title": "Solve Units 1–6 Assessments", "instruction": "Run Practice quizzes & review Deep-Time Constants in the Atlas.", "intuition": "Life doesn't merely adapt TO Earth—photosynthesis and weathering literally co-built Earth's oxygen & climate thermostat.", "takeaway": "Biosphere and geosphere form one tightly coupled dynamical engine.", "action": {"tab": "drills", "unitId": "el1-selection"}},
        ],
    },
]

EARTHLIFE_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "el-q01", "unit_id": "el1-selection", "question": "Which three conditions together are sufficient for Darwinian natural selection to operate automatically in ANY system?", "options": ["Conscious goal, infinite food, zero mutation", "Heritable variation, finite resources creating differential reproductive success, and trait-fitness correlation", "Acquired lifetime muscle use passed directly to gametes", "Fixed DNA sequences everywhere"], "correct_index": 1, "explanation": "Whenever replicators vary heritably and differ in survival/reproduction tied to those variants, population traits inevitably shift."},
    {"id": "el-q02", "unit_id": "el1-selection", "question": "Why does natural selection frequently produce suboptimal anatomical quirks (like the mammalian recurrent laryngeal nerve detour)?", "options": ["Because evolution plans only every 10 million years", "Selection works incrementally on pre-existing developmental pathways without being able to redesign embryos cleanly from scratch", "Nerves need extra blood cooling", "Random drift forbids efficiency"], "correct_index": 1, "explanation": "Historic ancestry constrains accessible adaptive peaks; natural selection cannot halt an organism to rewire basic body plans."},
    {"id": "el-q03", "unit_id": "el2-popgen", "question": "Under Hardy–Weinberg equilibrium (p = 0.70, q = 0.30), what fraction of a large random-mating population is HETEROZYGOUS (2pq)?", "options": ["0.09 (9%)", "0.42 (42%)", "0.49 (49%)", "0.21 (21%)"], "correct_index": 1, "explanation": "p² + 2pq + q² = 0.49 + 2(0.7)(0.3) + 0.09 = 0.49 + 0.42 + 0.09 = 1.00."},
    {"id": "el-q04", "unit_id": "el2-popgen", "question": "Why has the HbS sickle-cell allele persisted at high frequency (~10–20%) in malaria-endemic equatorial regions despite severe HbS/HbS disease?", "options": ["Extremely high de novo mutation rate", "Heterozygote advantage (HbA/HbS resists severe malaria better than HbA/HbA while avoiding sickle crisis)", "Pure neutral drift in massive cities", "Gene flow from birds"], "correct_index": 1, "explanation": "When w_Aa > w_AA and w_Aa > w_aa, balancing selection actively maintains BOTH alleles at an interior polymorphism p*."},
    {"id": "el-q05", "unit_id": "el2-popgen", "question": "When does stochastic Wright–Fisher genetic drift typically OVERPOWER weak directional selection coefficient s in a diploid population of size N?", "options": ["Whenever |2Ns| << 1 (small population bottleneck or nearly neutral s)", "Whenever N > 10^8", "Whenever fitness differences equal 100%", "Only in asexual bacteria"], "correct_index": 0, "explanation": "Drift variance scales as p(1−p)/(2N); once population size N shrinks enough that 2Ns drops below 1, luck swamps selection."},
    {"id": "el-q06", "unit_id": "el3-game-speciation", "question": "In Maynard Smith's Hawk–Dove game with territory value V = 30 and fighting injury cost C = 100, what is the Evolutionarily Stable Strategy (ESS) proportion of Hawks?", "options": ["0% Hawks", "30% Hawks (p* = V/C = 30/100)", "50% Hawks", "100% Hawks"], "correct_index": 1, "explanation": "Setting expected Hawk payoff equal to Dove payoff yields p*(V−C)/2 + (1−p*)V = (1−p*)V/2 → p* = V/C = 0.30."},
    {"id": "el-q07", "unit_id": "el3-game-speciation", "question": "According to Hamilton's Rule (rB > C), when can an altruistic gene causing an individual to sacrifice fitness C spread cleanly?", "options": ["Never—selfish alleles always sweep 100%", "When genetic relatedness r to the beneficiary times benefit B exceeds personal cost C!", "Only if group size exceeds 10,000", "When predators disappear"], "correct_index": 1, "explanation": "Inclusive fitness counts copies of the allele carried by relatives (siblings r=0.5, cousins r=0.125), explaining eusocial insect sterility."},
    {"id": "el-q08", "unit_id": "el4-ecology", "question": "Why are terrestrial food chains rarely longer than 4–5 trophic levels (Producers → Herbivores → Carnivores → Apex)?", "options": ["Sun turns off every 12 hours", "Roughly ~90% of biochemical energy dissipates as metabolic heat & respiration at each trophic transfer (~10% rule)", "Apex animals hate herbivores", "Water boils past level 5"], "correct_index": 1, "explanation": "Geometric 10× energy attenuation per step starves higher trophic biomass cleanly."},
    {"id": "el-q09", "unit_id": "el5-climate", "question": "Using Stefan–Boltzmann radiative balance with modern albedo α = 0.30 and solar constant S₀ = 1361 W/m², what would Earth's surface temperature be WITHOUT greenhouse gases?", "options": ["+14.7°C", "−18.3°C (~255 K — a frozen planet!)", "+50.0°C", "−273°C"], "correct_index": 1, "explanation": "((1−0.30)×1361/4 / 5.67e-8)^(1/4) ≈ 254.9 K = −18.3°C; atmospheric H₂O/CO₂/CH₄ provide Earth's life-enabling +33°C natural greenhouse blanket."},
    {"id": "el-q10", "unit_id": "el5-climate", "question": "Why is the Ice-Albedo transition one of Earth's classic POSITIVE feedback loops?", "options": ["Ice absorbs more sunlight than dark ocean", "Expanding bright white ice raises albedo α, reflecting more sunlight, cooling Earth further to freeze EVEN MORE ice!", "CO₂ turns into bright clouds immediately", "Melting permafrost freezes oceans"], "correct_index": 1, "explanation": "Positive feedback amplifies perturbations away from equilibrium—driving both Glacial advances and Snowball Earth hysteresis."},
    {"id": "el-q11", "unit_id": "el6-deeptime", "question": "What geological mechanism stabilizes Earth's climate against drifting permanently into frozen oblivion over million-year timescales?", "options": ["Ocean tides alone", "The Carbonate–Silicate geochemical weathering thermostat (warmer rain scrubs CO₂ faster; freezing stops silicate weathering so volcanic CO₂ builds back up!)", "Lunar dust shielding", "Wind erosion of granite"], "correct_index": 1, "explanation": "During Snowball Earth, ice seals silicate rocks from rain, letting volcanic outgassing accumulate ultra-high CO₂ until the planet melts out."},
    {"id": "el-q12", "unit_id": "el6-deeptime", "question": "What sharp chemical spike worldwide at 66 Ma marks the Cretaceous–Paleogene (K–Pg) Chicxulub asteroid boundary?", "options": ["Pure liquid mercury", "A global thin clay layer heavily enriched in extraterrestrial Iridium + shocked quartz!", "Stratospheric neon clouds", "Granite basalts from Antarctica"], "correct_index": 1, "explanation": "Iridium is scarce in Earth's crust yet abundant in carbonaceous chondrite asteroids—linking Alvarez's boundary directly to Chicxulub crater."},
]

EARTHLIFE_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "el-rub-1", "unit_id": "el2-popgen", "topic": "Selection vs Wright–Fisher Genetic Drift (2Ns)", "prompt": "Explain Hardy–Weinberg equilibrium as a genetic 'Newton's First Law' null model, contrast Heterozygote Advantage balancing selection against directional sweep, and explain why |2Ns| < 1 lets genetic drift override fitness.", "rubric_criteria": ["Identifies the 5 Hardy–Weinberg zero-evolution assumptions", "Shows how heterozygote advantage w_Aa > w_AA, w_aa yields stable internal p* preserving deleterious alleles like HbS", "Explains stochastic binomial 2N sampling variance overpowering weak selection when population N is tiny"], "model_answer": "Hardy–Weinberg (p² + 2pq + q² = 1) states allele frequencies remain constant absent selection, drift, mutation, migration, or non-random mating—serving as biology's inertial baseline. When heterozygotes outperform both homozygotes (HbA/HbS under malaria), selection maintains stable polymorphism p* = s_bb / (s_AA + s_bb). Yet when population size N crashes, sampling variance proportional to 1/(2N) overwhelms weak selection whenever |2Ns| < 1, allowing deleterious mutations to drift to fixation."},
    {"id": "el-rub-2", "unit_id": "el3-game-speciation", "topic": "Evolutionarily Stable Strategies (ESS) & Kin Altruism", "prompt": "Derive why pure Hawks fail when injury cost C > resource V in Maynard Smith's game, solve p*_Hawk = V/C, and connect frequency-dependent game fitness to Hamilton's kin-selection inequality rB > C.", "rubric_criteria": ["Computes Hawk vs Hawk payoff (V−C)/2 < 0 when C > V, letting Doves invade cleanly", "Equates expected fitness E[Hawk] == E[Dove] to solve p* = V/C", "States Hamilton's rB > C showing natural selection maximizes gene-level inclusive fitness"], "model_answer": "When fighting injury C exceeds prize V, an all-Hawk population earns negative average payoff (V−C)/2 while a rare Dove earns 0 safely and invades. Conversely, in an all-Dove world a rare Hawk grabs V unchallenged. Stable equilibrium occurs strictly where Hawk and Dove payoffs equalize at p* = V/C. More broadly, inclusive fitness generalizes frequency payoffs across kin: an altruistic act evolves cleanly whenever recipient relatedness r × benefit B beats personal cost C."},
    {"id": "el-rub-3", "unit_id": "el5-climate", "topic": "Stefan–Boltzmann Earth Balance, Greenhouse IR & Forcing Feedbacks", "prompt": "Show why bare-rock Earth sits at −18.3°C while surface temperature averages +14.7°C, explain why CO₂ forcing scales logarithmically ΔF = 5.35 ln(C/C₀), and contrast negative Planck damping with positive Water-Vapor / Ice-Albedo feedbacks.", "rubric_criteria": ["Balances absorbed shortwave (1−α)S₀/4 against Stefan–Boltzmann εσT⁴ to recover −18.3°C", "Explains greenhouse gases absorb outgoing infrared photons and re-radiate cold upper-troposphere IR downward (+33°C)", "Distinguishes logarithmic band saturation (5.35 ln C/C₀) from amplifying H₂O (Clausius–Clapeyron) and ice-albedo feedbacks"], "model_answer": "Absorbed sunlight (1−0.30)×1361/4 = 238 W/m² equals σT⁴ only at 255 K (−18.3°C). Greenhouse molecules let peak visible solar light pass downward while absorbing thermal infrared from the surface, shifting the effective emission layer higher and colder so the surface warms +33°C to +14.7°C. Adding CO₂ logarithmically thickens IR wing absorption (~3.7 W/m² per doubling), yielding ~1.2°C direct Planck warming amplified to ~3.0°C ECS by warmer moist air (water vapor) and shrinking reflective ice."},
    {"id": "el-rub-4", "unit_id": "el6-deeptime", "topic": "Yellowstone Trophic Cascades & Carbonate-Silicate Deep Thermostat", "prompt": "Compare fast biological regulation (top-down wolf–elk–willow trophic cascades) against million-year geological stabilization (carbonate-silicate weathering feedback escaping Snowball Earth).", "rubric_criteria": ["Traces apex predator removal → herbivore explosion → producer collapse → riparian bank erosion", "Explains temperature-dependent chemical weathering drawdown of atmospheric CO₂ vs steady volcanic outgassing", "Resolves the Faint Young Sun Paradox via higher ancient GHG inventories warming early oceans"], "model_answer": "Ecosystems exhibit rapid top-down trophic cascades: reintroducing wolves suppresses elk overgrazing, reviving riverside willows and beavers that physically reshape stream channels within years. On planetary million-year scales, a geological negative feedback governs habitability: warm wet climates weather silicate rocks faster, burying CO₂ in ocean carbonates; if Earth freezes into Snowball state, rain weathering halts while volcanoes steadily build CO₂ back until greenhouse meltdown rescues liquid oceans."},
]

EARTHLIFE_SRS_CARDS: list[dict[str, str]] = [
    {"id": "earth-srs-01", "unit_id": "el1-selection", "topic": "Three Pillars of Natural Selection", "difficulty": "easy", "card_type": "Core", "front": "What 3 minimal ingredients mechanically produce Darwinian evolution by natural selection?", "back": "1) Phenotypic variation, 2) Heritability (variation passes from parents to offspring), 3) Differential reproductive fitness tied to those traits.", "hint": "Variation + Inheritance + Differential Fitness", "formula_or_smiles": "ΔTrait via Heritable Fitness"},
    {"id": "earth-srs-02", "unit_id": "el1-selection", "topic": "Evolutionary Constraints / Quirks", "difficulty": "easy", "card_type": "Concept", "front": "Why doesn't natural selection craft 'globally optimal' organs from scratch (e.g., vertebrate blind spot vs squid eye)?", "back": "Evolution climbs local fitness hills via incremental tweaks to inherited developmental scaffolding—it cannot go backward through lethal valley states to start fresh.", "hint": "Local hill-climber, not greenfield engineer", "formula_or_smiles": "Path-Dependent Hill Climbing"},
    {"id": "earth-srs-03", "unit_id": "el1-selection", "topic": "Sexual Selection & Handicap Principle", "difficulty": "medium", "card_type": "Theory", "front": "How can extravagantly costly ornaments like a peacock's tail evolve despite hurting predator survival?", "back": "Mate-choice reproductive advantage outweighs survival cost—and costly traits remain honest unfakeable signals of underlying genetic health (Zahavi handicap).", "hint": "Reproductive edge > viability cost", "formula_or_smiles": "w = Survival × Mating Success"},
    {"id": "earth-srs-04", "unit_id": "el1-selection", "topic": "Price Equation / Selection Differential", "difficulty": "hard", "card_type": "Formula", "front": "In quantitative genetics (Breeder's Equation R = h² S), what determines how fast a trait responds to selection?", "back": "Response R = narrow-sense heritability h² × selection differential S (zero additive genetic variance means zero evolutionary response!).", "hint": "R = h² S", "formula_or_smiles": "R = h² · S"},
    {"id": "earth-srs-05", "unit_id": "el2-popgen", "topic": "Hardy–Weinberg Equilibrium", "difficulty": "easy", "card_type": "Formula", "front": "Write the Hardy–Weinberg genotype equation and list the 5 forces that break it.", "back": "p² (AA) + 2pq (Aa) + q² (aa) = 1. Violated by: Selection, Genetic Drift (finite N), Mutation, Gene Flow (migration), and Non-random Mating.", "hint": "5 evolutionary forces", "formula_or_smiles": "p² + 2pq + q² = 1"},
    {"id": "earth-srs-06", "unit_id": "el2-popgen", "topic": "Heterozygote Advantage p*", "difficulty": "medium", "card_type": "Formula", "front": "When heterozygote Aa beats both AA (cost s₁) and aa (cost s₂), what stable polymorphic allele frequency p* balances both?", "back": "p* = s₂ / (s₁ + s₂) — e.g., HbA/HbS sickle-cell heterozygote protection against malaria stabilizes HbS permanently!", "hint": "Weighted balance of homozygote penalties", "formula_or_smiles": "p* = s_aa / (s_AA + s_aa)"},
    {"id": "earth-srs-07", "unit_id": "el2-popgen", "topic": "Wright–Fisher Effective Drift Threshold", "difficulty": "medium", "card_type": "Rule", "front": "What dimensionless product 2Ns separates selection-dominated evolution from stochastic genetic drift dominance?", "back": "|2Ns| >> 1: selection dictates trajectory reliably. |2Ns| < 1: random binomial drift behaves nearly neutrally and can lose helpful alleles!", "hint": "2 × pop size × selection coeff", "formula_or_smiles": "|2 N_e s| < 1 → Drift Wins"},
    {"id": "earth-srs-08", "unit_id": "el2-popgen", "topic": "Kimura Neutral Fixation Odds", "difficulty": "hard", "card_type": "Theory", "front": "In Motoo Kimura's Neutral Theory, what is the fixation probability of a brand-new neutral mutation in a diploid population of size N?", "back": "1 / (2N) — and remarkably, the rate of neutral molecular substitution per year equals the mutation rate μ itself (molecular clock: (2Nμ)·(1/2N) = μ)!", "hint": "2N cancels out cleanly!", "formula_or_smiles": "k_sub = μ (Molecular Clock)"},
    {"id": "earth-srs-09", "unit_id": "el3-game-speciation", "topic": "Allopatric vs Sympatric Speciation", "difficulty": "easy", "card_type": "Speciation", "front": "Distinguish Allopatric from Sympatric speciation mechanisms.", "back": "Allopatric: physical geographic barrier stops gene flow (islands, mountains). Sympatric: reproductive isolation emerges IN THE SAME habitat (e.g., host shifts, polyploidy).", "hint": "Physical wall vs zero wall", "formula_or_smiles": "Geographic vs Ecological Isolation"},
    {"id": "earth-srs-10", "unit_id": "el3-game-speciation", "topic": "Hawk–Dove ESS Ratio", "difficulty": "easy", "card_type": "Game Theory", "front": "In Maynard Smith's Hawk–Dove conflict over prize V with fighting injury cost C (> V), write the ESS frequency of Hawks.", "back": "p*_Hawk = V / C — if prize is half the injury risk (V/C = 0.5), half of confrontations escalate and half display peaceably.", "hint": "Value divided by Cost", "formula_or_smiles": "p*_Hawk = min(1, V / C)"},
    {"id": "earth-srs-11", "unit_id": "el3-game-speciation", "topic": "Hamilton's Kin Selection Rule", "difficulty": "easy", "card_type": "Formula", "front": "State Hamilton's Rule predicting when altruistic sacrifice evolves via kin selection.", "back": "r · B > C  (coefficient of relatedness r × fitness benefit B to recipient > fitness cost C to actor).", "hint": "rB > C", "formula_or_smiles": "r · B > C"},
    {"id": "earth-srs-12", "unit_id": "el3-game-speciation", "topic": "Monophyletic Clade vs Paraphyletic", "difficulty": "medium", "card_type": "Phylogenetics", "front": "Why are 'reptiles' scientifically incomplete unless birds are included inside the clade?", "back": "Crocodiles share a MORE recent common ancestor with birds than with lizards/turtles—excluding birds leaves a paraphyletic slice instead of a true monophyletic clade!", "hint": "All descendants of one ancestor", "formula_or_smiles": "Ancestor + ALL Descendants"},
    {"id": "earth-srs-13", "unit_id": "el4-ecology", "topic": "10% Trophic Transfer Rule", "difficulty": "easy", "card_type": "Ecology", "front": "Why does trophic biomass collapse ~90% per food-web step upward?", "back": "Second Law of Thermodynamics + cellular respiration heat + indigestible scraps mean only ~10% of ingested energy builds new biomass at the next trophic level.", "hint": "Only ~10% converts to next-tier flesh", "formula_or_smiles": "E_{n+1} ≈ 0.10 · E_n"},
    {"id": "earth-srs-14", "unit_id": "el4-ecology", "topic": "Top-Down Trophic Cascade", "difficulty": "easy", "card_type": "Ecosystems", "front": "How can removing just a handful of apex predators physically transform river geography (Yellowstone cascade)?", "back": "Removing wolves explodes elk browsing → kills riverside willows & aspens → destroys beaver dams and roots → accelerates streambank erosion!", "hint": "Predators control herbivores → protect plants → anchor rivers", "formula_or_smiles": "−Wolves → +Elk → −Willows"},
    {"id": "earth-srs-15", "unit_id": "el4-ecology", "topic": "Competitive Exclusion Principle", "difficulty": "medium", "card_type": "Ecology", "front": "What does Gause's Competitive Exclusion Principle state about two species sharing the EXACT same limiting niche?", "back": "Complete competitors cannot coexist indefinitely in a stable uniform environment: the superior competitor drives the other locally extinct or triggers character displacement.", "hint": "One niche → one winner", "formula_or_smiles": "Identical Niche → Exclusion"},
    {"id": "earth-srs-16", "unit_id": "el4-ecology", "topic": "Nitrogen Fixation Bottleneck", "difficulty": "medium", "card_type": "Biogeochemistry", "front": "Air is 78% N₂, yet ecosystems are nitrogen-limited—why must life rely on nitrogenase bacteria (or Haber-Bosch)?", "back": "Atmospheric N≡N triple covalent bond (945 kJ/mol) is virtually inert; specialized Rhizobium bacteria use ATP + FeMo nitrogenase to split N₂ into bioavailable NH₃!", "hint": "Triple bond needs nitrogenase", "formula_or_smiles": "N≡N → 2 NH₃ (ATP-heavy)"},
    {"id": "earth-srs-17", "unit_id": "el5-climate", "topic": "Stefan–Boltzmann Planetary Flux", "difficulty": "easy", "card_type": "Physics", "front": "Write Earth's bare-rock radiative energy balance equation solving effective radiating temperature T_e.", "back": "(1 − α) · S₀ / 4 = ε σ T_e⁴  — dividing solar flux by 4 accounts for cross-section πR² vs sphere surface 4πR², yielding −18.3°C for Earth!", "hint": "Sphere area is 4× intercepted disc", "formula_or_smiles": "(1−α)S₀/4 = σ T_e⁴"},
    {"id": "earth-srs-18", "unit_id": "el5-climate", "topic": "Natural Greenhouse Offset (+33°C)", "difficulty": "easy", "card_type": "Climate", "front": "Why doesn't Earth freeze at its −18.3°C radiative temperature?", "back": "Infrared-active triatomic gases (H₂O, CO₂, CH₄) absorb outgoing surface thermal photons and move the planet's radiation-to-space layer high into cold atmosphere, warming Earth +33°C to +14.7°C!", "hint": "High-altitude cold IR emission warms ground", "formula_or_smiles": "−18.3°C + 33°C = +14.7°C"},
    {"id": "earth-srs-19", "unit_id": "el5-climate", "topic": "Myhre Logarithmic CO₂ Forcing", "difficulty": "medium", "card_type": "Formula", "front": "Write the radiative forcing formula ΔF (W/m²) when atmospheric CO₂ changes from C₀ to C.", "back": "ΔF = 5.35 · ln(C / C₀) W/m² — each DOUBLING of CO₂ adds ~3.71 W/m² consistently due to logarithmic wing absorption saturation!", "hint": "5.35 times natural log", "formula_or_smiles": "ΔF = 5.35 ln(C/C₀) ≈ +3.71/doubling"},
    {"id": "earth-srs-20", "unit_id": "el5-climate", "topic": "Clausius–Clapeyron Water Feedback", "difficulty": "medium", "card_type": "Climate", "front": "Why does initial CO₂ warming (~1.2°C per doubling) amplify into ~3.0°C Equilibrium Climate Sensitivity?", "back": "By Clausius–Clapeyron, air holds ~7% MORE water vapor per °C warmed; since H₂O is itself a strong greenhouse gas, warming traps extra heat automatically!", "hint": "Warmer air holds 7%/°C more H₂O", "formula_or_smiles": "CO₂ ↑ → T ↑ → H₂O ↑ → T ↑↑"},
    {"id": "earth-srs-21", "unit_id": "el6-deeptime", "topic": "Carbonate–Silicate Planetary Thermostat", "difficulty": "medium", "card_type": "Geology", "front": "How does silicate weathering act as Earth's million-year climate thermostat?", "back": "Higher temperatures increase rainfall & chemical weathering of silicate rocks, washing carbon into ocean limestone; when too cold, weathering halts so volcanic CO₂ warms Earth back!", "hint": "T↑ → Rain weathering↑ → CO₂↓", "formula_or_smiles": "CaSiO₃ + CO₂ ↔ CaCO₃ + SiO₂"},
    {"id": "earth-srs-22", "unit_id": "el6-deeptime", "topic": "Milankovitch Orbital Pacemakers", "difficulty": "medium", "card_type": "Orbital", "front": "Name the 3 orbital Milankovitch cycles pacing Pleistocene Ice Ages.", "back": "Eccentricity (~100 & 405 kyr orbit stretch), Obliquity (~41 kyr axial tilt 22.1°–24.5°), and Precession (~23 kyr spin wobble shifting summer insolation at 65°N!).", "hint": "Stretch (~100k), Tilt (~41k), Wobble (~23k)", "formula_or_smiles": "100 kyr | 41 kyr | 23 kyr"},
    {"id": "earth-srs-23", "unit_id": "el6-deeptime", "topic": "K–Pg vs Permian–Triassic Extinction", "difficulty": "easy", "card_type": "Deep Time", "front": "Contrast the 'Great Dying' (Permian–Triassic, 252 Ma) with the K–Pg dinosaur extinction (66 Ma).", "back": "Permian–Triassic (~90–96% marine species lost) was triggered by massive Siberian Traps flood basalt warming/anoxia; K–Pg (~76% species) followed the Chicxulub iridium-rich impactor!", "hint": "Siberian volcanism vs Chicxulub asteroid", "formula_or_smiles": "252 Ma (Biggest) | 66 Ma (Dino/Iridium)"},
    {"id": "earth-srs-24", "unit_id": "el6-deeptime", "topic": "Great Oxidation Event (~2.4 Ga)", "difficulty": "easy", "card_type": "Deep Time", "front": "How did Cyanobacteria cause both Earth's first mass extinction AND multicellular animal oxygen fuel?", "back": "Splitting water via oxygenic photosynthesis flooded anaerobic seas with toxic O₂ around 2.4 Ga (rusting oceans into Banded Iron Formations) before sparking complex aerobic respiration!", "hint": "Photosynthetic O₂ rusted iron & poisoned anaerobes", "formula_or_smiles": "2.4 Ga Cyanobacteria → O₂ + BIF"},
]

EARTHLIFE_CONSTANTS: list[dict[str, str]] = [
    {"name": "Age of Earth / Origin of Life (LUCA)", "value": "4.54 Ga / ~3.8–4.0 Ga", "meaning": "Liquid oceans & prebiotic chemistry arose swiftly within ~0.5 billion years of planetary accretion."},
    {"name": "Total Solar Irradiance (S₀)", "value": "1,361 W/m² (Earth orbit)", "meaning": "After geometry (/4) & α=0.30 reflection, 238 W/m² enters Earth's radiative energy budget."},
    {"name": "Natural Greenhouse Offset", "value": "+33.0°C (−18.3°C → +14.7°C)", "meaning": "Atmospheric IR opacity raises Earth solidly above water's freezing threshold."},
    {"name": "CO₂ Doubling Radiative Forcing", "value": "+3.71 W/m² (ECS ≈ +2.5–4.0°C)", "meaning": "Each doubling of atmospheric CO₂ traps ~3.7 W/m² via ΔF = 5.35 ln(C/C₀)."},
    {"name": "Big Five Extinctions", "value": "444, 372, 252, 201, 66 Ma", "meaning": "Permian–Triassic (252 Ma) killed ~90%+ marine life; K–Pg (66 Ma) cleared non-avian dinosaurs."},
]

EARTHLIFE_PARADOXES: list[dict[str, str]] = [
    {"title": "Faint Young Sun Paradox", "paradox": "Solar physics proves the young Sun 4.0 Ga ago was ~25–30% dimmer—so Earth should have been permanently frozen solid when early life & liquid oceans already existed!", "resolution": "Early anoxic atmospheres held super-dense CO₂/CH₄ greenhouse blankets keeping ocean temperatures liquid despite weak sunlight."},
    {"title": "Paradox of the Plankton", "paradox": "Why do thousands of phytoplankton species coexist stably in uniform ocean water when Gause's Exclusion Principle predicts ONE winner?", "resolution": "Seasonal upwelling, ocean turbulence, grazing viruses, and micronutrient patches constantly reset equilibrium before single species can monopolize."},
    {"title": "Snowball Earth Escape Mystery", "paradox": "Once global ice reflects >60% sunlight, solar power alone can NEVER melt a frozen Snowball Earth—how did life escape 635 Ma ago?", "resolution": "Ice halted rock weathering while volcanoes kept emitting CO₂ for millions of years until extreme greenhouse levels broke the ice-albedo lock abruptly!"},
    {"title": "Red Queen Coevolutionary Race", "paradox": "If natural selection improves adaptation every generation, why don't extinction probabilities drop toward zero in older lineages?", "resolution": "Because parasites, predators & rivals also evolve! Every species must run constantly just to stay in the same relative fitness spot ('Red Queen Effect')."},
]

EARTHLIFE_PIONEERS: list[dict[str, str]] = [
    {"id": "darwin_wallace", "name": "Charles Darwin & Alfred Russel Wallace", "era": "1858–1859", "tradition": "Natural Selection", "core_idea": "Independently discovered descent with modification driven by differential survival without teleological purpose."},
    {"id": "fisher_wright_haldane", "name": "Fisher, Wright & Haldane", "era": "1920s–1930s", "tradition": "Modern Evolutionary Synthesis", "core_idea": "Unified discrete Mendelian genes with continuous Darwinian mathematics, selection coefficients & stochastic genetic drift."},
    {"id": "maynard_smith", "name": "John Maynard Smith", "era": "1920–2004", "tradition": "Evolutionary Game Theory", "core_idea": "Formulated Evolutionarily Stable Strategies (ESS), proving animal conflict mixes Hawks and Doves mathematically."},
    {"id": "wegener", "name": "Alfred Wegener", "era": "1880–1930", "tradition": "Continental Drift", "core_idea": "Synthesized coastline geometry, fossils & paleoclimate belts into Pangaea decades before seafloor magnetic tectonics vindicated him."},
    {"id": "arrhenius_keeling", "name": "Svante Arrhenius & Charles Keeling", "era": "1896 / 1958", "tradition": "Quantitative Climate Science", "core_idea": "Arrhenius first computed logarithmic CO₂ warming; Keeling's Mauna Loa curve measured Earth's seasonal breathing & steady rise."},
]

EARTHLIFE_GLOSSARY: list[dict[str, str]] = [
    {"term": "Hardy–Weinberg Equilibrium", "category": "Population Genetics", "intuition": "Inertial null baseline p²+2pq+q²=1 holding when selection, drift, mutation, migration & non-random mating are absent."},
    {"term": "Wright–Fisher Drift", "category": "Stochastic Evolution", "intuition": "Random allele-frequency fluctuations across finite 2N gene pools that overpower weak selection whenever |2Ns| < 1."},
    {"term": "ESS (Hawk–Dove)", "category": "Game Theory", "intuition": "Strategy equilibrium (p* = V/C) invincible against invasion by any rare mutant behavioral strategy."},
    {"term": "Trophic Cascade", "category": "Ecology", "intuition": "Indirect ecosystem reshaping triggered top-down when apex predators suppress herbivores and rescue plant communities."},
    {"term": "Planetary Albedo α", "category": "Climate Physics", "intuition": "Fraction of incoming solar radiation reflected straight back to space (~0.30 modern Earth vs ~0.62 Snowball ice)."},
    {"term": "Radiative Forcing ΔF", "category": "Climate Physics", "intuition": "Net top-of-atmosphere energy imbalance (W/m²) perturbed logarithmically by CO₂ via ΔF = 5.35 ln(C/C₀)."},
]

EARTHLIFE_LIBRARY: list[dict[str, str]] = [
    {"title": "On the Origin of Species", "author": "Charles Darwin", "category": "Foundational Classic", "why": "The master argument unifying artificial breeding, biogeography, fossils & homology under natural selection."},
    {"title": "The Selfish Gene", "author": "Richard Dawkins", "category": "Gene-Centric Logic", "why": "Makes kin altruism, extended phenotypes & Maynard Smith's Hawk–Dove ESS games crystal clear."},
    {"title": "Principles of Planetary Climate", "author": "Raymond T. Pierrehumbert", "category": "Quantitative Climate", "why": "From Stefan–Boltzmann radiative balance and runaway greenhouses to Snowball Earth carbonate thermostats."},
    {"title": "Wonderful Life / The Sixth Extinction", "author": "S. J. Gould / Elizabeth Kolbert", "category": "Deep Time & Crises", "why": "Vivid syntheses of Cambrian body plans, contingency, asteroid impacts & modern biosphere dynamics."},
]


def get_full_earthlife_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "earthlife",
        "title": "Evolution, Ecology & Earth Systems",
        "subtitle": "Population Genetics, Wright–Fisher Drift, Hawk–Dove ESS, Trophic Cascades & Climate Physics",
        "units": EARTHLIFE_UNITS,
        "labs": EARTHLIFE_LABS,
        "quiz_questions": EARTHLIFE_QUIZ_QUESTIONS,
        "rubric_challenges": EARTHLIFE_RUBRIC_CHALLENGES,
        "srs_cards": EARTHLIFE_SRS_CARDS,
        "glossary": EARTHLIFE_GLOSSARY,
        "constants": EARTHLIFE_CONSTANTS,
        "paradoxes": EARTHLIFE_PARADOXES,
        "pioneers": EARTHLIFE_PIONEERS,
        "library": EARTHLIFE_LIBRARY,
    }
