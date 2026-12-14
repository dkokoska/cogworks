import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { MatfluidEngineResult } from "../../../core/types";

export function HeatEngineLab({
  initialCycle = "brayton",
  initialTHot = 1500,
  initialCompRatio = 12,
}: {
  initialCycle?: "otto" | "brayton" | "rankine" | "carnot";
  initialTHot?: number;
  initialCompRatio?: number;
}) {
  const [cycle, setCycle] = useState<"otto" | "brayton" | "rankine" | "carnot">(initialCycle);
  const [tCold, setTCold] = useState(300);
  const [tHot, setTHot] = useState(initialTHot);
  const [compRatio, setCompRatio] = useState(initialCompRatio);
  const [res, setRes] = useState<MatfluidEngineResult | null>(null);

  useEffect(() => {
    setCycle(initialCycle);
    setTHot(initialTHot);
    setCompRatio(initialCompRatio);
  }, [initialCycle, initialTHot, initialCompRatio]);

  useEffect(() => {
    cogworksApi.runMatfluidEngine({ cycle, t_cold_k: tCold, t_hot_k: tHot, comp_ratio: compRatio, gamma: 1.4 }).then(setRes);
  }, [cycle, tCold, tHot, compRatio]);

  const maxV = res ? Math.max(4, ...res.pv_loop.map((p) => p.v)) : 12;
  const maxP = res ? Math.max(20, ...res.pv_loop.map((p) => p.p)) : 100;
  const toX = (v: number) => 55 + (v / maxV) * 530;
  const toY = (p: number) => 175 - (p / maxP) * 145;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Thermodynamic Heat Engine P-V Loop &amp; Carnot Ceiling</h3>
            <p className="text-xs text-slate-400">
              See how superalloy T_hot limits &amp; compression ratios govern real Otto, Brayton, and Rankine engine efficiency.
            </p>
          </div>
          <div className="flex gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            {(["carnot", "brayton", "otto", "rankine"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCycle(c)}
                className={`rounded-lg px-2.5 py-1 font-semibold uppercase ${
                  cycle === c ? "border border-amber-400/50 bg-amber-500/20 text-amber-200" : "text-slate-400 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Turbine T_hot (K)</span><strong className="text-rose-300">{tHot} K</strong></span>
            <input type="range" min={600} max={2400} step={50} value={tHot} onChange={(e) => setTHot(Number(e.target.value))} className="w-full accent-rose-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Sink T_cold (K)</span><strong className="text-sky-300">{tCold} K</strong></span>
            <input type="range" min={200} max={500} step={10} value={tCold} onChange={(e) => setTCold(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Compression Ratio r</span><strong className="text-amber-300">{compRatio}:1</strong></span>
            <input type="range" min={3} max={35} step={1} value={compRatio} onChange={(e) => setCompRatio(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                <div className="text-slate-400">Cycle Efficiency η</div>
                <div className="text-xl font-bold text-amber-300">{res.cycle_eff_pct.toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Carnot Theoretical Ceiling</div>
                <div className="text-xl font-bold text-white">{res.carnot_eff_pct.toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Net Work Output</div>
                <div className="text-xl font-bold text-emerald-300">{res.w_net_kj.toFixed(0)} kJ/kg</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Waste Heat Rejected</div>
                <div className="text-xl font-bold text-rose-300">{res.q_reject_kj.toFixed(0)} kJ/kg</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <svg viewBox="0 0 620 205" className="w-full">
                <line x1={55} y1={175} x2={590} y2={175} stroke="#334155" />
                <line x1={55} y1={20} x2={55} y2={175} stroke="#334155" />
                {res.pv_loop.length > 2 && (
                  <polygon
                    fill="#f59e0b"
                    fillOpacity={0.22}
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    points={res.pv_loop.map((pt) => `${toX(pt.v)},${toY(pt.p)}`).join(" ")}
                  />
                )}
                {res.pv_loop.slice(0, 4).map((pt) => (
                  <g key={pt.state}>
                    <circle cx={toX(pt.v)} cy={toY(pt.p)} r={4.5} fill="#38bdf8" stroke="#fff" />
                    <text x={toX(pt.v)} y={Math.max(16, toY(pt.p) - 9)} textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
                      {pt.state}
                    </text>
                  </g>
                ))}
                <text x={320} y={196} textAnchor="middle" fill="#94a3b8" fontSize="11">Normalized Specific Volume V vs. Pressure P (Enclosed Area = Net Work W)</text>
              </svg>
              <p className="mt-2 text-xs text-slate-300">{res.insight}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
