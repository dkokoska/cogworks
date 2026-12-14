import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { FinlitScreenerResult } from "../../../core/types";

const PRESETS = [
  { id: "quality_compounder", label: "Quality Compounder" },
  { id: "deep_value", label: "Deep Value" },
  { id: "value_trap", label: "Value Trap Warning" },
  { id: "hypergrowth_bubble", label: "Rich Hypergrowth" },
] as const;

export function EquityScreenerLab({
  initialPreset = "quality_compounder",
}: {
  initialPreset?: "quality_compounder" | "deep_value" | "value_trap" | "hypergrowth_bubble" | "custom";
}) {
  const [preset, setPreset] = useState(initialPreset);
  const [fwdPe, setFwdPe] = useState(24);
  const [revG, setRevG] = useState(16);
  const [fcfMargin, setFcfMargin] = useState(26);
  const [roic, setRoic] = useState(28);
  const [debtEbitda, setDebtEbitda] = useState(0.6);
  const [relStr, setRelStr] = useState(18);
  const [res, setRes] = useState<FinlitScreenerResult | null>(null);

  useEffect(() => {
    setPreset(initialPreset);
  }, [initialPreset]);

  useEffect(() => {
    cogworksApi
      .runFinlitScreener({
        preset,
        fwd_pe: fwdPe,
        rev_growth_pct: revG,
        fcf_margin_pct: fcfMargin,
        roic_pct: roic,
        debt_ebitda: debtEbitda,
        rel_strength_pct: relStr,
      })
      .then((d) => {
        setRes(d);
        if (preset !== "custom") {
          setFwdPe(d.fwd_pe);
          setRevG(d.rev_growth_pct);
          setFcfMargin(d.fcf_margin_pct);
          setRoic(d.roic_pct);
          setDebtEbitda(d.debt_ebitda);
          setRelStr(d.rel_strength_pct);
        }
      });
  }, [preset, fwdPe, revG, fcfMargin, roic, debtEbitda, relStr]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Multi-Factor Equity Screener &amp; Value-Trap Radar</h3>
            <p className="text-xs text-slate-400">
              Combine Value, ROIC/FCF Quality, Balance Sheet &amp; Momentum scores cleanly to spot bargains vs shrinking Value Traps.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p.id)}
                className={`rounded-lg px-2.5 py-1 font-semibold ${
                  preset === p.id
                    ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Fwd P/E</span><strong className="text-emerald-300">{fwdPe.toFixed(1)}×</strong></span>
            <input type="range" min={4} max={80} step={0.5} value={fwdPe} onChange={(e) => { setPreset("custom"); setFwdPe(Number(e.target.value)); }} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Rev Growth</span><strong className="text-sky-300">{revG.toFixed(0)}%</strong></span>
            <input type="range" min={-20} max={50} step={1} value={revG} onChange={(e) => { setPreset("custom"); setRevG(Number(e.target.value)); }} className="w-full accent-sky-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>ROIC %</span><strong className="text-emerald-300">{roic.toFixed(0)}%</strong></span>
            <input type="range" min={0} max={50} step={1} value={roic} onChange={(e) => { setPreset("custom"); setRoic(Number(e.target.value)); }} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>FCF Margin</span><strong className="text-teal-300">{fcfMargin.toFixed(0)}%</strong></span>
            <input type="range" min={-15} max={45} step={1} value={fcfMargin} onChange={(e) => { setPreset("custom"); setFcfMargin(Number(e.target.value)); }} className="w-full accent-teal-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Debt / EBITDA</span><strong className="text-amber-300">{debtEbitda.toFixed(1)}×</strong></span>
            <input type="range" min={0} max={6.5} step={0.2} value={debtEbitda} onChange={(e) => { setPreset("custom"); setDebtEbitda(Number(e.target.value)); }} className="w-full accent-amber-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Rel Strength</span><strong className="text-purple-300">{relStr >= 0 ? `+${relStr}` : relStr}%</strong></span>
            <input type="range" min={-50} max={60} step={2} value={relStr} onChange={(e) => { setPreset("custom"); setRelStr(Number(e.target.value)); }} className="w-full accent-purple-400" />
          </label>
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3">
                <div className="text-slate-400">Composite Factor Score</div>
                <div className="text-xl font-bold text-white">{res.composite_score.toFixed(1)} / 100</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">PEG Ratio</div>
                <div className="text-xl font-bold text-sky-300">{res.peg_ratio < 90 ? `${res.peg_ratio.toFixed(2)}×` : "N/A (Neg Growth)"}</div>
              </div>
              <div className={`rounded-xl border p-3 sm:col-span-2 ${res.warnings.length >= 2 ? "border-rose-500/45 bg-rose-500/15" : "border-emerald-500/35 bg-emerald-500/10"}`}>
                <div className="text-slate-400">Screener Verdict</div>
                <div className="text-sm font-bold text-white mt-0.5">{res.verdict}</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="mb-2 text-xs text-slate-400">4-Pillar Factor Breakdown</div>
                <svg viewBox="0 0 420 155" className="w-full">
                  {res.factor_bars.map((fb, idx) => {
                    const y = 16 + idx * 34;
                    const w = (fb.score / 100) * 230;
                    const fill = fb.score >= 70 ? "#22c55e" : fb.score >= 45 ? "#f59e0b" : "#f43f5e";
                    return (
                      <g key={fb.factor}>
                        <text x={8} y={y + 15} fill="#cbd5e1" fontSize="11">{fb.factor}</text>
                        <rect x={145} y={y + 3} width={230} height={15} rx={4} fill="#1e293b" />
                        <rect x={145} y={y + 3} width={w} height={15} rx={4} fill={fill} />
                        <text x={385} y={y + 15} fill="#fff" fontSize="11" fontWeight="bold">{fb.score.toFixed(0)}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs space-y-2">
                <div className="font-bold text-amber-300">Red-Flag &amp; Value-Trap Diagnostics ({res.warnings.length})</div>
                {res.warnings.length === 0 ? (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-200">
                    No balance-sheet or ROIC red flags triggered cleanly at current settings.
                  </div>
                ) : (
                  res.warnings.map((w) => (
                    <div key={w} className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-2 text-rose-200">
                      {w}
                    </div>
                  ))
                )}
                <p className="text-slate-400 pt-1">{res.insight}</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
