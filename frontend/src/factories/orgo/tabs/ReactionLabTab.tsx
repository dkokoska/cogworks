import { useCallback, useEffect, useState } from "react";
import { Atom, Bot, ChevronLeft, ChevronRight, FlaskConical, Play, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { MoleculeAnalysis, OrgoCurriculum, SneSimulationResult } from "../../../core/types";
import { MechanismDiagram } from "../components/MechanismDiagram";
import { SafeSvg } from "../../../core/components/SafeSvg";

export function ReactionLabTab({
  curriculum,
  initialSubtab = "mechanisms",
  initialMechanismId,
  initialStepIdx,
  initialSmiles,
  initialSnePreset,
  onAskTutor,
}: {
  curriculum: OrgoCurriculum;
  initialSubtab?: "mechanisms" | "simulator";
  initialMechanismId?: string;
  initialStepIdx?: number;
  initialSmiles?: string;
  initialSnePreset?: { substrate: string; reagent: string; solvent: string; temperature: string };
  onAskTutor: (topic: string, prompt: string, contextText: string) => void;
}) {
  const [subtab, setSubtab] = useState<"mechanisms" | "simulator">(initialSubtab);
  const [mechId, setMechId] = useState(initialMechanismId || curriculum.mechanisms[0]?.id);
  const [stepIdx, setStepIdx] = useState(initialStepIdx ?? 0);

  // Simulator + RDKit state
  const [sneParams, setSneParams] = useState(
    initialSnePreset || {
      substrate: "secondary",
      reagent: "strong_nu_weak_base",
      solvent: "aprotic",
      temperature: "room",
    }
  );
  const [sneResult, setSneResult] = useState<SneSimulationResult | null>(null);

  const [smilesInput, setSmilesInput] = useState(initialSmiles || curriculum.presets[0]?.smiles || "CC(=O)O");
  const [molAnalysis, setMolAnalysis] = useState<MoleculeAnalysis | null>(null);
  const [molError, setMolError] = useState("");

  useEffect(() => {
    setSubtab(initialSubtab);
  }, [initialSubtab]);

  useEffect(() => {
    if (initialMechanismId) {
      setMechId(initialMechanismId);
      setStepIdx(initialStepIdx ?? 0);
    }
  }, [initialMechanismId, initialStepIdx]);

  useEffect(() => {
    if (typeof initialStepIdx === "number") {
      setStepIdx(initialStepIdx);
    }
  }, [initialStepIdx]);

  useEffect(() => {
    if (initialSmiles) {
      setSmilesInput(initialSmiles);
    }
  }, [initialSmiles]);

  useEffect(() => {
    if (initialSnePreset) {
      setSneParams(initialSnePreset);
    }
  }, [initialSnePreset]);

  const runSne = useCallback(async (params: typeof sneParams) => {
    try {
      const res = await cogworksApi.simulateSne(params);
      setSneResult(res);
    } catch {
      // ignore transient error
    }
  }, []);

  useEffect(() => {
    runSne(sneParams);
  }, [sneParams, runSne]);

  const inspectSmiles = useCallback(async (smi: string) => {
    setMolError("");
    try {
      const res = await cogworksApi.analyzeSmiles(smi);
      setMolAnalysis(res);
    } catch (err) {
      setMolError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    inspectSmiles(smilesInput);
  }, [smilesInput, inspectSmiles]);

  const activeMech = curriculum.mechanisms.find((m) => m.id === mechId) || curriculum.mechanisms[0];
  const activeStep = activeMech?.steps[Math.min(stepIdx, (activeMech?.steps.length || 1) - 1)];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
          <button
            onClick={() => setSubtab("mechanisms")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
              subtab === "mechanisms" ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white"
            }`}
          >
            Curved-Arrow Mechanisms (10)
          </button>
          <button
            onClick={() => setSubtab("simulator")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
              subtab === "simulator" ? "bg-cyan-500 text-slate-950" : "text-slate-300 hover:text-white"
            }`}
          >
            SN/E Simulator &amp; RDKit Inspector
          </button>
        </div>
      </div>

      {subtab === "mechanisms" && activeMech && activeStep && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Select Reaction Mechanism</div>
            <div className="space-y-2 max-h-[650px] overflow-y-auto pr-1">
              {curriculum.mechanisms.map((m) => {
                const selected = m.id === activeMech.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      setMechId(m.id);
                      setStepIdx(0);
                    }}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      selected
                        ? "border-emerald-500/50 bg-emerald-950/25"
                        : "border-slate-800 bg-slate-900/75 hover:border-slate-700"
                    }`}
                  >
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">{m.category}</div>
                    <div className="mt-0.5 text-sm font-semibold text-white">{m.title}</div>
                    <div className="mt-1 font-mono text-[11px] text-slate-400">{m.overall_equation}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">{activeMech.category}</div>
                  <h2 className="mt-0.5 text-xl font-bold text-white">{activeMech.title}</h2>
                  <div className="mt-1.5 inline-block rounded-lg border border-slate-800 bg-slate-950 px-3 py-1 font-mono text-xs text-cyan-200">
                    {activeMech.overall_equation}
                  </div>
                </div>
                <button
                  onClick={() =>
                    onAskTutor(
                      activeMech.title,
                      `Coach me on Step ${activeStep.step_num} (${activeStep.title}) of ${activeMech.title}. Why does ${activeStep.electron_flow}?`,
                      `${activeMech.overall_equation} | Rate: ${activeMech.rate_law} | Stereo: ${activeMech.stereochemistry}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
                >
                  <Bot className="h-4 w-4" />
                  Ask Tutor Why
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Kinetics / Rate Law</div>
                  <div className="mt-0.5 font-medium text-slate-200">{activeMech.rate_law}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Stereochemistry</div>
                  <div className="mt-0.5 font-medium text-slate-200">{activeMech.stereochemistry}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Regiochemistry</div>
                  <div className="mt-0.5 font-medium text-slate-200">{activeMech.regiochemistry}</div>
                </div>
              </div>
            </div>

            <MechanismDiagram mechanism={activeMech} activeStep={activeStep} />

            {/* Step Controls & Electron Flow Narrative */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-white">{activeStep.title}</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                    disabled={stepIdx === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <span className="text-xs font-mono text-slate-400">
                    {stepIdx + 1} / {activeMech.steps.length}
                  </span>
                  <button
                    onClick={() => setStepIdx((i) => Math.min(activeMech.steps.length - 1, i + 1))}
                    disabled={stepIdx >= activeMech.steps.length - 1}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-40"
                  >
                    Next Step
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-200">{activeStep.electron_flow}</p>
              <IntuitionCallout>{activeStep.intuition}</IntuitionCallout>
              <div className="text-xs text-slate-400">
                <strong>Solvent &amp; Condition Note:</strong> {activeMech.solvent_note}
              </div>
            </div>
          </div>
        </div>
      )}

      {subtab === "simulator" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* SN2 / SN1 / E2 / E1 Simulator */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                <FlaskConical className="h-4 w-4" />
                <span>SN2 / SN1 / E2 / E1 Decision Simulator</span>
              </div>
              <h3 className="mt-0.5 text-lg font-bold text-white">Predict Pathway Competition Live</h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">Alkyl Halide Substrate</label>
                <select
                  value={sneParams.substrate}
                  onChange={(e) => setSneParams({ ...sneParams, substrate: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  <option value="methyl">Methyl (CH3–Br)</option>
                  <option value="primary">Primary 1° (R–CH2Br)</option>
                  <option value="secondary">Secondary 2° (R2CH–Br)</option>
                  <option value="tertiary">Tertiary 3° (R3C–Br)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Reagent (Nucleophile vs Base)</label>
                <select
                  value={sneParams.reagent}
                  onChange={(e) => setSneParams({ ...sneParams, reagent: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  <option value="strong_nu_weak_base">Strong Nu / Weak Base (CN⁻, I⁻, RS⁻)</option>
                  <option value="strong_nu_strong_base">Strong Nu / Small Strong Base (NaOEt, NaOH)</option>
                  <option value="bulky_base">Bulky Strong Base (KOtBu, LDA)</option>
                  <option value="weak_nu_weak_base">Weak Nu / Weak Base (H2O, EtOH)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Solvent Class</label>
                <select
                  value={sneParams.solvent}
                  onChange={(e) => setSneParams({ ...sneParams, solvent: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  <option value="aprotic">Polar Aprotic (DMSO, DMF, Acetone)</option>
                  <option value="protic">Polar Protic (H2O, MeOH, EtOH)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Temperature</label>
                <select
                  value={sneParams.temperature}
                  onChange={(e) => setSneParams({ ...sneParams, temperature: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  <option value="room">Room Temperature (25°C)</option>
                  <option value="warm">Heated (Δ / Reflux)</option>
                </select>
              </div>
            </div>

            {sneResult && (
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/85 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Predicted Major Pathway</span>
                  <span className="rounded-full border border-cyan-500/40 bg-cyan-500/15 px-3 py-0.5 text-sm font-bold text-cyan-200">
                    {sneResult.major_pathway}
                  </span>
                </div>

                <div className="space-y-2">
                  {(["SN2", "SN1", "E2", "E1"] as const).map((k) => {
                    const pct = sneResult.percentages[k];
                    const color =
                      k === "SN2" ? "bg-emerald-500" : k === "SN1" ? "bg-indigo-500" : k === "E2" ? "bg-amber-500" : "bg-rose-500";
                    return (
                      <div key={k}>
                        <div className="mb-0.5 flex justify-between text-xs">
                          <span className="font-semibold text-slate-200">{k}</span>
                          <span className="font-mono text-slate-400">{pct}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                          <div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-2 pt-2 text-xs sm:grid-cols-2">
                  <div className="rounded-lg bg-slate-900 p-2">
                    <span className="text-slate-500">Rate Law:</span>{" "}
                    <span className="font-medium text-slate-200">{sneResult.rate_law}</span>
                  </div>
                  <div className="rounded-lg bg-slate-900 p-2">
                    <span className="text-slate-500">Regiochemistry:</span>{" "}
                    <span className="font-medium text-slate-200">{sneResult.regiochemistry}</span>
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900 p-2 text-xs">
                  <span className="text-slate-500">Stereochemistry:</span>{" "}
                  <span className="font-medium text-slate-200">{sneResult.stereochemistry}</span>
                </div>

                <ul className="space-y-1 text-xs text-slate-300">
                  {sneResult.rules.map((r) => (
                    <li key={r} className="flex items-start gap-1.5">
                      <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-amber-300" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Live RDKit Molecule & Stereocenter Inspector */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <Atom className="h-4 w-4" />
                <span>Live RDKit Structure, Stereocenter &amp; SMARTS Inspector</span>
              </div>
              <h3 className="mt-0.5 text-lg font-bold text-white">Inspect Any Molecule</h3>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {curriculum.presets.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSmilesInput(p.smiles)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                    smilesInput === p.smiles
                      ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-200"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={smilesInput}
                onChange={(e) => setSmilesInput(e.target.value)}
                placeholder="Enter SMILES (e.g. CC(=O)Oc1ccccc1C(=O)O)"
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
              />
              <button
                onClick={() => inspectSmiles(smilesInput)}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                <Play className="h-3.5 w-3.5" />
                Analyze
              </button>
            </div>

            {molError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">{molError}</div>
            )}

            {molAnalysis && (
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
                <div className="flex justify-center rounded-xl border border-slate-800/80 bg-[#0b101b] p-2">
                  <SafeSvg
                    className="[&_svg]:max-h-[210px] [&_svg]:w-auto"
                    svg={molAnalysis.svg}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div className="rounded-lg bg-slate-900 p-2">
                    <div className="text-[10px] text-slate-500">Formula</div>
                    <div className="font-mono font-bold text-white">{molAnalysis.formula}</div>
                  </div>
                  <div className="rounded-lg bg-slate-900 p-2">
                    <div className="text-[10px] text-slate-500">IHD (Unsat.)</div>
                    <div className="font-mono font-bold text-emerald-300">{molAnalysis.ihd}</div>
                  </div>
                  <div className="rounded-lg bg-slate-900 p-2">
                    <div className="text-[10px] text-slate-500">MW / cLogP</div>
                    <div className="font-mono font-bold text-cyan-300">
                      {molAnalysis.mw} / {molAnalysis.clogp}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-900 p-2">
                    <div className="text-[10px] text-slate-500">TPSA (Å²)</div>
                    <div className="font-mono font-bold text-indigo-300">{molAnalysis.tpsa}</div>
                  </div>
                </div>

                <div className="text-xs">
                  <div className="mb-1 font-semibold text-slate-300">
                    Chiral Centers ({molAnalysis.chiral_centers.length})
                    {molAnalysis.ez_bonds.length > 0 ? ` • E/Z Double Bonds (${molAnalysis.ez_bonds.length})` : ""}
                  </div>
                  {molAnalysis.chiral_centers.length === 0 ? (
                    <span className="text-slate-500">Achiral (no tetrahedral stereocenters detected).</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {molAnalysis.chiral_centers.map((c) => (
                        <span
                          key={c.atom_index}
                          className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-200"
                        >
                          {c.symbol}#{c.atom_index} → ({c.label})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="text-xs">
                  <div className="mb-1.5 font-semibold text-slate-300">Detected Functional Groups (SMARTS)</div>
                  <div className="space-y-1.5">
                    {molAnalysis.functional_groups.map((fg) => (
                      <div key={fg.name} className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5">
                        <span className="font-semibold text-cyan-300">
                          {fg.name} (×{fg.count})
                        </span>{" "}
                        <span className="text-slate-400">— {fg.note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
