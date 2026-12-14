import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { QuantfinPortfolioResult } from "../../../core/types";

export function MarkowitzPortfolioLab({
  initialCorr = 0.0,
  initialWeightA = 0.5,
}: {
  initialCorr?: number;
  initialWeightA?: number;
}) {
  const [corr, setCorr] = useState(initialCorr);
  const [weightA, setWeightA] = useState(initialWeightA);
  const [rfPct, setRfPct] = useState(4.0);
  const [res, setRes] = useState<QuantfinPortfolioResult | null>(null);

  useEffect(() => {
    setCorr(initialCorr);
    setWeightA(initialWeightA);
  }, [initialCorr, initialWeightA]);

  useEffect(() => {
    cogworksApi
      .runQuantfinPortfolio({
        ret_a_pct: 11,
        vol_a_pct: 20,
        ret_b_pct: 6,
        vol_b_pct: 10,
        corr,
        rf_pct: rfPct,
        weight_a: weightA,
      })
      .then(setRes);
  }, [corr, weightA, rfPct]);

  const mapX = (vol: number) => 55 + (vol / 24) * 530;
  const mapY = (ret: number) => 185 - ((ret - 3) / 10) * 155;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Markowitz Efficient Frontier &amp; Covariance Lab</h3>
            <p className="text-xs text-slate-400">
              Equity A (11% ret, 20% vol) + Bond B (6% ret, 10% vol). Lower correlation ρ to watch frontier risk bow sharply left.
            </p>
          </div>
          <div className="flex gap-2 text-xs">
            <button onClick={() => setCorr(-0.6)} className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300">
              Crisis Hedge (ρ = −0.6)
            </button>
            <button onClick={() => setCorr(0.9)} className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 font-semibold text-rose-300">
              Lockstep (ρ = +0.9)
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Correlation (ρ)</span><strong className="text-emerald-300">{corr.toFixed(2)}</strong></span>
            <input type="range" min={-0.95} max={0.95} step={0.05} value={corr} onChange={(e) => setCorr(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Weight Equity A</span><strong className="text-sky-300">{Math.round(weightA * 100)}%</strong></span>
            <input type="range" min={0} max={1} step={0.05} value={weightA} onChange={(e) => setWeightA(Number(e.target.value))} className="w-full accent-sky-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Treasury Rf</span><strong className="text-amber-300">{rfPct.toFixed(1)}%</strong></span>
            <input type="range" min={0} max={6} step={0.5} value={rfPct} onChange={(e) => setRfPct(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3">
                <div className="text-slate-400">Selected Return / Vol</div>
                <div className="mt-0.5 text-lg font-bold text-white">{res.selected.ret.toFixed(2)}% / {res.selected.vol.toFixed(2)}%</div>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                <div className="text-slate-400">Sharpe Ratio</div>
                <div className="mt-0.5 text-lg font-bold text-emerald-300">{res.selected.sharpe.toFixed(3)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Diversification Saved</div>
                <div className="mt-0.5 text-lg font-bold text-amber-300">−{res.diversification_saved_pct.toFixed(2)}% Vol</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Max-Sharpe Tangency</div>
                <div className="mt-0.5 text-lg font-bold text-purple-300">{Math.round(res.max_sharpe.w_a * 100)}% EqA (SR {res.max_sharpe.sharpe.toFixed(2)})</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <svg viewBox="0 0 620 215" className="w-full">
                <line x1={55} y1={185} x2={590} y2={185} stroke="#334155" />
                <line x1={55} y1={25} x2={55} y2={185} stroke="#334155" />
                {res.frontier.length > 1 && (
                  <>
                    <line
                      x1={mapX(0)}
                      y1={mapY(rfPct)}
                      x2={mapX(Math.min(23, res.max_sharpe.vol * 1.4))}
                      y2={mapY(rfPct + res.max_sharpe.sharpe * Math.min(23, res.max_sharpe.vol * 1.4))}
                      stroke="#f59e0b"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                    />
                    <polyline
                      fill="none"
                      stroke="#10b981"
                      strokeWidth={3}
                      points={res.frontier.map((p) => `${mapX(p.vol)},${mapY(p.ret)}`).join(" ")}
                    />
                  </>
                )}
                <circle cx={mapX(res.min_variance.vol)} cy={mapY(res.min_variance.ret)} r={5} fill="#a855f7" />
                <circle cx={mapX(res.max_sharpe.vol)} cy={mapY(res.max_sharpe.ret)} r={5.5} fill="#f59e0b" />
                <circle cx={mapX(res.selected.vol)} cy={mapY(res.selected.ret)} r={6.5} fill="#38bdf8" stroke="#fff" strokeWidth={1.5} />
                <text x={320} y={205} textAnchor="middle" fill="#94a3b8" fontSize="11">Portfolio Volatility σ (%)</text>
              </svg>
              <p className="mt-2 text-xs text-slate-300">{res.insight}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
