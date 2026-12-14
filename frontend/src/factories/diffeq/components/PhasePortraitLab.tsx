import { useEffect, useState } from "react";
import { ChartSpline } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DiffEqPhaseResult } from "../../../core/types";

const PRESETS = [
  { id: "underdamped", label: "Underdamped Spiral", c: 0.4, k: 2.0 },
  { id: "critical", label: "Critically Damped", c: 2.828, k: 2.0 },
  { id: "overdamped", label: "Overdamped Node", c: 4.0, k: 2.0 },
  { id: "center", label: "Neutral Center (c=0)", c: 0.0, k: 2.0 },
  { id: "saddle", label: "Saddle Point (k < 0)", c: 0.2, k: -1.6 },
  { id: "spiral_source", label: "Unstable Source (c < 0)", c: -0.45, k: 2.0 },
];

export function PhasePortraitLab({
  initialPreset = "underdamped",
  initialC = 0.4,
  initialK = 2.0,
}: {
  initialPreset?: string;
  initialC?: number;
  initialK?: number;
}) {
  const [preset, setPreset] = useState(initialPreset);
  const [c, setC] = useState(initialC);
  const [k, setK] = useState(initialK);
  const [x0, setX0] = useState(2.0);
  const [v0, setV0] = useState(0.0);
  const [data, setData] = useState<DiffEqPhaseResult | null>(null);

  useEffect(() => {
    setPreset(initialPreset);
    const found = PRESETS.find((p) => p.id === initialPreset);
    if (found) {
      setC(found.c);
      setK(found.k);
    } else {
      setC(initialC);
      setK(initialK);
    }
  }, [initialPreset, initialC, initialK]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeDiffEqPhase({
        damping_c: c,
        stiffness_k: k,
        mass_m: 1.0,
        x0,
        v0,
        preset,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [c, k, x0, v0, preset]);

  const w = 440;
  const h = 340;
  const mx = (x: number) => w / 2 + (x / 2.9) * (w / 2 - 28);
  const my = (v: number) => h / 2 - (v / 2.9) * (h / 2 - 28);

  const traj = data?.trajectory || [];
  const trajPath = traj.length
    ? traj.map((p, i) => `${i === 0 ? "M" : "L"} ${mx(p.x).toFixed(1)} ${my(p.v).toFixed(1)}`).join(" ")
    : "";

  // Trace-Determinant mini chart: tau in [-5..3], det in [-3..4]
  const tdw = 320;
  const tdh = 175;
  const tdX = (tau: number) => 36 + ((tau + 5) / 8) * (tdw - 56);
  const tdY = (det: number) => tdh - 26 - ((det + 2.5) / 6.5) * (tdh - 42);
  const parabolaPts: string[] = [];
  for (let tt = -4.2; tt <= 2.6; tt += 0.25) {
    const d = (tt * tt) / 4;
    if (d <= 4.0) parabolaPts.push(`${parabolaPts.length === 0 ? "M" : "L"} ${tdX(tt).toFixed(1)} ${tdY(d).toFixed(1)}`);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-orange-500/30 bg-slate-900/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-300">
              <ChartSpline className="h-4 w-4" /> 2D Linear Phase Portrait &amp; Trace-Determinant Classifier
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">x&apos;&apos; + c x&apos; + k x = 0 · Vector Fields &amp; Eigenvalues</h3>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPreset(p.id);
                  setC(p.c);
                  setK(p.k);
                }}
                className={`rounded-lg border px-2.5 py-1.5 font-semibold ${
                  preset === p.id ? "border-orange-400 bg-orange-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-4 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Damping c (Trace τ = −c)</span><span className="font-mono font-bold text-orange-300">{c.toFixed(2)}</span></div>
              <input type="range" min={-1.2} max={4.5} step={0.1} value={c} onChange={(e) => { setPreset("custom"); setC(Number(e.target.value)); }} className="w-full accent-orange-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Stiffness k (Det Δ = k)</span><span className="font-mono font-bold text-cyan-300">{k.toFixed(2)}</span></div>
              <input type="range" min={-2.5} max={3.5} step={0.1} value={k} onChange={(e) => { setPreset("custom"); setK(Number(e.target.value)); }} className="w-full accent-cyan-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Start Position x₀</span><span className="font-mono text-emerald-300">{x0.toFixed(1)}</span></div>
              <input type="range" min={-2.2} max={2.2} step={0.2} value={x0} onChange={(e) => { setPreset("custom"); setX0(Number(e.target.value)); }} className="w-full accent-emerald-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Start Velocity v₀</span><span className="font-mono text-purple-300">{v0.toFixed(1)}</span></div>
              <input type="range" min={-2.0} max={2.0} step={0.2} value={v0} onChange={(e) => { setPreset("custom"); setV0(Number(e.target.value)); }} className="w-full accent-purple-400" />
            </label>

            {data && (
              <div className="space-y-2 pt-2">
                <div className="rounded-lg border border-orange-500/30 bg-orange-950/20 p-3 space-y-1">
                  <div className="font-bold text-orange-200">{data.classification}</div>
                  <div className="font-mono text-[11px] text-white">λ₁ = {data.eig1_str}</div>
                  <div className="font-mono text-[11px] text-white">λ₂ = {data.eig2_str}</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#070b14] p-2.5">
                  <div className="mb-1 text-[11px] font-bold text-slate-200">Trace (τ) vs Determinant (Δ) Map</div>
                  <svg viewBox={`0 0 ${tdw} ${tdh}`} className="w-full rounded bg-[#050811]">
                    <line x1={tdX(-5)} y1={tdY(0)} x2={tdX(3)} y2={tdY(0)} stroke="#334155" />
                    <line x1={tdX(0)} y1={tdY(-2.5)} x2={tdX(0)} y2={tdY(4)} stroke="#334155" />
                    <path d={parabolaPts.join(" ")} fill="none" stroke="#38bdf8" strokeWidth={1.8} strokeDasharray="3 3" />
                    <circle cx={tdX(data.trace)} cy={tdY(data.det)} r={5.5} fill="#f97316" stroke="#fff" strokeWidth={1.5} />
                    <text x={tdX(1.6)} y={tdY(3.4)} fontSize={9.5} fill="#7dd3fc">Δ = τ²/4</text>
                    <text x={tdX(-4.6)} y={tdY(-1.8)} fontSize={9.5} fill="#fca5a5">Saddle (Δ &lt; 0)</text>
                  </svg>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 lg:col-span-8">
            <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold text-white">Phase Space Trajectory (Position x vs Velocity v)</span>
                <span className="font-mono text-orange-300">Orange dot = Start (x₀, v₀)</span>
              </div>
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg bg-[#050811]">
                <line x1={20} y1={h / 2} x2={w - 20} y2={h / 2} stroke="#1e293b" />
                <line x1={w / 2} y1={20} x2={w / 2} y2={h - 20} stroke="#1e293b" />
                {(data?.vector_field || []).map((pt, i) => {
                  const x1 = mx(pt.x);
                  const y1 = my(pt.v);
                  const x2 = x1 + pt.dx * 14;
                  const y2 = y1 - pt.dv * 14;
                  return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#334155" strokeWidth={1.3} />;
                })}
                {trajPath && <path d={trajPath} fill="none" stroke="#f97316" strokeWidth={2.8} />}
                {traj.length > 0 && (
                  <>
                    <circle cx={mx(traj[0].x)} cy={my(traj[0].v)} r={5.5} fill="#fb923c" stroke="#fff" strokeWidth={1.5} />
                    <circle cx={mx(traj[traj.length - 1].x)} cy={my(traj[traj.length - 1].v)} r={4.5} fill="#22d3ee" />
                  </>
                )}
                <text x={w / 2} y={h - 6} textAnchor="middle" fontSize={10} fill="#94a3b8">Position x</text>
                <text x={14} y={h / 2} transform={`rotate(-90 14 ${h / 2})`} textAnchor="middle" fontSize={10} fill="#94a3b8">Velocity v = dx/dt</text>
              </svg>
            </div>
            {data && <p className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">{data.intuition}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
