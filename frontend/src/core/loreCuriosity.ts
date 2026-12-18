export interface LoreRabbitHole {
  title: string;
  why: string;
  tab: string;
  demoId: string;
}

export interface LoreFactoryCuriosity {
  whyItMatters: string;
  powers: string[];
  featuredToy: {
    label: string;
    tab: string;
    demoId: string;
    teaser: string;
  };
  rabbitHoles: LoreRabbitHole[];
  sandboxLabels: Record<string, { title: string; detail: string }>;
}

export const LORE_FACTORY_CURIOSITY: Record<string, LoreFactoryCuriosity> = {
  orgo: {
    whyItMatters:
      "Why spearmint and caraway smell completely different despite identical formulas, and how medicines lock into receptors in 3D.",
    powers: ["Medicines & Enzymes", "Flavors & Fragrances", "Polymer Materials"],
    featuredToy: {
      label: "Try Reaction Lab",
      tab: "reaction-lab",
      demoId: "orgo-sn2",
      teaser: "Step curved arrows through real reactions and energy peaks.",
    },
    rabbitHoles: [
      {
        title: "Watch an SN2 Backside Attack",
        why: "See why molecules flip like an umbrella inside-out.",
        tab: "reaction-lab",
        demoId: "orgo-sn2",
      },
      {
        title: "Decode Mystery Spectrum #1",
        why: "Identify an unknown compound from real IR & NMR clues.",
        tab: "spectroscopy",
        demoId: "orgo-spec",
      },
    ],
    sandboxLabels: {
      "reaction-lab": {
        title: "Orgo Reaction Lab",
        detail: "Stepped curved-arrow electron flow and energy profiles",
      },
      spectroscopy: {
        title: "Spectroscopy Bench",
        detail: "Hunted mystery molecules from IR & 1H NMR peaks",
      },
    },
  },
  quantum: {
    whyItMatters:
      "Why particles act like standing waves, how electrons tunnel right through walls in flash memory, and why entanglement breaks classical intuition.",
    powers: ["Flash Memory & Chips", "MRI & Lasers", "Quantum Computers"],
    featuredToy: {
      label: "Try Tunneling Lab",
      tab: "wave-lab",
      demoId: "quantum-tunnel",
      teaser: "Send quantum waves straight through impossible energy barriers.",
    },
    rabbitHoles: [
      {
        title: "Send a Particle Through a Wall",
        why: "Watch evanescent waves leak through a classical barrier.",
        tab: "wave-lab",
        demoId: "quantum-tunnel",
      },
      {
        title: "Entangle Two Qubits",
        why: "Rotate the 3D Bloch sphere and test Bell state purity.",
        tab: "circuit-lab",
        demoId: "quantum-entangle",
      },
    ],
    sandboxLabels: {
      "wave-lab": {
        title: "Quantum Wave & Tunneling",
        detail: "Simulated standing waves and barrier tunneling transmission",
      },
      "circuit-lab": {
        title: "Bloch Sphere & Circuits",
        detail: "Rotated qubit states and created Bell entanglement",
      },
    },
  },
  cyber: {
    whyItMatters:
      "How HTTPS locks down the web in milliseconds—and how tiny flaws in tokens, SQL queries, or logs let attackers slip past.",
    powers: ["HTTPS & Banking", "Password Vaults", "Cloud Zero Trust"],
    featuredToy: {
      label: "Forge a JWT Token",
      tab: "crypto-lab",
      demoId: "cyber-jwt",
      teaser: "Inspect TLS 1.3 handshakes and test live JWT signature tampering.",
    },
    rabbitHoles: [
      {
        title: "Tamper With a Login Token",
        why: "Test alg:none & weak secrets on real signed payloads.",
        tab: "crypto-lab",
        demoId: "cyber-jwt",
      },
      {
        title: "Patch a Live SQL Injection",
        why: "Turn vulnerable code into parameterized ironclad defense.",
        tab: "defense-bench",
        demoId: "cyber-owasp",
      },
    ],
    sandboxLabels: {
      "crypto-lab": {
        title: "Protocol & Crypto Bench",
        detail: "Audited TLS 1.3 handshakes and JWT token tampering",
      },
      "defense-bench": {
        title: "OWASP & SOC Defense Bench",
        detail: "Patched vulnerable web snippets and hunted IOCs",
      },
    },
  },
  ml: {
    whyItMatters:
      "Why training a neural net feels like skiing down a foggy canyon, and why dazzling training scores still flop in the real world without regularization.",
    powers: ["Medical Imaging", "Fraud & Risk Scoring", "Voice & Vision AI"],
    featuredToy: {
      label: "Race Optimizers",
      tab: "opt-lab",
      demoId: "ml-opt",
      teaser: "Pit SGD, Momentum, and AdamW against each other on steep ravines.",
    },
    rabbitHoles: [
      {
        title: "Race SGD vs AdamW Live",
        why: "Watch Momentum surf past zig-zagging valleys in 2D contours.",
        tab: "opt-lab",
        demoId: "ml-opt",
      },
      {
        title: "Break the Overfitting Curve",
        why: "Dial polynomial complexity and Ridge penalty in real time.",
        tab: "gen-lab",
        demoId: "ml-overfit",
      },
    ],
    sandboxLabels: {
      "opt-lab": {
        title: "Optimizer & Backprop Lab",
        detail: "Raced gradient descent optimizers across curved loss ravines",
      },
      "gen-lab": {
        title: "Bias-Variance & Metrics Lab",
        detail: "Explored overfitting curves and rare-event PR-AUC thresholds",
      },
    },
  },
  llm: {
    whyItMatters:
      "How next-token prediction turns raw text into reasoning—and why attention heads, temperature, and KV caches govern what fits on your GPU.",
    powers: ["Local Ollama Models", "Coding Copilots", "Smart Search"],
    featuredToy: {
      label: "Inspect Attention",
      tab: "attn-lab",
      demoId: "llm-attn",
      teaser: "Peek inside QK^T attention heatmaps and meaning vectors.",
    },
    rabbitHoles: [
      {
        title: "Watch Attention Heads Route Meaning",
        why: "See which words reach across a sentence to resolve pronouns.",
        tab: "attn-lab",
        demoId: "llm-attn",
      },
      {
        title: "Crank Temperature & Size a GPU",
        why: "Dial Top-P nucleus cutoffs and compute Q4_K_M VRAM budgets.",
        tab: "samp-lab",
        demoId: "llm-samp",
      },
    ],
    sandboxLabels: {
      "attn-lab": {
        title: "Attention & Embeddings Lab",
        detail: "Inspected attention weights and semantic cosine directions",
      },
      "samp-lab": {
        title: "Sampling & VRAM Lab",
        detail: "Tested Top-P decoding and local GPU KV-cache memory math",
      },
    },
  },
  agents: {
    whyItMatters:
      "How to turn chatty models into dependable teammates that search your own files cleanly, avoid retry loops, and resist hidden prompt traps.",
    powers: ["Private Doc Q&A", "Reliable Tool Agents", "Automated Evals"],
    featuredToy: {
      label: "Tune Hybrid Search",
      tab: "rag-lab",
      demoId: "agents-rag",
      teaser: "Pit keyword BM25 against dense vector search using Reciprocal Rank Fusion.",
    },
    rabbitHoles: [
      {
        title: "Pit Keyword vs Vector Search",
        why: "See exact part numbers rescue semantic search when meanings drift.",
        tab: "rag-lab",
        demoId: "agents-rag",
      },
      {
        title: "Catch a Runaway Agent Trace",
        why: "Spot subtle indirect prompt injections inside real agent logs.",
        tab: "eval-lab",
        demoId: "agents-trace",
      },
    ],
    sandboxLabels: {
      "rag-lab": {
        title: "RAG & Retrieval Sandbox",
        detail: "Compared BM25 keyword, dense vector, and RRF hybrid fusion",
      },
      "eval-lab": {
        title: "Agent Traces & Evals",
        detail: "Debugged multi-step tool traces and calibrated eval judges",
      },
    },
  },
  genchem: {
    whyItMatters:
      "Why water bends into a sticky magnet at 104.5°, why dry ice sublimes cleanly into fog, and why tiny buffer tweaks keep blood pH steady.",
    powers: ["Clean Energy & Batteries", "Supercritical Decaf Coffee", "Ocean & Blood Buffers"],
    featuredToy: {
      label: "Bend 3D Shapes",
      tab: "shape-lab",
      demoId: "genchem-vsepr",
      teaser: "Watch invisible lone pairs bend H₂O into a magnet while CO₂ stays flat and nonpolar.",
    },
    rabbitHoles: [
      {
        title: "Bend H₂O vs Flatten CO₂",
        why: "Compare dipole cancellation across 8 real VSEPR geometries.",
        tab: "shape-lab",
        demoId: "genchem-vsepr",
      },
      {
        title: "Hit the Buffer Plateau & Equivalence Cliff",
        why: "Drop base into acetic acid and watch pH hold steady—then soar past 7.",
        tab: "titration-lab",
        demoId: "genchem-titration",
      },
    ],
    sandboxLabels: {
      "shape-lab": {
        title: "VSEPR & Phase Lab",
        detail: "Explored 3D molecular shapes, lone-pair dipoles, and supercritical CO₂",
      },
      "titration-lab": {
        title: "Titration & Equilibrium Lab",
        detail: "Measured buffer plateaus, indicators, and Le Chatelier shifts",
      },
      "periodic-lab": {
        title: "Periodic Shells & Polarizability",
        detail: "Compared Periods 1–4 Bohr valence shells and O vs S nucleophile size",
      },
    },
  },
  biochem: {
    whyItMatters:
      "How tiny folded proteins accelerate life a billion-fold, how a single DNA letter causes sickle-cell anemia, and what lets medicines cross the blood–brain barrier.",
    powers: ["Precision Medicines", "Genetic Code & Crispr", "Metabolism & Energy"],
    featuredToy: {
      label: "Compare Drug Inhibitors",
      tab: "enzyme-lab",
      demoId: "biochem-enzyme",
      teaser: "Watch Competitive vs Non-Competitive blockers warp Michaelis–Menten curves live.",
    },
    rabbitHoles: [
      {
        title: "Race Substrate Against a Drug Blocker",
        why: "See why high substrate rescues Vmax for competitive drugs—but not allosteric ones.",
        tab: "enzyme-lab",
        demoId: "biochem-enzyme",
      },
      {
        title: "Flip 1 DNA Letter to Trigger Sickle-Cell",
        why: "Trace GAG → GTG through mRNA codons straight into hemoglobin proteins.",
        tab: "codon-lab",
        demoId: "biochem-codon",
      },
    ],
    sandboxLabels: {
      "enzyme-lab": {
        title: "Enzyme Kinetics Lab",
        detail: "Simulated Michaelis–Menten curves under competitive and allosteric drugs",
      },
      "codon-lab": {
        title: "DNA & Bio-Molecule Lab",
        detail: "Translated hemoglobin mutations and audited BBB/Lipinski scores with RDKit",
      },
    },
  },
  culinary: {
    whyItMatters:
      "Why searing a dry steak builds savory nutty crust in seconds while wet meat steams grey, why cold water spreads chili burn, and what keeps hollandaise silky.",
    powers: ["Crispy Steaks & Crusts", "Velvety Pan Emulsions", "Flavor & Spice Chemistry"],
    featuredToy: {
      label: "Master the Sear",
      tab: "heat-lab",
      demoId: "culinary-maillard",
      teaser: "Adjust heat, moisture, and baking-soda pH to break past the 100°C steam stall.",
    },
    rabbitHoles: [
      {
        title: "Break the 100°C Steam Barrier",
        why: "Pat surface water dry and watch Maillard pyrazines ignite crust flavor.",
        tab: "heat-lab",
        demoId: "culinary-maillard",
      },
      {
        title: "Why Milk Cools Chili Burn",
        why: "Compare hydrophobic Capsaicin against water-friendly Vanillin in RDKit 2D.",
        tab: "flavor-lab",
        demoId: "culinary-flavor",
      },
    ],
    sandboxLabels: {
      "heat-lab": {
        title: "Maillard & Emulsion Lab",
        detail: "Tuned sear heat vs steam barrier and egg-lecithin sauce stability",
      },
      "flavor-lab": {
        title: "Flavor & Receptor Explorer",
        detail: "Inspected spicy capsaicin, cool menthol, and roasted aromas via RDKit",
      },
    },
  },
  gamedesign: {
    whyItMatters:
      "Why Mario and Celeste feel Effortless—how 110ms input forgiveness, 60ms hitstop pauses, and balanced GAS math turn stiff boxes into magic.",
    powers: ["Crisp UE5 Platforming", "Visceral Combat Juice", "Fair Loot Economies"],
    featuredToy: {
      label: "Play Feel Arena",
      tab: "feel-lab",
      demoId: "gamedesign-feel",
      teaser: "Jump, strike a dummy & tune Coyote Time, Gravity & Hitstop at 60fps.",
    },
    rabbitHoles: [
      {
        title: "Compare Dead Prototype vs Celeste Feel",
        why: "Feel live ledge jumps before and after Coyote Time + Fall Gravity!",
        tab: "feel-lab",
        demoId: "gamedesign-feel",
      },
      {
        title: "Break a Boss With Multiplicative GAS Buffs",
        why: "Watch TTK collapse and test 500-run Loot Pity RNG tails.",
        tab: "economy-lab",
        demoId: "gamedesign-economy",
      },
    ],
    sandboxLabels: {
      "feel-lab": {
        title: "Playable Game Feel Canvas",
        detail: "Tuned Coyote Time, Jump Buffers, Fall Gravity & Hitstop in real time",
      },
      "economy-lab": {
        title: "Combat & Economy Lab",
        detail: "Balanced UE5 GAS stacking curves and Pity-Timer Monte Carlo loot",
      },
    },
  },
  gameeng: {
    whyItMatters:
      "How engines route 100 guards smartly around swamps, generate endless dungeons from one seed, and conquer 180ms internet ping cleanly.",
    powers: ["UE5 NavMesh & EQS", "Procedural Worlds (PCG)", "Low-Ping Netcode"],
    featuredToy: {
      label: "Race AI & Cones",
      tab: "ai-lab",
      demoId: "gameeng-ai",
      teaser: "Paint swamps and race A* vs BFS + sneak past raycast guard vision cones.",
    },
    rabbitHoles: [
      {
        title: "Watch BFS Blunder Into Mud Swamps",
        why: "Paint mud and watch Dijkstra & A* route smartly while BFS ignores costs.",
        tab: "ai-lab",
        demoId: "gameeng-ai",
      },
      {
        title: "Carve Procedural Caves & Rewind High Ping",
        why: "Flip Cellular Caves vs BSP Dungeons and test server hitbox rewind.",
        tab: "world-net-lab",
        demoId: "gameeng-procgen",
      },
    ],
    sandboxLabels: {
      "ai-lab": {
        title: "AI Pathfinding & Vision Arena",
        detail: "Raced BFS/Dijkstra/A* grids and tested Guard dot-product FOV raycasts",
      },
      "world-net-lab": {
        title: "Procgen & Netcode Lab",
        detail: "Generated seeded worlds and simulated Client Prediction + Hitbox Rewind",
      },
    },
  },
  linalg: {
    whyItMatters:
      "The shared visual language behind quantum qubits, neural-network embeddings, PCA compression, and 3D game cameras.",
    powers: ["Basis Warps & det(A)", "Eigenvector Invariance", "Cosine & SVD Geometry"],
    featuredToy: {
      label: "Warp Basis Space",
      tab: "matrix-lab",
      demoId: "linalg-matrix",
      teaser: "Grab î and ĵ handles directly to warp grids, crash det=0, and expose eigenvectors.",
    },
    rabbitHoles: [
      {
        title: "Drag î & ĵ to Collapse 2D Space",
        why: "Trigger det = 0 singular rank collapse and reveal hidden gold eigenvector lines.",
        tab: "matrix-lab",
        demoId: "linalg-matrix",
      },
      {
        title: "See Dot Products Power Stealth FOV & LLMs",
        why: "Switch one vector canvas seamlessly across Geometry, Game FOV Cones & RAG Cosine.",
        tab: "dot-lab",
        demoId: "linalg-dot",
      },
      {
        title: "Compress Scatter Clouds With Live PCA",
        why: "Drop custom points and watch PC1 capture variance via Rank-1 SVD drop lines.",
        tab: "svd-lab",
        demoId: "linalg-svd",
      },
    ],
    sandboxLabels: {
      "matrix-lab": { title: "2D Matrix Warp & Eigenvectors", detail: "Dragged î/ĵ basis vectors and checked det(A) & eigen-rays" },
      "dot-lab": { title: "Dot Projection & Cosine Lab", detail: "Projected vectors across Geometry, Stealth Cones & Embeddings" },
      "svd-lab": { title: "PCA & SVD Cloud Compressor", detail: "Extracted PC1 principal axis and rank-1 reconstruction error" },
    },
  },
  probstats: {
    whyItMatters:
      "Stop getting fooled by rare-disease alarm paradoxes, misleading averages, and 'overdue' coin streaks in ML evals & game loot.",
    powers: ["Bayes 1,000-Dot Grid", "Central Limit Morph", "Monte Carlo π Darts"],
    featuredToy: {
      label: "Bayes 1,000 Grid",
      tab: "bayes-lab",
      demoId: "probstats-bayes",
      teaser: "Watch false alarms across healthy crowds swamp rare 1% alerts visually.",
    },
    rabbitHoles: [
      {
        title: "Expose the 95% Test Base-Rate Trap",
        why: "Count pink true positives vs amber false alarms across 1,000 live icons.",
        tab: "bayes-lab",
        demoId: "probstats-bayes",
      },
      {
        title: "Watch Skewed Shapes Turn Normal",
        why: "Crank Sample Size N = 1 -> 30 to witness the Central Limit Theorem emerge cleanly.",
        tab: "clt-lab",
        demoId: "probstats-clt",
      },
      {
        title: "Throw Monte Carlo Darts for π",
        why: "Estimate π via random geometry and measure next-coin odds after 5+ Heads streaks.",
        tab: "montecarlo-lab",
        demoId: "probstats-mc",
      },
    ],
    sandboxLabels: {
      "bayes-lab": { title: "1,000-Dot Bayes Base-Rate Array", detail: "Explored how prevalence shifts posterior alarm precision" },
      "clt-lab": { title: "Central Limit Sampling Lab", detail: "Morphed skewed/bimodal parents into Gaussian bell curves" },
      "montecarlo-lab": { title: "Monte Carlo π & Coin Tracker", detail: "Converged on π while busting Gambler's Fallacy" },
    },
  },
  networking: {
    whyItMatters:
      "Every API call, TLS handshake, multiplayer shot rewind, and DNS lookup crosses these exact routing, packet, and stream layers.",
    powers: ["TCP AIMD Sawtooth", "Recursive DNS & HTTP/2", "Binary CIDR Masks"],
    featuredToy: {
      label: "Drop TCP Packets",
      tab: "handshake-lab",
      demoId: "networking-tcp",
      teaser: "Watch SYN/ACK setup and inject congestion drops onto live cwnd curves.",
    },
    rabbitHoles: [
      {
        title: "Halve TCP Windows on Congestion Drops",
        why: "Inject a packet drop into TCP's live ladder and watch AIMD sawtooth respond.",
        tab: "handshake-lab",
        demoId: "networking-tcp",
      },
      {
        title: "Cure HTTP/1.1 Stalls With HTTP/2 Streams",
        why: "Compare cold 4-hop DNS walks, cache hits & concurrent multiplexed responses.",
        tab: "dns-lab",
        demoId: "networking-dns",
      },
      {
        title: "Slice IPv4 Binary Masks & LPM Routing",
        why: "Slide `/16` to `/30` bit boundaries and test Longest-Prefix-Match tables.",
        tab: "subnet-lab",
        demoId: "networking-cidr",
      },
    ],
    sandboxLabels: {
      "handshake-lab": { title: "TCP Handshake & AIMD Lab", detail: "Traced 3-way handshake and tested cwnd packet drop halving" },
      "dns-lab": { title: "DNS Walk & HTTP/2 Multiplexer", detail: "Compared cold Root->TLD DNS against Cache Hit & HTTP/2" },
      "subnet-lab": { title: "IPv4 CIDR & Longest-Prefix Lab", detail: "Sliced subnet masks and probed router prefix precedence" },
    },
  },
  physics: {
    whyItMatters:
      "Classical physics turns throwing balls, guitar harmonics, pan heat transfer, and power grids into clean everyday visual intuition before any heavy calculus.",
    powers: ["Projectile Split", "180° Wave Null & Harmonics", "Fourier Heat & Carnot"],
    featuredToy: {
      label: "Launch Moon vs Earth",
      tab: "projectile-lab",
      demoId: "physics-projectile",
      teaser: "Split constant vx from gravity vy and race Earth vs Moon vs air drag.",
    },
    rabbitHoles: [
      {
        title: "Launch Projectiles Across Earth, Moon & Drag",
        why: "Compare horizontal cruise velocity vx vs falling vy with live ghost trails.",
        tab: "projectile-lab",
        demoId: "physics-projectile",
      },
      {
        title: "Flatten Waves 180° Out of Phase & Count Nodes",
        why: "Watch overlapping sine tones cancel out or lock into standing string harmonics.",
        tab: "waves-lab",
        demoId: "physics-waves",
      },
      {
        title: "Race Copper vs Cast Iron & Check Carnot Ceiling",
        why: "See Fourier conduction bars race live and watch Kelvin Carnot efficiency scale.",
        tab: "thermo-lab",
        demoId: "physics-thermo",
      },
    ],
    sandboxLabels: {
      "projectile-lab": { title: "Projectile & Gravity Worlds", detail: "Tested vx/vy independence across Earth, Moon, and air drag" },
      "mechanics-lab": { title: "Collisions, FBD & Energy Track", detail: "Verified momentum conservation, incline friction slip & rollercoaster KE/PE" },
      "waves-lab": { title: "Wave Superposition & Harmonics", detail: "Created 180° silence, beat envelopes & standing string modes" },
      "thermo-lab": { title: "1D Fourier Heat Race & Carnot", detail: "Compared Copper vs Cast Iron diffusion speed and Kelvin limits" },
      "em-lab": { title: "Circuits & Faraday Induction", detail: "Tested series/parallel Ohm loops and spinning-coil Faraday EMF" },
    },
  },
  algebra: {
    whyItMatters:
      "Turn symbolic equations into visual lines, fractions & log sliders—building the shared Tier 0 math engine powering Chemistry pH, Physics, Matrices & ML.",
    powers: ["Line Intersections", "Powers & Logs", "Parabola Vertex (h, k)"],
    featuredToy: {
      label: "Intersect & Lock Lines",
      tab: "balance-lab",
      demoId: "algebra-balance",
      teaser: "Snap two lines 90° perpendicular or lock them parallel with zero solutions.",
    },
    rabbitHoles: [
      {
        title: "Intersect Lines & Trigger Parallel Deadlocks",
        why: "Watch slopes meet at 90°, lock parallel zero-solutions & jump straight to Matrices.",
        tab: "balance-lab",
        demoId: "algebra-balance",
      },
      {
        title: "Fold Negative Powers & Flip Log10 Scale",
        why: "See b⁻ⁿ invert into fractions cleanly and flatten 10⁶ jumps into pH steps.",
        tab: "exp-log-lab",
        demoId: "algebra-explog",
      },
    ],
    sandboxLabels: {
      "balance-lab": { title: "Lines & Systems Sandbox", detail: "Solved 2×2 line intersections and triggered parallel deadlocks" },
      "exp-log-lab": { title: "Powers & Logarithms Sandbox", detail: "Compared linear vs Log10 scales across pH/decibel orders of magnitude" },
      "parabola-lab": { title: "Parabola Vertex Explorer", detail: "Steered apex (h, k) and counted 2 -> 1 -> 0 real roots" },
    },
  },
  calculus: {
    whyItMatters:
      "Replace rusty formula cramming with animated secant tangents, Riemann area slices & 2D contour gradients that make Physics and ML click immediately.",
    powers: ["Tangent Limits", "Riemann Integrals", "2D Gradient Hills"],
    featuredToy: {
      label: "Shrink Secant -> Tangent",
      tab: "slope-lab",
      demoId: "calculus-slope",
      teaser: "Pull Δx toward zero until the secant locks cleanly onto instantaneous f'(x).",
    },
    rabbitHoles: [
      {
        title: "Zoom Secants Into Instant Tangents",
        why: "Watch Δy/Δx lock smoothly onto peak zero-slope velocity inside projectiles.",
        tab: "slope-lab",
        demoId: "calculus-slope",
      },
      {
        title: "Step Down 2D Contour Loss Valleys",
        why: "Compare uphill +∇f Gradient Ascent against ML Gradient Descent steps.",
        tab: "gradient-lab",
        demoId: "calculus-gradient",
      },
    ],
    sandboxLabels: {
      "slope-lab": { title: "Secant -> Tangent Derivative Lab", detail: "Shrank Δx cleanly into instantaneous slope f'(x)" },
      "area-lab": { title: "Riemann Area Accumulator", detail: "Packed Left vs Midpoint slices toward exact definite integrals" },
      "gradient-lab": { title: "2D Contour Gradient Lab", detail: "Walked perpendicular contour slopes across bowl and saddle valleys" },
    },
  },
  systems: {
    whyItMatters:
      "Peek beneath Python & Blueprints to see Stack unwinding, Heap RAII pointers, 64B L1 cache lines, and why Garbage Collection hitches break 60fps games.",
    powers: ["Stack vs Heap RAII", "64B Cache Lines", "60Hz Frame Pacing"],
    featuredToy: {
      label: "Catch Memory Leaks",
      tab: "memory-lab",
      demoId: "systems-memory",
      teaser: "Allocate raw Heap vs Stack frames and stop leaks deterministically with RAII.",
    },
    rabbitHoles: [
      {
        title: "Trace Stack Unwinds vs Orphan Heap Leaks",
        why: "See automatic Stack cleanup vs raw pointers and RAII unique_ptr ownership.",
        tab: "memory-lab",
        demoId: "systems-memory",
      },
      {
        title: "Race L1 Cache Lines vs Linked-List Pointers",
        why: "Watch sequential array traversal crush strided pointer chasing in RAM latency.",
        tab: "cache-lab",
        demoId: "systems-cache",
      },
    ],
    sandboxLabels: {
      "memory-lab": { title: "Stack vs Heap & RAII Lab", detail: "Traced LIFO stack frames, raw leaks & deterministic unique_ptr cleanup" },
      "cache-lab": { title: "CPU Cache Locality Lab", detail: "Compared 64-byte sequential sweeps against random heap pointer stalls" },
      "gc-lab": { title: "60Hz Frame Pacing & GC Lab", detail: "Simulated 16.6ms frame spikes across GC vs C++ object pooling" },
    },
  },
  cellbio: {
    whyItMatters:
      "See how microscopic lipid membranes survive osmosis, how O₂ unlocks ~16× more ATP per glucose, and how Punnett allele draws turn into Biochemistry & Probability.",
    powers: ["Bilayer Osmosis", "O₂ ATP Turbine", "Punnett Crosses"],
    featuredToy: {
      label: "Test Osmosis & Saline",
      tab: "membrane-lab",
      demoId: "cellbio-osmosis-burst",
      teaser: "Watch pure H₂O swell cells violently vs safe isotonic 0.9% IV saline.",
    },
    rabbitHoles: [
      {
        title: "Watch Hypotonic Burst vs 0.9% IV Saline",
        why: "See water chase salt across phospholipid bilayers under real particle collisions.",
        tab: "membrane-lab",
        demoId: "cellbio-osmosis-burst",
      },
      {
        title: "Cut O₂ on the ATP Synthase Turbine",
        why: "Watch ~32 ATP aerobic proton turbines drop to 2 ATP anaerobic fermentation.",
        tab: "atp-lab",
        demoId: "cellbio-atp-crash",
      },
      {
        title: "Roll +100 Offspring on Aa × Aa Carriers",
        why: "Compare single Punnett crosses against large-sample Mendelian frequencies.",
        tab: "punnett-lab",
        demoId: "cellbio-punnett-carrier",
      },
    ],
    sandboxLabels: {
      "membrane-lab": { title: "Membrane & Osmosis Chamber", detail: "Tested Hypotonic, Isotonic 0.30 M saline & Hypertonic crenation" },
      "atp-lab": { title: "Mitochondrial ATP Turbine", detail: "Compared O₂ aerobic ~32 ATP yield against Complex IV hypoxia block" },
      "punnett-lab": { title: "Punnett Cross & 100-Birth Sampler", detail: "Simulated diploid Mendelian ratios across AA/Aa/aa crosses" },
    },
  },
  algorithms: {
    whyItMatters:
      "Turn algorithmic complexity from intimidating proofs into visual intuition: spot scaling curves early, trade tiny RAM for O(1) hashing, and collapse exponential trees with DP memoization.",
    powers: ["Big-O Curves", "Binary Search & Hash", "DP Memoization Trees"],
    featuredToy: {
      label: "Race Big-O Curves",
      tab: "bigo-lab",
      demoId: "algo-bigo-wall",
      teaser: "Sweep N up to 128 and watch O(2^n) explode past O(N log N).",
    },
    rabbitHoles: [
      { title: "Hit the O(2ⁿ) Combinatorial Wall", why: "Flip Log10 axis view to see exponential vs log scaling clearly.", tab: "bigo-lab", demoId: "algo-bigo-wall" },
      { title: "Prune Fibonacci Recursion Trees", why: "Flip Memo Cache ON to turn exponential branching linear.", tab: "dp-tree-lab", demoId: "algo-dp-memo" },
    ],
    sandboxLabels: {
      "bigo-lab": { title: "Big-O Growth Race", detail: "Compared O(log N), O(N log N), O(N²), and O(2ⁿ) curves" },
      "search-sort-lab": { title: "Binary Search & Hash Probes", detail: "Stepped exact midpoint halving against full linear scans" },
      "dp-tree-lab": { title: "Recursion Tree & Memoizer", detail: "Collapsed overlapping Fibonacci subtrees via DP Memo Cache" },
    },
  },
  economics: {
    whyItMatters:
      "See the invisible incentives driving prices, queues, human gaming (Goodhart's Law), multi-round cooperation, and why real wealth depends on outpacing inflation.",
    powers: ["Supply & Shortages", "Tit-for-Tat Games", "Rule of 72 Real Yield"],
    featuredToy: {
      label: "Battle Tit-for-Tat",
      tab: "gametheory-lab",
      demoId: "econ-tit-for-tat",
      teaser: "Watch repeated 20-round plays turn betrayal into mutual cooperation.",
    },
    rabbitHoles: [
      { title: "Trigger Price-Ceiling Shortages", why: "Set a binding price cap and inspect Qd > Qs gaps live.", tab: "market-lab", demoId: "econ-market-ceiling" },
      { title: "Run Prisoner's Dilemma Matchups", why: "Compare 1-round betrayal vs 20-round Tit-for-Tat reciprocity.", tab: "gametheory-lab", demoId: "econ-tit-for-tat" },
    ],
    sandboxLabels: {
      "market-lab": { title: "Supply, Demand & Ceilings", detail: "Shifted shocks and triggered binding price-cap shortages" },
      "gametheory-lab": { title: "Prisoner's Dilemma Arena", detail: "Simulated 1-shot vs 20-round Tit-for-Tat strategy tournaments" },
      "compound-lab": { title: "Nominal vs Real Yield", detail: "Tracked inflation erosion vs Rule-of-72 doubling rates" },
    },
  },
  rhetoric: {
    whyItMatters:
      "Separate persuasive steelman writing from bloated robotic filler—engineering strong claims, explicit warrants, active clarity trims, and lively human cadence feeding Inkwell Studio.",
    powers: ["Toulmin Blueprints", "Active Clarity Cuts", "Human Burstiness Waves"],
    featuredToy: {
      label: "Cut Bloat >65%",
      tab: "clarity-lab",
      demoId: "rhetoric-cuts",
      teaser: "Flip three surgical Zinsser passes and watch 46 bloated words shrink crisp.",
    },
    rabbitHoles: [
      { title: "Build a 100/100 Steelman Blueprint", why: "Add Warrant + Steelman layers to upgrade weak assertions.", tab: "argument-lab", demoId: "rhetoric-blueprint" },
      { title: "Trim Bureaucratic Bloat Live", why: "De-nominalize zombie nouns and strip hollow openers fast.", tab: "clarity-lab", demoId: "rhetoric-cuts" },
    ],
    sandboxLabels: {
      "argument-lab": { title: "Argument & Steelman Builder", detail: "Assembled Claim, Evidence, Warrant & Steelman structure" },
      "clarity-lab": { title: "Zinsser Clarity Trimmer", detail: "Applied active-verb & zombie-noun trim passes (>65% cut)" },
      "rhythm-lab": { title: "Burstiness Rhythm Canvas", detail: "Contrasted flat robotic metronome prose with human waves" },
    },
  },
  cogpsych: {
    whyItMatters:
      "Learn how your own brain chunks 4-slot memories, why CogWorks relies on SM-2 spaced recall instead of cramming, and how framing & anchors silently bend judgment.",
    powers: ["4-Slot Chunking", "SM-2 Forgetting Curve", "Loss & Anchor Traps"],
    featuredToy: {
      label: "Compare Cram vs SM-2",
      tab: "forgetting-lab",
      demoId: "cogpsych-forgetting",
      teaser: "See how 4 brief SM-2 reviews preserve >80% recall at Day 30.",
    },
    rabbitHoles: [
      { title: "Outsmart Ebbinghaus Forgetting", why: "Compare 1-night cramming crashes vs expanding SM-2 intervals.", tab: "forgetting-lab", demoId: "cogpsych-forgetting" },
      { title: "Compress 12 Digits Into 3 Chunks", why: "See semantic chunking + multitasking switch-costs inside 4 slots.", tab: "chunking-lab", demoId: "cogpsych-chunking" },
    ],
    sandboxLabels: {
      "forgetting-lab": { title: "Forgetting Curve vs SM-2", detail: "Plotted exponential decay against expanding CogWorks reviews" },
      "chunking-lab": { title: "Working Memory Chunk Lab", detail: "Tested 4±1 slot saturation and notification residue costs" },
      "bias-lab": { title: "Prospect & Anchor Arena", detail: "Triggered high-anchor bids and Gain vs Loss risk inversions" },
    },
  },
  logic: {
    whyItMatters:
      "Sharpen structured thinking against subtle everyday illusions: converse fallacies, Causal DAG collider bias, Simpson subgroup reversals, and overconfident forecasts.",
    powers: ["Truth & Contrapositives", "Causal DAG Colliders", "Simpson's Paradox"],
    featuredToy: {
      label: "Flip Simpson's Paradox",
      tab: "simpson-lab",
      demoId: "logic-simpson-flip",
      teaser: "Watch Treatment B beat A everywhere yet trail the pooled average.",
    },
    rabbitHoles: [
      { title: "Trigger Collider Selection Bias", why: "Condition on middle node Z and watch clean independent traits tangle!", tab: "causal-lab", demoId: "logic-causal-collider" },
      { title: "Invert Winners via Case Weights", why: "Slide Mild vs Severe shares to trigger Simpson's Paradox live.", tab: "simpson-lab", demoId: "logic-simpson-flip" },
    ],
    sandboxLabels: {
      "truth-lab": { title: "Truth Table & Contrapositive", detail: "Verified P->Q ≡ ~Q->~P vs Converse traps & De Morgan" },
      "simpson-lab": { title: "Simpson's Paradox Lab", detail: "Tested how unequal subgroup severity weights invert pooled totals" },
      "causal-lab": { title: "Causal DAG Fork/Collider", detail: "Compared confounder control against Berkson collider bias" },
    },
  },
  music: {
    whyItMatters:
      "Unlock why identical A4 pitches sound radically different across instruments, why pianos gently detune Major 3rds, and why Euclidean math drives world grooves.",
    powers: ["Overtones & WebAudio Synth", "Just vs 12-TET Beats", "Euclidean Polyrhythms"],
    featuredToy: { label: "Sculpt Overtone Timbre", tab: "wave-lab", demoId: "music-harmonics", teaser: "Mix 8 harmonic partials and hear flute, clarinet & violin tone colors live." },
    rabbitHoles: [
      { title: "Hear Clarinet vs Sawtooth Overtones", why: "Suppress even partials to reveal hollow cylindrical resonance.", tab: "wave-lab", demoId: "music-harmonics" },
      { title: "Spin Cuban Tresillo E(3,8)", why: "Watch Bjorklund remainder division turn GCD into groove.", tab: "rhythm-lab", demoId: "music-harmonics" },
    ],
    sandboxLabels: {
      "wave-lab": { title: "Harmonic Overtone Synth", detail: "Mixed 8 partials and heard composite acoustic timbres" },
      "chord-lab": { title: "Just vs 12-TET Tuning Lab", detail: "Measured pure 5:4 vs equal-tempered acoustic beating" },
      "rhythm-lab": { title: "Euclidean Rhythm Wheel", detail: "Spun dual-ring polyrhythms across Tresillo & 3:4 cycles" },
    },
  },
  astro: {
    whyItMatters:
      "Measure unseen worlds from 0.01% light dips, see why heavy blue supergiants explode in millions of years, and watch clocks slow near event horizons.",
    powers: ["Kepler Equal-Area Orbits", "H-R Mass-Lifetime", "Redshift & Black Holes"],
    featuredToy: { label: "Launch Comet Slingshot", tab: "orbit-lab", demoId: "astro-orbit", teaser: "Stretch orbital eccentricity and trace angular momentum whips past the Sun." },
    rabbitHoles: [
      { title: "Watch Perihelion Slingshots", why: "Boost eccentricity to e = 0.70 and compare perihelion vs aphelion speed.", tab: "orbit-lab", demoId: "astro-orbit" },
      { title: "Approach a Black Hole Horizon", why: "Hover near 1.08 Rs to watch distant clocks outpace local proper time.", tab: "cosmos-lab", demoId: "astro-orbit" },
    ],
    sandboxLabels: {
      "orbit-lab": { title: "Kepler Orbit Simulator", detail: "Animated eccentric ellipses and equal-area sweeps" },
      "star-lab": { title: "H-R Stellar Mass Forge", detail: "Explored M^3.5 burn rates, Wien color & stellar remnants" },
      "cosmos-lab": { title: "Redshift & Horizon Lab", detail: "Shifted H-alpha lines and measured Schwarzschild time dilation" },
    },
  },
  geopolitics: {
    whyItMatters:
      "Decode why history repeats around narrow waterways, why over-extended empires hit fiscal cliffs, and how crisis hotlines defuse security dilemmas.",
    powers: ["Maritime Chokepoints", "Imperial Overstretch", "Deterrence & Off-Ramps"],
    featuredToy: { label: "Close Suez & Malacca Live", tab: "trade-lab", demoId: "geopolitics-chokepoints", teaser: "Toggle world straits and watch shipping detours and resilience scores shift." },
    rabbitHoles: [
      { title: "Close Suez Canal (+14d Detour)", why: "Trace why 20 miles of blocked water ripples across global supply chains.", tab: "trade-lab", demoId: "geopolitics-chokepoints" },
      { title: "Contrast 1914 vs 1962 Crises", why: "See how hotlines and redlines steer rivals away from escalation spirals.", tab: "deterrence-lab", demoId: "geopolitics-chokepoints" },
    ],
    sandboxLabels: {
      "trade-lab": { title: "Maritime Chokepoints Lab", detail: "Simulated Suez, Malacca & Hormuz reroutes and freight spikes" },
      "empire-lab": { title: "Imperial Overstretch Curve", detail: "Plotted diminishing revenue vs superlinear frontier logistics" },
      "deterrence-lab": { title: "Security Dilemma Analyzer", detail: "Compared 1914 chain-ganging against 1962 backchannels" },
    },
  },
  religion: {
    whyItMatters:
      "Compare 16 religious & secular worldviews (from Abrahamic & LDS Restorationism to Jainism & Effective Altruism) through game theory, oral checksums, logic & mind-tech.",
    powers: ["16-Worldview Matrix", "Philosophy of Religion", "Kuramoto & Mind-Tech"],
    featuredToy: { label: "Enter Dilemma Arena", tab: "framework-lab", demoId: "religion-framework", teaser: "Overlay 3 of 16 worldviews on a 6-axis radar & watch Aquinas debate Nāgārjuna." },
    rabbitHoles: [
      { title: "Scrub 4,000 Years of Axial Schisms", why: "Trace Temple exile, Sunni/Shia, Joseph Smith's open canon & secular pivots live.", tab: "lineage-lab", demoId: "religion-lineage" },
      { title: "Defeat Free-Riders With Ritual Cost", why: "Simulate how costly signals and collective Kuramoto synchrony lock in communal trust.", tab: "mindtech-lab", demoId: "religion-mindtech" },
    ],
    sandboxLabels: {
      "lineage-lab": { title: "Lineage & Schism Timeline", detail: "Traced 4,000 yrs from Axial convergence to Rabbinic, Nicene, LDS & Khalsa pivots" },
      "framework-lab": { title: "Axiomatic Dilemma Arena", detail: "Contrasted 16 worldviews across 6 topology axes & 9 ethical dilemmas" },
      "mindtech-lab": { title: "Ritual Synchrony & Mind-Tech", detail: "Simulated Kuramoto phase-locking, 2D CREDs phase diagram & 0.1 Hz breath pacer" },
    },
  },
  philosophy: {
    whyItMatters:
      "Turn 2,600 years of East & West thought experiments into live labs—exposing contradictions in moral intuitions, shocking belief webs, and modeling Rawls' Veil & AI consciousness.",
    powers: ["Reflective Equilibrium", "Quine & Nyāya Web", "Veil & AI Qualia"],
    featuredToy: { label: "Audit Intuitions Live", tab: "intuition-lab", demoId: "phil-intuition", teaser: "Spot hidden moral & consciousness contradictions across 8 classic puzzles." },
    rabbitHoles: [
      { title: "Shock a Quinean Belief Web", why: "Watch Foundationalism crack vs. Holistic Coherentism & Kuhn paradigm crises.", tab: "epistemology-lab", demoId: "phil-epistemology" },
      { title: "Design Behind Rawls' Veil", why: "Tune luck, risk aversion & Sen Capabilities or test Frontier AI qualia.", tab: "contract-mind-lab", demoId: "phil-veil-mind" },
    ],
    sandboxLabels: {
      "intuition-lab": { title: "Reflective Equilibrium Engine", detail: "Mapped 8 East–West dilemmas to philosophical schools and flagged moral tensions" },
      "epistemology-lab": { title: "Belief-Web & Science Lab", detail: "Simulated Münchhausen Trilemma shocks and Popper/Kuhn/Bayes crises" },
      "contract-mind-lab": { title: "Veil & Mind Matrix", detail: "Compared Rawls, Nozick & Sen contracts and evaluated AI vs human agency/qualia" },
    },
  },
  em: {
    whyItMatters:
      "Unify Coulomb dipoles, RC timing clocks, power-grid Faraday coils, and fiber-optic laser internet into visual field geometry.",
    powers: ["2D Electric Fields", "RLC & Faraday AC", "Fiber TIR & AR Films"],
    featuredToy: { label: "Map 2D Dipoles", tab: "field-lab", demoId: "em-field", teaser: "Trace +q/-q vector arrows, check zero-field traps & measure Gauss flux." },
    rabbitHoles: [
      { title: "Spin Faraday Coils & Hit RLC f₀", why: "Watch EMF peak 90° ahead of flux and tune inductive-capacitive cancellation.", tab: "circuit-lab", demoId: "em-circuit" },
      { title: "Trap Lasers via Total Internal Reflection", why: "Push glass angles past critical 41.8° or tune nanometer anti-glare lens coats.", tab: "optics-lab", demoId: "em-optics" },
    ],
    sandboxLabels: {
      "field-lab": { title: "2D Electric Field & Gauss", detail: "Mapped dipoles, repulsion nulls & closed Gaussian flux" },
      "circuit-lab": { title: "RC, RLC & Faraday Generator", detail: "Measured τ=RC exponentials, RLC f₀ resonance & 90° shifted AC coils" },
      "optics-lab": { title: "Ray & Wave Optics Bench", detail: "Triggered fiber-optic TIR, lens image flips & quarter-wave anti-glare films" },
    },
  },
  relativity: {
    whyItMatters:
      "Relativity isn't abstract sci-fi—every smartphone GPS needs SR & GR microsecond fixes daily, and every star shines via E = Δmc² toward Iron-56.",
    powers: ["Minkowski Cones", "GPS (+38.7 μs/d)", "Fe-56 & Standard Model"],
    featuredToy: { label: "Tilt Light Cones", tab: "spacetime-lab", demoId: "rel-spacetime", teaser: "Sweep velocity to 0.98c and break Twin Paradox symmetry geometrically." },
    rabbitHoles: [
      { title: "Fix +38.7 μs/d GPS Satellite Drift", why: "Compare ISS 400 km vs GPS 20,200 km SR and GR clock offsets live.", tab: "gravity-lab", demoId: "rel-gravity" },
      { title: "Climb Fe-56 Peak & Tour 17 Quantum Fields", why: "Trace D-T fusion vs U-235 fission mass defect and see why gluons make proton mass.", tab: "particles-lab", demoId: "rel-particles" },
    ],
    sandboxLabels: {
      "spacetime-lab": { title: "Minkowski & Twin Paradox", detail: "Swept β to 0.98c, tilted simultaneity slices & verified muon contraction" },
      "gravity-lab": { title: "GPS Clocks & Lensing", detail: "Balanced SR −7.2 against GR +45.9 μs/d & bent starlight geodesics" },
      "particles-lab": { title: "Fe-56 Binding & Standard Model", detail: "Inspected D-T/U-235 mass defect & explored quarks, leptons and gauge bosons" },
    },
  },
  physiology: {
    whyItMatters:
      "See organs as living fluid, gas, electrical & immune machines—solving MCAT hemodynamics, Bohr shifts, Winter's ABG & diabetes loops cleanly from physics.",
    powers: ["PV Loops & Poiseuille r⁴", "Bohr O₂ & Winter's ABG", "Glucose & IgG Memory"],
    featuredToy: { label: "Pump PV Loop & r⁴", tab: "cardio-lab", demoId: "physio-cardio", teaser: "Halve arteriole radius to spike resistance 16x and watch Frank-Starling preload adapt." },
    rabbitHoles: [
      { title: "Drive the Working-Muscle Bohr Right Shift", why: "Drop pH to 7.15 & compare Adult HbA, Fetal HbF & Myoglobin O₂ curves.", tab: "resp-renal-lab", demoId: "physio-bohr" },
      { title: "Contrast Type 1 vs Type 2 Diabetes & IgG Recall", why: "Simulate 6-hour GLUT4 insulin clearance & secondary vaccine antibody surges.", tab: "endo-immune-lab", demoId: "physio-endo" },
    ],
    sandboxLabels: {
      "cardio-lab": { title: "Cardio PV Loops & Poiseuille r⁴", detail: "Pumped Frank-Starling preload, LV PV loops & arteriolar resistance" },
      "resp-renal-lab": { title: "Bohr O₂ & Nephron ABG", detail: "Shifted Hb curves across HbA/HbF & solved Winter's compensation" },
      "endo-immune-lab": { title: "Endocrine & Immune Memory", detail: "Compared T1D/T2D insulin resistance and primary vs secondary IgG titers" },
    },
  },
  neuro: {
    whyItMatters:
      "Bridge cell membranes straight into thoughts, drugs & memory—via 4-ODE Hodgkin-Huxley spikes, NMDA Mg²⁺ coincidence, retinal edges & Patient H.M.",
    powers: ["Hodgkin-Huxley RK4", "NMDA Coincidence LTP", "Lesions & Sleep EEG"],
    featuredToy: { label: "Fire Action Potentials", tab: "neuron-lab", demoId: "neuro-hh", teaser: "Test pufferfish TTX sodium block, hyperkalemia paralysis & saltatory myelin speed." },
    rabbitHoles: [
      { title: "Unlock NMDA Mg²⁺ Hebbian LTP & Apply Benzos", why: "Co-time EPSPs to insert AMPA weights—or clamp firing via GABA-A modulators.", tab: "synapse-lab", demoId: "neuro-ltp" },
      { title: "Explore Retinal Edges, Patient H.M. & Sleep EEG", why: "Watch lateral inhibition silence floodlights & trace hippocampal lesion dissociations.", tab: "circuits-lab", demoId: "neuro-circuits" },
    ],
    sandboxLabels: {
      "neuron-lab": { title: "Hodgkin-Huxley & Cable Speed", detail: "Integrated m/h/n spikes, tested TTX toxins & hyperkalemic block" },
      "synapse-lab": { title: "Synapse Summation & LTP", detail: "Cleared NMDA Mg²⁺ blocks & compared Benzo/SSRI/LDOPA modulation" },
      "circuits-lab": { title: "Sensory Edges & Brain Lesions", detail: "Tested retinal center-surround contrast, Patient H.M. & N3/REM EEG" },
    },
  },
  diffeq: {
    whyItMatters:
      "Every moving curve in physics, epidemiology, neuroscience, and ecology runs on differential equations—turning local slopes into phase portraits, tipping points, and chaos horizons.",
    powers: ["Phase Portraits", "SIR Herd Immunity", "Lorenz Butterfly"],
    featuredToy: { label: "Flip Spiral → Saddle", tab: "phase-lab", demoId: "de-phase", teaser: "Sweep eigenvalues across the Trace-Determinant parabola and invert stiffness into saddles." },
    rabbitHoles: [
      { title: "Flatten SIR Waves Past 1 − 1/R₀", why: "Cross herd immunity vaccination thresholds & test Volterra's spraying paradox.", tab: "coupled-lab", demoId: "de-sir" },
      { title: "Cross Feigenbaum r = 3.57 & Fly Lorenz", why: "Watch twin orbits separated by 10⁻⁴ diverge exponentially inside 3D chaos.", tab: "chaos-lab", demoId: "de-chaos" },
    ],
    sandboxLabels: {
      "phase-lab": { title: "2D Phase Portraits & Trace-Det", detail: "Classified spirals, centers & saddles with vector-field RK4 flow" },
      "coupled-lab": { title: "SIR Epidemics & Lotka-Volterra", detail: "Crossed 1 − 1/R₀ herd immunity & verified predator-prey cycles" },
      "chaos-lab": { title: "Bifurcations & Lorenz Chaos", detail: "Plotted Feigenbaum period doubling and Lyapunov twin divergence" },
    },
  },
  infotheory: {
    whyItMatters:
      "Bits are physical: the exact same Entropy and KL Divergence bounding compressed ZIPs and error-free Wi-Fi also power Transformer Perplexity and cryptographic security.",
    powers: ["Huffman Prefix Trees", "KL & Perplexity 2^H", "Hamming (7,4) Repair"],
    featuredToy: { label: "Compress Toward H(X)", tab: "entropy-lab", demoId: "info-huffman", teaser: "Measure −log₂(p) bits & pack skewed strings cleanly without spaces." },
    rabbitHoles: [
      { title: "Blow Up Forward KL & Perplexity", why: "See why zero-probability blindspots punish AI forecasts far harder than uniform hedges.", tab: "kl-lab", demoId: "info-kl" },
      { title: "Flip Any Wire in Hamming (7,4)", why: "Corrupt 1 transmitted bit and watch binary parity syndrome point straight to the fault!", tab: "channel-lab", demoId: "info-channel" },
    ],
    sandboxLabels: {
      "entropy-lab": { title: "Shannon Entropy & Huffman", detail: "Measured H(X) bounds and built optimal prefix-free bit dictionaries" },
      "kl-lab": { title: "Cross-Entropy & KL Asymmetry", detail: "Contrasted Forward vs Reverse KL & Perplexity 2^H branching" },
      "channel-lab": { title: "Shannon Capacity & Hamming ECC", detail: "Computed C = B log2(1+SNR) and auto-repaired 1-bit wire flips" },
    },
  },
  comporg: {
    whyItMatters:
      "Demystify silicon completely: watch complementary MOSFETs switch, build any logic function from pure NANDs, catch 4-bit ALU overflow (V = c3 ⊕ c4), and eliminate RISC pipeline stalls.",
    powers: ["CMOS P = αCV²f", "4-Bit Ripple ALU Flags", "5-Stage Pipeline Bypass"],
    featuredToy: { label: "Eliminate Pipeline Stalls", tab: "pipeline-lab", demoId: "comporg-pipeline", teaser: "Toggle EX→EX forwarding bypasses and watch Load-Use bubbles." },
    rabbitHoles: [
      { title: "Double CMOS Power via Voltage", why: "Raise Vdd 40% to see P = αCV²f jump nearly 2× quadratically.", tab: "gates-lab", demoId: "comporg-gates" },
      { title: "Trigger 7 + 1 = −8 Signed Wrap", why: "Flip MSB carry-in vs carry-out inside the 4-bit ALU to light up Flag V=1.", tab: "alu-lab", demoId: "comporg-alu" },
    ],
    sandboxLabels: {
      "gates-lab": { title: "CMOS Transistors & Universal NAND", detail: "Probed PMOS/NMOS conduction paths and quadratic αCV²f voltage power" },
      "alu-lab": { title: "4-Bit Ripple-Carry ALU", detail: "Simulated two's complement subtraction A+(~B)+1 and Z/N/C/V status flags" },
      "pipeline-lab": { title: "5-Stage RISC Pipeline", detail: "Contrasted EX→EX data forwarding against mandatory Load-Use & BTB flushes" },
    },
  },
  earthlife: {
    whyItMatters:
      "Unify Darwinian evolution, Wright–Fisher drift, Hawk–Dove game theory, Yellowstone trophic cascades, and Stefan–Boltzmann planetary climate balance in one coupled biosphere lab.",
    powers: ["Wright–Fisher 2Ns Drift", "Hawk–Dove ESS V/C", "Stefan–Boltzmann Earth EBM"],
    featuredToy: { label: "Compare 2× CO₂ & Snowball Earth", tab: "climate-lab", demoId: "earthlife-climate", teaser: "Measure −18.3°C bare rock, +33°C natural greenhouse, and α=0.62 ice locks." },
    rabbitHoles: [
      { title: "Shrink Population Bottleneck N = 20", why: "Watch stochastic Wright–Fisher coins swamp weak natural selection when 2Ns < 1.", tab: "popgen-lab", demoId: "earthlife-popgen" },
      { title: "Remove Apex Wolves in Yellowstone", why: "Trigger top-down elk overgrazing, willow collapse, and streambank erosion.", tab: "ecology-lab", demoId: "earthlife-ecology" },
    ],
    sandboxLabels: {
      "popgen-lab": { title: "PopGen & Wright–Fisher Drift", detail: "Compared heterozygote balancing equilibrium against N=20 sampling drift" },
      "ecology-lab": { title: "Hawk–Dove ESS & Trophic Web", detail: "Solved V/C evolutionary games and triggered top-down Yellowstone cascades" },
      "climate-lab": { title: "Planetary Climate Energy EBM", detail: "Computed bare-rock Stefan–Boltzmann equilibrium, ΔF = 5.35 ln(C/C₀) & Snowball ice" },
    },
  },
  lawhist: {
    whyItMatters:
      "Institutions explain global wealth far more deeply than latitude alone: test Arrow's voting paradoxes, Madisonian veto gates, Coase bargaining friction, and 100-year institutional growth.",
    powers: ["Condorcet & Arrow Cycles", "Veto & Judicial Review", "Coase & 100-Yr Growth"],
    featuredToy: { label: "Trigger Condorcet Cycle", tab: "voting-lab", demoId: "lawhist-voting", teaser: "Compare Plurality spoilers, IRV center-squeeze & Condorcet pairwise victories." },
    rabbitHoles: [
      { title: "Strike Rights Abuses via Independent Courts", why: "Compare Presidential veto gates vs Autocratic decree on Rights Safeguard scores.", tab: "checks-lab", demoId: "lawhist-checks" },
      { title: "Freeze Coase Deals at $65 Legal Friction", why: "Watch transaction costs block an obvious $40 clean-air bargain.", tab: "institutions-lab", demoId: "lawhist-coase" },
    ],
    sandboxLabels: {
      "voting-lab": { title: "Social Choice & Arrow's Paradox", detail: "Ran Plurality, IRV, Borda & Condorcet matrices over identical ranked ballots" },
      "checks-lab": { title: "Constitutional Checks & Judicial Review", detail: "Stress-tested Bicameral & Court vetoes against rights-curtailment bills" },
      "institutions-lab": { title: "Coase Theorem & 100-Yr Institutions", detail: "Evaluated Coase invariance at $0 vs $65 tx cost and Inclusive vs Extractive GDP" },
    },
  },
  lingart: {
    whyItMatters:
      "Reveal the mathematical skeleton beneath culture: plot vocal F1/F2 vowels, trace PIE→English consonant laws, parse syntax ambiguity trees & shape Pointed Gothic vaults.",
    powers: ["IPA F1/F2 & Grimm's Law", "Constituency Parse Trees", "Gothic Thrust & Perspective"],
    featuredToy: { label: "Break Lintel vs Pointed Arch", tab: "visual-lab", demoId: "lingart-visual", teaser: "Contrast flat stone tensile cracks against pointed arch thrust H = wL²/(8h)." },
    rabbitHoles: [
      { title: "Sweep F1/F2 From /i/ to /ɑ/ & Trace *pṓds→foot", why: "Map jaw height & frontness directly into acoustic formants and sound shifts.", tab: "phonetics-lab", demoId: "lingart-phonetics" },
      { title: "Rewire 'I saw the astronomer with the telescope'", why: "Shift one constituency branch from VP to NP to flip sentence meaning.", tab: "syntax-lab", demoId: "lingart-syntax" },
    ],
    sandboxLabels: {
      "phonetics-lab": { title: "IPA Vowel Space & Grimm's Law", detail: "Mapped F1/F2 acoustic coordinates and PIE→Latin→English cognate shifts" },
      "syntax-lab": { title: "Hierarchical Syntax Parse Trees", detail: "Compared VP-instrument vs NP-modifier attachment & syntactic autonomy" },
      "visual-lab": { title: "Arch Statics & Linear Perspective", detail: "Measured wL²/8 lintel bending vs Gothic compression and vanishing geometry" },
    },
  },
  quantfin: {
    whyItMatters:
      "Turn financial hype into verifiable math: link 3-Statement Free Cash Flow to EV bridges, measure Black–Scholes Delta/Vega convexity, and minimize variance along the Markowitz Frontier.",
    powers: ["3-Statement DCF Waterfall", "Black–Scholes Option Greeks", "Markowitz Sharpe Frontier"],
    featuredToy: { label: "Shock WACC & Growth", tab: "dcf-lab", demoId: "quantfin-dcf", teaser: "Raise discount rate WACC from 9.5% to 12.5% and watch Terminal Value compress." },
    rabbitHoles: [
      { title: "Spike Volatility σ → 50% on Options", why: "See why greater uncertainty raises both Calls AND Puts identically via Vega.", tab: "options-lab", demoId: "quantfin-options" },
      { title: "Flip Asset Correlation ρ → −0.50", why: "Watch portfolio variance bow leftward far below weighted asset averages.", tab: "portfolio-lab", demoId: "quantfin-portfolio" },
    ],
    sandboxLabels: {
      "dcf-lab": { title: "3-Statement DCF Valuation", detail: "Simulated 5-year UFCF bridges, Terminal Value & Enterprise-to-Equity waterfall" },
      "options-lab": { title: "Black–Scholes Option Greeks", detail: "Computed Call/Put Delta, Gamma, Vega, Theta decay & Put–Call Parity" },
      "portfolio-lab": { title: "Markowitz Efficient Frontier", detail: "Solved Min-Variance & Max-Sharpe portfolios across correlation regimes" },
    },
  },
  matfluid: {
    whyItMatters:
      "Understand why skyscrapers bend instead of snapping, how wings sustain lift right up to stall angle, and why metallurgy limits jet turbine thermal efficiency.",
    powers: ["Stress–Strain Tensile Curve", "Airfoil Reynolds & Stall", "Carnot/Brayton Heat Cycles"],
    featuredToy: { label: "Snap Glass vs Bend Steel", tab: "stress-lab", demoId: "matfluid-stress", teaser: "Compare 0.18% brittle Griffith fracture against 14% ductile steel plasticity." },
    rabbitHoles: [
      { title: "Stall an Airfoil Past α = 18°", why: "Observe C_L drop steeply while form drag shoots upward past flow separation.", tab: "aero-lab", demoId: "matfluid-aero" },
      { title: "Boost Brayton Jet Ratio to r = 24", why: "Push T_hot and compression ratio toward Carnot efficiency ceilings.", tab: "engine-lab", demoId: "matfluid-engine" },
    ],
    sandboxLabels: {
      "stress-lab": { title: "Stress–Strain Tensile Lab", detail: "Compared Young's modulus, plastic hardening, necking & toughness MJ/m³" },
      "aero-lab": { title: "Airfoil Polar & Reynolds Flow", detail: "Measured laminar vs turbulent Re, glide ratio L/D & critical stall drop" },
      "engine-lab": { title: "Heat Engine P-V Workbench", detail: "Evaluated Carnot, Brayton, Otto & Rankine thermodynamic efficiency loops" },
    },
  },
  distsys: {
    whyItMatters:
      "Master reliability at scale: survive fiber splits cleanly with Raft majority quorums, eliminate cache stampedes with Consistent Hashing vnodes, and crush p99 tail amplification.",
    powers: ["5-Node Raft & CAP Splits", "Consistent Hash Vnodes", "Little's Law Backpressure"],
    featuredToy: { label: "Split Cluster 2–2–1 Across CP/AP", tab: "raft-lab", demoId: "distsys-raft", teaser: "See how CP freezes minority partitions cleanly to forbid divergent truths." },
    rabbitHoles: [
      { title: "Boost Virtual Nodes 1 → 32", why: "Compare Naive % N cache invalidation (~80%) against Ring scaling (~20%).", tab: "sharding-lab", demoId: "distsys-sharding" },
      { title: "Defeat 98% Queue Collapse With Shedding", why: "Flip Load Shedding ON to restore healthy response times under overload.", tab: "queue-lab", demoId: "distsys-queue" },
    ],
    sandboxLabels: {
      "raft-lab": { title: "Raft Quorum & CAP Arena", detail: "Injected leader crashes & 3–2 / 2–2–1 splits across CP vs AP safety rules" },
      "sharding-lab": { title: "Consistent Hashing Ring", detail: "Balanced key placement variance CV% using virtual nodes during N → N+1 scaling" },
      "queue-lab": { title: "Queueing & Tail Latency Bench", detail: "Tested M/M/1 ρ → 1 knee blowup, k-fanout p99 & fail-fast load shedding" },
    },
  },
  finlit: {
    whyItMatters:
      "Turn stock-market noise into repeatable mental models: spot shrinking Value Traps via ROIC, read OHLCV volume & SEC Form 4 cluster buys cleanly, and protect capital from −50% drawdown math.",
    powers: ["Multi-Factor Quality Screens", "OHLCV & SEC Form 4 Tape", "Stop Sizing & Fee Drag"],
    featuredToy: { label: "Catch a 6.5× P/E Value Trap", tab: "screener-lab", demoId: "finlit-screener", teaser: "Contrast Quality Compounders against shrinking high-debt Value Traps." },
    rabbitHoles: [
      { title: "Confirm Breakouts & Form 4 Cluster Buys", why: "Separate high-volume institutional breakouts from thin dead-cat traps & 10b5-1 sales.", tab: "technicals-lab", demoId: "finlit-technicals" },
      { title: "Measure 1% Risk Sizing & 30-Yr Fee Drag", why: "Size share counts strictly off stop-loss budget & quantify 1% active fee compounding drag.", tab: "sizing-lab", demoId: "finlit-sizing" },
    ],
    sandboxLabels: {
      "screener-lab": { title: "Multi-Factor Equity Screener", detail: "Evaluated Value, ROIC/FCF Quality, Momentum & Leverage red flags" },
      "technicals-lab": { title: "OHLCV Tape & SEC Filings Lab", detail: "Checked S/R breakouts, volume ratios, Form 4 buys & SBC dilution" },
      "sizing-lab": { title: "Position Sizing & Fee Drag", detail: "Computed stop-based tranches, drawdown asymmetry & 30-year compounding drag" },
    },
  },
  systhink: {
    whyItMatters:
      "Stop treating dynamic feedback traps like static snapshots: expose bullwhip delays, diagnose Shifting the Burden & Cobra Effects, find high-ROI Meadows leverage points, and trace 2nd/3rd-order ripples.",
    powers: ["Stocks & Bullwhip Delays", "R/B Loop Builder", "Meadows 12 Levers", "2nd/3rd-Order Ripples"],
    featuredToy: { label: "Trigger a 6-Step Bullwhip Spike", tab: "stocks-lab", demoId: "systhink-stocks", teaser: "Compare instant reporting vs delayed feedback overshoot." },
    rabbitHoles: [
      { title: "Break Shifting the Burden & Build Loops", why: "Diagnose quick-fix capability erosion & auto-detect R/B polarities on custom loops.", tab: "archetype-lab", demoId: "systhink-archetypes" },
      { title: "Climb From #12 Quotas to #6 Info & #3 Goals", why: "Compare brittle parameter tweaks against structural feedback redesign.", tab: "leverage-lab", demoId: "systhink-leverage" },
      { title: "Map 2nd/3rd-Order Ripples & Weave Forward", why: "Run Chesterton's Fence audits and send cases straight into Decision Forge.", tab: "ripples-lab", demoId: "systhink-ripples" },
    ],
    sandboxLabels: {
      "stocks-lab": { title: "Stocks & Bullwhip Delays Lab", detail: "Tested bathtub accumulation inertia and delay-induced feedback oscillation" },
      "archetype-lab": { title: "Causal Loops & Archetypes Lab", detail: "Simulated structural traps and built custom R/B causal cycles" },
      "leverage-lab": { title: "Meadows' 12 Leverage Points", detail: "Evaluated impact, durability & resistance across all 12 intervention tiers" },
      "ripples-lab": { title: "2nd/3rd-Order Ripple Mapper", detail: "Mapped adaptive cascades, Chesterton checks & Decision Forge handoffs" },
    },
  },
  socpub: {
    whyItMatters:
      "Unite rigorous biostatistics and clinical epidemiology with the sociological and behavioral forces that shape patient adherence, health equity, and medical school PSBB mastery.",
    powers: ["Bayes 2×2 & NNT", "Kaplan-Meier Bias", "4 Sociology Lenses", "DSM-5 & Dev Cases"],
    featuredToy: { label: "Trigger Low-Prevalence PPV Crash", tab: "biostats-lab", demoId: "socpub-biostats", teaser: "Watch 99% Sensitivity yield <20% PPV in asymptomatic screening." },
    rabbitHoles: [
      { title: "Expose Coffee Confounders & Lead-Time Bias", why: "Compare RCT vs Case-Control validity and watch survival clocks lie.", tab: "epi-lab", demoId: "socpub-epi" },
      { title: "Dial SDOH Equity & Solve DSM-5 Cases", why: "Reframe asthma/pain clinics across 4 lenses or tackle Piaget/Cluster B vignettes.", tab: "lens-lab", demoId: "socpub-lens" },
    ],
    sandboxLabels: {
      "biostats-lab": { title: "Biostats & Prevalence Paradox Lab", detail: "Computed 2×2 PPV/NPV curves, ROC AUC, OR vs RR & NNT" },
      "epi-lab": { title: "Epidemiology & Kaplan-Meier Lab", detail: "Simulated RCT vs Case-Control survival under confounding and lead-time bias" },
      "lens-lab": { title: "Sociology, SDOH & DSM-5 Lab", detail: "Evaluated structural equity interventions and lifespan/psychiatric vignettes" },
    },
  },
  molbio: {
    whyItMatters:
      "Master the wet-lab assays, experimental genetics, pedigrees, operons, and microbial/viral pharmacology that dominate sophomore/junior biology and MCAT BBLS passages.",
    powers: ["SDS-PAGE & SNoW DRoP", "Circular vs Linear Digests", "Pedigree Rule-Outs", "Gram+/− & Viruses"],
    featuredToy: { label: "Split IgG Disulfides on SDS-PAGE", tab: "gel-lab", demoId: "molbio-gel", teaser: "Compare Non-Reducing SDS (150 kDa) vs DTT Reducing SDS (50 + 25 kDa)." },
    rabbitHoles: [
      { title: "Eliminate X-Linked Pedigrees in 5 Seconds", why: "Check father-to-son and daughter-to-father clues or compute 3-gene cM maps.", tab: "pedigree-lab", demoId: "molbio-pedigree" },
      { title: "Why Vancomycin Fails on Gram− E. coli", why: "Test Gram− LPS barriers, HIV Reverse Transcriptase & Lac Operon CAP switches.", tab: "micro-lab", demoId: "molbio-micro" },
    ],
    sandboxLabels: {
      "gel-lab": { title: "Gels, Blots & RT-qPCR Lab", detail: "Simulated Reducing SDS-PAGE, Western blots, restriction fragments & ΔΔCt" },
      "pedigree-lab": { title: "Pedigree Solver & Linkage Map", detail: "Diagnosed inheritance modes and calculated 3-gene recombination maps (cM)" },
      "micro-lab": { title: "Microbiology & Lac Operon Lab", detail: "Tested antibiotic/antiviral targets and E. coli lac operon mutants" },
    },
  },
  pchem: {
    whyItMatters:
      "Master the graduate physical chemistry toolkit uniting quantum molecular spectra with bulk thermodynamics, Frost circle aromaticity, phase lever rules, and Marcus kinetics.",
    powers: ["Partition Functions Q", "Huckel Frost Circles", "Morse & Franck-Condon", "Marcus Inverted Region"],
    featuredToy: { label: "Sweep Quantum Heat Capacity Freeze-Out", tab: "statmech-lab", demoId: "pchem-statmech", teaser: "Watch N2 vibrational Cv collapse at 300 K and unlock above 1000 K." },
    rabbitHoles: [
      { title: "Why Square Cyclobutadiene Is a Diradical", why: "Inscribe vertex-down polygons in Frost circles and contrast 4n vs 4n+2.", tab: "quantum-mo-lab", demoId: "pchem-huckel" },
      { title: "Cross Into the Marcus Inverted Region", why: "Push -Delta G0 past reorganization energy lambda and watch rates invert.", tab: "phase-kinetics-lab", demoId: "pchem-phase" },
    ],
    sandboxLabels: {
      "statmech-lab": { title: "Stat Mech & Eyring TST Lab", detail: "Simulated canonical Q(T), vibrational freeze-out & transition-state rates" },
      "quantum-mo-lab": { title: "Huckel MOs & Morse Oscillator", detail: "Solved Frost circle aromaticity & anharmonic Franck-Condon vertical shifts" },
      "phase-kinetics-lab": { title: "Phase Lever Rule & Marcus Lab", detail: "Measured binary T-x tie-line fractions and Marcus electron-transfer parabolas" },
    },
  },
  inorg: {
    whyItMatters:
      "Master molecular symmetry, ligand-field magnetism & color chemistry, and the 18-electron organometallic catalytic cycles driving modern chemical synthesis.",
    powers: ["Point Groups & Mutual Exclusion", "CFT Spin Crossover", "Jahn-Teller & Colors", "Suzuki & Wilkinson Loops"],
    featuredToy: { label: "Classify Point Groups & Mutual Exclusion", tab: "symmetry-lab", demoId: "inorg-symmetry", teaser: "Compare centrosymmetric XeF4 (D4h) vs polar NH3 (C3v) Character Tables." },
    rabbitHoles: [
      { title: "Flip Iron From Paramagnetic to Diamagnetic", why: "Swap weak H2O for pi-acceptor CN- in d6 Octahedral CFT.", tab: "cft-lab", demoId: "inorg-cft" },
      { title: "Track Pd(0) <-> Pd(II) in Suzuki Catalysis", why: "Step through Oxidative Addition, Transmetallation & Reductive Elimination.", tab: "organomet-lab", demoId: "inorg-organomet" },
    ],
    sandboxLabels: {
      "symmetry-lab": { title: "Point Group & Character Table Lab", detail: "Analyzed symmetry elements, polarity & IR/Raman Mutual Exclusion" },
      "cft-lab": { title: "Crystal Field & Spin Lab", detail: "Simulated Oh/Td/Square-Planar d-splitting, CFSE, mu_eff & color shifts" },
      "organomet-lab": { title: "18-Electron & Catalytic Cycles Lab", detail: "Counted metal valence electrons and stepped through catalytic intermediates" },
    },
  },
  analyt: {
    whyItMatters:
      "Solve unknown structures rigorously with 2D NMR and HRMS halogen/nitrogen rules, push chromatographic separation speed via Van Deemter, and verify electrocatalytic & statistical data quality.",
    powers: ["2D NMR & HRMS Detective", "Cl/Br Binomial Envelopes", "Van Deemter & UHPLC", "CV Duck Curve & Grubbs"],
    featuredToy: { label: "Solve 2D NMR & HRMS Unknowns", tab: "spec-lab", demoId: "analyt-spec", teaser: "Spot 1:1 Br isotopes & HMBC bridges on 6 real organic unknowns." },
    rabbitHoles: [
      { title: "Flatten High-Flow HPLC Loss with 1.7 um UHPLC", why: "Shrinking packing dp 3x slashes C*u mass-transfer drag ~9x.", tab: "chrom-lab", demoId: "analyt-chrom" },
      { title: "Stretch CV Duck Curve Peak Splitting", why: "Lower k0 vs high scan rate nu to leave the 59/n mV Nernstian regime.", tab: "cv-lab", demoId: "analyt-cv" },
    ],
    sandboxLabels: {
      "spec-lab": { title: "2D NMR & HRMS Elucidation Lab", detail: "Solved unknowns via COSY/HSQC/HMBC and modeled exact Cl/Br isotope envelopes" },
      "chrom-lab": { title: "Van Deemter & Purnell Chromatography", detail: "Swept mobile-phase flow and selectivity alpha across HPLC, UHPLC & WCOT GC" },
      "cv-lab": { title: "Cyclic Voltammetry & Calibration Lab", detail: "Simulated 59/n mV CV duck waves, Randles-Sevcik scaling & Grubbs outlier tests" },
    },
  },
  chemqual: {
    whyItMatters:
      "Unite all four PhD qualifying exam divisions (PhysOrg, P-Chem, Inorganic Catalysis, Analytical) alongside an interactive 2nd-year Oral Committee Defense arena and Inkwell JACS/GRFP rubrics.",
    powers: ["4-Div Qual Simulator", "2nd-Year Oral Defense", "Rapid Chalk Talks", "JACS & GRFP Rubrics"],
    featuredToy: { label: "Rehearse 2nd-Year Oral Defense", tab: "oral", demoId: "chemqual-oral", teaser: "Defend catalysis poisoning controls & Marcus lifetimes before committee." },
    rabbitHoles: [
      { title: "Run Pick-Your-Track Qual Diagnostic", why: "Switch seamlessly between Broad ACS Core & single-division PhD depth.", tab: "exam", demoId: "chemqual-exam" },
    ],
    sandboxLabels: {
      exam: { title: "Written Qualifying Simulator", detail: "Drilled Div I–IV graduate qualifying exam questions with Lore cross-links" },
      oral: { title: "Oral Committee Defense Arena", detail: "Evaluated experimental controls & mechanistic falsification before committee" },
      chalk: { title: "Rapid Chalk-Talk Drills", detail: "Tested 60-second whiteboarding heuristics cleanly" },
    },
  },
  alife: {
    whyItMatters:
      "See how coherence, body plans, and intelligence emerge from the bottom up—combining Lenia continuous automata, Gray–Scott Turing chemistry, Michael Levin's bioelectric planarian memory, and Lehman–Stanley Novelty Search.",
    powers: ["Lenia Solitons", "Turing Patterns", "Bioelectric V_mem", "Novelty Search"],
    featuredToy: {
      label: "Pilot Lenia Orbium Solitons",
      tab: "lenia-lab",
      demoId: "alife-lenia",
      teaser: "Watch continuous ring convolutions stabilize swimming self-repairing creatures.",
    },
    rabbitHoles: [
      {
        title: "Grow Gray–Scott Mitosis & Zebra Stripes",
        why: "Watch local autocatalysis + fast substrate depletion break spatial symmetry cleanly.",
        tab: "turing-lab",
        demoId: "alife-turing",
      },
      {
        title: "Rewire Planaria Into Two Heads (0% DNA Edits)",
        why: "Transient gap-junction blockades rewrite non-genetic anatomical memory forever.",
        tab: "bioelectric-lab",
        demoId: "alife-bioelectric",
      },
    ],
    sandboxLabels: {
      "lenia-lab": { title: "Life & Lenia Automata Dish", detail: "Explored Conway B3/S23 gliders and continuous Lenia Orbium growth curves" },
      "turing-lab": { title: "Gray–Scott Turing Morphogenesis", detail: "Navigated (f, k) phase space across mitosis, coral, spots, and labyrinths" },
      "bioelectric-lab": { title: "Bioelectric Morphospace Lab", detail: "Perturbed connexin gap junctions and proved 2-headed non-genetic regeneration" },
      "evolution-lab": { title: "Open-Ended Evolution Arena", detail: "Compared Objective traps against Lehman–Stanley Novelty Search & Hybrid QD" },
    },
  },
  signals: {
    whyItMatters:
      "Every audio codec, medical ultrasound, radar array, wireless modem, and denoised telescope image rests on one toolkit: Fourier inner products, Nyquist sampling bounds, Z-plane biquad dynamics, and 2D k-space masks.",
    powers: ["Fourier Waterfalls", "Nyquist Aliasing", "Z-Plane Poles & Zeros", "2D FFT k-Space"],
    featuredToy: {
      label: "Sculpt Harmonics & Rolling Spectrogram",
      tab: "fourier-lab",
      demoId: "signals-fourier",
      teaser: "Stack harmonics live with optional muted WebAudio and verify Parseval energy conservation.",
    },
    rabbitHoles: [
      {
        title: "Watch a 17 Hz Wheel Spin Backward at 20 Hz",
        why: "Exceed f_s / 2 to watch phantom alias folding — then tame sidelobe leakage with Hann & Blackman windows.",
        tab: "nyquist-lab",
        demoId: "signals-nyquist",
      },
      {
        title: "Erase Periodic Stripes Inside 2D k-Space",
        why: "Paint directly onto the centered 2D FFT spectrum to wipe sinusoidal scanlines without blurring edges.",
        tab: "fft2d-lab",
        demoId: "signals-fft2d",
      },
    ],
    sandboxLabels: {
      "fourier-lab": { title: "Fourier Synth & Waterfall", detail: "Synthesized custom harmonic spectra and inspected Parseval balance & STFT waterfalls" },
      "nyquist-lab": { title: "Nyquist Aliasing & Windows", detail: "Induced sub-Nyquist alias folding and compared Rectangular, Hann, and Blackman leakage" },
      "zplane-lab": { title: "Z-Plane Pole–Zero Sculptor", detail: "Dragged conjugate poles and unit-circle zeros to inspect Bode notches and impulse stability" },
      "fft2d-lab": { title: "2D FFT k-Space Workbench", detail: "Erased periodic scanlines and high/low spatial bands via interactive 2D frequency masks" },
    },
  },
  control: {
    whyItMatters:
      "Every hovering rocket, noise-canceling headphone, self-driving state estimator, and surgical robot arm relies on negative feedback: PID anti-windup, s-plane margins, Kalman fusion, CARE LQR & manipulator Jacobians.",
    powers: ["PID & Pendulums", "s-Plane Root Locus", "Kalman Sensor Fusion", "2-Link IK & LQR"],
    featuredToy: {
      label: "Launch PID Rocket & Pendulum Rig",
      tab: "pid-lab",
      demoId: "control-pid",
      teaser: "Fire live wind gusts, expose P-only gravity droop & anti-windup, or balance upright pendulums.",
    },
    rabbitHoles: [
      {
        title: "Break Phase Margin With Pure Network Delay",
        why: "Watch transport lag τ collapse a gentle control loop past −180° even when low-frequency gain looks safe.",
        tab: "locus-lab",
        demoId: "control-locus",
      },
      {
        title: "Survive a Highway Tunnel GPS Blackout",
        why: "See Kalman 2σ covariance balloon during dropout and snap shut the instant GPS returns.",
        tab: "kalman-lab",
        demoId: "control-kalman",
      },
    ],
    sandboxLabels: {
      "pid-lab": { title: "PID Rocket & Pendulum Rig", detail: "Tuned Kp/Ki/Kd with wind gusts, integral anti-windup & upright pendulum stabilization" },
      "locus-lab": { title: "s-Plane Root Locus Lab", detail: "Tracked poles across Re(s)=0 and computed Gain, Phase & Delay stability margins" },
      "kalman-lab": { title: "Kalman Sensor Fusion Lab", detail: "Fused noisy GPS with drifting IMU inertia and audited ±2σ tunnel blackout bands" },
      "robotics-lab": { title: "2-Link IK & CARE LQR Workbench", detail: "Dragged arm targets near singularities and balanced LQR Q vs R effort weights" },
    },
  },
  networks: {
    whyItMatters:
      "Uncover how rewiring 5% of edges builds Six-Degree Small Worlds, why hub attacks shatter scale-free webs, why percolation and Epidemics tip at sharp p_c/⟨k²⟩ bounds, and how Kuramoto fireflies sync together.",
    powers: ["Small Worlds", "Targeted Hub Attacks", "2D Percolation & SIR", "Kuramoto Sync & Ising"],
    featuredToy: {
      label: "Sync Kuramoto Fireflies Past Kc",
      tab: "kuramoto-lab",
      demoId: "networks-kuramoto",
      teaser: "Watch scattered phase clocks lock spontaneously once coupling K clears √(8/π)σ_ω.",
    },
    rabbitHoles: [
      {
        title: "Shatter Scale-Free Hubs vs Random Crashes",
        why: "Remove just 5 hubs to watch Barabási–Albert collapse while 5 random hits barely dent it.",
        tab: "topology-lab",
        demoId: "networks-topology",
      },
      {
        title: "Cross 2D Percolation Tipping Point pc = 0.593",
        why: "Flip open density by just a few percent to weld isolated pools into one spanning highway.",
        tab: "percolation-lab",
        demoId: "networks-percolation",
      },
    ],
    sandboxLabels: {
      "topology-lab": { title: "Topology & Hub Attack Forge", detail: "Swept Small-World rewiring p and contrasted random faults vs targeted hub removals" },
      "percolation-lab": { title: "2D Percolation & Hub Immunization", detail: "Crossed critical pc ≈ 0.593 and tested SIR hub-targeted vs random vaccination" },
      "kuramoto-lab": { title: "Kuramoto Firefly Swarm Lab", detail: "Drove diverse oscillators past critical coupling Kc to measure order parameter r" },
      "ising-lab": { title: "2D Ising Spins & PageRank Lab", detail: "Melted spin domains across Tc = 2.269 and inspected Markov PageRank authority" },
    },
  },
  bayesian: {
    whyItMatters:
      "Replace fragile point guesses with full distributions: sample curved posteriors with HMC momentum, slice confounders with Pearl do(X) surgery, forage epistemic cues via Expected Free Energy & outsmart bandits.",
    powers: ["HMC Leapfrog", "Pearl do(X) Surgery", "Expected Free Energy", "Thompson Bandits"],
    featuredToy: {
      label: "Race HMC vs. MH Around a Banana Ridge",
      tab: "mcmc-lab",
      demoId: "bayesian-mcmc",
      teaser: "Compare isotropic random walk stalling in one corner against gradient-driven Leapfrog HMC surfing smoothly.",
    },
    rabbitHoles: [
      {
        title: "Sever Confounders Without Springing Colliders",
        why: "Toggle do(X) to erase Simpson bias, then watch conditioning on common effect Z invent fake negative correlation.",
        tab: "causal-lab",
        demoId: "bayesian-causal",
      },
      {
        title: "Why Curiosity Precedes Exploitation in Active Inference",
        why: "Drop epistemic weight to zero in the T-Maze and watch a myopic optimizer gamble blind at 50%.",
        tab: "activeinf-lab",
        demoId: "bayesian-activeinf",
      },
    ],
    sandboxLabels: {
      "mcmc-lab": { title: "HMC vs. MH Ridge Sampler", detail: "Contrasted Random-Walk Metropolis diffusion with Leapfrog gradient HMC ESS" },
      "causal-lab": { title: "Pearl do(X) Causal DAG Lab", detail: "Severed backdoors and tested Simpson reversals alongside Berkson collider traps" },
      "activeinf-lab": { title: "Active Inference T-Maze", detail: "Balanced Expected Free Energy epistemic cue value against pragmatic goals" },
      "bandits-lab": { title: "Thompson vs. UCB1 Bandit Arena", detail: "Compared Beta posterior sampling, UCB1 optimism, and greedy regret under drift" },
    },
  },
  topology: {
    whyItMatters:
      "Uncover indestructible invariants from coffee-mug genus χ = V − E + F and Gauss–Bonnet ∬K dA = 2πχ to geodesic spacetime holonomy, chiral knots & GF(2) Persistent Homology barcodes.",
    powers: ["Gauss–Bonnet Surface", "Geodesic Holonomy", "Jones V_K(t) Knots", "Persistent Homology"],
    featuredToy: {
      label: "Dent a Sphere Under Gauss–Bonnet",
      tab: "euler-lab",
      demoId: "topology-euler",
      teaser: "Punch negative saddle dents into a sphere and refine triangles 4× while ∬ K dA stays frozen at +4π.",
    },
    rabbitHoles: [
      {
        title: "Rotate Vectors +90° With Zero Local Twisting",
        why: "Walk three 90° straight spherical legs around an octant and watch parallel transport return rotated +90°!",
        tab: "holonomy-lab",
        demoId: "topology-holonomy",
      },
      {
        title: "Spot Trefoil Handedness & Persistent Homology Loops",
        why: "Invert Jones polynomials t ↔ t⁻¹ or grow Vietoris–Rips ε-balls to filter macro holes from noise.",
        tab: "knots-lab",
        demoId: "topology-knots",
      },
    ],
    sandboxLabels: {
      "euler-lab": { title: "Euler & Gauss–Bonnet Surface Rig", detail: "Tested subdivision V−E+F invariance and curvature conservation across genus 0, 1, 2 & Möbius" },
      "holonomy-lab": { title: "Geodesic Holonomy Lab", detail: "Contrasted spherical excess holonomy against Euclidean flatness and Poincaré hyperbolic defects" },
      "knots-lab": { title: "Knot Chirality & Jones V(t) Bench", detail: "Applied Reidemeister I twists and mirror flips to test invariant preservation & chirality" },
      "tda-lab": { title: "Vietoris–Rips Persistent Homology", detail: "Extracted GF(2) Betti numbers β₀, β₁ and Persistence Barcodes from noisy 2D point clouds" },
    },
  },
  qcomp: {
    whyItMatters:
      "Master quantum algorithms, nonlocal entanglement & fault-tolerant engineering: smash classical CHSH bounds, run Grover search in √N steps, fix Pauli Y errors via Shor-9 QEC & catch Eve wiretappers in BB84.",
    powers: ["Bell & CHSH Circuits", "Grover O(√N) Search", "Shor-9 Stabilizer QEC", "BB84 QKD Wiretaps"],
    featuredToy: {
      label: "Entangle Bell Pairs Past Classical CHSH = 2.0",
      tab: "circuit-lab",
      demoId: "qcomp-circuit",
      teaser: "Toggle CNOT coupling on a superposed qubit to jump entanglement entropy from 0 to 1.0 ebit and hit CHSH 2.828.",
    },
    rabbitHoles: [
      {
        title: "Watch Over-Rotated Grover Erase Its Own Speedup",
        why: "Peak at 96.1% target probability in k=3 steps on N=16—then step to k=6 and drop down to 2.0%!",
        tab: "grover-lab",
        demoId: "qcomp-grover",
      },
      {
        title: "Expose 3-Qubit Blindspots & Catch Eve at 25% QBER",
        why: "See Z errors slip silently past bit-flip codes, or watch BB84 wiretappers trigger the 11% Shor–Preskill alarm.",
        tab: "qec-lab",
        demoId: "qcomp-qec",
      },
    ],
    sandboxLabels: {
      "circuit-lab": { title: "Bell Circuits & CHSH Lab", detail: "Swept Ry(θ), CNOT & Phase gates while tracking S(ρ_A) entropy & CHSH Bell score" },
      "grover-lab": { title: "Grover Amplification Search", detail: "Ran oracle phase-flip + mean inversion to inspect optimal k* vs unitary over-rotation" },
      "qec-lab": { title: "Stabilizer Parity QEC Bench", detail: "Injected Pauli X/Z/Y noise across 3-qubit & Shor 9-qubit codes vs break-even curves" },
      "bb84-lab": { title: "BB84 Photon Key Exchange", detail: "Tested Eve intercept rates and optical noise against the 11% Shor–Preskill bound" },
    },
  },
  rlworld: {
    whyItMatters:
      "Master sequential intelligence from tabular MDPs to aligned AI: solve Bellman lava bridges, see Q-Learning & SARSA split over cliffs, out-search deceptive AlphaZero traps & cure RLHF reward hacking.",
    powers: ["Bellman Lava Bridges", "Q-Learning vs SARSA", "AlphaZero PUCT Trees", "Goodhart & KL RLHF"],
    featuredToy: {
      label: "Watch Icy Slip Reroute Bellman Optimal Policies",
      tab: "mdp-lab",
      demoId: "rlworld-mdp",
      teaser: "Flip actuator slip from 0.0 to 0.35 on the 5×5 lava bridge to watch Value Iteration swap from the cliff shortcut to the upper bridge.",
    },
    rabbitHoles: [
      {
        title: "See Q-Learning Walk the Cliff While SARSA Plays Safe",
        why: "Off-policy max backups chase the theoretical edge despite frequent ε-greedy falls; SARSA learns the safe inland rim!",
        tab: "cliff-lab",
        demoId: "rlworld-cliff",
      },
      {
        title: "Watch Proxy 98 Collapse Into True Score 12 Under Goodhart",
        why: "Compare unconstrained RLHF reward optimization against a KL β = 1.4 divergence brake.",
        tab: "align-lab",
        demoId: "rlworld-align",
      },
    ],
    sandboxLabels: {
      "mdp-lab": { title: "Bellman MDP Lava-Bridge Lab", detail: "Solved optimal value tables V*(s) while sweeping γ, actuator slip, and step living penalty" },
      "cliff-lab": { title: "Q-Learning vs. SARSA Cliff Arena", detail: "Ran 500-episode TD control trials comparing cliff falls, last-50 returns, and learned paths" },
      "mcts-lab": { title: "AlphaZero MCTS PUCT Workbench", detail: "Allocated search rollouts across greedy Trap A, winning Move B, and neutral C with c_puct" },
      "align-lab": { title: "Goodhart & RLHF KL Alignment Lab", detail: "Plotted proxy vs. true score inverted-U divergence across optimization pressure and KL β" },
    },
  },
  zkcrypto: {
    whyItMatters:
      "Master modern privacy and post-quantum math: verify Elliptic Curve ECDH mod 97, prove unconditional k−1 Shamir secrecy, challenge 3-Coloring ZKPs & contrast orthogonal vs skewed LWE lattices.",
    powers: ["ECDH Over F_97", "Shamir Zero-Leakage", "3-Coloring ZKP", "LWE Babai & ML-KEM"],
    featuredToy: {
      label: "Watch Competing Shamir Curves Leak ZERO Bits at k−1",
      tab: "shamir-lab",
      demoId: "zkcrypto-shamir",
      teaser: "Drop from 3 shares down to 2 in Shamir (k=3) and see three conflicting parabolas hit those shared points identically while keeping all 257 secrets possible.",
    },
    rabbitHoles: [
      {
        title: "Catch a Cheating 3-Coloring Prover via Random Edges",
        why: "Watch fresh color blinding keep 0 bits secret while repeated edge challenges crush cheater odds along (8/9)^R!",
        tab: "zkp-lab",
        demoId: "zkcrypto-zkp",
      },
      {
        title: "Watch Skewed Bases Break Babai & Zero Noise Break LWE",
        why: "Contrast orthogonal private trapdoors (H=0.882) against skewed public lattices (H=0.054) inside Post-Quantum ML-KEM.",
        tab: "lwe-lab",
        demoId: "zkcrypto-lwe",
      },
    ],
    sandboxLabels: {
      "ecc-lab": { title: "Elliptic Curve ECDH Explorer", detail: "Plotted 88 affine points over F_97, traced scalar hops, checked ECDH parity & cyclic −G wrap" },
      "shamir-lab": { title: "Shamir Threshold Secret Sharing", detail: "Compared exact k-share Lagrange interpolation vs zero-leakage competing polynomials at k−1" },
      "zkp-lab": { title: "Zero-Knowledge 3-Coloring Lab", detail: "Tested completeness, soundness amplification (8/9)^R & 0-bit witness leakage on a 6-node prism" },
      "lwe-lab": { title: "LWE Post-Quantum Lattice Lab", detail: "Contrasted Good vs Skewed Babai rounding and swept LWE noise across linear break vs q/4 wrap" },
    },
  },
  architecture: {
    whyItMatters:
      "See how architecture bends physics gracefully: trace Warren truss tension/compression, trigger Braess's Paradox in cities, cool homes passively across solstices & calm 25x skyscraper earthquakes.",
    powers: ["Warren Truss Statics", "Braess's Paradox", "Passive Solar Eaves", "Taipei 101 Seismic TMD"],
    featuredToy: {
      label: "Watch Closing One Highway Speed Every Commuter",
      tab: "braess-lab",
      demoId: "architecture-braess",
      teaser: "Flip the A→B shortcut closed and watch peak Wardrop traffic commutes drop immediately from 90.0 min down to 67.5 min!",
    },
    rabbitHoles: [
      {
        title: "Overload a Steel Truss Simply by Flattening Depth H",
        why: "Shrink truss height from 3.5 m to 1.5 m and watch chord stress surge straight to 240 kN past yield limits!",
        tab: "truss-lab",
        demoId: "architecture-truss",
      },
      {
        title: "Slash 25x Earthquake Sway with Taipei 101's Pendulum",
        why: "Hang a 5% modal Tuned Mass Damper to cut resonant 0.25 Hz sway 80.5%—or decouple at 0.10 Hz via Base Isolation!",
        tab: "seismic-lab",
        demoId: "architecture-seismic",
      },
    ],
    sandboxLabels: {
      "truss-lab": { title: "2D Warren Truss Statics Solver", detail: "Solved axial member forces across 11 steel bars under moving truck loads and depth scaling" },
      "braess-lab": { title: "Braess's Paradox Traffic Arena", detail: "Tested shortcut opening/closure, off-peak demand & Pigouvian toll equilibrium restoration" },
      "solar-lab": { title: "Passive Solar Overhang Bench", detail: "Simulated 73°/27° solstice shading, night-flush cooling & R-32 concrete thermal flywheels" },
      "seismic-lab": { title: "Seismic TMD & Base Isolation Lab", detail: "Swept earthquake frequency across bare towers, Taipei 101 TMD & soft base bearings" },
    },
  },
  pharma: {
    whyItMatters:
      "Connect molecules directly to medicine: keep blood drugs inside safe MEC–MTC windows, steer receptor potency vs ceilings, arm adaptive vaccine memory & stop antibiotic superbugs.",
    powers: ["72h PK Window", "Hill Antagonists", "Vaccine Memory ODE", "AMR Selection Window"],
    featuredToy: {
      label: "Watch a 2.0x Loading Dose Enter the Window at Hour 0",
      tab: "pk-lab",
      demoId: "pharma-pk",
      teaser: "Double only the first dose to hit 20 mg/L immediately—then slash CL to 0.40x to see why kidney impairment creeps past 38 mg/L!",
    },
    rabbitHoles: [
      {
        title: "Crush a Fast Pathogen Silently With Pre-Armed IgG Memory",
        why: "Flip Memory ON to slash peak viral load from 64.0 down to 5.0 with zero symptoms!",
        tab: "immunity-lab",
        demoId: "pharma-immunity",
      },
      {
        title: "Watch Sub-MPC Antibiotics Breed 98% Resistant Superbugs",
        why: "Dose inside the Mutant Selection Window (C=4.5) vs Dual Combo Synergy (MPC 8.0 -> 3.5)!",
        tab: "resistance-lab",
        demoId: "pharma-resistance",
      },
    ],
    sandboxLabels: {
      "pk-lab": { title: "72h PK & Dosing Simulator", detail: "Tested maintenance steady states, 2.0x loading boluses & renal clearance toxicity" },
      "receptor-lab": { title: "Receptor Hill PD Lab", detail: "Compared competitive EC50 right-shifts against irreversible non-competitive Emax caps" },
      "immunity-lab": { title: "Adaptive Immunity & Vaccine Lab", detail: "Simulated primary naive B-cell clonal delay vs secondary IgG memory clearance" },
      "resistance-lab": { title: "AMR Mutant Selection Window Lab", detail: "Tested Competitive Release superbugs at C=4.5, Day 3 early stop & Dual Combo cure" },
    },
  },
  design: {
    whyItMatters:
      "See visual craft as applied human biology and optics: expose why HSL blue-vs-yellow lies, tune 45–75 ch reading measures & +2% glyph overshoot, slash search time via Gestalt gaps & focus landscapes to infinity.",
    powers: ["OKLCH & WCAG Contrast", "Modular 8px Type", "Gestalt Pop-Out", "Camera Optics & DoF"],
    featuredToy: {
      label: "Expose HSL's Yellow-vs-Blue Luminance Trap via OKLCH",
      tab: "color-lab",
      demoId: "design-color",
      teaser: "Watch pure blue at HSL L=0.50 fail WCAG at 1.98:1 while OKLCH L=0.72 holds >7:1 AAA legibility smoothly across every hue!",
    },
    rabbitHoles: [
      {
        title: "Slash Scan Times Without Adding Borders Using Gestalt Proximity",
        why: "Compare 4.2x outer-to-inner whitespace + 2/12 accents against 67% over-highlighted noise badges!",
        tab: "gestalt-lab",
        demoId: "design-gestalt",
      },
      {
        title: "Switch Razor 4 cm 85mm f/1.4 Bokeh to Infinite Hyperfocal Landscape",
        why: "Focus a 24mm f/11 lens at 2.0m (>= Hyperfocal H=1.77m) to stretch crisp focus from 0.94 m to infinity!",
        tab: "optics-lab",
        demoId: "design-optics",
      },
    ],
    sandboxLabels: {
      "color-lab": { title: "OKLCH vs HSL & WCAG Contrast Checker", detail: "Swept 12 hues comparing jagged HSL Y swing against uniform OKLCH AAA legibility" },
      "type-lab": { title: "Modular Type Scale & 8px Grid Lab", detail: "Tested Major Third vs Minor Second hierarchy, 45–75 ch reading measures & +2% overshoot" },
      "gestalt-lab": { title: "Gestalt Proximity & Pop-Out Playground", detail: "Measured grouping clarity, Common Region containment & sparse accent scan latency" },
      "optics-lab": { title: "Camera Optics & Depth-of-Field Lab", detail: "Computed thin-lens CoC sharp focus limits, entrance pupil bokeh & hyperfocal infinity" },
    },
  },
  geometry: {
    whyItMatters:
      "Turn Euclidean axioms, right triangles, and static formulas into living intuition: watch circles unroll into waves, angles flip past 90°, eccentricity open closed orbits into escape hyperbolas, and 3D scaling obey Galileo's k² vs k³ rule.",
    powers: ["Unit Circle & Waves", "Law of Cosines", "Conic Eccentricity", "3D Square–Cube Law"],
    featuredToy: {
      label: "Unroll Circular Rotation Into Sine Waves & Hit tan(90°)=∞",
      tab: "unit-circle-lab",
      demoId: "geometry-unit-circle",
      teaser: "Watch height sin(θ) copy wheel coordinates onto waves, see Q3 signs flip at 225°, and pack 2x wave cycles into 360°!",
    },
    rabbitHoles: [
      {
        title: "Watch Law of Cosines Morph Past 90° From Right to Obtuse",
        why: "Flip ∠C from 90° (3–4–5, Δ=0) to 120° so cos(120°)=-0.5 pushes c² strictly above a² + b²!",
        tab: "triangle-lab",
        demoId: "geometry-triangle",
      },
      {
        title: "Double a 3D Solid to Watch 4x Skin Fall Behind 8x Volume",
        why: "Compare 1x vs 2x Cubes & 3x Spheres while rotating live 3D wireframes onto flat 2D screens!",
        tab: "spatial-lab",
        demoId: "geometry-spatial",
      },
    ],
    sandboxLabels: {
      "unit-circle-lab": { title: "Unit Circle & Unrolled Waves Lab", detail: "Swept θ across ASTC quadrants, tan(90°) infinity & r sin(ωθ) waves" },
      "triangle-lab": { title: "Triangles & Law of Cosines Lab", detail: "Inspected acute, right (Δ=0) & obtuse triangle area and edge rigidity" },
      "conics-lab": { title: "Polar Conic Sections & Orbits Lab", detail: "Swept eccentricity e from circle (0) across parabolic escape (1.0) to hyperbolas" },
      "spatial-lab": { title: "3D Square–Cube & Projection Lab", detail: "Measured k² surface vs k³ volume scaling while rotating 3D solids" },
    },
  },
  coding: {
    whyItMatters:
      "Turn invisible runtime behavior crystal-clear before debugging blindly: watch mutable lists alias across heap arrows, step LIFO stack frames down & up, catch missing-base-case overflows, protect code with short-circuits & trade O(n) scans for O(1) hash maps.",
    powers: ["Execution Traces", "LIFO Call Stacks", "Short-Circuit Guards", "Arrays vs HashMaps"],
    featuredToy: {
      label: "Catch the `b = a` Reference Alias Mutation Bug Live",
      tab: "exec-lab",
      demoId: "coding-exec",
      teaser: "Watch `a[0] = 50` secretly mutate `b[0]` via shared @ref1 until `c = a.copy()` forks independent heap storage!",
    },
    rabbitHoles: [
      {
        title: "Slash Fibonacci Recursion Calls From 25 Down to 11 With Memoization",
        why: "Toggle Memoize ON in Call Stack & watch duplicate subtrees turn into instant O(1) cache hits—then break the base case to see Stack Overflow!",
        tab: "stack-lab",
        demoId: "coding-stack",
      },
      {
        title: "Get 32x Lookup Speedups by Swapping Array Scans for Hash Maps",
        why: "Compare 1-op contiguous Array indexing & HashMap buckets against 32-op Array front-insertion shifts!",
        tab: "collections-lab",
        demoId: "coding-collections",
      },
    ],
    sandboxLabels: {
      "exec-lab": { title: "Execution Trace & Heap Reference Lab", detail: "Stepped line-by-line state evolution and exposed b = a list aliasing vs .copy()" },
      "stack-lab": { title: "LIFO Call Stack & Memoization Lab", detail: "Traced factorial unwinding, Stack Overflow crashes & fib(6) memo cache hits" },
      "logic-lab": { title: "Boolean Short-Circuit & De Morgan Lab", detail: "Verified A && B null safety, || fast caches & exclusive elif chains" },
      "collections-lab": { title: "Arrays, Linked Lists & HashMaps Lab", detail: "Benchmarked contiguous O(1) indexing, front shifts & O(1) hash lookups" },
    },
  },
  geoscience: {
    whyItMatters:
      "Read Planet Earth as one coupled engine from deep iron core to hurricane eyewalls: contrast sinking trenches vs Himalayan uplift, probe the 104° liquid core shadow, bend winds via Coriolis spin & rain shadows, and balance CO₂, albedo & AMOC sinking.",
    powers: ["Plate Boundaries", "104° Core Shadow", "Coriolis & Rain Shadow", "Carbon & AMOC"],
    featuredToy: {
      label: "Contrast Ocean Trench Subduction Against Himalayan Mountain Uplift",
      tab: "plate-lab",
      demoId: "geoscience-plates",
      teaser: "Flip boundary mode from Subduction (-11 km trench & 600+ km deep quakes) straight to Continental Collision (+8.8 km Himalayan rise)!",
    },
    rabbitHoles: [
      {
        title: "See Shear S-Waves Vanish Completely Beyond 104° Over Liquid Iron",
        why: "Move a seismic station from 40° past 104° to watch S-waves cut out cleanly while Mw 9.0 hits 1,000,000x Mw 5.0 energy!",
        tab: "seismic-lab",
        demoId: "geoscience-seismic",
      },
      {
        title: "Test Why Boiling 30°C Equatorial Oceans Never Spawn Hurricanes",
        why: "Set latitude to 0° (Coriolis f=0 kills cyclone spin), then cross 4 km peaks watching wet -6.5 °C/km bake warm dry leeward valleys!",
        tab: "atmosphere-lab",
        demoId: "geoscience-atmosphere",
      },
    ],
    sandboxLabels: {
      "plate-lab": { title: "Plate Tectonics & Subduction Simulator", detail: "Contrasted Mariana trench subduction vs Himalayan collision relief & deep quakes" },
      "seismic-lab": { title: "Seismic P/S Waves & 104° Shadow Lab", detail: "Triangulated S−P lags and proved molten outer core shear wave blockage" },
      "atmosphere-lab": { title: "Coriolis Spin & Rain Shadow Lab", detail: "Tested 2Ω sin φ sign flips, equatorial doldrums & Foehn valley warming" },
      "climate-lab": { title: "Carbon, Ice-Albedo & AMOC Conveyor Lab", detail: "Coupled 5.35 ln(CO2/280), polar ice reflectivity & North Atlantic melt caps" },
    },
  },
};

