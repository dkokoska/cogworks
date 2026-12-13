import { useCallback, useEffect, useState } from "react";
import { Cpu, Scale } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { PhilosophyContractMindResult } from "../../../core/types";

export function ContractMindLab({ initialMode }: { initialMode?: "veil" | "mind_freewill" }) {
  const { learningMode } = useLearningMode();
  const [mode, setMode] = useState<"veil" | "mind_freewill">(initialMode || "veil");

  // Veil of Ignorance sliders
  const [inequalitySpread, setInequalitySpread] = useState<number>(70);
  const [riskAversion, setRiskAversion] = useState<number>(75);
  const [luckWeight, setLuckWeight] = useState<number>(65);
  const [taxRedistribution, setTaxRedistribution] = useState<number>(35);
  const [growthPenalty, setGrowthPenalty] = useState<number>(20);

  // Mind & Free Will sliders
  const [physicalDeterminism, setPhysicalDeterminism] = useState<number>(75);
  const [substrateIndependence, setSubstrateIndependence] = useState<number>(70);
  const [qualiaIrreducibility, setQualiaIrreducibility] = useState<number>(55);
  const [selfContinuity, setSelfContinuity] = useState<number>(40);

  const [result, setResult] = useState<PhilosophyContractMindResult | null>(null);

  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  const runAnalysis = useCallback(async () => {
    const res = await cogworksApi.analyzePhilosophyContractMind({
      mode,
      inequality_spread: inequalitySpread,
      risk_aversion: riskAversion,
      luck_weight: luckWeight,
      tax_redistribution: taxRedistribution,
      growth_penalty: growthPenalty,
      physical_determinism: physicalDeterminism,
      substrate_independence: substrateIndependence,
      qualia_irreducibility: qualiaIrreducibility,
      self_continuity: selfContinuity,
    });
    setResult(res);
  }, [
    mode,
    inequalitySpread,
    riskAversion,
    luckWeight,
    taxRedistribution,
    growthPenalty,
    physicalDeterminism,
    substrateIndependence,
    qualiaIrreducibility,
    selfContinuity,
  ]);

  useEffect(() => {
    runAnalysis();
  }, [runAnalysis]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">Play Lab 3 · Political Justice &amp; Philosophy of Mind</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Rawls&apos; Veil of Ignorance vs. Mind, AI &amp; Free-Will Workbench</h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("veil")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                mode === "veil" ? "border-amber-400/60 bg-amber-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-300"
              }`}
            >
              <Scale className="h-3.5 w-3.5" /> Veil of Ignorance
            </button>
            <button
              type="button"
              onClick={() => setMode("mind_freewill")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                mode === "mind_freewill" ? "border-cyan-400/60 bg-cyan-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-300"
              }`}
            >
              <Cpu className="h-3.5 w-3.5" /> Mind, AI &amp; Free Will
            </button>
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            {mode === "veil"
              ? "Behind Rawls' Veil, you don't know if you'll land in Q1 (Bottom 20%) or Q5 (Top 20%). Adjust Risk Aversion & Birth-Luck Weight to watch Rawls Maximin, Harsanyi Average Utility, and Nozick Entitlement battle."
              : "Decouple Physical Determinism, Substrate Independence, Qualia Irreducibility, and Fixed Self Continuity—watching Compatibilism, Anattā, Panpsychism & Frontier AI Agents shift live."}
          </div>
        )}
      </div>

      {mode === "veil" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            {[
              ["Pre-Tax Market Inequality", inequalitySpread, setInequalitySpread, 10, 95],
              ["Veil Risk Aversion", riskAversion, setRiskAversion, 0, 100],
              ["Role of Birth & DNA Luck", luckWeight, setLuckWeight, 0, 100],
              ["Baseline Redistribution Rate", taxRedistribution, setTaxRedistribution, 0, 70],
              ["Incentive / Growth Drag", growthPenalty, setGrowthPenalty, 0, 50],
            ].map(([label, val, setter, min, max]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-amber-300">{val as number}%</span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
            ))}

            {result?.mode === "veil" && result.winner && (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Chosen Behind the Veil</div>
                <div className="font-bold text-white">{result.winner.name}</div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-slate-400">Sen Capabilities Floor</div>
                    <div className="font-mono font-bold text-emerald-300">{result.sen_capabilities_floor}</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-slate-400">Ubuntu Solidarity</div>
                    <div className="font-mono font-bold text-purple-300">{result.ubuntu_solidarity_index}%</div>
                  </div>
                </div>
                <p className="text-slate-300">{result.critique}</p>
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Quintile Welfare Distribution (Q1 Worst-Off → Q5 Top 20%)</div>
            {result?.mode === "veil" && result.contracts && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {result.contracts.map((c) => {
                  const isWinner = result.winner?.id === c.id;
                  return (
                    <div
                      key={c.id}
                      className={`rounded-xl border p-3.5 space-y-3 ${
                        isWinner ? "border-amber-400/60 bg-slate-950" : "border-slate-800 bg-slate-950/70"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-white">{c.name}</span>
                          {isWinner && <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">Winner</span>}
                        </div>
                        <div className="mt-1 flex gap-3 text-[11px] text-slate-400">
                          <span>Q1: <strong className="text-white">{c.floor_q1}</strong></span>
                          <span>Mean: <strong className="text-white">{c.mean_welfare}</strong></span>
                          <span>Gini: <strong className="text-white">{c.gini}</strong></span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {c.quintiles.map((val, qi) => (
                          <div key={qi} className="space-y-0.5">
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>{result.quintile_labels?.[qi] || `Q${qi + 1}`}</span>
                              <span className="font-mono text-slate-200">{val}</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                              <div className="h-full rounded-full" style={{ width: `${Math.min(100, (val / 220) * 100)}%`, backgroundColor: c.accent }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-[11px] leading-relaxed text-slate-300">{c.rationale}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            {[
              ["Physical Determinism", physicalDeterminism, setPhysicalDeterminism],
              ["Substrate Independence (Silicon = Carbon)", substrateIndependence, setSubstrateIndependence],
              ["Qualia Irreducibility (Hard Problem)", qualiaIrreducibility, setQualiaIrreducibility],
              ["Fixed Substantial Self / Ego", selfContinuity, setSelfContinuity],
            ].map(([label, val, setter]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-cyan-300">{val as number}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
            ))}

            {result?.mode === "mind_freewill" && result.top_theory && (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Best-Fitting Ontology</div>
                <div className="font-bold text-white">{result.top_theory.name} ({result.top_theory.fit_pct}%)</div>
                <p className="text-slate-300">{result.top_theory.summary}</p>
                <p className="border-t border-slate-800 pt-2 text-[11px] text-purple-200">{result.bridge_note}</p>
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-8">
            {result?.mode === "mind_freewill" && (
              <>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Metaphysical &amp; Agency Theory Fit</div>
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {result.theories?.map((th) => (
                      <div key={th.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5 text-xs">
                        <div className="flex justify-between font-bold text-white">
                          <span>{th.name}</span>
                          <span className="font-mono text-cyan-300">{th.fit_pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div className="h-full rounded-full bg-cyan-400 transition-all" style={{ width: `${th.fit_pct}%` }} />
                        </div>
                        <p className="text-[11px] text-slate-300">{th.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Edge-Case Entity Verdict Matrix</div>
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {result.entities?.map((en) => (
                      <div key={en.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-1.5">
                        <div className="font-bold text-white">{en.name}</div>
                        <div className="flex flex-wrap gap-2 text-[11px]">
                          <span className="rounded bg-slate-900 px-2 py-0.5 text-cyan-300">Agency {en.agency_score}%</span>
                          <span className="rounded bg-slate-900 px-2 py-0.5 text-purple-300">Qualia Prob {en.phenomenal_prob}%</span>
                          <span className="rounded bg-slate-900 px-2 py-0.5 text-emerald-300">Moral Status {en.moral_patiency}%</span>
                        </div>
                        <p className="text-[11px] text-slate-300">{en.verdict}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
