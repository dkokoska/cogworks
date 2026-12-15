import embeddedRaw from "../standalone/embeddedData.json";
import { CURATED_DEEP_CONCEPTS } from "./conceptCatalog";
import studioGlossarySeed from "./studioGlossarySeed.json";

export interface ConceptEntry {
  id: string;
  term: string;
  category: string;
  explanation: string;
  rule?: string;
  factoryId?: string;
  tab?: string;
  aliases: string[];
}

export interface TextSegment {
  type: "text" | "concept";
  text: string;
  entry?: ConceptEntry;
}

const UNIVERSAL_DEEP_WORDS: Omit<ConceptEntry, "id">[] = [
  {
    term: "Asymptotic",
    category: "Universal Math",
    explanation: "Approaching a limit closer and closer without ever quite reaching it — great for diminishing-returns curves like armor mitigation.",
    rule: "f(x) -> L as x -> inf",
    aliases: ["asymptotically", "asymptote"],
  },
  {
    term: "Heuristic",
    category: "Algorithms",
    explanation: "An educated shortcut or rule of thumb that guides a search toward good answers fast when testing every possibility would take forever.",
    rule: "f(n) = g(n) + h(n)",
    aliases: ["heuristics", "admissible heuristic"],
  },
  {
    term: "Admissible",
    category: "Algorithms",
    explanation: "A search estimate that NEVER overstates the true remaining cost to the goal, guaranteeing A* still finds the optimal shortest route.",
    rule: "h(n) <= true_cost(n)",
    aliases: ["admissibility"],
  },
  {
    term: "Deterministic",
    category: "Systems & Seeds",
    explanation: "Given the exact same starting seed and inputs, the system produces the exact same output bit-for-bit every single time.",
    aliases: ["deterministically", "determinism"],
  },
  {
    term: "Stochastic",
    category: "Probability & ML",
    explanation: "Involving structured randomness — individual outcomes vary, yet the overall average follows predictable odds.",
    aliases: ["stochastically", "stochasticity"],
  },
  {
    term: "Orthogonal",
    category: "Vectors & Design",
    explanation: "At right angles (90 degrees) in geometry, or completely independent in system design so changing one knob does not break another.",
    rule: "dot(A, B) = 0",
    aliases: ["orthogonally"],
  },
  {
    term: "Entropy",
    category: "Physics & Information",
    explanation: "A measure of disorder or uncertainty — high entropy means energy or probability is spread thin and unpredictable.",
    aliases: ["entropic"],
  },
  {
    term: "MOSFET",
    category: "Digital Silicon",
    explanation: "Voltage-controlled semiconductor switch pairing PMOS pull-ups and NMOS pull-downs into static CMOS logic.",
    rule: "P_dyn = α C V² f",
    aliases: ["CMOS", "NMOS", "PMOS"],
  },
  {
    term: "Two's Complement",
    category: "Computer Arithmetic",
    explanation: "Signed binary encoding weighting the most significant bit negative so subtraction executes as A + (~B) + 1 cleanly.",
    rule: "-X = ~X + 1",
    aliases: ["twos complement"],
  },
  {
    term: "Pipeline Forwarding",
    category: "CPU Microarchitecture",
    explanation: "Hardware bypass muxes routing finished EX or MEM results directly into the next instruction's ALU input without waiting for register writeback.",
    aliases: ["bypassing", "EX-to-EX forwarding"],
  },
  {
    term: "Wright-Fisher Drift",
    category: "Population Genetics",
    explanation: "Random generational sampling fluctuations of 2N chromosomes that overpower weak natural selection whenever |2Ns| drops below 1.",
    rule: "|2 N_e s| < 1",
    aliases: ["genetic drift", "Wright–Fisher Drift"],
  },
  {
    term: "Trophic Cascade",
    category: "Ecology",
    explanation: "Top-down ecosystem restructuring triggered when apex predators curb herbivore grazing and protect primary vegetation.",
    aliases: ["trophic cascades"],
  },
  {
    term: "Radiative Forcing",
    category: "Climate Physics",
    explanation: "Top-of-atmosphere energy imbalance (W/m²) shifted logarithmically by CO₂ absorption wings via ΔF = 5.35 ln(C/C₀).",
    rule: "ΔF = 5.35 ln(C/C0)",
    aliases: ["radiative balance", "Stefan-Boltzmann"],
  },
  {
    term: "Rule of Law",
    category: "Law & History",
    explanation: "Constitutional principle where public prospective general statutes bind rulers equally alongside ordinary citizens via independent courts.",
    aliases: ["rule-of-law"],
  },
  {
    term: "Arrow's Impossibility Theorem",
    category: "Social Choice",
    explanation: "Kenneth Arrow's proof that no ranked election system over 3+ options satisfies Non-Dictatorship, Pareto optimality, and IIA simultaneously.",
    aliases: ["Condorcet Cycle", "Spoiler Effect"],
  },
  {
    term: "Coase Theorem",
    category: "Law & Economics",
    explanation: "With clear rights and zero bargaining transaction costs, private deals reach identical efficiency regardless of who holds the initial entitlement.",
    aliases: ["transaction costs", "Coase bargaining"],
  },
  {
    term: "Grimm's Law",
    category: "Historical Linguistics",
    explanation: "Systematic First Germanic consonant shift converting PIE/Latin stops *p, *t, *k, *d cleanly into English f, th, h, t cognates.",
    rule: "p→f | t→θ | d→t",
    aliases: ["Grimms Law"],
  },
  {
    term: "Constituency Tree",
    category: "Syntax",
    explanation: "Nested hierarchical grouping of phrases inside human grammar distinguishing structural ambiguities over identical linear word strings.",
    aliases: ["syntax tree", "NP attachment", "VP attachment"],
  },
  {
    term: "Pointed Arch",
    category: "Architecture Statics",
    explanation: "Steep Gothic compression arch cutting outward lateral thrust H = wL²/(8h) cleanly so flying buttresses support tall stained-glass walls.",
    rule: "H = w L² / (8 h)",
    aliases: ["flying buttress", "catenary arch"],
  },
  {
    term: "Eigenvalue",
    category: "Linear Algebra & QM",
    explanation: "The exact scalar factor by which an operator stretches its special direction vector (or the allowed discrete energy outcome of a quantum measurement).",
    aliases: ["eigenvalues", "eigenstate", "eigenstates"],
  },
  {
    term: "Gradient",
    category: "Calculus & ML",
    explanation: "The uphill slope arrow pointing in the direction a value increases fastest — neural nets step the opposite way to shrink error.",
    aliases: ["gradients", "gradient descent"],
  },
  {
    term: "Backpropagation",
    category: "Deep Learning",
    explanation: "Sending error signals backward from output to earlier weights via the chain rule so every layer learns how much it contributed to a mistake.",
    aliases: ["backprop"],
  },
  {
    term: "Overfitting",
    category: "Machine Learning",
    explanation: "Memorizing random noise in training examples instead of learning the real underlying rule, causing accuracy to crash on fresh data.",
    aliases: ["overfit", "overfits"],
  },
  {
    term: "Regularization",
    category: "Machine Learning",
    explanation: "Adding a gentle penalty against oversized weights or overly twisty curves so models generalize cleanly to unseen inputs.",
    aliases: ["regularize", "regularized"],
  },
  {
    term: "Quantization",
    category: "LLMs & Computing",
    explanation: "Shrinking high-precision 16-bit or 32-bit weights down into compact 8-bit or 4-bit buckets so huge models fit in everyday GPU VRAM.",
    aliases: ["quantize", "quantized"],
  },
  {
    term: "Tokenization",
    category: "LLMs",
    explanation: "Slicing raw text into frequent word pieces (subwords) and ID numbers before an LLM can read or predict probabilities.",
    aliases: ["tokenizer", "subword"],
  },
  {
    term: "Hallucination",
    category: "LLMs & Agents",
    explanation: "Confidently inventing plausible-sounding facts when the model guesses tokens without grounded evidence.",
    aliases: ["hallucinate", "hallucinations"],
  },
  {
    term: "KV Cache",
    category: "Transformers",
    explanation: "Saving past Key and Value vectors from earlier tokens so an LLM does not recompute the entire conversation from scratch on every new word.",
    aliases: ["kv-cache"],
  },
  {
    term: "Reciprocal Rank Fusion",
    category: "Search & RAG",
    explanation: "Blending rankings from keyword search (BM25) and semantic vectors so documents scored well by either system rise cleanly to the top.",
    rule: "sum(1 / (k + rank))",
    aliases: ["rrf", "hybrid retrieval"],
  },
  {
    term: "Chirality",
    category: "Chemistry",
    explanation: "Handedness — a molecule whose mirror image cannot rotate cleanly on top of itself, just like your left and right gloves.",
    aliases: ["chiral", "chiral center"],
  },
  {
    term: "Enantiomer",
    category: "Chemistry",
    explanation: "Two non-superimposable mirror-image molecules that share melting points yet can taste or act completely differently in biology.",
    aliases: ["enantiomers", "enantiomeric"],
  },
  {
    term: "Nucleophile",
    category: "Organic Chemistry",
    explanation: "An electron-rich donor atom looking for a partially positive nucleus to share a pair of electrons with.",
    aliases: ["nucleophiles", "nucleophilic"],
  },
  {
    term: "Electrophile",
    category: "Organic Chemistry",
    explanation: "An electron-hungry atom or center with partial positive charge ready to accept an electron pair.",
    aliases: ["electrophiles", "electrophilic"],
  },
  {
    term: "Carbocation",
    category: "Organic Chemistry",
    explanation: "A positively charged, electron-deficient carbon intermediate with only three bonds and an empty p orbital.",
    aliases: ["carbocations"],
  },
  {
    term: "Resonance",
    category: "Chemistry",
    explanation: "Spreading electron density across multiple neighboring atoms so no single atom carries too much concentrated charge — making molecules much more stable.",
    aliases: ["resonance stabilization", "delocalized"],
  },
  {
    term: "Steric Hindrance",
    category: "Chemistry",
    explanation: "Physical crowding from bulky nearby groups that blocks an incoming reactant from reaching a reaction center.",
    aliases: ["steric", "sterics"],
  },
  {
    term: "Allosteric",
    category: "Biochemistry",
    explanation: "Controlling an enzyme by binding at a separate side pocket, reshaping the active site remotely like twisting a thermostat knob.",
    aliases: ["allostery"],
  },
  {
    term: "Emulsion",
    category: "Food Science",
    explanation: "Suspending microscopic droplets of oil inside water (or vice versa) with amphiphilic helper molecules like egg lecithin.",
    aliases: ["emulsions", "emulsifier"],
  },
  {
    term: "Maillard Reaction",
    category: "Kitchen Chemistry",
    explanation: "High-heat chemical browning between amino acids and reducing sugars above ~140°C that builds toasted crust aroma.",
    aliases: ["maillard"],
  },
  {
    term: "Superposition",
    category: "Quantum Mechanics",
    explanation: "Existing in a weighted blend of multiple states at once before a measurement locks the outcome to a single classical result.",
    aliases: [],
  },
  {
    term: "Entanglement",
    category: "Quantum Mechanics",
    explanation: "A shared quantum state where two particles become correlated so measuring one immediately reveals the partner state regardless of distance.",
    aliases: ["entangled"],
  },
  {
    term: "Decoherence",
    category: "Quantum Computing",
    explanation: "Unwanted interactions with noisy surroundings that scramble delicate quantum phase information back into ordinary classical probabilities.",
    aliases: [],
  },
  {
    term: "Wavefunction",
    category: "Quantum Mechanics",
    explanation: "The complex probability amplitude wave whose squared height tells you where a quantum particle is likely to be found.",
    rule: "P(x) = |psi(x)|^2",
    aliases: ["wavefunctions"],
  },
  {
    term: "Quaternion",
    category: "3D Math",
    explanation: "A 4-number orientation format on a unit sphere that smoothly blends 3D rotations (SLERP) without ever suffering Euler gimbal lock.",
    aliases: ["quaternions", "slerp"],
  },
  {
    term: "Gimbal Lock",
    category: "3D Math",
    explanation: "Losing a rotation axis when pitch hits 90° and two Euler rotation rings line up on top of each other.",
    aliases: [],
  },
  {
    term: "Raycast",
    category: "Game Engines",
    explanation: "Firing an invisible math line segment through the 3D scene to detect the exact first wall, enemy hitbox, or ground surface it hits.",
    aliases: ["raycasts", "line trace", "linetrace"],
  },
  {
    term: "Occlusion",
    category: "Rendering & AI",
    explanation: "One solid object blocking line of sight or light from reaching what sits behind it.",
    aliases: ["occluded", "line-of-sight", "line of sight"],
  },
  {
    term: "Interpolation",
    category: "Game Loops & Netcode",
    explanation: "Smoothly blending positions between two known snapshots so motion stays silky at 120Hz even if physics or network ticks arrive at 20–60Hz.",
    aliases: ["interpolate", "interpolated", "linear interpolation", "lerp"],
  },
  {
    term: "Coyote Time",
    category: "Game Feel",
    explanation: "A 80–120ms invisible ledge-grace window letting a player still jump cleanly right after running off a cliff edge.",
    aliases: ["coyote"],
  },
  {
    term: "Jump Buffer",
    category: "Game Feel",
    explanation: "Remembering a Jump press made a fraction of a second before touching ground so the character leaps instantly on landing frame 1.",
    aliases: ["input buffer", "jump buffering"],
  },
  {
    term: "Hitstop",
    category: "Game Feel",
    explanation: "A crisp 40–90ms micro-pause on heavy strike frames that lets the eye register impact silhouette and makes hits feel powerful.",
    aliases: ["freeze frames"],
  },
  {
    term: "Trauma",
    category: "Camera Juice",
    explanation: "A 0..1 impact stress meter whose squared value (`trauma^2`) drives camera shake so tiny bumps feel subtle while massive crits rumble.",
    aliases: [],
  },
  {
    term: "Authoritative Server",
    category: "Multiplayer Netcode",
    explanation: "A server that treats every client's input only as a request and computes the official world state itself so cheaters cannot rewrite rules.",
    aliases: ["server authority"],
  },
  {
    term: "Reconciliation",
    category: "Multiplayer Netcode",
    explanation: "When a predicted client learns the server corrected an earlier step, snapping cleanly to server truth and immediately replaying unacked newer inputs.",
    aliases: ["server reconciliation"],
  },
  {
    term: "Hitbox Rewind",
    category: "Lag Compensation",
    explanation: "Temporarily rolling server enemy hitboxes backward to the exact millisecond the shooter saw the target on their screen before checking a hit.",
    aliases: ["lag compensation", "lag-comp"],
  },
  {
    term: "NavMesh",
    category: "Game AI",
    explanation: "A simplified polygon floor mesh telling AI agents where feet can safely walk, jump, or flank instead of testing every render triangle.",
    aliases: ["navmeshes"],
  },
  {
    term: "Object Pooling",
    category: "Game Architecture",
    explanation: "Pre-creating reusable bullets or particles up front and toggling them active/inactive instead of creating & garbage-collecting them mid-combat.",
    aliases: ["pooled actors", "object pool"],
  },
  {
    term: "Garbage Collection",
    category: "Memory & Frame Pacing",
    explanation: "Automatic cleanup of discarded objects from RAM — sudden spikes cause noticeable frame stutters in real-time games.",
    aliases: [],
  },
  {
    term: "Forward Secrecy",
    category: "Cryptography",
    explanation: "Generating a throwaway session key for every connection (ephemeral ECDHE) so stealing a server's long-term key later still cannot decrypt past traffic.",
    aliases: ["ephemeral ecdhe", "pfs"],
  },
  {
    term: "Zero Trust",
    category: "Security Architecture",
    explanation: "Never assuming traffic is safe just because it came from inside the office LAN — verify identity, device posture, and least privilege on every request.",
    aliases: [],
  },
  {
    term: "Non-Repudiation",
    category: "Security & Crypto",
    explanation: "Cryptographic proof (digital signatures + tamper-evident audit logs) so a sender cannot falsely deny having signed or sent a message.",
    aliases: [],
  },
  {
    term: "Idempotent",
    category: "Distributed Systems",
    explanation: "Safe to retry — running the exact same request or operation twice produces the same final result as running it once.",
    aliases: ["idempotency", "idempotently"],
  },
  {
    term: "Diegetic",
    category: "Game Design",
    explanation: "Information built right inside the fictional world (like ammo numbers on a rifle or sparks on a damaged mech) instead of floating flat HUD bars.",
    aliases: ["diegetic ui"],
  },
  {
    term: "Broadphase",
    category: "Physics Engines",
    explanation: "A super-fast spatial grid or box check that throws out far-apart pairs before doing expensive exact mesh collision tests.",
    aliases: ["spatial hash"],
  },
  {
    term: "Eigenvector",
    category: "Linear Algebra",
    explanation: "A special nonzero vector that only stretches along its exact own span line (`Av = λv`) when transformed by a matrix, instead of twisting sideways.",
    aliases: ["eigenvectors", "eigenvalue", "eigenvalues"],
  },
  {
    term: "Determinant",
    category: "Linear Algebra",
    explanation: "The signed area (2D) or volume (3D) scaling multiplier of a linear matrix transformation (`det = 0` means space collapsed flat permanently).",
    aliases: ["det(a)", "singular matrix"],
  },
  {
    term: "Base Rate",
    category: "Probability & Bayes",
    explanation: "The background prevalence of a condition BEFORE running a test — ignoring low base rates causes false alarms to swamp true detections.",
    aliases: ["prior", "base-rate neglect"],
  },
  {
    term: "Central Limit Theorem",
    category: "Probability & Stats",
    explanation: "Averaging `N` independent finite-variance samples morphs even weird skewed or bimodal distributions into a predictable Normal bell curve tightening at `σ/√N`.",
    aliases: ["clt", "standard error"],
  },
  {
    term: "Longest-Prefix Match",
    category: "Networking & Routing",
    explanation: "Router forwarding rule selecting whichever matching route prefix specifies the most exact leading network bits (`/28 > /24 > /16 > /0`).",
    aliases: ["lpm", "cidr"],
  },
  {
    term: "AIMD",
    category: "Networking & TCP",
    explanation: "Additive Increase, Multiplicative Decrease — TCP gently probes capacity `+1 MSS/RTT` upward and immediately halves `cwnd` (`×0.5`) on packet loss.",
    aliases: ["cwnd", "congestion window"],
  },
  {
    term: "Fourier Conduction",
    category: "Physics & Thermo",
    explanation: "Steady heat flow rate `q = k · ΔT / L` driven by temperature difference and material thermal conductivity `k`.",
    aliases: ["thermal conductivity", "heat flux"],
  },
  {
    term: "Carnot Efficiency",
    category: "Physics & Thermo",
    explanation: "Absolute theoretical maximum fraction `1 − (Tc / Th)` (in Kelvin!) any reversible engine can convert from heat into mechanical work.",
    aliases: ["carnot", "carnot limit"],
  },
  {
    term: "Faraday Induction",
    category: "Physics & EM",
    explanation: "Voltage generated along a coil strictly by CHANGING magnetic flux `−dΦ_B / dt` — static stationary magnets induce zero voltage.",
    aliases: ["faraday", "magnetic flux"],
  },
  {
    term: "Logarithm",
    category: "Algebra & Foundations",
    explanation: "The exponent needed on base b to hit a target value (`log10(1000) = 3`)—compressing giant multiplicative scales like acidity `pH` and sound decibels.",
    aliases: ["logarithmic", "log10", "ph scale"],
  },
  {
    term: "Derivative",
    category: "Calculus & Change",
    explanation: "Instantaneous slope rate `dy/dx` obtained by shrinking a secant interval `Δx -> 0` until a line kisses one curve point tangently.",
    aliases: ["derivatives", "tangent slope", "rate of change"],
  },
  {
    term: "Riemann Sum",
    category: "Calculus & Change",
    explanation: "Approximating curved area cleanly by slicing intervals into rectangles (`height × width`) whose error vanishes as slices grow finer into the Integral.",
    aliases: ["definite integral", "area under curve"],
  },
  {
    term: "Cache Line",
    category: "Systems & C++",
    explanation: "A contiguous ~64-byte chunk fetched at once from RAM into fast L1 CPU cache—rewarding contiguous arrays (`SoA`) over random heap pointer chasing.",
    aliases: ["cache locality", "spatial locality", "l1 cache"],
  },
  {
    term: "RAII",
    category: "Systems & C++",
    explanation: "Resource Acquisition Is Initialization—tying heap memory or file locks strictly to deterministic C++ scope destructors so cleanup happens automatically without GC pauses.",
    aliases: ["unique_ptr", "deterministic destructor"],
  },
  {
    term: "Osmosis",
    category: "Cell Bio & Membranes",
    explanation: "Net diffusion of water across a semi-permeable phospholipid bilayer toward whichever side contains HIGHER dissolved solute (`Hypotonic -> Hypertonic`).",
    aliases: ["hypotonic", "hypertonic", "isotonic", "tonicity"],
  },
  {
    term: "ATP Synthase",
    category: "Cell Bio & Energy",
    explanation: "Spinning rotary mitochondrial membrane turbine converting downhill `H⁺` proton gradient energy cleanly into chemical ATP bonds (`~32 ATP/glucose` with O₂).",
    aliases: ["proton turbine", "chemiosmosis"],
  },
  {
    term: "Punnett Square",
    category: "Cell Bio & Genetics",
    explanation: "2×2 combinatorial gamete matrix computing exact diploid genotype (`AA/Aa/aa`) and phenotype probabilities per independent fertilization event.",
    aliases: ["heterozygous carrier", "recessive allele"],
  },
  {
    term: "Big-O Complexity",
    category: "Algorithms & Computing",
    explanation: "Asymptotic step-growth family (`O(1)`, `O(log N)`, `O(N log N)`, `O(N²)`, `O(2ⁿ)`) governing how algorithms scale cleanly past millions of items.",
    aliases: ["time complexity", "asymptotic", "memoization"],
  },
  {
    term: "Opportunity Cost",
    category: "Economics & Strategy",
    explanation: "True value sacrificed by picking one option over its single best unchosen alternative—ignoring unrecoverable past sunk cash completely.",
    aliases: ["sunk cost", "comparative advantage"],
  },
  {
    term: "Nash Equilibrium",
    category: "Economics & Game Theory",
    explanation: "Strategic outcome where no single player gains by changing ONLY their own choice unilaterally (`Defect-Defect` traps in one-shot Prisoner's Dilemmas).",
    aliases: ["prisoner's dilemma", "tit-for-tat"],
  },
  {
    term: "Goodhart's Law",
    category: "Economics & Systems",
    explanation: "Once any proxy measurement becomes an incentive target, actors reliably game the metric instead of honoring the original goal.",
    aliases: ["cobra effect", "externality"],
  },
  {
    term: "Steelmanning",
    category: "Rhetoric & Writing",
    explanation: "Engaging and answering an opponent's strongest possible good-faith argument before pivoting—winning skeptical Ethos credibility cleanly.",
    aliases: ["steelman", "strawman", "warrant", "burstiness"],
  },
  {
    term: "Working Memory Chunking",
    category: "Cognitive Psychology",
    explanation: "Grouping raw items into meaningful schemas (`~4 ± 1` active slots) so human attention holds vast ideas without saturating.",
    aliases: ["attention residue", "active recall", "desirable difficulty"],
  },
  {
    term: "Prospect Theory",
    category: "Decision Science",
    explanation: "Behavioral discovery that losing `$100` stings ~2× harder than winning `$100` delights—flipping choices between Gain & Loss frames cleanly.",
    aliases: ["loss aversion", "anchoring bias", "system 1"],
  },
  {
    term: "Contrapositive",
    category: "Formal Logic",
    explanation: "Exact equivalent logical inverse `~Q -> ~P` for `If P then Q`, guarding against the false Converse leap (`Q -> P`).",
    aliases: ["converse fallacy", "de morgan", "soundness"],
  },
  {
    term: "Collider Bias",
    category: "Causal Reasoning",
    explanation: "Fake correlation manufactured whenever an analysis selects or conditions on a shared downstream effect (`X -> Z <- Y`, Berkson's Paradox).",
    aliases: ["fork confounder", "simpson's paradox", "survivorship bias"],
  },
  {
    term: "Hodgkin-Huxley",
    category: "Neuroscience",
    explanation: "Landmark 4-variable differential model (`V`, `m`, `h`, `n`) describing how voltage-gated Na⁺ and K⁺ channels generate all-or-none neuronal spikes.",
    aliases: ["hodgkin huxley"],
  },
  {
    term: "Nernst Potential",
    category: "Neuroscience",
    explanation: "Exact membrane voltage (`61.5/z log10([out]/[in])`) where electrical attraction balances diffusive ion escape.",
    aliases: ["nernst equilibrium", "equilibrium potential"],
  },
  {
    term: "Saltatory Conduction",
    category: "Neuroscience",
    explanation: "High-speed action potential leaping node-to-node across myelinated axons via boosted cable space constant `λ` and lowered capacitance.",
    aliases: ["nodes of ranvier"],
  },
  {
    term: "Long-Term Potentiation",
    category: "Synaptic Plasticity",
    explanation: "Lasting synaptic strengthening after coincident pre/post firing ejects NMDA's Mg²⁺ blocker, letting Ca²⁺ trigger CaMKII and extra AMPA insertion.",
    aliases: ["nmda coincidence", "hebbian ltp"],
  },
  {
    term: "Action Potential",
    category: "Electrophysiology",
    explanation: "Self-propagating all-or-none ~100 mV regenerative electrical pulse triggered above −55 mV threshold with one-way refractory travel.",
    aliases: ["all-or-none", "refractory period"],
  },
  {
    term: "Myelin Sheath",
    category: "Neuroanatomy",
    explanation: "Lipid-rich glial wrapping (oligodendrocytes in CNS, Schwann cells in PNS) drastically increasing axonal conduction velocity.",
    aliases: ["myelination", "oligodendrocyte"],
  },
  {
    term: "Bohr Effect",
    category: "Human Physiology",
    explanation: "Tissue acidity (`H⁺`), CO₂, heat, and 2,3-BPG shift Hemoglobin's O₂ curve RIGHT (`↑P50`) to unload more oxygen directly into working muscle.",
    aliases: ["bohr right shift", "cadet faces right"],
  },
  {
    term: "Frank-Starling Law",
    category: "Cardiovascular Physiology",
    explanation: "Higher end-diastolic venous preload stretches cardiac sarcomeres toward optimal overlap, automatically pumping a larger Stroke Volume.",
    aliases: ["frank-starling curve", "preload reserve"],
  },
  {
    term: "Poiseuille's Law",
    category: "Hemodynamics",
    explanation: "Vessel resistance scales inversely with radius to the FOURTH power (`R = 8ηL / πr⁴`)—making arteriolar tone the circulation's master flow knob.",
    aliases: ["poiseuille", "vascular resistance"],
  },
  {
    term: "Countercurrent Multiplier",
    category: "Renal Physiology",
    explanation: "Loop of Henle pairing of a water-permeable descending limb with an actively salt-pumping, water-impermeable thick ascending limb to concentrate medulla up to 1,200 mOsm.",
    aliases: ["loop of henle", "medullary gradient"],
  },
  {
    term: "HPA Axis",
    category: "Endocrinology",
    explanation: "Three-tier neuroendocrine stress loop (`Hypothalamic CRH -> Anterior Pituitary ACTH -> Adrenal Cortex Cortisol`) governed by negative feedback.",
    aliases: ["flat peg", "cortisol feedback"],
  },
  {
    term: "MHC Class I",
    category: "Immunology",
    explanation: "Surface display molecule present on ALL nucleated cells presenting intracellular viral/tumor peptides to `CD8+` cytotoxic T cells (`1 × 8 = 8`).",
    aliases: ["rule of 8", "mhc class ii"],
  },
  {
    term: "Shannon Entropy",
    category: "Information Theory",
    explanation: "Expected surprise `-Σ p_i log₂(p_i)` bits/symbol setting the unbreakable floor on lossless compression.",
    aliases: ["entropy h(x)", "self-information"],
  },
  {
    term: "Huffman Coding",
    category: "Data Compression",
    explanation: "Bottom-up greedy binary prefix tree assigning short leaves to frequent symbols without needing comma spaces.",
    aliases: ["prefix code", "kraft inequality"],
  },
  {
    term: "KL Divergence",
    category: "Information Geometry",
    explanation: "Asymmetric extra bits `Σ p_i log₂(p_i / q_i)` wasted when predicting with distribution Q instead of true world P.",
    aliases: ["relative entropy", "forward kl", "reverse kl"],
  },
  {
    term: "Perplexity",
    category: "LLMs & Information",
    explanation: "`2^H(P, Q)` translating logarithmic Cross-Entropy loss directly into effective uniform candidate choices per token.",
    aliases: ["cross-entropy loss"],
  },
  {
    term: "Hamming Code",
    category: "Error Correction",
    explanation: "Overlapping binary parity geometry (`d_min = 3`) whose 3-bit syndrome spells the exact address of any single corrupted wire.",
    aliases: ["hamming (7,4)", "syndrome decoding"],
  },
  {
    term: "Phase Portrait",
    category: "Dynamical Systems",
    explanation: "Velocity-vs-position geometric plane filled with flow arrows revealing fixed sinks, centers, saddles & limit cycles at a glance.",
    aliases: ["trace-determinant", "nullcline"],
  },
  {
    term: "Bifurcation",
    category: "Nonlinear Dynamics",
    explanation: "Sudden qualitative topological jump (equilibria colliding, splitting, or oscillating) when a parameter crosses a threshold.",
    aliases: ["saddle-node", "pitchfork", "hopf bifurcation"],
  },
  {
    term: "Lyapunov Exponent",
    category: "Chaos Theory",
    explanation: "Exponential separation speed `λ` of nearby trajectories (`δ(t) ≈ δ₀ e^(λt)`); `λ > 0` signals true deterministic chaos.",
    aliases: ["lyapunov λ"],
  },
  {
    term: "Strange Attractor",
    category: "Chaos Theory",
    explanation: "Zero-volume fractal manifold (such as Lorenz's butterfly wings) trapping deterministic chaotic orbits in endless stretch-and-fold motion.",
    aliases: ["lorenz attractor", "butterfly effect"],
  },
  {
    term: "Herd Immunity R0",
    category: "Epidemiology & ODEs",
    explanation: "Threshold `1 − 1/R₀` immunity needed to keep effective reproduction `R_eff = R₀·S <= 1` and halt outbreak takeoff.",
    aliases: ["herd immunity", "basic reproduction number"],
  },
  {
    term: "WACC",
    category: "Quantitative Finance",
    explanation: "Weighted Average Cost of Capital blending equity cost (CAPM) and after-tax debt interest to discount Unlevered Free Cash Flow.",
    aliases: ["weighted average cost of capital", "discount rate"],
  },
  {
    term: "Option Vega",
    category: "Derivatives & Convexity",
    explanation: "Sensitivity `∂V/∂σ` measuring how much option price gains per +1% implied volatility—strictly positive for both Calls and Puts.",
    aliases: ["vega", "implied volatility"],
  },
  {
    term: "Young's Modulus",
    category: "Materials Science",
    explanation: "Linear elastic stiffness slope `E = σ/ε` reflecting interatomic bond curvature before permanent plastic dislocation slip begins.",
    aliases: ["elastic modulus", "stiffness e"],
  },
  {
    term: "Reynolds Number",
    category: "Fluid Mechanics",
    explanation: "Dimensionless ratio `Re = ρVL/μ` comparing fluid inertial momentum against viscous drag to distinguish laminar vs turbulent boundary flow.",
    aliases: ["reynolds", "boundary layer separation"],
  },
  {
    term: "Raft Consensus",
    category: "Distributed Systems",
    explanation: "Quorum-based leader replication (`⌊N/2⌋ + 1`) using monotonically rising Terms and log checks to preserve CP linearizability across partitions.",
    aliases: ["raft", "quorum intersection", "split-brain"],
  },
  {
    term: "Consistent Hashing",
    category: "Distributed Systems",
    explanation: "Ring partitioning placing virtual server tokens on `0..2³²−1` so adding a server migrates only `~1/(N+1)` keys cleanly.",
    aliases: ["vnodes", "virtual nodes", "hash ring"],
  },
  {
    term: "Little's Law",
    category: "Queueing & SRE",
    explanation: "Steady-state identity `L = λ · W` linking average in-flight queue concurrency `L`, arrival rate `λ`, and mean response latency `W`.",
    aliases: ["littles law", "backpressure", "load shedding"],
  },
  {
    term: "ROIC",
    category: "Equity Analysis",
    explanation: "Return on Invested Capital (`NOPAT / Invested Capital`); durable competitive moats earn ROIC consistently above WACC (~10%).",
    aliases: ["return on invested capital", "moat quality"],
  },
  {
    term: "Value Trap",
    category: "Equity Analysis",
    explanation: "Deceptively cheap headline P/E stock suffering contracting sales, low ROIC, weak Free Cash Flow, or heavy debt leverage.",
    aliases: ["value traps"],
  },
  {
    term: "Form 4 Cluster Buy",
    category: "SEC Filings",
    explanation: "Multiple executives/directors purchasing shares simultaneously on the open market with personal cash—sharply distinct from scheduled 10b5-1 sales.",
    aliases: ["form 4", "10b5-1", "cluster buys"],
  },
  {
    term: "Drawdown Asymmetry",
    category: "Risk Sizing",
    explanation: "Recovery gain `Loss / (1 − Loss)` rises hyperbolically (`−50%` requires `+100%`), proving why stop-based position sizing preserves compounding.",
    aliases: ["expectancy", "r-multiple", "position sizing"],
  },
];

