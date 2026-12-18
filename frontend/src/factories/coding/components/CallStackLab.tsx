import { useEffect, useMemo, useState } from "react";
import { Layers } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { CodingCurriculum, CodingStackResult } from "../../../core/types";
import { evaluateCallStack } from "../codingMath";

export function CallStackLab({
  presets,
  initialPreset,
}: {
  presets: CodingCurriculum["stack_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "fact_5_unwind");
  const [mode, setMode] = useState<CodingStackResult["mode"]>(matched?.mode ?? "factorial");
  const [nArg, setNArg] = useState(matched?.n_arg ?? 5);
  const [memoize, setMemoize] = useState(matched?.memoize ?? false);
  const [backendEval, setBackendEval] = useState<CodingStackResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setNArg(p.n_arg);
    setMemoize(p.memoize);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateCodingStack({ mode, n_arg: nArg, memoize })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, nArg, memoize]);

  const localRes = useMemo(
    () => evaluateCallStack({ mode, nArg, memoize }),
    [mode, nArg, memoize]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setNArg(p.n_arg);
    setMemoize(p.memoize);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Play Lab 2 · LIFO Call Stack, Missing Base Case Overflow &amp; Memoization
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Watch nested function frames push down RAM, crash cleanly without base cases, or prune duplicate Fibonacci calls with Memoization!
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
                  ? "border-amber-500/60 bg-amber-500/15 text-amber-200"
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
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-amber-400" />
              Recursion Kernel &amp; Memo Cache
            </div>
            <div className="flex gap-1 flex-wrap">
              {(["factorial", "fibonacci", "power_fast", "countdown_bug"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-md border px-2 py-1 text-[10.5px] font-semibold ${
                    mode === m
                      ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                      : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Input Argument n</span>
                <span className="font-mono text-amber-300">{res.n_arg}</span>
              </div>
              <input
                type="range"
                min={1}
                max={mode === "fibonacci" ? 8 : mode === "factorial" ? 7 : 12}
                step={1}
                value={res.n_arg}
                onChange={(e) => setNArg(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 cursor-pointer">
              <span className="text-slate-200 font-semibold">Memoize Cache (O(1) repeat hits)</span>
              <input
                type="checkbox"
                checked={memoize}
                onChange={(e) => setMemoize(e.target.checked)}
                className="h-4 w-4 accent-purple-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Total Calls</div>
              <div className="font-mono text-base font-bold text-white">{res.total_calls}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Max Depth</div>
              <div className={`font-mono text-base font-bold ${res.overflowed ? "text-rose-400" : "text-sky-300"}`}>
                {res.max_depth}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Return Val</div>
              <div className={`font-mono text-base font-bold ${res.overflowed ? "text-rose-400" : "text-emerald-300"}`}>
                {res.overflowed ? "CRASH" : res.result}
              </div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Nested Call Stack Trace (Indented by Depth)</div>
            <div className="text-[11px] font-mono text-purple-300">
              {res.frames.filter((f) => f.cache_hit).length} cache hit(s)
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
            {res.frames.map((fr, idx) => (
              <div
                key={idx}
                style={{ marginLeft: `${Math.min(fr.depth - 1, 7) * 14}px` }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs flex items-center justify-between ${
                  fr.cache_hit
                    ? "border-purple-500/40 bg-purple-500/10 text-purple-200"
                    : fr.ret_val === null
                    ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                    : "border-slate-800 bg-slate-950 text-slate-200"
                }`}
              >
                <div className="font-mono">
                  <span className="text-slate-500 mr-1.5">d{fr.depth}</span>
                  {fr.label}
                </div>
                <div className="font-mono text-[11px]">
                  {fr.cache_hit ? "CACHE HIT => " : "=> "}
                  <span className={fr.ret_val === null ? "text-rose-400" : "text-emerald-300"}>
                    {fr.ret_val === null ? "UNRESOLVED" : fr.ret_val}
                  </span>
                </div>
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
