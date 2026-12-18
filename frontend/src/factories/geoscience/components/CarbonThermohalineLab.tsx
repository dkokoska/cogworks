import { useEffect, useMemo, useState } from "react";
import { Globe } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GeoscienceClimateResult, GeoscienceCurriculum } from "../../../core/types";
import { evaluateCarbonThermohaline } from "../geoscienceMath";

export function CarbonThermohalineLab({
  presets,
  initialPreset,
}: {
  presets: GeoscienceCurriculum["climate_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "holocene_preindustrial");
  const [co2Ppm, setCo2Ppm] = useState(matched?.co2_ppm ?? 280);
  const [albedo, setAlbedo] = useState(matched?.albedo ?? 0.3);
  const [freshwaterMelt, setFreshwaterMelt] = useState(matched?.freshwater_melt ?? 0.05);
  const [backendEval, setBackendEval] = useState<GeoscienceClimateResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setCo2Ppm(p.co2_ppm);
    setAlbedo(p.albedo);
    setFreshwaterMelt(p.freshwater_melt);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateGeoscienceClimate({ co2_ppm: co2Ppm, albedo, freshwater_melt: freshwaterMelt })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [co2Ppm, albedo, freshwaterMelt]);

  const localRes = useMemo(
    () => evaluateCarbonThermohaline({ co2Ppm, albedo, freshwaterMelt }),
    [co2Ppm, albedo, freshwaterMelt]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setCo2Ppm(p.co2_ppm);
    setAlbedo(p.albedo);
    setFreshwaterMelt(p.freshwater_melt);
  };

  const toX = (yr: number) => 28 + (yr / 100) * 364;
  const toTY = (t: number) => 165 - Math.min(35, Math.max(-25, t + 10)) * 2.6;
  const toAY = (sv: number) => 165 - (sv / 22) * 130;
  const tempPath = res.timeline.map((pt) => `${toX(pt.yr).toFixed(1)},${toTY(pt.temp_c).toFixed(1)}`).join(" ");
  const amocPath = res.timeline.map((pt) => `${toX(pt.yr).toFixed(1)},${toAY(pt.amoc_sv).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
            Play Lab 4 · CO₂ Greenhouse Forcing, Ice-Albedo &amp; AMOC Ocean Conveyor
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Balance 5.35 ln(CO₂/280) warming, reflective polar ice albedo α &amp; freshwater glacial melt caps threatening North Atlantic AMOC sinking!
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
                  ? "border-pink-500/60 bg-pink-500/15 text-pink-200"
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
            <Globe className="h-4 w-4 text-pink-400" />
            Planetary Carbon, Albedo &amp; Melt Controls
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Atmospheric CO₂</span>
                <span className="font-mono text-pink-300">{res.co2_ppm.toFixed(0)} ppm</span>
              </div>
              <input
                type="range"
                min={140}
                max={1200}
                step={10}
                value={co2Ppm}
                onChange={(e) => setCo2Ppm(Number(e.target.value))}
                className="w-full accent-pink-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Planetary Ice/Surface Albedo α</span>
                <span className="font-mono text-sky-300">{res.albedo.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.15}
                max={0.55}
                step={0.01}
                value={albedo}
                onChange={(e) => setAlbedo(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>North Atlantic Glacial Melt Pulse</span>
                <span className="font-mono text-emerald-300">{res.freshwater_melt.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={freshwaterMelt}
                onChange={(e) => setFreshwaterMelt(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">Global Mean Temp</div>
              <div className="font-mono text-sm font-bold text-white">
                {res.surface_temp_c}°C ({res.delta_t_c >= 0 ? `+${res.delta_t_c}` : res.delta_t_c}°C)
              </div>
              <div className="text-[11px] text-amber-300 uppercase">{res.climate_regime}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">AMOC Strength</div>
              <div className={`font-mono text-sm font-bold ${res.amoc_state === "collapsed" ? "text-rose-400" : "text-sky-300"}`}>
                {res.amoc_sv} Sv
              </div>
              <div className="text-[11px] uppercase text-slate-300">{res.amoc_state}</div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-pink-500/20 bg-pink-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">100-Year Temperature &amp; AMOC Trajectory</div>
            <div className="flex gap-3 text-[11px]">
              <span className="text-rose-300">— Temp (°C)</span>
              <span className="text-sky-300">— AMOC (Sv)</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <svg viewBox="0 0 420 200" className="w-full h-56">
              <line x1={28} y1={165} x2={392} y2={165} stroke="#334155" strokeWidth={1} />
              <line x1={28} y1={22} x2={28} y2={165} stroke="#334155" strokeWidth={1} />
              <polyline fill="none" stroke="#38bdf8" strokeWidth={2.2} points={amocPath} />
              <polyline fill="none" stroke="#f43f5e" strokeWidth={2.2} points={tempPath} />
              <text x={32} y={182} fontSize="8.5" fill="#64748b">Yr 0</text>
              <text x={375} y={182} fontSize="8.5" fill="#64748b">Yr 100</text>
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
