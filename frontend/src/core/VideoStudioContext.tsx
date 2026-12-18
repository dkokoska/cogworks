import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { cogworksApi } from "./api";
import type { StudioVideoItem } from "./types";

export type VideoDrawerTab = "shelf" | "add" | "curated" | "explainer" | "omni";

export interface VideoStudioScope {
  factoryId: string;
  factoryName: string;
  factoryAccent: string;
  contextKey: string;
  contextTitle: string;
  sourceText: string;
  initialTab: VideoDrawerTab;
  libraryMode: boolean;
  initialVideoId?: number;
}

export interface VideoPipState {
  video: StudioVideoItem;
  startSeconds: number;
  minimized: boolean;
  dockLeft?: boolean;
  wide?: boolean;
}

export interface OpenVideoStudioOpts {
  factoryId?: string;
  factoryName?: string;
  factoryAccent?: string;
  contextKey?: string;
  contextTitle?: string;
  sourceText?: string;
  initialTab?: VideoDrawerTab;
  libraryMode?: boolean;
  initialVideoId?: number;
}

const DEFAULT_SCOPE: VideoStudioScope = {
  factoryId: "global",
  factoryName: "CogWorks",
  factoryAccent: "#06b6d4",
  contextKey: "general",
  contextTitle: "",
  sourceText: "",
  initialTab: "shelf",
  libraryMode: false,
};

const VideoStudioContext = createContext<{
  drawerOpen: boolean;
  scope: VideoStudioScope;
  pipState: VideoPipState | null;
  countsByFactory: Record<string, number>;
  totalCount: number;
  openVideoStudio: (opts?: OpenVideoStudioOpts) => void;
  closeVideoStudio: () => void;
  setLibraryMode: (enabled: boolean) => void;
  openPiP: (video: StudioVideoItem, startSeconds?: number, opts?: { dockLeft?: boolean }) => void;
  closePiP: () => void;
  togglePipMinimized: () => void;
  togglePipWide: () => void;
  seekPiP: (seconds: number) => void;
  refreshVideoCounts: () => Promise<void>;
}>({
  drawerOpen: false,
  scope: DEFAULT_SCOPE,
  pipState: null,
  countsByFactory: {},
  totalCount: 0,
  openVideoStudio: () => {},
  closeVideoStudio: () => {},
  setLibraryMode: () => {},
  openPiP: () => {},
  closePiP: () => {},
  togglePipMinimized: () => {},
  togglePipWide: () => {},
  seekPiP: () => {},
  refreshVideoCounts: async () => {},
});

export function useVideoStudio() {
  return useContext(VideoStudioContext);
}

export function VideoStudioProvider({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scope, setScope] = useState<VideoStudioScope>(DEFAULT_SCOPE);
  const [pipState, setPipState] = useState<VideoPipState | null>(null);
  const [countsByFactory, setCountsByFactory] = useState<Record<string, number>>({});
  const [totalCount, setTotalCount] = useState(0);

  const refreshVideoCounts = useCallback(async () => {
    try {
      const res = await cogworksApi.listVideos();
      setCountsByFactory(res.counts_by_factory || {});
      setTotalCount(res.total || 0);
    } catch {
      // silent fail on boot or offline
    }
  }, []);

  useEffect(() => {
    refreshVideoCounts();
  }, [refreshVideoCounts]);

  const openVideoStudio = useCallback((opts: OpenVideoStudioOpts = {}) => {
    setScope({
      factoryId: opts.factoryId || "global",
      factoryName: opts.factoryName || "CogWorks",
      factoryAccent: opts.factoryAccent || "#06b6d4",
      contextKey: opts.contextKey || "general",
      contextTitle: opts.contextTitle || "",
      sourceText: opts.sourceText || "",
      initialTab: opts.initialTab || "shelf",
      libraryMode: Boolean(opts.libraryMode || !opts.factoryId || opts.factoryId === "global"),
      initialVideoId: opts.initialVideoId,
    });
    setDrawerOpen(true);
  }, []);

  const closeVideoStudio = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const setLibraryMode = useCallback((enabled: boolean) => {
    setScope((prev) => ({ ...prev, libraryMode: enabled }));
  }, []);

  const openPiP = useCallback(
    (video: StudioVideoItem, startSeconds = 0, opts?: { dockLeft?: boolean }) => {
      setPipState({
        video,
        startSeconds: Math.max(0, startSeconds || 0),
        minimized: false,
        dockLeft: Boolean(opts?.dockLeft),
        wide: false,
      });
      setDrawerOpen(false);
    },
    []
  );

  const closePiP = useCallback(() => {
    setPipState(null);
  }, []);

  const togglePipMinimized = useCallback(() => {
    setPipState((prev) => (prev ? { ...prev, minimized: !prev.minimized } : null));
  }, []);

  const togglePipWide = useCallback(() => {
    setPipState((prev) => (prev ? { ...prev, wide: !prev.wide } : null));
  }, []);

  const seekPiP = useCallback((seconds: number) => {
    const clamped = Math.max(0, Math.round(seconds || 0));
    setPipState((prev) => (prev ? { ...prev, startSeconds: clamped } : null));
  }, []);

  return (
    <VideoStudioContext.Provider
      value={{
        drawerOpen,
        scope,
        pipState,
        countsByFactory,
        totalCount,
        openVideoStudio,
        closeVideoStudio,
        setLibraryMode,
        openPiP,
        closePiP,
        togglePipMinimized,
        togglePipWide,
        seekPiP,
        refreshVideoCounts,
      }}
    >
      {children}
    </VideoStudioContext.Provider>
  );
}
