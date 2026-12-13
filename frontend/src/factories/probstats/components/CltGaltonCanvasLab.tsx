import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BarChart3, Play, RotateCcw, Sparkles } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 380;
const BINS = 24;

type ParentShape = "uniform" | "skewed" | "bimodal";

function drawOne(parent: ParentShape): number {
  if (parent === "uniform") return Math.random();
  if (parent === "skewed") {
    // Exponential-like truncated to [0, 1] strongly right-skewed
    const u = Math.random();
    return Math.min(0.999, Math.pow(u, 2.7));
  }
  // Bimodal U-shape near 0.12 and 0.88
  const side = Math.random() < 0.5 ? 0.14 : 0.86;
  return Math.max(0.01, Math.min(0.99, side + (Math.random() - 0.5) * 0.22));
}

export function CltGaltonCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [parent, setParent] = useState<ParentShape>("skewed");
  const [sampleN, setSampleN] = useState<number>(1);
  const [samples, setSamples] = useState<number[]>(() => Array.from({ length: 120 }, () => drawOne("skewed")));
  const [seen, setSeen] = useState({ bimodalFlat: false, cltBell: false, highSampleBurst: false });

  const addBatch = useCallback(
    (count: number, p = parent, n = sampleN) => {
      const next: number[] = [];
      for (let i = 0; i < count; i++) {
        let sum = 0;
        for (let k = 0; k < n; k++) sum += drawOne(p);
        next.push(sum / n);
      }
      setSamples((prev) => [...prev, ...next].slice(-2000));
    },
    [parent, sampleN]
  );

  const resetShape = (p: ParentShape, n: number) => {
    setParent(p);
    setSampleN(n);
    const init: number[] = [];
    for (let i = 0; i < 140; i++) {
      let sum = 0;
      for (let k = 0; k < n; k++) sum += drawOne(p);
      init.push(sum / n);
    }
    setSamples(init);
  };

  const stats = useMemo(() => {
    const m = samples.reduce((s, x) => s + x, 0) / Math.max(1, samples.length);
    const variance = samples.reduce((s, x) => s + (x - m) * (x - m), 0) / Math.max(1, samples.length);
    const sd = Math.sqrt(variance);
    const bins = Array(BINS).fill(0);
    for (const v of samples) {
      const bi = Math.max(0, Math.min(BINS - 1, Math.floor(v * BINS)));
      bins[bi]++;
    }
    return { mean: m, sd, bins };
  }, [samples]);

  useEffect(() => {
    setSeen((prev) => ({
      bimodalFlat: prev.bimodalFlat || (parent === "bimodal" && sampleN === 1),
      cltBell: prev.cltBell || (sampleN >= 15 && samples.length >= 300),
      highSampleBurst: prev.highSampleBurst || samples.length >= 600,
    }));
  }, [parent, sampleN, samples.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const padL = 42;
    const padR = 24;
    const padT = 36;
    const padB = 40;
    const plotW = CANVAS_W - padL - padR;
    const plotH = CANVAS_H - padT - padB;
    const maxCount = Math.max(8, ...stats.bins);

    // Baseline grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.beginPath();
    ctx.moveTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    const barW = plotW / BINS;
    for (let i = 0; i < BINS; i++) {
      const h = (stats.bins[i] / maxCount) * plotH;
      const x = padL + i * barW + 2;
      const y = padT + plotH - h;
      ctx.fillStyle = sampleN >= 15 ? "#10b981" : parent === "bimodal" ? "#f59e0b" : "#a855f7";
      ctx.fillRect(x, y, Math.max(4, barW - 4), h);
    }

    // Normal theoretical overlay for N >= 5
    if (sampleN >= 5 && stats.sd > 0.01) {
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let px = 0; px <= plotW; px += 4) {
        const xVal = px / plotW;
        const z = (xVal - stats.mean) / stats.sd;
        const pdf = Math.exp(-0.5 * z * z) / (stats.sd * Math.sqrt(2 * Math.PI));
        const expectedCount = (pdf / BINS) * samples.length;
        const py = padT + plotH - (expectedCount / maxCount) * plotH;
        if (px === 0) ctx.moveTo(padL + px, py);
        else ctx.lineTo(padL + px, py);
      }
      ctx.stroke();
    }

    // Mean vertical line
    const mx = padL + stats.mean * plotW;
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mx, padT);
    ctx.lineTo(mx, padT + plotH);
    ctx.stroke();
    ctx.restore();

    ctx.font = "700 11px ui-sans-serif, system-ui";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`Mean = ${stats.mean.toFixed(3)}`, Math.min(CANVAS_W - 110, mx + 6), padT + 14);
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("0.0", padL - 6, CANVAS_H - 16);
    ctx.fillText("0.5", padL + plotW / 2 - 10, CANVAS_H - 16);
    ctx.fillText("1.0", padL + plotW - 18, CANVAS_H - 16);
  }, [stats, parent, sampleN, samples.length]);

  const challenges: PlayChallengeItem[] = [
    { id: "clt-bi", title: "Spot Empty Valley at N = 1", hint: "Load Bimodal U-Shape at N = 1 to see Mean land between peaks!", achieved: seen.bimodalFlat },
    { id: "clt-bell", title: "Morph Into Normal Bell Curve", hint: "Set Sample Size N >= 15 and collect >= 300 sample averages.", achieved: seen.cltBell },
    { id: "clt-600", title: "Lock Smooth Histogram (>= 600)", hint: "Click Draw +250 twice so sample count reaches >= 600.", achieved: seen.highSampleBurst },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <BarChart3 className="h-4 w-4" />
              <span>Central Limit Theorem &amp; Sampling Distribution Builder</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Start from skewed or bimodal parents at <code className="text-sky-300">N=1</code>, then increase{" "}
              <strong className="text-emerald-300">Sample Size N</strong> to watch averages morph into a crisp Normal bell curve!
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
                <div className="text-[10px] font-bold uppercase text-slate-400">Spread (SE = σ/√N)</div>
                <div className="mt-1 font-mono text-lg font-bold text-emerald-300">{stats.sd.toFixed(3)}</div>
                <div className="text-[10px] text-slate-400">Sample Size N = {sampleN}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Collected Averages</div>
                <div className="mt-1 font-mono text-lg font-bold text-purple-300">{samples.length}</div>
                <div className="text-[10px] text-slate-400">Mean = {stats.mean.toFixed(3)}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Parent Shape</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "uniform", label: "Uniform" },
                    { id: "skewed", label: "Right Skew" },
                    { id: "bimodal", label: "Bimodal U" },
                  ] as { id: ParentShape; label: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => resetShape(s.id, sampleN)}
                    className={`min-h-[36px] rounded-xl border px-2 py-1 text-xs font-semibold ${
                      parent === s.id ? "border-emerald-400 bg-emerald-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sample Size N per Mean</div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 5, 15, 30].map((n) => (
                  <button
                    key={n}
                    onClick={() => resetShape(parent, n)}
                    className={`min-h-[36px] rounded-xl border font-mono text-xs font-bold ${
                      sampleN === n ? "border-amber-400 bg-amber-500/20 text-amber-200" : "border-slate-800 bg-slate-950 text-slate-300"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => addBatch(250)}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Draw +250
              </button>
              <button
                onClick={() => addBatch(50)}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Play className="h-3.5 w-3.5" />
                Draw +50
              </button>
            </div>

            <button
              onClick={() => resetShape(parent, sampleN)}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Histogram
            </button>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="probstats"
        factoryName="Probability, Statistics & Monte Carlo"
        accentColor="#a855f7"
        tabId="clt-lab"
        challenges={challenges}
      />
    </div>
  );
}
