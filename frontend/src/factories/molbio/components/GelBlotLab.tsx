import { useEffect, useState } from "react";
import { Dna, FlaskConical } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { MolbioCurriculum, MolbioGelResult } from "../../../core/types";

interface GelBlotLabProps {
  proteinPresets: MolbioCurriculum["protein_presets"];
  dnaPresets: MolbioCurriculum["dna_presets"];
  initialMode?: "protein" | "dna";
  initialProteinPreset?: string;
}

export function GelBlotLab({
  proteinPresets,
  dnaPresets,
  initialMode = "protein",
  initialProteinPreset,
}: GelBlotLabProps) {
  const [mode, setMode] = useState<"protein" | "dna">(initialMode);
  const [proteinPreset, setProteinPreset] = useState(initialProteinPreset || proteinPresets[0]?.id || "igg_antibody");
  const [gelCondition, setGelCondition] = useState<"native" | "sds_nonreducing" | "sds_reducing">("sds_reducing");
  const [blotType, setBlotType] = useState<"coomassie" | "western">("coomassie");

  const [dnaPreset, setDnaPreset] = useState(dnaPresets[0]?.id || "circular_plasmid_6kb");
  const [enzymes, setEnzymes] = useState<string[]>(["EcoRI"]);
  const [pcrCycles, setPcrCycles] = useState(10);
  const [deltaDeltaCt, setDeltaDeltaCt] = useState(-3.0);
  const [result, setResult] = useState<MolbioGelResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialProteinPreset) setProteinPreset(initialProteinPreset);
  }, [initialProteinPreset]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateMolbioGel({
        mode,
        protein_preset: proteinPreset,
        gel_condition: gelCondition,
        blot_type: blotType,
        dna_preset: dnaPreset,
        enzymes,
        pcr_cycles: pcrCycles,
        delta_delta_ct: deltaDeltaCt,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, proteinPreset, gelCondition, blotType, dnaPreset, enzymes, pcrCycles, deltaDeltaCt]);

  const toggleEnzyme = (enz: string) => {
    setEnzymes((prev) => (prev.includes(enz) ? prev.filter((x) => x !== enz) : [...prev, enz]));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
              Electrophoresis, SNoW DRoP Blots &amp; RT-qPCR Bench Simulator
            </div>
            <h2 className="text-base font-bold text-white">Predict Gel Bands, Disulfide Cleavage &amp; Restriction Cuts</h2>
          </div>
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("protein")}
              className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                mode === "protein" ? "bg-teal-500/25 text-teal-100" : "text-slate-400 hover:text-white"
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Protein SDS-PAGE &amp; Blot
            </button>
            <button
              type="button"
              onClick={() => setMode("dna")}
              className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                mode === "dna" ? "bg-cyan-500/25 text-cyan-100" : "text-slate-400 hover:text-white"
              }`}
            >
              <Dna className="h-3.5 w-3.5" />
              Restriction Digest &amp; RT-qPCR
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="min-w-0 space-y-4 lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
          {mode === "protein" ? (
            <>
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-slate-300">Protein Complex</div>
                <div className="space-y-1.5">
                  {proteinPresets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setProteinPreset(p.id)}
                      className={`min-h-[36px] w-full rounded-xl border px-3 py-2 text-left transition ${
                        proteinPreset === p.id
                          ? "border-teal-400 bg-teal-500/15 text-white font-semibold"
                          : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-slate-300">Gel Denaturation Condition</div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {(
                    [
                      ["native", "Native PAGE"],
                      ["sds_nonreducing", "SDS Non-Reducing"],
                      ["sds_reducing", "SDS + DTT (Reducing)"],
                    ] as const
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setGelCondition(id)}
                      className={`min-h-[36px] rounded-xl border px-2.5 py-1.5 font-semibold transition ${
                        gelCondition === id
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                          : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-slate-300">Visualization / Detection</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBlotType("coomassie")}
                    className={`min-h-[36px] rounded-xl border px-3 py-1.5 font-semibold transition ${
                      blotType === "coomassie" ? "border-indigo-400 bg-indigo-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                    }`}
                  >
                    Coomassie (All Protein)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBlotType("western")}
                    className={`min-h-[36px] rounded-xl border px-3 py-1.5 font-semibold transition ${
                      blotType === "western" ? "border-amber-400 bg-amber-500/20 text-amber-100" : "border-slate-800 bg-slate-950 text-slate-300"
                    }`}
                  >
                    Western Blot (Target Ab)
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-slate-300">DNA Substrate Topology</div>
                <div className="space-y-1.5">
                  {dnaPresets.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDnaPreset(d.id)}
                      className={`min-h-[36px] w-full rounded-xl border px-3 py-2 text-left transition ${
                        dnaPreset === d.id
                          ? "border-cyan-400 bg-cyan-500/15 text-white font-semibold"
                          : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-slate-300">Restriction Enzymes</div>
                <div className="flex flex-wrap gap-2">
                  {["EcoRI", "BamHI", "HindIII"].map((enz) => (
                    <button
                      key={enz}
                      type="button"
                      onClick={() => toggleEnzyme(enz)}
                      className={`min-h-[36px] rounded-xl border px-3 py-1.5 font-mono font-semibold transition ${
                        enzymes.includes(enz)
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                          : "border-slate-800 bg-slate-950 text-slate-400"
                      }`}
                    >
                      {enz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <label className="block space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>PCR Thermal Cycles (2^n)</span>
                    <span className="font-mono text-cyan-300">{pcrCycles} cycles</span>
                  </div>
                  <input type="range" min={1} max={30} value={pcrCycles} onChange={(e) => setPcrCycles(Number(e.target.value))} className="w-full accent-cyan-400" />
                </label>
                <label className="block space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>RT-qPCR ΔΔCt (Ct_tx − Ct_ctrl)</span>
                    <span className="font-mono text-emerald-300">{deltaDeltaCt.toFixed(1)}</span>
                  </div>
                  <input type="range" min={-5} max={5} step={0.5} value={deltaDeltaCt} onChange={(e) => setDeltaDeltaCt(Number(e.target.value))} className="w-full accent-emerald-400" />
                </label>
              </div>
            </>
          )}
        </div>

        {/* Right Gel Box + Band Readout */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {result && (
            <>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-white">
                    {result.mode === "protein" ? result.blot_label : `${result.topology?.toUpperCase()} DIGEST · ${result.cut_count} CUT(S)`}
                  </span>
                  <span className="rounded-lg border border-teal-500/40 bg-teal-500/15 px-2.5 py-0.5 font-mono text-teal-200">
                    {result.bands.length} Band{result.bands.length === 1 ? "" : "s"} Visible
                  </span>
                </div>

                {/* Dark Electrophoresis Gel SVG */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-center">
                  <div className="sm:col-span-7">
                    <svg viewBox="0 0 320 260" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
                      {/* Wells at top (− Cathode) */}
                      <text x="12" y="16" fill="#94a3b8" fontSize="9">− Cathode</text>
                      <text x="250" y="16" fill="#94a3b8" fontSize="9">+ Anode</text>
                      <rect x="65" y="14" width="52" height="10" rx="2" fill="#1e293b" stroke="#475569" />
                      <rect x="175" y="14" width="88" height="10" rx="2" fill="#1e293b" stroke="#475569" />
                      <text x="72" y="252" fill="#94a3b8" fontSize="9">Ladder</text>
                      <text x="196" y="252" fill="#2dd4bf" fontSize="9">Sample Lane</text>

                      {/* Ladder ticks */}
                      {result.ladder.map((tick) => {
                        const y = 26 + (tick.migration_pct / 100) * 208;
                        return (
                          <g key={tick.label}>
                            <rect x="69" y={y} width="44" height="3" rx="1.5" fill="#64748b" />
                            <text x="10" y={y + 4} fill="#94a3b8" fontSize="9" fontFamily="monospace">{tick.label}</text>
                          </g>
                        );
                      })}

                      {/* Sample migrating bands */}
                      {result.bands.map((band, idx) => {
                        const y = 26 + (band.migration_pct / 100) * 208;
                        const fillColor = result.mode === "dna" ? "#22d3ee" : blotType === "western" ? "#fbbf24" : "#2dd4bf";
                        return (
                          <g key={`${band.label}-${idx}`}>
                            <rect
                              x="179"
                              y={y - 2}
                              width="80"
                              height={Math.max(4, Math.round(band.intensity * 6))}
                              rx="2"
                              fill={fillColor}
                            />
                            <text x="266" y={y + 4} fill="#f8fafc" fontSize="9" fontFamily="monospace">
                              {band.size} {band.unit}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="sm:col-span-5 space-y-2 text-xs">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Detected Fragments</div>
                    {result.bands.map((b, i) => (
                      <div key={`${b.label}-${i}`} className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 flex items-center justify-between gap-2">
                        <span className="text-slate-200">{b.label}</span>
                        <span className="font-mono font-bold text-teal-300 shrink-0">{b.size} {b.unit}</span>
                      </div>
                    ))}
                    {result.mode === "dna" && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2.5">
                          <div className="text-[10px] text-cyan-300 uppercase">PCR 2^{result.pcr_cycles}</div>
                          <div className="font-mono text-sm font-bold text-white">{(result.pcr_copies ?? 0).toLocaleString()}×</div>
                        </div>
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                          <div className="text-[10px] text-emerald-300 uppercase">qPCR Fold Change</div>
                          <div className="font-mono text-sm font-bold text-white">{result.qpcr_fold_change}×</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-3 text-xs text-teal-100">
                {result.clinical_takeaway}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
