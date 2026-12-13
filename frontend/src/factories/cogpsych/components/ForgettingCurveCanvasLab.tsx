import { useEffect, useMemo, useRef, useState } from "react";
import { Brain, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function ForgettingCurveCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sm2Active, setSm2Active] = useState(true);
  const [horizonDays, setHorizonDays] = useState(30);
  const [difficultyRate, setDifficultyRate] = useState(1.0);
  const [seen, setSeen] = useState({ cramDrop: false, sm2Strong: false, hardConcept: false });

  const curves = useMemo(() => {
    const reviews = [1, 3, 7, 16, 30];
    const cramPts: { d: number; r: number }[] = [];
    const sm2Pts: { d: number; r: number }[] = [];

    let stab = 2.4 / difficultyRate;
    let lastRev = 0;

    for (let d = 0; d <= horizonDays; d++) {
      const cramVal = 100 * Math.exp(-d / (2.4 / difficultyRate));
      if (reviews.includes(d) && d > 0) {
        stab *= 2.15;
        lastRev = d;
      }
      const sm2Val = 100 * Math.exp(-(d - lastRev) / stab);
      cramPts.push({ d, r: cramVal });
      sm2Pts.push({ d, r: sm2Val });
    }

    return {
      cramPts,
      sm2Pts,
      reviews: reviews.filter((r) => r <= horizonDays),
      endCram: cramPts[cramPts.length - 1].r,
      endSm2: sm2Pts[sm2Pts.length - 1].r,
    };
  }, [horizonDays, difficultyRate]);

  useEffect(() => {
    if (horizonDays >= 14 && curves.endCram < 15) setSeen((s) => (s.cramDrop ? s : { ...s, cramDrop: true }));
    if (sm2Active && horizonDays >= 30 && curves.endSm2 >= 75) setSeen((s) => (s.sm2Strong ? s : { ...s, sm2Strong: true }));
    if (difficultyRate >= 1.4) setSeen((s) => (s.hardConcept ? s : { ...s, hardConcept: true }));
  }, [sm2Active, horizonDays, difficultyRate, curves]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const padL = 62;
    const padR = 32;
    const padT = 36;
    const padB = 46;
    const w = CANVAS_W - padL - padR;
    const h = CANVAS_H - padT - padB;
    const mapX = (d: number) => padL + (d / horizonDays) * w;
    const mapY = (r: number) => padT + h * (1 - r / 100);

    // 80% target line
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(padL, mapY(80));
    ctx.lineTo(padL + w, mapY(80));
    ctx.stroke();
    ctx.setLineDash([]);

    // Cramming line
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    curves.cramPts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(mapX(p.d), mapY(p.r));
      else ctx.lineTo(mapX(p.d), mapY(p.r));
    });
    ctx.stroke();

    // SM-2 Spaced curve
    if (sm2Active) {
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      curves.sm2Pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(mapX(p.d), mapY(p.r));
        else ctx.lineTo(mapX(p.d), mapY(p.r));
      });
      ctx.stroke();

      for (const rd of curves.reviews) {
        ctx.fillStyle = "#22d3ee";
        ctx.beginPath();
        ctx.arc(mapX(rd), mapY(100), 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 13px Inter, system-ui, sans-serif";
    ctx.fillText(`Day ${horizonDays} Retention: Cramming ${curves.endCram.toFixed(1)}% vs SM-2 Spaced ${curves.endSm2.toFixed(1)}%`, padL, 24);
  }, [curves, sm2Active, horizonDays]);

  const challenges: PlayChallengeItem[] = [
    { id: "cram", title: "Observe Cramming Crash Below 15% by Day >= 14", hint: "Red exponential decay curve plummets rapidly without spaced retrieval.", achieved: seen.cramDrop },
    { id: "sm2", title: "Maintain >= 75% Recall at Day 30 With SM-2 Reviews", hint: "Keep SM-2 Curve ON and horizon >= 30 days.", achieved: seen.sm2Strong },
    { id: "hard", title: "Test Higher Concept Difficulty (>= 1.4× Decay Speed)", hint: "Slide Material Complexity higher to see why tougher concepts rely even more on spacing.", achieved: seen.hardConcept },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Brain className="h-4 w-4 text-cyan-400" />
              Ebbinghaus Forgetting Curve vs. CogWorks SM-2 Spacing
            </div>
            <p className="text-xs text-slate-400">
              See why CogWorks schedules Play &amp; Refresh flashcards at expanding intervals (<code>1d → 3d → 7d → 16d → 30d</code>).
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="w-full rounded-xl border border-slate-800 bg-[#060b16]" />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">1-Night Cram</div>
                <div className="text-base font-bold text-rose-400">{curves.endCram.toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">SM-2 Spaced</div>
                <div className="text-base font-bold text-emerald-300">{sm2Active ? `${curves.endSm2.toFixed(1)}%` : "Hidden"}</div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-200">
                <span>Show SM-2 Spaced Reviews</span>
                <input type="checkbox" checked={sm2Active} onChange={(e) => setSm2Active(e.target.checked)} className="h-4 w-4 accent-emerald-400" />
              </label>
              <div>
                <div className="flex justify-between font-semibold text-cyan-300">
                  <span>Horizon (Days)</span>
                  <span className="font-mono">{horizonDays}d</span>
                </div>
                <input type="range" min={7} max={45} step={1} value={horizonDays} onChange={(e) => setHorizonDays(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="flex justify-between font-semibold text-purple-300">
                  <span>Concept Complexity Speed</span>
                  <span className="font-mono">{difficultyRate.toFixed(1)}×</span>
                </div>
                <input type="range" min={0.7} max={1.8} step={0.1} value={difficultyRate} onChange={(e) => setDifficultyRate(Number(e.target.value))} className="w-full accent-purple-400" />
              </div>

              <button onClick={() => { setSm2Active(true); setHorizonDays(30); setDifficultyRate(1.0); }} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-300">
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="cogpsych"
        factoryName="Cognitive Psych, Memory & Decision Science"
        accentColor="#8b5cf6"
        tabId="forgetting-lab"
        challenges={challenges}
        bridges={[
          { label: "Visual Algebra: Exponential Decay Equations", factoryId: "algebra", tab: "exp-log-lab", note: "Ebbinghaus decay `e^(-t/S)` follows the exact exponential curves explored in Algebra!" },
          { label: "Probability & Stats: Prior vs Updated Posterior Confidence", factoryId: "probstats", tab: "bayes-lab", note: "Both Bayesian belief updating and SM-2 stability react cleanly to each fresh observation!" },
        ]}
      />
    </div>
  );
}
