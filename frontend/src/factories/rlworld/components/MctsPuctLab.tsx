import { useEffect, useMemo, useState } from "react";
import { GitBranch } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { RlworldCurriculum, RlworldMctsResult } from "../../../core/types";
import { evaluateMctsPuct } from "../rlworldMath";

export function MctsPuctLab({
  presets,
  initialPreset,
}: {
  presets: RlworldCurriculum["mcts_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "puct_escapes_trap");
  const [cPuct, setCPuct] = useState(matched?.c_puct ?? 1.6);
  const [simulations, setSimulations] = useState(matched?.simulations ?? 120);
  const [priorBiasTrap, setPriorBiasTrap] = useState(matched?.prior_bias_trap ?? true);
  const [backendEval, setBackendEval] = useState<RlworldMctsResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setCPuct(p.c_puct);
    setSimulations(p.simulations);
    setPriorBiasTrap(p.prior_bias_trap);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateRlworldMcts({ c_puct: cPuct, simulations, prior_bias_trap: priorBiasTrap, seed: 17 })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [cPuct, simulations, priorBiasTrap]);

  const localRes = useMemo(
    () => evaluateMctsPuct({ cPuct, simulations, priorBiasTrap, seed: 17 }),
    [cPuct, simulations, priorBiasTrap]
  );

  const chosen = backendEval?.chosen_move ?? localRes.chosenMove;
  const escaped = backendEval?.escaped_trap ?? localRes.escapedTrap;
  const arms = backendEval?.arms ?? localRes.arms;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setCPuct(p.c_puct);
    setSimulations(p.simulations);
    setPriorBiasTrap(p.prior_bias_trap);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Play Lab 3 · AlphaZero Monte Carlo Tree Search (PUCT) &amp; Deceptive Prior Traps
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Watch deep PUCT tree lookahead refute a 68%-prior tactical blunder on Move A and steer majority visits onto Move B!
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
                  ? "border-sky-400 bg-sky-500/20 text-sky-100"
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
              <GitBranch className="h-4 w-4 text-sky-400" />
              Root Candidate Tree Branches ({simulations} Rollouts)
            </span>
            <span className={escaped ? "text-emerald-300 font-bold" : "text-rose-300 font-bold"}>
              {escaped ? "Chose Move B · Escaped Trap ✓" : `Chose ${chosen} · Fell Into Trap!`}
            </span>
          </div>

          <div className="space-y-2.5">
            {arms.map((arm) => {
              const isSelected = arm.move === chosen;
              return (
                <div
                  key={arm.move}
                  className={`rounded-xl border p-3 space-y-1.5 ${
                    isSelected
                      ? arm.move === "B"
                        ? "border-emerald-400/60 bg-emerald-500/10"
                        : "border-rose-400/60 bg-rose-500/10"
                      : "border-slate-800 bg-slate-900/75"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{arm.label}</span>
                    <span className="font-mono text-sky-300">
                      {arm.visits} visits ({arm.visit_pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${arm.move === "B" ? "bg-emerald-400" : arm.move === "A" ? "bg-rose-400" : "bg-sky-400"}`}
                      style={{ width: `${arm.visit_pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10.5px] font-mono text-slate-400">
                    <span>Policy Prior P = {arm.prior.toFixed(2)}</span>
                    <span>Backed Q = {arm.q_value >= 0 ? `+${arm.q_value.toFixed(2)}` : arm.q_value.toFixed(2)}</span>
                    <span>True Value = {arm.true_minimax >= 0 ? `+${arm.true_minimax}` : arm.true_minimax}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Simulations Budget</span>
                <span className="text-sky-300 font-mono">{simulations} rollouts</span>
              </div>
              <input
                type="range"
                min={8}
                max={200}
                step={4}
                value={simulations}
                onChange={(e) => setSimulations(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Exploration c_puct</span>
                <span className="text-indigo-300 font-mono">{cPuct.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.15}
                max={3.5}
                step={0.05}
                value={cPuct}
                onChange={(e) => setCPuct(Number(e.target.value))}
                className="w-full accent-indigo-400"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => setPriorBiasTrap((v) => !v)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              priorBiasTrap ? "border-rose-400 bg-rose-500/15 text-rose-100" : "border-slate-700 bg-slate-950 text-slate-300"
            }`}
          >
            Deceptive 68% Policy Bias on Trap A: {priorBiasTrap ? "ENABLED" : "OFF"}
          </button>

          <div className="rounded-xl border border-sky-500/25 bg-sky-500/10 p-3 text-xs text-sky-100">
            {backendEval?.summary || `PUCT chose Move ${chosen} over ${simulations} simulations.`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
