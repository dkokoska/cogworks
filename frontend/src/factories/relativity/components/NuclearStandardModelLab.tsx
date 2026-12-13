import { useCallback, useEffect, useState } from "react";
import { Atom, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { RelativityParticlesResult } from "../../../core/types";

export function NuclearStandardModelLab({ initialReactionId }: { initialReactionId?: string }) {
  const { learningMode } = useLearningMode();
  const [reactionId, setReactionId] = useState(initialReactionId || "dt_fusion");
  const [halfLife, setHalfLife] = useState(10);
  const [elapsed, setElapsed] = useState(20);
  const [familyFilter, setFamilyFilter] = useState<string>("all");
  const [result, setResult] = useState<RelativityParticlesResult | null>(null);

  useEffect(() => {
    if (initialReactionId) setReactionId(initialReactionId);
  }, [initialReactionId]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzeRelativityParticles({
      reaction_id: reactionId,
      half_life_s: halfLife,
      initial_nuclei: 1000,
      elapsed_s: elapsed,
    });
    setResult(res);
  }, [reactionId, halfLife, elapsed]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  const particles = (result?.standard_model || []).filter(
    (p) => familyFilter === "all" || p.family === familyFilter
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Play Lab 3 · Nuclear Binding &amp; Standard Model</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Fe-56 Binding Peak, Mass-Defect Reactions &amp; 17 Fundamental Fields</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              ["dt_fusion", "D–T Fusion"],
              ["pp_chain", "Solar p–p Chain"],
              ["u235_fission", "U-235 Fission"],
              ["he4_triple_alpha", "Triple-Alpha Carbon"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setReactionId(id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  reactionId === id ? "border-emerald-400/60 bg-emerald-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            Both climbing uphill from Hydrogen (Fusion) and dropping downhill from Uranium (Fission) move nuclei toward Iron-56 (~8.79 MeV/u)—turning missing mass Δm directly into E = Δmc²!
          </div>
        )}
      </div>

      {result && (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-emerald-300">{result.reaction.kind}</div>
                <div className="text-sm font-bold text-white">{result.reaction.name}</div>
                <div className="font-mono text-cyan-300">{result.reaction.equation}</div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2"><div className="text-slate-400">Mass Converted</div><strong className="text-amber-300">{result.reaction.mass_defect_pct}% Δm</strong></div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2"><div className="text-slate-400">Yield</div><strong className="text-emerald-300">{result.reaction.q_mev} MeV</strong></div>
                </div>
                <p className="text-slate-300">{result.reaction.summary}</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs"><span className="text-slate-200">Radioactive Half-Life t₁/₂</span><span className="font-mono text-cyan-300">{halfLife} s</span></div>
                <input type="range" min={2} max={40} value={halfLife} onChange={(e) => setHalfLife(Number(e.target.value))} className="w-full accent-cyan-400" />
                <div className="flex justify-between text-xs"><span className="text-slate-200">Elapsed Time t</span><span className="font-mono text-pink-300">{elapsed} s → {result.remaining_at_elapsed} / 1000 ({result.remaining_pct}%)</span></div>
                <input type="range" min={0} max={80} value={elapsed} onChange={(e) => setElapsed(Number(e.target.value))} className="w-full accent-pink-400" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-200">
                <Sparkles className="h-4 w-4 text-emerald-400" />
                <span>Binding Energy Per Nucleon (MeV) — Fe-56 Peak at 8.79 MeV</span>
              </div>
              <svg viewBox="0 0 640 235" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  points={result.binding_curve
                    .map((pt, idx) => `${45 + (idx / (result.binding_curve.length - 1)) * 555},${200 - (pt.mev_per_nucleon / 9.5) * 165}`)
                    .join(" ")}
                />
                {result.binding_curve.map((pt, idx) => {
                  const x = 45 + (idx / (result.binding_curve.length - 1)) * 555;
                  const y = 200 - (pt.mev_per_nucleon / 9.5) * 165;
                  const isFe = pt.a === 56;
                  return (
                    <g key={pt.isotope}>
                      <circle cx={x} cy={y} r={isFe ? 6 : 3.5} fill={isFe ? "#fbbf24" : "#34d399"} />
                      {(isFe || idx % 2 === 0 || idx === result.binding_curve.length - 1) && (
                        <text x={x} y={y - 9} textAnchor="middle" fill={isFe ? "#fde047" : "#94a3b8"} fontSize={8.5}>
                          {pt.isotope.split(" ")[0]}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Atom className="h-4 w-4 text-indigo-400" />
                <span>17 Standard Model Quantum Fields ({particles.length} Shown)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["all", "Quark", "Lepton", "Gauge Boson", "Scalar Boson"].map((fam) => (
                  <button
                    key={fam}
                    type="button"
                    onClick={() => setFamilyFilter(fam)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      familyFilter === fam ? "border-indigo-400/60 bg-indigo-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                    }`}
                  >
                    {fam === "all" ? "All 17 Fields" : fam}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              {particles.map((pt) => (
                <div key={pt.symbol} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-base font-bold text-pink-300">{pt.symbol}</span>
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-indigo-300">{pt.family}</span>
                  </div>
                  <div className="font-bold text-white">{pt.name}</div>
                  <div className="text-[11px] text-slate-400">q={pt.charge} · spin {pt.spin} · {pt.mass}</div>
                  <p className="text-[11px] text-slate-300">{pt.role}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
