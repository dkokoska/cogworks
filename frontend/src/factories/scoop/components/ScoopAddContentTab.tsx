import React, { useRef } from "react";
import {
  Bold,
  BookOpen,
  Camera,
  Files,
  Heading2,
  ImagePlus,
  Italic,
  Layers,
  List,
  Loader2,
  Minus,
  PenTool,
  Quote,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { IS_STANDALONE } from "../../../core/api";
import type { ScoopIssue, ScoopStory } from "../../../core/types";
import { applyMarkdownFormat, type RichFormatKind } from "../utils/richText";
import { ScoopMediaTray } from "./ScoopMediaTray";

export function ScoopAddContentTab({
  activeIssue,
  activeStory,
  hasGeminiKey,
  onOpenInkwellModal,
  extOpen,
  setExtOpen,
  photoPanelOpen,
  setPhotoPanelOpen,
  sectionPanelOpen,
  setSectionPanelOpen,
  uploadingTextStory,
  onUploadTextFile,
  // Bulk document / manuscript import
  bulkPanelOpen,
  setBulkPanelOpen,
  bulkFiles,
  setBulkFiles,
  bulkSplitMode,
  setBulkSplitMode,
  bulkCreateSections,
  setBulkCreateSections,
  bulkTargetSectionId,
  setBulkTargetSectionId,
  bulkByline,
  setBulkByline,
  importingBulkDocs,
  onImportBulkDocs,
  // Write story form
  extHeadline,
  setExtHeadline,
  extSubhead,
  setExtSubhead,
  extByline,
  setExtByline,
  extKicker,
  setExtKicker,
  extSlot,
  setExtSlot,
  extBody,
  setExtBody,
  extTargetWords,
  setExtTargetWords,
  extAngleNotes,
  setExtAngleNotes,
  draftingStory,
  addingExt,
  onAiWriteStory,
  onAddExternal,
  // Photo box form
  photoTab,
  setPhotoTab,
  photoFile,
  setPhotoFile,
  photoCaption,
  setPhotoCaption,
  photoCredit,
  setPhotoCredit,
  photoKicker,
  setPhotoKicker,
  photoColSpan,
  setPhotoColSpan,
  photoAiPrompt,
  setPhotoAiPrompt,
  insertingPhoto,
  transferringPhoto,
  onInsertPhotoUpload,
  onInsertPhotoArt,
  onDetachPhoto,
  // Section divider form
  sectionKicker,
  setSectionKicker,
  sectionTitle,
  setSectionTitle,
  sectionSubhead,
  setSectionSubhead,
  sectionDividerTargetId,
  setSectionDividerTargetId,
  addingSection,
  onInsertSectionDivider,
  // Media tray props
  uploadingMediaTray,
  applyingMediaId,
  onUploadMediaTray,
  onDeleteMediaAsset,
  onApplyMediaToStory,
  onInsertMediaPhotoBox,
}: {
  activeIssue: ScoopIssue;
  activeStory: ScoopStory | null;
  hasGeminiKey: boolean;
  onOpenInkwellModal: () => void;
  extOpen: boolean;
  setExtOpen: React.Dispatch<React.SetStateAction<boolean>>;
  photoPanelOpen: boolean;
  setPhotoPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
  sectionPanelOpen: boolean;
  setSectionPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
  uploadingTextStory: boolean;
  onUploadTextFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  bulkPanelOpen: boolean;
  setBulkPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
  bulkFiles: File[];
  setBulkFiles: (files: File[]) => void;
  bulkSplitMode: "auto" | "single" | "h1" | "h2";
  setBulkSplitMode: (m: "auto" | "single" | "h1" | "h2") => void;
  bulkCreateSections: boolean;
  setBulkCreateSections: (v: boolean) => void;
  bulkTargetSectionId: number | "";
  setBulkTargetSectionId: (v: number | "") => void;
  bulkByline: string;
  setBulkByline: (v: string) => void;
  importingBulkDocs: boolean;
  onImportBulkDocs: (e: React.FormEvent) => void;
  extHeadline: string;
  setExtHeadline: (v: string) => void;
  extSubhead: string;
  setExtSubhead: (v: string) => void;
  extByline: string;
  setExtByline: (v: string) => void;
  extKicker: string;
  setExtKicker: (v: string) => void;
  extSlot: "lead" | "feature" | "column" | "brief";
  setExtSlot: (v: "lead" | "feature" | "column" | "brief") => void;
  extBody: string;
  setExtBody: (v: string) => void;
  extTargetWords: number;
  setExtTargetWords: (v: number) => void;
  extAngleNotes: string;
  setExtAngleNotes: (v: string) => void;
  draftingStory: boolean;
  addingExt: boolean;
  onAiWriteStory: () => void;
  onAddExternal: (e: React.FormEvent) => void;
  photoTab: "upload" | "ai" | "from_edition";
  setPhotoTab: (v: "upload" | "ai" | "from_edition") => void;
  photoFile: File | null;
  setPhotoFile: (f: File | null) => void;
  photoCaption: string;
  setPhotoCaption: (v: string) => void;
  photoCredit: string;
  setPhotoCredit: (v: string) => void;
  photoKicker: string;
  setPhotoKicker: (v: string) => void;
  photoColSpan: 1 | 2;
  setPhotoColSpan: React.Dispatch<React.SetStateAction<1 | 2>>;
  photoAiPrompt: string;
  setPhotoAiPrompt: (v: string) => void;
  insertingPhoto: boolean;
  transferringPhoto: boolean;
  onInsertPhotoUpload: (e: React.FormEvent, resetInput?: () => void) => void;
  onInsertPhotoArt: () => void;
  onDetachPhoto: (srcId: number, keepOriginal?: boolean) => void;
  sectionKicker: string;
  setSectionKicker: (v: string) => void;
  sectionTitle: string;
  setSectionTitle: (v: string) => void;
  sectionSubhead: string;
  setSectionSubhead: (v: string) => void;
  sectionDividerTargetId?: number | "";
  setSectionDividerTargetId?: (v: number | "") => void;
  addingSection: boolean;
  onInsertSectionDivider: (e: React.FormEvent) => void;
  uploadingMediaTray: boolean;
  applyingMediaId: number | null;
  onUploadMediaTray: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDeleteMediaAsset: (assetId: number) => void;
  onApplyMediaToStory: (assetId: number, storyId?: number) => void;
  onInsertMediaPhotoBox: (assetId: number, colSpan?: number) => void;
}) {
  const txtInputRef = useRef<HTMLInputElement | null>(null);
  const bulkInputRef = useRef<HTMLInputElement | null>(null);
  const extBodyRef = useRef<HTMLTextAreaElement | null>(null);

  const handleFormatExtBody = (kind: RichFormatKind) => {
    const { nextValue, selStart, selEnd } = applyMarkdownFormat(extBodyRef.current, extBody || "", kind);
    setExtBody(nextValue);
    window.requestAnimationFrame(() => {
      const el = extBodyRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(selStart, selEnd);
      }
    });
  };
  const insertPhotoInputRef = useRef<HTMLInputElement | null>(null);

  const toggleIntakePanel = (panel: "bulk" | "ext" | "photo" | "section") => {
    setBulkPanelOpen((v) => (panel === "bulk" ? !v : false));
    setExtOpen((v) => (panel === "ext" ? !v : false));
    setPhotoPanelOpen((v) => (panel === "photo" ? !v : false));
    setSectionPanelOpen((v) => (panel === "section" ? !v : false));
  };

  return (
    <>
      {/* Add Story / Picture Action Strip */}
      <div className="flex flex-wrap gap-2">
        {!IS_STANDALONE && (
          <button
            type="button"
            onClick={onOpenInkwellModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/45 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Pull from Inkwell
          </button>
        )}
        <button
          type="button"
          onClick={() => toggleIntakePanel("ext")}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            extOpen
              ? "border-emerald-400 bg-emerald-500/25 text-white ring-1 ring-emerald-400/50"
              : "border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
          }`}
        >
          <PenTool className="h-3.5 w-3.5" />
          Write Story
        </button>
        {!IS_STANDALONE && (
          <button
            type="button"
            data-scoop-insert-picture="true"
            onClick={() => toggleIntakePanel("photo")}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              photoPanelOpen
                ? "border-sky-400 bg-sky-500/25 text-white ring-1 ring-sky-400/50"
                : "border-sky-500/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25"
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            Insert Picture
          </button>
        )}
        <button
          type="button"
          data-scoop-add-section="true"
          onClick={() => toggleIntakePanel("section")}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            sectionPanelOpen
              ? "border-amber-400 bg-amber-500/25 text-white ring-1 ring-amber-400/50"
              : "border-amber-500/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Section Divider
        </button>
        {!IS_STANDALONE && (
          <button
            type="button"
            data-scoop-bulk-docs="true"
            onClick={() => toggleIntakePanel("bulk")}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              bulkPanelOpen
                ? "border-cyan-400 bg-cyan-500/25 text-white ring-1 ring-cyan-400/50"
                : "border-cyan-500/45 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
            }`}
          >
            <Files className="h-3.5 w-3.5" />
            <span>Bulk Docs / Manuscript</span>
          </button>
        )}
        {!IS_STANDALONE && (
          <>
            <input
              ref={txtInputRef}
              type="file"
              accept=".txt,.md,.docx,.pdf,image/png,image/jpeg,image/webp,image/gif,image/bmp,image/tiff,.jfif"
              onChange={onUploadTextFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingTextStory}
              onClick={() => txtInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 disabled:opacity-50"
            >
              {uploadingTextStory ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-cyan-400" />
              )}
              <span>{uploadingTextStory ? "Extracting..." : "Upload Doc / PDF / Photo"}</span>
            </button>
          </>
        )}
      </div>

      {bulkPanelOpen && !IS_STANDALONE && (
        <form
          data-scoop-bulk-panel="true"
          onSubmit={onImportBulkDocs}
          className="space-y-3 rounded-2xl border border-cyan-500/35 bg-slate-900 p-4 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-cyan-300">
              <Files className="h-3.5 w-3.5" />
              Assemble Magazine from Documents / Manuscripts
            </span>
            <span className="text-[11px] text-slate-400">
              Up to 60 .md, .txt, .docx, or .pdf files at once
            </span>
          </div>
          <input
            ref={bulkInputRef}
            type="file"
            multiple
            accept=".txt,.md,.docx,.pdf,.csv"
            data-scoop-bulk-files-input="true"
            onChange={(e) => setBulkFiles(Array.from(e.target.files || []))}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200 file:mr-2.5 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-cyan-200"
          />
          {bulkFiles.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-[11px] text-cyan-200">
              {bulkFiles.length} {bulkFiles.length === 1 ? "file" : "files"} staged:{" "}
              {bulkFiles.slice(0, 4).map((f) => f.name).join(", ")}
              {bulkFiles.length > 4 ? ` +${bulkFiles.length - 4} more` : ""}
            </div>
          )}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <label className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Chapter Splitting</span>
              <select
                value={bulkSplitMode}
                onChange={(e) => setBulkSplitMode(e.target.value as "auto" | "single" | "h1" | "h2")}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
              >
                <option value="auto">Auto-Split Parts &amp; Chapters</option>
                <option value="h2"># Sections → ## Stories</option>
                <option value="h1">Split on # / Heading 1</option>
                <option value="single">1 File = 1 Story</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Target Section</span>
              <select
                value={bulkTargetSectionId}
                onChange={(e) => setBulkTargetSectionId(e.target.value ? Number(e.target.value) : "")}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
              >
                <option value="">Auto / Front Matter</option>
                {(activeIssue.sections || []).map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Default Byline</span>
              <input
                type="text"
                value={bulkByline}
                onChange={(e) => setBulkByline(e.target.value)}
                placeholder="Staff Writer"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
              />
            </label>
          </div>
          {bulkTargetSectionId === "" && (
            <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] text-slate-300">
              <input
                type="checkbox"
                checked={bulkCreateSections}
                onChange={(e) => setBulkCreateSections(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-cyan-400"
              />
              <span>Create a separate Section for each uploaded file</span>
            </label>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              data-scoop-bulk-submit="true"
              disabled={bulkFiles.length === 0 || importingBulkDocs}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-1.5 font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-45"
            >
              {importingBulkDocs ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              <span>{importingBulkDocs ? "Importing Manuscript..." : "Assemble into Issue"}</span>
            </button>
            <button
              type="button"
              onClick={() => setBulkPanelOpen(false)}
              className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
            >
              Close
            </button>
          </div>
        </form>
      )}

      {extOpen && (
        <form onSubmit={onAddExternal} className="space-y-2.5 rounded-2xl border border-emerald-500/35 bg-slate-900 p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-300">Write External / Original Story</span>
            <span className="text-[11px] font-mono text-slate-400">
              {extBody.trim() ? extBody.trim().split(/\s+/).length : 0} words
            </span>
          </div>
          <input
            type="text"
            required
            data-scoop-ext-headline="true"
            value={extHeadline}
            onChange={(e) => setExtHeadline(e.target.value)}
            placeholder="Headline (required — also powers AI Write below)"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
          />
        {!IS_STANDALONE && (
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Write from Headline
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      [120, "Brief 120w"],
                      [250, "Short 250w"],
                      [500, "Feature 500w"],
                      [900, "Long 900w"],
                    ] as const
                  ).map(([words, label]) => (
                    <button
                      key={words}
                      type="button"
                      onClick={() => setExtTargetWords(words)}
                      className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition ${
                        extTargetWords === words
                          ? "bg-amber-400 text-slate-950"
                          : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-amber-400/50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={60}
                    max={1800}
                    step={1}
                    aria-label="Target story word length"
                    data-scoop-ai-length="true"
                    value={extTargetWords}
                    onChange={(e) => setExtTargetWords(Math.max(60, Math.min(1800, Number(e.target.value) || 300)))}
                    className="w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 py-0.5 text-right font-mono text-[11px] text-white"
                  />
                  <span className="text-[10px] text-slate-400">words</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  data-scoop-ai-angle="true"
                  value={extAngleNotes}
                  onChange={(e) => setExtAngleNotes(e.target.value)}
                  placeholder="Optional angle, key facts, or tone notes for AI..."
                  className="min-w-[180px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-200"
                />
                <button
                  type="button"
                  data-scoop-ai-write="true"
                  disabled={!extHeadline.trim() || draftingStory}
                  onClick={onAiWriteStory}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45"
                >
                  {draftingStory ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>{draftingStory ? "Drafting..." : "AI Write"}</span>
                </button>
              </div>
            </div>
          )}

          <input
            type="text"
            value={extSubhead}
            onChange={(e) => setExtSubhead(e.target.value)}
            placeholder="Subhead / Dek (optional)"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={extByline}
              onChange={(e) => setExtByline(e.target.value)}
              placeholder="Byline"
              className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
            />
            <input
              type="text"
              value={extKicker}
              onChange={(e) => setExtKicker(e.target.value)}
              placeholder="Kicker"
              className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
            />
            <select
              value={extSlot}
              onChange={(e) => setExtSlot(e.target.value as "lead" | "feature" | "column" | "brief")}
              className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1.5 text-white"
            >
              <option value="lead">Lead</option>
              <option value="feature">Feature</option>
              <option value="column">Column</option>
              <option value="brief">Brief</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/90 p-1">
              {(
                [
                  { kind: "bold", label: "Bold", icon: <Bold className="h-3 w-3" /> },
                  { kind: "italic", label: "Italic", icon: <Italic className="h-3 w-3" /> },
                  { kind: "heading", label: "H2", icon: <Heading2 className="h-3 w-3" /> },
                  { kind: "bullets", label: "List", icon: <List className="h-3 w-3" /> },
                  { kind: "quote", label: "Quote", icon: <Quote className="h-3 w-3" /> },
                  { kind: "rule", label: "Rule", icon: <Minus className="h-3 w-3" /> },
                ] as { kind: RichFormatKind; label: string; icon: React.ReactNode }[]
              ).map((tool) => (
                <button
                  key={tool.kind}
                  type="button"
                  data-scoop-ext-format={tool.kind}
                  onClick={() => handleFormatExtBody(tool.kind)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  {tool.icon}
                  <span>{tool.label}</span>
                </button>
              ))}
            </div>
            <textarea
              ref={extBodyRef}
              rows={5}
              required
              value={extBody}
              onChange={(e) => setExtBody(e.target.value)}
              placeholder="Paste, write, or click AI Write above to draft story paragraphs..."
              className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={addingExt}
              className="rounded-xl bg-emerald-500 px-3.5 py-1.5 font-bold text-slate-950 hover:bg-emerald-400"
            >
              {addingExt ? "Adding..." : "Add to Edition"}
            </button>
            <button
              type="button"
              onClick={() => setExtOpen(false)}
              className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {photoPanelOpen && !IS_STANDALONE && (
        <div
          data-scoop-photo-panel="true"
          className="space-y-3 rounded-2xl border border-sky-500/35 bg-slate-900 p-4 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-sky-300">
              <Camera className="h-3.5 w-3.5" />
              Insert Standalone Picture Box
            </span>
            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
              {(
                [
                  ["upload", "Upload File"],
                  ["ai", "Gemini Art"],
                  ["from_edition", "From Edition"],
                ] as const
              ).map(([tid, label]) => (
                <button
                  key={tid}
                  type="button"
                  data-scoop-photo-tab={tid}
                  onClick={() => setPhotoTab(tid)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    photoTab === tid ? "bg-sky-500/25 text-sky-100" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {photoTab === "upload" && (
            <form
              onSubmit={(e) =>
                onInsertPhotoUpload(e, () => {
                  if (insertPhotoInputRef.current) insertPhotoInputRef.current.value = "";
                })
              }
              className="space-y-2"
            >
              <input
                ref={insertPhotoInputRef}
                type="file"
                accept="image/*"
                data-scoop-insert-photo-file="true"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200 file:mr-2.5 file:rounded-lg file:border-0 file:bg-sky-500/20 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-sky-200"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={photoKicker}
                  onChange={(e) => setPhotoKicker(e.target.value)}
                  placeholder="Kicker (e.g. PHOTO)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
                <button
                  type="button"
                  onClick={() => setPhotoColSpan((v) => (v === 2 ? 1 : 2))}
                  className={`rounded-xl border px-2.5 py-1.5 font-semibold ${
                    photoColSpan === 2
                      ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                      : "border-slate-700 bg-slate-950 text-slate-300"
                  }`}
                >
                  {photoColSpan === 2 ? "Width: Full Width (2-Col)" : "Width: 1-Column"}
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Caption (optional)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
                <input
                  type="text"
                  value={photoCredit}
                  onChange={(e) => setPhotoCredit(e.target.value)}
                  placeholder="Credit (optional)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  data-scoop-insert-photo-submit="true"
                  disabled={!photoFile || insertingPhoto}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-1.5 font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45"
                >
                  {insertingPhoto ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                  <span>{insertingPhoto ? "Uploading..." : "Insert Photo Box"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoPanelOpen(false)}
                  className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
                >
                  Close
                </button>
              </div>
            </form>
          )}

          {photoTab === "ai" && (
            <div className="space-y-2">
              <input
                type="text"
                value={photoAiPrompt}
                onChange={(e) => setPhotoAiPrompt(e.target.value)}
                placeholder="Describe editorial photo / illustration scene..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={photoKicker}
                  onChange={(e) => setPhotoKicker(e.target.value)}
                  placeholder="Kicker (e.g. PHOTO)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
                <button
                  type="button"
                  onClick={() => setPhotoColSpan((v) => (v === 2 ? 1 : 2))}
                  className={`rounded-xl border px-2.5 py-1.5 font-semibold ${
                    photoColSpan === 2
                      ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                      : "border-slate-700 bg-slate-950 text-slate-300"
                  }`}
                >
                  {photoColSpan === 2 ? "Width: Full Width (2-Col)" : "Width: 1-Column"}
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Caption (optional)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
                <input
                  type="text"
                  value={photoCredit}
                  onChange={(e) => setPhotoCredit(e.target.value)}
                  placeholder="Credit (optional)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!hasGeminiKey || !(photoAiPrompt.trim() || photoCaption.trim()) || insertingPhoto}
                  onClick={onInsertPhotoArt}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-purple-500 px-3.5 py-1.5 font-bold text-white hover:bg-purple-400 disabled:opacity-45"
                >
                  {insertingPhoto ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                  <span>{insertingPhoto ? "Generating..." : "Generate & Insert"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoPanelOpen(false)}
                  className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {photoTab === "from_edition" && (
            <div className="space-y-2">
              <p className="text-[11px] text-slate-400">
                Turn any article image into its own movable Photo Box, or drag photos directly between boxes in the preview.
              </p>
              {activeIssue.stories.filter((s) => Boolean(s.image_url)).length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-700 p-4 text-center text-[11px] text-slate-400">
                  No stories in this edition currently have a picture attached.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {activeIssue.stories
                    .filter((s) => Boolean(s.image_url))
                    .map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950 p-2"
                      >
                        <img
                          src={st.image_url}
                          alt={st.headline}
                          className="h-11 w-14 shrink-0 rounded object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-semibold text-white">{st.headline}</div>
                          <div className="truncate text-[10px] text-slate-400">
                            {st.slot.toUpperCase()} · {st.image_caption || "No caption"}
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col gap-1">
                          <button
                            type="button"
                            disabled={transferringPhoto}
                            onClick={() => onDetachPhoto(st.id, false)}
                            className="rounded-lg bg-sky-500/20 px-2 py-1 text-[10px] font-bold text-sky-200 hover:bg-sky-500/30 disabled:opacity-45"
                          >
                            Move to Box
                          </button>
                          <button
                            type="button"
                            disabled={transferringPhoto}
                            onClick={() => onDetachPhoto(st.id, true)}
                            className="rounded-lg border border-slate-700 px-2 py-1 text-[10px] font-semibold text-slate-300 hover:border-sky-400/50 disabled:opacity-45"
                          >
                            Copy to Box
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setPhotoPanelOpen(false)}
                  className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {sectionPanelOpen && (
        <form
          data-scoop-section-panel="true"
          onSubmit={onInsertSectionDivider}
          className="space-y-2.5 rounded-2xl border border-amber-500/35 bg-slate-900 p-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
              <Layers className="h-3.5 w-3.5" />
              Insert Editorial Section Divider
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["FRONT PAGE", "ARTS & CULTURE", "SCIENCE DESK", "OPINION", "SPORTS", "BACK PAGE"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSectionTitle(preset)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold text-slate-300 hover:border-amber-400/60 hover:text-amber-200"
              >
                {preset}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={sectionKicker}
              onChange={(e) => setSectionKicker(e.target.value)}
              placeholder="Section Label"
              className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
            />
            <input
              type="text"
              required
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              placeholder="Section Title (e.g. ARTS & CULTURE)"
              className="col-span-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
            />
          </div>
          <input
            type="text"
            value={sectionSubhead}
            onChange={(e) => setSectionSubhead(e.target.value)}
            placeholder="Optional section subtitle..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200"
          />
          {(activeIssue.sections?.length || 0) > 0 && setSectionDividerTargetId && (
            <label className="block space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Target Section</span>
              <select
                aria-label="Divider target section"
                value={sectionDividerTargetId ?? ""}
                onChange={(e) => setSectionDividerTargetId(e.target.value ? Number(e.target.value) : "")}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
              >
                <option value="">Auto-match by title (or Front Matter)</option>
                {(activeIssue.sections || []).map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={addingSection || !sectionTitle.trim()}
              className="rounded-xl bg-amber-400 px-3.5 py-1.5 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45"
            >
              {addingSection ? "Adding..." : "Insert Divider"}
            </button>
            <button
              type="button"
              onClick={() => setSectionPanelOpen(false)}
              className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {!extOpen && !photoPanelOpen && !sectionPanelOpen && !bulkPanelOpen && (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
          Choose <strong className="text-slate-200">Pull from Inkwell</strong>,{" "}
          <strong className="text-emerald-300">Write Story</strong>,{" "}
          <strong className="text-sky-300">Insert Picture</strong>,{" "}
          <strong className="text-cyan-300">Bulk Docs</strong>, or{" "}
          <strong className="text-amber-300">Section Divider</strong> above.
        </div>
      )}

      <ScoopMediaTray
        activeIssue={activeIssue}
        activeStory={activeStory}
        uploadingMediaTray={uploadingMediaTray}
        applyingMediaId={applyingMediaId}
        onUploadMediaTray={onUploadMediaTray}
        onDeleteMediaAsset={onDeleteMediaAsset}
        onApplyMediaToStory={onApplyMediaToStory}
        onInsertMediaPhotoBox={onInsertMediaPhotoBox}
      />
    </>
  );
}
