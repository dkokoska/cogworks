import { offlineStore } from "../standalone/offlineStore";
import { enqueueOfflineSrsReview } from "./offlineTravel";
import type { LoreGuidedLab } from "./components/lore/LoreGuidedLabsTab";
import type {
  AgentsCurriculum,
  AgentsEvalResult,
  AgentsRagResult,
  AiSettings,
  AiStatusResponse,
  AudioBriefingResponse,
  BiochemCurriculum,
  BiochemKineticsResult,
  BiochemMoleculeResult,
  BiochemTranslateResult,
  CisspAiScenarioResult,
  CisspCatAnswerResponse,
  CisspCatAttempt,
  CisspCurriculum,
  CisspDilemmaCheckResult,
  CisspReadinessResponse,
  CodexNoteItem,
  ConceptBridgeSynthesis,
  CisspRiskBcpResult,
  CisspSecurityModelResult,
  CulinaryCurriculum,
  CulinaryEmulsionResult,
  CulinaryFlavorResult,
  CulinaryMaillardResult,
  CustomDrillQuestion,
  CyberCurriculum,
  DatabaseCompactResponse,
  DecisionCase,
  DecisionEvResult,
  DeepDiveDossier,
  DistillerBrief,
  GameDesignCurriculum,
  GameDesignEconomyResult,
  GameDesignFeelResult,
  GameEngCurriculum,
  GameEngNetcodeResult,
  GameEngPathResult,
  GameEngProcgenResult,
  GenChemCurriculum,
  GenChemEquilibriumResult,
  GenChemPhaseResult,
  GenChemTitrationResult,
  GenChemVseprResult,
  HashAnalyzeResult,
  HistoryCleanRequest,
  HistoryCleanResponse,
  HistoryExportRequest,
  HistoryExportResponse,
  HistorySummaryResponse,
  InkwellAiCheck,
  InkwellAssignment,
  InkwellCurriculum,
  InkwellInsightsResponse,
  InkwellLessonPlanResponse,
  InkwellRubric,
  InkwellSubmission,
  JwtInspectResult,
  LlmAttentionResult,
  LlmCurriculum,
  LlmEmbeddingResult,
  LlmSamplingResult,
  LlmVramResult,
  LibrarySearchResponse,
  MathAnalyzeResponse,
  MistakeReplayResponse,
  SrsSettings,
  TutorCitation,
  MathLabPlotResult,
  MathLabPreset,
  ThinkingPipelineDossier,
  MathLabWorksheet,
  MathNarrateResponse,
  MlBackpropResult,
  MlBiasVarianceResult,
  MlCurriculum,
  MlOptimizerResult,
  MlThresholdResult,
  MoleculeAnalysis,
  OrgoCurriculum,
  PhilosophyContractMindResult,
  PhilosophyCurriculum,
  PhilosophyEpistemologyResult,
  PhilosophyEquilibriumResult,
  QuantumBlochResult,
  QuantumCircuitResult,
  QuantumCurriculum,
  QuantumTunnelResult,
  QuantumWaveResult,
  ReligionCurriculum,
  ReligionFrameworkResult,
  ReligionLineageResult,
  ReligionMindTechResult,
  RiemannPrimeResponse,
  RiemannZetaResponse,
  RubricGradeResult,
  SavedTutorDiscussion,
  ServerActionResponse,
  ServerHealthResponse,
  ServerLogsResponse,
  ServerStatusResponse,
  SneSimulationResult,
  SrsCard,
  SrsSummary,
  SuiteInfoResponse,
  TlsEvaluateResult,
  TutorChatMessage,
} from "./types";

export const IS_STANDALONE = import.meta.env?.VITE_STANDALONE === "true";
export const IS_PAGES_DEMO = import.meta.env?.VITE_PAGES_DEMO === "true";

async function downscaleLargeImageIfNeeded(file: File, maxDim = 1600): Promise<File> {
  if (typeof document === "undefined" || !file.type.startsWith("image/") || file.size <= 900_000) {
    return file;
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image decode failed"));
      el.src = url;
    });
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return file;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const targetW = Math.max(1, Math.round(w * scale));
    const targetH = Math.max(1, Math.round(h * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) return file;
    const baseName = file.name.replace(/\.[^.]+$/, "") || "page";
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function apiJson<T>(url: string, options?: RequestInit): Promise<T> {
  const resp = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
    ...options,
  });
  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    try {
      const body = await resp.json();
      if (body?.detail) detail = String(body.detail);
    } catch {
      // ignore non-json
    }
    throw new Error(detail);
  }
  return (await resp.json()) as T;
}

