import React, { useMemo, useState } from "react";
import { BookMarked, Search, X } from "lucide-react";
import { ConceptText } from "../ConceptPopover";
import { SocraticTutorPanel } from "../SocraticTutorPanel";

export interface LoreAtlasSection {
  id: string;
  label: string;
  render: () => React.ReactNode;
}

export interface LoreGlossaryEntry {
  term: string;
  category?: string;
  intuition?: string;
  definition?: string;
  example?: string;
  formula?: string;
  pitfall?: string;
  action?: any;
}

export function LoreAtlasCoachTab({
  factoryId,
  accentColor,
  sections,
  activeSection,
  onSelectSection,
  glossary,
  glossaryPlaceholder,
  onGlossaryAction,
  tutorContextKey,
  tutorTopic,
  tutorContext,
  pendingPrompt,
  onConsumedPrompt,
}: {
  factoryId: string;
  accentColor: string;
  sections: LoreAtlasSection[];
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  glossary: LoreGlossaryEntry[];
  glossaryPlaceholder: string;
  onGlossaryAction?: (action: any) => void;
  tutorContextKey: string;
  tutorTopic: string;
  tutorContext: string;
  pendingPrompt: string;
  onConsumedPrompt: () => void;
}) {
  const [glossaryQuery, setGlossaryQuery] = useState("");

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return glossary;
    return glossary.filter((g) => {
      const body = `${g.term} ${g.category || ""} ${g.intuition || ""} ${g.definition || ""} ${g.example || ""}`.toLowerCase();
      return body.includes(q);
    });
  }, [glossary, glossaryQuery]);

  const activeCustom = sections.find((s) => s.id === activeSection);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        {/* Atlas Header & Section Tabs */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div>
            <div
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider"
              style={{ color: accentColor }}
            >
              <BookMarked className="h-3.5 w-3.5" />
              <span>Reference Atlas &amp; Glossary</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Explore structured reference sheets or search key terms while chatting with the Socratic Coach.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {sections.map((s) => {
              const isActive = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => onSelectSection(s.id)}
                  style={
                    isActive
                      ? {
                          borderColor: `${accentColor}88`,
                          backgroundColor: `${accentColor}20`,
                          color: "#ffffff",
                        }
                      : undefined
                  }
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? "shadow-sm"
                      : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
            <button
              onClick={() => onSelectSection("glossary")}
              style={
                activeSection === "glossary"
                  ? {
                      borderColor: `${accentColor}88`,
                      backgroundColor: `${accentColor}20`,
                      color: "#ffffff",
                    }
                  : undefined
              }
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                activeSection === "glossary"
                  ? "shadow-sm"
                  : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-700 hover:text-white"
              }`}
            >
              Glossary ({glossary.length})
            </button>
          </div>
        </div>

        {activeSection === "glossary" ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input
                  value={glossaryQuery}
                  onChange={(e) => setGlossaryQuery(e.target.value)}
                  placeholder={glossaryPlaceholder}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-8 pr-8 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                {glossaryQuery && (
                  <button
                    type="button"
                    onClick={() => setGlossaryQuery("")}
                    aria-label="Clear glossary search"
                    className="absolute right-2.5 top-2 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <span className="shrink-0 text-[11px] font-medium text-slate-400">
                Showing {filteredGlossary.length} of {glossary.length} terms
              </span>
            </div>

            <div className="space-y-2.5">
              {filteredGlossary.map((g) => (
                <div key={g.term} className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-white">{g.term}</span>
                      {g.category && (
                        <span className="ml-1.5 text-[10px] font-semibold uppercase" style={{ color: accentColor }}>
                          {g.category}
                        </span>
                      )}
                    </div>
                    {g.action && onGlossaryAction && (
                      <button
                        onClick={() => onGlossaryAction(g.action)}
                        className="text-[11px] font-semibold hover:brightness-125"
                        style={{ color: accentColor }}
                      >
                        Try Live →
                      </button>
                    )}
                  </div>
                  {(g.intuition || g.definition) && (
                    <p className="mt-1 text-slate-300 leading-relaxed select-text">
                      <ConceptText text={g.intuition || g.definition || ""} factoryId={factoryId} />
                    </p>
                  )}
                  {g.example && (
                    <div className="mt-1.5 text-[11px] text-slate-400">
                      <strong className="text-slate-300">Example:</strong> {g.example}
                    </div>
                  )}
                  {g.formula && (
                    <div className="mt-1 rounded bg-slate-900 px-2 py-1 font-mono text-[11px] text-cyan-300">
                      {g.formula}
                    </div>
                  )}
                  {g.pitfall && (
                    <div className="mt-1 text-[11px] text-amber-300/90">
                      <strong>Watch out:</strong> {g.pitfall}
                    </div>
                  )}
                </div>
              ))}
              {filteredGlossary.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                  No terms match &ldquo;{glossaryQuery}&rdquo;.
                </div>
              )}
            </div>
          </div>
        ) : (
          activeCustom?.render()
        )}
      </div>

      <div className="lg:col-span-5 lg:sticky lg:top-20 lg:self-start">
        <SocraticTutorPanel
          factoryId={factoryId}
          contextKey={tutorContextKey}
          topic={tutorTopic}
          contextText={tutorContext}
          pendingPrompt={pendingPrompt}
          onConsumedPrompt={onConsumedPrompt}
        />
      </div>
    </div>
  );
}
