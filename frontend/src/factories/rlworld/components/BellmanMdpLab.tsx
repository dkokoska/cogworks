import { useEffect, useMemo, useState } from "react";
import { Compass } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { RlworldCurriculum, RlworldMdpResult } from "../../../core/types";
import { evaluateBellmanMdp } from "../rlworldMath";

export function BellmanMdpLab({
  presets,
  initialPreset,
}: {
  presets: RlworldCurriculum["mdp_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "deterministic_shortcut");
  const [gamma, setGamma] = useState(matched?.gamma ?? 0.95);
  const [slipProb, setSlipProb] = useState(matched?.slip_prob ?? 0.0);
  const [livingCost, setLivingCost] = useState(matched?.living_cost ?? -0.04);
  const [backendEval, setBackendEval] = useState<RlworldMdpResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setGamma(p.gamma);
    setSlipProb(p.slip_prob);
    setLivingCost(p.living_cost);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateRlworldMdp({ gamma, slip_prob: slipProb, living_cost: livingCost })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [gamma, slipProb, livingCost]);

  const localRes = useMemo(
    () => evaluateBellmanMdp({ gamma, slipProb, livingCost }),
    [gamma, slipProb, livingCost]
  );

  const cells = backendEval?.cells ?? localRes.cells;
  const path = backendEval?.path ?? localRes.path;
  const regime = backendEval?.policy_regime ?? localRes.policyRegime;
  const startV = backendEval?.start_value ?? localRes.startValue;
  const steps = backendEval?.path_steps ?? localRes.pathSteps;
  const activePreset = presets.find((p) => p.id === presetId);
  const pathSet = new Set(path.map((p) => `${p.row},${p.col}`));

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setGamma(p.gamma);
    setSlipProb(p.slip_prob);
    setLivingCost(p.living_cost);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
            Play Lab 1 · Bellman Value Iteration, Discount γ &amp; Stochastic Slip Detours
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Adjust actuator slip risk &amp; living cost on a 5×5 Lava-Bridge MDP — watch optimal arrows swap between risky shortcuts &amp; high-road detours!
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
                  ? "border-orange-400 bg-orange-500/20 text-orange-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-orange-400" />
              5×5 Converged Bellman Value Heatmap
            </span>
            <span className={regime === "safe_high_road" ? "text-emerald-300 font-bold" : "text-amber-300 font-bold"}>
              {regime === "safe_high_road" ? "Safe High-Road" : "Cliff Shortcut"}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {cells.map((cell) => {
              const onPath = pathSet.has(`${cell.row},${cell.col}`);
              const cls =
                cell.kind === "goal"
                  ? "border-emerald-400 bg-emerald-500/25 text-emerald-100"
                  : cell.kind === "lava"
                    ? "border-rose-500/60 bg-rose-500/20 text-rose-200"
                    : onPath
                      ? "border-orange-400 bg-orange-500/20 text-orange-100"
                      : "border-slate-800 bg-slate-900/80 text-slate-300";
              return (
                <div key={`${cell.row}-${cell.col}`} className={`rounded-xl border p-2 text-center ${cls}`}>
                  <div className="text-sm font-bold leading-none">{cell.arrow}</div>
                  <div className="mt-1 text-[10px] font-mono">
                    {cell.value >= 0 ? `+${cell.value.toFixed(1)}` : cell.value.toFixed(1)}
                  </div>
                  <div className="text-[9px] uppercase text-slate-400">
                    {cell.kind === "start" ? "Start" : cell.kind === "goal" ? "Goal" : cell.kind === "lava" ? "Lava" : ""}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Actuator Slip Risk</span>
                <span className="text-orange-300 font-mono">{(slipProb * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.5}
                step={0.05}
                value={slipProb}
                onChange={(e) => setSlipProb(Number(e.target.value))}
                className="w-full accent-orange-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Discount γ</span>
                <span className="text-sky-300 font-mono">{gamma.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.35}
                max={0.99}
                step={0.02}
                value={gamma}
                onChange={(e) => setGamma(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Step Living Cost</span>
                <span className="text-rose-300 font-mono">{livingCost.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-1.5}
                max={0.0}
                step={0.04}
                value={livingCost}
                onChange={(e) => setLivingCost(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Start Value V*(S)</div>
              <div className="text-lg font-bold text-orange-300 font-mono">
                {startV >= 0 ? `+${startV.toFixed(2)}` : startV.toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-400">Goal = +10, Lava = −12</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Greedy Route</div>
              <div className={`text-sm font-bold ${regime === "safe_high_road" ? "text-emerald-300" : "text-amber-300"}`}>
                {regime === "safe_high_road" ? "Safe High-Road Detour" : "Low Bridge Shortcut"}
              </div>
              <div className="text-[10px] text-slate-400">{steps} steps to Goal</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Effective Horizon</div>
              <div className="text-lg font-bold text-sky-300 font-mono">
                {(1 / Math.max(0.01, 1 - gamma)).toFixed(1)} steps
              </div>
              <div className="text-[10px] text-slate-400">1 / (1 − γ)</div>
            </div>
          </div>

          <div className="rounded-xl border border-orange-500/25 bg-orange-500/10 p-3 text-xs text-orange-100">
            {backendEval?.summary || `V(Start) = ${startV.toFixed(2)} (${regime})`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
