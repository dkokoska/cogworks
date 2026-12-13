import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Cpu, Play, RotateCcw, StepForward, XCircle } from "lucide-react";

type ColorId = 0 | 1 | 2;

const COLOR_HEX: Record<ColorId, string> = {
  0: "#22d3ee", // Cyan
  1: "#f59e0b", // Amber
  2: "#fb7185", // Rose
};
const COLOR_NAME: Record<ColorId, string> = { 0: "Cyan", 1: "Amber", 2: "Rose" };

interface GraphNode {
  id: number;
  label: string;
  x: number;
  y: number;
}

const NODES: GraphNode[] = [
  { id: 0, label: "v0", x: 185, y: 42 },
  { id: 1, label: "v1", x: 75, y: 120 },
  { id: 2, label: "v2", x: 295, y: 120 },
  { id: 3, label: "v3", x: 185, y: 148 },
  { id: 4, label: "v4", x: 75, y: 240 },
  { id: 5, label: "v5", x: 295, y: 240 },
  { id: 6, label: "v6", x: 185, y: 280 },
];

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 3],
  [2, 3],
  [1, 4],
  [2, 5],
  [3, 4],
  [3, 5],
  [4, 6],
  [5, 6],
  [3, 6],
];

function computeConflictEdges(colors: ColorId[]): Set<number> {
  const bad = new Set<number>();
  EDGES.forEach(([u, v], idx) => {
    if (colors[u] === colors[v]) bad.add(idx);
  });
  return bad;
}

interface SolverFrame {
  colors: ColorId[];
  activeNode: number;
  tried: number;
  solved: boolean;
}

function buildBacktrackTrace(initialFixedZero: ColorId): SolverFrame[] {
  const frames: SolverFrame[] = [];
  const c: (ColorId | -1)[] = [-1, -1, -1, -1, -1, -1, -1];
  let tried = 0;

  function safe(node: number, col: ColorId): boolean {
    for (const [u, v] of EDGES) {
      if (u === node && c[v] === col) return false;
      if (v === node && c[u] === col) return false;
    }
    return true;
  }

  function dfs(idx: number): boolean {
    if (idx === NODES.length) {
      frames.push({
        colors: c.map((x) => (x < 0 ? 0 : x)) as ColorId[],
        activeNode: NODES.length - 1,
        tried,
        solved: true,
      });
      return true;
    }
    const candidates: ColorId[] =
      idx === 0
        ? [initialFixedZero, ((initialFixedZero + 1) % 3) as ColorId, ((initialFixedZero + 2) % 3) as ColorId]
        : [0, 1, 2];
    for (const col of candidates) {
      tried += 1;
      c[idx] = col;
      frames.push({
        colors: c.map((x) => (x < 0 ? 0 : x)) as ColorId[],
        activeNode: idx,
        tried,
        solved: false,
      });
      if (safe(idx, col)) {
        if (dfs(idx + 1)) return true;
      }
      c[idx] = -1;
    }
    return false;
  }

  dfs(0);
  return frames;
}

