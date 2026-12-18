import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, MessageSquare, Quote, Shuffle, Sparkles, X, XCircle } from "lucide-react";
import { useGlassSurface } from "../glassSurface";
import { useNavigation } from "../navigation";
import { GlassOpacityControl } from "./GlassOpacityControl";

interface SparkQuote {
  text: string;
  author: string;
  field: string;
}

export interface SparkStreak {
  current: number;
  best: number;
}

export interface QuickCogChallenge {
  id: string;
  kind: "wield" | "lore";
  factoryId: string;
  factoryLabel: string;
  tab?: string;
  tag: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  intuition: string;
}

const SPARK_QUOTES: SparkQuote[] = [
  { text: "What I cannot create, I do not understand.", author: "Richard Feynman", field: "Physics" },
  { text: "Information is the resolution of uncertainty.", author: "Claude Shannon", field: "Information Theory" },
  { text: "The Analytical Engine weaves algebraical patterns just as the Jacquard loom weaves flowers and leaves.", author: "Ada Lovelace", field: "Computing" },
  { text: "The purpose of computing is insight, not numbers.", author: "Richard Hamming", field: "Mathematics" },
  { text: "Nothing in life is to be feared, it is only to be understood.", author: "Marie Curie", field: "Chemistry & Physics" },
  { text: "Simplicity is prerequisite for reliability.", author: "Edsger Dijkstra", field: "Systems" },
  { text: "Premature optimization is the root of all evil.", author: "Donald Knuth", field: "Algorithms" },
  { text: "The most dangerous phrase in the language is, 'We've always done it this way.'", author: "Grace Hopper", field: "Engineering" },
  { text: "Simple things should be simple, complex things should be possible.", author: "Alan Kay", field: "Software Craft" },
  { text: "My methods are really methods of working and thinking; this is why they have crept in everywhere anonymously.", author: "Emmy Noether", field: "Symmetry & Algebra" },
  { text: "If people do not believe that mathematics is simple, it is only because they do not realize how complicated life is.", author: "John von Neumann", field: "Computation" },
  { text: "If you're thinking without writing, you only think you're thinking.", author: "Leslie Lamport", field: "Distributed Systems" },
  { text: "There was no choice but to be pioneers.", author: "Margaret Hamilton", field: "Flight Software" },
  { text: "Good prose is like a windowpane.", author: "George Orwell", field: "Writing Craft" },
  { text: "In a problem well-stated is a problem half-solved.", author: "George Pólya", field: "Heuristics" },
  { text: "Beauty is the first test: there is no permanent place in the world for ugly mathematics.", author: "G. H. Hardy", field: "Number Theory" },
];

