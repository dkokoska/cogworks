import { useEffect, useState } from "react";
import { Gauge, Sliders } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { MlBiasVarianceResult, MlThresholdResult } from "../../../core/types";

export function GeneralizationLab({
  bvPreset,
  threshPreset,
}: {
  bvPreset?: { degree: number; reg_lambda: number; noise: number };
  threshPreset?: { threshold: number; prevalence: number; separation: number };
}) {
  const [degree, setDegree] = useState(bvPreset?.degree ?? 3);
  const [regLambda, setRegLambda] = useState(bvPreset?.reg_lambda ?? 0.01);
  const [noise, setNoise] = useState(bvPreset?.noise ?? 0.25);
  const [bvRes, setBvRes] = useState<MlBiasVarianceResult | null>(null);

  const [threshold, setThreshold] = useState(threshPreset?.threshold ?? 0.5);
  const [prevalence, setPrevalence] = useState(threshPreset?.prevalence ?? 0.15);
  const [separation, setSeparation] = useState(threshPreset?.separation ?? 1.6);
  const [thRes, setThRes] = useState<MlThresholdResult | null>(null);

  useEffect(() => {
    if (bvPreset) {
      setDegree(bvPreset.degree);
      setRegLambda(bvPreset.reg_lambda);
      setNoise(bvPreset.noise);
    }
  }, [bvPreset]);

  useEffect(() => {
    if (threshPreset) {
      setThreshold(threshPreset.threshold);
      setPrevalence(threshPreset.prevalence);
      setSeparation(threshPreset.separation);
    }
  }, [threshPreset]);

  useEffect(() => {
    cogworksApi.simulateMlBiasVariance({ degree, reg_lambda: regLambda, noise }).then(setBvRes).catch(() => {});
  }, [degree, regLambda, noise]);

  useEffect(() => {
    cogworksApi.evaluateMlThreshold({ threshold, prevalence, separation }).then(setThRes).catch(() => {});
  }, [threshold, prevalence, separation]);

  const mapX = (x: number) => 20 + ((x + 1) / 2) * 280;
  const mapY = (y: number) => 100 - Math.max(-1.6, Math.min(1.6, y)) * 52;

  const truePts = (bvRes?.true_curve || []).map((p) => `${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`).join(" ");
  const fitPts = (bvRes?.fit_curve || []).map((p) => `${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`).join(" ");

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Bias-Variance Ridge Polynomial Fitter */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
            <Sliders className="h-4 w-4" />
            <span>Bias–Variance &amp; Ridge (L2) Curve Fitter</span>
          </div>
          {bvRes && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                bvRes.regime.includes("Balanced")
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : bvRes.regime.includes("Overfit")
                  ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                  : "bg-amber-500/20 text-amber-300 border-amber-500/40"
              }`}
            >
              {bvRes.regime}
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Degree</span><span className="font-mono text-white">{degree}</span></div>
            <input type="range" min="1" max="12" step="1" value={degree} onChange={(e) => setDegree(Number(e.target.value))} className="w-full accent-purple-500" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Ridge λ</span><span className="font-mono text-cyan-300">{regLambda.toFixed(2)}</span></div>
            <input type="range" min="0" max="4" step="0.05" value={regLambda} onChange={(e) => setRegLambda(Number(e.target.value))} className="w-full accent-cyan-500" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Noise σ</span><span className="font-mono text-amber-300">{noise.toFixed(2)}</span></div>
            <input type="range" min="0" max="0.6" step="0.05" value={noise} onChange={(e) => setNoise(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
        </div>

        <svg viewBox="0 0 320 200" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
          <line x1={20} y1={100} x2={300} y2={100} stroke="#1e293b" />
          {truePts && <polyline fill="none" stroke="#10b981" strokeDasharray="4 4" strokeWidth={1.6} points={truePts} />}
          {fitPts && <polyline fill="none" stroke="#a855f7" strokeWidth={2.4} points={fitPts} />}
          {(bvRes?.train_points || []).map((pt, i) => (
            <circle key={i} cx={mapX(pt.x)} cy={mapY(pt.y)} r={3.2} fill="#38bdf8" />
          ))}
        </svg>

        {bvRes && (
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-slate-950 p-2.5 flex justify-between">
                <span className="text-slate-400">Train MSE</span>
                <span className="font-mono font-bold text-cyan-300">{bvRes.train_mse}</span>
              </div>
              <div className="rounded-xl bg-slate-950 p-2.5 flex justify-between">
                <span className="text-slate-400">Validation MSE</span>
                <span className="font-mono font-bold text-pink-300">{bvRes.val_mse}</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-300">{bvRes.takeaway}</div>
          </div>
        )}
      </div>

      {/* Imbalanced Classification Metrics & Threshold Lab */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <Gauge className="h-4 w-4" />
            <span>Imbalanced Precision–Recall &amp; Threshold Lab</span>
          </div>
          {thRes && (
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
              ROC-AUC {thRes.roc_auc} · PR-AUC {thRes.pr_auc}
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Threshold</span><span className="font-mono text-white">{threshold.toFixed(2)}</span></div>
            <input type="range" min="0.1" max="0.9" step="0.05" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Pos Rate</span><span className="font-mono text-amber-300">{Math.round(prevalence * 100)}%</span></div>
            <input type="range" min="0.02" max="0.5" step="0.02" value={prevalence} onChange={(e) => setPrevalence(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Signal d'</span><span className="font-mono text-cyan-300">{separation.toFixed(1)}</span></div>
            <input type="range" min="0.6" max="3.0" step="0.2" value={separation} onChange={(e) => setSeparation(Number(e.target.value))} className="w-full accent-cyan-500" />
          </label>
        </div>

        {thRes && (
          <>
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-500 uppercase">Precision</div>
                <div className="font-mono font-bold text-emerald-300">{(thRes.precision * 100).toFixed(1)}%</div>
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-500 uppercase">Recall</div>
                <div className="font-mono font-bold text-cyan-300">{(thRes.recall * 100).toFixed(1)}%</div>
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-500 uppercase">F1 Score</div>
                <div className="font-mono font-bold text-purple-300">{thRes.f1.toFixed(3)}</div>
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-500 uppercase">Accuracy</div>
                <div className="font-mono font-bold text-slate-200">{(thRes.accuracy * 100).toFixed(1)}%</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
                <div className="text-slate-400">TP (True Positives)</div>
                <div className="text-lg font-bold text-emerald-300">{thRes.tp}</div>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3">
                <div className="text-slate-400">FP (False Alarms)</div>
                <div className="text-lg font-bold text-rose-300">{thRes.fp}</div>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3">
                <div className="text-slate-400">FN (Missed Pos)</div>
                <div className="text-lg font-bold text-amber-300">{thRes.fn}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">TN (True Negatives)</div>
                <div className="text-lg font-bold text-slate-300">{thRes.tn}</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">{thRes.takeaway}</div>
          </>
        )}
      </div>
    </div>
  );
}
