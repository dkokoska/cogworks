import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles, StepForward, Trash2 } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { AlifeCaLeniaResult, AlifeCurriculum } from "../../../core/types";
import {
  buildLeniaKernel,
  CA_GRID_SIZE,
  leniaGrowth,
  seedCaLeniaPreset,
  stepLifeGrid,
  stepLeniaGrid,
} from "../alifeMath";

interface LifeLeniaLabProps {
  presets: AlifeCurriculum["lenia_presets"];
  initialMode?: "conway" | "lenia";
  initialPreset?: string;
}

export function LifeLeniaLab({
  presets,
  initialMode = "lenia",
  initialPreset = "lenia_orbium",
}: LifeLeniaLabProps) {
  const [mode, setMode] = useState<"conway" | "lenia">(initialMode);
  const [presetId, setPresetId] = useState<string>(initialPreset);
  const [mu, setMu] = useState<number>(0.15);
  const [sigma, setSigma] = useState<number>(0.017);
  const [dt, setDt] = useState<number>(0.1);
  const [running, setRunning] = useState<boolean>(true);
  const [tick, setTick] = useState<number>(0);
  const [massPct, setMassPct] = useState<number>(0);
  const [analysis, setAnalysis] = useState<AlifeCaLeniaResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridRef = useRef<Float32Array>(seedCaLeniaPreset(initialPreset));
  const paintingRef = useRef<boolean>(false);

  const kernel = useMemo(() => buildLeniaKernel(9, [1]), []);

  const drawGrid = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const g = gridRef.current;
    const w = canvas.width;
    const h = canvas.height;
    const cellW = w / CA_GRID_SIZE;
    const cellH = h / CA_GRID_SIZE;

    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, w, h);

    let sum = 0;
    for (let y = 0; y < CA_GRID_SIZE; y++) {
      for (let x = 0; x < CA_GRID_SIZE; x++) {
        const val = g[y * CA_GRID_SIZE + x];
        sum += val;
        if (val <= 0.02) continue;
        if (mode === "conway") {
          ctx.fillStyle = "rgba(52, 211, 153, 0.94)";
        } else {
          // Bioluminescent Viridis-emerald glow
          const r = Math.round(16 + val * 38);
          const gr = Math.round(85 + val * 165);
          const b = Math.round(125 + (1 - val) * 80 + val * 90);
          ctx.fillStyle = `rgb(${r}, ${gr}, ${b})`;
        }
        ctx.fillRect(x * cellW, y * cellH, Math.ceil(cellW), Math.ceil(cellH));
      }
    }
    setMassPct(Number(((sum / (CA_GRID_SIZE * CA_GRID_SIZE)) * 100).toFixed(1)));
  }, [mode]);

  const applyPreset = useCallback(
    (id: string) => {
      const found = presets.find((p) => p.id === id);
      setPresetId(id);
      if (found) {
        setMode(found.mode);
        setMu(found.mu);
        setSigma(found.sigma);
        setDt(found.dt);
      }
      gridRef.current = seedCaLeniaPreset(id);
      setTick(0);
      drawGrid();
    },
    [presets, drawGrid]
  );

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialPreset) applyPreset(initialPreset);
  }, [initialPreset, applyPreset]);

  useEffect(() => {
    drawGrid();
  }, [drawGrid]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      gridRef.current =
        mode === "conway"
          ? stepLifeGrid(gridRef.current, CA_GRID_SIZE)
          : stepLeniaGrid(gridRef.current, kernel, mu, sigma, dt, CA_GRID_SIZE);
      setTick((t) => t + 1);
      drawGrid();
    }, mode === "conway" ? 110 : 65);
    return () => window.clearInterval(id);
  }, [running, mode, kernel, mu, sigma, dt, drawGrid]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateAlifeCaLenia({
        mode,
        mu,
        sigma,
        kernel_radius: 9,
        dt,
        density: Math.max(0.02, Math.min(0.95, massPct / 100 || 0.2)),
      })
      .then((res) => {
        if (!cancelled) setAnalysis(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, mu, sigma, dt, Math.round(massPct)]);

  const paintAtClient = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const gx = Math.floor(((clientX - rect.left) / rect.width) * CA_GRID_SIZE);
    const gy = Math.floor(((clientY - rect.top) / rect.height) * CA_GRID_SIZE);
    const rad = mode === "conway" ? 1 : 3;
    const g = gridRef.current;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy > rad * rad) continue;
        const wx = ((gx + dx) % CA_GRID_SIZE + CA_GRID_SIZE) % CA_GRID_SIZE;
        const wy = ((gy + dy) % CA_GRID_SIZE + CA_GRID_SIZE) % CA_GRID_SIZE;
        const dist = Math.hypot(dx, dy) / Math.max(1, rad);
        g[wy * CA_GRID_SIZE + wx] = mode === "conway" ? 1 : Math.max(g[wy * CA_GRID_SIZE + wx], 0.92 * (1 - dist * 0.45));
      }
    }
    drawGrid();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    paintingRef.current = true;
    paintAtClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!paintingRef.current) return;
    paintAtClient(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    paintingRef.current = false;
  };

  // Build SVG path for live G(u; mu, sigma)
  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const u = i * 0.01; // 0 .. 0.50
      const g = leniaGrowth(u, mu, sigma); // -1 .. +1
      const sx = (i / 50) * 260;
      const sy = 50 - g * 40;
      pts.push(`${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [mu, sigma]);

  const filteredPresets = useMemo(
    () => presets.filter((p) => p.mode === mode),
    [presets, mode]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Conway B3/S23 &amp; Continuous Lenia Solitons
            </div>
            <h2 className="text-base font-bold text-white">
              Emergence From Local Neighbor Rules to Swimming Orbium Life
            </h2>
          </div>

          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("conway");
                applyPreset("conway_glider");
              }}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 font-semibold transition ${
                mode === "conway" ? "bg-emerald-500/20 text-emerald-100 border border-emerald-500/40" : "text-slate-400 hover:text-white"
              }`}
            >
              Discrete Conway Life
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("lenia");
                applyPreset("lenia_orbium");
              }}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 font-semibold transition ${
                mode === "lenia" ? "bg-cyan-500/20 text-cyan-100 border border-cyan-500/40" : "text-slate-400 hover:text-white"
              }`}
            >
              Continuous Lenia
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Simulation Dish */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/25"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  gridRef.current =
                    mode === "conway"
                      ? stepLifeGrid(gridRef.current, CA_GRID_SIZE)
                      : stepLeniaGrid(gridRef.current, kernel, mu, sigma, dt, CA_GRID_SIZE);
                  setTick((t) => t + 1);
                  drawGrid();
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                <StepForward className="h-3.5 w-3.5" />
                Step
              </button>
              <button
                type="button"
                onClick={() => applyPreset(presetId)}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reseed
              </button>
              <button
                type="button"
                onClick={() => {
                  gridRef.current = new Float32Array(CA_GRID_SIZE * CA_GRID_SIZE);
                  setTick(0);
                  drawGrid();
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-slate-300">
              <span>Gen: <strong className="text-emerald-300">{tick}</strong></span>
              <span>Mass: <strong className="text-cyan-300">{massPct}%</strong></span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#060b14]">
            <canvas
              ref={canvasRef}
              width={448}
              height={448}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: "none" }}
              className="mx-auto block w-full max-w-[448px] aspect-square cursor-crosshair"
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Click or drag on the dish to paint fresh living cells or perturb a soliton and watch it self-repair or divide.
          </p>
        </div>

        {/* Right: Parameters, Gaussian Growth Plot & Diagnostics */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Starter Organisms &amp; Seeds
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {filteredPresets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[42px] rounded-xl border px-3 py-2 text-left text-xs transition ${
                    presetId === p.id
                      ? "border-emerald-500/50 bg-emerald-500/15 text-white"
                      : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <div className="font-bold">{p.label}</div>
                  <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{p.note}</div>
                </button>
              ))}
            </div>
          </div>

          {mode === "lenia" && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Gaussian Growth Function G(u; μ, σ)
                </div>
                <span className="font-mono text-[11px] text-slate-400">A += dt · G(K*A)</span>
              </div>

              <svg viewBox="0 0 260 100" className="w-full h-24 rounded-lg border border-slate-800 bg-slate-950 p-1">
                <line x1="0" y1="50" x2="260" y2="50" stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
                <line
                  x1={(mu / 0.5) * 260}
                  y1="4"
                  x2={(mu / 0.5) * 260}
                  y2="96"
                  stroke="#06b6d4"
                  strokeDasharray="2 2"
                  strokeWidth="1"
                  opacity="0.7"
                />
                <path d={curvePath} fill="none" stroke="#34d399" strokeWidth="2.2" />
                <text x="6" y="14" fill="#94a3b8" fontSize="9">+1 grow</text>
                <text x="6" y="92" fill="#94a3b8" fontSize="9">-1 decay</text>
                <text x="206" y="92" fill="#94a3b8" fontSize="9">u = 0..0.5</text>
              </svg>

              <div className="space-y-2.5 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Growth Center μ</span>
                    <span className="font-mono text-emerald-300">{mu.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.38}
                    step={0.005}
                    value={mu}
                    onChange={(e) => setMu(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Growth Width σ</span>
                    <span className="font-mono text-cyan-300">{sigma.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.008}
                    max={0.08}
                    step={0.001}
                    value={sigma}
                    onChange={(e) => setSigma(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Time Step dt</span>
                    <span className="font-mono text-slate-200">{dt.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.04}
                    max={0.35}
                    step={0.01}
                    value={dt}
                    onChange={(e) => setDt(Number(e.target.value))}
                    className="w-full accent-indigo-400"
                  />
                </label>
              </div>
            </div>
          )}

          {analysis && (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Dynamical Regime
                </span>
                <span className="font-mono text-[11px] text-emerald-300">
                  λ ≈ {analysis.langton_lambda_est.toFixed(2)}
                </span>
              </div>
              <p className="text-slate-200 leading-relaxed">{analysis.verdict}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
