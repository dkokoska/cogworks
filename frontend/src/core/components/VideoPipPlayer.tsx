import React, { useEffect, useRef, useState } from "react";
import { Film, GripHorizontal, Maximize2, Minimize2, PanelRightOpen, X } from "lucide-react";
import { useVideoStudio } from "../VideoStudioContext";

export function VideoPipPlayer() {
  const { pipState, closePiP, togglePipMinimized, openVideoStudio } = useVideoStudio();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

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

  if (!pipState) return null;
  const { video, startSeconds, minimized } = pipState;

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const rect = containerRef.current?.getBoundingClientRect();
    const origX = pos?.x ?? (rect ? rect.left : window.innerWidth - 380);
    const origY = pos?.y ?? (rect ? rect.top : window.innerHeight - 260);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX, origY };
  };

  const style: React.CSSProperties = pos
    ? { left: `${pos.x}px`, top: `${pos.y}px` }
    : { right: "16px", bottom: "16px" };

  return (
    <div
      ref={containerRef}
      style={style}
      data-video-pip="true"
      className="fixed z-40 w-[330px] sm:w-[400px] overflow-hidden rounded-2xl border border-slate-700 bg-[#0b1120] shadow-2xl"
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
            title="Expand back into Video Studio Drawer"
            onClick={() =>
              openVideoStudio({
                factoryId: video.factory_id,
                factoryName: video.factory_name,
                contextKey: video.context_key,
                contextTitle: video.context_title,
                libraryMode: video.factory_id === "global",
                initialVideoId: video.id,
              })
            }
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
        <div className="bg-black">
          {video.kind === "youtube" && video.youtube_id ? (
            <iframe
              key={`pip-${video.id}-${startSeconds}`}
              src={`https://www.youtube-nocookie.com/embed/${video.youtube_id}?start=${startSeconds}&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="aspect-video w-full border-0"
            />
          ) : video.media_url ? (
            <video
              controls
              playsInline
              loop={video.kind === "omni_clip"}
              src={video.media_url}
              className="aspect-video w-full bg-black"
            />
          ) : (
            <div className="flex aspect-video items-center justify-center p-4 text-center text-xs text-slate-400">
              Render or select an MP4 clip to play inside PiP.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
