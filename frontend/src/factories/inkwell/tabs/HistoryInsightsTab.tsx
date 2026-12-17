import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCopy,
  Download,
  Printer,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../../../core/api";
import type {
  InkwellAssignment,
  InkwellInsightsResponse,
  InkwellLessonPlanResponse,
  InkwellSubmission,
} from "../../../core/types";
import AiUsageOddsCard from "../components/AiUsageOddsCard";
import { AnnotatedEssayView } from "../components/AnnotatedEssayView";
import DualJudgeCard from "../components/DualJudgeCard";
import { SendToScoopButton } from "../components/SendToScoopButton";
import type { InkwellReviewHandoff } from "../InkwellFactoryApp";
import {
  downloadCanvasGradebookCsv,
  formatStudentFeedbackText,
  openPrintableStudentReports,
} from "../feedbackExport";

export function HistoryInsightsTab({
  submissions,
  assignments = [],
  onRefresh,
  onReviseDraft,
  reviewHandoff,
  onReviewHandoffConsumed,
}: {
  submissions: InkwellSubmission[];
  assignments?: InkwellAssignment[];
  onRefresh: () => void;
  onReviseDraft: (sub: InkwellSubmission) => void;
  reviewHandoff?: InkwellReviewHandoff | null;
  onReviewHandoffConsumed?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [aiFlagFilter, setAiFlagFilter] = useState(false);
  const [unreviewedOnly, setUnreviewedOnly] = useState(false);
  const [selected, setSelected] = useState<InkwellSubmission | null>(null);
  const [detailTab, setDetailTab] = useState<"rubric" | "essay" | "ai">("rubric");
  const [editingScores, setEditingScores] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [savingReview, setSavingReview] = useState(false);
  const [reviewFeedbackMsg, setReviewFeedbackMsg] = useState("");

  const [scope, setScope] = useState<"class" | "assignment" | "student">("class");
  const [scopePeriod, setScopePeriod] = useState("");
  const [scopeAssignmentId, setScopeAssignmentId] = useState<string>("");
  const [scopeStudent, setScopeStudent] = useState("");

  const [insights, setInsights] = useState<InkwellInsightsResponse | null>(null);
  const [lessonPlan, setLessonPlan] = useState<InkwellLessonPlanResponse | null>(null);
  const [planning, setPlanning] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);

  const loadInsights = useCallback(async () => {
    try {
      const data = await cogworksApi.getInkwellInsights({
        scope,
        assignment_id: scope === "assignment" && scopeAssignmentId ? Number(scopeAssignmentId) : undefined,
        class_period: scope === "class" && scopePeriod ? scopePeriod : undefined,
        student_name: scope === "student" && scopeStudent ? scopeStudent : undefined,
      });
      setInsights(data);
    } catch {
      // keep previous insights cleanly
    }
  }, [scope, scopeAssignmentId, scopePeriod, scopeStudent]);

  useEffect(() => {
    loadInsights();
  }, [loadInsights, submissions]);

  const syncSelectedDetail = useCallback((detail: InkwellSubmission) => {
    setSelected(detail);
    setNotes(detail.teacher_notes || "");
    const scoreMap: Record<string, number> = {};
    for (const c of detail.criteria_scores || []) {
      scoreMap[c.name] = c.score;
    }
    setEditingScores(scoreMap);
    setReviewFeedbackMsg("");
  }, []);

  const handleSelect = useCallback(
    async (id: number) => {
      const detail = await cogworksApi.getInkwellSubmission(id);
      syncSelectedDetail(detail);
    },
    [syncSelectedDetail]
  );

  useEffect(() => {
    if (!reviewHandoff) return;
    if (reviewHandoff.unreviewedOnly) {
      setUnreviewedOnly(true);
    }
    if (reviewHandoff.assignmentId) {
      setScope("assignment");
      setScopeAssignmentId(reviewHandoff.assignmentId);
    }
    if (reviewHandoff.focusSubmissionId) {
      void handleSelect(reviewHandoff.focusSubmissionId);
    }
    onReviewHandoffConsumed?.();
  }, [reviewHandoff, handleSelect, onReviewHandoffConsumed]);

  const handleGenerateLesson = async () => {
    setPlanning(true);
    try {
      const plan = await cogworksApi.generateInkwellLessonPlan({
        scope,
        assignment_id: scope === "assignment" && scopeAssignmentId ? Number(scopeAssignmentId) : undefined,
        class_period: scope === "class" && scopePeriod ? scopePeriod : undefined,
        student_name: scope === "student" && scopeStudent ? scopeStudent : undefined,
        focus_criterion: insights?.weakest_criterion || "Argument & Evidence",
        grade_level: selected?.grade_level || "Middle School (6-8)",
      });
      setLessonPlan(plan);
    } finally {
      setPlanning(false);
    }
  };

  const handleRerunSelectedAi = async () => {
    if (!selected) return;
    const aiCheck = await cogworksApi.runInkwellAiCheck({
      essay_text: selected.essay_text || "",
      grade_level: selected.grade_level,
      submission_id: selected.id,
    });
    setSelected((prev) =>
      prev ? { ...prev, ai_check: aiCheck, ai_risk_level: aiCheck.risk_level, ai_risk_score: aiCheck.score } : null
    );
    onRefresh();
  };

  const handleRunSelectedDualJudge = async () => {
    if (!selected) return;
    const updated = await cogworksApi.runInkwellDualJudge(selected.id);
    setSelected(updated);
    onRefresh();
  };

  const scopedPool = submissions.filter((s) => {
    if (scope === "assignment" && scopeAssignmentId && String(s.assignment_id) !== scopeAssignmentId) return false;
    if (scope === "class" && scopePeriod && s.class_period !== scopePeriod) return false;
    if (scope === "student" && scopeStudent && s.student_name !== scopeStudent) return false;
    return true;
  });

  const reviewedInPool = scopedPool.filter((s) => s.is_reviewed).length;
  const remainingInPool = scopedPool.length - reviewedInPool;

  const visible = scopedPool.filter((s) => {
    if (unreviewedOnly && s.is_reviewed) return false;
    if (aiFlagFilter && s.ai_risk_level !== "High" && s.ai_risk_level !== "Elevated") return false;
    if (
      query.trim() &&
      !s.title.toLowerCase().includes(query.toLowerCase()) &&
      !s.student_name.toLowerCase().includes(query.toLowerCase()) &&
      !s.rubric_name.toLowerCase().includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const currentIdx = selected ? visible.findIndex((s) => s.id === selected.id) : -1;

  const handleSaveApprove = async (advanceNext: boolean) => {
    if (!selected || savingReview) return;
    setSavingReview(true);
    setReviewFeedbackMsg("");
    try {
      const nextCandidate =
        advanceNext && currentIdx >= 0
          ? visible[currentIdx + 1] || visible[currentIdx - 1] || null
          : null;

      let latest = selected;
      if (latest.criteria_scores && latest.criteria_scores.length > 0) {
        const changed = latest.criteria_scores.some(
          (c) => (editingScores[c.name] ?? c.score) !== c.score
        );
        if (changed) {
          const updatedCriteria = latest.criteria_scores.map((c) => ({
            ...c,
            score: editingScores[c.name] ?? c.score,
          }));
          latest = await cogworksApi.overrideInkwellScores(latest.id, updatedCriteria);
        }
      }
      const reviewed = await cogworksApi.updateInkwellMeta(latest.id, {
        teacher_notes: notes,
        is_reviewed: true,
      });
      syncSelectedDetail(reviewed);
      onRefresh();
      if (advanceNext && nextCandidate && nextCandidate.id !== reviewed.id) {
        await handleSelect(nextCandidate.id);
      } else {
        setReviewFeedbackMsg("Saved overrides, notes & marked reviewed.");
      }
    } finally {
      setSavingReview(false);
    }
  };

  const scoresModified = Boolean(
    selected?.criteria_scores?.some((c) => (editingScores[c.name] ?? c.score) !== c.score)
  );
  const draftEarnedTotal = (selected?.criteria_scores || []).reduce(
    (acc, c) => acc + Number(editingScores[c.name] ?? c.score),
    0
  );
  const draftMaxTotal = (selected?.criteria_scores || []).reduce(
    (acc, c) => acc + Number(c.max_points || 0),
    0
  );

  const distMax = Math.max(1, ...(insights?.distribution?.map((d) => d.count) || [1]));

  return (
    <div className="space-y-6">
      {/* Scoped Class / Assignment / Student Insights Banner */}
      {insights && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300 mr-1">
                <BarChart3 className="h-4 w-4" />
                <span>Insights: {insights.scope_label}</span>
              </div>
              <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-0.5 text-xs">
                {(["class", "assignment", "student"] as const).map((sc) => (
                  <button
                    key={sc}
                    onClick={() => setScope(sc)}
                    className={`min-h-[34px] rounded-lg px-3 py-1 capitalize font-medium transition ${
                      scope === sc ? "bg-purple-500/25 text-purple-200" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
              {scope === "class" && (insights.available_periods?.length || 0) > 0 && (
                <select
                  value={scopePeriod}
                  onChange={(e) => setScopePeriod(e.target.value)}
                  className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                >
                  <option value="">All Periods</option>
                  {insights.available_periods!.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              )}
              {scope === "assignment" && (
                <select
                  value={scopeAssignmentId}
                  onChange={(e) => setScopeAssignmentId(e.target.value)}
                  className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                >
                  <option value="">All Assignments</option>
                  {assignments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              )}
              {scope === "student" && (
                <select
                  value={scopeStudent}
                  onChange={(e) => setScopeStudent(e.target.value)}
                  className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                >
                  <option value="">Select Student...</option>
                  {(insights.available_students || []).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {visible.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => openPrintableStudentReports(visible, insights.scope_label)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700/90 bg-slate-950 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-slate-500"
                  >
                    <Printer className="h-3.5 w-3.5 text-slate-400" />
                    Print Scope ({visible.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadCanvasGradebookCsv(visible, insights.scope_label)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700/90 bg-slate-950 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-slate-500"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-400" />
                    Canvas CSV
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={handleGenerateLesson}
                disabled={planning}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-purple-500 px-3.5 py-1 text-xs font-semibold text-white hover:bg-purple-400 disabled:opacity-50"
              >
                <BookOpenCheck className="h-3.5 w-3.5" />
                {planning ? "Drafting Plan..." : "Remediation Plan"}
              </button>
              <button
                type="button"
                data-inkwell-toggle-analytics="true"
                onClick={() => setShowAnalytics((v) => !v)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-700/90 bg-slate-950 px-3 py-1 text-xs font-semibold text-cyan-200 hover:border-cyan-400/50"
              >
                <span>{showAnalytics ? "Hide Charts" : "Charts & Patterns"}</span>
                {showAnalytics ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
            <div className="rounded-xl bg-slate-950 p-3">
              <div className="text-slate-400">Submissions</div>
              <div className="text-xl font-bold text-white">{insights.submission_count}</div>
            </div>
            <div className="rounded-xl bg-slate-950 p-3">
              <div className="text-slate-400">Cohort Average</div>
              <div className="text-xl font-bold text-emerald-300">{insights.avg_score}%</div>
              {insights.avg_earned_points != null && insights.max_points ? (
                <div className="text-[11px] font-mono text-slate-500">
                  {insights.avg_earned_points} / {insights.max_points} pts
                </div>
              ) : null}
            </div>
            <div className="rounded-xl bg-slate-950 p-3">
              <div className="text-slate-400">Quartiles (Bot 25% / Top 25%)</div>
              <div className="font-mono text-sm font-bold text-cyan-300 mt-1">
                {insights.bottom25_avg != null ? `${insights.bottom25_avg}%` : "—"} /{" "}
                {insights.top25_avg != null ? `${insights.top25_avg}%` : "—"}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950 p-3">
              <div className="text-slate-400">AI Flagged</div>
              <div className={`text-xl font-bold ${insights.ai_flagged_count > 0 ? "text-amber-300" : "text-slate-200"}`}>
                {insights.ai_flagged_count}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950 p-3">
              <div className="text-slate-400">Weakest Trait</div>
              <div className="text-sm font-bold text-amber-300 mt-0.5 truncate" title={insights.weakest_criterion}>
                {insights.weakest_criterion || "—"}
              </div>
              {insights.weakest_criterion_pct != null && (
                <div className="text-[11px] font-mono text-slate-400">{insights.weakest_criterion_pct}% avg</div>
              )}
            </div>
          </div>

          {showAnalytics && (
            <>
              {/* 10-Bucket Score Distribution */}
              {insights.distribution && insights.distribution.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-300">Score Distribution (10-Bucket Deciles)</span>
                <span className="font-mono text-slate-400">
                  A:{insights.grade_distribution.A || 0} · B:{insights.grade_distribution.B || 0} · C:
                  {insights.grade_distribution.C || 0} · D/F:{insights.grade_distribution["D/F"] || 0}
                </span>
              </div>
              <div className="grid grid-cols-10 gap-1.5 items-end h-20 pt-2">
                {insights.distribution.map((bucket) => {
                  const pctH = Math.round((bucket.count / distMax) * 100);
                  const barColor =
                    bucket.zone === "top25"
                      ? "bg-emerald-500/80"
                      : bucket.zone === "bottom25"
                      ? bucket.min_pct < 60
                        ? "bg-rose-500/80"
                        : "bg-amber-500/80"
                      : "bg-cyan-500/80";
                  return (
                    <div key={bucket.label} className="flex flex-col items-center gap-1 h-full justify-end">
                      <span className="text-[10px] font-mono text-slate-400">{bucket.count || ""}</span>
                      <div className="w-full flex items-end justify-center h-12 bg-slate-900 rounded">
                        <div className={`w-full rounded ${barColor}`} style={{ height: `${Math.max(4, pctH)}%` }} />
                      </div>
                      <span className="text-[9px] text-slate-500 truncate max-w-full">{bucket.label.split("-")[0]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Rubric Trait Averages */}
          {(insights.rubric_breakdown?.length || insights.criteria_averages.length) > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {(insights.rubric_breakdown || insights.criteria_averages).map((ca: any) => (
                <div key={ca.name} className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs">
                  <div className="mb-1 flex justify-between gap-2">
                    <span className="font-semibold text-white truncate">{ca.name}</span>
                    <span className="text-cyan-300 font-mono">{ca.avg_pct}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full bg-purple-500" style={{ width: `${ca.avg_pct}%` }} />
                  </div>
                  {ca.max_points && (
                    <div className="mt-1 text-[10px] text-slate-500 font-mono">
                      Avg {ca.avg_score} / {ca.max_points} pts
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Error Breakdown Taxonomy + Dual-Judge Bias Rollup */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {insights.error_breakdown && insights.error_breakdown.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 space-y-2 text-xs">
                <div className="font-semibold text-amber-300">Revision Error Pattern Taxonomy</div>
                <div className="space-y-2">
                  {insights.error_breakdown.map((eb) => (
                    <div key={eb.category} className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-200">{eb.category}</span>
                        <span className="font-mono text-[11px] text-amber-300 shrink-0">
                          {eb.count} edits ({eb.pct}%)
                        </span>
                      </div>
                      {eb.suggestion && <div className="text-[11px] text-slate-300">{eb.suggestion}</div>}
                      {eb.examples?.[0] && (
                        <div className="text-[11px] text-slate-400">
                          Ex ({eb.examples[0].student_name || "Student"}):{" "}
                          <span className="text-rose-300/80 line-through">{eb.examples[0].original}</span> →{" "}
                          <span className="text-emerald-300">{eb.examples[0].suggestion}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {insights.dual_judge_rollup && insights.dual_judge_rollup.calibrated_count > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-indigo-300">Dual-Judge Calibration Rollup</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {insights.dual_judge_rollup.calibrated_count} calibrated ·{" "}
                    {insights.dual_judge_rollup.flagged_count} flagged ·{" "}
                    {insights.dual_judge_rollup.agreement_rate_pct ?? 100}% agree · Avg Δ{" "}
                    {insights.dual_judge_rollup.avg_abs_diff_pct}%
                  </span>
                </div>
                <div className="space-y-1.5">
                  {insights.dual_judge_rollup.criteria_bias.map((cb) => (
                    <div
                      key={cb.name}
                      className="flex items-center justify-between rounded-lg bg-slate-900/70 px-2.5 py-1.5"
                    >
                      <span className="text-slate-200">{cb.name}</span>
                      <span className="font-mono text-[11px] text-indigo-300">
                        Avg Δ {cb.avg_abs_diff_pct}% ({cb.flagged_count} flagged)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
            </>
          )}

          {/* Structured Lesson Plan */}
          {lessonPlan && (
            <div className="rounded-xl border border-purple-500/35 bg-purple-950/20 p-4 text-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-purple-200">
                  45-Min Targeted Remediation Plan ({lessonPlan.scope_label || lessonPlan.focus_criterion} •{" "}
                  {lessonPlan.model_used})
                </div>
                <button
                  onClick={() => setLessonPlan(null)}
                  className="text-slate-400 hover:text-white text-[11px]"
                >
                  Dismiss
                </button>
              </div>
              {((lessonPlan.focus_on?.length || 0) > 0 || (lessonPlan.spend_less_time_on?.length || 0) > 0) && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-emerald-500/25 bg-slate-950/80 p-3 space-y-2">
                    <div className="font-semibold text-emerald-300">Focus On (High Leverage)</div>
                    <div className="space-y-2">
                      {(lessonPlan.focus_on || []).map((item, i) =>
                        typeof item === "string" ? (
                          <div key={i} className="text-slate-200">
                            • {item}
                          </div>
                        ) : (
                          <div key={i} className="rounded-md bg-slate-900/70 p-2 space-y-1">
                            <div className="font-semibold text-emerald-200">{item.topic}</div>
                            <div className="text-slate-300">{item.summary}</div>
                            {item.bullets && item.bullets.length > 0 && (
                              <ul className="list-disc pl-4 space-y-0.5 text-slate-400">
                                {item.bullets.map((b, bi) => (
                                  <li key={bi}>{b}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-3 space-y-2">
                    <div className="font-semibold text-slate-300">Spend Less Time On</div>
                    <div className="space-y-2">
                      {(lessonPlan.spend_less_time_on || []).map((item, i) =>
                        typeof item === "string" ? (
                          <div key={i} className="text-slate-400">
                            • {item}
                          </div>
                        ) : (
                          <div key={i} className="rounded-md bg-slate-900/70 p-2 space-y-1">
                            <div className="font-semibold text-slate-200">{item.topic}</div>
                            <div className="text-slate-400">{item.summary}</div>
                            {item.bullets && item.bullets.length > 0 && (
                              <ul className="list-disc pl-4 space-y-0.5 text-slate-500">
                                {item.bullets.map((b, bi) => (
                                  <li key={bi}>{b}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}
              <div className="whitespace-pre-wrap text-slate-200 leading-relaxed">{lessonPlan.plan_markdown}</div>
            </div>
          )}
        </div>
      )}

      {/* Review Queue + Grading Triage Desk */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 lg:col-span-5">
          {/* Review Progress Strip */}
          <div
            data-inkwell-review-progress="true"
            className="rounded-xl border border-slate-800 bg-slate-950/85 px-3 py-2 space-y-1.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-200">
                Review Progress: <strong className="text-emerald-300">{reviewedInPool}</strong> / {scopedPool.length}
              </span>
              <span className={`text-[11px] font-semibold ${remainingInPool > 0 ? "text-amber-300" : "text-emerald-300"}`}>
                {remainingInPool > 0 ? `${remainingInPool} pending` : "All reviewed ✓"}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-emerald-400 transition-all"
                style={{
                  width: `${scopedPool.length > 0 ? Math.round((reviewedInPool / scopedPool.length) * 100) : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative min-w-[160px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter title, student, rubric..."
                className="min-h-[34px] w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-9 pr-3 text-xs text-white"
              />
            </div>
            <button
              type="button"
              data-inkwell-unreviewed-filter="true"
              onClick={() => setUnreviewedOnly((v) => !v)}
              className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition ${
                unreviewedOnly
                  ? "border-amber-400/55 bg-amber-500/20 text-amber-100"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
              }`}
            >
              Unreviewed ({remainingInPool})
            </button>
            <label className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-2.5 text-xs text-amber-300 whitespace-nowrap cursor-pointer">
              <input
                type="checkbox"
                checked={aiFlagFilter}
                onChange={(e) => setAiFlagFilter(e.target.checked)}
                className="h-3.5 w-3.5 accent-amber-500"
              />
              <span>AI Flagged</span>
            </label>
          </div>
          <div className="max-h-[600px] space-y-2 overflow-y-auto pr-1">
            {visible.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                {unreviewedOnly && scopedPool.length > 0
                  ? "No unreviewed submissions left in this filter!"
                  : "No submissions match your filter."}
              </div>
            ) : (
              visible.map((s) => (
                <div
                  key={s.id}
                  onClick={() => void handleSelect(s.id)}
                  className={`cursor-pointer rounded-xl border p-3 text-xs transition ${
                    selected?.id === s.id
                      ? "border-purple-400/60 bg-purple-950/30 shadow-sm"
                      : "border-slate-800 bg-slate-950 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white truncate">{s.title}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          s.is_reviewed
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-200"
                        }`}
                      >
                        {s.is_reviewed ? "✓ Reviewed" : "Pending"}
                      </span>
                      {(s.ai_risk_level === "High" || s.ai_risk_level === "Elevated") && (
                        <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">
                          AI {Math.round(s.ai_risk_score)}%
                        </span>
                      )}
                      <span className="font-mono font-bold text-emerald-300">
                        {s.letter_grade} ({s.overall_score}%)
                      </span>
                    </div>
                  </div>
                  <div className="mt-0.5 text-slate-400">
                    {s.student_name || "Self-Study"}
                    {s.class_period ? ` · ${s.class_period}` : ""} • {s.rubric_name} • {s.word_count}w
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
          {!selected ? (
            <div className="py-16 text-center text-xs text-slate-500 space-y-3">
              <div>
                Select a submission on the left to inspect rubric overrides, annotated essay highlights, AI Usage Odds, Dual-Judge calibration, or approve &amp; advance.
              </div>
              {visible.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleSelect(visible[0].id)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-amber-400/55 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-100 hover:bg-amber-500/30"
                >
                  Start Reviewing ({visible.length}) →
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              {/* Top Triage Header & Prev / Next Stepper */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-white truncate">{selected.title}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        selected.is_reviewed
                          ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                          : "border border-amber-400/45 bg-amber-500/15 text-amber-200"
                      }`}
                    >
                      {selected.is_reviewed ? "Reviewed" : "Pending Review"}
                    </span>
                  </div>
                  <div className="text-slate-400 mt-0.5">
                    {selected.student_name || "Self-Study"}
                    {selected.class_period ? ` (${selected.class_period})` : ""} • {selected.rubric_name} •{" "}
                    <span className="text-emerald-300 font-semibold">
                      {selected.earned_points}/{selected.max_points} pts ({selected.overall_score}% · {selected.letter_grade})
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-0.5">
                    <button
                      type="button"
                      data-inkwell-review-prev="true"
                      disabled={currentIdx <= 0}
                      onClick={() => currentIdx > 0 && void handleSelect(visible[currentIdx - 1].id)}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold text-amber-100 hover:bg-slate-800 disabled:opacity-35"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <span className="px-1.5 font-mono text-[10px] text-slate-400">
                      {currentIdx >= 0 ? `${currentIdx + 1}/${visible.length}` : `—/${visible.length}`}
                    </span>
                    <button
                      type="button"
                      data-inkwell-review-next="true"
                      disabled={currentIdx < 0 || currentIdx >= visible.length - 1}
                      onClick={() =>
                        currentIdx >= 0 && currentIdx < visible.length - 1 && void handleSelect(visible[currentIdx + 1].id)
                      }
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold text-amber-100 hover:bg-slate-800 disabled:opacity-35"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(formatStudentFeedbackText(selected));
                      setCopiedId(selected.id);
                      setTimeout(() => setCopiedId(null), 1800);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-semibold text-cyan-200 hover:border-cyan-400/50"
                  >
                    {copiedId === selected.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <ClipboardCopy className="h-3.5 w-3.5 text-cyan-400" />}
                    {copiedId === selected.id ? "Copied!" : "SpeedGrader"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openPrintableStudentReports([selected])}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-semibold text-slate-200 hover:border-slate-500"
                  >
                    <Printer className="h-3.5 w-3.5 text-slate-400" />
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={() => onReviseDraft(selected)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-semibold text-purple-200 hover:border-purple-400/50"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-purple-300" />
                    Revise
                  </button>
                  <SendToScoopButton submissionId={selected.id} />
                  <button
                    type="button"
                    onClick={async () => {
                      await cogworksApi.deleteInkwellSubmission(selected.id);
                      setSelected(null);
                      onRefresh();
                    }}
                    aria-label="Delete submission"
                    className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-rose-500/35 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Detail Sub-Tabs */}
              <div
                data-inkwell-review-tabs="true"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/90 p-1"
              >
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setDetailTab("rubric")}
                    className={`min-h-[30px] rounded-lg border px-3 py-1 font-semibold transition ${
                      detailTab === "rubric"
                        ? "border-purple-400/55 bg-purple-500/20 text-purple-100"
                        : "border-transparent text-slate-300 hover:text-white"
                    }`}
                  >
                    Rubric &amp; Edits
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab("essay")}
                    className={`min-h-[30px] rounded-lg border px-3 py-1 font-semibold transition ${
                      detailTab === "essay"
                        ? "border-amber-400/55 bg-amber-500/20 text-amber-100"
                        : "border-transparent text-slate-300 hover:text-white"
                    }`}
                  >
                    Annotated Essay
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab("ai")}
                    className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border px-3 py-1 font-semibold transition ${
                      detailTab === "ai"
                        ? "border-cyan-400/55 bg-cyan-500/20 text-cyan-100"
                        : "border-transparent text-slate-300 hover:text-white"
                    }`}
                  >
                    <span>AI &amp; Judge</span>
                    {(selected.ai_risk_level === "High" || selected.ai_risk_level === "Elevated") && (
                      <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                        {Math.round(selected.ai_risk_score)}%
                      </span>
                    )}
                  </button>
                </div>
                {scoresModified && (
                  <span className="px-2 font-mono text-[11px] font-semibold text-amber-200">
                    Draft Score: {draftEarnedTotal}/{draftMaxTotal} pts
                  </span>
                )}
              </div>

              {detailTab === "rubric" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-300">{selected.summary}</div>

                  {selected.criteria_scores && selected.criteria_scores.length > 0 && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {selected.criteria_scores.map((c) => (
                        <div key={c.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                          <div className="flex items-center justify-between gap-2 font-semibold text-white">
                            <span className="truncate">{c.name}</span>
                            <div className="flex shrink-0 items-center gap-1">
                              <input
                                type="number"
                                step="0.5"
                                min={0}
                                max={c.max_points}
                                aria-label={`${c.name} score`}
                                value={editingScores[c.name] ?? c.score}
                                onChange={(e) =>
                                  setEditingScores((p) => ({ ...p, [c.name]: Number(e.target.value) }))
                                }
                                className="w-14 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-right font-mono text-emerald-300"
                              />
                              <span className="font-mono text-slate-400">/{c.max_points}</span>
                            </div>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-400">{c.feedback}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {((selected.strengths?.length || 0) > 0 || (selected.improvements?.length || 0) > 0) && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {(selected.strengths?.length || 0) > 0 && (
                        <div className="rounded-xl border border-emerald-500/25 bg-slate-950 p-3 space-y-1">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Strengths</div>
                          <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-300">
                            {selected.strengths!.map((s, i) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {(selected.improvements?.length || 0) > 0 && (
                        <div className="rounded-xl border border-amber-500/25 bg-slate-950 p-3 space-y-1">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Revision Moves</div>
                          <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-300">
                            {selected.improvements!.map((imp, i) => (
                              <li key={i}>{imp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {(selected.line_edits?.length || 0) > 0 && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Line Edits ({selected.line_edits!.length})
                      </div>
                      {selected.line_edits!.map((le, i) => (
                        <div key={i} className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 space-y-0.5 text-[11px]">
                          <div className="text-rose-300/90 line-through">{le.original}</div>
                          <div className="text-emerald-300">→ {le.suggestion}</div>
                          <div className="text-slate-400">Why: {le.reason}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {selected.sample_rewrite && (
                    <div className="rounded-xl border border-purple-500/30 bg-purple-950/15 p-3 space-y-1 text-[11px]">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                        Sample Revision Model
                      </div>
                      <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{selected.sample_rewrite}</p>
                    </div>
                  )}
                </div>
              )}

              {detailTab === "essay" && (
                <AnnotatedEssayView
                  essayText={selected.essay_text || ""}
                  lineEdits={selected.line_edits}
                  flaggedExcerpts={selected.ai_check?.flagged_excerpts}
                />
              )}

              {detailTab === "ai" && (
                <div className="space-y-3">
                  <AiUsageOddsCard
                    aiCheck={selected.ai_check}
                    aiRiskLevel={selected.ai_risk_level}
                    aiRiskScore={selected.ai_risk_score}
                    onRerun={handleRerunSelectedAi}
                  />
                  <DualJudgeCard
                    report={selected.dual_judge}
                    onRun={!IS_STANDALONE ? handleRunSelectedDualJudge : undefined}
                  />
                </div>
              )}

              {/* Teacher Triage Action Footer */}
              <div className="space-y-2 border-t border-slate-800 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="font-semibold text-slate-300">Teacher Notes</label>
                  {reviewFeedbackMsg && (
                    <span className="text-[11px] font-medium text-emerald-300">{reviewFeedbackMsg}</span>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional private grading notes or conference reminders..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={savingReview}
                    onClick={() => void handleSaveApprove(false)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3.5 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save &amp; Approve
                  </button>
                  <button
                    type="button"
                    data-inkwell-approve-next="true"
                    disabled={savingReview}
                    onClick={() => void handleSaveApprove(true)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-purple-500 px-4 py-1.5 font-bold text-white hover:bg-purple-400 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{savingReview ? "Saving..." : "Save, Approve & Next →"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
