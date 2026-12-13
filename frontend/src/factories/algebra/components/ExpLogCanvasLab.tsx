import { useEffect, useMemo, useRef, useState } from "react";
import { TrendingUp } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function ExpLogCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [base, setBase] = useState(2);
  const [xVal, setXVal] = useState(4);
  const [logAxis, setLogAxis] = useState(false);
  const [seen, setSeen] = useState({ negativePower: false, base10: false, logToggle: false });

  useEffect(() => {
    if (xVal < 0) setSeen((s) => (s.negativePower ? s : { ...s, negativePower: true }));
  }, [xVal]);
  useEffect(() => {
    if (base >= 10) setSeen((s) => (s.base10 ? s : { ...s, base10: true }));
  }, [base]);
  useEffect(() => {
    if (logAxis) setSeen((s) => (s.logToggle ? s : { ...s, logToggle: true }));
  }, [logAxis]);

  const metrics = useMemo(() => {
    const val = Math.pow(base, xVal);
    const lin = 2 * Math.max(0, xVal) + 1;
    const phExample = Math.max(0, Math.min(14, 7 - xVal));
    return {
      val: Number.isFinite(val) ? val : 0,
      lin: Number.isFinite(lin) ? lin : 0,
      phExample: Number.isFinite(phExample) ? phExample : 7,
    };
  }, [base, xVal]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const padL = 62;
    const padR = 30;
    const padT = 30;
    const padB = 46;
    const w = CANVAS_W - padL - padR;
    const h = CANVAS_H - padT - padB;
    const xMin = -3;
    const xMax = 6;
    const yMaxLinear = base === 10 ? 1000 : 70;

    const toPxX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * w;
    const toPxY = (y: number) => {
      if (logAxis) {
        const ly = Math.log10(Math.max(1e-3, y));
        const minL = -3;
        const maxL = base === 10 ? 6 : 2.5;
        const u = Math.max(0, Math.min(1.05, (ly - minL) / (maxL - minL)));
        return padT + h - u * h;
      }
      const u = Math.max(0, Math.min(1.05, y / yMaxLinear));
      return padT + h - u * h;
    };

    // Axes
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + h);
    ctx.lineTo(padL + w, padT + h);
    ctx.stroke();

    // Linear comparison curve (y = 6x + 2 for > 0)
    if (!logAxis) {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const xv = xMin + (i / 90) * (xMax - xMin);
        const yv = Math.max(0, 5 * xv + 4);
        const px = toPxX(xv);
        const py = toPxY(yv);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Exponential curve b^x
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const xv = xMin + (i / 120) * (xMax - xMin);
      const yv = Math.pow(base, xv);
      const px = toPxX(xv);
      const py = toPxY(yv);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Current dot + x=0 marker
    const px = toPxX(xVal);
    const py = toPxY(metrics.val);
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(px, Math.max(padT, Math.min(padT + h, py)), 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px Inter, sans-serif";
    ctx.fillText(logAxis ? "LOG₁₀ Y-AXIS (Exponential straightens into a line!)" : "LINEAR Y-AXIS (bˣ explodes past straight lines)", padL + 10, 22);
  }, [base, xVal, logAxis, metrics.val]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "explog-neg",
      title: "Cross Zero Into Negative Powers",
      hint: "Slide Exponent `x < 0` to verify `b⁻ⁿ = 1/bⁿ` stays strictly positive.",
      achieved: seen.negativePower,
    },
    {
      id: "explog-base10",
      title: "Switch to Base 10 (Chemical pH)",
      hint: "Click `Base 10` to explore orders-of-magnitude steps.",
      achieved: seen.base10,
    },
    {
      id: "explog-lens",
      title: "Straighten Growth on Log Axis",
      hint: "Toggle `Y-Axis: LOG₁₀` to see exponential explosion straighten cleanly!",
      achieved: seen.logToggle,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-300">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Exponents vs. Logarithmic Zoom Lens</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Explore negative inverse powers, base-10 jumps (`pH` / `Decibels`), and why log plots turn `bˣ` straight.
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
                <div className="text-[10px] uppercase text-slate-400">
                  {base}^{xVal}
                </div>
                <div className="font-mono text-lg font-bold text-orange-300">
                  {metrics.val >= 1000 ? metrics.val.toExponential(2) : metrics.val.toFixed(3)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">pH Scale Analog</div>
                <div className="font-mono text-lg font-bold text-purple-300">pH {metrics.phExample.toFixed(1)}</div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Exponent (x)</span>
                  <span className="font-mono text-yellow-300">x = {xVal}</span>
                </div>
                <input type="range" min={-3} max={6} step={0.5} value={xVal} onChange={(e) => setXVal(Number(e.target.value))} className="w-full accent-orange-400" />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {[2, 3, 10].map((b) => (
                  <button
                    key={b}
                    onClick={() => setBase(b)}
                    className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
                      base === b ? "border-orange-400 bg-orange-500/20 text-orange-200" : "border-slate-800 bg-slate-900 text-slate-300"
                    }`}
                  >
                    Base {b}
                  </button>
                ))}
                <button
                  onClick={() => setLogAxis((v) => !v)}
                  className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
                    logAxis ? "border-purple-400 bg-purple-500/20 text-purple-200" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  Y-Axis: {logAxis ? "LOG₁₀" : "Linear"}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Inverse identity: <code className="text-purple-300">log_{base}({metrics.val.toFixed(2)}) = {xVal}</code>.
              </p>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="algebra"
        factoryName="Visual Algebra, Ratios & Logarithms"
        accentColor="#f97316"
        tabId="exp-log-lab"
        challenges={challenges}
        bridges={[
          {
            label: "General Chemistry: Titration & Acid pH Curves",
            factoryId: "genchem",
            tab: "titration-lab",
            note: "See Base-10 log pH steps drive real acid-base titration curves!",
          },
        ]}
      />
    </div>
  );
}
