import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Compass, GitFork, Sparkles, X } from "lucide-react";

type MapTrack = "all" | "physics-quantum" | "chem-life" | "ai-math" | "systems-gamedev" | "core-ideas";

interface MapNode {
  id: string;
  title: string;
  shortTag: string;
  col: 0 | 1 | 2 | 3;
  row: number;
  accent: string;
  wing: "lore" | "wield" | "upcoming";
  tracks: Exclude<MapTrack, "all">[];
  summary: string;
}

interface MapEdge {
  from: string;
  to: string;
  why: string;
}

const TRACKS: { id: MapTrack; label: string }[] = [
  { id: "all", label: "All Paths" },
  { id: "physics-quantum", label: "Physics & Quantum" },
  { id: "chem-life", label: "Chemistry & Life" },
  { id: "ai-math", label: "AI & Math" },
  { id: "systems-gamedev", label: "Systems & Game Dev" },
  { id: "core-ideas", label: "Mind, Logic & Society" },
];

const COL_HEADERS = [
  { col: 0, title: "1 · Foundations & Core Tools", subtitle: "Math, logic, computing & systems base" },
  { col: 1, title: "2 · Core Sciences & Patterns", subtitle: "Physics, chem, bio, mind & economics" },
  { col: 2, title: "3 · Applied & Deep Lore", subtitle: "Quantum, cyber, AI stack & game craft" },
  { col: 3, title: "4 · Wield Studios", subtitle: "Apply mastery to essays & exams" },
];

const NODE_W = 226;
const NODE_H = 48;
const COL_X = [20, 304, 588, 872];
const TOP_Y = 64;
const ROW_STEP = 58;

