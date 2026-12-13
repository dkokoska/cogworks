import { useCallback, useEffect, useState } from "react";
import { Magnet } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { EmFieldResult } from "../../../core/types";

export function ElectricFieldLab({ initialPreset }: { initialPreset?: "dipole" | "like_repel" | "custom" }) {
  const { learningMode } = useLearningMode();
  const [preset, setPreset] = useState<"dipole" | "like_repel" | "custom">(initialPreset || "dipole");
  const [q1Uc, setQ1Uc] = useState(4.0);
  const [q2Uc, setQ2Uc] = useState(-4.0);
  const [sepM, setSepM] = useState(4.0);
  const [testX, setTestX] = useState(0.0);
  const [testY, setTestY] = useState(1.5);
  const [result, setResult] = useState<EmFieldResult | null>(null);

  useEffect(() => {
    if (initialPreset) {
      setPreset(initialPreset);
      if (initialPreset === "dipole") {
        setQ1Uc(4.0);
        setQ2Uc(-4.0);
      } else if (initialPreset === "like_repel") {
        setQ1Uc(4.0);
        setQ2Uc(4.0);
      }
    }
  }, [initialPreset]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzeEmField({
      preset,
      q1_uc: q1Uc,
      q2_uc: q2Uc,
      separation_m: sepM,
      test_x: testX,
      test_y: testY,
    });
    setResult(res);
  }, [preset, q1Uc, q2Uc, sepM, testX, testY]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  const mapX = (x: number) => 310 + x * 58;
  const mapY = (y: number) => 170 - y * 48;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">Play Lab 1 · Electrostatics &amp; Gauss&apos;s Law</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">2D Coulomb Vector Field &amp; Enclosed Flux Sandbox</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["dipole", "Dipole (+ / −)"],
                ["like_repel", "Like Charges (+ / +)"],
                ["custom", "Unbalanced / Custom"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setPreset(id);
                  if (id === "dipole") {
                    setQ1Uc(4);
                    setQ2Uc(-4);
                  } else if (id === "like_repel") {
                    setQ1Uc(4);
                    setQ2Uc(4);
                  }
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  preset === id ? "border-sky-400/60 bg-sky-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            Positive charges (+q) radiate electric field arrows outward; negative charges (−q) act as sinks. Compare where vector field E cancels to zero against scalar Voltage V!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
          {[
            ["Charge q₁ (μC)", q1Uc, (v: number) => { setPreset("custom"); setQ1Uc(v); }, -8, 8, 0.5],
            ["Charge q₂ (μC)", q2Uc, (v: number) => { setPreset("custom"); setQ2Uc(v); }, -8, 8, 0.5],
            ["Separation Distance (m)", sepM, setSepM, 1.5, 7.5, 0.5],
            ["Test Probe X (m)", testX, setTestX, -4, 4, 0.5],
            ["Test Probe Y (m)", testY, setTestY, -2.5, 2.5, 0.5],
          ].map(([label, val, setter, min, max, step]) => (
            <div key={label as string} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-200">{label as string}</span>
                <span className="font-mono text-sky-300">{val as number}</span>
              </div>
              <input
                type="range"
                min={min as number}
                max={max as number}
                step={step as number}
                value={val as number}
                onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>
          ))}

          {result && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-white">
                <Magnet className="h-4 w-4 text-sky-400" />
                <span>Gauss Flux Φ_E: {result.gauss_flux_nm2_c.toLocaleString()} N·m²/C</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Probe |E| Field:</span>
                <strong className="font-mono text-cyan-300">{result.test_probe.e_mag} N/C</strong>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Probe Potential V:</span>
                <strong className="font-mono text-amber-300">{result.test_probe.potential_v} V</strong>
              </div>
              <p className="border-t border-slate-800 pt-2 text-slate-300">{result.intuition}</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
          <div className="mb-2 text-xs font-bold text-slate-200">2D Electrostatic Vector Field Grid &amp; Test Charge Probe (Amber)</div>
          {result && (
            <svg viewBox="0 0 620 340" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
              <ellipse cx={310} cy={170} rx={245} ry={135} fill="none" stroke="#1e293b" strokeDasharray="5 5" strokeWidth={1.5} />
              <text x={310} y={24} textAnchor="middle" fill="#64748b" fontSize={10}>Gaussian Enclosing Boundary (Q_enc = {result.net_charge_uc} μC)</text>

              {result.grid.map((pt, i) => {
                const px = mapX(pt.x);
                const py = mapY(pt.y);
                const dx = pt.ux * 22;
                const dy = -pt.uy * 22;
                return (
                  <g key={i}>
                    <line x1={px} y1={py} x2={px + dx} y2={py + dy} stroke="#38bdf8" strokeWidth={1.6} opacity={0.75} />
                    <circle cx={px + dx} cy={py + dy} r={2} fill="#bae6fd" opacity={0.85} />
                  </g>
                );
              })}

              {result.charges.map((ch) => {
                const cx = mapX(ch.x);
                const cy = mapY(ch.y);
                const pos = ch.q_uc >= 0;
                return (
                  <g key={ch.id}>
                    <circle cx={cx} cy={cy} r={16} fill={pos ? "#be123c" : "#1d4ed8"} stroke="#f8fafc" strokeWidth={2} />
                    <text x={cx} y={cy + 4} textAnchor="middle" fill="#ffffff" fontSize={11} fontWeight="bold">
                      {ch.q_uc >= 0 ? `+${ch.q_uc}` : ch.q_uc}
                    </text>
                  </g>
                );
              })}

              <g>
                <circle cx={mapX(result.test_probe.x)} cy={mapY(result.test_probe.y)} r={8} fill="#f59e0b" stroke="#ffffff" strokeWidth={2} />
                <text x={mapX(result.test_probe.x)} y={mapY(result.test_probe.y) - 12} textAnchor="middle" fill="#fde047" fontSize={10} fontWeight="bold">
                  Probe ({result.test_probe.potential_v} V)
                </text>
              </g>
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
