import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { AthenaDrawerRequest } from "./athenaDrawer";
import { getFactoryWing } from "./factoryTaxonomy";
import type { FactoryInfo } from "./types";

export type { AthenaDrawerRequest };

export type DefaultHubWing = "lore" | "forge" | "press" | "missions";
export type HubWingFilter = DefaultHubWing | "preferences";
export type HubDomainFilter =
  | "all"
  | "math"
  | "cs-cyber"
  | "ai-stack"
  | "physics-space"
  | "chemistry"
  | "philosophy-mind"
  | "society-arts";

export interface HubFilterState {
  wing: HubWingFilter;
  domain: HubDomainFilter;
}

export interface RecentVisit {
  factoryId: string;
  factoryName: string;
  accentColor: string;
  wing: "lore" | "forge" | "press" | "missions";
  tab?: string;
  tabLabel?: string;
  visitedAt: string;
}

const HUB_FILTER_STORAGE_KEY = "cogworks_hub_filter_v1";
const RECENT_VISITS_STORAGE_KEY = "cogworks_recent_visits_v1";
const DEFAULT_WING_STORAGE_KEY = "cogworks_default_wing_v1";
const MAX_STORED_RECENT_VISITS = 25;
const VALID_DEFAULT_WINGS: DefaultHubWing[] = ["lore", "forge", "press", "missions"];
const VALID_WINGS: HubWingFilter[] = ["lore", "forge", "press", "missions", "preferences"];
const VALID_DOMAINS: HubDomainFilter[] = [
  "all",
  "math",
  "cs-cyber",
  "ai-stack",
  "physics-space",
  "chemistry",
  "philosophy-mind",
  "society-arts",
];
const LEGACY_DOMAIN_MAP: Record<string, HubDomainFilter> = {
  foundations: "math",
  "core-ideas": "philosophy-mind",
  "physics-cyber": "physics-space",
  "game-dev": "all",
};

export function getDefaultHubWing(): DefaultHubWing {
  try {
    const raw = window.localStorage.getItem(DEFAULT_WING_STORAGE_KEY);
    if (raw && (VALID_DEFAULT_WINGS as string[]).includes(raw)) {
      return raw as DefaultHubWing;
    }
  } catch {
    // ignore storage errors
  }
  return "lore";
}

export function setDefaultHubWing(wing: DefaultHubWing): void {
  try {
    window.localStorage.setItem(DEFAULT_WING_STORAGE_KEY, wing);
  } catch {
    // ignore storage errors
  }
}

function normalizeWing(raw: string | null | undefined): HubWingFilter {
  if (!raw || raw === "all") return getDefaultHubWing();
  if (raw === "wield") return "forge";
  if ((VALID_WINGS as string[]).includes(raw)) return raw as HubWingFilter;
  return getDefaultHubWing();
}

function normalizeDomain(raw: string | null | undefined): HubDomainFilter {
  if (!raw) return "all";
  if ((VALID_DOMAINS as string[]).includes(raw)) return raw as HubDomainFilter;
  return LEGACY_DOMAIN_MAP[raw] || "all";
}

export function getRecentVisits(): RecentVisit[] {
  try {
    const raw = window.localStorage.getItem(RECENT_VISITS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_STORED_RECENT_VISITS) : [];
  } catch {
    return [];
  }
}

