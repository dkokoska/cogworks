import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { MatfluidAeroResult } from "../../../core/types";

export function AirfoilFluidLab({
  initialAirspeed = 55,
  initialAoa = 6,
  initialFluid = "air",
}: {
  initialAirspeed?: number;
  initialAoa?: number;
  initialFluid?: "air" | "water";
}) {
  const [fluid, setFluid] = useState<"air" | "water">(initialFluid);
  const [airspeed, setAirspeed] = useState(initialAirspeed);
  const [aoa, setAoa] = useState(initialAoa);
  const [chord, setChord] = useState(1.5);
  const [res, setRes] = useState<MatfluidAeroResult | null>(null);

  useEffect(() => {
    setFluid(initialFluid);
    setAirspeed(initialAirspeed);
    setAoa(initialAoa);
  }, [initialFluid, initialAirspeed, initialAoa]);

  useEffect(() => {
    cogworksApi.runMatfluidAero({ airspeed_ms: airspeed, aoa_deg: aoa, chord_m: chord, fluid }).then(setRes);
  }, [fluid, airspeed, aoa, chord]);

  const toX = (deg: number) => 50 + ((deg + 6) / 30) * 540;
  const toYCl = (cl: number) => 170 - (Math.max(0, cl) / 2.0) * 140;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Aerodynamic Lift/Drag Polar &amp; Reynolds Stall Lab</h3>
            <p className="text-xs text-slate-400">
              Explore attached laminar vs turbulent boundary flow and exceed critical α = 14.5° to trigger flow separation stall.
            </p>
          </div>
          <div className="flex gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            {(["air", "water"] as const).map((fl) => (
              <button
                key={fl}
                onClick={() => setFluid(fl)}
                className={`rounded-lg px-3 py-1 font-semibold uppercase ${
                  fluid === fl ? "border border-sky-400/40 bg-sky-500/20 text-sky-200" : "text-slate-400 hover:text-white"
                }`}
              >
                {fl}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Angle of Attack (α)</span><strong className={aoa > 14.5 ? "text-rose-400" : "text-sky-300"}>{aoa.toFixed(1)}°</strong></span>
            <input type="range" min={-4} max={24} step={0.5} value={aoa} onChange={(e) => setAoa(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Flow Speed (m/s)</span><strong className="text-emerald-300">{airspeed} m/s</strong></span>
            <input type="range" min={2} max={180} step={2} value={airspeed} onChange={(e) => setAirspeed(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Wing Chord (m)</span><strong className="text-amber-300">{chord.toFixed(1)} m</strong></span>
            <input type="range" min={0.2} max={4.0} step={0.1} value={chord} onChange={(e) => setChord(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
              <div className={`rounded-xl border p-2.5 ${res.stalled ? "border-rose-500/50 bg-rose-500/15" : "border-sky-500/30 bg-sky-500/10"}`}>
                <div className="text-slate-400">Lift Coeff C_L</div>
                <div className="text-lg font-bold text-white">{res.cl.toFixed(3)} {res.stalled ? "STALLED" : ""}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Drag Coeff C_D</div>
                <div className="text-lg font-bold text-amber-300">{res.cd.toFixed(4)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Glide Ratio L/D</div>
                <div className="text-lg font-bold text-emerald-300">{res.l_over_d.toFixed(1)}×</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Lift / Span (N/m)</div>
                <div className="text-lg font-bold text-sky-300">{res.lift_n_m.toLocaleString()}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Reynolds Regime</div>
                <div className="text-xs font-bold text-purple-300 mt-1">{res.reynolds.toExponential(1)} · {res.flow_regime.split(" ")[0]}</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <svg viewBox="0 0 620 200" className="w-full">
                <line x1={50} y1={170} x2={595} y2={170} stroke="#334155" />
                <line x1={toX(14.5)} y1={22} x2={toX(14.5)} y2={170} stroke="#f43f5e" strokeDasharray="4 4" />
                <text x={toX(14.5)} y={16} textAnchor="middle" fill="#fda4af" fontSize="10">
                  Critical Stall α ≈ 14.5°
                </text>
                {res.polar.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth={3}
                    points={res.polar.map((p) => `${toX(p.aoa)},${toYCl(p.cl)}`).join(" ")}
                  />
                )}
                <circle cx={toX(res.aoa_deg)} cy={toYCl(res.cl)} r={6} fill={res.stalled ? "#f43f5e" : "#10b981"} stroke="#fff" strokeWidth={1.5} />
                <text x={320} y={191} textAnchor="middle" fill="#94a3b8" fontSize="11">Angle of Attack α (degrees) vs. Lift Coefficient C_L</text>
              </svg>
              <p className="mt-2 text-xs text-slate-300">{res.insight}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
