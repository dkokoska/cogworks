import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Flame, Pause, Play, RefreshCw, Repeat, Utensils } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const N_SLICES = 36;
const CANVAS_W = 860;
const CANVAS_H = 340;

type FlipMode = "manual" | "auto30";

function tempToMeatRgb(tempC: number, maillard: number): string {
  // Blend cross-section from ruby raw -> rose -> medium pink -> gray well-done -> mahogany sear
  if (maillard > 0.35) {
    const m = Math.min(1, maillard);
    const r = Math.round(135 * (1 - m) + 74 * m);
    const g = Math.round(115 * (1 - m) + 38 * m);
    const b = Math.round(108 * (1 - m) + 22 * m);
    return `rgb(${r},${g},${b})`;
  }
  if (tempC < 48) return "rgb(186, 44, 62)";
  if (tempC < 56) {
    const t = (tempC - 48) / 8;
    return `rgb(${Math.round(186 + t * 24)}, ${Math.round(44 + t * 52)}, ${Math.round(62 + t * 44)})`;
  }
  if (tempC < 65) {
    const t = (tempC - 56) / 9;
    return `rgb(${Math.round(210 - t * 48)}, ${Math.round(96 + t * 34)}, ${Math.round(106 + t * 18)})`;
  }
  // > 65C: gray cooked band
  const t = Math.min(1, (tempC - 65) / 25);
  return `rgb(${Math.round(162 - t * 26)}, ${Math.round(130 - t * 12)}, ${Math.round(124 - t * 12)})`;
}

