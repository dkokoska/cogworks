import { useEffect, useMemo, useRef, useState } from "react";
import { GitBranch, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

interface TreeNodePos {
  val: number;
  x: number;
  y: number;
  cachedHit: boolean;
  children: TreeNodePos[];
}

export function DpRecursionCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fibN, setFibN] = useState(5);
  const [memoOn, setMemoOn] = useState(false);
  const [seen, setSeen] = useState({ naiveTree: false, memoPrune: false, deepFib: false });

  const treeStats = useMemo(() => {
    const computed = new Set<number>();
    let totalNodes = 0;
    let cacheHits = 0;

    const build = (k: number, x: number, y: number, spread: number): TreeNodePos => {
      totalNodes++;
      const hit = memoOn && computed.has(k);
      if (hit) {
        cacheHits++;
        return { val: k, x, y, cachedHit: true, children: [] };
      }
      computed.add(k);
      if (k <= 1) return { val: k, x, y, cachedHit: false, children: [] };
      const dy = 64;
      const left = build(k - 1, x - spread, y + dy, spread * 0.52);
      const right = build(k - 2, x + spread, y + dy, spread * 0.52);
      return { val: k, x, y, cachedHit: false, children: [left, right] };
    };

    const root = build(fibN, CANVAS_W / 2, 54, fibN >= 6 ? 195 : 170);
    return { root, totalNodes, cacheHits };
  }, [fibN, memoOn]);

  useEffect(() => {
    if (!memoOn && fibN >= 5) setSeen((s) => (s.naiveTree ? s : { ...s, naiveTree: true }));
    if (memoOn && fibN >= 5) setSeen((s) => (s.memoPrune ? s : { ...s, memoPrune: true }));
    if (fibN >= 6) setSeen((s) => (s.deepFib ? s : { ...s, deepFib: true }));
  }, [fibN, memoOn]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const drawEdges = (node: TreeNodePos) => {
      for (const ch of node.children) {
        ctx.strokeStyle = ch.cachedHit ? "#22c55e" : "#334155";
        ctx.lineWidth = ch.cachedHit ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(ch.x, ch.y);
        ctx.stroke();
        drawEdges(ch);
      }
    };

    const drawNodes = (node: TreeNodePos) => {
      for (const ch of node.children) drawNodes(ch);
      ctx.fillStyle = node.cachedHit ? "#052e16" : node.val <= 1 ? "#172554" : "#1e1b4b";
      ctx.strokeStyle = node.cachedHit ? "#22c55e" : node.val <= 1 ? "#38bdf8" : "#ec4899";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(node.x, node.y, fibN >= 6 ? 14 : 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = node.cachedHit ? "#86efac" : "#f8fafc";
      ctx.font = `700 ${fibN >= 6 ? 10 : 11}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText(node.cachedHit ? `f(${node.val})*` : `f(${node.val})`, node.x, node.y + 3.5);
    };

    drawEdges(treeStats.root);
    drawNodes(treeStats.root);

    ctx.textAlign = "left";
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 13px Inter, system-ui, sans-serif";
    ctx.fillText(
      memoOn
        ? `Memo Cache ON: ${treeStats.totalNodes} calls (${treeStats.cacheHits} pruned O(1) hits!)`
        : `Naive Recursion Tree: ${treeStats.totalNodes} redundant calls`,
      20,
      26
    );
  }, [treeStats, fibN, memoOn]);

  const challenges: PlayChallengeItem[] = [
    { id: "naive", title: "Inspect Naive Duplicate Branching (Memo OFF)", hint: "Watch f(2) and f(1) recompute repeatedly across subtrees.", achieved: seen.naiveTree },
    { id: "memo", title: "Toggle Memoization ON to Collapse Redundant Calls", hint: "Flip Memoization Cache ON and spot green O(1) cached hits!", achieved: seen.memoPrune },
    { id: "deep", title: "Expand Depth to fib(6) & Compare Call Savings", hint: "Push N = 6 and watch exponential bloat vanish immediately with caching.", achieved: seen.deepFib },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <GitBranch className="h-4 w-4 text-pink-400" />
              Recursion Call Tree vs. DP Memoization Pruner
            </div>
            <p className="text-xs text-slate-400">
              See exact recursive call subtrees expand exponentially—then toggle Memoization Cache ON to remember repeated states once!
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="w-full rounded-xl border border-slate-800 bg-[#060b16]" />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Call Count</div>
                <div className="font-mono text-base font-bold text-pink-300">{treeStats.totalNodes}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Cache Hits</div>
                <div className="font-mono text-base font-bold text-emerald-300">{treeStats.cacheHits}</div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-pink-300">
                  <span>Fibonacci Target `n`</span>
                  <span className="font-mono">fib({fibN})</span>
                </div>
                <input type="range" min={3} max={6} step={1} value={fibN} onChange={(e) => setFibN(Number(e.target.value))} className="w-full accent-pink-400" />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-200">
                <span>DP Memoization Cache</span>
                <input type="checkbox" checked={memoOn} onChange={(e) => setMemoOn(e.target.checked)} className="h-4 w-4 accent-emerald-400" />
              </label>

              <button onClick={() => { setFibN(5); setMemoOn(false); }} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-300">
                <RotateCcw className="h-3 w-3" /> Reset Tree
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="algorithms"
        factoryName="Algorithms & Data Structures"
        accentColor="#06b6d4"
        tabId="dp-tree-lab"
        challenges={challenges}
        bridges={[
          { label: "Game Engineering: Graph A* Pathfinding & Behavior Trees", factoryId: "gameeng", tab: "ai-lab", note: "Both DP tables and Dijkstra/A* store best-cost subproblem states cleanly so paths aren't searched twice!" },
        ]}
      />
    </div>
  );
}