export function clearRecentVisits(): void {
  try {
    window.localStorage.removeItem(RECENT_VISITS_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function removeRecentVisit(factoryId: string): RecentVisit[] {
  const updated = getRecentVisits().filter((v) => v.factoryId !== factoryId);
  try {
    window.localStorage.setItem(RECENT_VISITS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
  return updated;
}

export function recordRecentVisit(visit: Omit<RecentVisit, "visitedAt">): RecentVisit[] {
  const nextItem: RecentVisit = { ...visit, visitedAt: new Date().toISOString() };
  const current = getRecentVisits().filter((v) => v.factoryId !== visit.factoryId);
  const updated = [nextItem, ...current].slice(0, MAX_STORED_RECENT_VISITS);
  try {
    window.localStorage.setItem(RECENT_VISITS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
  return updated;
}

let navigatedWithinApp = false;

const lastCodexChapterByFactory = new Map<
  string,
  { chapterId: string; chapterTitle?: string; initialUnit?: string }
>();
const pendingCodexDeepLinkByFactory = new Map<string, string>();
const pendingPracticeUnitByFactory = new Map<string, string>();

export function openLabGuide(factoryId: string, labId?: string): void {
  if (!factoryId) return;
  window.dispatchEvent(
    new CustomEvent("cogworks:open-lab-guide", { detail: { factoryId, labId } })
  );
}

export function selectPracticeUnit(factoryId: string, unitId: string): void {
  if (!factoryId || !unitId) return;
  pendingPracticeUnitByFactory.set(factoryId, unitId);
  window.dispatchEvent(
    new CustomEvent("cogworks:practice-select-unit", { detail: { factoryId, unitId } })
  );
}

export function getPendingPracticeUnit(factoryId: string): string | undefined {
  return pendingPracticeUnitByFactory.get(factoryId);
}

export function clearPendingPracticeUnit(factoryId: string): void {
  pendingPracticeUnitByFactory.delete(factoryId);
}

export function notifyLabProgressUpdated(
  factoryId: string,
  completedSteps: Record<string, boolean>
): void {
  if (!factoryId) return;
  window.dispatchEvent(
    new CustomEvent("cogworks:lab-progress-updated", { detail: { factoryId, completedSteps } })
  );
}

export function selectPendingCodexChapter(factoryId: string, chapterId: string): void {
  pendingCodexDeepLinkByFactory.set(factoryId, chapterId);
  window.dispatchEvent(
    new CustomEvent("cogworks:codex-select", { detail: { factoryId, chapterId } })
  );
}

export function getPendingCodexChapter(factoryId: string): string | undefined {
  return pendingCodexDeepLinkByFactory.get(factoryId);
}

export function clearPendingCodexChapter(factoryId: string): void {
  pendingCodexDeepLinkByFactory.delete(factoryId);
}

export function getLastCodexChapter(
  factoryId: string
): { chapterId: string; chapterTitle?: string; initialUnit?: string } | undefined {
  return lastCodexChapterByFactory.get(factoryId);
}

export function setLastCodexChapter(
  factoryId: string,
  state: { chapterId: string; chapterTitle?: string; initialUnit?: string }
): void {
  lastCodexChapterByFactory.set(factoryId, state);
}

export function clearLastCodexChapter(factoryId: string): void {
  lastCodexChapterByFactory.delete(factoryId);
}

export function markInternalNavigation(): void {
  navigatedWithinApp = true;
}

export function buildHubHash(state?: Partial<HubFilterState>): string {
  const wing = normalizeWing(state?.wing);
  const domain = normalizeDomain(state?.domain);
  if (wing === "lore" && domain === "all") return "#/";
  const params = new URLSearchParams();
  params.set("wing", wing);
  if (domain !== "all") params.set("domain", domain);
  return `#/?${params.toString()}`;
}

export function readHubFilter(): HubFilterState {
  const hash = (window.location.hash || "").trim();
  const qMatch = hash.match(/^#\/?\?([^#]*)/);
  if (qMatch) {
    const params = new URLSearchParams(qMatch[1]);
    return {
      wing: normalizeWing(params.get("wing")),
      domain: normalizeDomain(params.get("domain")),
    };
  }
  try {
    const raw = window.sessionStorage.getItem(HUB_FILTER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { wing?: string; domain?: string };
      return {
        wing: normalizeWing(parsed.wing),
        domain: normalizeDomain(parsed.domain),
      };
    }
  } catch {
    // ignore storage errors
  }
  return { wing: getDefaultHubWing(), domain: "all" };
}

export function writeHubFilter(state: HubFilterState): void {
  try {
    window.sessionStorage.setItem(HUB_FILTER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
  const hash = (window.location.hash || "").trim();
  if (!hash.startsWith("#/factory/")) {
    const nextHash = buildHubHash(state);
    if (hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }
  }
}

export interface BackActionInfo {
  label: string;
  onBack: () => void;
}

const NavigationContext = createContext<{
  backInfo: BackActionInfo | null;
  setBackInfo: (info: BackActionInfo | null) => void;
  factories: FactoryInfo[];
  activeFactoryId: string | null;
  launchFactory: (factoryId: string, startTour?: boolean, initialTab?: string, initialDemo?: string) => void;
  openQuickJump: () => void;
  openDailySpark: () => void;
  openCurriculumMap: () => void;
  openConceptBridges: (initialFactoryId?: string) => void;
  openAthena: (req?: AthenaDrawerRequest) => void;
  openAiSettings: () => void;
  openAboutSelfHost: () => void;
  sparkStreak: { current: number; best: number };
  recentVisits: RecentVisit[];
  trackVisit: (visit: Omit<RecentVisit, "visitedAt">) => void;
  clearVisits: () => void;
  removeVisit: (factoryId: string) => void;
}>({
  backInfo: null,
  setBackInfo: () => {},
  factories: [],
  activeFactoryId: null,
  launchFactory: () => {},
  openQuickJump: () => {},
  openDailySpark: () => {},
  openCurriculumMap: () => {},
  openConceptBridges: () => {},
  openAthena: () => {},
  openAiSettings: () => {},
  openAboutSelfHost: () => {},
  sparkStreak: { current: 0, best: 0 },
  recentVisits: [],
  trackVisit: () => {},
  clearVisits: () => {},
  removeVisit: () => {},
});

export function useNavigation() {
  return useContext(NavigationContext);
}

export function NavigationProvider({
  factories = [],
  activeFactoryId = null,
  onLaunchFactory = () => {},
  onOpenQuickJump = () => {},
  onOpenDailySpark = () => {},
  onOpenCurriculumMap = () => {},
  onOpenConceptBridges = () => {},
  onOpenAthena = () => {},
  onOpenAiSettings = () => {},
  onOpenAboutSelfHost = () => {},
  sparkStreak = { current: 0, best: 0 },
  children,
}: {
  factories?: FactoryInfo[];
  activeFactoryId?: string | null;
  onLaunchFactory?: (factoryId: string, startTour?: boolean, initialTab?: string, initialDemo?: string) => void;
  onOpenQuickJump?: () => void;
  onOpenDailySpark?: () => void;
  onOpenCurriculumMap?: () => void;
  onOpenConceptBridges?: (initialFactoryId?: string) => void;
  onOpenAthena?: (req?: AthenaDrawerRequest) => void;
  onOpenAiSettings?: () => void;
  onOpenAboutSelfHost?: () => void;
  sparkStreak?: { current: number; best: number };
  children: React.ReactNode;
}) {
  const [backInfo, setBackInfo] = useState<BackActionInfo | null>(null);
  const [recentVisits, setRecentVisits] = useState<RecentVisit[]>(() => getRecentVisits());

  const trackVisit = useCallback((visit: Omit<RecentVisit, "visitedAt">) => {
    setRecentVisits((prev) => {
      const top = prev[0];
      if (
        top &&
        top.factoryId === visit.factoryId &&
        top.tab === visit.tab &&
        top.tabLabel === visit.tabLabel
      ) {
        return prev;
      }
      return recordRecentVisit(visit);
    });
  }, []);

  const clearVisits = useCallback(() => {
    clearRecentVisits();
    setRecentVisits([]);
  }, []);

  const removeVisit = useCallback((factoryId: string) => {
    setRecentVisits(removeRecentVisit(factoryId));
  }, []);

  return (
    <NavigationContext.Provider
      value={{
        backInfo,
        setBackInfo,
        factories,
        activeFactoryId,
        launchFactory: onLaunchFactory,
        openQuickJump: onOpenQuickJump,
        openDailySpark: onOpenDailySpark,
        openCurriculumMap: onOpenCurriculumMap,
        openConceptBridges: onOpenConceptBridges,
        openAthena: onOpenAthena,
        openAiSettings: onOpenAiSettings,
        openAboutSelfHost: onOpenAboutSelfHost,
        sparkStreak,
        recentVisits,
        trackVisit,
        clearVisits,
        removeVisit,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

function parseFactoryHash(expectedFactoryId: string): { matched: boolean; tab?: string } {
  const hash = (window.location.hash || "").trim();
  const match = hash.match(/^#\/factory\/([^/?]+)(?:\?([^#]*))?/);
  if (!match) return { matched: false };
  const fid = decodeURIComponent(match[1]);
  if (fid !== expectedFactoryId) return { matched: false };
  const params = new URLSearchParams(match[2] || "");
  return { matched: true, tab: params.get("tab") || undefined };
}

export function useFactoryTab<T extends string>({
  factoryId,
  validTabs,
  defaultTab,
  initialTab,
  tabLabels,
  onGoHome,
}: {
  factoryId: string;
  validTabs: readonly T[];
  defaultTab: T;
  initialTab?: string;
  tabLabels?: Partial<Record<T, string>>;
  onGoHome: () => void;
}): [T, (nextTab: T) => void] {
  const { setBackInfo, factories, trackVisit } = useNavigation();

  const resolveTab = useCallback(
    (raw?: string): T | null => {
      if (raw && validTabs.includes(raw as T)) return raw as T;
      return null;
    },
    [validTabs]
  );

  const [activeTab, setActiveTabState] = useState<T>(() => {
    const hashParsed = parseFactoryHash(factoryId);
    return resolveTab(hashParsed.tab) || resolveTab(initialTab) || defaultTab;
  });

  const stackRef = useRef<T[]>([activeTab]);
  const [navTick, setNavTick] = useState(0);

  const setActiveTab = useCallback(
    (nextTab: T) => {
      setActiveTabState(nextTab);
      const stack = stackRef.current;
      if (stack[stack.length - 1] !== nextTab) {
        stack.push(nextTab);
        if (stack.length > 25) stack.shift();
        setNavTick((t) => t + 1);
      }

      const hashParsed = parseFactoryHash(factoryId);
      const currentHashTab = hashParsed.matched ? hashParsed.tab : undefined;
      if (!hashParsed.matched || currentHashTab !== nextTab) {
        navigatedWithinApp = true;
        window.location.hash = `#/factory/${encodeURIComponent(factoryId)}?tab=${encodeURIComponent(nextTab)}`;
      }
    },
    [factoryId]
  );

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseFactoryHash(factoryId);
      if (!parsed.matched) return;
      const next = resolveTab(parsed.tab) || defaultTab;
      const stack = stackRef.current;
      const top = stack[stack.length - 1];
      if (next === top) return;
      if (stack.length >= 2 && stack[stack.length - 2] === next) {
        stack.pop();
      } else {
        stack.push(next);
        if (stack.length > 25) stack.shift();
      }
      setActiveTabState(next);
      setNavTick((t) => t + 1);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [factoryId, defaultTab, resolveTab]);

  useEffect(() => {
    const stack = stackRef.current;
    if (stack.length > 1) {
      const prevTab = stack[stack.length - 2];
      const pretty = tabLabels?.[prevTab] || prevTab;
      setBackInfo({
        label: `Back to ${pretty}`,
        onBack: () => window.history.back(),
      });
    } else {
      setBackInfo({
        label: "Back to Hub",
        onBack: () => {
          if (navigatedWithinApp && window.history.length > 1) {
            window.history.back();
          } else {
            onGoHome();
          }
        },
      });
    }
  }, [activeTab, navTick, tabLabels, setBackInfo, onGoHome]);

  useEffect(() => {
    const f = factories.find((item) => item.id === factoryId);
    if (!f) return;
    const wing = getFactoryWing(f.id, f.wing);
    trackVisit({
      factoryId: f.id,
      factoryName: f.name,
      accentColor: f.accent_color,
      wing,
      tab: activeTab,
      tabLabel: tabLabels?.[activeTab] || activeTab,
    });
  }, [factoryId, activeTab, tabLabels, factories, trackVisit]);

  useEffect(() => {
    return () => {
      setBackInfo(null);
      clearLastCodexChapter(factoryId);
    };
  }, [factoryId, setBackInfo]);

  return [activeTab, setActiveTab];
}
