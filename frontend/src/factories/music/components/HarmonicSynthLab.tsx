import { useEffect, useMemo, useRef, useState } from "react";
import { Volume2, Waves } from "lucide-react";

type WavePreset = "sine" | "triangle" | "saw" | "square";

const PRESETS: Record<WavePreset, { label: string; weights: number[] }> = {
  sine: { label: "Sine (Flute Pure)", weights: [1, 0, 0, 0, 0, 0, 0, 0] },
  triangle: { label: "Triangle (Warm)", weights: [1, 0, 0.11, 0, 0.04, 0, 0.02, 0] },
  square: { label: "Square (Clarinet Odd)", weights: [1, 0, 0.33, 0, 0.2, 0, 0.14, 0] },
  saw: { label: "Sawtooth (Violin/Brass)", weights: [1, 0.5, 0.33, 0.25, 0.2, 0.17, 0.14, 0.12] },
};

export function HarmonicSynthLab({ initialPreset = "saw" }: { initialPreset?: WavePreset }) {
  const [f0, setF0] = useState(220);
  const [weights, setWeights] = useState<number[]>(PRESETS[initialPreset].weights);
  const [activePreset, setActivePreset] = useState<WavePreset>(initialPreset);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setActivePreset(initialPreset);
    setWeights(PRESETS[initialPreset].weights);
  }, [initialPreset]);

  const metrics = useMemo(() => {
    const sumW = weights.reduce((a, b) => a + b, 0) || 1;
    const centroid = weights.reduce((acc, w, idx) => acc + w * (f0 * (idx + 1)), 0) / sumW;
    const brightness = Math.min(1, Math.max(0, (centroid - f0) / Math.max(1, f0 * 4.5)));
    const pts: number[] = [];
    let peak = 0;
    for (let i = 0; i < 160; i++) {
      const ph = (2 * Math.PI * i) / 160;
      const v = weights.reduce((acc, w, k) => acc + w * Math.sin((k + 1) * ph), 0);
      pts.push(v);
      peak = Math.max(peak, Math.abs(v));
    }
    const norm = peak > 1e-5 ? pts.map((v) => v / peak) : pts;
    return { centroid: Math.round(centroid), brightness: Number(brightness.toFixed(2)), waveform: norm };
  }, [f0, weights]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = 620;
    const H = 220;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();

    ctx.strokeStyle = "#d946ef";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    metrics.waveform.forEach((v, i) => {
      const x = (i / (metrics.waveform.length - 1)) * (W - 24) + 12;
      const y = H / 2 - v * (H * 0.38);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }, [metrics.waveform]);

  const playTone = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.04);
      master.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
      master.connect(ctx.destination);

      const sumW = weights.reduce((a, b) => a + b, 0) || 1;
      weights.forEach((w, idx) => {
        if (w <= 0.01) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = f0 * (idx + 1);
        g.gain.value = (w / sumW) * 0.85;
        osc.connect(g);
        g.connect(master);
        osc.start();
        osc.stop(ctx.currentTime + 1.05);
      });
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 1200);
    } catch {
      // safe no-op in headless/restricted browsers
    }
  };

  return (
    <div className="space-y-5" data-music-wave-lab="true">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PRESETS) as WavePreset[]).map((key) => (
            <button
              key={key}
              type="button"
              data-music-preset={key}
              onClick={() => {
                setActivePreset(key);
                setWeights(PRESETS[key].weights);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                activePreset === key
                  ? "border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-100"
                  : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
              }`}
            >
              {PRESETS[key].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={playTone}
          className="inline-flex items-center gap-1.5 rounded-xl bg-fuchsia-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-fuchsia-400"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Hear Composite Sound (1s)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-fuchsia-500/30 bg-slate-900/80 p-4 lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
              <Waves className="h-4 w-4 text-fuchsia-400" />
              Composite Waveform (One Cycle)
            </span>
            <span className="font-mono text-xs text-fuchsia-300" data-music-centroid="true">
              Centroid: {metrics.centroid} Hz · Brightness {Math.round(metrics.brightness * 100)}%
            </span>
          </div>
          <canvas ref={canvasRef} width={620} height={220} className="w-full rounded-xl border border-slate-800" />

          <div>
            <label className="mb-1 flex items-center justify-between text-xs text-slate-300">
              <span>Fundamental Frequency f₀</span>
              <span className="font-mono font-bold text-fuchsia-300">{f0} Hz</span>
            </label>
            <input
              type="range"
              min={110}
              max={520}
              step={2}
              value={f0}
              onChange={(e) => setF0(Number(e.target.value))}
              className="w-full accent-fuchsia-400"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5 space-y-2.5">
          <div className="text-sm font-bold text-white">Harmonic Partial Mixers (f₁ .. f₈)</div>
          {weights.map((w, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs">
              <span className="w-20 shrink-0 font-mono text-slate-300">
                {idx + 1}f₀ ({Math.round(f0 * (idx + 1))})
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={w}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setWeights((prev) => prev.map((x, k) => (k === idx ? val : x)));
                }}
                className="flex-1 accent-fuchsia-400"
              />
              <span className="w-10 text-right font-mono text-fuchsia-300">{w.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