const MAP_NODES: MapNode[] = [
  // Col 0: Foundations & Core Tools (8 nodes, rows 0..7)
  { id: "algebra", title: "Visual Algebra & Logs", shortTag: "Foundations · Math Base", col: 0, row: 0, accent: "#14b8a6", wing: "lore", tracks: ["chem-life", "physics-quantum", "ai-math", "core-ideas"], summary: "Proportions, % multipliers, intersecting lines, exponents, pH logs & vertex parabolas." },
  { id: "calculus", title: "Visual Calculus & Change", shortTag: "Foundations · Math Base", col: 0, row: 1, accent: "#6366f1", wing: "lore", tracks: ["physics-quantum", "ai-math"], summary: "Secant -> tangent limits, Riemann accumulation & 2D contour gradient vectors." },
  { id: "linalg", title: "Visual Linear Algebra", shortTag: "Foundations · Math", col: 0, row: 2, accent: "#3b82f6", wing: "lore", tracks: ["physics-quantum", "ai-math", "systems-gamedev"], summary: "2×2 warps, eigenvectors, dot cosines & SVD subspaces." },
  { id: "probstats", title: "Probability & Monte Carlo", shortTag: "Foundations · Data", col: 0, row: 3, accent: "#a855f7", wing: "lore", tracks: ["ai-math", "systems-gamedev", "physics-quantum", "core-ideas"], summary: "Bayes base rates, CLT bell curves, Monte Carlo π & pity RNG." },
  { id: "logic", title: "Logic & Causal Reasoning", shortTag: "Core Ideas · Critical", col: 0, row: 4, accent: "#10b981", wing: "lore", tracks: ["core-ideas", "ai-math", "systems-gamedev"], summary: "Truth tables, contrapositives, Causal DAG colliders & Simpson's paradox." },
  { id: "networking", title: "Networking Internals", shortTag: "Foundations · Systems", col: 0, row: 5, accent: "#22c55e", wing: "lore", tracks: ["systems-gamedev"], summary: "TCP AIMD congestion, DNS/HTTP/2 waterfalls & CIDR routing." },
  { id: "systems", title: "Systems, Memory & C++", shortTag: "Foundations · Systems", col: 0, row: 6, accent: "#06b6d4", wing: "lore", tracks: ["systems-gamedev"], summary: "Stack vs Heap pointers, 64B CPU cache lines, AoS vs SoA & 60Hz GC hitches." },
  { id: "algorithms", title: "Algorithms & Structures", shortTag: "Foundations · Patterns", col: 0, row: 7, accent: "#06b6d4", wing: "lore", tracks: ["ai-math", "systems-gamedev"], summary: "Big-O scaling curves, Hash O(1) lookup, Binary search, Graphs & DP memoization." },

  // Col 1: Core Sciences & Bio (6 nodes, rows 0..5)
  {
    id: "genchem",
    title: "General & Physical Chem",
    shortTag: "Chem & Bio · Base",
    col: 1,
    row: 0,
    accent: "#0ea5e9",
    wing: "lore",
    tracks: ["chem-life", "physics-quantum"],
    summary: "Periodic shells, VSEPR shapes, supercritical CO₂, gases & titration equilibrium.",
  },
  {
    id: "physics",
    title: "Classical Physics & Thermo",
    shortTag: "Physics · Core",
    col: 1,
    row: 1,
    accent: "#eab308",
    wing: "lore",
    tracks: ["physics-quantum", "systems-gamedev", "chem-life"],
    summary: "Kinematics, Newton's laws, energy, waves/harmonics & Carnot heat flow.",
  },
  {
    id: "orgo",
    title: "Organic Chemistry",
    shortTag: "Chem & Bio · Core",
    col: 1,
    row: 2,
    accent: "#10b981",
    wing: "lore",
    tracks: ["chem-life"],
    summary: "Curved arrows, ARIO stability, SN1/SN2/E1/E2 & IR/NMR spectroscopy.",
  },
  {
    id: "cellbio",
    title: "Cell Biology & Genetics",
    shortTag: "Chem & Bio · Bio Base",
    col: 1,
    row: 3,
    accent: "#22c55e",
    wing: "lore",
    tracks: ["chem-life"],
    summary: "Bilayer osmosis, O₂ ATP proton turbines, DNA replication & Punnett inheritance.",
  },
  {
    id: "biochem",
    title: "Biochemistry & Medicine",
    shortTag: "Chem & Bio · Life",
    col: 1,
    row: 4,
    accent: "#8b5cf6",
    wing: "lore",
    tracks: ["chem-life"],
    summary: "Michaelis-Menten enzymes, drug inhibitors, codons & BBB drug design.",
  },
  {
    id: "culinary",
    title: "Kitchen & Flavor Chem",
    shortTag: "Chem & Bio · Applied",
    col: 1,
    row: 5,
    accent: "#f97316",
    wing: "lore",
    tracks: ["chem-life", "physics-quantum"],
    summary: "Maillard crusts, heat diffusion in pans, emulsions & aroma receptors.",
  },
  { id: "cogpsych", title: "Cognitive Psych & Decision", shortTag: "Core Ideas · Mind", col: 1, row: 6, accent: "#8b5cf6", wing: "lore", tracks: ["core-ideas", "systems-gamedev"], summary: "4-chunk memory limits, SM-2 forgetting curves, attention residue & framing biases." },
  { id: "economics", title: "Economics & Game Theory", shortTag: "Core Ideas · Strategy", col: 1, row: 7, accent: "#eab308", wing: "lore", tracks: ["core-ideas", "systems-gamedev"], summary: "Opportunity cost, price ceilings, Goodhart's Law, Tit-for-Tat & real yield." },
  { id: "rhetoric", title: "Writing & Rhetoric Lab", shortTag: "Core Ideas · Craft", col: 1, row: 8, accent: "#ec4899", wing: "lore", tracks: ["core-ideas"], summary: "Contestable theses, Toulmin warrants, Steelmanning, Zinsser trims & burstiness." },

  // Col 2: Applied & Deep Lore
  {
    id: "quantum",
    title: "Quantum Mechanics",
    shortTag: "Physics & Cyber",
    col: 2,
    row: 0,
    accent: "#06b6d4",
    wing: "lore",
    tracks: ["physics-quantum"],
    summary: "Double-slit interference, tunneling, Bloch sphere gates & Bell states.",
  },
  {
    id: "cyber",
    title: "Cybersecurity",
    shortTag: "Physics & Cyber",
    col: 2,
    row: 1,
    accent: "#f59e0b",
    wing: "lore",
    tracks: ["systems-gamedev"],
    summary: "TLS 1.3 forward secrecy, JWT attacks, OWASP patching & packet defense.",
  },
  {
    id: "ml",
    title: "ML & Deep Learning",
    shortTag: "AI Stack",
    col: 2,
    row: 2,
    accent: "#ec4899",
    wing: "lore",
    tracks: ["ai-math"],
    summary: "Gradient descent landscapes, loss tradeoffs & ReLU decision boundaries.",
  },
  {
    id: "llm",
    title: "Transformers & LLMs",
    shortTag: "AI Stack",
    col: 2,
    row: 3,
    accent: "#6366f1",
    wing: "lore",
    tracks: ["ai-math"],
    summary: "BPE tokenization, masked self-attention, temperature/top-p & KV caches.",
  },
  {
    id: "agents",
    title: "Agentic AI, RAG & Evals",
    shortTag: "AI Stack",
    col: 2,
    row: 4,
    accent: "#14b8a6",
    wing: "lore",
    tracks: ["ai-math", "systems-gamedev", "core-ideas"],
    summary: "Hybrid BM25+Vector retrieval, context budgets & calibrated evals.",
  },
  {
    id: "gamedesign",
    title: "Game Design & Feel",
    shortTag: "Game Dev",
    col: 2,
    row: 5,
    accent: "#f43f5e",
    wing: "lore",
    tracks: ["systems-gamedev", "physics-quantum", "core-ideas"],
    summary: "Coyote time, jump gravity curves, hitstop juice, GAS math & pity RNG.",
  },
  {
    id: "gameeng",
    title: "Game Engineering & UE5",
    shortTag: "Game Dev",
    col: 2,
    row: 6,
    accent: "#38bdf8",
    wing: "lore",
    tracks: ["systems-gamedev", "ai-math"],
    summary: "A* pathfinding, stealth FOV dot products, quadtrees, PCG & netcode rewind.",
  },
  {
    id: "astro",
    title: "Astronomy & Astrophysics",
    shortTag: "Physics & Space",
    col: 2,
    row: 7,
    accent: "#818cf8",
    wing: "lore",
    tracks: ["physics-quantum"],
    summary: "Kepler orbits, M^3.5 star lifecycles, Hubble redshift & horizon dilation.",
  },
  {
    id: "music",
    title: "Music Theory & Acoustics",
    shortTag: "Core Ideas · Culture",
    col: 2,
    row: 8,
    accent: "#d946ef",
    wing: "lore",
    tracks: ["physics-quantum", "core-ideas"],
    summary: "Harmonic series, Just vs 12-TET beats, V7 tritones & Euclidean grooves.",
  },
  {
    id: "geopolitics",
    title: "Systems & Geopolitics",
    shortTag: "Core Ideas · Systems",
    col: 2,
    row: 9,
    accent: "#fb923c",
    wing: "lore",
    tracks: ["core-ideas"],
    summary: "Suez/Malacca chokepoints, imperial overstretch cliffs & deterrence.",
  },

  // Col 3: Wield Studios
  {
    id: "distiller",
    title: "Source Distiller Studio",
    shortTag: "Wield · Synthesis",
    col: 3,
    row: 0,
    accent: "#14b8a6",
    wing: "wield",
    tracks: ["ai-math", "core-ideas"],
    summary: "Ingest PDFs, notes & photos into study briefs, Formula Lab math & SM-2 cards.",
  },
  {
    id: "feynman",
    title: "Feynman Teach-Back Studio",
    shortTag: "Wield · Teach Back",
    col: 3,
    row: 1,
    accent: "#10b981",
    wing: "wield",
    tracks: ["ai-math", "core-ideas", "physics-quantum", "chem-life", "systems-gamedev"],
    summary: "Explain ideas to 4 personas (zero grades) -> catch hand-waving & jargon leaks.",
  },
  {
    id: "inkwell",
    title: "Inkwell Writing Studio",
    shortTag: "Wield · Writing",
    col: 3,
    row: 2,
    accent: "#8b5cf6",
    wing: "wield",
    tracks: ["ai-math", "core-ideas"],
    summary: "Multi-page OCR essay grading, 6-trait rubrics & AI stylometric odds.",
  },
  {
    id: "cissp",
    title: "CISSP Mastery Studio",
    shortTag: "Wield · Security",
    col: 3,
    row: 3,
    accent: "#f59e0b",
    wing: "wield",
    tracks: ["systems-gamedev", "core-ideas"],
    summary: "8-domain adaptive CAT simulator, CISO Manager Lens & formal models.",
  },
  {
    id: "decision",
    title: "Decision & Argument Forge",
    shortTag: "Wield · Decisions",
    col: 3,
    row: 4,
    accent: "#f43f5e",
    wing: "wield",
    tracks: ["core-ideas", "ai-math"],
    summary: "Steelman both sides, Cognitive Bias Radar, Pre-Mortems & Bayesian EV matrix.",
  },
  {
    id: "mathlab",
    title: "Formula & Graph Workbench",
    shortTag: "Wield · Math Lab",
    col: 3,
    row: 5,
    accent: "#6366f1",
    wing: "wield",
    tracks: ["ai-math", "systems-gamedev"],
    summary: "Live 1D curves & 2D contour/gradient plots with SymPy steps & Ollama tutor.",
  },
  {
    id: "deepdive",
    title: "Target Deep Dive Zone",
    shortTag: "Wield · Frontier",
    col: 3,
    row: 6,
    accent: "#06b6d4",
    wing: "wield",
    tracks: ["ai-math", "core-ideas", "physics-quantum", "chem-life"],
    summary: "4 Flagships (Riemann, P vs NP, Protein Folding, QEC/Shor) & custom dossiers.",
  },
];

