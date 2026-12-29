import { useEffect, useState } from "react";
import { CheckCircle2, Dna, FlaskConical, ShieldAlert, ShieldCheck } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { BiochemLabAction, BiochemMoleculeResult, BiochemPresetMolecule, BiochemTranslateResult } from "../../../core/types";
import { SafeSvg } from "../../../core/components/SafeSvg";

export function CodonMoleculeLab({
  presets,
  mutationPreset,
  initialSmiles,
}: {
  presets: BiochemPresetMolecule[];
  mutationPreset?: string;
  initialSmiles?: string;
}) {
  const [selectedMut, setSelectedMut] = useState(mutationPreset || "sickle_missense");
  const [customDna, setCustomDna] = useState("");
  const [dnaRes, setDnaRes] = useState<BiochemTranslateResult | null>(null);

  const [smiles, setSmiles] = useState(initialSmiles || presets[0]?.smiles || "Cn1cnc2c1c(=O)n(c(=O)n2C)C");
  const [molRes, setMolRes] = useState<BiochemMoleculeResult | null>(null);
  const [molErr, setMolErr] = useState("");

  useEffect(() => {
    if (mutationPreset) {
      setSelectedMut(mutationPreset);
      setCustomDna("");
    }
  }, [mutationPreset]);

  useEffect(() => {
    if (initialSmiles) setSmiles(initialSmiles);
  }, [initialSmiles]);

  useEffect(() => {
    cogworksApi
      .translateBiochemDna(customDna.trim() ? { dna_seq: customDna } : { preset_id: selectedMut })
      .then(setDnaRes)
      .catch(() => {});
  }, [selectedMut, customDna]);

  useEffect(() => {
    setMolErr("");
    cogworksApi
      .analyzeBiochemMolecule(smiles)
      .then(setMolRes)
      .catch((err: Error) => setMolErr(err.message));
  }, [smiles]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* DNA -> mRNA -> Protein Codon Workbench */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-300">
              <Dna className="h-4 w-4" />
              DNA → mRNA → Protein Mutation Bench
            </div>
            <h3 className="text-base font-bold text-white">Trace Hemoglobin β Point Mutations</h3>
          </div>
          {dnaRes && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                dnaRes.changed_count === 0
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                  : "border-rose-500/40 bg-rose-500/15 text-rose-200"
              }`}
            >
              {dnaRes.classification}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(dnaRes?.presets || [
            { id: "wild_type", name: "Wild-Type" },
            { id: "silent", name: "Silent (GAG→GAA)" },
            { id: "sickle_missense", name: "Sickle-Cell (GAG→GTG)" },
            { id: "nonsense", name: "Premature STOP" },
            { id: "frameshift", name: "1-Base Frameshift" },
          ]).map((p) => (
            <button
              key={p.id}
              onClick={() => { setCustomDna(""); setSelectedMut(p.id); }}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                !customDna && selectedMut === p.id
                  ? "border-pink-400 bg-pink-500/20 text-white"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="space-y-1 text-xs">
          <label className="text-slate-400">Custom 5&apos;→3&apos; DNA Template (A/T/C/G — leave blank for preset):</label>
          <input
            type="text"
            value={customDna}
            onChange={(e) => setCustomDna(e.target.value.toUpperCase().replace(/[^ATCG]/g, ""))}
            placeholder={dnaRes?.dna || "ATGGTGCATCTGACTCCTGTGGAGAAG"}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
          />
        </div>

        {dnaRes && (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2.5 text-xs">
              <div className="flex flex-wrap gap-2">
                {dnaRes.residues.map((r, i) => {
                  const isChanged = r.changed === "true";
                  const isStop = r.aa3 === "STOP";
                  return (
                    <div
                      key={`${r.codon}-${i}`}
                      className={`rounded-lg border px-2 py-1.5 text-center min-w-[54px] ${
                        isStop
                          ? "border-rose-500/60 bg-rose-500/20 text-rose-100"
                          : isChanged
                          ? "border-amber-400/70 bg-amber-500/20 text-amber-100"
                          : "border-slate-800 bg-slate-900 text-slate-200"
                      }`}
                    >
                      <div className="font-mono text-[10px] text-slate-400">{r.codon}</div>
                      <div className="text-xs font-bold">{r.aa3}</div>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-[11px] text-slate-400">
                <span>Normal: <code className="text-emerald-300">{dnaRes.wild_type_protein}</code></span>
                <span>Translated: <code className="text-pink-300">{dnaRes.protein}</code> ({dnaRes.changed_count} altered)</span>
              </div>
            </div>

            <div className="rounded-xl border border-pink-500/25 bg-pink-950/20 px-3.5 py-2.5 text-xs text-slate-200">
              {dnaRes.takeaway}
            </div>
          </>
        )}
      </div>

      {/* RDKit Bio-Molecule & BBB Inspector */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <FlaskConical className="h-4 w-4" />
              RDKit Drug-Likeness &amp; BBB Inspector
            </div>
            <h3 className="text-base font-bold text-white">Lipinski Rule of 5 &amp; Brain Penetration</h3>
          </div>
          {molRes && (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                molRes.bbb_permeable
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                  : "border-amber-500/40 bg-amber-500/15 text-amber-200"
              }`}
            >
              {molRes.bbb_permeable ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
              {molRes.bbb_permeable ? "BBB Pass" : "BBB Blocked"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              onClick={() => setSmiles(p.smiles)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                smiles === p.smiles
                  ? "border-emerald-400 bg-emerald-500/20 text-white"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={smiles}
          onChange={(e) => setSmiles(e.target.value)}
          placeholder="Enter SMILES..."
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
        />

        {molErr ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/20 p-3 text-xs text-rose-200">{molErr}</div>
        ) : molRes ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <SafeSvg
                className="sm:col-span-6 flex items-center justify-center rounded-lg bg-[#0b1120] p-2 [&>svg]:max-w-full [&>svg]:h-auto"
                svg={molRes.svg}
              />
              <div className="sm:col-span-6 space-y-2 text-xs">
                <div>
                  <div className="font-bold text-white">{molRes.preset_name}</div>
                  <div className="text-[11px] text-emerald-300">{molRes.drug_class} · {molRes.formula}</div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <div className="rounded bg-slate-900 px-2 py-1 text-slate-300">TPSA: <strong className="text-white">{molRes.tpsa} Å²</strong></div>
                  <div className="rounded bg-slate-900 px-2 py-1 text-slate-300">cLogP: <strong className="text-white">{molRes.clogp}</strong></div>
                </div>
                <div className="space-y-1">
                  {molRes.lipinski_checks.map((chk) => (
                    <div key={chk.rule} className={`flex items-center justify-between text-[11px] ${chk.pass ? "text-emerald-300" : "text-rose-300"}`}>
                      <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />{chk.rule}</span>
                      <strong>{chk.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 px-3.5 py-2.5 text-xs text-slate-200 space-y-1">
              <div><strong className="text-emerald-300">Clinical Context:</strong> {molRes.bio_note}</div>
              <div className="text-slate-300">{molRes.bbb_note}</div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
