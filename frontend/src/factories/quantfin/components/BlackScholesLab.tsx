import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { QuantfinOptionsResult } from "../../../core/types";

export function BlackScholesLab({
  initialSpot = 100,
  initialStrike = 100,
  initialVol = 25,
}: {
  initialSpot?: number;
  initialStrike?: number;
  initialVol?: number;
}) {
  const [optType, setOptType] = useState<"call" | "put">("call");
  const [spot, setSpot] = useState(initialSpot);
  const [strike, setStrike] = useState(initialStrike);
  const [volPct, setVolPct] = useState(initialVol);
  const [years, setYears] = useState(1.0);
  const [ratePct, setRatePct] = useState(4.5);
  const [res, setRes] = useState<QuantfinOptionsResult | null>(null);

  useEffect(() => {
    setSpot(initialSpot);
    setStrike(initialStrike);
    setVolPct(initialVol);
  }, [initialSpot, initialStrike, initialVol]);

  useEffect(() => {
    cogworksApi
      .runQuantfinOptions({ spot, strike, vol_pct: volPct, years, rate_pct: ratePct, option_type: optType })
      .then(setRes);
  }, [spot, strike, volPct, years, ratePct, optType]);

  const maxY = res ? Math.max(15, ...res.curve.map((p) => Math.max(p.bs_price, p.expiry_payoff))) : 45;
  const minS = res && res.curve.length > 0 ? res.curve[0].spot : 60;
  const maxS = res && res.curve.length > 0 ? res.curve[res.curve.length - 1].spot : 140;

  const toX = (s: number) => 45 + ((s - minS) / Math.max(1, maxS - minS)) * 555;
  const toY = (v: number) => 175 - (v / maxY) * 145;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Black–Scholes Option Payoff &amp; Greeks Convexity Lab</h3>
            <p className="text-xs text-slate-400">
              Inspect why volatility σ raises both Calls and Puts cleanly while daily Theta erodes at-the-money time value.
            </p>
          </div>
          <div className="flex gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            {(["call", "put"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setOptType(t)}
                className={`rounded-lg px-3 py-1 font-semibold uppercase ${
                  optType === t ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40" : "text-slate-400 hover:text-white"
                }`}
              >
                {t} Option
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Spot S</span><strong className="text-emerald-300">${spot}</strong></span>
            <input type="range" min={50} max={180} step={2} value={spot} onChange={(e) => setSpot(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Strike K</span><strong className="text-amber-300">${strike}</strong></span>
            <input type="range" min={60} max={160} step={2} value={strike} onChange={(e) => setStrike(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Vol σ</span><strong className="text-sky-300">{volPct}%</strong></span>
            <input type="range" min={5} max={90} step={1} value={volPct} onChange={(e) => setVolPct(Number(e.target.value))} className="w-full accent-sky-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Time T (yr)</span><strong className="text-purple-300">{years.toFixed(2)}y</strong></span>
            <input type="range" min={0.05} max={3.0} step={0.05} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full accent-purple-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Risk-Free r</span><strong className="text-slate-200">{ratePct.toFixed(1)}%</strong></span>
            <input type="range" min={0} max={10} step={0.5} value={ratePct} onChange={(e) => setRatePct(Number(e.target.value))} className="w-full accent-slate-400" />
          </label>
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-6 text-xs">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                <div className="text-slate-400">Fair {res.option_type.toUpperCase()}</div>
                <div className="text-lg font-bold text-emerald-300">${res.active_price.toFixed(2)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Delta (Δ)</div>
                <div className="text-lg font-bold text-white">{res.delta.toFixed(3)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Gamma (Γ)</div>
                <div className="text-lg font-bold text-sky-300">{res.gamma.toFixed(4)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Vega (+1% σ)</div>
                <div className="text-lg font-bold text-purple-300">${res.vega_1pct.toFixed(3)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Theta / Day</div>
                <div className="text-lg font-bold text-rose-300">${res.theta_daily.toFixed(3)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Time Extrinsic</div>
                <div className="text-lg font-bold text-amber-300">${res.time_value.toFixed(2)}</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <svg viewBox="0 0 630 205" className="w-full">
                <line x1={45} y1={175} x2={605} y2={175} stroke="#334155" />
                <line x1={45} y1={25} x2={45} y2={175} stroke="#334155" />
                <line x1={toX(strike)} y1={25} x2={toX(strike)} y2={175} stroke="#f59e0b" strokeDasharray="4 4" />
                <text x={toX(strike)} y={19} textAnchor="middle" fill="#fbbf24" fontSize="10">
                  Strike K=${strike}
                </text>
                {res.curve.length > 1 && (
                  <>
                    <polyline
                      fill="none"
                      stroke="#64748b"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      points={res.curve.map((p) => `${toX(p.spot)},${toY(p.expiry_payoff)}`).join(" ")}
                    />
                    <polyline
                      fill="none"
                      stroke="#10b981"
                      strokeWidth={3}
                      points={res.curve.map((p) => `${toX(p.spot)},${toY(p.bs_price)}`).join(" ")}
                    />
                  </>
                )}
                <circle cx={toX(Math.min(maxS, Math.max(minS, spot)))} cy={toY(res.active_price)} r={5.5} fill="#38bdf8" stroke="#fff" strokeWidth={1.5} />
              </svg>
              <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-400">
                <span>Solid Emerald: Live Black–Scholes Convex Value | Dashed Gray: Expiry Kink Payoff</span>
                <span className="font-mono text-emerald-300">Put–Call Parity Gap: {res.parity_gap.toFixed(5)}</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300">{res.insight}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
