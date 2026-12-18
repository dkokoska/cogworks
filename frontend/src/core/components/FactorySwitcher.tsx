import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  Compass,
  Cpu,
  Download,
  FileText,
  Film,
  GitFork,
  Home,
  Lightbulb,
  Palette,
  Search,
  Server,
  SlidersHorizontal,
  Sparkles,
  Waypoints,
  Wrench,
} from "lucide-react";
import { IS_PAGES_DEMO, IS_STANDALONE } from "../api";
const IS_SINGLE_APP = Boolean((import.meta.env.VITE_SINGLE_APP || "").trim());
import { type ShowMePace, type SimSpeed, useLearningMode } from "../LearningModeContext";
import { COGWORKS_THEMES, type CogWorksTheme, useTheme } from "../ThemeContext";
import {
  FORGE_CATEGORY_GROUPS,
  getFactoryWing,
  hasCodexAndLabs,
  LORE_DOMAIN_GROUPS,
  MISSION_CATEGORY_GROUPS,
  PRESS_CATEGORY_GROUPS,
} from "../factoryTaxonomy";
import { useNavigation } from "../navigation";
import { useVideoStudio } from "../VideoStudioContext";
import type { FactoryInfo } from "../types";
import { useServerControl } from "./ServerControlModal";

type OpenMenu = "switcher" | "study" | "tools" | null;

const DOMAIN_GROUPS = [
  ...FORGE_CATEGORY_GROUPS,
  ...PRESS_CATEGORY_GROUPS,
  ...MISSION_CATEGORY_GROUPS,
  ...LORE_DOMAIN_GROUPS,
].map((g) => ({
  title: g.switcherTitle,
  wing: g.wing,
  ids: g.ids,
}));

