import type {
  CisspReadinessResponse,
  CodexNoteItem,
  ConceptBridgeSynthesis,
  DecisionCase,
  DeepDiveDossier,
  FeynmanSession,
  InkwellAiCheck,
  InkwellAssignment,
  MathAnalyzeResponse,
  ReligionCurriculum,
  RubricGradeResult,
} from "../../core/types";

export interface OfflineStoreSelf {
  updateInkwellAssignment(id: number, payload: any): InkwellAssignment;
  runInkwellAiCheckOffline(payload: { essay_text: string; grade_level?: string; submission_id?: number }): InkwellAiCheck;
  getCisspReadiness(): CisspReadinessResponse;
  getReligionCurriculum(): ReligionCurriculum;
  gradeRubricOffline(rubricCriteria: string[], modelAnswer: string, userAnswer: string): RubricGradeResult;
  getTutorReplyOffline(contextKey: string, topic: string, contextText: string, message: string, revealAnswer: boolean): any;
  explainConceptOffline(factoryId: string, term: string, contextText?: string): { term: string; explanation: string; model_used: string };
  analyzeFormulaOffline(formula: string): MathAnalyzeResponse;
  listDeepDiveDossiersOffline(): DeepDiveDossier[];
  generateDeepDiveDossierOffline(topic: string, focus?: string, sourceText?: string): DeepDiveDossier;
  distillIntoDeepDiveOffline(dossierId: number, sourceText: string, sourceLabel?: string, customHeading?: string): DeepDiveDossier;
  listDecisionCasesOffline(): DecisionCase[];
  forgeDecisionCaseOffline(payload: { title: string; case_type?: string; context_text: string; proposed_action?: string }): DecisionCase;
  listFeynmanSessionsOffline(): FeynmanSession[];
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
  }): CodexNoteItem;
  synthesizeConceptBridgeOffline(payload: {
    factory_a: string;
    factory_b: string;
    graph_path?: string[];
  }): ConceptBridgeSynthesis;
  getMcatReadiness(): import("../../core/types").McatReadinessResponse;
  getSocpubCurriculum(): import("../../core/types").SocpubCurriculum;
  getMolbioCurriculum(): import("../../core/types").MolbioCurriculum;
  getAlifeCurriculum(): import("../../core/types").AlifeCurriculum;
  getSignalsCurriculum(): import("../../core/types").SignalsCurriculum;
  getControlCurriculum(): import("../../core/types").ControlCurriculum;
  getNetworksCurriculum(): import("../../core/types").NetworksCurriculum;
  getBayesianCurriculum(): import("../../core/types").BayesianCurriculum;
  getTopologyCurriculum(): import("../../core/types").TopologyCurriculum;
  getQcompCurriculum(): import("../../core/types").QcompCurriculum;
  getRlworldCurriculum(): import("../../core/types").RlworldCurriculum;
  getZkcryptoCurriculum(): import("../../core/types").ZkcryptoCurriculum;
  getArchitectureCurriculum(): import("../../core/types").ArchitectureCurriculum;
  getPharmaCurriculum(): import("../../core/types").PharmaCurriculum;
  getDesignCurriculum(): import("../../core/types").DesignCurriculum;
  getGeometryCurriculum(): import("../../core/types").GeometryCurriculum;
  getCodingCurriculum(): import("../../core/types").CodingCurriculum;
  getGeoscienceCurriculum(): import("../../core/types").GeoscienceCurriculum;
  listVideosOffline(params?: { factory_id?: string; context_key?: string; kind?: string; q?: string }): import("../../core/types").VideoListResponse;
  listScoopIssuesOffline(): import("../../core/types").ScoopIssuesResponse;
  getScoopIssueOffline(issueId: number): import("../../core/types").ScoopIssue;
  createScoopStoryOffline(issueId: number, payload: any): import("../../core/types").ScoopIssue;
  getChemQualCurriculum(): import("../../core/types").ChemQualCurriculum;
  startChemQualExamOffline(payload: { track?: string; division_filter?: string }): import("../../core/types").ChemQualExamAttempt;
}
