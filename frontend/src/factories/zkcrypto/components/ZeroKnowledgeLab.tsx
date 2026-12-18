import { useEffect, useMemo, useState } from "react";
import { Lock } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ZkcryptoCurriculum, ZkcryptoZkpResult } from "../../../core/types";
import { evaluateZkpProtocol } from "../zkcryptoMath";

const NODE_POS: { x: number; y: number }[] = [
  { x: 160, y: 36 },
  { x: 256, y: 158 },
  { x: 64, y: 158 },
  { x: 160, y: 78 },
  { x: 208, y: 136 },
  { x: 112, y: 136 },
];

const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 0],
  [3, 4],
  [4, 5],
  [5, 3],
  [0, 3],
  [1, 4],
  [2, 5],
];

const COLOR_HEX = ["#f43f5e", "#10b981", "#38bdf8"];

export function ZeroKnowledgeLab({
  presets,
  initialPreset,
}: {
  presets: ZkcryptoCurriculum["zkp_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "honest_20_rounds");
  const [honestProver, setHonestProver] = useState(matched?.honest_prover ?? true);
  const [rounds, setRounds] = useState(matched?.rounds ?? 20);
  const [seed, setSeed] = useState(matched?.seed ?? 42);
  const [backendEval, setBackendEval] = useState<ZkcryptoZkpResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setHonestProver(p.honest_prover);
    setRounds(p.rounds);
    setSeed(p.seed);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateZkcryptoZkp({ honest_prover: honestProver, rounds, seed })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [honestProver, rounds, seed]);

  const localRes = useMemo(
    () => evaluateZkpProtocol({ honestProver, rounds, seed }),
    [honestProver, rounds, seed]
  );

  const accepted = backendEval?.accepted ?? localRes.accepted;
  const caughtRound = backendEval ? backendEval.caught_round : localRes.caughtRound;
  const escapeProb = backendEval?.escape_prob_pct ?? localRes.escapeProbPct;
  const catchProb = backendEval?.catch_prob_pct ?? localRes.catchProbPct;
  const leakageBits = backendEval?.leakage_bits ?? localRes.leakageBits;
  const nodeColors = backendEval?.node_colors ?? localRes.nodeColors;
  const challengeEdge = backendEval?.challenge_edge ?? localRes.challengeEdge;
  const roundLog = backendEval?.round_log ?? localRes.roundLog;
  const soundnessCurve = backendEval?.soundness_curve ?? localRes.soundnessCurve;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setHonestProver(p.honest_prover);
    setRounds(p.rounds);
    setSeed(p.seed);
  };

  const curvePts = soundnessCurve
    .map((pt) => {
      const cx = 24 + ((pt.round - 1) / 39) * 268;
      const cy = 96 - (pt.escape_pct / 100) * 80;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
            Play Lab 3 · Graph 3-Coloring Zero-Knowledge Proof &amp; Soundness Amplification
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Committed graph nodes stay sealed behind locks except ONE random challenged edge per round — catching cheaters via (8/9)^R while leaking 0 bits!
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
                  ? "border-purple-400 bg-purple-500/20 text-purple-100"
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
              <Lock className="h-4 w-4 text-purple-400" />
              Committed 6-Node Prism · Challenged Edge ({challengeEdge.u}–{challengeEdge.v})
            </span>
            <span className="text-[11px] text-slate-400">Sealed nodes stay hidden</span>
          </div>

          <svg viewBox="0 0 320 190" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            {EDGES.map(([u, v], idx) => {
              const isChallenge =
                (u === challengeEdge.u && v === challengeEdge.v) ||
                (v === challengeEdge.u && u === challengeEdge.v);
              const isCheatingEdge = !honestProver && u === 4 && v === 5;
              return (
                <line
                  key={idx}
                  x1={NODE_POS[u].x}
                  y1={NODE_POS[u].y}
                  x2={NODE_POS[v].x}
                  y2={NODE_POS[v].y}
                  stroke={isChallenge ? (challengeEdge.valid ? "#34d399" : "#f43f5e") : isCheatingEdge ? "#fbbf24" : "#334155"}
                  strokeWidth={isChallenge ? 3.5 : 1.6}
                  strokeDasharray={isCheatingEdge && !isChallenge ? "3 2" : undefined}
                />
              );
            })}
            {NODE_POS.map((pos, id) => {
              const opened = id === challengeEdge.u || id === challengeEdge.v;
              const col = COLOR_HEX[nodeColors[id] ?? 0];
              return (
                <g key={id}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={14}
                    fill={opened ? col : "#0f172a"}
                    stroke={opened ? "#ffffff" : "#64748b"}
                    strokeWidth={opened ? 2.2 : 1.5}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    fill={opened ? "#090d16" : "#94a3b8"}
                    fontSize={10}
                    fontWeight="bold"
                  >
                    {opened ? `v${id}` : "🔒"}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="text-[11px] font-semibold text-slate-300 mb-1">
              Soundness Decay Curve (Cheater Escape Odds (8/9)^R vs Rounds)
            </div>
            <svg viewBox="0 0 308 110" className="w-full">
              <line x1={24} y1={16} x2={24} y2={96} stroke="#334155" strokeWidth={1} />
              <line x1={24} y1={96} x2={292} y2={96} stroke="#334155" strokeWidth={1} />
              <polyline fill="none" stroke="#c084fc" strokeWidth={2} points={curvePts} />
              <circle
                cx={24 + ((rounds - 1) / 39) * 268}
                cy={96 - (escapeProb / 100) * 80}
                r={4.2}
                fill="#f43f5e"
                stroke="#fff"
              />
              <text x={28} y={14} fill="#94a3b8" fontSize={8.5}>
                100%
              </text>
              <text x={232} y={107} fill="#94a3b8" fontSize={8.5}>
                R = 40 rounds
              </text>
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Verification Verdict</div>
              <div className={`mt-1 text-base font-bold ${accepted ? "text-emerald-300" : "text-rose-300"}`}>
                {accepted ? "ACCEPTED" : `REJECTED (Rd ${caughtRound})`}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Witness leaked: {leakageBits.toFixed(1)} bits
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Cheater Escape Risk</div>
              <div className="mt-1 text-base font-bold text-purple-300">
                {escapeProb.toFixed(2)}%
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Theoretical catch prob: {catchProb.toFixed(2)}%
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">Prover Integrity</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setHonestProver(true)}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                    honestProver ? "border-emerald-400 bg-emerald-500/20 text-emerald-100" : "border-slate-700 text-slate-300"
                  }`}
                >
                  Honest Prover (0 bad edges)
                </button>
                <button
                  type="button"
                  onClick={() => setHonestProver(false)}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                    !honestProver ? "border-rose-400 bg-rose-500/20 text-rose-100" : "border-slate-700 text-slate-300"
                  }`}
                >
                  Cheater Prover (edge 4–5 clash)
                </button>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Challenge Rounds R</span>
                <span className="font-mono text-purple-300">{rounds}</span>
              </div>
              <input
                type="range"
                min={1}
                max={40}
                step={1}
                value={rounds}
                onChange={(e) => setRounds(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Opened Challenge Transcript (First {roundLog.length} Rounds)
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono">
              {roundLog.map((r) => (
                <div
                  key={r.round}
                  className={`rounded border px-2 py-1 ${
                    r.valid ? "border-slate-800 bg-slate-950/80 text-slate-300" : "border-rose-500/70 bg-rose-950/50 text-rose-200"
                  }`}
                >
                  R{r.round}: e({r.u},{r.v}) {r.valid ? "✓" : "CLASH"}
                </div>
              ))}
            </div>
            {activePreset && (
              <p className="mt-2 text-xs text-slate-300 border-t border-slate-800 pt-2">{activePreset.note}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
