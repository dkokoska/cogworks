import { useEffect, useMemo, useState } from "react";
import { KeyRound } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ZkcryptoCurriculum, ZkcryptoShamirResult } from "../../../core/types";
import { evaluateShamirSharing } from "../zkcryptoMath";

export function ShamirSecretLab({
  presets,
  initialPreset,
}: {
  presets: ZkcryptoCurriculum["shamir_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "exact_3_of_5");
  const [secret, setSecret] = useState(matched?.secret ?? 42);
  const [threshold, setThreshold] = useState(matched?.threshold ?? 3);
  const [totalShares, setTotalShares] = useState(matched?.total_shares ?? 5);
  const [activeIndices, setActiveIndices] = useState<number[]>(matched?.active_indices ?? [1, 2, 3]);
  const [backendEval, setBackendEval] = useState<ZkcryptoShamirResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setSecret(p.secret);
    setThreshold(p.threshold);
    setTotalShares(p.total_shares);
    setActiveIndices(p.active_indices);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateZkcryptoShamir({
        secret,
        threshold,
        total_shares: totalShares,
        active_indices: activeIndices,
        seed: 1337,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [secret, threshold, totalShares, activeIndices]);

  const localRes = useMemo(
    () => evaluateShamirSharing({ secret, threshold, totalShares, activeIndices, seed: 1337 }),
    [secret, threshold, totalShares, activeIndices]
  );

  const primeP = backendEval?.prime_p ?? localRes.primeP;
  const shares = backendEval?.shares ?? localRes.shares;
  const trueCurve = backendEval?.true_curve ?? localRes.trueCurve;
  const rivalCurves = backendEval?.rival_curves ?? localRes.rivalCurves;
  const exact = backendEval?.is_exact_recovery ?? localRes.isExactRecovery;
  const recovered = backendEval ? backendEval.recovered_secret : localRes.recoveredSecret;
  const missing = backendEval?.missing_shares ?? localRes.missingShares;
  const entropy = backendEval?.entropy_remaining_bits ?? localRes.entropyRemainingBits;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setSecret(p.secret);
    setThreshold(p.threshold);
    setTotalShares(p.total_shares);
    setActiveIndices(p.active_indices);
  };

  const toggleShare = (idx: number) => {
    setActiveIndices((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx].sort((a, b) => a - b)
    );
  };

  const px = (x: number) => 36 + (x / totalShares) * 266;
  const py = (y: number) => 228 - (y / (primeP - 1)) * 204;

  const toPolyLine = (pts: { x: number; y: number }[]) =>
    pts.map((pt) => `${px(pt.x).toFixed(1)},${py(pt.y).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Play Lab 2 · Shamir ({threshold}-of-{totalShares}) Secret Sharing Over F_{primeP}
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Toggle trustee shares below. Any k = {threshold} shares recover exact f(0) = {secret}; hold k − 1 and 3 rival polynomials fit equally with ZERO bits leaked!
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
                  ? "border-sky-400 bg-sky-500/20 text-sky-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <KeyRound className="h-4 w-4 text-sky-400" />
              Modular Evaluation &amp; Zero-Knowledge Intercept Curves (mod {primeP})
            </span>
            <span className="text-[11px] text-slate-400">Intercept x = 0 holds Secret</span>
          </div>

          <svg viewBox="0 0 320 250" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            <line x1={36} y1={14} x2={36} y2={236} stroke="#475569" strokeWidth={1.5} />
            <line x1={36} y1={228} x2={306} y2={228} stroke="#334155" strokeWidth={1} />
            {rivalCurves.map((rc, i) => (
              <polyline
                key={i}
                fill="none"
                stroke={["#f59e0b", "#ec4899", "#a855f7"][i % 3]}
                strokeDasharray="4 3"
                strokeWidth={1.7}
                opacity={0.85}
                points={toPolyLine(rc.points)}
              />
            ))}
            {rivalCurves.map((rc, i) => (
              <circle
                key={`s-${i}`}
                cx={px(0)}
                cy={py(rc.secret)}
                r={4.2}
                fill={["#f59e0b", "#ec4899", "#a855f7"][i % 3]}
              />
            ))}
            <polyline fill="none" stroke="#38bdf8" strokeWidth={2.3} points={toPolyLine(trueCurve)} />
            <circle cx={px(0)} cy={py(secret)} r={5.5} fill={exact ? "#10b981" : "#38bdf8"} stroke="#fff" strokeWidth={1.5} />
            {shares.map((sh) => (
              <g key={sh.x}>
                <circle
                  cx={px(sh.x)}
                  cy={py(sh.y)}
                  r={5.5}
                  fill={sh.active ? "#38bdf8" : "#1e293b"}
                  stroke={sh.active ? "#f8fafc" : "#64748b"}
                  strokeWidth={1.5}
                />
                <text x={px(sh.x) - 3} y={242} fill="#94a3b8" fontSize={9}>
                  x={sh.x}
                </text>
              </g>
            ))}
            <text x={14} y={py(secret) + 3} fill="#34d399" fontSize={9}>
              {secret}
            </text>
          </svg>

          <div className="flex flex-wrap gap-1.5">
            {shares.map((sh) => (
              <button
                key={sh.x}
                type="button"
                onClick={() => toggleShare(sh.x)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-mono transition ${
                  sh.active
                    ? "border-sky-400 bg-sky-500/20 text-sky-100"
                    : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500"
                }`}
              >
                Share #{sh.x}: y={sh.y} {sh.active ? "✓" : "off"}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Lagrange Reconstruction</div>
              <div className={`mt-1 text-base font-bold ${exact ? "text-emerald-300" : "text-amber-300"}`}>
                {exact ? `Recovered f(0) = ${recovered}` : `Locked (Need ${missing} more)`}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {activeIndices.length} / {threshold} active quorum shares
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Secret Entropy Remaining</div>
              <div className={`mt-1 text-base font-bold ${entropy > 0 ? "text-sky-300" : "text-emerald-300"}`}>
                {entropy.toFixed(2)} bits
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {entropy > 0 ? "All 257 intercepts equally likely" : "Uniquely determined over F_257"}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Master Secret S = f(0)</span>
                <span className="font-mono text-emerald-300">{secret}</span>
              </div>
              <input
                type="range"
                min={0}
                max={250}
                step={1}
                value={secret}
                onChange={(e) => setSecret(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Quorum Threshold k (Polynomial Degree k−1)</span>
                <span className="font-mono text-sky-300">{threshold}</span>
              </div>
              <input
                type="range"
                min={2}
                max={5}
                step={1}
                value={threshold}
                onChange={(e) => {
                  const nextK = Number(e.target.value);
                  setThreshold(nextK);
                  if (totalShares < nextK) setTotalShares(nextK);
                }}
                className="w-full accent-sky-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Total Distributed Shares n</span>
                <span className="font-mono text-fuchsia-300">{totalShares}</span>
              </div>
              <input
                type="range"
                min={threshold}
                max={7}
                step={1}
                value={totalShares}
                onChange={(e) => {
                  const nextN = Number(e.target.value);
                  setTotalShares(nextN);
                  setActiveIndices((prev) => prev.filter((x) => x <= nextN));
                }}
                className="w-full accent-fuchsia-400"
              />
            </div>
          </div>

          {activePreset && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
