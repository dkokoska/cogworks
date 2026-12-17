import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Highlighter,
  Layers,
  Play,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { ExamPaceTimer, ExamReviewBridges } from "../../core/components/ExamStudyTools";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, LSAT_TOUR_STEPS } from "../../core/components/GuidedTour";
import { LoreCodexTab } from "../../core/components/LoreCodexTab";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { SrsDeckPanel } from "../../core/components/SrsDeckPanel";
import { folderTabClass } from "../../core/components/StudioTabs";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import type {
  FactoryInfo,
  LsatConditionalResult,
  LsatCurriculum,
  LsatExamAttempt,
  LsatNegationResult,
  LsatRcCheckResult,
  LsatReadinessResponse,
} from "../../core/types";
import { LSAT_CODEX_CHAPTERS, type LsatLabAction } from "./lsatCodex";

type LsatTab = "exam" | "rc" | "labs" | "codex" | "recall";
const VALID_LSAT_TABS: LsatTab[] = ["exam", "rc", "labs", "codex", "recall"];
const LSAT_TAB_LABELS: Record<LsatTab, string> = {
  exam: "120–180 Simulator",
  rc: "RC Passages",
  labs: "Logic Labs",
  codex: "Strategy Codex",
  recall: "24 Flashcards & Athena",
};

const LETTERS = ["A", "B", "C", "D", "E"];

