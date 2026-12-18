import { useEffect, useMemo, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { ControlCurriculum, ControlKalmanResult } from "../../../core/types";
import { runKalmanSimulation } from "../controlMath";

export function KalmanFusionLab({
  presets,
  initialPreset,
}: {
  presets: ControlCurriculum["kalman_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "balanced_fusion");
  const [qNoise, setQNoise] = useState(matched?.q_noise ?? 0.14);
  const [rNoise, setRNoise] = useState(matched?.r_noise ?? 1.4);
  const [gpsDropout, setGpsDropout] = useState(matched?.gps_dropout ?? false);
  const [backendEval, setBackendEval] = useState<ControlKalmanResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setQNoise(p.q_noise);
    setRNoise(p.r_noise);
    setGpsDropout(p.gps_dropout);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setQNoise(p.q_noise);
    setRNoise(p.r_noise);
    setGpsDropout(p.gps_dropout);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateControlKalman({ q_noise: qNoise, r_noise: rNoise, gps_dropout: gpsDropout, steps: 40, seed: 7 })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [qNoise, rNoise, gpsDropout]);

  const localSim = useMemo(
    () => runKalmanSimulation({ qNoise, rNoise, gpsDropout, steps: 40, seed: 7 }),
    [qNoise, rNoise, gpsDropout]
  );

  const series = backendEval?.series ?? localSim.series;
  const W = 560;
  const H = 260;
  const padX = 28;
  const padY = 20;
  const minVal = -1.5;
  const maxVal = 17.5;
  const toX = (i: number) => padX + (i / Math.max(1, series.length - 1)) * (W - 2 * padX);
  const toY = (v: number) => H - padY - ((v - minVal) / (maxVal - minVal)) * (H - 2 * padY);

  // Build ±2σ uncertainty polygon
  const upperPts = series.map((pt, i) => `${toX(i).toFixed(1)},${toY(pt.est + 2 * pt.sigma).toFixed(1)}`);
  const lowerPts = [...series]
    .reverse()
    .map((pt, idx) => `${toX(series.length - 1 - idx).toFixed(1)},${toY(pt.est - 2 * pt.sigma).toFixed(1)}`);

  const truthPath = series.map((pt, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(pt.truth).toFixed(1)}`).join(" ");
  const imuPath = series.map((pt, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(pt.imu).toFixed(1)}`).join(" ");
  const kfPath = series.map((pt, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(pt.est).toFixed(1)}`).join(" ");
  const currentPreset = presets.find((p) => p.id === presetId);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Play Lab 3 · Kalman Filter Sensor Fusion &amp; Blackout Corridor
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Blend jittery GPS fixes with drifting IMU dead-reckoning and watch the ±2σ Gaussian envelope widen inside tunnels.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200">
          Kalman RMSE: {(backendEval?.kalman_rmse ?? localSim.kalmanRmse).toFixed(3)}m
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              presetId === p.id
                ? "border-sky-400/60 bg-sky-500/20 text-sky-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-xl bg-[#070b13]">
            {gpsDropout && (
              <rect
                x={toX(14)}
                y={padY}
                width={toX(27) - toX(14)}
                height={H - 2 * padY}
                fill="#f59e0b"
                fillOpacity={0.11}
              />
            )}
            <polygon points={[...upperPts, ...lowerPts].join(" ")} fill="#38bdf8" fillOpacity={0.18} />
            <path d={imuPath} fill="none" stroke="#fb7185" strokeWidth={1.6} strokeDasharray="4 3" />
            <path d={truthPath} fill="none" stroke="#94a3b8" strokeWidth={1.5} />
            <path d={kfPath} fill="none" stroke="#38bdf8" strokeWidth={2.5} />
            {series.map((pt, i) =>
              pt.gps !== null ? (
                <circle key={i} cx={toX(i)} cy={toY(pt.gps)} r={2.5} fill="#fbbf24" />
              ) : null
            )}
            {gpsDropout && (
              <text x={(toX(14) + toX(27)) / 2 - 42} y={34} fill="#fcd34d" fontSize={10}>
                GPS Tunnel Dropout
              </text>
            )}
          </svg>
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
            <span>Slate = Truth · Amber dots = GPS · Pink dashed = Drifting IMU · Cyan ± shaded = Kalman ±2σ</span>
            <span className="text-sky-300">{backendEval?.summary}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Process Uncertainty (Q)</span>
              <span className="font-mono text-sky-300">{qNoise.toFixed(2)}</span>
            </div>
            <input type="range" min={0.02} max={3.0} step={0.04} value={qNoise} onChange={(e) => setQNoise(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>GPS Measurement Noise (R)</span>
              <span className="font-mono text-amber-300">{rNoise.toFixed(2)}</span>
            </div>
            <input type="range" min={0.1} max={5.0} step={0.1} value={rNoise} onChange={(e) => setRNoise(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input type="checkbox" checked={gpsDropout} onChange={(e) => setGpsDropout(e.target.checked)} className="accent-amber-400" />
            Simulate Highway Tunnel GPS Blackout (Steps 14–27)
          </label>

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">GPS RMSE</div>
              <div className="text-sm font-bold text-amber-300">{(backendEval?.gps_rmse ?? localSim.gpsRmse).toFixed(2)}m</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">IMU RMSE</div>
              <div className="text-sm font-bold text-rose-400">{(backendEval?.imu_rmse ?? localSim.imuRmse).toFixed(2)}m</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Max 2σ</div>
              <div className="text-sm font-bold text-sky-300">±{(2 * (backendEval?.max_sigma ?? localSim.maxSigma)).toFixed(2)}m</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
