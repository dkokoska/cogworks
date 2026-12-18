import type { HubDomainFilter } from "./navigation";

export type FactoryWing = "forge" | "press" | "lore" | "missions";
export type LoreDomainId = Exclude<HubDomainFilter, "all">;
export type ForgeCategoryId = "tools" | "craft";
export type PressCategoryId = "editorial";
export type MissionCategoryId = "deep-dives" | "exams";

export interface TaxonomyGroup<TId extends string> {
  id: TId;
  label: string;
  switcherTitle: string;
  wing: FactoryWing;
  ids: string[];
}

export const FORGE_DISPLAY_ORDER: readonly string[] = [
  "distiller",
  "mathlab",
  "decision",
  "feynman",
];

export const PRESS_DISPLAY_ORDER: readonly string[] = [
  "inkwell",
  "scoop",
];

export const MISSIONS_DISPLAY_ORDER: readonly string[] = [
  "deepdive",
  "mcat",
  "chemqual",
  "cissp",
  "lsat",
];

export const APPLIED_CRAFT_IDS: ReadonlySet<string> = new Set();

export const FORGE_CATEGORY_GROUPS: TaxonomyGroup<ForgeCategoryId>[] = [
  {
    id: "tools",
    label: "Workbenches",
    switcherTitle: "Forge · Workbenches",
    wing: "forge",
    ids: ["distiller", "mathlab", "decision", "feynman"],
  },
];

export const PRESS_CATEGORY_GROUPS: TaxonomyGroup<PressCategoryId>[] = [
  {
    id: "editorial",
    label: "Writing & Publishing",
    switcherTitle: "Press · Writing & Publishing",
    wing: "press",
    ids: ["inkwell", "scoop"],
  },
];

export const MISSION_CATEGORY_GROUPS: TaxonomyGroup<MissionCategoryId>[] = [
  {
    id: "deep-dives",
    label: "Deep Dives",
    switcherTitle: "Missions · Deep Dives",
    wing: "missions",
    ids: ["deepdive"],
  },
  {
    id: "exams",
    label: "Exams & Certs",
    switcherTitle: "Missions · Exams & Certs",
    wing: "missions",
    ids: ["mcat", "chemqual", "cissp", "lsat"],
  },
];

export const LORE_DOMAIN_GROUPS: TaxonomyGroup<LoreDomainId>[] = [
  {
    id: "math",
    label: "Math",
    switcherTitle: "Lore · Mathematics",
    wing: "lore",
    ids: ["algebra", "geometry", "calculus", "linalg", "probstats", "diffeq", "infotheory", "networks", "topology"],
  },
  {
    id: "cs-cyber",
    label: "CS & Cyber",
    switcherTitle: "Lore · CS, Systems & Cyber",
    wing: "lore",
    ids: ["coding", "algorithms", "comporg", "systems", "networking", "cyber", "distsys", "gamedesign", "gameeng", "qcomp", "zkcrypto"],
  },
  {
    id: "ai-stack",
    label: "AI Stack",
    switcherTitle: "Lore · AI Stack",
    wing: "lore",
    ids: ["ml", "llm", "agents", "bayesian", "rlworld"],
  },
  {
    id: "physics-space",
    label: "Physics & Space",
    switcherTitle: "Lore · Physics & Space",
    wing: "lore",
    ids: ["physics", "geoscience", "em", "relativity", "astro", "quantum", "matfluid", "signals", "control", "architecture"],
  },
  {
    id: "chemistry",
    label: "Chem & Bio",
    switcherTitle: "Lore · Chem & Bio",
    wing: "lore",
    ids: ["genchem", "orgo", "pchem", "inorg", "analyt", "culinary", "cellbio", "molbio", "biochem", "physiology", "earthlife", "alife", "pharma"],
  },
  {
    id: "philosophy-mind",
    label: "Philosophy & Mind",
    switcherTitle: "Lore · Philosophy & Mind",
    wing: "lore",
    ids: ["systhink", "logic", "neuro", "cogpsych", "philosophy", "religion"],
  },
  {
    id: "society-arts",
    label: "Society & Arts",
    switcherTitle: "Lore · Society & Arts",
    wing: "lore",
    ids: ["socpub", "economics", "finlit", "quantfin", "geopolitics", "lawhist", "music", "lingart", "rhetoric", "design"],
  },
];

