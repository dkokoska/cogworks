import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Columns2,
  Compass,
  Link2,
  Link2Off,
  Loader2,
  Save,
  Scale,
  ShieldAlert,
  Sparkles,
  Target,
} from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DecisionCase, DecisionEvModel, DecisionEvResult } from "../../../core/types";
import {
  computeEvSensitivity,
  computePosteriorPct,
  computeSyncedScenarioWeights,
  describeLikelihoodRatio,
  describeRegretWeight,
  EV_BET_PRESETS,
  formatEvValue,
} from "../helpers";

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
  const [syncToPosterior, setSyncToPosterior] = useState<boolean>(saved?.sync_to_posterior ?? true);
  const [unitLabel, setUnitLabel] = useState<string>(saved?.unit_label || "pts");

  const [upsideProb, setUpsideProb] = useState<number>(savedScens[0]?.prob ?? 35);
  const [upsidePayoff, setUpsidePayoff] = useState<number>(savedScens[0]?.payoff ?? 80);
  const [baseProb, setBaseProb] = useState<number>(savedScens[1]?.prob ?? 65);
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
  const [optBBaseProb, setOptBBaseProb] = useState<number>(savedBScens[1]?.prob ?? 75);
  const [optBBasePayoff, setOptBBasePayoff] = useState<number>(savedBScens[1]?.payoff ?? 20);
  const [optBDownProb, setOptBDownProb] = useState<number>(savedBScens[2]?.prob ?? 15);
  const [optBDownPayoff, setOptBDownPayoff] = useState<number>(savedBScens[2]?.payoff ?? -15);
  const [resultB, setResultB] = useState<DecisionEvResult | null>(null);

  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  // Hydrate when switching active case
  useEffect(() => {
    const evm = activeCase?.ev_model;
    const scA = evm?.scenarios || [];
    setPriorPct(evm?.prior_pct ?? initialPrior);
    setEvidenceLr(evm?.evidence_lr ?? initialLr);
    setRegretWeight(evm?.regret_weight ?? 0.35);
    setReversible(evm?.reversible ?? true);
    setSyncToPosterior(evm?.sync_to_posterior ?? true);
    setUnitLabel(evm?.unit_label || "pts");
    setUpsideProb(scA[0]?.prob ?? 35);
    setUpsidePayoff(scA[0]?.payoff ?? 80);
    setBaseProb(scA[1]?.prob ?? 65);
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
    setOptBBaseProb(scB[1]?.prob ?? 75);
    setOptBBasePayoff(scB[1]?.payoff ?? 20);
    setOptBDownProb(scB[2]?.prob ?? 15);
    setOptBDownPayoff(scB[2]?.payoff ?? -15);
    setSavedBanner(false);
  }, [activeCase?.id, initialPrior, initialLr]);

  const livePostA = useMemo(() => computePosteriorPct(priorPct, evidenceLr), [priorPct, evidenceLr]);
  const livePostB = useMemo(() => computePosteriorPct(optBPrior, optBLr), [optBPrior, optBLr]);

  const effectiveScenA = useMemo(() => {
    if (syncToPosterior) {
      const w = computeSyncedScenarioWeights(livePostA, upsideProb, baseProb);
      return [
        { label: "Upside", prob: w.upside, payoff: upsidePayoff },
        { label: "Base Case", prob: w.base, payoff: basePayoff },
        { label: "Downside", prob: w.downside, payoff: downPayoff },
      ];
    }
    return [
      { label: "Upside", prob: upsideProb, payoff: upsidePayoff },
      { label: "Base Case", prob: baseProb, payoff: basePayoff },
      { label: "Downside", prob: downProb, payoff: downPayoff },
    ];
  }, [syncToPosterior, livePostA, upsideProb, upsidePayoff, baseProb, basePayoff, downProb, downPayoff]);

  const effectiveScenB = useMemo(() => {
    if (syncToPosterior) {
      const w = computeSyncedScenarioWeights(livePostB, optBUpsideProb, optBBaseProb);
      return [
        { label: "Upside", prob: w.upside, payoff: optBUpsidePayoff },
        { label: "Base Case", prob: w.base, payoff: optBBasePayoff },
        { label: "Downside", prob: w.downside, payoff: optBDownPayoff },
      ];
    }
    return [
      { label: "Upside", prob: optBUpsideProb, payoff: optBUpsidePayoff },
      { label: "Base Case", prob: optBBaseProb, payoff: optBBasePayoff },
      { label: "Downside", prob: optBDownProb, payoff: optBDownPayoff },
    ];
  }, [
    syncToPosterior,
    livePostB,
    optBUpsideProb,
    optBUpsidePayoff,
    optBBaseProb,
    optBBasePayoff,
    optBDownProb,
    optBDownPayoff,
  ]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeDecisionEv({
        prior_pct: priorPct,
        evidence_lr: evidenceLr,
        regret_weight: regretWeight,
        reversible,
        scenarios: effectiveScenA,
      })
      .then((res) => {
        if (alive) setResult(res);
      });
    return () => {
      alive = false;
    };
  }, [priorPct, evidenceLr, regretWeight, reversible, effectiveScenA]);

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
        scenarios: effectiveScenB,
      })
      .then((res) => {
        if (alive) setResultB(res);
      });
    return () => {
      alive = false;
    };
  }, [compareEnabled, optBPrior, optBLr, regretWeight, optBReversible, effectiveScenB]);

  const sensitivityA = useMemo(() => {
    const mixSum = Math.max(0.01, upsideProb + baseProb);
    return computeEvSensitivity({
      posteriorPct: result?.posterior_pct ?? livePostA,
      upsideShare: upsideProb / mixSum,
      upsidePayoff,
      basePayoff,
      downPayoff,
      regretWeight,
      reversible,
    });
  }, [result?.posterior_pct, livePostA, upsideProb, baseProb, upsidePayoff, basePayoff, downPayoff, regretWeight, reversible]);

  const applyPreset = (presetId: string) => {
    const p = EV_BET_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setReversible(p.reversible);
    setUpsideProb(p.upsideProb);
    setUpsidePayoff(p.upsidePayoff);
    setBaseProb(p.baseProb);
    setBasePayoff(p.basePayoff);
    setDownProb(p.downProb);
    setDownPayoff(p.downPayoff);
  };

  const handleSave = async () => {
    if (!onSaveEvModel) return;
    setSaving(true);
    try {
      await onSaveEvModel({
        prior_pct: priorPct,
        evidence_lr: evidenceLr,
        regret_weight: regretWeight,
        reversible,
        sync_to_posterior: syncToPosterior,
        unit_label: unitLabel,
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
  const maxContrib = Math.max(
    10,
    ...(result?.scenarios || []).map((s) => Math.abs(s.contribution))
  );
  const deltaBelief = result ? result.posterior_pct - result.prior_pct : livePostA - priorPct;
  const regretDragCost = result ? Math.max(0, result.expected_value - result.regret_adjusted_utility) : 0;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5 space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Scale className="h-4 w-4 text-rose-400" />
            <span>Bayesian Base-Rate &amp; Expected Value Matrix</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Anchor outside-view base rates, sync payoffs to live Bayesian odds, and see exactly what flips the decision.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSyncToPosterior((v) => !v)}
            data-decision-sync-toggle="true"
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              syncToPosterior
                ? "border-teal-500/50 bg-teal-500/15 text-teal-200"
                : "border-slate-700 bg-slate-950 text-slate-300 hover:border-teal-500/40"
            }`}
            title="Drive Upside/Base vs Downside odds directly from your live Bayesian Posterior"
          >
            {syncToPosterior ? <Link2 className="h-3.5 w-3.5" /> : <Link2Off className="h-3.5 w-3.5" />}
            <span>{syncToPosterior ? "Sync Scenarios to Posterior ✓" : "Manual Scenario Weights"}</span>
          </button>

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
            <span>{reversible ? "Two-Way Door (1× Regret)" : "One-Way Door (1.5× Regret)"}</span>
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

      {/* Reference Class Context Banner + Presets / Unit Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-800/90 bg-slate-950/75 px-3.5 py-2.5 text-xs">
        <div className="flex items-start gap-2 min-w-0 flex-1">
          <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <div className="min-w-0">
            <span className="font-semibold text-cyan-200">Reference Class: </span>
            <span className="text-slate-300">
              {activeCase?.base_rate?.reference_class ||
                "Outside-view historical success rate for comparable choices."}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-semibold text-slate-500 mr-0.5">Presets:</span>
          {EV_BET_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-rose-400/50 hover:text-white"
            >
              {p.label}
            </button>
          ))}
          <select
            aria-label="Payoff Unit"
            value={unitLabel}
            onChange={(e) => setUnitLabel(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-200"
          >
            <option value="pts">Unit: Points</option>
            <option value="$k">Unit: $k</option>
            <option value="hrs">Unit: Hours</option>
          </select>
        </div>
      </div>

      {/* Head-to-Head Compare Banner */}
      {compareEnabled && result && resultB && utilDiff !== null && (
        <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-bold text-cyan-200">Head-to-Head Regret-Adjusted Utility Verdict</div>
            <div className="text-slate-300">
              {Math.abs(utilDiff) < 0.5
                ? `${optionALabel} and ${optionBLabel} are virtually tied (${formatEvValue(
                    result.regret_adjusted_utility,
                    unitLabel
                  )} vs ${formatEvValue(resultB.regret_adjusted_utility, unitLabel)}). Prefer the more reversible door.`
                : utilDiff > 0
                ? `${optionALabel} leads ${optionBLabel} by ${formatEvValue(utilDiff, unitLabel)} (${formatEvValue(
                    result.regret_adjusted_utility,
                    unitLabel
                  )} vs ${formatEvValue(resultB.regret_adjusted_utility, unitLabel)}).`
                : `${optionBLabel} leads ${optionALabel} by ${formatEvValue(Math.abs(utilDiff), unitLabel)} (${formatEvValue(
                    resultB.regret_adjusted_utility,
                    unitLabel
                  )} vs ${formatEvValue(result.regret_adjusted_utility, unitLabel)}).`}
            </div>
          </div>
          <div className="flex items-center gap-3 font-mono">
            <div className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">Opt A Score</div>
              <div className="font-bold text-white">{formatEvValue(result.regret_adjusted_utility, unitLabel)}</div>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">Opt B Score</div>
              <div className="font-bold text-cyan-300">{formatEvValue(resultB.regret_adjusted_utility, unitLabel)}</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* LEFT COLUMN: Crisp SVG/HTML Charts, KPIs, Sensitivity & Transparent Stance */}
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

          {/* Razor-Sharp Belief Shift Card */}
          <div className="rounded-xl border border-slate-800 bg-[#060b16] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-300">
                1. Bayesian Belief Shift
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                  deltaBelief >= 0 ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"
                }`}
              >
                {deltaBelief >= 0 ? "+" : ""}
                {deltaBelief.toFixed(1)} pts shift · {describeLikelihoodRatio(evidenceLr)}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              {/* Prior Row */}
              <div className="grid grid-cols-12 items-center gap-2">
                <span className="col-span-4 sm:col-span-3 font-medium text-slate-400">Prior Base Rate</span>
                <div className="col-span-6 sm:col-span-7 relative h-4 rounded-md bg-slate-900 overflow-hidden">
                  <div
                    className="h-full rounded-md bg-slate-500 transition-all duration-200"
                    style={{ width: `${Math.min(100, Math.max(1, priorPct))}%` }}
                  />
                </div>
                <span className="col-span-2 text-right font-mono font-bold text-slate-200">
                  {priorPct.toFixed(1)}%
                </span>
              </div>

              {/* Posterior Row with Breakeven & Strong Go ticks */}
              <div className="grid grid-cols-12 items-center gap-2">
                <span className="col-span-4 sm:col-span-3 font-medium text-slate-200">Bayesian Posterior</span>
                <div className="col-span-6 sm:col-span-7 relative h-4 rounded-md bg-slate-900">
                  <div
                    className={`h-full rounded-md transition-all duration-200 ${
                      (result?.posterior_pct ?? livePostA) >= 65
                        ? "bg-emerald-500"
                        : (result?.posterior_pct ?? livePostA) >= (sensitivityA.breakevenPct ?? 45)
                        ? "bg-cyan-400"
                        : "bg-amber-500"
                    }`}
                    style={{ width: `${Math.min(100, Math.max(1, result?.posterior_pct ?? livePostA))}%` }}
                  />
                  {sensitivityA.breakevenPct !== null &&
                    sensitivityA.breakevenPct > 0 &&
                    sensitivityA.breakevenPct < 100 && (
                      <div
                        title={`Breakeven p* = ${sensitivityA.breakevenPct}%`}
                        className="absolute -top-1 -bottom-1 w-0.5 bg-amber-300"
                        style={{ left: `${sensitivityA.breakevenPct}%` }}
                      />
                    )}
                  <div
                    title="Strong Go Threshold (65%)"
                    className="absolute top-0 bottom-0 w-px border-r border-dashed border-emerald-300/70"
                    style={{ left: "65%" }}
                  />
                </div>
                <span className="col-span-2 text-right font-mono font-bold text-white">
                  {(result?.posterior_pct ?? livePostA).toFixed(1)}%
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-4 pt-0.5 text-[10px] text-slate-400">
                {sensitivityA.breakevenPct !== null && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-0.5 bg-amber-300" />
                    <span>Breakeven p* ({sensitivityA.breakevenPct.toFixed(1)}%)</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-px border-r border-dashed border-emerald-300/80" />
                  <span>Strong Go (65%)</span>
                </span>
              </div>
            </div>

            {/* Scenario EV Waterfall */}
            <div className="border-t border-slate-800/80 pt-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-slate-300">
                  2. Weighted Scenario Contributions ({syncToPosterior ? "Synced to Posterior" : "Manual Weights"})
                </span>
                <span className="text-[11px] font-mono text-slate-400">prob × payoff</span>
              </div>

              {(result?.scenarios || []).map((sc) => {
                const pctBar = Math.min(100, (Math.abs(sc.contribution) / maxContrib) * 100);
                const isPos = sc.contribution >= 0;
                return (
                  <div key={sc.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <div className="col-span-5 sm:col-span-4 truncate">
                      <span className="font-medium text-slate-200">{sc.label}</span>{" "}
                      <span className="font-mono text-[11px] text-slate-400">
                        ({sc.prob_pct}% × {formatEvValue(sc.payoff, unitLabel)})
                      </span>
                    </div>
                    <div className="col-span-5 sm:col-span-6 grid grid-cols-2 items-center gap-0 h-4 bg-slate-900/80 rounded-md overflow-hidden relative">
                      <div className="flex justify-end pr-px h-full items-center border-r border-slate-600/80">
                        {!isPos && (
                          <div
                            className="h-3 rounded-l bg-rose-500 transition-all duration-200"
                            style={{ width: `${pctBar}%` }}
                          />
                        )}
                      </div>
                      <div className="flex justify-start pl-px h-full items-center">
                        {isPos && (
                          <div
                            className="h-3 rounded-r bg-emerald-500 transition-all duration-200"
                            style={{ width: `${pctBar}%` }}
                          />
                        )}
                      </div>
                    </div>
                    <div
                      className={`col-span-2 text-right font-mono font-bold ${
                        isPos ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {formatEvValue(sc.contribution, unitLabel)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4 Metric Tiles */}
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
                  {formatEvValue(result.expected_value, unitLabel)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Regret-Adj Score</div>
                <div
                  className={`text-base font-bold ${
                    result.regret_adjusted_utility >= 0 ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {formatEvValue(result.regret_adjusted_utility, unitLabel)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Downside Drag</div>
                <div className="text-base font-bold text-amber-300">
                  -{formatEvValue(result.downside_exposure, unitLabel, false)}
                </div>
              </div>
            </div>
          )}

          {/* What Flips This Decision? Sensitivity Panel */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>What Flips This Decision?</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-2.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300 inline-flex items-center gap-1">
                    <Target className="h-3.5 w-3.5 text-amber-300" />
                    Breakeven Odds (p*)
                  </span>
                  <span className="font-mono font-bold text-amber-300">
                    {sensitivityA.breakevenPct !== null ? `${sensitivityA.breakevenPct.toFixed(1)}%` : "N/A"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {sensitivityA.breakevenPct === null
                    ? "Positive payoff scenarios are ≤ 0 — improve upside payoffs first."
                    : sensitivityA.cushionPts !== null && sensitivityA.cushionPts >= 0
                    ? `Your ${(result?.posterior_pct ?? livePostA).toFixed(1)}% Posterior clears breakeven with a +${sensitivityA.cushionPts.toFixed(
                        1
                      )} pt safety cushion.`
                    : `Needs ${Math.abs(sensitivityA.cushionPts || 0).toFixed(
                        1
                      )} more pts of success odds to break even after regret.`}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-2.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300">Evidence Needed</span>
                  <span className="font-mono font-bold text-cyan-300">
                    {sensitivityA.lrToStrongGo && sensitivityA.lrToStrongGo > 1
                      ? `${sensitivityA.lrToStrongGo.toFixed(2)}× LR`
                      : "Target Met ✓"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {sensitivityA.lrToBreakeven && sensitivityA.lrToBreakeven > 1
                    ? `Find ${sensitivityA.lrToBreakeven.toFixed(2)}× signal to break even, or ${
                        sensitivityA.lrToStrongGo?.toFixed(2) || "—"
                      }× (pilot / reference check) for Strong Go (65%).`
                    : sensitivityA.lrToStrongGo && sensitivityA.lrToStrongGo > 1
                    ? `Positive EV now — a ${sensitivityA.lrToStrongGo.toFixed(
                        2
                      )}× stronger proof pushes Posterior to 65% Strong Go.`
                    : "Posterior already meets the 65% Strong Go threshold."}
                </p>
              </div>
            </div>
          </div>

          {/* Transparent Stance Pill */}
          {result && (
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/25 px-3.5 py-2.5 text-xs text-indigo-100 space-y-0.5">
              <div className="flex items-center gap-2 font-semibold">
                <ArrowRight className="h-4 w-4 shrink-0 text-indigo-300" />
                <span>
                  {compareEnabled ? `${optionALabel} Stance:` : "Model Stance:"} {result.stance}
                </span>
              </div>
              <div className="pl-6 text-[11px] font-mono text-indigo-200/80">
                EV {formatEvValue(result.expected_value, unitLabel)} − Regret Drag{" "}
                {formatEvValue(regretDragCost, unitLabel, false)} ({regretWeight.toFixed(2)} ×{" "}
                {reversible ? "1×" : "1.5×"} door) = {formatEvValue(result.regret_adjusted_utility, unitLabel)} ·
                Posterior {result.posterior_pct.toFixed(1)}% vs 65% Strong Go
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Controls */}
        <div className="space-y-3 xl:col-span-5">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 space-y-3 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
              {compareEnabled ? optionALabel : "Bayesian Base Rate & Regret"}
            </div>
            <label className="block">
              <div className="mb-1 flex justify-between gap-2">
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
              <div className="mb-1 flex justify-between gap-2">
                <span className="font-semibold text-slate-200">Evidence Strength (LR)</span>
                <span className="font-mono text-emerald-300">
                  {evidenceLr.toFixed(2)}× · <span className="font-sans text-slate-400">{describeLikelihoodRatio(evidenceLr)}</span>
                </span>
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
              <div className="mb-1 flex justify-between gap-2">
                <span className="font-semibold text-slate-200">Regret Aversion</span>
                <span className="font-mono text-rose-300">
                  {regretWeight.toFixed(2)} · <span className="font-sans text-slate-400">{describeRegretWeight(regretWeight)}</span>
                </span>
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

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {compareEnabled ? `${optionALabel} Scenarios` : "Scenario Mix & Payoffs"}
              </span>
              <span className="text-[10px] text-teal-300 font-medium">
                {syncToPosterior ? "Success = Posterior% · Downside = 100−Post%" : "Manual weights"}
              </span>
            </div>

            {[
              {
                lbl: "Upside",
                p: upsideProb,
                setP: setUpsideProb,
                v: upsidePayoff,
                setV: setUpsidePayoff,
                effectivePct: effectiveScenA[0]?.prob,
                locked: false,
              },
              {
                lbl: "Base",
                p: baseProb,
                setP: setBaseProb,
                v: basePayoff,
                setV: setBasePayoff,
                effectivePct: effectiveScenA[1]?.prob,
                locked: false,
              },
              {
                lbl: "Downside",
                p: downProb,
                setP: setDownProb,
                v: downPayoff,
                setV: setDownPayoff,
                effectivePct: effectiveScenA[2]?.prob,
                locked: syncToPosterior,
              },
            ].map((row) => (
              <div key={row.lbl} className="grid grid-cols-12 items-center gap-2">
                <div className="col-span-4">
                  <div className="font-semibold text-slate-200">{row.lbl}</div>
                  {syncToPosterior && row.effectivePct !== undefined && (
                    <div className="text-[10px] font-mono text-cyan-300">Live: {row.effectivePct.toFixed(1)}%</div>
                  )}
                </div>
                <label className="col-span-4 flex items-center gap-1 text-[11px] text-slate-400">
                  {syncToPosterior ? "Mix:" : "W:"}
                  <input
                    type="number"
                    disabled={row.locked}
                    value={row.locked ? Math.round(row.effectivePct || 0) : row.p}
                    onChange={(e) => row.setP(Number(e.target.value))}
                    className="w-14 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-white disabled:opacity-50"
                  />
                </label>
                <label className="col-span-4 flex items-center gap-1 text-[11px] text-slate-400">
                  Pay:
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
            <div className="rounded-xl border border-cyan-500/35 bg-slate-950/85 p-3.5 space-y-2.5 text-xs">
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
                { lbl: "Upside", p: optBUpsideProb, setP: setOptBUpsideProb, v: optBUpsidePayoff, setV: setOptBUpsidePayoff, eff: effectiveScenB[0]?.prob, locked: false },
                { lbl: "Base", p: optBBaseProb, setP: setOptBBaseProb, v: optBBasePayoff, setV: setOptBBasePayoff, eff: effectiveScenB[1]?.prob, locked: false },
                { lbl: "Downside", p: optBDownProb, setP: setOptBDownProb, v: optBDownPayoff, setV: setOptBDownPayoff, eff: effectiveScenB[2]?.prob, locked: syncToPosterior },
              ].map((row) => (
                <div key={row.lbl} className="grid grid-cols-12 items-center gap-2">
                  <span className="col-span-4 font-semibold text-slate-300">
                    {row.lbl} {syncToPosterior && row.eff !== undefined ? `(${row.eff.toFixed(0)}%)` : ""}
                  </span>
                  <label className="col-span-4 flex items-center gap-1 text-[11px] text-slate-400">
                    {syncToPosterior ? "Mix:" : "W:"}
                    <input
                      type="number"
                      disabled={row.locked}
                      value={row.locked ? Math.round(row.eff || 0) : row.p}
                      onChange={(e) => row.setP(Number(e.target.value))}
                      className="w-14 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-white disabled:opacity-50"
                    />
                  </label>
                  <label className="col-span-4 flex items-center gap-1 text-[11px] text-slate-400">
                    Pay:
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
                  <span className="text-slate-400">
                    Post {resultB.posterior_pct.toFixed(1)}% · EV {formatEvValue(resultB.expected_value, unitLabel)}
                  </span>
                  <span className={resultB.regret_adjusted_utility >= 0 ? "font-bold text-cyan-300" : "font-bold text-rose-300"}>
                    Score {formatEvValue(resultB.regret_adjusted_utility, unitLabel)}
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
