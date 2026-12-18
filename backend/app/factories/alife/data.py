"""Curriculum units, experimental presets, atlas entries, quiz, rubrics & 36 SM-2 cards for Artificial Life, Morphogenesis & Emergence (alife)."""

from __future__ import annotations

from typing import Any

ALIFE_UNITS: list[dict[str, Any]] = [
    {
        "id": "al1-ca-rules",
        "code": "Unit 1",
        "title": "Cellular Automata & Emergence From Local Rules",
        "subtitle": "Conway's Life, Wolfram Classes, Langton's λ Parameter & Computation at the Edge of Chaos",
        "duration_min": 22,
        "accent": "#34d399",
        "description": (
            "Discover how purely local neighbor rules with zero central blueprint generate gliders, oscillators, "
            "Turing-complete logic gates (Conway B3/S23 & Rule 110), and why complex life-like structures cluster in the sharp phase transition between frozen order and thermal chaos."
        ),
        "key_concepts": [
            "Conway's Game of Life",
            "Langton's Lambda",
            "Edge of Chaos",
            "Emergent Gliders",
            "Rule 110 Universality",
        ],
    },
    {
        "id": "al2-lenia",
        "code": "Unit 2",
        "title": "Continuous Automata & Lenia Self-Maintaining Solitons",
        "subtitle": "Smooth Ring Kernels K(r), Gaussian Growth Curves G(u; μ, σ) & Dissipative Artificial Organisms",
        "duration_min": 24,
        "accent": "#06b6d4",
        "description": (
            "Extend discrete cellular automata into smooth space, continuous states [0, 1], and small time steps dt. "
            "Watch ring-shaped neighborhood convolutions K(r) and narrow Gaussian growth bands μ ± σ stabilize moving multicellular 'Orbium' gliders that repair minor damage."
        ),
        "key_concepts": [
            "Lenia Continuous CA",
            "Ring Kernel Convolution",
            "Gaussian Growth Band",
            "Dissipative Soliton",
            "Autopoiesis",
        ],
    },
    {
        "id": "al3-turing",
        "code": "Unit 3",
        "title": "Turing Patterns & Chemical Morphogenesis",
        "subtitle": "Local Activator / Long-Range Inhibitor PDEs, D_u vs D_v Separation & Gray–Scott (f, k) Morphospace",
        "duration_min": 24,
        "accent": "#14b8a6",
        "description": (
            "Unpack Alan Turing's 1952 paradox: diffusion normally smooths concentrations out, yet coupling a slow local activator "
            "with a fast long-range inhibitor destabilizes uniform chemistry into spots, zebra stripes, dividing cell mitosis, coral branches, and U-skate solitons."
        ),
        "key_concepts": [
            "Turing Instability",
            "Activator-Inhibitor",
            "Gray-Scott Feed/Kill",
            "Reaction-Diffusion PDE",
            "Symmetry Breaking",
        ],
    },
    {
        "id": "al4-bioelectric",
        "code": "Unit 4",
        "title": "Bioelectric Networks & Anatomical Morphospace",
        "subtitle": "Resting Membrane V_mem, Gap Junctions, Levin's Planarian Polarity & Non-Genetic Morphogenetic Memory",
        "duration_min": 25,
        "accent": "#8b5cf6",
        "description": (
            "Look beyond DNA sequences to the bioelectric software guiding tissue assembly. See how gap-junction-coupled resting potentials V_mem store target anatomical goal states—allowing temporary depolarization or octanol gap blocking to permanently flip wild-type planaria into stable two-headed worms across repeat cuts with 0% DNA edits."
        ),
        "key_concepts": [
            "Bioelectric V_mem",
            "Gap Junction Coupling",
            "Target Morphology",
            "Anatomical Morphospace",
            "Non-Genetic Memory",
        ],
    },
    {
        "id": "al5-evolution",
        "code": "Unit 5",
        "title": "Open-Ended Evolution, Rugged Landscapes & Novelty Search",
        "subtitle": "Deceptive Fitness Traps, Eigen's Error Threshold, Lehman–Stanley Novelty Search & MAP-Elites",
        "duration_min": 22,
        "accent": "#f59e0b",
        "description": (
            "Learn why greedy hill-climbing on objective fitness stalls inside deceptive local optima—and how rewarding behavioral novelty (k-NN distance in behavior space) or quality-diversity archives (MAP-Elites) discovers stepping-stone valleys that unlock open-ended complexity."
        ),
        "key_concepts": [
            "Deceptive Fitness Peak",
            "Novelty Search",
            "MAP-Elites Archive",
            "Eigen Error Threshold",
            "Open-Ended Evolution",
        ],
    },
    {
        "id": "al6-basal-cognition",
        "code": "Unit 6",
        "title": "Basal Cognition, Xenobots & Multi-Scale Intelligence",
        "subtitle": "Scale-Free Cognitive Light Cones, Cellular Competency, Autopoiesis & Embodied Synthetic Living Systems",
        "duration_min": 22,
        "accent": "#ec4899",
        "description": (
            "Synthesize artificial life and developmental biology: examine how frog skin cells self-assemble into kinematic-replicating Xenobots without evolutionary precedent, why biological systems act as nested problem-solvers at molecular, cellular, and anatomical scales, and how we define living agency."
        ),
        "key_concepts": [
            "Basal Cognition",
            "Xenobots & Anthrobots",
            "Cognitive Light Cone",
            "Multi-Scale Competency",
            "Synthetic Morphology",
        ],
    },
]

LENIA_PRESETS: list[dict[str, Any]] = [
    {
        "id": "conway_glider",
        "mode": "conway",
        "label": "Conway Glider Fleet (B3/S23)",
        "mu": 0.15,
        "sigma": 0.017,
        "dt": 0.1,
        "note": "Minimal 5-cell asymmetric glider translating diagonally across the discrete grid every 4 ticks.",
    },
    {
        "id": "conway_rpentomino",
        "mode": "conway",
        "label": "R-Pentomino Methuselah",
        "mu": 0.15,
        "sigma": 0.017,
        "dt": 0.1,
        "note": "Just 5 starter cells erupt into 1,103 generations of gliders, blinkers, and blocks before settling.",
    },
    {
        "id": "conway_gun",
        "mode": "conway",
        "label": "Gosper Glider Oscillator",
        "mu": 0.15,
        "sigma": 0.017,
        "dt": 0.1,
        "note": "Bounded collision feedback emitting periodic gliders—a concrete proof that finite local rules generate unbounded structures.",
    },
    {
        "id": "lenia_orbium",
        "mode": "lenia",
        "label": "Lenia Orbium Glider",
        "mu": 0.15,
        "sigma": 0.017,
        "dt": 0.1,
        "note": "Chan's iconic single-kernel asymmetric continuous soliton (mu=0.15, sigma=0.017) swimming smoothly without disintegrating.",
    },
    {
        "id": "lenia_geminium",
        "mode": "lenia",
        "label": "Lenia Geminium Pulser",
        "mu": 0.26,
        "sigma": 0.036,
        "dt": 0.12,
        "note": "Broader growth band (mu=0.26, sigma=0.036) favoring symmetric oscillating twin lobes and self-replicating rings.",
    },
    {
        "id": "lenia_hydro",
        "mode": "lenia",
        "label": "Lenia Hydrogeminium Swarm",
        "mu": 0.19,
        "sigma": 0.028,
        "dt": 0.1,
        "note": "Dynamic medium-band Lenia soup where droplets fuse, split, and orbit like protocells.",
    },
]

TURING_PRESETS: list[dict[str, Any]] = [
    {
        "id": "mitosis",
        "label": "Dividing Mitosis Drops",
        "feed_f": 0.0367,
        "kill_k": 0.0649,
        "d_u": 0.16,
        "d_v": 0.08,
        "note": "Spots grow until inhibitor scarcity pinches their center—reproducing like dividing single cells.",
    },
    {
        "id": "coral",
        "label": "Coral Reef Branching",
        "feed_f": 0.0545,
        "kill_k": 0.062,
        "d_u": 0.16,
        "d_v": 0.08,
        "note": "Fast feed rate lets expanding tips bifurcate repeatedly into dendritic coral mazes.",
    },
    {
        "id": "labyrinth",
        "label": "Zebra Labyrinth Stripes",
        "feed_f": 0.029,
        "kill_k": 0.057,
        "d_u": 0.16,
        "d_v": 0.08,
        "note": "Balanced feed/kill regime locking wavelength spacing into intertwined fingerprint ridges.",
    },
    {
        "id": "spots",
        "label": "Leopard Spotted Morph",
        "feed_f": 0.035,
        "kill_k": 0.065,
        "d_u": 0.16,
        "d_v": 0.08,
        "note": "Slightly higher kill rate isolates spots so they repel neighbors into hexagonal leopard spacing.",
    },
    {
        "id": "solitons",
        "label": "U-Skate Wandering Solitons",
        "feed_f": 0.062,
        "kill_k": 0.0609,
        "d_u": 0.16,
        "d_v": 0.08,
        "note": "Rare traveling pulses that bounce and collide in chemical morphospace without fading.",
    },
    {
        "id": "waves",
        "label": "Belousov-Zhabotinsky Waves",
        "feed_f": 0.014,
        "kill_k": 0.045,
        "d_u": 0.16,
        "d_v": 0.08,
        "note": "Excitable low-kill regime where chemical wavefronts sweep outward and collide without merging.",
    },
]

