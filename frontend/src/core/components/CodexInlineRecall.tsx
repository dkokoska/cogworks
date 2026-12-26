import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Eye, Layers } from "lucide-react";
import { cogworksApi } from "../api";
import { hasClozeSyntax, parseClozeSegments } from "../srsHelpers";
import type { SrsCard } from "../types";

function renderInlineRecallText(text: string, revealed: boolean) {
  if (!hasClozeSyntax(text)) return text;
  const segs = parseClozeSegments(text);
  return segs.map((seg, i) =>
    seg.type === "cloze" ? (
      revealed ? (
        <span
          key={i}
          className="mx-0.5 rounded bg-emerald-500/25 px-1.5 py-0.5 font-semibold text-emerald-200"
        >
          {seg.value}
        </span>
      ) : (
        <span
          key={i}
          className="mx-0.5 rounded border border-cyan-500/40 bg-cyan-500/15 px-1.5 py-0.5 font-mono text-xs text-cyan-200"
        >
          [{seg.hint || "..."}]
        </span>
      )
    ) : (
      <span key={i}>{seg.value}</span>
    )
  );
}

/**
 * Orbit-style inline recall strip embedded at the end of a Codex unit,
 * wired to the exact same SQLite FSRS-5 / SM-2 schedule as Proving Grounds.
 */
export function CodexInlineRecall({
  factoryId,
  unitId,
  accentColor,
}: {
  factoryId: string;
  unitId: string;
  accentColor: string;
}) {
  const [cards, setCards] = useState<SrsCard[]>([]);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await cogworksApi.listSrsCards(factoryId, unitId, false);
      const due = res.cards.filter((c) => c.is_due);
      const pick = (due.length > 0 ? due : res.cards).slice(0, 2);
      setCards(pick);
      setIdx(0);
      setRevealed(false);
      setDoneCount(0);
    } catch {
      setCards([]);
    }
  }, [factoryId, unitId]);

  useEffect(() => {
    load();
  }, [load]);

  const card = cards[idx] || null;
  if (!card && doneCount === 0) return null;

  const handleRate = async (rating: 1 | 2 | 3 | 4) => {
    if (!card || busy) return;
    setBusy(true);
    try {
      await cogworksApi.reviewSrsCard(card.id, rating);
      setDoneCount((d) => d + 1);
      setRevealed(false);
      if (idx + 1 < cards.length) {
        setIdx((i) => i + 1);
      } else {
        setCards([]);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Memory Check · Synced with Proving Grounds
            </div>
            <div className="text-xs font-semibold text-white">
              {card ? card.topic || "Quick Recall" : "Unit Recall Complete"}
            </div>
          </div>
        </div>
        {card && (
          <span className="text-[11px] text-slate-400">
            {idx + 1} / {cards.length}
          </span>
        )}
      </div>

      {!card ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/25 px-3.5 py-2.5 text-xs text-emerald-200">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Saved {doneCount} review{doneCount === 1 ? "" : "s"} to your memory schedule.
          </span>
          <button
            type="button"
            onClick={load}
            className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/25"
          >
            Another 2
          </button>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-800/80 bg-slate-950/70 p-3.5">
          <div className="text-sm font-medium leading-relaxed text-slate-100">
            {renderInlineRecallText(card.front, revealed)}
          </div>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <Eye className="h-3.5 w-3.5" />
              Reveal Answer
            </button>
          ) : (
            <div className="space-y-2.5 border-t border-slate-800 pt-2.5">
              <div className="text-xs leading-relaxed text-emerald-100">{card.back}</div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {([
                  [1, "Again", "border-rose-500/40 bg-rose-500/15 text-rose-200"],
                  [2, "Hard", "border-amber-500/40 bg-amber-500/15 text-amber-200"],
                  [3, "Good", "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"],
                  [4, "Easy", "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"],
                ] as const).map(([rating, label, cls]) => (
                  <button
                    key={rating}
                    type="button"
                    disabled={busy}
                    onClick={() => handleRate(rating)}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition hover:brightness-110 disabled:opacity-50 ${cls}`}
                  >
                    {label} · {card.next_intervals?.[String(rating)] || ""}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
