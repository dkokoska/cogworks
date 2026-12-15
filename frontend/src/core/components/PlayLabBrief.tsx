import { Fragment, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, ChevronDown, ChevronUp, EyeOff, Play, Sparkles } from "lucide-react";
import { getFactoryConcepts } from "../conceptGlossary";
import { LORE_FACTORY_CURIOSITY } from "../loreCuriosity";
import { buildPlayLabBriefData, findPairedCodexChapter, rankLabConcepts, type PairedChapterSummary } from "../playLabContext";
import { getDemoForTab } from "../toyDemos";
import { ConceptText } from "./ConceptPopover";

let cachedCodexSourcesPromise: Promise<
  { factoryId: string; chapters: import("./LoreCodexTab").CodexChapter<any>[] }[]
> | null = null;

function loadCodexSources() {
  if (!cachedCodexSourcesPromise) {
    cachedCodexSourcesPromise = import("../loreRegistry").then((m) => m.ALL_CODEX_SOURCES);
  }
  return cachedCodexSourcesPromise;
}

function renderFormattedProse(text: string, factoryId: string, seenIds: Set<string>) {
  const parts = (text || "").split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={idx} className="font-semibold text-white">
          <ConceptText text={inner} factoryId={factoryId} seenIds={seenIds} />
        </strong>
      );
    }
    return (
      <Fragment key={idx}>
        <ConceptText text={part} factoryId={factoryId} seenIds={seenIds} />
      </Fragment>
    );
  });
}

