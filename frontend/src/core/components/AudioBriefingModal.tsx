import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Headphones,
  Loader2,
  Pause,
  Play,
  Square,
  X,
} from "lucide-react";
import { cogworksApi } from "../api";
import { useGlassSurface } from "../glassSurface";
import { formatAudioBriefingMarkdown } from "../multimodalHelpers";
import type { AudioBriefingTurn } from "../types";
import { GlassOpacityControl } from "./GlassOpacityControl";

export interface AudioBriefingRequest {
  factoryId: string;
  title: string;
  sourceText: string;
  focus?: string;
}

const AudioBriefingContext = createContext<{ openAudioBriefing: (req: AudioBriefingRequest) => void }>({
  openAudioBriefing: () => {},
});

export function useAudioBriefing() {
  return useContext(AudioBriefingContext);
}

function AudioBriefingModal({
  open,
  request,
  onClose,
}: {
  open: boolean;
  request: AudioBriefingRequest | null;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<AudioBriefingTurn[]>([]);
  const [modelUsed, setModelUsed] = useState("");
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [rate, setRate] = useState(1.0);
  const playingRef = useRef(false);
  const glass = useGlassSurface();

  const stopSpeech = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    if (!open || !request) {
      stopSpeech();
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError("");
    setTurns([]);
    setActiveIdx(0);
    stopSpeech();

    cogworksApi
      .generateAudioBriefing({
        factory_id: request.factoryId,
        title: request.title,
        source_text: request.sourceText,
        focus: request.focus,
      })
      .then((res) => {
        if (cancelled) return;
        setTurns(res.turns || []);
        setModelUsed(res.model_used || "");
      })
      .catch((err) => {
        if (cancelled) return;
        setError((err as Error).message || "Could not generate briefing.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      stopSpeech();
    };
  }, [open, request, stopSpeech]);

  const speakTurn = useCallback(
    (idx: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      if (idx < 0 || idx >= turns.length) {
        stopSpeech();
        return;
      }
      window.speechSynthesis.cancel();
      const turn = turns[idx];
      setActiveIdx(idx);
      const utter = new SpeechSynthesisUtterance(turn.text);
      const voices = window.speechSynthesis.getVoices();
      const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
      if (enVoices.length >= 2) {
        utter.voice = turn.speaker === "Athena" ? enVoices[0] : enVoices[1];
      } else if (enVoices.length === 1) {
        utter.voice = enVoices[0];
      }
      utter.pitch = turn.speaker === "Athena" ? 1.05 : 0.92;
      utter.rate = rate;
      utter.onend = () => {
        if (playingRef.current) {
          if (idx + 1 < turns.length) {
            speakTurn(idx + 1);
          } else {
            stopSpeech();
          }
        }
      };
      utter.onerror = () => {
        if (playingRef.current) stopSpeech();
      };
      window.speechSynthesis.speak(utter);
    },
    [rate, stopSpeech, turns]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        stopSpeech();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, stopSpeech]);

  if (!open || !request || typeof document === "undefined") return null;

  const handlePlayToggle = () => {
    if (playing) {
      stopSpeech();
      return;
    }
    if (turns.length === 0) return;
    playingRef.current = true;
    setPlaying(true);
    speakTurn(activeIdx);
  };

  const handleDownloadMd = () => {
    const md = formatAudioBriefingMarkdown(request.title, turns);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `briefing-${request.factoryId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center p-4 transition-colors ${
        glass.isFrosted ? "bg-black/35 backdrop-blur-[2px]" : "bg-black/75 backdrop-blur-sm"
      }`}
      onClick={() => {
        stopSpeech();
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="2-Voice Audio Briefing"
    >
      <div
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        onClick={(e) => e.stopPropagation()}
        className="cw-glass-surface flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
              <Headphones className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-white">2-Voice Audio Briefing</h2>
              <p className="truncate text-[11px] text-slate-400">
                {request.title} {modelUsed ? `· ${modelUsed}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <GlassOpacityControl
              glassOpacity={glass.glassOpacity}
              lastFrosted={glass.lastFrosted}
              isFrosted={glass.isFrosted}
              onUpdateOpacity={glass.updateGlassOpacity}
              onToggleMode={glass.toggleGlassMode}
              accent="cyan"
              ariaLabel="Audio Briefing background opacity"
            />
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              aria-label="Close audio briefing"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Transport Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/60 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={turns.length === 0 || activeIdx === 0}
              onClick={() => {
                const next = Math.max(0, activeIdx - 1);
                setActiveIdx(next);
                if (playing) speakTurn(next);
              }}
              className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={turns.length === 0}
              onClick={handlePlayToggle}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-40"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? "Pause" : "Play Briefing"}</span>
            </button>
            <button
              type="button"
              disabled={!playing}
              onClick={stopSpeech}
              className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white disabled:opacity-40"
            >
              <Square className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={turns.length === 0 || activeIdx + 1 >= turns.length}
              onClick={() => {
                const next = Math.min(turns.length - 1, activeIdx + 1);
                setActiveIdx(next);
                if (playing) speakTurn(next);
              }}
              className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            {([0.85, 1, 1.15, 1.35] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setRate(spd)}
                className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                  rate === spd
                    ? "border-cyan-500/45 bg-cyan-500/20 text-cyan-200"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                }`}
              >
                {spd}x
              </button>
            ))}
            <button
              type="button"
              disabled={turns.length === 0}
              onClick={handleDownloadMd}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:text-white disabled:opacity-40"
            >
              <Download className="h-3 w-3" />
              .md
            </button>
          </div>
        </div>

        {/* Script Turns */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-300">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
              Drafting 2-voice dialogue script...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
              {error}
            </div>
          ) : (
            turns.map((turn, idx) => {
              const active = idx === activeIdx;
              const isAthena = turn.speaker === "Athena";
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx);
                    if (playing) speakTurn(idx);
                  }}
                  className={`block w-full rounded-xl border p-3 text-left text-xs leading-relaxed transition ${
                    active
                      ? "border-emerald-500/50 bg-emerald-950/30 text-white"
                      : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div
                    className={`mb-1 text-[10px] font-bold uppercase tracking-wider ${
                      isAthena ? "text-cyan-300" : "text-amber-300"
                    }`}
                  >
                    {turn.speaker}
                  </div>
                  <div>{turn.text}</div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function AudioBriefingProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<AudioBriefingRequest | null>(null);
  const openAudioBriefing = useCallback((req: AudioBriefingRequest) => {
    setRequest(req);
    setOpen(true);
  }, []);
  return (
    <AudioBriefingContext.Provider value={{ openAudioBriefing }}>
      {children}
      <AudioBriefingModal open={open} request={request} onClose={() => setOpen(false)} />
    </AudioBriefingContext.Provider>
  );
}
