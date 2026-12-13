import { useEffect, useMemo, useRef, useState } from "react";
import { Activity } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function GcFramePacingCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<"raii" | "gc">("gc");
  const [allocKb, setAllocKb] = useState(512);
  const [seen, setSeen] = useState({ gcSpike: false, raiiFlat: false, heavyChurn: false });

  const sim = useMemo(() => {
    const frames: { f: number; ms: number; over: boolean }[] = [];
    const base = mode === "raii" ? 6.4 : 8.1;
    let heap = 0;
    const cap = 1200;
    for (let f = 1; f <= 30; f++) {
      let ms = base + ((f * 5) % 4) * 0.4;
      if (mode === "gc") {
        heap += allocKb;
        if (heap >= cap) {
          ms += 13.5 + allocKb / 220;
          heap = 120;
        }
      }
      frames.push({ f, ms, over: ms > 16.67 });
    }
    const maxMs = Math.max(...frames.map((x) => x.ms));
    const hitches = frames.filter((x) => x.over).length;
    return { frames, maxMs, hitches };
  }, [mode, allocKb]);

  useEffect(() => {
    if (mode === "gc" && sim.hitches > 0) setSeen((s) => (s.gcSpike ? s : { ...s, gcSpike: true }));
    if (mode === "raii" && sim.hitches === 0) setSeen((s) => (s.raiiFlat ? s : { ...s, raiiFlat: true }));
    if (allocKb >= 800) setSeen((s) => (s.heavyChurn ? s : { ...s, heavyChurn: true }));
  }, [mode, sim.hitches, allocKb]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const padL = 56;
    const padR = 26;
    const bottomY = CANVAS_H - 44;
    const topY = 38;
    const h = bottomY - topY;
    const maxY = 32;
    const toY = (ms: number) => bottomY - (Math.min(maxY, ms) / maxY) * h;

    // 16.67ms 60fps target threshold line
    const targetY = toY(16.67);
    ctx.strokeStyle = "#f43f5e";
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(padL, targetY);
    ctx.lineTo(CANVAS_W - padR, targetY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fda4af";
    ctx.font = "bold 11px Inter, sans-serif";
    ctx.fillText("60 FPS DEADLINE (16.67 ms)", padL + 8, targetY - 6);

    const slotW = (CANVAS_W - padL - padR) / sim.frames.length;
    sim.frames.forEach((fr, idx) => {
      const x = padL + idx * slotW + 2;
      const y = toY(fr.ms);
      ctx.fillStyle = fr.over ? "#f43f5e" : mode === "raii" ? "#22d3ee" : "#a855f7";
      ctx.fillRect(x, y, Math.max(6, slotW - 5), bottomY - y);
    });

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, topY);
    ctx.lineTo(padL, bottomY);
    ctx.lineTo(CANVAS_W - padR, bottomY);
    ctx.stroke();
  }, [sim.frames, mode]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "gc-spike",
      title: "Trigger Red 60fps GC Hitch Spikes",
      hint: "In Stop-the-World GC mode, push allocation above 350 KB/frame to miss 16.67 ms.",
      achieved: seen.gcSpike,
    },
    {
      id: "gc-raii",
      title: "Lock Flat 0-Hitch Pacing With C++ RAII",
      hint: "Switch to `C++ RAII / Pooled` to eliminate GC pause spikes cleanly.",
      achieved: seen.raiiFlat,
    },
    {
      id: "gc-churn",
      title: "Stress Test Heavy Per-Frame Allocation (≥ 800 KB)",
      hint: "Crank frame churn high and compare RAII Pools vs GC spikes.",
      achieved: seen.heavyChurn,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
              <Activity className="h-3.5 w-3.5" />
              <span>60fps Frame Pacing: C++ RAII Pools vs. Stop-the-World GC</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Watch short-lived heap churn blow past the red `16.67 ms` vsync deadline compared to deterministic RAII!
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              className="w-full rounded-xl border border-slate-800 bg-[#060b16]"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Worst Frame Spike</div>
                <div className={`font-mono text-lg font-bold ${sim.maxMs > 16.67 ? "text-rose-400" : "text-cyan-300"}`}>
                  {sim.maxMs.toFixed(1)} ms
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Hitches (&gt;16.6ms)</div>
                <div className={`font-mono text-lg font-bold ${sim.hitches > 0 ? "text-rose-400" : "text-emerald-300"}`}>
                  {sim.hitches} / 30
                </div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div className="flex gap-1.5">
                <button
                  onClick={() => setMode("gc")}
                  className={`flex-1 rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    mode === "gc" ? "border-purple-400 bg-purple-500/20 text-purple-200" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  Stop-the-World GC
                </button>
                <button
                  onClick={() => setMode("raii")}
                  className={`flex-1 rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    mode === "raii" ? "border-cyan-400 bg-cyan-500/20 text-cyan-200" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  C++ RAII / Pooled
                </button>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Temp Heap Churn / Frame</span>
                  <span className="font-mono text-purple-300">{allocKb} KB</span>
                </div>
                <input
                  type="range"
                  min={64}
                  max={1024}
                  step={64}
                  value={allocKb}
                  onChange={(e) => setAllocKb(Number(e.target.value))}
                  className="w-full accent-purple-400"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="systems"
        factoryName="Systems, Memory & C++ Architecture"
        accentColor="#a855f7"
        tabId="gc-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Game Engineering: Quadtrees & Frame-Budget Simulation",
            factoryId: "gameeng",
            tab: "quadtree-lab",
            note: "Combine spatial Quadtrees + RAII Object Pools to hold rock-steady 60–120fps under hundreds of actors!",
          },
        ]}
      />
    </div>
  );
}
