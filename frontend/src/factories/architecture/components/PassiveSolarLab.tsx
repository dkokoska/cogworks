import { useEffect, useMemo, useState } from "react";
import { Sun } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ArchitectureCurriculum, ArchitectureSolarResult } from "../../../core/types";
import { evaluatePassiveSolar } from "../architectureMath";

export function PassiveSolarLab({
  presets,
  initialPreset,
}: {
  presets: ArchitectureCurriculum["solar_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "passive_winter_harvest");
  const [season, setSeason] = useState<"winter" | "summer">(matched?.season ?? "winter");
  const [overhangM, setOverhangM] = useState(matched?.overhang_m ?? 1.0);
  const [thermalMass, setThermalMass] = useState(matched?.thermal_mass ?? 3.0);
  const [rValue, setRValue] = useState(matched?.r_value ?? 32.0);
  const [backendEval, setBackendEval] = useState<ArchitectureSolarResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setSeason(p.season);
    setOverhangM(p.overhang_m);
    setThermalMass(p.thermal_mass);
    setRValue(p.r_value);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateArchitectureSolar({
        season,
        overhang_m: overhangM,
        thermal_mass: thermalMass,
        r_value: rValue,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [season, overhangM, thermalMass, rValue]);

  const localRes = useMemo(
    () => evaluatePassiveSolar({ season, overhangM, thermalMass, rValue }),
    [season, overhangM, thermalMass, rValue]
  );

  const solarAlt = backendEval?.solar_alt_deg ?? localRes.solarAltDeg;
  const sunlitPct = backendEval?.sunlit_pct ?? localRes.sunlitPct;
  const comfortHrs = backendEval?.comfort_hours ?? localRes.comfortHours;
  const minInC = backendEval?.min_indoor_c ?? localRes.minIndoorC;
  const maxInC = backendEval?.max_indoor_c ?? localRes.maxIndoorC;
  const swingC = backendEval?.daily_swing_c ?? localRes.dailySwingC;
  const hourly = backendEval?.hourly ?? localRes.hourly;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setSeason(p.season);
    setOverhangM(p.overhang_m);
    setThermalMass(p.thermal_mass);
    setRValue(p.r_value);
  };

  const toX = (h: number) => 28 + (h / 23) * 268;
  const toY = (temp: number) => 112 - ((temp - 0) / 45) * 94;
  const polyIn = hourly.map((pt) => `${toX(pt.hour).toFixed(1)},${toY(pt.t_in).toFixed(1)}`).join(" ");
  const polyOut = hourly.map((pt) => `${toX(pt.hour).toFixed(1)},${toY(pt.t_out).toFixed(1)}`).join(" ");

  // Cross section diagram rays hitting window top (175, 58) bottom (175, 118), eave ends at x = 175 + overhang*30
  const eaveX = 175 + overhangM * 30;
  const rayDx = 75;
  const rayDy = Math.tan((solarAlt * Math.PI) / 180) * rayDx;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Play Lab 3 · Passive Solar Overhang Geometry &amp; Thermal Mass Flywheel
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare 73° Summer vs 27° Winter solar altitude across roof eave projections — hit 24/24h thermal comfort passively!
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
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3 rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Sun className="h-4 w-4 text-amber-400" />
              South Section &amp; 24-Hour Thermal Profile ({solarAlt}° Sun · {sunlitPct}% Window Sunlit)
            </span>
            <span className="text-[11px] text-slate-400">Comfort 18.5–25.5°C</span>
          </div>

          <svg viewBox="0 0 320 140" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            {/* Ground & Concrete Slab */}
            <rect x={45} y={114} width={132} height={14} fill="#334155" />
            <rect x={45} y={54} width={130} height={60} fill="#0f172a" stroke="#475569" strokeWidth={1.5} />
            {/* South Glazing */}
            <line x1={175} y1={58} x2={175} y2={114} stroke="#38bdf8" strokeWidth={3.5} />
            {/* Roof & Adjustable Overhang Eave */}
            <line x1={38} y1={54} x2={eaveX} y2={54} stroke="#fbbf24" strokeWidth={4} strokeLinecap="round" />
            {/* Sun Ray grazing eave tip */}
            <line
              x1={eaveX}
              y1={54}
              x2={eaveX - rayDx}
              y2={Math.min(126, 54 + rayDy)}
              stroke="#fbbf24"
              strokeWidth={1.6}
              strokeDasharray="4 3"
            />
            {sunlitPct > 5 && (
              <line
                x1={175}
                y1={96}
                x2={105}
                y2={114}
                stroke="#f59e0b"
                strokeOpacity={0.75}
                strokeWidth={3}
              />
            )}
            <circle cx={275} cy={season === "summer" ? 26 : 86} r={10} fill="#fbbf24" />
            <text x={242} y={16} fill="#cbd5e1" fontSize={8.5}>
              {season.toUpperCase()} ({solarAlt}°)
            </text>
            <text x={55} y={124} fill="#94a3b8" fontSize={8}>
              Thermal Mass Slab (m={thermalMass.toFixed(1)}x, R-{rValue})
            </text>
          </svg>

          <svg viewBox="0 0 310 128" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            {/* Green comfort band 18.5..25.5 C */}
            <rect
              x={28}
              y={toY(25.5)}
              width={268}
              height={toY(18.5) - toY(25.5)}
              fill="#10b981"
              fillOpacity={0.14}
            />
            <line x1={28} y1={16} x2={28} y2={112} stroke="#334155" strokeWidth={1} />
            <line x1={28} y1={112} x2={296} y2={112} stroke="#334155" strokeWidth={1} />
            <polyline fill="none" stroke="#64748b" strokeDasharray="3 3" strokeWidth={1.5} points={polyOut} />
            <polyline fill="none" stroke="#10b981" strokeWidth={2.4} points={polyIn} />
            <text x={32} y={14} fill="#94a3b8" fontSize={8}>°C</text>
            <text x={236} y={123} fill="#94a3b8" fontSize={8}>24h Cycle</text>
            <text x={34} y={toY(22)} fill="#34d399" fontSize={8}>Comfort Band</text>
          </svg>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Indoor Temperature Range</div>
              <div className={`mt-1 text-base font-bold ${comfortHrs >= 20 ? "text-emerald-300" : maxInC > 30 ? "text-rose-300" : "text-sky-300"}`}>
                {minInC}°C – {maxInC}°C
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Daily swing: {swingC}°C</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Passive Comfort Hours</div>
              <div className={`mt-1 text-base font-bold ${comfortHrs >= 22 ? "text-emerald-300" : comfortHrs >= 10 ? "text-amber-300" : "text-rose-300"}`}>
                {comfortHrs} / 24 hrs
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Window Sunlit: {sunlitPct}%</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">Solstice Season</span>
              <div className="flex gap-2">
                {(["winter", "summer"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeason(s)}
                    className={`rounded-lg border px-3 py-1 text-xs font-semibold capitalize ${
                      season === s ? "border-emerald-400 bg-emerald-500/20 text-emerald-100" : "border-slate-700 text-slate-300"
                    }`}
                  >
                    {s} ({s === "summer" ? "73°" : "27°"})
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>South Roof Overhang Eave Length</span>
                <span className="font-mono text-amber-300">{overhangM.toFixed(1)} m</span>
              </div>
              <input type="range" min={0} max={2.0} step={0.1} value={overhangM} onChange={(e) => setOverhangM(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Interior Concrete Thermal Mass</span>
                <span className="font-mono text-emerald-300">{thermalMass.toFixed(1)}x</span>
              </div>
              <input type="range" min={0.5} max={4.0} step={0.1} value={thermalMass} onChange={(e) => setThermalMass(Number(e.target.value))} className="w-full accent-emerald-400" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Envelope Insulation (R-Value)</span>
                <span className="font-mono text-sky-300">R-{rValue.toFixed(0)}</span>
              </div>
              <input type="range" min={5} max={40} step={1} value={rValue} onChange={(e) => setRValue(Number(e.target.value))} className="w-full accent-sky-400" />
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
