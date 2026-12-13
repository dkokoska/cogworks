import { useCallback, useEffect, useState } from "react";
import { Activity, Zap } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { EmCircuitResult } from "../../../core/types";

export function CircuitFaradayLab({ initialMode }: { initialMode?: "circuit_rc" | "faraday" }) {
  const { learningMode } = useLearningMode();
  const [mode, setMode] = useState<"circuit_rc" | "faraday">(initialMode || "circuit_rc");

  const [voltageV, setVoltageV] = useState(12);
  const [r1Ohm, setR1Ohm] = useState(10);
  const [r2Ohm, setR2Ohm] = useState(20);
  const [topology, setTopology] = useState<"series" | "parallel">("series");
  const [capUf, setCapUf] = useState(470);
  const [indMh, setIndMh] = useState(50);
  const [freqHz, setFreqHz] = useState(60);

  const [bTesla, setBTesla] = useState(0.75);
  const [coilTurns, setCoilTurns] = useState(80);
  const [rpm, setRpm] = useState(1500);

  const [result, setResult] = useState<EmCircuitResult | null>(null);

  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzeEmCircuit({
      mode,
      voltage_v: voltageV,
      r1_ohm: r1Ohm,
      r2_ohm: r2Ohm,
      topology,
      capacitance_uf: capUf,
      inductance_mh: indMh,
      freq_hz: freqHz,
      b_tesla: bTesla,
      coil_turns: coilTurns,
      rpm,
    });
    setResult(res);
  }, [mode, voltageV, r1Ohm, r2Ohm, topology, capUf, indMh, freqHz, bTesla, coilTurns, rpm]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Play Lab 2 · Circuits, RC &amp; Faraday AC</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">RC Exponential Timing, RLC Resonance &amp; Spinning Coil EMF</h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("circuit_rc")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                mode === "circuit_rc" ? "border-emerald-400/60 bg-emerald-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
              }`}
            >
              <Zap className="h-3.5 w-3.5" /> RC Timing &amp; RLC Resonance
            </button>
            <button
              type="button"
              onClick={() => setMode("faraday")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                mode === "faraday" ? "border-amber-400/60 bg-amber-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
              }`}
            >
              <Activity className="h-3.5 w-3.5" /> Faraday AC Generator
            </button>
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            {mode === "circuit_rc"
              ? "In 1 time constant τ = R_eq × C, a capacitor charges 63.2%. Tune Driving Frequency Hz near Resonant Frequency f₀ to watch X_L and X_C cancel!"
              : "Notice AC Generator EMF leads Magnetic Flux Φ by 90°: EMF hits zero right at peak flux and surges brightest when Φ crosses zero steepest."}
          </div>
        )}
      </div>

      {mode === "circuit_rc" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            <div className="flex gap-2">
              {(["series", "parallel"] as const).map((top) => (
                <button
                  key={top}
                  type="button"
                  onClick={() => setTopology(top)}
                  className={`flex-1 rounded-xl border py-1.5 text-xs font-semibold capitalize ${
                    topology === top ? "border-emerald-400/60 bg-emerald-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                  }`}
                >
                  {top} R₁ / R₂
                </button>
              ))}
            </div>
            {[
              ["Source Voltage (V)", voltageV, setVoltageV, 3, 48, 1],
              ["Resistor R₁ (Ω)", r1Ohm, setR1Ohm, 1, 100, 1],
              ["Resistor R₂ (Ω)", r2Ohm, setR2Ohm, 1, 100, 1],
              ["Capacitance C (μF)", capUf, setCapUf, 50, 2000, 10],
              ["Inductance L (mH)", indMh, setIndMh, 5, 250, 5],
              ["AC Drive Freq (Hz)", freqHz, setFreqHz, 5, 250, 1],
            ].map(([label, val, setter, min, max, step]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-emerald-300">{val as number}</span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>
            ))}
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
            {result?.mode === "circuit_rc" && (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">R_eq / I_DC</div>
                    <div className="mt-0.5 font-mono font-bold text-white">{result.r_eq_ohm} Ω / {result.i_dc_a} A</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">Time Constant τ</div>
                    <div className="mt-0.5 font-mono font-bold text-emerald-300">{result.tau_ms} ms</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">RLC Resonance f₀</div>
                    <div className="mt-0.5 font-mono font-bold text-cyan-300">{result.rlc_resonant_hz} Hz</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-slate-400">AC Impedance Z</div>
                    <div className="mt-0.5 font-mono font-bold text-amber-300">{result.rlc_impedance_ohm} Ω</div>
                  </div>
                </div>

                {result.rc_curve && (
                  <svg viewBox="0 0 640 220" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
                    <line x1={55} y1={180} x2={610} y2={180} stroke="#334155" />
                    <polyline
                      fill="none"
                      stroke="#10b981"
                      strokeWidth={3}
                      points={result.rc_curve
                        .map((p, i) => `${55 + (i / 20) * 545},${180 - (p.vc_v / Math.max(1, voltageV)) * 140}`)
                        .join(" ")}
                    />
                    <circle cx={55 + (1.0 / 5.0) * 545} cy={180 - 0.632 * 140} r={5} fill="#fbbf24" />
                    <text x={55 + (1.0 / 5.0) * 545 + 10} y={180 - 0.632 * 140} fill="#fde047" fontSize={10}>
                      1τ = 63.2% ({(voltageV * 0.632).toFixed(1)} V)
                    </text>
                  </svg>
                )}
                <p className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">{result.intuition}</p>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            {[
              ["Magnetic Field B (T)", bTesla, setBTesla, 0.1, 2.5, 0.05],
              ["Coil Windings N", coilTurns, setCoilTurns, 10, 250, 10],
              ["Spin Speed (RPM)", rpm, setRpm, 100, 3600, 100],
            ].map(([label, val, setter, min, max, step]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-amber-300">{val as number}</span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
            ))}
            {result?.mode === "faraday" && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between"><span className="text-slate-400">Peak EMF / RMS:</span><strong className="text-amber-300">{result.peak_emf_v} V / {result.rms_emf_v} V</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">AC Frequency:</span><strong className="text-sky-300">{result.freq_hz} Hz</strong></div>
                <p className="border-t border-slate-800 pt-2 text-slate-300">{result.intuition}</p>
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
            <div className="mb-2 text-xs font-bold text-slate-200">Magnetic Flux Φ(t) [Sky] vs. Induced Faraday Voltage EMF(t) [Amber]</div>
            {result?.mode === "faraday" && result.waveform && (
              <svg viewBox="0 0 640 240" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
                <line x1={40} y1={120} x2={610} y2={120} stroke="#334155" strokeDasharray="3 3" />
                <polyline
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  points={result.waveform
                    .map((w, i) => `${45 + (i / 24) * 560},${120 - (w.flux_wb / Math.max(1e-4, result.peak_flux_wb || 1)) * 85}`)
                    .join(" ")}
                />
                <polyline
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  points={result.waveform
                    .map((w, i) => `${45 + (i / 24) * 560},${120 - (w.emf_v / Math.max(1e-4, result.peak_emf_v || 1)) * 85}`)
                    .join(" ")}
                />
              </svg>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
