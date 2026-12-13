import type { HubDomainFilter } from "./navigation";

export type LoreDomainId = Exclude<HubDomainFilter, "all">;
export type WieldCategoryId = "research" | "solve" | "craft";

export interface TaxonomyGroup<TId extends string> {
  id: TId;
  label: string;
  switcherTitle: string;
  wing: "lore" | "wield";
  ids: string[];
}

export const WIELD_DISPLAY_ORDER: readonly string[] = [
  "deepdive",
  "distiller",
  "mathlab",
  "decision",
  "feynman",
  "inkwell",
  "cissp",
];

export const WIELD_CATEGORY_GROUPS: TaxonomyGroup<WieldCategoryId>[] = [
  {
    id: "research",
    label: "Research",
    switcherTitle: "Wield · Research",
    wing: "wield",
    ids: ["deepdive", "distiller"],
  },
  {
    id: "solve",
    label: "Solve & Decide",
    switcherTitle: "Wield · Solve & Decide",
    wing: "wield",
    ids: ["mathlab", "decision"],
  },
  {
    id: "craft",
    label: "Craft & Mastery",
    switcherTitle: "Wield · Craft & Mastery",
    wing: "wield",
    ids: ["feynman", "inkwell", "cissp"],
  },
];

export const LORE_DOMAIN_GROUPS: TaxonomyGroup<LoreDomainId>[] = [
  {
    id: "math",
    label: "Math",
    switcherTitle: "Lore · Mathematics",
    wing: "lore",
    ids: ["algebra", "calculus", "linalg", "probstats"],
  },
  {
    id: "cs-cyber",
    label: "CS & Cyber",
    switcherTitle: "Lore · CS, Systems & Cyber",
    wing: "lore",
    ids: ["algorithms", "systems", "networking", "cyber"],
  },
  {
    id: "ai-stack",
    label: "AI Stack",
    switcherTitle: "Lore · AI Stack",
    wing: "lore",
    ids: ["ml", "llm", "agents"],
  },
  {
    id: "game-dev",
    label: "Game Dev",
    switcherTitle: "Lore · Game Dev",
    wing: "lore",
    ids: ["gamedesign", "gameeng"],
  },
  {
    id: "physics-space",
    label: "Physics & Space",
    switcherTitle: "Lore · Physics & Space",
    wing: "lore",
    ids: ["physics", "em", "relativity", "astro", "quantum"],
  },
  {
    id: "chemistry",
    label: "Chem & Bio",
    switcherTitle: "Lore · Chem & Bio",
    wing: "lore",
    ids: ["genchem", "orgo", "cellbio", "biochem", "culinary"],
  },
  {
    id: "philosophy-mind",
    label: "Philosophy & Mind",
    switcherTitle: "Lore · Philosophy & Mind",
    wing: "lore",
    ids: ["logic", "cogpsych", "philosophy", "religion"],
  },
  {
    id: "society-arts",
    label: "Society & Arts",
    switcherTitle: "Lore · Society & Arts",
    wing: "lore",
    ids: ["economics", "geopolitics", "rhetoric", "music"],
  },
];

const WIELD_ID_SET = new Set<string>(WIELD_DISPLAY_ORDER);

const FACTORY_TO_LORE_DOMAIN = new Map<string, LoreDomainId>(
  LORE_DOMAIN_GROUPS.flatMap((g) => g.ids.map((id) => [id, g.id] as const))
);

const FACTORY_TO_WIELD_CAT = new Map<string, WieldCategoryId>(
  WIELD_CATEGORY_GROUPS.flatMap((g) => g.ids.map((id) => [id, g.id] as const))
);

export function getFactoryWing(id: string, explicitWing?: "lore" | "wield"): "lore" | "wield" {
  if (explicitWing) return explicitWing;
  return WIELD_ID_SET.has(id) ? "wield" : "lore";
}

export function getLoreDomain(id: string): LoreDomainId {
  return FACTORY_TO_LORE_DOMAIN.get(id) || "math";
}

export function getWieldCategory(id: string): WieldCategoryId {
  return FACTORY_TO_WIELD_CAT.get(id) || "craft";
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
  rhetoric: { name: "Writing, Rhetoric & Argument Lab", accent: "#ec4899" },
  cogpsych: { name: "Cognitive Psych, Memory & Decision Science", accent: "#8b5cf6" },
  logic: { name: "Formal Logic, Causal Reasoning & Critical Thinking", accent: "#10b981" },
  music: { name: "Music Theory, Acoustics & Sound Synthesis", accent: "#d946ef" },
  astro: { name: "Astronomy, Orbits & Astrophysics", accent: "#818cf8" },
  geopolitics: { name: "History of Systems, Trade & Geopolitics", accent: "#fb923c" },
  religion: { name: "Comparative Religion & World Traditions", accent: "#fbbf24" },
  philosophy: { name: "Global Philosophy: Epistemology, Ethics & Mind", accent: "#c084fc" },
};
