import { useEffect, useRef, useState } from "react";
import { Activity, Brain, ShieldCheck } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { ReligionMindTechResult } from "../../../core/types";

export interface MindTechPresetState {
  mode?: "synchrony" | "mindtech";
  coupling_k?: number;
  breath_bpm?: number;
  ritual_cost?: number;
  free_rider_temptation?: number;
  attention_anchor?: number;
  practice_preset?: string;
}

const PRESETS = [
  { id: "shamatha", label: "Śamatha Breath" },
  { id: "vipassana", label: "Vipassanā Open" },
  { id: "dhikr", label: "Dhikr / Rosary 0.1Hz" },
  { id: "nondual", label: "Zen / Non-Dual" },
  { id: "havruta", label: "Talmudic Havruta" },
];

export function MindTechSynchronyLab({
  initialPreset,
}: {
  initialPreset?: MindTechPresetState;
}) {
  const { simSpeed } = useLearningMode();
  const [mode, setMode] = useState<"synchrony" | "mindtech">(initialPreset?.mode || "synchrony");
  const [couplingK, setCouplingK] = useState<number>(initialPreset?.coupling_k ?? 1.6);
  const [ritualCost, setRitualCost] = useState<number>(initialPreset?.ritual_cost ?? 55);
  const [temptation, setTemptation] = useState<number>(initialPreset?.free_rider_temptation ?? 45);
  const [breathBpm, setBreathBpm] = useState<number>(initialPreset?.breath_bpm ?? 6.0);
  const [anchor, setAnchor] = useState<number>(initialPreset?.attention_anchor ?? 72);
  const [practicePreset, setPracticePreset] = useState<string>(initialPreset?.practice_preset || "shamatha");
  const [result, setResult] = useState<ReligionMindTechResult | null>(null);
  const [tick, setTick] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!initialPreset) return;
    if (initialPreset.mode) setMode(initialPreset.mode);
    if (initialPreset.coupling_k !== undefined) setCouplingK(initialPreset.coupling_k);
    if (initialPreset.ritual_cost !== undefined) setRitualCost(initialPreset.ritual_cost);
    if (initialPreset.free_rider_temptation !== undefined) setTemptation(initialPreset.free_rider_temptation);
    if (initialPreset.breath_bpm !== undefined) setBreathBpm(initialPreset.breath_bpm);
    if (initialPreset.attention_anchor !== undefined) setAnchor(initialPreset.attention_anchor);
    if (initialPreset.practice_preset) setPracticePreset(initialPreset.practice_preset);
  }, [initialPreset]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .analyzeReligionMindTech({
        mode,
        coupling_k: couplingK,
        breath_bpm: breathBpm,
        ritual_cost: ritualCost,
        free_rider_temptation: temptation,
        attention_anchor: anchor,
        practice_preset: practicePreset,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, couplingK, breathBpm, ritualCost, temptation, anchor, practicePreset]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTick((t) => t + dt * simSpeed);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [simSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !result) return;
    const W = 740;
    const H = 310;
    const ctx = prepareHiDpiCanvas(canvas, W, H);
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, W, H);

    if (mode === "synchrony") {
      // Left: Kuramoto ring of 24 phase oscillators
      const cx = 112;
      const cy = 128;
      const rad = 76;
      ctx.strokeStyle = "rgba(148,163,184,0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();

      const meanDrift = tick * (0.9 + couplingK * 0.35);
      const phases = result.agent_phases;
      let sx = 0;
      let sy = 0;
      phases.forEach((ph, idx) => {
        const animPh = ph + meanDrift + (idx % 3) * 0.02;
        const px = cx + Math.cos(animPh) * rad;
        const py = cy + Math.sin(animPh) * rad;
        sx += Math.cos(animPh);
        sy += Math.sin(animPh);
        ctx.fillStyle = result.final_synchrony_r >= 0.72 ? "#14b8a6" : "#f59e0b";
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      const mx = sx / phases.length;
      const my = sy / phases.length;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + mx * rad, cy + my * rad);
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11.5px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Synchrony R = ${result.final_synchrony_r.toFixed(2)}`, cx, 232);

      // Middle: R(t) convergence curve
      const gx = 224;
      const gy = 34;
      const gw = 225;
      const gh = 220;
      ctx.strokeStyle = "#1e293b";
      ctx.strokeRect(gx, gy, gw, gh);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10.5px Inter, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Kuramoto R(t) Convergence", gx + 4, gy - 10);

      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      result.r_trajectory.forEach((rVal, i) => {
        const px = gx + (i / Math.max(1, result.r_trajectory.length - 1)) * gw;
        const py = gy + gh - rVal * gh;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Right: 2D Phase Diagram (Ritual Cost vs Defection Temptation)
      const px0 = 482;
      const py0 = 34;
      const pw = 234;
      const ph = 220;
      const stepCell = 10;
      for (let ix = 0; ix < pw; ix += stepCell) {
        for (let iy = 0; iy < ph; iy += stepCell) {
          const cVal = (ix / pw) * 100;
          const tVal = (1 - iy / ph) * 100;
          const net = cVal + result.final_synchrony_r * 22 - 0.85 * tVal;
          const stab = Math.max(4, Math.min(99, 52 + 0.65 * net - Math.max(0, cVal - 88) * 0.6));
          if (cVal > 88) ctx.fillStyle = "rgba(251, 191, 36, 0.24)";
          else if (stab >= 68) ctx.fillStyle = "rgba(16, 185, 129, 0.24)";
          else if (stab >= 42) ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
          else ctx.fillStyle = "rgba(244, 63, 94, 0.24)";
          ctx.fillRect(px0 + ix, py0 + iy, stepCell, stepCell);
        }
      }
      ctx.strokeStyle = "#334155";
      ctx.strokeRect(px0, py0, pw, ph);

      // Austerity burnout vertical boundary at cost=88
      const burnX = px0 + 0.88 * pw;
      ctx.strokeStyle = "rgba(251, 191, 36, 0.6)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(burnX, py0);
      ctx.lineTo(burnX, py0 + ph);
      ctx.stroke();
      ctx.setLineDash([]);

      // Live crosshair dot at (ritualCost, temptation)
      const dotX = px0 + (ritualCost / 100) * pw;
      const dotY = py0 + (1 - temptation / 100) * ph;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10.5px Inter, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("2D Equilibrium: Cost vs. Temptation", px0, py0 - 10);
      ctx.fillText("Cost C ->", px0 + pw - 52, py0 + ph + 16);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("Green = Goldilocks CREDs · Red = Collapse · Amber = Burnout", gx, H - 10);
    } else {
      // Left: Live 0.1 Hz Interactive Breath Pacer Ring
      const freqHz = breathBpm / 60;
      const phaseAngle = 2 * Math.PI * freqHz * tick;
      const inhaleRatio = 0.5 + 0.5 * Math.sin(phaseAngle - Math.PI / 2);
      const isInhale = Math.cos(phaseAngle - Math.PI / 2) >= 0;

      const bcx = 122;
      const bcy = 148;
      const minR = 28;
      const maxR = 76;
      const curR = minR + inhaleRatio * (maxR - minR);

      ctx.strokeStyle = "rgba(20, 184, 166, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(bcx, bcy, maxR, 0, Math.PI * 2);
      ctx.stroke();

      const grad = ctx.createRadialGradient(bcx, bcy, 6, bcx, bcy, curR);
      grad.addColorStop(0, "rgba(45, 212, 191, 0.55)");
      grad.addColorStop(1, "rgba(20, 184, 166, 0.14)");
      ctx.fillStyle = grad;
      ctx.strokeStyle = "#2dd4bf";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(bcx, bcy, curR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 12px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(isInhale ? "INHALE" : "EXHALE", bcx, bcy + 4);
      ctx.fillStyle = "#5eead4";
      ctx.font = "600 10.5px Inter, system-ui, sans-serif";
      ctx.fillText(`Live Pacer · ${breathBpm.toFixed(1)} bpm (${freqHz.toFixed(2)} Hz)`, bcx, 258);

      // Right: Breath & Cardiac Vagal Coherence + DMN Noise Waveforms
      const padL = 248;
      const padR = 24;
      const gw = W - padL - padR;
      const baseMid = 104;

      ctx.strokeStyle = "rgba(148,163,184,0.16)";
      ctx.beginPath();
      ctx.moveTo(padL, baseMid);
      ctx.lineTo(W - padR, baseMid);
      ctx.stroke();

      ctx.strokeStyle = "#14b8a6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const tSec = (i / 140) * 18;
        const x = padL + (i / 140) * gw;
        const wave = Math.sin(2 * Math.PI * freqHz * tSec - tick * 1.4);
        const y = baseMid - wave * (28 + (result.vagal_coherence / 100) * 26);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const jitterAmp = Math.max(4, (100 - result.dmn_suppression) * 0.46);
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const x = padL + (i / 140) * gw;
        const noise = Math.sin(i * 0.47 + tick * 4.5) * 0.6 + Math.cos(i * 1.13 - tick * 3.1) * 0.4;
        const y = 230 + noise * jitterAmp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.font = "600 11px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#5eead4";
      ctx.textAlign = "left";
      ctx.fillText(`Breath & 0.1 Hz Vagal Tone (${result.breath_hz.toFixed(3)} Hz · ${result.vagal_coherence}% coherent)`, padL, 28);
      ctx.fillStyle = "#fda4af";
      ctx.fillText(`Default Mode Network Self-Chatter (${result.dmn_suppression}% quieted)`, padL, 192);
    }
  }, [result, mode, tick, couplingK, breathBpm, ritualCost, temptation]);

  return (
    <div className="space-y-4" data-religion-mindtech-lab="true">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-500/30 bg-slate-900/80 p-4">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("synchrony")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "synchrony" ? "bg-teal-500/20 text-teal-200" : "text-slate-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Kuramoto Ritual &amp; Free-Riders
          </button>
          <button
            type="button"
            onClick={() => setMode("mindtech")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "mindtech" ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400 hover:text-white"
            }`}
          >
            <Brain className="h-3.5 w-3.5" />
            Contemplative Mind-Tech
          </button>
        </div>

        {mode === "mindtech" && (
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPracticePreset(p.id)}
                className={`rounded-xl border px-2.5 py-1 text-xs font-semibold transition ${
                  practicePreset === p.id
                    ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-100"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-[#070b14] p-3 lg:col-span-7 flex items-center">
          <canvas
            ref={canvasRef}
            className="cw-touch-canvas mx-auto block h-auto w-full max-w-[740px] rounded-xl"
            style={{ aspectRatio: "740 / 310" }}
          />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 text-xs">
            {mode === "synchrony" ? (
              <>
                <div className="text-sm font-bold text-white">Collective Rhythm &amp; Free-Rider Screening Levers</div>
                <label className="block text-slate-300">
                  Rhythmic Coupling K (Chant / Shared Ritual): <span className="font-mono font-bold text-cyan-300">{couplingK.toFixed(2)}</span>
                  <input type="range" min={0} max={3.5} step={0.1} value={couplingK} onChange={(e) => setCouplingK(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" />
                </label>
                <label className="block text-slate-300">
                  Observable Ritual Cost C (Diet / Time / Dress): <span className="font-mono font-bold text-amber-300">{ritualCost}</span>
                  <input type="range" min={5} max={98} step={1} value={ritualCost} onChange={(e) => setRitualCost(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
                </label>
                <label className="block text-slate-300">
                  Free-Rider Defection Temptation: <span className="font-mono font-bold text-rose-300">{temptation}</span>
                  <input type="range" min={10} max={95} step={1} value={temptation} onChange={(e) => setTemptation(Number(e.target.value))} className="mt-1 w-full accent-rose-400" />
                </label>
              </>
            ) : (
              <>
                <div className="text-sm font-bold text-white">Breath Cadence &amp; Attentional Calibration</div>
                <label className="block text-slate-300">
                  Respiration Cadence (6.0 bpm = 0.1 Hz Vagal Peak): <span className="font-mono font-bold text-teal-300">{breathBpm.toFixed(1)} bpm</span>
                  <input type="range" min={4} max={16} step={0.5} value={breathBpm} onChange={(e) => setBreathBpm(Number(e.target.value))} className="mt-1 w-full accent-teal-400" />
                </label>
                <label className="block text-slate-300">
                  Attentional Anchor Stability (%): <span className="font-mono font-bold text-cyan-300">{anchor}%</span>
                  <input type="range" min={10} max={100} step={2} value={anchor} onChange={(e) => setAnchor(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" />
                </label>
                {result && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-300">
                    <div className="font-bold text-cyan-300">{result.preset_info.tradition}</div>
                    <div className="mt-0.5">{result.preset_info.mechanism}</div>
                  </div>
                )}
              </>
            )}
          </div>

          {result && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">
                    {mode === "synchrony" ? "Kuramoto R" : "Vagal Coherence"}
                  </div>
                  <div className="text-lg font-bold font-mono text-cyan-300">
                    {mode === "synchrony" ? result.final_synchrony_r.toFixed(2) : `${result.vagal_coherence}%`}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">
                    {mode === "synchrony" ? "Trust Stability" : "DMN Quieting"}
                  </div>
                  <div className="text-lg font-bold font-mono text-emerald-300">
                    {mode === "synchrony" ? `${result.cooperation_stability}%` : `${result.dmn_suppression}%`}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Clarity Index</div>
                  <div className="text-lg font-bold font-mono text-amber-300">{result.cognitive_clarity}%</div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <Activity className="h-3.5 w-3.5 text-teal-400" />
                  <span>{mode === "synchrony" ? result.cooperation_regime : result.preset_info.name}</span>
                </div>
                <p className="text-slate-300 leading-relaxed">{result.insight}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