const MAP_EDGES: MapEdge[] = [
  // Tier 0 Algebra & Calculus links
  { from: "algebra", to: "calculus", why: "Lines, slopes & powers turn into derivatives & integrals" },
  { from: "algebra", to: "linalg", why: "2×2 equation systems generalize into matrices & det(A)" },
  { from: "algebra", to: "genchem", why: "Logarithmic pH scales & PV=nRT gas proportions" },
  { from: "algebra", to: "physics", why: "Quadratic parabolas & power scaling laws" },
  { from: "calculus", to: "physics", why: "Velocity/acceleration tangents & work/heat integrals" },
  { from: "calculus", to: "probstats", why: "Area under bell curves & continuous density tails" },
  { from: "calculus", to: "ml", why: "2D Gradient Descent steps & Chain Rule backprop" },

  // Physics bridge
  { from: "linalg", to: "physics", why: "2D force vectors, components & projections" },
  { from: "physics", to: "quantum", why: "Standing waves, harmonics & kinetic energy wells" },
  { from: "physics", to: "culinary", why: "Fourier heat conduction vs. specific heat in pans" },
  { from: "physics", to: "gamedesign", why: "Projectile gravity arcs & impulse feel" },
  { from: "physics", to: "gameeng", why: "60Hz rigid-body integration & collisions" },

  // Foundations -> Applied Lore
  { from: "linalg", to: "quantum", why: "2×2 unitary gates & complex phase rotations" },
  { from: "linalg", to: "ml", why: "Matrix layers, dot projections & PCA rank reduction" },
  { from: "linalg", to: "llm", why: "QKᵀ attention dot products & LoRA subspaces" },
  { from: "linalg", to: "gameeng", why: "Guard FOV cones, transforms & vectors" },

  { from: "probstats", to: "ml", why: "Bayes thresholds, precision/recall & loss curves" },
  { from: "probstats", to: "llm", why: "Token probability softmax, top-k & temperature" },
  { from: "probstats", to: "gamedesign", why: "Geometric dry streaks & loot pity Monte Carlo" },
  { from: "probstats", to: "quantum", why: "Born rule measurement probability & wave histograms" },

  { from: "networking", to: "cyber", why: "TCP handshakes, TLS encryption & packet firewalls" },
  { from: "networking", to: "gameeng", why: "RTT latency, UDP replication & hitbox rewind" },

  { from: "systems", to: "gameeng", why: "Stack/heap memory, L1 cache locality & GC hitches" },
  { from: "systems", to: "cyber", why: "Memory layout, buffer bounds & Use-After-Free defense" },
  { from: "systems", to: "llm", why: "Contiguous tensor memory, SRAM cache tiling & inference latency" },

  // Chemistry & Life chain
  { from: "genchem", to: "orgo", why: "Periodic shells, electronegativity, pH & covalent polarity" },
  { from: "genchem", to: "cellbio", why: "Molarity osmotic gradients, amphiphiles & pH homeostasis" },
  { from: "genchem", to: "culinary", why: "Boiling points, emulsions & acid-base brightness" },
  { from: "genchem", to: "physics", why: "Ideal gas laws, PV work & thermodynamic equilibrium" },
  { from: "orgo", to: "biochem", why: "Functional groups, protonation & covalent catalysis" },
  { from: "cellbio", to: "biochem", why: "Membrane bilayers, ~32 ATP turbines & mRNA transcription" },
  { from: "cellbio", to: "probstats", why: "Mendelian Punnett binomial inheritance & sampling" },

  // AI Stack & Wield
  { from: "ml", to: "llm", why: "Embeddings, gradient training & generalization" },
  { from: "llm", to: "agents", why: "Tool calling, context windows & hybrid RAG" },
  { from: "llm", to: "inkwell", why: "Dual-judge LLM essay feedback & burstiness tells" },
  { from: "cyber", to: "cissp", why: "Hands-on TLS/OWASP craft meets CISO risk governance" },
  { from: "networking", to: "cissp", why: "OSI & subnet architecture underpins security design" },

  // Freshman College Core: Ideas & Patterns (v2.0.0)
  { from: "algebra", to: "algorithms", why: "Log₂ halving & 2ⁿ exponential bounds" },
  { from: "algebra", to: "economics", why: "Supply/demand crossings & compounding" },
  { from: "systems", to: "algorithms", why: "CPU cache layout boosts asymptotic speed" },
  { from: "algorithms", to: "gameeng", why: "BFS/DFS graphs, spatial quadtrees & DP" },
  { from: "algorithms", to: "ml", why: "Graph backprop & efficient tensor search" },
  { from: "logic", to: "probstats", why: "Bayesian likelihood ratios & falsifiability" },
  { from: "logic", to: "cyber", why: "Boolean security guards & failure mode proofs" },
  { from: "logic", to: "agents", why: "Structured reasoning & ground-truth evals" },
  { from: "logic", to: "rhetoric", why: "Logical warrants connecting proofs to claims" },
  { from: "cogpsych", to: "rhetoric", why: "Chunking clarity & reader attention pacing" },
  { from: "cogpsych", to: "gamedesign", why: "Pacing flow channels & dopamine habits" },
  { from: "economics", to: "gamedesign", why: "Faucets, sinks & Tit-for-Tat multiplayer rules" },
  { from: "rhetoric", to: "inkwell", why: "Thesis, clarity cuts & burstiness flow into essays" },
  { from: "agents", to: "distiller", why: "Extraction pipelines turn raw readings into atomic SRS cards" },
  { from: "calculus", to: "deepdive", why: "Integrals & 1/ln(t) densities unlock Li(x) and Riemann zeros" },
  { from: "quantum", to: "deepdive", why: "Hermitian spectra mirror GUE spacing along the critical line" },
  { from: "logic", to: "decision", why: "Truth tables & causal soundness stress-test real claims" },
  { from: "economics", to: "decision", why: "Opportunity cost & incentives sharpen EV decisions" },
  { from: "calculus", to: "mathlab", why: "Derivatives & contours visualize live across 1D/2D canvases" },
  { from: "algebra", to: "mathlab", why: "Symbolic isolation & roots plot directly from equations" },
  { from: "rhetoric", to: "feynman", why: "Plain-language framing & clarity cuts anchor teach-backs" },
  { from: "cogpsych", to: "feynman", why: "Retrieval & self-explanation reveal hidden illusions of competence" },
  { from: "logic", to: "feynman", why: "Causal step-by-step rigor exposes hand-waving leaps" },
  { from: "physics", to: "astro", why: "Gravity, blackbody radiation & thermal balance govern orbits & stars" },
  { from: "calculus", to: "astro", why: "Inverse-square trajectories & time dilation integrals" },
  { from: "quantum", to: "astro", why: "Spectral absorption lines & core fusion tunneling" },
  { from: "physics", to: "music", why: "Standing waves, harmonics & room resonance acoustics" },
  { from: "algebra", to: "music", why: "Logarithmic decibels, octaves & Just frequency ratios" },
  { from: "algorithms", to: "music", why: "Euclid's GCD Bjorklund division powers world polyrhythms" },
  { from: "economics", to: "geopolitics", why: "Comparative advantage, tariffs & incentive games" },
  { from: "logic", to: "geopolitics", why: "Causal counterfactuals & alliance cascade dynamics" },
  { from: "geopolitics", to: "decision", why: "Historical pre-mortems & two-way vs one-way commitments" },
];