function cleanFormulaFromCard(val?: string): string | undefined {
  const s = (val || "").trim();
  if (!s || s.length > 52) return undefined;
  return s;
}

function normalizeMatchKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, "-");
}

const SUPPRESS_AUTO_TAG_SINGLE_WORDS = new Set([
  "prior",
  "cent",
  "span",
  "trace",
  "limit",
  "slope",
  "note",
  "mode",
  "loop",
  "ping",
  "cost",
  "goal",
  "seed",
  "risk",
  "wave",
  "spin",
  "bit",
  "base",
  "acid",
  "bond",
  "ring",
  "cell",
  "gene",
  "node",
  "edge",
  "tree",
  "heap",
  "stack",
  "queue",
  "cache",
  "frame",
  "token",
  "layer",
  "class",
  "label",
  "truth",
  "proof",
  "claim",
  "bias",
  "trap",
  "power",
  "order",
  "state",
  "force",
  "field",
  "stock",
  "flow",
  "value",
  "ratio",
  "scale",
  "shift",
  "drift",
  "model",
  "pitch",
  "meter",
  "tempo",
  "yield",
  "margin",
  "charge",
  "phase",
  "index",
  "trend",
  "delay",
  "system",
  "anchor",
  "delta",
  "gamma",
  "theta",
  "equity",
  "option",
  "stress",
  "strain",
  "parity",
  "ethics",
  "stance",
  "trauma",
  "matrix",
  "signal",
  "metric",
  "proxy",
  "burden",
]);

