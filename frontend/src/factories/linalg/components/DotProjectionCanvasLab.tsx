import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Crosshair, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 400;
const SCALE = 74;

type ContextMode = "geometry" | "stealth" | "embedding";

export function DotProjectionCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef<"a" | "b" | null>(null);

  const [mode, setMode] = useState<ContextMode>("geometry");
  const [ax, setAx] = useState(2.2);
  const [ay, setAy] = useState(1.6);
  const [bx, setBx] = useState(2.6);
  const [by, setBy] = useState(0.0);
  const [seen, setSeen] = useState({ ortho: false, opposite: false, cone: false });

  const metrics = useMemo(() => {
    const dot = ax * bx + ay * by;
    const normA = Math.hypot(ax, ay) || 1e-5;
    const normB = Math.hypot(bx, by) || 1e-5;
    const cos = Math.max(-1, Math.min(1, dot / (normA * normB)));
    const angle = (Math.acos(cos) * 180) / Math.PI;
    const bSq = bx * bx + by * by || 1e-5;
    const px = (dot / bSq) * bx;
    const py = (dot / bSq) * by;
    const stealthVisible = angle <= 35;
    return { dot, normA, normB, cos, angle, px, py, stealthVisible };
  }, [ax, ay, bx, by]);

  useEffect(() => {
    setSeen((p) => ({
      ortho: p.ortho || Math.abs(metrics.cos) < 0.08,
      opposite: p.opposite || metrics.cos < -0.65,
      cone: p.cone || (mode === "stealth" && metrics.stealthVisible),
    }));
  }, [metrics.cos, metrics.stealthVisible, mode]);

  const toWorld = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { wx: 0, wy: 0 };
    const rect = canvas.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const sy = ((clientY - rect.top) / rect.height) * CANVAS_H;
    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;
    return {
      wx: Math.max(-4.5, Math.min(4.5, Number(((sx - cx) / SCALE).toFixed(2)))),
      wy: Math.max(-2.4, Math.min(2.4, Number(((cy - sy) / SCALE).toFixed(2)))),
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { wx, wy } = toWorld(e.clientX, e.clientY);
    const da = Math.hypot(wx - ax, wy - ay);
    const db = Math.hypot(wx - bx, wy - by);
    if (da < 0.6 && da <= db) {
      draggingRef.current = "a";
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (db < 0.6) {
      draggingRef.current = "b";
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    const { wx, wy } = toWorld(e.clientX, e.clientY);
    if (draggingRef.current === "a") {
      setAx(wx);
      setAy(wy);
    } else {
      setBx(wx);
      setBy(wy);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;

    // Grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    for (let k = -6; k <= 6; k++) {
      ctx.beginPath();
      ctx.moveTo(cx + k * SCALE, 0);
      ctx.lineTo(cx + k * SCALE, CANVAS_H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, cy - k * SCALE);
      ctx.lineTo(CANVAS_W, cy - k * SCALE);
      ctx.stroke();
    }

    // Unit circle
    ctx.strokeStyle = "rgba(100, 116, 139, 0.35)";
    ctx.beginPath();
    ctx.arc(cx, cy, SCALE, 0, Math.PI * 2);
    ctx.stroke();

    // Stealth FOV cone around B when stealth mode enabled
    if (mode === "stealth") {
      const angB = Math.atan2(-by, bx);
      const half = (35 * Math.PI) / 180;
      ctx.fillStyle = metrics.stealthVisible ? "rgba(244, 63, 94, 0.22)" : "rgba(16, 185, 129, 0.14)";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 240, angB - half, angB + half);
      ctx.closePath();
      ctx.fill();
    }

    // Dashed perpendicular shadow drop from A to proj(A on B)
    const pa = { x: cx + ax * SCALE, y: cy - ay * SCALE };
    const pb = { x: cx + bx * SCALE, y: cy - by * SCALE };
    const pProj = { x: cx + metrics.px * SCALE, y: cy - metrics.py * SCALE };

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pProj.x, pProj.y);
    ctx.stroke();
    ctx.restore();

    // Projection segment
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(pProj.x, pProj.y);
    ctx.stroke();

    const drawArrow = (x: number, y: number, color: string, label: string) => {
      const ex = cx + x * SCALE;
      const ey = cy - y * SCALE;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, ey, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "700 13px ui-sans-serif, system-ui";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(label, ex + 12, ey - 8);
    };

    drawArrow(bx, by, "#34d399", mode === "stealth" ? "Guard Forward (b)" : mode === "embedding" ? "Doc Embedding (b)" : "Reference (b)");
    drawArrow(ax, ay, "#38bdf8", mode === "stealth" ? "Player Dir (a)" : mode === "embedding" ? "Query Vector (a)" : "Target (a)");
  }, [ax, ay, bx, by, metrics, mode]);

  const challenges: PlayChallengeItem[] = [
    { id: "dot-ortho", title: "Zero Out Perpendicular Shadow", hint: "Drag vector a to ~90° so cos(θ) ≈ 0.00 (±0.08).", achieved: seen.ortho },
    { id: "dot-opp", title: "Point Opposing Directions", hint: "Swing a opposite to b until cos(θ) < -0.65.", achieved: seen.opposite },
    { id: "dot-fov", title: "Enter Stealth Guard FOV Cone", hint: "Toggle Stealth FOV and put Player inside the 70° sight cone.", achieved: seen.cone },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Crosshair className="h-4 w-4" />
              <span>Dot Product, Projection &amp; Cosine Alignment Toy</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Drag either tip directly to inspect how <strong className="text-amber-300">orthogonal shadow length</strong> and cosine similarity switch across domains.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={() => {
                draggingRef.current = null;
              }}
              className="w-full cursor-grab touch-none rounded-xl border border-slate-800 bg-[#060b14] active:cursor-grabbing"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "geometry", label: "Geometry" },
                  { id: "stealth", label: "Stealth FOV" },
                  { id: "embedding", label: "LLM Cosine" },
                ] as { id: ContextMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={`min-h-[36px] rounded-xl border px-2 py-1 text-xs font-semibold ${
                    mode === m.id ? "border-emerald-400 bg-emerald-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Cosine Sim (cos θ)</div>
                <div className={`mt-1 font-mono text-lg font-bold ${metrics.cos > 0.7 ? "text-emerald-300" : metrics.cos < -0.3 ? "text-rose-300" : "text-sky-300"}`}>
                  {metrics.cos.toFixed(3)}
                </div>
                <div className="text-[10px] text-slate-400">Angle θ = {metrics.angle.toFixed(1)}°</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Raw Dot (a · b)</div>
                <div className="mt-1 font-mono text-lg font-bold text-amber-300">{metrics.dot.toFixed(2)}</div>
                <div className="text-[10px] text-slate-400">|a|={metrics.normA.toFixed(2)} |b|={metrics.normB.toFixed(2)}</div>
              </div>
            </div>

            {mode === "stealth" && (
              <div className={`rounded-xl border p-3 text-xs font-semibold ${metrics.stealthVisible ? "border-rose-500/50 bg-rose-500/15 text-rose-200" : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"}`}>
                {metrics.stealthVisible
                  ? "SPOTTED! dot(F, D) ≥ cos(35°) = 0.819 -> Fire Raycast check"
                  : "HIDDEN! Outside guard 70° cone (skip expensive wall raycast)"}
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
              <div className="font-bold text-amber-300">Orthogonal Projection onto b</div>
              <div className="mt-1 font-mono text-[11px]">
                proj = ({metrics.px.toFixed(2)}, {metrics.py.toFixed(2)})
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Rescaling <code className="text-sky-300">a</code> multiplies raw dot product yet leaves{" "}
                <strong className="text-white">cos(θ)</strong> totally invariant!
              </p>
            </div>

            <button
              onClick={() => {
                setAx(2.2);
                setAy(1.6);
                setBx(2.6);
                setBy(0);
              }}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Vectors
            </button>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="linalg"
        factoryName="Visual Linear Algebra & Vectors"
        accentColor="#3b82f6"
        tabId="dot-lab"
        challenges={challenges}
      />
    </div>
  );
}
