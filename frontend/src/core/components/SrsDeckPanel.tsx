import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Download, Eye, Layers, PenTool, Plus, RotateCcw, Shuffle, Sparkles, Upload } from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../api";
import { useChalkboard } from "./ChalkboardModal";
import { ConceptText } from "./ConceptPopover";
import { recordDiscovery } from "../loreCuriosity";
import { FACTORY_META_MAP } from "../factoryTaxonomy";
import type { ProvingShowMeItem } from "../provingShowMe";
import { getCardFormulaLabel, hasClozeSyntax, parseClozeSegments, splitInlineCode } from "../srsHelpers";
import type { SrsCard, SrsSummary } from "../types";
import { ProvingShowMeModal } from "./ProvingShowMeModal";

function FormattedCardText({
  text,
  conceptFactoryId,
  clozeRevealed = true,
}: {
  text: string;
  conceptFactoryId?: string;
  clozeRevealed?: boolean;
}) {
  if (hasClozeSyntax(text)) {
    const clozeSegs = parseClozeSegments(text);
    return (
      <>
        {clozeSegs.map((seg, idx) =>
          seg.type === "cloze" ? (
            clozeRevealed ? (
              <span
                key={idx}
                className="mx-0.5 rounded bg-emerald-500/25 px-1.5 py-0.5 font-semibold text-emerald-200"
              >
                {seg.value}
              </span>
            ) : (
              <span
                key={idx}
                className="mx-0.5 rounded border border-cyan-500/40 bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[0.9em] text-cyan-200"
              >
                [{seg.hint || "..."}]
              </span>
            )
          ) : (
            <span key={idx}>{seg.value}</span>
          )
        )}
      </>
    );
  }
  const segments = splitInlineCode(text);
  if (segments.length === 0) return null;
  return (
    <>
      {segments.map((seg, i) =>
        seg.type === "code" ? (
          <code
            key={i}
            className="mx-0.5 rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[0.92em] text-cyan-200"
          >
            {seg.value}
          </code>
        ) : conceptFactoryId ? (
          <ConceptText key={i} text={seg.value} factoryId={conceptFactoryId} />
        ) : (
          <span key={i}>{seg.value}</span>
        )
      )}
    </>
  );
}

