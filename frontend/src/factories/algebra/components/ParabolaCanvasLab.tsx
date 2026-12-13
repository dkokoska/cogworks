import { useEffect, useMemo, useRef, useState } from "react";
import { Compass } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function ParabolaCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [a, setA] = useState(1.0);
  const [h, setH] = useState(1.5);
  const [k, setK] = useState(-3.0);
  const [seen, setSeen] = useState({ zeroRoots: false, tangentOne: false, archFlip: false });

  const stats = useMemo(() => {
    const safeA = Math.abs(a) < 0.1 ? 0.1 : a;
    const rhs = -k / safeA;
    if (rhs > 0.02) {
      const r = Math.sqrt(rhs);
      return { count: 2, label: "2 Real Roots", roots: [h - r, h + r] };
    }
    if (Math.abs(rhs) <= 0.02) {
      return { count: 1, label: "1 Tangent Root", roots: [h] };
    }
    return { count: 0, label: "0 Real (Complex Roots)", roots: [] as number[] };
  }, [a, h, k]);

  useEffect(() => {
    if (stats.count === 0) setSeen((s) => (s.zeroRoots ? s : { ...s, zeroRoots: true }));
    if (stats.count === 1) setSeen((s) => (s.tangentOne ? s : { ...s, tangentOne: true }));
    if (a < 0) setSeen((s) => (s.archFlip ? s : { ...s, archFlip: true }));
  }, [stats.count, a]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;
    const scale = 34;

    ctx.strokeStyle = "#111b2e";
    ctx.lineWidth = 1;
    for (let gx = -12; gx <= 12; gx++) {
      ctx.beginPath();
      ctx.moveTo(cx + gx * scale, 16);
      ctx.lineTo(cx + gx * scale, CANVAS_H - 16);
      ctx.stroke();
    }
    for (let gy = -6; gy <= 6; gy++) {
      ctx.beginPath();
      ctx.moveTo(16, cy - gy * scale);
      ctx.lineTo(CANVAS_W - 16, cy - gy * scale);
      ctx.stroke();
    }

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(16, cy);
    ctx.lineTo(CANVAS_W - 16, cy);
    ctx.moveTo(cx, 16);
    ctx.lineTo(cx, CANVAS_H - 16);
    ctx.stroke();

    const safeA = Math.abs(a) < 0.1 ? 0.1 : a;
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const xv = -12 + (i / 180) * 24;
      const yv = safeA * (xv - h) * (xv - h) + k;
      const px = cx + xv * scale;
      const py = cy - yv * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Vertex dot
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(cx + h * scale, cy - k * scale, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Roots
    ctx.fillStyle = "#34d399";
    for (const r of stats.roots) {
      ctx.beginPath();
      ctx.arc(cx + r * scale, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [a, h, k, stats.roots]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "para-zero",
      title: "Lift Bowl to 0 Real Roots",
      hint: "Keep `a > 0` and drag `k > 0` so the curve misses the x-axis completely.",
      achieved: seen.zeroRoots,
    },
    {
      id: "para-tangent",
      title: "Kiss the Axis at 1 Tangent Root",
      hint: "Set vertex `k = 0` to touch `y = 0` at a single double root.",
      achieved: seen.tangentOne,
    },
    {
      id: "para-flip",
      title: "Flip Concavity Into Projectile Arch",
      hint: "Drag `a < 0` to invert the parabola like gravity!",
      achieved: seen.archFlip,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-yellow-300">
              <Compass className="h-3.5 w-3.5" />
              <span>Parabola Vertex Form `a(x − h)² + k`</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Drag vertex `(h, k)` and curvature `a` directly to control 2, 1, or 0 real x-intercepts.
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
                <div className="text-[10px] uppercase text-slate-400">Roots Regime</div>
                <div className="text-xs font-bold text-emerald-300">{stats.label}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Vertex (h, k)</div>
                <div className="font-mono text-sm font-bold text-sky-300">({h.toFixed(1)}, {k.toFixed(1)})</div>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="flex justify-between text-slate-300">
                  <span>Curvature (a)</span>
                  <span className="font-mono text-yellow-300">{a.toFixed(1)}</span>
                </div>
                <input type="range" min={-2} max={2} step={0.2} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-yellow-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300">
                  <span>Horizontal Shift (h)</span>
                  <span className="font-mono text-sky-300">{h.toFixed(1)}</span>
                </div>
                <input type="range" min={-5} max={5} step={0.5} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-sky-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300">
                  <span>Vertical Shift (k)</span>
                  <span className="font-mono text-emerald-300">{k.toFixed(1)}</span>
                </div>
                <input type="range" min={-5} max={5} step={0.5} value={k} onChange={(e) => setK(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="algebra"
        factoryName="Visual Algebra, Ratios & Logarithms"
        accentColor="#eab308"
        tabId="parabola-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Classical Physics: Inverted Parabolas as Gravity Arcs",
            factoryId: "physics",
            tab: "projectile-lab",
            note: "Gravity −½gt² turns upside-down parabolas into real trajectories!",
          },
          {
            label: "Visual Calculus: Flat Slope = 0 at Vertex",
            factoryId: "calculus",
            tab: "slope-lab",
            note: "Watch derivative f'(x) cross zero cleanly right at a parabola's turning vertex!",
          },
        ]}
      />
    </div>
  );
}
