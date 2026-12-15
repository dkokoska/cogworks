import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, Calculator, FlaskConical, TrendingUp } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { SocpubBiostatsResult, SocpubCurriculum } from "../../../core/types";

interface BiostatsLabProps {
  presets: SocpubCurriculum["biostats_presets"];
  initialPreset?: string;
}

export function BiostatsLab({ presets, initialPreset }: BiostatsLabProps) {
  const startMeta = useMemo(
    () => presets.find((p) => p.id === initialPreset) || presets[0],
    [presets, initialPreset]
  );

  const [presetId, setPresetId] = useState(startMeta?.id || "hiv_elisa");
  const [sensitivityPct, setSensitivityPct] = useState(startMeta?.sensitivity_pct ?? 99);
  const [specificityPct, setSpecificityPct] = useState(startMeta?.specificity_pct ?? 98);
  const [prevalencePct, setPrevalencePct] = useState(startMeta?.prevalence_pct ?? 0.5);
  const [populationSize, setPopulationSize] = useState(startMeta?.population_size ?? 10000);
  const [expDis, setExpDis] = useState(startMeta?.exposed_disease ?? 18);
  const [expHlth, setExpHlth] = useState(startMeta?.exposed_healthy ?? 182);
  const [unexpDis, setUnexpDis] = useState(startMeta?.unexposed_disease ?? 3);
  const [unexpHlth, setUnexpHlth] = useState(startMeta?.unexposed_healthy ?? 197);
  const [result, setResult] = useState<SocpubBiostatsResult | null>(null);

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      if (!p) return;
      setPresetId(p.id);
      setSensitivityPct(p.sensitivity_pct);
      setSpecificityPct(p.specificity_pct);
      setPrevalencePct(p.prevalence_pct);
      setPopulationSize(p.population_size);
      setExpDis(p.exposed_disease);
      setExpHlth(p.exposed_healthy);
      setUnexpDis(p.unexposed_disease);
      setUnexpHlth(p.unexposed_healthy);
    },
    [presets]
  );

  useEffect(() => {
    if (initialPreset && presets.some((p) => p.id === initialPreset)) {
      applyPreset(initialPreset);
    }
  }, [initialPreset, presets, applyPreset]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateSocpubBiostats({
        preset: presetId,
        sensitivity_pct: sensitivityPct,
        specificity_pct: specificityPct,
        prevalence_pct: prevalencePct,
        population_size: populationSize,
        exposed_disease: expDis,
        exposed_healthy: expHlth,
        unexposed_disease: unexpDis,
        unexposed_healthy: unexpHlth,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [presetId, sensitivityPct, specificityPct, prevalencePct, populationSize, expDis, expHlth, unexpDis, unexpHlth]);

  const activeMeta = presets.find((p) => p.id === presetId) || presets[0];

  // Build SVG coordinates for PPV-vs-Prevalence curve
  const ppvSvg = useMemo(() => {
    const curve = result?.ppv_curve || [];
    if (!curve.length) return { ppvPath: "", npvPath: "", curX: 20, curY: 120 };
    const W = 380;
    const H = 148;
    const padL = 34;
    const padR = 14;
    const padT = 12;
    const padB = 24;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const toX = (pv: number) => padL + (Math.min(50, Math.max(0, pv)) / 50) * plotW;
    const toY = (pct: number) => padT + (1 - Math.min(100, Math.max(0, pct)) / 100) * plotH;
    const ppvPath = curve.map((pt, i) => `${i === 0 ? "M" : "L"}${toX(pt.prevalence_pct).toFixed(1)},${toY(pt.ppv_pct).toFixed(1)}`).join(" ");
    const npvPath = curve.map((pt, i) => `${i === 0 ? "M" : "L"}${toX(pt.prevalence_pct).toFixed(1)},${toY(pt.npv_pct).toFixed(1)}`).join(" ");
    return {
      ppvPath,
      npvPath,
      curX: toX(prevalencePct),
      curY: toY(result?.ppv_pct ?? 50),
    };
  }, [result, prevalencePct]);

  // Build SVG coordinates for ROC Curve
  const rocSvg = useMemo(() => {
    const pts = result?.roc_points || [];
    if (!pts.length) return { path: "", opX: 25, opY: 20 };
    const padL = 34;
    const padT = 12;
    const size = 124;
    const toX = (fpr: number) => padL + fpr * size;
    const toY = (tpr: number) => padT + (1 - tpr) * size;
    const path = pts.map((pt, i) => `${i === 0 ? "M" : "L"}${toX(pt.fpr).toFixed(1)},${toY(pt.tpr).toFixed(1)}`).join(" ");
    return {
      path,
      opX: toX(Math.max(0, Math.min(1, 1 - specificityPct / 100))),
      opY: toY(Math.max(0, Math.min(1, sensitivityPct / 100))),
    };
  }, [result, sensitivityPct, specificityPct]);

  return (
    <div className="space-y-4">
      {/* Preset Strip */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
              Diagnostic Bayes &amp; Clinical Biostats Lab
            </div>
            <h2 className="text-base font-bold text-white">Prevalence Paradox (PPV/NPV), ROC &amp; OR/RR/NNT</h2>
          </div>
          {result && (
            <span
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                result.ppv_pct < 35
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                  : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
              }`}
            >
              PPV {result.ppv_pct}% · LR+ {result.lr_pos}×
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                presetId === p.id
                  ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-100"
                  : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {activeMeta?.note && (
          <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100">
            {activeMeta.note}
          </div>
        )}
      </div>

      {/* Main 2-column Diagnostic Workbench */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Controls & Contingency Table */}
        <div className="min-w-0 space-y-4 lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <FlaskConical className="h-4 w-4 text-cyan-400" />
            <span>Intrinsic Cutoff &amp; Pre-Test Prevalence</span>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-medium text-slate-300">
                <span>Sensitivity (SnOUT)</span>
                <span className="font-mono text-cyan-300">{sensitivityPct.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={99.9}
                step={0.5}
                value={sensitivityPct}
                onChange={(e) => setSensitivityPct(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-medium text-slate-300">
                <span>Specificity (SpPIN)</span>
                <span className="font-mono text-emerald-300">{specificityPct.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={99.9}
                step={0.5}
                value={specificityPct}
                onChange={(e) => setSpecificityPct(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-medium text-slate-300">
                <span>Disease Prevalence (Pre-Test Prob.)</span>
                <span className="font-mono text-amber-300">{prevalencePct.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={50}
                step={0.2}
                value={prevalencePct}
                onChange={(e) => setPrevalencePct(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-medium text-slate-300">
                <span>Screened Population N</span>
                <span className="font-mono text-slate-200">{populationSize.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={500}
                max={50000}
                step={500}
                value={populationSize}
                onChange={(e) => setPopulationSize(Number(e.target.value))}
                className="w-full accent-indigo-400"
              />
            </label>
          </div>

          {/* 2x2 Contingency Matrix */}
          {result && (
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                2×2 Diagnostic Contingency Counts
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-center text-xs">
                  <thead>
                    <tr className="text-[11px] text-slate-400">
                      <th className="p-1.5 text-left">Test \ Truth</th>
                      <th className="p-1.5 text-rose-300">Disease (+)</th>
                      <th className="p-1.5 text-emerald-300">Healthy (−)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-800 bg-slate-950/60 p-2 text-left font-semibold text-slate-200">Test (+)</td>
                      <td className="border border-slate-800 bg-emerald-500/10 p-2 font-mono font-bold text-emerald-200">TP: {result.tp.toLocaleString()}</td>
                      <td className="border border-slate-800 bg-amber-500/15 p-2 font-mono font-bold text-amber-200">FP: {result.fp.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-800 bg-slate-950/60 p-2 text-left font-semibold text-slate-200">Test (−)</td>
                      <td className="border border-slate-800 bg-rose-500/15 p-2 font-mono font-bold text-rose-200">FN: {result.fn.toLocaleString()}</td>
                      <td className="border border-slate-800 bg-slate-950/60 p-2 font-mono font-bold text-slate-200">TN: {result.tn.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Charts & KPI Strip */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {result && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">PPV</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-cyan-300">{result.ppv_pct}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">NPV</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-emerald-300">{result.npv_pct}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">LR+ / LR−</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-amber-300">
                  {result.lr_pos}× / {result.lr_neg}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">ROC AUC</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-violet-300">{result.auc}</div>
              </div>
            </div>
          )}

          {/* Dual SVG Charts: PPV vs Prevalence + ROC Curve */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-cyan-400" />
                  PPV &amp; NPV vs. Prevalence
                </span>
                <span className="text-[10px] text-slate-400">0% → 50%</span>
              </div>
              <svg viewBox="0 0 380 155" className="w-full overflow-visible">
                <line x1="34" y1="12" x2="34" y2="124" stroke="#334155" strokeWidth="1" />
                <line x1="34" y1="124" x2="366" y2="124" stroke="#334155" strokeWidth="1" />
                <text x="10" y="18" fill="#94a3b8" fontSize="9">100%</text>
                <text x="14" y="70" fill="#94a3b8" fontSize="9">50%</text>
                <text x="18" y="126" fill="#94a3b8" fontSize="9">0%</text>
                <text x="34" y="140" fill="#94a3b8" fontSize="9">0%</text>
                <text x="190" y="140" fill="#94a3b8" fontSize="9">25%</text>
                <text x="346" y="140" fill="#94a3b8" fontSize="9">50%</text>
                {ppvSvg.npvPath && <path d={ppvSvg.npvPath} fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="4 3" />}
                {ppvSvg.ppvPath && <path d={ppvSvg.ppvPath} fill="none" stroke="#22d3ee" strokeWidth="2.5" />}
                <circle cx={ppvSvg.curX} cy={ppvSvg.curY} r="5" fill="#fbbf24" stroke="#090d16" strokeWidth="1.5" />
              </svg>
              <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
                <span className="text-cyan-300">━━ PPV</span>
                <span className="text-emerald-300">- - NPV</span>
                <span className="text-amber-300">● Current ({prevalencePct}%)</span>
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-violet-400" />
                  ROC Curve (TPR vs FPR)
                </span>
                <span className="text-[10px] font-mono text-violet-300">AUC ≈ {result?.auc ?? "0.98"}</span>
              </div>
              <svg viewBox="0 0 190 155" className="mx-auto block h-[145px] w-[190px]">
                <line x1="34" y1="12" x2="34" y2="136" stroke="#334155" strokeWidth="1" />
                <line x1="34" y1="136" x2="158" y2="136" stroke="#334155" strokeWidth="1" />
                <line x1="34" y1="136" x2="158" y2="12" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
                {rocSvg.path && <path d={rocSvg.path} fill="none" stroke="#a78bfa" strokeWidth="2.4" />}
                <circle cx={rocSvg.opX} cy={rocSvg.opY} r="4.5" fill="#22d3ee" stroke="#090d16" strokeWidth="1.5" />
                <text x="66" y="150" fill="#94a3b8" fontSize="9">False Pos Rate (1−Spec)</text>
                <text x="6" y="18" fill="#94a3b8" fontSize="9">1.0</text>
              </svg>
              <div className="text-center text-[11px] text-slate-400">
                Top-left corner = ideal Sensitivity &amp; Specificity separation
              </div>
            </div>
          </div>

          {result && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{result.clinical_takeaway}</span>
            </div>
          )}
        </div>
      </div>

      {/* Exposure / RCT Treatment 2x2 Calculator */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Calculator className="h-4 w-4" />
            <span>Cohort / RCT vs. Case-Control 2×2 Metrics (RR, OR, ARR &amp; NNT)</span>
          </div>
          {result && (
            <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300">
              {result.exposure_table.rare_disease_approx_ok
                ? "Risk < 10% -> Rare-Disease Approx Holds (OR ≈ RR)"
                : "Common Outcome (>=10%) -> OR exaggerates RR!"}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 grid grid-cols-2 gap-2.5 lg:col-span-5 text-xs">
            <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 space-y-1">
              <span className="text-[11px] text-slate-400">Exposed / Tx + Outcome (a)</span>
              <input
                type="number"
                min={1}
                value={expDis}
                onChange={(e) => setExpDis(Math.max(1, Number(e.target.value) || 1))}
                className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 font-mono text-white"
              />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 space-y-1">
              <span className="text-[11px] text-slate-400">Exposed / Tx − Healthy (b)</span>
              <input
                type="number"
                min={1}
                value={expHlth}
                onChange={(e) => setExpHlth(Math.max(1, Number(e.target.value) || 1))}
                className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 font-mono text-white"
              />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 space-y-1">
              <span className="text-[11px] text-slate-400">Control + Outcome (c)</span>
              <input
                type="number"
                min={1}
                value={unexpDis}
                onChange={(e) => setUnexpDis(Math.max(1, Number(e.target.value) || 1))}
                className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 font-mono text-white"
              />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 space-y-1">
              <span className="text-[11px] text-slate-400">Control − Healthy (d)</span>
              <input
                type="number"
                min={1}
                value={unexpHlth}
                onChange={(e) => setUnexpHlth(Math.max(1, Number(e.target.value) || 1))}
                className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 font-mono text-white"
              />
            </label>
          </div>

          {result && (
            <div className="min-w-0 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-7">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Relative Risk (RR)</div>
                <div className="mt-1 font-mono text-lg font-bold text-cyan-300">{result.exposure_table.relative_risk}</div>
                <div className="text-[10px] text-slate-400">
                  {result.exposure_table.risk_exposed_pct}% vs {result.exposure_table.risk_unexposed_pct}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Odds Ratio (ad/bc)</div>
                <div className="mt-1 font-mono text-lg font-bold text-violet-300">{result.exposure_table.odds_ratio}</div>
                <div className="text-[10px] text-slate-400">Case-Control metric</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Abs Diff (ARR/ARI)</div>
                <div className="mt-1 font-mono text-lg font-bold text-emerald-300">{result.exposure_table.arr_pct}%</div>
                <div className="text-[10px] text-slate-400">
                  {result.exposure_table.is_protective ? "Risk reduction" : "Excess harm"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">{result.exposure_table.nnt_label} (1/ARR)</div>
                <div className="mt-1 font-mono text-lg font-bold text-amber-300">{result.exposure_table.nnt}</div>
                <div className="text-[10px] text-slate-400">Patients per 1 event</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
