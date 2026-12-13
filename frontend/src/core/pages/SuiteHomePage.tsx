import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Atom,
  BarChart3,
  Beaker,
  Bot,
  Boxes,
  Brain,
  Calculator,
  ChevronDown,
  Clock,
  Compass,
  Cpu,
  Database,
  Dna,
  Download,
  Feather,
  FileSearch,
  FileText,
  Flame,
  FlaskConical,
  Gamepad2,
  GitBranch,
  GitFork,
  GitMerge,
  Globe,
  Landmark,
  Lightbulb,
  MessageSquareQuote,
  MoreHorizontal,
  Music,
  Network,
  Orbit,
  PenTool,
  RefreshCw,
  Route,
  Scale,
  Search,
  Server,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Upload,
  Waypoints,
  X,
  Zap,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../api";
import { CogWorksBrandEmblem, LoreWingEmblem, WieldWingEmblem } from "../components/CogWorksArt";
import { useServerControl } from "../components/ServerControlModal";
import {
  getActiveTrackId,
  getCompletedStopKeys,
  GUIDED_TRACKS,
  isTrackStopExplored,
  setActiveTrackId,
} from "../learningTracks";
import { ThemeSwitcherPill } from "../ThemeContext";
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
import type { FactoryInfo, SuiteInfoResponse } from "../types";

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
  return <PenTool className={className} />;
}

type WingFilter = HubWingFilter;
type LoreDomainFilter = HubDomainFilter;
type WieldCategoryFilter = "all" | "research" | "solve" | "craft";

const PINNED_WIELD_KEY = "cogworks_pinned_wield_v1";
const WIELD_DISPLAY_ORDER = ["deepdive", "distiller", "mathlab", "decision", "feynman", "inkwell", "cissp"];

function getWieldCategory(id: string): Exclude<WieldCategoryFilter, "all"> {
  if (id === "deepdive" || id === "distiller") return "research";
  if (id === "mathlab" || id === "decision") return "solve";
  return "craft";
}

