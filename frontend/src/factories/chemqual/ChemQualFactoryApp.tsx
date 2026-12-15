import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  BookMarked,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FlaskConical,
  Layers,
  MessageSquare,
  Sparkles,
  XCircle,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { CHEMQUAL_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
import { LoreCodexTab } from "../../core/components/LoreCodexTab";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { SrsDeckPanel } from "../../core/components/SrsDeckPanel";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import type {
  ChemQualChalkResult,
  ChemQualCurriculum,
  ChemQualExamAttempt,
  ChemQualOralResult,
  ChemQualReadinessResponse,
  FactoryInfo,
} from "../../core/types";
import { CHEMQUAL_CODEX_CHAPTERS, type ChemQualLabAction } from "./chemqualCodex";

type ChemQualTab = "exam" | "oral" | "chalk" | "codex" | "recall";
const VALID_TABS: ChemQualTab[] = ["exam", "oral", "chalk", "codex", "recall"];
const TAB_LABELS: Record<ChemQualTab, string> = {
  exam: "Qual Simulator",
  oral: "Oral Committee",
  chalk: "Chalk Talks",
  codex: "Strategy Codex",
  recall: "24 Cards & Coach",
};

const LETTERS = ["A", "B", "C", "D"];

export function ChemQualFactoryApp({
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
  const [curriculum, setCurriculum] = useState<ChemQualCurriculum | null>(null);
  const [readiness, setReadiness] = useState<ChemQualReadinessResponse | null>(null);
  const [activeTab, setActiveTab] = useFactoryTab<ChemQualTab>({
    factoryId: "chemqual",
    validTabs: VALID_TABS,
    defaultTab: "exam",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });

  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  // Simulator state
  const [track, setTrack] = useState("broad_core");
  const [attempt, setAttempt] = useState<ChemQualExamAttempt | null>(null);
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
  const [bufferedNext, setBufferedNext] = useState<ChemQualExamAttempt | null>(null);

  // Oral defense state
  const [oralCaseId, setOralCaseId] = useState("oral_suzuki_cat");
  const [oralResponse, setOralResponse] = useState("");
  const [useAiOral, setUseAiOral] = useState(false);
  const [oralBusy, setOralBusy] = useState(false);
  const [oralResult, setOralResult] = useState<ChemQualOralResult | null>(null);

  // Chalk talk state
  const [chalkFilter, setChalkFilter] = useState("ALL");
  const [chalkResults, setChalkResults] = useState<Record<string, ChemQualChalkResult>>({});

  // SRS & Coach state
  const [srsUnitFilter, setSrsUnitFilter] = useState("ALL");
  const [tutorTopic, setTutorTopic] = useState("Chem PhD Qualifying Exam Defense");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const refreshData = useCallback(() => {
    Promise.all([cogworksApi.getChemQualCurriculum(), cogworksApi.getChemQualReadiness()])
      .then(([curr, rd]) => {
        setCurriculum(curr);
        setReadiness(rd);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleStartExam = useCallback(
    async (trackId: string, divFilter: string) => {
      setTrack(trackId);
      setSelectedChoice(null);
      setEliminated({});
      setReview(null);
      setBufferedNext(null);
      try {
        const res = await cogworksApi.startChemQualExam({
          track: trackId,
          division_filter: divFilter,
          target_questions: divFilter ? 6 : 8,
        });
        setAttempt(res);
      } catch {
        // ignore
      }
    },
    []
  );

  const handleSubmitAnswer = async () => {
    if (!attempt?.next_question || selectedChoice === null) return;
    try {
      const res = await cogworksApi.answerChemQualQuestion(attempt.id, {
        question_id: attempt.next_question.id,
        selected_index: selectedChoice,
      });
      setReview(res.review);
      setBufferedNext(res.attempt);
      refreshData();
    } catch {
      // ignore
    }
  };

  const handleAdvanceQuestion = () => {
    if (!bufferedNext) return;
    setAttempt(bufferedNext);
    setBufferedNext(null);
    setSelectedChoice(null);
    setEliminated({});
    setReview(null);
  };

  const handleEvaluateOral = async () => {
    setOralBusy(true);
    try {
      const res = await cogworksApi.evaluateChemQualOral({
        case_id: oralCaseId,
        response_text: oralResponse,
        use_ai: useAiOral,
      });
      setOralResult(res);
    } finally {
      setOralBusy(false);
    }
  };

  const handleChalkSubmit = async (drillId: string, idx: number) => {
    try {
      const res = await cogworksApi.checkChemQualChalkTalk({ drill_id: drillId, selected_index: idx });
      setChalkResults((prev) => ({ ...prev, [drillId]: res }));
    } catch {
      // ignore
    }
  };

  const handleNavigateAction = useCallback(
    (act: ChemQualLabAction) => {
      if (act.oralCaseId) setOralCaseId(act.oralCaseId);
      if (act.tab === "exam" && act.track) {
        void handleStartExam(act.track, act.divisionFilter || "");
      }
      if (act.tab && VALID_TABS.includes(act.tab)) setActiveTab(act.tab);
    },
    [handleStartExam, setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, CHEMQUAL_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = CHEMQUAL_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as ChemQualTab)) setActiveTab(tab as ChemQualTab);
    },
    [setActiveTab]
  );

  const activeQ = attempt?.next_question;
  const activeOral = curriculum?.oral_cases.find((c) => c.id === oralCaseId) || curriculum?.oral_cases[0];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => {
          setTourActive(true);
          handleTourStep(0);
        }}
        onOpenAiSettings={onOpenAiSettings}
      />

      <main className="mx-auto max-w-[1680px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">
        {tourActive && (
          <GuidedTour stepIndex={tourIndex} steps={CHEMQUAL_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {/* Mission Control Hero + Inkwell Chem PhD Rubrics Shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-500/30 bg-gradient-to-r from-orange-950/35 via-slate-900 to-slate-900 p-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
              <FlaskConical className="h-4 w-4" />
              <span>Mission Studio · Chemistry PhD Qualifying Exams &amp; Oral Candidacy</span>
            </div>
            <h1 className="text-xl font-bold text-white sm:text-2xl">{factory.name}</h1>
            <p className="text-xs text-slate-300">
              Train written cumulative/track exams across all 4 chemistry divisions, rehearse 2nd-year oral committee defenses, and polish JACS/GRFP proposals.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {readiness && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2 text-xs">
                <div className="text-[10px] uppercase text-slate-400">Latest Standing · Cards Due: {readiness.srs_due}/{readiness.srs_total}</div>
                <div className="font-bold text-orange-300">
                  {readiness.latest_band} ({readiness.latest_score_pct.toFixed(0)}%)
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => launchFactory("inkwell", false, "grader")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-400/50 bg-orange-500/15 px-3.5 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-500/25"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              Open Inkwell Chem PhD Rubrics
            </button>
          </div>
        </div>

        {/* Navigation Strip */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "exam", label: "Written Qual Simulator", icon: <ClipboardCheck className="h-4 w-4" /> },
              { id: "oral", label: "2nd-Year Oral Defense", icon: <MessageSquare className="h-4 w-4" /> },
              { id: "chalk", label: "Chalk-Talk Drills", icon: <Sparkles className="h-4 w-4" /> },
              { id: "codex", label: "Qual Strategy Codex", icon: <BookMarked className="h-4 w-4" /> },
              { id: "recall", label: "24 Cards & Coach", icon: <Layers className="h-4 w-4" /> },
            ] as { id: ChemQualTab; label: string; icon: JSX.Element }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === t.id
                  ? "border-orange-400 bg-orange-500/20 text-orange-100"
                  : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Pick-Your-Track Written Qual Simulator */}
        {activeTab === "exam" && curriculum && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {curriculum.tracks.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => handleStartExam(tr.id, tr.division)}
                  className={`rounded-2xl border p-3 text-left text-xs transition ${
                    attempt && track === tr.id
                      ? "border-orange-400 bg-orange-950/35 text-white"
                      : "border-slate-800 bg-slate-900/80 text-slate-200 hover:border-orange-500/40"
                  }`}
                >
                  <div className="font-bold text-orange-300">{tr.label}</div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    Click to start {tr.division ? "6-question focused track" : "8-question cumulative qual"}
                  </div>
                </button>
              ))}
            </div>

            {readiness && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(readiness.divisions).map(([divId, dv]) => (
                  <div key={divId} className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">{dv.division_title}</span>
                      <span className="text-orange-300 font-mono">{dv.mastery_pct.toFixed(0)}% SRS</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => launchFactory(dv.factory_id, false, dv.default_tab)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200"
                    >
                      Open {dv.factory_id.toUpperCase()} Lore Studio <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {attempt && activeQ && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-lg border border-orange-500/40 bg-orange-500/15 px-2.5 py-1 font-bold text-orange-200">
                    Question {attempt.questions_answered + 1} / {attempt.target_questions} · {activeQ.topic}
                  </span>
                  <span className="font-mono text-slate-300">
                    Score: {attempt.correct_count}/{attempt.questions_answered} ({attempt.band})
                  </span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-white">{activeQ.stem}</p>
                <div className="space-y-2">
                  {activeQ.options.map((opt, idx) => {
                    const isPicked = selectedChoice === idx;
                    const isElim = Boolean(eliminated[idx]);
                    const isCorr = review && review.correct_index === idx;
                    const isWrong = review && review.selected_index === idx && !review.is_correct;
                    return (
                      <div key={idx} className="flex items-stretch gap-2">
                        <button
                          type="button"
                          disabled={Boolean(review)}
                          onClick={() => setSelectedChoice(idx)}
                          className={`flex-1 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                            isCorr
                              ? "border-emerald-400 bg-emerald-950/50 text-emerald-100"
                              : isWrong
                              ? "border-rose-400 bg-rose-950/50 text-rose-100"
                              : isPicked
                              ? "border-orange-400 bg-orange-500/20 text-white"
                              : "border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-500"
                          } ${isElim ? "line-through opacity-45" : ""}`}
                        >
                          <span className="mr-2 font-mono font-bold text-orange-300">{LETTERS[idx]}.</span>
                          {opt}
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(review)}
                          onClick={() => setEliminated((p) => ({ ...p, [idx]: !p[idx] }))}
                          title="Cross out distractor"
                          className="rounded-xl border border-slate-800 bg-slate-950 px-2.5 text-[11px] text-slate-400 hover:text-white"
                        >
                          Strike
                        </button>
                      </div>
                    );
                  })}
                </div>

                {!review ? (
                  <button
                    type="button"
                    disabled={selectedChoice === null}
                    onClick={handleSubmitAnswer}
                    className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-orange-400 disabled:opacity-40"
                  >
                    Submit Qualifying Answer
                  </button>
                ) : (
                  <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 font-bold ${review.is_correct ? "text-emerald-300" : "text-rose-300"}`}>
                        {review.is_correct ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                        {review.is_correct ? "Qual Point Earned!" : "Missed — Inspect Trap Note"}
                      </span>
                      <button
                        type="button"
                        onClick={() => launchFactory(review.linked_factory, false, review.linked_tab)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-semibold text-cyan-200"
                      >
                        Verify in {review.linked_factory.toUpperCase()} Lab <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="text-amber-200"><strong>Qual Trap:</strong> {review.trap_note}</div>
                    <div className="text-slate-200">{review.explanation}</div>
                    <button
                      type="button"
                      onClick={handleAdvanceQuestion}
                      className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      {bufferedNext?.next_question ? "Next Qualifying Question" : "Finish Exam"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {attempt && !activeQ && (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-5 text-sm space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-300">
                  <Award className="h-5 w-5" />
                  <span>Exam Complete: {attempt.band} ({attempt.correct_count}/{attempt.target_questions} · {attempt.score_pct}%)</span>
                </div>
                <p className="text-xs text-slate-300">Pick another track above to drill a different division or start a fresh cumulative exam.</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: 2nd-Year Oral Committee Defense Arena */}
        {activeTab === "oral" && curriculum && activeOral && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="min-w-0 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5">
              <div className="text-xs font-bold uppercase tracking-wider text-orange-300">Committee Defense Scenarios</div>
              <div className="space-y-1.5">
                {curriculum.oral_cases.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setOralCaseId(c.id);
                      setOralResult(null);
                    }}
                    className={`w-full rounded-xl border p-2.5 text-left text-xs font-medium transition ${
                      oralCaseId === c.id
                        ? "border-orange-400 bg-orange-950/40 text-white"
                        : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-2">
                <div className="font-bold text-amber-300">Committee Prompt:</div>
                <p className="text-slate-200">{activeOral.committee_prompt}</p>
                <div className="pt-1 font-bold text-cyan-300">Expected Adversarial Follow-Ups:</div>
                {activeOral.adversarial_followups.map((f) => (
                  <div key={f} className="text-[11px] text-slate-300">• {f}</div>
                ))}
              </div>
            </div>

            <div className="min-w-0 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">Your Whiteboard / Oral Defense Transcript</span>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                  <input type="checkbox" checked={useAiOral} onChange={(e) => setUseAiOral(e.target.checked)} className="accent-orange-400" />
                  Include On-Demand AI Professor Follow-Up
                </label>
              </div>
              <textarea
                rows={7}
                value={oralResponse}
                onChange={(e) => setOralResponse(e.target.value)}
                placeholder="State your decisive experimental control (e.g. Hg(0) drop test, Maitlis filtration, KIE, HMBC, or Grubbs G with suspect point retained) and falsification criteria..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder:text-slate-500"
              />
              <button
                type="button"
                disabled={oralBusy || !oralResponse.trim()}
                onClick={handleEvaluateOral}
                className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-orange-400 disabled:opacity-40"
              >
                {oralBusy ? "Scoring Committee Rubric..." : "Defend Before Committee"}
              </button>

              {oralResult && (
                <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-orange-300">
                      {oralResult.band} · {oralResult.score_100}/100 ({oralResult.word_count} words)
                    </span>
                    <button
                      type="button"
                      onClick={() => launchFactory(oralResult.linked_factory, false, oralResult.linked_tab)}
                      className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 font-semibold"
                    >
                      Test Concept in {oralResult.linked_factory.toUpperCase()} Lab <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="text-slate-200">{oralResult.committee_feedback}</div>
                  {oralResult.pillars_covered.length > 0 && (
                    <div className="text-emerald-300"><strong>Pillars Hit:</strong> {oralResult.pillars_covered.join(" · ")}</div>
                  )}
                  {oralResult.pillars_missed.length > 0 && (
                    <div className="text-amber-300"><strong>Missing Controls:</strong> {oralResult.pillars_missed.join(" · ")}</div>
                  )}
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-cyan-100">
                    <strong>Next Committee Pushback:</strong> {oralResult.professor_followup}
                  </div>
                  {oralResult.ai_committee_note && (
                    <div className="rounded-lg border border-purple-500/40 bg-purple-950/30 p-2.5 text-purple-100">
                      <strong>AI Chair Note:</strong> {oralResult.ai_committee_note}
                    </div>
                  )}
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-2.5 text-emerald-100">
                    <strong>Model Committee-Pass Defense:</strong> {oralResult.model_defense}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Rapid Chalk-Talk Drills */}
        {activeTab === "chalk" && curriculum && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[{ id: "ALL", label: "All Divisions (8)" }, ...curriculum.divisions.map((d) => ({ id: d.id, label: d.title }))].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setChalkFilter(f.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    chalkFilter === f.id ? "border-orange-400 bg-orange-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {curriculum.chalk_talks
                .filter((ct) => chalkFilter === "ALL" || ct.division === chalkFilter)
                .map((ct) => {
                  const res = chalkResults[ct.id];
                  return (
                    <div key={ct.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 text-xs">
                      <div className="font-bold text-orange-300">{ct.title}</div>
                      <p className="text-slate-100">{ct.prompt}</p>
                      <div className="space-y-1.5">
                        {ct.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleChalkSubmit(ct.id, idx)}
                            className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                              res && res.correct_index === idx
                                ? "border-emerald-400 bg-emerald-950/40 text-emerald-100"
                                : "border-slate-700 bg-slate-950 text-slate-200 hover:border-orange-400"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {res && (
                        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                          <div className={`font-bold ${res.is_correct ? "text-emerald-300" : "text-rose-300"}`}>
                            {res.is_correct ? "Chalkboard Check Passed" : "Review Chalkboard Steps"}
                          </div>
                          {res.chalkboard_steps.map((s) => (
                            <div key={s} className="text-slate-300">• {s}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Tab 4: Strategy Codex */}
        {activeTab === "codex" && (
          <LoreCodexTab
            factoryId="chemqual"
            factoryName={factory.name}
            factoryAccent={factory.accent_color || "#f97316"}
            chapters={CHEMQUAL_CODEX_CHAPTERS}
            onNavigate={handleNavigateAction}
            onStartDemo={() => setActiveTab("oral")}
            onAskTutor={(topic, prompt) => {
              setTutorTopic(topic);
              setPendingPrompt(prompt);
              setActiveTab("recall");
            }}
          />
        )}

        {/* Tab 5: 24 Cards & Coach */}
        {activeTab === "recall" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <SrsDeckPanel
                factoryId="chemqual"
                units={(curriculum?.divisions || []).map((d) => ({ id: d.id, code: d.code, title: d.title }))}
                selectedUnitId={srsUnitFilter}
                onSelectUnit={setSrsUnitFilter}
                onSummaryChange={refreshData}
              />
            </div>
            <div className="min-w-0 lg:col-span-5">
              <SocraticTutorPanel
                factoryId="chemqual"
                contextKey="chemqual-committee-coach"
                topic={tutorTopic}
                contextText="Chemistry PhD Qualifying Exams & 2nd-Year Oral Defense: Hammett LFER sigma+/sigma-, Woodward-Hoffmann pericyclics, Curtin-Hammett KIEs, Statistical Mechanics & Marcus Inverted Region, Crystal Field & 18-Electron Organometallic Catalysis, 2D NMR/HRMS/CV/Van Deemter."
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