BIOELECTRIC_PRESETS: list[dict[str, Any]] = [
    {
        "id": "wild_type",
        "label": "Normal Wild-Type Regeneration",
        "cut_position": 0.5,
        "gap_junction_pct": 100,
        "tail_depolarize": False,
        "second_cut": False,
        "note": "Intact gap junctions read the smooth -20 mV head to -68 mV tail gradient and regrow a single head + tail.",
    },
    {
        "id": "two_head_gj",
        "label": "Gap-Junction Blocker (2-Headed Planarian)",
        "cut_position": 0.5,
        "gap_junction_pct": 12,
        "tail_depolarize": False,
        "second_cut": False,
        "note": "Transient octanol gap-junction blockade breaks long-range head-to-tail communication, letting both wound poles adopt a depolarized head setpoint.",
    },
    {
        "id": "tail_depol",
        "label": "Tail Ionophore Depolarization Override",
        "cut_position": 0.65,
        "gap_junction_pct": 95,
        "tail_depolarize": True,
        "second_cut": False,
        "note": "Forcing posterior cells toward -22 mV via H+/K+ ionophores overrides tail identity and induces an ectopic posterior head.",
    },
    {
        "id": "second_cut_memory",
        "label": "Second Amputation (Persistent Memory)",
        "cut_position": 0.5,
        "gap_junction_pct": 100,
        "tail_depolarize": False,
        "second_cut": True,
        "note": "Weeks later—with NO drugs and NO DNA mutation—re-cutting a two-headed worm regenerates TWO HEADS again from its altered bioelectric attractor!",
    },
]

EVOLUTION_PRESETS: list[dict[str, Any]] = [
    {
        "id": "objective_trap",
        "label": "Greedy Objective Trap (Local Optimum)",
        "search_mode": "objective",
        "mutation_rate": 0.08,
        "population_size": 36,
        "selection_pressure": 0.85,
        "note": "High selection on raw fitness pulls every individual up the nearby medium peak—stranding them away from the global optimum.",
    },
    {
        "id": "novelty_breakthrough",
        "label": "Novelty Search Valley Crossing",
        "search_mode": "novelty",
        "mutation_rate": 0.14,
        "population_size": 36,
        "selection_pressure": 0.65,
        "note": "Rewarding behavioral distance instead of raw score explores across the low-fitness moat and uncovers the hidden global summit.",
    },
    {
        "id": "hybrid_qd",
        "label": "Quality-Diversity (MAP-Elites Hybrid)",
        "search_mode": "hybrid",
        "mutation_rate": 0.12,
        "population_size": 40,
        "selection_pressure": 0.72,
        "note": "Blends behavioral niche diversity with local exploitation so pioneers keep crossing valleys while champions climb newly found peaks.",
    },
    {
        "id": "error_catastrophe",
        "label": "Mutation Error Catastrophe",
        "search_mode": "objective",
        "mutation_rate": 0.42,
        "population_size": 36,
        "selection_pressure": 0.65,
        "note": "Past Eigen's replication error threshold, offspring scatter faster than selection can preserve discoveries.",
    },
]

