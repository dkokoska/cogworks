import { useEffect, useMemo, useState } from "react";
import { Cpu } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { QcompCircuitResult, QcompCurriculum } from "../../../core/types";
import { evaluateCircuitEntanglement, type QcompCircuitMode } from "../qcompMath";

export function QuantumCircuitLab({
  presets,
  initialPreset,
}: {
  presets: QcompCurriculum["circuit_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "bell_phi_plus");
  const [mode, setMode] = useState<QcompCircuitMode>(matched?.mode || "bell_phi_plus");
  const [ryThetaDeg, setRyThetaDeg] = useState(matched?.ry_theta_deg ?? 90);
  const [applyCnot, setApplyCnot] = useState(matched?.apply_cnot ?? true);
  const [applyZFlip, setApplyZFlip] = useState(matched?.apply_z_flip ?? false);
  const [applyH2, setApplyH2] = useState(matched?.apply_h2 ?? false);
  const [backendEval, setBackendEval] = useState<QcompCircuitResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setRyThetaDeg(p.ry_theta_deg);
    setApplyCnot(p.apply_cnot);
    setApplyZFlip(p.apply_z_flip);
    setApplyH2(p.apply_h2);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateQcompCircuit({
        mode,
        ry_theta_deg: ryThetaDeg,
        apply_cnot: applyCnot,
        apply_z_flip: applyZFlip,
        apply_h2: applyH2,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, ryThetaDeg, applyCnot, applyZFlip, applyH2]);

  const localRes = useMemo(
    () => evaluateCircuitEntanglement({ mode, ryThetaDeg, applyCnot, applyZFlip, applyH2 }),
    [mode, ryThetaDeg, applyCnot, applyZFlip, applyH2]
  );

  const ebits = backendEval?.entanglement_ebits ?? localRes.entanglementEbits;
  const chsh = backendEval?.chsh_score ?? localRes.chshScore;
  const violates = backendEval?.violates_bell ?? localRes.violatesBell;
  const basis = backendEval?.basis_states ?? localRes.basisStates;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setRyThetaDeg(p.ry_theta_deg);
    setApplyCnot(p.apply_cnot);
    setApplyZFlip(p.apply_z_flip);
    setApplyH2(p.apply_h2);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
            Play Lab 1 · Quantum Circuit Entanglement &amp; CHSH Nonlocality
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Sweep R_y(θ) superposition &amp; toggle CNOT coupling to push Bell CHSH score straight past classical 2.0 up to 2.828!
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                presetId === p.id
                  ? "border-teal-400 bg-teal-500/20 text-teal-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-teal-400" />
              Gate Wire Circuit ({mode === "ghz_3qubit" ? "3 Qubits" : "2 Qubits"})
            </span>
            <span className={violates ? "text-teal-300 font-bold" : "text-slate-400"}>
              {violates ? "Bell Nonlocal S > 2!" : "Classical Limit ≤ 2"}
            </span>
          </div>

          <svg viewBox="0 0 320 170" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
            <text x={14} y={48} fill="#94a3b8" fontSize="11">q₀ |0⟩</text>
            <line x1={52} y1={44} x2={300} y2={44} stroke="#334155" strokeWidth={2} />
            <text x={14} y={98} fill="#94a3b8" fontSize="11">
              q₁ {mode === "bell_psi_minus" ? "|1⟩" : "|0⟩"}
            </text>
            <line x1={52} y1={94} x2={300} y2={94} stroke="#334155" strokeWidth={2} />
            {mode === "ghz_3qubit" && (
              <>
                <text x={14} y={144} fill="#94a3b8" fontSize="11">q₂ |0⟩</text>
                <line x1={52} y1={140} x2={300} y2={140} stroke="#334155" strokeWidth={2} />
              </>
            )}

            {/* Ry(theta) gate */}
            <rect x={68} y={30} width={52} height={28} rx={6} fill="#115e59" stroke="#2dd4bf" strokeWidth={1.5} />
            <text x={94} y={48} textAnchor="middle" fill="#ccfbf1" fontSize="10.5" fontWeight="bold">
              Ry({ryThetaDeg}°)
            </text>

            {/* CNOT */}
            {applyCnot && (
              <>
                <line x1={154} y1={44} x2={154} y2={94} stroke="#38bdf8" strokeWidth={2} />
                <circle cx={154} cy={44} r={5} fill="#38bdf8" />
                <circle cx={154} cy={94} r={10} fill="#050811" stroke="#38bdf8" strokeWidth={2} />
                <line x1={147} y1={94} x2={161} y2={94} stroke="#38bdf8" strokeWidth={2} />
                <line x1={154} y1={87} x2={154} y2={101} stroke="#38bdf8" strokeWidth={2} />
                {mode === "ghz_3qubit" && (
                  <>
                    <line x1={184} y1={94} x2={184} y2={140} stroke="#38bdf8" strokeWidth={2} />
                    <circle cx={184} cy={94} r={5} fill="#38bdf8" />
                    <circle cx={184} cy={140} r={10} fill="#050811" stroke="#38bdf8" strokeWidth={2} />
                    <line x1={177} y1={140} x2={191} y2={140} stroke="#38bdf8" strokeWidth={2} />
                    <line x1={184} y1={133} x2={184} y2={147} stroke="#38bdf8" strokeWidth={2} />
                  </>
                )}
              </>
            )}

            {/* Z flip */}
            {applyZFlip && (
              <>
                <rect x={212} y={30} width={28} height={28} rx={6} fill="#701a75" stroke="#f472b6" strokeWidth={1.5} />
                <text x={226} y={48} textAnchor="middle" fill="#fce7f3" fontSize="11" fontWeight="bold">Z</text>
              </>
            )}

            {/* Target H2 */}
            {applyH2 && (
              <>
                <rect x={252} y={mode === "ghz_3qubit" ? 126 : 80} width={28} height={28} rx={6} fill="#1e3a8a" stroke="#60a5fa" strokeWidth={1.5} />
                <text x={266} y={mode === "ghz_3qubit" ? 144 : 98} textAnchor="middle" fill="#dbeafe" fontSize="11" fontWeight="bold">H</text>
              </>
            )}
          </svg>

          <div className="space-y-1.5">
            {basis.map((b) => (
              <div key={b.label} className="flex items-center gap-2 text-xs">
                <span className="w-12 font-mono text-slate-300">{b.label}</span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-400 transition-all"
                    style={{ width: `${Math.min(100, b.prob * 100)}%` }}
                  />
                </div>
                <span className="w-24 text-right font-mono text-slate-300">
                  {b.amp >= 0 ? `+${b.amp.toFixed(2)}` : b.amp.toFixed(2)} ({(b.prob * 100).toFixed(0)}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-300">Circuit Topology</span>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as QcompCircuitMode)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
              >
                <option value="bell_phi_plus">Bell Pair Φ⁺ (2 Qubits)</option>
                <option value="bell_psi_minus">Bell Singlet Ψ⁻ (Anti-Correlated)</option>
                <option value="product_separable">Separable Circuit</option>
                <option value="ghz_3qubit">3-Qubit GHZ Cat State</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Control Rotation R_y(θ)</span>
                <span className="text-teal-300 font-mono">{ryThetaDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={180}
                step={5}
                value={ryThetaDeg}
                onChange={(e) => setRyThetaDeg(Number(e.target.value))}
                className="w-full accent-teal-400"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setApplyCnot((v) => !v)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                applyCnot ? "border-sky-400 bg-sky-500/20 text-sky-100" : "border-slate-700 bg-slate-950 text-slate-300"
              }`}
            >
              CNOT Entangler: {applyCnot ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => setApplyZFlip((v) => !v)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                applyZFlip ? "border-pink-400 bg-pink-500/20 text-pink-100" : "border-slate-700 bg-slate-950 text-slate-300"
              }`}
            >
              Phase Z Gate: {applyZFlip ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => setApplyH2((v) => !v)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                applyH2 ? "border-indigo-400 bg-indigo-500/20 text-indigo-100" : "border-slate-700 bg-slate-950 text-slate-300"
              }`}
            >
              Target Hadamard H: {applyH2 ? "ON" : "OFF"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10.5px] uppercase text-slate-400">Entanglement S(ρ_A)</div>
              <div className="text-lg font-bold text-teal-300 font-mono">{ebits.toFixed(3)} ebits</div>
              <div className="text-[10.5px] text-slate-400">0 = separable, 1 = maximal</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10.5px] uppercase text-slate-400">CHSH Bell Score</div>
              <div className={`text-lg font-bold font-mono ${violates ? "text-amber-300" : "text-slate-300"}`}>
                {chsh.toFixed(3)}
              </div>
              <div className="text-[10.5px] text-slate-400">Classical max = 2.000</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10.5px] uppercase text-slate-400">Nonlocality Status</div>
              <div className={`text-sm font-bold ${violates ? "text-emerald-300" : "text-slate-400"}`}>
                {violates ? "Violates Bell ≤ 2 ✓" : "Local Separable"}
              </div>
              <div className="text-[10.5px] text-slate-400">Tsirelson ceiling 2√2</div>
            </div>
          </div>

          <div className="rounded-xl border border-teal-500/25 bg-teal-500/10 p-3 text-xs text-teal-100">
            {backendEval?.summary || `${mode}: S(ρ_A) = ${ebits.toFixed(3)} ebits, CHSH = ${chsh.toFixed(3)}.`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
