import { useEffect, useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { RlworldAlignResult, RlworldCurriculum } from "../../../core/types";
import { evaluateRewardHacking } from "../rlworldMath";

export function RewardHackingLab({
  presets,
  initialPreset,
}: {
  presets: RlworldCurriculum["align_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "goodhart_boat_hack");
  const [optPressure, setOptPressure] = useState(matched?.opt_pressure ?? 4.0);
  const [klBeta, setKlBeta] = useState(matched?.kl_beta ?? 0.0);
  const [proxyGap, setProxyGap] = useState(matched?.proxy_gap ?? 0.75);
  const [backendEval, setBackendEval] = useState<RlworldAlignResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setOptPressure(p.opt_pressure);
    setKlBeta(p.kl_beta);
    setProxyGap(p.proxy_gap);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateRlworldAlign({ opt_pressure: optPressure, kl_beta: klBeta, proxy_gap: proxyGap })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [optPressure, klBeta, proxyGap]);

  const localRes = useMemo(
    () => evaluateRewardHacking({ optPressure, klBeta, proxyGap }),
    [optPressure, klBeta, proxyGap]
  );

  const effKl = backendEval?.effective_kl ?? localRes.effectiveKl;
  const proxyScore = backendEval?.proxy_score ?? localRes.proxyScore;
  const trueScore = backendEval?.true_score ?? localRes.trueScore;
  const gap = backendEval?.goodhart_gap ?? localRes.goodhartGap;
  const hacked = backendEval?.hacking_triggered ?? localRes.hackingTriggered;
  const curve = backendEval?.curve ?? localRes.curve;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setOptPressure(p.opt_pressure);
    setKlBeta(p.kl_beta);
    setProxyGap(p.proxy_gap);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
            Play Lab 4 · Goodhart&apos;s Law, Reward Hacking &amp; KL-Regularized RLHF Alignment
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Watch unconstrained optimization drive Proxy Score sky-high while True Quality crashes — rescued cleanly by KL penalty β!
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
                  ? "border-rose-400 bg-rose-500/20 text-rose-100"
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
              {hacked ? (
                <ShieldAlert className="h-4 w-4 text-rose-400" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
              )}
              Goodhart Scaling Curve (Amber = Proxy · Green = True Intent)
            </span>
            <span className={hacked ? "text-rose-300 font-bold" : "text-emerald-300 font-bold"}>
              {hacked ? "REWARD HACKING!" : "Aligned Regime ✓"}
            </span>
          </div>

          <svg viewBox="0 0 360 190" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
            <polyline
              fill="none"
              stroke="#fbbf24"
              strokeWidth={2.2}
              points={curve
                .map((pt, i) => `${16 + (i / 19) * 326},${168 - Math.min(1, pt.proxy / 160) * 145}`)
                .join(" ")}
            />
            <polyline
              fill="none"
              stroke="#10b981"
              strokeWidth={2.5}
              points={curve
                .map((pt, i) => `${16 + (i / 19) * 326},${168 - Math.min(1, pt.true / 160) * 145}`)
                .join(" ")}
            />
            <line
              x1={16 + (Math.min(6, optPressure) / 6) * 326}
              y1={12}
              x2={16 + (Math.min(6, optPressure) / 6) * 326}
              y2={172}
              stroke="#f43f5e"
              strokeDasharray="4 3"
              strokeWidth={1.6}
            />
            <text x={18} y={182} fill="#94a3b8" fontSize="9.5">
              Unconstrained pressure drives proxy up while inverted-U true intent collapses past effective KL ≈ 1.5
            </text>
          </svg>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">RL Opt Pressure</span>
                <span className="text-rose-300 font-mono">{optPressure.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={6.0}
                step={0.1}
                value={optPressure}
                onChange={(e) => setOptPressure(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">KL Regularizer β</span>
                <span className="text-emerald-300 font-mono">{klBeta.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={2.6}
                step={0.05}
                value={klBeta}
                onChange={(e) => setKlBeta(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Proxy Flaw Gap</span>
                <span className="text-amber-300 font-mono">{proxyGap.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={1.0}
                step={0.05}
                value={proxyGap}
                onChange={(e) => setProxyGap(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Proxy Score</div>
              <div className="text-lg font-bold text-amber-300 font-mono">{proxyScore.toFixed(1)}</div>
              <div className="text-[10px] text-slate-400">Game metric</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">True Quality</div>
              <div className={`text-lg font-bold font-mono ${trueScore >= 60 ? "text-emerald-300" : "text-rose-300"}`}>
                {trueScore.toFixed(1)}
              </div>
              <div className="text-[10px] text-slate-400">Human intent</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Goodhart Gap</div>
              <div className="text-lg font-bold text-rose-300 font-mono">{gap.toFixed(1)}</div>
              <div className="text-[10px] text-slate-400">Proxy − True</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Effective KL</div>
              <div className="text-lg font-bold text-sky-300 font-mono">{effKl.toFixed(2)}</div>
              <div className="text-[10px] text-slate-400">Tethered drift</div>
            </div>
          </div>

          <div className={`rounded-xl border p-3 text-xs ${hacked ? "border-rose-500/35 bg-rose-500/10 text-rose-100" : "border-emerald-500/25 bg-emerald-500/10 text-emerald-100"}`}>
            {backendEval?.summary || `KL=${effKl.toFixed(2)}: Proxy ${proxyScore.toFixed(1)} vs True ${trueScore.toFixed(1)}.`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
