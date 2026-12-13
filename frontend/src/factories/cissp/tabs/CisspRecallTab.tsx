import { useState } from "react";
import { SocraticTutorPanel } from "../../../core/components/SocraticTutorPanel";
import { SrsDeckPanel } from "../../../core/components/SrsDeckPanel";
import type { CisspCurriculum } from "../../../core/types";

export function CisspRecallTab({
  curriculum,
  tutorTopic,
  pendingPrompt,
  onConsumedPrompt,
  onSummaryChange,
}: {
  curriculum: CisspCurriculum;
  tutorTopic: string;
  pendingPrompt: string;
  onConsumedPrompt: () => void;
  onSummaryChange?: () => void;
}) {
  const [selectedDomain, setSelectedDomain] = useState<string>("");
  const [glossaryQuery, setGlossaryQuery] = useState("");
  const [subMode, setSubMode] = useState<"deck" | "glossary">("deck");

  const units = curriculum.domains.map((d) => ({
    id: d.id,
    code: `${d.code} (${d.weight_pct}%)`,
    title: d.title,
  }));

  const q = glossaryQuery.trim().toLowerCase();
  const filteredGlossary = curriculum.glossary.filter(
    (g) => !q || g.term.toLowerCase().includes(q) || g.domain.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q)
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: 32 SM-2 Flashcards OR Searchable Glossary */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            <button
              onClick={() => setSubMode("deck")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                subMode === "deck" ? "bg-amber-500/20 text-amber-200" : "text-slate-400 hover:text-white"
              }`}
            >
              32 SM-2 Exam Flashcards
            </button>
            <button
              onClick={() => setSubMode("glossary")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                subMode === "glossary" ? "bg-amber-500/20 text-amber-200" : "text-slate-400 hover:text-white"
              }`}
            >
              High-Yield Glossary ({curriculum.glossary.length})
            </button>
          </div>
        </div>

        {subMode === "deck" ? (
          <SrsDeckPanel
            factoryId="cissp"
            units={units}
            selectedUnitId={selectedDomain}
            onSelectUnit={setSelectedDomain}
            onSummaryChange={onSummaryChange}
          />
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <input
              type="text"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Search CISSP terms (e.g., Bell-LaPadula, Kerberos, SOC 2, RPO)..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1 text-xs">
              {filteredGlossary.map((g) => (
                <div key={g.term} className="rounded-xl border border-slate-800 bg-slate-950/85 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{g.term}</span>
                    <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      {g.domain}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-300 leading-relaxed">{g.definition}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: Socratic AI CISO Coach */}
      <div className="lg:col-span-5">
        <SocraticTutorPanel
          factoryId="cissp"
          contextKey="cissp-ciso-coach"
          topic={tutorTopic}
          contextText="ISC2 CISSP Manager Mindset: Canon 1 Life Safety > Statutory/Policy > Quantitative Risk & BIA > Formal CAB Process > Technical Implementation."
          pendingPrompt={pendingPrompt}
          onConsumedPrompt={onConsumedPrompt}
        />
      </div>
    </div>
  );
}