function nodePos(n: MapNode): { x: number; y: number } {
  return { x: COL_X[n.col], y: TOP_Y + n.row * ROW_STEP };
}

export function CurriculumMapModal({
  open,
  onClose,
  onLaunchFactory,
}: {
  open: boolean;
  onClose: () => void;
  onLaunchFactory: (factoryId: string) => void;
}) {
  const [track, setTrack] = useState<MapTrack>("all");
  const [selectedId, setSelectedId] = useState<string>("physics");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const nodeMap = useMemo(() => {
    const m = new Map<string, MapNode>();
    for (const n of MAP_NODES) m.set(n.id, n);
    return m;
  }, []);

  const focusNode = nodeMap.get(selectedId) || nodeMap.get("physics")!;

  const incomingEdges = useMemo(
    () => MAP_EDGES.filter((e) => e.to === focusNode.id),
    [focusNode.id]
  );
  const outgoingEdges = useMemo(
    () => MAP_EDGES.filter((e) => e.from === focusNode.id),
    [focusNode.id]
  );

  const neighborIds = useMemo(() => {
    const set = new Set<string>([focusNode.id]);
    for (const e of incomingEdges) set.add(e.from);
    for (const e of outgoingEdges) set.add(e.to);
    return set;
  }, [focusNode.id, incomingEdges, outgoingEdges]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="CogWorks Curriculum & Prerequisite Map"
    >
      <div
        data-curriculum-map-modal="true"
        className="flex h-[min(92vh,840px)] max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-700/90 bg-[#0a101d] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/80 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
              <GitFork className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">AI University Curriculum &amp; Prerequisite Map</h2>
              <p className="text-[11px] text-slate-400">
                Click any subject to trace what feeds into it and what it unlocks — double-click any active factory to jump straight in
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px]">
              {TRACKS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTrack(t.id)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    track === t.id ? "bg-indigo-500/25 text-indigo-200" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              aria-label="Close Learning Map"
              className="rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:border-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* SVG Graph Canvas */}
        <div className="min-h-0 flex-1 overflow-auto bg-[#070b14] p-3">
          <svg
            data-curriculum-map-svg="true"
            viewBox="0 0 1120 658"
            className="mx-auto block w-full min-w-[820px] select-none"
            role="img"
            aria-label="CogWorks prerequisite graph"
          >
            <defs>
              <marker id="map-arrow-in" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#22d3ee" />
              </marker>
              <marker id="map-arrow-out" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#f59e0b" />
              </marker>
            </defs>

            {/* Tier Columns Background + Headers */}
            {COL_HEADERS.map((ch) => {
              const x = COL_X[ch.col];
              return (
                <g key={ch.col} pointerEvents="none">
                  <rect
                    x={x - 8}
                    y={10}
                    width={NODE_W + 16}
                    height={636}
                    rx={14}
                    fill="#0d1424"
                    fillOpacity={0.55}
                    stroke="#1e293b"
                    strokeWidth={1}
                  />
                  <text x={x + 4} y={32} fill="#e2e8f0" fontSize={12.5} fontWeight={700}>
                    {ch.title}
                  </text>
                  <text x={x + 4} y={48} fill="#64748b" fontSize={10}>
                    {ch.subtitle}
                  </text>
                </g>
              );
            })}

            {/* Edges */}
            {MAP_EDGES.map((edge) => {
              const src = nodeMap.get(edge.from);
              const dst = nodeMap.get(edge.to);
              if (!src || !dst) return null;
              const p1 = nodePos(src);
              const p2 = nodePos(dst);
              const y1 = p1.y + NODE_H / 2;
              const y2 = p2.y + NODE_H / 2;
              let d = "";
              if (src.col < dst.col) {
                const x1 = p1.x + NODE_W;
                const x2 = p2.x;
                const dx = Math.max(40, (x2 - x1) * 0.48);
                d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
              } else if (src.col === dst.col) {
                const xRight = p1.x + NODE_W;
                const arcOffset = 28 + Math.min(20, Math.abs(y2 - y1) * 0.08);
                d = `M ${xRight} ${y1} C ${xRight + arcOffset} ${y1}, ${xRight + arcOffset} ${y2}, ${xRight} ${y2}`;
              } else {
                const x1 = p1.x;
                const x2 = p2.x + NODE_W;
                const dx = Math.max(40, (x1 - x2) * 0.48);
                d = `M ${x1} ${y1} C ${x1 - dx} ${y1}, ${x2 + dx} ${y2}, ${x2} ${y2}`;
              }

              const isIncoming = edge.to === focusNode.id;
              const isOutgoing = edge.from === focusNode.id;
              const inTrack = track === "all" || (src.tracks.includes(track) && dst.tracks.includes(track));

              let stroke = "#334155";
              let strokeOpacity = inTrack ? 0.28 : 0.08;
              let strokeWidth = 1.4;
              let markerEnd: string | undefined = undefined;

              if (isIncoming) {
                stroke = "#22d3ee";
                strokeOpacity = 0.95;
                strokeWidth = 2.4;
                markerEnd = "url(#map-arrow-in)";
              } else if (isOutgoing) {
                stroke = "#f59e0b";
                strokeOpacity = 0.95;
                strokeWidth = 2.4;
                markerEnd = "url(#map-arrow-out)";
              }

              return (
                <path
                  key={`${edge.from}->${edge.to}`}
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeOpacity={strokeOpacity}
                  strokeWidth={strokeWidth}
                  markerEnd={markerEnd}
                  pointerEvents="none"
                />
              );
            })}

            {/* Nodes */}
            {MAP_NODES.map((n) => {
              const { x, y } = nodePos(n);
              const isSelected = n.id === focusNode.id;
              const isHovered = hoveredId === n.id;
              const isNeighbor = neighborIds.has(n.id);
              const inTrack = track === "all" || n.tracks.includes(track);
              const isUpcoming = n.wing === "upcoming";
              const opacity = !inTrack && !isSelected && !isNeighbor ? 0.25 : 1;

              return (
                <g
                  key={n.id}
                  data-map-node={n.id}
                  transform={`translate(${x}, ${y})`}
                  opacity={opacity}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredId(n.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === n.id ? null : prev))}
                  onClick={() => setSelectedId(n.id)}
                  onDoubleClick={() => {
                    if (!isUpcoming) onLaunchFactory(n.id);
                  }}
                >
                  <rect
                    x={0}
                    y={0}
                    width={NODE_W}
                    height={NODE_H}
                    rx={12}
                    fill={isSelected ? "#162036" : isHovered ? "#111b30" : "#0b1120"}
                    stroke={isSelected ? "#f8fafc" : isHovered ? n.accent : isNeighbor ? n.accent : "#1e293b"}
                    strokeWidth={isSelected ? 2 : isHovered ? 1.8 : isNeighbor ? 1.6 : 1}
                    strokeDasharray={isUpcoming ? "4 3" : undefined}
                  />
                  {/* Left color stripe / dot */}
                  <circle cx={15} cy={17} r={4.5} fill={n.accent} />
                  <text x={27} y={20.5} fill={isUpcoming ? "#94a3b8" : "#f8fafc"} fontSize={12} fontWeight={700}>
                    {n.title}
                  </text>
                  <text x={27} y={36} fill={isUpcoming ? "#64748b" : "#94a3b8"} fontSize={10}>
                    {n.shortTag}
                  </text>
                  {(n.id === "algorithms" || n.id === "economics" || n.id === "rhetoric" || n.id === "cogpsych" || n.id === "logic") && (
                    <g transform={`translate(${NODE_W - 42}, 7)`}>
                      <rect width={35} height={15} rx={7} fill={n.accent} fillOpacity={0.22} stroke={n.accent} strokeOpacity={0.65} />
                      <text x={17.5} y={10.5} textAnchor="middle" fill="#f8fafc" fontSize={8.5} fontWeight={700}>
                        NEW
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom Inspector Strip */}
        <div
          data-curriculum-map-inspector="true"
          className="flex h-[136px] shrink-0 items-center justify-between gap-4 border-t border-slate-800 bg-slate-900/90 px-5 py-3 text-xs"
        >
          <div className="flex h-full min-w-0 flex-1 flex-col justify-center gap-2 overflow-y-auto pr-1">
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: focusNode.accent }} />
              <span className="shrink-0 text-sm font-bold text-white" data-inspector-title="true">{focusNode.title}</span>
              <span className="shrink-0 rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                {focusNode.wing === "upcoming" ? "Upcoming Roadmap Prereq" : focusNode.shortTag}
              </span>
              <span className="min-w-0 truncate text-slate-400" title={focusNode.summary}>
                — {focusNode.summary}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-cyan-300">Feeds Into Here:</span>
                {incomingEdges.length === 0 ? (
                  <span className="text-slate-500">Zero prerequisites — jump straight in</span>
                ) : (
                  incomingEdges.map((e) => {
                    const src = nodeMap.get(e.from);
                    if (!src) return null;
                    return (
                      <button
                        key={e.from}
                        onClick={() => setSelectedId(src.id)}
                        title={e.why}
                        className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-medium text-cyan-200 hover:bg-cyan-500/20"
                      >
                        {src.title}
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-amber-300">Unlocks:</span>
                {outgoingEdges.length === 0 ? (
                  <span className="text-slate-500">Capstone studio</span>
                ) : (
                  outgoingEdges.map((e) => {
                    const dst = nodeMap.get(e.to);
                    if (!dst) return null;
                    return (
                      <button
                        key={e.to}
                        onClick={() => setSelectedId(dst.id)}
                        title={e.why}
                        className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-medium text-amber-200 hover:bg-amber-500/20"
                      >
                        {dst.title}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {focusNode.wing === "upcoming" ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-slate-400">
                <Compass className="h-3.5 w-3.5" />
                Planned Prerequisite Node
              </span>
            ) : (
              <button
                onClick={() => onLaunchFactory(focusNode.id)}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
                style={{ backgroundColor: focusNode.accent }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Open {focusNode.title}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
