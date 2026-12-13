import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

const SAMPLES = {
  robotic: {
    label: "Uniform AI Cadence",
    lengths: [18, 19, 17, 19, 18, 17, 19, 18],
    excerpt: "Flat 17–19 word sentences back-to-back create a predictable metronome drone.",
  },
  human: {
    label: "Vibrant Human Burstiness",
    lengths: [5, 24, 8, 19, 4, 29, 7, 14],
    excerpt: "Short 4–7 word strikes crack tension right after flowing 25-word analytical sweeps.",
  },
  punchy: {
    label: "Tight Editorial Tempo",
    lengths: [4, 7, 16, 5, 22, 6, 11, 4],
    excerpt: "Crisp opening beats mixed with rhythmic contrast lock reader attention.",
  },
} as const;

type PresetKey = keyof typeof SAMPLES;

export function SentenceRhythmCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [preset, setPreset] = useState<PresetKey>("robotic");
  const [seen, setSeen] = useState({ robotic: false, human: false, punchy: false });

  const metrics = useMemo(() => {
    const seq = SAMPLES[preset].lengths;
    const mean = seq.reduce((a, b) => a + b, 0) / seq.length;
    const varSum = seq.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / seq.length;
    const sd = Math.sqrt(varSum);
    return { seq, mean, sd, verdict: sd >= 5.5 ? "High Human Burstiness" : "Flat Metronome Tell" };
  }, [preset]);

  useEffect(() => {
    setSeen((s) => (s[preset] ? s : { ...s, [preset]: true }));
  }, [preset]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const padL = 62;
    const padR = 32;
    const padT = 44;
    const padB = 56;
    const w = CANVAS_W - padL - padR;
    const h = CANVAS_H - padT - padB;
    const maxLen = 32;
    const barGap = w / metrics.seq.length;

    // Mean line
    const meanY = padT + h * (1 - metrics.mean / maxLen);
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(padL, meanY);
    ctx.lineTo(padL + w, meanY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bars + connecting pulse
    const barW = Math.min(54, barGap * 0.62);
    ctx.strokeStyle = metrics.sd >= 5.5 ? "#ec4899" : "#64748b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    metrics.seq.forEach((len, idx) => {
      const cx = padL + (idx + 0.5) * barGap;
      const barH = (len / maxLen) * h;
      const topY = padT + h - barH;
      ctx.fillStyle = len <= 7 ? "rgba(16, 185, 129, 0.55)" : len >= 22 ? "rgba(236, 72, 153, 0.55)" : "rgba(56, 189, 248, 0.45)";
      ctx.fillRect(cx - barW / 2, topY, barW, barH);
      if (idx === 0) ctx.moveTo(cx, topY);
      else ctx.lineTo(cx, topY);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "700 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${len}w`, cx, topY - 8);
      ctx.fillStyle = "#64748b";
      ctx.fillText(`S${idx + 1}`, cx, CANVAS_H - 22);
    });
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 13px Inter, system-ui, sans-serif";
    ctx.fillText(`${SAMPLES[preset].label} · Cadence SD = ${metrics.sd.toFixed(1)} words (${metrics.verdict})`, padL, 26);
  }, [metrics, preset]);

  const challenges: PlayChallengeItem[] = [
    { id: "robotic", title: "Inspect Flat Uniform AI Cadence (SD ~ 0.8)", hint: "Notice every bar sits flat near 18 words.", achieved: seen.robotic },
    { id: "human", title: "Contrast Vibrant Human Burstiness (SD > 8.5)", hint: "Switch to Vibrant Human Burstiness to see peaks & 4-word drops.", achieved: seen.human },
    { id: "punchy", title: "Test Tight Editorial Tempo Contrast", hint: "Explore Tight Editorial Tempo for argument punchlines.", achieved: seen.punchy },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Activity className="h-4 w-4 text-amber-400" />
              Sentence Rhythm &amp; Stylometric Burstiness Plotter
            </div>
            <p className="text-xs text-slate-400">
              See why Inkwell &amp; human editors spot uniform robotic phrasing immediately—contrasting short crisp beats with longer clauses.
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
                <div className="text-[10px] font-sans uppercase text-slate-400">Mean Sentence</div>
                <div className="text-base font-bold text-sky-300">{metrics.mean.toFixed(1)} w</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Burstiness (SD)</div>
                <div className={`text-base font-bold ${metrics.sd >= 5.5 ? "text-emerald-300" : "text-rose-400"}`}>
                  {metrics.sd.toFixed(1)} w
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              {(Object.keys(SAMPLES) as PresetKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setPreset(k)}
                  className={`w-full rounded-xl border p-2.5 text-left transition ${
                    preset === k ? "border-amber-400 bg-amber-500/15 text-white" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  <div className="font-bold">{SAMPLES[k].label}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{SAMPLES[k].excerpt}</div>
                </button>
              ))}
              <button onClick={() => setPreset("robotic")} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] text-slate-300">
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="rhetoric"
        factoryName="Writing, Rhetoric & Argument Lab"
        accentColor="#ec4899"
        tabId="rhythm-lab"
        challenges={challenges}
        bridges={[
          { label: "Inkwell Writing Studio: AI Stylometrics & Rubric Coach", factoryId: "inkwell", tab: "history", note: "See burstiness variance inside Inkwell's stylometric analyzer alongside essay rubrics!" },
          { label: "Transformers & LLMs: Sampling Entropy & Predictable Tokens", factoryId: "llm", tab: "samp-lab", note: "Low-temperature LLM decoding inherently regresses toward average safe uniform sentence lengths!" },
        ]}
      />
    </div>
  );
}
