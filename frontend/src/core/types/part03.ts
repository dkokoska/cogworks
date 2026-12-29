import type { LoreUnit } from "./part01";
import type { SystemsLabAction } from "./part02";

export interface SystemsCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: SystemsLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    memory: { concept: string; spec: string; intuition: string }[];
    performance: { concept: string; spec: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface CellBioLabAction {
  tab: "overview" | "codex" | "labs" | "membrane-lab" | "atp-lab" | "punnett-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface CellBioCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: CellBioLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    cell: { concept: string; spec: string; intuition: string }[];
    genetics: { concept: string; spec: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

// ── Freshman College Core: Ideas & Patterns (v2.0.0) ──

export interface AlgorithmsLabAction {
  tab: "overview" | "codex" | "labs" | "bigo-lab" | "search-sort-lab" | "dp-tree-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface AlgorithmsCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: AlgorithmsLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    patterns: { concept: string; spec: string; intuition: string }[];
    complexity: { concept: string; spec: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface EconomicsLabAction {
  tab: "overview" | "codex" | "labs" | "market-lab" | "gametheory-lab" | "compound-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface EconomicsCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: EconomicsLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    micro: { concept: string; spec: string; intuition: string }[];
    strategy: { concept: string; spec: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface RhetoricLabAction {
  tab: "overview" | "codex" | "labs" | "argument-lab" | "clarity-lab" | "rhythm-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface RhetoricCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: RhetoricLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    structure: { concept: string; spec: string; intuition: string }[];
    craft: { concept: string; spec: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface CogPsychLabAction {
  tab: "overview" | "codex" | "labs" | "forgetting-lab" | "chunking-lab" | "bias-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface CogPsychCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: CogPsychLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    memory: { concept: string; spec: string; intuition: string }[];
    biases: { concept: string; spec: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface LogicLabAction {
  tab: "overview" | "codex" | "labs" | "truth-lab" | "simpson-lab" | "causal-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface LogicCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: LogicLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    formal: { concept: string; spec: string; intuition: string }[];
    causality: { concept: string; spec: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface MusicLabAction {
  tab: "overview" | "codex" | "labs" | "wave-lab" | "chord-lab" | "rhythm-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  wavePreset?: "sine" | "triangle" | "saw" | "square";
  semitones?: number;
  chordId?: "major" | "minor" | "dim" | "dom7" | "maj7" | "sus4";
  rhythmPreset?: "tresillo" | "3v4" | "bembe";
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface MusicCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: MusicLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    intervals: { name: string; ratio: string; cents: string; feel: string }[];
    chords: { chord: string; semitones: string; tension: string; use: string }[];
    acoustics: { concept: string; math: string; effect: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

export interface AstroLabAction {
  tab: "overview" | "codex" | "labs" | "orbit-lab" | "star-lab" | "cosmos-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  orbitPreset?: { mass_solar: number; semi_major_au: number; eccentricity: number };
  massSolar?: number;
  cosmosPreset?: { distance_mpc: number; bh_mass_solar: number; radius_ratio: number };
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface AstroCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: AstroLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    orbits: { law: string; eq: string; insight: string }[];
    stars: { type: string; temp: string; life: string; fate: string }[];
    cosmology: { concept: string; eq: string; note: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

export interface GeopoliticsLabAction {
  tab: "overview" | "codex" | "labs" | "trade-lab" | "empire-lab" | "deterrence-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  blockedPoints?: string[];
  tariffPct?: number;
  empirePreset?: { radius_scale: number; tax_rate_pct: number; frontier_threat: number };
  deterrencePreset?: "1914" | "1962" | "balanced";
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface GeopoliticsCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: GeopoliticsLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    chokepoints: { strait: string; share: string; detour: string }[];
    cycles: { era: string; trigger: string; lesson: string }[];
    strategy: { lever: string; role: string; cost: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

export interface ReligionLabAction {
  tab: "overview" | "codex" | "labs" | "lineage-lab" | "framework-lab" | "mindtech-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  eraYear?: number;
  focusTrunk?: string;
  dilemmaId?: string;
  traditions?: string[];
  mindtechPreset?: {
    mode?: "synchrony" | "mindtech";
    coupling_k?: number;
    breath_bpm?: number;
    ritual_cost?: number;
    free_rider_temptation?: number;
    attention_anchor?: number;
    practice_preset?: string;
  };
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface ReligionInfluencer {
  name: string;
  era: string;
  role: string;
}

export interface ReligionBookEntry {
  tier: string;
  title: string;
  author: string;
  year: string;
  difficulty: string;
  why_changed_field: string;
}

export interface ReligionLibraryBook {
  title: string;
  author: string;
  year: string;
  scope: string;
  tier: string;
  difficulty: string;
  why_changed_field: string;
}

export interface ReligionPhilosophyArena {
  id: string;
  title: string;
  core_formulation: string;
  pro_label: string;
  pro_case: string;
  pro_thinkers: string;
  con_label: string;
  con_case: string;
  con_thinkers: string;
  credence_pivot: string;
  key_books: string;
}

export interface ReligionCurriculum {
  factory_id: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: ReligionLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    traditions: {
      id: string;
      name: string;
      family: string;
      branches: string;
      core_text: string;
      goal: string;
      axiom: string;
      interactive?: boolean;
      root_tier?: "core" | "root";
      influencers?: ReligionInfluencer[];
      reading_ladder?: ReligionBookEntry[];
    }[];
    thinkers: { name: string; tradition: string; thesis: string; counter: string }[];
    library: ReligionLibraryBook[];
    philosophy_of_religion: ReligionPhilosophyArena[];
    mechanisms: { name: string; formula: string; role: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

export interface ReligionLineageResult {
  era_year: number;
  focus_trunk: string;
  visible_nodes: { id: string; label: string; year: number; trunk: string; parent: string | null; y: number; accent: string; summary: string }[];
  edges: { from: string; to: string; trunk: string; accent: string }[];
  syncretism_edges?: { from: string; to: string; label: string; accent: string }[];
  events: { id: string; year: number; title: string; trunk: string; driver: string; mechanism: string; branch_outcome: string }[];
  active_event: { id: string; year: number; title: string; trunk: string; driver: string; mechanism: string; branch_outcome: string } | null;
  active_branch_count: number;
}

export interface ReligionFrameworkResult {
  dilemma: {
    id: string;
    title: string;
    question: string;
    thinker_a: string;
    thesis_a: string;
    thinker_b: string;
    thesis_b: string;
    synthesis_tension: string;
  };
  compared: {
    id: string;
    name: string;
    family: string;
    accent: string;
    axes: {
      time_linearity: number;
      canon_centralization: number;
      transcendence: number;
      orthopraxy_weight: number;
      signaling_cost: number;
      communal_focus: number;
    };
    branches: string[];
    core_text: string;
    primary_goal: string;
    core_axiom: string;
    dilemma_axiom: string;
    dilemma_reasoning: string;
    dilemma_verdict: string;
  }[];
  axes_meta?: { key: string; label: string; low_label: string; high_label: string; description: string }[];
  all_traditions: { id: string; name: string; family: string; accent: string }[];
  all_dilemmas: { id: string; title: string }[];
}

export interface ReligionMindTechResult {
  mode: string;
  final_synchrony_r: number;
  r_trajectory: number[];
  agent_phases: number[];
  cooperation_stability: number;
  cooperation_regime: string;
  vagal_coherence: number;
  breath_hz: number;
  dmn_suppression: number;
  cognitive_clarity: number;
  preset_info: { name: string; tradition: string; mechanism: string; dmn_gain: number; clarity_bonus: number };
  insight: string;
}

export interface MathRuleStep {
  rule: string;
  detail: string;
  expression: string;
}

export interface MathAnalyzeResponse {
  raw: string;
  normalized_latex: string;
  parsed: boolean;
  kind: "function_def" | "equation" | "expression" | "calculus_diff" | "calculus_integral" | "symbolic_only";
  lhs: string | null;
  variables: string[];
  simplified: string | null;
  expanded: string | null;
  factored: string | null;
  derivatives: { variable: string; label: string; expr: string }[];
  integral: string | null;
  solutions: string[];
  steps: string[];
  rule_steps: MathRuleStep[];
  evaluated: { exact: string; numeric: string } | null;
  error: string | null;
  engine: string;
}

export interface MathNarrateResponse {
  formula: string;
  narration: string;
  model_used: string;
  used_local: boolean;
  verified_by_sympy: boolean;
}

// ── Target Deep Dive Zone & Source Distiller Studio (v2.1.0 Wields) ──

export interface DeepDiveWhyNowItem {
  title: string;
  badge: string;
  detail: string;
}

export interface DeepDiveTier {
  heading: string;
  summary: string;
  body: string;
}

export interface DeepDiveFormulaItem {
  label: string;
  latex: string;
  note: string;
}

export interface DeepDiveLoreLink {
  factory_id: string;
  tab: string;
  title: string;
  reason: string;
}

export interface DeepDiveMilestone {
  year: string;
  title: string;
  detail: string;
}

export interface DeepDiveNote {
  id: string;
  heading: string;
  source_label: string;
  body: string;
  takeaway: string;
  model_used: string;
  created_at: string;
}

export interface DeepDiveDossier {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  tagline: string;
  accent_color: string;
  is_builtin: boolean;
  has_riemann_lab: boolean;
  visualizer_kind?: string;
  why_now: DeepDiveWhyNowItem[];
  depth_ladder: {
    intuition: DeepDiveTier;
    college: DeepDiveTier;
    frontier: DeepDiveTier;
  };
  key_formulas: DeepDiveFormulaItem[];
  lore_links: DeepDiveLoreLink[];
  milestones: DeepDiveMilestone[];
  notes: DeepDiveNote[];
  created_at?: string | null;
  updated_at?: string | null;
}

export interface RiemannZetaPoint {
  t: number;
  mag: number;
  re: number;
  im: number;
  siegel_z: number;
}

export interface RiemannZetaResponse {
  t_min: number;
  t_max: number;
  sigma: number;
  on_critical_line: boolean;
  zeros_in_window: number[];
  zero_count: number;
  min_magnitude: number;
  min_magnitude_t: number;
  first_zero_magnitude: number;
  points: RiemannZetaPoint[];
}

export interface RiemannPrimePoint {
  x: number;
  pi_x: number;
  x_over_lnx: number;
  li_x: number;
  riemann_wave: number;
}

export interface RiemannPrimeResponse {
  x_max: number;
  num_zeros: number;
  prime_count: number;
  primes: number[];
  max_li_error: number;
  max_wave_error: number;
  rh_bound_at_max: number;
  series: RiemannPrimePoint[];
}

export interface DistillerFlashcard {
  topic: string;
  front: string;
  back: string;
  hint: string;
  formula_or_smiles: string;
  minted?: boolean;
  minted_factory_id?: string;
}

export interface DistillerBrief {
  id: number;
  title: string;
  source_type: string;
  source_label: string;
  target_factory_id: string;
  lens?: string;
  source_excerpt: string;
  summary: string;
  claims: string[];
  formulas: { label: string; latex: string }[];
  glossary: { term: string; definition: string }[];
  questions: string[];
  flashcards: DistillerFlashcard[];
  minted_count: number;
  sent_to_codex: boolean;
  sent_to_codex_chapter?: string;
  sent_to_deepdive_slug: string;
  sent_to_scoop_issue_id?: number;
  model_used: string;
  created_at?: string | null;
}

// ── Decision & Argument Forge & Formula Graph Workbench (v2.2.0 Wields) ──

export interface DecisionBiasItem {
  name: string;
  severity: "low" | "medium" | "high" | string;
  evidence: string;
  lore_factory_id: string;
  lore_tab: string;
  lore_title: string;
}

export interface DecisionPremortemItem {
  failure_mode: string;
  probability_pct: number;
  impact: string;
  mitigation: string;
}

export interface DecisionJournal {
  chosen_action?: string;
  reversal_trigger?: string;
  review_date?: string;
  outcome_notes?: string;
  outcome_rating?: string;
}

export interface DecisionEvScenarioInput {
  label: string;
  prob: number;
  payoff: number;
}

export interface DecisionEvOptionModel {
  label?: string;
  prior_pct?: number;
  evidence_lr?: number;
  regret_weight?: number;
  reversible?: boolean;
  scenarios?: DecisionEvScenarioInput[];
}

export interface DecisionEvModel {
  prior_pct?: number;
  evidence_lr?: number;
  regret_weight?: number;
  reversible?: boolean;
  sync_to_posterior?: boolean;
  unit_label?: "pts" | "$k" | "hrs" | string;
  scenarios?: DecisionEvScenarioInput[];
  compare_enabled?: boolean;
  option_a_label?: string;
  option_b_label?: string;
  option_b?: DecisionEvOptionModel;
}

export interface DecisionCase {
  id: number;
  slug: string;
  title: string;
  case_type: string;
  context_text: string;
  proposed_action: string;
  is_builtin: boolean;
  steelman: {
    for_case: string;
    against_case: string;
    crux: string;
  };
  biases: DecisionBiasItem[];
  premortem: DecisionPremortemItem[];
  base_rate: {
    reference_class: string;
    prior_pct: number;
    evidence_lr: number;
    notes: string;
  };
  verdict: string;
  confidence_pct: number;
  decision_status?: "open" | "decided" | "reviewed" | string;
  journal?: DecisionJournal;
  ev_model?: DecisionEvModel;
  model_used: string;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface DecisionEvResult {
  prior_pct: number;
  evidence_lr: number;
  prior_odds: number;
  posterior_odds: number;
  posterior_pct: number;
  reversible: boolean;
  door_type: string;
  expected_value: number;
  upside_contribution: number;
  downside_exposure: number;
  regret_adjusted_utility: number;
  stance: string;
  scenarios: {
    label: string;
    prob_pct: number;
    payoff: number;
    contribution: number;
  }[];
}

export interface PipelineLens1Systems {
  stocks?: string;
  delays?: string;
  archetype?: string;
  leverage_point?: string;
  ripples_1st?: string;
  ripples_2nd?: string;
  ripples_3rd?: string;
  notes?: string;
}

export interface PipelineLens2Biases {
  biases?: string[];
  causal_check?: string;
  falsifier?: string;
  notes?: string;
}

export interface PipelineLens3Steelman {
  for_case?: string;
  against_case?: string;
  crux?: string;
  premortem?: string;
  verdict?: string;
  notes?: string;
}

export interface PipelineLens4Feynman {
  plain_summary?: string;
  analogy?: string;
  jargon_stripped?: string;
  action_checklist?: string[];
  notes?: string;
}

export interface ThinkingPipelineDossier {
  id: number;
  slug: string;
  title: string;
  problem_statement: string;
  proposed_action: string;
  domain: string;
  is_builtin: boolean;
  current_step: number;
  status: "in_progress" | "completed" | string;
  lens1_systems: PipelineLens1Systems;
  lens2_biases: PipelineLens2Biases;
  lens3_steelman: PipelineLens3Steelman;
  lens4_feynman: PipelineLens4Feynman;
  model_used: string;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface MathLabPreset {
  id: string;
  title: string;
  formula: string;
  tag: string;
  x_min: number;
  x_max: number;
  y_min: number;
  y_max: number;
  note: string;
  params?: Record<string, number>;
  extra_formulas?: string[];
}

export interface MathLabParameterSpec {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
}

export interface MathLabExtraSeries {
  id: string;
  formula: string;
  label: string;
  points: { x: number; y: number | null }[];
  error?: string | null;
}

export interface MathLabPlotPayload {
  mode: "1d" | "2d" | "none";
  var_x: string | null;
  var_y: string | null;
  x_min: number;
  x_max: number;
  y_min: number;
  y_max: number;
  points: { x: number; y: number | null; dy: number | null }[];
  roots: { x: number; y: number }[];
  extrema: { x: number; y: number }[];
  grid_size: number;
  z_grid: (number | null)[][];
  z_min: number;
  z_max: number;
  vectors: { x: number; y: number; gx: number; gy: number }[];
  parameters?: MathLabParameterSpec[];
  extra_series?: MathLabExtraSeries[];
  intersections?: { x: number; y: number; label: string }[];
}

export interface MathLabPlotResult {
  analysis: MathAnalyzeResponse;
  plot: MathLabPlotPayload;
}

export interface MathLabWorksheet {
  id: number;
  title: string;
  formula: string;
  extra_formulas?: string[];
  params?: Record<string, number>;
  notes: string;
  x_min: number;
  x_max: number;
  y_min: number;
  y_max: number;
  created_at?: string | null;
}

// ── Feynman Teach-Back Studio (v2.3.0 Wield) ──

export interface FeynmanPersona {
  id: string;
  label: string;
  tagline: string;
  voice: string;
  accent: string;
}

export interface FeynmanConceptPrompt {
  id: string;
  concept_title: string;
  factory_id: string;
  tab: string;
  domain: string;
  nudge: string;
}

export interface FeynmanHandWavingItem {
  phrase: string;
  issue: string;
  probe: string;
}

export interface FeynmanLoreJump {
  factory_id: string;
  tab: string;
  title: string;
  reason: string;
}

export interface FeynmanAuditPayload {
  clarity_summary: string;
  what_landed: string[];
  hand_waving: FeynmanHandWavingItem[];
  hidden_assumptions: string[];
  follow_up_questions: string[];
  lore_jumps: FeynmanLoreJump[];
  next_challenge: string;
}

export interface FeynmanRevisionEntry {
  revision: number;
  persona: string;
  explanation: string;
  clarity_summary: string;
  hand_waving_count: number;
  created_at: string;
}

export interface FeynmanSession {
  id: number;
  slug: string;
  concept_title: string;
  source_factory_id: string;
  audience_persona: string;
  user_explanation: string;
  revision_count: number;
  audit: FeynmanAuditPayload;
  history: FeynmanRevisionEntry[];
  model_used: string;
  minted_srs_count?: number;
  sent_to_codex_chapter?: string;
  sent_to_inkwell_id?: number;
  is_builtin: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ConceptBridgeSynthesis {
  headline: string;
  shared_pattern: string;
  shared_formula: string;
  in_a: string;
  in_b: string;
  mini_challenge: string;
  model_used: string;
}

// ── Global Philosophy Studio (v2.7.0 Lore) ──

export interface PhilosophyLabAction {
  tab: "overview" | "codex" | "labs" | "intuition-lab" | "epistemology-lab" | "contract-mind-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  preset?: "mixed" | "utilitarian" | "kantian" | "buddhist";
  epiMode?: "trilemma_web" | "science_shift";
  architecture?: string;
  shockNodeId?: string;
  cmMode?: "veil" | "mind_freewill";
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

