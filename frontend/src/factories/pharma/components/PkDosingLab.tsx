import { useEffect, useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { PharmaCurriculum, PharmaPkResult } from "../../../core/types";
import { evaluatePkDosing } from "../pharmaMath";

export function PkDosingLab({
  presets,
  initialPreset,
}: {
  presets: PharmaCurriculum["pk_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "standard_maintenance");
  const [doseMg, setDoseMg] = useState(matched?.dose_mg ?? 100);
  const [intervalH, setIntervalH] = useState(matched?.interval_h ?? 8);
  const [halfLifeH, setHalfLifeH] = useState(matched?.half_life_h ?? 8);
  const [loadingMult, setLoadingMult] = useState(matched?.loading_mult ?? 1);
  const [clearanceScale, setClearanceScale] = useState(matched?.clearance_scale ?? 1);
  const [backendEval, setBackendEval] = useState<PharmaPkResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setDoseMg(p.dose_mg);
    setIntervalH(p.interval_h);
    setHalfLifeH(p.half_life_h);
    setLoadingMult(p.loading_mult);
    setClearanceScale(p.clearance_scale);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluatePharmaPk({
        dose_mg: doseMg,
        interval_h: intervalH,
        half_life_h: halfLifeH,
        loading_mult: loadingMult,
        clearance_scale: clearanceScale,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [doseMg, intervalH, halfLifeH, loadingMult, clearanceScale]);

  const localRes = useMemo(
    () =>
      evaluatePkDosing({
        doseMg,
        intervalH,
        halfLifeH,
        loadingMult,
        clearanceScale,
      }),
    [doseMg, intervalH, halfLifeH, loadingMult, clearanceScale]
  );

  const profile = backendEval?.profile ?? localRes.profile;
  const peak = backendEval?.peak_conc ?? localRes.peak_conc;
  const trough = backendEval?.trough_ss ?? localRes.trough_ss;
  const ssAvg = backendEval?.ss_avg ?? localRes.ss_avg;
  const inWinH = backendEval?.in_window_h ?? localRes.in_window_h;
  const toxicH = backendEval?.toxic_h ?? localRes.toxic_h;
  const timeToMec = backendEval?.time_to_mec_h ?? localRes.time_to_mec_h;
  const status = backendEval?.status ?? localRes.status;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setDoseMg(p.dose_mg);
    setIntervalH(p.interval_h);
    setHalfLifeH(p.half_life_h);
    setLoadingMult(p.loading_mult);
    setClearanceScale(p.clearance_scale);
  };

  const maxC = Math.max(40, Math.ceil(peak / 5) * 5 + 5);
  const toX = (h: number) => 30 + (h / 72) * 270;
  const toY = (c: number) => 176 - (Math.min(maxC, Math.max(0, c)) / maxC) * 150;
  const poly = profile.map((pt) => `${toX(pt.hour).toFixed(1)},${toY(pt.conc).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
            Play Lab 1 · Pharmacokinetics (PK) &amp; Therapeutic Window Sawtooth
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Track 72-hour plasma concentrations across loading boluses, 4–5 half-life buildup, and renal clearance impairment!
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
                  ? "border-teal-400 bg-teal-500/20 text-teal-100"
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
              <Activity className="h-4 w-4 text-teal-400" />
              72-Hour Plasma Concentration C(t) [mg/L]
            </span>
            <span className="text-[11px] text-slate-400">MEC 12 · MTC 25 mg/L</span>
          </div>

          <svg viewBox="0 0 315 200" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            <rect x={30} y={26} width={270} height={Math.max(0, toY(25) - 26)} fill="#f43f5e" fillOpacity={0.13} />
            <rect
              x={30}
              y={toY(25)}
              width={270}
              height={Math.max(0, toY(12) - toY(25))}
              fill="#10b981"
              fillOpacity={0.13}
            />
            <line x1={30} y1={toY(25)} x2={300} y2={toY(25)} stroke="#f43f5e" strokeDasharray="3 3" strokeWidth={1} />
            <line x1={30} y1={toY(12)} x2={300} y2={toY(12)} stroke="#10b981" strokeDasharray="3 3" strokeWidth={1} />
            <line x1={30} y1={26} x2={30} y2={176} stroke="#334155" strokeWidth={1} />
            <line x1={30} y1={176} x2={300} y2={176} stroke="#334155" strokeWidth={1} />
            <polyline fill="none" stroke="#2dd4bf" strokeWidth={2.2} points={poly} />
            <text x={34} y={22} fill="#94a3b8" fontSize={8.5}>{maxC} mg/L</text>
            <text x={34} y={Math.max(34, toY(25) - 3)} fill="#fda4af" fontSize={8}>Toxic MTC (25)</text>
            <text x={34} y={toY(12) + 9} fill="#6ee7b7" fontSize={8}>Effective MEC (12)</text>
            <text x={274} y={190} fill="#94a3b8" fontSize={8.5}>72h</text>
          </svg>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-emerald-500/40" /> Therapeutic Window [12–25]</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-rose-500/40" /> Toxicity (&gt;25 mg/L)</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Regimen Status</div>
              <div
                className={`mt-1 text-base font-bold ${
                  status === "toxic_accumulation"
                    ? "text-rose-300"
                    : status === "subtherapeutic"
                      ? "text-amber-300"
                      : "text-emerald-300"
                }`}
              >
                {status === "toxic_accumulation"
                  ? `TOXIC (${toxicH}h)`
                  : status === "subtherapeutic"
                    ? "SUBTHERAPEUTIC"
                    : `IN WINDOW (${inWinH}h)`}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Time to MEC: {timeToMec !== null ? `${timeToMec}h` : "Never"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Peak / SS Trough / Avg</div>
              <div className="mt-1 text-base font-bold text-teal-200">
                {peak} / {trough} / {ssAvg} mg/L
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Eff. t1/2 = {(halfLifeH / clearanceScale).toFixed(1)}h (4-5x to SS)
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Maintenance Dose (mg)</span>
                <span className="font-mono text-teal-300">{doseMg.toFixed(0)} mg</span>
              </div>
              <input
                type="range"
                min={20}
                max={250}
                step={5}
                value={doseMg}
                onChange={(e) => {
                  setPresetId("custom");
                  setDoseMg(Number(e.target.value));
                }}
                className="w-full accent-teal-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Interval τ (hours)</span>
                  <span className="font-mono text-sky-300">q{intervalH}h</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={24}
                  step={1}
                  value={intervalH}
                  onChange={(e) => {
                    setPresetId("custom");
                    setIntervalH(Number(e.target.value));
                  }}
                  className="w-full accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Baseline t1/2 (hours)</span>
                  <span className="font-mono text-amber-300">{halfLifeH.toFixed(1)}h</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={24}
                  step={1}
                  value={halfLifeH}
                  onChange={(e) => {
                    setPresetId("custom");
                    setHalfLifeH(Number(e.target.value));
                  }}
                  className="w-full accent-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Loading Multiplier</span>
                  <span className="font-mono text-emerald-300">{loadingMult.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={loadingMult}
                  onChange={(e) => {
                    setPresetId("custom");
                    setLoadingMult(Number(e.target.value));
                  }}
                  className="w-full accent-emerald-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Renal Clearance (CL)</span>
                  <span className="font-mono text-rose-300">{clearanceScale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={1.5}
                  step={0.05}
                  value={clearanceScale}
                  onChange={(e) => {
                    setPresetId("custom");
                    setClearanceScale(Number(e.target.value));
                  }}
                  className="w-full accent-rose-400"
                />
              </div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-teal-500/25 bg-teal-500/5 p-3 text-xs text-teal-100">
              <strong>Takeaway:</strong> {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
