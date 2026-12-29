import type { LoreUnit, SrsCard } from "./part01";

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