export function PvsNpVisualizerLab() {
  const [colors, setColors] = useState<ColorId[]>([0, 0, 1, 2, 0, 1, 0]);
  const [nScale, setNScale] = useState(22);
  const [solverFrames, setSolverFrames] = useState<SolverFrame[] | null>(null);
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [triedCount, setTriedCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const conflicts = useMemo(() => computeConflictEdges(colors), [colors]);
  const isValid = conflicts.size === 0;

  useEffect(() => {
    if (!playing || !solverFrames) return;
    if (frameIdx >= solverFrames.length) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => {
      const fr = solverFrames[frameIdx];
      setColors(fr.colors);
      setTriedCount(fr.tried);
      setFrameIdx((v) => v + 1);
      if (fr.solved) setPlaying(false);
    }, 90);
    return () => window.clearTimeout(t);
  }, [playing, frameIdx, solverFrames]);

  const startOrStepSolver = (auto: boolean) => {
    if (!solverFrames || frameIdx >= solverFrames.length) {
      const nextSeed = (((colors[0] ?? 0) + 1) % 3) as ColorId;
      const frames = buildBacktrackTrace(nextSeed);
      setSolverFrames(frames);
      setFrameIdx(1);
      setColors(frames[0].colors);
      setTriedCount(frames[0].tried);
      setPlaying(auto);
      return;
    }
    if (auto) {
      setPlaying(true);
    } else {
      const fr = solverFrames[frameIdx];
      setColors(fr.colors);
      setTriedCount(fr.tried);
      setFrameIdx((v) => v + 1);
    }
  };

  const resetConflictPuzzle = () => {
    setPlaying(false);
    setSolverFrames(null);
    setFrameIdx(0);
    setTriedCount(0);
    setColors([0, 0, 1, 2, 0, 1, 0]);
  };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = 540;
    const H = 230;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, W, H);

    const pad = { l: 46, r: 16, t: 20, b: 32 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;

    const maxLog = Math.log10(Math.pow(3, nScale));
    const xMap = (n: number) => pad.l + ((n - 4) / Math.max(1, nScale - 4)) * iw;
    const yMap = (val: number) => {
      const lg = Math.log10(Math.max(1, val));
      return pad.t + ih - (lg / Math.max(1, maxLog)) * ih;
    };

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (i / 4) * ih;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(W - pad.r, y);
      ctx.stroke();
    }

    // Polynomial Verifier n^2
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let n = 4; n <= nScale; n++) {
      const x = xMap(n);
      const y = yMap(n * n);
      if (n === 4) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Exponential 2^n
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let n = 4; n <= nScale; n++) {
      const x = xMap(n);
      const y = yMap(Math.pow(2, n));
      if (n === 4) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Exponential 3^n
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let n = 4; n <= nScale; n++) {
      const x = xMap(n);
      const y = yMap(Math.pow(3, n));
      if (n === 4) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText("log10 ops", 4, 16);
    ctx.fillText(`n = 4`, pad.l, H - 10);
    ctx.fillText(`n = ${nScale}`, W - pad.r - 48, H - 10);
    ctx.fillStyle = "#22d3ee";
    ctx.fillText("P Verifier O(n^2)", pad.l + 8, H - 10);
    ctx.fillStyle = "#fb7185";
    ctx.fillText("3^n Brute Force", pad.l + 150, H - 10);
  }, [nScale]);

  const polyOps = nScale * nScale;
  const expOps = Math.pow(3, nScale);

  return (
    <div className="space-y-5" data-pvsnp-lab="true">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Interactive 3-Coloring Puzzle & Backtracker */}
        <div className="rounded-2xl border border-amber-500/35 bg-slate-900/80 p-4 lg:col-span-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-white">Graph 3-Coloring · Search vs. O(E) Verifier</div>
              <div className="text-[11px] text-slate-400">
                Click any vertex to cycle Cyan / Amber / Rose — watch the O(E) edge verifier update live
              </div>
            </div>
            <div
              data-pvsnp-verdict="true"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                isValid
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                  : "border-rose-500/50 bg-rose-500/15 text-rose-200"
              }`}
            >
              {isValid ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
              {isValid ? "Valid 3-Coloring Verified!" : `${conflicts.size} Edge Conflict(s)`}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#060b14] p-2">
            <svg viewBox="0 0 370 315" className="mx-auto w-full max-w-[420px] select-none">
              {EDGES.map(([u, v], idx) => {
                const nu = NODES[u];
                const nv = NODES[v];
                const bad = conflicts.has(idx);
                return (
                  <line
                    key={`${u}-${v}`}
                    x1={nu.x}
                    y1={nu.y}
                    x2={nv.x}
                    y2={nv.y}
                    stroke={bad ? "#f43f5e" : "#334155"}
                    strokeWidth={bad ? 3.5 : 2}
                    strokeDasharray={bad ? "5 3" : undefined}
                  />
                );
              })}
              {NODES.map((node) => {
                const col = colors[node.id];
                const hex = COLOR_HEX[col];
                return (
                  <g
                    key={node.id}
                    data-pvsnp-node={node.id}
                    className="cursor-pointer"
                    onClick={() => {
                      setPlaying(false);
                      setColors((prev) => prev.map((c, idx) => (idx === node.id ? (((c + 1) % 3) as ColorId) : c)));
                    }}
                  >
                    <circle cx={node.x} cy={node.y} r={20} fill="#0b1220" stroke={hex} strokeWidth={3.5} />
                    <circle cx={node.x} cy={node.y} r={11} fill={hex} fillOpacity={0.85} />
                    <text x={node.x} y={node.y + 4} textAnchor="middle" fill="#090d16" fontSize={10.5} fontWeight={800}>
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-pvsnp-solve-btn="true"
                onClick={() => startOrStepSolver(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                <Play className="h-3.5 w-3.5" />
                Auto-Solve Backtracker
              </button>
              <button
                type="button"
                onClick={() => startOrStepSolver(false)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/50"
              >
                <StepForward className="h-3.5 w-3.5" />
                Step
              </button>
              <button
                type="button"
                onClick={resetConflictPuzzle}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Conflict
              </button>
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              Tried: <span className="text-amber-300 font-bold">{triedCount}</span> · Verifier checks:{" "}
              <span className="text-cyan-300 font-bold">{EDGES.length}</span> edges
            </div>
          </div>
          <div className="text-[11px] text-slate-400">
            Assignment: {NODES.map((n) => `${n.label}=${COLOR_NAME[colors[n.id]]}`).join(" · ")}
          </div>
        </div>

        {/* Right: Scaling Asymmetry Lab */}
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-4 lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-white">The Exponential Scaling Cliff (log₁₀ scale)</div>
              <div className="text-[11px] text-slate-400">
                Verification checks O(n²) edges while blind search explodes across 3ⁿ combinations
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[11px] text-cyan-200">
              <Cpu className="h-3 w-3" />
              n = {nScale}
            </span>
          </div>

          <canvas ref={canvasRef} width={540} height={230} className="w-full rounded-xl border border-slate-800" />

          <div>
            <label className="mb-1 flex items-center justify-between text-xs text-slate-300">
              <span>Number of Graph Nodes (n)</span>
              <span className="font-mono font-bold text-amber-300">n = {nScale}</span>
            </label>
            <input
              type="range"
              min={6}
              max={36}
              value={nScale}
              onChange={(e) => setNScale(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">Verify Certificate O(n²)</div>
              <div className="mt-1 font-mono text-base font-bold text-white">{polyOps.toLocaleString()} ops</div>
              <div className="text-[11px] text-slate-400">Runs in nanoseconds on any laptop.</div>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-slate-950/80 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">Blind Search 3ⁿ</div>
              <div className="mt-1 font-mono text-base font-bold text-white">
                {expOps > 1e9 ? expOps.toExponential(2) : expOps.toLocaleString()} ops
              </div>
              <div className="text-[11px] text-slate-400">
                Gap ratio: {(expOps / Math.max(1, polyOps)).toExponential(1)}x slower!
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-300">
            <strong>Takeaway:</strong> Because 3-Coloring is <strong>NP-complete</strong>, discovering a general algorithm
            even for this small puzzle class without exponential blowup would prove <strong>P = NP</strong> across all 3,000+ NP-complete problems.
          </div>
        </div>
      </div>
    </div>
  );
}
