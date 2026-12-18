import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clapperboard,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
  X,
  Youtube,
} from "lucide-react";
import { cogworksApi } from "../api";
import { CODEX_INTRO_CHAPTERS } from "../codexIntroChapters";
import { FACTORY_META_MAP } from "../factoryTaxonomy";
import { useGlassSurface } from "../glassSurface";
import { useNavigation } from "../navigation";
import type {
  CuratedVideoCatalogResponse,
  CuratedVideoItem,
  ExplainerSlide,
  StudioVideoItem,
  VideoCapabilities,
  YouTubeUploadMeta,
} from "../types";
import {
  buildVideoAthenaRequest,
  deleteExplainerSlide,
  filterStudioVideos,
  reorderExplainerSlides,
} from "../videoStudioHelpers";
import { useVideoStudio, type VideoDrawerTab } from "../VideoStudioContext";
import { GlassOpacityControl } from "./GlassOpacityControl";
import { RichTutorText } from "./RichTutorText";

type CodexSourceEntry = {
  factoryId: string;
  chapters: { id: string; unitId?: string; chapterNum: number; title: string }[];
};

let cachedCodexSourcesPromise: Promise<CodexSourceEntry[]> | null = null;
function loadCodexSources(): Promise<CodexSourceEntry[]> {
  if (!cachedCodexSourcesPromise) {
    cachedCodexSourcesPromise = import("../loreRegistry").then((m) => m.ALL_CODEX_SOURCES);
  }
  return cachedCodexSourcesPromise;
}