function buildRegistry(): {
  allEntries: ConceptEntry[];
  curatedIds: Set<string>;
  byFactory: Map<string, ConceptEntry[]>;
} {
  const allEntries: ConceptEntry[] = [];
  const curatedIds = new Set<string>();
  const byFactory = new Map<string, ConceptEntry[]>();
  const globalByLower = new Map<string, ConceptEntry>();
  const seenFactoryTerms = new Set<string>();

  const register = (entry: ConceptEntry, factoryKey?: string, isCurated = false) => {
    const lowTerm = normalizeMatchKey(entry.term);
    if (factoryKey) {
      const fKey = `${factoryKey}:${lowTerm}`;
      if (seenFactoryTerms.has(fKey)) return;
      seenFactoryTerms.add(fKey);
      const list = byFactory.get(factoryKey) || [];
      list.push(entry);
      byFactory.set(factoryKey, list);
    }
    allEntries.push(entry);
    if (isCurated) curatedIds.add(entry.id);
    if (!globalByLower.has(lowTerm)) {
      globalByLower.set(lowTerm, entry);
    }
    for (const al of entry.aliases) {
      const lowAl = normalizeMatchKey(al);
      if (!globalByLower.has(lowAl)) globalByLower.set(lowAl, entry);
    }
  };

  // 1. Register deep curated concepts first so cross-disciplinary mental models take priority
  for (const cc of CURATED_DEEP_CONCEPTS) {
    register(
      {
        ...cc,
        id: `curated:${normalizeMatchKey(cc.term)}`,
      },
      cc.factoryId,
      true
    );
  }

  // 2. Index 38 studio glossaries from embeddedData.json
  const raw = embeddedRaw as Record<string, any>;
  for (const [fid, fData] of Object.entries(raw)) {
    if (!fData || typeof fData !== "object" || !fData.curriculum) continue;
    const glossary: any[] = fData.curriculum.glossary || fData.curriculum.atlas?.glossary || [];
    const cards: any[] = fData.srs_cards || [];

    for (const item of glossary) {
      const term = String(item.term || "").trim();
      const explanation = String(item.intuition || item.definition || item.explanation || "").trim();
      if (!term || term.length < 3 || !explanation) continue;

      const cardHit = cards.find(
        (c) =>
          String(c.topic || "").toLowerCase().includes(term.toLowerCase()) ||
          term.toLowerCase().includes(String(c.topic || "").toLowerCase())
      );

      const aliases: string[] = [];
      const parenTrim = term.replace(/\s*\([^)]*\)\s*/g, "").trim();
      if (parenTrim && parenTrim.length >= 4 && parenTrim.toLowerCase() !== term.toLowerCase()) {
        aliases.push(parenTrim);
      }

      register(
        {
          id: `${fid}:${normalizeMatchKey(term)}`,
          term,
          category: String(item.category || item.domain || fid),
          explanation,
          rule: cleanFormulaFromCard(cardHit?.formula_or_smiles),
          factoryId: fid,
          aliases,
        },
        fid
      );
    }
  }

  // 3. Index the 18 newer studios from studioGlossarySeed.json
  const seedMap = studioGlossarySeed as Record<
    string,
    { term: string; category: string; explanation: string; rule?: string }[]
  >;
  for (const [fid, entries] of Object.entries(seedMap)) {
    for (const item of entries || []) {
      const term = String(item.term || "").trim();
      const explanation = String(item.explanation || "").trim();
      if (!term || term.length < 3 || !explanation) continue;
      const aliases: string[] = [];
      const parenTrim = term.replace(/\s*\([^)]*\)\s*/g, "").trim();
      if (parenTrim && parenTrim.length >= 4 && parenTrim.toLowerCase() !== term.toLowerCase()) {
        aliases.push(parenTrim);
      }
      register(
        {
          id: `${fid}:${normalizeMatchKey(term)}`,
          term,
          category: String(item.category || fid),
          explanation,
          rule: item.rule ? cleanFormulaFromCard(item.rule) : undefined,
          factoryId: fid,
          aliases,
        },
        fid
      );
    }
  }

  // 4. Fill in remaining universal technical terms not already covered by curated deep concepts
  for (const uw of UNIVERSAL_DEEP_WORDS) {
    if (globalByLower.has(normalizeMatchKey(uw.term))) continue;
    register(
      {
        ...uw,
        id: `uni:${normalizeMatchKey(uw.term)}`,
      },
      uw.factoryId,
      true
    );
  }

  return { allEntries, curatedIds, byFactory };
}

