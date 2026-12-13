import { useEffect, useMemo, useRef, useState } from "react";
import { Cpu, Play, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 420;
const GRID_N = 8;
const CACHE_LINE_ELEMS = 4;

export function CacheLocalityCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { simSpeed } = useLearningMode();

  const [order, setOrder] = useState<"row" | "col">("row");
  const [stepIdx, setStepIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [seen, setSeen] = useState({ rowRun: false, colRun: false, highHit: false });

  const traversal = useMemo(() => {
    const seq: { r: number; c: number; idx: number; hit: boolean }[] = [];
    const loadedLines = new Set<number>();
    for (let k = 0; k < GRID_N * GRID_N; k++) {
      const r = order === "row" ? Math.floor(k / GRID_N) : k % GRID_N;
      const c = order === "row" ? k % GRID_N : Math.floor(k / GRID_N);
      const flatIdx = r * GRID_N + c;
      const lineId = Math.floor(flatIdx / CACHE_LINE_ELEMS);
      const hit = loadedLines.has(lineId);
      if (!hit) {
        if (loadedLines.size >= 4) {
          const oldest = loadedLines.values().next().value;
          if (oldest !== undefined) loadedLines.delete(oldest);
        }
        loadedLines.add(lineId);
      }
      seq.push({ r, c, idx: flatIdx, hit });
    }
    return seq;
  }, [order]);

  const progress = useMemo(() => {
    const slice = traversal.slice(0, stepIdx);
    const hits = slice.filter((s) => s.hit).length;
    const misses = slice.length - hits;
    const hitRate = slice.length > 0 ? (hits / slice.length) * 100 : 0;
    const cycles = hits * 4 + misses * 140;
    return { hits, misses, hitRate, cycles };
  }, [traversal, stepIdx]);

  useEffect(() => {
    if (stepIdx >= 32 && order === "row") setSeen((s) => (s.rowRun ? s : { ...s, rowRun: true }));
    if (stepIdx >= 32 && order === "col") setSeen((s) => (s.colRun ? s : { ...s, colRun: true }));
    if (progress.hitRate >= 70 && stepIdx >= 20) setSeen((s) => (s.highHit ? s : { ...s, highHit: true }));
  }, [stepIdx, order, progress.hitRate]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= GRID_N * GRID_N) {
          setRunning(false);
          return prev;
        }
        return prev + 1;
      });
    }, Math.max(25, Math.round(70 / simSpeed)));
    return () => window.clearInterval(id);
  }, [running, simSpeed]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const cell = 38;
    const startX = 64;
    const startY = 58;

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 11.5px Inter, sans-serif";
    ctx.fillText(`2D MATRIX IN LINEAR RAM (Row-Major · 4-element L1 Cache Lines)`, startX, 34);

    const visitedMap = new Map<string, boolean>();
    for (let i = 0; i < stepIdx && i < traversal.length; i++) {
      const it = traversal[i];
      visitedMap.set(`${it.r}-${it.c}`, it.hit);
    }
    const active = stepIdx > 0 && stepIdx <= traversal.length ? traversal[stepIdx - 1] : null;

    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const px = startX + c * (cell + 6);
        const py = startY + r * (cell + 4);
        const hit = visitedMap.get(`${r}-${c}`);
        const isCur = active && active.r === r && active.c === c;

        ctx.fillStyle =
          hit === undefined ? "#0f172a" : hit ? "rgba(16, 185, 129, 0.28)" : "rgba(244, 63, 94, 0.28)";
        ctx.strokeStyle = isCur ? "#fde047" : hit === undefined ? "#1e293b" : hit ? "#10b981" : "#f43f5e";
        ctx.lineWidth = isCur ? 2.5 : 1.2;
        ctx.fillRect(px, py, cell, cell);
        ctx.strokeRect(px, py, cell, cell);

        ctx.fillStyle = "#cbd5e1";
        ctx.font = "10px ui-monospace, monospace";
        ctx.fillText(`L${Math.floor((r * GRID_N + c) / CACHE_LINE_ELEMS)}`, px + 8, py + 23);
      }
    }

    // Right legend inside canvas
    const rx = 470;
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 12px Inter, sans-serif";
    ctx.fillText("L1 CACHE LINE RULES:", rx, 74);
    ctx.fillStyle = "#34d399";
    ctx.font = "11.5px Inter, sans-serif";
    ctx.fillText("Green Cell = L1 Cache HIT (~4 CPU cycles)", rx, 102);
    ctx.fillStyle = "#fb7185";
    ctx.fillText("Red Cell   = DRAM Cache MISS (~140 cycles!)", rx, 126);
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Each cold miss pulls 4 adjacent elements", rx, 162);
    ctx.fillText("(L0, L1, ... L15) cleanly into fast L1.", rx, 180);
  }, [stepIdx, traversal]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "cache-row",
      title: "Run Row-Major Contiguous Scan",
      hint: "Select `Row-Major` and click `Run Scan` past 32 reads to see 75% L1 hits!",
      achieved: seen.rowRun,
    },
    {
      id: "cache-col",
      title: "Expose Column-Major Cache Thrashing",
      hint: "Switch to `Column-Major` and watch nearly every read trigger a slow red DRAM miss!",
      achieved: seen.colRun,
    },
    {
      id: "cache-hit70",
      title: "Hold ≥ 70% L1 Spatial Cache Hit Rate",
      hint: "Keep sequential access aligned inside 4-element cache chunks.",
      achieved: seen.highHit,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Cpu className="h-3.5 w-3.5" />
              <span>64-Byte L1 Cache Lines &amp; Spatial Locality Race</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Compare `Row-Major` sequential scanning against strided `Column-Major` jumps across RAM.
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
                <div className="text-[10px] uppercase text-slate-400">L1 Hit Rate</div>
                <div className="font-mono text-lg font-bold text-emerald-300">{progress.hitRate.toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Total CPU Cycles</div>
                <div className="font-mono text-lg font-bold text-yellow-300">{progress.cycles}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Cache Hits</div>
                <div className="font-mono text-sm font-bold text-emerald-300">{progress.hits}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">DRAM Misses</div>
                <div className="font-mono text-sm font-bold text-rose-300">{progress.misses}</div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div className="flex gap-1.5">
                <button
                  onClick={() => { setOrder("row"); setStepIdx(0); setRunning(false); }}
                  className={`flex-1 rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    order === "row" ? "border-emerald-400 bg-emerald-500/20 text-emerald-200" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  Row-Major (Fast)
                </button>
                <button
                  onClick={() => { setOrder("col"); setStepIdx(0); setRunning(false); }}
                  className={`flex-1 rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    order === "col" ? "border-rose-400 bg-rose-500/20 text-rose-200" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  Column-Major (Thrash)
                </button>
              </div>

              <button
                onClick={() => { if (stepIdx >= GRID_N * GRID_N) setStepIdx(0); setRunning(true); }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 font-bold text-slate-950 hover:bg-emerald-400"
              >
                <Play className="h-3.5 w-3.5" />
                Run Cache Traversal
              </button>

              <button
                onClick={() => { setStepIdx(0); setRunning(false); }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-semibold text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Cache
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="systems"
        factoryName="Systems, Memory & C++ Architecture"
        accentColor="#10b981"
        tabId="cache-lab"
        challenges={challenges}
        bridges={[
          {
            label: "LLMs: KV Cache VRAM & Memory Bandwidth Bottlenecks",
            factoryId: "llm",
            tab: "samp-lab",
            note: "LLM token generation speed is governed completely by memory bandwidth—not FLOPs!",
          },
        ]}
      />
    </div>
  );
}
