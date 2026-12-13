import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Flame, Gauge, Pause, Play, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 380;
const CHAMBER_LEFT = 40;
const CHAMBER_TOP = 38;
const CHAMBER_BOTTOM = 330;
const CHAMBER_MAX_RIGHT = 520;
const HIST_X = 565;
const HIST_W = 265;

type GasSpecies = "he" | "co2";

interface GasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function makeParticles(count: number, wallX: number, speedScale: number): GasParticle[] {
  const list: GasParticle[] = [];
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const speed = (0.7 + Math.random() * 0.65) * speedScale;
    list.push({
      x: CHAMBER_LEFT + 12 + Math.random() * Math.max(40, wallX - CHAMBER_LEFT - 24),
      y: CHAMBER_TOP + 12 + Math.random() * (CHAMBER_BOTTOM - CHAMBER_TOP - 24),
      vx: Math.cos(theta) * speed,
      vy: Math.sin(theta) * speed,
    });
  }
  return list;
}

export function GasPistonCanvasLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [volumeL, setVolumeL] = useState(3.2);
  const [tempK, setTempK] = useState(300);
  const [particleCount, setParticleCount] = useState(80);
  const [species, setSpecies] = useState<GasSpecies>("he");
  const [running, setRunning] = useState(true);

  const [hud, setHud] = useState({
    pressureAtm: 1.54,
    rmsSpeedMs: 1368,
    boyleDone: false,
    heatDone: false,
    seenHe: true,
    seenCo2: false,
  });

  const simRef = useRef({
    particles: makeParticles(80, 420, 3.4),
    flags: { boyleDone: false, heatDone: false, seenHe: true, seenCo2: false },
    lastHud: 0,
  });

  const cfgRef = useRef({ volumeL, tempK, particleCount, species, running, simSpeed });
  cfgRef.current = { volumeL, tempK, particleCount, species, running, simSpeed };

  const syncParticlePool = useCallback((nextN: number, nextVol: number, nextT: number, nextSp: GasSpecies) => {
    const clamped = Math.max(20, Math.min(160, nextN));
    setParticleCount(clamped);
    const pistonX = CHAMBER_LEFT + ((nextVol / 5.0) * (CHAMBER_MAX_RIGHT - CHAMBER_LEFT));
    const massRatio = nextSp === "he" ? 1 : 0.301; // sqrt(4 / 44)
    const speedMag = Math.sqrt(nextT / 300) * 3.4 * massRatio;
    const cur = simRef.current.particles;
    if (clamped < cur.length) {
      simRef.current.particles = cur.slice(0, clamped);
    } else if (clamped > cur.length) {
      simRef.current.particles = [...cur, ...makeParticles(clamped - cur.length, pistonX, speedMag)];
    }
  }, []);

  useEffect(() => {
    if (species === "he") simRef.current.flags.seenHe = true;
    if (species === "co2") simRef.current.flags.seenCo2 = true;
  }, [species]);

  useEffect(() => {
    let rafId = 0;

    const frame = (ts: number) => {
      const { volumeL: vol, tempK: tk, species: sp, running: isRun, simSpeed: spd } = cfgRef.current;
      const s = simRef.current;
      const pistonX = CHAMBER_LEFT + (vol / 5.0) * (CHAMBER_MAX_RIGHT - CHAMBER_LEFT);
      const molarMass = sp === "he" ? 4.0 : 44.0;
      const targetAvgV = Math.sqrt(tk / 300) * Math.sqrt(4.0 / molarMass) * 3.4;

      if (isRun) {
        let curMean = 0;
        for (const p of s.particles) curMean += Math.hypot(p.vx, p.vy);
        curMean = s.particles.length ? curMean / s.particles.length : targetAvgV;
        const gentleScale = curMean > 0.05 ? 1 + (targetAvgV / curMean - 1) * 0.08 : 1;

        for (const p of s.particles) {
          p.vx = Math.max(-14, Math.min(14, p.vx * gentleScale));
          p.vy = Math.max(-14, Math.min(14, p.vy * gentleScale));
          p.x += p.vx * spd;
          p.y += p.vy * spd;

          if (p.x < CHAMBER_LEFT + 5) {
            p.x = CHAMBER_LEFT + 5;
            p.vx = Math.abs(p.vx);
          } else if (p.x > pistonX - 5) {
            p.x = pistonX - 5;
            p.vx = -Math.abs(p.vx);
          }
          if (p.y < CHAMBER_TOP + 5) {
            p.y = CHAMBER_TOP + 5;
            p.vy = Math.abs(p.vy);
          } else if (p.y > CHAMBER_BOTTOM - 5) {
            p.y = CHAMBER_BOTTOM - 5;
            p.vy = -Math.abs(p.vy);
          }
        }
      }

      // Ideal gas telemetry: P = nRT/V where 80 particles = 0.20 mol
      const nMol = s.particles.length / 400;
      const pressureAtm = (nMol * 0.08206 * tk) / Math.max(0.5, vol);
      const rmsSpeedMs = Math.sqrt((3 * 8.314 * tk) / (molarMass / 1000));

      if (vol <= 1.5 && s.particles.length >= 80 && pressureAtm >= 8.0) s.flags.boyleDone = true;
      if (tk >= 600) s.flags.heatDone = true;

      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        ctx.fillStyle = "#060b16";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Burner flame glow below chamber
        const heatNorm = Math.max(0, Math.min(1, (tk - 150) / 550));
        const grad = ctx.createLinearGradient(CHAMBER_LEFT, CHAMBER_BOTTOM, CHAMBER_LEFT, CHAMBER_BOTTOM + 24);
        grad.addColorStop(0, `rgba(249, 115, 22, ${(0.15 + heatNorm * 0.65).toFixed(2)})`);
        grad.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(CHAMBER_LEFT, CHAMBER_BOTTOM + 2, pistonX - CHAMBER_LEFT, 24);

        // Cylinder chamber walls
        ctx.fillStyle = "#0b1324";
        ctx.fillRect(CHAMBER_LEFT, CHAMBER_TOP, pistonX - CHAMBER_LEFT, CHAMBER_BOTTOM - CHAMBER_TOP);
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(CHAMBER_LEFT, CHAMBER_TOP, CHAMBER_MAX_RIGHT - CHAMBER_LEFT, CHAMBER_BOTTOM - CHAMBER_TOP);

        // Movable piston head & shaft
        ctx.fillStyle = "#475569";
        ctx.fillRect(pistonX, CHAMBER_TOP + 2, 16, CHAMBER_BOTTOM - CHAMBER_TOP - 4);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(pistonX + 16, (CHAMBER_TOP + CHAMBER_BOTTOM) / 2 - 8, CHAMBER_MAX_RIGHT - pistonX + 8, 16);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "bold 10px ui-sans-serif, system-ui";
        ctx.fillText(`CHAMBER (${vol.toFixed(1)} L)`, CHAMBER_LEFT + 8, CHAMBER_TOP - 10);
        ctx.fillText(`T = ${tk} K`, CHAMBER_LEFT + 145, CHAMBER_TOP - 10);

        // Particles colored by instantaneous speed
        const bins = new Float64Array(10);
        for (const p of s.particles) {
          const speed = Math.hypot(p.vx, p.vy);
          const bin = Math.max(0, Math.min(9, Math.floor((speed / 8.5) * 10)));
          bins[bin] += 1;

          const fast = Math.min(1, speed / 6.0);
          const r = Math.round(56 + fast * 195);
          const g = Math.round(189 - fast * 85);
          const b = Math.round(248 - fast * 185);
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, sp === "co2" ? 4.4 : 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Maxwell-Boltzmann speed histogram
        ctx.fillStyle = "#0b1220";
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(HIST_X - 12, CHAMBER_TOP, HIST_W + 20, CHAMBER_BOTTOM - CHAMBER_TOP, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 10px ui-sans-serif, system-ui";
        ctx.fillText("MAXWELL SPEED DISTRIBUTION", HIST_X, CHAMBER_TOP + 20);

        const maxBin = Math.max(1, ...Array.from(bins));
        const barW = (HIST_W - 18) / 10;
        const chartBase = CHAMBER_BOTTOM - 28;
        const chartH = CHAMBER_BOTTOM - CHAMBER_TOP - 70;
        for (let b = 0; b < 10; b++) {
          const h = (bins[b] / maxBin) * chartH;
          const x = HIST_X + b * barW;
          ctx.fillStyle = b > 6 ? "rgba(251, 146, 60, 0.85)" : "rgba(56, 189, 248, 0.8)";
          ctx.fillRect(x + 2, chartBase - h, barW - 4, h);
        }
        ctx.fillStyle = "#94a3b8";
        ctx.font = "10px ui-sans-serif, system-ui";
        ctx.fillText("Slow", HIST_X, CHAMBER_BOTTOM - 10);
        ctx.fillText("Fast Tail →", HIST_X + HIST_W - 62, CHAMBER_BOTTOM - 10);
      }

      if (ts - s.lastHud > 110) {
        s.lastHud = ts;
        setHud({
          pressureAtm: Number(pressureAtm.toFixed(2)),
          rmsSpeedMs: Math.round(rmsSpeedMs),
          boyleDone: s.flags.boyleDone,
          heatDone: s.flags.heatDone,
          seenHe: s.flags.seenHe,
          seenCo2: s.flags.seenCo2,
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
        id: "gc-gas-boyle",
        title: "Boyle's Crush (PV = Constant)",
        hint: "With ≥ 80 particles, squeeze Volume ≤ 1.5 L until Pressure hits ≥ 8.0 atm.",
        achieved: hud.boyleDone,
      },
      {
        id: "gc-gas-heat",
        title: "Stretch the Maxwell Tail",
        hint: "Crank Temperature past 600 K and watch fast orange particles populate the high-speed tail.",
        achieved: hud.heatDone,
      },
      {
        id: "gc-gas-mass",
        title: "Light Helium vs. Heavy CO₂",
        hint: "Toggle between Helium (4 g/mol) and CO₂ (44 g/mol) to see why lighter gases zip ~3.3× faster at the same temperature.",
        achieved: hud.seenHe && hud.seenCo2,
      },
    ],
    [hud]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
              <Gauge className="h-4 w-4" />
              Live Ideal-Gas Piston &amp; Maxwell-Boltzmann Chamber
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Squeeze piston volume, turn up heat, pump in more moles, or swap light He against heavy CO₂ molecules.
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
                <div className="text-[10px] font-bold uppercase text-slate-500">Pressure (P)</div>
                <div className={`text-lg font-bold ${hud.pressureAtm >= 8 ? "text-amber-300" : "text-sky-300"}`}>
                  {hud.pressureAtm.toFixed(2)} atm
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">RMS Speed</div>
                <div className="text-lg font-bold text-emerald-300">{hud.rmsSpeedMs} m/s</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Volume (V)</div>
                <div className="text-lg font-bold text-white">{volumeL.toFixed(1)} L</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Temperature (T)</div>
                <div className="text-lg font-bold text-orange-300">{tempK} K</div>
              </div>
            </div>

            <div className="grid grid-cols-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setSpecies("he")}
                className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  species === "he"
                    ? "bg-sky-500/20 text-sky-200 border border-sky-500/40"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                Helium (4 g/mol)
              </button>
              <button
                type="button"
                onClick={() => setSpecies("co2")}
                className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  species === "co2"
                    ? "bg-indigo-500/20 text-indigo-200 border border-indigo-500/40"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                CO₂ (44 g/mol)
              </button>
            </div>

            <label className="block rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Piston Volume</span>
                <span className="font-bold text-sky-300">{volumeL.toFixed(1)} L</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={5.0}
                step={0.1}
                value={volumeL}
                onChange={(e) => setVolumeL(Number(e.target.value))}
                className="mt-1.5 w-full accent-sky-400"
              />
            </label>

            <label className="block rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-orange-400" />
                  Temperature
                </span>
                <span className="font-bold text-orange-300">{tempK} K</span>
              </div>
              <input
                type="range"
                min={150}
                max={700}
                step={10}
                value={tempK}
                onChange={(e) => setTempK(Number(e.target.value))}
                className="mt-1.5 w-full accent-orange-400"
              />
            </label>

            <div className="flex items-center gap-2">
              <label className="flex-1 rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Molecules</span>
                  <span className="font-bold text-emerald-300">{particleCount}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={160}
                  step={10}
                  value={particleCount}
                  onChange={(e) => syncParticlePool(Number(e.target.value), volumeL, tempK, species)}
                  className="mt-1 w-full accent-emerald-400"
                />
              </label>

              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setVolumeL(3.2);
                  setTempK(300);
                  syncParticlePool(80, 3.2, 300, species);
                }}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="genchem"
        factoryName="General & Physical Chemistry"
        accentColor="#0ea5e9"
        tabId="gas-lab"
        challenges={challenges}
      />
    </div>
  );
}
