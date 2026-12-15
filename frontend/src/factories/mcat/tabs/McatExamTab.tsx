import { useState } from "react";
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2, Flame, Play, RotateCcw, Sparkles, Stethoscope, Target, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { selectPendingCodexChapter } from "../../../core/components/LoreCodexTab";
import { FACTORY_META_MAP } from "../../../core/factoryTaxonomy";
import { useNavigation } from "../../../core/navigation";
import type { McatCurriculum, McatExamAttempt, McatQuestionPublic, McatReadinessResponse } from "../../../core/types";

interface AnswerReviewState {
  question_id: string;
  is_correct: boolean;
  correct_index: number;
  selected_index: number;
  trap_note: string;
  explanation: string;
  linked_factory: string;
  linked_tab?: string;
  linked_chapter?: string;
}

export function McatExamTab({
  curriculum,
  readiness,
  initialSectionFilter,
  onClearInitialSection,
  onSessionUpdated,
}: {
  curriculum: McatCurriculum | null;
  readiness: McatReadinessResponse | null;
  initialSectionFilter?: string;
  onClearInitialSection?: () => void;
  onSessionUpdated: () => Promise<void> | void;
}) {
  const { launchFactory } = useNavigation();
  const [attempt, setAttempt] = useState<McatExamAttempt | null>(null);
  const [frozenQuestion, setFrozenQuestion] = useState<McatQuestionPublic | null>(null);
  const [review, setReview] = useState<AnswerReviewState | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [eliminated, setEliminated] = useState<Set<number>>(new Set());
  const [foundationSection, setFoundationSection] = useState<string>("all");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const startSession = async (mode: "full_mix" | "section_drill" | "cars_sprint", sectionFilter = "") => {
    setBusy(true);
    setErr("");
    setFrozenQuestion(null);
    setReview(null);
    setSelectedIdx(null);
    setEliminated(new Set());
    try {
      const next = await cogworksApi.startMcatExam(mode, sectionFilter);
      setAttempt(next);
    } catch (e) {
      setErr((e as Error).message || "Could not start MCAT session.");
    } finally {
      setBusy(false);
    }
  };

  const toggleStrike = (idx: number) => {
    if (review) return;
    setEliminated((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const submitAnswer = async () => {
    if (!attempt?.next_question || selectedIdx === null) return;
    const submittedQ = attempt.next_question;
    setBusy(true);
    setErr("");
    try {
      const res = await cogworksApi.answerMcatQuestion(attempt.id, submittedQ.id, selectedIdx);
      setFrozenQuestion(submittedQ);
      setReview(res.review);
      setAttempt(res.attempt);
      await onSessionUpdated();
    } catch (e) {
      setErr((e as Error).message || "Submission failed.");
    } finally {
      setBusy(false);
    }
  };

  const advanceQuestion = () => {
    setFrozenQuestion(null);
    setReview(null);
    setSelectedIdx(null);
    setEliminated(new Set());
  };

  const projected = readiness?.projected_score || 0;
  const activeQ = frozenQuestion || attempt?.next_question || null;

  const openLoreLab = (factoryId: string, tab?: string) => {
    launchFactory(factoryId, false, tab || "overview");
  };

  const openLoreCodex = (factoryId: string, chapterId?: string) => {
    if (chapterId) {
      selectPendingCodexChapter(factoryId, chapterId);
    }
    launchFactory(factoryId, false, "codex");
  };

  const foundations = (readiness?.lore_foundations || []).filter(
    (f) => foundationSection === "all" || f.sections.includes(foundationSection)
  );
  const rxQueue = readiness?.prescription_queue || [];

  return (
    <div className="space-y-5">
      {/* Top 472-528 Readiness Header & 4-Section Radar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-teal-500/35 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/25 p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-300">
              <Stethoscope className="h-3.5 w-3.5" />
              AAMC 472–528 Projection
            </span>
            <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-200">
              Target Benchmark · 515
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-3">
            <div className="text-4xl font-extrabold tracking-tight text-white">
              {projected > 0 ? projected : "—"}
            </div>
            <div className="text-xs text-slate-400">
              {projected > 0
                ? `${readiness?.percentile || 0}th percentile · ${readiness?.overall_accuracy_pct || 0}% accuracy (${readiness?.total_questions_answered || 0} Qs)`
                : "Answer questions below to calibrate your 472–528 composite"}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => startSession("full_mix", "")}
              data-mcat-start="full_mix"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              Start 4-Section Mix (12Q)
            </button>
            {(curriculum?.sections || []).map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={busy}
                onClick={() => startSession("section_drill", s.id)}
                data-mcat-drill={s.id}
                className={`min-h-[38px] rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  initialSectionFilter === s.id
                    ? "border-amber-400 bg-amber-500/15 text-amber-100"
                    : "border-slate-700 bg-slate-950/80 text-slate-200 hover:border-teal-500/45"
                }`}
              >
                {s.code} (8Q)
              </button>
            ))}
          </div>
        </div>

        {/* Section Breakdown Bars (118-132) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Section Readiness Breakdown (118–132 Scale)
            </span>
            {readiness && readiness.total_questions_answered > 0 && (
              <span className="text-[11px] text-amber-300">
                Focus Priority: <strong>{readiness.weakest_section_code}</strong>
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(readiness?.sections || []).map((s) => {
              const pct = Math.max(0, Math.min(100, ((s.scaled_score - 118) / 14) * 100));
              return (
                <div key={s.id} className="rounded-xl border border-slate-800 bg-slate-950/85 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{s.code}</span>
                    <span className="font-mono text-xs font-bold" style={{ color: s.color }}>
                      {s.answered > 0 ? `${s.scaled_score} / 132` : "125 est"}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: s.color }} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{s.answered > 0 ? `${s.correct}/${s.answered} correct (${s.accuracy_pct}%)` : "Not sampled yet"}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {s.linked_factories.slice(0, 2).map((fid) => (
                        <button
                          key={fid}
                          type="button"
                          onClick={() => launchFactory(fid)}
                          className="inline-flex min-h-[32px] items-center rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:border-cyan-400"
                        >
                          {(FACTORY_META_MAP[fid]?.name.split(" ")[0] || fid).replace(/,$/, "")}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {err && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">{err}</div>
      )}

      {/* Active Question Arena */}
      {attempt && activeQ ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-teal-500/40 bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-bold text-teal-200">
                {activeQ.section_code} · {activeQ.topic}
              </span>
              <span className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-400">
                {activeQ.difficulty}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Question <strong className="text-white">{attempt.questions_answered + (review ? 0 : 1)}</strong> /{" "}
              {attempt.target_questions} · Session Scale:{" "}
              <strong className="text-teal-300">{attempt.scaled_total}</strong>
            </div>
          </div>

          <div className={`grid grid-cols-1 gap-5 ${activeQ.passage_text ? "lg:grid-cols-12" : ""}`}>
            {activeQ.passage_text && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 lg:col-span-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  {activeQ.passage_title}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{activeQ.passage_text}</p>
              </div>
            )}

            <div className={`space-y-4 ${activeQ.passage_text ? "lg:col-span-7" : ""}`}>
              <h3 className="text-base font-semibold leading-snug text-white">{activeQ.stem}</h3>
              <p className="text-[11px] text-slate-400">
                Tip: Click <kbd className="rounded border border-slate-700 bg-slate-950 px-1">Strike</kbd> on any choice to simulate AAMC strikethrough elimination.
              </p>

              <div className="space-y-2">
                {activeQ.options.map((opt, idx) => {
                  const isStruck = eliminated.has(idx);
                  const isPicked = (review ? review.selected_index : selectedIdx) === idx;
                  const isRight = review && review.correct_index === idx;
                  const isWrongPicked = review && review.selected_index === idx && !review.is_correct;

                  return (
                    <div
                      key={idx}
                      className={`flex items-stretch gap-2 rounded-xl border p-3 transition ${
                        isRight
                          ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-100"
                          : isWrongPicked
                          ? "border-rose-500/60 bg-rose-500/15 text-rose-100"
                          : isPicked
                          ? "border-teal-400 bg-teal-500/15 text-white"
                          : "border-slate-800 bg-slate-950/75 text-slate-200 hover:border-slate-600"
                      }`}
                    >
                      <button
                        type="button"
                        disabled={Boolean(review)}
                        onClick={() => setSelectedIdx(idx)}
                        className={`flex flex-1 items-start gap-2.5 text-left text-sm ${
                          isStruck && !review ? "line-through opacity-45" : ""
                        }`}
                      >
                        <span className="mt-0.5 font-mono text-xs font-bold text-slate-400">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                      {!review && (
                        <button
                          type="button"
                          onClick={() => toggleStrike(idx)}
                          className={`shrink-0 rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
                            isStruck
                              ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                              : "border-slate-800 bg-slate-900 text-slate-500 hover:text-slate-200"
                          }`}
                        >
                          {isStruck ? "Unstrike" : "Strike"}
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
                    disabled={busy || selectedIdx === null}
                    onClick={submitAnswer}
                    data-mcat-submit-q="true"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400 disabled:opacity-45"
                  >
                    Submit &amp; Diagnose Answer
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-950 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold">
                      {review.is_correct ? (
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" /> Correct!
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-300">
                          <XCircle className="h-4 w-4" /> Missed — Answer was {String.fromCharCode(65 + review.correct_index)}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-mcat-deep-lab={review.linked_factory}
                        onClick={() => openLoreLab(review.linked_factory, review.linked_tab)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                      >
                        <span>Open Play Lab ({FACTORY_META_MAP[review.linked_factory]?.name.split(" ")[0] || review.linked_factory})</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        data-mcat-deep-codex={review.linked_factory}
                        onClick={() => openLoreCodex(review.linked_factory, review.linked_chapter)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>Read Codex Chapter</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">{review.explanation}</p>
                  <div className="flex items-start gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5 text-amber-200">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>{review.trap_note}</span>
                  </div>
                  {attempt.status === "active" && attempt.next_question ? (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={advanceQuestion}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                      >
                        Next Question
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : attempt.status === "completed" ? (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={advanceQuestion}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300"
                      >
                        View Session Summary
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : attempt && attempt.status === "completed" ? (
        <div className="rounded-2xl border border-emerald-500/35 bg-slate-900/90 p-6 text-center space-y-3">
          <Target className="mx-auto h-8 w-8 text-emerald-400" />
          <h3 className="text-lg font-bold text-white">
            Session Complete — Scaled Score {attempt.scaled_total} ({attempt.percentile}th Percentile)
          </h3>
          <p className="text-xs text-slate-300">
            Answered {attempt.correct_count}/{attempt.questions_answered} correctly across this drill.
          </p>
          <button
            type="button"
            onClick={() => startSession("full_mix", "")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Launch Fresh 4-Section Mix
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-8 text-center space-y-3">
          {initialSectionFilter ? (
            <div
              data-mcat-targeted={initialSectionFilter}
              className="mx-auto max-w-xl rounded-xl border border-amber-500/45 bg-amber-500/10 p-4 space-y-2.5"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                ⚡ Targeted From Lore — {initialSectionFilter.toUpperCase()} Section Ready
              </div>
              <p className="text-xs text-slate-200">
                Jump straight into an 8-question targeted <strong>{initialSectionFilter.toUpperCase()}</strong> practice drill or review your linked Lore foundations below.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => startSession("section_drill", initialSectionFilter)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start {initialSectionFilter.toUpperCase()} Drill (8Q)
                </button>
                {onClearInitialSection && (
                  <button
                    type="button"
                    onClick={onClearInitialSection}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 hover:text-white"
                  >
                    Clear Target
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold text-slate-200">
                Ready when you are — launch a 12-question Full 4-Section Mix or drill CPBS, CARS, BBLS, or PSBB above.
              </p>
              <p className="text-xs text-slate-400">
                Every explanation identifies the exact AAMC distractor trap and links straight to both the exact Lore Play Lab and Codex chapter.
              </p>
            </>
          )}
        </div>
      )}

      {/* Lore Foundations & Live Remediation Prescription Queue */}
      {foundations.length > 0 && (
        <div
          data-mcat-foundations="true"
          className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Live Lore Foundations &amp; Study Prescription
              </div>
              <h3 className="mt-0.5 text-sm font-bold text-white">
                Synced directly from your SQLite SM-2 card mastery &amp; Play Lab exploration across {readiness?.lore_foundations?.length || 12} linked studios
              </h3>
            </div>
            <div className="inline-flex flex-wrap rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
              {(["all", "cpbs", "cars", "bbls", "psbb"] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setFoundationSection(sec)}
                  className={`rounded-lg px-2.5 py-1 font-semibold uppercase transition ${
                    foundationSection === sec
                      ? "bg-teal-500/20 text-teal-200"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
          </div>

          {rxQueue.length > 0 && foundationSection === "all" && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {rxQueue.map((item, idx) => {
                const meta = FACTORY_META_MAP[item.factory_id];
                return (
                  <div
                    key={item.factory_id}
                    className="rounded-xl border border-amber-500/30 bg-gradient-to-br from-slate-950 to-amber-950/15 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase">
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <Flame className="h-3 w-3" /> Priority #{idx + 1} · {item.sections.join("/").toUpperCase()}
                      </span>
                      <span className="font-mono text-teal-300">{item.mastery_pct}% mastered</span>
                    </div>
                    <div className="text-xs font-bold text-white">{meta?.name || item.factory_id}</div>
                    <div className="text-[11px] text-slate-400">
                      Focus: <span className="text-slate-200">{item.recommended_label}</span> · {item.cards_due} SRS due
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => openLoreLab(item.factory_id, item.recommended_tab)}
                        className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/30"
                      >
                        Play Lab <ArrowRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openLoreCodex(item.factory_id, item.recommended_chapter)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-emerald-400 hover:text-white"
                      >
                        <BookOpen className="h-3 w-3" /> Codex
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {foundations.map((item) => {
              const meta = FACTORY_META_MAP[item.factory_id];
              return (
                <div
                  key={item.factory_id}
                  data-mcat-foundation-card={item.factory_id}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-bold text-white">
                      {meta?.name.split("&")[0].trim() || item.factory_id}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-emerald-300">{item.mastery_pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(4, item.mastery_pct)}%`,
                        backgroundColor: meta?.accent || "#14b8a6",
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{item.cards_due} due / {item.cards_total}</span>
                    <span>{item.labs_completed} lab steps</span>
                  </div>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => openLoreLab(item.factory_id, item.recommended_tab)}
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-cyan-200 hover:border-cyan-400"
                    >
                      Lab
                    </button>
                    <button
                      type="button"
                      onClick={() => openLoreCodex(item.factory_id, item.recommended_chapter)}
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-emerald-200 hover:border-emerald-400"
                    >
                      Codex
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
