import { useEffect, useMemo, useState } from "react";
import { Terminal } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { CodingCurriculum, CodingExecResult } from "../../../core/types";
import { evaluateExecutionTrace } from "../codingMath";

export function ExecTraceLab({
  presets,
  initialPreset,
}: {
  presets: CodingCurriculum["exec_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "sum_loop_5");
  const [programId, setProgramId] = useState<CodingExecResult["program_id"]>(
    matched?.program_id ?? "sum_loop"
  );
  const [nValue, setNValue] = useState(matched?.n_value ?? 5);
  const [selectedStep, setSelectedStep] = useState(1);
  const [backendEval, setBackendEval] = useState<CodingExecResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setProgramId(p.program_id);
    setNValue(p.n_value);
    setSelectedStep(1);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateCodingExec({ program_id: programId, n_value: nValue, step_limit: 24 })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [programId, nValue]);

  const localRes = useMemo(
    () => evaluateExecutionTrace({ programId, nValue, stepLimit: 24 }),
    [programId, nValue]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);
  const curStep =
    res.steps[Math.min(Math.max(0, selectedStep - 1), Math.max(0, res.steps.length - 1))];

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setProgramId(p.program_id);
    setNValue(p.n_value);
    setSelectedStep(1);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Play Lab 1 · Step-by-Step Execution Trace &amp; Heap Reference Aliasing
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Scrub execution step-by-step to watch variable state evolve in time and expose shared-list aliasing vs `.copy()` isolation!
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
                  ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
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
            <Terminal className="h-4 w-4 text-emerald-400" />
            Program &amp; Execution Scrubber
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Input Parameter n</span>
                <span className="font-mono text-emerald-300">{nValue}</span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                step={1}
                value={nValue}
                onChange={(e) => {
                  setNValue(Number(e.target.value));
                  setSelectedStep(1);
                }}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Inspect Execution Step</span>
                <span className="font-mono text-sky-300">
                  Step {curStep?.step_num ?? 1} / {res.total_steps}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={Math.max(1, res.total_steps)}
                step={1}
                value={Math.min(selectedStep, Math.max(1, res.total_steps))}
                onChange={(e) => setSelectedStep(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>
          </div>

          {curStep && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2 text-xs">
              <div className="text-[10.5px] font-bold uppercase text-sky-400">
                Line {curStep.line_no} Memory Snapshot
              </div>
              <div className="font-mono text-slate-100 bg-slate-900 rounded-lg px-2.5 py-1.5 border border-slate-800">
                {curStep.code_line}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {Object.entries(curStep.vars).map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-1 font-mono text-[11px]">
                    <span className="text-slate-400">{k}:</span>{" "}
                    <span className="text-emerald-300">{String(v)}</span>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-slate-300">{curStep.note}</div>
            </div>
          )}

          {activePreset && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Timeline State Table (Click Any Step)</div>
            <div className="text-[11px] font-mono text-slate-400">{res.total_steps} steps</div>
          </div>

          <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
            {res.steps.map((st) => {
              const active = curStep?.step_num === st.step_num;
              return (
                <button
                  key={st.step_num}
                  type="button"
                  onClick={() => setSelectedStep(st.step_num)}
                  className={`w-full text-left rounded-xl border px-3 py-2 text-xs transition flex items-center justify-between gap-2 ${
                    active
                      ? "border-emerald-500/60 bg-emerald-500/10 text-white"
                      : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-sky-400 mr-2">#{st.step_num}</span>
                    <span className="font-mono">{st.code_line}</span>
                  </div>
                  <div className="shrink-0 font-mono text-[10.5px] text-emerald-300">
                    {Object.entries(st.vars)
                      .map(([k, v]) => `${k}=${v}`)
                      .join(" · ")}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs text-slate-300">
            {res.summary}
          </div>
        </div>
      </div>
    </div>
  );
}
