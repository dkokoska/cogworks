import { useEffect, useState } from "react";
import { Scissors } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { BayesianCausalResult, BayesianCurriculum } from "../../../core/types";
import { solveCausalDag } from "../bayesianMath";

export function CausalSurgeryLab({
  presets,
  initialPreset,
}: {
  presets: BayesianCurriculum["causal_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "confounder_simpson");
  const [scenario, setScenario] = useState<"confounder_simpson" | "collider_berkson_trap" | "mediator_indirect">(
    matched?.scenario || "confounder_simpson"
  );
  const [applyDo, setApplyDo] = useState(matched?.apply_do ?? false);
  const [conditionZ, setConditionZ] = useState(matched?.condition_z ?? false);
  const [backendEval, setBackendEval] = useState<BayesianCausalResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setScenario(p.scenario);
    setApplyDo(p.apply_do);
    setConditionZ(p.condition_z);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setScenario(p.scenario);
    setApplyDo(p.apply_do);
    setConditionZ(p.condition_z);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateBayesianCausal({ scenario, apply_do: applyDo, condition_z: conditionZ })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [scenario, applyDo, conditionZ]);

  const localRes = solveCausalDag(scenario, applyDo, conditionZ);
  const est = backendEval?.estimated_effect ?? localRes.estimatedEffect;
  const trueAte = backendEval?.true_ate ?? localRes.trueAte;
  const bias = backendEval?.bias_error ?? localRes.biasError;
  const nodes = backendEval?.nodes ?? [];
  const edges = backendEval?.edges ?? [];
  const nodeMap = new globalThis.Map(nodes.map((n) => [n.id, n]));
  const currentPreset = presets.find((p) => p.id === presetId);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            Play Lab 2 · Judea Pearl Causal DAGs, do(X) Surgery &amp; Colliders
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Sever confounder backdoors via do(X) surgery and see why naive conditioning on colliders fabricates fake correlations.
          </p>
        </div>
        <div
          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
            bias < 0.05
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/15 text-rose-200"
          }`}
        >
          {bias < 0.05 ? `Exact ATE = ${trueAte >= 0 ? "+" : ""}${trueAte.toFixed(2)}` : `Biased Estimate (${est >= 0 ? "+" : ""}${est.toFixed(2)} vs ${trueAte >= 0 ? "+" : ""}${trueAte.toFixed(2)})`}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              presetId === p.id
                ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3 space-y-2">
          <svg viewBox="0 0 360 260" className="w-full h-auto rounded-xl bg-[#070b13]">
            <defs>
              <marker id="bay-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6 Z" fill="#38bdf8" />
              </marker>
              <marker id="bay-cut" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6 Z" fill="#ef4444" />
              </marker>
            </defs>
            {edges.map((ed, idx) => {
              const s = nodeMap.get(ed.src);
              const d = nodeMap.get(ed.dst);
              if (!s || !d) return null;
              const dx = d.x - s.x;
              const dy = d.y - s.y;
              const dist = Math.hypot(dx, dy) || 1;
              const x1 = s.x + (dx / dist) * 28;
              const y1 = s.y + (dy / dist) * 28;
              const x2 = d.x - (dx / dist) * 28;
              const y2 = d.y - (dy / dist) * 28;
              return (
                <g key={idx}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={ed.severed ? "#ef4444" : "#38bdf8"}
                    strokeDasharray={ed.severed ? "4 4" : undefined}
                    strokeOpacity={ed.severed ? 0.45 : 0.9}
                    strokeWidth={2.2}
                    markerEnd={ed.severed ? "url(#bay-cut)" : "url(#bay-arrow)"}
                  />
                  {ed.severed && (
                    <text x={(x1 + x2) / 2 - 14} y={(y1 + y2) / 2} fill="#fb7185" fontSize={12} fontWeight="bold">
                      ✂ CUT
                    </text>
                  )}
                </g>
              );
            })}
            {nodes.map((nd) => {
              const isConditioned = nd.id === "Z" && conditionZ;
              const isDo = nd.id === "X" && applyDo;
              return (
                <g key={nd.id}>
                  <circle
                    cx={nd.x}
                    cy={nd.y}
                    r={26}
                    fill={isConditioned ? "#312e81" : isDo ? "#064e3b" : "#0f172a"}
                    stroke={isConditioned ? "#a855f7" : isDo ? "#34d399" : "#38bdf8"}
                    strokeWidth={2.2}
                  />
                  <text x={nd.x} y={nd.y + 4} textAnchor="middle" fill="#f8fafc" fontSize={14} fontWeight="bold">
                    {nd.id}
                  </text>
                  <text x={nd.x} y={nd.y + 42} textAnchor="middle" fill="#94a3b8" fontSize={10}>
                    {nd.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="text-xs text-slate-300">{backendEval?.verdict}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex gap-1.5">
            {(["confounder_simpson", "collider_berkson_trap", "mediator_indirect"] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScenario(sc)}
                className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold ${
                  scenario === sc ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {sc === "confounder_simpson" ? "Confounder" : sc === "collider_berkson_trap" ? "Collider" : "Mediator"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setApplyDo((v) => !v)}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-xl border py-2 text-xs font-semibold transition ${
              applyDo
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                : "border-slate-700 bg-slate-950/70 text-slate-200 hover:border-slate-500"
            }`}
          >
            <Scissors className="h-3.5 w-3.5" />
            {applyDo ? "do(X) Surgery ACTIVE (Incoming Arrows Severed)" : "Apply do(X) Surgery (Cut Confounders)"}
          </button>

          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-1">
            <input type="checkbox" checked={conditionZ} onChange={(e) => setConditionZ(e.target.checked)} className="accent-purple-400" />
            Condition / Stratify on Z in Regression
          </label>

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">True ATE</div>
              <div className="text-sm font-bold text-emerald-300">{trueAte >= 0 ? "+" : ""}{trueAte.toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Estimated</div>
              <div className={`text-sm font-bold ${bias < 0.05 ? "text-cyan-300" : "text-rose-400"}`}>
                {est >= 0 ? "+" : ""}{est.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Causal Bias</div>
              <div className={`text-sm font-bold ${bias < 0.05 ? "text-emerald-300" : "text-rose-400"}`}>{bias.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
