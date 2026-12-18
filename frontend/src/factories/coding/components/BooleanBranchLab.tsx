import { useEffect, useMemo, useState } from "react";
import { GitBranch } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { CodingCurriculum, CodingLogicResult } from "../../../core/types";
import { evaluateBooleanBranch } from "../codingMath";

export function BooleanBranchLab({
  presets,
  initialPreset,
}: {
  presets: CodingCurriculum["logic_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "null_guard_safe");
  const [opMode, setOpMode] = useState<CodingLogicResult["op_mode"]>(matched?.op_mode ?? "and_guard");
  const [condA, setCondA] = useState(matched?.cond_a ?? false);
  const [condB, setCondB] = useState(matched?.cond_b ?? true);
  const [condC, setCondC] = useState(matched?.cond_c ?? true);
  const [backendEval, setBackendEval] = useState<CodingLogicResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setOpMode(p.op_mode);
    setCondA(p.cond_a);
    setCondB(p.cond_b);
    setCondC(p.cond_c);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateCodingLogic({ op_mode: opMode, cond_a: condA, cond_b: condB, cond_c: condC })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [opMode, condA, condB, condC]);

  const localRes = useMemo(
    () => evaluateBooleanBranch({ opMode, condA, condB, condC }),
    [opMode, condA, condB, condC]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setOpMode(p.op_mode);
    setCondA(p.cond_a);
    setCondB(p.cond_b);
    setCondC(p.cond_c);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Play Lab 3 · Boolean Short-Circuit Guards &amp; De Morgan Transformations
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Toggle A, B, and C inputs to verify which branches execute, which risky checks stay safely skipped, and how De Morgan flips gates!
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                presetId === p.id
                  ? "border-sky-500/60 bg-sky-500/15 text-sky-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-sky-400" />
            Boolean Inputs &amp; Guard Pattern
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { label: "Input A", val: condA, toggle: () => setCondA(!condA) },
              { label: "Input B", val: condB, toggle: () => setCondB(!condB) },
              { label: "Input C", val: condC, toggle: () => setCondC(!condC) },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.toggle}
                className={`rounded-xl border p-2.5 text-center font-mono font-bold transition ${
                  item.val
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-200"
                }`}
              >
                <div className="text-[10px] text-slate-400 font-sans">{item.label}</div>
                <div>{item.val ? "TRUE" : "FALSE"}</div>
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1 text-xs">
            <div className="text-[10.5px] font-bold uppercase text-slate-400">Formula &amp; Outcome</div>
            <div className="font-mono text-sm font-bold text-white">{res.truth_equiv}</div>
            <div className={`font-semibold ${res.result_bool ? "text-emerald-300" : "text-amber-300"}`}>
              Result: {String(res.result_bool).toUpperCase()} · {res.branch_taken}
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Runtime Evaluation Trace</div>
            <span
              className={`rounded-md border px-2 py-0.5 text-[10.5px] font-bold ${
                res.short_circuited
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              {res.short_circuited ? "SHORT-CIRCUITED" : "FULL EVALUATION"}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            {res.evaluated_nodes.map((node, i) => (
              <div key={i} className="rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 font-mono text-sky-100">
                ✓ EVALUATED: {node}
              </div>
            ))}
            {res.skipped_nodes.map((node, i) => (
              <div key={i} className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 font-mono text-emerald-200">
                ⚡ {node}
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs text-slate-300">
            {res.summary}
          </div>
        </div>
      </div>
    </div>
  );
}