ALIFE_LABS: list[dict[str, Any]] = [
    {
        "id": "al-lab-1",
        "unit_id": "al1-ca-rules",
        "title": "Lab 1: Discrete Gliders & Edge of Chaos",
        "target_tab": "lenia-lab",
        "goal": "See how global moving structures and Turing computation emerge from strictly local neighbor counts.",
        "steps": [
            {
                "id": "al-1-s1",
                "title": "Launch the B3/S23 Conway Glider",
                "instruction": "Switch to Conway Life mode, load the Glider Fleet preset, and observe how 5 bits propagate diagonally without storing coordinates.",
                "intuition": "A glider is a traveling wave of births and deaths along its border—no velocity variable exists anywhere.",
                "takeaway": "Complex spatial transport can emerge purely from symmetric local birth/survival thresholds.",
                "action": {"tab": "lenia-lab", "caMode": "conway", "leniaPreset": "conway_glider"},
            },
            {
                "id": "al-1-s2",
                "title": "Trigger R-Pentomino Explosive Emergence",
                "instruction": "Load the R-Pentomino Methuselah preset and step through 40+ ticks as a tiny 5-cell spark produces gliders and stable oscillators.",
                "intuition": "Even tiny asymmetric perturbations erupt chaotically when the rule sits on the Class IV phase boundary.",
                "takeaway": "Small local seeds can unlock macroscopic structural diversity.",
                "action": {"tab": "lenia-lab", "caMode": "conway", "leniaPreset": "conway_rpentomino"},
            },
            {
                "id": "al-1-s3",
                "title": "Build a Bounded Glider Emitter",
                "instruction": "Run the Gosper Glider Oscillator to see periodic feedback emit unbounded mobile signals from simple binary rules.",
                "intuition": "Bounded oscillators feeding back on themselves generate infinite glider streams representing logical wires.",
                "takeaway": "Local cellular rules can support full Turing-universal computation.",
                "action": {"tab": "lenia-lab", "caMode": "conway", "leniaPreset": "conway_gun"},
            },
        ],
    },
    {
        "id": "al-lab-2",
        "unit_id": "al2-lenia",
        "title": "Lab 2: Continuous Lenia & Soliton Survival",
        "target_tab": "lenia-lab",
        "goal": "Smooth discrete bits into continuous ring convolutions K(r) and tune the narrow autopoietic growth window μ ± σ.",
        "steps": [
            {
                "id": "al-2-s1",
                "title": "Pilot a Continuous Lenia Orbium",
                "instruction": "Switch to Continuous Lenia and load Orbium (mu=0.15, sigma=0.017) to inspect its smooth ring kernel and asymmetric motility.",
                "intuition": "Orbium persists only through continuous dissipative turnover—growing at the leading arc while decaying at the tail.",
                "takeaway": "Autopoietic self-maintenance thrives inside a tight ring-density band.",
                "action": {"tab": "lenia-lab", "caMode": "lenia", "leniaPreset": "lenia_orbium"},
            },
            {
                "id": "al-2-s2",
                "title": "Collapse vs Explosion Across Growth μ",
                "instruction": "Sweep μ down toward 0.06 (starvation extinction) and up toward 0.34 (runaway overgrowth) to locate the narrow autopoietic band.",
                "intuition": "Push μ too far high and cells starve; make σ too broad and structure floods uniformly.",
                "takeaway": "Dissipative life balances precariously between starvation and explosion.",
                "action": {"tab": "lenia-lab", "caMode": "lenia"},
            },
            {
                "id": "al-2-s3",
                "title": "Test Hydrogeminium Self-Repair",
                "instruction": "Load Hydrogeminium Swarm and paint extra density on the canvas—watch droplets merge or re-bud smoothly instead of shattering.",
                "intuition": "Continuous attractors absorb noise gracefully by relaxing back toward stable ring curvature.",
                "takeaway": "Continuous media unlock fluid biological robustness rarely seen in brittle binary rules.",
                "action": {"tab": "lenia-lab", "caMode": "lenia", "leniaPreset": "lenia_hydro"},
            },
        ],
    },
    {
        "id": "al-lab-3",
        "unit_id": "al3-turing",
        "title": "Lab 3: Gray–Scott Turing Morphogenesis",
        "target_tab": "turing-lab",
        "goal": "Break spatial homogeneity using fast substrate diffusion vs slow autocatalysis across the Gray–Scott (f, k) phase diagram.",
        "steps": [
            {
                "id": "al-3-s1",
                "title": "Grow Dividing Mitosis Droplets",
                "instruction": "Run the Mitosis preset (f=0.0367, k=0.0649) and watch uniform circular spots elongate and pinch into daughters automatically.",
                "intuition": "As a spot widens, its core starves of nutrient U while its rim feasts—pinching one droplet cleanly in two.",
                "takeaway": "Cell-like fission can arise directly from reaction–diffusion starvation geometry.",
                "action": {"tab": "turing-lab", "turingPreset": "mitosis"},
            },
            {
                "id": "al-3-s2",
                "title": "Cross the (f, k) Phase Boundary to Coral & Stripes",
                "instruction": "Switch from Coral Growth to Labyrinth Stripes (or click directly on the (f, k) morphospace map) to see symmetry-breaking wavelengths shift.",
                "intuition": "Feed f and kill k control whether tips bifurcate into coral trees or lock into steady fingerprint ridges.",
                "takeaway": "Two scalar rate constants sweep smoothly through rich morphological species.",
                "action": {"tab": "turing-lab", "turingPreset": "labyrinth"},
            },
            {
                "id": "al-3-s3",
                "title": "Compare Leopard Spots vs U-Skate Solitons",
                "instruction": "Load Leopard Spots and U-Skate Solitons while painting new chemical seeds to witness dissipative persistence.",
                "intuition": "Even above the homogeneous saddle-node threshold, localized pulses propagate cleanly via autocatalytic excitability.",
                "takeaway": "Diffusion creates form whenever local self-activation pairs with long-range depletion.",
                "action": {"tab": "turing-lab", "turingPreset": "solitons"},
            },
        ],
    },
    {
        "id": "al-lab-4",
        "unit_id": "al4-bioelectric",
        "title": "Lab 4: Bioelectric Morphospace & Planaria Memory",
        "target_tab": "bioelectric-lab",
        "goal": "Manipulate gap-junction coupling and membrane potential V_mem to rewrite anatomical head/tail attractors with zero DNA mutations.",
        "steps": [
            {
                "id": "al-4-s1",
                "title": "Verify Wild-Type Head-to-Tail Gradient",
                "instruction": "Run Normal Wild-Type Regeneration and inspect the -20 mV anterior head pole grading smoothly into the -68 mV posterior tail.",
                "intuition": "Connexin/innexin gap junctions link cells into a continuous bioelectric cable storing head vs tail polarity.",
                "takeaway": "Depolarized poles signal head identity; hyperpolarized poles lock in tail identity.",
                "action": {"tab": "bioelectric-lab", "bioPreset": "wild_type"},
            },
            {
                "id": "al-4-s2",
                "title": "Induce a Two-Headed Planarian via Gap Blockade",
                "instruction": "Drop Gap-Junction Coupling down to 12% and regenerate—witness both anterior and posterior stumps converge on a head setpoint with 0% DNA edits.",
                "intuition": "Blocking electrical synapses isolates the tail wound so it forgets its posterior context and boots a second head.",
                "takeaway": "Anatomy compiles from physiological voltage circuits, not DNA coordinates alone.",
                "action": {"tab": "bioelectric-lab", "bioPreset": "two_head_gj"},
            },
            {
                "id": "al-4-s3",
                "title": "Prove Persistent Non-Genetic Attractor Memory",
                "instruction": "Restore 100% gap junctions and trigger 'Cut Regenerated Worm Again'—observe that the new two-headed voltage attractor re-executes permanently.",
                "intuition": "Just like flipping a circuit latch, the tissue remembers its rewritten two-head goal state across generations of cuts.",
                "takeaway": "Bioelectric networks carry heritable anatomical memory without touching the genome.",
                "action": {"tab": "bioelectric-lab", "bioPreset": "second_cut_memory"},
            },
        ],
    },
    {
        "id": "al-lab-5",
        "unit_id": "al5-evolution",
        "title": "Lab 5: Deceptive Traps & Novelty Search",
        "target_tab": "evolution-lab",
        "goal": "Diagnose deceptive local fitness peaks and escape low-scoring valleys using behavioral novelty and Quality-Diversity search.",
        "steps": [
            {
                "id": "al-5-s1",
                "title": "Stall Inside the Objective Fitness Trap",
                "instruction": "Run Objective-Only selection and watch the population climb rapidly onto the medium local peak—never crossing the valley.",
                "intuition": "Greedy objective scoring kills any pioneering mutant whose behavior drops into the valley toward a higher mountain.",
                "takeaway": "Optimizing the final score directly often prevents discovering deceptive stepping stones.",
                "action": {"tab": "evolution-lab", "evoPreset": "objective_trap"},
            },
            {
                "id": "al-5-s2",
                "title": "Cross the Valley With Novelty Search",
                "instruction": "Switch to Novelty Search (or Hybrid QD) and reset—watch explorers scatter across low-fitness valleys and discover the true global peak.",
                "intuition": "By rewarding behavioral distance rather than height, lineages fan across the entire landscape.",
                "takeaway": "Exploratory stepping stones outclimb premature objective greed on deceptive problems.",
                "action": {"tab": "evolution-lab", "evoPreset": "novelty_breakthrough"},
            },
            {
                "id": "al-5-s3",
                "title": "Trigger Eigen's Error Catastrophe",
                "instruction": "Push Mutation Rate past 0.35 in Objective mode and observe selection losing previously discovered peaks to stochastic noise.",
                "intuition": "When offspring mutate faster than selection can amplify fit parents, adaptive memory dissolves into noise.",
                "takeaway": "Maintainable complexity is strictly bounded by Eigen's replication error threshold.",
                "action": {"tab": "evolution-lab", "evoPreset": "error_catastrophe"},
            },
        ],
    },
    {
        "id": "al-lab-6",
        "unit_id": "al6-basal-cognition",
        "title": "Lab 6: Synthetic Morphology & Cognitive Light Cones",
        "target_tab": "bioelectric-lab",
        "goal": "Connect top-down bioelectric overrides and multi-scale competency to Xenobot behavioral plasticity and basal cognition.",
        "steps": [
            {
                "id": "al-6-s1",
                "title": "Override Posterior Polarity Directly",
                "instruction": "Enable Tail Depolarize (-22 mV) while gap junctions remain active to demonstrate how top-down bioelectric signals reprogram cellular collectives.",
                "intuition": "Directly injecting a voltage target coerces downstream stem cells into building a complete ectopic organ.",
                "takeaway": "Top-down physiological signals govern nested cellular hardware.",
                "action": {"tab": "bioelectric-lab", "bioPreset": "tail_depol"},
            },
            {
                "id": "al-6-s2",
                "title": "Sculpt a Custom Morphogenetic Barrier",
                "instruction": "In Evolution Landscape Lab, click on the canvas to carve a new stepping-stone ridge and watch Quality-Diversity agents colonize it.",
                "intuition": "MAP-Elites maintains elites in every behavioral niche simultaneously, adapting cleanly when new ridges open.",
                "takeaway": "Quality-Diversity turns evolutionary search into resilient multi-niche illumination.",
                "action": {"tab": "evolution-lab", "evoPreset": "hybrid_qd"},
            },
            {
                "id": "al-6-s3",
                "title": "Synthesize Multi-Scale Competency in Proving Grounds",
                "instruction": "Jump to Proving Grounds and complete a written challenge linking Turing wavelengths, bioelectric attractors, and basal cognition.",
                "intuition": "Life weaves Turing chemistry, bioelectric goal states, and evolutionary search into nested problem-solving scales.",
                "takeaway": "Unifying rules, physics, and goals demystifies both natural morphogenesis and Xenobots.",
                "action": {"tab": "drills", "unitId": "al6-basal-cognition"},
            },
        ],
    },
]

