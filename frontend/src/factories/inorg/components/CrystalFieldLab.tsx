import { useCallback, useEffect, useState } from "react";
import { Magnet, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { InorgCftResult } from "../../../core/types";

const LIGANDS = [
  { id: "i", label: "I⁻" },
  { id: "br", label: "Br⁻" },
  { id: "cl", label: "Cl⁻" },
  { id: "f", label: "F⁻" },
  { id: "h2o", label: "H₂O" },
  { id: "nh3", label: "NH₃" },
  { id: "en", label: "en" },
  { id: "cn", label: "CN⁻ / CO" },
];

export function CrystalFieldLab({
  initialDCount = 6,
  initialGeometry = "octahedral",
  initialLigandId = "cn",
}: {
  initialDCount?: number;
  initialGeometry?: "octahedral" | "tetrahedral" | "square_planar";
  initialLigandId?: string;
}) {
  const [dCount, setDCount] = useState(initialDCount);
  const [geometry, setGeometry] = useState<"octahedral" | "tetrahedral" | "square_planar">(initialGeometry);
  const [ligandId, setLigandId] = useState(initialLigandId);
  const [pairingP, setPairingP] = useState(18000);
  const [result, setResult] = useState<InorgCftResult | null>(null);

  useEffect(() => {
    setDCount(initialDCount);
  }, [initialDCount]);

  useEffect(() => {
    setGeometry(initialGeometry);
  }, [initialGeometry]);

  useEffect(() => {
    setLigandId(initialLigandId);
  }, [initialLigandId]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzeInorgCft({
      d_electrons: dCount,
      geometry,
      ligand_id: ligandId,
      pairing_p_cm1: pairingP,
    });
    setResult(res);
  }, [dCount, geometry, ligandId, pairingP]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
            Coordination Geometry
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "octahedral", label: "Octahedral (Oh)" },
                { id: "tetrahedral", label: "Tetrahedral (Td)" },
                { id: "square_planar", label: "Sq. Planar (D4h)" },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGeometry(g.id)}
                className={`min-h-[36px] rounded-xl border px-2 py-1.5 text-xs font-semibold transition ${
                  geometry === g.id
                    ? "border-purple-400 bg-purple-500/20 text-purple-100"
                    : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Metal d-Electron Count</span>
            <span className="font-mono font-bold text-cyan-300">d^{dCount}</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setDCount(n)}
                className={`min-h-[32px] rounded-lg border font-mono text-xs font-bold transition ${
                  dCount === n
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                    : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                }`}
              >
                d{n}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Spectrochemical Series Ligand (Weak → Strong)
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {LIGANDS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLigandId(l.id)}
                className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  ligandId === l.id
                    ? "border-amber-400 bg-amber-500/20 text-amber-100"
                    : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Electron Pairing Energy P</span>
            <span className="font-mono font-bold text-slate-200">{pairingP.toLocaleString()} cm⁻¹</span>
          </div>
          <input
            type="range"
            min={11000}
            max={26000}
            step={1000}
            value={pairingP}
            onChange={(e) => setPairingP(Number(e.target.value))}
            className="w-full accent-purple-400"
          />
        </div>

        {result && (
          <IntuitionCallout title={result.spin_state}>
            {result.intuition}
          </IntuitionCallout>
        )}
      </div>

      <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
        {result && (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-500">Splitting Δ</div>
                <div className="font-mono text-base font-bold text-purple-300">{result.delta_cm1.toLocaleString()} cm⁻¹</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-500">CFSE</div>
                <div className="font-mono text-base font-bold text-cyan-300">{result.cfse_delta} Δ</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-500">Spin-Only μ_eff</div>
                <div className="inline-flex items-center gap-1 font-mono text-base font-bold text-amber-300">
                  <Magnet className="h-3.5 w-3.5" /> {result.mu_eff_bm} BM ({result.unpaired_electrons}e⁻)
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-500">Jahn-Teller</div>
                <div className="text-xs font-bold text-white mt-1">{result.jahn_teller}</div>
              </div>
            </div>

            {/* Orbital Splitting Ladder */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>d-Orbital Splitting &amp; Occupancy ({result.ligand_class})</span>
                <span className="font-mono text-emerald-300">CFSE ≈ {result.cfse_kj_mol} kJ/mol</span>
              </div>
              <div className="space-y-2.5">
                {result.levels.map((lv) => (
                  <div key={lv.name} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5">
                    <div>
                      <div className="text-xs font-bold text-white">{lv.name}</div>
                      <div className="font-mono text-[10px] text-slate-400">
                        {lv.rel_energy >= 0 ? `+${lv.rel_energy}` : lv.rel_energy} Δ
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {Array.from({ length: lv.orbitals }).map((_, boxIdx) => {
                        // Distribute lv.electrons evenly across boxes (1 each first, then pair)
                        const hasUp = lv.electrons > boxIdx;
                        const hasDown = lv.electrons > lv.orbitals + boxIdx;
                        return (
                          <div
                            key={boxIdx}
                            className="flex h-8 w-10 items-center justify-center rounded-lg border border-purple-500/40 bg-slate-950 font-mono text-sm font-bold"
                          >
                            <span className={hasUp ? "text-cyan-300" : "text-slate-700"}>{hasUp ? "↑" : "·"}</span>
                            <span className={hasDown ? "text-amber-300 ml-0.5" : "text-slate-700 ml-0.5"}>{hasDown ? "↓" : ""}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Color Complement Wheel Preview */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
              <div className="flex items-center gap-3">
                <span
                  className="h-9 w-9 shrink-0 rounded-xl border border-white/20 shadow-inner"
                  style={{ backgroundColor: result.observed_hex }}
                />
                <div>
                  <div className="inline-flex items-center gap-1 font-bold text-white">
                    <Sparkles className="h-3.5 w-3.5 text-pink-400" />
                    Observed Complex Color: {result.observed_color}
                  </div>
                  <div className="text-slate-400">
                    Absorbs {result.absorbed_color} (~{result.lambda_abs_nm} nm) across Δ = {result.delta_cm1.toLocaleString()} cm⁻¹
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
