import { IS_STANDALONE, apiJson } from "./client";
import { offlineStore } from "../../standalone/offlineStore";
import { enqueueOfflineSrsReview } from "../offlineTravel";
import type { LoreGuidedLab } from "../components/lore/LoreGuidedLabsTab";
import type { AiSettings, AiStatusResponse, LibrarySearchResponse, MistakeReplayResponse, SrsSettings, TutorCitation, PhilosophyContractMindResult, PhilosophyCurriculum, PhilosophyEpistemologyResult, PhilosophyEquilibriumResult, ReligionCurriculum, ReligionFrameworkResult, ReligionLineageResult, ReligionMindTechResult, SrsCard, SrsSummary, TutorChatMessage } from "../types";

export const part02Api = {
  async analyzePhysicsEm(payload: {
    voltage_v?: number;
    r1_ohm?: number;
    r2_ohm?: number;
    circuit_mode?: string;
    b_tesla?: number;
    coil_speed_rpm?: number;
  }): Promise<import("../types").PhysicsEmBasicsResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhysicsEmOffline(payload);
    return apiJson("/api/factories/physics/analyze/em", { method: "POST", body: JSON.stringify(payload) });
  },
  async getAlgebraCurriculum(): Promise<import("../types").AlgebraCurriculum> {
    if (IS_STANDALONE) return offlineStore.getAlgebraCurriculum();
    return apiJson("/api/factories/algebra/curriculum");
  },
  async getCalculusCurriculum(): Promise<import("../types").CalculusCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCalculusCurriculum();
    return apiJson("/api/factories/calculus/curriculum");
  },
  async getSystemsCurriculum(): Promise<import("../types").SystemsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getSystemsCurriculum();
    return apiJson("/api/factories/systems/curriculum");
  },
  async getCellBioCurriculum(): Promise<import("../types").CellBioCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCellBioCurriculum();
    return apiJson("/api/factories/cellbio/curriculum");
  },
  async getAlgorithmsCurriculum(): Promise<import("../types").AlgorithmsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getAlgorithmsCurriculum();
    return apiJson("/api/factories/algorithms/curriculum");
  },
  async getEconomicsCurriculum(): Promise<import("../types").EconomicsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getEconomicsCurriculum();
    return apiJson("/api/factories/economics/curriculum");
  },
  async getRhetoricCurriculum(): Promise<import("../types").RhetoricCurriculum> {
    if (IS_STANDALONE) return offlineStore.getRhetoricCurriculum();
    return apiJson("/api/factories/rhetoric/curriculum");
  },
  async getCogPsychCurriculum(): Promise<import("../types").CogPsychCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCogPsychCurriculum();
    return apiJson("/api/factories/cogpsych/curriculum");
  },
  async getLogicCurriculum(): Promise<import("../types").LogicCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLogicCurriculum();
    return apiJson("/api/factories/logic/curriculum");
  },
  async getMusicCurriculum(): Promise<import("../types").MusicCurriculum> {
    if (IS_STANDALONE) return offlineStore.getMusicCurriculum();
    return apiJson("/api/factories/music/curriculum");
  },
  async getAstroCurriculum(): Promise<import("../types").AstroCurriculum> {
    if (IS_STANDALONE) return offlineStore.getAstroCurriculum();
    return apiJson("/api/factories/astro/curriculum");
  },
  async getGeopoliticsCurriculum(): Promise<import("../types").GeopoliticsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getGeopoliticsCurriculum();
    return apiJson("/api/factories/geopolitics/curriculum");
  },

  // ── Comparative Religion & World Traditions ──
  async getReligionCurriculum(): Promise<ReligionCurriculum> {
    if (IS_STANDALONE) return offlineStore.getReligionCurriculum();
    return apiJson("/api/factories/religion/curriculum");
  },
  async analyzeReligionLineage(payload: {
    era_year?: number;
    focus_trunk?: string;
    selected_event_id?: string;
  }): Promise<ReligionLineageResult> {
    if (IS_STANDALONE) return offlineStore.analyzeReligionLineageOffline(payload);
    return apiJson("/api/factories/religion/analyze/lineage", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeReligionFramework(payload: {
    tradition_ids: string[];
    dilemma_id?: string;
  }): Promise<ReligionFrameworkResult> {
    if (IS_STANDALONE) return offlineStore.analyzeReligionFrameworkOffline(payload);
    return apiJson("/api/factories/religion/analyze/framework", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeReligionMindTech(payload: {
    mode?: string;
    coupling_k?: number;
    breath_bpm?: number;
    ritual_cost?: number;
    free_rider_temptation?: number;
    attention_anchor?: number;
    practice_preset?: string;
  }): Promise<ReligionMindTechResult> {
    if (IS_STANDALONE) return offlineStore.analyzeReligionMindTechOffline(payload);
    return apiJson("/api/factories/religion/analyze/mindtech", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkReligionQuiz(questionId: string, selectedIndex: number) {
    if (IS_STANDALONE) return offlineStore.submitQuiz(questionId, selectedIndex, "religion");
    return apiJson<{ correct: boolean; correct_index: number; explanation: string }>(
      "/api/factories/religion/quiz/check",
      { method: "POST", body: JSON.stringify({ question_id: questionId, selected_index: selectedIndex }) }
    );
  },

  // ── Global Philosophy Studio ──
  async getPhilosophyCurriculum(): Promise<PhilosophyCurriculum> {
    if (IS_STANDALONE) return offlineStore.getPhilosophyCurriculum();
    return apiJson("/api/factories/philosophy/curriculum");
  },
  async analyzePhilosophyEquilibrium(choices: Record<string, string>): Promise<PhilosophyEquilibriumResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhilosophyEquilibriumOffline(choices);
    return apiJson("/api/factories/philosophy/analyze/equilibrium", { method: "POST", body: JSON.stringify({ choices }) });
  },
  async analyzePhilosophyEpistemology(payload: {
    mode?: string;
    architecture?: string;
    shock_node_id?: string;
    skeptic_pressure?: number;
    anomaly_rate?: number;
    paradigm_inertia?: number;
    prior_confidence?: number;
    likelihood_ratio?: number;
  }): Promise<PhilosophyEpistemologyResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhilosophyEpistemologyOffline(payload);
    return apiJson("/api/factories/philosophy/analyze/epistemology", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzePhilosophyContractMind(payload: {
    mode?: string;
    inequality_spread?: number;
    risk_aversion?: number;
    luck_weight?: number;
    tax_redistribution?: number;
    growth_penalty?: number;
    physical_determinism?: number;
    substrate_independence?: number;
    qualia_irreducibility?: number;
    self_continuity?: number;
  }): Promise<PhilosophyContractMindResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhilosophyContractMindOffline(payload);
    return apiJson("/api/factories/philosophy/analyze/contract-mind", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkPhilosophyQuiz(questionId: string, selectedIndex: number) {
    if (IS_STANDALONE) return offlineStore.submitQuiz(questionId, selectedIndex, "philosophy");
    return apiJson<{ correct: boolean; correct_index: number; explanation: string }>(
      "/api/factories/philosophy/quiz/check",
      { method: "POST", body: JSON.stringify({ question_id: questionId, selected_index: selectedIndex }) }
    );
  },

  // ── Electromagnetism, Circuits & Optics Studio ──
  async getEmCurriculum(): Promise<import("../types").EmCurriculum> {
    if (IS_STANDALONE) return offlineStore.getEmCurriculum();
    return apiJson("/api/factories/em/curriculum");
  },
  async analyzeEmField(payload: {
    preset?: string;
    q1_uc?: number;
    q2_uc?: number;
    separation_m?: number;
    test_x?: number;
    test_y?: number;
  }): Promise<import("../types").EmFieldResult> {
    if (IS_STANDALONE) return offlineStore.analyzeEmFieldOffline();
    return apiJson("/api/factories/em/analyze/field", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeEmCircuit(payload: {
    mode?: string;
    voltage_v?: number;
    r1_ohm?: number;
    r2_ohm?: number;
    topology?: string;
    capacitance_uf?: number;
    inductance_mh?: number;
    freq_hz?: number;
    b_tesla?: number;
    coil_turns?: number;
    rpm?: number;
  }): Promise<import("../types").EmCircuitResult> {
    if (IS_STANDALONE) return offlineStore.analyzeEmCircuitOffline(payload);
    return apiJson("/api/factories/em/analyze/circuit", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeEmOptics(payload: {
    mode?: string;
    n1?: number;
    n2?: number;
    incident_deg?: number;
    focal_length_cm?: number;
    object_dist_cm?: number;
    film_thickness_nm?: number;
    film_n?: number;
  }): Promise<import("../types").EmOpticsResult> {
    if (IS_STANDALONE) return offlineStore.analyzeEmOpticsOffline(payload);
    return apiJson("/api/factories/em/analyze/optics", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Relativity, Spacetime & Particle Physics Studio ──
  async getRelativityCurriculum(): Promise<import("../types").RelativityCurriculum> {
    if (IS_STANDALONE) return offlineStore.getRelativityCurriculum();
    return apiJson("/api/factories/relativity/curriculum");
  },
  async analyzeRelativitySpacetime(payload: {
    beta?: number;
    proper_length_m?: number;
    outbound_years?: number;
  }): Promise<import("../types").RelativitySpacetimeResult> {
    if (IS_STANDALONE) return offlineStore.analyzeRelativitySpacetimeOffline();
    return apiJson("/api/factories/relativity/analyze/spacetime", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeRelativityGravity(payload: {
    mass_solar?: number;
    orbital_altitude_km?: number;
    impact_b_rs?: number;
  }): Promise<import("../types").RelativityGravityResult> {
    if (IS_STANDALONE) return offlineStore.analyzeRelativityGravityOffline();
    return apiJson("/api/factories/relativity/analyze/gravity", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeRelativityParticles(payload: {
    reaction_id?: string;
    half_life_s?: number;
    initial_nuclei?: number;
    elapsed_s?: number;
  }): Promise<import("../types").RelativityParticlesResult> {
    if (IS_STANDALONE) return offlineStore.analyzeRelativityParticlesOffline();
    return apiJson("/api/factories/relativity/analyze/particles", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Human Physiology & Organ Systems Studio ──
  async getPhysiologyCurriculum(): Promise<import("../types").PhysiologyCurriculum> {
    if (IS_STANDALONE) return offlineStore.getPhysiologyCurriculum();
    return apiJson("/api/factories/physiology/curriculum");
  },
  async analyzePhysiologyCardio(payload: {
    heart_rate_bpm?: number;
    preload_edv_ml?: number;
    afterload_mmhg?: number;
    contractility?: number;
    arteriole_radius_factor?: number;
  }): Promise<import("../types").PhysiologyCardioResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhysiologyCardioOffline();
    return apiJson("/api/factories/physiology/labs/cardio", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzePhysiologyRespRenal(payload: {
    pao2_mmhg?: number;
    ph?: number;
    paco2_mmhg?: number;
    hco3_meq?: number;
    temp_c?: number;
    bpg_factor?: number;
    hb_type?: string;
  }): Promise<import("../types").PhysiologyRespRenalResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhysiologyRespRenalOffline();
    return apiJson("/api/factories/physiology/labs/resp-renal", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzePhysiologyEndoImmune(payload: {
    mode?: "glucose" | "immune";
    carb_load_g?: number;
    insulin_sensitivity?: number;
    beta_cell_capacity?: number;
    exposure_type?: "primary" | "secondary";
    antigen_dose?: number;
  }): Promise<import("../types").PhysiologyEndoImmuneResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhysiologyEndoImmuneOffline(payload);
    return apiJson("/api/factories/physiology/labs/endo-immune", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkPhysiologyQuiz(questionId: string, selectedIndex: number) {
    if (IS_STANDALONE) return offlineStore.submitQuiz(questionId, selectedIndex, "physiology");
    return apiJson<{ correct: boolean; correct_index: number; explanation: string }>(
      "/api/factories/physiology/quiz/check",
      { method: "POST", body: JSON.stringify({ question_id: questionId, selected_index: selectedIndex }) }
    );
  },

  // ── Neuroscience & Brain Circuits Studio ──
  async getNeuroCurriculum(): Promise<import("../types").NeuroCurriculum> {
    if (IS_STANDALONE) return offlineStore.getNeuroCurriculum();
    return apiJson("/api/factories/neuro/curriculum");
  },
  async analyzeNeuroNeuron(payload: {
    stim_ua_cm2?: number;
    pulse_ms?: number;
    extracellular_k_mm?: number;
    ttx_block?: number;
    tea_block?: number;
    myelinated?: boolean;
    axon_diameter_um?: number;
  }): Promise<import("../types").NeuroNeuronResult> {
    if (IS_STANDALONE) return offlineStore.analyzeNeuroNeuronOffline();
    return apiJson("/api/factories/neuro/labs/neuron", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeNeuroSynapse(payload: {
    epsp_count?: number;
    ipsp_count?: number;
    isi_ms?: number;
    paired_post_depol?: boolean;
    drug?: string;
  }): Promise<import("../types").NeuroSynapseResult> {
    if (IS_STANDALONE) return offlineStore.analyzeNeuroSynapseOffline();
    return apiJson("/api/factories/neuro/labs/synapse", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeNeuroCircuits(payload: {
    circuit_id?: string;
    lesion_node?: string;
    sleep_stage?: string;
    stimulus_center?: number;
    stimulus_surround?: number;
  }): Promise<import("../types").NeuroCircuitsResult> {
    if (IS_STANDALONE) return offlineStore.analyzeNeuroCircuitsOffline();
    return apiJson("/api/factories/neuro/labs/circuits", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkNeuroQuiz(questionId: string, selectedIndex: number) {
    if (IS_STANDALONE) return offlineStore.submitQuiz(questionId, selectedIndex, "neuro");
    return apiJson<{ correct: boolean; correct_index: number; explanation: string }>(
      "/api/factories/neuro/quiz/check",
      { method: "POST", body: JSON.stringify({ question_id: questionId, selected_index: selectedIndex }) }
    );
  },

  // ── Differential Equations, Chaos & Complex Systems Studio ──
  async getDiffEqCurriculum(): Promise<import("../types").DiffEqCurriculum> {
    if (IS_STANDALONE) return offlineStore.getDiffEqCurriculum();
    return apiJson("/api/factories/diffeq/curriculum");
  },
  async analyzeDiffEqPhase(payload: {
    damping_c?: number;
    stiffness_k?: number;
    mass_m?: number;
    x0?: number;
    v0?: number;
    preset?: string;
  }): Promise<import("../types").DiffEqPhaseResult> {
    if (IS_STANDALONE) return offlineStore.analyzeDiffEqPhaseOffline();
    return apiJson("/api/factories/diffeq/labs/phase", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeDiffEqCoupled(payload: {
    mode?: "sir" | "lotka";
    beta?: number;
    gamma?: number;
    vaccination_pct?: number;
    initial_infected_pct?: number;
    alpha?: number;
    pred_beta?: number;
    delta?: number;
    pred_gamma?: number;
  }): Promise<import("../types").DiffEqCoupledResult> {
    if (IS_STANDALONE) return offlineStore.analyzeDiffEqCoupledOffline(payload);
    return apiJson("/api/factories/diffeq/labs/coupled", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeDiffEqChaos(payload: {
    mode?: "logistic" | "lorenz";
    r?: number;
    x0?: number;
    eps?: number;
    sigma?: number;
    rho?: number;
    beta?: number;
  }): Promise<import("../types").DiffEqChaosResult> {
    if (IS_STANDALONE) return offlineStore.analyzeDiffEqChaosOffline(payload);
    return apiJson("/api/factories/diffeq/labs/chaos", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Information Theory & Discrete Math Studio ──
  async getInfoTheoryCurriculum(): Promise<import("../types").InfoTheoryCurriculum> {
    if (IS_STANDALONE) return offlineStore.getInfoTheoryCurriculum();
    return apiJson("/api/factories/infotheory/curriculum");
  },
  async analyzeInfoEntropy(payload: { text?: string; custom_probs?: number[] }): Promise<import("../types").InfoEntropyResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInfoEntropyOffline();
    return apiJson("/api/factories/infotheory/labs/entropy", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeInfoKl(payload: { p_weights?: number[]; q_weights?: number[]; labels?: string[] }): Promise<import("../types").InfoKlResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInfoKlOffline();
    return apiJson("/api/factories/infotheory/labs/kl", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeInfoChannel(payload: {
    bandwidth_mhz?: number;
    snr_db?: number;
    bsc_flip_p?: number;
    data_bits?: string;
    flip_bit_pos?: number;
  }): Promise<import("../types").InfoChannelResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInfoChannelOffline();
    return apiJson("/api/factories/infotheory/labs/channel", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Digital Logic, Silicon & Computer Architecture Studio ──
  async getComporgCurriculum(): Promise<import("../types").ComporgCurriculum> {
    if (IS_STANDALONE) return offlineStore.getComporgCurriculum();
    return apiJson("/api/factories/comporg/curriculum");
  },
  async runComporgGatesLab(payload: {
    gate?: string;
    a?: number;
    b?: number;
    c?: number;
    vdd_v?: number;
    freq_ghz?: number;
    alpha?: number;
    cap_ff?: number;
  }): Promise<import("../types").ComporgGateResult> {
    if (IS_STANDALONE) return offlineStore.runComporgGatesOffline();
    return apiJson("/api/factories/comporg/labs/gates", { method: "POST", body: JSON.stringify(payload) });
  },
  async runComporgAluLab(payload: {
    a?: number;
    b?: number;
    op?: string;
    signed_mode?: boolean;
  }): Promise<import("../types").ComporgAluResult> {
    if (IS_STANDALONE) return offlineStore.runComporgAluOffline();
    return apiJson("/api/factories/comporg/labs/alu", { method: "POST", body: JSON.stringify(payload) });
  },
  async runComporgPipelineLab(payload: {
    program_id?: string;
    forwarding?: boolean;
    branch_predictor?: string;
  }): Promise<import("../types").ComporgPipelineResult> {
    if (IS_STANDALONE) return offlineStore.runComporgPipelineOffline();
    return apiJson("/api/factories/comporg/labs/pipeline", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Evolution, Ecology & Earth Systems Studio ──
  async getEarthlifeCurriculum(): Promise<import("../types").EarthlifeCurriculum> {
    if (IS_STANDALONE) return offlineStore.getEarthlifeCurriculum();
    return apiJson("/api/factories/earthlife/curriculum");
  },
  async runEarthlifePopgenLab(payload: {
    p0?: number;
    w_aa?: number;
    w_ab?: number;
    w_bb?: number;
    pop_size_n?: number;
    generations?: number;
    seed?: number;
  }): Promise<import("../types").EarthlifePopgenResult> {
    if (IS_STANDALONE) return offlineStore.runEarthlifePopgenOffline();
    return apiJson("/api/factories/earthlife/labs/popgen", { method: "POST", body: JSON.stringify(payload) });
  },
  async runEarthlifeEcologyLab(payload: {
    mode?: string;
    resource_v?: number;
    injury_cost_c?: number;
    init_hawk?: number;
    apex_removed?: boolean;
  }): Promise<import("../types").EarthlifeEcologyResult> {
    if (IS_STANDALONE) return offlineStore.runEarthlifeEcologyOffline();
    return apiJson("/api/factories/earthlife/labs/ecology", { method: "POST", body: JSON.stringify(payload) });
  },
  async runEarthlifeClimateLab(payload: {
    albedo?: number;
    solar_wm2?: number;
    co2_ppm?: number;
    sensitivity_c_per_doubling?: number;
    preset?: string | null;
  }): Promise<import("../types").EarthlifeClimateResult> {
    if (IS_STANDALONE) return offlineStore.runEarthlifeClimateOffline();
    return apiJson("/api/factories/earthlife/labs/climate", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── World History, Law & Institutions Studio ──
  async getLawhistCurriculum(): Promise<import("../types").LawhistCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLawhistCurriculum();
    return apiJson("/api/factories/lawhist/curriculum");
  },
  async runLawhistVotingLab(payload: {
    preset?: string;
    ballots?: { ranking: string[]; weight: number }[];
  }): Promise<import("../types").LawhistVotingResult> {
    if (IS_STANDALONE) return offlineStore.runLawhistVotingOffline();
    return apiJson("/api/factories/lawhist/labs/voting", { method: "POST", body: JSON.stringify(payload) });
  },
  async runLawhistChecksLab(payload: {
    system_type?: string;
    bill_type?: string;
    bicameral?: boolean;
    independent_judiciary?: boolean;
    supermajority_override?: boolean;
    emergency_decree?: boolean;
  }): Promise<import("../types").LawhistChecksResult> {
    if (IS_STANDALONE) return offlineStore.runLawhistChecksOffline();
    return apiJson("/api/factories/lawhist/labs/checks", { method: "POST", body: JSON.stringify(payload) });
  },
  async runLawhistInstitutionsLab(payload: {
    mode?: string;
    factory_profit?: number;
    farm_damage?: number;
    filter_cost?: number;
    tx_cost?: number;
    entitlement?: string;
    property_security?: number;
    broad_access?: number;
    elite_extraction?: number;
  }): Promise<import("../types").LawhistInstitutionsResult> {
    if (IS_STANDALONE) return offlineStore.runLawhistInstitutionsOffline();
    return apiJson("/api/factories/lawhist/labs/institutions", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Linguistics, Language & Visual Architecture Studio ──
  async getLingartCurriculum(): Promise<import("../types").LingartCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLingartCurriculum();
    return apiJson("/api/factories/lingart/curriculum");
  },
  async runLingartPhoneticsLab(payload: {
    f1_hz?: number;
    f2_hz?: number;
    rounded?: boolean;
    cognate_id?: string;
  }): Promise<import("../types").LingartPhoneticsResult> {
    if (IS_STANDALONE) return offlineStore.runLingartPhoneticsOffline();
    return apiJson("/api/factories/lingart/labs/phonetics", { method: "POST", body: JSON.stringify(payload) });
  },
  async runLingartSyntaxLab(payload: {
    sentence_id?: string;
    interpretation?: string;
  }): Promise<import("../types").LingartSyntaxResult> {
    if (IS_STANDALONE) return offlineStore.runLingartSyntaxOffline();
    return apiJson("/api/factories/lingart/labs/syntax", { method: "POST", body: JSON.stringify(payload) });
  },
  async runLingartVisualLab(payload: {
    mode?: string;
    structure_type?: string;
    span_m?: number;
    rise_m?: number;
    load_kn_m?: number;
    horizon_y?: number;
    vanishing_x?: number;
    base_hue_deg?: number;
    harmony?: string;
  }): Promise<import("../types").LingartVisualResult> {
    if (IS_STANDALONE) return offlineStore.runLingartVisualOffline();
    return apiJson("/api/factories/lingart/labs/visual", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Shared Quiz / SRS / Labs / Tutor ──
  async submitQuiz(questionId: string, selectedIndex: number, factoryId = "orgo") {
    if (IS_STANDALONE) return offlineStore.submitQuiz(questionId, selectedIndex, factoryId);
    return apiJson<{ correct: boolean; correct_index: number; explanation: string }>(
      `/api/factories/${encodeURIComponent(factoryId)}/quiz/submit`,
      { method: "POST", body: JSON.stringify({ question_id: questionId, selected_index: selectedIndex }) }
    );
  },
  async listSrsCards(
    factoryId = "orgo",
    unitId?: string,
    dueOnly = false,
    factoryIds?: string[]
  ): Promise<{ cards: SrsCard[]; summary: SrsSummary }> {
    if (IS_STANDALONE) return offlineStore.listSrsCards(factoryId, unitId, dueOnly, factoryIds);
    const params = new URLSearchParams({ due_only: String(dueOnly) });
    if (factoryIds && factoryIds.length > 0) {
      params.set("factory_ids", factoryIds.join(","));
    } else if (factoryId) {
      params.set("factory_id", factoryId);
    }
    if (unitId) params.set("unit_id", unitId);
    return apiJson(`/api/srs/cards?${params.toString()}`);
  },
  async createSrsCard(payload: { factory_id: string; unit_id: string; topic: string; front: string; back: string; hint: string; formula_or_smiles: string }): Promise<SrsCard> {
    if (IS_STANDALONE) return offlineStore.createSrsCard(payload);
    return apiJson("/api/srs/cards", { method: "POST", body: JSON.stringify(payload) });
  },
  async reviewSrsCard(cardId: string, rating: 1 | 2 | 3 | 4): Promise<{ card: SrsCard; summary: SrsSummary }> {
    if (IS_STANDALONE) return offlineStore.reviewSrsCard(cardId, rating);
    try {
      return await apiJson(`/api/srs/cards/${encodeURIComponent(cardId)}/review`, { method: "POST", body: JSON.stringify({ rating }) });
    } catch (err) {
      if ((typeof navigator !== "undefined" && !navigator.onLine) || err instanceof TypeError) {
        enqueueOfflineSrsReview(cardId, rating);
      }
      throw err;
    }
  },
  getVaultExportUrl(): string {
    return "/api/maintenance/export/vault";
  },
  downloadObsidianVault(): void {
    if (IS_STANDALONE) {
      offlineStore.downloadObsidianVaultZip();
      return;
    }
    window.location.href = "/api/maintenance/export/vault";
  },
  async getActivityPulse(): Promise<{ active_factory_ids: string[]; by_factory: Record<string, { notes: number; discussions: number; reviews: number; drills: number; total: number }> }> {
    if (IS_STANDALONE) return offlineStore.getActivityPulseOffline();
    return apiJson("/api/maintenance/activity-pulse");
  },
  async snapLab(payload: {
    target: "scoop" | "codex";
    factory_id: string;
    title: string;
    caption?: string;
    image_data_url?: string;
    lab_url?: string;
    chapter_id?: string;
    issue_id?: number;
  }): Promise<{ ok: boolean; target: string; note_id?: number; issue_id?: number; asset_url?: string }> {
    if (IS_STANDALONE) {
      throw new Error("Lab snapshots require the local CogWorks backend.");
    }
    return apiJson("/api/labs/snap", { method: "POST", body: JSON.stringify(payload) });
  },
  getScoopTypstExportUrl(issueId: number, format: "typ" | "pdf" = "typ"): string {
    return `/api/factories/scoop/issues/${issueId}/export/typst?format=${format}`;
  },
  async getSrsSettings(): Promise<SrsSettings> {
    if (IS_STANDALONE) return offlineStore.getSrsSettings();
    return apiJson("/api/settings/srs");
  },
  async updateSrsSettings(payload: Partial<SrsSettings>): Promise<SrsSettings> {
    if (IS_STANDALONE) return offlineStore.updateSrsSettings(payload);
    return apiJson("/api/settings/srs", { method: "PUT", body: JSON.stringify(payload) });
  },
  getAnkiExportUrl(factoryId?: string, unitId?: string, format: "apkg" | "tsv" = "apkg"): string {
    const params = new URLSearchParams({ format });
    if (factoryId) params.set("factory_id", factoryId);
    if (unitId && unitId !== "ALL") params.set("unit_id", unitId);
    return `/api/srs/export/anki?${params.toString()}`;
  },
  async importAnkiDeck(file: File, factoryId: string, unitId = "imported"): Promise<{ imported: number; skipped: number; cards: SrsCard[] }> {
    if (IS_STANDALONE) {
      throw new Error("Anki deck import requires the local CogWorks backend.");
    }
    const fd = new FormData();
    fd.append("file", file);
    fd.append("factory_id", factoryId);
    fd.append("unit_id", unitId);
    const resp = await fetch("/api/srs/import/anki", { method: "POST", body: fd });
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(txt || `Import failed (HTTP ${resp.status})`);
    }
    return resp.json();
  },
  async searchLibrary(
    q: string,
    opts?: { kind?: string; factory_id?: string; mode?: string; limit?: number }
  ): Promise<LibrarySearchResponse> {
    if (IS_STANDALONE) {
      return offlineStore.searchLibraryOffline(q, opts);
    }
    const params = new URLSearchParams({ q });
    if (opts?.kind) params.set("kind", opts.kind);
    if (opts?.factory_id) params.set("factory_id", opts.factory_id);
    if (opts?.mode) params.set("mode", opts.mode);
    if (opts?.limit) params.set("limit", String(opts.limit));
    return apiJson(`/api/search?${params.toString()}`);
  },
  async reindexLibrary(): Promise<{ total: number; by_kind: Record<string, number> }> {
    if (IS_STANDALONE) return { total: 0, by_kind: {} };
    return apiJson("/api/search/reindex", { method: "POST" });
  },
  async getMistakeReplay(factoryId?: string, limit = 30): Promise<MistakeReplayResponse> {
    if (IS_STANDALONE) return offlineStore.getMistakeReplayOffline(factoryId, limit);
    const params = new URLSearchParams({ limit: String(limit) });
    if (factoryId) params.set("factory_id", factoryId);
    return apiJson(`/api/drills/mistakes?${params.toString()}`);
  },
  async getFactoryLabs(factoryId: string): Promise<LoreGuidedLab<Record<string, any>>[]> {
    if (IS_STANDALONE) return offlineStore.getFactoryLabs(factoryId);
    const curr = await apiJson<{ labs?: LoreGuidedLab<Record<string, any>>[] }>(
      `/api/factories/${encodeURIComponent(factoryId)}/curriculum`
    );
    return Array.isArray(curr?.labs) ? curr.labs : [];
  },
  async getLabProgress(factoryId = "orgo"): Promise<{ completed_steps: Record<string, boolean> }> {
    if (IS_STANDALONE) return { completed_steps: offlineStore.getLabProgress() };
    return apiJson(`/api/labs/progress?factory_id=${encodeURIComponent(factoryId)}`);
  },
  async toggleLabProgress(payload: { factory_id: string; lab_id: string; step_id: string; completed: boolean }): Promise<{ completed_steps: Record<string, boolean> }> {
    if (IS_STANDALONE) return { completed_steps: offlineStore.toggleLabProgress(payload.step_id, payload.completed) };
    return apiJson("/api/labs/progress", { method: "POST", body: JSON.stringify(payload) });
  },
  async getAiSettings(): Promise<AiSettings> {
    if (IS_STANDALONE) return offlineStore.getAiSettings();
    return apiJson("/api/settings/ai");
  },
  async updateAiSettings(payload: Partial<AiSettings> & { gemini_api_key?: string }): Promise<AiSettings> {
    if (IS_STANDALONE) return offlineStore.updateAiSettings(payload);
    return apiJson("/api/settings/ai", { method: "PUT", body: JSON.stringify(payload) });
  },
  async getAiStatus(): Promise<AiStatusResponse> {
    if (IS_STANDALONE) return offlineStore.getAiStatus();
    return apiJson("/api/settings/ai/status");
  },
  async getTutorHistory(factoryId: string, contextKey: string): Promise<TutorChatMessage[]> {
    if (IS_STANDALONE) return offlineStore.getTutorHistory(contextKey);
    const res = await apiJson<{ messages: TutorChatMessage[] }>(`/api/ai/tutor/history?factory_id=${encodeURIComponent(factoryId)}&context_key=${encodeURIComponent(contextKey)}`);
    return res.messages;
  },
  async clearTutorHistory(factoryId: string, contextKey: string): Promise<void> {
    if (IS_STANDALONE) { offlineStore.clearTutorHistory(contextKey); return; }
    await apiJson(`/api/ai/tutor/history?factory_id=${encodeURIComponent(factoryId)}&context_key=${encodeURIComponent(contextKey)}`, { method: "DELETE" });
  },
  async askTutor(payload: { factory_id: string; context_key: string; topic: string; context_text: string; message: string; reveal_answer?: boolean; use_library_search?: boolean }) {
    if (IS_STANDALONE) {
      return offlineStore.askTutorLiveOrOffline(payload);
    }
    return apiJson<{ reply: string; model_used: string; citations?: TutorCitation[] }>("/api/ai/tutor", { method: "POST", body: JSON.stringify(payload) });
  },
  async askTutorStream(
    payload: {
      factory_id: string;
      context_key: string;
      topic: string;
      context_text: string;
      message: string;
      reveal_answer?: boolean;
      use_library_search?: boolean;
    },
    callbacks: {
      onMeta?: (meta: { model_used: string; citations: TutorCitation[] }) => void;
      onDelta?: (text: string) => void;
      onDone?: (done: { reply: string; model_used: string; citations: TutorCitation[] }) => void;
    }
  ): Promise<{ reply: string; model_used: string; citations: TutorCitation[] }> {
    if (IS_STANDALONE) {
      return offlineStore.askTutorLiveOrOffline(payload, callbacks);
    }
    const resp = await fetch("/api/ai/tutor/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!resp.ok || !resp.body) {
      throw new Error(`Stream request failed (HTTP ${resp.status})`);
    }
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let modelUsed = "";
    let citations: TutorCitation[] = [];
    let fullReply = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() || "";
      for (const block of blocks) {
        const line = block.split("\n").find((l) => l.startsWith("data:"));
        if (!line) continue;
        try {
          const evt = JSON.parse(line.slice(5).trim());
          if (evt.type === "meta") {
            modelUsed = evt.model_used || "";
            citations = Array.isArray(evt.citations) ? evt.citations : [];
            callbacks.onMeta?.({ model_used: modelUsed, citations });
          } else if (evt.type === "delta" && evt.text) {
            fullReply += evt.text;
            callbacks.onDelta?.(evt.text);
          } else if (evt.type === "done") {
            modelUsed = evt.model_used || modelUsed;
            citations = Array.isArray(evt.citations) ? evt.citations : citations;
            fullReply = evt.reply || fullReply;
          }
        } catch {
          // ignore malformed keepalive chunk
        }
      }
    }
    const finalRes = { reply: fullReply, model_used: modelUsed, citations };
    callbacks.onDone?.(finalRes);
    return finalRes;
  },
};
