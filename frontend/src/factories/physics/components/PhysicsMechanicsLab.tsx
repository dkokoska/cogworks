import { useCallback, useEffect, useState } from "react";
import { ArrowRightLeft, Mountain, TrendingDown } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { PhysicsMechanicsResult } from "../../../core/types";

export function PhysicsMechanicsLab() {
  const { learningMode } = useLearningMode();
  const [mode, setMode] = useState<"collision" | "incline" | "coaster">("collision");

  const [m1, setM1] = useState(4.0);
  const [v1, setV1] = useState(6.0);
  const [m2, setM2] = useState(2.0);
  const [v2, setV2] = useState(-3.0);
  const [restitution, setRestitution] = useState(1.0);

  const [inclineDeg, setInclineDeg] = useState(28);
  const [muStatic, setMuStatic] = useState(0.45);
  const [muKinetic, setMuKinetic] = useState(0.30);

  const [trackHeight, setTrackHeight] = useState(24);
  const [result, setResult] = useState<PhysicsMechanicsResult | null>(null);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzePhysicsMechanics({
      mode,
      m1_kg: m1,
      v1_ms: v1,
      m2_kg: m2,
      v2_ms: v2,
      restitution,
      incline_deg: inclineDeg,
      mu_static: muStatic,
      mu_kinetic: Math.min(muStatic, muKinetic),
      track_height_m: trackHeight,
    });
    setResult(res);
  }, [mode, m1, v1, m2, v2, restitution, inclineDeg, muStatic, muKinetic, trackHeight]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-yellow-300">Mechanics Workbench · Units 2 &amp; 3</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Collisions, Inclined Free-Body Diagrams &amp; Energy Track</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["collision", "Momentum & Collisions", <ArrowRightLeft key="c" className="h-3.5 w-3.5" />],
                ["incline", "Incline FBD & Friction", <Mountain key="i" className="h-3.5 w-3.5" />],
                ["coaster", "Rollercoaster KE/PE", <TrendingDown key="r" className="h-3.5 w-3.5" />],
              ] as const
            ).map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  mode === id ? "border-yellow-400/60 bg-yellow-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            {mode === "collision"
              ? "In any isolated crash, internal push forces cancel perfectly so total momentum p = m₁v₁ + m₂v₂ stays conserved—even when sticky crashes (e = 0) dump kinetic energy into heat."
              : mode === "incline"
              ? "Split weight mg along the ramp (mg sin θ) and perpendicular into Normal force (mg cos θ). The block sits still until down-slope pull exceeds peak static friction μ_s N."
              : "Watch potential energy (mgh) flip cleanly into speed v = √(2gΔh) across valleys regardless of track curvature."}
          </div>
        )}
      </div>

      {mode === "collision" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5">
            {[
              ["Cart A Mass (kg)", m1, setM1, 1, 20, 0.5],
              ["Cart A Velocity (m/s)", v1, setV1, -15, 15, 0.5],
              ["Cart B Mass (kg)", m2, setM2, 1, 20, 0.5],
              ["Cart B Velocity (m/s)", v2, setV2, -15, 15, 0.5],
              ["Restitution e (0=Sticky, 1=Elastic)", restitution, setRestitution, 0, 1, 0.05],
            ].map(([label, val, setter, min, max, step]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-yellow-300">{val as number}</span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-yellow-400"
                />
              </div>
            ))}
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
            {result?.mode === "collision" && (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">Regime</div>
                    <div className="mt-0.5 font-bold text-white">{result.regime}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">v₁&apos; / v₂&apos; After</div>
                    <div className="mt-0.5 font-mono font-bold text-yellow-300">
                      {result.v1_final} / {result.v2_final} m/s
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">Momentum p_total</div>
                    <div className="mt-0.5 font-mono font-bold text-emerald-300">{result.p_final} kg·m/s</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">KE Lost to Heat</div>
                    <div className="mt-0.5 font-mono font-bold text-rose-300">{result.ke_lost_pct}%</div>
                  </div>
                </div>

                <svg viewBox="0 0 600 175" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
                  <line x1={20} y1={135} x2={580} y2={135} stroke="#334155" strokeWidth={2} />
                  <rect x={150} y={85} width={76} height={48} rx={8} fill="#1e293b" stroke="#eab308" strokeWidth={2} />
                  <text x={188} y={108} textAnchor="middle" fill="#f8fafc" fontSize={11} fontWeight="bold">A: {m1}kg</text>
                  <text x={188} y={123} textAnchor="middle" fill="#fde047" fontSize={10}>v₀={v1} → {result.v1_final}</text>

                  <rect x={365} y={85} width={76} height={48} rx={8} fill="#1e293b" stroke="#38bdf8" strokeWidth={2} />
                  <text x={403} y={108} textAnchor="middle" fill="#f8fafc" fontSize={11} fontWeight="bold">B: {m2}kg</text>
                  <text x={403} y={123} textAnchor="middle" fill="#7dd3fc" fontSize={10}>v₀={v2} → {result.v2_final}</text>

                  <text x={300} y={32} textAnchor="middle" fill="#cbd5e1" fontSize={12} fontWeight="bold">
                    Impulse J = {result.impulse_ns} N·s | KE: {result.ke_initial_j} J → {result.ke_final_j} J
                  </text>
                </svg>
                <p className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">{result.intuition}</p>
              </>
            )}
          </div>
        </div>
      )}

      {mode === "incline" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            {[
              ["Block Mass (kg)", m1, setM1, 1, 50, 1],
              ["Ramp Angle θ (°)", inclineDeg, setInclineDeg, 5, 70, 1],
              ["Static Friction μ_s", muStatic, setMuStatic, 0.05, 1.0, 0.05],
              ["Kinetic Friction μ_k", muKinetic, setMuKinetic, 0.02, 0.9, 0.02],
            ].map(([label, val, setter, min, max, step]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-orange-300">{val as number}</span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-orange-400"
                />
              </div>
            ))}
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
            {result?.mode === "incline" && (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">Status (Critical {result.critical_slip_deg}°)</div>
                    <div className={`mt-0.5 font-bold ${result.slips ? "text-rose-300" : "text-emerald-300"}`}>
                      {result.slips ? `SLIPPING (${result.accel_ms2} m/s²)` : "STATIC HOLD (0 m/s²)"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">Gravity Down-Slope</div>
                    <div className="mt-0.5 font-mono font-bold text-yellow-300">{result.f_parallel_n} N</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">Normal Force N</div>
                    <div className="mt-0.5 font-mono font-bold text-cyan-300">{result.normal_n} N</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">Max Static / Kinetic</div>
                    <div className="mt-0.5 font-mono font-bold text-orange-300">
                      {result.f_static_max_n} / {result.f_kinetic_n} N
                    </div>
                  </div>
                </div>
                <p className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">{result.intuition}</p>
              </>
            )}
          </div>
        </div>
      )}

      {mode === "coaster" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-200">Initial Drop Height (m)</span>
                <span className="font-mono text-emerald-300">{trackHeight} m</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                value={trackHeight}
                onChange={(e) => setTrackHeight(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>
            {result?.mode === "coaster" && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-2">
                <div className="flex justify-between"><span className="text-slate-400">Total Energy:</span><strong className="text-white">{result.total_energy_j} J</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">Bottom Max Speed:</span><strong className="text-emerald-300">{result.max_speed_ms} m/s</strong></div>
                <p className="border-t border-slate-800 pt-2 text-slate-300">{result.intuition}</p>
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
            {result?.mode === "coaster" && result.points && (
              <svg viewBox="0 0 640 230" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth={3}
                  points={result.points
                    .map((p) => `${40 + (p.x_pct / 100) * 560},${195 - (p.height_m / Math.max(1, trackHeight)) * 155}`)
                    .join(" ")}
                />
                {result.points.map((p) => {
                  const x = 40 + (p.x_pct / 100) * 560;
                  const y = 195 - (p.height_m / Math.max(1, trackHeight)) * 155;
                  return (
                    <g key={p.idx}>
                      <circle cx={x} cy={y} r={4.5} fill="#0f172a" stroke="#eab308" strokeWidth={2} />
                      <text x={x} y={y - 10} textAnchor="middle" fill="#cbd5e1" fontSize={9}>
                        {p.speed_ms}m/s
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
