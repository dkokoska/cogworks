import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { QuantfinDcfResult } from "../../../core/types";

export function DcfStatementsLab({
  initialGrowth = 12,
  initialWacc = 9.5,
}: {
  initialGrowth?: number;
  initialWacc?: number;
}) {
  const [revenueM, setRevenueM] = useState(100);
  const [growthPct, setGrowthPct] = useState(initialGrowth);
  const [ebitMarginPct, setEbitMarginPct] = useState(22);
  const [waccPct, setWaccPct] = useState(initialWacc);
  const [termGPct, setTermGPct] = useState(2.5);
  const [netDebtM, setNetDebtM] = useState(40);
  const [res, setRes] = useState<QuantfinDcfResult | null>(null);

  useEffect(() => {
    setGrowthPct(initialGrowth);
    setWaccPct(initialWacc);
  }, [initialGrowth, initialWacc]);

  useEffect(() => {
    cogworksApi
      .runQuantfinDcf({
        revenue_m: revenueM,
        growth_pct: growthPct,
        ebit_margin_pct: ebitMarginPct,
        tax_rate_pct: 21,
        da_pct: 4,
        capex_pct: 5,
        wacc_pct: waccPct,
        terminal_g_pct: Math.min(termGPct, waccPct - 1.2),
        net_debt_m: netDebtM,
        shares_m: 10,
      })
      .then(setRes);
  }, [revenueM, growthPct, ebitMarginPct, waccPct, termGPct, netDebtM]);

  const maxBar = res ? Math.max(20, ...res.years.map((y) => Math.max(y.ufcf, y.pv_ufcf)), res.pv_terminal_m * 0.4) : 100;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">3-Statement DCF &amp; Enterprise Value Waterfall</h3>
            <p className="text-xs text-slate-400">
              Link revenue growth, operating EBIT margin, CapEx reinvestment &amp; WACC rate shocks live to share price.
            </p>
          </div>
          <div className="flex gap-2 text-xs">
            <button
              onClick={() => {
                setGrowthPct(12);
                setEbitMarginPct(22);
                setWaccPct(9.5);
              }}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              Steady Compounder
            </button>
            <button
              onClick={() => {
                setGrowthPct(24);
                setEbitMarginPct(18);
                setWaccPct(12.5);
              }}
              className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-300 hover:bg-amber-500/25"
            >
              Rate Hike Shock (12.5%)
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300">
              <span>Base Rev ($M)</span>
              <strong className="text-emerald-300">${revenueM}M</strong>
            </span>
            <input type="range" min={40} max={300} step={10} value={revenueM} onChange={(e) => setRevenueM(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300">
              <span>Rev Growth</span>
              <strong className="text-emerald-300">{growthPct}%</strong>
            </span>
            <input type="range" min={0} max={35} step={1} value={growthPct} onChange={(e) => setGrowthPct(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300">
              <span>EBIT Margin</span>
              <strong className="text-emerald-300">{ebitMarginPct}%</strong>
            </span>
            <input type="range" min={5} max={45} step={1} value={ebitMarginPct} onChange={(e) => setEbitMarginPct(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300">
              <span>WACC (%)</span>
              <strong className="text-amber-300">{waccPct.toFixed(1)}%</strong>
            </span>
            <input type="range" min={5.5} max={16} step={0.5} value={waccPct} onChange={(e) => setWaccPct(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300">
              <span>Term Growth g</span>
              <strong className="text-sky-300">{termGPct.toFixed(1)}%</strong>
            </span>
            <input type="range" min={0.5} max={4.5} step={0.5} value={termGPct} onChange={(e) => setTermGPct(Number(e.target.value))} className="w-full accent-sky-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300">
              <span>Net Debt ($M)</span>
              <strong className="text-rose-300">${netDebtM}M</strong>
            </span>
            <input type="range" min={-50} max={200} step={10} value={netDebtM} onChange={(e) => setNetDebtM(Number(e.target.value))} className="w-full accent-rose-500" />
          </label>
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                <div className="text-[11px] text-emerald-300">Implied Share Price (10M sh)</div>
                <div className="mt-0.5 text-xl font-bold text-white">${res.implied_share_price.toFixed(2)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[11px] text-slate-400">Enterprise Value (EV)</div>
                <div className="mt-0.5 text-xl font-bold text-emerald-300">${res.enterprise_value_m.toFixed(1)}M</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[11px] text-slate-400">Equity Value (EV − Net Debt)</div>
                <div className="mt-0.5 text-xl font-bold text-sky-300">${res.equity_value_m.toFixed(1)}M</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[11px] text-slate-400">Terminal Value Share</div>
                <div className="mt-0.5 text-xl font-bold text-amber-300">{res.tv_share_pct.toFixed(1)}%</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                <span>5-Year Unlevered Free Cash Flow (Nominal vs. Present Value)</span>
                <span className="font-mono text-emerald-300">PV Terminal = ${res.pv_terminal_m.toFixed(1)}M</span>
              </div>
              <svg viewBox="0 0 640 190" className="w-full">
                {res.years.map((y, idx) => {
                  const x = 40 + idx * 100;
                  const uH = Math.min(130, (Math.max(0, y.ufcf) / maxBar) * 125);
                  const pH = Math.min(130, (Math.max(0, y.pv_ufcf) / maxBar) * 125);
                  return (
                    <g key={y.year}>
                      <rect x={x} y={150 - uH} width={30} height={uH} rx={4} fill="#10b981" fillOpacity={0.35} stroke="#10b981" />
                      <rect x={x + 34} y={150 - pH} width={30} height={pH} rx={4} fill="#10b981" />
                      <text x={x + 32} y={170} textAnchor="middle" fill="#94a3b8" fontSize="11">
                        Yr {y.year}
                      </text>
                      <text x={x + 15} y={144 - uH} textAnchor="middle" fill="#6ee7b7" fontSize="10">
                        {y.ufcf.toFixed(0)}
                      </text>
                      <text x={x + 49} y={144 - pH} textAnchor="middle" fill="#fff" fontSize="10">
                        {y.pv_ufcf.toFixed(0)}
                      </text>
                    </g>
                  );
                })}
                <g>
                  <rect x={545} y={30} width={65} height={120} rx={6} fill="#f59e0b" fillOpacity={0.25} stroke="#f59e0b" />
                  <text x={577} y={92} textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="bold">
                    ${res.pv_terminal_m.toFixed(0)}M
                  </text>
                  <text x={577} y={170} textAnchor="middle" fill="#fbbf24" fontSize="11">
                    PV Term
                  </text>
                </g>
              </svg>
              <div className="mt-2 space-y-1 text-xs text-slate-300">
                <p className="font-mono text-emerald-300">{res.cash_bridge_note}</p>
                <p className="text-slate-400">{res.insight}</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
