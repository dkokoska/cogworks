import { useEffect, useMemo, useRef, useState } from "react";
import { Droplets, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 420;

interface SoluteParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  outside: boolean;
}

export function MembraneOsmosisCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SoluteParticle[]>([]);
  const { simSpeed } = useLearningMode();

  const [extSolute, setExtSolute] = useState(0.3);
  const speedRef = useRef(simSpeed);
  speedRef.current = simSpeed;
  const extRef = useRef(extSolute);
  extRef.current = extSolute;

  const [seen, setSeen] = useState({ hypo: false, iso: false, hyper: false });

  const internalSolute = 0.3; // ~0.9% physiological saline baseline (~0.30 M)

  const stateInfo = useMemo(() => {
    const diff = extSolute - internalSolute;
    if (extSolute <= 0.14) {
      return {
        regime: "Hypotonic (Lysis Risk!)",
        direction: "Net H₂O floods IN -> Swell",
        radius: 132,
        color: "#38bdf8",
      };
    }
    if (Math.abs(diff) <= 0.08) {
      return {
        regime: "Isotonic Equilibrium",
        direction: "H₂O In = H₂O Out (Stable 0.30 M)",
        radius: 98,
        color: "#22c55e",
      };
    }
    return {
      regime: "Hypertonic (Shrivel / Crenation)",
      direction: "Net H₂O pulled OUT -> Shrink",
      radius: 66,
      color: "#f97316",
    };
  }, [extSolute]);

  useEffect(() => {
    if (extSolute <= 0.14) setSeen((s) => (s.hypo ? s : { ...s, hypo: true }));
    if (Math.abs(extSolute - 0.3) <= 0.05) setSeen((s) => (s.iso ? s : { ...s, iso: true }));
    if (extSolute >= 0.75) setSeen((s) => (s.hyper ? s : { ...s, hyper: true }));
  }, [extSolute]);

  useEffect(() => {
    // Initialize particle pool once
    const pool: SoluteParticle[] = [];
    for (let i = 0; i < 90; i++) {
      const outside = i >= 24;
      const angle = (i * 2.3999) % (Math.PI * 2);
      const r = outside ? 155 + (i % 7) * 26 : 18 + (i % 5) * 14;
      pool.push({
        x: CANVAS_W / 2 + Math.cos(angle) * r,
        y: CANVAS_H / 2 + Math.sin(angle) * r * (outside ? 0.65 : 1),
        vx: Math.cos(angle * 1.7) * 1.4,
        vy: Math.sin(angle * 1.3) * 1.4,
        outside,
      });
    }
    particlesRef.current = pool;
  }, []);

  useEffect(() => {
    let raf = 0;
    let displayRadius = 98;
    let t = 0;

    const tick = () => {
      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        const curExt = extRef.current;
        const targetR = curExt <= 0.14 ? 132 : Math.abs(curExt - 0.3) <= 0.08 ? 98 : 68;
        displayRadius += (targetR - displayRadius) * 0.07;
        t += 0.03 * speedRef.current;

        ctx.fillStyle = "#060b16";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        const cx = CANVAS_W / 2;
        const cy = CANVAS_H / 2;

        // Water flow arrows showing osmotic gradient
        const flowIn = curExt < 0.25;
        const flowOut = curExt > 0.38;
        if (flowIn || flowOut) {
          ctx.strokeStyle = flowIn ? "#38bdf8" : "#f97316";
          ctx.fillStyle = ctx.strokeStyle;
          ctx.lineWidth = 2.2;
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3 + t * 0.25;
            const rInner = displayRadius + 16;
            const rOuter = displayRadius + 64;
            const rStart = flowIn ? rOuter : rInner;
            const rEnd = flowIn ? rInner : rOuter;
            const sx = cx + Math.cos(a) * rStart;
            const sy = cy + Math.sin(a) * rStart;
            const ex = cx + Math.cos(a) * rEnd;
            const ey = cy + Math.sin(a) * rEnd;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Cell outer halo + phospholipid ring
        ctx.fillStyle = curExt <= 0.14 ? "rgba(56, 189, 248, 0.14)" : curExt >= 0.65 ? "rgba(249, 115, 22, 0.14)" : "rgba(34, 197, 94, 0.14)";
        ctx.beginPath();
        for (let a = 0; a <= 64; a++) {
          const theta = (a / 64) * Math.PI * 2;
          const wobble = curExt >= 0.65 ? Math.sin(theta * 8 + t * 2) * 5.5 : Math.sin(theta * 4 + t) * 2;
          const r = displayRadius + wobble;
          const px = cx + Math.cos(theta) * r;
          const py = cy + Math.sin(theta) * r;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = curExt <= 0.14 ? "#38bdf8" : Math.abs(curExt - 0.3) <= 0.08 ? "#22c55e" : "#f97316";
        ctx.stroke();

        // Nucleus inside cell
        ctx.fillStyle = "rgba(139, 92, 246, 0.35)";
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(18, displayRadius * 0.25), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "700 11px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Inside 0.30 M", cx, cy + 4);

        // Solute particles scaled cleanly with curExt
        const activeOutsideCount = Math.round((curExt / 1.2) * 66);
        let outsideDrawn = 0;
        const stepMul = speedRef.current;
        for (const p of particlesRef.current) {
          p.x += p.vx * stepMul;
          p.y += p.vy * stepMul;
          const dx = p.x - cx;
          const dy = p.y - cy;
          const dist = Math.hypot(dx, dy) || 1;
          if (!p.outside) {
            if (dist > displayRadius - 12) {
              p.vx = -(dx / dist) * 1.4;
              p.vy = -(dy / dist) * 1.4;
            }
            ctx.fillStyle = "#86efac";
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fill();
          } else {
            if (p.x < 20 || p.x > CANVAS_W - 20) p.vx *= -1;
            if (p.y < 20 || p.y > CANVAS_H - 20) p.vy *= -1;
            if (dist < displayRadius + 16) {
              p.vx = (dx / dist) * 1.6;
              p.vy = (dy / dist) * 1.6;
            }
            if (outsideDrawn < activeOutsideCount) {
              outsideDrawn++;
              ctx.fillStyle = "#fbbf24";
              ctx.beginPath();
              ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Top HUD
        ctx.textAlign = "left";
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 14px Inter, system-ui, sans-serif";
        ctx.fillText(`Outside Fluid: ${curExt.toFixed(2)} M`, 20, 30);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "12px Inter, system-ui, sans-serif";
        ctx.fillText(flowIn ? "H₂O rushes INTO cell -> osmotic swelling" : flowOut ? "H₂O pulled OUT into brine -> crenation" : "Dynamic water balance (0.30 M Isotonic)", 20, 50);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const challenges: PlayChallengeItem[] = [
    { id: "iso", title: "Match Blood Saline (0.30 M Isotonic)", hint: "Slide outside molarity or click 0.9% IV Saline.", achieved: seen.iso },
    { id: "hypo", title: "Trigger Hypotonic Swell (< 0.14 M)", hint: "Drop solute down toward Pure H₂O (0.0 M).", achieved: seen.hypo },
    { id: "hyper", title: "Induce Hypertonic Shrink (>= 0.75 M)", hint: "Raise outside molarity toward Pickle Brine.", achieved: seen.hyper },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Droplets className="h-4 w-4 text-cyan-400" />
              Membrane Bilayer &amp; Osmosis Playground
            </div>
            <p className="text-xs text-slate-400">
              Slide external solute concentration from pure water (`0.00 M`) to concentrated brine (`1.20 M`). Water always chases higher solute!
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="w-full rounded-xl border border-slate-800 bg-[#060b16]"
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-1 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
                <div className="text-[10px] uppercase text-slate-400">Tonicity State</div>
                <div className="text-sm font-bold" style={{ color: stateInfo.color }}>{stateInfo.regime}</div>
                <div className="mt-0.5 text-xs text-slate-300">{stateInfo.direction}</div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[10px] uppercase text-slate-400">Internal Cell</div>
                  <div className="font-mono text-sm font-bold text-emerald-300">0.30 M</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                  <div className="text-[10px] uppercase text-slate-400">Outside Bath</div>
                  <div className="font-mono text-sm font-bold text-amber-300">{extSolute.toFixed(2)} M</div>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-cyan-300">
                  <span>External Solute (Molarity)</span>
                  <span className="font-mono">{extSolute.toFixed(2)} M</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.2}
                  step={0.05}
                  value={extSolute}
                  onChange={(e) => setExtSolute(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setExtSolute(0)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-sky-300"
                >
                  Pure H₂O (0.0 M)
                </button>
                <button
                  onClick={() => setExtSolute(0.3)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-emerald-300"
                >
                  0.9% IV Saline
                </button>
                <button
                  onClick={() => setExtSolute(0.95)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-orange-300"
                >
                  Pickle Brine
                </button>
                <button
                  onClick={() => setExtSolute(0.3)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="cellbio"
        factoryName="Cell Biology & Genetics"
        accentColor="#22c55e"
        tabId="membrane-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Biochemistry: Amino Acid Folding & Membrane Proteins",
            factoryId: "biochem",
            tab: "fold-lab",
            note: "Ion channels spanning this lipid bilayer fold greasy nonpolar side chains outward toward fat tails!",
          },
          {
            label: "General Chemistry: Molarity (M) & Dilutions",
            factoryId: "genchem",
            tab: "titration-lab",
            note: "See how molarity M drives both osmotic pressure and pH concentrations!",
          },
        ]}
      />
    </div>
  );
}
