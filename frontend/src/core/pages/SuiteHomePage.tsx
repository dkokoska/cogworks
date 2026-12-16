import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Atom,
  BarChart3,
  Beaker,
  Binary,
  BookCheck,
  Bot,
  Boxes,
  Brain,
  BrainCircuit,
  Calculator,
  ChartCandlestick,
  ChartSpline,
  ChevronDown,
  CircuitBoard,
  Clock,
  Compass,
  Cpu,
  Dna,
  Download,
  Feather,
  FileSearch,
  FileText,
  Film,
  Flame,
  FlaskConical,
  Gamepad2,
  Gavel,
  GitBranch,
  GitFork,
  GitMerge,
  Globe,
  HeartPulse,
  Landmark,
  Languages,
  Lightbulb,
  Magnet,
  MessageSquareQuote,
  MoreHorizontal,
  Music,
  Network,
  Newspaper,
  Orbit,
  PenTool,
  RefreshCw,
  Route,
  Scale,
  ScrollText,
  Search,
  Server,
  ServerCog,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Stethoscope,
  Target,
  TrendingUp,
  Upload,
  Wallet,
  Waypoints,
  Wind,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import { cogworksApi, IS_PAGES_DEMO, IS_STANDALONE } from "../api";
import { CODEX_INTRO_CHAPTERS } from "../codexIntroChapters";
import {
  CogWorksBrandEmblem,
  ForgeWingEmblem,
  LoreWingEmblem,
  MissionsWingEmblem,
  PressWingEmblem,
} from "../components/CogWorksArt";
import { useServerControl } from "../components/ServerControlModal";
import {
  getActiveTrackId,
  getCompletedStopKeys,
  GUIDED_TRACKS,
  isTrackStopExplored,
  setActiveTrackId,
} from "../learningTracks";
import { COGWORKS_THEMES, useTheme, type CogWorksThemeId } from "../ThemeContext";
import {
  clearDiscoveries,
  getDiscoveries,
  getFactoryDiscoveryCount,
  LORE_FACTORY_CURIOSITY,
  type FamilyDiscovery,
} from "../loreCuriosity";
import {
  clearRecentVisits,
  type HubDomainFilter,
  type HubWingFilter,
  readHubFilter,
  useNavigation,
  writeHubFilter,
} from "../navigation";
import { useVideoStudio } from "../VideoStudioContext";
import {
  FORGE_CATEGORY_GROUPS,
  getFactoryWing,
  getForgeCategory,
  getLoreDomain,
  getMissionCategory,
  LORE_DOMAIN_GROUPS,
  MISSION_CATEGORY_GROUPS,
  PRESS_CATEGORY_GROUPS,
} from "../factoryTaxonomy";
import type { DeepDiveDossier, FactoryInfo, SuiteInfoResponse } from "../types";

function FactoryIcon({ icon, className = "h-5 w-5" }: { icon: string; className?: string }) {
  if (icon === "flask") return <FlaskConical className={className} />;
  if (icon === "beaker") return <Beaker className={className} />;
  if (icon === "dna") return <Dna className={className} />;
  if (icon === "flame") return <Flame className={className} />;
  if (icon === "atom") return <Atom className={className} />;
  if (icon === "gamepad") return <Gamepad2 className={className} />;
  if (icon === "boxes") return <Boxes className={className} />;
  if (icon === "shield-check") return <ShieldCheck className={className} />;
  if (icon === "shield") return <Shield className={className} />;
  if (icon === "brain") return <Brain className={className} />;
  if (icon === "bot") return <Bot className={className} />;
  if (icon === "cpu") return <Cpu className={className} />;
  if (icon === "compass") return <Compass className={className} />;
  if (icon === "bar-chart") return <BarChart3 className={className} />;
  if (icon === "network") return <Network className={className} />;
  if (icon === "newspaper") return <Newspaper className={className} />;
  if (icon === "zap") return <Zap className={className} />;
  if (icon === "sigma") return <Calculator className={className} />;
  if (icon === "trending-up") return <TrendingUp className={className} />;
  if (icon === "git-branch") return <GitBranch className={className} />;
  if (icon === "scale") return <Scale className={className} />;
  if (icon === "feather") return <Feather className={className} />;
  if (icon === "lightbulb") return <Lightbulb className={className} />;
  if (icon === "git-merge") return <GitMerge className={className} />;
  if (icon === "target") return <Target className={className} />;
  if (icon === "file-search") return <FileSearch className={className} />;
  if (icon === "speech") return <MessageSquareQuote className={className} />;
  if (icon === "music") return <Music className={className} />;
  if (icon === "orbit") return <Orbit className={className} />;
  if (icon === "globe") return <Globe className={className} />;
  if (icon === "landmark") return <Landmark className={className} />;
  if (icon === "scroll") return <ScrollText className={className} />;
  if (icon === "magnet") return <Magnet className={className} />;
  if (icon === "clock") return <Clock className={className} />;
  if (icon === "stethoscope") return <Stethoscope className={className} />;
  if (icon === "heart-pulse") return <HeartPulse className={className} />;
  if (icon === "brain-circuit") return <BrainCircuit className={className} />;
  if (icon === "spline") return <ChartSpline className={className} />;
  if (icon === "binary") return <Binary className={className} />;
  if (icon === "circuit-board") return <CircuitBoard className={className} />;
  if (icon === "sprout") return <Sprout className={className} />;
  if (icon === "gavel") return <Gavel className={className} />;
  if (icon === "languages") return <Languages className={className} />;
  if (icon === "candlestick") return <ChartCandlestick className={className} />;
  if (icon === "wind") return <Wind className={className} />;
  if (icon === "server-cog") return <ServerCog className={className} />;
  if (icon === "book-check") return <BookCheck className={className} />;
  if (icon === "wallet") return <Wallet className={className} />;
  if (icon === "workflow") return <Workflow className={className} />;
  return <PenTool className={className} />;
}

