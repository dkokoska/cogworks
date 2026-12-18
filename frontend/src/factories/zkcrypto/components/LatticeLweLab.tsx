import { useEffect, useMemo, useState } from "react";
import { Grid } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ZkcryptoCurriculum, ZkcryptoLweResult } from "../../../core/types";
import { evaluateLweLattice } from "../zkcryptoMath";

export function LatticeLweLab({
  presets,
  initialPreset,
}: {
  presets: ZkcryptoCurriculum["lwe_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "good_basis_goldilocks");
  const [basisMode, setBasisMode] = useState<"good" | "bad">(matched?.basis_mode ?? "good");
  const [noiseSigma, setNoiseSigma] = useState(matched?.noise_sigma ?? 1.4);
  const [backendEval, setBackendEval] = useState<ZkcryptoLweResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setBasisMode(p.basis_mode);
    setNoiseSigma(p.noise_sigma);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateZkcryptoLwe({ basis_mode: basisMode, noise_sigma: noiseSigma, seed: 42 })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [basisMode, noiseSigma]);

  const localRes = useMemo(
    () => evaluateLweLattice({ basisMode, noiseSigma, seed: 42 }),
    [basisMode, noiseSigma]
  );

  const basisVectors = backendEval?.basis_vectors ?? localRes.basisVectors;
  const hadamard = backendEval?.hadamard_ratio ?? localRes.hadamardRatio;
  const truePt = backendEval?.true_point ?? localRes.truePoint;
  const targetPt = backendEval?.target_point ?? localRes.targetPoint;
  const babaiPt = backendEval?.babai_point ?? localRes.babaiPoint;
  const babaiOk = backendEval?.babai_recovered ?? localRes.babaiRecovered;
  const errPct = backendEval?.decryption_error_pct ?? localRes.decryptionErrorPct;
  const regime = backendEval?.regime ?? localRes.regime;
  const latticePoints = backendEval?.lattice_points ?? localRes.latticePoints;
  const noiseCurve = backendEval?.noise_curve ?? localRes.noiseCurve;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setBasisMode(p.basis_mode);
    setNoiseSigma(p.noise_sigma);
  };

  const toX = (x: number) => 90 + ((x + 6) / 22) * 200;
  const toY = (y: number) => 225 - ((y + 6) / 22) * 200;
  const originX = toX(0);
  const originY = toY(0);
  const b1 = basisVectors[0] || { x: 4, y: 1 };
  const b2 = basisVectors[1] || { x: 1, y: 4 };

  const noisePoly = noiseCurve
    .map((pt) => {
      const x = 24 + (pt.sigma / 6.0) * 268;
      const y = 96 - (pt.error_pct / 50) * 76;
      return `${x.toFixed(1)},${Math.max(12, y).toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Play Lab 4 · Post-Quantum Lattices, Babai CVP &amp; LWE Goldilocks Noise
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare orthogonal private vs skewed public lattice bases on Closest Vector rounding — then tune LWE noise safely inside 0 &lt; |e| &lt; q/4!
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
                  ? "border-amber-400 bg-amber-500/20 text-amber-100"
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
              <Grid className="h-4 w-4 text-amber-400" />
              2D Euclidean Lattice &amp; Fundamental Domain (H = {hadamard.toFixed(3)})
            </span>
            <span className="text-[11px] text-slate-400">Target (5,5) + noise</span>
          </div>

          <svg viewBox="0 0 320 250" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            {latticePoints.map((pt, i) => (
              <circle key={i} cx={toX(pt.x)} cy={toY(pt.y)} r={2.6} fill="#475569" />
            ))}
            <polygon
              points={`${originX},${originY} ${toX(b1.x)},${toY(b1.y)} ${toX(b1.x + b2.x)},${toY(b1.y + b2.y)} ${toX(b2.x)},${toY(b2.y)}`}
              fill="#fbbf24"
              fillOpacity={0.14}
              stroke="#fbbf24"
              strokeDasharray="3 2"
              strokeWidth={1}
            />
            <line x1={originX} y1={originY} x2={toX(b1.x)} y2={toY(b1.y)} stroke="#38bdf8" strokeWidth={2.2} />
            <line x1={originX} y1={originY} x2={toX(b2.x)} y2={toY(b2.y)} stroke="#e879f9" strokeWidth={2.2} />
            <circle cx={toX(truePt.x)} cy={toY(truePt.y)} r={6} fill="#10b981" stroke="#fff" strokeWidth={1.5} />
            <circle cx={toX(targetPt.x)} cy={toY(targetPt.y)} r={4.5} fill="#fbbf24" stroke="#090d16" strokeWidth={1.2} />
            <circle
              cx={toX(babaiPt.x)}
              cy={toY(babaiPt.y)}
              r={7}
              fill="none"
              stroke={babaiOk ? "#34d399" : "#f43f5e"}
              strokeWidth={2.4}
            />
            <text x={14} y={16} fill="#94a3b8" fontSize={9}>
              b1=({b1.x},{b1.y}) · b2=({b2.x},{b2.y}) · Target=({targetPt.x},{targetPt.y}) · Babai=({babaiPt.x},{babaiPt.y})
            </text>
          </svg>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="text-[11px] font-semibold text-slate-300 mb-1">
              LWE Decryption Bit-Error Rate Over q = 97 vs Noise σ
            </div>
            <svg viewBox="0 0 308 106" className="w-full">
              <line x1={24} y1={14} x2={24} y2={96} stroke="#334155" strokeWidth={1} />
              <line x1={24} y1={96} x2={292} y2={96} stroke="#334155" strokeWidth={1} />
              <polyline fill="none" stroke="#f59e0b" strokeWidth={2} points={noisePoly} />
              <circle
                cx={24 + (noiseSigma / 6.0) * 268}
                cy={Math.max(12, 96 - (errPct / 50) * 76)}
                r={4.2}
                fill={errPct > 0 ? "#f43f5e" : "#10b981"}
                stroke="#fff"
              />
              <text x={28} y={14} fill="#94a3b8" fontSize={8.5}>
                Err %
              </text>
              <text x={246} y={104} fill="#94a3b8" fontSize={8.5}>
                σ = 6.0
              </text>
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Babai CVP Rounding</div>
              <div className={`mt-1 text-base font-bold ${babaiOk ? "text-emerald-300" : "text-rose-300"}`}>
                ({babaiPt.x}, {babaiPt.y}) {babaiOk ? "RECOVERED" : "MISSED!"}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Hadamard ratio H = {hadamard.toFixed(4)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">LWE Security Regime</div>
              <div
                className={`mt-1 text-sm font-bold ${
                  regime === "goldilocks_secure"
                    ? "text-emerald-300"
                    : regime === "insecure_linear_break"
                      ? "text-rose-300"
                      : "text-amber-300"
                }`}
              >
                {regime === "goldilocks_secure"
                  ? `Goldilocks Secure (${errPct}% err)`
                  : regime === "insecure_linear_break"
                    ? "Linear Algebra Break! (σ=0)"
                    : `q/4 Wrap Failure (${errPct}% err)`}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">24 trials mod 97</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">Lattice Basis Geometry</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setBasisMode("good")}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                    basisMode === "good" ? "border-emerald-400 bg-emerald-500/20 text-emerald-100" : "border-slate-700 text-slate-300"
                  }`}
                >
                  Good Orthogonal Basis (H=0.882)
                </button>
                <button
                  type="button"
                  onClick={() => setBasisMode("bad")}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                    basisMode === "bad" ? "border-rose-400 bg-rose-500/20 text-rose-100" : "border-slate-700 text-slate-300"
                  }`}
                >
                  Skewed Public Basis (H=0.054)
                </button>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>LWE Noise Perturbation Scale σ</span>
                <span className="font-mono text-amber-300">{noiseSigma.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={6.0}
                step={0.1}
                value={noiseSigma}
                onChange={(e) => setNoiseSigma(Number(e.target.value))}
                className="w-full accent-amber-400"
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