export const cogworksApi = {
  async getSuiteInfo(): Promise<SuiteInfoResponse> {
    if (IS_STANDALONE) return offlineStore.getSuiteInfo();
    return apiJson("/api/suite/info");
  },

  async resetProgress(factoryId?: string): Promise<void> {
    if (IS_STANDALONE) { offlineStore.resetProgress(); return; }
    const qs = factoryId ? `?factory_id=${encodeURIComponent(factoryId)}` : "";
    await apiJson(`/api/suite/progress/reset${qs}`, { method: "POST" });
  },

  async exportSnapshot(): Promise<any> {
    if (IS_STANDALONE) return offlineStore.exportSnapshot();
    return apiJson("/api/suite/snapshot");
  },

  async importSnapshot(payload: any): Promise<void> {
    if (IS_STANDALONE) { offlineStore.importSnapshot(); return; }
    await apiJson("/api/suite/snapshot", { method: "POST", body: JSON.stringify(payload) });
  },

  async getHistorySummary(limit = 40): Promise<HistorySummaryResponse> {
    if (IS_STANDALONE) {
      return {
        db_stats: { db_size_bytes: 0, wal_size_bytes: 0, total_bytes: 0 },
        buckets: {
          srs_reviews: 0,
          srs_reviewed_cards: 0,
          lab_progress: 0,
          drill_attempts: 0,
          exam_attempts: 0,
          exam_breakdown: {},
          athena_messages: 0,
          saved_discussions: 0,
          codex_notes: 0,
          custom_deep_dives: 0,
          forge_items: 0,
          press_items: 0,
          videos: 0,
        },
        by_factory: [],
        timeline: [],
      };
    }
    return apiJson(`/api/suite/history/summary?limit=${encodeURIComponent(String(limit))}`);
  },

  async cleanHistory(payload: HistoryCleanRequest): Promise<HistoryCleanResponse> {
    if (IS_STANDALONE) {
      if (
        !payload.dry_run &&
        (payload.categories.includes("srs_progress") || payload.categories.includes("lab_progress"))
      ) {
        offlineStore.resetProgress();
      }
      return {
        dry_run: Boolean(payload.dry_run),
        scope: payload.scope || "all",
        wing: payload.wing ?? null,
        factory_id: payload.factory_id ?? null,
        older_than_days: payload.older_than_days ?? null,
        counts: Object.fromEntries(payload.categories.map((c) => [c, 0])),
        total: 0,
        protected_untouched: {
          saved_discussions: 0,
          codex_notes: 0,
          custom_deep_dives: 0,
          videos: 0,
        },
        compact: null,
      };
    }
    return apiJson("/api/suite/history/clean", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async compactDatabase(): Promise<DatabaseCompactResponse> {
    if (IS_STANDALONE) {
      return {
        status: "ok",
        before_bytes: 0,
        after_bytes: 0,
        reclaimed_bytes: 0,
        wal_checkpoint: null,
      };
    }
    return apiJson("/api/suite/database/compact", { method: "POST" });
  },

  async deleteHistoryItem(recordType: string, recordId: string): Promise<{ status: string; record_type: string; record_id: string }> {
    if (IS_STANDALONE) {
      return { status: "ok", record_type: recordType, record_id: recordId };
    }
    return apiJson(
      `/api/suite/history/item/${encodeURIComponent(recordType)}/${encodeURIComponent(recordId)}`,
      { method: "DELETE" }
    );
  },

  async exportHistoryItem(payload: HistoryExportRequest): Promise<HistoryExportResponse> {
    if (IS_STANDALONE) {
      throw new Error("Cross-studio export requires the local CogWorks backend.");
    }
    return apiJson("/api/suite/history/export", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // ── Organic Chemistry ──
  async getOrgoCurriculum(): Promise<OrgoCurriculum> {
    if (IS_STANDALONE) return offlineStore.getOrgoCurriculum();
    return apiJson("/api/factories/orgo/curriculum");
  },
  async analyzeSmiles(smiles: string): Promise<MoleculeAnalysis> {
    if (IS_STANDALONE) return offlineStore.analyzeSmiles(smiles);
    return apiJson("/api/factories/orgo/analyze", { method: "POST", body: JSON.stringify({ smiles }) });
  },
  async simulateSne(params: { substrate: string; reagent: string; solvent: string; temperature: string }): Promise<SneSimulationResult> {
    if (IS_STANDALONE) return offlineStore.simulateSne(params.substrate, params.reagent, params.solvent, params.temperature);
    return apiJson("/api/factories/orgo/simulate-sne", { method: "POST", body: JSON.stringify(params) });
  },
  async checkSpectroscopy(mysteryId: string, candidateId: string) {
    if (IS_STANDALONE) return offlineStore.checkSpectroscopy(mysteryId, candidateId);
    return apiJson<{ correct: boolean; chosen_name: string; correct_id: string; walkthrough: string }>(
      `/api/factories/orgo/spectroscopy/${encodeURIComponent(mysteryId)}/check`,
      { method: "POST", body: JSON.stringify({ candidate_id: candidateId }) }
    );
  },
  async analyzeOrgoPhysOrg(payload: {
    mode?: "hammett" | "pericyclic" | "kie_curtin";
    reaction_id?: string;
    substituent_id?: string;
    pericyclic_id?: string;
    condition?: "thermal" | "photochemical";
    temp_k?: number;
    ts_symmetry?: "symmetric" | "asymmetric";
    dg_conf_kj?: number;
    ddg_ts_kj?: number;
  }): Promise<import("./types").OrgoPhysOrgResult> {
    if (IS_STANDALONE) return offlineStore.analyzeOrgoPhysOrgOffline(payload);
    return apiJson("/api/factories/orgo/analyze/physorg", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Quantum Mechanics ──
  async getQuantumCurriculum(): Promise<QuantumCurriculum> {
    if (IS_STANDALONE) return offlineStore.getQuantumCurriculum();
    return apiJson("/api/factories/quantum/curriculum");
  },
  async solveWavefunction(params: { n: number; width_nm: number; mix_n2?: number | null; phase_rad: number }): Promise<QuantumWaveResult> {
    if (IS_STANDALONE) return offlineStore.solveWavefunction(params.n, params.width_nm, params.mix_n2, params.phase_rad);
    return apiJson("/api/factories/quantum/wavefunction", { method: "POST", body: JSON.stringify(params) });
  },
  async solveTunneling(params: { energy_ev: number; barrier_ev: number; width_nm: number }): Promise<QuantumTunnelResult> {
    if (IS_STANDALONE) return offlineStore.solveTunneling(params.energy_ev, params.barrier_ev, params.width_nm);
    return apiJson("/api/factories/quantum/tunneling", { method: "POST", body: JSON.stringify(params) });
  },
  async runBloch(gates: string[], shots = 100): Promise<QuantumBlochResult> {
    if (IS_STANDALONE) return offlineStore.runBloch(gates, shots);
    return apiJson("/api/factories/quantum/bloch", { method: "POST", body: JSON.stringify({ gates, shots }) });
  },
  async runCircuit(ops: { gate: string; target: number; control?: number }[], shots = 200): Promise<QuantumCircuitResult> {
    if (IS_STANDALONE) return offlineStore.runCircuit(ops, shots);
    return apiJson("/api/factories/quantum/circuit", { method: "POST", body: JSON.stringify({ ops, shots }) });
  },

  // ── Cybersecurity ──
  async getCyberCurriculum(): Promise<CyberCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCyberCurriculum();
    return apiJson("/api/factories/cyber/curriculum");
  },
  async inspectJwt(scenario: string, custom_secret = "cogworks-demo-signing-secret"): Promise<JwtInspectResult> {
    if (IS_STANDALONE) return offlineStore.inspectJwt(scenario);
    return apiJson("/api/factories/cyber/jwt/inspect", { method: "POST", body: JSON.stringify({ scenario, custom_secret }) });
  },
  async analyzeHash(password: string, salt = "cogworks-salt-01"): Promise<HashAnalyzeResult> {
    if (IS_STANDALONE) return offlineStore.analyzeHash(password, salt);
    return apiJson("/api/factories/cyber/hash/analyze", { method: "POST", body: JSON.stringify({ password, salt }) });
  },
  async evaluateTls(cfg: { expired_cert: boolean; self_signed: boolean; legacy_tls10: boolean; missing_hsts: boolean }): Promise<TlsEvaluateResult> {
    if (IS_STANDALONE) return offlineStore.evaluateTls(cfg);
    return apiJson("/api/factories/cyber/tls/evaluate", { method: "POST", body: JSON.stringify(cfg) });
  },
  async checkOwasp(challengeId: string, patchIndex: number) {
    if (IS_STANDALONE) return offlineStore.checkOwasp(challengeId, patchIndex);
    return apiJson<{ correct: boolean; correct_index: number; explanation: string }>(
      `/api/factories/cyber/owasp/${encodeURIComponent(challengeId)}/check`,
      { method: "POST", body: JSON.stringify({ patch_index: patchIndex }) }
    );
  },
  async checkSoc(scenarioId: string, tactic: string, containmentIndex: number) {
    if (IS_STANDALONE) return offlineStore.checkSoc(scenarioId, tactic, containmentIndex);
    return apiJson<{ correct: boolean; tactic_ok: boolean; contain_ok: boolean; correct_tactic: string; correct_containment: number; debrief: string }>(
      `/api/factories/cyber/soc/${encodeURIComponent(scenarioId)}/check`,
      { method: "POST", body: JSON.stringify({ tactic, containment_index: containmentIndex }) }
    );
  },

  // ── ML & Deep Learning Foundations ──
  async getMlCurriculum(): Promise<MlCurriculum> {
    if (IS_STANDALONE) return offlineStore.getMlCurriculum();
    return apiJson("/api/factories/ml/curriculum");
  },
  async simulateMlOptimizer(payload: { surface: string; optimizer: string; lr: number; steps?: number; momentum?: number }): Promise<MlOptimizerResult> {
    if (IS_STANDALONE) return offlineStore.simulateMlOptimizer(payload);
    return apiJson("/api/factories/ml/simulate/optimizer", { method: "POST", body: JSON.stringify(payload) });
  },
  async simulateMlBackprop(payload: { activation: string; depth: number; init_scale: number; residual: boolean }): Promise<MlBackpropResult> {
    if (IS_STANDALONE) return offlineStore.simulateMlBackprop(payload);
    return apiJson("/api/factories/ml/simulate/backprop", { method: "POST", body: JSON.stringify(payload) });
  },
  async simulateMlBiasVariance(payload: { degree: number; reg_lambda: number; noise: number }): Promise<MlBiasVarianceResult> {
    if (IS_STANDALONE) return offlineStore.simulateMlBiasVariance(payload);
    return apiJson("/api/factories/ml/simulate/bias-variance", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateMlThreshold(payload: { threshold: number; prevalence: number; separation: number }): Promise<MlThresholdResult> {
    if (IS_STANDALONE) return offlineStore.evaluateMlThreshold(payload);
    return apiJson("/api/factories/ml/simulate/threshold", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Transformers & LLMs ──
  async getLlmCurriculum(): Promise<LlmCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLlmCurriculum();
    return apiJson("/api/factories/llm/curriculum");
  },
  async simulateLlmAttention(payload: { tokens?: string[]; head_mode: string; causal_mask: boolean; temperature?: number }): Promise<LlmAttentionResult> {
    if (IS_STANDALONE) return offlineStore.simulateLlmAttention(payload);
    return apiJson("/api/factories/llm/simulate/attention", { method: "POST", body: JSON.stringify(payload) });
  },
  async simulateLlmSampling(payload: { preset: string; temperature: number; top_k: number; top_p: number; repeat_penalty: number }): Promise<LlmSamplingResult> {
    if (IS_STANDALONE) return offlineStore.simulateLlmSampling(payload);
    return apiJson("/api/factories/llm/simulate/sampling", { method: "POST", body: JSON.stringify(payload) });
  },
  async estimateLlmVram(payload: { params_b: number; context_len: number; weight_quant: string; kv_quant: string; lora_rank: number; num_layers?: number; kv_heads?: number; head_dim?: number }): Promise<LlmVramResult> {
    if (IS_STANDALONE) return offlineStore.estimateLlmVram(payload);
    return apiJson("/api/factories/llm/simulate/vram", { method: "POST", body: JSON.stringify(payload) });
  },
  async computeLlmEmbeddings(payload: { query_word: string; analogy_a: string; analogy_b: string; analogy_c: string }): Promise<LlmEmbeddingResult> {
    if (IS_STANDALONE) return offlineStore.computeLlmEmbeddings(payload);
    return apiJson("/api/factories/llm/simulate/embeddings", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Agentic AI, RAG & Evals ──
  async getAgentsCurriculum(): Promise<AgentsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getAgentsCurriculum();
    return apiJson("/api/factories/agents/curriculum");
  },
  async simulateAgentsRag(payload: { query: string; chunk_size: number; overlap?: number; mode: string; top_k: number }): Promise<AgentsRagResult> {
    if (IS_STANDALONE) return offlineStore.simulateAgentsRag(payload);
    return apiJson("/api/factories/agents/simulate/rag", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkAgentTrace(scenarioId: string, selectedFixIndex: number) {
    if (IS_STANDALONE) return offlineStore.checkAgentTrace(scenarioId, selectedFixIndex);
    return apiJson<{ scenario_id: string; correct: boolean; correct_index: number; failure_mode: string; debrief: string; defense_pattern: string }>(
      `/api/factories/agents/trace/${encodeURIComponent(scenarioId)}/check`,
      { method: "POST", body: JSON.stringify({ selected_fix_index: selectedFixIndex }) }
    );
  },
  async runAgentsEvalHarness(payload: { variant_id: string; judge_bias_mode: string }): Promise<AgentsEvalResult> {
    if (IS_STANDALONE) return offlineStore.runAgentsEvalHarness(payload);
    return apiJson("/api/factories/agents/simulate/evals", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── General & Physical Chemistry ──
  async getGenChemCurriculum(): Promise<GenChemCurriculum> {
    if (IS_STANDALONE) return offlineStore.getGenChemCurriculum();
    return apiJson("/api/factories/genchem/curriculum");
  },
  async analyzeGenChemVsepr(moleculeId: string): Promise<GenChemVseprResult> {
    if (IS_STANDALONE) return offlineStore.analyzeGenChemVsepr(moleculeId);
    return apiJson("/api/factories/genchem/vsepr", { method: "POST", body: JSON.stringify({ molecule_id: moleculeId }) });
  },
  async simulateGenChemPhase(payload: { substance: string; temp_c: number; pressure_atm: number }): Promise<GenChemPhaseResult> {
    if (IS_STANDALONE) return offlineStore.simulateGenChemPhase(payload);
    return apiJson("/api/factories/genchem/phase", { method: "POST", body: JSON.stringify(payload) });
  },
  async simulateGenChemTitration(payload: { acid_id: string; base_ml: number; indicator_id: string }): Promise<GenChemTitrationResult> {
    if (IS_STANDALONE) return offlineStore.simulateGenChemTitration(payload);
    return apiJson("/api/factories/genchem/titration", { method: "POST", body: JSON.stringify(payload) });
  },
  async simulateGenChemEquilibrium(payload: { reaction_id: string; temp_c: number; pressure_atm: number; add_reactant: boolean }): Promise<GenChemEquilibriumResult> {
    if (IS_STANDALONE) return offlineStore.simulateGenChemEquilibrium(payload);
    return apiJson("/api/factories/genchem/equilibrium", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Biochemistry & Molecular Medicine ──
  async getBiochemCurriculum(): Promise<BiochemCurriculum> {
    if (IS_STANDALONE) return offlineStore.getBiochemCurriculum();
    return apiJson("/api/factories/biochem/curriculum");
  },
  async simulateBiochemKinetics(payload: { vmax: number; km: number; inhibitor_type: string; inhibitor_conc: number; ki: number }): Promise<BiochemKineticsResult> {
    if (IS_STANDALONE) return offlineStore.simulateBiochemKinetics(payload);
    return apiJson("/api/factories/biochem/kinetics", { method: "POST", body: JSON.stringify(payload) });
  },
  async translateBiochemDna(payload: { dna_seq?: string; preset_id?: string }): Promise<BiochemTranslateResult> {
    if (IS_STANDALONE) return offlineStore.translateBiochemDna(payload);
    return apiJson("/api/factories/biochem/translate", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeBiochemMolecule(smiles: string): Promise<BiochemMoleculeResult> {
    if (IS_STANDALONE) return offlineStore.analyzeBiochemMolecule(smiles);
    return apiJson("/api/factories/biochem/molecule", { method: "POST", body: JSON.stringify({ smiles }) });
  },

  // ── Kitchen & Flavor Chemistry ──
  async getCulinaryCurriculum(): Promise<CulinaryCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCulinaryCurriculum();
    return apiJson("/api/factories/culinary/curriculum");
  },
  async simulateCulinaryMaillard(payload: { temp_c: number; moisture_pct: number; ph: number; minutes: number }): Promise<CulinaryMaillardResult> {
    if (IS_STANDALONE) return offlineStore.simulateCulinaryMaillard(payload);
    return apiJson("/api/factories/culinary/maillard", { method: "POST", body: JSON.stringify(payload) });
  },
  async simulateCulinaryEmulsion(payload: { oil_pct: number; emulsifier_level: number; shear_energy: number }): Promise<CulinaryEmulsionResult> {
    if (IS_STANDALONE) return offlineStore.simulateCulinaryEmulsion(payload);
    return apiJson("/api/factories/culinary/emulsion", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeCulinaryFlavor(smiles: string): Promise<CulinaryFlavorResult> {
    if (IS_STANDALONE) return offlineStore.analyzeCulinaryFlavor(smiles);
    return apiJson("/api/factories/culinary/flavor", { method: "POST", body: JSON.stringify({ smiles }) });
  },

  // ── Inkwell Writing Lab ──
  async getInkwellCurriculum(): Promise<InkwellCurriculum> {
    if (IS_STANDALONE) return offlineStore.getInkwellCurriculum();
    return apiJson("/api/factories/inkwell/curriculum");
  },
  async listInkwellRubrics(): Promise<InkwellRubric[]> {
    if (IS_STANDALONE) return offlineStore.listInkwellRubrics();
    return apiJson("/api/factories/inkwell/rubrics");
  },
  async createInkwellRubric(payload: any): Promise<InkwellRubric> {
    if (IS_STANDALONE) return offlineStore.createInkwellRubric(payload);
    return apiJson("/api/factories/inkwell/rubrics", { method: "POST", body: JSON.stringify(payload) });
  },
  async updateInkwellRubric(id: string, payload: any): Promise<InkwellRubric> {
    if (IS_STANDALONE) return offlineStore.updateInkwellRubric(id, payload);
    return apiJson(`/api/factories/inkwell/rubrics/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
  },
  async extractInkwellRubric(file: File): Promise<{
    filename: string;
    name: string;
    rubric_type: string;
    scoring_mode: string;
    total_points: number;
    grade_level: string;
    description: string;
    criteria: { name: string; max_points: number; weight: number; description: string; levels?: { label: string; points: number; description: string }[] }[];
    warnings?: string[];
  }> {
    if (IS_STANDALONE) throw new Error("Rubric file extraction requires the CogWorks backend server.");
    const form = new FormData();
    form.append("file", file);
    const resp = await fetch("/api/factories/inkwell/rubrics/extract", { method: "POST", body: form });
    if (!resp.ok) throw new Error((await resp.json().catch(() => ({})))?.detail || `Upload error ${resp.status}`);
    return resp.json();
  },
  async deleteInkwellRubric(id: string): Promise<void> {
    if (IS_STANDALONE) { offlineStore.deleteInkwellRubric(id); return; }
    await apiJson(`/api/factories/inkwell/rubrics/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
  async listInkwellAssignments(): Promise<InkwellAssignment[]> {
    if (IS_STANDALONE) return offlineStore.listInkwellAssignments();
    return apiJson("/api/factories/inkwell/assignments");
  },
  async createInkwellAssignment(payload: any): Promise<InkwellAssignment> {
    if (IS_STANDALONE) return offlineStore.createInkwellAssignment(payload);
    return apiJson("/api/factories/inkwell/assignments", { method: "POST", body: JSON.stringify(payload) });
  },
  async updateInkwellAssignment(id: number, payload: any): Promise<InkwellAssignment> {
    if (IS_STANDALONE) return offlineStore.updateInkwellAssignment(id, payload);
    return apiJson(`/api/factories/inkwell/assignments/${id}`, { method: "PUT", body: JSON.stringify(payload) });
  },
  async archiveInkwellAssignment(id: number, archived: boolean): Promise<InkwellAssignment> {
    if (IS_STANDALONE) return offlineStore.archiveInkwellAssignment(id, archived);
    return apiJson(`/api/factories/inkwell/assignments/${id}/archive`, { method: "PUT", body: JSON.stringify({ archived }) });
  },
  async deleteInkwellAssignment(id: number): Promise<void> {
    if (IS_STANDALONE) { offlineStore.deleteInkwellAssignment(id); return; }
    await apiJson(`/api/factories/inkwell/assignments/${id}`, { method: "DELETE" });
  },
  async extractEssayFile(file: File): Promise<{
    filename: string;
    text: string;
    word_count: number;
    detected_title?: string;
    detected_student?: string;
    detected_class_period?: string;
    source_type?: string;
  }> {
    if (IS_STANDALONE) {
      const text = await file.text();
      return {
        filename: file.name,
        text,
        word_count: text.split(/\s+/).filter(Boolean).length,
        detected_title: file.name.replace(/\.[^.]+$/, ""),
        detected_student: "",
        detected_class_period: "",
        source_type: "text",
      };
    }
    const uploadFile = await downscaleLargeImageIfNeeded(file);
    const form = new FormData();
    form.append("file", uploadFile);
    const resp = await fetch("/api/factories/inkwell/extract-file", { method: "POST", body: form });
    if (!resp.ok) throw new Error((await resp.json().catch(() => ({})))?.detail || `Upload error ${resp.status}`);
    return resp.json();
  },
  async extractEssayFiles(files: File[]): Promise<{
    filename: string;
    filenames: string[];
    page_count: number;
    text: string;
    word_count: number;
    detected_title?: string;
    detected_student?: string;
    detected_class_period?: string;
    source_type?: string;
    pages?: { index: number; filename: string; word_count: number; source_type: string }[];
  }> {
    if (!files.length) throw new Error("Please select at least one file.");
    if (files.length === 1) {
      const single = await this.extractEssayFile(files[0]);
      return {
        ...single,
        filenames: [single.filename],
        page_count: 1,
        pages: [{ index: 1, filename: single.filename, word_count: single.word_count, source_type: single.source_type || "document" }],
      };
    }
    if (IS_STANDALONE) {
      const hasBinary = files.some((f) => /\.(png|jpe?g|webp|pdf|docx)$/i.test(f.name) || f.type.startsWith("image/"));
      if (hasBinary) {
        throw new Error("Multi-image/PDF transcription requires the live CogWorks server.");
      }
      const texts = await Promise.all(files.map((f) => f.text()));
      const combined = texts.map((t) => t.trim()).filter(Boolean).join("\n\n");
      return {
        filename: `${files[0].name} (+${files.length - 1} more)`,
        filenames: files.map((f) => f.name),
        page_count: files.length,
        text: combined,
        word_count: combined.split(/\s+/).filter(Boolean).length,
        detected_title: files[0].name.replace(/\.[^.]+$/, ""),
        detected_student: "",
        detected_class_period: "",
        source_type: "multi_file",
      };
    }
    const prepared = await Promise.all(files.map((f) => downscaleLargeImageIfNeeded(f)));
    const form = new FormData();
    for (const f of prepared) {
      form.append("files", f);
    }
    const resp = await fetch("/api/factories/inkwell/extract-files", { method: "POST", body: form });
    if (resp.status === 404 || resp.status === 405) {
      const chunks: string[] = [];
      const pages: { index: number; filename: string; word_count: number; source_type: string }[] = [];
      let detected_title = "";
      let detected_student = "";
      let detected_class_period = "";

      for (let i = 0; i < prepared.length; i++) {
        const res = await this.extractEssayFile(prepared[i]);
        const txt = (res.text || "").trim();
        if (txt) chunks.push(txt);
        if (!detected_title && res.detected_title) detected_title = res.detected_title;
        if (!detected_student && res.detected_student) detected_student = res.detected_student;
        if (!detected_class_period && res.detected_class_period) detected_class_period = res.detected_class_period;
        pages.push({
          index: i + 1,
          filename: res.filename || prepared[i].name,
          word_count: res.word_count || 0,
          source_type: res.source_type || "image",
        });
      }

      const combined = chunks.join("\n\n").trim();
      if (!combined) throw new Error("Could not read essay text from uploaded pages.");
      const allImages = prepared.every(
        (f) => f.type.startsWith("image/") || /\.(png|jpe?g|jfif|webp|bmp|gif|tiff?)$/i.test(f.name)
      );
      return {
        filename: `${prepared[0].name} (+${prepared.length - 1} more)`,
        filenames: prepared.map((f) => f.name),
        page_count: prepared.length,
        text: combined,
        word_count: combined.split(/\s+/).filter(Boolean).length,
        detected_title,
        detected_student,
        detected_class_period,
        source_type: allImages ? "multi_image" : "multi_file",
        pages,
      };
    }
    if (!resp.ok) throw new Error((await resp.json().catch(() => ({})))?.detail || `Upload error ${resp.status}`);
    return resp.json();
  },
  async runInkwellAiCheck(payload: { essay_text: string; grade_level?: string; submission_id?: number }): Promise<InkwellAiCheck> {
    if (IS_STANDALONE) return offlineStore.runInkwellAiCheckOffline(payload);
    return apiJson("/api/factories/inkwell/ai-check", { method: "POST", body: JSON.stringify(payload) });
  },
  async gradeEssay(payload: any): Promise<InkwellSubmission> {
    if (IS_STANDALONE) return offlineStore.gradeEssayOffline(payload);
    return apiJson("/api/factories/inkwell/grade", { method: "POST", body: JSON.stringify(payload) });
  },
  async listInkwellSubmissions(): Promise<InkwellSubmission[]> {
    if (IS_STANDALONE) return offlineStore.listInkwellSubmissions();
    return apiJson("/api/factories/inkwell/submissions");
  },
  async getInkwellSubmission(id: number): Promise<InkwellSubmission> {
    if (IS_STANDALONE) return offlineStore.getInkwellSubmission(id);
    return apiJson(`/api/factories/inkwell/submissions/${id}`);
  },
  async overrideInkwellScores(id: number, criteria_scores: any[]): Promise<InkwellSubmission> {
    if (IS_STANDALONE) return offlineStore.overrideInkwellScores(id, criteria_scores);
    return apiJson(`/api/factories/inkwell/submissions/${id}/scores`, { method: "PUT", body: JSON.stringify({ criteria_scores }) });
  },
  async updateInkwellMeta(id: number, payload: { teacher_notes?: string; is_reviewed?: boolean }): Promise<InkwellSubmission> {
    if (IS_STANDALONE) return offlineStore.updateInkwellMeta(id, payload);
    return apiJson(`/api/factories/inkwell/submissions/${id}/meta`, { method: "PUT", body: JSON.stringify(payload) });
  },
  async runInkwellDualJudge(id: number): Promise<InkwellSubmission> {
    if (IS_STANDALONE) return offlineStore.getInkwellSubmission(id);
    return apiJson(`/api/factories/inkwell/submissions/${id}/dual-judge`, { method: "POST" });
  },
  async deleteInkwellSubmission(id: number): Promise<void> {
    if (IS_STANDALONE) { offlineStore.deleteInkwellSubmission(id); return; }
    await apiJson(`/api/factories/inkwell/submissions/${id}`, { method: "DELETE" });
  },
  async getInkwellInsights(params?: { scope?: string; assignment_id?: number; class_period?: string; student_name?: string }): Promise<InkwellInsightsResponse> {
    if (IS_STANDALONE) return offlineStore.getInkwellInsights(params);
    const qs = new URLSearchParams();
    if (params?.scope) qs.set("scope", params.scope);
    if (params?.assignment_id != null) qs.set("assignment_id", String(params.assignment_id));
    if (params?.class_period) qs.set("class_period", params.class_period);
    if (params?.student_name) qs.set("student_name", params.student_name);
    const q = qs.toString();
    return apiJson(`/api/factories/inkwell/insights${q ? `?${q}` : ""}`);
  },
  async generateInkwellLessonPlan(payload: {
    scope?: string;
    assignment_id?: number;
    class_period?: string;
    student_name?: string;
    focus_criterion?: string;
    grade_level?: string;
  }): Promise<InkwellLessonPlanResponse> {
    if (IS_STANDALONE) {
      const target = payload.focus_criterion || "Argument & Evidence";
      return {
        scope_label: payload.class_period || payload.student_name || "Classwide",
        focus_criterion: target,
        focus_on: [
          {
            topic: target,
            summary: `Model one claim-evidence-warrant paragraph targeting ${target} before independent draft revision.`,
            bullets: [
              "Walk through 1 anonymous sample together to spot missing warrants.",
              "Have students revise 1 paragraph from their own draft using the model.",
            ],
          },
        ],
        spend_less_time_on: [
          {
            topic: "Mechanical Drills",
            summary: "De-emphasize isolated grammar worksheets outside active revision context.",
            bullets: ["Keep conventions focused on quick proofreading passes at the end."],
          },
        ],
        plan_markdown: `Mini-lesson targeting ${target}`,
        model_used: "offline-template",
        generated_at: new Date().toISOString(),
      };
    }
    return apiJson("/api/factories/inkwell/lesson-plan", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── CISSP Mastery Studio ──
  async getCisspCurriculum(): Promise<CisspCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCisspCurriculum();
    return apiJson("/api/factories/cissp/curriculum");
  },
  async getCisspReadiness(): Promise<CisspReadinessResponse> {
    if (IS_STANDALONE) return offlineStore.getCisspReadiness();
    return apiJson("/api/factories/cissp/readiness");
  },
  async startCisspCat(payload: { mode: string; domain_filter?: string; strict_no_backtrack?: boolean }): Promise<CisspCatAttempt> {
    if (IS_STANDALONE) return offlineStore.startCisspCat(payload);
    return apiJson("/api/factories/cissp/cat/start", { method: "POST", body: JSON.stringify(payload) });
  },
  async answerCisspCat(attemptId: number, payload: { question_id: string; selected_index: number }): Promise<CisspCatAnswerResponse> {
    if (IS_STANDALONE) return offlineStore.answerCisspCat(attemptId, payload);
    return apiJson(`/api/factories/cissp/cat/${attemptId}/answer`, { method: "POST", body: JSON.stringify(payload) });
  },
  async finishCisspCat(attemptId: number): Promise<CisspCatAttempt> {
    if (IS_STANDALONE) return offlineStore.finishCisspCat(attemptId);
    return apiJson(`/api/factories/cissp/cat/${attemptId}/finish`, { method: "POST" });
  },
  async deleteCisspCat(attemptId: number): Promise<void> {
    if (IS_STANDALONE) { offlineStore.deleteCisspCat(attemptId); return; }
    await apiJson(`/api/factories/cissp/cat/${attemptId}`, { method: "DELETE" });
  },
  async checkCisspDilemma(dilemmaId: string, selectedIndex: number): Promise<CisspDilemmaCheckResult> {
    if (IS_STANDALONE) return offlineStore.checkCisspDilemma(dilemmaId, selectedIndex);
    return apiJson(`/api/factories/cissp/dilemma/${encodeURIComponent(dilemmaId)}/check`, {
      method: "POST",
      body: JSON.stringify({ selected_index: selectedIndex }),
    });
  },
  async simulateCisspRiskBcp(payload: {
    asset_value: number;
    exposure_factor_pct: number;
    aro_before: number;
    aro_after: number;
    safeguard_annual_cost: number;
    mtd_hours: number;
    rto_hours: number;
    wrt_hours: number;
    rpo_hours: number;
  }): Promise<CisspRiskBcpResult> {
    if (IS_STANDALONE) return offlineStore.simulateCisspRiskBcp(payload);
    return apiJson("/api/factories/cissp/simulate/risk-bcp", { method: "POST", body: JSON.stringify(payload) });
  },
  async simulateCisspSecurityModel(payload: {
    model: string;
    action: string;
    subject_level: string;
    object_level: string;
    well_formed_tx?: boolean;
    separation_of_duties?: boolean;
    accessed_same_conflict_class?: boolean;
    same_company?: boolean;
  }): Promise<CisspSecurityModelResult> {
    if (IS_STANDALONE) return offlineStore.simulateCisspSecurityModel(payload);
    return apiJson("/api/factories/cissp/simulate/security-model", { method: "POST", body: JSON.stringify(payload) });
  },
  async generateCisspAiScenario(payload: { domain_id: string; difficulty?: string }): Promise<CisspAiScenarioResult> {
    if (IS_STANDALONE) return offlineStore.generateCisspAiScenario(payload);
    return apiJson("/api/factories/cissp/ai/scenario", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Game Design, Feel & UE5 Gameplay ──
  async getGameDesignCurriculum(): Promise<GameDesignCurriculum> {
    if (IS_STANDALONE) return offlineStore.getGameDesignCurriculum();
    return apiJson("/api/factories/gamedesign/curriculum");
  },
  async simulateGameDesignFeel(payload: {
    gravity: number;
    jump_velocity: number;
    fall_multiplier: number;
    coyote_ms: number;
    buffer_ms: number;
    apex_hang: number;
    hitstop_ms: number;
    shake_trauma: number;
    squash_stretch: number;
  }): Promise<GameDesignFeelResult> {
    if (IS_STANDALONE) return offlineStore.simulateGameDesignFeel(payload);
    return apiJson("/api/factories/gamedesign/simulate/feel", { method: "POST", body: JSON.stringify(payload) });
  },
  async simulateGameDesignEconomy(payload: {
    base_damage: number;
    attacks_per_sec: number;
    buff_pct: number;
    buff_count: number;
    stacking_mode: string;
    crit_chance_pct: number;
    crit_multiplier: number;
    target_hp: number;
    target_armor: number;
    drop_rate_pct: number;
    hard_pity_pulls: number;
    xp_curve: string;
  }): Promise<GameDesignEconomyResult> {
    if (IS_STANDALONE) return offlineStore.simulateGameDesignEconomy(payload);
    return apiJson("/api/factories/gamedesign/simulate/economy", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Game Engineering & UE5 Systems ──
  async getGameEngCurriculum(): Promise<GameEngCurriculum> {
    if (IS_STANDALONE) return offlineStore.getGameEngCurriculum();
    return apiJson("/api/factories/gameeng/curriculum");
  },
  async simulateGameEngPathfinding(payload: {
    algorithm: string;
    heuristic?: string;
    width?: number;
    height?: number;
    start?: number[];
    goal?: number[];
    walls?: number[][];
    mud?: number[][];
  }): Promise<GameEngPathResult> {
    if (IS_STANDALONE) return offlineStore.simulateGameEngPathfinding(payload);
    return apiJson("/api/factories/gameeng/simulate/pathfinding", { method: "POST", body: JSON.stringify(payload) });
  },
  async generateGameEngProcgen(payload: {
    algorithm: string;
    seed: number;
    wall_pct?: number;
    smooth_steps?: number;
    noise_scale?: number;
  }): Promise<GameEngProcgenResult> {
    if (IS_STANDALONE) return offlineStore.generateGameEngProcgen(payload);
    return apiJson("/api/factories/gameeng/simulate/procgen", { method: "POST", body: JSON.stringify(payload) });
  },
  async simulateGameEngNetcode(payload: {
    mode: string;
    ping_ms: number;
    jitter_ms: number;
    packet_loss_pct: number;
  }): Promise<GameEngNetcodeResult> {
    if (IS_STANDALONE) return offlineStore.simulateGameEngNetcode(payload);
    return apiJson("/api/factories/gameeng/simulate/netcode", { method: "POST", body: JSON.stringify(payload) });
  },

  async getLinalgCurriculum(): Promise<import("./types").LinalgCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLinalgCurriculum();
    return apiJson("/api/factories/linalg/curriculum");
  },
  async getProbStatsCurriculum(): Promise<import("./types").ProbStatsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getProbStatsCurriculum();
    return apiJson("/api/factories/probstats/curriculum");
  },
  async getNetworkingCurriculum(): Promise<import("./types").NetworkingCurriculum> {
    if (IS_STANDALONE) return offlineStore.getNetworkingCurriculum();
    return apiJson("/api/factories/networking/curriculum");
  },
  async getPhysicsCurriculum(): Promise<import("./types").PhysicsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getPhysicsCurriculum();
    return apiJson("/api/factories/physics/curriculum");
  },
  async analyzePhysicsMechanics(payload: {
    mode?: string;
    m1_kg?: number;
    v1_ms?: number;
    m2_kg?: number;
    v2_ms?: number;
    restitution?: number;
    incline_deg?: number;
    mu_static?: number;
    mu_kinetic?: number;
    track_height_m?: number;
  }): Promise<import("./types").PhysicsMechanicsResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhysicsMechanicsOffline(payload);
    return apiJson("/api/factories/physics/analyze/mechanics", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzePhysicsEm(payload: {
    voltage_v?: number;
    r1_ohm?: number;
    r2_ohm?: number;
    circuit_mode?: string;
    b_tesla?: number;
    coil_speed_rpm?: number;
  }): Promise<import("./types").PhysicsEmBasicsResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhysicsEmOffline(payload);
    return apiJson("/api/factories/physics/analyze/em", { method: "POST", body: JSON.stringify(payload) });
  },
  async getAlgebraCurriculum(): Promise<import("./types").AlgebraCurriculum> {
    if (IS_STANDALONE) return offlineStore.getAlgebraCurriculum();
    return apiJson("/api/factories/algebra/curriculum");
  },
  async getCalculusCurriculum(): Promise<import("./types").CalculusCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCalculusCurriculum();
    return apiJson("/api/factories/calculus/curriculum");
  },
  async getSystemsCurriculum(): Promise<import("./types").SystemsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getSystemsCurriculum();
    return apiJson("/api/factories/systems/curriculum");
  },
  async getCellBioCurriculum(): Promise<import("./types").CellBioCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCellBioCurriculum();
    return apiJson("/api/factories/cellbio/curriculum");
  },
  async getAlgorithmsCurriculum(): Promise<import("./types").AlgorithmsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getAlgorithmsCurriculum();
    return apiJson("/api/factories/algorithms/curriculum");
  },
  async getEconomicsCurriculum(): Promise<import("./types").EconomicsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getEconomicsCurriculum();
    return apiJson("/api/factories/economics/curriculum");
  },
  async getRhetoricCurriculum(): Promise<import("./types").RhetoricCurriculum> {
    if (IS_STANDALONE) return offlineStore.getRhetoricCurriculum();
    return apiJson("/api/factories/rhetoric/curriculum");
  },
  async getCogPsychCurriculum(): Promise<import("./types").CogPsychCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCogPsychCurriculum();
    return apiJson("/api/factories/cogpsych/curriculum");
  },
  async getLogicCurriculum(): Promise<import("./types").LogicCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLogicCurriculum();
    return apiJson("/api/factories/logic/curriculum");
  },
  async getMusicCurriculum(): Promise<import("./types").MusicCurriculum> {
    if (IS_STANDALONE) return offlineStore.getMusicCurriculum();
    return apiJson("/api/factories/music/curriculum");
  },
  async getAstroCurriculum(): Promise<import("./types").AstroCurriculum> {
    if (IS_STANDALONE) return offlineStore.getAstroCurriculum();
    return apiJson("/api/factories/astro/curriculum");
  },
  async getGeopoliticsCurriculum(): Promise<import("./types").GeopoliticsCurriculum> {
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
  async getEmCurriculum(): Promise<import("./types").EmCurriculum> {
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
  }): Promise<import("./types").EmFieldResult> {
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
  }): Promise<import("./types").EmCircuitResult> {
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
  }): Promise<import("./types").EmOpticsResult> {
    if (IS_STANDALONE) return offlineStore.analyzeEmOpticsOffline(payload);
    return apiJson("/api/factories/em/analyze/optics", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Relativity, Spacetime & Particle Physics Studio ──
  async getRelativityCurriculum(): Promise<import("./types").RelativityCurriculum> {
    if (IS_STANDALONE) return offlineStore.getRelativityCurriculum();
    return apiJson("/api/factories/relativity/curriculum");
  },
  async analyzeRelativitySpacetime(payload: {
    beta?: number;
    proper_length_m?: number;
    outbound_years?: number;
  }): Promise<import("./types").RelativitySpacetimeResult> {
    if (IS_STANDALONE) return offlineStore.analyzeRelativitySpacetimeOffline();
    return apiJson("/api/factories/relativity/analyze/spacetime", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeRelativityGravity(payload: {
    mass_solar?: number;
    orbital_altitude_km?: number;
    impact_b_rs?: number;
  }): Promise<import("./types").RelativityGravityResult> {
    if (IS_STANDALONE) return offlineStore.analyzeRelativityGravityOffline();
    return apiJson("/api/factories/relativity/analyze/gravity", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeRelativityParticles(payload: {
    reaction_id?: string;
    half_life_s?: number;
    initial_nuclei?: number;
    elapsed_s?: number;
  }): Promise<import("./types").RelativityParticlesResult> {
    if (IS_STANDALONE) return offlineStore.analyzeRelativityParticlesOffline();
    return apiJson("/api/factories/relativity/analyze/particles", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Human Physiology & Organ Systems Studio ──
  async getPhysiologyCurriculum(): Promise<import("./types").PhysiologyCurriculum> {
    if (IS_STANDALONE) return offlineStore.getPhysiologyCurriculum();
    return apiJson("/api/factories/physiology/curriculum");
  },
  async analyzePhysiologyCardio(payload: {
    heart_rate_bpm?: number;
    preload_edv_ml?: number;
    afterload_mmhg?: number;
    contractility?: number;
    arteriole_radius_factor?: number;
  }): Promise<import("./types").PhysiologyCardioResult> {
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
  }): Promise<import("./types").PhysiologyRespRenalResult> {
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
  }): Promise<import("./types").PhysiologyEndoImmuneResult> {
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
  async getNeuroCurriculum(): Promise<import("./types").NeuroCurriculum> {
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
  }): Promise<import("./types").NeuroNeuronResult> {
    if (IS_STANDALONE) return offlineStore.analyzeNeuroNeuronOffline();
    return apiJson("/api/factories/neuro/labs/neuron", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeNeuroSynapse(payload: {
    epsp_count?: number;
    ipsp_count?: number;
    isi_ms?: number;
    paired_post_depol?: boolean;
    drug?: string;
  }): Promise<import("./types").NeuroSynapseResult> {
    if (IS_STANDALONE) return offlineStore.analyzeNeuroSynapseOffline();
    return apiJson("/api/factories/neuro/labs/synapse", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeNeuroCircuits(payload: {
    circuit_id?: string;
    lesion_node?: string;
    sleep_stage?: string;
    stimulus_center?: number;
    stimulus_surround?: number;
  }): Promise<import("./types").NeuroCircuitsResult> {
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
  async getDiffEqCurriculum(): Promise<import("./types").DiffEqCurriculum> {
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
  }): Promise<import("./types").DiffEqPhaseResult> {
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
  }): Promise<import("./types").DiffEqCoupledResult> {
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
  }): Promise<import("./types").DiffEqChaosResult> {
    if (IS_STANDALONE) return offlineStore.analyzeDiffEqChaosOffline(payload);
    return apiJson("/api/factories/diffeq/labs/chaos", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Information Theory & Discrete Math Studio ──
  async getInfoTheoryCurriculum(): Promise<import("./types").InfoTheoryCurriculum> {
    if (IS_STANDALONE) return offlineStore.getInfoTheoryCurriculum();
    return apiJson("/api/factories/infotheory/curriculum");
  },
  async analyzeInfoEntropy(payload: { text?: string; custom_probs?: number[] }): Promise<import("./types").InfoEntropyResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInfoEntropyOffline();
    return apiJson("/api/factories/infotheory/labs/entropy", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeInfoKl(payload: { p_weights?: number[]; q_weights?: number[]; labels?: string[] }): Promise<import("./types").InfoKlResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInfoKlOffline();
    return apiJson("/api/factories/infotheory/labs/kl", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeInfoChannel(payload: {
    bandwidth_mhz?: number;
    snr_db?: number;
    bsc_flip_p?: number;
    data_bits?: string;
    flip_bit_pos?: number;
  }): Promise<import("./types").InfoChannelResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInfoChannelOffline();
    return apiJson("/api/factories/infotheory/labs/channel", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Digital Logic, Silicon & Computer Architecture Studio ──
  async getComporgCurriculum(): Promise<import("./types").ComporgCurriculum> {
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
  }): Promise<import("./types").ComporgGateResult> {
    if (IS_STANDALONE) return offlineStore.runComporgGatesOffline();
    return apiJson("/api/factories/comporg/labs/gates", { method: "POST", body: JSON.stringify(payload) });
  },
  async runComporgAluLab(payload: {
    a?: number;
    b?: number;
    op?: string;
    signed_mode?: boolean;
  }): Promise<import("./types").ComporgAluResult> {
    if (IS_STANDALONE) return offlineStore.runComporgAluOffline();
    return apiJson("/api/factories/comporg/labs/alu", { method: "POST", body: JSON.stringify(payload) });
  },
  async runComporgPipelineLab(payload: {
    program_id?: string;
    forwarding?: boolean;
    branch_predictor?: string;
  }): Promise<import("./types").ComporgPipelineResult> {
    if (IS_STANDALONE) return offlineStore.runComporgPipelineOffline();
    return apiJson("/api/factories/comporg/labs/pipeline", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Evolution, Ecology & Earth Systems Studio ──
  async getEarthlifeCurriculum(): Promise<import("./types").EarthlifeCurriculum> {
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
  }): Promise<import("./types").EarthlifePopgenResult> {
    if (IS_STANDALONE) return offlineStore.runEarthlifePopgenOffline();
    return apiJson("/api/factories/earthlife/labs/popgen", { method: "POST", body: JSON.stringify(payload) });
  },
  async runEarthlifeEcologyLab(payload: {
    mode?: string;
    resource_v?: number;
    injury_cost_c?: number;
    init_hawk?: number;
    apex_removed?: boolean;
  }): Promise<import("./types").EarthlifeEcologyResult> {
    if (IS_STANDALONE) return offlineStore.runEarthlifeEcologyOffline();
    return apiJson("/api/factories/earthlife/labs/ecology", { method: "POST", body: JSON.stringify(payload) });
  },
  async runEarthlifeClimateLab(payload: {
    albedo?: number;
    solar_wm2?: number;
    co2_ppm?: number;
    sensitivity_c_per_doubling?: number;
    preset?: string | null;
  }): Promise<import("./types").EarthlifeClimateResult> {
    if (IS_STANDALONE) return offlineStore.runEarthlifeClimateOffline();
    return apiJson("/api/factories/earthlife/labs/climate", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── World History, Law & Institutions Studio ──
  async getLawhistCurriculum(): Promise<import("./types").LawhistCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLawhistCurriculum();
    return apiJson("/api/factories/lawhist/curriculum");
  },
  async runLawhistVotingLab(payload: {
    preset?: string;
    ballots?: { ranking: string[]; weight: number }[];
  }): Promise<import("./types").LawhistVotingResult> {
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
  }): Promise<import("./types").LawhistChecksResult> {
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
  }): Promise<import("./types").LawhistInstitutionsResult> {
    if (IS_STANDALONE) return offlineStore.runLawhistInstitutionsOffline();
    return apiJson("/api/factories/lawhist/labs/institutions", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Linguistics, Language & Visual Architecture Studio ──
  async getLingartCurriculum(): Promise<import("./types").LingartCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLingartCurriculum();
    return apiJson("/api/factories/lingart/curriculum");
  },
  async runLingartPhoneticsLab(payload: {
    f1_hz?: number;
    f2_hz?: number;
    rounded?: boolean;
    cognate_id?: string;
  }): Promise<import("./types").LingartPhoneticsResult> {
    if (IS_STANDALONE) return offlineStore.runLingartPhoneticsOffline();
    return apiJson("/api/factories/lingart/labs/phonetics", { method: "POST", body: JSON.stringify(payload) });
  },
  async runLingartSyntaxLab(payload: {
    sentence_id?: string;
    interpretation?: string;
  }): Promise<import("./types").LingartSyntaxResult> {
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
  }): Promise<import("./types").LingartVisualResult> {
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
  async getActivityPulse(): Promise<{ active_factory_ids: string[]; by_factory: Record<string, { notes: number; discussions: number; reviews: number; drills: number; total: number }> }> {
    if (IS_STANDALONE) return { active_factory_ids: [], by_factory: {} };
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
    if (IS_STANDALONE) return { scheduler: "sm2", desired_retention: 0.9 };
    return apiJson("/api/settings/srs");
  },
  async updateSrsSettings(payload: Partial<SrsSettings>): Promise<SrsSettings> {
    if (IS_STANDALONE) {
      return {
        scheduler: payload.scheduler || "sm2",
        desired_retention: payload.desired_retention ?? 0.9,
      };
    }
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
      return { query: q, mode_used: "offline", total: 0, results: [] };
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
    if (IS_STANDALONE) return { total: 0, drill_mistakes: [], lapsed_cards: [] };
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
    if (IS_STANDALONE) return offlineStore.getAiSettings();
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
      const r = offlineStore.getTutorReplyOffline(payload.context_key, payload.topic, payload.context_text, payload.message, Boolean(payload.reveal_answer));
      return { ...r, citations: [] as TutorCitation[] };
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
      const r = offlineStore.getTutorReplyOffline(
        payload.context_key,
        payload.topic,
        payload.context_text,
        payload.message,
        Boolean(payload.reveal_answer)
      );
      const done = { reply: r.reply, model_used: r.model_used, citations: [] as TutorCitation[] };
      callbacks.onMeta?.({ model_used: done.model_used, citations: [] });
      callbacks.onDelta?.(done.reply);
      callbacks.onDone?.(done);
      return done;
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
  async critiqueSketch(payload: {
    factory_id: string;
    context_key?: string;
    topic: string;
    prompt: string;
    image_data_url: string;
    reveal_answer?: boolean;
  }): Promise<{ reply: string; model_used: string }> {
    if (IS_STANDALONE) {
      return {
        reply: `**Athena · Visual Self-Check (${payload.topic} — Offline Mode)**\n\nCheck labels/units, arrow direction from cause to effect, and one extreme boundary case on your sketch.`,
        model_used: "offline-heuristic",
      };
    }
    return apiJson<{ reply: string; model_used: string }>("/api/ai/tutor/sketch", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async generateAudioBriefing(payload: {
    factory_id: string;
    title: string;
    source_text: string;
    focus?: string;
  }): Promise<AudioBriefingResponse> {
    if (IS_STANDALONE) {
      const lead = (payload.source_text || "").replace(/\s+/g, " ").trim().slice(0, 180);
      return {
        factory_id: payload.factory_id,
        title: payload.title,
        model_used: "offline-heuristic",
        turns: [
          { speaker: "Host", text: `Today we are unpacking ${payload.title}. What is the core intuition?` },
          { speaker: "Athena", text: lead || `${payload.title} connects simple local rules to big-picture patterns.` },
          { speaker: "Host", text: "What common trap should I watch for?" },
          { speaker: "Athena", text: "Test an extreme boundary case first — most misunderstandings show up at the edges." },
          { speaker: "Host", text: "What should I try next?" },
          { speaker: "Athena", text: "Open the matching Play Lab or do a 2-card recall check right inside the unit." },
        ],
      };
    }
    return apiJson<AudioBriefingResponse>("/api/ai/audio-briefing", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async listSavedTutorDiscussions(factoryId?: string, q?: string): Promise<SavedTutorDiscussion[]> {
    if (IS_STANDALONE) return offlineStore.listSavedTutorDiscussionsOffline(factoryId, q);
    const params = new URLSearchParams();
    if (factoryId) params.set("factory_id", factoryId);
    if (q && q.trim()) params.set("q", q.trim());
    const qs = params.toString();
    const res = await apiJson<{ discussions: SavedTutorDiscussion[] }>(`/api/ai/tutor/saved${qs ? `?${qs}` : ""}`);
    return res.discussions || [];
  },
  async saveTutorDiscussion(payload: {
    factory_id: string;
    context_key: string;
    title?: string;
    topic?: string;
    messages?: TutorChatMessage[];
    discussion_id?: number | null;
  }): Promise<SavedTutorDiscussion> {
    if (IS_STANDALONE) return offlineStore.saveTutorDiscussionOffline(payload);
    return apiJson("/api/ai/tutor/saved", { method: "POST", body: JSON.stringify(payload) });
  },
  async renameSavedTutorDiscussion(discussionId: number, title: string): Promise<SavedTutorDiscussion> {
    if (IS_STANDALONE) return offlineStore.renameSavedTutorDiscussionOffline(discussionId, title);
    return apiJson(`/api/ai/tutor/saved/${discussionId}`, { method: "PATCH", body: JSON.stringify({ title }) });
  },
  async restoreSavedTutorDiscussion(
    discussionId: number,
    payload?: { factory_id?: string; context_key?: string }
  ): Promise<{ status: string; discussion: SavedTutorDiscussion; messages: TutorChatMessage[] }> {
    if (IS_STANDALONE) return offlineStore.restoreSavedTutorDiscussionOffline(discussionId, payload?.factory_id, payload?.context_key);
    return apiJson(`/api/ai/tutor/saved/${discussionId}/restore`, { method: "POST", body: JSON.stringify(payload || {}) });
  },
  async deleteSavedTutorDiscussion(discussionId: number): Promise<void> {
    if (IS_STANDALONE) {
      offlineStore.deleteSavedTutorDiscussionOffline(discussionId);
      return;
    }
    await apiJson(`/api/ai/tutor/saved/${discussionId}`, { method: "DELETE" });
  },
  async gradeAnswer(payload: { factory_id: string; topic: string; prompt: string; rubric_criteria: string[]; model_answer: string; user_answer: string }): Promise<RubricGradeResult> {
    if (IS_STANDALONE) return offlineStore.gradeRubricOffline(payload.rubric_criteria, payload.model_answer, payload.user_answer);
    return apiJson("/api/ai/grade-answer", { method: "POST", body: JSON.stringify(payload) });
  },
  async generateDrill(payload: { factory_id: string; unit_title: string; topic: string; difficulty?: string }): Promise<CustomDrillQuestion> {
    if (IS_STANDALONE) return offlineStore.generateDrillOffline(payload.unit_title, payload.topic);
    return apiJson("/api/ai/generate-drill", { method: "POST", body: JSON.stringify(payload) });
  },
  async explainConcept(payload: { factory_id: string; term: string; context_text?: string }): Promise<{ term: string; explanation: string; model_used: string }> {
    if (IS_STANDALONE) return offlineStore.explainConceptOffline(payload.factory_id, payload.term, payload.context_text);
    return apiJson("/api/ai/explain", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeFormula(payload: {
    formula: string;
    values?: Record<string, number>;
    solve_for?: string;
  }): Promise<MathAnalyzeResponse> {
    if (IS_STANDALONE) return offlineStore.analyzeFormulaOffline(payload.formula);
    return apiJson("/api/math/analyze", { method: "POST", body: JSON.stringify(payload) });
  },
  async narrateFormula(payload: {
    formula: string;
    factory_id?: string;
    values?: Record<string, number>;
    solve_for?: string;
    prefer_local?: boolean;
  }): Promise<MathNarrateResponse> {
    if (IS_STANDALONE) return offlineStore.narrateFormulaOffline(payload.formula);
    return apiJson("/api/math/narrate", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Target Deep Dive Zone (Wield) ──
  async listDeepDiveDossiers(): Promise<DeepDiveDossier[]> {
    if (IS_STANDALONE) return offlineStore.listDeepDiveDossiersOffline();
    const res = await apiJson<{ dossiers: DeepDiveDossier[] }>("/api/factories/deepdive/dossiers");
    return res.dossiers || [];
  },
  async generateDeepDiveDossier(payload: { topic: string; focus?: string; source_text?: string }): Promise<DeepDiveDossier> {
    if (IS_STANDALONE) return offlineStore.generateDeepDiveDossierOffline(payload.topic, payload.focus, payload.source_text);
    return apiJson("/api/factories/deepdive/dossiers/generate", { method: "POST", body: JSON.stringify(payload) });
  },
  async distillIntoDeepDiveDossier(
    dossierId: number,
    payload: { source_text: string; source_label?: string; custom_heading?: string }
  ): Promise<DeepDiveDossier> {
    if (IS_STANDALONE) return offlineStore.distillIntoDeepDiveOffline(dossierId, payload.source_text, payload.source_label, payload.custom_heading);
    return apiJson(`/api/factories/deepdive/dossiers/${dossierId}/distill`, { method: "POST", body: JSON.stringify(payload) });
  },
  async extractDeepDiveFiles(dossierId: number, files: File[]): Promise<{ filename: string; text: string; word_count: number }> {
    if (IS_STANDALONE) throw new Error("Binary file OCR extraction requires the local CogWorks server.");
    const prepared = await Promise.all(files.map((f) => downscaleLargeImageIfNeeded(f)));
    const form = new FormData();
    for (const f of prepared) form.append("files", f);
    const resp = await fetch(`/api/factories/deepdive/dossiers/${dossierId}/extract-upload`, { method: "POST", body: form });
    if (!resp.ok) throw new Error((await resp.json().catch(() => ({})))?.detail || `Upload error ${resp.status}`);
    return resp.json();
  },
  async deleteDeepDiveNote(dossierId: number, noteId: string): Promise<DeepDiveDossier> {
    if (IS_STANDALONE) return offlineStore.deleteDeepDiveNoteOffline(dossierId, noteId);
    return apiJson(`/api/factories/deepdive/dossiers/${dossierId}/notes/${encodeURIComponent(noteId)}`, { method: "DELETE" });
  },
  async deleteDeepDiveDossier(dossierId: number): Promise<void> {
    if (IS_STANDALONE) {
      offlineStore.deleteDeepDiveDossierOffline(dossierId);
      return;
    }
    await apiJson(`/api/factories/deepdive/dossiers/${dossierId}`, { method: "DELETE" });
  },
  async refreshDeepDiveLoreLinks(dossierId: number): Promise<DeepDiveDossier> {
    if (IS_STANDALONE) return offlineStore.refreshDeepDiveLoreLinksOffline(dossierId);
    return apiJson(`/api/factories/deepdive/dossiers/${dossierId}/refresh-links`, { method: "POST" });
  },
  async addDeepDiveFormula(
    dossierId: number,
    payload: { label: string; latex: string; note?: string }
  ): Promise<DeepDiveDossier> {
    if (IS_STANDALONE) return offlineStore.addDeepDiveFormulaOffline(dossierId, payload);
    return apiJson(`/api/factories/deepdive/dossiers/${dossierId}/formulas`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async extractDeepDiveUrl(
    dossierId: number,
    url: string
  ): Promise<{
    url: string;
    title: string;
    text: string;
    word_count: number;
    domain: string;
  }> {
    if (IS_STANDALONE) throw new Error("Fetching live web URLs requires the local CogWorks server.");
    return apiJson(`/api/factories/deepdive/dossiers/${dossierId}/extract-url`, {
      method: "POST",
      body: JSON.stringify({ url }),
    });
  },
  async mintDeepDiveSrs(
    dossierId: number,
    payload: { factory_id?: string } = {}
  ): Promise<{
    ok: boolean;
    minted_ids: string[];
    minted_now: number;
    factory_id: string;
    dossier_title: string;
  }> {
    if (IS_STANDALONE) return offlineStore.mintDeepDiveSrsOffline(dossierId, payload);
    return apiJson(`/api/factories/deepdive/dossiers/${dossierId}/mint-srs`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async analyzeRiemannZeta(payload: { t_min?: number; t_max?: number; sigma?: number; samples?: number }): Promise<RiemannZetaResponse> {
    if (IS_STANDALONE) return offlineStore.analyzeRiemannZetaOffline(payload.sigma ?? 0.5);
    return apiJson("/api/factories/deepdive/riemann/zeta", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeRiemannPrimes(payload: { x_max?: number; num_zeros?: number }): Promise<RiemannPrimeResponse> {
    if (IS_STANDALONE) return offlineStore.analyzeRiemannPrimesOffline(payload.x_max ?? 100, payload.num_zeros ?? 10);
    return apiJson("/api/factories/deepdive/riemann/primes", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Source Distiller Studio (Wield) ──
  async extractDistillerFiles(files: File[]): Promise<{ filename: string; text: string; word_count: number; detected_title?: string }> {
    if (IS_STANDALONE) throw new Error("Binary file OCR extraction requires the local CogWorks server.");
    const prepared = await Promise.all(files.map((f) => downscaleLargeImageIfNeeded(f)));
    const form = new FormData();
    for (const f of prepared) form.append("files", f);
    const resp = await fetch("/api/factories/distiller/extract-upload", { method: "POST", body: form });
    if (!resp.ok) throw new Error((await resp.json().catch(() => ({})))?.detail || `Upload error ${resp.status}`);
    return resp.json();
  },
  async extractDistillerUrl(url: string): Promise<{
    url: string;
    title: string;
    source_label: string;
    text: string;
    word_count: number;
    char_count: number;
    truncated: boolean;
  }> {
    if (IS_STANDALONE) throw new Error("Fetching remote URLs requires the local CogWorks server.");
    return apiJson("/api/factories/distiller/extract-url", {
      method: "POST",
      body: JSON.stringify({ url }),
    });
  },
  async distillSource(payload: {
    title?: string;
    source_text: string;
    target_factory_id?: string;
    source_label?: string;
    source_type?: string;
    lens?: string;
  }): Promise<DistillerBrief> {
    if (IS_STANDALONE) return offlineStore.distillSourceOffline(payload);
    return apiJson("/api/factories/distiller/distill", { method: "POST", body: JSON.stringify(payload) });
  },
  async updateDistillerBrief(
    briefId: number,
    payload: Partial<Pick<DistillerBrief, "title" | "target_factory_id" | "summary" | "claims" | "flashcards">>
  ): Promise<DistillerBrief> {
    if (IS_STANDALONE) return offlineStore.updateDistillerBriefOffline(briefId, payload);
    return apiJson(`/api/factories/distiller/briefs/${briefId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async listDistillerBriefs(): Promise<DistillerBrief[]> {
    if (IS_STANDALONE) return offlineStore.listDistillerBriefsOffline();
    const res = await apiJson<{ briefs: DistillerBrief[] }>("/api/factories/distiller/briefs");
    return res.briefs || [];
  },
  async deleteDistillerBrief(briefId: number): Promise<void> {
    if (IS_STANDALONE) {
      offlineStore.deleteDistillerBriefOffline(briefId);
      return;
    }
    await apiJson(`/api/factories/distiller/briefs/${briefId}`, { method: "DELETE" });
  },
  async mintDistillerSrs(
    briefId: number,
    payload: { factory_id?: string; card_indices?: number[] }
  ): Promise<{ minted_ids: string[]; minted_now: number; brief: DistillerBrief }> {
    if (IS_STANDALONE) return offlineStore.mintDistillerSrsOffline(briefId, payload.factory_id, payload.card_indices);
    return apiJson(`/api/factories/distiller/briefs/${briefId}/mint-srs`, { method: "POST", body: JSON.stringify(payload) });
  },
  async sendDistillerToCodex(
    briefId: number,
    payload: { factory_id?: string; chapter_id?: string }
  ): Promise<{ codex_note_id: number; factory_id: string; chapter_id?: string; brief: DistillerBrief }> {
    if (IS_STANDALONE) return offlineStore.sendDistillerToCodexOffline(briefId, payload.factory_id, payload.chapter_id);
    return apiJson(`/api/factories/distiller/briefs/${briefId}/send-codex`, { method: "POST", body: JSON.stringify(payload) });
  },
  async sendDistillerToDeepDive(
    briefId: number,
    payload: { dossier_id?: number; dossier_slug?: string; create_new?: boolean; new_topic?: string }
  ): Promise<{
    dossier_id?: number;
    dossier_slug: string;
    dossier_title?: string;
    created_new?: boolean;
    brief: DistillerBrief;
  }> {
    if (IS_STANDALONE) {
      return offlineStore.sendDistillerToDeepDiveOffline(
        briefId,
        payload.dossier_id,
        payload.dossier_slug,
        payload.create_new,
        payload.new_topic
      );
    }
    return apiJson(`/api/factories/distiller/briefs/${briefId}/send-deepdive`, { method: "POST", body: JSON.stringify(payload) });
  },
  async sendDistillerToDecision(
    briefId: number
  ): Promise<{ case_id: number; case_slug: string; brief: DistillerBrief }> {
    if (IS_STANDALONE) return offlineStore.sendDistillerToDecisionOffline(briefId);
    return apiJson(`/api/factories/distiller/briefs/${briefId}/send-decision`, { method: "POST" });
  },
  async sendDistillerToScoop(
    briefId: number,
    payload: { issue_id?: number }
  ): Promise<{
    issue_id: number;
    issue_masthead: string;
    story_id: number;
    headline: string;
    brief: DistillerBrief;
  }> {
    if (IS_STANDALONE) return offlineStore.sendDistillerToScoopOffline(briefId, payload.issue_id);
    return apiJson(`/api/factories/distiller/briefs/${briefId}/send-scoop`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // ── Decision & Argument Forge (Wield) ──
  async listDecisionCases(): Promise<DecisionCase[]> {
    if (IS_STANDALONE) return offlineStore.listDecisionCasesOffline();
    const res = await apiJson<{ cases: DecisionCase[] }>("/api/factories/decision/cases");
    return res.cases || [];
  },
  async extractDecisionFiles(files: File[]): Promise<{ filename: string; text: string; word_count: number; detected_title?: string }> {
    if (IS_STANDALONE) throw new Error("Document OCR/upload extraction requires the local CogWorks server.");
    const prepared = await Promise.all(files.map((f) => downscaleLargeImageIfNeeded(f)));
    const form = new FormData();
    for (const f of prepared) form.append("files", f);
    const resp = await fetch("/api/factories/decision/extract-upload", { method: "POST", body: form });
    if (!resp.ok) throw new Error((await resp.json().catch(() => ({})))?.detail || `Upload error ${resp.status}`);
    return resp.json();
  },
  async forgeDecisionCase(payload: {
    title: string;
    case_type?: string;
    context_text: string;
    proposed_action?: string;
  }): Promise<DecisionCase> {
    if (IS_STANDALONE) return offlineStore.forgeDecisionCaseOffline(payload);
    return apiJson("/api/factories/decision/cases/forge", { method: "POST", body: JSON.stringify(payload) });
  },
  async updateDecisionCase(
    caseId: number,
    payload: {
      title?: string;
      proposed_action?: string;
      verdict?: string;
      confidence_pct?: number;
      steelman?: { for_case: string; against_case: string; crux: string };
      decision_status?: string;
      journal?: import("./types").DecisionJournal;
      ev_model?: import("./types").DecisionEvModel;
    }
  ): Promise<DecisionCase> {
    if (IS_STANDALONE) return offlineStore.updateDecisionCaseOffline(caseId, payload);
    return apiJson(`/api/factories/decision/cases/${caseId}`, { method: "PATCH", body: JSON.stringify(payload) });
  },
  async promoteDecisionCaseToPipeline(caseId: number): Promise<ThinkingPipelineDossier> {
    if (IS_STANDALONE) throw new Error("Multi-Lens Pipeline requires the local CogWorks server.");
    return apiJson(`/api/factories/decision/cases/${caseId}/promote-pipeline`, { method: "POST" });
  },
  async sendDecisionCaseToScoop(
    caseId: number,
    issueId?: number
  ): Promise<{ ok: boolean; issue_id: number; story_id: number; headline: string; masthead: string }> {
    if (IS_STANDALONE) return offlineStore.sendDecisionCaseToScoopOffline(caseId, issueId);
    return apiJson(`/api/factories/decision/cases/${caseId}/send-scoop`, {
      method: "POST",
      body: JSON.stringify({ issue_id: issueId ?? null }),
    });
  },
  async deleteDecisionCase(caseId: number): Promise<void> {
    if (IS_STANDALONE) {
      offlineStore.deleteDecisionCaseOffline(caseId);
      return;
    }
    await apiJson(`/api/factories/decision/cases/${caseId}`, { method: "DELETE" });
  },
  async analyzeDecisionEv(payload: {
    prior_pct?: number;
    evidence_lr?: number;
    scenarios?: { label: string; prob: number; payoff: number }[];
    regret_weight?: number;
    reversible?: boolean;
  }): Promise<DecisionEvResult> {
    if (IS_STANDALONE) return offlineStore.analyzeDecisionEvOffline(payload);
    return apiJson("/api/factories/decision/analyze/ev", { method: "POST", body: JSON.stringify(payload) });
  },
  async listThinkingPipelines(): Promise<ThinkingPipelineDossier[]> {
    if (IS_STANDALONE) return [];
    const res = await apiJson<{ pipelines: ThinkingPipelineDossier[] }>("/api/factories/decision/pipelines");
    return res.pipelines || [];
  },
  async createThinkingPipeline(payload: {
    title: string;
    problem_statement: string;
    proposed_action?: string;
    domain?: string;
  }): Promise<ThinkingPipelineDossier> {
    return apiJson("/api/factories/decision/pipelines", { method: "POST", body: JSON.stringify(payload) });
  },
  async updateThinkingPipeline(
    dossierId: number,
    payload: Partial<
      Pick<
        ThinkingPipelineDossier,
        | "title"
        | "problem_statement"
        | "proposed_action"
        | "domain"
        | "current_step"
        | "status"
        | "lens1_systems"
        | "lens2_biases"
        | "lens3_steelman"
        | "lens4_feynman"
      >
    >
  ): Promise<ThinkingPipelineDossier> {
    return apiJson(`/api/factories/decision/pipelines/${dossierId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async synthesizeThinkingPipeline(dossierId: number, lens = "all"): Promise<ThinkingPipelineDossier> {
    return apiJson(`/api/factories/decision/pipelines/${dossierId}/synthesize`, {
      method: "POST",
      body: JSON.stringify({ lens }),
    });
  },
  async sendPipelineToScoop(
    dossierId: number,
    issueId?: number
  ): Promise<{ ok: boolean; issue_id: number; story_id: number; headline: string; masthead: string }> {
    return apiJson(`/api/factories/decision/pipelines/${dossierId}/send-scoop`, {
      method: "POST",
      body: JSON.stringify({ issue_id: issueId ?? null }),
    });
  },
  async sendPipelineToInkwell(
    dossierId: number
  ): Promise<{ ok: boolean; submission_id: number; title: string; rubric_name: string }> {
    return apiJson(`/api/factories/decision/pipelines/${dossierId}/send-inkwell`, {
      method: "POST",
    });
  },
  async deleteThinkingPipeline(dossierId: number): Promise<void> {
    await apiJson(`/api/factories/decision/pipelines/${dossierId}`, { method: "DELETE" });
  },

  // ── Formula & Graph Workbench (Wield) ──
  async getMathLabPresets(): Promise<MathLabPreset[]> {
    if (IS_STANDALONE) return offlineStore.getMathLabPresetsOffline();
    const res = await apiJson<{ presets: MathLabPreset[] }>("/api/factories/mathlab/presets");
    return res.presets || [];
  },
  async plotMathLabFormula(payload: {
    formula: string;
    x_min?: number;
    x_max?: number;
    y_min?: number;
    y_max?: number;
    samples?: number;
    grid_size?: number;
    params?: Record<string, number>;
    extra_formulas?: string[];
  }): Promise<MathLabPlotResult> {
    if (IS_STANDALONE) return offlineStore.plotMathLabOffline(payload);
    return apiJson("/api/factories/mathlab/plot", { method: "POST", body: JSON.stringify(payload) });
  },
  async listMathLabWorksheets(): Promise<MathLabWorksheet[]> {
    if (IS_STANDALONE) return offlineStore.listMathLabWorksheetsOffline();
    const res = await apiJson<{ worksheets: MathLabWorksheet[] }>("/api/factories/mathlab/worksheets");
    return res.worksheets || [];
  },
  async saveMathLabWorksheet(payload: {
    title?: string;
    formula: string;
    notes?: string;
    x_min?: number;
    x_max?: number;
    y_min?: number;
    y_max?: number;
    extra_formulas?: string[];
    params?: Record<string, number>;
  }): Promise<MathLabWorksheet> {
    if (IS_STANDALONE) return offlineStore.saveMathLabWorksheetOffline(payload);
    return apiJson("/api/factories/mathlab/worksheets", { method: "POST", body: JSON.stringify(payload) });
  },
  async updateMathLabWorksheet(
    worksheetId: number,
    payload: { title?: string; notes?: string }
  ): Promise<MathLabWorksheet> {
    if (IS_STANDALONE) return offlineStore.updateMathLabWorksheetOffline(worksheetId, payload);
    return apiJson(`/api/factories/mathlab/worksheets/${worksheetId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async deleteMathLabWorksheet(worksheetId: number): Promise<void> {
    if (IS_STANDALONE) {
      offlineStore.deleteMathLabWorksheetOffline(worksheetId);
      return;
    }
    await apiJson(`/api/factories/mathlab/worksheets/${worksheetId}`, { method: "DELETE" });
  },
  async sendMathLabToCodex(payload: {
    formula: string;
    factory_id?: string;
    chapter_id?: string;
    title?: string;
    notes?: string;
    extra_formulas?: string[];
    params?: Record<string, number>;
  }): Promise<{ ok: boolean; codex_note_id: number; factory_id: string; chapter_id: string }> {
    if (IS_STANDALONE) return offlineStore.sendMathLabToCodexOffline(payload);
    return apiJson("/api/factories/mathlab/send-codex", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async mintMathLabSrs(payload: {
    formula: string;
    factory_id?: string;
    title?: string;
  }): Promise<{ ok: boolean; minted_ids: string[]; minted_now: number; factory_id: string }> {
    if (IS_STANDALONE) return offlineStore.mintMathLabSrsOffline(payload);
    return apiJson("/api/factories/mathlab/mint-srs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // ── Feynman Teach-Back Studio (Wield) ──
  async getFeynmanMeta(): Promise<{
    personas: import("./types").FeynmanPersona[];
    concept_prompts: import("./types").FeynmanConceptPrompt[];
  }> {
    if (IS_STANDALONE) return offlineStore.getFeynmanMetaOffline();
    return apiJson("/api/factories/feynman/meta");
  },
  async listFeynmanSessions(): Promise<import("./types").FeynmanSession[]> {
    if (IS_STANDALONE) return offlineStore.listFeynmanSessionsOffline();
    const res = await apiJson<{ sessions: import("./types").FeynmanSession[] }>("/api/factories/feynman/sessions");
    return res.sessions || [];
  },
  async auditFeynmanTeachback(payload: {
    concept_title: string;
    explanation: string;
    audience_persona?: string;
    source_factory_id?: string;
    session_id?: number | null;
  }): Promise<import("./types").FeynmanSession> {
    if (IS_STANDALONE) return offlineStore.auditFeynmanTeachbackOffline(payload);
    return apiJson("/api/factories/feynman/audit", { method: "POST", body: JSON.stringify(payload) });
  },
  async deleteFeynmanSession(sessionId: number): Promise<void> {
    if (IS_STANDALONE) {
      offlineStore.deleteFeynmanSessionOffline(sessionId);
      return;
    }
    await apiJson(`/api/factories/feynman/sessions/${sessionId}`, { method: "DELETE" });
  },
  async mintFeynmanSrs(
    sessionId: number,
    payload: { factory_id?: string } = {}
  ): Promise<{
    ok: boolean;
    minted_ids: string[];
    minted_now: number;
    factory_id: string;
    session: import("./types").FeynmanSession;
  }> {
    if (IS_STANDALONE) return offlineStore.mintFeynmanSrsOffline(sessionId, payload);
    return apiJson(`/api/factories/feynman/sessions/${sessionId}/mint-srs`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async sendFeynmanToCodex(
    sessionId: number,
    payload: { factory_id?: string; chapter_id?: string } = {}
  ): Promise<{
    ok: boolean;
    codex_note_id: number;
    factory_id: string;
    chapter_id: string;
    session: import("./types").FeynmanSession;
  }> {
    if (IS_STANDALONE) return offlineStore.sendFeynmanToCodexOffline(sessionId, payload);
    return apiJson(`/api/factories/feynman/sessions/${sessionId}/send-codex`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async sendFeynmanToInkwell(sessionId: number): Promise<{
    ok: boolean;
    submission_id: number;
    title: string;
    rubric_name: string;
    session: import("./types").FeynmanSession;
  }> {
    if (IS_STANDALONE) return offlineStore.sendFeynmanToInkwellOffline(sessionId);
    return apiJson(`/api/factories/feynman/sessions/${sessionId}/send-inkwell`, { method: "POST" });
  },
  async listCodexNotes(factoryId: string, chapterId: string): Promise<CodexNoteItem[]> {
    if (IS_STANDALONE) return offlineStore.listCodexNotesOffline(factoryId, chapterId);
    const res = await apiJson<{ notes: CodexNoteItem[] }>(
      `/api/codex/notes?factory_id=${encodeURIComponent(factoryId)}&chapter_id=${encodeURIComponent(chapterId)}`
    );
    return res.notes || [];
  },
  async generateCodexDeepDive(payload: {
    factory_id: string;
    chapter_id: string;
    chapter_title: string;
    chapter_context: string;
    lens: string;
    custom_prompt?: string;
  }): Promise<CodexNoteItem> {
    if (IS_STANDALONE) return offlineStore.addCodexNoteOffline({ ...payload, source_type: "deep_dive" });
    return apiJson("/api/codex/notes/generate", { method: "POST", body: JSON.stringify(payload) });
  },
  async distillCodexMaterial(payload: {
    factory_id: string;
    chapter_id: string;
    chapter_title: string;
    source_text: string;
    custom_heading?: string;
    save_raw?: boolean;
  }): Promise<CodexNoteItem> {
    if (IS_STANDALONE) {
      return offlineStore.addCodexNoteOffline({
        factory_id: payload.factory_id,
        chapter_id: payload.chapter_id,
        chapter_title: payload.chapter_title,
        source_type: payload.save_raw ? "manual" : "material",
        lens: payload.save_raw ? "raw" : "distilled",
        custom_heading: payload.custom_heading,
        source_text: payload.source_text,
      });
    }
    return apiJson("/api/codex/notes/distill", { method: "POST", body: JSON.stringify(payload) });
  },
  async deleteCodexNote(noteId: number): Promise<void> {
    if (IS_STANDALONE) {
      offlineStore.deleteCodexNoteOffline(noteId);
      return;
    }
    await apiJson(`/api/codex/notes/${noteId}`, { method: "DELETE" });
  },

  async synthesizeConceptBridge(payload: {
    factory_a: string;
    factory_b: string;
    graph_path?: string[];
  }): Promise<ConceptBridgeSynthesis> {
    if (IS_STANDALONE) return offlineStore.synthesizeConceptBridgeOffline(payload);
    return apiJson("/api/ai/concept-bridge", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Server Lifecycle Control ──
  async getHealth(): Promise<ServerHealthResponse> {
    if (IS_STANDALONE) {
      return { status: "offline", app: "cogworks", version: "standalone", pid: 0, boot_id: "portable", started_at: "", uptime_sec: 0 };
    }
    const resp = await fetch("/api/health", { cache: "no-store" });
    if (!resp.ok) throw new Error(`Health check error ${resp.status}`);
    return resp.json();
  },
  async getServerStatus(): Promise<ServerStatusResponse> {
    if (IS_STANDALONE) {
      return {
        status: "offline",
        app: "cogworks",
        version: "standalone",
        pid: 0,
        boot_id: "portable",
        started_at: "",
        uptime_sec: 0,
        port: 0,
        lan_url: "",
        python_version: "",
        platform: "browser",
        manage_script_available: false,
        supports_restart: false,
        last_control_action: null,
      };
    }
    return apiJson("/api/server/status");
  },
  async getServerLogs(lines = 80): Promise<ServerLogsResponse> {
    if (IS_STANDALONE) return { stdout: [], stderr: [], stdout_path: "", stderr_path: "" };
    return apiJson(`/api/server/logs?lines=${lines}`);
  },
  async triggerServerAction(action: "restart" | "rebuild" | "stop"): Promise<ServerActionResponse> {
    if (IS_STANDALONE) throw new Error("Server control is unavailable in offline portable HTML mode.");
    return apiJson("/api/server/action", { method: "POST", body: JSON.stringify({ action }) });
  },

  // ── MCAT Mastery Studio (Missions) ──
  async getMcatCurriculum(): Promise<import("./types").McatCurriculum> {
    if (IS_STANDALONE) return offlineStore.getMcatCurriculum();
    return apiJson("/api/factories/mcat/curriculum");
  },
  async getMcatReadiness(): Promise<import("./types").McatReadinessResponse> {
    if (IS_STANDALONE) return offlineStore.getMcatReadiness();
    return apiJson("/api/factories/mcat/readiness");
  },
  async startMcatExam(mode: "full_mix" | "section_drill" | "cars_sprint", section_filter = ""): Promise<import("./types").McatExamAttempt> {
    if (IS_STANDALONE) return offlineStore.startMcatExamOffline(mode, section_filter);
    return apiJson("/api/factories/mcat/exam/start", {
      method: "POST",
      body: JSON.stringify({ mode, section_filter }),
    });
  },
  async answerMcatQuestion(
    attemptId: number,
    questionId: string,
    selectedIndex: number
  ): Promise<{
    attempt: import("./types").McatExamAttempt;
    review: {
      question_id: string;
      is_correct: boolean;
      correct_index: number;
      selected_index: number;
      trap_note: string;
      explanation: string;
      linked_factory: string;
      linked_tab?: string;
      linked_chapter?: string;
    };
  }> {
    if (IS_STANDALONE) return offlineStore.answerMcatQuestionOffline(attemptId, questionId, selectedIndex);
    return apiJson(`/api/factories/mcat/exam/${attemptId}/answer`, {
      method: "POST",
      body: JSON.stringify({ question_id: questionId, selected_index: selectedIndex }),
    });
  },
  async analyzeMcatBiochemBuffer(payload: {
    pka?: number;
    acid_m?: number;
    base_m?: number;
    ph_target?: number;
    peptide_seq?: string;
  }): Promise<import("./types").McatBiochemLabResult> {
    if (IS_STANDALONE) return offlineStore.analyzeMcatBiochemBufferOffline(payload);
    return apiJson("/api/factories/mcat/labs/biochem-buffer", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async analyzeMcatKineticsPhysio(payload: {
    vmax?: number;
    km?: number;
    substrate_mm?: number;
    inhibitor_type?: string;
    ki_ratio?: number;
    delta_p_mmhg?: number;
    radius_factor?: number;
    length_factor?: number;
    viscosity_factor?: number;
    q_allele_freq?: number;
  }): Promise<import("./types").McatKineticsPhysioResult> {
    if (IS_STANDALONE) return offlineStore.analyzeMcatKineticsPhysioOffline();
    return apiJson("/api/factories/mcat/labs/kinetics-physio", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async checkMcatCars(passage_id: string, answers: number[]): Promise<import("./types").McatCarsCheckResult> {
    if (IS_STANDALONE) return offlineStore.checkMcatCarsOffline(passage_id, answers);
    return apiJson("/api/factories/mcat/cars/check", {
      method: "POST",
      body: JSON.stringify({ passage_id, answers }),
    });
  },
  async checkMcatMentalMath(drill_id: string, selected_index: number): Promise<import("./types").McatMentalMathCheckResult> {
    if (IS_STANDALONE) return offlineStore.checkMcatMentalMathOffline(drill_id);
    return apiJson("/api/factories/mcat/labs/mental-math/check", {
      method: "POST",
      body: JSON.stringify({ drill_id, selected_index }),
    });
  },
  async evaluateMcatMmi(case_id: string, response_text: string, use_ai = false): Promise<import("./types").McatMmiEvalResult> {
    if (IS_STANDALONE) return offlineStore.evaluateMcatMmiOffline(case_id, response_text);
    return apiJson("/api/factories/mcat/mmi/evaluate", {
      method: "POST",
      body: JSON.stringify({ case_id, response_text, use_ai }),
    });
  },
  async generateMcatPassage(section_id: string, topic = "", use_ai = false): Promise<import("./types").McatGeneratedPassage> {
    if (IS_STANDALONE) return offlineStore.generateMcatPassageOffline(section_id);
    return apiJson("/api/factories/mcat/passage/generate", {
      method: "POST",
      body: JSON.stringify({ section_id, topic, use_ai }),
    });
  },
  // ── Quantitative Finance & Accounting Mechanics (quantfin) ──
  async getQuantfinCurriculum(): Promise<import("./types").QuantfinCurriculum> {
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
  }): Promise<import("./types").QuantfinDcfResult> {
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
  }): Promise<import("./types").QuantfinOptionsResult> {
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
  }): Promise<import("./types").QuantfinPortfolioResult> {
    if (IS_STANDALONE) return offlineStore.runQuantfinPortfolioOffline();
    return apiJson("/api/factories/quantfin/labs/portfolio", { method: "POST", body: JSON.stringify(payload) });
  },
  // ── Materials Science & Fluid/Aero Mechanics (matfluid) ──
  async getMatfluidCurriculum(): Promise<import("./types").MatfluidCurriculum> {
    if (IS_STANDALONE) return offlineStore.getMatfluidCurriculum();
    return apiJson("/api/factories/matfluid/curriculum");
  },
  async runMatfluidStress(payload: {
    material?: string;
    applied_strain_pct?: number;
  }): Promise<import("./types").MatfluidStressResult> {
    if (IS_STANDALONE) return offlineStore.runMatfluidStressOffline();
    return apiJson("/api/factories/matfluid/labs/stress", { method: "POST", body: JSON.stringify(payload) });
  },
  async runMatfluidAero(payload: {
    airspeed_ms?: number;
    aoa_deg?: number;
    chord_m?: number;
    fluid?: string;
  }): Promise<import("./types").MatfluidAeroResult> {
    if (IS_STANDALONE) return offlineStore.runMatfluidAeroOffline();
    return apiJson("/api/factories/matfluid/labs/aero", { method: "POST", body: JSON.stringify(payload) });
  },
  async runMatfluidEngine(payload: {
    cycle?: string;
    t_cold_k?: number;
    t_hot_k?: number;
    comp_ratio?: number;
    gamma?: number;
  }): Promise<import("./types").MatfluidEngineResult> {
    if (IS_STANDALONE) return offlineStore.runMatfluidEngineOffline();
    return apiJson("/api/factories/matfluid/labs/engine", { method: "POST", body: JSON.stringify(payload) });
  },
  // ── Systems Design & Distributed Architecture (distsys) ──
  async getDistsysCurriculum(): Promise<import("./types").DistsysCurriculum> {
    if (IS_STANDALONE) return offlineStore.getDistsysCurriculum();
    return apiJson("/api/factories/distsys/curriculum");
  },
  async runDistsysRaft(payload: {
    scenario?: string;
    cap_mode?: string;
  }): Promise<import("./types").DistsysRaftResult> {
    if (IS_STANDALONE) return offlineStore.runDistsysRaftOffline();
    return apiJson("/api/factories/distsys/labs/raft", { method: "POST", body: JSON.stringify(payload) });
  },
  async runDistsysSharding(payload: {
    num_servers?: number;
    vnodes_per_server?: number;
    num_keys?: number;
  }): Promise<import("./types").DistsysShardingResult> {
    if (IS_STANDALONE) return offlineStore.runDistsysShardingOffline();
    return apiJson("/api/factories/distsys/labs/sharding", { method: "POST", body: JSON.stringify(payload) });
  },
  async runDistsysQueue(payload: {
    arrival_rps?: number;
    service_rps?: number;
    fanout_k?: number;
    p99_single_ms?: number;
    backpressure_shed?: boolean;
  }): Promise<import("./types").DistsysQueueResult> {
    if (IS_STANDALONE) return offlineStore.runDistsysQueueOffline();
    return apiJson("/api/factories/distsys/labs/queue", { method: "POST", body: JSON.stringify(payload) });
  },
  // ── LSAT Mastery Studio (lsat) ──
  async getLsatCurriculum(): Promise<import("./types").LsatCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLsatCurriculum();
    return apiJson("/api/factories/lsat/curriculum");
  },
  async getLsatReadiness(): Promise<import("./types").LsatReadinessResponse> {
    if (IS_STANDALONE) return offlineStore.getLsatReadinessOffline();
    return apiJson("/api/factories/lsat/readiness");
  },
  async startLsatExam(mode = "full_mix", section_filter = ""): Promise<import("./types").LsatExamAttempt> {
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
    attempt: import("./types").LsatExamAttempt;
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
  async runLsatConditionals(preset_id = "law_brief", chosen_deduction = ""): Promise<import("./types").LsatConditionalResult> {
    if (IS_STANDALONE) return offlineStore.runLsatConditionalsOffline();
    return apiJson("/api/factories/lsat/labs/conditionals", {
      method: "POST",
      body: JSON.stringify({ preset_id, chosen_deduction }),
    });
  },
  async runLsatNegation(case_id = "neg_transit", selected_index = 0): Promise<import("./types").LsatNegationResult> {
    if (IS_STANDALONE) return offlineStore.runLsatNegationOffline();
    return apiJson("/api/factories/lsat/labs/negation", {
      method: "POST",
      body: JSON.stringify({ case_id, selected_index }),
    });
  },
  async checkLsatRc(passage_id: string, answers: number[]): Promise<import("./types").LsatRcCheckResult> {
    if (IS_STANDALONE) return offlineStore.checkLsatRcOffline(passage_id);
    return apiJson("/api/factories/lsat/rc/check", {
      method: "POST",
      body: JSON.stringify({ passage_id, answers }),
    });
  },
  // ── Financial Literacy, Markets & Equity Analysis (finlit) ──
  async getFinlitCurriculum(): Promise<import("./types").FinlitCurriculum> {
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
  }): Promise<import("./types").FinlitScreenerResult> {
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
  }): Promise<import("./types").FinlitTechnicalsResult> {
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
  }): Promise<import("./types").FinlitSizingResult> {
    if (IS_STANDALONE) return offlineStore.runFinlitSizingOffline();
    return apiJson("/api/factories/finlit/labs/sizing", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Systems Thinking & Mental Models (systhink) ──
  async getSysthinkCurriculum(): Promise<import("./types").SysthinkCurriculum> {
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
  }): Promise<import("./types").SysthinkStocksResult> {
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
  }): Promise<import("./types").SysthinkArchetypeResult> {
    if (IS_STANDALONE) return offlineStore.runSysthinkArchetypesOffline();
    return apiJson("/api/factories/systhink/labs/archetypes", { method: "POST", body: JSON.stringify(payload) });
  },
  async runSysthinkLeverage(payload: {
    scenario?: string;
    intervention_level?: number;
    effort_budget?: number;
  }): Promise<import("./types").SysthinkLeverageResult> {
    if (IS_STANDALONE) return offlineStore.runSysthinkLeverageOffline();
    return apiJson("/api/factories/systhink/labs/leverage", { method: "POST", body: JSON.stringify(payload) });
  },
  async runSysthinkRipples(payload: {
    scenario?: string;
    custom_action?: string;
    custom_domain?: string;
    horizon_months?: number;
    use_ai?: boolean;
  }): Promise<import("./types").SysthinkRippleResult> {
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
  async getSocpubCurriculum(): Promise<import("./types").SocpubCurriculum> {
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
  }): Promise<import("./types").SocpubBiostatsResult> {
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
  }): Promise<import("./types").SocpubEpiResult> {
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
  }): Promise<import("./types").SocpubLensResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSocpubLensOffline(payload);
    return apiJson("/api/factories/socpub/labs/lens", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkSocpubCase(payload: {
    case_id: string;
    selected_index: number;
  }): Promise<import("./types").SocpubCaseCheckResult> {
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
  async getMolbioCurriculum(): Promise<import("./types").MolbioCurriculum> {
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
  }): Promise<import("./types").MolbioGelResult> {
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
  }): Promise<import("./types").MolbioPedigreeResult> {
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
  }): Promise<import("./types").MolbioMicrobeResult> {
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
  async getAlifeCurriculum(): Promise<import("./types").AlifeCurriculum> {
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
  }): Promise<import("./types").AlifeCaLeniaResult> {
    if (IS_STANDALONE) return offlineStore.evaluateAlifeCaLeniaOffline(payload);
    return apiJson("/api/factories/alife/labs/ca-lenia", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateAlifeTuring(payload: {
    feed_f?: number;
    kill_k?: number;
    d_u?: number;
    d_v?: number;
  }): Promise<import("./types").AlifeTuringResult> {
    if (IS_STANDALONE) return offlineStore.evaluateAlifeTuringOffline(payload);
    return apiJson("/api/factories/alife/labs/turing", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateAlifeBioelectric(payload: {
    cut_position?: number;
    gap_junction_pct?: number;
    tail_depolarize?: boolean;
    second_cut?: boolean;
    previous_two_headed?: boolean;
  }): Promise<import("./types").AlifeBioelectricResult> {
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
  }): Promise<import("./types").AlifeEvolutionResult> {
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
  async getSignalsCurriculum(): Promise<import("./types").SignalsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getSignalsCurriculum();
    return apiJson("/api/factories/signals/curriculum");
  },
  async evaluateSignalsFourier(payload: {
    harmonics?: number[];
    fundamental_hz?: number;
  }): Promise<import("./types").SignalsFourierResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSignalsFourierOffline(payload);
    return apiJson("/api/factories/signals/labs/fourier", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateSignalsNyquist(payload: {
    signal_hz?: number;
    sample_rate_hz?: number;
    anti_alias?: boolean;
    window_type?: "rectangular" | "hann" | "blackman";
  }): Promise<import("./types").SignalsNyquistResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSignalsNyquistOffline(payload);
    return apiJson("/api/factories/signals/labs/nyquist", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateSignalsZPlane(payload: {
    pole_r?: number;
    pole_angle_deg?: number;
    zero_r?: number;
    zero_angle_deg?: number;
    gain?: number;
  }): Promise<import("./types").SignalsZPlaneResult> {
    if (IS_STANDALONE) return offlineStore.evaluateSignalsZPlaneOffline(payload);
    return apiJson("/api/factories/signals/labs/zplane", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateSignalsFft2d(payload: {
    scene_id?: string;
    mask_mode?: string;
    cutoff_radius?: number;
  }): Promise<import("./types").SignalsFft2dResult> {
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
  async getControlCurriculum(): Promise<import("./types").ControlCurriculum> {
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
  }): Promise<import("./types").ControlPidResult> {
    if (IS_STANDALONE) return offlineStore.evaluateControlPidOffline(payload);
    return apiJson("/api/factories/control/labs/pid", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateControlLocus(payload: {
    plant_id?: string;
    gain_k?: number;
    delay_s?: number;
  }): Promise<import("./types").ControlLocusResult> {
    if (IS_STANDALONE) return offlineStore.evaluateControlLocusOffline(payload);
    return apiJson("/api/factories/control/labs/locus", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateControlKalman(payload: {
    q_noise?: number;
    r_noise?: number;
    gps_dropout?: boolean;
    steps?: number;
    seed?: number;
  }): Promise<import("./types").ControlKalmanResult> {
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
  }): Promise<import("./types").ControlRoboticsResult> {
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
  async getNetworksCurriculum(): Promise<import("./types").NetworksCurriculum> {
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
  }): Promise<import("./types").NetworksTopologyResult> {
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
  }): Promise<import("./types").NetworksPercolationResult> {
    if (IS_STANDALONE) return offlineStore.evaluateNetworksPercolationOffline(payload);
    return apiJson("/api/factories/networks/labs/percolation", { method: "POST", body: JSON.stringify(payload) });
  },
  async evaluateNetworksKuramoto(payload: {
    coupling_k?: number;
    freq_spread?: number;
    n_osc?: number;
    steps?: number;
    seed?: number;
  }): Promise<import("./types").NetworksKuramotoResult> {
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
  }): Promise<import("./types").NetworksIsingPageRankResult> {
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

  async getBayesianCurriculum(): Promise<import("./types").BayesianCurriculum> {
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
  }): Promise<import("./types").BayesianMcmcResult> {
    if (IS_STANDALONE) return offlineStore.evaluateBayesianMcmcOffline(payload);
    return apiJson("/api/factories/bayesian/labs/mcmc", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateBayesianCausal(payload?: {
    scenario?: "confounder_simpson" | "collider_berkson_trap" | "mediator_indirect";
    apply_do?: boolean;
    condition_z?: boolean;
  }): Promise<import("./types").BayesianCausalResult> {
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
  }): Promise<import("./types").BayesianActiveInfResult> {
    if (IS_STANDALONE) return offlineStore.evaluateBayesianActiveInfOffline(payload);
    return apiJson("/api/factories/bayesian/labs/active-inf", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateBayesianBandits(payload?: {
    policy?: "thompson" | "ucb1" | "epsilon_greedy";
    epsilon?: number;
    drift_enabled?: boolean;
    horizon?: number;
    seed?: number;
  }): Promise<import("./types").BayesianBanditResult> {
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

  async getTopologyCurriculum(): Promise<import("./types").TopologyCurriculum> {
    if (IS_STANDALONE) return offlineStore.getTopologyCurriculum();
    return apiJson("/api/factories/topology/curriculum");
  },

  async evaluateTopologyEuler(payload?: {
    surface?: "sphere" | "torus" | "double_torus" | "mobius_strip" | "klein_bottle";
    subdivisions?: number;
    bump_amp?: number;
  }): Promise<import("./types").TopologyEulerResult> {
    if (IS_STANDALONE) return offlineStore.evaluateTopologyEulerOffline(payload);
    return apiJson("/api/factories/topology/labs/euler", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateTopologyHolonomy(payload?: {
    geometry?: "spherical" | "euclidean" | "hyperbolic";
    loop_scale?: number;
  }): Promise<import("./types").TopologyHolonomyResult> {
    if (IS_STANDALONE) return offlineStore.evaluateTopologyHolonomyOffline(payload);
    return apiJson("/api/factories/topology/labs/holonomy", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateTopologyKnots(payload?: {
    knot_id?: "unknot" | "trefoil_right" | "trefoil_left" | "figure_eight" | "cinquefoil" | "hopf_link";
    r1_twists?: number;
    mirrored?: boolean;
  }): Promise<import("./types").TopologyKnotResult> {
    if (IS_STANDALONE) return offlineStore.evaluateTopologyKnotsOffline(payload);
    return apiJson("/api/factories/topology/labs/knots", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateTopologyTda(payload?: {
    dataset?: "noisy_circle" | "two_clusters" | "figure_eight_loops" | "concentric_rings";
    epsilon?: number;
    noise?: number;
    seed?: number;
  }): Promise<import("./types").TopologyTdaResult> {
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

  async getQcompCurriculum(): Promise<import("./types").QcompCurriculum> {
    if (IS_STANDALONE) return offlineStore.getQcompCurriculum();
    return apiJson("/api/factories/qcomp/curriculum");
  },

  async evaluateQcompCircuit(payload?: {
    mode?: "bell_phi_plus" | "bell_psi_minus" | "product_separable" | "ghz_3qubit";
    ry_theta_deg?: number;
    apply_cnot?: boolean;
    apply_z_flip?: boolean;
    apply_h2?: boolean;
  }): Promise<import("./types").QcompCircuitResult> {
    if (IS_STANDALONE) return offlineStore.evaluateQcompCircuitOffline(payload);
    return apiJson("/api/factories/qcomp/labs/circuit", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateQcompGrover(payload?: {
    target_index?: number;
    iterations?: number;
    n_qubits?: number;
  }): Promise<import("./types").QcompGroverResult> {
    if (IS_STANDALONE) return offlineStore.evaluateQcompGroverOffline(payload);
    return apiJson("/api/factories/qcomp/labs/grover", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateQcompQec(payload?: {
    code_type?: "bit_flip_3" | "phase_flip_3" | "shor_9";
    error_qubit?: number;
    error_type?: "none" | "X" | "Z" | "Y";
    physical_p?: number;
  }): Promise<import("./types").QcompQecResult> {
    if (IS_STANDALONE) return offlineStore.evaluateQcompQecOffline(payload);
    return apiJson("/api/factories/qcomp/labs/qec", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateQcompBb84(payload?: {
    eve_rate?: number;
    channel_noise?: number;
    n_photons?: number;
    seed?: number;
  }): Promise<import("./types").QcompBb84Result> {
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
  async getRlworldCurriculum(): Promise<import("./types").RlworldCurriculum> {
    if (IS_STANDALONE) return offlineStore.getRlworldCurriculum();
    return apiJson("/api/factories/rlworld/curriculum");
  },

  async evaluateRlworldMdp(payload?: {
    gamma?: number;
    slip_prob?: number;
    living_cost?: number;
  }): Promise<import("./types").RlworldMdpResult> {
    if (IS_STANDALONE) return offlineStore.evaluateRlworldMdpOffline(payload);
    return apiJson("/api/factories/rlworld/labs/mdp", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateRlworldCliff(payload?: {
    algorithm?: "sarsa" | "q_learning";
    epsilon?: number;
    alpha?: number;
    episodes?: number;
    seed?: number;
  }): Promise<import("./types").RlworldCliffResult> {
    if (IS_STANDALONE) return offlineStore.evaluateRlworldCliffOffline(payload);
    return apiJson("/api/factories/rlworld/labs/cliff", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateRlworldMcts(payload?: {
    c_puct?: number;
    simulations?: number;
    prior_bias_trap?: boolean;
    seed?: number;
  }): Promise<import("./types").RlworldMctsResult> {
    if (IS_STANDALONE) return offlineStore.evaluateRlworldMctsOffline(payload);
    return apiJson("/api/factories/rlworld/labs/mcts", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateRlworldAlign(payload?: {
    opt_pressure?: number;
    kl_beta?: number;
    proxy_gap?: number;
  }): Promise<import("./types").RlworldAlignResult> {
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
  async getZkcryptoCurriculum(): Promise<import("./types").ZkcryptoCurriculum> {
    if (IS_STANDALONE) return offlineStore.getZkcryptoCurriculum();
    return apiJson("/api/factories/zkcrypto/curriculum");
  },

  async evaluateZkcryptoEcc(payload?: {
    alice_secret?: number;
    bob_secret?: number;
    eve_guess?: number;
  }): Promise<import("./types").ZkcryptoEccResult> {
    if (IS_STANDALONE) return offlineStore.evaluateZkcryptoEccOffline(payload);
    return apiJson("/api/factories/zkcrypto/labs/ecc", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateZkcryptoShamir(payload?: {
    secret?: number;
    threshold?: number;
    total_shares?: number;
    active_indices?: number[];
    seed?: number;
  }): Promise<import("./types").ZkcryptoShamirResult> {
    if (IS_STANDALONE) return offlineStore.evaluateZkcryptoShamirOffline(payload);
    return apiJson("/api/factories/zkcrypto/labs/shamir", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateZkcryptoZkp(payload?: {
    honest_prover?: boolean;
    rounds?: number;
    seed?: number;
  }): Promise<import("./types").ZkcryptoZkpResult> {
    if (IS_STANDALONE) return offlineStore.evaluateZkcryptoZkpOffline(payload);
    return apiJson("/api/factories/zkcrypto/labs/zkp", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateZkcryptoLwe(payload?: {
    basis_mode?: "good" | "bad";
    noise_sigma?: number;
    seed?: number;
  }): Promise<import("./types").ZkcryptoLweResult> {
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
  async getArchitectureCurriculum(): Promise<import("./types").ArchitectureCurriculum> {
    if (IS_STANDALONE) return offlineStore.getArchitectureCurriculum();
    return apiJson("/api/factories/architecture/curriculum");
  },

  async evaluateArchitectureTruss(payload?: {
    load_kn?: number;
    truss_height_m?: number;
    load_pos?: "left" | "center" | "right";
    capacity_kn?: number;
  }): Promise<import("./types").ArchitectureTrussResult> {
    if (IS_STANDALONE) return offlineStore.evaluateArchitectureTrussOffline(payload);
    return apiJson("/api/factories/architecture/labs/truss", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateArchitectureBraess(payload?: {
    shortcut_open?: boolean;
    shortcut_delay?: number;
    demand_scale?: number;
  }): Promise<import("./types").ArchitectureBraessResult> {
    if (IS_STANDALONE) return offlineStore.evaluateArchitectureBraessOffline(payload);
    return apiJson("/api/factories/architecture/labs/braess", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateArchitectureSolar(payload?: {
    season?: "winter" | "summer";
    overhang_m?: number;
    thermal_mass?: number;
    r_value?: number;
  }): Promise<import("./types").ArchitectureSolarResult> {
    if (IS_STANDALONE) return offlineStore.evaluateArchitectureSolarOffline(payload);
    return apiJson("/api/factories/architecture/labs/solar", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateArchitectureSeismic(payload?: {
    tmd_mass_ratio?: number;
    tmd_tuning?: number;
    tmd_damping?: number;
    quake_freq_hz?: number;
    base_isolated?: boolean;
  }): Promise<import("./types").ArchitectureSeismicResult> {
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
  async getPharmaCurriculum(): Promise<import("./types").PharmaCurriculum> {
    if (IS_STANDALONE) return offlineStore.getPharmaCurriculum();
    return apiJson("/api/factories/pharma/curriculum");
  },

  async evaluatePharmaPk(payload?: {
    dose_mg?: number;
    interval_h?: number;
    half_life_h?: number;
    loading_mult?: number;
    clearance_scale?: number;
  }): Promise<import("./types").PharmaPkResult> {
    if (IS_STANDALONE) return offlineStore.evaluatePharmaPkOffline(payload);
    return apiJson("/api/factories/pharma/labs/pk", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluatePharmaReceptor(payload?: {
    mode?: "full_agonist" | "competitive" | "noncompetitive" | "partial_agonist";
    inhibitor_conc?: number;
    hill_n?: number;
  }): Promise<import("./types").PharmaReceptorResult> {
    if (IS_STANDALONE) return offlineStore.evaluatePharmaReceptorOffline(payload);
    return apiJson("/api/factories/pharma/labs/receptor", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluatePharmaImmunity(payload?: {
    memory_primed?: boolean;
    immune_strength?: number;
    virulence_rate?: number;
  }): Promise<import("./types").PharmaImmunityResult> {
    if (IS_STANDALONE) return offlineStore.evaluatePharmaImmunityOffline(payload);
    return apiJson("/api/factories/pharma/labs/immunity", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluatePharmaResistance(payload?: {
    antibiotic_conc?: number;
    stop_day?: number;
    combo_therapy?: boolean;
  }): Promise<import("./types").PharmaResistanceResult> {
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
  async getDesignCurriculum(): Promise<import("./types").DesignCurriculum> {
    if (IS_STANDALONE) return offlineStore.getDesignCurriculum();
    return apiJson("/api/factories/design/curriculum");
  },

  async evaluateDesignColor(payload?: {
    hue_deg?: number;
    lightness?: number;
    chroma?: number;
    bg_hex_mode?: "dark" | "light";
  }): Promise<import("./types").DesignColorResult> {
    if (IS_STANDALONE) return offlineStore.evaluateDesignColorOffline(payload);
    return apiJson("/api/factories/design/labs/color", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateDesignTypography(payload?: {
    base_px?: number;
    scale_ratio?: number;
    line_height?: number;
    measure_ch?: number;
    grid_unit_px?: number;
  }): Promise<import("./types").DesignTypographyResult> {
    if (IS_STANDALONE) return offlineStore.evaluateDesignTypographyOffline(payload);
    return apiJson("/api/factories/design/labs/typography", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateDesignGestalt(payload?: {
    inner_gap_px?: number;
    outer_gap_px?: number;
    color_contrast?: number;
    common_region?: boolean;
    accent_ratio?: number;
  }): Promise<import("./types").DesignGestaltResult> {
    if (IS_STANDALONE) return offlineStore.evaluateDesignGestaltOffline(payload);
    return apiJson("/api/factories/design/labs/gestalt", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateDesignOptics(payload?: {
    focal_length_mm?: number;
    aperture_f?: number;
    subject_dist_m?: number;
    sensor_crop?: number;
  }): Promise<import("./types").DesignOpticsResult> {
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
  async getGeometryCurriculum(): Promise<import("./types").GeometryCurriculum> {
    if (IS_STANDALONE) return offlineStore.getGeometryCurriculum();
    return apiJson("/api/factories/geometry/curriculum");
  },

  async evaluateGeometryUnitCircle(payload?: {
    angle_deg?: number;
    radius?: number;
    freq?: number;
  }): Promise<import("./types").GeometryUnitCircleResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeometryUnitCircleOffline(payload);
    return apiJson("/api/factories/geometry/labs/unit-circle", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeometryTriangle(payload?: {
    side_a?: number;
    side_b?: number;
    angle_c_deg?: number;
  }): Promise<import("./types").GeometryTriangleResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeometryTriangleOffline(payload);
    return apiJson("/api/factories/geometry/labs/triangle", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeometryConics(payload?: {
    eccentricity?: number;
    semi_latus?: number;
  }): Promise<import("./types").GeometryConicResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeometryConicsOffline(payload);
    return apiJson("/api/factories/geometry/labs/conics", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeometrySpatial(payload?: {
    shape?: "cube" | "sphere" | "cone" | "pyramid";
    scale_k?: number;
    yaw_deg?: number;
    pitch_deg?: number;
  }): Promise<import("./types").GeometrySpatialResult> {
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
  async getCodingCurriculum(): Promise<import("./types").CodingCurriculum> {
    if (IS_STANDALONE) return offlineStore.getCodingCurriculum();
    return apiJson("/api/factories/coding/curriculum");
  },

  async evaluateCodingExec(payload?: {
    program_id?: "sum_loop" | "alias_mutation" | "fizz_filter" | "binary_halving";
    n_value?: number;
    step_limit?: number;
  }): Promise<import("./types").CodingExecResult> {
    if (IS_STANDALONE) return offlineStore.evaluateCodingExecOffline(payload);
    return apiJson("/api/factories/coding/labs/exec", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateCodingStack(payload?: {
    mode?: "factorial" | "fibonacci" | "countdown_bug" | "power_fast";
    n_arg?: number;
    memoize?: boolean;
  }): Promise<import("./types").CodingStackResult> {
    if (IS_STANDALONE) return offlineStore.evaluateCodingStackOffline(payload);
    return apiJson("/api/factories/coding/labs/stack", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateCodingLogic(payload?: {
    cond_a?: boolean;
    cond_b?: boolean;
    cond_c?: boolean;
    op_mode?: "and_guard" | "or_fallback" | "demorgan_not" | "nested_elif";
  }): Promise<import("./types").CodingLogicResult> {
    if (IS_STANDALONE) return offlineStore.evaluateCodingLogicOffline(payload);
    return apiJson("/api/factories/coding/labs/logic", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateCodingCollections(payload?: {
    structure?: "array" | "hashmap" | "linked_list";
    size_n?: number;
    lookup_mode?: "by_index" | "by_value_search" | "insert_front" | "key_lookup";
  }): Promise<import("./types").CodingCollectionResult> {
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
  async getGeoscienceCurriculum(): Promise<import("./types").GeoscienceCurriculum> {
    if (IS_STANDALONE) return offlineStore.getGeoscienceCurriculum();
    return apiJson("/api/factories/geoscience/curriculum");
  },

  async evaluateGeosciencePlates(payload?: {
    boundary_type?: "convergent_subduction" | "convergent_collision" | "divergent_ridge" | "transform_fault";
    speed_cm_yr?: number;
    age_myr?: number;
  }): Promise<import("./types").GeosciencePlateResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeosciencePlatesOffline(payload);
    return apiJson("/api/factories/geoscience/labs/plates", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeoscienceSeismic(payload?: {
    epicenter_km?: number;
    magnitude_mw?: number;
    core_angle_deg?: number;
  }): Promise<import("./types").GeoscienceSeismicResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeoscienceSeismicOffline(payload);
    return apiJson("/api/factories/geoscience/labs/seismic", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeoscienceAtmosphere(payload?: {
    latitude_deg?: number;
    wind_speed_ms?: number;
    mountain_height_km?: number;
    sea_temp_c?: number;
  }): Promise<import("./types").GeoscienceAtmosphereResult> {
    if (IS_STANDALONE) return offlineStore.evaluateGeoscienceAtmosphereOffline(payload);
    return apiJson("/api/factories/geoscience/labs/atmosphere", { method: "POST", body: JSON.stringify(payload ?? {}) });
  },

  async evaluateGeoscienceClimate(payload?: {
    co2_ppm?: number;
    albedo?: number;
    freshwater_melt?: number;
  }): Promise<import("./types").GeoscienceClimateResult> {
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
  async getPchemCurriculum(): Promise<import("./types").PchemCurriculum> {
    if (IS_STANDALONE) return offlineStore.getPchemCurriculum();
    return apiJson("/api/factories/pchem/curriculum");
  },
  async analyzePchemStatMech(payload: {
    molecule_id?: string;
    temp_k?: number;
    pressure_atm?: number;
    activation_dh_kj?: number;
    activation_ds_j?: number;
  }): Promise<import("./types").PchemStatMechResult> {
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
  }): Promise<import("./types").PchemQuantumMoResult> {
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
  }): Promise<import("./types").PchemPhaseDynamicsResult> {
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
  async getInorgCurriculum(): Promise<import("./types").InorgCurriculum> {
    if (IS_STANDALONE) return offlineStore.getInorgCurriculum();
    return apiJson("/api/factories/inorg/curriculum");
  },
  async analyzeInorgSymmetry(payload: { molecule_id?: string }): Promise<import("./types").InorgSymmetryResult> {
    if (IS_STANDALONE) return offlineStore.analyzeInorgSymmetryOffline();
    return apiJson("/api/factories/inorg/analyze/symmetry", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeInorgCft(payload: {
    d_electrons?: number;
    geometry?: "octahedral" | "tetrahedral" | "square_planar";
    ligand_id?: string;
    pairing_p_cm1?: number;
  }): Promise<import("./types").InorgCftResult> {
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
  }): Promise<import("./types").InorgOrganometResult> {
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
  async getAnalytCurriculum(): Promise<import("./types").AnalytCurriculum> {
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
  }): Promise<import("./types").AnalytSpecResult> {
    if (IS_STANDALONE) return offlineStore.analyzeAnalytSpecOffline(payload);
    return apiJson("/api/factories/analyt/analyze/spec", { method: "POST", body: JSON.stringify(payload) });
  },
  async analyzeAnalytChromatography(payload: {
    column_id?: string;
    flow_rate?: number;
    length_mm?: number;
    alpha?: number;
    k2?: number;
  }): Promise<import("./types").AnalytChromResult> {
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
  }): Promise<import("./types").AnalytElectroCalibResult> {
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
  async getChemQualCurriculum(): Promise<import("./types").ChemQualCurriculum> {
    if (IS_STANDALONE) return offlineStore.getChemQualCurriculum();
    return apiJson("/api/factories/chemqual/curriculum");
  },
  async getChemQualReadiness(): Promise<import("./types").ChemQualReadinessResponse> {
    if (IS_STANDALONE) return offlineStore.getChemQualReadinessOffline();
    return apiJson("/api/factories/chemqual/readiness");
  },
  async startChemQualExam(payload: {
    track?: string;
    division_filter?: string;
    target_questions?: number;
  }): Promise<import("./types").ChemQualExamAttempt> {
    if (IS_STANDALONE) return offlineStore.startChemQualExamOffline(payload);
    return apiJson("/api/factories/chemqual/exam/start", { method: "POST", body: JSON.stringify(payload) });
  },
  async answerChemQualQuestion(
    attemptId: number,
    payload: { question_id: string; selected_index: number }
  ): Promise<{
    attempt: import("./types").ChemQualExamAttempt;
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
  async completeChemQualExam(attemptId: number): Promise<import("./types").ChemQualExamAttempt> {
    if (IS_STANDALONE) return offlineStore.startChemQualExamOffline({});
    return apiJson(`/api/factories/chemqual/exam/${attemptId}/complete`, { method: "POST" });
  },
  async evaluateChemQualOral(payload: {
    case_id: string;
    response_text: string;
    use_ai?: boolean;
  }): Promise<import("./types").ChemQualOralResult> {
    if (IS_STANDALONE) return offlineStore.evaluateChemQualOralOffline(payload);
    return apiJson("/api/factories/chemqual/oral/evaluate", { method: "POST", body: JSON.stringify(payload) });
  },
  async checkChemQualChalkTalk(payload: {
    drill_id: string;
    selected_index: number;
  }): Promise<import("./types").ChemQualChalkResult> {
    if (IS_STANDALONE) return offlineStore.checkChemQualChalkTalkOffline(payload);
    return apiJson("/api/factories/chemqual/chalk-talk/check", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Video Studio ──
  async listVideos(params?: {
    factory_id?: string;
    context_key?: string;
    kind?: string;
    q?: string;
  }): Promise<import("./types").VideoListResponse> {
    if (IS_STANDALONE) return offlineStore.listVideosOffline(params);
    const qs = new URLSearchParams();
    if (params?.factory_id) qs.set("factory_id", params.factory_id);
    if (params?.context_key) qs.set("context_key", params.context_key);
    if (params?.kind) qs.set("kind", params.kind);
    if (params?.q) qs.set("q", params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiJson(`/api/videos${suffix}`);
  },
  async getVideo(videoId: number): Promise<import("./types").StudioVideoItem> {
    if (IS_STANDALONE) return offlineStore.getVideoOffline(videoId);
    return apiJson(`/api/videos/${videoId}`);
  },
  async listCuratedVideos(factoryId?: string): Promise<import("./types").CuratedVideoCatalogResponse> {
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
    installed: import("./types").StudioVideoItem[];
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
  }): Promise<import("./types").StudioVideoItem> {
    if (IS_STANDALONE) return offlineStore.addYoutubeVideoOffline(payload);
    return apiJson("/api/videos/youtube", { method: "POST", body: JSON.stringify(payload) });
  },
  async updateVideo(
    videoId: number,
    payload: {
      title?: string;
      description?: string;
      start_seconds?: number;
      bookmarks?: import("./types").VideoBookmark[];
      storyboard?: Partial<import("./types").ExplainerStoryboard>;
      youtube_meta?: Partial<import("./types").YouTubeUploadMeta>;
    }
  ): Promise<import("./types").StudioVideoItem> {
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
  ): Promise<import("./types").StudioVideoItem> {
    if (IS_STANDALONE) return offlineStore.addVideoBookmarkOffline(videoId, payload);
    return apiJson(`/api/videos/${videoId}/bookmarks`, { method: "POST", body: JSON.stringify(payload) });
  },
  async deleteVideoBookmark(videoId: number, bookmarkId: string): Promise<import("./types").StudioVideoItem> {
    if (IS_STANDALONE) return offlineStore.deleteVideoBookmarkOffline(videoId, bookmarkId);
    return apiJson(`/api/videos/${videoId}/bookmarks/${encodeURIComponent(bookmarkId)}`, { method: "DELETE" });
  },
  async studyYoutubeVideo(
    videoId: number,
    payload: { focus_prompt?: string; force_refresh?: boolean } = {}
  ): Promise<import("./types").StudioVideoItem> {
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
  ): Promise<{ video_id: number; note: import("./types").CodexNoteItem }> {
    if (IS_STANDALONE) throw new Error("Promoting video notes to Codex requires the local CogWorks server.");
    return apiJson(`/api/videos/${videoId}/promote-codex`, { method: "POST", body: JSON.stringify(payload) });
  },
  async mintVideoSrsCards(
    videoId: number,
    payload: {
      unit_id?: string;
      cards?: import("./types").VideoStudyFlashcard[];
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
  }): Promise<import("./types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("Explainer drafting requires the local CogWorks server.");
    return apiJson("/api/videos/explainer/draft", { method: "POST", body: JSON.stringify(payload) });
  },
  async narrateExplainerVideo(videoId: number): Promise<import("./types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("Gemini TTS narration requires the local CogWorks server.");
    return apiJson(`/api/videos/${videoId}/explainer/narrate`, { method: "POST" });
  },
  async renderExplainerVideo(videoId: number, sync = false): Promise<import("./types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("MP4 rendering requires the local CogWorks server.");
    return apiJson(`/api/videos/${videoId}/explainer/render`, {
      method: "POST",
      body: JSON.stringify({ sync }),
    });
  },
  async generateOmniClip(payload: {
    factory_id?: string;
    context_key?: string;
    context_title?: string;
    title: string;
    prompt: string;
    duration_sec?: number;
    resolution?: string;
    aspect_ratio?: string;
    confirm: boolean;
  }): Promise<import("./types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("Gemini Omni video generation requires the local CogWorks server.");
    return apiJson("/api/videos/omni/generate", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Scoop Publishing Studio ──
  async listScoopIssues(summary = false): Promise<import("./types").ScoopIssuesResponse> {
    if (IS_STANDALONE) return offlineStore.listScoopIssuesOffline();
    return apiJson(summary ? "/api/factories/scoop/issues?summary=true" : "/api/factories/scoop/issues");
  },
  async createScoopIssue(payload: {
    masthead?: string;
    tagline?: string;
    issue_label?: string;
    publish_date?: string;
    format_style?: "newspaper" | "magazine" | "newsletter";
    paper_theme?: "newsprint" | "cream" | "dark";
    accent_color?: string;
    font_scale?: "compact" | "standard" | "large";
  }): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.createScoopIssueOffline(payload);
    return apiJson("/api/factories/scoop/issues", { method: "POST", body: JSON.stringify(payload) });
  },
  async getScoopIssue(
    issueId: number,
    opts?: { summaryBodies?: boolean; hydrateSectionId?: number | "unassigned" | null }
  ): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.getScoopIssueOffline(issueId);
    const qs = new URLSearchParams();
    if (opts?.summaryBodies) qs.set("summary_bodies", "true");
    if (opts?.hydrateSectionId !== undefined && opts?.hydrateSectionId !== null) {
      qs.set("hydrate_section_id", String(opts.hydrateSectionId));
    }
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiJson(`/api/factories/scoop/issues/${issueId}${suffix}`);
  },
  async getScoopStory(storyId: number): Promise<import("./types").ScoopStory> {
    if (IS_STANDALONE) return offlineStore.getScoopStoryOffline(storyId);
    return apiJson(`/api/factories/scoop/stories/${storyId}`);
  },
  async createScoopSection(
    issueId: number,
    payload: {
      title: string;
      kicker?: string;
      subtitle?: string;
      accent_color?: string;
      target_pages?: number;
      start_on_recto?: boolean;
    }
  ): Promise<{ issue: import("./types").ScoopIssue; section: import("./types").ScoopSection }> {
    if (IS_STANDALONE) return offlineStore.createScoopSectionOffline(issueId, payload);
    return apiJson(`/api/factories/scoop/issues/${issueId}/sections`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async updateScoopSection(
    sectionId: number,
    payload: {
      title?: string;
      kicker?: string;
      subtitle?: string;
      accent_color?: string;
      target_pages?: number;
      start_on_recto?: boolean;
    }
  ): Promise<{ issue: import("./types").ScoopIssue; section: import("./types").ScoopSection }> {
    if (IS_STANDALONE) throw new Error("Section editing requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/sections/${sectionId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async deleteScoopSection(sectionId: number): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.deleteScoopSectionOffline(sectionId);
    return apiJson(`/api/factories/scoop/sections/${sectionId}`, { method: "DELETE" });
  },
  async reorderScoopSections(issueId: number, sectionIds: number[]): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.reorderScoopSectionsOffline(issueId, sectionIds);
    return apiJson(`/api/factories/scoop/issues/${issueId}/sections/reorder`, {
      method: "POST",
      body: JSON.stringify({ section_ids: sectionIds }),
    });
  },
  async updateScoopIssue(
    issueId: number,
    payload: {
      masthead?: string;
      tagline?: string;
      issue_label?: string;
      publish_date?: string;
      format_style?: "newspaper" | "magazine" | "newsletter";
      paper_theme?: "newsprint" | "cream" | "dark";
      accent_color?: string;
      font_scale?: "compact" | "standard" | "large";
      editors_letter?: string;
      colophon?: string;
      cover_page_enabled?: boolean;
      cover_teasers?: import("./types").ScoopCoverTeaser[];
      sidebar_widgets?: import("./types").ScoopSidebarWidget[];
    }
  ): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.updateScoopIssueOffline(issueId, payload);
    return apiJson(`/api/factories/scoop/issues/${issueId}`, { method: "PATCH", body: JSON.stringify(payload) });
  },
  async uploadScoopIssueLogo(issueId: number, file: File): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Masthead logo upload requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/logo`, { method: "POST", body: fd });
    if (!resp.ok) throw new Error(`Logo upload failed (HTTP ${resp.status})`);
    return (await resp.json()) as import("./types").ScoopIssue;
  },
  async uploadScoopIssueCover(issueId: number, file: File): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Cover image upload requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/cover-image`, { method: "POST", body: fd });
    if (!resp.ok) throw new Error(`Cover upload failed (HTTP ${resp.status})`);
    return (await resp.json()) as import("./types").ScoopIssue;
  },
  async deleteScoopIssueCover(issueId: number): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Cover removal requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/cover-image`, { method: "DELETE" });
  },
  async generateScoopIssueLogo(issueId: number, customPrompt = ""): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Gemini crest generation requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/generate-logo`, {
      method: "POST",
      body: JSON.stringify({ custom_prompt: customPrompt }),
    });
  },
  async deleteScoopIssueLogo(issueId: number): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Deleting logo requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/logo`, { method: "DELETE" });
  },
  async uploadScoopIssueMedia(
    issueId: number,
    files: File[],
    credit = ""
  ): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Media Tray upload requires the local CogWorks server.");
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    fd.append("credit", credit);
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/media`, { method: "POST", body: fd });
    if (!resp.ok) throw new Error(`Media upload failed (HTTP ${resp.status})`);
    return (await resp.json()) as import("./types").ScoopIssue;
  },
  async deleteScoopIssueMedia(issueId: number, assetId: number): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Deleting tray media requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/media/${assetId}`, { method: "DELETE" });
  },
  async applyScoopMediaToStory(storyId: number, assetId: number): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Applying tray media requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/apply-media`, {
      method: "POST",
      body: JSON.stringify({ asset_id: assetId }),
    });
  },
  async insertScoopMediaAsPhotoBox(
    issueId: number,
    assetId: number,
    colSpan = 1
  ): Promise<{ issue: import("./types").ScoopIssue; story: import("./types").ScoopStory }> {
    if (IS_STANDALONE) throw new Error("Inserting Photo Box requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/media/${assetId}/to-photo-box`, {
      method: "POST",
      body: JSON.stringify({ col_span: colSpan }),
    });
  },
  async duplicateScoopIssue(issueId: number): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.duplicateScoopIssueOffline(issueId);
    return apiJson(`/api/factories/scoop/issues/${issueId}/duplicate`, { method: "POST" });
  },
  async deleteScoopIssue(issueId: number): Promise<{ ok: boolean; deleted_id: number }> {
    if (IS_STANDALONE) return offlineStore.deleteScoopIssueOffline(issueId);
    return apiJson(`/api/factories/scoop/issues/${issueId}`, { method: "DELETE" });
  },
  async listScoopInkwellCandidates(params?: {
    assignment_id?: number;
    q?: string;
  }): Promise<{ assignments: import("./types").ScoopInkwellAssignment[]; submissions: import("./types").ScoopInkwellCandidate[] }> {
    if (IS_STANDALONE) return { assignments: [], submissions: [] };
    const qs = new URLSearchParams();
    if (params?.assignment_id !== undefined) qs.set("assignment_id", String(params.assignment_id));
    if (params?.q) qs.set("q", params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiJson(`/api/factories/scoop/inkwell/candidates${suffix}`);
  },
  async importScoopFromInkwell(
    issueId: number,
    payload: { submission_ids: number[]; slot?: string; kicker?: string; clean_headers?: boolean; section_id?: number | null }
  ): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Inkwell SQLite import requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/stories/from-inkwell`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async importScoopBulkDocuments(
    issueId: number,
    files: File[],
    opts?: {
      splitMode?: "auto" | "single" | "h1" | "h2";
      createSectionsFromFiles?: boolean;
      sectionId?: number | null;
      byline?: string;
      cleanHeaders?: boolean;
    }
  ): Promise<{ issue: import("./types").ScoopIssue; imported_stories: number; created_sections: number; skipped_files: string[] }> {
    if (IS_STANDALONE) throw new Error("Bulk document import requires the local CogWorks server.");
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    fd.append("split_mode", opts?.splitMode ?? "auto");
    fd.append("create_sections_from_files", opts?.createSectionsFromFiles ? "true" : "false");
    if (opts?.sectionId !== undefined && opts?.sectionId !== null) {
      fd.append("section_id", String(opts.sectionId));
    }
    fd.append("byline", opts?.byline ?? "Staff Writer");
    fd.append("clean_headers", opts?.cleanHeaders === false ? "false" : "true");
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/documents/import-bulk`, {
      method: "POST",
      body: fd,
    });
    if (!resp.ok) {
      let detail = `Bulk import failed (HTTP ${resp.status})`;
      try {
        const j = await resp.json();
        if (j?.detail) detail = String(j.detail);
      } catch {
        // ignore
      }
      throw new Error(detail);
    }
    return (await resp.json()) as {
      issue: import("./types").ScoopIssue;
      imported_stories: number;
      created_sections: number;
      skipped_files: string[];
    };
  },
  async createScoopStory(
    issueId: number,
    payload: {
      slot?: string;
      section_id?: number | null;
      editorial_status?: import("./types").ScoopEditorialStatus;
      target_pages?: number;
      kicker?: string;
      headline: string;
      subhead?: string;
      byline?: string;
      dateline?: string;
      pull_quote?: string;
      body: string;
    }
  ): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.createScoopStoryOffline(issueId, payload);
    return apiJson(`/api/factories/scoop/issues/${issueId}/stories`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async uploadScoopTextStory(
    issueId: number,
    file: File,
    byline = "Guest Contributor",
    cleanHeaders = true
  ): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Document/Photo import requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    const resp = await fetch(
      `/api/factories/scoop/issues/${issueId}/stories/upload-text?byline=${encodeURIComponent(byline)}&clean_headers=${cleanHeaders ? "true" : "false"}`,
      {
        method: "POST",
        body: fd,
      }
    );
    if (!resp.ok) {
      let detail = `Upload failed (HTTP ${resp.status})`;
      try {
        const errJson = (await resp.json()) as { detail?: string };
        if (errJson?.detail) detail = errJson.detail;
      } catch {
        // ignore parse errors
      }
      throw new Error(detail);
    }
    return (await resp.json()) as import("./types").ScoopIssue;
  },
  async updateScoopStory(
    storyId: number,
    payload: {
      slot?: string;
      kicker?: string;
      headline?: string;
      subhead?: string;
      byline?: string;
      dateline?: string;
      pull_quote?: string;
      body?: string;
      image_layout?: "banner" | "float_left" | "float_right" | "bottom";
      image_caption?: string;
      image_credit?: string;
      image_fit?: "cover" | "contain";
      image_position?: "top" | "center" | "bottom";
      image_height?: number;
      col_span?: number;
      text_columns?: number;
      box_height?: number;
      page_break_before?: boolean;
      section_id?: number | null;
      clear_section?: boolean;
      editorial_status?: import("./types").ScoopEditorialStatus;
      target_pages?: number;
    }
  ): Promise<import("./types").ScoopStory> {
    if (IS_STANDALONE) return offlineStore.updateScoopStoryOffline(storyId, payload);
    return apiJson(`/api/factories/scoop/stories/${storyId}`, { method: "PATCH", body: JSON.stringify(payload) });
  },
  async reorderScoopStories(issueId: number, storyIds: number[]): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.reorderScoopStoriesOffline(issueId, storyIds);
    return apiJson(`/api/factories/scoop/issues/${issueId}/reorder`, {
      method: "POST",
      body: JSON.stringify({ story_ids: storyIds }),
    });
  },
  async autoLayoutScoopIssue(
    issueId: number,
    keepCurrentLead = true
  ): Promise<import("./types").ScoopAutoLayoutResponse> {
    if (IS_STANDALONE) throw new Error("Auto-Layout requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/auto-layout`, {
      method: "POST",
      body: JSON.stringify({ keep_current_lead: keepCurrentLead }),
    });
  },
  async restoreScoopLayout(
    issueId: number,
    stories: import("./types").ScoopLayoutSnapshotItem[]
  ): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Restoring layout requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/restore-layout`, {
      method: "POST",
      body: JSON.stringify({ stories }),
    });
  },
  async deleteScoopStory(storyId: number): Promise<{ ok: boolean }> {
    if (IS_STANDALONE) return offlineStore.deleteScoopStoryOffline(storyId);
    return apiJson(`/api/factories/scoop/stories/${storyId}`, { method: "DELETE" });
  },
  async uploadScoopStoryImage(storyId: number, file: File, caption = ""): Promise<import("./types").ScoopStory> {
    if (IS_STANDALONE) throw new Error("Image upload requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    const resp = await fetch(
      `/api/factories/scoop/stories/${storyId}/image?caption=${encodeURIComponent(caption)}`,
      { method: "POST", body: fd }
    );
    if (!resp.ok) throw new Error(`Image upload failed (HTTP ${resp.status})`);
    return (await resp.json()) as import("./types").ScoopStory;
  },
  async generateScoopStoryArt(
    storyId: number,
    payload: { custom_prompt?: string; style_hint?: string; caption?: string } = {}
  ): Promise<import("./types").ScoopStory> {
    if (IS_STANDALONE) throw new Error("Gemini illustration requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/generate-art`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async deleteScoopStoryImage(storyId: number): Promise<import("./types").ScoopStory> {
    if (IS_STANDALONE) throw new Error("Deleting cached image requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/image`, { method: "DELETE" });
  },
  async insertScoopPhotoBox(
    issueId: number,
    file: File,
    opts: { caption?: string; credit?: string; kicker?: string; col_span?: number } = {}
  ): Promise<{ issue: import("./types").ScoopIssue; story: import("./types").ScoopStory }> {
    if (IS_STANDALONE) throw new Error("Inserting a photo requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("caption", opts.caption ?? "");
    fd.append("credit", opts.credit ?? "");
    fd.append("kicker", opts.kicker ?? "PHOTO");
    fd.append("col_span", String(opts.col_span ?? 1));
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/stories/insert-photo`, {
      method: "POST",
      body: fd,
    });
    if (!resp.ok) {
      let detail = `Photo upload failed (HTTP ${resp.status})`;
      try {
        const j = await resp.json();
        if (j?.detail) detail = String(j.detail);
      } catch {
        // ignore parse failure
      }
      throw new Error(detail);
    }
    return (await resp.json()) as { issue: import("./types").ScoopIssue; story: import("./types").ScoopStory };
  },
  async insertScoopPhotoArtBox(
    issueId: number,
    payload: { kicker?: string; caption?: string; credit?: string; custom_prompt: string; col_span?: number }
  ): Promise<{ issue: import("./types").ScoopIssue; story: import("./types").ScoopStory }> {
    if (IS_STANDALONE) throw new Error("Gemini illustration requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/stories/insert-photo-ai`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async transferScoopStoryImage(
    storyId: number,
    targetStoryId: number,
    mode: "move" | "copy" | "swap" = "move"
  ): Promise<import("./types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Moving or copying photos requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/transfer-image`, {
      method: "POST",
      body: JSON.stringify({ target_story_id: targetStoryId, mode }),
    });
  },
  async detachScoopStoryImage(
    storyId: number,
    keepOriginal = false
  ): Promise<{ issue: import("./types").ScoopIssue; story: import("./types").ScoopStory }> {
    if (IS_STANDALONE) throw new Error("Detaching a photo requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/detach-image`, {
      method: "POST",
      body: JSON.stringify({ keep_original: keepOriginal }),
    });
  },
  async aiPolishScoopStory(
    storyId: number,
    payload: { mode?: "headline_pack" | "copy_edit"; apply?: boolean } = {}
  ): Promise<import("./types").ScoopAiPolishResponse> {
    if (IS_STANDALONE) throw new Error("AI Managing Editor requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/ai-polish`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async aiDraftScoopStory(
    issueId: number,
    payload: {
      headline: string;
      target_words?: number;
      slot?: string;
      kicker?: string;
      subhead?: string;
      angle_notes?: string;
    }
  ): Promise<import("./types").ScoopAiStoryDraftResponse> {
    if (IS_STANDALONE) throw new Error("AI Story Writer requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/stories/ai-draft`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async aiDraftScoopEditorsLetter(issueId: number): Promise<{ issue: import("./types").ScoopIssue; model_used: string }> {
    if (IS_STANDALONE) throw new Error("AI Managing Editor requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/ai-editors-letter`, { method: "POST" });
  },
  async exportScoopMarkdown(issueId: number): Promise<{ filename: string; markdown: string }> {
    if (IS_STANDALONE) return offlineStore.exportScoopMarkdownOffline(issueId);
    return apiJson(`/api/factories/scoop/issues/${issueId}/export/markdown`);
  },
  async exportScoopEmailHtml(issueId: number): Promise<{ filename: string; html: string }> {
    if (IS_STANDALONE) return offlineStore.exportScoopEmailHtmlOffline(issueId);
    return apiJson(`/api/factories/scoop/issues/${issueId}/export/email-html`);
  },
  async createScoopVideoBriefing(
    issueId: number,
    payload: { voice?: string; target_slides?: number } = {}
  ): Promise<import("./types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("Video Briefing generation requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/video-briefing`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
