import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Zap } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import { useNavigation } from "../../../core/navigation";
import type { PhysicsEmBasicsResult } from "../../../core/types";

export function PhysicsEmLab() {
  const { learningMode } = useLearningMode();
  const { launchFactory } = useNavigation();
  const [voltageV, setVoltageV] = useState(12);
  const [r1Ohm, setR1Ohm] = useState(4);
  const [r2Ohm, setR2Ohm] = useState(8);
  const [circuitMode, setCircuitMode] = useState<"series" | "parallel">("series");
  const [bTesla, setBTesla] = useState(0.8);
  const [rpm, setRpm] = useState(1200);
  const [result, setResult] = useState<PhysicsEmBasicsResult | null>(null);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzePhysicsEm({
      voltage_v: voltageV,
      r1_ohm: r1Ohm,
      r2_ohm: r2Ohm,
      circuit_mode: circuitMode,
      b_tesla: bTesla,
      coil_speed_rpm: rpm,
    });
    setResult(res);
  }, [voltageV, r1Ohm, r2Ohm, circuitMode, bTesla, rpm]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">Unit 6 Workbench · Circuits &amp; Faraday Induction</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Ohm&apos;s Law Loops &amp; Generator EMF</h2>
          </div>
          <button
            type="button"
            onClick={() => launchFactory("em")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/50 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
          >
            Open Full Electromagnetism &amp; Optics Studio <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            Voltage acts like electrical elevation driving current I = V / R_eq. Stationary magnets induce 0 V—spinning the coil continuously sweeps magnetic flux to generate alternating voltage.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5">
          <div className="flex gap-2">
            {(["series", "parallel"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCircuitMode(m)}
                className={`flex-1 rounded-xl border py-2 text-xs font-semibold capitalize ${
                  circuitMode === m ? "border-purple-400/60 bg-purple-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                {m} Loop
              </button>
            ))}
          </div>
          {[
            ["Battery Voltage (V)", voltageV, setVoltageV, 3, 48, 1],
            ["Resistor R₁ (Ω)", r1Ohm, setR1Ohm, 1, 40, 1],
            ["Resistor R₂ (Ω)", r2Ohm, setR2Ohm, 1, 40, 1],
            ["Magnetic Field B (T)", bTesla, setBTesla, 0.1, 2.5, 0.1],
            ["Coil Spin Speed (RPM)", rpm, setRpm, 0, 3600, 100],
          ].map(([label, val, setter, min, max, step]) => (
            <div key={label as string} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-200">{label as string}</span>
                <span className="font-mono text-purple-300">{val as number}</span>
              </div>
              <input
                type="range"
                min={min as number}
                max={max as number}
                step={step as number}
                value={val as number}
                onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </div>
          ))}
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
          {result && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-slate-400">Equivalent R_eq</div>
                  <div className="mt-0.5 font-mono font-bold text-white">{result.r_eq_ohm} Ω</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-slate-400">Total Current I</div>
                  <div className="mt-0.5 font-mono font-bold text-cyan-300">{result.i_total_a} A</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-slate-400">Thermal Power IV</div>
                  <div className="mt-0.5 font-mono font-bold text-amber-300">{result.power_w} W</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-slate-400">Faraday Peak EMF</div>
                  <div className="mt-0.5 font-mono font-bold text-purple-300">{result.peak_emf_v} V</div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-white">
                  <Zap className="h-4 w-4 text-yellow-400" />
                  <span>Branch Currents: I₁ = {result.i1_a} A, I₂ = {result.i2_a} A</span>
                </div>
                <p className="text-slate-300">{result.intuition}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
