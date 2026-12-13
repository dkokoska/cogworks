import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, TrendingUp } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function CompoundInflationCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [nominalPct, setNominalPct] = useState(8);
  const [inflationPct, setInflationPct] = useState(3);
  const [years, setYears] = useState(30);
  const [seen, setSeen] = useState({ thirtyYr: false, negativeReal: false, rule72: false });

  const model = useMemo(() => {
    const p = 1000;
    const rn = nominalPct / 100;
    const inf = inflationPct / 100;
    const rReal = (1 + rn) / Math.max(0.01, 1 + inf) - 1;
    const points: { t: number; nom: number; real: number }[] = [];
    for (let t = 0; t <= years; t++) {
      points.push({ t, nom: p * Math.pow(1 + rn, t), real: p * Math.pow(1 + rReal, t) });
    }
    const end = points[points.length - 1];
    const diffRate = Math.max(0.5, Math.abs(rReal * 100));
    return { points, endNom: end.nom, endReal: end.real, realRatePct: rReal * 100, dblYears: 72 / diffRate };
  }, [nominalPct, inflationPct, years]);

  useEffect(() => {
    if (years >= 30 && model.endReal >= 2500) setSeen((s) => (s.thirtyYr ? s : { ...s, thirtyYr: true }));
    if (model.realRatePct < 0) setSeen((s) => (s.negativeReal ? s : { ...s, negativeReal: true }));
    if (Math.abs(model.realRatePct - 6) < 1.5 && years >= 12) setSeen((s) => (s.rule72 ? s : { ...s, rule72: true }));
  }, [years, model]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const padL = 70;
    const padR = 32;
    const padT = 36;
    const padB = 42;
    const w = CANVAS_W - padL - padR;
    const h = CANVAS_H - padT - padB;
    const maxV = Math.max(2500, model.endNom * 1.1);
    const mapX = (t: number) => padL + (t / years) * w;
    const mapY = (v: number) => padT + h * (1 - Math.min(1, v / maxV));

    // Baseline $1000 dashed
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(padL, mapY(1000));
    ctx.lineTo(padL + w, mapY(1000));
    ctx.stroke();
    ctx.setLineDash([]);

    // Nominal curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    model.points.forEach((pt, idx) => {
      const px = mapX(pt.t);
      const py = mapY(pt.nom);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Real curve
    ctx.strokeStyle = model.realRatePct >= 0 ? "#22c55e" : "#f43f5e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    model.points.forEach((pt, idx) => {
      const px = mapX(pt.t);
      const py = mapY(pt.real);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 13px Inter, system-ui, sans-serif";
    ctx.fillText(`Starting $1,000 -> Nominal $${Math.round(model.endNom).toLocaleString()} | Real Purchasing Power $${Math.round(model.endReal).toLocaleString()}`, padL, 24);
  }, [model, years]);

  const challenges: PlayChallengeItem[] = [
    { id: "thirty", title: "Grow Real Wealth Past $2,500 Over >= 30 Years", hint: "Keep Nominal above Inflation and push Years >= 30.", achieved: seen.thirtyYr },
    { id: "negReal", title: "Catch Silent Negative Real Yield (Inflation > Return)", hint: "Set Inflation higher than Nominal Yield to see green flip red below $1,000!", achieved: seen.negativeReal },
    { id: "r72", title: "Verify Rule of 72 Doubling (~6% Real -> ~12 Yrs)", hint: "Dial Nominal − Inflation close to 6% and check doubling years.", achieved: seen.rule72 },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              Nominal Return vs. Real Inflation-Adjusted Compounding
            </div>
            <p className="text-xs text-slate-400">
              Compare raw printed dollars against true inflation-adjusted purchasing power (`(1 + r)/(1 + i) - 1`).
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
                <div className="text-[10px] font-sans uppercase text-slate-400">Real Rate / Yr</div>
                <div className={`text-base font-bold ${model.realRatePct >= 0 ? "text-emerald-300" : "text-rose-400"}`}>
                  {model.realRatePct.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Rule-72 Double</div>
                <div className="text-base font-bold text-cyan-300">{model.dblYears.toFixed(1)} yrs</div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-sky-300">
                  <span>Nominal Return (%)</span>
                  <span className="font-mono">{nominalPct}%</span>
                </div>
                <input type="range" min={0} max={15} step={1} value={nominalPct} onChange={(e) => setNominalPct(Number(e.target.value))} className="w-full accent-sky-400" />
              </div>
              <div>
                <div className="flex justify-between font-semibold text-rose-300">
                  <span>Annual Inflation (%)</span>
                  <span className="font-mono">{inflationPct}%</span>
                </div>
                <input type="range" min={0} max={10} step={1} value={inflationPct} onChange={(e) => setInflationPct(Number(e.target.value))} className="w-full accent-rose-400" />
              </div>
              <div>
                <div className="flex justify-between font-semibold text-emerald-300">
                  <span>Horizon (Years)</span>
                  <span className="font-mono">{years} yrs</span>
                </div>
                <input type="range" min={5} max={45} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>

              <button onClick={() => { setNominalPct(8); setInflationPct(3); setYears(30); }} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-300">
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="economics"
        factoryName="Economics & Game Theory"
        accentColor="#eab308"
        tabId="compound-lab"
        challenges={challenges}
        bridges={[
          { label: "Visual Algebra: Exponents & Multiplicative Growth Factors", factoryId: "algebra", tab: "exp-log-lab", note: "Compound returns `(1 + r)^T` and inflation decay share exact exponential algebra!" },
        ]}
      />
    </div>
  );
}
