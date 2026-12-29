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

