import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ShieldCheck, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { SignalsCurriculum, SignalsNyquistResult } from "../../../core/types";
import { applyWindow, computeAliasedFrequency, fftRadix2 } from "../signalsMath";

interface NyquistAliasingLabProps {
  presets: SignalsCurriculum["nyquist_presets"];
  initialPreset?: string;
}

export function NyquistAliasingLab({
  presets,
  initialPreset = "wagon_wheel_alias",
}: NyquistAliasingLabProps) {
  const [presetId, setPresetId] = useState<string>(initialPreset);
  const [signalHz, setSignalHz] = useState<number>(17.0);
  const [sampleRateHz, setSampleRateHz] = useState<number>(20.0);
  const [antiAlias, setAntiAlias] = useState<boolean>(false);
  const [windowType, setWindowType] = useState<"rectangular" | "hann" | "blackman">("rectangular");
  const [analysis, setAnalysis] = useState<SignalsNyquistResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      setPresetId(id);
      if (p) {
        setSignalHz(p.signal_hz);
        setSampleRateHz(p.sample_rate_hz);
        setAntiAlias(p.anti_alias);
        setWindowType(p.window_type);
      }
    },
    [presets]
  );

  useEffect(() => {
    if (initialPreset) applyPreset(initialPreset);
  }, [initialPreset, applyPreset]);

  const aliasInfo = useMemo(
    () => computeAliasedFrequency(signalHz, sampleRateHz),
    [signalHz, sampleRateHz]
  );

  // Draw Continuous True Wave, Sample Points & Aliased Phantom
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const durationSec = 1.0;

    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const effectiveAmp = aliasInfo.isAliased && antiAlias ? 0.12 : 1.0;

    // 1. True Analog Input (cyan)
    ctx.strokeStyle = "rgba(34, 211, 238, 0.72)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let px = 0; px <= w; px++) {
      const t = (px / w) * durationSec;
      const y = h / 2 - Math.sin(2 * Math.PI * signalHz * t) * effectiveAmp * (h * 0.36);
      if (px === 0) ctx.moveTo(px, y);
      else ctx.lineTo(px, y);
    }
    ctx.stroke();

    // 2. Reconstructed Aliased Wave when f_sig > f_s/2 (amber dashed)
    if (aliasInfo.isAliased && !antiAlias) {
      // Sign flip parity occurs when closest multiple wraps across odd half-band
      const k = Math.round(signalHz / sampleRateHz);
      const foldedFreq = signalHz - k * sampleRateHz; // signed frequency
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let px = 0; px <= w; px++) {
        const t = (px / w) * durationSec;
        const y = h / 2 - Math.sin(2 * Math.PI * foldedFreq * t) * (h * 0.36);
        if (px === 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 3. Discrete ADC Samples at n / f_s
    const nSamples = Math.max(2, Math.floor(sampleRateHz * durationSec));
    for (let n = 0; n <= nSamples; n++) {
      const t = n / sampleRateHz;
      if (t > durationSec) break;
      const px = (t / durationSec) * w;
      const py = h / 2 - Math.sin(2 * Math.PI * signalHz * t) * effectiveAmp * (h * 0.36);
      ctx.fillStyle = aliasInfo.isAliased && !antiAlias ? "#f59e0b" : "#34d399";
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [signalHz, sampleRateHz, antiAlias, aliasInfo]);

  // Compute live windowed dB spectrum showing leakage suppression
  const leakageSpectrumDb = useMemo(() => {
    const N = 128;
    const raw = new Float64Array(N);
    const freqToSample = antiAlias && aliasInfo.isAliased ? aliasInfo.nyquistHz * 0.4 : signalHz;
    for (let n = 0; n < N; n++) {
      raw[n] = Math.sin((2 * Math.PI * freqToSample * n) / Math.max(8, sampleRateHz));
    }
    const win = applyWindow(raw, windowType);
    const re = new Float64Array(win);
    const im = new Float64Array(N);
    fftRadix2(re, im, false);
    const mags: number[] = [];
    for (let k = 0; k < N / 2; k++) {
      const mag = Math.hypot(re[k], im[k]) / (N * 0.25);
      mags.push(Math.max(-65, 20 * Math.log10(Math.max(1e-4, mag))));
    }
    return mags;
  }, [signalHz, sampleRateHz, antiAlias, windowType, aliasInfo]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateSignalsNyquist({
        signal_hz: signalHz,
        sample_rate_hz: sampleRateHz,
        anti_alias: antiAlias,
        window_type: windowType,
      })
      .then((res) => {
        if (!cancelled) setAnalysis(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [signalHz, sampleRateHz, antiAlias, windowType]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
            Nyquist–Shannon Sampling &amp; Window Leakage Lab
          </div>
          <h2 className="text-base font-bold text-white">
            Catch Backward Phantom Aliases &amp; Compare Rectangular vs. Hann/Blackman Windows
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300">
            f_N = <strong className="text-teal-300">{aliasInfo.nyquistHz.toFixed(1)} Hz</strong>
          </span>
          <span
            className={`rounded-lg border px-2.5 py-1 font-bold ${
              aliasInfo.isAliased && !antiAlias
                ? "border-amber-500/45 bg-amber-500/15 text-amber-200"
                : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            {aliasInfo.isAliased && !antiAlias
              ? `ALIAS: ${aliasInfo.aliasHz.toFixed(1)} Hz`
              : "CLEAN CAPTURE"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-cyan-300">Analog Signal vs ADC Samples</span>
              <span className="text-[11px] text-slate-400">Cyan: True Analog · Amber Dashed: Aliased Fit</span>
            </div>
            <canvas ref={canvasRef} width={540} height={190} className="w-full h-44 rounded-xl border border-slate-800 bg-[#060b14]" />

            <div className="flex justify-between text-xs pt-2">
              <span className="font-bold uppercase tracking-wider text-teal-300">
                FFT Leakage Magnitude (dB) — {windowType.toUpperCase()}
              </span>
              <span className="font-mono text-[11px] text-slate-400">0 dB .. −65 dB</span>
            </div>
            <svg viewBox="0 0 540 120" className="w-full h-28 rounded-xl border border-slate-800 bg-[#060b14]">
              {leakageSpectrumDb.map((db, idx) => {
                const norm = Math.max(0, (db + 65) / 65);
                const bh = norm * 102;
                const x = idx * (540 / leakageSpectrumDb.length);
                return (
                  <rect
                    key={idx}
                    x={x + 1}
                    y={112 - bh}
                    width={Math.max(3, 540 / leakageSpectrumDb.length - 2)}
                    height={bh}
                    fill={db > -18 ? "#2dd4bf" : "#475569"}
                    rx="1"
                  />
                );
              })}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">Analog Input Frequency f_sig</span>
                <span className="font-mono text-cyan-300">{signalHz.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min={1}
                max={36}
                step={0.2}
                value={signalHz}
                onChange={(e) => {
                  setSignalHz(Number(e.target.value));
                  setPresetId("custom");
                }}
                className="w-full accent-cyan-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">ADC Sample Rate f_s</span>
                <span className="font-mono text-emerald-300">{sampleRateHz.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min={6}
                max={48}
                step={0.5}
                value={sampleRateHz}
                onChange={(e) => {
                  setSampleRateHz(Number(e.target.value));
                  setPresetId("custom");
                }}
                className="w-full accent-emerald-400"
              />
            </label>

            <button
              type="button"
              onClick={() => setAntiAlias((v) => !v)}
              className={`min-h-[42px] w-full flex items-center justify-between rounded-xl border px-3.5 py-2 font-semibold transition ${
                antiAlias
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-100"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Analog Anti-Aliasing Filter (Before ADC)
              </span>
              <span>{antiAlias ? "ON" : "OFF"}</span>
            </button>

            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">FFT Taper Window</div>
              <div className="grid grid-cols-3 gap-2">
                {(["rectangular", "hann", "blackman"] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWindowType(w)}
                    className={`min-h-[40px] rounded-xl border px-2 py-1.5 font-semibold capitalize transition ${
                      windowType === w
                        ? "border-teal-500/50 bg-teal-500/15 text-teal-100"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:text-white"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Sampling Scenarios</div>
            <div className="space-y-1.5">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[40px] w-full rounded-xl border px-3 py-2 text-left text-xs transition ${
                    presetId === p.id
                      ? "border-teal-500/50 bg-teal-500/15 text-white"
                      : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <div className="font-bold">{p.label}</div>
                  <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{p.note}</div>
                </button>
              ))}
            </div>
          </div>

          {analysis && (
            <div className="rounded-2xl border border-teal-500/30 bg-teal-500/10 p-4 space-y-1 text-xs">
              <div className="font-bold text-teal-200 inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                {analysis.window_label}
              </div>
              <p className="text-slate-200 leading-relaxed">{analysis.verdict}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
