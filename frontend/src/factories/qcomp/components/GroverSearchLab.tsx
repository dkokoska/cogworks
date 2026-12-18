import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { QcompCurriculum, QcompGroverResult } from "../../../core/types";
import { evaluateGroverSearch } from "../qcompMath";

export function GroverSearchLab({
  presets,
  initialPreset,
}: {
  presets: QcompCurriculum["grover_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "grover_optimal_k3");
  const [nQubits, setNQubits] = useState(matched?.n_qubits ?? 4);
  const [targetIndex, setTargetIndex] = useState(matched?.target_index ?? 11);
  const [iterations, setIterations] = useState(matched?.iterations ?? 3);
  const [backendEval, setBackendEval] = useState<QcompGroverResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setNQubits(p.n_qubits);
    setTargetIndex(p.target_index);
    setIterations(p.iterations);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateQcompGrover({ target_index: targetIndex, iterations, n_qubits: nQubits })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [targetIndex, iterations, nQubits]);

  const localRes = useMemo(
    () => evaluateGroverSearch({ targetIndex, iterations, nQubits }),
    [targetIndex, iterations, nQubits]
  );

  const amplitudes = backendEval?.amplitudes ?? localRes.amplitudes;
  const probCurve = backendEval?.prob_curve ?? localRes.probCurve;
  const targetProb = backendEval?.target_prob_pct ?? localRes.targetProbPct;
  const optimalK = backendEval?.optimal_k ?? localRes.optimalK;
  const isOver = backendEval?.is_overrotated ?? localRes.isOverrotated;
  const rotDeg = backendEval?.rotation_deg ?? localRes.rotationDeg;
  const nStates = backendEval?.n_states ?? localRes.nStates;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setNQubits(p.n_qubits);
    setTargetIndex(p.target_index);
    setIterations(p.iterations);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
            Play Lab 2 · Grover Oracle Phase Flip &amp; O(√N) Amplitude Amplification
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Step Grover iterations k toward k* ≈ (π/4)√N — then push past k* to see unitary over-rotation drop probability!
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
                  ? "border-indigo-400 bg-indigo-500/20 text-indigo-100"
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
              <Search className="h-4 w-4 text-indigo-400" />
              State Amplitude Distribution (Click target bar)
            </span>
            <span className="font-mono text-indigo-300">
              {nStates} basis states · θ = {rotDeg.toFixed(1)}°
            </span>
          </div>

          <svg viewBox="0 0 360 190" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
            <line x1={12} y1={135} x2={348} y2={135} stroke="#334155" strokeWidth={1} />
            {amplitudes.map((bar, idx) => {
              const bw = 320 / Math.max(8, amplitudes.length);
              const x = 18 + idx * bw;
              const h = Math.min(115, Math.abs(bar.amp) * 115);
              const y = bar.amp >= 0 ? 135 - h : 135;
              const fill = bar.is_target ? (isOver ? "#f43f5e" : "#10b981") : "#6366f1";
              return (
                <g
                  key={bar.index}
                  onClick={() => setTargetIndex(bar.index)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x + 2}
                    y={y}
                    width={Math.max(6, bw - 5)}
                    height={Math.max(2, h)}
                    rx={2}
                    fill={fill}
                    fillOpacity={bar.is_target ? 0.95 : 0.65}
                  />
                  {bar.is_target && (
                    <text
                      x={x + bw / 2}
                      y={162}
                      textAnchor="middle"
                      fill="#10b981"
                      fontSize="9.5"
                      fontWeight="bold"
                    >
                      {bar.state}
                    </text>
                  )}
                </g>
              );
            })}
            <text x={18} y={180} fill="#94a3b8" fontSize="9.5">
              Green = Amplified Target State · Click any bar to move Oracle Mark
            </text>
          </svg>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Grover Iterations k</span>
                <span className="text-indigo-300 font-mono">
                  {iterations} (k* = {optimalK})
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={8}
                step={1}
                value={iterations}
                onChange={(e) => setIterations(Number(e.target.value))}
                className="w-full accent-indigo-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-300">Search Space Size (2ⁿ)</span>
              <select
                value={nQubits}
                onChange={(e) => setNQubits(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
              >
                <option value={3}>3 Qubits (N = 8 states)</option>
                <option value={4}>4 Qubits (N = 16 states)</option>
                <option value={5}>5 Qubits (N = 32 states)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Target Odds</div>
              <div className={`text-lg font-bold font-mono ${targetProb > 80 ? "text-emerald-300" : isOver ? "text-rose-300" : "text-indigo-300"}`}>
                {targetProb.toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-400">vs {(100 / nStates).toFixed(1)}% uniform</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Classical Avg</div>
              <div className="text-lg font-bold text-white font-mono">{nStates / 2} tries</div>
              <div className="text-[10px] text-slate-400">Grover k* = {optimalK}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Phase Regime</div>
              <div className={`text-sm font-bold ${isOver ? "text-rose-300" : "text-emerald-300"}`}>
                {isOver ? "Over-Rotated!" : iterations === optimalK ? "Optimal Peak" : "Amplifying"}
              </div>
              <div className="text-[10px] text-slate-400">(2k+1)θ = {rotDeg.toFixed(0)}°</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-300">
              Periodic Probability Oscillation P(target) vs Iterations k = 0..8
            </div>
            <svg viewBox="0 0 340 72" className="w-full">
              <polyline
                fill="none"
                stroke="#818cf8"
                strokeWidth={2.2}
                points={probCurve.map((pt) => `${18 + pt.k * 38},${62 - (pt.prob_pct / 100) * 52}`).join(" ")}
              />
              {probCurve.map((pt) => (
                <circle
                  key={pt.k}
                  cx={18 + pt.k * 38}
                  cy={62 - (pt.prob_pct / 100) * 52}
                  r={pt.k === iterations ? 4.5 : 2.5}
                  fill={pt.k === iterations ? "#10b981" : "#c7d2fe"}
                />
              ))}
            </svg>
          </div>

          <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-3 text-xs text-indigo-100">
            {backendEval?.summary || `N=${nStates}, k=${iterations}: target prob ${targetProb.toFixed(1)}%.`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
