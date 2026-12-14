import { useEffect, useState } from "react";
import { Activity, HeartPulse, RefreshCw } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { PhysiologyCardioResult } from "../../../core/types";

const PRESETS = [
  { label: "Resting Healthy", hr: 72, edv: 120, afterload: 90, contractility: 1.0, radius: 1.0 },
  { label: "Aerobic Exercise", hr: 145, edv: 145, afterload: 100, contractility: 1.45, radius: 1.25 },
  { label: "r = 0.5x Vasoconstrict", hr: 72, edv: 120, afterload: 110, contractility: 1.0, radius: 0.5 },
  { label: "Hemorrhagic Shock", hr: 132, edv: 78, afterload: 68, contractility: 1.15, radius: 0.72 },
  { label: "Systolic Heart Failure", hr: 95, edv: 165, afterload: 125, contractility: 0.52, radius: 0.85 },
];

export function CardioHemodynamicsLab({
  initialHr = 72,
  initialEdv = 120,
  initialAfterload = 90,
  initialContractility = 1.0,
  initialRadius = 1.0,
}: {
  initialHr?: number;
  initialEdv?: number;
  initialAfterload?: number;
  initialContractility?: number;
  initialRadius?: number;
}) {
  const [hr, setHr] = useState(initialHr);
  const [edv, setEdv] = useState(initialEdv);
  const [afterload, setAfterload] = useState(initialAfterload);
  const [contractility, setContractility] = useState(initialContractility);
  const [radius, setRadius] = useState(initialRadius);
  const [data, setData] = useState<PhysiologyCardioResult | null>(null);

  useEffect(() => {
    setHr(initialHr);
    setEdv(initialEdv);
    setAfterload(initialAfterload);
    setContractility(initialContractility);
    setRadius(initialRadius);
  }, [initialHr, initialEdv, initialAfterload, initialContractility, initialRadius]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzePhysiologyCardio({
        heart_rate_bpm: hr,
        preload_edv_ml: edv,
        afterload_mmhg: afterload,
        contractility,
        arteriole_radius_factor: radius,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [hr, edv, afterload, contractility, radius]);

  // SVG PV-loop coordinate mapping: V in [15..205], P in [0..220]
  const w = 520;
  const h = 300;
  const padL = 48;
  const padR = 20;
  const padT = 22;
  const padB = 36;
  const mapX = (v: number) => padL + ((v - 15) / 190) * (w - padL - padR);
  const mapY = (p: number) => h - padB - (Math.min(220, Math.max(0, p)) / 220) * (h - padT - padB);

  const pvPoints = data?.pv_loop || [];
  const pvPath =
    pvPoints.length >= 2
      ? pvPoints.map((pt, idx) => `${idx === 0 ? "M" : "L"} ${mapX(pt.vol_ml).toFixed(1)} ${mapY(pt.pressure_mmhg).toFixed(1)}`).join(" ") + " Z"
      : "";

  // Frank-Starling mini chart: EDV [60..190], SV [0..140]
  const sw = 380;
  const sh = 170;
  const sMapX = (v: number) => 42 + ((v - 55) / 140) * (sw - 58);
  const sMapY = (sv: number) => sh - 28 - (Math.min(130, Math.max(0, sv)) / 130) * (sh - 44);
  const starlingPts = data?.starling_curve || [];
  const starlingPath =
    starlingPts.length >= 2
      ? starlingPts.map((pt, i) => `${i === 0 ? "M" : "L"} ${sMapX(pt.edv_ml).toFixed(1)} ${sMapY(pt.sv_ml).toFixed(1)}`).join(" ")
      : "";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-rose-500/30 bg-slate-900/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
              <HeartPulse className="h-4 w-4" /> Cardiovascular Hemodynamics · LV Pressure-Volume Loop &amp; Poiseuille 1/r⁴
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">Frank-Starling Preload, Afterload &amp; Arteriolar Tone</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setHr(p.hr);
                  setEdv(p.edv);
                  setAfterload(p.afterload);
                  setContractility(p.contractility);
                  setRadius(p.radius);
                }}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-rose-400/60 hover:text-white"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/90 p-4 lg:col-span-5">
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-slate-300">Heart Rate (HR)</span><span className="font-mono font-bold text-rose-300">{hr} bpm</span></div>
              <input type="range" min={40} max={185} step={1} value={hr} onChange={(e) => setHr(Number(e.target.value))} className="w-full accent-rose-500" />
            </label>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-slate-300">Preload · End-Diastolic Vol (EDV)</span><span className="font-mono font-bold text-cyan-300">{edv} mL</span></div>
              <input type="range" min={70} max={190} step={5} value={edv} onChange={(e) => setEdv(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-slate-300">Aortic Afterload Target</span><span className="font-mono font-bold text-amber-300">{afterload} mmHg</span></div>
              <input type="range" min={55} max={165} step={5} value={afterload} onChange={(e) => setAfterload(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-slate-300">Inotropy / Contractility (Ees)</span><span className="font-mono font-bold text-emerald-300">{contractility.toFixed(2)}×</span></div>
              <input type="range" min={0.45} max={1.8} step={0.05} value={contractility} onChange={(e) => setContractility(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-slate-300">Arteriole Radius r (Poiseuille R ∝ 1/r⁴)</span><span className="font-mono font-bold text-fuchsia-300">{radius.toFixed(2)}×</span></div>
              <input type="range" min={0.5} max={1.5} step={0.05} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-fuchsia-400" />
            </label>

            {data && (
              <div className="mt-3 grid grid-cols-2 gap-2 pt-2 text-xs">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                  <div className="text-[10px] uppercase text-slate-400">Cardiac Output (CO)</div>
                  <div className="font-mono text-base font-extrabold text-rose-300">{data.cardiac_output_l_min.toFixed(2)} L/min</div>
                  <div className="text-[10px] text-slate-400">SV {data.stroke_volume_ml} mL · EF {data.ejection_fraction_pct}%</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                  <div className="text-[10px] uppercase text-slate-400">Mean Arterial Pressure</div>
                  <div className="font-mono text-base font-extrabold text-amber-300">{data.map_mmhg} mmHg</div>
                  <div className="text-[10px] text-slate-400">{data.systolic_mmhg}/{data.diastolic_mmhg} · TPR {data.tpr_relative.toFixed(2)}×</div>
                </div>
              </div>
            )}
          </div>

          {/* Visualizations */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-bold text-white">Left Ventricular Pressure-Volume (PV) Loop</span>
                {data && <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-200">{data.hemodynamic_status}</span>}
              </div>
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg bg-[#050811]">
                {[40, 80, 120, 160, 200].map((p) => (
                  <g key={p}>
                    <line x1={padL} y1={mapY(p)} x2={w - padR} y2={mapY(p)} stroke="#1e293b" strokeDasharray="3 3" />
                    <text x={padL - 8} y={mapY(p) + 4} textAnchor="end" fontSize={10} fill="#64748b">{p}</text>
                  </g>
                ))}
                {[40, 80, 120, 160, 200].map((v) => (
                  <g key={v}>
                    <line x1={mapX(v)} y1={padT} x2={mapX(v)} y2={h - padB} stroke="#1e293b" strokeDasharray="3 3" />
                    <text x={mapX(v)} y={h - padB + 15} textAnchor="middle" fontSize={10} fill="#64748b">{v}</text>
                  </g>
                ))}
                <text x={14} y={h / 2} transform={`rotate(-90 14 ${h / 2})`} textAnchor="middle" fontSize={10.5} fill="#94a3b8">LV Pressure (mmHg)</text>
                <text x={w / 2} y={h - 5} textAnchor="middle" fontSize={10.5} fill="#94a3b8">LV Volume (mL) · Loop Area = Stroke Work</text>

                {pvPath && <path d={pvPath} fill="rgba(244, 63, 94, 0.22)" stroke="#fb7185" strokeWidth={2.5} />}
                {pvPoints.slice(0, 4).map((pt, i) => (
                  <g key={i}>
                    <circle cx={mapX(pt.vol_ml)} cy={mapY(pt.pressure_mmhg)} r={4.5} fill="#f43f5e" stroke="#fff" strokeWidth={1.2} />
                  </g>
                ))}
                {data && (
                  <text x={mapX((data.esv_ml + data.preload_edv_ml) / 2)} y={mapY(data.effective_afterload_mmhg * 0.52)} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fecdd3">
                    SV = {data.stroke_volume_ml} mL
                  </text>
                )}
              </svg>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
                <div className="mb-1 text-xs font-bold text-cyan-200">Frank-Starling Preload Curve (EDV → SV)</div>
                <svg viewBox={`0 0 ${sw} ${sh}`} className="w-full rounded-lg bg-[#050811]">
                  {[40, 80, 120].map((sv) => (
                    <line key={sv} x1={42} y1={sMapY(sv)} x2={sw - 16} y2={sMapY(sv)} stroke="#1e293b" strokeDasharray="3 3" />
                  ))}
                  {starlingPath && <path d={starlingPath} fill="none" stroke="#38bdf8" strokeWidth={2.5} />}
                  {data && (
                    <circle cx={sMapX(data.preload_edv_ml)} cy={sMapY(data.stroke_volume_ml)} r={5.5} fill="#f43f5e" stroke="#fff" strokeWidth={1.5} />
                  )}
                  <text x={sw / 2} y={sh - 6} textAnchor="middle" fontSize={10} fill="#94a3b8">End-Diastolic Preload EDV (mL)</text>
                </svg>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-xs">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <Activity className="h-3.5 w-3.5" /> Mechanistic Readout
                  </div>
                  <p className="leading-relaxed text-slate-300">{data?.intuition || "Computing LV mechanics..."}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHr(72);
                    setEdv(120);
                    setAfterload(90);
                    setContractility(1.0);
                    setRadius(1.0);
                  }}
                  className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white"
                >
                  <RefreshCw className="h-3 w-3" /> Reset Baseline (5.0 L/min)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
