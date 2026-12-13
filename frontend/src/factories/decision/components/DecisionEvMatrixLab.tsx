import { useEffect, useRef, useState } from "react";
import { ArrowRight, Scale, ShieldAlert } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DecisionEvResult } from "../../../core/types";

const EV_W = 620;
const EV_H = 260;

export function DecisionEvMatrixLab({
  initialPrior = 58,
  initialLr = 1.75,
}: {
  initialPrior?: number;
  initialLr?: number;
}) {
  const [priorPct, setPriorPct] = useState(initialPrior);
  const [evidenceLr, setEvidenceLr] = useState(initialLr);
  const [regretWeight, setRegretWeight] = useState(0.35);
  const [reversible, setReversible] = useState(true);
  const [upsideProb, setUpsideProb] = useState(35);
  const [upsidePayoff, setUpsidePayoff] = useState(80);
  const [baseProb, setBaseProb] = useState(45);
  const [basePayoff, setBasePayoff] = useState(30);
  const [downProb, setDownProb] = useState(20);
  const [downPayoff, setDownPayoff] = useState(-45);
  const [result, setResult] = useState<DecisionEvResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setPriorPct(initialPrior);
    setEvidenceLr(initialLr);
  }, [initialPrior, initialLr]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeDecisionEv({
        prior_pct: priorPct,
        evidence_lr: evidenceLr,
        regret_weight: regretWeight,
        reversible,
        scenarios: [
          { label: "Upside", prob: upsideProb, payoff: upsidePayoff },
          { label: "Base Case", prob: baseProb, payoff: basePayoff },
          { label: "Downside", prob: downProb, payoff: downPayoff },
        ],
      })
      .then((res) => {
        if (alive) setResult(res);
      });
    return () => {
      alive = false;
    };
  }, [priorPct, evidenceLr, regretWeight, reversible, upsideProb, upsidePayoff, baseProb, basePayoff, downProb, downPayoff]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !result) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, EV_W, EV_H);

    // Top section: Prior -> Posterior Bayesian Bar
    const barX = 140;
    const barW = EV_W - 180;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Prior Base Rate", 20, 36);
    ctx.fillText("Bayesian Posterior", 20, 70);

    // Track backgrounds
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(barX, 22, barW, 18);
    ctx.fillRect(barX, 56, barW, 18);

    ctx.fillStyle = "#64748b";
    ctx.fillRect(barX, 22, (result.prior_pct / 100) * barW, 18);

    ctx.fillStyle = result.posterior_pct >= 65 ? "#10b981" : result.posterior_pct >= 45 ? "#38bdf8" : "#f59e0b";
    ctx.fillRect(barX, 56, (result.posterior_pct / 100) * barW, 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${result.prior_pct.toFixed(1)}%`, EV_W - 16, 35);
    ctx.fillText(`${result.posterior_pct.toFixed(1)}%`, EV_W - 16, 69);

    // Bottom section: Scenario Contribution Horizontal Bars around 0
    ctx.strokeStyle = "rgba(148,163,184,0.22)";
    ctx.beginPath();
    ctx.moveTo(20, 96);
    ctx.lineTo(EV_W - 16, 96);
    ctx.stroke();

    const midX = 330;
    const scale = 1.9;
    ctx.strokeStyle = "rgba(226,232,240,0.3)";
    ctx.beginPath();
    ctx.moveTo(midX, 108);
    ctx.lineTo(midX, EV_H - 18);
    ctx.stroke();

    result.scenarios.forEach((sc, idx) => {
      const y = 126 + idx * 42;
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "11px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`${sc.label} (${sc.prob_pct}%)`, 20, y + 4);

      const w = Math.max(-180, Math.min(220, sc.contribution * scale));
      ctx.fillStyle = w >= 0 ? "#10b981" : "#f43f5e";
      if (w >= 0) ctx.fillRect(midX, y - 10, w, 20);
      else ctx.fillRect(midX + w, y - 10, -w, 20);

      ctx.fillStyle = w >= 0 ? "#a7f3d0" : "#fecdd3";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = w >= 0 ? "left" : "right";
      const lblX = w >= 0 ? midX + w + 8 : midX + w - 8;
      ctx.fillText(`${sc.contribution >= 0 ? "+" : ""}${sc.contribution.toFixed(1)}`, lblX, y + 4);
    });
  }, [result]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Scale className="h-4 w-4 text-rose-400" />
            Bayesian Base-Rate &amp; Expected Value Matrix
          </div>
          <p className="text-xs text-slate-400">
            Update outside-view base rates with new evidence and test whether downside regret flips a decision.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReversible((r) => !r)}
          data-decision-door-toggle="true"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            reversible
              ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200"
              : "border-rose-500/45 bg-rose-500/15 text-rose-200"
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          {reversible ? "Two-Way Door (Reversible)" : "One-Way Door (1.5× Regret Weight)"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-7">
          <canvas ref={canvasRef} width={EV_W} height={EV_H} className="w-full rounded-xl border border-slate-800 bg-[#060b16]" />

          {result && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Posterior</div>
                <div className="text-base font-bold text-cyan-300" data-decision-posterior="true">
                  {result.posterior_pct.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Expected Value</div>
                <div className="text-base font-bold text-white" data-decision-ev="true">
                  {result.expected_value >= 0 ? `+${result.expected_value.toFixed(1)}` : result.expected_value.toFixed(1)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Regret-Adj Score</div>
                <div
                  className={`text-base font-bold ${
                    result.regret_adjusted_utility >= 0 ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {result.regret_adjusted_utility >= 0
                    ? `+${result.regret_adjusted_utility.toFixed(1)}`
                    : result.regret_adjusted_utility.toFixed(1)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Downside Drag</div>
                <div className="text-base font-bold text-amber-300">-{result.downside_exposure.toFixed(1)}</div>
              </div>
            </div>
          )}

          {result && (
            <div className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-950/25 px-3 py-2 text-xs text-indigo-100">
              <ArrowRight className="h-4 w-4 shrink-0 text-indigo-300" />
              <span>
                <strong>Model Stance:</strong> {result.stance}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-3 xl:col-span-5">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-2.5 text-xs">
            <label className="block">
              <div className="mb-1 flex justify-between">
                <span className="font-semibold text-slate-200">Base-Rate Prior (%)</span>
                <span className="font-mono text-cyan-300">{priorPct}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={95}
                value={priorPct}
                onChange={(e) => setPriorPct(Number(e.target.value))}
                data-decision-prior-slider="true"
                className="w-full accent-cyan-400"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between">
                <span className="font-semibold text-slate-200">Evidence Likelihood Ratio (LR)</span>
                <span className="font-mono text-emerald-300">{evidenceLr.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={5.0}
                step={0.05}
                value={evidenceLr}
                onChange={(e) => setEvidenceLr(Number(e.target.value))}
                data-decision-lr-slider="true"
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between">
                <span className="font-semibold text-slate-200">Regret Aversion Weight</span>
                <span className="font-mono text-rose-300">{regretWeight.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={regretWeight}
                onChange={(e) => setRegretWeight(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-2 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Scenario Weights &amp; Payoffs (auto-normalized)
            </div>
            {[
              { lbl: "Upside", p: upsideProb, setP: setUpsideProb, v: upsidePayoff, setV: setUpsidePayoff },
              { lbl: "Base", p: baseProb, setP: setBaseProb, v: basePayoff, setV: setBasePayoff },
              { lbl: "Downside", p: downProb, setP: setDownProb, v: downPayoff, setV: setDownPayoff },
            ].map((row) => (
              <div key={row.lbl} className="grid grid-cols-12 items-center gap-2">
                <span className="col-span-3 font-semibold text-slate-300">{row.lbl}</span>
                <label className="col-span-4 flex items-center gap-1 text-[11px] text-slate-400">
                  W:
                  <input
                    type="number"
                    value={row.p}
                    onChange={(e) => row.setP(Number(e.target.value))}
                    className="w-14 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-white"
                  />
                </label>
                <label className="col-span-5 flex items-center gap-1 text-[11px] text-slate-400">
                  Payoff:
                  <input
                    type="number"
                    value={row.v}
                    onChange={(e) => row.setV(Number(e.target.value))}
                    className="w-16 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-white"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
