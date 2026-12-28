import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileText,
  Film,
  FlaskConical,
  GraduationCap,
  Headphones,
  Layers,
  Lightbulb,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  PlusCircle,
  Search,
  Sparkles,
  Square,
  Terminal,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../api";
import { ByokUnlockCard, useHasByokKey } from "./ByokUnlockCard";
import { useAudioBriefing } from "./AudioBriefingModal";
import { usePythonSandbox } from "./PythonSandboxModal";
import { CODEX_INTRO_CHAPTERS } from "../codexIntroChapters";
import { CodexInlineRecall } from "./CodexInlineRecall";
import { buildCodexRemixPrompts } from "../loreAthenaHelpers";
import { getDiscoveries, recordDiscovery } from "../loreCuriosity";
import { getChapterMissionTags } from "../missionLinks";
import {
  clearPendingCodexChapter,
  getLastCodexChapter,
  getPendingCodexChapter,
  openLabGuide,
  selectPendingCodexChapter,
  selectPracticeUnit,
  setLastCodexChapter,
  useNavigation,
} from "../navigation";
import { useVideoStudio } from "../VideoStudioContext";
import type { CodexNoteItem } from "../types";
import { ConceptText } from "./ConceptPopover";
import { CodexHeroArt } from "./CogWorksArt";
import { RichTutorText } from "./RichTutorText";

export { selectPendingCodexChapter };

export interface CodexActionLink<TAction = Record<string, any>> {
  label: string;
  description: string;
  kind: "demo" | "sandbox" | "lab" | "atlas" | "refresh";
  demoId?: string;
  action?: TAction;
}

export interface CodexCallout {
  kind: "analogy" | "rule" | "myth";
  title: string;
  body: string;
}

export interface CodexSection<TAction = Record<string, any>> {
  id: string;
  heading: string;
  body: string;
  callout?: CodexCallout;
  links?: CodexActionLink<TAction>[];
}

export interface CodexPrerequisite {
  title: string;
  role: "helpful" | "recommended" | "future";
  factoryId?: string;
  why: string;
}

export interface CodexChapter<TAction = Record<string, any>> {
  id: string;
  unitId: string;
  chapterNum: number;
  code: string;
  title: string;
  subtitle: string;
  accent: string;
  readMinutes: number;
  hook: string;
  keyTakeaway: string;
  labId?: string;
  labTitle?: string;
  featuredDemoId?: string;
  featuredDemoLabel?: string;
  prerequisites?: CodexPrerequisite[];
  sections: CodexSection<TAction>[];
}

function linkIcon(kind: CodexActionLink["kind"]) {
  if (kind === "demo") return <Play className="h-3.5 w-3.5" />;
  if (kind === "lab") return <Sparkles className="h-3.5 w-3.5" />;
  if (kind === "atlas") return <BookOpen className="h-3.5 w-3.5" />;
  if (kind === "refresh") return <Layers className="h-3.5 w-3.5" />;
  return <FlaskConical className="h-3.5 w-3.5" />;
}

function linkTypeLabel(kind: CodexActionLink["kind"]) {
  if (kind === "demo") return "Animated Show Me";
  if (kind === "lab") return "Guided Lab";
  if (kind === "atlas") return "Reference Atlas";
  if (kind === "refresh") return "Quick Refresh";
  return "Live Sandbox";
}

