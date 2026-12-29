import { IS_STANDALONE, apiJson, downscaleLargeImageIfNeeded } from "./client";
import { offlineStore } from "../../standalone/offlineStore";
import type { AgentsCurriculum, AgentsEvalResult, AgentsRagResult, BiochemCurriculum, BiochemKineticsResult, BiochemMoleculeResult, BiochemTranslateResult, CisspAiScenarioResult, CisspCatAnswerResponse, CisspCatAttempt, CisspCurriculum, CisspDilemmaCheckResult, CisspReadinessResponse, CisspRiskBcpResult, CisspSecurityModelResult, CulinaryCurriculum, CulinaryEmulsionResult, CulinaryFlavorResult, CulinaryMaillardResult, CyberCurriculum, DatabaseCompactResponse, GameDesignCurriculum, GameDesignEconomyResult, GameDesignFeelResult, GameEngCurriculum, GameEngNetcodeResult, GameEngPathResult, GameEngProcgenResult, GenChemCurriculum, GenChemEquilibriumResult, GenChemPhaseResult, GenChemTitrationResult, GenChemVseprResult, HashAnalyzeResult, HistoryCleanRequest, HistoryCleanResponse, HistoryExportRequest, HistoryExportResponse, HistorySummaryResponse, InkwellAiCheck, InkwellAssignment, InkwellCurriculum, InkwellInsightsResponse, InkwellLessonPlanResponse, InkwellRubric, InkwellSubmission, JwtInspectResult, LlmAttentionResult, LlmCurriculum, LlmEmbeddingResult, LlmSamplingResult, LlmVramResult, MlBackpropResult, MlBiasVarianceResult, MlCurriculum, MlOptimizerResult, MlThresholdResult, MoleculeAnalysis, OrgoCurriculum, QuantumBlochResult, QuantumCircuitResult, QuantumCurriculum, QuantumTunnelResult, QuantumWaveResult, SneSimulationResult, SuiteInfoResponse, TlsEvaluateResult } from "../types";

export const part01Api = {
  async ensureReady(): Promise<void> {
    if (IS_STANDALONE) await offlineStore.ensureReady();
  },
  async getSuiteInfo(): Promise<SuiteInfoResponse> {
    if (IS_STANDALONE) {
      await offlineStore.ensureReady();
      return offlineStore.getSuiteInfo();
    }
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
  }): Promise<import("../types").OrgoPhysOrgResult> {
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

  async getLinalgCurriculum(): Promise<import("../types").LinalgCurriculum> {
    if (IS_STANDALONE) return offlineStore.getLinalgCurriculum();
    return apiJson("/api/factories/linalg/curriculum");
  },
  async getProbStatsCurriculum(): Promise<import("../types").ProbStatsCurriculum> {
    if (IS_STANDALONE) return offlineStore.getProbStatsCurriculum();
    return apiJson("/api/factories/probstats/curriculum");
  },
  async getNetworkingCurriculum(): Promise<import("../types").NetworkingCurriculum> {
    if (IS_STANDALONE) return offlineStore.getNetworkingCurriculum();
    return apiJson("/api/factories/networking/curriculum");
  },
  async getPhysicsCurriculum(): Promise<import("../types").PhysicsCurriculum> {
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
  }): Promise<import("../types").PhysicsMechanicsResult> {
    if (IS_STANDALONE) return offlineStore.analyzePhysicsMechanicsOffline(payload);
    return apiJson("/api/factories/physics/analyze/mechanics", { method: "POST", body: JSON.stringify(payload) });
  },
};
