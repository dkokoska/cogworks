import type { FamilyDiscovery } from "./loreCuriosity";

export interface GuidedTrackStop {
  factoryId: string;
  tab?: string;
  label: string;
  why: string;
}

export interface GuidedTrack {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  estimatedLabel: string;
  stops: GuidedTrackStop[];
  isCustom?: boolean;
}

export const ACTIVE_TRACK_KEY = "cogworks_active_track_v1";
export const TRACK_STOPS_KEY = "cogworks_track_stops_v1";
export const CUSTOM_TRACKS_KEY = "cogworks_custom_tracks_v1";

export const GUIDED_TRACKS: GuidedTrack[] = [
  {
    id: "from-calc-to-transformers",
    title: "From Calculus to Transformers",
    subtitle: "Trace how smooth slopes, dot products, and probability become modern LLMs & agent harnesses.",
    accent: "#6366f1",
    estimatedLabel: "6 stops · AI Math Spine",
    stops: [
      {
        factoryId: "calculus",
        tab: "gradient-lab",
        label: "2D Contour Gradient Descent",
        why: "Watch partial derivatives point downhill along valley contours—literally how neural nets learn weights.",
      },
      {
        factoryId: "linalg",
        tab: "dot-lab",
        label: "Dot Product & Cosine Similarity",
        why: "See how Query · Key projections measure semantic closeness inside attention heads.",
      },
      {
        factoryId: "probstats",
        tab: "bayes-lab",
        label: "Bayes Base Rates & Softmax Odds",
        why: "Build intuition for calibrated priors, likelihoods, and converting raw logits into token probabilities.",
      },
      {
        factoryId: "ml",
        tab: "nn-playground",
        label: "2D Neural Net Boundary Painter",
        why: "Watch ReLU layers bend flat hyperplanes to solve non-linear XOR shapes.",
      },
      {
        factoryId: "llm",
        tab: "bpe-lab",
        label: "BPE Tokenizer & KV-Cache Lab",
        why: "Step through subword merges and trace why KV-cache memory scales linearly with context length.",
      },
      {
        factoryId: "agents",
        tab: "injection-lab",
        label: "Prompt-Injection Red-Team Arena",
        why: "Defend tool-calling agents against untrusted document hijacks using harness boundaries.",
      },
    ],
  },
  {
    id: "physics-reboot",
    title: "Physics Reboot: Apples to Black Holes",
    subtitle: "Relearn physics intuition from log scales and parabolic arcs to orbital slingshots, spectra, and harmonics.",
    accent: "#eab308",
    estimatedLabel: "6 stops · Classical -> Cosmos",
    stops: [
      {
        factoryId: "algebra",
        tab: "exp-log-lab",
        label: "Powers & Log-Scale Zoomer",
        why: "Master orders of magnitude, decibels, and inverse-square scaling ratios cleanly.",
      },
      {
        factoryId: "calculus",
        tab: "slope-lab",
        label: "Secant -> Tangent Derivative Zoomer",
        why: "Turn position vs. time into instantaneous velocity and acceleration.",
      },
      {
        factoryId: "physics",
        tab: "projectile-lab",
        label: "Projectile Kinematics & Gravity Worlds",
        why: "Decouple horizontal inertia from vertical freefall across Earth, Moon, and air drag.",
      },
      {
        factoryId: "em",
        tab: "field-lab",
        label: "Electromagnetism, Circuits & Optics",
        why: "Map Coulomb dipoles, tune RLC/Faraday coils & trap fiber-optic beams via TIR.",
      },
      {
        factoryId: "relativity",
        tab: "spacetime-lab",
        label: "Relativity, GPS & Particle Physics",
        why: "Scissor Minkowski cones, verify +38.7 μs/d GPS clock fixes & explore Fe-56 + 17 fields.",
      },
      {
        factoryId: "astro",
        tab: "orbit-lab",
        label: "Kepler Orbit & Slingshot Animator",
        why: "Stretch elliptical eccentricities and conserve angular momentum at perihelion.",
      },
      {
        factoryId: "quantum",
        tab: "double-slit",
        label: "Single-Photon Double-Slit Simulator",
        why: "Discover why firing single quanta one-by-one still builds wave interference.",
      },
      {
        factoryId: "music",
        tab: "wave-lab",
        label: "Harmonic Overtone & Standing Waves",
        why: "Hear the exact same standing-wave integer boundary physics as quantized guitar strings.",
      },
    ],
  },
  {
    id: "game-dev-sprint",
    title: "Game Dev & UE5 Craft Sprint",
    subtitle: "Everything powering 60 Hz frame pacing, crisp jump feel, spatial trees, and multiplayer netcode.",
    accent: "#f43f5e",
    estimatedLabel: "6 stops · Playable Systems",
    stops: [
      {
        factoryId: "linalg",
        tab: "dot-lab",
        label: "Stealth FOV Cones & Dot Projections",
        why: "Compute guard sightlines, surface normals, and bounce vectors with a single dot product.",
      },
      {
        factoryId: "physics",
        tab: "projectile-lab",
        label: "Ballistics, Impulse & Drag Curves",
        why: "Feel why tuned gravity multipliers and discrete integration step sizes change movement crispness.",
      },
      {
        factoryId: "systems",
        tab: "cache-lab",
        label: "CPU Cache Lines & SoA Memory Race",
        why: "Keep 60 Hz frames under 16.6 ms by avoiding random heap pointer chasing.",
      },
      {
        factoryId: "algorithms",
        tab: "bigo-lab",
        label: "Big-O Curves & Spatial Pruning",
        why: "See why quadratic actor loops collapse as entity count rises—and how trees save your frame budget.",
      },
      {
        factoryId: "gamedesign",
        tab: "pacing-lab",
        label: "Level Flow & Pacing Curve Sketcher",
        why: "Balance tension beats, coyote time forgiveness, and reward pacing without fatigue.",
      },
      {
        factoryId: "gameeng",
        tab: "quadtree-lab",
        label: "Quadtree Broadphase & NavMesh Lab",
        why: "Drop O(n²) collision checks 15× using live spatial partitioning.",
      },
    ],
  },
  {
    id: "molecules-to-medicine",
    title: "Molecules to Medicine",
    subtitle: "Follow atomic electrons from gas pistons and curved arrows into folded proteins and kitchen crusts.",
    accent: "#10b981",
    estimatedLabel: "6 stops · Living Chemistry",
    stops: [
      {
        factoryId: "genchem",
        tab: "gas-lab",
        label: "Live Gas-Laws Piston & Maxwell Speeds",
        why: "Connect molecular collisions, temperature, and periodic electronegativity.",
      },
      {
        factoryId: "orgo",
        tab: "retro-lab",
        label: "Curved Arrows & Retrosynthesis Builder",
        why: "Build carbon skeletons with SN2 inversion, nucleophiles, and stereoselective steps.",
      },
      {
        factoryId: "cellbio",
        tab: "atp-lab",
        label: "Mitochondrial ATP Proton Turbine",
        why: "Watch living cells turn oxygen gradients into rotary ~32 ATP synthesis.",
      },
      {
        factoryId: "biochem",
        tab: "fold-lab",
        label: "2D Hydrophobic Protein-Folder Toy",
        why: "Mutate polar/nonpolar residues and watch polypeptides collapse inside water vs. lipid membranes.",
      },
      {
        factoryId: "culinary",
        tab: "steak-lab",
        label: "2D Steak & Maillard Heat-Diffusion Sim",
        why: "Apply Fourier diffusion, acid-base brightness, and Maillard browning at the stove.",
      },
      {
        factoryId: "deepdive",
        label: "Frontier Dossier: Protein Folding",
        why: "See how AlphaFold and physical thermodynamics converge on Levinthal's paradox.",
      },
    ],
  },
  {
    id: "security-internet-architect",
    title: "Internet & Security Architect",
    subtitle: "From TCP congestion windows and stack pointers to live packet defense and CISO trade-offs.",
    accent: "#f59e0b",
    estimatedLabel: "5 stops · Network -> CISO",
    stops: [
      {
        factoryId: "networking",
        tab: "handshake-lab",
        label: "TCP Handshake & AIMD Congestion Lab",
        why: "Trace SYN-ACK ladders, DNS lookups, and CIDR longest-prefix routing tables.",
      },
      {
        factoryId: "systems",
        tab: "memory-lab",
        label: "Stack Frames vs Heap Pointers",
        why: "Understand why buffer boundaries and dangling pointers create real exploit primitives.",
      },
      {
        factoryId: "logic",
        tab: "truth-lab",
        label: "Boolean Invariants & Contrapositives",
        why: "Prove firewall policies, fail-closed guards, and De Morgan access conditions rigorously.",
      },
      {
        factoryId: "cyber",
        tab: "packet-lab",
        label: "Live Packet & Firewall Arena",
        why: "Defend HTTPS against SYN floods and catch JWT/SQLi flaws in real time.",
      },
      {
        factoryId: "cissp",
        label: "CISSP Mastery & CISO Manager Lens",
        why: "Elevate packet-level instincts into governance, risk quantification, and adaptive CAT practice.",
      },
    ],
  },
  {
    id: "clear-thinker-polymath",
    title: "Clear Thinker & Systems Strategist",
    subtitle: "Weave feedback loops, causal logic, Bayes calibration, cognitive limits, incentives, pre-mortems & Feynman clarity into one workflow.",
    accent: "#14b8a6",
    estimatedLabel: "8 stops · How to Think Lattice",
    stops: [
      {
        factoryId: "systhink",
        tab: "stocks-lab",
        label: "Stocks, Delays & Bullwhip Dynamics",
        why: "Spot why bathtub inertia and delayed reporting trigger overshoot before cranking KPI gain.",
      },
      {
        factoryId: "systhink",
        tab: "archetype-lab",
        label: "System Archetypes & Custom Loop Builder",
        why: "Detect Shifting the Burden, Tragedy of the Commons, and Reinforcing vs Balancing loops.",
      },
      {
        factoryId: "logic",
        tab: "causal-lab",
        label: "Causal DAG Fork vs Collider Explorer",
        why: "Separate genuine causal pathways from spurious confounders and Simpson inversions.",
      },
      {
        factoryId: "probstats",
        tab: "bayes-lab",
        label: "1,000-Dot Bayes Base-Rate Grid",
        why: "Stop false positives from fooling intuition when base rates are small.",
      },
      {
        factoryId: "cogpsych",
        tab: "chunking-lab",
        label: "4-Slot Working Memory & Biases",
        why: "Work with human ~4-chunk limits and prospect-theory loss aversion rather than fighting them.",
      },
      {
        factoryId: "economics",
        tab: "gametheory-lab",
        label: "Iterated Prisoner's Dilemma & Incentives",
        why: "Test cooperation, Goodhart's Law, and credible incentives over repeated rounds.",
      },
      {
        factoryId: "systhink",
        tab: "ripples-lab",
        label: "2nd/3rd-Order Ripple & Leverage Audit",
        why: "Predict adaptive blowback, check Chesterton's Fence, and climb Meadows' 12 Leverage Points.",
      },
      {
        factoryId: "decision",
        label: "Decision Forge & Feynman Verification",
        why: "Stress-test your final move with Steelman arguments, Pre-Mortems, Bayesian EV & plain-words teach-back.",
      },
    ],
  },
  {
    id: "worldviews-mind-society",
    title: "Worldviews, Mind & Moral Systems",
    subtitle: "Connect formal logic, cognitive neuroscience, economic trust games, and 16 religious & secular worldviews.",
    accent: "#fbbf24",
    estimatedLabel: "6 stops · Culture & Mind",
    stops: [
      {
        factoryId: "logic",
        tab: "truth-lab",
        label: "Propositional Logic & Counterfactuals",
        why: "Build the deductive toolkit needed for Aquinas, Maimonides & Nāgārjuna's Tetralemma.",
      },
      {
        factoryId: "cogpsych",
        tab: "chunking-lab",
        label: "Predictive Brain & Habit Systems",
        why: "Understand attention limits, DMN chatter, and intuition vs reflective reasoning.",
      },
      {
        factoryId: "economics",
        tab: "gametheory-lab",
        label: "Cooperation & Free-Rider Dilemmas",
        why: "See how repeated interactions and shared commitments solve tragedy of the commons.",
      },
      {
        factoryId: "music",
        tab: "rhythm-lab",
        label: "Rhythmic Coupling & Group Cohesion",
        why: "Feel how synchronized pulse entrains groups from polyrhythmic circles to choral chants.",
      },
      {
        factoryId: "religion",
        tab: "framework-lab",
        label: "16-Worldview Matrix & Mind-Tech",
        why: "Compare global ethical overrides, costly signaling, and 0.1 Hz contemplative states.",
      },
      {
        factoryId: "philosophy",
        tab: "intuition-lab",
        label: "Global Philosophy & Intuition Engine",
        why: "Audit moral/mind contradictions, Quinean belief webs, Rawls' Veil & East–West canons.",
      },
      {
        factoryId: "decision",
        label: "Decision & Argument Forge",
        why: "Synthesize competing moral axioms inside real-world ethical and strategic decisions.",
      },
    ],
  },
  {
    id: "mcat-premed-path",
    title: "Pre-Med & Clinical Science",
    subtitle: "Four-year pre-med spine bridging Chemistry, Biochem, Cell/Mol Bio, Microbiology, Physiology, Neuro, Biostats/Sociology, Bioethics MMI & AMCAS Admissions Writing.",
    accent: "#14b8a6",
    estimatedLabel: "16 stops · MD Track",
    stops: [
      {
        factoryId: "genchem",
        tab: "titration-lab",
        label: "Buffers, pKa±1 & Thermodynamics",
        why: "Master Henderson-Hasselbalch ratios, electrochemistry & ΔG units tested on CPBS.",
      },
      {
        factoryId: "orgo",
        tab: "reaction-lab",
        label: "Acid-Base Separations & Stereochemistry",
        why: "Predict extraction pKa behavior, R/S handedness & IR carbonyl/OH peaks fast.",
      },
      {
        factoryId: "biochem",
        tab: "enzyme-lab",
        label: "Amino Acid pI & Lineweaver-Burk Kinetics",
        why: "Visual enzyme inhibition shifts & side-chain pKa charges drive half of BBLS.",
      },
      {
        factoryId: "cellbio",
        tab: "membrane-lab",
        label: "Membranes, Osmosis & Molecular Genetics",
        why: "Track osmotic shifts, Lac operon logic & Hardy-Weinberg alleles.",
      },
      {
        factoryId: "molbio",
        tab: "gel-lab",
        label: "SDS-PAGE Gels, Blots, PCR & CRISPR",
        why: "Deduce disulfide subunits, Western blots, restriction digests & RT-qPCR ΔΔCt.",
      },
      {
        factoryId: "molbio",
        tab: "micro-lab",
        label: "Pedigrees, Operons & Gram+/− Microbiology",
        why: "Eliminate pedigree modes fast and match bacterial/viral enzymes to selective drugs.",
      },
      {
        factoryId: "physiology",
        tab: "resp-renal-lab",
        label: "Cardio PV Loops, Bohr O₂ & Nephron ABG",
        why: "See Poiseuille r⁴ vascular flow, Bohr shifts, Winter's rule & MHC I/II live.",
      },
      {
        factoryId: "physics",
        tab: "mechanics-lab",
        label: "Forces, Energy & Poiseuille r⁴ Hemodynamics",
        why: "Connect fluid continuity & arterial pressure mechanics across CPBS.",
      },
      {
        factoryId: "em",
        tab: "optics-lab",
        label: "RC Membrane Time Constants & Thin Lenses",
        why: "Master τ = RC, diopters P = 1/f & Snell Total Internal Reflection.",
      },
      {
        factoryId: "neuro",
        tab: "neuron-lab",
        label: "Nernst Rest, Action Potentials & Synapses",
        why: "Solve hyperkalemic h-block, myelinated conduction & NMDA LTP cleanly.",
      },
      {
        factoryId: "cogpsych",
        tab: "forgetting-lab",
        label: "Memory Systems, Signal Detection & Bias",
        why: "Pair neuroendocrine HPA loops with PSBB research attrition & attribution checks.",
      },
      {
        factoryId: "socpub",
        tab: "biostats-lab",
        label: "Biostatistics, PPV Paradox & Epidemiology",
        why: "Master Sensitivity/PPV/NNT, RCT vs Case-Control designs, confounding & Kaplan-Meier survival.",
      },
      {
        factoryId: "socpub",
        tab: "lens-lab",
        label: "Sociology Lenses, SDOH & DSM-5 Cases",
        why: "Connect Functionalism/Conflict/Symbolic lenses, health equity & Piaget/Erikson/DSM-5 vignettes.",
      },
      {
        factoryId: "mcat",
        tab: "exam",
        label: "MCAT Mastery Studio (472–528 Simulator)",
        why: "Put every Lore foundation to work on timed AAMC passage mixes, CARS & live Peptide pI/mental math labs.",
      },
      {
        factoryId: "mcat",
        tab: "mmi",
        label: "AAMC PREview & Medical School MMI Station",
        why: "Practice 8-minute clinical bioethics dilemmas anchored in the 4 pillars (Autonomy, Beneficence, Non-Maleficence, Justice).",
      },
      {
        factoryId: "inkwell",
        tab: "rubrics",
        label: "Pre-Med · AMCAS Personal Statement & Secondary Rubrics",
        why: "Grade and polish Why Medicine narratives, Most Meaningful Experiences & biomedical abstracts with Inkwell's dedicated Pre-Med Admissions rubrics.",
      },
    ],
  },
  {
    id: "molecules-to-consciousness",
    title: "Molecules to Consciousness",
    subtitle: "Follow emergence from lipid membranes and enzyme fuel up through whole organs, action potentials, and philosophy of mind.",
    accent: "#06b6d4",
    estimatedLabel: "6 stops · Emergent Mind",
    stops: [
      {
        factoryId: "cellbio",
        tab: "membrane-lab",
        label: "Cell Membranes & Na⁺/K⁺ Pumps",
        why: "Start with phospholipid boundaries and ATP gradients keeping life out of equilibrium.",
      },
      {
        factoryId: "biochem",
        tab: "fold-lab",
        label: "Proteins, Receptors & Catalysts",
        why: "See how 20 amino acids fold into ion channels, hemoglobin & metabolic switches.",
      },
      {
        factoryId: "physiology",
        tab: "cardio-lab",
        label: "Whole-Body Organ Homeostasis",
        why: "Scale pumps and vessels into closed PV loops, Bohr gas exchange & HPA loops.",
      },
      {
        factoryId: "neuro",
        tab: "neuron-lab",
        label: "Hodgkin-Huxley Spikes & NMDA Memory",
        why: "Compute with 100 mV pulses, hyperpolarizing Cl⁻ brakes & H.M. lesion dissociations.",
      },
      {
        factoryId: "cogpsych",
        tab: "chunking-lab",
        label: "4-Slot Working Memory & Biases",
        why: "Inspect how billions of spiking synapses manifest as attention limits and heuristics.",
      },
      {
        factoryId: "philosophy",
        tab: "contract-mind-lab",
        label: "Consciousness, Qualia & Identity",
        why: "Confront Mary's Room, Functionalism & Parfit's continuity using empirical neuroscience.",
      },
    ],
  },
  {
    id: "dynamical-shannon-spine",
    title: "Dynamical Universe & Shannon Bits",
    subtitle: "Connect flowing Differential Equations, Chaos & Information Theory directly into LLMs, Quantum Qubits & Brains.",
    accent: "#f97316",
    estimatedLabel: "6 stops · Math Core",
    stops: [
      {
        factoryId: "calculus",
        tab: "slope-lab",
        label: "Instantaneous Rates & Tangents",
        why: "Turn changing slopes into the local vector arrows powering differential equations.",
      },
      {
        factoryId: "diffeq",
        tab: "phase-lab",
        label: "Phase Portraits, SIR & Lorenz Chaos",
        why: "Classify spirals vs saddles, cross 1 − 1/R₀ herd immunity & split twin chaotic wings.",
      },
      {
        factoryId: "infotheory",
        tab: "entropy-lab",
        label: "Shannon H(X), KL Divergence & Hamming",
        why: "Compress skewed data toward H(X), optimize Perplexity & self-heal corrupted wires.",
      },
      {
        factoryId: "llm",
        tab: "bpe-lab",
        label: "Transformers, Tokens & Cross-Entropy",
        why: "See BPE compression & KL-minimizing next-token prediction run directly inside AI.",
      },
      {
        factoryId: "quantum",
        tab: "circuit-lab",
        label: "Quantum States, Entropy & QEC",
        why: "Generalize Shannon bits & Hamming parity checks into superposition Bloch qubits.",
      },
      {
        factoryId: "neuro",
        tab: "neuron-lab",
        label: "4-ODE Hodgkin-Huxley Spikes",
        why: "Apply coupled nonlinear ODEs straight onto live biological spiking membranes.",
      },
    ],
  },
  {
    id: "silicon-to-biosphere",
    title: "Silicon Architectures to Living Earth Systems",
    subtitle: "Master the two foundational pillars bridging doped MOSFET silicon & pipelined CPUs cleanly with evolutionary popgen, ESS games & planetary climate.",
    accent: "#818cf8",
    estimatedLabel: "6 stops · Hardware & Earth",
    stops: [
      {
        factoryId: "logic",
        tab: "truth-lab",
        label: "Boolean Duality & Switching Foundations",
        why: "Connect symbolic Boolean negation directly to De Morgan universal NAND logic.",
      },
      {
        factoryId: "comporg",
        tab: "pipeline-lab",
        label: "CMOS Power, 4-Bit ALU & 5-Stage Pipeline",
        why: "Probe transistor switches, ALU signed overflow flags & EX→EX hazard bypassing.",
      },
      {
        factoryId: "systems",
        tab: "cache-lab",
        label: "L1 Cache Lines & Pointer Reality",
        why: "See pipelined CPUs hit 64B cache walls and AoS vs SoA locality limits in C++.",
      },
      {
        factoryId: "cellbio",
        tab: "punnett-lab",
        label: "Cellular Genetics & ATP Foundations",
        why: "Anchor chromosomal inheritance and photosynthesis before scaling to populations.",
      },
      {
        factoryId: "earthlife",
        tab: "climate-lab",
        label: "Wright–Fisher Drift, Hawk–Dove ESS & Climate",
        why: "Simulate 2Ns bottlenecks, Yellowstone wolf cascades & Stefan–Boltzmann Earth.",
      },
      {
        factoryId: "feynman",
        label: "Feynman Teach-Back Studio",
        why: "Explain Load-Use stalls, Hawk–Dove ESS, or Snowball albedo loops in plain English.",
      },
    ],
  },
  {
    id: "civilization-culture-spine",
    title: "Civilization, Law, Language & Architecture",
    subtitle: "Complete the human story from market incentives and constitutional safeguards to spoken grammars and soaring stone vaults.",
    accent: "#f43f5e",
    estimatedLabel: "6 stops · Society & Form",
    stops: [
      {
        factoryId: "economics",
        tab: "gametheory-lab",
        label: "Incentives, Externalities & Strategic Games",
        why: "Build game-theoretic payoffs and market intuition before analyzing voting rules & Coase bargains.",
      },
      {
        factoryId: "geopolitics",
        tab: "deterrence-lab",
        label: "Chokepoints, Empires & Treaties",
        why: "See how trade geometry and security dilemmas shape sovereign states across centuries.",
      },
      {
        factoryId: "lawhist",
        tab: "voting-lab",
        label: "Rule of Law, Arrow Cycles & Coase Friction",
        why: "Compare electoral rules, constitutional veto gates & 100-year inclusive institutional growth.",
      },
      {
        factoryId: "music",
        tab: "wave-lab",
        label: "Acoustic Overtones & Resonant Pipes",
        why: "Bridge musical standing waves into spoken vowel formants F1/F2.",
      },
      {
        factoryId: "lingart",
        tab: "visual-lab",
        label: "IPA Vowels, Syntax Trees & Gothic Arches",
        why: "Plot speech acoustics, split hierarchical syntax & shape pure-compression stone vaults.",
      },
      {
        factoryId: "rhetoric",
        tab: "argument-lab",
        label: "Toulmin Claims, Steelmanning & Clarity Cuts",
        why: "Turn institutional and legal evidence into crisp contestable theses and concise prose.",
      },
      {
        factoryId: "philosophy",
        tab: "contract-mind-lab",
        label: "Rawls' Veil & Global Philosophy",
        why: "Synthesize legal justice, human cognition, and linguistic meaning cleanly.",
      },
    ],
  },
  {
    id: "applied-craft",
    title: "Applied Engineering, Valuation & Systems Craft",
    subtitle: "Connect 3-statement DCF valuation, stress–strain propulsion turbines, and distributed system quorums in live Forge workshops.",
    accent: "#10b981",
    estimatedLabel: "4 stops · Applied Craft Spine",
    stops: [
      {
        factoryId: "finlit",
        tab: "screener-lab",
        label: "Financial Literacy, ROIC Screens & Sizing",
        why: "Screen Quality Compounders vs Value Traps, read Form 4 filings & size downside risk strictly.",
      },
      {
        factoryId: "quantfin",
        tab: "dcf-lab",
        label: "3-Statement DCF, Black–Scholes & Markowitz",
        why: "Master cash valuation waterfalls, option Vega convexity & portfolio covariance.",
      },
      {
        factoryId: "matfluid",
        tab: "stress-lab",
        label: "Stress–Strain, Airfoil Stall & Carnot Turbines",
        why: "Bridge atomic crystal defects straight into aerodynamics and heat engines.",
      },
      {
        factoryId: "distsys",
        tab: "raft-lab",
        label: "Raft Consensus, Hash Rings & Tail Latency",
        why: "Design CP quorums, balanced virtual-node rings & fail-fast load shedding.",
      },
      {
        factoryId: "decision",
        tab: "forge",
        label: "Decision & Argument Forge",
        why: "Apply pre-mortems and expected value rigor across high-stakes engineering calls.",
      },
    ],
  },
  {
    id: "chem-phd-path",
    title: "Chemistry PhD & Research Spine",
    subtitle: "ACS-to-Qualifying-Exam spine spanning Multivariable Math, Quantum Mechanics, Gen/Organic Synthesis, Physical Chemistry, Inorganic & Organometallics, Analytical 2D NMR/HRMS/CV, Biochem & Oral Defense.",
    accent: "#f97316",
    estimatedLabel: "18 stops · Chem PhD Track",
    stops: [
      {
        factoryId: "calculus",
        tab: "slope-lab",
        label: "Multivariable Gradients & Exact Differentials",
        why: "Master partial derivatives and chain rules powering Maxwell thermodynamic identities.",
      },
      {
        factoryId: "linalg",
        tab: "matrix-lab",
        label: "Eigenvalues, Diagonalization & Secular Matrices",
        why: "Diagonalize Huckel Hamiltonians and molecular normal-mode Hessians.",
      },
      {
        factoryId: "quantum",
        tab: "wave-lab",
        label: "Wavefunctions, Harmonic Well & Variational Bound",
        why: "Connect discrete stationary energy eigenbases to quantum molecular orbitals.",
      },
      {
        factoryId: "genchem",
        tab: "gas-lab",
        label: "Gas Laws, Delta G & Buffer Thermodynamics",
        why: "Anchor fundamental equilibria and Nernst potentials cleanly.",
      },
      {
        factoryId: "orgo",
        tab: "reaction-lab",
        label: "Mechanisms, Stereochemistry & Spectroscopy",
        why: "Master curved-arrow reactivity, NMR/IR diagnostics & functional transformations.",
      },
      {
        factoryId: "orgo",
        tab: "physorg-lab",
        label: "Advanced PhysOrg: Hammett, Woodward-Hoffmann & KIEs",
        why: "Diagnose TS charge with sigma+/sigma-, orbital symmetry parity & Curtin-Hammett barriers.",
      },
      {
        factoryId: "pchem",
        tab: "statmech-lab",
        label: "P-Chem I: Partition Functions & Eyring TST",
        why: "Bridge q_rot/q_vib quantum freeze-out directly to macroscopic Cv, S & transition-state rates.",
      },
      {
        factoryId: "pchem",
        tab: "quantum-mo-lab",
        label: "P-Chem II: Huckel pi-MOs & Morse Anharmonicity",
        why: "Solve Frost circles (4n+2 vs 4n), Birge-Sponer dissociation & vertical Franck-Condon spectra.",
      },
      {
        factoryId: "pchem",
        tab: "phase-kinetics-lab",
        label: "P-Chem III: Binary Phase Lever Rule & Marcus Theory",
        why: "Analyze eutectic/azeotrope T-x tie-lines and cross into the Marcus Inverted Region.",
      },
      {
        factoryId: "inorg",
        tab: "symmetry-lab",
        label: "Inorganic I: Point Groups, Character Tables & CFT",
        why: "Diagnose IR/Raman Mutual Exclusion, spin crossover & Jahn-Teller distortions.",
      },
      {
        factoryId: "inorg",
        tab: "organomet-lab",
        label: "Inorganic II: 18-Electron Rule & Catalytic Cycles",
        why: "Count valence electrons & step through Suzuki, Wilkinson & Grubbs catalytic loops.",
      },
      {
        factoryId: "analyt",
        tab: "spec-lab",
        label: "Analytical I: 2D NMR & HRMS Elucidation",
        why: "Solve unknown structures with HSQC/HMBC cross-peaks, Nitrogen Rule parity & Cl/Br envelopes.",
      },
      {
        factoryId: "analyt",
        tab: "cv-lab",
        label: "Analytical II: Voltammetry, Van Deemter & Grubbs",
        why: "Interpret CV 59/n mV duck curves, Randles-Sevcik scaling & statistical calibration LOD/outliers.",
      },
      {
        factoryId: "biochem",
        tab: "enzyme-lab",
        label: "Enzyme Kinetics & Bioinorganic Catalysis",
        why: "Extend physical organic kinetics into biological allostery and active-site catalysis.",
      },
      {
        factoryId: "feynman",
        tab: "teach",
        label: "Committee Defense: Feynman Teach-Back Audit",
        why: "Stress-test your mechanistic and thermodynamic explanations for a 2nd-year oral qual committee.",
      },
      {
        factoryId: "chemqual",
        tab: "exam",
        label: "Chem PhD Written Quals (Broad Core & Track Mode)",
        why: "Benchmark Div I–IV qualifying proficiency with trap notes & live Lore jumps.",
      },
      {
        factoryId: "chemqual",
        tab: "oral",
        label: "2nd-Year Oral Committee Defense Arena",
        why: "Defend poisoning controls, Marcus barriers & NMR proof under professor follow-ups.",
      },
      {
        factoryId: "inkwell",
        tab: "grader",
        label: "Inkwell · Chem PhD Manuscript, NSF GRFP & ORP Calibration",
        why: "Grade your JACS drafts, GRFP fellowship aims & 2nd-year proposals on dedicated PhD rubrics.",
      },
    ],
  },
  {
    id: "frontier-living-systems",
    title: "Frontier Living Systems & Emergence",
    subtitle: "Trace how simple rules, reaction–diffusion fields, bioelectric circuits, and novelty-driven evolution bridge protocells, nervous systems, and adaptive complexity.",
    accent: "#34d399",
    estimatedLabel: "7 stops · Frontier Emergence",
    stops: [
      {
        factoryId: "cellbio",
        tab: "membrane-lab",
        label: "Cellular Compartments & Chemiosmotic Gradients",
        why: "See how phospholipid boundaries and ATP proton turbines maintain living far-from-equilibrium order.",
      },
      {
        factoryId: "diffeq",
        tab: "phase-lab",
        label: "Nonlinear Attractors & Coupled Dynamics",
        why: "Master spirals, saddles, and bifurcation thresholds that shape dynamic biological waves.",
      },
      {
        factoryId: "alife",
        tab: "lenia-lab",
        label: "Conway B3/S23 & Continuous Lenia Solitons",
        why: "Watch local neighbor rules and ring convolutions sustain motile autopoietic Orbium organisms.",
      },
      {
        factoryId: "alife",
        tab: "turing-lab",
        label: "Gray–Scott Turing Patterns & Mitosis",
        why: "Break uniform symmetry into dividing spots, coral, and zebra stripes with D_u > D_v diffusion.",
      },
      {
        factoryId: "alife",
        tab: "bioelectric-lab",
        label: "Bioelectric Planaria & Evolution Novelty Search",
        why: "Rewrite target anatomy cleanly via V_mem gap junctions and cross deceptive fitness valleys.",
      },
      {
        factoryId: "neuro",
        tab: "neuron-lab",
        label: "Excitable Membranes & Neural Scaling",
        why: "Trace how aneural bioelectric signaling evolved into fast Hodgkin–Huxley neural circuits.",
      },
      {
        factoryId: "deepdive",
        label: "Target Deep Dives: Origin of Life & Consciousness",
        why: "Connect autopoiesis, Eigen error bounds & Levin's Cognitive Light Cone straight into frontier dossiers.",
      },
    ],
  },
  {
    id: "waves-transforms-dsp",
    title: "Waves, Transforms & Digital Signal Processing",
    subtitle: "Follow oscillations from physical acoustics and O(N log N) divide-and-conquer butterflies into Nyquist sampling, Z-plane biquad filters, and Shannon capacity bounds.",
    accent: "#22d3ee",
    estimatedLabel: "6 stops · Signals & Transforms",
    stops: [
      {
        factoryId: "physics",
        tab: "labs",
        label: "Harmonic Oscillators, Resonance & Standing Waves",
        why: "Build physical intuition for phase, restoring forces, damping, and normal modes before entering frequency space.",
      },
      {
        factoryId: "music",
        tab: "wave-lab",
        label: "Acoustic Overtones, Timbre & Just Ratios",
        why: "Hear how integer overtone amplitudes sculpt vowel formants and instrument timbres.",
      },
      {
        factoryId: "algorithms",
        tab: "bigo-lab",
        label: "Divide-and-Conquer Symmetry to O(N log N)",
        why: "Connect recursive even/odd decomposition to the Cooley–Tukey FFT butterfly graph.",
      },
      {
        factoryId: "signals",
        tab: "fourier-lab",
        label: "Fourier Waterfall, Nyquist Aliasing & Windowing",
        why: "Synthesize harmonics, break f_s >= 2 f_max to watch phantom aliases fold back, and swap Hann vs. Blackman tapers.",
      },
      {
        factoryId: "signals",
        tab: "zplane-lab",
        label: "Z-Plane Pole–Zero Sculpting & 2D k-Space Surgery",
        why: "Push poles toward |z|=1 for resonance, notch hum on the unit circle, and erase 2D scanline stripes in k-space.",
      },
      {
        factoryId: "infotheory",
        tab: "entropy-lab",
        label: "Shannon Channel Capacity & Bandwidth SNR Limits",
        why: "Unite Fourier bandwidth B and noise variance sigma^2 into C = B log2(1 + S/N).",
      },
    ],
  },
  {
    id: "cybernetics-control-robotics",
    title: "Cybernetics, Feedback Control & Robotics",
    subtitle: "Follow negative feedback from classical differential equations and Z-plane dynamics into PID stability margins, Kalman belief fusion, CARE LQR & robot kinematics.",
    accent: "#f59e0b",
    estimatedLabel: "6 stops · Control & Autonomy",
    stops: [
      {
        factoryId: "diffeq",
        tab: "phase-lab",
        label: "Phase Portraits, Damping & Eigenvalue Decay",
        why: "See how complex eigenvalues s = −σ ± jω govern spiral stability and overshoot rates.",
      },
      {
        factoryId: "signals",
        tab: "zplane-lab",
        label: "Z-Plane Unit-Circle Poles & Bode Margins",
        why: "Connect discrete biquad filter stability |z| < 1 directly to continuous s-plane feedback margins.",
      },
      {
        factoryId: "control",
        tab: "pid-lab",
        label: "PID Hover, Windup Clamps & Upright Pendulums",
        why: "Balance unstable dynamics live, inject wind gusts, and eliminate steady-state droop cleanly.",
      },
      {
        factoryId: "control",
        tab: "locus-lab",
        label: "s-Plane Root Locus & Transport Delay Collapse",
        why: "Drive poles past Re(s) = 0 and measure how latency τ crushes Phase Margin and Delay Margin.",
      },
      {
        factoryId: "control",
        tab: "kalman-lab",
        label: "Kalman Sensor Fusion & Tunnel Blackout Corridors",
        why: "Combine drifting IMU kinematics with noisy GPS and watch ±2σ uncertainty grow during dropouts.",
      },
      {
        factoryId: "control",
        tab: "robotics-lab",
        label: "2-Link Robot Inverse Kinematics & CARE LQR",
        why: "Explore elbow branches, Jacobian singularities, and Q/R Riccati trajectory optimization.",
      },
    ],
  },
  {
    id: "complex-networks-phase-transitions",
    title: "Complex Networks, Criticality & Phase Transitions",
    subtitle: "Trace how graph shortcuts, scale-free hub variance, percolation cliffs, Kuramoto oscillator sync, and Ising spin fractals unify social, physical, and neural systems.",
    accent: "#ec4899",
    estimatedLabel: "6 stops · Networks & Criticality",
    stops: [
      {
        factoryId: "algorithms",
        tab: "dp-tree-lab",
        label: "Graph Traversals, BFS & Shortest Paths",
        why: "Master BFS hops and connected-component traversals before adding random Small-World bridges.",
      },
      {
        factoryId: "probstats",
        tab: "bayes-lab",
        label: "Bernoulli Densities & Heavy-Tail Variance",
        why: "Understand why diverging variance ⟨k²⟩ breaks average-based intuition.",
      },
      {
        factoryId: "networks",
        tab: "topology-lab",
        label: "Small Worlds & Targeted Hub Attack Fragility",
        why: "Compare Watts–Strogatz shortcuts against Barabási–Albert hubs under random crashes vs targeted hits.",
      },
      {
        factoryId: "networks",
        tab: "percolation-lab",
        label: "2D Percolation Tipping Points & Hub Vaccination",
        why: "Cross pc ≈ 0.593 spanning emergence and apply the Friendship Paradox to herd-shield epidemics.",
      },
      {
        factoryId: "networks",
        tab: "kuramoto-lab",
        label: "Kuramoto Swarm Sync & Ising Criticality",
        why: "Push coupled phase clocks past Kc and sweep Ising spin domains across Tc = 2.269.",
      },
      {
        factoryId: "alife",
        tab: "turing-lab",
        label: "Emergence, Turing Patterns & Collective Systems",
        why: "Connect topological criticality directly into reaction–diffusion morphogenesis and basal cognition.",
      },
    ],
  },
  {
    id: "bayesian-causal-active-inference",
    title: "Bayesian Minds, Causal Surgery & Active Inference",
    subtitle: "Trace uncertainty from Beta priors and KL bits to Hamiltonian Monte Carlo ridge gliding, Pearl do(X) counterfactuals, and Friston Expected Free Energy.",
    accent: "#818cf8",
    estimatedLabel: "6 stops · AI, Causality & Minds",
    stops: [
      {
        factoryId: "probstats",
        tab: "overview",
        label: "Bayes Base Rates & Conjugate Priors",
        why: "Ground belief revision and likelihood ratios before tackling high-dimensional posteriors.",
      },
      {
        factoryId: "infotheory",
        tab: "entropy-lab",
        label: "Shannon Surprise & KL Divergence",
        why: "Connect coding surprise and D_KL(q || p) straight into the Variational ELBO & Free Energy.",
      },
      {
        factoryId: "bayesian",
        tab: "mcmc-lab",
        label: "HMC Leapfrog Momentum vs. Random-Walk MH",
        why: "Watch symplectic gradient momentum glide around Neal's curved banana posterior.",
      },
      {
        factoryId: "bayesian",
        tab: "causal-lab",
        label: "Pearl do(X) Graph Surgery & Berkson Colliders",
        why: "Sever confounding backdoors while avoiding accidental collider-conditioning bias.",
      },
      {
        factoryId: "bayesian",
        tab: "activeinf-lab",
        label: "Expected Free Energy & Epistemic T-Maze Foraging",
        why: "See curiosity emerge naturally alongside pragmatic survival in a single EFE objective.",
      },
      {
        factoryId: "bayesian",
        tab: "bandits-lab",
        label: "Thompson Sampling & Non-Stationary Bandits",
        why: "Pit conjugate Beta posterior sampling against UCB1 and ε-greedy when rewards flip.",
      },
    ],
  },
  {
    id: "geometry-topology-knots",
    title: "Curved Spaces, Topological Invariants & Knot Theory",
    subtitle: "Follow smooth calculus and spacetime curvature into Euler's V−E+F = 2−2g, Gauss–Bonnet conservation, curved holonomy, DNA knot polynomials, and Persistent Homology.",
    accent: "#c084fc",
    estimatedLabel: "6 stops · Math, Geometry & Physics",
    stops: [
      {
        factoryId: "calculus",
        tab: "overview",
        label: "Derivatives, Tangent Planes & Surface Integrals",
        why: "Anchor local slope curvature and area integration before sweeping manifolds.",
      },
      {
        factoryId: "topology",
        tab: "euler-lab",
        label: "Euler Genus & Gauss–Bonnet Curvature Conservation",
        why: "Dent spheres into saddle pockets and prove total curvature ∬K dA holds pinned at 2πχ.",
      },
      {
        factoryId: "topology",
        tab: "holonomy-lab",
        label: "Spherical, Flat & Poincaré Hyperbolic Holonomy",
        why: "Carry vectors around geodesic triangles to watch curvature rotate arrows cleanly.",
      },
      {
        factoryId: "relativity",
        tab: "gravity-lab",
        label: "Curved Spacetime Geodesics & Gravity",
        why: "Extend 2D Gaussian curvature directly into Einstein geodesic light bending.",
      },
      {
        factoryId: "topology",
        tab: "knots-lab",
        label: "Knot Chirality, Reidemeister Moves & Jones V(t)",
        why: "Prove right-handed trefoils resist mirror reflection cleanly while R1 twists cancel out.",
      },
      {
        factoryId: "topology",
        tab: "tda-lab",
        label: "Vietoris–Rips Filtrations & Persistent Homology",
        why: "Extract invariant Betti loops (β₀, β₁) straight out of noisy point clouds.",
      },
    ],
  },
  {
    id: "quantum-circuits-qec-crypto",
    title: "Quantum Circuits, Algorithms & Post-Quantum Crypto",
    subtitle: "Follow single-qubit interference and linear algebra into Bell CHSH nonlocality, O(√N) Grover amplification, Stabilizer error correction, and BB84 quantum key distribution.",
    accent: "#2dd4bf",
    estimatedLabel: "6 stops · Quantum CS & Crypto",
    stops: [
      {
        factoryId: "quantum",
        tab: "circuit-lab",
        label: "Single-Qubit Spinors, Interference & Bloch Waves",
        why: "Ground complex probability amplitudes and phase before adding CNOT couplers.",
      },
      {
        factoryId: "qcomp",
        tab: "circuit-lab",
        label: "Bell Circuits, Entanglement Entropy & CHSH",
        why: "Watch H + CNOT smash the classical 2.0 Bell ceiling up to 2√2.",
      },
      {
        factoryId: "qcomp",
        tab: "grover-lab",
        label: "Grover Phase Amplification & Over-Rotation",
        why: "See oracle flips peak at k=3 on N=16 and oscillate downward when over-iterated.",
      },
      {
        factoryId: "qcomp",
        tab: "qec-lab",
        label: "Stabilizer Parity Syndromes & Shor 9-Qubit QEC",
        why: "Repair arbitrary Pauli X/Z/Y faults below threshold without violating No-Cloning.",
      },
      {
        factoryId: "qcomp",
        tab: "bb84-lab",
        label: "BB84 Photon Key Exchange & Eve QBER Alarms",
        why: "Detect active wiretappers automatically past the 11% Shor–Preskill bound.",
      },
      {
        factoryId: "cyber",
        tab: "crypto-lab",
        label: "Classical RSA/ECC & Post-Quantum Lattices",
        why: "Pair physical BB84 security with classical Shor-resistant ML-KEM cryptography.",
      },
    ],
  },
  {
    id: "rl-games-worldmodels-alignment",
    title: "Reinforcement Learning, Optimal Control & AI Alignment",
    subtitle: "Connect Bellman dynamic programming and LQR feedback control through TD cliff paradoxes, AlphaZero PUCT search, Dreamer world models, and KL-regularized RLHF alignment.",
    accent: "#f97316",
    estimatedLabel: "6 stops · AI Control & Games",
    stops: [
      {
        factoryId: "control",
        tab: "robotics-lab",
        label: "LQR Optimal Control & Receding-Horizon Feedback",
        why: "See deterministic quadratic value-to-go and gain synthesis before adding discrete stochastic slip.",
      },
      {
        factoryId: "rlworld",
        tab: "mdp-lab",
        label: "Bellman Value Iteration & Lava-Bridge Slip Detours",
        why: "Watch dynamic programming re-route from greedy shortcuts once noisy execution risk rises.",
      },
      {
        factoryId: "rlworld",
        tab: "cliff-lab",
        label: "Off-Policy Q-Learning vs. On-Policy SARSA Cliffs",
        why: "Compare bootstrapping optimism against ε-greedy exploration safety in classic TD control.",
      },
      {
        factoryId: "rlworld",
        tab: "mcts-lab",
        label: "AlphaZero MCTS PUCT Search Refutations",
        why: "Combine neural priors with lookahead rollouts to reject deceptive Trap A in favor of Move B.",
      },
      {
        factoryId: "rlworld",
        tab: "align-lab",
        label: "Goodhart Inverted-U & KL-Regularized RLHF",
        why: "Tame proxy reward hacking using KL divergence brakes β without erasing true alignment.",
      },
      {
        factoryId: "agents",
        tab: "eval-lab",
        label: "Agentic Evaluators & Safety Calibration",
        why: "Carry RLHF reward hygiene into real-world tool-calling LLM harnesses and benchmark graders.",
      },
    ],
  },
  {
    id: "modern-crypto-zkp-lattices",
    title: "Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices",
    subtitle: "Follow classical RSA and TLS key exchange through Elliptic Curve Diffie–Hellman, unconditional Shamir secret sharing, interactive Zero-Knowledge proofs, and quantum-resistant LWE lattices.",
    accent: "#e879f9",
    estimatedLabel: "6 stops · Crypto & ZK",
    stops: [
      {
        factoryId: "cyber",
        tab: "crypto-lab",
        label: "Classical Asymmetric RSA, Signatures & TLS Handshakes",
        why: "Ground public-key primitives, hash binding, and why factoring/discrete logs need tighter groups.",
      },
      {
        factoryId: "zkcrypto",
        tab: "ecc-lab",
        label: "Elliptic Curve ECDH Over F_97 & Cyclic Wrap",
        why: "See compact point addition lock matching Alice & Bob secrets cleanly while blocking brute force.",
      },
      {
        factoryId: "zkcrypto",
        tab: "shamir-lab",
        label: "Shamir Threshold Custody & Zero-Leakage Polynomials",
        why: "Compare exact Lagrange reconstruction at k shares against 3 rival parabolas at k−1.",
      },
      {
        factoryId: "zkcrypto",
        tab: "zkp-lab",
        label: "Zero-Knowledge 3-Coloring & Soundness Amplification",
        why: "Verify NP solutions in 40 rounds without revealing a single witness bit.",
      },
      {
        factoryId: "zkcrypto",
        tab: "lwe-lab",
        label: "LWE Goldilocks Noise & Babai Lattice Trapdoors",
        why: "Compare orthogonal trapdoor bases against skewed public bases resistant to quantum Fourier attacks.",
      },
      {
        factoryId: "qcomp",
        tab: "bb84-lab",
        label: "Quantum Shor Threats vs BB84 Photon Key Exchange",
        why: "Pair mathematical LWE / ML-KEM post-quantum schemes with physical quantum key distribution.",
      },
    ],
  },
  {
    id: "architecture-structures-urban-systems",
    title: "Structural Physics, Passive Envelopes & Resilient Cities",
    subtitle: "Connect classical mechanics and materials science through 2D truss load paths, counter-phase skyscraper seismic dampers, solar overhang thermodynamics, and Braess urban traffic equilibrium.",
    accent: "#fbbf24",
    estimatedLabel: "6 stops · Structures & Urban Craft",
    stops: [
      {
        factoryId: "physics",
        tab: "thermo-lab",
        label: "Static Equilibrium, Heat Capacity & Harmonic Waves",
        why: "Ground vector force balancing, conductive thermal inertia, and structural resonance.",
      },
      {
        factoryId: "architecture",
        tab: "truss-lab",
        label: "2D Warren Truss Statics & Depth-Ratio Leverage",
        why: "Watch flat girders overload past 240 kN while taller trusses slash internal axial stress.",
      },
      {
        factoryId: "architecture",
        tab: "seismic-lab",
        label: "Skyscraper Resonance, Taipei TMD & Base Isolation",
        why: "Split 25x resonant sway into two flat shoulders via counter-phase pendulum damping.",
      },
      {
        factoryId: "architecture",
        tab: "solar-lab",
        label: "Solstice Roof Overhangs & Thermal Mass Flywheels",
        why: "Capture 27° winter sun while shading 73° summer glare passively around 22–24°C.",
      },
      {
        factoryId: "architecture",
        tab: "braess-lab",
        label: "Braess's Paradox Traffic & Pigouvian Tolling",
        why: "Observe selfish routing slow peak commutes by +22.5 min and restore optimal flow.",
      },
      {
        factoryId: "systhink",
        tab: "leverage-lab",
        label: "Systemic Leverage Points & Induced-Demand Feedback",
        why: "Apply urban road diets, sponge-city retention, and structural redundancy across city scales.",
      },
    ],
  },
  {
    id: "pharmacology-dosing-immunology",
    title: "Molecular Medicine, PK/PD Dosing, Immunity & AMR",
    subtitle: "Follow a drug molecule from biochemistry binding and renal physiology into 72-hour sawtooth dosing windows, Hill antagonist curves, vaccine memory immunity & antibiotic stewardship.",
    accent: "#14b8a6",
    estimatedLabel: "6 stops · Pharmacology & Immunity",
    stops: [
      {
        factoryId: "biochem",
        tab: "enzyme-lab",
        label: "Enzyme Kinetics & Inhibitor Foundations",
        why: "Connect Michaelis–Menten Km shifts to clinical receptor agonists and antagonists.",
      },
      {
        factoryId: "physiology",
        tab: "cardio-lab",
        label: "Hemodynamics & Renal Filtration Clearance",
        why: "Ground vascular delivery & nephron GFR behind drug half-life and maintenance rates.",
      },
      {
        factoryId: "pharma",
        tab: "pk-lab",
        label: "72h PK Window, Loading Bolus & Renal Creep",
        why: "Enter the 12–25 mg/L MEC–MTC window at Hour 0 and adjust maintenance for CKD.",
      },
      {
        factoryId: "pharma",
        tab: "receptor-lab",
        label: "Hill Potency Shift vs Irreversible Ceiling",
        why: "Contrast surmountable competitive blockers against permanent Emax collapse.",
      },
      {
        factoryId: "pharma",
        tab: "immunity-lab",
        label: "Clonal Expansion & Vaccinated Memory Shield",
        why: "See pre-formed memory B-cells extinguish pathogens silently before symptoms start.",
      },
      {
        factoryId: "pharma",
        tab: "resistance-lab",
        label: "Mutant Selection Window & Dual Combo Cure",
        why: "Avoid Competitive Release superbugs and slam resistance shut via combination therapy.",
      },
    ],
  },
  {
    id: "visual-design-typography-color-optics",
    title: "Perceptual Color, Typography Grids & Camera Optics",
    subtitle: "Unite vision science, electromagnetic lens optics, and Swiss editorial craft—from OKLCH WCAG dark-mode contrast and 8px typographic rhythm to Gestalt pop-out and hyperfocal optics.",
    accent: "#f472b6",
    estimatedLabel: "6 stops · Color, Type & Optics",
    stops: [
      {
        factoryId: "em",
        tab: "optics-lab",
        label: "Thin-Lens Refraction & Wave Optics",
        why: "Anchor lens focal geometry before exploring f/N apertures and Circle of Confusion blur.",
      },
      {
        factoryId: "design",
        tab: "color-lab",
        label: "OKLCH vs HSL & WCAG 2.1 AAA Contrast",
        why: "Flatten perceptual brightness across hues and verify accessible dark/light ink contrast.",
      },
      {
        factoryId: "design",
        tab: "type-lab",
        label: "Modular Scales, 45–75 ch Measure & 8px Snaps",
        why: "Balance H1/Body contrast, reading rhythm, and +2% typographic overshoot cleanly.",
      },
      {
        factoryId: "design",
        tab: "gestalt-lab",
        label: "Gestalt Proximity, Common Region & Pop-Out",
        why: "Keep outer gaps >= 2x inner padding and accents <20% for sub-250 ms eye scanning.",
      },
      {
        factoryId: "design",
        tab: "optics-lab",
        label: "85mm Portrait Bokeh vs 24mm Hyperfocal",
        why: "Compute sharp foreground-to-infinity hyperfocal plains and entrance pupil bokeh ratios.",
      },
      {
        factoryId: "scoop",
        label: "Scoop Editorial Publishing Studio",
        why: "Apply measure columns, typographic hierarchy & page grid balance in real multi-page layouts.",
      },
    ],
  },
  {
    id: "geometry-trig-spatial-foundations",
    title: "Visual Geometry, Unit Circle Trig & Spatial Intuition",
    subtitle: "Build rock-solid spatial instincts from Euclidean triangles and Law of Cosines to rotating Unit-Circle phasors, conic orbits, 3D scaling, and multivariable calculus.",
    accent: "#38bdf8",
    estimatedLabel: "6 stops · Geometry to Vector Math",
    stops: [
      {
        factoryId: "algebra",
        tab: "balance-lab",
        label: "Ratios, Equations & Symbolic Scales",
        why: "Ground proportions and square roots before moving into geometric similarity and trig.",
      },
      {
        factoryId: "geometry",
        tab: "triangle-lab",
        label: "Triangle Rigidity & Law of Cosines",
        why: "See why triangles never fold and watch -2ab cos(C) pivot around 90° orthogonality.",
      },
      {
        factoryId: "geometry",
        tab: "unit-circle-lab",
        label: "Radians, ASTC Signs & Unrolled Sine Waves",
        why: "Turn wheel rotation directly into harmonic oscillation and tan(90°) slope asymptotes.",
      },
      {
        factoryId: "geometry",
        tab: "conics-lab",
        label: "Polar Conic Sections & Escape Velocity",
        why: "Sweep eccentricity e across circles, Kepler ellipses, parabolic dishes & hyperbolas.",
      },
      {
        factoryId: "linalg",
        tab: "matrix-lab",
        label: "2D Rotation Matrices & Dot Products",
        why: "Generalize Unit-Circle Euler rotations and Law of Cosines straight into linear algebra.",
      },
      {
        factoryId: "calculus",
        tab: "slope-lab",
        label: "Instantaneous Derivatives & Tangent Limits",
        why: "Turn tiny circular tangent triangles cleanly into calculus derivatives d(sin θ)/dθ = cos θ.",
      },
    ],
  },
  {
    id: "coding-foundations-to-systems",
    title: "Programming Foundations -> Algorithms & Systems Memory",
    subtitle: "Master execution state traces, heap aliasing, LIFO call stacks, memoization & data collection tradeoffs before scaling up into Big-O algorithms and C++ cache systems.",
    accent: "#10b981",
    estimatedLabel: "6 stops · Code Basics to Systems",
    stops: [
      {
        factoryId: "logic",
        tab: "truth-lab",
        label: "Formal Truth Tables & Conditional Rules",
        why: "Anchor logical AND/OR/NOT gates before applying short-circuit ordering in live programs.",
      },
      {
        factoryId: "coding",
        tab: "exec-lab",
        label: "Step-by-Step Traces & Reference Aliasing",
        why: "Watch variable bindings mutate over time and isolate shared mutable list references.",
      },
      {
        factoryId: "coding",
        tab: "stack-lab",
        label: "Call Stacks, Base Cases & Memoization",
        why: "Trace stack frame LIFO unwinding, catch overflow crashes & optimize Fibonacci subtrees.",
      },
      {
        factoryId: "coding",
        tab: "collections-lab",
        label: "Arrays vs Linked Lists vs Hash Maps",
        why: "Select O(1) index/hash structures over costly O(n) scans and array front-shifts.",
      },
      {
        factoryId: "algorithms",
        tab: "bigo-lab",
        label: "Asymptotic Big-O Curves & Dynamic Programming",
        why: "Scale memoized recursive intuition smoothly across full sorting, graph & DP tradeoffs.",
      },
      {
        factoryId: "systems",
        tab: "memory-lab",
        label: "Stack vs Heap Pointers & L1 Cache Strides",
        why: "See contiguous array memory and call-stack addresses operating natively at hardware speed.",
      },
    ],
  },
  {
    id: "geoscience-earth-plates-weather-climate",
    title: "Planetary Core -> Plate Tectonics, Storms & Climate Systems",
    subtitle: "Connect elastic waves and fluid rotation straight into tectonic trenches, 104° liquid core imaging, Coriolis rain shadows & Atlantic AMOC climate tipping.",
    accent: "#f97316",
    estimatedLabel: "6 stops · Core to Climate",
    stops: [
      {
        factoryId: "physics",
        tab: "waves-lab",
        label: "Body Waves, Resonance & Thermodynamics",
        why: "Ground compressional P-waves, transverse S-waves, and latent heat before scanning planetary shells.",
      },
      {
        factoryId: "geoscience",
        tab: "plate-lab",
        label: "Subduction Trenches & Himalayan Collisions",
        why: "Compare dense sinking ocean slabs against buoyant mountain uplifts and seafloor spreading.",
      },
      {
        factoryId: "geoscience",
        tab: "seismic-lab",
        label: "S−P Lag & 104° Liquid Core Shadow Zones",
        why: "Locate invisible epicenters and prove Earth holds a liquid outer core blocking shear waves.",
      },
      {
        factoryId: "geoscience",
        tab: "atmosphere-lab",
        label: "Coriolis Spin, Cyclones & Orographic Rain Shadows",
        why: "See why Equator storms stall at f=0 and coastal ranges dry warm leeward Chinook valleys.",
      },
      {
        factoryId: "geoscience",
        tab: "climate-lab",
        label: "CO₂ Forcing, Ice-Albedo & AMOC Conveyor",
        why: "Couple radiative greenhouse warmth, reflective polar ice & North Atlantic meltwater sinking.",
      },
      {
        factoryId: "earthlife",
        tab: "climate-lab",
        label: "Planetary Climate & Biosphere Feedbacks",
        why: "Link geophysical climate switches directly onward into planetary evolution and ecology.",
      },
    ],
  },
];

function notifyTrackChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cogworks:active-track-change"));
  }
}

export function getCustomTracks(): GuidedTrack[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_TRACKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((t): t is GuidedTrack => Boolean(t && typeof t.id === "string" && typeof t.title === "string" && Array.isArray(t.stops)))
      .map((t) => ({ ...t, isCustom: true }));
  } catch {
    return [];
  }
}

export function getAllTracks(): GuidedTrack[] {
  return [...getCustomTracks(), ...GUIDED_TRACKS];
}

export function saveCustomTrack(track: GuidedTrack): GuidedTrack[] {
  const existing = getCustomTracks().filter((t) => t.id !== track.id);
  const next: GuidedTrack[] = [{ ...track, isCustom: true }, ...existing];
  try {
    window.localStorage.setItem(CUSTOM_TRACKS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  notifyTrackChange();
  return next;
}

export function deleteCustomTrack(trackId: string): GuidedTrack[] {
  const next = getCustomTracks().filter((t) => t.id !== trackId);
  try {
    window.localStorage.setItem(CUSTOM_TRACKS_KEY, JSON.stringify(next));
    if (window.localStorage.getItem(ACTIVE_TRACK_KEY) === trackId) {
      window.localStorage.removeItem(ACTIVE_TRACK_KEY);
    }
  } catch {
    // ignore storage errors
  }
  notifyTrackChange();
  return next;
}

export function getActiveTrackId(): string | null {
  try {
    const val = window.localStorage.getItem(ACTIVE_TRACK_KEY);
    if (!val) return null;
    return getAllTracks().some((t) => t.id === val) ? val : null;
  } catch {
    return null;
  }
}

export function setActiveTrackId(id: string | null): void {
  try {
    if (!id) {
      window.localStorage.removeItem(ACTIVE_TRACK_KEY);
    } else {
      window.localStorage.setItem(ACTIVE_TRACK_KEY, id);
    }
  } catch {
    // ignore storage errors
  }
  notifyTrackChange();
}

export function getCompletedStopKeys(): string[] {
  try {
    const raw = window.localStorage.getItem(TRACK_STOPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function makeTrackStopKey(trackId: string, factoryId: string): string {
  return `${trackId}:${factoryId}`;
}

export function toggleStopComplete(trackId: string, factoryId: string): string[] {
  const key = makeTrackStopKey(trackId, factoryId);
  const current = getCompletedStopKeys();
  const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
  try {
    window.localStorage.setItem(TRACK_STOPS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  notifyTrackChange();
  return next;
}

export function clearTrackProgress(): void {
  try {
    window.localStorage.removeItem(ACTIVE_TRACK_KEY);
    window.localStorage.removeItem(TRACK_STOPS_KEY);
  } catch {
    // ignore storage errors
  }
  notifyTrackChange();
}

export function isTrackStopExplored(
  trackId: string,
  factoryId: string,
  discoveries: FamilyDiscovery[],
  completedKeys: string[]
): boolean {
  if (completedKeys.includes(makeTrackStopKey(trackId, factoryId))) return true;
  return discoveries.some((d) => d.factoryId === factoryId);
}
