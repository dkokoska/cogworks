import { useRef, useState } from "react";
import { Archive, FileUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../../../core/api";
import type { InkwellAssignment, InkwellRubric } from "../../../core/types";

interface CriterionDraft {
  name: string;
  max_points: number;
  weight: number;
  description: string;
}

const DEFAULT_CRITERIA: CriterionDraft[] = [
  { name: "Thesis & Claim", max_points: 40, weight: 40, description: "Focused arguable claim" },
  { name: "Evidence & Warrants", max_points: 40, weight: 40, description: "Relevant support and warrants" },
  { name: "Style & Conventions", max_points: 20, weight: 20, description: "Clarity, syntax, and conventions" },
];

type RubricScope = "all" | "general" | "premed" | "chemphd" | "custom";

function isPreMedRubric(r: InkwellRubric): boolean {
  return r.rubric_type === "Pre-Med & Medical School" || r.id.startsWith("premed_");
}

function isChemPhdRubric(r: InkwellRubric): boolean {
  return r.rubric_type === "Chem PhD & Graduate Research" || r.id.startsWith("chemphd_");
}

export function RubricsAssignmentsTab({
  rubrics,
  assignments,
  onRefresh,
  onUseAssignment,
}: {
  rubrics: InkwellRubric[];
  assignments: InkwellAssignment[];
  onRefresh: () => void;
  onUseAssignment: (a: InkwellAssignment) => void;
}) {
  const [editingRubricId, setEditingRubricId] = useState<string | null>(null);
  const [rubricName, setRubricName] = useState("");
  const [rubricType, setRubricType] = useState("Custom");
  const [rubricGrade, setRubricGrade] = useState("Middle School (6-8)");
  const [rubricScoringMode, setRubricScoringMode] = useState("points");
  const [rubricDesc, setRubricDesc] = useState("");
  const [criteriaDrafts, setCriteriaDrafts] = useState<CriterionDraft[]>(DEFAULT_CRITERIA);
  const [extractingRubric, setExtractingRubric] = useState(false);
  const [rubricMsg, setRubricMsg] = useState("");
  const rubricFileRef = useRef<HTMLInputElement | null>(null);

  const [asgnName, setAsgnName] = useState("");
  const [asgnRubric, setAsgnRubric] = useState(rubrics[0]?.id || "expository");
  const [asgnGrade, setAsgnGrade] = useState("Middle School (6-8)");
  const [asgnPeriod, setAsgnPeriod] = useState("");
  const [asgnDue, setAsgnDue] = useState("");
  const [asgnPrompt, setAsgnPrompt] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [rubricScope, setRubricScope] = useState<RubricScope>("all");

  const preMedRubrics = rubrics.filter(isPreMedRubric);
  const chemPhdRubrics = rubrics.filter(isChemPhdRubric);
  const generalRubrics = rubrics.filter((r) => !isPreMedRubric(r) && !isChemPhdRubric(r) && r.is_builtin);
  const customRubrics = rubrics.filter((r) => !isPreMedRubric(r) && !isChemPhdRubric(r) && !r.is_builtin);
  const filteredRubrics =
    rubricScope === "premed"
      ? preMedRubrics
      : rubricScope === "chemphd"
      ? chemPhdRubrics
      : rubricScope === "general"
      ? generalRubrics
      : rubricScope === "custom"
      ? customRubrics
      : rubrics;

  const resetRubricForm = () => {
    setEditingRubricId(null);
    setRubricName("");
    setRubricType("Custom");
    setRubricGrade("Middle School (6-8)");
    setRubricScoringMode("points");
    setRubricDesc("");
    setCriteriaDrafts(DEFAULT_CRITERIA);
  };

  const handleLoadRubricForEdit = (r: InkwellRubric, asClone = false) => {
    setEditingRubricId(asClone ? null : r.id);
    setRubricName(asClone ? `${r.name} (Custom Copy)` : r.name);
    setRubricType(r.rubric_type || "Custom");
    setRubricGrade(r.grade_level || "Middle School (6-8)");
    setRubricScoringMode(r.scoring_mode || "points");
    setRubricDesc(r.description || "");
    setCriteriaDrafts(
      r.criteria.map((c) => ({
        name: c.name,
        max_points: c.max_points,
        weight: c.weight || c.max_points,
        description: c.description || "",
      }))
    );
    setRubricMsg(asClone ? "Loaded clone into editor — customize criteria and click Save." : "");
  };

  const handleExtractRubricFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtractingRubric(true);
    setRubricMsg("");
    try {
      const ext = await cogworksApi.extractInkwellRubric(file);
      setEditingRubricId(null);
      setRubricName(ext.name || file.name.replace(/\.[^.]+$/, ""));
      setRubricType(ext.rubric_type || "Custom");
      setRubricGrade(ext.grade_level || "Middle School (6-8)");
      setRubricScoringMode(ext.scoring_mode || "points");
      setRubricDesc(ext.description || "");
      if (ext.criteria?.length) {
        setCriteriaDrafts(
          ext.criteria.map((c) => ({
            name: c.name,
            max_points: c.max_points,
            weight: c.weight || c.max_points,
            description: c.description || "",
          }))
        );
      }
      setRubricMsg(`Extracted ${ext.criteria?.length || 0} criteria from ${ext.filename}. Review & click Save Rubric.`);
    } catch (err) {
      setRubricMsg((err as Error).message);
    } finally {
      setExtractingRubric(false);
      e.target.value = "";
    }
  };

  const handleSaveRubric = async () => {
    if (!rubricName.trim() || criteriaDrafts.length === 0) return;
    const payload = {
      name: rubricName.trim(),
      rubric_type: rubricType,
      grade_level: rubricGrade,
      scoring_mode: rubricScoringMode,
      description: rubricDesc,
      criteria: criteriaDrafts.filter((c) => c.name.trim()),
    };
    if (editingRubricId) {
      await cogworksApi.updateInkwellRubric(editingRubricId, payload);
      setRubricMsg("Updated rubric.");
    } else {
      await cogworksApi.createInkwellRubric(payload);
      setRubricMsg("Created rubric.");
    }
    resetRubricForm();
    onRefresh();
  };

  const handleCreateAssignment = async () => {
    if (!asgnName.trim()) return;
    await cogworksApi.createInkwellAssignment({
      name: asgnName.trim(),
      rubric_id: asgnRubric,
      grade_level: asgnGrade,
      class_period: asgnPeriod.trim(),
      due_date: asgnDue.trim(),
      prompt_text: asgnPrompt.trim(),
    });
    setAsgnName("");
    setAsgnPrompt("");
    setAsgnPeriod("");
    setAsgnDue("");
    onRefresh();
  };

  const totalDraftPoints = criteriaDrafts.reduce((a, b) => a + Number(b.max_points || 0), 0);
  const visibleAssignments = assignments.filter((a) => (showArchived ? true : !a.is_archived));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Rubrics Manager */}
        <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-white">Analytic Rubrics ({rubrics.length})</h3>
            {!IS_STANDALONE && (
              <>
                <button
                  onClick={() => rubricFileRef.current?.click()}
                  disabled={extractingRubric}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                >
                  <FileUp className="h-3.5 w-3.5" />
                  {extractingRubric ? "Extracting..." : "Import Rubric File"}
                </button>
                <input
                  ref={rubricFileRef}
                  type="file"
                  accept=".txt,.md,.docx,.pdf,.png,.jpg,.jpeg,.webp"
                  onChange={handleExtractRubricFile}
                  className="hidden"
                />
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5" data-inkwell-rubric-scope-bar="true">
            {(
              [
                { id: "all", label: `All (${rubrics.length})` },
                { id: "general", label: `General Writing (${generalRubrics.length})` },
                { id: "premed", label: `Pre-Med & Medical School (${preMedRubrics.length})` },
                { id: "chemphd", label: `Chem PhD & Research (${chemPhdRubrics.length})` },
                { id: "custom", label: `Custom (${customRubrics.length})` },
              ] as { id: RubricScope; label: string }[]
            ).map((scope) => (
              <button
                key={scope.id}
                type="button"
                data-inkwell-rubric-scope={scope.id}
                onClick={() => setRubricScope(scope.id)}
                className={`min-h-[34px] rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                  rubricScope === scope.id
                    ? scope.id === "premed"
                      ? "border-teal-400 bg-teal-500/20 text-teal-200"
                      : scope.id === "chemphd"
                      ? "border-orange-400 bg-orange-500/20 text-orange-200"
                      : "border-purple-400 bg-purple-500/20 text-purple-200"
                    : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                }`}
              >
                {scope.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {filteredRubrics.map((r) => {
              const isPreMed = isPreMedRubric(r);
              const isChemPhd = isChemPhdRubric(r);
              return (
              <div
                key={r.id}
                data-inkwell-rubric-card={r.id}
                className={`rounded-xl border p-3 text-xs ${
                  isPreMed
                    ? "border-teal-500/45 bg-teal-950/15"
                    : isChemPhd
                    ? "border-orange-500/45 bg-orange-950/15"
                    : "border-slate-800 bg-slate-950"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-white">{r.name}</span>
                    {isPreMed && (
                      <span className="rounded bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-bold text-teal-200">
                        PRE-MED / MED SCHOOL
                      </span>
                    )}
                    {isChemPhd && (
                      <span className="rounded bg-orange-500/20 px-1.5 py-0.5 text-[10px] font-bold text-orange-200">
                        CHEM PHD / RESEARCH
                      </span>
                    )}
                    <span className="rounded bg-purple-500/15 px-1.5 py-0.5 text-[10px] text-purple-300">
                      {r.total_points} pts
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {r.grade_level}
                    </span>
                    {r.is_builtin && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                        Built-in
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleLoadRubricForEdit(r, r.is_builtin)}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300"
                      title={r.is_builtin ? "Clone & Customize" : "Edit Rubric"}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {!r.is_builtin && (
                      <button
                        onClick={async () => {
                          await cogworksApi.deleteInkwellRubric(r.id);
                          onRefresh();
                        }}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:border-rose-500/40 hover:text-rose-400"
                        title="Delete Rubric"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {r.description && <p className="mt-1 text-slate-400">{r.description}</p>}
                <div className="mt-2 flex flex-wrap gap-1">
                  {r.criteria.map((c) => (
                    <span key={c.name} className="rounded bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300">
                      {c.name}: {c.max_points}
                    </span>
                  ))}
                </div>
              </div>
              );
            })}
            {filteredRubrics.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
                No rubrics in this category yet.
              </div>
            )}
          </div>

          {/* Rubric Create / Edit Form */}
          <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-purple-300">
                {editingRubricId ? "Edit Custom Rubric" : "Create Custom Rubric"} ({totalDraftPoints} pts total)
              </div>
              {editingRubricId && (
                <button onClick={resetRubricForm} className="inline-flex items-center gap-1 text-slate-400 hover:text-white">
                  <X className="h-3.5 w-3.5" />
                  Cancel Edit
                </button>
              )}
            </div>
            {rubricMsg && <div className="text-[11px] text-cyan-300">{rubricMsg}</div>}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={rubricName}
                onChange={(e) => setRubricName(e.target.value)}
                placeholder="Rubric Name (e.g. Synthesis Essay)"
                className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
              <select
                value={rubricGrade}
                onChange={(e) => setRubricGrade(e.target.value)}
                className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              >
                <option value="Elementary (K-5)">Elementary (K-5)</option>
                <option value="Middle School (6-8)">Middle School (6-8)</option>
                <option value="High School">High School</option>
                <option value="AP / IB Honors">AP / IB Honors</option>
                <option value="College / University">College / University</option>
                <option value="Pre-Med / Medical School Admissions">Pre-Med / Medical School Admissions</option>
              <option value="Chem PhD / Graduate Research">Chem PhD / Graduate Research</option>
              </select>
            </div>
            <input
              type="text"
              value={rubricDesc}
              onChange={(e) => setRubricDesc(e.target.value)}
              placeholder="Short rubric description (optional)"
              className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
            <div className="space-y-1.5">
              {criteriaDrafts.map((c, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) =>
                      setCriteriaDrafts((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x))
                      )
                    }
                    placeholder="Trait Name"
                    className="col-span-4 min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                  />
                  <input
                    type="number"
                    min={1}
                    value={c.max_points}
                    onChange={(e) =>
                      setCriteriaDrafts((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, max_points: Number(e.target.value), weight: Number(e.target.value) } : x
                        )
                      )
                    }
                    className="col-span-2 min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-right font-mono text-white"
                  />
                  <input
                    type="text"
                    value={c.description}
                    onChange={(e) =>
                      setCriteriaDrafts((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x))
                      )
                    }
                    placeholder="Trait expectations..."
                    className="col-span-5 min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                  />
                  <button
                    onClick={() => setCriteriaDrafts((prev) => prev.filter((_, i) => i !== idx))}
                    className="col-span-1 inline-flex min-h-[36px] items-center justify-center rounded-lg text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() =>
                  setCriteriaDrafts((p) => [...p, { name: "New Criterion", max_points: 10, weight: 10, description: "" }])
                }
                className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-300 hover:text-white"
              >
                + Add Trait
              </button>
              <button
                onClick={handleSaveRubric}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-purple-500 px-3.5 py-1.5 font-semibold text-white hover:bg-purple-400"
              >
                <Plus className="h-3.5 w-3.5" />
                {editingRubricId ? "Update Rubric" : "Save Rubric"}
              </button>
            </div>
          </div>
        </div>

        {/* Assignments Manager */}
        <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-white">Writing Assignments ({visibleAssignments.length})</h3>
            <label className="inline-flex min-h-[36px] items-center gap-2 text-xs text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                className="h-4 w-4 accent-indigo-500"
              />
              Show Archived
            </label>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {visibleAssignments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                Create an assignment below to track submissions and cohort metrics.
              </div>
            ) : (
              visibleAssignments.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-xl border p-3 text-xs space-y-2 ${
                    a.is_archived ? "border-slate-800/60 bg-slate-950/50 opacity-75" : "border-slate-800 bg-slate-950"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-white">{a.name}</span>
                      {a.class_period && (
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                          {a.class_period}
                        </span>
                      )}
                      {a.is_archived && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                          Archived
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onUseAssignment(a)}
                        className="min-h-[36px] rounded-lg bg-purple-500/20 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/30"
                      >
                        Grade Draft
                      </button>
                      <button
                        onClick={async () => {
                          await cogworksApi.archiveInkwellAssignment(a.id, !a.is_archived);
                          onRefresh();
                        }}
                        title={a.is_archived ? "Unarchive" : "Archive"}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:border-amber-400/40 hover:text-amber-300"
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={async () => {
                          await cogworksApi.deleteInkwellAssignment(a.id);
                          onRefresh();
                        }}
                        title="Delete Assignment"
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:border-rose-500/40 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-slate-400">
                    Rubric: {a.rubric_name || a.rubric_id} · {a.grade_level}
                    {a.due_date ? ` · Due ${a.due_date}` : ""} · Submissions: {a.submission_count ?? 0}
                  </div>

                  {/* Rich Assignment KPI Strip */}
                  {(a.submission_count ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                      {a.avg_score != null && (
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-emerald-300">
                          Avg: {a.avg_score}%
                        </span>
                      )}
                      {a.grade_distribution && (
                        <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-slate-300">
                          A:{a.grade_distribution.A || 0} B:{a.grade_distribution.B || 0} C:
                          {a.grade_distribution.C || 0} D/F:{a.grade_distribution["D/F"] || 0}
                        </span>
                      )}
                      {(a.ai_flagged_count ?? 0) > 0 && (
                        <span className="rounded bg-rose-500/15 px-2 py-0.5 text-rose-300">
                          AI Flagged: {a.ai_flagged_count}
                        </span>
                      )}
                      {a.weakest_criterion && (
                        <span className="rounded bg-amber-500/15 px-2 py-0.5 text-amber-300">
                          Weakest: {a.weakest_criterion} ({a.weakest_criterion_pct}%)
                        </span>
                      )}
                    </div>
                  )}

                  {a.period_breakdown && a.period_breakdown.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      {a.period_breakdown.map((pb) => (
                        <span key={pb.period} className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-slate-300">
                          {pb.period}: {pb.avg_score}% ({pb.count})
                        </span>
                      ))}
                    </div>
                  )}

                  {a.prompt_text && <p className="text-slate-300 line-clamp-2">{a.prompt_text}</p>}
                </div>
              ))
            )}
          </div>

          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-xs">
            <div className="font-semibold text-indigo-300">New Assignment Prompt</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={asgnName}
                onChange={(e) => setAsgnName(e.target.value)}
                placeholder="Assignment Title"
                className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
              <select
                value={asgnRubric}
                onChange={(e) => setAsgnRubric(e.target.value)}
                className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              >
                {generalRubrics.length > 0 && (
                  <optgroup label="General Writing & AP / College">
                    {generalRubrics.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {preMedRubrics.length > 0 && (
                  <optgroup label="Pre-Med & Medical School Admissions">
                    {preMedRubrics.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {chemPhdRubrics.length > 0 && (
                  <optgroup label="Chem PhD & Graduate Research">
                    {chemPhdRubrics.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {customRubrics.length > 0 && (
                  <optgroup label="Custom Rubrics">
                    {customRubrics.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <input
                type="text"
                value={asgnPeriod}
                onChange={(e) => setAsgnPeriod(e.target.value)}
                placeholder="Default Period (optional)"
                className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
              <input
                type="text"
                value={asgnDue}
                onChange={(e) => setAsgnDue(e.target.value)}
                placeholder="Due Date (e.g. Oct 24)"
                className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <select
              value={asgnGrade}
              onChange={(e) => setAsgnGrade(e.target.value)}
              className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            >
              <option value="Elementary (K-5)">Elementary (K-5)</option>
              <option value="Middle School (6-8)">Middle School (6-8)</option>
              <option value="High School">High School</option>
              <option value="AP / IB Honors">AP / IB Honors</option>
              <option value="College / University">College / University</option>
              <option value="Pre-Med / Medical School Admissions">Pre-Med / Medical School Admissions</option>
              <option value="Chem PhD / Graduate Research">Chem PhD / Graduate Research</option>
            </select>
            <input
              type="text"
              value={asgnPrompt}
              onChange={(e) => setAsgnPrompt(e.target.value)}
              placeholder="Prompt instructions..."
              className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
            <button
              onClick={handleCreateAssignment}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-indigo-500 px-3.5 py-1.5 font-semibold text-white hover:bg-indigo-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Assignment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
