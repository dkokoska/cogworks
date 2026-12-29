import { Fragment, useMemo, useState } from "react";
import type { ScoopIssue, ScoopSection, ScoopStory } from "../../../core/types";
import { computeFlatplan, estimateStoryPagesClient } from "../flatplan";
import {
  PAPER_STYLES,
  splitParagraphs,
  StoryBlock,
  WHITE_INK_SAVER_PALETTE,
} from "./StoryBlock";

interface SheetBucket {
  pageNumber: number;
  isCoverSheet?: boolean;
  includeFrontMatter?: boolean;
  sectionTitle: string;
  prevSectionId: number | null;
  includeCoverLead: boolean;
  stories: ScoopStory[];
  estPagesSum: number;
}

export function IssuePreviewCanvas({
  issue,
  selectedStoryId,
  sheetMode = false,
  inkSaverPreview = false,
  sectionScoped = false,
  activeSectionLabel,
  onSelectStory,
  onDropStory,
  onDropStoryToCanvas,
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
  activeSectionLabel?: string;
  onSelectStory?: (storyId: number) => void;
  onDropStory?: (draggedId: number, targetId: number, promoteToLead?: boolean) => void;
  onDropStoryToCanvas?: (storyId: number) => void;
  onMoveStory?: (storyId: number, dir: -1 | 1) => void;
  onPromoteToLead?: (storyId: number) => void;
  onResizeStory?: (storyId: number, patch: { col_span?: number; box_height?: number; text_columns?: number }) => void;
  onTransferPhoto?: (sourceStoryId: number, targetStoryId: number, mode: "move" | "copy" | "swap") => void;
}) {
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [draggingPhotoId, setDraggingPhotoId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const [canvasDropActive, setCanvasDropActive] = useState(false);

  const flatplan = useMemo(() => computeFlatplan(issue), [issue]);

  const palette = inkSaverPreview
    ? WHITE_INK_SAVER_PALETTE
    : PAPER_STYLES[issue.paper_theme] || PAPER_STYLES.newsprint;
  const accent = issue.accent_color || "#b91c1c";
  const ordered = [...(issue.stories || [])].sort((a, b) => a.position - b.position || a.id - b.id);
  const orderIndexMap = new Map(ordered.map((s, idx) => [s.id, idx]));
  const lead = sectionScoped
    ? ordered.find((s) => s.slot === "lead") || null
    : ordered.find((s) => s.slot === "lead") ||
      (ordered[0] && ordered[0].slot !== "photo" && ordered[0].slot !== "section" ? ordered[0] : null);
  const others = lead ? ordered.filter((s) => s.id !== lead.id) : ordered;
  const sectionById = new Map<number, ScoopSection>((issue.sections || []).map((sec) => [sec.id, sec]));

  const storyStartPageMap = new Map<number, number>();
  for (const sp of flatplan.spreads) {
    for (const pg of [sp.leftPage, sp.rightPage]) {
      if (!pg) continue;
      for (const item of pg.items) {
        if (!storyStartPageMap.has(item.storyId)) {
          storyStartPageMap.set(item.storyId, item.startPage);
        }
      }
    }
  }

  const contentStories = ordered.filter((s) => s.slot !== "section" && s.slot !== "photo");
  const widgets = issue.sidebar_widgets || [];
  const hasEditorsLetter = Boolean(issue.editors_letter.trim());
  const showMagToc = issue.format_style === "magazine" && !sectionScoped && contentStories.length >= 3;
  const coverEnabled = Boolean(issue.cover_page_enabled) && !sectionScoped;
  const coverImageUrl = (issue.cover_image_url || "").trim() || (lead?.image_url || "").trim();
  const resolvedCoverTeasers: Array<{ kicker: string; headline: string; storyId?: number }> = (() => {
    const custom = (issue.cover_teasers || []).filter((t) => (t.headline || "").trim() || (t.kicker || "").trim());
    if (custom.length > 0) {
      return custom.slice(0, 4).map((t) => ({ kicker: t.kicker || "INSIDE", headline: t.headline }));
    }
    const pool = contentStories.filter((s) => !lead || s.id !== lead.id);
    const chosen = (pool.length > 0 ? pool : contentStories).slice(0, 4);
    return chosen.map((s) => ({
      kicker: s.kicker || s.slot.toUpperCase(),
      headline: s.headline,
      storyId: s.id,
    }));
  })();
  const widgetsGridCols =
    widgets.length <= 1
      ? "grid-cols-1"
      : widgets.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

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
            e.stopPropagation();
            setCanvasDropActive(false);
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
            const raw = e.dataTransfer.getData("application/x-scoop-story") || e.dataTransfer.getData("text/plain");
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

  const renderMasthead = (compactInside = false) => (
    <header
      className={`${compactInside ? "pb-2.5 mb-4 border-b-2" : "pb-3.5 mb-5 border-b-4"} ${
        issue.format_style === "magazine"
          ? "text-left"
          : compactInside
          ? "text-left"
          : "border-double text-center"
      }`}
      style={{ borderColor: issue.format_style === "magazine" || compactInside ? accent : palette.ink }}
    >
      {!compactInside && issue.logo_url && (
        <div className={`mb-2 ${issue.format_style === "magazine" ? "" : "flex justify-center"}`}>
          <img
            src={issue.logo_url}
            alt={`${issue.masthead} emblem`}
            data-scoop-masthead-logo="true"
            className="max-h-14 max-w-[160px] object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      )}
      {!compactInside && (
        <div className="font-sans text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: accent }}>
          {issue.format_style === "newspaper"
            ? "Broadsheet Edition"
            : issue.format_style === "magazine"
            ? "Feature Magazine"
            : "Reader Newsletter Digest"}
        </div>
      )}
      <h1
        className={`mt-1 font-serif font-black tracking-tight ${
          compactInside ? "text-xl sm:text-2xl" : "text-3xl sm:text-4xl"
        }`}
        style={{ color: palette.ink }}
      >
        {issue.masthead}
      </h1>
      {!compactInside && issue.tagline && (
        <p className="mt-1 font-serif text-sm italic" style={{ color: palette.muted }}>
          {issue.tagline}
        </p>
      )}
      <div
        className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t pt-2 font-sans text-[10px] font-semibold uppercase tracking-wider"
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
  );

  const renderCoverPage = (inSheet = false) => (
    <section
      data-scoop-cover-page="true"
      className={`flex flex-col justify-between gap-4 rounded-xl border p-5 sm:p-7 ${
        inSheet ? "min-h-[960px]" : "min-h-[760px] mb-7"
      }`}
      style={{
        backgroundColor: palette.card,
        borderColor: palette.border,
        borderTop: `6px solid ${accent}`,
        color: palette.ink,
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 font-sans text-[10px] font-bold uppercase tracking-[0.16em]"
        style={{ borderColor: palette.border, color: palette.muted }}
      >
        <span>{issue.issue_label}</span>
        <span>{issue.publish_date}</span>
      </div>

      <div className="text-center space-y-1.5">
        {issue.logo_url && (
          <div className="flex justify-center mb-1.5">
            <img
              src={issue.logo_url}
              alt={`${issue.masthead} emblem`}
              className="max-h-12 max-w-[140px] object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}
        <div className="font-sans text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: accent }}>
          {issue.format_style === "magazine" ? "Feature Magazine" : issue.format_style === "newsletter" ? "Special Digest" : "Front Cover Edition"}
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-black tracking-tight leading-none" style={{ color: palette.ink }}>
          {issue.masthead}
        </h1>
        {issue.tagline && (
          <p className="font-serif text-sm sm:text-base italic" style={{ color: palette.muted }}>
            {issue.tagline}
          </p>
        )}
      </div>

      {coverImageUrl ? (
        <div className="overflow-hidden rounded-lg border" style={{ borderColor: palette.border }}>
          <img
            src={coverImageUrl}
            alt={`${issue.masthead} cover artwork`}
            className="w-full h-72 sm:h-80 object-cover block"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      ) : (
        <div
          className="flex h-44 items-center justify-center rounded-lg border text-center px-6"
          style={{
            borderColor: palette.border,
            background: `linear-gradient(135deg, ${accent}22 0%, ${palette.bg} 70%)`,
          }}
        >
          <div className="space-y-1">
            <div className="font-sans text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: accent }}>
              Cover Artwork Slot
            </div>
            <p className="font-serif text-xs italic" style={{ color: palette.muted }}>
              Upload a cover image in Masthead &rarr; Magazine Cover Page, or add art to your Cover Story.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {lead && (
          <button
            type="button"
            onClick={() => onSelectStory?.(lead.id)}
            className="block w-full rounded-lg border-l-4 px-4 py-3 text-left transition hover:opacity-95"
            style={{ backgroundColor: palette.bg, borderColor: accent }}
          >
            <div className="font-sans text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: accent }}>
              {lead.kicker || "COVER STORY"}
            </div>
            <div className="mt-0.5 font-serif text-xl sm:text-2xl font-black leading-tight" style={{ color: palette.ink }}>
              {lead.headline}
            </div>
            {lead.subhead && (
              <p className="mt-1 font-serif text-xs sm:text-sm italic line-clamp-2" style={{ color: palette.muted }}>
                {lead.subhead}
              </p>
            )}
          </button>
        )}

        {resolvedCoverTeasers.length > 0 && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {resolvedCoverTeasers.map((t, idx) => (
              <div
                key={idx}
                onClick={t.storyId ? () => onSelectStory?.(t.storyId!) : undefined}
                className={`rounded-md border-t-2 px-3 py-2 ${t.storyId ? "cursor-pointer hover:opacity-90" : ""}`}
                style={{ backgroundColor: palette.bg, borderColor: accent }}
              >
                <div className="font-sans text-[9px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accent }}>
                  {t.kicker || "INSIDE"}
                </div>
                <div className="mt-0.5 font-serif text-xs font-bold leading-snug line-clamp-2" style={{ color: palette.ink }}>
                  {t.headline}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 font-sans text-[10px] uppercase tracking-widest"
        style={{ borderColor: palette.border, color: palette.muted }}
      >
        <span>{(issue.colophon || "").trim() || "Typeset with Scoop Publishing Studio · CogWorks"}</span>
        <span>~{flatplan.estPages} pp</span>
      </div>
    </section>
  );

  const renderWidgetCard = (w: (typeof widgets)[number]) => (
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
  );

  const renderEditorsLetter = (extraClass = "mb-5") => (
    <section
      className={`${extraClass} rounded-lg px-4 py-3`}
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
  );

  const renderMagazineToc = (twoColumnList = false, extraClass = "mb-5") => (
    <section
      data-scoop-mag-toc="true"
      className={`${extraClass} rounded-lg px-4 py-3 border`}
      style={{ backgroundColor: palette.card, borderColor: palette.border, borderTop: `3px solid ${accent}` }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-sans text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: accent }}>
          Contents
        </span>
        <span className="font-sans text-[10px] uppercase tracking-wider" style={{ color: palette.muted }}>
          ~{flatplan.estPages} pp
        </span>
      </div>
      <ol
        className={`mt-2 gap-x-5 gap-y-1.5 font-sans text-[11px] ${
          twoColumnList ? "grid grid-cols-1 sm:grid-cols-2" : "space-y-1.5"
        }`}
      >
        {contentStories.slice(0, 10).map((s) => {
          const pg = storyStartPageMap.get(s.id) ?? 1;
          return (
            <li key={s.id} className="flex items-baseline gap-1 min-w-0">
              <button
                type="button"
                onClick={() => onSelectStory?.(s.id)}
                className="truncate text-left font-semibold hover:underline"
                style={{ color: palette.ink }}
              >
                {s.headline}
              </button>
              <span
                className="flex-1 border-b border-dotted min-w-[12px]"
                style={{ borderColor: palette.border }}
              />
              <span className="shrink-0 font-mono text-[10px]" style={{ color: palette.muted }}>
                p. {pg}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );

  const renderFrontMatter = () => {
    if (issue.format_style === "newsletter") {
      return (
        <>
          {ordered.some((s) => s.slot !== "section" && s.slot !== "photo") && (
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
          {hasEditorsLetter && renderEditorsLetter()}
          {widgets.length > 0 && (
            <section data-scoop-widgets="true" className={`mb-5 grid gap-3 ${widgetsGridCols}`}>
              {widgets.map(renderWidgetCard)}
            </section>
          )}
        </>
      );
    }

    // Balanced Magazine / Broadsheet Front-Matter: never strand a single widget next to empty cream whitespace
    if (hasEditorsLetter && widgets.length === 1) {
      return (
        <>
          <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-12 items-stretch">
            <div className="md:col-span-7 flex flex-col">
              {renderEditorsLetter("h-full")}
            </div>
            <div className="md:col-span-5 flex flex-col" data-scoop-widgets="true">
              {renderWidgetCard(widgets[0])}
            </div>
          </div>
          {showMagToc && renderMagazineToc(true)}
        </>
      );
    }

    if (hasEditorsLetter && widgets.length === 0 && showMagToc) {
      return (
        <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 flex flex-col">
            {renderEditorsLetter("h-full")}
          </div>
          <div className="md:col-span-5 flex flex-col">
            {renderMagazineToc(false, "h-full")}
          </div>
        </div>
      );
    }

    return (
      <>
        {hasEditorsLetter && renderEditorsLetter()}
        {widgets.length > 0 && (
          <section data-scoop-widgets="true" className={`mb-5 grid gap-3 ${widgetsGridCols}`}>
            {widgets.map(renderWidgetCard)}
          </section>
        )}
        {showMagToc && renderMagazineToc(true)}
      </>
    );
  };

  const renderGridStories = (storyList: ScoopStory[], initialPrevSectionId: number | null) => {
    if (storyList.length === 0) return null;
    if (issue.format_style === "newsletter") {
      return (
        <div className="space-y-6">
          {storyList.map((s) => (
            <StoryBlock
              key={s.id}
              story={s}
              issue={issue}
              isLead={Boolean(lead && s.id === lead.id)}
              selected={selectedStoryId === s.id}
              palette={palette}
              onSelect={onSelectStory}
              {...dragPropsFor(s, Boolean(lead && s.id === lead.id))}
            />
          ))}
        </div>
      );
    }

    let lastSectionId: number | null = initialPrevSectionId;
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {storyList.map((s) => {
          const sSecId = s.section_id && sectionById.has(s.section_id) ? s.section_id : null;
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
                    <p className="mt-0.5 font-serif text-xs italic" style={{ color: palette.muted }}>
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
        })}
      </div>
    );
  };

  const handleCanvasDragOver = (e: React.DragEvent<HTMLElement>) => {
    if (!onDropStoryToCanvas) return;
    if (draggingPhotoId !== null || e.dataTransfer.types.includes("application/x-scoop-photo")) return;
    if (!e.dataTransfer.types.includes("application/x-scoop-story") && !e.dataTransfer.types.includes("text/plain")) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (!canvasDropActive) setCanvasDropActive(true);
  };

  const handleCanvasDragLeave = (e: React.DragEvent<HTMLElement>) => {
    if (e.currentTarget === e.target || !e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setCanvasDropActive(false);
    }
  };

  const handleCanvasDrop = (e: React.DragEvent<HTMLElement>) => {
    setCanvasDropActive(false);
    if (!onDropStoryToCanvas) return;
    if (e.dataTransfer.types.includes("application/x-scoop-photo")) return;
    const raw = e.dataTransfer.getData("application/x-scoop-story") || e.dataTransfer.getData("text/plain");
    const srcId = Number(raw) || draggingId;
    if (!srcId || !Number.isFinite(srcId)) return;
    e.preventDefault();
    e.stopPropagation();
    onDropStoryToCanvas(srcId);
  };

  const renderEmptyDropZone = () => (
    <div
      data-scoop-empty-dropzone="true"
      onDragOver={handleCanvasDragOver}
      onDragLeave={handleCanvasDragLeave}
      onDrop={handleCanvasDrop}
      className={`rounded-xl border-2 border-dashed px-6 py-12 text-center transition ${
        canvasDropActive ? "ring-2 ring-offset-2" : ""
      }`}
      style={{
        borderColor: canvasDropActive ? accent : `${accent}88`,
        backgroundColor: canvasDropActive ? `${accent}18` : palette.card,
        color: palette.ink,
      }}
    >
      <div className="font-serif text-lg font-bold tracking-tight" style={{ color: palette.ink }}>
        {sectionScoped && activeSectionLabel
          ? `No stories in \u201c${activeSectionLabel}\u201d yet`
          : "No stories in this edition yet"}
      </div>
      <p className="mx-auto mt-2 max-w-md font-sans text-sm font-medium leading-relaxed" style={{ color: palette.ink }}>
        {sectionScoped
          ? "Drag any story or photo box from Lineup on the left and drop it right here — or add new content from the left desk."
          : "Pull an essay from Inkwell, write an original story, or insert a photo box on the left desk."}
      </p>
      {canvasDropActive && (
        <div
          className="mt-4 inline-flex rounded-full px-3 py-1 font-sans text-xs font-bold uppercase tracking-wider text-white shadow"
          style={{ backgroundColor: accent }}
        >
          Drop here to place in {activeSectionLabel || "this edition"}
        </div>
      )}
    </div>
  );

  if (!sheetMode) {
    return (
      <div
        data-scoop-preview="true"
        data-format={issue.format_style}
        data-paper={issue.paper_theme}
        data-sheet-mode="false"
        onDragOver={handleCanvasDragOver}
        onDragLeave={handleCanvasDragLeave}
        onDrop={handleCanvasDrop}
        className={`rounded-2xl border p-5 sm:p-7 shadow-xl transition-colors ${
          canvasDropActive ? "ring-2" : ""
        }`}
        style={{
          backgroundColor: palette.bg,
          borderColor: canvasDropActive ? accent : palette.border,
          color: palette.ink,
        }}
      >
        <div className={issue.format_style === "newsletter" ? "mx-auto max-w-2xl" : ""}>
          {coverEnabled && (
            <>
              {renderCoverPage(false)}
              <div
                className="mb-5 flex items-center gap-3 font-sans text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: palette.muted }}
              >
                <span className="h-px flex-1" style={{ backgroundColor: palette.border }} />
                <span>Inside Edition · Pages 2+</span>
                <span className="h-px flex-1" style={{ backgroundColor: palette.border }} />
              </div>
            </>
          )}
          {renderMasthead(coverEnabled)}
          {renderFrontMatter()}
          {ordered.length === 0 ? (
            renderEmptyDropZone()
          ) : issue.format_style === "newsletter" ? (
            renderGridStories(ordered, null)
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
              {renderGridStories(
                others,
                lead?.section_id && sectionById.has(lead.section_id) ? lead.section_id : null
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
  }

  // Build discrete US Letter (8.5x11") sheet buckets at clean block/story boundaries
  const sheetList: SheetBucket[] = [];
  const leadSecId = lead?.section_id && sectionById.has(lead.section_id) ? lead.section_id : null;
  const frontMatterEst =
    0.22 + (hasEditorsLetter ? 0.22 : 0) + (widgets.length > 0 ? 0.14 : 0) + (showMagToc ? 0.16 : 0);
  const leadEst = lead ? estimateStoryPagesClient(lead, issue.font_scale) : 0;

  if (coverEnabled) {
    sheetList.push({
      pageNumber: 1,
      isCoverSheet: true,
      includeFrontMatter: false,
      sectionTitle: "Front Cover",
      prevSectionId: null,
      includeCoverLead: false,
      stories: [],
      estPagesSum: 1,
    });
  }

  const frontSheetNum = coverEnabled ? 2 : 1;
  const frontSheet: SheetBucket = {
    pageNumber: frontSheetNum,
    isCoverSheet: false,
    includeFrontMatter: true,
    sectionTitle: leadSecId ? sectionById.get(leadSecId)?.title || issue.issue_label : issue.issue_label,
    prevSectionId: leadSecId,
    includeCoverLead: Boolean(lead),
    stories: [],
    estPagesSum: frontMatterEst + leadEst,
  };
  sheetList.push(frontSheet);

  const flowStories = issue.format_style === "newsletter" ? ordered : others;
  let currentSheet = frontSheet;
  let runningPrevSecId: number | null = issue.format_style === "newsletter" ? null : leadSecId;

  for (let i = 0; i < flowStories.length; i++) {
    const st = flowStories[i];
    if (issue.format_style === "newsletter" && st.id === lead?.id && i === 0 && frontSheet.includeCoverLead) {
      continue;
    }
    const stSecId = st.section_id && sectionById.has(st.section_id) ? st.section_id : null;
    const stSec = stSecId ? sectionById.get(stSecId) : undefined;
    const stEst = estimateStoryPagesClient(st, issue.font_scale);
    const nextStory = i + 1 < flowStories.length ? flowStories[i + 1] : null;
    const lookaheadEst =
      st.slot === "section" && nextStory ? stEst + estimateStoryPagesClient(nextStory, issue.font_scale) : stEst;

    const sheetHasBody = currentSheet.includeCoverLead || currentSheet.stories.length > 0;
    const sectionChanged = stSecId !== runningPrevSecId && stSecId !== null;
    const wantsNewPage =
      Boolean(st.page_break_before) ||
      Boolean(st.slot === "section" && nextStory?.page_break_before) ||
      (sectionChanged && Boolean(stSec?.start_on_recto)) ||
      (currentSheet.pageNumber === frontSheetNum && currentSheet.estPagesSum >= 0.72) ||
      (currentSheet.stories.length > 0 && currentSheet.estPagesSum + lookaheadEst > 1.05);

    if (wantsNewPage && (sheetHasBody || currentSheet.pageNumber === frontSheetNum)) {
      currentSheet = {
        pageNumber: sheetList.length + 1,
        isCoverSheet: false,
        includeFrontMatter: false,
        sectionTitle: stSec?.title || issue.issue_label,
        prevSectionId: runningPrevSecId,
        includeCoverLead: false,
        stories: [],
        estPagesSum: 0,
      };
      sheetList.push(currentSheet);
    }

    currentSheet.stories.push(st);
    currentSheet.estPagesSum += stEst;
    if (stSec?.title && currentSheet.stories.length === 1) {
      currentSheet.sectionTitle = stSec.title;
    }
    runningPrevSecId = stSecId;
  }

  return (
    <div
      data-scoop-preview="true"
      data-format={issue.format_style}
      data-paper={issue.paper_theme}
      data-sheet-mode="true"
      data-scoop-page-count={sheetList.length}
      className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 sm:p-6 overflow-x-auto space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-slate-300">
        <span>
          <strong className="text-white">US Letter (8.5&times;11&quot;) Discrete Sheet Proof</strong> &middot; Block-aligned print sheets with running folios
        </span>
        <span className="rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 font-semibold text-sky-200">
          {sheetList.length} {sheetList.length === 1 ? "sheet" : "sheets"} (~{flatplan.estPages} pp in Print/PDF)
        </span>
      </div>

      <div className="space-y-6">
        {sheetList.map((sheet, idx) => {
          const isLastSheet = idx === sheetList.length - 1;
          return (
            <div
              key={sheet.pageNumber}
              data-scoop-sheet-page={sheet.pageNumber}
              onDragOver={sheet.includeFrontMatter ? handleCanvasDragOver : undefined}
              onDragLeave={sheet.includeFrontMatter ? handleCanvasDragLeave : undefined}
              onDrop={sheet.includeFrontMatter ? handleCanvasDrop : undefined}
              className={`relative mx-auto flex w-[816px] max-w-full min-h-[1056px] flex-col rounded border px-10 py-9 shadow-2xl transition-colors ${
                sheet.includeFrontMatter && canvasDropActive ? "ring-2" : ""
              }`}
              style={{
                backgroundColor: palette.bg,
                borderColor: sheet.includeFrontMatter && canvasDropActive ? accent : palette.border,
                color: palette.ink,
              }}
            >
              {sheet.pageNumber > frontSheetNum && (
                <div
                  data-scoop-sheet-running-header={sheet.pageNumber}
                  className="mb-5 flex items-center justify-between gap-3 border-b pb-2 font-sans text-[10px] font-bold uppercase tracking-[0.14em]"
                  style={{ borderColor: palette.border, color: palette.muted }}
                >
                  <span>{issue.masthead}</span>
                  <span>{sheet.sectionTitle}</span>
                </div>
              )}

              <div className={`flex-1 ${issue.format_style === "newsletter" ? "mx-auto w-full max-w-2xl" : ""}`}>
                {sheet.isCoverSheet ? (
                  renderCoverPage(true)
                ) : sheet.includeFrontMatter ? (
                  <>
                    {renderMasthead(coverEnabled)}
                    {renderFrontMatter()}
                    {ordered.length === 0 ? (
                      renderEmptyDropZone()
                    ) : (
                      <div className="space-y-6">
                        {sheet.includeCoverLead && lead && (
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
                        {renderGridStories(sheet.stories, sheet.prevSectionId)}
                      </div>
                    )}
                  </>
                ) : (
                  renderGridStories(sheet.stories, sheet.prevSectionId)
                )}
              </div>

              <footer
                data-scoop-sheet-folio={sheet.pageNumber}
                className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-sans text-[10px] uppercase tracking-widest"
                style={{ borderColor: palette.border, color: palette.muted }}
              >
                <span>
                  Page {sheet.pageNumber} of {sheetList.length} · {issue.issue_label}
                </span>
                {sheet.estPagesSum > 1.35 && (
                  <span className="italic normal-case tracking-normal">
                    ~{Math.round(sheet.estPagesSum * 10) / 10} pp in Print/PDF
                  </span>
                )}
                <span>
                  {isLastSheet
                    ? (issue.colophon || "").trim() || "Typeset with Scoop Publishing Studio · CogWorks"
                    : issue.publish_date}
                </span>
              </footer>
            </div>
          );
        })}
      </div>
    </div>
  );
}