function stripToSpokenText(raw: string): string {
  return (raw || "")
    .replace(/```[\s\S]*?```/g, " code example ")
    .replace(/\$\$([^$]+)\$\$/g, " $1 ")
    .replace(/\$([^$]+)\$/g, " $1 ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/#{1,6}\s+/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[|]/g, ", ")
    .replace(/[-*_]{3,}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SPEECH_RATES = [0.9, 1, 1.25, 1.5] as const;
type SpeechRate = (typeof SPEECH_RATES)[number];

export function LoreCodexTab<TAction = Record<string, any>>({
  factoryId,
  factoryName,
  factoryAccent,
  chapters,
  initialUnitId,
  onNavigate,
  onStartDemo,
  onAskTutor: _onAskTutor,
}: {
  factoryId: string;
  factoryName: string;
  factoryAccent: string;
  chapters: CodexChapter<TAction>[];
  initialUnitId?: string;
  onNavigate: (action: TAction) => void;
  onStartDemo: (demoId: string) => void;
  onAskTutor?: (topic: string, prompt: string, contextText: string) => void;
}) {
  const { launchFactory, openAthena, openAiSettings } = useNavigation();
  const { openVideoStudio } = useVideoStudio();
  const { openAudioBriefing } = useAudioBriefing();
  const { openPythonSandbox } = usePythonSandbox();
  const hasByokKey = useHasByokKey();
  const byokLocked = IS_STANDALONE && !hasByokKey;

  const allChapters = useMemo(() => {
    const intro = CODEX_INTRO_CHAPTERS[factoryId];
    return intro && !chapters.some((c) => c.chapterNum === 0) ? [intro, ...chapters] : chapters;
  }, [factoryId, chapters]);

  const [activeId, setActiveId] = useState<string>(() => {
    const pendingId = getPendingCodexChapter(factoryId);
    if (pendingId) {
      const pendingHit = allChapters.find((c) => c.id === pendingId || c.unitId === pendingId);
      if (pendingHit) return pendingHit.id;
    }
    const saved = getLastCodexChapter(factoryId);
    if (initialUnitId && saved?.initialUnit === initialUnitId && allChapters.some((c) => c.id === saved.chapterId)) {
      return saved.chapterId;
    }
    if (initialUnitId) {
      const hit = allChapters.find((c) => c.unitId === initialUnitId);
      if (hit) return hit.id;
    }
    if (!initialUnitId && saved && allChapters.some((c) => c.id === saved.chapterId)) {
      return saved.chapterId;
    }
    return allChapters.find((c) => c.chapterNum === 1)?.id || allChapters[0]?.id || "";
  });
  const [search, setSearch] = useState("");
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    const set = new Set<string>();
    for (const d of getDiscoveries()) {
      if (d.factoryId === factoryId && d.id.startsWith(`codex-${factoryId}-`)) {
        set.add(d.id.replace(`codex-${factoryId}-`, ""));
      }
    }
    return set;
  });

  const readerTopRef = useRef<HTMLDivElement | null>(null);
  const prevInitialUnitRef = useRef<string | undefined>(initialUnitId);

  const [notes, setNotes] = useState<CodexNoteItem[]>([]);
  const [growOpen, setGrowOpen] = useState(false);
  const [growMode, setGrowMode] = useState<"deep_dive" | "material">("deep_dive");
  const [selectedLens, setSelectedLens] = useState("worked_example");
  const [customDeepPrompt, setCustomDeepPrompt] = useState("");
  const [materialHeading, setMaterialHeading] = useState("");
  const [materialText, setMaterialText] = useState("");
  const [growBusy, setGrowBusy] = useState(false);
  const [growError, setGrowError] = useState("");
  const materialFileRef = useRef<HTMLInputElement | null>(null);

  const [tocCollapsed, setTocCollapsed] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [foundationsOpen, setFoundationsOpen] = useState(false);
  const [speechState, setSpeechState] = useState<"idle" | "speaking" | "paused">("idle");
  const [speechRate, setSpeechRate] = useState<SpeechRate>(1);
  const [speakingSectionIdx, setSpeakingSectionIdx] = useState<number | null>(null);
  const speechRunIdRef = useRef(0);
  const speechSegIdxRef = useRef(0);

  const speechSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined";

  useEffect(() => {
    if (!initialUnitId || prevInitialUnitRef.current === initialUnitId) return;
    prevInitialUnitRef.current = initialUnitId;
    const hit = allChapters.find((c) => c.unitId === initialUnitId);
    if (hit) setActiveId(hit.id);
  }, [initialUnitId, allChapters]);

  useEffect(() => {
    clearPendingCodexChapter(factoryId);
  }, [factoryId]);

  useEffect(() => {
    const onSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ factoryId?: string; chapterId?: string }>).detail;
      if (detail?.factoryId === factoryId && detail.chapterId) {
        const hit = allChapters.find((c) => c.id === detail.chapterId || c.unitId === detail.chapterId);
        if (hit) {
          clearPendingCodexChapter(factoryId);
          setActiveId(hit.id);
        }
      }
    };
    window.addEventListener("cogworks:codex-select", onSelect);
    return () => window.removeEventListener("cogworks:codex-select", onSelect);
  }, [factoryId, allChapters]);

  const filteredChapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allChapters;
    return allChapters.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.hook.toLowerCase().includes(q) ||
        c.sections.some(
          (s) => s.heading.toLowerCase().includes(q) || s.body.toLowerCase().includes(q)
        )
    );
  }, [allChapters, search]);

  const activeChapter =
    allChapters.find((c) => c.id === activeId) || filteredChapters[0] || allChapters[0];

  useEffect(() => {
    if (activeId) {
      setLastCodexChapter(factoryId, {
        chapterId: activeId,
        chapterTitle: activeChapter?.title,
        initialUnit: initialUnitId,
      });
    }
  }, [factoryId, activeId, activeChapter?.title, initialUnitId]);

  const studioFoundations = useMemo(() => {
    const ch0 = allChapters.find((c) => c.chapterNum === 0);
    return ch0?.prerequisites?.length ? ch0.prerequisites : activeChapter.prerequisites || [];
  }, [allChapters, activeChapter]);

  const activeIdx = allChapters.findIndex((c) => c.id === activeChapter?.id);
  const prevChapter = activeIdx > 0 ? allChapters[activeIdx - 1] : undefined;
  const nextChapter =
    activeIdx >= 0 && activeIdx < allChapters.length - 1 ? allChapters[activeIdx + 1] : undefined;

  const askAthenaInDrawer = (topic: string, prompt: string, extraContext?: string) => {
    openAthena({
      factoryId,
      topic,
      prompt,
      contextText:
        extraContext ||
        `Codex Unit (${factoryName}): ${activeChapter.title}\nTakeaway: ${activeChapter.keyTakeaway}`,
      revealAnswer: true,
      codexChapterId: activeChapter.id,
      codexChapterTitle: activeChapter.title,
    });
  };

  useEffect(() => {
    if (!activeChapter) return;
    recordDiscovery({
      id: `codex-${factoryId}-${activeChapter.id}`,
      factoryId,
      factoryName,
      title: `Codex Unit ${activeChapter.chapterNum}: ${activeChapter.title}`,
      detail: activeChapter.hook,
      accent: activeChapter.accent || factoryAccent,
      tab: "codex",
    });
    setReadIds((prev) => {
      if (prev.has(activeChapter.id)) return prev;
      const next = new Set(prev);
      next.add(activeChapter.id);
      return next;
    });
  }, [activeChapter, factoryAccent, factoryId, factoryName]);

  const selectChapter = (chapterId: string) => {
    setActiveId(chapterId);
    setMobileTocOpen(false);
    readerTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const stopSpeech = () => {
    speechRunIdRef.current += 1;
    speechSegIdxRef.current = 0;
    setSpeechState("idle");
    setSpeakingSectionIdx(null);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore synthesis errors
      }
    }
  };

  useEffect(() => {
    stopSpeech();
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [activeChapter?.id]);

  const speechSegments = useMemo(() => {
    if (!activeChapter) return [];
    const segs: { sectionIdx: number | null; text: string }[] = [
      {
        sectionIdx: null,
        text: stripToSpokenText(`${activeChapter.title}. ${activeChapter.subtitle}. ${activeChapter.hook}`),
      },
    ];
    activeChapter.sections.forEach((sec, idx) => {
      const calloutPart = sec.callout ? ` ${sec.callout.title}: ${sec.callout.body}` : "";
      segs.push({
        sectionIdx: idx,
        text: stripToSpokenText(`Section ${idx + 1}: ${sec.heading}. ${sec.body}.${calloutPart}`),
      });
    });
    if (activeChapter.keyTakeaway) {
      segs.push({
        sectionIdx: null,
        text: stripToSpokenText(`Key takeaway: ${activeChapter.keyTakeaway}`),
      });
    }
    return segs.filter((s) => s.text.length > 0);
  }, [activeChapter]);

  const speakFromSegment = (startSegIdx: number, rate: SpeechRate) => {
    if (!speechSupported || speechSegments.length === 0) return;
    const runId = ++speechRunIdRef.current;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    setSpeechState("speaking");

    const playNext = (idx: number) => {
      if (speechRunIdRef.current !== runId) return;
      if (idx >= speechSegments.length) {
        speechSegIdxRef.current = 0;
        setSpeechState("idle");
        setSpeakingSectionIdx(null);
        return;
      }
      const seg = speechSegments[idx];
      speechSegIdxRef.current = idx;
      const utt = new SpeechSynthesisUtterance(seg.text);
      utt.rate = rate;
      utt.onstart = () => {
        if (speechRunIdRef.current === runId) {
          setSpeakingSectionIdx(seg.sectionIdx);
        }
      };
      utt.onend = () => {
        if (speechRunIdRef.current === runId) {
          playNext(idx + 1);
        }
      };
      utt.onerror = () => {
        if (speechRunIdRef.current === runId) {
          setSpeechState("idle");
          setSpeakingSectionIdx(null);
        }
      };
      window.speechSynthesis.speak(utt);
    };

    playNext(Math.max(0, Math.min(startSegIdx, speechSegments.length - 1)));
  };

  const handleListenToggle = () => {
    if (!speechSupported) return;
    if (speechState === "idle") {
      speakFromSegment(0, speechRate);
    } else if (speechState === "speaking") {
      try {
        window.speechSynthesis.pause();
        setSpeechState("paused");
      } catch {
        stopSpeech();
      }
    } else {
      try {
        window.speechSynthesis.resume();
        setSpeechState("speaking");
      } catch {
        speakFromSegment(speechSegIdxRef.current, speechRate);
      }
    }
  };

  const handleCycleSpeechRate = () => {
    const idx = SPEECH_RATES.indexOf(speechRate);
    const nextRate = SPEECH_RATES[(idx + 1) % SPEECH_RATES.length];
    setSpeechRate(nextRate);
    if (speechState === "speaking") {
      speakFromSegment(speechSegIdxRef.current, nextRate);
    }
  };

  const handleLinkClick = (link: CodexActionLink<TAction>) => {
    if (link.kind === "demo" && link.demoId) {
      onStartDemo(link.demoId);
      return;
    }
    if (link.action && (link.action as Record<string, any>).tab === "labs") {
      openLabGuide(factoryId, (link.action as Record<string, any>).labId);
      return;
    }
    if (link.action) {
      onNavigate(link.action);
    }
  };

  useEffect(() => {
    if (!activeChapter) return;
    let cancelled = false;
    cogworksApi
      .listCodexNotes(factoryId, activeChapter.id)
      .then((res) => {
        if (!cancelled) setNotes(res);
      })
      .catch(() => {
        if (!cancelled) setNotes([]);
      });
    return () => {
      cancelled = true;
    };
  }, [factoryId, activeChapter?.id]);

  useEffect(() => {
    const onNotesRefresh = (e: Event) => {
      const detail = (e as CustomEvent<{ factoryId?: string; chapterId?: string }>).detail;
      if (
        !detail ||
        (detail.factoryId === factoryId && (!detail.chapterId || detail.chapterId === activeChapter?.id))
      ) {
        if (activeChapter?.id) {
          cogworksApi
            .listCodexNotes(factoryId, activeChapter.id)
            .then((items) => setNotes(items || []))
            .catch(() => {});
        }
      }
    };
    window.addEventListener("cogworks:codex-notes-refresh", onNotesRefresh);
    return () => window.removeEventListener("cogworks:codex-notes-refresh", onNotesRefresh);
  }, [factoryId, activeChapter?.id]);

  const handleGenerateDeepDive = async () => {
    if (!activeChapter || growBusy) return;
    setGrowBusy(true);
    setGrowError("");
    try {
      const ctx = `${activeChapter.hook}\n${activeChapter.keyTakeaway}\n${activeChapter.sections
        .map((s) => `${s.heading}: ${s.body}`)
        .join("\n")}`.slice(0, 1400);
      const created = await cogworksApi.generateCodexDeepDive({
        factory_id: factoryId,
        chapter_id: activeChapter.id,
        chapter_title: activeChapter.title,
        chapter_context: ctx,
        lens: selectedLens,
        custom_prompt: customDeepPrompt.trim(),
      });
      setNotes((prev) => [...prev, created]);
      setCustomDeepPrompt("");
    } catch (err) {
      setGrowError((err as Error).message);
    } finally {
      setGrowBusy(false);
    }
  };

  const handleSaveMaterial = async (saveRaw: boolean) => {
    if (!activeChapter || growBusy) return;
    if (!materialText.trim()) {
      setGrowError("Paste study notes, an article excerpt, or a transcript first.");
      return;
    }
    setGrowBusy(true);
    setGrowError("");
    try {
      const created = await cogworksApi.distillCodexMaterial({
        factory_id: factoryId,
        chapter_id: activeChapter.id,
        chapter_title: activeChapter.title,
        source_text: materialText,
        custom_heading: materialHeading.trim(),
        save_raw: saveRaw,
      });
      setNotes((prev) => [...prev, created]);
      setMaterialHeading("");
      setMaterialText("");
    } catch (err) {
      setGrowError((err as Error).message);
    } finally {
      setGrowBusy(false);
    }
  };

  const handleDeleteNote = async (noteId: number) => {
    try {
      await cogworksApi.deleteCodexNote(noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch (err) {
      setGrowError((err as Error).message);
    }
  };

  const handleMaterialFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setMaterialText((prev) => (prev ? `${prev}\n\n${text}` : text).slice(0, 12000));
      if (!materialHeading.trim()) {
        setMaterialHeading(file.name.replace(/\.[^.]+$/, ""));
      }
    } finally {
      e.target.value = "";
    }
  };

  if (!activeChapter) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-10 text-center text-sm text-slate-400">
        No Codex chapters available yet.
      </div>
    );
  }

  const showChapterActionsBar =
    activeChapter.chapterNum !== 0 && Boolean(activeChapter.featuredDemoId || activeChapter.labId);

  const heroUtilities = (
    <div className="flex flex-wrap items-center gap-1">
      <button
        type="button"
        data-codex-videos-btn="true"
        onClick={() =>
          openVideoStudio({
            factoryId,
            factoryName,
            factoryAccent,
            contextKey: activeChapter.id,
            contextTitle: activeChapter.title,
            sourceText: `${activeChapter.title}: ${activeChapter.hook}\n\n${activeChapter.keyTakeaway}\n\n${activeChapter.sections
              .slice(0, 3)
              .map((s) => `${s.heading}: ${s.body}`)
              .join("\n\n")}`.slice(0, 3500),
            libraryMode: false,
          })
        }
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-slate-800/80 hover:text-white"
      >
        <Film className="h-3.5 w-3.5 text-cyan-300" />
        <span>Videos</span>
      </button>
      {speechSupported && (
        <div className="inline-flex items-center gap-0.5 rounded-lg border border-slate-800 bg-slate-950/75 p-0.5">
          <button
            type="button"
            onClick={handleListenToggle}
            data-codex-read-aloud="true"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/15"
            title={speechState === "speaking" ? "Pause read-aloud" : speechState === "paused" ? "Resume read-aloud" : "Listen to this chapter"}
          >
            {speechState === "speaking" ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{speechState === "speaking" ? "Pause" : speechState === "paused" ? "Resume" : "Listen"}</span>
          </button>
          {speechState !== "idle" && (
            <button
              type="button"
              onClick={stopSpeech}
              aria-label="Stop read-aloud"
              className="rounded-md p-1 text-rose-300 hover:bg-rose-500/20"
            >
              <Square className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={handleCycleSpeechRate}
            title="Cycle narration speed"
            className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            {speechRate}x
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Rail: Living Table of Contents */}
      <aside
        className={`space-y-3 ${
          tocCollapsed
            ? "lg:hidden"
            : "lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto lg:pr-1"
        }`}
      >
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: factoryAccent }}>
              <BookOpen className="h-4 w-4" />
              <span>Codex · Living Textbook</span>
            </div>
            <button
              type="button"
              onClick={() => setMobileTocOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 lg:hidden"
            >
              <span>Units ({readIds.size}/{allChapters.length})</span>
              {mobileTocOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
          <p className="mt-1 hidden text-xs text-slate-400 lg:block">
            Story-first units linked straight to live toys, guided labs &amp; animated walkthroughs.
          </p>
          <div className={`relative mt-3 ${mobileTocOpen ? "block" : "hidden lg:block"}`}>
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter units or concepts..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className={`space-y-2 ${mobileTocOpen ? "block" : "hidden lg:block"}`}>
          {studioFoundations.length > 0 && (
            <div className="rounded-xl border border-indigo-500/25 bg-slate-900/75 px-3.5 py-2.5">
              <button
                type="button"
                data-codex-foundations-toggle="true"
                onClick={() => setFoundationsOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 text-left transition hover:text-white"
              >
                <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                  <GraduationCap className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                  <span>Before You Begin</span>
                  <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-bold text-indigo-200">
                    {studioFoundations.length}
                  </span>
                </span>
                {foundationsOpen ? (
                  <ChevronUp className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                )}
              </button>

              {foundationsOpen && (
                <div className="mt-2.5 space-y-2 border-t border-slate-800/80 pt-2.5">
                  {studioFoundations.map((p) => (
                    <div
                      key={p.title}
                      className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/75 p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-white">{p.title}</span>
                        <span
                          className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                            p.factoryId
                              ? "border-sky-500/35 bg-sky-500/10 text-sky-200"
                              : p.role === "future"
                              ? "border-purple-500/35 bg-purple-500/10 text-purple-200"
                              : "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                          }`}
                        >
                          {p.factoryId ? "In CogWorks" : p.role === "future" ? "Roadmap" : "Day 1"}
                        </span>
                      </div>
                      <p className="text-[10.5px] leading-snug text-slate-400">{p.why}</p>
                      {p.factoryId && (
                        <button
                          type="button"
                          onClick={() => launchFactory(p.factoryId!)}
                          className="inline-flex items-center gap-1 rounded-md border border-sky-500/35 bg-sky-500/10 px-2 py-1 text-[10.5px] font-semibold text-sky-200 hover:bg-sky-500/20"
                        >
                          <span>Explore</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {filteredChapters.map((c) => {
            const selected = c.id === activeChapter.id;
            const visited = readIds.has(c.id);
            return (
              <button
                key={c.id}
                onClick={() => selectChapter(c.id)}
                className={`w-full rounded-2xl border p-3.5 text-left transition ${
                  selected
                    ? "bg-slate-900 shadow-md"
                    : "border-slate-800 bg-slate-900/65 hover:border-slate-700"
                }`}
                style={selected ? { borderColor: `${c.accent}88` } : undefined}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold uppercase tracking-wider" style={{ color: c.accent }}>
                    {c.chapterNum === 0 ? "Unit 0 · Start Here" : `Unit ${c.chapterNum}`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {visited && (
                      <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        ✨ Read
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-1 text-sm font-bold text-white">{c.title}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{c.subtitle}</div>
              </button>
            );
          })}
          {filteredChapters.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
              No units match &ldquo;{search}&rdquo;.
            </div>
          )}
        </div>
      </aside>

      {/* Right Column: Chapter Reader */}
      <article
        ref={readerTopRef}
        data-concept-region
        className={`space-y-6 ${
          tocCollapsed ? "lg:col-span-12 mx-auto w-full max-w-4xl" : "lg:col-span-8 xl:col-span-9"
        }`}
      >
        {/* Chapter Hero */}
        <div
          className="rounded-2xl border bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 sm:p-7"
          style={{ borderColor: `${activeChapter.accent}44` }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                style={{
                  borderColor: `${activeChapter.accent}55`,
                  backgroundColor: `${activeChapter.accent}18`,
                  color: activeChapter.accent,
                }}
              >
                {activeChapter.code}
              </span>
              {getChapterMissionTags(factoryId, activeChapter.id).map((tag) => (
                <button
                  key={`${tag.missionId}-${tag.sectionCode}`}
                  type="button"
                  data-mission-tag={tag.missionId}
                  data-mission-section={tag.targetDemo}
                  onClick={() => launchFactory(tag.missionId, false, tag.targetTab, tag.targetDemo)}
                  title={`${tag.reason} Click to jump straight to ${tag.missionId.toUpperCase()} drill.`}
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition hover:brightness-115"
                  style={{
                    borderColor: `${tag.accent}66`,
                    backgroundColor: `${tag.accent}1a`,
                    color: tag.accent,
                  }}
                >
                  <span>⚡ {tag.badge}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeChapter.chapterNum === 0 && (
                <span className="hidden sm:inline text-xs text-slate-400">
                  {allChapters.length} units
                </span>
              )}
              {!showChapterActionsBar && heroUtilities}
              <button
                type="button"
                onClick={() =>
                  openAudioBriefing({
                    factoryId,
                    title: `${factoryName} · Unit ${activeChapter.chapterNum}: ${activeChapter.title}`,
                    sourceText: [
                      activeChapter.subtitle,
                      activeChapter.hook,
                      ...activeChapter.sections.map((s) => `${s.heading}. ${s.body}`),
                      activeChapter.keyTakeaway,
                    ]
                      .filter(Boolean)
                      .join("\n\n"),
                  })
                }
                title="Generate & play a 2-voice (Host & Athena) audio briefing for this unit"
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 transition hover:border-emerald-400/55 hover:bg-emerald-500/20 hover:text-white"
              >
                <Headphones className="h-3 w-3" />
                <span>Briefing</span>
              </button>
              {["coding", "algorithms", "ml", "probstats", "bayesian", "mathlab"].includes(factoryId) && (
                <button
                  type="button"
                  onClick={() =>
                    openPythonSandbox({
                      factoryId,
                      title: `${factoryName} · ${activeChapter.title}`,
                    })
                  }
                  title="Open client-side Python (Pyodide WASM) sandbox"
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-200 transition hover:border-sky-400/55 hover:bg-sky-500/20 hover:text-white"
                >
                  <Terminal className="h-3 w-3" />
                  <span>Python</span>
                </button>
              )}
              <button
                type="button"
                data-codex-unit-athena="true"
                onClick={() =>
                  openAthena({
                    factoryId,
                    topic: activeChapter.title,
                    contextText: [
                      `Unit: ${activeChapter.title}`,
                      activeChapter.subtitle ? `Subtitle: ${activeChapter.subtitle}` : "",
                      activeChapter.sections.length
                        ? `Sections: ${activeChapter.sections.map((s) => s.heading.replace(/^\d+\.\s+/, "")).join(" · ")}`
                        : "",
                      activeChapter.keyTakeaway ? `Key Takeaway: ${activeChapter.keyTakeaway}` : "",
                    ]
                      .filter(Boolean)
                      .join("\n"),
                    codexChapterId: activeChapter.id,
                    codexChapterTitle: activeChapter.title,
                  })
                }
                title="Ask Athena about this unit (or highlight any passage below)"
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 transition hover:border-indigo-400/55 hover:bg-indigo-500/20 hover:text-white"
              >
                <Sparkles className="h-3 w-3" />
                <span>Ask Athena</span>
              </button>
              <button
                type="button"
                onClick={() => setTocCollapsed((v) => !v)}
                data-codex-focus-toggle="true"
                className="hidden lg:inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
                title={tocCollapsed ? "Show unit list sidebar" : "Hide unit list for distraction-free Focus Reader"}
              >
                {tocCollapsed ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                <span>{tocCollapsed ? "Show Units" : "Focus Reader"}</span>
              </button>
            </div>
          </div>

          {activeChapter.chapterNum === 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_208px] xl:grid-cols-[minmax(0,1fr)_240px] md:items-center">
              <div className="min-w-0 space-y-3.5">
                <div>
                  <h2 className="text-2xl font-bold leading-snug tracking-tight text-white sm:text-[26px]">
                    {activeChapter.title}
                  </h2>
                  <div className="mt-1 text-sm text-slate-300/90">{activeChapter.subtitle}</div>
                </div>

                <div
                  className="space-y-1 border-l-2 py-0.5 pl-3.5"
                  style={{ borderColor: activeChapter.accent }}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeChapter.accent }}>
                    Why It Matters
                  </div>
                  <div className="text-[13px] leading-relaxed text-slate-200">
                    <ConceptText
                      text={activeChapter.hook}
                      factoryId={factoryId}
                      onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
                    />
                  </div>
                </div>

                {activeChapter.keyTakeaway && (
                  <p className="text-xs leading-relaxed text-slate-400">
                    <span className="font-semibold text-slate-200">What you&apos;ll unlock: </span>
                    {activeChapter.keyTakeaway.split(/\*\*([^*]+)\*\*/g).map((part, i) =>
                      i % 2 === 1 ? (
                        <strong key={i} className="font-semibold text-slate-200">
                          <ConceptText
                            text={part}
                            factoryId={factoryId}
                            onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
                          />
                        </strong>
                      ) : (
                        <ConceptText
                          key={i}
                          text={part}
                          factoryId={factoryId}
                          onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
                        />
                      )
                    )}
                  </p>
                )}
              </div>

              <div className="hidden md:flex flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-950/65 p-3">
                <CodexHeroArt factoryId={factoryId} accent={activeChapter.accent} />
              </div>
            </div>
          ) : (
            <div className="mt-3.5 space-y-3.5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">{activeChapter.title}</h2>
                <div className="mt-0.5 text-sm text-slate-400">{activeChapter.subtitle}</div>
              </div>

              <div
                className="space-y-1 border-l-2 py-0.5 pl-3.5"
                style={{ borderColor: activeChapter.accent }}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeChapter.accent }}>
                  Why It&apos;s Cool
                </div>
                <div className="text-[13px] leading-relaxed text-slate-200">
                  <ConceptText
                    text={activeChapter.hook}
                    factoryId={factoryId}
                    onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
                  />
                </div>
              </div>
            </div>
          )}

          {showChapterActionsBar && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {activeChapter.featuredDemoId && (
                  <button
                    onClick={() => onStartDemo(activeChapter.featuredDemoId!)}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110"
                    style={{ backgroundColor: activeChapter.accent }}
                  >
                    <Play className="h-3.5 w-3.5" />
                    {activeChapter.featuredDemoLabel || "Watch Animated Show Me"}
                  </button>
                )}
                {activeChapter.labId && (
                  <button
                    onClick={() => openLabGuide(factoryId, activeChapter.labId)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    <Sparkles className="h-3.5 w-3.5" style={{ color: activeChapter.accent }} />
                    {activeChapter.labTitle || "Open Guided Lab"}
                  </button>
                )}
              </div>

              {heroUtilities}
            </div>
          )}
        </div>

        {/* Chapter Sections */}
        <div className="space-y-4">
          {activeChapter.sections.map((section, sIdx) => (
            <section
              key={section.id}
              className={`rounded-2xl border bg-slate-900/75 p-6 space-y-4 transition ${
                speakingSectionIdx === sIdx
                  ? "border-cyan-400/70 ring-1 ring-cyan-400/50"
                  : "border-slate-800"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold"
                    style={{
                      borderColor: `${activeChapter.accent}55`,
                      backgroundColor: `${activeChapter.accent}18`,
                      color: activeChapter.accent,
                    }}
                  >
                    {sIdx + 1}
                  </span>
                  <h3 className="text-base font-bold text-white">{section.heading.replace(/^\d+\.\s+/, "")}</h3>
                </div>
              </div>

              <div className="max-w-[74ch]">
                <RichTutorText
                  content={section.body}
                  conceptFactoryId={factoryId}
                  onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
                />
              </div>

              {section.callout && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                    section.callout.kind === "analogy"
                      ? "border-amber-500/35 bg-amber-500/10 text-amber-100"
                      : section.callout.kind === "myth"
                      ? "border-rose-500/35 bg-rose-500/10 text-rose-100"
                      : "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>
                      {section.callout.kind === "analogy"
                        ? `Everyday Analogy · ${section.callout.title}`
                        : section.callout.kind === "myth"
                        ? `Myth Buster · ${section.callout.title}`
                        : `Key Rule · ${section.callout.title}`}
                    </span>
                  </div>
                  <RichTutorText
                    content={section.callout.body}
                    conceptFactoryId={factoryId}
                    onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
                  />
                </div>
              )}

              {section.links && section.links.length > 0 && (
                <div className="pt-1">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Try It Live From This Section
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {section.links.map((lnk) => (
                      <button
                        key={`${section.id}-${lnk.label}`}
                        onClick={() => handleLinkClick(lnk)}
                        className="group flex items-start justify-between gap-3 rounded-xl border border-slate-700/80 bg-slate-950/85 p-3 text-left transition hover:border-slate-500 hover:bg-slate-900"
                      >
                        <div className="flex items-start gap-2.5">
                          <div
                            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border"
                            style={{
                              borderColor: `${activeChapter.accent}55`,
                              backgroundColor: `${activeChapter.accent}18`,
                              color: activeChapter.accent,
                            }}
                          >
                            {linkIcon(lnk.kind)}
                          </div>
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              {linkTypeLabel(lnk.kind)}
                            </div>
                            <div className="text-xs font-bold text-white group-hover:underline">
                              {lnk.label}
                            </div>
                            <div className="mt-0.5 text-[11px] leading-snug text-slate-400">
                              {lnk.description}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ))}

          {/* Saved Deep Dives & Custom Material Notes */}
          {notes.map((note, nIdx) => (
            <section
              key={note.id}
              className="rounded-2xl border border-sky-500/30 bg-slate-900/80 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-sky-500/45 bg-sky-500/15 text-xs font-bold text-sky-300"
                  >
                    {activeChapter.sections.length + nIdx + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-white">{note.heading}</h3>
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                      <span className="font-semibold uppercase tracking-wider text-sky-300">
                        {note.source_type === "manual"
                          ? "Personal Note"
                          : note.source_type === "material"
                          ? "Distilled Material"
                          : `AI Deep Dive · ${note.lens.replace(/_/g, " ")}`}
                      </span>
                      {note.model_used && <span>· {note.model_used}</span>}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                  title="Remove saved section"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove
                </button>
              </div>

              <RichTutorText
                content={note.body}
                conceptFactoryId={factoryId}
                onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
              />

              {note.callout_body && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                    note.callout_kind === "analogy"
                      ? "border-amber-500/35 bg-amber-500/10 text-amber-100"
                      : note.callout_kind === "myth"
                      ? "border-rose-500/35 bg-rose-500/10 text-rose-100"
                      : "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>{note.callout_title || "Key Takeaway"}</span>
                  </div>
                  <RichTutorText
                    content={note.callout_body}
                    conceptFactoryId={factoryId}
                    onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
                  />
                </div>
              )}
            </section>
          ))}

          {/* + Grow This Chapter Studio */}
          <div className="rounded-2xl border border-dashed border-sky-500/35 bg-slate-900/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-sky-400" />
                <div>
                  <div className="text-xs font-bold text-white">Grow This Unit (Saved to Your Living Codex)</div>
                  <div className="text-[11px] text-slate-400">
                    Generate an AI deep-dive section or paste articles, class notes, or transcripts to distill cleanly.
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setGrowOpen((v) => !v);
                  setGrowError("");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                {growOpen ? "Hide Builder" : "+ Grow This Unit"}
              </button>
            </div>

            {growOpen && (
              <div className="space-y-3 border-t border-slate-800/80 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => { setGrowMode("deep_dive"); setGrowError(""); }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      growMode === "deep_dive"
                        ? "border-sky-500/50 bg-sky-500/20 text-sky-200"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Deep-Dive Expander
                  </button>
                  <button
                    onClick={() => { setGrowMode("material"); setGrowError(""); }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      growMode === "material"
                        ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-200"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Bring Your Own Material
                  </button>
                </div>

                {growMode === "deep_dive" ? (
                  <div className="space-y-3 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        ["worked_example", "Worked Step-by-Step Example"],
                        ["case_study", "Real-World Case Study"],
                        ["blueprint", "Code / Architecture Blueprint"],
                        ["pitfalls", "Common Traps & Edge Cases"],
                        ["family_analogy", "Everyday Family Analogy"],
                      ].map(([id, label]) => (
                        <button
                          key={id}
                          onClick={() => setSelectedLens(id)}
                          className={`rounded-lg border px-2.5 py-1 font-medium transition ${
                            selectedLens === id
                              ? "border-sky-400 bg-sky-500/20 text-white"
                              : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={customDeepPrompt}
                      onChange={(e) => setCustomDeepPrompt(e.target.value)}
                      placeholder="Optional custom focus (e.g. compare Unreal Engine 5 vs Unity, show numeric math trace)..."
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                    />
                    {byokLocked ? (
                      <ByokUnlockCard featureLabel="AI Deep-Dive Expander" compact />
                    ) : (
                      <div className="flex justify-end">
                        <button
                          onClick={handleGenerateDeepDive}
                          disabled={growBusy}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
                        >
                          {growBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                          {growBusy ? "Synthesizing..." : "Generate & Save to Unit"}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={materialHeading}
                        onChange={(e) => setMaterialHeading(e.target.value)}
                        placeholder="Optional section title (auto-generated if blank)..."
                        className="flex-1 min-w-[200px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => materialFileRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-200 hover:border-emerald-500/50"
                      >
                        <Upload className="h-3.5 w-3.5 text-emerald-400" />
                        Load .txt / .md
                      </button>
                      <input ref={materialFileRef} type="file" accept=".txt,.md,.markdown" onChange={handleMaterialFile} className="hidden" />
                    </div>
                    <textarea
                      rows={4}
                      value={materialText}
                      onChange={(e) => setMaterialText(e.target.value)}
                      placeholder="Paste an article excerpt, textbook notes, or YouTube transcript here..."
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {byokLocked && (
                        <span className="text-[11px] text-slate-400">
                          Raw notes always save locally keyless. AI distillation uses your browser-only Gemini key.
                        </span>
                      )}
                      <div className="ml-auto flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveMaterial(true)}
                          disabled={growBusy}
                          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                        >
                          Save Raw Notes
                        </button>
                        {byokLocked ? (
                          <button
                            type="button"
                            onClick={openAiSettings}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/18 px-3.5 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/28"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                            <span>Unlock AI Distill (Free Key)</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSaveMaterial(false)}
                            disabled={growBusy}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                          >
                            {growBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                            {growBusy ? "Distilling..." : "Distill With AI & Save"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {growError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                    {growError}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Chapter Takeaway & Family Depth Remix */}
        <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/25 p-5 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
            One-Paragraph Takeaway
          </div>
          <p className="text-sm leading-relaxed text-slate-200">
            {activeChapter.keyTakeaway.split(/\*\*([^*]+)\*\*/g).map((part, i) =>
              i % 2 === 1 ? (
                <strong key={i} className="font-semibold text-white">
                  <ConceptText
                    text={part}
                    factoryId={factoryId}
                    onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
                  />
                </strong>
              ) : (
                <ConceptText
                  key={i}
                  text={part}
                  factoryId={factoryId}
                  onAskCoach={(t, p) => askAthenaInDrawer(t, p)}
                />
              )
            )}
          </p>

          <div className="border-t border-slate-800/80 pt-3 space-y-3">
            <div>
              <div className="mb-2 text-[11px] font-semibold text-slate-400">
                Ask Athena to remix this unit for whoever is reading:
              </div>
              <div className="flex flex-wrap gap-2">
                {buildCodexRemixPrompts({
                  factoryName,
                  chapterTitle: activeChapter.title,
                  keyTakeaway: activeChapter.keyTakeaway,
                }).map((item, rIdx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      openAthena({
                        factoryId,
                        topic: activeChapter.title,
                        prompt: item.prompt,
                        contextText: item.contextText,
                        revealAnswer: true,
                        codexChapterId: activeChapter.id,
                        codexChapterTitle: activeChapter.title,
                      })
                    }
                    className={
                      rIdx === 0
                        ? "rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                        : rIdx === 1
                        ? "rounded-xl border border-amber-500/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                        : "rounded-xl border border-indigo-500/35 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
                    }
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/60 pt-2.5">
              <span className="text-[11px] font-semibold text-slate-400">Next Step: Lock It In</span>
              {activeChapter.chapterNum > 0 && activeChapter.unitId && (
                <button
                  type="button"
                  data-codex-practice-unit={activeChapter.unitId}
                  onClick={() => {
                    selectPracticeUnit(factoryId, activeChapter.unitId);
                    onNavigate({ tab: "drills", unitId: activeChapter.unitId } as TAction);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/12 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/22"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Practice This Unit</span>
                </button>
              )}
              <button
                type="button"
                data-codex-teach-feynman="true"
                onClick={() => {
                  const payload = {
                    concept_title: `${activeChapter.title} (${factoryName})`,
                    source_factory_id: factoryId,
                  };
                  try {
                    window.sessionStorage.setItem("cogworks_pending_feynman_topic_v1", JSON.stringify(payload));
                  } catch {
                    // ignore storage errors
                  }
                  window.dispatchEvent(new CustomEvent("cogworks:feynman-load", { detail: payload }));
                  launchFactory("feynman", false, "teach");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/22"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Teach Back in Feynman</span>
              </button>
            </div>
          </div>
        </div>

        {/* Orbit-style Inline Memory Check (synced with Proving Grounds) */}
        {activeChapter.chapterNum > 0 && (
          <CodexInlineRecall
            factoryId={factoryId}
            unitId={activeChapter.id}
            accentColor={activeChapter.accent}
          />
        )}

        {/* Prev / Next Chapter Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {prevChapter ? (
            <button
              onClick={() => selectChapter(prevChapter.id)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-slate-700 hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4 text-slate-400" />
              <span>
                Unit {prevChapter.chapterNum}: {prevChapter.title}
              </span>
            </button>
          ) : (
            <span />
          )}

          {nextChapter && (
            <button
              onClick={() => selectChapter(nextChapter.id)}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:brightness-110"
              style={{ backgroundColor: nextChapter.accent }}
            >
              <span>
                Next · Unit {nextChapter.chapterNum}: {nextChapter.title}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
