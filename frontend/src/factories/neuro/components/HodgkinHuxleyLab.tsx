import { useEffect, useState } from "react";
import { Activity, Zap } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { NeuroNeuronResult } from "../../../core/types";

const PRESETS = [
  { label: "Healthy Myelinated Spike", stim: 12, kOut: 4.0, ttx: 0, tea: 0, myelinated: true, diam: 12 },
  { label: "Bursting Strong Current", stim: 28, kOut: 4.0, ttx: 0, tea: 0, myelinated: true, diam: 12 },
  { label: "TTX (Pufferfish Na⁺ Block)", stim: 15, kOut: 4.0, ttx: 0.9, tea: 0, myelinated: true, diam: 10 },
  { label: "TEA (K⁺ Delayed Repol)", stim: 14, kOut: 4.0, ttx: 0, tea: 0.85, myelinated: true, diam: 10 },
  { label: "Hyperkalemia Block (14 mM K⁺)", stim: 15, kOut: 14.0, ttx: 0, tea: 0, myelinated: true, diam: 10 },
  { label: "Unmyelinated Slow C-Fiber", stim: 12, kOut: 4.0, ttx: 0, tea: 0, myelinated: false, diam: 2 },
];

export function HodgkinHuxleyLab({
  initialStimUa = 12,
  initialKOutMm = 4.0,
  initialTtxBlock = 0.0,
  initialTeaBlock = 0.0,
  initialMyelinated = true,
}: {
  initialStimUa?: number;
  initialKOutMm?: number;
  initialTtxBlock?: number;
  initialTeaBlock?: number;
  initialMyelinated?: boolean;
}) {
  const [stim, setStim] = useState(initialStimUa);
  const [kOut, setKOut] = useState(initialKOutMm);
  const [ttx, setTtx] = useState(initialTtxBlock);
  const [tea, setTea] = useState(initialTeaBlock);
  const [myelinated, setMyelinated] = useState(initialMyelinated);
  const [diam, setDiam] = useState(10);
  const [data, setData] = useState<NeuroNeuronResult | null>(null);

  useEffect(() => {
    setStim(initialStimUa);
    setKOut(initialKOutMm);
    setTtx(initialTtxBlock);
    setTea(initialTeaBlock);
    setMyelinated(initialMyelinated);
  }, [initialStimUa, initialKOutMm, initialTtxBlock, initialTeaBlock, initialMyelinated]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeNeuroNeuron({
        stim_ua_cm2: stim,
        pulse_ms: 4.5,
        extracellular_k_mm: kOut,
        ttx_block: ttx,
        tea_block: tea,
        myelinated,
        axon_diameter_um: diam,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [stim, kOut, ttx, tea, myelinated, diam]);

  const w = 620;
  const h = 265;
  const padL = 48;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const mx = (t: number) => padL + (t / 24.0) * (w - padL - padR);
  const my = (v: number) => h - padB - ((Math.min(60, Math.max(-100, v)) + 100) / 160) * (h - padT - padB);
  const myGate = (g: number) => h - padB - Math.min(1, Math.max(0, g)) * (h - padT - padB);

  const pts = data?.trace || [];
  const vPath = pts.length ? pts.map((p, i) => `${i === 0 ? "M" : "L"} ${mx(p.t_ms)} ${my(p.v_mv)}`).join(" ") : "";
  const mPath = pts.length ? pts.map((p, i) => `${i === 0 ? "M" : "L"} ${mx(p.t_ms)} ${myGate(p.m_gate)}`).join(" ") : "";
  const hPath = pts.length ? pts.map((p, i) => `${i === 0 ? "M" : "L"} ${mx(p.t_ms)} ${myGate(p.h_gate)}`).join(" ") : "";
  const nPath = pts.length ? pts.map((p, i) => `${i === 0 ? "M" : "L"} ${mx(p.t_ms)} ${myGate(p.n_gate)}`).join(" ") : "";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Zap className="h-4 w-4" /> Real 4-ODE Hodgkin-Huxley RK4 Action Potential &amp; Cable Lab
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">Nernst Resting Battery, TTX/TEA Toxins &amp; Saltatory Myelin</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setStim(p.stim);
                  setKOut(p.kOut);
                  setTtx(p.ttx);
                  setTea(p.tea);
                  setMyelinated(p.myelinated);
                  setDiam(p.diam);
                }}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/60 hover:text-white"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-4 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Injected Current (I_stim)</span><span className="font-mono font-bold text-cyan-300">{stim.toFixed(1)} μA/cm²</span></div>
              <input type="range" min={0} max={35} step={1} value={stim} onChange={(e) => setStim(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Extracellular [K⁺]out (Normal 4 mM)</span><span className="font-mono font-bold text-amber-300">{kOut.toFixed(1)} mM</span></div>
              <input type="range" min={2} max={18} step={0.5} value={kOut} onChange={(e) => setKOut(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>TTX Na⁺ Pore Block</span><span className="font-mono font-bold text-rose-300">{Math.round(ttx * 100)}%</span></div>
              <input type="range" min={0} max={1} step={0.05} value={ttx} onChange={(e) => setTtx(Number(e.target.value))} className="w-full accent-rose-500" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>TEA K⁺ Pore Block</span><span className="font-mono font-bold text-purple-300">{Math.round(tea * 100)}%</span></div>
              <input type="range" min={0} max={1} step={0.05} value={tea} onChange={(e) => setTea(Number(e.target.value))} className="w-full accent-purple-400" />
            </label>
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
              <span className="font-semibold text-slate-200">Myelin Sheath (Saltatory)</span>
              <button
                type="button"
                onClick={() => setMyelinated((v) => !v)}
                className={`rounded-md px-2.5 py-1 font-bold ${myelinated ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/50" : "bg-slate-800 text-slate-400"}`}
              >
                {myelinated ? "ON (Myelinated)" : "OFF (Bare Axon)"}
              </button>
            </div>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Axon Diameter</span><span className="font-mono text-emerald-300">{diam} μm</span></div>
              <input type="range" min={1} max={20} step={1} value={diam} onChange={(e) => setDiam(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
          </div>

          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-white">Membrane Voltage V(t) (mV)</span>
                {data && (
                  <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${data.fired ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200" : "border-amber-400/50 bg-amber-500/15 text-amber-200"}`}>
                    {data.state_label}
                  </span>
                )}
              </div>
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg bg-[#050811]">
                {[-80, -55, 0, 40].map((vv) => (
                  <g key={vv}>
                    <line x1={padL} y1={my(vv)} x2={w - padR} y2={my(vv)} stroke={vv === -55 ? "#f59e0b" : "#1e293b"} strokeOpacity={vv === -55 ? 0.45 : 1} strokeDasharray="3 3" />
                    <text x={padL - 8} y={my(vv) + 4} textAnchor="end" fontSize={10} fill={vv === -55 ? "#fbbf24" : "#64748b"}>{vv}</text>
                  </g>
                ))}
                <text x={padL + 6} y={my(-55) - 5} fontSize={9.5} fill="#fbbf24">Threshold −55 mV</text>
                {vPath && <path d={vPath} fill="none" stroke="#06b6d4" strokeWidth={2.8} />}
                <text x={w / 2} y={h - 6} textAnchor="middle" fontSize={10} fill="#94a3b8">Time (0 – 24 ms) · Pulse injected 2.0–6.5 ms</text>
              </svg>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-white">Gating Fractions (0 → 1)</span>
                  <span className="space-x-2 font-mono">
                    <span className="text-emerald-300">m(Na⁺ on)</span>
                    <span className="text-rose-300">h(Na⁺ plug)</span>
                    <span className="text-purple-300">n(K⁺ out)</span>
                  </span>
                </div>
                <svg viewBox={`0 0 ${w} 150`} className="w-full rounded-lg bg-[#050811]">
                  {mPath && <path d={pts.map((p, i) => `${i === 0 ? "M" : "L"} ${mx(p.t_ms)} ${135 - p.m_gate * 115}`).join(" ")} fill="none" stroke="#10b981" strokeWidth={2} />}
                  {hPath && <path d={pts.map((p, i) => `${i === 0 ? "M" : "L"} ${mx(p.t_ms)} ${135 - p.h_gate * 115}`).join(" ")} fill="none" stroke="#f43f5e" strokeWidth={2} />}
                  {nPath && <path d={pts.map((p, i) => `${i === 0 ? "M" : "L"} ${mx(p.t_ms)} ${135 - p.n_gate * 115}`).join(" ")} fill="none" stroke="#a855f7" strokeWidth={2} />}
                </svg>
              </div>
              {data && (
                <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                      <div className="text-[10px] uppercase text-slate-400">GHK Rest / E_K</div>
                      <div className="font-mono font-bold text-cyan-300">{data.v_rest_ghk_mv} / {data.e_k_mv} mV</div>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                      <div className="text-[10px] uppercase text-slate-400">Conduction Speed</div>
                      <div className="font-mono font-bold text-emerald-300">{data.conduction_velocity_m_s} m/s</div>
                      <div className="text-[10px] text-slate-400">λ = {data.lambda_mm} mm</div>
                    </div>
                  </div>
                  <p className="flex items-start gap-1.5 text-slate-300 leading-relaxed">
                    <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" /> {data.intuition}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
