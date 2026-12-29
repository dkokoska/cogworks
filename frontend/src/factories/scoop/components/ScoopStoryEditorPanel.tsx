import React, { useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  Bold,
  ChevronDown,
  ChevronUp,
  FileText,
  GripVertical,
  Heading2,
  ImagePlus,
  Images,
  Italic,
  List,
  Loader2,
  Minus,
  Plus,
  Quote,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { IS_STANDALONE } from "../../../core/api";
import type { ScoopEditorialStatus, ScoopIssue, ScoopStory } from "../../../core/types";
import type { RichFormatKind } from "../utils/richText";

export interface StoryUndoEntry {
  label: string;
  snapshot: Pick<ScoopStory, "kicker" | "headline" | "subhead" | "pull_quote" | "body">;
}

export function ScoopStoryEditorPanel({
  activeIssue,
  activeStory,
  storyDraft,
  setStoryDraft,
  storyDirty,
  savingStory,
  lastSavedMode,
  onSaveStory,
  onSelectStory,
  onMoveStory,
  onDeleteStory,
  onDropStoryOnPreview,
  onQuickAddStory,
  // Formatting
  bodyTextareaRef,
  onFormatBody,
  onExtractPullQuote,
  // Photos & Artwork
  hasGeminiKey,
  uploadingImg,
  generatingArt,
  artPrompt,
  setArtPrompt,
  onUploadStoryImage,
  onGenerateArt,
  onRemoveImage,
  photoTargetStoryId,
  setPhotoTargetStoryId,
  photoSourceStoryId,
  setPhotoSourceStoryId,
  transferringPhoto,
  onTransferPhoto,
  onDetachPhoto,
  applyingMediaId,
  onApplyMediaToStory,
  // AI Managing Editor
  polishingMode,
  undoingStory,
  storyUndoStack,
  onAiPolish,
  onUndoStoryAi,
}: {
  activeIssue: ScoopIssue;
  activeStory: ScoopStory | null;
  storyDraft: ScoopStory | null;
  setStoryDraft: React.Dispatch<React.SetStateAction<ScoopStory | null>>;
  storyDirty: boolean;
  savingStory: boolean;
  lastSavedMode: "manual" | "auto";
  onSaveStory: (silent?: boolean) => void;
  onSelectStory: (storyId: number) => void;
  onMoveStory: (storyId: number, dir: -1 | 1) => void;
  onDeleteStory: (storyId: number) => void;
  onDropStoryOnPreview: (draggedId: number, targetId: number, promoteToLead?: boolean) => void;
  onQuickAddStory: () => void;
  bodyTextareaRef: React.RefObject<HTMLTextAreaElement>;
  onFormatBody: (kind: RichFormatKind) => void;
  onExtractPullQuote?: () => void;
  hasGeminiKey: boolean;
  uploadingImg: boolean;
  generatingArt: boolean;
  artPrompt: string;
  setArtPrompt: (v: string) => void;
  onUploadStoryImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGenerateArt: () => void;
  onRemoveImage: () => void;
  photoTargetStoryId: number | "";
  setPhotoTargetStoryId: (v: number | "") => void;
  photoSourceStoryId: number | "";
  setPhotoSourceStoryId: (v: number | "") => void;
  transferringPhoto: boolean;
  onTransferPhoto: (srcId: number, targetId: number, mode?: "move" | "copy" | "swap") => void;
  onDetachPhoto: (srcId: number, keepOriginal?: boolean) => void;
  applyingMediaId: number | null;
  onApplyMediaToStory: (assetId: number, storyId?: number) => void;
  polishingMode: "headline_pack" | "copy_edit" | null;
  undoingStory: boolean;
  storyUndoStack: StoryUndoEntry[];
  onAiPolish: (mode: "headline_pack" | "copy_edit") => void;
  onUndoStoryAi: () => void;
}) {
  const [lineupDragId, setLineupDragId] = useState<number | null>(null);
  const [lineupExpanded, setLineupExpanded] = useState(true);
  const [editorSection, setEditorSection] = useState<"copy" | "media" | "layout">("copy");
  const [lineupSectionFilter, setLineupSectionFilter] = useState<string>("all");
  const [lineupSearch, setLineupSearch] = useState("");
  const imgInputRef = useRef<HTMLInputElement | null>(null);

  const sectionsOrdered = useMemo(
    () => [...(activeIssue.sections || [])].sort((a, b) => a.position - b.position || a.id - b.id),
    [activeIssue.sections]
  );
  const sectionTitleMap = useMemo(
    () => new Map(sectionsOrdered.map((s) => [s.id, s.title])),
    [sectionsOrdered]
  );

  const visibleLineupStories = useMemo(() => {
    const q = lineupSearch.trim().toLowerCase();
    return activeIssue.stories.filter((st) => {
      if (lineupSectionFilter === "unassigned") {
        if (st.section_id && sectionTitleMap.has(st.section_id)) return false;
      } else if (lineupSectionFilter !== "all") {
        if (st.section_id !== Number(lineupSectionFilter)) return false;
      }
      if (q) {
        return (
          st.headline.toLowerCase().includes(q) ||
          (st.byline || "").toLowerCase().includes(q) ||
          (st.kicker || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeIssue.stories, lineupSectionFilter, lineupSearch, sectionTitleMap]);

  const showLineupControls = sectionsOrdered.length > 0 || activeIssue.stories.length > 6;
  const globalOrderIdx = useMemo(
    () => new Map(activeIssue.stories.map((s, i) => [s.id, i])),
    [activeIssue.stories]
  );

  return (
    <>
      {/* Collapsible Issue Lineup */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            data-scoop-lineup-toggle="true"
            onClick={() => setLineupExpanded((v) => !v)}
            className="flex min-w-0 flex-1 items-center gap-2 text-left hover:text-white"
          >
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Lineup ({activeIssue.stories.length})
            </span>
            {activeStory && !lineupExpanded && (
              <span className="truncate text-xs font-semibold text-amber-200">
                · {activeStory.headline}
              </span>
            )}
            <span className="ml-auto inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
              <span>{lineupExpanded ? "Collapse" : "Reorder / Switch"}</span>
              {lineupExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </span>
          </button>
          <button
            type="button"
            onClick={onQuickAddStory}
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
        {lineupExpanded && (
          <>
            {showLineupControls && (
              <div className="flex flex-wrap items-center gap-1.5">
                {sectionsOrdered.length > 0 && (
                  <select
                    aria-label="Filter story lineup by section"
                    value={lineupSectionFilter}
                    onChange={(e) => setLineupSectionFilter(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-200"
                  >
                    <option value="all">All Sections ({activeIssue.stories.length})</option>
                    <option value="unassigned">Front Matter</option>
                    {sectionsOrdered.map((sec) => (
                      <option key={sec.id} value={String(sec.id)}>
                        {sec.title}
                      </option>
                    ))}
                  </select>
                )}
                <div className="relative min-w-[140px] flex-1">
                  <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={lineupSearch}
                    onChange={(e) => setLineupSearch(e.target.value)}
                    placeholder="Filter lineup..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-6 pr-2 py-1 text-[11px] text-white placeholder:text-slate-500"
                  />
                </div>
              </div>
            )}
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {visibleLineupStories.map((st) => {
          const idx = globalOrderIdx.get(st.id) ?? 0;
          const selected = activeStory?.id === st.id;
          const secTitle = st.section_id ? sectionTitleMap.get(st.section_id) : undefined;
          const edStatus = st.editorial_status || "draft";
          return (
            <div
              key={st.id}
              draggable
              data-scoop-lineup-item={st.id}
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(st.id));
                e.dataTransfer.setData("application/x-scoop-story", String(st.id));
                setLineupDragId(st.id);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
              }}
              onDrop={(e) => {
                e.preventDefault();
                const srcId =
                  Number(e.dataTransfer.getData("application/x-scoop-story") || e.dataTransfer.getData("text/plain")) ||
                  lineupDragId;
                setLineupDragId(null);
                if (srcId && srcId !== st.id) onDropStoryOnPreview(srcId, st.id, false);
              }}
              onDragEnd={() => setLineupDragId(null)}
              className={`flex cursor-grab items-center gap-2 rounded-xl border p-2 transition active:cursor-grabbing ${
                selected
                  ? "border-amber-500/60 bg-amber-500/10"
                  : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
              } ${lineupDragId === st.id ? "opacity-50" : ""}`}
            >
              <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <div
                role="button"
                tabIndex={0}
                onClick={() => onSelectStory(st.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectStory(st.id);
                  }
                }}
                className="min-w-0 flex-1 text-left cursor-grab active:cursor-grabbing"
              >
                <div className="truncate text-xs font-bold text-white">{st.headline}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                  <span className="uppercase text-amber-300">{st.slot}</span>
                  {secTitle && (
                    <span className="rounded bg-slate-800 px-1 text-slate-200">{secTitle}</span>
                  )}
                  <span
                    className={`rounded px-1 uppercase ${
                      edStatus === "ready"
                        ? "bg-emerald-500/20 text-emerald-200"
                        : edStatus === "review"
                        ? "bg-amber-500/20 text-amber-200"
                        : "bg-slate-800/80 text-slate-400"
                    }`}
                  >
                    {edStatus}
                  </span>
                  {st.image_url && (
                    <span className="rounded bg-sky-500/20 px-1 text-sky-200">IMG</span>
                  )}
                  {st.byline && <span>· {st.byline}</span>}
                  {st.source_kind === "inkwell" && (
                    <span className="rounded bg-purple-500/20 px-1 text-purple-200">Inkwell</span>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onMoveStory(st.id, -1)}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === activeIssue.stories.length - 1}
                  onClick={() => onMoveStory(st.id, 1)}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteStory(st.id)}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
            </div>
          </>
        )}
      </div>

      {/* Selected Story Editor */}
      {storyDraft && (
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold uppercase tracking-wider text-amber-300">
                Story Editor
              </span>
              <span className="rounded bg-slate-950 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-400">
                {storyDraft.slot}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                data-scoop-save-state="true"
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                  savingStory || storyDirty
                    ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                    : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                }`}
              >
                {savingStory
                  ? "Saving..."
                  : storyDirty
                  ? "Auto-saving..."
                  : lastSavedMode === "auto"
                  ? "Auto-saved"
                  : "Saved"}
              </span>
              {storyDirty && !savingStory && (
                <button
                  type="button"
                  onClick={() => onSaveStory(false)}
                  className="min-h-[30px] rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
                >
                  Save Now
                </button>
              )}
            </div>
          </div>

          {/* Clean Editor Sub-Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px] font-semibold">
            {(
              [
                ["copy", "Copy"],
                ["media", "Photos & Art"],
                ["layout", "Layout"],
              ] as const
            ).map(([sid, lbl]) => (
              <button
                key={sid}
                type="button"
                data-scoop-editor-subtab={sid}
                onClick={() => setEditorSection(sid)}
                className={`rounded-lg px-2 py-1.5 transition ${
                  editorSection === sid
                    ? "bg-amber-500/20 text-amber-200 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {editorSection === "copy" && (
            <div className="space-y-2.5">
              <label className="block space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {storyDraft.slot === "section"
                    ? "Section Title"
                    : storyDraft.slot === "photo"
                    ? "Photo Title (Optional)"
                    : "Headline"}
                </span>
                <input
                  type="text"
                  value={storyDraft.headline}
                  onChange={(e) => setStoryDraft({ ...storyDraft, headline: e.target.value })}
                  placeholder={
                    storyDraft.slot === "section"
                      ? "Section Title (e.g. ARTS & CULTURE)"
                      : storyDraft.slot === "photo"
                      ? "Optional photo title"
                      : "Headline"
                  }
                  className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-semibold text-white"
                />
              </label>
              {storyDraft.slot === "section" && (
                <label className="block space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Section Subtitle
                  </span>
                  <input
                    type="text"
                    value={storyDraft.subhead}
                    onChange={(e) => setStoryDraft({ ...storyDraft, subhead: e.target.value })}
                    placeholder="Optional section subtitle..."
                    className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
                  />
                </label>
              )}
              {storyDraft.slot !== "photo" && storyDraft.slot !== "section" && (
                <>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Subhead / Dek
                    </span>
                    <input
                      type="text"
                      value={storyDraft.subhead}
                      onChange={(e) => setStoryDraft({ ...storyDraft, subhead: e.target.value })}
                      placeholder="Subhead / Dek"
                      className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
                    />
                  </label>
                  <div className="grid grid-cols-1 gap-2 xl:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Author Byline
                      </span>
                      <input
                        type="text"
                        value={storyDraft.byline}
                        onChange={(e) => setStoryDraft({ ...storyDraft, byline: e.target.value })}
                        placeholder="Author Byline"
                        className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Pull Quote
                      </span>
                      <input
                        type="text"
                        value={storyDraft.pull_quote}
                        onChange={(e) => setStoryDraft({ ...storyDraft, pull_quote: e.target.value })}
                        placeholder="Pull quote"
                        className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
                      />
                    </label>
                  </div>
                  {/* Mini Rich Formatting Toolbar */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Body Copy
                    </span>
                    <div
                      data-scoop-format-toolbar="true"
                      className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/90 px-2 py-1"
                    >
                      {(
                        [
                          ["bold", "Bold", Bold],
                          ["italic", "Italic", Italic],
                          ["heading", "H2", Heading2],
                          ["bullets", "List", List],
                          ["quote", "Quote", Quote],
                          ["rule", "Rule", Minus],
                        ] as const
                      ).map(([fmtId, label, Icon]) => (
                        <button
                          key={fmtId}
                          type="button"
                          data-scoop-format-btn={fmtId}
                          onClick={() => onFormatBody(fmtId)}
                          title={`Insert ${label}`}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                        >
                          <Icon className="h-3 w-3 text-amber-300" />
                          <span>{label}</span>
                        </button>
                      ))}
                      {onExtractPullQuote && (
                        <button
                          type="button"
                          data-scoop-extract-pq-btn="true"
                          onClick={onExtractPullQuote}
                          title="Set selected body text (or lead sentence) as the story Pull Quote"
                          className="ml-auto inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
                        >
                          <Quote className="h-3 w-3 text-amber-300" />
                          <span>→ Pull Quote</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    ref={bodyTextareaRef}
                    rows={8}
                    readOnly={storyDraft.body_loaded === false}
                    value={storyDraft.body_loaded === false ? "" : storyDraft.body}
                    placeholder={
                      storyDraft.body_loaded === false
                        ? "Loading full story text..."
                        : "Write or format story paragraphs..."
                    }
                    onChange={(e) => setStoryDraft({ ...storyDraft, body: e.target.value })}
                    className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 disabled:opacity-60"
                  />
                </>
              )}
            </div>
          )}

          {editorSection === "layout" && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Kicker</span>
                  <input
                    type="text"
                    value={storyDraft.kicker}
                    onChange={(e) => setStoryDraft({ ...storyDraft, kicker: e.target.value })}
                    placeholder="Kicker"
                    className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Slot</span>
                  <select
                    value={storyDraft.slot}
                    onChange={(e) => setStoryDraft({ ...storyDraft, slot: e.target.value as any })}
                    className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 py-2 text-white"
                  >
                    <option value="lead">Lead</option>
                    <option value="feature">Feature</option>
                    <option value="column">Column</option>
                    <option value="brief">Brief</option>
                    <option value="photo">Photo Box</option>
                    <option value="section">Section Divider</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dateline</span>
                  <input
                    type="text"
                    value={storyDraft.dateline}
                    onChange={(e) => setStoryDraft({ ...storyDraft, dateline: e.target.value })}
                    placeholder="Dateline"
                    className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Section</span>
                  <select
                    aria-label="Story Section"
                    value={storyDraft.section_id ?? ""}
                    onChange={(e) =>
                      setStoryDraft({
                        ...storyDraft,
                        section_id: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 py-2 text-white"
                  >
                    <option value="">Front Matter</option>
                    {sectionsOrdered.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Status</span>
                  <select
                    aria-label="Editorial Status"
                    value={storyDraft.editorial_status || "draft"}
                    onChange={(e) =>
                      setStoryDraft({
                        ...storyDraft,
                        editorial_status: e.target.value as ScoopEditorialStatus,
                      })
                    }
                    className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 py-2 text-white"
                  >
                    <option value="draft">Draft</option>
                    <option value="review">In Review</option>
                    <option value="ready">Ready</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Target pp (0 = Auto)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={storyDraft.target_pages || 0}
                    onChange={(e) =>
                      setStoryDraft({
                        ...storyDraft,
                        target_pages: Math.max(0, Math.min(200, Number(e.target.value) || 0)),
                      })
                    }
                    className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-right font-mono text-white"
                  />
                </label>
              </div>

              {storyDraft.slot !== "photo" && storyDraft.slot !== "section" && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span>Text Columns</span>
                    <span className="font-normal normal-case text-slate-500">Prose columns inside box</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 rounded-xl border border-slate-700 bg-slate-950 p-1 text-[11px]">
                    {(
                      [
                        [0, "Auto"],
                        [1, "1 Col"],
                        [2, "2 Col"],
                        [3, "3 Col"],
                      ] as const
                    ).map(([colsVal, colsLabel]) => (
                      <button
                        key={colsVal}
                        type="button"
                        data-scoop-text-cols-btn={colsVal}
                        onClick={() =>
                          setStoryDraft({
                            ...storyDraft,
                            text_columns: colsVal,
                            col_span:
                              colsVal > 1 && storyDraft.slot !== "lead"
                                ? 2
                                : storyDraft.col_span,
                          })
                        }
                        className={`rounded-lg px-2 py-1 font-semibold transition ${
                          (storyDraft.text_columns || 0) === colsVal
                            ? "bg-amber-500/25 text-amber-100"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {colsLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2 text-[11px] text-slate-300">
                <input
                  type="checkbox"
                  data-scoop-page-break-toggle="true"
                  checked={Boolean(storyDraft.page_break_before)}
                  onChange={(e) => setStoryDraft({ ...storyDraft, page_break_before: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-amber-400"
                />
                <span>Start this story on a new printed page</span>
              </label>
            </div>
          )}

          {/* Artwork & Photo Controls */}
          {editorSection === "media" && !IS_STANDALONE && storyDraft.slot !== "section" && (
            <div className="space-y-2.5">
              <input
                ref={imgInputRef}
                type="file"
                accept="image/*"
                onChange={onUploadStoryImage}
                className="hidden"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={uploadingImg}
                  onClick={() => imgInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 font-semibold text-slate-200 hover:border-cyan-500/50"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{uploadingImg ? "Uploading..." : "Upload Photo"}</span>
                </button>
                <button
                  type="button"
                  disabled={generatingArt || !hasGeminiKey}
                  onClick={onGenerateArt}
                  title={
                    hasGeminiKey
                      ? "Generate editorial illustration matching this format using Gemini Nano Banana 2.1"
                      : "Add a Gemini API key in AI Settings to generate artwork"
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-purple-500/45 bg-purple-500/15 px-3 py-1.5 font-semibold text-purple-200 hover:bg-purple-500/25 disabled:opacity-45"
                >
                  {generatingArt ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                  <span>Gemini Art</span>
                </button>
                {storyDraft.image_url && (
                  <button
                    type="button"
                    onClick={onRemoveImage}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-500/35 px-2.5 py-1.5 text-rose-300 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove Image
                  </button>
                )}
              </div>
              <input
                type="text"
                value={artPrompt}
                onChange={(e) => setArtPrompt(e.target.value)}
                placeholder="Optional custom Gemini illustration scene prompt..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200"
              />
              {storyDraft.image_url && (
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-400">Image Placement</span>
                    <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                      {(
                        [
                          ["banner", "Banner"],
                          ["float_left", "Float Left"],
                          ["float_right", "Float Right"],
                          ["bottom", "Bottom"],
                        ] as const
                      ).map(([layoutId, label]) => (
                        <button
                          key={layoutId}
                          type="button"
                          data-scoop-img-layout={layoutId}
                          onClick={() => setStoryDraft({ ...storyDraft, image_layout: layoutId })}
                          className={`rounded-lg px-2 py-1 font-semibold transition ${
                            (storyDraft.image_layout || "banner") === layoutId
                              ? "bg-cyan-500/25 text-cyan-100"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Photo Framing & Focal Point */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-400">Framing &amp; Crop</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                        {(
                          [
                            ["cover", "Fill"],
                            ["contain", "Fit"],
                          ] as const
                        ).map(([fitId, label]) => (
                          <button
                            key={fitId}
                            type="button"
                            data-scoop-fit-btn={fitId}
                            onClick={() => setStoryDraft({ ...storyDraft, image_fit: fitId })}
                            className={`rounded-lg px-2 py-0.5 font-semibold transition ${
                              (storyDraft.image_fit || "cover") === fitId
                                ? "bg-sky-500/25 text-sky-100"
                                : "text-slate-400 hover:text-white"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                        {(
                          [
                            ["top", "Top"],
                            ["center", "Center"],
                            ["bottom", "Bottom"],
                          ] as const
                        ).map(([posId, label]) => (
                          <button
                            key={posId}
                            type="button"
                            data-scoop-pos-btn={posId}
                            disabled={(storyDraft.image_fit || "cover") === "contain"}
                            onClick={() => setStoryDraft({ ...storyDraft, image_position: posId })}
                            className={`rounded-lg px-2 py-0.5 font-semibold transition disabled:opacity-35 ${
                              (storyDraft.image_position || "center") === posId
                                ? "bg-amber-500/25 text-amber-100"
                                : "text-slate-400 hover:text-white"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Photo Height Control */}
                  <div
                    data-scoop-img-height-row="true"
                    className="flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="text-[11px] font-semibold text-slate-400">Photo Height</span>
                    <div className="flex flex-1 items-center justify-end gap-2">
                      <input
                        type="range"
                        data-scoop-img-height="true"
                        min={120}
                        max={520}
                        step={10}
                        aria-label="Photo height in pixels"
                        value={
                          storyDraft.image_height && storyDraft.image_height >= 120
                            ? storyDraft.image_height
                            : 260
                        }
                        onChange={(e) =>
                          setStoryDraft({ ...storyDraft, image_height: Number(e.target.value) })
                        }
                        className="w-32 accent-sky-400"
                      />
                      <span className="w-12 text-right font-mono text-[11px] text-slate-300">
                        {storyDraft.image_height && storyDraft.image_height >= 120
                          ? `${storyDraft.image_height}px`
                          : "Auto"}
                      </span>
                      {storyDraft.image_height && storyDraft.image_height >= 120 ? (
                        <button
                          type="button"
                          data-scoop-img-height-reset="true"
                          onClick={() => setStoryDraft({ ...storyDraft, image_height: 0 })}
                          className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold text-slate-300 hover:border-sky-400/50"
                        >
                          Auto
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Image Caption
                      </span>
                      <input
                        type="text"
                        value={storyDraft.image_caption}
                        onChange={(e) => setStoryDraft({ ...storyDraft, image_caption: e.target.value })}
                        placeholder="Image caption..."
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Photo Credit
                      </span>
                      <input
                        type="text"
                        value={storyDraft.image_credit || ""}
                        onChange={(e) => setStoryDraft({ ...storyDraft, image_credit: e.target.value })}
                        placeholder="Photo / illustration credit..."
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200"
                      />
                    </label>
                  </div>
                  {activeStory && activeIssue.stories.some((s) => s.id !== activeStory.id) && (
                    <div
                      data-scoop-photo-transfer="true"
                      className="mt-2 space-y-2 rounded-xl border border-sky-500/30 bg-sky-500/5 p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-sky-300">
                        <span className="inline-flex items-center gap-1">
                          <ArrowRightLeft className="h-3.5 w-3.5" />
                          Move / Reuse Photo
                        </span>
                        <span className="text-[10px] font-normal text-slate-400">
                          Or drag photo on preview
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <select
                          data-scoop-photo-target="true"
                          value={photoTargetStoryId}
                          onChange={(e) => setPhotoTargetStoryId(e.target.value ? Number(e.target.value) : "")}
                          className="min-w-[140px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-white"
                        >
                          {activeIssue.stories
                            .filter((s) => s.id !== activeStory.id)
                            .map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.headline.slice(0, 42)} ({s.image_url ? "has photo" : "empty"})
                              </option>
                            ))}
                        </select>
                        {(() => {
                          const tgt = activeIssue.stories.find(
                            (s) => s.id === Number(photoTargetStoryId)
                          );
                          const tgtHasImg = Boolean(tgt?.image_url);
                          return (
                            <>
                              <button
                                type="button"
                                data-scoop-photo-move="true"
                                disabled={!tgt || transferringPhoto}
                                onClick={() =>
                                  tgt && onTransferPhoto(activeStory.id, tgt.id, tgtHasImg ? "swap" : "move")
                                }
                                className="rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45"
                              >
                                {tgtHasImg ? "Swap" : "Move"}
                              </button>
                              <button
                                type="button"
                                data-scoop-photo-copy="true"
                                disabled={!tgt || transferringPhoto}
                                onClick={() => tgt && onTransferPhoto(activeStory.id, tgt.id, "copy")}
                                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400/50 disabled:opacity-45"
                              >
                                Copy
                              </button>
                            </>
                          );
                        })()}
                        {activeStory.slot !== "photo" && (
                          <button
                            type="button"
                            data-scoop-photo-detach="true"
                            disabled={transferringPhoto}
                            onClick={() => onDetachPhoto(activeStory.id, false)}
                            className="rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-45"
                          >
                            Detach as Photo Box
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {!storyDraft.image_url &&
                activeStory &&
                activeIssue.stories.some((s) => s.id !== activeStory.id && Boolean(s.image_url)) && (
                  <div
                    data-scoop-photo-pull="true"
                    className="mt-2 space-y-2 rounded-xl border border-sky-500/30 bg-sky-500/5 p-2.5"
                  >
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300">
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                      Pull Photo from Another Story
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        data-scoop-photo-source="true"
                        value={photoSourceStoryId}
                        onChange={(e) => setPhotoSourceStoryId(e.target.value ? Number(e.target.value) : "")}
                        className="min-w-[140px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-white"
                      >
                        {activeIssue.stories
                          .filter((s) => s.id !== activeStory.id && Boolean(s.image_url))
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.headline.slice(0, 48)}
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        data-scoop-photo-pull-move="true"
                        disabled={!photoSourceStoryId || transferringPhoto}
                        onClick={() =>
                          photoSourceStoryId &&
                          onTransferPhoto(Number(photoSourceStoryId), activeStory.id, "move")
                        }
                        className="rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45"
                      >
                        Move Here
                      </button>
                      <button
                        type="button"
                        data-scoop-photo-pull-copy="true"
                        disabled={!photoSourceStoryId || transferringPhoto}
                        onClick={() =>
                          photoSourceStoryId &&
                          onTransferPhoto(Number(photoSourceStoryId), activeStory.id, "copy")
                        }
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400/50 disabled:opacity-45"
                      >
                        Copy Here
                      </button>
                    </div>
                  </div>
                )}
              {(activeIssue.media_assets?.length || 0) > 0 && activeStory && (
                <div
                  data-scoop-story-media-tray="true"
                  className="mt-2 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/75 p-2"
                >
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Images className="h-3 w-3 text-sky-400" />
                      Edition Media Tray (click to apply)
                    </span>
                    <span>{activeIssue.media_assets?.length || 0} saved</span>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {(activeIssue.media_assets || []).map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        disabled={applyingMediaId === asset.id}
                        onClick={() => onApplyMediaToStory(asset.id, activeStory.id)}
                        title={`Apply "${asset.label || "photo"}" to this story`}
                        className="group/thumb relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-700 hover:border-sky-400"
                      >
                        <img
                          src={asset.url}
                          alt={asset.label || "Tray photo"}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                        {asset.in_use && (
                          <span className="absolute bottom-0.5 right-0.5 rounded bg-emerald-600/90 px-1 text-[8px] font-bold text-white">
                            Used
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {editorSection === "media" && storyDraft.slot === "section" && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-400">
              Section dividers render typographic chapter banners only — photos aren&apos;t attached to dividers.
            </div>
          )}
        </div>
      )}

      {/* AI Managing Editor docked at bottom of left desk */}
      {storyDraft && !IS_STANDALONE && storyDraft.slot !== "photo" && storyDraft.slot !== "section" && (
        <div
          data-scoop-ai-managing-editor="true"
          className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              AI Managing Editor
            </div>
            {storyUndoStack.length > 0 && (
              <button
                type="button"
                data-scoop-undo-ai="true"
                disabled={undoingStory}
                onClick={onUndoStoryAi}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/15"
              >
                <RotateCcw className="h-3 w-3" />
                <span>
                  Undo {storyUndoStack[storyUndoStack.length - 1].label} ({storyUndoStack.length})
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              data-scoop-ai-polish="headline_pack"
              disabled={polishingMode !== null}
              onClick={() => onAiPolish("headline_pack")}
              className="flex flex-col items-start rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-left transition hover:bg-amber-500/20 disabled:opacity-50"
            >
              <div className="flex items-center gap-1.5 font-semibold text-amber-200">
                {polishingMode === "headline_pack" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>Polish Headline &amp; Pull Quote</span>
              </div>
              <span className="mt-0.5 text-[11px] font-normal text-slate-300">
                Rewrites kicker, headline, subhead &amp; pull quote for print impact. Leaves the author&apos;s essay body untouched.
              </span>
            </button>

            <button
              type="button"
              data-scoop-ai-polish="copy_edit"
              disabled={polishingMode !== null}
              onClick={() => onAiPolish("copy_edit")}
              className="flex flex-col items-start rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-left transition hover:bg-cyan-500/20 disabled:opacity-50"
            >
              <div className="flex items-center gap-1.5 font-semibold text-cyan-200">
                {polishingMode === "copy_edit" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileText className="h-3.5 w-3.5" />
                )}
                <span>Copy-Edit Prose</span>
              </div>
              <span className="mt-0.5 text-[11px] font-normal text-slate-300">
                Tightens grammar, pacing &amp; sentence clarity while preserving the author&apos;s voice, plus refreshes headline &amp; pull quote.
              </span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
