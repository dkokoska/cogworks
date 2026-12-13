import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Scale } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function LineSystemCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [m1, setM1] = useState(2);
  const [b1, setB1] = useState(-1);
  const [m2, setM2] = useState(-0.5);
  const [b2, setB2] = useState(4);
  const [seen, setSeen] = useState({ ortho: false, parallel: false, originHit: false });

  const sol = useMemo(() => {
    const denom = m1 - m2;
    const isParallel = Math.abs(denom) < 0.01;
    const coincident = isParallel && Math.abs(b1 - b2) < 0.05;
    if (isParallel) {
      return {
        regime: coincident ? "Infinite (Same Line)" : "Parallel (0 Solutions)",
        x: null as number | null,
        y: null as number | null,
        isParallel: true,
        isPerp: false,
      };
    }
    const x = (b2 - b1) / denom;
    const y = m1 * x + b1;
    const isPerp = Math.abs(m1 * m2 + 1) < 0.08;
    return {
      regime: isPerp ? "90° Perpendicular Meet" : "Unique Intersection",
      x: Number.isFinite(x) ? x : 0,
      y: Number.isFinite(y) ? y : 0,
      isParallel: false,
      isPerp,
    };
  }, [m1, b1, m2, b2]);

  useEffect(() => {
    if (sol.isPerp) setSeen((s) => (s.ortho ? s : { ...s, ortho: true }));
    if (sol.isParallel) setSeen((s) => (s.parallel ? s : { ...s, parallel: true }));
    if (sol.x !== null && sol.y !== null && Math.hypot(sol.x, sol.y) < 0.35) {
      setSeen((s) => (s.originHit ? s : { ...s, originHit: true }));
    }
  }, [sol]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;
    const scale = 34;

    // Grid
    ctx.strokeStyle = "#111b2e";
    ctx.lineWidth = 1;
    for (let gx = -12; gx <= 12; gx++) {
      const px = cx + gx * scale;
      ctx.beginPath();
      ctx.moveTo(px, 16);
      ctx.lineTo(px, CANVAS_H - 16);
      ctx.stroke();
    }
    for (let gy = -6; gy <= 6; gy++) {
      const py = cy - gy * scale;
      ctx.beginPath();
      ctx.moveTo(16, py);
      ctx.lineTo(CANVAS_W - 16, py);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(16, cy);
    ctx.lineTo(CANVAS_W - 16, cy);
    ctx.moveTo(cx, 16);
    ctx.lineTo(cx, CANVAS_H - 16);
    ctx.stroke();

    const drawLine = (m: number, b: number, color: string) => {
      const xMin = -13;
      const xMax = 13;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + xMin * scale, cy - (m * xMin + b) * scale);
      ctx.lineTo(cx + xMax * scale, cy - (m * xMax + b) * scale);
      ctx.stroke();
    };

    drawLine(m1, b1, "#14b8a6");
    drawLine(m2, b2, "#38bdf8");

    if (sol.x !== null && sol.y !== null) {
      const ix = cx + sol.x * scale;
      const iy = cy - sol.y * scale;
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#060b16";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ix, iy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 11.5px ui-monospace, monospace";
      ctx.fillText(`(${sol.x.toFixed(2)}, ${sol.y.toFixed(2)})`, Math.min(CANVAS_W - 120, Math.max(24, ix + 12)), Math.max(32, iy - 10));
    }
  }, [m1, b1, m2, b2, sol]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "alg-ortho",
      title: "Build an Exact 90° Line Crossing",
      hint: "Keep `m₁ · m₂ = -1` (like `m₁ = 2` and `m₂ = -0.5`).",
      achieved: seen.ortho,
    },
    {
      id: "alg-parallel",
      title: "Trigger a Parallel 0-Solution Deadlock",
      hint: "Match slopes `m₁ = m₂` with unequal intercepts `b₁ ≠ b₂`.",
      achieved: seen.parallel,
    },
    {
      id: "alg-origin",
      title: "Make Both Lines Cross at Origin (0, 0)",
      hint: "Align `b₁ = 0` and `b₂ = 0` so lines intersect directly at `(0, 0)`.",
      achieved: seen.originHit,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-300">
              <Scale className="h-3.5 w-3.5" />
              <span>2×2 Linear Systems &amp; Orthogonal Crossing Canvas</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Adjust slopes &amp; intercepts to see unique crossings, 90° pairs (`m₁·m₂ = -1`), and parallel deadlocks.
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
                <div className="text-[10px] uppercase text-slate-400">System Regime</div>
                <div className="text-xs font-bold text-teal-300">{sol.regime}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Intersection (x, y)</div>
                <div className="font-mono text-sm font-bold text-yellow-300">
                  {sol.x !== null && sol.y !== null ? `(${sol.x.toFixed(2)}, ${sol.y.toFixed(2)})` : "None / ∞"}
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="flex justify-between text-teal-300 font-semibold">
                  <span>Line 1 Slope (m₁)</span>
                  <span className="font-mono">{m1.toFixed(1)}</span>
                </div>
                <input type="range" min={-3} max={3} step={0.5} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="w-full accent-teal-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300">
                  <span>Line 1 Intercept (b₁)</span>
                  <span className="font-mono">{b1.toFixed(1)}</span>
                </div>
                <input type="range" min={-4} max={4} step={0.5} value={b1} onChange={(e) => setB1(Number(e.target.value))} className="w-full accent-teal-400" />
              </div>
              <div className="pt-1 border-t border-slate-800">
                <div className="flex justify-between text-sky-300 font-semibold">
                  <span>Line 2 Slope (m₂)</span>
                  <span className="font-mono">{m2.toFixed(1)}</span>
                </div>
                <input type="range" min={-3} max={3} step={0.5} value={m2} onChange={(e) => setM2(Number(e.target.value))} className="w-full accent-sky-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300">
                  <span>Line 2 Intercept (b₂)</span>
                  <span className="font-mono">{b2.toFixed(1)}</span>
                </div>
                <input type="range" min={-4} max={4} step={0.5} value={b2} onChange={(e) => setB2(Number(e.target.value))} className="w-full accent-sky-400" />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  onClick={() => { setM1(2); setB1(-1); setM2(-0.5); setB2(4); }}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-teal-500/50"
                >
                  90° Pair
                </button>
                <button
                  onClick={() => { setM1(1.5); setB1(2); setM2(1.5); setB2(-2); }}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-rose-500/50"
                >
                  Parallel Lock
                </button>
                <button
                  onClick={() => { setM1(1); setB1(0); setM2(-1); setB2(0); }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
                >
                  <RotateCcw className="h-3 w-3" />
                  Origin
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="algebra"
        factoryName="Visual Algebra, Ratios & Logarithms"
        accentColor="#14b8a6"
        tabId="balance-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Linear Algebra: Matrix Columns & det = 0 Collapse",
            factoryId: "linalg",
            tab: "matrix-lab",
            note: "Parallel lines in Algebra become collinear matrix columns with det(A) = 0 in Linear Algebra!",
          },
        ]}
      />
    </div>
  );
}
