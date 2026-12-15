import React, { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Gamepad2, Info, Play } from "lucide-react";
import { getDiscoveries, LORE_FACTORY_CURIOSITY } from "../loreCuriosity";
import { selectPendingCodexChapter, useNavigation } from "../navigation";
import { resolveStartPlayTab } from "../playLabContext";
import { PlayLabBrief } from "./PlayLabBrief";

export interface LoreTabItem<T extends string> {
  id: T;
  label: string;
  icon: React.ReactNode;
  tagline?: string;
  badge?: string;
}

const LEARN_IDS = new Set(["overview", "codex", "labs"]);
const LEARN_ORDER: Record<string, number> = { codex: 0, overview: 1, labs: 2 };
const PRACTICE_IDS = new Set(["drills", "atlas"]);
const BRIEF_HIDDEN_STORAGE_KEY = "cogworks_play_brief_hidden_v1";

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
    .filter((t) => LEARN_IDS.has(t.id))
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
    { key: "learn", label: "Learn", items: learnTabs },
    { key: "play", label: "Play", items: playTabs },
    { key: "practice", label: "Practice", items: practiceTabs },
  ].filter((g) => g.items.length > 0);

  const hasCodexTab = tabs.some((t) => t.id === "codex");
  const hasLabsTab = tabs.some((t) => t.id === "labs");

  // Adaptive 1-row grid for 3 or 4 labs (eliminates the 3+1 orphan row in 4-lab studios)
  const playShelfGridClass =
    playTabs.length === 4
      ? "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
      : playTabs.length === 3
      ? "grid grid-cols-1 gap-2 sm:grid-cols-3"
      : "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3";

  const handleSelectCodexFromBrief = (chapterId?: string) => {
    if (chapterId && resolvedFactoryId) {
      selectPendingCodexChapter(resolvedFactoryId, chapterId);
    }
    if (hasCodexTab) {
      onSelectTab("codex" as T);
    }
  };

  const handleSelectLabsFromBrief = () => {
    if (hasLabsTab) {
      onSelectTab("labs" as T);
    }
  };

  return (
    <div className="mb-5 border-b border-slate-800/80 pb-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {groups.map((grp, gIdx) => {
            if (grp.key === "play" && usePlayShelf) {
              return (
                <div
                  key={grp.key}
                  className={`flex flex-wrap items-center gap-1.5 ${
                    gIdx > 0 ? "border-l border-slate-800 pl-3" : ""
                  }`}
                >
                  <span className="mr-0.5 hidden sm:inline text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {grp.label}
                  </span>
                  <button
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
                    style={
                      isPlayActive
                        ? {
                            borderColor: `${accentColor}88`,
                            backgroundColor: `${accentColor}22`,
                            color: "#ffffff",
                          }
                        : undefined
                    }
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      isPlayActive
                        ? "shadow-sm"
                        : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    <Gamepad2
                      className="h-3.5 w-3.5"
                      style={isPlayActive ? { color: accentColor } : undefined}
                    />
                    <span>Play Labs</span>
                    <span className="rounded-full bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
                      {playTabs.length}
                    </span>
                  </button>
                </div>
              );
            }

            return (
              <div
                key={grp.key}
                className={`flex flex-wrap items-center gap-1.5 ${
                  gIdx > 0 ? "border-l border-slate-800 pl-3" : ""
                }`}
              >
                <span className="mr-0.5 hidden sm:inline text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {grp.label}
                </span>
                {grp.items.map((t) => {
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => onSelectTab(t.id)}
                      style={
                        active
                          ? {
                              borderColor: `${accentColor}88`,
                              backgroundColor: `${accentColor}22`,
                              color: "#ffffff",
                            }
                          : undefined
                      }
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "shadow-sm"
                          : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      <span style={active ? { color: accentColor } : undefined}>{t.icon}</span>
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Show Me only stays in the top bar for non-Play tabs; Play tabs surface it inside the Lab Brief / Play Shelf */}
        {!isPlayActive && showMe?.visible && (
          <button
            onClick={showMe.onClick}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <Play className="h-3.5 w-3.5" />
            {showMe.label || "Show Me"}
          </button>
        )}
      </div>

      {/* Play Shelf (3+ interactive labs) */}
      {usePlayShelf && isPlayActive && (
        <div
          className="mt-3 rounded-2xl border border-slate-800/90 bg-slate-900/75 p-2.5"
          data-play-shelf="true"
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Play Shelf · {playTabs.length} Interactive Labs
            </span>

            {isBriefCollapsed && (
              <div className="flex flex-wrap items-center gap-1.5">
                {showMe?.visible && (
                  <button
                    type="button"
                    onClick={showMe.onClick}
                    data-play-shelf-demo="true"
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    <Play className="h-3 w-3" />
                    <span>Walk Me Through It</span>
                  </button>
                )}
                {resolvedFactoryId && (
                  <button
                    type="button"
                    onClick={toggleBriefCollapsed}
                    data-play-brief-reopen="true"
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-[11px] font-semibold text-slate-200 hover:border-slate-500"
                  >
                    <Info className="h-3 w-3" style={{ color: accentColor }} />
                    <span>Lab Brief</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={playShelfGridClass}>
            {playTabs.map((t) => {
              const active = activeTab === t.id;
              const isStartHere = Boolean(curiosity?.featuredToy?.tab === t.id);
              const isExplored = exploredTabIds.has(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTab(t.id)}
                  style={
                    active
                      ? {
                          borderColor: `${accentColor}88`,
                          backgroundColor: `${accentColor}1a`,
                        }
                      : undefined
                  }
                  className={`flex items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? "shadow-sm"
                      : "border-slate-800 bg-slate-950/75 hover:border-slate-700 hover:bg-slate-900"
                  }`}
                >
                  <span
                    className="mt-0.5 shrink-0"
                    style={active ? { color: accentColor } : { color: "#94a3b8" }}
                  >
                    {t.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-white">{t.label}</span>
                      {isStartHere && (
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                          style={{
                            backgroundColor: `${accentColor}26`,
                            color: accentColor,
                          }}
                        >
                          Start Here
                        </span>
                      )}
                      {isExplored && (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                          aria-label="Explored"
                        />
                      )}
                    </div>
                    {t.tagline && (
                      <div className="mt-0.5 truncate text-[11px] text-slate-400">{t.tagline}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Slim reopen strip when Brief is collapsed in 2-lab studios without a Play Shelf */}
      {!usePlayShelf && isPlayActive && isBriefCollapsed && resolvedFactoryId && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-1.5">
          <span className="text-[11px] font-medium text-slate-400">
            Playing <span className="text-slate-200 font-semibold">{activePlayItem?.label}</span>
          </span>
          <div className="flex items-center gap-1.5">
            {showMe?.visible && (
              <button
                type="button"
                onClick={showMe.onClick}
                data-play-shelf-demo="true"
                className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
              >
                <Play className="h-3 w-3" />
                <span>Walk Me Through It</span>
              </button>
            )}
            <button
              type="button"
              onClick={toggleBriefCollapsed}
              data-play-brief-reopen="true"
              className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-[11px] font-semibold text-slate-200 hover:border-slate-500"
            >
              <Info className="h-3 w-3" style={{ color: accentColor }} />
              <span>Lab Brief</span>
            </button>
          </div>
        </div>
      )}

      {/* Contextual Lab Brief on entry to any Play Lab */}
      {isPlayActive && activePlayItem && resolvedFactoryId && (
        <PlayLabBrief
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
  );
}