const QUICK_COGS: QuickCogChallenge[] = [
  {
    id: "hai-1",
    kind: "wield",
    factoryId: "inkwell",
    factoryLabel: "Inkwell Writing Studio",
    tab: "insights",
    tag: "Inkwell · Human or AI?",
    prompt: "\"In today's fast-paced world, it is important to note that urban canopy initiatives delineate multifaceted sustainability outcomes.\"",
    options: ["Human Student", "Synthetic LLM Tell"],
    correctIndex: 1,
    intuition: "Three signature LLM clichés stacked together ('fast-paced world', 'important to note', 'multifaceted') + abstract nominalizations.",
  },
  {
    id: "hai-2",
    kind: "wield",
    factoryId: "inkwell",
    factoryLabel: "Inkwell Writing Studio",
    tab: "insights",
    tag: "Inkwell · Human or AI?",
    prompt: "\"On August afternoons the blacktop beside Bus Lane 4 hits 138°F, while six yards left under the pin oaks my infrared gun reads 91°F.\"",
    options: ["Human Student", "Synthetic LLM Tell"],
    correctIndex: 0,
    intuition: "Concrete proper nouns ('Bus Lane 4', 'pin oaks'), varied cadence, and grounded field numbers signal authentic writer voice.",
  },
  {
    id: "hai-3",
    kind: "wield",
    factoryId: "inkwell",
    factoryLabel: "Inkwell Writing Studio",
    tab: "insights",
    tag: "Inkwell · Human or AI?",
    prompt: "\"Let's delve into the nuanced tapestry of this pivotal transformation, underscoring its undeniable efficacy across domains.\"",
    options: ["Human Student", "Synthetic LLM Tell"],
    correctIndex: 1,
    intuition: "'Delve into', 'tapestry', and 'pivotal' paired with zero concrete nouns are top AI stylometric tells.",
  },
  {
    id: "hai-4",
    kind: "wield",
    factoryId: "inkwell",
    factoryLabel: "Inkwell Writing Studio",
    tab: "insights",
    tag: "Inkwell · Human or AI?",
    prompt: "\"I kept dropping the comma before 'which' until Ms. Chen circled three in red. Wait — sometimes the pause actually changes who did the shouting.\"",
    options: ["Human Student", "Synthetic LLM Tell"],
    correctIndex: 0,
    intuition: "High burstiness (self-interruption em-dash, conversational 'Wait', personal anecdote) resists flat synthetic smoothness.",
  },
  {
    id: "wield-cissp-1",
    kind: "wield",
    factoryId: "cissp",
    factoryLabel: "CISSP Mastery Studio",
    tab: "dilemmas",
    tag: "CISSP · Manager Lens",
    prompt: "A newly discovered flaw scores CVSS 9.8 on an isolated air-gapped archive server while an exposed billing API scores 7.5. What do you patch FIRST as CISO?",
    options: ["9.8 server because CVSS is higher", "7.5 exposed billing API due to reachability & business risk", "Wait for vendor quarterly rollup"],
    correctIndex: 1,
    intuition: "As a Risk Advisor, Risk = Threat × Vulnerability × Impact: an internet-reachable billing API carries far greater real exposure than an air-gapped host.",
  },
  {
    id: "wield-cissp-2",
    kind: "wield",
    factoryId: "cissp",
    factoryLabel: "CISSP Mastery Studio",
    tab: "labs",
    tag: "CISSP · Access Control",
    prompt: "Under the Bell-LaPadula confidentiality model, what does the *-Property ('no write down') prevent?",
    options: ["Secret user reading Top Secret files", "High-clearance process leaking data into a lower-classified file", "Corrupting system integrity levels"],
    correctIndex: 1,
    intuition: "Bell-LaPadula locks confidentiality with Simple Security (no read up) and the *-Property (no write down) so secrets cannot flow downward.",
  },
  {
    id: "lore-orgo-1",
    kind: "lore",
    factoryId: "orgo",
    factoryLabel: "Organic Chemistry",
    tag: "Orgo · Mechanism",
    prompt: "Secondary alkyl bromide + bulky tert-butoxide (t-BuOK) in DMSO favors which pathway?",
    options: ["SN2 Inversion", "E2 Hofmann Alkene", "SN1 Carbocation"],
    correctIndex: 1,
    intuition: "Bulky t-BuOK cannot squeeze past 2° sterics for backside SN2, so it strips the least-hindered β-proton via E2.",
  },
  {
    id: "lore-orgo-2",
    kind: "lore",
    factoryId: "orgo",
    factoryLabel: "Organic Chemistry",
    tag: "Orgo · Spectroscopy",
    prompt: "A broad IR band from 3200–3550 cm⁻¹ plus zero carbonyl peak around 1715 cm⁻¹ points to:",
    options: ["Alcohol (O–H)", "Carboxylic Acid", "Ketone"],
    correctIndex: 0,
    intuition: "An alcohol gives a smooth O–H stretch without a C=O peak; acids span 2500–3300 cm⁻¹ AND show C=O near 1710 cm⁻¹.",
  },
  {
    id: "lore-genchem-1",
    kind: "lore",
    factoryId: "genchem",
    factoryLabel: "General Chemistry",
    tab: "gas-lab",
    tag: "GenChem · Gases & Thermo",
    prompt: "Seal a rigid cylinder of ideal gas and double its Kelvin temperature from 300 K to 600 K. What happens to pressure?",
    options: ["Stays constant", "Doubles (2×)", "Quadruples (4×)"],
    correctIndex: 1,
    intuition: "With fixed volume V and moles n, PV = nRT gives P ∝ T (in Kelvin), so doubling absolute temperature doubles molecular wall impulse.",
  },
  {
    id: "lore-biochem-1",
    kind: "lore",
    factoryId: "biochem",
    factoryLabel: "Biochemistry",
    tab: "fold-lab",
    tag: "Biochem · Enzymes",
    prompt: "Adding a pure competitive inhibitor in the presence of excess substrate changes Michaelis-Menten kinetics how?",
    options: ["Raises apparent Km while Vmax stays unchanged", "Lowers Vmax with Km unchanged", "Eliminates substrate binding forever"],
    correctIndex: 0,
    intuition: "Competitive inhibitors wrestle for the active site so more substrate (higher Km) reaches ½Vmax, yet flooding substrate still reaches full Vmax.",
  },
  {
    id: "lore-culinary-1",
    kind: "lore",
    factoryId: "culinary",
    factoryLabel: "Kitchen Chemistry",
    tab: "steak-lab",
    tag: "Culinary · Maillard Crust",
    prompt: "Why does blotting a steak bone-dry before searing create a deeper browned crust in the same 90-second sear?",
    options: ["Water boils at 100°C, stealing energy before reaching ~140°C+ Maillard", "Salt dissolves protein faster", "Dry meat prevents smoke"],
    correctIndex: 0,
    intuition: "Surface moisture pins the exterior at 100°C boiling point via latent heat of vaporization, delaying rapid Maillard browning (>140°C).",
  },
  {
    id: "lore-q-1",
    kind: "lore",
    factoryId: "quantum",
    factoryLabel: "Quantum Mechanics",
    tag: "Quantum · Circuits",
    prompt: "On the Bloch sphere, applying H → Z → H transforms |0⟩ identically to which single gate?",
    options: ["Identity (I)", "Pauli-X (|1⟩)", "Phase (S)"],
    correctIndex: 1,
    intuition: "H rotates Z-axis states to X-axis; Z flips |+⟩ to |−⟩; second H rotates |−⟩ straight onto |1⟩.",
  },
  {
    id: "lore-q-2",
    kind: "lore",
    factoryId: "quantum",
    factoryLabel: "Quantum Mechanics",
    tag: "Quantum · Entanglement",
    prompt: "For a maximally entangled Bell state |Φ+⟩ = (|00⟩+|11⟩)/√2, what is single-qubit purity Tr(ρA²)?",
    options: ["1.0 (pure)", "0.5 (maximally mixed)", "0.0"],
    correctIndex: 1,
    intuition: "Inspecting qubit A alone discards correlation phases with B, leaving a 50/50 mixed density matrix of purity 0.5.",
  },
  {
    id: "lore-cyb-1",
    kind: "lore",
    factoryId: "cyber",
    factoryLabel: "Cybersecurity",
    tag: "Cyber · JWT",
    prompt: "Can anyone read claims inside a standard HS256 JWT without possessing the HMAC signing secret?",
    options: ["No, payload is AES encrypted", "Yes — Base64URL only encodes, never encrypts", "Only with public key"],
    correctIndex: 1,
    intuition: "JWS tokens sign Base64URL JSON headers/payloads in plaintext; never stash secrets or PII inside standard JWT claims.",
  },
  {
    id: "lore-cyb-2",
    kind: "lore",
    factoryId: "cyber",
    factoryLabel: "Cybersecurity",
    tag: "Cyber · TLS 1.3",
    prompt: "Why did TLS 1.3 remove static RSA key transport in favor of ephemeral ECDHE?",
    options: ["Smaller certificates", "Forward secrecy — leaked keys never decrypt past recordings", "Works over UDP only"],
    correctIndex: 1,
    intuition: "Ephemeral session Diffie-Hellman keys vanish after each connection, protecting archived traffic from future key theft.",
  },
  {
    id: "lore-ml-1",
    kind: "lore",
    factoryId: "ml",
    factoryLabel: "ML & Deep Learning",
    tag: "ML · Backprop",
    prompt: "Why does Layer-1 gradient vanish in an 8-layer Sigmoid net without skip connections?",
    options: ["max σ'(z) = 0.25 compounds as 0.25⁸", "ReLU dead zone", "AdamW weight decay"],
    correctIndex: 0,
    intuition: "Multiplying slopes ≤ 0.25 backward shrinks Layer-1 updates exponentially unless residual highways (I + dF/dx) carry gradients.",
  },
  {
    id: "lore-ml-2",
    kind: "lore",
    factoryId: "ml",
    factoryLabel: "ML & Deep Learning",
    tag: "ML · Metrics",
    prompt: "With 1% positive class prevalence, a dummy all-zero classifier hits 99% Accuracy. Which metric exposes false-alarm cost?",
    options: ["ROC-AUC", "PR-AUC (Precision–Recall)", "R-squared"],
    correctIndex: 1,
    intuition: "Precision = TP/(TP+FP) directly reflects false alerts without hiding behind the huge True Negative pool.",
  },
  {
    id: "lore-llm-1",
    kind: "lore",
    factoryId: "llm",
    factoryLabel: "Transformers & LLMs",
    tag: "LLMs · Attention",
    prompt: "Where must causal decoders add the upper-triangular -∞ mask in self-attention?",
    options: ["Right BEFORE softmax", "Right AFTER multiplying V", "After LayerNorm only"],
    correctIndex: 0,
    intuition: "Inserting -∞ before softmax sets exp(-∞) = 0 cleanly and renormalizes allowed past tokens to sum to 1.",
  },
  {
    id: "lore-llm-2",
    kind: "lore",
    factoryId: "llm",
    factoryLabel: "Transformers & LLMs",
    tag: "LLMs · Local Inference",
    prompt: "What do `-ctk q8_0 -ctv q8_0` flags save most directly during 16K-context local inference?",
    options: ["Disk installer size", "~50% of KV-cache VRAM growth", "Tokenizer build time"],
    correctIndex: 1,
    intuition: "Quantizing stored Key and Value cache tensors from FP16 down to 8-bit cuts context memory footprint in half.",
  },
  {
    id: "lore-ag-1",
    kind: "lore",
    factoryId: "agents",
    factoryLabel: "Agentic AI & Evals",
    tag: "Agents · RAG",
    prompt: "Users search exact ticket codes like `ERR_4092_KV_SYNC` and dense cosine misses them. Fastest fix?",
    options: ["Hybrid BM25 + Dense fused via RRF", "Double chunk overlap to 80%", "Raise temperature to 1.4"],
    correctIndex: 0,
    intuition: "BM25 locks exact lexical identifiers while dense embeddings capture semantics; Reciprocal Rank Fusion merges both cleanly.",
  },
  {
    id: "lore-ag-2",
    kind: "lore",
    factoryId: "agents",
    factoryLabel: "Agentic AI & Evals",
    tag: "Agents · Security",
    prompt: "Why can't a system prompt rule alone prevent indirect prompt injection from triggering an outbound email tool?",
    options: ["Models ignore system prompts", "Prompts are probabilistic; capability gates & human confirmation must live in code", "Emails bypass JSON"],
    correctIndex: 1,
    intuition: "Adversarial retrieved tokens share the context stream; hard authorization gates belong in deterministic server code.",
  },
  {
    id: "lore-gd-1",
    kind: "lore",
    factoryId: "gamedesign",
    factoryLabel: "Game Design & UE5",
    tab: "pacing-lab",
    tag: "Game Design · Feel",
    prompt: "Why do responsive platformers add ~100 ms of Coyote Time after running off a ledge?",
    options: ["Punish late jumps", "Match human visual-reaction expectations at cliff edges instead of pixel-strict physics", "Reduce frame rate"],
    correctIndex: 1,
    intuition: "Human input happens slightly late near ledges; granting a tiny forgiveness window feels crisp rather than buggy.",
  },
  {
    id: "lore-ge-1",
    kind: "lore",
    factoryId: "gameeng",
    factoryLabel: "Game Engineering",
    tab: "quadtree-lab",
    tag: "Game Eng · Spatial Partition",
    prompt: "How does a Quadtree speed up 2D broadphase collision checks across 400 dynamic actors?",
    options: ["Cuts N² pairwise tests down toward O(N log N) local cell queries", "Runs physics on GPU shaders only", "Eliminates triangle meshes"],
    correctIndex: 0,
    intuition: "Subdividing dense zones recursively restricts collision tests strictly to actors sharing nearby bounding quadrants.",
  },
  {
    id: "lore-la-1",
    kind: "lore",
    factoryId: "linalg",
    factoryLabel: "Visual Linear Algebra",
    tab: "matrix-lab",
    tag: "Linear Algebra · Matrices",
    prompt: "A 2×2 transformation matrix has determinant det(A) = 0. What happens geometrically to the entire unit square?",
    options: ["Rotates 90° preserving area", "Collapses 2D space onto a 1D line (or point) with zero area", "Scales area uniformly by 2×"],
    correctIndex: 1,
    intuition: "Because |det(A)| equals signed area scaling, det(A) = 0 means columns became collinear, squashing all 2D area flat and killing invertibility.",
  },
  {
    id: "lore-la-2",
    kind: "lore",
    factoryId: "linalg",
    factoryLabel: "Visual Linear Algebra",
    tab: "dot-lab",
    tag: "Linear Algebra · Dot Product",
    prompt: "In an enemy vision cone test, `dot(forwardUnit, toPlayerUnit)` equals `0.0`. Where is the player standing?",
    options: ["Directly ahead", "Exactly 90° perpendicular to the guard's gaze", "Directly behind"],
    correctIndex: 1,
    intuition: "Normalized dot product equals cos(θ); cos(90°) = 0 marks the exact orthogonal boundary between front half-space and rear.",
  },
  {
    id: "lore-ps-1",
    kind: "lore",
    factoryId: "probstats",
    factoryLabel: "Probability & Monte Carlo",
    tab: "bayes-lab",
    tag: "ProbStats · Bayes Rule",
    prompt: "A 95%-accurate test flags someone positive for a condition that affects 1% of people. Why is the true sick chance still below 20%?",
    options: ["False positives from the 99% healthy base rate outnumber true positives (~50 vs ~9.5)", "Sensitivity decreases with age", "Variance doubles under sampling"],
    correctIndex: 0,
    intuition: "In 1,000 people: 10 are sick (~9.5 test +), while 990 are healthy (~50 test +), making posterior P(Sick | +) ≈ 16%.",
  },
  {
    id: "lore-ps-2",
    kind: "lore",
    factoryId: "probstats",
    factoryLabel: "Probability & Monte Carlo",
    tab: "clt-lab",
    tag: "ProbStats · CLT",
    prompt: "If you average `N = 25` draws from a wildly U-shaped or skewed die instead of `N = 1`, what shape do those sample means converge toward?",
    options: ["An even wider U-shape", "A narrow Bell (Gaussian) curve with standard deviation σ/√N", "A flat uniform bar"],
    correctIndex: 1,
    intuition: "By the Central Limit Theorem, summing independent draws washes out extremes into a Normal curve whose spread shrinks as 1/√N.",
  },
  {
    id: "lore-net-1",
    kind: "lore",
    factoryId: "networking",
    factoryLabel: "Networking Internals",
    tab: "handshake-lab",
    tag: "Networking · TCP AIMD",
    prompt: "When TCP detects a dropped packet during steady Additive Increase streaming, how does AIMD adjust congestion window `cwnd`?",
    options: ["Drops cwnd linearly by 1 MSS", "Halves cwnd multiplicatively (× 0.5) to drain router queues fast", "Restarts at 100 MSS"],
    correctIndex: 1,
    intuition: "Additive Increase probes gently (+1 MSS/RTT), while Multiplicative Decrease cuts cwnd in half on loss, producing the iconic sawtooth.",
  },
  {
    id: "lore-net-2",
    kind: "lore",
    factoryId: "networking",
    factoryLabel: "Networking Internals",
    tab: "subnet-lab",
    tag: "Networking · CIDR",
    prompt: "A router holds three matching routes for `10.42.8.150`: `/16`, `/24`, and `/25`. Which rule picks the winning next hop?",
    options: ["Lowest metric /16 summary", "Longest-Prefix Match (/25 — most specific host bits)", "First entry alphabetically"],
    correctIndex: 1,
    intuition: "IP forwarding always picks the Longest-Prefix Match because more matching network bits identify the narrowest, most exact destination.",
  },
  {
    id: "lore-phys-1",
    kind: "lore",
    factoryId: "physics",
    factoryLabel: "Classical Physics",
    tab: "projectile-lab",
    tag: "Physics · Kinematics",
    prompt: "At the highest peak of a 45° projectile arc (vacuum), what is the projectile's vertical acceleration?",
    options: ["0 m/s² (paused at apex)", "Still 9.81 m/s² downward — only vertical velocity vy crosses 0!", "Equal to launch speed vx"],
    correctIndex: 1,
    intuition: "Gravity never switches off at peak height—vy passes continuously from upward (+) through 0 into downward (−) at constant −9.81 m/s².",
  },
  {
    id: "lore-phys-2",
    kind: "lore",
    factoryId: "physics",
    factoryLabel: "Classical Physics",
    tab: "thermo-lab",
    tag: "Physics · Carnot",
    prompt: "An ideal engine runs between 327°C (600 K) and 27°C (300 K). What is its Carnot efficiency ceiling?",
    options: ["91.7% (using Celsius)", "50.0% (`1 − 300 K / 600 K`)", "100% if frictionless"],
    correctIndex: 1,
    intuition: "Carnot's Second Law limit requires absolute Kelvin temperatures (`1 − Tc/Th`), capping even zero-friction engines at 50%.",
  },
  {
    id: "lore-alg-1",
    kind: "lore",
    factoryId: "algebra",
    factoryLabel: "Visual Algebra",
    tab: "exp-log-lab",
    tag: "Algebra · Percent & Powers",
    prompt: "A stock climbs +25%, then drops −25%. Relative to where it started, where does the price end?",
    options: ["Exactly back at 0% (0 net change)", "Down −6.25% (`1.25 × 0.75 = 0.9375`)", "Up +2.5%"],
    correctIndex: 1,
    intuition: "Percentage changes multiply rather than add: reversing `×1.25` cleanly requires `×0.80` (`−20%`), whereas `−25%` overshoots downward!",
  },
  {
    id: "lore-calc-1",
    kind: "lore",
    factoryId: "calculus",
    factoryLabel: "Visual Calculus",
    tab: "slope-lab",
    tag: "Calculus · Gradients",
    prompt: "On a 2D smooth loss surface, in which compass direction does the Gradient vector `∇f(x, y)` always point?",
    options: ["Straight downhill along decreasing loss", "Straight UPHILL in the steepest ascent direction (so Descent takes `−∇f`)", "Always parallel to the x-axis"],
    correctIndex: 1,
    intuition: "The gradient always points maximally uphill perpendicular to contours—which is why ML Gradient Descent subtracts `−η∇f`!",
  },
  {
    id: "lore-sys-1",
    kind: "lore",
    factoryId: "systems",
    factoryLabel: "Systems & C++",
    tab: "cache-lab",
    tag: "Systems · Cache Lines",
    prompt: "Why does summing 1 million numbers inside a contiguous C++ array (`std::vector`) run dramatically faster than following 1 million heap linked-list nodes?",
    options: ["CPUs skip addition on arrays", "Sequential loops stream pre-fetched 64-byte L1 cache lines, whereas random heap pointers stall every hop waiting for RAM", "Linked lists use float64 automatically"],
    correctIndex: 1,
    intuition: "Modern CPUs spend ~200× longer waiting for an uncached RAM fetch (~100 ns) than an L1 cache hit (~0.5 ns), making spatial locality king!",
  },
  {
    id: "lore-bio-1",
    kind: "lore",
    factoryId: "cellbio",
    factoryLabel: "Cell Bio & Genetics",
    tab: "membrane-lab",
    tag: "Cell Bio · Osmosis",
    prompt: "Why do hospital IV bags drip `0.9% NaCl` isotonic saline instead of pure sterile distilled water?",
    options: ["Pure distilled water is hypotonic and floods red blood cells via osmosis until they swell and burst", "Salt feeds red blood cell DNA", "Pure water freezes at 37°C"],
    correctIndex: 0,
    intuition: "Water always flows across semi-permeable membranes toward higher solute concentration ('salt sucks'); matching blood's `~0.3 M` solute prevents lysis!",
  },
  {
    id: "lore-algo-1",
    kind: "lore",
    factoryId: "algorithms",
    factoryLabel: "Algorithms & Data Structures",
    tab: "bigo-lab",
    tag: "Algorithms · Scaling",
    prompt: "Doubling input size N makes Server A run 4× slower while Server B takes only +1 extra probe. Which complexities fit them?",
    options: ["O(N²) and O(log N)", "O(N) and O(1)", "O(2ⁿ) and O(N)"],
    correctIndex: 0,
    intuition: "`(2N)² = 4N²` quadruples quadratic work while `log₂(2N) = log₂(N) + 1` adds a single binary halving step!",
  },
  {
    id: "lore-econ-1",
    kind: "lore",
    factoryId: "economics",
    factoryLabel: "Economics & Game Theory",
    tab: "gametheory-lab",
    tag: "Economics · Game Theory",
    prompt: "In Robert Axelrod's iterated Prisoner's Dilemma tournaments across repeated rounds, which rule consistently beat ruthless cheaters?",
    options: ["Always Defect blindly", "Tit-for-Tat (cooperate first, punish betrayal once, then forgive cleanly!)", "Random coin tosses"],
    correctIndex: 1,
    intuition: "Repeated interaction ('Shadow of the Future') rewards nice, clear, retaliatory reciprocity cleanly over one-shot backstabbing.",
  },
  {
    id: "lore-rhet-1",
    kind: "lore",
    factoryId: "rhetoric",
    factoryLabel: "Writing & Rhetoric Lab",
    tab: "clarity-lab",
    tag: "Rhetoric · Clarity",
    prompt: "Apply William Zinsser's active-verb fix cleanly to: `'The committee conducted an examination of the data in order to reach a decision'`:",
    options: ["'An examination was made by the committee to utilize data decisions.'", "'The committee examined the data to decide.'", "'In order to decide cleanly, data examination was conducted.'"],
    correctIndex: 1,
    intuition: "Unpacking zombie `-tion` nouns (`examination -> examined`, `decision -> decide`) and deleting `in order to` slashes bloat cleanly!",
  },
  {
    id: "lore-psy-1",
    kind: "lore",
    factoryId: "cogpsych",
    factoryLabel: "Cognitive Psych & Memory",
    tab: "forgetting-lab",
    tag: "CogPsych · Retrieval",
    prompt: "Why does CogWorks rely on expanding SM-2 self-quizzes rather than smooth highlighted notes for 30-day mastery?",
    options: ["Active Recall right as forgetting starts rebuilds neural retrieval cues, while rereading creates false fluency illusions!", "Color ink fades after 7 days", "Working Memory stores 50 isolated items automatically"],
    correctIndex: 0,
    intuition: "Desirable difficulty during retrieval signals synapses cleanly (`Testing Effect`), holding retention high with minimal total time.",
  },
  {
    id: "lore-log-1",
    kind: "lore",
    factoryId: "logic",
    factoryLabel: "Logic & Causal Reasoning",
    tab: "causal-lab",
    tag: "Logic · Causality",
    prompt: "Clinic B outperforms Clinic A inside BOTH Mild (96%>92%) and Severe (60%>50%) patients, yet loses the total pooled score. Why?",
    options: ["Simpson's Paradox: Clinic B treated far heavier Severe cases, dragging weighted average below A's mostly mild pool!", "Hospital arithmetic rounds percentages down", "Collider filtering deleted mild survivors"],
    correctIndex: 0,
    intuition: "Unequal severity-group weights flip pooled totals opposite every subgroup trend—always disaggregate confounded cohorts cleanly!",
  },
];

