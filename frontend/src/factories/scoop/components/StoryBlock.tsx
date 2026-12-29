import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Camera, Columns2, Crown, GripVertical, Maximize2, RotateCcw } from "lucide-react";
import type { ScoopIssue, ScoopStory } from "../../../core/types";
import { RichArticleBody } from "../utils/richText";

export const WHITE_INK_SAVER_PALETTE = {
  bg: "#ffffff",
  card: "#f8fafc",
  ink: "#111827",
  muted: "#4b5563",
  border: "#cbd5e1",
};

export const SHEET_PAGE_CONTENT_HEIGHT = 940;

export const PAPER_STYLES: Record<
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

export function splitParagraphs(body: string): string[] {
  return (body || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function StoryBlock({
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
  onResizeStory?: (storyId: number, patch: { col_span?: number; box_height?: number; text_columns?: number }) => void;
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
  const explicitTextCols =
    story.text_columns && story.text_columns >= 1 && story.text_columns <= 3 ? story.text_columns : 0;
  const rawTextCols =
    explicitTextCols > 0
      ? explicitTextCols
      : isLead && isNewspaper && (imgLayout === "banner" || imgLayout === "bottom")
      ? 2
      : 1;
  const supportsMultiTextCols = !story.image_url || imgLayout === "banner" || imgLayout === "bottom";
  const effectiveTextCols = supportsMultiTextCols ? rawTextCols : 1;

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
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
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
      data-text-cols={effectiveTextCols}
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
            {!isPhotoBox && !isSectionDivider && issue.format_style !== "newsletter" && onResizeStory && (
              <button
                type="button"
                data-scoop-text-cols-toggle={story.id}
                onClick={() => {
                  const nextCols = effectiveTextCols === 1 ? 2 : effectiveTextCols === 2 ? 3 : 1;
                  const patch: { col_span?: number; text_columns: number } = { text_columns: nextCols };
                  if (canSpanColumns && nextCols > 1 && effectiveColSpan < 2) {
                    patch.col_span = 2;
                  }
                  onResizeStory(story.id, patch);
                }}
                className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-bold hover:brightness-110"
                style={{
                  borderColor: effectiveTextCols > 1 ? accent : palette.border,
                  backgroundColor: effectiveTextCols > 1 ? `${accent}1a` : palette.card,
                  color: effectiveTextCols > 1 ? accent : palette.ink,
                }}
                title="Cycle prose text columns inside story (1, 2, or 3 columns)"
              >
                <span>Text: {effectiveTextCols}c</span>
              </button>
            )}
            {onResizeStory && !isSectionDivider && (effectiveHeight > 0 || effectiveColSpan === 2 || (story.text_columns || 0) > 0) && (
              <button
                type="button"
                data-scoop-reset-size={story.id}
                onClick={() => onResizeStory(story.id, { col_span: 1, box_height: 0, text_columns: 0 })}
                className="inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 font-semibold hover:brightness-110"
                style={{ borderColor: palette.border, backgroundColor: palette.card }}
                title="Reset article box size & text columns to Auto"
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
                  data-scoop-pull-quote="true"
                  className={
                    isMagazine
                      ? "my-4 border-t-2 border-b px-2 py-3 font-serif text-base sm:text-[17px] font-semibold italic leading-snug"
                      : "my-3 rounded-r px-3.5 py-2.5 font-serif text-sm italic"
                  }
                  style={
                    isMagazine
                      ? {
                          borderTopColor: accent,
                          borderBottomColor: palette.border,
                          color: palette.ink,
                        }
                      : {
                          backgroundColor: palette.card,
                          borderLeft: `3px solid ${accent}`,
                          color: palette.ink,
                        }
                  }
                >
                  {isMagazine && (
                    <span
                      aria-hidden="true"
                      className="mr-1.5 font-serif text-xl font-black not-italic leading-none"
                      style={{ color: accent }}
                    >
                      &ldquo;
                    </span>
                  )}
                  {isMagazine ? (
                    <>
                      {story.pull_quote}&rdquo;
                    </>
                  ) : (
                    <>&ldquo;{story.pull_quote}&rdquo;</>
                  )}
                </blockquote>
              )}

              <div
                className={`mt-3 flow-root space-y-2.5 font-serif ${bodySizeCls} ${
                  effectiveTextCols === 3
                    ? "md:columns-3 md:gap-5"
                    : effectiveTextCols === 2
                    ? "md:columns-2 md:gap-6"
                    : ""
                }`}
                style={{
                  color: palette.ink,
                  columnRule: effectiveTextCols > 1 ? `1px solid ${palette.border}` : undefined,
                }}
              >
                {(imgLayout === "float_left" || imgLayout === "float_right") && renderFigure()}
                <RichArticleBody
                  body={
                    story.body_loaded === false
                      ? story.excerpt
                        ? `${story.excerpt}… (Click to load full story)`
                        : "Click story to load full text…"
                      : story.body
                  }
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

