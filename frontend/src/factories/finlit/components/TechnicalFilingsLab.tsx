import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { FinlitTechnicalsResult } from "../../../core/types";

const REGIMES = [
  { id: "breakout_accumulation", label: "Accumulation Breakout" },
  { id: "capitulation_reversal", label: "Capitulation Reversal" },
  { id: "dead_cat_trap", label: "Dead-Cat Trap" },
  { id: "range_bound", label: "Consolidation Range" },
] as const;

export function TechnicalFilingsLab({
  initialRegime = "breakout_accumulation",
}: {
  initialRegime?: "breakout_accumulation" | "capitulation_reversal" | "dead_cat_trap" | "range_bound";
}) {
  const [regime, setRegime] = useState(initialRegime);
  const [rsi, setRsi] = useState(58);
  const [maDist, setMaDist] = useState(8);
  const [volRatio, setVolRatio] = useState(1.8);
  const [clusterBuys, setClusterBuys] = useState(3);
  const [is10b5, setIs10b5] = useState(false);
  const [sbcPct, setSbcPct] = useState(4.0);
  const [res, setRes] = useState<FinlitTechnicalsResult | null>(null);

  useEffect(() => {
    setRegime(initialRegime);
  }, [initialRegime]);

  useEffect(() => {
    cogworksApi
      .runFinlitTechnicals({
        regime,
        rsi_14: rsi,
        price_vs_ma200_pct: maDist,
        vol_ratio: volRatio,
        form4_cluster_buys: clusterBuys,
        is_10b5_1_sale: is10b5,
        sbc_pct_rev: sbcPct,
      })
      .then(setRes);
  }, [regime, rsi, maDist, volRatio, clusterBuys, is10b5, sbcPct]);

  const minP = res ? Math.min(res.support_lvl - 4, ...res.candles.map((c) => c.low)) : 75;
  const maxP = res ? Math.max(res.resistance_lvl + 4, ...res.candles.map((c) => c.high)) : 120;
  const toX = (b: number) => 46 + ((b - 1) / 15) * 535;
  const toY = (p: number) => 170 - ((p - minP) / Math.max(1, maxP - minP)) * 135;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">OHLCV S/R Tape &amp; SEC Form 4 Filings Lab</h3>
            <p className="text-xs text-slate-400">
              Pair Support/Resistance breakouts &amp; volume confirmation against open-market Form 4 Cluster Buys vs 10b5-1 sales &amp; SBC dilution.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {REGIMES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRegime(r.id)}
                className={`rounded-lg px-2.5 py-1 font-semibold ${
                  regime === r.id
                    ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>RSI (14d)</span><strong className="text-sky-300">{rsi}</strong></span>
            <input type="range" min={15} max={85} step={1} value={rsi} onChange={(e) => setRsi(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>vs 200-DMA</span><strong className="text-emerald-300">{maDist >= 0 ? `+${maDist}` : maDist}%</strong></span>
            <input type="range" min={-30} max={30} step={2} value={maDist} onChange={(e) => setMaDist(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Volume Surge</span><strong className="text-amber-300">{volRatio.toFixed(1)}×</strong></span>
            <input type="range" min={0.4} max={3.5} step={0.1} value={volRatio} onChange={(e) => setVolRatio(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Form 4 Buys</span><strong className="text-emerald-300">{clusterBuys} insiders</strong></span>
            <input type="range" min={0} max={6} step={1} value={clusterBuys} onChange={(e) => setClusterBuys(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>SBC / Rev</span><strong className="text-rose-300">{sbcPct.toFixed(0)}%</strong></span>
            <input type="range" min={0} max={20} step={1} value={sbcPct} onChange={(e) => setSbcPct(Number(e.target.value))} className="w-full accent-rose-400" />
          </label>
          <button
            type="button"
            onClick={() => setIs10b5((v) => !v)}
            className={`rounded-xl border p-3 text-left font-semibold ${
              is10b5 ? "border-amber-400/50 bg-amber-500/15 text-amber-200" : "border-slate-800 bg-slate-950 text-slate-400"
            }`}
          >
            <div className="text-[10px] uppercase">10b5-1 Scheduled Sale</div>
            <div className="mt-1 text-xs text-white">{is10b5 ? "ON (Autopilot Sale)" : "OFF"}</div>
          </button>
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3">
                <div className="text-slate-400">Technical Score</div>
                <div className="text-xl font-bold text-white">{res.technical_score.toFixed(0)} / 100</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Technical Verdict</div>
                <div className="text-sm font-bold text-sky-300 mt-0.5">{res.setup_verdict}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">SEC Filings &amp; Insider Signal</div>
                <div className="text-sm font-bold text-amber-300 mt-0.5">{res.insider_signal}</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <svg viewBox="0 0 620 205" className="w-full">
                <line x1={42} y1={toY(res.resistance_lvl)} x2={590} y2={toY(res.resistance_lvl)} stroke="#f59e0b" strokeDasharray="5 4" />
                <text x={588} y={toY(res.resistance_lvl) - 4} textAnchor="end" fill="#fbbf24" fontSize="10">
                  Resistance ${res.resistance_lvl}
                </text>
                <line x1={42} y1={toY(res.support_lvl)} x2={590} y2={toY(res.support_lvl)} stroke="#22c55e" strokeDasharray="5 4" />
                <text x={588} y={toY(res.support_lvl) + 12} textAnchor="end" fill="#4ade80" fontSize="10">
                  Support ${res.support_lvl}
                </text>
                {res.candles.map((c) => {
                  const x = toX(c.bar);
                  const up = c.close >= c.open;
                  const top = toY(Math.max(c.open, c.close));
                  const bot = toY(Math.min(c.open, c.close));
                  const h = Math.max(3, bot - top);
                  return (
                    <g key={c.bar}>
                      <line x1={x} y1={toY(c.high)} x2={x} y2={toY(c.low)} stroke={up ? "#22c55e" : "#f43f5e"} strokeWidth={1.5} />
                      <rect x={x - 7} y={top} width={14} height={h} rx={2} fill={up ? "#22c55e" : "#f43f5e"} />
                    </g>
                  );
                })}
                <text x={320} y={195} textAnchor="middle" fill="#94a3b8" fontSize="11">16-Session OHLCV Price Structure &amp; S/R Zones</text>
              </svg>
              <p className="mt-2 text-xs text-slate-300">{res.insight}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
