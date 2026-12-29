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
} from "../standaloneCapabilities";
import { normalizeFormulaToLatex } from "../../core/formulaUtils";
import {
  getPlantClosedLoopCoeffs,
  runKalmanSimulation,
  simulatePidTrajectory,
  solveDoubleIntegratorLqr,
  solvePolynomialRoots,
  solveTwoLinkIK,
} from "../../factories/control/controlMath";
import {
  buildTopologyGraph,
  computePageRankPower,
  runSitePercolation,
  simulateKuramotoOrder,
  stepIsingLattice,
} from "../../factories/networks/networksMath";
import {
  runMcmcSampler,
  simulateActiveInfMaze,
  simulateBanditArena,
  solveCausalDag,
} from "../../factories/bayesian/bayesianMath";
import {
  evaluateEulerSurface,
  evaluateHolonomyTransport,
  evaluateKnotInvariants,
  evaluatePersistentHomology,
} from "../../factories/topology/topologyMath";
import {
  evaluateBb84Qkd,
  evaluateCircuitEntanglement,
  evaluateGroverSearch,
  evaluateQecSyndrome,
} from "../../factories/qcomp/qcompMath";
import {
  evaluateBellmanMdp,
  evaluateCliffTd,
  evaluateMctsPuct,
  evaluateRewardHacking,
} from "../../factories/rlworld/rlworldMath";
import {
  evaluateEccEcdh,
  evaluateLweLattice,
  evaluateShamirSharing,
  evaluateZkpProtocol,
} from "../../factories/zkcrypto/zkcryptoMath";
import {
  evaluateBraessTraffic,
  evaluatePassiveSolar,
  evaluateSeismicDamper,
  evaluateWarrenTruss,
} from "../../factories/architecture/architectureMath";
import {
  evaluateAdaptiveImmunity,
  evaluatePkDosing,
  evaluateReceptorPd,
  evaluateResistanceEvolution,
} from "../../factories/pharma/pharmaMath";
import {
  evaluateCameraOptics,
  evaluateColorContrast,
  evaluateGestaltHierarchy,
  evaluateTypographyGrid,
} from "../../factories/design/designMath";
import {
  evaluateConic,
  evaluateSpatial3D,
  evaluateTriangle,
  evaluateUnitCircle,
} from "../../factories/geometry/geometryMath";
import {
  evaluateBooleanBranch,
  evaluateCallStack,
  evaluateCollectionOps,
  evaluateExecutionTrace,
} from "../../factories/coding/codingMath";
import {
  evaluateCarbonThermohaline,
  evaluateCoriolisWeather,
  evaluatePlateTectonics,
  evaluateSeismicWaves,
} from "../../factories/geoscience/geoscienceMath";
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
} from "../../core/types";

export const STORAGE_KEY = "cogworks_standalone_state_v2";

