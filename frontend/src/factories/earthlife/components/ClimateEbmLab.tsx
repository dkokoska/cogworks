import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { EarthlifeClimateResult } from "../../../core/types";

const PRESETS = [
  { id: "preindustrial", label: "1750 Pre-Ind (280ppm)" },
  { id: "modern", label: "Modern (425ppm)" },
  { id: "doubled_co2", label: "2× CO₂ (560ppm)" },
  { id: "snowball_earth", label: "Snowball Earth" },
  { id: "mars", label: "Mars" },
  { id: "venus", label: "Venus" },
];

export function ClimateEbmLab({
  initialPreset = "modern",
  initialSensitivity = 3.0,
}: {
  initialPreset?: string | null;
  initialSensitivity?: number;
}) {
  const [preset, setPreset] = useState<string | null>(initialPreset);
  const [albedo, setAlbedo] = useState(0.3);
  const [solarWm2, setSolarWm2] = useState(1361);
  const [co2Ppm, setCo2Ppm] = useState(425);
  const [sensitivity, setSensitivity] = useState(initialSensitivity);
  const [res, setRes] = useState<EarthlifeClimateResult | null>(null);

  useEffect(() => {
    setPreset(initialPreset);
  }, [initialPreset]);
  useEffect(() => {
    setSensitivity(initialSensitivity);
  }, [initialSensitivity]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runEarthlifeClimateLab({
        albedo,
        solar_wm2: solarWm2,
        co2_ppm: co2Ppm,
        sensitivity_c_per_doubling: sensitivity,
        preset,
      })
      .then((d) => {
        if (alive) {
          setRes(d);
          if (preset) {
            setAlbedo(d.albedo);
            setSolarWm2(d.solar_wm2);
            setCo2Ppm(d.co2_ppm);
          }
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [albedo, solarWm2, co2Ppm, sensitivity, preset]);

  const W = 540;
  const H = 220;
  const padL = 46;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const curvePts = res?.co2_curve || [];
  const tVals = curvePts.map((p) => p.t_surface_c);
  const tMin = tVals.length ? Math.min(-35, ...tVals) : -35;
  const tMax = tVals.length ? Math.max(45, ...tVals) : 45;
  const tRange = Math.max(10, tMax - tMin);

  const curvePath = curvePts
    .map((pt, idx) => {
      const x = padL + ((pt.co2_ppm - 140) / (1600 - 140)) * plotW;
      const y = padT + (1 - (pt.t_surface_c - tMin) / tRange) * plotH;
      return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-sky-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Globe className="h-4 w-4" />
              <span>Play Lab 3 · Planetary Stefan–Boltzmann Balance &amp; CO₂ Forcing</span>
            </div>
            <h2 className="text-lg font-bold text-white">Balance Albedo Reflection Against Greenhouse IR Trapping</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  preset === p.id ? "bg-sky-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Planetary Albedo α (0.30 Earth · 0.62 Ice)</span>
                <span className="font-mono font-bold text-sky-300">{albedo.toFixed(2)}</span>
              </div>
              <input type="range" min={0.1} max={0.8} step={0.02} value={albedo} onChange={(e) => { setPreset(null); setAlbedo(Number(e.target.value)); }} className="w-full accent-sky-400" />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Solar Constant S₀ (W/m²)</span>
                <span className="font-mono font-bold text-amber-300">{solarWm2.toFixed(0)} W/m²</span>
              </div>
              <input type="range" min={550} max={2650} step={20} value={solarWm2} onChange={(e) => { setPreset(null); setSolarWm2(Number(e.target.value)); }} className="w-full accent-amber-400" />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Atmospheric CO₂ (ppm)</span>
                <span className="font-mono font-bold text-lime-300">{co2Ppm.toFixed(0)} ppm</span>
              </div>
              <input type="range" min={140} max={1600} step={20} value={co2Ppm} onChange={(e) => { setPreset(null); setCo2Ppm(Number(e.target.value)); }} className="w-full accent-lime-400" />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Climate Sensitivity (ECS °C / 2× CO₂)</span>
                <span className="font-mono font-bold text-rose-300">{sensitivity.toFixed(1)}°C</span>
              </div>
              <input type="range" min={1.5} max={5.5} step={0.25} value={sensitivity} onChange={(e) => setSensitivity(Number(e.target.value))} className="w-full accent-rose-400" />
            </div>

            {res && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">Bare-Rock T_e</div>
                  <div className="font-mono text-lg font-bold text-cyan-300">{res.t_bare_c.toFixed(1)}°C</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">Surface Temp</div>
                  <div className="font-mono text-lg font-bold text-amber-300">{res.t_surface_c.toFixed(1)}°C</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">CO₂ Forcing ΔF</div>
                  <div className="font-mono text-base font-bold text-lime-300">{res.delta_f_wm2 >= 0 ? "+" : ""}{res.delta_f_wm2.toFixed(2)} W/m²</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">Ice Line / Regime</div>
                  <div className="font-mono text-xs font-bold text-indigo-300">{res.ice_line_lat}° lat</div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3">
            {res && (
              <>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-semibold text-sky-300">{res.label} — Logarithmic CO₂ Temperature Curve</span>
                    <span className="font-mono text-emerald-300">{res.regime}</span>
                  </div>
                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#080d17]">
                    {curvePath && <path d={curvePath} fill="none" stroke="#38bdf8" strokeWidth="2.5" />}
                    {res.co2_ppm >= 140 && res.co2_ppm <= 1600 && (
                      <circle
                        cx={padL + ((res.co2_ppm - 140) / (1600 - 140)) * plotW}
                        cy={padT + (1 - Math.max(0, Math.min(1, (res.t_surface_c - tMin) / tRange))) * plotH}
                        r="5.5"
                        fill="#f59e0b"
                        stroke="#fff"
                        strokeWidth="1.5"
                      />
                    )}
                    <text x={padL + plotW / 2} y={H - 6} textAnchor="middle" fill="#64748b" fontSize="10">CO₂ Concentration (140 → 1600 ppm)</text>
                  </svg>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