ALIFE_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "al_q1",
        "unit_id": "al1-ca-rules",
        "question": "Why does Langton's lambda (λ) parameter locate interesting life-like behavior in a narrow middle band rather than at λ ≈ 0.5?",
        "options": [
            "Very low λ freezes all activity quickly while high λ produces featureless thermal chaos; computation requires long-lived structures colliding without exploding.",
            "Cellular automata conserve total mass strictly only when λ equals 1/e.",
            "Gliders require continuous differential equations whenever λ exceeds 0.3.",
            "Grid boundaries reflect waves only inside Class IV rules.",
        ],
        "correct_index": 0,
        "explanation": "At low λ rules quickly collapse to fixed/periodic states (Class I/II); at high λ random flips overwrite memory immediately (Class III). Edge-of-chaos Class IV systems (e.g. Conway B3/S23, Rule 110) balance stability and signal transport.",
    },
    {
        "id": "al_q2",
        "unit_id": "al1-ca-rules",
        "question": "In Conway's Game of Life (B3/S23), a live cell with 4 live neighbors dies cleanly on the next tick. Which biological or physical phenomenon does rule S23 mirror?",
        "options": [
            "Overcrowding resource depletion vs. optimal cooperative survival (too sparse = isolation, too dense = starvation).",
            "Global centralized choreography coordinated from cell (0, 0).",
            "Purely linear superposition of waves.",
            "Irreversible thermal equilibrium after 1 generation.",
        ],
        "correct_index": 0,
        "explanation": "B3/S23 encodes underpopulation (<2), homeostasis (2–3), overpopulation (>3), and reproduction (exact 3 neighbors)—no central clock or coordinates exist anywhere.",
    },
    {
        "id": "al_q3",
        "unit_id": "al2-lenia",
        "question": "How does Lenia transform Conway's flickering discrete pixels into smooth gliding Orbium organisms?",
        "options": [
            "It replaces binary states and discrete 3×3 steps with continuous states [0, 1], smooth ring-shaped convolution kernels K(r), Gaussian growth mapping G(u; μ, σ), and small Euler time steps dt.",
            "It solves Navier–Stokes fluid turbulence on every pixel corner.",
            "It adds a neural network trained via backpropagation on real microorganisms.",
            "It enforces strict conservation of total cell density across the entire grid.",
        ],
        "correct_index": 0,
        "explanation": "Passing from discrete space/time/state to continuous convolution U = K * A and smooth update A(t+dt) = clip(A + dt·G(U)) creates stable dissipative solitons.",
    },
    {
        "id": "al_q4",
        "unit_id": "al2-lenia",
        "question": "What happens to a Lenia Orbium soliton when growth center μ is tuned far too high or σ is too wide?",
        "options": [
            "Too high μ starves boundary cells into extinction; overly wide σ removes selectivity so activity floods uniformly across space.",
            "The soliton always reverses direction smoothly.",
            "Discrete Conway gliders emerge automatically.",
            "Total biomass oscillates between exactly 2 and 3 pixels.",
        ],
        "correct_index": 0,
        "explanation": "Self-maintenance in Lenia lives inside a tight window where outer ring neighborhoods match μ ± σ just tightly enough to grow at the leading edge while decaying at the trailing tail.",
    },
    {
        "id": "al_q5",
        "unit_id": "al3-turing",
        "question": "What crucial physical condition allows Alan Turing's reaction–diffusion PDE to spontaneously form stripes and spots from an almost uniform soup?",
        "options": [
            "The short-range self-enhancing activator diffuses noticeably slower than the long-range inhibitor (D_inhibitor >> D_activator).",
            "Both chemicals must have identical diffusion coefficients D_u = D_v.",
            "External magnetic fields must pre-stamp every stripe coordinate.",
            "Diffusion coefficients must be negative.",
        ],
        "correct_index": 0,
        "explanation": "Slow local activation amplifies random fluctuations into peaks, while fast-diffusing inhibition spreads around each peak to suppress competing peaks nearby—locking in a characteristic Turing wavelength.",
    },
    {
        "id": "al_q6",
        "unit_id": "al3-turing",
        "question": "In the Gray–Scott model (∂U/∂t = D_u∇²U − UV² + f(1−U), ∂V/∂t = D_v∇²V + UV² − (f+k)V), what controls whether patterns divide like bacteria (mitosis) vs form static coral or vanish?",
        "options": [
            "The feed rate f replenishing substrate U and extra kill rate k draining autocatalyst V.",
            "Only the random number generator seed at t = 0.",
            "The physical width of the canvas in CSS pixels.",
            "Whether V initializes to negative concentrations.",
        ],
        "correct_index": 0,
        "explanation": "Sweeping the 2D (f, k) phase diagram walks across distinct morphological regimes: spots, cell-like mitosis, coral branching, labyrinths, and U-skate solitons.",
    },
    {
        "id": "al_q7",
        "unit_id": "al4-bioelectric",
        "question": "In Michael Levin's planarian experiments, briefly blocking gap junctions right after amputation yields a stable TWO-headed worm that keeps regenerating two heads on subsequent drug-free cuts. Why?",
        "options": [
            "Because the worm's anatomical target state is stored dynamically in a bioelectric network attractor across tissue—rewriting the voltage circuit changes morphology permanently with zero DNA mutations.",
            "Because octanol mutates Hox genes inside every neoblast stem cell.",
            "Because planaria lack any DNA repair enzymes.",
            "Because two-headed worms possess double the chromosome count.",
        ],
        "correct_index": 0,
        "explanation": "Sequencing confirms wild-type DNA stays untouched; altering bioelectric coupling shifts the physiological circuit into a new stable two-head attractor memory.",
    },
    {
        "id": "al_q8",
        "unit_id": "al4-bioelectric",
        "question": "Across multicellular epithelia, which macromolecular channels enable neighboring cells to share voltage V_mem and compute anatomical coordinates as a unified tissue?",
        "options": [
            "Gap junctions (connexin/innexin electrical synapses) coupling cytoplasm directly across cell membranes.",
            "Nuclear pore complexes exporting mRNA into blood plasma.",
            "Collagen fibers in extracellular bone.",
            "Bacterial flagellar motors.",
        ],
        "correct_index": 0,
        "explanation": "Gap junctions act as tunable voltage-gated resistors linking single cells into an integrated morphogenetic computational network.",
    },
    {
        "id": "al_q9",
        "unit_id": "al5-evolution",
        "question": "Why does Lehman & Stanley's Novelty Search often reach high-performing solutions on deceptive mazes and landscapes FASTER than optimizing the objective score directly?",
        "options": [
            "Because the objective function penalizes stepping stones that temporarily dip into low-scoring valleys, whereas rewarding novel behaviors explores through valleys onto hidden global peaks.",
            "Because Novelty Search computes exact analytical Hessians.",
            "Because Novelty Search eliminates all mutations.",
            "Because fitness landscapes are always convex with one peak.",
        ],
        "correct_index": 0,
        "explanation": "As Stanley & Lehman argue ('Why Greatness Cannot Be Planned'), deceptive problems punish premature objective greed; stepping stones look unlike the final goal.",
    },
    {
        "id": "al_q10",
        "unit_id": "al5-evolution",
        "question": "What triggers Manfred Eigen's Error Threshold (Error Catastrophe) in replicating evolutionary systems?",
        "options": [
            "When mutation probability per copied bit exceeds roughly 1/L (inverse genome length) relative to selection advantage, eroding fit templates faster than selection can amplify them.",
            "When mutation rate hits exactly zero.",
            "When population size grows infinitely large.",
            "When all individuals share identical fitness.",
        ],
        "correct_index": 0,
        "explanation": "Complex genomes cap their tolerable mutation rate near ~1/genome-length unless error-correcting polymerases or modular recombination protect core motifs.",
    },
    {
        "id": "al_q11",
        "unit_id": "al6-basal-cognition",
        "question": "What philosophical and biological surprise did Xenobots (living constructs built from genetically unedited Xenopus skin cells) reveal?",
        "options": [
            "Even without neurons or evolutionary selection for that shape, cellular collectives exhibit latent behavioral plasticity—swimming via cilia and even performing kinematic self-replication by corralling loose cells.",
            "Only vertebrate brains containing >10 million neurons can execute goal-directed repair.",
            "Skin cells require synthetic CRISPR DNA cassettes to move cilia.",
            "Multi-scale competency disappears once cells separate from the spinal cord.",
        ],
        "correct_index": 0,
        "explanation": "Xenobots demonstrate that genome sequence encodes cellular hardware competencies, while morphogenesis and collective behavior emerge dynamically when cells interact in novel configurations.",
    },
    {
        "id": "al_q12",
        "unit_id": "al6-basal-cognition",
        "question": "In Levin's 'Cognitive Light Cone' (TAME) framework, how do single cells, tissues, and whole organisms differ fundamentally?",
        "options": [
            "By the spatiotemporal scale of goal states they can sense, remember, and pursue—scaling up from single-cell homeostasis (μm/sec) to organ morphogenesis (cm/days) and animal cognition (meters/years).",
            "Only humans have goals; cells act purely as inert billiard balls.",
            "Light cones literally measure bioluminescent photon emission speed.",
            "Only organisms with kidneys occupy a cognitive light cone.",
        ],
        "correct_index": 0,
        "explanation": "Gap junctions and chemical gradients scale small cellular homeostatic loops upward into larger collective problem-solvers in anatomical morphospace.",
    },
]

