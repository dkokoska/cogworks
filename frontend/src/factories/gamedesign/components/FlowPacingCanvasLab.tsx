import React, { useEffect, useMemo, useRef, useState } from "react";
import { Activity, Pause, Play, Sparkles } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 380;
const BEATS_N = 12;

type BeatKind = "rest" | "explore" | "skirmish" | "puzzle" | "miniboss" | "boss" | "loot";

const BEAT_META: Record<BeatKind, { label: string; short: string; delta: number; color: string }> = {
  rest: { label: "Camp / Rest", short: "REST", delta: -24, color: "#38bdf8" },
  explore: { label: "Explore", short: "EXP", delta: 6, color: "#14b8a6" },
  puzzle: { label: "Puzzle", short: "PUZ", delta: 10, color: "#8b5cf6" },
  skirmish: { label: "Skirmish", short: "SKR", delta: 22, color: "#f59e0b" },
  miniboss: { label: "Mini-Boss", short: "MINI", delta: 36, color: "#fb7185" },
  boss: { label: "Boss Fight", short: "BOSS", delta: 48, color: "#f43f5e" },
  loot: { label: "Reward / Loot", short: "LOOT", delta: -14, color: "#34d399" },
};

const PRESETS: Record<string, { label: string; beats: BeatKind[] }> = {
  sawtooth: {
    label: "Sawtooth Flow",
    beats: ["explore", "skirmish", "puzzle", "miniboss", "loot", "rest", "explore", "skirmish", "skirmish", "boss", "loot", "rest"],
  },
  spike_wall: {
    label: "Unfair Spike Wall",
    beats: ["explore", "skirmish", "miniboss", "boss", "boss", "boss", "miniboss", "skirmish", "explore", "rest", "explore", "loot"],
  },
  flat_grind: {
    label: "Flat Grind",
    beats: ["explore", "explore", "explore", "puzzle", "explore", "explore", "rest", "explore", "explore", "puzzle", "explore", "loot"],
  },
};

function simulateCurve(beats: BeatKind[]): {
  tension: number[];
  flowPct: number;
  peakTension: number;
  boredPct: number;
} {
  let t = 28;
  const tension: number[] = [];
  let inFlow = 0;
  let bored = 0;
  let peak = 0;

  for (const b of beats) {
    t = Math.max(8, Math.min(98, t * 0.72 + 12 + BEAT_META[b].delta));
    tension.push(t);
    if (t >= 35 && t <= 78) inFlow += 1;
    if (t < 35) bored += 1;
    if (t > peak) peak = t;
  }

  return {
    tension,
    flowPct: Math.round((inFlow / beats.length) * 100),
    peakTension: Math.round(peak),
    boredPct: Math.round((bored / beats.length) * 100),
  };
}

