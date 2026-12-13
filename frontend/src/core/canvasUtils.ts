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