export function SrsDeckPanel({
  factoryId = "orgo",
  extraFactoryIds,
  units,
  selectedUnitId,
  onSelectUnit,
  onSummaryChange,
  hideUnitSelector = false,
  compactHeader = false,
}: {
  factoryId?: string;
  extraFactoryIds?: string[];
  units: { id: string; code: string; title: string }[];
  selectedUnitId: string;
  onSelectUnit: (unitId: string) => void;
  onSummaryChange?: (summary: SrsSummary) => void;
  hideUnitSelector?: boolean;
  compactHeader?: boolean;
}) {
  const [cards, setCards] = useState<SrsCard[]>([]);
  const [summary, setSummary] = useState<SrsSummary | null>(null);
  const [dueOnly, setDueOnly] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [draftAnswer, setDraftAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMeItem, setShowMeItem] = useState<ProvingShowMeItem | null>(null);
  const [ankiNotice, setAnkiNotice] = useState<string | null>(null);
  const importFileRef = useRef<HTMLInputElement | null>(null);
  const { openChalkboard } = useChalkboard();
  const [newCard, setNewCard] = useState({
    unit_id: units[0]?.id || "u1-structure",
    topic: "",
    front: "",
    back: "",
    hint: "",
    formula_or_smiles: "",
  });

  const extraKey = (extraFactoryIds || []).join(",");

  const loadCards = useCallback(async () => {
    setLoading(true);
    try {
      const mergedIds = extraFactoryIds && extraFactoryIds.length > 0 ? Array.from(new Set([factoryId, ...extraFactoryIds])) : undefined;
      const unitParam = !mergedIds && selectedUnitId && selectedUnitId !== "ALL" ? selectedUnitId : undefined;
      const res = await cogworksApi.listSrsCards(factoryId, unitParam, dueOnly, mergedIds);
      setCards(res.cards);
      setSummary(res.summary);
      onSummaryChange?.(res.summary);
      setIndex(0);
      setFlipped(false);
      setShowHint(false);
      setDraftAnswer("");
    } finally {
      setLoading(false);
    }
  }, [factoryId, extraKey, selectedUnitId, dueOnly, onSummaryChange]);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const currentCard = cards[index] || null;

  const handleRate = useCallback(
    async (rating: 1 | 2 | 3 | 4) => {
      if (!currentCard) return;
      const res = await cogworksApi.reviewSrsCard(currentCard.id, rating);
      setSummary(res.summary);
      onSummaryChange?.(res.summary);
      const srcFactory = currentCard.factory_id || factoryId;
      const fMeta = FACTORY_META_MAP[srcFactory] || { name: srcFactory, accent: "#10b981" };
      recordDiscovery({
        id: `srs-${srcFactory}-${currentCard.unit_id}`,
        factoryId: srcFactory,
        factoryName: fMeta.name,
        title: `Refreshed: ${currentCard.topic}`,
        detail: "Locked in a key idea in Memory Gym",
        accent: fMeta.accent,
        tab: "drills",
      });
      setFlipped(false);
      setShowHint(false);
      setDraftAnswer("");
      if (dueOnly && rating > 1) {
        setCards((prev) => {
          const next = prev.filter((c) => c.id !== currentCard.id);
          setIndex((i) => (i >= next.length ? 0 : i));
          return next;
        });
      } else {
        setIndex((i) => (i + 1 >= cards.length ? 0 : i + 1));
      }
    },
    [currentCard, dueOnly, cards.length, onSummaryChange]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showMeItem || showAddModal) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!currentCard) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        handleRate(Number(e.key) as 1 | 2 | 3 | 4);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentCard, flipped, handleRate, showMeItem, showAddModal]);

  const handleAddCard = async () => {
    if (!newCard.front.trim() || !newCard.back.trim()) return;
    await cogworksApi.createSrsCard({
      factory_id: factoryId,
      unit_id: newCard.unit_id,
      topic: newCard.topic || "Custom Concept",
      front: newCard.front,
      back: newCard.back,
      hint: newCard.hint,
      formula_or_smiles: newCard.formula_or_smiles,
    });
    setShowAddModal(false);
    setNewCard({ unit_id: units[0]?.id || "u1-structure", topic: "", front: "", back: "", hint: "", formula_or_smiles: "" });
    loadCards();
  };

  const handleShuffleCards = () => {
    setCards((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    setIndex(0);
    setFlipped(false);
    setShowHint(false);
    setDraftAnswer("");
  };

  const goPrev = () => {
    if (cards.length < 2) return;
    setIndex((i) => (i - 1 + cards.length) % cards.length);
    setFlipped(false);
    setShowHint(false);
    setDraftAnswer("");
  };

  const goNext = () => {
    if (cards.length < 2) return;
    setIndex((i) => (i + 1) % cards.length);
    setFlipped(false);
    setShowHint(false);
    setDraftAnswer("");
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
      {!compactHeader && (
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
          <Layers className="h-4 w-4" />
          <span>Memory Gym · Flashcards</span>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          {summary ? (
            <>
              <span>
                <strong className="text-white">{summary.total_cards}</strong> cards
              </span>
              <span className="text-slate-600">·</span>
              <span>
                <strong className="text-indigo-300">{summary.total_reviews}</strong> refreshed
              </span>
              <span className="text-slate-600">·</span>
              <span>
                <strong className="text-emerald-300">{summary.mastered_count}</strong> locked in
              </span>
            </>
          ) : (
            <span>Spaced-repetition deck</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!hideUnitSelector && (
            <select
              value={selectedUnitId}
              onChange={(e) => onSelectUnit(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200"
            >
              <option value="ALL">All Units ({summary?.total_cards ?? 0})</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.code}: {u.title}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setDueOnly((v) => !v)}
            title="Show only cards due for spaced-repetition review, or browse all cards"
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
              dueOnly
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
            }`}
          >
            {dueOnly ? "Due Only" : "All Cards"}
          </button>

          <button
            type="button"
            onClick={handleShuffleCards}
            disabled={cards.length < 2}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            <Shuffle className="h-3.5 w-3.5 text-cyan-300" />
            Shuffle
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Card
          </button>

          {!IS_STANDALONE && (
            <>
              <a
                href={cogworksApi.getAnkiExportUrl(factoryId, selectedUnitId, "apkg")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                title="Export deck as Anki .apkg"
              >
                <Download className="h-3.5 w-3.5 text-cyan-300" />
                .apkg
              </a>
              <button
                type="button"
                onClick={() => importFileRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                title="Import Anki .apkg, .tsv, or .csv flashcards"
              >
                <Upload className="h-3.5 w-3.5 text-emerald-300" />
                Import
              </button>
              <input
                ref={importFileRef}
                type="file"
                accept=".apkg,.tsv,.csv,.txt"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  try {
                    const targetUnit = selectedUnitId && selectedUnitId !== "ALL" ? selectedUnitId : units[0]?.id || "imported";
                    const res = await cogworksApi.importAnkiDeck(f, factoryId, targetUnit);
                    setAnkiNotice(`Imported ${res.imported} card(s) (${res.skipped} duplicate(s) skipped).`);
                    window.setTimeout(() => setAnkiNotice(null), 4000);
                    loadCards();
                  } catch (err) {
                    setAnkiNotice(`Import error: ${(err as Error).message}`);
                    window.setTimeout(() => setAnkiNotice(null), 4500);
                  }
                }}
              />
            </>
          )}
        </div>
      </div>

      {ankiNotice && (
        <div className="mb-3 rounded-xl border border-cyan-500/35 bg-cyan-950/30 px-3 py-2 text-xs text-cyan-200">
          {ankiNotice}
        </div>
      )}

      {showAddModal && (
        <div className="mb-4 space-y-2.5 rounded-xl border border-indigo-500/30 bg-slate-950/80 p-3.5">
          <div className="text-xs font-semibold text-indigo-300">Create Custom Flashcard</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <select
              value={newCard.unit_id}
              onChange={(e) => setNewCard({ ...newCard, unit_id: e.target.value })}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.code}: {u.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Topic (e.g. Aldol Condensation)"
              value={newCard.topic}
              onChange={(e) => setNewCard({ ...newCard, topic: e.target.value })}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <input
            type="text"
            placeholder="Front prompt..."
            value={newCard.front}
            onChange={(e) => setNewCard({ ...newCard, front: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
          <textarea
            rows={2}
            placeholder="Back answer & mechanistic why..."
            value={newCard.back}
            onChange={(e) => setNewCard({ ...newCard, back: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowAddModal(false)} className="rounded-lg px-3 py-1 text-xs text-slate-400 hover:text-white">
              Cancel
            </button>
            <button onClick={handleAddCard} className="rounded-lg bg-indigo-500 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-400">
              Save Card
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-400">Loading flashcards...</div>
      ) : !currentCard ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-10 text-center">
          <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-400" />
          <div className="text-base font-semibold text-white">Smart refresh queue is all caught up!</div>
          <p className="mt-1 text-xs text-slate-300">Switch to all cards anytime to shuffle or browse favorite concepts.</p>
          <button
            onClick={() => setDueOnly(false)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Browse All Cards
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700/80 bg-slate-950/85 p-5 shadow-inner">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-emerald-300">
                <Sparkles className="h-3 w-3" />
                {currentCard.topic} • {currentCard.state}
              </span>
              {currentCard.factory_id && currentCard.factory_id !== factoryId && (
                <span
                  data-srs-source-factory={currentCard.factory_id}
                  className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200"
                >
                  From: {FACTORY_META_MAP[currentCard.factory_id]?.name || currentCard.factory_id}
                </span>
              )}
            </div>
            <span>
              Card {index + 1} of {cards.length} (Space to flip, 1–4 to rate)
            </span>
          </div>

          <div className="mb-3 rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-1.5 text-[11px] text-slate-300">
            {!flipped
              ? "Step 1: Recall the answer in your head or jot it below — then click Reveal Answer (Space)."
              : "Step 2: Compare your recall, then rate 1–4 to schedule your next review."}
          </div>

          <div className="min-h-[88px] py-1">
            <div className="text-base font-medium leading-relaxed text-white">
              <FormattedCardText text={currentCard.front} clozeRevealed={flipped} />
            </div>

            {!flipped && (
              <div className="mt-3 space-y-2">
                <textarea
                  rows={2}
                  aria-label="Your scratchpad answer (optional)"
                  value={draftAnswer}
                  onChange={(e) => setDraftAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                      e.preventDefault();
                      setFlipped(true);
                    }
                  }}
                  placeholder="Jot your answer here (optional) — or just recall mentally, then press Ctrl+Enter or Reveal Answer..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500/50 focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      openChalkboard({
                        factoryId: currentCard.factory_id || factoryId,
                        topic: currentCard.topic || "Flashcard Sketch",
                        contextKey: `srs-${currentCard.id}`,
                        prompt: `I sketched my recall attempt for: "${currentCard.front}". Check my reasoning Socratically.`,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/20"
                  >
                    <PenTool className="h-3 w-3" />
                    Sketch Answer
                  </button>
                </div>
              </div>
            )}
          </div>

          {!flipped ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
              {currentCard.hint ? (
                <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="font-semibold hover:text-amber-200"
                  >
                    {showHint ? "Hide Hint" : "Show Hint"}
                  </button>
                  {showHint && (
                    <span className="text-amber-200">
                      <FormattedCardText
                        text={currentCard.hint}
                        conceptFactoryId={currentCard.factory_id || factoryId}
                      />
                    </span>
                  )}
                </div>
              ) : (
                <span />
              )}
              <div className="flex flex-wrap items-center gap-2">
                {cards.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  <Eye className="h-4 w-4" />
                  Reveal Answer
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
              {draftAnswer.trim() && (
                <div className="rounded-xl border border-indigo-500/35 bg-indigo-950/25 p-3 text-xs">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                    Your Answer
                  </div>
                  <div className="whitespace-pre-wrap text-slate-200">{draftAnswer.trim()}</div>
                </div>
              )}

              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3.5 text-sm leading-relaxed text-emerald-50">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    Answer
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setShowMeItem({
                        id: String(currentCard.id),
                        source: "flashcard",
                        factoryId: currentCard.factory_id || factoryId,
                        unitId: currentCard.unit_id,
                        topic: currentCard.topic,
                        question: currentCard.front,
                        answer: currentCard.back,
                        hint: currentCard.hint,
                        formulaOrSmiles: currentCard.formula_or_smiles,
                        userAttempt: draftAnswer.trim() || undefined,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
                    title="Open visual walkthrough, Athena dialog, and live lab links for this answer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Show Me
                  </button>
                </div>
                <FormattedCardText
                  text={currentCard.back}
                  conceptFactoryId={currentCard.factory_id || factoryId}
                />
                {currentCard.formula_or_smiles && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-emerald-500/20 pt-2 text-xs">
                    <span className="font-semibold text-cyan-200">
                      {getCardFormulaLabel(
                        currentCard.factory_id || factoryId,
                        currentCard.formula_or_smiles
                      )}
                      :
                    </span>
                    <code className="rounded bg-slate-950/80 px-2 py-0.5 font-mono text-cyan-300">
                      {currentCard.formula_or_smiles}
                    </code>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>How well did you recall it? Pick 1–4 to schedule next review:</span>
                {cards.length > 1 && (
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-1 font-medium text-slate-300 hover:text-white"
                  >
                    Next without rating
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  onClick={() => handleRate(1)}
                  className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-center hover:bg-rose-500/25"
                >
                  <div className="text-xs font-bold text-rose-200">1 • Again</div>
                  <div className="text-[11px] text-rose-300/80">{currentCard.next_intervals?.["1"] || "10m"}</div>
                </button>
                <button
                  onClick={() => handleRate(2)}
                  className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-center hover:bg-amber-500/25"
                >
                  <div className="text-xs font-bold text-amber-200">2 • Hard</div>
                  <div className="text-[11px] text-amber-300/80">{currentCard.next_intervals?.["2"] || "1d"}</div>
                </button>
                <button
                  onClick={() => handleRate(3)}
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-center hover:bg-emerald-500/25"
                >
                  <div className="text-xs font-bold text-emerald-200">3 • Good</div>
                  <div className="text-[11px] text-emerald-300/80">{currentCard.next_intervals?.["3"] || "1d"}</div>
                </button>
                <button
                  onClick={() => handleRate(4)}
                  className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-center hover:bg-cyan-500/25"
                >
                  <div className="text-xs font-bold text-cyan-200">4 • Easy</div>
                  <div className="text-[11px] text-cyan-300/80">{currentCard.next_intervals?.["4"] || "4d"}</div>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ProvingShowMeModal item={showMeItem} onClose={() => setShowMeItem(null)} />
    </div>
  );
}
