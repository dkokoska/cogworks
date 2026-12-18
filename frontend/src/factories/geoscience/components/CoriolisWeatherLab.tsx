import { useEffect, useMemo, useState } from "react";
import { Wind } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GeoscienceAtmosphereResult, GeoscienceCurriculum } from "../../../core/types";
import { evaluateCoriolisWeather } from "../geoscienceMath";

export function CoriolisWeatherLab({
  presets,
  initialPreset,
}: {
  presets: GeoscienceCurriculum["atmosphere_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "cascades_rain_shadow");
  const [latitudeDeg, setLatitudeDeg] = useState(matched?.latitude_deg ?? 45.0);
  const [windSpeedMs, setWindSpeedMs] = useState(matched?.wind_speed_ms ?? 18.0);
  const [mountainHeightKm, setMountainHeightKm] = useState(matched?.mountain_height_km ?? 4.0);
  const [seaTempC, setSeaTempC] = useState(matched?.sea_temp_c ?? 16.0);
  const [backendEval, setBackendEval] = useState<GeoscienceAtmosphereResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setLatitudeDeg(p.latitude_deg);
    setWindSpeedMs(p.wind_speed_ms);
    setMountainHeightKm(p.mountain_height_km);
    setSeaTempC(p.sea_temp_c);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateGeoscienceAtmosphere({
        latitude_deg: latitudeDeg,
        wind_speed_ms: windSpeedMs,
        mountain_height_km: mountainHeightKm,
        sea_temp_c: seaTempC,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [latitudeDeg, windSpeedMs, mountainHeightKm, seaTempC]);

  const localRes = useMemo(
    () => evaluateCoriolisWeather({ latitudeDeg, windSpeedMs, mountainHeightKm, seaTempC }),
    [latitudeDeg, windSpeedMs, mountainHeightKm, seaTempC]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setLatitudeDeg(p.latitude_deg);
    setWindSpeedMs(p.wind_speed_ms);
    setMountainHeightKm(p.mountain_height_km);
    setSeaTempC(p.sea_temp_c);
  };

  const toX = (dist: number) => 28 + (dist / 200) * 364;
  const toY = (elev: number) => 172 - elev * 20;
  const mtnPoly = `28,172 ${res.profile.map((pt) => `${toX(pt.dist_km).toFixed(1)},${toY(pt.elev_km).toFixed(1)}`).join(" ")} 392,172`;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Play Lab 3 · Coriolis Planetary Spin, Rain Shadows &amp; Cyclone Thresholds
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare zero Coriolis on the Equator vs 18°N hurricanes, and watch moist -6.5 °C/km rain-making turn into bone-dry +9.8 °C/km leeward Foehn winds!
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
                  ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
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
            <Wind className="h-4 w-4 text-emerald-400" />
            Latitude, Topography &amp; Sea Heat Controls
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Latitude φ (−South .. 0° .. +North)</span>
                <span className="font-mono text-emerald-300">{res.latitude_deg.toFixed(1)}° ({res.deflection_side})</span>
              </div>
              <input
                type="range"
                min={-80}
                max={80}
                step={2}
                value={latitudeDeg}
                onChange={(e) => setLatitudeDeg(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Coastal Mountain Barrier Height</span>
                <span className="font-mono text-amber-300">{res.mountain_height_km.toFixed(1)} km</span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={0.5}
                value={mountainHeightKm}
                onChange={(e) => setMountainHeightKm(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Sea Surface Temp (Cyclone ≥26.5°C)</span>
                <span className="font-mono text-sky-300">{res.sea_temp_c.toFixed(1)} °C</span>
              </div>
              <input
                type="range"
                min={10}
                max={33}
                step={0.5}
                value={seaTempC}
                onChange={(e) => setSeaTempC(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">Rain Shadow &amp; Chinook</div>
              <div className="font-mono text-sm font-bold text-amber-300">
                Lee: {res.leeward_foehn_c}°C (Summit {res.windward_summit_c}°C)
              </div>
              <div className="text-[11px] text-slate-300">Dryness Ratio: {res.rain_shadow_ratio}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">Wind Belt &amp; Storm Spin</div>
              <div className="font-mono text-xs font-bold text-white uppercase">{res.hadley_band}</div>
              <div className={`text-[11px] font-semibold ${res.cyclone_viable ? "text-emerald-300" : "text-slate-400"}`}>
                Cyclone: {res.cyclone_viable ? "VIABLE (Spin+Heat)" : "Blocked"}
              </div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Windward Precipitation vs. Dry Leeward Descent</div>
            <div className="text-[11px] font-mono text-emerald-300">Coriolis f = {res.coriolis_f_1e4}e-4 s⁻¹</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <svg viewBox="0 0 420 200" className="w-full h-56">
              <polygon points={mtnPoly} fill="#f59e0b" fillOpacity={0.2} stroke="#fbbf24" strokeWidth={2} />
              {res.profile.map((pt) => (
                <g key={pt.dist_km}>
                  <rect
                    x={toX(pt.dist_km) - 5}
                    y={Math.max(20, 172 - pt.rain_mm * 1.4)}
                    width={10}
                    height={Math.min(150, pt.rain_mm * 1.4)}
                    fill="#38bdf8"
                    fillOpacity={0.45}
                  />
                  <text x={toX(pt.dist_km)} y={toY(pt.elev_km) - 6} textAnchor="middle" fontSize="8.5" fill="#fde68a">
                    {pt.temp_c}°
                  </text>
                </g>
              ))}
              <text x={40} y={28} fontSize="9.5" fill="#38bdf8">Wet Windward (-6.5°C/km)</text>
              <text x={245} y={28} fontSize="9.5" fill="#fbbf24">Dry Leeward (+9.8°C/km)</text>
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
