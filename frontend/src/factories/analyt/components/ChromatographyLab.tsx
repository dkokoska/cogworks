import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { AnalytChromResult } from "../../../core/types";

export function ChromatographyLab({
  initialColumn = "hplc_5um",
  initialFlow = 1.0,
  initialAlpha = 1.2,
  initialK2 = 4.0,
}: {
  initialColumn?: string;
  initialFlow?: number;
  initialAlpha?: number;
  initialK2?: number;
}) {
  const [columnId, setColumnId] = useState(initialColumn);
  const [flow, setFlow] = useState(initialFlow);
  const [lengthMm, setLengthMm] = useState(150);
  const [alpha, setAlpha] = useState(initialAlpha);
  const [k2, setK2] = useState(initialK2);
  const [data, setData] = useState<AnalytChromResult | null>(null);

  useEffect(() => {
    setColumnId(initialColumn);
    setLengthMm(initialColumn === "gc_capillary" ? 30000 : 150);
  }, [initialColumn]);
  useEffect(() => {
    setFlow(initialFlow);
  }, [initialFlow]);
  useEffect(() => {
    setAlpha(initialAlpha);
  }, [initialAlpha]);
  useEffect(() => {
    setK2(initialK2);
  }, [initialK2]);

  useEffect(() => {
    let active = true;
    cogworksApi
      .analyzeAnalytChromatography({
        column_id: columnId,
        flow_rate: flow,
        length_mm: lengthMm,
        alpha,
        k2,
      })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [columnId, flow, lengthMm, alpha, k2]);

  const vdPts = data?.van_deemter_curve || [];
  const uMin = vdPts[0]?.u ?? 0.2;
  const uMax = vdPts[vdPts.length - 1]?.u ?? 3.0;
  const hMax = Math.max(10, ...vdPts.map((p) => p.H), data?.h_curr_um ?? 20);
  const toVdX = (u: number) => 42 + ((u - uMin) / Math.max(0.01, uMax - uMin)) * 280;
  const toVdY = (h: number) => 145 - (h / hMax) * 120;
  const vdPath = vdPts.map((p, idx) => `${idx === 0 ? "M" : "L"}${toVdX(p.u).toFixed(1)},${toVdY(p.H).toFixed(1)}`).join(" ");
  const cTermPath = vdPts.map((p, idx) => `${idx === 0 ? "M" : "L"}${toVdX(p.u).toFixed(1)},${toVdY(p.C_u).toFixed(1)}`).join(" ");
  const bTermPath = vdPts.map((p, idx) => `${idx === 0 ? "M" : "L"}${toVdX(p.u).toFixed(1)},${toVdY(p.B_over_u).toFixed(1)}`).join(" ");

  const chrPts = data?.chromatogram_profile || [];
  const tMin = chrPts[0]?.t ?? 1;
  const tMax = chrPts[chrPts.length - 1]?.t ?? 6;
  const yChrMax = Math.max(1.1, ...chrPts.map((p) => p.total));
  const toChrX = (t: number) => 30 + ((t - tMin) / Math.max(0.01, tMax - tMin)) * 300;
  const toChrY = (val: number) => 142 - (val / yChrMax) * 116;
  const p1Path = chrPts.map((p, idx) => `${idx === 0 ? "M" : "L"}${toChrX(p.t).toFixed(1)},${toChrY(p.p1).toFixed(1)}`).join(" ");
  const p2Path = chrPts.map((p, idx) => `${idx === 0 ? "M" : "L"}${toChrX(p.t).toFixed(1)},${toChrY(p.p2).toFixed(1)}`).join(" ");
  const sumPath = chrPts.map((p, idx) => `${idx === 0 ? "M" : "L"}${toChrX(p.t).toFixed(1)},${toChrY(p.total).toFixed(1)}`).join(" ");

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="min-w-0 space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-4">
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Column Hardware</div>
          <div className="space-y-1.5">
            {(data?.columns || [
              { id: "hplc_5um", label: "5.0 um C18 HPLC (Classic)" },
              { id: "uhplc_1_7um", label: "1.7 um BEH C18 UHPLC (Sub-2 um)" },
              { id: "gc_capillary", label: "Capillary GC (He Carrier, WCOT)" },
            ]).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setColumnId(c.id);
                  setLengthMm(c.id === "gc_capillary" ? 30000 : 150);
                  setFlow(c.id === "uhplc_1_7um" ? 0.65 : c.id === "gc_capillary" ? 1.8 : 1.0);
                }}
                className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                  columnId === c.id
                    ? "border-cyan-500/50 bg-cyan-950/50 text-cyan-100"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-300">Mobile-Phase Flow Rate ({data?.flow_unit || "mL/min"})</span>
            <span className="font-mono font-bold text-white">{flow.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={data?.flow_min ?? 0.2}
            max={data?.flow_max ?? 3.0}
            step={0.05}
            value={flow}
            onChange={(e) => setFlow(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-300">Selectivity Factor alpha (Purnell)</span>
            <span className="font-mono font-bold text-pink-300">{alpha.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={1.02}
            max={1.6}
            step={0.01}
            value={alpha}
            onChange={(e) => setAlpha(Number(e.target.value))}
            className="w-full accent-pink-500"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-300">Retention Factor k_2</span>
            <span className="font-mono font-bold text-amber-300">{k2.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={10.0}
            step={0.5}
            value={k2}
            onChange={(e) => setK2(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>

        {data && (
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
            {data.column_note}
          </div>
        )}
      </div>

      <div className="min-w-0 space-y-4 lg:col-span-8">
        {data && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Optimal Flow u_opt</div>
                <div className="text-base font-bold text-cyan-300">{data.u_opt.toFixed(2)} {data.flow_unit}</div>
                <div className="text-[11px] text-slate-400">H_min = {data.h_min_um.toFixed(1)} um</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Current HETP (H)</div>
                <div className="text-base font-bold text-white">{data.h_curr_um.toFixed(1)} um</div>
                <div className="text-[11px] text-slate-400">A={data.a_um} | C*u={data.c_term_um.toFixed(1)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Theoretical Plates N</div>
                <div className="text-base font-bold text-purple-300">{data.plates_n.toLocaleString()}</div>
                <div className="text-[11px] text-slate-400">Max opt: {data.plates_opt.toLocaleString()}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Purnell Resolution Rs</div>
                <div className={`text-base font-bold ${data.baseline_resolved ? "text-emerald-300" : "text-rose-300"}`}>
                  {data.resolution_rs.toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-300">{data.baseline_resolved ? "Baseline (>=1.50)" : "Overlap (<1.50)"}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-cyan-300">Van Deemter Curve H(u)</span>
                  <span className="text-[11px] text-slate-400">Cyan=Total | Amber=C*u | Pink=B/u</span>
                </div>
                <svg viewBox="0 0 340 170" className="w-full rounded-xl bg-slate-950">
                  <line x1="42" y1="145" x2="325" y2="145" stroke="#334155" strokeWidth="1" />
                  <line x1="42" y1="20" x2="42" y2="145" stroke="#334155" strokeWidth="1" />
                  {bTermPath && <path d={bTermPath} fill="none" stroke="#ec4899" strokeWidth="1.5" strokeDasharray="3 3" />}
                  {cTermPath && <path d={cTermPath} fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 3" />}
                  {vdPath && <path d={vdPath} fill="none" stroke="#22d3ee" strokeWidth="2.5" />}
                  <circle cx={toVdX(data.flow_rate)} cy={toVdY(data.h_curr_um)} r="5" fill="#fb7185" stroke="#fff" strokeWidth="1.5" />
                  <circle cx={toVdX(data.u_opt)} cy={toVdY(data.h_min_um)} r="4" fill="#10b981" />
                  <text x="160" y="162" fill="#94a3b8" fontSize="10">Flow Rate u ({data.flow_unit})</text>
                  <text x="8" y="85" fill="#94a3b8" fontSize="10" transform="rotate(-90 8 85)">HETP H</text>
                </svg>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-300">Synthetic Dual-Peak Trace</span>
                  <span className="text-[11px] text-slate-400">{data.status_label}</span>
                </div>
                <svg viewBox="0 0 350 170" className="w-full rounded-xl bg-slate-950">
                  <line x1="30" y1="142" x2="330" y2="142" stroke="#334155" strokeWidth="1" />
                  {p1Path && <path d={p1Path} fill="none" stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="3 3" />}
                  {p2Path && <path d={p2Path} fill="none" stroke="#ec4899" strokeWidth="1.4" strokeDasharray="3 3" />}
                  {sumPath && <path d={sumPath} fill="none" stroke="#e2e8f0" strokeWidth="2.2" />}
                  <text x="140" y="162" fill="#94a3b8" fontSize="10">Normalized Retention Time</text>
                </svg>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
