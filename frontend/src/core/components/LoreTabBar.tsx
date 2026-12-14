import React, { useEffect, useRef } from "react";
import { Gamepad2, Play } from "lucide-react";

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

export function LoreTabBar<T extends string>({
  tabs,
  activeTab,
  onSelectTab,
  accentColor,
  showMe,
}: {
  tabs: LoreTabItem<T>[];
  activeTab: T;
  onSelectTab: (tab: T) => void;
  accentColor: string;
  showMe?: { visible: boolean; label?: string; onClick: () => void };
}) {
  const learnTabs = tabs
    .filter((t) => LEARN_IDS.has(t.id))
    .sort((a, b) => (LEARN_ORDER[a.id] ?? 99) - (LEARN_ORDER[b.id] ?? 99));
  const playTabs = tabs.filter((t) => !LEARN_IDS.has(t.id) && !PRACTICE_IDS.has(t.id));
  const practiceTabs = tabs.filter((t) => PRACTICE_IDS.has(t.id));

  const usePlayShelf = playTabs.length >= 3;
  const isPlayActive = playTabs.some((t) => t.id === activeTab);

  const lastPlayTabRef = useRef<T | null>(null);
  useEffect(() => {
    if (isPlayActive) {
      lastPlayTabRef.current = activeTab;
    }
  }, [activeTab, isPlayActive]);

  const groups = [
    { key: "learn", label: "Learn", items: learnTabs },
    { key: "play", label: "Play", items: playTabs },
    { key: "practice", label: "Practice", items: practiceTabs },
  ].filter((g) => g.items.length > 0);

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
                        const target =
                          lastPlayTabRef.current &&
                          playTabs.some((t) => t.id === lastPlayTabRef.current)
                            ? lastPlayTabRef.current
                            : playTabs[0].id;
                        onSelectTab(target);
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

        {showMe?.visible && (
          <button
            onClick={showMe.onClick}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <Play className="h-3.5 w-3.5" />
            {showMe.label || "Show Me"}
          </button>
        )}
      </div>

      {usePlayShelf && isPlayActive && (
        <div className="mt-3 rounded-2xl border border-slate-800/90 bg-slate-900/75 p-2.5">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Play Shelf · {playTabs.length} Interactive Toys
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {playTabs.map((t) => {
              const active = activeTab === t.id;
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
                      {t.badge && (
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                          style={{
                            backgroundColor: `${accentColor}28`,
                            color: accentColor,
                          }}
                        >
                          {t.badge}
                        </span>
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
    </div>
  );
}
