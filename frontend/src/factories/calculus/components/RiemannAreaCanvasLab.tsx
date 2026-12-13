import { useEffect, useMemo, useRef, useState } from "react";
import { Layers } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

type CurveId = "quadratic" | "sine";

function fArea(id: CurveId, x: number): number {
  return id === "sine" ? 2.2 * Math.sin(x) : 0.35 * x * x + 0.4;
}

function exactIntegral(id: CurveId, a: number, b: number): number {
  if (id === "sine") return -2.2 * Math.cos(b) - -2.2 * Math.cos(a);
  const F = (t: number) => (0.35 / 3) * t * t * t + 0.4 * t;
  return F(b) - F(a);
}

export function RiemannAreaCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fnId, setFnId] = useState<CurveId>("quadratic");
  const [nBars, setNBars] = useState(8);
  const [bMax, setBMax] = useState(3.2);
  const [seen, setSeen] = useState({ refined: false, signedCancel: false, highBound: false });

  const stats = useMemo(() => {
    const a = 0;
    const width = (bMax - a) / nBars;
    let approx = 0;
    for (let i = 0; i < nBars; i++) {
      approx += fArea(fnId, a + (i + 0.5) * width) * width;
    }
    const exact = exactIntegral(fnId, a, bMax);
    const err = Math.abs(approx - exact);
    return {
      approx: Number.isFinite(approx) ? approx : 0,
      exact: Number.isFinite(exact) ? exact : 0,
      err: Number.isFinite(err) ? err : 0,
    };
  }, [fnId, nBars, bMax]);

  useEffect(() => {
    if (nBars >= 60) setSeen((s) => (s.refined ? s : { ...s, refined: true }));
    if (fnId === "sine" && bMax >= 5.8) setSeen((s) => (s.signedCancel ? s : { ...s, signedCancel: true }));
    if (bMax >= 4.5) setSeen((s) => (s.highBound ? s : { ...s, highBound: true }));
  }, [nBars, fnId, bMax]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const padL = 56;
    const padR = 30;
    const zeroY = fnId === "sine" ? CANVAS_H / 2 + 10 : CANVAS_H - 64;
    const sx = (CANVAS_W - padL - padR) / 6.6;
    const sy = fnId === "sine" ? 64 : 58;

    const toPxX = (x: number) => padL + x * sx;
    const toPxY = (y: number) => zeroY - y * sy;

    // Axis
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(padL, 20);
    ctx.lineTo(padL, CANVAS_H - 22);
    ctx.moveTo(padL - 8, zeroY);
    ctx.lineTo(CANVAS_W - padR, zeroY);
    ctx.stroke();

    // Riemann midpoint bars
    const w = bMax / nBars;
    for (let i = 0; i < nBars; i++) {
      const xL = i * w;
      const xM = xL + 0.5 * w;
      const y = fArea(fnId, xM);
      const px = toPxX(xL);
      const bw = Math.max(1, w * sx - (nBars > 45 ? 0.2 : 1));
      const py = toPxY(y);
      ctx.fillStyle = y >= 0 ? "rgba(16, 185, 129, 0.35)" : "rgba(244, 63, 94, 0.35)";
      ctx.strokeStyle = y >= 0 ? "#10b981" : "#f43f5e";
      ctx.lineWidth = nBars > 50 ? 0.5 : 1;
      const top = Math.min(py, zeroY);
      const h = Math.abs(zeroY - py);
      ctx.fillRect(px, top, bw, h);
      ctx.strokeRect(px, top, bw, h);
    }

    // Smooth curve
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const xv = (i / 160) * 6.4;
      const yv = fArea(fnId, xv);
      const px = toPxX(xv);
      const py = toPxY(yv);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px Inter, sans-serif";
    ctx.fillText(`Green: +Area  ·  Rose: Signed -Area below 0  ·  [0, ${bMax.toFixed(1)}]`, padL + 10, 24);
  }, [fnId, nBars, bMax]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "area-refine",
      title: "Refine Riemann Error Near Zero (N ≥ 60)",
      hint: "Slide Rectangle Count N ≥ 60 to melt jagged bars into exact integral area.",
      achieved: seen.refined,
    },
    {
      id: "area-sine-cancel",
      title: "Watch Positive & Negative Sine Lobes Cancel",
      hint: "Switch to Sine Wave and push Right Bound past 5.8 (~2π) cleanly.",
      achieved: seen.signedCancel,
    },
    {
      id: "area-sweep",
      title: "Sweep Accumulation Window Out Past 4.5",
      hint: "Expand Upper Bound b >= 4.5 to feel integral growth smoothly accumulate.",
      achieved: seen.highBound,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Layers className="h-3.5 w-3.5" />
              <span>Riemann Rectangle Packing &amp; Signed Integrals</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Squeeze rectangle width smaller cleanly until discrete Riemann sums lock onto continuous exact integral `F(b) − F(a)`.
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
                <div className="text-[10px] uppercase text-slate-400">Riemann Sum (N={nBars})</div>
                <div className="font-mono text-lg font-bold text-emerald-300">{stats.approx.toFixed(3)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Exact F(b) − F(0)</div>
                <div className="font-mono text-lg font-bold text-cyan-300">{stats.exact.toFixed(3)}</div>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-950/90 p-2.5 flex justify-between items-center">
                <span className="text-[10px] uppercase text-slate-400">Slice Approximation Error</span>
                <span className="font-mono text-sm font-bold text-yellow-300">{stats.err.toFixed(4)}</span>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Rectangle Slices (N)</span>
                  <span className="font-mono text-emerald-300">{nBars}</span>
                </div>
                <input type="range" min={2} max={90} step={2} value={nBars} onChange={(e) => setNBars(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Upper Bound (b)</span>
                  <span className="font-mono text-cyan-300">{bMax.toFixed(2)}</span>
                </div>
                <input type="range" min={0.6} max={6.28} step={0.1} value={bMax} onChange={(e) => setBMax(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  onClick={() => setFnId("quadratic")}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    fnId === "quadratic" ? "border-emerald-400 bg-emerald-500/20 text-emerald-200" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  Positive Arch
                </button>
                <button
                  onClick={() => setFnId("sine")}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    fnId === "sine" ? "border-rose-400 bg-rose-500/20 text-rose-200" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  Sine Wave (+/-)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="calculus"
        factoryName="Visual Calculus & Change"
        accentColor="#10b981"
        tabId="area-lab"
        challenges={challenges}
        bridges={[
          {
            label: "ProbStats: Normal Bell Area = Cumulative Chance",
            factoryId: "probstats",
            tab: "clt-lab",
            note: "Integrating thin probability slices gives cumulative odds across continuous bell curves!",
          },
        ]}
      />
    </div>
  );
}
