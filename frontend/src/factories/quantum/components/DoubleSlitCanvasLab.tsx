import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Atom, Eye, EyeOff, Pause, Play, RotateCcw, Sparkles, Zap } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 380;
const EMITTER_X = 68;
const SLIT_X = 335;
const SCREEN_X = 720;
const BINS = 64;

interface FlyingPhoton {
  x: number;
  y: number;
  vx: number;
  vy: number;
  slitChoice: -1 | 1;
  targetY: number;
  rgb: string;
  whichPathAtSpawn: boolean;
}

interface HitDot {
  xJitter: number;
  y: number;
  rgb: string;
  alpha: number;
}

function wavelengthToRgb(nm: number): string {
  if (nm < 450) return "167, 139, 250"; // violet
  if (nm < 495) return "34, 211, 238"; // cyan-blue
  if (nm < 570) return "52, 211, 153"; // emerald-green
  if (nm < 610) return "251, 191, 36"; // amber
  return "251, 113, 133"; // crimson-red
}

function sampleIntensityY(
  detectorOn: boolean,
  slitSepPct: number,
  wavelengthNm: number,
  slitChoice: -1 | 1
): number {
  const slitPixelHalf = 18 + (slitSepPct / 100) * 52;
  const maxOffset = CANVAS_H * 0.44;
  // Characteristic fringe scale increases with wavelength and shrinks with slit separation
  const dParam = 0.032 + (slitSepPct / 100) * 0.085;
  const lambdaScale = wavelengthNm / 500;
  const betaFactor = (dParam / lambdaScale) * 1.15;
  const alphaFactor = betaFactor * 0.24;

  if (detectorOn) {
    // Classical sum of two Gaussians centered near +/- slit position (no interference)
    const center = slitChoice * slitPixelHalf * 0.85;
    const sigma = 46 * Math.sqrt(lambdaScale);
    for (let attempt = 0; attempt < 40; attempt++) {
      const yOff = (Math.random() * 2 - 1) * maxOffset;
      const p = Math.exp(-((yOff - center) ** 2) / (2 * sigma * sigma));
      if (Math.random() < p) return CANVAS_H / 2 + yOff;
    }
    return CANVAS_H / 2 + center;
  }

  // Quantum double-slit intensity: cos^2(pi*d*theta/lambda) * sinc^2(pi*a*theta/lambda)
  for (let attempt = 0; attempt < 64; attempt++) {
    const yOff = (Math.random() * 2 - 1) * maxOffset;
    const beta = yOff * betaFactor;
    const alpha = yOff * alphaFactor;
    const cosTerm = Math.cos(beta);
    const sincTerm = Math.abs(alpha) < 1e-4 ? 1 : Math.sin(alpha) / alpha;
    const prob = cosTerm * cosTerm * sincTerm * sincTerm;
    if (Math.random() < prob) return CANVAS_H / 2 + yOff;
  }
  return CANVAS_H / 2;
}

