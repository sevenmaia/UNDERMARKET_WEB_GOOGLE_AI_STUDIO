export interface HiDpiCanvasMetrics {
  logicalW: number;
  logicalH: number;
  backingW: number;
  backingH: number;
  scaleX: number;
  scaleY: number;
  dpr: number;
}

/**
 * Sincroniza o backing buffer de um <canvas> 2D com a resolução física da tela
 * (css * dpr), preservando coordenadas lógicas via ctx.setTransform e mantendo
 * ctx.imageSmoothingEnabled = false para pixel art nítida e texto sem serrilhado.
 */
export function syncHiDpiCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  logicalW: number,
  logicalH: number,
  measureEl?: HTMLElement | null,
): HiDpiCanvasMetrics {
  const safeLogicalW = Math.max(1, Math.round(logicalW));
  const safeLogicalH = Math.max(1, Math.round(logicalH));
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const rect = (measureEl ?? canvas).getBoundingClientRect();
  const cssW = rect.width > 16 ? rect.width : safeLogicalW;
  const cssH = rect.height > 16 ? rect.height : safeLogicalH;

  const backingW = Math.min(4096, Math.max(safeLogicalW, Math.round(cssW * dpr)));
  const backingH = Math.min(2304, Math.max(safeLogicalH, Math.round(cssH * dpr)));

  if (canvas.width !== backingW || canvas.height !== backingH) {
    canvas.width = backingW;
    canvas.height = backingH;
  }

  const scaleX = backingW / safeLogicalW;
  const scaleY = backingH / safeLogicalH;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  ctx.imageSmoothingEnabled = false;

  return {
    logicalW: safeLogicalW,
    logicalH: safeLogicalH,
    backingW,
    backingH,
    scaleX,
    scaleY,
    dpr,
  };
}
