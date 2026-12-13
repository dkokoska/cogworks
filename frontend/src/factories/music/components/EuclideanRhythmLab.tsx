import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

function bjorklund(pulses: number, steps: number): number[] {
  const k = Math.max(1, Math.min(steps, pulses));
  const out: number[] = [];
  for (let i = 0; i < steps; i++) {
    out.push(Math.floor(((i + 1) * k) / steps) > Math.floor((i * k) / steps) ? 1 : 0);
  }
  if (out[0] === 0 && out.includes(1)) {
    const idx = out.indexOf(1);
    return [...out.slice(idx), ...out.slice(0, idx)];
  }
  return out;
}

const RHYTHM_PRESETS = {
  tresillo: { label: "Tresillo E(3,8) vs Pulse E(4,8)", ka: 3, na: 8, kb: 4, nb: 8 },
  "3v4": { label: "3:4 Polyrhythm (3/12 vs 4/12)", ka: 3, na: 12, kb: 4, nb: 12 },
  bembe: { label: "West African Bembé E(7,12) vs 4/12", ka: 7, na: 12, kb: 4, nb: 12 },
};

export function EuclideanRhythmLab({
  initialPreset = "tresillo",
}: {
  initialPreset?: "tresillo" | "3v4" | "bembe";
}) {
  const [ka, setKa] = useState(RHYTHM_PRESETS[initialPreset].ka);
  const [na, setNa] = useState(RHYTHM_PRESETS[initialPreset].na);
  const [kb, setKb] = useState(RHYTHM_PRESETS[initialPreset].kb);
  const [nb, setNb] = useState(RHYTHM_PRESETS[initialPreset].nb);
  const [playing, setPlaying] = useState(false);
  const [tick, setTick] = useState(0);
  const [bpm, setBpm] = useState(110);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const p = RHYTHM_PRESETS[initialPreset];
    setKa(p.ka);
    setNa(p.na);
    setKb(p.kb);
    setNb(p.nb);
  }, [initialPreset]);

  const patA = useMemo(() => bjorklund(ka, na), [ka, na]);
  const patB = useMemo(() => bjorklund(kb, nb), [kb, nb]);

  useEffect(() => {
    if (!playing) return;
    const ms = Math.max(90, Math.round((60000 / bpm) / 2));
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 48);
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, bpm]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const S = 320;
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, S, S);

    const cx = S / 2;
    const cy = S / 2;

    const drawRing = (pat: number[], radius: number, color: string, curIdx: number) => {
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      const pts: [number, number][] = [];
      pat.forEach((hit, idx) => {
        const ang = (idx / pat.length) * Math.PI * 2 - Math.PI / 2;
        const px = cx + Math.cos(ang) * radius;
        const py = cy + Math.sin(ang) * radius;
        if (hit) pts.push([px, py]);
      });

      if (pts.length >= 2) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2;
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }

      pat.forEach((hit, idx) => {
        const ang = (idx / pat.length) * Math.PI * 2 - Math.PI / 2;
        const px = cx + Math.cos(ang) * radius;
        const py = cy + Math.sin(ang) * radius;
        const active = playing && idx === curIdx;
        ctx.fillStyle = active ? "#f8fafc" : hit ? color : "#1e293b";
        ctx.beginPath();
        ctx.arc(px, py, hit ? (active ? 9 : 7) : 4, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    drawRing(patA, 118, "#14b8a6", tick % patA.length);
    drawRing(patB, 72, "#d946ef", tick % patB.length);
  }, [patA, patB, tick, playing]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" data-music-rhythm-lab="true">
      <div className="rounded-2xl border border-teal-500/30 bg-slate-900/80 p-4 lg:col-span-5 flex flex-col items-center space-y-3">
        <div className="w-full flex items-center justify-between">
          <span className="text-sm font-bold text-white">Dual-Ring Euclidean Circle</span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause Wheel" : "Spin Groove"}
          </button>
        </div>
        <canvas ref={canvasRef} width={320} height={320} className="rounded-2xl border border-slate-800" />
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-7 space-y-4">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(RHYTHM_PRESETS) as (keyof typeof RHYTHM_PRESETS)[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                const p = RHYTHM_PRESETS[k];
                setKa(p.ka);
                setNa(p.na);
                setKb(p.kb);
                setNb(p.nb);
              }}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:border-teal-400"
            >
              {RHYTHM_PRESETS[k].label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-xl border border-teal-500/30 bg-slate-950 p-3 space-y-2">
            <div className="font-bold text-teal-300">Outer Ring E({ka}, {na})</div>
            <label className="block text-slate-400">
              Hits k = {ka}
              <input type="range" min={1} max={na} value={ka} onChange={(e) => setKa(Number(e.target.value))} className="w-full accent-teal-400" />
            </label>
            <label className="block text-slate-400">
              Steps n = {na}
              <input type="range" min={4} max={16} value={na} onChange={(e) => { const v = Number(e.target.value); setNa(v); setKa((k) => Math.min(k, v)); }} className="w-full accent-teal-400" />
            </label>
            <div className="font-mono text-[11px] text-teal-200">[{patA.join(" ")}]</div>
          </div>

          <div className="rounded-xl border border-fuchsia-500/30 bg-slate-950 p-3 space-y-2">
            <div className="font-bold text-fuchsia-300">Inner Ring E({kb}, {nb})</div>
            <label className="block text-slate-400">
              Hits k = {kb}
              <input type="range" min={1} max={nb} value={kb} onChange={(e) => setKb(Number(e.target.value))} className="w-full accent-fuchsia-400" />
            </label>
            <label className="block text-slate-400">
              Steps n = {nb}
              <input type="range" min={4} max={16} value={nb} onChange={(e) => { const v = Number(e.target.value); setNb(v); setKb((k) => Math.min(k, v)); }} className="w-full accent-fuchsia-400" />
            </label>
            <div className="font-mono text-[11px] text-fuchsia-200">[{patB.join(" ")}]</div>
          </div>
        </div>

        <label className="block text-xs text-slate-300">
          Tempo BPM: <span className="font-mono font-bold text-white">{bpm}</span>
          <input type="range" min={60} max={180} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="mt-1 w-full accent-teal-400" />
        </label>
      </div>
    </div>
  );
}