export function FactorySwitcher({
  factory,
  showHomeButton,
  onGoHome,
  onStartTour,
  onOpenAiSettings,
}: {
  factory: FactoryInfo;
  showHomeButton: boolean;
  onGoHome: () => void;
  onStartTour: () => void;
  onOpenAiSettings: () => void;
}) {
  const { learningMode, toggleLearningMode, conceptHints, toggleConceptHints, simSpeed, setSimSpeed, showMePace, setShowMePace } = useLearningMode();
  const { themeId, theme, setThemeId } = useTheme();
  const { openServerControl } = useServerControl();
  const { backInfo, factories, launchFactory, openQuickJump, openDailySpark, openCurriculumMap, openConceptBridges, openAthena } = useNavigation();
  const { openVideoStudio, countsByFactory } = useVideoStudio();
  const factoryVideoCount = countsByFactory[factory.id] || 0;
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);

  const wing = getFactoryWing(factory.id, factory.wing);
  const showStudyControls = hasCodexAndLabs(factory.id, factory.wing);

  useEffect(() => {
    if (!openMenu) return;
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onEsc);
    };
  }, [openMenu]);

  const factoryMap = useMemo(() => {
    const m = new Map<string, FactoryInfo>();
    for (const f of factories) m.set(f.id, f);
    return m;
  }, [factories]);

  const toggleMenu = (menu: Exclude<OpenMenu, null>) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1680px] flex-wrap md:flex-nowrap items-center justify-between gap-2 px-2.5 py-2 sm:px-6">
        {/* Left: Back, Hub (only when Back != Hub) & Single-line Studio Switcher */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {backInfo && (
            <button
              onClick={backInfo.onBack}
              title={backInfo.label}
              className="inline-flex h-9 shrink-0 max-w-[130px] lg:max-w-[220px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 sm:px-3 text-xs font-medium text-slate-200 hover:border-sky-500/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span className="hidden lg:inline truncate">{backInfo.label}</span>
              <span className="lg:hidden truncate">{backInfo.label.replace(/^Back to\s+/i, "")}</span>
            </button>
          )}

          {showHomeButton && backInfo?.label !== "Back to Hub" && (
            <button
              onClick={onGoHome}
              title="Go to Hub"
              aria-label="Go to Hub"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 sm:px-3 text-xs font-medium text-slate-200 hover:border-indigo-500/50 hover:text-white"
            >
              <Home className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
              <span className="hidden xl:inline">Hub</span>
            </button>
          )}

          <div className="relative min-w-0">
            <button
              onClick={() => toggleMenu("switcher")}
              title={`${factory.name} — ${factory.subtitle} (Click to switch studios)`}
              className={`group flex h-9 min-w-0 max-w-[170px] sm:max-w-[270px] lg:max-w-none items-center gap-2 rounded-xl border px-3 text-left transition ${
                openMenu === "switcher"
                  ? "border-indigo-500/60 bg-slate-900"
                  : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900"
              }`}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: factory.accent_color }}
              />
              <span className="truncate text-sm font-bold tracking-tight text-white">{factory.name}</span>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  wing === "forge"
                    ? "border-purple-500/35 bg-purple-500/15 text-purple-300"
                    : wing === "press"
                    ? "border-rose-500/35 bg-rose-500/15 text-rose-300"
                    : wing === "missions"
                    ? "border-amber-500/35 bg-amber-500/15 text-amber-300"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                }`}
              >
                {IS_STANDALONE && !IS_PAGES_DEMO
                  ? wing === "lore"
                    ? "Portable Offline"
                    : "Portable Studio"
                  : wing === "forge"
                  ? "Forge"
                  : wing === "press"
                  ? "Press"
                  : wing === "missions"
                  ? "Mission"
                  : "Lore"}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-white" />
            </button>

            {openMenu === "switcher" && !IS_SINGLE_APP && (
              <div className="absolute left-0 mt-2 w-80 max-w-[calc(100vw-20px)] sm:w-96 rounded-2xl border border-slate-700 bg-[#0c1220] p-3 shadow-2xl z-50 max-h-[75vh] overflow-y-auto space-y-3">
                {DOMAIN_GROUPS.map((grp) => {
                  const items = grp.ids.map((id) => factoryMap.get(id)).filter((x): x is FactoryInfo => Boolean(x));
                  if (items.length === 0) return null;
                  return (
                    <div key={grp.title} className="space-y-1">
                      <div
                        className={`px-2 text-[10px] font-bold uppercase tracking-wider ${
                          grp.wing === "forge"
                            ? "text-purple-300"
                            : grp.wing === "press"
                            ? "text-rose-300"
                            : grp.wing === "missions"
                            ? "text-amber-300"
                            : "text-emerald-300"
                        }`}
                      >
                        {grp.title}
                      </div>
                      <div className="grid grid-cols-1 gap-1">
                        {items.map((item) => {
                          const current = item.id === factory.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setOpenMenu(null);
                                if (!current) launchFactory(item.id);
                              }}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs transition ${
                                current
                                  ? "border-sky-500/50 bg-sky-500/15 text-white"
                                  : "border-transparent hover:bg-slate-800/80 text-slate-200"
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: item.accent_color }}
                                />
                                <span className="truncate font-semibold">{item.name}</span>
                              </div>
                              {current && <span className="text-[10px] font-bold text-sky-300">Active</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Quick Search + Study Popover + Tools Dropdown */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => {
              setOpenMenu(null);
              openAthena();
            }}
            data-topbar-athena="true"
            className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-900 px-2.5 sm:px-3 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
            title="Ask Athena — slide-over Socratic Coach (stays on your current tab)"
            aria-label="Ask Athena"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
            <span>Athena</span>
          </button>

          <button
            onClick={() => {
              setOpenMenu(null);
              openQuickJump();
            }}
            className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-900 px-2.5 sm:px-3 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
            title="Search apps, sandboxes & Codex units (Ctrl+K)"
            aria-label="Search studios and Codex units"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-sky-400" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden xl:inline-block rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] leading-none text-slate-400">
              Ctrl K
            </kbd>
          </button>

          {showStudyControls && (
            <div className="relative">
              <button
                onClick={() => toggleMenu("study")}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-medium transition ${
                  openMenu === "study"
                    ? "border-indigo-400 bg-slate-800 text-white"
                    : "border-slate-700/90 bg-slate-900 text-slate-200 hover:border-slate-500 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Study · {simSpeed}x</span>
                <ChevronDown className="h-3 w-3 opacity-80" />
              </button>

              {openMenu === "study" && (
                <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-20px)] rounded-2xl border border-slate-700 bg-[#0c1220] p-3.5 shadow-2xl z-50 space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                      <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
                      Learning Callouts
                    </span>
                    <button
                      onClick={toggleLearningMode}
                      className={`rounded-lg border px-2.5 py-1 font-bold ${
                        learningMode
                          ? "border-amber-500/45 bg-amber-500/20 text-amber-200"
                          : "border-slate-700 bg-slate-900 text-slate-400"
                      }`}
                    >
                      {learningMode ? "ON" : "OFF"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-sky-300" />
                      Concept Hints
                    </span>
                    <button
                      onClick={toggleConceptHints}
                      title="Underline deep concepts with plain-English hover/tap popovers"
                      className={`rounded-lg border px-2.5 py-1 font-bold ${
                        conceptHints
                          ? "border-sky-500/45 bg-sky-500/20 text-sky-200"
                          : "border-slate-700 bg-slate-900 text-slate-400"
                      }`}
                    >
                      {conceptHints ? "ON" : "OFF"}
                    </button>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <div className="flex justify-between text-slate-300">
                      <span className="font-semibold">Canvas Sim Speed</span>
                      <span className="font-mono text-sky-300">{simSpeed}x</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
                      {([0.25, 0.5, 1] as SimSpeed[]).map((spd) => (
                        <button
                          key={spd}
                          onClick={() => setSimSpeed(spd)}
                          className={`rounded-lg py-1 font-semibold ${
                            simSpeed === spd ? "bg-sky-500/25 text-sky-200" : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <div className="flex justify-between text-slate-300">
                      <span className="font-semibold">Show Me Pace</span>
                      <span className="font-mono text-emerald-300">
                        {showMePace === "relaxed" ? "0.5x" : showMePace === "normal" ? "1x" : "Manual"}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
                      {([
                        ["relaxed", "0.5x"],
                        ["normal", "1x"],
                        ["manual", "Manual"],
                      ] as [ShowMePace, string][]).map(([id, label]) => (
                        <button
                          key={id}
                          onClick={() => setShowMePace(id)}
                          className={`rounded-lg py-1 font-semibold ${
                            showMePace === id ? "bg-emerald-500/25 text-emerald-200" : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            data-studio-videos-pill="true"
            onClick={() =>
              openVideoStudio({
                factoryId: factory.id,
                factoryName: factory.name,
                factoryAccent: factory.accent_color,
                contextKey: "general",
                contextTitle: factory.name,
                sourceText: `${factory.name}: ${factory.subtitle}`,
                libraryMode: false,
              })
            }
            title="Open Videos, YouTube Study, Narrated Explainers & Omni Clips for this studio"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-900 px-2.5 sm:px-3 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
          >
            <Film className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Videos</span>
            {factoryVideoCount > 0 && (
              <span className="rounded-full border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-slate-300">
                {factoryVideoCount}
              </span>
            )}
          </button>

          <div className="relative">
            <button
              onClick={() => toggleMenu("tools")}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-medium transition ${
                openMenu === "tools"
                  ? "border-indigo-400 bg-slate-800 text-white"
                  : "border-slate-700/90 bg-slate-900 text-slate-200 hover:border-slate-500 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Wrench className="h-3.5 w-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Tools</span>
              <ChevronDown className="h-3 w-3 opacity-80" />
            </button>

            {openMenu === "tools" && (
              <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-20px)] rounded-2xl border border-slate-700 bg-[#0c1220] p-1.5 shadow-2xl z-50 space-y-0.5 text-xs">
                <button
                  onClick={() => {
                    setOpenMenu(null);
                    onStartTour();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-emerald-200 hover:bg-slate-800"
                >
                  <Compass className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Guided Tour</span>
                </button>

                <button
                  onClick={() => {
                    setOpenMenu(null);
                    openDailySpark();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-amber-200 hover:bg-slate-800"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  <span>Daily Spark · Quick Cog</span>
                </button>

                <button
                  onClick={() => {
                    setOpenMenu(null);
                    openCurriculumMap();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-cyan-200 hover:bg-slate-800"
                >
                  <GitFork className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Learning Path Map</span>
                </button>

                <button
                  onClick={() => {
                    setOpenMenu(null);
                    openConceptBridges(factory.id);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-purple-200 hover:bg-slate-800"
                >
                  <Waypoints className="h-3.5 w-3.5 text-purple-400" />
                  <span>Concept Bridges</span>
                </button>

                {!IS_STANDALONE && (
                  <>
                    <a
                      href={`/api/suite/factories/${encodeURIComponent(factory.id)}/playbook`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setOpenMenu(null)}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
                    >
                      <FileText className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Printable Playbook</span>
                    </a>
                    <a
                      href={`/api/suite/portable?app_id=${encodeURIComponent(factory.id)}`}
                      onClick={() => setOpenMenu(null)}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-indigo-200 hover:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5 text-indigo-400" />
                      <span>Download Portable HTML</span>
                    </a>
                    <div className="my-1 border-t border-slate-800" />
                  </>
                )}

                <button
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenAiSettings();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
                >
                  <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                  <span>AI Settings</span>
                </button>

                {!IS_STANDALONE && (
                  <button
                    onClick={() => {
                      setOpenMenu(null);
                      openServerControl();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
                  >
                    <Server className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Server Control</span>
                  </button>
                )}

                <div className="my-1 border-t border-slate-800" />
                <div className="px-2.5 py-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Palette className="h-3.5 w-3.5 text-cyan-400" />
                      Theme
                    </span>
                    <span className="text-[10px] text-slate-400 truncate max-w-[120px]">{theme.name}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(Object.values(COGWORKS_THEMES) as CogWorksTheme[]).map((t) => {
                      const active = t.id === themeId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setThemeId(t.id)}
                          aria-label={`${t.name} theme`}
                          title={`${t.name} theme`}
                          className={`h-4 w-4 rounded-full border transition ${t.swatchCls} ${
                            active
                              ? "scale-110 border-white ring-2 ring-white/90"
                              : "border-slate-500 opacity-75 hover:opacity-100"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
