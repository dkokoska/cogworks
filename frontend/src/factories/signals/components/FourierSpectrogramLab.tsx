import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, Volume2, VolumeX } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { SignalsCurriculum, SignalsFourierResult } from "../../../core/types";
import { applyWindow, fftRadix2, synthesizeHarmonics } from "../signalsMath";

interface FourierSpectrogramLabProps {
  presets: SignalsCurriculum["fourier_presets"];
  initialPreset?: string;
}

export function FourierSpectrogramLab({
  presets,
  initialPreset = "square_wave",
}: FourierSpectrogramLabProps) {
  const [presetId, setPresetId] = useState<string>(initialPreset);
  const [fundamentalHz, setFundamentalHz] = useState<number>(220);
  const [harmonics, setHarmonics] = useState<number[]>([1.0, 0.0, 0.333, 0.0, 0.2, 0.0, 0.143, 0.0]);
  const [audioOn, setAudioOn] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<SignalsFourierResult | null>(null);

  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waterfallCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      setPresetId(id);
      if (p) {
        setFundamentalHz(p.fundamental_hz);
        setHarmonics([...p.harmonics]);
      }
    },
    [presets]
  );

  useEffect(() => {
    if (initialPreset) applyPreset(initialPreset);
  }, [initialPreset, applyPreset]);

  // Real-time Radix-2 FFT over synthesized cycles
  const fftBins = useMemo(() => {
    const N = 256;
    const raw = synthesizeHarmonics(harmonics, N, 6);
    const win = applyWindow(raw, "hann");
    const re = new Float64Array(win);
    const im = new Float64Array(N);
    fftRadix2(re, im, false);
    const mags: number[] = [];
    for (let k = 0; k <= 54; k++) {
      mags.push(Math.hypot(re[k], im[k]) / (N * 0.25));
    }
    return { raw, mags };
  }, [harmonics]);

  // Draw Time-Domain Waveform
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const sig = fftBins.raw;
    const maxAbs = Math.max(1.2, ...sig.map((v) => Math.abs(v)));
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < sig.length; i++) {
      const px = (i / (sig.length - 1)) * w;
      const py = h / 2 - (sig[i] / maxAbs) * (h * 0.42);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }, [fftBins]);

  // Append rolling Waterfall Spectrogram strip whenever harmonics change
  useEffect(() => {
    const wf = waterfallCanvasRef.current;
    if (!wf) return;
    const ctx = wf.getContext("2d");
    if (!ctx) return;
    const w = wf.width;
    const h = wf.height;

    const pushRow = () => {
      const img = ctx.getImageData(0, 0, w, h - 2);
      ctx.putImageData(img, 0, 2);
      const mags = fftBins.mags;
      const barW = w / mags.length;
      for (let i = 0; i < mags.length; i++) {
        const v = Math.max(0, Math.min(1, mags[i]));
        const r = Math.round(8 + Math.pow(v, 0.7) * 235);
        const g = Math.round(14 + Math.pow(v, 0.55) * 210);
        const b = Math.round(30 + (1 - v) * 80 + v * 165);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(i * barW, 0, Math.ceil(barW), 2);
      }
    };
    pushRow();
    const timer = window.setInterval(pushRow, 140);
    return () => window.clearInterval(timer);
  }, [fftBins]);

  // WebAudio cleanup & PeriodicWave update
  const stopAudio = useCallback(() => {
    try {
      oscRef.current?.stop();
    } catch {
      // ignore already stopped
    }
    oscRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
    gainRef.current = null;
    setAudioOn(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  useEffect(() => {
    if (!audioOn || !audioCtxRef.current || !oscRef.current) return;
    const ctx = audioCtxRef.current;
    oscRef.current.frequency.setTargetAtTime(fundamentalHz, ctx.currentTime, 0.02);
    const real = new Float32Array(9);
    const imag = new Float32Array(9);
    for (let i = 0; i < 8; i++) imag[i + 1] = harmonics[i] || 0;
    const wave = ctx.createPeriodicWave(real, imag);
    oscRef.current.setPeriodicWave(wave);
  }, [audioOn, harmonics, fundamentalHz]);

  const toggleAudio = () => {
    if (audioOn) {
      stopAudio();
      return;
    }
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    const gain = ctx.createGain();
    gain.gain.value = 0.14;
    const osc = ctx.createOscillator();
    const real = new Float32Array(9);
    const imag = new Float32Array(9);
    for (let i = 0; i < 8; i++) imag[i + 1] = harmonics[i] || 0;
    osc.setPeriodicWave(ctx.createPeriodicWave(real, imag));
    osc.frequency.value = fundamentalHz;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    audioCtxRef.current = ctx;
    oscRef.current = osc;
    gainRef.current = gain;
    setAudioOn(true);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateSignalsFourier({ harmonics, fundamental_hz: fundamentalHz })
      .then((res) => {
        if (!cancelled) setAnalysis(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [harmonics, fundamentalHz]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            Fourier Additive Synthesizer &amp; Live Waterfall Spectrogram
          </div>
          <h2 className="text-base font-bold text-white">
            Sculpt 8 Harmonic Partials — Hear Timbre &amp; Verify Parseval Energy
          </h2>
        </div>

        <button
          type="button"
          onClick={toggleAudio}
          className={`min-h-[40px] inline-flex items-center gap-2 rounded-xl border px-4 py-1.5 text-xs font-semibold transition ${
            audioOn
              ? "border-cyan-400/60 bg-cyan-500/25 text-cyan-100"
              : "border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-500/40 hover:text-white"
          }`}
        >
          {audioOn ? <Volume2 className="h-4 w-4 text-cyan-300" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          {audioOn ? "Sound ON (Click to Mute)" : "Listen (WebAudio Muted)"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-cyan-300">Time-Domain Waveform</span>
              <span className="font-mono text-slate-400">f₀ = {fundamentalHz} Hz</span>
            </div>
            <canvas ref={waveCanvasRef} width={520} height={150} className="w-full h-36 rounded-xl border border-slate-800 bg-[#060b14]" />

            <div className="flex justify-between text-xs pt-1">
              <span className="font-bold uppercase tracking-wider text-sky-300">Radix-2 FFT Magnitude Spectrum</span>
              <span className="font-mono text-slate-400">Bins 0..54</span>
            </div>
            <svg viewBox="0 0 520 110" className="w-full h-28 rounded-xl border border-slate-800 bg-[#060b14]">
              {fftBins.mags.map((m, idx) => {
                const bh = Math.min(92, m * 88);
                const x = idx * (520 / fftBins.mags.length);
                return (
                  <rect
                    key={idx}
                    x={x + 1}
                    y={102 - bh}
                    width={Math.max(3, 520 / fftBins.mags.length - 2)}
                    height={bh}
                    fill={m > 0.12 ? "#22d3ee" : "#334155"}
                    rx="1"
                  />
                );
              })}
            </svg>

            <div className="flex justify-between text-xs pt-1">
              <span className="font-bold uppercase tracking-wider text-emerald-300">Rolling Waterfall Spectrogram</span>
              <span className="font-mono text-slate-400">Time ↓ · Freq →</span>
            </div>
            <canvas ref={waterfallCanvasRef} width={520} height={110} className="w-full h-28 rounded-xl border border-slate-800 bg-[#060b14]" />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Waveform Timbres</div>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[40px] rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                    presetId === p.id
                      ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-100"
                      : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <label className="block space-y-1 text-xs pt-2">
              <div className="flex justify-between">
                <span className="text-slate-300">Fundamental Pitch f₀</span>
                <span className="font-mono text-cyan-300">{fundamentalHz} Hz</span>
              </div>
              <input
                type="range"
                min={110}
                max={660}
                step={5}
                value={fundamentalHz}
                onChange={(e) => setFundamentalHz(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>

            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Harmonic Amplitudes (1f – 8f)</div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                {harmonics.map((amp, idx) => (
                  <label key={idx} className="block space-y-0.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-300">{idx + 1}f₀ ({(idx + 1) * fundamentalHz} Hz)</span>
                      <span className="font-mono text-cyan-300">{amp.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={amp}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setHarmonics((prev) => prev.map((x, j) => (j === idx ? val : x)));
                        setPresetId("custom");
                      }}
                      className="w-full accent-sky-400"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {analysis && (
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-cyan-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Parseval &amp; Spectral Telemetry
                </span>
                <span className="font-mono text-emerald-300">ΔParseval = {analysis.parseval_diff}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px] text-slate-200">
                <div>RMS: <strong>{analysis.rms_power}</strong></div>
                <div>THD: <strong>{analysis.thd_pct}%</strong></div>
                <div>Centroid: <strong>{analysis.spectral_centroid_hz} Hz</strong></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