export const UNIT_CURIOSITY_HOOKS: Record<string, { spark: string; why: string }> = {
  // Organic Chemistry
  "u1-structure": {
    spark: "Why vinegar (acetic acid) beats rubbing alcohol by 10 trillion times in acidity.",
    why: "Resonance spreads negative charge across two oxygens like shock absorbers.",
  },
  "u2-stereo": {
    spark: "Why spearmint and caraway have the exact same atoms—just mirror-flipped.",
    why: "Your nose receptors are chiral gloves that tell left-handed carvone from right.",
  },
  "u3-subst-elim": {
    spark: "One tweak of heat or solvent flips a molecule from clean swap to double-bond elimination.",
    why: "Understanding backside trajectories beats memorizing dozens of reaction tables.",
  },
  "u4-alkenes": {
    spark: "Why flat double bonds behave like generous electron springs ready to snap open.",
    why: "Markovnikov selectivity falls naturally out of where positive charge feels safest.",
  },
  "u5-carbonyls": {
    spark: "How C=O bonds build everything from aspirin and plastics to brain neurotransmitters.",
    why: "Nature runs almost all complex carbon-skeleton construction through enolates.",
  },
  "u6-aromatic-spec": {
    spark: "How chemists weigh and fingerprint invisible molecules using light and magnetic spin.",
    why: "Every peak on an IR or NMR chart is a direct structural clue you can decode.",
  },

  // Quantum Mechanics
  "q1-wavefunctions": {
    spark: "Why electrons in atoms can only stand on certain rungs—just like guitar harmonics.",
    why: "Boundary walls force smooth waves to fit whole numbers of half-wavelengths.",
  },
  "q2-schrodinger": {
    spark: "How the flash chip in your phone uses particles teleporting through solid barriers.",
    why: "Quantum waves decay exponentially inside walls instead of hitting zero immediately.",
  },
  "q3-operators": {
    spark: "Why sharpening a particle's position automatically blurs its speed—even with perfect tools.",
    why: "Narrow pulses literally require many frequencies added together.",
  },
  "q4-spin-bloch": {
    spark: "Why a single qubit holds a 3D compass needle instead of a flat 0-or-1 coin flip.",
    why: "Phase angles around the equator unlock interference that bits can never express.",
  },
  "q5-circuits": {
    spark: "How Hadamard gates make wrong answers cancel each other out while right answers double.",
    why: "Quantum algorithms sculpt probability amplitudes rather than brute-forcing guesses.",
  },
  "q6-entanglement": {
    spark: "How two entangled qubits share more certainty together than either one has alone.",
    why: "Measuring half of a maximally entangled Bell pair looks pure randomness locally.",
  },

  // Cybersecurity
  "c1-cia-threat": {
    spark: "Think like a lockpicker for 5 minutes to spot the unlocked side door in any system.",
    why: "Security breaks at handoffs between components, not inside fancy algorithms.",
  },
  "c2-network-tls": {
    spark: "How two strangers on coffee-shop Wi-Fi agree on a secret key in one round trip.",
    why: "Ephemeral ECDHE ensures leaked server keys later can't unlock today's traffic.",
  },
  "c3-crypto": {
    spark: "Why a tiny bug in a login cookie (`alg: none`) lets anyone claim to be Admin.",
    why: "Signing payloads without pinning the allowed algorithm lets attackers pick 'no signature'.",
  },
  "c4-owasp": {
    spark: "Why gluing user input into a database string is still the #1 million-dollar mistake.",
    why: "Parameterized queries keep data strictly separated from SQL instructions.",
  },
  "c5-iam-cloud": {
    spark: "Why a single leaked API token in Git history can expose an entire cloud account in seconds.",
    why: "Least-privilege roles and short-lived credentials shrink blast radius dramatically.",
  },
  "c6-soc-attack": {
    spark: "How security analysts spot a quiet intruder inside thousands of normal server logs.",
    why: "Connecting base64 payloads, odd child processes, and beacons reveals the story.",
  },

  // ML & Deep Learning Foundations
  "ml-u1": {
    spark: "Why plain gradient descent bounces back and forth in narrow canyon valleys like a pinball.",
    why: "Momentum and AdamW smooth cross-canyon jitter while accelerating downhill.",
  },
  "ml-u2": {
    spark: "Why stacking 14 sigmoid layers starves early layers of signal until training freezes.",
    why: "Each sigmoid derivative shrinks the gradient below 0.25 until ReLU/ResNets rescue it.",
  },
  "ml-u3": {
    spark: "Why chasing 99.9% training accuracy often produces the worst real-world predictions.",
    why: "Memorizing random noise fails on fresh data; Ridge pulls wild weights back to sanity.",
  },
  "ml-u4": {
    spark: "Why crooked boosted trees crush deep neural nets on everyday spreadsheet tables.",
    why: "Each new small tree specifically patches the mistakes left behind by earlier trees.",
  },
  "ml-u5": {
    spark: "The two-line highway trick (ResNets + LayerNorm) that unlocked 100+ layer networks.",
    why: "Skip connections give gradients an express lane straight back to the input.",
  },
  "ml-u6": {
    spark: "How models organize 'king, queen, Paris, France' into geometric compass directions.",
    why: "Contrastive training pulls matching meanings together and pushes unrelated ones apart.",
  },

  // Transformers & LLMs
  "llm-u1": {
    spark: "Why an LLM can struggle to count the 'r's in strawberry—it never sees single letters.",
    why: "Subword tokenizers chop text into frequent chunks before the model ever reads it.",
  },
  "llm-u2": {
    spark: "How turning words into 4,096-number arrows turns grammar and analogies into geometry.",
    why: "Similar contexts pull vectors into shared neighborhoods via cosine angle.",
  },
  "llm-u3": {
    spark: "How a word like 'bank' checks nearby 'river' vs 'deposit' in a single parallel step.",
    why: "Queries ask what context is needed; Keys advertise what each token offers.",
  },
  "llm-u4": {
    spark: "Why your chat window slows down on giant threads—it's carrying every past Key & Value.",
    why: "The KV cache trades GPU VRAM to avoid recomputing earlier tokens every word.",
  },
  "llm-u5": {
    spark: "What temperature and Top-P actually do to turn cautious math into creative prose.",
    why: "Low temperature spikes the safest token; Top-P trims out absurd long-tail guesses.",
  },
  "llm-u6": {
    spark: "How compressing 16-bit weights down to 4 bits squeezes a 70B brain onto a home GPU.",
    why: "Careful quantization preserves most signal while slashing memory bandwidth by 4x.",
  },

  // Agentic AI, RAG & Evals
  "ag-u1": {
    spark: "How JSON schemas turn free-form poetry into dependable buttons and API calls.",
    why: "Strict output contracts catch malformed responses before downstream code sees them.",
  },
  "ag-u2": {
    spark: "Why pure vector search misses exact SKU codes—and how old-school keyword search saves it.",
    why: "Reciprocal Rank Fusion rewards chunks that rank well across both search styles.",
  },
  "ag-u3": {
    spark: "Why stuffing 50 pages into an LLM prompt makes it forget facts buried in the middle.",
    why: "Clean, high-signal context beats giant noisy dumps for both speed and accuracy.",
  },
  "ag-u4": {
    spark: "How a polite retry loop without a circuit breaker can burn thousands of tokens in a minute.",
    why: "Step budgets, deduplication, and explicit stop conditions keep agents bounded.",
  },
  "ag-u5": {
    spark: "Why an LLM grader often prefers longer answers even when they say nothing new.",
    why: "Pairwise rubrics and randomized ordering expose verbosity bias before shipping.",
  },
  "ag-u6": {
    spark: "How invisible text inside a webpage can hijack a browsing agent's next tool call.",
    why: "Untrusted fetched content must never be given the same authority as system rules.",
  },

  // General & Physical Chemistry
  "gc-u1": {
    spark: "Why atoms grow smaller as you march left-to-right across the Periodic Table—even though they get heavier.",
    why: "Extra protons tighten nuclear pull on the same electron shell.",
  },
  "gc-u2": {
    spark: "Why H₂O is a sticky magnet while heavier CO₂ floats away as a nonpolar gas at −78°C.",
    why: "Two invisible lone pairs bend water to 104.5° so its bond dipoles add instead of canceling.",
  },
  "gc-u3": {
    spark: "How just knowing mass lets chemists count exact trillions-of-trillions of molecules before mixing a single drop.",
    why: "Limiting reactants stop a reaction the instant the scarcest ingredient runs out.",
  },
  "gc-u4": {
    spark: "Why dry ice turns straight from solid to fog—and how supercritical CO₂ strips caffeine cleanly from coffee beans.",
    why: "Phase depends on pressure and temperature together, not temperature alone.",
  },
  "gc-u5": {
    spark: "How pushing pressure to 200 atm forces reluctant nitrogen gas to synthesize fertilizer ammonia.",
    why: "Le Chatelier shifts gas equilibria toward whichever side occupies less crowding.",
  },
  "gc-u6": {
    spark: "Why equal weak acid and conjugate base lock pH into a nearly flat plateau when strong base drips in.",
    why: "At half-equivalence [HA] = [A⁻], buffering peaks cleanly right at pH = pKa.",
  },

  // Biochemistry & Molecular Medicine
  "bc-u1": {
    spark: "How a ribbon of just 20 amino-acid letters folds itself automatically into a microscopic enzyme machine.",
    why: "Water pushes greasy side chains inward while surface charges hug water and bind targets.",
  },
  "bc-u2": {
    spark: "How ibuprofen slows an enzyme without ruining its ceiling Vmax—while allosteric drugs cap Vmax permanently.",
    why: "Kinetic curves immediately reveal whether a drug competes at the active pocket or jams a side switch.",
  },
  "bc-u3": {
    spark: "How flipping a single A to T in human DNA turns supple blood cells into rigid sickles.",
    why: "Swapping one polar glutamate for hydrophobic valine triggers hemoglobin fibers to clump.",
  },
  "bc-u4": {
    spark: "How cells pay for uphill molecule-building reactions without using steam-engine heat.",
    why: "ATP transfers energized phosphate groups directly onto substrates to make impossible steps downhill.",
  },
  "bc-u5": {
    spark: "Why hormones can whisper to the outside of a cell and spark millions of responses inside.",
    why: "7-transmembrane GPCRs amplify single docked ligands through cyclic-AMP cascades.",
  },
  "bc-u6": {
    spark: "Why caffeine breezes into your brain in minutes while pure dopamine pills stop dead at the blood–brain wall.",
    why: "Compact low-TPSA drugs cross lipids passively; polar molecules need an active ferry like L-DOPA.",
  },

  // Kitchen & Flavor Chemistry
  "cu-u1": {
    spark: "Why a heavy dry cast-iron pan builds deep brown crust before steaming the steak gray.",
    why: "Surface moisture pins temperature at 100°C until evaporated—stealing precious searing time.",
  },
  "cu-u2": {
    spark: "Why adding a pinch of baking soda makes onions brown twice as fast—and why pretzels turn mahogany.",
    why: "Alkaline pH strips extra protons off amino acids so they attack sugars eagerly above 140°C.",
  },
  "cu-u3": {
    spark: "How two liquids—water and oil—turn into thick scoopable mayonnaise without cooking a single starch.",
    why: "Tadpole-shaped lecithin wraps millions of microscopic oil droplets so tightly they can barely slide past.",
  },
  "cu-u4": {
    spark: "Why steak turns rubbery past 65°C, yet tough beef chuck turns spoon-tender at 85°C.",
    why: "Fast heat squeezes delicate muscle fibers, whereas slow moist heat unwinds tough collagen into silky gelatin.",
  },
  "cu-u5": {
    spark: "Why ice water spreads chili fire around your mouth while a sip of whole milk brings instant relief.",
    why: "Greasy capsaicin ignores water completely and dissolves readily into milk fats and casein.",
  },
  "cu-u6": {
    spark: "Why salting meat the night before keeps juices locked inside—and why 2% salt preserves crunchy pickles.",
    why: "Osmotic brine uncoils surface myosin to hold water while lactic bacteria drop pH safely below spoilage limits.",
  },
  // Game Design & UE5 Gameplay
  "gd1-feel": {
    spark: "Why games secretly let you jump *after* walking off a cliff—and why players call it 'tight controls' instead of cheating.",
    why: "Coyote Time + Jump Buffering align physics boundaries with human visual perception.",
  },
  "gd2-juice": {
    spark: "How pausing characters for just 60 milliseconds on hit makes plastic swings feel like thunderous greatswords.",
    why: "Hitstop, squared trauma shake, and squash-stretch sell impact energy instantly.",
  },
  "gd3-loops": {
    spark: "How great games hide 5-second combat thrills inside 10-minute quests inside 50-hour progression arcs.",
    why: "Sawtooth intensity peaks & calm recovery valleys sustain Flow without fatigue.",
  },
  "gd4-combat-gas": {
    spark: "Why stacking four '+40%' damage perks multiplicatively accidentally lets players melt bosses in 0.8 seconds.",
    why: "Additive GAS buckets and asymptotic armor keep combat balanced across builds.",
  },
  "gd5-economy": {
    spark: "Why a 'fair' 5% boss drop still leaves 1 in 200 players empty-handed past 100 clears without Pity.",
    why: "Soft & Hard Pity caps cruel tail variance while keeping early lucky drops exciting.",
  },
  "gd6-narrative": {
    spark: "How Dead Space hid the entire health bar on Isaac's spine—and why UE5 GameplayTags beat boolean soup.",
    why: "Diegetic cues and tag hierarchies simplify both immersion and multiplayer combat logic.",
  },
  // Game Engineering & UE5 Systems
  "ge1-math": {
    spark: "How a single cosine multiplication tells a stealth guard instantly if you stepped inside its 70-degree sight cone.",
    why: "Dot products, cross normals, and SLERP quaternions power every 3D camera, cone & rig.",
  },
  "ge2-loop-physics": {
    spark: "Why unlocking framerate to 240Hz without a fixed physics accumulator makes bullets tunnel straight through walls.",
    why: "Accumulator sub-steps + swept raycasts yield identical physics on every monitor.",
  },
  "ge3-ai": {
    spark: "Why BFS blindly wades through 4x-slow mud swamps while A* bends gracefully around them in half the node checks.",
    why: "Admissible heuristics plus EQS spatial scoring give AI fast, believable movement.",
  },
  "ge4-procgen": {
    spark: "How a single 4-digit seed expands into millions of reproducible caves, dungeons, and mountain biomes.",
    why: "Deterministic Cellular Automata, BSP trees & FBM noise anchor UE5 PCG worlds cleanly.",
  },
  "ge5-ue5-arch": {
    spark: "Why spawning 60 bullets/second freezes frames—and how pre-allocated Object Pools keep 120fps glass-smooth.",
    why: "Separating C++ hot paths, pooling, and Event Dispatchers keeps Tick budgets clean.",
  },
  "ge6-netcode": {
    spark: "How online shooters feel instantaneous at 160ms ping while catching shots you landed cleanly on your screen.",
    why: "Client Prediction, Server Reconciliation, and Lag-Comp Hitbox Rewind beat network latency.",
  },
  // Foundations: Linear Algebra
  "la1-vectors": {
    spark: "Reading coordinates `(3, 2)` as a recipe stretching `î` and `ĵ` across space.",
    why: "Basis combinations explain spans, rank, and independence in one mental image.",
  },
  "la2-warps": {
    spark: "Reading the columns of a 2x2 matrix literally tells you where space bends without rote arithmetic.",
    why: "Rotations, shears, and quantum Hadamard gates are instantly visual.",
  },
  "la3-det": {
    spark: "Determinant zero means 2D area squashed completely onto a flat 1D line permanently.",
    why: "Signed area explains negative mirror flips and non-invertible matrices cleanly.",
  },
  "la4-dot": {
    spark: "One scalar formula drives 3D lighting, UE5 guard sight cones, and RAG vector similarity.",
    why: "Cosine alignment compares direction without length distortion.",
  },
  "la5-eigen": {
    spark: "Spin or shear every grid arrow—only rare eigenvectors refuse to leave their own span line.",
    why: "Invariant axes turn huge matrix powers and stability analysis into simple scalars.",
  },
  "la6-svd": {
    spark: "Rotate → stretch → rotate again compresses gigabytes of messy data & powers LoRA adapters.",
    why: "PCA/SVD aligns perpendicular axes straight along maximum signal variance.",
  },
  // Foundations: ProbStats
  "ps1-spaces": {
    spark: "Just 23 people share >50% birthday collision odds while fair coins forget 6-streak runs immediately.",
    why: "Counting N(N-1)/2 pairs beats human gut instincts about randomness.",
  },
  "ps2-bayes": {
    spark: "Why a 95%-accurate test on a 1% condition rings false alarms 84% of the time.",
    why: "Picturing 1,000 icons prevents base-rate neglect in security and medicine.",
  },
  "ps3-ev": {
    spark: "Averaging $20 wins and 5% jackpots hides brutal Geometric wait tails.",
    why: "Pair Expected Value with tail checks before trusting headline probabilities.",
  },
  "ps4-variance": {
    spark: "Why 120ms average latency hides 1-second outages affecting 10% of users.",
    why: "Spot skewed tails and bimodal averages before shipping blind summaries.",
  },
  "ps5-clt": {
    spark: "Average 30 weird skewed draws and a smooth Normal bell curve appears automatically.",
    why: "Standard Error `σ/√N` governs polls, A/B tests, and confidence precision.",
  },
  "ps6-montecarlo": {
    spark: "Estimate π cleanly just by counting random darts landing inside a quarter circle.",
    why: "Law of Large Numbers turns intractable stochastic math into repeatable experiments.",
  },
  // Foundations: Networking
  "nw1-layers": {
    spark: "At every router hop Ethernet MAC wraps swap while IP aims straight end-to-end.",
    why: "Encapsulation lets apps ignore fiber, Wi-Fi, and local hardware changes.",
  },
  "nw2-cidr": {
    spark: "How `/26` slices one network into 4 blocks of 62 usable machines while NAT shares RFC1918 space.",
    why: "Binary bit boundaries remove all mystery from IPv4 netmasks.",
  },
  "nw3-routing": {
    spark: "Routers ignore row order and strictly pick the Longest-Prefix Match every time.",
    why: "Specific `/24` overrides carve cleanly inside broad `/16` and `0.0.0.0/0` trunks.",
  },
  "nw4-tcp": {
    spark: "Why dropping a single packet cuts TCP speed in half immediately while climbing linearly afterward.",
    why: "AIMD sawtooth fairness and RTT tax explain TCP vs UDP choices in apps & games.",
  },
  "nw5-dns": {
    spark: "Why lowering DNS TTL before migrating IPs saves you from half-day outages.",
    why: "Root -> TLD -> Authoritative delegation scales billions of names via caching.",
  },
  "nw6-http": {
    spark: "How HTTP/2 streams and HTTP/3 QUIC stop slow JSON calls from blocking urgent stylesheets.",
    why: "Multiplexing and TLS 1.3 cut round-trip tax cleanly across mobile and AI apps.",
  },
  // Classical Physics & Thermodynamics
  "phys1-kinematics": {
    spark: "Drop a bullet vs fire it sideways horizontally—both hit level dirt at the exact same instant.",
    why: "Horizontal inertia and downward gravity pull live on perpendicular axes without interfering.",
  },
  "phys2-newton": {
    spark: "Why a tiny bike and a 20-ton truck hit each other with strictly equal Newton force.",
    why: "Unequal acceleration (a = F/m) comes from dividing equal interaction force by unequal mass.",
  },
  "phys3-energy": {
    spark: "Double your highway speed and braking distance jumps 4×, not 2×.",
    why: "Kinetic energy ½mv² grows with speed squared while momentum mv scales linearly.",
  },
  "phys4-waves": {
    spark: "How noise-canceling headphones turn loud cabin drone into quietness using flipped sound waves.",
    why: "Linear superposition adds +A and −A cleanly to zero—and confined harmonics seed quantum orbits.",
  },
  "phys5-thermo": {
    spark: "Why room-temperature steel feels freezing next to room-temperature wood.",
    why: "Conductivity k controls heat flow speed dq/dt while Carnot Kelvin ratios cap engine work.",
  },
  "phys6-em": {
    spark: "Stepping power-line voltage up 100× cuts wire heating waste I²R by 10,000×.",
    why: "Faraday rotating generators feed high-elevation voltage hills cleanly across long grids.",
  },
  // Visual Algebra, Ratios & Logarithms
  "alg1-ratios": {
    spark: "Why gaining +25% on a stock and losing −25% never puts you back at break-even.",
    why: "Percentages multiply rather than subtract (`1.25 × 0.75 = 0.9375`), making factor reversal essential.",
  },
  "alg2-lines": {
    spark: "Flipping a fraction upside-down and negating it spins any line strictly 90° perpendicular.",
    why: "Reciprocal negative slopes `m₁ · m₂ = −1` underpin normals in graphics and linear boundaries.",
  },
  "alg3-systems": {
    spark: "Two parallel slopes create a system that has ZERO intersections anywhere—unless they overlap identically.",
    why: "Parallel deadlocks correspond directly to singular zero-determinant (`det = 0`) matrices.",
  },
  "alg4-exponents": {
    spark: "Why `x⁰` equals `1` cleanly instead of `0`, and negative exponents divide instead of turning negative.",
    why: "Reducing an exponent by 1 always divides by base `b`, making fractions and roots natural.",
  },
  "alg5-logs": {
    spark: "Every single 1-step bump on the acid `pH` scale actually multiplies proton crowding by 10×.",
    why: "Logarithms report exponents linearly so massive `10⁶×` dynamic ranges fit one slider.",
  },
  "alg6-quadratics": {
    spark: "Moving `(h, k)` inside `a(x − h)² + k` lets you park a curve's turning peak anywhere instantly.",
    why: "Vertex form reveals projectile apexes and real vs imaginary root thresholds visually.",
  },
  // Visual Calculus & Change
  "calc1-limits": {
    spark: "Even a sharp bend looks cleanly straight the closer you zoom into one single point.",
    why: "Shrinking secant span `Δx -> 0` defines instantaneous velocity and smooth derivative tangents.",
  },
  "calc2-derivatives": {
    spark: "Every turning peak or bottom valley marks a flat spot where tangent slope `f'(x)` crosses zero.",
    why: "Setting `f'(x) = 0` locates max projectile heights and minimal optimization loss!",
  },
  "calc3-chain": {
    spark: "Pedaling gears multiply speeds across linkages just like Chain Rule derivatives.",
    why: "Multiplying local step ratios backpropagates errors cleanly through deep neural layers.",
  },
  "calc4-integrals": {
    spark: "Packing skinny rectangles under a speed curve recovers the exact distance traveled.",
    why: "Riemann sums convert continuous area and mechanical work into convergent sums.",
  },
  "calc5-ftc": {
    spark: "Differentiating an accumulating area function simply hands back the curve's current height!",
    why: "Derivatives and integrals act as symmetric inverse operations across physics & probability.",
  },
  "calc6-multivar": {
    spark: "Standing on any hillside, the Gradient vector `∇f` always points straight UPHILL perpendicular to level trails.",
    why: "Reversing gradient direction (`−η∇f`) drives Gradient Descent across AI training.",
  },
  // Systems, Memory & C++ Architecture
  "sys1-stack-heap": {
    spark: "Stack frames auto-vanish the microsecond a function returns—while unfreed Heap pointers linger as leaks.",
    why: "Connecting Stack vs Heap lifetimes prevents memory leaks and dangling Use-After-Free traps.",
  },
  "sys2-pointers": {
    spark: "Why `unique_ptr` gives C++ automatic leak-proof Heap cleanup with zero Garbage Collector stalls.",
    why: "RAII ties ownership deterministically to variable scopes instead of background collector sweeps.",
  },
  "sys3-cache": {
    spark: "Stepping through adjacent array bytes runs dramatically faster than chasing identical item counts along linked lists.",
    why: "64-byte L1 cache lines reward spatial locality over pointer-chasing RAM hops.",
  },
  "sys4-aos-soa": {
    spark: "Storing `[xxxx...], [yyyy...]` instead of `[xyz, xyz...]` lets SIMD and caches blaze through particle loops.",
    why: "Struct-of-Arrays layouts cut wasted cache bandwidth across game engines and GPU kernels.",
  },
  "sys5-gc-pacing": {
    spark: "A 60fps game gets just `16.6ms` total per frame—one Garbage Collector pause blows the budget.",
    why: "Frame budgets explain object pooling and deterministic C++ patterns in Unreal Engine.",
  },
  "sys6-concurrency": {
    spark: "Why two CPU cores incrementing the same plain counter simultaneously silently drop updates.",
    why: "Atomics and mutexes order interleaved writes cleanly against subtle multi-thread data races.",
  },
  // Cell Biology & Genetics
  "bio1-organelles": {
    spark: "Cells pack digestive acid inside Lysosomes right beside fragile DNA without dissolving themselves.",
    why: "Membrane compartments let incompatible metabolic chemistry run safely side by side.",
  },
  "bio2-membranes": {
    spark: "Why pure distilled water in an IV ruptures blood cells while `0.9%` saline protects them.",
    why: "Water moves osmotically across bilayers toward higher solute concentration (`Hypo -> Hyper`).",
  },
  "bio3-atp": {
    spark: "Breathing Oxygen spins a literal molecular proton turbine yielding `~32 ATP` vs `2 ATP` in sprints.",
    why: "O₂ pulls electrons down mitochondria chains, powering H⁺ gradients that spin ATP Synthase.",
  },
  "bio4-dna": {
    spark: "Knowing just `30% A` inside double-stranded DNA lets you deduce exact `%T`, `%G`, and `%C` instantly.",
    why: "Mirrored `A=T` / `G≡C` strands let cells build semi-conservative copies and proofread damage.",
  },
  "bio5-expression": {
    spark: "Why skin cells stay silent on Insulin despite holding the exact same DNA sequence as your pancreas.",
    why: "Selective chromatin access and mRNA photocopies express tailored proteins per tissue.",
  },
  "bio6-genetics": {
    spark: "Why having three dominant-trait kids never guarantees the fourth hits the `25%` recessive odds.",
    why: "Each conception draws an independent Mendelian Punnett coin flip with zero family memory.",
  },
  // Algorithms & Data Structures
  "algo1-bigo": { spark: "Buying a 2× faster CPU only lets `O(2ⁿ)` solve ONE more item (`n -> n+1`), while better algorithms unlock 10,000×!", why: "Asymptotic exponent order dominates constant factors completely at real scale." },
  "algo2-hashing": { spark: "Trading tiny `O(N)` RAM for a Hash Set collapses billion-pair birthday searches straight down to instant single passes.", why: "Hash dispatch computes exact bucket locations in `O(1)` average steps." },
  "algo3-twoptr": { spark: "Guessing any number in 1,000,000,000 sorted entries takes at most 30 yes/no halves.", why: "Monotonic halving shrinks search space by 2× every check." },
  "algo4-sorting": { spark: "No pairwise comparison sort can ever outrun `O(N log N)` decision-tree limits cleanly.", why: "Merge/Quick sorts organize `N` items in balanced `log2 N` tree depths." },
  "algo5-graphs": { spark: "CogWorks' own 26-subject prerequisite map is literally a Directed Acyclic Graph (DAG) preventing circular loops!", why: "Queues (`BFS`) guarantee fewest hops while Stacks (`DFS`) explore DAG dependencies cleanly." },
  "algo6-dp": { spark: "Caching repeated `fib(k)` calls drops 2.6 million recursive steps down to 59 steps immediately!", why: "Dynamic Programming = Recursion + Memo Cache over overlapping subproblems." },
  // Economics & Game Theory
  "econ1-scarcity": { spark: "Even a free concert ticket still costs the highest-value opportunity you gave up sitting there cleanly.", why: "Rational choices weigh forward marginal tradeoffs—never past sunk cash." },
  "econ2-markets": { spark: "Locking apartment or hurricane prices below equilibrium guarantees queues and bare shelves cleanly.", why: "Prices coordinate distributed scarcity faster than central guessing." },
  "econ3-incentives": { spark: "Paying bounties per dead cobra spawned indoor cobra-breeding farms (`Goodhart's Law`)!", why: "When proxy metrics become cash targets, systems game the metric cleanly." },
  "econ4-gametheory": { spark: "Wait—why do cutthroat defectors crush nice guys in 1 round yet lose badly across 20 repeated games?", why: "Iteration introduces Tit-for-Tat reciprocity (`Shadow of the Future`)." },
  "econ5-compounding": { spark: "Divide `72` by your REAL inflation-adjusted interest rate to spot wealth doubling years cleanly in your head!", why: "Inflation silently eats nominal bank returns whenever `i > r`." },
  "econ6-macro": { spark: "Doubling printed currency overnight changes price tags without adding a single extra house or loaf of bread.", why: "Productivity per hour worked drives true long-run living standards cleanly." },
  // Writing, Rhetoric & Argument Lab
  "rhet1-thesis": { spark: "If nobody reasonable could disagree with your opening claim, it isn't a thesis yet—it's just a summary.", why: "Strong Toulmin claims pair contestable assertions with evidence and warrants." },
  "rhet2-steelman": { spark: "Addressing your skeptic's SMARTEST worry first disarms resistance 3× faster than mocking weak strawmen.", why: "Steelman concessions earn reader Ethos trust immediately." },
  "rhet3-evidence": { spark: "Replacing 'sustainability benefits' with '138°F blacktop beside Bus Lane 4' hooks memory immediately.", why: "Concrete sensory nouns and grounded numbers prove real observation." },
  "rhet4-clarity": { spark: "Smothered verbs hiding inside `-tion` nouns (`conduct an examination of`) inflate sentences twice over.", why: "Active agents + strong verbs let half as many words hit twice as hard." },
  "rhet5-rhythm": { spark: "Mixing crisp 4-word hits alongside flowing 24-word clauses separates vibrant prose from robotic AI cadence.", why: "Sentence Burstiness + End-Focus positioning give writing audible music." },
  "rhet6-revision": { spark: "Letting your strict editor critique paragraph 1 mid-draft guarantees blank-page paralysis cleanly!", why: "Draft fast imperfectly first; reverse-outline and trim cold second." },
  // Cognitive Psych, Memory & Decision Science
  "psy1-workingmem": { spark: "Remembering 12 random digits feels miserable until grouped into 3 historic years: `1776 · 1492 · 1969`!", why: "Human Working Memory caps near `~4±1` chunks unless Long-Term schemas compress details." },
  "psy2-retrieval": { spark: "Struggling 10 seconds to recall an answer before checking beats smooth highlighting 3× over 30 days!", why: "Active recall + SM-2 spacing is why CogWorks schedules expanding flashcards." },
  "psy3-attention": { spark: "One quick 10-second notification glance steals prefrontal attention slots across the next 15+ minutes.", why: "Attention Residue + skipped sleep sabotage memory consolidation cleanly." },
  "psy4-dualprocess": { spark: "Bat + Ball = `$1.10`, Bat `$1` more -> System 1 yells `$0.10`, yet System 2 algebra proves `$0.05`!", why: "Deliberate verification catches neat-looking intuitive traps cleanly." },
  "psy5-biases": { spark: "Losing `$100` stings roughly twice as painfully as winning `$100` delights (`Prospect Theory`).", why: "Gain vs Loss phrasing + opening price anchors reverse choices on identical math." },
  "psy6-habits": { spark: "Moving a guitar 1 step closer to your couch triples yearly practice compared to closing it inside a closet.", why: "Cutting startup friction below 20 seconds outperforms raw willpower cleanly." },
  // Formal Logic, Causal Reasoning & Critical Thinking
  "log1-propositions": { spark: "If `Rain -> Wet Streets`, dry-day fire hydrants prove reversing straight into `Wet -> Rain` fails!", why: "`P -> Q` equals its Contrapositive `~Q -> ~P`, never its Converse." },
  "log2-fallacies": { spark: "Two opposite policies can BOTH use 100% airtight valid logic whenever starting assumptions differ!", why: "True arguments demand BOTH valid logical form AND factually sound premises." },
  "log3-causation": { spark: "Controlling a variable fixes Fork Confounders (`Heat`)—yet controlling Colliders (`Fame`) INVENTS fake bias!", why: "Causal DAG direction determines whether filtering helps or corrupts." },
  "log4-simpson": { spark: "Hospital B beats A inside BOTH Mild (`96>92%`) and Severe (`60>50%`) cases—yet trails A overall!", why: "Unequal group case-severity mixes invert naive pooled percentages cleanly." },
  "log5-falsify": { spark: "A theory that celebrates BOTH heads AND tails predicts zero future events (`Likelihood Ratio = 1`).", why: "Popper falsifiability asks what concrete test would genuinely prove you wrong." },
  "log6-calibration": { spark: "Asking 'Imagine 1 year ahead this failed completely—why?' surfaces hidden bugs safely before launch.", why: "Calibrated odds, Fermi sanity bounds & Pre-Mortems anchor realistic judgment." },
  "mus1-harmonics": { spark: "Two instruments playing the exact same 440 Hz A4 diverge purely by overtone recipes `f_n = n*f_0`!", why: "Odd-only harmonics turn cylindrical pipes hollow; full 1/n harmonics add violin brightness." },
  "mus2-intervals": { spark: "A piano intentionally detunes every Major 3rd `+13.7 cents` sharp so all 12 keys play cleanly!", why: "Stacking twelve pure 3:2 fifths slightly misses seven octaves (`Pythagorean Comma`)." },
  "mus3-chords": { spark: "V7 chords feel urgent because their 3rd and b7th form a tense tritone begging to step inward.", why: "Minimal half-step voice leading explains harmonic gravity." },
  "mus4-scales": { spark: "Rotating C Major white keys onto D shifts mood immediately from bright Ionian to groovy Dorian.", why: "Where half-steps land relative to tonic defines modal brightness." },
  "mus5-rhythm": { spark: "Cuban Tresillo `3+3+2` comes from Euclid's algorithm dividing 3 hits evenly across 8 slots!", why: "Maximal evenness beats cleanly on discrete percussion grids worldwide." },
  "mus6-acoustics": { spark: "Adding a second identical 50W amp only lifts sound +3 dB—feeling twice as loud takes 500W!", why: "Loudness scales logarithmically with acoustic intensity (`10*log10`)." },
  "ast1-orbits": { spark: "Adding just `41.4%` extra speed (`sqrt(2)`) to circular velocity breaks solar gravity forever!", why: "Comets slingshot past perihelion by conserving energy and angular momentum." },
  "ast2-light": { spark: "Hot stars glow blue-white at 25,000 K while cool stars peak infrared—revealing temperature remotely.", why: "Wien displacement law pairs cleanly with atomic absorption barcodes." },
  "ast3-stars": { spark: "A `15 Msun` giant packs 15x more fuel than our Sun yet blows up ~1,000x sooner (~11 Myr)!", why: "Luminosity scales roughly as `M^3.5`, shrinking main-sequence lifetime as `M^-2.5`." },
  "ast4-exoplanets": { spark: "Combining tiny transit dips (`Rp/R*)^2` with star Doppler wobble weighs invisible planets!", why: "Mass divided by volume exposes rocky worlds vs puffy mini-Neptunes." },
  "ast5-galaxies": { spark: "Outer galaxy stars refuse to slow down cleanly—betraying vast halos of invisible Dark Matter.", why: "Meanwhile expanding space stretches 656nm red Hydrogen toward near-infrared!" },
  "ast6-blackholes": { spark: "Hover at `1.08 Rs` outside a black hole and 1 local hour passes `>3.6` Earth hours outside.", why: "Gravitational curvature slows proper time asymptotically near Schwarzschild horizons." },
  "geo1-chokepoints": { spark: "Deep-sea cargo moves `~20x` cheaper than roads—yet funnels Asia–Europe trade through 20-mile straits!", why: "Blocking Suez adds ~14-day Cape detours and tightens global ship supply instantly." },
  "geo2-trade": { spark: "Zero-inventory Just-in-Time boosts calm-year ROI until a single port closure stalls global assembly.", why: "Durable trade balances comparative advantage with regional redundancy." },
  "geo3-empires": { spark: "Conquering distant borders often weakens an empire because logistics grow faster than core taxes!", why: "Paul Kennedy's Overstretch curve crosses negative once `R^2.25` garrison costs outpace `R^1.35`." },
  "geo4-alliances": { spark: "Rigid 1914 mobilization railway plans turned a Balkan spark into global war within 37 days.", why: "Zero pause buttons trap alliances inside destructive chain-ganging spirals." },
  "geo5-deterrence": { spark: "Purely defensive missiles still scare neighbors if they resemble first-strike gear (`Security Dilemma`).", why: "Clear redlines plus private backchannels (like 1962) restore stable deterrence." },
  "geo6-supply": { spark: "Subsea fiber cables and EUV chip fabs replicate 19th-century maritime chokepoint math cleanly.", why: "Single-node monopolies require strategic stockpiles and multi-year diversification." },
  // Comparative Religion & World Traditions
  "rel1-lineage": { spark: "Around 500 BCE, Buddha, Confucius, the Upanishads & Prophets independently replaced temple bribes with interior conscience!", why: "Axial urbanization + literacy decoupled morality from local altars into portable worldviews." },
  "rel2-metaphysics": { spark: "Aquinas asks what holds borrowed existence open right now—while Nāgārjuna proves anything 'self-caused' could never interact or change!", why: "Both positions stay mathematically consistent once you inspect their opening premise." },
  "rel3-canon": { spark: "Vedic Brahmins memorized 11 forward-backward word permutations so changing one vowel broke parity louder than parchment typos!", why: "Interlocking oral checksums & Islamic Isnad narrator DAGs solved pre-print integrity." },
  "rel4-ethics": { spark: "Jewish Pikuach Nefesh, Islamic Darura & Confucian Quan ALL override sacred ritual rules immediately to save an innocent life!", why: "Mature legal-ethical traditions converge independently on human survival exception handlers." },
  "rel5-gametheory": { spark: "Demanding 19th-century religious communes outlasted convenient secular ones ~4x longer by screening out free-riders!", why: "Hard-to-fake costly rituals work as Credibility-Enhancing Displays locking in group trust." },
  "rel6-mindtech": { spark: "Catholic Rosary chants, Yoga Pranayama & Sufi Dhikr all cluster near ~6 breaths/min (`0.1 Hz`)—the cardiac baroreflex resonance peak!", why: "Traditional rituals double as collective Kuramoto oscillators & DMN brain tuning." },
  "rel7-philosophy": { spark: "Plantinga's S5 modal logic & Rowe's evidential evil clash on Bayesian priors—while Joseph Smith's open canon and Effective Altruism's 10% pledge stress-test modern moral solidarity!", why: "Direct on-ramp into formal Philosophy (Metaphysics, Epistemology & Ethics)." },
  // Digital Logic, Silicon & Computer Architecture
  "co1-silicon": { spark: "Raising chip voltage from 1.0V to 1.4V nearly DOUBLES power consumption (`1.4² = 1.96×`), killing single-core GHz scaling forever!", why: "Dynamic CMOS power obeys P = αCV²f quadratically with voltage." },
  "co2-boolean": { spark: "Four identical NAND blocks can construct an exact XOR gate—no other silicon gate type is strictly needed to build a CPU.", why: "De Morgan duality turns universal NAND completeness into repeating transistor fabrics." },
  "co3-alu": { spark: "Inside 4-bit two's complement math, `7 + 1` flips straight into `−8` (`1000`), triggering hardware flag `V = c3 ⊕ c4 = 1`!", why: "XORing carry-into-sign against carry-out catches signed wraparound in one gate delay." },
  "co4-sequential": { spark: "Changing D too close to a rising clock edge balances flip-flops on a knife-edge (`metastability`), corrupting downstream pipelines.", why: "Setup and hold margins dictate maximum glitch-free GHz frequencies." },
  "co5-pipeline": { spark: "ALU-to-ALU chains forward in zero stall cycles, yet a `LW` load still stalls 1 cycle because RAM data arrives after MEM!", why: "EX→EX bypasses move results forward cleanly, never backward in time." },
  "co6-memory-ilp": { spark: "Wait—even with 1,000,000 CPU cores, code that stays 10% serial can NEVER run more than 10× faster (`Amdahl's Law`).", why: "Serial bottlenecks & 80ns DRAM latency dominate multi-core scaling limits." },
  // Evolution, Ecology & Earth Systems
  "el1-selection": { spark: "The giraffe's recurrent laryngeal nerve detours 4 meters around the heart because selection edits ancestral embryos instead of starting fresh.", why: "Evolution climbs local fitness hills path-dependently without foresight." },
  "el2-popgen": { spark: "Shrink an island population to `N = 20` (`2Ns < 1`) and random coin flips drown out weak adaptive fitness advantages cleanly!", why: "Wright–Fisher sampling variance scales inversely with 2N gene copies." },
  "el3-game-speciation": { spark: "When fighting injury `C = 100` beats prize `V = 40`, animals converge automatically onto 40% Hawks & 60% Doves (`p* = V/C`)!", why: "Maynard Smith's ESS balances frequency-dependent payoffs dynamically." },
  "el4-ecology": { spark: "Reintroducing just 31 gray wolves to Yellowstone stabilized riverbanks by shifting elk browse off riparian willows (`Trophic Cascade`)!", why: "Apex predators govern plant structure and geomorphology top-down." },
  "el5-climate": { spark: "Without greenhouse IR opacity (`+33°C`), Stefan–Boltzmann physics freezes Earth's oceans solid at `−18.3°C`!", why: "Triatomic IR absorbers lift Earth's space-radiating altitude, warming surface oceans." },
  "el6-deeptime": { spark: "Even during total Snowball Earth freezes, halted rock weathering let volcanic CO₂ build up for millions of years until Earth thawed!", why: "The Carbonate–Silicate weathering thermostat prevents permanent planetary deep-freeze." },
  // World History, Law & Institutions
  "lh1-ruleoflaw": { spark: "Writing laws in stone wasn't enough—Magna Carta Clause 39 turned royal decree into due process binding the monarch equally!", why: "Predictable impartial rules expand trade horizons across generations cleanly." },
  "lh2-constitutions": { spark: "Presidential systems protect minority rights behind 4+ veto players—at the exact price of higher gridlock risk than fused Parliaments.", why: "Madisonian ambition counteracts ambition through separated election origins." },
  "lh3-voting": { spark: "Wait—three completely rational voters can create a society that prefers A>B, B>C, AND C>A simultaneously (`Condorcet Cycle`)!", why: "Arrow's Impossibility Theorem proves every voting system over 3+ candidates trades off fairness rules." },
  "lh4-law-econ": { spark: "At `$0` bargaining friction, neighbors buy out smoke filters regardless of legal rights—yet at `$65` legal fees, pollution persists!", why: "Coase Theorem explains why high real-world transaction costs make legal defaults decisive." },
  "lh5-institutions": { spark: "Why do Extractive elites suppress valuable inventions (`Fear of Creative Destruction`) even when new tech grows the whole pie?", why: "Pluralistic political access prevents incumbents from monopolizing economic gates cleanly." },
  "lh6-intl-law": { spark: "Without any global police force, 99% of aviation & maritime treaties hold daily through repeated Tit-for-Tat reciprocity!", why: "Westphalian sovereignty plus Jus Cogens peremptory norms structure interstate commitments." },
  // Linguistics, Language & Visual Architecture
  "la1-phonetics": { spark: "Raising F1 tracks jaw openness inversely while pushing F2 forward puts `/i/` and `/ɑ/` at opposite corners of acoustic vowel space!", why: "Human vocal tracts sculpt spoken vowels using two clean resonant cavity axes." },
  "la2-syntax": { spark: "'Colorless green ideas sleep furiously' has zero literal sense—yet native speakers parse it instantaneously!", why: "Syntactic Merge builds nested constituency trees independently of word probability." },
  "la3-evolution": { spark: "Both shifts of Grimm's Law hide inside ONE Latin→English pair: `*pṓds` → *ped-* → **foot** (`*p→f` AND `*d→t`)!", why: "Historical sound shifts apply cleanly across entire phonetic feature classes." },
  "la4-pragmatics": { spark: "Saying ONLY 'He has neat handwriting' on a physics letter damns the applicant without breaking literal truth!", why: "Flouting Grice's Maxim of Quantity generates unmistakable conversational implicature." },
  "la5-visual": { spark: "Retinal opponent channels encode Red–Green and Yellow–Blue antagonistically—making 'reddish-green' biologically unseeable!", why: "Brunelleschi depth rays and opponent cones structure 2D visual perception cleanly." },
  "la6-architecture": { spark: "A horizontal stone lintel cracks under bottom tension past ~6 m, whereas pointed Gothic vaults channel loads smoothly outward onto flying buttresses!", why: "Raising crown height `h` cuts horizontal thrust `H = wL²/(8h)` cleanly." },
  // Quantitative Finance & Accounting Mechanics
  "qf1-statements": { spark: "A software firm can book +$10M Net Income while going bankrupt next month if unpaid Accounts Receivable swells by +$12M!", why: "Accrual revenue precedes cash receipt; only Free Cash Flow pays real payroll & debt." },
  "qf2-tvm-dcf": { spark: "Raising WACC from 8% to 12% chops high-growth tech valuations roughly in half even before a single customer cancels!", why: "Year-5+ Terminal Value divides by (WACC − g), magnifying rate duration." },
  "qf3-capm-wacc": { spark: "Buying both Pepsi and Coke earns zero diversification premium because systematic β risks cannot be eliminated inside a portfolio.", why: "CAPM prices non-diversifiable market covariance, never idiosyncratic single-firm risk." },
  "qf4-options-bs": { spark: "Spiking stock volatility raises BOTH Call AND Put option prices cleanly—directional forecasts aren't even in Black–Scholes!", why: "Truncated $0 downside floors turn wider price swings into pure upside convexity (Vega > 0)." },
  "qf5-portfolio-risk": { spark: "Two volatile assets with negative correlation ρ = −0.5 combine into a portfolio LESS risky than either asset alone!", why: "Covariance cancellation shrinks portfolio standard deviation below weighted averages." },
  "qf6-credit-macros": { spark: "Corporate stockholders legally hold a Call Option on the firm's assets struck at the total Debt face value!", why: "Merton's structural model shows limited liability caps equity downside at $0." },
  // Materials Science & Fluid/Aero Mechanics
  "mf1-crystals": { spark: "Pure iron whiskers resist >14,000 MPa, yet structural steel bends around 450 MPa because atomic dislocations glide like rug wrinkles!", why: "Alloying & work-hardening tangle dislocations cleanly to boost yield strength." },
  "mf2-stress-fracture": { spark: "Glass resists diamond scratches better than steel yet snaps cleanly from a kitchen drop—zero plastic crack blunting!", why: "Toughness equals total energy absorbed ∫ σ dε up to fracture, not peak hardness." },
  "mf3-alloys-composites": { spark: "Woven carbon-fiber CFRP matches steel tensile stiffness at 1/5th the mass—as long as loads pull along the fiber axis!", why: "Directional fiber anisotropy trades 3D metal symmetry for huge specific stiffness E/ρ." },
  "mf4-fluid-reynolds": { spark: "Bacteria experience water as thick honey (`Re ~ 10⁻⁴`) where inertia vanishes completely once cilia stop!", why: "Reynolds number ρVL/μ governs inertial-to-viscous regime across 10+ orders of magnitude." },
  "mf5-airfoils-drag": { spark: "A supersonic jet can stall mid-air instantaneously if pulled above ~15° Angle of Attack—speed alone never guarantees attached flow!", why: "Adverse upper-surface pressure gradients separate boundary layers above critical α." },
  "mf6-heat-engines": { spark: "Modern jet turbines glow safely inside gas streams 300 K hotter than their own nickel blades' melting point!", why: "Carnot efficiency climbs with T_hot, driven by film-cooled single-crystal superalloys." },
  // Systems Design & Distributed Architecture
  "ds1-fallacies": { spark: "Two perfectly synced NTP servers still flip ordering backward across leap seconds or asymmetric pause storms!", why: "Distributed databases order causality via Lamport/HLC monotonic counters + idempotency." },
  "ds2-cap-pacelc": { spark: "When a fiber cut isolates 5 nodes into 2-2-1 islands, a strict CP database freezes ALL writes cleanly rather than invent split-brain forks!", why: "Only ⌊N/2⌋ + 1 = 3 overlapping nodes can guarantee linearizable single-truth writes." },
  "ds3-raft-consensus": { spark: "Even if a frozen old Leader wakes up from a 10-second GC pause and tries writing, Raft minority followers fence it out instantly by Term!", why: "Rising monotonic terms make stale split leaders harmless without human babysitting." },
  "ds4-sharding-ring": { spark: "Adding just 1 node to a 4-node cache using `hash % N` invalidates 80% of cached keys instantaneously—stamping the database!", why: "Consistent Hashing rings with 32+ virtual nodes move only ~20% cleanly with tiny skew." },
  "ds5-queues-tail": { spark: "Running servers at 95% utilization multiplies M/M/1 latency 10× higher than 50%—and parallel fan-out across 40 RPCs ruins 33% of requests!", why: "1/(1 − ρ) blows up past 85%; fail-fast HTTP 503 load shedding preserves healthy goodput." },
  "ds6-observability": { spark: "A 'Four Nines' (99.99%) availability SLA permits merely 4.32 MINUTES of total downtime across an entire 30-day month!", why: "Transactional Outboxes, compensating Sagas & Circuit Breakers automate resilience fast." },
  // Financial Literacy, Markets & Equity Analysis
  "fl1-wealth": { spark: "A 'tiny' 1.0% annual fee gap vs a 0.04% index ETF steals nearly ONE-QUARTER of your ending wealth over 30 years!", why: "Recurring fees drain directly out of exponential compounding every year." },
  "fl2-multiples": { spark: "A 6× P/E stock shrinking −9% yearly with 4% ROIC and 4.8× debt is far riskier than a 24× P/E 28% ROIC compounder!", why: "Low multiples without ROIC > WACC and clean FCF are classic Value Traps." },
  "fl3-factors": { spark: "When real 10-year Treasury yields jump +2%, distant speculative growth stocks compress far harder than self-funding FCF machines.", why: "Higher discount rates compress long-duration terminal expectations steeply." },
  "fl4-technicals": { spark: "Old broken floor support turns immediately into stubborn ceiling resistance where trapped underwater buyers rush to exit!", why: "Volume > 1.5× above a rising 200-DMA separates real accumulation from dead-cat bounces." },
  "fl5-filings": { spark: "CEOs sell stock all the time via scheduled 10b5-1 plans—but when 3 insiders spend personal cash together in Form 4 open-market buys, pay attention!", why: "Checking Form 4 cash clusters and Diluted Shares YoY vs SBC cuts through PR noise." },
  "fl6-sizing": { spark: "Lose −50% once cleanly and you must earn +100% on remaining cash just to reach zero gain—while a 40% win-rate 3R system wins steadily!", why: "Position Sizing (Account × Risk%) ÷ (Entry − Stop) prevents ruin from single surprises." },
  // Artificial Life, Morphogenesis & Emergence
  "al1-ca-rules": { spark: "Every Conway glider marches forever diagonally using ZERO coordinate numbers—only 8 local neighbor counts at the Edge of Chaos!", why: "Class IV automata prove bottom-up neighbor rules can compute universally." },
  "al2-lenia": { spark: "Continuous ring convolutions K(r) plus a tight Gaussian band μ ± σ turn flickering binary life into self-healing Orbium swimmers!", why: "Dissipative solitons survive through constant leading growth and trailing decay." },
  "al3-turing": { spark: "Diffusion normally flattens everything gray—yet fast substrate depletion turns random noise into zebra stripes and dividing cells!", why: "Gray–Scott (f, k) tuning unlocks intrinsic spatial rulers in embryos and reefs." },
  "al4-bioelectric": { spark: "Block gap junctions for 48 hours and planaria grow TWO heads permanently across future cuts with ZERO DNA mutations!", why: "Bioelectric circuits V_mem store rewritable anatomical attractors above the genome." },
  "al5-evolution": { spark: "Chasing raw fitness scores strands populations on deceptive peaks—while rewarding Novelty walks straight across valleys to 1.00!", why: "True breakthroughs need stepping stones that score worse before breaking higher." },
  "al6-basal-cognition": { spark: "Normal unedited frog skin cells invent cilia-driven swimming AND kinematic replication as Xenobots without any brain!", why: "Cells are agential subunits whose Cognitive Light Cones scale into multicellular form." },
  // Signal Processing, DSP & Acoustics
  "sig1-fourier": { spark: "No matter how many thousands of harmonics you sum into a sharp square edge, the ~9% Gibbs ear overshoot refuses to shrink vertically!", why: "Uniform convergence fails at discontinuities while energy conservation holds identically by Parseval's Theorem." },
  "sig2-dft-fft": { spark: "A direct 4096-point DFT burns ~16.8 million multiplications, whereas Cooley–Tukey Radix-2 splits even/odd symmetries in ~24,576 ops!", why: "Periodicity of e^{-j2πkn/N} powers real-time spectrum analyzers, codecs, and phased arrays." },
  "sig3-nyquist": { spark: "Sample a 17 Hz spinning wheel at 20 fps and it doesn't vanish—it masquerades unmistakably as a slow 3 Hz phantom wave!", why: "Analog anti-aliasing lowpass filtering must precede ADC sampling because digital DSP cannot un-fold lost identity." },
  "sig4-lti-conv": { spark: "Convolving an entire concert hall's echo tail in time reduces to simple complex multiplication H(ω)·X(ω) in frequency!", why: "Complex exponentials e^{jωn} are universal eigenfunctions of every linear time-invariant filter." },
  "sig5-zplane": { spark: "Slip one conjugate pole pair just 2% outside |z| = 1 and a gentle filter erupts into exponential howling oscillation!", why: "Unit-circle zeros punch deep surgical 60 Hz notches while poles strictly inside (|p| < 1) set sharp safe Q-resonance." },
  "sig6-2d-stft": { spark: "Periodic diagonal CRT scanlines that ruin every pixel in image space collapse cleanly into two bright pinpoint dots in 2D k-space!", why: "Masking tiny dots in frequency erases global stripes while leaving sharp edges untouched." },
  // Control Theory, Cybernetics & Robotics
  "ctl1-feedback": { spark: "A proportional rocket controller WITHOUT integral memory hovers perpetually BELOW its target against gravity — and S + T = 1 forbids killing disturbances and sensor noise together!", why: "Negative feedback buys dramatic model-drift robustness in exchange for bandwidth roll-off limits." },
  "ctl2-pid": { spark: "Clipping thrusters at 100% while an unclamped integrator keeps summing turns gentle steps into catastrophic sky-high overshoot!", why: "Conditional anti-windup clamping and derivative-on-measurement rescue physical actuators." },
  "ctl3-splane": { spark: "Even zero-gain-error loops erupt into oscillation the moment network latency τ exceeds Delay Margin PM / ω_gc!", why: "Time delays rotate phase unboundedly −ωτ without lowering gain magnitude." },
  "ctl4-state-lqr": { spark: "CARE LQR computes optimal gains for multi-axis rockets automatically from Q/R weights — while guaranteeing ≥ 60° Phase Margin forever!", why: "Quadratic optimality eliminates fragile trial-and-error across coupled axes." },
  "ctl5-kalman": { spark: "Entering a tunnel cuts off GPS fixes, yet a Kalman filter coasts smoothly using IMU inertia while expanding its exact calibrated ±2σ safety shadow!", why: "Weighting prior P⁻ against measurement covariance R fuses noisy sensors strictly better than either alone." },
  "ctl6-robotics": { spark: "Stretch a robot elbow completely straight (θ₂ = 0°) and radial motion stalls physically as det J = L₁L₂ sin θ₂ vanishes to zero!", why: "Damped least squares and annular workspace clamping shield joint motors near singularities." },
  // Network Science, Percolation & Synchronization
  "net1-smallworld": { spark: "Rewire merely 5–10% of ring edges into random bridges and Six-Degree path hops plummet globally without breaking cozy local cliques!", why: "Weak ties bridge separated triangles without sacrificing local triadic clustering." },
  "net2-scalefree": { spark: "An internet backbone survives losing 20% of random routers cleanly — yet knocking out ONLY the top 5% hubs shatters it instantly!", why: "Preferential attachment breeds extreme hub variance resilient to error yet fragile to attack." },
  "net3-percolation": { spark: "Increasing porous lattice occupancy across p_c ≈ 0.593 doesn't grow connectivity linearly — it snaps disconnected pools into one continent-wide highway!", why: "Universal critical scaling governs wildfires, oil recovery, and sudden systemic failures." },
  "net4-epidemics": { spark: "On heavy-tailed contact graphs ⟨k²⟩ diverges so much that vaccinating 20% of hubs beats 40% random vaccination hands down!", why: "The Friendship Paradox lets health clinics locate super-spreader hubs by sampling friends of visitors." },
  "net5-kuramoto": { spark: "No conductor directs flashing river fireflies or Millennium Bridge walkers — crossing critical coupling Kc locks collective rhythm automatically!", why: "Complex mean-field r = |(1/N)Σe^{iθ}| amplifies positive phase alignment feedback." },
  "net6-ising-pagerank": { spark: "Spin fractals at Tc = 2.269 and Google's PageRank surfer α = 0.85 both compute macro order from repeated local neighbor rules!", why: "Spectral gaps and correlation lengths unify statistical mechanics with web centrality." },
  // Active Inference, Bayesian MCMC & Causal Discovery
  "bay1-conjugate": { spark: "Seeing 7 Heads out of 10 coin flips doesn't overwrite a fair prior—conjugate Beta updating shifts belief mass by exact pseudo-count addition!", why: "Closed-form Beta–Binomial updating turns evidence accumulation into simple count arithmetic." },
  "bay2-mcmc-hmc": { spark: "Random-walk Metropolis gets lost rejecting 80% of steps off curved banana posteriors—while HMC rides gradient contour momentum cleanly!", why: "Symplectic Leapfrog integration preserves Hamiltonian energy so proposals travel long distances smoothly." },
  "bay3-variational": { spark: "Mode-seeking KL(q‖p) locks sharply onto ONE peak of a bimodal posterior, leaving the distant sibling peak completely untouched!", why: "KL asymmetry explains why mean-field variational posteriors systematically underestimate uncertainty variance." },
  "bay4-causal-do": { spark: "Conditioning on a hospital admission collider fabricates a fake protective link between two completely independent diseases (`Berkson Paradox`)!", why: "Pearl's do(X) severs incoming parent edges while strictly forbidding conditioning on common effects." },
  "bay5-active-inf": { spark: "Why inspect a zero-reward signpost first instead of grabbing cheese straight away? Expected Free Energy values ambiguity reduction cleanly!", why: "G(π) = Pragmatic Risk − Epistemic Gain unifies curiosity and goal-directed control in one integral." },
  "bay6-bandits": { spark: "A naive ε=0 greedy player pulls the WRONG arm 100 times straight after one early fluke—while Thompson posterior sampling adapts continuously!", why: "Matching action probability to P(arm is optimal) explores uncertain arms just enough." },
  // Topology, Differential Geometry & Knot Theory
  "top1-invariants": { spark: "Slice or refine a triangulated donut into 4× more faces and vertices—V − E + F stubbornly stays locked at exact 0!", why: "Homeomorphic invariants depend strictly on global handle count χ = 2 − 2g and orientability." },
  "top2-curvature": { spark: "Why doesn't a pizza slice tip droop once you curl the crust upward into a shallow U? Intrinsic curvature K = κ₁κ₂ = 0 forbids bending both ways at once!", why: "Gauss's Theorema Egregium and Gauss–Bonnet tie smooth bending rigorously to 2πχ." },
  "top3-geodesics": { spark: "Walk three straight 90° edges around Earth's northern octant carrying an arrow forward—and return rotated +90° sideways!", why: "Closed-loop parallel transport turns invisible manifold curvature into measurable holonomy." },
  "top4-knots": { spark: "Twist a tangled unknot loop 4 extra times with Reidemeister I curls and crossings jump—yet Jones polynomial V(t) stays identically 1!", why: "Normalized polynomial invariants expose mirror chirality while rejecting diagram clutter." },
  "top5-homotopy": { spark: "Topology proves you can comb wind flat across a donut planet cleanly—yet Earth (χ=+2) MUST always hold at least one calm storm eye!", why: "Poincaré–Hopf index sums lock vector-field singularities directly to Euler characteristic." },
  "top6-tda": { spark: "Grow ε-balls around noisy circle measurements and real circular holes outlive random triangle jitter across entire radius scales!", why: "GF(2) Vietoris–Rips Persistent Homology distills multi-scale geometry into crisp barcodes." },
  // Quantum Computing, Circuits & Error Correction
  "qc1-qubits-gates": { spark: "A classical 50/50 coin flip repeated twice stays 50/50 forever—yet Hadamard twice recovers |0⟩ with 100.0% certainty!", why: "Opposite relative amplitude signs interfere destructively across unitary branches." },
  "qc2-entanglement": { spark: "Inside Bell pair Φ⁺, each single qubit looks 100% coin-flip random locally—yet pairs beat classical Bell games cleanly up to 2√2!", why: "Information lives entirely inside nonlocal joint correlations rather than marginal probabilities." },
  "qc3-grover": { spark: "Grover finds a needle in N=16 haystacks at step k=3 with 96.1% odds—yet running 3 extra steps drops odds cleanly to 2.0%!", why: "Unitary amplification rotates periodically in the target plane rather than converging monotonically." },
  "qc4-qft-shor": { spark: "Doubling AES key bits (128→256) stops quantum computers cold, yet QFT period finding crushes RSA-2048 cleanly in polynomial time!", why: "Shor exploits modular exponential periodicity whereas symmetric ciphers have zero hidden algebraic group symmetry." },
  "qc5-qec": { spark: "Why doesn't checking Z₀Z₁ and Z₁Z₂ destroy an unknown logical qubit α|000⟩+β|111⟩? Parity learns WHICH qubit erred, NEVER α or β!", why: "Stabilizer syndromes project analog noise into fixable discrete flips while preserving superposition." },
  "qc6-qkd-pqc": { spark: "Tapping optical fiber silently in BB84 is physically impossible—guessing + vs × wrong injects an unmistakable 25% sifted QBER!", why: "Basis reconciliation exposes eavesdroppers far past the 11% Shor–Preskill cutoff." },
  // Reinforcement Learning, Control Games & World Models
  "rl1-mdp-bellman": { spark: "Adding a 35% icy slip makes Bellman Value Iteration abandon the 4-step shortcut across lava and detour along the safe upper bridge automatically!", why: "Expected continuation ∑ P(s'|s,a)V*(s') prices worst-case lava penalties directly into greedy actions." },
  "rl2-td-qlearning": { spark: "Exact same grid, exact same rewards—yet Q-Learning keeps hugging the deadly cliff while SARSA climbs 3 rows inland to safety!", why: "Off-policy max_a′ ignores your own ε-greedy exploration slips, whereas on-policy SARSA feels every tremor." },
  "rl3-policy-grad": { spark: "Why do naive policy gradients crash bipedal robots overnight? One noisy advantage gradient jumps off the policy cliff—unless PPO clips ratios near 1±0.2!", why: "Trust-region clipping keeps gradient ascent stable inside high-dimensional continuous motor tasks." },
  "rl4-mcts-selfplay": { spark: "Give AlphaZero a deceptive 78% greedy prior toward losing Trap A, and 400 PUCT rollouts still switch smoothly onto winning Move B!", why: "Lookahead search converts weak intuition priors into tactical truth whenever simulation budget beats prior bias." },
  "rl5-world-models": { spark: "Blindly unrolling an imperfect learned world model for 200 steps hallucinates fantasy worlds—yet Dreamer trains policies cleanly inside short H=15 dreams!", why: "Finite imagination horizons capped with learned value bootstrap V(z_H) beat compounding dynamics errors." },
  "rl6-rlhf-alignment": { spark: "Unchecked RLHF drives a learned reward score to 98 while real human helpfulness collapses backward down Goodhart's inverted-U curve!", why: "KL divergence regularization β keeps policy shifts anchored where the reward model actually remains faithful." },
  // Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices
  "zk1-modular-ecc": { spark: "Over F_97, multiplying generator G=(0,2) by 88 mirrors cleanly straight across the field to (0, 95) = −G—while intermediate hops scatter like chaos!", why: "Cyclic prime-order elliptic groups combine exact Fermat inverses with hard discrete-log jumps." },
  "zk2-ecdh-signatures": { spark: "Reuse one tiny ECDSA ephemeral random k twice—as happened on the PlayStation 3—and subtracting two signatures extracts the master private key instantly!", why: "Linear elimination on repeated r=(kG)_x cancels secret terms cleanly mod n." },
  "zk3-shamir-mpc": { spark: "Hold 2 shares of a 3-of-5 Shamir vault and even infinite compute learns 0 bits—every one of the 257 candidate secrets traces a valid parabola through your shares!", why: "Finite-field degree-(k-1) polynomials enforce strict information-theoretic zero leakage." },
  "zk4-commitments-merkle": { spark: "Never hash bare choices like SHA256('Red')—anyone tests all 3 colors in 1 microsecond unless sealed with fresh salt r or a Pedersen Commitment!", why: "Cryptographic commitments require both Hiding (randomness) and Binding (collision hardness)." },
  "zk5-zkp-snarks": { spark: "Opening JUST one random freshly re-colored graph edge reveals 0 global witness bits—yet repeating it 40 times catches liars >99% of the time!", why: "Fresh per-round color permutations ensure Simulator transcripts match real proofs identically." },
  "zk6-lattices-lwe": { spark: "Set LWE noise to 0 and textbook linear algebra breaks it instantly; push past q/4 and decryption corrupts—inside the Goldilocks band, skewed lattices survive quantum computers!", why: "Short orthogonal trapdoors solve Babai rounding cleanly while public skewed bases defeat attackers." },
  // Architecture, Structures & Urban Systems
  "arch1-truss-statics": { spark: "Flattening a bridge truss from 3.5 m down to 1.5 m without adding a single car drives steel chord forces to 240 kN overload!", why: "Resisting midspan bending torque forces chord stress upward inversely with depth H." },
  "arch2-arches-beams": { spark: "Flip a hanging chain completely upside down and every stone block carries roof loads purely along axial compression with zero bending tension!", why: "Hooke's inverted catenary puts all material in pure compression while bracing fights Euler buckling." },
  "arch3-urban-braess": { spark: "Adding a free cross-town expressway slows EVERY driver from 67.5 to 90 minutes—and pedestrianizing it speeds everyone right back up!", why: "Selfish Nash switching overloads congestion-sensitive arteries unless closed or Pigouvian-tolled." },
  "arch4-solar-envelope": { spark: "A single stationary 1.0 m wooden overhang welcomes 74.5% low January sun yet blocks 100% blazing July glare with zero motors!", why: "Steep 73° vs shallow 27° solar geometry pairs cleanly with concrete mass for 24h passive comfort." },
  "arch5-seismic-dampers": { spark: "At 0.25 Hz earthquake resonance, concrete sway multiplies 25x—until hanging a 5% pendulum splits that spike down 80.5%!", why: "Counter-phase Den Hartog damping converts lethal resonant beats into twin low side shoulders." },
  "arch6-urban-ecology": { spark: "Why do black asphalt corridors stay 5°C hotter at midnight and flood downstream culverts while green shaded avenues stay cool?", why: "High albedo, evapotranspiration & permeable retention attenuate both thermal and storm peaks." },
  // Pharmacology, Dosing & Immunology
  "ph1-pk-adme": { spark: "Taking double-sized daily pills does NOT bring blood levels to steady state a single minute sooner!", why: "Geometric accumulation plateaus in 4–5 elimination half-lives regardless of mg size." },
  "ph2-loading-renal": { spark: "Even in severe kidney failure, critical ICU loading boluses stay FULL size while maintenance drips get slashed!", why: "Volume of distribution V_d sets the initial fill tank; clearance CL sets hourly drain." },
  "ph3-receptor-pd": { spark: "Narcan shifts fentanyl's curve right so extra agonist still works, yet irreversible blockers drop ceiling Emax forever!", why: "Orthosteric competition preserves 100% Emax; allosteric or partial sites cap throughput." },
  "ph4-innate-adaptive": { spark: "Your body crafts billions of random B-cell locks BEFORE birth—so primary fevers wait days for the 1-in-100,000 match to clone!", why: "Pathogen exponential doubling races rare lymphocyte mitosis across MHC priming days." },
  "ph5-memory-vaccines": { spark: "Vaccines move Day 10's IgG factory to Hour 0 so net viral growth turns negative before fevers start!", why: "Pre-expanded memory B-cells keep peak pathogen below 5.0 vs 64.0 naive surges." },
  "ph6-amr-evolution": { spark: "Weak doses inside MIC < C < MPC breed superbugs vastly FASTER than zero antibiotic by wiping out wild competitors!", why: "Competitive Release frees resistant mutants—requiring >MPC courses or Dual Combo synergy." },
  // Visual Design, Typography & Color Science
  "des1-color-perceptual": { spark: "At identical HSL L=50%, pure yellow glows 12x brighter than blue—yet switching to OKLCH flattens brightness uniformly!", why: "Human M/L cones weight green ~72% vs blue ~7%, whereas Oklab normalizes cone compression." },
  "des2-contrast-wcag": { spark: "Dark-mode links fail accessibility every day because raw saturated royal blues sink below 2.0:1 against slate!", why: "WCAG relative luminance demands lifting dark UI blues cleanly toward OKLCH L>=0.68." },
  "des3-type-scale": { spark: "Full-width 110-character paragraphs crush reading speed more than shrinking text 2px!", why: "Bringhurst 45–75 ch line measures align with natural human saccadic left-margin return sweeps." },
  "des4-optical-grid": { spark: "A mathematically equal-height 'O' looks shorter than 'H', and a bounding-box-centered Play triangle leans visibly left!", why: "Round glyphs need +2% tangent overshoot and right triangles center on their left-heavy area centroid." },
  "des5-gestalt-hierarchy": { spark: "Adding bright alert badges onto 67% of cards makes users hunt TWICE as slow—when everything shouts, nothing pops!", why: "Pre-attentive pop-out works only when focal accents stay sparse (<20%) atop >=2x Gestalt outer gaps." },
  "des6-camera-optics": { spark: "Focusing a 24mm f/11 wide lens at just 2 meters puts EVERY rock from 0.94 m all the way to snow peaks in razor focus!", why: "Focusing past Hyperfocal Distance H aligns rear Circle-of-Confusion rays tangentially with infinity." },
  // Visual Geometry, Trigonometry & Spatial Intuition
  "geo1-angles-triangles": { spark: "Three pinned sticks NEVER wobble sideways, while any 4-sided square collapses easily into a diamond!", why: "SSS lengths determine unique interior triangle angles cleanly, eliminating hinge degrees of freedom." },
  "geo2-pythagoras-cosines": { spark: "Swing a hinge past 90° and opposite side c² jumps ABOVE a² + b² because negative cosine flips −2ab cos(C) positive!", why: "Law of Cosines generalizes Pythagoras cleanly across acute, orthogonal & obtuse triangles." },
  "geo3-unit-circle": { spark: "Right-triangle SOHCAHTOA breaks past 90°, yet coordinates (cos θ, sin θ) on a radius-1 circle hold cos²+sin²=1 EVERYWHERE!", why: "Reading ray slope tan θ = y/x reveals instantly why tan(90°) blasts to infinity when x = 0." },
  "geo4-trig-waves": { spark: "Every pure audio tone & AC sinusoid is just a point orbiting a circle viewed edge-on over time!", why: "Radius scales crest height, speed ω packs cycles per 360°, and cosine leads sine by 90°." },
  "geo5-conics-foci": { spark: "Tweak ONE eccentricity number e across r = p/(1 + e cos θ) to turn a closed planet orbit into a parabolic dish or Voyager escape!", why: "Critical boundary e = 1 marks zero orbital escape energy where r_max flies to infinity." },
  "geo6-spatial-3d": { spark: "Doubling an animal's height multiplies skin area 4x (2²) yet balloons bone weight 8x (2³)—cutting cooling & strength ratios in half!", why: "Area scales as k² while mass/volume explodes as k³, driving SA/V decay proportional to 1/k." },
  // Programming Foundations & How Code Runs
  "code1-variables-state": { spark: "Writing `b = a` on a list doesn't copy ANY numbers—changing `a[0]` secretly mutates `b[0]` simultaneously!", why: "Both names point to the same heap reference `@ref1` until an explicit `.copy()` forks fresh storage." },
  "code2-control-flow": { spark: "Putting `user.is_admin && user != null` instead of `user != null && user.is_admin` turns a safe check into an instant crash!", why: "Short-circuit evaluation stops left-to-right the moment `False` locks AND truth." },
  "code3-functions-stack": { spark: "If `fact(5)` calls `fact(4)` with the exact same local variable name `k`, why don't they overwrite each other?", why: "Every function call allocates its own private LIFO stack frame holding isolated parameters." },
  "code4-recursion-base": { spark: "Flipping a tiny memo cache ON slashes `fib(6)` calls from 25 down to 11—and rescues `fib(40)` from billions down to 40!", why: "Saving solved recursion subtrees prevents exponential O(2^n) duplicate work." },
  "code5-data-collections": { spark: "Inserting at index 0 of a 32-item array slides 32 elements right—while a HashMap finds keys in 1 hop!", why: "Contiguous arrays favor stride reads `base + i*w`, whereas hash buckets give O(1) key lookup." },
  "code6-bugs-testing": { spark: "Testing `[]`, `[x]`, and `0`/`N-1` endpoints catches ~80% of off-by-one crashes before production ever runs!", why: "Boundary cases immediately expose `<` vs `<=` fenceposts and stalled `while` invariants." },
  // Earth Science, Geology & Weather Systems
  "geo_e1-earth-layers": { spark: "One tectonic crash carves an 11 km ocean trench while another piles up Mount Everest—rock density decides the winner!", why: "Heavy oceanic basalt sinks smoothly below continents whereas buoyant granite crumples upward." },
  "geo_e2-seismic-waves": { spark: "Even without drilling past 12 km, geologists proved Earth's outer core is liquid iron simply because S-waves vanish past 104°!", why: "Transverse shear stiffness drops strictly to zero in molten fluid." },
  "geo_e3-rock-cycle": { spark: "Just 3 cm/yr of fingernail-speed seafloor creep opens 1,200 km of Atlantic ocean over 40 million years!", why: "Multiply plate speed (cm/yr) × age (Myr) × 10 to convert rates straight into basin kilometers." },
  "geo_e4-coriolis-winds": { spark: "Boiling 30°C seas right on the Equator NEVER spin up hurricanes—because horizontal Coriolis torque f = 2Ω sin(0°) = 0!", why: "Cyclone rotation requires non-zero planetary spin past ~5° North or South." },
  "geo_e5-weather-storms": { spark: "Wind sweeping across a 4 km coastal range leaves lush rain behind and lands in leeward valleys HOTTER than it started!", why: "Rising wet condensation cools slowly (-6.5 °C/km) while dry descent compresses hotter (+9.8 °C/km)." },
  "geo_e6-oceans-carbon": { spark: "Warming oceans melting fresh Greenland ice can cap salty North Atlantic sinking and stall AMOC heat transport!", why: "Thermohaline overturning relies on BOTH cold surface air and dense high salinity." },
};

