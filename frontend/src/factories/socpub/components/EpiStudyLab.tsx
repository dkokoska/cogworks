import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { SocpubCurriculum, SocpubEpiResult } from "../../../core/types";

interface EpiStudyLabProps {
  presets: SocpubCurriculum["epi_presets"];
  initialPreset?: string;
}

const STUDY_OPTIONS: { id: "rct" | "cohort" | "case_control" | "cross_sectional"; label: string }[] = [
  { id: "rct", label: "Randomized Trial (RCT)" },
  { id: "cohort", label: "Prospective Cohort" },
  { id: "case_control", label: "Case-Control" },
  { id: "cross_sectional", label: "Cross-Sectional" },
];

export function EpiStudyLab({ presets, initialPreset }: EpiStudyLabProps) {
  const startMeta = useMemo(
    () => presets.find((p) => p.id === initialPreset) || presets[0],
    [presets, initialPreset]
  );

  const [presetId, setPresetId] = useState(startMeta?.id || "statin_rct");
  const [studyType, setStudyType] = useState<"rct" | "cohort" | "case_control" | "cross_sectional">(
    startMeta?.study_type || "rct"
  );
  const [trueHr, setTrueHr] = useState(startMeta?.true_hr ?? 0.68);
  const [injectConfounder, setInjectConfounder] = useState(startMeta?.inject_confounder ?? false);
  const [injectRecallBias, setInjectRecallBias] = useState(startMeta?.inject_recall_bias ?? false);
  const [injectLeadTime, setInjectLeadTime] = useState(startMeta?.inject_lead_time ?? false);
  const [attritionPct, setAttritionPct] = useState(startMeta?.attrition_pct ?? 6);
  const [result, setResult] = useState<SocpubEpiResult | null>(null);

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      if (!p) return;
      setPresetId(p.id);
      setStudyType(p.study_type);
      setTrueHr(p.true_hr);
      setInjectConfounder(p.inject_confounder);
      setInjectRecallBias(p.inject_recall_bias);
      setInjectLeadTime(p.inject_lead_time);
      setAttritionPct(p.attrition_pct);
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
      .evaluateSocpubEpi({
        preset: presetId,
        study_type: studyType,
        inject_confounder: injectConfounder,
        inject_recall_bias: injectRecallBias,
        inject_lead_time: injectLeadTime,
        attrition_pct: attritionPct,
        true_hr: trueHr,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [presetId, studyType, injectConfounder, injectRecallBias, injectLeadTime, attritionPct, trueHr]);

  const activeMeta = presets.find((p) => p.id === presetId) || presets[0];

  const kmSvg = useMemo(() => {
    const series = result?.kaplan_meier || [];
    if (!series.length) return { txPath: "", ctrlPath: "" };
    const padL = 36;
    const padT = 14;
    const plotW = 420;
    const plotH = 148;
    const toX = (m: number) => padL + (m / 60) * plotW;
    const toY = (pct: number) => padT + (1 - pct / 100) * plotH;

    // Build step-function SVG paths for authentic Kaplan-Meier look
    const buildStep = (getVal: (pt: { treatment_pct: number; control_pct: number }) => number) => {
      let d = "";
      series.forEach((pt, i) => {
        const x = toX(pt.month);
        const y = toY(getVal(pt));
        if (i === 0) {
          d += `M${x.toFixed(1)},${y.toFixed(1)}`;
        } else {
          const prevY = toY(getVal(series[i - 1]));
          d += ` L${x.toFixed(1)},${prevY.toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`;
        }
      });
      return d;
    };

    return {
      txPath: buildStep((pt) => pt.treatment_pct),
      ctrlPath: buildStep((pt) => pt.control_pct),
    };
  }, [result]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Epidemiology, Study Design &amp; Kaplan-Meier Survival Lab
            </div>
            <h2 className="text-base font-bold text-white">Compare Designs &amp; Inject Confounding or Lead-Time Bias</h2>
          </div>
          {result && (
            <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
              {result.valid_measure}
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
                  ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-100"
                  : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {activeMeta?.summary && (
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-100">
            {activeMeta.summary}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Controls */}
        <div className="min-w-0 space-y-4 lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Study Architecture</div>
            <div className="grid grid-cols-2 gap-2">
              {STUDY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStudyType(opt.id)}
                  className={`min-h-[36px] rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                    studyType === opt.id
                      ? "border-emerald-400 bg-emerald-500/20 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Bias &amp; Confounder Stress-Tests</div>
            <label className="flex min-h-[36px] cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5">
              <span className="text-slate-200">Unmeasured Confounder (e.g., Smoking)</span>
              <input
                type="checkbox"
                checked={injectConfounder}
                onChange={(e) => setInjectConfounder(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
            </label>
            <label className="flex min-h-[36px] cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5">
              <span className="text-slate-200">Differential Recall Bias</span>
              <input
                type="checkbox"
                checked={injectRecallBias}
                onChange={(e) => setInjectRecallBias(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
            </label>
            <label className="flex min-h-[36px] cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5">
              <span className="text-slate-200">Lead-Time Bias (+14 mo early dx)</span>
              <input
                type="checkbox"
                checked={injectLeadTime}
                onChange={(e) => setInjectLeadTime(e.target.checked)}
                className="h-4 w-4 accent-rose-400"
              />
            </label>
            <label className="block space-y-1 pt-1">
              <div className="flex justify-between text-slate-300">
                <span>Follow-Up Attrition Rate</span>
                <span className="font-mono text-amber-300">{attritionPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={2}
                value={attritionPct}
                onChange={(e) => setAttritionPct(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>True Causal Hazard Ratio (HR)</span>
                <span className="font-mono text-emerald-300">{trueHr.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.45}
                max={2.4}
                step={0.05}
                value={trueHr}
                onChange={(e) => setTrueHr(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
          </div>
        </div>

        {/* Kaplan-Meier Curve & Bias Readout */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {result && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Crude Estimate</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-amber-300">{result.crude_effect}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Adjusted Causal</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-emerald-300">{result.adjusted_effect}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Internal Validity</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-cyan-300">{result.internal_validity_score}/100</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Median Gain</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-violet-300">
                  {result.apparent_survival_gain_mo > 0 ? `+${result.apparent_survival_gain_mo}` : result.apparent_survival_gain_mo} mo
                  {injectLeadTime && <span className="block text-[10px] text-rose-300">(True: {result.true_survival_gain_mo} mo)</span>}
                </div>
              </div>
            </div>
          )}

          {/* SVG Kaplan-Meier Plot */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-emerald-400" />
                Kaplan-Meier Survival Curve S(t) · 0 to 60 Months
              </span>
              {result && (
                <span className="text-[11px] text-slate-400">
                  Ctrl Median: {result.median_control_mo}m | Exposed/Tx Median: {result.median_treatment_apparent_mo}m
                </span>
              )}
            </div>
            <svg viewBox="0 0 475 182" className="w-full overflow-visible">
              <line x1="36" y1="14" x2="36" y2="162" stroke="#334155" strokeWidth="1" />
              <line x1="36" y1="162" x2="456" y2="162" stroke="#334155" strokeWidth="1" />
              <line x1="36" y1="88" x2="456" y2="88" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
              <text x="6" y="18" fill="#94a3b8" fontSize="9">100%</text>
              <text x="10" y="91" fill="#94a3b8" fontSize="9">50%</text>
              <text x="14" y="164" fill="#94a3b8" fontSize="9">0%</text>
              {[0, 12, 24, 36, 48, 60].map((m) => (
                <text key={m} x={36 + (m / 60) * 420 - 6} y="176" fill="#94a3b8" fontSize="9">
                  {m}m
                </text>
              ))}
              {kmSvg.ctrlPath && <path d={kmSvg.ctrlPath} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />}
              {kmSvg.txPath && <path d={kmSvg.txPath} fill="none" stroke="#10b981" strokeWidth="2.6" />}
            </svg>
            <div className="flex flex-wrap gap-4 text-[11px] text-slate-400">
              <span className="text-emerald-300">━━ Treatment / Screened Arm</span>
              <span className="text-slate-300">- - Control Arm</span>
            </div>
          </div>

          {/* Active Bias Diagnostics */}
          {result && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <ShieldAlert className="h-4 w-4 text-amber-400" />
                <span>Bias &amp; Confounding Audit</span>
              </div>
              {result.active_biases.length === 0 ? (
                <div className="flex items-center gap-2 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{result.clinical_takeaway}</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {result.active_biases.map((b) => (
                    <div key={b.name} className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs space-y-0.5">
                      <div className="font-bold text-amber-200 flex items-center gap-1.5">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {b.name}
                      </div>
                      <div className="text-slate-200">{b.direction}</div>
                      <div className="text-emerald-300">Fix: {b.fix}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
