import { IS_STANDALONE, apiJson, downscaleLargeImageIfNeeded } from "./client";
import { offlineStore } from "../../standalone/offlineStore";
import type { AudioBriefingResponse, CodexNoteItem, ConceptBridgeSynthesis, CustomDrillQuestion, DecisionCase, DecisionEvResult, DeepDiveDossier, DistillerBrief, MathAnalyzeResponse, MathLabPlotResult, MathLabPreset, ThinkingPipelineDossier, MathLabWorksheet, MathNarrateResponse, RiemannPrimeResponse, RiemannZetaResponse, RubricGradeResult, SavedTutorDiscussion, ServerActionResponse, ServerHealthResponse, ServerLogsResponse, ServerStatusResponse, TutorChatMessage } from "../types";

export const part03Api = {
  async critiqueSketch(payload: {
    factory_id: string;
    context_key?: string;
    topic: string;
    prompt: string;
    image_data_url: string;
    reveal_answer?: boolean;
  }): Promise<{ reply: string; model_used: string }> {
    if (IS_STANDALONE) {
      return offlineStore.critiqueSketchLiveOrOffline(payload);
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
      return offlineStore.generateAudioBriefingLiveOrOffline(payload);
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
    if (IS_STANDALONE) return offlineStore.gradeRubricLiveOrOffline(payload);
    return apiJson("/api/ai/grade-answer", { method: "POST", body: JSON.stringify(payload) });
  },
  async generateDrill(payload: { factory_id: string; unit_title: string; topic: string; difficulty?: string }): Promise<CustomDrillQuestion> {
    if (IS_STANDALONE) return offlineStore.generateDrillOffline(payload.unit_title, payload.topic);
    return apiJson("/api/ai/generate-drill", { method: "POST", body: JSON.stringify(payload) });
  },
  async explainConcept(payload: { factory_id: string; term: string; context_text?: string }): Promise<{ term: string; explanation: string; model_used: string }> {
    if (IS_STANDALONE) return offlineStore.explainConceptLiveOrOffline(payload);
    return apiJson("/api/ai/explain", { method: "POST", body: JSON.stringify(payload) });
  },
  async testByokGeminiKey(apiKey: string, model: string): Promise<{ ok: boolean; message: string }> {
    if (IS_STANDALONE) return offlineStore.testByokGeminiKey(apiKey, model);
    return { ok: true, message: "Backend server mode uses SQLite-configured AI routing." };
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
      journal?: import("../types").DecisionJournal;
      ev_model?: import("../types").DecisionEvModel;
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
    if (IS_STANDALONE) throw new Error("Thinking Pipelines require the live CogWorks backend.");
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
    if (IS_STANDALONE) throw new Error("Thinking Pipelines require the live CogWorks backend.");
    return apiJson(`/api/factories/decision/pipelines/${dossierId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async synthesizeThinkingPipeline(dossierId: number, lens = "all"): Promise<ThinkingPipelineDossier> {
    if (IS_STANDALONE) throw new Error("Thinking Pipelines require the live CogWorks backend.");
    return apiJson(`/api/factories/decision/pipelines/${dossierId}/synthesize`, {
      method: "POST",
      body: JSON.stringify({ lens }),
    });
  },
  async sendPipelineToScoop(
    dossierId: number,
    issueId?: number
  ): Promise<{ ok: boolean; issue_id: number; story_id: number; headline: string; masthead: string }> {
    if (IS_STANDALONE) throw new Error("Thinking Pipelines require the live CogWorks backend.");
    return apiJson(`/api/factories/decision/pipelines/${dossierId}/send-scoop`, {
      method: "POST",
      body: JSON.stringify({ issue_id: issueId ?? null }),
    });
  },
  async sendPipelineToInkwell(
    dossierId: number
  ): Promise<{ ok: boolean; submission_id: number; title: string; rubric_name: string }> {
    if (IS_STANDALONE) throw new Error("Thinking Pipelines require the live CogWorks backend.");
    return apiJson(`/api/factories/decision/pipelines/${dossierId}/send-inkwell`, {
      method: "POST",
    });
  },
  async deleteThinkingPipeline(dossierId: number): Promise<void> {
    if (IS_STANDALONE) throw new Error("Thinking Pipelines require the live CogWorks backend.");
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
    personas: import("../types").FeynmanPersona[];
    concept_prompts: import("../types").FeynmanConceptPrompt[];
  }> {
    if (IS_STANDALONE) return offlineStore.getFeynmanMetaOffline();
    return apiJson("/api/factories/feynman/meta");
  },
  async listFeynmanSessions(): Promise<import("../types").FeynmanSession[]> {
    if (IS_STANDALONE) return offlineStore.listFeynmanSessionsOffline();
    const res = await apiJson<{ sessions: import("../types").FeynmanSession[] }>("/api/factories/feynman/sessions");
    return res.sessions || [];
  },
  async auditFeynmanTeachback(payload: {
    concept_title: string;
    explanation: string;
    audience_persona?: string;
    source_factory_id?: string;
    session_id?: number | null;
  }): Promise<import("../types").FeynmanSession> {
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
    session: import("../types").FeynmanSession;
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
    session: import("../types").FeynmanSession;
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
    session: import("../types").FeynmanSession;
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
    if (IS_STANDALONE) return offlineStore.generateCodexDeepDiveLiveOrOffline(payload);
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
      return offlineStore.distillCodexMaterialLiveOrOffline(payload);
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
    if (IS_STANDALONE) return offlineStore.synthesizeConceptBridgeLiveOrOffline(payload);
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
  async getMcatCurriculum(): Promise<import("../types").McatCurriculum> {
    if (IS_STANDALONE) return offlineStore.getMcatCurriculum();
    return apiJson("/api/factories/mcat/curriculum");
  },
  async getMcatReadiness(): Promise<import("../types").McatReadinessResponse> {
    if (IS_STANDALONE) return offlineStore.getMcatReadiness();
    return apiJson("/api/factories/mcat/readiness");
  },
  async startMcatExam(mode: "full_mix" | "section_drill" | "cars_sprint", section_filter = ""): Promise<import("../types").McatExamAttempt> {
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
    attempt: import("../types").McatExamAttempt;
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
  }): Promise<import("../types").McatBiochemLabResult> {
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
  }): Promise<import("../types").McatKineticsPhysioResult> {
    if (IS_STANDALONE) return offlineStore.analyzeMcatKineticsPhysioOffline();
    return apiJson("/api/factories/mcat/labs/kinetics-physio", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
