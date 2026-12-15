import { useCallback, useEffect, useState } from "react";
import { Flame, Gauge, Thermometer } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { PchemStatMechResult } from "../../../core/types";

const MOLECULES = [
  { id: "h2", label: "H₂ (light, high Θ_v)" },
  { id: "n2", label: "N₂ (stiff triple bond)" },
  { id: "co2", label: "CO₂ (soft bends)" },
  { id: "h2o", label: "H₂O (nonlinear top)" },
  { id: "ch4", label: "CH₄ (Td, 9 modes)" },
];

export function StatMechLab({
  initialMoleculeId = "n2",
  initialTempK = 300,
}: {
  initialMoleculeId?: string;
  initialTempK?: number;
}) {
  const [moleculeId, setMoleculeId] = useState(initialMoleculeId);
  const [tempK, setTempK] = useState(initialTempK);
  const [pressureAtm, setPressureAtm] = useState(1.0);
  const [dhKj, setDhKj] = useState(65);
  const [dsJ, setDsJ] = useState(-45);
  const [result, setResult] = useState<PchemStatMechResult | null>(null);

  useEffect(() => {
    setMoleculeId(initialMoleculeId);
  }, [initialMoleculeId]);

  useEffect(() => {
    setTempK(initialTempK);
  }, [initialTempK]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzePchemStatMech({
      molecule_id: moleculeId,
      temp_k: tempK,
      pressure_atm: pressureAtm,
      activation_dh_kj: dhKj,
      activation_ds_j: dsJ,
    });
    setResult(res);
  }, [moleculeId, tempK, pressureAtm, dhKj, dsJ]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  const curve = result?.cv_curve || [];
  const maxCv = Math.max(4.5, result?.classical_limit_r || 4.5, ...curve.map((c) => c.cv_over_r));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
              Canonical Ensemble Molecule
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {MOLECULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMoleculeId(m.id)}
                  className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    moleculeId === m.id
                      ? "border-orange-400 bg-orange-500/20 text-orange-100"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-800 pt-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <Thermometer className="h-3.5 w-3.5 text-orange-400" />
                  Temperature T
                </span>
                <span className="font-mono font-bold text-orange-300">{tempK} K</span>
              </div>
              <input
                type="range"
                min={50}
                max={2500}
                step={25}
                value={tempK}
                onChange={(e) => setTempK(Number(e.target.value))}
                className="w-full accent-orange-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <Gauge className="h-3.5 w-3.5 text-cyan-400" />
                  Pressure P
                </span>
                <span className="font-mono font-bold text-cyan-300">{pressureAtm.toFixed(1)} atm</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={10.0}
                step={0.2}
                value={pressureAtm}
                onChange={(e) => setPressureAtm(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-800 pt-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Flame className="h-3.5 w-3.5" />
              Eyring Transition State Barrier (at {tempK} K)
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>ΔH‡ (kJ/mol)</span>
                  <span className="font-mono text-emerald-300">{dhKj}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={140}
                  step={5}
                  value={dhKj}
                  onChange={(e) => setDhKj(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>ΔS‡ (J/mol·K)</span>
                  <span className="font-mono text-amber-300">{dsJ}</span>
                </div>
                <input
                  type="range"
                  min={-120}
                  max={50}
                  step={5}
                  value={dsJ}
                  onChange={(e) => setDsJ(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
            </div>
          </div>

          {result && (
            <IntuitionCallout title={`${result.molecule_name} Physical Meaning`}>
              {result.intuition}
            </IntuitionCallout>
          )}
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
          {result && (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Cv / R (Actual / Limit)</div>
                  <div className="font-mono text-base font-bold text-orange-300">
                    {result.cv_total_r} / {result.classical_limit_r}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">q_rot · q_vib</div>
                  <div className="font-mono text-sm font-bold text-cyan-300">
                    {result.q_rot} · {result.q_vib}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Entropy S°</div>
                  <div className="font-mono text-base font-bold text-amber-300">
                    {result.entropy_j_mol_k} J/K
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">k_Eyring</div>
                  <div className="font-mono text-sm font-bold text-emerald-300">
                    {result.k_eyring_sci}
                  </div>
                </div>
              </div>

              {/* Heat Capacity Freeze-Out SVG */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Quantum Heat-Capacity Freeze-Out: Cv/R vs Temperature (K)</span>
                  <span className="font-mono text-orange-300">
                    Trans {result.cv_trans_r} · Rot {result.cv_rot_r} · Vib {result.cv_vib_r}
                  </span>
                </div>
                <svg viewBox="0 0 420 175" className="w-full h-44">
                  <line x1={38} y1={16} x2={38} y2={148} stroke="#475569" strokeWidth={1.2} />
                  <line x1={38} y1={148} x2={402} y2={148} stroke="#475569" strokeWidth={1.2} />
                  {curve.length > 1 && (() => {
                    const px = (tk: number) => 38 + ((tk - 50) / 2450) * 364;
                    const py = (cv: number) => 148 - (cv / maxCv) * 126;
                    const pActual = curve.map((c, i) => `${i === 0 ? "M" : "L"} ${px(c.temp_k).toFixed(1)} ${py(c.cv_over_r).toFixed(1)}`).join(" ");
                    const pNoVib = curve.map((c, i) => `${i === 0 ? "M" : "L"} ${px(c.temp_k).toFixed(1)} ${py(c.cv_no_vib).toFixed(1)}`).join(" ");
                    const yLimit = py(result.classical_limit_r);
                    return (
                      <>
                        <line x1={38} y1={yLimit} x2={402} y2={yLimit} stroke="#64748b" strokeDasharray="4 4" strokeWidth={1} />
                        <text x={400} y={yLimit - 4} textAnchor="end" fill="#94a3b8" fontSize={9}>
                          Classical {result.classical_limit_r} R
                        </text>
                        <path d={pNoVib} fill="none" stroke="#38bdf8" strokeDasharray="3 3" strokeWidth={1.8} />
                        <path d={pActual} fill="none" stroke="#fb923c" strokeWidth={2.8} />
                        <circle cx={px(result.temp_k)} cy={py(result.cv_total_r)} r={5} fill="#fbbf24" stroke="#0f172a" strokeWidth={1.5} />
                        <text x={38} y={165} fill="#94a3b8" fontSize={9}>50 K</text>
                        <text x={402} y={165} textAnchor="end" fill="#94a3b8" fontSize={9}>2500 K</text>
                      </>
                    );
                  })()}
                </svg>
              </div>

              {/* Vibrational Level Boltzmann Populations */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Lowest Vibrational Mode (Θ_v = {result.lowest_theta_vib} K) Boltzmann Populations</span>
                  <span className="font-mono text-emerald-300">ΔG‡ = {result.activation_dg_kj} kJ/mol</span>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {result.vib_populations.map((vp) => (
                    <div key={vp.v} className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                      <div className="font-mono text-[10px] text-slate-400">v = {vp.v}</div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full bg-orange-400" style={{ width: `${Math.min(100, vp.pct)}%` }} />
                      </div>
                      <div className="mt-1 font-mono text-xs font-bold text-white">{vp.pct}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
