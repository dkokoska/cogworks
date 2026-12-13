import { useCallback, useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { RelativitySpacetimeResult } from "../../../core/types";

export function MinkowskiSpacetimeLab({ initialBeta }: { initialBeta?: number }) {
  const { learningMode } = useLearningMode();
  const [beta, setBeta] = useState(initialBeta ?? 0.6);
  const [properLength, setProperLength] = useState(100);
  const [outboundYears, setOutboundYears] = useState(5);
  const [result, setResult] = useState<RelativitySpacetimeResult | null>(null);

  useEffect(() => {
    if (initialBeta !== undefined) setBeta(initialBeta);
  }, [initialBeta]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzeRelativitySpacetime({
      beta,
      proper_length_m: properLength,
      outbound_years: outboundYears,
    });
    setResult(res);
  }, [beta, properLength, outboundYears]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  // SVG coordinate helper centered at origin (140, 260) on 520x300 viewBox (x: 0..10 ly, ct: 0..12 yr)
  const ox = 85;
  const oy = 255;
  const st = 19; // px per year/light-year

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-pink-300">Play Lab 1 · Special Relativity &amp; Minkowski Cones</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Minkowski Spacetime Diagram, Lorentz Scaling &amp; Twin Paradox</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              [0.1, "0.10c (Rocket)"],
              [0.6, "0.60c (γ = 1.25)"],
              [0.85, "0.85c (Strong Scissor)"],
              [0.98, "0.98c (Muon Beam)"],
            ].map(([b, lbl]) => (
              <button
                key={lbl as string}
                type="button"
                onClick={() => setBeta(b as number)}
                className={`rounded-xl border px-2.5 py-1 text-xs font-semibold ${
                  Math.abs(beta - (b as number)) < 0.02 ? "border-pink-400/60 bg-pink-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                {lbl as string}
              </button>
            ))}
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            Watch the dashed pink traveler axes (ct&apos; &amp; x&apos;) scissor inward symmetrically toward the 45° gold light cone as β grows! When the rocket reverses direction at Turnaround, its x&apos; slice of Earth&apos;s &quot;now&quot; sweeps forward across missing years.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5">
          {[
            ["Velocity β = v / c", beta, setBeta, 0, 0.98, 0.02, "c"],
            ["Rocket Rest Length L₀", properLength, setProperLength, 20, 400, 10, " m"],
            ["Outbound Leg (Earth Years)", outboundYears, setOutboundYears, 2, 12, 1, " yr"],
          ].map(([label, val, setter, min, max, step, unit]) => (
            <div key={label as string} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-200">{label as string}</span>
                <span className="font-mono text-pink-300">
                  {val as number}
                  {unit as string}
                </span>
              </div>
              <input
                type="range"
                min={min as number}
                max={max as number}
                step={step as number}
                value={val as number}
                onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                className="w-full accent-pink-400"
              />
            </div>
          ))}

          {result && (
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-slate-400">Lorentz Factor γ</div>
                  <div className="font-mono font-bold text-white">{result.gamma}×</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-slate-400">Contracted Length</div>
                  <div className="font-mono font-bold text-cyan-300">{result.contracted_length_m} m</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-slate-400">Earth vs Twin Age</div>
                  <div className="font-mono font-bold text-pink-300">
                    {result.earth_roundtrip_yr} vs {result.traveler_roundtrip_yr} yr
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-slate-400">Kinetic (γ−1)mc²</div>
                  <div className="font-mono font-bold text-amber-300">{result.kinetic_energy_mc2} mc²</div>
                </div>
              </div>
              <p className="text-slate-300">{result.intuition}</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-200">
            <Clock className="h-4 w-4 text-pink-400" />
            <span>Minkowski Spacetime Diagram (ct vs x): Light Cone [Gold] &amp; Twin Worldline [Pink]</span>
          </div>
          {result && (
            <svg viewBox="0 0 540 290" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
              {/* Earth ct & x axes */}
              <line x1={ox} y1={20} x2={ox} y2={oy + 15} stroke="#475569" strokeWidth={1.6} />
              <line x1={30} y1={oy} x2={505} y2={oy} stroke="#475569" strokeWidth={1.6} />
              <text x={ox - 10} y={24} textAnchor="end" fill="#94a3b8" fontSize={10}>ct (Earth yr)</text>
              <text x={500} y={oy + 16} textAnchor="end" fill="#94a3b8" fontSize={10}>x (light-years)</text>

              {/* 45 deg light cone (when dx = dt in units ly = yr, scaled carefully) */}
              <line x1={ox} y1={oy} x2={ox + 11 * st} y2={oy - 11 * st} stroke="#fbbf24" strokeDasharray="5 4" strokeWidth={1.8} />
              <text x={ox + 10.5 * st} y={oy - 10.5 * st} fill="#fde047" fontSize={9.5}>c (Light Cone)</text>

              {/* Boosted x' axis tilting upward with slope beta */}
              <line x1={ox} y1={oy} x2={ox + 10 * st} y2={oy - 10 * beta * st} stroke="#38bdf8" strokeDasharray="3 3" strokeWidth={1.4} />
              <text x={ox + 10.2 * st} y={oy - 10 * beta * st} fill="#7dd3fc" fontSize={9}>x&apos; (Now slice)</text>

              {/* Twin worldline: (0,0) -> (turnaround_x, t_out) -> (0, 2*t_out) */}
              {(() => {
                const tx = ox + Math.min(11, result.turnaround_x_ly) * st;
                const ty = oy - Math.min(11, outboundYears) * st;
                const ey = oy - Math.min(12.2, 2 * outboundYears) * st;
                return (
                  <>
                    <line x1={ox} y1={oy} x2={tx} y2={ty} stroke="#f472b6" strokeWidth={3} />
                    <line x1={tx} y1={ty} x2={ox} y2={ey} stroke="#f472b6" strokeWidth={3} />
                    <line x1={ox} y1={oy} x2={ox} y2={ey} stroke="#10b981" strokeWidth={3} />
                    <circle cx={ox} cy={ey} r={4} fill="#34d399" />
                    {/* Two simultaneity jump lines back to Earth */}
                    <line x1={tx} y1={ty} x2={ox} y2={oy - Math.min(12, result.simultaneity_outbound_earth_yr) * st} stroke="#c084fc" strokeDasharray="3 3" strokeWidth={1.2} />
                    <line x1={tx} y1={ty} x2={ox} y2={oy - Math.min(12, result.simultaneity_inbound_earth_yr) * st} stroke="#c084fc" strokeDasharray="3 3" strokeWidth={1.2} />
                    <circle cx={tx} cy={ty} r={5} fill="#fbbf24" />
                    <text x={tx + 8} y={ty} fill="#fde047" fontSize={9.5} fontWeight="bold">
                      Turnaround ({result.turnaround_x_ly} ly)
                    </text>
                    <text x={ox + 10} y={Math.max(26, ey - 2)} textAnchor="start" fill="#34d399" fontSize={9.5} fontWeight="bold">
                      Earth: {result.earth_roundtrip_yr}y / Rocket: {result.traveler_roundtrip_yr}y
                    </text>
                  </>
                );
              })()}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