type WingFilter = HubWingFilter;
type LoreDomainFilter = HubDomainFilter;
type ForgeCategoryFilter = "all" | "tools" | "craft";
type MissionCategoryFilter = "deep-dives" | "exams";

const PINNED_FORGE_KEY = "cogworks_pinned_forge_v1";
const LEGACY_PINNED_WIELD_KEY = "cogworks_pinned_wield_v1";

function loadPinnedForgeIds(): string[] {
  try {
    const raw = window.localStorage.getItem(PINNED_FORGE_KEY) || window.localStorage.getItem(LEGACY_PINNED_WIELD_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

const VISUALIZER_TAG_LABELS: Record<string, string> = {
  riemann: "Riemann Zeta Visualizer",
  "p-vs-np": "3-Coloring & Verifier Lab",
  "protein-folding": "HP Lattice Energy Funnel",
  "quantum-shor": "Shor QFT & QEC Lab",
};


export function SuiteHomePage({
  onLaunchFactory,
  onOpenAiSettings,
}: {
  onLaunchFactory: (factoryId: string, startTour?: boolean, initialTab?: string, initialDemo?: string) => void;
  onOpenAiSettings: () => void;
}) {
  const { openServerControl } = useServerControl();
  const { themeId, theme, setThemeId } = useTheme();
  const { openQuickJump, openDailySpark, openCurriculumMap, openConceptBridges, recentVisits } = useNavigation();
  const { openVideoStudio, totalCount } = useVideoStudio();
  const [info, setInfo] = useState<SuiteInfoResponse | null>(null);
  const [wingFilter, setWingFilter] = useState<WingFilter>(() => readHubFilter().wing);
  const [loreDomain, setLoreDomain] = useState<LoreDomainFilter>(() => readHubFilter().domain);
  const [forgeCategory, setForgeCategory] = useState<ForgeCategoryFilter>("all");
  const [missionCategory, setMissionCategory] = useState<MissionCategoryFilter>("deep-dives");
  const [dossierScope, setDossierScope] = useState<"all" | "flagship" | "custom">("all");
  const [pinnedForgeIds, setPinnedForgeIds] = useState<string[]>(loadPinnedForgeIds);
  const [dossiers, setDossiers] = useState<DeepDiveDossier[]>([]);
  const [activeTrackId, setActiveTrackIdState] = useState<string | null>(() => getActiveTrackId());
  const [completedStopKeys, setCompletedStopKeys] = useState<string[]>(() => getCompletedStopKeys());
  const [discoveries, setDiscoveries] = useState<FamilyDiscovery[]>(() => getDiscoveries());
  const [statusMsg, setStatusMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [prefsMenuOpen, setPrefsMenuOpen] = useState(false);
  const [studioMenuOpen, setStudioMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [openCardMenuId, setOpenCardMenuId] = useState<string | null>(null);
  const [demoBannerDismissed, setDemoBannerDismissed] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest("[data-hub-menu]")) {
        setPrefsMenuOpen(false);
        setStudioMenuOpen(false);
        setConfirmReset(false);
        setOpenCardMenuId(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPrefsMenuOpen(false);
        setStudioMenuOpen(false);
        setConfirmReset(false);
        setOpenCardMenuId(null);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onEsc);
    };
  }, []);

  useEffect(() => {
    writeHubFilter({ wing: wingFilter, domain: loreDomain });
  }, [wingFilter, loreDomain]);

  useEffect(() => {
    const syncFilter = () => {
      const next = readHubFilter();
      setWingFilter(next.wing);
      setLoreDomain(next.domain);
    };
    window.addEventListener("hashchange", syncFilter);
    return () => window.removeEventListener("hashchange", syncFilter);
  }, []);

  const loadInfo = useCallback(async () => {
    try {
      const data = await cogworksApi.getSuiteInfo();
      setInfo(data);
    } catch (err) {
      setStatusMsg((err as Error).message);
    }
    try {
      const dd = await cogworksApi.listDeepDiveDossiers();
      setDossiers(dd);
    } catch {
      // non-blocking for offline / initial load
    }
  }, []);

  useEffect(() => {
    loadInfo();
    setDiscoveries(getDiscoveries());
  }, [loadInfo]);

  useEffect(() => {
    const syncTrack = () => {
      setActiveTrackIdState(getActiveTrackId());
      setCompletedStopKeys(getCompletedStopKeys());
      setDiscoveries(getDiscoveries());
    };
    window.addEventListener("cogworks:active-track-change", syncTrack);
    window.addEventListener("storage", syncTrack);
    return () => {
      window.removeEventListener("cogworks:active-track-change", syncTrack);
      window.removeEventListener("storage", syncTrack);
    };
  }, []);

  const activeTrack = useMemo(
    () => (activeTrackId ? GUIDED_TRACKS.find((t) => t.id === activeTrackId) || null : null),
    [activeTrackId]
  );

  const factories: FactoryInfo[] = info?.factories || [];

  const studioDropdownGroups = useMemo(() => {
    const factoryMap = new Map(factories.map((f) => [f.id, f]));
    return [
      ...FORGE_CATEGORY_GROUPS,
      ...PRESS_CATEGORY_GROUPS,
      ...MISSION_CATEGORY_GROUPS,
      ...LORE_DOMAIN_GROUPS,
    ]
      .map((grp) => ({
        title: grp.switcherTitle,
        wing: grp.wing,
        items: grp.ids
          .map((id) => factoryMap.get(id))
          .filter((x): x is FactoryInfo => Boolean(x))
          .sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .filter((grp) => grp.items.length > 0);
  }, [factories]);

  const getWing = (f: FactoryInfo) => getFactoryWing(f.id, f.wing);

  const togglePinForge = (id: string) => {
    setPinnedForgeIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        window.localStorage.setItem(PINNED_FORGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const filteredFactories = useMemo(() => {
    return factories.filter((f) => {
      const wing = getWing(f);
      if (wingFilter !== "all" && wing !== wingFilter) return false;
      if (wing === "forge" && forgeCategory !== "all" && getForgeCategory(f.id) !== forgeCategory) return false;
      if (wing === "missions" && wingFilter === "missions" && getMissionCategory(f.id) !== missionCategory) return false;
      if (wing === "lore" && loreDomain !== "all" && getLoreDomain(f.id) !== loreDomain) return false;
      return true;
    });
  }, [factories, wingFilter, loreDomain, forgeCategory, missionCategory]);

  const loreFactories = useMemo(
    () =>
      filteredFactories
        .filter((f) => getWing(f) === "lore")
        .sort((a, b) => a.name.localeCompare(b.name)),
    [filteredFactories]
  );
  const forgeStudios = useMemo(() => {
    const list = filteredFactories.filter((f) => getWing(f) === "forge");
    return [...list].sort((a, b) => {
      const aPin = pinnedForgeIds.includes(a.id) ? 0 : 1;
      const bPin = pinnedForgeIds.includes(b.id) ? 0 : 1;
      if (aPin !== bPin) return aPin - bPin;
      if (aPin === 0) return pinnedForgeIds.indexOf(a.id) - pinnedForgeIds.indexOf(b.id);
      return a.name.localeCompare(b.name);
    });
  }, [filteredFactories, pinnedForgeIds]);

  const pressStudios = useMemo(() => {
    return filteredFactories
      .filter((f) => getWing(f) === "press")
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredFactories]);

  const missionStudios = useMemo(() => {
    return filteredFactories
      .filter((f) => getWing(f) === "missions")
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredFactories]);

  const examMissionStudios = useMemo(
    () => missionStudios.filter((f) => f.id !== "deepdive"),
    [missionStudios]
  );

  const deepDiveFactory = useMemo(
    () => factories.find((f) => f.id === "deepdive") || null,
    [factories]
  );

  const filteredDossiers = dossiers;

  const flagshipDossierCount = useMemo(() => dossiers.filter((d) => d.is_builtin).length, [dossiers]);
  const customDossierCount = useMemo(() => dossiers.filter((d) => !d.is_builtin).length, [dossiers]);

  const visibleDossiers = useMemo(() => {
    if (dossierScope === "flagship") return filteredDossiers.filter((d) => d.is_builtin);
    if (dossierScope === "custom") return filteredDossiers.filter((d) => !d.is_builtin);
    return filteredDossiers;
  }, [filteredDossiers, dossierScope]);

  const allLore = factories.filter((f) => getWing(f) === "lore");
  const allForge = factories.filter((f) => getWing(f) === "forge");
  const allPress = factories.filter((f) => getWing(f) === "press");
  const allMissions = factories.filter((f) => getWing(f) === "missions");

  const handleExportSnapshot = async () => {
    setBusy(true);
    try {
      const snap = await cogworksApi.exportSnapshot();
      const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cogworks-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg("Exported study & studio snapshot.");
    } finally {
      setBusy(false);
    }
  };

  const handleImportSnapshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await cogworksApi.importSnapshot(parsed);
      await loadInfo();
      setStatusMsg("Restored CogWorks snapshot.");
    } catch (err) {
      setStatusMsg(`Snapshot restore failed: ${(err as Error).message}`);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleReset = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setBusy(true);
    try {
      await cogworksApi.resetProgress();
      clearDiscoveries();
      clearRecentVisits();
      setDiscoveries([]);
      await loadInfo();
      setStatusMsg("Reset family exploration log & sandbox state.");
      setPrefsMenuOpen(false);
      setConfirmReset(false);
    } finally {
      setBusy(false);
    }
  };

  const renderCard = (factory: FactoryInfo) => {
    const active = factory.status === "active";
    const wing = getWing(factory);
    const isForge = wing === "forge";
    const isPress = wing === "press";
    const isMission = wing === "missions";
    const loreCuriosity = LORE_FACTORY_CURIOSITY[factory.id];
    const factoryExploredCount = loreCuriosity ? getFactoryDiscoveryCount(factory.id, discoveries) : 0;
    const ch0Hook = CODEX_INTRO_CHAPTERS[factory.id]?.hook?.trim();
    const primaryCopy = ch0Hook || loreCuriosity?.whyItMatters || factory.description;

    const openStudio = () => {
      if (active) onLaunchFactory(factory.id, false);
    };

    return (
      <div
        key={factory.id}
        role={active ? "button" : undefined}
        tabIndex={active ? 0 : undefined}
        onClick={openStudio}
        onKeyDown={(e) => {
          if (!active) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openStudio();
          }
        }}
        data-forge-card={isForge ? factory.id : undefined}
        data-press-card={isPress ? factory.id : undefined}
        data-mission-card={isMission ? factory.id : undefined}
        className={`group flex flex-col justify-between rounded-2xl border p-4 transition ${
          !active
            ? "border-slate-800/80 bg-slate-900/45 opacity-80"
            : isMission
            ? "cursor-pointer border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20 shadow-md hover:-translate-y-0.5 hover:border-amber-400/65 hover:shadow-lg"
            : isPress
            ? "cursor-pointer border-rose-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/20 shadow-md hover:-translate-y-0.5 hover:border-rose-400/65 hover:shadow-lg"
            : isForge
            ? "cursor-pointer border-purple-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-purple-950/20 shadow-md hover:-translate-y-0.5 hover:border-purple-400/65 hover:shadow-lg"
            : "cursor-pointer border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 shadow-md hover:-translate-y-0.5 hover:border-emerald-400/60 hover:shadow-lg"
        }`}
      >
        <div className="min-w-0">
          {/* Layer 1: Header */}
          <div className="mb-2.5 flex items-start justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  borderColor: `${factory.accent_color}55`,
                  backgroundColor: `${factory.accent_color}18`,
                  color: factory.accent_color,
                }}
              >
                <FactoryIcon icon={factory.icon} className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {factory.domain}
                </div>
                <h3 className="text-base font-bold leading-snug text-white group-hover:text-emerald-200 transition-colors">
                  {factory.name}
                </h3>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {isForge && active && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePinForge(factory.id);
                  }}
                  data-forge-pin={factory.id}
                  title={pinnedForgeIds.includes(factory.id) ? "Unpin studio" : "Pin studio to top-left"}
                  className={`rounded-lg border p-1 transition ${
                    pinnedForgeIds.includes(factory.id)
                      ? "border-amber-400/60 bg-amber-500/20 text-amber-300"
                      : "border-slate-800 bg-slate-950/70 text-slate-500 hover:border-slate-700 hover:text-amber-200"
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${pinnedForgeIds.includes(factory.id) ? "fill-amber-400" : ""}`} />
                </button>
              )}
              {!active && (
                <span className="shrink-0 whitespace-nowrap rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Roadmap
                </span>
              )}
              {active && factoryExploredCount > 0 && (
                <span
                  title={`${factoryExploredCount} concepts / labs explored`}
                  className="shrink-0 whitespace-nowrap rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200"
                >
                  ✨ {factoryExploredCount}
                </span>
              )}
            </div>
          </div>

          {/* Layer 2: Chapter 0 Hook + Quiet Topic Subtitle */}
          <p className="line-clamp-3 text-[13px] leading-relaxed text-slate-200">{primaryCopy}</p>
          {factory.subtitle && factory.subtitle !== primaryCopy && (
            <div className="mt-1.5 truncate text-[11px] text-slate-400" title={factory.subtitle}>
              {factory.subtitle}
            </div>
          )}

          {/* Slim Live Metrics Strip for Missions & Press */}
          {active && (
            isMission && factory.id === "mcat" && factory.metrics ? (
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2 text-center">
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Projected</div>
                  <div className="text-xs font-bold text-teal-300">
                    {Number(factory.metrics.projected_score ?? 0) > 0
                      ? `${factory.metrics.projected_score}/528`
                      : "472–528"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Sessions</div>
                  <div className="text-xs font-bold text-cyan-300">{factory.metrics.exam_sessions ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Answered</div>
                  <div className="text-xs font-bold text-amber-300">{factory.metrics.questions_answered ?? 0}</div>
                </div>
              </div>
            ) : isMission && factory.id === "cissp" && factory.metrics ? (
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2 text-center">
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Readiness</div>
                  <div className="text-xs font-bold text-amber-300">
                    {Number(factory.metrics.readiness_score ?? 0) > 0
                      ? `${factory.metrics.readiness_score}/1000`
                      : "Ready"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">CAT Exams</div>
                  <div className="text-xs font-bold text-cyan-300">{factory.metrics.cat_sessions ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Answered</div>
                  <div className="text-xs font-bold text-purple-300">{factory.metrics.questions_answered ?? 0}</div>
                </div>
              </div>
            ) : isMission && factory.id === "lsat" && factory.metrics ? (
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2 text-center">
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Scaled</div>
                  <div className="text-xs font-bold text-indigo-300">
                    {Number(factory.metrics.scaled_score ?? 0) > 0
                      ? `${factory.metrics.scaled_score}/180`
                      : "120–180"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Sessions</div>
                  <div className="text-xs font-bold text-cyan-300">{factory.metrics.attempts ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Questions</div>
                  <div className="text-xs font-bold text-amber-300">{factory.metrics.questions ?? 18}</div>
                </div>
              </div>
            ) : isMission && factory.id === "chemqual" && factory.metrics ? (
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2 text-center">
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Standing</div>
                  <div className="truncate text-xs font-bold text-orange-300">
                    {String(factory.metrics.latest_band || "Ready")}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Score</div>
                  <div className="text-xs font-bold text-cyan-300">
                    {Number(factory.metrics.latest_score_pct ?? 0) > 0
                      ? `${Number(factory.metrics.latest_score_pct).toFixed(0)}%`
                      : "4 Divs"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Qual Cards</div>
                  <div className="text-xs font-bold text-amber-300">{factory.metrics.total_cards ?? 24}</div>
                </div>
              </div>
            ) : (isPress || isForge) && factory.id === "inkwell" && factory.metrics ? (
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2 text-center">
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Graded</div>
                  <div className="text-xs font-bold text-white">{factory.metrics.submissions ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Assignments</div>
                  <div className="text-xs font-bold text-cyan-300">{factory.metrics.assignments ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">
                    {Number(factory.metrics.ai_flagged ?? 0) > 0 ? "Rubrics · AI" : "Rubrics"}
                  </div>
                  <div className="text-xs font-bold text-purple-300">
                    {factory.metrics.rubrics ?? 0}
                    {Number(factory.metrics.ai_flagged ?? 0) > 0 && (
                      <span className="ml-1 text-[11px] font-semibold text-amber-300">
                        ({factory.metrics.ai_flagged}⚠)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (isPress || isForge) && factory.id === "scoop" && factory.metrics ? (
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2 text-center">
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Issues</div>
                  <div className="text-xs font-bold text-amber-300">{factory.metrics.issues ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Stories</div>
                  <div className="text-xs font-bold text-white">{factory.metrics.stories ?? 0}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Inkwell Pool</div>
                  <div className="text-xs font-bold text-cyan-300">{factory.metrics.inkwell_pool ?? 0}</div>
                </div>
              </div>
            ) : null
          )}
        </div>

        {/* Layer 3: Slim Action Footer */}
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-800/70 pt-3">
          {active ? (
            <>
              {loreCuriosity ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLaunchFactory(
                      factory.id,
                      false,
                      loreCuriosity.featuredToy.tab,
                      loreCuriosity.featuredToy.demoId
                    );
                  }}
                  title={loreCuriosity.featuredToy.teaser}
                  className="inline-flex min-w-0 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition hover:brightness-110"
                  style={{
                    borderColor: `${factory.accent_color}55`,
                    backgroundColor: `${factory.accent_color}15`,
                    color: factory.accent_color,
                  }}
                >
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span className="truncate">{loreCuriosity.featuredToy.label}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition group-hover:text-white">
                  <span>{isMission ? "Open Mission" : "Open Studio"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              )}

              <div className="relative ml-auto shrink-0" data-hub-menu>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenCardMenuId((cur) => (cur === factory.id ? null : factory.id));
                  }}
                  title="Guided Tour, Playbook & Portable HTML"
                  aria-label={`More actions for ${factory.name}`}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:border-slate-600 hover:text-white"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>

                {openCardMenuId === factory.id && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 bottom-10 z-40 w-52 space-y-0.5 rounded-2xl border border-slate-700 bg-[#0c1220] p-1.5 text-xs shadow-2xl"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenCardMenuId(null);
                        onLaunchFactory(factory.id, true);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-emerald-200 hover:bg-slate-800"
                    >
                      <Compass className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Guided Tour</span>
                    </button>
                    {!IS_STANDALONE && factory.has_playbook && (
                      <a
                        href={`/api/suite/factories/${factory.id}/playbook`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenCardMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
                      >
                        <FileText className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Printable Playbook</span>
                      </a>
                    )}
                    {!IS_STANDALONE && factory.has_portable && (
                      <a
                        href={`/api/suite/portable?app_id=${factory.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenCardMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-indigo-200 hover:bg-slate-800"
                      >
                        <Download className="h-3.5 w-3.5 text-indigo-400" />
                        <span>Download Portable HTML</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <span className="text-xs italic text-slate-500">
              Next Lore factory: ready to plug into CogWorks core SRS &amp; Tutor engine.
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#090d16] text-slate-100">
      <div className="mx-auto max-w-[1680px] px-4 py-4 sm:px-6">
        {IS_PAGES_DEMO && !demoBannerDismissed && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2 text-xs text-slate-200">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
              <span>
                <strong className="text-white">Live Browser Demo:</strong> All 60 studios run locally in your browser (progress saved to <code className="rounded bg-slate-900/80 px-1 py-0.5 text-[11px] text-cyan-200">localStorage</code>). Self-host{" "}
                <a
                  href="https://github.com/dkokoska/cogworks"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-cyan-300 underline decoration-cyan-500/40 underline-offset-2 hover:text-cyan-200"
                >
                  dkokoska/cogworks
                </a>{" "}
                for SQLite persistence, Ollama/Gemini AI, Video Studio &amp; full SymPy/RDKit.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDemoBannerDismissed(true)}
              aria-label="Dismiss demo banner"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800/80 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
          <div className="flex items-center gap-3">
            <CogWorksBrandEmblem className="h-10 w-10" />
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">CogWorks</h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                v{info?.suite.version || "3.2.0"} {IS_PAGES_DEMO ? "• Live Demo" : IS_STANDALONE ? "• Offline" : "• Studio"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={openCurriculumMap}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 px-2.5 sm:px-3 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/60 hover:text-white"
              title="Open interactive prerequisite & AI University learning path map"
            >
              <GitFork className="h-4 w-4 text-cyan-400" />
              <span>Learning Map</span>
            </button>

            <button
              onClick={() => openConceptBridges()}
              data-hub-concept-bridges="true"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-purple-500/35 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 px-2.5 sm:px-3 text-xs font-semibold text-purple-200 transition hover:border-purple-400/60 hover:text-white"
              title="Explore Concept Bridges across any two CogWorks factories"
            >
              <Waypoints className="h-4 w-4 text-purple-300" />
              <span>Concept Bridges</span>
            </button>

            <button
              type="button"
              data-hub-video-library="true"
              onClick={() =>
                openVideoStudio({
                  factoryId: "global",
                  factoryName: "CogWorks",
                  libraryMode: true,
                })
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-2.5 sm:px-3 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/60 hover:text-white"
              title="Browse YouTube pins, narrated chapter explainers & generated visual clips across all studios"
            >
              <Film className="h-4 w-4 text-cyan-400" />
              <span>Video Library</span>
              {totalCount > 0 && (
                <span className="rounded-md border border-cyan-500/40 bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-cyan-100">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              onClick={openDailySpark}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-amber-500/35 bg-gradient-to-r from-amber-500/10 to-purple-500/10 px-2.5 sm:px-3 text-xs font-semibold text-amber-200 transition hover:border-amber-400/60 hover:text-white"
              title="Open Daily Spark quote & 10-second Quick Cog challenge"
            >
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>Daily Spark</span>
            </button>

            <button
              onClick={openQuickJump}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 sm:px-3 text-xs font-medium text-slate-200 hover:border-sky-500/50 hover:text-white"
              title="Search across all apps, toys & Codex chapters (Ctrl+K)"
            >
              <Search className="h-4 w-4 text-sky-400" />
              <span>Search</span>
              <kbd className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] leading-none text-slate-400">
                Ctrl K
              </kbd>
            </button>

            <div className="relative" data-hub-menu>
              <button
                type="button"
                data-hub-preferences="true"
                onClick={() => {
                  setPrefsMenuOpen((v) => !v);
                  setStudioMenuOpen(false);
                  setConfirmReset(false);
                }}
                title={`Preferences · Theme: ${theme.name}`}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-medium transition ${
                  prefsMenuOpen
                    ? "border-indigo-400 bg-slate-800 text-white"
                    : "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
                }`}
              >
                <Settings className="h-4 w-4 text-indigo-300" />
                <span>Preferences</span>
                <span className={`h-2.5 w-2.5 rounded-full border border-white/25 ${theme.swatchCls}`} />
                <ChevronDown className="h-3.5 w-3.5 opacity-75" />
              </button>

              {prefsMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-700 bg-[#0c1220] p-2.5 shadow-2xl z-50 space-y-2.5 text-xs">
                  {/* Theme Section */}
                  <div data-theme-switcher="true" data-active-theme={themeId} className="space-y-1.5 px-1">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <span>Dark Theme</span>
                      <span className="font-normal normal-case text-slate-300">{theme.name}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(Object.keys(COGWORKS_THEMES) as CogWorksThemeId[]).map((id) => {
                        const t = COGWORKS_THEMES[id];
                        const activeTheme = themeId === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setThemeId(id)}
                            title={t.name}
                            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-left text-[11px] transition ${
                              activeTheme
                                ? "border-indigo-400/70 bg-indigo-500/15 font-semibold text-white"
                                : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700 hover:text-white"
                            }`}
                          >
                            <span className={`h-2.5 w-2.5 shrink-0 rounded-full border border-white/20 ${t.swatchCls}`} />
                            <span className="truncate">{t.name.split(" ")[0]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-slate-800" />

                  {/* System & AI */}
                  <div className="space-y-0.5">
                    <div className="px-2 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      System &amp; AI
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPrefsMenuOpen(false);
                        onOpenAiSettings();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-slate-200 hover:bg-slate-800"
                    >
                      <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                      <span>AI Settings</span>
                    </button>
                    {!IS_STANDALONE && (
                      <button
                        type="button"
                        onClick={() => {
                          setPrefsMenuOpen(false);
                          openServerControl();
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-slate-200 hover:bg-slate-800"
                      >
                        <Server className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Server Control</span>
                      </button>
                    )}
                  </div>

                  <div className="border-t border-slate-800" />

                  {/* Data & Backups */}
                  <div className="space-y-0.5">
                    <div className="px-2 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Data &amp; Backups
                    </div>
                    {!IS_STANDALONE && (
                      <a
                        href="/api/suite/portable?app_id=suite"
                        onClick={() => setPrefsMenuOpen(false)}
                        className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-indigo-200 hover:bg-slate-800"
                      >
                        <Download className="h-3.5 w-3.5 text-indigo-400" />
                        <span>Export Suite HTML</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setPrefsMenuOpen(false);
                        handleExportSnapshot();
                      }}
                      disabled={busy}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-slate-200 hover:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Save JSON Snapshot</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPrefsMenuOpen(false);
                        fileRef.current?.click();
                      }}
                      disabled={busy}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-slate-200 hover:bg-slate-800"
                    >
                      <Upload className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Restore JSON Snapshot</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={busy}
                      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left transition ${
                        confirmReset
                          ? "bg-rose-500/25 font-bold text-rose-100"
                          : "text-rose-300 hover:bg-rose-500/15"
                      }`}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>{confirmReset ? "Click Again to Confirm Reset" : "Reset Progress"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept=".json" onChange={handleImportSnapshot} className="hidden" />
          </div>
        </div>

        {/* Studio Dropdown + Wing Filter Bar */}
        <div className="mb-3.5 flex flex-wrap lg:flex-nowrap items-center gap-2">
          <div className="relative shrink-0" data-hub-menu>
            <button
              type="button"
              data-hub-studio-dropdown="true"
              onClick={() => {
                setStudioMenuOpen((v) => !v);
                setPrefsMenuOpen(false);
              }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                studioMenuOpen
                  ? "border-indigo-400 bg-slate-800 text-white"
                  : "border-slate-700 bg-slate-900 text-slate-200 hover:border-indigo-500/50 hover:text-white"
              }`}
              title="Jump directly to any CogWorks studio"
            >
              <Boxes className="h-3.5 w-3.5 text-indigo-300" />
              <span>Jump to Studio</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-75" />
            </button>

            {studioMenuOpen && (
              <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-700 bg-[#0c1220] p-3 shadow-2xl z-50 max-h-[70vh] overflow-y-auto space-y-3">
                {studioDropdownGroups.map((grp) => (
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
                      {grp.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setStudioMenuOpen(false);
                            onLaunchFactory(item.id);
                          }}
                          className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs text-slate-200 transition hover:bg-slate-800/80 hover:text-white"
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: item.accent_color }}
                          />
                          <span className="truncate font-semibold">{item.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            data-hub-wing-tabs="true"
            className="inline-flex h-9 items-center gap-0.5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs"
          >
            <button
              onClick={() => setWingFilter("forge")}
              className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 font-semibold transition ${
                wingFilter === "forge" ? "bg-purple-500/25 text-purple-200" : "text-slate-400 hover:text-white"
              }`}
            >
              <ForgeWingEmblem className="mr-1.5 h-3.5 w-3.5 shrink-0" />
              <span>Forge</span>
              <span className="ml-1 text-[10px] font-normal italic opacity-80">build &amp; apply</span>
            </button>
            <button
              onClick={() => setWingFilter("press")}
              className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 font-semibold transition ${
                wingFilter === "press" ? "bg-rose-500/25 text-rose-200" : "text-slate-400 hover:text-white"
              }`}
            >
              <PressWingEmblem className="mr-1.5 h-3.5 w-3.5 shrink-0" />
              <span>Press</span>
              <span className="ml-1 text-[10px] font-normal italic opacity-80">write &amp; publish</span>
            </button>
            <button
              onClick={() => setWingFilter("lore")}
              className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 font-semibold transition ${
                wingFilter === "lore" ? "bg-emerald-500/25 text-emerald-200" : "text-slate-400 hover:text-white"
              }`}
            >
              <LoreWingEmblem className="mr-1.5 h-3.5 w-3.5 shrink-0" />
              <span>Lore</span>
              <span className="ml-1 text-[10px] font-normal italic opacity-80">learn &amp; master</span>
            </button>
            <button
              onClick={() => setWingFilter("missions")}
              className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 font-semibold transition ${
                wingFilter === "missions" ? "bg-amber-500/25 text-amber-200" : "text-slate-400 hover:text-white"
              }`}
            >
              <MissionsWingEmblem className="mr-1.5 h-3.5 w-3.5 shrink-0" />
              <span>Missions</span>
              <span className="ml-1 text-[10px] font-normal italic opacity-80">deep dives &amp; exams</span>
            </button>
            <button
              onClick={() => setWingFilter("all")}
              className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 font-semibold transition ${
                wingFilter === "all" ? "bg-indigo-500/25 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              All
            </button>
          </div>
        </div>

        {/* Recent Visits Strip */}
        {recentVisits.length > 0 && (
          <div className="mb-3 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-800/90 bg-slate-900/60 px-3 py-1.5">
            <span className="mr-1 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              <span>Recent:</span>
            </span>
            {recentVisits.map((v) => (
              <button
                key={v.factoryId}
                onClick={() => onLaunchFactory(v.factoryId, false, v.tab)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 text-left text-xs transition hover:border-sky-500/50 hover:bg-slate-900"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: v.accentColor }} />
                <span className="font-semibold text-white">{v.factoryName}</span>
                {v.tabLabel && <span className="text-[11px] text-slate-400">· {v.tabLabel}</span>}
              </button>
            ))}
          </div>
        )}

        {/* Dedicated Slim Pinned Guided Track Ribbon */}
        {activeTrack && (() => {
          const exploredCount = activeTrack.stops.filter((s) =>
            isTrackStopExplored(activeTrack.id, s.factoryId, discoveries, completedStopKeys)
          ).length;
          const nextStop =
            activeTrack.stops.find(
              (s) => !isTrackStopExplored(activeTrack.id, s.factoryId, discoveries, completedStopKeys)
            ) || activeTrack.stops[0];
          const nextFactoryName = factories.find((f) => f.id === nextStop.factoryId)?.name || nextStop.factoryId;
          const pct = activeTrack.stops.length > 0 ? Math.round((exploredCount / activeTrack.stops.length) * 100) : 0;

          return (
            <div
              data-hub-active-track={activeTrack.id}
              className="mb-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs"
              style={{
                borderColor: `${activeTrack.accent}48`,
                backgroundColor: `${activeTrack.accent}12`,
              }}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Route className="h-3.5 w-3.5 shrink-0" style={{ color: activeTrack.accent }} />
                <span
                  className="hidden md:inline shrink-0 text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: activeTrack.accent }}
                >
                  Active Track
                </span>
                <span className="truncate font-bold text-white">{activeTrack.title}</span>
                <div className="hidden sm:flex shrink-0 items-center gap-1.5">
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-800/90">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: activeTrack.accent }}
                    />
                  </div>
                  <span className="rounded-full border border-slate-700/80 bg-slate-950/90 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    {exploredCount}/{activeTrack.stops.length}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={openCurriculumMap}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-950/80 px-2 py-0.5 text-[11px] font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white whitespace-nowrap"
                >
                  <GitFork className="h-3 w-3" />
                  <span className="hidden sm:inline">View Track</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchFactory(nextStop.factoryId, false, nextStop.tab)}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-bold text-slate-950 transition hover:brightness-110 whitespace-nowrap"
                  style={{ backgroundColor: activeTrack.accent }}
                >
                  <span>Next: {nextFactoryName.split("&")[0].trim()}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTrackId(null)}
                  aria-label="Unpin Guided Track"
                  title="Unpin Guided Track"
                  className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })()}

        {statusMsg && (
          <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
            {statusMsg}
          </div>
        )}

        <div className="space-y-8">
          {/* Wing 1: Forge · Tools, Write/Teach & Applied Craft */}
          {(wingFilter === "forge" || wingFilter === "all") && allForge.length > 0 && forgeStudios.length > 0 && (
            <section className="space-y-3">
              <div className="flex min-h-[38px] flex-wrap items-center justify-start gap-x-4 gap-y-2">
                <div className="flex shrink-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-purple-500/35 bg-purple-500/15">
                    <ForgeWingEmblem className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-bold leading-none text-white">Forge</h2>
                  <span className="text-xs italic text-slate-400">build, test &amp; apply</span>
                </div>

                <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
                  {[
                    { id: "all" as ForgeCategoryFilter, label: `All Forge (${allForge.length})` },
                    ...FORGE_CATEGORY_GROUPS.map((g) => ({
                      id: g.id as ForgeCategoryFilter,
                      label: `${g.label} (${allForge.filter((f) => getForgeCategory(f.id) === g.id).length})`,
                    })),
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setForgeCategory(item.id)}
                      data-forge-filter={item.id}
                      className={`inline-flex h-7 items-center whitespace-nowrap rounded-lg px-2.5 font-semibold transition ${
                        forgeCategory === item.id
                          ? "bg-purple-500/25 text-purple-200"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {forgeStudios.map(renderCard)}
              </div>
            </section>
          )}

          {/* Wing 2: Press · Writing & Publishing */}
          {(wingFilter === "press" || wingFilter === "all") && allPress.length > 0 && pressStudios.length > 0 && (
            <section className="space-y-3" data-wing-section="press">
              <div className="flex min-h-[38px] flex-wrap items-center justify-start gap-x-4 gap-y-2">
                <div className="flex shrink-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/15">
                    <PressWingEmblem className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-bold leading-none text-white">Press</h2>
                  <span className="text-xs italic text-slate-400">write, grade &amp; publish</span>
                </div>
                <span className="hidden md:inline text-xs text-slate-500">
                  Inkwell essays &amp; Scoop editions
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pressStudios.map(renderCard)}
              </div>
            </section>
          )}

          {/* Wing 3: Missions · Frontier Deep Dives, Exams & Certs */}
          {(wingFilter === "missions" || wingFilter === "all") && allMissions.length > 0 && (
            <section className="space-y-5">
              <div className="flex min-h-[38px] flex-wrap items-center justify-start gap-x-4 gap-y-2">
                <div className="flex shrink-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/15">
                    <MissionsWingEmblem className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-bold leading-none text-white">Missions</h2>
                  <span className="text-xs italic text-slate-400">deep-dive frontiers &amp; exams</span>
                </div>

                <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
                  {MISSION_CATEGORY_GROUPS.map((g) => ({
                    id: g.id as MissionCategoryFilter,
                    label:
                      g.id === "deep-dives"
                        ? `${g.label} (${dossiers.length || 1})`
                        : `${g.label} (${allMissions.filter((f) => getMissionCategory(f.id) === g.id).length})`,
                  })).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setMissionCategory(item.id)}
                      data-missions-filter={item.id}
                      className={`inline-flex h-7 items-center whitespace-nowrap rounded-lg px-2.5 font-semibold transition ${
                        missionCategory === item.id
                          ? "bg-amber-500/25 text-amber-200"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Band 1 (Top): Frontier Deep Dives */}
              {(wingFilter === "all" || missionCategory === "deep-dives") &&
                (visibleDossiers.length > 0 || dossiers.length > 0) && (
                  <div className="rounded-2xl border border-cyan-500/25 bg-slate-900/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Target className="h-4 w-4 text-cyan-400" />
                        <h3 className="text-sm font-bold text-white">
                          Frontier Deep Dives ({visibleDossiers.length})
                        </h3>
                        <span className="hidden sm:inline text-xs text-slate-400">
                          · Living research dossiers with interactive visualizers &amp; 3-tier depth ladders
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {customDossierCount > 0 && (
                          <div className="inline-flex items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px]">
                            {(
                              [
                                ["all", `All (${filteredDossiers.length})`],
                                ["flagship", `Flagships (${flagshipDossierCount})`],
                                ["custom", `Custom (${customDossierCount})`],
                              ] as const
                            ).map(([scopeId, lbl]) => (
                              <button
                                key={scopeId}
                                type="button"
                                onClick={() => setDossierScope(scopeId)}
                                className={`rounded-lg px-2 py-1 font-semibold transition ${
                                  dossierScope === scopeId
                                    ? "bg-cyan-500/25 text-cyan-200"
                                    : "text-slate-400 hover:text-white"
                                }`}
                              >
                                {lbl}
                              </button>
                            ))}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => onLaunchFactory("deepdive", false, "brief")}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/45 hover:text-white"
                        >
                          <span>Open Studio</span>
                          <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onLaunchFactory("deepdive", false, "brief", "__new__")}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>+ Custom Deep Dive</span>
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {visibleDossiers.map((d) => (
                        <div
                          key={d.id}
                          data-dossier-card={d.slug}
                          className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 transition hover:border-cyan-500/45"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  d.is_builtin
                                    ? "border border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                                    : "border border-purple-500/40 bg-purple-500/15 text-purple-300"
                                }`}
                              >
                                {d.is_builtin ? "Flagship" : "Custom Brief"}
                              </span>
                              {d.visualizer_kind && (
                                <span className="text-[10px] font-medium text-amber-300">
                                  {VISUALIZER_TAG_LABELS[d.visualizer_kind] || "Live Lab"}
                                </span>
                              )}
                            </div>
                            <h4 className="mt-2 text-sm font-bold text-white">{d.title}</h4>
                            <p className="mt-1 text-xs leading-relaxed text-slate-400 line-clamp-2">
                              {d.tagline || d.subtitle}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center gap-2 pt-2 border-t border-slate-800/80">
                            <button
                              type="button"
                              onClick={() => onLaunchFactory("deepdive", false, "brief", d.slug)}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
                            >
                              <span>Open Dossier</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                            {d.visualizer_kind && (
                              <button
                                type="button"
                                onClick={() => onLaunchFactory("deepdive", false, "lab", d.slug)}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-500/45 hover:text-white"
                              >
                                Visualizer
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Offline/Standalone Fallback if dossier list wasn't fetched */}
              {(wingFilter === "all" || missionCategory === "deep-dives") &&
                dossiers.length === 0 &&
                deepDiveFactory &&
                missionStudios.some((f) => f.id === "deepdive") && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {renderCard(deepDiveFactory)}
                  </div>
                )}

              {/* Band 2: Exams & Certs (MCAT, CISSP, LSAT) */}
              {(wingFilter === "all" || missionCategory === "exams") && examMissionStudios.length > 0 && (
                <div className="space-y-3">
                  {wingFilter === "all" && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                        Exams &amp; Certs ({examMissionStudios.length})
                      </span>
                      <span className="text-xs text-slate-400">
                        Scored simulators with trap diagnostics, readiness radars &amp; Lore bridges
                      </span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {examMissionStudios.map(renderCard)}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Wing 2: Lore · Interactive Learning Factories */}
          {(wingFilter === "lore" || wingFilter === "all") && allLore.length > 0 && (
            <section className="space-y-3">
              <div className="flex min-h-[38px] flex-wrap items-center justify-start gap-x-4 gap-y-2">
                <div className="flex shrink-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15">
                    <LoreWingEmblem className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-bold leading-none text-white">Lore</h2>
                  <span className="text-xs italic text-slate-400">explore &amp; master core ideas</span>
                </div>

                <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
                  {[
                    { id: "all" as LoreDomainFilter, label: `All Lore (${allLore.length})` },
                    ...LORE_DOMAIN_GROUPS.map((g) => ({
                      id: g.id as LoreDomainFilter,
                      label: `${g.label} (${allLore.filter((f) => getLoreDomain(f.id) === g.id).length})`,
                    })),
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setLoreDomain(item.id)}
                      className={`inline-flex h-7 items-center whitespace-nowrap rounded-lg px-2.5 font-semibold transition ${
                        loreDomain === item.id
                          ? "bg-emerald-500/25 text-emerald-200"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {loreFactories.map(renderCard)}
              </div>
            </section>
          )}

          {filteredFactories.length === 0 && filteredDossiers.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-800 py-14 text-center text-sm text-slate-500">
              No studios found in this view.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
