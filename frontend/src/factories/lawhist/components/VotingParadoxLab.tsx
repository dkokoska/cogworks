import { useEffect, useState } from "react";
import { Scale } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { LawhistVotingResult } from "../../../core/types";

const PRESETS = [
  { id: "spoiler_effect", label: "Spoiler Effect (B)" },
  { id: "condorcet_cycle", label: "Condorcet Cycle (Arrow)" },
  { id: "polarized_center", label: "Center-Squeeze IRV" },
  { id: "consensus_majority", label: "Clear Majority" },
];

export function VotingParadoxLab({ initialPreset = "spoiler_effect" }: { initialPreset?: string }) {
  const [preset, setPreset] = useState(initialPreset);
  const [customMode, setCustomMode] = useState(false);
  const [wAbc, setWAbc] = useState(40);
  const [wBca, setWBca] = useState(35);
  const [wCab, setWCab] = useState(25);
  const [res, setRes] = useState<LawhistVotingResult | null>(null);

  useEffect(() => {
    setPreset(initialPreset);
    setCustomMode(false);
  }, [initialPreset]);

  useEffect(() => {
    let alive = true;
    const payload = customMode
      ? {
          ballots: [
            { ranking: ["A", "B", "C"], weight: wAbc },
            { ranking: ["B", "C", "A"], weight: wBca },
            { ranking: ["C", "A", "B"], weight: wCab },
          ],
        }
      : { preset };
    cogworksApi
      .runLawhistVotingLab(payload)
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [preset, customMode, wAbc, wBca, wCab]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-rose-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300">
              <Scale className="h-4 w-4" />
              <span>Play Lab 1 · Social Choice, Voting Paradoxes &amp; Arrow's Impossibility</span>
            </div>
            <h2 className="text-lg font-bold text-white">Run Plurality, IRV, Borda &amp; Pairwise Condorcet Side-by-Side</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setCustomMode(false);
                  setPreset(p.id);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  !customMode && preset === p.id ? "bg-rose-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCustomMode((p) => !p)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                customMode ? "border-amber-400 bg-amber-500/20 text-amber-200" : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              Custom Sliders
            </button>
          </div>
        </div>

        {customMode && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 mb-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1"><span>A &gt; B &gt; C voters</span><span className="font-mono text-rose-300">{wAbc}</span></div>
              <input type="range" min={0} max={80} step={2} value={wAbc} onChange={(e) => setWAbc(Number(e.target.value))} className="w-full accent-rose-400" />
            </div>
            <div>
              <div className="flex justify-between text-slate-300 mb-1"><span>B &gt; C &gt; A voters</span><span className="font-mono text-emerald-300">{wBca}</span></div>
              <input type="range" min={0} max={80} step={2} value={wBca} onChange={(e) => setWBca(Number(e.target.value))} className="w-full accent-emerald-400" />
            </div>
            <div>
              <div className="flex justify-between text-slate-300 mb-1"><span>C &gt; A &gt; B voters</span><span className="font-mono text-amber-300">{wCab}</span></div>
              <input type="range" min={0} max={80} step={2} value={wCab} onChange={(e) => setWCab(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>
          </div>
        )}

        {res && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center">
                <div className="text-[10px] uppercase text-slate-400">Plurality (First-Past-Post)</div>
                <div className="font-mono text-2xl font-bold text-rose-300">{res.plurality_winner}</div>
                <div className="font-mono text-[11px] text-slate-400">
                  A:{res.plurality_scores.A} · B:{res.plurality_scores.B} · C:{res.plurality_scores.C}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center">
                <div className="text-[10px] uppercase text-slate-400">Instant-Runoff (IRV)</div>
                <div className="font-mono text-2xl font-bold text-cyan-300">{res.irv_winner}</div>
                <div className="text-[11px] text-slate-400">{res.irv_rounds.length} counting round(s)</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center">
                <div className="text-[10px] uppercase text-slate-400">Borda Count (2/1/0 pts)</div>
                <div className="font-mono text-2xl font-bold text-amber-300">{res.borda_winner}</div>
                <div className="font-mono text-[11px] text-slate-400">
                  A:{res.borda_scores.A} · B:{res.borda_scores.B} · C:{res.borda_scores.C}
                </div>
              </div>
              <div className={`rounded-xl border p-3 text-center ${res.has_cycle ? "border-amber-500/50 bg-amber-950/25" : "border-emerald-500/40 bg-emerald-950/20"}`}>
                <div className="text-[10px] uppercase text-slate-300">Condorcet Pairwise</div>
                <div className={`font-mono text-2xl font-bold ${res.has_cycle ? "text-amber-300" : "text-emerald-300"}`}>
                  {res.condorcet_winner || "CYCLE!"}
                </div>
                <div className="text-[11px] text-slate-300">{res.has_cycle ? "Arrow Cycle A>B>C>A" : "Beats ALL rivals 1-on-1"}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                <div className="font-semibold text-rose-300 mb-2">Ranked Ballot Profile (Total = {res.total_votes} votes)</div>
                <div className="space-y-1.5">
                  {res.ballots.map((b, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono">
                      <span className="text-white font-bold">{b.ranking.join(" > ")}</span>
                      <span className="text-emerald-300">{b.weight} votes ({((b.weight / Math.max(1, res.total_votes)) * 100).toFixed(0)}%)</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                <div className="font-semibold text-amber-300 mb-2">Pairwise Condorcet Head-to-Head Matrix (Row beats Col)</div>
                <table className="w-full text-center font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-1">vs</th><th>A</th><th>B</th><th>C</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(["A", "B", "C"] as const).map((r) => (
                      <tr key={r} className="border-b border-slate-900">
                        <td className="py-1.5 font-bold text-white">{r}</td>
                        {(["A", "B", "C"] as const).map((c) => {
                          if (r === c) return <td key={c} className="text-slate-600">—</td>;
                          const win = res.pairwise[r][c] > res.pairwise[c][r];
                          return (
                            <td key={c} className={win ? "text-emerald-300 font-bold" : "text-rose-300/70"}>
                              {res.pairwise[r][c]}–{res.pairwise[c][r]}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
          </div>
        )}
      </div>
    </div>
  );
}
