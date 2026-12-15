import { useEffect, useState } from "react";
import { Bug, Cpu, ShieldAlert, ShieldCheck } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { MolbioCurriculum, MolbioMicrobeResult } from "../../../core/types";

interface MicrobeVirusLabProps {
  organisms: MolbioCurriculum["organisms"];
  drugs: MolbioCurriculum["drugs"];
  initialMode?: "pathogen" | "operon";
  initialOrganismId?: string;
  initialDrugId?: string;
}

export function MicrobeVirusLab({
  organisms,
  drugs,
  initialMode = "pathogen",
  initialOrganismId,
  initialDrugId,
}: MicrobeVirusLabProps) {
  const [mode, setMode] = useState<"pathogen" | "operon">(initialMode);
  const [organismId, setOrganismId] = useState(initialOrganismId || organisms[0]?.id || "e_coli");
  const [drugId, setDrugId] = useState(initialDrugId || drugs[1]?.id || "vancomycin");

  const [glucoseHigh, setGlucoseHigh] = useState(true);
  const [lactosePresent, setLactosePresent] = useState(true);
  const [mutantMode, setMutantMode] = useState<"wild_type" | "laci_null" | "operator_constitutive" | "laci_superrepressor">("wild_type");
  const [result, setResult] = useState<MolbioMicrobeResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialOrganismId) setOrganismId(initialOrganismId);
  }, [initialOrganismId]);

  useEffect(() => {
    if (initialDrugId) setDrugId(initialDrugId);
  }, [initialDrugId]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateMolbioMicrobe({
        mode,
        organism_id: organismId,
        drug_id: drugId,
        glucose_high: glucoseHigh,
        lactose_present: lactosePresent,
        mutant_mode: mutantMode,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, organismId, drugId, glucoseHigh, lactosePresent, mutantMode]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Microbiology, Antiviral Mechanisms &amp; Lac Operon Switchboard
          </div>
          <h2 className="text-base font-bold text-white">Match Gram+/− &amp; Viral Targets or Flip Prokaryotic Operon Gates</h2>
        </div>
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("pathogen")}
            className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "pathogen" ? "bg-emerald-500/25 text-emerald-100" : "text-slate-400 hover:text-white"
            }`}
          >
            <Bug className="h-3.5 w-3.5" />
            Pathogens &amp; Drug Targets
          </button>
          <button
            type="button"
            onClick={() => setMode("operon")}
            className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "operon" ? "bg-violet-500/25 text-violet-100" : "text-slate-400 hover:text-white"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            Lac Operon Switchboard
          </button>
        </div>
      </div>

      {mode === "pathogen" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-slate-300">1. Select Pathogen</div>
              <div className="space-y-1.5">
                {organisms.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setOrganismId(o.id)}
                    className={`min-h-[36px] w-full rounded-xl border px-3 py-2 text-left transition ${
                      organismId === o.id
                        ? "border-emerald-400 bg-emerald-500/15 text-white font-semibold"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <div>{o.name}</div>
                    <div className="text-[10px] text-slate-400 font-normal">{o.classification}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-slate-300">2. Select Antimicrobial / Antiviral</div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {drugs.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDrugId(d.id)}
                    className={`min-h-[36px] rounded-xl border px-2.5 py-2 text-left font-semibold transition ${
                      drugId === d.id
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {result?.organism && result?.drug && (
            <div className="min-w-0 space-y-4 lg:col-span-7">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{result.organism.name} × {result.drug.name}</span>
                  <span
                    className={`rounded-full border px-3 py-1 font-bold ${
                      result.efficacy?.includes("Effective")
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                        : "border-rose-500/40 bg-rose-500/15 text-rose-200"
                    }`}
                  >
                    {result.efficacy}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-slate-300">
                  <strong className="text-emerald-300">Envelope / Virion Coat:</strong> {result.organism.envelope}
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Replication &amp; Blockade Step</div>
                  {result.organism.lifecycle_steps.map((step, idx) => {
                    const blocked = result.blocked_step_idx === idx;
                    return (
                      <div
                        key={step}
                        className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 ${
                          blocked ? "border-emerald-400 bg-emerald-500/15 text-emerald-100 font-semibold" : "border-slate-800 bg-slate-950/60 text-slate-300"
                        }`}
                      >
                        <span>{step}</span>
                        {blocked && <span className="rounded bg-emerald-500/30 px-2 py-0.5 text-[10px] font-bold">BLOCKED</span>}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 flex items-start gap-2 text-cyan-100">
                  <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{result.verdict}</span>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2 text-amber-100">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  <span><strong>MCAT / Pre-Med Pearl:</strong> {result.mcat_trap}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Lac Operon Switchboard */
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-slate-300">Environmental Nutrients</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGlucoseHigh(false)}
                  className={`min-h-[38px] rounded-xl border px-3 py-2 font-semibold transition ${
                    !glucoseHigh ? "border-emerald-400 bg-emerald-500/20 text-emerald-100" : "border-slate-800 bg-slate-950 text-slate-300"
                  }`}
                >
                  Glucose LOW (↑ cAMP)
                </button>
                <button
                  type="button"
                  onClick={() => setGlucoseHigh(true)}
                  className={`min-h-[38px] rounded-xl border px-3 py-2 font-semibold transition ${
                    glucoseHigh ? "border-amber-400 bg-amber-500/20 text-amber-100" : "border-slate-800 bg-slate-950 text-slate-300"
                  }`}
                >
                  Glucose HIGH (↓ cAMP)
                </button>
                <button
                  type="button"
                  onClick={() => setLactosePresent(true)}
                  className={`min-h-[38px] rounded-xl border px-3 py-2 font-semibold transition ${
                    lactosePresent ? "border-cyan-400 bg-cyan-500/20 text-cyan-100" : "border-slate-800 bg-slate-950 text-slate-300"
                  }`}
                >
                  Lactose PRESENT
                </button>
                <button
                  type="button"
                  onClick={() => setLactosePresent(false)}
                  className={`min-h-[38px] rounded-xl border px-3 py-2 font-semibold transition ${
                    !lactosePresent ? "border-rose-400 bg-rose-500/20 text-rose-100" : "border-slate-800 bg-slate-950 text-slate-300"
                  }`}
                >
                  Lactose ABSENT
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-slate-300">Operon Genotype</div>
              <div className="space-y-1.5">
                {(
                  [
                    ["wild_type", "Wild Type (I+ P+ O+ Z+Y+A+)"],
                    ["laci_null", "lacI− Null Repressor (no functional LacI)"],
                    ["operator_constitutive", "O^c Constitutive Operator (repressor can't bind)"],
                    ["laci_superrepressor", "lacI^S Super-Repressor (ignores allolactose)"],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMutantMode(id)}
                    className={`min-h-[36px] w-full rounded-xl border px-3 py-2 text-left font-semibold transition ${
                      mutantMode === id ? "border-violet-400 bg-violet-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {result && (
            <div className="min-w-0 space-y-4 lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-white">E. coli lac Operon Chromosomal State</span>
                <span
                  className={`rounded-full border px-3 py-1 font-mono font-bold ${
                    (result.transcription_pct ?? 0) >= 80
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                      : (result.transcription_pct ?? 0) >= 10
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                        : "border-rose-500/40 bg-rose-500/15 text-rose-200"
                  }`}
                >
                  Transcription: {result.transcription_level}
                </span>
              </div>

              {/* Operon Locus Diagram */}
              <div className="grid grid-cols-4 gap-2 rounded-xl border border-slate-800 bg-[#050811] p-3 text-center">
                <div className={`rounded-lg border p-2 ${result.cap_bound ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200" : "border-slate-700 bg-slate-900 text-slate-400"}`}>
                  <div className="text-[10px] uppercase">CAP Site</div>
                  <div className="font-bold">{result.cap_bound ? "CAP-cAMP Bound" : "Unbound"}</div>
                </div>
                <div className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-200">
                  <div className="text-[10px] uppercase">Promoter</div>
                  <div className="font-bold">RNA Pol</div>
                </div>
                <div className={`rounded-lg border p-2 ${result.repressor_bound ? "border-rose-500/60 bg-rose-500/20 text-rose-200" : "border-cyan-500/50 bg-cyan-500/15 text-cyan-200"}`}>
                  <div className="text-[10px] uppercase">Operator</div>
                  <div className="font-bold">{result.repressor_bound ? "LacI LOCKED" : "Clear (Open)"}</div>
                </div>
                <div className="rounded-lg border border-violet-500/50 bg-violet-500/15 p-2 text-violet-200">
                  <div className="text-[10px] uppercase">lacZ / Y / A</div>
                  <div className="font-mono font-bold">{result.transcription_pct}%</div>
                </div>
              </div>

              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950 border border-slate-800">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${result.transcription_pct ?? 0}%`,
                    backgroundColor: (result.transcription_pct ?? 0) >= 80 ? "#10b981" : (result.transcription_pct ?? 0) >= 10 ? "#f59e0b" : "#f43f5e",
                  }}
                />
              </div>

              <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-violet-100">
                {result.explanation}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
