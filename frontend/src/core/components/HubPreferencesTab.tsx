import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Download,
  ExternalLink,
  HardDrive,
  History,
  Layers,
  Lightbulb,
  Loader2,
  Palette,
  RefreshCw,
  Search,
  Send,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../api";
import { useGlassSurface, MAX_GLASS_OPACITY, MIN_GLASS_OPACITY } from "../glassSurface";
import { useLearningMode, type ShowMePace, type SimSpeed } from "../LearningModeContext";
import { flushOfflineReviewQueue, getPinnedOfflineStudios, getQueuedOfflineReviews } from "../offlineTravel";
import { clearTrackProgress, getActiveTrackId, getCompletedStopKeys } from "../learningTracks";
import { clearDiscoveries, type FamilyDiscovery } from "../loreCuriosity";
import {
  getDefaultHubWing,
  setDefaultHubWing,
  useNavigation,
  type DefaultHubWing,
} from "../navigation";
import { COGWORKS_THEMES, useTheme, type CogWorksThemeId } from "../ThemeContext";
import type {
  AiStatusResponse,
  FactoryInfo,
  HistoryCleanCategory,
  HistoryCleanResponse,
  HistorySummaryResponse,
  SrsSettings,
} from "../types";
import { clearSparkStreak } from "./DailySparkBanner";
import { useServerControl } from "./ServerControlModal";
import { subTabClass } from "./StudioTabs";

type PrefsSubTab = "appearance" | "history" | "clean";
type BrowserCleanKey = "recent_visits" | "discoveries" | "spark_streak" | "track_progress";
type TimelineFilter = "all" | "visits" | "athena" | "srs" | "lab" | "drill" | "exam" | "note";

interface HubPreferencesTabProps {
  factories: FactoryInfo[];
  discoveries: FamilyDiscovery[];
  onDiscoveriesCleared: () => void;
  onLaunchFactory: (factoryId: string, startTour?: boolean, initialTab?: string) => void;
  onOpenAiSettings: () => void;
  onRefreshSuite: () => Promise<void>;
  onStatusMessage: (msg: string) => void;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatRelativeTime(iso: string): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(ts).toLocaleDateString();
}

const DEFAULT_WING_OPTIONS: { id: DefaultHubWing; label: string; desc: string }[] = [
  { id: "lore", label: "Lore", desc: "64 learning studios" },
  { id: "forge", label: "Forge", desc: "4 workbenches" },
  { id: "press", label: "Press", desc: "Inkwell & Scoop" },
  { id: "missions", label: "Missions", desc: "Deep dives & exams" },
];

const BROWSER_CATEGORY_META: {
  key: BrowserCleanKey;
  label: string;
  desc: string;
}[] = [
  {
    key: "recent_visits",
    label: "Recent Visits",
    desc: "Clears the Hub RECENT strip and stored studio visit log.",
  },
  {
    key: "discoveries",
    label: "Discovery Badges",
    desc: "Resets explored unit/lab curiosity indicators across Lore.",
  },
  {
    key: "spark_streak",
    label: "Daily Spark Streak",
    desc: "Resets your local current & best Daily Spark streak counter.",
  },
  {
    key: "track_progress",
    label: "Guided Track Progress",
    desc: "Clears active pinned learning track and manual stop checkmarks.",
  },
];

const STUDY_CATEGORY_META: {
  key: HistoryCleanCategory;
  label: string;
  desc: string;
}[] = [
  {
    key: "athena_messages",
    label: "Athena Chat Turns",
    desc: "Ephemeral coach messages (Saved Discussions are protected).",
  },
  {
    key: "srs_progress",
    label: "SRS Review Progress",
    desc: "Deletes review history & resets SM-2 card mastery (with All-time).",
  },
  {
    key: "lab_progress",
    label: "Lab Checkmarks",
    desc: "Clears completed Guided Lab step checkmarks.",
  },
  {
    key: "drill_attempts",
    label: "Drill Attempts",
    desc: "Clears quiz, rubric & spectroscopy attempt history.",
  },
  {
    key: "exam_attempts",
    label: "Exam Attempts",
    desc: "Clears MCAT, CISSP, LSAT & Chem Qual practice sessions.",
  },
];

const PROTECTED_CATEGORY_META: {
  key: HistoryCleanCategory;
  label: string;
  desc: string;
}[] = [
  {
    key: "saved_discussions",
    label: "Saved Athena Discussions",
    desc: "Explicitly bookmarked coach conversations.",
  },
  {
    key: "codex_notes",
    label: "Living Codex Notes",
    desc: "Saved deep-dive & Athena notes attached to Codex units.",
  },
  {
    key: "custom_deep_dives",
    label: "Custom Deep Dives",
    desc: "User-created dossiers (built-in dossiers stay protected).",
  },
  {
    key: "forge_items",
    label: "Forge Workspaces",
    desc: "Non-builtin Decision cases, Distiller briefs, Feynman & MathLab items.",
  },
  {
    key: "press_items",
    label: "Press Submissions & Issues",
    desc: "Inkwell essays/assignments/custom rubrics & non-builtin Scoop issues.",
  },
  {
    key: "videos",
    label: "Studio Videos",
    desc: "Pinned YouTube lectures, explainers & generated Omni clips.",
  },
];