export function FlowPacingCanvasLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [beats, setBeats] = useState<BeatKind[]>(PRESETS.sawtooth.beats);
  const [brush, setBrush] = useState<BeatKind>("skirmish");
  const [playing, setPlaying] = useState(true);
  const [customTaps, setCustomTaps] = useState(0);

  const metrics = useMemo(() => simulateCurve(beats), [beats]);
  const orbRef = useRef(0);
  const stateRef = useRef({ beats, metrics, playing, simSpeed });
  stateRef.current = { beats, metrics, playing, simSpeed };

  useEffect(() => {
    let rafId = 0;

    const frame = () => {
      const { beats: curBeats, metrics: curM, playing: isPlay, simSpeed: spd } = stateRef.current;
      if (isPlay) {
        orbRef.current = (orbRef.current + 0.045 * spd) % BEATS_N;
      }

      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        ctx.fillStyle = "#060b16";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        const padX = 34;
        const chartW = CANVAS_W - padX * 2;
        const cellW = chartW / BEATS_N;

        // Top Beat Palette Strip (Clickable / Tappable)
        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 10px ui-sans-serif, system-ui";
        ctx.fillText("12-BEAT ENCOUNTER TIMELINE (CLICK/TAP ANY BEAT TO PAINT)", padX, 20);

        curBeats.forEach((b, idx) => {
          const bx = padX + idx * cellW + 2;
          const meta = BEAT_META[b];
          ctx.fillStyle = `${meta.color}28`;
          ctx.strokeStyle = `${meta.color}bb`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(bx, 28, cellW - 4, 42, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#f8fafc";
          ctx.font = "bold 10px ui-sans-serif, system-ui";
          ctx.fillText(meta.short, bx + 8, 47);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "9px ui-monospace, monospace";
          ctx.fillText(`#${idx + 1}`, bx + 8, 62);
        });

        // Flow Channel Bands
        const gTop = 94;
        const gBottom = 340;
        const gH = gBottom - gTop;
        const yOf = (val: number) => gBottom - (val / 100) * gH;

        // Anxiety / Burnout (> 78)
        ctx.fillStyle = "rgba(244, 63, 94, 0.14)";
        ctx.fillRect(padX, yOf(100), chartW, yOf(78) - yOf(100));
        // Sweet-spot Flow Channel (35..78)
        ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
        ctx.fillRect(padX, yOf(78), chartW, yOf(35) - yOf(78));
        // Boredom (< 35)
        ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
        ctx.fillRect(padX, yOf(35), chartW, yOf(0) - yOf(35));

        ctx.font = "bold 10px ui-sans-serif, system-ui";
        ctx.fillStyle = "#fda4af";
        ctx.fillText("ANXIETY / BURNOUT", padX + 8, yOf(92));
        ctx.fillStyle = "#6ee7b7";
        ctx.fillText("FLOW CHANNEL (35%–78%)", padX + 8, yOf(58));
        ctx.fillStyle = "#7dd3fc";
        ctx.fillText("BOREDOM / FLAT GRIND", padX + 8, yOf(16));

        // Curve polyline
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        curM.tension.forEach((val, idx) => {
          const x = padX + (idx + 0.5) * cellW;
          const y = yOf(val);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Points
        curM.tension.forEach((val, idx) => {
          const x = padX + (idx + 0.5) * cellW;
          const y = yOf(val);
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = val > 78 ? "#fb7185" : val < 35 ? "#38bdf8" : "#34d399";
          ctx.fill();
        });

        // Playtester orb gliding along curve
        const orbFloat = orbRef.current;
        const i0 = Math.floor(orbFloat) % BEATS_N;
        const i1 = (i0 + 1) % BEATS_N;
        const frac = orbFloat - Math.floor(orbFloat);
        const tVal =
          i1 === 0
            ? curM.tension[i0]
            : curM.tension[i0] * (1 - frac) + curM.tension[i1] * frac;
        const ox = padX + (orbFloat + 0.5) * cellW;
        const oy = yOf(tVal);
        ctx.beginPath();
        ctx.arc(ox, oy, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#fde047";
        ctx.fill();
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleTimelineTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const padX = 34;
    const chartW = CANVAS_W - padX * 2;
    const beatIdx = Math.floor(((x - padX) / chartW) * BEATS_N);
    if (beatIdx >= 0 && beatIdx < BEATS_N) {
      setBeats((prev) => prev.map((b, i) => (i === beatIdx ? brush : b)));
      setCustomTaps((c) => c + 1);
    }
  };

  const hasBossAndRest = beats.includes("boss") && beats.includes("rest");

  const challenges: PlayChallengeItem[] = useMemo(
    () => [
      {
        id: "gd-pace-burnout",
        title: "Trigger Player Burnout",
        hint: "Push Peak Fatigue ≥ 85% (try stacking Mini-Bosses and Bosses back-to-back!).",
        achieved: metrics.peakTension >= 85,
      },
      {
        id: "gd-pace-flow",
        title: "Nail Sawtooth Flow",
        hint: "Include at least 1 Boss and 1 Rest breather while holding ≥ 70% Time in Flow.",
        achieved: hasBossAndRest && metrics.flowPct >= 70,
      },
      {
        id: "gd-pace-custom",
        title: "Paint Your Own Pacing Arc",
        hint: "Click/tap at least 3 beats directly on the 12-beat canvas timeline.",
        achieved: customTaps >= 3,
      },
    ],
    [customTaps, hasBossAndRest, metrics.flowPct, metrics.peakTension]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-300">
              <Activity className="h-4 w-4" />
              Level Flow &amp; Pacing Curve Sketcher
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Design an encounter cadence—alternate peaks with breathers so your intensity curve rides the green Flow Channel instead of flatlining or burning players out.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
          <div className="xl:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#060b16]">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
                onPointerDown={handleTimelineTap}
                className="block h-auto w-full cursor-pointer touch-none"
              />
            </div>
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Time in Flow</div>
                <div className="text-lg font-bold text-emerald-300">{metrics.flowPct}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Peak Fatigue</div>
                <div className={`text-lg font-bold ${metrics.peakTension >= 85 ? "text-rose-400" : "text-amber-300"}`}>
                  {metrics.peakTension}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Bored Beats</div>
                <div className="text-lg font-bold text-sky-300">{metrics.boredPct}%</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Paint Brush (Click Beat Above)</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.entries(BEAT_META) as [BeatKind, (typeof BEAT_META)[BeatKind]][]).map(([k, meta]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setBrush(k)}
                    className={`flex min-h-[34px] items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                      brush === k
                        ? "border-rose-500/60 bg-rose-500/20 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:text-white"
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: meta.color }} />
                    <span className="truncate">{meta.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <Sparkles className="h-3 w-3 text-rose-400" /> Level Presets
                </span>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
                >
                  {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {playing ? "Pause Orb" : "Play Orb"}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {Object.entries(PRESETS).map(([k, pr]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setBeats([...pr.beats])}
                    className="min-h-[36px] rounded-xl border border-slate-800 bg-slate-950 px-2 py-1.5 text-xs font-semibold text-slate-200 hover:border-rose-500/50 hover:text-white"
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="gamedesign"
        factoryName="Game Design, Feel & UE5 Gameplay"
        accentColor="#f43f5e"
        tabId="pacing-lab"
        challenges={challenges}
      />
    </div>
  );
}