const REGISTRY = buildRegistry();
const REGEX_CACHE = new Map<string, { regex: RegExp; lookup: Map<string, ConceptEntry> }>();

function escapeRegex(str: string): string {
  return str
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/['’‘]/g, "['’]")
    .replace(/[-–—]/g, "[-–]");
}

function shouldAutoTagForm(normalizedForm: string): boolean {
  if (normalizedForm.length < 4) return false;
  if (!normalizedForm.includes(" ") && SUPPRESS_AUTO_TAG_SINGLE_WORDS.has(normalizedForm)) {
    return false;
  }
  return true;
}

function getMatcher(factoryId?: string): { regex: RegExp; lookup: Map<string, ConceptEntry> } {
  const key = factoryId || "_global";
  const cached = REGEX_CACHE.get(key);
  if (cached) return cached;

  // Priority order: current factory entries first, then curated mental models & universal entries, then remaining studios
  const prioritized: ConceptEntry[] = [];
  const seenEntries = new Set<ConceptEntry>();
  const pushUnique = (e: ConceptEntry) => {
    if (!seenEntries.has(e)) {
      seenEntries.add(e);
      prioritized.push(e);
    }
  };

  if (factoryId && REGISTRY.byFactory.has(factoryId)) {
    for (const e of REGISTRY.byFactory.get(factoryId) || []) pushUnique(e);
  }
  for (const e of REGISTRY.allEntries) {
    if (!e.factoryId || REGISTRY.curatedIds.has(e.id)) pushUnique(e);
  }
  for (const e of REGISTRY.allEntries) {
    pushUnique(e);
  }

  const lookup = new Map<string, ConceptEntry>();
  const forms: string[] = [];

  for (const entry of prioritized) {
    const candidates = [entry.term, ...entry.aliases];
    for (const rawForm of candidates) {
      const clean = rawForm.trim();
      const norm = normalizeMatchKey(clean);
      if (!shouldAutoTagForm(norm)) continue;
      if (!lookup.has(norm)) {
        lookup.set(norm, entry);
        forms.push(clean);
      }
    }
  }

  // Sort longest match first so compound phrases beat shorter prefixes
  forms.sort((a, b) => b.length - a.length);
  const pattern = forms.map(escapeRegex).join("|");
  // Wrap pattern in (?:...) so word boundaries apply to EVERY alternation branch!
  const regex = new RegExp(`(?<![A-Za-z0-9_])(?:${pattern})(?![A-Za-z0-9_])`, "gi");
  const built = { regex, lookup };
  REGEX_CACHE.set(key, built);
  return built;
}

