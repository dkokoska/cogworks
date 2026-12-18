import { useEffect, useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { PharmaCurriculum, PharmaResistanceResult } from "../../../core/types";
import { evaluateResistanceEvolution } from "../pharmaMath";

export function ResistanceEvoLab({
  presets,
  initialPreset,
}: {
  presets: PharmaCurriculum["resistance_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "mutant_selection_window");
  const [antibioticConc, setAntibioticConc] = useState(matched?.antibiotic_conc ?? 4.5);
  const [stopDay, setStopDay] = useState(matched?.stop_day ?? 10);
  const [comboTherapy, setComboTherapy] = useState(matched?.combo_therapy ?? false);
  const [backendEval, setBackendEval] = useState<PharmaResistanceResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setAntibioticConc(p.antibiotic_conc);
    setStopDay(p.stop_day);
    setComboTherapy(p.combo_therapy);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluatePharmaResistance({
        antibiotic_conc: antibioticConc,
        stop_day: stopDay,
        combo_therapy: comboTherapy,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [antibioticConc, stopDay, comboTherapy]);

  const localRes = useMemo(
    () =>
      evaluateResistanceEvolution({
        antibioticConc,
        stopDay,
        comboTherapy,
      }),
    [antibioticConc, stopDay, comboTherapy]
  );

  const series = backendEval?.series ?? localRes.series;
  const endS = backendEval?.end_sensitive ?? localRes.end_sensitive;
  const endR = backendEval?.end_resistant ?? localRes.end_resistant;
  const rShare = backendEval?.resistant_share_pct ?? localRes.resistant_share_pct;
  const mpc = backendEval?.mpc ?? localRes.mpc;
  const inMsw = backendEval?.in_msw ?? localRes.in_msw;
  const outcome = backendEval?.outcome ?? localRes.outcome;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setAntibioticConc(p.antibiotic_conc);
    setStopDay(p.stop_day);
    setComboTherapy(p.combo_therapy);
  };

  const toX = (d: number) => 28 + (d / 14) * 270;
  const toY = (v: number) => 176 - (Math.min(120, Math.max(0, v)) / 120) * 150;
  const polyS = series.map((pt) => `${toX(pt.day).toFixed(1)},${toY(pt.sensitive).toFixed(1)}`).join(" ");
  const polyR = series.map((pt) => `${toX(pt.day).toFixed(1)},${toY(pt.resistant).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
            Play Lab 4 · Mutant Selection Windows &amp; Antibiotic Resistance Evolution
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Watch Competitive Release breed resistant mutants between MIC (2.0) &amp; MPC (8.0)—and slam the window shut with full-course dosing or Dual Combo!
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
              <AlertTriangle className="h-4 w-4 text-rose-400" />
              14-Day Sensitive vs. Resistant Population Dynamics
            </span>
            <span className="text-[11px] text-slate-400">MIC = 2.0 · Active MPC = {mpc}</span>
          </div>

          <svg viewBox="0 0 315 200" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            <rect x={28} y={26} width={Math.max(0, toX(stopDay) - 28)} height={150} fill="#14b8a6" fillOpacity={0.07} />
            <line x1={toX(stopDay)} y1={26} x2={toX(stopDay)} y2={176} stroke="#14b8a6" strokeDasharray="3 3" strokeWidth={1} />
            <line x1={28} y1={26} x2={28} y2={176} stroke="#334155" strokeWidth={1} />
            <line x1={28} y1={176} x2={298} y2={176} stroke="#334155" strokeWidth={1} />
            <polyline fill="none" stroke="#38bdf8" strokeWidth={2.2} points={polyS} />
            <polyline fill="none" stroke="#f43f5e" strokeWidth={2.5} points={polyR} />
            <text x={32} y={22} fill="#5eead4" fontSize={8.5}>Antibiotic On (Days 0–{stopDay})</text>
            <text x={265} y={190} fill="#94a3b8" fontSize={8.5}>Day 14</text>
          </svg>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-sky-400" /> Sensitive Strain S(t)</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-rose-500" /> Resistant Mutant R(t)</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Day 14 Clinical Outcome</div>
              <div
                className={`mt-1 text-base font-bold ${
                  outcome === "eradicated"
                    ? "text-emerald-300"
                    : outcome === "resistant_takeover"
                      ? "text-rose-300"
                      : "text-amber-300"
                }`}
              >
                {outcome === "eradicated"
                  ? "ERADICATED (CURED)"
                  : outcome === "resistant_takeover"
                    ? `SUPERBUG (${rShare}%)`
                    : "SENSITIVE RELAPSE"}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {inMsw ? "Inside Mutant Selection Window!" : comboTherapy ? "Combo MPC Lowered (3.5)" : "Outside Single-Drug MSW"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">End Bacteria (S / R)</div>
              <div className="mt-1 text-base font-bold text-slate-100">
                {endS.toFixed(1)} / {endR.toFixed(1)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Resistant Fraction: {rShare.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">Dual Combination Therapy (Synergy)</span>
              <button
                type="button"
                onClick={() => {
                  setPresetId("custom");
                  setComboTherapy((v) => !v);
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  comboTherapy
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                    : "border-slate-700 bg-slate-950 text-slate-400"
                }`}
              >
                {comboTherapy ? "Combo ON (MPC=3.5)" : "Monotherapy (MPC=8.0)"}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Tissue Antibiotic Concentration</span>
                <span className="font-mono text-rose-300">{antibioticConc.toFixed(1)} mg/L</span>
              </div>
              <input
                type="range"
                min={0}
                max={15}
                step={0.5}
                value={antibioticConc}
                onChange={(e) => {
                  setPresetId("custom");
                  setAntibioticConc(Number(e.target.value));
                }}
                className="w-full accent-rose-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Treatment Stop Day (Duration)</span>
                <span className="font-mono text-teal-300">Day {stopDay}</span>
              </div>
              <input
                type="range"
                min={1}
                max={14}
                step={1}
                value={stopDay}
                onChange={(e) => {
                  setPresetId("custom");
                  setStopDay(Number(e.target.value));
                }}
                className="w-full accent-teal-400"
              />
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs text-rose-100">
              <strong>Takeaway:</strong> {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
