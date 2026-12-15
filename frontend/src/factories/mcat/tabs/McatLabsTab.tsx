import { useCallback, useEffect, useState } from "react";
import { Activity, ArrowRight, BookOpen, Calculator, CheckCircle2, Clock, FlaskConical, RotateCcw, XCircle, Zap } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { selectPendingCodexChapter } from "../../../core/components/LoreCodexTab";
import { FACTORY_META_MAP } from "../../../core/factoryTaxonomy";
import { useNavigation } from "../../../core/navigation";
import type {
  McatBiochemLabResult,
  McatCurriculum,
  McatKineticsPhysioResult,
  McatMentalMathCheckResult,
  McatMentalMathDrill,
} from "../../../core/types";

type LabSubTab = "biochem-buffer" | "kinetics-physio" | "equations" | "mental-math";

export function McatLabsTab({
  curriculum,
  initialSubTab,
}: {
  curriculum: McatCurriculum | null;
  initialSubTab?: LabSubTab;
}) {
  const { launchFactory } = useNavigation();
  const [subTab, setSubTab] = useState<LabSubTab>(initialSubTab || "biochem-buffer");

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);

  // Sub-lab 4: No-Calculator Mental Math & Units Speed Lab
  const mathDrills: McatMentalMathDrill[] = curriculum?.mental_math_drills || [];
  const [mathIndex, setMathIndex] = useState(0);
  const [mathElapsedSec, setMathElapsedSec] = useState(0);
  const [mathRunning, setMathRunning] = useState(false);
  const [mathSelected, setMathSelected] = useState<number | null>(null);
  const [mathCheck, setMathCheck] = useState<McatMentalMathCheckResult | null>(null);
  const [mathStats, setMathStats] = useState<{ correct: number; total: number; totalSec: number }>({
    correct: 0,
    total: 0,
    totalSec: 0,
  });
  const [showCheatSheet, setShowCheatSheet] = useState(false);

  const activeMathDrill = mathDrills.length > 0 ? mathDrills[mathIndex % mathDrills.length] : null;

  useEffect(() => {
    if (subTab === "mental-math" && activeMathDrill && !mathCheck) {
      setMathRunning(true);
    } else {
      setMathRunning(false);
    }
  }, [subTab, activeMathDrill, mathCheck]);

  useEffect(() => {
    if (!mathRunning || subTab !== "mental-math" || mathCheck) return;
    const handle = window.setInterval(() => {
      setMathElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(handle);
  }, [mathRunning, subTab, mathCheck]);

  const handleSelectMathOption = async (idx: number) => {
    if (!activeMathDrill || mathCheck) return;
    setMathSelected(idx);
    setMathRunning(false);
    const res = await cogworksApi.checkMcatMentalMath(activeMathDrill.id, idx);
    setMathCheck(res);
    setMathStats((prev) => ({
      correct: prev.correct + (res.is_correct ? 1 : 0),
      total: prev.total + 1,
      totalSec: prev.totalSec + mathElapsedSec,
    }));
  };

  const handleNextMathDrill = () => {
    setMathIndex((prev) => (prev + 1) % Math.max(1, mathDrills.length));
    setMathElapsedSec(0);
    setMathSelected(null);
    setMathCheck(null);
    setMathRunning(true);
  };

  // Sub-lab 1: Henderson-Hasselbalch + Peptide pI & Gel Migration
  const [pka, setPka] = useState(4.76);
  const [acidM, setAcidM] = useState(0.25);
  const [baseM, setBaseM] = useState(0.25);
  const [phTarget, setPhTarget] = useState(7.4);
  const [peptideSeq, setPeptideSeq] = useState("DEKRH");
  const [aaFilter, setAaFilter] = useState("all");
  const [bufResult, setBufResult] = useState<McatBiochemLabResult | null>(null);

  const runBufferSim = useCallback(async () => {
    const res = await cogworksApi.analyzeMcatBiochemBuffer({
      pka,
      acid_m: acidM,
      base_m: baseM,
      ph_target: phTarget,
      peptide_seq: peptideSeq,
    });
    setBufResult(res);
  }, [pka, acidM, baseM, phTarget, peptideSeq]);

  useEffect(() => {
    runBufferSim();
  }, [runBufferSim]);

  // Sub-lab 2: Enzyme Kinetics (Lineweaver-Burk) & Poiseuille Flow
  const [inhibitorType, setInhibitorType] = useState<"none" | "competitive" | "uncompetitive" | "noncompetitive" | "mixed">("competitive");
  const [vmax, setVmax] = useState(100);
  const [km, setKm] = useState(20);
  const [kiRatio, setKiRatio] = useState(1.5);
  const [radiusFactor, setRadiusFactor] = useState(1.2);
  const [deltaP, setDeltaP] = useState(100);
  const [qFreq, setQFreq] = useState(0.02);
  const [kinResult, setKinResult] = useState<McatKineticsPhysioResult | null>(null);

  const runKineticsSim = useCallback(async () => {
    const res = await cogworksApi.analyzeMcatKineticsPhysio({
      vmax,
      km,
      substrate_mm: 25,
      inhibitor_type: inhibitorType,
      ki_ratio: kiRatio,
      delta_p_mmhg: deltaP,
      radius_factor: radiusFactor,
      length_factor: 1.0,
      viscosity_factor: 1.0,
      q_allele_freq: qFreq,
    });
    setKinResult(res);
  }, [vmax, km, inhibitorType, kiRatio, deltaP, radiusFactor, qFreq]);

  useEffect(() => {
    runKineticsSim();
  }, [runKineticsSim]);

  const aminoAcids = (curriculum?.amino_acids || []).filter((aa) => {
    if (aaFilter === "all") return true;
    const cat = aa.category.toLowerCase();
    if (aaFilter === "nonpolar") return cat.includes("nonpolar");
    if (aaFilter === "polar") return cat.includes("polar");
    if (aaFilter === "acidic") return cat.includes("acidic");
    if (aaFilter === "basic") return cat.includes("basic");
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Sub-lab Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-mcat-sublab="biochem-buffer"
            onClick={() => setSubTab("biochem-buffer")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === "biochem-buffer" ? "bg-teal-500 text-slate-950" : "bg-slate-950 text-slate-300 hover:text-white"
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Peptide pI, Buffers &amp; 20 Amino Acids
          </button>
          <button
            type="button"
            data-mcat-sublab="kinetics-physio"
            onClick={() => setSubTab("kinetics-physio")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === "kinetics-physio" ? "bg-amber-400 text-slate-950" : "bg-slate-950 text-slate-300 hover:text-white"
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            Lineweaver-Burk, Poiseuille r⁴ &amp; H–W
          </button>
          <button
            type="button"
            data-mcat-sublab="equations"
            onClick={() => setSubTab("equations")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === "equations" ? "bg-cyan-500 text-slate-950" : "bg-slate-950 text-slate-300 hover:text-white"
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            High-Yield Equations &amp; Lore Bridges
          </button>
          <button
            type="button"
            data-mcat-sublab="mental-math"
            onClick={() => setSubTab("mental-math")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === "mental-math" ? "bg-amber-400 text-slate-950" : "bg-slate-950 text-slate-300 hover:text-white"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            No-Calculator Math Speed
            {mathDrills.length > 0 && (
              <span className="rounded-full bg-slate-900/60 px-1.5 py-0.5 text-[10px] font-bold">
                {mathDrills.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── SUBLAB 1: PEPTIDE pI & BUFFERS ── */}
      {subTab === "biochem-buffer" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
                  Peptide Charge, pI &amp; Henderson-Hasselbalch
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {["DEKRH", "KDEL", "EEEAA", "KKR", "HHHH"].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPeptideSeq(preset)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
                        peptideSeq.toUpperCase() === preset
                          ? "border-teal-400 bg-teal-500/20 text-teal-200"
                          : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Peptide Sequence (1-letter codes)</label>
                <input
                  type="text"
                  value={peptideSeq}
                  onChange={(e) => setPeptideSeq(e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 24))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Target Gel / Solution pH</span>
                  <span className="font-mono font-bold text-teal-300">{phTarget.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={13.0}
                  step={0.1}
                  value={phTarget}
                  onChange={(e) => setPhTarget(Number(e.target.value))}
                  className="w-full accent-teal-400"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
                <div>
                  <div className="text-[10px] text-slate-400">Buffer pKa ({pka.toFixed(2)})</div>
                  <input type="range" min={2.0} max={10.5} step={0.05} value={pka} onChange={(e) => setPka(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">[HA] {acidM.toFixed(2)}M</div>
                  <input type="range" min={0.05} max={1.0} step={0.05} value={acidM} onChange={(e) => setAcidM(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">[A⁻] {baseM.toFixed(2)}M</div>
                  <input type="range" min={0.05} max={1.0} step={0.05} value={baseM} onChange={(e) => setBaseM(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
              </div>

              {bufResult && (
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-1.5">
                  <p className="text-slate-200">{bufResult.summary}</p>
                  <p className="text-cyan-300">{bufResult.ion_exchange_behavior}</p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
              {bufResult && (
                <>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Isoelectric pI</div>
                      <div className="font-mono text-base font-bold text-amber-300">{bufResult.isoelectric_pi}</div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Net Charge @ pH {phTarget.toFixed(1)}</div>
                      <div className="font-mono text-base font-bold text-teal-300">
                        {bufResult.net_charge > 0 ? `+${bufResult.net_charge}` : bufResult.net_charge}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Gel Migration</div>
                      <div className="text-xs font-bold text-purple-300 mt-1">{bufResult.gel_migration}</div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Buffer pH</div>
                      <div className="font-mono text-base font-bold text-cyan-300">{bufResult.buffer_ph}</div>
                    </div>
                  </div>

                  {/* Peptide Titration Curve SVG */}
                  <div className="rounded-xl border border-slate-800 bg-[#070b13] p-3">
                    <div className="mb-1 text-[11px] font-bold text-slate-300">
                      Peptide Titration Curve: Net Charge z vs. Solution pH ({bufResult.peptide_seq})
                    </div>
                    <svg viewBox="0 0 540 210" className="w-full">
                      {(() => {
                        const curve = bufResult.titration_curve;
                        if (!curve.length) return null;
                        const maxZ = Math.max(3, ...curve.map((pt) => Math.abs(pt.net_charge)));
                        const px = (ph: number) => 55 + ((ph - 1) / 12) * 455;
                        const py = (z: number) => 105 - (z / maxZ) * 78;
                        const pathD = curve
                          .map((pt, i) => `${i === 0 ? "M" : "L"} ${px(pt.ph).toFixed(1)} ${py(pt.net_charge).toFixed(1)}`)
                          .join(" ");
                        return (
                          <>
                            <line x1={55} y1={105} x2={510} y2={105} stroke="#334155" strokeDasharray="4 4" strokeWidth={1.2} />
                            <line x1={55} y1={20} x2={55} y2={188} stroke="#475569" strokeWidth={1.5} />
                            <text x={48} y={28} textAnchor="end" fill="#94a3b8" fontSize={9.5}>+{maxZ.toFixed(0)}</text>
                            <text x={48} y={108} textAnchor="end" fill="#94a3b8" fontSize={9.5}>0</text>
                            <text x={48} y={185} textAnchor="end" fill="#94a3b8" fontSize={9.5}>-{maxZ.toFixed(0)}</text>
                            <text x={55} y={202} fill="#94a3b8" fontSize={9.5}>pH 1</text>
                            <text x={282} y={202} textAnchor="middle" fill="#94a3b8" fontSize={9.5}>pH 7</text>
                            <text x={510} y={202} textAnchor="end" fill="#94a3b8" fontSize={9.5}>pH 13</text>
                            <path d={pathD} fill="none" stroke="#14b8a6" strokeWidth={3} />
                            {/* pI crossing */}
                            <circle cx={px(bufResult.isoelectric_pi)} cy={105} r={5} fill="#fbbf24" />
                            <text
                              x={Math.min(450, px(bufResult.isoelectric_pi) + 8)}
                              y={96}
                              fill="#fde047"
                              fontSize={9.5}
                              fontWeight="bold"
                            >
                              pI = {bufResult.isoelectric_pi}
                            </text>
                            {/* Current target pH */}
                            <line
                              x1={px(phTarget)}
                              y1={20}
                              x2={px(phTarget)}
                              y2={188}
                              stroke="#c084fc"
                              strokeDasharray="3 3"
                              strokeWidth={1.4}
                            />
                            <circle cx={px(phTarget)} cy={py(bufResult.net_charge)} r={5.5} fill="#c084fc" />
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 20 Amino Acids High-Yield Cheat Grid */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">All 20 Proteinogenic Amino Acids — MCAT Cheat Grid</h3>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: "all", label: "All 20" },
                  { id: "nonpolar", label: "Nonpolar" },
                  { id: "polar", label: "Polar" },
                  { id: "acidic", label: "Acidic (-)" },
                  { id: "basic", label: "Basic (+)" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAaFilter(f.id)}
                    className={`rounded-lg border px-2.5 py-1 font-semibold ${
                      aaFilter === f.id
                        ? "border-teal-400 bg-teal-500/20 text-teal-200"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-5">
              {aminoAcids.map((aa) => (
                <div key={aa.code1} className="rounded-xl border border-slate-800 bg-slate-950/85 p-2.5 text-xs">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-white">
                      {aa.code3} <span className="font-mono text-teal-300">({aa.code1})</span>
                    </span>
                    <span className="font-mono text-[10px] font-bold text-amber-300">{aa.charge_ph74}</span>
                  </div>
                  <div className="text-[11px] font-semibold text-slate-300">{aa.name}</div>
                  <div className="mt-0.5 text-[10px] text-slate-500">
                    {aa.category} {aa.pka_side !== null ? `· pKa ${aa.pka_side}` : ""}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-400">{aa.mcat_clue}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── SUBLAB 2: ENZYME KINETICS (LINEWEAVER-BURK) & POISEUILLE FLOW ── */}
      {subTab === "kinetics-physio" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Enzyme Inhibition Mode (Lineweaver-Burk)
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                {(["none", "competitive", "uncompetitive", "noncompetitive", "mixed"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setInhibitorType(mode)}
                    className={`rounded-xl border px-2.5 py-2 font-semibold capitalize transition ${
                      inhibitorType === mode
                        ? "border-amber-400 bg-amber-500/20 text-amber-200"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {mode === "none" ? "Baseline (None)" : mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-3">
              <div>
                <div className="flex justify-between text-xs"><span className="text-slate-300">Baseline Vmax</span><span className="font-mono text-white">{vmax}</span></div>
                <input type="range" min={40} max={200} step={10} value={vmax} onChange={(e) => setVmax(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>
              <div>
                <div className="flex justify-between text-xs"><span className="text-slate-300">Baseline Km (mM)</span><span className="font-mono text-white">{km} mM</span></div>
                <input type="range" min={5} max={60} step={5} value={km} onChange={(e) => setKm(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>
              <div>
                <div className="flex justify-between text-xs"><span className="text-slate-300">Inhibitor [I]/Ki Ratio</span><span className="font-mono text-white">{kiRatio.toFixed(1)}</span></div>
                <input type="range" min={0.5} max={4.0} step={0.5} value={kiRatio} onChange={(e) => setKiRatio(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-800 pt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">Poiseuille Flow &amp; Hardy-Weinberg</div>
              <div>
                <div className="flex justify-between text-xs"><span className="text-slate-300">Arteriole Radius Multiplier r</span><span className="font-mono text-cyan-300">{radiusFactor.toFixed(2)}×</span></div>
                <input type="range" min={0.5} max={2.0} step={0.05} value={radiusFactor} onChange={(e) => setRadiusFactor(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="flex justify-between text-xs"><span className="text-slate-300">Perfusion ΔP (mmHg)</span><span className="font-mono text-cyan-300">{deltaP} mmHg</span></div>
                <input type="range" min={40} max={160} step={5} value={deltaP} onChange={(e) => setDeltaP(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="flex justify-between text-xs"><span className="text-slate-300">Recessive Allele Freq (q)</span><span className="font-mono text-emerald-300">{qFreq.toFixed(2)}</span></div>
                <input type="range" min={0.01} max={0.5} step={0.01} value={qFreq} onChange={(e) => setQFreq(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
            {kinResult && (
              <>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-center">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Vmax_app</div>
                    <div className="font-mono text-sm font-bold text-amber-300">{kinResult.vmax_app}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Km_app</div>
                    <div className="font-mono text-sm font-bold text-purple-300">{kinResult.km_app} mM</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Resistance R ∝ 1/r⁴</div>
                    <div className="font-mono text-sm font-bold text-cyan-300">{kinResult.poiseuille_resistance_rel}×</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Flow Q_rel / H-W 2pq</div>
                    <div className="font-mono text-sm font-bold text-emerald-300">
                      {kinResult.poiseuille_flow_rel}× | {kinResult.hw_2pq_pct}%
                    </div>
                  </div>
                </div>

                <p className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-200">
                  {kinResult.lb_note}
                </p>

                {/* Dual SVG: Lineweaver-Burk & Michaelis-Menten */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-[#070b13] p-3">
                    <div className="mb-1 text-[11px] font-bold text-slate-300">Lineweaver-Burk (1/v vs 1/[S])</div>
                    <svg viewBox="0 0 280 200" className="w-full">
                      {(() => {
                        const oy = 165;
                        const ox = 110;
                        // x in [-0.15, 0.2], y in [0, 0.045]
                        const px = (x: number) => ox + (x / 0.16) * 145;
                        const py = (y: number) => oy - (y / 0.045) * 140;
                        const lineFor = (xInt: number, yInt: number) => {
                          const slope = yInt / Math.abs(xInt);
                          const x0 = Math.max(-0.11, xInt);
                          const y0 = yInt + slope * x0;
                          const x1 = 0.14;
                          const y1 = yInt + slope * x1;
                          return { x0: px(x0), y0: py(y0), x1: px(x1), y1: py(y1) };
                        };
                        const bLine = lineFor(kinResult.lb_x_base, kinResult.lb_y_base);
                        const iLine = lineFor(kinResult.lb_x_inh, kinResult.lb_y_inh);
                        return (
                          <>
                            <line x1={15} y1={oy} x2={265} y2={oy} stroke="#475569" strokeWidth={1.3} />
                            <line x1={ox} y1={15} x2={ox} y2={188} stroke="#475569" strokeWidth={1.3} />
                            <text x={ox + 4} y={24} fill="#94a3b8" fontSize={9}>1/v₀</text>
                            <text x={262} y={oy + 13} textAnchor="end" fill="#94a3b8" fontSize={9}>1/[S]</text>
                            <line x1={bLine.x0} y1={bLine.y0} x2={bLine.x1} y2={bLine.y1} stroke="#38bdf8" strokeWidth={2.5} />
                            <line x1={iLine.x0} y1={iLine.y0} x2={iLine.x1} y2={iLine.y1} stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={2.5} />
                            <text x={22} y={24} fill="#38bdf8" fontSize={9}>— Base</text>
                            <text x={22} y={36} fill="#f59e0b" fontSize={9}>-- Inhib</text>
                          </>
                        );
                      })()}
                    </svg>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#070b13] p-3">
                    <div className="mb-1 text-[11px] font-bold text-slate-300">Michaelis-Menten Saturation (v₀ vs [S])</div>
                    <svg viewBox="0 0 280 200" className="w-full">
                      {(() => {
                        const curve = kinResult.mm_curve;
                        if (!curve.length) return null;
                        const px = (s: number) => 36 + (s / 220) * 228;
                        const py = (v: number) => 170 - (v / (vmax * 1.1)) * 145;
                        const pBase = curve.map((c, i) => `${i === 0 ? "M" : "L"} ${px(c.s).toFixed(1)} ${py(c.v_base).toFixed(1)}`).join(" ");
                        const pInh = curve.map((c, i) => `${i === 0 ? "M" : "L"} ${px(c.s).toFixed(1)} ${py(c.v_inh).toFixed(1)}`).join(" ");
                        return (
                          <>
                            <line x1={36} y1={20} x2={36} y2={170} stroke="#475569" strokeWidth={1.3} />
                            <line x1={36} y1={170} x2={266} y2={170} stroke="#475569" strokeWidth={1.3} />
                            <path d={pBase} fill="none" stroke="#38bdf8" strokeWidth={2.5} />
                            <path d={pInh} fill="none" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={2.5} />
                            <text x={264} y={185} textAnchor="end" fill="#94a3b8" fontSize={9}>[S] (mM)</text>
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── SUBLAB 3: HIGH-YIELD EQUATIONS & LORE LAUNCHPAD ── */}
      {subTab === "equations" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(curriculum?.equations || []).map((eq) => (
            <div key={eq.name} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">{eq.name}</span>
                <span className="rounded-full border border-teal-500/40 bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-200">
                  {eq.section_id}
                </span>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-cyan-300">
                {eq.formula}
              </div>
              <p className="text-xs text-amber-200/90"><strong>AAMC Trap:</strong> {eq.trap}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => launchFactory(eq.linked_factory, false, eq.linked_tab || "overview")}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:border-cyan-400 hover:text-white"
                >
                  Open Play Lab ({FACTORY_META_MAP[eq.linked_factory]?.name.split(" ")[0] || eq.linked_factory})
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (eq.linked_chapter) {
                      selectPendingCodexChapter(eq.linked_factory, eq.linked_chapter);
                    }
                    launchFactory(eq.linked_factory, false, "codex");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:border-emerald-400 hover:text-white"
                >
                  <BookOpen className="h-3 w-3" />
                  Read Codex Chapter
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── SUBLAB 4: NO-CALCULATOR MENTAL MATH & UNITS SPEED LAB ── */}
      {subTab === "mental-math" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  AAMC CPBS No-Calculator Estimation &amp; Dimensional Analysis
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                  <span>
                    Answered: <strong className="text-white">{mathStats.total}</strong>
                  </span>
                  <span>
                    Accuracy:{" "}
                    <strong className="text-emerald-300">
                      {mathStats.total > 0 ? Math.round((mathStats.correct / mathStats.total) * 100) : 0}%
                    </strong>
                  </span>
                  <span>
                    Avg Speed:{" "}
                    <strong className="text-cyan-300">
                      {mathStats.total > 0 ? (mathStats.totalSec / mathStats.total).toFixed(1) : "0.0"}s
                    </strong>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  data-mcat-math-timer="true"
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold ${
                    activeMathDrill && mathElapsedSec > activeMathDrill.target_sec
                      ? "border-rose-500/45 bg-rose-500/15 text-rose-200"
                      : "border-amber-500/40 bg-slate-950 text-amber-200"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {mathElapsedSec}s {activeMathDrill ? `/ ${activeMathDrill.target_sec}s target` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => setShowCheatSheet((v) => !v)}
                  className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:border-cyan-400"
                >
                  {showCheatSheet ? "Hide Cheat Sheet" : "Mental Math Cheat Sheet"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMathStats({ correct: 0, total: 0, totalSec: 0 });
                    setMathElapsedSec(0);
                    setMathSelected(null);
                    setMathCheck(null);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Stats
                </button>
              </div>
            </div>

            {showCheatSheet && (
              <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-cyan-500/30 bg-slate-950/90 p-3.5 text-xs sm:grid-cols-3">
                <div>
                  <div className="font-bold text-cyan-300">Fast pH &amp; pKa Shortcut</div>
                  <p className="mt-1 font-mono text-slate-200">-log(a × 10^-b) ≈ b - 0.1a</p>
                  <p className="text-slate-400">log(2)≈0.30 · log(3)≈0.48 · log(5)≈0.70 · log(7)≈0.85</p>
                </div>
                <div>
                  <div className="font-bold text-amber-300">Roots &amp; Powers</div>
                  <p className="mt-1 font-mono text-slate-200">√2≈1.41 · √3≈1.73 · √5≈2.24 · √10≈3.16</p>
                  <p className="text-slate-400">2^10 ≈ 10³ (6.0×10²³ / 3×10⁸ shortcut)</p>
                </div>
                <div>
                  <div className="font-bold text-teal-300">SI Unit Breakdown</div>
                  <p className="mt-1 font-mono text-slate-200">N = kg·m/s² · J = N·m · V = J/C</p>
                  <p className="text-slate-400">Pa = N/m² · W = J/s = I²R · 1 eV = 1.6×10^-19 J</p>
                </div>
              </div>
            )}

            {activeMathDrill ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                    Drill {(mathIndex % mathDrills.length) + 1} / {mathDrills.length} · {activeMathDrill.category}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {mathDrills.map((d, i) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setMathIndex(i);
                          setMathElapsedSec(0);
                          setMathSelected(null);
                          setMathCheck(null);
                          setMathRunning(true);
                        }}
                        className={`h-6 w-6 rounded text-[10px] font-bold ${
                          i === mathIndex % mathDrills.length
                            ? "bg-amber-400 text-slate-950"
                            : "bg-slate-900 text-slate-400 hover:text-white"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <h3 className="text-base font-semibold text-white">{activeMathDrill.prompt}</h3>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeMathDrill.options.map((opt, idx) => {
                    const isRight = mathCheck && mathCheck.correct_index === idx;
                    const isWrong = mathCheck && mathSelected === idx && !mathCheck.is_correct;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={Boolean(mathCheck)}
                        data-mcat-math-opt={idx}
                        onClick={() => handleSelectMathOption(idx)}
                        className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                          isRight
                            ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-100"
                            : isWrong
                            ? "border-rose-500/60 bg-rose-500/15 text-rose-100"
                            : "border-slate-800 bg-slate-900 text-slate-200 hover:border-amber-400"
                        }`}
                      >
                        <span className="font-mono text-xs font-bold text-slate-400">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="font-mono">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {mathCheck && (
                  <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      {mathCheck.is_correct ? (
                        <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" /> Nailed in {mathElapsedSec}s!
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-bold text-rose-300">
                          <XCircle className="h-4 w-4" /> Missed — Answer {String.fromCharCode(65 + mathCheck.correct_index)}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={handleNextMathDrill}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-amber-400 px-3.5 py-1.5 font-bold text-slate-950 hover:bg-amber-300"
                      >
                        Next Drill <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-slate-200 leading-relaxed">
                      <strong className="text-cyan-300">15-Second Trick:</strong> {mathCheck.shortcut_steps}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-400">
                No mental math drills loaded yet.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
