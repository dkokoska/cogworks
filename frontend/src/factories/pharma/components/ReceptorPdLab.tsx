import { useEffect, useMemo, useState } from "react";
import { GitMerge } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { PharmaCurriculum, PharmaReceptorResult } from "../../../core/types";
import { evaluateReceptorPd } from "../pharmaMath";

const MODES: { id: "full_agonist" | "competitive" | "noncompetitive" | "partial_agonist"; label: string }[] = [
  { id: "full_agonist", label: "Full Agonist" },
  { id: "competitive", label: "Competitive" },
  { id: "noncompetitive", label: "Non-Competitive" },
  { id: "partial_agonist", label: "Partial Agonist" },
];

export function ReceptorPdLab({
  presets,
  initialPreset,
}: {
  presets: PharmaCurriculum["receptor_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "full_agonist_baseline");
  const [mode, setMode] = useState<"full_agonist" | "competitive" | "noncompetitive" | "partial_agonist">(
    matched?.mode ?? "full_agonist"
  );
  const [inhibitorConc, setInhibitorConc] = useState(matched?.inhibitor_conc ?? 0);
  const [hillN, setHillN] = useState(matched?.hill_n ?? 1.5);
  const [backendEval, setBackendEval] = useState<PharmaReceptorResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setInhibitorConc(p.inhibitor_conc);
    setHillN(p.hill_n);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluatePharmaReceptor({
        mode,
        inhibitor_conc: inhibitorConc,
        hill_n: hillN,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, inhibitorConc, hillN]);

  const localRes = useMemo(
    () =>
      evaluateReceptorPd({
        mode,
        inhibitorConc,
        hillN,
      }),
    [mode, inhibitorConc, hillN]
  );

  const curve = backendEval?.curve ?? localRes.curve;
  const ec50 = backendEval?.ec50_nm ?? localRes.ec50_nm;
  const emax = backendEval?.emax_pct ?? localRes.emax_pct;
  const foldShift = backendEval?.fold_shift ?? localRes.fold_shift;
  const eff1000 = backendEval?.effect_at_1000nm ?? localRes.effect_at_1000nm;
  const surmountable = backendEval?.surmountable ?? localRes.surmountable;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setInhibitorConc(p.inhibitor_conc);
    setHillN(p.hill_n);
  };

  const toX = (logC: number) => 30 + ((logC + 1) / 4.8) * 268;
  const toY = (eff: number) => 176 - (eff / 100) * 146;
  const polyBaseline = curve.map((pt) => `${toX(pt.log_c).toFixed(1)},${toY(pt.baseline_effect).toFixed(1)}`).join(" ");
  const polyActive = curve.map((pt) => `${toX(pt.log_c).toFixed(1)},${toY(pt.effect).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
            Play Lab 2 · Receptor Pharmacodynamics &amp; Hill Dose–Response Curves
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare surmountable competitive EC50 right-shifts against unsurmountable non-competitive &amp; partial-agonist ceilings!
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
                  ? "border-purple-400 bg-purple-500/20 text-purple-100"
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
              <GitMerge className="h-4 w-4 text-purple-400" />
              Semi-Log Response E(log [Agonist]) (%)
            </span>
            <span className="text-[11px] text-slate-400">Ki = 10 nM · Base EC50 = 10 nM</span>
          </div>

          <svg viewBox="0 0 315 200" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            <line x1={30} y1={toY(50)} x2={298} y2={toY(50)} stroke="#334155" strokeDasharray="3 3" strokeWidth={1} />
            <line x1={30} y1={30} x2={30} y2={176} stroke="#334155" strokeWidth={1} />
            <line x1={30} y1={176} x2={298} y2={176} stroke="#334155" strokeWidth={1} />
            <polyline fill="none" stroke="#64748b" strokeDasharray="4 3" strokeWidth={1.6} points={polyBaseline} />
            <polyline fill="none" stroke="#c084fc" strokeWidth={2.5} points={polyActive} />
            <line
              x1={toX(Math.log10(ec50))}
              y1={toY(emax / 2)}
              x2={toX(Math.log10(ec50))}
              y2={176}
              stroke="#fbbf24"
              strokeDasharray="2 2"
              strokeWidth={1}
            />
            <circle cx={toX(Math.log10(ec50))} cy={toY(emax / 2)} r={4.5} fill="#fbbf24" stroke="#fff" strokeWidth={1.2} />
            <text x={34} y={24} fill="#94a3b8" fontSize={8.5}>100% Emax</text>
            <text x={34} y={toY(50) - 3} fill="#94a3b8" fontSize={8}>50% Effect</text>
            <text x={245} y={190} fill="#94a3b8" fontSize={8.5}>6.3 uM</text>
          </svg>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-slate-500" /> Full Agonist Baseline</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-purple-400" /> Active Curve</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Apparent Potency (EC50)</div>
              <div className="mt-1 text-base font-bold text-amber-300">
                {ec50.toFixed(1)} nM ({foldShift}x shift)
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {surmountable ? "Surmountable by excess agonist" : "Unsurmountable ceiling"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Emax Ceiling / @1 uM</div>
              <div className="mt-1 text-base font-bold text-purple-200">
                {emax.toFixed(1)}% ({eff1000.toFixed(1)}% @ 1uM)
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Hill cooperativity n = {hillN.toFixed(1)}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="grid grid-cols-4 gap-1.5">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPresetId("custom");
                    setMode(m.id);
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                    mode === m.id
                      ? "border-purple-400 bg-purple-500/20 text-purple-100"
                      : "border-slate-700 bg-slate-950/70 text-slate-300"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Antagonist Concentration [I] (nM)</span>
                <span className="font-mono text-purple-300">{inhibitorConc.toFixed(0)} nM</span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                step={2}
                value={inhibitorConc}
                onChange={(e) => {
                  setPresetId("custom");
                  setInhibitorConc(Number(e.target.value));
                }}
                className="w-full accent-purple-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Hill Cooperativity Coefficient (n)</span>
                <span className="font-mono text-amber-300">{hillN.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={hillN}
                onChange={(e) => {
                  setPresetId("custom");
                  setHillN(Number(e.target.value));
                }}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-purple-500/25 bg-purple-500/5 p-3 text-xs text-purple-100">
              <strong>Takeaway:</strong> {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
