import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { AlifeCurriculum, AlifeTuringResult } from "../../../core/types";
import {
  createGrayScottState,
  stampGrayScottDrop,
  stepGrayScott,
  TURING_GRID_SIZE,
  type GrayScottState,
} from "../alifeMath";

interface TuringMorphogenesisLabProps {
  presets: AlifeCurriculum["turing_presets"];
  initialPreset?: string;
}

export function TuringMorphogenesisLab({
  presets,
  initialPreset = "mitosis",
}: TuringMorphogenesisLabProps) {
  const [presetId, setPresetId] = useState<string>(initialPreset);
  const [feedF, setFeedF] = useState<number>(0.0367);
  const [killK, setKillK] = useState<number>(0.0649);
  const [du, setDu] = useState<number>(0.16);
  const [dv, setDv] = useState<number>(0.08);
  const [running, setRunning] = useState<boolean>(true);
  const [stepCount, setStepCount] = useState<number>(0);
  const [analysis, setAnalysis] = useState<AlifeTuringResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<GrayScottState>(createGrayScottState(initialPreset));
  const imageDataRef = useRef<ImageData | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const paintingRef = useRef<boolean>(false);

  const renderField = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!offscreenRef.current) {
      const off = document.createElement("canvas");
      off.width = TURING_GRID_SIZE;
      off.height = TURING_GRID_SIZE;
      offscreenRef.current = off;
    }
    const off = offscreenRef.current;
    const octx = off.getContext("2d");
    if (!octx) return;
    if (!imageDataRef.current) {
      imageDataRef.current = octx.createImageData(TURING_GRID_SIZE, TURING_GRID_SIZE);
    }

    const img = imageDataRef.current;
    const { u, v } = stateRef.current;
    const data = img.data;
    for (let i = 0; i < u.length; i++) {
      const c = Math.max(0, Math.min(1, (v[i] - u[i] * 0.1 + 0.12) * 1.9));
      const p = i * 4;
      // Dark abyss -> sea teal -> luminous bio-emerald highlight
      data[p] = Math.round(8 + c * 62);
      data[p + 1] = Math.round(14 + Math.pow(c, 0.8) * 218);
      data[p + 2] = Math.round(28 + c * 175);
      data[p + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
  }, []);

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      setPresetId(id);
      if (p) {
        setFeedF(p.feed_f);
        setKillK(p.kill_k);
        setDu(p.d_u);
        setDv(p.d_v);
      }
      stateRef.current = createGrayScottState(id);
      setStepCount(0);
      renderField();
    },
    [presets, renderField]
  );

  useEffect(() => {
    if (initialPreset) applyPreset(initialPreset);
  }, [initialPreset, applyPreset]);

  useEffect(() => {
    renderField();
  }, [renderField]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const loop = () => {
      let s = stateRef.current;
      for (let i = 0; i < 6; i++) {
        s = stepGrayScott(s, feedF, killK, du, dv, 1.0);
      }
      stateRef.current = s;
      setStepCount((n) => n + 6);
      renderField();
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [running, feedF, killK, du, dv, renderField]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateAlifeTuring({ feed_f: feedF, kill_k: killK, d_u: du, d_v: dv })
      .then((res) => {
        if (!cancelled) setAnalysis(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [feedF, killK, du, dv]);

  const paintDrop = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const gx = ((clientX - rect.left) / rect.width) * TURING_GRID_SIZE;
    const gy = ((clientY - rect.top) / rect.height) * TURING_GRID_SIZE;
    stampGrayScottDrop(stateRef.current, gx, gy, 4);
    renderField();
  };

  const handlePhaseClick = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    // Map X -> f in [0.010..0.070], Y -> k in [0.042..0.068]
    const nextF = Number((0.01 + nx * 0.06).toFixed(4));
    const nextK = Number((0.042 + ny * 0.026).toFixed(4));
    setFeedF(nextF);
    setKillK(nextK);
    setPresetId("custom");
  };

  const dotX = Math.max(4, Math.min(256, ((feedF - 0.01) / 0.06) * 260));
  const dotY = Math.max(4, Math.min(116, (1 - (killK - 0.042) / 0.026) * 120));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
            Gray–Scott Reaction–Diffusion Morphogenesis
          </div>
          <h2 className="text-base font-bold text-white">
            Symmetry Breaking From Uniform Soup → Spots, Dividing Cells &amp; Labyrinths
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
          <span>f = <strong className="text-teal-300">{feedF.toFixed(4)}</strong></span>
          <span>k = <strong className="text-emerald-300">{killK.toFixed(4)}</strong></span>
          <span>t = <strong className="text-slate-200">{stepCount}</strong></span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-teal-500/40 bg-teal-500/15 px-3.5 py-1.5 text-xs font-semibold text-teal-100 hover:bg-teal-500/25"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {running ? "Pause Dish" : "Run Dish"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(presetId === "custom" ? "mitosis" : presetId)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reseed Reaction
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#080e1c]">
            <canvas
              ref={canvasRef}
              width={448}
              height={448}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                paintingRef.current = true;
                paintDrop(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (paintingRef.current) paintDrop(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                paintingRef.current = false;
              }}
              onPointerCancel={() => {
                paintingRef.current = false;
              }}
              style={{ touchAction: "none" }}
              className="mx-auto block w-full max-w-[448px] aspect-square cursor-crosshair"
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Paint drops of autocatalyst V onto the reaction dish—watch isolated rings pinch via core nutrient depletion.
          </p>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Interactive (f, k) Morphospace Map */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-300">
              Clickable (f, k) Morphospace Phase Map
            </div>
            <svg
              viewBox="0 0 260 120"
              onPointerDown={handlePhaseClick}
              style={{ touchAction: "none" }}
              className="w-full h-32 rounded-xl border border-slate-800 bg-slate-950 cursor-pointer"
            >
              {/* Active Pearson diagonal Morphogenesis band */}
              <path
                d="M 15 102 Q 115 35 235 22 L 235 45 Q 120 58 25 112 Z"
                fill="#14b8a6"
                fillOpacity="0.14"
                stroke="#14b8a6"
                strokeOpacity="0.35"
              />
              {presets.map((p) => {
                const px = ((p.feed_f - 0.01) / 0.06) * 260;
                const py = (1 - (p.kill_k - 0.042) / 0.026) * 120;
                return (
                  <circle
                    key={p.id}
                    cx={px}
                    cy={py}
                    r={presetId === p.id ? 4.5 : 3}
                    fill={presetId === p.id ? "#34d399" : "#64748b"}
                  />
                );
              })}
              <circle cx={dotX} cy={dotY} r="6.5" fill="none" stroke="#34d399" strokeWidth="2" />
              <text x="8" y="16" fill="#94a3b8" fontSize="9">High k (spots)</text>
              <text x="165" y="112" fill="#94a3b8" fontSize="9">Feed rate f →</text>
            </svg>

            <div className="space-y-2 text-xs pt-1">
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-300">Feed Rate (f)</span>
                  <span className="font-mono text-teal-300">{feedF.toFixed(4)}</span>
                </div>
                <input
                  type="range"
                  min={0.01}
                  max={0.07}
                  step={0.0005}
                  value={feedF}
                  onChange={(e) => {
                    setFeedF(Number(e.target.value));
                    setPresetId("custom");
                  }}
                  className="w-full accent-teal-400"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-300">Kill Rate (k)</span>
                  <span className="font-mono text-emerald-300">{killK.toFixed(4)}</span>
                </div>
                <input
                  type="range"
                  min={0.042}
                  max={0.068}
                  step={0.0005}
                  value={killK}
                  onChange={(e) => {
                    setKillK(Number(e.target.value));
                    setPresetId("custom");
                  }}
                  className="w-full accent-emerald-400"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-300">Substrate / Inhibitor Ratio (D_u / D_v)</span>
                  <span className="font-mono text-cyan-300">{(du / dv).toFixed(2)}×</span>
                </div>
                <input
                  type="range"
                  min={0.08}
                  max={0.22}
                  step={0.01}
                  value={du}
                  onChange={(e) => setDu(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Morphological Regimes
            </div>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[42px] rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                    presetId === p.id
                      ? "border-teal-500/50 bg-teal-500/15 text-teal-100"
                      : "border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {analysis && (
            <div className="rounded-2xl border border-teal-500/30 bg-teal-500/10 p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-teal-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  {analysis.pattern_label}
                </span>
                <span className="font-mono text-[11px] text-teal-300">
                  λ ≈ {analysis.wavelength_cells} cells
                </span>
              </div>
              <p className="text-slate-200 leading-relaxed">{analysis.explanation}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
