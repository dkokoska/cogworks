import { useEffect, useMemo, useRef, useState } from "react";
import { Play, RotateCcw, Sparkles } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 420;

interface WorldPreset {
  id: string;
  label: string;
  gravity: number;
  note: string;
}

const WORLDS: WorldPreset[] = [
  { id: "earth", label: "Earth (9.81 m/s²)", gravity: 9.81, note: "Standard Earth: 30 m/s @ 45° travels 91.7 m in vacuum." },
  { id: "moon", label: "Moon (1.62 m/s²)", gravity: 1.62, note: "1/6 gravity stretches vacuum height & distance ~6× cleanly!" },
  { id: "mars", label: "Mars (3.72 m/s²)", gravity: 3.72, note: "~38% Earth gravity stretches flight arc cleanly without escaping." },
];

interface TrajectoryPoint {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function computeTrajectory(speed: number, angleDeg: number, g: number, dragOn: boolean): {
  points: TrajectoryPoint[];
  range: number;
  maxHeight: number;
  flightTime: number;
  impactSpeed: number;
} {
  const rad = (angleDeg * Math.PI) / 180;
  let vx = speed * Math.cos(rad);
  let vy = speed * Math.sin(rad);
  let x = 0;
  let y = 0;
  let t = 0;
  let maxHeight = 0;
  const dt = 0.025;
  const k = dragOn ? 0.014 : 0.0;
  const points: TrajectoryPoint[] = [{ t: 0, x: 0, y: 0, vx, vy }];

  for (let i = 0; i < 3600; i++) {
    const spd = Math.hypot(vx, vy);
    const ax = -k * spd * vx;
    const ay = -g - k * spd * vy;
    const vxN = vx + ax * dt;
    const vyN = vy + ay * dt;
    const xN = x + vx * dt;
    const yN = y + vy * dt;
    const tN = t + dt;

    if (yN <= 0 && i > 0) {
      const frac = y / Math.max(1e-9, y - yN);
      x = x + (xN - x) * frac;
      t = t + dt * frac;
      vx = vx + (vxN - vx) * frac;
      vy = vy + (vyN - vy) * frac;
      points.push({ t, x, y: 0, vx, vy });
      break;
    }
    x = xN;
    y = yN;
    t = tN;
    vx = vxN;
    vy = vyN;
    if (y > maxHeight) maxHeight = y;
    points.push({ t, x, y, vx, vy });
  }

  return {
    points,
    range: Number.isFinite(x) ? x : 0,
    maxHeight: Number.isFinite(maxHeight) ? maxHeight : 0,
    flightTime: Number.isFinite(t) ? t : 0,
    impactSpeed: Number.isFinite(Math.hypot(vx, vy)) ? Math.hypot(vx, vy) : speed,
  };
}

export function ProjectileCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { simSpeed } = useLearningMode();

  const [speed, setSpeed] = useState(30);
  const [angle, setAngle] = useState(45);
  const [worldId, setWorldId] = useState("earth");
  const [dragOn, setDragOn] = useState(false);
  const [showVectors, setShowVectors] = useState(true);
  const [targetDist, setTargetDist] = useState(91.7);
  const [elapsedSec, setElapsedSec] = useState(999);
  const [playing, setPlaying] = useState(false);

  const [seen, setSeen] = useState({ bullseye: false, moonTest: false, dragTest: false });

  const world = WORLDS.find((w) => w.id === worldId) || WORLDS[0];

  const sim = useMemo(() => computeTrajectory(speed, angle, world.gravity, dragOn), [speed, angle, world.gravity, dragOn]);
  const ghostVacuum = useMemo(() => computeTrajectory(speed, angle, 9.81, false), [speed, angle]);

  useEffect(() => {
    if (Math.abs(sim.range - targetDist) <= 4.5) {
      setSeen((s) => (s.bullseye ? s : { ...s, bullseye: true }));
    }
  }, [sim.range, targetDist]);

  useEffect(() => {
    if (worldId === "moon") {
      setSeen((s) => (s.moonTest ? s : { ...s, moonTest: true }));
    }
  }, [worldId]);

