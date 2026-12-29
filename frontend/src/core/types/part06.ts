import type { SrsCard } from "./part01";
import type { SysthinkLabAction } from "./part05";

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

