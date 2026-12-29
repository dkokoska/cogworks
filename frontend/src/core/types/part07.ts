import type { LoreUnit, SrsCard } from "./part01";
import type { ScoopIssue, ScoopStory } from "./part06";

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

