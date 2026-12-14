import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Camera, Columns2, Crown, GripVertical, Maximize2, RotateCcw } from "lucide-react";
import type { ScoopIssue, ScoopStory } from "../../../core/types";
import { RichArticleBody } from "../utils/richText";

const WHITE_INK_SAVER_PALETTE = {
  bg: "#ffffff",
  card: "#f8fafc",
  ink: "#111827",
  muted: "#4b5563",
  border: "#cbd5e1",
};

const SHEET_PAGE_CONTENT_HEIGHT = 940;

const PAPER_STYLES: Record<
  ScoopIssue["paper_theme"],
  { bg: string; card: string; ink: string; muted: string; border: string }
> = {
  newsprint: {
    bg: "#f4efe4",
    card: "#ebe4d5",
    ink: "#1c1917",
    muted: "#57534e",
    border: "#c5bba4",
  },
  cream: {
    bg: "#faf7f0",
    card: "#f2ede2",
    ink: "#1e293b",
    muted: "#64748b",
    border: "#dfd8c8",
  },
  dark: {
    bg: "#0b1120",
    card: "#111a2e",
    ink: "#e2e8f0",
    muted: "#94a3b8",
    border: "#26334d",
  },
};

function splitParagraphs(body: string): string[] {
  return (body || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function StoryBlock({
  story,
  issue,
  isLead,
  selected,
  isDragging,
  isDragOver,
  isPhotoDragOver,
  photoDropAction,
  palette,
  onSelect,
  onMove,
  canMoveUp,
  canMoveDown,
  onPromoteToLead,
  onResizeStory,
  hasPhotoTransfer,
  onPhotoDragStart,
  onPhotoDragEnd,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: {
  story: ScoopStory;
  issue: ScoopIssue;
  isLead: boolean;
  selected: boolean;
  isDragging: boolean;
  isDragOver: boolean;
  isPhotoDragOver?: boolean;
  photoDropAction?: "move" | "swap" | null;
  palette: { bg: string; card: string; ink: string; muted: string; border: string };
  onSelect?: (storyId: number) => void;
  onMove?: (storyId: number, dir: -1 | 1) => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onPromoteToLead?: (storyId: number) => void;
  onResizeStory?: (storyId: number, patch: { col_span?: number; box_height?: number }) => void;
  hasPhotoTransfer?: boolean;
  onPhotoDragStart?: (storyId: number) => void;
  onPhotoDragEnd?: () => void;
  onDragStart?: (e: React.DragEvent<HTMLElement>) => void;
  onDragOver?: (e: React.DragEvent<HTMLElement>) => void;
  onDrop?: (e: React.DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
}) {
  const [resizingMode, setResizingMode] = useState<null | "height" | "width" | "corner">(null);
  const [liveHeight, setLiveHeight] = useState<number | null>(null);
  const [liveColSpan, setLiveColSpan] = useState<number | null>(null);
  const [photoHovered, setPhotoHovered] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const isPhotoBox = story.slot === "photo";
  const isSectionDivider = story.slot === "section";
  const accent = issue.accent_color || "#b91c1c";
  const isNewspaper = issue.format_style === "newspaper";
  const isMagazine = issue.format_style === "magazine";
  const fontScale = issue.font_scale || "standard";
  const interactive = Boolean(onDrop);
  const imgLayout = story.image_layout || "banner";
  const canSpanColumns = !isLead && !isSectionDivider && issue.format_style !== "newsletter";
  const effectiveColSpan = isSectionDivider ? 2 : canSpanColumns ? (liveColSpan ?? story.col_span ?? 1) : 1;
  const effectiveHeight = isSectionDivider ? 0 : (liveHeight ?? story.box_height ?? 0);

  useEffect(() => {
    const el = articleRef.current;
    if (!el || effectiveHeight <= 0) {
      setIsOverflowing(false);
      return;
    }
    const measure = () => setIsOverflowing(el.scrollHeight > el.clientHeight + 6);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [effectiveHeight, effectiveColSpan, story.body, story.headline, story.image_url, story.image_height]);

  const startPointerResize = (mode: "height" | "width" | "corner") => (e: React.PointerEvent<HTMLElement>) => {
    if (!onResizeStory || !articleRef.current) return;
    e.stopPropagation();
    e.preventDefault();
    const rect = articleRef.current.getBoundingClientRect();
    const parentWidth = articleRef.current.parentElement?.getBoundingClientRect().width || rect.width;
    const startX = e.clientX;
    const startY = e.clientY;
    const startH = effectiveHeight > 0 ? effectiveHeight : Math.max(220, Math.round(rect.height));
    let latestHeight: number | null = mode === "width" ? null : startH;
    let latestSpan: number | null = canSpanColumns && mode !== "height" ? effectiveColSpan : null;

    setResizingMode(mode);
    if (latestHeight !== null) setLiveHeight(latestHeight);
    if (latestSpan !== null) setLiveColSpan(latestSpan);

    const onMoveEvt = (ev: PointerEvent) => {
      if (mode === "height" || mode === "corner") {
        const nextH = Math.max(180, Math.min(1400, Math.round(startH + (ev.clientY - startY))));
        latestHeight = nextH;
        setLiveHeight(nextH);
      }
      if (canSpanColumns && (mode === "width" || mode === "corner") && parentWidth > 0) {
        const projectedW = rect.width + (ev.clientX - startX);
        const curSpan = latestSpan ?? effectiveColSpan;
        if (curSpan === 1 && projectedW > parentWidth * 0.58) {
          latestSpan = 2;
          setLiveColSpan(2);
        } else if (curSpan === 2 && projectedW < parentWidth * 0.62) {
          latestSpan = 1;
          setLiveColSpan(1);
        }
      }
    };

    const onUpEvt = () => {
      window.removeEventListener("pointermove", onMoveEvt);
      window.removeEventListener("pointerup", onUpEvt);
      setResizingMode(null);
      setLiveHeight(null);
      setLiveColSpan(null);

      const patch: { col_span?: number; box_height?: number } = {};
      if (latestHeight !== null) patch.box_height = latestHeight;
      if (canSpanColumns && latestSpan !== null) patch.col_span = latestSpan;
      if (Object.keys(patch).length > 0) {
        onResizeStory(story.id, patch);
      }
    };

    window.addEventListener("pointermove", onMoveEvt);
    window.addEventListener("pointerup", onUpEvt);
  };

  const bodySizeCls =
    fontScale === "compact"
      ? "text-[12.5px] leading-snug"
      : fontScale === "large"
      ? "text-[15.5px] leading-relaxed"
      : "text-[13.5px] leading-relaxed";

  const headlineCls =
    fontScale === "compact"
      ? isLead
        ? "text-2xl leading-tight"
        : "text-base leading-snug"
      : fontScale === "large"
      ? isLead
        ? "text-3xl sm:text-4xl leading-tight"
        : "text-xl sm:text-2xl leading-snug"
      : isLead
      ? "text-2xl sm:text-3xl leading-tight"
      : "text-lg sm:text-xl leading-snug";

  const renderFigure = () => {
    if (!story.image_url) return null;
    const floatCls =
      isPhotoBox
        ? "mt-2"
        : imgLayout === "float_left"
        ? "my-2 md:float-left md:w-[44%] md:mr-4 md:mb-2"
        : imgLayout === "float_right"
        ? "my-2 md:float-right md:w-[44%] md:ml-4 md:mb-2"
        : imgLayout === "bottom"
        ? "mt-3"
        : "mt-3";
    const imgFit = story.image_fit === "contain" ? "contain" : "cover";
    const imgPosCls =
      story.image_position === "top"
        ? "object-top"
        : story.image_position === "bottom"
        ? "object-bottom"
        : "object-center";
    const customImgH = story.image_height && story.image_height >= 120 ? story.image_height : 0;
    const imgHeightCls =
      customImgH > 0
        ? ""
        : isPhotoBox
        ? effectiveHeight > 0
          ? ""
          : "max-h-96"
        : imgLayout === "banner" || imgLayout === "bottom"
        ? "max-h-72"
        : "max-h-52";
    const imgInlineStyle: React.CSSProperties = {};
    if (customImgH > 0) {
      imgInlineStyle.height = `${customImgH}px`;
    } else if (isPhotoBox && effectiveHeight > 0) {
      imgInlineStyle.maxHeight = `${Math.max(160, effectiveHeight - 84)}px`;
    }
    if (imgFit === "contain") {
      imgInlineStyle.backgroundColor = palette.card;
    }
    const photoDragEnabled = Boolean(interactive && hasPhotoTransfer && !resizingMode);
    return (
      <figure
        draggable={photoDragEnabled}
        onMouseEnter={() => setPhotoHovered(true)}
        onMouseLeave={() => setPhotoHovered(false)}
        onDragStart={
          photoDragEnabled
            ? (e) => {
                e.stopPropagation();
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("application/x-scoop-photo", String(story.id));
                onPhotoDragStart?.(story.id);
              }
            : undefined
        }
        onDragEnd={
          photoDragEnabled
            ? (e) => {
                e.stopPropagation();
                onPhotoDragEnd?.();
              }
            : undefined
        }
        title={photoDragEnabled ? "Drag photo onto another story to move or swap it" : undefined}
        className={`relative ${floatCls} ${photoDragEnabled ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        {photoDragEnabled && (
          <span
            data-scoop-photo-drag-hint={story.id}
            className={`pointer-events-none absolute top-2 left-2 z-10 inline-flex items-center gap-1 rounded bg-slate-950/85 px-2 py-0.5 font-sans text-[10px] font-semibold text-white shadow transition ${
              photoHovered ? "opacity-100" : "opacity-0"
            }`}
          >
            <Camera className="h-3 w-3 text-sky-300" />
            Drag photo to another story
          </span>
        )}
        <img
          src={story.image_url}
          alt={story.headline}
          data-scoop-img-fit={imgFit}
          data-scoop-img-pos={story.image_position || "center"}
          style={Object.keys(imgInlineStyle).length > 0 ? imgInlineStyle : undefined}
          className={`${imgHeightCls} w-full rounded ${
            imgFit === "contain" ? "object-contain" : "object-cover"
          } ${imgPosCls}`}
        />
        {(story.image_caption || story.image_credit) && (
          <figcaption className="mt-1 font-sans text-[10px]" style={{ color: palette.muted }}>
            {story.image_caption}
            {story.image_caption && story.image_credit ? " · " : ""}
            {story.image_credit ? <span className="italic">Credit: {story.image_credit}</span> : null}
          </figcaption>
        )}
      </figure>
    );
  };

  return (
    <article
      ref={articleRef}
      draggable={interactive && !resizingMode}
      onDragStart={resizingMode ? undefined : onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      onClick={() => onSelect?.(story.id)}
      data-scoop-story-id={story.id}
      data-scoop-slot={story.slot}
      data-col-span={effectiveColSpan}
      data-box-height={effectiveHeight}
      style={{
        borderColor: isPhotoDragOver || isDragOver || selected || resizingMode ? accent : palette.border,
        boxShadow: isPhotoDragOver || isDragOver || resizingMode
          ? `0 0 0 2px ${accent}`
          : selected
          ? `0 0 0 2px ${accent}55`
          : undefined,
        height: effectiveHeight > 0 ? `${effectiveHeight}px` : undefined,
        overflowY: effectiveHeight > 0 ? "auto" : undefined,
      }}
      className={`group relative rounded-lg ${isSectionDivider ? "border-t-2 border-b pb-3 pt-3" : "border-b pb-6"} transition ${
        isSectionDivider || (canSpanColumns && effectiveColSpan === 2) ? "md:col-span-2" : ""
      } ${
        interactive && !resizingMode ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
      } ${isDragging ? "opacity-45 scale-[0.99]" : ""} ${
        isPhotoDragOver || isDragOver ? "border-dashed ring-2 ring-inset" : ""
      } ${selected ? "ring-1 ring-inset p-3" : "p-2 hover:opacity-95"}`}
    >
      {resizingMode && (
        <div
          className="pointer-events-none absolute top-2 right-2 z-20 rounded-md px-2 py-0.5 font-sans text-[10px] font-bold text-white shadow"
          style={{ backgroundColor: accent }}
        >
          {canSpanColumns ? (effectiveColSpan === 2 ? "Full Width" : "1-Col") : "Box"} ·{" "}
          {effectiveHeight > 0 ? `${effectiveHeight}px` : "Auto"}
        </div>
      )}
      {interactive && (
        <div
          className={`mb-2 flex flex-wrap items-center justify-between gap-1.5 font-sans text-[10px] transition ${
            selected ? "opacity-95" : "opacity-60 group-hover:opacity-100"
          }`}
          style={{ color: palette.muted }}
        >
          <span
            className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-semibold"
            style={{ borderColor: palette.border, backgroundColor: palette.card }}
          >
            <GripVertical className="h-3 w-3" />
            <span>
              {isSectionDivider
                ? "Section Divider"
                : isPhotoBox
                ? "Photo Box"
                : isLead && !isNewspaper
                ? "Cover Story"
                : isLead
                ? "Lead Story"
                : "Drag to move"}
            </span>
          </span>

          <div
            className="flex flex-wrap items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {canSpanColumns && onResizeStory && (
              <button
                type="button"
                data-scoop-span-toggle={story.id}
                onClick={() => onResizeStory(story.id, { col_span: effectiveColSpan === 2 ? 1 : 2 })}
                className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-bold hover:brightness-110"
                style={{
                  borderColor: effectiveColSpan === 2 ? accent : palette.border,
                  backgroundColor: effectiveColSpan === 2 ? `${accent}1a` : palette.card,
                  color: effectiveColSpan === 2 ? accent : palette.ink,
                }}
                title={effectiveColSpan === 2 ? "Shrink back to 1 column" : "Expand across both columns"}
              >
                <Columns2 className="h-3 w-3" />
                <span>{effectiveColSpan === 2 ? "Full Width" : "1-Col"}</span>
              </button>
            )}
            {onResizeStory && !isSectionDivider && (effectiveHeight > 0 || effectiveColSpan === 2) && (
              <button
                type="button"
                data-scoop-reset-size={story.id}
                onClick={() => onResizeStory(story.id, { col_span: 1, box_height: 0 })}
                className="inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 font-semibold hover:brightness-110"
                style={{ borderColor: palette.border, backgroundColor: palette.card }}
                title="Reset article box size to Auto"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>Auto</span>
              </button>
            )}
            {!isLead && !isPhotoBox && !isSectionDivider && issue.format_style !== "newsletter" && onPromoteToLead && (
              <button
                type="button"
                data-scoop-make-lead={story.id}
                onClick={() => onPromoteToLead(story.id)}
                className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-bold hover:brightness-110"
                style={{
                  borderColor: `${accent}66`,
                  backgroundColor: `${accent}1a`,
                  color: accent,
                }}
                title="Promote to Lead Story"
              >
                <Crown className="h-3 w-3" />
                <span>Make Lead</span>
              </button>
            )}
            {onMove && (
              <>
                <button
                  type="button"
                  disabled={!canMoveUp}
                  onClick={() => onMove(story.id, -1)}
                  title="Move earlier in issue"
                  className="rounded border p-0.5 disabled:opacity-30"
                  style={{ borderColor: palette.border, backgroundColor: palette.card }}
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  disabled={!canMoveDown}
                  onClick={() => onMove(story.id, 1)}
                  title="Move later in issue"
                  className="rounded border p-0.5 disabled:opacity-30"
                  style={{ borderColor: palette.border, backgroundColor: palette.card }}
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {story.page_break_before && (
        <div
          className="mb-2 border-t border-dashed pt-1 text-center font-sans text-[10px] font-bold uppercase tracking-wider"
          style={{ borderColor: accent, color: accent }}
        >
          &mdash; Starts on new printed page &mdash;
        </div>
      )}
      {(isPhotoDragOver || isDragOver) && (
        <div
          className="mb-2 rounded px-2 py-1 text-center font-sans text-[10px] font-bold uppercase tracking-wider text-white"
          style={{ backgroundColor: accent }}
        >
          {isPhotoDragOver
            ? photoDropAction === "swap"
              ? "Drop photo here to swap images"
              : "Drop photo here to move image"
            : isLead && issue.format_style !== "newsletter"
            ? "Drop here to make Lead Story"
            : "Drop here to place story"}
        </div>
      )}
      {isSectionDivider ? (
        <div
          data-scoop-section-divider={story.id}
          className="text-center py-2 border-y"
          style={{ borderColor: accent }}
        >
          {story.kicker && (
            <div
              className="font-sans text-[10px] font-extrabold uppercase tracking-[0.18em]"
              style={{ color: accent }}
            >
              {story.kicker}
            </div>
          )}
          <h2
            className="mt-0.5 font-serif text-xl font-black uppercase tracking-wider"
            style={{ color: palette.ink }}
          >
            {story.headline}
          </h2>
          {story.subhead && (
            <p className="mt-0.5 font-serif text-xs italic" style={{ color: palette.muted }}>
              {story.subhead}
            </p>
          )}
        </div>
      ) : (
        <>
          {story.kicker && (
            <div
              className="font-sans text-[10px] font-extrabold uppercase tracking-[0.12em]"
              style={{ color: accent }}
            >
              {story.kicker}
              {story.source_kind === "inkwell" ? " · INKWELL" : ""}
            </div>
          )}

          {isPhotoBox ? (
            <>
              {story.headline && story.headline.trim() !== (story.image_caption || "").trim() && (
                <h3 className="mt-1 font-serif text-base font-bold leading-snug" style={{ color: palette.ink }}>
                  {story.headline}
                </h3>
              )}
              {story.image_url ? (
                renderFigure()
              ) : (
                <div
                  className="mt-2 rounded-lg border border-dashed p-6 text-center font-sans text-xs"
                  style={{ borderColor: palette.border, color: palette.muted }}
                >
                  No photo attached yet — upload a photo or drag an image onto this box.
                </div>
              )}
            </>
          ) : (
            <>
              <h2
                className={`mt-1 font-serif font-bold tracking-tight ${headlineCls}`}
                style={{ color: palette.ink }}
              >
                {story.headline}
              </h2>

              {story.subhead && (
                <p className="mt-1.5 font-serif text-sm italic leading-snug" style={{ color: palette.muted }}>
                  {story.subhead}
                </p>
              )}

              <div className="mt-2 font-sans text-[11px]" style={{ color: palette.muted }}>
                By <strong style={{ color: palette.ink }}>{story.byline}</strong> · {story.word_count} words
              </div>

              {imgLayout === "banner" && renderFigure()}

              {story.pull_quote && (
                <blockquote
                  className="my-3 rounded-r px-3.5 py-2.5 font-serif text-sm italic"
                  style={{
                    backgroundColor: palette.card,
                    borderLeft: `3px solid ${accent}`,
                    color: palette.ink,
                  }}
                >
                  &ldquo;{story.pull_quote}&rdquo;
                </blockquote>
              )}

              <div
                className={`mt-3 flow-root space-y-2.5 font-serif ${bodySizeCls} ${
                  isLead && isNewspaper && (imgLayout === "banner" || imgLayout === "bottom") ? "md:columns-2 md:gap-6" : ""
                }`}
                style={{ color: palette.ink }}
              >
                {(imgLayout === "float_left" || imgLayout === "float_right") && renderFigure()}
                <RichArticleBody
                  body={story.body}
                  dateline={story.dateline}
                  accent={accent}
                  palette={palette}
                  dropCap={isLead && isMagazine}
                />
              </div>

              {imgLayout === "bottom" && renderFigure()}
            </>
          )}
        </>
      )}

      {interactive && onResizeStory && !isSectionDivider && (
        <>
          {canSpanColumns && (
            <div
              role="separator"
              aria-orientation="vertical"
              data-scoop-resize-right={story.id}
              onPointerDown={startPointerResize("width")}
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              onClick={(e) => e.stopPropagation()}
              title="Drag horizontally to toggle 1-Column / Full Width"
              className="absolute top-8 bottom-6 right-0 w-2.5 cursor-ew-resize opacity-0 transition group-hover:opacity-75 hover:!opacity-100 flex items-center justify-center"
            >
              <span className="h-8 w-1 rounded-full" style={{ backgroundColor: accent }} />
            </div>
          )}
          <div
            role="separator"
            aria-orientation="horizontal"
            data-scoop-resize-bottom={story.id}
            onPointerDown={startPointerResize("height")}
            onMouseDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onResizeStory(story.id, { box_height: 0 });
            }}
            onClick={(e) => e.stopPropagation()}
            title="Drag vertically to resize height (double-click to reset)"
            className="absolute inset-x-4 bottom-0 h-2.5 cursor-ns-resize opacity-0 transition group-hover:opacity-80 hover:!opacity-100 flex items-center justify-center"
          >
            <span className="h-1 w-12 rounded-full" style={{ backgroundColor: accent }} />
          </div>
          <div
            role="button"
            aria-label="Resize article box"
            data-scoop-resize-corner={story.id}
            onPointerDown={startPointerResize("corner")}
            onMouseDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onResizeStory(story.id, { col_span: 1, box_height: 0 });
            }}
            onClick={(e) => e.stopPropagation()}
            title="Drag corner to resize box (double-click to reset to Auto)"
            className={`absolute bottom-1 right-1 z-10 rounded p-0.5 cursor-nwse-resize transition ${
              selected ? "opacity-85" : "opacity-35 group-hover:opacity-95"
            }`}
            style={{ color: accent, backgroundColor: palette.card }}
          >
            <Maximize2 className="h-3 w-3 rotate-90" />
          </div>
          {effectiveHeight > 0 && isOverflowing && (
            <div
              data-scoop-overflow-badge={story.id}
              onClick={(e) => e.stopPropagation()}
              className="sticky bottom-1 z-20 mt-2 flex items-center justify-between gap-2 rounded-md border px-2.5 py-1 font-sans text-[10px] font-semibold shadow-sm"
              style={{
                borderColor: "#f59e0b80",
                backgroundColor: palette.card,
                color: palette.ink,
              }}
            >
              <span>Text overflows box height · expands cleanly on Print/PDF</span>
              <button
                type="button"
                onClick={() => onResizeStory(story.id, { box_height: 0 })}
                className="shrink-0 rounded px-1.5 py-0.5 font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                Fit All
              </button>
            </div>
          )}
        </>
      )}
    </article>
  );
}

export function IssuePreviewCanvas({
  issue,
  selectedStoryId,
  sheetMode = false,
  inkSaverPreview = false,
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
  const lead = ordered.find((s) => s.slot === "lead") || ordered.find((s) => s.slot !== "photo" && s.slot !== "section") || ordered[0] || null;
  const others = lead ? ordered.filter((s) => s.id !== lead.id) : ordered;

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
                {others.map((s) => (
                  <StoryBlock
                    key={s.id}
                    story={s}
                    issue={issue}
                    isLead={false}
                    selected={selectedStoryId === s.id}
                    palette={palette}
                    onSelect={onSelectStory}
                    {...dragPropsFor(s, false)}
                  />
                ))}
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
