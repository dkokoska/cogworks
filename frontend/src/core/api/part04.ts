import { IS_STANDALONE, apiJson } from "./client";
import { offlineStore } from "../../standalone/offlineStore";

export const part04Api = {
  async checkMcatCars(passage_id: string, answers: number[]): Promise<import("../types").McatCarsCheckResult> {
    if (IS_STANDALONE) return offlineStore.checkMcatCarsOffline(passage_id, answers);
    return apiJson("/api/factories/mcat/cars/check", {
      method: "POST",
      body: JSON.stringify({ passage_id, answers }),
    });
  },
  async checkMcatMentalMath(drill_id: string, selected_index: number): Promise<import("../types").McatMentalMathCheckResult> {
    if (IS_STANDALONE) return offlineStore.checkMcatMentalMathOffline(drill_id);
    return apiJson("/api/factories/mcat/labs/mental-math/check", {
      method: "POST",
      body: JSON.stringify({ drill_id, selected_index }),
    });
  },
  async evaluateMcatMmi(case_id: string, response_text: string, use_ai = false): Promise<import("../types").McatMmiEvalResult> {
    if (IS_STANDALONE) return offlineStore.evaluateMcatMmiOffline(case_id, response_text);
    return apiJson("/api/factories/mcat/mmi/evaluate", {
      method: "POST",
      body: JSON.stringify({ case_id, response_text, use_ai }),
    });
  },
  async generateMcatPassage(section_id: string, topic = "", use_ai = false): Promise<import("../types").McatGeneratedPassage> {
    if (IS_STANDALONE) return offlineStore.generateMcatPassageOffline(section_id);
    return apiJson("/api/factories/mcat/passage/generate", {
      method: "POST",
      body: JSON.stringify({ section_id, topic, use_ai }),
    });
  },
  // ── Quantitative Finance & Accounting Mechanics (quantfin) ──
  async getQuantfinCurriculum(): Promise<import("../types").QuantfinCurriculum> {
    if (IS_STANDALONE) return offlineStore.getQuantfinCurriculum();
    return apiJson("/api/factories/quantfin/curriculum");
  },
  async runQuantfinDcf(payload: {
    revenue_m?: number;
    growth_pct?: number;
    ebit_margin_pct?: number;
    tax_rate_pct?: number;
    da_pct?: number;
    capex_pct?: number;
    wacc_pct?: number;
    terminal_g_pct?: number;
    net_debt_m?: number;
    shares_m?: number;
  }): Promise<import("../types").QuantfinDcfResult> {
    if (IS_STANDALONE) return offlineStore.runQuantfinDcfOffline();
    return apiJson("/api/factories/quantfin/labs/dcf", { method: "POST", body: JSON.stringify(payload) });
  },
  async runQuantfinOptions(payload: {
    spot?: number;
    strike?: number;
    vol_pct?: number;
    years?: number;
    rate_pct?: number;
    option_type?: string;
  }): Promise<import("../types").QuantfinOptionsResult> {
    if (IS_STANDALONE) return offlineStore.runQuantfinOptionsOffline();
    return apiJson("/api/factories/quantfin/labs/options", { method: "POST", body: JSON.stringify(payload) });
  },
  async runQuantfinPortfolio(payload: {
    ret_a_pct?: number;
    vol_a_pct?: number;
    ret_b_pct?: number;
    vol_b_pct?: number;
    corr?: number;
    rf_pct?: number;
    weight_a?: number;
  }): Promise<import("../types").QuantfinPortfolioResult> {
    if (IS_STANDALONE) return offlineStore.runQuantfinPortfolioOffline();
    return apiJson("/api/factories/quantfin/labs/portfolio", { method: "POST", body: JSON.stringify(payload) });
  },
  // ── Materials Science & Fluid/Aero Mechanics (matfluid) ──
  async getMatfluidCurriculum(): Promise<import("../types").MatfluidCurriculum> {
    if (IS_STANDALONE) return offlineStore.getMatfluidCurriculum();
    return apiJson("/api/factories/matfluid/curriculum");
  },
  async runMatfluidStress(payload: {
    material?: string;
    applied_strain_pct?: number;
  }): Promise<import("../types").MatfluidStressResult> {
    if (IS_STANDALONE) return offlineStore.runMatfluidStressOffline();
    return apiJson("/api/factories/matfluid/labs/stress", { method: "POST", body: JSON.stringify(payload) });
  },
  async runMatfluidAero(payload: {
    airspeed_ms?: number;
    aoa_deg?: number;
    chord_m?: number;
    fluid?: string;
  }): Promise<import("../types").MatfluidAeroResult> {
    if (IS_STANDALONE) return offlineStore.runMatfluidAeroOffline();
    return apiJson("/api/factories/matfluid/labs/aero", { method: "POST", body: JSON.stringify(payload) });
  },
  async runMatfluidEngine(payload: {
    cycle?: string;
    t_cold_k?: number;
    t_hot_k?: number;
    comp_ratio?: number;
    gamma?: number;
  }): Promise<import("../types").MatfluidEngineResult> {
    if (IS_STANDALONE) return offlineStore.runMatfluidEngineOffline();
    return apiJson("/api/factories/matfluid/labs/engine", { method: "POST", body: JSON.stringify(payload) });
  },
  // ── Systems Design & Distributed Architecture (distsys) ──
  async getDistsysCurriculum(): Promise<import("../types").DistsysCurriculum> {
    if (IS_STANDALONE) return offlineStore.getDistsysCurriculum();
    return apiJson("/api/factories/distsys/curriculum");
  },
  async runDistsysRaft(payload: {
    scenario?: string;
    cap_mode?: string;
  }): Promise<import("../types").DistsysRaftResult> {
    if (IS_STANDALONE) return offlineStore.runDistsysRaftOffline();
    return apiJson("/api/factories/distsys/labs/raft", { method: "POST", body: JSON.stringify(payload) });
  },
  async runDistsysSharding(payload: {
    num_servers?: number;
    vnodes_per_server?: number;
    num_keys?: number;
  }): Promise<import("../types").DistsysShardingResult> {
    if (IS_STANDALONE) return offlineStore.runDistsysShardingOffline();
    return apiJson("/api/factories/distsys/labs/sharding", { method: "POST", body: JSON.stringify(payload) });
  },
  async runDistsysQueue(payload: {
    arrival_rps?: number;
    service_rps?: number;
    fanout_k?: number;
    p99_single_ms?: number;
    backpressure_shed?: boolean;
  }): Promise<import("../types").DistsysQueueResult> {
    if (IS_STANDALONE) return offlineStore.runDistsysQueueOffline();
    return apiJson("/api/factories/distsys/labs/queue", { method: "POST", body: JSON.stringify(payload) });
  },
  // ── LSAT Mastery Studio (lsat) ──
  async getLsatCurriculum(): Promise<import("../types").LsatCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLsatCurriculum();
    return apiJson("/api/factories/lsat/curriculum");
  },
  async getLsatReadiness(): Promise<import("../types").LsatReadinessResponse> {
    if (IS_STANDALONE) return offlineStore.getLsatReadinessOffline();
    return apiJson("/api/factories/lsat/readiness");
  },
  async startLsatExam(mode = "full_mix", section_filter = ""): Promise<import("../types").LsatExamAttempt> {
    if (IS_STANDALONE) return offlineStore.startLsatExamOffline(mode, section_filter);
    return apiJson("/api/factories/lsat/exam/start", {
      method: "POST",
      body: JSON.stringify({ mode, section_filter }),
    });
  },
  async answerLsatQuestion(
    attemptId: number,
    questionId: string,
    selectedIndex: number
  ): Promise<{
    attempt: import("../types").LsatExamAttempt;
    review: {
      question_id: string;
      is_correct: boolean;
      correct_index: number;
      selected_index: number;
      trap_note: string;
      explanation: string;
      linked_factory: string;
      linked_tab?: string;
    };
  }> {
    if (IS_STANDALONE) return offlineStore.answerLsatQuestionOffline();
    return apiJson(`/api/factories/lsat/exam/${attemptId}/answer`, {
      method: "POST",
      body: JSON.stringify({ question_id: questionId, selected_index: selectedIndex }),
    });
  },
  async runLsatConditionals(preset_id = "law_brief", chosen_deduction = ""): Promise<import("../types").LsatConditionalResult> {
    if (IS_STANDALONE) return offlineStore.runLsatConditionalsOffline();
    return apiJson("/api/factories/lsat/labs/conditionals", {
      method: "POST",
      body: JSON.stringify({ preset_id, chosen_deduction }),
    });
  },
  async runLsatNegation(case_id = "neg_transit", selected_index = 0): Promise<import("../types").LsatNegationResult> {
    if (IS_STANDALONE) return offlineStore.runLsatNegationOffline();
    return apiJson("/api/factories/lsat/labs/negation", {
      method: "POST",
      body: JSON.stringify({ case_id, selected_index }),
    });
  },
  async checkLsatRc(passage_id: string, answers: number[]): Promise<import("../types").LsatRcCheckResult> {
    if (IS_STANDALONE) return offlineStore.checkLsatRcOffline(passage_id);
    return apiJson("/api/factories/lsat/rc/check", {
      method: "POST",
      body: JSON.stringify({ passage_id, answers }),
    });
  },
  // ── Financial Literacy, Markets & Equity Analysis (finlit) ──
  async getFinlitCurriculum(): Promise<import("../types").FinlitCurriculum> {
    if (IS_STANDALONE) return offlineStore.getFinlitCurriculum();
    return apiJson("/api/factories/finlit/curriculum");
  },
  async runFinlitScreener(payload: {
    preset?: string;
    fwd_pe?: number;
    rev_growth_pct?: number;
    fcf_margin_pct?: number;
    roic_pct?: number;
    debt_ebitda?: number;
    rel_strength_pct?: number;
  }): Promise<import("../types").FinlitScreenerResult> {
    if (IS_STANDALONE) return offlineStore.runFinlitScreenerOffline();
    return apiJson("/api/factories/finlit/labs/screener", { method: "POST", body: JSON.stringify(payload) });
  },
  async runFinlitTechnicals(payload: {
    regime?: string;
    rsi_14?: number;
    price_vs_ma200_pct?: number;
    vol_ratio?: number;
    form4_cluster_buys?: number;
    is_10b5_1_sale?: boolean;
    sbc_pct_rev?: number;
  }): Promise<import("../types").FinlitTechnicalsResult> {
    if (IS_STANDALONE) return offlineStore.runFinlitTechnicalsOffline();
    return apiJson("/api/factories/finlit/labs/technicals", { method: "POST", body: JSON.stringify(payload) });
  },
  async runFinlitSizing(payload: {
    mode?: string;
    account_usd?: number;
    risk_pct?: number;
    entry_price?: number;
    stop_price?: number;
    tranches?: number;
    win_rate_pct?: number;
    reward_risk_r?: number;
    monthly_contrib?: number;
    years?: number;
    annual_ret_pct?: number;
    fee_pct?: number;
    inflation_pct?: number;
  }): Promise<import("../types").FinlitSizingResult> {
    if (IS_STANDALONE) return offlineStore.runFinlitSizingOffline();
    return apiJson("/api/factories/finlit/labs/sizing", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Systems Thinking & Mental Models (systhink) ──
  async getSysthinkCurriculum(): Promise<import("../types").SysthinkCurriculum> {
    if (IS_STANDALONE) return offlineStore.getSysthinkCurriculum();
    return apiJson("/api/factories/systhink/curriculum");
  },
  async runSysthinkStocks(payload: {
    preset?: string;
    inflow_rate?: number;
    outflow_rate?: number;
    delay_steps?: number;
    feedback_gain?: number;
    shock_step?: number;
    steps?: number;
  }): Promise<import("../types").SysthinkStocksResult> {
    if (IS_STANDALONE) return offlineStore.runSysthinkStocksOffline();
    return apiJson("/api/factories/systhink/labs/stocks", { method: "POST", body: JSON.stringify(payload) });
  },
  async runSysthinkArchetypes(payload: {
    archetype?: string;
    short_term_fix?: number;
    fundamental_invest?: number;
    shared_extractors?: number;
    carrying_capacity?: number;
    steps?: number;
  }): Promise<import("../types").SysthinkArchetypeResult> {
    if (IS_STANDALONE) return offlineStore.runSysthinkArchetypesOffline();
    return apiJson("/api/factories/systhink/labs/archetypes", { method: "POST", body: JSON.stringify(payload) });
  },
  async runSysthinkLeverage(payload: {
    scenario?: string;
    intervention_level?: number;
    effort_budget?: number;
  }): Promise<import("../types").SysthinkLeverageResult> {
    if (IS_STANDALONE) return offlineStore.runSysthinkLeverageOffline();
    return apiJson("/api/factories/systhink/labs/leverage", { method: "POST", body: JSON.stringify(payload) });
  },
  async runSysthinkRipples(payload: {
    scenario?: string;
    custom_action?: string;
    custom_domain?: string;
    horizon_months?: number;
    use_ai?: boolean;
  }): Promise<import("../types").SysthinkRippleResult> {
    if (IS_STANDALONE) return offlineStore.runSysthinkRipplesOffline(payload);
    return apiJson("/api/factories/systhink/labs/ripples", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkSysthinkQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkSysthinkQuizOffline();
    return apiJson("/api/factories/systhink/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Sociology, Behavior & Public Health (socpub) ──
  async getSocpubCurriculum(): Promise<import("../types").SocpubCurriculum> {
    if (IS_STANDALONE) return offlineStore.getSocpubCurriculum();
    return apiJson("/api/factories/socpub/curriculum");
  },
  async evaluateSocpubBiostats(payload: {
    preset?: string;
    sensitivity_pct?: number;
    specificity_pct?: number;
    prevalence_pct?: number;
    population_size?: number;
    exposed_disease?: number;
    exposed_healthy?: number;
    unexposed_disease?: number;
    unexposed_healthy?: number;
  }): Promise<import("../types").SocpubBiostatsResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSocpubBiostatsOffline(payload);
    return apiJson("/api/factories/socpub/labs/biostats", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateSocpubEpi(payload: {
    preset?: string;
    study_type?: string;
    inject_confounder?: boolean;
    inject_recall_bias?: boolean;
    inject_lead_time?: boolean;
    attrition_pct?: number;
    true_hr?: number;
  }): Promise<import("../types").SocpubEpiResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSocpubEpiOffline(payload);
    return apiJson("/api/factories/socpub/labs/epi", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateSocpubLens(payload: {
    case_id?: string;
    paradigm?: string;
    income_support?: number;
    clinic_access?: number;
    neighborhood_safety?: number;
    health_literacy?: number;
  }): Promise<import("../types").SocpubLensResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSocpubLensOffline(payload);
    return apiJson("/api/factories/socpub/labs/lens", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkSocpubCase(payload: {
    case_id: string;
    selected_index: number;
  }): Promise<import("../types").SocpubCaseCheckResult> {
    if (IS_STANDALONE) return offlineStore.checkSocpubCaseOffline(payload);
    return apiJson("/api/factories/socpub/labs/case-check", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkSocpubQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkSysthinkQuizOffline();
    return apiJson("/api/factories/socpub/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Molecular Genetics, Lab Methods & Microbiology (molbio) ──
  async getMolbioCurriculum(): Promise<import("../types").MolbioCurriculum> {
    if (IS_STANDALONE) return offlineStore.getMolbioCurriculum();
    return apiJson("/api/factories/molbio/curriculum");
  },
  async evaluateMolbioGel(payload: {
    mode?: "protein" | "dna";
    protein_preset?: string;
    gel_condition?: string;
    blot_type?: string;
    dna_preset?: string;
    enzymes?: string[];
    pcr_cycles?: number;
    delta_delta_ct?: number;
  }): Promise<import("../types").MolbioGelResult> {
    if (IS_STANDALONE) return offlineStore.evaluateMolbioGelOffline(payload);
    return apiJson("/api/factories/molbio/labs/gel-blot", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateMolbioPedigree(payload: {
    mode?: "pedigree" | "linkage";
    case_id?: string;
    guessed_pattern?: string;
    parental_count?: number;
    recom_ab?: number;
    recom_bc?: number;
    recom_ac?: number;
  }): Promise<import("../types").MolbioPedigreeResult> {
    if (IS_STANDALONE) return offlineStore.evaluateMolbioPedigreeOffline(payload);
    return apiJson("/api/factories/molbio/labs/pedigree", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateMolbioMicrobe(payload: {
    mode?: "pathogen" | "operon";
    organism_id?: string;
    drug_id?: string;
    glucose_high?: boolean;
    lactose_present?: boolean;
    mutant_mode?: string;
  }): Promise<import("../types").MolbioMicrobeResult> {
    if (IS_STANDALONE) return offlineStore.evaluateMolbioMicrobeOffline(payload);
    return apiJson("/api/factories/molbio/labs/microbe", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkMolbioQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkSysthinkQuizOffline();
    return apiJson("/api/factories/molbio/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Artificial Life, Morphogenesis & Emergence (alife) ──
  async getAlifeCurriculum(): Promise<import("../types").AlifeCurriculum> {
    if (IS_STANDALONE) return offlineStore.getAlifeCurriculum();
    return apiJson("/api/factories/alife/curriculum");
  },
  async evaluateAlifeCaLenia(payload: {
    mode?: "conway" | "lenia";
    mu?: number;
    sigma?: number;
    kernel_radius?: number;
    dt?: number;
    density?: number;
  }): Promise<import("../types").AlifeCaLeniaResult> {
    if (IS_STANDALONE) return offlineStore.evaluateAlifeCaLeniaOffline(payload);
    return apiJson("/api/factories/alife/labs/ca-lenia", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateAlifeTuring(payload: {
    feed_f?: number;
    kill_k?: number;
    d_u?: number;
    d_v?: number;
  }): Promise<import("../types").AlifeTuringResult> {
    if (IS_STANDALONE) return offlineStore.evaluateAlifeTuringOffline(payload);
    return apiJson("/api/factories/alife/labs/turing", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateAlifeBioelectric(payload: {
    cut_position?: number;
    gap_junction_pct?: number;
    tail_depolarize?: boolean;
    second_cut?: boolean;
    previous_two_headed?: boolean;
  }): Promise<import("../types").AlifeBioelectricResult> {
    if (IS_STANDALONE) return offlineStore.evaluateAlifeBioelectricOffline(payload);
    return apiJson("/api/factories/alife/labs/bioelectric", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateAlifeEvolution(payload: {
    search_mode?: "objective" | "novelty" | "hybrid";
    mutation_rate?: number;
    population_size?: number;
    selection_pressure?: number;
    generations?: number;
    seed?: number;
  }): Promise<import("../types").AlifeEvolutionResult> {
    if (IS_STANDALONE) return offlineStore.evaluateAlifeEvolutionOffline(payload);
    return apiJson("/api/factories/alife/labs/evolution", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkAlifeQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkAlifeQuizOffline(payload);
    return apiJson("/api/factories/alife/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Signal Processing, DSP & Acoustics (signals) ──
  async getSignalsCurriculum(): Promise<import("../types").SignalsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getSignalsCurriculum();
    return apiJson("/api/factories/signals/curriculum");
  },
  async evaluateSignalsFourier(payload: {
    harmonics?: number[];
    fundamental_hz?: number;
  }): Promise<import("../types").SignalsFourierResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSignalsFourierOffline(payload);
    return apiJson("/api/factories/signals/labs/fourier", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateSignalsNyquist(payload: {
    signal_hz?: number;
    sample_rate_hz?: number;
    anti_alias?: boolean;
    window_type?: "rectangular" | "hann" | "blackman";
  }): Promise<import("../types").SignalsNyquistResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSignalsNyquistOffline(payload);
    return apiJson("/api/factories/signals/labs/nyquist", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateSignalsZPlane(payload: {
    pole_r?: number;
    pole_angle_deg?: number;
    zero_r?: number;
    zero_angle_deg?: number;
    gain?: number;
  }): Promise<import("../types").SignalsZPlaneResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSignalsZPlaneOffline(payload);
    return apiJson("/api/factories/signals/labs/zplane", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateSignalsFft2d(payload: {
    scene_id?: string;
    mask_mode?: string;
    cutoff_radius?: number;
  }): Promise<import("../types").SignalsFft2dResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSignalsFft2dOffline(payload);
    return apiJson("/api/factories/signals/labs/fft2d", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkSignalsQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkSignalsQuizOffline(payload);
    return apiJson("/api/factories/signals/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Control Theory, Cybernetics & Robotics (control) ──
  async getControlCurriculum(): Promise<import("../types").ControlCurriculum> {
    if (IS_STANDALONE) return offlineStore.getControlCurriculum();
    return apiJson("/api/factories/control/curriculum");
  },
  async evaluateControlPid(payload: {
    mode?: "hover" | "pendulum";
    kp?: number;
    ki?: number;
    kd?: number;
    setpoint?: number;
    disturbance?: number;
    anti_windup?: boolean;
  }): Promise<import("../types").ControlPidResult> {
    if (IS_STANDALONE) return offlineStore.evaluateControlPidOffline(payload);
    return apiJson("/api/factories/control/labs/pid", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateControlLocus(payload: {
    plant_id?: string;
    gain_k?: number;
    delay_s?: number;
  }): Promise<import("../types").ControlLocusResult> {
    if (IS_STANDALONE) return offlineStore.evaluateControlLocusOffline(payload);
    return apiJson("/api/factories/control/labs/locus", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateControlKalman(payload: {
    q_noise?: number;
    r_noise?: number;
    gps_dropout?: boolean;
    steps?: number;
    seed?: number;
  }): Promise<import("../types").ControlKalmanResult> {
    if (IS_STANDALONE) return offlineStore.evaluateControlKalmanOffline(payload);
    return apiJson("/api/factories/control/labs/kalman", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateControlRobotics(payload: {
    target_x?: number;
    target_y?: number;
    l1?: number;
    l2?: number;
    elbow_up?: boolean;
    q_weight?: number;
    r_weight?: number;
  }): Promise<import("../types").ControlRoboticsResult> {
    if (IS_STANDALONE) return offlineStore.evaluateControlRoboticsOffline(payload);
    return apiJson("/api/factories/control/labs/robotics", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkControlQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkControlQuizOffline(payload);
    return apiJson("/api/factories/control/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Network Science, Percolation & Synchronization (networks) ──
  async getNetworksCurriculum(): Promise<import("../types").NetworksCurriculum> {
    if (IS_STANDALONE) return offlineStore.getNetworksCurriculum();
    return apiJson("/api/factories/networks/curriculum");
  },
  async evaluateNetworksTopology(payload: {
    model?: "watts_strogatz" | "barabasi_albert";
    n_nodes?: number;
    rewire_p?: number;
    attack_mode?: string;
    remove_count?: number;
    seed?: number;
  }): Promise<import("../types").NetworksTopologyResult> {
    if (IS_STANDALONE) return offlineStore.evaluateNetworksTopologyOffline(payload);
    return apiJson("/api/factories/networks/labs/topology", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateNetworksPercolation(payload: {
    mode?: "percolation" | "epidemic";
    p_open?: number;
    grid_size?: number;
    vaccination_mode?: string;
    vac_pct?: number;
    seed?: number;
  }): Promise<import("../types").NetworksPercolationResult> {
    if (IS_STANDALONE) return offlineStore.evaluateNetworksPercolationOffline(payload);
    return apiJson("/api/factories/networks/labs/percolation", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateNetworksKuramoto(payload: {
    coupling_k?: number;
    freq_spread?: number;
    n_osc?: number;
    steps?: number;
    seed?: number;
  }): Promise<import("../types").NetworksKuramotoResult> {
    if (IS_STANDALONE) return offlineStore.evaluateNetworksKuramotoOffline(payload);
    return apiJson("/api/factories/networks/labs/kuramoto", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateNetworksIsingPageRank(payload: {
    mode?: "ising" | "pagerank";
    temperature?: number;
    ext_field?: number;
    damping?: number;
    hub_boost?: boolean;
    seed?: number;
  }): Promise<import("../types").NetworksIsingPageRankResult> {
    if (IS_STANDALONE) return offlineStore.evaluateNetworksIsingPageRankOffline(payload);
    return apiJson("/api/factories/networks/labs/ising-pagerank", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkNetworksQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkNetworksQuizOffline(payload);
    return apiJson("/api/factories/networks/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  async getBayesianCurriculum(): Promise<import("../types").BayesianCurriculum> {
    if (IS_STANDALONE) return offlineStore.getBayesianCurriculum();
    return apiJson("/api/factories/bayesian/curriculum");
  },

  async evaluateBayesianMcmc(payload?: {
    target?: "banana_ridge" | "bimodal_gauss" | "correlated_diag";
    sampler?: "hmc" | "mh";
    step_size?: number;
    leapfrog_steps?: number;
    n_samples?: number;
    seed?: number;
  }): Promise<import("../types").BayesianMcmcResult> {
    if (IS_STANDALONE) return offlineStore.evaluateBayesianMcmcOffline(payload);
    return apiJson("/api/factories/bayesian/labs/mcmc", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateBayesianCausal(payload?: {
    scenario?: "confounder_simpson" | "collider_berkson_trap" | "mediator_indirect";
    apply_do?: boolean;
    condition_z?: boolean;
  }): Promise<import("../types").BayesianCausalResult> {
    if (IS_STANDALONE) return offlineStore.evaluateBayesianCausalOffline(payload);
    return apiJson("/api/factories/bayesian/labs/causal", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateBayesianActiveInf(payload?: {
    policy_mode?: "active_inference" | "greedy_pragmatic" | "pure_epistemic";
    epistemic_weight?: number;
    pragmatic_weight?: number;
    cue_reliability?: number;
    trials?: number;
    seed?: number;
  }): Promise<import("../types").BayesianActiveInfResult> {
    if (IS_STANDALONE) return offlineStore.evaluateBayesianActiveInfOffline(payload);
    return apiJson("/api/factories/bayesian/labs/active-inf", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateBayesianBandits(payload?: {
    policy?: "thompson" | "ucb1" | "epsilon_greedy";
    epsilon?: number;
    drift_enabled?: boolean;
    horizon?: number;
    seed?: number;
  }): Promise<import("../types").BayesianBanditResult> {
    if (IS_STANDALONE) return offlineStore.evaluateBayesianBanditsOffline(payload);
    return apiJson("/api/factories/bayesian/labs/bandits", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkBayesianQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkBayesianQuizOffline(payload);
    return apiJson("/api/factories/bayesian/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  async getTopologyCurriculum(): Promise<import("../types").TopologyCurriculum> {
    if (IS_STANDALONE) return offlineStore.getTopologyCurriculum();
    return apiJson("/api/factories/topology/curriculum");
  },

  async evaluateTopologyEuler(payload?: {
    surface?: "sphere" | "torus" | "double_torus" | "mobius_strip" | "klein_bottle";
    subdivisions?: number;
    bump_amp?: number;
  }): Promise<import("../types").TopologyEulerResult> {
    if (IS_STANDALONE) return offlineStore.evaluateTopologyEulerOffline(payload);
    return apiJson("/api/factories/topology/labs/euler", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateTopologyHolonomy(payload?: {
    geometry?: "spherical" | "euclidean" | "hyperbolic";
    loop_scale?: number;
  }): Promise<import("../types").TopologyHolonomyResult> {
    if (IS_STANDALONE) return offlineStore.evaluateTopologyHolonomyOffline(payload);
    return apiJson("/api/factories/topology/labs/holonomy", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateTopologyKnots(payload?: {
    knot_id?: "unknot" | "trefoil_right" | "trefoil_left" | "figure_eight" | "cinquefoil" | "hopf_link";
    r1_twists?: number;
    mirrored?: boolean;
  }): Promise<import("../types").TopologyKnotResult> {
    if (IS_STANDALONE) return offlineStore.evaluateTopologyKnotsOffline(payload);
    return apiJson("/api/factories/topology/labs/knots", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateTopologyTda(payload?: {
    dataset?: "noisy_circle" | "two_clusters" | "figure_eight_loops" | "concentric_rings";
    epsilon?: number;
    noise?: number;
    seed?: number;
  }): Promise<import("../types").TopologyTdaResult> {
    if (IS_STANDALONE) return offlineStore.evaluateTopologyTdaOffline(payload);
    return apiJson("/api/factories/topology/labs/tda", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async checkTopologyQuiz(payload: {
    question_id: string;
    selected_index: number;
  }): Promise<{ correct: boolean; correct_index: number; explanation: string; score: number }> {
    if (IS_STANDALONE) return offlineStore.checkTopologyQuizOffline(payload);
    return apiJson("/api/factories/topology/quiz/check", { method: "POST", body: JSON.stringify(payload) });
  },

  async getQcompCurriculum(): Promise<import("../types").QcompCurriculum> {
    if (IS_STANDALONE) return offlineStore.getQcompCurriculum();
    return apiJson("/api/factories/qcomp/curriculum");
  },

  async evaluateQcompCircuit(payload?: {
    mode?: "bell_phi_plus" | "bell_psi_minus" | "product_separable" | "ghz_3qubit";
    ry_theta_deg?: number;
    apply_cnot?: boolean;
    apply_z_flip?: boolean;
    apply_h2?: boolean;
  }): Promise<import("../types").QcompCircuitResult> {
    if (IS_STANDALONE) return offlineStore.evaluateQcompCircuitOffline(payload);
    return apiJson("/api/factories/qcomp/labs/circuit", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateQcompGrover(payload?: {
    target_index?: number;
    iterations?: number;
    n_qubits?: number;
  }): Promise<import("../types").QcompGroverResult> {
    if (IS_STANDALONE) return offlineStore.evaluateQcompGroverOffline(payload);
    return apiJson("/api/factories/qcomp/labs/grover", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateQcompQec(payload?: {
    code_type?: "bit_flip_3" | "phase_flip_3" | "shor_9";
    error_qubit?: number;
    error_type?: "none" | "X" | "Z" | "Y";
    physical_p?: number;
  }): Promise<import("../types").QcompQecResult> {
    if (IS_STANDALONE) return offlineStore.evaluateQcompQecOffline(payload);
    return apiJson("/api/factories/qcomp/labs/qec", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

};
