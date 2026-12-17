import React, { useRef } from "react";
import { ImagePlus, LayoutGrid, Loader2, RotateCcw, Save, Sparkles, Trash2, Wand2 } from "lucide-react";
import { IS_STANDALONE } from "../../../core/api";
import type { ScoopIssue, ScoopSidebarWidget } from "../../../core/types";

export interface MastheadDraftState {
  masthead: string;
  tagline: string;
  issue_label: string;
  publish_date: string;
  editors_letter: string;
  colophon: string;
}

export function ScoopMastheadTab({
  activeIssue,
  mastheadDraft,
  setMastheadDraft,
  mastheadDirty,
  savingMasthead,
  onSaveMasthead,
  hasGeminiKey,
  logoPrompt,
  setLogoPrompt,
  uploadingLogo,
  generatingLogo,
  onUploadLogo,
  onGenerateLogo,
  onRemoveLogo,
  draftingLetter,
  undoingLetter,
  letterUndoCount,
  onDraftLetter,
  onUndoEditorsLetter,
  widgetsDraft,
  setWidgetsDraft,
  savingWidgets,
  onAddWidget,
  onSaveWidgets,
}: {
  activeIssue: ScoopIssue;
  mastheadDraft: MastheadDraftState;
  setMastheadDraft: React.Dispatch<React.SetStateAction<MastheadDraftState>>;
  mastheadDirty: boolean;
  savingMasthead: boolean;
  onSaveMasthead: (silent?: boolean) => void;
  hasGeminiKey: boolean;
  logoPrompt: string;
  setLogoPrompt: (v: string) => void;
  uploadingLogo: boolean;
  generatingLogo: boolean;
  onUploadLogo: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGenerateLogo: () => void;
  onRemoveLogo: () => void;
  draftingLetter: boolean;
  undoingLetter: boolean;
  letterUndoCount: number;
  onDraftLetter: () => void;
  onUndoEditorsLetter: () => void;
  widgetsDraft: ScoopSidebarWidget[];
  setWidgetsDraft: React.Dispatch<React.SetStateAction<ScoopSidebarWidget[]>>;
  savingWidgets: boolean;
  onAddWidget: (kind: ScoopSidebarWidget["kind"]) => void;
  onSaveWidgets: (nextWidgets?: ScoopSidebarWidget[]) => void;
}) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <>
      {/* Masthead & Editor's Letter */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
        <div className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-amber-300">
          <span>Masthead &amp; Editor&apos;s Letter</span>
          <span
            data-scoop-masthead-save-state="true"
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold normal-case ${
              savingMasthead
                ? "bg-amber-500/20 text-amber-200"
                : mastheadDirty
                ? "bg-amber-500/20 text-amber-200"
                : "bg-emerald-500/15 text-emerald-300"
            }`}
          >
            {savingMasthead ? "Saving..." : mastheadDirty ? "Auto-saving..." : "Saved"}
          </span>
        </div>
        <div className="space-y-2.5 text-xs">
          <label className="block space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Masthead Title</span>
            <input
              type="text"
              value={mastheadDraft.masthead}
              onChange={(e) => setMastheadDraft({ ...mastheadDraft, masthead: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
              placeholder="Masthead Title"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Vol / Issue</span>
              <input
                type="text"
                value={mastheadDraft.issue_label}
                onChange={(e) => setMastheadDraft({ ...mastheadDraft, issue_label: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                placeholder="Vol / Issue"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Publish Date</span>
              <input
                type="text"
                value={mastheadDraft.publish_date}
                onChange={(e) => setMastheadDraft({ ...mastheadDraft, publish_date: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                placeholder="Publish Date"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Tagline</span>
            <input
              type="text"
              value={mastheadDraft.tagline}
              onChange={(e) => setMastheadDraft({ ...mastheadDraft, tagline: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
              placeholder="Tagline"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">From the Editor</span>
            <textarea
              rows={4}
              value={mastheadDraft.editors_letter}
              onChange={(e) => setMastheadDraft({ ...mastheadDraft, editors_letter: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              placeholder="Optional From the Editor note..."
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Footer / Colophon</span>
            <input
              type="text"
              data-scoop-colophon-input="true"
              value={mastheadDraft.colophon}
              onChange={(e) => setMastheadDraft({ ...mastheadDraft, colophon: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200"
              placeholder="Footer / Colophon (e.g. Oakridge Student Press · Weekly Edition)"
            />
          </label>
          {!IS_STANDALONE && (
            <div
              data-scoop-logo-controls="true"
              className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5"
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span>Publication Logo / Crest</span>
                {activeIssue.logo_url && (
                  <button
                    type="button"
                    onClick={onRemoveLogo}
                    className="text-[10px] font-semibold text-rose-300 hover:text-rose-200"
                  >
                    Remove Logo
                  </button>
                )}
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={onUploadLogo}
                className="hidden"
              />
              <div className="flex flex-wrap items-center gap-2">
                {activeIssue.logo_url && (
                  <img
                    src={activeIssue.logo_url}
                    alt="Publication logo"
                    className="h-10 w-10 rounded border border-slate-700 bg-white/95 object-contain p-0.5"
                  />
                )}
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-400/50"
                >
                  <ImagePlus className="h-3 w-3 text-cyan-400" />
                  <span>{uploadingLogo ? "Uploading..." : "Upload Logo"}</span>
                </button>
                <button
                  type="button"
                  disabled={generatingLogo || !hasGeminiKey}
                  onClick={onGenerateLogo}
                  title={hasGeminiKey ? "Generate publication emblem with Gemini" : "Configure Gemini API key"}
                  className="inline-flex items-center gap-1 rounded-lg border border-purple-500/40 bg-purple-500/15 px-2.5 py-1 text-[11px] font-semibold text-purple-200 hover:bg-purple-500/25 disabled:opacity-45"
                >
                  {generatingLogo ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3" />}
                  <span>Gemini Crest</span>
                </button>
              </div>
              <input
                type="text"
                value={logoPrompt}
                onChange={(e) => setLogoPrompt(e.target.value)}
                placeholder="Optional crest motif prompt (e.g. classic owl & quill engraving)..."
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-200"
              />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={!mastheadDirty || savingMasthead}
              onClick={() => onSaveMasthead(false)}
              className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{savingMasthead ? "Saving..." : "Save Masthead"}</span>
            </button>
            {!IS_STANDALONE && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={draftingLetter}
                  onClick={onDraftLetter}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                >
                  {draftingLetter ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>Draft Letter with AI</span>
                </button>
                {letterUndoCount > 0 && (
                  <button
                    type="button"
                    disabled={undoingLetter}
                    onClick={onUndoEditorsLetter}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/50"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
                    <span>Undo ({letterUndoCount})</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editorial Sidebar Callout Widgets */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
        <div className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-cyan-300">
          <span className="flex items-center gap-1.5">
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Sidebar Callout Boxes ({widgetsDraft.length})</span>
          </span>
        </div>
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onAddWidget("facts")}
              className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              + Fast Facts
            </button>
            <button
              type="button"
              onClick={() => onAddWidget("quote")}
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-200 hover:bg-amber-500/20"
            >
              + Quote Box
            </button>
            <button
              type="button"
              onClick={() => onAddWidget("announcement")}
              className="rounded-lg border border-purple-500/40 bg-purple-500/10 px-2.5 py-1 font-semibold text-purple-200 hover:bg-purple-500/20"
            >
              + Announcement
            </button>
          </div>

          {widgetsDraft.map((w, idx) => (
            <div key={w.id} className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={w.title}
                  onChange={(e) => {
                    const next = [...widgetsDraft];
                    next[idx] = { ...w, title: e.target.value };
                    setWidgetsDraft(next);
                  }}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-white font-semibold"
                  placeholder="Box Title"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = widgetsDraft.filter((_, i) => i !== idx);
                    setWidgetsDraft(next);
                    onSaveWidgets(next);
                  }}
                  className="rounded p-1 text-slate-400 hover:text-rose-400"
                  title="Delete callout box"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={w.items.join("\n")}
                onChange={(e) => {
                  const next = [...widgetsDraft];
                  next[idx] = { ...w, items: e.target.value.split("\n") };
                  setWidgetsDraft(next);
                }}
                placeholder={w.kind === "quote" ? "Line 1: Quote\nLine 2: Attribution" : "One item per line..."}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200"
              />
            </div>
          ))}

          {widgetsDraft.length > 0 && (
            <button
              type="button"
              disabled={savingWidgets}
              onClick={() => onSaveWidgets(widgetsDraft)}
              className="inline-flex items-center gap-1 rounded-xl bg-cyan-500 px-3 py-1.5 font-bold text-slate-950 hover:bg-cyan-400"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{savingWidgets ? "Saving..." : "Save Sidebar Boxes"}</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
