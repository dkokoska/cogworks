import { useCallback, useEffect, useState } from "react";
import { Atom, Sparkles, Waves } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { PchemQuantumMoResult } from "../../../core/types";
import { SafeSvg } from "../../../core/components/SafeSvg";

const HUCKEL_PRESETS = [
  { id: "ethene", label: "Ethene (2π)" },
  { id: "allyl_cation", label: "Allyl⁺ (2π)" },
  { id: "butadiene", label: "Butadiene (4π)" },
  { id: "cyclobutadiene", label: "Cyclobutadiene (4π!)" },
  { id: "cyclopentadienyl_anion", label: "Cp⁻ Anion (6π)" },
  { id: "benzene", label: "Benzene (6π)" },
  { id: "hexatriene", label: "Hexatriene (6π)" },
  { id: "cyclooctatetraene", label: "COT Planar (8π)" },
];

export function QuantumMoLab({
  initialMode = "huckel",
  initialSystemId = "benzene",
}: {
  initialMode?: "huckel" | "morse";
  initialSystemId?: string;
}) {
  const [mode, setMode] = useState<"huckel" | "morse">(initialMode);
  const [systemId, setSystemId] = useState(initialSystemId);
  const [deEv, setDeEv] = useState(4.5);
  const [alphaA, setAlphaA] = useState(1.9);
  const [deltaRA, setDeltaRA] = useState(0.16);
  const [result, setResult] = useState<PchemQuantumMoResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setSystemId(initialSystemId);
  }, [initialSystemId]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzePchemQuantumMo({
      mode,
      system_id: systemId,
      de_ev: deEv,
      alpha_a: alphaA,
      delta_r_a: deltaRA,
    });
    setResult(res);
  }, [mode, systemId, deEv, alphaA, deltaRA]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("huckel")}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            mode === "huckel" ? "bg-purple-500 text-white" : "border border-slate-800 bg-slate-900 text-slate-300"
          }`}
        >
          <Atom className="h-3.5 w-3.5" />
          Hückel π-MOs &amp; Frost Circles
        </button>
        <button
          type="button"
          onClick={() => setMode("morse")}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            mode === "morse" ? "bg-pink-500 text-white" : "border border-slate-800 bg-slate-900 text-slate-300"
          }`}
        >
          <Waves className="h-3.5 w-3.5" />
          Morse Anharmonic &amp; Franck-Condon
        </button>
      </div>

      {mode === "huckel" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                Conjugated π System
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {HUCKEL_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSystemId(p.id)}
                    className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      systemId === p.id
                        ? "border-purple-400 bg-purple-500/20 text-purple-100"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {result?.mode === "huckel" && (
              <>
                {result.svg_2d && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3 flex flex-col items-center">
                    <div className="flex w-full items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span className="font-semibold text-white">{result.system_name}</span>
                      {result.formula && (
                        <span className="font-mono text-cyan-300">
                          {result.formula} {result.exact_mass ? `(${result.exact_mass})` : ""}
                        </span>
                      )}
                    </div>
                    <SafeSvg
                      className="max-w-full overflow-hidden"
                      svg={result.svg_2d}
                    />
                  </div>
                )}
                <IntuitionCallout title={result.aromaticity || "Huckel Diagnosis"}>
                  {result.intuition}
                </IntuitionCallout>
              </>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
            {result?.mode === "huckel" && (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Classification</div>
                    <div className="text-xs font-bold text-purple-300 mt-0.5">{result.aromaticity}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Deloc. Bonus</div>
                    <div className="font-mono text-base font-bold text-emerald-300">
                      {result.delocalization_beta} |β|
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">HOMO-LUMO Gap</div>
                    <div className="font-mono text-base font-bold text-cyan-300">
                      {result.homo_lumo_gap_beta} |β|
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Unpaired e⁻</div>
                    <div className={`font-mono text-base font-bold ${(result.unpaired_electrons || 0) > 0 ? "text-rose-300" : "text-slate-200"}`}>
                      {result.unpaired_electrons}
                    </div>
                  </div>
                </div>

                {/* Frost Circle + MO Energy Ladder SVG */}
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {result.cyclic ? "Vertex-Down Frost Circle & π-MO Occupancy" : "Open-Chain Hückel π-MO Ladder"}
                    </span>
                    <span className="font-mono text-purple-300">E_π = {result.total_pi_energy_beta} |β|</span>
                  </div>
                  <svg viewBox="0 0 420 210" className="w-full h-52">
                    <line x1={25} y1={105} x2={395} y2={105} stroke="#475569" strokeDasharray="4 4" strokeWidth={1} />
                    <text x={392} y={100} textAnchor="end" fill="#94a3b8" fontSize={9}>Non-bonding E = α</text>
                    {result.cyclic && (
                      <circle cx={115} cy={105} r={75} fill="none" stroke="#64748b" strokeWidth={1.2} strokeDasharray="3 3" />
                    )}
                    {result.cyclic && result.orbitals && (() => {
                      // Draw polygon edges in frost order if cyclic
                      const cx = 115;
                      const cy = 105;
                      const r = 75;
                      return (
                        <>
                          {result.orbitals.map((o, idx) => {
                            const vx = cx + o.frost_x * r;
                            const vy = cy - o.beta_coeff * (r / 2.0);
                            return (
                              <circle
                                key={`v-${idx}`}
                                cx={vx}
                                cy={vy}
                                r={5}
                                fill={o.electrons === 2 ? "#34d399" : o.electrons === 1 ? "#fbbf24" : "#334155"}
                                stroke="#0f172a"
                                strokeWidth={1.5}
                              />
                            );
                          })}
                        </>
                      );
                    })()}
                    {(result.orbitals || []).map((o, idx) => {
                      const y = 105 - o.beta_coeff * 37.5;
                      const xStart = result.cyclic ? 235 + (idx % 2) * 75 : 140 + (idx % 2) * 80;
                      return (
                        <g key={`mo-${idx}`}>
                          <line x1={xStart} y1={y} x2={xStart + 52} y2={y} stroke="#a855f7" strokeWidth={2.5} />
                          <text x={xStart + 56} y={y + 3} fill="#cbd5e1" fontSize={9} fontFamily="monospace">
                            {o.beta_coeff > 0 ? `+${o.beta_coeff}β` : o.beta_coeff === 0 ? "α" : `${o.beta_coeff}β`} ({o.electrons}e⁻)
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-pink-300">
              Anharmonic Bond Well &amp; Franck-Condon Geometry
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Well Depth D_e (eV)</span>
                <span className="font-mono font-bold text-pink-300">{deEv.toFixed(1)} eV</span>
              </div>
              <input type="range" min={1.5} max={9.0} step={0.5} value={deEv} onChange={(e) => setDeEv(Number(e.target.value))} className="w-full accent-pink-400" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Anharmonic Width α (Å⁻¹)</span>
                <span className="font-mono font-bold text-cyan-300">{alphaA.toFixed(2)} Å⁻¹</span>
              </div>
              <input type="range" min={1.0} max={3.2} step={0.1} value={alphaA} onChange={(e) => setAlphaA(Number(e.target.value))} className="w-full accent-cyan-400" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Excited-State Bond Shift Δr_e (Å)</span>
                <span className="font-mono font-bold text-amber-300">{deltaRA >= 0 ? `+${deltaRA.toFixed(2)}` : deltaRA.toFixed(2)} Å</span>
              </div>
              <input type="range" min={-0.1} max={0.45} step={0.03} value={deltaRA} onChange={(e) => setDeltaRA(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>

            {result?.mode === "morse" && (
              <IntuitionCallout title={`Vertical Peak -> v' = ${result.fc_vertical_peak_v}`}>
                {result.intuition}
              </IntuitionCallout>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
            {result?.mode === "morse" && (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Bound Levels</div>
                    <div className="font-mono text-base font-bold text-pink-300">
                      {result.bound_levels?.length || 0}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Anharmonicity x_e</div>
                    <div className="font-mono text-base font-bold text-cyan-300">{result.anharmonicity_xe}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">D_0 (De − ZPE)</div>
                    <div className="font-mono text-base font-bold text-emerald-300">{result.d0_ev} eV</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">FC Peak v&apos;</div>
                    <div className="inline-flex items-center gap-1 font-mono text-base font-bold text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" /> v&apos;={result.fc_vertical_peak_v}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Harmonic (dashed) vs Morse Potential + Excited Vertical Shift</span>
                    <span className="font-mono text-amber-300">ZPE = {result.zpe_ev} eV</span>
                  </div>
                  <svg viewBox="0 0 420 195" className="w-full h-48">
                    <line x1={38} y1={170} x2={402} y2={170} stroke="#475569" strokeWidth={1.2} />
                    {result.potential_curve && result.potential_curve.length > 1 && (() => {
                      const pts = result.potential_curve;
                      const rMin = pts[0].r;
                      const rSpan = Math.max(0.5, pts[pts.length - 1].r - rMin);
                      const vMax = Math.max(6.5, (result.de_ev || 4.5) * 1.55);
                      const px = (r: number) => 38 + ((r - rMin) / rSpan) * 364;
                      const py = (v: number) => 170 - (v / vMax) * 150;
                      const dMorse = pts.map((c, i) => `${i === 0 ? "M" : "L"} ${px(c.r).toFixed(1)} ${py(c.v_morse).toFixed(1)}`).join(" ");
                      const dHarm = pts.map((c, i) => `${i === 0 ? "M" : "L"} ${px(c.r).toFixed(1)} ${py(c.v_harm).toFixed(1)}`).join(" ");
                      const dEx = pts.map((c, i) => `${i === 0 ? "M" : "L"} ${px(c.r).toFixed(1)} ${py(c.v_excited).toFixed(1)}`).join(" ");
                      const reqX = px(result.r_eq_a || 1.13);
                      return (
                        <>
                          <path d={dHarm} fill="none" stroke="#64748b" strokeDasharray="4 4" strokeWidth={1.5} />
                          <path d={dMorse} fill="none" stroke="#ec4899" strokeWidth={2.5} />
                          <path d={dEx} fill="none" stroke="#38bdf8" strokeWidth={2.2} />
                          {(result.bound_levels || []).map((lv) => (
                            <line
                              key={lv.v}
                              x1={px(lv.r_left)}
                              y1={py(lv.energy_ev)}
                              x2={px(lv.r_right)}
                              y2={py(lv.energy_ev)}
                              stroke="#f472b6"
                              strokeWidth={1.3}
                            />
                          ))}
                          <line x1={reqX} y1={py(result.zpe_ev || 0.1)} x2={reqX} y2={22} stroke="#fbbf24" strokeWidth={1.8} strokeDasharray="3 2" />
                          <text x={reqX + 4} y={28} fill="#fbbf24" fontSize={9}>Franck-Condon hν ↑</text>
                        </>
                      );
                    })()}
                  </svg>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
