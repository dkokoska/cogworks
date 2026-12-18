import { useEffect, useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GeoscienceCurriculum, GeoscienceSeismicResult } from "../../../core/types";
import { evaluateSeismicWaves } from "../geoscienceMath";

export function SeismicWavesLab({
  presets,
  initialPreset,
}: {
  presets: GeoscienceCurriculum["seismic_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "regional_m7_station");
  const [epicenterKm, setEpicenterKm] = useState(matched?.epicenter_km ?? 1200);
  const [magnitudeMw, setMagnitudeMw] = useState(matched?.magnitude_mw ?? 7.0);
  const [coreAngleDeg, setCoreAngleDeg] = useState(matched?.core_angle_deg ?? 40);
  const [backendEval, setBackendEval] = useState<GeoscienceSeismicResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setEpicenterKm(p.epicenter_km);
    setMagnitudeMw(p.magnitude_mw);
    setCoreAngleDeg(p.core_angle_deg);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateGeoscienceSeismic({
        epicenter_km: epicenterKm,
        magnitude_mw: magnitudeMw,
        core_angle_deg: coreAngleDeg,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [epicenterKm, magnitudeMw, coreAngleDeg]);

  const localRes = useMemo(
    () => evaluateSeismicWaves({ epicenterKm, magnitudeMw, coreAngleDeg }),
    [epicenterKm, magnitudeMw, coreAngleDeg]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setEpicenterKm(p.epicenter_km);
    setMagnitudeMw(p.magnitude_mw);
    setCoreAngleDeg(p.core_angle_deg);
  };

  const tMax = res.seismogram[res.seismogram.length - 1]?.t_s || 100;
  const toX = (t: number) => 28 + (t / tMax) * 364;
  const toY = (amp: number) => 100 - amp * 68;
  const trace = res.seismogram.map((pt) => `${toX(pt.t_s).toFixed(1)},${toY(pt.amp).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Play Lab 2 · P &amp; S Arrival Lags, Logarithmic Mw Energy &amp; 104° Core Shadows
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Measure P (8 km/s) vs S (4.5 km/s) arrival delays and sweep station core angle past 104° where liquid outer-core iron extinguishes S-waves!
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
                  ? "border-sky-500/60 bg-sky-500/15 text-sky-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-sky-400" />
            Seismograph Station &amp; Fault Controls
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Epicenter Distance</span>
                <span className="font-mono text-sky-300">{res.epicenter_km.toFixed(0)} km</span>
              </div>
              <input
                type="range"
                min={100}
                max={10000}
                step={100}
                value={epicenterKm}
                onChange={(e) => setEpicenterKm(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Moment Magnitude Mw</span>
                <span className="font-mono text-amber-300">Mw {res.magnitude_mw.toFixed(1)} ({res.energy_vs_m5}x M5)</span>
              </div>
              <input
                type="range"
                min={3.5}
                max={9.2}
                step={0.1}
                value={magnitudeMw}
                onChange={(e) => setMagnitudeMw(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Angular Distance θ (Core Shadow ≥104°)</span>
                <span className="font-mono text-rose-300">{res.core_angle_deg.toFixed(0)}°</span>
              </div>
              <input
                type="range"
                min={5}
                max={180}
                step={5}
                value={coreAngleDeg}
                onChange={(e) => setCoreAngleDeg(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">Wave Arrivals &amp; Lag</div>
              <div className="font-mono text-sm font-bold text-white">
                P: {res.p_arrival_s}s · S: {res.s_arrival_s}s
              </div>
              <div className="text-[11px] text-sky-300">S−P Δt = {res.sp_lag_s}s</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">Core Shadow Status</div>
              <div className={`font-mono text-sm font-bold ${res.s_wave_blocked ? "text-rose-400" : "text-emerald-300"}`}>
                {res.s_wave_blocked ? "S BLOCKED (Liquid)" : "S-Wave Clear"}
              </div>
              <div className="text-[11px] text-amber-300">
                P-Shadow (104–140°): {res.p_shadow_zone ? "YES" : "No"}
              </div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Synthetic Station Seismogram Trace</div>
            <div className="text-[11px] font-mono text-slate-400">vP = 8.0 km/s · vS = 4.5 km/s</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <svg viewBox="0 0 420 200" className="w-full h-56">
              <line x1={28} y1={100} x2={392} y2={100} stroke="#1e293b" strokeWidth={1} />
              <line x1={toX(res.p_arrival_s)} y1={20} x2={toX(res.p_arrival_s)} y2={180} stroke="#38bdf8" strokeDasharray="3 3" />
              <line x1={toX(res.s_arrival_s)} y1={20} x2={toX(res.s_arrival_s)} y2={180} stroke="#f97316" strokeDasharray="3 3" />
              <polyline fill="none" stroke="#38bdf8" strokeWidth={1.9} points={trace} />
              <text x={toX(res.p_arrival_s) + 4} y={30} fontSize="9.5" fill="#7dd3fc">P ({res.p_arrival_s}s)</text>
              <text x={toX(res.s_arrival_s) + 4} y={44} fontSize="9.5" fill="#fdba74">S ({res.s_arrival_s}s)</text>
            </svg>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs text-slate-300">
            {res.summary}
          </div>
        </div>
      </div>
    </div>
  );
}
