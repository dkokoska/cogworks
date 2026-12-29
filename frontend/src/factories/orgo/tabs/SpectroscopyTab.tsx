import { useEffect, useState } from "react";
import { Bot, CheckCircle2, HelpCircle, Microscope, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { MoleculeAnalysis, OrgoCurriculum } from "../../../core/types";
import { SpectraViewer } from "../components/SpectraViewer";
import { SafeSvg } from "../../../core/components/SafeSvg";

export function SpectroscopyTab({
  curriculum,
  initialMysteryId,
  onAskTutor,
}: {
  curriculum: OrgoCurriculum;
  initialMysteryId?: string;
  onAskTutor: (topic: string, prompt: string, contextText: string) => void;
}) {
  const [mysteryId, setMysteryId] = useState(initialMysteryId || curriculum.spectroscopy[0]?.id);
  const [selectedCand, setSelectedCand] = useState<string>("");
  const [revealedHints, setRevealedHints] = useState(0);
  const [checkResult, setCheckResult] = useState<{
    correct: boolean;
    chosen_name: string;
    correct_id: string;
    walkthrough: string;
  } | null>(null);
  const [candidateSvgs, setCandidateSvgs] = useState<Record<string, MoleculeAnalysis>>({});

  useEffect(() => {
    if (initialMysteryId) {
      setMysteryId(initialMysteryId);
      setSelectedCand("");
      setRevealedHints(0);
      setCheckResult(null);
    }
  }, [initialMysteryId]);

  const mystery = curriculum.spectroscopy.find((m) => m.id === mysteryId) || curriculum.spectroscopy[0];

  useEffect(() => {
    if (!mystery) return;
    setSelectedCand("");
    setRevealedHints(0);
    setCheckResult(null);
    Promise.all(
      mystery.candidates.map(async (c) => {
        try {
          const analysis = await cogworksApi.analyzeSmiles(c.smiles);
          return [c.id, analysis] as const;
        } catch {
          return null;
        }
      })
    ).then((pairs) => {
      const map: Record<string, MoleculeAnalysis> = {};
      for (const p of pairs) {
        if (p) map[p[0]] = p[1];
      }
      setCandidateSvgs(map);
    });
  }, [mystery]);

  if (!mystery) return null;

  const handleCheck = async () => {
    if (!selectedCand) return;
    const res = await cogworksApi.checkSpectroscopy(mystery.id, selectedCand);
    setCheckResult(res);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {curriculum.spectroscopy.map((m) => (
          <button
            key={m.id}
            onClick={() => setMysteryId(m.id)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              m.id === mystery.id
                ? "border-pink-500/50 bg-pink-500/15 text-pink-200"
                : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
            }`}
          >
            {m.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-300">
                  <Microscope className="h-4 w-4" />
                  <span>Unknown Structure Challenge ({mystery.difficulty})</span>
                </div>
                <h2 className="mt-0.5 text-xl font-bold text-white">{mystery.title}</h2>
              </div>
              <div className="flex gap-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-center">
                  <div className="text-[10px] text-slate-500">Formula</div>
                  <div className="font-mono text-sm font-bold text-white">{mystery.formula}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-center">
                  <div className="text-[10px] text-slate-500">IHD</div>
                  <div className="font-mono text-sm font-bold text-emerald-300">{mystery.ihd}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-center">
                  <div className="text-[10px] text-slate-500">MW</div>
                  <div className="font-mono text-sm font-bold text-cyan-300">{mystery.mw}</div>
                </div>
              </div>
            </div>
          </div>

          <SpectraViewer irPeaks={mystery.ir_peaks} nmrPeaks={mystery.nmr_peaks} />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <IntuitionCallout title="3-Step Unknown Workflow">
            1) Use <strong>IHD</strong> to count rings + π bonds. 2) Check <strong>IR</strong> for –OH (~3340) vs C=O (~1715–1745). 3) Match <strong>¹H NMR</strong> n+1 splittings &amp; integrations!
          </IntuitionCallout>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Select the Matching Candidate Structure
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {mystery.candidates.map((cand) => {
                const selected = selectedCand === cand.id;
                const analysis = candidateSvgs[cand.id];
                return (
                  <button
                    key={cand.id}
                    onClick={() => setSelectedCand(cand.id)}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      selected
                        ? "border-emerald-500 bg-emerald-950/30"
                        : "border-slate-800 bg-slate-950/75 hover:border-slate-700"
                    }`}
                  >
                    {analysis?.svg && (
                      <SafeSvg
                        className="mb-1.5 flex justify-center rounded-lg bg-[#090d16] p-1 [&_svg]:max-h-[95px] [&_svg]:w-auto"
                        svg={analysis.svg}
                      />
                    )}
                    <div className="text-xs font-bold text-white">{cand.name}</div>
                    <div className="font-mono text-[10px] text-slate-400">{cand.smiles}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={handleCheck}
                disabled={!selectedCand}
                className="flex-1 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
              >
                Verify Unknown
              </button>
              <button
                onClick={() => setRevealedHints((h) => Math.min(mystery.hints.length, h + 1))}
                disabled={revealedHints >= mystery.hints.length}
                className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-medium text-amber-200 disabled:opacity-40"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Hint ({revealedHints}/{mystery.hints.length})
              </button>
              <button
                onClick={() =>
                  onAskTutor(
                    mystery.title,
                    `Help me interpret the IR and 1H NMR spectrum for ${mystery.formula} (IHD ${mystery.ihd}) without immediately giving away the answer.`,
                    `IR: ${mystery.ir_peaks.map((p) => p.wavenumber).join(", ")} cm-1 | NMR: ${mystery.nmr_peaks.map((p) => `${p.ppm}ppm ${p.integration}H ${p.multiplicity}`).join(", ")}`
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-medium text-indigo-200"
              >
                <Bot className="h-3.5 w-3.5" />
                Tutor
              </button>
            </div>

            {revealedHints > 0 && (
              <div className="space-y-1.5 pt-1">
                {mystery.hints.slice(0, revealedHints).map((h, i) => (
                  <div key={i} className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-100">
                    <strong>Hint {i + 1}:</strong> {h}
                  </div>
                ))}
              </div>
            )}

            {checkResult && (
              <div
                className={`rounded-xl border p-3.5 text-xs ${
                  checkResult.correct
                    ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-100"
                    : "border-rose-500/40 bg-rose-950/30 text-rose-100"
                }`}
              >
                <div className="mb-1 flex items-center gap-1.5 font-bold">
                  {checkResult.correct ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400" />
                  )}
                  <span>
                    {checkResult.correct
                      ? `Correct! ${checkResult.chosen_name} solved.`
                      : `Not ${checkResult.chosen_name}. Clue to narrow it down:`}
                  </span>
                </div>
                <p className="leading-relaxed">{checkResult.walkthrough}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
