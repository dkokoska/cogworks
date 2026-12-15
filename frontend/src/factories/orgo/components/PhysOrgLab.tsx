import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { OrgoPhysOrgResult } from "../../../core/types";

export function PhysOrgLab({
  initialMode = "hammett",
}: {
  initialMode?: "hammett" | "pericyclic" | "kie_curtin";
}) {
  const [mode, setMode] = useState<"hammett" | "pericyclic" | "kie_curtin">(initialMode);
  const [reactionId, setReactionId] = useState("sn1_cumyl");
  const [substituentId, setSubstituentId] = useState("p-OMe");
  const [pericyclicId, setPericyclicId] = useState("electro_6e");
  const [condition, setCondition] = useState<"thermal" | "photochemical">("thermal");
  const [tempK, setTempK] = useState(298.15);
  const [tsSymmetry, setTsSymmetry] = useState<"symmetric" | "asymmetric">("symmetric");
  const [dgConfKj, setDgConfKj] = useState(7.0);
  const [ddgTsKj, setDdgTsKj] = useState(9.0);
  const [result, setResult] = useState<OrgoPhysOrgResult | null>(null);

  useEffect(() => {
    let active = true;
    cogworksApi
      .analyzeOrgoPhysOrg({
        mode,
        reaction_id: reactionId,
        substituent_id: substituentId,
        pericyclic_id: pericyclicId,
        condition,
        temp_k: tempK,
        ts_symmetry: tsSymmetry,
        dg_conf_kj: dgConfKj,
        ddg_ts_kj: ddgTsKj,
      })
      .then((res) => {
        if (active) setResult(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mode, reactionId, substituentId, pericyclicId, condition, tempK, tsSymmetry, dgConfKj, ddgTsKj]);

  const ham = result?.hammett;
  const peri = result?.pericyclic;
  const kc = result?.kie_curtin;

  const hamPts = ham?.plot_points || [];
  const toHamX = (sig: number) => 170 + (sig / 1.8) * 135;
  const toHamY = (lg: number) => 95 - (Math.max(-6, Math.min(6, lg)) / 6.0) * 75;
  const hamLine =
    hamPts.length >= 2
      ? `M${toHamX(hamPts[0].sigma).toFixed(1)},${toHamY(hamPts[0].log_k).toFixed(1)} L${toHamX(hamPts[hamPts.length - 1].sigma).toFixed(1)},${toHamY(hamPts[hamPts.length - 1].log_k).toFixed(1)}`
      : "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-3">
        {[
          { id: "hammett" as const, label: "Hammett LFER (rho, sigma+ & sigma-)" },
          { id: "pericyclic" as const, label: "Woodward-Hoffmann Pericyclics & FMOs" },
          { id: "kie_curtin" as const, label: "Kinetic Isotope Effects (KIE) & Curtin-Hammett" },
        ].map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setMode(btn.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === btn.id
                ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-200"
                : "border border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {mode === "hammett" && ham && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">Reaction Class &amp; Substituent</div>
            <div className="space-y-1.5">
              {ham.reactions.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setReactionId(r.id)}
                  className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                    reactionId === r.id
                      ? "border-emerald-500/50 bg-emerald-950/50 text-emerald-100"
                      : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span>{r.label}</span>
                    <span className="font-mono text-emerald-300">rho = {r.rho > 0 ? `+${r.rho}` : r.rho}</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="pt-1">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Para / Meta Substituent X</div>
              <div className="grid grid-cols-4 gap-1.5">
                {ham.substituents.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSubstituentId(s.id)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-mono ${
                      substituentId === s.id
                        ? "border-emerald-400 bg-emerald-500/20 text-white font-bold"
                        : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {s.id}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Hammett rho</div>
                <div className="text-base font-bold text-white">{ham.rho > 0 ? `+${ham.rho}` : ham.rho}</div>
                <div className="text-[11px] text-emerald-300">Scale: {ham.sigma_scale}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Substituent {ham.substituent_id}</div>
                <div className="text-base font-bold text-cyan-300">{ham.sigma_value.toFixed(2)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">log(kX / kH)</div>
                <div className="text-base font-bold text-purple-300">{ham.log_kx_kh > 0 ? `+${ham.log_kx_kh}` : ham.log_kx_kh}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Relative Rate kX/kH</div>
                <div className="text-base font-bold text-amber-300">
                  {ham.kx_kh_ratio >= 100 ? ham.kx_kh_ratio.toLocaleString() : ham.kx_kh_ratio}x
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
              <div className="text-xs font-bold text-emerald-300">{ham.charge_sign}</div>
              <p className="text-xs text-slate-200">{ham.intuition}</p>
              <svg viewBox="0 0 340 190" className="w-full rounded-xl bg-slate-950">
                <line x1="25" y1="95" x2="315" y2="95" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="170" y1="15" x2="170" y2="175" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
                {hamLine && <path d={hamLine} fill="none" stroke="#10b981" strokeWidth="2" />}
                {hamPts.map((pt) => (
                  <g key={pt.id}>
                    <circle
                      cx={toHamX(pt.sigma)}
                      cy={toHamY(pt.log_k)}
                      r={pt.id === ham.substituent_id ? 6 : 3.5}
                      fill={pt.id === ham.substituent_id ? "#f59e0b" : "#38bdf8"}
                    />
                  </g>
                ))}
                <text x="125" y="185" fill="#94a3b8" fontSize="10">Hammett {ham.sigma_scale} Constant</text>
              </svg>
            </div>
          </div>
        </div>
      )}

      {mode === "pericyclic" && peri && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5">
            <div className="text-xs font-bold uppercase tracking-wider text-purple-300">Pericyclic System &amp; Activation</div>
            <div className="flex gap-2">
              {(["thermal", "photochemical"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCondition(c)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-bold transition ${
                    condition === c
                      ? "border-purple-400 bg-purple-500/20 text-purple-100"
                      : "border-slate-700 bg-slate-950 text-slate-300"
                  }`}
                >
                  {c === "thermal" ? "Thermal (Delta, Ground State)" : "Photochemical (h*nu, Excited)"}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              {peri.reactions.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setPericyclicId(r.id)}
                  className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                    pericyclicId === r.id
                      ? "border-purple-500/50 bg-purple-950/50 text-purple-100"
                      : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  {r.label} ({r.pi_electrons} pi e⁻)
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-white">{peri.label}</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  peri.allowed
                    ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-200"
                    : "border border-rose-500/40 bg-rose-500/20 text-rose-200"
                }`}
              >
                {peri.mode_result}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-1">
                <div className="text-[10px] uppercase text-cyan-400 font-bold">Frontier Orbital Symmetry</div>
                <div className="text-white font-semibold">{peri.frontier_mo}</div>
                <div className="text-slate-400">{peri.huckel_class}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-1">
                <div className="text-[10px] uppercase text-amber-400 font-bold">Stereochemical Outcome</div>
                <div className="text-slate-200">{peri.stereochem}</div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-200">
              {peri.explanation}
            </div>
          </div>
        </div>
      )}

      {mode === "kie_curtin" && kc && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">KIE &amp; Curtin-Hammett Controls</div>
            <div className="flex gap-2">
              {(["symmetric", "asymmetric"] as const).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setTsSymmetry(sym)}
                  className={`flex-1 rounded-xl border py-1.5 text-xs font-bold ${
                    tsSymmetry === sym
                      ? "border-amber-400 bg-amber-500/20 text-amber-100"
                      : "border-slate-700 bg-slate-950 text-slate-300"
                  }`}
                >
                  {sym === "symmetric" ? "Symmetric H-TS" : "Early / Late TS"}
                </button>
              ))}
            </div>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Temperature (K)</span>
                <span className="font-mono font-bold text-white">{tempK.toFixed(0)} K</span>
              </div>
              <input type="range" min={195} max={450} step={5} value={tempK} onChange={(e) => setTempK(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Ground Conformer Penalty Delta G° (kJ/mol)</span>
                <span className="font-mono font-bold text-cyan-300">{dgConfKj.toFixed(1)}</span>
              </div>
              <input type="range" min={1} max={14} step={0.5} value={dgConfKj} onChange={(e) => setDgConfKj(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">TS Advantage for Minor Path Delta Delta G‡ (kJ/mol)</span>
                <span className="font-mono font-bold text-emerald-300">{ddgTsKj.toFixed(1)}</span>
              </div>
              <input type="range" min={0} max={15} step={0.5} value={ddgTsKj} onChange={(e) => setDdgTsKj(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Primary KIE kH/kD</div>
                <div className="text-base font-bold text-amber-300">{kc.primary_kie}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">2° alpha-KIE (sp3→sp2)</div>
                <div className="text-base font-bold text-cyan-300">{kc.secondary_alpha_normal} | inv {kc.secondary_alpha_inverse}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Minor Conformer Eq.</div>
                <div className="text-base font-bold text-slate-200">{kc.minor_conformer_pct}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase text-slate-400">Minor Conformer Product</div>
                <div className="text-base font-bold text-emerald-300">{kc.minor_path_product_pct}%</div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2 text-xs text-slate-200">
              <div><strong className="text-amber-300">KIE Diagnostic:</strong> {kc.kie_note}</div>
              <div><strong className="text-emerald-300">Curtin-Hammett Outcome:</strong> {kc.curtin_note}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
