import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { AnalytElectroCalibResult } from "../../../core/types";

export function ElectroCalibLab({
  initialMode = "cv",
  initialN = 1,
  initialScanRate = 100,
  initialK0 = 0.05,
  initialInjectOutlier = false,
}: {
  initialMode?: "cv" | "calib";
  initialN?: number;
  initialScanRate?: number;
  initialK0?: number;
  initialInjectOutlier?: boolean;
}) {
  const [mode, setMode] = useState<"cv" | "calib">(initialMode);
  const [nElectrons, setNElectrons] = useState(initialN);
  const [scanRate, setScanRate] = useState(initialScanRate);
  const [k0, setK0] = useState(initialK0);
  const [concMm, setConcMm] = useState(2.0);
  const [noiseSd, setNoiseSd] = useState(0.12);
  const [injectOutlier, setInjectOutlier] = useState(initialInjectOutlier);
  const [data, setData] = useState<AnalytElectroCalibResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  useEffect(() => {
    setNElectrons(initialN);
  }, [initialN]);
  useEffect(() => {
    setScanRate(initialScanRate);
  }, [initialScanRate]);
  useEffect(() => {
    setK0(initialK0);
  }, [initialK0]);
  useEffect(() => {
    setInjectOutlier(initialInjectOutlier);
  }, [initialInjectOutlier]);

  useEffect(() => {
    let active = true;
    cogworksApi
      .analyzeAnalytElectrochem({
        mode,
        n_electrons: nElectrons,
        scan_rate_mv_s: scanRate,
        k0_cm_s: k0,
        conc_mm: concMm,
        noise_sd: noiseSd,
        inject_outlier: injectOutlier,
      })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mode, nElectrons, scanRate, k0, concMm, noiseSd, injectOutlier]);

  const cv = data?.cv;
  const cal = data?.calibration;

  const cvPts = cv?.cv_points || [];
  const iMax = Math.max(15, ...cvPts.map((p) => Math.abs(p.i_ua)));
  const toCvX = (eMv: number) => 40 + ((eMv + 100) / 700) * 285;
  const toCvY = (iUa: number) => 95 - (iUa / iMax) * 72;
  const cvPath = cvPts.map((p, idx) => `${idx === 0 ? "M" : "L"}${toCvX(p.e_mv).toFixed(1)},${toCvY(p.i_ua).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-3">
        <button
          type="button"
          onClick={() => setMode("cv")}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            mode === "cv"
              ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-200"
              : "border border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
          }`}
        >
          Cyclic Voltammetry Duck Curve (59/n mV &amp; Randles-Sevcik)
        </button>
        <button
          type="button"
          onClick={() => setMode("calib")}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            mode === "calib"
              ? "border border-pink-500/40 bg-pink-500/20 text-pink-200"
              : "border border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
          }`}
        >
          OLS Calibration LOD / LOQ &amp; Grubbs Outlier Test
        </button>
      </div>

      {mode === "cv" && cv && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-4">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">Potentiostat Parameters</div>
            <div className="flex gap-1.5">
              {[1, 2, 3].map((nVal) => (
                <button
                  key={nVal}
                  type="button"
                  onClick={() => setNElectrons(nVal)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
                    nElectrons === nVal
                      ? "bg-emerald-500 text-slate-950"
                      : "border border-slate-700 bg-slate-950 text-slate-300"
                  }`}
                >
                  n = {nVal}e⁻
                </button>
              ))}
            </div>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Scan Rate nu (mV/s)</span>
                <span className="font-mono font-bold text-white">{scanRate} mV/s</span>
              </div>
              <input
                type="range"
                min={20}
                max={500}
                step={10}
                value={scanRate}
                onChange={(e) => setScanRate(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Rate Constant k0 (cm/s)</span>
                <span className="font-mono font-bold text-cyan-300">{k0.toFixed(4)}</span>
              </div>
              <input
                type="range"
                min={0.0005}
                max={0.1}
                step={0.0005}
                value={k0}
                onChange={(e) => setK0(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Analyte Concentration (mM)</span>
                <span className="font-mono font-bold text-amber-300">{concMm.toFixed(1)} mM</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={5.0}
                step={0.5}
                value={concMm}
                onChange={(e) => setConcMm(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-8">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Delta Ep (Observed)</div>
                <div className="text-base font-bold text-emerald-300">{cv.delta_ep_mv} mV</div>
                <div className="text-[11px] text-slate-400">Nernst: {cv.delta_ep_nernst_mv} mV</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Peak Current ip</div>
                <div className="text-base font-bold text-cyan-300">{cv.ip_ua.toFixed(1)} uA</div>
                <div className="text-[11px] text-slate-400">Scales n^(3/2) sqrt(nu)</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Nicholson psi</div>
                <div className="text-base font-bold text-purple-300">{cv.psi}</div>
                <div className="text-[11px] text-slate-400">E_pa={cv.e_pa_mv} / E_pc={cv.e_pc_mv}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Regime</div>
                <div className="text-xs font-bold text-white">{cv.regime}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
                <div className="text-xs font-bold text-emerald-300">CV Voltammogram (i_uA vs E_mV)</div>
                <svg viewBox="0 0 345 190" className="w-full rounded-xl bg-slate-950">
                  <line x1="40" y1="95" x2="325" y2="95" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="40" y1="15" x2="40" y2="175" stroke="#334155" strokeWidth="1" />
                  {cvPath && <path d={cvPath} fill="none" stroke="#10b981" strokeWidth="2.4" />}
                  <text x="125" y="184" fill="#94a3b8" fontSize="10">Potential E (mV vs Ag/AgCl)</text>
                  <text x="10" y="95" fill="#94a3b8" fontSize="10" transform="rotate(-90 10 95)">Current i</text>
                </svg>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
                <div className="text-xs font-bold text-cyan-300">Randles-Sevcik Scaling (ip vs sqrt(nu))</div>
                <div className="space-y-1.5 pt-1">
                  {cv.randles_sevcik_series.map((pt) => (
                    <div key={pt.scan_rate} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs">
                      <span className="font-mono text-slate-300">{pt.scan_rate} mV/s (sqrt={pt.sqrt_nu})</span>
                      <span className="font-mono font-bold text-cyan-300">{pt.ip_ua.toFixed(1)} uA</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {mode === "calib" && cal && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5">
            <div className="text-xs font-bold uppercase tracking-wider text-pink-300">OLS Calibration &amp; Outlier Controls</div>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Instrument Residual Noise s_y/x</span>
                <span className="font-mono font-bold text-white">{noiseSd.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.02}
                max={0.6}
                step={0.02}
                value={noiseSd}
                onChange={(e) => setNoiseSd(Number(e.target.value))}
                className="w-full accent-pink-500"
              />
            </label>
            <button
              type="button"
              onClick={() => setInjectOutlier((v) => !v)}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-bold transition ${
                injectOutlier
                  ? "border-rose-500/60 bg-rose-950/60 text-rose-200"
                  : "border-slate-700 bg-slate-950 text-slate-200 hover:border-pink-400"
              }`}
            >
              {injectOutlier ? "Remove Suspect Replicate (10.85)" : "Inject Suspect Outlier Replicate (10.85)"}
            </button>
            <div className={`rounded-xl border p-3 text-xs ${cal.outlier_rejected ? "border-rose-500/40 bg-rose-950/30 text-rose-200" : "border-emerald-500/40 bg-emerald-950/30 text-emerald-200"}`}>
              <div className="font-bold">{cal.grubbs_verdict}</div>
              <div className="mt-1 text-[11px] text-slate-300">
                Replicates: {cal.replicates.join(", ")} (mean={cal.rep_mean}, s={cal.rep_sd})
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Slope m &amp; R^2</div>
                <div className="text-base font-bold text-white">{cal.slope.toFixed(3)}</div>
                <div className="text-[11px] text-emerald-300">R^2 = {cal.r_squared.toFixed(5)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Residual s_y/x</div>
                <div className="text-base font-bold text-cyan-300">{cal.s_yx.toFixed(4)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">LOD (3.3 s/m)</div>
                <div className="text-base font-bold text-amber-300">{cal.lod_mm.toFixed(3)} mM</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">LOQ (10 s/m)</div>
                <div className="text-base font-bold text-pink-300">{cal.loq_mm.toFixed(3)} mM</div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
              <div className="text-xs font-bold text-slate-200">External Calibration Standards Table</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {cal.points.map((pt) => (
                  <div key={pt.conc} className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-xs font-mono">
                    <div className="text-slate-400">C = {pt.conc} mM</div>
                    <div className="text-white">Obs: {pt.signal.toFixed(3)} | Fit: {pt.fitted.toFixed(3)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
