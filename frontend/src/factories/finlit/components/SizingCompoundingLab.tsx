import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { FinlitSizingResult } from "../../../core/types";

export function SizingCompoundingLab({
  initialMode = "sizing",
}: {
  initialMode?: "sizing" | "compounding";
}) {
  const [mode, setMode] = useState<"sizing" | "compounding">(initialMode);
  const [accountUsd, setAccountUsd] = useState(100000);
  const [riskPct, setRiskPct] = useState(1.0);
  const [entryPx, setEntryPx] = useState(100);
  const [stopPx, setStopPx] = useState(92);
  const [tranches, setTranches] = useState(3);
  const [winRatePct, setWinRatePct] = useState(48);
  const [rewardRisk, setRewardRisk] = useState(2.2);
  const [feePct, setFeePct] = useState(0.85);
  const [years, setYears] = useState(30);
  const [res, setRes] = useState<FinlitSizingResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    cogworksApi
      .runFinlitSizing({
        mode,
        account_usd: accountUsd,
        risk_pct: riskPct,
        entry_price: entryPx,
        stop_price: Math.min(entryPx - 1, stopPx),
        tranches,
        win_rate_pct: winRatePct,
        reward_risk_r: rewardRisk,
        monthly_contrib: 1000,
        years,
        annual_ret_pct: 8.5,
        fee_pct: feePct,
        inflation_pct: 2.8,
      })
      .then(setRes);
  }, [mode, accountUsd, riskPct, entryPx, stopPx, tranches, winRatePct, rewardRisk, feePct, years]);

  const maxW = res ? Math.max(100000, ...res.wealth_curve.map((w) => w.low_fee_usd)) : 1600000;
  const toX = (y: number) => 52 + (y / Math.max(5, years)) * 535;
  const toY = (v: number) => 172 - (v / maxW) * 142;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Position Sizing, Multi-Tranche Pad &amp; 30-Yr Fee Drag</h3>
            <p className="text-xs text-slate-400">
              Calculate stop-based share sizing &amp; R-expectancy—or inspect how a 0.85%–1.5% annual fee erodes 30-year wealth.
            </p>
          </div>
          <div className="flex gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            {(["sizing", "compounding"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-lg px-3 py-1 font-semibold ${
                  mode === m ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-200" : "text-slate-400 hover:text-white"
                }`}
              >
                {m === "sizing" ? "Position Sizing & Tranches" : "30-Yr Compounding & Fees"}
              </button>
            ))}
          </div>
        </div>

        {mode === "sizing" ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
            <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="flex justify-between text-slate-300"><span>Account ($)</span><strong className="text-emerald-300">${(accountUsd / 1000).toFixed(0)}k</strong></span>
              <input type="range" min={25000} max={500000} step={25000} value={accountUsd} onChange={(e) => setAccountUsd(Number(e.target.value))} className="w-full accent-emerald-500" />
            </label>
            <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="flex justify-between text-slate-300"><span>Risk Cap %</span><strong className="text-amber-300">{riskPct.toFixed(2)}%</strong></span>
              <input type="range" min={0.25} max={3.0} step={0.25} value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
            <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="flex justify-between text-slate-300"><span>Stop Price</span><strong className="text-rose-300">${stopPx}</strong></span>
              <input type="range" min={60} max={98} step={1} value={stopPx} onChange={(e) => setStopPx(Number(e.target.value))} className="w-full accent-rose-400" />
            </label>
            <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="flex justify-between text-slate-300"><span>Win Rate</span><strong className="text-sky-300">{winRatePct}%</strong></span>
              <input type="range" min={25} max={75} step={1} value={winRatePct} onChange={(e) => setWinRatePct(Number(e.target.value))} className="w-full accent-sky-400" />
            </label>
            <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="flex justify-between text-slate-300"><span>Reward/Risk (R) &amp; Tranches</span><strong className="text-purple-300">{rewardRisk.toFixed(1)}R · {tranches}T</strong></span>
              <div className="flex gap-2">
                <input type="range" min={1.0} max={5.0} step={0.2} value={rewardRisk} onChange={(e) => setRewardRisk(Number(e.target.value))} className="w-full accent-purple-400" />
                <select value={tranches} onChange={(e) => setTranches(Number(e.target.value))} className="rounded bg-slate-900 text-white px-1">
                  {[1, 2, 3, 4].map((t) => <option key={t} value={t}>{t}T</option>)}
                </select>
              </div>
            </label>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="flex justify-between text-slate-300"><span>Active Fee % / yr</span><strong className="text-rose-300">{feePct.toFixed(2)}%</strong></span>
              <input type="range" min={0.05} max={2.0} step={0.05} value={feePct} onChange={(e) => setFeePct(Number(e.target.value))} className="w-full accent-rose-400" />
            </label>
            <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="flex justify-between text-slate-300"><span>Horizon (Years)</span><strong className="text-emerald-300">{years} yrs</strong></span>
              <input type="range" min={10} max={40} step={5} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full accent-emerald-500" />
            </label>
            <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="flex justify-between text-slate-300"><span>Account Base ($25% Seed + $1k/mo)</span><strong className="text-sky-300">${(accountUsd / 1000).toFixed(0)}k</strong></span>
              <input type="range" min={25000} max={500000} step={25000} value={accountUsd} onChange={(e) => setAccountUsd(Number(e.target.value))} className="w-full accent-sky-400" />
            </label>
          </div>
        )}

        {res && mode === "sizing" && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3">
                <div className="text-slate-400">Max Position Size ($100 Entry)</div>
                <div className="text-lg font-bold text-white">{res.max_shares} sh (${res.position_value.toLocaleString()})</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Max Portfolio Risk / Stop</div>
                <div className="text-lg font-bold text-amber-300">${res.risk_dollars.toLocaleString()} ({res.stop_distance_pct}%)</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Portfolio Weight</div>
                <div className="text-lg font-bold text-sky-300">{res.position_pct.toFixed(1)}%</div>
              </div>
              <div className={`rounded-xl border p-3 ${res.expectancy_r > 0 ? "border-emerald-500/35 bg-emerald-500/10" : "border-rose-500/40 bg-rose-500/10"}`}>
                <div className="text-slate-400">Closed-Trade Expectancy</div>
                <div className="text-lg font-bold text-white">{res.expectancy_r >= 0 ? `+${res.expectancy_r}` : res.expectancy_r}R (${res.expectancy_dollars.toFixed(0)})</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="font-bold text-emerald-300">Multi-Tranche Scaling Plan ({res.tranches} Steps)</div>
                {res.tranche_plan.map((tp) => (
                  <div key={tp.step} className="flex justify-between rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2">
                    <span className="font-semibold text-white">{tp.step}</span>
                    <span className="font-mono text-sky-300">@ ${tp.target_price} → {tp.shares} sh (${tp.dollars.toLocaleString()})</span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="font-bold text-rose-300">Drawdown Asymmetry (Why Sizing Matters)</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {res.drawdown_curve.map((dc) => (
                    <div key={dc.loss_pct} className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-center">
                      <div className="text-rose-300 font-bold">−{dc.loss_pct}%</div>
                      <div className="text-[11px] text-emerald-300">+{dc.recovery_needed_pct}%</div>
                    </div>
                  ))}
                </div>
                <p className="text-slate-400 pt-1">{res.insight}</p>
              </div>
            </div>
          </>
        )}

        {res && mode === "compounding" && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3">
                <div className="text-slate-400">0.05% Low-Fee Wealth</div>
                <div className="text-lg font-bold text-emerald-300">${res.final_low_fee_usd.toLocaleString()}</div>
              </div>
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3">
                <div className="text-slate-400">Fee Drag Lost ({feePct.toFixed(2)}%/yr)</div>
                <div className="text-lg font-bold text-rose-300">−${res.fee_drag_dollars.toLocaleString()}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Real Purchasing Power (After 2.8% Inf)</div>
                <div className="text-lg font-bold text-sky-300">${res.final_real_usd.toLocaleString()}</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <svg viewBox="0 0 620 200" className="w-full">
                <line x1={52} y1={172} x2={590} y2={172} stroke="#334155" />
                <line x1={52} y1={22} x2={52} y2={172} stroke="#334155" />
                {res.wealth_curve.length > 1 && (
                  <>
                    <polyline fill="none" stroke="#22c55e" strokeWidth={3} points={res.wealth_curve.map((w) => `${toX(w.year)},${toY(w.low_fee_usd)}`).join(" ")} />
                    <polyline fill="none" stroke="#f43f5e" strokeWidth={2.5} points={res.wealth_curve.map((w) => `${toX(w.year)},${toY(w.selected_fee_usd)}`).join(" ")} />
                    <polyline fill="none" stroke="#38bdf8" strokeWidth={2} strokeDasharray="5 4" points={res.wealth_curve.map((w) => `${toX(w.year)},${toY(w.real_usd)}`).join(" ")} />
                  </>
                )}
                <text x={320} y={193} textAnchor="middle" fill="#94a3b8" fontSize="11">Green: 0.05% Index | Rose: Selected Fee | Dashed Blue: Inflation-Adjusted Real Wealth</text>
              </svg>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
