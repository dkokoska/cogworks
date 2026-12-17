import { useEffect, useMemo, useState } from "react";
import { Check, Sparkles, TriangleAlert } from "lucide-react";

export interface EssayLineEdit {
  original: string;
  suggestion: string;
  reason: string;
}

export type EssayAnnotationSegment =
  | { kind: "text"; text: string }
  | {
      kind: "edit";
      text: string;
      original: string;
      suggestion: string;
      reason: string;
      editIndex: number;
    }
  | {
      kind: "ai_flag";
      text: string;
      excerpt: string;
      flagIndex: number;
    };

function findUnclaimedRange(
  lowerEssay: string,
  needle: string,
  claimed: Array<{ start: number; end: number }>
): { start: number; end: number } | null {
  const q = (needle || "").trim().toLowerCase();
  if (q.length < 4) return null;
  let fromIndex = 0;
  while (fromIndex < lowerEssay.length) {
    const idx = lowerEssay.indexOf(q, fromIndex);
    if (idx < 0) return null;
    const end = idx + q.length;
    const overlaps = claimed.some((r) => idx < r.end && end > r.start);
    if (!overlaps) {
      return { start: idx, end };
    }
    fromIndex = idx + 1;
  }
  return null;
}

export function buildEssayAnnotations(
  essayText: string,
  lineEdits?: EssayLineEdit[],
  flaggedExcerpts?: string[]
): EssayAnnotationSegment[] {
  const text = essayText || "";
  if (!text) return [];
  const lower = text.toLowerCase();
  const matches: Array<{
    start: number;
    end: number;
    segment: EssayAnnotationSegment;
  }> = [];
  const claimed: Array<{ start: number; end: number }> = [];

  (lineEdits || []).forEach((edit, editIndex) => {
    const hit = findUnclaimedRange(lower, edit.original, claimed);
    if (!hit) return;
    claimed.push(hit);
    matches.push({
      ...hit,
      segment: {
        kind: "edit",
        text: text.slice(hit.start, hit.end),
        original: edit.original,
        suggestion: edit.suggestion,
        reason: edit.reason,
        editIndex,
      },
    });
  });

  (flaggedExcerpts || []).forEach((excerpt, flagIndex) => {
    const hit = findUnclaimedRange(lower, excerpt, claimed);
    if (!hit) return;
    claimed.push(hit);
    matches.push({
      ...hit,
      segment: {
        kind: "ai_flag",
        text: text.slice(hit.start, hit.end),
        excerpt,
        flagIndex,
      },
    });
  });

  matches.sort((a, b) => a.start - b.start);

  const out: EssayAnnotationSegment[] = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start > cursor) {
      out.push({ kind: "text", text: text.slice(cursor, m.start) });
    }
    out.push(m.segment);
    cursor = m.end;
  }
  if (cursor < text.length) {
    out.push({ kind: "text", text: text.slice(cursor) });
  }
  return out;
}

