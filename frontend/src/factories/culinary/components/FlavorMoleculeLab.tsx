import { useEffect, useState } from "react";
import { FlaskConical, Sparkles, Wind } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { CulinaryFlavorPreset, CulinaryFlavorResult } from "../../../core/types";
import { SafeSvg } from "../../../core/components/SafeSvg";

export function FlavorMoleculeLab({
  presets,
  initialSmiles,
}: {
  presets: CulinaryFlavorPreset[];
  initialSmiles?: string;
}) {
  const [smiles, setSmiles] = useState(initialSmiles || presets[0]?.smiles || "COc1cc(CNC(=O)CCCC/C=C/C(C)C)ccc1O");
  const [flavor, setFlavor] = useState<CulinaryFlavorResult | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (initialSmiles) setSmiles(initialSmiles);
  }, [initialSmiles]);

  useEffect(() => {
    setErr("");
    cogworksApi
      .analyzeCulinaryFlavor(smiles)
      .then(setFlavor)
      .catch((e: Error) => setErr(e.message));
  }, [smiles]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Selector & SMILES */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-300">
            <Sparkles className="h-4 w-4" />
            Flavor &amp; Aroma Presets
          </div>
          <h3 className="text-base font-bold text-white">Pick a Molecule or Test Custom SMILES</h3>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {presets.map((p) => (
            <button
              key={p.id}
              onClick={() => setSmiles(p.smiles)}
              className={`rounded-xl border p-2.5 text-left text-xs transition ${
                smiles === p.smiles
                  ? "border-orange-400 bg-orange-500/20 text-white"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
              }`}
            >
              <div className="font-bold">{p.name}</div>
              <div className="mt-0.5 text-[10px] text-orange-300">{p.receptor}</div>
            </button>
          ))}
        </div>

        <div className="space-y-1 text-xs">
          <label className="text-slate-400">RDKit Flavor SMILES Input:</label>
          <input
            type="text"
            value={smiles}
            onChange={(e) => setSmiles(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
          />
        </div>
      </div>

      {/* Live RDKit Flavor Profile */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
        {err ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/20 p-4 text-xs text-rose-200">{err}</div>
        ) : flavor ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  <FlaskConical className="h-4 w-4" />
                  {flavor.receptor}
                </div>
                <h3 className="text-lg font-bold text-white">{flavor.preset_name} ({flavor.formula})</h3>
              </div>
              <div className="flex gap-2 text-xs">
                <span className="rounded-lg border border-orange-500/40 bg-orange-500/15 px-2.5 py-1 font-semibold text-orange-200">
                  cLogP: {flavor.clogp}
                </span>
                <span className="rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 font-semibold text-sky-200">
                  MW: {flavor.mw} Da
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <SafeSvg
                className="sm:col-span-6 flex items-center justify-center rounded-xl bg-[#0b1120] p-2 [&>svg]:max-w-full [&>svg]:h-auto"
                svg={flavor.svg}
              />
              <div className="sm:col-span-6 space-y-2.5 text-xs">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                  <div className="text-[10px] font-semibold uppercase text-orange-300">Fat vs Water Solubility</div>
                  <div className="mt-0.5 text-white font-semibold">{flavor.solubility_profile}</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-semibold uppercase text-sky-300"><Wind className="h-3 w-3" />Aroma Volatility</div>
                  <div className="mt-0.5 text-white font-semibold">{flavor.volatility_profile}</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                  <div className="text-[10px] font-semibold uppercase text-emerald-300">Classic Culinary Pairings</div>
                  <div className="mt-0.5 text-slate-200">{flavor.pairings}</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-orange-500/25 bg-orange-950/20 px-4 py-3 text-xs leading-relaxed text-slate-200">
              <strong className="text-orange-300">Kitchen Science Note:</strong> {flavor.culinary_note}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
