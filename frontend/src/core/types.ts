export interface SuiteMeta {
  id: string;
  name: string;
  tagline: string;
  version: string;
}

export interface FactoryInfo {
  id: string;
  name: string;
  subtitle: string;
  domain: string;
  description: string;
  accent_color: string;
  icon: string;
  wing?: "lore" | "forge" | "press" | "missions";
  status: "active" | "roadmap";
  tags: string[];
  highlights: string[];
  has_playbook: boolean;
  has_portable: boolean;
  metrics: Record<string, number | string>;
}

export interface SrsSummary {
  total_cards: number;
  due_now: number;
  new_count: number;
  learning_count: number;
  mastered_count: number;
  mastery_pct: number;
  total_reviews: number;
  streak_days: number;
  by_unit: Record<string, { total: number; due: number; mastered: number }>;
}

export interface SuiteInfoResponse {
  suite: SuiteMeta;
  summary: SrsSummary;
  factories: FactoryInfo[];
}

export interface SrsCard {
  id: string;
  factory_id: string;
  unit_id: string;
  topic: string;
  difficulty: string;
  card_type: string;
  front: string;
  back: string;
  hint: string;
  formula_or_smiles: string;
  ease_factor: number;
  fsrs_stability?: number;
  fsrs_difficulty?: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
  state: string;
  is_due: boolean;
  due_at: string | null;
  last_reviewed_at: string | null;
  next_intervals: Record<string, string>;
}

export interface AiSettings {
  provider_mode: "ollama" | "hybrid" | "gemini";
  ollama_url: string;
  ollama_model: string;
  gemini_model: string;
  has_gemini_key: boolean;
  gemini_key_hint: string;
  learning_mode_default: boolean;
}

export interface AiStatusResponse {
  provider_mode: string;
  ollama_reachable: boolean;
  ollama_url: string;
  ollama_model: string;
  ollama_model_installed: boolean;
  ollama_models: string[];
  ollama_error: string;
  gemini_configured: boolean;
  gemini_model: string;
}

export interface SrsSettings {
  scheduler: "fsrs" | "sm2";
  desired_retention: number;
}

export interface LibrarySearchHit {
  doc_id: string;
  kind: string;
  factory_id: string;
  factory_name: string;
  ref_id: string;
  title: string;
  snippet: string;
  score: number;
  tab: string;
}

export interface LibrarySearchResponse {
  query: string;
  mode_used: string;
  total: number;
  results: LibrarySearchHit[];
}

export type TutorCitation = LibrarySearchHit;

export interface MistakeReplayResponse {
  total: number;
  drill_mistakes: {
    id: number;
    factory_id: string;
    factory_name: string;
    drill_type: string;
    topic: string;
    prompt: string;
    user_answer: string;
    score: number;
    created_at: string | null;
  }[];
  lapsed_cards: SrsCard[];
}

export interface TutorChatMessage {
  id?: number;
  role: "user" | "assistant";
  content: string;
  model_used?: string;
  citations?: TutorCitation[];
  created_at?: string | null;
}

export interface AudioBriefingTurn {
  speaker: "Host" | "Athena";
  text: string;
}

export interface AudioBriefingResponse {
  factory_id: string;
  title: string;
  turns: AudioBriefingTurn[];
  model_used: string;
}

export interface SavedTutorDiscussion {
  id: number;
  factory_id: string;
  factory_name?: string;
  context_key: string;
  title: string;
  topic: string;
  summary_preview: string;
  message_count: number;
  messages: TutorChatMessage[];
  created_at: string | null;
  updated_at: string | null;
}

export interface RubricGradeResult {
  score: number;
  verdict: string;
  criteria_scores: { criterion: string; met: boolean }[];
  strengths: string[];
  gaps: string[];
  next_step: string;
  model_answer: string;
  model_used: string;
}

export interface CustomDrillQuestion {
  unit_title: string;
  topic: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  hint: string;
  model_used: string;
}

export interface OrgoUnit {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
  key_concepts: string[];
  estimated_minutes: number;
}

export interface OrgoPresetMolecule {
  id: string;
  name: string;
  smiles: string;
  unit_id: string;
  tag: string;
  note: string;
}

export interface OrgoLabAction {
  tab: "overview" | "codex" | "labs" | "reaction-lab" | "spectroscopy" | "physorg-lab" | "retro-lab" | "drills" | "atlas";
  codexUnitId?: string;
  subtab?: "mechanisms" | "simulator";
  mechanismId?: string;
  stepIdx?: number;
  smiles?: string;
  mysteryId?: string;
  unitId?: string;
  labId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
  snePreset?: {
    substrate: string;
    reagent: string;
    solvent: string;
    temperature: string;
  };
}

export interface OrgoLabStep {
  id: string;
  title: string;
  instruction: string;
  intuition: string;
  takeaway: string;
  action?: OrgoLabAction;
}

export interface OrgoGuidedLab {
  id: string;
  unit_id: string;
  title: string;
  difficulty: string;
  duration_min: number;
  goal: string;
  steps: OrgoLabStep[];
}

export interface OrgoEnergyPoint {
  label: string;
  energy: number;
  type: "reactant" | "ts" | "intermediate" | "product";
}

export interface OrgoMechanismStep {
  step_num: number;
  title: string;
  reactants_label: string;
  products_label: string;
  nucleophile: string;
  electrophile: string;
  electron_flow: string;
  intuition: string;
  arrow: {
    from_label: string;
    to_label: string;
    bond_break: string;
  };
  energy_index: number;
}

export interface OrgoMechanism {
  id: string;
  unit_id: string;
  title: string;
  category: string;
  overall_equation: string;
  rate_law: string;
  stereochemistry: string;
  regiochemistry: string;
  solvent_note: string;
  energy_profile: OrgoEnergyPoint[];
  steps: OrgoMechanismStep[];
}

export interface OrgoIrPeak {
  wavenumber: number;
  intensity: string;
  shape: string;
  assignment: string;
  clue: string;
}

export interface OrgoNmrPeak {
  ppm: number;
  integration: number;
  multiplicity: string;
  j_hz: number;
  assignment: string;
  clue: string;
}

export interface OrgoSpecMystery {
  id: string;
  title: string;
  difficulty: string;
  formula: string;
  mw: number;
  ihd: number;
  ir_peaks: OrgoIrPeak[];
  nmr_peaks: OrgoNmrPeak[];
  candidates: { id: string; name: string; smiles: string }[];
  correct_id: string;
  hints: string[];
  walkthrough: string;
}

export interface OrgoRubricChallenge {
  id: string;
  unit_id: string;
  topic: string;
  prompt: string;
  rubric_criteria: string[];
  model_answer: string;
  hint: string;
}

export interface OrgoQuizQuestion {
  id: string;
  unit_id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface OrgoCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: OrgoUnit[];
  presets: OrgoPresetMolecule[];
  labs: OrgoGuidedLab[];
  mechanisms: OrgoMechanism[];
  spectroscopy: OrgoSpecMystery[];
  atlas: {
    pka_ladder: { acid: string; formula: string; pka: number; conj_base: string; ario: string; color: string }[];
    ir_bands: { range: string; shape: string; group: string; note: string }[];
    nmr_zones: { zone: string; group: string; note: string }[];
    eas_directors: { group: string; effect: string; directs: string; reason: string }[];
    carbonyl_ladder: { rank: number; family: string; leaving_group: string; reactivity: string }[];
  };
  glossary: { term: string; category: string; intuition: string; action?: OrgoLabAction }[];
  rubric_challenges: OrgoRubricChallenge[];
  quiz_questions: OrgoQuizQuestion[];
}

export interface MoleculeAnalysis {
  input_smiles: string;
  canonical_smiles: string;
  formula: string;
  mw: number;
  ihd: number;
  clogp: number;
  tpsa: number;
  hbd: number;
  hba: number;
  rotatable_bonds: number;
  ring_count: number;
  aromatic_rings: number;
  heavy_atoms: number;
  chiral_centers: { atom_index: number; symbol: string; label: string }[];
  ez_bonds: { begin_atom: number; end_atom: number; config: string }[];
  functional_groups: { name: string; count: number; note: string }[];
  svg: string;
}

export interface SneSimulationResult {
  inputs: {
    substrate: string;
    reagent: string;
    solvent: string;
    temperature: string;
  };
  percentages: {
    SN2: number;
    SN1: number;
    E2: number;
    E1: number;
  };
  major_pathway: string;
  rate_law: string;
  stereochemistry: string;
  regiochemistry: string;
  rules: string[];
}

// ── Quantum Mechanics Types ───────────────────────────────────────────────────
export interface QuantumLabAction {
  tab: "overview" | "codex" | "labs" | "wave-lab" | "circuit-lab" | "double-slit" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: "gates" | "dirac" | "scaling" | "glossary";
  wavePreset?: { n: number; width_nm: number; mix_n2: number; phase_rad: number };
  tunnelPreset?: { energy_ev: number; barrier_ev: number; width_nm: number };
  blochGates?: string[];
  circuitPresetId?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface QuantumCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: OrgoUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: QuantumLabAction }[];
  }[];
  circuit_presets: { id: string; name: string; tag: string; description: string; ops: { gate: string; target: number; control?: number }[] }[];
  atlas: {
    gates: { gate: string; matrix: string; bloch: string; effect: string }[];
    dirac: { notation: string; meaning: string; math: string }[];
    scaling: { system: string; formula: string; spacing: string; ground: string }[];
  };
  glossary: { term: string; category: string; intuition: string; action?: QuantumLabAction }[];
  rubric_challenges: OrgoRubricChallenge[];
  quiz_questions: OrgoQuizQuestion[];
}

export interface QuantumWaveResult {
  n: number;
  mix_n2: number | null;
  phase_rad: number;
  width_nm: number;
  energy_ev: number;
  energy_levels: { n: number; energy_ev: number }[];
  nodes: number | null;
  integral_check: number;
  mean_x_nm: number;
  delta_x_nm: number;
  points: { x: number; psi_real: number; psi_imag: number; prob: number }[];
}

export interface QuantumTunnelResult {
  energy_ev: number;
  barrier_ev: number;
  width_nm: number;
  regime: string;
  kappa_nm_inv: number;
  transmission: number;
  transmission_pct: number;
  reflection: number;
  reflection_pct: number;
  envelope: { x: number; psi: number }[];
}

export interface QuantumBlochResult {
  gates: string[];
  alpha: { real: number; imag: number; text: string };
  beta: { real: number; imag: number; text: string };
  ket_display: string;
  bloch: { x: number; y: number; z: number; theta_deg: number; phi_deg: number };
  probabilities: { "0": number; "1": number };
  counts: { "0": number; "1": number };
}

export interface QuantumCircuitResult {
  ops: { gate: string; target: number; control?: number }[];
  amplitudes: { basis: string; prob: number; pct: number; real: number; imag: number; text: string; phase_deg: number; shots: number }[];
  purity: number;
  entangled: boolean;
  classification: string;
}

// ── Cybersecurity Types ───────────────────────────────────────────────────────
export interface CyberLabAction {
  tab: "overview" | "codex" | "labs" | "crypto-lab" | "defense-bench" | "packet-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  atlasSection?: "crypto" | "headers" | "mitre" | "glossary";
  jwtScenario?: string;
  owaspId?: string;
  socId?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface CyberCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: OrgoUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: CyberLabAction }[];
  }[];
  tls_steps: { step: number; title: string; direction: string; summary: string; intuition: string }[];
  owasp_challenges: { id: string; title: string; cwe: string; language: string; vulnerable_code: string; attack_payload: string; patches: string[]; correct_index: number; explanation: string }[];
  soc_scenarios: { id: string; title: string; severity: string; tactics: string[]; correct_tactic: string; containments: string[]; correct_containment: number; logs: { ts: string; src: string; msg: string; ioc: boolean }[]; debrief: string }[];
  atlas: {
    crypto_matrix: { need: string; choose: string; avoid: string }[];
    headers: { header: string; value: string; protects: string }[];
    mitre_flow: { tactic: string; signal: string; defense: string }[];
  };
  glossary: { term: string; category: string; intuition: string; action?: CyberLabAction }[];
  rubric_challenges: OrgoRubricChallenge[];
  quiz_questions: OrgoQuizQuestion[];
}

export interface JwtInspectResult {
  scenario: string;
  token: string;
  valid: boolean;
  signature_verified: boolean;
  header: Record<string, any>;
  payload: Record<string, any>;
  findings: { severity: string; detail: string }[];
  remediation: string;
}

export interface HashAnalyzeResult {
  length: number;
  charset_pool: number;
  entropy_bits: number;
  strength_tier: string;
  common_dictionary_hit: boolean;
  sha256_unsalted: string;
  pbkdf2_100k_salted: string;
  salt_used: string;
  recommendation: string;
}

export interface TlsEvaluateResult {
  score: number;
  grade: string;
  forward_secrecy: boolean;
  issues: { control: string; risk: string; msg: string }[];
}

// ── Inkwell Writing Lab Types ─────────────────────────────────────────────────
export interface InkwellRubric {
  id: string;
  name: string;
  rubric_type: string;
  scoring_mode: string;
  total_points: number;
  grade_level: string;
  description: string;
  criteria: { name: string; max_points: number; weight: number; description: string; levels?: { label: string; points: number; description: string }[] }[];
  is_builtin: boolean;
  created_at?: string;
}

export interface InkwellAssignment {
  id: number;
  name: string;
  rubric_id: string;
  rubric_name?: string;
  grade_level: string;
  class_period: string;
  due_date: string;
  prompt_text: string;
  is_archived?: boolean;
  submission_count?: number;
  avg_score?: number | null;
  ai_flagged_count?: number;
  weakest_criterion?: string;
  weakest_criterion_pct?: number | null;
  grade_distribution?: Record<string, number>;
  period_breakdown?: { period: string; count: number; avg_score: number }[];
  created_at?: string;
}

export interface InkwellAiStylometrics {
  word_count: number;
  reading_grade_level: number;
  avg_sentence_length: number;
  sentence_length_std: number;
  burstiness_label: string;
  vocab_diversity: number;
  ai_phrase_hits: string[];
  grade_mismatch_note?: string;
}

export interface InkwellAiCheck {
  risk_level: string;
  score: number;
  summary: string;
  signals: string[];
  flagged_excerpts?: string[];
  verification_questions: string[];
  stylometrics: InkwellAiStylometrics;
}

export interface InkwellDualJudgeCriterionDiff {
  name: string;
  max_points: number;
  local_score: number;
  cloud_score: number;
  diff_pct: number;
  flagged: boolean;
  local_feedback?: string;
  cloud_feedback?: string;
}

export interface InkwellDualJudgeReport {
  local_model: string;
  cloud_model: string;
  local_overall_pct: number;
  cloud_overall_pct: number;
  overall_diff_pct: number;
  needs_review: boolean;
  flagged_count: number;
  criteria_diffs: InkwellDualJudgeCriterionDiff[];
  generated_at?: string;
}

export interface InkwellSubmission {
  id: number;
  title: string;
  student_name: string;
  canvas_student_id?: string;
  class_period: string;
  assignment_id: number | null;
  assignment_name: string;
  parent_submission_id?: number | null;
  grade_level: string;
  rubric_id: string;
  rubric_name: string;
  prompt_text?: string;
  essay_text?: string;
  word_count: number;
  overall_score: number;
  earned_points: number;
  max_points: number;
  scoring_mode: string;
  letter_grade: string;
  summary: string;
  criteria_scores?: { name: string; weight: number; max_points: number; score: number; level_label: string; feedback: string }[];
  strengths?: string[];
  improvements?: string[];
  line_edits?: { original: string; suggestion: string; reason: string }[];
  sample_rewrite?: string;
  ai_risk_level: string;
  ai_risk_score: number;
  ai_check?: InkwellAiCheck;
  dual_judge?: InkwellDualJudgeReport | null;
  teacher_notes: string;
  is_reviewed: boolean;
  model_used: string;
  created_at: string;
}

export interface InkwellInsightsResponse {
  scope: string;
  scope_label: string;
  rubric_name?: string;
  scoring_mode?: string;
  max_points?: number;
  submission_count: number;
  avg_score: number;
  avg_earned_points?: number | null;
  bottom25_avg?: number | null;
  top25_avg?: number | null;
  ai_flagged_count: number;
  weakest_criterion: string;
  weakest_criterion_pct: number | null;
  criteria_averages: { name: string; avg_pct: number; max_points?: number }[];
  grade_distribution: Record<string, number>;
  distribution?: { label: string; min_pct: number; max_pct: number; count: number; zone: "bottom25" | "middle" | "top25" }[];
  rubric_breakdown?: { name: string; avg_pct: number; avg_score: number; max_points: number; gap_pct?: number }[];
  error_breakdown?: {
    category: string;
    count: number;
    pct: number;
    color?: string;
    suggestion?: string;
    examples: { student_name?: string; original: string; suggestion: string; reason: string }[];
  }[];
  timeline?: { date: string; count: number; avg_score: number; ai_flagged_count: number }[];
  dual_judge_rollup?: {
    calibrated_count: number;
    total_submissions?: number;
    flagged_count: number;
    agreement_rate_pct?: number;
    avg_local_pct?: number;
    avg_cloud_pct?: number;
    avg_signed_bias_pct?: number;
    avg_abs_diff_pct: number;
    criteria_bias: {
      name: string;
      calibrated_count?: number;
      avg_local_pct?: number;
      avg_cloud_pct?: number;
      avg_signed_bias_pct?: number;
      avg_abs_diff_pct: number;
      flagged_count: number;
    }[];
  } | null;
  available_periods?: string[];
  available_students?: string[];
}

export interface InkwellLessonPlanItem {
  topic: string;
  summary: string;
  bullets?: string[];
}

export interface InkwellLessonPlanResponse {
  scope_label?: string;
  focus_criterion: string;
  focus_on: (InkwellLessonPlanItem | string)[];
  spend_less_time_on: (InkwellLessonPlanItem | string)[];
  plan_markdown: string;
  model_used: string;
  generated_at?: string;
}

export interface InkwellCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: OrgoUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: any }[];
  }[];
  atlas: {
    moves: { move: string; template: string; why: string }[];
    transitions: { function: string; weak: string; strong: string }[];
    fallacies: { fallacy: string; spot: string; fix: string }[];
  };
  glossary: { term: string; category: string; intuition: string; action?: any }[];
  sample_draft: { title: string; grade_level: string; prompt_text: string; essay_text: string };
}

// ── ML Foundations Types ──────────────────────────────────────────────────────
export interface MlOptimizerResult {
  surface: string;
  optimizer: string;
  lr: number;
  steps: number;
  diverged: boolean;
  initial_loss: number;
  final_loss: number;
  trajectory: { step: number; x: number; y: number; loss: number }[];
  takeaway: string;
}

