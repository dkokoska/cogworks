import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Layers, Plus, RotateCcw, Trash2 } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

interface StackFrame {
  id: number;
  name: string;
  localVar: string;
  heapTargetId: number | null;
}

interface HeapBlock {
  id: number;
  addr: string;
  label: string;
  freed: boolean;
  bytes: number;
}

export function StackHeapCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nextIdRef = useRef(10);

  const [stack, setStack] = useState<StackFrame[]>([
    { id: 1, name: "main()", localVar: "level = 1", heapTargetId: null },
  ]);
  const [heap, setHeap] = useState<HeapBlock[]>([]);
  const [danglingHits, setDanglingHits] = useState(0);
  const [seen, setSeen] = useState({ leaked: false, dangling: false, cleanFree: false });

  const stats = useMemo(() => {
    const activePtrTargets = new Set(stack.map((s) => s.heapTargetId).filter((x): x is number => x !== null));
    const leakedCount = heap.filter((h) => !h.freed && !activePtrTargets.has(h.id)).length;
    const danglingCount = stack.filter((s) => s.heapTargetId !== null && heap.find((h) => h.id === s.heapTargetId)?.freed).length;
    return {
      stackDepth: stack.length,
      heapLive: heap.filter((h) => !h.freed).length,
      leakedCount,
      danglingCount,
    };
  }, [stack, heap]);

  useEffect(() => {
    if (stats.leakedCount > 0) setSeen((s) => (s.leaked ? s : { ...s, leaked: true }));
    if (stats.danglingCount > 0 || danglingHits > 0) setSeen((s) => (s.dangling ? s : { ...s, dangling: true }));
  }, [stats.leakedCount, stats.danglingCount, danglingHits]);

  const callFrame = (name: string, localVar: string) => {
    if (stack.length >= 5) return;
    nextIdRef.current += 1;
    setStack((s) => [...s, { id: nextIdRef.current, name, localVar, heapTargetId: null }]);
  };

  const mallocForTopFrame = () => {
    nextIdRef.current += 1;
    const hid = nextIdRef.current;
    const addr = `0x${(0x2000 + hid * 64).toString(16).toUpperCase()}`;
    setHeap((h) => [...h.slice(-4), { id: hid, addr, label: "MeshBuffer", freed: false, bytes: 1024 }]);
    setStack((prev) =>
      prev.map((frame, idx) => (idx === prev.length - 1 ? { ...frame, heapTargetId: hid } : frame))
    );
  };

  const popFrame = () => {
    if (stack.length <= 1) return;
    setStack((s) => s.slice(0, -1));
  };

  const freeLatestLive = () => {
    const target = [...heap].reverse().find((h) => !h.freed);
    if (!target) return;
    const topHadPtr = stack.some((s) => s.heapTargetId === target.id);
    if (topHadPtr) setDanglingHits((n) => n + 1);
    else setSeen((s) => (s.cleanFree ? s : { ...s, cleanFree: true }));
    setHeap((h) => h.map((b) => (b.id === target.id ? { ...b, freed: true } : b)));
  };

  const resetAll = () => {
    setStack([{ id: 1, name: "main()", localVar: "level = 1", heapTargetId: null }]);
    setHeap([]);
  };

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Titles & regions
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 38, 355, CANVAS_H - 60);
    ctx.strokeRect(475, 38, 360, CANVAS_H - 60);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 12px Inter, sans-serif";
    ctx.fillText("CALL STACK (LIFO · Fast Auto-Pop)", 34, 28);
    ctx.fillStyle = "#c084fc";
    ctx.fillText("DYNAMIC HEAP RAM (Explicit free / RAII)", 485, 28);

    // Draw Stack Frames bottom-to-top
    const frameCoords = new Map<number, { x: number; y: number }>();
    stack.forEach((f, idx) => {
      const y = CANVAS_H - 86 - idx * 64;
      const isTop = idx === stack.length - 1;
      const targetHeap = f.heapTargetId ? heap.find((h) => h.id === f.heapTargetId) : undefined;
      const isDangling = Boolean(targetHeap?.freed);

      ctx.fillStyle = isDangling ? "rgba(244, 63, 94, 0.16)" : isTop ? "rgba(56, 189, 248, 0.16)" : "#0f172a";
      ctx.strokeStyle = isDangling ? "#f43f5e" : isTop ? "#38bdf8" : "#334155";
      ctx.lineWidth = isTop || isDangling ? 2 : 1.2;
      ctx.fillRect(42, y, 318, 52);
      ctx.strokeRect(42, y, 318, 52);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 12px ui-monospace, monospace";
      ctx.fillText(`${f.name}`, 54, y + 21);
      ctx.fillStyle = isDangling ? "#fda4af" : "#94a3b8";
      ctx.font = "11px ui-monospace, monospace";
      const ptrNote = targetHeap ? `ptr -> ${targetHeap.addr}${targetHeap.freed ? " [DANGLING!]" : ""}` : f.localVar;
      ctx.fillText(ptrNote, 54, y + 39);

      if (f.heapTargetId) {
        frameCoords.set(f.heapTargetId, { x: 360, y: y + 26 });
      }
    });

    // Draw Heap Blocks
    const activePtrTargets = new Set(stack.map((s) => s.heapTargetId).filter((x): x is number => x !== null));
    heap.forEach((b, idx) => {
      const y = 56 + idx * 66;
      const leaked = !b.freed && !activePtrTargets.has(b.id);
      ctx.fillStyle = b.freed
        ? "rgba(71, 85, 105, 0.25)"
        : leaked
        ? "rgba(249, 115, 22, 0.18)"
        : "rgba(168, 85, 247, 0.18)";
      ctx.strokeStyle = b.freed ? "#475569" : leaked ? "#f97316" : "#a855f7";
      ctx.lineWidth = leaked ? 2.2 : 1.5;
      ctx.fillRect(495, y, 322, 52);
      ctx.strokeRect(495, y, 322, 52);

      ctx.fillStyle = b.freed ? "#94a3b8" : "#f8fafc";
      ctx.font = "bold 12px ui-monospace, monospace";
      ctx.fillText(`${b.addr} · ${b.label} (${b.bytes} B)`, 508, y + 21);
      ctx.fillStyle = b.freed ? "#fda4af" : leaked ? "#fdba74" : "#d8b4fe";
      ctx.font = "11px Inter, sans-serif";
      ctx.fillText(
        b.freed ? "FREED (reclaimed by allocator)" : leaked ? "MEMORY LEAK! (Lost last pointer)" : "LIVE OWNED BLOCK",
        508,
        y + 39
      );

      // Draw arrow from stack pointer if pointing here
      const src = frameCoords.get(b.id);
      if (src) {
        ctx.strokeStyle = b.freed ? "#f43f5e" : "#fde047";
        ctx.lineWidth = 2.2;
        if (b.freed) ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(src.x, src.y);
        ctx.bezierCurveTo(src.x + 65, src.y, 430, y + 26, 495, y + 26);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }, [stack, heap]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "mem-leak",
      title: "Create a Real Memory Leak",
      hint: "Call SpawnEnemy(), click `malloc(Mesh)` on it, then `Pop Frame` WITHOUT freeing!",
      achieved: seen.leaked,
    },
    {
      id: "mem-dangling",
      title: "Expose a Dangling Use-After-Free Pointer",
      hint: "With a Stack pointer targeting a live Heap block, click `Free Heap` to watch it turn red!",
      achieved: seen.dangling,
    },
    {
      id: "mem-clean",
      title: "Free Safely After Pointer Scope Ends (or Clean Order)",
      hint: "Free an unowned/retired block cleanly with zero dangling references.",
      achieved: seen.cleanFree,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
              <Layers className="h-3.5 w-3.5" />
              <span>Call Stack Lifetimes vs. Heap Pointers &amp; Leaks</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Push stack frames, allocate Heap blocks, and reproduce both Memory Leaks and Use-After-Free Dangling Pointers!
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
                <div className="text-[10px] uppercase text-slate-400">Stack Frames</div>
                <div className="font-mono text-lg font-bold text-sky-300">{stats.stackDepth} / 5</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Leaked Blocks</div>
                <div className={`font-mono text-lg font-bold ${stats.leakedCount > 0 ? "text-orange-400" : "text-emerald-300"}`}>
                  {stats.leakedCount}
                </div>
              </div>
            </div>

            {stats.danglingCount > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/45 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>Dangling Pointer active! Dereferencing freed Heap causes Use-After-Free.</span>
              </div>
            )}

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <button
                onClick={() => callFrame("SpawnEnemy()", "hp = 100")}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-2 font-semibold text-sky-200 hover:bg-sky-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                Push Stack Frame (`SpawnEnemy()`)
              </button>

              <button
                onClick={mallocForTopFrame}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-500/15 px-3 py-2 font-semibold text-purple-200 hover:bg-purple-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                malloc(MeshBuffer) in Top Frame
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={popFrame}
                  disabled={stack.length <= 1}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-semibold text-slate-200 hover:text-white disabled:opacity-40"
                >
                  Pop Frame (Return)
                </button>
                <button
                  onClick={freeLatestLive}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 font-semibold text-rose-200 hover:bg-rose-500/25"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Free Heap
                </button>
              </div>

              <button
                onClick={resetAll}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 font-semibold text-slate-400 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset RAM
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="systems"
        factoryName="Systems, Memory & C++ Architecture"
        accentColor="#06b6d4"
        tabId="memory-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Cybersecurity: Buffer Overflows & Binary Defense",
            factoryId: "cyber",
            tab: "defense-bench",
            note: "Memory safety failures like Dangling Use-After-Free & Buffer Overflows power real security exploits!",
          },
        ]}
      />
    </div>
  );
}
