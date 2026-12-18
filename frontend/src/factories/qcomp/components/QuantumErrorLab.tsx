import { useEffect, useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { QcompCurriculum, QcompQecResult } from "../../../core/types";
import { evaluateQecSyndrome, type QcompPauliError, type QcompQecCode } from "../qcompMath";

export function QuantumErrorLab({
  presets,
  initialPreset,
}: {
  presets: QcompCurriculum["qec_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "bitflip_rescued");
  const [codeType, setCodeType] = useState<QcompQecCode>(matched?.code_type || "bit_flip_3");
  const [errorQubit, setErrorQubit] = useState(matched?.error_qubit ?? 1);
  const [errorType, setErrorType] = useState<QcompPauliError>(matched?.error_type || "X");
  const [physicalP, setPhysicalP] = useState(matched?.physical_p ?? 0.04);
  const [backendEval, setBackendEval] = useState<QcompQecResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setCodeType(p.code_type);
    setErrorQubit(p.error_qubit);
    setErrorType(p.error_type);
    setPhysicalP(p.physical_p);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateQcompQec({
        code_type: codeType,
        error_qubit: errorQubit,
        error_type: errorType,
        physical_p: physicalP,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [codeType, errorQubit, errorType, physicalP]);

  const localRes = useMemo(
    () => evaluateQecSyndrome({ codeType, errorQubit, errorType, physicalP }),
    [codeType, errorQubit, errorType, physicalP]
  );

  const syndromeLabel = backendEval?.syndrome_label ?? localRes.syndromeLabel;
  const s0 = backendEval?.s0 ?? localRes.s0;
  const s1 = backendEval?.s1 ?? localRes.s1;
  const recovered = backendEval?.recovered ?? localRes.recovered;
  const corrupted = backendEval?.logical_corrupted ?? localRes.logicalCorrupted;
  const logicalP = backendEval?.logical_p ?? localRes.logicalP;
  const belowThresh = backendEval?.below_threshold ?? localRes.belowThreshold;
  const curve = backendEval?.threshold_curve ?? localRes.thresholdCurve;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setCodeType(p.code_type);
    setErrorQubit(p.error_qubit);
    setErrorType(p.error_type);
    setPhysicalP(p.physical_p);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
            Play Lab 3 · Stabilizer Quantum Error Correction &amp; Fault-Tolerance Threshold
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Inject Pauli X, Z, or Y noise onto any qubit — spot 3-qubit blindspots vs Shor 9-qubit full protection!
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
                  ? "border-pink-400 bg-pink-500/20 text-pink-100"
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
              {corrupted ? (
                <ShieldAlert className="h-4 w-4 text-rose-400" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
              )}
              Parity Syndrome Detector
            </span>
            <span className={corrupted ? "text-rose-300 font-bold" : "text-emerald-300 font-bold"}>
              {corrupted ? "Logical Fault!" : recovered ? "Corrected ✓" : "Clean"}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((q) => {
              const hit = errorQubit === q && errorType !== "none";
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => setErrorQubit(q)}
                  className={`rounded-xl border p-3 text-center transition ${
                    hit
                      ? corrupted
                        ? "border-rose-500 bg-rose-500/20 text-rose-100"
                        : "border-amber-400 bg-amber-500/20 text-amber-100"
                      : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <div className="text-xs font-mono font-bold">Qubit q{q}</div>
                  <div className="mt-1 text-[11px] font-semibold">
                    {hit ? `Fault ${errorType}` : "Nominal"}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className={`rounded-xl border p-3 text-center ${s0 ? "border-amber-400 bg-amber-500/15 text-amber-200" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
              <div className="text-[10px] uppercase">Stabilizer s₀</div>
              <div className="text-xl font-bold font-mono">{s0}</div>
            </div>
            <div className={`rounded-xl border p-3 text-center ${s1 ? "border-amber-400 bg-amber-500/15 text-amber-200" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
              <div className="text-[10px] uppercase">Stabilizer s₁</div>
              <div className="text-xl font-bold font-mono">{s1}</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-2.5 text-center text-xs font-mono text-slate-200">
            {syndromeLabel}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-300">QEC Code Family</span>
              <select
                value={codeType}
                onChange={(e) => setCodeType(e.target.value as QcompQecCode)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
              >
                <option value="bit_flip_3">3-Qubit Bit-Flip (Z checks)</option>
                <option value="phase_flip_3">3-Qubit Phase-Flip (X checks)</option>
                <option value="shor_9">Shor 9-Qubit Concatenated</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-300">Inject Pauli Fault</span>
              <select
                value={errorType}
                onChange={(e) => setErrorType(e.target.value as QcompPauliError)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
              >
                <option value="none">No Fault (I)</option>
                <option value="X">Bit-Flip Error (X)</option>
                <option value="Z">Phase-Flip Error (Z)</option>
                <option value="Y">Combined Bit+Phase (Y = iXZ)</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Physical Error p</span>
                <span className="text-pink-300 font-mono">{(physicalP * 100).toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={0.005}
                max={0.22}
                step={0.005}
                value={physicalP}
                onChange={(e) => setPhysicalP(Number(e.target.value))}
                className="w-full accent-pink-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Logical Failure P_L</div>
              <div className={`text-lg font-bold font-mono ${belowThresh ? "text-emerald-300" : "text-rose-300"}`}>
                {(logicalP * 100).toFixed(2)}%
              </div>
              <div className="text-[10px] text-slate-400">vs {(physicalP * 100).toFixed(2)}% physical</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Threshold Regime</div>
              <div className={`text-sm font-bold ${belowThresh ? "text-emerald-300" : "text-rose-300"}`}>
                {belowThresh ? "Below Threshold ✓" : "Above Break-Even"}
              </div>
              <div className="text-[10px] text-slate-400">P_L &lt; p helps scaling</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Encoded Outcome</div>
              <div className={`text-sm font-bold ${corrupted ? "text-rose-300" : "text-emerald-300"}`}>
                {corrupted ? "Silent Corruption" : "Data Intact"}
              </div>
              <div className="text-[10px] text-slate-400">α, β uncollapsed</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-300">
              Break-Even Threshold Curve (Dashed = Unencoded Physical p · Pink = Encoded Logical P_L)
            </div>
            <svg viewBox="0 0 340 72" className="w-full">
              <polyline
                fill="none"
                stroke="#64748b"
                strokeDasharray="4 3"
                strokeWidth={1.5}
                points={curve.map((pt, i) => `${16 + i * 28},${64 - Math.min(1, pt.physical / 0.25) * 54}`).join(" ")}
              />
              <polyline
                fill="none"
                stroke="#f472b6"
                strokeWidth={2.2}
                points={curve.map((pt, i) => `${16 + i * 28},${64 - Math.min(1, pt.logical / 0.25) * 54}`).join(" ")}
              />
            </svg>
          </div>

          <div className="rounded-xl border border-pink-500/25 bg-pink-500/10 p-3 text-xs text-pink-100">
            {backendEval?.summary || `${codeType}: ${syndromeLabel}`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
