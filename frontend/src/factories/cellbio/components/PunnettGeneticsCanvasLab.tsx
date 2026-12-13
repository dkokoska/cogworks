import { useEffect, useMemo, useState } from "react";
import { Dna, Play, RotateCcw } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

type Genotype = "AA" | "Aa" | "aa";

const GAMETES: Record<Genotype, [string, string]> = {
  AA: ["A", "A"],
  Aa: ["A", "a"],
  aa: ["a", "a"],
};

function normPair(g1: string, g2: string): Genotype {
  if (g1 === "A" && g2 === "A") return "AA";
  if (g1 === "a" && g2 === "a") return "aa";
  return "Aa";
}

export function PunnettGeneticsCanvasLab() {
  const [parent1, setParent1] = useState<Genotype>("Aa");
  const [parent2, setParent2] = useState<Genotype>("Aa");
  const [draws, setDraws] = useState<{ AA: number; Aa: number; aa: number }>({ AA: 0, Aa: 0, aa: 0 });
  const [seen, setSeen] = useState({ carrierCross: false, sim100: false, allDom: false });

  const cells = useMemo(() => {
    const p1g = GAMETES[parent1];
    const p2g = GAMETES[parent2];
    const list: Genotype[] = [];
    for (const a1 of p1g) {
      for (const a2 of p2g) {
        list.push(normPair(a1, a2));
      }
    }
    const counts = { AA: 0, Aa: 0, aa: 0 };
    for (const c of list) counts[c]++;
    return { p1g, p2g, list, counts };
  }, [parent1, parent2]);

  const totalDraws = draws.AA + draws.Aa + draws.aa;

  useEffect(() => {
    if (parent1 === "Aa" && parent2 === "Aa") setSeen((s) => (s.carrierCross ? s : { ...s, carrierCross: true }));
    if (parent1 === "AA" || parent2 === "AA") setSeen((s) => (s.allDom ? s : { ...s, allDom: true }));
    if (totalDraws >= 100) setSeen((s) => (s.sim100 ? s : { ...s, sim100: true }));
  }, [parent1, parent2, totalDraws]);

  const runSimulation = (n: number) => {
    const p1g = GAMETES[parent1];
    const p2g = GAMETES[parent2];
    let aa0 = 0;
    let Aa0 = 0;
    let aaRec = 0;
    for (let i = 0; i < n; i++) {
      const child = normPair(p1g[Math.random() < 0.5 ? 0 : 1], p2g[Math.random() < 0.5 ? 0 : 1]);
      if (child === "AA") aa0++;
      else if (child === "Aa") Aa0++;
      else aaRec++;
    }
    setDraws((prev) => ({ AA: prev.AA + aa0, Aa: prev.Aa + Aa0, aa: prev.aa + aaRec }));
  };

  const domPct = Math.round(((cells.counts.AA + cells.counts.Aa) / 4) * 100);
  const recPct = 100 - domPct;

  const challenges: PlayChallengeItem[] = [
    { id: "carrier", title: "Explore Classic Aa × Aa Carrier Cross (25% aa)", hint: "Set both parents to Aa.", achieved: seen.carrierCross },
    { id: "allDom", title: "Lock 100% Dominant Offspring With an AA Parent", hint: "Switch either parent to homozygous AA.", achieved: seen.allDom },
    { id: "sim100", title: "Sample +100 Offspring & Compare Real vs Theoretical", hint: "Click +100 Offspring to watch frequencies settle.", achieved: seen.sim100 },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Dna className="h-4 w-4 text-emerald-400" />
              Punnett Square &amp; Mendelian Probability Lab
            </div>
            <p className="text-xs text-slate-400">
              Choose parent genotypes (`AA`, `Aa`, `aa`), inspect the 2×2 gamete cross, and simulate 100 births to watch frequencies converge!
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => runSimulation(100)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <Play className="h-3.5 w-3.5" /> +100 Offspring
            </button>
            <button
              onClick={() => setDraws({ AA: 0, Aa: 0, aa: 0 })}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear Sample
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
                <div className="mb-1.5 text-[11px] font-bold uppercase text-sky-300">Parent 1 (Rows)</div>
                <div className="flex gap-1.5">
                  {(["AA", "Aa", "aa"] as Genotype[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => { setParent1(g); setDraws({ AA: 0, Aa: 0, aa: 0 }); }}
                      className={`flex-1 rounded-lg border py-1.5 font-mono text-xs font-bold ${
                        parent1 === g ? "border-sky-400 bg-sky-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-400"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
                <div className="mb-1.5 text-[11px] font-bold uppercase text-amber-300">Parent 2 (Cols)</div>
                <div className="flex gap-1.5">
                  {(["AA", "Aa", "aa"] as Genotype[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => { setParent2(g); setDraws({ AA: 0, Aa: 0, aa: 0 }); }}
                      className={`flex-1 rounded-lg border py-1.5 font-mono text-xs font-bold ${
                        parent2 === g ? "border-amber-400 bg-amber-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-400"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2x2 Punnett Grid */}
            <div className="rounded-2xl border border-slate-800 bg-[#060b16] p-4">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="flex items-center justify-center text-xs font-bold text-slate-500">{parent1} × {parent2}</div>
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 py-2 font-mono text-sm font-bold text-amber-300">{cells.p2g[0]}</div>
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 py-2 font-mono text-sm font-bold text-amber-300">{cells.p2g[1]}</div>

                <div className="flex items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 py-4 font-mono text-sm font-bold text-sky-300">{cells.p1g[0]}</div>
                {cells.list.slice(0, 2).map((box, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border py-4 font-mono text-lg font-extrabold ${
                      box === "aa"
                        ? "border-purple-500/40 bg-purple-500/15 text-purple-200"
                        : box === "Aa"
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                          : "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                    }`}
                  >
                    {box}
                    <div className="mt-0.5 text-[10px] font-sans font-semibold opacity-75">
                      {box === "aa" ? "Recessive" : box === "Aa" ? "Carrier (Dom)" : "Dominant"}
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 py-4 font-mono text-sm font-bold text-sky-300">{cells.p1g[1]}</div>
                {cells.list.slice(2, 4).map((box, i) => (
                  <div
                    key={i + 2}
                    className={`rounded-xl border py-4 font-mono text-lg font-extrabold ${
                      box === "aa"
                        ? "border-purple-500/40 bg-purple-500/15 text-purple-200"
                        : box === "Aa"
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                          : "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                    }`}
                  >
                    {box}
                    <div className="mt-0.5 text-[10px] font-sans font-semibold opacity-75">
                      {box === "aa" ? "Recessive" : box === "Aa" ? "Carrier (Dom)" : "Dominant"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 xl:col-span-5">
            <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
              <div className="text-[10px] uppercase text-slate-400">Theoretical Odds</div>
              <div className="mt-1 grid grid-cols-3 gap-2 text-center font-mono text-xs">
                <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-200">
                  <div className="font-bold">AA</div>
                  <div>{cells.counts.AA * 25}%</div>
                </div>
                <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-200">
                  <div className="font-bold">Aa</div>
                  <div>{cells.counts.Aa * 25}%</div>
                </div>
                <div className="rounded-lg bg-purple-500/10 p-2 text-purple-200">
                  <div className="font-bold">aa</div>
                  <div>{cells.counts.aa * 25}%</div>
                </div>
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-300">
                <span>Dominant Trait: <strong className="text-emerald-300">{domPct}%</strong></span>
                <span>Recessive Trait: <strong className="text-purple-300">{recPct}%</strong></span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
              <div className="flex items-center justify-between">
                <div className="text-[10px] uppercase text-slate-400">Simulated Offspring</div>
                <div className="font-mono text-xs font-bold text-slate-200">n = {totalDraws}</div>
              </div>
              <div className="mt-2 space-y-2 text-xs">
                {(["AA", "Aa", "aa"] as Genotype[]).map((g) => {
                  const pct = totalDraws > 0 ? Math.round((draws[g] / totalDraws) * 100) : 0;
                  const barColor = g === "AA" ? "bg-cyan-500" : g === "Aa" ? "bg-emerald-500" : "bg-purple-500";
                  return (
                    <div key={g}>
                      <div className="flex justify-between font-mono text-slate-300">
                        <span>{g} ({draws[g]})</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="mt-0.5 h-2 overflow-hidden rounded-full bg-slate-800">
                        <div className={`h-full ${barColor} transition-all`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="cellbio"
        factoryName="Cell Biology & Genetics"
        accentColor="#22c55e"
        tabId="punnett-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Probability & Stats: Law of Large Numbers Convergence",
            factoryId: "probstats",
            tab: "montecarlo-lab",
            note: "Small families wander randomly, while +100 Punnett draws lock straight onto 25% / 50% / 25%!",
          },
          {
            label: "Biochemistry: DNA Codons Into Folded Enzymes",
            factoryId: "biochem",
            tab: "codon-lab",
            note: "See how dominant vs recessive allele letters change amino acid chemistry and enzyme shape!",
          },
        ]}
      />
    </div>
  );
}
