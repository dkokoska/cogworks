import { useCallback, useEffect, useState } from "react";
import { Globe, Orbit } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { RelativityGravityResult } from "../../../core/types";

export function GravityGpsLab({ initialAltitudeKm }: { initialAltitudeKm?: number }) {
  const { learningMode } = useLearningMode();
  const [altitudeKm, setAltitudeKm] = useState(initialAltitudeKm ?? 20200);
  const [massSolar, setMassSolar] = useState(1.0);
  const [impactBRs, setImpactBRs] = useState(10.0);
  const [result, setResult] = useState<RelativityGravityResult | null>(null);

  useEffect(() => {
    if (initialAltitudeKm !== undefined) setAltitudeKm(initialAltitudeKm);
  }, [initialAltitudeKm]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzeRelativityGravity({
      mass_solar: massSolar,
      orbital_altitude_km: altitudeKm,
      impact_b_rs: impactBRs,
    });
    setResult(res);
  }, [massSolar, orbitalAltitudeKmOr(altitudeKm), impactBRs]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Play Lab 2 · General Relativity &amp; GPS</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Satellite Relativistic Clock Drift &amp; Black-Hole Light Bending</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              [400, "ISS Orbit (400 km)"],
              [3200, "SR=GR Crossover (~3,200 km)"],
              [20200, "GPS Fleet (20,200 km)"],
              [35786, "Geosync (35,786 km)"],
            ].map(([alt, lbl]) => (
              <button
                key={lbl as string}
                type="button"
                onClick={() => setAltitudeKm(alt as number)}
                className={`rounded-xl border px-2.5 py-1 text-xs font-semibold ${
                  Math.abs(altitudeKm - (alt as number)) < 150 ? "border-amber-400/60 bg-amber-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                {lbl as string}
              </button>
            ))}
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            Notice two competing effects on Earth satellites: orbital speed slows atomic clocks (SR negative μs/day), while weaker gravity higher up speeds them up (GR positive μs/day). Compare ISS (net slow!) against GPS (+38.7 μs/day fast!).
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5">
          {[
            ["Earth Orbit Altitude (km)", altitudeKm, setAltitudeKm, 300, 40000, 100],
            ["Compact Object Mass (M☉)", massSolar, setMassSolar, 0.5, 20.0, 0.5],
            ["Photon Closest Approach b (R_s)", impactBRs, setImpactBRs, 3.0, 50.0, 0.5],
          ].map(([label, val, setter, min, max, step]) => (
            <div key={label as string} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-200">{label as string}</span>
                <span className="font-mono text-amber-300">{val as number}</span>
              </div>
              <input
                type="range"
                min={min as number}
                max={max as number}
                step={step as number}
                value={val as number}
                onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
          ))}

          {result && (
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
              <div className="flex justify-between"><span className="text-slate-400">SR Speed Slowdown:</span><strong className="font-mono text-rose-300">{result.sr_clock_drift_us_day} μs/day</strong></div>
              <div className="flex justify-between"><span className="text-slate-400">GR Height Speedup:</span><strong className="font-mono text-emerald-300">+{result.gr_clock_drift_us_day} μs/day</strong></div>
              <div className="flex justify-between border-t border-slate-800 pt-1.5"><span className="text-slate-200 font-bold">Net Drift / Error:</span><strong className="font-mono text-amber-300">{result.net_clock_drift_us_day >= 0 ? "+" : ""}{result.net_clock_drift_us_day} μs/d ({result.uncorrected_nav_error_km_day} km/d)</strong></div>
              <p className="border-t border-slate-800 pt-2 text-slate-300">{result.intuition}</p>
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
          {result && (
            <>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="flex items-center gap-1 text-slate-400"><Globe className="h-3.5 w-3.5" /> Orbit Speed</div>
                  <div className="mt-0.5 font-mono font-bold text-white">{result.orbital_speed_km_s} km/s</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="flex items-center gap-1 text-slate-400"><Orbit className="h-3.5 w-3.5" /> Horizon R_s</div>
                  <div className="mt-0.5 font-mono font-bold text-pink-300">{result.schwarzschild_km} km</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-slate-400">Light Deflection</div>
                  <div className="mt-0.5 font-mono font-bold text-amber-300">{result.deflection_deg}°</div>
                </div>
              </div>

              <svg viewBox="0 0 600 220" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
                <circle cx={300} cy={135} r={Math.max(10, Math.min(34, 16 + massSolar * 0.8))} fill="#020617" stroke="#f472b6" strokeWidth={2.5} />
                <text x={300} y={185} textAnchor="middle" fill="#fbcfe8" fontSize={10}>Mass ({massSolar} M☉, R_s={result.schwarzschild_km} km)</text>
                {(() => {
                  const yRay = Math.max(25, 130 - impactBRs * 1.9);
                  const bend = Math.min(85, 650 / Math.max(2.5, impactBRs));
                  return (
                    <>
                      <path
                        d={`M 30 ${yRay} Q 300 ${yRay} 570 ${yRay + bend}`}
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth={2.8}
                      />
                      <line x1={30} y1={yRay} x2={570} y2={yRay} stroke="#334155" strokeDasharray="4 4" strokeWidth={1.2} />
                    </>
                  );
                })()}
                <text x={45} y={24} fill="#fde047" fontSize={10}>Curved Spacetime Photon Geodesic (z_grav = {result.gravitational_redshift_z})</text>
              </svg>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function orbitalAltitudeKmOr(val: number): number {
  return val;
}
