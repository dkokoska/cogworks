import React from "react";
import { BookOpen, Check, Plus, Search, X } from "lucide-react";
import type {
  ScoopInkwellAssignment,
  ScoopInkwellCandidate,
  ScoopIssue,
} from "../../../core/types";

export function ScoopInkwellPoolView({
  activeIssue,
  inkAssignments,
  inkSubs,
  inkQuery,
  setInkQuery,
  inkAssignFilter,
  setInkAssignFilter,
  inkCleanHeaders,
  setInkCleanHeaders,
  existingInkwellIds,
  importingInk,
  onImportInkwell,
}: {
  activeIssue: ScoopIssue | null;
  inkAssignments: ScoopInkwellAssignment[];
  inkSubs: ScoopInkwellCandidate[];
  inkQuery: string;
  setInkQuery: (v: string) => void;
  inkAssignFilter: string;
  setInkAssignFilter: (v: string) => void;
  inkCleanHeaders: boolean;
  setInkCleanHeaders: (v: boolean) => void;
  existingInkwellIds: Set<number>;
  importingInk: boolean;
  onImportInkwell: (ids: number[]) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div>
          <h2 className="text-sm font-bold text-white">Inkwell Essay Pool</h2>
          <p className="text-xs text-slate-400">
            Pull graded student essays directly into <strong>{activeIssue?.masthead || "Scoop"}</strong> with full bylines (editable anytime).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-200">
            <input
              type="checkbox"
              checked={inkCleanHeaders}
              onChange={(e) => setInkCleanHeaders(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 text-amber-400"
            />
            <span>Auto-clean classroom headers</span>
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={inkQuery}
              onChange={(e) => setInkQuery(e.target.value)}
              placeholder="Search essays or authors..."
              className="rounded-xl border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white"
            />
          </div>
          <select
            value={inkAssignFilter}
            onChange={(e) => setInkAssignFilter(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
          >
            <option value="all">All Assignments</option>
            {inkAssignments.map((a) => (
              <option key={a.id} value={String(a.id)}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {inkSubs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 p-10 text-center text-xs text-slate-400">
          No Inkwell essays match your filter yet. Submit or sample-grade an essay in Inkwell to pull it here!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {inkSubs.map((sub) => {
            const alreadyIn = existingInkwellIds.has(sub.id);
            return (
              <div
                key={sub.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold uppercase tracking-wider text-purple-300">
                      {sub.assignment_name || sub.grade_level}
                    </span>
                    <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-slate-300">
                      {sub.letter_grade} · {sub.overall_score} · {sub.word_count}w
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{sub.title}</h3>
                  <div className="text-xs text-amber-300 font-semibold">By {sub.student_name}</div>
                  <p className="text-xs leading-relaxed text-slate-400 line-clamp-3">{sub.excerpt}</p>
                </div>
                <button
                  type="button"
                  disabled={!activeIssue || importingInk}
                  onClick={() => onImportInkwell([sub.id])}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                    alreadyIn
                      ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                      : "bg-amber-400 text-slate-950 hover:bg-amber-300"
                  }`}
                >
                  {alreadyIn ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  <span>{alreadyIn ? "In Issue (Pull Again)" : "Add to Current Issue"}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ScoopInkwellModal({
  inkSubs,
  inkChecked,
  setInkChecked,
  inkCleanHeaders,
  setInkCleanHeaders,
  importingInk,
  onClose,
  onImportSelected,
}: {
  inkSubs: ScoopInkwellCandidate[];
  inkChecked: number[];
  setInkChecked: React.Dispatch<React.SetStateAction<number[]>>;
  inkCleanHeaders: boolean;
  setInkCleanHeaders: (v: boolean) => void;
  importingInk: boolean;
  onClose: () => void;
  onImportSelected: (ids: number[]) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-700 bg-[#0c1220] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white">Pull Essays from Inkwell</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {inkSubs.map((sub) => {
            const checked = inkChecked.includes(sub.id);
            return (
              <label
                key={sub.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs transition ${
                  checked
                    ? "border-purple-500/60 bg-purple-500/15"
                    : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setInkChecked((prev) =>
                      prev.includes(sub.id) ? prev.filter((x) => x !== sub.id) : [...prev, sub.id]
                    )
                  }
                  className="mt-1 rounded border-slate-600 bg-slate-950 text-purple-500"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-white">{sub.title}</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {sub.letter_grade} · {sub.word_count}w
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-amber-300">By {sub.student_name}</div>
                  <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{sub.excerpt}</p>
                </div>
              </label>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 px-5 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-slate-400">{inkChecked.length} selected</span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-300">
              <input
                type="checkbox"
                checked={inkCleanHeaders}
                onChange={(e) => setInkCleanHeaders(e.target.checked)}
                className="rounded border-slate-600 bg-slate-900 text-purple-400"
              />
              <span>Auto-clean headers &amp; N/A bylines</span>
            </label>
          </div>
          <button
            type="button"
            disabled={inkChecked.length === 0 || importingInk}
            onClick={() => onImportSelected(inkChecked)}
            className="rounded-xl bg-purple-500 px-4 py-2 text-xs font-bold text-white hover:bg-purple-400 disabled:opacity-45"
          >
            {importingInk ? "Importing..." : `Import ${inkChecked.length || ""} Selected`}
          </button>
        </div>
      </div>
    </div>
  );
}
