import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Columns2, Loader2, Save, Scale, ShieldAlert } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DecisionCase, DecisionEvModel, DecisionEvResult } from "../../../core/types";

const EV_W = 620;
const EV_H = 260;

export function DecisionEvMatrixLab({
  initialPrior = 58,
  initialLr = 1.75,
  activeCase,
  onSaveEvModel,
}: {
  initialPrior?: number;
  initialLr?: number;
  activeCase?: DecisionCase | null;
  onSaveEvModel?: (evModel: DecisionEvModel) => Promise<void>;
}) {
  const saved = activeCase?.ev_model;
  const savedScens = saved?.scenarios || [];

  const [priorPct, setPriorPct] = useState<number>(saved?.prior_pct ?? initialPrior);
  const [evidenceLr, setEvidenceLr] = useState<number>(saved?.evidence_lr ?? initialLr);
  const [regretWeight, setRegretWeight] = useState<number>(saved?.regret_weight ?? 0.35);
  const [reversible, setReversible] = useState<boolean>(saved?.reversible ?? true);
  const [upsideProb, setUpsideProb] = useState<number>(savedScens[0]?.prob ?? 35);
  const [upsidePayoff, setUpsidePayoff] = useState<number>(savedScens[0]?.payoff ?? 80);
  const [baseProb, setBaseProb] = useState<number>(savedScens[1]?.prob ?? 45);
  const [basePayoff, setBasePayoff] = useState<number>(savedScens[1]?.payoff ?? 30);
  const [downProb, setDownProb] = useState<number>(savedScens[2]?.prob ?? 20);
  const [downPayoff, setDownPayoff] = useState<number>(savedScens[2]?.payoff ?? -45);
  const [result, setResult] = useState<DecisionEvResult | null>(null);

  // Option A vs Option B Comparison
  const savedOptB = saved?.option_b;
  const savedBScens = savedOptB?.scenarios || [];
  const [compareEnabled, setCompareEnabled] = useState<boolean>(Boolean(saved?.compare_enabled));
  const [optionALabel, setOptionALabel] = useState<string>(saved?.option_a_label || "Option A (Proposed)");
  const [optionBLabel, setOptionBLabel] = useState<string>(saved?.option_b_label || "Option B (Status Quo / Alt)");
  const [optBPrior, setOptBPrior] = useState<number>(savedOptB?.prior_pct ?? 55);
  const [optBLr, setOptBLr] = useState<number>(savedOptB?.evidence_lr ?? 1.1);
  const [optBReversible, setOptBReversible] = useState<boolean>(savedOptB?.reversible ?? true);
  const [optBUpsideProb, setOptBUpsideProb] = useState<number>(savedBScens[0]?.prob ?? 25);
  const [optBUpsidePayoff, setOptBUpsidePayoff] = useState<number>(savedBScens[0]?.payoff ?? 45);
  const [optBBaseProb, setOptBBaseProb] = useState<number>(savedBScens[1]?.prob ?? 60);
  const [optBBasePayoff, setOptBBasePayoff] = useState<number>(savedBScens[1]?.payoff ?? 20);
  const [optBDownProb, setOptBDownProb] = useState<number>(savedBScens[2]?.prob ?? 15);
  const [optBDownPayoff, setOptBDownPayoff] = useState<number>(savedBScens[2]?.payoff ?? -15);
  const [resultB, setResultB] = useState<DecisionEvResult | null>(null);

  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Hydrate when switching active case
  useEffect(() => {
    const evm = activeCase?.ev_model;
    const scA = evm?.scenarios || [];
    setPriorPct(evm?.prior_pct ?? initialPrior);
    setEvidenceLr(evm?.evidence_lr ?? initialLr);
    setRegretWeight(evm?.regret_weight ?? 0.35);
    setReversible(evm?.reversible ?? true);
    setUpsideProb(scA[0]?.prob ?? 35);
    setUpsidePayoff(scA[0]?.payoff ?? 80);
    setBaseProb(scA[1]?.prob ?? 45);
    setBasePayoff(scA[1]?.payoff ?? 30);
    setDownProb(scA[2]?.prob ?? 20);
    setDownPayoff(scA[2]?.payoff ?? -45);

    const ob = evm?.option_b;
    const scB = ob?.scenarios || [];
    setCompareEnabled(Boolean(evm?.compare_enabled));
    setOptionALabel(evm?.option_a_label || "Option A (Proposed)");
    setOptionBLabel(evm?.option_b_label || "Option B (Status Quo / Alt)");
    setOptBPrior(ob?.prior_pct ?? 55);
    setOptBLr(ob?.evidence_lr ?? 1.1);
    setOptBReversible(ob?.reversible ?? true);
    setOptBUpsideProb(scB[0]?.prob ?? 25);
    setOptBUpsidePayoff(scB[0]?.payoff ?? 45);
    setOptBBaseProb(scB[1]?.prob ?? 60);
    setOptBBasePayoff(scB[1]?.payoff ?? 20);
    setOptBDownProb(scB[2]?.prob ?? 15);
    setOptBDownPayoff(scB[2]?.payoff ?? -15);
    setSavedBanner(false);
  }, [activeCase?.id, initialPrior, initialLr]);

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
    if (!compareEnabled) {
      setResultB(null);
      return;
    }
    let alive = true;
    cogworksApi
      .analyzeDecisionEv({
        prior_pct: optBPrior,
        evidence_lr: optBLr,
        regret_weight: regretWeight,
        reversible: optBReversible,
        scenarios: [
          { label: "Upside", prob: optBUpsideProb, payoff: optBUpsidePayoff },
          { label: "Base Case", prob: optBBaseProb, payoff: optBBasePayoff },
          { label: "Downside", prob: optBDownProb, payoff: optBDownPayoff },
        ],
      })
      .then((res) => {
        if (alive) setResultB(res);
      });
    return () => {
      alive = false;
    };
  }, [
    compareEnabled,
    optBPrior,
    optBLr,
    regretWeight,
    optBReversible,
    optBUpsideProb,
    optBUpsidePayoff,
    optBBaseProb,
    optBBasePayoff,
    optBDownProb,
    optBDownPayoff,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !result) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, EV_W, EV_H);

    const barX = 140;
    const barW = EV_W - 180;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Prior Base Rate", 20, 36);
    ctx.fillText("Bayesian Posterior", 20, 70);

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

  const handleSave = async () => {
    if (!onSaveEvModel) return;
    setSaving(true);
    try {
      await onSaveEvModel({
        prior_pct: priorPct,
        evidence_lr: evidenceLr,
        regret_weight: regretWeight,
        reversible,
        scenarios: [
          { label: "Upside", prob: upsideProb, payoff: upsidePayoff },
          { label: "Base Case", prob: baseProb, payoff: basePayoff },
          { label: "Downside", prob: downProb, payoff: downPayoff },
        ],
        compare_enabled: compareEnabled,
        option_a_label: optionALabel,
        option_b_label: optionBLabel,
        option_b: {
          label: optionBLabel,
          prior_pct: optBPrior,
          evidence_lr: optBLr,
          regret_weight: regretWeight,
          reversible: optBReversible,
          scenarios: [
            { label: "Upside", prob: optBUpsideProb, payoff: optBUpsidePayoff },
            { label: "Base Case", prob: optBBaseProb, payoff: optBBasePayoff },
            { label: "Downside", prob: optBDownProb, payoff: optBDownPayoff },
          ],
        },
      });
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const utilDiff =
    result && resultB ? result.regret_adjusted_utility - resultB.regret_adjusted_utility : null;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Scale className="h-4 w-4 text-rose-400" />
            Bayesian Base-Rate &amp; Expected Value Matrix
          </div>
          <p className="text-xs text-slate-400">
            Update outside-view base rates with evidence, compare options side by side, and save directly back to the active case.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCompareEnabled((v) => !v)}
            data-decision-compare-toggle="true"
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              compareEnabled
                ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-200"
                : "border-slate-700 bg-slate-950 text-slate-300 hover:border-cyan-500/40"
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>Compare Option A vs. Option B</span>
          </button>

          <button
            type="button"
            onClick={() => setReversible((r) => !r)}
            data-decision-door-toggle="true"
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              reversible
                ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200"
                : "border-rose-500/45 bg-rose-500/15 text-rose-200"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {reversible ? "Two-Way Door (Reversible)" : "One-Way Door (1.5× Regret)"}
          </button>

          {activeCase && onSaveEvModel && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              data-decision-save-ev-btn="true"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : savedBanner ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{savedBanner ? "Saved to Case" : "Save EV Model to Case"}</span>
            </button>
          )}
        </div>
      </div>

      {compareEnabled && result && resultB && utilDiff !== null && (
        <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-bold text-cyan-200">Head-to-Head Regret-Adjusted Utility Verdict</div>
            <div className="text-slate-300">
              {Math.abs(utilDiff) < 0.5
                ? `${optionALabel} and ${optionBLabel} are roughly tied (${result.regret_adjusted_utility.toFixed(1)} vs ${resultB.regret_adjusted_utility.toFixed(1)}). Check reversibility.`
                : utilDiff > 0
                ? `${optionALabel} leads ${optionBLabel} by +${utilDiff.toFixed(1)} utility points (${result.regret_adjusted_utility.toFixed(1)} vs ${resultB.regret_adjusted_utility.toFixed(1)}).`
                : `${optionBLabel} leads ${optionALabel} by +${Math.abs(utilDiff).toFixed(1)} utility points (${resultB.regret_adjusted_utility.toFixed(1)} vs ${result.regret_adjusted_utility.toFixed(1)}).`}
            </div>
          </div>
          <div className="flex items-center gap-3 font-mono">
            <div className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">Opt A EV</div>
              <div className="font-bold text-white">{result.expected_value.toFixed(1)}</div>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">Opt B EV</div>
              <div className="font-bold text-cyan-300">{resultB.expected_value.toFixed(1)}</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-7">
          {compareEnabled && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="text"
                value={optionALabel}
                onChange={(e) => setOptionALabel(e.target.value)}
                aria-label="Option A label"
                className="min-h-[34px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-semibold text-white"
              />
              <span className="text-slate-500">vs.</span>
              <input
                type="text"
                value={optionBLabel}
                onChange={(e) => setOptionBLabel(e.target.value)}
                aria-label="Option B label"
                className="min-h-[34px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-semibold text-cyan-200"
              />
            </div>
          )}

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
                <strong>{compareEnabled ? `${optionALabel} Stance:` : "Model Stance:"}</strong> {result.stance}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-3 xl:col-span-5">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-2.5 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
              {compareEnabled ? optionALabel : "Bayesian Base Rate & Regret"}
            </div>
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
              {compareEnabled ? `${optionALabel} Scenarios` : "Scenario Weights & Payoffs (auto-normalized)"}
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

          {compareEnabled && (
            <div className="rounded-xl border border-cyan-500/35 bg-slate-950/85 p-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  {optionBLabel} Comparator
                </span>
                <button
                  type="button"
                  onClick={() => setOptBReversible((v) => !v)}
                  className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-300"
                >
                  {optBReversible ? "2-Way Door" : "1-Way Door"}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-[11px] text-slate-400">
                  Prior ({optBPrior}%)
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={optBPrior}
                    onChange={(e) => setOptBPrior(Number(e.target.value))}
                    className="mt-1 w-full accent-cyan-400"
                  />
                </label>
                <label className="block text-[11px] text-slate-400">
                  LR ({optBLr.toFixed(2)}×)
                  <input
                    type="range"
                    min={0.2}
                    max={5}
                    step={0.05}
                    value={optBLr}
                    onChange={(e) => setOptBLr(Number(e.target.value))}
                    className="mt-1 w-full accent-cyan-400"
                  />
                </label>
              </div>
              {[
                { lbl: "Upside", p: optBUpsideProb, setP: setOptBUpsideProb, v: optBUpsidePayoff, setV: setOptBUpsidePayoff },
                { lbl: "Base", p: optBBaseProb, setP: setOptBBaseProb, v: optBBasePayoff, setV: setOptBBasePayoff },
                { lbl: "Downside", p: optBDownProb, setP: setOptBDownProb, v: optBDownPayoff, setV: setOptBDownPayoff },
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
              {resultB && (
                <div className="flex items-center justify-between border-t border-slate-800 pt-2 font-mono text-[11px]">
                  <span className="text-slate-400">Post {resultB.posterior_pct.toFixed(1)}% · EV {resultB.expected_value.toFixed(1)}</span>
                  <span className={resultB.regret_adjusted_utility >= 0 ? "font-bold text-cyan-300" : "font-bold text-rose-300"}>
                    Regret-Adj {resultB.regret_adjusted_utility.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
