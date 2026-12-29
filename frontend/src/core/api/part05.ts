import { IS_STANDALONE, apiJson } from "./client";
import { offlineStore } from "../../standalone/offlineStore";
import type { CodexNoteItem } from "../types";

export const part05Api = {
  async evaluateQcompBb84(payload?: {
    eve_rate?: number;
    channel_noise?: number;
    n_photons?: number;
    seed?: number;
  }): Promise<import("../types").QcompBb84Result> {
    if (IS_STANDALONE) return offlineStore.evaluateQcompBb84Offline(payload);
    return apiJson("/api/factories/qcomp/labs/bb84", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkQcompQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkQcompQuizOffline(payload);
    return apiJson("/api/factories/qcomp/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Reinforcement Learning, Control Games & World Models (rlworld) ──
  async getRlworldCurriculum(): Promise<import("../types").RlworldCurriculum> {
    if (IS_STANDALONE) return offlineStore.getRlworldCurriculum();
    return apiJson("/api/factories/rlworld/curriculum");
  },

  async evaluateRlworldMdp(payload?: {
    gamma?: number;
    slip_prob?: number;
    living_cost?: number;
  }): Promise<import("../types").RlworldMdpResult> {
    if (IS_STANDALONE) return offlineStore.evaluateRlworldMdpOffline(payload);
    return apiJson("/api/factories/rlworld/labs/mdp", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateRlworldCliff(payload?: {
    algorithm?: "sarsa" | "q_learning";
    epsilon?: number;
    alpha?: number;
    episodes?: number;
    seed?: number;
  }): Promise<import("../types").RlworldCliffResult> {
    if (IS_STANDALONE) return offlineStore.evaluateRlworldCliffOffline(payload);
    return apiJson("/api/factories/rlworld/labs/cliff", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateRlworldMcts(payload?: {
    c_puct?: number;
    simulations?: number;
    prior_bias_trap?: boolean;
    seed?: number;
  }): Promise<import("../types").RlworldMctsResult> {
    if (IS_STANDALONE) return offlineStore.evaluateRlworldMctsOffline(payload);
    return apiJson("/api/factories/rlworld/labs/mcts", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateRlworldAlign(payload?: {
    opt_pressure?: number;
    kl_beta?: number;
    proxy_gap?: number;
  }): Promise<import("../types").RlworldAlignResult> {
    if (IS_STANDALONE) return offlineStore.evaluateRlworldAlignOffline(payload);
    return apiJson("/api/factories/rlworld/labs/align", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkRlworldQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkRlworldQuizOffline(payload);
    return apiJson("/api/factories/rlworld/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices (zkcrypto) ──
  async getZkcryptoCurriculum(): Promise<import("../types").ZkcryptoCurriculum> {
    if (IS_STANDALONE) return offlineStore.getZkcryptoCurriculum();
    return apiJson("/api/factories/zkcrypto/curriculum");
  },

  async evaluateZkcryptoEcc(payload?: {
    alice_secret?: number;
    bob_secret?: number;
    eve_guess?: number;
  }): Promise<import("../types").ZkcryptoEccResult> {
    if (IS_STANDALONE) return offlineStore.evaluateZkcryptoEccOffline(payload);
    return apiJson("/api/factories/zkcrypto/labs/ecc", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateZkcryptoShamir(payload?: {
    secret?: number;
    threshold?: number;
    total_shares?: number;
    active_indices?: number[];
    seed?: number;
  }): Promise<import("../types").ZkcryptoShamirResult> {
    if (IS_STANDALONE) return offlineStore.evaluateZkcryptoShamirOffline(payload);
    return apiJson("/api/factories/zkcrypto/labs/shamir", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateZkcryptoZkp(payload?: {
    honest_prover?: boolean;
    rounds?: number;
    seed?: number;
  }): Promise<import("../types").ZkcryptoZkpResult> {
    if (IS_STANDALONE) return offlineStore.evaluateZkcryptoZkpOffline(payload);
    return apiJson("/api/factories/zkcrypto/labs/zkp", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateZkcryptoLwe(payload?: {
    basis_mode?: "good" | "bad";
    noise_sigma?: number;
    seed?: number;
  }): Promise<import("../types").ZkcryptoLweResult> {
    if (IS_STANDALONE) return offlineStore.evaluateZkcryptoLweOffline(payload);
    return apiJson("/api/factories/zkcrypto/labs/lwe", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkZkcryptoQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkZkcryptoQuizOffline(payload);
    return apiJson("/api/factories/zkcrypto/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Architecture, Structures & Urban Systems (architecture) ──
  async getArchitectureCurriculum(): Promise<import("../types").ArchitectureCurriculum> {
    if (IS_STANDALONE) return offlineStore.getArchitectureCurriculum();
    return apiJson("/api/factories/architecture/curriculum");
  },

  async evaluateArchitectureTruss(payload?: {
    load_kn?: number;
    truss_height_m?: number;
    load_pos?: "left" | "center" | "right";
    capacity_kn?: number;
  }): Promise<import("../types").ArchitectureTrussResult> {
    if (IS_STANDALONE) return offlineStore.evaluateArchitectureTrussOffline(payload);
    return apiJson("/api/factories/architecture/labs/truss", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateArchitectureBraess(payload?: {
    shortcut_open?: boolean;
    shortcut_delay?: number;
    demand_scale?: number;
  }): Promise<import("../types").ArchitectureBraessResult> {
    if (IS_STANDALONE) return offlineStore.evaluateArchitectureBraessOffline(payload);
    return apiJson("/api/factories/architecture/labs/braess", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateArchitectureSolar(payload?: {
    season?: "winter" | "summer";
    overhang_m?: number;
    thermal_mass?: number;
    r_value?: number;
  }): Promise<import("../types").ArchitectureSolarResult> {
    if (IS_STANDALONE) return offlineStore.evaluateArchitectureSolarOffline(payload);
    return apiJson("/api/factories/architecture/labs/solar", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateArchitectureSeismic(payload?: {
    tmd_mass_ratio?: number;
    tmd_tuning?: number;
    tmd_damping?: number;
    quake_freq_hz?: number;
    base_isolated?: boolean;
  }): Promise<import("../types").ArchitectureSeismicResult> {
    if (IS_STANDALONE) return offlineStore.evaluateArchitectureSeismicOffline(payload);
    return apiJson("/api/factories/architecture/labs/seismic", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkArchitectureQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkArchitectureQuizOffline(payload);
    return apiJson("/api/factories/architecture/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Pharmacology, Dosing & Immunology (pharma) ──
  async getPharmaCurriculum(): Promise<import("../types").PharmaCurriculum> {
    if (IS_STANDALONE) return offlineStore.getPharmaCurriculum();
    return apiJson("/api/factories/pharma/curriculum");
  },

  async evaluatePharmaPk(payload?: {
    dose_mg?: number;
    interval_h?: number;
    half_life_h?: number;
    loading_mult?: number;
    clearance_scale?: number;
  }): Promise<import("../types").PharmaPkResult> {
    if (IS_STANDALONE) return offlineStore.evaluatePharmaPkOffline(payload);
    return apiJson("/api/factories/pharma/labs/pk", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluatePharmaReceptor(payload?: {
    mode?: "full_agonist" | "competitive" | "noncompetitive" | "partial_agonist";
    inhibitor_conc?: number;
    hill_n?: number;
  }): Promise<import("../types").PharmaReceptorResult> {
    if (IS_STANDALONE) return offlineStore.evaluatePharmaReceptorOffline(payload);
    return apiJson("/api/factories/pharma/labs/receptor", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluatePharmaImmunity(payload?: {
    memory_primed?: boolean;
    immune_strength?: number;
    virulence_rate?: number;
  }): Promise<import("../types").PharmaImmunityResult> {
    if (IS_STANDALONE) return offlineStore.evaluatePharmaImmunityOffline(payload);
    return apiJson("/api/factories/pharma/labs/immunity", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluatePharmaResistance(payload?: {
    antibiotic_conc?: number;
    stop_day?: number;
    combo_therapy?: boolean;
  }): Promise<import("../types").PharmaResistanceResult> {
    if (IS_STANDALONE) return offlineStore.evaluatePharmaResistanceOffline(payload);
    return apiJson("/api/factories/pharma/labs/resistance", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkPharmaQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkPharmaQuizOffline(payload);
    return apiJson("/api/factories/pharma/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Visual Design, Typography & Color Science (design) ──
  async getDesignCurriculum(): Promise<import("../types").DesignCurriculum> {
    if (IS_STANDALONE) return offlineStore.getDesignCurriculum();
    return apiJson("/api/factories/design/curriculum");
  },

  async evaluateDesignColor(payload?: {
    hue_deg?: number;
    lightness?: number;
    chroma?: number;
    bg_hex_mode?: "dark" | "light";
  }): Promise<import("../types").DesignColorResult> {
    if (IS_STANDALONE) return offlineStore.evaluateDesignColorOffline(payload);
    return apiJson("/api/factories/design/labs/color", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateDesignTypography(payload?: {
    base_px?: number;
    scale_ratio?: number;
    line_height?: number;
    measure_ch?: number;
    grid_unit_px?: number;
  }): Promise<import("../types").DesignTypographyResult> {
    if (IS_STANDALONE) return offlineStore.evaluateDesignTypographyOffline(payload);
    return apiJson("/api/factories/design/labs/typography", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateDesignGestalt(payload?: {
    inner_gap_px?: number;
    outer_gap_px?: number;
    color_contrast?: number;
    common_region?: boolean;
    accent_ratio?: number;
  }): Promise<import("../types").DesignGestaltResult> {
    if (IS_STANDALONE) return offlineStore.evaluateDesignGestaltOffline(payload);
    return apiJson("/api/factories/design/labs/gestalt", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateDesignOptics(payload?: {
    focal_length_mm?: number;
    aperture_f?: number;
    subject_dist_m?: number;
    sensor_crop?: number;
  }): Promise<import("../types").DesignOpticsResult> {
    if (IS_STANDALONE) return offlineStore.evaluateDesignOpticsOffline(payload);
    return apiJson("/api/factories/design/labs/optics", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkDesignQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkDesignQuizOffline(payload);
    return apiJson("/api/factories/design/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Visual Geometry, Trigonometry & Spatial Intuition (geometry) ──
  async getGeometryCurriculum(): Promise<import("../types").GeometryCurriculum> {
    if (IS_STANDALONE) return offlineStore.getGeometryCurriculum();
    return apiJson("/api/factories/geometry/curriculum");
  },

  async evaluateGeometryUnitCircle(payload?: {
    angle_deg?: number;
    radius?: number;
    freq?: number;
  }): Promise<import("../types").GeometryUnitCircleResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeometryUnitCircleOffline(payload);
    return apiJson("/api/factories/geometry/labs/unit-circle", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeometryTriangle(payload?: {
    side_a?: number;
    side_b?: number;
    angle_c_deg?: number;
  }): Promise<import("../types").GeometryTriangleResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeometryTriangleOffline(payload);
    return apiJson("/api/factories/geometry/labs/triangle", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeometryConics(payload?: {
    eccentricity?: number;
    semi_latus?: number;
  }): Promise<import("../types").GeometryConicResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeometryConicsOffline(payload);
    return apiJson("/api/factories/geometry/labs/conics", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeometrySpatial(payload?: {
    shape?: "cube" | "sphere" | "cone" | "pyramid";
    scale_k?: number;
    yaw_deg?: number;
    pitch_deg?: number;
  }): Promise<import("../types").GeometrySpatialResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeometrySpatialOffline(payload);
    return apiJson("/api/factories/geometry/labs/spatial", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkGeometryQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkGeometryQuizOffline(payload);
    return apiJson("/api/factories/geometry/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Programming Foundations & How Code Runs (coding) ──
  async getCodingCurriculum(): Promise<import("../types").CodingCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCodingCurriculum();
    return apiJson("/api/factories/coding/curriculum");
  },

  async evaluateCodingExec(payload?: {
    program_id?: "sum_loop" | "alias_mutation" | "fizz_filter" | "binary_halving";
    n_value?: number;
    step_limit?: number;
  }): Promise<import("../types").CodingExecResult> {
    if (IS_STANDALONE) return offlineStore.evaluateCodingExecOffline(payload);
    return apiJson("/api/factories/coding/labs/exec", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateCodingStack(payload?: {
    mode?: "factorial" | "fibonacci" | "countdown_bug" | "power_fast";
    n_arg?: number;
    memoize?: boolean;
  }): Promise<import("../types").CodingStackResult> {
    if (IS_STANDALONE) return offlineStore.evaluateCodingStackOffline(payload);
    return apiJson("/api/factories/coding/labs/stack", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateCodingLogic(payload?: {
    cond_a?: boolean;
    cond_b?: boolean;
    cond_c?: boolean;
    op_mode?: "and_guard" | "or_fallback" | "demorgan_not" | "nested_elif";
  }): Promise<import("../types").CodingLogicResult> {
    if (IS_STANDALONE) return offlineStore.evaluateCodingLogicOffline(payload);
    return apiJson("/api/factories/coding/labs/logic", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateCodingCollections(payload?: {
    structure?: "array" | "hashmap" | "linked_list";
    size_n?: number;
    lookup_mode?: "by_index" | "by_value_search" | "insert_front" | "key_lookup";
  }): Promise<import("../types").CodingCollectionResult> {
    if (IS_STANDALONE) return offlineStore.evaluateCodingCollectionsOffline(payload);
    return apiJson("/api/factories/coding/labs/collections", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkCodingQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkCodingQuizOffline(payload);
    return apiJson("/api/factories/coding/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Earth Science, Geology & Weather Systems (geoscience) ──
  async getGeoscienceCurriculum(): Promise<import("../types").GeoscienceCurriculum> {
    if (IS_STANDALONE) return offlineStore.getGeoscienceCurriculum();
    return apiJson("/api/factories/geoscience/curriculum");
  },

  async evaluateGeosciencePlates(payload?: {
    boundary_type?: "convergent_subduction" | "convergent_collision" | "divergent_ridge" | "transform_fault";
    speed_cm_yr?: number;
    age_myr?: number;
  }): Promise<import("../types").GeosciencePlateResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeosciencePlatesOffline(payload);
    return apiJson("/api/factories/geoscience/labs/plates", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeoscienceSeismic(payload?: {
    epicenter_km?: number;
    magnitude_mw?: number;
    core_angle_deg?: number;
  }): Promise<import("../types").GeoscienceSeismicResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeoscienceSeismicOffline(payload);
    return apiJson("/api/factories/geoscience/labs/seismic", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeoscienceAtmosphere(payload?: {
    latitude_deg?: number;
    wind_speed_ms?: number;
    mountain_height_km?: number;
    sea_temp_c?: number;
  }): Promise<import("../types").GeoscienceAtmosphereResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeoscienceAtmosphereOffline(payload);
    return apiJson("/api/factories/geoscience/labs/atmosphere", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeoscienceClimate(payload?: {
    co2_ppm?: number;
    albedo?: number;
    freshwater_melt?: number;
  }): Promise<import("../types").GeoscienceClimateResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeoscienceClimateOffline(payload);
    return apiJson("/api/factories/geoscience/labs/climate", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkGeoscienceQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkGeoscienceQuizOffline(payload);
    return apiJson("/api/factories/geoscience/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Physical Chemistry: Stat Mech, Quantum MOs & Dynamics (pchem) ──
  async getPchemCurriculum(): Promise<import("../types").PchemCurriculum> {
    if (IS_STANDALONE) return offlineStore.getPchemCurriculum();
    return apiJson("/api/factories/pchem/curriculum");
  },
  async analyzePchemStatMech(payload: {
    molecule_id?: string;
    temp_k?: number;
    pressure_atm?: number;
    activation_dh_kj?: number;
    activation_ds_j?: number;
  }): Promise<import("../types").PchemStatMechResult> {
    if (IS_STANDALONE) return offlineStore.analyzePchemStatMechOffline();
    return apiJson("/api/factories/pchem/analyze/statmech", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzePchemQuantumMo(payload: {
    mode?: "huckel" | "morse";
    system_id?: string;
    de_ev?: number;
    alpha_a?: number;
    r_eq_a?: number;
    delta_r_a?: number;
  }): Promise<import("../types").PchemQuantumMoResult> {
    if (IS_STANDALONE) return offlineStore.analyzePchemQuantumMoOffline(payload);
    return apiJson("/api/factories/pchem/analyze/quantum-mo", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzePchemPhaseDynamics(payload: {
    mode?: "phase" | "marcus";
    system_id?: string;
    x_b?: number;
    temp_k?: number;
    dg0_ev?: number;
    lambda_ev?: number;
    temp_et_k?: number;
  }): Promise<import("../types").PchemPhaseDynamicsResult> {
    if (IS_STANDALONE) return offlineStore.analyzePchemPhaseDynamicsOffline(payload);
    return apiJson("/api/factories/pchem/analyze/phase-dynamics", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkPchemQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkSysthinkQuizOffline();
    return apiJson("/api/factories/pchem/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Inorganic, Symmetry & Organometallic Chemistry (inorg) ──
  async getInorgCurriculum(): Promise<import("../types").InorgCurriculum> {
    if (IS_STANDALONE) return offlineStore.getInorgCurriculum();
    return apiJson("/api/factories/inorg/curriculum");
  },
  async analyzeInorgSymmetry(payload: { molecule_id?: string }): Promise<import("../types").InorgSymmetryResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInorgSymmetryOffline();
    return apiJson("/api/factories/inorg/analyze/symmetry", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeInorgCft(payload: {
    d_electrons?: number;
    geometry?: "octahedral" | "tetrahedral" | "square_planar";
    ligand_id?: string;
    pairing_p_cm1?: number;
  }): Promise<import("../types").InorgCftResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInorgCftOffline();
    return apiJson("/api/factories/inorg/analyze/cft", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeInorgOrganometallic(payload: {
    mode?: "count" | "cycle";
    preset_id?: string;
    metal_group?: number;
    oxidation_state?: number;
    l_ligands?: number;
    x_ligands?: number;
    cp_ligands?: number;
    cycle_id?: string;
    step_index?: number;
  }): Promise<import("../types").InorgOrganometResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInorgOrganometallicOffline(payload);
    return apiJson("/api/factories/inorg/analyze/organometallic", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkInorgQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkSysthinkQuizOffline();
    return apiJson("/api/factories/inorg/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Analytical Chemistry & Structure Elucidation Studio ──
  async getAnalytCurriculum(): Promise<import("../types").AnalytCurriculum> {
    if (IS_STANDALONE) return offlineStore.getAnalytCurriculum();
    return apiJson("/api/factories/analyt/curriculum");
  },
  async analyzeAnalytSpec(payload: {
    mode?: "unknown" | "hrms";
    unknown_id?: string;
    guess_id?: string;
    reveal?: boolean;
    c?: number;
    h?: number;
    n?: number;
    o?: number;
    cl?: number;
    br?: number;
  }): Promise<import("../types").AnalytSpecResult> {
    if (IS_STANDALONE) return offlineStore.analyzeAnalytSpecOffline(payload);
    return apiJson("/api/factories/analyt/analyze/spec", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeAnalytChromatography(payload: {
    column_id?: string;
    flow_rate?: number;
    length_mm?: number;
    alpha?: number;
    k2?: number;
  }): Promise<import("../types").AnalytChromResult> {
    if (IS_STANDALONE) return offlineStore.analyzeAnalytChromatographyOffline(payload);
    return apiJson("/api/factories/analyt/analyze/chromatography", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeAnalytElectrochem(payload: {
    mode?: "cv" | "calib";
    n_electrons?: number;
    scan_rate_mv_s?: number;
    k0_cm_s?: number;
    conc_mm?: number;
    noise_sd?: number;
    inject_outlier?: boolean;
  }): Promise<import("../types").AnalytElectroCalibResult> {
    if (IS_STANDALONE) return offlineStore.analyzeAnalytElectrochemOffline(payload);
    return apiJson("/api/factories/analyt/analyze/electrochem", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkAnalytQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkSysthinkQuizOffline();
    return apiJson("/api/factories/analyt/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Chem PhD Quals & Oral Committee Defense Mission Studio ──
  async getChemQualCurriculum(): Promise<import("../types").ChemQualCurriculum> {
    if (IS_STANDALONE) return offlineStore.getChemQualCurriculum();
    return apiJson("/api/factories/chemqual/curriculum");
  },
  async getChemQualReadiness(): Promise<import("../types").ChemQualReadinessResponse> {
    if (IS_STANDALONE) return offlineStore.getChemQualReadinessOffline();
    return apiJson("/api/factories/chemqual/readiness");
  },
  async startChemQualExam(payload: {
    track?: string;
    division_filter?: string;
    target_questions?: number;
  }): Promise<import("../types").ChemQualExamAttempt> {
    if (IS_STANDALONE) return offlineStore.startChemQualExamOffline(payload);
    return apiJson("/api/factories/chemqual/exam/start", { method: "POST", body: JSON.stringify(payload) });
  },
  async answerChemQualQuestion(
    attemptId: number,
    payload: { question_id: string; selected_index: number }
  ): Promise<{
    attempt: import("../types").ChemQualExamAttempt;
    review: {
      question_id: string;
      is_correct: boolean;
      correct_index: number;
      selected_index: number;
      trap_note: string;
      explanation: string;
      linked_factory: string;
      linked_tab: string;
    };
  }> {
    if (IS_STANDALONE) return offlineStore.answerChemQualQuestionOffline();
    return apiJson(`/api/factories/chemqual/exam/${attemptId}/answer`, { method: "POST", body: JSON.stringify(payload) });
  },
  async completeChemQualExam(attemptId: number): Promise<import("../types").ChemQualExamAttempt> {
    if (IS_STANDALONE) return offlineStore.startChemQualExamOffline({});
    return apiJson(`/api/factories/chemqual/exam/${attemptId}/complete`, { method: "POST" });
  },
  async evaluateChemQualOral(payload: {
    case_id: string;
    response_text: string;
    use_ai?: boolean;
  }): Promise<import("../types").ChemQualOralResult> {
    if (IS_STANDALONE) return offlineStore.evaluateChemQualOralOffline(payload);
    return apiJson("/api/factories/chemqual/oral/evaluate", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkChemQualChalkTalk(payload: {
    drill_id: string;
    selected_index: number;
  }): Promise<import("../types").ChemQualChalkResult> {
    if (IS_STANDALONE) return offlineStore.checkChemQualChalkTalkOffline(payload);
    return apiJson("/api/factories/chemqual/chalk-talk/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Video Studio ──
  async listVideos(params?: {
    factory_id?: string;
    context_key?: string;
    kind?: string;
    q?: string;
  }): Promise<import("../types").VideoListResponse> {
    if (IS_STANDALONE) return offlineStore.listVideosOffline(params);
    const qs = new URLSearchParams();
    if (params?.factory_id) qs.set("factory_id", params.factory_id);
    if (params?.context_key) qs.set("context_key", params.context_key);
    if (params?.kind) qs.set("kind", params.kind);
    if (params?.q) qs.set("q", params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiJson(`/api/videos${suffix}`);
  },
  async getVideo(videoId: number): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) return offlineStore.getVideoOffline(videoId);
    return apiJson(`/api/videos/${videoId}`);
  },
  async listCuratedVideos(factoryId?: string): Promise<import("../types").CuratedVideoCatalogResponse> {
    if (IS_STANDALONE) {
      return { packs: [], total_videos: 0, total_pinned: 0, remaining_total: 0, studio_match_count: 0 };
    }
    const qs = factoryId && factoryId !== "global" ? `?factory_id=${encodeURIComponent(factoryId)}` : "";
    return apiJson(`/api/videos/curated${qs}`);
  },
  async installCuratedVideos(payload: {
    pack_id?: string;
    youtube_ids?: string[];
  }): Promise<{
    installed: import("../types").StudioVideoItem[];
    installed_count: number;
    skipped_count: number;
    counts_by_factory: Record<string, number>;
    total: number;
  }> {
    if (IS_STANDALONE) {
      return { installed: [], installed_count: 0, skipped_count: 0, counts_by_factory: {}, total: 0 };
    }
    return apiJson("/api/videos/curated/install", { method: "POST", body: JSON.stringify(payload) });
  },
  async addYoutubeVideo(payload: {
    url: string;
    factory_id?: string;
    context_key?: string;
    context_title?: string;
    title?: string;
    notes?: string;
    start_seconds?: number;
  }): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) return offlineStore.addYoutubeVideoOffline(payload);
    return apiJson("/api/videos/youtube", { method: "POST", body: JSON.stringify(payload) });
  },
  async updateVideo(
    videoId: number,
    payload: {
      title?: string;
      description?: string;
      start_seconds?: number;
      bookmarks?: import("../types").VideoBookmark[];
      storyboard?: Partial<import("../types").ExplainerStoryboard>;
      youtube_meta?: Partial<import("../types").YouTubeUploadMeta>;
    }
  ): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) return offlineStore.updateVideoOffline(videoId, payload);
    return apiJson(`/api/videos/${videoId}`, { method: "PATCH", body: JSON.stringify(payload) });
  },
  async deleteVideo(videoId: number): Promise<{ ok: boolean; deleted_id: number }> {
    if (IS_STANDALONE) return offlineStore.deleteVideoOffline(videoId);
    return apiJson(`/api/videos/${videoId}`, { method: "DELETE" });
  },
  async addVideoBookmark(
    videoId: number,
    payload: { seconds: number; label: string; note?: string }
  ): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) return offlineStore.addVideoBookmarkOffline(videoId, payload);
    return apiJson(`/api/videos/${videoId}/bookmarks`, { method: "POST", body: JSON.stringify(payload) });
  },
  async deleteVideoBookmark(videoId: number, bookmarkId: string): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) return offlineStore.deleteVideoBookmarkOffline(videoId, bookmarkId);
    return apiJson(`/api/videos/${videoId}/bookmarks/${encodeURIComponent(bookmarkId)}`, { method: "DELETE" });
  },
  async studyYoutubeVideo(
    videoId: number,
    payload: { focus_prompt?: string; force_refresh?: boolean } = {}
  ): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("Gemini YouTube Study requires the local CogWorks server.");
    return apiJson(`/api/videos/${videoId}/study`, { method: "POST", body: JSON.stringify(payload) });
  },
  async promoteVideoToCodex(
    videoId: number,
    payload: {
      factory_id?: string;
      chapter_id?: string;
      heading?: string;
      body?: string;
      callout_kind?: string;
      callout_title?: string;
      callout_body?: string;
    } = {}
  ): Promise<{ video_id: number; note: import("../types").CodexNoteItem }> {
    if (IS_STANDALONE) throw new Error("Promoting video notes to Codex requires the local CogWorks server.");
    return apiJson(`/api/videos/${videoId}/promote-codex`, { method: "POST", body: JSON.stringify(payload) });
  },
  async mintVideoSrsCards(
    videoId: number,
    payload: {
      unit_id?: string;
      cards?: import("../types").VideoStudyFlashcard[];
    } = {}
  ): Promise<{ created_count: number; cards: any[] }> {
    if (IS_STANDALONE) throw new Error("Minting SM-2 cards requires the local CogWorks server.");
    return apiJson(`/api/videos/${videoId}/mint-srs`, { method: "POST", body: JSON.stringify(payload) });
  },
  async draftExplainerVideo(payload: {
    factory_id?: string;
    context_key?: string;
    context_title?: string;
    title: string;
    source_text: string;
    target_slides?: number;
    voice?: string;
    style?: string;
    resolution?: string;
  }): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("Explainer drafting requires the local CogWorks server.");
    return apiJson("/api/videos/explainer/draft", { method: "POST", body: JSON.stringify(payload) });
  },
};