const FORGE_ID_SET = new Set<string>(FORGE_DISPLAY_ORDER);
const PRESS_ID_SET = new Set<string>(PRESS_DISPLAY_ORDER);
const MISSIONS_ID_SET = new Set<string>(MISSIONS_DISPLAY_ORDER);

const FACTORY_TO_LORE_DOMAIN = new Map<string, LoreDomainId>(
  LORE_DOMAIN_GROUPS.flatMap((g) => g.ids.map((id) => [id, g.id] as const))
);

const FACTORY_TO_FORGE_CAT = new Map<string, ForgeCategoryId>(
  FORGE_CATEGORY_GROUPS.flatMap((g) => g.ids.map((id) => [id, g.id] as const))
);

const FACTORY_TO_MISSION_CAT = new Map<string, MissionCategoryId>(
  MISSION_CATEGORY_GROUPS.flatMap((g) => g.ids.map((id) => [id, g.id] as const))
);

export function getFactoryWing(id: string, explicitWing?: FactoryWing): FactoryWing {
  if (explicitWing) return explicitWing;
  if (PRESS_ID_SET.has(id)) return "press";
  if (MISSIONS_ID_SET.has(id)) return "missions";
  if (FORGE_ID_SET.has(id)) return "forge";
  return "lore";
}

export function getLoreDomain(id: string): LoreDomainId {
  return FACTORY_TO_LORE_DOMAIN.get(id) || "math";
}

export function getForgeCategory(id: string): ForgeCategoryId {
  return FACTORY_TO_FORGE_CAT.get(id) || "tools";
}

export function getMissionCategory(id: string): MissionCategoryId {
  return FACTORY_TO_MISSION_CAT.get(id) || "exams";
}

export function hasCodexAndLabs(id: string, explicitWing?: FactoryWing): boolean {
  return getFactoryWing(id, explicitWing) === "lore";
}