  useEffect(() => {
    if (dragOn) {
      setSeen((s) => (s.dragTest ? s : { ...s, dragTest: true }));
    }
  }, [dragOn]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setElapsedSec((prev) => {
        const next = prev + dt * simSpeed * 1.6;
        if (next >= sim.flightTime) {
          setPlaying(false);
          return sim.flightTime;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, simSpeed, sim.flightTime]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const marginL = 56;
    const marginR = 28;
    const groundY = CANVAS_H - 48;
    const topPad = 32;
    const maxW = Math.max(120, targetDist * 1.25, sim.range * 1.12, ghostVacuum.range * 1.05);
    const maxH = Math.max(45, sim.maxHeight * 1.25, ghostVacuum.maxHeight * 1.15);

    const scaleX = (CANVAS_W - marginL - marginR) / maxW;
    const scaleY = (groundY - topPad) / maxH;
    const toPxX = (xm: number) => marginL + xm * scaleX;
    const toPxY = (ym: number) => groundY - ym * scaleY;

    // Subtle distance grid
    const stepM = maxW > 350 ? 50 : 20;
    ctx.strokeStyle = "#111b2e";
    ctx.lineWidth = 1;
    for (let x = 0; x <= maxW; x += stepM) {
      const px = toPxX(x);
      ctx.beginPath();
      ctx.moveTo(px, topPad);
      ctx.lineTo(px, groundY);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.font = "10px ui-monospace, monospace";
      ctx.fillText(`${x}m`, px - 10, groundY + 18);
    }

    // Ground horizon
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(marginL - 16, groundY);
    ctx.lineTo(CANVAS_W - marginR + 8, groundY);
    ctx.stroke();

    // Target bullseye pad
    const tgtPx = toPxX(targetDist);
    const hit = Math.abs(sim.range - targetDist) <= 4.5;
    ctx.fillStyle = hit ? "rgba(16, 185, 129, 0.35)" : "rgba(234, 179, 8, 0.22)";
    ctx.strokeStyle = hit ? "#34d399" : "#eab308";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(tgtPx, groundY, Math.max(10, 4.5 * scaleX), 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hit ? "#6ee7b7" : "#fde047";
    ctx.font = "bold 11px Inter, sans-serif";
    ctx.fillText(`Target ${targetDist.toFixed(0)}m`, Math.min(CANVAS_W - 95, tgtPx - 28), groundY + 34);

    // Ghost Earth vacuum trajectory for comparison whenever Earth/Drag differs
    if (worldId !== "earth" || dragOn) {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ghostVacuum.points.forEach((p, idx) => {
        const px = toPxX(p.x);
        const py = toPxY(p.y);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Active full preview arc
    ctx.strokeStyle = dragOn ? "rgba(249, 115, 22, 0.55)" : "rgba(234, 179, 8, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    sim.points.forEach((p, idx) => {
      const px = toPxX(p.x);
      const py = toPxY(p.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Find active ball sample at elapsedSec
    const curT = Math.min(elapsedSec, sim.flightTime);
    let sample = sim.points[sim.points.length - 1];
    for (let i = 0; i < sim.points.length; i++) {
      if (sim.points[i].t >= curT) {
        sample = sim.points[i];
        break;
      }
    }

    // Draw traveled glowing arc
    ctx.strokeStyle = dragOn ? "#fb923c" : "#facc15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    sim.points.forEach((p, idx) => {
      if (p.t > curT) return;
      const px = toPxX(p.x);
      const py = toPxY(p.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Projectile orb & velocity component vectors
    const bx = toPxX(sample.x);
    const by = toPxY(sample.y);
    if (showVectors) {
      const vScale = 2.1;
      // vx arrow (cyan)
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + sample.vx * vScale, by);
      ctx.stroke();
      // vy arrow (emerald)
      ctx.strokeStyle = "#34d399";
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by - sample.vy * vScale);
      ctx.stroke();

      ctx.font = "11px ui-monospace, monospace";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(`vx=${sample.vx.toFixed(1)}`, bx + 6, by + 15);
      ctx.fillStyle = "#34d399";
      ctx.fillText(`vy=${sample.vy.toFixed(1)}`, bx + 6, by - 10);
    }

    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }, [sim, ghostVacuum, worldId, dragOn, showVectors, targetDist, elapsedSec]);

  const handleLaunch = () => {
    setElapsedSec(0);
    setPlaying(true);
  };

  const challenges: PlayChallengeItem[] = [
    {
      id: "proj-bullseye",
      title: "Land on the Yellow Target Pad",
      hint: "Tune Launch Angle or Speed until Range lands within ±4.5 m of the target ellipse.",
      achieved: seen.bullseye,
    },
    {
      id: "proj-moon",
      title: "Compare Earth vs Moon Gravity",
      hint: "Switch gravity to Moon (1.62 m/s²) to see how lower g expands range ~6× over the dashed Earth arc.",
      achieved: seen.moonTest,
    },
    {
      id: "proj-drag",
      title: "Reveal Quadratic Drag Steepness",
      hint: "Turn Quadratic Air Drag ON and watch the descent plunge visibly steeper than vacuum.",
      achieved: seen.dragTest,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-yellow-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Projectile Kinematics &amp; Force Split</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Watch horizontal velocity <code className="text-sky-300">vx</code> stay independent of vertical gravity pull <code className="text-emerald-300">vy</code>.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              onClick={handleLaunch}
              className="w-full cursor-pointer rounded-xl border border-slate-800 bg-[#060b16]"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Range (X)</div>
                <div className="font-mono text-lg font-bold text-yellow-300">{sim.range.toFixed(1)} m</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Max Height</div>
                <div className="font-mono text-lg font-bold text-cyan-300">{sim.maxHeight.toFixed(1)} m</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Flight Time</div>
                <div className="font-mono text-sm font-bold text-white">{sim.flightTime.toFixed(2)} s</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Impact Speed</div>
                <div className="font-mono text-sm font-bold text-emerald-300">{sim.impactSpeed.toFixed(1)} m/s</div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Launch Speed (v₀)</span>
                  <span className="font-mono text-yellow-300">{speed} m/s</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={45}
                  value={speed}
                  onChange={(e) => {
                    setSpeed(Number(e.target.value));
                    setElapsedSec(999);
                  }}
                  className="w-full accent-yellow-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Launch Angle (θ)</span>
                  <span className="font-mono text-cyan-300">{angle}°</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={85}
                  value={angle}
                  onChange={(e) => {
                    setAngle(Number(e.target.value));
                    setElapsedSec(999);
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {WORLDS.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => {
                      setWorldId(w.id);
                      setElapsedSec(999);
                    }}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                      worldId === w.id
                        ? "border-yellow-400/60 bg-yellow-500/20 text-yellow-200"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                    }`}
                  >
                    {w.label.split(" ")[0]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  onClick={() => setDragOn((v) => !v)}
                  className={`rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    dragOn
                      ? "border-orange-500/50 bg-orange-500/20 text-orange-200"
                      : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  Air Drag: {dragOn ? "ON" : "OFF"}
                </button>
                <button
                  onClick={() => setShowVectors((v) => !v)}
                  className={`rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    showVectors
                      ? "border-sky-500/50 bg-sky-500/20 text-sky-200"
                      : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  vx / vy Arrows: {showVectors ? "ON" : "OFF"}
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleLaunch}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-yellow-500 px-3 py-2 font-bold text-slate-950 hover:bg-yellow-400"
                >
                  <Play className="h-3.5 w-3.5" />
                  Launch Arc
                </button>
                <button
                  onClick={() => setTargetDist((prev) => (prev < 110 ? 120 : 65))}
                  title="Move bullseye target"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-300 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Move Target
                </button>
              </div>
              <p className="text-[11px] text-slate-400">{world.note}</p>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="physics"
        factoryName="Classical Physics & Thermodynamics"
        accentColor="#eab308"
        tabId="projectile-lab"
        challenges={challenges}
      />
    </div>
  );
}
