import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Film,
  GripHorizontal,
  Maximize2,
  Minimize2,
  PanelRightOpen,
  Sparkles,
  X,
} from "lucide-react";
import { useNavigation } from "../navigation";
import { buildVideoAthenaRequest, getVideoPipJumpChips } from "../videoStudioHelpers";
import { useVideoStudio } from "../VideoStudioContext";

export function VideoPipPlayer() {
  const { pipState, closePiP, togglePipMinimized, togglePipWide, seekPiP, openVideoStudio } =
    useVideoStudio();
  const { openAthena } = useNavigation();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setPos(null);
  }, [pipState?.dockLeft, pipState?.video.id]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const maxW = window.innerWidth - (containerRef.current?.offsetWidth || 340) - 12;
      const maxH = window.innerHeight - (containerRef.current?.offsetHeight || 220) - 12;
      setPos({
        x: Math.max(12, Math.min(maxW, dragRef.current.origX + dx)),
        y: Math.max(12, Math.min(maxH, dragRef.current.origY + dy)),
      });
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  useEffect(() => {
    if (!pipState) return;
    const raf = window.requestAnimationFrame(() => {
      setPos((prev) => {
        if (!prev || !containerRef.current) return prev;
        const maxW = Math.max(12, window.innerWidth - containerRef.current.offsetWidth - 12);
        const maxH = Math.max(12, window.innerHeight - containerRef.current.offsetHeight - 12);
        return {
          x: Math.max(12, Math.min(maxW, prev.x)),
          y: Math.max(12, Math.min(maxH, prev.y)),
        };
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pipState?.wide, pipState?.minimized]);

  const jumpChips = useMemo(
    () => (pipState ? getVideoPipJumpChips(pipState.video) : []),
    [pipState]
  );

  if (!pipState) return null;
  const { video, startSeconds, minimized, dockLeft, wide } = pipState;

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const rect = containerRef.current?.getBoundingClientRect();
    const origX = pos?.x ?? (rect ? rect.left : window.innerWidth - 380);
    const origY = pos?.y ?? (rect ? rect.top : window.innerHeight - 260);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX, origY };
  };

  const style: React.CSSProperties = pos
    ? { left: `${pos.x}px`, top: `${pos.y}px` }
    : {};
  const dockClass = pos
    ? ""
    : dockLeft
    ? "left-2 bottom-[4.5rem] md:left-4 md:bottom-4"
    : "right-2 bottom-[4.5rem] md:right-4 md:bottom-4";

  const handleJump = (seconds: number) => {
    seekPiP(seconds);
    if (video.media_url && videoElRef.current) {
      try {
        videoElRef.current.currentTime = seconds;
        videoElRef.current.play().catch(() => {});
      } catch {
        // ignore media seek errors before metadata loads
      }
    }
  };

  return (
    <div
      ref={containerRef}
      style={style}
      data-video-pip="true"
      className={`fixed z-[88] overflow-hidden rounded-2xl border border-slate-700 bg-[#0b1120] shadow-2xl transition-[width] ${dockClass} ${
        wide ? "w-[min(92vw,860px)] lg:w-[min(88vw,960px)] max-w-[calc(100vw-16px)]" : "w-[330px] sm:w-[400px] max-w-[calc(100vw-16px)]"
      }`}
    >
      <div
        onPointerDown={startDrag}
        className="flex cursor-grab items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/95 px-3 py-2 active:cursor-grabbing"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <GripHorizontal className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          <Film className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <span className="truncate text-xs font-semibold text-white">{video.title}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            data-video-pip-athena="true"
            title="Ask Athena about this video while watching side-by-side"
            onClick={() => openAthena(buildVideoAthenaRequest(video))}
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
          >
            <Sparkles className="h-3 w-3" />
            <span>Athena</span>
          </button>
          <button
            type="button"
            data-video-pip-wide="true"
            title={wide ? "Switch to compact mini-player" : "Switch to wide mini-player"}
            onClick={togglePipWide}
            className="rounded-lg border border-slate-700/80 bg-slate-950 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
          >
            {wide ? "Compact" : "Wide"}
          </button>
          <button
            type="button"
            title="Expand back into Video Studio Drawer"
            onClick={() => {
              closePiP();
              openVideoStudio({
                factoryId: video.factory_id,
                factoryName: video.factory_name,
                contextKey: video.context_key,
                contextTitle: video.context_title,
                libraryMode: video.factory_id === "global",
                initialVideoId: video.id,
              });
            }}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-cyan-300"
          >
            <PanelRightOpen className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title={minimized ? "Restore mini player" : "Minimize player"}
            onClick={togglePipMinimized}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            {minimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            title="Close mini player"
            onClick={closePiP}
            className="rounded-lg p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!minimized && (
        <>
          <div className="bg-black">
            {video.kind === "youtube" && video.youtube_id ? (
              <iframe
                key={`pip-${video.id}-${startSeconds}`}
                src={`https://www.youtube-nocookie.com/embed/${video.youtube_id}?start=${startSeconds}&rel=0`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full max-h-[75vh] border-0"
              />
            ) : video.media_url ? (
              <video
                ref={videoElRef}
                controls
                playsInline
                loop={video.kind === "omni_clip"}
                src={video.media_url}
                className="aspect-video w-full max-h-[75vh] bg-black"
              />
            ) : (
              <div className="flex aspect-video max-h-[75vh] items-center justify-center p-4 text-center text-xs text-slate-400">
                Render or select an MP4 clip to play inside PiP.
              </div>
            )}
          </div>

          {jumpChips.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-800 bg-slate-950/90 px-2.5 py-2">
              {jumpChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleJump(chip.seconds)}
                  title={`Jump to ${chip.timestamp} — ${chip.label}`}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 text-[10.5px] font-medium transition ${
                    startSeconds === chip.seconds
                      ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-700/80 bg-slate-900 text-slate-300 hover:border-cyan-500/40 hover:text-white"
                  }`}
                >
                  <span className="font-mono font-bold text-cyan-300">{chip.timestamp}</span>
                  <span className="max-w-[110px] truncate">{chip.label}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
