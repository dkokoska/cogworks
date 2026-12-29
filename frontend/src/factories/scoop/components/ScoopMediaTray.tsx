import React, { useRef } from "react";
import { ImagePlus, Images, Loader2, Trash2 } from "lucide-react";
import { IS_STANDALONE } from "../../../core/api";
import type { ScoopIssue, ScoopStory } from "../../../core/types";

export function ScoopMediaTray({
  activeIssue,
  activeStory,
  uploadingMediaTray,
  applyingMediaId,
  onUploadMediaTray,
  onDeleteMediaAsset,
  onApplyMediaToStory,
  onInsertMediaPhotoBox,
}: {
  activeIssue: ScoopIssue;
  activeStory: ScoopStory | null;
  uploadingMediaTray: boolean;
  applyingMediaId: number | null;
  onUploadMediaTray: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDeleteMediaAsset: (assetId: number) => void;
  onApplyMediaToStory: (assetId: number, storyId?: number) => void;
  onInsertMediaPhotoBox: (assetId: number, colSpan?: number) => void;
}) {
  const mediaTrayInputRef = useRef<HTMLInputElement | null>(null);

  if (IS_STANDALONE) return null;

  const assets = activeIssue.media_assets || [];

  return (
    <div
      data-scoop-media-tray="true"
      className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-sky-300 text-[11px]">
          <Images className="h-3.5 w-3.5" />
          Edition Media Tray ({assets.length})
        </span>
        <input
          ref={mediaTrayInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={onUploadMediaTray}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploadingMediaTray}
          onClick={() => mediaTrayInputRef.current?.click()}
          className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-45"
        >
          {uploadingMediaTray ? <Loader2 className="h-3 w-3 animate-spin" /> : <ImagePlus className="h-3 w-3" />}
          <span>{uploadingMediaTray ? "Uploading..." : "Batch Upload"}</span>
        </button>
      </div>
      {assets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-3 text-center text-[11px] text-slate-500">
          Uploaded &amp; AI-generated photos stay saved here so you can reuse or swap them anytime.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-2"
            >
              <div className="relative">
                <img
                  src={asset.url}
                  alt={asset.label || "Edition media"}
                  className="h-20 w-full rounded object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                {asset.in_use && (
                  <span className="absolute top-1 left-1 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
                    In Use
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteMediaAsset(asset.id)}
                  title="Permanently remove from Media Tray"
                  className="absolute top-1 right-1 rounded bg-slate-950/80 p-1 text-slate-300 hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              <div className="truncate text-[10px] font-semibold text-slate-200">
                {asset.label || "Edition Photo"}
              </div>
              <div className="flex gap-1">
                {activeStory && activeStory.slot !== "section" && (
                  <button
                    type="button"
                    disabled={applyingMediaId === asset.id}
                    onClick={() => onApplyMediaToStory(asset.id, activeStory.id)}
                    className="flex-1 rounded bg-sky-500/20 px-1.5 py-1 text-[10px] font-bold text-sky-200 hover:bg-sky-500/30 disabled:opacity-45"
                  >
                    Use on Story
                  </button>
                )}
                <button
                  type="button"
                  disabled={applyingMediaId === asset.id}
                  onClick={() => onInsertMediaPhotoBox(asset.id, 1)}
                  className="rounded border border-slate-700 px-1.5 py-1 text-[10px] font-semibold text-slate-300 hover:border-sky-400/50 disabled:opacity-45"
                >
                  + Box
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
