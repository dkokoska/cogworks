import React, { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Gamepad2, Info, Play } from "lucide-react";
import { getDiscoveries, LORE_FACTORY_CURIOSITY } from "../loreCuriosity";
import { openLabGuide, selectPendingCodexChapter, useNavigation } from "../navigation";
import { resolveStartPlayTab } from "../playLabContext";
import { LabGuideBubble } from "./lore/LabGuideBubble";
import { PlayLabBrief } from "./PlayLabBrief";
import { folderTabClass, subTabClass } from "./StudioTabs";

export interface LoreTabItem<T extends string> {
  id: T;
  label: string;
  icon: React.ReactNode;
  tagline?: string;
  badge?: string;
}

const LEARN_IDS = new Set(["overview", "codex", "labs"]);
const LEARN_ORDER: Record<string, number> = { overview: 0, codex: 1, labs: 2 };
const PRACTICE_IDS = new Set(["drills", "atlas"]);
const BRIEF_HIDDEN_STORAGE_KEY = "cogworks_play_brief_hidden_v1";

function displayTabLabel(t: { id: string; label: string }): string {
  return t.id === "atlas" && t.label === "Atlas & Coach" ? "Atlas & Athena" : t.label;
}

function loadHiddenBriefKeys(): Set<string> {
  try {
    const raw = window.localStorage.getItem(BRIEF_HIDDEN_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function saveHiddenBriefKeys(keys: Set<string>): void {
  try {
    window.localStorage.setItem(BRIEF_HIDDEN_STORAGE_KEY, JSON.stringify(Array.from(keys).slice(-120)));
  } catch {
    // ignore storage quota errors
  }
}

export function LoreTabBar<T extends string>({
  factoryId,
  tabs,
  activeTab,
  onSelectTab,
  accentColor,
  showMe,
}: {
  factoryId?: string;
  tabs: LoreTabItem<T>[];
  activeTab: T;
  onSelectTab: (tab: T) => void;
  accentColor: string;
  showMe?: { visible: boolean; label?: string; onClick: () => void };
}) {
  const { activeFactoryId } = useNavigation();
  const resolvedFactoryId = factoryId || activeFactoryId || "";
  const curiosity = resolvedFactoryId ? LORE_FACTORY_CURIOSITY[resolvedFactoryId] : undefined;

  const learnTabs = tabs
    .filter((t) => LEARN_IDS.has(t.id) && t.id !== "labs")
    .sort((a, b) => (LEARN_ORDER[a.id] ?? 99) - (LEARN_ORDER[b.id] ?? 99));
  const playTabs = tabs.filter((t) => !LEARN_IDS.has(t.id) && !PRACTICE_IDS.has(t.id));
  const practiceTabs = tabs.filter((t) => PRACTICE_IDS.has(t.id));

  const usePlayShelf = playTabs.length >= 3;
  const activePlayItem = playTabs.find((t) => t.id === activeTab);
  const isPlayActive = Boolean(activePlayItem);

  const lastPlayTabRef = useRef<T | null>(null);
  useEffect(() => {
    if (isPlayActive) {
      lastPlayTabRef.current = activeTab;
    }
  }, [activeTab, isPlayActive]);

  const [hiddenBriefKeys, setHiddenBriefKeys] = useState<Set<string>>(() => loadHiddenBriefKeys());
  const briefKey = resolvedFactoryId ? `${resolvedFactoryId}:${activeTab}` : "";
  const isBriefCollapsed = Boolean(briefKey && hiddenBriefKeys.has(briefKey));

  const toggleBriefCollapsed = () => {
    if (!briefKey) return;
    setHiddenBriefKeys((prev) => {
      const next = new Set(prev);
      if (next.has(briefKey)) next.delete(briefKey);
      else next.add(briefKey);
      saveHiddenBriefKeys(next);
      return next;
    });
  };

  const exploredTabIds = useMemo(() => {
    const out = new Set<string>();
    if (!resolvedFactoryId) return out;
    for (const d of getDiscoveries()) {
      if (d.factoryId === resolvedFactoryId && d.tab) {
        out.add(d.tab);
      }
    }
    return out;
  }, [resolvedFactoryId, activeTab]);

  const groups = [
    { key: "learn", items: learnTabs },
    { key: "play", items: playTabs },
    { key: "practice", items: practiceTabs },
  ].filter((g) => g.items.length > 0);

  const hasCodexTab = tabs.some((t) => t.id === "codex");
  const hasLabsTab = tabs.some((t) => t.id === "labs");

  const prevNonLabsTabRef = useRef<T>("overview" as T);
  useEffect(() => {
    if (activeTab && (activeTab as string) !== "labs") {
      prevNonLabsTabRef.current = activeTab;
    }
  }, [activeTab]);

  useEffect(() => {
    if ((activeTab as string) === "labs") {
      const fallbackTab = tabs.some((t) => t.id === prevNonLabsTabRef.current)
        ? prevNonLabsTabRef.current
        : (tabs.find((t) => t.id === "overview")?.id || tabs[0]?.id || ("overview" as T));
      if (resolvedFactoryId) {
        openLabGuide(resolvedFactoryId);
      }
      if ((fallbackTab as string) !== "labs") {
        onSelectTab(fallbackTab);
      }
    }
  }, [activeTab, resolvedFactoryId, tabs, onSelectTab]);

  const handleSelectCodexFromBrief = (chapterId?: string) => {
    if (chapterId && resolvedFactoryId) {
      selectPendingCodexChapter(resolvedFactoryId, chapterId);
    }
    if (hasCodexTab) {
      onSelectTab("codex" as T);
    }
  };

  const handleSelectLabsFromBrief = (labId?: string) => {
    if (resolvedFactoryId) {
      openLabGuide(resolvedFactoryId, labId);
      return;
    }
    if (hasLabsTab) {
      onSelectTab("labs" as T);
    }
  };

  return (
    <div className="mb-3">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-800/90">
        <nav
          role="tablist"
          aria-label="Studio sections"
          className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap sm:overflow-visible items-end gap-x-2 gap-y-1 -mb-px max-w-full"
        >
          {groups.map((grp, gIdx) => {
            if (grp.key === "play" && usePlayShelf) {
              return (
                <div
                  key={grp.key}
                  className={`flex shrink-0 flex-nowrap sm:flex-wrap items-end gap-1 ${
                    gIdx > 0 ? "border-l border-slate-800/80 pl-2" : ""
                  }`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isPlayActive}
                    onClick={() => {
                      if (!isPlayActive) {
                        const target = resolveStartPlayTab(
                          playTabs.map((t) => t.id),
                          lastPlayTabRef.current,
                          curiosity?.featuredToy?.tab
                        );
                        if (target) onSelectTab(target);
                      }
                    }}
                    className={folderTabClass(isPlayActive, "cyan")}
                  >
                    <Gamepad2
                      className={`h-3.5 w-3.5 shrink-0 ${isPlayActive ? "text-cyan-300" : "text-slate-400"}`}
                    />
                    <span>Play Labs</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold leading-none tabular-nums ${
                        isPlayActive
                          ? "border border-slate-700/70 bg-[#0a0f1c] text-cyan-200"
                          : "bg-slate-900/70 text-slate-400"
                      }`}
                    >
                      {playTabs.length}
                    </span>
                  </button>
                </div>
              );
            }

            return (
              <div
                key={grp.key}
                className={`flex shrink-0 flex-nowrap sm:flex-wrap items-end gap-1 ${
                  gIdx > 0 ? "border-l border-slate-800/80 pl-2" : ""
                }`}
              >
                {grp.items.map((t) => {
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectTab(t.id)}
                      className={folderTabClass(active, "cyan")}
                    >
                      <span className={active ? "text-cyan-300" : "text-slate-400"}>{t.icon}</span>
                      <span>{displayTabLabel(t)}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="ml-auto flex flex-wrap items-center gap-2 pb-1.5">
          {!isPlayActive && showMe?.visible && (
            <button
              onClick={showMe.onClick}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Play className="h-3.5 w-3.5" />
              {showMe.label || "Show Me"}
            </button>
          )}

          {hasLabsTab && resolvedFactoryId && (
            <LabGuideBubble
              factoryId={resolvedFactoryId}
              accentColor={accentColor}
              tabs={tabs.map((t) => ({ id: t.id, label: displayTabLabel(t) }))}
              activeTab={activeTab}
              onSelectTab={(tab) => onSelectTab(tab as T)}
            />
          )}
        </div>
      </div>

      {/* Unified Quiet Play Strip + Embedded Brief */}
      {isPlayActive && activePlayItem && (
        <div
          className="mt-2.5 overflow-hidden rounded-2xl border border-slate-800/70 bg-slate-900/45"
          data-play-shelf={usePlayShelf ? "true" : undefined}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2">
            {usePlayShelf ? (
              <div className="flex flex-1 flex-wrap items-center gap-1">
                {playTabs.map((t) => {
                  const active = activeTab === t.id;
                  const isStartHere = Boolean(curiosity?.featuredToy?.tab === t.id);
                  const isExplored = exploredTabIds.has(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTab(t.id)}
                      title={t.tagline || t.label}
                      className={subTabClass(active, "cyan")}
                    >
                      <span className={`shrink-0 ${active ? "text-cyan-300" : "text-slate-400"}`}>
                        {t.icon}
                      </span>
                      <span>{t.label}</span>
                      {isStartHere && (
                        <span className="rounded-full bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-cyan-200">
                          Start
                        </span>
                      )}
                      {isExplored && (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                          aria-label="Explored"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="px-1 text-xs font-semibold text-slate-300">
                Playing <span className="text-white">{activePlayItem.label}</span>
              </span>
            )}

            {/* Right controls: compact Demo pill when collapsed + single Brief toggle */}
            <div className="flex items-center gap-1.5 shrink-0">
              {isBriefCollapsed && showMe?.visible && (
                <button
                  type="button"
                  onClick={showMe.onClick}
                  data-play-shelf-demo="true"
                  title={showMe.label || "Walk me through it"}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                >
                  <Play className="h-3 w-3" />
                  <span>Demo</span>
                </button>
              )}

              {resolvedFactoryId && (
                <button
                  type="button"
                  onClick={toggleBriefCollapsed}
                  data-play-brief-hide={isBriefCollapsed ? undefined : "true"}
                  data-play-brief-reopen={isBriefCollapsed ? "true" : undefined}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-950/75 px-2.5 text-[11px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
                >
                  <Info className="h-3 w-3" style={{ color: accentColor }} />
                  <span>{isBriefCollapsed ? "Brief" : "Hide Brief"}</span>
                  {isBriefCollapsed ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronUp className="h-3 w-3" />
                  )}
                </button>
              )}
            </div>
          </div>

          {resolvedFactoryId && (
            <PlayLabBrief
              embedded
              factoryId={resolvedFactoryId}
              activeTab={activeTab}
              tabLabel={activePlayItem.label}
              tabTagline={activePlayItem.tagline}
              accentColor={accentColor}
              showMe={showMe}
              hasCodexTab={hasCodexTab}
              hasLabsTab={hasLabsTab}
              onSelectCodex={handleSelectCodexFromBrief}
              onSelectLabs={handleSelectLabsFromBrief}
              collapsed={isBriefCollapsed}
              onToggleCollapsed={toggleBriefCollapsed}
            />
          )}
        </div>
      )}
    </div>
  );
}
