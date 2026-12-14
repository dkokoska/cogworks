import { useEffect, useState } from "react";
import { Dna } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { EarthlifePopgenResult } from "../../../core/types";

export function PopgenDriftLab({
  initialP0 = 0.2,
  initialWAa = 1.0,
  initialWAb = 1.0,
  initialWBb = 0.8,
  initialN = 100,
}: {
  initialP0?: number;
  initialWAa?: number;
  initialWAb?: number;
  initialWBb?: number;
  initialN?: number;
}) {
  const [p0, setP0] = useState(initialP0);
  const [wAa, setWAa] = useState(initialWAa);
  const [wAb, setWAb] = useState(initialWAb);
  const [wBb, setWBb] = useState(initialWBb);
  const [popSizeN, setPopSizeN] = useState(initialN);
  const [seed, setSeed] = useState(42);
  const [res, setRes] = useState<EarthlifePopgenResult | null>(null);

  useEffect(() => {
    setP0(initialP0);
  }, [initialP0]);
  useEffect(() => {
    setWAa(initialWAa);
  }, [initialWAa]);
  useEffect(() => {
    setWAb(initialWAb);
  }, [initialWAb]);
  useEffect(() => {
    setWBb(initialWBb);
  }, [initialWBb]);
  useEffect(() => {
    setPopSizeN(initialN);
  }, [initialN]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runEarthlifePopgenLab({ p0, w_aa: wAa, w_ab: wAb, w_bb: wBb, pop_size_n: popSizeN, generations: 60, seed })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [p0, wAa, wAb, wBb, popSizeN, seed]);

  const W = 540;
  const H = 220;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const detPath = res?.series
    .map((pt, idx) => {
      const x = padL + (pt.gen / 60) * plotW;
      const y = padT + (1 - pt.p_det) * plotH;
      return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const driftPath = res?.series
    .map((pt, idx) => {
      const x = padL + (pt.gen / 60) * plotW;
      const y = padT + (1 - pt.p_drift) * plotH;
      return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-lime-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-lime-300">
              <Dna className="h-4 w-4" />
              <span>Play Lab 1 · Population Genetics &amp; Wright–Fisher Genetic Drift</span>
            </div>
            <h2 className="text-lg font-bold text-white">Balance Sickle-Cell Alleles vs Stochastic Bottlenecks</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => { setP0(0.15); setWAa(0.85); setWAb(1.0); setWBb(0.65); setPopSizeN(3000); }} className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs text-lime-300 hover:bg-slate-700">
              Sickle-Cell Balance
            </button>
            <button type="button" onClick={() => { setP0(0.1); setWAa(1.0); setWAb(0.95); setWBb(0.75); setPopSizeN(2500); }} className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs text-emerald-300 hover:bg-slate-700">
              Beneficial Sweep
            </button>
            <button type="button" onClick={() => { setP0(0.35); setWAa(1.0); setWAb(0.98); setWBb(0.95); setPopSizeN(20); }} className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs text-amber-300 hover:bg-slate-700">
              Island Drift (N=20)
            </button>
            <button type="button" onClick={() => setSeed((s) => s + 1)} className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-cyan-300 hover:bg-slate-800">
              Reroll Seed ({seed})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Initial Allele Frequency p₀ (Allele A)</span>
                <span className="font-mono font-bold text-lime-300">{p0.toFixed(2)}</span>
              </div>
              <input type="range" min={0.05} max={0.95} step={0.05} value={p0} onChange={(e) => setP0(Number(e.target.value))} className="w-full accent-lime-400" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <div className="text-[11px] text-slate-400">w_AA: <span className="font-mono text-white">{wAa.toFixed(2)}</span></div>
                <input type="range" min={0.1} max={1.2} step={0.05} value={wAa} onChange={(e) => setWAa(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">w_Aa: <span className="font-mono text-white">{wAb.toFixed(2)}</span></div>
                <input type="range" min={0.1} max={1.2} step={0.05} value={wAb} onChange={(e) => setWAb(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">w_aa: <span className="font-mono text-white">{wBb.toFixed(2)}</span></div>
                <input type="range" min={0.1} max={1.2} step={0.05} value={wBb} onChange={(e) => setWBb(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Population Size N (2N Chromosomes)</span>
                <span className="font-mono font-bold text-sky-300">N = {popSizeN}</span>
              </div>
              <input type="range" min={15} max={3000} step={15} value={popSizeN} onChange={(e) => setPopSizeN(Number(e.target.value))} className="w-full accent-sky-400" />
            </div>

            {res && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">Deterministic p(60)</div>
                  <div className="font-mono text-lg font-bold text-lime-300">{res.final_p_det.toFixed(3)}</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">Wright–Fisher p</div>
                  <div className="font-mono text-lg font-bold text-amber-300">{res.final_p_drift.toFixed(3)}</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">|2Ns| Score</div>
                  <div className={`font-mono text-lg font-bold ${res.drift_dominant ? "text-rose-300" : "text-emerald-300"}`}>{res.two_n_s}</div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3">
            {res && (
              <>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                    <span className="font-semibold text-lime-300">{res.regime}</span>
                    <div className="flex gap-3 text-[11px]">
                      <span className="text-lime-300">━━ Deterministic Selection</span>
                      <span className="text-amber-300">━━ Stochastic Wright–Fisher (N={res.pop_size_n})</span>
                    </div>
                  </div>
                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#080d17]">
                    {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                      const y = padT + (1 - tick) * plotH;
                      return (
                        <g key={tick}>
                          <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#1e293b" strokeWidth="1" />
                          <text x={padL - 6} y={y + 4} textAnchor="end" fill="#64748b" fontSize="10">{tick.toFixed(2)}</text>
                        </g>
                      );
                    })}
                    {res.equilibrium_p !== null && res.equilibrium_p > 0 && res.equilibrium_p < 1 && (
                      <line
                        x1={padL}
                        y1={padT + (1 - res.equilibrium_p) * plotH}
                        x2={W - padR}
                        y2={padT + (1 - res.equilibrium_p) * plotH}
                        stroke="#22d3ee"
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                      />
                    )}
                    {detPath && <path d={detPath} fill="none" stroke="#84cc16" strokeWidth="2.4" />}
                    {driftPath && <path d={driftPath} fill="none" stroke="#f59e0b" strokeWidth="1.9" />}
                    <text x={padL + plotW / 2} y={H - 6} textAnchor="middle" fill="#64748b" fontSize="10">Generations (0 → 60)</text>
                  </svg>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">
                  {res.insight}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
