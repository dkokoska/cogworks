import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookMarked,
  ChevronUp,
  FileSearch,
  Globe,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { DISTILLER_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { folderTabClass, subTabClass } from "../../core/components/StudioTabs";
import { FACTORY_META_MAP } from "../../core/factoryTaxonomy";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import type {
  DeepDiveDossier,
  DistillerBrief,
  FactoryInfo,
  ScoopIssue,
} from "../../core/types";
import { DistillerBriefPanel } from "./components/DistillerBriefPanel";
import {
  DISTILL_LENSES,
  type DistillLensMeta,
  filterDistillerBriefs,
  LENS_BADGE_MAP,
  SAMPLE_SOURCES,
} from "./helpers";

type DistillerTab = "workbench" | "library" | "coach";
const VALID_TABS: DistillerTab[] = ["workbench", "library", "coach"];
const TAB_LABELS: Record<DistillerTab, string> = {
  workbench: "Distill Workbench",
  library: "Saved Briefs",
  coach: "Athena · Distiller",
};

const MAX_SOURCE_CHARS = 14000;

export function DistillerFactoryApp({
  factory,
  showHomeButton,
  initialTour,
  initialTab,
  onGoHome,
  onOpenAiSettings,
}: {
  factory: FactoryInfo;
  showHomeButton: boolean;
  initialTour?: boolean;
  initialTab?: string;
  initialDemo?: string;
  onGoHome: () => void;
  onOpenAiSettings: () => void;
}) {
  const { factories, launchFactory } = useNavigation();
  const [activeTab, setActiveTab] = useFactoryTab<DistillerTab>({
    factoryId: "distiller",
    validTabs: VALID_TABS,
    defaultTab: "workbench",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });

  const loreFactories = useMemo(
    () =>
      factories
        .filter((f) => (f.wing || "lore") === "lore")
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name)),
    [factories]
  );

  const [briefs, setBriefs] = useState<DistillerBrief[]>([]);
  const [dossiers, setDossiers] = useState<DeepDiveDossier[]>([]);
  const [scoopIssues, setScoopIssues] = useState<ScoopIssue[]>([]);
  const [activeBrief, setActiveBrief] = useState<DistillerBrief | null>(null);

  // Intake state
  const [title, setTitle] = useState("");
  const [targetFactoryId, setTargetFactoryId] = useState("");
  const [lens, setLens] = useState<DistillLensMeta["id"]>("study_guide");
  const [sourceLabel, setSourceLabel] = useState("");
  const [sourceType, setSourceType] = useState<"text" | "upload" | "url">("text");
  const [sourceText, setSourceText] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [distilling, setDistilling] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Library filter state
  const [libQuery, setLibQuery] = useState("");
  const [libFactoryFilter, setLibFactoryFilter] = useState("");
  const [libSourceFilter, setLibSourceFilter] = useState("");

  // Guided Tour state
  const [tourStep, setTourStep] = useState<number | null>(initialTour ? 0 : null);

  const refreshDossiers = useCallback(async () => {
    try {
      const dd = await cogworksApi.listDeepDiveDossiers();
      setDossiers(dd);
    } catch {
      // non-fatal
    }
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([
      cogworksApi.listDistillerBriefs().catch(() => [] as DistillerBrief[]),
      cogworksApi.listDeepDiveDossiers().catch(() => [] as DeepDiveDossier[]),
      cogworksApi.listScoopIssues(true).catch(() => ({ issues: [] as ScoopIssue[] })),
    ]).then(([briefList, ddList, scoopRes]) => {
      if (!alive) return;
      setBriefs(briefList);
      setDossiers(ddList);
      setScoopIssues(scoopRes.issues || []);
      if (briefList.length > 0) {
        setActiveBrief((prev) => prev || briefList[0]);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const filteredBriefs = useMemo(
    () =>
      filterDistillerBriefs(briefs, {
        query: libQuery,
        factoryId: libFactoryFilter,
        sourceType: libSourceFilter,
      }),
    [briefs, libQuery, libFactoryFilter, libSourceFilter]
  );

  const wordCount = useMemo(() => (sourceText.trim() ? sourceText.trim().split(/\s+/).length : 0), [sourceText]);
  const charCount = sourceText.length;

  const handleBriefUpdated = useCallback((updated: DistillerBrief) => {
    setBriefs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    setActiveBrief(updated);
  }, []);

  const handleSendToFeynman = useCallback(
    (conceptTitle: string, sourceFid: string) => {
      const payload = { concept_title: conceptTitle, source_factory_id: sourceFid || "ml" };
      try {
        window.sessionStorage.setItem("cogworks_pending_feynman_topic_v1", JSON.stringify(payload));
      } catch {
        // ignore storage restrictions
      }
      window.dispatchEvent(new CustomEvent("cogworks:feynman-load", { detail: payload }));
      launchFactory("feynman", false, "teach");
    },
    [launchFactory]
  );

  const processFiles = async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    setStatusMsg("");
    try {
      const res = await cogworksApi.extractDistillerFiles(files);
      setSourceText((prev) => (prev ? `${prev}\n\n${res.text}` : res.text));
      if (!sourceLabel) setSourceLabel(res.filename);
      setSourceType("upload");
      if (!title && res.detected_title) setTitle(res.detected_title);
      setComposerOpen(true);
      setStatusMsg(`Extracted ${res.word_count} words from ${res.filename}. Click Distill Source when ready.`);
    } catch (err) {
      setStatusMsg((err as Error).message || "Extraction failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    void processFiles(Array.from(e.target.files));
  };

  const handleDropFiles = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = Array.from(e.dataTransfer.files || []);
    if (dropped.length > 0) {
      void processFiles(dropped);
    }
  };

  const handleFetchUrl = async () => {
    const raw = urlInput.trim();
    if (!raw) return;
    setFetchingUrl(true);
    setStatusMsg("");
    try {
      const res = await cogworksApi.extractDistillerUrl(raw);
      setSourceText(res.text);
      setTitle(res.title || "");
      setSourceLabel(res.source_label || "Web Page");
      setSourceType("url");
      setComposerOpen(true);
      setStatusMsg(
        `Fetched ${res.word_count} words from ${res.source_label}${res.truncated ? " (trimmed to 14,000 chars)" : ""}.`
      );
    } catch (err) {
      setStatusMsg((err as Error).message || "Could not fetch URL.");
    } finally {
      setFetchingUrl(false);
    }
  };

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_SOURCES.find((s) => s.id === sampleId);
    if (!sample) return;
    setTitle(sample.title);
    setTargetFactoryId(sample.target_factory_id);
    setLens(sample.lens);
    setSourceLabel(sample.source_label);
    setSourceType("text");
    setSourceText(sample.source_text);
    setComposerOpen(true);
    setStatusMsg(`Loaded sample "${sample.label}". Click Distill Source to run.`);
  };

  const handleDistill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceText.trim()) return;
    setDistilling(true);
    setStatusMsg("");
    try {
      const created = await cogworksApi.distillSource({
        title: title.trim(),
        source_text: sourceText.trim(),
        target_factory_id: targetFactoryId,
        source_label: sourceLabel.trim() || "Pasted Notes",
        source_type: sourceType,
        lens,
      });
      setBriefs((prev) => [created, ...prev]);
      setActiveBrief(created);
      setTitle("");
      setSourceLabel("");
      setSourceText("");
      setUrlInput("");
      setSourceType("text");
      setComposerOpen(false);
      setStatusMsg(`Distilled "${created.title}" (${created.flashcards.length} draft flashcards ready).`);
    } catch (err) {
      setStatusMsg((err as Error).message || "Distillation error.");
    } finally {
      setDistilling(false);
    }
  };

  const handleDeleteBrief = async (briefId: number) => {
    await cogworksApi.deleteDistillerBrief(briefId);
    const next = briefs.filter((b) => b.id !== briefId);
    setBriefs(next);
    if (activeBrief?.id === briefId) {
      setActiveBrief(next[0] || null);
    }
  };

  const handleTourSelect = (idx: number) => {
    setTourStep(idx);
    const step = DISTILLER_TOUR_STEPS[idx];
    if (step?.action?.tab) {
      setActiveTab(step.action.tab);
    }
  };

  const navTabs: { id: DistillerTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "workbench", label: "Distill Workbench", icon: <FileSearch className="h-4 w-4" /> },
    { id: "library", label: "Saved Briefs", icon: <BookMarked className="h-4 w-4" />, badge: briefs.length },
    { id: "coach", label: "Athena · Distiller", icon: <MessageSquare className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => handleTourSelect(0)}
        onOpenAiSettings={onOpenAiSettings}
      />

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
        <nav className="mb-5 flex flex-wrap items-end gap-1 border-b border-slate-800/90">
          {navTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={folderTabClass(activeTab === t.id, "teal")}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badge !== undefined && t.badge > 0 && (
                <span className="rounded-full bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-bold text-teal-200">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {tourStep !== null && (
          <GuidedTour
            stepIndex={tourStep}
            steps={DISTILLER_TOUR_STEPS}
            onSelectStep={handleTourSelect}
            onClose={() => setTourStep(null)}
          />
        )}

        {activeTab === "workbench" && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Compact Mobile/Tablet Pill when viewing an active brief */}
            {activeBrief && !composerOpen && !sourceText.trim() && (
              <div className="xl:hidden flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">Distill New Source</div>
                  <div className="text-[11px] text-slate-400">Paste notes, drop files, or fetch a web article</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-distiller-upload-shortcut="true"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:border-teal-500/50"
                  >
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    <span>Upload</span>
                  </button>
                  <button
                    type="button"
                    data-distiller-expand-composer="true"
                    onClick={() => setComposerOpen(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Distill New Source</span>
                  </button>
                </div>
              </div>
            )}

            {/* Left Ingestion Column */}
            <form
              onSubmit={handleDistill}
              className={`rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3.5 xl:col-span-5 h-fit ${
                activeBrief && !composerOpen && !sourceText.trim() ? "hidden xl:block" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">Source Intake</h2>
                  <p className="text-[11px] text-slate-400">Files, public URLs, or pasted lecture notes</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {SAMPLE_SOURCES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleLoadSample(sample.id)}
                      className="rounded-lg border border-slate-700/80 bg-slate-950 px-2 py-1 text-[10px] font-semibold text-slate-300 hover:border-teal-500/50 hover:text-teal-200"
                    >
                      {sample.label}
                    </button>
                  ))}
                  {activeBrief && (
                    <button
                      type="button"
                      onClick={() => setComposerOpen(false)}
                      className="xl:hidden inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-300"
                    >
                      <ChevronUp className="h-3 w-3" />
                      <span>Hide</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Drag-and-Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDropFiles}
                onClick={() => fileRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileRef.current?.click();
                  }
                }}
                className={`cursor-pointer rounded-xl border border-dashed px-3.5 py-2.5 text-center transition ${
                  dragOver
                    ? "border-teal-400 bg-teal-500/10 text-teal-100"
                    : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-teal-500/50"
                }`}
              >
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept=".txt,.md,.docx,.pdf,image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <div className="flex items-center justify-center gap-2 text-xs font-semibold">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-teal-300" />
                  ) : (
                    <Upload className="h-4 w-4 text-teal-300" />
                  )}
                  <span>{uploading ? "Extracting text..." : "Drop PDF, DOCX, TXT, MD, or photos — or click to browse"}</span>
                </div>
              </div>

              {/* Web URL Fetch Row */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Globe className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Paste public article, Wikipedia, or arXiv URL..."
                    data-distiller-url-input="true"
                    className="min-h-[36px] w-full rounded-xl border border-slate-700 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={fetchingUrl || !urlInput.trim()}
                  onClick={handleFetchUrl}
                  data-distiller-fetch-url-btn="true"
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                >
                  {fetchingUrl ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
                  <span>Fetch URL</span>
                </button>
              </div>

              {/* Distillation Lens Selector */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Distillation Lens</div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {DISTILL_LENSES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      title={item.description}
                      onClick={() => setLens(item.id)}
                      className={`${subTabClass(lens === item.id, "teal")} justify-center text-center`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Brief title (optional — auto-detected)"
                data-distiller-title="true"
                className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  value={targetFactoryId}
                  onChange={(e) => setTargetFactoryId(e.target.value)}
                  className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-400 focus:outline-none"
                >
                  <option value="">Auto-detect studio (49 Lore domains)</option>
                  {loreFactories.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={sourceLabel}
                  onChange={(e) => setSourceLabel(e.target.value)}
                  placeholder="Source label (e.g., Chapter 4 Notes)"
                  className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <textarea
                  rows={9}
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  placeholder="Paste any paper abstract, Wikipedia article, textbook excerpt, or lecture notes..."
                  data-distiller-input="true"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white leading-relaxed focus:border-teal-400 focus:outline-none"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className={charCount > 12500 ? "text-amber-300 font-semibold" : ""}>
                    {wordCount} words · {charCount.toLocaleString()} / {MAX_SOURCE_CHARS.toLocaleString()} chars
                    {charCount > MAX_SOURCE_CHARS ? " (excess trimmed)" : ""}
                  </span>
                  {sourceText && (
                    <button
                      type="button"
                      onClick={() => {
                        setSourceText("");
                        setTitle("");
                        setSourceLabel("");
                        setUrlInput("");
                        setSourceType("text");
                      }}
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200"
                    >
                      <X className="h-3 w-3" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              {statusMsg && (
                <div className="rounded-xl border border-teal-500/30 bg-teal-950/25 px-3 py-2 text-xs text-teal-200">
                  {statusMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={distilling || !sourceText.trim()}
                data-distiller-submit="true"
                className="min-h-[40px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-teal-400 disabled:opacity-60"
              >
                {distilling ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>Distill Source</span>
              </button>
            </form>

            {/* Right Tabbed Output & Routing Column */}
            <div className="xl:col-span-7 space-y-4">
              {!activeBrief ? (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center space-y-2.5">
                  <FileSearch className="mx-auto h-8 w-8 text-teal-400" />
                  <div className="text-sm font-bold text-white">No Brief Selected Yet</div>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Paste notes, drop a PDF/DOCX, fetch a web URL, or load a Sample on the left — then click{" "}
                    <strong>Distill Source</strong> to synthesize claims, glossary terms, formulas, and editable SM-2 cards.
                  </p>
                </div>
              ) : (
                <DistillerBriefPanel
                  brief={activeBrief}
                  loreFactories={loreFactories}
                  dossiers={dossiers}
                  scoopIssues={scoopIssues}
                  onBriefUpdated={handleBriefUpdated}
                  onDossierCreated={() => void refreshDossiers()}
                  onLaunchFactory={launchFactory}
                  onSendToFeynman={handleSendToFeynman}
                  onBanner={setStatusMsg}
                />
              )}
            </div>
          </div>
        )}

        {activeTab === "library" && (
          <div className="space-y-4">
            {/* Search & Filter Toolbar */}
            <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={libQuery}
                  onChange={(e) => setLibQuery(e.target.value)}
                  placeholder="Search briefs by title, claim, or source label..."
                  className="min-h-[36px] w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                />
              </div>
              <select
                value={libFactoryFilter}
                onChange={(e) => setLibFactoryFilter(e.target.value)}
                className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200"
              >
                <option value="">All Lore Studios</option>
                {loreFactories.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
              <select
                value={libSourceFilter}
                onChange={(e) => setLibSourceFilter(e.target.value)}
                className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200"
              >
                <option value="">All Source Types</option>
                <option value="text">Notes / Text</option>
                <option value="upload">Uploaded File</option>
                <option value="url">Web Article</option>
              </select>
              {(libQuery || libFactoryFilter || libSourceFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setLibQuery("");
                    setLibFactoryFilter("");
                    setLibSourceFilter("");
                  }}
                  className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filteredBriefs.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex flex-col justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-teal-300">
                          {FACTORY_META_MAP[b.target_factory_id]?.name || b.target_factory_id}
                        </span>
                        <span className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                          {LENS_BADGE_MAP[b.lens || "study_guide"] || "Study Guide"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteBrief(b.id)}
                        title="Delete brief"
                        className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg text-slate-500 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-white leading-snug">{b.title}</h3>
                    <p className="mt-1 text-xs text-slate-400 line-clamp-3">{b.summary}</p>
                  </div>

                  <div className="space-y-2.5 border-t border-slate-800 pt-2.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      <span
                        className={`rounded-full px-2 py-0.5 ${
                          b.minted_count > 0 ? "bg-emerald-500/15 text-emerald-300" : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {b.minted_count} SM-2
                      </span>
                      {b.sent_to_codex && (
                        <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-indigo-200">Codex ✓</span>
                      )}
                      {b.sent_to_deepdive_slug && (
                        <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-cyan-200">Deep Dive ✓</span>
                      )}
                      {Boolean(b.sent_to_scoop_issue_id) && (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-200">Scoop ✓</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="truncate">{b.source_label || b.source_type}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBrief(b);
                          setActiveTab("workbench");
                        }}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border border-teal-500/35 bg-teal-500/10 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-500/20"
                      >
                        <span>Open Brief</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredBriefs.length === 0 && (
                <div className="col-span-full rounded-2xl border border-dashed border-slate-800 p-10 text-center text-xs text-slate-400">
                  {briefs.length === 0
                    ? "No saved briefs yet. Distill a source in the Workbench tab first!"
                    : "No saved briefs match your current search or filter."}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "coach" && (
          <div className="max-w-5xl">
            <SocraticTutorPanel
              factoryId="distiller"
              contextKey="distiller-general"
              topic={activeBrief?.title || "Source Distillation & Active Recall"}
              contextText={activeBrief?.summary || "Help convert dense readings into atomic mental models and SM-2 flashcards."}
            />
          </div>
        )}
      </div>
    </div>
  );
}
