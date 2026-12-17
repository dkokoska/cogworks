import { useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Compass,
  Play,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
  XCircle,
} from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { ExamPaceTimer, ExamReviewBridges } from "../../../core/components/ExamStudyTools";
import { useNavigation } from "../../../core/navigation";
import type {
  CisspAiScenarioResult,
  CisspCatAnswerResponse,
  CisspCatAttempt,
  CisspCurriculum,
  CisspReadinessResponse,
} from "../../../core/types";

export function CatExamTab({
  curriculum,
  readiness,
  initialDomainFilter,
  onClearInitialDomain,
  onSessionChanged,
  onAskCoach,
}: {
  curriculum: CisspCurriculum;
  readiness: CisspReadinessResponse | null;
  initialDomainFilter?: string;
  onClearInitialDomain?: () => void;
  onSessionChanged: () => void;
  onAskCoach: (topic: string, prompt: string, contextText: string) => void;
}) {
  const { launchFactory } = useNavigation();
  const [mode, setMode] = useState<"cat_quick" | "cat_full" | "domain_drill">(
    initialDomainFilter ? "domain_drill" : "cat_quick"
  );
  const [domainFilter, setDomainFilter] = useState(initialDomainFilter || "d1-risk");
  const [strictNoBacktrack, setStrictNoBacktrack] = useState(true);
  const [immediateReview, setImmediateReview] = useState(true);

  const [activeAttempt, setActiveAttempt] = useState<CisspCatAttempt | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [lastReview, setLastReview] = useState<CisspCatAnswerResponse["review"] | null>(null);
  const [lastReviewedQ, setLastReviewedQ] = useState<{ id: string; stem: string; domainTitle: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  // AI Fresh Scenario Generator
  const [aiDomain, setAiDomain] = useState(initialDomainFilter || "d1-risk");
  const [aiDifficulty, setAiDifficulty] = useState("hard");
  const [aiScenario, setAiScenario] = useState<CisspAiScenarioResult | null>(null);
  const [aiSelected, setAiSelected] = useState<number | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);

  const handleStart = async (overrideMode?: "cat_quick" | "cat_full" | "domain_drill", overrideDomain?: string) => {
    const useMode = overrideMode || mode;
    const useDomain = overrideDomain || domainFilter;
    setStarting(true);
    setError("");
    setLastReview(null);
    setLastReviewedQ(null);
    setSelectedIndex(null);
    if (overrideMode) setMode(overrideMode);
    if (overrideDomain) setDomainFilter(overrideDomain);
    if (onClearInitialDomain) onClearInitialDomain();
    try {
      const att = await cogworksApi.startCisspCat({
        mode: useMode,
        domain_filter: useMode === "domain_drill" ? useDomain : "",
        strict_no_backtrack: strictNoBacktrack,
      });
      setActiveAttempt(att);
      onSessionChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!activeAttempt?.next_question || selectedIndex === null || submitting) return;
    const answeredQ = {
      id: activeAttempt.next_question.id,
      stem: activeAttempt.next_question.stem,
      domainTitle: activeAttempt.next_question.domain_title,
    };
    setSubmitting(true);
    setError("");
    try {
      const res = await cogworksApi.answerCisspCat(activeAttempt.id, {
        question_id: answeredQ.id,
        selected_index: selectedIndex,
      });
      setActiveAttempt(res.attempt);
      setLastReview(res.review);
      setLastReviewedQ(answeredQ);
      setSelectedIndex(null);
      onSessionChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinishEarly = async () => {
    if (!activeAttempt || activeAttempt.status !== "active") return;
    setSubmitting(true);
    try {
      const finished = await cogworksApi.finishCisspCat(activeAttempt.id);
      setActiveAttempt(finished);
      onSessionChanged();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAttempt = async (id: number) => {
    await cogworksApi.deleteCisspCat(id);
    if (activeAttempt?.id === id) {
      setActiveAttempt(null);
      setLastReview(null);
    }
    onSessionChanged();
  };

  const handleGenerateAiScenario = async () => {
    setAiGenerating(true);
    setAiSelected(null);
    try {
      const res = await cogworksApi.generateCisspAiScenario({ domain_id: aiDomain, difficulty: aiDifficulty });
      setAiScenario(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAiGenerating(false);
    }
  };

  const scorePct = readiness ? Math.min(100, Math.round((readiness.readiness_score / 1000) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* Top Grid: 8-Domain Readiness Radar + CAT Launcher */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Readiness Radar */}
        <div className="order-2 lg:order-1 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                8-Domain Readiness Radar
              </div>
              <h2 className="text-lg font-bold text-white">ISC2 Blueprint Weight vs Your Accuracy</h2>
            </div>
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-right">
              <div className="text-[10px] uppercase text-amber-200/80">Estimated Scale</div>
              <div className="text-xl font-extrabold text-amber-300">
                {readiness && readiness.readiness_score > 0 ? `${readiness.readiness_score} / 1000` : "No CAT Runs"}
              </div>
              <div className="text-[10px] text-slate-400">Pass Bar: 700 / 1000</div>
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-950 relative border border-slate-800">
            <div
              className={`h-full transition-all ${
                (readiness?.readiness_score || 0) >= 700 ? "bg-emerald-500" : "bg-amber-500"
              }`}
              style={{ width: `${scorePct}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white/80"
              style={{ left: "70%" }}
              title="700 / 1000 ISC2 Passing Threshold"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(readiness?.domains || curriculum.domains.map((d) => ({
              domain_id: d.id,
              code: d.code,
              number: d.number,
              title: d.title,
              weight_pct: d.weight_pct,
              accent: d.accent,
              answered: 0,
              correct: 0,
              accuracy_pct: null,
              srs_mastered: 0,
              srs_total: 4,
              readiness_pct: 0,
            }))).map((dom) => (
              <div
                key={dom.domain_id}
                className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white truncate" title={dom.title}>
                    D{dom.number}: {dom.title}
                  </span>
                  <span className="shrink-0 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
                    {dom.weight_pct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, dom.readiness_pct)}%`, backgroundColor: dom.accent }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    {dom.answered > 0
                      ? `${dom.correct}/${dom.answered} (${dom.accuracy_pct}%)`
                      : "Untested in CAT"}
                    {" · "}Cards {dom.srs_mastered}/{dom.srs_total}
                  </span>
                  <button
                    onClick={() => handleStart("domain_drill", dom.domain_id)}
                    className="inline-flex min-h-[36px] items-center rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
                  >
                    Drill →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {readiness && readiness.weakest_domains.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs">
              <span className="font-semibold text-amber-300">Priority Next Study:</span>
              {readiness.weakest_domains.map((w) => (
                <button
                  key={w.domain_id}
                  onClick={() => handleStart("domain_drill", w.domain_id)}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
                >
                  D{w.number} ({w.weight_pct}%): {w.readiness_pct}%
                </button>
              ))}
            </div>
          )}
        </div>

        {/* CAT Simulator Launcher */}
        <div className="order-1 lg:order-2 rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5 lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-amber-400" />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Rasch-Adaptive CAT Engine
              </div>
              <h2 className="text-lg font-bold text-white">Launch Practice Exam</h2>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { id: "cat_quick", label: "Quick CAT", sub: "12–20 Q" },
              { id: "cat_full", label: "Full CAT", sub: "24–40 Q" },
              { id: "domain_drill", label: "Domain Drill", sub: "6 Focused Q" },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id as any)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  mode === m.id
                    ? "border-amber-400 bg-amber-500/15 text-amber-100"
                    : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="font-semibold">{m.label}</div>
                <div className="text-[10px] text-slate-400">{m.sub}</div>
              </button>
            ))}
          </div>

          {mode === "domain_drill" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">Target ISC2 Domain</label>
              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                {curriculum.domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} ({d.weight_pct}%): {d.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={strictNoBacktrack}
                onChange={(e) => setStrictNoBacktrack(e.target.checked)}
                className="accent-amber-500"
              />
              <div>
                <div className="font-medium text-slate-200">Strict ISC2 No-Backtrack Mode</div>
                <div className="text-[10px] text-slate-400">Locked forward progression matching real Pearson VUE CAT</div>
              </div>
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={immediateReview}
                onChange={(e) => setImmediateReview(e.target.checked)}
                className="accent-amber-500"
              />
              <div>
                <div className="font-medium text-slate-200">Show Manager Lens & Trap Review After Each Question</div>
                <div className="text-[10px] text-slate-400">Best for learning; uncheck for pure timed exam simulation</div>
              </div>
            </label>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            onClick={() => handleStart()}
            disabled={starting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {starting ? "Starting CAT Session..." : "Start Adaptive CAT Session"}
          </button>

          <p className="text-[11px] leading-relaxed text-slate-400">
            Bank loaded: <strong className="text-slate-200">{curriculum.question_bank_summary.total} curated items</strong> across
            all 8 domains. Correct answers raise item difficulty (θ); misses adapt lower until 95% confidence or max limit.
          </p>
        </div>
      </div>

      {/* Active CAT Runner */}
      {activeAttempt && (
        <div className="rounded-2xl border border-amber-500/40 bg-slate-900 p-5 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200">
                Session #{activeAttempt.id} · {activeAttempt.mode.replace("_", " ").toUpperCase()}
              </span>
              <span className="text-xs text-slate-300">
                Answered: <strong>{activeAttempt.questions_answered}</strong> / {activeAttempt.target_max_q} · Correct:{" "}
                <strong className="text-emerald-300">{activeAttempt.correct_count}</strong>
              </span>
              <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                Est. Score: {activeAttempt.scaled_score} / 1000 (θ = {activeAttempt.theta.toFixed(2)}, SE = {activeAttempt.se_theta})
              </span>
            </div>

            {activeAttempt.status === "active" && (
              <button
                onClick={handleFinishEarly}
                disabled={submitting}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                End & Score Session
              </button>
            )}
          </div>

          {/* Immediate Review Banner */}
          {immediateReview && lastReview && (
            <div
              className={`rounded-xl border p-4 text-xs space-y-2 ${
                lastReview.is_correct
                  ? "border-emerald-500/40 bg-emerald-950/25"
                  : "border-rose-500/40 bg-rose-950/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  {lastReview.is_correct ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-200">Correct — Previous Answer Review</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-400" />
                      <span className="text-rose-200">
                        Missed — Correct Choice Was Option {String.fromCharCode(65 + lastReview.correct_index)}
                      </span>
                    </>
                  )}
                </div>
                <button
                  onClick={() =>
                    onAskCoach(
                      "CISSP CAT Debrief",
                      `Walk me through why option ${String.fromCharCode(65 + lastReview.correct_index)} wins here using the ISC2 Manager Lens.`,
                      `${lastReview.explanation} | Manager Lens: ${lastReview.manager_lens}`
                    )
                  }
                  className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                >
                  Ask CISO Coach →
                </button>
              </div>
              <p className="text-slate-200 leading-relaxed">{lastReview.explanation}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-emerald-500/25 bg-slate-950/70 p-2.5">
                  <div className="font-bold text-emerald-300">Manager Lens</div>
                  <div className="mt-0.5 text-slate-300">{lastReview.manager_lens}</div>
                </div>
                <div className="rounded-lg border border-amber-500/25 bg-slate-950/70 p-2.5">
                  <div className="font-bold text-amber-300">Technician Trap</div>
                  <div className="mt-0.5 text-slate-300">{lastReview.trap_analysis}</div>
                </div>
              </div>
              {lastReviewedQ && (
                <div className="pt-1">
                  <ExamReviewBridges
                    questionId={lastReviewedQ.id}
                    conceptTitle={`CISSP ${lastReviewedQ.domainTitle}`}
                    frontPrompt={lastReviewedQ.stem}
                    backExplanation={`${lastReview.explanation} (Manager Lens: ${lastReview.manager_lens})`}
                    hint={lastReview.trap_analysis}
                    targetFactoryId="cyber"
                    unitId="cissp-missed"
                    practiceTab="drills"
                    launchFactory={launchFactory}
                  />
                </div>
              )}
            </div>
          )}

          {/* Active Question Card */}
          {activeAttempt.status === "active" && activeAttempt.next_question ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-semibold text-cyan-200">
                    {activeAttempt.next_question.domain_code}: {activeAttempt.next_question.domain_title}
                  </span>
                  <span className="rounded-md border border-purple-500/35 bg-purple-500/10 px-2 py-0.5 font-bold text-purple-200">
                    {activeAttempt.next_question.question_type}
                  </span>
                  <span className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 uppercase text-[10px] text-slate-300">
                    Difficulty: {activeAttempt.next_question.difficulty}
                  </span>
                </div>
                <ExamPaceTimer
                  questionKey={activeAttempt.next_question.id}
                  targetSeconds={72}
                  paused={submitting}
                  tone="amber"
                />
              </div>

              <h3 className="text-base font-semibold leading-relaxed text-white">
                {activeAttempt.next_question.stem}
              </h3>

              <div className="space-y-2">
                {activeAttempt.next_question.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedIndex(idx)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                      selectedIndex === idx
                        ? "border-amber-400 bg-amber-500/15 text-white"
                        : "border-slate-800 bg-slate-950/75 text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
                        selectedIndex === idx
                          ? "border-amber-400 bg-amber-400 text-slate-950"
                          : "border-slate-700 bg-slate-900 text-slate-300"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </button>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSubmitAnswer}
                  disabled={selectedIndex === null || submitting}
                  className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
                >
                  {submitting ? "Scoring & Adapting..." : "Confirm & Next Question →"}
                </button>
              </div>
            </div>
          ) : (
            /* Completed CAT Summary */
            <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/80 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Award
                    className={`h-10 w-10 ${
                      activeAttempt.status === "passed" ? "text-emerald-400" : "text-amber-400"
                    }`}
                  />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      CAT Session Complete ({activeAttempt.status.toUpperCase()})
                    </div>
                    <h3 className="text-2xl font-extrabold text-white">
                      {activeAttempt.scaled_score} / 1000{" "}
                      <span
                        className={`ml-2 text-sm font-bold ${
                          activeAttempt.scaled_score >= 700 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        ({activeAttempt.scaled_score >= 700 ? "PASSES 700 BAR" : "BELOW 700 BAR"})
                      </span>
                    </h3>
                  </div>
                </div>
                <div className="text-xs text-slate-300">
                  {activeAttempt.correct_count}/{activeAttempt.questions_answered} correct (
                  {activeAttempt.questions_answered > 0
                    ? Math.round((activeAttempt.correct_count / activeAttempt.questions_answered) * 100)
                    : 0}
                  %)
                </div>
              </div>

              {activeAttempt.history.length > 0 && (
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1 text-xs">
                  {activeAttempt.history.map((h, i) => (
                    <div
                      key={h.question_id}
                      className={`rounded-xl border p-3 ${
                        h.is_correct ? "border-emerald-500/25 bg-emerald-950/15" : "border-rose-500/30 bg-rose-950/15"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold text-white">
                        <span>
                          Q{i + 1} · {h.question_type} · {h.is_correct ? "✓ Correct" : "✗ Missed"}
                        </span>
                        <span className="text-[11px] text-slate-400">{h.domain_id}</span>
                      </div>
                      <p className="mt-1 text-slate-300">{h.stem}</p>
                      <p className="mt-1 text-amber-200/90">
                        <strong>Manager Lens:</strong> {h.manager_lens}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom Grid: AI Scenario Generator + Past Sessions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* AI Scenario Generator */}
        <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/80 p-5 lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Fresh AI CISSP Scenario Generator</h3>
            </div>
            <span className="text-[11px] text-slate-400">Uses Ollama / Gemini 4</span>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <select
              value={aiDomain}
              onChange={(e) => setAiDomain(e.target.value)}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
            >
              {curriculum.domains.map((d) => (
                <option key={d.id} value={d.id}>
                  D{d.number}: {d.title}
                </option>
              ))}
            </select>
            <select
              value={aiDifficulty}
              onChange={(e) => setAiDifficulty(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
            >
              <option value="medium">Medium</option>
              <option value="hard">Hard (Exam Rigor)</option>
            </select>
            <button
              onClick={handleGenerateAiScenario}
              disabled={aiGenerating}
              className="rounded-xl bg-indigo-500 px-3.5 py-2 font-semibold text-white hover:bg-indigo-400 disabled:opacity-50"
            >
              {aiGenerating ? "Generating..." : "Generate Question"}
            </button>
          </div>

          {aiScenario && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5 text-xs space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-indigo-300">
                <span>
                  {aiScenario.domain_code} · {aiScenario.question_type}
                </span>
                <span className="text-slate-500">{aiScenario.model_used}</span>
              </div>
              <p className="text-sm font-medium text-white leading-relaxed">{aiScenario.stem}</p>
              <div className="space-y-1.5">
                {aiScenario.options.map((opt, idx) => {
                  const answered = aiSelected !== null;
                  const isCorrect = idx === aiScenario.correct_index;
                  const isPicked = idx === aiSelected;
                  return (
                    <button
                      key={idx}
                      disabled={answered}
                      onClick={() => setAiSelected(idx)}
                      className={`w-full rounded-lg border p-2 text-left transition ${
                        !answered
                          ? "border-slate-800 bg-slate-900 text-slate-200 hover:border-indigo-400"
                          : isCorrect
                          ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-100"
                          : isPicked
                          ? "border-rose-500/60 bg-rose-500/15 text-rose-100"
                          : "border-slate-800 bg-slate-900/50 text-slate-400"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  );
                })}
              </div>
              {aiSelected !== null && (
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-slate-300 space-y-1">
                  <div>
                    <strong className="text-emerald-300">Manager Lens:</strong> {aiScenario.manager_lens}
                  </div>
                  <div>{aiScenario.explanation}</div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Past CAT Sessions */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Recent CAT & Drill Sessions</h3>
            </div>
            <span className="text-xs text-slate-400">{readiness?.total_cat_sessions || 0} logged</span>
          </div>

          {!readiness?.attempts?.length ? (
            <div className="rounded-xl border border-dashed border-slate-800 py-8 text-center text-xs text-slate-400">
              No CAT sessions recorded yet. Start a Quick CAT or single-domain drill above.
            </div>
          ) : (
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1 text-xs">
              {readiness.attempts.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2"
                >
                  <div>
                    <div className="font-semibold text-white">
                      #{a.id} · {a.mode.replace("_", " ").toUpperCase()}
                      {a.domain_filter ? ` (${a.domain_filter})` : ""}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {a.correct_count}/{a.questions_answered} correct · Scale {a.scaled_score}/1000 ·{" "}
                      <span
                        className={
                          a.status === "passed"
                            ? "text-emerald-400"
                            : a.status === "failed"
                            ? "text-rose-400"
                            : "text-amber-300"
                        }
                      >
                        {a.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setActiveAttempt(a);
                        setLastReview(null);
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-slate-800"
                    >
                      Inspect
                    </button>
                    <button
                      onClick={() => handleDeleteAttempt(a.id)}
                      aria-label={`Delete session ${a.id}`}
                      className="rounded-lg border border-slate-800 p-1 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick CISSP Strategy Callout */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs text-slate-300">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <div>
          <strong className="text-amber-200">Adaptive Exam Tip:</strong> Do not expect an easy streak to mean you are failing,
          or brutal hard scenarios to mean you failed! CAT adapts toward a 50% challenge equilibrium around your true ability θ.
          Read every <strong>FIRST / BEST / MOST</strong> keyword twice using the <AlertTriangle className="inline h-3 w-3 text-amber-300" /> Manager Arena.
        </div>
      </div>
    </div>
  );
}
