import { useEffect, useMemo, useRef, useState } from "react";
import { Grid3X3, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 380;

const PRESETS = [
  { id: "rare", label: "Rare Malware (1%)", prev: 1, sens: 95, fpr: 5 },
  { id: "spam", label: "Email Spam (20%)", prev: 20, sens: 92, fpr: 3 },
  { id: "highrisk", label: "Targeted Screen (15%)", prev: 15, sens: 96, fpr: 4 },
];

export function BayesGridCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [prevalence, setPrevalence] = useState(1);
  const [sensitivity, setSensitivity] = useState(95);
  const [fpr, setFpr] = useState(5);
  const [activePreset, setActivePreset] = useState("rare");
  const [seen, setSeen] = useState({ trap: false, highPost: false, lowFpr: false });

  const counts = useMemo(() => {
    const p = prevalence / 100;
    const s = sensitivity / 100;
    const f = fpr / 100;
    const tp = Math.round(p * s * 1000);
    const fn = Math.round(p * (1 - s) * 1000);
    const fp = Math.round((1 - p) * f * 1000);
    const tn = Math.max(0, 1000 - tp - fn - fp);
    const alarms = tp + fp;
    const posterior = alarms > 0 ? (tp / alarms) * 100 : 0;
    return { tp, fn, fp, tn, alarms, posterior };
  }, [prevalence, sensitivity, fpr]);

  useEffect(() => {
    setSeen((p) => ({
      trap: p.trap || (prevalence <= 2 && counts.posterior < 25),
      highPost: p.highPost || counts.posterior >= 80,
      lowFpr: p.lowFpr || (fpr <= 1 && prevalence <= 3 && counts.posterior > 40),
    }));
  }, [prevalence, fpr, counts.posterior]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // 40 cols x 25 rows = 1,000 population dots cleanly spaced
    const cols = 40;
    const rows = 25;
    const marginX = 32;
    const marginY = 48;
    const cellW = (CANVAS_W - marginX * 2) / cols;
    const cellH = (CANVAS_H - marginY - 24) / rows;

    // Header legend bar
    const legend = [
      { label: `True Positive (${counts.tp})`, color: "#ec4899" },
      { label: `False Positive (${counts.fp})`, color: "#f59e0b" },
      { label: `Missed / FN (${counts.fn})`, color: "#38bdf8" },
      { label: `Clean / TN (${counts.tn})`, color: "#334155" },
    ];
    let lx = marginX;
    ctx.font = "700 11px ui-sans-serif, system-ui";
    for (const item of legend) {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(lx + 6, 22, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(item.label, lx + 16, 26);
      lx += 190;
    }

    for (let i = 0; i < 1000; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = marginX + col * cellW + cellW / 2;
      const cy = marginY + row * cellH + cellH / 2;
      let color = "#1e293b";
      if (i < counts.tp) color = "#ec4899";
      else if (i < counts.tp + counts.fn) color = "#38bdf8";
      else if (i < counts.tp + counts.fn + counts.fp) color = "#f59e0b";

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, i < counts.tp + counts.fn + counts.fp ? 4.4 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [counts]);

  const challenges: PlayChallengeItem[] = [
    { id: "by-trap", title: "See Base-Rate Paradox Live", hint: "Keep Prevalence <= 2% with FPR >= 5% so Posterior drops < 25%.", achieved: seen.trap },
    { id: "by-hi", title: "Push Signal Past 80% Precision", hint: "Raise Prevalence or trim FPR until P(Real | Alert) >= 80%.", achieved: seen.highPost },
    { id: "by-fpr", title: "Rescue Rare Screening via Ultra-Low FPR", hint: "Keep Prevalence <= 3% and cut FPR to <= 1% so Posterior > 40%.", achieved: seen.lowFpr },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
              <Grid3X3 className="h-4 w-4" />
              <span>1,000-Person Bayes Base-Rate Icon Array</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Watch how <strong className="text-amber-300">False Alarms</strong> across healthy crowds dwarf{" "}
              <strong className="text-pink-300">True Positives</strong> when base prevalence is low.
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
                <div className="text-[10px] font-bold uppercase text-slate-400">Posterior P(Real | +)</div>
                <div className={`mt-1 font-mono text-xl font-bold ${counts.posterior >= 75 ? "text-emerald-300" : counts.posterior < 25 ? "text-amber-300" : "text-purple-300"}`}>
                  {counts.posterior.toFixed(1)}%
                </div>
                <div className="text-[10px] text-slate-400">{counts.tp} true / {counts.alarms} alerts</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">False Alarm Share</div>
                <div className="mt-1 font-mono text-xl font-bold text-amber-300">
                  {(100 - counts.posterior).toFixed(1)}%
                </div>
                <div className="text-[10px] text-slate-400">{counts.fp} healthy flagged</div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between font-semibold">
                  <span className="text-pink-300">Base Prevalence (Prior)</span>
                  <span className="font-mono text-white">{prevalence}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={50}
                  step={1}
                  value={prevalence}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setPrevalence(Number(e.target.value));
                  }}
                  className="w-full accent-pink-500"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between font-semibold">
                  <span className="text-sky-300">Sensitivity (True Positive %)</span>
                  <span className="font-mono text-white">{sensitivity}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  step={1}
                  value={sensitivity}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setSensitivity(Number(e.target.value));
                  }}
                  className="w-full accent-sky-400"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between font-semibold">
                  <span className="text-amber-300">False-Positive Rate</span>
                  <span className="font-mono text-white">{fpr}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={20}
                  step={0.5}
                  value={fpr}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setFpr(Number(e.target.value));
                  }}
                  className="w-full accent-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setActivePreset(p.id);
                    setPrevalence(p.prev);
                    setSensitivity(p.sens);
                    setFpr(p.fpr);
                  }}
                  className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-left text-xs font-semibold ${
                    activePreset === p.id ? "border-purple-400 bg-purple-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                setActivePreset("rare");
                setPrevalence(1);
                setSensitivity(95);
                setFpr(5);
              }}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Rare Screen
            </button>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="probstats"
        factoryName="Probability, Statistics & Monte Carlo"
        accentColor="#a855f7"
        tabId="bayes-lab"
        challenges={challenges}
        bridges={[
          {
            label: "ML Foundations: Precision-Recall Curves & Classifier Thresholds",
            factoryId: "ml",
            tab: "gen-lab",
            note: "See this exact 1% base-rate false-alarm trap break naive Accuracy in Machine Learning!",
          },
        ]}
      />
    </div>
  );
}
