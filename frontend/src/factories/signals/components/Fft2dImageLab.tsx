import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eraser, RotateCcw, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { SignalsCurriculum, SignalsFft2dResult } from "../../../core/types";
import {
  buildKSpaceMask,
  fft2dCentered,
  FFT2D_SIZE,
  generate2dScene,
  ifft2dCentered,
} from "../signalsMath";

interface Fft2dImageLabProps {
  presets: SignalsCurriculum["fft2d_presets"];
  initialPreset?: string;
  initialMask?: string;
}

function drawGrayMatrix(canvas: HTMLCanvasElement | null, data: Float64Array, size = FFT2D_SIZE): void {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (!octx) return;
  const img = octx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = Math.max(0, Math.min(255, Math.round(data[i] * 255)));
    const p = i * 4;
    img.data[p] = v;
    img.data[p + 1] = Math.min(255, Math.round(v * 1.04));
    img.data[p + 2] = Math.min(255, Math.round(v * 1.1));
    img.data[p + 3] = 255;
  }
  octx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
}

export function Fft2dImageLab({
  presets,
  initialPreset = "rings_scanlines",
  initialMask = "notch_stripes",
}: Fft2dImageLabProps) {
  const [sceneId, setSceneId] = useState<string>(initialPreset);
  const [maskMode, setMaskMode] = useState<string>(initialMask);
  const [cutoffRadius, setCutoffRadius] = useState<number>(10);
  const [customPaintCount, setCustomPaintCount] = useState<number>(0);
  const [backendEval, setBackendEval] = useState<SignalsFft2dResult | null>(null);

  const inputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const kCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskRef = useRef<Float32Array>(buildKSpaceMask(initialMask, initialPreset, 10, FFT2D_SIZE));
  const paintingRef = useRef<boolean>(false);

  const scene = useMemo(() => generate2dScene(sceneId, FFT2D_SIZE), [sceneId]);
  const spectrum = useMemo(() => fft2dCentered(scene.corrupted, FFT2D_SIZE), [scene.corrupted]);

  const renderAll = useCallback(() => {
    drawGrayMatrix(inputCanvasRef.current, scene.corrupted, FFT2D_SIZE);

    // Draw masked k-space log magnitude
    const kCanvas = kCanvasRef.current;
    if (kCanvas) {
      const ctx = kCanvas.getContext("2d");
      const off = document.createElement("canvas");
      off.width = FFT2D_SIZE;
      off.height = FFT2D_SIZE;
      const octx = off.getContext("2d");
      if (ctx && octx) {
        const img = octx.createImageData(FFT2D_SIZE, FFT2D_SIZE);
        const mask = maskRef.current;
        for (let i = 0; i < FFT2D_SIZE * FFT2D_SIZE; i++) {
          const mag = Math.hypot(spectrum.re[i], spectrum.im[i]);
          const logVal = Math.log1p(mag) / Math.log1p(FFT2D_SIZE * 24);
          const norm = Math.max(0, Math.min(1, logVal));
          const m = mask[i];
          const p = i * 4;
          if (m < 0.5) {
            img.data[p] = 180;
            img.data[p + 1] = 35;
            img.data[p + 2] = 75;
            img.data[p + 3] = 255;
          } else {
            img.data[p] = Math.round(10 + norm * 45);
            img.data[p + 1] = Math.round(18 + norm * 220);
            img.data[p + 2] = Math.round(35 + norm * 220);
            img.data[p + 3] = 255;
          }
        }
        octx.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(off, 0, 0, kCanvas.width, kCanvas.height);
      }
    }

    // Apply mask & reconstruct via Inverse 2D FFT
    const maskedRe = new Float64Array(spectrum.re.length);
    const maskedIm = new Float64Array(spectrum.im.length);
    const mask = maskRef.current;
    for (let i = 0; i < mask.length; i++) {
      maskedRe[i] = spectrum.re[i] * mask[i];
      maskedIm[i] = spectrum.im[i] * mask[i];
    }
    const out = ifft2dCentered(maskedRe, maskedIm, FFT2D_SIZE);
    drawGrayMatrix(outputCanvasRef.current, out, FFT2D_SIZE);
  }, [scene.corrupted, spectrum]);

  useEffect(() => {
    if (initialPreset) setSceneId(initialPreset);
    if (initialMask) setMaskMode(initialMask);
  }, [initialPreset, initialMask]);

  useEffect(() => {
    maskRef.current = buildKSpaceMask(maskMode, sceneId, cutoffRadius, FFT2D_SIZE);
    setCustomPaintCount(0);
    renderAll();
  }, [maskMode, sceneId, cutoffRadius, renderAll]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateSignalsFft2d({
        scene_id: sceneId,
        mask_mode: maskMode,
        cutoff_radius: cutoffRadius,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sceneId, maskMode, cutoffRadius]);

  const paintMaskAt = (clientX: number, clientY: number) => {
    const canvas = kCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const gx = Math.floor(((clientX - rect.left) / rect.width) * FFT2D_SIZE);
    const gy = Math.floor(((clientY - rect.top) / rect.height) * FFT2D_SIZE);
    const c = FFT2D_SIZE / 2;
    const symX = FFT2D_SIZE - gx;
    const symY = FFT2D_SIZE - gy;

    const mask = maskRef.current;
    const rad = 2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy > 5) continue;
        for (const [px, py] of [
          [gx + dx, gy + dy],
          [symX - dx, symY - dy],
        ]) {
          if (px >= 0 && px < FFT2D_SIZE && py >= 0 && py < FFT2D_SIZE) {
            // Preserve DC (c,c) unless explicit high-pass requested
            if (Math.hypot(px - c, py - c) >= 1) {
              mask[py * FFT2D_SIZE + px] = 0;
            }
          }
        }
      }
    }
    setCustomPaintCount((n) => n + 1);
    renderAll();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            2D FFT k-Space Surgery &amp; Spatial Filtering
          </div>
          <h2 className="text-base font-bold text-white">
            Erase Periodic Stripes, Smooth Grain &amp; Extract Edges Directly in 2D k-Space
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {(["unfiltered", "notch_stripes", "lowpass", "highpass"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMaskMode(m)}
              className={`min-h-[40px] rounded-xl border px-3 py-1.5 font-semibold transition ${
                maskMode === m
                  ? "border-amber-500/50 bg-amber-500/20 text-amber-100"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
              }`}
            >
              {m === "notch_stripes"
                ? "Notch Out Stripes"
                : m === "lowpass"
                ? "Low-Pass Denoise"
                : m === "highpass"
                ? "High-Pass Edges"
                : "Reset (Unmasked)"}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Panel Spatial -> k-Space -> Inverse Output */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-2 text-center">
          <div className="text-xs font-bold text-slate-200">1. Input Image (x, y)</div>
          <canvas
            ref={inputCanvasRef}
            width={256}
            height={256}
            className="mx-auto w-full max-w-[256px] aspect-square rounded-xl border border-slate-800 bg-black"
          />
          <p className="text-[11px] text-slate-400">Corrupted spatial input before 2D FFT</p>
        </div>

        <div className="rounded-2xl border border-amber-500/35 bg-slate-900/80 p-3.5 space-y-2 text-center">
          <div className="text-xs font-bold text-amber-200 inline-flex items-center gap-1.5">
            <Eraser className="h-3.5 w-3.5" />
            2. Paint 2D k-Space Mask
          </div>
          <canvas
            ref={kCanvasRef}
            width={256}
            height={256}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              paintingRef.current = true;
              paintMaskAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (paintingRef.current) paintMaskAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              paintingRef.current = false;
            }}
            onPointerCancel={() => {
              paintingRef.current = false;
            }}
            style={{ touchAction: "none" }}
            className="mx-auto w-full max-w-[256px] aspect-square rounded-xl border border-amber-500/40 bg-black cursor-crosshair"
          />
          <p className="text-[11px] text-slate-400">
            Red = blocked conjugate k-space spikes ({customPaintCount > 0 ? "custom brush active" : "center = DC"})
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/35 bg-slate-900/80 p-3.5 space-y-2 text-center">
          <div className="text-xs font-bold text-emerald-200">3. Reconstructed IFFT Output</div>
          <canvas
            ref={outputCanvasRef}
            width={256}
            height={256}
            className="mx-auto w-full max-w-[256px] aspect-square rounded-xl border border-emerald-500/40 bg-black"
          />
          <p className="text-[11px] text-slate-400">Inverse 2D FFT updated live</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Sample Scenes</span>
            <button
              type="button"
              onClick={() => {
                maskRef.current = buildKSpaceMask("unfiltered", sceneId, cutoffRadius, FFT2D_SIZE);
                setMaskMode("unfiltered");
                renderAll();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Clear Mask
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSceneId(p.id);
                  setMaskMode(p.recommended_mode);
                }}
                className={`min-h-[42px] rounded-xl border px-3 py-2 text-left text-xs transition ${
                  sceneId === p.id
                    ? "border-amber-500/50 bg-amber-500/15 text-white"
                    : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600 hover:text-white"
                }`}
              >
                <div className="font-bold">{p.label}</div>
                <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{p.note}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Low-Pass / High-Pass Cutoff Radius</span>
                <span className="font-mono text-amber-300">{cutoffRadius} bins</span>
              </div>
              <input
                type="range"
                min={3}
                max={26}
                step={1}
                value={cutoffRadius}
                onChange={(e) => setCutoffRadius(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          {backendEval && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  k-Space Energy Retained: {backendEval.energy_retained_pct}%
                </span>
                {backendEval.snr_gain_db > 0 && (
                  <span className="font-mono text-emerald-300">+{backendEval.snr_gain_db} dB SNR</span>
                )}
              </div>
              <p className="text-slate-200 leading-relaxed">{backendEval.note}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
