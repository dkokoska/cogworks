import { useState } from "react";
import { SocraticTutorPanel } from "../../../core/components/SocraticTutorPanel";
import { SrsDeckPanel } from "../../../core/components/SrsDeckPanel";
import type { McatCurriculum } from "../../../core/types";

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
  const [selectedSec, setSelectedSec] = useState<string>("");

  const units = (curriculum?.sections || []).map((s) => ({
    id: s.id,
    code: s.code,
    title: s.title,
  }));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <SrsDeckPanel
          factoryId="mcat"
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
