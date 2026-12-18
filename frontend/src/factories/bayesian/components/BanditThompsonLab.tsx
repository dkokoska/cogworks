import { useEffect, useMemo, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { BayesianBanditResult, BayesianCurriculum } from "../../../core/types";
import { simulateBanditArena } from "../bayesianMath";

const ARM_COLORS = ["#f43f5e", "#f59e0b", "#10b981", "#38bdf8"];

export function BanditThompsonLab({
  presets,
  initialPreset,
}: {
  presets: BayesianCurriculum["bandit_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "thompson_optimal");
  const [policy, setPolicy] = useState<"thompson" | "ucb1" | "epsilon_greedy">(matched?.policy || "thompson");
  const [epsilon, setEpsilon] = useState(matched?.epsilon ?? 0.0);
  const [driftEnabled, setDriftEnabled] = useState(matched?.drift_enabled ?? false);
  const [backendEval, setBackendEval] = useState<BayesianBanditResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setPolicy(p.policy);
    setEpsilon(p.epsilon);
    setDriftEnabled(p.drift_enabled);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setPolicy(p.policy);
    setEpsilon(p.epsilon);
    setDriftEnabled(p.drift_enabled);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateBayesianBandits({ policy, epsilon, drift_enabled: driftEnabled, horizon: 120, seed: 13 })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [policy, epsilon, driftEnabled]);

  const localRes = useMemo(
    () => simulateBanditArena({ policy, epsilon, driftEnabled, horizon: 120, seed: 13 }),
    [policy, epsilon, driftEnabled]
  );

  const posts = backendEval?.arm_posteriors ?? localRes.posteriors;
  const regretCurve = backendEval?.regret_curve ?? localRes.regretCurve;
  const maxRegret = Math.max(10, ...regretCurve.map((p) => p.regret));
  const currentPreset = presets.find((p) => p.id === presetId);

  // Beta PDF curve builder in [0, 1]
  const betaCurvePath = (a: number, b: number) => {
    const pts: { x: number; y: number }[] = [];
    let maxD = 0.01;
    for (let i = 1; i <= 49; i++) {
      const th = i / 50;
      const val = Math.pow(th, a - 1) * Math.pow(1 - th, b - 1);
      maxD = Math.max(maxD, val);
      pts.push({ x: th, y: val });
    }
    return pts
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${(10 + p.x * 280).toFixed(1)} ${(115 - (p.y / maxD) * 95).toFixed(1)}`)
      .join(" ");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Play Lab 4 · Thompson Posterior Sampling vs UCB1 &amp; Greedy Traps
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Watch Beta(α, β) belief distributions sharpen around winning arms cleanly with optimal O(ln T) cumulative regret.
          </p>
        </div>
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200">
          Regret: {(backendEval?.cumulative_regret ?? localRes.cumulativeRegret).toFixed(1)}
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
                ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3 space-y-2">
          <div className="text-[10px] font-semibold uppercase text-slate-400">Live Beta(α, β) Posteriors Per Arm</div>
          <svg viewBox="0 0 300 130" className="w-full h-auto rounded-xl bg-[#070b13]">
            {posts.map((arm, idx) => (
              <path key={arm.arm} d={betaCurvePath(arm.alpha, arm.beta)} fill="none" stroke={ARM_COLORS[idx % 4]} strokeWidth={2.2} />
            ))}
          </svg>
          <div className="text-[10px] font-semibold uppercase text-slate-400 pt-1">Cumulative Regret Trajectory</div>
          <svg viewBox="0 0 300 85" className="w-full h-auto rounded-xl bg-[#070b13]">
            <path
              d={regretCurve
                .map((pt, i, arr) => `${i === 0 ? "M" : "L"} ${(10 + (i / Math.max(1, arr.length - 1)) * 280).toFixed(1)} ${(75 - (pt.regret / maxRegret) * 60).toFixed(1)}`)
                .join(" ")}
              fill="none"
              stroke="#fbbf24"
              strokeWidth={2.2}
            />
          </svg>
          <div className="text-xs text-slate-300">{backendEval?.summary}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex gap-1.5">
            {(["thompson", "ucb1", "epsilon_greedy"] as const).map((pol) => (
              <button
                key={pol}
                type="button"
                onClick={() => setPolicy(pol)}
                className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold ${
                  policy === pol ? "border-amber-400/50 bg-amber-500/20 text-amber-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {pol === "thompson" ? "Thompson" : pol === "ucb1" ? "UCB1" : "ε-Greedy"}
              </button>
            ))}
          </div>

          {policy === "epsilon_greedy" && (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Random Exploration Rate (ε)</span>
                <span className="font-mono text-amber-300">{epsilon.toFixed(2)}</span>
              </div>
              <input type="range" min={0} max={0.4} step={0.05} value={epsilon} onChange={(e) => setEpsilon(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
          )}

          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input type="checkbox" checked={driftEnabled} onChange={(e) => setDriftEnabled(e.target.checked)} className="accent-amber-400" />
            Non-Stationary Flip (Best Arm Swaps at Step 60)
          </label>

          <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/80 p-2.5 text-xs">
            {posts.map((arm, idx) => (
              <div key={arm.arm} className="flex items-center justify-between">
                <span style={{ color: ARM_COLORS[idx % 4] }} className="font-semibold">
                  Arm {arm.arm + 1}
                </span>
                <span className="text-slate-300 font-mono">
                  mean {arm.mean.toFixed(2)} · {arm.picks} pulls
                </span>
              </div>
            ))}
          </div>

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Optimal Picks</div>
              <div className="text-sm font-bold text-emerald-300">{(backendEval?.optimal_pick_pct ?? localRes.optimalPickPct).toFixed(0)}%</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Total Wins</div>
              <div className="text-sm font-bold text-amber-300">{(backendEval?.total_reward ?? localRes.totalReward).toFixed(0)} / 120</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