export function DoubleSlitCanvasLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [detectorOn, setDetectorOn] = useState(false);
  const [slitSep, setSlitSep] = useState(58);
  const [wavelengthNm, setWavelengthNm] = useState(490);
  const [streaming, setStreaming] = useState(true);

  const [hud, setHud] = useState({
    totalPhotons: 0,
    noDetectorPhotons: 0,
    withDetectorPhotons: 0,
    tightBluePhotons: 0,
    fringeVisibility: 0,
  });

  const simRef = useRef({
    photons: [] as FlyingPhoton[],
    hits: [] as HitDot[],
    bins: new Float64Array(BINS),
    detectorBins: new Float64Array(BINS),
    wavePhase: 0,
    noDetCount: 0,
    withDetCount: 0,
    tightBlueCount: 0,
    spawnCarry: 0,
    lastHudSync: 0,
  });

  const paramsRef = useRef({ detectorOn, slitSep, wavelengthNm, streaming, simSpeed });
  paramsRef.current = { detectorOn, slitSep, wavelengthNm, streaming, simSpeed };

  const syncHud = useCallback(() => {
    const s = simRef.current;
    // Estimate fringe visibility from central bins: (I_max - I_min) / (I_max + I_min)
    const centerBins = Array.from(s.bins.slice(22, 42));
    const maxBin = Math.max(...centerBins, 0);
    const minBin = Math.min(...centerBins);
    const visibility =
      maxBin + minBin > 2 ? Math.round(((maxBin - minBin) / (maxBin + minBin)) * 100) : 0;

    setHud({
      totalPhotons: s.hits.length,
      noDetectorPhotons: s.noDetCount,
      withDetectorPhotons: s.withDetCount,
      tightBluePhotons: s.tightBlueCount,
      fringeVisibility: visibility,
    });
  }, []);

  const recordHit = useCallback((p: FlyingPhoton) => {
    const s = simRef.current;
    const clampedY = Math.max(12, Math.min(CANVAS_H - 12, p.targetY));
    s.hits.push({
      xJitter: (Math.random() - 0.5) * 18,
      y: clampedY,
      rgb: p.rgb,
      alpha: 0.9,
    });
    if (s.hits.length > 1800) s.hits.shift();

    const binIdx = Math.max(0, Math.min(BINS - 1, Math.floor((clampedY / CANVAS_H) * BINS)));
    s.bins[binIdx] += 1;
    if (p.whichPathAtSpawn) {
      s.withDetCount += 1;
      s.detectorBins[binIdx] += 1;
    } else {
      s.noDetCount += 1;
    }
    const cur = paramsRef.current;
    if (!p.whichPathAtSpawn && cur.slitSep >= 75 && cur.wavelengthNm <= 470) {
      s.tightBlueCount += 1;
    }
  }, []);

  const spawnPhotons = useCallback((count: number, instant = false) => {
    const s = simRef.current;
    const { detectorOn: det, slitSep: sep, wavelengthNm: wl } = paramsRef.current;
    const rgb = wavelengthToRgb(wl);
    const slitHalf = 18 + (sep / 100) * 52;

    for (let i = 0; i < count; i++) {
      const slitChoice: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
      const targetY = sampleIntensityY(det, sep, wl, slitChoice);
      const p: FlyingPhoton = {
        x: EMITTER_X + 12,
        y: CANVAS_H / 2 + (Math.random() - 0.5) * 8,
        vx: 6.2 + Math.random() * 1.4,
        vy: 0,
        slitChoice,
        targetY,
        rgb,
        whichPathAtSpawn: det,
      };
      if (instant) {
        recordHit(p);
      } else {
        // Stagger slightly so bursts visibly fan through the slits
        p.x -= i * 2.5;
        p.vy = (slitChoice * slitHalf) / ((SLIT_X - EMITTER_X) / p.vx);
        s.photons.push(p);
      }
    }
    if (instant) syncHud();
  }, [recordHit, syncHud]);

  const clearScreen = useCallback(() => {
    const s = simRef.current;
    s.photons = [];
    s.hits = [];
    s.bins.fill(0);
    s.detectorBins.fill(0);
    s.noDetCount = 0;
    s.withDetCount = 0;
    s.tightBlueCount = 0;
    syncHud();
  }, [syncHud]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min(48, Math.max(8, ts - lastTs));
      lastTs = ts;
      const { detectorOn: det, slitSep: sep, wavelengthNm: wl, streaming: isStream, simSpeed: spd } =
        paramsRef.current;
      const s = simRef.current;
      const speedScale = spd * (dt / 16.67);
      const slitHalf = 18 + (sep / 100) * 52;
      const rgb = wavelengthToRgb(wl);

      s.wavePhase += 0.08 * speedScale;

      if (isStream) {
        s.spawnCarry += 0.34 * speedScale;
        while (s.spawnCarry >= 1) {
          s.spawnCarry -= 1;
          if (s.photons.length < 140) spawnPhotons(1, false);
        }
      }

      // Advance flying photons
      const active: FlyingPhoton[] = [];
      for (const p of s.photons) {
        const prevX = p.x;
        p.x += p.vx * speedScale;
        if (p.x < SLIT_X) {
          const t = Math.max(0, (p.x - EMITTER_X) / (SLIT_X - EMITTER_X));
          p.y = CANVAS_H / 2 + t * (p.slitChoice * slitHalf);
        } else {
          if (prevX < SLIT_X) {
            p.y = CANVAS_H / 2 + p.slitChoice * slitHalf;
          }
          const t = Math.min(1, (p.x - SLIT_X) / (SCREEN_X - SLIT_X));
          const startY = CANVAS_H / 2 + p.slitChoice * slitHalf;
          p.y = startY + t * (p.targetY - startY);
        }

        if (p.x >= SCREEN_X) {
          recordHit(p);
        } else {
          active.push(p);
        }
      }
      s.photons = active;

      // Render canvas
      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

        // Background gradient
        const bg = ctx.createLinearGradient(0, 0, CANVAS_W, 0);
        bg.addColorStop(0, "#050914");
        bg.addColorStop(0.6, "#091124");
        bg.addColorStop(1, "#070b14");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Faint wave arcs from slits when detector is OFF
        const slitTopY = CANVAS_H / 2 - slitHalf;
        const slitBotY = CANVAS_H / 2 + slitHalf;
        const ringSpacing = 14 + ((wl - 400) / 280) * 14;
        if (!det) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(SLIT_X, 0, SCREEN_X - SLIT_X, CANVAS_H);
          ctx.clip();
          const phasePx = (s.wavePhase * 12) % ringSpacing;
          for (let r = phasePx; r < SCREEN_X - SLIT_X + 60; r += ringSpacing) {
            const alpha = Math.max(0.02, 0.14 * (1 - r / 420));
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(SLIT_X, slitTopY, r, -Math.PI / 2, Math.PI / 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(SLIT_X, slitBotY, r, -Math.PI / 2, Math.PI / 2);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          // Classical cones when detector collapses wave behavior
          ctx.fillStyle = `rgba(${rgb}, 0.05)`;
          for (const sy of [slitTopY, slitBotY]) {
            ctx.beginPath();
            ctx.moveTo(SLIT_X, sy - 6);
            ctx.lineTo(SCREEN_X, sy - 76);
            ctx.lineTo(SCREEN_X, sy + 76);
            ctx.lineTo(SLIT_X, sy + 6);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Photon laser source
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(14, CANVAS_H / 2 - 22, 54, 44, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = `rgb(${rgb})`;
        ctx.beginPath();
        ctx.arc(EMITTER_X, CANVAS_H / 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "bold 10px ui-sans-serif, system-ui";
        ctx.fillText("LASER", 23, CANVAS_H / 2 + 4);

        // Double-slit barrier with two openings
        const slitOpening = 12;
        ctx.fillStyle = "#334155";
        // Top wall
        ctx.fillRect(SLIT_X - 5, 8, 10, slitTopY - slitOpening / 2 - 8);
        // Middle septum
        ctx.fillRect(SLIT_X - 5, slitTopY + slitOpening / 2, 10, slitBotY - slitTopY - slitOpening);
        // Bottom wall
        ctx.fillRect(SLIT_X - 5, slitBotY + slitOpening / 2, 10, CANVAS_H - 8 - (slitBotY + slitOpening / 2));

        // Optional Which-Path Detector glow at slits
        if (det) {
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 2;
          for (const sy of [slitTopY, slitBotY]) {
            ctx.beginPath();
            ctx.arc(SLIT_X, sy, 14, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = "#fcd34d";
          ctx.font = "bold 10px ui-sans-serif, system-ui";
          ctx.fillText("WHICH-PATH DETECTOR ON", SLIT_X - 66, 22);
        } else {
          ctx.fillStyle = "#67e8f9";
          ctx.font = "bold 10px ui-sans-serif, system-ui";
          ctx.fillText("DOUBLE SLIT (NO OBSERVER)", SLIT_X - 70, 22);
        }

        // Detector screen + phosphor dots
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(SCREEN_X - 12, 8, 24, CANVAS_H - 16);
        ctx.strokeStyle = "#334155";
        ctx.strokeRect(SCREEN_X - 12, 8, 24, CANVAS_H - 16);

        for (const hit of s.hits) {
          ctx.fillStyle = `rgba(${hit.rgb}, 0.85)`;
          ctx.beginPath();
          ctx.arc(SCREEN_X + hit.xJitter * 0.55, hit.y, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }

        // Flying photons
        for (const p of s.photons) {
          if (p.x < EMITTER_X) continue;
          ctx.fillStyle = `rgba(${p.rgb}, 0.95)`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }

        // Histogram bars on right panel
        const histX = SCREEN_X + 22;
        const histMaxW = CANVAS_W - histX - 16;
        let maxBin = 1;
        for (let b = 0; b < BINS; b++) {
          if (s.bins[b] > maxBin) maxBin = s.bins[b];
        }
        const binH = CANVAS_H / BINS;
        for (let b = 0; b < BINS; b++) {
          const val = s.bins[b];
          if (val <= 0) continue;
          const w = (val / maxBin) * histMaxW;
          ctx.fillStyle = `rgba(${rgb}, 0.72)`;
          ctx.fillRect(histX, b * binH + 0.5, w, Math.max(2, binH - 1.2));
        }

        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 10px ui-sans-serif, system-ui";
        ctx.fillText("PHOSPHOR SCREEN & INTENSITY", SCREEN_X - 24, 22);
      }

      if (ts - s.lastHudSync > 120) {
        s.lastHudSync = ts;
        syncHud();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [recordHit, spawnPhotons, syncHud]);

  const challenges: PlayChallengeItem[] = useMemo(
    () => [
      {
        id: "q-ds-interference",
        title: "Watch Interference Emerge",
        hint: "Record ≥ 100 photons with Which-Path Detector OFF so bright & dark wave fringes build up.",
        achieved: hud.noDetectorPhotons >= 100,
      },
      {
        id: "q-ds-collapse",
        title: "Collapse the Wave Pattern",
        hint: "Turn Which-Path Detector ON and fire ≥ 50 photons to erase fringes into two classical clumps.",
        achieved: detectorOn && hud.withDetectorPhotons >= 50,
      },
      {
        id: "q-ds-tight-fringes",
        title: "Pack Tight Blue Fringes",
        hint: "Set Slit Separation ≥ 75% and Wavelength ≤ 470 nm (Detector OFF) for ≥ 40 photons.",
        achieved: !detectorOn && slitSep >= 75 && wavelengthNm <= 470 && hud.tightBluePhotons >= 40,
      },
    ],
    [detectorOn, hud, slitSep, wavelengthNm]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Atom className="h-4 w-4" />
              Single-Photon Double-Slit Simulator
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Fire photons one at a time through two slits—then flip on the Which-Path detector and watch the interference stripes collapse live.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SimSpeedPill />
            <button
              type="button"
              onClick={() => setDetectorOn((d) => !d)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                detectorOn
                  ? "border-amber-500/60 bg-amber-500/20 text-amber-200"
                  : "border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
              }`}
            >
              {detectorOn ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              Which-Path Detector: {detectorOn ? "ON (Classical)" : "OFF (Interference)"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
          <div className="xl:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#050914]">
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
              <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Photons Recorded</div>
                <div className="mt-0.5 text-lg font-bold text-white">{hud.totalPhotons}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Fringe Contrast</div>
                <div className="mt-0.5 text-lg font-bold text-cyan-300">{hud.fringeVisibility}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Wavelength</div>
                <div className="mt-0.5 text-lg font-bold text-indigo-300">{wavelengthNm} nm</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Observer Mode</div>
                <div className={`mt-0.5 text-xs font-bold ${detectorOn ? "text-amber-300" : "text-emerald-300"}`}>
                  {detectorOn ? "Which-Path Measured" : "Superposition Intact"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => spawnPhotons(1, false)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Fire +1 Photon
              </button>
              <button
                type="button"
                onClick={() => spawnPhotons(50, false)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                <Zap className="h-3.5 w-3.5" />
                Burst +50
              </button>
              <button
                type="button"
                onClick={() => setStreaming((s) => !s)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                {streaming ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {streaming ? "Pause Stream" : "Resume Stream"}
              </button>
              <button
                type="button"
                onClick={clearScreen}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Screen
              </button>
            </div>

            <label className="block rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Slit Separation (d)</span>
                <span className="font-bold text-cyan-300">{slitSep}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={95}
                value={slitSep}
                onChange={(e) => setSlitSep(Number(e.target.value))}
                className="mt-1.5 w-full accent-cyan-400"
              />
            </label>
            <label className="block rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Wavelength (λ)</span>
                <span className="font-bold text-indigo-300">{wavelengthNm} nm</span>
              </div>
              <input
                type="range"
                min={405}
                max={665}
                value={wavelengthNm}
                onChange={(e) => setWavelengthNm(Number(e.target.value))}
                className="mt-1.5 w-full accent-indigo-400"
              />
            </label>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="quantum"
        factoryName="Quantum Mechanics"
        accentColor="#06b6d4"
        tabId="double-slit"
        challenges={challenges}
      />
    </div>
  );
}
