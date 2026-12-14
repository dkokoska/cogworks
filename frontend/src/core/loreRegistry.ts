import { CODEX_INTRO_CHAPTERS } from "./codexIntroChapters";
import type { CodexChapter } from "./components/LoreCodexTab";
import { AGENTS_CODEX_CHAPTERS } from "../factories/agents/codexData";
import { ALGEBRA_CODEX_CHAPTERS } from "../factories/algebra/codexData";
import { ALGORITHMS_CODEX_CHAPTERS } from "../factories/algorithms/codexData";
import { ASTRO_CODEX_CHAPTERS } from "../factories/astro/codexData";
import { BIOCHEM_CODEX_CHAPTERS } from "../factories/biochem/codexData";
import { CALCULUS_CODEX_CHAPTERS } from "../factories/calculus/codexData";
import { CELLBIO_CODEX_CHAPTERS } from "../factories/cellbio/codexData";
import { CISSP_CODEX_CHAPTERS } from "../factories/cissp/cisspCodex";
import { COGPSYCH_CODEX_CHAPTERS } from "../factories/cogpsych/codexData";
import { COMPORG_CODEX_CHAPTERS } from "../factories/comporg/codexData";
import { CULINARY_CODEX_CHAPTERS } from "../factories/culinary/codexData";
import { CYBER_CODEX_CHAPTERS } from "../factories/cyber/codexData";
import { DIFFEQ_CODEX_CHAPTERS } from "../factories/diffeq/codexData";
import { EARTHLIFE_CODEX_CHAPTERS } from "../factories/earthlife/codexData";
import { ECONOMICS_CODEX_CHAPTERS } from "../factories/economics/codexData";
import { EM_CODEX_CHAPTERS } from "../factories/em/codexData";
import { GAMEDESIGN_CODEX_CHAPTERS } from "../factories/gamedesign/codexData";
import { GAMEENG_CODEX_CHAPTERS } from "../factories/gameeng/codexData";
import { GENCHEM_CODEX_CHAPTERS } from "../factories/genchem/codexData";
import { GEOPOLITICS_CODEX_CHAPTERS } from "../factories/geopolitics/codexData";
import { INFOTHEORY_CODEX_CHAPTERS } from "../factories/infotheory/codexData";
import { LINALG_CODEX_CHAPTERS } from "../factories/linalg/codexData";
import { LLM_CODEX_CHAPTERS } from "../factories/llm/codexData";
import { LOGIC_CODEX_CHAPTERS } from "../factories/logic/codexData";
import { MCAT_CODEX_CHAPTERS } from "../factories/mcat/mcatCodex";
import { ML_CODEX_CHAPTERS } from "../factories/ml/codexData";
import { MUSIC_CODEX_CHAPTERS } from "../factories/music/codexData";
import { NETWORKING_CODEX_CHAPTERS } from "../factories/networking/codexData";
import { NEURO_CODEX_CHAPTERS } from "../factories/neuro/codexData";
import { ORGO_CODEX_CHAPTERS } from "../factories/orgo/codexData";
import { PHILOSOPHY_CODEX_CHAPTERS } from "../factories/philosophy/codexData";
import { PHYSICS_CODEX_CHAPTERS } from "../factories/physics/codexData";
import { PHYSIOLOGY_CODEX_CHAPTERS } from "../factories/physiology/codexData";
import { PROBSTATS_CODEX_CHAPTERS } from "../factories/probstats/codexData";
import { QUANTUM_CODEX_CHAPTERS } from "../factories/quantum/codexData";
import { RELIGION_CODEX_CHAPTERS } from "../factories/religion/codexData";
import { RELATIVITY_CODEX_CHAPTERS } from "../factories/relativity/codexData";
import { RHETORIC_CODEX_CHAPTERS } from "../factories/rhetoric/codexData";
import { SYSTEMS_CODEX_CHAPTERS } from "../factories/systems/codexData";

import { FACTORY_META_MAP } from "./factoryTaxonomy";
export { FACTORY_META_MAP };

