import { Fragment, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Camera, ChevronDown, ChevronUp, EyeOff, Link2, Play, Sparkles } from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../api";
import { getFactoryConcepts } from "../conceptGlossary";
import { buildPlayLabBriefAthenaRequest } from "../loreAthenaHelpers";
import { LORE_FACTORY_CURIOSITY } from "../loreCuriosity";
import { useNavigation } from "../navigation";
import {
  buildPlayLabBriefData,
  findPairedCodexChapter,
  rankLabConcepts,
  type PairedChapterSummary,
} from "../playLabContext";
import { getDemoForTab } from "../toyDemos";
import { encodeLabStateUrl } from "../wave3Helpers";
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
  embedded = false,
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
  onSelectLabs: (labId?: string) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  embedded?: boolean;
}) {
  const { openAthena } = useNavigation();
  const [pairedChapter, setPairedChapter] = useState<PairedChapterSummary | undefined>(undefined);
  const [termsOpen, setTermsOpen] = useState(false);
  const [snapNotice, setSnapNotice] = useState<string | null>(null);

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

  return (
    <div
      data-play-lab-brief="true"
      className={
        embedded
          ? "border-t border-slate-800/70 bg-slate-950/35 px-3 py-2.5 space-y-2"
          : "mt-2.5 rounded-2xl border border-slate-800/80 bg-slate-900/60 px-3.5 py-2.5 space-y-2"
      }
    >
      {/* Standalone header only when not embedded in unified Play Strip */}
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accentColor }}>
              {brief.title}
            </span>
            {brief.isFeatured && (
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
              >
                Start Here
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onToggleCollapsed}
            data-play-brief-hide="true"
            className="touch-manipulation inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 text-[11px] font-medium text-slate-400 hover:border-slate-700 hover:text-slate-200"
          >
            <EyeOff className="h-3 w-3" />
            <span>Hide Brief</span>
          </button>
        </div>
      )}

      {/* Quiet, Scannable Orientation + Action Pills */}
      <div data-concept-region className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-1 text-xs leading-relaxed text-slate-300">
          {brief.whatItModels && (
            <div>
              {renderFormattedProse(brief.whatItModels, factoryId, seenIds)}
            </div>
          )}
          <div className="pl-2.5 border-l-2 text-slate-200" style={{ borderColor: accentColor }}>
            <span className="font-semibold mr-1.5" style={{ color: accentColor }}>
              Try:
            </span>
            {renderFormattedProse(brief.tryFirst, factoryId, seenIds)}
          </div>
        </div>

        {/* Short, Scannable Action Pills */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {showMe?.visible && (
            <button
              type="button"
              onClick={showMe.onClick}
              data-play-brief-showme="true"
              title={showMe.label || "Launch guided animated walkthrough"}
              className="touch-manipulation inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition"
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
              title={pairedChapter ? `Unit ${pairedChapter.chapterNum}: ${pairedChapter.title}` : "Open paired Codex unit"}
              className="touch-manipulation inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-950/80 px-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-white transition"
            >
              <BookMarked className="h-3.5 w-3.5 text-cyan-300" />
              <span>{pairedChapter ? `Unit ${pairedChapter.chapterNum}` : "Codex"}</span>
            </button>
          )}

          {hasLabsTab && (
            <button
              type="button"
              onClick={() => onSelectLabs(pairedChapter?.labId)}
              data-play-brief-labs="true"
              title={pairedChapter?.labTitle || "Open step-by-step Guided Lab"}
              className="touch-manipulation inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-950/80 px-2.5 text-xs font-semibold text-slate-200 hover:border-indigo-500/50 hover:text-white transition"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
              <span>Guided Lab</span>
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              const hash = encodeLabStateUrl(factoryId, activeTab);
              const full = `${window.location.origin}${window.location.pathname}${hash}`;
              try {
                await navigator.clipboard.writeText(full);
                setSnapNotice("URL copied");
                window.setTimeout(() => setSnapNotice(null), 1800);
              } catch {
                setSnapNotice(hash);
                window.setTimeout(() => setSnapNotice(null), 2500);
              }
            }}
            title="Copy shareable lab state URL"
            className="touch-manipulation inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-700/90 bg-slate-950/80 px-2.5 text-xs font-semibold text-slate-300 hover:border-slate-500 hover:text-white transition"
          >
            <Link2 className="h-3.5 w-3.5 text-sky-300" />
            <span>{snapNotice || "URL"}</span>
          </button>

          {!IS_STANDALONE && (
            <button
              type="button"
              onClick={async () => {
                const hash = encodeLabStateUrl(factoryId, activeTab);
                const canvasEl = document.querySelector("canvas") as HTMLCanvasElement | null;
                let dataUrl = "";
                if (canvasEl) {
                  try {
                    dataUrl = canvasEl.toDataURL("image/png");
                  } catch {
                    dataUrl = "";
                  }
                }
                try {
                  if (dataUrl) {
                    await cogworksApi.snapLab({
                      target: "scoop",
                      factory_id: factoryId,
                      title: brief.title,
                      caption: `${brief.title} snapshot`,
                      image_data_url: dataUrl,
                      lab_url: hash,
                    });
                    setSnapNotice("Snapped → Scoop");
                  } else {
                    await cogworksApi.snapLab({
                      target: "codex",
                      factory_id: factoryId,
                      title: brief.title,
                      caption: brief.whatItModels || brief.tryFirst,
                      lab_url: hash,
                      chapter_id: pairedChapter?.id || "u1",
                    });
                    setSnapNotice("Snapped → Codex");
                  }
                } catch {
                  setSnapNotice("Snap failed");
                }
                window.setTimeout(() => setSnapNotice(null), 2400);
              }}
              title="Snapshot this lab into Scoop Media Tray (canvas) or paired Codex unit"
              className="touch-manipulation inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-700/90 bg-slate-950/80 px-2.5 text-xs font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-white transition"
            >
              <Camera className="h-3.5 w-3.5 text-emerald-300" />
              <span>Snap</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              openAthena(
                buildPlayLabBriefAthenaRequest({
                  factoryId,
                  title: brief.title,
                  whatItModels: brief.whatItModels,
                  tryFirst: brief.tryFirst,
                  pairedUnitTitle: pairedChapter?.title,
                })
              )
            }
            data-play-brief-athena="true"
            title="Ask Athena about this Play Lab and what to watch for"
            className="touch-manipulation inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-2.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ask Athena</span>
          </button>

          {keyTerms.length > 0 && (
            <button
              type="button"
              onClick={() => setTermsOpen((v) => !v)}
              data-play-brief-terms="true"
              className={`touch-manipulation inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition ${
                termsOpen
                  ? "border-violet-400/50 bg-violet-500/15 text-violet-100"
                  : "border-slate-700/90 bg-slate-950/80 text-slate-300 hover:border-slate-500 hover:text-white"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 text-violet-300" />
              <span>Terms ({keyTerms.length})</span>
              {termsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* On-Demand Key Terms Drawer */}
      {termsOpen && keyTerms.length > 0 && (
        <div
          data-play-brief-terms-drawer="true"
          className="grid grid-cols-1 gap-2 pt-1 md:grid-cols-2"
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
              {term.rule && <div className="font-mono text-[11px] text-cyan-300">{term.rule}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
