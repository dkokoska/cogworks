import { useEffect, useRef, useState } from "react";
import { Activity, RotateCcw, Sparkles, Waves } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { RiemannPrimeResponse, RiemannZetaResponse } from "../../../core/types";

const ZETA_W = 680;
const ZETA_H = 300;
const PRIME_W = 680;
const PRIME_H = 300;

export function RiemannVisualizerLab() {
  const [sigma, setSigma] = useState(0.5);
  const [tMax, setTMax] = useState<50 | 100>(50);
  const [zetaData, setZetaData] = useState<RiemannZetaResponse | null>(null);
  const [loadingZeta, setLoadingZeta] = useState(false);

  const [xMax, setXMax] = useState(100);
  const [numZeros, setNumZeros] = useState(10);
  const [primeData, setPrimeData] = useState<RiemannPrimeResponse | null>(null);
  const [loadingPrimes, setLoadingPrimes] = useState(false);

  const zetaCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const primeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let alive = true;
    setLoadingZeta(true);
    cogworksApi
      .analyzeRiemannZeta({ t_min: 0, t_max: tMax, sigma, samples: 180 })
      .then((res) => {
        if (alive) setZetaData(res);
      })
      .finally(() => {
        if (alive) setLoadingZeta(false);
      });
    return () => {
      alive = false;
    };
  }, [sigma, tMax]);

  useEffect(() => {
    let alive = true;
    setLoadingPrimes(true);
    cogworksApi
      .analyzeRiemannPrimes({ x_max: xMax, num_zeros: numZeros })
      .then((res) => {
        if (alive) setPrimeData(res);
      })
      .finally(() => {
        if (alive) setLoadingPrimes(false);
      });
    return () => {
      alive = false;
    };
  }, [xMax, numZeros]);

  // Draw Canvas 1: |zeta(sigma + it)| + optional Siegel Z(t)
  useEffect(() => {
    const canvas = zetaCanvasRef.current;
    if (!canvas || !zetaData || !zetaData.points.length) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const padL = 46;
    const padR = 18;
    const padT = 22;
    const padB = 34;
    const plotW = ZETA_W - padL - padR;
    const plotH = ZETA_H - padT - padB;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, ZETA_W, ZETA_H);

    const pts = zetaData.points.filter((p) => p.t >= 4);
    const maxMag = Math.max(3.5, Math.min(8, Math.max(...pts.map((p) => p.mag), 3.5)));
    const xMap = (t: number) => padL + ((t - 4) / Math.max(1, zetaData.t_max - 4)) * plotW;
    const yMap = (m: number) => padT + plotH - (Math.min(maxMag, Math.max(0, m)) / maxMag) * plotH;

    // Subtle grid
    ctx.strokeStyle = "rgba(148,163,184,0.14)";
    ctx.lineWidth = 1;
    for (let yv = 0; yv <= Math.floor(maxMag); yv += 1) {
      const yy = yMap(yv);
      ctx.beginPath();
      ctx.moveTo(padL, yy);
      ctx.lineTo(ZETA_W - padR, yy);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.font = "10px monospace";
      ctx.textAlign = "right";
      ctx.fillText(`${yv}`, padL - 6, yy + 3);
    }

    // Baseline y = 0
    ctx.strokeStyle = "rgba(56,189,248,0.4)";
    ctx.beginPath();
    ctx.moveTo(padL, yMap(0));
    ctx.lineTo(ZETA_W - padR, yMap(0));
    ctx.stroke();

    // Vertical critical zero markers
    for (const g of zetaData.zeros_in_window) {
      if (g < 4) continue;
      const gx = xMap(g);
      ctx.strokeStyle = zetaData.on_critical_line ? "rgba(16,185,129,0.28)" : "rgba(245,158,11,0.2)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(gx, padT);
      ctx.lineTo(gx, ZETA_H - padB);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Magnitude curve |zeta(sigma + i t)|
    ctx.strokeStyle = zetaData.on_critical_line ? "#22d3ee" : "#f59e0b";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const px = xMap(p.t);
      const py = yMap(p.mag);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Glowing dots at exact non-trivial zeros
    for (const g of zetaData.zeros_in_window) {
      if (g < 4) continue;
      const gx = xMap(g);
      const nearest = pts.reduce((a, b) => (Math.abs(b.t - g) < Math.abs(a.t - g) ? b : a), pts[0]);
      const gy = yMap(zetaData.on_critical_line ? 0 : nearest.mag);
      ctx.fillStyle = zetaData.on_critical_line ? "#10b981" : "#fbbf24";
      ctx.beginPath();
      ctx.arc(gx, gy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Axis ticks
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px monospace";
    ctx.textAlign = "center";
    const tickStep = zetaData.t_max > 60 ? 15 : 10;
    for (let t = 10; t <= zetaData.t_max; t += tickStep) {
      ctx.fillText(`t=${t}`, xMap(t), ZETA_H - 12);
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(`|ζ(${zetaData.sigma.toFixed(2)} + i·t)| across t ∈ [4, ${zetaData.t_max}]`, padL + 6, 15);
  }, [zetaData]);

  // Draw Canvas 2: pi(x) vs Li(x) vs Riemann Zero Wave
  useEffect(() => {
    const canvas = primeCanvasRef.current;
    if (!canvas || !primeData || !primeData.series.length) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const padL = 46;
    const padR = 18;
    const padT = 22;
    const padB = 34;
    const plotW = PRIME_W - padL - padR;
    const plotH = PRIME_H - padT - padB;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, PRIME_W, PRIME_H);

    const series = primeData.series;
    const maxY = Math.max(10, Math.ceil(Math.max(...series.map((s) => Math.max(s.pi_x, s.li_x, s.riemann_wave))) * 1.08));
    const xMap = (x: number) => padL + ((x - 2) / Math.max(1, primeData.x_max - 2)) * plotW;
    const yMap = (y: number) => padT + plotH - (y / maxY) * plotH;

    // Grid
    ctx.strokeStyle = "rgba(148,163,184,0.14)";
    ctx.lineWidth = 1;
    for (let k = 0; k <= 4; k++) {
      const yVal = Math.round((maxY * k) / 4);
      const yy = yMap(yVal);
      ctx.beginPath();
      ctx.moveTo(padL, yy);
      ctx.lineTo(PRIME_W - padR, yy);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.font = "10px monospace";
      ctx.textAlign = "right";
      ctx.fillText(`${yVal}`, padL - 6, yy + 3);
    }

    // 1. Li(x) smooth dashed
    ctx.strokeStyle = "rgba(244,114,182,0.72)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    series.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(xMap(p.x), yMap(p.li_x));
      else ctx.lineTo(xMap(p.x), yMap(p.li_x));
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Exact Prime Staircase pi(x)
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    series.forEach((p, idx) => {
      const px = xMap(p.x);
      const py = yMap(p.pi_x);
      if (idx === 0) ctx.moveTo(px, py);
      else {
        ctx.lineTo(px, yMap(series[idx - 1].pi_x));
        ctx.lineTo(px, py);
      }
    });
    ctx.stroke();

    // 3. Riemann Zero-Wave Sum
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    series.forEach((p, idx) => {
      const px = xMap(p.x);
      const py = yMap(p.riemann_wave);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Legend & X ticks
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px monospace";
    ctx.textAlign = "center";
    for (let x = 20; x <= primeData.x_max; x += primeData.x_max > 140 ? 40 : 20) {
      ctx.fillText(`x=${x}`, xMap(x), PRIME_H - 12);
    }

    ctx.textAlign = "left";
    ctx.font = "bold 11px sans-serif";
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText("Exact π(x) Staircase", padL + 6, 15);
    ctx.fillStyle = "#f472b6";
    ctx.fillText("· Li(x) Smooth", padL + 132, 15);
    ctx.fillStyle = "#10b981";
    ctx.fillText(`· Riemann Wave (${primeData.num_zeros} zeros)`, padL + 224, 15);
  }, [primeData]);

  return (
    <div className="space-y-5">
      {/* Lab 1: Critical Line Zeta Slice */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Activity className="h-4 w-4 text-cyan-400" />
              Critical Strip Slice · |ζ(σ + i·t)|
            </div>
            <p className="text-xs text-slate-400">
              Slide σ away from ½ (0.50) and watch every green non-trivial zero lift strictly above zero—computed live with mpmath.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSigma(0.5)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                Math.abs(sigma - 0.5) < 0.015
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                  : "border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              Snap to Critical Line σ = ½
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas ref={zetaCanvasRef} width={ZETA_W} height={ZETA_H} className="w-full rounded-xl border border-slate-800 bg-[#060b16]" />
          </div>
          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Critical Zeros</div>
                <div className="text-base font-bold text-cyan-300" data-riemann-zero-count="true">
                  {zetaData ? `${zetaData.zero_count} in window` : "..."}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">|ζ| at t₁ = 14.13</div>
                <div
                  className={`text-base font-bold ${
                    zetaData?.on_critical_line ? "text-emerald-300" : "text-amber-300"
                  }`}
                  data-riemann-first-mag="true"
                >
                  {zetaData ? zetaData.first_zero_magnitude.toFixed(4) : "..."}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-2.5">
              <label className="block text-xs">
                <div className="mb-1 flex justify-between">
                  <span className="font-semibold text-slate-200">Real Part σ = Re(s)</span>
                  <span className="font-mono text-cyan-300" data-riemann-sigma="true">
                    {sigma.toFixed(2)} {Math.abs(sigma - 0.5) < 0.015 ? "(Critical Line)" : "(Off-Line)"}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={0.85}
                  step={0.01}
                  value={sigma}
                  onChange={(e) => setSigma(Number(e.target.value))}
                  data-riemann-sigma-slider="true"
                  className="w-full accent-cyan-400"
                />
              </label>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs font-semibold text-slate-300">Height Window (t)</span>
                <div className="flex gap-1.5">
                  {([50, 100] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setTMax(w)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        tMax === w
                          ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-200"
                          : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                      }`}
                    >
                      0 → {w}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              className={`rounded-xl border p-3 text-xs leading-relaxed ${
                zetaData?.on_critical_line
                  ? "border-emerald-500/35 bg-emerald-950/25 text-emerald-100"
                  : "border-amber-500/35 bg-amber-950/25 text-amber-100"
              }`}
            >
              {loadingZeta
                ? "Evaluating mpmath.zeta across the strip..."
                : zetaData?.on_critical_line
                ? "On σ = 0.50, |ζ(s)| touches exact zero at γ₁ = 14.1347, γ₂ = 21.0220, γ₃ = 25.0109..."
                : `Off-line at σ = ${sigma.toFixed(2)}, |ζ| hovers above zero (${zetaData?.first_zero_magnitude.toFixed(3)} at t₁)—no off-line counterexample has ever been found.`}
            </div>
          </div>
        </div>
      </div>

      {/* Lab 2: Explicit Formula Prime Staircase */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Waves className="h-4 w-4 text-emerald-400" />
              Music of the Primes · π(x) Staircase vs. Riemann Zero Waves
            </div>
            <p className="text-xs text-slate-400">
              Increase how many critical zeros (K) harmonize together: watch the green wave snap onto the white jumps of primes!
            </p>
          </div>
          {loadingPrimes && <span className="text-xs text-cyan-300">Computing harmonics...</span>}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas ref={primeCanvasRef} width={PRIME_W} height={PRIME_H} className="w-full rounded-xl border border-slate-800 bg-[#060b16]" />
          </div>
          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Primes π({xMax})</div>
                <div className="text-base font-bold text-white" data-riemann-prime-count="true">
                  {primeData ? primeData.prime_count : "..."}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Wave Max Error</div>
                <div className="text-base font-bold text-emerald-300" data-riemann-wave-error="true">
                  {primeData ? `±${primeData.max_wave_error.toFixed(2)}` : "..."}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-3">
              <label className="block text-xs">
                <div className="mb-1 flex justify-between">
                  <span className="font-semibold text-slate-200">Riemann Zeros Stacked (K)</span>
                  <span className="font-mono text-emerald-300" data-riemann-k-zeros="true">{numZeros} zeros</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={numZeros}
                  onChange={(e) => setNumZeros(Number(e.target.value))}
                  data-riemann-zeros-slider="true"
                  className="w-full accent-emerald-400"
                />
              </label>

              <label className="block text-xs">
                <div className="mb-1 flex justify-between">
                  <span className="font-semibold text-slate-200">Range Limit (x_max)</span>
                  <span className="font-mono text-slate-200">{xMax}</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={200}
                  step={10}
                  value={xMax}
                  onChange={(e) => setXMax(Number(e.target.value))}
                  className="w-full accent-indigo-400"
                />
              </label>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-300 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Smooth vs. Harmonic Fit
              </div>
              <div>
                Pure <span className="text-pink-300 font-mono">Li(x)</span> misses by up to{" "}
                <span className="font-mono text-white">{primeData ? primeData.max_li_error.toFixed(2) : "..."}</span>; adding{" "}
                <span className="font-mono text-emerald-300">{numZeros}</span> zero waves drops error to{" "}
                <span className="font-mono text-emerald-200">{primeData ? primeData.max_wave_error.toFixed(2) : "..."}</span>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