function parseTimestampInput(raw: string): number {
  const text = raw.trim().toLowerCase();
  if (!text) return 0;
  if (text.includes(":")) {
    const parts = text.split(":").map((p) => Number.parseInt(p, 10) || 0);
    if (parts.length === 2) return Math.max(0, parts[0] * 60 + parts[1]);
    if (parts.length === 3) return Math.max(0, parts[0] * 3600 + parts[1] * 60 + parts[2]);
  }
  const n = Number.parseInt(text.replace(/s$/, ""), 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function fmtSeconds(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function parseYoutubePreview(raw: string): { id: string; start: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return { id: trimmed, start: 0 };
  const match = trimmed.match(/(?:youtube\.com\/(?:watch\?.*?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (!match) return null;
  let start = 0;
  const tMatch = trimmed.match(/[?&#](?:t|start)=([0-9hms]+)/i);
  if (tMatch) {
    const val = tMatch[1].toLowerCase();
    if (/^\d+$/.test(val)) start = Number.parseInt(val, 10);
    else {
      const hm = val.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/);
      if (hm) {
        start = (Number(hm[1] || 0) * 3600) + (Number(hm[2] || 0) * 60) + Number(hm[3] || 0);
      }
    }
  }
  return { id: match[1], start };
}

export function VideoStudioDrawer() {
  const { drawerOpen, scope, setLibraryMode, closeVideoStudio, openPiP, refreshVideoCounts } = useVideoStudio();
  const { openAthena, launchFactory } = useNavigation();
  const glass = useGlassSurface();

  const [tab, setTab] = useState<VideoDrawerTab>("shelf");
  const [videos, setVideos] = useState<StudioVideoItem[]>([]);
  const [capabilities, setCapabilities] = useState<VideoCapabilities>({
    has_gemini_key: false,
    has_ffmpeg: false,
    tts_model: "gemini-3.8-flash-tts",
    tts_voices: ["Kore", "Puck", "Charon", "Fenrir", "Aoede", "Leda"],
    omni_model: "gemini-omni-1.2-flash",
  });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [studioFilter, setStudioFilter] = useState<string>("all");
  const [codexSources, setCodexSources] = useState<CodexSourceEntry[]>([]);
  const [codexTargetFactoryId, setCodexTargetFactoryId] = useState<string>("calculus");
  const [codexTargetChapterId, setCodexTargetChapterId] = useState<string>("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Player seek & delete confirmation
  const [seekSeconds, setSeekSeconds] = useState(0);
  const [seekNonce, setSeekNonce] = useState(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Bookmarks form
  const [bmTimeInput, setBmTimeInput] = useState("00:00");
  const [bmLabelInput, setBmLabelInput] = useState("");
  const [bmBusy, setBmBusy] = useState(false);

  // Study with Gemini
  const [studyFocus, setStudyFocus] = useState("");
  const [studying, setStudying] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [minting, setMinting] = useState(false);

  // Add YouTube form
  const [ytUrl, setYtUrl] = useState("");
  const [ytTitle, setYtTitle] = useState("");
  const [ytNotes, setYtNotes] = useState("");
  const [ytAdding, setYtAdding] = useState(false);

  // Curated Frontier Picks
  const [curatedCatalog, setCuratedCatalog] = useState<CuratedVideoCatalogResponse | null>(null);
  const [curatedLoading, setCuratedLoading] = useState(false);
  const [curatedPackFilter, setCuratedPackFilter] = useState<string>("all");
  const [curatedInstalling, setCuratedInstalling] = useState<string | null>(null);

  // Explainer Studio form (Phase 2A)
  const [expTitle, setExpTitle] = useState("");
  const [expSource, setExpSource] = useState("");
  const [expSlidesCount, setExpSlidesCount] = useState(6);
  const [expVoice, setExpVoice] = useState("Kore");
  const [expStyle, setExpStyle] = useState("clear, engaging university educator");
  const [expRes, setExpRes] = useState<"720p" | "1080p">("720p");
  const [expDrafting, setExpDrafting] = useState(false);
  const [expNarrating, setExpNarrating] = useState(false);
  const [expRendering, setExpRendering] = useState(false);
  const [expPlayerView, setExpPlayerView] = useState<"slides" | "mp4">("slides");
  const [slideIdx, setSlideIdx] = useState(0);
  const [slidePlaying, setSlidePlaying] = useState(false);
  const [editingSlide, setEditingSlide] = useState(false);
  const [ytKitOpen, setYtKitOpen] = useState(false);
  const [ytKitCopied, setYtKitCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedAudioUrlRef = useRef<string>("");

  // Omni Visual Clip form (Phase 2C)
  const [omniTitle, setOmniTitle] = useState("");
  const [omniPrompt, setOmniPrompt] = useState("");
  const [omniDuration, setOmniDuration] = useState(8);
  const [omniRes, setOmniRes] = useState<"360p" | "720p" | "1080p">("720p");
  const [omniAspect, setOmniAspect] = useState<"16:9" | "9:16">("16:9");
  const [omniConfirmed, setOmniConfirmed] = useState(false);
  const [omniDispatching, setOmniDispatching] = useState(false);

  const visibleVideos = useMemo(
    () =>
      filterStudioVideos(videos, {
        query: searchQ,
        kind: kindFilter,
        studioId: scope.libraryMode ? studioFilter : "all",
      }),
    [videos, searchQ, kindFilter, scope.libraryMode, studioFilter]
  );

  const selectedVideo = useMemo(
    () => visibleVideos.find((v) => v.id === selectedId) || visibleVideos[0] || null,
    [visibleVideos, selectedId]
  );

  const studioFilterOptions = useMemo(() => {
    const counts = new Map<string, { id: string; name: string; count: number }>();
    for (const v of videos) {
      const existing = counts.get(v.factory_id);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(v.factory_id, {
          id: v.factory_id,
          name: v.factory_name || FACTORY_META_MAP[v.factory_id]?.name || v.factory_id,
          count: 1,
        });
      }
    }
    return Array.from(counts.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [videos]);

  const codexChapterOptions = useMemo(() => {
    const src = codexSources.find((s) => s.factoryId === codexTargetFactoryId);
    const chapters = src?.chapters || [];
    const intro = CODEX_INTRO_CHAPTERS[codexTargetFactoryId];
    if (intro && !chapters.some((c) => c.chapterNum === 0)) {
      return [
        { id: intro.id, unitId: intro.unitId, chapterNum: intro.chapterNum, title: intro.title },
        ...chapters,
      ];
    }
    return chapters;
  }, [codexSources, codexTargetFactoryId]);

  const loadVideos = useCallback(async () => {
    if (!drawerOpen) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await cogworksApi.listVideos({
        factory_id: scope.libraryMode ? undefined : scope.factoryId,
      });
      setVideos(res.videos || []);
      if (res.capabilities) setCapabilities(res.capabilities);
      setSelectedId((prev) => {
        if (scope.initialVideoId && res.videos.some((v) => v.id === scope.initialVideoId)) {
          return scope.initialVideoId;
        }
        if (prev && res.videos.some((v) => v.id === prev)) return prev;
        if (!scope.libraryMode && scope.contextKey) {
          const ctxMatch = res.videos.find((v) => v.context_key === scope.contextKey);
          if (ctxMatch) return ctxMatch.id;
        }
        return res.videos[0]?.id ?? null;
      });
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [drawerOpen, scope.libraryMode, scope.factoryId, scope.contextKey, scope.initialVideoId]);

  useEffect(() => {
    if (!drawerOpen || codexSources.length > 0) return;
    let cancelled = false;
    loadCodexSources().then((sources) => {
      if (!cancelled) setCodexSources(sources);
    });
    return () => {
      cancelled = true;
    };
  }, [drawerOpen, codexSources.length]);

  useEffect(() => {
    if (!scope.libraryMode) {
      setStudioFilter("all");
    }
  }, [scope.libraryMode]);

  useEffect(() => {
    if (!selectedVideo || codexSources.length === 0) return;
    const vidStudio = selectedVideo.factory_id;
    const hasStudioCodex =
      vidStudio !== "global" && codexSources.some((s) => s.factoryId === vidStudio);
    const nextFactory = hasStudioCodex ? vidStudio : codexSources[0]?.factoryId || "calculus";
    setCodexTargetFactoryId(nextFactory);
  }, [selectedVideo?.id, selectedVideo?.factory_id, codexSources]);

  useEffect(() => {
    if (codexChapterOptions.length === 0) {
      setCodexTargetChapterId("");
      return;
    }
    const ctxKey = (selectedVideo?.context_key || "").trim();
    const matched = ctxKey
      ? codexChapterOptions.find((c) => c.id === ctxKey || c.unitId === ctxKey)
      : undefined;
    const preferred =
      matched || codexChapterOptions.find((c) => c.chapterNum === 1) || codexChapterOptions[0];
    setCodexTargetChapterId(preferred.id);
  }, [codexChapterOptions, selectedVideo?.id, selectedVideo?.context_key]);

  useEffect(() => {
    if (!drawerOpen) {
      setSlidePlaying(false);
      window.speechSynthesis?.cancel();
      return;
    }
    setTab(scope.initialTab || "shelf");
    setStatusMsg("");
    setErrorMsg("");
    const baseTopic = scope.contextTitle || scope.factoryName || "Core Concept";
    setExpTitle(`${baseTopic} — Visual Explainer`);
    setExpSource(scope.sourceText || `Explain the core mechanism, key intuition, and common traps behind ${baseTopic}.`);
    setOmniTitle(`${baseTopic} — Visual Intuition`);
    setOmniPrompt(
      `Cinematic educational visualization of ${baseTopic} (${scope.factoryName}): smooth camera motion, luminous dark studio aesthetic, crisp physical clarity, no text overlays.`
    );
    setOmniConfirmed(false);
  }, [drawerOpen, scope]);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  const loadCurated = useCallback(async () => {
    if (!drawerOpen) return;
    setCuratedLoading(true);
    try {
      const catalog = await cogworksApi.listCuratedVideos(
        scope.libraryMode ? undefined : scope.factoryId
      );
      setCuratedCatalog(catalog);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setCuratedLoading(false);
    }
  }, [drawerOpen, scope.libraryMode, scope.factoryId]);

  useEffect(() => {
    if (drawerOpen && tab === "curated") {
      loadCurated();
    }
  }, [drawerOpen, tab, loadCurated]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeVideoStudio();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [drawerOpen, closeVideoStudio]);

  // Reset per-video player defaults when selection changes
  useEffect(() => {
    loadedAudioUrlRef.current = "";
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
    }
    if (!selectedVideo) return;
    setSeekSeconds(selectedVideo.start_seconds || 0);
    setSeekNonce((n) => n + 1);
    setSlideIdx(0);
    setSlidePlaying(false);
    setEditingSlide(false);
    setExpPlayerView(selectedVideo.kind === "explainer" && selectedVideo.media_url ? "mp4" : "slides");
    window.speechSynthesis?.cancel();
  }, [selectedVideo?.id]);

  // Reset loaded audio ref when slide index changes so next slide starts cleanly at 0:00
  useEffect(() => {
    loadedAudioUrlRef.current = "";
  }, [slideIdx]);

  // Ensure Interactive Slide audio never overlaps MP4 view or other drawer tabs
  useEffect(() => {
    if (tab !== "shelf" || expPlayerView === "mp4") {
      setSlidePlaying(false);
      window.speechSynthesis?.cancel();
      if (audioRef.current) audioRef.current.pause();
    }
  }, [tab, expPlayerView]);

  // Background polling for rendering / generating jobs
  useEffect(() => {
    if (!drawerOpen || !selectedVideo) return;
    if (selectedVideo.status !== "rendering" && selectedVideo.status !== "generating") return;
    const timer = window.setInterval(async () => {
      try {
        const fresh = await cogworksApi.getVideo(selectedVideo.id);
        setVideos((prev) => prev.map((v) => (v.id === fresh.id ? fresh : v)));
        if (fresh.status === "ready") {
          setStatusMsg(fresh.kind === "explainer" ? "YouTube-ready MP4 rendered!" : "Gemini Omni visual clip ready!");
          if (fresh.kind === "explainer" && fresh.media_url) setExpPlayerView("mp4");
          refreshVideoCounts();
        } else if (fresh.status === "failed") {
          setErrorMsg(fresh.error_message || "Background video job failed.");
        }
      } catch {
        // ignore transient poll error
      }
    }, 2500);
    return () => window.clearInterval(timer);
  }, [drawerOpen, selectedVideo?.id, selectedVideo?.status, refreshVideoCounts]);

  // Interactive Slide-Video playback controller (Gemini WAV audio OR browser speech fallback)
  const slides: ExplainerSlide[] = useMemo(
    () => (selectedVideo?.storyboard?.slides as ExplainerSlide[]) || [],
    [selectedVideo?.storyboard?.slides]
  );

  useEffect(() => {
    if (
      !drawerOpen ||
      tab !== "shelf" ||
      expPlayerView !== "slides" ||
      !slidePlaying ||
      !selectedVideo ||
      selectedVideo.kind !== "explainer" ||
      slides.length === 0
    ) {
      window.speechSynthesis?.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    const curSlide = slides[slideIdx];
    if (!curSlide) {
      setSlidePlaying(false);
      return;
    }

    const advance = () => {
      if (slideIdx + 1 < slides.length) {
        loadedAudioUrlRef.current = "";
        setSlideIdx((i) => i + 1);
      } else {
        setSlidePlaying(false);
      }
    };

    const rawAudioUrl = curSlide.audio_url || "";
    const slideAudioUrl = rawAudioUrl
      ? `${rawAudioUrl}?v=${encodeURIComponent(selectedVideo.updated_at || "")}`
      : "";

    if (slideAudioUrl && audioRef.current) {
      const el = audioRef.current;
      if (loadedAudioUrlRef.current !== slideAudioUrl) {
        el.src = slideAudioUrl;
        el.currentTime = 0;
        loadedAudioUrlRef.current = slideAudioUrl;
      }
      el.onended = advance;
      el.play().catch((err) => {
        if ((err as DOMException)?.name === "AbortError") return;
        setErrorMsg(`Slide audio playback failed: ${(err as Error)?.message || "check speaker/autoplay permission"}`);
        setSlidePlaying(false);
      });
      return () => {
        el.onended = null;
      };
    }

    if ("speechSynthesis" in window && curSlide.narration) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(curSlide.narration);
      utter.rate = 1.0;
      utter.onend = advance;
      utter.onerror = advance;
      window.speechSynthesis.speak(utter);
      return () => window.speechSynthesis.cancel();
    }

    const timer = window.setTimeout(advance, Math.max(4000, (curSlide.duration_sec || 6) * 1000));
    return () => window.clearTimeout(timer);
  }, [drawerOpen, tab, expPlayerView, slidePlaying, slideIdx, selectedVideo?.id, selectedVideo?.kind, selectedVideo?.updated_at, slides]);

  if (!drawerOpen) return null;

  const ytPreview = parseYoutubePreview(ytUrl);
  const topicQuery = `${scope.contextTitle || scope.factoryName}`.trim() || "physics intuition";
  const ytSearchLinks = [
    { label: `${topicQuery} intuition`, q: `${topicQuery} intuition explained` },
    { label: `${topicQuery} visual lecture`, q: `${topicQuery} visual lecture` },
    { label: `${topicQuery} deep dive`, q: `${topicQuery} deep dive` },
  ];

  const jumpToSeconds = (sec: number) => {
    setSeekSeconds(Math.max(0, sec));
    setSeekNonce((n) => n + 1);
  };

  const handlePinYoutube = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ytUrl.trim()) return;
    setYtAdding(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const created = await cogworksApi.addYoutubeVideo({
        url: ytUrl.trim(),
        factory_id: scope.libraryMode ? "global" : scope.factoryId,
        context_key: scope.contextKey || "general",
        context_title: scope.contextTitle || scope.factoryName,
        title: ytTitle.trim(),
        notes: ytNotes.trim(),
      });
      setVideos((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setYtUrl("");
      setYtTitle("");
      setYtNotes("");
      setTab("shelf");
      setStatusMsg(`Pinned "${created.title}".`);
      refreshVideoCounts();
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setYtAdding(false);
    }
  };

  const handleAddBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVideo || !bmLabelInput.trim()) return;
    setBmBusy(true);
    setErrorMsg("");
    try {
      const secs = parseTimestampInput(bmTimeInput);
      const updated = await cogworksApi.addVideoBookmark(selectedVideo.id, {
        seconds: secs,
        label: bmLabelInput.trim(),
      });
      setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      setBmLabelInput("");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBmBusy(false);
    }
  };

  const handleDeleteBookmark = async (bmId: string) => {
    if (!selectedVideo) return;
    try {
      const updated = await cogworksApi.deleteVideoBookmark(selectedVideo.id, bmId);
      setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleStudyVideo = async (forceRefresh = false) => {
    if (!selectedVideo) return;
    setStudying(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const updated = await cogworksApi.studyYoutubeVideo(selectedVideo.id, {
        focus_prompt: studyFocus.trim(),
        force_refresh: forceRefresh,
      });
      setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      setStatusMsg("Gemini study pack saved.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setStudying(false);
    }
  };

  const handlePromoteCodex = async () => {
    if (!selectedVideo) return;
    setPromoting(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const targetFactory = codexTargetFactoryId || undefined;
      const targetChapter =
        codexTargetChapterId || selectedVideo.context_key || scope.contextKey || "general";
      const res = await cogworksApi.promoteVideoToCodex(selectedVideo.id, {
        factory_id: targetFactory,
        chapter_id: targetChapter,
      });
      window.dispatchEvent(
        new CustomEvent("cogworks:codex-notes-refresh", {
          detail: { factoryId: res.note.factory_id, chapterId: res.note.chapter_id },
        })
      );
      const studioName =
        FACTORY_META_MAP[res.note.factory_id]?.name || res.note.factory_id;
      setStatusMsg(`Added "${res.note.heading}" to ${studioName} Living Codex!`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setPromoting(false);
    }
  };

  const handleTeachFeynmanVideo = () => {
    if (!selectedVideo) return;
    const sourceFactory =
      selectedVideo.factory_id !== "global"
        ? selectedVideo.factory_id
        : codexTargetFactoryId || "calculus";
    const payload = {
      concept_title: selectedVideo.title,
      source_factory_id: sourceFactory,
    };
    try {
      window.sessionStorage.setItem("cogworks_pending_feynman_topic_v1", JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("cogworks:feynman-load", { detail: payload }));
    closeVideoStudio();
    launchFactory("feynman", false, "teach");
  };

  const handleAskAthenaSideBySide = () => {
    if (!selectedVideo) return;
    const slideCtx = selectedVideo.kind === "explainer" ? activeSlide : null;
    if (selectedVideo.kind === "youtube" || selectedVideo.media_url) {
      openPiP(selectedVideo, seekSeconds, { dockLeft: true });
    } else {
      closeVideoStudio();
    }
    openAthena(buildVideoAthenaRequest(selectedVideo, slideCtx));
  };

  const handleMintSrs = async () => {
    if (!selectedVideo) return;
    setMinting(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await cogworksApi.mintVideoSrsCards(selectedVideo.id, {
        unit_id: selectedVideo.context_key || "video-study",
      });
      setStatusMsg(`Minted ${res.created_count} SM-2 flashcards to ${selectedVideo.factory_name}!`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setMinting(false);
    }
  };

  const handleDraftExplainer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expSource.trim()) return;
    setExpDrafting(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const created = await cogworksApi.draftExplainerVideo({
        factory_id: scope.libraryMode ? "global" : scope.factoryId,
        context_key: scope.contextKey || "general",
        context_title: scope.contextTitle || scope.factoryName,
        title: expTitle.trim(),
        source_text: expSource.trim(),
        target_slides: expSlidesCount,
        voice: expVoice,
        style: expStyle,
        resolution: expRes,
      });
      setVideos((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setTab("shelf");
      setExpPlayerView("slides");
      setStatusMsg("Storyboard drafted! Preview live, synthesize Gemini TTS, or render MP4.");
      refreshVideoCounts();
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setExpDrafting(false);
    }
  };

  const handleNarrateExplainer = async () => {
    if (!selectedVideo) return;
    setExpNarrating(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const updated = await cogworksApi.narrateExplainerVideo(selectedVideo.id);
      setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      setStatusMsg("Synthesized Gemini 3.8 TTS narration for all slides.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setExpNarrating(false);
    }
  };

  const handleRenderExplainer = async () => {
    if (!selectedVideo) return;
    setExpRendering(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const updated = await cogworksApi.renderExplainerVideo(selectedVideo.id, false);
      setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      setStatusMsg("Rendering YouTube-ready 16:9 MP4...");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setExpRendering(false);
    }
  };

  const handleSaveSlideEdits = async (patchSlide: Partial<ExplainerSlide>) => {
    if (!selectedVideo || !slides[slideIdx]) return;
    const nextSlides = slides.map((s, idx) => (idx === slideIdx ? { ...s, ...patchSlide } : s));
    const nextStoryboard = { ...(selectedVideo.storyboard || {}), slides: nextSlides };
    try {
      const updated = await cogworksApi.updateVideo(selectedVideo.id, { storyboard: nextStoryboard });
      setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleReorderSlide = async (delta: -1 | 1) => {
    if (!selectedVideo) return;
    const targetIdx = slideIdx + delta;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const nextSlides = reorderExplainerSlides(slides, slideIdx, targetIdx);
    const nextStoryboard = { ...(selectedVideo.storyboard || {}), slides: nextSlides };
    try {
      const updated = await cogworksApi.updateVideo(selectedVideo.id, { storyboard: nextStoryboard });
      setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      setSlideIdx(targetIdx);
      setStatusMsg(`Moved slide to position ${targetIdx + 1}.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleDeleteSlide = async () => {
    if (!selectedVideo || slides.length <= 1) return;
    const nextSlides = deleteExplainerSlide(slides, slideIdx);
    const nextIdx = Math.min(slideIdx, nextSlides.length - 1);
    const nextStoryboard = { ...(selectedVideo.storyboard || {}), slides: nextSlides };
    try {
      const updated = await cogworksApi.updateVideo(selectedVideo.id, { storyboard: nextStoryboard });
      setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      setSlideIdx(nextIdx);
      setStatusMsg("Removed slide from storyboard.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleGenerateOmni = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!omniConfirmed || !omniTitle.trim() || !omniPrompt.trim()) return;
    setOmniDispatching(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const created = await cogworksApi.generateOmniClip({
        factory_id: scope.libraryMode ? "global" : scope.factoryId,
        context_key: scope.contextKey || "general",
        context_title: scope.contextTitle || scope.factoryName,
        title: omniTitle.trim(),
        prompt: omniPrompt.trim(),
        duration_sec: omniDuration,
        resolution: omniRes,
        aspect_ratio: omniAspect,
        confirm: true,
      });
      setVideos((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setTab("shelf");
      setOmniConfirmed(false);
      setStatusMsg("Gemini Omni 1.2 Flash clip generation started...");
      refreshVideoCounts();
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setOmniDispatching(false);
    }
  };

  const handleDeleteVideo = async (videoId: number) => {
    try {
      await cogworksApi.deleteVideo(videoId);
      setVideos((prev) => prev.filter((v) => v.id !== videoId));
      if (selectedId === videoId) setSelectedId(null);
      setConfirmDeleteId(null);
      setStatusMsg("Removed video and local cached assets.");
      refreshVideoCounts();
      if (curatedCatalog) loadCurated();
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleInstallCurated = async (opts: { packId?: string; item?: CuratedVideoItem }) => {
    const busyKey = opts.item ? opts.item.youtube_id : opts.packId || "all";
    setCuratedInstalling(busyKey);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await cogworksApi.installCuratedVideos(
        opts.item ? { youtube_ids: [opts.item.youtube_id] } : { pack_id: opts.packId || "all" }
      );
      await loadVideos();
      await loadCurated();
      refreshVideoCounts();
      if (opts.item) {
        const installedRow = res.installed[0];
        if (installedRow) {
          setSelectedId(installedRow.id);
        }
        setStatusMsg(
          res.installed_count > 0
            ? `Pinned "${opts.item.title}" to ${opts.item.factory_name}.`
            : `"${opts.item.title}" is already in your library.`
        );
      } else {
        setStatusMsg(
          res.installed_count > 0
            ? `Pinned ${res.installed_count} frontier talks into your library${res.skipped_count > 0 ? ` (${res.skipped_count} already pinned)` : ""}.`
            : "All matching Frontier Picks are already pinned."
        );
      }
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setCuratedInstalling(null);
    }
  };

  const handleWatchCurated = (item: CuratedVideoItem) => {
    const matched = videos.find((v) => v.youtube_id === item.youtube_id);
    if (matched) {
      setSelectedId(matched.id);
      setTab("shelf");
      return;
    }
    setLibraryMode(true);
    setTab("shelf");
    cogworksApi
      .listVideos({ q: item.youtube_id })
      .then((res) => {
        const found = res.videos.find((v) => v.youtube_id === item.youtube_id);
        if (found) setSelectedId(found.id);
      })
      .catch(() => {});
  };

  const handleCopyYoutubeKit = (meta: Partial<YouTubeUploadMeta>) => {
    const tags = (meta.tags || []).join(", ");
    const bundle = [
      `TITLE:\n${meta.title || selectedVideo?.title || ""}`,
      `\nDESCRIPTION:\n${meta.description || ""}`,
      meta.chapters_text && !(meta.description || "").includes(meta.chapters_text)
        ? `\nCHAPTERS:\n${meta.chapters_text}`
        : "",
      tags ? `\nTAGS:\n${tags}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    navigator.clipboard?.writeText(bundle);
    setYtKitCopied(true);
    window.setTimeout(() => setYtKitCopied(false), 2000);
  };

  const activeSlide = slides[slideIdx];
  const ytMeta = selectedVideo?.youtube_meta || {};

  return (
    <div
      data-video-drawer="true"
      className={`fixed inset-0 z-50 transition-colors ${
        glass.isFrosted ? "bg-black/18" : "bg-black/65 backdrop-blur-[2px]"
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeVideoStudio();
      }}
    >
      <div
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        className="cw-glass-surface fixed inset-0 sm:inset-y-3 sm:right-3 sm:left-auto flex w-full sm:w-[min(95vw,42rem)] flex-col overflow-hidden rounded-none border-0 sm:rounded-2xl sm:border sm:border-white/15 pb-[env(safe-area-inset-bottom)] sm:pb-0 transition-[background-color,backdrop-filter] duration-200"
      >
        <audio ref={audioRef} className="hidden" />

        {/* Drawer Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Film className="h-4 w-4 shrink-0 text-cyan-400" />
              <h2 className="truncate text-sm font-bold text-white">
                {scope.libraryMode
                  ? "CogWorks Media Library"
                  : `${scope.factoryName}${scope.contextTitle && scope.contextTitle !== scope.factoryName ? ` · ${scope.contextTitle}` : ""}`}
              </h2>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              YouTube Shelf, Gemini Video Study, Narrated Explainers &amp; Omni Visual Clips
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {scope.factoryId !== "global" && (
              <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setLibraryMode(false)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    !scope.libraryMode ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400 hover:text-white"
                  }`}
                >
                  This Studio
                </button>
                <button
                  type="button"
                  onClick={() => setLibraryMode(true)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    scope.libraryMode ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400 hover:text-white"
                  }`}
                >
                  All Studios
                </button>
              </div>
            )}
            <GlassOpacityControl
              glassOpacity={glass.glassOpacity}
              lastFrosted={glass.lastFrosted}
              isFrosted={glass.isFrosted}
              onUpdateOpacity={glass.updateGlassOpacity}
              onToggleMode={glass.toggleGlassMode}
              accent="cyan"
              ariaLabel="Media Library background opacity"
            />
            <button
              type="button"
              onClick={closeVideoStudio}
              aria-label="Close Video Studio"
              className="rounded-xl border border-slate-700 bg-slate-950 p-1.5 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 bg-slate-950/70 px-4 py-2">
          {([
            { id: "shelf", label: `Watch & Shelf (${videos.length})`, icon: <Play className="h-3.5 w-3.5" /> },
            { id: "add", label: "+ Add YouTube", icon: <Youtube className="h-3.5 w-3.5" /> },
            { id: "curated", label: "Frontier Picks", icon: <Compass className="h-3.5 w-3.5" /> },
            { id: "explainer", label: "Explainer Studio", icon: <Clapperboard className="h-3.5 w-3.5" /> },
            { id: "omni", label: "Visual Clip", icon: <Wand2 className="h-3.5 w-3.5" /> },
          ] as { id: VideoDrawerTab; label: string; icon: React.ReactNode }[]).map((t) => (
            <button
              key={t.id}
              type="button"
              data-video-tab={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                tab === t.id
                  ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-100"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Status / Error Bar */}
        {(statusMsg || errorMsg) && (
          <div className="border-b border-slate-800 px-4 py-2 text-xs">
            {statusMsg && <div className="text-emerald-300">{statusMsg}</div>}
            {errorMsg && <div className="text-rose-300">{errorMsg}</div>}
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {/* ── TAB 1: WATCH & SHELF ── */}
          {tab === "shelf" && (
            <>
              {videos.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[160px]">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="text"
                      value={searchQ}
                      onChange={(e) => setSearchQ(e.target.value)}
                      placeholder={scope.libraryMode ? "Filter Media Library..." : "Filter studio videos..."}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                  <select
                    value={kindFilter}
                    onChange={(e) => setKindFilter(e.target.value)}
                    aria-label="Filter by video type"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                  >
                    <option value="all">All Types</option>
                    <option value="youtube">YouTube</option>
                    <option value="explainer">Explainers</option>
                    <option value="omni_clip">Omni Clips</option>
                  </select>
                  {scope.libraryMode && studioFilterOptions.length > 1 && (
                    <select
                      value={studioFilter}
                      onChange={(e) => setStudioFilter(e.target.value)}
                      aria-label="Filter by studio"
                      data-video-studio-filter="true"
                      className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                    >
                      <option value="all">All Studios ({videos.length})</option>
                      {studioFilterOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.name} ({opt.count})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {videos.length > 0 && visibleVideos.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-5 text-center space-y-2.5 text-xs">
                  <div className="font-semibold text-slate-200">No videos match the current filters</div>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQ("");
                      setKindFilter("all");
                      setStudioFilter("all");
                    }}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 font-semibold text-cyan-200 hover:border-cyan-500/50"
                  >
                    Reset Filters
                  </button>
                </div>
              )}

              {loading && videos.length === 0 && (
                <div className="flex items-center justify-center py-12 text-xs text-slate-400">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-cyan-400" />
                  Loading studio videos...
                </div>
              )}

              {!loading && videos.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-6 text-center space-y-3">
                  <Film className="mx-auto h-7 w-7 text-cyan-400/80" />
                  <div className="text-sm font-semibold text-white">No videos pinned here yet</div>
                  <p className="mx-auto max-w-md text-xs text-slate-400">
                    Pin a YouTube lecture to study it with Gemini, draft a Narrated Chapter Explainer, or generate a Gemini Omni intuition clip.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setTab("add")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/45 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                    >
                      <Youtube className="h-3.5 w-3.5" />
                      Pin YouTube
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("explainer")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                    >
                      <Clapperboard className="h-3.5 w-3.5" />
                      Draft Explainer
                    </button>
                  </div>
                </div>
              )}

              {/* Active Video Theater Stage */}
              {selectedVideo && (
                <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                            selectedVideo.kind === "youtube"
                              ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
                              : selectedVideo.kind === "explainer"
                              ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                              : "border-purple-500/40 bg-purple-500/15 text-purple-200"
                          }`}
                        >
                          {selectedVideo.kind === "youtube"
                            ? "YouTube"
                            : selectedVideo.kind === "explainer"
                            ? "Narrated Explainer"
                            : "Omni Clip"}
                        </span>
                        {selectedVideo.channel_name && (
                          <span className="text-[11px] text-slate-400">{selectedVideo.channel_name}</span>
                        )}
                        {selectedVideo.duration_seconds > 0 && (
                          <span className="font-mono text-[11px] text-slate-400">
                            {fmtSeconds(selectedVideo.duration_seconds)}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-white">{selectedVideo.title}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        data-video-ask-athena="true"
                        onClick={handleAskAthenaSideBySide}
                        title={
                          selectedVideo.kind === "youtube" || selectedVideo.media_url
                            ? "Pop video into floating PiP and open Athena side-by-side"
                            : "Ask Athena about this video"
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Ask Athena</span>
                      </button>
                      {(selectedVideo.kind === "youtube" || selectedVideo.media_url) && (
                        <button
                          type="button"
                          onClick={() => openPiP(selectedVideo, seekSeconds)}
                          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                          title="Detach into floating PiP mini-player so you can read & use Play Labs"
                        >
                          <PictureInPicture2 className="h-3.5 w-3.5" />
                          <span>Pop-Out PiP</span>
                        </button>
                      )}
                      {scope.libraryMode && selectedVideo.factory_id !== "global" && (
                        <button
                          type="button"
                          data-video-open-studio="true"
                          onClick={() => {
                            closeVideoStudio();
                            launchFactory(selectedVideo.factory_id);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/22"
                          title={`Open ${selectedVideo.factory_name}`}
                        >
                          <span>Open Studio</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                      {selectedVideo.kind === "youtube" && selectedVideo.source_url && (
                        <a
                          href={selectedVideo.source_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>YouTube</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Player Surface */}
                  {selectedVideo.kind === "youtube" && selectedVideo.youtube_id && (
                    <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
                      <iframe
                        key={`${selectedVideo.id}-${seekSeconds}-${seekNonce}`}
                        src={`https://www.youtube-nocookie.com/embed/${selectedVideo.youtube_id}?start=${seekSeconds}&rel=0`}
                        title={selectedVideo.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="aspect-video w-full border-0"
                      />
                    </div>
                  )}

                  {selectedVideo.kind === "omni_clip" && (
                    <div className="space-y-2">
                      {selectedVideo.status === "generating" ? (
                        <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-xl border border-purple-500/35 bg-slate-950 p-4 text-center">
                          <Loader2 className="h-7 w-7 animate-spin text-purple-400" />
                          <div className="text-xs font-semibold text-purple-200">
                            Generating with Gemini Omni 1.2 Flash...
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {selectedVideo.clip_config?.resolution || "720p"} ·{" "}
                            {selectedVideo.clip_config?.duration_sec || selectedVideo.duration_seconds}s ·{" "}
                            {selectedVideo.clip_config?.aspect_ratio || "16:9"}
                          </div>
                        </div>
                      ) : selectedVideo.status === "failed" ? (
                        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                          {selectedVideo.error_message || "Clip generation failed."}
                        </div>
                      ) : selectedVideo.media_url ? (
                        <>
                          <video
                            controls
                            loop
                            playsInline
                            src={selectedVideo.media_url}
                            className="aspect-video w-full rounded-xl border border-slate-800 bg-black"
                          />
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={`${selectedVideo.media_url}?download=true`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-500/50"
                            >
                              <Download className="h-3.5 w-3.5 text-cyan-400" />
                              Download MP4
                            </a>
                          </div>
                        </>
                      ) : null}
                    </div>
                  )}

                  {selectedVideo.kind === "explainer" && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setExpPlayerView("slides")}
                            className={`rounded-lg px-2.5 py-1 font-semibold ${
                              expPlayerView === "slides" ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400"
                            }`}
                          >
                            Interactive Slides ({slides.length})
                          </button>
                          <button
                            type="button"
                            disabled={!selectedVideo.media_url}
                            onClick={() => setExpPlayerView("mp4")}
                            className={`rounded-lg px-2.5 py-1 font-semibold ${
                              expPlayerView === "mp4"
                                ? "bg-emerald-500/20 text-emerald-200"
                                : "text-slate-400 disabled:opacity-40"
                            }`}
                          >
                            Rendered MP4 {selectedVideo.media_url ? "Ready" : "(Unrendered)"}
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={expNarrating || !capabilities.has_gemini_key}
                            onClick={handleNarrateExplainer}
                            title={
                              capabilities.has_gemini_key
                                ? "Generate spoken narration WAVs with Gemini 3.8 Flash TTS"
                                : "Configure Gemini API key in AI Settings to synthesize Gemini TTS"
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-45"
                          >
                            {expNarrating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Volume2 className="h-3 w-3" />}
                            <span>Gemini TTS</span>
                          </button>
                          <button
                            type="button"
                            disabled={expRendering || selectedVideo.status === "rendering" || !capabilities.has_ffmpeg}
                            onClick={handleRenderExplainer}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-45"
                          >
                            {expRendering || selectedVideo.status === "rendering" ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Clapperboard className="h-3 w-3" />
                            )}
                            <span>{selectedVideo.status === "rendering" ? "Rendering..." : "Render MP4"}</span>
                          </button>
                        </div>
                      </div>

                      {selectedVideo.status === "failed" && selectedVideo.error_message && (
                        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-200">
                          {selectedVideo.error_message}
                        </div>
                      )}

                      {expPlayerView === "mp4" && selectedVideo.media_url ? (
                        <video
                          key={`exp-mp4-${selectedVideo.id}-${selectedVideo.updated_at || ""}`}
                          controls
                          playsInline
                          src={`${selectedVideo.media_url}?v=${encodeURIComponent(selectedVideo.updated_at || "")}`}
                          className="aspect-video w-full rounded-xl border border-slate-800 bg-black"
                        />
                      ) : activeSlide ? (
                        <div className="space-y-2 rounded-xl border border-slate-800 bg-[#070b14] p-4">
                          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                            <span>
                              Slide {slideIdx + 1} / {slides.length}
                              {activeSlide.audio_url ? " · Gemini TTS Audio" : " · Browser Voice Preview"}
                            </span>
                            <span className="font-mono text-slate-400">{fmtSeconds(activeSlide.start_sec || 0)}</span>
                          </div>
                          <h4 className="text-base font-bold text-white">{activeSlide.title}</h4>
                          {activeSlide.equation && (
                            <div className="rounded-xl border border-cyan-500/30 bg-slate-900/90 px-3 py-2 text-xs text-cyan-100">
                              <RichTutorText content={`$${activeSlide.equation.replace(/^\$+|\$+$/g, "")}$`} />
                            </div>
                          )}
                          <ul className="space-y-1.5 text-xs text-slate-200">
                            {(activeSlide.bullets || []).map((b, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                                <div className="min-w-0 flex-1">
                                  <RichTutorText content={b} />
                                </div>
                              </li>
                            ))}
                          </ul>
                          {activeSlide.callout && (
                            <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-[11px] text-slate-300">
                              <span className="font-semibold text-amber-300">Insight: </span>
                              {activeSlide.callout}
                            </div>
                          )}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSlidePlaying(false);
                                  setSlideIdx((i) => Math.max(0, i - 1));
                                }}
                                disabled={slideIdx === 0}
                                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 disabled:opacity-40"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setSlidePlaying((p) => !p)}
                                className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                              >
                                {slidePlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                                <span>{slidePlaying ? "Pause" : "Play Slides"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSlidePlaying(false);
                                  setSlideIdx((i) => Math.min(slides.length - 1, i + 1));
                                }}
                                disabled={slideIdx >= slides.length - 1}
                                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 disabled:opacity-40"
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleReorderSlide(-1)}
                                disabled={slideIdx === 0}
                                title="Move slide earlier"
                                className="rounded-lg border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white disabled:opacity-35"
                              >
                                <ArrowLeft className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReorderSlide(1)}
                                disabled={slideIdx >= slides.length - 1}
                                title="Move slide later"
                                className="rounded-lg border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white disabled:opacity-35"
                              >
                                <ArrowRight className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={handleDeleteSlide}
                                disabled={slides.length <= 1}
                                title="Delete current slide"
                                className="rounded-lg border border-slate-700 bg-slate-900 p-1 text-slate-400 hover:border-rose-500/45 hover:text-rose-300 disabled:opacity-35"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingSlide((v) => !v)}
                                className="ml-1 text-[11px] font-semibold text-cyan-300 hover:underline"
                              >
                                {editingSlide ? "Done Editing" : "Edit Slide Script"}
                              </button>
                            </div>
                          </div>

                          {editingSlide && (
                            <div className="space-y-2 border-t border-slate-800 pt-2 text-xs">
                              <input
                                type="text"
                                value={activeSlide.title}
                                onChange={(e) => handleSaveSlideEdits({ title: e.target.value })}
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                                placeholder="Slide headline"
                              />
                              <textarea
                                rows={3}
                                value={activeSlide.narration}
                                onChange={(e) => handleSaveSlideEdits({ narration: e.target.value })}
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-200"
                                placeholder="Voiceover narration script"
                              />
                            </div>
                          )}
                        </div>
                      ) : null}

                      {selectedVideo.media_url && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handleTeachFeynmanVideo}
                            data-video-teach-feynman="true"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/22"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Teach Back in Feynman</span>
                          </button>
                          <a
                            href={`${selectedVideo.media_url}?download=true`}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download YouTube MP4
                          </a>
                          {selectedVideo.thumbnail_url && (
                            <a
                              href={selectedVideo.thumbnail_url}
                              download={`thumb_${selectedVideo.id}.png`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-500/50"
                            >
                              <ImageIcon className="h-3.5 w-3.5 text-cyan-400" />
                              Thumbnail PNG
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Timestamp Bookmarks */}
                  {(selectedVideo.kind === "youtube" || selectedVideo.media_url) && (
                    <div className="space-y-2 border-t border-slate-800/80 pt-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Timestamp Bookmarks
                      </div>
                      {selectedVideo.bookmarks.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {selectedVideo.bookmarks.map((bm) => (
                            <div
                              key={bm.id}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px]"
                            >
                              <button
                                type="button"
                                onClick={() => jumpToSeconds(bm.seconds)}
                                className="inline-flex items-center gap-1.5 text-left hover:text-cyan-300"
                              >
                                <span className="font-mono font-bold text-cyan-400">{bm.timestamp}</span>
                                <span className="text-slate-200">{bm.label}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteBookmark(bm.id)}
                                className="text-slate-500 hover:text-rose-400"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <form onSubmit={handleAddBookmark} className="flex flex-wrap gap-1.5">
                        <input
                          type="text"
                          value={bmTimeInput}
                          onChange={(e) => setBmTimeInput(e.target.value)}
                          placeholder="04:12"
                          className="w-20 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={bmLabelInput}
                          onChange={(e) => setBmLabelInput(e.target.value)}
                          placeholder="Bookmark label (e.g. Key derivation)"
                          className="flex-1 min-w-[140px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={bmBusy || !bmLabelInput.trim()}
                          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-45"
                        >
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          <span>Save</span>
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Phase 1 Gemini Study Panel (YouTube) */}
                  {selectedVideo.kind === "youtube" && (
                    <div className="space-y-2.5 border-t border-slate-800/80 pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Study With Gemini</span>
                        </div>
                        <button
                          type="button"
                          disabled={studying || !capabilities.has_gemini_key}
                          onClick={() => handleStudyVideo(Boolean(selectedVideo.study?.summary))}
                          title={
                            capabilities.has_gemini_key
                              ? "Generate timestamped outline, Codex note draft, and SM-2 cards"
                              : "Configure a Gemini API key in AI Settings to analyze YouTube URLs"
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/50 bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-100 hover:bg-indigo-500/30 disabled:opacity-45"
                        >
                          {studying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                          <span>{selectedVideo.study?.summary ? "Re-Analyze Video" : "Analyze Video"}</span>
                        </button>
                      </div>

                      <input
                        type="text"
                        value={studyFocus}
                        onChange={(e) => setStudyFocus(e.target.value)}
                        placeholder="Optional study focus (e.g. derive the loss function or emphasize historical traps)..."
                        className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                      />

                      {selectedVideo.study?.summary && (
                        <div className="space-y-2.5 rounded-xl border border-indigo-500/25 bg-slate-950/75 p-3 text-xs">
                          <p className="leading-relaxed text-slate-200">{selectedVideo.study.summary}</p>

                          {(selectedVideo.study.outline || []).length > 0 && (
                            <div className="space-y-1">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Clickable Outline
                              </div>
                              {selectedVideo.study.outline!.map((item, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => jumpToSeconds(item.seconds)}
                                  className="flex w-full items-start gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 px-2.5 py-1.5 text-left hover:border-cyan-500/45"
                                >
                                  <span className="shrink-0 font-mono text-[11px] font-bold text-cyan-400">
                                    {item.timestamp}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="font-semibold text-white">{item.title}</div>
                                    <div className="text-[11px] text-slate-400">{item.takeaway}</div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="space-y-2 border-t border-slate-800/80 pt-2">
                            {codexChapterOptions.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {selectedVideo.factory_id === "global" && (
                                  <select
                                    value={codexTargetFactoryId}
                                    onChange={(e) => setCodexTargetFactoryId(e.target.value)}
                                    aria-label="Target Codex studio"
                                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 focus:border-emerald-500 focus:outline-none"
                                  >
                                    {codexSources.map((s) => (
                                      <option key={s.factoryId} value={s.factoryId}>
                                        {FACTORY_META_MAP[s.factoryId]?.name || s.factoryId}
                                      </option>
                                    ))}
                                  </select>
                                )}
                                <select
                                  value={codexTargetChapterId}
                                  onChange={(e) => setCodexTargetChapterId(e.target.value)}
                                  aria-label="Target Codex unit"
                                  data-video-codex-unit="true"
                                  className="min-w-[180px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 focus:border-emerald-500 focus:outline-none"
                                >
                                  {codexChapterOptions.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      Unit {c.chapterNum}: {c.title}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={promoting || !codexTargetChapterId}
                                onClick={handlePromoteCodex}
                                data-video-promote-codex="true"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-45"
                              >
                                {promoting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookOpen className="h-3.5 w-3.5" />}
                                <span>Add to Codex Unit</span>
                              </button>
                              <button
                                type="button"
                                disabled={minting || !(selectedVideo.study.flashcards || []).length}
                                onClick={handleMintSrs}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/45 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/25 disabled:opacity-45"
                              >
                                {minting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Layers className="h-3.5 w-3.5" />}
                                <span>Mint SM-2 Cards ({selectedVideo.study.flashcards?.length || 0})</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleTeachFeynmanVideo}
                                data-video-teach-feynman="true"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/12 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/22"
                              >
                                <Sparkles className="h-3.5 w-3.5" />
                                <span>Teach Back in Feynman</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* YouTube Upload Prep Kit (Explainers & Omni Clips) */}
                  {(selectedVideo.kind === "explainer" || selectedVideo.kind === "omni_clip") && (
                    <div className="border-t border-slate-800/80 pt-2.5">
                      <button
                        type="button"
                        onClick={() => setYtKitOpen((v) => !v)}
                        className="flex w-full items-center justify-between text-left text-[11px] font-bold uppercase tracking-wider text-slate-300 hover:text-white"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Youtube className="h-3.5 w-3.5 text-rose-400" />
                          <span>YouTube Upload Prep Kit</span>
                        </span>
                        {ytKitOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                      {ytKitOpen && (
                        <div className="mt-2 space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                          <div>
                            <div className="text-[10px] font-semibold uppercase text-slate-500">Title</div>
                            <div className="mt-0.5 text-white">{ytMeta.title || selectedVideo.title}</div>
                          </div>
                          {ytMeta.chapters_text && (
                            <div>
                              <div className="text-[10px] font-semibold uppercase text-slate-500">Chapters</div>
                              <pre className="mt-0.5 whitespace-pre-wrap font-mono text-[11px] text-cyan-200">
                                {ytMeta.chapters_text}
                              </pre>
                            </div>
                          )}
                          {(ytMeta.tags || []).length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {ytMeta.tags!.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopyYoutubeKit(ytMeta)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                          >
                            {ytKitCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            <span>{ytKitCopied ? "Copied Upload Kit!" : "Copy All for YouTube Upload"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Shelf Video List */}
              {visibleVideos.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Saved Videos ({visibleVideos.length})
                  </div>
                  {visibleVideos.map((v) => {
                    const active = selectedVideo?.id === v.id;
                    return (
                      <div
                        key={v.id}
                        className={`flex items-center gap-3 rounded-xl border p-2.5 transition ${
                          active
                            ? "border-cyan-500/60 bg-cyan-500/10"
                            : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedId(v.id)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                            {v.thumbnail_url ? (
                              <img src={v.thumbnail_url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-600">
                                <Film className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-bold text-white">{v.title}</div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                              <span className="uppercase text-cyan-300">{v.kind.replace("_", " ")}</span>
                              {scope.libraryMode && <span>· {v.factory_name}</span>}
                              {v.status !== "ready" && (
                                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-200">{v.status}</span>
                              )}
                            </div>
                          </div>
                        </button>

                        {scope.libraryMode && v.factory_id !== "global" && (
                          <button
                            type="button"
                            onClick={() => {
                              closeVideoStudio();
                              launchFactory(v.factory_id);
                            }}
                            title={`Open ${v.factory_name}`}
                            className="shrink-0 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] font-semibold text-emerald-200 hover:border-emerald-500/45"
                          >
                            Open
                          </button>
                        )}

                        {confirmDeleteId === v.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteVideo(v.id)}
                              className="rounded-lg border border-rose-500/50 bg-rose-500/20 px-2 py-1 text-[10px] font-bold text-rose-200 hover:bg-rose-500/30"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-slate-700 px-2 py-1 text-[10px] text-slate-300"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(v.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                            title="Remove video"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ── TAB 2: + ADD YOUTUBE ── */}
          {tab === "add" && (
            <div className="space-y-4">
              <form onSubmit={handlePinYoutube} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                  <Youtube className="h-4 w-4" />
                  <span>Pin Any YouTube Video</span>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300">YouTube URL or Video ID</label>
                  <input
                    type="text"
                    required
                    value={ytUrl}
                    onChange={(e) => setYtUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... or youtu.be/...?t=4m12s"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-rose-400 focus:outline-none"
                  />
                  {ytPreview && (
                    <div className="mt-1.5 text-[11px] text-emerald-300">
                      Detected ID: <span className="font-mono font-bold">{ytPreview.id}</span>
                      {ytPreview.start > 0 && ` · Starts at ${fmtSeconds(ytPreview.start)}`}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300">Custom Title (optional — auto-fills from YouTube)</label>
                  <input
                    type="text"
                    value={ytTitle}
                    onChange={(e) => setYtTitle(e.target.value)}
                    placeholder="Leave blank to fetch video title automatically"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300">Study Note (optional)</label>
                  <textarea
                    rows={2}
                    value={ytNotes}
                    onChange={(e) => setYtNotes(e.target.value)}
                    placeholder="Why you pinned this lecture or which timestamps to revisit..."
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={ytAdding || !ytUrl.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/45 bg-rose-500/20 px-4 py-2 text-xs font-bold text-rose-100 hover:bg-rose-500/30 disabled:opacity-45"
                >
                  {ytAdding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  <span>Pin to {scope.libraryMode ? "Media Library" : scope.factoryName}</span>
                </button>
              </form>

              <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Find on YouTube (Zero-Rot Chapter Launcher)
                </div>
                <p className="text-[11px] text-slate-400">
                  Launch a targeted search for this chapter or studio, copy the URL of the best lecture, and paste it above.
                </p>
                <div className="flex flex-wrap gap-2">
                  {ytSearchLinks.map((lnk) => (
                    <a
                      key={lnk.q}
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(lnk.q)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-rose-400/60 hover:text-white"
                    >
                      <Search className="h-3 w-3 text-rose-400" />
                      <span>{lnk.label}</span>
                      <ExternalLink className="h-3 w-3 text-slate-500" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2B: FRONTIER PICKS (CURATED NON-COMMERCIAL PACKS) ── */}
          {tab === "curated" && (
            <div className="space-y-4">
              {curatedLoading && !curatedCatalog ? (
                <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300">
                  <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
                  <span>Loading curated Frontier Packs...</span>
                </div>
              ) : curatedCatalog && curatedCatalog.packs.length > 0 ? (
                <>
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                          <Compass className="h-4 w-4 text-cyan-400" />
                          <span>Non-Commercial Frontier Library</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {curatedCatalog.total_pinned} of {curatedCatalog.total_videos} pinned across 5 envelope-pushing packs.
                        </p>
                      </div>

                      {(() => {
                        const activePack =
                          curatedPackFilter === "all"
                            ? null
                            : curatedCatalog.packs.find((p) => p.id === curatedPackFilter) || null;
                        const remaining = activePack
                          ? activePack.remaining_count
                          : curatedCatalog.remaining_total;
                        const busyKey = activePack ? activePack.id : "all";
                        return remaining > 0 ? (
                          <button
                            type="button"
                            disabled={curatedInstalling !== null}
                            onClick={() =>
                              handleInstallCurated({ packId: activePack ? activePack.id : "all" })
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
                          >
                            {curatedInstalling === busyKey ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Plus className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {activePack
                                ? `Pin Pack (${remaining})`
                                : `Pin All Remaining (${remaining})`}
                            </span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                            <Check className="h-3.5 w-3.5" />
                            <span>All Pinned</span>
                          </span>
                        );
                      })()}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCuratedPackFilter("all")}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                          curatedPackFilter === "all"
                            ? "border-cyan-500/55 bg-cyan-500/20 text-cyan-100"
                            : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                        }`}
                      >
                        All Packs ({curatedCatalog.total_videos})
                      </button>
                      {curatedCatalog.packs.map((pack) => (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => setCuratedPackFilter(pack.id)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                            curatedPackFilter === pack.id
                              ? "border-cyan-500/55 bg-cyan-500/20 text-cyan-100"
                              : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                          }`}
                        >
                          {pack.name} ({pack.pinned_count}/{pack.total_count})
                        </button>
                      ))}
                    </div>
                  </div>

                  {curatedCatalog.packs
                    .filter((p) => curatedPackFilter === "all" || p.id === curatedPackFilter)
                    .map((pack) => (
                      <div key={pack.id} className="space-y-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
                          <div>
                            <h3 className="text-xs font-bold text-slate-100">{pack.name}</h3>
                            <p className="text-[11px] text-slate-400">{pack.tagline}</p>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {pack.pinned_count}/{pack.total_count} pinned
                          </span>
                        </div>

                        <div className="space-y-2">
                          {pack.items.map((item) => (
                            <div
                              key={item.youtube_id}
                              className={`rounded-2xl border p-3 transition ${
                                item.matches_studio
                                  ? "border-cyan-500/45 bg-cyan-950/20"
                                  : "border-slate-800 bg-slate-900/70"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-slate-950 flex items-center justify-center text-slate-600">
                                  <img
                                    src={item.thumbnail_url}
                                    alt=""
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                                    <span className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-semibold text-cyan-200">
                                      {item.factory_name}
                                    </span>
                                    {item.matches_studio && (
                                      <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-200">
                                        This Studio
                                      </span>
                                    )}
                                    <span className="text-slate-400">
                                      {item.format === "explainer" ? "Explainer" : "Deep Talk"} ·{" "}
                                      {item.duration_label}
                                    </span>
                                  </div>

                                  <div className="mt-1 line-clamp-2 text-xs font-bold text-white">
                                    {item.title}
                                  </div>
                                  <div className="mt-0.5 text-[11px] font-medium text-indigo-300">
                                    {item.channel_name} · {item.context_title}
                                  </div>
                                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                                    {item.curator_note}
                                  </p>
                                </div>
                              </div>

                              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-2">
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  <span>Open on YouTube</span>
                                </a>

                                {item.already_pinned ? (
                                  <button
                                    type="button"
                                    onClick={() => handleWatchCurated(item)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                                  >
                                    <Check className="h-3 w-3" />
                                    <span>Pinned · Watch</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={curatedInstalling !== null}
                                    onClick={() => handleInstallCurated({ item })}
                                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/45 bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
                                  >
                                    {curatedInstalling === item.youtube_id ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <Plus className="h-3 w-3" />
                                    )}
                                    <span>Pin to {item.factory_name}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </>
              ) : (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400">
                  Frontier Packs require the local FastAPI backend (`cogworks.db`). Paste any YouTube URL under{" "}
                  <span className="font-semibold text-slate-200">+ Add YouTube</span> above.
                </div>
              )}
            </div>
          )}

          {/* ── TAB 3: EXPLAINER STUDIO (PHASE 2A) ── */}
          {tab === "explainer" && (
            <form onSubmit={handleDraftExplainer} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Clapperboard className="h-4 w-4" />
                <span>Narrated Chapter Explainer · YouTube Upload Ready</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Drafts crisp lecture slides + YouTube chapters/tags, previews live with Gemini 3.8 TTS or free browser voice, and exports 16:9 H.264 MP4 + PNG thumbnail.
              </p>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Explainer Title</label>
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Chapter / Concept Source Material</label>
                <textarea
                  rows={5}
                  required
                  value={expSource}
                  onChange={(e) => setExpSource(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <div>
                  <label className="text-[10px] font-semibold uppercase text-slate-400">Slides</label>
                  <select
                    value={expSlidesCount}
                    onChange={(e) => setExpSlidesCount(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value={4}>4 slides (~45s)</option>
                    <option value={6}>6 slides (~75s)</option>
                    <option value={8}>8 slides (~105s)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase text-slate-400">Gemini TTS Voice</label>
                  <select
                    value={expVoice}
                    onChange={(e) => setExpVoice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    {(capabilities.tts_voices || ["Kore", "Puck", "Charon", "Fenrir", "Aoede", "Leda"]).map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase text-slate-400">MP4 Resolution</label>
                  <select
                    value={expRes}
                    onChange={(e) => setExpRes(e.target.value as "720p" | "1080p")}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="720p">720p HD (Fast)</option>
                    <option value="1080p">1080p Full HD</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold uppercase text-slate-400">Narration Style</label>
                <select
                  value={expStyle}
                  onChange={(e) => setExpStyle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="clear, engaging university educator">Clear University Educator</option>
                  <option value="punchy, curious YouTube science explainer">Punchy YouTube Explainer</option>
                  <option value="calm documentary narrator">Calm Documentary</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={expDrafting || !expTitle.trim() || expSource.trim().length < 10}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-45"
              >
                {expDrafting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Clapperboard className="h-3.5 w-3.5" />}
                <span>Draft Storyboard &amp; YouTube Kit</span>
              </button>
            </form>
          )}

          {/* ── TAB 4: VISUAL CLIP (PHASE 2C · GEMINI OMNI 1.2 FLASH) ── */}
          {tab === "omni" && (
            <form onSubmit={handleGenerateOmni} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
                <Wand2 className="h-4 w-4" />
                <span>Generative Visual Clip · Gemini Omni 1.2 Flash</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Generates short intuition clips cached locally as MP4s under gitignored storage. Strictly on-demand with explicit confirmation.
              </p>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Clip Title</label>
                <input
                  type="text"
                  required
                  value={omniTitle}
                  onChange={(e) => setOmniTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Visual Prompt</label>
                <textarea
                  rows={4}
                  required
                  value={omniPrompt}
                  onChange={(e) => setOmniPrompt(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[10px] font-semibold uppercase text-slate-400">Duration</label>
                  <select
                    value={omniDuration}
                    onChange={(e) => setOmniDuration(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value={5}>5s</option>
                    <option value={8}>8s (Default)</option>
                    <option value={10}>10s</option>
                    <option value={12}>12s</option>
                    <option value={15}>15s</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase text-slate-400">Resolution</label>
                  <select
                    value={omniRes}
                    onChange={(e) => setOmniRes(e.target.value as "360p" | "720p" | "1080p")}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="360p">360p</option>
                    <option value="720p">720p (Default)</option>
                    <option value="1080p">1080p</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase text-slate-400">Aspect</label>
                  <select
                    value={omniAspect}
                    onChange={(e) => setOmniAspect(e.target.value as "16:9" | "9:16")}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="16:9">16:9 Landscape</option>
                    <option value="9:16">9:16 Vertical</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-purple-500/35 bg-purple-500/10 p-3 text-xs text-purple-100 space-y-2">
                <div className="font-semibold">
                  Render Spec: <span className="font-mono">{capabilities.omni_model}</span> · {omniRes} · {omniDuration}s · {omniAspect}
                </div>
                <label className="flex items-start gap-2 text-[11px] text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={omniConfirmed}
                    onChange={(e) => setOmniConfirmed(e.target.checked)}
                    className="mt-0.5 rounded border-slate-600 bg-slate-950 text-purple-500"
                  />
                  <span>
                    Confirm paid Gemini video generation request ({omniRes}, {omniDuration}s) and cache locally as MP4.
                  </span>
                </label>
              </div>

              {!capabilities.has_gemini_key && (
                <div className="text-xs text-amber-300">
                  Configure your Gemini API key in AI Settings first to enable Gemini Omni video generation.
                </div>
              )}

              <button
                type="submit"
                disabled={omniDispatching || !omniConfirmed || !capabilities.has_gemini_key}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/50 bg-purple-500/20 px-4 py-2 text-xs font-bold text-purple-100 hover:bg-purple-500/30 disabled:opacity-45"
              >
                {omniDispatching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                <span>Confirm &amp; Generate Clip</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