ALIFE_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "al_rub1",
        "unit_id": "al1-ca-rules",
        "topic": "Explain Emergence Without a Blueprint",
        "prompt": "Using Conway's Game of Life (B3/S23) or Langton's λ, explain why global traveling structures like gliders emerge reliably from purely local rules—and why too little or too much activity destroys computation.",
        "rubric_criteria": [
            "Contrast purely local neighbor counting with centralized coordinates/blueprints",
            "Explain the narrow Edge-of-Chaos band between frozen Class I/II order and random Class III chaos",
            "Connect sustained gliders/oscillators to memory transmission and logic collisions",
        ],
        "model_answer": "Each cell reads only its 8 immediate neighbors with zero global map, yet B3/S23 balances sparse decay and crowded death right at a Class IV phase boundary. Low λ freezes structures prematurely while high λ scrambles state before signals propagate; the middle transition lets persistent gliders carry bits across space and interact reproducibly.",
    },
    {
        "id": "al_rub2",
        "unit_id": "al2-lenia",
        "topic": "From Discrete Pixels to Continuous Solitons in Lenia",
        "prompt": "Explain mathematically and intuitively how Lenia converts discrete Game of Life rules into self-repairing Orbium swimmers using K(r), G(u; μ, σ), and dt.",
        "rubric_criteria": [
            "Describe convolution U = K * A weighting a smooth ring-shaped neighborhood",
            "Explain Gaussian growth G(u; μ, σ) ∈ [-1, 1] creating growth at target shell density and decay outside it",
            "Identify how asymmetric ring sums plus small Euler step dt preserve coherent dissipative shapes",
        ],
        "model_answer": "Lenia replaces integer neighbor sums with a continuous ring-kernel convolution U = K * A and evaluates a bell-shaped growth function G(U; μ, σ) that adds density only when surrounding mass sits near μ ± σ. Advancing smoothly by A + dt·G(U) turns abrupt binary birth/death into a persistent asymmetric wavefront (Orbium) that flows continuously and heals small perturbations.",
    },
    {
        "id": "al_rub3",
        "unit_id": "al3-turing",
        "topic": "Why Diffusion Can Create Structure Instead of Erasing It",
        "prompt": "Normally diffusion flattens gradients out. Explain Alan Turing's 1952 mechanism showing why pairing a slow self-enhancing activator with a fast inhibitor breaks spatial symmetry into spots, stripes, and dividing Gray–Scott cells.",
        "rubric_criteria": [
            "State the core asymmetry: D_inhibitor >> D_activator (long-range inhibition, short-range activation)",
            "Trace how tiny noise peaks self-amplify locally while suppressing neighbors at a set wavelength",
            "Cite Gray–Scott feed (f) and kill (k) tuning shifting regimes between spots, mitosis, and coral labyrinths",
        ],
        "model_answer": "When an autocatalytic activator amplifies small noise fluctuations locally while producing a faster-diffusing inhibitor (D_v >> D_u), the inhibitor leaks outward ahead of the peak and suppresses competing peaks within a characteristic radius. That locks in a dominant spatial wavelength—producing stable cheetah spots, labyrinth stripes, or Gray–Scott dividing drops depending on nutrient feed f and drain k.",
    },
    {
        "id": "al_rub4",
        "unit_id": "al4-bioelectric",
        "topic": "Bioelectric Attractor Memory vs. DNA Hardware",
        "prompt": "Describe why a brief post-amputation gap-junction blocker produces two-headed planaria that CONTINUE regenerating two heads weeks later after drugs wash out—despite having wild-type DNA.",
        "rubric_criteria": [
            "Distinguish DNA (specifying ion-channel/gap-junction protein hardware) from physiological voltage software V_mem",
            "Explain how decoupling gap junctions lets both wound edges settle into depolarized anterior head polarity",
            "Account for second-cut persistence via attractor dynamics in the rewritten bioelectric circuit",
        ],
        "model_answer": "DNA specifies the cellular hardware (ion pumps, channels, and connexin gap junctions), not a rigid pixel-by-pixel anatomy map. Temporarily blocking gap junctions prevents the anterior head signal from hyperpolarizing the posterior wound; both ends settle into the stable 'head' V_mem attractor (~ -20 mV). Once gap junctions reopen, the tissue preserves that rewritten circuit state—so subsequent amputations re-read and regenerate the stored two-headed pattern indefinitely.",
    },
    {
        "id": "al_rub5",
        "unit_id": "al5-evolution",
        "topic": "Escaping Deceptive Optima via Novelty Search",
        "prompt": "Why does greedy objective optimization fail on rugged deceptive landscapes, and how do Novelty Search and MAP-Elites solve the stepping-stone problem?",
        "rubric_criteria": [
            "Explain deceptive local basins separated from higher optima by fitness valleys",
            "Define Novelty Search's behavioral k-NN distance metric instead of raw score",
            "Contrast pure novelty drift with Quality-Diversity (MAP-Elites) retaining top elites across diverse niches",
        ],
        "model_answer": "Deceptive landscapes surround dead-end local peaks with wide fitness valleys; greedy selection culls any mutant brave enough to step downhill into the valley. Novelty Search rewards behavioral uniqueness relative to an archive, letting lineages diffuse through low-scoring valleys to reach hidden global summits—while MAP-Elites combines exploration with local polishing inside every occupied behavioral niche.",
    },
    {
        "id": "al_rub6",
        "unit_id": "al6-basal-cognition",
        "topic": "Multi-Scale Competency & Xenobot Plasticity",
        "prompt": "How do Xenobots and Turing/Bioelectric models challenge pure gene-centric reductionism, and what does 'scaling the cognitive light cone' capture?",
        "rubric_criteria": [
            "Cite Xenobots built from normal Xenopus epithelial cells exhibiting novel motility & kinematic replication without evolutionary selection",
            "Explain multi-scale competency: cells solve physiological problems toward anatomical setpoints",
            "Define Cognitive Light Cone scaling from single-cell homeostasis up to tissue morphogenesis",
        ],
        "model_answer": "Xenobots show that identical unedited frog DNA builds radically different functional anatomies and behaviors when boundary constraints shift—because cells are agential subunits with innate problem-solving competencies, not passive bricks. Linking single cells via gap junctions expands their 'Cognitive Light Cone' from micrometer metabolic homeostasis to centimeter-scale organ construction and error-correcting regeneration.",
    },
]

ALIFE_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "1952 · Alan Turing — The Chemical Basis of Morphogenesis",
        "finding": "Proved two reacting, diffusing morphogens (D_inhibitor >> D_activator) spontaneously break symmetry into stationary spatial patterns.",
        "lesson": "Embryonic stripes, spots, and digits need no external coordinate grid—local chemical physics measures space intrinsically.",
    },
    {
        "title": "1970 · John Conway — Game of Life (B3/S23)",
        "finding": "Demonstrated universal Turing computation, gliders, and unbounded growth emerging from a 2-state grid with only 2 survival/birth thresholds.",
        "lesson": "Global agency and computation can arise purely bottom-up from stateless neighbor rules.",
    },
    {
        "title": "1972 · Maturana & Varela — Autopoiesis",
        "finding": "Defined living systems as self-producing networks that continuously regenerate their own membrane boundaries and internal reactions.",
        "lesson": "Life is defined less by static molecules than by closed organizational self-maintenance far from equilibrium.",
    },
    {
        "title": "1990 · Christopher Langton — Computation at the Edge of Chaos",
        "finding": "Parametrized CA rule space with λ, showing complex Class IV computation peaks cleanly along the phase transition between order and chaos.",
        "lesson": "Living complexity lives on the narrow knife-edge between rigid freezing and noisy evaporation.",
    },
    {
        "title": "1993 · Pearson / Gray–Scott — Complex Patterns in Simple Reaction",
        "finding": "Mapped the (f, k) phase diagram of two coupled cubic-autocatalytic species, uncovering replicating mitosis spots, coral, and wandering solitons.",
        "lesson": "Continuous tuning of just two dimensionless rate constants unlocks rich morphological speciation.",
    },
    {
        "title": "2011 · Lehman & Stanley — Abandoning Objectives (Novelty Search)",
        "finding": "Showed maze-navigating and bipedal agents evolved faster toward goals when rewarded solely for behavioral novelty rather than goal distance.",
        "lesson": "Greatness cannot be planned greedily when stepping stones require temporary drops in apparent score.",
    },
    {
        "title": "2014–2024 · Michael Levin — Bioelectric Planaria & Xenobots",
        "finding": "Rewrote planarian anatomical head/tail count stably via transient V_mem / gap-junction shifts with wild-type DNA, and created self-replicating Xenobots.",
        "lesson": "Morphological memory resides in physiological networks above the genome; DNA supplies hardware parts.",
    },
    {
        "title": "2019 · Bert Wang-Chak Chan — Lenia (Continuous Artificial Life)",
        "finding": "Generalized Conway's Life to smooth ring kernels, continuous time/states, and 400+ gliding, pulsating multicellular digital species.",
        "lesson": "Continuous symmetry reveals fluid, lifelike 'Orbium' creatures invisible inside discrete binary grids.",
    },
]

ALIFE_LIBRARY: list[dict[str, str]] = [
    {
        "title": "The Chemical Basis of Morphogenesis (1952)",
        "author": "Alan M. Turing",
        "category": "Foundational Paper",
        "why": "The landmark Phil. Trans. R. Soc. paper introducing reaction–diffusion instability cleanly from linearized PDEs.",
    },
    {
        "title": "Complexity: A Guided Tour",
        "author": "Melanie Mitchell",
        "category": "Core Synthesis",
        "why": "Santa Fe Institute classic weaving cellular automata, genetic algorithms, information, and biological emergence.",
    },
    {
        "title": "Why Greatness Cannot Be Planned",
        "author": "Kenneth O. Stanley & Joel Lehman",
        "category": "Evolutionary Search",
        "why": "Clear, iconoclastic case for Novelty Search, stepping stones, and why strict objectives trap open-ended discovery.",
    },
    {
        "title": "Lenia: Biology of Artificial Life",
        "author": "Bert Wang-Chak Chan",
        "category": "Artificial Life",
        "why": "Introduces continuous convolution kernels, Gaussian growth bands, and a taxonomy of synthetic continuous solitons.",
    },
    {
        "title": "Technological Approach to Mind Everywhere (TAME)",
        "author": "Michael Levin",
        "category": "Morphogenesis & Cognition",
        "why": "Formalizes Cognitive Light Cones, bioelectric morphospace, and multi-scale competency from single cells to synthetic organisms.",
    },
]

