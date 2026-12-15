import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileSearch,
  FlaskConical,
  Layers,
  Loader2,
  MessageSquare,
  Plus,
  Scale,
  Send,
  Sparkles,
  Target,
  Trash2,
  Upload,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { RichTutorText } from "../../core/components/RichTutorText";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import type { DistillerBrief, FactoryInfo } from "../../core/types";

type DistillerTab = "workbench" | "library" | "coach";
const VALID_TABS: DistillerTab[] = ["workbench", "library", "coach"];
const TAB_LABELS: Record<DistillerTab, string> = {
  workbench: "Distill Workbench",
  library: "Saved Briefs",
  coach: "Distiller Coach",
};

export function DistillerFactoryApp({
  factory,
  showHomeButton,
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

  const loreFactories = factories.filter((f) => (f.wing || "lore") === "lore");
  const [briefs, setBriefs] = useState<DistillerBrief[]>([]);
  const [activeBrief, setActiveBrief] = useState<DistillerBrief | null>(null);

  const [title, setTitle] = useState("");
  const [targetFactoryId, setTargetFactoryId] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [distilling, setDistilling] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Brief action states
  const [mintTargetFid, setMintTargetFid] = useState("");
  const [selectedCards, setSelectedCards] = useState<Record<number, boolean>>({});
  const [actionBusy, setActionBusy] = useState("");
  const [auditedCaseSlugByBrief, setAuditedCaseSlugByBrief] = useState<Record<number, string>>({});
  const [composerOpen, setComposerOpen] = useState(false);
  const [sendMenuOpen, setSendMenuOpen] = useState(false);
  const sendMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sendMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (sendMenuRef.current && !sendMenuRef.current.contains(e.target as Node)) {
        setSendMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSendMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onEsc);
    };
  }, [sendMenuOpen]);

  const loadBriefs = useCallback(async () => {
    const list = await cogworksApi.listDistillerBriefs();
    setBriefs(list);
    if (list.length > 0 && !activeBrief) {
      selectBrief(list[0]);
    }
  }, []);

  useEffect(() => {
    loadBriefs();
  }, []);

  const selectBrief = (brief: DistillerBrief) => {
    setActiveBrief(brief);
    setMintTargetFid(brief.target_factory_id || "ml");
    const initSel: Record<number, boolean> = {};
    brief.flashcards.forEach((fc, i) => {
      initSel[i] = !fc.minted;
    });
    setSelectedCards(initSel);
  };

  const handleFileExtract = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploading(true);
    setStatusMsg("");
    try {
      const res = await cogworksApi.extractDistillerFiles(Array.from(e.target.files));
      setSourceText((prev) => (prev ? `${prev}\n\n${res.text}` : res.text));
      if (!sourceLabel) setSourceLabel(res.filename);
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
        source_type: sourceLabel ? "upload" : "text",
      });
      setBriefs((prev) => [created, ...prev]);
      selectBrief(created);
      setTitle("");
      setSourceLabel("");
      setSourceText("");
      setComposerOpen(false);
      setStatusMsg(`Distilled "${created.title}" cleanly (${created.flashcards.length} draft flashcards ready).`);
    } catch (err) {
      setStatusMsg((err as Error).message || "Distillation error.");
    } finally {
      setDistilling(false);
    }
  };

  const handleMintSrs = async () => {
    if (!activeBrief) return;
    const indices = activeBrief.flashcards
      .map((fc, idx) => (selectedCards[idx] && !fc.minted ? idx : -1))
      .filter((idx) => idx >= 0);
    if (!indices.length) {
      setStatusMsg("Select at least one unminted flashcard first.");
      return;
    }
    setActionBusy("mint");
    try {
      const res = await cogworksApi.mintDistillerSrs(activeBrief.id, {
        factory_id: mintTargetFid || activeBrief.target_factory_id,
        card_indices: indices,
      });
      setBriefs((prev) => prev.map((b) => (b.id === res.brief.id ? res.brief : b)));
      selectBrief(res.brief);
      setStatusMsg(`Minted ${res.minted_now} real SM-2 flashcard(s) directly into '${mintTargetFid || activeBrief.target_factory_id}'.`);
    } finally {
      setActionBusy("");
    }
  };

  const handleSendCodex = async () => {
    if (!activeBrief) return;
    setActionBusy("codex");
    try {
      const res = await cogworksApi.sendDistillerToCodex(activeBrief.id, {
        factory_id: mintTargetFid || activeBrief.target_factory_id,
        chapter_id: "ch-0",
      });
      setBriefs((prev) => prev.map((b) => (b.id === res.brief.id ? res.brief : b)));
      selectBrief(res.brief);
      setStatusMsg(`Saved distilled brief into '${res.factory_id}' Codex Notes (Ch. 0).`);
    } finally {
      setActionBusy("");
    }
  };

  const handleSendDeepDive = async () => {
    if (!activeBrief) return;
    setActionBusy("deepdive");
    try {
      const res = await cogworksApi.sendDistillerToDeepDive(activeBrief.id, {
        dossier_slug: "riemann-hypothesis",
      });
      setBriefs((prev) => prev.map((b) => (b.id === res.brief.id ? res.brief : b)));
      selectBrief(res.brief);
      setStatusMsg(`Sent distilled update straight into Target Deep Dive ('${res.dossier_slug}').`);
    } finally {
      setActionBusy("");
    }
  };

  const handleSendDecision = async () => {
    if (!activeBrief) return;
    setActionBusy("decision");
    try {
      const res = await cogworksApi.sendDistillerToDecision(activeBrief.id);
      setAuditedCaseSlugByBrief((prev) => ({ ...prev, [activeBrief.id]: res.case_slug }));
      setStatusMsg(`Audited brief in Decision & Argument Forge ('${res.case_slug}').`);
    } finally {
      setActionBusy("");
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

  const navTabs: { id: DistillerTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "workbench", label: "Distill Workbench", icon: <FileSearch className="h-4 w-4" /> },
    { id: "library", label: "Saved Briefs", icon: <BookMarked className="h-4 w-4" />, badge: briefs.length },
    { id: "coach", label: "Distiller Coach", icon: <MessageSquare className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => {}}
        onOpenAiSettings={onOpenAiSettings}
      />

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
        <nav className="mb-5 flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
          {navTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === t.id
                  ? "border-teal-500/50 bg-teal-500/15 text-teal-200"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
              }`}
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

        {activeTab === "workbench" && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Tablet/Mobile Collapsed Ingestion Pill when an active brief is displayed */}
            {activeBrief && !composerOpen && !sourceText.trim() && (
              <div className="xl:hidden flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">Distill New Source</div>
                  <div className="text-[11px] text-slate-400">Paste notes, upload PDF/DOCX/photo, or extract claims</div>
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
              className={`rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 xl:col-span-5 h-fit ${
                activeBrief && !composerOpen && !sourceText.trim() ? "hidden xl:block" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">Drop Article, Paper, PDF or Photo</h2>
                  <p className="text-[11px] text-slate-400">Extract claims, formulas &amp; SM-2 flashcards</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:border-teal-500/50">
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    <span>Upload Files</span>
                    <input
                      ref={fileRef}
                      type="file"
                      multiple
                      accept=".txt,.md,.docx,.pdf,image/*"
                      onChange={handleFileExtract}
                      className="hidden"
                    />
                  </label>
                  {activeBrief && (
                    <button
                      type="button"
                      onClick={() => setComposerOpen(false)}
                      className="xl:hidden inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-300"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                      <span>Hide</span>
                    </button>
                  )}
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
                  <option value="">Auto-detect Lore factory</option>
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

              <textarea
                rows={10}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="Paste any paper abstract, Wikipedia explanation, textbook excerpt, or lecture notes..."
                data-distiller-input="true"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white leading-relaxed focus:border-teal-400 focus:outline-none"
              />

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

            {/* Right Output & Bridges Column */}
            <div className="xl:col-span-7 space-y-4">
              {!activeBrief ? (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center space-y-2">
                  <FileSearch className="mx-auto h-8 w-8 text-teal-400" />
                  <div className="text-sm font-bold text-white">No Brief Selected Yet</div>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Paste notes or upload a PDF/photo on the left and click <strong>Distill Source</strong> to synthesize claims, Formula Lab equations, and draft SM-2 flashcards.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4" data-distiller-brief="true">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-teal-500/40 bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-200">
                          {activeBrief.model_used}
                        </span>
                        <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                          target: {activeBrief.target_factory_id}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-bold text-white">{activeBrief.title}</h3>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-200">
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-teal-300">Synthesis Summary</div>
                    <RichTutorText content={activeBrief.summary} conceptFactoryId={activeBrief.target_factory_id} />
                  </div>

                  {/* Core Claims */}
                  {activeBrief.claims.length > 0 && (
                    <div>
                      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">Core Claims &amp; Mechanisms</div>
                      <ul className="space-y-1.5 text-xs text-slate-200">
                        {activeBrief.claims.map((c, idx) => (
                          <li key={idx} className="rounded-lg border border-slate-800/80 bg-slate-950/50 px-3 py-2">
                            <RichTutorText content={c} conceptFactoryId={activeBrief.target_factory_id} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Equations */}
                  {activeBrief.formulas.length > 0 && (
                    <div>
                      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                        <FlaskConical className="h-3.5 w-3.5" />
                        Formulas Extracted · Click for Formula Lab
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {activeBrief.formulas.map((f, idx) => (
                          <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                            <div className="text-[11px] font-semibold text-slate-300">{f.label}</div>
                            <div className="mt-1">
                              <RichTutorText content={`$${f.latex}$`} conceptFactoryId={activeBrief.target_factory_id} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Bridges */}
                  <div className="rounded-xl border border-teal-500/30 bg-teal-950/15 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-teal-200">Push Brief Into CogWorks</span>
                      <select
                        value={mintTargetFid}
                        onChange={(e) => setMintTargetFid(e.target.value)}
                        data-distiller-target-select="true"
                        className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200"
                      >
                        {loreFactories.map((f) => (
                          <option key={f.id} value={f.id}>
                            Destination: {f.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={Boolean(actionBusy)}
                        onClick={handleMintSrs}
                        data-distiller-mint-btn="true"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-60"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>Mint Selected to SM-2 ({activeBrief.minted_count} minted)</span>
                      </button>

                      <div ref={sendMenuRef} className="relative">
                        <button
                          type="button"
                          data-distiller-send-menu="true"
                          disabled={Boolean(actionBusy)}
                          onClick={() => setSendMenuOpen((v) => !v)}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                            sendMenuOpen
                              ? "border-cyan-400 bg-slate-800 text-white"
                              : "border-cyan-500/45 bg-slate-950 text-cyan-200 hover:border-cyan-400/60"
                          } disabled:opacity-60`}
                        >
                          <Send className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Send to</span>
                          <ChevronDown className="h-3.5 w-3.5 opacity-80" />
                        </button>

                        {sendMenuOpen && (
                          <div className="absolute left-0 z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-700 bg-[#0c1220] p-1.5 text-xs shadow-2xl space-y-1">
                            <button
                              type="button"
                              disabled={Boolean(actionBusy)}
                              onClick={() => {
                                setSendMenuOpen(false);
                                void handleSendCodex();
                              }}
                              data-distiller-codex-btn="true"
                              className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-semibold text-indigo-200 hover:bg-slate-800 disabled:opacity-60"
                            >
                              <span className="inline-flex items-center gap-2">
                                <Send className="h-3.5 w-3.5 text-indigo-400" />
                                <span>{activeBrief.sent_to_codex ? "Saved to Codex Notes ✓" : "Send to Codex Notes"}</span>
                              </span>
                            </button>

                            <button
                              type="button"
                              disabled={Boolean(actionBusy)}
                              onClick={() => {
                                setSendMenuOpen(false);
                                void handleSendDeepDive();
                              }}
                              data-distiller-deepdive-btn="true"
                              className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-semibold text-cyan-200 hover:bg-slate-800 disabled:opacity-60"
                            >
                              <span className="inline-flex items-center gap-2">
                                <Target className="h-3.5 w-3.5 text-cyan-400" />
                                <span>{activeBrief.sent_to_deepdive_slug ? `Sent to ${activeBrief.sent_to_deepdive_slug} ✓` : "Send to Target Deep Dive"}</span>
                              </span>
                            </button>

                            <button
                              type="button"
                              disabled={Boolean(actionBusy)}
                              onClick={() => {
                                setSendMenuOpen(false);
                                void handleSendDecision();
                              }}
                              data-distiller-decision-btn="true"
                              className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-semibold text-rose-200 hover:bg-slate-800 disabled:opacity-60"
                            >
                              <span className="inline-flex items-center gap-2">
                                <Scale className="h-3.5 w-3.5 text-rose-400" />
                                <span>{auditedCaseSlugByBrief[activeBrief.id] ? "Audited in Decision Forge ✓" : "Audit in Decision Forge"}</span>
                              </span>
                            </button>
                          </div>
                        )}
                      </div>

                      {activeBrief.sent_to_codex && (
                        <button
                          type="button"
                          onClick={() => launchFactory(mintTargetFid || activeBrief.target_factory_id, false, "codex")}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-indigo-500/35 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:text-white"
                        >
                          <span>Open Codex</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {activeBrief.sent_to_deepdive_slug && (
                        <button
                          type="button"
                          onClick={() => launchFactory("deepdive", false, "brief")}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-cyan-500/35 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:text-white"
                        >
                          <span>Open Deep Dive</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {auditedCaseSlugByBrief[activeBrief.id] && (
                        <button
                          type="button"
                          data-distiller-open-decision="true"
                          onClick={() => {
                            try {
                              window.sessionStorage.setItem(
                                "cogworks_pending_decision_slug_v1",
                                auditedCaseSlugByBrief[activeBrief.id]
                              );
                            } catch {
                              // ignore storage errors
                            }
                            launchFactory("decision", false, "forge");
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-rose-500/35 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:text-white"
                        >
                          <span>Open Decision Forge</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Draft Flashcards */}
                  {activeBrief.flashcards.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Draft SM-2 Flashcards
                      </div>
                      {activeBrief.flashcards.map((fc, idx) => (
                        <label
                          key={idx}
                          className={`flex min-h-[44px] items-start gap-3 rounded-xl border p-3.5 text-xs cursor-pointer ${
                            fc.minted
                              ? "border-emerald-500/30 bg-emerald-950/15"
                              : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={Boolean(fc.minted)}
                            checked={Boolean(selectedCards[idx] && !fc.minted)}
                            onChange={(e) => setSelectedCards((prev) => ({ ...prev, [idx]: e.target.checked }))}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-teal-400"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-white">{fc.front}</span>
                              {fc.minted && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 shrink-0">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Minted
                                </span>
                              )}
                            </div>
                            <div className="text-slate-300">{fc.back}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "library" && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {briefs.map((b) => (
              <div key={b.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-teal-300">
                      {b.target_factory_id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteBrief(b.id)}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-white">{b.title}</h3>
                  <p className="mt-1 text-xs text-slate-400 line-clamp-3">{b.summary}</p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-800 pt-2.5 text-[11px] text-slate-400">
                  <span>{b.minted_count} SRS cards minted</span>
                  <button
                    type="button"
                    onClick={() => {
                      selectBrief(b);
                      setActiveTab("workbench");
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-teal-500/35 bg-teal-500/10 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-500/20"
                  >
                    <span>Open Brief</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {briefs.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-800 p-10 text-center text-xs text-slate-400">
                No saved briefs yet. Distill a source in the Workbench tab first!
              </div>
            )}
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
