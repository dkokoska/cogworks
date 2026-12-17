import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  CopyPlus,
  Download,
  Film,
  Loader2,
  Mail,
  MoreHorizontal,
  Palette,
  Plus,
  Printer,
  Share2,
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
  displayEstPages,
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
  displayEstPages?: number;
}) {
  const shownPages = displayEstPages ?? preflightCheck.estPages;
  const [openMenu, setOpenMenu] = useState<"issue" | "style" | "export" | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenu && !preflightOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (stripRef.current && !stripRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setPreflightOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setPreflightOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onEsc);
    };
  }, [openMenu, preflightOpen, setPreflightOpen]);

  const toggleMenu = (menu: "issue" | "style" | "export") => {
    setPreflightOpen(false);
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const paperLabel =
    activeIssue?.paper_theme === "cream" ? "Cream" : activeIssue?.paper_theme === "dark" ? "Dark" : "Newsprint";
  const formatLabel = activeIssue
    ? `${activeIssue.format_style.charAt(0).toUpperCase()}${activeIssue.format_style.slice(1)}`
    : "Magazine";

  return (
    <div ref={stripRef} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <select
            aria-label="Select Scoop Edition"
            title={
              activeIssue
                ? `${activeIssue.masthead} — ${activeIssue.issue_label} (${activeIssue.story_count ?? activeIssue.stories.length})`
                : undefined
            }
            value={activeIssue?.id || ""}
            onChange={(e) => onSelectIssue(Number(e.target.value))}
            className="h-[34px] min-w-[220px] max-w-[280px] sm:max-w-[380px] xl:max-w-[460px] truncate rounded-lg border border-slate-700/90 bg-slate-950 pl-3 pr-8 py-1 text-xs font-bold text-white"
          >
            {issues.map((iss) => (
              <option key={iss.id} value={iss.id}>
                {iss.masthead} — {iss.issue_label} ({iss.story_count ?? iss.stories.length})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setPreflightOpen(false);
              setNewIssueOpen((v) => !v);
            }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700/90 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:border-amber-400/50 hover:bg-slate-900 transition"
          >
            <Plus className="h-3.5 w-3.5 text-amber-400" />
            <span>New</span>
            <span className="hidden sm:inline">Edition</span>
          </button>
          {activeIssue && (
            <div className="relative">
              <button
                type="button"
                data-scoop-issue-menu="true"
                onClick={() => toggleMenu("issue")}
                title="Duplicate or delete this edition"
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  openMenu === "issue"
                    ? "border-amber-400/60 bg-slate-800 text-white"
                    : "border-slate-700/90 bg-slate-950 text-slate-200 hover:border-slate-500"
                }`}
              >
                <MoreHorizontal className="h-4 w-4 text-slate-300" />
                <span className="hidden md:inline">Issue</span>
                <ChevronDown className="h-3 w-3 opacity-80" />
              </button>

              {openMenu === "issue" && (
                <div className="absolute left-0 z-40 mt-2 w-60 rounded-2xl border border-slate-700 bg-[#0c1220] p-1.5 text-xs shadow-2xl space-y-1">
                  <button
                    type="button"
                    data-scoop-duplicate-issue="true"
                    disabled={duplicatingIssue}
                    onClick={() => {
                      setOpenMenu(null);
                      onDuplicateIssue();
                    }}
                    className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-45"
                  >
                    {duplicatingIssue ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CopyPlus className="h-3.5 w-3.5 text-amber-300" />
                    )}
                    <span>Duplicate Edition</span>
                  </button>
                  {issues.length > 1 && (
                    <button
                      type="button"
                      data-scoop-delete-issue="true"
                      disabled={deletingIssue}
                      onClick={onDeleteIssue}
                      onBlur={() => setConfirmDeleteIssue(false)}
                      className={`flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-semibold transition ${
                        confirmDeleteIssue
                          ? "bg-rose-500/25 text-rose-100"
                          : "text-rose-300 hover:bg-slate-800"
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{confirmDeleteIssue ? "Confirm Delete Edition?" : "Delete Edition"}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {activeIssue && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Consolidated Style & Stock Popover */}
            <div className="relative">
              <button
                type="button"
                data-scoop-style-menu="true"
                onClick={() => toggleMenu("style")}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  openMenu === "style"
                    ? "border-amber-400/60 bg-slate-800 text-white"
                    : "border-slate-700/90 bg-slate-950 text-slate-200 hover:border-slate-500"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/40"
                  style={{ backgroundColor: activeIssue.accent_color || "#b91c1c" }}
                />
                <Palette className="h-3.5 w-3.5 text-amber-300 sm:hidden" />
                <span>{formatLabel}</span>
                <span className="hidden sm:inline text-slate-400">· {paperLabel}</span>
                <ChevronDown className="h-3 w-3 opacity-80" />
              </button>

              {openMenu === "style" && (
                <div className="absolute left-0 xl:left-auto xl:right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-700 bg-[#0c1220] p-3.5 text-xs shadow-2xl space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Format</div>
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
                      {(["newspaper", "magazine", "newsletter"] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          data-scoop-format={fmt}
                          onClick={() => onIssuePatch({ format_style: fmt })}
                          className={`min-h-[36px] rounded-lg px-2 py-1.5 font-semibold capitalize transition ${
                            activeIssue.format_style === fmt
                              ? "bg-amber-500/25 text-amber-100"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Paper Stock</div>
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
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
                          className={`min-h-[36px] rounded-lg px-2 py-1.5 font-semibold transition ${
                            activeIssue.paper_theme === id
                              ? "bg-cyan-500/25 text-cyan-100"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Text Density</div>
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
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
                          className={`min-h-[36px] rounded-lg px-2 py-1.5 font-semibold transition ${
                            (activeIssue.font_scale || "standard") === id
                              ? "bg-purple-500/25 text-purple-100"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Masthead Accent</div>
                    <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
                      {ACCENT_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => onIssuePatch({ accent_color: hex })}
                          aria-label={`Accent ${hex}`}
                          className={`h-7 w-7 rounded-full border transition ${
                            activeIssue.accent_color === hex ? "scale-110 border-white ring-2 ring-white/50" : "border-slate-700 opacity-80 hover:opacity-100"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    data-scoop-style-cover-toggle="true"
                    onClick={() => onIssuePatch({ cover_page_enabled: !activeIssue.cover_page_enabled })}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                      activeIssue.cover_page_enabled
                        ? "border-amber-400/55 bg-amber-500/15 text-amber-100"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-bold">Dedicated Front Cover (p. 1)</div>
                      <div className="text-[10px] text-slate-400">Full-bleed cover + inside Contents on p. 2</div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        activeIssue.cover_page_enabled
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {activeIssue.cover_page_enabled ? "ON" : "OFF"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Pre-Flight Readiness Pill */}
            <div className="relative">
              <button
                type="button"
                data-scoop-preflight="true"
                onClick={() => {
                  setOpenMenu(null);
                  setPreflightOpen((v) => !v);
                }}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  preflightCheck.warnings.length === 0
                    ? "border-slate-700/90 bg-slate-950 text-slate-200 hover:border-emerald-400/50"
                    : "border-slate-700/90 bg-slate-950 text-amber-100 hover:border-amber-400/50"
                }`}
              >
                {preflightCheck.warnings.length === 0 ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span>
                  ~{shownPages} pp ·{" "}
                  {preflightCheck.warnings.length === 0
                    ? "Ready"
                    : `${preflightCheck.warnings.length} Check${preflightCheck.warnings.length === 1 ? "" : "s"}`}
                </span>
              </button>

              {preflightOpen && (
                <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-700 bg-[#0c1220] p-3.5 text-xs shadow-2xl space-y-2">
                  <div className="flex items-center justify-between font-bold text-white">
                    <span>Pre-Flight Edition Check</span>
                    <span className="font-mono text-[11px] text-slate-400">
                      ~{shownPages} print {shownPages === 1 ? "page" : "pages"}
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
                          className="flex min-h-[38px] w-full items-start justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-2 text-left text-[11px] text-amber-200 hover:border-amber-400/50"
                        >
                          <span className="flex items-start gap-2 min-w-0">
                            <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                            <span>{w.text}</span>
                          </span>
                          {w.action && <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300 opacity-80" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Primary Print + Consolidated Export Popover */}
            {!IS_STANDALONE && (
              <a
                href={`/api/factories/scoop/issues/${activeIssue.id}/export/html${
                  (activeIssue.story_count ?? activeIssue.stories.length) > 16 || shownPages > 16
                    ? "?embed_images=false"
                    : ""
                }`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-1 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-300 transition"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / PDF</span>
              </a>
            )}

            <div className="relative">
              <button
                type="button"
                data-scoop-export-menu="true"
                onClick={() => toggleMenu("export")}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  openMenu === "export"
                    ? "border-sky-400/60 bg-slate-800 text-white"
                    : "border-slate-700/90 bg-slate-950 text-slate-200 hover:border-sky-400/50"
                }`}
              >
                <Share2 className="h-3.5 w-3.5 text-sky-400" />
                <span>Export</span>
                <ChevronDown className="h-3 w-3 opacity-80" />
              </button>

              {openMenu === "export" && (
                <div className="absolute right-0 z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-700 bg-[#0c1220] p-1.5 text-xs shadow-2xl space-y-0.5">
                  {!IS_STANDALONE && (
                    <>
                      <a
                        href={`/api/factories/scoop/issues/${activeIssue.id}/export/booklet`}
                        target="_blank"
                        rel="noreferrer"
                        data-scoop-export-booklet="true"
                        onClick={() => setOpenMenu(null)}
                        className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-amber-200 hover:bg-slate-800"
                      >
                        <BookOpenCheck className="h-3.5 w-3.5 text-amber-300" />
                        <span className="font-semibold">2-Up Booklet / Zine</span>
                      </a>
                      <a
                        href={`/api/factories/scoop/issues/${activeIssue.id}/export/html?book_mode=true&include_toc=true&embed_images=false`}
                        target="_blank"
                        rel="noreferrer"
                        data-scoop-export-book="true"
                        onClick={() => setOpenMenu(null)}
                        className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-sky-200 hover:bg-slate-800"
                      >
                        <Printer className="h-3.5 w-3.5 text-sky-300" />
                        <span className="font-semibold">Book Print (Auto-TOC &amp; Gutters)</span>
                      </a>
                      <a
                        href={`/api/factories/scoop/issues/${activeIssue.id}/export/epub`}
                        data-scoop-export-epub="true"
                        onClick={() => setOpenMenu(null)}
                        className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-emerald-200 hover:bg-slate-800"
                      >
                        <Download className="h-3.5 w-3.5 text-emerald-300" />
                        <span className="font-semibold">Download EPUB 3 eBook</span>
                      </a>
                      <a
                        href={`/api/factories/scoop/issues/${activeIssue.id}/export/html?download=true`}
                        onClick={() => setOpenMenu(null)}
                        className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-slate-200 hover:bg-slate-800"
                      >
                        <Download className="h-3.5 w-3.5 text-cyan-400" />
                        <span className="font-semibold">Download Standalone HTML</span>
                      </a>
                      <button
                        type="button"
                        data-scoop-copy-email="true"
                        onClick={() => {
                          onCopyEmailHtml();
                        }}
                        className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
                      >
                        {emailCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Mail className="h-3.5 w-3.5 text-rose-400" />
                        )}
                        <span className="font-semibold">{emailCopied ? "Email HTML Copied" : "Copy Email-Safe HTML"}</span>
                      </button>
                      <button
                        type="button"
                        data-scoop-video-briefing="true"
                        disabled={creatingVideo || (activeIssue.story_count ?? activeIssue.stories.length) === 0}
                        onClick={() => {
                          setOpenMenu(null);
                          onCreateVideoBriefing();
                        }}
                        className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-cyan-200 hover:bg-slate-800 disabled:opacity-45"
                      >
                        {creatingVideo ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Film className="h-3.5 w-3.5 text-cyan-300" />
                        )}
                        <span className="font-semibold">Create Video Briefing</span>
                      </button>
                      <div className="my-1 border-t border-slate-800" />
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onCopyMarkdown();
                    }}
                    className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
                  >
                    {mdCopied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                    <span className="font-semibold">{mdCopied ? "Markdown Copied" : "Copy Markdown"}</span>
                  </button>
                </div>
              )}
            </div>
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
            className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={newTagline}
            onChange={(e) => setNewTagline(e.target.value)}
            placeholder="Tagline"
            className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={newIssueLabel}
            onChange={(e) => setNewIssueLabel(e.target.value)}
            placeholder="Issue Label (e.g. Vol. 2 · Spring)"
            className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={creatingIssue}
              className="min-h-[38px] flex-1 rounded-xl bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              {creatingIssue ? "Creating..." : "Create Edition"}
            </button>
            <button
              type="button"
              onClick={() => setNewIssueOpen(false)}
              className="min-h-[38px] rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
