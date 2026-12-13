import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { FactoryInfo } from "./types";

export type HubWingFilter = "wield" | "lore" | "all";
export type HubDomainFilter =
  | "all"
  | "math"
  | "cs-cyber"
  | "ai-stack"
  | "game-dev"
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
  wing: "lore" | "wield";
  tab?: string;
  tabLabel?: string;
  visitedAt: string;
}

const HUB_FILTER_STORAGE_KEY = "cogworks_hub_filter_v1";
const RECENT_VISITS_STORAGE_KEY = "cogworks_recent_visits_v1";
const VALID_WINGS: HubWingFilter[] = ["wield", "lore", "all"];
const VALID_DOMAINS: HubDomainFilter[] = [
  "all",
  "math",
  "cs-cyber",
  "ai-stack",
  "game-dev",
  "physics-space",
  "chemistry",
  "philosophy-mind",
  "society-arts",
];
const LEGACY_DOMAIN_MAP: Record<string, HubDomainFilter> = {
  foundations: "math",
  "core-ideas": "philosophy-mind",
  "physics-cyber": "physics-space",
};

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
    return Array.isArray(parsed) ? parsed.slice(0, 4) : [];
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

export function recordRecentVisit(visit: Omit<RecentVisit, "visitedAt">): RecentVisit[] {
  const nextItem: RecentVisit = { ...visit, visitedAt: new Date().toISOString() };
  const current = getRecentVisits().filter((v) => v.factoryId !== visit.factoryId);
  const updated = [nextItem, ...current].slice(0, 4);
  try {
    window.localStorage.setItem(RECENT_VISITS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
  return updated;
}

let navigatedWithinApp = false;

export function markInternalNavigation(): void {
  navigatedWithinApp = true;
}

export function buildHubHash(state?: Partial<HubFilterState>): string {
  const wing = state?.wing && VALID_WINGS.includes(state.wing) ? state.wing : "wield";
  const domain = normalizeDomain(state?.domain);
  if (wing === "wield" && domain === "all") return "#/";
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
    const w = params.get("wing") as HubWingFilter | null;
    const d = params.get("domain");
    return {
      wing: w && VALID_WINGS.includes(w) ? w : "wield",
      domain: normalizeDomain(d),
    };
  }
  try {
    const raw = window.sessionStorage.getItem(HUB_FILTER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { wing?: string; domain?: string };
      return {
        wing: parsed.wing && VALID_WINGS.includes(parsed.wing as HubWingFilter) ? (parsed.wing as HubWingFilter) : "wield",
        domain: normalizeDomain(parsed.domain),
      };
    }
  } catch {
    // ignore storage errors
  }
  return { wing: "wield", domain: "all" };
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
  sparkStreak: { current: number; best: number };
  recentVisits: RecentVisit[];
  trackVisit: (visit: Omit<RecentVisit, "visitedAt">) => void;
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
  sparkStreak: { current: 0, best: 0 },
  recentVisits: [],
  trackVisit: () => {},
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
        sparkStreak,
        recentVisits,
        trackVisit,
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
    const wing = f.wing || (f.id === "inkwell" || f.id === "cissp" ? "wield" : "lore");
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
    return () => setBackInfo(null);
  }, [setBackInfo]);

  return [activeTab, setActiveTab];
}