function loadPinnedWieldIds(): string[] {
  try {
    const raw = window.localStorage.getItem(PINNED_WIELD_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function getLoreDomain(id: string): Exclude<LoreDomainFilter, "all"> {
  if (id === "algebra" || id === "calculus" || id === "linalg" || id === "probstats") return "math";
  if (id === "algorithms" || id === "systems" || id === "networking" || id === "cyber") return "cs-cyber";
  if (id === "ml" || id === "llm" || id === "agents") return "ai-stack";
  if (id === "gamedesign" || id === "gameeng") return "game-dev";
  if (id === "physics" || id === "astro" || id === "quantum") return "physics-space";
  if (id === "genchem" || id === "orgo" || id === "cellbio" || id === "biochem" || id === "culinary") return "chemistry";
  if (id === "logic" || id === "cogpsych" || id === "religion") return "philosophy-mind";
  if (id === "economics" || id === "geopolitics" || id === "rhetoric" || id === "music") return "society-arts";
  return "math";
}

export function SuiteHomePage({
  onLaunchFactory,
  onOpenAiSettings,
}: {
  onLaunchFactory: (factoryId: string, startTour?: boolean, initialTab?: string, initialDemo?: string) => void;
  onOpenAiSettings: () => void;
}) {
  const { openServerControl } = useServerControl();
  const { openQuickJump, openDailySpark, openCurriculumMap, openConceptBridges, sparkStreak, recentVisits } = useNavigation();
  const [info, setInfo] = useState<SuiteInfoResponse | null>(null);
  const [query, setQuery] = useState("");
  const [wingFilter, setWingFilter] = useState<WingFilter>(() => readHubFilter().wing);
  const [loreDomain, setLoreDomain] = useState<LoreDomainFilter>(() => readHubFilter().domain);
  const [wieldCategory, setWieldCategory] = useState<WieldCategoryFilter>("all");
  const [pinnedWieldIds, setPinnedWieldIds] = useState<string[]>(loadPinnedWieldIds);
  const [activeTrackId, setActiveTrackIdState] = useState<string | null>(() => getActiveTrackId());
  const [completedStopKeys, setCompletedStopKeys] = useState<string[]>(() => getCompletedStopKeys());
  const [discoveries, setDiscoveries] = useState<FamilyDiscovery[]>(() => getDiscoveries());
  const [statusMsg, setStatusMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [dataMenuOpen, setDataMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [openCardMenuId, setOpenCardMenuId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest("[data-hub-menu]")) {
        setDataMenuOpen(false);
        setConfirmReset(false);
        setOpenCardMenuId(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDataMenuOpen(false);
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

  const getWing = (f: FactoryInfo): "lore" | "wield" =>
    f.wing ||
    (f.id === "inkwell" || f.id === "cissp" || f.id === "deepdive" || f.id === "distiller" || f.id === "decision" || f.id === "mathlab" || f.id === "feynman"
      ? "wield"
      : "lore");

  const togglePinWield = (id: string) => {
    setPinnedWieldIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        window.localStorage.setItem(PINNED_WIELD_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const filteredFactories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return factories.filter((f) => {
      const wing = getWing(f);
      if (wingFilter !== "all" && wing !== wingFilter) return false;
      if (wing === "wield" && wieldCategory !== "all" && getWieldCategory(f.id) !== wieldCategory) return false;
      if (wing === "lore" && loreDomain !== "all" && getLoreDomain(f.id) !== loreDomain) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.domain.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [factories, query, wingFilter, loreDomain, wieldCategory]);

  const loreFactories = filteredFactories.filter((f) => getWing(f) === "lore");
  const wieldStudios = useMemo(() => {
    const list = filteredFactories.filter((f) => getWing(f) === "wield");
    return [...list].sort((a, b) => {
      const aPin = pinnedWieldIds.includes(a.id) ? 0 : 1;
      const bPin = pinnedWieldIds.includes(b.id) ? 0 : 1;
      if (aPin !== bPin) return aPin - bPin;
      if (aPin === 0) return pinnedWieldIds.indexOf(a.id) - pinnedWieldIds.indexOf(b.id);
      const aOrd = WIELD_DISPLAY_ORDER.indexOf(a.id);
      const bOrd = WIELD_DISPLAY_ORDER.indexOf(b.id);
      return (aOrd === -1 ? 99 : aOrd) - (bOrd === -1 ? 99 : bOrd);
    });
  }, [filteredFactories, pinnedWieldIds]);

  const allLore = factories.filter((f) => getWing(f) === "lore");
  const allWield = factories.filter((f) => getWing(f) === "wield");
  const researchCount = allWield.filter((f) => getWieldCategory(f.id) === "research").length;
  const solveCount = allWield.filter((f) => getWieldCategory(f.id) === "solve").length;
  const craftCount = allWield.filter((f) => getWieldCategory(f.id) === "craft").length;
  const mathCount = allLore.filter((f) => getLoreDomain(f.id) === "math").length;
  const csCyberCount = allLore.filter((f) => getLoreDomain(f.id) === "cs-cyber").length;
  const aiStackCount = allLore.filter((f) => getLoreDomain(f.id) === "ai-stack").length;
  const gameDevCount = allLore.filter((f) => getLoreDomain(f.id) === "game-dev").length;
  const physSpaceCount = allLore.filter((f) => getLoreDomain(f.id) === "physics-space").length;
  const chemCount = allLore.filter((f) => getLoreDomain(f.id) === "chemistry").length;
  const philMindCount = allLore.filter((f) => getLoreDomain(f.id) === "philosophy-mind").length;
  const societyArtsCount = allLore.filter((f) => getLoreDomain(f.id) === "society-arts").length;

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
      setDataMenuOpen(false);
      setConfirmReset(false);
    } finally {
      setBusy(false);
    }
  };

  const renderCard = (factory: FactoryInfo) => {
    const active = factory.status === "active";
    const isWield = getWing(factory) === "wield";
    const loreCuriosity = !isWield ? LORE_FACTORY_CURIOSITY[factory.id] : undefined;
    const factoryExploredCount = !isWield ? getFactoryDiscoveryCount(factory.id, discoveries) : 0;

    return (
      <div
        key={factory.id}
        data-wield-card={isWield ? factory.id : undefined}
        className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
          !active
            ? "border-slate-800/80 bg-slate-900/45 opacity-85"
            : isWield
            ? "border-purple-500/35 bg-gradient-to-br from-slate-900 via-slate-900 to-purple-950/20 shadow-lg"
            : "border-emerald-500/35 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/20 shadow-lg"
        }`}
      >
        <div>
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  borderColor: `${factory.accent_color}55`,
                  backgroundColor: `${factory.accent_color}18`,
                  color: factory.accent_color,
                }}
              >
                <FactoryIcon icon={factory.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {factory.domain}
                </div>
                <h3 className="text-xl font-bold leading-snug text-white">{factory.name}</h3>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {isWield && active && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePinWield(factory.id);
                  }}
                  data-wield-pin={factory.id}
                  title={pinnedWieldIds.includes(factory.id) ? "Unpin studio" : "Pin studio to top-left"}
                  className={`rounded-lg border p-1 transition ${
                    pinnedWieldIds.includes(factory.id)
                      ? "border-amber-400/60 bg-amber-500/20 text-amber-300"
                      : "border-slate-800 bg-slate-950/70 text-slate-500 hover:border-slate-700 hover:text-amber-200"
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${pinnedWieldIds.includes(factory.id) ? "fill-amber-400" : ""}`} />
                </button>
              )}
              <span
                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                  !active
                    ? "border border-slate-700 bg-slate-800 text-slate-400"
                    : isWield
                    ? "border border-purple-500/40 bg-purple-500/15 text-purple-300"
                    : "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                }`}
              >
                {!active ? "Roadmap" : isWield ? "Wield · Studio" : "Lore · Active"}
              </span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-300">{factory.description}</p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {factory.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>

          <ul className="mt-4 space-y-1.5 text-xs text-slate-400">
            {factory.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: factory.accent_color }} />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          {active && (
            isWield && factory.metrics ? (
              factory.id === "cissp" ? (
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">Readiness</div>
                    <div className="text-sm font-bold text-amber-300">
                      {Number(factory.metrics.readiness_score ?? 0) > 0
                        ? `${factory.metrics.readiness_score}/1000`
                        : "Ready"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">CAT Exams</div>
                    <div className="text-sm font-bold text-cyan-300">{factory.metrics.cat_sessions ?? 0}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">Answered</div>
                    <div className="text-sm font-bold text-purple-300">{factory.metrics.questions_answered ?? 0}</div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">Graded</div>
                    <div className="text-sm font-bold text-white">{factory.metrics.submissions ?? 0}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">Assignments</div>
                    <div className="text-sm font-bold text-cyan-300">{factory.metrics.assignments ?? 0}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">
                      {Number(factory.metrics.ai_flagged ?? 0) > 0 ? "Rubrics · AI Flags" : "Rubrics"}
                    </div>
                    <div className="text-sm font-bold text-purple-300">
                      {factory.metrics.rubrics ?? 0}
                      {Number(factory.metrics.ai_flagged ?? 0) > 0 && (
                        <span className="ml-1.5 text-xs font-semibold text-amber-300">
                          ({factory.metrics.ai_flagged}⚠)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            ) : loreCuriosity ? (
              <div className="mt-4 rounded-xl border border-slate-800/90 bg-slate-950/75 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    <Sparkles className="h-3 w-3" />
                    Why It&apos;s Awesome
                  </span>
                  {factoryExploredCount > 0 && (
                    <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                      ✨ {factoryExploredCount} explored
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{loreCuriosity.whyItMatters}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Powers:</span>
                  {loreCuriosity.powers.map((p) => (
                    <span key={p} className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
          {active ? (
            <>
              <button
                onClick={() => onLaunchFactory(factory.id, false)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
                  isWield
                    ? "bg-purple-500 text-white hover:bg-purple-400"
                    : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                }`}
              >
                {isWield ? "Open Studio" : "Explore Lore"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {!isWield && loreCuriosity && (
                <button
                  onClick={() =>
                    onLaunchFactory(
                      factory.id,
                      false,
                      loreCuriosity.featuredToy.tab,
                      loreCuriosity.featuredToy.demoId
                    )
                  }
                  title={loreCuriosity.featuredToy.teaser}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition hover:brightness-110"
                  style={{
                    borderColor: `${factory.accent_color}55`,
                    backgroundColor: `${factory.accent_color}18`,
                    color: factory.accent_color,
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {loreCuriosity.featuredToy.label}
                </button>
              )}

              <div className="relative ml-auto" data-hub-menu>
                <button
                  onClick={() => setOpenCardMenuId((cur) => (cur === factory.id ? null : factory.id))}
                  title="Guided Tour, Playbook & Portable HTML"
                  aria-label={`More actions for ${factory.name}`}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:border-slate-500 hover:text-white"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>

                {openCardMenuId === factory.id && (
                  <div className="absolute right-0 bottom-11 w-52 rounded-2xl border border-slate-700 bg-[#0c1220] p-1.5 shadow-2xl z-40 space-y-0.5 text-xs">
                    <button
                      onClick={() => {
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
                        onClick={() => setOpenCardMenuId(null)}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
                      >
                        <FileText className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Printable Playbook</span>
                      </a>
                    )}
                    {!IS_STANDALONE && factory.has_portable && (
                      <a
                        href={`/api/suite/portable?app_id=${factory.id}`}
                        onClick={() => setOpenCardMenuId(null)}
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
              Next Lore factory: ready to plug into CogWorks core SRS, Labs &amp; Socratic Tutor engine.
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#090d16] text-slate-100">
      <div className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="flex items-center gap-3.5">
            <CogWorksBrandEmblem className="h-12 w-12" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">CogWorks</h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                  v{info?.suite.version || "2.6.0"} {IS_STANDALONE ? "• Offline" : "• Studio"}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setWingFilter((cur) => (cur === "wield" ? "all" : "wield"))}
                  className={`inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold leading-none transition ${
                    wingFilter === "wield"
                      ? "border-purple-400/60 bg-purple-500/15 text-purple-200"
                      : "border-slate-800 bg-slate-900/75 text-slate-300 hover:border-purple-500/40"
                  }`}
                >
                  <WieldWingEmblem className="h-3.5 w-3.5 shrink-0" />
                  <span>Wield · {allWield.length}</span>
                </button>
                <button
                  onClick={() => setWingFilter((cur) => (cur === "lore" ? "all" : "lore"))}
                  className={`inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold leading-none transition ${
                    wingFilter === "lore"
                      ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                      : "border-slate-800 bg-slate-900/75 text-slate-300 hover:border-emerald-500/40"
                  }`}
                >
                  <LoreWingEmblem className="h-3.5 w-3.5 shrink-0" />
                  <span>Lore · {allLore.length}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ThemeSwitcherPill />
            <button
              onClick={openCurriculumMap}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 px-3.5 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/60 hover:text-white"
              title="Open interactive prerequisite & AI University learning path map"
            >
              <GitFork className="h-4 w-4 text-cyan-400" />
              <span>Learning Map</span>
            </button>

            <button
              onClick={() => openConceptBridges()}
              data-hub-concept-bridges="true"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-purple-500/35 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 px-3.5 text-xs font-semibold text-purple-200 transition hover:border-purple-400/60 hover:text-white"
              title="Explore Concept Bridges across any two CogWorks factories"
            >
              <Waypoints className="h-4 w-4 text-purple-300" />
              <span>Concept Bridges</span>
            </button>

            <button
              onClick={openDailySpark}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-amber-500/35 bg-gradient-to-r from-amber-500/10 to-purple-500/10 px-3.5 text-xs font-semibold text-amber-200 transition hover:border-amber-400/60 hover:text-white"
              title="Open Daily Spark quote & 10-second Quick Cog challenge"
            >
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>Daily Spark</span>
              {sparkStreak.current > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded-md border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-amber-300">
                  <Flame className="h-3 w-3" />
                  {sparkStreak.current}
                </span>
              )}
            </button>

            <button
              onClick={openQuickJump}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-medium text-slate-200 hover:border-sky-500/50 hover:text-white"
              title="Search across all apps, toys & Codex chapters (Ctrl+K)"
            >
              <Search className="h-4 w-4 text-sky-400" />
              <span>Search</span>
              <kbd className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] leading-none text-slate-400">
                Ctrl K
              </kbd>
            </button>

            <button
              onClick={onOpenAiSettings}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <Cpu className="h-4 w-4 text-indigo-400" />
              AI Settings
            </button>

            {!IS_STANDALONE && (
              <button
                onClick={openServerControl}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-medium text-slate-200 hover:border-emerald-500/45 hover:bg-slate-800"
              >
                <Server className="h-4 w-4 text-emerald-400" />
                Server
              </button>
            )}

            <div className="relative" data-hub-menu>
              <button
                onClick={() => {
                  setDataMenuOpen((v) => !v);
                  setConfirmReset(false);
                }}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition ${
                  dataMenuOpen
                    ? "border-indigo-400 bg-slate-800 text-white"
                    : "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
                }`}
              >
                <Database className="h-4 w-4 text-cyan-400" />
                <span>Data &amp; Backups</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-75" />
              </button>

              {dataMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-700 bg-[#0c1220] p-1.5 shadow-2xl z-50 space-y-0.5 text-xs">
                  {!IS_STANDALONE && (
                    <a
                      href="/api/suite/portable?app_id=suite"
                      onClick={() => setDataMenuOpen(false)}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-indigo-200 hover:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5 text-indigo-400" />
                      <span>Export Suite HTML</span>
                    </a>
                  )}
                  <button
                    onClick={() => {
                      setDataMenuOpen(false);
                      handleExportSnapshot();
                    }}
                    disabled={busy}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Save JSON Snapshot</span>
                  </button>
                  <button
                    onClick={() => {
                      setDataMenuOpen(false);
                      fileRef.current?.click();
                    }}
                    disabled={busy}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-200 hover:bg-slate-800"
                  >
                    <Upload className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Restore JSON Snapshot</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
                  <button
                    onClick={handleReset}
                    disabled={busy}
                    className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left transition ${
                      confirmReset
                        ? "bg-rose-500/25 font-bold text-rose-100"
                        : "text-rose-300 hover:bg-rose-500/15"
                    }`}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{confirmReset ? "Click Again to Confirm Reset" : "Reset Progress"}</span>
                  </button>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept=".json" onChange={handleImportSnapshot} className="hidden" />
          </div>
        </div>

        {/* Continue Where You Left Off + Pinned Guided Track */}
        {(recentVisits.length > 0 || activeTrack) && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/60 px-4 py-3">
            {recentVisits.length > 0 && (
              <div className="min-w-0 space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-sky-400" />
                  <span>Continue Where You Left Off</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentVisits.map((v) => (
                    <button
                      key={v.factoryId}
                      onClick={() => onLaunchFactory(v.factoryId, false, v.tab)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-1.5 text-left text-xs transition hover:border-sky-500/50 hover:bg-slate-900"
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: v.accentColor }} />
                      <span className="font-semibold text-white">{v.factoryName}</span>
                      {v.tabLabel && <span className="text-[11px] text-slate-400">· {v.tabLabel}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTrack && (() => {
              const exploredCount = activeTrack.stops.filter((s) =>
                isTrackStopExplored(activeTrack.id, s.factoryId, discoveries, completedStopKeys)
              ).length;
              const nextStop =
                activeTrack.stops.find(
                  (s) => !isTrackStopExplored(activeTrack.id, s.factoryId, discoveries, completedStopKeys)
                ) || activeTrack.stops[0];
              const nextFactoryName = factories.find((f) => f.id === nextStop.factoryId)?.name || nextStop.factoryId;

              return (
                <div
                  data-hub-active-track={activeTrack.id}
                  className="flex flex-wrap items-center gap-2.5 rounded-xl border border-indigo-500/35 bg-slate-950/85 px-3 py-2 text-xs"
                >
                  <Route className="h-3.5 w-3.5 shrink-0" style={{ color: activeTrack.accent }} />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-white">{activeTrack.title}</span>
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      {exploredCount}/{activeTrack.stops.length} explored
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchFactory(nextStop.factoryId, false, nextStop.tab)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold text-slate-950 transition hover:brightness-110"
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
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })()}
          </div>
        )}

        {/* Search + Wing Filter Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter Wield & Lore cards..."
                className="h-9 w-full rounded-xl border border-slate-800 bg-slate-900 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="inline-flex h-9 items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
              <button
                onClick={() => setWingFilter("wield")}
                className={`inline-flex h-7 items-center whitespace-nowrap rounded-lg px-3 font-semibold transition ${
                  wingFilter === "wield" ? "bg-purple-500/25 text-purple-200" : "text-slate-400 hover:text-white"
                }`}
              >
                Wield · Do ({allWield.length})
              </button>
              <button
                onClick={() => setWingFilter("lore")}
                className={`inline-flex h-7 items-center whitespace-nowrap rounded-lg px-3 font-semibold transition ${
                  wingFilter === "lore" ? "bg-emerald-500/25 text-emerald-200" : "text-slate-400 hover:text-white"
                }`}
              >
                Lore · Learn ({allLore.length})
              </button>
              <button
                onClick={() => setWingFilter("all")}
                className={`inline-flex h-7 items-center whitespace-nowrap rounded-lg px-3 font-semibold transition ${
                  wingFilter === "all" ? "bg-indigo-500/25 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                All ({factories.length})
              </button>
            </div>
          </div>
        </div>

        {statusMsg && (
          <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
            {statusMsg}
          </div>
        )}

        <div className="space-y-8">
          {/* Wing 1: Wield · Applied Studios */}
          {(wingFilter === "wield" || wingFilter === "all") && allWield.length > 0 && wieldStudios.length > 0 && (
            <section className="space-y-3">
              <div className="flex min-h-[38px] flex-wrap items-center justify-start gap-x-4 gap-y-2">
                <div className="flex shrink-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-purple-500/35 bg-purple-500/15">
                    <WieldWingEmblem className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-bold leading-none text-white">Wield · Applied Studios</h2>
                </div>

                <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
                  {([
                    { id: "all", label: `All Wield (${allWield.length})` },
                    { id: "research", label: `Research (${researchCount})` },
                    { id: "solve", label: `Solve & Decide (${solveCount})` },
                    { id: "craft", label: `Craft & Mastery (${craftCount})` },
                  ] as const).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setWieldCategory(item.id)}
                      data-wield-filter={item.id}
                      className={`inline-flex h-7 items-center whitespace-nowrap rounded-lg px-2.5 font-semibold transition ${
                        wieldCategory === item.id
                          ? "bg-purple-500/25 text-purple-200"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {wieldStudios.map(renderCard)}
              </div>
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
                  <h2 className="text-base font-bold leading-none text-white">Lore · Knowledge Factories</h2>
                </div>

                <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
                  {([
                    { id: "all", label: `All Lore (${allLore.length})` },
                    { id: "math", label: `Math (${mathCount})` },
                    { id: "cs-cyber", label: `CS & Cyber (${csCyberCount})` },
                    { id: "ai-stack", label: `AI Stack (${aiStackCount})` },
                    { id: "game-dev", label: `Game Dev (${gameDevCount})` },
                    { id: "physics-space", label: `Physics & Space (${physSpaceCount})` },
                    { id: "chemistry", label: `Chem & Bio (${chemCount})` },
                    { id: "philosophy-mind", label: `Philosophy & Mind (${philMindCount})` },
                    { id: "society-arts", label: `Society & Arts (${societyArtsCount})` },
                  ] as const).map((item) => (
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

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {loreFactories.map(renderCard)}
              </div>
            </section>
          )}

          {filteredFactories.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-800 py-14 text-center text-sm text-slate-500">
              No Lore factories or Wield studios match "{query}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