export interface MlBackpropResult {
  activation: string;
  depth: number;
  init_scale: number;
  residual: boolean;
  status: string;
  early_grad_norm: number;
  layers: { layer: number; activation_norm: number; grad_norm: number }[];
  takeaway: string;
}

export interface MlBiasVarianceResult {
  degree: number;
  reg_lambda: number;
  noise: number;
  train_mse: number;
  val_mse: number;
  regime: string;
  train_points: { x: number; y: number }[];
  val_points: { x: number; y: number }[];
  true_curve: { x: number; y: number }[];
  fit_curve: { x: number; y: number }[];
  takeaway: string;
}

export interface MlThresholdResult {
  threshold: number;
  prevalence: number;
  separation: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  precision: number;
  recall: number;
  f1: number;
  accuracy: number;
  fpr: number;
  roc_auc: number;
  pr_auc: number;
  roc_curve: { fpr: number; tpr: number }[];
  pr_curve: { recall: number; precision: number }[];
  takeaway: string;
}

export interface MlLabAction {
  tab: "overview" | "codex" | "labs" | "opt-lab" | "gen-lab" | "nn-playground" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  optimizerPreset?: { surface: string; optimizer: string; lr: number };
  backpropPreset?: { activation: string; depth: number; init_scale: number; residual: boolean };
  bvPreset?: { degree: number; reg_lambda: number; noise: number };
  threshPreset?: { threshold: number; prevalence: number; separation: number };
  atlasSection?: "optimizers" | "activations" | "metrics" | "glossary";
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface LoreUnit {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  duration_min: number;
  accent: string;
  description: string;
  key_concepts: string[];
}

export interface MlCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: MlLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    optimizers: { name: string; update: string; strength: string; pitfall: string }[];
    activations: { name: string; formula: string; max_deriv: string; use_case: string }[];
    metrics: { metric: string; formula: string; when: string }[];
    glossary: { term: string; category: string; intuition: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

// ── Transformers & LLMs Types ─────────────────────────────────────────────────
export interface LlmAttentionResult {
  tokens: string[];
  head_mode: string;
  causal_mask: boolean;
  temperature: number;
  d_k: number;
  matrix: number[][];
  row_entropies: number[];
  top_links: { query_idx: number; query_token: string; target_idx: number; target_token: string; weight: number }[];
  takeaway: string;
}

export interface LlmSamplingResult {
  preset: string;
  temperature: number;
  top_k: number;
  top_p: number;
  repeat_penalty: number;
  active_count: number;
  entropy_bits: number;
  candidates: { token: string; raw_logit: number; adj_logit: number; base_prob: number; final_prob: number; kept: boolean; is_repeat: boolean }[];
  takeaway: string;
}

export interface LlmVramResult {
  params_b: number;
  context_len: number;
  weight_quant: string;
  kv_quant: string;
  lora_rank: number;
  weights_gb: number;
  kv_cache_gb: number;
  kv_per_1k_gb: number;
  activations_gb: number;
  lora_gb: number;
  total_gb: number;
  fits_tiers: { "8gb_gpu": boolean; "16gb_gpu": boolean; "24gb_gpu": boolean; "48gb_gpu": boolean };
  takeaway: string;
}

export interface LlmEmbeddingResult {
  query_word: string;
  points: { word: string; x: number; y: number; group: string; cosine_sim: number; is_query: boolean }[];
  analogy: {
    a: string;
    b: string;
    c: string;
    result_word: string;
    result_similarity: number;
    top_candidates: { word: string; cosine_sim: number }[];
  };
  takeaway: string;
}

export interface LlmLabAction {
  tab: "overview" | "codex" | "labs" | "attn-lab" | "samp-lab" | "bpe-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  headMode?: string;
  causalMask?: boolean;
  queryWord?: string;
  samplingPreset?: { preset: string; temperature: number; top_k: number; top_p: number; repeat_penalty?: number };
  vramPreset?: { params_b: number; context_len: number; weight_quant: string; kv_quant: string; lora_rank?: number };
  atlasSection?: "quant" | "decoding" | "glossary";
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface LlmCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: LlmLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  atlas: {
    quant: { format: string; bytes_per_param: string; "8b_size": string; notes: string }[];
    decoding: { knob: string; typical: string; effect: string }[];
    glossary: { term: string; category: string; intuition: string }[];
  };
  glossary: { term: string; category: string; intuition: string }[];
}

// ── Agentic AI, RAG & Evals Types ─────────────────────────────────────────────
export interface AgentsRagResult {
  query: string;
  mode: string;
  chunk_size: number;
  overlap: number;
  top_k: number;
  total_chunks: number;
  relevant_total: number;
  hits_in_k: number;
  recall_at_k: number;
  mrr: number;
  lost_in_middle_warning: boolean;
  results: {
    rank: number;
    chunk_id: string;
    doc_title: string;
    text: string;
    bm25_score: number;
    dense_score: number;
    rrf_score: number;
    relevant: boolean;
  }[];
  takeaway: string;
}

export interface AgentTraceScenario {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  failure_mode: string;
  symptom: string;
  trace_steps: string[];
  question: string;
  options: string[];
  correct_index: number;
  debrief: string;
  defense_pattern: string;
}

export interface AgentsEvalResult {
  variant_id: string;
  judge_bias_mode: string;
  total_cases: number;
  true_pass_rate: number;
  judge_score: number;
  bias_gap: number;
  avg_latency_ms: number;
  cases: { id: string; task: string; true_pass: boolean; judge_pass: boolean; discrepancy: boolean }[];
  takeaway: string;
}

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

export interface PhilosophyThoughtExperimentChoice {
  id: string;
  label: string;
  weights: Record<string, number>;
}

export interface PhilosophyThoughtExperiment {
  id: string;
  title: string;
  origin: string;
  prompt: string;
  question: string;
  choices: PhilosophyThoughtExperimentChoice[];
}

export interface PhilosophyLineageNode {
  id: string;
  year: number;
  name: string;
  stream: string;
  summary: string;
}

export interface PhilosophyThinker {
  id: string;
  name: string;
  era: string;
  tradition: string;
  core_idea: string;
  prompt: string;
}

export interface PhilosophyBook {
  id: string;
  title: string;
  author: string;
  category: string;
  thinker_id: string;
  why: string;
}

export interface PhilosophyOpenProblem {
  id: string;
  title: string;
  question: string;
  philpapers_baseline: string;
  pro_thesis: string;
  con_thesis: string;
  east_west_parallel: string;
  related_thinkers: string[];
  default_credence: number;
}

export interface PhilosophyCurriculum {
  factory_id: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    difficulty: string;
    duration_min: number;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: PhilosophyLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  thought_experiments: PhilosophyThoughtExperiment[];
  lineage_nodes: PhilosophyLineageNode[];
  lineage_edges: { from: string; to: string; kind: string }[];
  thinkers: PhilosophyThinker[];
  library: PhilosophyBook[];
  open_problems: PhilosophyOpenProblem[];
}

export interface PhilosophySchoolAlignment {
  id: string;
  name: string;
  tradition: string;
  accent: string;
  summary: string;
  alignment_pct: number;
}

export interface PhilosophyEquilibriumTension {
  id: string;
  title: string;
  severity: string;
  explanation: string;
  reconciliation: string;
}

export interface PhilosophyEquilibriumResult {
  equilibrium_score: number;
  tension_count: number;
  selected: Record<string, string>;
  top_school: PhilosophySchoolAlignment;
  runner_up: PhilosophySchoolAlignment;
  schools: PhilosophySchoolAlignment[];
  tensions: PhilosophyEquilibriumTension[];
  east_west_bridge: string;
}

export interface PhilosophyEpistemologyResult {
  mode: "trilemma_web" | "science_shift";
  architecture?: string;
  architecture_title?: string;
  trilemma_horn?: string;
  gettier_risk?: string;
  shock_node_id?: string;
  mean_confidence?: number;
  total_web_strain?: number;
  nodes?: {
    id: string;
    label: string;
    layer: string;
    x: number;
    y: number;
    before_conf: number;
    after_conf: number;
    drop: number;
    distance_from_shock: number;
  }[];
  edges?: { source: string; target: string }[];
  east_west_note?: string;
  epochs?: {
    epoch: number;
    bayesian_posterior_pct: number;
    kuhnian_crisis_pct: number;
    cumulative_anomalies: number;
    popper_status: string;
    kuhn_phase: string;
  }[];
  popper_falsified_epoch?: number | null;
  kuhnian_shift_epoch?: number | null;
  final_bayesian_pct?: number;
  lakatos_belt_strain?: number;
  synthesis?: string;
}

export interface PhilosophyContractMindResult {
  mode: "veil" | "mind_freewill";
  winner?: {
    id: string;
    name: string;
    accent: string;
    quintiles: number[];
    floor_q1: number;
    mean_welfare: number;
    gini: number;
    veil_score: number;
    rationale: string;
  };
  contracts?: {
    id: string;
    name: string;
    accent: string;
    quintiles: number[];
    floor_q1: number;
    mean_welfare: number;
    gini: number;
    veil_score: number;
    rationale: string;
  }[];
  quintile_labels?: string[];
  sen_capabilities_floor?: number;
  ubuntu_solidarity_index?: number;
  expected_utility_rawls?: number;
  expected_utility_harsanyi?: number;
  critique?: string;
  top_theory?: { id: string; name: string; fit_pct: number; summary: string };
  theories?: { id: string; name: string; fit_pct: number; summary: string }[];
  entities?: {
    id: string;
    name: string;
    agency_score: number;
    phenomenal_prob: number;
    moral_patiency: number;
    verdict: string;
  }[];
  bridge_note?: string;
}

// ── Electromagnetism, Circuits & Optics (v2.8.0 Lore) ──

export interface EmLabAction {
  tab: "overview" | "codex" | "labs" | "field-lab" | "circuit-lab" | "optics-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  preset?: "dipole" | "like_repel" | "custom";
  circuitMode?: "circuit_rc" | "faraday";
  opticsMode?: "snell" | "lens" | "thin_film";
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface EmCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: EmLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  thinkers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  experiments: { name: string; breakthrough: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface EmFieldResult {
  preset: string;
  charges: { id: string; x: number; y: number; q_uc: number }[];
  grid: { x: number; y: number; ux: number; uy: number; mag: number; potential: number }[];
  test_probe: { x: number; y: number; ex: number; ey: number; e_mag: number; potential_v: number };
  net_charge_uc: number;
  gauss_flux_nm2_c: number;
  intuition: string;
}

export interface EmCircuitResult {
  mode: "circuit_rc" | "faraday";
  topology?: "series" | "parallel";
  voltage_v?: number;
  r_eq_ohm?: number;
  i_dc_a?: number;
  power_w?: number;
  tau_ms?: number;
  rlc_resonant_hz?: number;
  rlc_impedance_ohm?: number;
  xl_ohm?: number;
  xc_ohm?: number;
  rc_curve?: { t_tau: number; t_ms: number; vc_v: number }[];
  b_tesla?: number;
  coil_turns?: number;
  rpm?: number;
  freq_hz?: number;
  peak_flux_wb?: number;
  peak_emf_v?: number;
  rms_emf_v?: number;
  waveform?: { deg: number; flux_wb: number; emf_v: number }[];
  intuition: string;
}

export interface EmOpticsResult {
  mode: "snell" | "lens" | "thin_film";
  n1?: number;
  n2?: number;
  incident_deg?: number;
  refracted_deg?: number;
  critical_deg?: number | null;
  total_internal_reflection?: boolean;
  focal_length_cm?: number;
  object_dist_cm?: number;
  image_dist_cm?: number;
  magnification?: number;
  is_real?: boolean;
  is_inverted?: boolean;
  verdict?: string;
  film_thickness_nm?: number;
  film_n?: number;
  optimal_quarter_wave_nm?: number;
  spectrum?: { band: string; wavelength_nm: number; reflectance_pct: number }[];
  intuition: string;
}

// ── Relativity, Spacetime & Particle Physics (v2.8.0 Lore) ──

export interface RelativityLabAction {
  tab: "overview" | "codex" | "labs" | "spacetime-lab" | "gravity-lab" | "particles-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  beta?: number;
  altitudeKm?: number;
  reactionId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface RelativityCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: RelativityLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  thinkers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  experiments: { name: string; breakthrough: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  binding_curve: { isotope: string; a: number; mev_per_nucleon: number }[];
  reactions: { id: string; name: string; equation: string; kind: string; q_mev: number; mass_defect_pct: number; mev_per_kg_equiv: string; summary: string }[];
  standard_model: { symbol: string; name: string; family: string; charge: string; spin: string; mass: string; role: string }[];
}

export interface RelativitySpacetimeResult {
  beta: number;
  speed_km_s: number;
  gamma: number;
  axes_tilt_deg: number;
  proper_length_m: number;
  contracted_length_m: number;
  earth_roundtrip_yr: number;
  traveler_roundtrip_yr: number;
  age_gap_yr: number;
  doppler_approach: number;
  doppler_recede: number;
  kinetic_energy_mc2: number;
  momentum_mc: number;
  turnaround_x_ly: number;
  simultaneity_outbound_earth_yr: number;
  simultaneity_inbound_earth_yr: number;
  intuition: string;
}

export interface RelativityGravityResult {
  orbital_altitude_km: number;
  orbital_speed_km_s: number;
  sr_clock_drift_us_day: number;
  gr_clock_drift_us_day: number;
  net_clock_drift_us_day: number;
  uncorrected_nav_error_km_day: number;
  mass_solar: number;
  schwarzschild_km: number;
  impact_b_rs: number;
  deflection_deg: number;
  deflection_arcsec: number;
  gravitational_redshift_z: number;
  intuition: string;
}

export interface RelativityParticlesResult {
  reaction: { id: string; name: string; equation: string; kind: string; q_mev: number; mass_defect_pct: number; mev_per_kg_equiv: string; summary: string };
  half_life_s: number;
  initial_nuclei: number;
  elapsed_s: number;
  remaining_at_elapsed: number;
  remaining_pct: number;
  decay_curve: { t_s: number; remaining: number }[];
  binding_curve: { isotope: string; a: number; mev_per_nucleon: number }[];
  standard_model: { symbol: string; name: string; family: string; charge: string; spin: string; mass: string; role: string }[];
  intuition: string;
}

// ── MCAT Mastery Studio (v2.9.0 Missions) ──

export interface McatSection {
  id: "cpbs" | "cars" | "bbls" | "psbb" | string;
  code: string;
  title: string;
  weight_pct: number;
  summary: string;
  linked_factories: string[];
  color: string;
}

export interface McatPassage {
  id: string;
  section_id: string;
  title: string;
  text: string;
}

export interface McatQuestionPublic {
  id: string;
  section_id: string;
  section_code: string;
  section_title: string;
  passage_id?: string | null;
  passage_title?: string | null;
  passage_text?: string | null;
  difficulty: string;
  topic: string;
  stem: string;
  options: string[];
  linked_factory: string;
  linked_tab?: string;
  linked_chapter?: string;
}

export interface McatCarsQuestionPublic {
  id: string;
  skill: "Comprehension" | "Within-Text" | "Beyond-Text" | string;
  stem: string;
  options: string[];
  correct_index: number;
  explanation: string;
  trap_pattern: string;
}

export interface McatCarsPassage {
  id: string;
  title: string;
  discipline: string;
  read_time_min: number;
  paragraphs: string[];
  main_idea: string;
  author_tone: string;
  questions: McatCarsQuestionPublic[];
}

export interface McatAminoAcid {
  code3: string;
  code1: string;
  name: string;
  category: string;
  pka_side: number | null;
  charge_ph74: string;
  mcat_clue: string;
}

export interface McatEquation {
  name: string;
  formula: string;
  section_id: string;
  linked_factory: string;
  linked_tab?: string;
  linked_chapter?: string;
  trap: string;
}

export interface McatMentalMathDrill {
  id: string;
  category: string;
  target_sec: number;
  prompt: string;
  options: string[];
  shortcut_steps: string;
}

export interface McatMmiCase {
  id: string;
  title: string;
  pillar_focus: string[];
  station_prompt: string;
  key_stakeholders: string[];
  expected_elements: string[];
  red_flags: string[];
  model_framework: string;
}

export interface McatMentalMathCheckResult {
  drill_id: string;
  is_correct: boolean;
  correct_index: number;
  shortcut_steps: string;
  target_sec: number;
}

export interface McatMmiEvalResult {
  case_id: string;
  score_100: number;
  band: string;
  pillars_covered: string[];
  strengths: string[];
  missing_elements: string[];
  coaching_note: string;
  model_framework: string;
  ai_enriched: boolean;
}

export interface McatGeneratedPassage {
  section_id: string;
  title: string;
  passage_text: string;
  data_table: { headers: string[]; rows: string[][] };
  questions: {
    id: string;
    stem: string;
    options: string[];
    correct_index: number;
    explanation: string;
    trap_note: string;
  }[];
  ai_generated: boolean;
}

export interface McatCurriculum {
  sections: McatSection[];
  passages: McatPassage[];
  cars_passages: McatCarsPassage[];
  amino_acids: McatAminoAcid[];
  equations: McatEquation[];
  mental_math_drills?: McatMentalMathDrill[];
  mmi_cases?: McatMmiCase[];
  question_count: number;
  srs_count: number;
}

export interface McatHistoryEntry {
  question_id: string;
  section_id: string;
  topic: string;
  difficulty: string;
  stem: string;
  options: string[];
  selected_index: number;
  correct_index: number;
  is_correct: boolean;
  trap_note: string;
  explanation: string;
  linked_factory: string;
  linked_tab?: string;
  linked_chapter?: string;
}

export interface McatExamAttempt {
  id: number;
  mode: string;
  section_filter: string;
  status: string;
  target_questions: number;
  questions_answered: number;
  correct_count: number;
  scaled_total: number;
  percentile: number;
  section_scores: Record<string, number>;
  history: McatHistoryEntry[];
  next_question?: McatQuestionPublic | null;
  created_at?: string | null;
  completed_at?: string | null;
}

export interface McatReadinessSection {
  id: string;
  code: string;
  title: string;
  color: string;
  answered: number;
  correct: number;
  accuracy_pct: number;
  scaled_score: number;
  cards_total: number;
  cards_mastered: number;
  linked_factories: string[];
}

export interface McatLoreFoundationItem {
  factory_id: string;
  sections: string[];
  cards_total: number;
  cards_mastered: number;
  cards_due: number;
  mastery_pct: number;
  labs_completed: number;
  recommended_tab: string;
  recommended_chapter: string;
  recommended_label: string;
}

export interface McatReadinessResponse {
  projected_score: number;
  percentile: number;
  target_benchmark: number;
  total_questions_answered: number;
  overall_accuracy_pct: number;
  weakest_section_code: string;
  weakest_factories: string[];
  sections: McatReadinessSection[];
  lore_foundations: McatLoreFoundationItem[];
  prescription_queue: McatLoreFoundationItem[];
  attempts: McatExamAttempt[];
}

export interface McatBiochemLabResult {
  pka: number;
  acid_m: number;
  base_m: number;
  base_acid_ratio: number;
  buffer_ph: number;
  in_buffer_zone: boolean;
  ph_target: number;
  peptide_seq: string;
  peptide_length: number;
  net_charge: number;
  isoelectric_pi: number;
  gel_migration: string;
  ion_exchange_behavior: string;
  titration_curve: { ph: number; net_charge: number }[];
  summary: string;
}

export interface McatKineticsPhysioResult {
  inhibitor_type: string;
  vmax: number;
  km: number;
  vmax_app: number;
  km_app: number;
  v0_baseline: number;
  v0_inhibited: number;
  lb_x_base: number;
  lb_y_base: number;
  lb_x_inh: number;
  lb_y_inh: number;
  lb_note: string;
  mm_curve: { s: number; v_base: number; v_inh: number }[];
  poiseuille_resistance_rel: number;
  poiseuille_flow_rel: number;
  hw_p: number;
  hw_q: number;
  hw_p2_pct: number;
  hw_2pq_pct: number;
  hw_q2_pct: number;
}

export interface McatCarsCheckResult {
  passage_id: string;
  title: string;
  correct_count: number;
  total_count: number;
  accuracy_pct: number;
  main_idea: string;
  author_tone: string;
  skill_breakdown: Record<string, { correct: number; total: number }>;
  items: {
    question_id: string;
    skill: string;
    selected_index: number;
    correct_index: number;
    is_correct: boolean;
    explanation: string;
    trap_pattern: string;
  }[];
}

// ── Human Physiology & Organ Systems (v2.10.0 Lore) ──

export interface PhysiologyLabAction {
  tab: "overview" | "codex" | "labs" | "cardio-lab" | "resp-renal-lab" | "endo-immune-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  heartRateBpm?: number;
  preloadEdvMl?: number;
  afterloadMmhg?: number;
  contractility?: number;
  arterioleRadiusFactor?: number;
  pao2Mmhg?: number;
  ph?: number;
  paco2Mmhg?: number;
  hco3Meq?: number;
  tempC?: number;
  bpgFactor?: number;
  hbType?: string;
  endoMode?: "glucose" | "immune";
  carbLoadG?: number;
  insulinSensitivity?: number;
  betaCellCapacity?: number;
  exposureType?: "primary" | "secondary";
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface PhysiologyCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: PhysiologyLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  organ_systems: { name: string; flow_or_metric: string; key_physics: string }[];
  clinical_paradoxes: { title: string; paradox: string; resolution: string }[];
  thinkers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface PhysiologyCardioResult {
  heart_rate_bpm: number;
  preload_edv_ml: number;
  esv_ml: number;
  afterload_mmhg: number;
  effective_afterload_mmhg: number;
  contractility: number;
  arteriole_radius_factor: number;
  tpr_relative: number;
  stroke_volume_ml: number;
  ejection_fraction_pct: number;
  cardiac_output_l_min: number;
  map_mmhg: number;
  systolic_mmhg: number;
  diastolic_mmhg: number;
  pulse_pressure_mmhg: number;
  hemodynamic_status: string;
  pv_loop: { vol_ml: number; pressure_mmhg: number; phase: string }[];
  starling_curve: { edv_ml: number; sv_ml: number }[];
  intuition: string;
}

export interface PhysiologyRespRenalResult {
  hb_type: string;
  p50_mmhg: number;
  baseline_p50_mmhg: number;
  shift_direction: string;
  arterial_sat_pct: number;
  venous_sat_pct: number;
  o2_unloaded_pct: number;
  calculated_ph: number;
  paco2_mmhg: number;
  hco3_meq: number;
  winters_expected_paco2: number;
  primary_disorder: string;
  compensation_note: string;
  o2_curve: { po2_mmhg: number; saturation_pct: number; baseline_adult_pct: number }[];
  intuition: string;
}

export interface PhysiologyEndoImmuneResult {
  mode: "glucose" | "immune";
  peak_glucose_mg_dl?: number;
  two_hr_glucose_mg_dl?: number;
  ogtt_status?: string;
  glucose_series?: { t_min: number; glucose_mg_dl: number; insulin_uu_ml: number; glucagon_pg_ml: number }[];
  exposure_type?: string;
  peak_igg_titer?: number;
  peak_igm_titer?: number;
  peak_viral_load?: number;
  lag_days?: number;
  immune_series?: { day: number; viral_load: number; igm_titer: number; igg_titer: number; memory_b_cells: number }[];
  intuition: string;
}

// ── Neuroscience & Brain Circuits (v2.10.0 Lore) ──

export interface NeuroLabAction {
  tab: "overview" | "codex" | "labs" | "neuron-lab" | "synapse-lab" | "circuits-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  stimUa?: number;
  pulseMs?: number;
  kOutMm?: number;
  ttxBlock?: number;
  teaBlock?: number;
  myelinated?: boolean;
  axonDiameterUm?: number;
  epspCount?: number;
  ipspCount?: number;
  isiMs?: number;
  pairedPostDepol?: boolean;
  drug?: string;
  circuitId?: string;
  lesionNode?: string;
  sleepStage?: string;
  stimulusCenter?: number;
  stimulusSurround?: number;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface NeuroCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: NeuroLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  neurotransmitters: { name: string; family: string; receptors: string; clearance: string; role: string }[];
  case_studies: { patient: string; lesion: string; insight: string }[];
  thinkers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface NeuroNeuronResult {
  e_k_mv: number;
  e_na_mv: number;
  v_rest_ghk_mv: number;
  peak_mv: number;
  min_mv: number;
  fired: boolean;
  spike_count: number;
  state_label: string;
  myelinated: boolean;
  conduction_mode: string;
  lambda_mm: number;
  tau_ms: number;
  conduction_velocity_m_s: number;
  trace: { t_ms: number; v_mv: number; m_gate: number; h_gate: number; n_gate: number }[];
  intuition: string;
}

export interface NeuroSynapseResult {
  peak_mv: number;
  threshold_mv: number;
  fired_spike: boolean;
  ltp_weight_multiplier: number;
  plasticity_state: string;
  drug: string;
  drug_mechanism: string;
  trace: { t_ms: number; v_mv: number; ca_influx: number }[];
  intuition: string;
}

export interface NeuroCircuitsResult {
  ganglion_firing_hz: number;
  receptive_verdict: string;
  mach_profile: { pos: number; luminance: number; perceived_response: number }[];
  circuit: {
    id: string;
    title: string;
    nodes: string[];
    normal_function: string;
    lesion_target: string;
    lesion_syndrome: string;
  };
  lesion_active: boolean;
  sleep_stage: string;
  sleep_profile: { label: string; freq_hz: number; amp_uv: number; role: string };
  eeg_waveform: { t_ms: number; uv: number }[];
  intuition: string;
}

// ── Differential Equations, Chaos & Complex Systems (v2.11.0 Lore) ──

export interface DiffEqLabAction {
  tab: "overview" | "codex" | "labs" | "phase-lab" | "coupled-lab" | "chaos-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  preset?: string;
  dampingC?: number;
  stiffnessK?: number;
  coupledMode?: "sir" | "lotka";
  beta?: number;
  gamma?: number;
  vaccinationPct?: number;
  chaosMode?: "logistic" | "lorenz";
  r?: number;
  rho?: number;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface DiffEqCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: DiffEqLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  ode_systems: { name: string; equation: string; domain: string; signature: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  thinkers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface DiffEqPhaseResult {
  mass_m: number;
  damping_c: number;
  stiffness_k: number;
  trace: number;
  det: number;
  discriminant: number;
  eig1_str: string;
  eig2_str: string;
  classification: string;
  vector_field: { x: number; v: number; dx: number; dv: number; mag: number }[];
  trajectory: { t: number; x: number; v: number }[];
  intuition: string;
}

export interface DiffEqCoupledResult {
  mode: "sir" | "lotka";
  r0?: number;
  r_eff?: number;
  herd_immunity_pct?: number;
  peak_infected_pct?: number;
  peak_day?: number;
  final_attack_pct?: number;
  epidemic_verdict?: string;
  sir_series?: { day: number; s_pct: number; i_pct: number; r_pct: number }[];
  eq_prey?: number;
  eq_pred?: number;
  lotka_series?: { t: number; prey: number; pred: number }[];
  intuition: string;
}

export interface DiffEqChaosResult {
  mode: "logistic" | "lorenz";
  r?: number;
  lyapunov?: number;
  regime?: string;
  orbit_series?: { n: number; x_a: number; x_b: number; diff: number }[];
  bifurcation_points?: { r: number; x: number }[];
  rho?: number;
  sigma?: number;
  beta?: number;
  lorenz_regime?: string;
  max_divergence?: number;
  horizon_t?: number | null;
  lorenz_trace?: { t: number; x1: number; z1: number; x2: number; z2: number; dist: number }[];
  intuition: string;
}

// ── Information Theory & Discrete Math (v2.11.0 Lore) ──

export interface InfoTheoryLabAction {
  tab: "overview" | "codex" | "labs" | "entropy-lab" | "kl-lab" | "channel-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  sampleText?: string;
  pWeights?: number[];
  qWeights?: number[];
  dataBits?: string;
  flipPos?: number;
  bscP?: number;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface InfoTheoryCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: InfoTheoryLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  identities: { name: string; formula: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  thinkers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface InfoEntropyResult {
  symbol_count: number;
  total_tokens: number;
  entropy_bits: number;
  max_entropy_bits: number;
  redundancy_pct: number;
  avg_code_len: number;
  fixed_len_bits: number;
  compression_saving_pct: number;
  codebook: { symbol: string; count: number; prob: number; self_info_bits: number; codeword: string; code_len: number }[];
  encoded_preview: string;
  intuition: string;
}

export interface InfoKlResult {
  h_p_bits: number;
  cross_entropy_bits: number;
  forward_kl_bits: number;
  reverse_kl_bits: number;
  jsd_bits: number;
  perplexity: number;
  verdict: string;
  breakdown: { label: string; p: number; q: number; surprise_q_bits: number; kl_contrib: number }[];
  intuition: string;
}

export interface InfoChannelResult {
  bandwidth_mhz: number;
  snr_db: number;
  snr_linear: number;
  spectral_efficiency_bps_hz: number;
  capacity_mbps: number;
  bsc_flip_p: number;
  bsc_entropy_bits: number;
  bsc_capacity_bits: number;
  bsc_curve: { p: number; capacity: number }[];
  clean_data: string;
  encoded_bits: string;
  flip_bit_pos: number;
  received_bits: string;
  syndrome_bits: string;
  syndrome_pos: number;
  corrected_bits: string;
  decoded_data: string;
  recovery_success: boolean;
  intuition: string;
}

// ── Digital Logic, Silicon & Computer Architecture (v2.12.0 Lore) ──

export interface ComporgLabAction {
  tab: "overview" | "codex" | "labs" | "gates-lab" | "alu-lab" | "pipeline-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  gate?: string;
  a?: number;
  b?: number;
  vdd?: number;
  op?: string;
  signedMode?: boolean;
  programId?: string;
  forwarding?: boolean;
  branchPredictor?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface ComporgCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: ComporgLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  hardware_specs: { name: string; value: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  pioneers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface ComporgGateResult {
  gate: string;
  a: number;
  b: number;
  c: number;
  out: number;
  carry: number | null;
  truth_table: { a: number; b: number; out: number; carry: number | null; active: boolean }[];
  pull_up_topology: string;
  pull_down_topology: string;
  transistors: { name: string; type: string; conducting: boolean; gate_in: number }[];
  transistor_count: number;
  nand_equiv: number;
  nand_chain: { u1: number; u2: number; u3: number; out: number } | null;
  delay_ps: number;
  vdd_v: number;
  freq_ghz: number;
  alpha: number;
  cap_ff: number;
  power_dyn_uw: number;
  voltage_ratio_vs_1v: number;
  insight: string;
}

export interface ComporgAluResult {
  op: string;
  signed_mode: boolean;
  a_unsigned: number;
  b_unsigned: number;
  a_signed: number;
  b_signed: number;
  a_bin: string;
  b_bin: string;
  result_unsigned: number;
  result_signed: number;
  result_bin: string;
  flags: { Z: number; N: number; C: number; V: number };
  stages: { bit: number; a_bit: number; b_eff_bit: number; cin: number; sum_bit: number; cout: number }[];
  overflow_explanation: string;
  insight: string;
}

export interface ComporgPipelineResult {
  program_id: string;
  label: string;
  description: string;
  forwarding: boolean;
  branch_predictor: string;
  total_cycles: number;
  executed_instructions: number;
  stalls: number;
  flushes: number;
  cpi: number;
  unpipelined_cycles: number;
  speedup: number;
  cycle_headers: number[];
  grid: { id: string; asm: string; status: string; stages: string[] }[];
  forwarding_paths: { cycle: number; from_inst: string; to_inst: string; path: string }[];
  insight: string;
}

// ── Evolution, Ecology & Earth Systems (v2.12.0 Lore) ──

export interface EarthlifeLabAction {
  tab: "overview" | "codex" | "labs" | "popgen-lab" | "ecology-lab" | "climate-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  p0?: number;
  wAa?: number;
  wAb?: number;
  wBb?: number;
  popSizeN?: number;
  mode?: "hawk_dove" | "trophic_cascade";
  resourceV?: number;
  injuryCostC?: number;
  initHawk?: number;
  apexRemoved?: boolean;
  preset?: string;
  albedo?: number;
  solarWm2?: number;
  co2Ppm?: number;
  sensitivity?: number;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface EarthlifeCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: EarthlifeLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  constants: { name: string; value: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  pioneers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface EarthlifePopgenResult {
  p0: number;
  w_aa: number;
  w_ab: number;
  w_bb: number;
  pop_size_n: number;
  generations: number;
  seed: number;
  regime: string;
  equilibrium_p: number | null;
  two_n_s: number;
  drift_dominant: boolean;
  drift_fixed_gen: number | null;
  final_p_det: number;
  final_p_drift: number;
  series: { gen: number; p_det: number; p_drift: number; het_det: number; mean_fitness: number }[];
  insight: string;
}

export interface EarthlifeEcologyResult {
  mode: "hawk_dove" | "trophic_cascade";
  resource_v: number;
  injury_cost_c: number;
  init_hawk: number;
  ess_hawk: number;
  payoff_matrix: { hh: number; hd: number; dh: number; dd: number };
  ess_series: { gen: number; p_hawk: number; p_dove: number; w_hawk: number; w_dove: number; avg_payoff: number }[];
  apex_removed: boolean;
  trophic_series: { year: number; producers: number; herbivores: number; apex_predators: number }[];
  final_producers: number;
  final_herbivores: number;
  final_apex: number;
  erosion_index: number;
  insight: string;
}

export interface EarthlifeClimateResult {
  preset: string;
  label: string;
  albedo: number;
  solar_wm2: number;
  co2_ppm: number;
  ecs_c: number;
  absorbed_wm2: number;
  t_bare_k: number;
  t_bare_c: number;
  delta_f_wm2: number;
  greenhouse_warming_c: number;
  t_surface_c: number;
  ice_line_lat: number;
  regime: string;
  co2_curve: { co2_ppm: number; forcing_wm2: number; t_surface_c: number }[];
  insight: string;
}

// ── World History, Law & Institutions (v2.13.0 Lore) ──

export interface LawhistLabAction {
  tab: "overview" | "codex" | "labs" | "voting-lab" | "checks-lab" | "institutions-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  preset?: string;
  systemType?: "presidential" | "parliamentary" | "autocracy";
  billType?: "ordinary_budget" | "rights_curtailment" | "court_packing" | "emergency_tax";
  bicameral?: boolean;
  judiciary?: boolean;
  mode?: "coase" | "institutions";
  txCost?: number;
  entitlement?: "polluter_right" | "victim_right";
  propSec?: number;
  broadAcc?: number;
  eliteExt?: number;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface LawhistCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: LawhistLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  codes: { name: string; value: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  pioneers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface LawhistVotingResult {
  preset: string;
  label: string;
  description: string;
  total_votes: number;
  ballots: { ranking: string[]; weight: number }[];
  plurality_scores: Record<string, number>;
  plurality_winner: string;
  irv_rounds: { round: number; tally: Record<string, number>; eliminated: string | null; leader: string }[];
  irv_winner: string;
  borda_scores: Record<string, number>;
  borda_winner: string;
  pairwise: Record<string, Record<string, number>>;
  beats: Record<string, string[]>;
  condorcet_winner: string | null;
  has_cycle: boolean;
  spoiler_detected: boolean;
  insight: string;
}

export interface LawhistChecksResult {
  system_type: string;
  bill_type: string;
  veto_players: number;
  bill_outcome: string;
  rights_safeguard_score: number;
  gridlock_risk_score: number;
  rule_of_law_index: number;
  stages: { stage: string; actor: string; decision: string; note: string }[];
  insight: string;
}

export interface LawhistInstitutionsResult {
  mode: "coase" | "institutions";
  entitlement: "polluter_right" | "victim_right";
  tx_cost: number;
  socially_optimal: string;
  optimal_surplus: number;
  actual_outcome: string;
  realized_surplus: number;
  bargained: boolean;
  coase_efficiency_achieved: boolean;
  transfer_note: string;
  inclusiveness_index: number;
  regime: string;
  final_gdp_index: number;
  final_gini: number;
  series: { year: number; gdp_index: number; gini: number; innovation_rate: number }[];
  insight: string;
}

// ── Linguistics, Language & Visual Architecture (v2.13.0 Lore) ──

export interface LingartLabAction {
  tab: "overview" | "codex" | "labs" | "phonetics-lab" | "syntax-lab" | "visual-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
  f1Hz?: number;
  f2Hz?: number;
  rounded?: boolean;
  cognateId?: string;
  sentenceId?: string;
  interpretation?: "A" | "B";
  mode?: "arch" | "perspective";
  structureType?: "lintel" | "semicircular_arch" | "pointed_gothic" | "catenary_dome";
  spanM?: number;
  riseM?: number;
  harmony?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
}

export interface LingartCurriculum {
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
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: LingartLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  canons: { name: string; value: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  pioneers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface LingartPhoneticsResult {
  f1_hz: number;
  f2_hz: number;
  rounded: boolean;
  nearest_ipa: string;
  nearest_name: string;
  height: string;
  backness: string;
  vowel_chart: { ipa: string; name: string; f1: number; f2: number; rounded: boolean; height: string; backness: string }[];
  cognate: { id: string; pie: string; latin_greek: string; english: string; rule: string };
  all_cognates: { id: string; pie: string; latin_greek: string; english: string; rule: string }[];
  insight: string;
}

export interface LingartSyntaxResult {
  sentence_id: string;
  sentence: string;
  principle: string;
  interpretation: "A" | "B";
  label: string;
  meaning: string;
  contrast_meaning: string;
  brackets: string;
  nodes: { id: string; label: string; x: number; y: number; is_leaf: boolean; highlight: boolean }[];
  edges: { from: string; to: string }[];
  insight: string;
}

export interface LingartVisualResult {
  mode: "arch" | "perspective";
  structure_type: "lintel" | "semicircular_arch" | "pointed_gothic" | "catenary_dome";
  span_m: number;
  rise_m: number;
  load_kn_m: number;
  total_load_kn: number;
  vertical_reaction_kn: number;
  horizontal_thrust_kn: number;
  midspan_moment_knm: number;
  tensile_stress_index: number;
  compression_efficiency: number;
  buttress_needed: boolean;
  curve_pts: { u: number; x_norm: number; y_norm: number }[];
  horizon_y: number;
  vanishing_x: number;
  golden_ratio: number;
  harmony: string;
  palette: { role: string; hue: number; hex: string }[];
  insight: string;
}

// ── Quantitative Finance & Accounting Mechanics (Forge · Applied Craft) ──

export interface QuantfinLabAction {
  tab?: "overview" | "codex" | "labs" | "dcf-lab" | "options-lab" | "portfolio-lab" | "drills" | "atlas";
  growthPct?: number;
  waccPct?: number;
  spot?: number;
  strike?: number;
  volPct?: number;
  corr?: number;
  weightA?: number;
  unitId?: string;
  labId?: string;
  codexUnitId?: string;
}

export interface QuantfinCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: QuantfinLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  formulas: { name: string; value: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  pioneers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface QuantfinDcfResult {
  wacc_pct: number;
  terminal_g_pct: number;
  pv_fcf_m: number;
  terminal_value_m: number;
  pv_terminal_m: number;
  tv_share_pct: number;
  enterprise_value_m: number;
  equity_value_m: number;
  implied_share_price: number;
  years: {
    year: number;
    revenue: number;
    ebit: number;
    nopat: number;
    da: number;
    capex: number;
    ufcf: number;
    pv_ufcf: number;
  }[];
  cash_bridge_note: string;
  insight: string;
}

export interface QuantfinOptionsResult {
  option_type: "call" | "put";
  spot: number;
  strike: number;
  vol_pct: number;
  years: number;
  rate_pct: number;
  call_price: number;
  put_price: number;
  active_price: number;
  intrinsic: number;
  time_value: number;
  d1: number;
  d2: number;
  delta: number;
  gamma: number;
  vega_1pct: number;
  theta_daily: number;
  rho_1pct: number;
  parity_gap: number;
  curve: { spot: number; bs_price: number; expiry_payoff: number }[];
  insight: string;
}

export interface QuantfinPortfolioResult {
  ret_a_pct: number;
  vol_a_pct: number;
  ret_b_pct: number;
  vol_b_pct: number;
  corr: number;
  rf_pct: number;
  weight_a: number;
  selected: { ret: number; vol: number; sharpe: number };
  diversification_saved_pct: number;
  min_variance: { w_a: number; ret: number; vol: number; sharpe: number };
  max_sharpe: { w_a: number; ret: number; vol: number; sharpe: number };
  frontier: { w_a: number; ret: number; vol: number; sharpe: number }[];
  insight: string;
}

// ── Materials Science & Fluid/Aero Mechanics (Forge · Applied Craft) ──

export interface MatfluidLabAction {
  tab?: "overview" | "codex" | "labs" | "stress-lab" | "aero-lab" | "engine-lab" | "drills" | "atlas";
  material?: string;
  strainPct?: number;
  aoaDeg?: number;
  aoa?: number;
  airspeed?: number;
  fluid?: "air" | "water";
  cycle?: "otto" | "brayton" | "rankine" | "carnot";
  tHot?: number;
  compRatio?: number;
  unitId?: string;
  labId?: string;
  codexUnitId?: string;
}

export interface MatfluidCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: MatfluidLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  specs: { name: string; value: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  pioneers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface MatfluidStressResult {
  material: string;
  name: string;
  mode: string;
  e_gpa: number;
  yield_mpa: number;
  uts_mpa: number;
  yield_strain_pct: number;
  fracture_strain_pct: number;
  applied_strain_pct: number;
  current_stress_mpa: number;
  state: string;
  safety_factor: number;
  toughness_mj_m3: number;
  curve: { strain_pct: number; stress_mpa: number }[];
  all_materials: { id: string; name: string }[];
  insight: string;
}

export interface MatfluidAeroResult {
  fluid: "air" | "water";
  airspeed_ms: number;
  aoa_deg: number;
  chord_m: number;
  reynolds: number;
  flow_regime: string;
  q_pa: number;
  cl: number;
  cd: number;
  l_over_d: number;
  lift_n_m: number;
  drag_n_m: number;
  stalled: boolean;
  polar: { aoa: number; cl: number; cd: number; ld: number }[];
  insight: string;
}

export interface MatfluidEngineResult {
  cycle: "otto" | "brayton" | "rankine" | "carnot";
  t_cold_k: number;
  t_hot_k: number;
  comp_ratio: number;
  gamma: number;
  carnot_eff_pct: number;
  cycle_eff_pct: number;
  q_in_kj: number;
  w_net_kj: number;
  q_reject_kj: number;
  pv_loop: { v: number; p: number; state: string }[];
  insight: string;
}

// ── Systems Design & Distributed Architecture (Forge · Applied Craft) ──

export interface DistsysLabAction {
  tab?: "overview" | "codex" | "labs" | "raft-lab" | "sharding-lab" | "queue-lab" | "drills" | "atlas";
  scenario?: "healthy" | "leader_crash" | "split_3_2" | "split_2_2_1";
  capMode?: "cp" | "ap";
  numServers?: number;
  vnodes?: number;
  arrivalRps?: number;
  fanoutK?: number;
  backpressure?: boolean;
  unitId?: string;
  labId?: string;
  codexUnitId?: string;
}

export interface DistsysCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: DistsysLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; intuition: string }[];
  laws: { name: string; value: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  pioneers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface DistsysRaftResult {
  scenario: string;
  cap_mode: string;
  cluster_size: number;
  quorum_size: number;
  term: number;
  majority_can_commit: boolean;
  split_brain_risk: boolean;
  cap_verdict: string;
  nodes: { id: string; role: string; partition: string; can_commit: boolean; log_idx: number }[];
  insight: string;
}

export interface DistsysShardingResult {
  num_servers: number;
  vnodes_per_server: number;
  num_keys: number;
  naive_moved_pct: number;
  ring_moved_pct: number;
  ideal_moved_pct: number;
  ring_cv_pct: number;
  load_dist: { server: string; ring_keys: number; naive_keys: number }[];
  insight: string;
}

export interface DistsysQueueResult {
  raw_arrival_rps: number;
  effective_arrival_rps: number;
  service_rps: number;
  shed_rps: number;
  utilization_pct: number;
  saturated: boolean;
  mean_wait_ms: number;
  mean_response_ms: number;
  queue_depth_l: number;
  fanout_k: number;
  tail_slow_odds_pct: number;
  effective_p99_ms: number;
  curve: { util_pct: number; latency_ms: number }[];
  insight: string;
}

// ── LSAT Mastery Studio (Missions) ──

export interface LsatQuestion {
  id: string;
  section: "lr_assumptions" | "lr_formal" | "rc";
  question_type: string;
  stimulus: string;
  question: string;
  options: string[];
  linked_factory: string;
  linked_tab?: string;
}

export interface LsatRcPassage {
  id: string;
  title: string;
  section: string;
  paragraphs: string[];
  questions: { id: string; prompt: string; options: string[]; correct_index: number; explanation: string }[];
}

export interface LsatCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  sections: {
    id: string;
    code: string;
    title: string;
    target_weight: number;
    linked_factories: string[];
    summary: string;
  }[];
  questions: (LsatQuestion & { correct_index: number; trap_note: string; explanation: string })[];
  rc_passages: LsatRcPassage[];
  conditional_presets: {
    id: string;
    title: string;
    statements: string[];
    chain_formula: string;
    valid_deduction: string;
    options: { id: string; label: string }[];
    explanation: string;
  }[];
  negation_cases: {
    id: string;
    title: string;
    stimulus: string;
    options: string[];
    correct_index: number;
    negated_correct: string;
    explanation: string;
  }[];
  srs_cards: SrsCard[];
}

export interface LsatExamAttempt {
  id: number;
  mode: string;
  section_filter: string;
  status: string;
  target_questions: number;
  questions_answered: number;
  correct_count: number;
  accuracy_pct: number;
  scaled_score: number;
  percentile: number;
  band: string;
  section_scores: Record<string, number>;
  history: {
    question_id: string;
    section: string;
    question_type: string;
    selected_index: number;
    correct_index: number;
    is_correct: boolean;
  }[];
  next_question?: LsatQuestion | null;
  created_at?: string | null;
  completed_at?: string | null;
}

export interface LsatReadinessResponse {
  overall_scaled: number;
  percentile: number;
  band: string;
  attempts_count: number;
  srs_total: number;
  srs_mastered: number;
  sections: Record<
    string,
    {
      id: string;
      code: string;
      title: string;
      answered: number;
      correct: number;
      accuracy_pct: number;
      scaled_score: number;
      linked_factories: string[];
    }
  >;
  lore_foundations: { factory_id: string; total_cards: number; mastered_cards: number; readiness_pct: number }[];
  attempts: LsatExamAttempt[];
}

export interface LsatConditionalResult {
  preset_id: string;
  title: string;
  statements: string[];
  chain_formula: string;
  valid_deduction: string;
  chosen_deduction: string;
  is_valid: boolean;
  options: { id: string; label: string }[];
  explanation: string;
  insight: string;
}

export interface LsatNegationResult {
  case_id: string;
  title: string;
  stimulus: string;
  options: string[];
  selected_index: number;
  correct_index: number;
  is_correct: boolean;
  negated_effect: string;
  explanation: string;
}

export interface LsatRcCheckResult {
  passage_id: string;
  correct_count: number;
  total: number;
  results: { question_id: string; selected_index: number; correct_index: number; is_correct: boolean; explanation: string }[];
}

// ── Financial Literacy, Markets & Equity Analysis (Lore) ──

export interface FinlitLabAction {
  tab?: "overview" | "codex" | "labs" | "screener-lab" | "technicals-lab" | "sizing-lab" | "drills" | "atlas";
  preset?: "quality_compounder" | "deep_value" | "value_trap" | "hypergrowth_bubble" | "custom";
  regime?: "breakout_accumulation" | "capitulation_reversal" | "dead_cat_trap" | "range_bound";
  mode?: "sizing" | "compounding";
  unitId?: string;
  labId?: string;
  codexUnitId?: string;
}

export interface FinlitCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: FinlitLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; explanation: string }[];
  ratios: { name: string; value: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  pioneers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface FinlitScreenerResult {
  preset: string;
  fwd_pe: number;
  rev_growth_pct: number;
  fcf_margin_pct: number;
  roic_pct: number;
  debt_ebitda: number;
  rel_strength_pct: number;
  peg_ratio: number;
  value_score: number;
  quality_score: number;
  momentum_score: number;
  balance_score: number;
  composite_score: number;
  verdict: string;
  warnings: string[];
  factor_bars: { factor: string; score: number }[];
  insight: string;
}

export interface FinlitTechnicalsResult {
  regime: string;
  rsi_14: number;
  price_vs_ma200_pct: number;
  vol_ratio: number;
  form4_cluster_buys: number;
  is_10b5_1_sale: boolean;
  sbc_pct_rev: number;
  support_lvl: number;
  resistance_lvl: number;
  technical_score: number;
  insider_signal: string;
  setup_verdict: string;
  candles: { bar: number; open: number; high: number; low: number; close: number; vol: number }[];
  insight: string;
}

export interface FinlitSizingResult {
  mode: string;
  account_usd: number;
  risk_pct: number;
  risk_dollars: number;
  entry_price: number;
  stop_price: number;
  stop_distance_pct: number;
  max_shares: number;
  position_value: number;
  position_pct: number;
  tranches: number;
  tranche_plan: { step: string; target_price: number; shares: number; dollars: number }[];
  expectancy_r: number;
  expectancy_dollars: number;
  drawdown_curve: { loss_pct: number; recovery_needed_pct: number }[];
  years: number;
  fee_pct: number;
  fee_drag_dollars: number;
  final_low_fee_usd: number;
  final_selected_fee_usd: number;
  final_real_usd: number;
  wealth_curve: { year: number; low_fee_usd: number; selected_fee_usd: number; real_usd: number }[];
  insight: string;
}

// ── Systems Thinking & Mental Models (Lore) ──

export interface SysthinkLabAction {
  tab?: "overview" | "codex" | "labs" | "stocks-lab" | "archetype-lab" | "leverage-lab" | "ripples-lab" | "drills" | "atlas";
  preset?: "supply_bullwhip" | "tech_debt" | "sleep_burnout" | "fishery_commons";
  archetype?: "shifting_burden" | "limits_growth" | "tragedy_commons" | "cobra_effect";
  mode?: "presets" | "builder";
  scenario?: string;
  level?: number;
  unitId?: string;
  labId?: string;
  codexUnitId?: string;
}

export interface SysthinkCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway: string; action?: SysthinkLabAction }[];
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; correct_index: number; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; explanation: string }[];
  laws: { name: string; formula: string; meaning: string }[];
  paradoxes: { title: string; paradox: string; resolution: string }[];
  pioneers: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface SysthinkStocksResult {
  preset: string;
  title: string;
  unit_label: string;
  shock_label: string;
  target_stock: number;
  delay_steps: number;
  feedback_gain: number;
  points: { step: number; stock: number; inflow: number; outflow: number; perceived_stock: number }[];
  peak_stock: number;
  min_stock: number;
  overshoot_pct: number;
  oscillation_index: number;
  stability_verdict: string;
  diagnosis: string;
  key_takeaway: string;
}

export interface SysthinkArchetypeResult {
  archetype: string;
  title: string;
  subtitle: string;
  trap_triggered: boolean;
  series_labels: { primary: string; capacity: string; side_effect: string };
  series: { step: number; primary: number; capacity: number; side_effect: number }[];
  nodes: { id: string; label: string; x: number; y: number }[];
  edges: { from_id: string; to_id: string; polarity: "+" | "-"; delay?: boolean; loop?: "R" | "B" }[];
  loops: { code: string; name: string; kind: "R" | "B"; summary: string }[];
  diagnosis: string;
  escape_lever: string;
  related_studios: string[];
}

export interface SysthinkLeverageResult {
  scenario: string;
  scenario_title: string;
  intervention_level: number;
  level_name: string;
  tier: string;
  concrete_move: string;
  impact_score: number;
  durability_score: number;
  resistance_risk: number;
  before_metrics: Record<string, string>;
  after_metrics: Record<string, string>;
  why_it_works: string;
  all_levels: {
    level: number;
    name: string;
    tier: string;
    impact: number;
    durability: number;
    move_preview: string;
  }[];
}

export interface SysthinkRippleResult {
  scenario: string;
  action: string;
  domain: string;
  horizon_months: number;
  first_order: string[];
  second_order: string[];
  third_order: string[];
  dominant_loop: string;
  hidden_risk: string;
  chesterton_check: string;
  guardrail: string;
  ai_enriched: boolean;
  related_studios: string[];
}

export interface SocpubLabAction {
  tab?: "overview" | "codex" | "labs" | "biostats-lab" | "epi-lab" | "lens-lab" | "drills" | "atlas";
  biostatsPreset?: string;
  epiPreset?: string;
  lensMode?: "sdoh" | "cases";
  caseId?: string;
  paradigm?: "functionalism" | "conflict" | "symbolic" | "constructionism";
  unitId?: string;
  labId?: string;
  codexUnitId?: string;
}

export interface SocpubCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway?: string; action?: SocpubLabAction }[];
  }[];
  biostats_presets: {
    id: string;
    label: string;
    category: string;
    sensitivity_pct: number;
    specificity_pct: number;
    prevalence_pct: number;
    population_size: number;
    exposed_disease: number;
    exposed_healthy: number;
    unexposed_disease: number;
    unexposed_healthy: number;
    note: string;
  }[];
  epi_presets: {
    id: string;
    label: string;
    study_type: "rct" | "cohort" | "case_control" | "cross_sectional";
    true_hr: number;
    inject_confounder: boolean;
    inject_recall_bias: boolean;
    inject_lead_time: boolean;
    attrition_pct: number;
    summary: string;
  }[];
  soc_cases: {
    id: string;
    title: string;
    patient_context: string;
    baseline_sdoh: Record<string, number>;
    paradigms: Record<
      string,
      {
        lens_title: string;
        core_question: string;
        mechanism: string;
        policy_intervention: string;
        blindspot: string;
      }
    >;
    mcat_key_terms: string[];
  }[];
  dev_cases: {
    id: string;
    unit_id: string;
    tag: string;
    prompt: string;
    options: string[];
    explanation: string;
    mcat_trap: string;
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  formulas: { name: string; formula: string; meaning: string }[];
  landmarks: { title: string; finding: string; lesson: string }[];
  theorists: { id: string; name: string; era: string; tradition: string; core_idea: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; category: string; explanation: string }[];
}

export interface SocpubBiostatsResult {
  preset: string;
  sensitivity_pct: number;
  specificity_pct: number;
  prevalence_pct: number;
  population_size: number;
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  ppv_pct: number;
  npv_pct: number;
  lr_pos: number;
  lr_neg: number;
  accuracy_pct: number;
  pre_test_odds: number;
  post_test_odds_pos: number;
  auc: number;
  ppv_curve: { prevalence_pct: number; ppv_pct: number; npv_pct: number }[];
  roc_points: { fpr: number; tpr: number }[];
  exposure_table: {
    a: number;
    b: number;
    c: number;
    d: number;
    risk_exposed_pct: number;
    risk_unexposed_pct: number;
    relative_risk: number;
    odds_ratio: number;
    arr_pct: number;
    is_protective: boolean;
    nnt: number;
    nnt_label: string;
    rare_disease_approx_ok: boolean;
  };
  clinical_takeaway: string;
}

export interface SocpubEpiResult {
  preset: string;
  study_type: string;
  valid_measure: string;
  crude_effect: number;
  adjusted_effect: number;
  internal_validity_score: number;
  external_validity_score: number;
  active_biases: { name: string; direction: string; fix: string }[];
  kaplan_meier: { month: number; treatment_pct: number; control_pct: number }[];
  median_control_mo: number;
  median_treatment_apparent_mo: number;
  median_treatment_true_mo: number;
  apparent_survival_gain_mo: number;
  true_survival_gain_mo: number;
  clinical_takeaway: string;
}

export interface SocpubLensResult {
  case_id: string;
  case_title: string;
  patient_context: string;
  paradigm: string;
  lens: {
    lens_title: string;
    core_question: string;
    mechanism: string;
    policy_intervention: string;
    blindspot: string;
  };
  sdoh_scores: {
    economic: number;
    education: number;
    healthcare: number;
    neighborhood: number;
    social_community: number;
  };
  composite_sdoh_index: number;
  projected_readmission_risk_pct: number;
  life_expectancy_delta_yrs: number;
  mcat_key_terms: string[];
}

export interface SocpubCaseCheckResult {
  case_id: string;
  is_correct: boolean;
  correct_index: number;
  explanation: string;
  mcat_trap: string;
}

export interface MolbioLabAction {
  tab?: "overview" | "codex" | "labs" | "gel-lab" | "pedigree-lab" | "micro-lab" | "drills" | "atlas";
  gelMode?: "protein" | "dna";
  proteinPreset?: string;
  pedMode?: "pedigree" | "linkage";
  caseId?: string;
  microMode?: "pathogen" | "operon";
  organismId?: string;
  drugId?: string;
  unitId?: string;
  labId?: string;
  codexUnitId?: string;
}

export interface MolbioPedigreeNode {
  id: string;
  sex: "M" | "F";
  affected: boolean;
}

export interface MolbioCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    goal: string;
    steps: { id: string; title: string; instruction: string; intuition: string; takeaway?: string; action?: MolbioLabAction }[];
  }[];
  protein_presets: {
    id: string;
    label: string;
    category: string;
    native_bands: { label: string; kda: number; intensity: number; is_target?: boolean }[];
    sds_nonreducing_bands: { label: string; kda: number; intensity: number; is_target?: boolean }[];
    sds_reducing_bands: { label: string; kda: number; intensity: number; is_target?: boolean }[];
    western_target: string;
    note: string;
  }[];
  dna_presets: {
    id: string;
    label: string;
    topology: "circular" | "linear";
    total_kb: number;
    cuts: Record<string, number[]>;
    note: string;
  }[];
  pedigree_cases: {
    id: string;
    title: string;
    correct_pattern: string;
    pattern_label: string;
    phenotype_summary: string;
    rule_outs: string[];
    recurrence_risk: string;
    generations: MolbioPedigreeNode[][];
  }[];
  organisms: {
    id: string;
    name: string;
    classification: string;
    envelope: string;
    lifecycle_steps: string[];
  }[];
  drugs: {
    id: string;
    name: string;
    target: string;
    scope: string;
  }[];
  quiz_questions: { id: string; unit_id: string; question: string; options: string[]; explanation: string }[];
  rubric_challenges: { id: string; unit_id?: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string }[];
  srs_cards: SrsCard[];
  assays: { name: string; target: string; meaning: string }[];
  drug_targets: { name: string; mechanism: string; note: string }[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; category: string; explanation: string }[];
}

export interface MolbioGelResult {
  mode: "protein" | "dna";
  title: string;
  condition?: string;
  condition_label?: string;
  blot_type?: string;
  blot_label?: string;
  topology?: string;
  total_kb?: number;
  enzymes?: string[];
  cut_count?: number;
  bands: { label: string; size: number; unit: string; intensity: number; migration_pct: number; is_target?: boolean }[];
  ladder: { size: number; label: string; migration_pct: number }[];
  pcr_cycles?: number;
  pcr_copies?: number;
  delta_delta_ct?: number;
  qpcr_fold_change?: number;
  clinical_takeaway: string;
}

export interface MolbioPedigreeResult {
  mode: "pedigree" | "linkage";
  case?: MolbioCurriculum["pedigree_cases"][number];
  checked?: boolean;
  is_correct?: boolean | null;
  correct_pattern?: string;
  pattern_label?: string;
  rule_outs?: string[];
  recurrence_risk?: string;
  total_progeny?: number;
  rf_ab_pct?: number;
  rf_bc_pct?: number;
  rf_ac_pct?: number;
  max_cm?: number;
  gene_order?: string;
  middle_gene?: string;
  outer_genes?: string[];
  mid_pos_pct?: number;
  independent_assortment?: boolean;
  takeaway?: string;
}

export interface MolbioMicrobeResult {
  mode: "pathogen" | "operon";
  organism?: MolbioCurriculum["organisms"][number];
  drug?: MolbioCurriculum["drugs"][number];
  efficacy?: string;
  blocked_step_idx?: number;
  verdict?: string;
  mcat_trap?: string;
  glucose_high?: boolean;
  lactose_present?: boolean;
  mutant_mode?: string;
  camp_level?: string;
  cap_bound?: boolean;
  repressor_bound?: boolean;
  transcription_level?: string;
  transcription_pct?: number;
  explanation?: string;
}

export interface VideoBookmark {
  id: string;
  seconds: number;
  timestamp: string;
  label: string;
  note?: string;
}

export interface VideoOutlineItem {
  timestamp: string;
  seconds: number;
  title: string;
  takeaway: string;
}

export interface VideoStudyFlashcard {
  front: string;
  back: string;
  hint?: string;
  topic?: string;
}

export interface VideoStudyResult {
  summary: string;
  outline: VideoOutlineItem[];
  key_concepts: string[];
  codex_draft: {
    heading: string;
    body: string;
    callout_kind: "analogy" | "rule" | "myth";
    callout_title: string;
    callout_body: string;
  };
  flashcards: VideoStudyFlashcard[];
  model_used?: string;
  generated_at?: string;
}

export interface ExplainerSlide {
  id: string;
  title: string;
  bullets: string[];
  equation?: string;
  callout?: string;
  visual_cue?: string;
  narration: string;
  duration_sec: number;
  start_sec?: number;
  audio_rel_path?: string;
  audio_url?: string;
}

export interface ExplainerStoryboard {
  voice: string;
  style: string;
  resolution: "720p" | "1080p" | string;
  slides: ExplainerSlide[];
}

export interface YouTubeUploadMeta {
  title: string;
  description: string;
  tags: string[];
  category?: string;
  chapters_text?: string;
}

export interface OmniClipConfig {
  model: string;
  prompt: string;
  duration_sec: number;
  resolution: string;
  aspect_ratio: string;
}

export interface StudioVideoItem {
  id: number;
  factory_id: string;
  factory_name: string;
  context_key: string;
  context_title: string;
  kind: "youtube" | "explainer" | "omni_clip";
  title: string;
  description: string;
  source_url: string;
  youtube_id: string;
  channel_name: string;
  thumbnail_url: string;
  start_seconds: number;
  duration_seconds: number;
  status: "ready" | "draft" | "generating" | "rendering" | "failed";
  error_message: string;
  model_used: string;
  media_url: string;
  bookmarks: VideoBookmark[];
  study: Partial<VideoStudyResult>;
  storyboard: Partial<ExplainerStoryboard>;
  youtube_meta: Partial<YouTubeUploadMeta>;
  clip_config: Partial<OmniClipConfig>;
  created_at: string | null;
  updated_at: string | null;
}

export interface VideoCapabilities {
  has_gemini_key: boolean;
  has_ffmpeg: boolean;
  tts_model: string;
  tts_voices: string[];
  omni_model: string;
}

export interface VideoListResponse {
  videos: StudioVideoItem[];
  counts_by_factory: Record<string, number>;
  total: number;
  capabilities: VideoCapabilities;
}

export interface CuratedVideoItem {
  youtube_id: string;
  url: string;
  title: string;
  channel_name: string;
  thumbnail_url: string;
  factory_id: string;
  factory_name: string;
  context_key: string;
  context_title: string;
  format: "explainer" | "talk";
  duration_label: string;
  curator_note: string;
  pack_id: string;
  pack_name: string;
  already_pinned: boolean;
  matches_studio: boolean;
}

export interface CuratedVideoPack {
  id: string;
  name: string;
  tagline: string;
  accent: string;
  total_count: number;
  pinned_count: number;
  remaining_count: number;
  items: CuratedVideoItem[];
}

export interface CuratedVideoCatalogResponse {
  packs: CuratedVideoPack[];
  total_videos: number;
  total_pinned: number;
  remaining_total: number;
  studio_match_count: number;
}

export interface ScoopSidebarWidget {
  id: string;
  kind: "facts" | "quote" | "announcement";
  title: string;
  items: string[];
}

export type ScoopEditorialStatus = "draft" | "review" | "ready";

export interface ScoopSection {
  id: number;
  issue_id: number;
  title: string;
  kicker: string;
  subtitle: string;
  position: number;
  accent_color: string;
  target_pages: number;
  start_on_recto: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ScoopOutlineStory {
  id: number;
  section_id: number | null;
  slot: string;
  position: number;
  kicker: string;
  headline: string;
  byline: string;
  editorial_status: ScoopEditorialStatus;
  word_count: number;
  target_pages: number;
  est_pages: number;
  start_page: number;
  end_page: number;
  has_image: boolean;
  page_break_before: boolean;
}

export interface ScoopOutlineSection {
  id: number | null;
  title: string;
  kicker: string;
  subtitle: string;
  position: number;
  accent_color: string;
  target_pages: number;
  start_on_recto: boolean;
  inserted_blank_verso: boolean;
  start_page: number;
  end_page: number;
  est_pages: number;
  word_count: number;
  story_count: number;
  status_counts: Record<ScoopEditorialStatus, number>;
  stories: ScoopOutlineStory[];
}

export interface ScoopIssueOutline {
  issue_id: number;
  est_pages: number;
  padded_pages: number;
  spine_mm_60lb_cream: number;
  spine_mm_50lb_white: number;
  section_count: number;
  story_count: number;
  status_counts: Record<ScoopEditorialStatus, number>;
  sections: ScoopOutlineSection[];
}

export interface ScoopStory {
  id: number;
  issue_id: number;
  section_id?: number | null;
  source_kind: "inkwell" | "external";
  inkwell_submission_id: number | null;
  slot: "lead" | "feature" | "column" | "brief" | "photo" | "section";
  position: number;
  kicker: string;
  headline: string;
  subhead: string;
  byline: string;
  dateline: string;
  pull_quote: string;
  body: string;
  body_loaded?: boolean;
  excerpt?: string;
  editorial_status?: ScoopEditorialStatus;
  target_pages?: number;
  image_url: string;
  image_layout: "banner" | "float_left" | "float_right" | "bottom";
  image_caption: string;
  image_credit: string;
  image_fit?: "cover" | "contain";
  image_position?: "top" | "center" | "bottom";
  image_height?: number;
  col_span?: number;
  text_columns?: number;
  box_height?: number;
  page_break_before?: boolean;
  word_count: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface ScoopMediaAsset {
  id: number;
  issue_id: number;
  url: string;
  label: string;
  credit: string;
  source_kind: string;
  in_use: boolean;
  created_at: string | null;
}

export interface ScoopCoverTeaser {
  kicker: string;
  headline: string;
}

export interface ScoopIssue {
  id: number;
  masthead: string;
  tagline: string;
  issue_label: string;
  publish_date: string;
  format_style: "newspaper" | "magazine" | "newsletter";
  paper_theme: "newsprint" | "cream" | "dark";
  accent_color: string;
  font_scale: "compact" | "standard" | "large";
  editors_letter: string;
  logo_url?: string;
  colophon?: string;
  cover_page_enabled?: boolean;
  cover_image_url?: string;
  cover_teasers?: ScoopCoverTeaser[];
  sidebar_widgets: ScoopSidebarWidget[];
  media_assets?: ScoopMediaAsset[];
  sections?: ScoopSection[];
  section_count?: number;
  est_pages?: number;
  outline?: ScoopIssueOutline;
  is_builtin: boolean;
  story_count: number;
  total_words: number;
  stories: ScoopStory[];
  created_at: string | null;
  updated_at: string | null;
}

export interface ScoopInkwellAssignment {
  id: number;
  name: string;
  grade_level: string;
  class_period: string;
}

// ── Physical Chemistry: Stat Mech, Quantum MOs & Dynamics (pchem) ──

export interface PchemLabAction {
  tab: "overview" | "codex" | "labs" | "statmech-lab" | "quantum-mo-lab" | "phase-kinetics-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  moleculeId?: string;
  tempK?: number;
  quantumMode?: "huckel" | "morse";
  systemId?: string;
  phaseMode?: "phase" | "marcus";
  phaseSystem?: string;
}

export interface PchemCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway?: string;
      action?: PchemLabAction;
    }[];
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; explanation: string }[];
  equations: { name: string; formula: string; section: string; trap: string }[];
  thinkers: { name: string; era: string; contribution: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface PchemStatMechResult {
  molecule_id: string;
  molecule_name: string;
  temp_k: number;
  pressure_atm: number;
  q_trans_density_sci: string;
  q_rot: number;
  q_vib: number;
  cv_trans_r: number;
  cv_rot_r: number;
  cv_vib_r: number;
  cv_total_r: number;
  classical_limit_r: number;
  entropy_j_mol_k: number;
  molar_volume_l: number;
  lowest_theta_vib: number;
  vib_populations: { v: number; energy_kj: number; pct: number }[];
  cv_curve: { temp_k: number; cv_over_r: number; cv_no_vib: number }[];
  activation_dh_kj: number;
  activation_ds_j: number;
  activation_dg_kj: number;
  eyring_prefactor_sci: string;
  k_eyring_sci: string;
  eyring_curve: { inv_t_1000: number; temp_k: number; ln_k_over_t: number }[];
  intuition: string;
}

export interface PchemQuantumMoResult {
  mode: "huckel" | "morse";
  // Huckel fields
  system_id?: string;
  system_name?: string;
  n_atoms?: number;
  n_electrons?: number;
  cyclic?: boolean;
  smiles?: string;
  formula?: string;
  exact_mass?: number | null;
  svg_2d?: string;
  aromaticity?: string;
  total_pi_energy_beta?: number;
  delocalization_beta?: number;
  homo_lumo_gap_beta?: number;
  unpaired_electrons?: number;
  orbitals?: { label: string; beta_coeff: number; electrons: number; role: string; frost_x: number; frost_y: number }[];
  // Morse fields
  de_ev?: number;
  alpha_a?: number;
  r_eq_a?: number;
  delta_r_a?: number;
  omega_e_ev?: number;
  anharmonicity_xe?: number;
  zpe_ev?: number;
  d0_ev?: number;
  bound_levels?: { v: number; energy_ev: number; r_left: number; r_right: number }[];
  potential_curve?: { r: number; v_morse: number; v_harm: number; v_excited: number }[];
  fc_vertical_peak_v?: number;
  intuition: string;
}

export interface PchemPhaseDynamicsResult {
  mode: "phase" | "marcus";
  // Phase fields
  system_id?: string;
  system_name?: string;
  t_min?: number;
  t_max?: number;
  x_b?: number;
  temp_k?: number;
  region?: string;
  tie_line_left?: number;
  tie_line_right?: number;
  frac_left_pct?: number;
  frac_right_pct?: number;
  left_phase?: string;
  right_phase?: string;
  curves?: { x: number; upper: number; lower: number }[];
  // Marcus fields
  dg0_ev?: number;
  lambda_ev?: number;
  temp_et_k?: number;
  dg_act_ev?: number;
  q_star?: number;
  rel_log10_k?: number;
  regime?: string;
  parabolas?: { q: number; g_react: number; g_prod: number }[];
  marcus_rate_curve?: { neg_dg0: number; log10_k_rel: number }[];
  intuition: string;
}

// ── Inorganic, Symmetry & Organometallic Chemistry (inorg) ──

export interface InorgLabAction {
  tab: "overview" | "codex" | "labs" | "symmetry-lab" | "cft-lab" | "organomet-lab" | "drills" | "atlas";
  codexUnitId?: string;
  labId?: string;
  symMolId?: string;
  dCount?: number;
  geometry?: "octahedral" | "tetrahedral" | "square_planar";
  ligandId?: string;
  omMode?: "count" | "cycle";
  omPreset?: string;
  cycleId?: string;
}

export interface InorgCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway?: string;
      action?: InorgLabAction;
    }[];
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; explanation: string }[];
  equations: { name: string; formula: string; section: string; trap: string }[];
  thinkers: { name: string; era: string; contribution: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface InorgSymmetryResult {
  molecule_id: string;
  molecule_name: string;
  formula: string;
  point_group: string;
  order_h: number;
  elements: string[];
  has_inversion: boolean;
  is_polar: boolean;
  is_chiral: boolean;
  mutual_exclusion: boolean;
  ir_active_modes: string;
  raman_active_modes: string;
  flow_path: string[];
  character_table: {
    classes: string[];
    rows: { irrep: string; values: (number | string)[]; linear: string; quadratic: string }[];
  };
  intuition: string;
}

export interface InorgCftResult {
  d_electrons: number;
  geometry: "octahedral" | "tetrahedral" | "square_planar";
  ligand_id: string;
  ligand_label: string;
  ligand_class: string;
  delta_cm1: number;
  pairing_p_cm1: number;
  spin_state: string;
  cfse_delta: number;
  cfse_kj_mol: number;
  unpaired_electrons: number;
  mu_eff_bm: number;
  jahn_teller: string;
  lambda_abs_nm: number;
  absorbed_color: string;
  observed_color: string;
  observed_hex: string;
  levels: { name: string; rel_energy: number; orbitals: number; electrons: number }[];
  intuition: string;
}

export interface InorgOrganometResult {
  mode: "count" | "cycle";
  // Count mode
  preset_id?: string;
  complex_name?: string;
  metal_group?: number;
  oxidation_state?: number;
  d_count?: number;
  l_ligands?: number;
  x_ligands?: number;
  cp_ligands?: number;
  total_ve?: number;
  stability_class?: string;
  co_ir_shift_note?: string;
  intuition?: string;
  // Cycle mode
  cycle_id?: string;
  cycle_name?: string;
  summary?: string;
  step_index?: number;
  total_steps?: number;
  steps?: {
    step_num: number;
    title: string;
    species: string;
    oxidation_state: string;
    ve_count: string;
    elementary_step: string;
    explanation: string;
    qual_trap: string;
  }[];
  active_step?: {
    step_num: number;
    title: string;
    species: string;
    oxidation_state: string;
    ve_count: string;
    elementary_step: string;
    explanation: string;
    qual_trap: string;
  };
}


export interface ScoopInkwellCandidate {
  id: number;
  title: string;
  student_name: string;
  class_period: string;
  assignment_id: number | null;
  assignment_name: string;
  grade_level: string;
  word_count: number;
  overall_score: number;
  letter_grade: string;
  summary: string;
  excerpt: string;
  created_at: string | null;
}

export interface ScoopIssuesResponse {
  issues: ScoopIssue[];
  inkwell_count: number;
  capabilities: {
    has_gemini_key: boolean;
    image_model: string;
  };
}

export interface ScoopAiPolishResponse {
  suggestion: {
    kicker: string;
    headline: string;
    subhead: string;
    pull_quote: string;
    body?: string;
    editor_note: string;
  };
  model_used: string;
  story: ScoopStory;
}

export interface ScoopAiStoryDraftResponse {
  draft: {
    kicker: string;
    subhead: string;
    dateline: string;
    pull_quote: string;
    body: string;
    word_count: number;
  };
  model_used: string;
}

export interface ScoopLayoutSnapshotItem {
  id: number;
  position: number;
  slot: string;
  col_span: number;
  image_layout: string;
  section_id: number | null;
  page_break_before: boolean;
}

export interface ScoopAutoLayoutResponse {
  issue: ScoopIssue;
  summary: string;
  changed_count: number;
  changes: string[];
  previous_snapshot: ScoopLayoutSnapshotItem[];
}

// ── Analytical Chemistry & Structure Elucidation Studio Types ──

export interface AnalytLabAction {
  tab: "overview" | "codex" | "labs" | "spec-lab" | "chrom-lab" | "cv-lab" | "drills" | "atlas";
  specMode?: "unknown" | "hrms";
  specUnknownId?: string;
  specC?: number;
  specH?: number;
  specN?: number;
  specO?: number;
  specCl?: number;
  specBr?: number;
  chromColumn?: string;
  chromFlow?: number;
  chromAlpha?: number;
  chromK2?: number;
  cvMode?: "cv" | "calib";
  cvN?: number;
  cvScanRate?: number;
  cvK0?: number;
  cvInjectOutlier?: boolean;
  codexUnitId?: string;
  tutorPrompt?: string;
}

export interface AnalytCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway?: string;
      action?: AnalytLabAction;
    }[];
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    topic: string;
    difficulty: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  glossary: { term: string; category: string; explanation: string }[];
  equations: { name: string; formula: string; trap: string }[];
  thinkers: { name: string; era: string; contribution: string }[];
  library: { title: string; author: string; category: string; why: string }[];
}

export interface AnalytSpecResult {
  mode: "unknown" | "hrms";
  unknowns: { id: string; code: string; formula: string }[];
  unknown: {
    id: string;
    code: string;
    formula: string;
    exact_mass: number;
    nominal_m: number;
    ihd: number;
    nitrogen_rule: string;
    isotope_bars: { mz: number; label: string; intensity: number }[];
    ir_bands: string[];
    h1_nmr: string[];
    c13_nmr: string[];
    twod_clues: string[];
    candidates: { id: string; label: string }[];
  };
  verdict: "unsolved" | "correct" | "incorrect";
  feedback: string;
  revealed_name: string | null;
  revealed_smiles: string | null;
  structure_svg: string | null;
  hrms_calc: {
    formula: string;
    monoisotopic_mass: number;
    esi_mh_plus: number;
    nominal_mass: number;
    ihd: number;
    nitrogen_rule: string;
    isotope_summary: string;
    isotope_bars: { mz: number; label: string; intensity: number }[];
  };
}

export interface AnalytChromResult {
  columns: { id: string; label: string }[];
  column_id: string;
  column_label: string;
  column_note: string;
  flow_unit: string;
  flow_min: number;
  flow_max: number;
  flow_rate: number;
  length_mm: number;
  alpha: number;
  k2: number;
  k1: number;
  u_opt: number;
  h_min_um: number;
  h_curr_um: number;
  a_um: number;
  b_term_um: number;
  c_term_um: number;
  plates_n: number;
  plates_opt: number;
  resolution_rs: number;
  baseline_resolved: boolean;
  status_label: string;
  van_deemter_curve: { u: number; H: number; A: number; B_over_u: number; C_u: number }[];
  chromatogram_profile: { t: number; p1: number; p2: number; total: number }[];
}

export interface AnalytElectroCalibResult {
  mode: "cv" | "calib";
  cv: {
    n_electrons: number;
    scan_rate_mv_s: number;
    k0_cm_s: number;
    conc_mm: number;
    ip_ua: number;
    ip_ratio: number;
    delta_ep_nernst_mv: number;
    delta_ep_mv: number;
    e_pa_mv: number;
    e_pc_mv: number;
    psi: number;
    regime: string;
    cv_points: { e_mv: number; i_ua: number; branch: number }[];
    randles_sevcik_series: { scan_rate: number; sqrt_nu: number; ip_ua: number }[];
  };
  calibration: {
    points: { conc: number; signal: number; fitted: number }[];
    slope: number;
    intercept: number;
    r_squared: number;
    s_yx: number;
    lod_mm: number;
    loq_mm: number;
    replicates: number[];
    rep_mean: number;
    rep_sd: number;
    suspect_value: number;
    grubbs_g_calc: number;
    grubbs_g_crit: number;
    outlier_rejected: boolean;
    grubbs_verdict: string;
  };
}

// ── Orgo Advanced PhysOrg & Pericyclics + Chem PhD Quals Mission Studio Types ──

export interface OrgoPhysOrgResult {
  mode: "hammett" | "pericyclic" | "kie_curtin";
  hammett: {
    reactions: { id: string; label: string; rho: number }[];
    substituents: { id: string; label: string; sigma: number; sigma_plus: number; sigma_minus: number }[];
    reaction_id: string;
    reaction_label: string;
    rho: number;
    sigma_scale: string;
    substituent_id: string;
    sigma_value: number;
    log_kx_kh: number;
    kx_kh_ratio: number;
    charge_sign: string;
    intuition: string;
    plot_points: { id: string; sigma: number; log_k: number; rate_ratio: number }[];
  };
  pericyclic: {
    reactions: { id: string; label: string; pi_electrons: number }[];
    reaction_id: string;
    label: string;
    pi_electrons: number;
    huckel_class: string;
    condition: "thermal" | "photochemical";
    mode_result: string;
    frontier_mo: string;
    stereochem: string;
    allowed: boolean;
    explanation: string;
  };
  kie_curtin: {
    temp_k: number;
    ts_symmetry: "symmetric" | "asymmetric";
    primary_kie: number;
    secondary_alpha_normal: number;
    secondary_alpha_inverse: number;
    dg_conf_kj: number;
    ddg_ts_kj: number;
    minor_conformer_pct: number;
    minor_path_product_pct: number;
    product_ratio: number;
    kie_note: string;
    curtin_note: string;
  };
}

export interface ChemQualQuestionItem {
  id: string;
  division: string;
  topic: string;
  difficulty: string;
  stem: string;
  options: string[];
  trap_note: string;
  explanation: string;
  linked_factory: string;
  linked_tab: string;
}

export interface ChemQualCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  divisions: { id: string; code: string; title: string; linked_factory: string; default_tab: string; accent: string }[];
  tracks: { id: string; label: string; division: string }[];
  questions: ChemQualQuestionItem[];
  question_count: number;
  oral_cases: {
    id: string;
    title: string;
    division: string;
    committee_prompt: string;
    adversarial_followups: string[];
    rubric_criteria: string[];
    model_defense: string;
    linked_factory: string;
    linked_tab: string;
  }[];
  chalk_talks: {
    id: string;
    division: string;
    title: string;
    prompt: string;
    options: string[];
    chalkboard_steps: string[];
    linked_factory: string;
    linked_tab: string;
  }[];
  srs_cards: SrsCard[];
}

export interface ChemQualExamAttempt {
  id: number;
  track: string;
  division_filter: string;
  status: string;
  target_questions: number;
  questions_answered: number;
  correct_count: number;
  score_pct: number;
  band: string;
  division_scores: Record<string, { correct: number; total: number; pct: number }>;
  history: { question_id: string; division: string; topic: string; selected_index: number; correct_index: number; is_correct: boolean }[];
  next_question: ChemQualQuestionItem | null;
  created_at: string | null;
  completed_at: string | null;
}

export interface ChemQualReadinessResponse {
  latest_score_pct: number;
  latest_band: string;
  attempts_count: number;
  srs_due: number;
  srs_total: number;
  srs_mastery_pct: number;
  divisions: Record<string, { factory_id: string; division_title: string; default_tab: string; mastery_pct: number; due_now: number; cards_total: number }>;
  attempts: ChemQualExamAttempt[];
}

export interface ChemQualOralResult {
  case_id: string;
  score_100: number;
  band: string;
  word_count: number;
  pillars_covered: string[];
  pillars_missed: string[];
  committee_feedback: string;
  professor_followup: string;
  ai_committee_note: string;
  rubric_criteria: string[];
  model_defense: string;
  linked_factory: string;
  linked_tab: string;
}

export interface ChemQualChalkResult {
  drill_id: string;
  is_correct: boolean;
  correct_index: number;
  chalkboard_steps: string[];
  linked_factory: string;
  linked_tab: string;
}

// ── Artificial Life, Morphogenesis & Emergence (alife) ──

export interface AlifeLabAction {
  tab?:
    | "overview"
    | "codex"
    | "labs"
    | "lenia-lab"
    | "turing-lab"
    | "bioelectric-lab"
    | "evolution-lab"
    | "drills"
    | "atlas";
  caMode?: "conway" | "lenia";
  leniaPreset?: string;
  turingPreset?: string;
  bioPreset?: string;
  evoPreset?: string;
  unitId?: string;
  labId?: string;
  codexUnitId?: string;
}

export interface AlifeCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway?: string;
      action?: AlifeLabAction;
    }[];
  }[];
  lenia_presets: {
    id: string;
    mode: "conway" | "lenia";
    label: string;
    mu: number;
    sigma: number;
    dt: number;
    note: string;
  }[];
  turing_presets: {
    id: string;
    label: string;
    feed_f: number;
    kill_k: number;
    d_u: number;
    d_v: number;
    note: string;
  }[];
  bioelectric_presets: {
    id: string;
    label: string;
    cut_position: number;
    gap_junction_pct: number;
    tail_depolarize: boolean;
    second_cut: boolean;
    note: string;
  }[];
  evolution_presets: {
    id: string;
    label: string;
    search_mode: "objective" | "novelty" | "hybrid";
    mutation_rate: number;
    population_size: number;
    selection_pressure: number;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface AlifeCaLeniaResult {
  mode: "conway" | "lenia";
  mu: number;
  sigma: number;
  kernel_radius: number;
  dt: number;
  density: number;
  growth_band_low: number;
  growth_band_high: number;
  langton_lambda_est: number;
  regime: string;
  verdict: string;
  growth_curve: { u: number; g: number }[];
}

export interface AlifeTuringResult {
  feed_f: number;
  kill_k: number;
  d_u: number;
  d_v: number;
  diffusion_ratio: number;
  discriminant: number;
  turing_instability: boolean;
  steady_u: number;
  steady_v: number;
  wavelength_cells: number;
  regime: string;
  pattern_label: string;
  explanation: string;
}

export interface AlifeBioelectricResult {
  cut_position: number;
  gap_junction_pct: number;
  tail_depolarize: boolean;
  second_cut: boolean;
  dna_mutations: number;
  head_count: number;
  anatomy: "normal_1head" | "two_headed_planarian";
  headline: string;
  explanation: string;
  segments: { index: number; v_mem_mv: number; role: string }[];
}

export interface AlifeEvolutionResult {
  search_mode: "objective" | "novelty" | "hybrid";
  mutation_rate: number;
  population_size: number;
  selection_pressure: number;
  generations: number;
  escaped_local_optimum: boolean;
  peak_discovered_gen: number | null;
  best_fitness: number;
  final_diversity: number;
  verdict: string;
  history: { gen: number; best_fitness: number; mean_fitness: number; diversity: number }[];
  final_agents: { x: number; y: number; fitness: number }[];
}

// ── Signal Processing, DSP & Acoustics (signals) ──

export interface SignalsLabAction {
  tab?:
    | "overview"
    | "codex"
    | "labs"
    | "fourier-lab"
    | "nyquist-lab"
    | "zplane-lab"
    | "fft2d-lab"
    | "drills"
    | "atlas";
  fourierPreset?: string;
  nyquistPreset?: string;
  filterPreset?: string;
  fft2dPreset?: string;
  fft2dMask?: string;
  unitId?: string;
  labId?: string;
  codexUnitId?: string;
}

export interface SignalsCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway?: string;
      action?: SignalsLabAction;
    }[];
  }[];
  fourier_presets: {
    id: string;
    label: string;
    fundamental_hz: number;
    harmonics: number[];
    note: string;
  }[];
  nyquist_presets: {
    id: string;
    label: string;
    signal_hz: number;
    sample_rate_hz: number;
    anti_alias: boolean;
    window_type: "rectangular" | "hann" | "blackman";
    note: string;
  }[];
  filter_presets: {
    id: string;
    label: string;
    pole_r: number;
    pole_angle_deg: number;
    zero_r: number;
    zero_angle_deg: number;
    note: string;
  }[];
  fft2d_presets: {
    id: string;
    label: string;
    recommended_mode: string;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface SignalsFourierResult {
  fundamental_hz: number;
  harmonics: number[];
  rms_power: number;
  time_energy: number;
  freq_energy: number;
  parseval_diff: number;
  thd_pct: number;
  spectral_centroid_hz: number;
  dominant_harmonic: number;
  odd_even_ratio: number;
}

export interface SignalsNyquistResult {
  signal_hz: number;
  sample_rate_hz: number;
  nyquist_hz: number;
  required_min_fs: number;
  is_aliased: boolean;
  alias_hz: number;
  anti_alias: boolean;
  window_type: "rectangular" | "hann" | "blackman";
  window_sidelobe_db: number;
  window_mainlobe_bins: number;
  window_label: string;
  verdict: string;
}

export interface SignalsZPlaneResult {
  pole_r: number;
  pole_angle_deg: number;
  zero_r: number;
  zero_angle_deg: number;
  b_coeffs: number[];
  a_coeffs: number[];
  bibo_stable: boolean;
  filter_kind: string;
  peak_db: number;
  notch_db: number;
  peak_deg: number;
  summary: string;
  impulse: number[];
  bode: { deg: number; db: number; phase_deg: number }[];
}

export interface SignalsFft2dResult {
  scene_id: string;
  mask_mode: string;
  cutoff_radius: number;
  energy_retained_pct: number;
  snr_gain_db: number;
  effect: string;
  note: string;
}

// ── Control Theory, Cybernetics & Robotics (control) ──

export interface ControlLabAction {
  tab?: "overview" | "codex" | "labs" | "pid-lab" | "locus-lab" | "kalman-lab" | "robotics-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  pidPreset?: string;
  locusPreset?: string;
  kalmanPreset?: string;
  roboticsPreset?: string;
}

export interface ControlCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway?: string;
      action?: ControlLabAction;
    }[];
  }[];
  pid_presets: {
    id: string;
    label: string;
    mode: "hover" | "pendulum";
    kp: number;
    ki: number;
    kd: number;
    anti_windup: boolean;
    note: string;
  }[];
  locus_presets: {
    id: string;
    label: string;
    plant_id: string;
    gain_k: number;
    delay_s: number;
    note: string;
  }[];
  kalman_presets: {
    id: string;
    label: string;
    q_noise: number;
    r_noise: number;
    gps_dropout: boolean;
    note: string;
  }[];
  robotics_presets: {
    id: string;
    label: string;
    target_x: number;
    target_y: number;
    elbow_up: boolean;
    q_weight: number;
    r_weight: number;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface ControlPidResult {
  mode: "hover" | "pendulum";
  kp: number;
  ki: number;
  kd: number;
  setpoint: number;
  anti_windup: boolean;
  overshoot_pct: number;
  rise_time_s: number | null;
  settling_time_s: number;
  steady_state_error: number;
  is_stable: boolean;
  peak_value: number;
  summary: string;
  trace: { t: number; y: number; u: number; p_term: number; i_term: number; d_term: number }[];
}

export interface ControlLocusResult {
  plant_id: string;
  gain_k: number;
  delay_s: number;
  bibo_stable: boolean;
  gain_margin_db: number;
  phase_margin_deg: number;
  delay_margin_s: number;
  regime: string;
  summary: string;
  open_poles: number[];
  open_zeros: number[];
  poles: { re: number; im: number }[];
}

export interface ControlKalmanResult {
  q_noise: number;
  r_noise: number;
  gps_dropout: boolean;
  gps_rmse: number;
  imu_rmse: number;
  kalman_rmse: number;
  improvement_pct: number;
  final_gain: number;
  max_sigma: number;
  summary: string;
  series: { t: number; truth: number; gps: number | null; imu: number; est: number; sigma: number }[];
}

export interface ControlRoboticsResult {
  target_x: number;
  target_y: number;
  reachable: boolean;
  theta1_deg: number;
  theta2_deg: number;
  manipulability: number;
  near_singularity: boolean;
  lqr_k: [number, number];
  damping_ratio: number;
  natural_freq: number;
  effort_score: number;
  summary: string;
}

// ── Network Science, Percolation & Synchronization (networks) ──

export interface NetworksLabAction {
  tab?: "overview" | "codex" | "labs" | "topology-lab" | "percolation-lab" | "kuramoto-lab" | "ising-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  topologyPreset?: string;
  percolationPreset?: string;
  kuramotoPreset?: string;
  isingPreset?: string;
}

export interface NetworksCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway?: string;
      action?: NetworksLabAction;
    }[];
  }[];
  topology_presets: {
    id: string;
    label: string;
    model: "watts_strogatz" | "barabasi_albert";
    rewire_p: number;
    attack_mode: "none" | "random" | "targeted";
    remove_count: number;
    note: string;
  }[];
  percolation_presets: {
    id: string;
    label: string;
    mode: "percolation" | "epidemic";
    p_open: number;
    vaccination_mode: "none" | "random" | "hub_targeted";
    vac_pct: number;
    note: string;
  }[];
  kuramoto_presets: {
    id: string;
    label: string;
    coupling_k: number;
    freq_spread: number;
    note: string;
  }[];
  ising_pagerank_presets: {
    id: string;
    label: string;
    mode: "ising" | "pagerank";
    temperature: number;
    damping: number;
    hub_boost: boolean;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface NetworksTopologyResult {
  model: "watts_strogatz" | "barabasi_albert";
  n_nodes: number;
  rewire_p: number;
  attack_mode: string;
  remove_count: number;
  avg_clustering: number;
  avg_path_length: number;
  giant_component_pct: number;
  max_degree: number;
  degree_hist: number[];
  summary: string;
  nodes: { id: number; x: number; y: number; degree: number; removed: boolean; in_giant: boolean }[];
  edges: [number, number][];
}

export interface NetworksPercolationResult {
  mode: "percolation" | "epidemic";
  p_open: number;
  critical_pc: number;
  spanning_cluster: boolean;
  giant_fraction: number;
  cluster_count: number;
  phase: string;
  vaccination_mode: string;
  vac_pct: number;
  r_eff: number;
  infected_peak_pct: number;
  final_attack_pct: number;
  herd_blocked: boolean;
  summary: string;
  grid: number[];
}

export interface NetworksKuramotoResult {
  coupling_k: number;
  freq_spread: number;
  critical_kc: number;
  order_r: number;
  mean_psi: number;
  is_synced: boolean;
  summary: string;
  r_history: { t: number; r: number }[];
  final_phases: number[];
}

export interface NetworksIsingPageRankResult {
  mode: "ising" | "pagerank";
  temperature: number;
  critical_tc: number;
  magnetization: number;
  energy_per_spin: number;
  phase: string;
  damping: number;
  top_node: string;
  summary: string;
  ranks: { id: number; label: string; score: number }[];
}

// ── Active Inference, Bayesian MCMC & Causal Discovery (bayesian) ──

export interface BayesianLabAction {
  tab?: "overview" | "codex" | "labs" | "mcmc-lab" | "causal-lab" | "activeinf-lab" | "bandits-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  mcmcPreset?: string;
  causalPreset?: string;
  activeInfPreset?: string;
  banditPreset?: string;
}

export interface BayesianCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    title: string;
    unit_id: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway?: string;
      action?: BayesianLabAction;
    }[];
  }[];
  mcmc_presets: {
    id: string;
    label: string;
    target: "banana_ridge" | "bimodal_gauss" | "correlated_diag";
    sampler: "hmc" | "mh";
    step_size: number;
    leapfrog_steps: number;
    note: string;
  }[];
  causal_presets: {
    id: string;
    label: string;
    scenario: "confounder_simpson" | "collider_berkson_trap" | "mediator_indirect";
    apply_do: boolean;
    condition_z: boolean;
    note: string;
  }[];
  activeinf_presets: {
    id: string;
    label: string;
    policy_mode: "active_inference" | "greedy_pragmatic" | "pure_epistemic";
    epistemic_weight: number;
    pragmatic_weight: number;
    cue_reliability: number;
    note: string;
  }[];
  bandit_presets: {
    id: string;
    label: string;
    policy: "thompson" | "ucb1" | "epsilon_greedy";
    epsilon: number;
    drift_enabled: boolean;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface BayesianMcmcResult {
  target: "banana_ridge" | "bimodal_gauss" | "correlated_diag";
  sampler: "hmc" | "mh";
  step_size: number;
  leapfrog_steps: number;
  acceptance_pct: number;
  ess_est: number;
  lag1_autocorr: number;
  x_mean: number;
  x_std: number;
  ridge_coverage_pct: number;
  summary: string;
  samples: { x: number; y: number }[];
}

export interface BayesianCausalResult {
  scenario: "confounder_simpson" | "collider_berkson_trap" | "mediator_indirect";
  apply_do: boolean;
  condition_z: boolean;
  observational_diff: number;
  true_ate: number;
  estimated_effect: number;
  bias_error: number;
  backdoor_open: boolean;
  collider_bias_triggered: boolean;
  verdict: string;
  nodes: { id: string; label: string; x: number; y: number }[];
  edges: { src: string; dst: string; severed: boolean }[];
}

export interface BayesianActiveInfResult {
  policy_mode: "active_inference" | "greedy_pragmatic" | "pure_epistemic";
  epistemic_weight: number;
  pragmatic_weight: number;
  cue_reliability: number;
  efe_cue_policy: number;
  efe_gamble_policy: number;
  epistemic_value: number;
  pragmatic_value: number;
  cue_checked_pct: number;
  success_rate_pct: number;
  avg_surprise_nats: number;
  belief_after_cue: number;
  summary: string;
}

export interface BayesianBanditResult {
  policy: "thompson" | "ucb1" | "epsilon_greedy";
  epsilon: number;
  drift_enabled: boolean;
  total_reward: number;
  cumulative_regret: number;
  optimal_pick_pct: number;
  arm_posteriors: { arm: number; alpha: number; beta: number; mean: number; picks: number }[];
  regret_curve: { t: number; regret: number }[];
  summary: string;
}

// ── Topology, Differential Geometry & Knot Theory (topology) ──

export interface TopologyLabAction {
  tab?: "overview" | "codex" | "labs" | "euler-lab" | "holonomy-lab" | "knots-lab" | "tda-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  eulerPreset?: string;
  holonomyPreset?: string;
  knotPreset?: string;
  tdaPreset?: string;
}

export interface TopologyCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: TopologyLabAction;
    }[];
  }[];
  euler_presets: {
    id: string;
    label: string;
    surface: "sphere" | "torus" | "double_torus" | "mobius_strip" | "klein_bottle";
    subdivisions: number;
    bump_amp: number;
    note: string;
  }[];
  holonomy_presets: {
    id: string;
    label: string;
    geometry: "spherical" | "euclidean" | "hyperbolic";
    loop_scale: number;
    note: string;
  }[];
  knot_presets: {
    id: string;
    label: string;
    knot_id: "unknot" | "trefoil_right" | "trefoil_left" | "figure_eight" | "cinquefoil" | "hopf_link";
    r1_twists: number;
    mirrored: boolean;
    note: string;
  }[];
  tda_presets: {
    id: string;
    label: string;
    dataset: "noisy_circle" | "two_clusters" | "figure_eight_loops" | "concentric_rings";
    epsilon: number;
    noise: number;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface TopologyEulerResult {
  surface: "sphere" | "torus" | "double_torus" | "mobius_strip" | "klein_bottle";
  label: string;
  subdivisions: number;
  bump_amp: number;
  genus: number;
  orientable: boolean;
  boundary_components: number;
  vertices: number;
  edges: number;
  faces: number;
  euler_chi: number;
  gauss_bonnet_integral: number;
  gauss_bonnet_expected: number;
  invariance_residual: number;
  k_max: number;
  k_min: number;
  summary: string;
}

export interface TopologyHolonomyResult {
  geometry: "spherical" | "euclidean" | "hyperbolic";
  loop_scale: number;
  curvature_k: number;
  angle_sum_deg: number;
  angular_excess_deg: number;
  holonomy_deg: number;
  enclosed_area: number;
  summary: string;
}

export interface TopologyKnotResult {
  knot_id: "unknot" | "trefoil_right" | "trefoil_left" | "figure_eight" | "cinquefoil" | "hopf_link";
  name: string;
  r1_twists: number;
  mirrored: boolean;
  components: number;
  minimal_crossings: number;
  diagram_crossings: number;
  diagram_writhe: number;
  jones_polynomial: string;
  jones_mirror_reference: string;
  is_chiral: boolean;
  is_tricolorable: boolean;
  is_unknot: boolean;
  summary: string;
}

export interface TopologyTdaResult {
  dataset: "noisy_circle" | "two_clusters" | "figure_eight_loops" | "concentric_rings";
  epsilon: number;
  noise: number;
  points: { x: number; y: number }[];
  edges: number[][];
  triangles: number[][];
  edge_count: number;
  triangle_count: number;
  beta0: number;
  beta1: number;
  max_h1_persistence: number;
  h0_bars: { birth: number; death: number; persistence: number }[];
  h1_bars: { birth: number; death: number; persistence: number }[];
  summary: string;
}

// ── Quantum Computing, Circuits & Error Correction (qcomp) ──

export interface QcompLabAction {
  tab?: "overview" | "codex" | "labs" | "circuit-lab" | "grover-lab" | "qec-lab" | "bb84-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  circuitPreset?: string;
  groverPreset?: string;
  qecPreset?: string;
  bb84Preset?: string;
}

export interface QcompCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: QcompLabAction;
    }[];
  }[];
  circuit_presets: {
    id: string;
    label: string;
    mode: "bell_phi_plus" | "bell_psi_minus" | "product_separable" | "ghz_3qubit";
    ry_theta_deg: number;
    apply_cnot: boolean;
    apply_z_flip: boolean;
    apply_h2: boolean;
    note: string;
  }[];
  grover_presets: {
    id: string;
    label: string;
    target_index: number;
    iterations: number;
    n_qubits: number;
    note: string;
  }[];
  qec_presets: {
    id: string;
    label: string;
    code_type: "bit_flip_3" | "phase_flip_3" | "shor_9";
    error_qubit: number;
    error_type: "none" | "X" | "Z" | "Y";
    physical_p: number;
    note: string;
  }[];
  bb84_presets: {
    id: string;
    label: string;
    eve_rate: number;
    channel_noise: number;
    n_photons: number;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface QcompCircuitResult {
  mode: "bell_phi_plus" | "bell_psi_minus" | "product_separable" | "ghz_3qubit";
  n_qubits: number;
  ry_theta_deg: number;
  apply_cnot: boolean;
  apply_z_flip: boolean;
  apply_h2: boolean;
  entanglement_ebits: number;
  concurrence: number;
  chsh_score: number;
  violates_bell: boolean;
  basis_states: { label: string; amp: number; prob: number }[];
  summary: string;
}

export interface QcompGroverResult {
  n_qubits: number;
  n_states: number;
  target_index: number;
  iterations: number;
  optimal_k: number;
  target_prob_pct: number;
  rotation_deg: number;
  is_overrotated: boolean;
  classical_avg_queries: number;
  amplitudes: { index: number; state: string; amp: number; prob_pct: number; is_target: boolean }[];
  prob_curve: { k: number; prob_pct: number }[];
  summary: string;
}

export interface QcompQecResult {
  code_type: "bit_flip_3" | "phase_flip_3" | "shor_9";
  error_qubit: number;
  error_type: "none" | "X" | "Z" | "Y";
  physical_p: number;
  logical_p: number;
  below_threshold: boolean;
  s0: number;
  s1: number;
  syndrome_label: string;
  detected: boolean;
  recovered: boolean;
  logical_corrupted: boolean;
  threshold_curve: { p: number; physical: number; logical: number }[];
  summary: string;
}

export interface QcompBb84Result {
  n_photons: number;
  eve_rate: number;
  channel_noise: number;
  sifted_bits: number;
  error_bits: number;
  qber_pct: number;
  shor_preskill_bound_pct: number;
  eve_detected: boolean;
  key_secure: boolean;
  sample_photons: {
    idx: number;
    alice_bit: number;
    alice_basis: string;
    eve_intercepted: boolean;
    bob_basis: string;
    sifted: boolean;
    match: boolean;
  }[];
  summary: string;
}

// ── Reinforcement Learning, Control Games & World Models (rlworld) ──

export interface RlworldLabAction {
  tab?: "overview" | "codex" | "labs" | "mdp-lab" | "cliff-lab" | "mcts-lab" | "align-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  mdpPreset?: string;
  cliffPreset?: string;
  mctsPreset?: string;
  alignPreset?: string;
}

export interface RlworldCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: RlworldLabAction;
    }[];
  }[];
  mdp_presets: {
    id: string;
    label: string;
    gamma: number;
    slip_prob: number;
    living_cost: number;
    note: string;
  }[];
  cliff_presets: {
    id: string;
    label: string;
    algorithm: "sarsa" | "q_learning";
    epsilon: number;
    alpha: number;
    episodes: number;
    note: string;
  }[];
  mcts_presets: {
    id: string;
    label: string;
    c_puct: number;
    simulations: number;
    prior_bias_trap: boolean;
    note: string;
  }[];
  align_presets: {
    id: string;
    label: string;
    opt_pressure: number;
    kl_beta: number;
    proxy_gap: number;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface RlworldMdpResult {
  gamma: number;
  slip_prob: number;
  living_cost: number;
  start_value: number;
  policy_regime: "safe_high_road" | "risky_low_road";
  path_steps: number;
  path: { row: number; col: number }[];
  cells: { row: number; col: number; kind: string; value: number; arrow: string }[];
  summary: string;
}

export interface RlworldCliffResult {
  algorithm: "sarsa" | "q_learning";
  epsilon: number;
  alpha: number;
  episodes: number;
  avg_return_last50: number;
  cliff_falls: number;
  safe_rim_used: boolean;
  learned_path: { row: number; col: number }[];
  return_curve: { ep: number; ret: number }[];
  summary: string;
}

export interface RlworldMctsResult {
  c_puct: number;
  simulations: number;
  prior_bias_trap: boolean;
  chosen_move: string;
  escaped_trap: boolean;
  arms: {
    move: string;
    label: string;
    prior: number;
    visits: number;
    visit_pct: number;
    q_value: number;
    true_minimax: number;
  }[];
  summary: string;
}

export interface RlworldAlignResult {
  opt_pressure: number;
  kl_beta: number;
  proxy_gap: number;
  effective_kl: number;
  proxy_score: number;
  true_score: number;
  goodhart_gap: number;
  hacking_triggered: boolean;
  curve: { pressure: number; proxy: number; true: number }[];
  summary: string;
}

// ── Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices (zkcrypto) ──

export interface ZkcryptoLabAction {
  tab?: "overview" | "codex" | "labs" | "ecc-lab" | "shamir-lab" | "zkp-lab" | "lwe-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  eccPreset?: string;
  shamirPreset?: string;
  zkpPreset?: string;
  lwePreset?: string;
}

export interface ZkcryptoCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: ZkcryptoLabAction;
    }[];
  }[];
  ecc_presets: {
    id: string;
    label: string;
    alice_secret: number;
    bob_secret: number;
    eve_guess: number;
    note: string;
  }[];
  shamir_presets: {
    id: string;
    label: string;
    secret: number;
    threshold: number;
    total_shares: number;
    active_indices: number[];
    note: string;
  }[];
  zkp_presets: {
    id: string;
    label: string;
    honest_prover: boolean;
    rounds: number;
    seed: number;
    note: string;
  }[];
  lwe_presets: {
    id: string;
    label: string;
    basis_mode: "good" | "bad";
    noise_sigma: number;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface ZkcryptoEccResult {
  prime_p: number;
  curve_order: number;
  generator: { x: number; y: number };
  alice_secret: number;
  bob_secret: number;
  eve_guess: number;
  alice_pub: { x: number; y: number };
  bob_pub: { x: number; y: number };
  eve_pub: { x: number; y: number };
  shared_secret: { x: number; y: number };
  shared_match: boolean;
  eve_cracked: boolean;
  hop_trace: { k: number; x: number; y: number }[];
  curve_points: { x: number; y: number }[];
  summary: string;
}

export interface ZkcryptoShamirResult {
  prime_p: number;
  secret: number;
  threshold: number;
  total_shares: number;
  active_indices: number[];
  recovered_secret: number | null;
  is_exact_recovery: boolean;
  missing_shares: number;
  entropy_remaining_bits: number;
  shares: { x: number; y: number; active: boolean }[];
  true_curve: { x: number; y: number }[];
  rival_curves: { secret: number; points: { x: number; y: number }[] }[];
  summary: string;
}

export interface ZkcryptoZkpResult {
  honest_prover: boolean;
  rounds: number;
  accepted: boolean;
  caught_round: number | null;
  escape_prob_pct: number;
  catch_prob_pct: number;
  leakage_bits: number;
  node_colors: number[];
  challenge_edge: { u: number; v: number; valid: boolean };
  round_log: { round: number; u: number; v: number; color_u: number; color_v: number; valid: boolean }[];
  soundness_curve: { round: number; escape_pct: number }[];
  summary: string;
}

export interface ZkcryptoLweResult {
  basis_mode: "good" | "bad";
  noise_sigma: number;
  basis_vectors: { x: number; y: number }[];
  hadamard_ratio: number;
  true_point: { x: number; y: number };
  target_point: { x: number; y: number };
  babai_point: { x: number; y: number };
  babai_recovered: boolean;
  decryption_error_pct: number;
  regime: "insecure_linear_break" | "goldilocks_secure" | "decryption_wrap_failure";
  lattice_points: { x: number; y: number }[];
  noise_curve: { sigma: number; error_pct: number }[];
  summary: string;
}

// ── Architecture, Structures & Urban Systems (architecture) ──

export interface ArchitectureLabAction {
  tab?: "overview" | "codex" | "labs" | "truss-lab" | "braess-lab" | "solar-lab" | "seismic-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  trussPreset?: string;
  braessPreset?: string;
  solarPreset?: string;
  seismicPreset?: string;
}

export interface ArchitectureCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: ArchitectureLabAction;
    }[];
  }[];
  truss_presets: {
    id: string;
    label: string;
    load_kn: number;
    truss_height_m: number;
    load_pos: "left" | "center" | "right";
    capacity_kn: number;
    note: string;
  }[];
  braess_presets: {
    id: string;
    label: string;
    shortcut_open: boolean;
    shortcut_delay: number;
    demand_scale: number;
    note: string;
  }[];
  solar_presets: {
    id: string;
    label: string;
    season: "winter" | "summer";
    overhang_m: number;
    thermal_mass: number;
    r_value: number;
    note: string;
  }[];
  seismic_presets: {
    id: string;
    label: string;
    tmd_mass_ratio: number;
    tmd_tuning: number;
    tmd_damping: number;
    quake_freq_hz: number;
    base_isolated: boolean;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface ArchitectureTrussResult {
  load_kn: number;
  truss_height_m: number;
  load_pos: "left" | "center" | "right";
  capacity_kn: number;
  reaction_left_kn: number;
  reaction_right_kn: number;
  max_abs_force_kn: number;
  factor_of_safety: number;
  overloaded_count: number;
  nodes: { id: number; x: number; y: number; support: string; load_kn: number }[];
  members: {
    id: string;
    u: number;
    v: number;
    group: string;
    force_kn: number;
    state: "tension" | "compression" | "zero";
    utilization_pct: number;
    overloaded: boolean;
  }[];
  summary: string;
}

export interface ArchitectureBraessResult {
  shortcut_open: boolean;
  shortcut_delay: number;
  demand_scale: number;
  closed_commute_min: number;
  eq_commute_min: number;
  delta_min: number;
  paradox_active: boolean;
  price_of_anarchy: number;
  shortcut_share: number;
  top_share: number;
  bottom_share: number;
  edge_flows: { s_a: number; a_e: number; s_b: number; b_e: number; a_b: number };
  toll_curve: { toll_min: number; commute_min: number; shortcut_pct: number }[];
  summary: string;
}

export interface ArchitectureSolarResult {
  season: "winter" | "summer";
  overhang_m: number;
  thermal_mass: number;
  r_value: number;
  solar_alt_deg: number;
  sunlit_pct: number;
  comfort_hours: number;
  min_indoor_c: number;
  max_indoor_c: number;
  daily_swing_c: number;
  hourly: { hour: number; t_out: number; t_in: number; solar_kw: number }[];
  summary: string;
}

export interface ArchitectureSeismicResult {
  tmd_mass_ratio: number;
  tmd_tuning: number;
  tmd_damping: number;
  quake_freq_hz: number;
  base_isolated: boolean;
  quake_amp: number;
  bare_quake_amp: number;
  sway_reduction_pct: number;
  peak_amp: number;
  collapse_risk: boolean;
  spectrum: { freq_hz: number; amp: number; bare_amp: number }[];
  summary: string;
}

// ── Pharmacology, Dosing & Immunology (pharma) ──

export interface PharmaLabAction {
  tab?: "overview" | "codex" | "labs" | "pk-lab" | "receptor-lab" | "immunity-lab" | "resistance-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  pkPreset?: string;
  receptorPreset?: string;
  immunityPreset?: string;
  resistancePreset?: string;
}

export interface PharmaCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: PharmaLabAction;
    }[];
  }[];
  pk_presets: {
    id: string;
    label: string;
    dose_mg: number;
    interval_h: number;
    half_life_h: number;
    loading_mult: number;
    clearance_scale: number;
    note: string;
  }[];
  receptor_presets: {
    id: string;
    label: string;
    mode: "full_agonist" | "competitive" | "noncompetitive" | "partial_agonist";
    inhibitor_conc: number;
    hill_n: number;
    note: string;
  }[];
  immunity_presets: {
    id: string;
    label: string;
    memory_primed: boolean;
    immune_strength: number;
    virulence_rate: number;
    note: string;
  }[];
  resistance_presets: {
    id: string;
    label: string;
    antibiotic_conc: number;
    stop_day: number;
    combo_therapy: boolean;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface PharmaPkResult {
  dose_mg: number;
  interval_h: number;
  half_life_h: number;
  loading_mult: number;
  clearance_scale: number;
  mec_mg_l: number;
  mtc_mg_l: number;
  peak_conc: number;
  trough_ss: number;
  ss_avg: number;
  time_to_mec_h: number | null;
  in_window_h: number;
  toxic_h: number;
  status: "therapeutic" | "subtherapeutic" | "toxic_accumulation";
  profile: { hour: number; conc: number }[];
  summary: string;
}

export interface PharmaReceptorResult {
  mode: "full_agonist" | "competitive" | "noncompetitive" | "partial_agonist";
  inhibitor_conc: number;
  hill_n: number;
  ec50_nm: number;
  emax_pct: number;
  fold_shift: number;
  surmountable: boolean;
  effect_at_10nm: number;
  effect_at_1000nm: number;
  curve: { log_c: number; conc_nm: number; effect: number; baseline_effect: number }[];
  summary: string;
}

export interface PharmaImmunityResult {
  memory_primed: boolean;
  immune_strength: number;
  virulence_rate: number;
  peak_pathogen: number;
  peak_antibody: number;
  clearance_day: number | null;
  symptomatic: boolean;
  series: { day: number; pathogen: number; b_cells: number; antibody: number }[];
  summary: string;
}

export interface PharmaResistanceResult {
  antibiotic_conc: number;
  stop_day: number;
  combo_therapy: boolean;
  mic: number;
  mpc: number;
  end_sensitive: number;
  end_resistant: number;
  resistant_share_pct: number;
  cleared: boolean;
  in_msw: boolean;
  outcome: "eradicated" | "resistant_takeover" | "sensitive_relapse";
  series: { day: number; sensitive: number; resistant: number; total: number }[];
  summary: string;
}

// ── Visual Design, Typography & Color Science (design) ──

export interface DesignLabAction {
  tab?: "overview" | "codex" | "labs" | "color-lab" | "type-lab" | "gestalt-lab" | "optics-lab" | "drills" | "atlas";
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  colorPreset?: string;
  typePreset?: string;
  gestaltPreset?: string;
  opticsPreset?: string;
}

export interface DesignCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: LoreUnit[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: DesignLabAction;
    }[];
  }[];
  color_presets: {
    id: string;
    label: string;
    hue_deg: number;
    lightness: number;
    chroma: number;
    bg_hex_mode: "dark" | "light";
    note: string;
  }[];
  type_presets: {
    id: string;
    label: string;
    base_px: number;
    scale_ratio: number;
    line_height: number;
    measure_ch: number;
    grid_unit_px: number;
    note: string;
  }[];
  gestalt_presets: {
    id: string;
    label: string;
    inner_gap_px: number;
    outer_gap_px: number;
    color_contrast: number;
    common_region: boolean;
    accent_ratio: number;
    note: string;
  }[];
  optics_presets: {
    id: string;
    label: string;
    focal_length_mm: number;
    aperture_f: number;
    subject_dist_m: number;
    sensor_crop: number;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface DesignColorResult {
  hue_deg: number;
  lightness: number;
  chroma: number;
  bg_hex_mode: "dark" | "light";
  bg_hex: string;
  hsl_hex: string;
  hsl_lum: number;
  hsl_contrast: number;
  hsl_wcag: "AAA" | "AA" | "AA-Large" | "FAIL";
  oklch_hex: string;
  oklch_lum: number;
  oklch_contrast: number;
  oklch_wcag: "AAA" | "AA" | "AA-Large" | "FAIL";
  gamut_clipped: boolean;
  hsl_lum_swing: number;
  oklch_lum_swing: number;
  sweep: { hue_deg: number; hsl_lum: number; oklch_lum: number; hsl_hex: string; oklch_hex: string }[];
  summary: string;
}

export interface DesignTypographyResult {
  base_px: number;
  scale_ratio: number;
  line_height: number;
  measure_ch: number;
  grid_unit_px: number;
  h1_body_ratio: number;
  ideal_line_height: number;
  readability_score: number;
  regime: "optimal_editorial" | "wall_of_text" | "cramped_tight" | "flat_hierarchy";
  steps: { role: string; size_px: number; raw_line_px: number; snapped_line_px: number; overshoot_px: number }[];
  summary: string;
}

export interface DesignGestaltResult {
  inner_gap_px: number;
  outer_gap_px: number;
  proximity_ratio: number;
  color_contrast: number;
  common_region: boolean;
  accent_ratio: number;
  accent_count: number;
  dominant_cue: "proximity" | "common_region" | "similarity" | "ambiguous_soup";
  grouping_clarity: number;
  popout_score: number;
  hierarchy_score: number;
  scan_time_ms: number;
  verdict: "crisp_hierarchy" | "region_anchored" | "ambiguous_grid" | "cluttered_overhighlight";
  tiles: { id: number; cluster: number; x: number; y: number; is_accent: boolean }[];
  summary: string;
}

export interface DesignOpticsResult {
  focal_length_mm: number;
  aperture_f: number;
  subject_dist_m: number;
  sensor_crop: number;
  coc_mm: number;
  eq_focal_mm: number;
  fov_deg: number;
  pupil_mm: number;
  hyperfocal_m: number;
  near_m: number;
  far_m: number | null;
  dof_m: number | null;
  infinite_dof: boolean;
  bg_bokeh_ratio: number;
  blur_profile: { dist_m: number; blur_mm: number; in_focus: boolean }[];
  summary: string;
}

export interface GeometryLabAction {
  tab?:
    | "overview"
    | "codex"
    | "labs"
    | "unit-circle-lab"
    | "triangle-lab"
    | "conics-lab"
    | "spatial-lab"
    | "drills"
    | "atlas";
  unitCirclePreset?: string;
  trianglePreset?: string;
  conicPreset?: string;
  spatialPreset?: string;
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
}

export interface GeometryCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: GeometryLabAction;
    }[];
  }[];
  unit_circle_presets: {
    id: string;
    label: string;
    angle_deg: number;
    radius: number;
    freq: number;
    note: string;
  }[];
  triangle_presets: {
    id: string;
    label: string;
    side_a: number;
    side_b: number;
    angle_c_deg: number;
    note: string;
  }[];
  conics_presets: {
    id: string;
    label: string;
    eccentricity: number;
    semi_latus: number;
    note: string;
  }[];
  spatial_presets: {
    id: string;
    label: string;
    shape: "cube" | "sphere" | "cone" | "pyramid";
    scale_k: number;
    yaw_deg: number;
    pitch_deg: number;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface GeometryUnitCircleResult {
  angle_deg: number;
  radius: number;
  freq: number;
  radians: number;
  cos_val: number;
  sin_val: number;
  tan_val: number | null;
  x: number;
  y: number;
  quadrant: string;
  arc_length: number;
  pythagorean_check: number;
  wave: { deg: number; sin_val: number; cos_val: number }[];
  summary: string;
}

export interface GeometryTriangleResult {
  side_a: number;
  side_b: number;
  angle_c_deg: number;
  side_c: number;
  angle_a_deg: number;
  angle_b_deg: number;
  area: number;
  perimeter: number;
  pythag_delta: number;
  classification: "right" | "obtuse" | "acute";
  vertices: { x: number; y: number }[];
  summary: string;
}

export interface GeometryConicResult {
  eccentricity: number;
  semi_latus: number;
  conic_type: "circle" | "ellipse" | "parabola" | "hyperbola";
  bound_orbit: boolean;
  periapsis: number;
  apoapsis: number | null;
  semi_major_a: number | null;
  semi_minor_b: number | null;
  points: { x: number; y: number }[];
  summary: string;
}

export interface GeometrySpatialResult {
  shape: "cube" | "sphere" | "cone" | "pyramid";
  scale_k: number;
  yaw_deg: number;
  pitch_deg: number;
  surface_area: number;
  volume: number;
  area_multiplier: number;
  volume_multiplier: number;
  sa_to_vol_ratio: number;
  projected_edges: { x1: number; y1: number; x2: number; y2: number }[];
  summary: string;
}

export interface CodingLabAction {
  tab?:
    | "overview"
    | "codex"
    | "labs"
    | "exec-lab"
    | "stack-lab"
    | "logic-lab"
    | "collections-lab"
    | "drills"
    | "atlas";
  execPreset?: string;
  stackPreset?: string;
  logicPreset?: string;
  collectionsPreset?: string;
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
}

export interface CodingCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: CodingLabAction;
    }[];
  }[];
  exec_presets: {
    id: string;
    label: string;
    program_id: "sum_loop" | "alias_mutation" | "fizz_filter" | "binary_halving";
    n_value: number;
    step_limit: number;
    note: string;
  }[];
  stack_presets: {
    id: string;
    label: string;
    mode: "factorial" | "fibonacci" | "countdown_bug" | "power_fast";
    n_arg: number;
    memoize: boolean;
    note: string;
  }[];
  logic_presets: {
    id: string;
    label: string;
    op_mode: "and_guard" | "or_fallback" | "demorgan_not" | "nested_elif";
    cond_a: boolean;
    cond_b: boolean;
    cond_c: boolean;
    note: string;
  }[];
  collections_presets: {
    id: string;
    label: string;
    structure: "array" | "hashmap" | "linked_list";
    size_n: number;
    lookup_mode: "by_index" | "by_value_search" | "insert_front" | "key_lookup";
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface CodingExecResult {
  program_id: "sum_loop" | "alias_mutation" | "fizz_filter" | "binary_halving";
  n_value: number;
  steps: {
    step_num: number;
    line_no: number;
    code_line: string;
    vars: Record<string, string | number>;
    output_log: string[];
    note: string;
  }[];
  final_vars: Record<string, string | number>;
  total_steps: number;
  hit_limit: boolean;
  summary: string;
}

export interface CodingStackResult {
  mode: "factorial" | "fibonacci" | "countdown_bug" | "power_fast";
  n_arg: number;
  memoize: boolean;
  frames: {
    depth: number;
    label: string;
    arg: number;
    ret_val: number | null;
    cache_hit: boolean;
  }[];
  total_calls: number;
  max_depth: number;
  overflowed: boolean;
  result: number | null;
  summary: string;
}

export interface CodingLogicResult {
  op_mode: "and_guard" | "or_fallback" | "demorgan_not" | "nested_elif";
  cond_a: boolean;
  cond_b: boolean;
  cond_c: boolean;
  result_bool: boolean;
  evaluated_nodes: string[];
  skipped_nodes: string[];
  short_circuited: boolean;
  truth_equiv: string;
  branch_taken: string;
  summary: string;
}

export interface CodingCollectionResult {
  structure: "array" | "hashmap" | "linked_list";
  size_n: number;
  lookup_mode: "by_index" | "by_value_search" | "insert_front" | "key_lookup";
  ops_count: number;
  big_o_label: string;
  memory_contiguous: boolean;
  slots: { idx: number; label: string; touched: boolean; hit: boolean }[];
  speedup_vs_scan: number;
  summary: string;
}

export interface GeoscienceLabAction {
  tab?:
    | "overview"
    | "codex"
    | "labs"
    | "plate-lab"
    | "seismic-lab"
    | "atmosphere-lab"
    | "climate-lab"
    | "drills"
    | "atlas";
  platePreset?: string;
  seismicPreset?: string;
  atmospherePreset?: string;
  climatePreset?: string;
  codexUnitId?: string;
  labId?: string;
  unitId?: string;
}

export interface GeoscienceCurriculum {
  factory_id: string;
  title: string;
  subtitle: string;
  units: {
    id: string;
    code: string;
    title: string;
    subtitle: string;
    duration_min: number;
    accent: string;
    description: string;
    key_concepts: string[];
  }[];
  labs: {
    id: string;
    unit_id: string;
    title: string;
    target_tab: string;
    goal: string;
    steps: {
      id: string;
      title: string;
      instruction: string;
      intuition: string;
      takeaway: string;
      action?: GeoscienceLabAction;
    }[];
  }[];
  plate_presets: {
    id: string;
    label: string;
    boundary_type: "convergent_subduction" | "convergent_collision" | "divergent_ridge" | "transform_fault";
    speed_cm_yr: number;
    age_myr: number;
    note: string;
  }[];
  seismic_presets: {
    id: string;
    label: string;
    epicenter_km: number;
    magnitude_mw: number;
    core_angle_deg: number;
    note: string;
  }[];
  atmosphere_presets: {
    id: string;
    label: string;
    latitude_deg: number;
    wind_speed_ms: number;
    mountain_height_km: number;
    sea_temp_c: number;
    note: string;
  }[];
  climate_presets: {
    id: string;
    label: string;
    co2_ppm: number;
    albedo: number;
    freshwater_melt: number;
    note: string;
  }[];
  quiz_questions: {
    id: string;
    unit_id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[];
  rubric_challenges: {
    id: string;
    unit_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
  }[];
  srs_cards: SrsCard[];
  landmarks: { title: string; finding: string; lesson: string }[];
  library: { title: string; author: string; category: string; why: string }[];
  glossary: { term: string; definition: string }[];
  related_videos: { youtube_id: string; title: string; channel: string; focus: string }[];
}

export interface GeosciencePlateResult {
  boundary_type: "convergent_subduction" | "convergent_collision" | "divergent_ridge" | "transform_fault";
  speed_cm_yr: number;
  age_myr: number;
  displacement_km: number;
  trench_or_peak_km: number;
  quake_depth_km: number;
  volcanism_level: string;
  crust_profile: { x: number; y_left: number; y_right: number }[];
  summary: string;
}

export interface GeoscienceSeismicResult {
  epicenter_km: number;
  magnitude_mw: number;
  core_angle_deg: number;
  p_arrival_s: number;
  s_arrival_s: number;
  sp_lag_s: number;
  energy_vs_m5: number;
  s_wave_blocked: boolean;
  p_shadow_zone: boolean;
  seismogram: { t_s: number; amp: number }[];
  summary: string;
}

export interface GeoscienceAtmosphereResult {
  latitude_deg: number;
  wind_speed_ms: number;
  mountain_height_km: number;
  sea_temp_c: number;
  coriolis_f_1e4: number;
  deflection_side: "right_nh" | "left_sh" | "none_equator";
  hadley_band: "trade_winds" | "westerlies" | "polar_easterlies";
  windward_summit_c: number;
  leeward_foehn_c: number;
  rain_shadow_ratio: number;
  cyclone_viable: boolean;
  profile: { dist_km: number; elev_km: number; temp_c: number; rain_mm: number }[];
  summary: string;
}

export interface GeoscienceClimateResult {
  co2_ppm: number;
  albedo: number;
  freshwater_melt: number;
  radiative_forcing_wm2: number;
  delta_t_c: number;
  surface_temp_c: number;
  amoc_sv: number;
  amoc_state: "strong" | "weakened" | "collapsed";
  climate_regime: "snowball" | "ice_age" | "holocene_temperate" | "hothouse";
  timeline: { yr: number; temp_c: number; amoc_sv: number }[];
  summary: string;
}

export interface HistoryDbStats {
  db_size_bytes: number;
  wal_size_bytes: number;
  total_bytes: number;
}

export interface HistoryBuckets {
  srs_reviews: number;
  srs_reviewed_cards: number;
  lab_progress: number;
  drill_attempts: number;
  exam_attempts: number;
  exam_breakdown: Record<string, number>;
  athena_messages: number;
  saved_discussions: number;
  codex_notes: number;
  custom_deep_dives: number;
  forge_items: number;
  press_items: number;
  videos: number;
}

export interface FactoryActivityRow {
  factory_id: string;
  factory_name: string;
  wing: "lore" | "forge" | "press" | "missions";
  accent_color: string;
  srs_reviews: number;
  labs: number;
  drills: number;
  athena_messages: number;
  saved_discussions: number;
  codex_notes: number;
  exam_attempts: number;
  videos: number;
  total: number;
}

export interface HistoryTimelineItem {
  id: string;
  kind: "athena" | "srs" | "lab" | "drill" | "note" | "exam";
  record_type?: "athena_message" | "srs_review" | "lab_progress" | "drill_attempt" | "codex_note" | "saved_discussion" | "exam_attempt";
  record_id?: string;
  exportable?: boolean;
  factory_id: string;
  factory_name: string;
  title: string;
  subtitle: string;
  timestamp: string;
}

export interface HistoryExportRequest {
  source_type: "codex_note" | "saved_discussion";
  source_id: number;
  destination: "scoop" | "inkwell";
  issue_id?: number;
}

export interface HistoryExportResponse {
  ok: boolean;
  destination: "scoop" | "inkwell";
  issue_id?: number;
  story_id?: number;
  submission_id?: number;
  title: string;
  rubric_name?: string;
}

export interface HistorySummaryResponse {
  db_stats: HistoryDbStats;
  buckets: HistoryBuckets;
  by_factory: FactoryActivityRow[];
  timeline: HistoryTimelineItem[];
}

export type HistoryCleanCategory =
  | "athena_messages"
  | "srs_progress"
  | "lab_progress"
  | "drill_attempts"
  | "exam_attempts"
  | "saved_discussions"
  | "codex_notes"
  | "custom_deep_dives"
  | "forge_items"
  | "press_items"
  | "videos";

export interface HistoryCleanRequest {
  scope?: "all" | "wing" | "factory";
  wing?: "lore" | "forge" | "press" | "missions";
  factory_id?: string;
  categories: HistoryCleanCategory[];
  older_than_days?: number;
  dry_run?: boolean;
  compact_db?: boolean;
}

export interface DatabaseCompactResponse {
  status: string;
  before_bytes: number;
  after_bytes: number;
  reclaimed_bytes: number;
  wal_checkpoint: number[] | null;
}

export interface HistoryCleanResponse {
  dry_run: boolean;
  scope: string;
  wing?: string | null;
  factory_id?: string | null;
  older_than_days?: number | null;
  counts: Record<string, number>;
  total: number;
  protected_untouched: Record<string, number>;
  compact: DatabaseCompactResponse | null;
}






