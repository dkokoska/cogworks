import { useMemo, useState } from "react";
import { Layers, Sparkles } from "lucide-react";
import { SocraticTutorPanel } from "../../../core/components/SocraticTutorPanel";
import { SrsDeckPanel } from "../../../core/components/SrsDeckPanel";
import type { McatCurriculum } from "../../../core/types";

const SECTION_LORE_FACTORIES: Record<string, string[]> = {
  ALL: ["genchem", "orgo", "biochem", "cellbio", "physiology", "physics", "em", "neuro", "cogpsych", "logic", "rhetoric", "philosophy"],
  cpbs: ["genchem", "orgo", "physics", "em", "biochem", "physiology"],
  cars: ["logic", "rhetoric", "philosophy"],
  bbls: ["cellbio", "biochem", "physiology", "orgo"],
  psbb: ["neuro", "cogpsych", "economics", "philosophy"],
};

export function McatRecallTab({
  curriculum,
  tutorTopic,
  pendingPrompt,
  onConsumedPrompt,
  onSummaryChange,
}: {
  curriculum: McatCurriculum | null;
  tutorTopic: string;
  pendingPrompt: string;
  onConsumedPrompt: () => void;
  onSummaryChange?: () => void;
}) {
  const [selectedSec, setSelectedSec] = useState<string>("ALL");
  const [includeLoreCards, setIncludeLoreCards] = useState<boolean>(false);

  const units = (curriculum?.sections || []).map((s) => ({
    id: s.id,
    code: s.code,
    title: s.title,
  }));

  const extraFactoryIds = useMemo(() => {
    if (!includeLoreCards) return undefined;
    return SECTION_LORE_FACTORIES[selectedSec] || SECTION_LORE_FACTORIES.ALL;
  }, [includeLoreCards, selectedSec]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-teal-400" />
            <span className="font-bold text-white">SM-2 Deck Scope:</span>
          </div>
          <div className="inline-flex flex-wrap gap-1.5">
            <button
              type="button"
              data-mcat-srs-scope="core"
              onClick={() => setIncludeLoreCards(false)}
              className={`rounded-xl border px-3 py-1.5 font-semibold transition ${
                !includeLoreCards
                  ? "border-teal-400 bg-teal-500/20 text-teal-100"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
              }`}
            >
              MCAT Core (32)
            </button>
            <button
              type="button"
              data-mcat-srs-scope="shared"
              onClick={() => setIncludeLoreCards(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-semibold transition ${
                includeLoreCards
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              + Linked Lore High-Yield (Shared SM-2)
            </button>
          </div>
        </div>

        <SrsDeckPanel
          factoryId="mcat"
          extraFactoryIds={extraFactoryIds}
          units={units}
          selectedUnitId={selectedSec}
          onSelectUnit={setSelectedSec}
          onSummaryChange={onSummaryChange}
        />
      </div>
      <div className="lg:col-span-5">
        <SocraticTutorPanel
          factoryId="mcat"
          contextKey="mcat-strategy-coach"
          topic={tutorTopic}
          contextText="AAMC MCAT 4-Section Strategy (CPBS, CARS, BBLS, PSBB): dimensional units, Henderson-Hasselbalch buffers, peptide pI, Lineweaver-Burk kinetics, Poiseuille r^4, CARS trap patterns, and PSBB research design."
          pendingPrompt={pendingPrompt}
          onConsumedPrompt={onConsumedPrompt}
        />
      </div>
    </div>
  );
}
