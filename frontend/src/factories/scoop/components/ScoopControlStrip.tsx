import React from "react";
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Copy,
  CopyPlus,
  Download,
  Film,
  Loader2,
  Mail,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../../../core/api";
import type { ScoopIssue } from "../../../core/types";
import type { PreflightFixAction, PreflightResult } from "../preflight";

const ACCENT_SWATCHES = ["#b91c1c", "#d97706", "#0f766e", "#1d4ed8", "#7c3aed", "#be123c"];

export function ScoopControlStrip({
  issues,
  activeIssue,
  onSelectIssue,
  newIssueOpen,
  setNewIssueOpen,
  newMasthead,
  setNewMasthead,
  newTagline,
  setNewTagline,
  newIssueLabel,
  setNewIssueLabel,
  creatingIssue,
  onCreateIssue,
  duplicatingIssue,
  onDuplicateIssue,
  deletingIssue,
  confirmDeleteIssue,
  setConfirmDeleteIssue,
  onDeleteIssue,
  onIssuePatch,
  preflightCheck,
  preflightOpen,
  setPreflightOpen,
  onPreflightFix,
  emailCopied,
  onCopyEmailHtml,
  creatingVideo,
  onCreateVideoBriefing,
  mdCopied,
  onCopyMarkdown,
}: {
  issues: ScoopIssue[];
  activeIssue: ScoopIssue | null;
  onSelectIssue: (id: number) => void;
  newIssueOpen: boolean;
  setNewIssueOpen: React.Dispatch<React.SetStateAction<boolean>>;
  newMasthead: string;
  setNewMasthead: (v: string) => void;
  newTagline: string;
  setNewTagline: (v: string) => void;
  newIssueLabel: string;
  setNewIssueLabel: (v: string) => void;
  creatingIssue: boolean;
  onCreateIssue: (e: React.FormEvent) => void;
  duplicatingIssue: boolean;
  onDuplicateIssue: () => void;
  deletingIssue: boolean;
  confirmDeleteIssue: boolean;
  setConfirmDeleteIssue: (v: boolean) => void;
  onDeleteIssue: () => void;
  onIssuePatch: (patch: Parameters<typeof cogworksApi.updateScoopIssue>[1]) => void;
  preflightCheck: PreflightResult;
  preflightOpen: boolean;
  setPreflightOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onPreflightFix: (action?: PreflightFixAction) => void;
  emailCopied: boolean;
  onCopyEmailHtml: () => void;
  creatingVideo: boolean;
  onCreateVideoBriefing: () => void;
  mdCopied: boolean;
  onCopyMarkdown: () => void;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select Scoop Edition"
            value={activeIssue?.id || ""}
            onChange={(e) => onSelectIssue(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-bold text-white"
          >
            {issues.map((iss) => (
              <option key={iss.id} value={iss.id}>
                {iss.masthead} — {iss.issue_label} ({iss.story_count ?? iss.stories.length})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setNewIssueOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            New Edition
          </button>
          {activeIssue && (
            <>
              <button
                type="button"
                data-scoop-duplicate-issue="true"
                disabled={duplicatingIssue}
                onClick={onDuplicateIssue}
                title="Clone this edition & all stories as a new issue"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/50 disabled:opacity-45"
              >
                {duplicatingIssue ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CopyPlus className="h-3.5 w-3.5 text-amber-300" />}
                <span>Duplicate</span>
              </button>
              {issues.length > 1 && (
                <button
                  type="button"
                  data-scoop-delete-issue="true"
                  disabled={deletingIssue}
                  onClick={onDeleteIssue}
                  onBlur={() => setConfirmDeleteIssue(false)}
                  title="Delete this edition"
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                    confirmDeleteIssue
                      ? "border-rose-400 bg-rose-500/25 text-rose-100"
                      : "border-slate-700 bg-slate-950 text-rose-300 hover:border-rose-500/50"
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{confirmDeleteIssue ? "Confirm Delete?" : "Delete"}</span>
                </button>
              )}
            </>
          )}
        </div>

        {activeIssue && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Format Switcher */}
            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-xs">
              {(["newspaper", "magazine", "newsletter"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  data-scoop-format={fmt}
                  onClick={() => onIssuePatch({ format_style: fmt })}
                  className={`rounded-lg px-2.5 py-1 font-semibold capitalize transition ${
                    activeIssue.format_style === fmt
                      ? "bg-amber-500/25 text-amber-100"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            {/* Paper Stock Switcher */}
            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-xs">
              {(
                [
                  ["newsprint", "Newsprint"],
                  ["cream", "Cream"],
                  ["dark", "Dark"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  data-scoop-theme={id}
                  onClick={() => onIssuePatch({ paper_theme: id })}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    activeIssue.paper_theme === id
                      ? "bg-cyan-500/25 text-cyan-100"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Font Scale Switcher */}
            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-xs">
              {(
                [
                  ["compact", "Compact"],
                  ["standard", "Standard"],
                  ["large", "Large"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  data-scoop-scale={id}
                  onClick={() => onIssuePatch({ font_scale: id })}
                  className={`rounded-lg px-2 py-1 font-semibold transition ${
                    (activeIssue.font_scale || "standard") === id
                      ? "bg-purple-500/25 text-purple-100"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Accent Swatches */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-2 py-1">
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onIssuePatch({ accent_color: hex })}
                  aria-label={`Accent ${hex}`}
                  className={`h-4 w-4 rounded-full border ${
                    activeIssue.accent_color === hex ? "border-white scale-110" : "border-slate-700 opacity-75"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            {/* Pre-Flight Readiness Pill */}
            <div className="relative">
              <button
                type="button"
                data-scoop-preflight="true"
                onClick={() => setPreflightOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                  preflightCheck.warnings.length === 0
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                    : "border-amber-500/40 bg-amber-500/15 text-amber-200"
                }`}
              >
                {preflightCheck.warnings.length === 0 ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span>
                  ~{preflightCheck.estPages} pp ·{" "}
                  {preflightCheck.warnings.length === 0
                    ? "Print Ready"
                    : `${preflightCheck.warnings.length} Check${preflightCheck.warnings.length === 1 ? "" : "s"}`}
                </span>
              </button>

              {preflightOpen && (
                <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-slate-700 bg-[#0c1220] p-3.5 text-xs shadow-2xl space-y-2">
                  <div className="flex items-center justify-between font-bold text-white">
                    <span>Pre-Flight Edition Check</span>
                    <span className="font-mono text-[11px] text-slate-400">
                      ~{preflightCheck.estPages} print {preflightCheck.estPages === 1 ? "page" : "pages"}
                    </span>
                  </div>
                  {preflightCheck.warnings.length === 0 ? (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-200">
                      All stories have clean bylines, pull quotes, and lead art. Ready for Print or Distribution!
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-56 overflow-y-auto">
                      {preflightCheck.warnings.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => onPreflightFix(w.action)}
                          className="flex w-full items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-2 text-left text-[11px] text-amber-200 hover:border-amber-400/50"
                        >
                          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                          <span>{w.text}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Export & Distribution Buttons */}
            {!IS_STANDALONE && (
              <>
                <a
                  href={`/api/factories/scoop/issues/${activeIssue.id}/export/html${
                    (activeIssue.story_count ?? activeIssue.stories.length) > 16 || preflightCheck.estPages > 16
                      ? "?embed_images=false"
                      : ""
                  }`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / PDF
                </a>
                <a
                  href={`/api/factories/scoop/issues/${activeIssue.id}/export/booklet`}
                  target="_blank"
                  rel="noreferrer"
                  data-scoop-export-booklet="true"
                  title="Open 2-up Folded Half-Letter / Zine Print View"
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                >
                  <BookOpenCheck className="h-3.5 w-3.5" />
                  Booklet / Zine
                </a>
                <a
                  href={`/api/factories/scoop/issues/${activeIssue.id}/export/html?book_mode=true&include_toc=true&embed_images=false`}
                  target="_blank"
                  rel="noreferrer"
                  data-scoop-export-book="true"
                  title="Open Perfect-Bound Book View with Auto-TOC, Inside Gutters & Running Folios"
                  className="inline-flex items-center gap-1 rounded-xl border border-sky-500/45 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Book (TOC)
                </a>
                <a
                  href={`/api/factories/scoop/issues/${activeIssue.id}/export/epub`}
                  data-scoop-export-epub="true"
                  title="Download EPUB 3 eBook"
                  className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                >
                  <Download className="h-3.5 w-3.5" />
                  EPUB
                </a>
                <a
                  href={`/api/factories/scoop/issues/${activeIssue.id}/export/html?download=true`}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/50"
                >
                  <Download className="h-3.5 w-3.5 text-cyan-400" />
                  HTML
                </a>
                <button
                  type="button"
                  data-scoop-copy-email="true"
                  onClick={onCopyEmailHtml}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-rose-400/50"
                  title="Copy Gmail / Outlook / Substack inline HTML"
                >
                  {emailCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Mail className="h-3.5 w-3.5 text-rose-400" />}
                  <span>{emailCopied ? "Email Copied" : "Email HTML"}</span>
                </button>
                <button
                  type="button"
                  data-scoop-video-briefing="true"
                  disabled={creatingVideo || (activeIssue.story_count ?? activeIssue.stories.length) === 0}
                  onClick={onCreateVideoBriefing}
                  className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-45"
                  title="Generate a narrated Video Briefing slide deck + MP4 in Video Studio"
                >
                  {creatingVideo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Film className="h-3.5 w-3.5" />}
                  <span>Video Briefing</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onCopyMarkdown}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
            >
              {mdCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-emerald-400" />}
              <span>{mdCopied ? "Copied" : "Markdown"}</span>
            </button>
          </div>
        )}
      </div>

      {newIssueOpen && (
        <form onSubmit={onCreateIssue} className="grid grid-cols-1 gap-2.5 rounded-2xl border border-amber-500/40 bg-slate-900 p-4 sm:grid-cols-4">
          <input
            type="text"
            required
            value={newMasthead}
            onChange={(e) => setNewMasthead(e.target.value)}
            placeholder="Publication Masthead (e.g. Oakridge Chronicle)"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={newTagline}
            onChange={(e) => setNewTagline(e.target.value)}
            placeholder="Tagline"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={newIssueLabel}
            onChange={(e) => setNewIssueLabel(e.target.value)}
            placeholder="Issue Label (e.g. Vol. 2 · Spring)"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={creatingIssue}
              className="flex-1 rounded-xl bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              {creatingIssue ? "Creating..." : "Create Edition"}
            </button>
            <button
              type="button"
              onClick={() => setNewIssueOpen(false)}
              className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  );
}
