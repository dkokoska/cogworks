import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Download,
  ExternalLink,
  GripVertical,
  Layers,
  Loader2,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { IS_STANDALONE } from "../../../core/api";
import type { ScoopIssue, ScoopSection } from "../../../core/types";
import { computeFlatplan } from "../flatplan";

const STATUS_BADGE: Record<string, string> = {
  ready: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
  review: "border-amber-500/40 bg-amber-500/15 text-amber-200",
  draft: "border-slate-700 bg-slate-900 text-slate-300",
};

export function ScoopFlatplanView({
  issue,
  onOpenSectionProof,
  onSelectStoryInProof,
  onCreateSection,
  onMoveSection,
  onDeleteSection,
  onToggleSectionRecto,
  onMoveStoryToSection,
  onDropStoryInFlatplan,
}: {
  issue: ScoopIssue;
  onOpenSectionProof: (sectionScope: number | "unassigned" | "all") => void;
  onSelectStoryInProof: (storyId: number, sectionId: number | null) => void;
  onCreateSection: (payload: {
    title: string;
    kicker: string;
    target_pages: number;
    start_on_recto: boolean;
  }) => Promise<void>;
  onMoveSection: (sectionId: number, dir: -1 | 1) => Promise<void>;
  onDeleteSection: (sectionId: number) => Promise<void>;
  onToggleSectionRecto: (sec: ScoopSection) => Promise<void>;
  onMoveStoryToSection: (storyId: number, targetSectionId: number | null) => Promise<void>;
  onDropStoryInFlatplan?: (
    draggedStoryId: number,
    target: { targetStoryId?: number | null; targetSectionId: number | null; promoteToCover?: boolean }
  ) => Promise<void>;
}) {
  const flatplan = useMemo(() => computeFlatplan(issue), [issue]);
  const [newOpen, setNewOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [kicker, setKicker] = useState("SECTION");
  const [targetPages, setTargetPages] = useState(0);
  const [startRecto, setStartRecto] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busySecId, setBusySecId] = useState<number | null>(null);
  const [draggedStoryId, setDraggedStoryId] = useState<number | null>(null);
  const [dropTargetSecKey, setDropTargetSecKey] = useState<string | null>(null);
  const [dropTargetStoryId, setDropTargetStoryId] = useState<number | null>(null);
  const [dropTargetPageNum, setDropTargetPageNum] = useState<number | null>(null);

  const clearDragState = () => {
    setDraggedStoryId(null);
    setDropTargetSecKey(null);
    setDropTargetStoryId(null);
    setDropTargetPageNum(null);
  };

  const isStoryDrag = (e: React.DragEvent) =>
    draggedStoryId !== null ||
    e.dataTransfer.types.includes("application/x-scoop-story") ||
    e.dataTransfer.types.includes("text/plain");

  const extractDroppedStoryId = (e: React.DragEvent): number => {
    const raw =
      e.dataTransfer.getData("application/x-scoop-story") ||
      e.dataTransfer.getData("text/plain");
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
    return draggedStoryId ?? NaN;
  };

  const orderedSections = useMemo(
    () => [...(issue.sections || [])].sort((a, b) => a.position - b.position || a.id - b.id),
    [issue.sections]
  );
  const hasUnassignedFrontMatter = useMemo(
    () => flatplan.sections.some((sec) => sec.id === null),
    [flatplan.sections]
  );
  const coverLeadStory = useMemo(() => {
    const ordered = [...(issue.stories || [])].sort((a, b) => a.position - b.position || a.id - b.id);
    return ordered.find((s) => s.slot === "lead") || ordered.find((s) => s.slot !== "photo" && s.slot !== "section") || null;
  }, [issue.stories]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      await onCreateSection({
        title: title.trim(),
        kicker: kicker.trim() || "SECTION",
        target_pages: Math.max(0, Number(targetPages) || 0),
        start_on_recto: startRecto,
      });
      setTitle("");
      setKicker("SECTION");
      setTargetPages(0);
      setNewOpen(false);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div data-scoop-flatplan="true" className="space-y-4">
      {/* Book & Magazine Telemetry Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Estimated Extent
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-xl font-black text-white">~{flatplan.estPages} pp</span>
            <span className="text-[11px] text-slate-400">({flatplan.paddedPages} even)</span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            {issue.story_count ?? issue.stories.length} items · {(issue.total_words || 0).toLocaleString()} words
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Sections &amp; Spreads
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-xl font-black text-amber-300">{orderedSections.length}</span>
            <span className="text-[11px] text-slate-400">sections · {flatplan.spreads.length} spreads</span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-500">
            Click any spread item to edit in Proof
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Editorial Readiness
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-bold">
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-emerald-200">
              {flatplan.statusCounts.ready} Ready
            </span>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-amber-200">
              {flatplan.statusCounts.review} Review
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-slate-300">
              {flatplan.statusCounts.draft} Draft
            </span>
          </div>
        </div>

        {flatplan.paddedPages < 36 ? (
          <div
            data-scoop-binding-mode="saddle_stitch"
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Saddle-Stitch Binding
            </div>
            <div className="mt-1 text-xs font-bold text-cyan-200">
              Folded Signatures · {Math.max(1, Math.ceil(flatplan.paddedPages / 4))}{" "}
              {Math.max(1, Math.ceil(flatplan.paddedPages / 4)) === 1 ? "sheet" : "sheets"}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              Perfect-bound spine begins at ~36+ pp
            </div>
          </div>
        ) : (
          <div
            data-scoop-binding-mode="perfect_bound"
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Perfect-Bound Spine
            </div>
            <div className="mt-1 text-xs font-bold text-cyan-200">
              {flatplan.spineMmCream.toFixed(2)} mm <span className="font-normal text-slate-400">(60lb cream)</span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-300">
              {flatplan.spineMmWhite.toFixed(2)} mm <span className="text-slate-500">(50lb white · {flatplan.spineInchesCream}&quot;)</span>
            </div>
          </div>
        )}
      </div>

      {/* Section Manager */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Layers className="h-4 w-4 text-amber-300" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Magazine Sections ({orderedSections.length}
              {hasUnassignedFrontMatter ? " + Front Matter" : ""})
            </span>
            <span className="hidden sm:inline text-[11px] text-slate-400">
              · Drag any story from the Spread Ladder below onto a section to reassign
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!IS_STANDALONE && (
              <>
                <a
                  href={`/api/factories/scoop/issues/${issue.id}/export/html?book_mode=true&include_toc=true&embed_images=false`}
                  target="_blank"
                  rel="noreferrer"
                  data-scoop-book-print-btn="true"
                  title="Open perfect-bound book print view with auto-TOC, recto/verso inside gutters & running folios"
                  className="inline-flex items-center gap-1 rounded-xl border border-sky-500/45 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Book Print (TOC + Gutters)</span>
                </a>
                <a
                  href={`/api/factories/scoop/issues/${issue.id}/export/epub`}
                  data-scoop-epub-btn="true"
                  title="Download standards-compliant EPUB 3 eBook for readers & tablets"
                  className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>EPUB 3</span>
                </a>
              </>
            )}
            <button
              type="button"
              data-scoop-new-section-btn="true"
              onClick={() => setNewOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Section</span>
            </button>
          </div>
        </div>

        {newOpen && (
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-2 rounded-xl border border-amber-500/35 bg-slate-950 p-3 text-xs sm:grid-cols-6">
            <input
              type="text"
              required
              data-scoop-section-title-input="true"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Section Title (e.g. Features, Science Desk)"
              className="sm:col-span-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
            <input
              type="text"
              value={kicker}
              onChange={(e) => setKicker(e.target.value)}
              placeholder="Kicker"
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
            />
            <label className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <span>Target pp:</span>
              <input
                type="number"
                min={0}
                max={500}
                value={targetPages}
                onChange={(e) => setTargetPages(Math.max(0, Number(e.target.value) || 0))}
                className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-right text-white"
              />
            </label>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={startRecto}
                onChange={(e) => setStartRecto(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-amber-400"
              />
              <span>Start on Recto (odd p.)</span>
            </label>
            <div className="flex gap-1.5">
              <button
                type="submit"
                disabled={creating || !title.trim()}
                className="flex-1 rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45"
              >
                {creating ? "Adding..." : "Create"}
              </button>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {flatplan.sections.map((secSummary) => {
            const rawSec = secSummary.id !== null ? orderedSections.find((s) => s.id === secSummary.id) : null;
            const rawIdx = rawSec ? orderedSections.findIndex((s) => s.id === rawSec.id) : -1;
            const overBudget =
              secSummary.targetPages > 0 && secSummary.estPages > secSummary.targetPages + 1;
            const secDropKey = secSummary.id === null ? "unassigned" : String(secSummary.id);
            const isDropActive = dropTargetSecKey === secDropKey;
            return (
              <div
                key={secSummary.id ?? "front-matter"}
                data-scoop-section-drop={secDropKey}
                onDragOver={(e) => {
                  if (!isStoryDrag(e)) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dropTargetSecKey !== secDropKey) setDropTargetSecKey(secDropKey);
                }}
                onDragLeave={() => {
                  if (dropTargetSecKey === secDropKey) setDropTargetSecKey(null);
                }}
                onDrop={async (e) => {
                  e.preventDefault();
                  const droppedId = extractDroppedStoryId(e);
                  clearDragState();
                  if (!Number.isFinite(droppedId) || droppedId <= 0) return;
                  await onMoveStoryToSection(droppedId, secSummary.id);
                }}
                className={`rounded-xl border p-3 text-xs space-y-2 transition ${
                  isDropActive
                    ? "border-amber-400 bg-amber-500/15 ring-1 ring-amber-400/60"
                    : "border-slate-800 bg-slate-950/85"
                }`}
                style={{ borderLeftWidth: 4, borderLeftColor: secSummary.accentColor }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {secSummary.kicker} · <span className="whitespace-nowrap">pp. {secSummary.startPage}–{secSummary.endPage}</span>
                    </div>
                    <div className="truncate font-bold text-white">{secSummary.title}</div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      overBudget
                        ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
                        : "border-slate-700 bg-slate-900 text-slate-300"
                    }`}
                  >
                    ~{secSummary.estPages}
                    {secSummary.targetPages > 0 ? ` / ${secSummary.targetPages}` : ""} pp
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    {secSummary.storyCount} {secSummary.storyCount === 1 ? "item" : "items"} · {secSummary.wordCount.toLocaleString()}w
                  </span>
                  {secSummary.insertedBlankVerso && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-200">
                      +Blank Verso
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-800/80">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenSectionProof(secSummary.id === null ? "unassigned" : secSummary.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-200 hover:bg-amber-500/25"
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>Open Proof</span>
                    </button>
                    {!IS_STANDALONE && (
                      <a
                        href={`/api/factories/scoop/issues/${issue.id}/export/html?section_id=${
                          secSummary.id === null ? "unassigned" : secSummary.id
                        }&embed_images=false`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:border-sky-400/50"
                        title="Open print/PDF proof for just this section"
                      >
                        <Printer className="h-3 w-3 text-sky-400" />
                        <span>Print</span>
                      </a>
                    )}
                  </div>

                  {rawSec && (
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={busySecId === rawSec.id}
                        onClick={async () => {
                          setBusySecId(rawSec.id);
                          try {
                            await onToggleSectionRecto(rawSec);
                          } finally {
                            setBusySecId(null);
                          }
                        }}
                        title="Toggle starting this section on an odd right-hand page (recto)"
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          rawSec.start_on_recto
                            ? "bg-cyan-500/20 text-cyan-200"
                            : "text-slate-400 hover:bg-slate-800"
                        }`}
                      >
                        Recto
                      </button>
                      <button
                        type="button"
                        disabled={rawIdx <= 0 || busySecId === rawSec.id}
                        onClick={async () => {
                          setBusySecId(rawSec.id);
                          try {
                            await onMoveSection(rawSec.id, -1);
                          } finally {
                            setBusySecId(null);
                          }
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={rawIdx >= orderedSections.length - 1 || busySecId === rawSec.id}
                        onClick={async () => {
                          setBusySecId(rawSec.id);
                          try {
                            await onMoveSection(rawSec.id, 1);
                          } finally {
                            setBusySecId(null);
                          }
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={busySecId === rawSec.id}
                        onClick={async () => {
                          setBusySecId(rawSec.id);
                          try {
                            await onDeleteSection(rawSec.id);
                          } finally {
                            setBusySecId(null);
                          }
                        }}
                        title="Delete section (keeps stories in Front Matter)"
                        className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400 disabled:opacity-30"
                      >
                        {busySecId === rawSec.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Trash2 className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Facing 2-Page Spread Ladder */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Facing Spread Ladder ({flatplan.spreads.length} spreads · {flatplan.paddedPages} pp)
          </div>
          <span className="text-[11px] text-slate-400">
            Drag stories across pages or sections to reorder/reassign · Odd = Recto · Even = Verso
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {flatplan.spreads.map((spread) => (
            <div
              key={spread.index}
              data-scoop-spread-index={spread.index}
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span>{spread.label}</span>
                {spread.leftPage?.isBlankRectoSpacer && (
                  <span className="text-amber-300">Blank Verso</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {[spread.leftPage, spread.rightPage].map((page, colIdx) => {
                  if (!page) {
                    return (
                      <div
                        key={`empty-${colIdx}`}
                        className="min-h-[112px] rounded-lg border border-dashed border-slate-700/70 bg-slate-900/30 flex items-center justify-center text-[10px] font-medium text-slate-400"
                      >
                        {colIdx === 0 ? "Outside Spine" : "Back Wrap"}
                      </div>
                    );
                  }
                  const isFrontCoverPage = page.side === "cover" || page.pageNumber === 1;
                  const pageTargetSectionId = isFrontCoverPage
                    ? null
                    : page.side === "back" && orderedSections.length > 0
                    ? orderedSections[orderedSections.length - 1].id
                    : page.sectionId;
                  const isPageDropActive = dropTargetPageNum === page.pageNumber && dropTargetStoryId === null;
                  return (
                    <div
                      key={page.pageNumber}
                      data-scoop-flatplan-page={page.pageNumber}
                      onDragOver={(e) => {
                        if (!isStoryDrag(e)) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "move";
                        if (dropTargetPageNum !== page.pageNumber) setDropTargetPageNum(page.pageNumber);
                      }}
                      onDragLeave={() => {
                        if (dropTargetPageNum === page.pageNumber) setDropTargetPageNum(null);
                      }}
                      onDrop={async (e) => {
                        e.preventDefault();
                        const droppedId = extractDroppedStoryId(e);
                        clearDragState();
                        if (!Number.isFinite(droppedId) || droppedId <= 0) return;
                        const lastItemId = page.items.length > 0 ? page.items[page.items.length - 1].storyId : null;
                        if (onDropStoryInFlatplan) {
                          if (isFrontCoverPage) {
                            await onDropStoryInFlatplan(droppedId, {
                              targetStoryId: page.items[0]?.storyId ?? null,
                              targetSectionId: null,
                              promoteToCover: true,
                            });
                          } else {
                            await onDropStoryInFlatplan(droppedId, {
                              targetStoryId: lastItemId,
                              targetSectionId: pageTargetSectionId,
                            });
                          }
                        } else {
                          await onMoveStoryToSection(droppedId, pageTargetSectionId);
                        }
                      }}
                      className={`min-h-[112px] rounded-lg border p-2 flex flex-col justify-between transition ${
                        isPageDropActive
                          ? "border-amber-400 bg-amber-500/15 ring-1 ring-amber-400/60"
                          : page.isBlankRectoSpacer
                          ? "border-dashed border-amber-500/30 bg-amber-500/5"
                          : "border-slate-800 bg-slate-900/70"
                      }`}
                      style={
                        !isPageDropActive && !page.isBlankRectoSpacer && page.accentColor
                          ? { borderTopWidth: 3, borderTopColor: page.accentColor }
                          : undefined
                      }
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1 text-[10px]">
                          <span className="whitespace-nowrap font-mono font-bold text-slate-300">p. {page.pageNumber}</span>
                          <span className="truncate text-[9px] uppercase text-slate-400">
                            {page.sectionTitle || page.side}
                          </span>
                        </div>
                        {page.isBlankRectoSpacer ? (
                          <div className="pt-4 text-center text-[10px] italic text-amber-300/80">
                            Intentional Blank Verso (Recto Start)
                          </div>
                        ) : page.side === "cover" && Boolean(issue.cover_page_enabled) && page.items.length === 0 ? (
                          <div data-scoop-flatplan-cover-card="true" className="space-y-1.5 pt-0.5">
                            <div className="flex items-center justify-between gap-1 text-[9px]">
                              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-bold uppercase tracking-wider text-amber-200">
                                Dedicated Cover
                              </span>
                              <span className="text-slate-400">
                                {issue.cover_image_url
                                  ? "Custom Art"
                                  : coverLeadStory?.image_url
                                  ? "Lead Art"
                                  : "Text Cover"}
                              </span>
                            </div>
                            {coverLeadStory && (
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectStoryInProof(coverLeadStory.id, coverLeadStory.section_id ?? null)
                                }
                                className="w-full rounded border border-amber-500/35 bg-slate-950/90 px-1.5 py-1 text-left hover:border-amber-400"
                              >
                                <div className="text-[8px] font-bold uppercase tracking-wider text-amber-300">
                                  ★ Cover Lead
                                </div>
                                <div className="truncate text-[10px] font-semibold text-white">
                                  {coverLeadStory.headline}
                                </div>
                              </button>
                            )}
                            <div className="text-[9px] text-slate-400">
                              Drop any story here to set Cover Lead
                            </div>
                          </div>
                        ) : page.items.length === 0 ? (
                          <div className="pt-4 text-center text-[10px] text-slate-400">
                            Padding / Open Folio
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {page.items.slice(0, 3).map((item) => {
                              const isTileDropActive =
                                dropTargetStoryId === item.storyId &&
                                draggedStoryId !== item.storyId;
                              return (
                                <div
                                  key={`${page.pageNumber}-${item.storyId}`}
                                  role="button"
                                  tabIndex={0}
                                  draggable
                                  data-scoop-flatplan-story={item.storyId}
                                  title="Click to open in Proof, or drag onto another page, story, or section to move"
                                  onDragStart={(e) => {
                                    setDraggedStoryId(item.storyId);
                                    e.dataTransfer.setData("text/plain", String(item.storyId));
                                    e.dataTransfer.setData("application/x-scoop-story", String(item.storyId));
                                    e.dataTransfer.effectAllowed = "move";
                                  }}
                                  onDragOver={(e) => {
                                    if (!isStoryDrag(e)) return;
                                    e.preventDefault();
                                    e.stopPropagation();
                                    e.dataTransfer.dropEffect = "move";
                                    if (dropTargetStoryId !== item.storyId) setDropTargetStoryId(item.storyId);
                                    if (dropTargetPageNum !== page.pageNumber) setDropTargetPageNum(page.pageNumber);
                                  }}
                                  onDragLeave={() => {
                                    if (dropTargetStoryId === item.storyId) setDropTargetStoryId(null);
                                  }}
                                  onDrop={async (e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const droppedId = extractDroppedStoryId(e);
                                    clearDragState();
                                    if (!Number.isFinite(droppedId) || droppedId <= 0 || droppedId === item.storyId) return;
                                    if (onDropStoryInFlatplan) {
                                      await onDropStoryInFlatplan(droppedId, {
                                        targetStoryId: item.storyId,
                                        targetSectionId: item.sectionId,
                                        promoteToCover: page.side === "cover" && page.items[0]?.storyId === item.storyId,
                                      });
                                    } else {
                                      await onMoveStoryToSection(droppedId, item.sectionId);
                                    }
                                  }}
                                  onDragEnd={clearDragState}
                                  onClick={() => onSelectStoryInProof(item.storyId, item.sectionId)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      onSelectStoryInProof(item.storyId, item.sectionId);
                                    }
                                  }}
                                  className={`w-full rounded border px-1.5 py-1 text-left transition cursor-grab active:cursor-grabbing ${
                                    isTileDropActive
                                      ? "border-amber-400 bg-amber-500/20 ring-1 ring-amber-400/70"
                                      : draggedStoryId === item.storyId
                                      ? "border-amber-400 bg-slate-950/90 opacity-60"
                                      : "border-slate-800 bg-slate-950/90 hover:border-amber-400/50"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="flex min-w-0 items-center gap-1">
                                      <GripVertical className="h-2.5 w-2.5 shrink-0 text-slate-600" />
                                      <span className="truncate text-[10px] font-semibold text-white">
                                        {item.isContinuation ? `↪ ${item.headline}` : item.headline}
                                      </span>
                                    </span>
                                    <ExternalLink className="h-2.5 w-2.5 shrink-0 text-slate-500" />
                                  </div>
                                  <div className="mt-0.5 flex items-center justify-between text-[9px] text-slate-400">
                                    <span>
                                      {item.slot === "photo" ? "Photo Box" : item.slot === "section" ? "Divider" : `${item.wordCount}w`}
                                    </span>
                                    {item.slot === "photo" || item.slot === "section" ? (
                                      <span className="rounded border border-sky-500/35 bg-sky-500/10 px-1 py-0 text-[8px] uppercase text-sky-200">
                                        {item.slot === "photo" ? "IMG" : "SEC"}
                                      </span>
                                    ) : (
                                      <span
                                        className={`rounded border px-1 py-0 text-[8px] uppercase ${
                                          STATUS_BADGE[item.editorialStatus] || STATUS_BADGE.draft
                                        }`}
                                      >
                                        {item.editorialStatus}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                            {page.items.length > 3 && (
                              <div className="text-center text-[9px] text-slate-400">
                                +{page.items.length - 3} more on p. {page.pageNumber}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
