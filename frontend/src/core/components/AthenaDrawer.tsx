import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { buildAthenaDrawerContext, type AthenaDrawerRequest, type CodexNoteTarget } from "../athenaDrawer";
import { useGlassSurface } from "../glassSurface";
import { getLastCodexChapter, useNavigation } from "../navigation";
import type { FactoryInfo } from "../types";
import { GlassOpacityControl } from "./GlassOpacityControl";
import { SocraticTutorPanel } from "./SocraticTutorPanel";

/**
 * Global right-hand slide-over Athena drawer aware of the user's active studio and tab.
 */
export function AthenaDrawer({
  open,
  request,
  activeFactory,
  onClearRequestPrompt,
  onClose,
}: {
  open: boolean;
  request: AthenaDrawerRequest | null;
  activeFactory: FactoryInfo | null;
  onClearRequestPrompt: () => void;
  onClose: () => void;
}) {
  const { activeFactoryId, recentVisits, launchFactory } = useNavigation();
  const [directMode, setDirectMode] = useState<boolean>(() => Boolean(request?.revealAnswer));
  const glass = useGlassSurface();

  useEffect(() => {
    setDirectMode(Boolean(request?.revealAnswer));
  }, [request]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  const activeTabLabel =
    recentVisits[0]?.factoryId && recentVisits[0].factoryId === activeFactoryId
      ? recentVisits[0].tabLabel
      : undefined;

  const drawerCtx = useMemo(
    () =>
      buildAthenaDrawerContext({
        activeFactory,
        activeTabLabel,
        request,
      }),
    [activeFactory, activeTabLabel, request]
  );

  const codexTarget: CodexNoteTarget | null = useMemo(() => {
    if (request?.codexChapterId) {
      return {
        chapterId: request.codexChapterId,
        chapterTitle: request.codexChapterTitle || "Current Unit",
      };
    }
    if (drawerCtx.canOpenFullTab) {
      const last = getLastCodexChapter(drawerCtx.factoryId);
      if (last?.chapterId) {
        return {
          chapterId: last.chapterId,
          chapterTitle: last.chapterTitle || "Current Unit",
        };
      }
    }
    return null;
  }, [request?.codexChapterId, request?.codexChapterTitle, drawerCtx.canOpenFullTab, drawerCtx.factoryId]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className={`fixed inset-0 z-[85] transition-colors ${
        glass.isFrosted ? "bg-slate-950/15" : "bg-slate-950/45 backdrop-blur-[1px]"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Athena Coach Drawer"
    >
      <aside
        data-athena-drawer="true"
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        onClick={(e) => e.stopPropagation()}
        className="cw-glass-surface fixed inset-0 sm:inset-y-3 sm:right-3 sm:left-auto flex w-full sm:w-[min(94vw,470px)] flex-col overflow-hidden rounded-none border-0 sm:rounded-2xl sm:border sm:border-white/15 pb-[env(safe-area-inset-bottom)] sm:pb-0 transition-[background-color,backdrop-filter] duration-200"
      >
        {/* Header bar */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/85 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-indigo-500/45 bg-indigo-500/15 text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-white">Athena</span>
                <span
                  className="max-w-[130px] sm:max-w-[190px] truncate rounded-full border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-cyan-200"
                  title={drawerCtx.scopeLabel}
                >
                  {drawerCtx.scopeLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div
              className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-[11px]"
              role="group"
              aria-label="Athena coaching style"
            >
              <button
                type="button"
                onClick={() => setDirectMode(false)}
                className={`rounded-md px-2 py-0.5 font-semibold transition ${
                  !directMode
                    ? "bg-indigo-500/30 text-indigo-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Socratic Hints — clues and targeted check-questions first"
              >
                Hints
              </button>
              <button
                type="button"
                onClick={() => setDirectMode(true)}
                className={`rounded-md px-2 py-0.5 font-semibold transition ${
                  directMode
                    ? "bg-emerald-500/25 text-emerald-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Direct Walkthrough — clear complete explanation right away"
              >
                Direct
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              aria-label="Close Athena drawer"
            >
              <span className="text-[10px] text-slate-400">Esc</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Frosted glass control + optional quick jump to full Atlas & Athena tab */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800/70 bg-slate-900/50 px-4 py-1.5 text-[11px] text-slate-400">
          <GlassOpacityControl
            glassOpacity={glass.glassOpacity}
            lastFrosted={glass.lastFrosted}
            isFrosted={glass.isFrosted}
            onUpdateOpacity={glass.updateGlassOpacity}
            onToggleMode={glass.toggleGlassMode}
            accent="indigo"
            ariaLabel="Athena background opacity"
          />
          {drawerCtx.canOpenFullTab ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                launchFactory(drawerCtx.factoryId, false, "atlas");
              }}
              className="inline-flex items-center gap-1 font-semibold text-cyan-300 hover:text-cyan-200"
            >
              <span>Open Atlas &amp; Athena</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          ) : (
            <span className="truncate">Thread saved for this studio</span>
          )}
        </div>

        {/* Embedded SocraticTutorPanel */}
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <SocraticTutorPanel
            factoryId={drawerCtx.factoryId}
            contextKey={drawerCtx.contextKey}
            topic={drawerCtx.topic}
            contextText={drawerCtx.contextText}
            pendingPrompt={request?.prompt || ""}
            onConsumedPrompt={onClearRequestPrompt}
            customChips={drawerCtx.chips}
            customEmptyText={drawerCtx.emptyText}
            customPlaceholder={drawerCtx.placeholder}
            defaultRevealAnswer={directMode}
            compact
            headerTitle={directMode ? "Athena · Direct Walkthrough" : "Athena · Socratic Coach"}
            codexTarget={codexTarget}
          />
        </div>
      </aside>
    </div>,
    document.body
  );
}
