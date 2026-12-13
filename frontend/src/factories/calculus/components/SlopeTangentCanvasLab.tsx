import { useEffect, useMemo, useRef, useState } from "react";
import { Activity } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

type CurveId = "quadratic" | "sine" | "cubic";

function evalCurve(id: CurveId, x: number): { y: number; dy: number } {
  if (id === "sine") return { y: 2 * Math.sin(x), dy: 2 * Math.cos(x) };
  if (id === "cubic") return { y: 0.25 * x * x * x - 1.5 * x, dy: 0.75 * x * x - 1.5 };
  return { y: 0.5 * x * x - 1.5, dy: x };
}

export function SlopeTangentCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);

  const [fnId, setFnId] = useState<CurveId>("quadratic");
  const [xVal, setXVal] = useState(1.5);
  const [dx, setDx] = useState(1.2);
  const [seen, setSeen] = useState({ tinyDx: false, zeroSlope: false, cubicTest: false });

  const metrics = useMemo(() => {
    const p1 = evalCurve(fnId, xVal);
    const p2 = evalCurve(fnId, xVal + dx);
    const secant = (p2.y - p1.y) / Math.max(0.001, dx);
    const err = Math.abs(secant - p1.dy);
    return {
      y: Number.isFinite(p1.y) ? p1.y : 0,
      exactSlope: Number.isFinite(p1.dy) ? p1.dy : 0,
      secantSlope: Number.isFinite(secant) ? secant : 0,
      error: Number.isFinite(err) ? err : 0,
    };
  }, [fnId, xVal, dx]);

  useEffect(() => {
    if (dx <= 0.1) setSeen((s) => (s.tinyDx ? s : { ...s, tinyDx: true }));
    if (Math.abs(metrics.exactSlope) <= 0.12) setSeen((s) => (s.zeroSlope ? s : { ...s, zeroSlope: true }));
    if (fnId === "cubic") setSeen((s) => (s.cubicTest ? s : { ...s, cubicTest: true }));
  }, [dx, metrics.exactSlope, fnId]);

  const updateXFromPointer = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const lx = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const worldX = Math.max(-4.5, Math.min(4.5, (lx - CANVAS_W / 2) / 68));
    setXVal(Number(worldX.toFixed(2)));
  };

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2 + 12;
    const sx = 68;
    const sy = 44;
    const toPxX = (x: number) => cx + x * sx;
    const toPxY = (y: number) => cy - y * sy;

    // Grid
    ctx.strokeStyle = "#111b2e";
    ctx.lineWidth = 1;
    for (let gx = -6; gx <= 6; gx++) {
      ctx.beginPath();
      ctx.moveTo(toPxX(gx), 14);
      ctx.lineTo(toPxX(gx), CANVAS_H - 14);
      ctx.stroke();
    }
    for (let gy = -4; gy <= 4; gy++) {
      ctx.beginPath();
      ctx.moveTo(16, toPxY(gy));
      ctx.lineTo(CANVAS_W - 16, toPxY(gy));
      ctx.stroke();
    }

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(16, cy);
    ctx.lineTo(CANVAS_W - 16, cy);
    ctx.moveTo(cx, 14);
    ctx.lineTo(cx, CANVAS_H - 14);
    ctx.stroke();

    // Derivative f'(x) dashed curve
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "rgba(6, 182, 212, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const xv = -6 + (i / 180) * 12;
      const { dy } = evalCurve(fnId, xv);
      const px = toPxX(xv);
      const py = toPxY(dy);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Curve f(x)
    ctx.strokeStyle = "#818cf8";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const xv = -6 + (i / 180) * 12;
      const { y } = evalCurve(fnId, xv);
      const px = toPxX(xv);
      const py = toPxY(y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Exact tangent line (cyan) & secant line (orange)
    const span = 2.6;
    const p1 = evalCurve(fnId, xVal);
    const p2 = evalCurve(fnId, xVal + dx);

    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(toPxX(xVal - span), toPxY(p1.y - span * p1.dy));
    ctx.lineTo(toPxX(xVal + span), toPxY(p1.y + span * p1.dy));
    ctx.stroke();

    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(toPxX(xVal - span * 0.7), toPxY(p1.y - span * 0.7 * metrics.secantSlope));
    ctx.lineTo(toPxX(xVal + span * 1.1), toPxY(p1.y + span * 1.1 * metrics.secantSlope));
    ctx.stroke();

    // Points
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(toPxX(xVal), toPxY(p1.y), 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fb923c";
    ctx.beginPath();
    ctx.arc(toPxX(xVal + dx), toPxY(p2.y), 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a5b4fc";
    ctx.font = "11px Inter, sans-serif";
    ctx.fillText("Solid: f(x) · Dashed Cyan: f'(x) · Orange: Secant(Δx)", 24, 24);
  }, [fnId, xVal, dx, metrics.secantSlope]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "calc-tiny-dx",
      title: "Collapse Secant Error (Δx ≤ 0.1)",
      hint: "Shrink Step Δx toward 0.05 to fuse the orange secant onto cyan tangent.",
      achieved: seen.tinyDx,
    },
    {
      id: "calc-zero-slope",
      title: "Locate Critical Peak/Valley (f'(x) ≈ 0)",
      hint: "Drag x onto a curve bottom or hill peak until Exact Tangent hits 0.00.",
      achieved: seen.zeroSlope,
    },
    {
      id: "calc-cubic",
      title: "Spot Double Extrema on Cubic S-Curve",
      hint: "Switch Curve to Cubic S-Curve and inspect both turning points.",
      achieved: seen.cubicTest,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-300">
              <Activity className="h-3.5 w-3.5" />
              <span>Secant-to-Tangent Microscope &amp; Derivative Speedometer</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Drag directly on the canvas to scrub `x`, and shrink `Δx` until secant slope fuses with `f'(x)`.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => { draggingRef.current = true; updateXFromPointer(e.clientX); }}
              onPointerMove={(e) => { if (draggingRef.current) updateXFromPointer(e.clientX); }}
              onPointerUp={() => { draggingRef.current = false; }}
              onPointerLeave={() => { draggingRef.current = false; }}
              className="w-full cursor-ew-resize touch-none rounded-xl border border-slate-800 bg-[#060b16]"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Exact Tangent f'(x)</div>
                <div className="font-mono text-lg font-bold text-cyan-300">{metrics.exactSlope.toFixed(2)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Secant Slope</div>
                <div className="font-mono text-lg font-bold text-orange-300">{metrics.secantSlope.toFixed(2)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Secant Error</div>
                <div className="font-mono text-sm font-bold text-emerald-300">{metrics.error.toFixed(3)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Position x</div>
                <div className="font-mono text-sm font-bold text-yellow-300">{xVal.toFixed(2)}</div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Inspect Point (x)</span>
                  <span className="font-mono text-yellow-300">{xVal.toFixed(2)}</span>
                </div>
                <input type="range" min={-4} max={4} step={0.1} value={xVal} onChange={(e) => setXVal(Number(e.target.value))} className="w-full accent-yellow-400" />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Secant Step (Δx)</span>
                  <span className="font-mono text-orange-300">{dx.toFixed(2)}</span>
                </div>
                <input type="range" min={0.02} max={2.5} step={0.02} value={dx} onChange={(e) => setDx(Number(e.target.value))} className="w-full accent-orange-400" />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {([
                  ["quadratic", "Quadratic Bowl"],
                  ["sine", "Sine Wave"],
                  ["cubic", "Cubic S-Curve"],
                ] as [CurveId, string][]).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setFnId(id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      fnId === id ? "border-indigo-400 bg-indigo-500/20 text-indigo-200" : "border-slate-800 bg-slate-900 text-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="calculus"
        factoryName="Visual Calculus & Change"
        accentColor="#6366f1"
        tabId="slope-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Classical Physics: Velocity vy Crossing 0 at Projectile Apex",
            factoryId: "physics",
            tab: "projectile-lab",
            note: "Where height slope vy(t) = 0 cleanly marks peak apex height!",
          },
        ]}
      />
    </div>
  );
}
