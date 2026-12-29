import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Edit3,
  ExternalLink,
  FileText,
  FlaskConical,
  HelpCircle,
  Layers,
  Loader2,
  MessageSquareQuote,
  Newspaper,
  Plus,
  Printer,
  Scale,
  Send,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { selectPendingCodexChapter } from "../../../core/components/LoreCodexTab";
import { RichTutorText } from "../../../core/components/RichTutorText";
import { subTabClass } from "../../../core/components/StudioTabs";
import { FACTORY_META_MAP } from "../../../core/factoryTaxonomy";
import type {
  DeepDiveDossier,
  DistillerBrief,
  DistillerFlashcard,
  FactoryInfo,
  ScoopIssue,
} from "../../../core/types";
import {
  buildBriefMarkdown,
  buildPrintableBriefHtml,
  getCodexChaptersForFactory,
  LENS_BADGE_MAP,
} from "../helpers";

type BriefSubTab = "overview" | "flashcards" | "glossary" | "formulas";

export interface DistillerBriefPanelProps {
  brief: DistillerBrief;
  loreFactories: FactoryInfo[];
  dossiers: DeepDiveDossier[];
  scoopIssues: ScoopIssue[];
  onBriefUpdated: (updated: DistillerBrief) => void;
  onDossierCreated?: (slug: string) => void;
  onLaunchFactory: (factoryId: string, startTour?: boolean, initialTab?: string, initialDemo?: string) => void;
  onSendToFeynman: (conceptTitle: string, sourceFactoryId: string) => void;
  onBanner: (msg: string) => void;
}

const SOURCE_TYPE_BADGE: Record<string, string> = {
  text: "Notes / Text",
  upload: "Uploaded File",
  url: "Web Article",
};