export interface OfflineState {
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

export interface EmbeddedBundle {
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
  linalg: { curriculum: import("../../core/types").LinalgCurriculum };
  probstats: { curriculum: import("../../core/types").ProbStatsCurriculum };
  networking: { curriculum: import("../../core/types").NetworkingCurriculum };
  deepdive?: { riemann_dossier?: any; builtin_dossiers?: any[]; default_zeta?: RiemannZetaResponse; default_primes?: RiemannPrimeResponse };
  distiller?: { title?: string };
  decision?: { starter_case?: any };
  mathlab?: { presets?: MathLabPreset[]; default_2d_plot?: MathLabPlotResult; default_1d_plot?: MathLabPlotResult };
  feynman?: { personas?: FeynmanPersona[]; concept_prompts?: FeynmanConceptPrompt[]; starter_session?: any };
}

export let embedded: EmbeddedBundle = {} as EmbeddedBundle;
export let seedLoadPromise: Promise<void> | null = null;

export function ensureStandaloneSeedReady(): Promise<void> {
  if (!seedLoadPromise) {
    seedLoadPromise = import("../embeddedData.json").then((mod) => {
      embedded = ((mod as any).default ?? mod) as EmbeddedBundle;
    });
  }
  return seedLoadPromise;
}

export function getEffectiveSrsSettings(state: OfflineState): SrsSettings {
  return state.srs_settings && (state.srs_settings.scheduler === "fsrs" || state.srs_settings.scheduler === "sm2")
    ? state.srs_settings
    : { ...DEFAULT_SRS_SETTINGS };
}

export function computeNextIntervalsClient(
  card: Pick<SrsCard, "ease_factor" | "interval_days" | "repetitions" | "lapses" | "last_reviewed_at" | "fsrs_stability" | "fsrs_difficulty">,
  settings: SrsSettings = DEFAULT_SRS_SETTINGS
): Record<string, string> {
  return computeNextIntervalsClientWithMode(card, settings);
}

export function hydrateDefaultCards(): SrsCard[] {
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

export function loadState(): OfflineState {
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

export function saveState(state: OfflineState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function computeSummary(state: OfflineState, factoryId?: string): SrsSummary {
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
export type Cpx = [number, number];
export const cAdd = (a: Cpx, b: Cpx): Cpx => [a[0] + b[0], a[1] + b[1]];
export const cMul = (a: Cpx, b: Cpx): Cpx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const cConj = (a: Cpx): Cpx => [a[0], -a[1]];
export const cAbs2 = (a: Cpx): number => a[0] * a[0] + a[1] * a[1];
export const cFmt = (a: Cpx): string => {
  const re = Math.abs(a[0]) < 1e-4 ? 0 : a[0];
  const im = Math.abs(a[1]) < 1e-4 ? 0 : a[1];
  if (Math.abs(im) < 1e-4) return re.toFixed(3);
  return `${re.toFixed(3)}${im >= 0 ? "+" : "-"}${Math.abs(im).toFixed(3)}i`;
};

export function gateMat(g: string): [Cpx, Cpx, Cpx, Cpx] {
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

export {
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
} from "../standaloneCapabilities";
export {
  normalizeFormulaToLatex,
} from "../../core/formulaUtils";
export {
  getPlantClosedLoopCoeffs,
  runKalmanSimulation,
  simulatePidTrajectory,
  solveDoubleIntegratorLqr,
  solvePolynomialRoots,
  solveTwoLinkIK,
} from "../../factories/control/controlMath";
export {
  buildTopologyGraph,
  computePageRankPower,
  runSitePercolation,
  simulateKuramotoOrder,
  stepIsingLattice,
} from "../../factories/networks/networksMath";
export {
  runMcmcSampler,
  simulateActiveInfMaze,
  simulateBanditArena,
  solveCausalDag,
} from "../../factories/bayesian/bayesianMath";
export {
  evaluateEulerSurface,
  evaluateHolonomyTransport,
  evaluateKnotInvariants,
  evaluatePersistentHomology,
} from "../../factories/topology/topologyMath";
export {
  evaluateBb84Qkd,
  evaluateCircuitEntanglement,
  evaluateGroverSearch,
  evaluateQecSyndrome,
} from "../../factories/qcomp/qcompMath";
export {
  evaluateBellmanMdp,
  evaluateCliffTd,
  evaluateMctsPuct,
  evaluateRewardHacking,
} from "../../factories/rlworld/rlworldMath";
export {
  evaluateEccEcdh,
  evaluateLweLattice,
  evaluateShamirSharing,
  evaluateZkpProtocol,
} from "../../factories/zkcrypto/zkcryptoMath";
export {
  evaluateBraessTraffic,
  evaluatePassiveSolar,
  evaluateSeismicDamper,
  evaluateWarrenTruss,
} from "../../factories/architecture/architectureMath";
export {
  evaluateAdaptiveImmunity,
  evaluatePkDosing,
  evaluateReceptorPd,
  evaluateResistanceEvolution,
} from "../../factories/pharma/pharmaMath";
export {
  evaluateCameraOptics,
  evaluateColorContrast,
  evaluateGestaltHierarchy,
  evaluateTypographyGrid,
} from "../../factories/design/designMath";
export {
  evaluateConic,
  evaluateSpatial3D,
  evaluateTriangle,
  evaluateUnitCircle,
} from "../../factories/geometry/geometryMath";
export {
  evaluateBooleanBranch,
  evaluateCallStack,
  evaluateCollectionOps,
  evaluateExecutionTrace,
} from "../../factories/coding/codingMath";
export {
  evaluateCarbonThermohaline,
  evaluateCoriolisWeather,
  evaluatePlateTectonics,
  evaluateSeismicWaves,
} from "../../factories/geoscience/geoscienceMath";
