import { useEffect, useMemo, useRef, useState } from "react";
import { Atom, RotateCcw, ShieldCheck, Waves } from "lucide-react";

const SHOR_TARGETS: { n: number; bases: number[] }[] = [
  { n: 15, bases: [2, 4, 7, 11] },
  { n: 21, bases: [2, 5, 10, 11] },
  { n: 33, bases: [2, 5, 7, 10] },
  { n: 35, bases: [2, 3, 4, 6] },
];

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function modPow(base: number, exp: number, mod: number): number {
  let res = 1;
  let b = base % mod;
  let e = exp;
  while (e > 0) {
    if (e & 1) res = (res * b) % mod;
    b = (b * b) % mod;
    e >>= 1;
  }
  return res;
}

export function QuantumShorQecLab() {
  const [subMode, setSubMode] = useState<"shor" | "qec">("shor");

  // Shor state
  const [targetN, setTargetN] = useState(15);
  const [baseA, setBaseA] = useState(7);
  const qftCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // QEC state
  const [flips, setFlips] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [physP, setPhysP] = useState(0.003);
  const [distance, setDistance] = useState(5);

  const validBases = SHOR_TARGETS.find((x) => x.n === targetN)?.bases || [2, 7];
  const activeBase = validBases.includes(baseA) ? baseA : validBases[0];

  const shorMetrics = useMemo(() => {
    const seq: number[] = [];
    let r = 0;
    for (let x = 0; x < 32; x++) {
      const val = modPow(activeBase, x, targetN);
      seq.push(val);
      if (x > 0 && val === 1 && r === 0) r = x;
    }
    const Q = 64;
    const period = Math.max(1, r || 4);
    const probs: number[] = [];
    const M = Math.floor(Q / period);
    for (let k = 0; k < Q; k++) {
      let re = 0;
      let im = 0;
      for (let j = 0; j < M; j++) {
        const angle = (2 * Math.PI * (j * period) * k) / Q;
        re += Math.cos(angle);
        im += Math.sin(angle);
      }
      probs.push((re * re + im * im) / Math.max(1, M * M));
    }
    const evenPeriod = period % 2 === 0;
    const halfPow = evenPeriod ? modPow(activeBase, period / 2, targetN) : 0;
    const f1 = evenPeriod ? gcd(halfPow - 1, targetN) : 1;
    const f2 = evenPeriod ? gcd(halfPow + 1, targetN) : 1;
    return { seq: seq.slice(0, 14), period, Q, probs, evenPeriod, halfPow, f1, f2 };
  }, [targetN, activeBase]);

  useEffect(() => {
    if (subMode !== "shor") return;
    const cv = qftCanvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = 620;
    const H = 220;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, W, H);

    const pad = { l: 36, r: 14, t: 20, b: 28 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;
    const bw = iw / shorMetrics.probs.length;

    shorMetrics.probs.forEach((p, k) => {
      const h = p * ih;
      const x = pad.l + k * bw;
      const y = pad.t + ih - h;
      const isPeak = p > 0.4;
      ctx.fillStyle = isPeak ? "#a855f7" : "#334155";
      ctx.fillRect(x + 1, y, Math.max(2, bw - 2), h);
    });

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText(`QFT Probability Spectrum (Q = 64, peaks spaced by Q/r = ${(64 / shorMetrics.period).toFixed(1)})`, pad.l, 14);
    ctx.fillText("k = 0", pad.l, H - 8);
    ctx.fillText("k = 63", W - 56, H - 8);
  }, [shorMetrics, subMode]);

  // QEC Syndrome computation: Z0Z1 and Z1Z2
  const s01 = flips[0] !== flips[1];
  const s12 = flips[1] !== flips[2];
  const syndromeCode = `${s01 ? "1" : "0"}${s12 ? "1" : "0"}`;
  const diagnosedTarget =
    syndromeCode === "00"
      ? "No bit-flip detected"
      : syndromeCode === "10"
      ? "Bit-flip on Qubit q0 → Apply X(q0)"
      : syndromeCode === "11"
      ? "Bit-flip on Qubit q1 → Apply X(q1)"
      : "Bit-flip on Qubit q2 → Apply X(q2)";

  const pThreshold = 0.01;
  const surfaceLogicalErr = 0.1 * Math.pow(physP / pThreshold, (distance + 1) / 2);

  return (
    <div className="space-y-4" data-shor-qec-lab="true">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          data-shor-mode-btn="shor"
          onClick={() => setSubMode("shor")}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
            subMode === "shor"
              ? "border-violet-500/60 bg-violet-500/20 text-violet-100"
              : "border-slate-800 bg-slate-900 text-slate-300"
          }`}
        >
          <Waves className="h-3.5 w-3.5" />
          1 · Shor Period-Finding &amp; QFT
        </button>
        <button
          type="button"
          data-shor-mode-btn="qec"
          onClick={() => setSubMode("qec")}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
            subMode === "qec"
              ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-100"
              : "border-slate-800 bg-slate-900 text-slate-300"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          2 · QEC Stabilizer Syndrome &amp; Threshold
        </button>
      </div>

      {subMode === "shor" ? (
        <div className="rounded-2xl border border-violet-500/35 bg-slate-900/80 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-300">Modulus N:</span>
              {SHOR_TARGETS.map((item) => (
                <button
                  key={item.n}
                  type="button"
                  onClick={() => setTargetN(item.n)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                    targetN === item.n ? "border-violet-400 bg-violet-500/25 text-white" : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  N = {item.n}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-300">Base a:</span>
              {validBases.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBaseA(b)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                    activeBase === b ? "border-cyan-400 bg-cyan-500/25 text-white" : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  a = {b}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="text-[11px] font-semibold text-slate-400">
              Periodic Sequence f(x) = {activeBase}ˣ mod {targetN}:
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-xs">
              {shorMetrics.seq.map((val, idx) => (
                <span
                  key={idx}
                  className={`rounded border px-2 py-0.5 ${
                    val === 1 ? "border-violet-500/50 bg-violet-500/20 text-violet-200 font-bold" : "border-slate-800 bg-slate-900 text-slate-300"
                  }`}
                >
                  {val}
                </span>
              ))}
            </div>
          </div>

          <canvas ref={qftCanvasRef} width={620} height={220} className="w-full rounded-xl border border-slate-800" />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 font-mono text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10px] uppercase text-slate-400">Detected Order r</div>
              <div className="mt-1 text-base font-bold text-violet-300">r = {shorMetrics.period}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10px] uppercase text-slate-400">gcd(a^(r/2) - 1, N)</div>
              <div className="mt-1 text-base font-bold text-cyan-300">{shorMetrics.evenPeriod ? shorMetrics.f1 : "odd r — pick new a"}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10px] uppercase text-slate-400">gcd(a^(r/2) + 1, N)</div>
              <div className="mt-1 text-base font-bold text-emerald-300">{shorMetrics.evenPeriod ? shorMetrics.f2 : "odd r — pick new a"}</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-emerald-500/35 bg-slate-900/80 p-4 lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-white">3-Qubit Syndrome Playground (Z₀Z₁ &amp; Z₁Z₂)</div>
                <div className="text-[11px] text-slate-400">
                  Click any data qubit below to inject a Bit-Flip (X) noise error
                </div>
              </div>
              <span
                data-qec-syndrome="true"
                className="rounded-full border border-emerald-500/45 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-200"
              >
                Syndrome: {syndromeCode}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {([0, 1, 2] as const).map((idx) => (
                <button
                  key={idx}
                  type="button"
                  data-qec-qubit={idx}
                  onClick={() => setFlips((prev) => prev.map((v, i) => (i === idx ? !v : v)) as [boolean, boolean, boolean])}
                  className={`rounded-2xl border p-3.5 text-center transition ${
                    flips[idx]
                      ? "border-rose-500 bg-rose-500/20 text-rose-100"
                      : "border-emerald-500/40 bg-slate-950 text-emerald-200 hover:border-emerald-400"
                  }`}
                >
                  <Atom className="mx-auto h-5 w-5" />
                  <div className="mt-1 font-mono text-xs font-bold">Qubit q{idx}</div>
                  <div className="mt-0.5 text-[11px]">{flips[idx] ? "FLIPPED (X Error)" : "Clean |ψ⟩"}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className={`rounded-xl border p-3 ${s01 ? "border-amber-400 bg-amber-500/15 text-amber-200" : "border-slate-800 bg-slate-950 text-slate-300"}`}>
                Ancilla Z₀Z₁: <strong>{s01 ? "1 (Mismatch)" : "0 (Even Parity)"}</strong>
              </div>
              <div className={`rounded-xl border p-3 ${s12 ? "border-amber-400 bg-amber-500/15 text-amber-200" : "border-slate-800 bg-slate-950 text-slate-300"}`}>
                Ancilla Z₁Z₂: <strong>{s12 ? "1 (Mismatch)" : "0 (Even Parity)"}</strong>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-xs">
              <span className="font-semibold text-white">{diagnosedTarget}</span>
              <button
                type="button"
                onClick={() => setFlips([false, false, false])}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1 font-bold text-slate-950 hover:bg-emerald-400"
              >
                <RotateCcw className="h-3 w-3" />
                Apply Recovery
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-4 lg:col-span-6 space-y-4">
            <div className="text-sm font-bold text-white">Below-Threshold Surface Code Scaling</div>
            <div>
              <label className="mb-1 flex items-center justify-between text-xs text-slate-300">
                <span>Physical Gate Error p (Threshold p_th ≈ 1.0%)</span>
                <span className="font-mono font-bold text-cyan-300">{(physP * 100).toFixed(2)}%</span>
              </label>
              <input
                type="range"
                min={0.0005}
                max={0.015}
                step={0.0005}
                value={physP}
                onChange={(e) => setPhysP(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between text-xs text-slate-300">
                <span>Code Distance d (Physical qubits ≈ 2d² − 1)</span>
                <span className="font-mono font-bold text-violet-300">d = {distance} ({2 * distance * distance - 1} qubits)</span>
              </label>
              <input
                type="range"
                min={3}
                max={19}
                step={2}
                value={distance}
                onChange={(e) => setDistance(Number(e.target.value))}
                className="w-full accent-violet-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] text-slate-400">Regime</div>
                <div className={`mt-1 font-bold ${physP < pThreshold ? "text-emerald-300" : "text-rose-300"}`}>
                  {physP < pThreshold ? "BELOW Threshold (Wins!)" : "ABOVE Threshold (Noise Grows)"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] text-slate-400">Logical Error p_L</div>
                <div className="mt-1 font-bold text-white">{surfaceLogicalErr.toExponential(2)}</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs leading-relaxed text-slate-300">
              <strong>Takeaway:</strong> Parity checks never collapse superposition coefficients a and b—they only learn WHICH qubit flipped. Below ~1% physical error, adding distance d crushes logical failures exponentially!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