export function getFactoryConcepts(factoryId?: string, limit = 16): ConceptEntry[] {
  if (!factoryId) return [];
  return (REGISTRY.byFactory.get(factoryId) || []).slice(0, limit);
}

export function lookupConcept(rawTerm: string, factoryId?: string): ConceptEntry | undefined {
  const q = normalizeMatchKey(rawTerm);
  if (!q) return undefined;
  const { lookup } = getMatcher(factoryId);
  const exact = lookup.get(q);
  if (exact) return exact;

  // Fallback exact search across all entries (even single-word suppressed entries like "Prior")
  const direct = REGISTRY.allEntries.find(
    (e) =>
      normalizeMatchKey(e.term) === q ||
      e.aliases.some((a) => normalizeMatchKey(a) === q)
  );
  if (direct) return direct;

  for (const [k, entry] of lookup.entries()) {
    if (k.includes(q) || q.includes(k)) return entry;
  }
  return undefined;
}

export function segmentTextWithConcepts(
  text: string,
  factoryId?: string,
  seenIds?: Set<string>
): TextSegment[] {
  if (!text || text.length < 4) return [{ type: "text", text }];
  const { regex, lookup } = getMatcher(factoryId);
  regex.lastIndex = 0;

  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = regex.exec(text)) !== null) {
    const matchedText = m[0];
    const start = m.index;
    const entry = lookup.get(normalizeMatchKey(matchedText));
    if (!entry) continue;

    // Only highlight first occurrence per section/seenIds to keep prose calm
    if (seenIds && seenIds.has(entry.id)) {
      continue;
    }

    if (start > lastIndex) {
      segments.push({ type: "text", text: text.slice(lastIndex, start) });
    }
    if (seenIds) seenIds.add(entry.id);
    segments.push({ type: "concept", text: matchedText, entry });
    lastIndex = start + matchedText.length;
  }

  if (lastIndex === 0) return [{ type: "text", text }];
  if (lastIndex < text.length) {
    segments.push({ type: "text", text: text.slice(lastIndex) });
  }
  return segments;
}
