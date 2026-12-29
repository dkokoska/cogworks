import type { OfflineStoreSelf } from "./selfType";
import type {
  AiSettings,
  AiStatusResponse,
  CodexNoteItem,
  ConceptBridgeSynthesis,
  PhilosophyContractMindResult,
  PhilosophyCurriculum,
  PhilosophyEpistemologyResult,
  PhilosophyEquilibriumResult,
  RubricGradeResult,
} from "../../core/types";
import {
  STORAGE_KEY,
  callGeminiBrowser,
  embedded,
  getByokGeminiKey,
  loadState,
  maskGeminiKey,
  parseCodexDeepDiveJson,
  parseConceptBridgeJson,
  parseRubricGradeJson,
  saveState,
  setByokGeminiKey,
  testByokGeminiKey,
} from "./core";

export function makeOfflineStorePart05(_self: () => OfflineStoreSelf) {
  return {
  async distillCodexMaterialLiveOrOffline(payload: {
    factory_id: string;
    chapter_id: string;
    chapter_title: string;
    source_text: string;
    custom_heading?: string;
    save_raw?: boolean;
  }): Promise<CodexNoteItem> {
    if (payload.save_raw) {
      return _self().addCodexNoteOffline({
        factory_id: payload.factory_id,
        chapter_id: payload.chapter_id,
        chapter_title: payload.chapter_title,
        source_type: "manual",
        lens: "raw",
        custom_heading: payload.custom_heading,
        source_text: payload.source_text,
      });
    }
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      throw new Error("Add a free Gemini API key in AI Settings (this browser only) to distill with AI — or click Save Raw Notes to save locally keyless.");
    }
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const raw = await callGeminiBrowser({
      apiKey,
      model,
      responseMimeType: "application/json",
      systemInstruction:
        'You distill pasted study material or chat transcripts into a clean, structured Living Codex section. Return JSON: {"heading":"...","body":"Clear markdown summary with bullets and bold takeaways","callout_kind":"rule","callout_title":"Core Takeaway","callout_body":"..."}.',
      parts: [
        {
          text: `Studio: ${payload.factory_id}\nUnit: ${payload.chapter_title}\nPreferred heading: ${payload.custom_heading || "(auto)"}\nSource text:\n${(payload.source_text || "").slice(0, 6000)}`,
        },
      ],
    });
    const parsed = parseCodexDeepDiveJson(
      raw,
      payload.custom_heading?.trim() || `Distilled Notes: ${payload.chapter_title}`
    );
    const note: CodexNoteItem = {
      id: Date.now(),
      factory_id: payload.factory_id,
      chapter_id: payload.chapter_id,
      source_type: "material",
      lens: "distilled",
      heading: parsed.heading,
      body: parsed.body,
      callout_kind: parsed.callout_kind,
      callout_title: parsed.callout_title,
      callout_body: parsed.callout_body,
      model_used: `byok:${model}`,
      created_at: new Date().toISOString(),
    };
    state.codex_notes = [...(state.codex_notes || []), note];
    saveState(state);
    return note;
  },
  async synthesizeConceptBridgeLiveOrOffline(payload: {
    factory_a: string;
    factory_b: string;
    graph_path?: string[];
  }): Promise<ConceptBridgeSynthesis> {
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      return _self().synthesizeConceptBridgeOffline(payload);
    }
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const raw = await callGeminiBrowser({
      apiKey,
      model,
      responseMimeType: "application/json",
      systemInstruction:
        'Synthesize the deepest structural isomorphism between two disciplines. Return JSON: {"headline":"...","shared_pattern":"...","shared_formula":"...","in_a":"...","in_b":"...","mini_challenge":"..."}.',
      parts: [
        {
          text: `Domain A: ${payload.factory_a}\nDomain B: ${payload.factory_b}\nCurriculum bridge path: ${(payload.graph_path || []).join(" -> ")}`,
        },
      ],
    });
    return {
      ...parseConceptBridgeJson(raw, payload.factory_a, payload.factory_b),
      model_used: `byok:${model}`,
    };
  },
  async explainConceptLiveOrOffline(payload: {
    factory_id: string;
    term: string;
    context_text?: string;
  }): Promise<{ term: string; explanation: string; model_used: string }> {
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      return _self().explainConceptOffline(payload.factory_id, payload.term, payload.context_text);
    }
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const explanation = await callGeminiBrowser({
      apiKey,
      model,
      systemInstruction:
        "Explain this concept in 2–4 crystal-clear sentences using intuition first, zero fluff, and one vivid analogy.",
      parts: [
        {
          text: `Studio: ${payload.factory_id}\nTerm: ${payload.term}\nContext: ${(payload.context_text || "").slice(0, 1200)}`,
        },
      ],
    });
    return {
      term: payload.term,
      explanation: explanation || _self().explainConceptOffline(payload.factory_id, payload.term, payload.context_text).explanation,
      model_used: `byok:${model}`,
    };
  },
  async gradeRubricLiveOrOffline(payload: {
    factory_id: string;
    topic: string;
    prompt: string;
    rubric_criteria: string[];
    model_answer: string;
    user_answer: string;
  }): Promise<RubricGradeResult> {
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      return _self().gradeRubricOffline(payload.rubric_criteria, payload.model_answer, payload.user_answer);
    }
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const raw = await callGeminiBrowser({
      apiKey,
      model,
      responseMimeType: "application/json",
      systemInstruction:
        'You are a kind, rigorous mastery coach grading a learner answer against rubric criteria. Return JSON: {"score":0-100,"verdict":"...","criteria_scores":[{"criterion":"...","met":true}],"strengths":["..."],"gaps":["..."],"next_step":"...","model_answer":"..."}.',
      parts: [
        {
          text: `Studio: ${payload.factory_id}\nTopic: ${payload.topic}\nPrompt: ${payload.prompt}\nRubric: ${JSON.stringify(payload.rubric_criteria)}\nReference answer: ${payload.model_answer}\nLearner answer: ${payload.user_answer}`,
        },
      ],
    });
    return {
      ...parseRubricGradeJson(raw, payload.rubric_criteria, payload.model_answer),
      model_used: `byok:${model}`,
    };
  },
  testByokGeminiKey(apiKey: string, model: string): Promise<{ ok: boolean; message: string }> {
    return testByokGeminiKey(apiKey, model);
  },
  deleteCodexNoteOffline(noteId: number): void {
    const state = loadState();
    state.codex_notes = (state.codex_notes || []).filter((n) => n.id !== noteId);
    saveState(state);
  },
  synthesizeConceptBridgeOffline(payload: {
    factory_a: string;
    factory_b: string;
    graph_path?: string[];
  }): ConceptBridgeSynthesis {
    const pathText = payload.graph_path && payload.graph_path.length ? payload.graph_path.join(" -> ") : `${payload.factory_a} <-> ${payload.factory_b}`;
    return {
      headline: `Cross-Domain Bridge: ${payload.factory_a} & ${payload.factory_b}`,
      shared_pattern: `Both domains are linked through CogWorks' curriculum chain (${pathText}) by recurring structural constraints, equilibria, and scaling laws.`,
      shared_formula: "Output = Gain(State) - Cost(Constraint)",
      in_a: `Explore how core parameters and invariants evolve step-by-step inside ${payload.factory_a}'s interactive sandboxes.`,
      in_b: `Compare those exact dynamics against ${payload.factory_b}'s simulation controls or studio tests.`,
      mini_challenge: `If you double the main constraint in ${payload.factory_a}, what parallel shift occurs in ${payload.factory_b}?`,
      model_used: "offline-portable",
    };
  },
  exportSnapshot() { const s = loadState(); return { suite: embedded.suite, exported_at: new Date().toISOString(), factories: { orgo: { srs_cards: s.cards, lab_progress: s.lab_steps } } }; },
  importSnapshot() {},
  resetProgress() { window.localStorage.removeItem(STORAGE_KEY); loadState(); },
  getAiSettings(): AiSettings {
    const s = loadState().ai_settings;
    const key = getByokGeminiKey();
    return { ...s, has_gemini_key: Boolean(key), gemini_key_hint: maskGeminiKey(key) };
  },
  updateAiSettings(payload: Partial<AiSettings> & { gemini_api_key?: string }): AiSettings {
    const state = loadState();
    const prev = state.ai_settings;
    if (payload.gemini_api_key !== undefined && payload.gemini_api_key !== "__UNCHANGED__") {
      setByokGeminiKey(payload.gemini_api_key);
    }
    const key = getByokGeminiKey();
    const next: AiSettings = {
      ...prev,
      provider_mode: payload.provider_mode || prev.provider_mode,
      ollama_url: payload.ollama_url ?? prev.ollama_url,
      ollama_model: payload.ollama_model ?? prev.ollama_model,
      gemini_model: (payload.gemini_model || prev.gemini_model).trim() || "gemini-4-hydrogen",
      learning_mode_default: payload.learning_mode_default ?? prev.learning_mode_default,
      has_gemini_key: Boolean(key),
      gemini_key_hint: maskGeminiKey(key),
    };
    state.ai_settings = next;
    saveState(state);
    return { ...next };
  },
  getAiStatus(): AiStatusResponse {
    const s = loadState().ai_settings;
    const hasKey = Boolean(getByokGeminiKey());
    return {
      provider_mode: s.provider_mode,
      ollama_reachable: false,
      ollama_url: s.ollama_url,
      ollama_model: s.ollama_model,
      ollama_model_installed: false,
      ollama_models: [],
      ollama_error: "Browser standalone mode — add a Gemini key for live AI or self-host for local Ollama",
      gemini_configured: hasKey,
      gemini_model: s.gemini_model,
    };
  },
  getPhilosophyCurriculum(): PhilosophyCurriculum {
    const emb = (embedded as Record<string, any>).philosophy?.curriculum;
    if (emb) return emb as PhilosophyCurriculum;
    return {
      factory_id: "philosophy",
      units: [],
      labs: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      glossary: [],
      thought_experiments: [],
      lineage_nodes: [],
      lineage_edges: [],
      thinkers: [],
      library: [],
      open_problems: [],
    };
  },
  analyzePhilosophyEquilibriumOffline(_choices: Record<string, string>): PhilosophyEquilibriumResult {
    return {
      equilibrium_score: 82,
      tension_count: 1,
      selected: _choices,
      top_school: { id: "utilitarian", name: "Consequentialism & Mohist Impartial Care", tradition: "Bentham / Mill / Mozi", accent: "#10b981", summary: "Offline fallback", alignment_pct: 78 },
      runner_up: { id: "kantian", name: "Kantian Deontology", tradition: "Kant", accent: "#818cf8", summary: "Offline fallback", alignment_pct: 64 },
      schools: [],
      tensions: [],
      east_west_bridge: "Interactive equilibrium analysis requires the CogWorks backend studio.",
    };
  },
  analyzePhilosophyEpistemologyOffline(payload: { mode?: string }): PhilosophyEpistemologyResult {
    return {
      mode: payload.mode === "science_shift" ? "science_shift" : "trilemma_web",
      architecture_title: "Offline Fallback",
      mean_confidence: 75,
      nodes: [],
      edges: [],
      epochs: [],
      synthesis: "Run the CogWorks backend for full belief-web & Kuhn/Bayes modeling.",
    };
  },
  analyzePhilosophyContractMindOffline(payload: { mode?: string }): PhilosophyContractMindResult {
    return {
      mode: payload.mode === "mind_freewill" ? "mind_freewill" : "veil",
      contracts: [],
      theories: [],
      entities: [],
      critique: "Run the CogWorks backend for full Veil of Ignorance and Mind/Free-Will analysis.",
    };
  },
  analyzePhysicsMechanicsOffline(payload: { mode?: string }): import("../../core/types").PhysicsMechanicsResult {
    return {
      mode: (payload.mode as "collision" | "incline" | "coaster") || "collision",
      intuition: "Run the CogWorks backend for interactive Mechanics & Collisions analysis.",
    };
  },
  analyzePhysicsEmOffline(payload: { circuit_mode?: string }): import("../../core/types").PhysicsEmBasicsResult {
    return {
      voltage_v: 12,
      r1_ohm: 4,
      r2_ohm: 8,
      circuit_mode: payload.circuit_mode === "parallel" ? "parallel" : "series",
      r_eq_ohm: 12,
      i_total_a: 1,
      i1_a: 1,
      i2_a: 1,
      power_w: 12,
      b_tesla: 0.8,
      coil_speed_rpm: 1200,
      peak_emf_v: 50.27,
      intuition: "Run the CogWorks backend for interactive Circuits & Faraday EMF analysis.",
    };
  },
  getEmCurriculum(): import("../../core/types").EmCurriculum {
    const emb = (embedded as Record<string, any>).em?.curriculum;
    if (emb) return emb as import("../../core/types").EmCurriculum;
    return { factory_id: "em", title: "Electromagnetism, Circuits & Optics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], thinkers: [], experiments: [], library: [] };
  },
  analyzeEmFieldOffline(): import("../../core/types").EmFieldResult {
    return { preset: "dipole", charges: [], grid: [], test_probe: { x: 0, y: 1.5, ex: 0, ey: 0, e_mag: 0, potential_v: 0 }, net_charge_uc: 0, gauss_flux_nm2_c: 0, intuition: "Run CogWorks backend for full 2D electric vector field computation." };
  },
  analyzeEmCircuitOffline(payload: { mode?: string }): import("../../core/types").EmCircuitResult {
    return { mode: payload.mode === "faraday" ? "faraday" : "circuit_rc", intuition: "Run CogWorks backend for full RC/RLC & Faraday AC computation." };
  },
  analyzeEmOpticsOffline(payload: { mode?: string }): import("../../core/types").EmOpticsResult {
    return { mode: (payload.mode as "snell" | "lens" | "thin_film") || "snell", intuition: "Run CogWorks backend for full optics bench computation." };
  },
  getRelativityCurriculum(): import("../../core/types").RelativityCurriculum {
    const emb = (embedded as Record<string, any>).relativity?.curriculum;
    if (emb) return emb as import("../../core/types").RelativityCurriculum;
    return { factory_id: "relativity", title: "Relativity, Spacetime & Particle Physics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], thinkers: [], experiments: [], library: [], binding_curve: [], reactions: [], standard_model: [] };
  },
  analyzeRelativitySpacetimeOffline(): import("../../core/types").RelativitySpacetimeResult {
    return { beta: 0.6, speed_km_s: 179875, gamma: 1.25, axes_tilt_deg: 30.96, proper_length_m: 100, contracted_length_m: 80, earth_roundtrip_yr: 10, traveler_roundtrip_yr: 8, age_gap_yr: 2, doppler_approach: 2, doppler_recede: 0.5, kinetic_energy_mc2: 0.25, momentum_mc: 0.75, turnaround_x_ly: 3, simultaneity_outbound_earth_yr: 3.2, simultaneity_inbound_earth_yr: 6.8, intuition: "Run CogWorks backend for interactive Minkowski spacetime." };
  },
  analyzeRelativityGravityOffline(): import("../../core/types").RelativityGravityResult {
    return { orbital_altitude_km: 20200, orbital_speed_km_s: 3.87, sr_clock_drift_us_day: -7.2, gr_clock_drift_us_day: 45.9, net_clock_drift_us_day: 38.7, uncorrected_nav_error_km_day: 11.6, mass_solar: 1, schwarzschild_km: 2.95, impact_b_rs: 10, deflection_deg: 11.46, deflection_arcsec: 41253, gravitational_redshift_z: 0.054, intuition: "Run CogWorks backend for interactive GR & GPS computation." };
  },
  analyzeRelativityParticlesOffline(): import("../../core/types").RelativityParticlesResult {
    return { reaction: { id: "dt_fusion", name: "D-T Fusion", equation: "2H + 3H -> 4He + n", kind: "Fusion", q_mev: 17.6, mass_defect_pct: 0.38, mev_per_kg_equiv: "3.4e14 J/kg", summary: "" }, half_life_s: 10, initial_nuclei: 1000, elapsed_s: 10, remaining_at_elapsed: 500, remaining_pct: 50, decay_curve: [], binding_curve: [], standard_model: [], intuition: "Run CogWorks backend for interactive nuclear & Standard Model analysis." };
  },
  getMcatCurriculum(): import("../../core/types").McatCurriculum {
    const emb = (embedded as Record<string, any>).mcat?.curriculum;
    if (emb) return emb as import("../../core/types").McatCurriculum;
    return { sections: [], passages: [], cars_passages: [], amino_acids: [], equations: [], mental_math_drills: [], mmi_cases: [], question_count: 32, srs_count: 32 };
  },
  getMcatReadiness(): import("../../core/types").McatReadinessResponse {
    return { projected_score: 0, percentile: 0, target_benchmark: 515, total_questions_answered: 0, overall_accuracy_pct: 0, weakest_section_code: "CPBS", weakest_factories: ["genchem", "physics"], sections: [], lore_foundations: [], prescription_queue: [], attempts: [] };
  },
  startMcatExamOffline(mode: string, section_filter: string): import("../../core/types").McatExamAttempt {
    return { id: 1, mode, section_filter, status: "completed", target_questions: 12, questions_answered: 0, correct_count: 0, scaled_total: 500, percentile: 50, section_scores: {}, history: [], next_question: null };
  },
  answerMcatQuestionOffline(id: number, questionId: string, selectedIndex: number) {
    return { attempt: { id, mode: "full_mix", section_filter: "", status: "completed", target_questions: 12, questions_answered: 1, correct_count: 0, scaled_total: 500, percentile: 50, section_scores: {}, history: [], next_question: null }, review: { question_id: questionId, is_correct: false, correct_index: 0, selected_index: selectedIndex, trap_note: "", explanation: "Run CogWorks backend for live MCAT exam grading.", linked_factory: "biochem" } };
  },
  analyzeMcatBiochemBufferOffline(payload: { pka?: number; ph_target?: number; peptide_seq?: string }): import("../../core/types").McatBiochemLabResult {
    return { pka: payload.pka ?? 4.76, acid_m: 0.25, base_m: 0.25, base_acid_ratio: 1, buffer_ph: payload.pka ?? 4.76, in_buffer_zone: true, ph_target: payload.ph_target ?? 7.4, peptide_seq: payload.peptide_seq || "DEKRH", peptide_length: 5, net_charge: -0.9, isoelectric_pi: 6.4, gel_migration: "Anode (+)", ion_exchange_behavior: "Run CogWorks backend for full titration curve.", titration_curve: [], summary: "Run CogWorks backend for full Henderson-Hasselbalch & Peptide pI calculation." };
  },
  analyzeMcatKineticsPhysioOffline(): import("../../core/types").McatKineticsPhysioResult {
    return { inhibitor_type: "none", vmax: 100, km: 20, vmax_app: 100, km_app: 20, v0_baseline: 55.6, v0_inhibited: 55.6, lb_x_base: -0.05, lb_y_base: 0.01, lb_x_inh: -0.05, lb_y_inh: 0.01, lb_note: "Run CogWorks backend for full Lineweaver-Burk & Poiseuille computation.", mm_curve: [], poiseuille_resistance_rel: 1, poiseuille_flow_rel: 1, hw_p: 0.98, hw_q: 0.02, hw_p2_pct: 96.04, hw_2pq_pct: 3.92, hw_q2_pct: 0.04 };
  },
  checkMcatCarsOffline(passage_id: string, _answers: number[]): import("../../core/types").McatCarsCheckResult {
    return { passage_id, title: "CARS Passage", correct_count: 0, total_count: 3, accuracy_pct: 0, main_idea: "", author_tone: "", skill_breakdown: {}, items: [] };
  },
  checkMcatMentalMathOffline(drill_id: string): import("../../core/types").McatMentalMathCheckResult {
    return { drill_id, is_correct: false, correct_index: 0, shortcut_steps: "Run CogWorks backend for interactive mental-math checking.", target_sec: 30 };
  },
  evaluateMcatMmiOffline(case_id: string, response_text: string): import("../../core/types").McatMmiEvalResult {
    const words = response_text.trim().split(/\s+/).filter(Boolean).length;
    return {
      case_id,
      score_100: Math.min(82, Math.max(40, Math.round(40 + words * 0.4))),
      band: "Developing Structured Stance",
      pillars_covered: ["Autonomy", "Beneficence"],
      strengths: ["Articulated a baseline ethical response."],
      missing_elements: ["Connect explicitly to all four Beauchamp & Childress pillars and stakeholder next steps."],
      coaching_note: "Run CogWorks backend for full 4-pillar rubric matching and AI MMI coach review.",
      model_framework: "",
      ai_enriched: false,
    };
  },
  generateMcatPassageOffline(section_id: string): import("../../core/types").McatGeneratedPassage {
    return {
      section_id,
      title: `Offline Experimental Drill (${section_id.toUpperCase()})`,
      passage_text: "Run CogWorks backend to generate section-specific AAMC-style experimental passages and interactive figures.",
      data_table: { headers: ["Condition", "Outcome"], rows: [["Baseline", "1.0x"]] },
      questions: [],
      ai_generated: false,
    };
  },
  getPhysiologyCurriculum(): import("../../core/types").PhysiologyCurriculum {
    const emb = (embedded as Record<string, any>).physiology?.curriculum;
    if (emb) return emb as import("../../core/types").PhysiologyCurriculum;
    return { factory_id: "physiology", title: "Human Physiology & Organ Systems", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], organ_systems: [], clinical_paradoxes: [], thinkers: [], library: [] };
  },
  analyzePhysiologyCardioOffline(): import("../../core/types").PhysiologyCardioResult {
    return { heart_rate_bpm: 72, preload_edv_ml: 120, esv_ml: 50, afterload_mmhg: 90, effective_afterload_mmhg: 90, contractility: 1, arteriole_radius_factor: 1, tpr_relative: 1, stroke_volume_ml: 70, ejection_fraction_pct: 58.3, cardiac_output_l_min: 5.04, map_mmhg: 93, systolic_mmhg: 120, diastolic_mmhg: 80, pulse_pressure_mmhg: 40, hemodynamic_status: "Balanced Homeostatic Perfusion", pv_loop: [], starling_curve: [], intuition: "Run CogWorks backend for live PV loop & Frank-Starling calculation." };
  },
  analyzePhysiologyRespRenalOffline(): import("../../core/types").PhysiologyRespRenalResult {
    return { hb_type: "adult", p50_mmhg: 26.8, baseline_p50_mmhg: 26.8, shift_direction: "Neutral", arterial_sat_pct: 97.2, venous_sat_pct: 74.1, o2_unloaded_pct: 23.1, calculated_ph: 7.4, paco2_mmhg: 40, hco3_meq: 24, winters_expected_paco2: 44, primary_disorder: "Normal Acid-Base Homeostasis", compensation_note: "Run CogWorks backend for full Bohr & ABG calculation.", o2_curve: [], intuition: "Run CogWorks backend for live Bohr O₂ & ABG computation." };
  },
  analyzePhysiologyEndoImmuneOffline(payload: { mode?: string }): import("../../core/types").PhysiologyEndoImmuneResult {
    return { mode: payload.mode === "immune" ? "immune" : "glucose", intuition: "Run CogWorks backend for full glucose/insulin & immune kinetics." };
  },
  getNeuroCurriculum(): import("../../core/types").NeuroCurriculum {
    const emb = (embedded as Record<string, any>).neuro?.curriculum;
    if (emb) return emb as import("../../core/types").NeuroCurriculum;
    return { factory_id: "neuro", title: "Neuroscience & Brain Circuits", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], neurotransmitters: [], case_studies: [], thinkers: [], library: [] };
  },
  analyzeNeuroNeuronOffline(): import("../../core/types").NeuroNeuronResult {
    return { e_k_mv: -95.0, e_na_mv: 66.6, v_rest_ghk_mv: -70.0, peak_mv: 35.0, min_mv: -77.0, fired: true, spike_count: 1, state_label: "All-or-None Spike Fired", myelinated: true, conduction_mode: "Saltatory Conduction", lambda_mm: 5.7, tau_ms: 0.85, conduction_velocity_m_s: 60, trace: [], intuition: "Run CogWorks backend for live Hodgkin-Huxley RK4 computation." };
  },
  analyzeNeuroSynapseOffline(): import("../../core/types").NeuroSynapseResult {
    return { peak_mv: -45, threshold_mv: -55, fired_spike: true, ltp_weight_multiplier: 1.65, plasticity_state: "LTP Potentiated", drug: "none", drug_mechanism: "", trace: [], intuition: "Run CogWorks backend for live synaptic EPSP/LTP simulation." };
  },
  analyzeNeuroCircuitsOffline(): import("../../core/types").NeuroCircuitsResult {
    return { ganglion_firing_hz: 80, receptive_verdict: "Maximal On-Center Excitation", mach_profile: [], circuit: { id: "hippocampus_memory", title: "Hippocampal Consolidation", nodes: [], normal_function: "", lesion_target: "", lesion_syndrome: "" }, lesion_active: false, sleep_stage: "rem", sleep_profile: { label: "REM", freq_hz: 18, amp_uv: 24, role: "" }, eeg_waveform: [], intuition: "Run CogWorks backend for live retinal & circuit simulation." };
  },
  getDiffEqCurriculum(): import("../../core/types").DiffEqCurriculum {
    const emb = (embedded as Record<string, any>).diffeq?.curriculum;
    if (emb) return emb as import("../../core/types").DiffEqCurriculum;
    return { factory_id: "diffeq", title: "Differential Equations, Chaos & Complex Systems", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], ode_systems: [], paradoxes: [], thinkers: [], library: [] };
  },
  analyzeDiffEqPhaseOffline(): import("../../core/types").DiffEqPhaseResult {
    return { mass_m: 1, damping_c: 0.4, stiffness_k: 2, trace: -0.4, det: 2, discriminant: -7.84, eig1_str: "-0.200 + 1.400i", eig2_str: "-0.200 - 1.400i", classification: "Stable Spiral (Underdamped)", vector_field: [], trajectory: [], intuition: "Run CogWorks backend for interactive RK4 phase portrait." };
  },
  analyzeDiffEqCoupledOffline(payload: { mode?: string }): import("../../core/types").DiffEqCoupledResult {
    return { mode: payload.mode === "lotka" ? "lotka" : "sir", r0: 3.0, r_eff: 3.0, herd_immunity_pct: 66.7, intuition: "Run CogWorks backend for SIR / Lotka-Volterra ODE simulation." };
  },
  analyzeDiffEqChaosOffline(payload: { mode?: string }): import("../../core/types").DiffEqChaosResult {
    return { mode: payload.mode === "lorenz" ? "lorenz" : "logistic", r: 3.75, lyapunov: 0.37, regime: "Deterministic Chaos", intuition: "Run CogWorks backend for bifurcation & Lorenz butterfly integration." };
  },
  getInfoTheoryCurriculum(): import("../../core/types").InfoTheoryCurriculum {
    const emb = (embedded as Record<string, any>).infotheory?.curriculum;
    if (emb) return emb as import("../../core/types").InfoTheoryCurriculum;
    return { factory_id: "infotheory", title: "Information Theory & Discrete Math", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], identities: [], paradoxes: [], thinkers: [], library: [] };
  },
  analyzeInfoEntropyOffline(): import("../../core/types").InfoEntropyResult {
    return { symbol_count: 4, total_tokens: 10, entropy_bits: 1.846, max_entropy_bits: 2, redundancy_pct: 7.7, avg_code_len: 1.9, fixed_len_bits: 2, compression_saving_pct: 5, codebook: [], encoded_preview: "0000101010110110111", intuition: "Run CogWorks backend for live Shannon Huffman tree builder." };
  },
  analyzeInfoKlOffline(): import("../../core/types").InfoKlResult {
    return { h_p_bits: 1.24, cross_entropy_bits: 1.72, forward_kl_bits: 0.48, reverse_kl_bits: 0.35, jsd_bits: 0.09, perplexity: 3.29, verdict: "Run CogWorks backend", breakdown: [], intuition: "Run CogWorks backend for live KL & Perplexity comparison." };
  },
  analyzeInfoChannelOffline(): import("../../core/types").InfoChannelResult {
    return { bandwidth_mhz: 20, snr_db: 15, snr_linear: 31.6, spectral_efficiency_bps_hz: 5.03, capacity_mbps: 100.5, bsc_flip_p: 0.05, bsc_entropy_bits: 0.286, bsc_capacity_bits: 0.714, bsc_curve: [], clean_data: "1011", encoded_bits: "0110011", flip_bit_pos: 3, received_bits: "0100011", syndrome_bits: "011", syndrome_pos: 3, corrected_bits: "0110011", decoded_data: "1011", recovery_success: true, intuition: "Run CogWorks backend for live Hamming (7,4) syndrome repair." };
  },
  getComporgCurriculum(): import("../../core/types").ComporgCurriculum {
    const emb = (embedded as Record<string, any>).comporg?.curriculum;
    if (emb) return emb as import("../../core/types").ComporgCurriculum;
    return { factory_id: "comporg", title: "Digital Logic, Silicon & Computer Architecture", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], hardware_specs: [], paradoxes: [], pioneers: [], library: [] };
  },
  runComporgGatesOffline(): import("../../core/types").ComporgGateResult {
    return { gate: "NAND", a: 1, b: 1, c: 0, out: 0, carry: null, truth_table: [], pull_up_topology: "Parallel PMOS", pull_down_topology: "Series NMOS", transistors: [], transistor_count: 4, nand_equiv: 1, nand_chain: null, delay_ps: 14, vdd_v: 1.0, freq_ghz: 3.0, alpha: 0.2, cap_ff: 4.0, power_dyn_uw: 2.4, voltage_ratio_vs_1v: 1.0, insight: "Run CogWorks backend for live CMOS switching power & universal gate simulator." };
  },
  runComporgAluOffline(): import("../../core/types").ComporgAluResult {
    return { op: "ADD", signed_mode: true, a_unsigned: 7, b_unsigned: 1, a_signed: 7, b_signed: 1, a_bin: "0111", b_bin: "0001", result_unsigned: 8, result_signed: -8, result_bin: "1000", flags: { Z: 0, N: 1, C: 0, V: 1 }, stages: [], overflow_explanation: "Run CogWorks backend for ripple-carry ALU trace.", insight: "Run CogWorks backend for live 4-bit ALU & overflow trace." };
  },
  runComporgPipelineOffline(): import("../../core/types").ComporgPipelineResult {
    return { program_id: "raw_alu", label: "RAW ALU->ALU", description: "", forwarding: true, branch_predictor: "dynamic", total_cycles: 8, executed_instructions: 4, stalls: 0, flushes: 0, cpi: 2.0, unpipelined_cycles: 20, speedup: 2.5, cycle_headers: [1, 2, 3, 4, 5, 6, 7, 8], grid: [], forwarding_paths: [], insight: "Run CogWorks backend for cycle-accurate 5-stage RISC pipeline simulator." };
  },
  getEarthlifeCurriculum(): import("../../core/types").EarthlifeCurriculum {
    const emb = (embedded as Record<string, any>).earthlife?.curriculum;
    if (emb) return emb as import("../../core/types").EarthlifeCurriculum;
    return { factory_id: "earthlife", title: "Evolution, Ecology & Earth Systems", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], constants: [], paradoxes: [], pioneers: [], library: [] };
  },
  runEarthlifePopgenOffline(): import("../../core/types").EarthlifePopgenResult {
    return { p0: 0.2, w_aa: 1.0, w_ab: 1.0, w_bb: 0.8, pop_size_n: 100, generations: 60, seed: 42, regime: "Directional Selection", equilibrium_p: 1.0, two_n_s: 40, drift_dominant: false, drift_fixed_gen: null, final_p_det: 0.85, final_p_drift: 0.82, series: [], insight: "Run CogWorks backend for Wright-Fisher genetic drift simulation." };
  },
  runEarthlifeEcologyOffline(): import("../../core/types").EarthlifeEcologyResult {
    return { mode: "hawk_dove", resource_v: 40, injury_cost_c: 100, init_hawk: 0.15, ess_hawk: 0.4, payoff_matrix: { hh: -30, hd: 40, dh: 0, dd: 20 }, ess_series: [], apex_removed: false, trophic_series: [], final_producers: 58, final_herbivores: 38, final_apex: 18, erosion_index: 44, insight: "Run CogWorks backend for Hawk-Dove ESS & Yellowstone trophic cascade." };
  },
  runEarthlifeClimateOffline(): import("../../core/types").EarthlifeClimateResult {
    return { preset: "modern", label: "Modern Earth", albedo: 0.3, solar_wm2: 1361, co2_ppm: 425, ecs_c: 3.0, absorbed_wm2: 238.18, t_bare_k: 254.9, t_bare_c: -18.3, delta_f_wm2: 2.23, greenhouse_warming_c: 34.8, t_surface_c: 16.5, ice_line_lat: 72, regime: "Temperate Habitable", co2_curve: [], insight: "Run CogWorks backend for Stefan-Boltzmann planetary climate balance." };
  },
  getLawhistCurriculum(): import("../../core/types").LawhistCurriculum {
    const emb = (embedded as Record<string, any>).lawhist?.curriculum;
    if (emb) return emb as import("../../core/types").LawhistCurriculum;
    return { factory_id: "lawhist", title: "World History, Law & Institutions", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], codes: [], paradoxes: [], pioneers: [], library: [] };
  },
  runLawhistVotingOffline(): import("../../core/types").LawhistVotingResult {
    return { preset: "spoiler_effect", label: "Spoiler Effect", description: "", total_votes: 100, ballots: [], plurality_scores: { A: 40, B: 35, C: 25 }, plurality_winner: "A", irv_rounds: [], irv_winner: "B", borda_scores: { A: 80, B: 125, C: 95 }, borda_winner: "B", pairwise: { A: { A: 0, B: 40, C: 40 }, B: { A: 60, B: 0, C: 75 }, C: { A: 60, B: 25, C: 0 } }, beats: { A: [], B: ["A", "C"], C: ["A"] }, condorcet_winner: "B", has_cycle: false, spoiler_detected: true, insight: "Run CogWorks backend for interactive voting paradox evaluator." };
  },
  runLawhistChecksOffline(): import("../../core/types").LawhistChecksResult {
    return { system_type: "presidential", bill_type: "rights_curtailment", veto_players: 4, bill_outcome: "Struck Down by Judiciary", rights_safeguard_score: 90, gridlock_risk_score: 65, rule_of_law_index: 92, stages: [], insight: "Run CogWorks backend for live constitutional veto & judicial review simulation." };
  },
  runLawhistInstitutionsOffline(): import("../../core/types").LawhistInstitutionsResult {
    return { mode: "coase", entitlement: "polluter_right", tx_cost: 0, socially_optimal: "Install Filter", optimal_surplus: 80, actual_outcome: "Install Filter", realized_surplus: 80, bargained: true, coase_efficiency_achieved: true, transfer_note: "", inclusiveness_index: 0.78, regime: "Inclusive Virtuous Circle", final_gdp_index: 420, final_gini: 0.31, series: [], insight: "Run CogWorks backend for Coase bargaining & 100-year institutional simulation." };
  },
  getLingartCurriculum(): import("../../core/types").LingartCurriculum {
    const emb = (embedded as Record<string, any>).lingart?.curriculum;
    if (emb) return emb as import("../../core/types").LingartCurriculum;
    return { factory_id: "lingart", title: "Linguistics, Language & Visual Architecture", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], canons: [], paradoxes: [], pioneers: [], library: [] };
  },
  runLingartPhoneticsOffline(): import("../../core/types").LingartPhoneticsResult {
    return { f1_hz: 300, f2_hz: 2250, rounded: false, nearest_ipa: "/i/", nearest_name: "Close Front Unrounded", height: "High (Close)", backness: "Front", vowel_chart: [], cognate: { id: "pater", pie: "*ph2ter", latin_greek: "Latin pater", english: "English father", rule: "*p -> f" }, all_cognates: [], insight: "Run CogWorks backend for acoustic F1/F2 IPA trapezoid & Grimm's Law." };
  },
  runLingartSyntaxOffline(): import("../../core/types").LingartSyntaxResult {
    return { sentence_id: "telescope", sentence: "I saw the astronomer with the telescope", principle: "PP Attachment Ambiguity", interpretation: "A", label: "VP-Attachment", meaning: "Using my telescope", contrast_meaning: "Astronomer holding telescope", brackets: "", nodes: [], edges: [], insight: "Run CogWorks backend for hierarchical constituency tree renderer." };
  },
  runLingartVisualOffline(): import("../../core/types").LingartVisualResult {
    return { mode: "arch", structure_type: "pointed_gothic", span_m: 16, rise_m: 8, load_kn_m: 40, total_load_kn: 640, vertical_reaction_kn: 320, horizontal_thrust_kn: 160, midspan_moment_knm: 1280, tensile_stress_index: 12, compression_efficiency: 88, buttress_needed: true, curve_pts: [], horizon_y: 0.45, vanishing_x: 0.5, golden_ratio: 1.618034, harmony: "complementary", palette: [], insight: "Run CogWorks backend for Arch statics & Linear Perspective workbench." };
  },
  getQuantfinCurriculum(): import("../../core/types").QuantfinCurriculum {
    const emb = (embedded as Record<string, any>).quantfin?.curriculum;
    if (emb) return emb as import("../../core/types").QuantfinCurriculum;
    return { factory_id: "quantfin", title: "Quantitative Finance & Accounting Mechanics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], formulas: [], paradoxes: [], pioneers: [], library: [] };
  },
  runQuantfinDcfOffline(): import("../../core/types").QuantfinDcfResult {
    return { wacc_pct: 9.5, terminal_g_pct: 2.5, pv_fcf_m: 98.4, terminal_value_m: 425.0, pv_terminal_m: 269.9, tv_share_pct: 73.3, enterprise_value_m: 368.3, equity_value_m: 328.3, implied_share_price: 32.83, years: [], cash_bridge_note: "Run CogWorks backend for live 3-Statement DCF Waterfall.", insight: "Run CogWorks backend for live DCF valuation engine." };
  },
  runQuantfinOptionsOffline(): import("../../core/types").QuantfinOptionsResult {
    return { option_type: "call", spot: 100, strike: 100, vol_pct: 25, years: 1, rate_pct: 4.5, call_price: 12.11, put_price: 7.71, active_price: 12.11, intrinsic: 0, time_value: 12.11, d1: 0.305, d2: 0.055, delta: 0.62, gamma: 0.015, vega_1pct: 0.38, theta_daily: -0.019, rho_1pct: 0.499, parity_gap: 0, curve: [], insight: "Run CogWorks backend for live Black-Scholes Greeks curve." };
  },
  runQuantfinPortfolioOffline(): import("../../core/types").QuantfinPortfolioResult {
    return { ret_a_pct: 11, vol_a_pct: 20, ret_b_pct: 6, vol_b_pct: 10, corr: 0, rf_pct: 4, weight_a: 0.5, selected: { ret: 8.5, vol: 11.18, sharpe: 0.403 }, diversification_saved_pct: 3.82, min_variance: { w_a: 0.2, ret: 7, vol: 8.94, sharpe: 0.335 }, max_sharpe: { w_a: 0.475, ret: 8.38, vol: 10.89, sharpe: 0.402 }, frontier: [], insight: "Run CogWorks backend for live Markowitz efficient frontier solver." };
  },
  getMatfluidCurriculum(): import("../../core/types").MatfluidCurriculum {
    const emb = (embedded as Record<string, any>).matfluid?.curriculum;
    if (emb) return emb as import("../../core/types").MatfluidCurriculum;
    return { factory_id: "matfluid", title: "Materials Science & Fluid/Aero Mechanics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], specs: [], paradoxes: [], pioneers: [], library: [] };
  },
  runMatfluidStressOffline(): import("../../core/types").MatfluidStressResult {
    return { material: "steel_1045", name: "Medium-Carbon Steel (1045)", mode: "Dislocation Slip & Ductile Work Hardening", e_gpa: 205, yield_mpa: 450, uts_mpa: 625, yield_strain_pct: 0.22, fracture_strain_pct: 14, applied_strain_pct: 0.5, current_stress_mpa: 465, state: "PLASTIC YIELDING (Permanent Deformation)", safety_factor: 0.97, toughness_mj_m3: 75, curve: [], all_materials: [], insight: "Run CogWorks backend for live Stress-Strain crystal tensile lab." };
  },
  runMatfluidAeroOffline(): import("../../core/types").MatfluidAeroResult {
    return { fluid: "air", airspeed_ms: 55, aoa_deg: 6, chord_m: 1.5, reynolds: 5580000, flow_regime: "High-Re Turbulent Boundary Layer", q_pa: 1852.8, cl: 0.85, cd: 0.051, l_over_d: 16.6, lift_n_m: 2362, drag_n_m: 142, stalled: false, polar: [], insight: "Run CogWorks backend for live Airfoil Lift/Drag & Stall polar." };
  },
  runMatfluidEngineOffline(): import("../../core/types").MatfluidEngineResult {
    return { cycle: "brayton", t_cold_k: 300, t_hot_k: 1500, comp_ratio: 12, gamma: 1.4, carnot_eff_pct: 80, cycle_eff_pct: 50.8, q_in_kj: 901, w_net_kj: 458, q_reject_kj: 443, pv_loop: [], insight: "Run CogWorks backend for live Carnot/Otto/Brayton heat engine cycle." };
  },
  getDistsysCurriculum(): import("../../core/types").DistsysCurriculum {
    const emb = (embedded as Record<string, any>).distsys?.curriculum;
    if (emb) return emb as import("../../core/types").DistsysCurriculum;
    return { factory_id: "distsys", title: "Systems Design & Distributed Architecture", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], laws: [], paradoxes: [], pioneers: [], library: [] };
  },
  runDistsysRaftOffline(): import("../../core/types").DistsysRaftResult {
    return { scenario: "healthy", cap_mode: "CP", cluster_size: 5, quorum_size: 3, term: 4, majority_can_commit: true, split_brain_risk: false, cap_verdict: "Run CogWorks backend for live Raft Consensus & CAP quorum lab.", nodes: [], insight: "Run CogWorks backend for live Raft Consensus simulator." };
  },
  runDistsysShardingOffline(): import("../../core/types").DistsysShardingResult {
    return { num_servers: 4, vnodes_per_server: 16, num_keys: 800, naive_moved_pct: 79.8, ring_moved_pct: 20.1, ideal_moved_pct: 20.0, ring_cv_pct: 12.5, load_dist: [], insight: "Run CogWorks backend for live Consistent Hash Ring simulator." };
  },
  runDistsysQueueOffline(): import("../../core/types").DistsysQueueResult {
    return { raw_arrival_rps: 80, effective_arrival_rps: 80, service_rps: 100, shed_rps: 0, utilization_pct: 80, saturated: false, mean_wait_ms: 40, mean_response_ms: 50, queue_depth_l: 4, fanout_k: 5, tail_slow_odds_pct: 4.9, effective_p99_ms: 67.0, curve: [], insight: "Run CogWorks backend for live Little's Law & Tail Latency lab." };
  },
  getLsatCurriculum(): import("../../core/types").LsatCurriculum {
    const emb = (embedded as Record<string, any>).lsat?.curriculum;
    if (emb) return emb as import("../../core/types").LsatCurriculum;
    return { factory_id: "lsat", title: "LSAT Mastery Studio", subtitle: "", sections: [], questions: [], rc_passages: [], conditional_presets: [], negation_cases: [], srs_cards: [] };
  },
  getLsatReadinessOffline(): import("../../core/types").LsatReadinessResponse {
    return { overall_scaled: 150, percentile: 50, band: "Baseline Ready", attempts_count: 0, srs_total: 24, srs_mastered: 0, sections: {}, lore_foundations: [], attempts: [] };
  },
  startLsatExamOffline(mode: string, section_filter: string): import("../../core/types").LsatExamAttempt {
    return { id: 1, mode, section_filter, status: "active", target_questions: 12, questions_answered: 0, correct_count: 0, accuracy_pct: 0, scaled_score: 150, percentile: 50, band: "Baseline Ready", section_scores: {}, history: [], next_question: null };
  },
  answerLsatQuestionOffline() {
    return { attempt: { id: 1, mode: "full_mix", section_filter: "", status: "completed", target_questions: 1, questions_answered: 1, correct_count: 1, accuracy_pct: 100, scaled_score: 180, percentile: 99.3, band: "T14 Top-Decile", section_scores: {}, history: [], next_question: null }, review: { question_id: "lsat-q01", is_correct: true, correct_index: 2, selected_index: 2, trap_note: "", explanation: "Run CogWorks backend for live LSAT simulator.", linked_factory: "logic" } };
  },
  runLsatConditionalsOffline(): import("../../core/types").LsatConditionalResult {
    return { preset_id: "law_brief", title: "Appellate Brief Certification Chain", statements: [], chain_formula: "Cert → Good → Shep", valid_deduction: "~Cert", chosen_deduction: "~Cert", is_valid: true, options: [], explanation: "Run CogWorks backend for live conditional chain lab.", insight: "Run CogWorks backend for live LSAT labs." };
  },
  runLsatNegationOffline(): import("../../core/types").LsatNegationResult {
    return { case_id: "neg_transit", title: "Scooter Lockers", stimulus: "", options: [], selected_index: 0, correct_index: 0, is_correct: true, negated_effect: "Run CogWorks backend for live negation test lab.", explanation: "" };
  },
  checkLsatRcOffline(passage_id: string): import("../../core/types").LsatRcCheckResult {
    return { passage_id, correct_count: 0, total: 3, results: [] };
  },
  getFinlitCurriculum(): import("../../core/types").FinlitCurriculum {
    const emb = (embedded as Record<string, any>).finlit?.curriculum;
    if (emb) return emb as import("../../core/types").FinlitCurriculum;
    return { factory_id: "finlit", title: "Financial Literacy, Markets & Equity Analysis", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], ratios: [], paradoxes: [], pioneers: [], library: [] };
  },
  runFinlitScreenerOffline(): import("../../core/types").FinlitScreenerResult {
    return { preset: "quality_compounder", fwd_pe: 24, rev_growth_pct: 16, fcf_margin_pct: 26, roic_pct: 28, debt_ebitda: 0.6, rel_strength_pct: 18, peg_ratio: 1.5, value_score: 69.4, quality_score: 96.5, momentum_score: 74.9, balance_score: 86.7, composite_score: 83.4, verdict: "Quality Compounder", warnings: [], factor_bars: [], insight: "Run CogWorks backend for live multi-factor equity screener." };
  },
  runFinlitTechnicalsOffline(): import("../../core/types").FinlitTechnicalsResult {
    return { regime: "breakout_accumulation", rsi_14: 58, price_vs_ma200_pct: 8, vol_ratio: 1.8, form4_cluster_buys: 3, is_10b5_1_sale: false, sbc_pct_rev: 4, support_lvl: 97.5, resistance_lvl: 102, technical_score: 82.8, insider_signal: "Bullish Form 4 Cluster", setup_verdict: "Accumulation Breakout", candles: [], insight: "Run CogWorks backend for live OHLCV & Form 4 lab." };
  },
  runFinlitSizingOffline(): import("../../core/types").FinlitSizingResult {
    return { mode: "sizing", account_usd: 100000, risk_pct: 1, risk_dollars: 1000, entry_price: 100, stop_price: 92, stop_distance_pct: 8, max_shares: 125, position_value: 12500, position_pct: 12.5, tranches: 3, tranche_plan: [], expectancy_r: 0.536, expectancy_dollars: 536, drawdown_curve: [], years: 30, fee_pct: 0.85, fee_drag_dollars: 225000, final_low_fee_usd: 1680000, final_selected_fee_usd: 1455000, final_real_usd: 860000, wealth_curve: [], insight: "Run CogWorks backend for live sizing & fee drag simulator." };
  },
  getSysthinkCurriculum(): import("../../core/types").SysthinkCurriculum {
    const emb = (embedded as Record<string, any>).systhink?.curriculum;
    if (emb) return emb as import("../../core/types").SysthinkCurriculum;
    return { factory_id: "systhink", title: "Systems Thinking & Mental Models", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], laws: [], paradoxes: [], pioneers: [], library: [] };
  },
  runSysthinkStocksOffline(): import("../../core/types").SysthinkStocksResult {
    return { preset: "supply_bullwhip", title: "Retail Supply Chain Bullwhip", unit_label: "Units", shock_label: "+35% order surge", target_stock: 100, delay_steps: 4, feedback_gain: 0.45, points: [], peak_stock: 132, min_stock: 74, overshoot_pct: 32, oscillation_index: 2.8, stability_verdict: "Unstable Bullwhip Oscillation", diagnosis: "Run CogWorks backend for live Stocks & Delay simulation.", key_takeaway: "Shortening reporting lag stabilizes feedback." };
  },
  runSysthinkArchetypesOffline(): import("../../core/types").SysthinkArchetypeResult {
    return { archetype: "shifting_burden", title: "Shifting the Burden", subtitle: "Quick fixes weaken root capability.", trap_triggered: true, series_labels: { primary: "Symptom", capacity: "Root", side_effect: "Dependency" }, series: [], nodes: [], edges: [], loops: [], diagnosis: "Run CogWorks backend for live Archetype simulation.", escape_lever: "Invest in root capacity alongside temporary relief.", related_studios: ["decision", "cogpsych"] };
  },
  runSysthinkLeverageOffline(): import("../../core/types").SysthinkLeverageResult {
    return { scenario: "product_team", scenario_title: "Software Velocity & On-Call Burnout", intervention_level: 12, level_name: "Constants, Parameters & Numbers", tier: "Shallow", concrete_move: "Tweak sprint point quotas.", impact_score: 22, durability_score: 18, resistance_risk: 78, before_metrics: {}, after_metrics: {}, why_it_works: "Run CogWorks backend for live Meadows 12-Leverage simulation.", all_levels: [] };
  },
  runSysthinkRipplesOffline(payload?: { custom_action?: string }): import("../../core/types").SysthinkRippleResult {
    return { scenario: "custom", action: payload?.custom_action || "Sample policy", domain: "general", horizon_months: 24, first_order: ["Immediate headline response."], second_order: ["Actor adaptation and incentive shifts."], third_order: ["Long-horizon equilibrium shift."], dominant_loop: "Adaptive Balancing Equilibrium", hidden_risk: "Run CogWorks backend for live ripple analysis.", chesterton_check: "Verify what failure mode the legacy state prevented.", guardrail: "Pair output target with quality guardrail.", ai_enriched: false, related_studios: ["decision", "logic"] };
  },
  checkSysthinkQuizOffline(): { correct: boolean; correct_index: number; explanation: string; score: number } {
    return { correct: true, correct_index: 0, explanation: "Offline preview mode.", score: 1 };
  },
  getSocpubCurriculum(): import("../../core/types").SocpubCurriculum {
    const emb = (embedded as Record<string, any>).socpub?.curriculum;
    if (emb) return emb as import("../../core/types").SocpubCurriculum;
    return { factory_id: "socpub", title: "Sociology, Behavior & Public Health", subtitle: "", units: [], labs: [], biostats_presets: [], epi_presets: [], soc_cases: [], dev_cases: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], formulas: [], landmarks: [], theorists: [], library: [], glossary: [] };
  },
  evaluateSocpubBiostatsOffline(payload?: {
    preset?: string;
    sensitivity_pct?: number;
    specificity_pct?: number;
    prevalence_pct?: number;
    population_size?: number;
    exposed_disease?: number;
    exposed_healthy?: number;
    unexposed_disease?: number;
    unexposed_healthy?: number;
  }): import("../../core/types").SocpubBiostatsResult {
    const sens = Math.max(0.01, Math.min(0.999, (payload?.sensitivity_pct ?? 99) / 100));
    const spec = Math.max(0.01, Math.min(0.999, (payload?.specificity_pct ?? 98) / 100));
    const prev = Math.max(0.0005, Math.min(0.95, (payload?.prevalence_pct ?? 0.5) / 100));
    const pop = Math.max(100, Math.min(100000, Math.round(payload?.population_size ?? 10000)));
    const dis = Math.max(1, Math.round(pop * prev));
    const hlth = Math.max(1, pop - dis);
    const tp = Math.min(dis, Math.round(dis * sens));
    const fn = Math.max(0, dis - tp);
    const tn = Math.min(hlth, Math.round(hlth * spec));
    const fp = Math.max(0, hlth - tn);
    const ppv = Number((((sens * prev) / Math.max(1e-9, sens * prev + (1 - spec) * (1 - prev))) * 100).toFixed(2));
    const npv = Number((((spec * (1 - prev)) / Math.max(1e-9, spec * (1 - prev) + (1 - sens) * prev)) * 100).toFixed(2));
    const lrPos = Number((sens / Math.max(1e-6, 1 - spec)).toFixed(2));
    const lrNeg = Number(((1 - sens) / Math.max(1e-6, spec)).toFixed(3));
    const a = Math.max(1, payload?.exposed_disease ?? 18);
    const b = Math.max(1, payload?.exposed_healthy ?? 182);
    const c = Math.max(1, payload?.unexposed_disease ?? 3);
    const d = Math.max(1, payload?.unexposed_healthy ?? 197);
    const rE = a / (a + b);
    const rU = c / (c + d);
    const arr = Number((Math.abs(rU - rE) * 100).toFixed(2));
    const isProt = rE < rU;
    return {
      preset: payload?.preset || "hiv_elisa",
      sensitivity_pct: Number((sens * 100).toFixed(1)),
      specificity_pct: Number((spec * 100).toFixed(1)),
      prevalence_pct: Number((prev * 100).toFixed(2)),
      population_size: pop,
      tp,
      fp,
      fn,
      tn,
      ppv_pct: ppv,
      npv_pct: npv,
      lr_pos: lrPos,
      lr_neg: lrNeg,
      accuracy_pct: Number((((tp + tn) / pop) * 100).toFixed(2)),
      pre_test_odds: Number((prev / (1 - prev)).toFixed(4)),
      post_test_odds_pos: Number(((prev / (1 - prev)) * lrPos).toFixed(4)),
      auc: Number((0.5 + (sens + spec - 1) * 0.48).toFixed(3)),
      ppv_curve: [0.5, 2, 5, 10, 20, 35, 50].map((pv) => {
        const p = pv / 100;
        return {
          prevalence_pct: pv,
          ppv_pct: Number((((sens * p) / Math.max(1e-9, sens * p + (1 - spec) * (1 - p))) * 100).toFixed(2)),
          npv_pct: Number((((spec * (1 - p)) / Math.max(1e-9, spec * (1 - p) + (1 - sens) * p)) * 100).toFixed(2)),
        };
      }),
      roc_points: [{ fpr: 0, tpr: 0 }, { fpr: 1 - spec, tpr: sens }, { fpr: 1, tpr: 1 }],
      exposure_table: {
        a,
        b,
        c,
        d,
        risk_exposed_pct: Number((rE * 100).toFixed(2)),
        risk_unexposed_pct: Number((rU * 100).toFixed(2)),
        relative_risk: Number((rE / rU).toFixed(3)),
        odds_ratio: Number(((a * d) / (b * c)).toFixed(3)),
        arr_pct: arr,
        is_protective: isProt,
        nnt: arr >= 0.05 ? Math.ceil(100 / arr) : 9999,
        nnt_label: isProt ? "NNT" : "NNH",
        rare_disease_approx_ok: Math.max(rE, rU) * 100 < 10,
      },
      clinical_takeaway: `PPV = ${ppv}% | NPV = ${npv}% | LR+ = ${lrPos}x`,
    };
  },
  evaluateSocpubEpiOffline(payload?: {
    preset?: string;
    study_type?: string;
    inject_confounder?: boolean;
    inject_recall_bias?: boolean;
    inject_lead_time?: boolean;
    true_hr?: number;
  }): import("../../core/types").SocpubEpiResult {
    const hr = payload?.true_hr ?? 0.68;
    const st = payload?.study_type || "rct";
    const lead = payload?.inject_lead_time ? 14 : 0;
    const months = [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60];
    return {
      preset: payload?.preset || "statin_rct",
      study_type: st,
      valid_measure: st === "case_control" ? "Odds Ratio (OR) ONLY" : st === "cross_sectional" ? "Prevalence Ratio" : "Relative Risk (RR) & NNT",
      crude_effect: Number((hr * (payload?.inject_confounder && st !== "rct" ? 1.72 : 1)).toFixed(2)),
      adjusted_effect: Number(hr.toFixed(2)),
      internal_validity_score: st === "rct" ? 94 : 74,
      external_validity_score: 80,
      active_biases: [],
      kaplan_meier: months.map((m) => ({
        month: m,
        treatment_pct: Number((Math.exp(-0.018 * hr * Math.max(0, m - lead)) * 100).toFixed(1)),
        control_pct: Number((Math.exp(-0.018 * m) * 100).toFixed(1)),
      })),
      median_control_mo: 38.5,
      median_treatment_apparent_mo: Number((38.5 / hr + lead).toFixed(1)),
      median_treatment_true_mo: Number((38.5 / hr).toFixed(1)),
      apparent_survival_gain_mo: Number((38.5 / hr + lead - 38.5).toFixed(1)),
      true_survival_gain_mo: Number((38.5 / hr - 38.5).toFixed(1)),
      clinical_takeaway: "Offline Kaplan-Meier survival preview.",
    };
  },
  evaluateSocpubLensOffline(payload?: {
    case_id?: string;
    paradigm?: string;
    income_support?: number;
    clinic_access?: number;
    neighborhood_safety?: number;
    health_literacy?: number;
  }): import("../../core/types").SocpubLensResult {
    const curr = _self().getSocpubCurriculum();
    const sc = curr.soc_cases.find((c) => c.id === payload?.case_id) || curr.soc_cases[0];
    const pKey = payload?.paradigm || "conflict";
    const lens = sc?.paradigms?.[pKey] || { lens_title: pKey, core_question: "", mechanism: "", policy_intervention: "", blindspot: "" };
    const comp = Math.round(((payload?.income_support ?? 50) + (payload?.clinic_access ?? 50) + (payload?.neighborhood_safety ?? 50) + (payload?.health_literacy ?? 50)) / 4);
    return {
      case_id: sc?.id || "uncontrolled_asthma",
      case_title: sc?.title || "Clinical Case",
      patient_context: sc?.patient_context || "",
      paradigm: pKey,
      lens,
      sdoh_scores: {
        economic: payload?.income_support ?? 50,
        education: payload?.health_literacy ?? 50,
        healthcare: payload?.clinic_access ?? 50,
        neighborhood: payload?.neighborhood_safety ?? 50,
        social_community: comp,
      },
      composite_sdoh_index: comp,
      projected_readmission_risk_pct: Number((42 - comp * 0.34).toFixed(1)),
      life_expectancy_delta_yrs: Number(((comp - 50) * 0.14).toFixed(1)),
      mcat_key_terms: sc?.mcat_key_terms || [],
    };
  },
  checkSocpubCaseOffline(payload: { case_id: string; selected_index: number }): import("../../core/types").SocpubCaseCheckResult {
    return { case_id: payload.case_id, is_correct: true, correct_index: payload.selected_index, explanation: "Run live CogWorks backend for full developmental case grading.", mcat_trap: "" };
  },
  getMolbioCurriculum(): import("../../core/types").MolbioCurriculum {
    const emb = (embedded as Record<string, any>).molbio?.curriculum;
    if (emb) return emb as import("../../core/types").MolbioCurriculum;
    return { factory_id: "molbio", title: "Molecular Genetics, Lab Methods & Microbiology", subtitle: "", units: [], labs: [], protein_presets: [], dna_presets: [], pedigree_cases: [], organisms: [], drugs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], assays: [], drug_targets: [], landmarks: [], library: [], glossary: [] };
  },
  evaluateMolbioGelOffline(payload?: { mode?: "protein" | "dna"; protein_preset?: string; gel_condition?: string; delta_delta_ct?: number; pcr_cycles?: number }): import("../../core/types").MolbioGelResult {
    const curr = _self().getMolbioCurriculum();
    if (payload?.mode === "dna") {
      const ddct = payload?.delta_delta_ct ?? -3;
      const cyc = payload?.pcr_cycles ?? 10;
      return { mode: "dna", title: "Circular pUC Vector (6.0 kb)", topology: "circular", total_kb: 6.0, enzymes: ["EcoRI"], cut_count: 2, bands: [{ label: "3.5 kb fragment", size: 3.5, unit: "kb", intensity: 0.9, migration_pct: 42 }, { label: "2.5 kb fragment", size: 2.5, unit: "kb", intensity: 0.9, migration_pct: 52 }], ladder: [{ size: 6, label: "6 kb", migration_pct: 28 }, { size: 3, label: "3 kb", migration_pct: 46 }, { size: 1, label: "1 kb", migration_pct: 72 }], pcr_cycles: cyc, pcr_copies: Math.pow(2, cyc), delta_delta_ct: ddct, qpcr_fold_change: Number(Math.pow(2, -ddct).toFixed(3)), clinical_takeaway: "Offline restriction digest & RT-qPCR preview." };
    }
    const pm = curr.protein_presets.find((p) => p.id === payload?.protein_preset) || curr.protein_presets[0];
    const cond = payload?.gel_condition || "sds_reducing";
    const src = cond === "native" ? pm?.native_bands : cond === "sds_nonreducing" ? pm?.sds_nonreducing_bands : pm?.sds_reducing_bands;
    return {
      mode: "protein",
      title: pm?.label || "IgG Antibody Heterotetramer",
      condition: cond,
      condition_label: cond,
      blot_type: "coomassie",
      blot_label: "Coomassie Total-Protein Stain",
      bands: (src || [{ label: "Band", kda: 50, intensity: 0.9 }]).map((b) => ({ label: b.label, size: b.kda, unit: "kDa", intensity: b.intensity, migration_pct: Math.round(90 - Math.log10(Math.max(2, b.kda)) * 30) })),
      ladder: [{ size: 150, label: "150 kDa", migration_pct: 25 }, { size: 50, label: "50 kDa", migration_pct: 52 }, { size: 25, label: "25 kDa", migration_pct: 68 }],
      clinical_takeaway: pm?.note || "Offline SDS-PAGE preview.",
    };
  },
  };
}
