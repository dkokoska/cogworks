import { useEffect, useState } from "react";
import { GitFork } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { EarthlifeEcologyResult } from "../../../core/types";

export function EcologyGameLab({
  initialMode = "hawk_dove",
  initialV = 40,
  initialC = 100,
  initialHawk = 0.15,
  initialApexRemoved = false,
}: {
  initialMode?: "hawk_dove" | "trophic_cascade";
  initialV?: number;
  initialC?: number;
  initialHawk?: number;
  initialApexRemoved?: boolean;
}) {
  const [mode, setMode] = useState<"hawk_dove" | "trophic_cascade">(initialMode);
  const [resourceV, setResourceV] = useState(initialV);
  const [injuryCostC, setInjuryCostC] = useState(initialC);
  const [initHawk, setInitHawk] = useState(initialHawk);
  const [apexRemoved, setApexRemoved] = useState(initialApexRemoved);
  const [res, setRes] = useState<EarthlifeEcologyResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  useEffect(() => {
    setResourceV(initialV);
  }, [initialV]);
  useEffect(() => {
    setInjuryCostC(initialC);
  }, [initialC]);
  useEffect(() => {
    setInitHawk(initialHawk);
  }, [initialHawk]);
  useEffect(() => {
    setApexRemoved(initialApexRemoved);
  }, [initialApexRemoved]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runEarthlifeEcologyLab({
        mode,
        resource_v: resourceV,
        injury_cost_c: injuryCostC,
        init_hawk: initHawk,
        apex_removed: apexRemoved,
      })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [mode, resourceV, injuryCostC, initHawk, apexRemoved]);

  const W = 540;
  const H = 220;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const hawkPath = res?.ess_series
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${(padL + (pt.gen / 50) * plotW).toFixed(1)},${(padT + (1 - pt.p_hawk) * plotH).toFixed(1)}`)
    .join(" ");

  const prodPath = res?.trophic_series
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${(padL + (pt.year / 30) * plotW).toFixed(1)},${(padT + (1 - Math.min(1, pt.producers / 100)) * plotH).toFixed(1)}`)
    .join(" ");
  const herbPath = res?.trophic_series
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${(padL + (pt.year / 30) * plotW).toFixed(1)},${(padT + (1 - Math.min(1, pt.herbivores / 110)) * plotH).toFixed(1)}`)
    .join(" ");
  const apexPath = res?.trophic_series
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${(padL + (pt.year / 30) * plotW).toFixed(1)},${(padT + (1 - Math.min(1, pt.apex_predators / 100)) * plotH).toFixed(1)}`)
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <GitFork className="h-4 w-4" />
              <span>Play Lab 2 · Hawk–Dove ESS Game Theory &amp; Yellowstone Trophic Cascades</span>
            </div>
            <h2 className="text-lg font-bold text-white">Predict Stable Behavioral Splits V/C &amp; Top-Down Cascades</h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("hawk_dove")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "hawk_dove" ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Hawk–Dove ESS
            </button>
            <button
              type="button"
              onClick={() => setMode("trophic_cascade")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "trophic_cascade" ? "bg-teal-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Yellowstone Trophic Cascade
            </button>
          </div>
        </div>

        {mode === "hawk_dove" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Territory / Food Resource Value (V)</span>
                  <span className="font-mono font-bold text-emerald-300">{resourceV}</span>
                </div>
                <input type="range" min={10} max={150} step={5} value={resourceV} onChange={(e) => setResourceV(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Escalated Fight Injury Cost (C)</span>
                  <span className="font-mono font-bold text-rose-300">{injuryCostC}</span>
                </div>
                <input type="range" min={20} max={200} step={5} value={injuryCostC} onChange={(e) => setInjuryCostC(Number(e.target.value))} className="w-full accent-rose-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Initial Hawk Frequency</span>
                  <span className="font-mono font-bold text-amber-300">{(initHawk * 100).toFixed(0)}%</span>
                </div>
                <input type="range" min={0.05} max={0.95} step={0.05} value={initHawk} onChange={(e) => setInitHawk(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>

              {res && (
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                  <div className="text-[11px] font-semibold text-slate-300 mb-1.5">Payoff Matrix (Row vs Col)</div>
                  <table className="w-full text-center font-mono text-xs">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-800"><th /><th className="py-1">Hawk</th><th className="py-1">Dove</th></tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-800"><td className="py-1 font-bold text-rose-300">Hawk</td><td className="text-rose-200">{res.payoff_matrix.hh}</td><td className="text-emerald-300">{res.payoff_matrix.hd}</td></tr>
                      <tr><td className="py-1 font-bold text-cyan-300">Dove</td><td className="text-slate-400">{res.payoff_matrix.dh}</td><td className="text-cyan-200">{res.payoff_matrix.dd}</td></tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3">
              {res && (
                <>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="font-semibold text-emerald-300">Replicator Dynamics → ESS Equilibrium</span>
                      <span className="font-mono text-cyan-300">p*_Hawk = {(res.ess_hawk * 100).toFixed(1)}%</span>
                    </div>
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#080d17]">
                      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                        const y = padT + (1 - t) * plotH;
                        return (
                          <g key={t}>
                            <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#1e293b" />
                            <text x={padL - 6} y={y + 4} textAnchor="end" fill="#64748b" fontSize="10">{(t * 100).toFixed(0)}%</text>
                          </g>
                        );
                      })}
                      <line x1={padL} y1={padT + (1 - res.ess_hawk) * plotH} x2={W - padR} y2={padT + (1 - res.ess_hawk) * plotH} stroke="#22d3ee" strokeDasharray="4 4" strokeWidth="1.5" />
                      {hawkPath && <path d={hawkPath} fill="none" stroke="#f43f5e" strokeWidth="2.5" />}
                      <text x={padL + plotW / 2} y={H - 6} textAnchor="middle" fill="#64748b" fontSize="10">Generations (0 → 50)</text>
                    </svg>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
              <div className="text-slate-300">Simulate 30 years across Yellowstone riparian communities:</div>
              <button
                type="button"
                onClick={() => setApexRemoved((p) => !p)}
                className={`w-full rounded-xl border p-3.5 text-left font-semibold transition ${
                  apexRemoved ? "border-rose-500/60 bg-rose-950/30 text-rose-200" : "border-emerald-500/60 bg-emerald-950/30 text-emerald-200"
                }`}
              >
                {apexRemoved ? "Apex Wolves REMOVED (Trophic Collapse ON)" : "Apex Wolves INTACT (Yellowstone Balanced)"}
                <div className="mt-1 text-[11px] font-normal text-slate-300">Click to toggle top-down apex predation</div>
              </button>

              {res && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-center">
                    <div className="text-[10px] uppercase text-slate-400">Willow Cover</div>
                    <div className="font-mono text-lg font-bold text-lime-300">{res.final_producers.toFixed(1)}%</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-center">
                    <div className="text-[10px] uppercase text-slate-400">Elk Herd</div>
                    <div className="font-mono text-lg font-bold text-amber-300">{res.final_herbivores.toFixed(1)}</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-center">
                    <div className="text-[10px] uppercase text-slate-400">Apex Wolves</div>
                    <div className="font-mono text-lg font-bold text-cyan-300">{res.final_apex.toFixed(1)}</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-center">
                    <div className="text-[10px] uppercase text-slate-400">Bank Erosion Risk</div>
                    <div className={`font-mono text-lg font-bold ${res.erosion_index > 60 ? "text-rose-300" : "text-emerald-300"}`}>{res.erosion_index.toFixed(1)}%</div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3">
              {res && (
                <>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="flex flex-wrap justify-between gap-2 text-xs mb-2">
                      <span className="font-semibold text-teal-300">30-Year Coupled Biomass Trajectory</span>
                      <div className="flex gap-3 text-[11px]">
                        <span className="text-lime-300">━━ Willows</span>
                        <span className="text-amber-300">━━ Elk Herbivores</span>
                        <span className="text-cyan-300">━━ Wolves</span>
                      </div>
                    </div>
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#080d17]">
                      {[0, 25, 50, 75, 100].map((v) => {
                        const y = padT + (1 - v / 100) * plotH;
                        return <line key={v} x1={padL} y1={y} x2={W - padR} y2={y} stroke="#1e293b" />;
                      })}
                      {prodPath && <path d={prodPath} fill="none" stroke="#84cc16" strokeWidth="2.4" />}
                      {herbPath && <path d={herbPath} fill="none" stroke="#f59e0b" strokeWidth="2.2" />}
                      {apexPath && <path d={apexPath} fill="none" stroke="#06b6d4" strokeWidth="2.2" />}
                      <text x={padL + plotW / 2} y={H - 6} textAnchor="middle" fill="#64748b" fontSize="10">Years (0 → 30)</text>
                    </svg>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
