import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, TrendingUp } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function BigORaceCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [n, setN] = useState(16);
  const [logAxis, setLogAxis] = useState(false);
  const [seen, setSeen] = useState({ smallN: false, expWall: false, logFlip: false });

  const stats = useMemo(() => {
    const o1 = 1;
    const oLog = Math.log2(n);
    const oN = n;
    const oNLog = n * Math.log2(n);
    const oN2 = n * n;
    const o2N = Math.pow(2, Math.min(n, 24));
    return { o1, oLog, oN, oNLog, oN2, o2N, saturated: n > 24 };
  }, [n]);

  useEffect(() => {
    if (n <= 8) setSeen((s) => (s.smallN ? s : { ...s, smallN: true }));
    if (n >= 16) setSeen((s) => (s.expWall ? s : { ...s, expWall: true }));
    if (logAxis) setSeen((s) => (s.logFlip ? s : { ...s, logFlip: true }));
  }, [n, logAxis]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const padL = 70;
    const padR = 28;
    const padT = 36;
    const padB = 46;
    const plotW = CANVAS_W - padL - padR;
    const plotH = CANVAS_H - padT - padB;

    const maxVal = logAxis ? Math.log10(Math.max(100, stats.oN2 * 2)) : Math.max(120, stats.oN2 * 1.15);
    const mapY = (v: number) => {
      const scaled = logAxis ? Math.log10(Math.max(1, v)) / maxVal : Math.min(1, v / maxVal);
      return padT + plotH * (1 - scaled);
    };

    // Gridlines
    ctx.strokeStyle = "#111b2e";
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const gy = padT + (g / 4) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(padL + plotW, gy);
      ctx.stroke();
    }

    // Curves up to current N
    const maxN = Math.max(8, n);
    const series: { label: string; color: string; fn: (k: number) => number }[] = [
      { label: "O(log N)", color: "#22c55e", fn: (k) => Math.log2(k) },
      { label: "O(N)", color: "#38bdf8", fn: (k) => k },
      { label: "O(N log N)", color: "#eab308", fn: (k) => k * Math.log2(k) },
      { label: "O(N²)", color: "#f97316", fn: (k) => k * k },
      { label: "O(2ⁿ)", color: "#f43f5e", fn: (k) => Math.pow(2, Math.min(k, 22)) },
    ];

    for (const s of series) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const k = 2 + (i / steps) * (maxN - 2);
        const px = padL + (i / steps) * plotW;
        const py = mapY(s.fn(k));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, Math.max(padT - 8, py));
      }
      ctx.stroke();
    }

    // Axes labels
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px Inter, system-ui, sans-serif";
    ctx.fillText(`Input N = 2 -> ${n} (${logAxis ? "Log10 Y Axis" : "Linear Y Axis"})`, padL, 22);
    ctx.fillText(`N = ${n}`, padL + plotW - 44, CANVAS_H - 16);
  }, [n, logAxis, stats]);

  const challenges: PlayChallengeItem[] = [
    { id: "smallN", title: "Compare Curves at Tiny N (N <= 8)", hint: "Slide N down to 8—even N² looks harmless briefly.", achieved: seen.smallN },
    { id: "expWall", title: "Hit the O(2ⁿ) Combinatorial Wall (N >= 16)", hint: "Slide N past 16 and watch 2ⁿ blast off the linear chart!", achieved: seen.expWall },
    { id: "logFlip", title: "Switch On Log10 Y-Axis Compression", hint: "Toggle Log10 View to fit O(2ⁿ), O(N²), and O(log N) simultaneously.", achieved: seen.logFlip },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              Big-O Operation Scaling Race
            </div>
            <p className="text-xs text-slate-400">
              Sweep input size N and watch constant multipliers vanish next to `O(log N)`, `O(N log N)`, `O(N²)`, and `O(2ⁿ)`.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="w-full rounded-xl border border-slate-800 bg-[#060b16]" />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">O(log₂ N)</div>
                <div className="text-sm font-bold text-emerald-300">{stats.oLog.toFixed(1)} ops</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">O(N log₂ N)</div>
                <div className="text-sm font-bold text-yellow-300">{Math.round(stats.oNLog).toLocaleString()} ops</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">O(N²)</div>
                <div className="text-sm font-bold text-orange-300">{stats.oN2.toLocaleString()} ops</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">O(2ⁿ)</div>
                <div className="text-sm font-bold text-rose-300">
                  {stats.saturated ? "> 16.7M+" : Math.round(stats.o2N).toLocaleString()} ops
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-cyan-300">
                  <span>Input Size (N)</span>
                  <span className="font-mono">{n}</span>
                </div>
                <input type="range" min={4} max={128} step={2} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-200">
                <span>Log₁₀ Y-Axis Compression</span>
                <input type="checkbox" checked={logAxis} onChange={(e) => setLogAxis(e.target.checked)} className="h-4 w-4 accent-cyan-400" />
              </label>

              <div className="flex flex-wrap gap-1.5">
                {[8, 16, 64, 128].map((val) => (
                  <button key={val} onClick={() => setN(val)} className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                    N = {val}
                  </button>
                ))}
                <button onClick={() => { setN(16); setLogAxis(false); }} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300">
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="algorithms"
        factoryName="Algorithms & Data Structures"
        accentColor="#06b6d4"
        tabId="bigo-lab"
        challenges={challenges}
        bridges={[
          { label: "Visual Algebra: Powers & Log₁₀ Scale Compression", factoryId: "algebra", tab: "exp-log-lab", note: "Log₂ halving counts and Log₁₀ axis view come straight from Algebra exponent inverses!" },
          { label: "Systems & C++: 64B L1 Cache Locality vs Big-O", factoryId: "systems", tab: "cache-lab", note: "Inside the same Big-O family, sequential array caches beat pointer chasing by 15×!" },
        ]}
      />
    </div>
  );
}
