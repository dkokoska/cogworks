import type { LoreUnit, SrsCard } from "./part01";
import type { PhilosophyLabAction } from "./part03";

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

