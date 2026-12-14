import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { InfoKlResult } from "../../../core/types";

const LABELS = ["Token A", "Token B", "Token C", "Token D"];

const PRESETS = [
  { label: "Calibrated Match", p: [0.7, 0.2, 0.08, 0.02], q: [0.7, 0.2, 0.08, 0.02] },
  { label: "Hallucination Blindspot", p: [0.75, 0.15, 0.08, 0.02], q: [0.04, 0.46, 0.3, 0.2] },
  { label: "Uniform Naive Hedge", p: [0.82, 0.1, 0.05, 0.03], q: [0.25, 0.25, 0.25, 0.25] },
  { label: "Mode-Collapse Test", p: [0.45, 0.45, 0.05, 0.05], q: [0.9, 0.04, 0.03, 0.03] },
];

export function KlPerplexityLab({
  initialP = [0.7, 0.2, 0.08, 0.02],
  initialQ = [0.4, 0.3, 0.2, 0.1],
}: {
  initialP?: number[];
  initialQ?: number[];
}) {
  const [pWeights, setPWeights] = useState<number[]>(initialP);
  const [qWeights, setQWeights] = useState<number[]>(initialQ);
  const [data, setData] = useState<InfoKlResult | null>(null);

  useEffect(() => {
    setPWeights(initialP);
    setQWeights(initialQ);
  }, [initialP, initialQ]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeInfoKl({
        p_weights: pWeights,
        q_weights: qWeights,
        labels: LABELS,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [pWeights, qWeights]);

  const bd = data?.breakdown || [];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
              <Sparkles className="h-4 w-4" /> Cross-Entropy H(P, Q), KL Asymmetry &amp; LLM Perplexity (2^H)
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">Compare True Next-Token Reality P vs AI Model Forecast Q</h3>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {PRESETS.map((pr) => (
              <button
                key={pr.label}
                type="button"
                onClick={() => {
                  setPWeights(pr.p);
                  setQWeights(pr.q);
                }}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-semibold text-slate-200 hover:border-indigo-400/60"
              >
                {pr.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-5 text-xs">
            <div className="font-bold text-slate-200">Adjust Unnormalized Token Weights (Auto-Normalized)</div>
            {LABELS.map((lbl, idx) => (
              <div key={lbl} className="grid grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                <label className="space-y-1">
                  <div className="flex justify-between"><span className="text-emerald-300">True P · {lbl.slice(-1)}</span><span className="font-mono">{pWeights[idx]?.toFixed(2)}</span></div>
                  <input
                    type="range"
                    min={0.01}
                    max={1}
                    step={0.02}
                    value={pWeights[idx] ?? 0.25}
                    onChange={(e) => {
                      const next = [...pWeights];
                      next[idx] = Number(e.target.value);
                      setPWeights(next);
                    }}
                    className="w-full accent-emerald-400"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between"><span className="text-indigo-300">Model Q · {lbl.slice(-1)}</span><span className="font-mono">{qWeights[idx]?.toFixed(2)}</span></div>
                  <input
                    type="range"
                    min={0.01}
                    max={1}
                    step={0.02}
                    value={qWeights[idx] ?? 0.25}
                    onChange={(e) => {
                      const next = [...qWeights];
                      next[idx] = Number(e.target.value);
                      setQWeights(next);
                    }}
                    className="w-full accent-indigo-400"
                  />
                </label>
              </div>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-7 text-xs">
            {data && (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-[10px] uppercase text-slate-400">True H(P)</div>
                  <div className="font-mono text-lg font-extrabold text-emerald-300">{data.h_p_bits} b</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-[10px] uppercase text-slate-400">Cross-Entropy H(P,Q)</div>
                  <div className="font-mono text-lg font-extrabold text-indigo-300">{data.cross_entropy_bits} b</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-[10px] uppercase text-slate-400">Forward KL(P||Q)</div>
                  <div className="font-mono text-lg font-extrabold text-rose-300">{data.forward_kl_bits} b</div>
                  <div className="text-[10px] text-slate-400">Rev KL(Q||P): {data.reverse_kl_bits}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-[10px] uppercase text-slate-400">Perplexity (2^H)</div>
                  <div className="font-mono text-lg font-extrabold text-amber-300">{data.perplexity}</div>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-[#070b14] p-4 space-y-3">
              <div className="flex justify-between font-bold text-white">
                <span>Normalized Probability Comparison</span>
                <span className="text-slate-400">Green = True P · Indigo = Model Q</span>
              </div>
              <div className="space-y-2.5">
                {bd.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-semibold text-white">{row.label}</span>
                      <span className="font-mono text-slate-300">P {(row.p * 100).toFixed(1)}% vs Q {(row.q * 100).toFixed(1)}% · Loss contrib {(row.p * row.surprise_q_bits).toFixed(2)}b</span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-2 rounded bg-slate-800"><div className="h-2 rounded bg-emerald-400" style={{ width: `${Math.round(row.p * 100)}%` }} /></div>
                      <div className="h-2 rounded bg-slate-800"><div className="h-2 rounded bg-indigo-400" style={{ width: `${Math.round(row.q * 100)}%` }} /></div>
                    </div>
                  </div>
                ))}
              </div>
              {data && <div className="rounded-lg border border-indigo-500/30 bg-indigo-950/20 p-3 text-slate-200">{data.verdict} — {data.intuition}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