export function SteakHeatSimLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [drySurface, setDrySurface] = useState(true);
  const [panTempC, setPanTempC] = useState(235);
  const [flipMode, setFlipMode] = useState<FlipMode>("auto30");
  const [resting, setResting] = useState(false);
  const [running, setRunning] = useState(true);

  const [hud, setHud] = useState({
    centerTempC: 16.0,
    maillardPct: 0,
    grayBandPct: 0,
    elapsedSec: 0,
    carryoverGainC: 0,
    bottomSide: 0,
    beatSteam: false,
    edgeToEdgePink: false,
    sawCarryover: false,
  });

  const simRef = useRef({
    temps: new Float64Array(N_SLICES).fill(16),
    peakTemps: new Float64Array(N_SLICES).fill(16),
    moisture: [0.18, 0.18] as [number, number], // [side 0, side 1]
    maillard: [0, 0] as [number, number],
    bottomSide: 0 as 0 | 1,
    elapsedSec: 0,
    lastAutoFlipSec: 0,
    restStartCenterC: null as number | null,
    maxCarryoverC: 0,
    flags: { beatSteam: false, edgeToEdgePink: false, sawCarryover: false },
    lastHud: 0,
  });

  const cfgRef = useRef({ drySurface, panTempC, flipMode, resting, running, simSpeed });
  cfgRef.current = { drySurface, panTempC, flipMode, resting, running, simSpeed };

  const resetSteak = useCallback((isDry: boolean) => {
    const s = simRef.current;
    s.temps.fill(16);
    s.peakTemps.fill(16);
    const m = isDry ? 0.16 : 0.95;
    s.moisture = [m, m];
    s.maillard = [0, 0];
    s.bottomSide = 0;
    s.elapsedSec = 0;
    s.lastAutoFlipSec = 0;
    s.restStartCenterC = null;
    s.maxCarryoverC = 0;
    setResting(false);
    setRunning(true);
  }, []);

  const flipSteak = useCallback(() => {
    simRef.current.bottomSide = simRef.current.bottomSide === 0 ? 1 : 0;
  }, []);

  const toggleResting = useCallback(() => {
    setResting((prev) => {
      const next = !prev;
      if (next && simRef.current.restStartCenterC === null) {
        const mid = Math.floor(N_SLICES / 2);
        simRef.current.restStartCenterC = simRef.current.temps[mid];
      }
      return next;
    });
  }, []);

  useEffect(() => {
    let rafId = 0;

    const frame = (ts: number) => {
      const { panTempC: panC, flipMode: fMode, resting: isRest, running: isRun, simSpeed: spd } =
        cfgRef.current;
      const s = simRef.current;

      if (isRun) {
        // Explicit finite difference with stability-safe r = 0.24 <= 0.4
        const subSteps = Math.max(1, Math.round(4 * spd));
        const dtPerStepSec = 0.18;
        const r = 0.22;

        for (let step = 0; step < subSteps; step++) {
          s.elapsedSec += dtPerStepSec;

          if (!isRest && fMode === "auto30" && s.elapsedSec - s.lastAutoFlipSec >= 30) {
            s.lastAutoFlipSec = s.elapsedSec;
            s.bottomSide = s.bottomSide === 0 ? 1 : 0;
          }

          const cur = s.temps;
          const next = new Float64Array(N_SLICES);
          for (let i = 1; i < N_SLICES - 1; i++) {
            const rawT = cur[i] + r * (cur[i - 1] - 2 * cur[i] + cur[i + 1]);
            next[i] = Math.max(16, Math.min(285, rawT));
          }

          // Boundaries: index 0 = side 0 (top or bottom), index N-1 = side 1
          const applyBoundary = (sideIdx: 0 | 1, arrIdx: number, neighborIdx: number) => {
            const isTouchingPan = !isRest && s.bottomSide === sideIdx;
            if (isTouchingPan) {
              // Steam barrier stalls surface near 100C while moisture evaporates
              if (s.moisture[sideIdx] > 0) {
                s.moisture[sideIdx] = Math.max(0, s.moisture[sideIdx] - 0.0045 * (panC / 215));
                const target = Math.min(101, cur[arrIdx] + 0.16 * (103 - cur[arrIdx]));
                next[arrIdx] = Math.max(16, Math.min(102, target));
              } else {
                const target = cur[arrIdx] + 0.14 * (panC - cur[arrIdx]) + r * (cur[neighborIdx] - cur[arrIdx]);
                next[arrIdx] = Math.max(16, Math.min(270, target));
              }
            } else {
              // Air convective cooling at ~22C + conduction from interior
              const target = cur[arrIdx] + r * (cur[neighborIdx] - cur[arrIdx]) + 0.015 * (22 - cur[arrIdx]);
              next[arrIdx] = Math.max(16, Math.min(270, target));
            }
          };

          applyBoundary(0, 0, 1);
          applyBoundary(1, N_SLICES - 1, N_SLICES - 2);

          s.temps = next;
          for (let i = 0; i < N_SLICES; i++) {
            if (next[i] > s.peakTemps[i]) s.peakTemps[i] = next[i];
          }

          // Accumulate Maillard crust reaction (> 140C)
          if (next[0] > 140) {
            s.maillard[0] = Math.min(1, s.maillard[0] + 0.0022 * ((next[0] - 135) / 55));
          }
          if (next[N_SLICES - 1] > 140) {
            s.maillard[1] = Math.min(1, s.maillard[1] + 0.0022 * ((next[N_SLICES - 1] - 135) / 55));
          }

          const mid = Math.floor(N_SLICES / 2);
          if (isRest && s.restStartCenterC !== null) {
            const gain = next[mid] - s.restStartCenterC;
            if (gain > s.maxCarryoverC) s.maxCarryoverC = gain;
          }
        }
      }

      const mid = Math.floor(N_SLICES / 2);
      const centerTempC = s.temps[mid];
      const maillardAvg = ((s.maillard[0] + s.maillard[1]) / 2) * 100;
      const grayCount = Array.from(s.peakTemps).filter((t) => t > 67).length;
      const grayBandPct = (grayCount / N_SLICES) * 100;

      if (cfgRef.current.drySurface && maillardAvg >= 60) s.flags.beatSteam = true;
      if (centerTempC >= 54 && grayBandPct <= 32 && maillardAvg >= 50) s.flags.edgeToEdgePink = true;
      if (isRest && (s.restStartCenterC ?? 0) >= 48 && s.maxCarryoverC >= 2.0) s.flags.sawCarryover = true;

      // Render cross-section canvas
      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        ctx.fillStyle = "#060b16";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        const steakX = 110;
        const steakW = 640;
        const steakY = 58;
        const steakH = 190;
        const sliceH = steakH / N_SLICES;

        // Render from top slice to bottom slice depending on which side faces pan
        for (let visualRow = 0; visualRow < N_SLICES; visualRow++) {
          const idx = s.bottomSide === 0 ? N_SLICES - 1 - visualRow : visualRow;
          const t = s.peakTemps[idx];
          const edgeDist = Math.min(idx, N_SLICES - 1 - idx);
          const crust =
            edgeDist <= 1
              ? idx === 0
                ? s.maillard[0]
                : s.maillard[1]
              : 0;
          ctx.fillStyle = tempToMeatRgb(t, crust);
          ctx.fillRect(steakX, steakY + visualRow * sliceH, steakW, sliceH + 0.8);
        }

        // Steak outline
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        ctx.strokeRect(steakX, steakY, steakW, steakH);

        // Center thermometer dashed line
        ctx.strokeStyle = "rgba(248, 250, 252, 0.55)";
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(steakX - 16, steakY + steakH / 2);
        ctx.lineTo(steakX + steakW + 16, steakY + steakH / 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 11px ui-sans-serif, system-ui";
        ctx.fillText(`CORE ${centerTempC.toFixed(1)}°C`, steakX + steakW + 22, steakY + steakH / 2 + 4);

        // Surface below steak (Hot Cast Iron vs Wood Resting Board)
        const baseY = steakY + steakH + 4;
        if (isRest) {
          ctx.fillStyle = "#78350f";
          ctx.beginPath();
          ctx.roundRect(70, baseY, 720, 28, 6);
          ctx.fill();
          ctx.fillStyle = "#fde68a";
          ctx.font = "bold 11px ui-sans-serif, system-ui";
          ctx.fillText("WOODEN CUTTING BOARD (22°C ROOM RESTING · CARRYOVER DIFFUSION ACTIVE)", 175, baseY + 18);
        } else {
          const glow = ctx.createLinearGradient(70, baseY, 70, baseY + 26);
          glow.addColorStop(0, "#fb923c");
          glow.addColorStop(1, "#334155");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.roundRect(70, baseY, 720, 26, 6);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 11px ui-sans-serif, system-ui";
          ctx.fillText(`CAST-IRON SKILLET (${panC}°C · SIDE ${s.bottomSide === 0 ? "A" : "B"} SEARING DOWN)`, 225, baseY + 17);
        }

        // Moisture steam bar at bottom contact edge if still wet
        const bottomMoist = s.moisture[s.bottomSide];
        if (!isRest && bottomMoist > 0.02) {
          ctx.fillStyle = `rgba(186, 230, 253, ${Math.min(0.75, bottomMoist * 0.85)})`;
          ctx.font = "bold 11px ui-sans-serif, system-ui";
          ctx.fillText("100°C STEAM BARRIER EVAPORATING SURFACE WATER...", steakX + 150, steakY - 12);
        }
      }

      if (ts - s.lastHud > 110) {
        s.lastHud = ts;
        setHud({
          centerTempC: Number(centerTempC.toFixed(1)),
          maillardPct: Math.round(maillardAvg),
          grayBandPct: Math.round(grayBandPct),
          elapsedSec: Math.round(s.elapsedSec),
          carryoverGainC: Number(s.maxCarryoverC.toFixed(1)),
          bottomSide: s.bottomSide,
          beatSteam: s.flags.beatSteam,
          edgeToEdgePink: s.flags.edgeToEdgePink,
          sawCarryover: s.flags.sawCarryover,
        });
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const challenges: PlayChallengeItem[] = useMemo(
    () => [
      {
        id: "cu-sk-steam",
        title: "Beat the 100°C Steam Stall",
        hint: "Pat the steak dry and drive surface Maillard crust past 60%.",
        achieved: hud.beatSteam,
      },
      {
        id: "cu-sk-pink",
        title: "Edge-to-Edge Pink",
        hint: "Use Flip Every 30s to hit ≥ 54°C core with Gray Band ≤ 32% and Maillard ≥ 50%.",
        achieved: hud.edgeToEdgePink,
      },
      {
        id: "cu-sk-carryover",
        title: "See Carryover Cooking Live",
        hint: "Move to Cutting Board once core ≥ 48°C and watch center temp climb by ≥ 2.0°C while resting.",
        achieved: hud.sawCarryover,
      },
    ],
    [hud.beatSteam, hud.edgeToEdgePink, hud.sawCarryover]
  );

  const mm = String(Math.floor(hud.elapsedSec / 60)).padStart(1, "0");
  const ss = String(hud.elapsedSec % 60).padStart(2, "0");
  const centerTempF = Math.round(hud.centerTempC * 1.8 + 32);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-300">
              <Flame className="h-4 w-4" />
              2D Steak &amp; Pan Heat-Diffusion Simulator
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Simulate 1D Fourier heat diffusion, surface steam evaporation at 100°C, frequent flipping vs. single flip, and carryover cooking on the board.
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
                className="block h-auto w-full"
              />
            </div>
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Center Temp</div>
                <div className="text-lg font-bold text-rose-300">
                  {hud.centerTempC.toFixed(1)}°C <span className="text-xs text-slate-400">({centerTempF}°F)</span>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Maillard Crust</div>
                <div className="text-lg font-bold text-amber-300">{hud.maillardPct}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Gray Band</div>
                <div className={`text-lg font-bold ${hud.grayBandPct > 40 ? "text-rose-300" : "text-emerald-300"}`}>
                  {hud.grayBandPct}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Carryover · Time</div>
                <div className="text-lg font-bold text-sky-300">
                  +{hud.carryoverGainC.toFixed(1)}°C <span className="text-xs text-slate-400">· {mm}:{ss}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={flipSteak}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-orange-400"
              >
                <Repeat className="h-3.5 w-3.5" />
                Flip Steak
              </button>
              <button
                type="button"
                onClick={toggleResting}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  resting
                    ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-200"
                    : "border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                }`}
              >
                <Utensils className="h-3.5 w-3.5" />
                {resting ? "Return to Skillet" : "Move to Cutting Board"}
              </button>
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                onClick={() => resetSteak(drySurface)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Fresh Steak
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !drySurface;
                  setDrySurface(next);
                  resetSteak(next);
                }}
                className={`min-h-[38px] rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                  drySurface
                    ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200"
                    : "border-sky-500/45 bg-sky-500/15 text-sky-200"
                }`}
              >
                Surface: {drySurface ? "Pat-Dried" : "Wet Brine"}
              </button>

              <button
                type="button"
                onClick={() => setFlipMode((m) => (m === "auto30" ? "manual" : "auto30"))}
                className="min-h-[38px] rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:border-slate-700"
              >
                Flip: {flipMode === "auto30" ? "Every 30s" : "Manual"}
              </button>
            </div>

            <label className="block rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Pan Temperature</span>
                <span className="font-bold text-orange-300">{panTempC}°C</span>
              </div>
              <input
                type="range"
                min={175}
                max={275}
                value={panTempC}
                onChange={(e) => setPanTempC(Number(e.target.value))}
                className="mt-1.5 w-full accent-orange-400"
              />
            </label>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="culinary"
        factoryName="Kitchen & Flavor Chemistry"
        accentColor="#f97316"
        tabId="steak-lab"
        challenges={challenges}
      />
    </div>
  );
}
