import { useEffect, useMemo, useRef, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { BayesianCurriculum, BayesianMcmcResult } from "../../../core/types";
import { logProbAndGrad, runMcmcSampler } from "../bayesianMath";

export function McmcSamplerLab({
  presets,
  initialPreset,
}: {
  presets: BayesianCurriculum["mcmc_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "banana_hmc");
  const [target, setTarget] = useState<"banana_ridge" | "bimodal_gauss" | "correlated_diag">(matched?.target || "banana_ridge");
  const [sampler, setSampler] = useState<"hmc" | "mh">(matched?.sampler || "hmc");
  const [stepSize, setStepSize] = useState(matched?.step_size ?? 0.14);
  const [leapfrogSteps, setLeapfrogSteps] = useState(matched?.leapfrog_steps ?? 12);
  const [backendEval, setBackendEval] = useState<BayesianMcmcResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setTarget(p.target);
    setSampler(p.sampler);
    setStepSize(p.step_size);
    setLeapfrogSteps(p.leapfrog_steps);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setTarget(p.target);
    setSampler(p.sampler);
    setStepSize(p.step_size);
    setLeapfrogSteps(p.leapfrog_steps);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateBayesianMcmc({
        target,
        sampler,
        step_size: stepSize,
        leapfrog_steps: leapfrogSteps,
        n_samples: 160,
        seed: 7,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [target, sampler, stepSize, leapfrogSteps]);

  const localRes = useMemo(
    () => runMcmcSampler({ target, sampler, stepSize, leapfrogSteps, nSamples: 160, seed: 7 }),
    [target, sampler, stepSize, leapfrogSteps]
  );

  const samples = backendEval?.samples ?? localRes.samples;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const xMin = -3.0;
    const xMax = 3.0;
    const yMin = -2.2;
    const yMax = 2.6;

    const img = ctx.createImageData(W, H);
    for (let py = 0; py < H; py++) {
      const y = yMax - (py / (H - 1)) * (yMax - yMin);
      for (let px = 0; px < W; px++) {
        const x = xMin + (px / (W - 1)) * (xMax - xMin);
        const { lp } = logProbAndGrad(target, x, y);
        const dens = Math.exp(Math.max(-8, lp));
        const i = (py * W + px) * 4;
        img.data[i] = Math.min(255, 10 + Math.round(dens * 85));
        img.data[i + 1] = Math.min(255, 14 + Math.round(dens * 105));
        img.data[i + 2] = Math.min(255, 26 + Math.round(dens * 215));
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    const toPx = (x: number, y: number) => ({
      px: ((x - xMin) / (xMax - xMin)) * W,
      py: ((yMax - y) / (yMax - yMin)) * H,
    });

    if (samples.length > 1) {
      ctx.strokeStyle = sampler === "hmc" ? "rgba(52, 211, 153, 0.55)" : "rgba(251, 146, 60, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      samples.forEach((pt, idx) => {
        const { px, py } = toPx(pt.x, pt.y);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      samples.forEach((pt) => {
        const { px, py } = toPx(pt.x, pt.y);
        ctx.fillStyle = sampler === "hmc" ? "#34d399" : "#fb923c";
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }, [target, sampler, samples]);

  const currentPreset = presets.find((p) => p.id === presetId);
  const ess = backendEval?.ess_est ?? localRes.essEst;
  const acc = backendEval?.acceptance_pct ?? localRes.acceptancePct;
  const cov = backendEval?.ridge_coverage_pct ?? localRes.ridgeCoveragePct;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
            Play Lab 1 · Random-Walk MH vs Symplectic Leapfrog HMC
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare isotropic diffusion stalling on curved posteriors against gradient-guided Hamiltonian momentum orbits.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200">
          ESS ≈ {ess.toFixed(1)} / 160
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
                ? "border-indigo-400/60 bg-indigo-500/20 text-indigo-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3 space-y-2">
          <canvas ref={canvasRef} width={360} height={280} className="w-full h-auto rounded-xl border border-slate-800" />
          <div className="text-xs text-slate-300">{backendEval?.summary}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex gap-2">
            {(["hmc", "mh"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSampler(s)}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                  sampler === s ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {s === "hmc" ? "Hamiltonian MC (Leapfrog)" : "Metropolis–Hastings"}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5">
            {(["banana_ridge", "bimodal_gauss", "correlated_diag"] as const).map((tg) => (
              <button
                key={tg}
                type="button"
                onClick={() => setTarget(tg)}
                className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold ${
                  target === tg ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {tg === "banana_ridge" ? "Banana" : tg === "bimodal_gauss" ? "Bimodal" : "Diagonal"}
              </button>
            ))}
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Step Size (ε)</span>
              <span className="font-mono text-indigo-300">{stepSize.toFixed(2)}</span>
            </div>
            <input type="range" min={0.04} max={0.6} step={0.02} value={stepSize} onChange={(e) => setStepSize(Number(e.target.value))} className="w-full accent-indigo-400" />
          </label>

          {sampler === "hmc" && (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Leapfrog Steps (L)</span>
                <span className="font-mono text-emerald-300">{leapfrogSteps}</span>
              </div>
              <input type="range" min={2} max={22} step={1} value={leapfrogSteps} onChange={(e) => setLeapfrogSteps(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
          )}

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Accept Rate</div>
              <div className="text-sm font-bold text-indigo-300">{acc.toFixed(0)}%</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Lag-1 ρ</div>
              <div className="text-sm font-bold text-amber-300">{(backendEval?.lag1_autocorr ?? localRes.lag1Autocorr).toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Coverage</div>
              <div className="text-sm font-bold text-emerald-300">{cov.toFixed(0)}%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
