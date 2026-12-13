import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownRight, Compass, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

function evalSurface(surface: "bowl" | "saddle", x: number, y: number): { z: number; gx: number; gy: number } {
  if (surface === "saddle") {
    return { z: 0.5 * (x * x - y * y), gx: x, gy: -y };
  }
  return { z: 0.5 * (x * x + 2.0 * y * y), gx: x, gy: 2.0 * y };
}

export function GradientHillCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [surface, setSurface] = useState<"bowl" | "saddle">("bowl");
  const [pos, setPos] = useState({ x: 2.6, y: 1.8 });
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([{ x: 2.6, y: 1.8 }]);
  const [seen, setSeen] = useState({ converged: false, saddleTest: false, clicked: false });

  const info = useMemo(() => {
    const res = evalSurface(surface, pos.x, pos.y);
    const norm = Math.hypot(res.gx, res.gy);
    return {
      z: Number.isFinite(res.z) ? res.z : 0,
      gx: Number.isFinite(res.gx) ? res.gx : 0,
      gy: Number.isFinite(res.gy) ? res.gy : 0,
      norm: Number.isFinite(norm) ? norm : 0,
    };
  }, [surface, pos]);

  useEffect(() => {
    if (surface === "bowl" && info.norm <= 0.35 && trail.length >= 3) {
      setSeen((s) => (s.converged ? s : { ...s, converged: true }));
    }
    if (surface === "saddle") setSeen((s) => (s.saddleTest ? s : { ...s, saddleTest: true }));
  }, [surface, info.norm, trail.length]);

  const stepDescent = () => {
    const lr = 0.25;
    const res = evalSurface(surface, pos.x, pos.y);
    const nx = Math.max(-3.8, Math.min(3.8, pos.x - lr * res.gx));
    const ny = Math.max(-2.4, Math.min(2.4, pos.y - lr * res.gy));
    setPos({ x: nx, y: ny });
    setTrail((t) => [...t.slice(-24), { x: nx, y: ny }]);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const ly = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    const wx = Math.max(-3.6, Math.min(3.6, (lx - CANVAS_W / 2) / 96));
    const wy = Math.max(-2.1, Math.min(2.1, -(ly - CANVAS_H / 2) / 86));
    setPos({ x: wx, y: wy });
    setTrail([{ x: wx, y: wy }]);
    setSeen((s) => (s.clicked ? s : { ...s, clicked: true }));
  };

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;
    const sx = 96;
    const sy = 86;

    // Contour rings
    if (surface === "bowl") {
      for (const lvl of [0.5, 1.5, 3, 5, 7.5, 10]) {
        ctx.strokeStyle = "rgba(168, 85, 247, 0.28)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.sqrt(2 * lvl) * sx, Math.sqrt(lvl) * sy, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "rgba(244, 63, 94, 0.35)";
      ctx.lineWidth = 1.4;
      for (const d of [-2, -1, 1, 2]) {
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const x = -4 + (i / 80) * 8;
          const sq = x * x - d;
          if (sq < 0) continue;
          const y = Math.sqrt(sq);
          const px = cx + x * sx;
          const py = cy - y * sy;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    // Vector arrow field (-∇f small hints)
    ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
    ctx.lineWidth = 1.2;
    for (let gx = -3; gx <= 3; gx += 1) {
      for (let gy = -2; gy <= 2; gy += 1) {
        if (gx === 0 && gy === 0) continue;
        const r = evalSurface(surface, gx, gy);
        const len = Math.hypot(r.gx, r.gy) || 1;
        const dx = (-r.gx / len) * 20;
        const dy = (r.gy / len) * 20;
        const px = cx + gx * sx;
        const py = cy - gy * sy;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + dx, py + dy);
        ctx.stroke();
      }
    }

    // Trail
    if (trail.length > 1) {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      trail.forEach((pt, idx) => {
        const px = cx + pt.x * sx;
        const py = cy - pt.y * sy;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Active ball + uphill (+∇f amber) & downhill (-∇f emerald) arrows
    const bx = cx + pos.x * sx;
    const by = cy - pos.y * sy;
    const mag = Math.hypot(info.gx, info.gy) || 1;
    const scaleA = Math.min(62, mag * 18);

    // -∇f downhill
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + (-info.gx / mag) * scaleA, by - (-info.gy / mag) * scaleA);
    ctx.stroke();

    // +∇f uphill
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + (info.gx / mag) * scaleA * 0.7, by - (info.gy / mag) * scaleA * 0.7);
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px Inter, sans-serif";
    ctx.fillText("Click anywhere to drop hiker · Green = -∇f (Descent) · Orange = +∇f (Uphill)", 22, 24);
  }, [surface, pos, trail, info]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "grad-click",
      title: "Drop Hiker Onto Contour Elevation Rings",
      hint: "Click anywhere on the contour terrain to place your starting vector.",
      achieved: seen.clicked,
    },
    {
      id: "grad-converge",
      title: "Descend Bowl Until ||∇f|| ≤ 0.35",
      hint: "Click `Step Descent (-η∇f)` repeatedly until the ball settles in the minimum.",
      achieved: seen.converged,
    },
    {
      id: "grad-saddle",
      title: "Probe a Mountain Saddle Pass",
      hint: "Switch Surface to Saddle Pass and watch `-∇f` arrows curve sharply off-axis!",
      achieved: seen.saddleTest,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
              <Compass className="h-3.5 w-3.5" />
              <span>2D Contours &amp; Multivariable Gradient `∇f`</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              See why `+∇f` aims perpendicular to contours straight uphill—and why stepping `-∇f` trains neural networks!
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="w-full cursor-crosshair rounded-xl border border-slate-800 bg-[#060b16]"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Height f(x, y)</div>
                <div className="font-mono text-lg font-bold text-purple-300">{info.z.toFixed(2)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Gradient ||∇f||</div>
                <div className="font-mono text-lg font-bold text-emerald-300">{info.norm.toFixed(2)}</div>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-950/90 p-2.5 flex justify-between text-xs">
                <span className="text-slate-400">∇f = (∂f/∂x, ∂f/∂y)</span>
                <span className="font-mono text-cyan-300">({info.gx.toFixed(2)}, {info.gy.toFixed(2)})</span>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div className="flex gap-1.5">
                <button
                  onClick={() => setSurface("bowl")}
                  className={`flex-1 rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    surface === "bowl" ? "border-purple-400 bg-purple-500/20 text-purple-200" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  Convex Bowl
                </button>
                <button
                  onClick={() => { setSurface("saddle"); setPos({ x: 0.4, y: 0.3 }); setTrail([{ x: 0.4, y: 0.3 }]); }}
                  className={`flex-1 rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    surface === "saddle" ? "border-rose-400 bg-rose-500/20 text-rose-200" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  Saddle Pass
                </button>
              </div>

              <button
                onClick={stepDescent}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 font-bold text-slate-950 hover:bg-emerald-400"
              >
                <ArrowDownRight className="h-4 w-4" />
                Step Descent (-η∇f)
              </button>

              <button
                onClick={() => { setPos({ x: 2.6, y: 1.8 }); setTrail([{ x: 2.6, y: 1.8 }]); }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-semibold text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Trail
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="calculus"
        factoryName="Visual Calculus & Change"
        accentColor="#a855f7"
        tabId="gradient-lab"
        challenges={challenges}
        bridges={[
          {
            label: "ML Foundations: Adam vs SGD Loss Landscapes",
            factoryId: "ml",
            tab: "opt-lab",
            note: "See Momentum & AdamW conquer narrow canyons and saddle points using this exact `-∇L` step!",
          },
        ]}
      />
    </div>
  );
}
