import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DiffEqChaosResult } from "../../../core/types";

export function ChaosAttractorLab({
  initialMode = "logistic",
  initialR = 3.75,
  initialRho = 28.0,
}: {
  initialMode?: "logistic" | "lorenz";
  initialR?: number;
  initialRho?: number;
}) {
  const [mode, setMode] = useState<"logistic" | "lorenz">(initialMode);
  const [r, setR] = useState(initialR);
  const [rho, setRho] = useState(initialRho);
  const [data, setData] = useState<DiffEqChaosResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setR(initialR);
    setRho(initialRho);
  }, [initialMode, initialR, initialRho]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeDiffEqChaos({
        mode,
        r,
        x0: 0.4,
        eps: 1e-4,
        rho,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [mode, r, rho]);

  const w = 620;
  const h = 220;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 28;

  const orb = data?.orbit_series || [];
  const ox = (n: number) => padL + (n / 54) * (w - padL - padR);
  const oy = (x: number) => h - padB - x * (h - padT - padB);

  const bif = data?.bifurcation_points || [];
  const bx = (rr: number) => padL + ((rr - 2.4) / 1.6) * (w - padL - padR);

  const lor = data?.lorenz_trace || [];
  const lx = (x: number) => w / 2 + (x / 26) * (w / 2 - 30);
  const lz = (z: number) => h - 22 - (z / 52) * (h - 36);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-pink-500/30 bg-slate-900/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-pink-300">
              <Flame className="h-4 w-4" /> Bifurcations &amp; Deterministic Chaos · Positive Lyapunov λ
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">
              {mode === "logistic" ? "Feigenbaum Period-Doubling Cascade (xₙ₊₁ = r xₙ (1 − xₙ))" : "3D Lorenz Strange Attractor (ε = 10⁻⁴ Sensitivity)"}
            </h3>
          </div>
          <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("logistic")}
              className={`rounded-lg px-3 py-1.5 font-bold ${mode === "logistic" ? "bg-pink-500/20 text-pink-200" : "text-slate-400"}`}
            >
              Logistic Bifurcation
            </button>
            <button
              type="button"
              onClick={() => setMode("lorenz")}
              className={`rounded-lg px-3 py-1.5 font-bold ${mode === "lorenz" ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400"}`}
            >
              Lorenz Butterfly (3D)
            </button>
          </div>
        </div>

        {mode === "logistic" ? (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-4 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "Stable (2.80)", val: 2.8 },
                  { label: "Period-2 (3.25)", val: 3.25 },
                  { label: "Period-4 (3.52)", val: 3.52 },
                  { label: "Chaos (3.85)", val: 3.85 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setR(p.val)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-semibold text-slate-200 hover:border-pink-400/60"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Growth Rate r</span><span className="font-mono font-bold text-pink-300">{r.toFixed(2)}</span></div>
                <input type="range" min={2.4} max={3.98} step={0.02} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-pink-400" />
              </label>
              {data && (
                <div className="rounded-lg border border-pink-500/30 bg-pink-950/20 p-3 space-y-1">
                  <div className="font-bold text-pink-200">{data.regime}</div>
                  <div>Empirical Lyapunov: <strong className="font-mono text-white">λ = {data.lyapunov}</strong></div>
                  <p className="text-slate-300 pt-1">{data.intuition}</p>
                </div>
              )}
            </div>

            <div className="space-y-3 lg:col-span-8">
              <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
                <div className="mb-1 flex justify-between text-xs text-slate-300">
                  <span>Twin Divergence (Cyan x₀=0.4 vs Pink x₀+0.0001)</span>
                  <span className="font-mono text-pink-300">Step n = 0..54</span>
                </div>
                <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded bg-[#050811]">
                  {orb.length > 1 && (
                    <>
                      <path d={orb.map((p, i) => `${i === 0 ? "M" : "L"} ${ox(p.n)} ${oy(p.x_a)}`).join(" ")} fill="none" stroke="#38bdf8" strokeWidth={2.2} />
                      <path d={orb.map((p, i) => `${i === 0 ? "M" : "L"} ${ox(p.n)} ${oy(p.x_b)}`).join(" ")} fill="none" stroke="#f472b6" strokeWidth={2.0} strokeDasharray="4 2" />
                    </>
                  )}
                </svg>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
                <div className="mb-1 flex justify-between text-xs text-slate-300">
                  <span>Feigenbaum Bifurcation Diagram (r = 2.4 → 3.98)</span>
                  <span className="font-mono text-amber-300">Current r = {r.toFixed(2)}</span>
                </div>
                <svg viewBox={`0 0 ${w} 165`} className="w-full rounded bg-[#050811]">
                  <line x1={bx(r)} y1={10} x2={bx(r)} y2={152} stroke="#f59e0b" strokeDasharray="3 3" />
                  {bif.map((pt, idx) => (
                    <circle key={idx} cx={bx(pt.r)} cy={150 - pt.x * 135} r={1.6} fill="#f472b6" fillOpacity={0.8} />
                  ))}
                </svg>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-4 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Rayleigh Driving ρ</span><span className="font-mono font-bold text-cyan-300">{rho.toFixed(1)}</span></div>
                <input type="range" min={12} max={36} step={1} value={rho} onChange={(e) => setRho(Number(e.target.value))} className="w-full accent-cyan-400" />
              </label>
              {data && (
                <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/20 p-3 space-y-1">
                  <div className="font-bold text-cyan-200">{data.lorenz_regime}</div>
                  <div>Max Twin Separation: <strong className="font-mono text-white">{data.max_divergence}</strong></div>
                  <p className="text-slate-300 pt-1">{data.intuition}</p>
                </div>
              )}
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3 lg:col-span-8">
              <div className="mb-1 flex justify-between text-xs text-slate-300">
                <span>Lorenz x–z Strange Attractor Projection</span>
                <span className="text-cyan-300">Cyan = Twin A · Pink = Twin B (+10⁻⁴)</span>
              </div>
              <svg viewBox={`0 0 ${w} 280`} className="w-full rounded bg-[#050811]">
                {lor.length > 1 && (
                  <>
                    <path d={lor.map((p, i) => `${i === 0 ? "M" : "L"} ${lx(p.x1)} ${lz(p.z1)}`).join(" ")} fill="none" stroke="#38bdf8" strokeWidth={1.8} strokeOpacity={0.85} />
                    <path d={lor.map((p, i) => `${i === 0 ? "M" : "L"} ${lx(p.x2)} ${lz(p.z2)}`).join(" ")} fill="none" stroke="#f472b6" strokeWidth={1.5} strokeOpacity={0.75} />
                  </>
                )}
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
