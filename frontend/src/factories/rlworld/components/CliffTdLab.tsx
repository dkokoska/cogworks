import { useEffect, useMemo, useState } from "react";
import { Footprints } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { RlworldCliffResult, RlworldCurriculum } from "../../../core/types";
import { evaluateCliffTd } from "../rlworldMath";

export function CliffTdLab({
  presets,
  initialPreset,
}: {
  presets: RlworldCurriculum["cliff_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "sarsa_safe_rim");
  const [algorithm, setAlgorithm] = useState<"sarsa" | "q_learning">(matched?.algorithm || "sarsa");
  const [epsilon, setEpsilon] = useState(matched?.epsilon ?? 0.12);
  const [alpha, setAlpha] = useState(matched?.alpha ?? 0.35);
  const [episodes, setEpisodes] = useState(matched?.episodes ?? 220);
  const [backendEval, setBackendEval] = useState<RlworldCliffResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setAlgorithm(p.algorithm);
    setEpsilon(p.epsilon);
    setAlpha(p.alpha);
    setEpisodes(p.episodes);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateRlworldCliff({ algorithm, epsilon, alpha, episodes, seed: 31 })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [algorithm, epsilon, alpha, episodes]);

  const localRes = useMemo(
    () => evaluateCliffTd({ algorithm, epsilon, alpha, episodes, seed: 31 }),
    [algorithm, epsilon, alpha, episodes]
  );

  const avgRet = backendEval?.avg_return_last50 ?? localRes.avgReturnLast50;
  const falls = backendEval?.cliff_falls ?? localRes.cliffFalls;
  const safeRim = backendEval?.safe_rim_used ?? localRes.safeRimUsed;
  const path = backendEval?.learned_path ?? localRes.learnedPath;
  const curve = backendEval?.return_curve ?? localRes.returnCurve;
  const pathSet = new Set(path.map((p) => `${p.row},${p.col}`));
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setAlgorithm(p.algorithm);
    setEpsilon(p.epsilon);
    setAlpha(p.alpha);
    setEpisodes(p.episodes);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Play Lab 2 · Cliff Walking Paradox: Off-Policy Q-Learning vs. On-Policy SARSA
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare how greedy max Q(s′,a′) hugs dangerous cliffs while SARSA accounts for ε slips to climb safely inland!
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
                  ? "border-amber-400 bg-amber-500/20 text-amber-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Footprints className="h-4 w-4 text-amber-400" />
              4×8 Learned Policy Path
            </span>
            <span className={safeRim ? "text-emerald-300 font-bold" : "text-rose-300 font-bold"}>
              {safeRim ? "Safe Inland Corridor" : "Cliff-Hugging Highway"}
            </span>
          </div>

          <div className="grid grid-cols-8 gap-1">
            {Array.from({ length: 32 }).map((_, idx) => {
              const r = Math.floor(idx / 8);
              const c = idx % 8;
              const isCliff = r === 3 && c >= 1 && c <= 6;
              const isStart = r === 3 && c === 0;
              const isGoal = r === 3 && c === 7;
              const onPath = pathSet.has(`${r},${c}`);
              const cls = isGoal
                ? "border-emerald-400 bg-emerald-500/30 text-emerald-100"
                : isCliff
                  ? "border-rose-500/60 bg-rose-500/20 text-rose-300"
                  : isStart
                    ? "border-sky-400 bg-sky-500/25 text-sky-100"
                    : onPath
                      ? "border-amber-400 bg-amber-500/25 text-amber-100"
                      : "border-slate-800 bg-slate-900/70 text-slate-500";
              return (
                <div key={idx} className={`h-11 rounded-lg border flex items-center justify-center text-[10px] font-bold ${cls}`}>
                  {isGoal ? "Goal" : isStart ? "Start" : isCliff ? "Cliff" : onPath ? "●" : "·"}
                </div>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-slate-300">
              Online Episode Return Learning Curve (Top = Higher Reward)
            </div>
            <svg viewBox="0 0 340 76" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
              <polyline
                fill="none"
                stroke={algorithm === "sarsa" ? "#10b981" : "#f43f5e"}
                strokeWidth={2}
                points={curve
                  .map((pt, i) => {
                    const yNorm = Math.max(0, Math.min(1, (pt.ret + 120) / 110));
                    return `${14 + (i / Math.max(1, curve.length - 1)) * 312},${68 - yNorm * 56}`;
                  })
                  .join(" ")}
              />
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-300">TD Algorithm</span>
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value as "sarsa" | "q_learning")}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
              >
                <option value="sarsa">SARSA (On-Policy)</option>
                <option value="q_learning">Q-Learning (Off-Policy)</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Exploration ε</span>
                <span className="text-amber-300 font-mono">{(epsilon * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={0.3}
                step={0.01}
                value={epsilon}
                onChange={(e) => setEpsilon(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Step Size α</span>
                <span className="text-sky-300 font-mono">{alpha.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.7}
                step={0.05}
                value={alpha}
                onChange={(e) => setAlpha(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Online Avg Return</div>
              <div className={`text-lg font-bold font-mono ${avgRet > -32 ? "text-emerald-300" : "text-rose-300"}`}>
                {avgRet.toFixed(1)}
              </div>
              <div className="text-[10px] text-slate-400">Last 50 episodes</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Total Cliff Falls</div>
              <div className="text-lg font-bold text-rose-300 font-mono">{falls}</div>
              <div className="text-[10px] text-slate-400">−100 penalty each</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Path Length</div>
              <div className="text-lg font-bold text-white font-mono">{Math.max(0, path.length - 1)} steps</div>
              <div className="text-[10px] text-slate-400">{safeRim ? "Avoids cliff edge" : "Edges cliff row"}</div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            {backendEval?.summary || `${algorithm}: avg return ${avgRet.toFixed(1)}, ${falls} falls.`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
