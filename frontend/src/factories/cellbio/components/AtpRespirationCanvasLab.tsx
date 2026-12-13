import { useEffect, useMemo, useRef, useState } from "react";
import { Flame, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function AtpRespirationCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { simSpeed } = useLearningMode();

  const [oxygenPct, setOxygenPct] = useState(100);
  const [glucoseRate, setGlucoseRate] = useState(1.0);
  const [cyanideBlock, setCyanideBlock] = useState(false);

  const o2Ref = useRef(oxygenPct);
  o2Ref.current = oxygenPct;
  const blockRef = useRef(cyanideBlock);
  blockRef.current = cyanideBlock;
  const speedRef = useRef(simSpeed);
  speedRef.current = simSpeed;

  const [seen, setSeen] = useState({ aerobic: false, ferment: false, blocked: false });

  const stats = useMemo(() => {
    const effO2 = cyanideBlock ? 0 : oxygenPct / 100;
    const perGlucoseAtp = Math.round(2 + 30 * effO2);
    const totalAtp = Math.round(perGlucoseAtp * glucoseRate);
    const regime = cyanideBlock
      ? "Complex IV Blocked (0 Turbine Spin -> 2 ATP)"
      : oxygenPct >= 80
        ? "Full Aerobic Respiration (~32 ATP)"
        : oxygenPct <= 10
          ? "Anaerobic Fermentation Sprint (2 ATP)"
          : "Mixed Aerobic / Lactate Shift";
    return { effO2, perGlucoseAtp, totalAtp, regime };
  }, [oxygenPct, glucoseRate, cyanideBlock]);

  useEffect(() => {
    if (!cyanideBlock && oxygenPct >= 85) setSeen((s) => (s.aerobic ? s : { ...s, aerobic: true }));
    if (!cyanideBlock && oxygenPct <= 10) setSeen((s) => (s.ferment ? s : { ...s, ferment: true }));
    if (cyanideBlock) setSeen((s) => (s.blocked ? s : { ...s, blocked: true }));
  }, [oxygenPct, cyanideBlock]);

  useEffect(() => {
    let raf = 0;
    let angle = 0;
    let phase = 0;

    const tick = () => {
      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        const eff = blockRef.current ? 0 : o2Ref.current / 100;
        angle += (0.015 + 0.14 * eff) * speedRef.current;
        phase += 0.04 * speedRef.current;

        ctx.fillStyle = "#060b16";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Left: Glycolysis + Citric Electron Flow
        ctx.strokeStyle = "#1e293b";
        ctx.fillStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(26, 72, 340, 290, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.font = "700 13px Inter, system-ui, sans-serif";
        ctx.fillText("1. Glycolysis (Cytoplasm): ALWAYS 2 ATP", 44, 102);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "12px Inter, system-ui, sans-serif";
        ctx.fillText("Glucose -> Pyruvate + NADH electrons", 44, 122);

        // Electron bucket brigade -> O2
        const chainColor = eff > 0.15 ? "#22c55e" : "#ef4444";
        ctx.fillStyle = chainColor;
        ctx.font = "700 13px Inter, system-ui, sans-serif";
        ctx.fillText(blockRef.current ? "2. ETC HALTED (Complex IV Blocked!)" : "2. Electron Chain -> O₂ Sink", 44, 174);

        for (let i = 0; i < 4; i++) {
          const bx = 66 + i * 74;
          const by = 228;
          ctx.fillStyle = i === 3 && blockRef.current ? "#ef4444" : eff > 0.15 ? "#0ea5e9" : "#475569";
          ctx.beginPath();
          ctx.roundRect(bx - 22, by - 24, 44, 48, 8);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.font = "700 11px Inter, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`C-${i + 1}`, bx, by + 4);
        }

        // Animated electron beads if active
        if (eff > 0.05) {
          for (let e = 0; e < 5; e++) {
            const ex = 60 + (((phase * 65 + e * 55) % 245));
            ctx.fillStyle = "#facc15";
            ctx.beginPath();
            ctx.arc(ex, 228 + Math.sin(phase * 3 + e) * 6, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.textAlign = "left";
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "12px Inter, system-ui, sans-serif";
        ctx.fillText(
          eff > 0.15 ? "O₂ catches electrons -> pumps H⁺ gradient" : "No O₂ sink -> Pyruvate becomes Lactate (2 ATP)",
          44,
          318
        );

        // Right: Spinning ATP Synthase Proton Turbine
        const tx = 615;
        const ty = 225;
        ctx.strokeStyle = "#1e293b";
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.roundRect(405, 72, 425, 290, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = eff > 0.15 ? "#f97316" : "#64748b";
        ctx.font = "700 13px Inter, system-ui, sans-serif";
        ctx.fillText("3. ATP Synthase H⁺ Turbine", 425, 102);

        // Rotor spokes
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(angle);
        for (let b = 0; b < 6; b++) {
          ctx.rotate(Math.PI / 3);
          ctx.fillStyle = eff > 0.15 ? "#fb923c" : "#475569";
          ctx.beginPath();
          ctx.roundRect(-8, -78, 16, 62, 6);
          ctx.fill();
        }
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();

        ctx.textAlign = "center";
        ctx.fillStyle = "#facc15";
        ctx.font = "800 14px monospace";
        ctx.fillText(`${Math.round(2 + 30 * eff)} ATP`, tx, ty + 5);

        // Streaming H+ protons above turbine when active
        if (eff > 0.05) {
          for (let h = 0; h < 6; h++) {
            const hy = 122 + ((phase * 30 + h * 35) % 190);
            ctx.fillStyle = "#22d3ee";
            ctx.beginPath();
            ctx.arc(tx - 95 + (h % 2) * 18, hy, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.textAlign = "left";
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 14px Inter, system-ui, sans-serif";
        ctx.fillText(`Mitochondrial ATP Engine · ${Math.round(2 + 30 * eff)} ATP / Glucose`, 24, 34);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const challenges: PlayChallengeItem[] = [
    { id: "aerobic", title: "Spin Full Aerobic Turbine (O₂ >= 85% -> ~32 ATP)", hint: "Supply high O₂ and keep Complex IV unblocked.", achieved: seen.aerobic },
    { id: "ferment", title: "Drop O₂ <= 10% Into Anaerobic Sprint (2 ATP)", hint: "Slide Oxygen Supply down near zero.", achieved: seen.ferment },
    { id: "blocked", title: "Test Complex IV Block & Watch Proton Flow Stall", hint: "Check Block Complex IV to see the proton turbine halt.", achieved: seen.blocked },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Flame className="h-4 w-4 text-orange-400" />
              ATP Turbine &amp; Oxygen Respiration Sandbox
            </div>
            <p className="text-xs text-slate-400">
              See why oxygen is essential as the final electron magnet spinning ATP Synthase—producing ~16× more energy than glycolysis alone.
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
            <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
              <div className="text-[10px] uppercase text-slate-400">Respiration Regime</div>
              <div className="text-sm font-bold text-orange-300">{stats.regime}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">ATP / Glucose</div>
                <div className="font-mono text-base font-bold text-yellow-300">{stats.perGlucoseAtp} ATP</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Total Flux Output</div>
                <div className="font-mono text-base font-bold text-emerald-300">{stats.totalAtp} ATP/s</div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-sky-300">
                  <span>Oxygen Supply (O₂)</span>
                  <span className="font-mono">{oxygenPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={oxygenPct}
                  onChange={(e) => setOxygenPct(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-emerald-300">
                  <span>Glucose Feed Rate</span>
                  <span className="font-mono">{glucoseRate.toFixed(1)}×</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={3}
                  step={0.5}
                  value={glucoseRate}
                  onChange={(e) => setGlucoseRate(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>

              <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-200 cursor-pointer">
                <span>Block Complex IV (Cyanide Demo)</span>
                <input
                  type="checkbox"
                  checked={cyanideBlock}
                  onChange={(e) => setCyanideBlock(e.target.checked)}
                  className="h-4 w-4 accent-rose-500"
                />
              </label>

              <button
                onClick={() => { setOxygenPct(100); setGlucoseRate(1); setCyanideBlock(false); }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-300"
              >
                <RotateCcw className="h-3 w-3" /> Reset Aerobic
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="cellbio"
        factoryName="Cell Biology & Genetics"
        accentColor="#22c55e"
        tabId="atp-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Biochemistry: ATP, Enzymes & Metabolic Pathways",
            factoryId: "biochem",
            tab: "enzyme-lab",
            note: "See how enzymes like ATP Synthase lower activation barriers and follow Michaelis-Menten saturation!",
          },
        ]}
      />
    </div>
  );
}