export function DistillerBriefPanel({
  brief,
  loreFactories,
  dossiers,
  scoopIssues,
  onBriefUpdated,
  onDossierCreated,
  onLaunchFactory,
  onSendToFeynman,
  onBanner,
}: DistillerBriefPanelProps) {
  const [subTab, setSubTab] = useState<BriefSubTab>("overview");
  const [targetFid, setTargetFid] = useState(brief.target_factory_id || "ml");
  const [codexChapterId, setCodexChapterId] = useState(() => {
    const opts = getCodexChaptersForFactory(brief.target_factory_id || "ml");
    return opts[0]?.id || `${brief.target_factory_id || "ml"}-ch-0`;
  });
  const [dossierTarget, setDossierTarget] = useState<string>(
    brief.sent_to_deepdive_slug || dossiers[0]?.slug || "__new__"
  );
  const [scoopIssueId, setScoopIssueId] = useState<number>(
    brief.sent_to_scoop_issue_id || scoopIssues[0]?.id || 0
  );
  const [scoopFocusInfo, setScoopFocusInfo] = useState<{ issueId: number; storyId: number | null } | null>(null);

  const [selectedCards, setSelectedCards] = useState<Record<number, boolean>>({});
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [cardDraft, setCardDraft] = useState<DistillerFlashcard>({
    topic: "",
    front: "",
    back: "",
    hint: "",
    formula_or_smiles: "",
  });
  const [addingCard, setAddingCard] = useState(false);

  const [answerDrafts, setAnswerDrafts] = useState<Record<number, string>>({});
  const [actionBusy, setActionBusy] = useState("");
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedLatexIdx, setCopiedLatexIdx] = useState<number | null>(null);
  const [auditedCaseSlug, setAuditedCaseSlug] = useState("");

  const chapterOptions = useMemo(() => getCodexChaptersForFactory(targetFid), [targetFid]);

  // Reset per-brief controls cleanly when switching active brief
  useEffect(() => {
    const fid = brief.target_factory_id || "ml";
    setTargetFid(fid);
    const chapters = getCodexChaptersForFactory(fid);
    const preferredChapter =
      brief.sent_to_codex_chapter && chapters.some((c) => c.id === brief.sent_to_codex_chapter)
        ? brief.sent_to_codex_chapter
        : chapters[0]?.id || `${fid}-ch-0`;
    setCodexChapterId(preferredChapter);
    setDossierTarget(brief.sent_to_deepdive_slug || dossiers[0]?.slug || "__new__");
    setScoopIssueId(brief.sent_to_scoop_issue_id || scoopIssues[0]?.id || 0);
    setScoopFocusInfo(null);
    setAuditedCaseSlug("");
    setEditingIdx(null);
    setAddingCard(false);
    setAnswerDrafts({});

    const nextSel: Record<number, boolean> = {};
    brief.flashcards.forEach((fc, idx) => {
      nextSel[idx] = !fc.minted;
    });
    setSelectedCards(nextSel);
  }, [brief.id]);

  // Ensure chapter stays valid when target studio changes
  useEffect(() => {
    if (!chapterOptions.some((c) => c.id === codexChapterId)) {
      setCodexChapterId(chapterOptions[0]?.id || `${targetFid}-ch-0`);
    }
  }, [chapterOptions, codexChapterId, targetFid]);

  // Ensure Scoop issue stays populated once issues finish loading
  useEffect(() => {
    if (!scoopIssueId && scoopIssues.length > 0) {
      setScoopIssueId(brief.sent_to_scoop_issue_id || scoopIssues[0].id);
    }
  }, [scoopIssues, scoopIssueId, brief.sent_to_scoop_issue_id]);

  const unmintedCount = brief.flashcards.filter((fc) => !fc.minted).length;
  const selectedUnmintedCount = brief.flashcards.filter((fc, idx) => selectedCards[idx] && !fc.minted).length;
  const studioName = FACTORY_META_MAP[brief.target_factory_id]?.name || brief.target_factory_id;
  const lensBadge = LENS_BADGE_MAP[brief.lens || "study_guide"] || "Study Guide";
  const sourceBadge = SOURCE_TYPE_BADGE[brief.source_type || "text"] || brief.source_type || "Notes";

  const handleCopyMarkdown = async () => {
    const md = buildBriefMarkdown(brief, studioName);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedMd(true);
      onBanner("Copied full Markdown study brief to clipboard.");
      setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      onBanner("Clipboard blocked by browser — use Print Study Sheet instead.");
    }
  };

  const handlePrintSheet = () => {
    const html = buildPrintableBriefHtml(brief, studioName);
    const popup = window.open("", "_blank");
    if (!popup) {
      onBanner("Pop-up blocked — allow pop-ups to open the Printable Study Sheet.");
      return;
    }
    popup.opener = null;
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    setTimeout(() => {
      try {
        popup.print();
      } catch {
        // ignore manual print cancel
      }
    }, 250);
  };

  const handleMintSrs = async () => {
    const indices = brief.flashcards
      .map((fc, idx) => (selectedCards[idx] && !fc.minted ? idx : -1))
      .filter((idx) => idx >= 0);
    if (!indices.length) {
      onBanner("Select at least one unminted flashcard first.");
      return;
    }
    setActionBusy("mint");
    try {
      const res = await cogworksApi.mintDistillerSrs(brief.id, {
        factory_id: targetFid,
        card_indices: indices,
      });
      onBriefUpdated(res.brief);
      const refreshedSel: Record<number, boolean> = {};
      res.brief.flashcards.forEach((fc, i) => {
        refreshedSel[i] = !fc.minted;
      });
      setSelectedCards(refreshedSel);
      onBanner(`Minted ${res.minted_now} SM-2 flashcard(s) into '${FACTORY_META_MAP[targetFid]?.name || targetFid}'.`);
    } catch (err) {
      onBanner((err as Error).message || "Failed to mint flashcards.");
    } finally {
      setActionBusy("");
    }
  };

  const handleSaveCardEdit = async (idx: number) => {
    if (!cardDraft.front.trim() || !cardDraft.back.trim()) {
      onBanner("Flashcard front and back cannot be empty.");
      return;
    }
    setActionBusy("save-card");
    try {
      const updatedCards = brief.flashcards.map((fc, i) =>
        i === idx ? { ...fc, ...cardDraft, topic: cardDraft.topic.trim() || brief.title } : fc
      );
      const updated = await cogworksApi.updateDistillerBrief(brief.id, { flashcards: updatedCards });
      onBriefUpdated(updated);
      setEditingIdx(null);
      onBanner("Saved updated flashcard draft.");
    } catch (err) {
      onBanner((err as Error).message || "Could not update flashcard.");
    } finally {
      setActionBusy("");
    }
  };

  const handleRemoveCard = async (idx: number) => {
    setActionBusy("save-card");
    try {
      const updatedCards = brief.flashcards.filter((_, i) => i !== idx);
      const updated = await cogworksApi.updateDistillerBrief(brief.id, { flashcards: updatedCards });
      onBriefUpdated(updated);
      onBanner("Removed draft flashcard.");
    } catch (err) {
      onBanner((err as Error).message || "Could not remove flashcard.");
    } finally {
      setActionBusy("");
    }
  };

  const handleCreateCustomCard = async () => {
    if (!cardDraft.front.trim() || !cardDraft.back.trim()) {
      onBanner("Enter both a Question (Front) and Answer (Back).");
      return;
    }
    setActionBusy("save-card");
    try {
      const nextCard: DistillerFlashcard = {
        topic: cardDraft.topic.trim() || brief.title,
        front: cardDraft.front.trim(),
        back: cardDraft.back.trim(),
        hint: cardDraft.hint.trim(),
        formula_or_smiles: cardDraft.formula_or_smiles.trim(),
        minted: false,
      };
      const updated = await cogworksApi.updateDistillerBrief(brief.id, {
        flashcards: [...brief.flashcards, nextCard],
      });
      onBriefUpdated(updated);
      setAddingCard(false);
      setCardDraft({ topic: "", front: "", back: "", hint: "", formula_or_smiles: "" });
      setSelectedCards((prev) => ({ ...prev, [updated.flashcards.length - 1]: true }));
      onBanner("Added custom SM-2 card draft.");
    } catch (err) {
      onBanner((err as Error).message || "Failed to add flashcard.");
    } finally {
      setActionBusy("");
    }
  };

  const handleGlossaryToCard = async (term: string, definition: string) => {
    setActionBusy("save-card");
    try {
      const nextCard: DistillerFlashcard = {
        topic: term.slice(0, 100),
        front: `Define and explain the significance of: ${term}`,
        back: definition,
        hint: `Key vocabulary from ${brief.title}`,
        formula_or_smiles: "",
        minted: false,
      };
      const updated = await cogworksApi.updateDistillerBrief(brief.id, {
        flashcards: [...brief.flashcards, nextCard],
      });
      onBriefUpdated(updated);
      setSelectedCards((prev) => ({ ...prev, [updated.flashcards.length - 1]: true }));
      onBanner(`Added glossary card for "${term}" into Draft Flashcards.`);
    } catch (err) {
      onBanner((err as Error).message || "Could not add glossary flashcard.");
    } finally {
      setActionBusy("");
    }
  };

  const handleSendCodex = async () => {
    setActionBusy("codex");
    try {
      const res = await cogworksApi.sendDistillerToCodex(brief.id, {
        factory_id: targetFid,
        chapter_id: codexChapterId,
      });
      onBriefUpdated(res.brief);
      const chapterLabel = chapterOptions.find((c) => c.id === res.chapter_id)?.label || res.chapter_id || "Codex";
      onBanner(`Saved distilled brief to ${FACTORY_META_MAP[res.factory_id]?.name || res.factory_id} (${chapterLabel}).`);
    } catch (err) {
      onBanner((err as Error).message || "Failed to send to Codex.");
    } finally {
      setActionBusy("");
    }
  };

  const handleSendDeepDive = async () => {
    setActionBusy("deepdive");
    try {
      const isCreateNew = dossierTarget === "__new__";
      const matchedDossier = !isCreateNew ? dossiers.find((d) => d.slug === dossierTarget) : undefined;
      const res = await cogworksApi.sendDistillerToDeepDive(brief.id, {
        dossier_id: matchedDossier?.id,
        dossier_slug: isCreateNew ? "" : dossierTarget,
        create_new: isCreateNew,
        new_topic: isCreateNew ? brief.title : "",
      });
      onBriefUpdated(res.brief);
      setDossierTarget(res.dossier_slug);
      if (res.created_new) {
        onDossierCreated?.(res.dossier_slug);
      }
      onBanner(
        res.created_new
          ? `Created new Deep Dive dossier '${res.dossier_title || res.dossier_slug}' from this brief.`
          : `Attached distilled update to Deep Dive '${res.dossier_title || res.dossier_slug}'.`
      );
    } catch (err) {
      onBanner((err as Error).message || "Failed to send to Deep Dive.");
    } finally {
      setActionBusy("");
    }
  };

  const handleSendDecision = async () => {
    setActionBusy("decision");
    try {
      const res = await cogworksApi.sendDistillerToDecision(brief.id);
      setAuditedCaseSlug(res.case_slug);
      onBanner(`Audited brief in Decision & Argument Forge ('${res.case_slug}').`);
    } catch (err) {
      onBanner((err as Error).message || "Failed to audit in Decision Forge.");
    } finally {
      setActionBusy("");
    }
  };

  const handleSendScoop = async () => {
    setActionBusy("scoop");
    try {
      const res = await cogworksApi.sendDistillerToScoop(brief.id, {
        issue_id: scoopIssueId || undefined,
      });
      onBriefUpdated(res.brief);
      setScoopFocusInfo({ issueId: res.issue_id, storyId: res.story_id });
      onBanner(`Drafted feature story in Scoop ('${res.issue_masthead}').`);
    } catch (err) {
      onBanner((err as Error).message || "Failed to draft story in Scoop.");
    } finally {
      setActionBusy("");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4" data-distiller-brief="true">
      {/* Brief Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-teal-500/40 bg-teal-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-teal-200">
              {lensBadge}
            </span>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-200">
              {studioName}
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
              {sourceBadge} · {brief.source_label || "Notes"}
            </span>
            <span className="rounded-full border border-slate-800 bg-slate-950/70 px-2 py-0.5 font-mono text-[10px] text-slate-400">
              {brief.model_used}
            </span>
          </div>
          <h3 className="mt-2 text-lg font-bold text-white leading-snug">{brief.title}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            data-distiller-copy-md="true"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-teal-500/50 hover:text-white"
          >
            {copiedMd ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <ClipboardCopy className="h-3.5 w-3.5 text-teal-300" />}
            <span>{copiedMd ? "Copied MD" : "Copy Markdown"}</span>
          </button>
          <button
            type="button"
            onClick={handlePrintSheet}
            data-distiller-print-btn="true"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-white"
          >
            <Printer className="h-3.5 w-3.5 text-cyan-300" />
            <span>Print Sheet</span>
          </button>
        </div>
      </div>

      {/* Output Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/70 p-1">
        <button
          type="button"
          onClick={() => setSubTab("overview")}
          className={subTabClass(subTab === "overview", "teal")}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Overview &amp; Claims</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab("flashcards")}
          className={subTabClass(subTab === "flashcards", "emerald")}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Flashcards ({brief.flashcards.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab("glossary")}
          className={subTabClass(subTab === "glossary", "cyan")}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>Glossary &amp; Questions ({brief.glossary.length + brief.questions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab("formulas")}
          className={subTabClass(subTab === "formulas", "indigo")}
        >
          <FlaskConical className="h-3.5 w-3.5" />
          <span>Formulas &amp; Source ({brief.formulas.length})</span>
        </button>
      </div>

      {/* SUBTAB 1: Overview, Claims & Cross-Studio Routing */}
      {subTab === "overview" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs leading-relaxed text-slate-200">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-teal-300">Synthesis Summary</div>
            <RichTutorText content={brief.summary} conceptFactoryId={brief.target_factory_id} />
          </div>

          {brief.claims.length > 0 && (
            <div>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                Core Claims &amp; Mechanisms ({brief.claims.length})
              </div>
              <ol className="space-y-1.5 text-xs text-slate-200">
                {brief.claims.map((claim, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-800/80 bg-slate-950/55 px-3 py-2.5"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 font-mono text-[10px] font-bold text-cyan-300">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <RichTutorText content={claim} conceptFactoryId={brief.target_factory_id} />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Cross-Studio Routing Desk */}
          <div className="rounded-2xl border border-teal-500/30 bg-teal-950/15 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-teal-200">Route Brief Into CogWorks Studios</div>
                <div className="text-[11px] text-slate-400">
                  Send distilled knowledge into Lore Codex chapters, Deep Dive dossiers, Feynman practice, Decision Forge, or Scoop
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubTab("flashcards")}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>
                  {unmintedCount > 0 ? `Review & Mint ${unmintedCount} Cards` : `${brief.minted_count} SM-2 Minted`}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* Codex Notes Router */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-200">
                    <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
                    Lore Codex Notes
                  </span>
                  {brief.sent_to_codex && (
                    <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
                      Saved ✓
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  <select
                    value={targetFid}
                    onChange={(e) => setTargetFid(e.target.value)}
                    data-distiller-target-select="true"
                    className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    {loreFactories.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={codexChapterId}
                    onChange={(e) => setCodexChapterId(e.target.value)}
                    data-distiller-chapter-select="true"
                    className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    {chapterOptions.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={Boolean(actionBusy)}
                    onClick={handleSendCodex}
                    data-distiller-codex-btn="true"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-indigo-500/45 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-60"
                  >
                    {actionBusy === "codex" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                    <span>Save to Codex</span>
                  </button>
                  {brief.sent_to_codex && (
                    <button
                      type="button"
                      onClick={() => {
                        selectPendingCodexChapter(targetFid, brief.sent_to_codex_chapter || codexChapterId);
                        onLaunchFactory(targetFid, false, "codex");
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-indigo-300 hover:text-white"
                    >
                      <span>Open Codex</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Deep Dive Dossier Router */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200">
                    <Target className="h-3.5 w-3.5 text-cyan-400" />
                    Target Deep Dive Dossier
                  </span>
                  {brief.sent_to_deepdive_slug && (
                    <span className="truncate max-w-[140px] rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                      {brief.sent_to_deepdive_slug} ✓
                    </span>
                  )}
                </div>
                <select
                  value={dossierTarget}
                  onChange={(e) => setDossierTarget(e.target.value)}
                  data-distiller-dossier-select="true"
                  className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                >
                  {dossiers.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.title}
                    </option>
                  ))}
                  <option value="__new__">+ Create New Dossier from Brief</option>
                </select>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={Boolean(actionBusy)}
                    onClick={handleSendDeepDive}
                    data-distiller-deepdive-btn="true"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-60"
                  >
                    {actionBusy === "deepdive" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Target className="h-3.5 w-3.5" />}
                    <span>{dossierTarget === "__new__" ? "Create Dossier" : "Send to Deep Dive"}</span>
                  </button>
                  {brief.sent_to_deepdive_slug && (
                    <button
                      type="button"
                      onClick={() => onLaunchFactory("deepdive", false, "brief", brief.sent_to_deepdive_slug)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-cyan-300 hover:text-white"
                    >
                      <span>Open Dossier</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scoop Press Router */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                    <Newspaper className="h-3.5 w-3.5 text-amber-400" />
                    Scoop Publishing Studio
                  </span>
                  {Boolean(brief.sent_to_scoop_issue_id) && (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                      Drafted ✓
                    </span>
                  )}
                </div>
                <select
                  value={scoopIssueId}
                  onChange={(e) => setScoopIssueId(Number(e.target.value))}
                  data-distiller-scoop-select="true"
                  className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                >
                  {scoopIssues.length === 0 ? (
                    <option value={0}>Latest Scoop Issue</option>
                  ) : (
                    scoopIssues.map((iss) => (
                      <option key={iss.id} value={iss.id}>
                        {iss.masthead} ({iss.issue_label})
                      </option>
                    ))
                  )}
                </select>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={Boolean(actionBusy)}
                    onClick={handleSendScoop}
                    data-distiller-scoop-btn="true"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-60"
                  >
                    {actionBusy === "scoop" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Newspaper className="h-3.5 w-3.5" />}
                    <span>Draft Story in Scoop</span>
                  </button>
                  {Boolean(brief.sent_to_scoop_issue_id) && (
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          window.sessionStorage.setItem(
                            "cogworks_scoop_focus",
                            JSON.stringify({
                              issueId: scoopFocusInfo?.issueId || brief.sent_to_scoop_issue_id,
                              storyId: scoopFocusInfo?.storyId ?? null,
                            })
                          );
                        } catch {
                          // ignore storage errors
                        }
                        onLaunchFactory("scoop", false, "newsroom");
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:text-white"
                    >
                      <span>Open in Scoop</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Feynman & Decision Forge Quick Handoffs */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 flex flex-col justify-between gap-2">
                <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Active Testing &amp; Claim Audit</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Stress-test your understanding in Feynman Teach-Back or audit claims &amp; hidden assumptions in Decision Forge.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onSendToFeynman(brief.title, targetFid)}
                    data-distiller-feynman-btn="true"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <MessageSquareQuote className="h-3.5 w-3.5" />
                    <span>Teach Back in Feynman</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(actionBusy)}
                    onClick={handleSendDecision}
                    data-distiller-decision-btn="true"
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rose-500/45 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-60"
                  >
                    {actionBusy === "decision" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Scale className="h-3.5 w-3.5" />}
                    <span>{auditedCaseSlug ? "Re-Audit Claim" : "Audit in Decision"}</span>
                  </button>
                  {auditedCaseSlug && (
                    <button
                      type="button"
                      data-distiller-open-decision="true"
                      onClick={() => {
                        try {
                          window.sessionStorage.setItem("cogworks_pending_decision_slug_v1", auditedCaseSlug);
                        } catch {
                          // ignore storage errors
                        }
                        onLaunchFactory("decision", false, "forge");
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:text-white"
                    >
                      <span>Open Case</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: Editable SM-2 Flashcards */}
      {subTab === "flashcards" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={targetFid}
                onChange={(e) => setTargetFid(e.target.value)}
                data-distiller-target-select="true"
                className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
              >
                {loreFactories.map((f) => (
                  <option key={f.id} value={f.id}>
                    Deck: {f.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const all: Record<number, boolean> = {};
                  brief.flashcards.forEach((fc, idx) => {
                    all[idx] = !fc.minted;
                  });
                  setSelectedCards(all);
                }}
                className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setSelectedCards({})}
                className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-400 hover:text-white"
              >
                Clear
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingIdx(null);
                  setAddingCard((v) => !v);
                  setCardDraft({ topic: brief.title, front: "", back: "", hint: "", formula_or_smiles: "" });
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:border-cyan-500/50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Card</span>
              </button>
              <button
                type="button"
                disabled={Boolean(actionBusy) || selectedUnmintedCount === 0}
                onClick={handleMintSrs}
                data-distiller-mint-btn="true"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-bold text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50"
              >
                {actionBusy === "mint" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Layers className="h-3.5 w-3.5" />}
                <span>Mint {selectedUnmintedCount} Card{selectedUnmintedCount === 1 ? "" : "s"} to SM-2</span>
              </button>
            </div>
          </div>

          {addingCard && (
            <div className="rounded-xl border border-cyan-500/40 bg-slate-950/90 p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-cyan-200">New SM-2 Flashcard Draft</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={cardDraft.topic}
                  onChange={(e) => setCardDraft((p) => ({ ...p, topic: e.target.value }))}
                  placeholder="Topic label"
                  className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  value={cardDraft.formula_or_smiles}
                  onChange={(e) => setCardDraft((p) => ({ ...p, formula_or_smiles: e.target.value }))}
                  placeholder="Optional formula or SMILES"
                  className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <textarea
                rows={2}
                value={cardDraft.front}
                onChange={(e) => setCardDraft((p) => ({ ...p, front: e.target.value }))}
                placeholder="Front (Question / Prompt)"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
              <textarea
                rows={2}
                value={cardDraft.back}
                onChange={(e) => setCardDraft((p) => ({ ...p, back: e.target.value }))}
                placeholder="Back (Answer / Mechanism)"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                value={cardDraft.hint}
                onChange={(e) => setCardDraft((p) => ({ ...p, hint: e.target.value }))}
                placeholder="Optional hint"
                className="min-h-[34px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddingCard(false)}
                  className="min-h-[32px] rounded-lg border border-slate-700 px-3 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={Boolean(actionBusy)}
                  onClick={handleCreateCustomCard}
                  className="min-h-[32px] rounded-lg bg-cyan-500 px-3 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                >
                  Save New Card
                </button>
              </div>
            </div>
          )}

          {brief.flashcards.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
              No flashcards yet. Click <strong>Add Card</strong> above or promote terms from the Glossary tab.
            </div>
          ) : (
            <div className="space-y-2.5">
              {brief.flashcards.map((fc, idx) => {
                const isEditing = editingIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border p-3.5 text-xs transition ${
                      fc.minted
                        ? "border-emerald-500/35 bg-emerald-950/15"
                        : "border-slate-800 bg-slate-950/75"
                    }`}
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            value={cardDraft.topic}
                            onChange={(e) => setCardDraft((p) => ({ ...p, topic: e.target.value }))}
                            placeholder="Topic"
                            className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                          />
                          <input
                            type="text"
                            value={cardDraft.formula_or_smiles}
                            onChange={(e) => setCardDraft((p) => ({ ...p, formula_or_smiles: e.target.value }))}
                            placeholder="Formula / SMILES"
                            className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={cardDraft.front}
                          onChange={(e) => setCardDraft((p) => ({ ...p, front: e.target.value }))}
                          placeholder="Front"
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                        />
                        <textarea
                          rows={2}
                          value={cardDraft.back}
                          onChange={(e) => setCardDraft((p) => ({ ...p, back: e.target.value }))}
                          placeholder="Back"
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={cardDraft.hint}
                          onChange={(e) => setCardDraft((p) => ({ ...p, hint: e.target.value }))}
                          placeholder="Hint"
                          className="min-h-[34px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingIdx(null)}
                            className="min-h-[32px] rounded-lg border border-slate-700 px-3 text-xs text-slate-300"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(actionBusy)}
                            onClick={() => handleSaveCardEdit(idx)}
                            data-distiller-save-card-btn="true"
                            className="min-h-[32px] rounded-lg bg-teal-500 px-3 text-xs font-bold text-slate-950 hover:bg-teal-400"
                          >
                            Save Card
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          disabled={Boolean(fc.minted)}
                          checked={Boolean(selectedCards[idx] && !fc.minted)}
                          onChange={(e) => setSelectedCards((prev) => ({ ...prev, [idx]: e.target.checked }))}
                          aria-label={`Select flashcard ${idx + 1}`}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-teal-400"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-teal-200">
                              {fc.topic || brief.title}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {fc.minted ? (
                                <>
                                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Minted · {FACTORY_META_MAP[fc.minted_factory_id || targetFid]?.name || fc.minted_factory_id || targetFid}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onLaunchFactory(fc.minted_factory_id || targetFid, false, "drills")
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 hover:text-white"
                                  >
                                    <span>Drill</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAddingCard(false);
                                      setEditingIdx(idx);
                                      setCardDraft({ ...fc });
                                    }}
                                    data-distiller-edit-card-btn={idx}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
                                  >
                                    <Edit3 className="h-3 w-3" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveCard(idx)}
                                    className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-900 p-1 text-slate-400 hover:text-rose-300"
                                    title="Remove draft card"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="font-semibold text-white">{fc.front}</div>
                          <div className="text-slate-300">{fc.back}</div>
                          {(fc.hint || fc.formula_or_smiles) && (
                            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400">
                              {fc.hint && <span>Hint: {fc.hint}</span>}
                              {fc.formula_or_smiles && (
                                <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-indigo-300">
                                  {fc.formula_or_smiles}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: Glossary & Interactive Conceptual Check Questions */}
      {subTab === "glossary" && (
        <div className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                Key Glossary ({brief.glossary.length})
              </div>
              <span className="text-[11px] text-slate-400">Promote any term into your SM-2 deck</span>
            </div>
            {brief.glossary.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
                No glossary terms extracted for this brief.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {brief.glossary.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{item.term}</div>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed">{item.definition}</p>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(actionBusy)}
                      onClick={() => handleGlossaryToCard(item.term, item.definition)}
                      className="self-start inline-flex items-center gap-1 rounded-lg border border-teal-500/35 bg-teal-500/10 px-2.5 py-1 text-[11px] font-semibold text-teal-200 hover:bg-teal-500/20"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add to Flashcards</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              Conceptual Check Questions ({brief.questions.length})
            </div>
            {brief.questions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
                No conceptual check questions generated for this brief.
              </div>
            ) : (
              <div className="space-y-3">
                {brief.questions.map((question, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="text-xs font-semibold text-white">
                        <span className="mr-1.5 font-mono text-emerald-300">Q{idx + 1}.</span>
                        {question}
                      </div>
                      <button
                        type="button"
                        onClick={() => onSendToFeynman(question, targetFid)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
                      >
                        <MessageSquareQuote className="h-3 w-3" />
                        <span>Teach Back in Feynman</span>
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={answerDrafts[idx] || ""}
                      onChange={(e) => setAnswerDrafts((prev) => ({ ...prev, [idx]: e.target.value }))}
                      placeholder="Jot your own explanation from memory before checking summary or launching Feynman..."
                      className="w-full rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 4: Formulas & Source Excerpt */}
      {subTab === "formulas" && (
        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Extracted Formulas ({brief.formulas.length})</span>
              </div>
              <button
                type="button"
                onClick={() => onLaunchFactory("mathlab", false, "graph")}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/20"
              >
                <span>Open Formula Lab</span>
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
            {brief.formulas.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
                No equations detected in this source.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {brief.formulas.map((f, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-300">{f.label}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(f.latex);
                            setCopiedLatexIdx(idx);
                            setTimeout(() => setCopiedLatexIdx(null), 1500);
                          } catch {
                            // ignore clipboard restriction
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300 hover:text-white"
                      >
                        {copiedLatexIdx === idx ? <Check className="h-3 w-3 text-emerald-400" /> : <ClipboardCopy className="h-3 w-3" />}
                        <span>{copiedLatexIdx === idx ? "Copied" : "LaTeX"}</span>
                      </button>
                    </div>
                    <RichTutorText content={`$${f.latex}$`} conceptFactoryId={brief.target_factory_id} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2 text-[11px] text-slate-400">
              <span className="font-bold uppercase tracking-wider text-slate-300">Source Provenance &amp; Excerpt</span>
              <span>
                {sourceBadge} · {brief.source_label || "Pasted Notes"} · {brief.created_at ? new Date(brief.created_at).toLocaleString() : "Just now"}
              </span>
            </div>
            <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
              {brief.source_excerpt || "No source excerpt recorded for this brief."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
