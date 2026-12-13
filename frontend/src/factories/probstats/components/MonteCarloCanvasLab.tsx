import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Target } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 380;

interface Dart {
  x: number;
  y: number;
  inCircle: boolean;
}

export function MonteCarloCanvasLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [darts, setDarts] = useState<Dart[]>([]);
  const [piTrace, setPiTrace] = useState<number[]>([]);
  const [running, setRunning] = useState(true);
  const [coinLog, setCoinLog] = useState<{ streaks5: number; headsAfter5: number; tailsAfter5: number; totalCoins: number }>({
    streaks5: 0,
    headsAfter5: 0,
    tailsAfter5: 0,
    totalCoins: 0,
  });

  const throwDarts = useCallback((count: number) => {
    setDarts((prev) => {
      const next = [...prev];
      const traceAdd: number[] = [];
      let inCount = next.filter((d) => d.inCircle).length;
      for (let i = 0; i < count; i++) {
        const x = Math.random();
        const y = Math.random();
        const inCircle = x * x + y * y <= 1;
        if (inCircle) inCount++;
        next.push({ x, y, inCircle });
        if (next.length % 10 === 0) {
          traceAdd.push((4 * inCount) / next.length);
        }
      }
      if (traceAdd.length > 0) {
        setPiTrace((t) => [...t, ...traceAdd].slice(-120));
      }
      return next.slice(-2600);
    });

    // Also run coin streak independence tracker in lockstep
    setCoinLog((prev) => {
      let s5 = prev.streaks5;
      let hA = prev.headsAfter5;
      let tA = prev.tailsAfter5;
      let streak = 0;
      let last = -1;
      for (let i = 0; i < count; i++) {
        const h = Math.random() < 0.5 ? 1 : 0;
        if (streak >= 5) {
          s5++;
          if (h === 1) hA++;
          else tA++;
        }
        streak = h === last ? streak + 1 : 1;
        last = h;
      }
      return { streaks5: s5, headsAfter5: hA, tailsAfter5: tA, totalCoins: prev.totalCoins + count };
    });
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      throwDarts(Math.max(4, Math.round(16 * simSpeed)));
    }, 80);
    return () => window.clearInterval(timer);
  }, [running, simSpeed, throwDarts]);

  const metrics = useMemo(() => {
    const total = darts.length;
    const inside = darts.filter((d) => d.inCircle).length;
    const piEst = total > 0 ? (4 * inside) / total : 0;
    const err = total > 0 ? Math.abs(piEst - Math.PI) : Math.PI;
    const postTotal = coinLog.headsAfter5 + coinLog.tailsAfter5;
    const postHeadsPct = postTotal > 0 ? (coinLog.headsAfter5 / postTotal) * 100 : 50;
    return { total, inside, piEst, err, postHeadsPct, postTotal };
  }, [darts, coinLog]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Left panel: Quarter circle board (320 x 320)
    const bx = 28;
    const by = 30;
    const size = 320;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, size, size);

    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bx, by + size, size, -Math.PI / 2, 0);
    ctx.stroke();

    for (const d of darts.slice(-1400)) {
      ctx.fillStyle = d.inCircle ? "#22d3ee" : "#f43f5e";
      ctx.beginPath();
      ctx.arc(bx + d.x * size, by + size - d.y * size, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Right panel: LLN convergence plot toward Math.PI
    const gx = 390;
    const gy = 38;
    const gw = CANVAS_W - gx - 28;
    const gh = 300;
    ctx.strokeStyle = "#1e293b";
    ctx.strokeRect(gx, gy, gw, gh);

    // Target PI line at y for pi=3.14159 on [2.5 .. 3.8]
    const mapY = (val: number) => gy + gh - ((Math.max(2.5, Math.min(3.8, val)) - 2.5) / 1.3) * gh;
    const pyTarget = mapY(Math.PI);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx, pyTarget);
    ctx.lineTo(gx + gw, pyTarget);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#34d399";
    ctx.font = "700 11px ui-monospace, monospace";
    ctx.fillText("Exact π = 3.14159", gx + 8, pyTarget - 6);

    if (piTrace.length > 1) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      piTrace.forEach((v, idx) => {
        const px = gx + (idx / Math.max(1, piTrace.length - 1)) * gw;
        const py = mapY(v);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 12px ui-sans-serif, system-ui";
    ctx.fillText("Law of Large Numbers Convergence Trace", gx + 8, gy + 18);
  }, [darts, piTrace]);

  const challenges: PlayChallengeItem[] = [
    { id: "mc-500", title: "Surpass 500 Darts", hint: "Let simulation or +500 Darts cross 500 total throws.", achieved: metrics.total >= 500 },
    { id: "mc-acc", title: "Lock π Within ±0.05", hint: "Gather >= 200 throws so π estimate lands within 0.05 of 3.1416.", achieved: metrics.total >= 200 && metrics.err <= 0.05 },
    { id: "mc-coin", title: "Bust Gambler's Fallacy Live", hint: "Log >= 10 post-5-streak flips verifying Heads stays ~50%.", achieved: metrics.postTotal >= 10 },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Target className="h-4 w-4" />
              <span>Monte Carlo π Dartboard &amp; Memoryless Coin Lab</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Watch random <span className="text-cyan-300">quarter-circle darts</span> converge onto π while live coin runs track post-streak odds.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              className="w-full touch-none rounded-xl border border-slate-800 bg-[#060b14]"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Estimated π</div>
                <div className="mt-1 font-mono text-xl font-bold text-cyan-300">{metrics.piEst.toFixed(4)}</div>
                <div className="text-[10px] text-slate-400">Error: ±{metrics.err.toFixed(4)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Total Darts</div>
                <div className="mt-1 font-mono text-xl font-bold text-white">{metrics.total}</div>
                <div className="text-[10px] text-slate-400">{metrics.inside} inside arc</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div className="font-bold text-amber-300">Post-5-Streak Coin Check</div>
              <div className="mt-1 flex items-baseline justify-between font-mono">
                <span className="text-slate-300">Next Heads % after 5+ streak:</span>
                <span className="text-base font-bold text-emerald-300">{metrics.postHeadsPct.toFixed(1)}%</span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                Sampled {metrics.postTotal} post-streak flips across {coinLog.totalCoins} coin tosses (always approaches 50%!).
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setRunning((r) => !r)}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? "Pause" : "Resume"}
              </button>
              <button
                onClick={() => throwDarts(500)}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
              >
                +500 Darts
              </button>
            </div>

            <button
              onClick={() => {
                setDarts([]);
                setPiTrace([]);
                setCoinLog({ streaks5: 0, headsAfter5: 0, tailsAfter5: 0, totalCoins: 0 });
              }}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Simulation
            </button>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="probstats"
        factoryName="Probability, Statistics & Monte Carlo"
        accentColor="#a855f7"
        tabId="montecarlo-lab"
        challenges={challenges}
      />
    </div>
  );
}