export const FACTORY_META_MAP: Record<string, { name: string; accent: string }> = {
  orgo: { name: "Organic Chemistry", accent: "#10b981" },
  genchem: { name: "General & Physical Chemistry", accent: "#0ea5e9" },
  biochem: { name: "Biochemistry & Molecular Medicine", accent: "#8b5cf6" },
  culinary: { name: "Kitchen & Flavor Chemistry", accent: "#f97316" },
  quantum: { name: "Quantum Mechanics", accent: "#06b6d4" },
  cyber: { name: "Cybersecurity", accent: "#f59e0b" },
  ml: { name: "ML & Deep Learning Foundations", accent: "#ec4899" },
  llm: { name: "Transformers & LLMs", accent: "#6366f1" },
  agents: { name: "Agentic AI, RAG & Evals", accent: "#14b8a6" },
  cissp: { name: "CISSP Mastery Studio", accent: "#f59e0b" },
  mcat: { name: "MCAT Mastery Studio", accent: "#14b8a6" },
  lsat: { name: "LSAT Mastery Studio", accent: "#e11d48" },
  gamedesign: { name: "Game Design, Feel & UE5 Gameplay", accent: "#f43f5e" },
  gameeng: { name: "Game Engineering & UE5 Systems", accent: "#38bdf8" },
  linalg: { name: "Visual Linear Algebra & Vectors", accent: "#3b82f6" },
  probstats: { name: "Probability, Statistics & Monte Carlo", accent: "#a855f7" },
  networking: { name: "Networking & Internet Internals", accent: "#22c55e" },
  physics: { name: "Classical Physics & Thermodynamics", accent: "#eab308" },
  em: { name: "Electromagnetism, Circuits & Optics", accent: "#38bdf8" },
  relativity: { name: "Relativity, Spacetime & Particle Physics", accent: "#f472b6" },
  algebra: { name: "Visual Algebra, Ratios & Logarithms", accent: "#14b8a6" },
  calculus: { name: "Visual Calculus & Change", accent: "#6366f1" },
  systems: { name: "Systems, Memory & C++ Architecture", accent: "#06b6d4" },
  cellbio: { name: "Cell Biology & Genetics", accent: "#22c55e" },
  algorithms: { name: "Algorithms & Data Structures", accent: "#06b6d4" },
  economics: { name: "Economics & Game Theory", accent: "#eab308" },
  finlit: { name: "Financial Literacy, Markets & Equity Analysis", accent: "#22c55e" },
  systhink: { name: "Systems Thinking & Mental Models", accent: "#14b8a6" },
  rhetoric: { name: "Writing, Rhetoric & Argument Lab", accent: "#ec4899" },
  cogpsych: { name: "Cognitive Psych, Memory & Decision Science", accent: "#8b5cf6" },
  logic: { name: "Formal Logic, Causal Reasoning & Critical Thinking", accent: "#10b981" },
  music: { name: "Music Theory, Acoustics & Sound Synthesis", accent: "#d946ef" },
  astro: { name: "Astronomy, Orbits & Astrophysics", accent: "#818cf8" },
  geopolitics: { name: "History of Systems, Trade & Geopolitics", accent: "#fb923c" },
  religion: { name: "Comparative Religion & World Traditions", accent: "#fbbf24" },
  philosophy: { name: "Global Philosophy: Epistemology, Ethics & Mind", accent: "#c084fc" },
  physiology: { name: "Human Physiology & Organ Systems", accent: "#f43f5e" },
  neuro: { name: "Neuroscience & Brain Circuits", accent: "#06b6d4" },
  diffeq: { name: "Differential Equations, Chaos & Complex Systems", accent: "#f97316" },
  infotheory: { name: "Information Theory & Discrete Math", accent: "#10b981" },
  comporg: { name: "Digital Logic, Silicon & Computer Architecture", accent: "#818cf8" },
  earthlife: { name: "Evolution, Ecology & Earth Systems", accent: "#84cc16" },
  lawhist: { name: "World History, Law & Institutions", accent: "#f43f5e" },
  lingart: { name: "Linguistics, Language & Visual Architecture", accent: "#2dd4bf" },
  quantfin: { name: "Quantitative Finance & Accounting Mechanics", accent: "#10b981" },
  matfluid: { name: "Materials Science & Fluid/Aero Mechanics", accent: "#38bdf8" },
  distsys: { name: "Systems Design & Distributed Architecture", accent: "#a855f7" },
  analyt: { name: "Analytical Chemistry & Structure Elucidation", accent: "#ec4899" },
  alife: { name: "Artificial Life, Morphogenesis & Emergence", accent: "#34d399" },
  signals: { name: "Signal Processing, DSP & Acoustics", accent: "#22d3ee" },
  control: { name: "Control Theory, Cybernetics & Robotics", accent: "#f59e0b" },
  networks: { name: "Network Science, Percolation & Synchronization", accent: "#ec4899" },
  bayesian: { name: "Active Inference, Bayesian MCMC & Causal Discovery", accent: "#818cf8" },
  topology: { name: "Topology, Differential Geometry & Knot Theory", accent: "#c084fc" },
  qcomp: { name: "Quantum Computing, Circuits & Error Correction", accent: "#2dd4bf" },
  rlworld: { name: "Reinforcement Learning, Control Games & World Models", accent: "#f97316" },
  zkcrypto: { name: "Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices", accent: "#e879f9" },
  architecture: { name: "Architecture, Structures & Urban Systems", accent: "#fbbf24" },
  pharma: { name: "Pharmacology, Dosing & Immunology", accent: "#14b8a6" },
  design: { name: "Visual Design, Typography & Color Science", accent: "#f472b6" },
  geometry: { name: "Visual Geometry, Trigonometry & Spatial Intuition", accent: "#38bdf8" },
  coding: { name: "Programming Foundations & How Code Runs", accent: "#10b981" },
  geoscience: { name: "Earth Science, Geology & Weather Systems", accent: "#f97316" },
  inkwell: { name: "Inkwell Writing Studio", accent: "#8b5cf6" },
  scoop: { name: "Scoop Publishing Studio", accent: "#f59e0b" },
  socpub: { name: "Sociology, Behavior & Public Health", accent: "#06b6d4" },
  molbio: { name: "Molecular Genetics, Lab Methods & Microbiology", accent: "#14b8a6" },
  pchem: { name: "Physical Chemistry: Stat Mech, Quantum MOs & Dynamics", accent: "#f97316" },
  inorg: { name: "Inorganic, Symmetry & Organometallic Chemistry", accent: "#06b6d4" },
  chemqual: { name: "Chem PhD Quals & Oral Defense", accent: "#f97316" },
  deepdive: { name: "Target Deep Dive Zone", accent: "#06b6d4" },
  distiller: { name: "Source Distiller Studio", accent: "#14b8a6" },
  decision: { name: "Decision & Argument Forge", accent: "#f43f5e" },
  mathlab: { name: "Formula & Graph Workbench", accent: "#6366f1" },
  feynman: { name: "Feynman Teach-Back Studio", accent: "#10b981" },
};
