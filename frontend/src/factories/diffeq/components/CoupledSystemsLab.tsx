import { useEffect, useState } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DiffEqCoupledResult } from "../../../core/types";

export function CoupledSystemsLab({
  initialMode = "sir",
  initialBeta = 0.45,
  initialGamma = 0.15,
  initialVax = 0,
}: {
  initialMode?: "sir" | "lotka";
  initialBeta?: number;
  initialGamma?: number;
  initialVax?: number;
}) {
  const [mode, setMode] = useState<"sir" | "lotka">(initialMode);
  const [beta, setBeta] = useState(initialBeta);
  const [gamma, setGamma] = useState(initialGamma);
  const [vax, setVax] = useState(initialVax);
  const [alpha, setAlpha] = useState(0.8);
  const [predGamma, setPredGamma] = useState(0.45);
  const [data, setData] = useState<DiffEqCoupledResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setBeta(initialBeta);
    setGamma(initialGamma);
    setVax(initialVax);
  }, [initialMode, initialBeta, initialGamma, initialVax]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeDiffEqCoupled({
        mode,
        beta,
        gamma,
        vaccination_pct: vax,
        alpha,
        pred_gamma: predGamma,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [mode, beta, gamma, vax, alpha, predGamma]);

  const w = 620;
  const h = 265;
  const padL = 46;
  const padR = 18;
  const padT = 18;
  const padB = 34;

  const sir = data?.sir_series || [];
  const sx = (d: number) => padL + (d / 120) * (w - padL - padR);
  const sy = (pct: number) => h - padB - (Math.min(100, Math.max(0, pct)) / 100) * (h - padT - padB);

  const lv = data?.lotka_series || [];
  const lx = (t: number) => padL + (t / 36) * (w - padL - padR);
  const maxPop = Math.max(6, ...lv.map((p) => Math.max(p.prey, p.pred)));
  const ly = (val: number) => h - padB - (val / maxPop) * (h - padT - padB);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Activity className="h-4 w-4" /> Coupled Nonlinear Systems · SIR Epidemics &amp; Lotka-Volterra Cycles
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">
              {mode === "sir" ? "SIR Compartments, R₀ = β/γ & Herd Immunity (1 − 1/R₀)" : "Predator-Prey Nullclines & Volterra's Principle"}
            </h3>
          </div>
          <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("sir")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold ${mode === "sir" ? "bg-emerald-500/20 text-emerald-200" : "text-slate-400"}`}
            >
              <ShieldCheck className="h-3.5 w-3.5" /> SIR Epidemic
            </button>
            <button
              type="button"
              onClick={() => setMode("lotka")}
              className={`rounded-lg px-3 py-1.5 font-bold ${mode === "lotka" ? "bg-amber-500/20 text-amber-200" : "text-slate-400"}`}
            >
              Lotka-Volterra
            </button>
          </div>
        </div>

        {mode === "sir" ? (
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-4 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Transmission Rate β</span><span className="font-mono text-rose-300">{beta.toFixed(2)} /d</span></div>
                <input type="range" min={0.1} max={1.0} step={0.05} value={beta} onChange={(e) => setBeta(Number(e.target.value))} className="w-full accent-rose-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Recovery Rate γ</span><span className="font-mono text-emerald-300">{gamma.toFixed(2)} /d</span></div>
                <input type="range" min={0.05} max={0.45} step={0.02} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} className="w-full accent-emerald-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Initial Immunity / Vaccination</span><span className="font-mono text-sky-300">{vax}%</span></div>
                <input type="range" min={0} max={90} step={5} value={vax} onChange={(e) => setVax(Number(e.target.value))} className="w-full accent-sky-400" />
              </label>
              {data && (
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">R₀ / R_eff</div>
                      <div className="font-mono text-base font-extrabold text-amber-300">{data.r0} / {data.r_eff}</div>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">Herd Threshold</div>
                      <div className="font-mono text-base font-extrabold text-emerald-300">{data.herd_immunity_pct}%</div>
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-2.5 text-slate-200">
                    {data.epidemic_verdict}
                  </div>
                </div>
              )}
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3 lg:col-span-8">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                <span>120-Day Population Compartments (%)</span>
                <div className="flex gap-3 font-semibold">
                  <span className="text-sky-300">● Susceptible S</span>
                  <span className="text-rose-400">● Infected I</span>
                  <span className="text-emerald-300">● Recovered R</span>
                </div>
              </div>
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg bg-[#050811]">
                {sir.length > 1 && (
                  <>
                    <path d={sir.map((p, i) => `${i === 0 ? "M" : "L"} ${sx(p.day)} ${sy(p.s_pct)}`).join(" ")} fill="none" stroke="#38bdf8" strokeWidth={2.5} />
                    <path d={sir.map((p, i) => `${i === 0 ? "M" : "L"} ${sx(p.day)} ${sy(p.i_pct)}`).join(" ")} fill="none" stroke="#f43f5e" strokeWidth={3} />
                    <path d={sir.map((p, i) => `${i === 0 ? "M" : "L"} ${sx(p.day)} ${sy(p.r_pct)}`).join(" ")} fill="none" stroke="#10b981" strokeWidth={2.2} strokeDasharray="4 3" />
                  </>
                )}
                <text x={w / 2} y={h - 6} textAnchor="middle" fontSize={10} fill="#94a3b8">Days (0 – 120) · Peak Infects I when S drops to 1/R₀</text>
              </svg>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-4 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Prey Birth Rate α</span><span className="font-mono text-emerald-300">{alpha.toFixed(2)}</span></div>
                <input type="range" min={0.3} max={1.4} step={0.1} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="w-full accent-emerald-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Predator Mortality γ (Spraying ↑)</span><span className="font-mono text-rose-300">{predGamma.toFixed(2)}</span></div>
                <input type="range" min={0.2} max={1.0} step={0.05} value={predGamma} onChange={(e) => setPredGamma(Number(e.target.value))} className="w-full accent-rose-400" />
              </label>
              {data && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-3 space-y-1">
                  <div className="font-bold text-amber-200">Equilibrium: Prey* {data.eq_prey} · Pred* {data.eq_pred}</div>
                  <p className="text-slate-300">{data.intuition}</p>
                </div>
              )}
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3 lg:col-span-8">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                <span>Coupled Predator-Prey Waves (Time 0–36)</span>
                <div className="flex gap-3 font-semibold">
                  <span className="text-emerald-300">● Prey X(t)</span>
                  <span className="text-amber-300">● Predator Y(t)</span>
                </div>
              </div>
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg bg-[#050811]">
                {lv.length > 1 && (
                  <>
                    <path d={lv.map((p, i) => `${i === 0 ? "M" : "L"} ${lx(p.t)} ${ly(p.prey)}`).join(" ")} fill="none" stroke="#10b981" strokeWidth={2.6} />
                    <path d={lv.map((p, i) => `${i === 0 ? "M" : "L"} ${lx(p.t)} ${ly(p.pred)}`).join(" ")} fill="none" stroke="#f59e0b" strokeWidth={2.6} />
                  </>
                )}
                <text x={w / 2} y={h - 6} textAnchor="middle" fontSize={10} fill="#94a3b8">Time · Raising predator death γ counterintuitively lifts average Prey*</text>
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
