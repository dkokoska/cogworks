import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";

export const GLASS_OPACITY_KEY = "cogworks_glass_opacity";
export const GLASS_LAST_FROSTED_KEY = "cogworks_glass_last_frosted";
export const GLASS_SYNC_EVENT = "cogworks:glass-opacity-change";
export const MIN_GLASS_OPACITY = 0;
export const MAX_GLASS_OPACITY = 100;
export const DEFAULT_GLASS_OPACITY = 45;

export function clampFrostedOpacity(val: number): number {
  return Math.min(99, Math.max(MIN_GLASS_OPACITY, Math.round(val)));
}

export function loadGlassOpacity(): number {
  try {
    const raw = window.localStorage.getItem(GLASS_OPACITY_KEY);
    if (raw != null) {
      const n = Number(raw);
      if (Number.isFinite(n)) {
        if (Math.round(n) >= 100) return 100;
        return clampFrostedOpacity(n);
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_GLASS_OPACITY;
}

export function loadLastFrostedOpacity(): number {
  try {
    const raw = window.localStorage.getItem(GLASS_LAST_FROSTED_KEY);
    if (raw != null) {
      const n = Number(raw);
      if (Number.isFinite(n) && n < 100) {
        return clampFrostedOpacity(n);
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_GLASS_OPACITY;
}

export function computeGlassSurfaceProps(glassOpacity: number): {
  isFrosted: boolean;
  glassCardAlpha: number;
  style: CSSProperties;
} {
  const clamped = Math.min(MAX_GLASS_OPACITY, Math.max(MIN_GLASS_OPACITY, Math.round(glassOpacity)));
  const isFrosted = clamped < 100;
  const glassCardAlpha = isFrosted ? Math.min(95, clamped + 15) : 100;
  const style = {
    "--cw-glass-alpha": `${clamped}%`,
    "--cw-glass-card-alpha": `${glassCardAlpha}%`,
    "--cw-glass-blur": isFrosted ? "22px" : "0px",
  } as CSSProperties;
  return { isFrosted, glassCardAlpha, style };
}

export function useGlassSurface() {
  const [glassOpacity, setGlassOpacity] = useState<number>(() => loadGlassOpacity());
  const [lastFrosted, setLastFrosted] = useState<number>(() => loadLastFrostedOpacity());

  useEffect(() => {
    const syncFromStorage = () => {
      setGlassOpacity(loadGlassOpacity());
      setLastFrosted(loadLastFrostedOpacity());
    };
    window.addEventListener(GLASS_SYNC_EVENT, syncFromStorage);
    window.addEventListener("storage", syncFromStorage);
    return () => {
      window.removeEventListener(GLASS_SYNC_EVENT, syncFromStorage);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  const updateGlassOpacity = useCallback((nextRaw: number) => {
    if (nextRaw >= 100) {
      setGlassOpacity(100);
      try {
        window.localStorage.setItem(GLASS_OPACITY_KEY, "100");
      } catch {
        // ignore storage errors
      }
      window.dispatchEvent(new CustomEvent(GLASS_SYNC_EVENT));
      return;
    }

    const clamped = clampFrostedOpacity(nextRaw);
    setGlassOpacity(clamped);
    setLastFrosted(clamped);
    try {
      window.localStorage.setItem(GLASS_OPACITY_KEY, String(clamped));
      window.localStorage.setItem(GLASS_LAST_FROSTED_KEY, String(clamped));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent(GLASS_SYNC_EVENT));
  }, []);

  const toggleGlassMode = useCallback(() => {
    if (glassOpacity < 100) {
      updateGlassOpacity(100);
    } else {
      updateGlassOpacity(lastFrosted);
    }
  }, [glassOpacity, lastFrosted, updateGlassOpacity]);

  const computed = useMemo(() => computeGlassSurfaceProps(glassOpacity), [glassOpacity]);

  return {
    glassOpacity,
    lastFrosted,
    isFrosted: computed.isFrosted,
    glassCardAlpha: computed.glassCardAlpha,
    glassStyle: computed.style,
    updateGlassOpacity,
    toggleGlassMode,
  };
}
