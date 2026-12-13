/**
 * Scales an HTML5 canvas backing store cleanly for 4K / high-DPI AMOLED screens
 * while maintaining the exact logical drawing coordinate space (logicalW x logicalH).
 */
export function prepareHiDpiCanvas(
  canvas: HTMLCanvasElement | null,
  logicalW: number,
  logicalH: number
): CanvasRenderingContext2D | null {
  if (!canvas) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const targetW = Math.round(logicalW * dpr);
  const targetH = Math.round(logicalH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/**
 * Converts pointer / touch client coordinates into logical canvas drawing coordinates
 * regardless of DPR scaling or responsive CSS resizing on tablets & ultrawide monitors.
 */
export function getCanvasPointerPos(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
  logicalW: number,
  logicalH: number
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const safeW = rect.width || logicalW || 1;
  const safeH = rect.height || logicalH || 1;
  return {
    x: ((clientX - rect.left) / safeW) * logicalW,
    y: ((clientY - rect.top) / safeH) * logicalH,
  };
}