export function PlayLabBrief({
  factoryId,
  activeTab,
  tabLabel,
  tabTagline,
  accentColor,
  showMe,
  hasCodexTab,
  hasLabsTab,
  onSelectCodex,
  onSelectLabs,
  collapsed,
  onToggleCollapsed,
}: {
  factoryId: string;
  activeTab: string;
  tabLabel: string;
  tabTagline?: string;
  accentColor: string;
  showMe?: { visible: boolean; label?: string; onClick: () => void };
  hasCodexTab: boolean;
  hasLabsTab: boolean;
  onSelectCodex: (chapterId?: string) => void;
  onSelectLabs: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const [pairedChapter, setPairedChapter] = useState<PairedChapterSummary | undefined>(undefined);
  const [termsOpen, setTermsOpen] = useState(false);

  const curiosity = LORE_FACTORY_CURIOSITY[factoryId];
  const demo = useMemo(() => getDemoForTab(factoryId, activeTab), [factoryId, activeTab]);

  useEffect(() => {
    setTermsOpen(false);
  }, [factoryId, activeTab]);

  useEffect(() => {
    let cancelled = false;
    loadCodexSources().then((sources) => {
      if (cancelled) return;
      const entry = sources.find((s) => s.factoryId === factoryId);
      if (!entry) {
        setPairedChapter(undefined);
        return;
      }
      setPairedChapter(
        findPairedCodexChapter(entry.chapters, activeTab, demo?.id, tabLabel, tabTagline)
      );
    });
    return () => {
      cancelled = true;
    };
  }, [factoryId, activeTab, demo?.id, tabLabel, tabTagline]);

  const brief = useMemo(
    () =>
      buildPlayLabBriefData({
        factoryId,
        activeTab,
        tabLabel,
        tabTagline,
        curiosity,
        demo,
        pairedChapter,
      }),
    [factoryId, activeTab, tabLabel, tabTagline, curiosity, demo, pairedChapter]
  );

  const keyTerms = useMemo(() => {
    const raw = getFactoryConcepts(factoryId, 24);
    const contextText = `${brief.title} ${brief.whatItModels} ${brief.tryFirst} ${pairedChapter?.title || ""}`;
    return rankLabConcepts(raw, contextText, 8);
  }, [factoryId, brief.title, brief.whatItModels, brief.tryFirst, pairedChapter?.title]);

  if (collapsed) return null;

  const seenIds = new Set<string>();
  const shortChapterTitle =
    pairedChapter && pairedChapter.title.length > 34
      ? `${pairedChapter.title.slice(0, 32).trimEnd()}…`
      : pairedChapter?.title;

  return (
    <div
      data-play-lab-brief="true"
      className="mt-3 rounded-2xl border bg-slate-900/80 px-4 py-3 space-y-2.5"
      style={{ borderColor: `${accentColor}40` }}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            Lab Brief · {brief.title}
          </span>
          {brief.isFeatured && (
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
              style={{
                backgroundColor: `${accentColor}24`,
                color: accentColor,
              }}
            >
              Start Here
            </span>
          )}
          {pairedChapter && (
            <span className="rounded-full border border-slate-700/80 bg-slate-950/70 px-2 py-0.5 text-[10px] font-medium text-slate-300">
              Pairs with Ch. {pairedChapter.chapterNum}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleCollapsed}
          data-play-brief-hide="true"
          className="touch-manipulation inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 text-[11px] font-medium text-slate-400 hover:border-slate-700 hover:text-slate-200"
        >
          <EyeOff className="h-3 w-3" />
          <span>Hide Brief</span>
        </button>
      </div>

      {/* Plain-English Orientation */}
      <div data-concept-region className="grid grid-cols-1 gap-2 lg:grid-cols-12">
        {brief.whatItModels && (
          <div className="text-xs leading-relaxed text-slate-200 lg:col-span-6">
            <span className="font-semibold text-slate-400 mr-1.5">What it models:</span>
            {renderFormattedProse(brief.whatItModels, factoryId, seenIds)}
          </div>
        )}
        <div
          className={`rounded-xl border border-slate-800/90 bg-slate-950/65 px-3 py-2 text-xs leading-relaxed text-slate-200 ${
            brief.whatItModels ? "lg:col-span-6" : "lg:col-span-12"
          }`}
          style={{ borderLeftWidth: "3px", borderLeftColor: accentColor }}
        >
          <span className="font-semibold mr-1.5" style={{ color: accentColor }}>
            Try this first:
          </span>
          {renderFormattedProse(brief.tryFirst, factoryId, seenIds)}
        </div>
      </div>

      {/* Quick Action Pills */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {showMe?.visible && (
          <button
            type="button"
            onClick={showMe.onClick}
            data-play-brief-showme="true"
            title={showMe.label || "Launch guided animated walkthrough"}
            className="touch-manipulation inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Walk Me Through It</span>
          </button>
        )}

        {hasCodexTab && (
          <button
            type="button"
            onClick={() => onSelectCodex(pairedChapter?.id)}
            data-play-brief-codex="true"
            title={pairedChapter?.title || "Open paired Codex chapter"}
            className="touch-manipulation inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/85 px-3 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-white transition"
          >
            <BookMarked className="h-3.5 w-3.5 text-cyan-300" />
            <span>
              {pairedChapter ? `Read Ch. ${pairedChapter.chapterNum}: ${shortChapterTitle}` : "Read Codex"}
            </span>
          </button>
        )}

        {hasLabsTab && (
          <button
            type="button"
            onClick={onSelectLabs}
            data-play-brief-labs="true"
            title={pairedChapter?.labTitle || "Open step-by-step Guided Lab"}
            className="touch-manipulation inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/85 px-3 text-xs font-semibold text-slate-200 hover:border-indigo-500/50 hover:text-white transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
            <span>Guided Lab</span>
          </button>
        )}

        {keyTerms.length > 0 && (
          <button
            type="button"
            onClick={() => setTermsOpen((v) => !v)}
            data-play-brief-terms="true"
            className={`touch-manipulation inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
              termsOpen
                ? "border-violet-400/50 bg-violet-500/15 text-violet-100"
                : "border-slate-700 bg-slate-950/85 text-slate-300 hover:border-slate-500 hover:text-white"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-violet-300" />
            <span>Key Terms ({keyTerms.length})</span>
            {termsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      {/* On-Demand Key Terms Drawer */}
      {termsOpen && keyTerms.length > 0 && (
        <div
          data-play-brief-terms-drawer="true"
          className="grid grid-cols-1 gap-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3 md:grid-cols-2"
        >
          {keyTerms.map((term) => (
            <div key={term.id} className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-2.5 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white">{term.term}</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-slate-300">
                  {term.category}
                </span>
              </div>
              <div className="text-[11.5px] leading-relaxed text-slate-300">{term.explanation}</div>
              {term.rule && (
                <div className="font-mono text-[11px] text-cyan-300">{term.rule}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
