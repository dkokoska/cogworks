import { Fragment, useEffect, useRef, useState } from "react";
import type { ScoopIssue, ScoopStory } from "../../../core/types";
import {
  PAPER_STYLES,
  SHEET_PAGE_CONTENT_HEIGHT,
  splitParagraphs,
  StoryBlock,
  WHITE_INK_SAVER_PALETTE,
} from "./StoryBlock";

export function IssuePreviewCanvas({
  issue,
  selectedStoryId,
  sheetMode = false,
  inkSaverPreview = false,
  sectionScoped = false,
  onSelectStory,
  onDropStory,
  onMoveStory,
  onPromoteToLead,
  onResizeStory,
  onTransferPhoto,
}: {
  issue: ScoopIssue;
  selectedStoryId?: number | null;
  sheetMode?: boolean;
  inkSaverPreview?: boolean;
  sectionScoped?: boolean;
  onSelectStory?: (storyId: number) => void;
  onDropStory?: (draggedId: number, targetId: number, promoteToLead?: boolean) => void;
  onMoveStory?: (storyId: number, dir: -1 | 1) => void;
  onPromoteToLead?: (storyId: number) => void;
  onResizeStory?: (storyId: number, patch: { col_span?: number; box_height?: number }) => void;
  onTransferPhoto?: (sourceStoryId: number, targetStoryId: number, mode: "move" | "copy" | "swap") => void;
}) {
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [draggingPhotoId, setDraggingPhotoId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const [sheetHeight, setSheetHeight] = useState(1056);
  const sheetBodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sheetMode || !sheetBodyRef.current) return;
    const el = sheetBodyRef.current;
    const measure = () => setSheetHeight(Math.max(940, el.scrollHeight));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sheetMode, issue]);

  const palette = inkSaverPreview
    ? WHITE_INK_SAVER_PALETTE
    : PAPER_STYLES[issue.paper_theme] || PAPER_STYLES.newsprint;
  const pageCount = Math.max(1, Math.ceil(sheetHeight / SHEET_PAGE_CONTENT_HEIGHT));
  const accent = issue.accent_color || "#b91c1c";
  const ordered = [...(issue.stories || [])].sort((a, b) => a.position - b.position || a.id - b.id);
  const orderIndexMap = new Map(ordered.map((s, idx) => [s.id, idx]));
  const lead = sectionScoped
    ? ordered.find((s) => s.slot === "lead") || null
    : ordered.find((s) => s.slot === "lead") ||
      (ordered[0] && ordered[0].slot !== "photo" && ordered[0].slot !== "section" ? ordered[0] : null);
  const others = lead ? ordered.filter((s) => s.id !== lead.id) : ordered;
  const sectionById = new Map((issue.sections || []).map((sec) => [sec.id, sec]));

  const dragPropsFor = (story: ScoopStory, isLeadBlock: boolean) => {
    const idx = orderIndexMap.get(story.id) ?? 0;
    const canAcceptDrop = Boolean(onDropStory || onTransferPhoto);
    return {
      isDragging: draggingId === story.id,
      isDragOver: draggingPhotoId === null && dragOverId === story.id && draggingId !== null && draggingId !== story.id,
      isPhotoDragOver: draggingPhotoId !== null && draggingPhotoId !== story.id && dragOverId === story.id,
      photoDropAction: (story.image_url ? "swap" : "move") as "move" | "swap",
      canMoveUp: idx > 0,
      canMoveDown: idx < ordered.length - 1,
      onMove: onMoveStory,
      onPromoteToLead,
      onResizeStory,
      hasPhotoTransfer: Boolean(onTransferPhoto),
      onPhotoDragStart: (sid: number) => {
        setDraggingPhotoId(sid);
        setDraggingId(null);
      },
      onPhotoDragEnd: () => {
        setDraggingPhotoId(null);
        setDragOverId(null);
      },
      onDragStart: onDropStory
        ? (e: React.DragEvent<HTMLElement>) => {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", String(story.id));
            setDraggingId(story.id);
            setDraggingPhotoId(null);
          }
        : undefined,
      onDragOver: canAcceptDrop
        ? (e: React.DragEvent<HTMLElement>) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            if (dragOverId !== story.id) setDragOverId(story.id);
          }
        : undefined,
      onDrop: canAcceptDrop
        ? (e: React.DragEvent<HTMLElement>) => {
            e.preventDefault();
            const photoRaw = e.dataTransfer.getData("application/x-scoop-photo");
            const photoSrcId = Number(photoRaw) || draggingPhotoId;
            if (photoSrcId && onTransferPhoto) {
              setDraggingPhotoId(null);
              setDraggingId(null);
              setDragOverId(null);
              if (photoSrcId !== story.id) {
                onTransferPhoto(photoSrcId, story.id, story.image_url ? "swap" : "move");
              }
              return;
            }
            const raw = e.dataTransfer.getData("text/plain");
            const srcId = Number(raw) || draggingId;
            setDraggingId(null);
            setDraggingPhotoId(null);
            setDragOverId(null);
            if (srcId && srcId !== story.id && onDropStory) {
              onDropStory(srcId, story.id, isLeadBlock && issue.format_style !== "newsletter");
            }
          }
        : undefined,
      onDragEnd: () => {
        setDraggingId(null);
        setDraggingPhotoId(null);
        setDragOverId(null);
      },
    };
  };

  const canvasInner = (
    <div
      data-scoop-preview="true"
      data-format={issue.format_style}
      data-paper={issue.paper_theme}
      data-sheet-mode={sheetMode ? "true" : "false"}
      data-scoop-page-count={pageCount}
      className={
        sheetMode
          ? "relative mx-auto w-[816px] max-w-full min-h-[1056px] rounded border px-10 py-10 shadow-2xl transition-colors"
          : "rounded-2xl border p-5 sm:p-7 shadow-xl transition-colors"
      }
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.ink,
      }}
    >
      {sheetMode && pageCount > 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-0 bottom-0 z-10 overflow-hidden">
          {Array.from({ length: pageCount - 1 }, (_, idx) => {
            const topPx = (idx + 1) * SHEET_PAGE_CONTENT_HEIGHT + 36;
            return (
              <div
                key={idx}
                style={{ top: `${topPx}px` }}
                className="absolute inset-x-4 flex items-center justify-between border-t-2 border-dashed border-sky-500/55 pt-0.5 font-sans text-[10px] font-bold uppercase tracking-wider text-sky-600"
              >
                <span className="rounded bg-sky-500/15 px-2 py-0.5 backdrop-blur-sm">
                  Page {idx + 1} End
                </span>
                <span className="rounded bg-sky-500/15 px-2 py-0.5 backdrop-blur-sm">
                  Page {idx + 2} Start
                </span>
              </div>
            );
          })}
        </div>
      )}
      <div
        ref={sheetBodyRef}
        className={issue.format_style === "newsletter" && !sheetMode ? "mx-auto max-w-2xl" : ""}
      >
        {/* Masthead */}
        <header
          className={`pb-3.5 mb-5 ${
            issue.format_style === "magazine" ? "border-b-4 text-left" : "border-b-4 border-double text-center"
          }`}
          style={{ borderColor: issue.format_style === "magazine" ? accent : palette.ink }}
        >
          {issue.logo_url && (
            <div className={`mb-2 ${issue.format_style === "magazine" ? "" : "flex justify-center"}`}>
              <img
                src={issue.logo_url}
                alt={`${issue.masthead} emblem`}
                data-scoop-masthead-logo="true"
                className="max-h-14 max-w-[160px] object-contain"
              />
            </div>
          )}
          <div className="font-sans text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: accent }}>
            {issue.format_style === "newspaper"
              ? "Broadsheet Edition"
              : issue.format_style === "magazine"
              ? "Feature Magazine"
              : "Reader Newsletter Digest"}
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-black tracking-tight" style={{ color: palette.ink }}>
            {issue.masthead}
          </h1>
          {issue.tagline && (
            <p className="mt-1 font-serif text-sm italic" style={{ color: palette.muted }}>
              {issue.tagline}
            </p>
          )}
          <div
            className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2 font-sans text-[10px] font-semibold uppercase tracking-wider"
            style={{ borderColor: palette.border, color: palette.muted }}
          >
            <span>{issue.issue_label}</span>
            <span>{issue.publish_date}</span>
            <span>
              {ordered.filter((s) => s.slot !== "section").length}{" "}
              {ordered.filter((s) => s.slot !== "section").length === 1 ? "Entry" : "Entries"} · {issue.total_words} words
            </span>
          </div>
        </header>

        {/* Newsletter Table of Contents */}
        {issue.format_style === "newsletter" && ordered.some((s) => s.slot !== "section" && s.slot !== "photo") && (
          <section
            className="mb-5 rounded-lg px-4 py-3"
            style={{ backgroundColor: palette.card, borderLeft: `4px solid ${accent}` }}
          >
            <div className="font-sans text-[10px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>
              In This Issue
            </div>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4 font-sans text-xs">
              {ordered
                .filter((s) => s.slot !== "section" && s.slot !== "photo")
                .map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onSelectStory?.(s.id)}
                    className="text-left font-semibold hover:underline"
                    style={{ color: palette.ink }}
                  >
                    {s.headline}
                  </button>{" "}
                  <span style={{ color: palette.muted }}>— {s.byline}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Editor's Letter */}
        {issue.editors_letter.trim() && (
          <section
            className="mb-5 rounded-lg px-4 py-3"
            style={{ backgroundColor: palette.card, borderLeft: `4px solid ${accent}` }}
          >
            <div className="font-sans text-[10px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>
              From the Editor
            </div>
            <div className="mt-1.5 space-y-2 font-serif text-xs leading-relaxed" style={{ color: palette.ink }}>
              {splitParagraphs(issue.editors_letter).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        )}

        {/* Editorial Sidebar / Callout Widgets */}
        {(issue.sidebar_widgets?.length || 0) > 0 && (
          <section
            data-scoop-widgets="true"
            className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {issue.sidebar_widgets.map((w) => (
              <aside
                key={w.id}
                className="rounded-lg px-3.5 py-2.5"
                style={{ backgroundColor: palette.card, borderTop: `3px solid ${accent}` }}
              >
                <div className="font-sans text-[10px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>
                  {w.title}
                </div>
                {w.kind === "quote" ? (
                  <div className="mt-1.5 font-serif text-xs italic" style={{ color: palette.ink }}>
                    &ldquo;{w.items[0] || ""}&rdquo;
                    {w.items[1] && (
                      <div className="mt-1 not-italic font-sans text-[10px]" style={{ color: palette.muted }}>
                        — {w.items[1]}
                      </div>
                    )}
                  </div>
                ) : (
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 font-sans text-[11px]" style={{ color: palette.ink }}>
                    {w.items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </aside>
            ))}
          </section>
        )}

        {/* Stories */}
        {ordered.length === 0 ? (
          <div
            className="rounded-xl border border-dashed p-10 text-center font-sans text-xs"
            style={{ borderColor: palette.border, color: palette.muted }}
          >
            No stories in this edition yet. Pull an essay from Inkwell or write an external story on the left desk.
          </div>
        ) : issue.format_style === "newsletter" ? (
          <div className="space-y-6">
            {ordered.map((s, idx) => (
              <StoryBlock
                key={s.id}
                story={s}
                issue={issue}
                isLead={idx === 0}
                selected={selectedStoryId === s.id}
                palette={palette}
                onSelect={onSelectStory}
                {...dragPropsFor(s, idx === 0)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {lead && (
              <StoryBlock
                story={lead}
                issue={issue}
                isLead
                selected={selectedStoryId === lead.id}
                palette={palette}
                onSelect={onSelectStory}
                {...dragPropsFor(lead, true)}
              />
            )}
            {others.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {(() => {
                  let lastSectionId: number | null =
                    lead?.section_id && sectionById.has(lead.section_id) ? lead.section_id : null;
                  return others.map((s) => {
                    const sSecId =
                      s.section_id && sectionById.has(s.section_id) ? s.section_id : null;
                    let autoHeader: JSX.Element | null = null;
                    if (!sectionScoped && sectionById.size > 0 && sSecId !== lastSectionId) {
                      if (sSecId !== null && s.slot !== "section") {
                        const sec = sectionById.get(sSecId)!;
                        const secAccent = sec.accent_color || accent;
                        autoHeader = (
                          <div
                            data-scoop-auto-section-header={sec.id}
                            className="md:col-span-2 border-y py-2 text-center"
                            style={{ borderColor: secAccent }}
                          >
                            <div
                              className="font-sans text-[10px] font-extrabold uppercase tracking-[0.18em]"
                              style={{ color: secAccent }}
                            >
                              {sec.kicker || "SECTION"}
                            </div>
                            <h2
                              className="mt-0.5 font-serif text-lg font-black uppercase tracking-wider"
                              style={{ color: palette.ink }}
                            >
                              {sec.title}
                            </h2>
                            {sec.subtitle && (
                              <p
                                className="mt-0.5 font-serif text-xs italic"
                                style={{ color: palette.muted }}
                              >
                                {sec.subtitle}
                              </p>
                            )}
                          </div>
                        );
                      } else if (sSecId === null && lastSectionId !== null && s.slot !== "section") {
                        autoHeader = (
                          <div
                            data-scoop-section-break="unassigned"
                            className="md:col-span-2 border-t pt-1"
                            style={{ borderColor: palette.border }}
                          />
                        );
                      }
                    }
                    lastSectionId = sSecId;
                    return (
                      <Fragment key={s.id}>
                        {autoHeader}
                        <StoryBlock
                          story={s}
                          issue={issue}
                          isLead={false}
                          selected={selectedStoryId === s.id}
                          palette={palette}
                          onSelect={onSelectStory}
                          {...dragPropsFor(s, false)}
                        />
                      </Fragment>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        )}

        <footer
          data-scoop-colophon="true"
          className="mt-6 border-t pt-3 text-center font-sans text-[10px] uppercase tracking-widest"
          style={{ borderColor: palette.border, color: palette.muted }}
        >
          {(issue.colophon || "").trim() || "Typeset with Scoop Publishing Studio · CogWorks"}
        </footer>
      </div>
    </div>
  );

  if (!sheetMode) return canvasInner;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 sm:p-6 overflow-x-auto space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-slate-300">
        <span>
          <strong className="text-white">US Letter (8.5&times;11&quot;) Sheet Proof</strong> &middot; Dashed blue lines mark print page breaks
        </span>
        <span className="rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 font-semibold text-sky-200">
          Est. {pageCount} {pageCount === 1 ? "printed page" : "printed pages"}
        </span>
      </div>
      {canvasInner}
    </div>
  );
}
