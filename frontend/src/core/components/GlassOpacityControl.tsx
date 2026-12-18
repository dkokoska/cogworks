import { Droplets } from "lucide-react";
import { MAX_GLASS_OPACITY, MIN_GLASS_OPACITY } from "../glassSurface";

export function GlassOpacityControl({
  glassOpacity,
  lastFrosted,
  isFrosted,
  onUpdateOpacity,
  onToggleMode,
  accent = "cyan",
  ariaLabel = "Panel background opacity",
}: {
  glassOpacity: number;
  lastFrosted: number;
  isFrosted: boolean;
  onUpdateOpacity: (val: number) => void;
  onToggleMode: () => void;
  accent?: "cyan" | "indigo";
  ariaLabel?: string;
}) {
  const sliderAccent = accent === "indigo" ? "accent-indigo-400" : "accent-cyan-400";

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-900/60 px-1.5 py-0.5"
      title={
        isFrosted
          ? `Frosted glass (${glassOpacity}%) — click droplet for Solid`
          : "Solid surface — click droplet for Frosted Glass"
      }
    >
      <button
        type="button"
        onClick={onToggleMode}
        aria-label={isFrosted ? "Switch surface to solid" : "Switch surface to frosted glass"}
        className={`rounded p-0.5 transition ${
          isFrosted ? "text-cyan-300 hover:text-cyan-200" : "text-slate-400 hover:text-slate-200"
        }`}
      >
        <Droplets className="h-3.5 w-3.5" />
      </button>
      <input
        type="range"
        min={MIN_GLASS_OPACITY}
        max={MAX_GLASS_OPACITY}
        step={1}
        value={isFrosted ? glassOpacity : lastFrosted}
        onChange={(e) => onUpdateOpacity(Number(e.target.value))}
        aria-label={ariaLabel}
        className={`h-1 w-14 cursor-pointer sm:w-16 ${sliderAccent}`}
      />
      <span className="w-7 text-right font-mono text-[10px] tabular-nums text-slate-300">
        {isFrosted ? `${glassOpacity}%` : "Solid"}
      </span>
    </div>
  );
}
