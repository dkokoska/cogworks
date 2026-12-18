import { useEffect, useMemo, useState } from "react";
import { Shield } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ZkcryptoCurriculum, ZkcryptoEccResult } from "../../../core/types";
import { evaluateEccEcdh } from "../zkcryptoMath";

export function EccCurveLab({
  presets,
  initialPreset,
}: {
  presets: ZkcryptoCurriculum["ecc_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "ecdh_standard_exchange");
  const [aliceSecret, setAliceSecret] = useState(matched?.alice_secret ?? 17);
  const [bobSecret, setBobSecret] = useState(matched?.bob_secret ?? 41);
  const [eveGuess, setEveGuess] = useState(matched?.eve_guess ?? 12);
  const [backendEval, setBackendEval] = useState<ZkcryptoEccResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setAliceSecret(p.alice_secret);
    setBobSecret(p.bob_secret);
    setEveGuess(p.eve_guess);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateZkcryptoEcc({ alice_secret: aliceSecret, bob_secret: bobSecret, eve_guess: eveGuess })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [aliceSecret, bobSecret, eveGuess]);

  const localRes = useMemo(
    () => evaluateEccEcdh({ aliceSecret, bobSecret, eveGuess }),
    [aliceSecret, bobSecret, eveGuess]
  );

  const primeP = backendEval?.prime_p ?? localRes.primeP;
  const order = backendEval?.curve_order ?? localRes.curveOrder;
  const gen = backendEval?.generator ?? localRes.generator;
  const alicePub = backendEval?.alice_pub ?? localRes.alicePub;
  const bobPub = backendEval?.bob_pub ?? localRes.bobPub;
  const evePub = backendEval?.eve_pub ?? localRes.evePub;
  const shared = backendEval?.shared_secret ?? localRes.sharedSecret;
  const sharedMatch = backendEval?.shared_match ?? localRes.sharedMatch;
  const eveCracked = backendEval?.eve_cracked ?? localRes.eveCracked;
  const hopTrace = backendEval?.hop_trace ?? localRes.hopTrace;
  const curvePoints = backendEval?.curve_points ?? localRes.curvePoints;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setAliceSecret(p.alice_secret);
    setBobSecret(p.bob_secret);
    setEveGuess(p.eve_guess);
  };

  const toX = (x: number) => 22 + (x / (primeP - 1)) * 276;
  const toY = (y: number) => 258 - (y / (primeP - 1)) * 236;
  const hopPoly = hopTrace.map((pt) => `${toX(pt.x).toFixed(1)},${toY(pt.y).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-400">
            Play Lab 1 · Elliptic Curve Diffie–Hellman Over Finite Field F_{primeP}
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Curve y² ≡ x³ + x + 4 (mod {primeP}), prime group order |E| = {order}. Watch discrete scalar hops produce identical shared secrets S = d_A B = d_B A!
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
                  ? "border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-100"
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
              <Shield className="h-4 w-4 text-fuchsia-400" />
              Finite Field Grid E(F_{primeP}) · {curvePoints.length} Affine Points
            </span>
            <span className="text-[11px] text-slate-400">Mirror line y = {(primeP / 2).toFixed(1)}</span>
          </div>

          <svg viewBox="0 0 320 280" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            <line x1={22} y1={toY(primeP / 2)} x2={298} y2={toY(primeP / 2)} stroke="#334155" strokeDasharray="4 3" strokeWidth={1} />
            {curvePoints.map((pt, i) => (
              <circle key={i} cx={toX(pt.x)} cy={toY(pt.y)} r={2.2} fill="#475569" opacity={0.65} />
            ))}
            {hopTrace.length > 1 && (
              <polyline fill="none" stroke="#e879f9" strokeOpacity={0.45} strokeWidth={1.3} strokeDasharray="3 2" points={hopPoly} />
            )}
            <circle cx={toX(gen.x)} cy={toY(gen.y)} r={5} fill="#94a3b8" stroke="#f8fafc" strokeWidth={1.5} />
            <circle cx={toX(alicePub.x)} cy={toY(alicePub.y)} r={5.5} fill="#ec4899" stroke="#fff" strokeWidth={1.5} />
            <circle cx={toX(bobPub.x)} cy={toY(bobPub.y)} r={5.5} fill="#38bdf8" stroke="#fff" strokeWidth={1.5} />
            <circle cx={toX(evePub.x)} cy={toY(evePub.y)} r={5} fill={eveCracked ? "#f43f5e" : "#f59e0b"} stroke="#fff" strokeWidth={1.2} />
            <circle cx={toX(shared.x)} cy={toY(shared.y)} r={7} fill="#10b981" fillOpacity={0.35} stroke="#34d399" strokeWidth={2} />
            <text x={24} y={14} fill="#94a3b8" fontSize={9}>
              G({gen.x},{gen.y}) · A({alicePub.x},{alicePub.y}) · B({bobPub.x},{bobPub.y}) · S({shared.x},{shared.y})
            </text>
          </svg>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Generator G</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-pink-500" /> Alice A=d_A G</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Bob B=d_B G</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Shared S</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Eve E</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Shared Secret Parity</div>
              <div className={`mt-1 text-base font-bold ${sharedMatch ? "text-emerald-300" : "text-rose-300"}`}>
                S = ({shared.x}, {shared.y}) {sharedMatch ? "MATCH" : "MISMATCH"}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">d_A(B) === d_B(A) mod {primeP}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Eve Attack Status</div>
              <div className={`mt-1 text-base font-bold ${eveCracked ? "text-rose-300" : "text-sky-300"}`}>
                {eveCracked ? "CRACKED (g_E == d_A)!" : "Blocked by ECDLP"}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Eve E = ({evePub.x}, {evePub.y})</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Alice Private Scalar d_A</span>
                <span className="font-mono text-pink-300">{aliceSecret}</span>
              </div>
              <input
                type="range"
                min={1}
                max={order - 1}
                step={1}
                value={aliceSecret}
                onChange={(e) => setAliceSecret(Number(e.target.value))}
                className="w-full accent-pink-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Bob Private Scalar d_B</span>
                <span className="font-mono text-sky-300">{bobSecret}</span>
              </div>
              <input
                type="range"
                min={1}
                max={order - 1}
                step={1}
                value={bobSecret}
                onChange={(e) => setBobSecret(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Eve Brute-Force Scalar Guess g_E</span>
                <span className="font-mono text-amber-300">{eveGuess}</span>
              </div>
              <input
                type="range"
                min={1}
                max={order - 1}
                step={1}
                value={eveGuess}
                onChange={(e) => setEveGuess(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Scalar Multiples Hop Trace (kG mod {primeP})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {hopTrace.map((pt) => (
                <span key={pt.k} className="rounded-md border border-slate-800 bg-slate-950/80 px-2 py-1 text-[11px] font-mono text-fuchsia-200">
                  {pt.k}G=({pt.x},{pt.y})
                </span>
              ))}
            </div>
            {activePreset && (
              <p className="mt-3 text-xs text-slate-300 border-t border-slate-800 pt-2">{activePreset.note}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