const STREAK_KEY = "cogworks_spark_streak_v1";

export function loadSparkStreak(): SparkStreak {
  try {
    const raw = window.localStorage.getItem(STREAK_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { current: Number(p.current || 0), best: Number(p.best || 0) };
    }
  } catch {
    // ignore storage errors
  }
  return { current: 0, best: 0 };
}

export function clearSparkStreak(): void {
  try {
    window.localStorage.removeItem(STREAK_KEY);
  } catch {
    // ignore storage errors
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cogworks:spark-streak-change"));
  }
}

export function DailySparkModal({
  open,
  onClose,
  onJumpFactory,
  onStreakChange,
}: {
  open: boolean;
  onClose: () => void;
  onJumpFactory: (factoryId: string, tab?: string) => void;
  onStreakChange?: (streak: SparkStreak) => void;
}) {
  const daySeed = Math.floor(Date.now() / 86400000);
  const [quoteIdx, setQuoteIdx] = useState(() => daySeed % SPARK_QUOTES.length);
  const [cogMode, setCogMode] = useState<"all" | "wield" | "lore">("all");
  const [cogCursor, setCogCursor] = useState(() => daySeed % QUICK_COGS.length);
  const [picked, setPicked] = useState<number | null>(null);
  const [streak, setStreak] = useState<SparkStreak>(loadSparkStreak);
  const { openAthena } = useNavigation();
  const glass = useGlassSurface();

  useEffect(() => {
    if (!open) return;
    setStreak(loadSparkStreak());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const pool = useMemo(() => {
    if (cogMode === "all") return QUICK_COGS;
    return QUICK_COGS.filter((c) => c.kind === cogMode);
  }, [cogMode]);

  const activeCog = pool[cogCursor % pool.length] || QUICK_COGS[0];
  const activeQuote = SPARK_QUOTES[quoteIdx % SPARK_QUOTES.length];

  if (!open) return null;

  const handleShuffleQuote = () => {
    setQuoteIdx((prev) => (prev + 1 + Math.floor(Math.random() * (SPARK_QUOTES.length - 1))) % SPARK_QUOTES.length);
  };

  const handlePickOption = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    const hit = idx === activeCog.correctIndex;
    const nextCurrent = hit ? streak.current + 1 : 0;
    const next = { current: nextCurrent, best: Math.max(streak.best, nextCurrent) };
    setStreak(next);
    onStreakChange?.(next);
    try {
      window.localStorage.setItem(STREAK_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleNextCog = () => {
    setPicked(null);
    setCogCursor((prev) => (prev + 1) % pool.length);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-colors ${
        glass.isFrosted ? "bg-slate-950/35 backdrop-blur-[2px]" : "bg-slate-950/80 backdrop-blur-sm"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Daily Spark & Quick Cog"
    >
      <div
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        className="cw-glass-surface w-full max-w-2xl overflow-hidden rounded-3xl border border-white/15 transition-[background-color,backdrop-filter] duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/80 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-500/35 bg-gradient-to-br from-amber-500/20 to-purple-500/20 text-amber-300">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">Daily Spark &amp; Quick Cog</h2>
              <p className="text-[11px] text-slate-400">10-second warmup across CogWorks studios</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <GlassOpacityControl
              glassOpacity={glass.glassOpacity}
              lastFrosted={glass.lastFrosted}
              isFrosted={glass.isFrosted}
              onUpdateOpacity={glass.updateGlassOpacity}
              onToggleMode={glass.toggleGlassMode}
              accent="indigo"
              ariaLabel="Daily Spark background opacity"
            />
            <button
              onClick={onClose}
              aria-label="Close Daily Spark"
              className="rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:border-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {/* Top: Daily Thinker Quote */}
          <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-900/90 via-slate-900/75 to-indigo-950/25 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                <Quote className="h-3.5 w-3.5" />
                <span>Daily Spark · {activeQuote.field}</span>
              </span>
              <button
                onClick={handleShuffleQuote}
                title="Next quote"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/90 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-indigo-500/45 hover:text-white"
              >
                <Shuffle className="h-3 w-3" />
                Shuffle
              </button>
            </div>
            <p className="text-sm font-medium leading-relaxed text-slate-100">"{activeQuote.text}"</p>
            <div className="mt-2 text-xs font-semibold text-slate-400">— {activeQuote.author}</div>
          </div>

          {/* Bottom: Interactive Quick Cog Challenge */}
          <div className="space-y-3 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-purple-950/25 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-purple-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Quick Cog</span>
                </span>
                <span className="rounded border border-slate-800 bg-slate-950/90 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
                  {activeCog.tag}
                </span>
              </div>

              <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-[11px]">
                {(
                  [
                    { id: "all", label: "Mixed" },
                    { id: "wield", label: "Applied" },
                    { id: "lore", label: "Lore" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setCogMode(m.id);
                      setPicked(null);
                      setCogCursor(0);
                    }}
                    className={`rounded-md px-2.5 py-0.5 font-semibold transition ${
                      cogMode === m.id ? "bg-purple-500/25 text-purple-200" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-sm font-medium leading-relaxed text-slate-100">{activeCog.prompt}</p>

            <div className="flex flex-wrap items-center gap-2">
              {activeCog.options.map((opt, i) => {
                const isPicked = picked === i;
                const isCorrectOpt = i === activeCog.correctIndex;
                let btnCls = "border-slate-700/80 bg-slate-950/85 text-slate-200 hover:border-purple-500/50 hover:text-white";
                if (picked !== null) {
                  if (isCorrectOpt) {
                    btnCls = "border-emerald-500/60 bg-emerald-500/20 text-emerald-200";
                  } else if (isPicked) {
                    btnCls = "border-rose-500/60 bg-rose-500/20 text-rose-200";
                  } else {
                    btnCls = "border-slate-800/60 bg-slate-950/40 text-slate-500";
                  }
                }
                return (
                  <button
                    key={opt}
                    onClick={() => handlePickOption(i)}
                    disabled={picked !== null}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${btnCls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="space-y-3 pt-1">
                <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/85 px-3 py-2.5 text-xs leading-relaxed text-slate-300">
                  {picked === activeCog.correctIndex ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <span>{activeCog.intuition}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => onJumpFactory(activeCog.factoryId, activeCog.tab)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <span>Open {activeCog.factoryLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        onClose();
                        openAthena({
                          factoryId: activeCog.factoryId,
                          topic: activeCog.tag,
                          prompt: `Explain why "${activeCog.options[activeCog.correctIndex]}" is right for: ${activeCog.prompt}`,
                          contextText: `Quick Cog (${activeCog.tag})\nPrompt: ${activeCog.prompt}\nCorrect Answer: ${activeCog.options[activeCog.correctIndex]}\nIntuition: ${activeCog.intuition}`,
                          revealAnswer: true,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>Ask Athena</span>
                    </button>
                  </div>

                  <button
                    onClick={handleNextCog}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/45 bg-purple-500/20 px-3.5 py-1.5 text-xs font-semibold text-purple-100 hover:bg-purple-500/30"
                  >
                    <span>Next Cog</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
