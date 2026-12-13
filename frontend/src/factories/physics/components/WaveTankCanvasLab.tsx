import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function WaveTankCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { simSpeed } = useLearningMode();

  const [mode, setMode] = useState<"superposition" | "harmonics">("superposition");
  const [freq1, setFreq1] = useState(2.4);
  const [freq2, setFreq2] = useState(2.4);
  const [phaseDeg, setPhaseDeg] = useState(0);
  const [harmonicN, setHarmonicN] = useState(1);
  const [playing, setPlaying] = useState(true);
  const timeRef = useRef(0);

  const [seen, setSeen] = useState({ cancel: false, beats: false, harmonic3: false });

  const beatHz = useMemo(() => Math.abs(freq1 - freq2), [freq1, freq2]);
  const constructivePct = useMemo(() => Math.round(Math.abs(Math.cos((phaseDeg * Math.PI) / 360)) * 100), [phaseDeg]);

  useEffect(() => {
    if (mode === "superposition" && Math.abs(freq1 - freq2) < 0.05 && Math.abs(phaseDeg - 180) <= 10) {
      setSeen((s) => (s.cancel ? s : { ...s, cancel: true }));
    }
  }, [mode, freq1, freq2, phaseDeg]);

  useEffect(() => {
    if (mode === "superposition" && beatHz >= 0.25) {
      setSeen((s) => (s.beats ? s : { ...s, beats: true }));
    }
  }, [mode, beatHz]);

  useEffect(() => {
    if (mode === "harmonics" && harmonicN >= 3) {
      setSeen((s) => (s.harmonic3 ? s : { ...s, harmonic3: true }));
    }
  }, [mode, harmonicN]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playing) timeRef.current += dt * simSpeed;

      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        const t = timeRef.current;
        ctx.fillStyle = "#060b16";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        const padX = 48;
        const spanW = CANVAS_W - padX * 2;
        const phaseRad = (phaseDeg * Math.PI) / 180;

        // Center axes
        ctx.strokeStyle = "#172033";
        ctx.lineWidth = 1;
        for (const y of mode === "superposition" ? [105, 305] : [210]) {
          ctx.beginPath();
          ctx.moveTo(padX, y);
          ctx.lineTo(CANVAS_W - padX, y);
          ctx.stroke();
        }

        if (mode === "superposition") {
          ctx.fillStyle = "#94a3b8";
          ctx.font = "bold 11px Inter, sans-serif";
          ctx.fillText("INDIVIDUAL WAVES (A = cyan, B = rose)", padX, 24);
          ctx.fillText("LINEAR SUPERPOSITION SUM (A + B)", padX, 214);

          const samples = 240;
          // Wave A
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const u = i / samples;
            const px = padX + u * spanW;
            const y = Math.sin(u * freq1 * Math.PI * 2 - t * 2.5);
            const py = 105 - y * 44;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Wave B
          ctx.strokeStyle = "#fb7185";
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const u = i / samples;
            const px = padX + u * spanW;
            const y = Math.sin(u * freq2 * Math.PI * 2 - t * 2.5 + phaseRad);
            const py = 105 - y * 44;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Superposition Sum A + B
          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const u = i / samples;
            const px = padX + u * spanW;
            const y1 = Math.sin(u * freq1 * Math.PI * 2 - t * 2.5);
            const y2 = Math.sin(u * freq2 * Math.PI * 2 - t * 2.5 + phaseRad);
            const py = 305 - (y1 + y2) * 38;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        } else {
          const midY = 210;
          ctx.fillStyle = "#94a3b8";
          ctx.font = "bold 11px Inter, sans-serif";
          ctx.fillText(`STANDING STRING HARMONIC n = ${harmonicN}  (${harmonicN + 1} motionless nodes · ${harmonicN} antinodes)`, padX, 28);

          // Ghost envelope
          ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
          ctx.lineWidth = 1.4;
          for (const sign of [1, -1]) {
            ctx.beginPath();
            for (let i = 0; i <= 220; i++) {
              const u = i / 220;
              const px = padX + u * spanW;
              const env = Math.sin(harmonicN * Math.PI * u) * 115 * sign;
              if (i === 0) ctx.moveTo(px, midY - env);
              else ctx.lineTo(px, midY - env);
            }
            ctx.stroke();
          }

          // Live oscillating string
          const osc = Math.cos(t * (2.6 + harmonicN * 0.9));
          ctx.strokeStyle = "#06b6d4";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          for (let i = 0; i <= 220; i++) {
            const u = i / 220;
            const px = padX + u * spanW;
            const y = Math.sin(harmonicN * Math.PI * u) * osc * 115;
            if (i === 0) ctx.moveTo(px, midY - y);
            else ctx.lineTo(px, midY - y);
          }
          ctx.stroke();

          // Stationary Node dots
          for (let k = 0; k <= harmonicN; k++) {
            const nx = padX + (k / harmonicN) * spanW;
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(nx, midY, 5.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [mode, freq1, freq2, phaseDeg, harmonicN, playing, simSpeed]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "wave-cancel",
      title: "Create 180° Destructive Silence",
      hint: "Keep f₁ == f₂ and set Phase Offset to 180° to cancel A + B completely flat.",
      achieved: seen.cancel,
    },
    {
      id: "wave-beats",
      title: "Hear/See Acoustic Beats",
      hint: "Offset f₂ slightly from f₁ (e.g., Acoustic Beats preset) to form periodic pulsing envelopes.",
      achieved: seen.beats,
    },
    {
      id: "wave-harmonics",
      title: "Inspect Higher Harmonic Nodes (n ≥ 3)",
      hint: "Switch to Standing Harmonics and step up to n = 3+ to count stationary yellow nodes.",
      achieved: seen.harmonic3,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Wave Superposition &amp; Guitar String Harmonics</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Shift wave phase to cancel signals out completely, tune beats, or count standing nodes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
              <button
                onClick={() => setMode("superposition")}
                className={`rounded-lg px-3 py-1 font-semibold transition ${
                  mode === "superposition" ? "bg-cyan-500/25 text-cyan-200" : "text-slate-400 hover:text-white"
                }`}
              >
                Superposition &amp; Beats
              </button>
              <button
                onClick={() => setMode("harmonics")}
                className={`rounded-lg px-3 py-1 font-semibold transition ${
                  mode === "harmonics" ? "bg-cyan-500/25 text-cyan-200" : "text-slate-400 hover:text-white"
                }`}
              >
                Standing Harmonics
              </button>
            </div>
            <SimSpeedPill />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              className="w-full rounded-xl border border-slate-800 bg-[#060b16]"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">
                  {mode === "superposition" ? "Constructive Match" : "Harmonic Mode"}
                </div>
                <div className="font-mono text-lg font-bold text-cyan-300">
                  {mode === "superposition" ? `${constructivePct}%` : `n = ${harmonicN}`}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">
                  {mode === "superposition" ? "Beat Rate |f₁−f₂|" : "Motionless Nodes"}
                </div>
                <div className="font-mono text-lg font-bold text-yellow-300">
                  {mode === "superposition" ? `${beatHz.toFixed(2)} Hz` : `${harmonicN + 1}`}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              {mode === "superposition" ? (
                <>
                  <div>
                    <div className="mb-1 flex justify-between text-slate-300">
                      <span>Wave A Frequency</span>
                      <span className="font-mono text-sky-300">{freq1.toFixed(1)} Hz</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={6}
                      step={0.1}
                      value={freq1}
                      onChange={(e) => setFreq1(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-slate-300">
                      <span>Wave B Frequency</span>
                      <span className="font-mono text-rose-300">{freq2.toFixed(1)} Hz</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={6}
                      step={0.1}
                      value={freq2}
                      onChange={(e) => setFreq2(Number(e.target.value))}
                      className="w-full accent-rose-400"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-slate-300">
                      <span>Phase Offset (Δφ)</span>
                      <span className="font-mono text-cyan-300">{phaseDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={5}
                      value={phaseDeg}
                      onChange={(e) => setPhaseDeg(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      onClick={() => { setFreq1(2.4); setFreq2(2.4); setPhaseDeg(0); }}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-500/50"
                    >
                      Constructive 0°
                    </button>
                    <button
                      onClick={() => { setFreq1(2.4); setFreq2(2.4); setPhaseDeg(180); }}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-rose-500/50"
                    >
                      Cancel 180°
                    </button>
                    <button
                      onClick={() => { setFreq1(3.0); setFreq2(3.5); setPhaseDeg(0); }}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-yellow-500/50"
                    >
                      Acoustic Beats
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => setHarmonicN(n)}
                        className={`rounded-lg border px-3 py-1.5 font-mono font-bold transition ${
                          harmonicN === n
                            ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                            : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                        }`}
                      >
                        n={n}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Frequency multiplies proportionally `f_n = n · f₁`. Quantized pinned ends prevent intermediate fractional frequencies!
                  </p>
                </>
              )}

              <button
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-2 font-bold text-slate-950 hover:bg-cyan-400"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? "Pause Motion" : "Resume Motion"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="physics"
        factoryName="Classical Physics & Thermodynamics"
        accentColor="#06b6d4"
        tabId="waves-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Quantum Mechanics: Standing Electron Orbitals & Interference",
            factoryId: "quantum",
            tab: "double-slit",
            note: "Standing wave boundaries & 180° phase cancellation are literally how quantum interference works!",
          },
        ]}
      />
    </div>
  );
}
