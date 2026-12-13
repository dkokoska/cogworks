import { useEffect, useState } from "react";
import { Cpu, RotateCcw, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { QuantumBlochResult, QuantumCircuitResult, QuantumCurriculum } from "../../../core/types";

export function BlochAndCircuitView({
  curriculum,
  initialBlochGates,
  initialCircuitPresetId,
}: {
  curriculum: QuantumCurriculum;
  initialBlochGates?: string[];
  initialCircuitPresetId?: string;
}) {
  const [blochGates, setBlochGates] = useState<string[]>(initialBlochGates || []);
  const [blochRes, setBlochRes] = useState<QuantumBlochResult | null>(null);

  const [presetId, setPresetId] = useState(initialCircuitPresetId || curriculum.circuit_presets[0]?.id);
  const [ops, setOps] = useState<{ gate: string; target: number; control?: number }[]>(
    curriculum.circuit_presets[0]?.ops || [{ gate: "H", target: 0 }, { gate: "CNOT", control: 0, target: 1 }]
  );
  const [circuitRes, setCircuitRes] = useState<QuantumCircuitResult | null>(null);

  useEffect(() => {
    if (initialBlochGates) setBlochGates(initialBlochGates);
  }, [initialBlochGates]);

  useEffect(() => {
    if (initialCircuitPresetId) {
      setPresetId(initialCircuitPresetId);
      const hit = curriculum.circuit_presets.find((p) => p.id === initialCircuitPresetId);
      if (hit) setOps(hit.ops);
    }
  }, [initialCircuitPresetId, curriculum.circuit_presets]);

  useEffect(() => {
    cogworksApi.runBloch(blochGates, 100).then(setBlochRes).catch(() => {});
  }, [blochGates]);

  useEffect(() => {
    cogworksApi.runCircuit(ops, 200).then(setCircuitRes).catch(() => {});
  }, [ops]);

  // 3D -> 2D isometric projection of unit Bloch vector (x, y, z)
  const cx = 135;
  const cy = 125;
  const R = 84;
  const proj = (x: number, y: number, z: number) => ({
    sx: cx + R * (y - 0.55 * x),
    sy: cy - R * (z - 0.28 * x),
  });
  const tip = blochRes ? proj(blochRes.bloch.x, blochRes.bloch.y, blochRes.bloch.z) : proj(0, 0, 1);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Single-Qubit Bloch Sphere */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-purple-300">Single-Qubit Geometry</div>
            <h3 className="text-lg font-bold text-white">Interactive 3D Bloch Sphere</h3>
          </div>
          <button
            onClick={() => setBlochGates([])}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset |0⟩
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["H", "X", "Y", "Z", "S", "T", "RX90", "RY90"].map((g) => (
            <button
              key={g}
              onClick={() => setBlochGates((prev) => [...prev, g])}
              className="rounded-lg border border-purple-500/40 bg-purple-500/15 px-3 py-1.5 font-mono text-xs font-bold text-purple-200 hover:bg-purple-500/30"
            >
              +{g}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <svg viewBox="0 0 270 250" className="mx-auto w-full max-w-[250px] rounded-xl border border-slate-800 bg-slate-950">
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="#334155" strokeWidth="1.5" />
            <ellipse cx={cx} cy={cy} rx={R} ry={R * 0.3} fill="none" stroke="#475569" strokeDasharray="3 3" />
            <line x1={cx} y1={cy - R - 10} x2={cx} y2={cy + R + 10} stroke="#475569" strokeWidth="1" />
            <line x1={cx - R - 10} y1={cy} x2={cx + R + 10} y2={cy} stroke="#475569" strokeWidth="1" />
            <line x1={proj(1, 0, 0).sx} y1={proj(1, 0, 0).sy} x2={proj(-1, 0, 0).sx} y2={proj(-1, 0, 0).sy} stroke="#475569" strokeDasharray="2 2" />
            <text x={cx} y={24} textAnchor="middle" fill="#67e8f9" fontSize="11" fontWeight="700">|0⟩ (+Z)</text>
            <text x={cx} y={240} textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700">|1⟩ (-Z)</text>
            <text x={proj(1.18, 0, 0).sx} y={proj(1.18, 0, 0).sy} textAnchor="middle" fill="#a7f3d0" fontSize="10">|+⟩ (+X)</text>
            <text x={cx + R + 14} y={cy + 4} textAnchor="start" fill="#c4b5fd" fontSize="10">+Y</text>

            <line x1={cx} y1={cy} x2={tip.sx} y2={tip.sy} stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx={tip.sx} cy={tip.sy} r="5.5" fill="#fbbf24" stroke="#090d16" strokeWidth="1.5" />
          </svg>

          {blochRes && (
            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] uppercase text-slate-500">Quantum State</div>
                <div className="mt-1 font-mono text-xs font-bold text-cyan-200">{blochRes.ket_display}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] uppercase text-slate-500">Gate History</div>
                <div className="mt-1 font-mono text-slate-300">
                  {blochRes.gates.length ? `|0⟩ → ${blochRes.gates.join(" → ")}` : "|0⟩ (Initial)"}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-slate-950 p-2">
                  <div className="text-[10px] text-slate-500">P(|0⟩)</div>
                  <div className="font-mono font-bold text-cyan-300">{Math.round(blochRes.probabilities["0"] * 100)}% ({blochRes.counts["0"]}/100)</div>
                </div>
                <div className="rounded-lg bg-slate-950 p-2">
                  <div className="text-[10px] text-slate-500">P(|1⟩)</div>
                  <div className="font-mono font-bold text-rose-300">{Math.round(blochRes.probabilities["1"] * 100)}% ({blochRes.counts["1"]}/100)</div>
                </div>
              </div>
              <div className="rounded-lg bg-slate-950 p-2 font-mono text-[11px] text-slate-300">
                x={blochRes.bloch.x}, y={blochRes.bloch.y}, z={blochRes.bloch.z}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2-Qubit Entanglement & Interference Lab */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Cpu className="h-4 w-4" />
              <span>2-Qubit Statevector &amp; Entanglement</span>
            </div>
            <h3 className="text-lg font-bold text-white">Circuit Interference &amp; Bell Purity</h3>
          </div>
          {circuitRes && (
            <span
              className={`rounded-full border px-3 py-0.5 text-[11px] font-bold ${
                circuitRes.entangled
                  ? "border-pink-500/40 bg-pink-500/15 text-pink-200"
                  : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
              }`}
            >
              {circuitRes.classification} • Purity {circuitRes.purity}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {curriculum.circuit_presets.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPresetId(p.id);
                setOps(p.ops);
              }}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                presetId === p.id
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
              }`}
            >
              {p.tag}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setOps((o) => [...o, { gate: "H", target: 0 }])} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs text-cyan-200">+H(q0)</button>
          <button onClick={() => setOps((o) => [...o, { gate: "H", target: 1 }])} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs text-cyan-200">+H(q1)</button>
          <button onClick={() => setOps((o) => [...o, { gate: "X", target: 0 }])} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs text-amber-200">+X(q0)</button>
          <button onClick={() => setOps((o) => [...o, { gate: "Z", target: 0 }])} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs text-purple-200">+Z(q0)</button>
          <button onClick={() => setOps((o) => [...o, { gate: "CNOT", control: 0, target: 1 }])} className="rounded-lg border border-pink-500/40 bg-pink-500/15 px-2.5 py-1 font-mono text-xs text-pink-200">+CNOT(0→1)</button>
          <button onClick={() => setOps((o) => [...o, { gate: "CZ", control: 0, target: 1 }])} className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 font-mono text-xs text-indigo-200">+CZ</button>
          <button onClick={() => setOps([])} className="rounded-lg border border-slate-800 px-2.5 py-1 text-xs text-slate-400 hover:text-white">Clear |00⟩</button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3 font-mono text-xs text-slate-300">
          Pipeline: {ops.length === 0 ? "|00⟩ (Empty)" : ops.map((op) => (op.gate === "CNOT" ? `CNOT(q${op.control}→q${op.target})` : op.gate === "CZ" ? "CZ" : `${op.gate}(q${op.target})`)).join(" → ")}
        </div>

        {circuitRes && (
          <div className="space-y-2.5">
            {circuitRes.amplitudes.map((amp) => (
              <div key={amp.basis} className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 text-xs">
                <div className="mb-1 flex items-center justify-between font-mono">
                  <span className="font-bold text-white">|{amp.basis}⟩</span>
                  <span className="text-slate-400">amp = {amp.text}</span>
                  <span className="font-bold text-cyan-300">{amp.pct}% ({amp.shots} shots)</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all" style={{ width: `${amp.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        <IntuitionCallout>
          <Sparkles className="mr-1 inline h-3.5 w-3.5" />
          Reduced purity <strong>Tr(ρA²) &lt; 1</strong> proves the 2-qubit vector cannot be factored into independent qubit states — measurement on q0 locks q1!
        </IntuitionCallout>
      </div>
    </div>
  );
}