ALIFE_GLOSSARY: list[dict[str, str]] = [
    {"term": "Emergence", "definition": "Coherent macro-scale structures, behaviors, or computations arising from simple local interactions without central control."},
    {"term": "Cellular Automaton", "definition": "A lattice of cells whose states update simultaneously using strictly local neighborhood rules."},
    {"term": "Langton's Lambda (λ)", "definition": "Fraction of rule-table entries mapping to active states; complex Class IV behavior peaks near a narrow order–chaos transition."},
    {"term": "Lenia", "definition": "Continuous artificial life generalization of Conway's Life using continuous space/time, ring kernels K(r), and smooth growth curves G(u)."},
    {"term": "Dissipative Soliton", "definition": "Self-reinforcing wave packet or organism that stays intact by continuously importing free energy and balancing spread vs decay."},
    {"term": "Autopoiesis", "definition": "Self-producing organization in which a system continually regenerates the components and boundary that define it."},
    {"term": "Turing Instability", "definition": "Symmetry-breaking instability where a uniform chemical steady state destabilizes because an inhibitor diffuses far faster than its local activator."},
    {"term": "Gray–Scott Model", "definition": "Two-species autocatalytic reaction–diffusion PDE parameterized by feed rate f and kill rate k producing spots, mitosis, coral, and stripes."},
    {"term": "Morphogenesis", "definition": "The biological emergence of three-dimensional anatomical shape, polarity, and pattern from cells and physical gradients."},
    {"term": "Membrane Potential (V_mem)", "definition": "Voltage difference across a cell's plasma membrane (typically −10 to −90 mV); depolarized clusters signal head/proliferative states in planaria."},
    {"term": "Gap Junction", "definition": "Connexin/innexin protein channels linking adjacent cells' cytoplasm directly so tissues compute bioelectric target states collectively."},
    {"term": "Anatomical Morphospace", "definition": "The multi-dimensional state space of achievable tissue shapes and polarities navigable via bioelectric signals without altering DNA."},
    {"term": "Novelty Search", "definition": "Evolutionary algorithm rewarding behavioral uniqueness relative to past discoveries rather than proximity to a deceptive final objective."},
    {"term": "MAP-Elites", "definition": "Quality-Diversity grid storing the fittest solution discovered inside each distinct behavioral niche simultaneously."},
    {"term": "Error Catastrophe", "definition": "Loss of selectable genetic information when mutation rate exceeds Eigen's critical bound (~1/L)."},
    {"term": "Basal Cognition", "definition": "Goal-directed sensing, memory, and problem-solving present in aneural cells, microbes, and tissues prior to brains."},
    {"term": "Xenobot", "definition": "Programmable biobot self-assembled from genetically unedited Xenopus laevis skin/cardiac cells displaying novel cilia locomotion & kinematic replication."},
    {"term": "Cognitive Light Cone", "definition": "Spatiotemporal boundary of goals an agent can track and pursue—expanding as gap junctions bind individual cells into collective tissues."},
]

ALIFE_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "Qp0rCU49lMs",
        "title": "Michael Levin: Hidden Reality of Alien Intelligence & Biological Life",
        "channel": "Lex Fridman #486",
        "focus": "Bioelectric Morphospace, Planaria & Multi-Scale Intelligence",
    },
    {
        "youtube_id": "Z0TNfysTazc",
        "title": "Unveiling the Mind-Blowing Biotech of Regeneration: Michael Levin",
        "channel": "Curt Jaimungal",
        "focus": "Gap Junctions, Xenobots & Anatomical Memory",
    },
    {
        "youtube_id": "1kx8hcELyVw",
        "title": "Melanie Mitchell on Complexity, Analogy & What We Still Don't Know",
        "channel": "Santa Fe Institute",
        "focus": "Emergence, Complex Adaptive Systems & Edge of Chaos",
    },
    {
        "youtube_id": "gLcWfecmZhE",
        "title": "Why is Life the Way it Is? with Nick Lane",
        "channel": "The Royal Institution",
        "focus": "Origin-of-Life Proton Gradients & Autopoiesis",
    },
]

