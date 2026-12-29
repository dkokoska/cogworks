import type { LoreUnit, SrsCard } from "./part01";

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

