import {
  buildObsidianVaultFiles,
  buildZipUint8Array,
  callGeminiBrowser,
  computeElapsedDaysClient,
  computeFsrsNextClient,
  computeNextIntervalsClientWithMode,
  DEFAULT_SRS_SETTINGS,
  getByokGeminiKey,
  maskGeminiKey,
  parseAudioBriefingJson,
  parseCodexDeepDiveJson,
  parseConceptBridgeJson,
  parseRubricGradeJson,
  searchEmbeddedLibrary,
  setByokGeminiKey,
  streamGeminiBrowser,
  testByokGeminiKey,
} from "./standaloneCapabilities";
import { normalizeFormulaToLatex } from "../core/formulaUtils";
import {
  getPlantClosedLoopCoeffs,
  runKalmanSimulation,
  simulatePidTrajectory,
  solveDoubleIntegratorLqr,
  solvePolynomialRoots,
  solveTwoLinkIK,
} from "../factories/control/controlMath";
import {
  buildTopologyGraph,
  computePageRankPower,
  runSitePercolation,
  simulateKuramotoOrder,
  stepIsingLattice,
} from "../factories/networks/networksMath";
import {
  runMcmcSampler,
  simulateActiveInfMaze,
  simulateBanditArena,
  solveCausalDag,
} from "../factories/bayesian/bayesianMath";
import {
  evaluateEulerSurface,
  evaluateHolonomyTransport,
  evaluateKnotInvariants,
  evaluatePersistentHomology,
} from "../factories/topology/topologyMath";
import {
  evaluateBb84Qkd,
  evaluateCircuitEntanglement,
  evaluateGroverSearch,
  evaluateQecSyndrome,
} from "../factories/qcomp/qcompMath";
import {
  evaluateBellmanMdp,
  evaluateCliffTd,
  evaluateMctsPuct,
  evaluateRewardHacking,
} from "../factories/rlworld/rlworldMath";
import {
  evaluateEccEcdh,
  evaluateLweLattice,
  evaluateShamirSharing,
  evaluateZkpProtocol,
} from "../factories/zkcrypto/zkcryptoMath";
import {
  evaluateBraessTraffic,
  evaluatePassiveSolar,
  evaluateSeismicDamper,
  evaluateWarrenTruss,
} from "../factories/architecture/architectureMath";
import {
  evaluateAdaptiveImmunity,
  evaluatePkDosing,
  evaluateReceptorPd,
  evaluateResistanceEvolution,
} from "../factories/pharma/pharmaMath";
import {
  evaluateCameraOptics,
  evaluateColorContrast,
  evaluateGestaltHierarchy,
  evaluateTypographyGrid,
} from "../factories/design/designMath";
import {
  evaluateConic,
  evaluateSpatial3D,
  evaluateTriangle,
  evaluateUnitCircle,
} from "../factories/geometry/geometryMath";
import {
  evaluateBooleanBranch,
  evaluateCallStack,
  evaluateCollectionOps,
  evaluateExecutionTrace,
} from "../factories/coding/codingMath";
import {
  evaluateCarbonThermohaline,
  evaluateCoriolisWeather,
  evaluatePlateTectonics,
  evaluateSeismicWaves,
} from "../factories/geoscience/geoscienceMath";
import type {
  AgentsCurriculum,
  AgentsEvalResult,
  AgentsRagResult,
  AiSettings,
  AiStatusResponse,
  BiochemCurriculum,
  BiochemKineticsResult,
  BiochemMoleculeResult,
  BiochemTranslateResult,
  CisspAiScenarioResult,
  CisspCatAnswerResponse,
  CisspCatAttempt,
  CisspCurriculum,
  CodexNoteItem,
  ConceptBridgeSynthesis,
  CisspDilemmaCheckResult,
  CisspReadinessResponse,
  CisspRiskBcpResult,
  CisspSecurityModelResult,
  CulinaryCurriculum,
  CulinaryEmulsionResult,
  CulinaryFlavorResult,
  CulinaryMaillardResult,
  CustomDrillQuestion,
  CyberCurriculum,
  DecisionCase,
  DecisionEvResult,
  DeepDiveDossier,
  DistillerBrief,
  FactoryInfo,
  FeynmanConceptPrompt,
  FeynmanPersona,
  FeynmanSession,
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
  InkwellAiCheck,
  InkwellAssignment,
  InkwellCurriculum,
  InkwellInsightsResponse,
  InkwellRubric,
  InkwellSubmission,
  JwtInspectResult,
  LlmAttentionResult,
  LlmCurriculum,
  LlmEmbeddingResult,
  LlmSamplingResult,
  LlmVramResult,
  MathAnalyzeResponse,
  MathLabPlotResult,
  MathLabPreset,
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
  SneSimulationResult,
  SrsCard,
  SrsSettings,
  SrsSummary,
  SuiteInfoResponse,
  TlsEvaluateResult,
  TutorChatMessage,
  TutorCitation,
  AudioBriefingResponse,
  LibrarySearchResponse,
  MistakeReplayResponse,
} from "../core/types";

const STORAGE_KEY = "cogworks_standalone_state_v2";

interface OfflineState {
  seed_export_id?: string;
  cards: SrsCard[];
  lab_steps: Record<string, boolean>;
  drills: { id: number; factory_id: string; drill_type: string; topic: string; prompt: string; user_answer: string; score: number; created_at: string }[];
  tutor_history: Record<string, TutorChatMessage[]>;
  saved_tutor_discussions?: SavedTutorDiscussion[];
  inkwell_rubrics: InkwellRubric[];
  inkwell_assignments: InkwellAssignment[];
  inkwell_submissions: InkwellSubmission[];
  cissp_attempts?: CisspCatAttempt[];
  codex_notes?: CodexNoteItem[];
  deepdive_dossiers?: DeepDiveDossier[];
  distiller_briefs?: DistillerBrief[];
  decision_cases?: DecisionCase[];
  mathlab_worksheets?: MathLabWorksheet[];
  feynman_sessions?: FeynmanSession[];
  ai_settings: AiSettings;
  srs_settings?: SrsSettings;
  streak_dates: string[];
}

interface EmbeddedBundle {
  suite: { id: string; name: string; tagline: string; version: string };
  factories: Omit<FactoryInfo, "metrics">[];
  srs_cards?: any[];
  orgo: {
    curriculum: OrgoCurriculum;
    srs_cards: any[];
    molecules_by_smiles: Record<string, MoleculeAnalysis>;
  };
  quantum: { curriculum: QuantumCurriculum };
  cyber: { curriculum: CyberCurriculum };
  ml: { curriculum: MlCurriculum };
  llm: { curriculum: LlmCurriculum };
  agents: { curriculum: AgentsCurriculum };
  genchem: { curriculum: GenChemCurriculum };
  biochem: { curriculum: BiochemCurriculum; molecules_by_smiles: Record<string, BiochemMoleculeResult> };
  culinary: { curriculum: CulinaryCurriculum; molecules_by_smiles: Record<string, CulinaryFlavorResult> };
  inkwell: { curriculum: InkwellCurriculum; builtin_rubrics: InkwellRubric[] };
  cissp: { curriculum: CisspCurriculum; question_bank: any[] };
  gamedesign: { curriculum: GameDesignCurriculum };
  gameeng: { curriculum: GameEngCurriculum };
  linalg: { curriculum: import("../core/types").LinalgCurriculum };
  probstats: { curriculum: import("../core/types").ProbStatsCurriculum };
  networking: { curriculum: import("../core/types").NetworkingCurriculum };
  deepdive?: { riemann_dossier?: any; builtin_dossiers?: any[]; default_zeta?: RiemannZetaResponse; default_primes?: RiemannPrimeResponse };
  distiller?: { title?: string };
  decision?: { starter_case?: any };
  mathlab?: { presets?: MathLabPreset[]; default_2d_plot?: MathLabPlotResult; default_1d_plot?: MathLabPlotResult };
  feynman?: { personas?: FeynmanPersona[]; concept_prompts?: FeynmanConceptPrompt[]; starter_session?: any };
}

let embedded: EmbeddedBundle = {} as EmbeddedBundle;
let seedLoadPromise: Promise<void> | null = null;

export function ensureStandaloneSeedReady(): Promise<void> {
  if (!seedLoadPromise) {
    seedLoadPromise = import("./embeddedData.json").then((mod) => {
      embedded = ((mod as any).default ?? mod) as EmbeddedBundle;
    });
  }
  return seedLoadPromise;
}

function getEffectiveSrsSettings(state: OfflineState): SrsSettings {
  return state.srs_settings && (state.srs_settings.scheduler === "fsrs" || state.srs_settings.scheduler === "sm2")
    ? state.srs_settings
    : { ...DEFAULT_SRS_SETTINGS };
}

function computeNextIntervalsClient(
  card: Pick<SrsCard, "ease_factor" | "interval_days" | "repetitions" | "lapses" | "last_reviewed_at" | "fsrs_stability" | "fsrs_difficulty">,
  settings: SrsSettings = DEFAULT_SRS_SETTINGS
): Record<string, string> {
  return computeNextIntervalsClientWithMode(card, settings);
}

function hydrateDefaultCards(): SrsCard[] {
  const liveSeed = window.__COGWORKS_LIVE_SEED__;
  if (liveSeed?.srs_cards && liveSeed.srs_cards.length > 0) {
    return liveSeed.srs_cards.map((c: any) => ({
      ...c,
      is_due: !c.due_at || new Date(c.due_at).getTime() <= Date.now(),
      next_intervals: computeNextIntervalsClient(c),
    }));
  }
  const sourceCards = embedded.srs_cards || embedded.orgo.srs_cards.map((c: any) => ({ ...c, factory_id: "orgo" }));
  return sourceCards.map((c: any) => ({
    ...c,
    factory_id: c.factory_id || "orgo",
    ease_factor: 2.5,
    interval_days: 0,
    repetitions: 0,
    lapses: 0,
    state: "new",
    is_due: true,
    due_at: new Date().toISOString(),
    last_reviewed_at: null,
    next_intervals: { "1": "10m", "2": "1d", "3": "1d", "4": "4d" },
  }));
}

function loadState(): OfflineState {
  const liveSeed = window.__COGWORKS_LIVE_SEED__;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as OfflineState;
      if (!liveSeed?.export_id || parsed.seed_export_id === liveSeed.export_id) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }

  const initial: OfflineState = {
    seed_export_id: liveSeed?.export_id,
    cards: hydrateDefaultCards(),
    lab_steps: liveSeed?.lab_progress ? { ...liveSeed.lab_progress } : {},
    drills: liveSeed?.drill_attempts ? [...liveSeed.drill_attempts] : [],
    tutor_history: {},
    saved_tutor_discussions: [],
    inkwell_rubrics: [...(embedded.inkwell?.builtin_rubrics || [])],
    inkwell_assignments: [],
    inkwell_submissions: [],
    cissp_attempts: [],
    ai_settings: {
      provider_mode: "hybrid",
      ollama_url: "http://127.0.0.1:11434",
      ollama_model: "gemma4:e4b",
      gemini_model: "gemini-4-hydrogen",
      has_gemini_key: Boolean(getByokGeminiKey()),
      gemini_key_hint: maskGeminiKey(getByokGeminiKey()),
      learning_mode_default: true,
    },
    srs_settings: { ...DEFAULT_SRS_SETTINGS },
    streak_dates: [],
  };
  saveState(initial);
  return initial;
}

function saveState(state: OfflineState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function computeSummary(state: OfflineState, factoryId?: string): SrsSummary {
  const nowMs = Date.now();
  const cards = factoryId ? state.cards.filter((c) => c.factory_id === factoryId) : state.cards;
  let dueNow = 0;
  let newCount = 0;
  let learningCount = 0;
  let masteredCount = 0;
  const byUnit: Record<string, { total: number; due: number; mastered: number }> = {};

  for (const c of cards) {
    const isDue = !c.due_at || new Date(c.due_at).getTime() <= nowMs;
    if (isDue) dueNow += 1;
    if (c.state === "new") newCount += 1;
    else if (c.state === "learning") learningCount += 1;
    const isMastered = c.state === "mastered" || c.interval_days >= 14 || c.repetitions >= 2;
    if (isMastered) masteredCount += 1;

    const bucket = (byUnit[c.unit_id] = byUnit[c.unit_id] || { total: 0, due: 0, mastered: 0 });
    bucket.total += 1;
    if (isDue) bucket.due += 1;
    if (isMastered) bucket.mastered += 1;
  }

  return {
    total_cards: cards.length,
    due_now: dueNow,
    new_count: newCount,
    learning_count: learningCount,
    mastered_count: masteredCount,
    mastery_pct: cards.length > 0 ? Math.round((masteredCount / cards.length) * 1000) / 10 : 0,
    total_reviews: state.streak_dates.length,
    streak_days: state.streak_dates.length > 0 ? 1 : 0,
    by_unit: byUnit,
  };
}

// ── Client-side Quantum math helpers for standalone portable HTML ─────────────
type Cpx = [number, number];
const cAdd = (a: Cpx, b: Cpx): Cpx => [a[0] + b[0], a[1] + b[1]];
const cMul = (a: Cpx, b: Cpx): Cpx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cConj = (a: Cpx): Cpx => [a[0], -a[1]];
const cAbs2 = (a: Cpx): number => a[0] * a[0] + a[1] * a[1];
const cFmt = (a: Cpx): string => {
  const re = Math.abs(a[0]) < 1e-4 ? 0 : a[0];
  const im = Math.abs(a[1]) < 1e-4 ? 0 : a[1];
  if (Math.abs(im) < 1e-4) return re.toFixed(3);
  return `${re.toFixed(3)}${im >= 0 ? "+" : "-"}${Math.abs(im).toFixed(3)}i`;
};

function gateMat(g: string): [Cpx, Cpx, Cpx, Cpx] {
  const s = Math.SQRT1_2;
  switch (g.toUpperCase()) {
    case "X": return [[0, 0], [1, 0], [1, 0], [0, 0]];
    case "Y": return [[0, 0], [0, -1], [0, 1], [0, 0]];
    case "Z": return [[1, 0], [0, 0], [0, 0], [-1, 0]];
    case "H": return [[s, 0], [s, 0], [s, 0], [-s, 0]];
    case "S": return [[1, 0], [0, 0], [0, 0], [0, 1]];
    case "T": return [[1, 0], [0, 0], [0, 0], [s, s]];
    case "RX90": return [[s, 0], [0, -s], [0, -s], [s, 0]];
    case "RY90": return [[s, 0], [-s, 0], [s, 0], [s, 0]];
    default: return [[1, 0], [0, 0], [0, 0], [1, 0]];
  }
}

export const offlineStore = {
  ensureReady(): Promise<void> {
    return ensureStandaloneSeedReady();
  },
  getSrsSettings(): SrsSettings {
    return { ...getEffectiveSrsSettings(loadState()) };
  },
  updateSrsSettings(payload: Partial<SrsSettings>): SrsSettings {
    const state = loadState();
    const prev = getEffectiveSrsSettings(state);
    const next: SrsSettings = {
      scheduler: payload.scheduler === "sm2" ? "sm2" : payload.scheduler === "fsrs" ? "fsrs" : prev.scheduler,
      desired_retention: Math.max(0.8, Math.min(0.97, Number(payload.desired_retention ?? prev.desired_retention))),
    };
    state.srs_settings = next;
    saveState(state);
    return { ...next };
  },
  searchLibraryOffline(
    q: string,
    opts?: { kind?: string; factory_id?: string; limit?: number }
  ): LibrarySearchResponse {
    return searchEmbeddedLibrary(embedded as Record<string, any>, loadState(), q, opts);
  },
  getMistakeReplayOffline(factoryId?: string, limit = 30): MistakeReplayResponse {
    const state = loadState();
    const factories = Array.isArray(embedded.factories) ? embedded.factories : [];
    const nameMap = new Map(factories.map((f) => [f.id, f.name]));
    const drillMistakes = state.drills
      .filter((d) => d.score < 100 && (!factoryId || d.factory_id === factoryId))
      .slice(0, limit)
      .map((d) => ({
        id: d.id,
        factory_id: d.factory_id,
        factory_name: nameMap.get(d.factory_id) || d.factory_id,
        drill_type: d.drill_type,
        topic: d.topic,
        prompt: d.prompt,
        user_answer: d.user_answer,
        score: d.score,
        created_at: d.created_at,
      }));
    const lapsedCards = state.cards
      .filter((c) => c.lapses > 0 && (!factoryId || c.factory_id === factoryId))
      .slice(0, limit);
    return { total: drillMistakes.length + lapsedCards.length, drill_mistakes: drillMistakes, lapsed_cards: lapsedCards };
  },
  getActivityPulseOffline(): { active_factory_ids: string[]; by_factory: Record<string, { notes: number; discussions: number; reviews: number; drills: number; total: number }> } {
    const state = loadState();
    const byFactory: Record<string, { notes: number; discussions: number; reviews: number; drills: number; total: number }> = {};
    const ensure = (fid: string) => (byFactory[fid] = byFactory[fid] || { notes: 0, discussions: 0, reviews: 0, drills: 0, total: 0 });
    for (const n of state.codex_notes || []) { ensure(n.factory_id).notes += 1; }
    for (const d of state.saved_tutor_discussions || []) { ensure(d.factory_id).discussions += 1; }
    for (const c of state.cards || []) { if (c.last_reviewed_at) ensure(c.factory_id).reviews += 1; }
    for (const dr of state.drills || []) { ensure(dr.factory_id).drills += 1; }
    const active: string[] = [];
    for (const [fid, rec] of Object.entries(byFactory)) {
      rec.total = rec.notes + rec.discussions + rec.reviews + rec.drills;
      if (rec.total > 0) active.push(fid);
    }
    return { active_factory_ids: active, by_factory: byFactory };
  },
  downloadObsidianVaultZip(): void {
    const files = buildObsidianVaultFiles(loadState(), embedded as Record<string, any>);
    const zipBytes = buildZipUint8Array(files);
    const blob = new Blob([zipBytes as BlobPart], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cogworks-obsidian-vault.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  async askTutorLiveOrOffline(
    payload: {
      factory_id: string;
      context_key: string;
      topic: string;
      context_text: string;
      message: string;
      reveal_answer?: boolean;
      use_library_search?: boolean;
    },
    callbacks?: {
      onMeta?: (meta: { model_used: string; citations: TutorCitation[] }) => void;
      onDelta?: (text: string) => void;
      onDone?: (done: { reply: string; model_used: string; citations: TutorCitation[] }) => void;
    }
  ): Promise<{ reply: string; model_used: string; citations: TutorCitation[] }> {
    const state = loadState();
    const citations: TutorCitation[] = payload.use_library_search
      ? searchEmbeddedLibrary(embedded as Record<string, any>, state, payload.message, { limit: 4 }).results
      : [];
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      const r = this.getTutorReplyOffline(payload.context_key, payload.topic, payload.context_text, payload.message, Boolean(payload.reveal_answer));
      const done = { reply: r.reply, model_used: r.model_used, citations };
      callbacks?.onMeta?.({ model_used: done.model_used, citations });
      callbacks?.onDelta?.(done.reply);
      callbacks?.onDone?.(done);
      return done;
    }
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const list = (state.tutor_history[payload.context_key] = state.tutor_history[payload.context_key] || []);
    const historySnapshot = [...list];
    const citeBlock = citations.length
      ? `\n\nRelevant CogWorks library passages:\n${citations.map((c, i) => `[${i + 1}] ${c.title} (${c.factory_name}): ${c.snippet}`).join("\n")}\nCite relevant passages inline like [1].`
      : "";
    const systemInstruction = payload.reveal_answer
      ? `You are Athena, the CogWorks Socratic Coach. Give a clear, accurate, direct walkthrough for "${payload.topic}" in studio "${payload.factory_id}". Context: ${payload.context_text}${citeBlock}`
      : `You are Athena, the CogWorks Socratic Coach. Guide the learner with curiosity, intuition, and concise Socratic questions (do not dump the full final answer immediately) for "${payload.topic}" in studio "${payload.factory_id}". Context: ${payload.context_text}${citeBlock}`;
    callbacks?.onMeta?.({ model_used: `byok:${model}`, citations });
    const reply = await streamGeminiBrowser({
      apiKey,
      model,
      systemInstruction,
      history: historySnapshot,
      userMessage: payload.message,
      onDelta: callbacks?.onDelta,
    });
    const finalReply = reply || "No response text returned from Gemini.";
    list.push({ role: "user", content: payload.message });
    list.push({ role: "assistant", content: finalReply, model_used: `byok:${model}`, citations });
    saveState(state);
    const done = { reply: finalReply, model_used: `byok:${model}`, citations };
    callbacks?.onDone?.(done);
    return done;
  },
  async critiqueSketchLiveOrOffline(payload: {
    factory_id: string;
    context_key?: string;
    topic: string;
    prompt: string;
    image_data_url: string;
    reveal_answer?: boolean;
  }): Promise<{ reply: string; model_used: string }> {
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      return {
        reply: `**Athena · Visual Self-Check (${payload.topic} — Browser Mode)**\n\nAdd a Gemini API key in **AI Settings** for live multimodal sketch critique.\n\nQuick self-check: verify labels/units, arrow direction from cause to effect, and one extreme boundary case on your sketch.`,
        model_used: "offline-heuristic",
      };
    }
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const base64 = (payload.image_data_url || "").replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
    const reply = await callGeminiBrowser({
      apiKey,
      model,
      systemInstruction: payload.reveal_answer
        ? `You are Athena inspecting a learner's chalkboard sketch for "${payload.topic}" (${payload.factory_id}). Give clear, specific visual feedback and corrections.`
        : `You are Athena inspecting a learner's chalkboard sketch for "${payload.topic}" (${payload.factory_id}). Highlight what looks right and ask 1–2 targeted Socratic questions about any error or missing label.`,
      parts: [
        { text: payload.prompt || "Review my sketch and check for accuracy, signs, and missing labels." },
        { inline_data: { mime_type: "image/png", data: base64 } },
      ],
    });
    return { reply: reply || "Could not read a critique from Gemini.", model_used: `byok:${model}` };
  },
  async generateAudioBriefingLiveOrOffline(payload: {
    factory_id: string;
    title: string;
    source_text: string;
    focus?: string;
  }): Promise<AudioBriefingResponse> {
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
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
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const raw = await callGeminiBrowser({
      apiKey,
      model,
      responseMimeType: "application/json",
      systemInstruction: "Generate a crisp 6-turn educational podcast dialogue between speakers \"Host\" and \"Athena\". Return JSON: {\"turns\":[{\"speaker\":\"Host\",\"text\":\"...\"},{\"speaker\":\"Athena\",\"text\":\"...\"}]}.",
      parts: [
        {
          text: `Topic: ${payload.title} (${payload.factory_id})\nFocus: ${payload.focus || "core intuition, common misconception, and next experiment"}\nSource:\n${(payload.source_text || "").slice(0, 3500)}`,
        },
      ],
    });
    return {
      factory_id: payload.factory_id,
      title: payload.title,
      model_used: `byok:${model}`,
      turns: parseAudioBriefingJson(raw, payload.title),
    };
  },
  getSuiteInfo(): SuiteInfoResponse {
    const state = loadState();
    const loreSummary = computeSummary(state);
    const factories: FactoryInfo[] = embedded.factories.map((f): FactoryInfo => {
      const wing =
        (f as FactoryInfo).wing ||
        (f.id === "inkwell" || f.id === "scoop"
          ? "press"
          : f.id === "cissp" || f.id === "mcat" || f.id === "deepdive" || f.id === "lsat" || f.id === "chemqual"
          ? "missions"
          : "lore");
      if (f.status !== "active") {
        const emptyMetrics: Record<string, string | number> = {};
        return { ...f, wing, metrics: emptyMetrics };
      }
      if ((wing === "press" || wing === "forge") && f.id === "inkwell") {
        const aiFlagged = state.inkwell_submissions.filter(
          (x) => x.ai_risk_level === "High" || x.ai_risk_level === "Elevated"
        ).length;
        const metrics: Record<string, string | number> = {
          submissions: state.inkwell_submissions.length,
          assignments: state.inkwell_assignments.length,
          rubrics: state.inkwell_rubrics.length,
          ai_flagged: aiFlagged,
        };
        return { ...f, wing, metrics };
      }
      if (wing === "missions" && f.id === "cissp") {
        const attempts = state.cissp_attempts || [];
        const readiness = this.getCisspReadiness();
        const metrics: Record<string, string | number> = {
          domains: 8,
          cat_sessions: attempts.length,
          readiness_score: readiness.readiness_score,
          questions_answered: readiness.total_questions_answered,
        };
        return { ...f, wing, metrics };
      }
      if (wing === "missions" && f.id === "mcat") {
        const readiness = this.getMcatReadiness();
        const metrics: Record<string, string | number> = {
          sections: 4,
          exam_sessions: 0,
          projected_score: readiness.projected_score,
          questions_answered: readiness.total_questions_answered,
        };
        return { ...f, wing, metrics };
      }
      const fSum = computeSummary(state, f.id);
      const labsList =
        f.id === "orgo"
          ? embedded.orgo.curriculum.labs
          : f.id === "quantum"
          ? embedded.quantum.curriculum.labs
          : f.id === "cyber"
          ? embedded.cyber.curriculum.labs
          : f.id === "ml"
          ? embedded.ml.curriculum.labs
          : f.id === "llm"
          ? embedded.llm.curriculum.labs
          : f.id === "gamedesign"
          ? embedded.gamedesign.curriculum.labs
          : f.id === "gameeng"
          ? embedded.gameeng.curriculum.labs
          : embedded.agents.curriculum.labs;
      const prefix =
        f.id === "orgo"
          ? "orgo-"
          : f.id === "quantum"
          ? "q-"
          : f.id === "cyber"
          ? "c-"
          : f.id === "ml"
          ? "ml-"
          : f.id === "llm"
          ? "llm-"
          : f.id === "gamedesign"
          ? "gd-"
          : f.id === "gameeng"
          ? "ge-"
          : "ag-";
      const totalLabSteps = labsList.reduce((acc, l) => acc + l.steps.length, 0);
      const doneSteps = Object.entries(state.lab_steps).filter(([k, v]) => v && k.startsWith(prefix)).length;
      const metrics: Record<string, string | number> = {
        units: 6,
        due_cards: fSum.due_now,
        total_cards: fSum.total_cards,
        mastered_cards: fSum.mastered_count,
        mastery_pct: fSum.mastery_pct,
        lab_steps_done: doneSteps,
        lab_steps_total: totalLabSteps,
        drills_completed: state.drills.filter((d) => d.factory_id === f.id).length,
      };
      return { ...f, wing, metrics };
    });
    return { suite: embedded.suite, summary: loreSummary, factories };
  },

  // ── Orgo ──
  getOrgoCurriculum(): OrgoCurriculum { return embedded.orgo.curriculum; },
  analyzeSmiles(smiles: string): MoleculeAnalysis {
    const clean = smiles.trim();
    const hit = embedded.orgo.molecules_by_smiles[clean] || Object.values(embedded.orgo.molecules_by_smiles).find((m) => m.canonical_smiles === clean);
    if (hit) return hit;
    throw new Error("Offline portable mode includes all 37 pre-rendered curriculum RDKit molecules.");
  },
  simulateSne(substrate: string, reagent: string, solvent: string, temperature: string): SneSimulationResult {
    const scores = { SN2: 0, SN1: 0, E2: 0, E1: 0 };
    const rules: string[] = [];
    if (substrate === "methyl") { scores.SN2 = 100; rules.push("Methyl has no β-H and zero steric hindrance."); }
    else if (substrate === "primary") {
      if (reagent === "bulky_base") { scores.E2 = 90; scores.SN2 = 10; }
      else { scores.SN2 = 90; scores.E2 = 10; }
      rules.push("Unhindered 1° α-carbon favors backside SN2 unless base is bulky.");
    } else if (substrate === "secondary") {
      if (reagent === "bulky_base" || reagent === "strong_nu_strong_base") { scores.E2 = 85; scores.SN2 = 15; }
      else if (reagent === "strong_nu_weak_base") { scores.SN2 = solvent === "aprotic" ? 92 : 76; scores.SN1 = 14; scores.E2 = 100 - scores.SN2 - 14; }
      else { scores.SN1 = temperature === "room" ? 70 : 42; scores.E1 = 100 - scores.SN1; }
      rules.push("2° sits at the crossroads of nucleophile strength, sterics, and solvent.");
    } else {
      if (reagent === "bulky_base" || reagent === "strong_nu_strong_base") { scores.E2 = 98; scores.E1 = 2; }
      else { scores.SN1 = temperature === "room" ? 68 : 32; scores.E1 = 100 - scores.SN1; }
      rules.push("3° blocks backside SN2 (0%).");
    }
    const major = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
    return {
      inputs: { substrate, reagent, solvent, temperature },
      percentages: scores,
      major_pathway: major,
      rate_law: major === "SN2" ? "Rate = k[Sub][Nu]" : major === "E2" ? "Rate = k[Sub][Base]" : "Rate = k[Sub]",
      stereochemistry: major === "SN2" ? "Backside inversion" : major === "E2" ? "Anti-periplanar 180°" : "Planar intermediate",
      regiochemistry: major === "E2" && reagent === "bulky_base" ? "Hofmann" : "Zaitsev / Direct",
      rules,
    };
  },
  checkSpectroscopy(mysteryId: string, candidateId: string) {
    const m = embedded.orgo.curriculum.spectroscopy.find((x) => x.id === mysteryId);
    if (!m) throw new Error("Mystery not found");
    const correct = m.correct_id === candidateId;
    const chosen = m.candidates.find((c) => c.id === candidateId);
    return { correct, chosen_name: chosen?.name || candidateId, correct_id: m.correct_id, walkthrough: correct ? m.walkthrough : m.hints[0] };
  },
  analyzeOrgoPhysOrgOffline(payload?: { mode?: "hammett" | "pericyclic" | "kie_curtin" }): import("../core/types").OrgoPhysOrgResult {
    return {
      mode: payload?.mode || "hammett",
      hammett: {
        reactions: [{ id: "sn1_cumyl", label: "Cumyl Chloride Solvolysis (sigma+)", rho: -4.54 }],
        substituents: [{ id: "p-OMe", label: "p-OMe", sigma: -0.27, sigma_plus: -0.78, sigma_minus: -0.26 }],
        reaction_id: "sn1_cumyl",
        reaction_label: "Cumyl Chloride Solvolysis (sigma+)",
        rho: -4.54,
        sigma_scale: "sigma_plus",
        substituent_id: "p-OMe",
        sigma_value: -0.78,
        log_kx_kh: 3.541,
        kx_kh_ratio: 3476.96,
        charge_sign: "Strong positive benzylic carbocation buildup",
        intuition: "Run live backend for interactive Hammett sigma+/sigma-, Woodward-Hoffmann & KIE plots.",
        plot_points: [],
      },
      pericyclic: {
        reactions: [{ id: "electro_6e", label: "6pi Electrocyclization", pi_electrons: 6 }],
        reaction_id: "electro_6e",
        label: "6pi Electrocyclization (1,3,5-Hexatriene <-> Cyclohexadiene)",
        pi_electrons: 6,
        huckel_class: "4n+2 (Aromatic TS thermally)",
        condition: "thermal",
        mode_result: "Disrotatory Allowed",
        frontier_mo: "Psi3 HOMO (2 nodes)",
        stereochem: "Thermal 6pi ring closure puts trans,trans ends cis.",
        allowed: true,
        explanation: "Run live backend for interactive Woodward-Hoffmann thermal vs UV flipping.",
      },
      kie_curtin: {
        temp_k: 298.15,
        ts_symmetry: "symmetric",
        primary_kie: 6.95,
        secondary_alpha_normal: 1.19,
        secondary_alpha_inverse: 0.84,
        dg_conf_kj: 7.0,
        ddg_ts_kj: 9.0,
        minor_conformer_pct: 5.6,
        minor_path_product_pct: 97.4,
        product_ratio: 37.7,
        kie_note: "Symmetric linear H-transfer maximizes ZPE KIE (~6.9 at 298 K).",
        curtin_note: "Minor conformer produces 97.4% of product when its TS barrier sits 9 kJ/mol lower.",
      },
    };
  },

  // ── Quantum ──
  getQuantumCurriculum(): QuantumCurriculum { return embedded.quantum.curriculum; },
  solveWavefunction(n: number, width_nm: number, mix_n2?: number | null, phase_rad = 0): QuantumWaveResult {
    const e1 = 0.37603 / (width_nm * width_nm);
    const norm = Math.sqrt(2 / width_nm);
    const points: QuantumWaveResult["points"] = [];
    const pts = 101;
    const dx = width_nm / (pts - 1);
    let mX = 0; let mX2 = 0;
    const n2 = mix_n2 && mix_n2 !== n ? mix_n2 : null;
    for (let i = 0; i < pts; i++) {
      const x = i * dx;
      const p1 = norm * Math.sin((n * Math.PI * x) / width_nm);
      let pr = p1; let pi = 0; let prob = p1 * p1;
      if (n2) {
        const p2 = norm * Math.sin((n2 * Math.PI * x) / width_nm);
        pr = Math.SQRT1_2 * (p1 + Math.cos(phase_rad) * p2);
        pi = Math.SQRT1_2 * (Math.sin(phase_rad) * p2);
        prob = pr * pr + pi * pi;
      }
      const w = i === 0 || i === pts - 1 ? 0.5 * dx : dx;
      mX += x * prob * w;
      mX2 += x * x * prob * w;
      points.push({ x: Number(x.toFixed(4)), psi_real: Number(pr.toFixed(4)), psi_imag: Number(pi.toFixed(4)), prob: Number(prob.toFixed(4)) });
    }
    return {
      n,
      mix_n2: n2,
      phase_rad,
      width_nm,
      energy_ev: Number((n * n * e1).toFixed(4)),
      energy_levels: [1, 2, 3, 4, 5, 6].map((k) => ({ n: k, energy_ev: Number((k * k * e1).toFixed(4)) })),
      nodes: n2 ? null : n - 1,
      integral_check: 1.0,
      mean_x_nm: Number(mX.toFixed(4)),
      delta_x_nm: Number(Math.sqrt(Math.max(0, mX2 - mX * mX)).toFixed(4)),
      points,
    };
  },
  solveTunneling(energy_ev: number, barrier_ev: number, width_nm: number): QuantumTunnelResult {
    const kC = 5.12317;
    let kappa = 0; let t = 1; let regime = "threshold";
    if (energy_ev < barrier_ev - 1e-4) {
      kappa = kC * Math.sqrt(barrier_ev - energy_ev);
      const arg = Math.min(50, kappa * width_nm);
      t = 1 / (1 + (barrier_ev * barrier_ev / (4 * energy_ev * (barrier_ev - energy_ev))) * Math.sinh(arg) ** 2);
      regime = "sub_barrier_tunneling";
    } else if (energy_ev > barrier_ev + 1e-4) {
      kappa = kC * Math.sqrt(energy_ev - barrier_ev);
      t = 1 / (1 + (barrier_ev * barrier_ev / (4 * energy_ev * (energy_ev - barrier_ev))) * Math.sin(kappa * width_nm) ** 2);
      regime = "above_barrier_resonance";
    }
    const r = Math.max(0, 1 - t);
    const kOut = kC * Math.sqrt(energy_ev);
    const ampOut = Math.sqrt(Math.max(0.002, t));
    const envelope: { x: number; psi: number }[] = [];
    for (let i = 0; i < 100; i++) {
      const x = -0.7 + (i / 99) * (width_nm + 1.4);
      const psi = x < 0 ? Math.cos(kOut * x) + 0.4 * Math.sqrt(r) * Math.cos(-kOut * x + 0.4) : x <= width_nm ? (energy_ev < barrier_ev ? Math.exp(-Math.min(20, kappa * x)) : Math.cos(kappa * x)) : ampOut * Math.cos(kOut * (x - width_nm));
      envelope.push({ x: Number(x.toFixed(3)), psi: Number(psi.toFixed(4)) });
    }
    return { energy_ev, barrier_ev, width_nm, regime, kappa_nm_inv: Number(kappa.toFixed(3)), transmission: Number(t.toFixed(6)), transmission_pct: Number((t * 100).toFixed(3)), reflection: Number(r.toFixed(6)), reflection_pct: Number((r * 100).toFixed(3)), envelope };
  },
  runBloch(gates: string[], shots = 100): QuantumBlochResult {
    let a: Cpx = [1, 0]; let b: Cpx = [0, 0];
    for (const g of gates) {
      const [u00, u01, u10, u11] = gateMat(g);
      const na = cAdd(cMul(u00, a), cMul(u01, b));
      const nb = cAdd(cMul(u10, a), cMul(u11, b));
      a = na; b = nb;
    }
    const p0 = cAbs2(a); const p1 = cAbs2(b);
    const ab = cMul(cConj(a), b);
    const bx = Number((2 * ab[0]).toFixed(4));
    const by = Number((2 * ab[1]).toFixed(4));
    const bz = Number((p0 - p1).toFixed(4));
    return {
      gates,
      alpha: { real: Number(a[0].toFixed(4)), imag: Number(a[1].toFixed(4)), text: cFmt(a) },
      beta: { real: Number(b[0].toFixed(4)), imag: Number(b[1].toFixed(4)), text: cFmt(b) },
      ket_display: `(${cFmt(a)})|0⟩ + (${cFmt(b)})|1⟩`,
      bloch: { x: bx, y: by, z: bz, theta_deg: Number((Math.acos(Math.max(-1, Math.min(1, bz))) * 180 / Math.PI).toFixed(1)), phi_deg: Number((Math.atan2(by, bx) * 180 / Math.PI).toFixed(1)) },
      probabilities: { "0": Number(p0.toFixed(4)), "1": Number(p1.toFixed(4)) },
      counts: { "0": Math.round(p0 * shots), "1": shots - Math.round(p0 * shots) },
    };
  },
  runCircuit(ops: { gate: string; target: number; control?: number }[], shots = 200): QuantumCircuitResult {
    let st: Cpx[] = [[1, 0], [0, 0], [0, 0], [0, 0]];
    for (const op of ops) {
      const g = op.gate.toUpperCase();
      if (g === "CNOT") {
        st = (op.control ?? 0) === 0 ? [st[0], st[1], st[3], st[2]] : [st[0], st[3], st[2], st[1]];
      } else if (g === "CZ") {
        st = [st[0], st[1], st[2], [-st[3][0], -st[3][1]]];
      } else {
        const [u00, u01, u10, u11] = gateMat(g);
        const nxt: Cpx[] = [[0, 0], [0, 0], [0, 0], [0, 0]];
        if (op.target === 0) {
          for (const q1 of [0, 1]) {
            nxt[q1] = cAdd(cMul(u00, st[q1]), cMul(u01, st[2 + q1]));
            nxt[2 + q1] = cAdd(cMul(u10, st[q1]), cMul(u11, st[2 + q1]));
          }
        } else {
          for (const q0 of [0, 1]) {
            nxt[q0 * 2] = cAdd(cMul(u00, st[q0 * 2]), cMul(u01, st[q0 * 2 + 1]));
            nxt[q0 * 2 + 1] = cAdd(cMul(u10, st[q0 * 2]), cMul(u11, st[q0 * 2 + 1]));
          }
        }
        st = nxt;
      }
    }
    const labels = ["00", "01", "10", "11"];
    const rho00 = cAbs2(st[0]) + cAbs2(st[1]);
    const rho11 = cAbs2(st[2]) + cAbs2(st[3]);
    const rho01 = cAdd(cMul(st[0], cConj(st[2])), cMul(st[1], cConj(st[3])));
    const purity = Number(Math.max(0.5, Math.min(1, rho00 * rho00 + rho11 * rho11 + 2 * cAbs2(rho01))).toFixed(4));
    return {
      ops,
      amplitudes: labels.map((basis, i) => {
        const p = cAbs2(st[i]);
        return { basis, prob: Number(p.toFixed(4)), pct: Number((p * 100).toFixed(1)), real: Number(st[i][0].toFixed(4)), imag: Number(st[i][1].toFixed(4)), text: cFmt(st[i]), phase_deg: Number((Math.atan2(st[i][1], st[i][0]) * 180 / Math.PI).toFixed(1)), shots: Math.round(p * shots) };
      }),
      purity,
      entangled: purity < 0.99,
      classification: purity <= 0.55 ? "Maximally Entangled (Bell)" : purity < 0.99 ? "Partially Entangled" : "Separable Product State",
    };
  },

  // ── Cyber ──
  getCyberCurriculum(): CyberCurriculum { return embedded.cyber.curriculum; },
  inspectJwt(scenario: string): JwtInspectResult {
    const header = { alg: scenario === "alg_none" ? "none" : "HS256", typ: "JWT" };
    const payload = { sub: "usr_1042", email: "analyst@cogworks.local", role: scenario === "alg_none" || scenario === "tampered_role" ? "admin" : "student", exp: scenario === "expired" ? 1600000000 : 1999999999 };
    const enc = (o: any) => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const token = `${enc(header)}.${enc(payload)}.${scenario === "alg_none" ? "" : "offlineDemoHmacSig"}`;
    const valid = scenario === "valid";
    const findings = valid
      ? [{ severity: "PASS", detail: "Strict alg allowlist + valid signature + unexpired token." }]
      : [{ severity: "CRITICAL", detail: `Failed verification for scenario '${scenario}' — reject token on server.` }];
    return { scenario, token, valid, signature_verified: valid, header, payload, findings, remediation: "Enforce explicit algorithm allowlist on server, strong keys, and validate exp." };
  },
  analyzeHash(password: string, salt = "cogworks-salt-01"): HashAnalyzeResult {
    let pool = 0;
    if (/[a-z]/.test(password)) pool += 26;
    if (/[A-Z]/.test(password)) pool += 26;
    if (/[0-9]/.test(password)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(password)) pool += 33;
    const entropy = password ? Number((password.length * Math.log2(Math.max(1, pool))).toFixed(1)) : 0;
    return {
      length: password.length,
      charset_pool: Math.max(1, pool),
      entropy_bits: entropy,
      strength_tier: entropy < 35 ? "Weak (Instant GPU Crack)" : entropy < 60 ? "Moderate" : "Strong Entropy",
      common_dictionary_hit: ["password", "password123", "123456", "admin"].includes(password.toLowerCase()),
      sha256_unsalted: "(run live server for WebCrypto/SHA-256 digest preview)",
      pbkdf2_100k_salted: "(run live server for 100k PBKDF2-HMAC-SHA256 digest)",
      salt_used: salt,
      recommendation: "Use Argon2id or PBKDF2 with a unique random per-user salt.",
    };
  },
  evaluateTls(cfg: { expired_cert: boolean; self_signed: boolean; legacy_tls10: boolean; missing_hsts: boolean }): TlsEvaluateResult {
    let score = 100;
    const issues: TlsEvaluateResult["issues"] = [];
    if (cfg.expired_cert) { score -= 35; issues.push({ control: "X.509 Validity", risk: "HIGH", msg: "Expired cert fails browser trust." }); }
    if (cfg.self_signed) { score -= 40; issues.push({ control: "CA Trust", risk: "CRITICAL", msg: "Self-signed cert allows active MITM impersonation." }); }
    if (cfg.legacy_tls10) { score -= 30; issues.push({ control: "Protocol Floor", risk: "HIGH", msg: "TLS 1.0/1.1 enables downgrade attacks." }); }
    if (cfg.missing_hsts) { score -= 15; issues.push({ control: "HSTS", risk: "MEDIUM", msg: "Initial HTTP hop susceptible to SSL stripping." }); }
    score = Math.max(0, score);
    return { score, grade: score === 100 ? "A+" : score >= 85 ? "A" : score >= 70 ? "B" : score >= 50 ? "C" : "F", forward_secrecy: !cfg.legacy_tls10, issues: issues.length ? issues : [{ control: "TLS 1.3", risk: "OK", msg: "Strong baseline active." }] };
  },
  checkOwasp(challengeId: string, patchIndex: number) {
    const ch = embedded.cyber.curriculum.owasp_challenges.find((x) => x.id === challengeId);
    if (!ch) throw new Error("Challenge not found");
    return { correct: patchIndex === ch.correct_index, correct_index: ch.correct_index, explanation: ch.explanation };
  },
  checkSoc(scenarioId: string, tactic: string, containmentIndex: number) {
    const sc = embedded.cyber.curriculum.soc_scenarios.find((x) => x.id === scenarioId);
    if (!sc) throw new Error("Scenario not found");
    return {
      correct: tactic === sc.correct_tactic && containmentIndex === sc.correct_containment,
      tactic_ok: tactic === sc.correct_tactic,
      contain_ok: containmentIndex === sc.correct_containment,
      correct_tactic: sc.correct_tactic,
      correct_containment: sc.correct_containment,
      debrief: sc.debrief,
    };
  },

  // ── ML Foundations Offline ──
  getMlCurriculum(): MlCurriculum { return embedded.ml.curriculum; },
  simulateMlOptimizer(p: { surface: string; optimizer: string; lr: number; steps?: number; momentum?: number }): MlOptimizerResult {
    const steps = Math.max(5, Math.min(80, p.steps || 35));
    const lr = Math.max(0.005, Math.min(1.5, p.lr || 0.15));
    const beta1 = p.momentum ?? 0.85;
    let x = p.surface === "saddle_point" ? 2.6 : p.surface === "convex_bowl" ? 3.2 : 3.6;
    let y = p.surface === "saddle_point" ? 0.08 : p.surface === "convex_bowl" ? 2.8 : 2.1;
    let vx = 0, vy = 0, mx = 0, my = 0, v2x = 0, v2y = 0, diverged = false;
    const lossFn = (xv: number, yv: number): [number, number, number] => {
      if (p.surface === "convex_bowl") return [xv * xv + 1.4 * yv * yv, 2 * xv, 2.8 * yv];
      if (p.surface === "saddle_point") return [0.6 * xv * xv - 0.5 * yv * yv + 0.08 * yv ** 4 + 1, 1.2 * xv, -yv + 0.32 * yv ** 3];
      return [0.5 * (0.2 * xv * xv + 6 * yv * yv), 0.2 * xv, 6 * yv];
    };
    const [loss0] = lossFn(x, y);
    const trajectory: MlOptimizerResult["trajectory"] = [{ step: 0, x: Number(x.toFixed(4)), y: Number(y.toFixed(4)), loss: Number(loss0.toFixed(4)) }];
    for (let t = 1; t <= steps; t++) {
      const [, gx, gy] = lossFn(x, y);
      if (p.optimizer === "sgd") { x -= lr * gx; y -= lr * gy; }
      else if (p.optimizer === "momentum") { vx = beta1 * vx + gx; vy = beta1 * vy + gy; x -= lr * vx; y -= lr * vy; }
      else {
        mx = 0.9 * mx + 0.1 * gx; my = 0.9 * my + 0.1 * gy;
        v2x = 0.99 * v2x + 0.01 * gx * gx; v2y = 0.99 * v2y + 0.01 * gy * gy;
        const mxh = mx / (1 - 0.9 ** t), myh = my / (1 - 0.9 ** t);
        const vxh = v2x / (1 - 0.99 ** t), vyh = v2y / (1 - 0.99 ** t);
        x = x * (1 - lr * 0.01) - lr * mxh / (Math.sqrt(vxh) + 1e-8);
        y = y * (1 - lr * 0.01) - lr * myh / (Math.sqrt(vyh) + 1e-8);
      }
      const [nl] = lossFn(x, y);
      if (!Number.isFinite(nl) || Math.abs(x) > 50 || Math.abs(y) > 50) { diverged = true; break; }
      trajectory.push({ step: t, x: Number(x.toFixed(4)), y: Number(y.toFixed(4)), loss: Number(nl.toFixed(4)) });
    }
    const fl = trajectory[trajectory.length - 1]?.loss ?? loss0;
    return { surface: p.surface, optimizer: p.optimizer, lr, steps, diverged, initial_loss: Number(loss0.toFixed(4)), final_loss: fl, trajectory, takeaway: diverged ? "Learning rate exceeded local curvature limit." : `${p.optimizer.toUpperCase()} converged to loss ${fl}.` };
  },
  simulateMlBackprop(p: { activation: string; depth: number; init_scale: number; residual: boolean }): MlBackpropResult {
    const derivGain = p.activation === "sigmoid" ? 0.25 : p.activation === "tanh" ? 0.65 : p.activation === "relu" ? 0.72 : 0.78;
    const fwdGain = p.activation === "sigmoid" ? 0.62 : p.activation === "tanh" ? 0.78 : 0.97;
    const acts: number[] = [];
    let a = 1;
    for (let i = 0; i < p.depth; i++) { a = p.residual ? Math.min(25, a * (0.94 + 0.14 * Math.min(1.5, fwdGain * p.init_scale))) : Math.max(1e-6, a * fwdGain * p.init_scale); acts.push(a); }
    const grads = new Array(p.depth).fill(0);
    let g = 1;
    for (let i = p.depth - 1; i >= 0; i--) { grads[i] = g; g = p.residual ? Math.max(1e-5, Math.min(1e4, g * (0.88 + 0.25 * derivGain * p.init_scale))) : Math.max(1e-9, Math.min(1e5, g * derivGain * p.init_scale)); }
    const layers = acts.map((an, i) => ({ layer: i + 1, activation_norm: Number(an.toFixed(5)), grad_norm: Number(grads[i].toFixed(6)) }));
    const early = grads[0];
    const status = early < 0.02 ? "Vanishing" : early > 12 ? "Exploding" : "Healthy";
    return { activation: p.activation, depth: p.depth, init_scale: p.init_scale, residual: p.residual, status, early_grad_norm: Number(early.toFixed(6)), layers, takeaway: `Layer-1 gradient status: ${status} (${early.toExponential(2)}).` };
  },
  simulateMlBiasVariance(p: { degree: number; reg_lambda: number; noise: number }): MlBiasVarianceResult {
    const train_points = Array.from({ length: 12 }, (_, i) => { const x = -0.9 + (1.8 * i) / 11; return { x: Number(x.toFixed(2)), y: Number((Math.sin(Math.PI * x) + p.noise * ((i % 2 === 0 ? 1 : -1) * 0.4)).toFixed(3)) }; });
    const true_curve = Array.from({ length: 31 }, (_, i) => { const x = -1 + (2 * i) / 30; return { x: Number(x.toFixed(2)), y: Number(Math.sin(Math.PI * x).toFixed(3)) }; });
    const scale = p.degree <= 2 || p.reg_lambda >= 3 ? 0.55 : 0.96;
    const fit_curve = true_curve.map((pt) => ({ x: pt.x, y: Number((pt.y * scale).toFixed(3)) }));
    const train_mse = Number((p.degree >= 6 && p.reg_lambda < 0.05 ? 0.02 : p.degree <= 2 ? 0.28 : 0.07).toFixed(3));
    const val_mse = Number((p.degree >= 6 && p.reg_lambda < 0.05 ? 0.42 : p.degree <= 2 ? 0.31 : 0.09).toFixed(3));
    const regime = p.degree <= 2 || p.reg_lambda >= 3 ? "Underfitting (High Bias)" : val_mse > train_mse * 2.2 ? "Overfitting (High Variance)" : "Balanced Generalization";
    return { degree: p.degree, reg_lambda: p.reg_lambda, noise: p.noise, train_mse, val_mse, regime, train_points, val_points: [], true_curve, fit_curve, takeaway: `${regime} (portable offline preview).` };
  },
  evaluateMlThreshold(p: { threshold: number; prevalence: number; separation: number }): MlThresholdResult {
    const nPos = Math.max(5, Math.round(1000 * p.prevalence)), nNeg = 1000 - nPos;
    const tp = Math.round(nPos * Math.max(0.1, Math.min(0.98, 1 - p.threshold * 0.72)));
    const fp = Math.round(nNeg * Math.max(0.01, (1 - p.threshold) * (0.28 / p.separation)));
    const fn = nPos - tp, tn = Math.max(0, nNeg - fp);
    const precision = tp / Math.max(1, tp + fp), recall = tp / Math.max(1, tp + fn);
    const f1 = (2 * precision * recall) / Math.max(1e-9, precision + recall);
    return { threshold: p.threshold, prevalence: p.prevalence, separation: p.separation, tp, fp, tn, fn, precision: Number(precision.toFixed(4)), recall: Number(recall.toFixed(4)), f1: Number(f1.toFixed(4)), accuracy: Number(((tp + tn) / 1000).toFixed(4)), fpr: Number((fp / Math.max(1, nNeg)).toFixed(4)), roc_auc: 0.89, pr_auc: 0.64, roc_curve: [{ fpr: 0, tpr: 0 }, { fpr: fp / Math.max(1, nNeg), tpr: recall }, { fpr: 1, tpr: 1 }], pr_curve: [{ recall: 0.1, precision: 0.92 }, { recall, precision }, { recall: 1, precision: p.prevalence }], takeaway: `Precision ${(precision * 100).toFixed(1)}% vs Recall ${(recall * 100).toFixed(1)}% in portable preview.` };
  },

  // ── Transformers & LLMs Offline ──
  getLlmCurriculum(): LlmCurriculum { return embedded.llm.curriculum; },
  simulateLlmAttention(p: { tokens?: string[]; head_mode: string; causal_mask: boolean; temperature?: number }): LlmAttentionResult {
    const tokens = p.tokens && p.tokens.length >= 2 ? p.tokens.slice(0, 10) : ["The", "cat", "sat", "because", "it", "was", "tired"];
    const n = tokens.length;
    const matrix = tokens.map((_, i) => {
      const scores = tokens.map((__, j) => (p.causal_mask && j > i ? -1e9 : p.head_mode === "uniform_sink" && j === 0 ? 4 : 2.5 - 0.5 * Math.abs(i - j)));
      const maxS = Math.max(...scores);
      const exps = scores.map((s) => (s < -1e8 ? 0 : Math.exp((s - maxS) / (p.temperature || 1))));
      const sum = exps.reduce((a, b) => a + b, 0) || 1;
      return exps.map((e) => Number((e / sum).toFixed(3)));
    });
    return { tokens, head_mode: p.head_mode, causal_mask: p.causal_mask, temperature: p.temperature || 1, d_k: 8, matrix, row_entropies: matrix.map(() => 1.4), top_links: tokens.map((t, i) => ({ query_idx: i, query_token: t, target_idx: 0, target_token: tokens[0], weight: matrix[i][0] })), takeaway: `Rendered ${n}x${n} attention weights (${p.head_mode}) cleanly.` };
  },
  simulateLlmSampling(p: { preset: string; temperature: number; top_k: number; top_p: number; repeat_penalty: number }): LlmSamplingResult {
    const base = p.preset === "creative_story" ? ["lantern", "shadow", "harbor", "echo", "velvet", "whisper"] : ["return", "raise", "if", "yield", "assert", "pass"];
    const logits = base.map((t, idx) => ({ token: t, raw_logit: Number((9.5 - idx * 1.1).toFixed(2)), adj_logit: Number(((9.5 - idx * 1.1) / Math.max(0.1, p.temperature)).toFixed(2)), base_prob: 0.2, final_prob: 0, kept: idx < p.top_k, is_repeat: idx === 2 }));
    const exps = logits.map((c) => (c.kept ? Math.exp(c.adj_logit) : 0));
    const sum = exps.reduce((a, b) => a + b, 0) || 1;
    logits.forEach((c, i) => { c.final_prob = Number((exps[i] / sum).toFixed(4)); });
    return { preset: p.preset, temperature: p.temperature, top_k: p.top_k, top_p: p.top_p, repeat_penalty: p.repeat_penalty, active_count: p.top_k, entropy_bits: 1.5, candidates: logits, takeaway: `Reshaped sampling over ${p.top_k} active candidates.` };
  },
  estimateLlmVram(p: { params_b: number; context_len: number; weight_quant: string; kv_quant: string; lora_rank: number; num_layers?: number; kv_heads?: number; head_dim?: number }): LlmVramResult {
    const wb = p.weight_quant === "fp16" ? 2 : p.weight_quant === "q8_0" ? 1.06 : p.weight_quant === "q6_k" ? 0.82 : 0.58;
    const kb = p.kv_quant === "fp16" ? 2 : p.kv_quant === "q4_0" ? 0.52 : 1;
    const weights_gb = Number(((p.params_b * 1e9 * wb) / 1024 ** 3).toFixed(2));
    const kv_cache_gb = Number(((2 * (p.num_layers || 32) * (p.kv_heads || 8) * (p.head_dim || 128) * p.context_len * kb) / 1024 ** 3).toFixed(2));
    const activations_gb = Number((0.45 + 0.08 * (p.context_len / 4096)).toFixed(2));
    const lora_gb = Number((p.lora_rank * (p.num_layers || 32) * 0.0025).toFixed(2));
    const total_gb = Number((weights_gb + kv_cache_gb + activations_gb + lora_gb).toFixed(2));
    return { params_b: p.params_b, context_len: p.context_len, weight_quant: p.weight_quant, kv_quant: p.kv_quant, lora_rank: p.lora_rank, weights_gb, kv_cache_gb, kv_per_1k_gb: Number((kv_cache_gb / (p.context_len / 1000)).toFixed(3)), activations_gb, lora_gb, total_gb, fits_tiers: { "8gb_gpu": total_gb <= 7.6, "16gb_gpu": total_gb <= 15.2, "24gb_gpu": total_gb <= 23.2, "48gb_gpu": total_gb <= 46.5 }, takeaway: `Estimated total footprint: ${total_gb} GB (${weights_gb} GB weights + ${kv_cache_gb} GB KV).` };
  },
  computeLlmEmbeddings(p: { query_word: string; analogy_a: string; analogy_b: string; analogy_c: string }): LlmEmbeddingResult {
    const pts = [
      { word: "king", x: 0.82, y: 0.78, group: "Royalty", cosine_sim: 1, is_query: p.query_word === "king" },
      { word: "queen", x: 0.8, y: 0.35, group: "Royalty", cosine_sim: 0.84, is_query: p.query_word === "queen" },
      { word: "transformer", x: -0.72, y: 0.78, group: "AI Systems", cosine_sim: 0.12, is_query: p.query_word === "transformer" },
      { word: "attention", x: -0.6, y: 0.64, group: "AI Systems", cosine_sim: 0.15, is_query: p.query_word === "attention" },
    ];
    return { query_word: p.query_word, points: pts, analogy: { a: p.analogy_a, b: p.analogy_b, c: p.analogy_c, result_word: "queen", result_similarity: 0.91, top_candidates: [{ word: "queen", cosine_sim: 0.91 }] }, takeaway: `${p.analogy_a} - ${p.analogy_b} + ${p.analogy_c} points near queen.` };
  },

  // ── Agentic AI, RAG & Evals Offline ──
  getAgentsCurriculum(): AgentsCurriculum { return embedded.agents.curriculum; },
  simulateAgentsRag(p: { query: string; chunk_size: number; overlap?: number; mode: string; top_k: number }): AgentsRagResult {
    const isCode = p.query.includes("ERR_");
    const hitFirst = p.mode !== "dense" || !isCode;
    return { query: p.query, mode: p.mode, chunk_size: p.chunk_size, overlap: p.overlap || 40, top_k: p.top_k, total_chunks: 12, relevant_total: 2, hits_in_k: hitFirst ? 2 : 0, recall_at_k: hitFirst ? 1 : 0, mrr: hitFirst ? 1 : 0, lost_in_middle_warning: p.top_k >= 5, results: [{ rank: 1, chunk_id: "doc#c0", doc_title: hitFirst ? "GPU Cluster Sync Runbook" : "Generic Notes", text: hitFirst ? "Incident ERR_4092_KV_SYNC: pin -ctk q8_0 -ctv q8_0 and rollback batch size." : "General system troubleshooting overview.", bm25_score: hitFirst ? 6.4 : 0.4, dense_score: 0.62, rrf_score: 0.032, relevant: hitFirst }], takeaway: hitFirst ? "Hybrid RRF recovered exact match cleanly." : "Pure dense missed exact error identifier." };
  },
  checkAgentTrace(scenarioId: string, selectedFixIndex: number) {
    const sc = embedded.agents.curriculum.trace_scenarios.find((x) => x.id === scenarioId);
    if (!sc) throw new Error("Trace scenario not found");
    return { scenario_id: scenarioId, correct: selectedFixIndex === sc.correct_index, correct_index: sc.correct_index, failure_mode: sc.failure_mode, debrief: sc.debrief, defense_pattern: sc.defense_pattern };
  },
  runAgentsEvalHarness(p: { variant_id: string; judge_bias_mode: string }): AgentsEvalResult {
    const trueRate = p.variant_id === "structured_rubric_v2" ? 100 : p.variant_id === "baseline_v1" ? 62.5 : 50;
    const judgeScore = p.judge_bias_mode === "verbosity_biased" && p.variant_id === "verbose_fluff_v3" ? 87.5 : trueRate;
    return { variant_id: p.variant_id, judge_bias_mode: p.judge_bias_mode, total_cases: 8, true_pass_rate: trueRate, judge_score: judgeScore, bias_gap: judgeScore - trueRate, avg_latency_ms: p.variant_id === "verbose_fluff_v3" ? 1180 : 490, cases: [{ id: "ev-01", task: "Extract SKU strictly in JSON", true_pass: p.variant_id !== "verbose_fluff_v3", judge_pass: judgeScore >= 80, discrepancy: judgeScore !== trueRate }], takeaway: judgeScore !== trueRate ? "Verbosity bias inflated judge score above ground truth!" : "Calibrated eval aligned with golden checks." };
  },

  // ── General Chemistry Offline ──
  getGenChemCurriculum(): GenChemCurriculum { return embedded.genchem.curriculum; },
  analyzeGenChemVsepr(moleculeId: string): GenChemVseprResult {
    const db: Record<string, GenChemVseprResult> = {
      h2o: { id: "h2o", formula: "H₂O", name: "Water", central: "O", outer: "H", bonding_pairs: 2, lone_pairs: 2, hybridization: "sp³", electron_geometry: "Tetrahedral", molecular_geometry: "Bent", bond_angle: "104.5°", polar: true, dipole_note: "Two lone pairs bend O–H bonds down so bond dipoles sum upward.", nodes: [{ label: "H", angle_deg: 218, dist: 1.0, type: "atom", charge: "δ+" }, { label: "H", angle_deg: 322, dist: 1.0, type: "atom", charge: "δ+" }, { label: "LP", angle_deg: 65, dist: 0.72, type: "lone_pair", charge: "δ−" }, { label: "LP", angle_deg: 115, dist: 0.72, type: "lone_pair", charge: "δ−" }] },
      co2: { id: "co2", formula: "CO₂", name: "Carbon Dioxide", central: "C", outer: "O", bonding_pairs: 2, lone_pairs: 0, hybridization: "sp", electron_geometry: "Linear", molecular_geometry: "Linear", bond_angle: "180°", polar: false, dipole_note: "Two identical C=O bonds pull 180° opposite and cancel to zero.", nodes: [{ label: "O", angle_deg: 180, dist: 1.0, type: "atom", charge: "δ−" }, { label: "O", angle_deg: 0, dist: 1.0, type: "atom", charge: "δ−" }] },
      nh3: { id: "nh3", formula: "NH₃", name: "Ammonia", central: "N", outer: "H", bonding_pairs: 3, lone_pairs: 1, hybridization: "sp³", electron_geometry: "Tetrahedral", molecular_geometry: "Trigonal Pyramidal", bond_angle: "107°", polar: true, dipole_note: "Nitrogen's single top lone pair pushes 3 H atoms down into a polar pyramid.", nodes: [{ label: "H", angle_deg: 210, dist: 0.95, type: "atom", charge: "δ+" }, { label: "H", angle_deg: 270, dist: 0.85, type: "atom", charge: "δ+" }, { label: "H", angle_deg: 330, dist: 0.95, type: "atom", charge: "δ+" }, { label: "LP", angle_deg: 90, dist: 0.72, type: "lone_pair", charge: "δ−" }] },
      ch4: { id: "ch4", formula: "CH₄", name: "Methane", central: "C", outer: "H", bonding_pairs: 4, lone_pairs: 0, hybridization: "sp³", electron_geometry: "Tetrahedral", molecular_geometry: "Tetrahedral", bond_angle: "109.5°", polar: false, dipole_note: "Perfect 4-corner tetrahedral symmetry cancels all dipoles.", nodes: [{ label: "H", angle_deg: 90, dist: 1.0, type: "atom", charge: "0" }, { label: "H", angle_deg: 210, dist: 0.95, type: "atom", charge: "0" }, { label: "H", angle_deg: 275, dist: 0.85, type: "atom", charge: "0" }, { label: "H", angle_deg: 330, dist: 0.95, type: "atom", charge: "0" }] },
      bf3: { id: "bf3", formula: "BF₃", name: "Boron Trifluoride", central: "B", outer: "F", bonding_pairs: 3, lone_pairs: 0, hybridization: "sp²", electron_geometry: "Trigonal Planar", molecular_geometry: "Trigonal Planar", bond_angle: "120°", polar: false, dipole_note: "Three F atoms pull symmetrically at 120° apart in one plane.", nodes: [{ label: "F", angle_deg: 90, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 210, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 330, dist: 1.0, type: "atom", charge: "δ−" }] },
      so2: { id: "so2", formula: "SO₂", name: "Sulfur Dioxide", central: "S", outer: "O", bonding_pairs: 2, lone_pairs: 1, hybridization: "sp²", electron_geometry: "Trigonal Planar", molecular_geometry: "Bent", bond_angle: "119°", polar: true, dipole_note: "One top lone pair forces the two S=O bonds bent downward.", nodes: [{ label: "O", angle_deg: 215, dist: 1.0, type: "atom", charge: "δ−" }, { label: "O", angle_deg: 325, dist: 1.0, type: "atom", charge: "δ−" }, { label: "LP", angle_deg: 90, dist: 0.72, type: "lone_pair", charge: "δ−" }] },
      xef4: { id: "xef4", formula: "XeF₄", name: "Xenon Tetrafluoride", central: "Xe", outer: "F", bonding_pairs: 4, lone_pairs: 2, hybridization: "sp³d²", electron_geometry: "Octahedral", molecular_geometry: "Square Planar", bond_angle: "90°", polar: false, dipole_note: "Axial lone pairs cancel vertically and 4 fluorines cancel across the square.", nodes: [{ label: "F", angle_deg: 45, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 135, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 225, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 315, dist: 1.0, type: "atom", charge: "δ−" }, { label: "LP", angle_deg: 90, dist: 0.72, type: "lone_pair", charge: "δ−" }, { label: "LP", angle_deg: 270, dist: 0.72, type: "lone_pair", charge: "δ−" }] },
      sf6: { id: "sf6", formula: "SF₆", name: "Sulfur Hexafluoride", central: "S", outer: "F", bonding_pairs: 6, lone_pairs: 0, hybridization: "sp³d²", electron_geometry: "Octahedral", molecular_geometry: "Octahedral", bond_angle: "90°", polar: false, dipole_note: "Six octahedral bonds cancel cleanly along every axis.", nodes: [{ label: "F", angle_deg: 90, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 270, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 35, dist: 0.92, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 145, dist: 0.92, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 215, dist: 0.92, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 325, dist: 0.92, type: "atom", charge: "δ−" }] },
    };
    return db[moleculeId] || db.h2o;
  },
  simulateGenChemPhase(p: { substance: string; temp_c: number; pressure_atm: number }): GenChemPhaseResult {
    const isCo2 = p.substance === "co2";
    const triple = isCo2 ? { temp_c: -56.6, pressure_atm: 5.11 } : { temp_c: 0.01, pressure_atm: 0.006 };
    const crit = isCo2 ? { temp_c: 31.1, pressure_atm: 72.8 } : { temp_c: 374.0, pressure_atm: 217.7 };
    let phase = "Liquid";
    if (p.temp_c >= crit.temp_c && p.pressure_atm >= crit.pressure_atm) phase = "Supercritical Fluid";
    else if (p.pressure_atm < triple.pressure_atm) phase = p.temp_c < triple.temp_c ? "Solid" : "Gas (Vapor)";
    else if (p.temp_c < triple.temp_c) phase = "Solid";
    else phase = p.temp_c > (isCo2 ? 10 : 100) && p.pressure_atm < 20 ? "Gas (Vapor)" : "Liquid";
    const temp_k = Number((p.temp_c + 273.15).toFixed(2));
    return { substance: p.substance, temp_c: p.temp_c, temp_k, pressure_atm: p.pressure_atm, phase, triple_point: triple, critical_point: crit, ideal_molar_volume_l: Number(((0.08206 * temp_k) / Math.max(0.01, p.pressure_atm)).toFixed(2)), takeaway: `At ${p.temp_c}°C (${temp_k} K) & ${p.pressure_atm} atm, ${isCo2 ? "CO₂" : "Water"} sits in ${phase}.` };
  },
  simulateGenChemTitration(p: { acid_id: string; base_ml: number; indicator_id: string }): GenChemTitrationResult {
    const pkas: Record<string, { name: string; pka: number }> = { hcl: { name: "Strong Acid (HCl)", pka: -6.3 }, acetic: { name: "Acetic Acid (CH₃COOH)", pka: 4.76 }, formic: { name: "Formic Acid (HCOOH)", pka: 3.75 }, carbonic: { name: "Carbonic Acid (H₂CO₃)", pka: 6.35 } };
    const info = pkas[p.acid_id] || pkas.acetic;
    const calcPh = (ml: number) => {
      if (p.acid_id === "hcl") {
        if (ml < 24.99) return Math.max(0.5, -Math.log10((25 - ml) * 0.1 / (25 + ml)));
        if (Math.abs(ml - 25) <= 0.02) return 7.0;
        return Math.min(13.3, 14 + Math.log10((ml - 25) * 0.1 / (25 + ml)));
      }
      if (ml <= 0.1) return 0.5 * (info.pka + 1.0);
      if (ml < 24.8) return info.pka + Math.log10(ml / (25 - ml));
      if (ml <= 25.2) return 8.72;
      return Math.min(13.2, 14 + Math.log10((ml - 25) * 0.1 / (25 + ml)));
    };
    const ph = Number(calcPh(p.base_ml).toFixed(2));
    const curve = Array.from({ length: 41 }, (_, i) => { const ml = Number((i * 1.25).toFixed(1)); return { ml, ph: Number(calcPh(ml).toFixed(2)) }; });
    return { acid_id: p.acid_id, acid_name: info.name, pka: info.pka, base_ml: p.base_ml, ph, equivalence_ml: 25.0, equivalence_ph: p.acid_id === "hcl" ? 7.0 : 8.72, zone: Math.abs(p.base_ml - 12.5) <= 1.5 && p.acid_id !== "hcl" ? "Half-Equivalence Buffer Zone" : Math.abs(p.base_ml - 25) <= 0.5 ? "Equivalence Steep Cliff" : p.base_ml < 25 ? "Acidic Region" : "Excess Strong Base", indicator_id: p.indicator_id, indicator_color: ph < 6.0 ? "#f43f5e" : ph > 8.2 ? "#a855f7" : "#10b981", indicator_label: ph < 6 ? "Acid Color" : ph > 8.2 ? "Basic Color" : "Neutral Transition", curve, takeaway: `Current pH ${ph} for ${info.name} at ${p.base_ml} mL NaOH.` };
  },
  simulateGenChemEquilibrium(p: { reaction_id: string; temp_c: number; pressure_atm: number; add_reactant: boolean }): GenChemEquilibriumResult {
    const isHaber = p.reaction_id !== "no2_dimer";
    const baseK = isHaber ? Math.max(0.05, Math.exp((400 - p.temp_c) / 140) * 1.8) : Math.max(0.05, Math.exp((50 - p.temp_c) / 90) * 1.5);
    const yieldPct = Math.max(5, Math.min(95, Number(((baseK * Math.sqrt(Math.max(1, p.pressure_atm)) * (p.add_reactant ? 1.18 : 1.0)) / (1 + baseK * 0.12)).toFixed(1))));
    return { reaction_id: p.reaction_id, equation: isHaber ? "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)" : "2NO₂(g) ⇌ N₂O₄(g)", temp_c: p.temp_c, pressure_atm: p.pressure_atm, k_eq: Number(baseK.toFixed(2)), q_val: Number((p.add_reactant ? baseK * 0.68 : baseK).toFixed(2)), yield_pct: yieldPct, shift: p.add_reactant ? "Right (Reactant Pulse Q < K)" : "Dynamic Equilibrium", takeaway: `Equilibrium settles near ${yieldPct}% product conversion under ${p.temp_c}°C & ${p.pressure_atm} atm.` };
  },

  // ── Biochemistry Offline ──
  getBiochemCurriculum(): BiochemCurriculum { return embedded.biochem.curriculum; },
  simulateBiochemKinetics(p: { vmax: number; km: number; inhibitor_type: string; inhibitor_conc: number; ki: number }): BiochemKineticsResult {
    const a = p.inhibitor_type === "competitive" || p.inhibitor_type === "noncompetitive" ? 1 + p.inhibitor_conc / Math.max(1, p.ki) : 1;
    const ap = p.inhibitor_type === "noncompetitive" || p.inhibitor_type === "uncompetitive" ? 1 + p.inhibitor_conc / Math.max(1, p.ki) : 1;
    const vmax_app = Number((p.vmax / ap).toFixed(2));
    const km_app = Number(((p.km * a) / ap).toFixed(2));
    const sMax = Math.max(120, p.km * 8);
    const curve = Array.from({ length: 25 }, (_, i) => {
      const s = Number(((sMax * i) / 24).toFixed(2));
      return { s, v_baseline: s > 0 ? Number(((p.vmax * s) / (p.km + s)).toFixed(2)) : 0, v_inhibited: s > 0 ? Number(((p.vmax * s) / (p.km * a + s * ap)).toFixed(2)) : 0 };
    });
    return { ...p, vmax_app, km_app, curve, takeaway: `Apparent Vmax=${vmax_app}, apparent Km=${km_app} under ${p.inhibitor_type} mode.` };
  },
  translateBiochemDna(p: { dna_seq?: string; preset_id?: string }): BiochemTranslateResult {
    const wt = "ATGGTGCATCTGACTCCTGAGGAGAAG";
    const presets = [{ id: "wild_type", name: "Wild-Type Hemoglobin β", dna: wt }, { id: "silent", name: "Silent Wobble (GAG→GAA)", dna: "ATGGTGCATCTGACTCCTGAAGAGAAG" }, { id: "sickle_missense", name: "Sickle-Cell Missense (GAG→GTG)", dna: "ATGGTGCATCTGACTCCTGTGGAGAAG" }, { id: "nonsense", name: "Premature Stop (GAG→TAG)", dna: "ATGGTGCATCTGACTCCTTAGGAGAAG" }, { id: "frameshift", name: "1-Base Frameshift Deletion", dna: "ATGGTGCATCTGACTCCTGAGAGAAG" }];
    const dna = presets.find((x) => x.id === p.preset_id)?.dna || (p.dna_seq || wt).toUpperCase().replace(/[^ATCG]/g, "") || wt;
    const mrna = dna.replace(/T/g, "U");
    const tbl: Record<string, [string, string]> = { AUG: ["Met", "M"], GUG: ["Val", "V"], CAU: ["His", "H"], CAC: ["His", "H"], CUG: ["Leu", "L"], ACU: ["Thr", "T"], CCU: ["Pro", "P"], GAG: ["Glu", "E"], GAA: ["Glu", "E"], AAG: ["Lys", "K"], UAG: ["STOP", "*"], UAA: ["STOP", "*"], UGA: ["STOP", "*"], AGA: ["Arg", "R"], CGG: ["Arg", "R"] };
    const wtAAs = ["Met", "Val", "His", "Leu", "Thr", "Pro", "Glu", "Glu", "Lys"];
    const residues: BiochemTranslateResult["residues"] = [];
    for (let i = 0; i + 2 < mrna.length; i += 3) {
      const codon = mrna.slice(i, i + 3);
      const [aa3, aa1] = tbl[codon] || ["Xaa", "?"];
      residues.push({ codon, dna_codon: dna.slice(i, i + 3), aa3, aa1, changed: aa3 !== wtAAs[residues.length] ? "true" : "false" });
      if (aa3 === "STOP") break;
    }
    const changed = residues.filter((r) => r.changed === "true").length;
    return { dna, mrna, wild_type_dna: wt, wild_type_protein: "MVHLTPEEK", protein: residues.map((r) => r.aa1).join(""), residues, classification: dna === wt ? "Wild-Type (Unchanged)" : dna.length % 3 !== 0 ? "Frameshift Mutation" : changed === 0 ? "Silent Mutation" : residues.some((r) => r.aa3 === "STOP") ? "Nonsense Mutation" : "Missense Mutation", changed_count: changed, takeaway: "Translated codon triplets in offline portable mode.", presets };
  },
  analyzeBiochemMolecule(smiles: string): BiochemMoleculeResult {
    const clean = smiles.trim();
    const map = embedded.biochem?.molecules_by_smiles || {};
    const hit = map[clean] || Object.values(map)[0];
    if (hit) return hit;
    throw new Error("Offline portable mode supports preloaded Bio-Molecule presets only.");
  },

  // ── Kitchen & Flavor Chemistry Offline ──
  getCulinaryCurriculum(): CulinaryCurriculum { return embedded.culinary.curriculum; },
  simulateCulinaryMaillard(p: { temp_c: number; moisture_pct: number; ph: number; minutes: number }): CulinaryMaillardResult {
    const eff = Number((p.temp_c - p.moisture_pct * 0.45).toFixed(1));
    const phBoost = Math.max(0.4, 1 + (p.ph - 6.0) * 0.35);
    const maillard = Math.max(0, Math.min(100, Number((Math.max(0, eff - 115) * 1.45 * phBoost * Math.min(1.5, p.minutes / 4)).toFixed(1))));
    const caramel = Math.max(0, Math.min(100, Number((Math.max(0, eff - 140) * 1.2 * Math.min(1.5, p.minutes / 5)).toFixed(1))));
    const charRisk = Math.max(0, Math.min(100, Number((Math.max(0, eff - 185) * 2.2 * Math.max(1, p.minutes / 4)).toFixed(1))));
    return { ...p, effective_surface_c: eff, maillard_score: maillard, caramel_score: caramel, char_risk: charRisk, crust_hex: charRisk > 55 ? "#1c120c" : maillard > 65 ? "#7c3f18" : maillard > 30 ? "#c98744" : "#e5d3b3", status: p.moisture_pct > 55 ? "Steam Barrier Stall (~100°C)" : charRisk > 55 ? "Over-Char / Acrid Risk" : maillard >= 60 ? "Deep Roasted Maillard Crust" : "Gentle Warming / Pale Surface", compounds: [{ name: "Roasted Pyrazines", level: Math.round(maillard) }, { name: "Buttery Diacetyl", level: Math.round(caramel * 0.8) }, { name: "Nutty Furans", level: Math.round(maillard * 0.75) }], takeaway: `Effective surface heat ${eff}°C yields ${maillard}% Maillard browning.` };
  },
  simulateCulinaryEmulsion(p: { oil_pct: number; emulsifier_level: number; shear_energy: number }): CulinaryEmulsionResult {
    const droplet = Math.max(2.0, Number((38 - p.emulsifier_level * 0.22 - p.shear_energy * 0.16 + Math.max(0, p.oil_pct - 75) * 0.4).toFixed(1)));
    const stability = Math.max(5, Math.min(99, Number((p.emulsifier_level * 0.55 + p.shear_energy * 0.45 - Math.max(0, p.oil_pct - 80) * 1.2).toFixed(1))));
    const state = stability >= 68 && droplet <= 14 ? "Silky & Stable Emulsion" : stability >= 40 ? "Borderline / Coarse Emulsion" : "Broken / Phase-Separated";
    const droplets = Array.from({ length: 18 }, (_, i) => ({ cx: Number((140 + Math.cos(i * 2.4) * (18 + (i % 5) * 18) * 1.4).toFixed(1)), cy: Number((70 + Math.sin(i * 2.4) * (18 + (i % 5) * 18) * 0.6).toFixed(1)), r: Number(Math.max(2.5, Math.min(18, droplet * 0.42)).toFixed(1)) }));
    return { ...p, droplet_um: droplet, stability_pct: stability, viscosity_score: Math.round(Math.min(100, stability * 0.85)), state, droplets, takeaway: `${state}: mean oil droplet diameter ${droplet} µm.` };
  },
  analyzeCulinaryFlavor(smiles: string): CulinaryFlavorResult {
    const clean = smiles.trim();
    const map = embedded.culinary?.molecules_by_smiles || {};
    const hit = map[clean] || Object.values(map)[0];
    if (hit) return hit;
    throw new Error("Offline portable mode supports preloaded Flavor presets only.");
  },

  // ── Inkwell ──
  getInkwellCurriculum(): InkwellCurriculum { return embedded.inkwell.curriculum; },
  listInkwellRubrics(): InkwellRubric[] { return loadState().inkwell_rubrics; },
  createInkwellRubric(payload: any): InkwellRubric {
    const state = loadState();
    const total = payload.criteria.reduce((a: number, c: any) => a + Number(c.max_points || 20), 0) || 100;
    const rub: InkwellRubric = { id: `custom_${Date.now().toString(36)}`, name: payload.name, rubric_type: payload.rubric_type || "Custom", scoring_mode: payload.scoring_mode || "points", total_points: total, grade_level: payload.grade_level || "Middle School (6-8)", description: payload.description || "", criteria: payload.criteria, is_builtin: false, created_at: new Date().toISOString() };
    state.inkwell_rubrics.push(rub);
    saveState(state);
    return rub;
  },
  updateInkwellRubric(id: string, payload: any): InkwellRubric {
    const state = loadState();
    const idx = state.inkwell_rubrics.findIndex((r) => r.id === id);
    if (idx < 0) throw new Error("Rubric not found");
    const total = (payload.criteria || state.inkwell_rubrics[idx].criteria).reduce((a: number, c: any) => a + Number(c.max_points || 20), 0) || 100;
    const updated: InkwellRubric = { ...state.inkwell_rubrics[idx], ...payload, total_points: total };
    state.inkwell_rubrics[idx] = updated;
    saveState(state);
    return updated;
  },
  deleteInkwellRubric(id: string) { const s = loadState(); s.inkwell_rubrics = s.inkwell_rubrics.filter((r) => r.id !== id || r.is_builtin); saveState(s); },
  listInkwellAssignments(): InkwellAssignment[] { return loadState().inkwell_assignments; },
  createInkwellAssignment(payload: any): InkwellAssignment {
    const s = loadState();
    const a: InkwellAssignment = { id: Date.now(), name: payload.name, rubric_id: payload.rubric_id, grade_level: payload.grade_level || "Middle School (6-8)", class_period: payload.class_period || "", due_date: payload.due_date || "", prompt_text: payload.prompt_text || "", is_archived: false, submission_count: 0, avg_score: null };
    s.inkwell_assignments.unshift(a);
    saveState(s);
    return a;
  },
  updateInkwellAssignment(id: number, payload: any): InkwellAssignment {
    const s = loadState();
    const idx = s.inkwell_assignments.findIndex((a) => a.id === id);
    if (idx < 0) throw new Error("Assignment not found");
    s.inkwell_assignments[idx] = { ...s.inkwell_assignments[idx], ...payload };
    saveState(s);
    return s.inkwell_assignments[idx];
  },
  archiveInkwellAssignment(id: number, archived: boolean): InkwellAssignment {
    return this.updateInkwellAssignment(id, { is_archived: archived });
  },
  deleteInkwellAssignment(id: number) { const s = loadState(); s.inkwell_assignments = s.inkwell_assignments.filter((a) => a.id !== id); saveState(s); },
  runInkwellAiCheckOffline(payload: { essay_text: string; grade_level?: string; submission_id?: number }): InkwellAiCheck {
    const text = payload.essay_text || "";
    const words = text.trim().split(/\s+/).filter(Boolean);
    const sents = text.split(/[.!?]+/).filter((x) => x.trim().length > 2);
    const lens = sents.map((x) => x.trim().split(/\s+/).length);
    const avgLen = lens.length ? Number((lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(1)) : words.length;
    const std = lens.length > 1 ? Number(Math.sqrt(lens.reduce((a, b) => a + (b - avgLen) ** 2, 0) / lens.length).toFixed(1)) : 0;
    const res: InkwellAiCheck = {
      risk_level: std < 3.5 && words.length > 80 ? "Moderate" : "Low",
      score: std < 3.5 && words.length > 80 ? 44 : 18,
      summary: "Stylometric baseline evaluated in offline portable mode.",
      signals: [`Sentence std dev ${std} words`, `Burstiness: ${std >= 6 ? "Balanced Cadence" : "Low Variance"}`],
      flagged_excerpts: [],
      verification_questions: ["Walk me through your central claim and why you selected that piece of evidence."],
      stylometrics: { word_count: words.length, reading_grade_level: 10.2, avg_sentence_length: avgLen, sentence_length_std: std, burstiness_label: std >= 6 ? "Balanced Cadence" : "Low Variance", vocab_diversity: 0.65, ai_phrase_hits: [] },
    };
    if (payload.submission_id) {
      const s = loadState();
      const hit = s.inkwell_submissions.find((x) => x.id === payload.submission_id);
      if (hit) { hit.ai_check = res; hit.ai_risk_level = res.risk_level; hit.ai_risk_score = res.score; saveState(s); }
    }
    return res;
  },
  gradeEssayOffline(payload: any): InkwellSubmission {
    const s = loadState();
    const rub = s.inkwell_rubrics.find((r) => r.id === payload.rubric_id) || s.inkwell_rubrics[0];
    const words = (payload.essay_text || "").trim().split(/\s+/).filter(Boolean);
    const aiCheck = this.runInkwellAiCheckOffline({ essay_text: payload.essay_text || "", grade_level: payload.grade_level });
    const cScores = rub.criteria.map((c) => {
      const pts = Number((c.max_points * (words.length > 80 ? 0.85 : 0.72)).toFixed(1));
      return { name: c.name, weight: c.weight, max_points: c.max_points, score: pts, level_label: pts / c.max_points >= 0.85 ? "Effective" : "Developing", feedback: "Evaluated locally in offline portable mode." };
    });
    const earned = Number(cScores.reduce((a, b) => a + b.score, 0).toFixed(1));
    const maxPts = Number(cScores.reduce((a, b) => a + b.max_points, 0).toFixed(1)) || 100;
    const pct = Number(((earned / maxPts) * 100).toFixed(1));
    const sub: InkwellSubmission = {
      id: Date.now(),
      title: payload.title || "Untitled Draft",
      student_name: payload.student_name || "",
      canvas_student_id: payload.canvas_student_id || "",
      class_period: payload.class_period || "",
      assignment_id: payload.assignment_id || null,
      assignment_name: "",
      parent_submission_id: payload.parent_submission_id || null,
      grade_level: payload.grade_level || "Middle School (6-8)",
      rubric_id: rub.id,
      rubric_name: rub.name,
      prompt_text: payload.prompt_text || "",
      essay_text: payload.essay_text,
      word_count: words.length,
      overall_score: pct,
      earned_points: earned,
      max_points: maxPts,
      scoring_mode: rub.scoring_mode,
      letter_grade: pct >= 90 ? "A-" : pct >= 80 ? "B" : "C+",
      summary: `Graded ${words.length} words offline (${pct}%).`,
      criteria_scores: cScores,
      strengths: ["Clear claim progression across paragraphs."],
      improvements: ["Expand warrant commentary connecting evidence directly to thesis."],
      line_edits: [],
      sample_rewrite: "",
      ai_risk_level: aiCheck.risk_level,
      ai_risk_score: aiCheck.score,
      ai_check: aiCheck,
      dual_judge: null,
      teacher_notes: "",
      is_reviewed: false,
      model_used: "offline-portable",
      created_at: new Date().toISOString(),
    };
    s.inkwell_submissions.unshift(sub);
    saveState(s);
    return sub;
  },
  listInkwellSubmissions(): InkwellSubmission[] { return loadState().inkwell_submissions; },
  getInkwellSubmission(id: number): InkwellSubmission {
    const hit = loadState().inkwell_submissions.find((x) => x.id === id);
    if (!hit) throw new Error("Submission not found");
    return hit;
  },
  overrideInkwellScores(id: number, criteria_scores: any[]): InkwellSubmission {
    const s = loadState();
    const sub = s.inkwell_submissions.find((x) => x.id === id);
    if (!sub) throw new Error("Submission not found");
    sub.criteria_scores = criteria_scores;
    sub.earned_points = Number(criteria_scores.reduce((a, b) => a + Number(b.score || 0), 0).toFixed(1));
    sub.max_points = Number(criteria_scores.reduce((a, b) => a + Number(b.max_points || 0), 0).toFixed(1)) || sub.max_points;
    sub.overall_score = Number(((sub.earned_points / sub.max_points) * 100).toFixed(1));
    sub.is_reviewed = true;
    saveState(s);
    return sub;
  },
  updateInkwellMeta(id: number, payload: { teacher_notes?: string; is_reviewed?: boolean }): InkwellSubmission {
    const s = loadState();
    const sub = s.inkwell_submissions.find((x) => x.id === id);
    if (!sub) throw new Error("Submission not found");
    if (payload.teacher_notes !== undefined) sub.teacher_notes = payload.teacher_notes;
    if (payload.is_reviewed !== undefined) sub.is_reviewed = payload.is_reviewed;
    saveState(s);
    return sub;
  },
  deleteInkwellSubmission(id: number) {
    const s = loadState();
    s.inkwell_submissions = s.inkwell_submissions.filter((x) => x.id !== id);
    saveState(s);
  },
  getInkwellInsights(params?: { scope?: string; assignment_id?: number; class_period?: string; student_name?: string }): InkwellInsightsResponse {
    const allSubs = loadState().inkwell_submissions;
    let subs = allSubs;
    let scopeLabel = "All Graded Submissions";
    if (params?.scope === "assignment" && params.assignment_id != null) {
      subs = allSubs.filter((x) => x.assignment_id === params.assignment_id);
      scopeLabel = subs[0]?.assignment_name || `Assignment #${params.assignment_id}`;
    } else if (params?.scope === "class" && params.class_period) {
      subs = allSubs.filter((x) => x.class_period === params.class_period);
      scopeLabel = params.class_period;
    } else if (params?.scope === "student" && params.student_name) {
      subs = allSubs.filter((x) => x.student_name === params.student_name);
      scopeLabel = params.student_name;
    }
    const dist: Record<string, number> = {
      A: subs.filter((x) => x.overall_score >= 90).length,
      B: subs.filter((x) => x.overall_score >= 80 && x.overall_score < 90).length,
      C: subs.filter((x) => x.overall_score >= 70 && x.overall_score < 80).length,
      "D/F": subs.filter((x) => x.overall_score < 70).length,
    };
    return {
      scope: params?.scope || "class",
      scope_label: scopeLabel,
      submission_count: subs.length,
      avg_score: subs.length ? Number((subs.reduce((a, b) => a + b.overall_score, 0) / subs.length).toFixed(1)) : 0,
      ai_flagged_count: subs.filter((x) => x.ai_risk_level === "High" || x.ai_risk_level === "Elevated").length,
      weakest_criterion: "",
      weakest_criterion_pct: null,
      criteria_averages: [],
      grade_distribution: dist,
      available_periods: Array.from(new Set(allSubs.map((x) => x.class_period).filter(Boolean))),
      available_students: Array.from(new Set(allSubs.map((x) => x.student_name).filter(Boolean))),
    };
  },

  // ── CISSP Mastery Studio Offline ──
  getCisspCurriculum(): CisspCurriculum { return embedded.cissp.curriculum; },
  getCisspReadiness(): CisspReadinessResponse {
    const state = loadState();
    const attempts = state.cissp_attempts || [];
    const cards = state.cards.filter((c) => c.factory_id === "cissp");
    const domains = embedded.cissp.curriculum.domains;
    let totalAns = 0;
    let totalCor = 0;
    let weighted = 0;
    const domStats: Record<string, { ans: number; cor: number }> = {};
    for (const d of domains) domStats[d.id] = { ans: 0, cor: 0 };
    for (const a of attempts) {
      for (const h of a.history || []) {
        if (domStats[h.domain_id]) {
          domStats[h.domain_id].ans += 1;
          totalAns += 1;
          if (h.is_correct) {
            domStats[h.domain_id].cor += 1;
            totalCor += 1;
          }
        }
      }
    }
    const domOut = domains.map((d) => {
      const ds = domStats[d.id];
      const sc = cards.filter((c) => c.unit_id === d.id);
      const sm = sc.filter((c) => c.state === "review" || c.state === "mastered" || c.repetitions >= 1).length;
      const acc = ds.ans > 0 ? Number(((ds.cor / ds.ans) * 100).toFixed(1)) : null;
      const srsPct = sc.length > 0 ? (sm / sc.length) * 100 : 0;
      const rPct = acc !== null ? Number((0.75 * acc + 0.25 * srsPct).toFixed(1)) : Number((0.35 * srsPct).toFixed(1));
      weighted += rPct * (d.weight_pct / 100);
      return {
        domain_id: d.id,
        code: d.code,
        number: d.number,
        title: d.title,
        weight_pct: d.weight_pct,
        accent: d.accent,
        answered: ds.ans,
        correct: ds.cor,
        accuracy_pct: acc,
        srs_mastered: sm,
        srs_total: sc.length,
        readiness_pct: rPct,
      };
    });
    const finished = attempts.filter((a) => a.status !== "active" && a.questions_answered > 0);
    const readinessScore = totalAns === 0 ? 0 : Math.round(350 + (weighted / 100) * 620);
    return {
      readiness_score: readinessScore,
      passing_threshold: 700,
      weighted_readiness_pct: Number(weighted.toFixed(1)),
      total_cat_sessions: attempts.length,
      completed_cat_sessions: finished.length,
      total_questions_answered: totalAns,
      overall_accuracy_pct: totalAns > 0 ? Number(((totalCor / totalAns) * 100).toFixed(1)) : 0,
      domains: domOut,
      weakest_domains: [...domOut].sort((a, b) => a.readiness_pct - b.readiness_pct).slice(0, 3),
      attempts: attempts.slice(0, 15),
    };
  },
  startCisspCat(payload: { mode: string; domain_filter?: string; strict_no_backtrack?: boolean }): CisspCatAttempt {
    const state = loadState();
    const list = (state.cissp_attempts = state.cissp_attempts || []);
    const mode = payload.mode || "cat_quick";
    const domainFilter = mode === "domain_drill" ? payload.domain_filter || "d1-risk" : "";
    const bank = embedded.cissp.question_bank || [];
    const pool = bank.filter((q) => !domainFilter || q.domain_id === domainFilter);
    const first = pool.find((q) => Math.abs(q.b_param) <= 0.2) || pool[0] || null;
    const dom = embedded.cissp.curriculum.domains.find((d) => d.id === first?.domain_id);
    const att: CisspCatAttempt = {
      id: Date.now(),
      mode,
      domain_filter: domainFilter,
      strict_no_backtrack: payload.strict_no_backtrack ?? true,
      status: "active",
      target_min_q: mode === "domain_drill" ? 6 : mode === "cat_full" ? 24 : 12,
      target_max_q: mode === "domain_drill" ? 6 : mode === "cat_full" ? 40 : 20,
      questions_answered: 0,
      correct_count: 0,
      theta: 0,
      se_theta: 1,
      scaled_score: 700,
      domain_stats: {},
      history: [],
      next_question: first
        ? {
            id: first.id,
            domain_id: first.domain_id,
            domain_code: dom?.code || first.domain_id,
            domain_title: dom?.title || "",
            difficulty: first.difficulty,
            question_type: first.question_type,
            stem: first.stem,
            options: first.options,
          }
        : null,
      created_at: new Date().toISOString(),
      completed_at: null,
    };
    list.unshift(att);
    saveState(state);
    return att;
  },
  answerCisspCat(attemptId: number, payload: { question_id: string; selected_index: number }): CisspCatAnswerResponse {
    const state = loadState();
    const att = (state.cissp_attempts || []).find((a) => a.id === attemptId);
    if (!att) throw new Error("CAT session not found");
    const bank = embedded.cissp.question_bank || [];
    const q = bank.find((x) => x.id === payload.question_id);
    if (!q) throw new Error("Question not found");
    const isCorrect = payload.selected_index === q.correct_index;
    att.history.push({
      question_id: q.id,
      domain_id: q.domain_id,
      difficulty: q.difficulty,
      b_param: q.b_param,
      question_type: q.question_type,
      stem: q.stem,
      options: q.options,
      selected_index: payload.selected_index,
      correct_index: q.correct_index,
      is_correct: isCorrect,
      manager_lens: q.manager_lens,
      trap_analysis: q.trap_analysis,
      explanation: q.explanation,
    });
    const p = 1 / (1 + Math.exp(-(att.theta - q.b_param)));
    att.theta = Number(Math.max(-2.8, Math.min(2.8, att.theta + 0.6 * ((isCorrect ? 1 : 0) - p))).toFixed(3));
    att.se_theta = Number((1 / Math.sqrt(0.65 + att.history.length * 0.24)).toFixed(3));
    att.scaled_score = Math.round(Math.max(200, Math.min(1000, 700 + att.theta * 145)));
    att.questions_answered = att.history.length;
    att.correct_count = att.history.filter((h) => h.is_correct).length;
    const ds = (att.domain_stats[q.domain_id] = att.domain_stats[q.domain_id] || { answered: 0, correct: 0 });
    ds.answered += 1;
    if (isCorrect) ds.correct += 1;

    const used = new Set(att.history.map((h) => h.question_id));
    const rem = bank.filter((x) => !used.has(x.id) && (!att.domain_filter || x.domain_id === att.domain_filter));
    if (rem.length === 0 || att.questions_answered >= att.target_max_q) {
      att.status = att.scaled_score >= 700 ? "passed" : "failed";
      att.completed_at = new Date().toISOString();
      att.next_question = null;
    } else {
      const nxt = [...rem].sort((a, b) => Math.abs(a.b_param - att.theta) - Math.abs(b.b_param - att.theta))[0];
      const dom = embedded.cissp.curriculum.domains.find((d) => d.id === nxt.domain_id);
      att.next_question = {
        id: nxt.id,
        domain_id: nxt.domain_id,
        domain_code: dom?.code || nxt.domain_id,
        domain_title: dom?.title || "",
        difficulty: nxt.difficulty,
        question_type: nxt.question_type,
        stem: nxt.stem,
        options: nxt.options,
      };
    }
    saveState(state);
    return {
      attempt: { ...att },
      review: {
        question_id: q.id,
        is_correct: isCorrect,
        correct_index: q.correct_index,
        selected_index: payload.selected_index,
        manager_lens: q.manager_lens,
        trap_analysis: q.trap_analysis,
        explanation: q.explanation,
      },
    };
  },
  finishCisspCat(attemptId: number): CisspCatAttempt {
    const state = loadState();
    const att = (state.cissp_attempts || []).find((a) => a.id === attemptId);
    if (!att) throw new Error("CAT session not found");
    if (att.status === "active") {
      att.status = att.questions_answered >= att.target_min_q && att.scaled_score >= 700 ? "passed" : att.questions_answered >= att.target_min_q ? "failed" : "completed";
      att.completed_at = new Date().toISOString();
      att.next_question = null;
      saveState(state);
    }
    return { ...att };
  },
  deleteCisspCat(attemptId: number) {
    const state = loadState();
    state.cissp_attempts = (state.cissp_attempts || []).filter((a) => a.id !== attemptId);
    saveState(state);
  },
  checkCisspDilemma(dilemmaId: string, selectedIndex: number): CisspDilemmaCheckResult {
    const d = embedded.cissp.curriculum.dilemmas.find((x) => x.id === dilemmaId);
    if (!d) throw new Error("Dilemma not found");
    return {
      dilemma_id: d.id,
      correct: selectedIndex === 0,
      correct_index: 0,
      selected_archetype: selectedIndex === 0 ? "Manager / Governance" : "Technician / Non-Governance Trap",
      option_archetypes: ["Manager / Governance", "Technician / Shortcut", "Scope Skip", "Compliance Risk"],
      priority_ladder: ["1. Life Safety & Public Good", "2. Legal & Ethics", "3. Risk & BIA", "4. Policy & CAB", "5. Tech Execution"],
      debrief: "In portable offline mode, inspect the Manager / Governance choice first: safety, law, risk analysis, and formal process beat ad-hoc technical fixes.",
    };
  },
  simulateCisspRiskBcp(p: {
    asset_value: number;
    exposure_factor_pct: number;
    aro_before: number;
    aro_after: number;
    safeguard_annual_cost: number;
    mtd_hours: number;
    rto_hours: number;
    wrt_hours: number;
    rpo_hours: number;
  }): CisspRiskBcpResult {
    const sle = Number((p.asset_value * (p.exposure_factor_pct / 100)).toFixed(2));
    const ale_before = Number((sle * p.aro_before).toFixed(2));
    const ale_after = Number((sle * p.aro_after).toFixed(2));
    const gross_benefit = Number((ale_before - ale_after).toFixed(2));
    const net_annual_roi = Number((gross_benefit - p.safeguard_annual_cost).toFixed(2));
    const total_recovery_hours = Number((p.rto_hours + p.wrt_hours).toFixed(2));
    const mtd_slack_hours = Number((p.mtd_hours - total_recovery_hours).toFixed(2));
    const mtd_valid = total_recovery_hours <= p.mtd_hours;
    return {
      sle,
      ale_before,
      ale_after,
      gross_benefit,
      safeguard_annual_cost: p.safeguard_annual_cost,
      net_annual_roi,
      worth_implementing: net_annual_roi > 0,
      roi_verdict: net_annual_roi > 0 ? `Cost-Effective Control (+$${net_annual_roi.toLocaleString()}/yr)` : `Net Loss (-$${Math.abs(net_annual_roi).toLocaleString()}/yr)`,
      mtd_hours: p.mtd_hours,
      rto_hours: p.rto_hours,
      wrt_hours: p.wrt_hours,
      total_recovery_hours,
      mtd_slack_hours,
      mtd_valid,
      mtd_status: mtd_valid ? `PASS: ${total_recovery_hours}h <= ${p.mtd_hours}h MTD` : `BREACH: ${total_recovery_hours}h > ${p.mtd_hours}h MTD`,
      rpo_hours: p.rpo_hours,
      recommended_site: p.rto_hours <= 1 ? "Hot Site / Active-Active" : p.rto_hours <= 48 ? "Warm Site" : "Cold Site",
      site_rationale: "Site tier chosen to honor RTO within continuity budget.",
      recommended_backup: p.rpo_hours <= 0.25 ? "Synchronous Replication" : p.rpo_hours <= 4 ? "Frequent Snapshots / Logs" : "Nightly Immutable Offsite",
    };
  },
  simulateCisspSecurityModel(p: {
    model: string;
    action: string;
    subject_level: string;
    object_level: string;
    well_formed_tx?: boolean;
    separation_of_duties?: boolean;
    accessed_same_conflict_class?: boolean;
    same_company?: boolean;
  }): CisspSecurityModelResult {
    const lv: Record<string, number> = { unclassified: 0, untrusted: 0, confidential: 1, low: 1, secret: 2, medium: 2, top_secret: 3, high: 3 };
    const s = lv[p.subject_level] ?? 2;
    const o = lv[p.object_level] ?? 3;
    if (p.model === "biba") {
      const ok = p.action === "read" ? s <= o : s >= o;
      return {
        model: "Biba (Integrity)",
        focus: "Data Integrity",
        action: p.action,
        subject_label: p.subject_level,
        object_label: p.object_level,
        allowed: ok,
        governing_rule: p.action === "read" ? "Simple Integrity (No Read Down)" : "*-Integrity (No Write Up)",
        reason: ok ? "ALLOWED by Biba integrity lattice." : "DENIED by Biba integrity rule.",
        exam_tip: "No Read Down, No Write Up.",
      };
    }
    if (p.model === "clark_wilson") {
      const ok = Boolean(p.well_formed_tx ?? true) && Boolean(p.separation_of_duties ?? true);
      return {
        model: "Clark-Wilson (Commercial Integrity)",
        focus: "Well-Formed Transactions + SoD",
        action: p.action,
        subject_label: "Authorized Role",
        object_label: "Constrained Data Item",
        allowed: ok,
        governing_rule: "TP -> CDI + SoD",
        reason: ok ? "ALLOWED via validated Transformation Procedure." : "DENIED: Requires TP and Separation of Duties.",
        exam_tip: "Commercial accounting/ERP integrity.",
      };
    }
    if (p.model === "brewer_nash") {
      const ok = !p.accessed_same_conflict_class || Boolean(p.same_company);
      return {
        model: "Brewer-Nash / Chinese Wall",
        focus: "Conflict of Interest Segregation",
        action: p.action,
        subject_label: "Consultant",
        object_label: "Client Dataset",
        allowed: ok,
        governing_rule: "Dynamic Conflict Class Barrier",
        reason: ok ? "ALLOWED: No competitor conflict." : "DENIED: Rival in same conflict class already accessed.",
        exam_tip: "Permissions update dynamically upon first read.",
      };
    }
    const ok = p.action === "read" ? s >= o : s <= o;
    return {
      model: "Bell-LaPadula (Confidentiality)",
      focus: "Data Secrecy",
      action: p.action,
      subject_label: p.subject_level,
      object_label: p.object_level,
      allowed: ok,
      governing_rule: p.action === "read" ? "Simple Security (No Read Up)" : "*-Property (No Write Down)",
      reason: ok ? "ALLOWED by Bell-LaPadula." : "DENIED by Bell-LaPadula.",
      exam_tip: "No Read Up, No Write Down.",
    };
  },
  generateCisspAiScenario(p: { domain_id: string }): CisspAiScenarioResult {
    const bank = embedded.cissp.question_bank || [];
    const q = bank.find((x) => x.domain_id === p.domain_id) || bank[0];
    const dom = embedded.cissp.curriculum.domains.find((d) => d.id === q.domain_id) || embedded.cissp.curriculum.domains[0];
    return {
      domain_id: q.domain_id,
      domain_code: dom.code,
      domain_title: dom.title,
      difficulty: q.difficulty,
      question_type: q.question_type,
      stem: q.stem,
      options: q.options,
      correct_index: q.correct_index,
      manager_lens: q.manager_lens,
      trap_analysis: q.trap_analysis,
      explanation: q.explanation,
      model_used: "offline-cissp-bank",
    };
  },

  // ── Game Design, Feel & UE5 Gameplay Offline ──
  getGameDesignCurriculum(): GameDesignCurriculum { return embedded.gamedesign.curriculum; },
  simulateGameDesignFeel(p: {
    gravity: number; jump_velocity: number; fall_multiplier: number; coyote_ms: number;
    buffer_ms: number; apex_hang: number; hitstop_ms: number; shake_trauma: number; squash_stretch: number;
  }): GameDesignFeelResult {
    const tApex = Number((p.jump_velocity / Math.max(200, p.gravity)).toFixed(3));
    const h = Number(((p.jump_velocity * p.jump_velocity) / (2 * Math.max(200, p.gravity))).toFixed(1));
    const fallT = Number(Math.sqrt((2 * h) / (Math.max(200, p.gravity) * p.fall_multiplier)).toFixed(3));
    const total = Number((tApex + fallT).toFixed(3));
    const forg = Math.min(100, (p.coyote_ms / 110) * 50 + (p.buffer_ms / 120) * 50);
    const imp = Math.min(100, (p.hitstop_ms / 60) * 40 + p.shake_trauma * 35 + (p.squash_stretch / 0.25) * 25);
    const snap = Math.min(100, Math.max(10, (p.fall_multiplier - 0.8) * 55 + (1 - Math.min(0.8, tApex)) * 35));
    const gs = Number((p.gravity / 980).toFixed(2));
    return {
      peak_height_px: h, time_to_apex_s: tApex, fall_time_s: fallT, total_airtime_s: total,
      snappiness_score: Number(snap.toFixed(1)), forgiveness_score: Number(forg.toFixed(1)),
      impact_score: Number(imp.toFixed(1)), juice_score: Number((forg * 0.35 + imp * 0.35 + snap * 0.3).toFixed(1)),
      feel_profile: p.fall_multiplier >= 1.6 && p.coyote_ms >= 80 ? "Razor-Tight Action Platformer" : p.coyote_ms < 25 ? "Rigid Prototype" : "Balanced Action",
      ue5_equivalents: { GravityScale: gs, FallGravityScale: Number((gs * p.fall_multiplier).toFixed(2)), JumpZVelocity: Math.round(p.jump_velocity * 0.95), AirControl: Number(Math.min(0.95, 0.25 + p.apex_hang * 0.7).toFixed(2)), CoyoteGraceSec: Number((p.coyote_ms / 1000).toFixed(3)), HitstopTimeDilation: p.hitstop_ms > 0 ? 0.05 : 1.0 },
      takeaway: `Offline Feel Solver: peak ${h}px in ${tApex}s, drop in ${fallT}s.`,
    };
  },
  simulateGameDesignEconomy(p: {
    base_damage: number; attacks_per_sec: number; buff_pct: number; buff_count: number; stacking_mode: string;
    crit_chance_pct: number; crit_multiplier: number; target_hp: number; target_armor: number;
    drop_rate_pct: number; hard_pity_pulls: number; xp_curve: string;
  }): GameDesignEconomyResult {
    const buffMult = p.stacking_mode === "multiplicative" ? Math.pow(1 + p.buff_pct / 100, p.buff_count) : 1 + (p.buff_pct / 100) * p.buff_count;
    const critMult = 1 + (p.crit_chance_pct / 100) * (p.crit_multiplier - 1);
    const rawDps = Number((p.base_damage * buffMult * critMult * p.attacks_per_sec).toFixed(1));
    const mit = 100 / (100 + p.target_armor);
    const effDps = Number((rawDps * mit).toFixed(1));
    const armorCurve = Array.from({ length: 11 }, (_, i) => {
      const a = i * 40; const m = 100 / (100 + a); const d = Number((rawDps * m).toFixed(1));
      return { armor: a, mitigation_pct: Number(((1 - m) * 100).toFixed(1)), effective_dps: d, ttk_s: Number((p.target_hp / Math.max(0.1, d)).toFixed(2)) };
    });
    const rate = Math.max(0.005, p.drop_rate_pct / 100);
    const expMean = Number((1 / rate).toFixed(1));
    const step = Math.max(3, Math.ceil(p.hard_pity_pulls / 4));
    const hist = Array.from({ length: 5 }, (_, b) => ({
      band: b < 4 ? `${b * step + 1}–${(b + 1) * step}` : `${b * step + 1}+`,
      pure_rng: b < 4 ? Math.round(500 * rate * step * Math.pow(1 - rate, b * step)) : 45,
      with_pity: b < 4 ? Math.round(125) : 0,
    }));
    const xpLevels = Array.from({ length: 20 }, (_, i) => {
      const lv = i + 1;
      const req = p.xp_curve === "linear" ? 200 * lv : p.xp_curve === "exponential" ? Math.round(100 * Math.pow(1.32, lv - 1)) : 100 * lv * lv;
      return { level: lv, xp_required: req };
    });
    return {
      raw_dps: rawDps, effective_dps: effDps, effective_hp: Number((p.target_hp * (1 + p.target_armor / 100)).toFixed(1)),
      ttk_seconds: Number((p.target_hp / Math.max(0.1, effDps)).toFixed(2)), buff_multiplier: Number(buffMult.toFixed(2)),
      stacking_mode: p.stacking_mode, armor_mitigation_pct: Number(((1 - mit) * 100).toFixed(1)), armor_curve: armorCurve,
      loot_stats: { pure_mean: expMean, pure_p95: Math.round(Math.log(0.05) / Math.log(1 - rate)), pure_max: Math.min(250, Math.round(4.5 / rate)), pity_mean: Number((p.hard_pity_pulls * 0.52).toFixed(1)), pity_p95: p.hard_pity_pulls - 1, pity_max: p.hard_pity_pulls, histogram: hist },
      xp_curve: p.xp_curve, xp_levels: xpLevels, takeaway: `Offline balance: ${effDps} eff. DPS (${(p.target_hp / Math.max(0.1, effDps)).toFixed(2)}s TTK).`,
    };
  },

  // ── Game Engineering & UE5 Systems Offline ──
  getGameEngCurriculum(): GameEngCurriculum { return embedded.gameeng.curriculum; },
  simulateGameEngPathfinding(p: { algorithm: string; heuristic?: string; width?: number; height?: number; start?: number[]; goal?: number[]; walls?: number[][]; mud?: number[][] }): GameEngPathResult {
    const W = p.width || 20; const H = p.height || 12;
    const s = p.start || [1, 6]; const g = p.goal || [W - 2, 6];
    const key = (x: number, y: number) => `${x},${y}`;
    const walls = new Set((p.walls || []).map((pt) => key(pt[0], pt[1])));
    const mud = new Set((p.mud || []).map((pt) => key(pt[0], pt[1])));
    walls.delete(key(s[0], s[1])); walls.delete(key(g[0], g[1]));
    const algo = p.algorithm || "astar";
    const visited: [number, number][] = [];
    const parent: Record<string, string | null> = { [key(s[0], s[1])]: null };
    const dist: Record<string, number> = { [key(s[0], s[1])]: 0 };
    const q: { x: number; y: number; f: number }[] = [{ x: s[0], y: s[1], f: 0 }];
    const seen = new Set<string>();
    let found = false;
    while (q.length > 0) {
      if (algo !== "bfs") q.sort((a, b) => a.f - b.f);
      const cur = q.shift()!;
      const ck = key(cur.x, cur.y);
      if (seen.has(ck)) continue;
      seen.add(ck);
      visited.push([cur.x, cur.y]);
      if (cur.x === g[0] && cur.y === g[1]) { found = true; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cur.x + dx; const ny = cur.y + dy;
        const nk = key(nx, ny);
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || walls.has(nk)) continue;
        const stepC = algo === "bfs" ? 1 : mud.has(nk) ? 4 : 1;
        const ng = dist[ck] + stepC;
        if (dist[nk] === undefined || ng < dist[nk]) {
          dist[nk] = ng; parent[nk] = ck;
          const h = algo === "astar" ? (p.heuristic === "euclidean" ? Math.hypot(nx - g[0], ny - g[1]) : Math.abs(nx - g[0]) + Math.abs(ny - g[1])) : 0;
          q.push({ x: nx, y: ny, f: ng + h });
        }
      }
    }
    const path: [number, number][] = [];
    if (found) {
      let ck: string | null = key(g[0], g[1]);
      while (ck) { const [px, py] = ck.split(",").map(Number); path.push([px, py]); ck = parent[ck] ?? null; }
      path.reverse();
    }
    const trueCost = path.slice(1).reduce((a, pt) => a + (mud.has(key(pt[0], pt[1])) ? 4 : 1), 0);
    const mudCrossed = path.slice(1).filter((pt) => mud.has(key(pt[0], pt[1]))).length;
    return { algorithm: algo as any, heuristic: p.heuristic || "manhattan", width: W, height: H, found, visited_order: visited, path, nodes_explored: visited.length, path_steps: Math.max(0, path.length - 1), total_cost: trueCost, mud_crossed: mudCrossed, takeaway: `Offline ${algo.toUpperCase()}: explored ${visited.length} tiles (cost=${trueCost}).` };
  },
  generateGameEngProcgen(p: { algorithm: string; seed: number; wall_pct?: number; smooth_steps?: number }): GameEngProcgenResult {
    const W = 32; const H = 20;
    let s = (p.seed || 1337) >>> 0;
    const nextRand = () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; };
    const grid: number[][] = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 0 : nextRand() * 100 < (p.wall_pct || 45) ? 0 : 1)));
    return { algorithm: (p.algorithm || "cellular_caves") as any, seed: p.seed, width: W, height: H, grid, metrics: { open_floor_pct: 55 }, legend: [{ code: 0, label: "Wall", color: "#1e293b" }, { code: 1, label: "Floor", color: "#38bdf8" }], takeaway: "Generated seeded offline world grid." };
  },
  simulateGameEngNetcode(p: { mode: string; ping_ms: number; jitter_ms: number; packet_loss_pct: number }): GameEngNetcodeResult {
    const snaps = Array.from({ length: 60 }, (_, t) => {
      const sx = Math.abs(((t * 3) % 160) - 80) + 10;
      const err = p.mode === "naive" ? Number((p.ping_ms * 0.06).toFixed(1)) : Number((p.jitter_ms * 0.04).toFixed(1));
      return { tick: t, client_x: p.mode === "naive" ? Math.max(0, sx - err) : sx, server_x: sx, remote_interp_x: Math.max(0, sx - 5), error: err, dropped: false };
    });
    const desync = Number((p.ping_ms * 0.045).toFixed(1));
    return { mode: (p.mode || "prediction_reconciliation") as any, ping_ms: p.ping_ms, jitter_ms: p.jitter_ms, packet_loss_pct: p.packet_loss_pct, delay_ticks: Math.round(p.ping_ms / 100), avg_error: snaps[0].error, max_error: snaps[0].error, desync_offset_units: desync, hit_without_rewind: desync <= 6, hit_with_rewind: true, snapshots: snaps, takeaway: "Offline Netcode Simulator ready." };
  },

  // ── Foundations, Physics & Phase A Prereqs Offline ──
  getLinalgCurriculum() { return embedded.linalg.curriculum; },
  getProbStatsCurriculum() { return embedded.probstats.curriculum; },
  getNetworkingCurriculum() { return embedded.networking.curriculum; },
  getPhysicsCurriculum(): import("../core/types").PhysicsCurriculum { return (embedded as Record<string, any>).physics.curriculum; },
  getAlgebraCurriculum(): import("../core/types").AlgebraCurriculum { return (embedded as Record<string, any>).algebra.curriculum; },
  getCalculusCurriculum(): import("../core/types").CalculusCurriculum { return (embedded as Record<string, any>).calculus.curriculum; },
  getSystemsCurriculum(): import("../core/types").SystemsCurriculum { return (embedded as Record<string, any>).systems.curriculum; },
  getCellBioCurriculum(): import("../core/types").CellBioCurriculum { return (embedded as Record<string, any>).cellbio.curriculum; },
  getAlgorithmsCurriculum(): import("../core/types").AlgorithmsCurriculum { return (embedded as Record<string, any>).algorithms.curriculum; },
  getEconomicsCurriculum(): import("../core/types").EconomicsCurriculum { return (embedded as Record<string, any>).economics.curriculum; },
  getRhetoricCurriculum(): import("../core/types").RhetoricCurriculum { return (embedded as Record<string, any>).rhetoric.curriculum; },
  getCogPsychCurriculum(): import("../core/types").CogPsychCurriculum { return (embedded as Record<string, any>).cogpsych.curriculum; },
  getLogicCurriculum(): import("../core/types").LogicCurriculum { return (embedded as Record<string, any>).logic.curriculum; },
  getMusicCurriculum(): import("../core/types").MusicCurriculum { return (embedded as Record<string, any>).music.curriculum; },
  getAstroCurriculum(): import("../core/types").AstroCurriculum { return (embedded as Record<string, any>).astro.curriculum; },
  getGeopoliticsCurriculum(): import("../core/types").GeopoliticsCurriculum { return (embedded as Record<string, any>).geopolitics.curriculum; },
  getReligionCurriculum(): ReligionCurriculum { return (embedded as Record<string, any>).religion.curriculum; },

  analyzeReligionLineageOffline(payload: { era_year?: number; focus_trunk?: string; selected_event_id?: string }): ReligionLineageResult {
    const eraYear = Math.max(-2200, Math.min(2026, payload.era_year ?? 1750));
    const trunk = payload.focus_trunk || "all";
    const nodes = [
      { id: "ancient-near-east", label: "Ancient Near East", year: -2200, trunk: "Abrahamic", parent: null, y: 14, accent: "#94a3b8", summary: "Early covenant motifs & temple cities." },
      { id: "zoroastrian-roots", label: "Zoroastrianism", year: -1000, trunk: "Abrahamic", parent: "ancient-near-east", y: 6, accent: "#f59e0b", summary: "Asha vs Druj cosmic dualism." },
      { id: "israelite-judaism", label: "Second Temple Judaism", year: -1200, trunk: "Abrahamic", parent: "ancient-near-east", y: 18, accent: "#38bdf8", summary: "Portable Torah canon." },
      { id: "rabbinic-judaism", label: "Rabbinic Talmud", year: 200, trunk: "Abrahamic", parent: "israelite-judaism", y: 10, accent: "#38bdf8", summary: "Distributed debate network." },
      { id: "early-christianity", label: "Early Christianity & Nicaea", year: 30, trunk: "Abrahamic", parent: "israelite-judaism", y: 24, accent: "#818cf8", summary: "Universal creedal communion." },
      { id: "reformation-split", label: "1517 Reformation", year: 1517, trunk: "Abrahamic", parent: "early-christianity", y: 20, accent: "#818cf8", summary: "Print-accelerated denominations." },
      { id: "lds-restoration", label: "Latter-day Saints (Joseph Smith 1830)", year: 1830, trunk: "Abrahamic", parent: "reformation-split", y: 29, accent: "#60a5fa", summary: "Open prophetic canon & Zion lay solidarity." },
      { id: "islam-emergence", label: "Islam (Sunni/Shia/Sufi)", year: 610, trunk: "Abrahamic", parent: "israelite-judaism", y: 36, accent: "#10b981", summary: "Recited canon & Isnad provenance." },
      { id: "indus-vedic", label: "Vedic Oral Checksums", year: -1500, trunk: "Dharmic", parent: null, y: 49, accent: "#f97316", summary: "11 recitation permutations." },
      { id: "upanishadic-hinduism", label: "Advaita & Bhakti", year: -700, trunk: "Dharmic", parent: "indus-vedic", y: 44, accent: "#f97316", summary: "Brahman/Atman synthesis." },
      { id: "sramana-jainism", label: "Jainism (Mahāvīra & Anekāntavāda)", year: -550, trunk: "Dharmic", parent: "indus-vedic", y: 54, accent: "#fb7185", summary: "Zero Creator; bio-centric Ahimsā & sevenfold logic." },
      { id: "sramana-buddhism", label: "Buddhism (Theravada/Mahayana)", year: -500, trunk: "Dharmic", parent: "indus-vedic", y: 62, accent: "#fbbf24", summary: "Anatta & emptiness dialectics." },
      { id: "sikhism-synthesis", label: "Sikhism (1499)", year: 1499, trunk: "Synthesis & Secular", parent: "upanishadic-hinduism", y: 41, accent: "#a855f7", summary: "Adi Granth Eternal Guru." },
      { id: "confucian-ruism", label: "Confucianism", year: -500, trunk: "East Asian", parent: null, y: 67, accent: "#ec4899", summary: "Civic Li & Ren tuning." },
      { id: "daoism-path", label: "Daoism", year: -400, trunk: "East Asian", parent: null, y: 75, accent: "#14b8a6", summary: "Wu Wei spontaneity." },
      { id: "shinto-kami", label: "Shinto (Kami Ecology)", year: -300, trunk: "East Asian", parent: null, y: 82, accent: "#f472b6", summary: "Immanent Kami nature veneration." },
      { id: "stoicism-stoa", label: "Classical Stoicism", year: -300, trunk: "Synthesis & Secular", parent: null, y: 89, accent: "#06b6d4", summary: "Prohairesis & virtue." },
      { id: "humanism-enlightenment", label: "Secular Humanism", year: 1750, trunk: "Synthesis & Secular", parent: "stoicism-stoa", y: 93, accent: "#38bdf8", summary: "Empirical human dignity." },
      { id: "effective-altruism-node", label: "Effective Altruism", year: 2009, trunk: "Synthesis & Secular", parent: "humanism-enlightenment", y: 97, accent: "#22d3ee", summary: "10% pledge & global triage." },
    ].filter((n) => n.year <= eraYear && (trunk === "all" || n.trunk === trunk));
    const vis = new Set(nodes.map((n) => n.id));
    const edges = nodes.filter((n) => n.parent && vis.has(n.parent)).map((n) => ({ from: n.parent!, to: n.id, trunk: n.trunk, accent: n.accent }));
    const syncretism_edges = [
      { from: "zoroastrian-roots", to: "israelite-judaism", label: "Persian dualism", accent: "#f59e0b" },
      { from: "sramana-buddhism", to: "daoism-path", label: "Chan / Zen", accent: "#14b8a6" },
      { from: "islam-emergence", to: "sikhism-synthesis", label: "Sufi-Bhakti bridge", accent: "#a855f7" },
      { from: "sramana-buddhism", to: "shinto-kami", label: "Shinbutsu-shūgō", accent: "#f472b6" },
    ].filter((e) => vis.has(e.from) && vis.has(e.to));
    const ev = { id: "axial-pivot", year: -500, title: "Axial Age Pivot (~500 BCE)", trunk: "Global Convergence", driver: "Urbanization & Literacy", mechanism: "Turns ritual bargains into portable interior ethics.", branch_outcome: "Parallel traditions converge independently." };
    return { era_year: eraYear, focus_trunk: trunk, visible_nodes: nodes, edges, syncretism_edges, events: eraYear >= -500 ? [ev] : [], active_event: eraYear >= -500 ? ev : null, active_branch_count: nodes.length };
  },

  analyzeReligionFrameworkOffline(payload: { tradition_ids: string[]; dilemma_id?: string }): ReligionFrameworkResult {
    const curr = this.getReligionCurriculum();
    const interactiveList = curr.atlas.traditions;
    const aliases: Record<string, string> = { stoic_secular: "stoicism", mormonism: "latter_day_saints", lds: "latter_day_saints" };
    const picked = (payload.tradition_ids?.length ? payload.tradition_ids : ["judaism", "buddhism", "effective_altruism"])
      .map((x) => aliases[x] || x)
      .filter((x, i, a) => a.indexOf(x) === i)
      .slice(0, 4);
    const axesMap: Record<string, { time_linearity: number; canon_centralization: number; transcendence: number; orthopraxy_weight: number; signaling_cost: number; communal_focus: number }> = {
      judaism: { time_linearity: 88, canon_centralization: 84, transcendence: 92, orthopraxy_weight: 94, signaling_cost: 88, communal_focus: 90 },
      christianity: { time_linearity: 96, canon_centralization: 82, transcendence: 85, orthopraxy_weight: 54, signaling_cost: 62, communal_focus: 80 },
      islam: { time_linearity: 94, canon_centralization: 96, transcendence: 98, orthopraxy_weight: 92, signaling_cost: 85, communal_focus: 92 },
      latter_day_saints: { time_linearity: 95, canon_centralization: 96, transcendence: 68, orthopraxy_weight: 91, signaling_cost: 93, communal_focus: 96 },
      hinduism: { time_linearity: 14, canon_centralization: 36, transcendence: 55, orthopraxy_weight: 78, signaling_cost: 68, communal_focus: 64 },
      buddhism: { time_linearity: 26, canon_centralization: 48, transcendence: 38, orthopraxy_weight: 82, signaling_cost: 74, communal_focus: 68 },
      daoism: { time_linearity: 18, canon_centralization: 22, transcendence: 28, orthopraxy_weight: 58, signaling_cost: 34, communal_focus: 35 },
      confucianism: { time_linearity: 52, canon_centralization: 76, transcendence: 24, orthopraxy_weight: 95, signaling_cost: 78, communal_focus: 96 },
      sikhism: { time_linearity: 68, canon_centralization: 94, transcendence: 76, orthopraxy_weight: 86, signaling_cost: 92, communal_focus: 94 },
      stoicism: { time_linearity: 45, canon_centralization: 28, transcendence: 34, orthopraxy_weight: 84, signaling_cost: 42, communal_focus: 68 },
      humanism: { time_linearity: 82, canon_centralization: 14, transcendence: 6, orthopraxy_weight: 52, signaling_cost: 20, communal_focus: 72 },
      effective_altruism: { time_linearity: 96, canon_centralization: 32, transcendence: 5, orthopraxy_weight: 88, signaling_cost: 76, communal_focus: 84 },
      zoroastrianism: { time_linearity: 94, canon_centralization: 72, transcendence: 88, orthopraxy_weight: 82, signaling_cost: 76, communal_focus: 80 },
      jainism: { time_linearity: 12, canon_centralization: 64, transcendence: 18, orthopraxy_weight: 98, signaling_cost: 98, communal_focus: 74 },
      shinto: { time_linearity: 28, canon_centralization: 18, transcendence: 22, orthopraxy_weight: 84, signaling_cost: 44, communal_focus: 82 },
      indigenous_animism: { time_linearity: 16, canon_centralization: 15, transcendence: 20, orthopraxy_weight: 90, signaling_cost: 70, communal_focus: 95 },
    };
    const colors: Record<string, string> = { judaism: "#38bdf8", christianity: "#818cf8", islam: "#10b981", latter_day_saints: "#60a5fa", hinduism: "#f97316", buddhism: "#fbbf24", daoism: "#14b8a6", confucianism: "#ec4899", sikhism: "#a855f7", stoicism: "#06b6d4", humanism: "#38bdf8", effective_altruism: "#22d3ee", zoroastrianism: "#f59e0b", jainism: "#fb7185", shinto: "#f472b6", indigenous_animism: "#34d399" };
    return {
      dilemma: {
        id: payload.dilemma_id || "first_cause",
        title: "First Cause vs. Dependent Loops",
        question: "Must causal reality rest on an Uncaused Ground—or operate via mutual dependence?",
        thinker_a: "Thomas Aquinas (Pure Act)",
        thesis_a: "Hierarchical contingent links need an Uncaused Sustainer right now.",
        thinker_b: "Nāgārjuna (Madhyamaka)",
        thesis_b: "Independent self-essence (svabhāva) prevents causality; emptiness connects everything.",
        synthesis_tension: "Necessary asymmetric anchor vs. symmetric interdependent web.",
      },
      axes_meta: [
        { key: "time_linearity", label: "Linear Time", low_label: "0 = Cyclic", high_label: "100 = Directional", description: "Cycles vs directional history" },
        { key: "canon_centralization", label: "Canon Centrality", low_label: "0 = Open", high_label: "100 = Fixed", description: "Formal canon centralization" },
        { key: "transcendence", label: "Transcendence", low_label: "0 = Immanent", high_label: "100 = Creator", description: "Immanent vs Creator beyond nature" },
        { key: "orthopraxy_weight", label: "Orthopraxy Weight", low_label: "0 = Creed", high_label: "100 = Practice", description: "Embodied rules vs abstract creed" },
        { key: "signaling_cost", label: "Signaling Cost", low_label: "0 = Low Barrier", high_label: "100 = CREDs", description: "Costly free-rider screening" },
        { key: "communal_focus", label: "Communal Bond", low_label: "0 = Solitary", high_label: "100 = Mutual-Aid", description: "Dense mutual-aid bond" },
      ],
      compared: picked.map((tid) => {
        const meta = interactiveList.find((x) => x.id === tid) || interactiveList[0];
        return {
          id: tid,
          name: meta.name,
          family: meta.family,
          accent: colors[tid] || "#fbbf24",
          axes: axesMap[tid] || axesMap.buddhism,
          branches: meta.branches.split(",").map((s) => s.trim()),
          core_text: meta.core_text,
          primary_goal: meta.goal,
          core_axiom: meta.axiom,
          dilemma_axiom: meta.goal,
          dilemma_reasoning: meta.axiom,
          dilemma_verdict: meta.goal,
        };
      }),
      all_traditions: interactiveList.map((x) => ({ id: x.id, name: x.name, family: x.family, accent: colors[x.id] || "#fbbf24" })),
      all_dilemmas: [{ id: "first_cause", title: "First Cause vs Dependent Loops" }, { id: "truth_vs_life", title: "Truth vs Life Override" }],
    };
  },

  analyzeReligionMindTechOffline(payload: { mode?: string; coupling_k?: number; breath_bpm?: number; ritual_cost?: number; free_rider_temptation?: number; attention_anchor?: number; practice_preset?: string }): ReligionMindTechResult {
    const k = payload.coupling_k ?? 1.6;
    const bpm = payload.breath_bpm ?? 6.0;
    const cost = payload.ritual_cost ?? 55;
    const tempt = payload.free_rider_temptation ?? 45;
    const anchor = payload.attention_anchor ?? 72;
    const r = Math.min(0.98, Math.max(0.12, 1 / (1 + Math.exp(-(k - 1.1) * 2.2))));
    const stab = Math.max(8, Math.min(98, 52 + 0.65 * (cost + r * 22 - 0.85 * tempt)));
    const vagal = Math.max(15, Math.min(97, 96 * Math.exp(-0.5 * Math.pow((bpm - 6) / 3.4, 2))));
    const dmn = Math.max(10, Math.min(94, (0.55 * anchor + 0.3 * vagal) * 0.85));
    return {
      mode: payload.mode || "synchrony",
      final_synchrony_r: Number(r.toFixed(3)),
      r_trajectory: Array.from({ length: 16 }, (_, i) => Number((0.18 + (r - 0.18) * (i / 15)).toFixed(3))),
      agent_phases: Array.from({ length: 24 }, (_, i) => Number((((1 - r) * i * 0.4) % (2 * Math.PI)).toFixed(3))),
      cooperation_stability: Number(stab.toFixed(1)),
      cooperation_regime: stab >= 68 ? "High-Trust Cooperative Equilibrium" : stab >= 42 ? "Mixed Equilibrium" : "Free-Rider Collapse",
      vagal_coherence: Number(vagal.toFixed(1)),
      breath_hz: Number((bpm / 60).toFixed(3)),
      dmn_suppression: Number(dmn.toFixed(1)),
      cognitive_clarity: Number(Math.min(99, 0.5 * dmn + 0.35 * vagal + 14).toFixed(1)),
      preset_info: { name: payload.practice_preset || "Śamatha", tradition: "Comparative Mind-Tech", mechanism: "Reduces predictive DMN chatter via attentional anchoring.", dmn_gain: 1.1, clarity_bonus: 14 },
      insight: `Synchrony R=${r.toFixed(2)}, cooperation=${stab.toFixed(1)}%, vagal=${vagal.toFixed(1)}%.`,
    };
  },

  // ── Shared Quiz, SRS, Labs, Tutor, Rubric ──
  submitQuiz(questionId: string, selectedIndex: number, factoryId = "orgo") {
    const pool =
      factoryId === "quantum"
        ? embedded.quantum.curriculum.quiz_questions
        : factoryId === "cyber"
        ? embedded.cyber.curriculum.quiz_questions
        : factoryId === "ml"
        ? embedded.ml.curriculum.quiz_questions
        : factoryId === "llm"
        ? embedded.llm.curriculum.quiz_questions
        : factoryId === "agents"
        ? embedded.agents.curriculum.quiz_questions
        : factoryId === "genchem"
        ? embedded.genchem.curriculum.quiz_questions
        : factoryId === "biochem"
        ? embedded.biochem.curriculum.quiz_questions
        : factoryId === "culinary"
        ? embedded.culinary.curriculum.quiz_questions
        : factoryId === "gamedesign"
        ? embedded.gamedesign.curriculum.quiz_questions
        : factoryId === "gameeng"
        ? embedded.gameeng.curriculum.quiz_questions
        : factoryId === "linalg"
        ? embedded.linalg.curriculum.quiz_questions
        : factoryId === "probstats"
        ? embedded.probstats.curriculum.quiz_questions
        : factoryId === "networking"
        ? embedded.networking.curriculum.quiz_questions
        : factoryId === "physics"
        ? ((embedded as Record<string, any>).physics.curriculum as import("../core/types").PhysicsCurriculum).quiz_questions
        : factoryId === "algebra"
        ? ((embedded as Record<string, any>).algebra.curriculum as import("../core/types").AlgebraCurriculum).quiz_questions
        : factoryId === "calculus"
        ? ((embedded as Record<string, any>).calculus.curriculum as import("../core/types").CalculusCurriculum).quiz_questions
        : factoryId === "systems"
        ? ((embedded as Record<string, any>).systems.curriculum as import("../core/types").SystemsCurriculum).quiz_questions
        : factoryId === "cellbio"
        ? ((embedded as Record<string, any>).cellbio.curriculum as import("../core/types").CellBioCurriculum).quiz_questions
        : factoryId === "algorithms"
        ? ((embedded as Record<string, any>).algorithms.curriculum as import("../core/types").AlgorithmsCurriculum).quiz_questions
        : factoryId === "economics"
        ? ((embedded as Record<string, any>).economics.curriculum as import("../core/types").EconomicsCurriculum).quiz_questions
        : factoryId === "rhetoric"
        ? ((embedded as Record<string, any>).rhetoric.curriculum as import("../core/types").RhetoricCurriculum).quiz_questions
        : factoryId === "cogpsych"
        ? ((embedded as Record<string, any>).cogpsych.curriculum as import("../core/types").CogPsychCurriculum).quiz_questions
        : factoryId === "logic"
        ? ((embedded as Record<string, any>).logic.curriculum as import("../core/types").LogicCurriculum).quiz_questions
        : factoryId === "music"
        ? ((embedded as Record<string, any>).music.curriculum as import("../core/types").MusicCurriculum).quiz_questions
        : factoryId === "astro"
        ? ((embedded as Record<string, any>).astro.curriculum as import("../core/types").AstroCurriculum).quiz_questions
        : factoryId === "geopolitics"
        ? ((embedded as Record<string, any>).geopolitics.curriculum as import("../core/types").GeopoliticsCurriculum).quiz_questions
        : factoryId === "religion"
        ? ((embedded as Record<string, any>).religion.curriculum as ReligionCurriculum).quiz_questions
        : factoryId === "philosophy"
        ? (((embedded as Record<string, any>).philosophy?.curriculum as PhilosophyCurriculum | undefined)?.quiz_questions || [])
        : embedded.orgo.curriculum.quiz_questions;
    const q = pool.find((x) => x.id === questionId);
    if (!q) throw new Error("Question not found");
    const correct = q.correct_index === selectedIndex;
    const state = loadState();
    state.drills.unshift({ id: Date.now(), factory_id: factoryId, drill_type: "quiz", topic: q.unit_id, prompt: q.question, user_answer: q.options[selectedIndex], score: correct ? 100 : 0, created_at: new Date().toISOString() });
    saveState(state);
    return { correct, correct_index: q.correct_index, explanation: q.explanation };
  },
  listSrsCards(factoryId = "orgo", unitId?: string, dueOnly = false, factoryIds?: string[]): { cards: SrsCard[]; summary: SrsSummary } {
    const state = loadState();
    const settings = getEffectiveSrsSettings(state);
    const nowMs = Date.now();
    const allowSet = factoryIds && factoryIds.length > 0 ? new Set(factoryIds) : null;
    let cards = state.cards
      .filter((c) => (allowSet ? allowSet.has(c.factory_id) : !factoryId || c.factory_id === factoryId))
      .map((c) => ({ ...c, is_due: !c.due_at || new Date(c.due_at).getTime() <= nowMs, next_intervals: computeNextIntervalsClient(c, settings) }));
    if (unitId) cards = cards.filter((c) => c.unit_id === unitId);
    if (dueOnly) cards = cards.filter((c) => c.is_due);
    return { cards, summary: computeSummary(state, allowSet ? undefined : factoryId) };
  },
  reviewSrsCard(cardId: string, rating: 1 | 2 | 3 | 4): { card: SrsCard; summary: SrsSummary } {
    const state = loadState();
    const settings = getEffectiveSrsSettings(state);
    const idx = state.cards.findIndex((c) => c.id === cardId);
    if (idx < 0) throw new Error("Card not found");
    const c = { ...state.cards[idx] };
    const now = new Date();
    const nowMs = now.getTime();
    if (settings.scheduler === "fsrs") {
      const step = computeFsrsNextClient({
        stability: c.fsrs_stability,
        difficulty: c.fsrs_difficulty,
        elapsed_days: computeElapsedDaysClient(c.last_reviewed_at, nowMs),
        repetitions: c.repetitions,
        lapses: c.lapses,
        rating,
        desired_retention: settings.desired_retention,
        nowMs,
      });
      c.fsrs_stability = step.fsrs_stability;
      c.fsrs_difficulty = step.fsrs_difficulty;
      c.ease_factor = step.ease_factor;
      c.interval_days = step.interval_days;
      c.repetitions = step.repetitions;
      c.lapses = step.lapses;
      c.state = step.state;
      c.due_at = step.due_at;
    } else if (rating === 1) {
      c.repetitions = 0; c.interval_days = 0; c.ease_factor = Math.max(1.3, Number((c.ease_factor - 0.2).toFixed(2))); c.lapses += 1; c.state = "learning"; c.due_at = new Date(nowMs + 600000).toISOString();
    } else {
      const days = rating === 2 ? (c.repetitions === 0 ? 1 : c.repetitions === 1 ? 3 : Math.round(c.interval_days * 1.2)) : rating === 3 ? (c.repetitions === 0 ? 1 : c.repetitions === 1 ? 6 : Math.round(c.interval_days * c.ease_factor)) : (c.repetitions === 0 ? 4 : c.repetitions === 1 ? 10 : Math.round(c.interval_days * c.ease_factor * 1.3));
      c.repetitions += 1; c.interval_days = Math.max(1, days);
      c.state = c.interval_days >= 14 ? "mastered" : "review";
      c.due_at = new Date(nowMs + c.interval_days * 86400000).toISOString();
    }
    c.last_reviewed_at = now.toISOString(); c.is_due = false; c.next_intervals = computeNextIntervalsClient(c, settings);
    state.cards[idx] = c; state.streak_dates.push(now.toISOString().slice(0, 10)); saveState(state);
    return { card: c, summary: computeSummary(state, c.factory_id) };
  },
  createSrsCard(payload: any): SrsCard {
    const state = loadState();
    const card: SrsCard = { ...payload, id: `${payload.factory_id}-custom-${Date.now().toString(36)}`, difficulty: "core", card_type: "custom", ease_factor: 2.5, interval_days: 0, repetitions: 0, lapses: 0, state: "new", is_due: true, due_at: new Date().toISOString(), last_reviewed_at: null, next_intervals: { "1": "10m", "2": "1d", "3": "1d", "4": "4d" } };
    state.cards.unshift(card); saveState(state); return card;
  },
  getFactoryLabs(factoryId: string): any[] {
    return (embedded as any)[factoryId]?.curriculum?.labs || [];
  },
  getLabProgress(): Record<string, boolean> { return loadState().lab_steps; },
  toggleLabProgress(stepId: string, completed: boolean): Record<string, boolean> {
    const state = loadState(); state.lab_steps[stepId] = completed; saveState(state); return { ...state.lab_steps };
  },
  gradeRubricOffline(rubricCriteria: string[], modelAnswer: string, userAnswer: string): RubricGradeResult {
    const lower = userAnswer.toLowerCase();
    const criteriaScores = rubricCriteria.map((criterion) => ({ criterion, met: (criterion.toLowerCase().match(/[a-z0-9]{4,}/g) || []).some((w) => lower.includes(w)) }));
    const score = userAnswer.trim().length < 8 ? 10 : Math.min(100, Math.round((criteriaScores.filter((c) => c.met).length / Math.max(1, rubricCriteria.length)) * 100));
    return { score, verdict: score >= 80 ? "Strong Mastery" : score >= 50 ? "Developing" : "Needs Deeper Mechanism", criteria_scores: criteriaScores, strengths: criteriaScores.filter((c) => c.met).map((c) => c.criterion), gaps: criteriaScores.filter((c) => !c.met).map((c) => c.criterion), next_step: "Compare against the reference answer.", model_answer: modelAnswer, model_used: "offline-rubric" };
  },
  getTutorReplyOffline(contextKey: string, topic: string, contextText: string, message: string, revealAnswer: boolean) {
    const state = loadState();
    const list = (state.tutor_history[contextKey] = state.tutor_history[contextKey] || []);
    const reply = revealAnswer ? `**Offline Principle (${topic})**\n\n${contextText}` : `**Socratic Hint (${topic} — Portable Mode)**\n\nCue: ${contextText}\n\nWhat physical or logical invariant determines the next step?`;
    list.push({ role: "user", content: message }); list.push({ role: "assistant", content: reply, model_used: "offline-portable" });
    saveState(state); return { reply, model_used: "offline-portable" };
  },
  getTutorHistory(contextKey: string): TutorChatMessage[] { return loadState().tutor_history[contextKey] || []; },
  clearTutorHistory(contextKey: string) { const s = loadState(); delete s.tutor_history[contextKey]; saveState(s); },
  listSavedTutorDiscussionsOffline(factoryId?: string, q?: string): SavedTutorDiscussion[] {
    let list = [...(loadState().saved_tutor_discussions || [])];
    if (factoryId) list = list.filter((d) => d.factory_id === factoryId);
    if (q && q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(needle) ||
          d.topic.toLowerCase().includes(needle) ||
          d.summary_preview.toLowerCase().includes(needle) ||
          d.messages.some((m) => m.content.toLowerCase().includes(needle))
      );
    }
    return list.sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || "") || b.id - a.id);
  },
  saveTutorDiscussionOffline(payload: {
    factory_id: string;
    context_key: string;
    title?: string;
    topic?: string;
    messages?: TutorChatMessage[];
    discussion_id?: number | null;
  }): SavedTutorDiscussion {
    const state = loadState();
    const list = state.saved_tutor_discussions || [];
    const msgs = (payload.messages && payload.messages.length ? payload.messages : state.tutor_history[payload.context_key] || []).filter(
      (m) => (m.role === "user" || m.role === "assistant") && m.content.trim()
    );
    if (msgs.length === 0) throw new Error("No tutor messages to save yet.");
    const fMeta = embedded.factories.find((f) => f.id === payload.factory_id);
    const factoryName = fMeta?.name || payload.factory_id;
    const topicClean = (payload.topic || "").trim() || factoryName;
    const firstUser = msgs.find((m) => m.role === "user")?.content || "";
    const firstLine = firstUser.replace(/\s+/g, " ").trim();
    const titleClean =
      (payload.title || "").trim().slice(0, 200) ||
      (firstLine ? (firstLine.length > 72 ? `${firstLine.slice(0, 69)}...` : firstLine) : topicClean || `${factoryName} Discussion`);
    const previewRaw = (msgs.find((m) => m.role === "assistant")?.content || msgs[0].content).replace(/\s+/g, " ").trim();
    const summaryPreview = previewRaw.length > 220 ? `${previewRaw.slice(0, 217)}...` : previewRaw;
    const nowIso = new Date().toISOString();
    if (payload.discussion_id != null) {
      const idx = list.findIndex((d) => d.id === payload.discussion_id);
      if (idx < 0) throw new Error("Saved discussion not found.");
      const updated: SavedTutorDiscussion = {
        ...list[idx],
        title: titleClean,
        topic: topicClean,
        summary_preview: summaryPreview,
        message_count: msgs.length,
        messages: msgs.map((m) => ({ ...m })),
        updated_at: nowIso,
      };
      list[idx] = updated;
      state.saved_tutor_discussions = list;
      saveState(state);
      return updated;
    }
    const created: SavedTutorDiscussion = {
      id: Date.now(),
      factory_id: payload.factory_id,
      factory_name: factoryName,
      context_key: payload.context_key,
      title: titleClean,
      topic: topicClean,
      summary_preview: summaryPreview,
      message_count: msgs.length,
      messages: msgs.map((m) => ({ ...m })),
      created_at: nowIso,
      updated_at: nowIso,
    };
    state.saved_tutor_discussions = [created, ...list];
    saveState(state);
    return created;
  },
  renameSavedTutorDiscussionOffline(discussionId: number, title: string): SavedTutorDiscussion {
    const state = loadState();
    const list = state.saved_tutor_discussions || [];
    const idx = list.findIndex((d) => d.id === discussionId);
    if (idx < 0) throw new Error("Saved discussion not found.");
    const clean = title.trim().slice(0, 200);
    if (!clean) throw new Error("Discussion title cannot be empty.");
    list[idx] = { ...list[idx], title: clean, updated_at: new Date().toISOString() };
    state.saved_tutor_discussions = list;
    saveState(state);
    return list[idx];
  },
  restoreSavedTutorDiscussionOffline(
    discussionId: number,
    _factoryId?: string,
    contextKey?: string
  ): { status: string; discussion: SavedTutorDiscussion; messages: TutorChatMessage[] } {
    const state = loadState();
    const item = (state.saved_tutor_discussions || []).find((d) => d.id === discussionId);
    if (!item) throw new Error("Saved discussion not found.");
    const targetKey = contextKey || item.context_key;
    const restored = item.messages.map((m) => ({ ...m }));
    state.tutor_history[targetKey] = restored;
    saveState(state);
    return { status: "restored", discussion: item, messages: restored };
  },
  deleteSavedTutorDiscussionOffline(discussionId: number): void {
    const state = loadState();
    state.saved_tutor_discussions = (state.saved_tutor_discussions || []).filter((d) => d.id !== discussionId);
    saveState(state);
  },
  generateDrillOffline(unitTitle: string, topic: string): CustomDrillQuestion {
    return { unit_title: unitTitle, topic, question: `[${topic}] Core conceptual check in ${unitTitle}: what invariant controls stability/outcome here?`, options: ["Fundamental boundary/invariant match", "Arbitrary external constant", "Unrelated naming label", "Reverse polarity swap"], correct_index: 0, explanation: "Always trace the governing physical/logical boundary condition first.", hint: "Check first principles.", model_used: "offline-portable" };
  },
  explainConceptOffline(factoryId: string, term: string, contextText?: string): { term: string; explanation: string; model_used: string } {
    const q = term.trim().toLowerCase();
    const fObj = (embedded as Record<string, any>)[factoryId];
    const glossary: any[] = fObj?.curriculum?.glossary || fObj?.curriculum?.atlas?.glossary || [];
    const hit = glossary.find((g) => String(g.term || "").toLowerCase().includes(q));
    if (hit) {
      return { term, explanation: String(hit.intuition || hit.definition || ""), model_used: "offline-glossary" };
    }
    const cardHit = loadState().cards.find((c) => c.factory_id === factoryId && (`${c.topic} ${c.front}`.toLowerCase().includes(q)));
    if (cardHit) {
      return { term, explanation: cardHit.back, model_used: "offline-srs" };
    }
    return {
      term,
      explanation: `'${term}' appears in this section (${(contextText || factoryId).slice(0, 120)}). Open the Atlas Glossary or live server AI Coach for deeper examples.`,
      model_used: "offline-portable",
    };
  },
  analyzeFormulaOffline(formula: string): MathAnalyzeResponse {
    const trimmed = formula.trim();
    const normalized_latex = normalizeFormulaToLatex(trimmed);
    return {
      raw: trimmed,
      normalized_latex,
      parsed: false,
      kind: "symbolic_only",
      lhs: null,
      variables: [],
      simplified: null,
      expanded: null,
      factored: null,
      derivatives: [],
      integral: null,
      solutions: [],
      steps: [],
      rule_steps: [],
      evaluated: null,
      error: "Offline portable mode: click Ask Athena or connect to the local CogWorks server for SymPy rule steps + local Ollama tutoring.",
      engine: "offline-fallback",
    };
  },
  narrateFormulaOffline(formula: string): MathNarrateResponse {
    return {
      formula: formula.trim(),
      narration: `Offline portable mode: open the CogWorks server with local Ollama or click Ask Athena to walk through \`${formula.trim()}\` interactively.`,
      model_used: "offline-fallback",
      used_local: true,
      verified_by_sympy: false,
    };
  },
  listDeepDiveDossiersOffline(): DeepDiveDossier[] {
    const state = loadState();
    const existing = state.deepdive_dossiers || [];
    const builtins = embedded.deepdive?.builtin_dossiers?.length
      ? embedded.deepdive.builtin_dossiers
      : embedded.deepdive?.riemann_dossier
      ? [embedded.deepdive.riemann_dossier]
      : [];
    if (builtins.length > 0) {
      const existingSlugs = new Set(existing.map((d) => d.slug));
      const missing = builtins
        .filter((b: any) => !existingSlugs.has(b.slug))
        .map((b: any, i: number) => ({ id: i + 1, ...b, notes: [] }));
      if (missing.length > 0) {
        const merged = [...existing, ...missing];
        state.deepdive_dossiers = merged;
        saveState(state);
        return merged;
      }
    }
    return existing;
  },
  generateDeepDiveDossierOffline(topic: string, focus?: string, sourceText?: string): DeepDiveDossier {
    const dossiers = this.listDeepDiveDossiersOffline();
    const state = loadState();
    const clean = topic.trim() || "Target Topic";
    const dossier: DeepDiveDossier = {
      id: Date.now(),
      slug: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`,
      title: clean,
      subtitle: `Offline Deep Dive · ${focus || "Intuition to Frontier"}`,
      tagline: `Portable exploration of ${clean}. Connect to live CogWorks server for full AI synthesis.`,
      accent_color: "#38bdf8",
      is_builtin: false,
      has_riemann_lab: clean.toLowerCase().includes("riemann"),
      why_now: [{ title: "Core Motivation", badge: "Portable", detail: focus || sourceText?.slice(0, 240) || `Why ${clean} matters.` }],
      depth_ladder: {
        intuition: { heading: `Tier 1 · Intuition — ${clean}`, summary: "Core mental model", body: sourceText?.slice(0, 400) || `Explore the big-picture intuition behind **${clean}**.` },
        college: { heading: "Tier 2 · College Math & Structure", summary: "Formal mechanisms", body: "Connect derivatives, distributions, or scaling invariants here." },
        frontier: { heading: "Tier 3 · Research Frontier", summary: "Open questions", body: `Current open questions surrounding **${clean}**.` },
      },
      key_formulas: [],
      lore_links: [{ factory_id: "calculus", tab: "codex", title: "Visual Calculus", reason: "Foundational analysis" }],
      milestones: [{ year: "Today", title: "Target Created", detail: focus || clean }],
      notes: [],
    };
    state.deepdive_dossiers = [...dossiers, dossier];
    saveState(state);
    return dossier;
  },
  distillIntoDeepDiveOffline(dossierId: number, sourceText: string, sourceLabel?: string, customHeading?: string): DeepDiveDossier {
    const dossiers = this.listDeepDiveDossiersOffline();
    const state = loadState();
    const idx = dossiers.findIndex((d) => d.id === dossierId);
    if (idx < 0) throw new Error("Dossier not found");
    const note = {
      id: `${Date.now()}`,
      heading: customHeading?.trim() || `Distilled Note: ${dossiers[idx].title}`,
      source_label: sourceLabel || "Portable Drop",
      body: sourceText.trim().slice(0, 1200),
      takeaway: sourceText.trim().slice(0, 180),
      model_used: "offline-portable",
      created_at: new Date().toISOString(),
    };
    dossiers[idx] = { ...dossiers[idx], notes: [note, ...(dossiers[idx].notes || [])] };
    state.deepdive_dossiers = dossiers;
    saveState(state);
    return dossiers[idx];
  },
  deleteDeepDiveNoteOffline(dossierId: number, noteId: string): DeepDiveDossier {
    const dossiers = this.listDeepDiveDossiersOffline();
    const state = loadState();
    const idx = dossiers.findIndex((d) => d.id === dossierId);
    if (idx < 0) throw new Error("Dossier not found");
    dossiers[idx] = { ...dossiers[idx], notes: (dossiers[idx].notes || []).filter((n) => n.id !== noteId) };
    state.deepdive_dossiers = dossiers;
    saveState(state);
    return dossiers[idx];
  },
  deleteDeepDiveDossierOffline(dossierId: number): void {
    const dossiers = this.listDeepDiveDossiersOffline();
    const state = loadState();
    state.deepdive_dossiers = dossiers.filter((d) => d.id !== dossierId || d.is_builtin);
    saveState(state);
  },
  refreshDeepDiveLoreLinksOffline(dossierId: number): DeepDiveDossier {
    const dossiers = this.listDeepDiveDossiersOffline();
    const hit = dossiers.find((d) => d.id === dossierId);
    if (!hit) throw new Error("Dossier not found");
    return hit;
  },
  addDeepDiveFormulaOffline(dossierId: number, payload: { label: string; latex: string; note?: string }): DeepDiveDossier {
    const dossiers = this.listDeepDiveDossiersOffline();
    const state = loadState();
    const idx = dossiers.findIndex((d) => d.id === dossierId);
    if (idx < 0) throw new Error("Dossier not found");
    const nextFormulas = [
      ...(dossiers[idx].key_formulas || []),
      {
        label: payload.label.trim(),
        latex: payload.latex.trim(),
        note: (payload.note || "").trim() || "Added to custom dossier.",
      },
    ];
    dossiers[idx] = { ...dossiers[idx], key_formulas: nextFormulas };
    state.deepdive_dossiers = dossiers;
    saveState(state);
    return dossiers[idx];
  },
  mintDeepDiveSrsOffline(
    dossierId: number,
    payload: { factory_id?: string } = {}
  ): { ok: boolean; minted_ids: string[]; minted_now: number; factory_id: string; dossier_title: string } {
    const dossiers = this.listDeepDiveDossiersOffline();
    const state = loadState();
    const d = dossiers.find((x) => x.id === dossierId);
    if (!d) throw new Error(`Dossier #${dossierId} not found`);
    const targetFid = (payload.factory_id || d.lore_links?.[0]?.factory_id || "ml").trim().toLowerCase();
    const specs = [
      {
        front: `Explain the core intuition behind ${d.title} (without relying on jargon)`,
        back: `${d.depth_ladder?.intuition?.heading || ""}: ${d.depth_ladder?.intuition?.summary || d.subtitle}`.trim().slice(0, 850),
        hint: d.subtitle || d.title,
        formula: "",
      },
      {
        front: d.key_formulas?.[0]?.label
          ? `What does '${d.key_formulas[0].label}' capture in ${d.title}?`
          : `What is the open research frontier bottleneck in ${d.title}?`,
        back: d.key_formulas?.[0]?.note || d.depth_ladder?.frontier?.summary || d.tagline || d.subtitle,
        hint: `Deep Dive: ${d.title}`,
        formula: d.key_formulas?.[0]?.latex || "",
      },
    ];
    const minted_ids: string[] = [];
    specs.forEach((sp, i) => {
      const cid = `deepdive-${d.id}-${i}-${Date.now()}`;
      minted_ids.push(cid);
      state.cards.unshift({
        id: cid,
        factory_id: targetFid,
        unit_id: `${targetFid}-deepdive`,
        topic: d.title.slice(0, 150),
        difficulty: "core",
        card_type: "deepdive",
        front: sp.front,
        back: sp.back,
        hint: sp.hint,
        formula_or_smiles: sp.formula,
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        lapses: 0,
        state: "new",
        due_at: new Date().toISOString(),
        last_reviewed_at: null,
        is_due: true,
        next_intervals: { 1: "<1m", 2: "1d", 3: "1d", 4: "4d" },
      });
    });
    saveState(state);
    return { ok: true, minted_ids, minted_now: minted_ids.length, factory_id: targetFid, dossier_title: d.title };
  },
  analyzeRiemannZetaOffline(sigma = 0.5): RiemannZetaResponse {
    const base = embedded.deepdive?.default_zeta;
    if (base && Math.abs(sigma - 0.5) < 0.02) return base;
    const pts = (base?.points || []).map((p) => {
      const lift = Math.abs(sigma - 0.5) * 1.4;
      const mag = Number((p.mag + lift).toFixed(4));
      return { ...p, mag };
    });
    return { t_min: 0, t_max: 50, sigma, on_critical_line: Math.abs(sigma - 0.5) < 0.015, zeros_in_window: base?.zeros_in_window || [], zero_count: base?.zero_count || 0, min_magnitude: Math.min(...pts.map((p) => p.mag), 0.1), min_magnitude_t: 14.13, first_zero_magnitude: Math.abs(sigma - 0.5) * 1.4, points: pts };
  },
  analyzeRiemannPrimesOffline(xMax = 100, numZeros = 10): RiemannPrimeResponse {
    const base = embedded.deepdive?.default_primes;
    if (base) return { ...base, x_max: xMax, num_zeros: numZeros, series: base.series.filter((p) => p.x <= xMax) };
    return { x_max: xMax, num_zeros: numZeros, prime_count: 25, primes: [], max_li_error: 5, max_wave_error: 1.5, rh_bound_at_max: 46, series: [] };
  },
  listDistillerBriefsOffline(): DistillerBrief[] {
    return loadState().distiller_briefs || [];
  },
  distillSourceOffline(payload: {
    title?: string;
    source_text: string;
    target_factory_id?: string;
    source_label?: string;
    source_type?: string;
    lens?: string;
  }): DistillerBrief {
    const state = loadState();
    const txt = payload.source_text.trim();
    const sentences = txt.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 10);
    const brief: DistillerBrief = {
      id: Date.now(),
      title: payload.title?.trim() || sentences[0]?.slice(0, 60) || "Distilled Brief",
      source_type: payload.source_type || "text",
      source_label: payload.source_label || "Portable Paste",
      target_factory_id: payload.target_factory_id || "ml",
      lens: payload.lens || "study_guide",
      source_excerpt: txt.slice(0, 400),
      summary: sentences.slice(0, 2).join(" ") || txt.slice(0, 260),
      claims: sentences.slice(0, 4),
      formulas: [],
      glossary: [],
      questions: ["What boundary condition controls the core mechanism here?"],
      flashcards: sentences.slice(0, 3).map((cl, i) => ({
        topic: payload.title?.trim() || "Distilled Concept",
        front: `Key takeaway #${i + 1} from ${payload.title?.trim() || "source"}?`,
        back: cl,
        hint: "Recall main cause-effect.",
        formula_or_smiles: "",
        minted: false,
      })),
      minted_count: 0,
      sent_to_codex: false,
      sent_to_codex_chapter: "",
      sent_to_deepdive_slug: "",
      sent_to_scoop_issue_id: 0,
      model_used: "offline-portable",
      created_at: new Date().toISOString(),
    };
    state.distiller_briefs = [brief, ...(state.distiller_briefs || [])];
    saveState(state);
    return brief;
  },
  updateDistillerBriefOffline(
    briefId: number,
    payload: Partial<Pick<DistillerBrief, "title" | "target_factory_id" | "summary" | "claims" | "flashcards">>
  ): DistillerBrief {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const idx = briefs.findIndex((b) => b.id === briefId);
    if (idx < 0) throw new Error("Brief not found");
    briefs[idx] = {
      ...briefs[idx],
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.target_factory_id !== undefined ? { target_factory_id: payload.target_factory_id } : {}),
      ...(payload.summary !== undefined ? { summary: payload.summary } : {}),
      ...(payload.claims !== undefined ? { claims: payload.claims } : {}),
      ...(payload.flashcards !== undefined ? { flashcards: payload.flashcards } : {}),
    };
    state.distiller_briefs = briefs;
    saveState(state);
    return briefs[idx];
  },
  deleteDistillerBriefOffline(briefId: number): void {
    const state = loadState();
    state.distiller_briefs = (state.distiller_briefs || []).filter((b) => b.id !== briefId);
    saveState(state);
  },
  mintDistillerSrsOffline(briefId: number, factoryId?: string, cardIndices?: number[]): { minted_ids: string[]; minted_now: number; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const bIdx = briefs.findIndex((b) => b.id === briefId);
    if (bIdx < 0) throw new Error("Brief not found");
    const brief = briefs[bIdx];
    const targetFid = factoryId || brief.target_factory_id || "ml";
    const sel = new Set(cardIndices && cardIndices.length ? cardIndices : brief.flashcards.map((_, i) => i));
    const minted_ids: string[] = [];
    brief.flashcards.forEach((fc, idx) => {
      if (!sel.has(idx) || fc.minted) return;
      const cid = `distill-${brief.id}-${idx}-${Date.now()}`;
      minted_ids.push(cid);
      fc.minted = true;
      fc.minted_factory_id = targetFid;
      state.cards.unshift({
        id: cid,
        factory_id: targetFid,
        unit_id: `${targetFid}-distilled`,
        topic: fc.topic,
        difficulty: "core",
        card_type: "distilled",
        front: fc.front,
        back: fc.back,
        hint: fc.hint,
        formula_or_smiles: fc.formula_or_smiles,
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        lapses: 0,
        state: "new",
        is_due: true,
        due_at: new Date().toISOString(),
        last_reviewed_at: null,
        next_intervals: { "1": "10m", "2": "1d", "3": "1d", "4": "4d" },
      });
    });
    brief.minted_count += minted_ids.length;
    state.distiller_briefs = briefs;
    saveState(state);
    return { minted_ids, minted_now: minted_ids.length, brief };
  },
  sendDistillerToCodexOffline(briefId: number, factoryId?: string, chapterId?: string): { codex_note_id: number; factory_id: string; chapter_id: string; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const bIdx = briefs.findIndex((b) => b.id === briefId);
    if (bIdx < 0) throw new Error("Brief not found");
    const brief = briefs[bIdx];
    const targetFid = factoryId || brief.target_factory_id || "ml";
    const resolvedChapter = !chapterId || chapterId === "ch-0" ? `${targetFid}-ch-0` : chapterId;
    const note = this.addCodexNoteOffline({ factory_id: targetFid, chapter_id: resolvedChapter, chapter_title: brief.title, source_type: "material", custom_heading: `Distilled: ${brief.title}`, source_text: `${brief.summary}\n\n${brief.claims.map((c) => `- ${c}`).join("\n")}` });
    brief.sent_to_codex = true;
    brief.sent_to_codex_chapter = resolvedChapter;
    const nextState = loadState();
    nextState.distiller_briefs = briefs;
    saveState(nextState);
    return { codex_note_id: note.id, factory_id: targetFid, chapter_id: resolvedChapter, brief };
  },
  sendDistillerToDeepDiveOffline(
    briefId: number,
    dossierId?: number,
    dossierSlug?: string,
    createNew?: boolean,
    newTopic?: string
  ): { dossier_id: number; dossier_slug: string; dossier_title: string; created_new: boolean; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const bIdx = briefs.findIndex((b) => b.id === briefId);
    if (bIdx < 0) throw new Error("Brief not found");
    const brief = briefs[bIdx];
    const bodyText = `${brief.summary}\n\n${brief.claims.map((c) => `- ${c}`).join("\n")}`;
    let targetDossier: DeepDiveDossier;
    let createdNew = false;
    if (createNew) {
      targetDossier = this.generateDeepDiveDossierOffline(newTopic || brief.title, brief.source_label, bodyText);
      createdNew = true;
    } else {
      const list = this.listDeepDiveDossiersOffline();
      const found =
        (dossierId ? list.find((d) => d.id === dossierId) : undefined) ||
        (dossierSlug ? list.find((d) => d.slug === dossierSlug) : undefined) ||
        list[0];
      targetDossier = found || this.generateDeepDiveDossierOffline(brief.title, brief.source_label, bodyText);
    }
    const updatedDossier = this.distillIntoDeepDiveOffline(
      targetDossier.id,
      bodyText,
      brief.source_label,
      `Distiller Drop: ${brief.title}`
    );
    brief.sent_to_deepdive_slug = updatedDossier.slug;
    const nextState = loadState();
    nextState.distiller_briefs = briefs;
    saveState(nextState);
    return {
      dossier_id: updatedDossier.id,
      dossier_slug: updatedDossier.slug,
      dossier_title: updatedDossier.title,
      created_new: createdNew,
      brief,
    };
  },
  sendDistillerToDecisionOffline(briefId: number): { case_id: number; case_slug: string; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const brief = briefs.find((b) => b.id === briefId);
    if (!brief) throw new Error("Brief not found");
    const created = this.forgeDecisionCaseOffline({
      title: `Audit: ${brief.title}`,
      case_type: "article",
      context_text: `${brief.summary}\n\n${brief.claims.map((c) => `- ${c}`).join("\n")}`,
      proposed_action: brief.claims[0] || brief.title,
    });
    return { case_id: created.id, case_slug: created.slug, brief };
  },
  sendDistillerToScoopOffline(
    briefId: number,
    issueId?: number
  ): { issue_id: number; issue_masthead: string; story_id: number; headline: string; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const bIdx = briefs.findIndex((b) => b.id === briefId);
    if (bIdx < 0) throw new Error("Brief not found");
    const brief = briefs[bIdx];
    const issues = this.listScoopIssuesOffline().issues;
    const target = (issueId ? issues.find((i) => i.id === issueId) : undefined) || issues[0];
    if (!target) throw new Error("Target Scoop issue not found");
    const body = [brief.summary, brief.claims.map((c) => `- ${c}`).join("\n")].filter(Boolean).join("\n\n");
    const updatedIssue = this.createScoopStoryOffline(target.id, {
      slot: "feature",
      kicker: "RESEARCH BRIEF",
      headline: brief.title,
      subhead: brief.summary.slice(0, 200),
      byline: `Source Distiller · ${brief.source_label || "Notes"}`,
      pull_quote: brief.claims[0] || brief.summary.slice(0, 140),
      body,
    });
    const lastStory = updatedIssue.stories[updatedIssue.stories.length - 1];
    brief.sent_to_scoop_issue_id = updatedIssue.id;
    const nextState = loadState();
    nextState.distiller_briefs = briefs;
    saveState(nextState);
    return {
      issue_id: updatedIssue.id,
      issue_masthead: updatedIssue.masthead,
      story_id: lastStory?.id || Date.now(),
      headline: brief.title,
      brief,
    };
  },
  listDecisionCasesOffline(): DecisionCase[] {
    const state = loadState();
    const existing = state.decision_cases || [];
    const starter = embedded.decision?.starter_case;
    if (existing.length === 0 && starter) {
      const built: DecisionCase = { id: 1, ...starter };
      state.decision_cases = [built];
      saveState(state);
      return [built];
    }
    return existing;
  },
  forgeDecisionCaseOffline(payload: { title: string; case_type?: string; context_text: string; proposed_action?: string }): DecisionCase {
    const cases = this.listDecisionCasesOffline();
    const state = loadState();
    const created: DecisionCase = {
      id: Date.now(),
      slug: `${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`,
      title: payload.title.trim(),
      case_type: payload.case_type || "decision",
      context_text: payload.context_text.trim(),
      proposed_action: payload.proposed_action || "",
      is_builtin: false,
      steelman: {
        for_case: `Strongest case for '${payload.proposed_action || payload.title}': unlocks upside and directly addresses stated goal.`,
        against_case: `Strongest case against: switching costs, optimism bias, or hidden execution drag.`,
        crux: "Test the highest-leverage unknown with a cheap reversible experiment first.",
      },
      biases: [
        { name: "Base-Rate Neglect Check", severity: "medium", evidence: "Compare inside-view story against external outcome base rates.", lore_factory_id: "probstats", lore_tab: "bayes-lab", lore_title: "Bayesian Base Rates" },
      ],
      premortem: [
        { failure_mode: "Over-optimistic timeline", probability_pct: 30, impact: "Medium", mitigation: "Add an explicit 2-week checkpoint." },
      ],
      base_rate: { reference_class: "Comparable family/technical decisions", prior_pct: 55, evidence_lr: 1.4, notes: "Connect live CogWorks server for AI-synthesized critiques." },
      verdict: "Run a reversible probe before locking in full commitment.",
      confidence_pct: 64,
      decision_status: "open",
      journal: {},
      ev_model: {},
      model_used: "offline-forge",
    };
    state.decision_cases = [created, ...cases];
    saveState(state);
    return created;
  },
  updateDecisionCaseOffline(caseId: number, payload: Partial<DecisionCase>): DecisionCase {
    const cases = this.listDecisionCasesOffline();
    const state = loadState();
    const idx = cases.findIndex((c) => c.id === caseId);
    if (idx < 0) throw new Error("Decision case not found");
    const updated: DecisionCase = {
      ...cases[idx],
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.proposed_action !== undefined ? { proposed_action: payload.proposed_action } : {}),
      ...(payload.verdict !== undefined ? { verdict: payload.verdict } : {}),
      ...(payload.confidence_pct !== undefined ? { confidence_pct: payload.confidence_pct } : {}),
      ...(payload.steelman !== undefined ? { steelman: payload.steelman } : {}),
      ...(payload.decision_status !== undefined ? { decision_status: payload.decision_status } : {}),
      ...(payload.journal !== undefined ? { journal: { ...(cases[idx].journal || {}), ...payload.journal } } : {}),
      ...(payload.ev_model !== undefined ? { ev_model: payload.ev_model } : {}),
      updated_at: new Date().toISOString(),
    };
    cases[idx] = updated;
    state.decision_cases = cases;
    saveState(state);
    return updated;
  },
  sendDecisionCaseToScoopOffline(
    caseId: number,
    issueId?: number
  ): { ok: boolean; issue_id: number; story_id: number; headline: string; masthead: string } {
    const cases = this.listDecisionCasesOffline();
    const target = cases.find((c) => c.id === caseId);
    if (!target) throw new Error("Decision case not found");
    const issues = this.listScoopIssuesOffline().issues;
    const iss = (issueId ? issues.find((i) => i.id === issueId) : undefined) || issues[0];
    if (!iss) throw new Error("No Scoop issue available");
    const body = `${target.context_text}\n\n**Verdict:** ${target.verdict}\n\n**Crux:** ${target.steelman?.crux || ""}`;
    const updated = this.createScoopStoryOffline(iss.id, {
      slot: "feature",
      kicker: "DECISION MEMO",
      headline: target.title,
      subhead: target.verdict,
      byline: "Decision & Argument Forge",
      pull_quote: target.steelman?.crux || target.verdict,
      body,
    });
    const last = updated.stories[updated.stories.length - 1];
    return {
      ok: true,
      issue_id: updated.id,
      story_id: last?.id || Date.now(),
      headline: target.title,
      masthead: updated.masthead,
    };
  },
  deleteDecisionCaseOffline(caseId: number): void {
    const state = loadState();
    state.decision_cases = (state.decision_cases || []).filter((c) => c.id !== caseId || c.is_builtin);
    saveState(state);
  },
  analyzeDecisionEvOffline(payload: { prior_pct?: number; evidence_lr?: number; scenarios?: { label: string; prob: number; payoff: number }[]; regret_weight?: number; reversible?: boolean }): DecisionEvResult {
    const prior = Math.max(0.01, Math.min(0.99, (payload.prior_pct ?? 55) / 100));
    const lr = Math.max(0.1, Math.min(10, payload.evidence_lr ?? 1.6));
    const priorOdds = prior / (1 - prior);
    const postOdds = priorOdds * lr;
    const postPct = Number(((postOdds / (1 + postOdds)) * 100).toFixed(2));
    const scens = payload.scenarios?.length ? payload.scenarios : [
      { label: "Upside", prob: 35, payoff: 80 },
      { label: "Base", prob: 45, payoff: 30 },
      { label: "Downside", prob: 20, payoff: -45 },
    ];
    const totalW = scens.reduce((acc, s) => acc + Math.max(0, s.prob), 0) || scens.length;
    let ev = 0;
    let downside = 0;
    let upside = 0;
    const norm = scens.map((s) => {
      const p = Math.max(0, s.prob) / totalW;
      const c = p * s.payoff;
      ev += c;
      if (s.payoff < 0) downside += Math.abs(c);
      else upside += c;
      return { label: s.label, prob_pct: Number((p * 100).toFixed(1)), payoff: s.payoff, contribution: Number(c.toFixed(2)) };
    });
    const rev = payload.reversible ?? true;
    const regretAdj = ev - downside * (payload.regret_weight ?? 0.35) * (rev ? 1 : 1.5);
    return {
      prior_pct: Number((prior * 100).toFixed(1)),
      evidence_lr: lr,
      prior_odds: Number(priorOdds.toFixed(3)),
      posterior_odds: Number(postOdds.toFixed(3)),
      posterior_pct: postPct,
      reversible: rev,
      door_type: rev ? "Two-Way Door (Reversible)" : "One-Way Door (High-Stakes)",
      expected_value: Number(ev.toFixed(2)),
      upside_contribution: Number(upside.toFixed(2)),
      downside_exposure: Number(downside.toFixed(2)),
      regret_adjusted_utility: Number(regretAdj.toFixed(2)),
      stance: postPct >= 65 && regretAdj > 5 ? "Strong Go — Positive EV & Bayesian Support" : regretAdj >= 0 ? "Conditional Go — Run Low-Cost Test" : "Pause / Redesign — Downside Exceeds Upside",
      scenarios: norm,
    };
  },
  getMathLabPresetsOffline(): MathLabPreset[] {
    return embedded.mathlab?.presets || [];
  },
  plotMathLabOffline(payload: { formula: string }): MathLabPlotResult {
    const fLow = payload.formula.toLowerCase();
    if (fLow.includes("y") && embedded.mathlab?.default_2d_plot) return embedded.mathlab.default_2d_plot;
    if (embedded.mathlab?.default_1d_plot) return embedded.mathlab.default_1d_plot;
    return {
      analysis: this.analyzeFormulaOffline(payload.formula),
      plot: { mode: "none", var_x: null, var_y: null, x_min: -6, x_max: 6, y_min: -6, y_max: 6, points: [], roots: [], extrema: [], grid_size: 0, z_grid: [], z_min: 0, z_max: 0, vectors: [] },
    };
  },
  listMathLabWorksheetsOffline(): MathLabWorksheet[] {
    return loadState().mathlab_worksheets || [];
  },
  saveMathLabWorksheetOffline(payload: {
    title?: string;
    formula: string;
    notes?: string;
    x_min?: number;
    x_max?: number;
    y_min?: number;
    y_max?: number;
    extra_formulas?: string[];
    params?: Record<string, number>;
  }): MathLabWorksheet {
    const state = loadState();
    const row: MathLabWorksheet = {
      id: Date.now(),
      title: payload.title?.trim() || payload.formula.slice(0, 60),
      formula: payload.formula,
      extra_formulas: payload.extra_formulas || [],
      params: payload.params || {},
      notes: payload.notes || "",
      x_min: payload.x_min ?? -6,
      x_max: payload.x_max ?? 6,
      y_min: payload.y_min ?? -6,
      y_max: payload.y_max ?? 6,
      created_at: new Date().toISOString(),
    };
    state.mathlab_worksheets = [row, ...(state.mathlab_worksheets || [])];
    saveState(state);
    return row;
  },
  updateMathLabWorksheetOffline(
    worksheetId: number,
    payload: { title?: string; notes?: string }
  ): MathLabWorksheet {
    const state = loadState();
    const list = state.mathlab_worksheets || [];
    const idx = list.findIndex((w) => w.id === worksheetId);
    if (idx < 0) throw new Error(`Worksheet #${worksheetId} not found`);
    const updated: MathLabWorksheet = {
      ...list[idx],
      title: payload.title !== undefined && payload.title.trim() ? payload.title.trim() : list[idx].title,
      notes: payload.notes !== undefined ? payload.notes.trim() : list[idx].notes,
    };
    list[idx] = updated;
    state.mathlab_worksheets = list;
    saveState(state);
    return updated;
  },
  deleteMathLabWorksheetOffline(worksheetId: number): void {
    const state = loadState();
    state.mathlab_worksheets = (state.mathlab_worksheets || []).filter((w) => w.id !== worksheetId);
    saveState(state);
  },
  sendMathLabToCodexOffline(payload: {
    formula: string;
    factory_id?: string;
    chapter_id?: string;
    title?: string;
    notes?: string;
    extra_formulas?: string[];
    params?: Record<string, number>;
  }): { ok: boolean; codex_note_id: number; factory_id: string; chapter_id: string } {
    const state = loadState();
    const targetFid = (payload.factory_id || "calculus").trim().toLowerCase();
    const rawChapter = (payload.chapter_id || "").trim();
    const chapterId = !rawChapter || rawChapter === "ch-0" ? `${targetFid}-ch-0` : rawChapter;
    const noteId = Date.now();
    const lines = [`**Formula:** \`${payload.formula}\``];
    if (payload.extra_formulas?.length) {
      lines.push(`- **Comparison Curves:** ${payload.extra_formulas.join(", ")}`);
    }
    if (payload.notes?.trim()) {
      lines.push("", payload.notes.trim());
    }
    const note: CodexNoteItem = {
      id: noteId,
      factory_id: targetFid,
      chapter_id: chapterId,
      source_type: "manual",
      lens: "formula",
      heading: `Formula Note: ${(payload.title || payload.formula).slice(0, 140)}`,
      body: lines.join("\n"),
      callout_kind: "rule",
      callout_title: "From Formula Graph Workbench",
      callout_body: payload.formula.slice(0, 300),
      model_used: "offline-mathlab",
      created_at: new Date().toISOString(),
    };
    state.codex_notes = [...(state.codex_notes || []), note];
    saveState(state);
    return { ok: true, codex_note_id: noteId, factory_id: targetFid, chapter_id: chapterId };
  },
  mintMathLabSrsOffline(payload: {
    formula: string;
    factory_id?: string;
    title?: string;
  }): { ok: boolean; minted_ids: string[]; minted_now: number; factory_id: string } {
    const state = loadState();
    const targetFid = (payload.factory_id || "calculus").trim().toLowerCase();
    const cid = `mathlab-${Date.now()}`;
    state.cards.unshift({
      id: cid,
      factory_id: targetFid,
      unit_id: `${targetFid}-mathlab`,
      topic: (payload.title || payload.formula).slice(0, 150),
      difficulty: "core",
      card_type: "mathlab",
      front: `Analyze the key shape, slope, and roots of: ${payload.formula}`,
      back: payload.formula,
      hint: "Evaluate intercepts, critical points, and asymptotic behavior.",
      formula_or_smiles: payload.formula.slice(0, 250),
      ease_factor: 2.5,
      interval_days: 0,
      repetitions: 0,
      lapses: 0,
      state: "new",
      due_at: new Date().toISOString(),
      last_reviewed_at: null,
      is_due: true,
      next_intervals: { 1: "<1m", 2: "1d", 3: "1d", 4: "4d" },
    });
    saveState(state);
    return { ok: true, minted_ids: [cid], minted_now: 1, factory_id: targetFid };
  },
  getFeynmanMetaOffline(): { personas: FeynmanPersona[]; concept_prompts: FeynmanConceptPrompt[] } {
    return {
      personas: embedded.feynman?.personas || [],
      concept_prompts: embedded.feynman?.concept_prompts || [],
    };
  },
  listFeynmanSessionsOffline(): FeynmanSession[] {
    const state = loadState();
    const existing = state.feynman_sessions || [];
    const starter = embedded.feynman?.starter_session;
    if (existing.length === 0 && starter) {
      const built: FeynmanSession = { ...starter, id: 1, history: starter.history || [] };
      state.feynman_sessions = [built];
      saveState(state);
      return [built];
    }
    return existing;
  },
  auditFeynmanTeachbackOffline(payload: {
    concept_title: string;
    explanation: string;
    audience_persona?: string;
    source_factory_id?: string;
    session_id?: number | null;
  }): FeynmanSession {
    const sessions = this.listFeynmanSessionsOffline();
    const state = loadState();
    const words = payload.explanation.trim().split(/\s+/).filter(Boolean);
    const hwTriggers = ["basically", "obviously", "simply", "just works", "somehow", "magic", "etc", "sort of", "kind of"];
    const low = payload.explanation.toLowerCase();
    const foundHw = hwTriggers
      .filter((w) => low.includes(w))
      .slice(0, 3)
      .map((w) => ({
        phrase: w,
        issue: `'${w}' compresses a mechanism step instead of spelling it out.`,
        probe: "Walk through what actually happens right there in slow motion.",
      }));
    const fid = payload.source_factory_id || "ml";
    const auditObj = {
      clarity_summary: `Portable audit: ${words.length} words explained (${foundHw.length} hand-waving flag(s) spotted).`,
      what_landed: ["Clear opening framing of the core idea in plain language."],
      hand_waving: foundHw.length ? foundHw : [{ phrase: payload.explanation.slice(0, 60), issue: "Test one edge case where your rule breaks.", probe: "What happens at the extreme limit?" }],
      hidden_assumptions: ["Check whether your explanation holds when scale changes by 10x."],
      follow_up_questions: ["Which concrete analogy makes the middle step obvious without buzzwords?", "When does this mechanism stop working?"],
      lore_jumps: [{ factory_id: fid, tab: "codex", title: `CogWorks Lore (${fid})`, reason: "Inspect interactive sandbox & intuition chapter" }],
      next_challenge: "Tighten one hand-waved phrase and run Pass #2.",
    };
    const existingIdx = payload.session_id ? sessions.findIndex((s) => s.id === payload.session_id && !s.is_builtin) : -1;
    if (existingIdx >= 0) {
      const prev = sessions[existingIdx];
      const nextRev = prev.revision_count + 1;
      const updated: FeynmanSession = {
        ...prev,
        concept_title: payload.concept_title,
        audience_persona: payload.audience_persona || prev.audience_persona,
        source_factory_id: fid,
        user_explanation: payload.explanation,
        revision_count: nextRev,
        audit: auditObj,
        history: [{ revision: nextRev, persona: payload.audience_persona || prev.audience_persona, explanation: payload.explanation, clarity_summary: auditObj.clarity_summary, hand_waving_count: auditObj.hand_waving.length, created_at: new Date().toISOString() }, ...(prev.history || [])],
        model_used: "offline-feynman",
        updated_at: new Date().toISOString(),
      };
      sessions[existingIdx] = updated;
      state.feynman_sessions = sessions;
      saveState(state);
      return updated;
    }
    const created: FeynmanSession = {
      id: Date.now(),
      slug: `${payload.concept_title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`,
      concept_title: payload.concept_title,
      source_factory_id: fid,
      audience_persona: payload.audience_persona || "curious_kid",
      user_explanation: payload.explanation,
      revision_count: 1,
      audit: auditObj,
      history: [{ revision: 1, persona: payload.audience_persona || "curious_kid", explanation: payload.explanation, clarity_summary: auditObj.clarity_summary, hand_waving_count: auditObj.hand_waving.length, created_at: new Date().toISOString() }],
      model_used: "offline-feynman",
      is_builtin: false,
      created_at: new Date().toISOString(),
    };
    state.feynman_sessions = [...sessions, created];
    saveState(state);
    return created;
  },
  deleteFeynmanSessionOffline(sessionId: number): void {
    const state = loadState();
    state.feynman_sessions = (state.feynman_sessions || []).filter((s) => s.id !== sessionId || s.is_builtin);
    saveState(state);
  },
  mintFeynmanSrsOffline(
    sessionId: number,
    payload: { factory_id?: string } = {}
  ): { ok: boolean; minted_ids: string[]; minted_now: number; factory_id: string; session: FeynmanSession } {
    const sessions = this.listFeynmanSessionsOffline();
    const state = loadState();
    const idx = sessions.findIndex((s) => s.id === sessionId);
    if (idx < 0) throw new Error(`Feynman session #${sessionId} not found`);
    const sess = sessions[idx];
    const targetFid = (payload.factory_id || sess.source_factory_id || "ml").trim().toLowerCase();
    const probes = (sess.audit?.follow_up_questions || []).slice(0, 1);
    const cardSpecs = [
      {
        front: `Explain in plain words (no jargon): ${sess.concept_title}`,
        back: sess.user_explanation.slice(0, 900),
        hint: sess.audit?.clarity_summary || "Anchor in an everyday mental picture.",
      },
      {
        front: probes[0] || `When does this intuition for '${sess.concept_title}' break down?`,
        back: sess.audit?.clarity_summary || sess.user_explanation.slice(0, 700),
        hint: `Feynman Teach-Back (${sess.concept_title})`,
      },
    ];
    const minted_ids: string[] = [];
    cardSpecs.forEach((spec, cIdx) => {
      const cid = `feynman-${sess.id}-${cIdx}-${Date.now()}`;
      minted_ids.push(cid);
      state.cards.unshift({
        id: cid,
        factory_id: targetFid,
        unit_id: `${targetFid}-feynman`,
        topic: sess.concept_title.slice(0, 150),
        difficulty: "core",
        card_type: "feynman",
        front: spec.front,
        back: spec.back,
        hint: spec.hint,
        formula_or_smiles: "",
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        lapses: 0,
        state: "new",
        due_at: new Date().toISOString(),
        last_reviewed_at: null,
        is_due: true,
        next_intervals: { 1: "<1m", 2: "1d", 3: "1d", 4: "4d" },
      });
    });
    const updated: FeynmanSession = {
      ...sess,
      minted_srs_count: (sess.minted_srs_count || 0) + minted_ids.length,
      updated_at: new Date().toISOString(),
    };
    sessions[idx] = updated;
    state.feynman_sessions = sessions;
    saveState(state);
    return { ok: true, minted_ids, minted_now: minted_ids.length, factory_id: targetFid, session: updated };
  },
  sendFeynmanToCodexOffline(
    sessionId: number,
    payload: { factory_id?: string; chapter_id?: string } = {}
  ): { ok: boolean; codex_note_id: number; factory_id: string; chapter_id: string; session: FeynmanSession } {
    const sessions = this.listFeynmanSessionsOffline();
    const state = loadState();
    const idx = sessions.findIndex((s) => s.id === sessionId);
    if (idx < 0) throw new Error(`Feynman session #${sessionId} not found`);
    const sess = sessions[idx];
    const targetFid = (payload.factory_id || sess.source_factory_id || "ml").trim().toLowerCase();
    const rawChapter = (payload.chapter_id || "").trim();
    const chapterId = !rawChapter || rawChapter === "ch-0" ? `${targetFid}-ch-0` : rawChapter;
    const noteId = Date.now();
    const note: CodexNoteItem = {
      id: noteId,
      factory_id: targetFid,
      chapter_id: chapterId,
      source_type: "manual",
      lens: "feynman",
      heading: `Feynman Teach-Back: ${sess.concept_title}`.slice(0, 190),
      body: sess.user_explanation,
      callout_kind: "intuition",
      callout_title: "Plain-Language Anchor",
      callout_body: (sess.audit?.clarity_summary || sess.user_explanation).slice(0, 400),
      model_used: sess.model_used || "offline-feynman",
      created_at: new Date().toISOString(),
    };
    state.codex_notes = [...(state.codex_notes || []), note];
    const updated: FeynmanSession = {
      ...sess,
      sent_to_codex_chapter: chapterId,
      updated_at: new Date().toISOString(),
    };
    sessions[idx] = updated;
    state.feynman_sessions = sessions;
    saveState(state);
    return { ok: true, codex_note_id: noteId, factory_id: targetFid, chapter_id: chapterId, session: updated };
  },
  sendFeynmanToInkwellOffline(sessionId: number): {
    ok: boolean;
    submission_id: number;
    title: string;
    rubric_name: string;
    session: FeynmanSession;
  } {
    const sessions = this.listFeynmanSessionsOffline();
    const state = loadState();
    const idx = sessions.findIndex((s) => s.id === sessionId);
    if (idx < 0) throw new Error(`Feynman session #${sessionId} not found`);
    const sess = sessions[idx];
    const subId = Date.now();
    const words = sess.user_explanation.trim().split(/\s+/).filter(Boolean).length;
    const rubric = state.inkwell_rubrics.find((r) => r.id.includes("expository")) || state.inkwell_rubrics[0];
    const sub: InkwellSubmission = {
      id: subId,
      title: sess.concept_title,
      student_name: "Feynman Teach-Back Studio",
      class_period: "",
      assignment_id: null,
      assignment_name: "Plain-Language Explainer Draft",
      grade_level: rubric?.grade_level || "College / University",
      rubric_id: rubric?.id || "expository",
      rubric_name: rubric?.name || "Expository Clarity Rubric",
      prompt_text: `Explain '${sess.concept_title}' clearly in plain language.`,
      essay_text: `# ${sess.concept_title}\n\n${sess.user_explanation}`,
      word_count: words,
      overall_score: 0,
      earned_points: 0,
      max_points: 100,
      scoring_mode: "points",
      letter_grade: "Draft",
      summary: sess.audit?.clarity_summary || "",
      criteria_scores: [],
      strengths: sess.audit?.what_landed || [],
      improvements: sess.audit?.hidden_assumptions || [],
      line_edits: [],
      sample_rewrite: "",
      ai_risk_level: "Low",
      ai_risk_score: 0,
      ai_check: undefined,
      dual_judge: undefined,
      teacher_notes: "",
      is_reviewed: false,
      model_used: sess.model_used || "offline-feynman",
      created_at: new Date().toISOString(),
    };
    state.inkwell_submissions = [sub, ...(state.inkwell_submissions || [])];
    const updated: FeynmanSession = {
      ...sess,
      sent_to_inkwell_id: subId,
      updated_at: new Date().toISOString(),
    };
    sessions[idx] = updated;
    state.feynman_sessions = sessions;
    saveState(state);
    return {
      ok: true,
      submission_id: subId,
      title: sub.title,
      rubric_name: sub.rubric_name,
      session: updated,
    };
  },
  listCodexNotesOffline(factoryId: string, chapterId: string): CodexNoteItem[] {
    const notes = loadState().codex_notes || [];
    return notes.filter((n) => n.factory_id === factoryId && n.chapter_id === chapterId);
  },
  addCodexNoteOffline(payload: {
    factory_id: string;
    chapter_id: string;
    chapter_title: string;
    source_type: "deep_dive" | "material" | "manual";
    lens?: string;
    chapter_context?: string;
    custom_prompt?: string;
    custom_heading?: string;
    source_text?: string;
  }): CodexNoteItem {
    const state = loadState();
    const notes = state.codex_notes || [];
    const lens = payload.lens || "worked_example";
    const heading =
      payload.custom_heading?.trim() ||
      (payload.source_type === "manual"
        ? `Personal Notes: ${payload.chapter_title}`
        : payload.source_type === "material"
        ? `Distilled Material: ${payload.chapter_title}`
        : `Deep Dive (${lens.replace(/_/g, " ")}): ${payload.chapter_title}`);
    const body =
      payload.source_type === "deep_dive"
        ? `**${lens.replace(/_/g, " ")} Focus:** ${payload.custom_prompt || payload.chapter_context || payload.chapter_title}\n\nConnect this concept directly with the live interactive sandbox in this studio.`
        : (payload.source_text || "").trim();
    const note: CodexNoteItem = {
      id: Date.now(),
      factory_id: payload.factory_id,
      chapter_id: payload.chapter_id,
      source_type: payload.source_type,
      lens,
      heading,
      body,
      callout_kind: payload.source_type === "manual" ? "" : "rule",
      callout_title: payload.source_type === "manual" ? "" : "Portable Note",
      callout_body: payload.source_type === "manual" ? "" : "Saved locally in this browser.",
      model_used: payload.source_type === "manual" ? "user-notes" : "offline-portable",
      created_at: new Date().toISOString(),
    };
    state.codex_notes = [...notes, note];
    saveState(state);
    return note;
  },
  async generateCodexDeepDiveLiveOrOffline(payload: {
    factory_id: string;
    chapter_id: string;
    chapter_title: string;
    chapter_context: string;
    lens: string;
    custom_prompt?: string;
  }): Promise<CodexNoteItem> {
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      throw new Error("Add a free Gemini API key in AI Settings (this browser only) — or self-host with Ollama — to generate AI deep dives.");
    }
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const lensLabel = (payload.lens || "worked_example").replace(/_/g, " ");
    const raw = await callGeminiBrowser({
      apiKey,
      model,
      responseMimeType: "application/json",
      systemInstruction:
        'You write crisp, intuitive university-level textbook expansion sections for CogWorks. Return JSON: {"heading":"...","body":"Markdown prose with clear steps","callout_kind":"rule","callout_title":"...","callout_body":"..."}.',
      parts: [
        {
          text: `Studio: ${payload.factory_id}\nUnit: ${payload.chapter_title}\nLens: ${lensLabel}\nCustom focus: ${payload.custom_prompt || "Make the core intuition vivid and concrete"}\nUnit context:\n${(payload.chapter_context || "").slice(0, 3500)}`,
        },
      ],
    });
    const parsed = parseCodexDeepDiveJson(raw, `${payload.chapter_title} — ${lensLabel}`);
    const note: CodexNoteItem = {
      id: Date.now(),
      factory_id: payload.factory_id,
      chapter_id: payload.chapter_id,
      source_type: "deep_dive",
      lens: payload.lens || "worked_example",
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
  async distillCodexMaterialLiveOrOffline(payload: {
    factory_id: string;
    chapter_id: string;
    chapter_title: string;
    source_text: string;
    custom_heading?: string;
    save_raw?: boolean;
  }): Promise<CodexNoteItem> {
    if (payload.save_raw) {
      return this.addCodexNoteOffline({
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
      return this.synthesizeConceptBridgeOffline(payload);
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
      return this.explainConceptOffline(payload.factory_id, payload.term, payload.context_text);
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
      explanation: explanation || this.explainConceptOffline(payload.factory_id, payload.term, payload.context_text).explanation,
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
      return this.gradeRubricOffline(payload.rubric_criteria, payload.model_answer, payload.user_answer);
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
  analyzePhysicsMechanicsOffline(payload: { mode?: string }): import("../core/types").PhysicsMechanicsResult {
    return {
      mode: (payload.mode as "collision" | "incline" | "coaster") || "collision",
      intuition: "Run the CogWorks backend for interactive Mechanics & Collisions analysis.",
    };
  },
  analyzePhysicsEmOffline(payload: { circuit_mode?: string }): import("../core/types").PhysicsEmBasicsResult {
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
  getEmCurriculum(): import("../core/types").EmCurriculum {
    const emb = (embedded as Record<string, any>).em?.curriculum;
    if (emb) return emb as import("../core/types").EmCurriculum;
    return { factory_id: "em", title: "Electromagnetism, Circuits & Optics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], thinkers: [], experiments: [], library: [] };
  },
  analyzeEmFieldOffline(): import("../core/types").EmFieldResult {
    return { preset: "dipole", charges: [], grid: [], test_probe: { x: 0, y: 1.5, ex: 0, ey: 0, e_mag: 0, potential_v: 0 }, net_charge_uc: 0, gauss_flux_nm2_c: 0, intuition: "Run CogWorks backend for full 2D electric vector field computation." };
  },
  analyzeEmCircuitOffline(payload: { mode?: string }): import("../core/types").EmCircuitResult {
    return { mode: payload.mode === "faraday" ? "faraday" : "circuit_rc", intuition: "Run CogWorks backend for full RC/RLC & Faraday AC computation." };
  },
  analyzeEmOpticsOffline(payload: { mode?: string }): import("../core/types").EmOpticsResult {
    return { mode: (payload.mode as "snell" | "lens" | "thin_film") || "snell", intuition: "Run CogWorks backend for full optics bench computation." };
  },
  getRelativityCurriculum(): import("../core/types").RelativityCurriculum {
    const emb = (embedded as Record<string, any>).relativity?.curriculum;
    if (emb) return emb as import("../core/types").RelativityCurriculum;
    return { factory_id: "relativity", title: "Relativity, Spacetime & Particle Physics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], thinkers: [], experiments: [], library: [], binding_curve: [], reactions: [], standard_model: [] };
  },
  analyzeRelativitySpacetimeOffline(): import("../core/types").RelativitySpacetimeResult {
    return { beta: 0.6, speed_km_s: 179875, gamma: 1.25, axes_tilt_deg: 30.96, proper_length_m: 100, contracted_length_m: 80, earth_roundtrip_yr: 10, traveler_roundtrip_yr: 8, age_gap_yr: 2, doppler_approach: 2, doppler_recede: 0.5, kinetic_energy_mc2: 0.25, momentum_mc: 0.75, turnaround_x_ly: 3, simultaneity_outbound_earth_yr: 3.2, simultaneity_inbound_earth_yr: 6.8, intuition: "Run CogWorks backend for interactive Minkowski spacetime." };
  },
  analyzeRelativityGravityOffline(): import("../core/types").RelativityGravityResult {
    return { orbital_altitude_km: 20200, orbital_speed_km_s: 3.87, sr_clock_drift_us_day: -7.2, gr_clock_drift_us_day: 45.9, net_clock_drift_us_day: 38.7, uncorrected_nav_error_km_day: 11.6, mass_solar: 1, schwarzschild_km: 2.95, impact_b_rs: 10, deflection_deg: 11.46, deflection_arcsec: 41253, gravitational_redshift_z: 0.054, intuition: "Run CogWorks backend for interactive GR & GPS computation." };
  },
  analyzeRelativityParticlesOffline(): import("../core/types").RelativityParticlesResult {
    return { reaction: { id: "dt_fusion", name: "D-T Fusion", equation: "2H + 3H -> 4He + n", kind: "Fusion", q_mev: 17.6, mass_defect_pct: 0.38, mev_per_kg_equiv: "3.4e14 J/kg", summary: "" }, half_life_s: 10, initial_nuclei: 1000, elapsed_s: 10, remaining_at_elapsed: 500, remaining_pct: 50, decay_curve: [], binding_curve: [], standard_model: [], intuition: "Run CogWorks backend for interactive nuclear & Standard Model analysis." };
  },
  getMcatCurriculum(): import("../core/types").McatCurriculum {
    const emb = (embedded as Record<string, any>).mcat?.curriculum;
    if (emb) return emb as import("../core/types").McatCurriculum;
    return { sections: [], passages: [], cars_passages: [], amino_acids: [], equations: [], mental_math_drills: [], mmi_cases: [], question_count: 32, srs_count: 32 };
  },
  getMcatReadiness(): import("../core/types").McatReadinessResponse {
    return { projected_score: 0, percentile: 0, target_benchmark: 515, total_questions_answered: 0, overall_accuracy_pct: 0, weakest_section_code: "CPBS", weakest_factories: ["genchem", "physics"], sections: [], lore_foundations: [], prescription_queue: [], attempts: [] };
  },
  startMcatExamOffline(mode: string, section_filter: string): import("../core/types").McatExamAttempt {
    return { id: 1, mode, section_filter, status: "completed", target_questions: 12, questions_answered: 0, correct_count: 0, scaled_total: 500, percentile: 50, section_scores: {}, history: [], next_question: null };
  },
  answerMcatQuestionOffline(id: number, questionId: string, selectedIndex: number) {
    return { attempt: { id, mode: "full_mix", section_filter: "", status: "completed", target_questions: 12, questions_answered: 1, correct_count: 0, scaled_total: 500, percentile: 50, section_scores: {}, history: [], next_question: null }, review: { question_id: questionId, is_correct: false, correct_index: 0, selected_index: selectedIndex, trap_note: "", explanation: "Run CogWorks backend for live MCAT exam grading.", linked_factory: "biochem" } };
  },
  analyzeMcatBiochemBufferOffline(payload: { pka?: number; ph_target?: number; peptide_seq?: string }): import("../core/types").McatBiochemLabResult {
    return { pka: payload.pka ?? 4.76, acid_m: 0.25, base_m: 0.25, base_acid_ratio: 1, buffer_ph: payload.pka ?? 4.76, in_buffer_zone: true, ph_target: payload.ph_target ?? 7.4, peptide_seq: payload.peptide_seq || "DEKRH", peptide_length: 5, net_charge: -0.9, isoelectric_pi: 6.4, gel_migration: "Anode (+)", ion_exchange_behavior: "Run CogWorks backend for full titration curve.", titration_curve: [], summary: "Run CogWorks backend for full Henderson-Hasselbalch & Peptide pI calculation." };
  },
  analyzeMcatKineticsPhysioOffline(): import("../core/types").McatKineticsPhysioResult {
    return { inhibitor_type: "none", vmax: 100, km: 20, vmax_app: 100, km_app: 20, v0_baseline: 55.6, v0_inhibited: 55.6, lb_x_base: -0.05, lb_y_base: 0.01, lb_x_inh: -0.05, lb_y_inh: 0.01, lb_note: "Run CogWorks backend for full Lineweaver-Burk & Poiseuille computation.", mm_curve: [], poiseuille_resistance_rel: 1, poiseuille_flow_rel: 1, hw_p: 0.98, hw_q: 0.02, hw_p2_pct: 96.04, hw_2pq_pct: 3.92, hw_q2_pct: 0.04 };
  },
  checkMcatCarsOffline(passage_id: string, _answers: number[]): import("../core/types").McatCarsCheckResult {
    return { passage_id, title: "CARS Passage", correct_count: 0, total_count: 3, accuracy_pct: 0, main_idea: "", author_tone: "", skill_breakdown: {}, items: [] };
  },
  checkMcatMentalMathOffline(drill_id: string): import("../core/types").McatMentalMathCheckResult {
    return { drill_id, is_correct: false, correct_index: 0, shortcut_steps: "Run CogWorks backend for interactive mental-math checking.", target_sec: 30 };
  },
  evaluateMcatMmiOffline(case_id: string, response_text: string): import("../core/types").McatMmiEvalResult {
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
  generateMcatPassageOffline(section_id: string): import("../core/types").McatGeneratedPassage {
    return {
      section_id,
      title: `Offline Experimental Drill (${section_id.toUpperCase()})`,
      passage_text: "Run CogWorks backend to generate section-specific AAMC-style experimental passages and interactive figures.",
      data_table: { headers: ["Condition", "Outcome"], rows: [["Baseline", "1.0x"]] },
      questions: [],
      ai_generated: false,
    };
  },
  getPhysiologyCurriculum(): import("../core/types").PhysiologyCurriculum {
    const emb = (embedded as Record<string, any>).physiology?.curriculum;
    if (emb) return emb as import("../core/types").PhysiologyCurriculum;
    return { factory_id: "physiology", title: "Human Physiology & Organ Systems", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], organ_systems: [], clinical_paradoxes: [], thinkers: [], library: [] };
  },
  analyzePhysiologyCardioOffline(): import("../core/types").PhysiologyCardioResult {
    return { heart_rate_bpm: 72, preload_edv_ml: 120, esv_ml: 50, afterload_mmhg: 90, effective_afterload_mmhg: 90, contractility: 1, arteriole_radius_factor: 1, tpr_relative: 1, stroke_volume_ml: 70, ejection_fraction_pct: 58.3, cardiac_output_l_min: 5.04, map_mmhg: 93, systolic_mmhg: 120, diastolic_mmhg: 80, pulse_pressure_mmhg: 40, hemodynamic_status: "Balanced Homeostatic Perfusion", pv_loop: [], starling_curve: [], intuition: "Run CogWorks backend for live PV loop & Frank-Starling calculation." };
  },
  analyzePhysiologyRespRenalOffline(): import("../core/types").PhysiologyRespRenalResult {
    return { hb_type: "adult", p50_mmhg: 26.8, baseline_p50_mmhg: 26.8, shift_direction: "Neutral", arterial_sat_pct: 97.2, venous_sat_pct: 74.1, o2_unloaded_pct: 23.1, calculated_ph: 7.4, paco2_mmhg: 40, hco3_meq: 24, winters_expected_paco2: 44, primary_disorder: "Normal Acid-Base Homeostasis", compensation_note: "Run CogWorks backend for full Bohr & ABG calculation.", o2_curve: [], intuition: "Run CogWorks backend for live Bohr O₂ & ABG computation." };
  },
  analyzePhysiologyEndoImmuneOffline(payload: { mode?: string }): import("../core/types").PhysiologyEndoImmuneResult {
    return { mode: payload.mode === "immune" ? "immune" : "glucose", intuition: "Run CogWorks backend for full glucose/insulin & immune kinetics." };
  },
  getNeuroCurriculum(): import("../core/types").NeuroCurriculum {
    const emb = (embedded as Record<string, any>).neuro?.curriculum;
    if (emb) return emb as import("../core/types").NeuroCurriculum;
    return { factory_id: "neuro", title: "Neuroscience & Brain Circuits", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], neurotransmitters: [], case_studies: [], thinkers: [], library: [] };
  },
  analyzeNeuroNeuronOffline(): import("../core/types").NeuroNeuronResult {
    return { e_k_mv: -95.0, e_na_mv: 66.6, v_rest_ghk_mv: -70.0, peak_mv: 35.0, min_mv: -77.0, fired: true, spike_count: 1, state_label: "All-or-None Spike Fired", myelinated: true, conduction_mode: "Saltatory Conduction", lambda_mm: 5.7, tau_ms: 0.85, conduction_velocity_m_s: 60, trace: [], intuition: "Run CogWorks backend for live Hodgkin-Huxley RK4 computation." };
  },
  analyzeNeuroSynapseOffline(): import("../core/types").NeuroSynapseResult {
    return { peak_mv: -45, threshold_mv: -55, fired_spike: true, ltp_weight_multiplier: 1.65, plasticity_state: "LTP Potentiated", drug: "none", drug_mechanism: "", trace: [], intuition: "Run CogWorks backend for live synaptic EPSP/LTP simulation." };
  },
  analyzeNeuroCircuitsOffline(): import("../core/types").NeuroCircuitsResult {
    return { ganglion_firing_hz: 80, receptive_verdict: "Maximal On-Center Excitation", mach_profile: [], circuit: { id: "hippocampus_memory", title: "Hippocampal Consolidation", nodes: [], normal_function: "", lesion_target: "", lesion_syndrome: "" }, lesion_active: false, sleep_stage: "rem", sleep_profile: { label: "REM", freq_hz: 18, amp_uv: 24, role: "" }, eeg_waveform: [], intuition: "Run CogWorks backend for live retinal & circuit simulation." };
  },
  getDiffEqCurriculum(): import("../core/types").DiffEqCurriculum {
    const emb = (embedded as Record<string, any>).diffeq?.curriculum;
    if (emb) return emb as import("../core/types").DiffEqCurriculum;
    return { factory_id: "diffeq", title: "Differential Equations, Chaos & Complex Systems", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], ode_systems: [], paradoxes: [], thinkers: [], library: [] };
  },
  analyzeDiffEqPhaseOffline(): import("../core/types").DiffEqPhaseResult {
    return { mass_m: 1, damping_c: 0.4, stiffness_k: 2, trace: -0.4, det: 2, discriminant: -7.84, eig1_str: "-0.200 + 1.400i", eig2_str: "-0.200 - 1.400i", classification: "Stable Spiral (Underdamped)", vector_field: [], trajectory: [], intuition: "Run CogWorks backend for interactive RK4 phase portrait." };
  },
  analyzeDiffEqCoupledOffline(payload: { mode?: string }): import("../core/types").DiffEqCoupledResult {
    return { mode: payload.mode === "lotka" ? "lotka" : "sir", r0: 3.0, r_eff: 3.0, herd_immunity_pct: 66.7, intuition: "Run CogWorks backend for SIR / Lotka-Volterra ODE simulation." };
  },
  analyzeDiffEqChaosOffline(payload: { mode?: string }): import("../core/types").DiffEqChaosResult {
    return { mode: payload.mode === "lorenz" ? "lorenz" : "logistic", r: 3.75, lyapunov: 0.37, regime: "Deterministic Chaos", intuition: "Run CogWorks backend for bifurcation & Lorenz butterfly integration." };
  },
  getInfoTheoryCurriculum(): import("../core/types").InfoTheoryCurriculum {
    const emb = (embedded as Record<string, any>).infotheory?.curriculum;
    if (emb) return emb as import("../core/types").InfoTheoryCurriculum;
    return { factory_id: "infotheory", title: "Information Theory & Discrete Math", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], identities: [], paradoxes: [], thinkers: [], library: [] };
  },
  analyzeInfoEntropyOffline(): import("../core/types").InfoEntropyResult {
    return { symbol_count: 4, total_tokens: 10, entropy_bits: 1.846, max_entropy_bits: 2, redundancy_pct: 7.7, avg_code_len: 1.9, fixed_len_bits: 2, compression_saving_pct: 5, codebook: [], encoded_preview: "0000101010110110111", intuition: "Run CogWorks backend for live Shannon Huffman tree builder." };
  },
  analyzeInfoKlOffline(): import("../core/types").InfoKlResult {
    return { h_p_bits: 1.24, cross_entropy_bits: 1.72, forward_kl_bits: 0.48, reverse_kl_bits: 0.35, jsd_bits: 0.09, perplexity: 3.29, verdict: "Run CogWorks backend", breakdown: [], intuition: "Run CogWorks backend for live KL & Perplexity comparison." };
  },
  analyzeInfoChannelOffline(): import("../core/types").InfoChannelResult {
    return { bandwidth_mhz: 20, snr_db: 15, snr_linear: 31.6, spectral_efficiency_bps_hz: 5.03, capacity_mbps: 100.5, bsc_flip_p: 0.05, bsc_entropy_bits: 0.286, bsc_capacity_bits: 0.714, bsc_curve: [], clean_data: "1011", encoded_bits: "0110011", flip_bit_pos: 3, received_bits: "0100011", syndrome_bits: "011", syndrome_pos: 3, corrected_bits: "0110011", decoded_data: "1011", recovery_success: true, intuition: "Run CogWorks backend for live Hamming (7,4) syndrome repair." };
  },
  getComporgCurriculum(): import("../core/types").ComporgCurriculum {
    const emb = (embedded as Record<string, any>).comporg?.curriculum;
    if (emb) return emb as import("../core/types").ComporgCurriculum;
    return { factory_id: "comporg", title: "Digital Logic, Silicon & Computer Architecture", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], hardware_specs: [], paradoxes: [], pioneers: [], library: [] };
  },
  runComporgGatesOffline(): import("../core/types").ComporgGateResult {
    return { gate: "NAND", a: 1, b: 1, c: 0, out: 0, carry: null, truth_table: [], pull_up_topology: "Parallel PMOS", pull_down_topology: "Series NMOS", transistors: [], transistor_count: 4, nand_equiv: 1, nand_chain: null, delay_ps: 14, vdd_v: 1.0, freq_ghz: 3.0, alpha: 0.2, cap_ff: 4.0, power_dyn_uw: 2.4, voltage_ratio_vs_1v: 1.0, insight: "Run CogWorks backend for live CMOS switching power & universal gate simulator." };
  },
  runComporgAluOffline(): import("../core/types").ComporgAluResult {
    return { op: "ADD", signed_mode: true, a_unsigned: 7, b_unsigned: 1, a_signed: 7, b_signed: 1, a_bin: "0111", b_bin: "0001", result_unsigned: 8, result_signed: -8, result_bin: "1000", flags: { Z: 0, N: 1, C: 0, V: 1 }, stages: [], overflow_explanation: "Run CogWorks backend for ripple-carry ALU trace.", insight: "Run CogWorks backend for live 4-bit ALU & overflow trace." };
  },
  runComporgPipelineOffline(): import("../core/types").ComporgPipelineResult {
    return { program_id: "raw_alu", label: "RAW ALU->ALU", description: "", forwarding: true, branch_predictor: "dynamic", total_cycles: 8, executed_instructions: 4, stalls: 0, flushes: 0, cpi: 2.0, unpipelined_cycles: 20, speedup: 2.5, cycle_headers: [1, 2, 3, 4, 5, 6, 7, 8], grid: [], forwarding_paths: [], insight: "Run CogWorks backend for cycle-accurate 5-stage RISC pipeline simulator." };
  },
  getEarthlifeCurriculum(): import("../core/types").EarthlifeCurriculum {
    const emb = (embedded as Record<string, any>).earthlife?.curriculum;
    if (emb) return emb as import("../core/types").EarthlifeCurriculum;
    return { factory_id: "earthlife", title: "Evolution, Ecology & Earth Systems", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], constants: [], paradoxes: [], pioneers: [], library: [] };
  },
  runEarthlifePopgenOffline(): import("../core/types").EarthlifePopgenResult {
    return { p0: 0.2, w_aa: 1.0, w_ab: 1.0, w_bb: 0.8, pop_size_n: 100, generations: 60, seed: 42, regime: "Directional Selection", equilibrium_p: 1.0, two_n_s: 40, drift_dominant: false, drift_fixed_gen: null, final_p_det: 0.85, final_p_drift: 0.82, series: [], insight: "Run CogWorks backend for Wright-Fisher genetic drift simulation." };
  },
  runEarthlifeEcologyOffline(): import("../core/types").EarthlifeEcologyResult {
    return { mode: "hawk_dove", resource_v: 40, injury_cost_c: 100, init_hawk: 0.15, ess_hawk: 0.4, payoff_matrix: { hh: -30, hd: 40, dh: 0, dd: 20 }, ess_series: [], apex_removed: false, trophic_series: [], final_producers: 58, final_herbivores: 38, final_apex: 18, erosion_index: 44, insight: "Run CogWorks backend for Hawk-Dove ESS & Yellowstone trophic cascade." };
  },
  runEarthlifeClimateOffline(): import("../core/types").EarthlifeClimateResult {
    return { preset: "modern", label: "Modern Earth", albedo: 0.3, solar_wm2: 1361, co2_ppm: 425, ecs_c: 3.0, absorbed_wm2: 238.18, t_bare_k: 254.9, t_bare_c: -18.3, delta_f_wm2: 2.23, greenhouse_warming_c: 34.8, t_surface_c: 16.5, ice_line_lat: 72, regime: "Temperate Habitable", co2_curve: [], insight: "Run CogWorks backend for Stefan-Boltzmann planetary climate balance." };
  },
  getLawhistCurriculum(): import("../core/types").LawhistCurriculum {
    const emb = (embedded as Record<string, any>).lawhist?.curriculum;
    if (emb) return emb as import("../core/types").LawhistCurriculum;
    return { factory_id: "lawhist", title: "World History, Law & Institutions", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], codes: [], paradoxes: [], pioneers: [], library: [] };
  },
  runLawhistVotingOffline(): import("../core/types").LawhistVotingResult {
    return { preset: "spoiler_effect", label: "Spoiler Effect", description: "", total_votes: 100, ballots: [], plurality_scores: { A: 40, B: 35, C: 25 }, plurality_winner: "A", irv_rounds: [], irv_winner: "B", borda_scores: { A: 80, B: 125, C: 95 }, borda_winner: "B", pairwise: { A: { A: 0, B: 40, C: 40 }, B: { A: 60, B: 0, C: 75 }, C: { A: 60, B: 25, C: 0 } }, beats: { A: [], B: ["A", "C"], C: ["A"] }, condorcet_winner: "B", has_cycle: false, spoiler_detected: true, insight: "Run CogWorks backend for interactive voting paradox evaluator." };
  },
  runLawhistChecksOffline(): import("../core/types").LawhistChecksResult {
    return { system_type: "presidential", bill_type: "rights_curtailment", veto_players: 4, bill_outcome: "Struck Down by Judiciary", rights_safeguard_score: 90, gridlock_risk_score: 65, rule_of_law_index: 92, stages: [], insight: "Run CogWorks backend for live constitutional veto & judicial review simulation." };
  },
  runLawhistInstitutionsOffline(): import("../core/types").LawhistInstitutionsResult {
    return { mode: "coase", entitlement: "polluter_right", tx_cost: 0, socially_optimal: "Install Filter", optimal_surplus: 80, actual_outcome: "Install Filter", realized_surplus: 80, bargained: true, coase_efficiency_achieved: true, transfer_note: "", inclusiveness_index: 0.78, regime: "Inclusive Virtuous Circle", final_gdp_index: 420, final_gini: 0.31, series: [], insight: "Run CogWorks backend for Coase bargaining & 100-year institutional simulation." };
  },
  getLingartCurriculum(): import("../core/types").LingartCurriculum {
    const emb = (embedded as Record<string, any>).lingart?.curriculum;
    if (emb) return emb as import("../core/types").LingartCurriculum;
    return { factory_id: "lingart", title: "Linguistics, Language & Visual Architecture", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], canons: [], paradoxes: [], pioneers: [], library: [] };
  },
  runLingartPhoneticsOffline(): import("../core/types").LingartPhoneticsResult {
    return { f1_hz: 300, f2_hz: 2250, rounded: false, nearest_ipa: "/i/", nearest_name: "Close Front Unrounded", height: "High (Close)", backness: "Front", vowel_chart: [], cognate: { id: "pater", pie: "*ph2ter", latin_greek: "Latin pater", english: "English father", rule: "*p -> f" }, all_cognates: [], insight: "Run CogWorks backend for acoustic F1/F2 IPA trapezoid & Grimm's Law." };
  },
  runLingartSyntaxOffline(): import("../core/types").LingartSyntaxResult {
    return { sentence_id: "telescope", sentence: "I saw the astronomer with the telescope", principle: "PP Attachment Ambiguity", interpretation: "A", label: "VP-Attachment", meaning: "Using my telescope", contrast_meaning: "Astronomer holding telescope", brackets: "", nodes: [], edges: [], insight: "Run CogWorks backend for hierarchical constituency tree renderer." };
  },
  runLingartVisualOffline(): import("../core/types").LingartVisualResult {
    return { mode: "arch", structure_type: "pointed_gothic", span_m: 16, rise_m: 8, load_kn_m: 40, total_load_kn: 640, vertical_reaction_kn: 320, horizontal_thrust_kn: 160, midspan_moment_knm: 1280, tensile_stress_index: 12, compression_efficiency: 88, buttress_needed: true, curve_pts: [], horizon_y: 0.45, vanishing_x: 0.5, golden_ratio: 1.618034, harmony: "complementary", palette: [], insight: "Run CogWorks backend for Arch statics & Linear Perspective workbench." };
  },
  getQuantfinCurriculum(): import("../core/types").QuantfinCurriculum {
    const emb = (embedded as Record<string, any>).quantfin?.curriculum;
    if (emb) return emb as import("../core/types").QuantfinCurriculum;
    return { factory_id: "quantfin", title: "Quantitative Finance & Accounting Mechanics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], formulas: [], paradoxes: [], pioneers: [], library: [] };
  },
  runQuantfinDcfOffline(): import("../core/types").QuantfinDcfResult {
    return { wacc_pct: 9.5, terminal_g_pct: 2.5, pv_fcf_m: 98.4, terminal_value_m: 425.0, pv_terminal_m: 269.9, tv_share_pct: 73.3, enterprise_value_m: 368.3, equity_value_m: 328.3, implied_share_price: 32.83, years: [], cash_bridge_note: "Run CogWorks backend for live 3-Statement DCF Waterfall.", insight: "Run CogWorks backend for live DCF valuation engine." };
  },
  runQuantfinOptionsOffline(): import("../core/types").QuantfinOptionsResult {
    return { option_type: "call", spot: 100, strike: 100, vol_pct: 25, years: 1, rate_pct: 4.5, call_price: 12.11, put_price: 7.71, active_price: 12.11, intrinsic: 0, time_value: 12.11, d1: 0.305, d2: 0.055, delta: 0.62, gamma: 0.015, vega_1pct: 0.38, theta_daily: -0.019, rho_1pct: 0.499, parity_gap: 0, curve: [], insight: "Run CogWorks backend for live Black-Scholes Greeks curve." };
  },
  runQuantfinPortfolioOffline(): import("../core/types").QuantfinPortfolioResult {
    return { ret_a_pct: 11, vol_a_pct: 20, ret_b_pct: 6, vol_b_pct: 10, corr: 0, rf_pct: 4, weight_a: 0.5, selected: { ret: 8.5, vol: 11.18, sharpe: 0.403 }, diversification_saved_pct: 3.82, min_variance: { w_a: 0.2, ret: 7, vol: 8.94, sharpe: 0.335 }, max_sharpe: { w_a: 0.475, ret: 8.38, vol: 10.89, sharpe: 0.402 }, frontier: [], insight: "Run CogWorks backend for live Markowitz efficient frontier solver." };
  },
  getMatfluidCurriculum(): import("../core/types").MatfluidCurriculum {
    const emb = (embedded as Record<string, any>).matfluid?.curriculum;
    if (emb) return emb as import("../core/types").MatfluidCurriculum;
    return { factory_id: "matfluid", title: "Materials Science & Fluid/Aero Mechanics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], specs: [], paradoxes: [], pioneers: [], library: [] };
  },
  runMatfluidStressOffline(): import("../core/types").MatfluidStressResult {
    return { material: "steel_1045", name: "Medium-Carbon Steel (1045)", mode: "Dislocation Slip & Ductile Work Hardening", e_gpa: 205, yield_mpa: 450, uts_mpa: 625, yield_strain_pct: 0.22, fracture_strain_pct: 14, applied_strain_pct: 0.5, current_stress_mpa: 465, state: "PLASTIC YIELDING (Permanent Deformation)", safety_factor: 0.97, toughness_mj_m3: 75, curve: [], all_materials: [], insight: "Run CogWorks backend for live Stress-Strain crystal tensile lab." };
  },
  runMatfluidAeroOffline(): import("../core/types").MatfluidAeroResult {
    return { fluid: "air", airspeed_ms: 55, aoa_deg: 6, chord_m: 1.5, reynolds: 5580000, flow_regime: "High-Re Turbulent Boundary Layer", q_pa: 1852.8, cl: 0.85, cd: 0.051, l_over_d: 16.6, lift_n_m: 2362, drag_n_m: 142, stalled: false, polar: [], insight: "Run CogWorks backend for live Airfoil Lift/Drag & Stall polar." };
  },
  runMatfluidEngineOffline(): import("../core/types").MatfluidEngineResult {
    return { cycle: "brayton", t_cold_k: 300, t_hot_k: 1500, comp_ratio: 12, gamma: 1.4, carnot_eff_pct: 80, cycle_eff_pct: 50.8, q_in_kj: 901, w_net_kj: 458, q_reject_kj: 443, pv_loop: [], insight: "Run CogWorks backend for live Carnot/Otto/Brayton heat engine cycle." };
  },
  getDistsysCurriculum(): import("../core/types").DistsysCurriculum {
    const emb = (embedded as Record<string, any>).distsys?.curriculum;
    if (emb) return emb as import("../core/types").DistsysCurriculum;
    return { factory_id: "distsys", title: "Systems Design & Distributed Architecture", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], laws: [], paradoxes: [], pioneers: [], library: [] };
  },
  runDistsysRaftOffline(): import("../core/types").DistsysRaftResult {
    return { scenario: "healthy", cap_mode: "CP", cluster_size: 5, quorum_size: 3, term: 4, majority_can_commit: true, split_brain_risk: false, cap_verdict: "Run CogWorks backend for live Raft Consensus & CAP quorum lab.", nodes: [], insight: "Run CogWorks backend for live Raft Consensus simulator." };
  },
  runDistsysShardingOffline(): import("../core/types").DistsysShardingResult {
    return { num_servers: 4, vnodes_per_server: 16, num_keys: 800, naive_moved_pct: 79.8, ring_moved_pct: 20.1, ideal_moved_pct: 20.0, ring_cv_pct: 12.5, load_dist: [], insight: "Run CogWorks backend for live Consistent Hash Ring simulator." };
  },
  runDistsysQueueOffline(): import("../core/types").DistsysQueueResult {
    return { raw_arrival_rps: 80, effective_arrival_rps: 80, service_rps: 100, shed_rps: 0, utilization_pct: 80, saturated: false, mean_wait_ms: 40, mean_response_ms: 50, queue_depth_l: 4, fanout_k: 5, tail_slow_odds_pct: 4.9, effective_p99_ms: 67.0, curve: [], insight: "Run CogWorks backend for live Little's Law & Tail Latency lab." };
  },
  getLsatCurriculum(): import("../core/types").LsatCurriculum {
    const emb = (embedded as Record<string, any>).lsat?.curriculum;
    if (emb) return emb as import("../core/types").LsatCurriculum;
    return { factory_id: "lsat", title: "LSAT Mastery Studio", subtitle: "", sections: [], questions: [], rc_passages: [], conditional_presets: [], negation_cases: [], srs_cards: [] };
  },
  getLsatReadinessOffline(): import("../core/types").LsatReadinessResponse {
    return { overall_scaled: 150, percentile: 50, band: "Baseline Ready", attempts_count: 0, srs_total: 24, srs_mastered: 0, sections: {}, lore_foundations: [], attempts: [] };
  },
  startLsatExamOffline(mode: string, section_filter: string): import("../core/types").LsatExamAttempt {
    return { id: 1, mode, section_filter, status: "active", target_questions: 12, questions_answered: 0, correct_count: 0, accuracy_pct: 0, scaled_score: 150, percentile: 50, band: "Baseline Ready", section_scores: {}, history: [], next_question: null };
  },
  answerLsatQuestionOffline() {
    return { attempt: { id: 1, mode: "full_mix", section_filter: "", status: "completed", target_questions: 1, questions_answered: 1, correct_count: 1, accuracy_pct: 100, scaled_score: 180, percentile: 99.3, band: "T14 Top-Decile", section_scores: {}, history: [], next_question: null }, review: { question_id: "lsat-q01", is_correct: true, correct_index: 2, selected_index: 2, trap_note: "", explanation: "Run CogWorks backend for live LSAT simulator.", linked_factory: "logic" } };
  },
  runLsatConditionalsOffline(): import("../core/types").LsatConditionalResult {
    return { preset_id: "law_brief", title: "Appellate Brief Certification Chain", statements: [], chain_formula: "Cert → Good → Shep", valid_deduction: "~Cert", chosen_deduction: "~Cert", is_valid: true, options: [], explanation: "Run CogWorks backend for live conditional chain lab.", insight: "Run CogWorks backend for live LSAT labs." };
  },
  runLsatNegationOffline(): import("../core/types").LsatNegationResult {
    return { case_id: "neg_transit", title: "Scooter Lockers", stimulus: "", options: [], selected_index: 0, correct_index: 0, is_correct: true, negated_effect: "Run CogWorks backend for live negation test lab.", explanation: "" };
  },
  checkLsatRcOffline(passage_id: string): import("../core/types").LsatRcCheckResult {
    return { passage_id, correct_count: 0, total: 3, results: [] };
  },
  getFinlitCurriculum(): import("../core/types").FinlitCurriculum {
    const emb = (embedded as Record<string, any>).finlit?.curriculum;
    if (emb) return emb as import("../core/types").FinlitCurriculum;
    return { factory_id: "finlit", title: "Financial Literacy, Markets & Equity Analysis", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], ratios: [], paradoxes: [], pioneers: [], library: [] };
  },
  runFinlitScreenerOffline(): import("../core/types").FinlitScreenerResult {
    return { preset: "quality_compounder", fwd_pe: 24, rev_growth_pct: 16, fcf_margin_pct: 26, roic_pct: 28, debt_ebitda: 0.6, rel_strength_pct: 18, peg_ratio: 1.5, value_score: 69.4, quality_score: 96.5, momentum_score: 74.9, balance_score: 86.7, composite_score: 83.4, verdict: "Quality Compounder", warnings: [], factor_bars: [], insight: "Run CogWorks backend for live multi-factor equity screener." };
  },
  runFinlitTechnicalsOffline(): import("../core/types").FinlitTechnicalsResult {
    return { regime: "breakout_accumulation", rsi_14: 58, price_vs_ma200_pct: 8, vol_ratio: 1.8, form4_cluster_buys: 3, is_10b5_1_sale: false, sbc_pct_rev: 4, support_lvl: 97.5, resistance_lvl: 102, technical_score: 82.8, insider_signal: "Bullish Form 4 Cluster", setup_verdict: "Accumulation Breakout", candles: [], insight: "Run CogWorks backend for live OHLCV & Form 4 lab." };
  },
  runFinlitSizingOffline(): import("../core/types").FinlitSizingResult {
    return { mode: "sizing", account_usd: 100000, risk_pct: 1, risk_dollars: 1000, entry_price: 100, stop_price: 92, stop_distance_pct: 8, max_shares: 125, position_value: 12500, position_pct: 12.5, tranches: 3, tranche_plan: [], expectancy_r: 0.536, expectancy_dollars: 536, drawdown_curve: [], years: 30, fee_pct: 0.85, fee_drag_dollars: 225000, final_low_fee_usd: 1680000, final_selected_fee_usd: 1455000, final_real_usd: 860000, wealth_curve: [], insight: "Run CogWorks backend for live sizing & fee drag simulator." };
  },
  getSysthinkCurriculum(): import("../core/types").SysthinkCurriculum {
    const emb = (embedded as Record<string, any>).systhink?.curriculum;
    if (emb) return emb as import("../core/types").SysthinkCurriculum;
    return { factory_id: "systhink", title: "Systems Thinking & Mental Models", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], laws: [], paradoxes: [], pioneers: [], library: [] };
  },
  runSysthinkStocksOffline(): import("../core/types").SysthinkStocksResult {
    return { preset: "supply_bullwhip", title: "Retail Supply Chain Bullwhip", unit_label: "Units", shock_label: "+35% order surge", target_stock: 100, delay_steps: 4, feedback_gain: 0.45, points: [], peak_stock: 132, min_stock: 74, overshoot_pct: 32, oscillation_index: 2.8, stability_verdict: "Unstable Bullwhip Oscillation", diagnosis: "Run CogWorks backend for live Stocks & Delay simulation.", key_takeaway: "Shortening reporting lag stabilizes feedback." };
  },
  runSysthinkArchetypesOffline(): import("../core/types").SysthinkArchetypeResult {
    return { archetype: "shifting_burden", title: "Shifting the Burden", subtitle: "Quick fixes weaken root capability.", trap_triggered: true, series_labels: { primary: "Symptom", capacity: "Root", side_effect: "Dependency" }, series: [], nodes: [], edges: [], loops: [], diagnosis: "Run CogWorks backend for live Archetype simulation.", escape_lever: "Invest in root capacity alongside temporary relief.", related_studios: ["decision", "cogpsych"] };
  },
  runSysthinkLeverageOffline(): import("../core/types").SysthinkLeverageResult {
    return { scenario: "product_team", scenario_title: "Software Velocity & On-Call Burnout", intervention_level: 12, level_name: "Constants, Parameters & Numbers", tier: "Shallow", concrete_move: "Tweak sprint point quotas.", impact_score: 22, durability_score: 18, resistance_risk: 78, before_metrics: {}, after_metrics: {}, why_it_works: "Run CogWorks backend for live Meadows 12-Leverage simulation.", all_levels: [] };
  },
  runSysthinkRipplesOffline(payload?: { custom_action?: string }): import("../core/types").SysthinkRippleResult {
    return { scenario: "custom", action: payload?.custom_action || "Sample policy", domain: "general", horizon_months: 24, first_order: ["Immediate headline response."], second_order: ["Actor adaptation and incentive shifts."], third_order: ["Long-horizon equilibrium shift."], dominant_loop: "Adaptive Balancing Equilibrium", hidden_risk: "Run CogWorks backend for live ripple analysis.", chesterton_check: "Verify what failure mode the legacy state prevented.", guardrail: "Pair output target with quality guardrail.", ai_enriched: false, related_studios: ["decision", "logic"] };
  },
  checkSysthinkQuizOffline(): { correct: boolean; correct_index: number; explanation: string; score: number } {
    return { correct: true, correct_index: 0, explanation: "Offline preview mode.", score: 1 };
  },
  getSocpubCurriculum(): import("../core/types").SocpubCurriculum {
    const emb = (embedded as Record<string, any>).socpub?.curriculum;
    if (emb) return emb as import("../core/types").SocpubCurriculum;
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
  }): import("../core/types").SocpubBiostatsResult {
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
  }): import("../core/types").SocpubEpiResult {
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
  }): import("../core/types").SocpubLensResult {
    const curr = this.getSocpubCurriculum();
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
  checkSocpubCaseOffline(payload: { case_id: string; selected_index: number }): import("../core/types").SocpubCaseCheckResult {
    return { case_id: payload.case_id, is_correct: true, correct_index: payload.selected_index, explanation: "Run live CogWorks backend for full developmental case grading.", mcat_trap: "" };
  },
  getMolbioCurriculum(): import("../core/types").MolbioCurriculum {
    const emb = (embedded as Record<string, any>).molbio?.curriculum;
    if (emb) return emb as import("../core/types").MolbioCurriculum;
    return { factory_id: "molbio", title: "Molecular Genetics, Lab Methods & Microbiology", subtitle: "", units: [], labs: [], protein_presets: [], dna_presets: [], pedigree_cases: [], organisms: [], drugs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], assays: [], drug_targets: [], landmarks: [], library: [], glossary: [] };
  },
  evaluateMolbioGelOffline(payload?: { mode?: "protein" | "dna"; protein_preset?: string; gel_condition?: string; delta_delta_ct?: number; pcr_cycles?: number }): import("../core/types").MolbioGelResult {
    const curr = this.getMolbioCurriculum();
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
  evaluateMolbioPedigreeOffline(payload?: { mode?: "pedigree" | "linkage"; case_id?: string; guessed_pattern?: string }): import("../core/types").MolbioPedigreeResult {
    const curr = this.getMolbioCurriculum();
    if (payload?.mode === "linkage") {
      return { mode: "linkage", total_progeny: 1000, rf_ab_pct: 12, rf_bc_pct: 5, rf_ac_pct: 7, max_cm: 12, gene_order: "A — C — B", middle_gene: "C", outer_genes: ["A", "B"], mid_pos_pct: 56, independent_assortment: false, takeaway: "Offline linkage map preview." };
    }
    const pcase = curr.pedigree_cases.find((c) => c.id === payload?.case_id) || curr.pedigree_cases[0];
    const checked = Boolean(payload?.guessed_pattern);
    return {
      mode: "pedigree",
      case: pcase,
      checked,
      is_correct: checked ? payload?.guessed_pattern === pcase?.correct_pattern : null,
      correct_pattern: pcase?.correct_pattern,
      pattern_label: pcase?.pattern_label,
      rule_outs: pcase?.rule_outs || [],
      recurrence_risk: pcase?.recurrence_risk || "",
    };
  },
  evaluateMolbioMicrobeOffline(payload?: { mode?: "pathogen" | "operon"; organism_id?: string; drug_id?: string; glucose_high?: boolean; lactose_present?: boolean }): import("../core/types").MolbioMicrobeResult {
    const curr = this.getMolbioCurriculum();
    if (payload?.mode === "operon") {
      const cap = !(payload?.glucose_high ?? true);
      const rep = !(payload?.lactose_present ?? true);
      return { mode: "operon", glucose_high: payload?.glucose_high, lactose_present: payload?.lactose_present, camp_level: cap ? "HIGH" : "LOW", cap_bound: cap, repressor_bound: rep, transcription_level: rep ? "OFF" : cap ? "MAXIMAL (100%)" : "Low Basal (~15%)", transcription_pct: rep ? 2 : cap ? 100 : 15, explanation: "Offline Lac operon switchboard preview." };
    }
    const org = curr.organisms.find((o) => o.id === payload?.organism_id) || curr.organisms[0];
    const drug = curr.drugs.find((d) => d.id === payload?.drug_id) || curr.drugs[0];
    return { mode: "pathogen", organism: org, drug, efficacy: "Offline Preview", blocked_step_idx: 1, verdict: "Run CogWorks backend for full antimicrobial & viral blockade simulation.", mcat_trap: "" };
  },
  getAlifeCurriculum(): import("../core/types").AlifeCurriculum {
    const emb = (embedded as Record<string, any>).alife?.curriculum;
    if (emb) return emb as import("../core/types").AlifeCurriculum;
    return { factory_id: "alife", title: "Artificial Life, Morphogenesis & Emergence", subtitle: "", units: [], labs: [], lenia_presets: [], turing_presets: [], bioelectric_presets: [], evolution_presets: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], landmarks: [], library: [], glossary: [], related_videos: [] };
  },
  evaluateAlifeCaLeniaOffline(payload?: { mode?: "conway" | "lenia"; mu?: number; sigma?: number; kernel_radius?: number; dt?: number; density?: number }): import("../core/types").AlifeCaLeniaResult {
    const mode = payload?.mode === "conway" ? "conway" : "lenia";
    const mu = Math.max(0.02, Math.min(0.5, payload?.mu ?? 0.15));
    const sigma = Math.max(0.005, Math.min(0.12, payload?.sigma ?? 0.017));
    const dt = Math.max(0.01, Math.min(0.5, payload?.dt ?? 0.1));
    const density = Math.max(0.02, Math.min(0.95, payload?.density ?? 0.25));
    const bandHalf = 1.1774 * sigma;
    const growth_curve = Array.from({ length: 41 }, (_, i) => {
      const u = Number((i * 0.0125).toFixed(4));
      const g = Number((2 * Math.exp(-((u - mu) ** 2) / (2 * sigma * sigma)) - 1).toFixed(4));
      return { u, g };
    });
    const regime = mode === "conway" ? "class_iv_edge_of_chaos" : mu > 0.29 && sigma < 0.025 ? "starvation_extinction" : sigma >= 0.055 ? "runaway_saturation" : "self_sustaining_soliton";
    return {
      mode,
      mu,
      sigma,
      kernel_radius: payload?.kernel_radius ?? 9,
      dt,
      density,
      growth_band_low: Number(Math.max(0, mu - bandHalf).toFixed(4)),
      growth_band_high: Number(Math.min(1, mu + bandHalf).toFixed(4)),
      langton_lambda_est: mode === "conway" ? 0.28 : 0.34,
      regime,
      verdict: mode === "conway" ? "Class IV Edge of Chaos (B3/S23): gliders propagate across local rules." : `Lenia Growth Regime (${regime}): μ=${mu.toFixed(3)}, σ=${sigma.toFixed(3)}.`,
      growth_curve,
    };
  },
  evaluateAlifeTuringOffline(payload?: { feed_f?: number; kill_k?: number; d_u?: number; d_v?: number }): import("../core/types").AlifeTuringResult {
    const f = payload?.feed_f ?? 0.0367;
    const k = payload?.kill_k ?? 0.0649;
    const du = payload?.d_u ?? 0.16;
    const dv = payload?.d_v ?? 0.08;
    const ratio = Number((du / dv).toFixed(3));
    const disc = Number((1 - (4 * (f + k) ** 2) / f).toFixed(4));
    const active = (disc >= -0.45) && f >= 0.008 && k <= 0.069;
    const regime = !active ? "homogeneous_extinction" : ratio < 1.25 ? "no_diffusion_separation" : Math.abs(f - 0.0367) <= 0.008 ? "mitosis" : k >= 0.063 ? "spots" : f >= 0.045 ? "coral" : "labyrinth";
    return {
      feed_f: f,
      kill_k: k,
      d_u: du,
      d_v: dv,
      diffusion_ratio: ratio,
      discriminant: disc,
      turing_instability: active && ratio >= 1.25,
      steady_u: 0.45,
      steady_v: 0.22,
      wavelength_cells: Number((1.8 * Math.sqrt(dv / Math.max(0.01, f + k))).toFixed(2)),
      regime,
      pattern_label: regime === "mitosis" ? "Cell-Like Mitosis" : `Turing Regime (${regime})`,
      explanation: `Gray–Scott reaction kinetics at f=${f.toFixed(4)}, k=${k.toFixed(4)} with D_u/D_v = ${ratio}.`,
    };
  },
  evaluateAlifeBioelectricOffline(payload?: { cut_position?: number; gap_junction_pct?: number; tail_depolarize?: boolean; second_cut?: boolean; previous_two_headed?: boolean }): import("../core/types").AlifeBioelectricResult {
    const cutPos = payload?.cut_position ?? 0.5;
    const gjPct = payload?.gap_junction_pct ?? 100;
    const tailDepol = Boolean(payload?.tail_depolarize);
    const secondCut = Boolean(payload?.second_cut) || Boolean(payload?.previous_two_headed);
    const isTwo = secondCut || tailDepol || gjPct < 35;
    const segments = Array.from({ length: 18 }, (_, i) => {
      const dist = Math.min(i, 17 - i) / 8.5;
      const v = isTwo ? -20 - 22 * dist : -20 - (48 * i) / 17;
      return { index: i, v_mem_mv: Number(v.toFixed(1)), role: v >= -32 ? "head_pole" : v <= -56 ? "tail_pole" : "trunk" };
    });
    return {
      cut_position: cutPos,
      gap_junction_pct: gjPct,
      tail_depolarize: tailDepol,
      second_cut: secondCut,
      dna_mutations: 0,
      head_count: isTwo ? 2 : 1,
      anatomy: isTwo ? "two_headed_planarian" : "normal_1head",
      headline: isTwo ? "Two-Headed Planarian Attractor" : "Normal Wild-Type Regeneration",
      explanation: isTwo ? "Altered V_mem attractor compiles a second head with 0% DNA mutations." : "Intact gap-junction voltage gradient guides single-head regeneration.",
      segments,
    };
  },
  evaluateAlifeEvolutionOffline(payload?: { search_mode?: "objective" | "novelty" | "hybrid"; mutation_rate?: number; population_size?: number; selection_pressure?: number; generations?: number }): import("../core/types").AlifeEvolutionResult {
    const mode = payload?.search_mode || "novelty";
    const mut = payload?.mutation_rate ?? 0.14;
    const escaped = mode !== "objective" && mut < 0.34;
    return {
      search_mode: mode,
      mutation_rate: mut,
      population_size: payload?.population_size ?? 36,
      selection_pressure: payload?.selection_pressure ?? 0.65,
      generations: payload?.generations ?? 28,
      escaped_local_optimum: escaped,
      peak_discovered_gen: escaped ? 11 : null,
      best_fitness: escaped ? 0.99 : 0.62,
      final_diversity: mode === "novelty" ? 0.34 : 0.08,
      verdict: escaped ? "Novelty exploration crossed the valley onto the 1.00 global summit." : "Objective selection stalled near the 0.62 local peak.",
      history: [{ gen: 0, best_fitness: 0.38, mean_fitness: 0.25, diversity: 0.05 }, { gen: 27, best_fitness: escaped ? 0.99 : 0.62, mean_fitness: 0.54, diversity: mode === "novelty" ? 0.34 : 0.08 }],
      final_agents: [],
    };
  },
  checkAlifeQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getAlifeCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getSignalsCurriculum(): import("../core/types").SignalsCurriculum {
    const emb = (embedded as Record<string, any>).signals?.curriculum;
    if (emb) return emb as import("../core/types").SignalsCurriculum;
    return {
      factory_id: "signals",
      title: "Signal Processing, DSP & Acoustics",
      subtitle: "",
      units: [],
      labs: [],
      fourier_presets: [],
      nyquist_presets: [],
      filter_presets: [],
      fft2d_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateSignalsFourierOffline(payload?: { harmonics?: number[]; fundamental_hz?: number }): import("../core/types").SignalsFourierResult {
    const harms = (payload?.harmonics && payload.harmonics.length ? payload.harmonics : [1, 0, 0.33, 0, 0.2, 0, 0.14, 0]).slice(0, 8);
    const f0 = Math.max(40, Math.min(880, payload?.fundamental_hz ?? 220));
    const powerSum = harms.reduce((s, a) => s + 0.5 * a * a, 0);
    const rms = Math.sqrt(Math.max(0, powerSum));
    const h1 = Math.abs(harms[0] ?? 0);
    const higher = harms.slice(1).reduce((s, a) => s + a * a, 0);
    const thd = h1 > 1e-6 ? (Math.sqrt(higher) / h1) * 100 : 0;
    const magSum = harms.reduce((s, a) => s + Math.abs(a), 0);
    const centroid = magSum > 1e-6 ? harms.reduce((s, a, idx) => s + Math.abs(a) * (idx + 1) * f0, 0) / magSum : f0;
    let domIdx = 1;
    let domVal = -1;
    harms.forEach((a, i) => {
      if (Math.abs(a) > domVal) {
        domVal = Math.abs(a);
        domIdx = i + 1;
      }
    });
    const oddE = harms.filter((_, i) => i % 2 === 0).reduce((s, a) => s + a * a, 0);
    const evenE = harms.filter((_, i) => i % 2 === 1).reduce((s, a) => s + a * a, 0);
    return {
      fundamental_hz: f0,
      harmonics: harms,
      rms_power: Number(rms.toFixed(4)),
      time_energy: Number((powerSum * 64).toFixed(3)),
      freq_energy: Number((powerSum * 64).toFixed(3)),
      parseval_diff: 0,
      thd_pct: Number(thd.toFixed(2)),
      spectral_centroid_hz: Number(centroid.toFixed(1)),
      dominant_harmonic: domIdx,
      odd_even_ratio: Number((oddE / Math.max(0.01, evenE)).toFixed(2)),
    };
  },
  evaluateSignalsNyquistOffline(payload?: { signal_hz?: number; sample_rate_hz?: number; anti_alias?: boolean; window_type?: "rectangular" | "hann" | "blackman" }): import("../core/types").SignalsNyquistResult {
    const fSig = payload?.signal_hz ?? 17;
    const fs = Math.max(2, payload?.sample_rate_hz ?? 20);
    const antiAlias = Boolean(payload?.anti_alias);
    const windowType = payload?.window_type ?? "hann";
    const nyq = fs / 2;
    const isAliased = fSig > nyq;
    const k = Math.round(fSig / fs);
    const aliasHz = Math.abs(fSig - k * fs);
    const winMeta = windowType === "blackman"
      ? { sidelobe: -58, mainlobe: 3, label: "Blackman (−58 dB sidelobes)" }
      : windowType === "hann"
        ? { sidelobe: -31.5, mainlobe: 2, label: "Hann (−31.5 dB sidelobes)" }
        : { sidelobe: -13.3, mainlobe: 1, label: "Rectangular (−13.3 dB sidelobes)" };
    return {
      signal_hz: fSig,
      sample_rate_hz: fs,
      nyquist_hz: Number(nyq.toFixed(2)),
      required_min_fs: Number((2 * fSig).toFixed(2)),
      is_aliased: isAliased,
      alias_hz: antiAlias && isAliased ? 0 : Number(aliasHz.toFixed(2)),
      anti_alias: antiAlias,
      window_type: windowType,
      window_sidelobe_db: winMeta.sidelobe,
      window_mainlobe_bins: winMeta.mainlobe,
      window_label: winMeta.label,
      verdict: antiAlias && isAliased
        ? `Anti-alias analog LPF blocked ${fSig} Hz above Nyquist (${nyq.toFixed(1)} Hz) before sampling.`
        : isAliased
          ? `Aliasing: ${fSig} Hz folds past ${nyq.toFixed(1)} Hz Nyquist down to ${aliasHz.toFixed(1)} Hz.`
          : `Clean capture: ${fSig} Hz sits safely below Nyquist (${nyq.toFixed(1)} Hz).`,
    };
  },
  evaluateSignalsZPlaneOffline(payload?: { pole_r?: number; pole_angle_deg?: number; zero_r?: number; zero_angle_deg?: number; gain?: number }): import("../core/types").SignalsZPlaneResult {
    const pr = Math.max(0, Math.min(1.25, payload?.pole_r ?? 0.86));
    const pa = (payload?.pole_angle_deg ?? 55) * (Math.PI / 180);
    const zr = Math.max(0, Math.min(1.25, payload?.zero_r ?? 1.0));
    const za = (payload?.zero_angle_deg ?? 55) * (Math.PI / 180);
    const g = payload?.gain ?? 1.0;
    const b = [g, -2 * g * zr * Math.cos(za), g * zr * zr];
    const a = [1, -2 * pr * Math.cos(pa), pr * pr];
    const bibo = pr < 1.0;
    const bode = Array.from({ length: 46 }, (_, i) => {
      const deg = i * 4;
      const w = (deg * Math.PI) / 180;
      const cr = Math.cos(w);
      const ci = -Math.sin(w);
      const c2r = Math.cos(2 * w);
      const c2i = -Math.sin(2 * w);
      const nr = b[0] + b[1] * cr + b[2] * c2r;
      const ni = b[1] * ci + b[2] * c2i;
      const dr = a[0] + a[1] * cr + a[2] * c2r;
      const di = a[1] * ci + a[2] * c2i;
      const mag = Math.sqrt(nr * nr + ni * ni) / Math.max(1e-6, Math.sqrt(dr * dr + di * di));
      return {
        deg,
        db: Number((20 * Math.log10(Math.max(1e-4, mag))).toFixed(2)),
        phase_deg: Number((((Math.atan2(ni, nr) - Math.atan2(di, dr)) * 180) / Math.PI).toFixed(1)),
      };
    });
    const peakPt = bode.reduce((best, cur) => (cur.db > best.db ? cur : best), bode[0]);
    const notchDb = bode.reduce((min, cur) => (cur.db < min ? cur.db : min), bode[0].db);
    const isNotch = zr >= 0.9 && notchDb <= -18;
    const filter_kind = !bibo ? "unstable" : isNotch ? "notch" : pa < 35 ? "lowpass" : pa > 125 ? "highpass" : "bandpass";
    return {
      pole_r: pr,
      pole_angle_deg: payload?.pole_angle_deg ?? 55,
      zero_r: zr,
      zero_angle_deg: payload?.zero_angle_deg ?? 55,
      b_coeffs: b.map((v) => Number(v.toFixed(4))),
      a_coeffs: a.map((v) => Number(v.toFixed(4))),
      bibo_stable: bibo,
      filter_kind,
      peak_db: peakPt.db,
      notch_db: notchDb,
      peak_deg: peakPt.deg,
      summary: bibo ? `${filter_kind} biquad (|p|=${pr.toFixed(2)} < 1, peak ${peakPt.db.toFixed(1)} dB).` : `UNSTABLE pole outside unit circle (|p|=${pr.toFixed(2)} ≥ 1).`,
      impulse: [1, -a[1], -a[1] * -a[1] - a[2]],
      bode,
    };
  },
  evaluateSignalsFft2dOffline(payload?: { scene_id?: string; mask_mode?: string; cutoff_radius?: number }): import("../core/types").SignalsFft2dResult {
    const mode = payload?.mask_mode ?? "notch_stripes";
    const sceneId = payload?.scene_id ?? "rings_scanlines";
    const cutoff = payload?.cutoff_radius ?? 10;
    const effect = mode === "notch_stripes"
      ? "Removes vertical k_y stripe spikes while preserving spatial ring geometry."
      : mode === "lowpass"
        ? "Attenuates high-frequency spatial detail, softening edges and grain."
        : "Attenuates low-frequency DC illumination, leaving crisp edges and textures.";
    return {
      scene_id: sceneId,
      mask_mode: mode,
      cutoff_radius: cutoff,
      energy_retained_pct: mode === "lowpass" ? 84.5 : mode === "highpass" ? 15.5 : 96.2,
      snr_gain_db: mode === "notch_stripes" ? 14.8 : mode === "lowpass" ? 4.2 : 1.1,
      effect,
      note: `2D k-space ${mode} mask evaluated offline.`,
    };
  },
  checkSignalsQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getSignalsCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getControlCurriculum(): import("../core/types").ControlCurriculum {
    const emb = (embedded as Record<string, any>).control?.curriculum;
    if (emb) return emb as import("../core/types").ControlCurriculum;
    return {
      factory_id: "control",
      title: "Control Theory, Cybernetics & Robotics",
      subtitle: "",
      units: [],
      labs: [],
      pid_presets: [],
      locus_presets: [],
      kalman_presets: [],
      robotics_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateControlPidOffline(payload?: { mode?: "hover" | "pendulum"; kp?: number; ki?: number; kd?: number; setpoint?: number; disturbance?: number; anti_windup?: boolean }): import("../core/types").ControlPidResult {
    const mode = payload?.mode === "pendulum" ? "pendulum" : "hover";
    const kp = payload?.kp ?? 6.0;
    const ki = payload?.ki ?? 2.6;
    const kd = payload?.kd ?? 3.2;
    const setpoint = payload?.setpoint ?? 1.0;
    const antiWindup = payload?.anti_windup ?? true;
    const sim = simulatePidTrajectory({
      mode,
      kp,
      ki,
      kd,
      setpoint,
      antiWindup,
      disturbance: payload?.disturbance ?? 0,
    });
    const peakVal = sim.trace.reduce((m, p) => Math.max(m, Math.abs(p.y)), 0);
    return {
      mode,
      kp,
      ki,
      kd,
      setpoint,
      anti_windup: antiWindup,
      overshoot_pct: Number(sim.overshootPct.toFixed(1)),
      rise_time_s: null,
      settling_time_s: 3.5,
      steady_state_error: Number(sim.steadyStateError.toFixed(4)),
      is_stable: sim.isStable,
      peak_value: Number(peakVal.toFixed(3)),
      summary: sim.isStable
        ? `Offline PID (${mode}): overshoot ${sim.overshootPct.toFixed(1)}%, steady error ${sim.steadyStateError.toFixed(3)}.`
        : `Unstable ${mode} response — raise damping Kd or proportional stiffness Kp.`,
      trace: sim.trace.filter((_, i) => i % 2 === 0).map((p) => ({
        t: p.t,
        y: Number(p.y.toFixed(4)),
        u: Number(p.u.toFixed(3)),
        p_term: Number(p.pTerm.toFixed(3)),
        i_term: Number(p.iTerm.toFixed(3)),
        d_term: Number(p.dTerm.toFixed(3)),
      })),
    };
  },
  evaluateControlLocusOffline(payload?: { plant_id?: string; gain_k?: number; delay_s?: number }): import("../core/types").ControlLocusResult {
    const plantId = payload?.plant_id ?? "three_pole_breakaway";
    const gainK = payload?.gain_k ?? 10.0;
    const delayS = payload?.delay_s ?? 0.0;
    const roots = solvePolynomialRoots(getPlantClosedLoopCoeffs(plantId, gainK, delayS));
    const bibo = roots.every((r) => r.re < -1e-4) && delayS < 0.45;
    return {
      plant_id: plantId,
      gain_k: gainK,
      delay_s: delayS,
      bibo_stable: bibo,
      gain_margin_db: bibo ? 12.0 : -4.0,
      phase_margin_deg: bibo ? Math.max(12, 62 - delayS * 110) : -12,
      delay_margin_s: bibo ? 0.35 : 0,
      regime: bibo ? "well_damped" : "unstable_rhp",
      summary: bibo ? `LHP Stable (Gain K=${gainK.toFixed(1)}, delay ${delayS.toFixed(2)}s).` : `UNSTABLE closed-loop dynamics (RHP crossing or excess delay).`,
      open_poles: [0, -2, -4],
      open_zeros: plantId === "lead_compensator" ? [-2.5] : plantId === "non_minimum_phase" ? [2] : [],
      poles: roots.map((r) => ({ re: Number(r.re.toFixed(4)), im: Number(r.im.toFixed(4)) })),
    };
  },
  evaluateControlKalmanOffline(payload?: { q_noise?: number; r_noise?: number; gps_dropout?: boolean; steps?: number; seed?: number }): import("../core/types").ControlKalmanResult {
    const q = payload?.q_noise ?? 0.14;
    const r = payload?.r_noise ?? 1.4;
    const drop = Boolean(payload?.gps_dropout);
    const sim = runKalmanSimulation({ qNoise: q, rNoise: r, gpsDropout: drop, steps: payload?.steps ?? 40, seed: payload?.seed ?? 7 });
    const refBest = Math.min(sim.gpsRmse, sim.imuRmse);
    return {
      q_noise: q,
      r_noise: r,
      gps_dropout: drop,
      gps_rmse: Number(sim.gpsRmse.toFixed(3)),
      imu_rmse: Number(sim.imuRmse.toFixed(3)),
      kalman_rmse: Number(sim.kalmanRmse.toFixed(3)),
      improvement_pct: Number((((refBest - sim.kalmanRmse) / Math.max(1e-4, refBest)) * 100).toFixed(1)),
      final_gain: 0.45,
      max_sigma: Number(sim.maxSigma.toFixed(3)),
      summary: drop ? `GPS dropout tunnel: max 2σ widened to ±${(2 * sim.maxSigma).toFixed(2)}m.` : `Kalman RMSE ${sim.kalmanRmse.toFixed(3)}m beats raw sensors.`,
      series: sim.series.map((s) => ({ t: s.t, truth: Number(s.truth.toFixed(3)), gps: s.gps !== null ? Number(s.gps.toFixed(3)) : null, imu: Number(s.imu.toFixed(3)), est: Number(s.est.toFixed(3)), sigma: Number(s.sigma.toFixed(3)) })),
    };
  },
  evaluateControlRoboticsOffline(payload?: { target_x?: number; target_y?: number; l1?: number; l2?: number; elbow_up?: boolean; q_weight?: number; r_weight?: number }): import("../core/types").ControlRoboticsResult {
    const tx = payload?.target_x ?? 1.15;
    const ty = payload?.target_y ?? 0.85;
    const l1 = payload?.l1 ?? 1.0;
    const l2 = payload?.l2 ?? 0.85;
    const elbowUp = payload?.elbow_up ?? true;
    const qw = payload?.q_weight ?? 12.0;
    const rw = payload?.r_weight ?? 1.0;
    const pose = solveTwoLinkIK(tx, ty, l1, l2, elbowUp);
    const lqr = solveDoubleIntegratorLqr(qw, rw);
    return {
      target_x: tx,
      target_y: ty,
      reachable: pose.reachable,
      theta1_deg: Number(((pose.theta1Rad * 180) / Math.PI).toFixed(1)),
      theta2_deg: Number(((pose.theta2Rad * 180) / Math.PI).toFixed(1)),
      manipulability: Number(pose.manipulability.toFixed(3)),
      near_singularity: pose.nearSingularity,
      lqr_k: [Number(lqr.k1.toFixed(3)), Number(lqr.k2.toFixed(3))],
      damping_ratio: Number(lqr.dampingRatio.toFixed(3)),
      natural_freq: Number(lqr.naturalFreq.toFixed(3)),
      effort_score: Number(lqr.k1.toFixed(2)),
      summary: pose.nearSingularity ? `Near-singularity extension (μ=${pose.manipulability.toFixed(2)}).` : `Clean IK (μ=${pose.manipulability.toFixed(2)}); LQR ζ=${lqr.dampingRatio.toFixed(2)}.`,
    };
  },
  checkControlQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getControlCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getNetworksCurriculum(): import("../core/types").NetworksCurriculum {
    const emb = (embedded as Record<string, any>).networks?.curriculum;
    if (emb) return emb as import("../core/types").NetworksCurriculum;
    return {
      factory_id: "networks",
      title: "Network Science, Percolation & Synchronization",
      subtitle: "",
      units: [],
      labs: [],
      topology_presets: [],
      percolation_presets: [],
      kuramoto_presets: [],
      ising_pagerank_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateNetworksTopologyOffline(payload?: { model?: "watts_strogatz" | "barabasi_albert"; n_nodes?: number; rewire_p?: number; attack_mode?: string; remove_count?: number; seed?: number }): import("../core/types").NetworksTopologyResult {
    const model = payload?.model === "barabasi_albert" ? "barabasi_albert" : "watts_strogatz";
    const attackMode = payload?.attack_mode === "targeted" || payload?.attack_mode === "random" ? payload.attack_mode : "none";
    const g = buildTopologyGraph({
      model,
      nNodes: payload?.n_nodes ?? 28,
      rewireP: payload?.rewire_p ?? 0.12,
      attackMode,
      removeCount: payload?.remove_count ?? 0,
      seed: payload?.seed ?? 7,
    });
    return {
      model,
      n_nodes: payload?.n_nodes ?? 28,
      rewire_p: payload?.rewire_p ?? 0.12,
      attack_mode: attackMode,
      remove_count: payload?.remove_count ?? 0,
      avg_clustering: Number(g.avgClustering.toFixed(3)),
      avg_path_length: Number(g.avgPathLength.toFixed(3)),
      giant_component_pct: Number(g.giantComponentPct.toFixed(1)),
      max_degree: g.maxDegree,
      degree_hist: g.degreeHist,
      summary: `Offline topology: Giant ${g.giantComponentPct.toFixed(0)}%, C=${g.avgClustering.toFixed(2)}, L=${g.avgPathLength.toFixed(2)}.`,
      nodes: g.nodes.map((n) => ({
        id: n.id,
        x: Number(n.x.toFixed(3)),
        y: Number(n.y.toFixed(3)),
        degree: n.degree,
        removed: n.removed,
        in_giant: n.inGiant,
      })),
      edges: g.edges,
    };
  },
  evaluateNetworksPercolationOffline(payload?: { mode?: "percolation" | "epidemic"; p_open?: number; grid_size?: number; vaccination_mode?: string; vac_pct?: number; seed?: number }): import("../core/types").NetworksPercolationResult {
    const mode = payload?.mode === "epidemic" ? "epidemic" : "percolation";
    const vacMode = payload?.vaccination_mode ?? "none";
    const vacPct = payload?.vac_pct ?? 20;
    if (mode === "epidemic") {
      const attack = vacMode === "hub_targeted" ? Math.max(8, 35 - vacPct * 0.9) : vacMode === "random" ? Math.max(20, 68 - vacPct * 0.65) : 72;
      return {
        mode: "epidemic",
        p_open: payload?.p_open ?? 0.6,
        critical_pc: 0.5927,
        spanning_cluster: false,
        giant_fraction: 0,
        cluster_count: 0,
        phase: attack < 18 ? "herd_protected" : "epidemic_spread",
        vaccination_mode: vacMode,
        vac_pct: vacPct,
        r_eff: vacMode === "hub_targeted" ? 0.85 : 2.2,
        infected_peak_pct: Number((attack * 0.45).toFixed(1)),
        final_attack_pct: Number(attack.toFixed(1)),
        herd_blocked: attack < 18,
        summary: `Offline SIR (${vacMode} ${vacPct}%): attack ${attack.toFixed(1)}%.`,
        grid: [],
      };
    }
    const pOpen = payload?.p_open ?? 0.6;
    const res = runSitePercolation(pOpen, payload?.grid_size ?? 18, payload?.seed ?? 11);
    return {
      mode: "percolation",
      p_open: pOpen,
      critical_pc: 0.5927,
      spanning_cluster: res.spanningCluster,
      giant_fraction: Number(res.giantFraction.toFixed(3)),
      cluster_count: res.clusterCount,
      phase: res.spanningCluster ? "supercritical_spanning" : "subcritical_islands",
      vaccination_mode: vacMode,
      vac_pct: vacPct,
      r_eff: 0,
      infected_peak_pct: 0,
      final_attack_pct: 0,
      herd_blocked: false,
      summary: res.spanningCluster ? `Spanning cluster active at p=${pOpen.toFixed(2)}.` : `Subcritical patches (${res.clusterCount} clusters).`,
      grid: res.grid,
    };
  },
  evaluateNetworksKuramotoOffline(payload?: { coupling_k?: number; freq_spread?: number; n_osc?: number; steps?: number; seed?: number }): import("../core/types").NetworksKuramotoResult {
    const k = payload?.coupling_k ?? 3.2;
    const spread = payload?.freq_spread ?? 0.85;
    const sim = simulateKuramotoOrder(k, spread, payload?.n_osc ?? 32, payload?.steps ?? 120, payload?.seed ?? 5);
    return {
      coupling_k: k,
      freq_spread: spread,
      critical_kc: Number(sim.criticalKc.toFixed(3)),
      order_r: Number(sim.orderR.toFixed(3)),
      mean_psi: 0,
      is_synced: sim.isSynced,
      summary: sim.isSynced ? `Phase-locked sync (r=${sim.orderR.toFixed(2)}, Kc=${sim.criticalKc.toFixed(2)}).` : `Incoherent drift (r=${sim.orderR.toFixed(2)}).`,
      r_history: sim.rHistory,
      final_phases: [],
    };
  },
  evaluateNetworksIsingPageRankOffline(payload?: { mode?: "ising" | "pagerank"; temperature?: number; damping?: number; hub_boost?: boolean }): import("../core/types").NetworksIsingPageRankResult {
    const mode = payload?.mode === "pagerank" ? "pagerank" : "ising";
    if (mode === "pagerank") {
      const pr = computePageRankPower(payload?.damping ?? 0.85, Boolean(payload?.hub_boost));
      const ranks = pr.labels.map((label, id) => ({ id, label, score: Number(pr.scores[id].toFixed(4)) }));
      const top = ranks.reduce((a, b) => (b.score > a.score ? b : a), ranks[0]);
      return {
        mode: "pagerank",
        temperature: payload?.temperature ?? 2.27,
        critical_tc: 2.269,
        magnetization: 0,
        energy_per_spin: 0,
        phase: "spectral_stationary",
        damping: payload?.damping ?? 0.85,
        top_node: top.label,
        summary: `Top PageRank: ${top.label} (${(top.score * 100).toFixed(1)}%).`,
        ranks,
      };
    }
    const T = payload?.temperature ?? 2.27;
    const L = 16;
    const spins = new Int8Array(L * L).fill(T <= 2.4 ? 1 : 0);
    let seed = 9;
    const rng = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    if (T > 2.4) for (let i = 0; i < spins.length; i++) spins[i] = rng() < 0.5 ? 1 : -1;
    let mag = 0;
    for (let s = 0; s < 30; s++) mag = stepIsingLattice(spins, L, T, rng);
    return {
      mode: "ising",
      temperature: T,
      critical_tc: 2.269,
      magnetization: Number(mag.toFixed(3)),
      energy_per_spin: Number((-1.9 * mag).toFixed(2)),
      phase: T < 2.15 ? "ordered_ferromagnet" : T > 2.42 ? "disordered_paramagnet" : "critical_fractal",
      damping: payload?.damping ?? 0.85,
      top_node: "",
      summary: `Ising T=${T.toFixed(2)}: |M|=${mag.toFixed(2)}.`,
      ranks: [],
    };
  },
  checkNetworksQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getNetworksCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getBayesianCurriculum(): import("../core/types").BayesianCurriculum {
    const emb = (embedded as Record<string, any>).bayesian?.curriculum;
    if (emb) return emb as import("../core/types").BayesianCurriculum;
    return {
      factory_id: "bayesian",
      title: "Active Inference, Bayesian MCMC & Causal Discovery",
      subtitle: "",
      units: [],
      labs: [],
      mcmc_presets: [],
      causal_presets: [],
      activeinf_presets: [],
      bandit_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateBayesianMcmcOffline(payload?: { target?: "banana_ridge" | "bimodal_gauss" | "correlated_diag"; sampler?: "hmc" | "mh"; step_size?: number; leapfrog_steps?: number; n_samples?: number; seed?: number }): import("../core/types").BayesianMcmcResult {
    const target = payload?.target ?? "banana_ridge";
    const sampler = payload?.sampler === "mh" ? "mh" : "hmc";
    const stepSize = payload?.step_size ?? 0.14;
    const leapfrog = payload?.leapfrog_steps ?? 12;
    const res = runMcmcSampler({
      target,
      sampler,
      stepSize,
      leapfrogSteps: leapfrog,
      nSamples: payload?.n_samples ?? 160,
      seed: payload?.seed ?? 7,
    });
    const xs = res.samples.map((p) => p.x);
    const meanX = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
    const stdX = Math.sqrt(xs.reduce((a, x) => a + (x - meanX) ** 2, 0) / Math.max(1, xs.length));
    return {
      target,
      sampler,
      step_size: stepSize,
      leapfrog_steps: leapfrog,
      acceptance_pct: Number(res.acceptancePct.toFixed(1)),
      ess_est: Number(res.essEst.toFixed(1)),
      lag1_autocorr: Number(res.lag1Autocorr.toFixed(3)),
      x_mean: Number(meanX.toFixed(3)),
      x_std: Number(stdX.toFixed(3)),
      ridge_coverage_pct: Number(res.ridgeCoveragePct.toFixed(1)),
      summary: `${sampler.toUpperCase()} on ${target}: ESS ≈ ${res.essEst.toFixed(1)}, accept ${res.acceptancePct.toFixed(1)}%.`,
      samples: res.samples.map((p) => ({ x: Number(p.x.toFixed(3)), y: Number(p.y.toFixed(3)) })),
    };
  },
  evaluateBayesianCausalOffline(payload?: { scenario?: "confounder_simpson" | "collider_berkson_trap" | "mediator_indirect"; apply_do?: boolean; condition_z?: boolean }): import("../core/types").BayesianCausalResult {
    const scenario = payload?.scenario ?? "confounder_simpson";
    const applyDo = Boolean(payload?.apply_do);
    const conditionZ = Boolean(payload?.condition_z);
    const res = solveCausalDag(scenario, applyDo, conditionZ);
    const nodes = scenario === "confounder_simpson"
      ? [
          { id: "Z", label: "Z Confounder", x: 160, y: 36 },
          { id: "X", label: "X Treatment", x: 70, y: 150 },
          { id: "Y", label: "Y Outcome", x: 250, y: 150 },
        ]
      : scenario === "collider_berkson_trap"
        ? [
            { id: "X", label: "X Talent", x: 70, y: 50 },
            { id: "Y", label: "Y Rigor", x: 250, y: 50 },
            { id: "Z", label: "Z Collider", x: 160, y: 155 },
          ]
        : [
            { id: "X", label: "X Policy", x: 60, y: 100 },
            { id: "M", label: "M Mediator", x: 160, y: 100 },
            { id: "Y", label: "Y Outcome", x: 260, y: 100 },
          ];
    const edges = scenario === "confounder_simpson"
      ? [
          { src: "Z", dst: "X", severed: applyDo },
          { src: "Z", dst: "Y", severed: false },
          { src: "X", dst: "Y", severed: false },
        ]
      : scenario === "collider_berkson_trap"
        ? [
            { src: "X", dst: "Z", severed: false },
            { src: "Y", dst: "Z", severed: false },
          ]
        : [
            { src: "X", dst: "M", severed: false },
            { src: "M", dst: "Y", severed: applyDo },
            { src: "X", dst: "Y", severed: false },
          ];
    return {
      scenario,
      apply_do: applyDo,
      condition_z: conditionZ,
      observational_diff: Number(res.observationalDiff.toFixed(3)),
      true_ate: Number(res.trueAte.toFixed(3)),
      estimated_effect: Number(res.estimatedEffect.toFixed(3)),
      bias_error: Number(res.biasError.toFixed(3)),
      backdoor_open: res.backdoorOpen,
      collider_bias_triggered: res.colliderBiasTriggered,
      verdict: res.biasError < 0.05
        ? `Unbiased causal estimate (${res.estimatedEffect.toFixed(2)} vs ATE ${res.trueAte.toFixed(2)}).`
        : `Spurious bias (${res.estimatedEffect.toFixed(2)} vs ATE ${res.trueAte.toFixed(2)}).`,
      nodes,
      edges,
    };
  },
  evaluateBayesianActiveInfOffline(payload?: { policy_mode?: "active_inference" | "greedy_pragmatic" | "pure_epistemic"; epistemic_weight?: number; pragmatic_weight?: number; cue_reliability?: number; trials?: number; seed?: number }): import("../core/types").BayesianActiveInfResult {
    const mode = payload?.policy_mode ?? "active_inference";
    const ew = payload?.epistemic_weight ?? 1.0;
    const pw = payload?.pragmatic_weight ?? 1.0;
    const rel = payload?.cue_reliability ?? 0.92;
    const res = simulateActiveInfMaze({
      policyMode: mode,
      epistemicWeight: ew,
      pragmaticWeight: pw,
      cueReliability: rel,
      trials: payload?.trials ?? 40,
      seed: payload?.seed ?? 11,
    });
    return {
      policy_mode: mode,
      epistemic_weight: ew,
      pragmatic_weight: pw,
      cue_reliability: rel,
      efe_cue_policy: Number(res.efeCuePolicy.toFixed(3)),
      efe_gamble_policy: Number(res.efeGamblePolicy.toFixed(3)),
      epistemic_value: Number(res.epistemicValue.toFixed(3)),
      pragmatic_value: Number(res.pragmaticValue.toFixed(3)),
      cue_checked_pct: Number(res.cueCheckedPct.toFixed(1)),
      success_rate_pct: Number(res.successRatePct.toFixed(1)),
      avg_surprise_nats: Number((res.successRatePct > 70 ? 0.38 : 1.15).toFixed(3)),
      belief_after_cue: Number(rel.toFixed(3)),
      summary: `${mode}: cue checked ${res.cueCheckedPct.toFixed(0)}%, harvest ${res.successRatePct.toFixed(0)}%.`,
    };
  },
  evaluateBayesianBanditsOffline(payload?: { policy?: "thompson" | "ucb1" | "epsilon_greedy"; epsilon?: number; drift_enabled?: boolean; horizon?: number; seed?: number }): import("../core/types").BayesianBanditResult {
    const policy = payload?.policy ?? "thompson";
    const epsilon = payload?.epsilon ?? 0.0;
    const driftEnabled = Boolean(payload?.drift_enabled);
    const res = simulateBanditArena({
      policy,
      epsilon,
      driftEnabled,
      horizon: payload?.horizon ?? 120,
      seed: payload?.seed ?? 13,
    });
    return {
      policy,
      epsilon,
      drift_enabled: driftEnabled,
      total_reward: res.totalReward,
      cumulative_regret: Number(res.cumulativeRegret.toFixed(2)),
      optimal_pick_pct: Number(res.optimalPickPct.toFixed(1)),
      arm_posteriors: res.posteriors.map((a) => ({
        arm: a.arm,
        alpha: Number(a.alpha.toFixed(2)),
        beta: Number(a.beta.toFixed(2)),
        mean: Number(a.mean.toFixed(3)),
        picks: a.picks,
      })),
      regret_curve: res.regretCurve.map((pt) => ({ t: pt.t, regret: Number(pt.regret.toFixed(2)) })),
      summary: `${policy}: reward ${res.totalReward}, regret ${res.cumulativeRegret.toFixed(1)}, optimal ${res.optimalPickPct.toFixed(1)}%.`,
    };
  },
  checkBayesianQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getBayesianCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getTopologyCurriculum(): import("../core/types").TopologyCurriculum {
    const emb = (embedded as Record<string, any>).topology?.curriculum;
    if (emb) return emb as import("../core/types").TopologyCurriculum;
    return {
      factory_id: "topology",
      title: "Topology, Differential Geometry & Knot Theory",
      subtitle: "",
      units: [],
      labs: [],
      euler_presets: [],
      holonomy_presets: [],
      knot_presets: [],
      tda_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateTopologyEulerOffline(payload?: { surface?: "sphere" | "torus" | "double_torus" | "mobius_strip" | "klein_bottle"; subdivisions?: number; bump_amp?: number }): import("../core/types").TopologyEulerResult {
    const res = evaluateEulerSurface({
      surface: payload?.surface,
      subdivisions: payload?.subdivisions,
      bumpAmp: payload?.bump_amp,
    });
    return {
      surface: res.surface,
      label: res.label,
      subdivisions: res.subdivisions,
      bump_amp: Number(res.bumpAmp.toFixed(2)),
      genus: res.genus,
      orientable: res.orientable,
      boundary_components: res.boundaryComponents,
      vertices: res.vertices,
      edges: res.edges,
      faces: res.faces,
      euler_chi: res.eulerChi,
      gauss_bonnet_integral: Number(res.gaussBonnetIntegral.toFixed(4)),
      gauss_bonnet_expected: Number(res.gaussBonnetExpected.toFixed(4)),
      invariance_residual: Number(res.invarianceResidual.toFixed(6)),
      k_max: Number(res.kMax.toFixed(3)),
      k_min: Number(res.kMin.toFixed(3)),
      summary: `${res.label}: V−E+F = ${res.eulerChi}; ∬ K dA = ${res.gaussBonnetIntegral.toFixed(3)} conserved.`,
    };
  },
  evaluateTopologyHolonomyOffline(payload?: { geometry?: "spherical" | "euclidean" | "hyperbolic"; loop_scale?: number }): import("../core/types").TopologyHolonomyResult {
    const res = evaluateHolonomyTransport({
      geometry: payload?.geometry,
      loopScale: payload?.loop_scale,
    });
    return {
      geometry: res.geometry,
      loop_scale: Number(res.loopScale.toFixed(2)),
      curvature_k: res.curvatureK,
      angle_sum_deg: Number(res.angleSumDeg.toFixed(2)),
      angular_excess_deg: Number(res.angularExcessDeg.toFixed(2)),
      holonomy_deg: Number(res.holonomyDeg.toFixed(2)),
      enclosed_area: Number(res.enclosedArea.toFixed(3)),
      summary: `${res.geometry}: angle sum ${res.angleSumDeg.toFixed(1)}°, holonomy ${res.holonomyDeg.toFixed(1)}°.`,
    };
  },
  evaluateTopologyKnotsOffline(payload?: { knot_id?: "unknot" | "trefoil_right" | "trefoil_left" | "figure_eight" | "cinquefoil" | "hopf_link"; r1_twists?: number; mirrored?: boolean }): import("../core/types").TopologyKnotResult {
    const res = evaluateKnotInvariants({
      knotId: payload?.knot_id,
      r1Twists: payload?.r1_twists,
      mirrored: payload?.mirrored,
    });
    return {
      knot_id: res.knotId,
      name: res.name,
      r1_twists: res.r1Twists,
      mirrored: res.mirrored,
      components: res.components,
      minimal_crossings: res.minimalCrossings,
      diagram_crossings: res.diagramCrossings,
      diagram_writhe: res.diagramWrithe,
      jones_polynomial: res.jonesPolynomial,
      jones_mirror_reference: res.jonesMirrorReference,
      is_chiral: res.isChiral,
      is_tricolorable: res.isTricolorable,
      is_unknot: res.isUnknot,
      summary: `${res.name}: V(t) = ${res.jonesPolynomial} invariant across ${res.r1Twists} R1 twists.`,
    };
  },
  evaluateTopologyTdaOffline(payload?: { dataset?: "noisy_circle" | "two_clusters" | "figure_eight_loops" | "concentric_rings"; epsilon?: number; noise?: number; seed?: number }): import("../core/types").TopologyTdaResult {
    const res = evaluatePersistentHomology({
      dataset: payload?.dataset,
      epsilon: payload?.epsilon,
      noise: payload?.noise,
      seed: payload?.seed,
    });
    return {
      dataset: res.dataset,
      epsilon: Number(res.epsilon.toFixed(2)),
      noise: Number(res.noise.toFixed(2)),
      points: res.points,
      edges: res.edges,
      triangles: res.triangles,
      edge_count: res.edges.length,
      triangle_count: res.triangles.length,
      beta0: res.beta0,
      beta1: res.beta1,
      max_h1_persistence: Number(res.maxH1Persistence.toFixed(2)),
      h0_bars: res.h0Bars,
      h1_bars: res.h1Bars,
      summary: `${res.dataset} at ε=${res.epsilon.toFixed(2)}: β₀=${res.beta0}, β₁=${res.beta1}.`,
    };
  },
  checkTopologyQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getTopologyCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getQcompCurriculum(): import("../core/types").QcompCurriculum {
    const emb = (embedded as Record<string, any>).qcomp?.curriculum;
    if (emb) return emb as import("../core/types").QcompCurriculum;
    return {
      factory_id: "qcomp",
      title: "Quantum Computing, Circuits & Error Correction",
      subtitle: "",
      units: [],
      labs: [],
      circuit_presets: [],
      grover_presets: [],
      qec_presets: [],
      bb84_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateQcompCircuitOffline(payload?: { mode?: "bell_phi_plus" | "bell_psi_minus" | "product_separable" | "ghz_3qubit"; ry_theta_deg?: number; apply_cnot?: boolean; apply_z_flip?: boolean; apply_h2?: boolean }): import("../core/types").QcompCircuitResult {
    const res = evaluateCircuitEntanglement({
      mode: payload?.mode,
      ryThetaDeg: payload?.ry_theta_deg,
      applyCnot: payload?.apply_cnot,
      applyZFlip: payload?.apply_z_flip,
      applyH2: payload?.apply_h2,
    });
    return {
      mode: res.mode,
      n_qubits: res.nQubits,
      ry_theta_deg: Number(res.ryThetaDeg.toFixed(1)),
      apply_cnot: res.applyCnot,
      apply_z_flip: res.applyZFlip,
      apply_h2: res.applyH2,
      entanglement_ebits: Number(res.entanglementEbits.toFixed(4)),
      concurrence: Number(res.concurrence.toFixed(4)),
      chsh_score: Number(res.chshScore.toFixed(4)),
      violates_bell: res.violatesBell,
      basis_states: res.basisStates,
      summary: `${res.mode}: S(ρ_A) = ${res.entanglementEbits.toFixed(3)} ebits, CHSH = ${res.chshScore.toFixed(3)}.`,
    };
  },
  evaluateQcompGroverOffline(payload?: { target_index?: number; iterations?: number; n_qubits?: number }): import("../core/types").QcompGroverResult {
    const res = evaluateGroverSearch({
      targetIndex: payload?.target_index,
      iterations: payload?.iterations,
      nQubits: payload?.n_qubits,
    });
    return {
      n_qubits: res.nQubits,
      n_states: res.nStates,
      target_index: res.targetIndex,
      iterations: res.iterations,
      optimal_k: res.optimalK,
      target_prob_pct: Number(res.targetProbPct.toFixed(2)),
      rotation_deg: Number(res.rotationDeg.toFixed(1)),
      is_overrotated: res.isOverrotated,
      classical_avg_queries: res.classicalAvgQueries,
      amplitudes: res.amplitudes,
      prob_curve: res.probCurve,
      summary: `N=${res.nStates}, k=${res.iterations}: target ${res.targetProbPct.toFixed(1)}%.`,
    };
  },
  evaluateQcompQecOffline(payload?: { code_type?: "bit_flip_3" | "phase_flip_3" | "shor_9"; error_qubit?: number; error_type?: "none" | "X" | "Z" | "Y"; physical_p?: number }): import("../core/types").QcompQecResult {
    const res = evaluateQecSyndrome({
      codeType: payload?.code_type,
      errorQubit: payload?.error_qubit,
      errorType: payload?.error_type,
      physicalP: payload?.physical_p,
    });
    return {
      code_type: res.codeType,
      error_qubit: res.errorQubit,
      error_type: res.errorType,
      physical_p: Number(res.physicalP.toFixed(4)),
      logical_p: Number(res.logicalP.toFixed(5)),
      below_threshold: res.belowThreshold,
      s0: res.s0,
      s1: res.s1,
      syndrome_label: res.syndromeLabel,
      detected: res.detected,
      recovered: res.recovered,
      logical_corrupted: res.logicalCorrupted,
      threshold_curve: res.thresholdCurve,
      summary: `${res.codeType}: ${res.syndromeLabel}.`,
    };
  },
  evaluateQcompBb84Offline(payload?: { eve_rate?: number; channel_noise?: number; n_photons?: number; seed?: number }): import("../core/types").QcompBb84Result {
    const res = evaluateBb84Qkd({
      eveRate: payload?.eve_rate,
      channelNoise: payload?.channel_noise,
      nPhotons: payload?.n_photons,
      seed: payload?.seed,
    });
    return {
      n_photons: res.nPhotons,
      eve_rate: Number(res.eveRate.toFixed(2)),
      channel_noise: Number(res.channelNoise.toFixed(2)),
      sifted_bits: res.siftedBits,
      error_bits: res.errorBits,
      qber_pct: Number(res.qberPct.toFixed(2)),
      shor_preskill_bound_pct: 11.0,
      eve_detected: res.eveDetected,
      key_secure: res.keySecure,
      sample_photons: res.samplePhotons,
      summary: `BB84 (${res.siftedBits}/${res.nPhotons}): QBER ${res.qberPct.toFixed(1)}%.`,
    };
  },
  checkQcompQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getQcompCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getRlworldCurriculum(): import("../core/types").RlworldCurriculum {
    const emb = (embedded as Record<string, any>).rlworld?.curriculum;
    if (emb) return emb as import("../core/types").RlworldCurriculum;
    return {
      factory_id: "rlworld",
      title: "Reinforcement Learning, Control Games & World Models",
      subtitle: "",
      units: [],
      labs: [],
      mdp_presets: [],
      cliff_presets: [],
      mcts_presets: [],
      align_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateRlworldMdpOffline(payload?: { gamma?: number; slip_prob?: number; living_cost?: number }): import("../core/types").RlworldMdpResult {
    const res = evaluateBellmanMdp({
      gamma: payload?.gamma,
      slipProb: payload?.slip_prob,
      livingCost: payload?.living_cost,
    });
    return {
      gamma: res.gamma,
      slip_prob: res.slipProb,
      living_cost: res.livingCost,
      start_value: res.startValue,
      policy_regime: res.policyRegime,
      path_steps: res.pathSteps,
      path: res.path,
      cells: res.cells,
      summary: `γ=${res.gamma.toFixed(2)}, slip=${res.slipProb.toFixed(2)}: ${res.policyRegime} (${res.pathSteps} steps, V(start)=${res.startValue.toFixed(2)}).`,
    };
  },
  evaluateRlworldCliffOffline(payload?: { algorithm?: "sarsa" | "q_learning"; epsilon?: number; alpha?: number; episodes?: number; seed?: number }): import("../core/types").RlworldCliffResult {
    const res = evaluateCliffTd({
      algorithm: payload?.algorithm,
      epsilon: payload?.epsilon,
      alpha: payload?.alpha,
      episodes: payload?.episodes,
      seed: payload?.seed,
    });
    return {
      algorithm: res.algorithm,
      epsilon: res.epsilon,
      alpha: res.alpha,
      episodes: res.episodes,
      avg_return_last50: res.avgReturnLast50,
      cliff_falls: res.cliffFalls,
      safe_rim_used: res.safeRimUsed,
      learned_path: res.learnedPath,
      return_curve: res.returnCurve,
      summary: `${res.algorithm} (ε=${res.epsilon.toFixed(2)}): ${res.cliffFalls} cliff falls, last-50 return ${res.avgReturnLast50.toFixed(1)}.`,
    };
  },
  evaluateRlworldMctsOffline(payload?: { c_puct?: number; simulations?: number; prior_bias_trap?: boolean; seed?: number }): import("../core/types").RlworldMctsResult {
    const res = evaluateMctsPuct({
      cPuct: payload?.c_puct,
      simulations: payload?.simulations,
      priorBiasTrap: payload?.prior_bias_trap,
      seed: payload?.seed,
    });
    return {
      c_puct: res.cPuct,
      simulations: res.simulations,
      prior_bias_trap: res.priorBiasTrap,
      chosen_move: res.chosenMove,
      escaped_trap: res.escapedTrap,
      arms: res.arms,
      summary: `PUCT (c=${res.cPuct.toFixed(2)}, ${res.simulations} sims): chose Move ${res.chosenMove} (${res.escapedTrap ? "escaped Trap A" : "caught in Trap A"}).`,
    };
  },
  evaluateRlworldAlignOffline(payload?: { opt_pressure?: number; kl_beta?: number; proxy_gap?: number }): import("../core/types").RlworldAlignResult {
    const res = evaluateRewardHacking({
      optPressure: payload?.opt_pressure,
      klBeta: payload?.kl_beta,
      proxyGap: payload?.proxy_gap,
    });
    return {
      opt_pressure: res.optPressure,
      kl_beta: res.klBeta,
      proxy_gap: res.proxyGap,
      effective_kl: res.effectiveKl,
      proxy_score: res.proxyScore,
      true_score: res.trueScore,
      goodhart_gap: res.goodhartGap,
      hacking_triggered: res.hackingTriggered,
      curve: res.curve,
      summary: `KL β=${res.klBeta.toFixed(2)}: proxy ${res.proxyScore.toFixed(1)} vs true ${res.trueScore.toFixed(1)} (gap ${res.goodhartGap.toFixed(1)}).`,
    };
  },
  checkRlworldQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getRlworldCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getZkcryptoCurriculum(): import("../core/types").ZkcryptoCurriculum {
    const emb = (embedded as Record<string, any>).zkcrypto?.curriculum;
    if (emb) return emb as import("../core/types").ZkcryptoCurriculum;
    return {
      factory_id: "zkcrypto",
      title: "Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices",
      subtitle: "",
      units: [],
      labs: [],
      ecc_presets: [],
      shamir_presets: [],
      zkp_presets: [],
      lwe_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateZkcryptoEccOffline(payload?: { alice_secret?: number; bob_secret?: number; eve_guess?: number }): import("../core/types").ZkcryptoEccResult {
    const res = evaluateEccEcdh({
      aliceSecret: payload?.alice_secret,
      bobSecret: payload?.bob_secret,
      eveGuess: payload?.eve_guess,
    });
    return {
      prime_p: res.primeP,
      curve_order: res.curveOrder,
      generator: res.generator,
      alice_secret: res.aliceSecret,
      bob_secret: res.bobSecret,
      eve_guess: res.eveGuess,
      alice_pub: res.alicePub,
      bob_pub: res.bobPub,
      eve_pub: res.evePub,
      shared_secret: res.sharedSecret,
      shared_match: res.sharedMatch,
      eve_cracked: res.eveCracked,
      hop_trace: res.hopTrace,
      curve_points: res.curvePoints,
      summary: `ECDH mod ${res.primeP}: shared S=(${res.sharedSecret.x},${res.sharedSecret.y})${res.eveCracked ? " · EVE CRACKED!" : " · Eve blocked."}`,
    };
  },
  evaluateZkcryptoShamirOffline(payload?: { secret?: number; threshold?: number; total_shares?: number; active_indices?: number[]; seed?: number }): import("../core/types").ZkcryptoShamirResult {
    const res = evaluateShamirSharing({
      secret: payload?.secret,
      threshold: payload?.threshold,
      totalShares: payload?.total_shares,
      activeIndices: payload?.active_indices,
      seed: payload?.seed,
    });
    return {
      prime_p: res.primeP,
      secret: res.secret,
      threshold: res.threshold,
      total_shares: res.totalShares,
      active_indices: res.activeIndices,
      recovered_secret: res.recoveredSecret,
      is_exact_recovery: res.isExactRecovery,
      missing_shares: res.missingShares,
      entropy_remaining_bits: res.entropyRemainingBits,
      shares: res.shares,
      true_curve: res.trueCurve,
      rival_curves: res.rivalCurves,
      summary: res.isExactRecovery
        ? `Shamir exact recovery f(0)=${res.recoveredSecret}.`
        : `Shamir locked (${res.missingShares} more needed; 0 bits leaked).`,
    };
  },
  evaluateZkcryptoZkpOffline(payload?: { honest_prover?: boolean; rounds?: number; seed?: number }): import("../core/types").ZkcryptoZkpResult {
    const res = evaluateZkpProtocol({
      honestProver: payload?.honest_prover,
      rounds: payload?.rounds,
      seed: payload?.seed,
    });
    return {
      honest_prover: res.honestProver,
      rounds: res.rounds,
      accepted: res.accepted,
      caught_round: res.caughtRound,
      escape_prob_pct: res.escapeProbPct,
      catch_prob_pct: res.catchProbPct,
      leakage_bits: res.leakageBits,
      node_colors: res.nodeColors,
      challenge_edge: res.challengeEdge,
      round_log: res.roundLog,
      soundness_curve: res.soundnessCurve,
      summary: res.accepted
        ? `ZKP ACCEPTED (${res.rounds} rounds, escape=${res.escapeProbPct}%, 0 bits leaked).`
        : `CHEATER CAUGHT at Round ${res.caughtRound}.`,
    };
  },
  evaluateZkcryptoLweOffline(payload?: { basis_mode?: "good" | "bad"; noise_sigma?: number; seed?: number }): import("../core/types").ZkcryptoLweResult {
    const res = evaluateLweLattice({
      basisMode: payload?.basis_mode,
      noiseSigma: payload?.noise_sigma,
      seed: payload?.seed,
    });
    return {
      basis_mode: res.basisMode,
      noise_sigma: res.noiseSigma,
      basis_vectors: res.basisVectors,
      hadamard_ratio: res.hadamardRatio,
      true_point: res.truePoint,
      target_point: res.targetPoint,
      babai_point: res.babaiPoint,
      babai_recovered: res.babaiRecovered,
      decryption_error_pct: res.decryptionErrorPct,
      regime: res.regime,
      lattice_points: res.latticePoints,
      noise_curve: res.noiseCurve,
      summary: `LWE (${res.basisMode}, H=${res.hadamardRatio}): Babai (${res.babaiPoint.x},${res.babaiPoint.y}).`,
    };
  },
  checkZkcryptoQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getZkcryptoCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getArchitectureCurriculum(): import("../core/types").ArchitectureCurriculum {
    const emb = (embedded as Record<string, any>).architecture?.curriculum;
    if (emb) return emb as import("../core/types").ArchitectureCurriculum;
    return {
      factory_id: "architecture",
      title: "Architecture, Structures & Urban Systems",
      subtitle: "",
      units: [],
      labs: [],
      truss_presets: [],
      braess_presets: [],
      solar_presets: [],
      seismic_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateArchitectureTrussOffline(payload?: { load_kn?: number; truss_height_m?: number; load_pos?: "left" | "center" | "right"; capacity_kn?: number }): import("../core/types").ArchitectureTrussResult {
    const res = evaluateWarrenTruss({
      loadKn: payload?.load_kn,
      trussHeightM: payload?.truss_height_m,
      loadPos: payload?.load_pos,
      capacityKn: payload?.capacity_kn,
    });
    return {
      load_kn: res.loadKn,
      truss_height_m: res.trussHeightM,
      load_pos: res.loadPos,
      capacity_kn: res.capacityKn,
      reaction_left_kn: res.reactionLeftKn,
      reaction_right_kn: res.reactionRightKn,
      max_abs_force_kn: res.maxAbsForceKn,
      factor_of_safety: res.factorOfSafety,
      overloaded_count: res.overloadedCount,
      nodes: res.nodes,
      members: res.members,
      summary: `Warren Truss (H=${res.trussHeightM.toFixed(1)} m): max |F|=${res.maxAbsForceKn} kN (FoS=${res.factorOfSafety}).`,
    };
  },
  evaluateArchitectureBraessOffline(payload?: { shortcut_open?: boolean; shortcut_delay?: number; demand_scale?: number }): import("../core/types").ArchitectureBraessResult {
    const res = evaluateBraessTraffic({
      shortcutOpen: payload?.shortcut_open,
      shortcutDelay: payload?.shortcut_delay,
      demandScale: payload?.demand_scale,
    });
    return {
      shortcut_open: res.shortcutOpen,
      shortcut_delay: res.shortcutDelay,
      demand_scale: res.demandScale,
      closed_commute_min: res.closedCommuteMin,
      eq_commute_min: res.eqCommuteMin,
      delta_min: res.deltaMin,
      paradox_active: res.paradoxActive,
      price_of_anarchy: res.priceOfAnarchy,
      shortcut_share: res.shortcutShare,
      top_share: res.topShare,
      bottom_share: res.bottomShare,
      edge_flows: res.edgeFlows,
      toll_curve: res.tollCurve,
      summary: `Braess (${res.shortcutOpen ? "OPEN" : "CLOSED"}): ${res.eqCommuteMin} min.`,
    };
  },
  evaluateArchitectureSolarOffline(payload?: { season?: "winter" | "summer"; overhang_m?: number; thermal_mass?: number; r_value?: number }): import("../core/types").ArchitectureSolarResult {
    const res = evaluatePassiveSolar({
      season: payload?.season,
      overhangM: payload?.overhang_m,
      thermalMass: payload?.thermal_mass,
      rValue: payload?.r_value,
    });
    return {
      season: res.season,
      overhang_m: res.overhangM,
      thermal_mass: res.thermalMass,
      r_value: res.rValue,
      solar_alt_deg: res.solarAltDeg,
      sunlit_pct: res.sunlitPct,
      comfort_hours: res.comfortHours,
      min_indoor_c: res.minIndoorC,
      max_indoor_c: res.maxIndoorC,
      daily_swing_c: res.dailySwingC,
      hourly: res.hourly,
      summary: `Passive Solar (${res.season}): ${res.minIndoorC}–${res.maxIndoorC}°C (${res.comfortHours}/24h comfort).`,
    };
  },
  evaluateArchitectureSeismicOffline(payload?: { tmd_mass_ratio?: number; tmd_tuning?: number; tmd_damping?: number; quake_freq_hz?: number; base_isolated?: boolean }): import("../core/types").ArchitectureSeismicResult {
    const res = evaluateSeismicDamper({
      tmdMassRatio: payload?.tmd_mass_ratio,
      tmdTuning: payload?.tmd_tuning,
      tmdDamping: payload?.tmd_damping,
      quakeFreqHz: payload?.quake_freq_hz,
      baseIsolated: payload?.base_isolated,
    });
    return {
      tmd_mass_ratio: res.tmdMassRatio,
      tmd_tuning: res.tmdTuning,
      tmd_damping: res.tmdDamping,
      quake_freq_hz: res.quakeFreqHz,
      base_isolated: res.baseIsolated,
      quake_amp: res.quakeAmp,
      bare_quake_amp: res.bareQuakeAmp,
      sway_reduction_pct: res.swayReductionPct,
      peak_amp: res.peakAmp,
      collapse_risk: res.collapseRisk,
      spectrum: res.spectrum,
      summary: `Seismic response: ${res.quakeAmp}x (−${res.swayReductionPct}%).`,
    };
  },
  checkArchitectureQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getArchitectureCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getPharmaCurriculum(): import("../core/types").PharmaCurriculum {
    const emb = (embedded as Record<string, any>).pharma?.curriculum;
    if (emb) return emb as import("../core/types").PharmaCurriculum;
    return {
      factory_id: "pharma",
      title: "Pharmacology, Dosing & Immunology",
      subtitle: "",
      units: [],
      labs: [],
      pk_presets: [],
      receptor_presets: [],
      immunity_presets: [],
      resistance_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluatePharmaPkOffline(payload?: { dose_mg?: number; interval_h?: number; half_life_h?: number; loading_mult?: number; clearance_scale?: number }): import("../core/types").PharmaPkResult {
    return evaluatePkDosing({
      doseMg: payload?.dose_mg,
      intervalH: payload?.interval_h,
      halfLifeH: payload?.half_life_h,
      loadingMult: payload?.loading_mult,
      clearanceScale: payload?.clearance_scale,
    });
  },
  evaluatePharmaReceptorOffline(payload?: { mode?: "full_agonist" | "competitive" | "noncompetitive" | "partial_agonist"; inhibitor_conc?: number; hill_n?: number }): import("../core/types").PharmaReceptorResult {
    return evaluateReceptorPd({
      mode: payload?.mode,
      inhibitorConc: payload?.inhibitor_conc,
      hillN: payload?.hill_n,
    });
  },
  evaluatePharmaImmunityOffline(payload?: { memory_primed?: boolean; immune_strength?: number; virulence_rate?: number }): import("../core/types").PharmaImmunityResult {
    return evaluateAdaptiveImmunity({
      memoryPrimed: payload?.memory_primed,
      immuneStrength: payload?.immune_strength,
      virulenceRate: payload?.virulence_rate,
    });
  },
  evaluatePharmaResistanceOffline(payload?: { antibiotic_conc?: number; stop_day?: number; combo_therapy?: boolean }): import("../core/types").PharmaResistanceResult {
    return evaluateResistanceEvolution({
      antibioticConc: payload?.antibiotic_conc,
      stopDay: payload?.stop_day,
      comboTherapy: payload?.combo_therapy,
    });
  },
  checkPharmaQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getPharmaCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getDesignCurriculum(): import("../core/types").DesignCurriculum {
    const emb = (embedded as Record<string, any>).design?.curriculum;
    if (emb) return emb as import("../core/types").DesignCurriculum;
    return {
      factory_id: "design",
      title: "Visual Design, Typography & Color Science",
      subtitle: "",
      units: [],
      labs: [],
      color_presets: [],
      type_presets: [],
      gestalt_presets: [],
      optics_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateDesignColorOffline(payload?: { hue_deg?: number; lightness?: number; chroma?: number; bg_hex_mode?: "dark" | "light" }): import("../core/types").DesignColorResult {
    return evaluateColorContrast({
      hueDeg: payload?.hue_deg,
      lightness: payload?.lightness,
      chroma: payload?.chroma,
      bgHexMode: payload?.bg_hex_mode,
    });
  },
  evaluateDesignTypographyOffline(payload?: { base_px?: number; scale_ratio?: number; line_height?: number; measure_ch?: number; grid_unit_px?: number }): import("../core/types").DesignTypographyResult {
    return evaluateTypographyGrid({
      basePx: payload?.base_px,
      scaleRatio: payload?.scale_ratio,
      lineHeight: payload?.line_height,
      measureCh: payload?.measure_ch,
      gridUnitPx: payload?.grid_unit_px,
    });
  },
  evaluateDesignGestaltOffline(payload?: { inner_gap_px?: number; outer_gap_px?: number; color_contrast?: number; common_region?: boolean; accent_ratio?: number }): import("../core/types").DesignGestaltResult {
    return evaluateGestaltHierarchy({
      innerGapPx: payload?.inner_gap_px,
      outerGapPx: payload?.outer_gap_px,
      colorContrast: payload?.color_contrast,
      commonRegion: payload?.common_region,
      accentRatio: payload?.accent_ratio,
    });
  },
  evaluateDesignOpticsOffline(payload?: { focal_length_mm?: number; aperture_f?: number; subject_dist_m?: number; sensor_crop?: number }): import("../core/types").DesignOpticsResult {
    return evaluateCameraOptics({
      focalLengthMm: payload?.focal_length_mm,
      apertureF: payload?.aperture_f,
      subjectDistM: payload?.subject_dist_m,
      sensorCrop: payload?.sensor_crop,
    });
  },
  checkDesignQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getDesignCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getGeometryCurriculum(): import("../core/types").GeometryCurriculum {
    const emb = (embedded as Record<string, any>).geometry?.curriculum;
    if (emb) return emb as import("../core/types").GeometryCurriculum;
    return {
      factory_id: "geometry",
      title: "Visual Geometry, Trigonometry & Spatial Intuition",
      subtitle: "",
      units: [],
      labs: [],
      unit_circle_presets: [],
      triangle_presets: [],
      conics_presets: [],
      spatial_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateGeometryUnitCircleOffline(payload?: { angle_deg?: number; radius?: number; freq?: number }): import("../core/types").GeometryUnitCircleResult {
    return evaluateUnitCircle({
      angleDeg: payload?.angle_deg,
      radius: payload?.radius,
      freq: payload?.freq,
    });
  },
  evaluateGeometryTriangleOffline(payload?: { side_a?: number; side_b?: number; angle_c_deg?: number }): import("../core/types").GeometryTriangleResult {
    return evaluateTriangle({
      sideA: payload?.side_a,
      sideB: payload?.side_b,
      angleCDeg: payload?.angle_c_deg,
    });
  },
  evaluateGeometryConicsOffline(payload?: { eccentricity?: number; semi_latus?: number }): import("../core/types").GeometryConicResult {
    return evaluateConic({
      eccentricity: payload?.eccentricity,
      semiLatus: payload?.semi_latus,
    });
  },
  evaluateGeometrySpatialOffline(payload?: { shape?: "cube" | "sphere" | "cone" | "pyramid"; scale_k?: number; yaw_deg?: number; pitch_deg?: number }): import("../core/types").GeometrySpatialResult {
    return evaluateSpatial3D({
      shape: payload?.shape,
      scaleK: payload?.scale_k,
      yawDeg: payload?.yaw_deg,
      pitchDeg: payload?.pitch_deg,
    });
  },
  checkGeometryQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getGeometryCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getCodingCurriculum(): import("../core/types").CodingCurriculum {
    const emb = (embedded as Record<string, any>).coding?.curriculum;
    if (emb) return emb as import("../core/types").CodingCurriculum;
    return {
      factory_id: "coding",
      title: "Programming Foundations & How Code Runs",
      subtitle: "",
      units: [],
      labs: [],
      exec_presets: [],
      stack_presets: [],
      logic_presets: [],
      collections_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateCodingExecOffline(payload?: { program_id?: "sum_loop" | "alias_mutation" | "fizz_filter" | "binary_halving"; n_value?: number; step_limit?: number }): import("../core/types").CodingExecResult {
    return evaluateExecutionTrace({
      programId: payload?.program_id,
      nValue: payload?.n_value,
      stepLimit: payload?.step_limit,
    });
  },
  evaluateCodingStackOffline(payload?: { mode?: "factorial" | "fibonacci" | "countdown_bug" | "power_fast"; n_arg?: number; memoize?: boolean }): import("../core/types").CodingStackResult {
    return evaluateCallStack({
      mode: payload?.mode,
      nArg: payload?.n_arg,
      memoize: payload?.memoize,
    });
  },
  evaluateCodingLogicOffline(payload?: { cond_a?: boolean; cond_b?: boolean; cond_c?: boolean; op_mode?: "and_guard" | "or_fallback" | "demorgan_not" | "nested_elif" }): import("../core/types").CodingLogicResult {
    return evaluateBooleanBranch({
      condA: payload?.cond_a,
      condB: payload?.cond_b,
      condC: payload?.cond_c,
      opMode: payload?.op_mode,
    });
  },
  evaluateCodingCollectionsOffline(payload?: { structure?: "array" | "hashmap" | "linked_list"; size_n?: number; lookup_mode?: "by_index" | "by_value_search" | "insert_front" | "key_lookup" }): import("../core/types").CodingCollectionResult {
    return evaluateCollectionOps({
      structure: payload?.structure,
      sizeN: payload?.size_n,
      lookupMode: payload?.lookup_mode,
    });
  },
  checkCodingQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getCodingCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getGeoscienceCurriculum(): import("../core/types").GeoscienceCurriculum {
    const emb = (embedded as Record<string, any>).geoscience?.curriculum;
    if (emb) return emb as import("../core/types").GeoscienceCurriculum;
    return {
      factory_id: "geoscience",
      title: "Earth Science, Geology & Weather Systems",
      subtitle: "",
      units: [],
      labs: [],
      plate_presets: [],
      seismic_presets: [],
      atmosphere_presets: [],
      climate_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateGeosciencePlatesOffline(payload?: { boundary_type?: "convergent_subduction" | "convergent_collision" | "divergent_ridge" | "transform_fault"; speed_cm_yr?: number; age_myr?: number }): import("../core/types").GeosciencePlateResult {
    return evaluatePlateTectonics({
      boundaryType: payload?.boundary_type,
      speedCmYr: payload?.speed_cm_yr,
      ageMyr: payload?.age_myr,
    });
  },
  evaluateGeoscienceSeismicOffline(payload?: { epicenter_km?: number; magnitude_mw?: number; core_angle_deg?: number }): import("../core/types").GeoscienceSeismicResult {
    return evaluateSeismicWaves({
      epicenterKm: payload?.epicenter_km,
      magnitudeMw: payload?.magnitude_mw,
      coreAngleDeg: payload?.core_angle_deg,
    });
  },
  evaluateGeoscienceAtmosphereOffline(payload?: { latitude_deg?: number; wind_speed_ms?: number; mountain_height_km?: number; sea_temp_c?: number }): import("../core/types").GeoscienceAtmosphereResult {
    return evaluateCoriolisWeather({
      latitudeDeg: payload?.latitude_deg,
      windSpeedMs: payload?.wind_speed_ms,
      mountainHeightKm: payload?.mountain_height_km,
      seaTempC: payload?.sea_temp_c,
    });
  },
  evaluateGeoscienceClimateOffline(payload?: { co2_ppm?: number; albedo?: number; freshwater_melt?: number }): import("../core/types").GeoscienceClimateResult {
    return evaluateCarbonThermohaline({
      co2Ppm: payload?.co2_ppm,
      albedo: payload?.albedo,
      freshwaterMelt: payload?.freshwater_melt,
    });
  },
  checkGeoscienceQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = this.getGeoscienceCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  listVideosOffline(params?: { factory_id?: string; context_key?: string; kind?: string; q?: string }): import("../core/types").VideoListResponse {
    const key = "cogworks_offline_videos_v1";
    let items: import("../core/types").StudioVideoItem[] = [];
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) items = JSON.parse(raw) || [];
    } catch {
      items = [];
    }
    const counts: Record<string, number> = {};
    for (const v of items) counts[v.factory_id] = (counts[v.factory_id] || 0) + 1;
    let filtered = items;
    if (params?.factory_id && params.factory_id !== "all") filtered = filtered.filter((v) => v.factory_id === params.factory_id);
    if (params?.context_key && params.context_key !== "all") filtered = filtered.filter((v) => v.context_key === params.context_key);
    if (params?.kind && params.kind !== "all") filtered = filtered.filter((v) => v.kind === params.kind);
    if (params?.q) {
      const q = params.q.toLowerCase();
      filtered = filtered.filter((v) => v.title.toLowerCase().includes(q) || v.description.toLowerCase().includes(q));
    }
    return {
      videos: filtered,
      counts_by_factory: counts,
      total: items.length,
      capabilities: {
        has_gemini_key: false,
        has_ffmpeg: false,
        tts_model: "gemini-3.8-flash-tts",
        tts_voices: ["Kore", "Puck", "Charon", "Fenrir", "Aoede", "Leda"],
        omni_model: "gemini-omni-1.2-flash",
      },
    };
  },
  getVideoOffline(videoId: number): import("../core/types").StudioVideoItem {
    const found = this.listVideosOffline().videos.find((v) => v.id === videoId);
    if (!found) throw new Error("Video not found in offline cache.");
    return found;
  },
  addYoutubeVideoOffline(payload: { url: string; factory_id?: string; context_key?: string; context_title?: string; title?: string; notes?: string; start_seconds?: number }): import("../core/types").StudioVideoItem {
    const m = payload.url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|^)([A-Za-z0-9_-]{11})/);
    if (!m) throw new Error("Invalid YouTube URL or ID.");
    const ytId = m[1];
    const items = this.listVideosOffline().videos;
    const now = new Date().toISOString();
    const item: import("../core/types").StudioVideoItem = {
      id: Date.now(),
      factory_id: payload.factory_id || "global",
      factory_name: payload.factory_id || "Media Library",
      context_key: payload.context_key || "general",
      context_title: payload.context_title || "",
      kind: "youtube",
      title: (payload.title || "").trim() || `YouTube Video (${ytId})`,
      description: payload.notes || "",
      source_url: `https://www.youtube.com/watch?v=${ytId}`,
      youtube_id: ytId,
      channel_name: "",
      thumbnail_url: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
      start_seconds: payload.start_seconds || 0,
      duration_seconds: 0,
      status: "ready",
      error_message: "",
      model_used: "",
      media_url: "",
      bookmarks: [],
      study: {},
      storyboard: {},
      youtube_meta: {},
      clip_config: {},
      created_at: now,
      updated_at: now,
    };
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify([item, ...items]));
    return item;
  },
  updateVideoOffline(videoId: number, patch: any): import("../core/types").StudioVideoItem {
    const items = this.listVideosOffline().videos;
    const idx = items.findIndex((v) => v.id === videoId);
    if (idx < 0) throw new Error("Video not found.");
    items[idx] = { ...items[idx], ...patch, updated_at: new Date().toISOString() };
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify(items));
    return items[idx];
  },
  deleteVideoOffline(videoId: number): { ok: boolean; deleted_id: number } {
    const items = this.listVideosOffline().videos.filter((v) => v.id !== videoId);
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify(items));
    return { ok: true, deleted_id: videoId };
  },
  addVideoBookmarkOffline(videoId: number, payload: { seconds: number; label: string; note?: string }): import("../core/types").StudioVideoItem {
    const items = this.listVideosOffline().videos;
    const idx = items.findIndex((v) => v.id === videoId);
    if (idx < 0) throw new Error("Video not found.");
    const mins = Math.floor(payload.seconds / 60);
    const secs = payload.seconds % 60;
    const bm = { id: String(Date.now()), seconds: payload.seconds, timestamp: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`, label: payload.label, note: payload.note || "" };
    items[idx].bookmarks = [...items[idx].bookmarks, bm].sort((a, b) => a.seconds - b.seconds);
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify(items));
    return items[idx];
  },
  deleteVideoBookmarkOffline(videoId: number, bookmarkId: string): import("../core/types").StudioVideoItem {
    const items = this.listVideosOffline().videos;
    const idx = items.findIndex((v) => v.id === videoId);
    if (idx < 0) throw new Error("Video not found.");
    items[idx].bookmarks = items[idx].bookmarks.filter((b) => b.id !== bookmarkId);
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify(items));
    return items[idx];
  },
  listScoopIssuesOffline(): import("../core/types").ScoopIssuesResponse {
    const key = "cogworks_offline_scoop_v1";
    let issues: import("../core/types").ScoopIssue[] = [];
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) issues = JSON.parse(raw) || [];
    } catch {
      issues = [];
    }
    if (issues.length === 0) {
      const now = new Date().toISOString();
      issues = [
        {
          id: 1,
          masthead: "The CogWorks Dispatch",
          tagline: "Essays, Dispatches & Ideas Worth Reading",
          issue_label: "Vol. 1 · Offline Edition",
          publish_date: new Date().toLocaleDateString(),
          format_style: "newspaper",
          paper_theme: "newsprint",
          accent_color: "#b91c1c",
          font_scale: "standard",
          editors_letter: "Run the local CogWorks server to pull essays straight from Inkwell and export print-ready HTML/PDF editions.",
          logo_url: "",
          colophon: "",
          sidebar_widgets: [],
          media_assets: [],
          is_builtin: true,
          story_count: 1,
          total_words: 32,
          stories: [
            {
              id: 101,
              issue_id: 1,
              source_kind: "external",
              inkwell_submission_id: null,
              slot: "lead",
              position: 0,
              kicker: "EDITORIAL DESK",
              headline: "Portable Broadsheet Preview Ready",
              subhead: "Compose newspapers, magazines, and newsletters anywhere.",
              byline: "Scoop Editorial Desk",
              dateline: "PORTABLE",
              pull_quote: "Great writing deserves a format readers want to linger in.",
              body: "This standalone preview lets you test Broadsheet Newspaper, Editorial Magazine, and Newsletter layouts offline.",
              image_url: "",
              image_layout: "banner",
              image_caption: "",
              image_credit: "",
              image_fit: "cover",
              image_position: "center",
              image_height: 0,
              col_span: 1,
              box_height: 0,
              page_break_before: false,
              word_count: 18,
              created_at: now,
              updated_at: now,
            },
          ],
          created_at: now,
          updated_at: now,
        },
      ];
      window.localStorage.setItem(key, JSON.stringify(issues));
    }
    return { issues, inkwell_count: 0, capabilities: { has_gemini_key: false, image_model: "gemini-nano-banana-2.1" } };
  },
  createScoopIssueOffline(payload: any): import("../core/types").ScoopIssue {
    const issues = this.listScoopIssuesOffline().issues;
    const now = new Date().toISOString();
    const created: import("../core/types").ScoopIssue = {
      id: Date.now(),
      masthead: payload.masthead || "New Edition",
      tagline: payload.tagline || "",
      issue_label: payload.issue_label || "Vol. 1",
      publish_date: payload.publish_date || new Date().toLocaleDateString(),
      format_style: payload.format_style || "newspaper",
      paper_theme: payload.paper_theme || "newsprint",
      accent_color: payload.accent_color || "#b91c1c",
      font_scale: payload.font_scale || "standard",
      editors_letter: "",
      logo_url: "",
      colophon: "",
      sidebar_widgets: [],
      media_assets: [],
      is_builtin: false,
      story_count: 0,
      total_words: 0,
      stories: [],
      created_at: now,
      updated_at: now,
    };
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify([created, ...issues]));
    return created;
  },
  getScoopIssueOffline(issueId: number): import("../core/types").ScoopIssue {
    const found = this.listScoopIssuesOffline().issues.find((i) => i.id === issueId);
    if (!found) throw new Error("Issue not found.");
    return found;
  },
  updateScoopIssueOffline(issueId: number, patch: any): import("../core/types").ScoopIssue {
    const issues = this.listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    issues[idx] = { ...issues[idx], ...patch, updated_at: new Date().toISOString() };
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return issues[idx];
  },
  duplicateScoopIssueOffline(issueId: number): import("../core/types").ScoopIssue {
    const issues = this.listScoopIssuesOffline().issues;
    const src = issues.find((i) => i.id === issueId);
    if (!src) throw new Error("Issue not found.");
    const now = new Date().toISOString();
    const cloneId = Date.now();
    const cloned: import("../core/types").ScoopIssue = {
      ...src,
      id: cloneId,
      issue_label: `${src.issue_label} (Copy)`,
      is_builtin: false,
      stories: (src.stories || []).map((st, idx) => ({ ...st, id: cloneId + idx + 1, issue_id: cloneId })),
      created_at: now,
      updated_at: now,
    };
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify([cloned, ...issues]));
    return cloned;
  },
  deleteScoopIssueOffline(issueId: number): { ok: boolean; deleted_id: number } {
    const issues = this.listScoopIssuesOffline().issues.filter((i) => i.id !== issueId);
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return { ok: true, deleted_id: issueId };
  },
  createScoopStoryOffline(issueId: number, payload: any): import("../core/types").ScoopIssue {
    const issues = this.listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    const now = new Date().toISOString();
    const st: import("../core/types").ScoopStory = {
      id: Date.now(),
      issue_id: issueId,
      source_kind: "external",
      inkwell_submission_id: null,
      slot: payload.slot || "feature",
      position: issues[idx].stories.length,
      kicker: payload.kicker || "FEATURE",
      headline: payload.headline,
      subhead: payload.subhead || "",
      byline: payload.byline || "Staff Writer",
      dateline: payload.dateline || "",
      pull_quote: payload.pull_quote || "",
      body: payload.body,
      image_url: "",
      image_layout: "banner",
      image_caption: "",
      image_credit: "",
      image_fit: "cover",
      image_position: "center",
      image_height: 0,
      col_span: 1,
      box_height: 0,
      page_break_before: false,
      word_count: (payload.body || "").split(/\s+/).filter(Boolean).length,
      created_at: now,
      updated_at: now,
    };
    issues[idx].stories = [...issues[idx].stories, st];
    issues[idx].story_count = issues[idx].stories.length;
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return issues[idx];
  },
  updateScoopStoryOffline(storyId: number, patch: any): import("../core/types").ScoopStory {
    const issues = this.listScoopIssuesOffline().issues;
    for (const iss of issues) {
      const idx = iss.stories.findIndex((s) => s.id === storyId);
      if (idx >= 0) {
        iss.stories[idx] = { ...iss.stories[idx], ...patch, updated_at: new Date().toISOString() };
        window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
        return iss.stories[idx];
      }
    }
    throw new Error("Story not found.");
  },
  getScoopStoryOffline(storyId: number): import("../core/types").ScoopStory {
    const issues = this.listScoopIssuesOffline().issues;
    for (const iss of issues) {
      const found = iss.stories.find((s) => s.id === storyId);
      if (found) return found;
    }
    throw new Error("Story not found.");
  },
  createScoopSectionOffline(
    issueId: number,
    payload: { title: string; kicker?: string; subtitle?: string; accent_color?: string; target_pages?: number; start_on_recto?: boolean }
  ): { issue: import("../core/types").ScoopIssue; section: import("../core/types").ScoopSection } {
    const issues = this.listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    const existing = issues[idx].sections || [];
    const now = new Date().toISOString();
    const sec: import("../core/types").ScoopSection = {
      id: Date.now(),
      issue_id: issueId,
      title: payload.title,
      kicker: payload.kicker || "SECTION",
      subtitle: payload.subtitle || "",
      position: existing.length,
      accent_color: payload.accent_color || "",
      target_pages: payload.target_pages || 0,
      start_on_recto: Boolean(payload.start_on_recto),
      created_at: now,
      updated_at: now,
    };
    issues[idx].sections = [...existing, sec];
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return { issue: issues[idx], section: sec };
  },
  deleteScoopSectionOffline(sectionId: number): import("../core/types").ScoopIssue {
    const issues = this.listScoopIssuesOffline().issues;
    for (const iss of issues) {
      if ((iss.sections || []).some((s) => s.id === sectionId)) {
        iss.sections = (iss.sections || []).filter((s) => s.id !== sectionId);
        iss.stories = iss.stories.map((st) => (st.section_id === sectionId ? { ...st, section_id: null } : st));
        window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
        return iss;
      }
    }
    throw new Error("Section not found.");
  },
  reorderScoopSectionsOffline(issueId: number, sectionIds: number[]): import("../core/types").ScoopIssue {
    const issues = this.listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    const byId = new Map((issues[idx].sections || []).map((s) => [s.id, s]));
    issues[idx].sections = sectionIds.map((id, pos) => ({ ...byId.get(id)!, position: pos })).filter(Boolean);
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return issues[idx];
  },
  reorderScoopStoriesOffline(issueId: number, storyIds: number[]): import("../core/types").ScoopIssue {
    const issues = this.listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    const byId = new Map(issues[idx].stories.map((s) => [s.id, s]));
    const ordered = storyIds.map((id, pos) => ({ ...byId.get(id)!, position: pos })).filter(Boolean);
    issues[idx].stories = ordered;
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return issues[idx];
  },
  deleteScoopStoryOffline(storyId: number): { ok: boolean } {
    const issues = this.listScoopIssuesOffline().issues;
    for (const iss of issues) {
      iss.stories = iss.stories.filter((s) => s.id !== storyId);
      iss.story_count = iss.stories.length;
    }
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return { ok: true };
  },
  exportScoopMarkdownOffline(issueId: number): { filename: string; markdown: string } {
    const iss = this.getScoopIssueOffline(issueId);
    const md = `# ${iss.masthead}\n*${iss.tagline}*\n\n` + iss.stories.map((s) => `## ${s.headline}\n*By ${s.byline}*\n\n${s.body}`).join("\n\n---\n\n");
    return { filename: "scoop_issue.md", markdown: md };
  },
  exportScoopEmailHtmlOffline(issueId: number): { filename: string; html: string } {
    const iss = this.getScoopIssueOffline(issueId);
    const body = iss.stories.map((s) => `<h2>${s.headline}</h2><p><em>By ${s.byline}</em></p><p>${s.body}</p>`).join("<hr/>");
    return { filename: "scoop_email.html", html: `<div style="max-width:600px;margin:0 auto;font-family:Georgia,serif;"><h1>${iss.masthead}</h1>${body}</div>` };
  },
  getPchemCurriculum(): import("../core/types").PchemCurriculum {
    const emb = (embedded as Record<string, any>).pchem?.curriculum;
    if (emb) return emb as import("../core/types").PchemCurriculum;
    return { factory_id: "pchem", title: "Physical Chemistry: Stat Mech, Quantum MOs & Dynamics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], equations: [], thinkers: [], library: [] };
  },
  analyzePchemStatMechOffline(): import("../core/types").PchemStatMechResult {
    return {
      molecule_id: "n2",
      molecule_name: "Nitrogen (N2)",
      temp_k: 300,
      pressure_atm: 1,
      q_trans_density_sci: "2.41e+25 m^-3",
      q_rot: 52.1,
      q_vib: 1.0,
      cv_trans_r: 1.5,
      cv_rot_r: 1.0,
      cv_vib_r: 0.0,
      cv_total_r: 2.5,
      classical_limit_r: 3.5,
      entropy_j_mol_k: 191.5,
      molar_volume_l: 24.6,
      lowest_theta_vib: 3374,
      vib_populations: [{ v: 0, energy_kj: 0, pct: 100 }],
      cv_curve: [],
      activation_dh_kj: 65,
      activation_ds_j: -45,
      activation_dg_kj: 78.5,
      eyring_prefactor_sci: "6.25e+12 s^-1",
      k_eyring_sci: "1.34e-01 s^-1",
      eyring_curve: [],
      intuition: "Run live CogWorks backend for full canonical partition curves and Eyring sweeps.",
    };
  },
  analyzePchemQuantumMoOffline(payload?: { mode?: "huckel" | "morse"; system_id?: string }): import("../core/types").PchemQuantumMoResult {
    if (payload?.mode === "morse") {
      return { mode: "morse", de_ev: 4.5, alpha_a: 1.9, r_eq_a: 1.13, delta_r_a: 0.16, omega_e_ev: 0.25, anharmonicity_xe: 0.014, zpe_ev: 0.12, d0_ev: 4.38, bound_levels: [], potential_curve: [], fc_vertical_peak_v: 1, intuition: "Run live CogWorks backend for interactive Morse anharmonic levels." };
    }
    return { mode: "huckel", system_id: payload?.system_id || "benzene", system_name: "Benzene (C6H6)", n_atoms: 6, n_electrons: 6, cyclic: true, smiles: "c1ccccc1", aromaticity: "Aromatic (4n+2 = 6 pi e-)", total_pi_energy_beta: 8.0, delocalization_beta: 2.0, homo_lumo_gap_beta: 2.0, unpaired_electrons: 0, orbitals: [], intuition: "Run live CogWorks backend for full Huckel Frost circles & 2D structures." };
  },
  analyzePchemPhaseDynamicsOffline(payload?: { mode?: "phase" | "marcus" }): import("../core/types").PchemPhaseDynamicsResult {
    if (payload?.mode === "marcus") {
      return { mode: "marcus", dg0_ev: -0.8, lambda_ev: 1.0, temp_et_k: 298, dg_act_ev: 0.01, q_star: 0.1, rel_log10_k: -0.17, regime: "Marcus Normal Region", parabolas: [], marcus_rate_curve: [], intuition: "Run live CogWorks backend for interactive Marcus parabola sweeps." };
    }
    return { mode: "phase", system_id: "eutectic_sn_pb", system_name: "Binary Eutectic Solder (Sn / Pb)", t_min: 410, t_max: 620, x_b: 0.65, temp_k: 490, region: "Two-Phase: Liquid + Solid beta", tie_line_left: 0.5, tie_line_right: 0.98, frac_left_pct: 68.8, frac_right_pct: 31.2, left_phase: "Liquid", right_phase: "Solid beta", curves: [], intuition: "Run live CogWorks backend for interactive binary phase tie-line computation." };
  },
  getInorgCurriculum(): import("../core/types").InorgCurriculum {
    const emb = (embedded as Record<string, any>).inorg?.curriculum;
    if (emb) return emb as import("../core/types").InorgCurriculum;
    return { factory_id: "inorg", title: "Inorganic, Symmetry & Organometallic Chemistry", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], equations: [], thinkers: [], library: [] };
  },
  analyzeInorgSymmetryOffline(): import("../core/types").InorgSymmetryResult {
    return {
      molecule_id: "h2o",
      molecule_name: "Water (H2O)",
      formula: "H2O",
      point_group: "C2v",
      order_h: 4,
      elements: ["E", "C2(z)", "sigma_v(xz)", "sigma_v'(yz)"],
      has_inversion: false,
      is_polar: true,
      is_chiral: false,
      mutual_exclusion: false,
      ir_active_modes: "3 (2 A1 + 1 B2)",
      raman_active_modes: "3 (2 A1 + 1 B2)",
      flow_path: ["Non-linear", "Principal C2", "2 sigma_v -> C2v"],
      character_table: { classes: ["E", "C2", "sigma_v", "sigma_v'"], rows: [] },
      intuition: "Run live CogWorks backend for full character table projections.",
    };
  },
  analyzeInorgCftOffline(): import("../core/types").InorgCftResult {
    return {
      d_electrons: 6,
      geometry: "octahedral",
      ligand_id: "cn",
      ligand_label: "CN- / CO (strong pi-acceptor)",
      ligand_class: "Strong pi-Acceptor",
      delta_cm1: 28500,
      pairing_p_cm1: 18000,
      spin_state: "Low-Spin (Delta_o > P)",
      cfse_delta: -2.4,
      cfse_kj_mol: -818.1,
      unpaired_electrons: 0,
      mu_eff_bm: 0,
      jahn_teller: "None",
      lambda_abs_nm: 351,
      absorbed_color: "UV",
      observed_color: "Pale Yellow",
      observed_hex: "#fef08a",
      levels: [],
      intuition: "Run live CogWorks backend for interactive CFT orbital splitting & magnetism.",
    };
  },
  analyzeInorgOrganometallicOffline(payload?: { mode?: "count" | "cycle" }): import("../core/types").InorgOrganometResult {
    if (payload?.mode === "cycle") {
      return { mode: "cycle", cycle_id: "suzuki", cycle_name: "Suzuki-Miyaura Coupling", summary: "Run live backend for interactive catalytic steps.", step_index: 0, total_steps: 4, steps: [] };
    }
    return { mode: "count", preset_id: "wilkinson", complex_name: "Wilkinson's Catalyst: RhCl(PPh3)3", metal_group: 9, oxidation_state: 1, d_count: 8, l_ligands: 3, x_ligands: 1, cp_ligands: 0, total_ve: 16, stability_class: "16e- Square Planar Active Catalyst", co_ir_shift_note: "Run live backend for interactive electron counting.", intuition: "" };
  },
  getAnalytCurriculum(): import("../core/types").AnalytCurriculum {
    const emb = (embedded as Record<string, any>).analyt?.curriculum;
    if (emb) return emb as import("../core/types").AnalytCurriculum;
    return { factory_id: "analyt", title: "Analytical Chemistry & Structure Elucidation", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], equations: [], thinkers: [], library: [] };
  },
  analyzeAnalytSpecOffline(payload?: { mode?: "unknown" | "hrms" }): import("../core/types").AnalytSpecResult {
    return {
      mode: payload?.mode === "hrms" ? "hrms" : "unknown",
      unknowns: [{ id: "4_bromoacetophenone", code: "Unknown #2", formula: "C8H7BrO" }],
      unknown: {
        id: "4_bromoacetophenone",
        code: "Unknown #2",
        formula: "C8H7BrO",
        exact_mass: 197.968027,
        nominal_m: 198,
        ihd: 5,
        nitrogen_rule: "Even nominal M+ (198) -> 0 Nitrogens",
        isotope_bars: [{ mz: 197.97, label: "M+", intensity: 100 }, { mz: 199.97, label: "M+2 (81Br)", intensity: 97.9 }],
        ir_bands: ["1685 cm^-1 (conjugated aryl ketone C=O)"],
        h1_nmr: ["7.82 ppm (d, 2H)", "7.61 ppm (d, 2H)", "2.58 ppm (s, 3H)"],
        c13_nmr: ["197.0 (C=O)", "26.6 (CH3)"],
        twod_clues: ["1:1 M:M+2 proves 1 Br; para doublets + HMBC methyl->C=O"],
        candidates: [{ id: "4_bromoacetophenone", label: "4-Bromoacetophenone" }],
      },
      verdict: "unsolved",
      feedback: "Run live CogWorks backend for interactive 6-unknown detection, RDKit 2D structure reveal & binomial HRMS calculator.",
      revealed_name: null,
      revealed_smiles: null,
      structure_svg: null,
      hrms_calc: { formula: "C8H7BrO", monoisotopic_mass: 197.968027, esi_mh_plus: 198.975303, nominal_mass: 198, ihd: 5, nitrogen_rule: "Even nominal mass -> 0 N", isotope_summary: "M : M+2 = 100.0% : 97.9%", isotope_bars: [{ mz: 197.97, label: "M+", intensity: 100 }, { mz: 199.97, label: "M+2", intensity: 97.9 }] },
    };
  },
  analyzeAnalytChromatographyOffline(payload?: { column_id?: string; flow_rate?: number }): import("../core/types").AnalytChromResult {
    return {
      columns: [{ id: "hplc_5um", label: "5.0 um C18 HPLC" }, { id: "uhplc_1_7um", label: "1.7 um BEH C18 UHPLC" }],
      column_id: payload?.column_id || "hplc_5um",
      column_label: "5.0 um C18 HPLC",
      column_note: "Run live CogWorks backend for Van Deemter curve sweeps and Gaussian dual-peak traces.",
      flow_unit: "mL/min",
      flow_min: 0.2,
      flow_max: 3.0,
      flow_rate: payload?.flow_rate ?? 1.0,
      length_mm: 150,
      alpha: 1.2,
      k2: 4.0,
      k1: 3.33,
      u_opt: 0.616,
      h_min_um: 17.1,
      h_curr_um: 18.0,
      a_um: 10.0,
      b_term_um: 2.2,
      c_term_um: 5.8,
      plates_n: 8333,
      plates_opt: 8772,
      resolution_rs: 3.04,
      baseline_resolved: true,
      status_label: "Baseline Separated (Rs = 3.04)",
      van_deemter_curve: [],
      chromatogram_profile: [],
    };
  },
  analyzeAnalytElectrochemOffline(payload?: { mode?: "cv" | "calib" }): import("../core/types").AnalytElectroCalibResult {
    return {
      mode: payload?.mode === "calib" ? "calib" : "cv",
      cv: { n_electrons: 1, scan_rate_mv_s: 100, k0_cm_s: 0.05, conc_mm: 2.0, ip_ua: 32.3, ip_ratio: 1.0, delta_ep_nernst_mv: 59.2, delta_ep_mv: 59.2, e_pa_mv: 279.6, e_pc_mv: 220.4, psi: 21.8, regime: "Nernstian Reversible", cv_points: [], randles_sevcik_series: [] },
      calibration: { points: [], slope: 1.4, intercept: 0.08, r_squared: 0.999, s_yx: 0.09, lod_mm: 0.21, loq_mm: 0.64, replicates: [10.12, 10.18, 10.09, 10.15, 10.14], rep_mean: 10.136, rep_sd: 0.033, suspect_value: 10.09, grubbs_g_calc: 1.37, grubbs_g_crit: 1.715, outlier_rejected: false, grubbs_verdict: "Run live backend for interactive CV duck curve & Grubbs calculation." },
    };
  },
  getChemQualCurriculum(): import("../core/types").ChemQualCurriculum {
    const emb = (embedded as Record<string, any>).chemqual?.curriculum;
    if (emb) return emb as import("../core/types").ChemQualCurriculum;
    return { factory_id: "chemqual", title: "Chem PhD Quals & Oral Committee Defense", subtitle: "", divisions: [], tracks: [], questions: [], question_count: 24, oral_cases: [], chalk_talks: [], srs_cards: [] };
  },
  getChemQualReadinessOffline(): import("../core/types").ChemQualReadinessResponse {
    return { latest_score_pct: 0, latest_band: "Ready", attempts_count: 0, srs_due: 24, srs_total: 24, srs_mastery_pct: 0, divisions: {}, attempts: [] };
  },
  startChemQualExamOffline(payload: { track?: string; division_filter?: string }): import("../core/types").ChemQualExamAttempt {
    const curr = this.getChemQualCurriculum();
    return { id: 1, track: payload.track || "broad_core", division_filter: payload.division_filter || "", status: "active", target_questions: 6, questions_answered: 0, correct_count: 0, score_pct: 0, band: "In Progress", division_scores: {}, history: [], next_question: curr.questions[0] || null, created_at: null, completed_at: null };
  },
  answerChemQualQuestionOffline() {
    const curr = this.getChemQualCurriculum();
    return {
      attempt: this.startChemQualExamOffline({}),
      review: { question_id: "cq-01", is_correct: true, correct_index: 1, selected_index: 1, trap_note: "Run live server for persistent grading.", explanation: curr.questions[0]?.explanation || "", linked_factory: "orgo", linked_tab: "physorg-lab" },
    };
  },
  evaluateChemQualOralOffline(payload: { case_id: string }): import("../core/types").ChemQualOralResult {
    return { case_id: payload.case_id, score_100: 78, band: "Committee Pass", word_count: 60, pillars_covered: ["Experimental Controls"], pillars_missed: [], committee_feedback: "Run live server for full multi-pillar oral evaluation.", professor_followup: "Verify Hg(0) amalgamation vs Maitlis filtration.", ai_committee_note: "", rubric_criteria: [], model_defense: "", linked_factory: "inorg", linked_tab: "organomet-lab" };
  },
  checkChemQualChalkTalkOffline(payload: { drill_id: string; selected_index: number }): import("../core/types").ChemQualChalkResult {
    return { drill_id: payload.drill_id, is_correct: true, correct_index: 0, chalkboard_steps: ["Run live server for chalk-talk grading."], linked_factory: "orgo", linked_tab: "physorg-lab" };
  },
};
