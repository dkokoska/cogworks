import { useEffect, useMemo, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { BayesianActiveInfResult, BayesianCurriculum } from "../../../core/types";
import { simulateActiveInfMaze } from "../bayesianMath";

export function ActiveInferenceLab({
  presets,
  initialPreset,
}: {
  presets: BayesianCurriculum["activeinf_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "active_epistemic_cue");
  const [policyMode, setPolicyMode] = useState<"active_inference" | "greedy_pragmatic" | "pure_epistemic">(
    matched?.policy_mode || "active_inference"
  );
  const [epistemicWeight, setEpistemicWeight] = useState(matched?.epistemic_weight ?? 1.0);
  const [pragmaticWeight, setPragmaticWeight] = useState(matched?.pragmatic_weight ?? 1.0);
  const [cueReliability, setCueReliability] = useState(matched?.cue_reliability ?? 0.92);
  const [backendEval, setBackendEval] = useState<BayesianActiveInfResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setPolicyMode(p.policy_mode);
    setEpistemicWeight(p.epistemic_weight);
    setPragmaticWeight(p.pragmatic_weight);
    setCueReliability(p.cue_reliability);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setPolicyMode(p.policy_mode);
    setEpistemicWeight(p.epistemic_weight);
    setPragmaticWeight(p.pragmatic_weight);
    setCueReliability(p.cue_reliability);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateBayesianActiveInf({
        policy_mode: policyMode,
        epistemic_weight: epistemicWeight,
        pragmatic_weight: pragmaticWeight,
        cue_reliability: cueReliability,
        trials: 40,
        seed: 11,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [policyMode, epistemicWeight, pragmaticWeight, cueReliability]);

  const localRes = useMemo(
    () =>
      simulateActiveInfMaze({
        policyMode,
        epistemicWeight,
        pragmaticWeight,
        cueReliability,
        trials: 40,
        seed: 11,
      }),
    [policyMode, epistemicWeight, pragmaticWeight, cueReliability]
  );

  const checksCue = (backendEval?.cue_checked_pct ?? localRes.cueCheckedPct) > 50;
  const success = backendEval?.success_rate_pct ?? localRes.successRatePct;
  const efeCue = backendEval?.efe_cue_policy ?? localRes.efeCuePolicy;
  const efeGamble = backendEval?.efe_gamble_policy ?? localRes.efeGamblePolicy;
  const currentPreset = presets.find((p) => p.id === presetId);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Play Lab 3 · Karl Friston Active Inference T-Maze (EFE = Risk − InfoGain)
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            See why minimizing Expected Free Energy chooses zero-reward epistemic cues first before committing to reward doors.
          </p>
        </div>
        <div
          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
            success >= 75
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
              : "border-amber-500/40 bg-amber-500/15 text-amber-200"
          }`}
        >
          Harvest Win Rate: {success.toFixed(0)}%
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
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3 space-y-2">
          <svg viewBox="0 0 360 250" className="w-full h-auto rounded-xl bg-[#070b13]">
            {/* T-Maze corridors */}
            <rect x={45} y={40} width={270} height={46} rx={8} fill="#111827" stroke="#1e293b" />
            <rect x={155} y={40} width={50} height={170} rx={8} fill="#111827" stroke="#1e293b" />

            {/* Left / Right Goal Doors */}
            <rect x={52} y={46} width={64} height={34} rx={6} fill="#064e3b" stroke="#10b981" />
            <text x={84} y={67} textAnchor="middle" fill="#6ee7b7" fontSize={11} fontWeight="bold">Food / Trap?</text>

            <rect x={244} y={46} width={64} height={34} rx={6} fill="#3f1d28" stroke="#f43f5e" />
            <text x={276} y={67} textAnchor="middle" fill="#fda4af" fontSize={11} fontWeight="bold">Trap / Food?</text>

            {/* Bottom Epistemic Cue Signpost */}
            <circle cx={180} cy={186} r={20} fill={checksCue ? "#065f46" : "#1e293b"} stroke="#38bdf8" strokeWidth={2} />
            <text x={180} y={190} textAnchor="middle" fill="#7dd3fc" fontSize={11} fontWeight="bold">Cue</text>

            {/* Agent Policy Arrow */}
            {checksCue ? (
              <path d="M 180 120 L 180 162 M 180 120 L 180 68 L 122 68" fill="none" stroke="#34d399" strokeWidth={3} strokeDasharray="5 3" />
            ) : (
              <path d="M 180 120 L 180 68 L 238 68" fill="none" stroke="#fbbf24" strokeWidth={3} strokeDasharray="5 3" />
            )}

            <circle cx={180} cy={112} r={14} fill="#818cf8" />
            <text x={180} y={116} textAnchor="middle" fill="#ffffff" fontSize={10} fontWeight="bold">Agent</text>
            <text x={180} y={230} textAnchor="middle" fill="#94a3b8" fontSize={10.5}>
              {checksCue ? "1. Visits Epistemic Cue → 2. Confident Reward Arm" : "Skips Cue → Blind 50/50 Pragmatic Gamble"}
            </text>
          </svg>
          <div className="text-xs text-slate-300">{backendEval?.summary}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex gap-1.5">
            {(["active_inference", "greedy_pragmatic", "pure_epistemic"] as const).map((pm) => (
              <button
                key={pm}
                type="button"
                onClick={() => setPolicyMode(pm)}
                className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold ${
                  policyMode === pm ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {pm === "active_inference" ? "Active Inference" : pm === "greedy_pragmatic" ? "Blind Gamble" : "Pure Curiosity"}
              </button>
            ))}
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Epistemic Curiosity Weight</span>
              <span className="font-mono text-emerald-300">{epistemicWeight.toFixed(2)}</span>
            </div>
            <input type="range" min={0} max={2} step={0.1} value={epistemicWeight} onChange={(e) => setEpistemicWeight(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Cue Sensor Reliability (%)</span>
              <span className="font-mono text-sky-300">{(cueReliability * 100).toFixed(0)}%</span>
            </div>
            <input type="range" min={0.5} max={0.99} step={0.02} value={cueReliability} onChange={(e) => setCueReliability(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">G(Cue First)</div>
              <div className="text-sm font-bold text-emerald-300">{efeCue.toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">G(Gamble)</div>
              <div className="text-sm font-bold text-amber-300">{efeGamble.toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Info Gain</div>
              <div className="text-sm font-bold text-sky-300">{(backendEval?.epistemic_value ?? localRes.epistemicValue).toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
