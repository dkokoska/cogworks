import type { AgentTraceScenario, LoreUnit, MoleculeAnalysis } from "./part01";

export interface AgentsLabAction {
  tab: "overview" | "codex" | "labs" | "rag-lab" | "eval-lab" | "injection-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  ragPreset?: { query: string; mode: string; chunk_size: number; top_k: number };
  traceId?: string;
  evalPreset?: { variant_id: string; judge_bias_mode: string };
  atlasSection?: "rag" | "failures" | "evals" | "glossary";
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface AgentsCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: AgentsLabAction }[];
  }[];
  trace_scenarios: AgentTraceScenario[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    rag: { pattern: string; best_for: string; weakness: string }[];
    failures: { mode: string; signal: string; fix: string }[];
    evals: { anti_pattern: string; consequence: string; fix: string }[];
    glossary: { term: string; category: string; intuition: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

// ── General & Physical Chemistry ──

export interface GenChemVseprNode {
  label: string;
  angle_deg: number;
  dist: number;
  type: "atom" | "lone_pair";
  charge: string;
}

export interface GenChemVseprResult {
  id: string;
  formula: string;
  name: string;
  central: string;
  outer: string;
  bonding_pairs: number;
  lone_pairs: number;
  hybridization: string;
  electron_geometry: string;
  molecular_geometry: string;
  bond_angle: string;
  polar: boolean;
  dipole_note: string;
  nodes: GenChemVseprNode[];
}

export interface GenChemPhaseResult {
  substance: string;
  temp_c: number;
  temp_k: number;
  pressure_atm: number;
  phase: string;
  triple_point: { temp_c: number; pressure_atm: number };
  critical_point: { temp_c: number; pressure_atm: number };
  ideal_molar_volume_l: number | null;
  takeaway: string;
}

export interface GenChemTitrationResult {
  acid_id: string;
  acid_name: string;
  pka: number;
  base_ml: number;
  ph: number;
  equivalence_ml: number;
  equivalence_ph: number;
  zone: string;
  indicator_id: string;
  indicator_color: string;
  indicator_label: string;
  curve: { ml: number; ph: number }[];
  takeaway: string;
}

export interface GenChemEquilibriumResult {
  reaction_id: string;
  equation: string;
  temp_c: number;
  pressure_atm: number;
  k_eq: number;
  q_val: number;
  yield_pct: number;
  shift: string;
  takeaway: string;
}

export interface GenChemLabAction {
  tab: "overview" | "codex" | "labs" | "shape-lab" | "titration-lab" | "gas-lab" | "periodic-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  vseprId?: string;
  phasePreset?: { substance: string; temp_c: number; pressure_atm: number };
  titrationPreset?: { acid_id: string; base_ml: number; indicator_id: string };
  equilibPreset?: { reaction_id: string; temp_c: number; pressure_atm: number; add_reactant: boolean };
  atlasSection?: "vsepr" | "trends" | "glossary";
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface GenChemCurriculum {
  factory_id: string;
  title: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: GenChemLabAction }[];
  }[];
  vsepr_presets: string[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    vsepr: { formula: string; regions: string; shape: string; angle: string; polarity: string }[];
    trends: { trend: string; across: string; down: string; why: string }[];
    glossary: { term: string; category: string; intuition: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

// ── Biochemistry & Molecular Medicine ──

export interface BiochemPresetMolecule {
  id: string;
  name: string;
  smiles: string;
  class: string;
  note: string;
}

export interface BiochemKineticsResult {
  vmax: number;
  km: number;
  inhibitor_type: string;
  inhibitor_conc: number;
  ki: number;
  vmax_app: number;
  km_app: number;
  curve: { s: number; v_baseline: number; v_inhibited: number }[];
  takeaway: string;
}

export interface BiochemTranslateResult {
  dna: string;
  mrna: string;
  wild_type_dna: string;
  wild_type_protein: string;
  protein: string;
  residues: { codon: string; dna_codon: string; aa3: string; aa1: string; changed: string }[];
  classification: string;
  changed_count: number;
  takeaway: string;
  presets: { id: string; name: string; dna: string }[];
}

export interface BiochemMoleculeResult extends MoleculeAnalysis {
  smiles?: string;
  preset_name: string;
  drug_class: string;
  bio_note: string;
  lipinski_checks: { rule: string; value: string; pass: boolean }[];
  lipinski_violations: number;
  oral_druglike: boolean;
  bbb_permeable: boolean;
  bbb_note: string;
}

export interface BiochemLabAction {
  tab: "overview" | "codex" | "labs" | "enzyme-lab" | "codon-lab" | "fold-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  kineticsPreset?: { vmax: number; km: number; inhibitor_type: string; inhibitor_conc: number; ki: number };
  mutationPreset?: string;
  smiles?: string;
  atlasSection?: "amino" | "bioenergetics" | "glossary";
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface BiochemCurriculum {
  factory_id: string;
  title: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: BiochemLabAction }[];
  }[];
  presets: BiochemPresetMolecule[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    amino: { group: string; examples: string; role: string }[];
    bioenergetics: { pathway: string; yield: string; intuition: string }[];
    glossary: { term: string; category: string; intuition: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

// ── Kitchen & Flavor Chemistry ──

export interface CulinaryFlavorPreset {
  id: string;
  name: string;
  smiles: string;
  receptor: string;
  pairings: string;
  note: string;
}

export interface CulinaryMaillardResult {
  temp_c: number;
  moisture_pct: number;
  ph: number;
  minutes: number;
  effective_surface_c: number;
  maillard_score: number;
  caramel_score: number;
  char_risk: number;
  crust_hex: string;
  status: string;
  compounds: { name: string; level: number }[];
  takeaway: string;
}

export interface CulinaryEmulsionResult {
  oil_pct: number;
  emulsifier_level: number;
  shear_energy: number;
  droplet_um: number;
  stability_pct: number;
  viscosity_score: number;
  state: string;
  droplets: { cx: number; cy: number; r: number }[];
  takeaway: string;
}

export interface CulinaryFlavorResult extends MoleculeAnalysis {
  smiles?: string;
  preset_name: string;
  receptor: string;
  pairings: string;
  culinary_note: string;
  solubility_profile: string;
  volatility_profile: string;
}

export interface CulinaryLabAction {
  tab: "overview" | "codex" | "labs" | "heat-lab" | "flavor-lab" | "steak-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  maillardPreset?: { temp_c: number; moisture_pct: number; ph: number; minutes: number };
  emulsionPreset?: { oil_pct: number; emulsifier_level: number; shear_energy: number };
  smiles?: string;
  atlasSection?: "temps" | "pairings" | "glossary";
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface CulinaryCurriculum {
  factory_id: string;
  title: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: CulinaryLabAction }[];
  }[];
  presets: CulinaryFlavorPreset[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    temps: { temp: string; event: string; chemistry: string }[];
    pairings: { pair: string; why: string }[];
    glossary: { term: string; category: string; intuition: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

// ── Server Control ──

export interface ServerHealthResponse {
  status: string;
  app: string;
  version: string;
  pid: number;
  boot_id: string;
  started_at: string;
  uptime_sec: number;
}

export interface ServerStatusResponse {
  status: string;
  app: string;
  version: string;
  pid: number;
  boot_id: string;
  started_at: string;
  uptime_sec: number;
  port: number;
  lan_url: string;
  python_version: string;
  platform: string;
  manage_script_available: boolean;
  supports_restart: boolean;
  supports_stop?: boolean;
  manager_mode?: string;
  last_control_action: {
    action: string;
    port: number;
    requested_at: string;
    previous_pid: number;
    previous_boot_id: string;
  } | null;
}

export interface ServerLogsResponse {
  stdout: string[];
  stderr: string[];
  stdout_path: string;
  stderr_path: string;
}

export interface ServerActionResponse {
  ok: boolean;
  action: "restart" | "rebuild" | "stop";
  port: number;
  previous_boot_id: string;
  previous_pid: number;
  message: string;
}

// ── CISSP Mastery Studio Types ───────────────────────────────────────────────

export interface CisspDomain {
  id: string;
  code: string;
  number: number;
  title: string;
  weight_pct: number;
  accent: string;
  tagline: string;
  manager_mantra: string;
  key_topics: string[];
}

export interface CisspDilemma {
  id: string;
  domain_id: string;
  title: string;
  keyword: string;
  prompt: string;
  options: string[];
  coach_prompt: string;
}

export interface CisspCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  domains: CisspDomain[];
  dilemmas: CisspDilemma[];
  kerberos_steps: { step: number; from: string; to: string; message: string; detail: string; exam_trap: string }[];
  ir_steps: { phase: number; name: string; focus: string }[];
  crypto_matrix: { algorithm: string; type: string; key_bits: string; use_case: string; exam_trap: string }[];
  soc_audits: { report: string; focus: string; audience: string; trap: string }[];
  sdlc_testing: { method: string; visibility: string; timing: string; strength: string }[];
  glossary: { term: string; domain: string; definition: string }[];
  question_bank_summary: { total: number; by_domain: Record<string, number> };
  srs_count: number;
}

export interface CisspCatQuestion {
  id: string;
  domain_id: string;
  domain_code: string;
  domain_title: string;
  difficulty: string;
  question_type: string;
  stem: string;
  options: string[];
}

export interface CisspCatHistoryItem {
  question_id: string;
  domain_id: string;
  difficulty: string;
  b_param: number;
  question_type: string;
  stem: string;
  options: string[];
  selected_index: number;
  correct_index: number;
  is_correct: boolean;
  manager_lens: string;
  trap_analysis: string;
  explanation: string;
}

export interface CisspCatAttempt {
  id: number;
  mode: string;
  domain_filter: string;
  strict_no_backtrack: boolean;
  status: string;
  target_min_q: number;
  target_max_q: number;
  questions_answered: number;
  correct_count: number;
  theta: number;
  se_theta: number;
  scaled_score: number;
  domain_stats: Record<string, { answered: number; correct: number }>;
  history: CisspCatHistoryItem[];
  next_question: CisspCatQuestion | null;
  created_at: string;
  completed_at: string | null;
}

export interface CisspCatAnswerResponse {
  attempt: CisspCatAttempt;
  review: {
    question_id: string;
    is_correct: boolean;
    correct_index: number;
    selected_index: number;
    manager_lens: string;
    trap_analysis: string;
    explanation: string;
  };
}

export interface CisspReadinessDomain {
  domain_id: string;
  code: string;
  number: number;
  title: string;
  weight_pct: number;
  accent: string;
  answered: number;
  correct: number;
  accuracy_pct: number | null;
  srs_mastered: number;
  srs_total: number;
  readiness_pct: number;
}

export interface CisspReadinessResponse {
  readiness_score: number;
  passing_threshold: number;
  weighted_readiness_pct: number;
  total_cat_sessions: number;
  completed_cat_sessions: number;
  total_questions_answered: number;
  overall_accuracy_pct: number;
  domains: CisspReadinessDomain[];
  weakest_domains: CisspReadinessDomain[];
  attempts: CisspCatAttempt[];
}

export interface CisspDilemmaCheckResult {
  dilemma_id: string;
  correct: boolean;
  correct_index: number;
  selected_archetype: string;
  option_archetypes: string[];
  priority_ladder: string[];
  debrief: string;
}

export interface CisspRiskBcpResult {
  sle: number;
  ale_before: number;
  ale_after: number;
  gross_benefit: number;
  safeguard_annual_cost: number;
  net_annual_roi: number;
  worth_implementing: boolean;
  roi_verdict: string;
  mtd_hours: number;
  rto_hours: number;
  wrt_hours: number;
  total_recovery_hours: number;
  mtd_slack_hours: number;
  mtd_valid: boolean;
  mtd_status: string;
  rpo_hours: number;
  recommended_site: string;
  site_rationale: string;
  recommended_backup: string;
}

export interface CisspSecurityModelResult {
  model: string;
  focus: string;
  action: string;
  subject_label: string;
  object_label: string;
  allowed: boolean;
  governing_rule: string;
  reason: string;
  exam_tip: string;
}

export interface CisspAiScenarioResult {
  domain_id: string;
  domain_code: string;
  domain_title: string;
  difficulty: string;
  question_type: string;
  stem: string;
  options: string[];
  correct_index: number;
  manager_lens: string;
  trap_analysis: string;
  explanation: string;
  model_used: string;
}

// ── Game Design, Feel & UE5 Gameplay Types ────────────────────────────────────

export interface GameDesignLabAction {
  tab: "overview" | "codex" | "labs" | "feel-lab" | "economy-lab" | "pacing-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  feelPreset?: "dead" | "celeste" | "floaty" | "souls";
  economySection?: "combat" | "loot" | "xp";
  atlasSection?: "feel" | "gas" | "glossary";
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface GameDesignCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: GameDesignLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    feel_tuning: { lever: string; sweet_spot: string; ue5_hook: string; why: string }[];
    gas_stacking: { concept: string; rule: string; trap: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface GameDesignFeelResult {
  peak_height_px: number;
  time_to_apex_s: number;
  fall_time_s: number;
  total_airtime_s: number;
  snappiness_score: number;
  forgiveness_score: number;
  impact_score: number;
  juice_score: number;
  feel_profile: string;
  ue5_equivalents: {
    GravityScale: number;
    FallGravityScale: number;
    JumpZVelocity: number;
    AirControl: number;
    CoyoteGraceSec: number;
    HitstopTimeDilation: number;
  };
  takeaway: string;
}

export interface GameDesignEconomyResult {
  raw_dps: number;
  effective_dps: number;
  effective_hp: number;
  ttk_seconds: number;
  buff_multiplier: number;
  stacking_mode: string;
  armor_mitigation_pct: number;
  armor_curve: { armor: number; mitigation_pct: number; effective_dps: number; ttk_s: number }[];
  loot_stats: {
    pure_mean: number;
    pure_p95: number;
    pure_max: number;
    pity_mean: number;
    pity_p95: number;
    pity_max: number;
    histogram: { band: string; pure_rng: number; with_pity: number }[];
  };
  xp_curve: string;
  xp_levels: { level: number; xp_required: number }[];
  takeaway: string;
}

// ── Game Engineering & UE5 Systems Types ──────────────────────────────────────

export interface GameEngLabAction {
  tab: "overview" | "codex" | "labs" | "ai-lab" | "world-net-lab" | "quadtree-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  algo?: "bfs" | "dijkstra" | "astar";
  focusStealth?: boolean;
  procgenAlgo?: "cellular_caves" | "bsp_dungeon" | "perlin_biomes";
  netMode?: "naive" | "prediction_reconciliation" | "lag_comp_rewind";
  pingMs?: number;
  atlasSection?: "ue5" | "vectors" | "glossary";
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface GameEngCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: GameEngLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    ue5_patterns: { system: string; pattern: string; use_when: string }[];
    vector_cheats: { math: string; meaning: string; game_use: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface GameEngPathResult {
  algorithm: "bfs" | "dijkstra" | "astar";
  heuristic: string;
  width: number;
  height: number;
  found: boolean;
  visited_order: [number, number][];
  path: [number, number][];
  nodes_explored: number;
  path_steps: number;
  total_cost: number;
  mud_crossed: number;
  takeaway: string;
}

export interface GameEngProcgenResult {
  algorithm: "cellular_caves" | "bsp_dungeon" | "perlin_biomes";
  seed: number;
  width: number;
  height: number;
  grid: number[][];
  metrics: Record<string, number>;
  legend: { code: number; label: string; color: string }[];
  takeaway: string;
}

export interface GameEngNetcodeResult {
  mode: "naive" | "prediction_reconciliation" | "lag_comp_rewind";
  ping_ms: number;
  jitter_ms: number;
  packet_loss_pct: number;
  delay_ticks: number;
  avg_error: number;
  max_error: number;
  desync_offset_units: number;
  hit_without_rewind: boolean;
  hit_with_rewind: boolean;
  snapshots: { tick: number; client_x: number; server_x: number; remote_interp_x: number; error: number; dropped: boolean }[];
  takeaway: string;
}

export interface CodexNoteItem {
  id: number;
  factory_id: string;
  chapter_id: string;
  source_type: "deep_dive" | "material" | "manual";
  lens: string;
  heading: string;
  body: string;
  callout_kind?: string;
  callout_title?: string;
  callout_body?: string;
  model_used?: string;
  created_at?: string | null;
}

// ── Visual Linear Algebra & Vectors ──

export interface LinalgLabAction {
  tab: "overview" | "codex" | "labs" | "matrix-lab" | "dot-lab" | "svd-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface LinalgCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: LinalgLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    transforms: { name: string; matrix: string; det: string; meaning: string }[];
    eigen: { concept: string; rule: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

// ── Probability, Statistics & Monte Carlo ──

export interface ProbStatsLabAction {
  tab: "overview" | "codex" | "labs" | "bayes-lab" | "clt-lab" | "montecarlo-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface ProbStatsCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: ProbStatsLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    bayes: { concept: string; formula: string; intuition: string }[];
    distributions: { name: string; domain: string; mean_var: string; when: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

// ── Networking & Internet Internals ──

export interface NetworkingLabAction {
  tab: "overview" | "codex" | "labs" | "handshake-lab" | "dns-lab" | "subnet-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface NetworkingCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: NetworkingLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    layers: { layer: string; unit: string; examples: string; job: string }[];
    ports: { port: string; service: string; note: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

// ── Classical Physics & Thermodynamics ──

export interface PhysicsLabAction {
  tab: "overview" | "codex" | "labs" | "projectile-lab" | "mechanics-lab" | "waves-lab" | "thermo-lab" | "em-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface PhysicsMechanicsResult {
  mode: "collision" | "incline" | "coaster";
  mass_kg?: number;
  incline_deg?: number;
  weight_n?: number;
  f_parallel_n?: number;
  normal_n?: number;
  f_static_max_n?: number;
  f_kinetic_n?: number;
  slips?: boolean;
  net_force_n?: number;
  accel_ms2?: number;
  critical_slip_deg?: number;
  start_height_m?: number;
  total_energy_j?: number;
  max_speed_ms?: number;
  points?: { idx: number; x_pct: number; height_m: number; speed_ms: number; pe_j: number; ke_j: number }[];
  m1_kg?: number;
  m2_kg?: number;
  v1_initial?: number;
  v2_initial?: number;
  restitution?: number;
  p_initial?: number;
  p_final?: number;
  v1_final?: number;
  v2_final?: number;
  ke_initial_j?: number;
  ke_final_j?: number;
  ke_lost_pct?: number;
  impulse_ns?: number;
  regime?: string;
  intuition: string;
}

export interface PhysicsEmBasicsResult {
  voltage_v: number;
  r1_ohm: number;
  r2_ohm: number;
  circuit_mode: "series" | "parallel";
  r_eq_ohm: number;
  i_total_a: number;
  i1_a: number;
  i2_a: number;
  power_w: number;
  b_tesla: number;
  coil_speed_rpm: number;
  peak_emf_v: number;
  intuition: string;
}

export interface PhysicsCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: PhysicsLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    mechanics: { name: string; formula: string; intuition: string }[];
    thermo: { name: string; formula: string; intuition: string }[];
    waves_em: { name: string; formula: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
    experiments?: { name: string; year: string; breakthrough: string }[];
    thinkers?: { name: string; era: string; contribution: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

// ── Phase A Prerequisites: Algebra, Calculus, Systems, CellBio ──

export interface AlgebraLabAction {
  tab: "overview" | "codex" | "labs" | "balance-lab" | "exp-log-lab" | "parabola-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface AlgebraCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: AlgebraLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    linear_exp: { concept: string; rule: string; intuition: string }[];
    logs: { concept: string; rule: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface CalculusLabAction {
  tab: "overview" | "codex" | "labs" | "slope-lab" | "area-lab" | "gradient-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface CalculusCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: CalculusLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    rules: { concept: string; rule: string; intuition: string }[];
    integrals: { concept: string; rule: string; intuition: string }[];
    glossary: { term: string; category: string; definition: string }[];
  };
  glossary: { term: string; category: string; definition: string }[];
}

export interface SystemsLabAction {
  tab: "overview" | "codex" | "labs" | "memory-lab" | "cache-lab" | "gc-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