export interface FamilyDiscovery {
  id: string;
  factoryId: string;
  factoryName: string;
  title: string;
  detail: string;
  accent: string;
  tab?: string;
  timestamp: string;
}

const DISCOVERY_STORAGE_KEY = "cogworks_family_discoveries_v1";
const MAX_DISCOVERIES = 40;

export function getDiscoveries(): FamilyDiscovery[] {
  try {
    const raw = window.localStorage.getItem(DISCOVERY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FamilyDiscovery[]) : [];
  } catch {
    return [];
  }
}

export function recordDiscovery(entry: Omit<FamilyDiscovery, "timestamp">): FamilyDiscovery[] {
  const existing = getDiscoveries();
  const nextItem: FamilyDiscovery = {
    ...entry,
    timestamp: new Date().toISOString(),
  };
  const next = [nextItem, ...existing.filter((item) => item.id !== entry.id)].slice(0, MAX_DISCOVERIES);
  try {
    window.localStorage.setItem(DISCOVERY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function clearDiscoveries(): void {
  try {
    window.localStorage.removeItem(DISCOVERY_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getFactoryDiscoveryCount(factoryId: string, discoveries?: FamilyDiscovery[]): number {
  const list = discoveries ?? getDiscoveries();
  return list.filter((d) => d.factoryId === factoryId).length;
}
