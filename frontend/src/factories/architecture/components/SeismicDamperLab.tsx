import { useEffect, useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ArchitectureCurriculum, ArchitectureSeismicResult } from "../../../core/types";
import { evaluateSeismicDamper } from "../architectureMath";

export function SeismicDamperLab({
  presets,
  initialPreset,
}: {
  presets: ArchitectureCurriculum["seismic_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "bare_tower_resonance");
  const [massRatio, setMassRatio] = useState(matched?.tmd_mass_ratio ?? 0.0);
  const [tuning, setTuning] = useState(matched?.tmd_tuning ?? 0.95);
  const [damping, setDamping] = useState(matched?.tmd_damping ?? 0.14);
  const [quakeFreq, setQuakeFreq] = useState(matched?.quake_freq_hz ?? 0.25);
  const [baseIsolated, setBaseIsolated] = useState(matched?.base_isolated ?? false);
  const [backendEval, setBackendEval] = useState<ArchitectureSeismicResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setMassRatio(p.tmd_mass_ratio);
    setTuning(p.tmd_tuning);
    setDamping(p.tmd_damping);
    setQuakeFreq(p.quake_freq_hz);
    setBaseIsolated(p.base_isolated);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateArchitectureSeismic({
        tmd_mass_ratio: massRatio,
        tmd_tuning: tuning,
        tmd_damping: damping,
        quake_freq_hz: quakeFreq,
        base_isolated: baseIsolated,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [massRatio, tuning, damping, quakeFreq, baseIsolated]);

  const localRes = useMemo(
    () =>
      evaluateSeismicDamper({
        tmdMassRatio: massRatio,
        tmdTuning: tuning,
        tmdDamping: damping,
        quakeFreqHz: quakeFreq,
        baseIsolated,
      }),
    [massRatio, tuning, damping, quakeFreq, baseIsolated]
  );

  const qAmp = backendEval?.quake_amp ?? localRes.quakeAmp;
  const bareAmp = backendEval?.bare_quake_amp ?? localRes.bareQuakeAmp;
  const reductionPct = backendEval?.sway_reduction_pct ?? localRes.swayReductionPct;
  const peakAmp = backendEval?.peak_amp ?? localRes.peakAmp;
  const collapseRisk = backendEval?.collapse_risk ?? localRes.collapseRisk;
  const spectrum = backendEval?.spectrum ?? localRes.spectrum;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setMassRatio(p.tmd_mass_ratio);
    setTuning(p.tmd_tuning);
    setDamping(p.tmd_damping);
    setQuakeFreq(p.quake_freq_hz);
    setBaseIsolated(p.base_isolated);
  };

  const toX = (f: number) => 28 + ((f - 0.05) / 0.50) * 268;
  const toY = (a: number) => 176 - (Math.min(26, a) / 26) * 150;
  const polyDamped = spectrum.map((pt) => `${toX(pt.freq_hz).toFixed(1)},${toY(pt.amp).toFixed(1)}`).join(" ");
  const polyBare = spectrum.map((pt) => `${toX(pt.freq_hz).toFixed(1)},${toY(pt.bare_amp).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
            Play Lab 4 · Skyscraper Modal Resonance, Tuned Mass Dampers &amp; Base Isolation
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Contrast bare tower 25x resonance against Taipei 101&apos;s counter-phase Golden Pendulum notch &amp; soft elastomeric bearings!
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
              <Activity className="h-4 w-4 text-rose-400" />
              Frequency Response Amplification H(f) (0.05–0.55 Hz)
            </span>
            <span className="text-[11px] text-slate-400">Natural f_1 = {baseIsolated ? "0.10" : "0.25"} Hz</span>
          </div>

          <svg viewBox="0 0 315 200" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            {/* Hazard zone >= 12x */}
            <rect x={28} y={26} width={268} height={toY(12) - 26} fill="#f43f5e" fillOpacity={0.12} />
            <line x1={28} y1={toY(12)} x2={296} y2={toY(12)} stroke="#f43f5e" strokeDasharray="3 3" strokeWidth={1} />
            <line x1={28} y1={26} x2={28} y2={176} stroke="#334155" strokeWidth={1} />
            <line x1={28} y1={176} x2={296} y2={176} stroke="#334155" strokeWidth={1} />
            <polyline fill="none" stroke="#475569" strokeDasharray="4 3" strokeWidth={1.6} points={polyBare} />
            <polyline fill="none" stroke="#38bdf8" strokeWidth={2.4} points={polyDamped} />
            <circle cx={toX(quakeFreq)} cy={toY(qAmp)} r={5} fill={collapseRisk ? "#f43f5e" : "#10b981"} stroke="#fff" strokeWidth={1.5} />
            <text x={32} y={22} fill="#94a3b8" fontSize={8.5}>25x Sway</text>
            <text x={32} y={toY(12) - 3} fill="#fda4af" fontSize={8}>Collapse Hazard (12x)</text>
            <text x={245} y={190} fill="#94a3b8" fontSize={8.5}>0.55 Hz</text>
          </svg>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-slate-500" /> Bare Tower Reference</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-sky-400" /> Active Structure H(f)</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Quake Sway @ {quakeFreq.toFixed(2)} Hz</div>
              <div className={`mt-1 text-base font-bold ${collapseRisk ? "text-rose-300" : "text-emerald-300"}`}>
                {qAmp.toFixed(2)}x {collapseRisk ? "COLLAPSE RISK!" : "SAFE"}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                vs Bare {bareAmp.toFixed(2)}x (−{reductionPct.toFixed(1)}%)
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Worst Spectral Peak</div>
              <div className={`mt-1 text-base font-bold ${peakAmp >= 12 ? "text-amber-300" : "text-sky-300"}`}>
                {peakAmp.toFixed(2)}x max
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {baseIsolated ? "Base Isolation Active (0.10 Hz)" : "Fixed Base Tower (0.25 Hz)"}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">Foundation Bearings</span>
              <button
                type="button"
                onClick={() => setBaseIsolated(!baseIsolated)}
                className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                  baseIsolated ? "border-emerald-400 bg-emerald-500/20 text-emerald-100" : "border-slate-700 text-slate-300"
                }`}
              >
                {baseIsolated ? "Elastomeric Base Isolated (0.10 Hz)" : "Fixed Bedrock Base (0.25 Hz)"}
              </button>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>TMD Pendulum Mass Ratio μ</span>
                <span className="font-mono text-amber-300">{(massRatio * 100).toFixed(1)}%</span>
              </div>
              <input type="range" min={0} max={0.12} step={0.01} value={massRatio} onChange={(e) => setMassRatio(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>TMD Frequency Tuning Ratio γ = f_2 / f_1</span>
                <span className="font-mono text-sky-300">{tuning.toFixed(2)}</span>
              </div>
              <input type="range" min={0.6} max={1.4} step={0.05} value={tuning} onChange={(e) => setTuning(Number(e.target.value))} className="w-full accent-sky-400" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Damper Viscous Ratio ζ_2</span>
                <span className="font-mono text-emerald-300">{damping.toFixed(2)}</span>
              </div>
              <input type="range" min={0.02} max={0.35} step={0.02} value={damping} onChange={(e) => setDamping(Number(e.target.value))} className="w-full accent-emerald-400" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Earthquake Ground Frequency</span>
                <span className="font-mono text-rose-300">{quakeFreq.toFixed(2)} Hz</span>
              </div>
              <input type="range" min={0.05} max={0.55} step={0.01} value={quakeFreq} onChange={(e) => setQuakeFreq(Number(e.target.value))} className="w-full accent-rose-400" />
            </div>
          </div>

          {activePreset && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