export const ALL_CODEX_SOURCES: { factoryId: string; chapters: CodexChapter<any>[] }[] = [
  { factoryId: "orgo", chapters: [CODEX_INTRO_CHAPTERS.orgo, ...ORGO_CODEX_CHAPTERS] },
  { factoryId: "genchem", chapters: [CODEX_INTRO_CHAPTERS.genchem, ...GENCHEM_CODEX_CHAPTERS] },
  { factoryId: "biochem", chapters: [CODEX_INTRO_CHAPTERS.biochem, ...BIOCHEM_CODEX_CHAPTERS] },
  { factoryId: "culinary", chapters: [CODEX_INTRO_CHAPTERS.culinary, ...CULINARY_CODEX_CHAPTERS] },
  { factoryId: "quantum", chapters: [CODEX_INTRO_CHAPTERS.quantum, ...QUANTUM_CODEX_CHAPTERS] },
  { factoryId: "cyber", chapters: [CODEX_INTRO_CHAPTERS.cyber, ...CYBER_CODEX_CHAPTERS] },
  { factoryId: "ml", chapters: [CODEX_INTRO_CHAPTERS.ml, ...ML_CODEX_CHAPTERS] },
  { factoryId: "llm", chapters: [CODEX_INTRO_CHAPTERS.llm, ...LLM_CODEX_CHAPTERS] },
  { factoryId: "agents", chapters: [CODEX_INTRO_CHAPTERS.agents, ...AGENTS_CODEX_CHAPTERS] },
  { factoryId: "gamedesign", chapters: [CODEX_INTRO_CHAPTERS.gamedesign, ...GAMEDESIGN_CODEX_CHAPTERS] },
  { factoryId: "gameeng", chapters: [CODEX_INTRO_CHAPTERS.gameeng, ...GAMEENG_CODEX_CHAPTERS] },
  { factoryId: "cissp", chapters: [CODEX_INTRO_CHAPTERS.cissp, ...CISSP_CODEX_CHAPTERS] },
  { factoryId: "mcat", chapters: [CODEX_INTRO_CHAPTERS.mcat, ...MCAT_CODEX_CHAPTERS] },
  { factoryId: "linalg", chapters: [CODEX_INTRO_CHAPTERS.linalg, ...LINALG_CODEX_CHAPTERS] },
  { factoryId: "probstats", chapters: [CODEX_INTRO_CHAPTERS.probstats, ...PROBSTATS_CODEX_CHAPTERS] },
  { factoryId: "networking", chapters: [CODEX_INTRO_CHAPTERS.networking, ...NETWORKING_CODEX_CHAPTERS] },
  { factoryId: "physics", chapters: [CODEX_INTRO_CHAPTERS.physics, ...PHYSICS_CODEX_CHAPTERS] },
  { factoryId: "algebra", chapters: [CODEX_INTRO_CHAPTERS.algebra, ...ALGEBRA_CODEX_CHAPTERS] },
  { factoryId: "calculus", chapters: [CODEX_INTRO_CHAPTERS.calculus, ...CALCULUS_CODEX_CHAPTERS] },
  { factoryId: "systems", chapters: [CODEX_INTRO_CHAPTERS.systems, ...SYSTEMS_CODEX_CHAPTERS] },
  { factoryId: "cellbio", chapters: [CODEX_INTRO_CHAPTERS.cellbio, ...CELLBIO_CODEX_CHAPTERS] },
  { factoryId: "algorithms", chapters: [CODEX_INTRO_CHAPTERS.algorithms, ...ALGORITHMS_CODEX_CHAPTERS] },
  { factoryId: "economics", chapters: [CODEX_INTRO_CHAPTERS.economics, ...ECONOMICS_CODEX_CHAPTERS] },
  { factoryId: "rhetoric", chapters: [CODEX_INTRO_CHAPTERS.rhetoric, ...RHETORIC_CODEX_CHAPTERS] },
  { factoryId: "cogpsych", chapters: [CODEX_INTRO_CHAPTERS.cogpsych, ...COGPSYCH_CODEX_CHAPTERS] },
  { factoryId: "logic", chapters: [CODEX_INTRO_CHAPTERS.logic, ...LOGIC_CODEX_CHAPTERS] },
  { factoryId: "music", chapters: [CODEX_INTRO_CHAPTERS.music, ...MUSIC_CODEX_CHAPTERS] },
  { factoryId: "astro", chapters: [CODEX_INTRO_CHAPTERS.astro, ...ASTRO_CODEX_CHAPTERS] },
  { factoryId: "geopolitics", chapters: [CODEX_INTRO_CHAPTERS.geopolitics, ...GEOPOLITICS_CODEX_CHAPTERS] },
  { factoryId: "religion", chapters: [CODEX_INTRO_CHAPTERS.religion, ...RELIGION_CODEX_CHAPTERS] },
  { factoryId: "philosophy", chapters: [CODEX_INTRO_CHAPTERS.philosophy, ...PHILOSOPHY_CODEX_CHAPTERS] },
  { factoryId: "em", chapters: [CODEX_INTRO_CHAPTERS.em, ...EM_CODEX_CHAPTERS] },
  { factoryId: "relativity", chapters: [CODEX_INTRO_CHAPTERS.relativity, ...RELATIVITY_CODEX_CHAPTERS] },
  { factoryId: "physiology", chapters: [CODEX_INTRO_CHAPTERS.physiology, ...PHYSIOLOGY_CODEX_CHAPTERS] },
  { factoryId: "neuro", chapters: [CODEX_INTRO_CHAPTERS.neuro, ...NEURO_CODEX_CHAPTERS] },
  { factoryId: "diffeq", chapters: [CODEX_INTRO_CHAPTERS.diffeq, ...DIFFEQ_CODEX_CHAPTERS] },
  { factoryId: "infotheory", chapters: [CODEX_INTRO_CHAPTERS.infotheory, ...INFOTHEORY_CODEX_CHAPTERS] },
  { factoryId: "comporg", chapters: [CODEX_INTRO_CHAPTERS.comporg, ...COMPORG_CODEX_CHAPTERS] },
  { factoryId: "earthlife", chapters: [CODEX_INTRO_CHAPTERS.earthlife, ...EARTHLIFE_CODEX_CHAPTERS] },
];

