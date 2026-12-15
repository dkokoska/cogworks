import { useCallback, useEffect, useState } from "react";
import { Shapes } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { InorgSymmetryResult } from "../../../core/types";

const MOLECULES = [
  { id: "h2o", label: "H₂O (C2v)" },
  { id: "nh3", label: "NH₃ (C3v)" },
  { id: "bf3", label: "BF₃ (D3h)" },
  { id: "xef4", label: "XeF₄ (D4h)" },
  { id: "trans_n2f2", label: "trans-N₂F₂ (C2h)" },
  { id: "ch4", label: "CH₄ (Td)" },
  { id: "sf6", label: "SF₆ (Oh)" },
  { id: "benzene", label: "C₆H₆ (D6h)" },
];

export function SymmetryLab({ initialMoleculeId = "h2o" }: { initialMoleculeId?: string }) {
  const [moleculeId, setMoleculeId] = useState(initialMoleculeId);
  const [result, setResult] = useState<InorgSymmetryResult | null>(null);

  useEffect(() => {
    setMoleculeId(initialMoleculeId);
  }, [initialMoleculeId]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzeInorgSymmetry({ molecule_id: moleculeId });
    setResult(res);
  }, [moleculeId]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            <Shapes className="h-3.5 w-3.5" />
            Point Group &amp; Character Table Analyzer
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {MOLECULES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMoleculeId(m.id)}
                className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  moleculeId === m.id
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                    : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {result && (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2 text-xs">
              <div className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                Decision-Tree Path
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {result.flow_path.map((step, i) => (
                  <span
                    key={i}
                    className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-[11px] text-cyan-200"
                  >
                    {step}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1.5 text-xs">
              <div className="font-bold text-white">Symmetry Elements (Order h = {result.order_h})</div>
              <div className="flex flex-wrap gap-1">
                {result.elements.map((el) => (
                  <span key={el} className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                    {el}
                  </span>
                ))}
              </div>
            </div>

            <IntuitionCallout title={`${result.molecule_name} Spectroscopy Insight`}>
              {result.intuition}
            </IntuitionCallout>
          </>
        )}
      </div>

      <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
        {result && (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-500">Point Group</div>
                <div className="font-mono text-lg font-extrabold text-cyan-300">{result.point_group}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-500">Inversion (i)</div>
                <div className={`text-sm font-bold mt-0.5 ${result.has_inversion ? "text-emerald-300" : "text-slate-300"}`}>
                  {result.has_inversion ? "Present" : "Absent"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-500">Permanent Dipole</div>
                <div className={`text-sm font-bold mt-0.5 ${result.is_polar ? "text-amber-300" : "text-slate-400"}`}>
                  {result.is_polar ? "Polar" : "Nonpolar"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-500">Mutual Exclusion</div>
                <div className={`text-sm font-bold mt-0.5 ${result.mutual_exclusion ? "text-emerald-300" : "text-rose-300"}`}>
                  {result.mutual_exclusion ? "Strict (Zero Overlap)" : "Off (Bands Overlap)"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-purple-300">IR Active (x, y, z)</div>
                <div className="mt-1 text-slate-200">{result.ir_active_modes}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-amber-300">Raman Active (Quadratic)</div>
                <div className="mt-1 text-slate-200">{result.raman_active_modes}</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 overflow-x-auto">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Character Table ({result.point_group})
              </div>
              <table className="w-full text-left text-xs font-mono">
                <thead className="border-b border-slate-800 text-cyan-300">
                  <tr>
                    <th className="px-2 py-1.5">{result.point_group}</th>
                    {result.character_table.classes.map((cls) => (
                      <th key={cls} className="px-2 py-1.5 text-center">{cls}</th>
                    ))}
                    <th className="px-2 py-1.5">IR (Linear)</th>
                    <th className="px-2 py-1.5">Raman (Quad)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {result.character_table.rows.map((row) => (
                    <tr key={row.irrep}>
                      <td className="px-2 py-1.5 font-bold text-white">{row.irrep}</td>
                      {row.values.map((v, i) => (
                        <td key={i} className="px-2 py-1.5 text-center">{v}</td>
                      ))}
                      <td className="px-2 py-1.5 text-purple-300">{row.linear}</td>
                      <td className="px-2 py-1.5 text-amber-300">{row.quadratic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