export function LsatFactoryApp({
  factory,
  showHomeButton,
  initialTour = false,
  initialTab,
  onGoHome,
  onOpenAiSettings,
}: {
  factory: FactoryInfo;
  showHomeButton: boolean;
  initialTour?: boolean;
  initialTab?: string;
  initialDemo?: string;
  onGoHome: () => void;
  onOpenAiSettings: () => void;
}) {
  const { launchFactory } = useNavigation();
  const [curriculum, setCurriculum] = useState<LsatCurriculum | null>(null);
  const [readiness, setReadiness] = useState<LsatReadinessResponse | null>(null);
  const [activeTab, setActiveTab] = useFactoryTab<LsatTab>({
    factoryId: "lsat",
    validTabs: VALID_LSAT_TABS,
    defaultTab: "exam",
    initialTab,
    tabLabels: LSAT_TAB_LABELS,
    onGoHome,
  });

  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  // Simulator state
  const [attempt, setAttempt] = useState<LsatExamAttempt | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [eliminated, setEliminated] = useState<Record<number, boolean>>({});
  const [review, setReview] = useState<{
    is_correct: boolean;
    correct_index: number;
    selected_index: number;
    trap_note: string;
    explanation: string;
    linked_factory: string;
    linked_tab?: string;
  } | null>(null);
  const [bufferedNext, setBufferedNext] = useState<LsatExamAttempt | null>(null);

  // RC state
  const [activePassageIdx, setActivePassageIdx] = useState(0);
  const [highlights, setHighlights] = useState<Record<string, boolean>>({});
  const [rcAnswers, setRcAnswers] = useState<Record<number, number>>({});
  const [rcResult, setRcResult] = useState<LsatRcCheckResult | null>(null);

  // Labs state
  const [condPresetId, setCondPresetId] = useState("law_brief");
  const [condRes, setCondRes] = useState<LsatConditionalResult | null>(null);
  const [negCaseId, setNegCaseId] = useState("neg_transit");
  const [negRes, setNegRes] = useState<LsatNegationResult | null>(null);

  // Recall / Coach state
  const [srsSecFilter, setSrsSecFilter] = useState("ALL");
  const [tutorTopic, setTutorTopic] = useState("LSAT Formal & Causal Strategy");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const refreshData = useCallback(async () => {
    const [curr, ready] = await Promise.all([cogworksApi.getLsatCurriculum(), cogworksApi.getLsatReadiness()]);
    setCurriculum(curr);
    setReadiness(ready);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    cogworksApi.runLsatConditionals(condPresetId, "").then(setCondRes);
  }, [condPresetId]);

  useEffect(() => {
    cogworksApi.runLsatNegation(negCaseId, 0).then(setNegRes);
  }, [negCaseId]);

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = LSAT_TOUR_STEPS[idx];
      if (step?.action?.tab && VALID_LSAT_TABS.includes(step.action.tab as LsatTab)) {
        setActiveTab(step.action.tab as LsatTab);
      }
    },
    [setActiveTab]
  );

  const handleStartExam = async (mode: "full_mix" | "lr_drill" | "rc_sprint", sectionFilter = "") => {
    const started = await cogworksApi.startLsatExam(mode, sectionFilter);
    setAttempt(started);
    setSelectedChoice(null);
    setEliminated({});
    setReview(null);
    setBufferedNext(null);
  };

  const handleSubmitAnswer = async () => {
    if (!attempt?.next_question || selectedChoice === null) return;
    const res = await cogworksApi.answerLsatQuestion(attempt.id, attempt.next_question.id, selectedChoice);
    setReview(res.review);
    setBufferedNext(res.attempt);
    refreshData();
  };

  const handleNextQuestion = () => {
    if (!bufferedNext) return;
    setAttempt(bufferedNext);
    setSelectedChoice(null);
    setEliminated({});
    setReview(null);
    setBufferedNext(null);
  };

  const handleNavigateAction = (action: LsatLabAction) => {
    setActiveTab(action.tab);
  };

  const handleAskCoach = (topic: string, prompt: string) => {
    setTutorTopic(topic);
    setPendingPrompt(prompt);
    setActiveTab("recall");
  };

  const activePassage = curriculum?.rc_passages[activePassageIdx];

  const navTabs: { id: LsatTab; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    {
      id: "exam",
      label: "120–180 Simulator",
      icon: <BookCheck className="h-4 w-4" />,
      badge: readiness && readiness.attempts_count > 0 ? `${readiness.overall_scaled}` : "120–180",
    },
    { id: "rc", label: "RC Passages", icon: <Highlighter className="h-4 w-4" />, badge: curriculum?.rc_passages.length },
    { id: "labs", label: "Logic Labs", icon: <FlaskConical className="h-4 w-4" /> },
    { id: "codex", label: "Strategy Codex", icon: <BookOpen className="h-4 w-4" />, badge: 4 },
    { id: "recall", label: "24 Flashcards & Athena", icon: <Layers className="h-4 w-4" />, badge: curriculum?.srs_cards.length || 24 },
  ];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => {
          setTourIndex(0);
          setTourActive(true);
        }}
        onOpenAiSettings={onOpenAiSettings}
      />

      <main className="mx-auto max-w-[1680px] space-y-5 px-4 py-6 sm:px-6">
        {tourActive && (
          <GuidedTour stepIndex={tourIndex} steps={LSAT_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        <nav className="flex flex-wrap items-end gap-1 border-b border-slate-800/90">
          {navTabs.map((t) => (
            <button
              key={t.id}
              data-lsat-tab={t.id}
              onClick={() => setActiveTab(t.id)}
              className={folderTabClass(activeTab === t.id, "rose")}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badge !== undefined && (
                <span className="rounded-md bg-slate-950/80 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">{t.badge}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Tab 1: 120-180 Simulator */}
        {activeTab === "exam" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {!attempt || (attempt.status === "completed" && !review && !attempt.next_question) ? (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">Post-2024 LSAT Mission Trainer</div>
                      <h2 className="mt-1 text-xl font-bold text-white">Launch 5-Choice LSAT Diagnostic or Section Drill</h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Use right-click / strike buttons to eliminate wrong answers, score on 120–180 scale, and jump directly to Logic/Law Lore remediation.
                      </p>
                    </div>
                    {attempt?.status === "completed" && (
                      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs">
                        <div className="text-emerald-300 font-bold">Last Session Complete</div>
                        <div className="text-white text-base font-bold">
                          {attempt.scaled_score} ({attempt.correct_count}/{attempt.target_questions} · {attempt.band})
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                    <button
                      type="button"
                      onClick={() => handleStartExam("full_mix")}
                      className="rounded-xl border border-rose-500/45 bg-rose-500/15 p-4 text-left hover:bg-rose-500/25 transition"
                    >
                      <div className="flex items-center justify-between font-bold text-white">
                        <span>Full 3-Section Mix (12 Q)</span>
                        <Play className="h-4 w-4 text-rose-300" />
                      </div>
                      <p className="mt-1 text-slate-300">Mixed Assumptions, Formal Chains &amp; RC Inference items scored 120–180.</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartExam("lr_drill", "lr_assumptions")}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-left hover:border-rose-500/40 transition"
                    >
                      <div className="font-bold text-white">LR Assumptions &amp; Flaws (6 Q)</div>
                      <p className="mt-1 text-slate-400">Necessary/Sufficient Assumptions, Causal Reversals &amp; Paradoxes.</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartExam("lr_drill", "lr_formal")}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-left hover:border-rose-500/40 transition"
                    >
                      <div className="font-bold text-white">LR Formal &amp; Quantifiers (6 Q)</div>
                      <p className="mt-1 text-slate-400">Contrapositive chains, Parallel Flaws, Quantifiers &amp; Principles.</p>
                    </button>
                  </div>
                </div>
              ) : (
                attempt.next_question && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 font-bold text-rose-200">
                        {attempt.next_question.question_type} · Q{attempt.questions_answered + 1}/{attempt.target_questions}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <ExamPaceTimer
                          questionKey={attempt.next_question.id}
                          targetSeconds={85}
                          paused={Boolean(review)}
                          tone="rose"
                        />
                        <span className="font-mono text-slate-300">Live Score Est: {attempt.scaled_score} ({attempt.band})</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm leading-relaxed text-slate-200">
                      {attempt.next_question.stimulus}
                    </div>

                    <div className="text-sm font-bold text-white">{attempt.next_question.question}</div>

                    <div className="space-y-2 text-xs">
                      {attempt.next_question.options.map((opt, idx) => {
                        const isElim = Boolean(eliminated[idx]);
                        const isPicked = selectedChoice === idx;
                        const isCorrectChoice = review && review.correct_index === idx;
                        const isWrongPicked = review && review.selected_index === idx && !review.is_correct;
                        return (
                          <div key={idx} className="flex items-stretch gap-2">
                            <button
                              type="button"
                              disabled={Boolean(review)}
                              onClick={() => setSelectedChoice(idx)}
                              className={`flex-1 rounded-xl border px-3.5 py-2.5 text-left transition flex items-start gap-2.5 ${
                                isCorrectChoice
                                  ? "border-emerald-400 bg-emerald-500/20 text-white"
                                  : isWrongPicked
                                  ? "border-rose-500 bg-rose-500/20 text-white"
                                  : isPicked
                                  ? "border-rose-400 bg-rose-500/15 text-white"
                                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                              } ${isElim && !review ? "opacity-40 line-through" : ""}`}
                            >
                              <span className="font-mono font-bold text-rose-300">({LETTERS[idx]})</span>
                              <span>{opt}</span>
                            </button>
                            {!review && (
                              <button
                                type="button"
                                title="Toggle strikethrough elimination"
                                onClick={() => setEliminated((p) => ({ ...p, [idx]: !p[idx] }))}
                                className={`rounded-xl border px-2.5 text-[11px] font-mono ${
                                  isElim ? "border-amber-500/50 bg-amber-500/15 text-amber-300" : "border-slate-800 bg-slate-950 text-slate-500 hover:text-slate-200"
                                }`}
                              >
                                {isElim ? "Undo" : "Strike"}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {!review ? (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={selectedChoice === null}
                          onClick={handleSubmitAnswer}
                          className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-40"
                        >
                          Confirm Answer
                        </button>
                      </div>
                    ) : (
                      <div className={`rounded-xl border p-4 text-xs space-y-2 ${review.is_correct ? "border-emerald-500/40 bg-emerald-500/10" : "border-rose-500/40 bg-rose-500/10"}`}>
                        <div className="flex items-center justify-between font-bold text-white">
                          <span className="inline-flex items-center gap-1.5">
                            {review.is_correct ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
                            {review.is_correct ? "Correct Reasoning!" : `Missed — Correct Answer: (${LETTERS[review.correct_index]})`}
                          </span>
                          <button
                            type="button"
                            onClick={() => launchFactory(review.linked_factory, false, review.linked_tab)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-slate-950 px-2.5 py-1 text-[11px] text-emerald-300 hover:text-white"
                          >
                            Review in {review.linked_factory} Lore <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-slate-200">{review.explanation}</p>
                        <p className="text-amber-300">
                          <strong>Trap Diagnostic:</strong> {review.trap_note}
                        </p>
                        <ExamReviewBridges
                          questionId={attempt.next_question.id}
                          conceptTitle={`LSAT ${attempt.next_question.question_type}`}
                          frontPrompt={attempt.next_question.question}
                          backExplanation={review.explanation}
                          hint={review.trap_note}
                          targetFactoryId={review.linked_factory || "logic"}
                          unitId="lsat-missed"
                          practiceTab={review.linked_factory ? "drills" : "recall"}
                          launchFactory={launchFactory}
                        />
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={handleNextQuestion}
                            className="rounded-lg bg-white px-3.5 py-1.5 font-bold text-slate-950 hover:bg-slate-200"
                          >
                            {bufferedNext?.next_question ? "Next Question →" : "Finish Session →"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>

            {/* Right Readiness Panel */}
            <div className="space-y-4 lg:col-span-4">
              {readiness && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase tracking-wider text-rose-300">Readiness Radar</span>
                    <span className="rounded-lg border border-rose-500/35 bg-rose-500/15 px-2 py-0.5 font-mono font-bold text-rose-200">
                      {readiness.overall_scaled} / 180
                    </span>
                  </div>
                  <div className="text-slate-300">
                    Band: <strong className="text-white">{readiness.band}</strong> (~{readiness.percentile}%ile)
                  </div>
                  <div className="space-y-2">
                    {Object.values(readiness.sections).map((sec) => (
                      <div key={sec.id} className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                        <div className="flex justify-between font-semibold text-white">
                          <span>{sec.code}</span>
                          <span className="font-mono text-rose-300">{sec.scaled_score}</span>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-400">
                          {sec.answered > 0 ? `${sec.correct}/${sec.answered} (${sec.accuracy_pct}%)` : "Not drilled yet"}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-slate-800">
                    <div className="mb-2 font-bold text-emerald-300 inline-flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" /> Linked CogWorks Lore Mastery
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {readiness.lore_foundations.map((lf) => (
                        <button
                          key={lf.factory_id}
                          type="button"
                          onClick={() => launchFactory(lf.factory_id)}
                          className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-left hover:border-emerald-500/40"
                        >
                          <div className="font-semibold text-white capitalize">{lf.factory_id}</div>
                          <div className="text-[10px] text-slate-400">{lf.mastered_cards}/{lf.total_cards} SRS</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: RC Passages */}
        {activeTab === "rc" && curriculum && activePassage && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {curriculum.rc_passages.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePassageIdx(idx);
                    setRcAnswers({});
                    setRcResult(null);
                  }}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                    activePassageIdx === idx ? "border border-rose-400/50 bg-rose-500/20 text-white" : "border border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3 lg:col-span-6">
                <div className="text-xs font-bold text-rose-300">Click any paragraph to highlight key claims &amp; pivots:</div>
                {activePassage.paragraphs.map((para, i) => {
                  const k = `${activePassage.id}-${i}`;
                  const active = Boolean(highlights[k]);
                  return (
                    <p
                      key={k}
                      onClick={() => setHighlights((h) => ({ ...h, [k]: !h[k] }))}
                      className={`cursor-pointer rounded-xl border p-3.5 text-xs leading-relaxed transition ${
                        active ? "border-amber-400/50 bg-amber-500/15 text-white" : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      {para}
                    </p>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-6 text-xs">
                {activePassage.questions.map((q, qi) => (
                  <div key={q.id} className="space-y-2 border-b border-slate-800 pb-3">
                    <div className="font-bold text-white">{qi + 1}. {q.prompt}</div>
                    {q.options.map((opt, oi) => (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => setRcAnswers((prev) => ({ ...prev, [qi]: oi }))}
                        className={`block w-full rounded-lg border px-3 py-2 text-left ${
                          rcAnswers[qi] === oi ? "border-rose-400 bg-rose-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                        }`}
                      >
                        <strong className="text-rose-300">({LETTERS[oi]})</strong> {opt}
                      </button>
                    ))}
                    {rcResult?.results[qi] && (
                      <div className={`rounded-lg p-2 ${rcResult.results[qi].is_correct ? "bg-emerald-500/15 text-emerald-200" : "bg-rose-500/15 text-rose-200"}`}>
                        {rcResult.results[qi].is_correct ? "✓ Correct! " : `✗ Correct is (${LETTERS[rcResult.results[qi].correct_index]}). `}
                        {rcResult.results[qi].explanation}
                      </div>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={async () => {
                    const ansList = activePassage.questions.map((_, idx) => rcAnswers[idx] ?? -1);
                    const graded = await cogworksApi.checkLsatRc(activePassage.id, ansList);
                    setRcResult(graded);
                  }}
                  className="rounded-xl bg-rose-500 px-4 py-2 font-bold text-white hover:bg-rose-400"
                >
                  Check RC Passage ({rcResult ? `${rcResult.correct_count}/${rcResult.total}` : "Grade"})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Logic Labs (Conditionals & Negation Test) */}
        {activeTab === "labs" && curriculum && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Conditional Contrapositive Chain Workbench */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 text-xs">
              <div>
                <h3 className="text-base font-bold text-white">Formal Conditional Chain &amp; Contrapositive Lab</h3>
                <p className="text-slate-400">Select a legal rule stimulus and verify valid contrapositive deductions vs Mistaken Reversal traps.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {curriculum.conditional_presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setCondPresetId(p.id)}
                    className={`rounded-lg px-2.5 py-1 font-semibold ${
                      condPresetId === p.id ? "border border-rose-400/50 bg-rose-500/20 text-white" : "border border-slate-800 bg-slate-950 text-slate-400"
                    }`}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
              {condRes && (
                <>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1 text-slate-200">
                    {condRes.statements.map((st) => (
                      <div key={st}>{st}</div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 font-mono text-rose-200">
                    {condRes.chain_formula}
                  </div>
                  <div className="space-y-1.5">
                    {condRes.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => cogworksApi.runLsatConditionals(condPresetId, opt.id).then(setCondRes)}
                        className={`block w-full rounded-xl border px-3 py-2 text-left ${
                          condRes.chosen_deduction === opt.id ? "border-rose-400 bg-rose-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className={`rounded-xl p-3 ${condRes.is_valid ? "bg-emerald-500/15 text-emerald-200" : "bg-amber-500/15 text-amber-200"}`}>
                    {condRes.insight}
                  </div>
                </>
              )}
            </div>

            {/* Necessary Assumption Negation Test */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 text-xs">
              <div>
                <h3 className="text-base font-bold text-white">Necessary Assumption Negation-Test Arena</h3>
                <p className="text-slate-400">Pick the assumption whose logical negation shatters the stimulus conclusion completely.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {curriculum.negation_cases.map((nc) => (
                  <button
                    key={nc.id}
                    type="button"
                    onClick={() => setNegCaseId(nc.id)}
                    className={`rounded-lg px-2.5 py-1 font-semibold ${
                      negCaseId === nc.id ? "border border-amber-400/50 bg-amber-500/20 text-white" : "border border-slate-800 bg-slate-950 text-slate-400"
                    }`}
                  >
                    {nc.title}
                  </button>
                ))}
              </div>
              {negRes && (
                <>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-200">{negRes.stimulus}</div>
                  <div className="space-y-1.5">
                    {negRes.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => cogworksApi.runLsatNegation(negCaseId, idx).then(setNegRes)}
                        className={`block w-full rounded-xl border px-3 py-2 text-left ${
                          negRes.selected_index === idx ? "border-amber-400 bg-amber-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <div className={`rounded-xl border p-3 ${negRes.is_correct ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200" : "border-rose-500/40 bg-rose-500/15 text-rose-200"}`}>
                    <div className="font-bold inline-flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {negRes.is_correct ? "Conclusion Destroyed (True Necessary Assumption)" : "Conclusion Survived Negation"}
                    </div>
                    <p className="mt-1">{negRes.negated_effect}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Strategy Codex */}
        {activeTab === "codex" && (
          <LoreCodexTab
            factoryId="lsat"
            factoryName={factory.name}
            factoryAccent={factory.accent_color || "#e11d48"}
            chapters={LSAT_CODEX_CHAPTERS}
            onNavigate={handleNavigateAction}
            onStartDemo={() => setActiveTab("labs")}
            onAskTutor={handleAskCoach}
          />
        )}

        {/* Tab 5: 24 Flashcards & Coach */}
        {activeTab === "recall" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SrsDeckPanel
                factoryId="lsat"
                units={(curriculum?.sections || []).map((s) => ({ id: s.id, code: s.code, title: s.title }))}
                selectedUnitId={srsSecFilter}
                onSelectUnit={setSrsSecFilter}
                onSummaryChange={refreshData}
              />
            </div>
            <div className="lg:col-span-5">
              <SocraticTutorPanel
                factoryId="lsat"
                contextKey="lsat-strategy-coach"
                topic={tutorTopic}
                contextText="LSAT Logical Reasoning & Reading Comprehension (120–180): Necessary vs Sufficient Assumptions, Negation Test, Contrapositives, De Morgan, Quantifiers (Some/Most/All) & Comparative Passages."
                pendingPrompt={pendingPrompt}
                onConsumedPrompt={() => setPendingPrompt("")}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