export const ALL_PLAY_LAB_SHORTCUTS: {
  factoryId: string;
  title: string;
  subtitle: string;
  tab: string;
  keywords: string;
}[] = [
  {
    factoryId: "quantum",
    title: "Single-Photon Double-Slit Simulator",
    subtitle: "Fire photons one at a time & toggle the Which-Path observer",
    tab: "double-slit",
    keywords: "quantum double slit interference photon wave particle observer",
  },
  {
    factoryId: "ml",
    title: "2D Neural Net Decision-Boundary Painter",
    subtitle: "Paint 2D points & bend boundaries live with ReLU vs. Linear",
    tab: "nn-playground",
    keywords: "ml neural network playground xor relu tanh boundary painter",
  },
  {
    factoryId: "gameeng",
    title: "Quadtree vs. Brute-Force Collision Visualizer",
    subtitle: "Watch O(n²) collision checks drop 15× with spatial trees",
    tab: "quadtree-lab",
    keywords: "gameeng quadtree collision broadphase spatial tree actors",
  },
  {
    factoryId: "cyber",
    title: "Live Packet & Firewall Arena",
    subtitle: "Watch network packets & block SSH/SYN floods without dropping HTTPS",
    tab: "packet-lab",
    keywords: "cyber packet firewall syn flood ddos ssh defense",
  },
  {
    factoryId: "culinary",
    title: "2D Steak & Pan Heat-Diffusion Sim",
    subtitle: "Beat the 100°C steam stall, flip frequently & watch carryover rest",
    tab: "steak-lab",
    keywords: "culinary steak sear heat diffusion maillard carryover rest",
  },
  {
    factoryId: "genchem",
    title: "Live Gas-Laws Piston & Maxwell Speeds",
    subtitle: "Compress pistons, turn up temperature & compare He vs. CO₂ speeds",
    tab: "gas-lab",
    keywords: "genchem gas laws piston boyle charles pressure maxwell boltzmann temperature",
  },
  {
    factoryId: "biochem",
    title: "2D Hydrophobic Protein-Folder Toy",
    subtitle: "Tap beads to mutate polarity & watch folding invert in water vs. lipid",
    tab: "fold-lab",
    keywords: "biochem protein folding hydrophobic collapse lipid membrane denaturation",
  },
  {
    factoryId: "llm",
    title: "Interactive BPE Tokenizer & KV-Cache Lab",
    subtitle: "Step through BPE subword merges & catch strawberry / trailing-space traps",
    tab: "bpe-lab",
    keywords: "llm bpe tokenizer subword merge kv cache strawberry trailing space",
  },
  {
    factoryId: "agents",
    title: "Prompt-Injection Red-Team Arena",
    subtitle: "Attack an agent via untrusted docs & defeat hijacks with harness defenses",
    tab: "injection-lab",
    keywords: "agents prompt injection indirect security taint allowlist approval gate",
  },
  {
    factoryId: "orgo",
    title: "Retrosynthesis Reagent Builder",
    subtitle: "Chain SN2, anti-addition & hydroboration steps to synthesize target molecules",
    tab: "retro-lab",
    keywords: "orgo retrosynthesis synthesis reagent puzzle sn2 anti markovnikov",
  },
  {
    factoryId: "gamedesign",
    title: "Level Flow & Pacing Curve Sketcher",
    subtitle: "Paint 12 encounter beats & keep players inside the Flow Channel",
    tab: "pacing-lab",
    keywords: "gamedesign flow pacing level design difficulty fatigue sawtooth boss",
  },
  {
    factoryId: "linalg",
    title: "2D Basis Matrix Warp & Eigenvector Lab",
    subtitle: "Drag transformed î & ĵ handles, measure det(A) & reveal invariant eigenvector rays",
    tab: "matrix-lab",
    keywords: "linalg linear algebra matrix warp basis eigenvector determinant rank hadamard shear",
  },
  {
    factoryId: "linalg",
    title: "Dot Product, Projection & Cosine Lens",
    subtitle: "Cast orthogonal shadows & switch between Geometry, UE5 Stealth FOV & LLM Embeddings",
    tab: "dot-lab",
    keywords: "linalg dot product cosine similarity projection orthogonal stealth fov embedding",
  },
  {
    factoryId: "linalg",
    title: "Interactive PCA & SVD Cloud Compressor",
    subtitle: "Paint scatter clouds & watch PC1/PC2 principal axes and Rank-1 compression lines",
    tab: "svd-lab",
    keywords: "linalg pca svd principal component compression singular value variance",
  },
  {
    factoryId: "probstats",
    title: "1,000-Dot Bayes Base-Rate Icon Array",
    subtitle: "Spot why false-positive alarms swamp rare 1% detections on live 1,000-icon grids",
    tab: "bayes-lab",
    keywords: "probstats bayes base rate false positive prior posterior sensitivity icon grid",
  },
  {
    factoryId: "probstats",
    title: "Central Limit Theorem & Sampling Lab",
    subtitle: "Morph Skewed & Bimodal distributions into smooth Normal bells via √N averaging",
    tab: "clt-lab",
    keywords: "probstats central limit theorem clt normal bell curve standard error skewed bimodal",
  },
  {
    factoryId: "probstats",
    title: "Monte Carlo π Dartboard & Coin Runs",
    subtitle: "Throw live quarter-circle π darts & bust Gambler's Fallacy post-streak coin odds",
    tab: "montecarlo-lab",
    keywords: "probstats monte carlo pi darts law large numbers gamblers fallacy coin streak",
  },
  {
    factoryId: "networking",
    title: "TCP Handshake & AIMD Congestion Lab",
    subtitle: "Trace SYN-ACK ladders & inject packet drops into live cwnd sawtooth curves",
    tab: "handshake-lab",
    keywords: "networking tcp syn ack handshake congestion aimd cwnd packet drop bdp sawtooth",
  },
  {
    factoryId: "networking",
    title: "DNS Recursive Walk & HTTP/2 Stream Lab",
    subtitle: "Trace cold Root -> TLD -> Auth lookups vs Cache Hit and defeat HoL stalls",
    tab: "dns-lab",
    keywords: "networking dns root tld authoritative cache ttl http2 multiplexing hol blocking quic",
  },
  {
    factoryId: "networking",
    title: "IPv4 Binary CIDR & Longest-Prefix Router",
    subtitle: "Slice /16–/30 masks into Network vs Host bits & probe Longest-Prefix Match",
    tab: "subnet-lab",
    keywords: "networking cidr subnet mask binary prefix routing longest match nat broadcast",
  },
  {
    factoryId: "physics",
    title: "Projectile Kinematics & Moon/Drag Worlds",
    subtitle: "Decouple constant horizontal vx from vertical freefall & compare Earth vs Moon vs air drag",
    tab: "projectile-lab",
    keywords: "physics kinematics projectile gravity moon air drag velocity trajectory newton",
  },
  {
    factoryId: "physics",
    title: "Wave Superposition & Standing Harmonics Lab",
    subtitle: "Cancel overlapping sine waves 180° flat, hear beats & count string harmonic nodes",
    tab: "waves-lab",
    keywords: "physics wave interference cancellation beats standing harmonics nodes acoustics",
  },
  {
    factoryId: "physics",
    title: "1D Fourier Heat Race & Carnot Bound",
    subtitle: "Race Copper vs Cast Iron vs Wood thermal waves & compute Carnot max engine efficiency",
    tab: "thermo-lab",
    keywords: "physics thermodynamics heat conduction fourier copper cast iron carnot efficiency entropy",
  },
  {
    factoryId: "physics",
    title: "Collisions, Incline FBDs & Rollercoaster Track",
    subtitle: "Test elastic vs sticky momentum conservation, slip angle θ and mgh->½mv² speed",
    tab: "mechanics-lab",
    keywords: "physics newton incline friction momentum collision elastic inelastic rollercoaster energy",
  },
  {
    factoryId: "physics",
    title: "Ohm's Law Loops & Faraday Coil Induction",
    subtitle: "Compare series vs parallel R_eq and spin magnets to generate AC EMF",
    tab: "em-lab",
    keywords: "physics circuits ohm resistor series parallel faraday generator induction emf",
  },
  {
    factoryId: "em",
    title: "2D Electrostatic Vector Field & Gauss Flux Lab",
    subtitle: "Plot dipoles & repulsion dead zones and compute Gauss enclosed charge flux",
    tab: "field-lab",
    keywords: "em electromagnetism coulomb electric field dipole gauss flux potential voltage",
  },
  {
    factoryId: "em",
    title: "RC Exponentials, RLC Resonance & Faraday AC Wave",
    subtitle: "Measure 63.2% 1τ capacitor charge, hit RLC f₀ and see EMF lead flux by 90°",
    tab: "circuit-lab",
    keywords: "em circuits rc time constant rlc resonance impedance faraday ac generator lenz",
  },
  {
    factoryId: "em",
    title: "Optics Bench: Fiber-Optic TIR, Lenses & Thin Films",
    subtitle: "Trigger Total Internal Reflection, flip real/virtual lens images & tune AR films",
    tab: "optics-lab",
    keywords: "em optics snell refraction total internal reflection fiber lens focus thin film interference",
  },
  {
    factoryId: "relativity",
    title: "Minkowski Spacetime Cones & Twin Paradox Lab",
    subtitle: "Sweep β to 0.98c and watch ct'/x' axes scissor shut and break twin symmetry",
    tab: "spacetime-lab",
    keywords: "relativity special relativity minkowski light cone twin paradox lorentz time dilation length contraction",
  },
  {
    factoryId: "relativity",
    title: "GPS Satellite Clock Drift & Gravitational Lensing",
    subtitle: "Balance −7.2 μs/d SR vs +45.9 μs/d GR clock drift & bend starlight near horizons",
    tab: "gravity-lab",
    keywords: "relativity general relativity gps satellite clock drift schwarzschild lensing redshift",
  },
  {
    factoryId: "relativity",
    title: "Fe-56 Binding Curve, Fusion/Fission & Standard Model",
    subtitle: "Compare D-T fusion vs U-235 fission mass defect & explore all 17 quantum fields",
    tab: "particles-lab",
    keywords: "relativity nuclear fusion fission binding energy iron 56 half life standard model quarks bosons higgs",
  },
  {
    factoryId: "physiology",
    title: "LV Pressure-Volume Loops & Poiseuille r⁴ Hemodynamics",
    subtitle: "Pump Frank-Starling preload vs afterload and watch r=0.5x spike resistance 16x",
    tab: "cardio-lab",
    keywords: "physiology cardio pv loop frank starling poiseuille heart rate blood pressure",
  },
  {
    factoryId: "physiology",
    title: "Bohr O₂-Hemoglobin Curve & Winter's Renal ABG Analyzer",
    subtitle: "Compare Adult HbA, Fetal HbF & Myoglobin shifts alongside metabolic/respiratory ABG rules",
    tab: "resp-renal-lab",
    keywords: "physiology bohr hemoglobin fetal oxygen curve abg winters nephron kidney",
  },
  {
    factoryId: "physiology",
    title: "Endocrine Glucose Loops & Primary vs Memory IgG Kinetics",
    subtitle: "Compare Type 1 vs Type 2 post-meal curves & anamnestic vaccine antibody surges",
    tab: "endo-immune-lab",
    keywords: "physiology insulin glucagon diabetes type 1 type 2 mhc immune igg memory",
  },
  {
    factoryId: "neuro",
    title: "Hodgkin-Huxley 4-ODE Spikes, TTX & Hyperkalemia Block",
    subtitle: "Integrate Nernst rest, Nav/Kv m-h-n gates, TTX toxins & saltatory myelin speed",
    tab: "neuron-lab",
    keywords: "neuro hodgkin huxley action potential nernst ttx hyperkalemia myelin saltatory",
  },
  {
    factoryId: "neuro",
    title: "Axon Hillock EPSP Summation, NMDA LTP & Benzodiazepines",
    subtitle: "Trigger Mg²⁺ coincidence potentiation or clamp excitation via GABA-A modulators",
    tab: "synapse-lab",
    keywords: "neuro synapse epsp ipsp nmda ampa ltp hebbian benzo ssri ldopa",
  },
  {
    factoryId: "neuro",
    title: "Retinal Edge Contrast, Patient H.M. Lesions & Sleep EEG",
    subtitle: "Explore center-surround lateral inhibition, 5 lesion syndromes & N2/N3/REM waves",
    tab: "circuits-lab",
    keywords: "neuro retina lateral inhibition hippocampus hm parkinson broca wernicke sleep rem delta",
  },
  {
    factoryId: "diffeq",
    title: "2D Phase Portraits & Trace-Determinant Classifier",
    subtitle: "Flip damped springs across the Δ = τ²/4 parabola from spirals to saddles",
    tab: "phase-lab",
    keywords: "diffeq phase portrait trace determinant eigenvalue spiral saddle damping",
  },
  {
    factoryId: "diffeq",
    title: "SIR Herd Immunity (1 − 1/R₀) & Predator-Prey Cycles",
    subtitle: "Flatten outbreaks via vaccination & test Volterra's counterintuitive spraying paradox",
    tab: "coupled-lab",
    keywords: "diffeq sir epidemic r0 herd immunity lotka volterra predator prey",
  },
  {
    factoryId: "diffeq",
    title: "Feigenbaum Period-Doubling Tree & 3D Lorenz Butterfly",
    subtitle: "Watch λ flip positive past r = 3.57 and twins separate inside 3D chaos",
    tab: "chaos-lab",
    keywords: "diffeq chaos logistic map feigenbaum bifurcation lorenz lyapunov strange attractor",
  },
  {
    factoryId: "infotheory",
    title: "Shannon Entropy H(X) & Optimal Huffman Prefix Tree",
    subtitle: "Measure surprise -log2(p) & build comma-free compressed codebooks live",
    tab: "entropy-lab",
    keywords: "infotheory shannon entropy huffman prefix tree compression kraft",
  },
  {
    factoryId: "infotheory",
    title: "Cross-Entropy H(P,Q), KL Asymmetry & LLM Perplexity",
    subtitle: "Contrast Forward vs Reverse KL blindspots and Perplexity 2^H branching",
    tab: "kl-lab",
    keywords: "infotheory kl divergence cross entropy perplexity llm distribution mode",
  },
  {
    factoryId: "infotheory",
    title: "Shannon-Hartley Capacity & Hamming (7,4) Bit-Flip Repair",
    subtitle: "Corrupt any of 7 transmitted bits & watch syndrome parity auto-heal payload",
    tab: "channel-lab",
    keywords: "infotheory hamming syndrome error correction shannon hartley capacity bsc noise",
  },
  {
    factoryId: "genchem",
    title: "Periodic Shells & Polarizability Lab",
    subtitle: "Compare Periods 1–4 Bohr shells, effective nuclear pull & O vs S nucleophile size",
    tab: "periodic-lab",
    keywords: "genchem periodic table valence shells polarizability electronegativity oxygen sulfur",
  },
  {
    factoryId: "algebra",
    title: "Lines, Slopes & Parallel Deadlocks",
    subtitle: "Intersect equations live, lock 90° perpendicular slopes & trigger parallel zero-solutions",
    tab: "balance-lab",
    keywords: "algebra lines slope intercept perpendicular parallel systems determinant",
  },
  {
    factoryId: "algebra",
    title: "Powers, Fractions & Log Scale Zoomer",
    subtitle: "Fold negative powers into fractions & flip linear vs log pH/decibel scales",
    tab: "exp-log-lab",
    keywords: "algebra exponents logarithms ph decibels compound growth half life",
  },
  {
    factoryId: "algebra",
    title: "Parabola Vertex & Root Explorer",
    subtitle: "Steer y = a(x - h)^2 + k cleanly and count 2, 1 tangent, or 0 real roots",
    tab: "parabola-lab",
    keywords: "algebra parabola quadratic vertex discriminant roots trajectory",
  },
  {
    factoryId: "calculus",
    title: "Secant -> Tangent Derivative Zoomer",
    subtitle: "Shrink dx toward 0 until the secant locks cleanly onto the instantaneous tangent slope",
    tab: "slope-lab",
    keywords: "calculus derivative tangent secant limit slope velocity chain rule",
  },
  {
    factoryId: "calculus",
    title: "Riemann Rectangle Area Accumulator",
    subtitle: "Compare Left vs Midpoint rectangles as slice count packs smooth integral area",
    tab: "area-lab",
    keywords: "calculus integral riemann rectangles area under curve work distance",
  },
  {
    factoryId: "calculus",
    title: "2D Contour Gradient & Descent Lab",
    subtitle: "Move points across contour bowls comparing Gradient Ascent vs Descent optimization",
    tab: "gradient-lab",
    keywords: "calculus multivariable gradient descent partial derivative contour valley",
  },
  {
    factoryId: "systems",
    title: "Stack Frames vs Heap Pointers Lab",
    subtitle: "Push LIFO stack variables vs heap allocations & catch dangling-pointer traps",
    tab: "memory-lab",
    keywords: "systems memory stack heap pointer raii c++ dangling leak",
  },
  {
    factoryId: "systems",
    title: "CPU Cache Locality & AoS vs SoA Race",
    subtitle: "Race sequential 64B cache-line sweeps against random heap pointer-chasing stalls",
    tab: "cache-lab",
    keywords: "systems cpu cache line ram latency data oriented soa aos ue5",
  },
  {
    factoryId: "systems",
    title: "60Hz Frame Pacing & GC Hitch Simulator",
    subtitle: "Spot Stop-the-World Garbage Collection spikes blowing past 16.6ms vs C++ pooling",
    tab: "gc-lab",
    keywords: "systems garbage collection frame pacing 16.6ms stutter c++ pooling",
  },
  {
    factoryId: "cellbio",
    title: "Membrane Bilayer & Osmosis Simulator",
    subtitle: "Slide external molarity from pure water to brine & watch cell swelling or crenation",
    tab: "membrane-lab",
    keywords: "cellbio membrane phospholipid osmosis hypotonic hypertonic isotonic saline",
  },
  {
    factoryId: "cellbio",
    title: "Mitochondrial ATP Turbine & O₂ Lab",
    subtitle: "Spin ATP Synthase at ~32 ATP with Oxygen or drop into 2-ATP anaerobic sprint",
    tab: "atp-lab",
    keywords: "cellbio mitochondria atp synthase proton gradient aerobic fermentation oxygen",
  },
  {
    factoryId: "cellbio",
    title: "Punnett Cross & 100-Offspring Sampler",
    subtitle: "Cross AA/Aa/aa alleles live & run Mendelian draws toward theoretical probabilities",
    tab: "punnett-lab",
    keywords: "cellbio genetics punnett square dominant recessive carrier mendel meiosis",
  },
  {
    factoryId: "algorithms",
    title: "Big-O Growth Curves Race",
    subtitle: "Sweep N to race O(1), O(log N), O(N log N), O(N²) & O(2^n) + flip Log10 compression",
    tab: "bigo-lab",
    keywords: "algorithms big o time complexity exponential scaling logarithmic",
  },
  {
    factoryId: "algorithms",
    title: "Binary Search Halving vs Hash Lookup",
    subtitle: "Step midpoint probes across sorted arrays vs direct O(1) hash bucket access",
    tab: "search-sort-lab",
    keywords: "algorithms binary search hash table two pointer sorted array",
  },
  {
    factoryId: "algorithms",
    title: "Fibonacci Call Tree & DP Memoizer",
    subtitle: "Toggle Memoization Cache ON and collapse redundant exponential call trees instantly",
    tab: "dp-tree-lab",
    keywords: "algorithms recursion dynamic programming memoization tree fibonacci",
  },
  {
    factoryId: "economics",
    title: "Supply, Demand & Binding Price Ceilings",
    subtitle: "Shift buyer demand or producer frost shocks & cap prices to trigger shortages",
    tab: "market-lab",
    keywords: "economics supply demand equilibrium price ceiling shortage shock",
  },
  {
    factoryId: "economics",
    title: "Iterated Prisoner's Dilemma Tournament",
    subtitle: "Pit Tit-for-Tat vs Always Defect vs Grudger across 1 to 40 rounds",
    tab: "gametheory-lab",
    keywords: "economics game theory prisoner dilemma tit for tat nash equilibrium cooperation",
  },
  {
    factoryId: "economics",
    title: "Nominal vs Real Inflation Compounding",
    subtitle: "Track real purchasing power after inflation & apply the Rule of 72",
    tab: "compound-lab",
    keywords: "economics compound interest real yield inflation rule of 72",
  },
  {
    factoryId: "rhetoric",
    title: "Toulmin Argument & Steelman Builder",
    subtitle: "Assemble Claim, Evidence, Logical Warrant & Steelman Rebuttal live",
    tab: "argument-lab",
    keywords: "rhetoric thesis toulmin warrant steelman claim evidence argument",
  },
  {
    factoryId: "rhetoric",
    title: "Zinsser Clarity Cuts & Active Verbs",
    subtitle: "Slice hollow openers, zombie nouns & filler modifiers by >65%",
    tab: "clarity-lab",
    keywords: "rhetoric editing clarity passive voice nominalization zinsser trim",
  },
  {
    factoryId: "rhetoric",
    title: "Sentence Rhythm & Burstiness Plotter",
    subtitle: "Compare monotonous AI pacing against lively human cadence waveforms",
    tab: "rhythm-lab",
    keywords: "rhetoric burstiness cadence sentence rhythm inkwell voice",
  },
  {
    factoryId: "cogpsych",
    title: "Ebbinghaus Decay vs SM-2 Spaced Reviews",
    subtitle: "Plot 30-day forgetting curves explaining why CogWorks spaces recall reviews",
    tab: "forgetting-lab",
    keywords: "cogpsych forgetting curve sm2 spaced repetition active recall memory",
  },
  {
    factoryId: "cogpsych",
    title: "4-Slot Working Memory & Chunking",
    subtitle: "Pack 12 raw digits into 3 schema chunks & observe attention-residue tax",
    tab: "chunking-lab",
    keywords: "cogpsych working memory chunking cognitive load multitasking residue",
  },
  {
    factoryId: "cogpsych",
    title: "Prospect Theory, Anchoring & Framing Arena",
    subtitle: "Trigger high price anchors & loss-aversion risk flips on identical math",
    tab: "bias-lab",
    keywords: "cogpsych biases anchoring loss aversion framing prospect theory heuristic",
  },
  {
    factoryId: "logic",
    title: "Propositional Truth Table & Contrapositive",
    subtitle: "Prove P->Q equivalent strictly to ~Q->~P and inspect De Morgan symmetry",
    tab: "truth-lab",
    keywords: "logic truth table contrapositive converse fallacy de morgan boolean",
  },
  {
    factoryId: "logic",
    title: "Simpson's Paradox Subgroup Inverter",
    subtitle: "Adjust severity mix until Treatment B wins every group yet loses pooled totals",
    tab: "simpson-lab",
    keywords: "logic simpsons paradox subgroup weights selection survivorship bias",
  },
  {
    factoryId: "logic",
    title: "Causal DAG Fork vs Collider Explorer",
    subtitle: "Toggle conditioning on Z to eliminate Fork bias or invent Collider bias",
    tab: "causal-lab",
    keywords: "logic causal dag fork confounder collider bias berkson",
  },
  {
    factoryId: "music",
    title: "Harmonic Overtone & Waveform Synth",
    subtitle: "Mix 8 integer overtones and hear Flute, Clarinet & Sawtooth timbres live",
    tab: "wave-lab",
    keywords: "music harmonics overtones spectral centroid waveform audio synth",
  },
  {
    factoryId: "music",
    title: "Just Intonation vs 12-TET Beat Lab",
    subtitle: "Compare pure 5:4 thirds against equal temperament cents offset & chords",
    tab: "chord-lab",
    keywords: "music tuning just intonation 12-tet cents acoustic beats chords",
  },
  {
    factoryId: "music",
    title: "Dual-Ring Euclidean Polyrhythm Wheel",
    subtitle: "Spin Cuban Tresillo E(3,8), 3:4 hemiola & Bembé grooves live",
    tab: "rhythm-lab",
    keywords: "music euclidean rhythm tresillo polyrhythm groove circle",
  },
  {
    factoryId: "astro",
    title: "Kepler Orbit & Slingshot Animator",
    subtitle: "Stretch orbital eccentricity & inspect equal-area perihelion speeds",
    tab: "orbit-lab",
    keywords: "astro astronomy kepler orbit ellipse perihelion escape velocity",
  },
  {
    factoryId: "astro",
    title: "H-R Diagram & Stellar Mass Forge",
    subtitle: "Slide stellar mass 0.2..24 Msun to watch M^3.5 burn rate & Wien color",
    tab: "star-lab",
    keywords: "astro hr diagram star luminosity lifetime supernova wien blackbody",
  },
  {
    factoryId: "astro",
    title: "Hubble Redshift & Black-Hole Dilation",
    subtitle: "Stretch Hydrogen H-alpha lines across Mpc & approach Schwarzschild R_s",
    tab: "cosmos-lab",
    keywords: "astro redshift hubble black hole schwarzschild time dilation isco",
  },
  {
    factoryId: "geopolitics",
    title: "Maritime Chokepoints & Reroute Simulator",
    subtitle: "Close Suez, Malacca, Hormuz or Panama to track Cape detours & resilience",
    tab: "trade-lab",
    keywords: "geopolitics suez malacca hormuz maritime trade chokepoint shipping",
  },
  {
    factoryId: "geopolitics",
    title: "Imperial Overstretch Curve Plotter",
    subtitle: "Drag territory radius until frontier logistics outrun core tax revenue",
    tab: "empire-lab",
    keywords: "geopolitics imperial overstretch paul kennedy logistics history fiscal",
  },
  {
    factoryId: "geopolitics",
    title: "Security Dilemma & Deterrence Lab",
    subtitle: "Contrast 1914 July Crisis chain-ganging against 1962 backchannel off-ramps",
    tab: "deterrence-lab",
    keywords: "geopolitics thucydides trap deterrence security dilemma 1914 1962 crisis",
  },
  {
    factoryId: "religion",
    title: "Lineage & Schism Timeline Map",
    subtitle: "Scrub 4,000 years from Axial convergence to 70 CE Temple loss, Sunni/Shia, Zen & Sikhism",
    tab: "lineage-lab",
    keywords: "religion lineage phylogeny axial age schism rabbinic sunni shia reformation sikh",
  },
  {
    factoryId: "religion",
    title: "Axiomatic Dilemma & Dialectical Thinkers Arena",
    subtitle: "Overlay 16 worldviews on 6 axes and pit Aquinas, Nāgārjuna, Joseph Smith & Hume live",
    tab: "framework-lab",
    keywords: "religion aquinas nagarjuna maimonides joseph smith mormon lds hume ethics dilemma first cause theodicy",
  },
  {
    factoryId: "religion",
    title: "Kuramoto Ritual Synchrony & Mind-Tech Sim",
    subtitle: "Test costly-signaling free-rider defense & tune 0.1 Hz breath/DMN states live",
    tab: "mindtech-lab",
    keywords: "religion costly signaling free rider kuramoto synchrony meditation dmn 0.1 hz breath",
  },
  {
    factoryId: "philosophy",
    title: "Intuition & Reflective Equilibrium Engine",
    subtitle: "Expose hidden contradictions across Trolley, Experience Machine, Mary's Room & Chinese Room",
    tab: "intuition-lab",
    keywords: "philosophy reflective equilibrium trolley experience machine mary room chinese room ethics",
  },
  {
    factoryId: "philosophy",
    title: "Belief-Web, Trilemma & Kuhn Shift Lab",
    subtitle: "Shock Quine's Web of Belief & compare Popper falsification vs Kuhn paradigm shifts",
    tab: "epistemology-lab",
    keywords: "philosophy epistemology gettier quine munchhausen trilemma nyaya popper kuhn bayes",
  },
  {
    factoryId: "philosophy",
    title: "Rawls' Veil of Ignorance & Mind/AI Matrix",
    subtitle: "Tune Rawls vs Nozick vs Sen contracts & score LLM/split-brain agency vs qualia",
    tab: "contract-mind-lab",
    keywords: "philosophy rawls veil of ignorance nozick sen ubuntu free will compatibilism ai qualia",
  },
  {
    factoryId: "comporg",
    title: "CMOS FETs, Universal 4-NAND XOR & Power V²",
    subtitle: "Probe PMOS/NMOS conduction paths and quadratic αCV²f voltage scaling live",
    tab: "gates-lab",
    keywords: "comporg cmos nand nor xor mosfet power vdd voltage transistor logic",
  },
  {
    factoryId: "comporg",
    title: "4-Bit Ripple-Carry ALU & Overflow Flags",
    subtitle: "Flip A/B binary bits, subtract via A+(~B)+1 & catch V = c3 ⊕ c4 overflow",
    tab: "alu-lab",
    keywords: "comporg alu adder subtraction twos complement overflow carry zero flags",
  },
  {
    factoryId: "comporg",
    title: "5-Stage RISC Pipeline & Bypass Forwarding",
    subtitle: "Eliminate RAW ALU stalls, expose Load-Use bubbles & test dynamic BTB prediction",
    tab: "pipeline-lab",
    keywords: "comporg risc pipeline hazards forwarding load use cpi branch prediction",
  },
  {
    factoryId: "earthlife",
    title: "Population Genetics & Wright–Fisher Drift",
    subtitle: "Contrast Sickle-Cell heterozygote equilibrium against 2Ns < 1 bottleneck drift",
    tab: "popgen-lab",
    keywords: "earthlife evolution popgen hardy weinberg wright fisher drift sickle cell",
  },
  {
    factoryId: "earthlife",
    title: "Hawk–Dove ESS & Yellowstone Trophic Cascade",
    subtitle: "Solve V/C game equilibria and remove apex wolves to track willow collapse",
    tab: "ecology-lab",
    keywords: "earthlife ecology hawk dove ess game theory trophic cascade wolves yellowstone",
  },
  {
    factoryId: "earthlife",
    title: "Planetary Climate Energy Balance & CO₂ EBM",
    subtitle: "Compute −18.3°C Stefan–Boltzmann equilibrium, +3.71 W/m² forcing & Snowball ice",
    tab: "climate-lab",
    keywords: "earthlife climate stefan boltzmann albedo greenhouse co2 snowball earth mars venus",
  },
];