export function HubPreferencesTab({
  factories,
  discoveries,
  onDiscoveriesCleared,
  onLaunchFactory,
  onOpenAiSettings,
  onRefreshSuite,
  onStatusMessage,
}: HubPreferencesTabProps) {
  const { themeId, theme, setThemeId } = useTheme();
  const glass = useGlassSurface();
  const {
    learningMode,
    setLearningMode,
    conceptHints,
    setConceptHints,
    showMePace,
    setShowMePace,
    simSpeed,
    setSimSpeed,
  } = useLearningMode();
  const { recentVisits, clearVisits, removeVisit, sparkStreak } = useNavigation();
  const { openServerControl } = useServerControl();

  const [subTab, setSubTab] = useState<PrefsSubTab>("appearance");
  const [defaultWing, setDefaultWing] = useState<DefaultHubWing>(() => getDefaultHubWing());
  const [summary, setSummary] = useState<HistorySummaryResponse | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);
  const [srsSettings, setSrsSettings] = useState<SrsSettings>({ scheduler: "fsrs", desired_retention: 0.9 });
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>("all");
  const [timelineQuery, setTimelineQuery] = useState("");
  const [timelineRange, setTimelineRange] = useState<"all" | "1d" | "7d" | "30d">("all");
  const [exportBanner, setExportBanner] = useState<{ destination: "scoop" | "inkwell"; title: string } | null>(null);
  const [itemBusyId, setItemBusyId] = useState<string | null>(null);

  // Cleaning controls
  const [cleanScope, setCleanScope] = useState<"all" | "wing" | "factory">("all");
  const [cleanWing, setCleanWing] = useState<DefaultHubWing>("lore");
  const [cleanFactoryId, setCleanFactoryId] = useState<string>(() => factories[0]?.id || "orgo");
  const [olderThanDays, setOlderThanDays] = useState<number>(0);
  const [selectedBrowserCats, setSelectedBrowserCats] = useState<BrowserCleanKey[]>([]);
  const [selectedSqlCats, setSelectedSqlCats] = useState<HistoryCleanCategory[]>([]);
  const [snapshotBeforeClean, setSnapshotBeforeClean] = useState(true);
  const [compactAfterClean, setCompactAfterClean] = useState(true);
  const [dryRunPreview, setDryRunPreview] = useState<HistoryCleanResponse | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [confirmClean, setConfirmClean] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const loadSummary = useCallback(async () => {
    setLoadingSummary(true);
    try {
      const data = await cogworksApi.getHistorySummary(60);
      setSummary(data);
    } catch (err) {
      onStatusMessage(`Could not load history summary: ${(err as Error).message}`);
    } finally {
      setLoadingSummary(false);
    }
  }, [onStatusMessage]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    cogworksApi
      .getAiStatus()
      .then(setAiStatus)
      .catch(() => {});
    cogworksApi
      .getSrsSettings()
      .then(setSrsSettings)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (factories.length > 0 && !factories.some((f) => f.id === cleanFactoryId)) {
      setCleanFactoryId(factories[0].id);
    }
  }, [factories, cleanFactoryId]);

  useEffect(() => {
    setConfirmClean(false);
  }, [cleanScope, cleanWing, cleanFactoryId, olderThanDays, selectedBrowserCats, selectedSqlCats]);

  useEffect(() => {
    if (selectedSqlCats.length === 0) {
      setDryRunPreview(null);
      return;
    }
    let cancelled = false;
    setPreviewLoading(true);
    cogworksApi
      .cleanHistory({
        scope: cleanScope,
        wing: cleanScope === "wing" ? cleanWing : undefined,
        factory_id: cleanScope === "factory" ? cleanFactoryId : undefined,
        categories: selectedSqlCats,
        older_than_days: olderThanDays > 0 ? olderThanDays : undefined,
        dry_run: true,
      })
      .then((res) => {
        if (!cancelled) setDryRunPreview(res);
      })
      .catch(() => {
        if (!cancelled) setDryRunPreview(null);
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cleanScope, cleanWing, cleanFactoryId, olderThanDays, selectedSqlCats]);

  const sortedFactories = useMemo(
    () => [...factories].sort((a, b) => a.name.localeCompare(b.name)),
    [factories]
  );

  const trackStopCount = getCompletedStopKeys().length + (getActiveTrackId() ? 1 : 0);

  const browserCounts: Record<BrowserCleanKey, number> = useMemo(
    () => ({
      recent_visits: recentVisits.length,
      discoveries: discoveries.length,
      spark_streak: sparkStreak.current > 0 || sparkStreak.best > 0 ? 1 : 0,
      track_progress: trackStopCount,
    }),
    [recentVisits.length, discoveries.length, sparkStreak.current, sparkStreak.best, trackStopCount]
  );

  const sqlBucketCount = useMemo(() => {
    const b = summary?.buckets;
    if (!b) return {} as Record<HistoryCleanCategory, number>;
    return {
      athena_messages: b.athena_messages,
      srs_progress: b.srs_reviews + b.srs_reviewed_cards,
      lab_progress: b.lab_progress,
      drill_attempts: b.drill_attempts,
      exam_attempts: b.exam_attempts,
      saved_discussions: b.saved_discussions,
      codex_notes: b.codex_notes,
      custom_deep_dives: b.custom_deep_dives,
      forge_items: b.forge_items,
      press_items: b.press_items,
      videos: b.videos,
    };
  }, [summary]);

  const totalHistoryEvents = useMemo(() => {
    const b = summary?.buckets;
    if (!b) return recentVisits.length;
    return (
      b.srs_reviews +
      b.lab_progress +
      b.drill_attempts +
      b.exam_attempts +
      b.athena_messages +
      recentVisits.length
    );
  }, [summary, recentVisits.length]);

  const totalProtectedWork = useMemo(() => {
    const b = summary?.buckets;
    if (!b) return 0;
    return b.saved_discussions + b.codex_notes + b.custom_deep_dives + b.forge_items + b.press_items + b.videos;
  }, [summary]);

  const selectedBrowserTotal = useMemo(
    () => selectedBrowserCats.reduce((acc, k) => acc + (browserCounts[k] || 0), 0),
    [selectedBrowserCats, browserCounts]
  );

  const mergedTimeline = useMemo(() => {
    const items: {
      id: string;
      kind: TimelineFilter;
      recordType?: string;
      recordId?: string;
      exportable?: boolean;
      factoryId: string;
      factoryName: string;
      title: string;
      subtitle: string;
      timestamp: string;
      tab?: string;
    }[] = [];

    for (const v of recentVisits) {
      items.push({
        id: `visit-${v.factoryId}`,
        kind: "visits",
        factoryId: v.factoryId,
        factoryName: v.factoryName,
        title: `Visited ${v.factoryName}`,
        subtitle: v.tabLabel ? `Tab: ${v.tabLabel}` : `${v.wing} studio`,
        timestamp: v.visitedAt,
        tab: v.tab,
      });
    }

    for (const t of summary?.timeline || []) {
      items.push({
        id: t.id,
        kind: t.kind,
        recordType: t.record_type,
        recordId: t.record_id,
        exportable: t.exportable,
        factoryId: t.factory_id,
        factoryName: t.factory_name,
        title: t.title,
        subtitle: t.subtitle,
        timestamp: t.timestamp,
      });
    }

    const q = timelineQuery.trim().toLowerCase();
    const nowMs = Date.now();
    const cutoffMs =
      timelineRange === "1d"
        ? nowMs - 86_400_000
        : timelineRange === "7d"
        ? nowMs - 7 * 86_400_000
        : timelineRange === "30d"
        ? nowMs - 30 * 86_400_000
        : 0;

    const filtered = items.filter((item) => {
      if (timelineFilter !== "all" && item.kind !== timelineFilter) return false;
      if (cutoffMs > 0) {
        const ts = Date.parse(item.timestamp);
        if (!Number.isFinite(ts) || ts < cutoffMs) return false;
      }
      if (q) {
        const hay = `${item.title} ${item.subtitle} ${item.factoryName} ${item.kind}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    filtered.sort((a, b) => (Date.parse(b.timestamp) || 0) - (Date.parse(a.timestamp) || 0));
    return filtered.slice(0, 80);
  }, [recentVisits, summary, timelineFilter, timelineQuery, timelineRange]);

  const handleDeleteTimelineItem = async (itemId: string, recordType: string, recordId: string) => {
    setItemBusyId(itemId);
    try {
      await cogworksApi.deleteHistoryItem(recordType, recordId);
      await Promise.all([loadSummary(), onRefreshSuite()]);
      onStatusMessage("Removed item from history.");
    } catch (err) {
      onStatusMessage(`Could not delete item: ${(err as Error).message}`);
    } finally {
      setItemBusyId(null);
    }
  };

  const handleExportTimelineItem = async (
    itemId: string,
    recordType: string,
    recordId: string,
    destination: "scoop" | "inkwell"
  ) => {
    if (recordType !== "codex_note" && recordType !== "saved_discussion") return;
    const numericId = Number(recordId);
    if (!Number.isFinite(numericId) || numericId <= 0) return;
    setItemBusyId(itemId);
    try {
      const res = await cogworksApi.exportHistoryItem({
        source_type: recordType,
        source_id: numericId,
        destination,
      });
      setExportBanner({ destination, title: res.title });
      await loadSummary();
      onStatusMessage(
        `Sent "${res.title}" to ${destination === "scoop" ? "Scoop Publishing Studio" : "Inkwell Writing Studio"}.`
      );
    } catch (err) {
      onStatusMessage(`Export failed: ${(err as Error).message}`);
    } finally {
      setItemBusyId(null);
    }
  };

  const toggleBrowserCat = (key: BrowserCleanKey) => {
    setSelectedBrowserCats((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleSqlCat = (key: HistoryCleanCategory) => {
    setSelectedSqlCats((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleExportSnapshot = async () => {
    setBusyAction(true);
    try {
      const snap = await cogworksApi.exportSnapshot();
      const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cogworks-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onStatusMessage("Exported study & studio JSON snapshot.");
    } catch (err) {
      onStatusMessage(`Snapshot export failed: ${(err as Error).message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleImportSnapshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyAction(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await cogworksApi.importSnapshot(parsed);
      await Promise.all([onRefreshSuite(), loadSummary()]);
      onStatusMessage("Restored CogWorks snapshot.");
    } catch (err) {
      onStatusMessage(`Snapshot restore failed: ${(err as Error).message}`);
    } finally {
      setBusyAction(false);
      e.target.value = "";
    }
  };

  const handleCompactNow = async () => {
    setBusyAction(true);
    try {
      const res = await cogworksApi.compactDatabase();
      await loadSummary();
      onStatusMessage(
        `SQLite compacted & checkpointed (reclaimed ${formatBytes(res.reclaimed_bytes)}).`
      );
    } catch (err) {
      onStatusMessage(`Database compact failed: ${(err as Error).message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleApplyPreset = (preset: "quick_tidy" | "study_reset") => {
    setCleanScope("all");
    setOlderThanDays(0);
    if (preset === "quick_tidy") {
      setSelectedBrowserCats(["recent_visits", "discoveries"]);
      setSelectedSqlCats(["athena_messages"]);
    } else {
      setSelectedBrowserCats([]);
      setSelectedSqlCats(["srs_progress", "lab_progress", "drill_attempts", "exam_attempts"]);
    }
    setConfirmClean(false);
  };

  const handleCleanSelected = async () => {
    if (selectedBrowserCats.length === 0 && selectedSqlCats.length === 0) return;
    if (!confirmClean) {
      setConfirmClean(true);
      return;
    }
    setBusyAction(true);
    try {
      if (snapshotBeforeClean && selectedSqlCats.length > 0 && !IS_STANDALONE) {
        const snap = await cogworksApi.exportSnapshot();
        const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `cogworks-pre-clean-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }

      let sqlDeleted = 0;
      let reclaimed = 0;
      if (selectedSqlCats.length > 0) {
        const res = await cogworksApi.cleanHistory({
          scope: cleanScope,
          wing: cleanScope === "wing" ? cleanWing : undefined,
          factory_id: cleanScope === "factory" ? cleanFactoryId : undefined,
          categories: selectedSqlCats,
          older_than_days: olderThanDays > 0 ? olderThanDays : undefined,
          dry_run: false,
          compact_db: compactAfterClean,
        });
        sqlDeleted = res.total;
        reclaimed = res.compact?.reclaimed_bytes || 0;
      }

      let browserCleared = 0;
      if (selectedBrowserCats.includes("recent_visits")) {
        browserCleared += browserCounts.recent_visits;
        clearVisits();
      }
      if (selectedBrowserCats.includes("discoveries")) {
        browserCleared += browserCounts.discoveries;
        clearDiscoveries();
        onDiscoveriesCleared();
      }
      if (selectedBrowserCats.includes("spark_streak")) {
        browserCleared += browserCounts.spark_streak;
        clearSparkStreak();
      }
      if (selectedBrowserCats.includes("track_progress")) {
        browserCleared += browserCounts.track_progress;
        clearTrackProgress();
      }

      setSelectedBrowserCats([]);
      setSelectedSqlCats([]);
      setConfirmClean(false);
      await Promise.all([onRefreshSuite(), loadSummary()]);
      const compactNote = reclaimed > 0 ? ` · Reclaimed ${formatBytes(reclaimed)}` : "";
      onStatusMessage(
        `Cleaned ${sqlDeleted} database item${sqlDeleted === 1 ? "" : "s"} and ${browserCleared} browser item${browserCleared === 1 ? "" : "s"}${compactNote}.`
      );
    } catch (err) {
      onStatusMessage(`Cleanup failed: ${(err as Error).message}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleDefaultWingChange = (wing: DefaultHubWing) => {
    setDefaultWing(wing);
    setDefaultHubWing(wing);
    onStatusMessage(`Default landing wing set to ${wing.charAt(0).toUpperCase() + wing.slice(1)}.`);
  };

  const jumpToCleanStudio = (factoryId: string) => {
    setCleanScope("factory");
    setCleanFactoryId(factoryId);
    setSelectedSqlCats(["athena_messages", "srs_progress", "lab_progress", "drill_attempts"]);
    setSelectedBrowserCats([]);
    setSubTab("clean");
  };

  const hasSelection = selectedBrowserCats.length > 0 || selectedSqlCats.length > 0;
  const sqlPreviewTotal = dryRunPreview?.total ?? 0;

  return (
    <section className="space-y-4" data-preferences-tab="true">
      {/* Slim KPI Strip + Sub-Tabs */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <HardDrive className="h-3.5 w-3.5 text-cyan-400" />
            <span>SQLite Footprint</span>
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-white">
            {IS_STANDALONE ? "Browser" : formatBytes(summary?.db_stats.total_bytes || 0)}
          </div>
          {!IS_STANDALONE && summary && summary.db_stats.wal_size_bytes > 0 && (
            <div className="text-[10.5px] text-slate-500">
              WAL: {formatBytes(summary.db_stats.wal_size_bytes)}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <History className="h-3.5 w-3.5 text-sky-400" />
            <span>History Events</span>
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-white">
            {totalHistoryEvents.toLocaleString()}
          </div>
          <div className="text-[10.5px] text-slate-500">
            {recentVisits.length} visit{recentVisits.length === 1 ? "" : "s"} · {summary?.buckets.athena_messages || 0} chat turns
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Protected Work</span>
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-white">
            {totalProtectedWork.toLocaleString()}
          </div>
          <div className="text-[10.5px] text-slate-500">
            Notes, docs, saved chats &amp; videos
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <Palette className="h-3.5 w-3.5 text-indigo-300" />
            <span>Active Theme</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className={`h-3 w-3 shrink-0 rounded-full border border-white/25 ${theme.swatchCls}`} />
            <span className="truncate text-sm font-bold text-white">{theme.name}</span>
          </div>
          <div className="text-[10.5px] text-slate-500">
            {glass.isFrosted ? `Frosted glass (${glass.glassOpacity}%)` : "Solid drawers"}
          </div>
        </div>
      </div>

      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-800/75 bg-slate-950/60 p-1">
          <button
            type="button"
            onClick={() => setSubTab("appearance")}
            className={subTabClass(subTab === "appearance", "indigo")}
          >
            <Palette className="h-3.5 w-3.5" />
            <span>Appearance &amp; Defaults</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("history")}
            className={subTabClass(subTab === "history", "indigo")}
          >
            <History className="h-3.5 w-3.5" />
            <span>User History</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("clean")}
            className={subTabClass(subTab === "clean", "indigo")}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clean &amp; Backups</span>
          </button>
        </div>

        <button
          type="button"
          onClick={loadSummary}
          disabled={loadingSummary}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-800/90 bg-slate-900/75 px-2.5 text-[11px] font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800/80 hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-cyan-400 ${loadingSummary ? "animate-spin" : ""}`} />
          <span>Refresh Stats</span>
        </button>
      </div>

      {/* Sub-Tab 1: Appearance & Defaults */}
      {subTab === "appearance" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* 15 Dark Themes */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-indigo-300" />
                <h3 className="text-sm font-bold text-white">Dark Themes</h3>
              </div>
              <span className="text-[11px] text-slate-400">
                15 dark-only palettes · instant sync
              </span>
            </div>
            <div
              data-theme-switcher="true"
              data-active-theme={themeId}
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5"
            >
              {(Object.keys(COGWORKS_THEMES) as CogWorksThemeId[]).map((id) => {
                const t = COGWORKS_THEMES[id];
                const active = themeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setThemeId(id)}
                    className={`flex flex-col items-start gap-2 rounded-xl border p-2.5 text-left transition ${
                      active
                        ? "border-indigo-400/80 bg-indigo-500/15 text-white shadow-sm"
                        : "border-slate-800 bg-slate-950/65 text-slate-300 hover:border-slate-600 hover:text-white"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`h-5 w-5 rounded-lg border border-white/20 ${t.swatchCls}`}
                      />
                      {active && <CheckCircle2 className="h-3.5 w-3.5 text-indigo-300" />}
                    </div>
                    <span className="w-full truncate text-[11px] font-semibold">{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: Glass + Default Wing */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white">Glass Drawers</h3>
                </div>
                <button
                  type="button"
                  onClick={glass.toggleGlassMode}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    glass.isFrosted
                      ? "border-cyan-500/45 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"
                  }`}
                >
                  {glass.isFrosted ? "Frosted ON" : "Solid"}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Applies to Athena Coach and Video Studio slide-over drawers.
              </p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>Surface opacity</span>
                  <span className="font-mono text-cyan-300">
                    {glass.isFrosted ? `${glass.glassOpacity}%` : "100% · Solid"}
                  </span>
                </div>
                <input
                  type="range"
                  min={MIN_GLASS_OPACITY}
                  max={MAX_GLASS_OPACITY}
                  step={1}
                  value={glass.glassOpacity}
                  onChange={(e) => glass.updateGlassOpacity(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Clear ({MIN_GLASS_OPACITY}%)</span>
                  <span>Balanced (50%)</span>
                  <span>Solid ({MAX_GLASS_OPACITY}%)</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Default Landing Wing</h3>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {DEFAULT_WING_OPTIONS.map((opt) => {
                  const active = defaultWing === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleDefaultWingChange(opt.id)}
                      className={`rounded-xl border px-2.5 py-2 text-left transition ${
                        active
                          ? "border-indigo-400/75 bg-indigo-500/15 text-white"
                          : "border-slate-800 bg-slate-950/65 text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.label}</div>
                      <div className="text-[10px] text-slate-400">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Global Study & Sim Defaults */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 space-y-3 lg:col-span-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-amber-300" />
              <h3 className="text-sm font-bold text-white">Global Study &amp; Simulation Defaults</h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs">
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
                    <span>Learning Callouts</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Show guided intuition notes inside labs.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLearningMode(!learningMode)}
                  className={`rounded-lg border px-2.5 py-1 font-bold ${
                    learningMode
                      ? "border-amber-500/45 bg-amber-500/20 text-amber-200"
                      : "border-slate-700 bg-slate-900 text-slate-400"
                  }`}
                >
                  {learningMode ? "ON" : "OFF"}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs">
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-sky-300" />
                    <span>Concept Hints</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Underline key concepts with hover/tap popovers.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConceptHints(!conceptHints)}
                  className={`rounded-lg border px-2.5 py-1 font-bold ${
                    conceptHints
                      ? "border-sky-500/45 bg-sky-500/20 text-sky-200"
                      : "border-slate-700 bg-slate-900 text-slate-400"
                  }`}
                >
                  {conceptHints ? "ON" : "OFF"}
                </button>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">Canvas Sim Speed</span>
                  <span className="font-mono text-sky-300">{simSpeed}x</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {([0.25, 0.5, 1] as SimSpeed[]).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setSimSpeed(spd)}
                      className={`rounded-lg border py-1 font-semibold ${
                        simSpeed === spd
                          ? "border-sky-500/45 bg-sky-500/20 text-sky-200"
                          : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">Show Me Pace</span>
                  <span className="font-mono text-emerald-300">
                    {showMePace === "relaxed" ? "0.5x" : showMePace === "normal" ? "1x" : "Manual"}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {([
                    ["relaxed", "0.5x"],
                    ["normal", "1x"],
                    ["manual", "Manual"],
                  ] as [ShowMePace, string][]).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setShowMePace(id)}
                      className={`rounded-lg border py-1 font-semibold ${
                        showMePace === id
                          ? "border-emerald-500/45 bg-emerald-500/20 text-emerald-200"
                          : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">Memory Scheduler</span>
                  <span className="font-mono text-cyan-300">
                    {srsSettings.scheduler === "fsrs" ? "FSRS-5" : "SM-2"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {([
                    ["fsrs", "FSRS-5"],
                    ["sm2", "SM-2"],
                  ] as const).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={async () => {
                        try {
                          const next = await cogworksApi.updateSrsSettings({ scheduler: id });
                          setSrsSettings(next);
                        } catch {
                          // ignore
                        }
                      }}
                      className={`rounded-lg border py-1 font-semibold ${
                        srsSettings.scheduler === id
                          ? "border-cyan-500/45 bg-cyan-500/20 text-cyan-200"
                          : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {srsSettings.scheduler === "fsrs" && (
                  <label className="block space-y-1 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Target Retention</span>
                      <span className="font-mono text-cyan-200">
                        {Math.round(srsSettings.desired_retention * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={80}
                      max={97}
                      step={1}
                      value={Math.round(srsSettings.desired_retention * 100)}
                      onChange={async (e) => {
                        const ret = Number(e.target.value) / 100;
                        setSrsSettings((prev) => ({ ...prev, desired_retention: ret }));
                        try {
                          const next = await cogworksApi.updateSrsSettings({ desired_retention: ret });
                          setSrsSettings(next);
                        } catch {
                          // ignore
                        }
                      }}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* AI & Server Quick Panel */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-indigo-300" />
              <h3 className="text-sm font-bold text-white">AI &amp; Server</h3>
            </div>
            {IS_STANDALONE ? (
              <div className="space-y-2 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950/65 p-2.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Runtime</span>
                    <span className="font-mono font-semibold text-white">Browser (Local-First)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Gemini BYOK</span>
                    <span
                      className={`font-semibold ${
                        aiStatus?.gemini_configured ? "text-cyan-300" : "text-slate-400"
                      }`}
                    >
                      {aiStatus?.gemini_configured ? `Configured · ${aiStatus.gemini_model}` : "Keyless (optional)"}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Progress saves locally in your browser.{" "}
                  <a
                    href="https://github.com/dkokoska/cogworks"
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-300 underline decoration-cyan-500/40 hover:text-cyan-200"
                  >
                    Self-Host Edition
                  </a>{" "}
                  adds SQLite, Local Ollama, Video Studio MP4 &amp; OCR.
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950/65 p-2.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Provider Mode</span>
                    <span className="font-mono font-semibold text-white">
                      {aiStatus?.provider_mode || "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Ollama</span>
                    <span
                      className={`font-semibold ${
                        aiStatus?.ollama_reachable ? "text-emerald-300" : "text-slate-500"
                      }`}
                    >
                      {aiStatus
                        ? aiStatus.ollama_reachable
                          ? aiStatus.ollama_model
                          : "Offline"
                        : "Checking..."}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Gemini</span>
                    <span
                      className={`font-semibold ${
                        aiStatus?.gemini_configured ? "text-cyan-300" : "text-slate-500"
                      }`}
                    >
                      {aiStatus ? (aiStatus.gemini_configured ? aiStatus.gemini_model : "Keyless") : "—"}
                    </span>
                  </div>
                </div>
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={onOpenAiSettings}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
              >
                <Cpu className="h-3.5 w-3.5 text-indigo-300" />
                <span>Open AI Settings</span>
              </button>
              {IS_STANDALONE ? (
                <button
                  type="button"
                  onClick={() => cogworksApi.downloadObsidianVault()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/12 px-3 py-2 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/22"
                >
                  <Download className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Export Obsidian Vault (.zip)</span>
                </button>
              ) : (
                <a
                  href={cogworksApi.getVaultExportUrl()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/12 px-3 py-2 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/22"
                >
                  <Download className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Export Obsidian Vault (.zip)</span>
                </a>
              )}
              {!IS_STANDALONE && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await flushOfflineReviewQueue((cardId, rating) =>
                      cogworksApi.reviewSrsCard(cardId, rating)
                    );
                    onStatusMessage(
                      `Offline Travel Sync: ${res.flushed} synced, ${res.remaining} pending (${getPinnedOfflineStudios().length} pinned).`
                    );
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-amber-300" />
                  <span>
                    Sync Offline Queue ({getQueuedOfflineReviews().length})
                  </span>
                </button>
              )}
              {!IS_STANDALONE && (
                <button
                  type="button"
                  onClick={openServerControl}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
                >
                  <Server className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Open Server Control</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 2: User History */}
      {subTab === "history" && (
        <div className="space-y-4">
          {/* 4 Bucket Breakdown Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Browser UI History
              </div>
              <div className="mt-2 space-y-1 text-slate-300">
                <div className="flex justify-between"><span>Recent Visits</span><span className="font-mono text-white">{recentVisits.length}</span></div>
                <div className="flex justify-between"><span>Discoveries</span><span className="font-mono text-white">{discoveries.length}</span></div>
                <div className="flex justify-between"><span>Spark Streak</span><span className="font-mono text-white">{sparkStreak.current}d (best {sparkStreak.best}d)</span></div>
                <div className="flex justify-between"><span>Track Progress</span><span className="font-mono text-white">{trackStopCount}</span></div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Study Progress
              </div>
              <div className="mt-2 space-y-1 text-slate-300">
                <div className="flex justify-between"><span>SRS Reviews</span><span className="font-mono text-white">{summary?.buckets.srs_reviews || 0}</span></div>
                <div className="flex justify-between"><span>Lab Steps Done</span><span className="font-mono text-white">{summary?.buckets.lab_progress || 0}</span></div>
                <div className="flex justify-between"><span>Drill Attempts</span><span className="font-mono text-white">{summary?.buckets.drill_attempts || 0}</span></div>
                <div className="flex justify-between"><span>Exam Attempts</span><span className="font-mono text-white">{summary?.buckets.exam_attempts || 0}</span></div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Athena &amp; Notes
              </div>
              <div className="mt-2 space-y-1 text-slate-300">
                <div className="flex justify-between"><span>Chat Turns</span><span className="font-mono text-white">{summary?.buckets.athena_messages || 0}</span></div>
                <div className="flex justify-between"><span>Saved Discussions</span><span className="font-mono text-emerald-300">{summary?.buckets.saved_discussions || 0}</span></div>
                <div className="flex justify-between"><span>Codex Notes</span><span className="font-mono text-emerald-300">{summary?.buckets.codex_notes || 0}</span></div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Created Work
              </div>
              <div className="mt-2 space-y-1 text-slate-300">
                <div className="flex justify-between"><span>Custom Deep Dives</span><span className="font-mono text-white">{summary?.buckets.custom_deep_dives || 0}</span></div>
                <div className="flex justify-between"><span>Forge Items</span><span className="font-mono text-white">{summary?.buckets.forge_items || 0}</span></div>
                <div className="flex justify-between"><span>Press Items</span><span className="font-mono text-white">{summary?.buckets.press_items || 0}</span></div>
                <div className="flex justify-between"><span>Studio Videos</span><span className="font-mono text-white">{summary?.buckets.videos || 0}</span></div>
              </div>
            </div>
          </div>

          {/* Per-Studio Activity Table */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Active Studio Footprint</h3>
              <span className="text-[11px] text-slate-400">
                {summary?.by_factory.length || 0} studios with recorded data
              </span>
            </div>
            {summary && summary.by_factory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-500">
                      <th className="py-2 pr-3 font-semibold">Studio</th>
                      <th className="px-2 py-2 text-right font-semibold">SRS</th>
                      <th className="px-2 py-2 text-right font-semibold">Labs</th>
                      <th className="px-2 py-2 text-right font-semibold">Drills</th>
                      <th className="px-2 py-2 text-right font-semibold">Athena</th>
                      <th className="px-2 py-2 text-right font-semibold">Notes</th>
                      <th className="px-2 py-2 text-right font-semibold">Exams</th>
                      <th className="px-2 py-2 text-right font-semibold">Videos</th>
                      <th className="py-2 pl-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {summary.by_factory.map((row) => (
                      <tr key={row.factory_id} className="hover:bg-slate-800/35">
                        <td className="py-2 pr-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: row.accent_color }}
                            />
                            <span className="font-semibold text-white">{row.factory_name}</span>
                            <span className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[9.5px] uppercase text-slate-400">
                              {row.wing}
                            </span>
                          </div>
                        </td>
                        <td className="px-2 py-2 text-right font-mono text-slate-300">{row.srs_reviews || "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-slate-300">{row.labs || "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-slate-300">{row.drills || "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-slate-300">{row.athena_messages || "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-slate-300">{row.codex_notes + row.saved_discussions || "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-slate-300">{row.exam_attempts || "—"}</td>
                        <td className="px-2 py-2 text-right font-mono text-slate-300">{row.videos || "—"}</td>
                        <td className="py-2 pl-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onLaunchFactory(row.factory_id)}
                              className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[10.5px] font-semibold text-slate-200 hover:border-slate-500 hover:text-white"
                            >
                              Open
                            </button>
                            <button
                              type="button"
                              onClick={() => jumpToCleanStudio(row.factory_id)}
                              className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[10.5px] font-semibold text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/10"
                            >
                              Clean
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-4 text-center text-xs text-slate-500">
                No SQLite studio history recorded yet.
              </p>
            )}
          </div>

          {/* Unified Recent Activity Timeline */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-sky-400" />
                <h3 className="text-sm font-bold text-white">Unified Activity Timeline</h3>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {([
                  ["all", "All"],
                  ["visits", "Visits"],
                  ["athena", "Athena"],
                  ["srs", "SRS"],
                  ["lab", "Labs"],
                  ["drill", "Drills"],
                  ["exam", "Exams"],
                  ["note", "Notes"],
                ] as [TimelineFilter, string][]).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTimelineFilter(id)}
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium transition ${
                      timelineFilter === id
                        ? "border-indigo-400/60 bg-indigo-500/15 text-indigo-100"
                        : "border-slate-800 bg-slate-950/70 text-slate-400 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {exportBanner && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-100">
                <span className="truncate">
                  Sent <strong>{exportBanner.title}</strong> to{" "}
                  {exportBanner.destination === "scoop" ? "Scoop Publishing Studio" : "Inkwell Writing Studio"}.
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onLaunchFactory(exportBanner.destination)}
                    className="rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/30"
                  >
                    Open {exportBanner.destination === "scoop" ? "Scoop" : "Inkwell"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportBanner(null)}
                    className="rounded p-0.5 text-emerald-200/80 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  value={timelineQuery}
                  onChange={(e) => setTimelineQuery(e.target.value)}
                  placeholder="Search timeline by topic, note, or studio..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                />
              </div>
              <select
                value={timelineRange}
                onChange={(e) => setTimelineRange(e.target.value as "all" | "1d" | "7d" | "30d")}
                aria-label="Filter activity date range"
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="all">All dates</option>
                <option value="1d">Last 24 hours</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>
            </div>

            {mergedTimeline.length > 0 ? (
              <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
                {mergedTimeline.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/55 px-3 py-2 text-xs hover:border-slate-700"
                  >
                    <button
                      type="button"
                      onClick={() => onLaunchFactory(item.factoryId, false, item.tab)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span className="shrink-0 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[9.5px] uppercase text-slate-300">
                        {item.kind}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-white">{item.title}</div>
                        <div className="truncate text-[10.5px] text-slate-400">
                          {item.factoryName} · {item.subtitle}
                        </div>
                      </div>
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {!IS_STANDALONE && item.exportable && item.recordType && item.recordId && (
                        <>
                          <button
                            type="button"
                            disabled={itemBusyId === item.id}
                            onClick={() =>
                              handleExportTimelineItem(item.id, item.recordType!, item.recordId!, "scoop")
                            }
                            title="Send as draft feature story to Scoop Publishing Studio"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200 hover:border-rose-400/50 hover:bg-rose-500/10 disabled:opacity-50"
                          >
                            <Send className="h-2.5 w-2.5" />
                            <span>Scoop</span>
                          </button>
                          <button
                            type="button"
                            disabled={itemBusyId === item.id}
                            onClick={() =>
                              handleExportTimelineItem(item.id, item.recordType!, item.recordId!, "inkwell")
                            }
                            title="Send as draft essay to Inkwell Writing Studio"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 hover:border-amber-400/50 hover:bg-amber-500/10 disabled:opacity-50"
                          >
                            <Send className="h-2.5 w-2.5" />
                            <span>Inkwell</span>
                          </button>
                        </>
                      )}
                      <span className="font-mono text-[10px] text-slate-500">
                        {formatRelativeTime(item.timestamp)}
                      </span>
                      {item.kind === "visits" ? (
                        <button
                          type="button"
                          onClick={() => removeVisit(item.factoryId)}
                          title="Remove from recent visits"
                          className="rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-rose-300"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <>
                          {!IS_STANDALONE && item.recordType && item.recordId && (
                            <button
                              type="button"
                              disabled={itemBusyId === item.id}
                              onClick={() =>
                                handleDeleteTimelineItem(item.id, item.recordType!, item.recordId!)
                              }
                              title="Delete this single entry"
                              className="rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-rose-300 disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onLaunchFactory(item.factoryId, false, item.tab)}
                            title="Open studio"
                            className="rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-slate-500">
                No activity matches this filter yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Clean & Backups */}
      {subTab === "clean" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {/* Quick Hygiene Presets */}
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Quick Hygiene Presets</h3>
                <span className="text-[11px] text-slate-400">
                  Pre-selects checkboxes below for preview before deleting
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => handleApplyPreset("quick_tidy")}
                  className="rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-left transition hover:border-cyan-500/50 hover:bg-slate-900"
                >
                  <div className="text-xs font-bold text-cyan-200">Quick Tidy</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Visits, discovery badges &amp; ephemeral Athena chats.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset("study_reset")}
                  className="rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-left transition hover:border-amber-500/50 hover:bg-slate-900"
                >
                  <div className="text-xs font-bold text-amber-200">Reset Study Progress</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    SRS, labs, drills &amp; exams. Protects notes &amp; docs.
                  </div>
                </button>
                <button
                  type="button"
                  disabled={busyAction || IS_STANDALONE}
                  onClick={handleCompactNow}
                  className="rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-left transition hover:border-emerald-500/50 hover:bg-slate-900 disabled:opacity-50"
                >
                  <div className="text-xs font-bold text-emerald-200">Compact SQLite Now</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Zero deletions · WAL checkpoint + VACUUM.
                  </div>
                </button>
              </div>
            </div>

            {/* Scope & Age Filter */}
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-300">Scope (SQLite)</span>
                  <select
                    value={cleanScope}
                    onChange={(e) => setCleanScope(e.target.value as "all" | "wing" | "factory")}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="all">Entire Suite</option>
                    <option value="wing">Single Wing</option>
                    <option value="factory">Single Studio</option>
                  </select>
                </label>

                {cleanScope === "wing" ? (
                  <label className="space-y-1 text-xs">
                    <span className="font-semibold text-slate-300">Wing</span>
                    <select
                      value={cleanWing}
                      onChange={(e) => setCleanWing(e.target.value as DefaultHubWing)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    >
                      {DEFAULT_WING_OPTIONS.map((w) => (
                        <option key={w.id} value={w.id}>{w.label}</option>
                      ))}
                    </select>
                  </label>
                ) : cleanScope === "factory" ? (
                  <label className="space-y-1 text-xs">
                    <span className="font-semibold text-slate-300">Studio</span>
                    <select
                      value={cleanFactoryId}
                      onChange={(e) => setCleanFactoryId(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    >
                      {sortedFactories.map((f) => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <div className="hidden sm:block" />
                )}

                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-300">Age Filter</span>
                  <select
                    value={olderThanDays}
                    onChange={(e) => setOlderThanDays(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value={0}>All time</option>
                    <option value={7}>Older than 7 days</option>
                    <option value={30}>Older than 30 days</option>
                    <option value={90}>Older than 90 days</option>
                  </select>
                </label>
              </div>

              {/* Group 1: Browser */}
              <div className="space-y-1.5 pt-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                  Browser &amp; UI History (localStorage)
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {BROWSER_CATEGORY_META.map((cat) => {
                    const checked = selectedBrowserCats.includes(cat.key);
                    return (
                      <label
                        key={cat.key}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                          checked
                            ? "border-sky-500/55 bg-sky-500/10"
                            : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleBrowserCat(cat.key)}
                          className="mt-0.5 accent-sky-400"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-white">{cat.label}</span>
                            <span className="font-mono text-[10.5px] text-slate-400">
                              {browserCounts[cat.key]}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-slate-400">{cat.desc}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Group 2: Ephemeral & Study */}
              <div className="space-y-1.5 pt-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Ephemeral &amp; Study History (SQLite)
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {STUDY_CATEGORY_META.map((cat) => {
                    const checked = selectedSqlCats.includes(cat.key);
                    return (
                      <label
                        key={cat.key}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                          checked
                            ? "border-cyan-500/55 bg-cyan-500/10"
                            : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSqlCat(cat.key)}
                          className="mt-0.5 accent-cyan-400"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-white">{cat.label}</span>
                            <span className="font-mono text-[10.5px] text-slate-400">
                              {sqlBucketCount[cat.key] ?? 0}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-slate-400">{cat.desc}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Group 3: Protected Created Work */}
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Protected Created Work (Explicit Opt-In Only)</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {PROTECTED_CATEGORY_META.map((cat) => {
                    const checked = selectedSqlCats.includes(cat.key);
                    return (
                      <label
                        key={cat.key}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                          checked
                            ? "border-rose-500/55 bg-rose-500/10"
                            : "border-slate-800 bg-slate-950/60 hover:border-amber-500/35"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSqlCat(cat.key)}
                          className="mt-0.5 accent-rose-400"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-white">{cat.label}</span>
                            <span className="font-mono text-[10.5px] text-slate-400">
                              {sqlBucketCount[cat.key] ?? 0}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-slate-400">{cat.desc}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Dry-run Preview & Backups */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-rose-300" />
                <h3 className="text-sm font-bold text-white">Cleanup Preview</h3>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs space-y-2">
                {previewLoading ? (
                  <div className="flex items-center gap-2 text-slate-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Calculating dry-run impact...</span>
                  </div>
                ) : hasSelection ? (
                  <>
                    <div className="flex justify-between font-semibold text-white">
                      <span>SQLite rows affected</span>
                      <span className="font-mono text-rose-300">{sqlPreviewTotal}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-white">
                      <span>Browser items cleared</span>
                      <span className="font-mono text-sky-300">{selectedBrowserTotal}</span>
                    </div>
                    {dryRunPreview && (
                      <div className="border-t border-slate-800 pt-2 text-[11px] text-emerald-300">
                        Protected untouched:{" "}
                        {dryRunPreview.protected_untouched.saved_discussions || 0} saved chats,{" "}
                        {dryRunPreview.protected_untouched.codex_notes || 0} notes,{" "}
                        {dryRunPreview.protected_untouched.custom_deep_dives || 0} deep dives,{" "}
                        {dryRunPreview.protected_untouched.videos || 0} videos.
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-slate-400">
                    Pick a preset or check one or more categories to preview the exact impact before anything is deleted.
                  </p>
                )}
              </div>

              <div className="space-y-1.5 text-xs text-slate-300">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={snapshotBeforeClean}
                    onChange={(e) => setSnapshotBeforeClean(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  <span>Auto-download JSON backup before clean</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={compactAfterClean}
                    onChange={(e) => setCompactAfterClean(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>Compact &amp; checkpoint SQLite afterward</span>
                </label>
              </div>

              <button
                type="button"
                disabled={!hasSelection || busyAction}
                onClick={handleCleanSelected}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                  confirmClean
                    ? "border-rose-400 bg-rose-500/25 text-rose-100 hover:bg-rose-500/35"
                    : "border-rose-500/40 bg-rose-500/12 text-rose-200 hover:bg-rose-500/20"
                }`}
              >
                {busyAction ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>
                  {confirmClean
                    ? "Confirm Clean Now"
                    : hasSelection
                    ? `Clean Selected (${sqlPreviewTotal + selectedBrowserTotal})`
                    : "Select Items to Clean"}
                </span>
              </button>
              {confirmClean && (
                <button
                  type="button"
                  onClick={() => setConfirmClean(false)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
              )}
              <p className="text-[10.5px] text-slate-500">
                AI settings, API keys, and built-in seeded curricula are never deleted.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 space-y-2">
              <h3 className="text-sm font-bold text-white">Backups &amp; Exports</h3>
              <button
                type="button"
                onClick={handleExportSnapshot}
                disabled={busyAction}
                className="flex w-full items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/75 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                <Download className="h-3.5 w-3.5 text-cyan-400" />
                <span>Save JSON Snapshot</span>
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={busyAction}
                className="flex w-full items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/75 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                <Upload className="h-3.5 w-3.5 text-emerald-400" />
                <span>Restore JSON Snapshot</span>
              </button>
              {!IS_STANDALONE && (
                <a
                  href="/api/suite/portable?app_id=suite"
                  className="flex w-full items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/75 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5 text-indigo-300" />
                  <span>Export Suite HTML</span>
                </a>
              )}
              <input
                ref={fileRef}
                type="file"
                accept=".json"
                onChange={handleImportSnapshot}
                className="hidden"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
