import type { LoreUnit, SrsCard } from "./part01";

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