ALIFE_SRS_CARDS: list[dict[str, Any]] = [
    # Unit 1 — CA & Emergence
    {"id": "alife-srs-01", "unit_id": "al1-ca-rules", "topic": "Conway B3/S23 Rules", "difficulty": "core", "card_type": "concept", "front": "State the exact local survival and birth conditions of Conway's Game of Life (B3/S23).", "back": "A dead cell becomes alive if it has EXACTLY 3 live neighbors (B3). A live cell survives if it has 2 or 3 live neighbors (S23); <2 dies of isolation, >3 dies of overcrowding.", "hint": "Born on 3, Survives on 2 or 3.", "formula_or_smiles": "B3 / S23 (8 Moore neighbors)"},
    {"id": "alife-srs-02", "unit_id": "al1-ca-rules", "topic": "Emergent Gliders", "difficulty": "core", "card_type": "concept", "front": "Why do Conway Gliders prove global motion can exist without storing velocity vectors or central coordinates?", "back": "Gliders are stable phase-4 repeating asymmetries where birth and death along the perimeter shift the center of mass 1 diagonal cell every 4 ticks using only stateless neighbor counts.", "hint": "5 cells cycling through 4 symmetric phases.", "formula_or_smiles": "Glider speed = c / 4 diagonal"},
    {"id": "alife-srs-03", "unit_id": "al1-ca-rules", "topic": "Wolfram 4 CA Classes", "difficulty": "core", "card_type": "concept", "front": "Distinguish Wolfram's four Cellular Automaton classes (I, II, III, IV).", "back": "Class I: collapses to fixed uniform state. Class II: periodic static oscillators. Class III: random aperiodic chaos (e.g. Rule 30). Class IV: localized persistent interacting gliders capable of universal computation (e.g. Rule 110, Life).", "hint": "Class IV sits right between periodic II and chaotic III.", "formula_or_smiles": "I Fixed · II Periodic · III Chaos · IV Complex"},
    {"id": "alife-srs-04", "unit_id": "al1-ca-rules", "topic": "Langton's Lambda", "difficulty": "deep", "card_type": "formula", "front": "What does Langton's λ parameter measure, and where do Class IV life-like systems cluster?", "back": "λ is the fraction of neighborhood configurations producing a non-quiescent state. Low λ freezes fast; high λ boils into Class III chaos. Class IV computation clusters cleanly at a sharp intermediate phase transition.", "hint": "Think edge of chaos between crystal and gas.", "formula_or_smiles": "λ = 1 − (quiescent entries / total table)"},
    {"id": "alife-srs-05", "unit_id": "al1-ca-rules", "topic": "Rule 110 Universality", "difficulty": "deep", "card_type": "concept", "front": "Why is 1D binary Elementary Rule 110 historically landmark in computability?", "back": "Matthew Cook proved Rule 110—just 8 three-bit lookup entries on a 1D line—is Turing-complete via colliding glider spaceships simulating cyclic tag systems.", "hint": "Simplest known universal 1D automaton.", "formula_or_smiles": "1D 3-neighbor lookup (2^3 = 8 bits)"},
    {"id": "alife-srs-06", "unit_id": "al1-ca-rules", "topic": "R-Pentomino Methuselah", "difficulty": "core", "card_type": "concept", "front": "What defines a 'Methuselah' pattern like the 5-cell R-Pentomino in Game of Life?", "back": "A tiny seed that expands chaotically for over 1,000 generations—shedding gliders and oscillators—before settling into stable still-lifes.", "hint": "Tiny initial seed, massive transient emergence.", "formula_or_smiles": "R-Pentomino: 5 cells -> settles @ gen 1103"},

    # Unit 2 — Lenia & Solitons
    {"id": "alife-srs-07", "unit_id": "al2-lenia", "topic": "Continuous Lenia Update", "difficulty": "core", "card_type": "formula", "front": "Write the continuous state-update equation for Lenia at small time step dt.", "back": "Convolve field A with normalized ring kernel K (U = K * A), evaluate smooth growth G(U; μ, σ) ∈ [-1, 1], and step A(t + dt) = clip(A + dt · G(K * A), 0, 1).", "hint": "Discrete integer sums become ring convolution + clipped Euler step.", "formula_or_smiles": "A(t+dt) = clip(A + dt · G(K * A), 0, 1)"},
    {"id": "alife-srs-08", "unit_id": "al2-lenia", "topic": "Gaussian Growth Curve", "difficulty": "core", "card_type": "formula", "front": "What shape and range does Lenia's growth mapping G(u; μ, σ) take?", "back": "G(u) = 2·exp(−(u − μ)² / (2σ²)) − 1, mapping U ∈ [0, 1] into [-1, +1]. It peaks at +1 when neighborhood potential u matches center μ and decays smoothly toward −1 outside μ ± σ.", "hint": "Rescaled Gaussian shifted to [-1, +1].", "formula_or_smiles": "G(u) = 2·exp(-(u-μ)^2 / (2σ^2)) - 1"},
    {"id": "alife-srs-09", "unit_id": "al2-lenia", "topic": "Ring Kernel K(r)", "difficulty": "core", "card_type": "concept", "front": "Why does Lenia weight a concentric ring around radius r/R ≈ 0.5 rather than a solid uniform disc?", "back": "A donut-like shell separates self-center density from surrounding neighbor activation, letting leading edges recruit new density while trailing wakes decay smoothly—enabling coherent swimming Orbium solitons.", "hint": "Self vs shell separation creates front-back gradients.", "formula_or_smiles": "K(r) ~ exp(-((r/R - 0.5)/w)^2)"},
    {"id": "alife-srs-10", "unit_id": "al2-lenia", "topic": "Dissipative Solitons", "difficulty": "deep", "card_type": "concept", "front": "Contrast a closed equilibrium crystal with a Lenia Orbium 'dissipative soliton'.", "back": "Equilibrium crystals survive by doing nothing; dissipative solitons persist ONLY through continuous metabolic turnover (constant birth at the leading arc and decay at the trailing tail).", "hint": "Like a candle flame or living cell staying steady via continuous flux.", "formula_or_smiles": "Flux in (growth > 0) == Flux out (decay < 0)"},
    {"id": "alife-srs-11", "unit_id": "al2-lenia", "topic": "Autopoiesis", "difficulty": "core", "card_type": "concept", "front": "Define Maturana & Varela's term 'autopoiesis' in one sentence.", "back": "A network of continuous processes that regenerates both the components and the boundary membrane that hold the network together as a coherent unit.", "hint": "Literally 'self-production' (auto + poiesis).", "formula_or_smiles": "Process -> Boundary -> Sustains Process"},
    {"id": "alife-srs-12", "unit_id": "al2-lenia", "topic": "Lenia Parameter Sensitivity", "difficulty": "core", "card_type": "trap", "front": "What happens in Lenia when growth band μ is pushed too high vs σ made too wide?", "back": "High μ starves sparse regions into immediate extinction; overly wide σ removes selectivity so density spreads out into uniform saturation or chaotic turbulence.", "hint": "Orbium life sits inside a tight sweet spot (~ μ=0.15, σ=0.017).", "formula_or_smiles": "μ too high -> die-off · σ too wide -> flood"},

    # Unit 3 — Turing & Gray-Scott
    {"id": "alife-srs-13", "unit_id": "al3-turing", "topic": "Turing Diffusion Paradox", "difficulty": "core", "card_type": "concept", "front": "How can passive chemical diffusion CREATE spatial stripes and spots instead of smoothing everything flat?", "back": "When a short-range autocatalytic activator diffuses slowly while an inhibitor diffuses MUCH faster (D_inhibitor >> D_activator), random local bumps amplify faster than they wash out while lateral inhibition suppresses neighboring bumps.", "hint": "Short-range excitation + long-range inhibition.", "formula_or_smiles": "D_inhibitor >> D_activator"},
    {"id": "alife-srs-14", "unit_id": "al3-turing", "topic": "Gray-Scott Equations", "difficulty": "deep", "card_type": "formula", "front": "Write the physical meaning of the UV² + f(1−U) and UV² − (f+k)V reaction terms in Gray–Scott.", "back": "Two autocatalyst molecules V react with nutrient U (U + 2V -> 3V at rate UV²). Fresh U enters at feed rate f·(1−U), while V drains continuously out of the tank at rate (f + k)·V.", "hint": "Cubic autocatalysis fed at rate f and killed at rate f + k.", "formula_or_smiles": "U + 2V -> 3V (rate U*V^2)"},
    {"id": "alife-srs-15", "unit_id": "al3-turing", "topic": "Diffusion Ratio D_u / D_v", "difficulty": "core", "card_type": "formula", "front": "Why must nutrient/inhibitor U diffuse roughly 2× faster than autocatalyst V (D_u / D_v ≈ 2) in Gray–Scott?", "back": "Wait—in Gray–Scott, U acts like the fast-diffusing substrate/inhibitor depletion halo around slow activator V! Fast diffusion replenishes far field U while starving nearby zones around a spot of V.", "hint": "V accumulates locally; surrounding U depletes broadly.", "formula_or_smiles": "Gray-Scott classic: D_u = 0.16, D_v = 0.08"},
    {"id": "alife-srs-16", "unit_id": "al3-turing", "topic": "Mitosis Pinch-Off", "difficulty": "core", "card_type": "concept", "front": "Mechanistically, why does a single spot divide into two daughter spots cleanly at Gray–Scott f ≈ 0.0367, k ≈ 0.0649?", "back": "As a V droplet grows large, center nutrient U gets depleted below survival while its rim still contacts fresh U—hollowing the core and pinching the ring into two separate dividing daughters.", "hint": "Substrate starvation at the center drives division.", "formula_or_smiles": "Mitosis: f=0.0367, k=0.0649"},
    {"id": "alife-srs-17", "unit_id": "al3-turing", "topic": "Turing Wavelength Scaling", "difficulty": "deep", "card_type": "concept", "front": "What sets the characteristic spacing (wavelength λ) of zebra stripes or pufferfish spots in Turing systems?", "back": "Wavelength scales cleanly as λ ∝ √(D · τ) from diffusion speeds and reaction kinetics—independent of overall tissue width, so wider embryos add MORE stripes rather than stretching stripe thickness proportionally.", "hint": "Intrinsic chemical ruler vs fixed embryo fraction.", "formula_or_smiles": "λ_Turing ~ sqrt(D / reaction_rate)"},
    {"id": "alife-srs-18", "unit_id": "al3-turing", "topic": "Saddle-Node Extinction Bound", "difficulty": "deep", "card_type": "formula", "front": "In Gray–Scott steady states, when does nontrivial catalyst persistence vanish via saddle-node collision?", "back": "Setting f(1−U) = UV² and UV² = (f+k)V gives discriminant Δ = 1 − 4(f+k)²/f. Whenever 4(f+k)² > f, no positive steady V survives and patterns collapse to U=1, V=0.", "hint": "Check discriminant 1 - 4(f+k)^2/f >= 0.", "formula_or_smiles": "Coexistence requires f >= 4(f + k)^2"},

    # Unit 4 — Bioelectric Morphospace
    {"id": "alife-srs-19", "unit_id": "al4-bioelectric", "topic": "Planarian V_mem Polarity", "difficulty": "core", "card_type": "concept", "front": "How do resting membrane potentials V_mem encode anterior head vs posterior tail identity in regenerating planaria?", "back": "Anterior tissues maintain relatively depolarized V_mem (~ −20 mV) while posterior tails stay strongly hyperpolarized (~ −65 to −70 mV), guiding wound stem cells toward head vs tail gene programs.", "hint": "Depolarized = Head; Hyperpolarized = Tail.", "formula_or_smiles": "Head ~ -20 mV | Tail ~ -68 mV"},
    {"id": "alife-srs-20", "unit_id": "al4-bioelectric", "topic": "Gap Junctions as Tissue Glue", "difficulty": "core", "card_type": "concept", "front": "Why does briefly blocking connexin/innexin gap junctions (e.g. with octanol) create two-headed flatworms?", "back": "Gap junctions electrically couple cells so the head pole informs distant wounds. Decoupling cells isolates the posterior wound, allowing it to default locally into an anterior depolarized head attractor.", "hint": "Isolated wounds lose long-range tail inhibition.", "formula_or_smiles": "GJ Block -> Decoupled Poles -> 2 Heads"},
    {"id": "alife-srs-21", "unit_id": "al4-bioelectric", "topic": "Permanent Bioelectric Memory", "difficulty": "core", "card_type": "trap", "front": "After transient octanol treatment creates a 2-headed worm, what happens if you amputate it weeks later in plain water?", "back": "It regenerates TWO HEADS again! Even with zero remaining drug and wild-type DNA, the altered bioelectric network acts as a stable physiological memory storing the new target morphology.", "hint": "Rewritten voltage attractor persists across re-cuts.", "formula_or_smiles": "0% DNA Edits -> 100% Persistent 2-Head"},
    {"id": "alife-srs-22", "unit_id": "al4-bioelectric", "topic": "DNA Hardware vs Bioelectric Software", "difficulty": "core", "card_type": "concept", "front": "Summarize Michael Levin's separation between genetic hardware and bioelectric software.", "back": "Genes encode molecular parts (ion pumps, channels, gap junctions); bioelectric circuits execute high-level anatomical setpoints, error correction, and shape-memory in morphospace.", "hint": "DNA builds transistors; bioelectricity runs the state machine.", "formula_or_smiles": "Genome = Parts List · V_mem = Attractor State"},
    {"id": "alife-srs-23", "unit_id": "al4-bioelectric", "topic": "Cryptic Worm Reset", "difficulty": "deep", "card_type": "concept", "front": "What is a 'cryptic worm' in planarian bioelectric experiments?", "back": "A physically normal 1-headed worm whose resting V_mem pattern was transiently shifted into a hidden intermediate voltage state—making it split stochastically between 1-headed and 2-headed daughters upon later cuts.", "hint": "Hidden voltage state invisible until injured.", "formula_or_smiles": "Normal Shape + Shifted V_mem = Cryptic Memory"},
    {"id": "alife-srs-24", "unit_id": "al4-bioelectric", "topic": "Ionophore Rescue", "difficulty": "core", "card_type": "concept", "front": "How can a two-headed worm's lineage be flipped cleanly BACK into normal 1-headed regeneration?", "back": "By briefly applying a hyperpolarizing proton-pump or potassium ionophore treatment at the posterior pole to drive its bioelectric circuit back into the normal head-tail attractor.", "hint": "Software bug fixed via voltage override, no CRISPR needed.", "formula_or_smiles": "Hyperpolarize Posterior -> Restores 1-Head"},

    # Unit 5 — Open-Ended Evolution
    {"id": "alife-srs-25", "unit_id": "al5-evolution", "topic": "Deceptive Fitness Valleys", "difficulty": "core", "card_type": "concept", "front": "Why do greedy hill-climbers and objective-only evolutionary runs stall on deceptive landscapes?", "back": "Higher summits often sit behind lower-fitness valleys (reorganizing a body plan or software architecture temporarily hurts performance), so greedy selection kills valley-crossing intermediates.", "hint": "Stepping stones often score worse before breaking through.", "formula_or_smiles": "Local Peak > Valley -> Blocks Global Peak"},
    {"id": "alife-srs-26", "unit_id": "al5-evolution", "topic": "Lehman-Stanley Novelty Search", "difficulty": "core", "card_type": "formula", "front": "How does Novelty Search score an individual instead of using task fitness?", "back": "It measures average distance in behavior space to the k-nearest neighbors across current population + historical novelty archive—directly rewarding unexplored behaviors.", "hint": "Compare behaviors, not objective rewards.", "formula_or_smiles": "novelty(x) = (1/k) * sum_{i=1..k} d(b(x), b(mu_i))"},
    {"id": "alife-srs-27", "unit_id": "al5-evolution", "topic": "MAP-Elites Quality-Diversity", "difficulty": "core", "card_type": "concept", "front": "What makes MAP-Elites ('illuminating' search) strictly stronger than pure novelty drift on high-dimensional tasks?", "back": "MAP-Elites discretizes behavioral descriptors into niche cells and keeps the highest-performing elite INSIDE every niche—combining broad behavioral exploration with fierce local optimization.", "hint": "Keep the best champion per behavioral bin.", "formula_or_smiles": "Grid[behavior_bin] <- argmax fitness"},
    {"id": "alife-srs-28", "unit_id": "al5-evolution", "topic": "Eigen Error Threshold", "difficulty": "deep", "card_type": "formula", "front": "State Manfred Eigen's replication Error Threshold governing maximum genome length L.", "back": "Error-free copying requires per-base error rate q << ln(σ)/L, where σ is selective superiority. Beyond critical mutation rate ~1/L, 'error catastrophe' melts master templates into random drift.", "hint": "Max maintainable bits scales inversely with mutation rate.", "formula_or_smiles": "L_max ~ ln(sigma) / mutation_rate"},
    {"id": "alife-srs-29", "unit_id": "al5-evolution", "topic": "Kauffman NK Landscapes", "difficulty": "deep", "card_type": "concept", "front": "How does raising epistasis coupling K in Kauffman's NK model reshape a fitness landscape?", "back": "At K=0, traits contribute independently giving 1 smooth global Fujiyama peak. Increasing epistatic coupling K fractures the surface into exponentially many rugged local peaks.", "hint": "Higher gene interdependence = more local traps.", "formula_or_smiles": "K=0 Smooth Single Peak · K=N-1 Maximally Rugged"},
    {"id": "alife-srs-30", "unit_id": "al5-evolution", "topic": "Open-Endedness Criteria", "difficulty": "core", "card_type": "concept", "front": "What separates genuinely open-ended artificial life from closed optimization?", "back": "Unbounded continuous generation of novel ecological niches, hierarchical abstractions, and increasing functional complexity rather than converging onto one fixed ceiling.", "hint": "Organisms invent new games for other organisms to play.", "formula_or_smiles": "Coevolution -> New Niches -> Unbounded Novelty"},

    # Unit 6 — Basal Cognition & Xenobots
    {"id": "alife-srs-31", "unit_id": "al6-basal-cognition", "topic": "Xenobot Plasticity", "difficulty": "core", "card_type": "concept", "front": "Why do Xenobots challenge strict 'DNA = organism shape' determinism?", "back": "Unedited frog epithelial cells removed from embryonic context reboot into motile, ciliated spherical swarms that navigate labyrinths and kinematically replicate—despite never existing as Xenobots in frog evolutionary history.", "hint": "100% frog genome, 0% tadpole anatomy.", "formula_or_smiles": "Wild-Type Genome + New Context -> Novel Biobot"},
    {"id": "alife-srs-32", "unit_id": "al6-basal-cognition", "topic": "Kinematic Self-Replication", "difficulty": "core", "card_type": "concept", "front": "How do C-shaped Xenobots replicate without cell division or DNA copying inside the bot itself?", "back": "By swimming through loose dissociated stem cells and mechanically sweeping/compacting hundreds of them inside their curved mouth geometry into coherent new daughter Xenobots!", "hint": "Von Neumann kinematic assembly vs molecular templating.", "formula_or_smiles": "Motile Sweep -> Piling -> Cohesive Daughter Bot"},
    {"id": "alife-srs-33", "unit_id": "al6-basal-cognition", "topic": "Cognitive Light Cone", "difficulty": "core", "card_type": "concept", "front": "Define the 'Cognitive Light Cone' size in multi-scale biology.", "back": "The maximum spatial radius and temporal horizon of goals an agent actively senses, tracks, and regulates—expanding smoothly from single-cell metabolism up to organ target morphology.", "hint": "Size of the biggest goal a collective cares about.", "formula_or_smiles": "Light Cone = max (Space x Time) Goal Radius"},
    {"id": "alife-srs-34", "unit_id": "al6-basal-cognition", "topic": "Cancer as Gap-Junction Shrinkage", "difficulty": "deep", "card_type": "concept", "front": "How does Levin's bioelectric model reinterpret oncogenesis at the tissue boundary?", "back": "Closing gap junctions shrinks a cell's Cognitive Light Cone back down from tissue-level anatomical goals to ancient single-cell amoeba proliferation—which can sometimes be normalized by restoring hyperpolarization and coupling without killing the cell.", "hint": "Defection from collective multicellular cooperation.", "formula_or_smiles": "Decoupled Cell -> Shrinks Goal Radius to Amoeba"},
    {"id": "alife-srs-35", "unit_id": "al6-basal-cognition", "topic": "Anatomical Compilers", "difficulty": "deep", "card_type": "concept", "front": "Why do transplanted tadpole eyes placed on a frog's tail STILL allow the tadpole to see?", "back": "Because cells exhibit competent modular routing: the ectopic eye sends optic axons into spinal cord pathways that the developing brain interprets functionally without hardcoded tail-eye DNA rules.", "hint": "Sub-modules execute local goals and integrate cleanly.", "formula_or_smiles": "Multi-Scale Competency -> Error-Tolerant Wiring"},
    {"id": "alife-srs-36", "unit_id": "al6-basal-cognition", "topic": "Anthrobots from Adult Tissue", "difficulty": "core", "card_type": "concept", "front": "What remarkable property did human tracheal Anthrobots demonstrate without genetic modification?", "back": "Adult human airway cells inverted cilia outward into self-motile biobots that spontaneously migrated across damaged neural scratches and promoted human neuron bridging repair.", "hint": "Human adult somatic plasticity without embryonic editing.", "formula_or_smiles": "Adult Airway Cells -> Self-Motile Bridges"},
]


def get_full_alife_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "alife",
        "title": "Artificial Life, Morphogenesis & Emergence",
        "subtitle": "Lenia Automata, Gray–Scott Turing Patterns, Bioelectric Morphospace & Open-Ended Evolution",
        "units": ALIFE_UNITS,
        "labs": ALIFE_LABS,
        "lenia_presets": LENIA_PRESETS,
        "turing_presets": TURING_PRESETS,
        "bioelectric_presets": BIOELECTRIC_PRESETS,
        "evolution_presets": EVOLUTION_PRESETS,
        "quiz_questions": ALIFE_QUIZ_QUESTIONS,
        "rubric_challenges": ALIFE_RUBRIC_CHALLENGES,
        "srs_cards": ALIFE_SRS_CARDS,
        "landmarks": ALIFE_LANDMARKS,
        "library": ALIFE_LIBRARY,
        "glossary": ALIFE_GLOSSARY,
        "related_videos": ALIFE_RELATED_VIDEOS,
    }