export function AnnotatedEssayView({
  essayText,
  lineEdits = [],
  flaggedExcerpts = [],
  onApplyLineEdit,
}: {
  essayText: string;
  lineEdits?: EssayLineEdit[];
  flaggedExcerpts?: string[];
  onApplyLineEdit?: (edit: EssayLineEdit) => void;
}) {
  const [viewMode, setViewMode] = useState<"highlighted" | "plain">("highlighted");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const segments = useMemo(
    () => buildEssayAnnotations(essayText, lineEdits, flaggedExcerpts),
    [essayText, lineEdits, flaggedExcerpts]
  );

  const matchedAnnotations = useMemo(
    () =>
      segments
        .map((seg, idx) => ({ seg, key: `${seg.kind}-${idx}` }))
        .filter(
          (
            entry
          ): entry is {
            seg: Extract<EssayAnnotationSegment, { kind: "edit" | "ai_flag" }>;
            key: string;
          } => entry.seg.kind !== "text"
        ),
    [segments]
  );

  const matchedEditCount = matchedAnnotations.filter((m) => m.seg.kind === "edit").length;
  const matchedFlagCount = matchedAnnotations.filter((m) => m.seg.kind === "ai_flag").length;

  useEffect(() => {
    const firstEdit = matchedAnnotations.find((m) => m.seg.kind === "edit") || matchedAnnotations[0];
    setSelectedKey(firstEdit ? firstEdit.key : null);
  }, [essayText, matchedAnnotations]);

  const activeEntry =
    matchedAnnotations.find((m) => m.key === selectedKey) || matchedAnnotations[0] || null;

  if (!essayText.trim()) {
    return (
      <div
        data-inkwell-annotated-essay="true"
        className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-500"
      >
        No essay text recorded for this submission.
      </div>
    );
  }

  return (
    <div data-inkwell-annotated-essay="true" className="space-y-3 text-xs">
      {/* Legend & Highlight Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
            <Sparkles className="h-3 w-3" />
            {matchedEditCount} Line {matchedEditCount === 1 ? "Edit" : "Edits"}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-200">
            <TriangleAlert className="h-3 w-3" />
            {matchedFlagCount} AI {matchedFlagCount === 1 ? "Flag" : "Flags"}
          </span>
        </div>

        <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setViewMode("highlighted")}
            className={`rounded-md px-2.5 py-1 font-semibold transition ${
              viewMode === "highlighted"
                ? "bg-purple-500/25 text-purple-100"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Highlighted
          </button>
          <button
            type="button"
            onClick={() => setViewMode("plain")}
            className={`rounded-md px-2.5 py-1 font-semibold transition ${
              viewMode === "plain"
                ? "bg-slate-800 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Plain
          </button>
        </div>
      </div>

      {/* Selected Annotation Inspector */}
      {viewMode === "highlighted" && activeEntry && (
        <div
          className={`rounded-xl border p-3 space-y-1.5 ${
            activeEntry.seg.kind === "edit"
              ? "border-amber-500/40 bg-amber-950/15"
              : "border-rose-500/40 bg-rose-950/15"
          }`}
        >
          {activeEntry.seg.kind === "edit" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Suggested Line Edit
                </span>
                {onApplyLineEdit && (
                  <button
                    type="button"
                    data-inkwell-apply-edit-btn="true"
                    onClick={() => {
                      const seg = activeEntry.seg;
                      if (seg.kind === "edit") {
                        onApplyLineEdit({
                          original: seg.original,
                          suggestion: seg.suggestion,
                          reason: seg.reason,
                        });
                      }
                    }}
                    className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/30"
                  >
                    <Check className="h-3 w-3" />
                    Apply Edit to Draft
                  </button>
                )}
              </div>
              <div className="text-rose-300/90 line-through">{activeEntry.seg.original}</div>
              <div className="font-semibold text-emerald-300">→ {activeEntry.seg.suggestion}</div>
              {activeEntry.seg.reason && (
                <div className="text-[11px] text-slate-300">Why: {activeEntry.seg.reason}</div>
              )}
            </>
          ) : (
            <>
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                AI Usage Signal Excerpt
              </div>
              <div className="text-rose-100/90">&ldquo;{activeEntry.seg.excerpt}&rdquo;</div>
            </>
          )}
        </div>
      )}

      {/* Essay Text Reader */}
      <div className="max-h-[420px] overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs leading-relaxed text-slate-200">
        {viewMode === "plain"
          ? essayText
          : segments.map((seg, idx) => {
              const key = `${seg.kind}-${idx}`;
              if (seg.kind === "text") {
                return <span key={key}>{seg.text}</span>;
              }
              const isSelected = activeEntry?.key === key;
              if (seg.kind === "edit") {
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedKey(key)}
                    title={`Suggested fix: ${seg.suggestion}`}
                    className={`inline rounded px-1 py-0.5 text-left transition ${
                      isSelected
                        ? "border border-amber-400 bg-amber-500/30 text-white"
                        : "border-b border-amber-400/75 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30"
                    }`}
                  >
                    {seg.text}
                  </button>
                );
              }
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  title="Flagged by AI Usage Odds stylometrics"
                  className={`inline rounded px-1 py-0.5 text-left transition ${
                    isSelected
                      ? "border border-rose-400 bg-rose-500/30 text-white"
                      : "border-b border-rose-400/75 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30"
                  }`}
                >
                  {seg.text}
                </button>
              );
            })}
      </div>
    </div>
  );
}
