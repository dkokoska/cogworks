import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Sparkles, X } from "lucide-react";
import { useLearningMode, type ShowMePace } from "../LearningModeContext";
import { buildShowMeBeatAthenaRequest } from "../loreAthenaHelpers";
import { useNavigation } from "../navigation";
import type { ToyDemoScript } from "../toyDemos";
import { ConceptText } from "./ConceptPopover";

export function ToyShowMeOverlay({
  demo,
  onApplyAction,
  onClose,
}: {
  demo: ToyDemoScript;
  onApplyAction: (action: Record<string, any>) => void;
  onClose: () => void;
}) {
  const { showMePace, setShowMePace } = useLearningMode();
  const { openAthena } = useNavigation();
  const [beatIdx, setBeatIdx] = useState(0);
  const [playing, setPlaying] = useState(() => showMePace !== "manual");
  const applyRef = useRef(onApplyAction);
  applyRef.current = onApplyAction;

  // Reset to beat 0 and autoplay (unless Manual pace) whenever a new demo opens
  useEffect(() => {
    setBeatIdx(0);
    setPlaying(showMePace !== "manual");
  }, [demo.id]);

  const safeIdx = Math.min(beatIdx, Math.max(0, demo.beats.length - 1));
  const beat = demo.beats[safeIdx];
  const isLast = safeIdx >= demo.beats.length - 1;
  const baseMs = beat?.durationMs ?? 3800;
  const durationMs =
    showMePace === "relaxed"
      ? Math.round(baseMs * 1.9)
      : showMePace === "normal"
      ? Math.round(baseMs * 1.2)
      : 0;

  // Drive live simulation parameters whenever demo or beat changes
  useEffect(() => {
    if (!beat) return;
    applyRef.current({ ...beat.action });
  }, [demo.id, safeIdx]);

  // Auto-advance timer while playing in timed modes
  useEffect(() => {
    if (showMePace === "manual") {
      if (playing) setPlaying(false);
      return;
    }
    if (!playing || isLast) {
      if (isLast && playing) setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setBeatIdx((cur) => Math.min(demo.beats.length - 1, cur + 1));
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [showMePace, playing, isLast, safeIdx, durationMs, demo.beats.length]);

  if (!beat) return null;
  const beatSeenIds = new Set<string>();

  const handleStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(demo.beats.length - 1, nextIdx));
    setPlaying(false);
    setBeatIdx(clamped);
  };

  const handleReplay = () => {
    setBeatIdx(0);
    setPlaying(showMePace !== "manual");
  };

  const handlePaceChange = (nextPace: ShowMePace) => {
    setShowMePace(nextPace);
    if (nextPace === "manual") {
      setPlaying(false);
    } else if (!isLast) {
      setPlaying(true);
    }
  };

  return (
    <div
      className="relative mb-5 overflow-hidden rounded-2xl border bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-4 shadow-xl"
      style={{ borderColor: `${demo.accent}55` }}
    >
      {/* Top header & controls */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
            style={{
              borderColor: `${demo.accent}55`,
              backgroundColor: `${demo.accent}20`,
              color: demo.accent,
            }}
          >
            <Sparkles className={`h-3 w-3 ${playing ? "animate-pulse" : ""}`} />
            Show Me · Live Walkthrough
          </span>
          <span className="text-xs font-semibold text-slate-300">{demo.title}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Pace selector (0.5x | 1x | Manual) */}
          <div className="mr-1 inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-[11px]">
            {([
              ["relaxed", "0.5x"],
              ["normal", "1x"],
              ["manual", "Manual"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => handlePaceChange(id)}
                className={`rounded-md px-2 py-0.5 font-semibold transition ${
                  showMePace === id
                    ? "bg-slate-700 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title={id === "relaxed" ? "Relaxed study pace (~7s per beat)" : id === "normal" ? "Normal pace (~4.5s per beat)" : "Manual advance only"}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Step dots */}
          <div className="mr-1 flex items-center gap-1">
            {demo.beats.map((b, idx) => (
              <button
                key={b.id}
                onClick={() => handleStep(idx)}
                title={b.badge}
                aria-label={`Jump to ${b.badge}`}
                className="h-2 rounded-full transition-all"
                style={{
                  width: idx === safeIdx ? "18px" : "8px",
                  backgroundColor: idx === safeIdx ? demo.accent : idx < safeIdx ? `${demo.accent}70` : "#334155",
                }}
              />
            ))}
          </div>

          <button
            onClick={() => handleStep(safeIdx - 1)}
            disabled={safeIdx === 0}
            className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-35"
            title="Previous beat"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {showMePace !== "manual" && (
            isLast && !playing ? (
              <button
                onClick={handleReplay}
                className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold text-white transition hover:brightness-110"
                style={{
                  borderColor: `${demo.accent}66`,
                  backgroundColor: `${demo.accent}28`,
                }}
              >
                <RotateCcw className="h-3 w-3" />
                Replay
              </button>
            ) : (
              <button
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                {playing ? (
                  <>
                    <Pause className="h-3 w-3 text-amber-300" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 text-emerald-300" />
                    <span>Play</span>
                  </>
                )}
              </button>
            )
          )}

          <button
            onClick={() => handleStep(safeIdx + 1)}
            disabled={isLast}
            className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-35"
            title="Next beat"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              openAthena(
                buildShowMeBeatAthenaRequest({
                  factoryId: demo.factoryId,
                  demoTitle: demo.title,
                  beatBadge: beat.badge,
                  beatHeadline: beat.headline,
                  beatBubble: beat.bubble,
                  beatTakeaway: beat.takeaway,
                })
              );
            }}
            data-showme-ask-athena="true"
            className="ml-1 inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
            title="Pause walkthrough and ask Athena about this step"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ask Athena</span>
          </button>

          <button
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            <span>Keep Playing</span>
          </button>
        </div>
      </div>

      {/* Animated Story Bubbles */}
      <div
        key={`${demo.id}-${safeIdx}`}
        data-concept-region
        className="cog-bubble-in grid grid-cols-1 items-start gap-3 lg:grid-cols-12"
      >
        {/* Main Coach Speech Bubble */}
        <div className="flex items-start gap-3 lg:col-span-8">
          <div
            className="relative mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border shadow-inner"
            style={{
              borderColor: `${demo.accent}77`,
              backgroundColor: `${demo.accent}22`,
              color: demo.accent,
            }}
          >
            <Sparkles className="relative h-5 w-5" />
          </div>

          <div
            className="relative flex-1 rounded-2xl rounded-tl-sm border bg-slate-900/95 px-4 py-3 shadow-md"
            style={{ borderColor: `${demo.accent}44` }}
          >
            <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span style={{ color: demo.accent }}>{beat.badge}</span>
              <span>•</span>
              <span>
                Beat {safeIdx + 1} of {demo.beats.length}
              </span>
            </div>
            <div className="text-sm font-bold text-white">{beat.headline}</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              <ConceptText text={beat.bubble} factoryId={demo.factoryId} seenIds={beatSeenIds} />
            </p>
          </div>
        </div>

        {/* Companion "Why It Matters" Bubble */}
        <div
          className="rounded-2xl rounded-br-sm border px-3.5 py-3 lg:col-span-4"
          style={{
            borderColor: `${demo.accent}38`,
            backgroundColor: `${demo.accent}12`,
          }}
        >
          <div
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: demo.accent }}
          >
            Why It Matters
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-200">
            <ConceptText text={beat.takeaway} factoryId={demo.factoryId} seenIds={beatSeenIds} />
          </p>
        </div>
      </div>

      {/* Smooth live progress timer bar */}
      <div className="mt-3">
        <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800/80">
          {showMePace !== "manual" && playing && !isLast ? (
            <div
              key={`bar-${demo.id}-${safeIdx}-${showMePace}`}
              className="cog-timer-fill h-full rounded-full"
              style={{
                backgroundColor: demo.accent,
                animationDuration: `${durationMs}ms`,
              }}
            />
          ) : (
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                backgroundColor: demo.accent,
                width: `${Math.round(((safeIdx + 1) / demo.beats.length) * 100)}%`,
              }}
            />
          )}
        </div>
        {showMePace === "manual" && (
          <div className="mt-1.5 text-right text-[11px] text-slate-400">
            Manual mode — click Next when ready
          </div>
        )}
      </div>
    </div>
  );
}
