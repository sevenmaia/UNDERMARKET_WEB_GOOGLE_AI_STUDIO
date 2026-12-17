import { createWorkersMonumentSprite } from '../engine/monumentSprite.js';
import { deriveProfileFromPlayerAppearance, drawUnifiedCharacter } from '../engine/unifiedCharacter';

export const OUT = '#141013';

export const snap = (v: number, grid = 3): number => Math.round(v / grid) * grid;

export function pRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  grid = 3,
) {
  ctx.fillStyle = color;
  ctx.fillRect(snap(x, grid), snap(y, grid), Math.max(grid, snap(w, grid)), Math.max(grid, snap(h, grid)));
}

export function pBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  border = OUT,
  topHi?: string,
  botSh?: string,
  grid = 3,
) {
  const bx = snap(x, grid);
  const by = snap(y, grid);
  const bw = Math.max(grid, snap(w, grid));
  const bh = Math.max(grid, snap(h, grid));
  pRect(ctx, bx - grid, by - grid, bw + grid * 2, bh + grid * 2, border, grid);
  pRect(ctx, bx, by, bw, bh, fill, grid);
  if (topHi) pRect(ctx, bx, by, bw, grid, topHi, grid);
  if (botSh && bh > grid * 2) pRect(ctx, bx, by + bh - grid, bw, grid, botSh, grid);
}

export function pStepLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  color: string,
  grid = 3,
) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / grid));
  ctx.fillStyle = color;
  const tw = Math.max(grid, snap(thickness, grid));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    ctx.fillRect(snap(x0 + (x1 - x0) * t, grid), snap(y0 + (y1 - y0) * t, grid), tw, tw);
  }
}

export function pEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  grid = 2,
) {
  ctx.fillStyle = color;
  for (let py = -ry; py <= ry; py += grid) {
    const ratio = py / Math.max(1, ry);
    const span = Math.sqrt(Math.max(0, 1 - ratio * ratio)) * rx;
    if (span >= grid * 0.5) {
      ctx.fillRect(snap(cx - span, grid), snap(cy + py, grid), Math.max(grid, snap(span * 2, grid)), grid);
    }
  }
}

export function drawGooseneckLamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  glowColor = '#fef08a',
) {
  const lx = snap(x, 3);
  const ly = snap(y, 3);
  pRect(ctx, lx, ly - 9, 3, 6, '#384252');
  pRect(ctx, lx + 3, ly - 9, 9, 3, '#384252');
  pRect(ctx, lx + 9, ly - 6, 9, 6, '#141013');
  pRect(ctx, lx + 12, ly - 6, 6, 3, '#94a3b8');
  pRect(ctx, lx + 12, ly, 3, 3, glowColor);
}

export function drawSignPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor: string,
  text: string,
  textColor = '#FEF3C7',
  blink = 1,
  tag: string | null = null,
) {
  const sx = snap(x, 3);
  const sy = snap(y, 3);
  const sw = snap(w, 3);
  const sh = snap(h, 3);
  pRect(ctx, sx - 3, sy - 3, sw + 6, sh + 6, OUT);
  pRect(ctx, sx, sy, sw, sh, '#1a1721');
  pRect(ctx, sx, sy, sw, 3, borderColor);
  pRect(ctx, sx, sy + sh - 3, sw, 3, '#2b2833');
  pRect(ctx, sx + 3, sy + 3, 3, 3, '#4b4859');
  pRect(ctx, sx + sw - 6, sy + 3, 3, 3, '#4b4859');
  pRect(ctx, sx + 3, sy + sh - 6, 3, 3, '#4b4859');
  pRect(ctx, sx + sw - 6, sy + sh - 6, 3, 3, '#4b4859');

  if (sw >= 72) {
    drawGooseneckLamp(ctx, sx + 15, sy, '#fef08a');
    drawGooseneckLamp(ctx, sx + sw - 27, sy, '#fef08a');
  } else if (sw >= 42) {
    drawGooseneckLamp(ctx, sx + snap(Math.floor(sw / 2) - 6, 3), sy, '#fef08a');
  }

  ctx.save();
  ctx.globalAlpha = blink;
  const fontSize = text.length <= 16 ? 12 : text.length <= 20 ? 11 : 10;
  ctx.font = `bold ${fontSize}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  const lx = Math.round(sx + sw / 2);
  const ly = tag ? Math.round(sy + sh - 9) : Math.round(sy + sh - 7);
  ctx.fillStyle = '#0a080d';
  ctx.fillText(text, lx, ly + 1, sw - 12);
  ctx.fillStyle = textColor;
  ctx.fillText(text, lx, ly, sw - 12);

  if (tag) {
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    const measuredW = Math.ceil(ctx.measureText(tag).width);
    const tagW = snap(Math.min(sw - 24, Math.max(54, measuredW + 14)), 3);
    const tagX = snap(sx + Math.floor((sw - tagW) / 2), 3);
    const tagY = sy + sh - 3;
    pRect(ctx, tagX - 3, tagY, tagW + 6, 15, borderColor);
    pRect(ctx, tagX, tagY + 3, tagW, 9, OUT);
    if (tagW >= 69) {
      pRect(ctx, tagX + 3, tagY + 6, 3, 3, '#4b4859');
      pRect(ctx, tagX + tagW - 6, tagY + 6, 3, 3, '#4b4859');
    }
    ctx.fillStyle = textColor;
    ctx.fillText(tag, lx, tagY + 11, tagW - 12);
  }
  ctx.restore();
}

export function drawAwning(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  c1 = '#8f2d28',
  c2 = '#661c18',
) {
  const ax0 = snap(x, 3);
  const ay0 = snap(y, 3);
  const aw = snap(w, 3);
  pRect(ctx, ax0 - 3, ay0, aw + 6, 12, OUT);
  pRect(ctx, ax0, ay0, aw, 3, '#3b3747');
  pRect(ctx, ax0, ay0 + 3, aw, 6, c1);
  for (let ax = ax0; ax < ax0 + aw; ax += 18) {
    pRect(ctx, ax, ay0 + 3, 9, 6, c2);
    pRect(ctx, ax, ay0 + 9, 6, 3, c2);
    if (ax + 9 < ax0 + aw) {
      pRect(ctx, ax + 9, ay0 + 9, 6, 3, c1);
    }
  }
  pRect(ctx, ax0 + 3, ay0 + 12, aw - 6, 3, 'rgba(10, 8, 14, 0.45)');
}

export function drawMasonryShell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  wallColor: string,
  corniceColor = '#3e3a4a',
  panelColor = '#211e29',
) {
  const sx = snap(x, 3);
  const sy = snap(y, 3);
  const sw = snap(w, 3);
  const sh = snap(h, 3);
  pRect(ctx, sx - 3, sy - 3, sw + 6, sh + 3, OUT);
  pRect(ctx, sx, sy, sw, sh, wallColor);
  for (let wy = sy + 18; wy < sy + sh - 12; wy += 18) {
    pRect(ctx, sx + 6, wy, sw - 12, 3, panelColor);
  }
  pRect(ctx, sx, sy, 6, sh, corniceColor);
  pRect(ctx, sx + sw - 6, sy, 6, sh, corniceColor);
  pRect(ctx, sx - 3, sy - 3, sw + 6, 9, OUT);
  pRect(ctx, sx, sy, sw, 6, corniceColor);
  for (let rx = sx + 9; rx < sx + sw - 9; rx += 27) {
    pRect(ctx, rx, sy + 3, 3, 3, OUT);
  }
}

export function drawRollerDoor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  openFraction = 0.8,
  rustAmount = 0.4,
) {
  const rx = snap(x, 3);
  const ry0 = snap(y, 3);
  const rw = snap(w, 3);
  const rh = snap(h, 3);
  pRect(ctx, rx - 3, ry0, rw + 6, 9, OUT);
  pRect(ctx, rx, ry0 + 3, rw, 3, '#3b3747');
  pRect(ctx, rx - 3, ry0 + 9, 3, rh - 9, '#1a1722');
  pRect(ctx, rx + rw, ry0 + 9, 3, rh - 9, '#1a1722');

  const closedH = snap(Math.round(rh * (1 - openFraction)), 3);
  if (closedH > 9) {
    pRect(ctx, rx, ry0 + 9, rw, closedH, '#1e1b24');
    for (let ry = ry0 + 9; ry < ry0 + 9 + closedH - 3; ry += 6) {
      pRect(ctx, rx + 3, ry, rw - 6, 3, '#3f3b4d');
      if (rustAmount > 0.3 && ry % 18 === 0) {
        pRect(ctx, rx + snap(Math.floor(rw * 0.35), 3), ry, 15, 3, '#78350f');
      }
    }
    pRect(ctx, rx, ry0 + 9 + closedH - 3, rw, 3, OUT);
    pRect(ctx, rx + snap(Math.floor(rw / 2) - 3, 3), ry0 + 9 + closedH - 3, 9, 3, '#a16207');
  }
}

export function drawDrainPipe(ctx: CanvasRenderingContext2D, x: number, topY: number, groundY: number) {
  const dx = snap(x, 3);
  const dy = snap(topY, 3);
  const pipeH = Math.max(6, groundY - dy);
  pRect(ctx, dx, dy, 6, pipeH, '#1e2430');
  pRect(ctx, dx, dy, 3, pipeH, '#505a69');
  for (let by = dy + 15; by < groundY - 6; by += 30) {
    pRect(ctx, dx - 3, by, 9, 3, OUT);
  }
  pRect(ctx, dx - 3, groundY - 6, 9, 6, '#384252');
  pRect(ctx, dx - 9, groundY, 21, 3, 'rgba(40, 55, 75, 0.40)');
}

export function drawElectricMeter(ctx: CanvasRenderingContext2D, x: number, y: number, groundY: number) {
  const ex = snap(x, 3);
  const ey = snap(y, 3);
  pRect(ctx, ex, ey, 12, 18, OUT);
  pRect(ctx, ex + 3, ey + 3, 6, 12, '#475569');
  pRect(ctx, ex + 3, ey + 6, 6, 3, '#38bdf8');
  pRect(ctx, ex + 3, ey + 18, 3, Math.max(3, groundY - (ey + 18)), '#1e2430');
}

export function drawLambeLambe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  paperColor = '#ede5d1',
  inkColor = '#991b1b',
  variant = 0,
) {
  const px = snap(x, 3);
  const py = snap(y, 3);
  const pw = snap(w, 3);
  const ph = snap(h, 3);
  pRect(ctx, px, py, pw, ph, OUT);
  pRect(ctx, px + 3, py + 3, pw - 6, ph - 6, paperColor);
  if (variant === 0) {
    pRect(ctx, px + pw - 6, py, 6, 3, '#1b1822');
    pRect(ctx, px + pw - 6, py + 3, 3, 3, '#d4cbb8');
  }
  pRect(ctx, px + 3, py + 3, pw - 6, 3, inkColor);
  pRect(ctx, px + 3, py + 9, pw - 9, 3, '#374151');
  if (ph >= 21) pRect(ctx, px + 3, py + 15, pw - 6, 3, '#374151');
}

export function drawSaggingCable(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  sag = 15,
  color = '#100e14',
) {
  const startX = snap(x1, 3);
  const endX = snap(x2, 3);
  const totalDx = endX - startX;
  if (totalDx <= 0) return;
  const midY = (y1 + y2) / 2 + sag;
  for (let cx = startX; cx < endX; cx += 6) {
    const t = (cx - startX) / totalDx;
    const cy = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
    pRect(ctx, cx, snap(cy, 3), Math.min(6, endX - cx), 3, color);
  }
}

export function drawOilDrum(ctx: CanvasRenderingContext2D, x: number, y: number, color = '#4c382c', band = '#f29544') {
  const dx = snap(x, 3);
  const dy = snap(y, 3);
  pRect(ctx, dx, dy, 18, 27, OUT);
  pRect(ctx, dx + 3, dy + 3, 12, 21, color);
  pRect(ctx, dx + 3, dy + 9, 12, 3, band);
  pRect(ctx, dx + 3, dy + 18, 12, 3, band);
}

export function drawCrate(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const cx = snap(x, 3);
  const cy = snap(y, 3);
  pRect(ctx, cx, cy, 24, 21, OUT);
  pRect(ctx, cx + 3, cy + 3, 18, 15, '#6b4728');
  pRect(ctx, cx + 3, cy + 9, 18, 3, '#4c311b');
  pRect(ctx, cx + 9, cy + 3, 3, 15, '#4c311b');
}

export function drawStool(ctx: CanvasRenderingContext2D, x: number, groundY: number, seatColor = '#9e5230') {
  const sx = snap(x, 3);
  pRect(ctx, sx, groundY - 15, 15, 6, OUT);
  pRect(ctx, sx + 3, groundY - 12, 9, 3, seatColor);
  pRect(ctx, sx + 3, groundY - 9, 3, 9, '#2e2b38');
  pRect(ctx, sx + 9, groundY - 9, 3, 9, '#2e2b38');
  pRect(ctx, sx + 3, groundY - 6, 9, 3, OUT);
}

export function drawVendingMachine(ctx: CanvasRenderingContext2D, x: number, groundY: number, accent = '#50C8C2') {
  const vx = snap(x, 3);
  const vy = groundY - 54;
  pRect(ctx, vx, vy, 30, 54, OUT);
  pRect(ctx, vx + 3, vy + 3, 24, 48, '#2b3240');
  pRect(ctx, vx + 3, vy + 3, 24, 3, '#475569');
  pRect(ctx, vx + 6, vy + 9, 12, 24, accent);
  pRect(ctx, vx + 9, vy + 12, 6, 3, '#fef3c7');
  pRect(ctx, vx + 9, vy + 18, 6, 3, '#f29544');
  pRect(ctx, vx + 9, vy + 24, 6, 3, '#e04f44');
  pRect(ctx, vx + 21, vy + 12, 3, 6, '#f59e0b');
  pRect(ctx, vx + 21, vy + 21, 3, 3, '#4ade80');
  pRect(ctx, vx + 6, vy + 39, 18, 9, OUT);
  pRect(ctx, vx + 9, vy + 42, 12, 3, '#474354');
}

export function drawStreetLamp(ctx: CanvasRenderingContext2D, x: number, groundY: number, elapsed: number) {
  const lx = snap(x, 3);
  const postTop = groundY - 168;
  pRect(ctx, lx - 6, groundY - 18, 15, 18, '#2e2b38');
  pRect(ctx, lx - 3, groundY - 15, 9, 12, '#474354');
  pRect(ctx, lx, postTop, 6, 150, '#2b2833');
  pRect(ctx, lx, postTop, 3, 150, '#4b4859');
  pRect(ctx, lx - 15, postTop, 36, 6, '#141013');
  pRect(ctx, lx - 18, postTop + 6, 12, 9, '#141013');
  pRect(ctx, lx + 12, postTop + 6, 12, 9, '#141013');
  const flick = Math.sin(elapsed * 4 + x * 0.1) > -0.92 ? 1 : 0.72;
  ctx.save();
  ctx.globalAlpha = flick;
  pRect(ctx, lx - 15, postTop + 9, 6, 6, '#FEF3C7');
  pRect(ctx, lx + 15, postTop + 9, 6, 6, '#FEF3C7');
  ctx.globalCompositeOperation = 'lighter';
  const g1 = ctx.createRadialGradient(lx - 12, postTop + 12, 4, lx - 12, postTop + 60, 74);
  g1.addColorStop(0, 'rgba(254, 243, 199, 0.24)');
  g1.addColorStop(1, 'rgba(226, 154, 60, 0)');
  ctx.fillStyle = g1;
  ctx.beginPath();
  ctx.arc(lx - 12, postTop + 42, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawParkBench(ctx: CanvasRenderingContext2D, x: number, groundY: number) {
  const bx = snap(x, 3);
  pRect(ctx, bx, groundY - 24, 54, 12, OUT);
  pRect(ctx, bx + 3, groundY - 21, 48, 3, '#63402c');
  pRect(ctx, bx + 3, groundY - 15, 48, 3, '#4a2e1f');
  pRect(ctx, bx - 3, groundY - 12, 60, 6, OUT);
  pRect(ctx, bx, groundY - 9, 54, 3, '#8c5a38');
  pRect(ctx, bx + 3, groundY - 6, 6, 6, '#2b2833');
  pRect(ctx, bx + 45, groundY - 6, 6, 6, '#2b2833');
}

export function drawPlanterBox(ctx: CanvasRenderingContext2D, x: number, groundY: number) {
  const px = snap(x, 3);
  pBox(ctx, px, groundY - 21, 48, 18, '#34313d', OUT, '#504b5e', '#1c1a24', 3);
  pRect(ctx, px + 3, groundY - 33, 42, 12, '#14532d');
  pRect(ctx, px + 6, groundY - 36, 15, 9, '#4ade80');
  pRect(ctx, px + 24, groundY - 39, 15, 12, '#7cc447');
  pRect(ctx, px + 12, groundY - 30, 3, 3, '#f05d4e');
  pRect(ctx, px + 33, groundY - 33, 3, 3, '#FEF08A');
}

export function drawSubwayFloor(ctx: CanvasRenderingContext2D, w: number, groundY: number, h: number) {
  pRect(ctx, 0, groundY, w, Math.max(12, h - groundY), '#24212d');
  pRect(ctx, 0, groundY, w, 6, '#474354');
  pRect(ctx, 0, groundY + 6, w, 3, OUT);
  for (let tx = 0; tx < w; tx += 36) {
    pRect(ctx, tx, groundY + 9, 33, 12, '#2d2938');
    pRect(ctx, tx + 18, groundY + 24, 33, 12, '#282433');
  }
}

function drawDaviScaled(
  ctx: CanvasRenderingContext2D,
  x: number,
  footY: number,
  elapsed: number,
  walking = false,
  facing: 1 | -1 = 1,
  scale = 2,
) {
  const profile = deriveProfileFromPlayerAppearance();
  drawUnifiedCharacter(ctx, profile, {
    x,
    footY,
    scale,
    pose: walking ? 'side_walk' : 'front_idle',
    facing,
    frameIndex: walking ? Math.floor(elapsed * 7) % 4 : Math.floor(elapsed * 2) % 2,
    shadow: true,
  });
}

// ============================================================================
// 1. FACHADAS EM CÓDIGO (6 EXEMPLOS CANÔNICOS + TIRA COMPARATIVA)
// ============================================================================
export interface FacadeDrawOptions {
  animate: boolean;
  showSignText: boolean;
}

export interface FacadeShowcaseItem {
  id: string;
  name: string;
  district: string;
  sourceRef: string;
  width: number;
  height: number;
  accent: string;
  signText: string;
  tag: string | null;
  draw: (ctx: CanvasRenderingContext2D, sx: number, groundY: number, elapsed: number, opts: FacadeDrawOptions) => void;
  codeSnippet: string;
  codexPrompt: string;
  improvements: string[];
}

function drawSuaLojaFacade(
  ctx: CanvasRenderingContext2D,
  sx: number,
  groundY: number,
  elapsed: number,
  opts: FacadeDrawOptions,
) {
  const width = 276;
  const shopH = 162;
  const shopY = groundY - shopH;
  const t = opts.animate ? elapsed : 0.4;
  const blink = opts.animate && Math.sin(t * 4) < -0.94 ? 0.72 : 1;

  drawMasonryShell(ctx, sx, shopY, width, shopH, '#2e2938', '#3e3a4a', '#211e29');
  pRect(ctx, sx, shopY, 9, shopH, '#383345');
  pRect(ctx, sx + width - 9, shopY, 9, shopH, '#383345');
  for (let py = shopY + 12; py < groundY - 12; py += 24) {
    pRect(ctx, sx + 3, py, 3, 3, '#635d73');
    pRect(ctx, sx + width - 6, py, 3, 3, '#635d73');
  }

  // Platibanda exclusiva + exaustor giratório + tubulação de cobre + brasão 07
  pRect(ctx, sx - 3, shopY - 27, width + 6, 27, OUT);
  pRect(ctx, sx, shopY - 24, width, 24, '#241f2c');
  pRect(ctx, sx - 6, shopY - 30, width + 12, 6, OUT);
  pRect(ctx, sx - 3, shopY - 27, width + 6, 3, '#4b4557');

  pRect(ctx, sx + 18, shopY - 21, 30, 18, OUT);
  pRect(ctx, sx + 21, shopY - 18, 24, 12, '#1b1724');
  const exPhase = Math.floor(t * 8) % 2;
  if (exPhase === 0) {
    pRect(ctx, sx + 30, shopY - 18, 6, 12, '#585266');
    pRect(ctx, sx + 24, shopY - 15, 18, 6, '#585266');
  } else {
    pRect(ctx, sx + 24, shopY - 18, 6, 6, '#585266');
    pRect(ctx, sx + 36, shopY - 12, 6, 6, '#585266');
    pRect(ctx, sx + 36, shopY - 18, 6, 6, '#585266');
    pRect(ctx, sx + 24, shopY - 12, 6, 6, '#585266');
  }

  // Tubos de cobre
  pRect(ctx, sx + width - 54, shopY - 54, 9, 27, OUT);
  pRect(ctx, sx + width - 51, shopY - 54, 3, 27, '#b45309');
  pRect(ctx, sx + width - 36, shopY - 45, 9, 18, OUT);
  pRect(ctx, sx + width - 33, shopY - 45, 3, 18, '#d97706');

  // Brasão pixel 07 + pilotos
  const crestX = snap(sx + Math.floor(width / 2) - 24, 3);
  pRect(ctx, crestX, shopY - 24, 48, 21, OUT);
  pRect(ctx, crestX + 3, shopY - 21, 42, 15, '#2d2536');
  pRect(ctx, crestX + 6, shopY - 18, 36, 9, '#1a1721');
  pRect(ctx, crestX + 12, shopY - 18, 9, 3, '#f5b041');
  pRect(ctx, crestX + 12, shopY - 12, 9, 3, '#f5b041');
  pRect(ctx, crestX + 12, shopY - 18, 3, 9, '#f5b041');
  pRect(ctx, crestX + 18, shopY - 18, 3, 9, '#f5b041');
  pRect(ctx, crestX + 24, shopY - 18, 9, 3, '#f5b041');
  pRect(ctx, crestX + 30, shopY - 15, 3, 3, '#f5b041');
  pRect(ctx, crestX + 27, shopY - 12, 3, 3, '#f5b041');

  drawAwning(ctx, sx, shopY + 36, width, '#8f2d28', '#661c18');
  drawSignPlate(
    ctx,
    sx + 9,
    shopY + 6,
    width - 18,
    27,
    '#E29A3C',
    opts.showSignText ? 'SUA LOJA · BOX 07' : '',
    '#E29A3C',
    blink,
    opts.showSignText ? 'PENHORES & REPAROS' : null,
  );
  drawDrainPipe(ctx, sx + 3, shopY + 33, groundY);
  drawElectricMeter(ctx, sx + width - 15, shopY + 45, groundY);
  drawLambeLambe(ctx, sx + width - 18, groundY - 33, 15, 21, '#ede5d1', '#991b1b', 0);

  const bayX = sx + 12;
  const bayW = width - 24;
  const bayY = shopY + 51;
  const bayH = groundY - bayY;
  pRect(ctx, bayX - 3, bayY - 3, bayW + 6, bayH + 3, OUT);
  pRect(ctx, bayX, bayY, bayW, bayH, '#16131c');
  drawRollerDoor(ctx, bayX + 3, bayY, bayW - 6, bayH, 0.94, 0.2);

  // Porta de madeira pesada
  const doorX = bayX + 6;
  const doorW = 57;
  const doorY = bayY + 12;
  const doorH = bayH - 12;
  pRect(ctx, doorX - 3, groundY - 6, doorW + 6, 6, '#4f4859');
  pRect(ctx, doorX, groundY - 6, doorW, 3, '#6e6a7c');
  pRect(ctx, doorX, doorY, doorW, doorH - 6, OUT);
  pRect(ctx, doorX + 3, doorY + 3, doorW - 6, doorH - 9, '#4a2e1f');
  pRect(ctx, doorX + 6, doorY + 6, doorW - 12, 3, '#63402c');
  pRect(ctx, doorX + 9, doorY + 57, doorW - 18, 27, '#331e14');
  pRect(ctx, doorX + 9, doorY + 9, 36, 24, OUT);
  pRect(ctx, doorX + 12, doorY + 12, 30, 18, '#e59c45');
  pRect(ctx, doorX + 21, doorY + 12, 3, 18, OUT);
  pRect(ctx, doorX + 30, doorY + 12, 3, 18, OUT);
  pRect(ctx, doorX + 12, doorY + 21, 30, 3, OUT);
  pRect(ctx, doorX + 48, doorY + 45, 3, 12, '#f59e0b');

  // Vitrine panorâmica interna
  const winX = bayX + 69;
  const winW = bayW - 75;
  const winY = bayY + 12;
  const winH = bayH - 18;
  pRect(ctx, winX - 3, winY - 3, winW + 6, winH + 6, OUT);
  pRect(ctx, winX, winY, winW, winH, '#1d1826');
  pRect(ctx, winX - 3, winY + winH, winW + 6, 6, '#25222e');
  pRect(ctx, winX + 18, winY + 12, 42, 27, OUT);
  pRect(ctx, winX + 21, winY + 15, 36, 21, '#32293d');
  pRect(ctx, winX + 27, winY + 18, 3, 12, '#94a3b8');
  pRect(ctx, winX + 39, winY + 18, 3, 12, '#f97316');
  pRect(ctx, winX + 12, winY + 51, winW - 24, 21, '#3d281a');
  pRect(ctx, winX + 12, winY + 48, winW - 24, 6, '#63402c');
  pRect(ctx, winX + 96, winY + 27, 27, 21, OUT);
  pRect(ctx, winX + 99, winY + 30, 21, 15, '#132e33');
  pRect(ctx, winX + 102, winY + 33, 12, 3, '#50C8C2');
  pRect(ctx, winX + 24, winY + 42, 18, 9, '#E29A3C');
  pRect(ctx, winX + 51, winY + 39, 15, 12, '#50C8C2');
}

function drawOficinaFacade(
  ctx: CanvasRenderingContext2D,
  sx: number,
  groundY: number,
  elapsed: number,
  opts: FacadeDrawOptions,
) {
  const width = 228;
  const shopH = 162;
  const shopY = groundY - shopH;
  const t = opts.animate ? elapsed : 0.2;

  drawMasonryShell(ctx, sx, shopY, width, shopH, '#2b2833', '#3e3a4a', '#211e29');
  // Coroa: exaustor + emblema chave inglesa âmbar
  pRect(ctx, sx + 24, shopY - 21, 54, 18, OUT);
  pRect(ctx, sx + 27, shopY - 18, 48, 12, '#3b3747');
  pRect(ctx, sx + width - 66, shopY - 18, 42, 15, OUT);
  pRect(ctx, sx + width - 60, shopY - 12, 30, 3, '#f29544');

  drawAwning(ctx, sx, shopY + 36, width, '#8f2d28', '#661c18');
  drawSignPlate(
    ctx,
    sx + 9,
    shopY + 6,
    width - 18,
    27,
    '#f29544',
    opts.showSignText ? 'OFICINA DO BORBA' : '',
    '#f29544',
    1,
    opts.showSignText ? 'PEÇAS & SOLDAS' : null,
  );
  drawDrainPipe(ctx, sx + 3, shopY + 33, groundY);
  drawElectricMeter(ctx, sx + width - 15, shopY + 45, groundY);

  const bayX = sx + 12;
  const bayW = width - 24;
  const bayY = shopY + 51;
  const bayH = groundY - bayY;
  pRect(ctx, bayX - 3, bayY - 3, bayW + 6, bayH + 3, OUT);
  pRect(ctx, bayX, bayY, bayW, bayH, '#16131c');
  // Bancada visível dentro da oficina + clarão de solda sutil
  pRect(ctx, bayX + 18, groundY - 36, bayW - 36, 36, '#2e2620');
  pRect(ctx, bayX + 18, groundY - 39, bayW - 36, 6, '#5c4a38');
  if (Math.sin(t * 9) > 0.65) {
    pRect(ctx, bayX + 66, groundY - 48, 9, 9, '#FEF08A');
  }
  drawRollerDoor(ctx, bayX + 3, bayY, bayW - 6, bayH, 0.56, 0.55);
  drawOilDrum(ctx, sx + width - 27, groundY - 27, '#4c382c', '#f29544');
}

function drawFerroVelhoFacade(
  ctx: CanvasRenderingContext2D,
  sx: number,
  groundY: number,
  elapsed: number,
  opts: FacadeDrawOptions,
) {
  const width = 228;
  const shopH = 162;
  const shopY = groundY - shopH;
  const t = opts.animate ? elapsed : 0;

  drawMasonryShell(ctx, sx, shopY, width, shopH, '#262925', '#3e3a4a', '#1d201c');
  pRect(ctx, sx + 15, shopY - 18, 96, 15, OUT);
  pRect(ctx, sx + 18, shopY - 15, 90, 9, '#5c361c');
  pRect(ctx, sx + 135, shopY - 24, 21, 21, OUT);
  pRect(ctx, sx + 138, shopY - 21, 15, 15, '#78350f');

  drawAwning(ctx, sx, shopY + 36, width, '#3b5724', '#253816');
  drawSignPlate(
    ctx,
    sx + 9,
    shopY + 6,
    width - 18,
    27,
    '#7cc447',
    opts.showSignText ? 'FERRO-VELHO DO TONHO' : '',
    '#7cc447',
    1,
    opts.showSignText ? 'SUCATA & LOTES' : null,
  );
  drawDrainPipe(ctx, sx + 3, shopY + 33, groundY);

  const bayX = sx + 12;
  const bayW = width - 24;
  const bayY = shopY + 51;
  const bayH = groundY - bayY;
  pRect(ctx, bayX - 3, bayY - 3, bayW + 6, bayH + 3, OUT);
  pRect(ctx, bayX, bayY, bayW, bayH, '#100d15');
  pRect(ctx, bayX + 3, bayY + 3, bayW - 6, 9, '#ca8a04');
  for (let hx = bayX + 9; hx < bayX + bayW - 9; hx += 18) {
    pRect(ctx, hx, bayY + 3, 9, 9, OUT);
  }
  pRect(ctx, bayX + 9, bayY + bayH - 36, 90, 36, '#34313d');
  pRect(ctx, bayX + 24, bayY + bayH - 45, 24, 12, '#78350f');
  pRect(ctx, bayX + 66, bayY + bayH - 54, 84, 54, '#24212b');
  pRect(ctx, bayX + 84, bayY + bayH - 63, 36, 12, '#475569');
  for (let gx = bayX + 12; gx < bayX + bayW - 12; gx += 18) {
    pRect(ctx, gx, bayY + 12, 3, bayH - 12, '#3b3747');
  }
  pRect(ctx, bayX + 6, bayY + 42, bayW - 12, 3, '#3b3747');
  drawOilDrum(ctx, bayX + bayW - 39, groundY - 27, '#3f5727', '#7cc447');
  drawOilDrum(ctx, bayX + bayW - 60, groundY - 27, '#4c382c', '#f59e0b');
  const hazPhase = Math.sin(t * 6) > 0;
  pRect(ctx, bayX + snap(Math.floor(bayW / 2) - 18, 3), bayY - 3, 9, 9, hazPhase ? '#f2b238' : '#783c24');
  pRect(ctx, bayX + snap(Math.floor(bayW / 2) + 9, 3), bayY - 3, 9, 9, !hazPhase ? '#f2b238' : '#783c24');
}

function drawArenaBoxeFacade(
  ctx: CanvasRenderingContext2D,
  sx: number,
  groundY: number,
  elapsed: number,
  opts: FacadeDrawOptions,
) {
  const width = 228;
  const shopH = 162;
  const shopY = groundY - shopH;
  const t = opts.animate ? elapsed : 0;

  drawMasonryShell(ctx, sx, shopY, width, shopH, '#281e24', '#4a323b', '#1c1519');
  // Luvas cruzadas na platibanda
  const gloveX = snap(sx + Math.floor(width / 2) - 27, 3);
  pRect(ctx, gloveX, shopY - 27, 54, 24, OUT);
  pRect(ctx, gloveX + 3, shopY - 24, 48, 18, '#281822');
  pRect(ctx, gloveX + 9, shopY - 21, 15, 12, '#DC2626');
  pRect(ctx, gloveX + 12, shopY - 18, 9, 6, '#ef4444');
  pRect(ctx, gloveX + 30, shopY - 21, 15, 12, '#E29A3C');
  pRect(ctx, gloveX + 33, shopY - 18, 9, 6, '#FEF3C7');

  drawAwning(ctx, sx, shopY + 36, width, '#8f2d28', '#661c18');
  drawSignPlate(
    ctx,
    sx + 9,
    shopY + 6,
    width - 18,
    27,
    '#f05d4e',
    opts.showSignText ? 'ARENA UNDERMARKET · N-3' : '',
    '#FEF3C7',
    1,
    opts.showSignText ? 'BOXE & APOSTAS' : null,
  );
  drawLambeLambe(ctx, sx + 9, shopY + 60, 15, 21, '#f59e0b', '#991b1b', 0);

  const bayX = sx + 12;
  const bayW = width - 24;
  const bayY = shopY + 51;
  const bayH = groundY - bayY;
  pRect(ctx, bayX - 3, bayY - 3, bayW + 6, bayH + 3, OUT);
  pRect(ctx, bayX, bayY, bayW, bayH, '#161119');

  // Porta + janela com sparring animado
  pRect(ctx, bayX + 9, bayY + 12, 48, bayH - 12, OUT);
  pRect(ctx, bayX + 12, bayY + 15, 42, bayH - 15, '#3b2429');
  pRect(ctx, bayX + 48, bayY + 51, 3, 12, '#f59e0b');
  const gx = bayX + 66;
  const gw = bayW - 75;
  pRect(ctx, gx - 3, bayY + 12, gw + 6, bayH - 21, OUT);
  pRect(ctx, gx, bayY + 15, gw, bayH - 27, '#2a1820');
  pRect(ctx, gx + 21, bayY + 36, 9, 27, '#991b1b');
  pRect(ctx, gx + 21, bayY + 45, 9, 6, '#50C8C2');
  const sparBob = Math.sin(t * 7) > 0 ? 3 : 0;
  pRect(ctx, gx + 54, bayY + 36 + sparBob, 12, 12, OUT);
  pRect(ctx, gx + 51, bayY + 48 + sparBob, 18, 27, OUT);
  pRect(ctx, gx + 42, bayY + 45 + sparBob, 9, 9, '#DC2626');
}

function drawEstacaoTremFacade(
  ctx: CanvasRenderingContext2D,
  sx: number,
  groundY: number,
  elapsed: number,
  opts: FacadeDrawOptions,
) {
  const width = 228;
  const shopH = 162;
  const shopY = groundY - shopH;
  const t = opts.animate ? elapsed : 0;

  drawMasonryShell(ctx, sx, shopY, width, shopH, '#1f2836', '#3e4a5c', '#161d28');
  const mCrestX = snap(sx + Math.floor(width / 2) - 36, 3);
  pRect(ctx, mCrestX, shopY - 24, 72, 21, OUT);
  pRect(ctx, mCrestX + 3, shopY - 21, 66, 15, '#0f292e');
  pRect(ctx, mCrestX + 9, shopY - 18, 54, 9, '#50C8C2');
  pRect(ctx, mCrestX + 15, shopY - 15, 42, 3, '#0f292e');

  drawAwning(ctx, sx, shopY + 36, width, '#245257', '#17363a');
  drawSignPlate(
    ctx,
    sx + 9,
    shopY + 6,
    width - 18,
    27,
    '#50C8C2',
    opts.showSignText ? 'ESTAÇÃO LINHA 01 · D03' : '',
    '#50C8C2',
    1,
    opts.showSignText ? 'METRÔ SUBTERRÂNEO' : null,
  );
  drawDrainPipe(ctx, sx + 3, shopY + 33, groundY);
  drawElectricMeter(ctx, sx + width - 15, shopY + 45, groundY);

  const bayX = sx + 12;
  const bayW = width - 24;
  const bayY = shopY + 51;
  const bayH = groundY - bayY;
  pRect(ctx, bayX - 3, bayY - 3, bayW + 6, bayH + 3, OUT);
  pRect(ctx, bayX, bayY, bayW, bayH, '#0e131b');
  // Arco da catraca + luz de saída
  pRect(ctx, bayX + 12, bayY + 12, 96, bayH - 12, '#17202e');
  pRect(ctx, bayX + 18, bayY + 18, 84, 6, Math.sin(t * 2.5) > 0 ? '#50C8C2' : '#0891b2');
  // Painel LED direito
  pRect(ctx, bayX + 120, bayY + 18, bayW - 132, 42, OUT);
  pRect(ctx, bayX + 123, bayY + 21, bayW - 138, 36, '#0b1920');
  pRect(ctx, bayX + 129, bayY + 27, 42, 3, '#50C8C2');
  pRect(ctx, bayX + 129, bayY + 36, 33, 3, '#7cc447');
  pRect(ctx, bayX + 129, bayY + 45, 48, 3, '#E29A3C');
}

function drawBlocoB04Facade(
  ctx: CanvasRenderingContext2D,
  sx: number,
  groundY: number,
  elapsed: number,
  opts: FacadeDrawOptions,
) {
  const width = 228;
  const totalH = 222;
  const topY = groundY - totalH;
  const t = opts.animate ? elapsed : 0;

  drawMasonryShell(ctx, sx, topY, width, totalH, '#29222b', '#433847', '#1e1820');
  // Caixa d'água azul + condensadora AC no teto
  pRect(ctx, sx + 21, topY - 27, 42, 24, OUT);
  pRect(ctx, sx + 24, topY - 24, 36, 18, '#2b6cb0');
  pRect(ctx, sx + 27, topY - 21, 30, 3, '#63b3ed');
  pRect(ctx, sx + width - 48, topY - 21, 27, 18, OUT);
  pRect(ctx, sx + width - 45, topY - 18, 21, 12, '#475569');

  // Janelas residenciais do 2º pavimento com roupas no varal
  for (let i = 0; i < 3; i += 1) {
    const wx = sx + 24 + i * 66;
    const wy = topY + 24;
    const lit = i !== 1;
    pRect(ctx, wx - 3, wy - 3, 42, 42, OUT);
    pRect(ctx, wx, wy, 36, 36, lit ? (i === 0 ? '#f59e0b' : '#50C8C2') : '#12151f');
    pRect(ctx, wx + 15, wy, 3, 36, OUT);
    pRect(ctx, wx, wy + 15, 36, 3, OUT);
  }
  const sway = Math.round(Math.sin(t * 2.4) * 3);
  drawSaggingCable(ctx, sx + 24, topY + 72, sx + width - 24, topY + 72, 6, '#3b4252');
  pRect(ctx, sx + 72 + sway, topY + 75, 12, 15, '#f05d4e');
  pRect(ctx, sx + 126 + sway, topY + 75, 15, 18, '#E29A3C');

  drawSignPlate(
    ctx,
    sx + 18,
    groundY - 114,
    width - 36,
    27,
    '#f05d4e',
    opts.showSignText ? 'BLOCO B-04 · APTO 12' : '',
    '#FEF3C7',
    1,
    opts.showSignText ? 'HABITACIONAL D04' : null,
  );
  // Porta corta-fogo térrea + caixa de correio
  pRect(ctx, sx + 30, groundY - 78, 57, 78, OUT);
  pRect(ctx, sx + 33, groundY - 75, 51, 75, '#3b4252');
  pRect(ctx, sx + 42, groundY - 63, 27, 15, '#0f172a');
  pRect(ctx, sx + 72, groundY - 39, 6, 9, '#f59e0b');
  pRect(ctx, sx + 114, groundY - 54, 84, 36, OUT);
  pRect(ctx, sx + 117, groundY - 51, 78, 30, '#1f2937');
  pRect(ctx, sx + 123, groundY - 45, 24, 9, '#50C8C2');
  pRect(ctx, sx + 153, groundY - 45, 24, 9, '#E29A3C');
}

export const FACADE_SHOWCASE_ITEMS: FacadeShowcaseItem[] = [
  {
    id: 'sua_loja',
    name: 'Sua Loja · Box 07 (D03)',
    district: 'Distrito 03 · Comércio',
    sourceRef: 'src/engine/engine.js:2665–2920',
    width: 276,
    height: 222,
    accent: '#E29A3C',
    signText: 'SUA LOJA · BOX 07',
    tag: 'PENHORES & REPAROS',
    draw: drawSuaLojaFacade,
    codeSnippet: `// Fachada Canônica 1-Andar — Sua Loja · Box 07 (grade 3px)
drawMasonryShell(ctx, sx, shopY, 276, 162, '#2e2938', '#3e3a4a', '#211e29');
// Platibanda com exaustor + brasão 07 (shopY - 27 .. shopY)
pRect(ctx, sx - 3, shopY - 27, 282, 27, '#141013');
pRect(ctx, sx, shopY - 24, 276, 24, '#241f2c');
// Toldo carmesim + Placa metálica dinâmica (NUNCA desenhar texto fixo!)
drawAwning(ctx, sx, shopY + 36, 276, '#8f2d28', '#661c18');
drawSignPlate(ctx, sx + 9, shopY + 6, 258, 27, '#E29A3C', customShopName, '#E29A3C', blink, 'PENHORES & REPAROS');
// Porta 57x99px + Vitrine com pegboard e terminal CRT no interior`,
    codexPrompt: `Crie uma variação ou nova loja comercial do Distrito 03 seguindo exatamente a estrutura de "Sua Loja · Box 07":
- Altura do corpo: 162px + platibanda superior de 27px; largura entre 216px e 276px.
- Grade obrigatória de 3px (snap(v, 3)), contorno #141013 e pilastras laterais de 9px com rebites 3x3 (#635d73).
- Toldo de 12px com duas faixas e placa vazia usando drawSignPlate(ctx, sx+9, shopY+6, w-18, 27, ...).
- Porta à esquerda (57x99px) com soleira de pedra e janela gradeada; vitrine à direita mostrando profundidade interna em camadas.`,
    improvements: [
      'Parametrizar a vitrine externa para espelhar de verdade os itens colocados à venda no Box 07.',
      'Extrair esta função de `engine.js` para `src/engine/facadeRenderers.ts` para reutilizar na Biblioteca e no Jogo.',
      'Adicionar sombra projetada no piso variando com o ângulo da lâmpada da placa.',
    ],
  },
  {
    id: 'oficina',
    name: 'Oficina do Borba (D03)',
    district: 'Distrito 03 · Comércio',
    sourceRef: 'src/engine/engine.js:2629–2760',
    width: 228,
    height: 192,
    accent: '#f29544',
    signText: 'OFICINA DO BORBA',
    tag: 'PEÇAS & SOLDAS',
    draw: drawOficinaFacade,
    codeSnippet: `// Oficina com porta de enrolar metálica semi-aberta e clarão de solda
drawMasonryShell(ctx, sx, shopY, 228, 162, '#2b2833', '#3e3a4a', '#211e29');
drawAwning(ctx, sx, shopY + 36, 228, '#8f2d28', '#661c18');
drawSignPlate(ctx, sx + 9, shopY + 6, 210, 27, '#f29544', shopTitle, '#f29544', 1, 'PEÇAS & SOLDAS');
// Interior + bancada antes da porta de enrolar (openFraction = 0.56)
pRect(ctx, bayX + 18, groundY - 36, bayW - 36, 36, '#2e2620');
drawRollerDoor(ctx, bayX + 3, bayY, bayW - 6, bayH, 0.56, 0.55);`,
    codexPrompt: `Desenhe uma fachada técnica industrial de D03/D05 (ex: Laboratório, Chaveiro ou Retífica) no estilo da "Oficina do Borba":
- Corpo 228x162px em grade 3px, veneziana de exaustão no topo e silhueta temática em blocos 3x3 (#f29544).
- Usar drawRollerDoor(..., openFraction, rustAmount) revelando bancada acesa no interior, plus drawDrainPipe e drawOilDrum na calçada.`,
    improvements: [
      'Adicionar emissão de faíscas e fumaça leve escapando por baixo da porta de enrolar.',
      'Permitir `openFraction` animado ao fechar o comércio à noite.',
    ],
  },
  {
    id: 'ferro_velho',
    name: 'Ferro-Velho do Tonho (D03)',
    district: 'Distrito 03 · Comércio',
    sourceRef: 'src/engine/engine.js:2618–2840',
    width: 228,
    height: 192,
    accent: '#7cc447',
    signText: 'FERRO-VELHO DO TONHO',
    tag: 'SUCATA & LOTES',
    draw: drawFerroVelhoFacade,
    codeSnippet: `// Ferro-Velho com viga de roldana, faixas de alerta e grade vertical
drawMasonryShell(ctx, sx, shopY, 228, 162, '#262925', '#3e3a4a', '#1d201c');
drawAwning(ctx, sx, shopY + 36, 228, '#3b5724', '#253816');
// Lintel listrado preto/amarelo (#ca8a04 / #141013) + grades verticais 3px
for (let hx = bayX + 9; hx < bayX + bayW - 9; hx += 18) pRect(ctx, hx, bayY + 3, 9, 9, '#141013');
for (let gx = bayX + 12; gx < bayX + bayW - 12; gx += 18) pRect(ctx, gx, bayY + 12, 3, bayH - 12, '#3b3747');
drawOilDrum(ctx, bayX + bayW - 39, groundY - 27, '#3f5727', '#7cc447');`,
    codexPrompt: `Desenhe uma fachada de reciclagem/depósito subterrâneo inspirada no "Ferro-Velho do Tonho":
- Paleta verde musgo (#3b5724 / #262925) e cobre oxidado (#78350f), sem verde neon saturado.
- Grades em barras de 3px espaçadas a cada 18px, montes de sucata ao fundo em planos escuros e sinalizador duplo alternado.`,
    improvements: [
      'Oscilar a roldana da viga superior quando houver carga sendo movimentada.',
      'Adicionar sombra interna gradual atrás da grade metálica.',
    ],
  },
  {
    id: 'arena_boxe',
    name: 'Arena Undermarket · N-3',
    district: 'Distrito 03 · Clube de Luta',
    sourceRef: 'src/engine/engine.js:2654–3230',
    width: 228,
    height: 192,
    accent: '#f05d4e',
    signText: 'ARENA UNDERMARKET · N-3',
    tag: 'BOXE & APOSTAS',
    draw: drawArenaBoxeFacade,
    codeSnippet: `// Brasão de luvas pixel + janela iluminada com sparring animado
drawMasonryShell(ctx, sx, shopY, 228, 162, '#281e24', '#4a323b', '#1c1519');
drawSignPlate(ctx, sx + 9, shopY + 6, 210, 27, '#f05d4e', title, '#FEF3C7', 1, tag);
drawLambeLambe(ctx, sx + 9, shopY + 60, 15, 21, '#f59e0b', '#991b1b', 0);
const sparBob = Math.sin(elapsed * 7) > 0 ? 3 : 0;
pRect(ctx, gx + 51, bayY + 48 + sparBob, 18, 27, '#141013');`,
    codexPrompt: `Crie uma fachada cultural/noturna do subsolo (bar clandestino, clube ou cine) inspirada na "Arena Undermarket":
- Parede avermelhada escura (#281e24 / #4a323b), toldo carmesim, cartazes lambe-lambe nas pilastras e janela deixando vazar uma silhueta animada interna.`,
    improvements: [
      'Substituir a silhueta em retângulos da janela por pose de `drawUnifiedCharacter(..., pose: "combat_jab")` em `silhouette_side`.',
      'Adicionar batimento de caixa de som / halo pulsante na janela durante lutas.',
    ],
  },
  {
    id: 'estacao_trem',
    name: 'Estação Linha 01 (Metrô D03)',
    district: 'Distrito 03 · Transporte',
    sourceRef: 'src/engine/engine.js:2647–3020',
    width: 228,
    height: 192,
    accent: '#50C8C2',
    signText: 'ESTAÇÃO LINHA 01 · D03',
    tag: 'METRÔ SUBTERRÂNEO',
    draw: drawEstacaoTremFacade,
    codeSnippet: `// Fachada pública/transporte em azul-ardósia e ciano intranet (#50C8C2)
drawMasonryShell(ctx, sx, shopY, 228, 162, '#1f2836', '#3e4a5c', '#161d28');
drawAwning(ctx, sx, shopY + 36, 228, '#245257', '#17363a');
drawSignPlate(ctx, sx + 9, shopY + 6, 210, 27, '#50C8C2', title, '#50C8C2', 1, tag);
// Emblema superior [M] + painel LED de horários no vão`,
    codexPrompt: `Desenhe uma fachada de infraestrutura pública ou transporte subterrâneo (posto de guarda, clínica ou estação):
- Base #1f2836, toldo petróleo (#245257 / #17363a), acentos #50C8C2 e totem luminoso com barra de status.`,
    improvements: [
      'Renderizar letra "M" nítida dentro da coroa superior usando JetBrains Mono em HiDPI no lugar de blocos sólidos.',
      'Mostrar silhueta distante de passageiros entrando na escada do metrô.',
    ],
  },
  {
    id: 'bloco_b04_d04',
    name: 'Bloco Habitacional B-04 (D04)',
    district: 'Distrito 04 · Moradias',
    sourceRef: 'src/scenes/District04Scene.tsx:485–880',
    width: 228,
    height: 249,
    accent: '#f05d4e',
    signText: 'BLOCO B-04 · APTO 12',
    tag: 'HABITACIONAL D04',
    draw: drawBlocoB04Facade,
    codeSnippet: `// Prédio residencial 2+ pavimentos (D04) com caixa d'água e varal
drawMasonryShell(ctx, sx, topY, 228, 222, '#29222b', '#433847', '#1e1820');
// Rooftop: caixa d'água azul fibra (#2b6cb0) + condensadora AC (#475569)
pRect(ctx, sx + 21, topY - 27, 42, 24, '#141013');
pRect(ctx, sx + 24, topY - 24, 36, 18, '#2b6cb0');
// Janelas com cruzamento de grade e varal animado
drawSaggingCable(ctx, sx + 24, topY + 72, sx + 204, topY + 72, 6, '#3b4252');`,
    codexPrompt: `Crie uma fachada residencial de 2 a 3 andares para o Distrito 04 (sobrado, cortiço ou bloco operário) no estilo "Bloco B-04":
- Altura 220–320px, grade 3px, janelas em padrão gradeado (#f59e0b acesas / #12151f apagadas), caixa d'água ou antena no topo, varal entre janelas e porta corta-fogo no térreo.`,
    improvements: [
      'Unificar o helper `drawBuildingSign` do D04 com `drawSignPlate` do D03 (ambos já usam JetBrains Mono).',
      'Adicionar variação de vasinhos na janela e números de porta em `JetBrains Mono`.',
    ],
  },
];

export interface StreetStripOptions {
  showGrid: boolean;
  showRuler: boolean;
  animate: boolean;
  walkDavi: boolean;
  highlightId: string | 'all';
}

export function drawFacadeComparisonStreet(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  elapsed: number,
  opts: StreetStripOptions,
) {
  ctx.imageSmoothingEnabled = false;
  const groundY = H - 54;
  const t = opts.animate ? elapsed : 0;

  // Fundo subterrâneo unificado (sem céu!)
  pRect(ctx, 0, 0, W, groundY, '#12101a');
  pRect(ctx, 0, 0, W, 33, '#0b0a10');
  for (let gx = 0; gx < W; gx += 180) {
    pRect(ctx, gx, 30, 12, groundY - 30, '#181522');
  }
  pRect(ctx, 0, 33, W, 9, '#231f2e');

  const gap = 24;
  let cursorX = 36;
  const cableAnchors: Array<{ x1: number; x2: number; y: number }> = [];

  for (const item of FACADE_SHOWCASE_ITEMS) {
    const dim = opts.highlightId !== 'all' && opts.highlightId !== item.id;
    ctx.save();
    if (dim) ctx.globalAlpha = 0.35;
    item.draw(ctx, cursorX, groundY, t, { animate: opts.animate, showSignText: true });
    ctx.restore();

    cableAnchors.push({ x1: cursorX + 24, x2: cursorX + item.width - 24, y: groundY - 165 });
    cursorX += item.width + gap;
  }

  // Cabos aéreos conectando prédios
  for (let i = 0; i < cableAnchors.length - 1; i += 1) {
    drawSaggingCable(ctx, cableAnchors[i].x2, cableAnchors[i].y, cableAnchors[i + 1].x1, cableAnchors[i + 1].y, 14, '#141013');
  }

  // Postes e mobiliário nas frestas
  drawStreetLamp(ctx, 294, groundY, t);
  drawStreetLamp(ctx, 816, groundY, t);
  drawPlanterBox(ctx, 540, groundY);
  drawBenchSmall(ctx, 1068, groundY);

  drawSubwayFloor(ctx, W, groundY, H);

  // Davi caminhando na frente como referência viva de escala 88px (24x44 * 2)
  const travelSpan = W - 120;
  const cycle = opts.walkDavi && opts.animate ? (elapsed * 95) % (travelSpan * 2) : 138;
  const goingRight = cycle <= travelSpan;
  const daviX = opts.walkDavi && opts.animate ? Math.round(60 + (goingRight ? cycle : travelSpan * 2 - cycle)) : 186;
  drawDaviScaled(ctx, daviX, groundY + 3, elapsed, opts.walkDavi && opts.animate, goingRight ? 1 : -1, 2);

  // Régua de proporções sobre o Box 07 e Davi
  if (opts.showRuler) {
    ctx.save();
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    const drawMeasure = (x: number, yTop: number, yBot: number, label: string, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, yTop);
      ctx.lineTo(x, yBot);
      ctx.moveTo(x - 4, yTop);
      ctx.lineTo(x + 4, yTop);
      ctx.moveTo(x - 4, yBot);
      ctx.lineTo(x + 4, yBot);
      ctx.stroke();
      ctx.fillStyle = 'rgba(13, 15, 22, 0.9)';
      ctx.fillRect(x + 6, Math.round((yTop + yBot) / 2 - 9), 116, 16);
      ctx.fillStyle = color;
      ctx.fillText(label, x + 10, Math.round((yTop + yBot) / 2 + 3));
    };
    drawMeasure(22, groundY - 162, groundY, 'Loja 162px', '#E29A3C');
    drawMeasure(daviX + 24, groundY - 88, groundY, 'Davi 88px (2x)', '#50C8C2');
    ctx.restore();
  }

  // Grade 3px opcional
  if (opts.showGrid) {
    ctx.save();
    ctx.strokeStyle = 'rgba(80, 200, 194, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawBenchSmall(ctx: CanvasRenderingContext2D, x: number, groundY: number) {
  drawParkBench(ctx, x, groundY);
}

// ============================================================================
// 2. INTERIORES EM CÓDIGO (4 EXEMPLOS EM CAMADAS)
// ============================================================================
export interface InteriorLayerFlags {
  bg: boolean;
  furniture: boolean;
  npc: boolean;
  lights: boolean;
}

export interface InteriorShowcaseItem {
  id: string;
  name: string;
  camera: string;
  sourceRef: string;
  gridPx: 2 | 3;
  draw: (ctx: CanvasRenderingContext2D, W: number, H: number, elapsed: number, layers: InteriorLayerFlags) => void;
  codeSnippet: string;
  codexPrompt: string;
  improvements: string[];
}

export const INTERIOR_SHOWCASE_ITEMS: InteriorShowcaseItem[] = [
  {
    id: 'box07_balcao',
    name: 'Box 07 · Balcão de Reparos',
    camera: 'Corte Lateral Frontal (2px)',
    sourceRef: 'src/scenes/ShopInteriorCanvas.tsx',
    gridPx: 2,
    draw: (ctx, W, H, elapsed, layers) => {
      const counterY = 176;
      const wallTop = 24;
      if (layers.bg) {
        pRect(ctx, 0, 0, W, H, '#17131E', 2);
        pRect(ctx, 0, wallTop, W, counterY - wallTop, '#26202C', 2);
        for (let wy = wallTop + 18; wy < counterY; wy += 18) {
          pRect(ctx, 0, wy, W, 2, '#1f1a26', 2);
        }
        pRect(ctx, 0, 8, W, 10, '#322b3d', 2);
        // Porta dos fundos + grade
        pBox(ctx, 42, 46, 62, 130, '#2a2433', OUT, '#463d54', undefined, 2);
        pBox(ctx, 52, 58, 42, 30, '#121622', OUT, undefined, undefined, 2);
        pRect(ctx, 56, 100, 34, 14, '#14532d', 2);
        ctx.fillStyle = '#7cc447';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ABERTA', 73, 111);
      }
      if (layers.furniture) {
        // Estante central + pegboard direita
        pBox(ctx, 166, 52, 148, 86, '#3a2b22', OUT, '#5c4334', '#241a14', 2);
        pRect(ctx, 174, 80, 132, 4, '#241a14', 2);
        pRect(ctx, 174, 110, 132, 4, '#241a14', 2);
        pRect(ctx, 184, 64, 18, 16, '#50C8C2', 2);
        pRect(ctx, 214, 66, 22, 14, '#E29A3C', 2);
        pBox(ctx, 356, 56, 86, 58, '#2b3242', OUT, '#475569', undefined, 2);
        pRect(ctx, 368, 68, 4, 24, '#94a3b8', 2);
        pRect(ctx, 386, 68, 4, 28, '#f97316', 2);
        pRect(ctx, 404, 72, 4, 20, '#cbd5e1', 2);
      }
      if (layers.npc) {
        drawDaviScaled(ctx, 240, counterY + 28, elapsed, false, 1, 2.3);
      }
      if (layers.furniture) {
        // Balcão em primeiro plano (cobre as pernas do jogador!)
        pBox(ctx, 18, counterY, W - 36, H - counterY - 8, '#543927', OUT, '#7a543b', '#2e1d13', 2);
        pBox(ctx, 14, counterY - 8, W - 28, 12, '#6b4a33', OUT, '#8c6244', undefined, 2);
        // Tapete de borracha verde-escuro de trabalho + monitor CRT
        pBox(ctx, 162, counterY + 12, 156, 54, '#1b2b27', OUT, '#3a5c54', undefined, 2);
        pBox(ctx, 38, counterY - 46, 52, 38, '#2c313d', OUT, '#525b70', undefined, 2);
        pRect(ctx, 44, counterY - 40, 40, 26, '#0d2629', 2);
        pRect(ctx, 48, counterY - 34, 28, 4, '#50C8C2', 2);
      }
      if (layers.lights) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(240, 48, 8, 240, 140, 170);
        g.addColorStop(0, 'rgba(254, 243, 199, 0.22)');
        g.addColorStop(1, 'rgba(226, 154, 60, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    },
    codeSnippet: `// Ordem de camadas para Balcão em Corte Lateral (grade 2px):
// 1. Fundo: parede subterrânea, porta e tubulações de teto
// 2. Móveis de fundo: estantes, quadros, pegboard
// 3. Personagens (y-behind-counter): drawUnifiedCharacter(ctx, profile, { footY: counterY + 28, scale: 2.3 })
// 4. Balcão frontal (cobre pernas do personagem!), tapete de bancada e monitor CRT
// 5. Iluminação aditiva (lighter) acima da cena sem apagar contornos`,
    codexPrompt: `Desenhe um interior comercial lateral em Canvas 2D seguindo o "Box 07 · Balcão de Reparos":
- Grade de 2px, parede #26202C, madeira quente #543927 / #6b4a33.
- Aceite flags { bg, furniture, npc, lights } para separar parede, móveis traseiros, NPC (entre parede e balcão), balcão frontal (que oclui pernas) e feixe de luz.`,
    improvements: [
      'Modularizar prateleiras e ferramentas do balcão para aceitar qualquer catálogo de objetos.',
      'Garantir que toda placa interna de bancada use `JetBrains Mono` >= 10px sem truncamento.',
    ],
  },
  {
    id: 'apto12_lateral',
    name: 'Apto 12 · Residencial D04',
    camera: 'Corte Lateral Habitacional (2px)',
    sourceRef: 'src/scenes/PlayerHomeScene.tsx',
    gridPx: 2,
    draw: (ctx, W, H, elapsed, layers) => {
      const floorY = 186;
      if (layers.bg) {
        pRect(ctx, 0, 0, W, H, '#12141a', 2);
        for (let y = 0; y < floorY; y += 24) pRect(ctx, 0, y, W, 2, '#1b1e28', 2);
        pRect(ctx, 0, 12, W, 10, '#232733', 2);
        // Janela com varal no poço interno
        pBox(ctx, 186, 36, 108, 96, '#090b0e', OUT, '#2a2f3d', undefined, 2);
        pRect(ctx, 202, 54, 20, 26, '#f59e0b', 2);
        pRect(ctx, 256, 54, 20, 26, '#50C8C2', 2);
        pRect(ctx, 186, 82, 108, 4, '#232833', 2);
        pRect(ctx, 238, 36, 4, 96, '#232833', 2);
        // Piso madeira peroba
        pRect(ctx, 0, floorY, W, H - floorY, '#231912', 2);
        for (let fy = floorY; fy < H; fy += 12) pRect(ctx, 0, fy, W, 2, '#141013', 2);
      }
      if (layers.furniture) {
        // Cama de ferro + criado-mudo com abajur
        pBox(ctx, 24, 134, 94, 48, '#4d5d4a', OUT, '#8c5a38', undefined, 2);
        pBox(ctx, 24, 108, 6, 78, '#262933', OUT, undefined, undefined, 2);
        pBox(ctx, 30, 130, 22, 14, '#dfd6c5', OUT, undefined, undefined, 2);
        pBox(ctx, 126, 150, 32, 36, '#4a382b', OUT, '#664d3b', undefined, 2);
        pRect(ctx, 138, 134, 8, 14, '#d97a1e', 2);
        // Aparador + rádio valvulado + fogão + chaleira
        pBox(ctx, 194, 146, 94, 40, '#3f3024', OUT, '#564232', undefined, 2);
        pBox(ctx, 212, 124, 38, 20, '#543d2b', OUT, '#73533a', undefined, 2);
        pRect(ctx, 234, 128, 12, 8, '#34d399', 2);
        pBox(ctx, 336, 134, 68, 52, '#2b303a', OUT, '#667085', undefined, 2);
        pBox(ctx, 368, 118, 18, 14, '#2563eb', OUT, '#3b82f6', undefined, 2);
      }
      if (layers.npc) {
        drawDaviScaled(ctx, 316, floorY + 8, elapsed, false, -1, 2.0);
      }
      if (layers.lights) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(142, 140, 4, 142, 140, 96);
        g.addColorStop(0, 'rgba(254, 243, 199, 0.34)');
        g.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(142, 140, 96, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    codeSnippet: `// Quitinete / Apartamento residencial em grade 2px
pBox(ctx, bedX, bedY, 94, 48, '#4d5d4a', '#141013', '#8c5a38'); // cama com colcha quente
pBox(ctx, radX, radY, 38, 20, '#543d2b', '#141013', '#73533a'); // rádio valvulado com dial #34d399
// Chaleira esmaltada + janela voltada para poço interno (sem céu aberto)`,
    codexPrompt: `Desenhe um apartamento/moradia subterrânea do D04 ou D06 no estilo "Apto 12":
- Parede de concreto #12141a com janelas dando para outro bloco interno do fosso (nunca céu).
- Móveis brasileiros populares em madeira (#3f3024, #4a382b) e tecidos quentes (#8c5a38, #4d5d4a), grade 2px, luz de abajur #f59e0b.`,
    improvements: [
      'Transformar hotspots HTML absolutos do `PlayerHomeScene` em polígonos alinhados às coordenadas exatas dos móveis.',
      'Permitir deitar na cama e sentar na cadeira usando poses de `unifiedCharacter.ts`.',
    ],
  },
  {
    id: 'elevador_cabine',
    name: 'Cabine de Elevador D1–D7',
    camera: 'Frontal com Fosso Parallax (2px)',
    sourceRef: 'src/scenes/ElevatorScene.tsx',
    gridPx: 2,
    draw: (ctx, W, H, elapsed, layers) => {
      const winX = 126;
      const winW = W - 252;
      const winY = 48;
      const winH = 152;
      const floorY = winY + winH;
      if (layers.bg) {
        pRect(ctx, 0, 0, W, H, '#12101a', 2);
        // Fosso em movimento atrás da grade
        pRect(ctx, winX, winY, winW, winH, '#0d1018', 2);
        const off = Math.round((elapsed * 90) % 44);
        for (let y = winY - 44; y < winY + winH + 44; y += 44) {
          pRect(ctx, winX, y + off, winW, 6, '#1e2432', 2);
        }
        // Parede metálica da cabine
        pBox(ctx, 0, winY, winX - 6, floorY - winY, '#221f2d', OUT, '#353045', undefined, 2);
        pBox(ctx, winX + winW + 6, winY, winX - 6, floorY - winY, '#221f2d', OUT, '#353045', undefined, 2);
        pBox(ctx, 0, 0, W, winY - 6, '#1c1926', OUT, '#2f293d', undefined, 2);
        pBox(ctx, 0, floorY, W, H - floorY, '#1c1a24', OUT, '#353145', undefined, 2);
      }
      if (layers.furniture) {
        // Corrimão latão + painel esquerdo + cartazes direita
        pBox(ctx, 10, 146, winX - 24, 8, '#a37b36', OUT, '#f5d487', '#5c4218', 2);
        pBox(ctx, winX + winW + 14, 146, winX - 24, 8, '#a37b36', OUT, '#f5d487', '#5c4218', 2);
        pBox(ctx, 16, 62, 92, 68, '#16131f', OUT, '#5b4d38', undefined, 2);
        pRect(ctx, 24, 72, 34, 14, '#3b2b18', 2);
        pBox(ctx, winX + winW + 18, 62, 90, 68, '#131822', OUT, '#50C8C2', undefined, 2);
        // Display LED superior
        pBox(ctx, W / 2 - 96, 8, 192, 30, '#0b0e14', OUT, '#3e3752', undefined, 2);
        ctx.fillStyle = '#E29A3C';
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('D3  COMÉRCIO', W / 2 - 84, 27);
        ctx.fillStyle = '#50C8C2';
        ctx.textAlign = 'right';
        ctx.fillText('-150m', W / 2 + 84, 27);
      }
      if (layers.npc) {
        drawDaviScaled(ctx, W / 2 - 28, floorY + 14, elapsed, false, 1, 2.1);
      }
      if (layers.lights) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const lx of [76, W - 76]) {
          const g = ctx.createLinearGradient(0, winY, 0, floorY);
          g.addColorStop(0, 'rgba(254, 243, 199, 0.22)');
          g.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(lx - 14, winY);
          ctx.lineTo(lx + 14, winY);
          ctx.lineTo(lx + 64, floorY + 16);
          ctx.lineTo(lx - 64, floorY + 16);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    },
    codeSnippet: `// Cabine diegética com fosso em parallax + painel + cones de luz
// Ordem: 1. Fosso (clip na janela central) -> 2. Grades pantográficas
// -> 3. Paredes da cabine + corrimão latão (#a37b36) + painéis JetBrains Mono
// -> 4. Passageiros & Ascensorista -> 5. Cones de luz aditivos + vinheta`,
    codexPrompt: `Crie uma cena de transporte ou cabine industrial (bonde, elevador de carga ou vagão de manutenção):
- Janela central com clipping mostrando o túnel em movimento em 3 camadas.
- Paredes rebitadas (#221f2d), corrimão em latão (#a37b36), display LED em JetBrains Mono e cones de luz âmbar.`,
    improvements: [
      'Substituir os bonecos antigos do `drawViselnerFigure` no elevador por `drawUnifiedCharacter`.',
      'Adicionar indicador animado de carga e porta pantográfica com sombra no piso.',
    ],
  },
  {
    id: 'sala_topdown_modular',
    name: 'Sala Top-Down 3/4 (Base Modular)',
    camera: 'Top-Down 3/4 (Paredes + Piso)',
    sourceRef: 'src/library/InteriorStudioLabPage.tsx',
    gridPx: 2,
    draw: (ctx, W, H, elapsed, layers) => {
      const roomX = 48;
      const roomY = 30;
      const roomW = W - 96;
      const roomH = H - 56;
      const wallH = 52;
      const floorY = roomY + wallH;
      if (layers.bg) {
        pRect(ctx, 0, 0, W, H, '#0b0c12', 2);
        // Contorno estrutural chanfrado da sala
        pBox(ctx, roomX, roomY, roomW, roomH, '#1e222e', '#464d63', '#6b7594', '#12151d', 2);
        // Parede norte vista em 3/4
        pRect(ctx, roomX + 6, roomY + 6, roomW - 12, wallH - 6, '#2b2d3b', 2);
        pRect(ctx, roomX + 6, floorY - 4, roomW - 12, 4, '#141013', 2);
        // Tubulação e ventilação na parede norte
        pRect(ctx, roomX + 24, roomY + 14, 110, 8, '#784421', 2);
        pBox(ctx, roomX + 168, roomY + 14, 34, 22, '#3b4252', OUT, '#64748b', undefined, 2);
        // Piso em tábuas horizontais 3/4
        pRect(ctx, roomX + 6, floorY, roomW - 12, roomH - wallH - 6, '#3b2b1d', 2);
        for (let py = floorY + 14; py < roomY + roomH - 8; py += 14) {
          pRect(ctx, roomX + 6, py, roomW - 12, 2, '#241a12', 2);
        }
        // Porta sul de acesso
        pBox(ctx, W / 2 - 26, roomY + roomH - 12, 52, 16, '#3b4252', OUT, '#64748b', undefined, 2);
      }
      if (layers.furniture) {
        // Estante ao norte
        pBox(ctx, roomX + 92, floorY - 12, 92, 34, '#63402c', OUT, '#8c5a38', undefined, 2);
        // Sofá à esquerda
        pBox(ctx, roomX + 20, floorY + 26, 38, 72, '#7c342b', OUT, '#a6463a', '#4a1d17', 2);
        // Bancada + PC à direita
        pBox(ctx, roomX + roomW - 126, floorY + 24, 104, 48, '#543c2c', OUT, '#7a5840', undefined, 2);
        pBox(ctx, roomX + roomW - 64, floorY + 14, 30, 24, '#cbd5e1', OUT, '#50C8C2', undefined, 2);
      }
      if (layers.npc) {
        // Personagem posicionado via Y-Sort entre sofá e bancada
        drawDaviScaled(ctx, W / 2 - 12, floorY + 86, elapsed, false, 1, 1.85);
      }
      if (layers.lights) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(roomX + 64, floorY + 34, 4, roomX + 64, floorY + 56, 84);
        g.addColorStop(0, 'rgba(254, 243, 199, 0.25)');
        g.addColorStop(1, 'rgba(226, 154, 60, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(roomX, roomY, roomW, roomH);
        ctx.restore();
      }
    },
    codeSnippet: `// Base Modular Top-Down 3/4 (Y-Sorting + Colisão)
//Parede Norte: y = roomY .. roomY + wallH (52px)
//Piso caminhável: roomY + wallH .. roomY + roomH - 8
//Ordenar móveis e personagens por footY antes de desenhar:
const renderList = [...furnitureList, ...actors].sort((a, b) => a.footY - b.footY);
for (const entity of renderList) entity.draw(ctx);`,
    codexPrompt: `Desenhe um módulo de sala Top-Down 3/4 em código (Canvas 2D) compatível com a base modular do Estúdio:
- Parede norte visível (~52px), bordas estruturais chanfradas (#464d63), piso em blocos horizontais de 14px.
- Retornar { walkableRect, colliders[], interactables[] } além da função draw com ordenação por footY (Y-Sort).`,
    improvements: [
      'Exportar o formato de `walkableRect` e `colliders[]` diretamente compatível com `SceneBuilderLabPage`.',
      'Adicionar máscara de oclusão para paredes laterais e teto em parallax 2.5D.',
    ],
  },
];

// ============================================================================
// 3. FUNDOS & CENÁRIOS PARALLAX EM CÓDIGO (5 CAMADAS L0–L4)
// ============================================================================
export type ParallaxThemeId = 'd03_comercio' | 'd04_residencial' | 'd06_industrial';

export interface ParallaxLayerFlags {
  l0Vault: boolean;
  l1Trusses: boolean;
  l2Distant: boolean;
  l3MidProps: boolean;
  l4Sidewalk: boolean;
}

export interface BackgroundLayerRecipe {
  id: string;
  title: string;
  factor: string;
  description: string;
  codeSnippet: string;
  codexPrompt: string;
  improvements: string[];
}

export function drawSubterraneanParallaxScene(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  camX: number,
  elapsed: number,
  theme: ParallaxThemeId,
  layers: ParallaxLayerFlags,
) {
  ctx.imageSmoothingEnabled = false;
  const groundY = H - 48;
  const palette =
    theme === 'd04_residencial'
      ? { bg: '#13111c', ridge: '#1d192a', truss: '#2b2538', accent: '#f05d4e', pipe: '#783c24' }
      : theme === 'd06_industrial'
        ? { bg: '#0f1318', ridge: '#181e26', truss: '#242c38', accent: '#d97706', pipe: '#5c361c' }
        : { bg: '#110f19', ridge: '#1a1624', truss: '#262132', accent: '#E29A3C', pipe: '#8f4a1e' };

  // L0: Abóbada de Basalto (0.12x)
  pRect(ctx, 0, 0, W, groundY, '#0b0a10', 3);
  if (layers.l0Vault) {
    pRect(ctx, 0, 24, W, groundY - 24, palette.bg, 3);
    const off0 = -Math.round((camX * 0.12) % 144);
    for (let x = off0 - 144; x < W + 144; x += 72) {
      const archH = 27 + ((Math.abs(x + off0) * 13) % 21);
      pRect(ctx, x, 0, 69, archH, '#161320', 3);
      pRect(ctx, x + 12, archH, 36, 9, palette.ridge, 3);
    }
  }

  // L1: Treliças, Passarela Superior e Tubulação (0.35x)
  if (layers.l1Trusses) {
    const catY = 54;
    const off1 = -Math.round((camX * 0.35) % 180);
    for (let x = off1 - 180; x < W + 180; x += 180) {
      pRect(ctx, x, 21, 15, groundY - 21, '#181522', 3);
      pStepLine(ctx, x + 15, 24, x + 165, catY, 3, '#231e30', 3);
      pStepLine(ctx, x + 165, 24, x + 15, catY, 3, '#231e30', 3);
    }
    // Passarela metálica e tubulações horizontais
    pRect(ctx, 0, catY, W, 9, '#2b2638', 3);
    pRect(ctx, 0, catY + 9, W, 3, OUT, 3);
    pRect(ctx, 0, catY + 18, W, 6, palette.pipe, 3);
    pRect(ctx, 0, catY + 27, W, 4, '#2d3748', 3);
  }

  // L2: Silhueta Arquitetônica Distante (0.60x)
  if (layers.l2Distant) {
    const off2 = -Math.round((camX * 0.6) % 210);
    for (let i = -1; i < 8; i += 1) {
      const bx = off2 + i * 210;
      const bh = i % 2 === 0 ? 129 : 156;
      const by = groundY - bh;
      pBox(ctx, bx, by, 174, bh, '#1b1826', OUT, palette.truss, undefined, 3);
      for (let wy = by + 18; wy < groundY - 36; wy += 27) {
        for (let wx = bx + 21; wx < bx + 144; wx += 36) {
          const lit = (i + wx + wy) % 3 === 0;
          pRect(ctx, wx, wy, 18, 15, lit ? (theme === 'd04_residencial' ? '#f59e0b' : '#50C8C2') : '#100e17', 3);
        }
      }
    }
  }

  // L3: Feixes de Luz, Cabos Aéreos & Floreiras Suspensas (1.0x)
  if (layers.l3MidProps) {
    const off3 = -Math.round(camX % 260);
    for (let x = off3 - 260; x < W + 260; x += 260) {
      drawSaggingCable(ctx, x, 92, x + 260, 96, 15, '#100e14');
      // Floreira hidropônica suspensa
      pRect(ctx, x + 96, 54, 3, 27, '#475569', 3);
      pRect(ctx, x + 144, 54, 3, 27, '#475569', 3);
      pBox(ctx, x + 84, 81, 75, 15, '#2b303a', OUT, '#64748b', undefined, 3);
      pRect(ctx, x + 90, 75, 63, 6, '#4ade80', 3);
      // Cone de holofote de duto
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, 54, 0, groundY);
      g.addColorStop(0, 'rgba(254, 243, 199, 0.14)');
      g.addColorStop(1, 'rgba(226, 154, 60, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + 102, 81);
      ctx.lineTo(x + 144, 81);
      ctx.lineTo(x + 216, groundY);
      ctx.lineTo(x + 30, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // L4: Calçada, Meio-Fio, Ralos & Davi (1.0x)
  if (layers.l4Sidewalk) {
    drawSubwayFloor(ctx, W, groundY, H);
    const off4 = -Math.round(camX % 220);
    for (let x = off4 - 220; x < W + 220; x += 220) {
      drawStreetLamp(ctx, x + 80, groundY, elapsed);
      drawPlanterBox(ctx, x + 140, groundY);
    }
    drawDaviScaled(ctx, Math.round(W * 0.28), groundY + 3, elapsed, true, 1, 2);
  }
}

export const BACKGROUND_LAYER_RECIPES: BackgroundLayerRecipe[] = [
  {
    id: 'l0_l1',
    title: 'L0–L1 · Abóbada Basáltica & Treliças Superiores (0.12x–0.35x)',
    factor: '0.12x / 0.35x',
    description: 'Define o teto fechado da caverna com vigas, passarelas e tubulações contínuas — elimina totalmente qualquer sensação de céu aberto.',
    codeSnippet: `// Fator Parallax L0 (0.12x) + L1 (0.35x)
const off0 = -Math.round((camX * 0.12) % 144);
for (let x = off0 - 144; x < W + 144; x += 72) {
  pRect(ctx, x, 0, 69, 27 + ((Math.abs(x + off0) * 13) % 21), '#161320');
}
const off1 = -Math.round((camX * 0.35) % 180);
for (let x = off1 - 180; x < W + 180; x += 180) {
  pRect(ctx, x, 21, 15, groundY - 21, '#181522'); // pilar ao fundo
}`,
    codexPrompt: `Implemente as camadas L0 (abóbada de rocha basáltica) e L1 (treliças de aço e passarelas superiores) para um setor subterrâneo do UNDERMARKET:
- Sem usar imagem nem gradiente de céu; usar snap(v, 3) e repetição por módulo (% tileW) alinhada ao scroll da câmera (0.12x e 0.35x).`,
    improvements: [
      'Adicionar estalactites estruturais de concreto e dutos de vapor verticais ocasionais em L0.',
      'Permitir passagem eventual de trem elevado sobre a passarela em L1.',
    ],
  },
  {
    id: 'l2_l3_l4',
    title: 'L2–L4 · Prédios Distantes, Cabos/Estufas & Calçada (0.60x–1.0x)',
    factor: '0.60x / 1.0x',
    description: 'Cria profundidade entre os fundos das quadras, iluminações de duto, floreiras suspensas e o plano jogável com calçada e postes.',
    codeSnippet: `// L2 Edifícios de fundo (0.60x) + L3 Cabos & Feixes (1.0x)
const off2 = -Math.round((camX * 0.60) % 210);
// Desenha blocos escuros #1b1826 sem roubar atenção das fachadas frontais
// L4 Piso contínuo de blocos 3px (#24212d, meio-fio #474354, contorno #141013)`,
    codexPrompt: `Crie o compositor de camadas L2 (prédios de fundo 0.6x), L3 (cabos/estufas suspensas e holofotes de duto) e L4 (calçada em módulos de 36px) para Canvas 2D:
- Aceite camX e theme ('d03_comercio' | 'd04_residencial' | 'd06_industrial') mantendo contraste subordinado ao plano dos personagens.`,
    improvements: [
      'Adicionar silhuetas caminhando em L2 na passarela superior para dar vida à cidade.',
      'Incluir poças d\'água ocasionais na calçada refletindo a cor âmbar/ciano das placas.',
    ],
  },
];

// ============================================================================
// 4. ANIMAÇÕES & EFEITOS EM CÓDIGO (6 LABS A 60FPS)
// ============================================================================
export interface AnimationShowcaseItem {
  id: string;
  name: string;
  category: string;
  sourceRef: string;
  draw: (ctx: CanvasRenderingContext2D, W: number, H: number, elapsed: number) => void;
  codeSnippet: string;
  codexPrompt: string;
  improvements: string[];
}

export const ANIMATION_SHOWCASE_ITEMS: AnimationShowcaseItem[] = [
  {
    id: 'neon_flicker',
    name: 'Flicker Determinístico + Cone Volumétrico',
    category: 'Iluminação Subterrânea',
    sourceRef: 'BoxingArenaScene.tsx:1898 · ElevatorScene.tsx:1575',
    draw: (ctx, W, H, elapsed) => {
      pRect(ctx, 0, 0, W, H, '#120f1a', 2);
      const flick = Math.sin(elapsed * 4.5) * Math.sin(elapsed * 19.3) > -0.78;
      pBox(ctx, W / 2 - 92, 22, 184, 38, '#181422', OUT, flick ? '#f05d4e' : '#4a252a', undefined, 2);
      ctx.save();
      ctx.shadowColor = '#f05d4e';
      ctx.shadowBlur = flick ? 12 : 0;
      ctx.fillStyle = flick ? '#FEF3C7' : '#64525a';
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BAR DO TIÃO', W / 2, 46);
      ctx.restore();
      if (flick) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const cone = ctx.createLinearGradient(0, 62, 0, H);
        cone.addColorStop(0, 'rgba(240, 93, 78, 0.28)');
        cone.addColorStop(1, 'rgba(240, 93, 78, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 60, 62);
        ctx.lineTo(W / 2 + 60, 62);
        ctx.lineTo(W / 2 + 132, H);
        ctx.lineTo(W / 2 - 132, H);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      drawDaviScaled(ctx, W / 2, H - 18, elapsed, false, 1, 2.2);
    },
    codeSnippet: `// Flicker orgânico sem Math.random() piscando todo frame:
const flickOn = Math.sin(time * 4.5) * Math.sin(time * 19.3) > -0.78;
ctx.save();
ctx.globalCompositeOperation = 'lighter';
// Trapézio de luz abaixo da luminária ou letreiro
ctx.restore();`,
    codexPrompt: `Implemente iluminação intermitente diegética em Canvas 2D usando duas senoides multiplicadas para falha realista de reator + cone volumétrico com globalCompositeOperation = 'lighter'.`,
    improvements: [
      'Unificar o gerador de curva de flicker em um helper compartilhado para todos os distritos.',
      'Permitir acionar som sutil de zumbido elétrico na transição apagado→aceso.',
    ],
  },
  {
    id: 'steam_wisps',
    name: 'Vapor & Fumaça em Blocos 2px',
    category: 'Atmosfera / Cozinha',
    sourceRef: 'PlayerHomeScene.tsx:533 · engine.js (caldos)',
    draw: (ctx, W, H, elapsed) => {
      pRect(ctx, 0, 0, W, H, '#141720', 2);
      const kx = Math.round(W / 2 - 22);
      const ky = H - 56;
      pBox(ctx, kx - 18, ky + 34, 80, 12, '#2b303a', OUT, '#667085', undefined, 2);
      pRect(ctx, kx, ky + 38, 44, 4, '#ef4444', 2);
      pBox(ctx, kx + 6, ky + 10, 32, 24, '#2563eb', OUT, '#60a5fa', undefined, 2);
      pRect(ctx, kx + 38, ky + 14, 8, 8, '#3b82f6', 2);
      for (let i = 0; i < 12; i += 1) {
        const life = (elapsed * 0.65 + i * 0.14) % 1;
        const sx = snap(kx + 44 + Math.sin(life * 8 + i) * 10, 2);
        const sy = snap(ky + 12 - life * 88, 2);
        const size = life > 0.6 ? 6 : 4;
        ctx.fillStyle = `rgba(226, 232, 240, ${(0.55 * (1 - life)).toFixed(2)})`;
        ctx.fillRect(sx, sy, size, size);
      }
    },
    codeSnippet: `// Nuvens de vapor determinísticas presas à grade 2px:
for (let i = 0; i < 12; i++) {
  const life = (elapsed * 0.65 + i * 0.14) % 1;
  const sx = snap(originX + Math.sin(life * 8 + i) * 10, 2);
  const sy = snap(originY - life * 88, 2);
  ctx.fillStyle = \`rgba(226, 232, 240, \${(0.55 * (1 - life)).toFixed(2)})\`;
  ctx.fillRect(sx, sy, life > 0.6 ? 6 : 4, life > 0.6 ? 6 : 4);
}`,
    codexPrompt: `Crie efeito de vapor ou fumaça de chaminé/caldeirão/chaleira em Canvas 2D respeitando snap(v, 2) e blocos quadrados com decaimento linear de alpha.`,
    improvements: [
      'Parametrizar vento horizontal para fumaça acompanhar a corrente de ar dos túneis.',
      'Reutilizar em chaminés de barracas de comida e bueiros da rua.',
    ],
  },
  {
    id: 'weld_sparks',
    name: 'Faíscas Balísticas de Solda (Gravity)',
    category: 'Oficina & Impacto',
    sourceRef: 'ShopInteriorCanvas.tsx:440–480',
    draw: (ctx, W, H, elapsed) => {
      pRect(ctx, 0, 0, W, H, '#17131E', 2);
      const cx = Math.round(W / 2);
      const floorY = H - 34;
      pBox(ctx, cx - 80, floorY, 160, 22, '#543927', OUT, '#7a543b', undefined, 2);
      pBox(ctx, cx - 20, floorY - 18, 40, 18, '#3b4252', OUT, '#64748b', undefined, 2);
      const burstT = (elapsed * 1.15) % 1;
      const palette = ['#FFF7DE', '#FFD078', '#E29A3C', '#FF9B42'];
      if (burstT < 0.72) {
        const localT = burstT / 0.72;
        for (let i = 0; i < 18; i += 1) {
          const angle = -Math.PI * 0.12 - ((i % 9) / 8) * Math.PI * 0.76;
          const speed = 75 + (i % 4) * 32;
          const px = snap(cx + Math.cos(angle) * speed * localT, 2);
          const py = snap(floorY - 14 + Math.sin(angle) * speed * localT + 110 * localT * localT, 2);
          if (py <= floorY) {
            ctx.fillStyle = palette[i % palette.length];
            ctx.fillRect(px, py, i % 3 === 0 ? 4 : 2, 2);
          }
        }
        pEllipse(ctx, cx, floorY - 14, Math.round(14 * (1 - localT)), 8, 'rgba(255, 247, 222, 0.45)', 2);
      }
    },
    codeSnippet: `// Faíscas parabólicas com colisão no tampo da bancada (y <= floorY):
const px = snap(originX + Math.cos(angle) * speed * t, 2);
const py = snap(originY + Math.sin(angle) * speed * t + gravity * t * t, 2);`,
    codexPrompt: `Implemente rajada de faíscas balísticas para soldador ou impacto crítico de combate com gravidade, paleta quente (#FFF7DE -> #E29A3C) e snap em 2px.`,
    improvements: [
      'Adicionar quique simples na primeira colisão com o tampo da bancada.',
      'Reaproveitar helper para faíscas de trem nos trilhos.',
    ],
  },
  {
    id: 'exhaust_beacon_cable',
    name: 'Exaustor, Giroflex & Cabo Catenário',
    category: 'Mecânica de Fachada',
    sourceRef: 'engine.js:2686 · ElevatorScene.tsx:1510',
    draw: (ctx, W, H, elapsed) => {
      pRect(ctx, 0, 0, W, H, '#14121d', 3);
      // Exaustor de 2 quadros à esquerda
      pBox(ctx, 36, 48, 54, 48, '#1b1724', OUT, '#4b4557', undefined, 3);
      const exPhase = Math.floor(elapsed * 8) % 2;
      if (exPhase === 0) {
        pRect(ctx, 57, 54, 12, 36, '#635d73', 3);
        pRect(ctx, 45, 66, 36, 12, '#635d73', 3);
      } else {
        pRect(ctx, 45, 54, 15, 15, '#635d73', 3);
        pRect(ctx, 66, 75, 15, 15, '#635d73', 3);
        pRect(ctx, 66, 54, 15, 15, '#635d73', 3);
        pRect(ctx, 45, 75, 15, 15, '#635d73', 3);
      }
      // Giroflex no centro
      const gx = snap(W / 2, 3);
      const pulse = Math.abs(Math.sin(elapsed * 7));
      pBox(ctx, gx - 15, 60, 30, 24, '#b91c1c', OUT, '#fca5a5', undefined, 3);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(gx, 69, 3, gx, 69, 75);
      g.addColorStop(0, `rgba(249, 115, 22, ${(0.55 * pulse).toFixed(2)})`);
      g.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, 69, 75, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Cabo balançando
      const sway = Math.sin(elapsed * 2.5) * 6;
      drawSaggingCable(ctx, 36, 132, W - 36, 132, 18 + sway, '#3b4252');
    },
    codeSnippet: `// Alternância de pás (8 Hz) + Giroflex aditivo + Cabo em catenária
const exPhase = Math.floor(elapsed * 8) % 2;
const pulse = Math.abs(Math.sin(elapsed * 7));
drawSaggingCable(ctx, x1, y1, x2, y2, 18 + Math.sin(elapsed * 2.5) * 6, '#3b4252');`,
    codexPrompt: `Crie elementos mecânicos animados (ventoinha industrial, giroflex de segurança ou cabos pendentes ao vento do metrô) em grade 3px.`,
    improvements: [
      'Adicionar 4 ângulos de rotação nas pás de exaustores grandes para fluidez maior sem perder o estilo pixel.',
    ],
  },
  {
    id: 'dust_condensation',
    name: 'Poeira Suspensa & Gotas de Condensação',
    category: 'Micro-Atmosfera',
    sourceRef: 'PlayerHomeScene.tsx:424 · ElevatorScene.tsx:1161',
    draw: (ctx, W, H, elapsed) => {
      pRect(ctx, 0, 0, W, H, '#11141c', 2);
      pRect(ctx, 0, 12, W, 12, '#232833', 2);
      pRect(ctx, 0, H - 24, W, 24, '#1b1e26', 2);
      // Poça recebendo gota periódica
      const dropT = (elapsed * 0.9) % 1;
      const dropY = 24 + dropT * (H - 48);
      pRect(ctx, W / 2, dropY, 2, 6, '#50C8C2', 2);
      if (dropT > 0.88) {
        const ring = Math.round(((dropT - 0.88) / 0.12) * 18);
        pRect(ctx, W / 2 - ring, H - 24, ring * 2, 2, '#50C8C2', 2);
      }
      // Poeira dourada em feixe
      for (let i = 0; i < 16; i += 1) {
        const px = snap(24 + ((i * 29 + elapsed * 14) % (W - 48)), 2);
        const py = snap(36 + ((i * 19 + Math.sin(elapsed + i) * 14) % (H - 72)), 2);
        ctx.fillStyle = 'rgba(254, 243, 199, 0.52)';
        ctx.fillRect(px, py, 2, 2);
      }
    },
    codeSnippet: `// Poeira flutuante + goteira subterrânea
const dropT = (elapsed * 0.9) % 1;
const dropY = ceilingY + dropT * (puddleY - ceilingY);
pRect(ctx, x, dropY, 2, 6, '#50C8C2', 2);`,
    codexPrompt: `Implemente micro-efeitos subterrâneos sutis (poeira sob luz e gotas de condensação caindo de dutos em poças) usando blocos 2px sem poluir a leitura de gameplay.`,
    improvements: [
      'Sincronizar ondas na poça com a passagem do metrô ao fundo.',
    ],
  },
  {
    id: 'character_cycles_shake',
    name: 'Ciclos de Personagem & Shake em HiDPI',
    category: 'Personagem & Câmera',
    sourceRef: 'unifiedCharacter.ts · BoxingArenaScene.tsx:2512',
    draw: (ctx, W, H, elapsed) => {
      const m = ctx.getTransform();
      const cycle = Math.floor(elapsed / 2.2) % 3;
      const shake = cycle === 2 ? Math.sin(elapsed * 42) * 2.5 : 0;
      ctx.save();
      ctx.translate(Math.round(shake), 0);
      pRect(ctx, 0, 0, W, H, '#16131f', 2);
      pRect(ctx, 0, H - 28, W, 28, '#262132', 2);
      const prof = deriveProfileFromPlayerAppearance();
      const labels = ['SIDE_WALK', 'SIDE_RUN', 'COMBAT_JAB + SHAKE'];
      const pose = cycle === 0 ? 'side_walk' : cycle === 1 ? 'side_run' : 'combat_jab';
      drawUnifiedCharacter(ctx, prof, {
        x: Math.round(W / 2),
        footY: H - 24,
        scale: 2.4,
        pose,
        facing: 1,
        frameIndex: Math.floor(elapsed * 8) % 4,
        shadow: true,
      });
      ctx.restore();
      // Restaura escala HiDPI exata antes do HUD!
      ctx.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
      ctx.fillStyle = '#E29A3C';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`POSE: ${labels[cycle]}`, W / 2, 22);
    },
    codeSnippet: `// REGRA CRÍTICA DE SHAKE EM HIDPI:
const hiDpi = syncHiDpiCanvas(canvas, ctx, W, H);
ctx.save();
ctx.translate(shakeX, shakeY);
drawWorld(ctx);
ctx.restore();
// NUNCA usar ctx.setTransform(1,0,0,1,0,0) aqui — usar a escala HiDPI:
ctx.setTransform(hiDpi.scaleX, 0, 0, hiDpi.scaleY, 0, 0);
drawHud(ctx);`,
    codexPrompt: `Implemente animação de personagem usando drawUnifiedCharacter() combinada com tremor de impacto (screen shake) preservando a matriz HiDPI de syncHiDpiCanvas antes do HUD.`,
    improvements: [
      'Adicionar trail curto de impacto nos golpes `combat_hook` e `combat_jab` dentro do próprio renderizador.',
    ],
  },
];

// ============================================================================
// 5. SPRITES, PROPS & OBJETOS EM CÓDIGO
// ============================================================================
export interface SpriteShowcaseItem {
  id: string;
  name: string;
  gridLabel: string;
  sourceRef: string;
  draw: (ctx: CanvasRenderingContext2D, W: number, H: number, elapsed: number, showGrid: boolean) => void;
  codeSnippet: string;
  codexPrompt: string;
  improvements: string[];
}

let cachedMonument: { canvas: HTMLCanvasElement; width: number; height: number } | null = null;
function getCachedMonument() {
  if (!cachedMonument) {
    cachedMonument = createWorkersMonumentSprite();
  }
  return cachedMonument;
}

export const SPRITE_SHOWCASE_ITEMS: SpriteShowcaseItem[] = [
  {
    id: 'props_rua_3px',
    name: 'Props Urbanos de Rua (Grade 3px)',
    gridLabel: 'Grade 3px · Escala Rua',
    sourceRef: 'src/engine/engine.js:520–758',
    draw: (ctx, W, H, elapsed, showGrid) => {
      const groundY = H - 36;
      pRect(ctx, 0, 0, W, groundY, '#14111c', 3);
      drawSubwayFloor(ctx, W, groundY, H);
      drawVendingMachine(ctx, 36, groundY, '#50C8C2');
      drawParkBench(ctx, 102, groundY);
      drawPlanterBox(ctx, 192, groundY);
      drawOilDrum(ctx, 276, groundY - 27, '#4c382c', '#f29544');
      drawCrate(ctx, 318, groundY - 21);
      drawStool(ctx, 369, groundY);
      drawStreetLamp(ctx, 432, groundY, elapsed);
      ctx.fillStyle = '#93a1b8';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MÁQUINA', 51, 26);
      ctx.fillText('BANCO', 129, 26);
      ctx.fillText('CANTEIRO', 216, 26);
      ctx.fillText('TAMBOR/CAIXA', 312, 26);
      ctx.fillText('POSTE', 432, 26);
      if (showGrid) drawOverlayGrid(ctx, W, H, 12);
    },
    codeSnippet: `// Kit de props modulares em 3px (mesma silhueta do D03):
drawVendingMachine(ctx, x, groundY, '#50C8C2');
drawParkBench(ctx, x, groundY);
drawPlanterBox(ctx, x, groundY);
drawOilDrum(ctx, x, groundY - 27, '#4c382c', '#f29544');
drawCrate(ctx, x, groundY - 21);`,
    codexPrompt: `Crie novos props de rua subterrânea (lixeira metálica, orelhão/terminal público, carrinho de mão ou cavalete de obra) na mesma grade 3px, contorno #141013 e altura proporcional a bancos (24px) e máquinas (54px).`,
    improvements: [
      'Mover `drawVendingMachine`, `drawParkBench`, `drawOilDrum` e `drawCrate` de `engine.js` para módulo TypeScript compartilhado entre D03 e D04.',
    ],
  },
  {
    id: 'props_interior_2px',
    name: 'Props de Interior & Bancada (Grade 2px)',
    gridLabel: 'Grade 2px · Escala Bancada',
    sourceRef: 'ShopInteriorCanvas.tsx · PlayerHomeScene.tsx',
    draw: (ctx, W, H, elapsed, showGrid) => {
      const tableY = H - 46;
      pRect(ctx, 0, 0, W, tableY, '#1b1724', 2);
      pBox(ctx, 18, tableY, W - 36, 36, '#543927', OUT, '#7a543b', '#2e1d13', 2);
      // Monitor CRT
      pBox(ctx, 36, tableY - 46, 54, 42, '#2b303a', OUT, '#525b70', undefined, 2);
      pRect(ctx, 42, tableY - 40, 42, 28, '#0c2428', 2);
      pRect(ctx, 46, tableY - 34, 28, 4, '#50C8C2', 2);
      pRect(ctx, 46, tableY - 26, 18, 4, '#E29A3C', 2);
      // Rádio valvulado
      pBox(ctx, 126, tableY - 32, 54, 30, '#543d2b', OUT, '#73533a', undefined, 2);
      pRect(ctx, 132, tableY - 26, 20, 18, '#2b2018', 2);
      pRect(ctx, 156, tableY - 26, 18, 8, '#34d399', 2);
      // Caneca com vapor + Soldador + Prancheta
      pBox(ctx, 212, tableY - 18, 16, 16, '#EDE6DA', OUT, undefined, undefined, 2);
      pRect(ctx, 228, tableY - 14, 4, 8, '#EDE6DA', 2);
      pRect(ctx, 218, tableY - 26 - Math.round((elapsed * 12) % 10), 2, 4, 'rgba(255,255,255,0.45)', 2);
      pBox(ctx, 262, tableY - 22, 42, 20, '#334155', OUT, '#64748b', undefined, 2);
      pRect(ctx, 270, tableY - 14, 16, 6, '#f59e0b', 2);
      pBox(ctx, 336, tableY - 12, 52, 10, '#8c6244', OUT, '#dfd3b8', undefined, 2);
      pRect(ctx, 354, tableY - 16, 16, 6, '#94a3b8', 2);
      if (showGrid) drawOverlayGrid(ctx, W, H, 8);
    },
    codeSnippet: `// Props de interior desenhados com pBox(..., grid = 2)
// Monitor CRT: 54x42px com tela #0c2428 e texto/barras #50C8C2
// Rádio Valvulado: 54x30px madeira #543d2b e dial #34d399`,
    codexPrompt: `Crie sprites procedurais de props de bancada/mesa (osciloscópio, balança digital, garrafa térmica, caixa de ferramentas aberta) em grade 2px com contorno #141013.`,
    improvements: [
      'Criar renders de preview ao vivo em código para o catálogo de ferramentas e peças da bancada.',
    ],
  },
  {
    id: 'monumento_procedural_116x92',
    name: 'Monumento Procedural 116×92 (Sprite Offscreen)',
    gridLabel: 'Canvas Offscreen 1× -> 2× Nítido',
    sourceRef: 'src/engine/monumentSprite.js',
    draw: (ctx, W, H, _elapsed, showGrid) => {
      const groundY = H - 24;
      pRect(ctx, 0, 0, W, groundY, '#14111c', 2);
      drawSubwayFloor(ctx, W, groundY, H);
      const mon = getCachedMonument();
      const monW = mon.width * 2;
      const monH = mon.height * 2;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(mon.canvas, Math.round((W - monW) / 2), groundY - monH, monW, monH);
      if (showGrid) drawOverlayGrid(ctx, W, H, 8);
    },
    codeSnippet: `// Padrão Offscreen Buffer para sprites complexos:
// 1. Cria canvas 1x (116x92), desenha em pixels inteiros 1x com contorno #141013 e 5 tons
// 2. Cacheia uma vez na inicialização e blita 2x no mundo com imageSmoothingEnabled = false`,
    codexPrompt: `Crie um sprite complexo (estátua, máquina industrial, balcão detalhado ou placa emblemática) usando buffer offscreen 1x (ex: 96x80) com 4-5 tons por material, contorno #141013 e drawImage 2x sem smoothing.`,
    improvements: [
      'Permitir variação de pátina e chama animada como camada separada sobre o bronze do monumento.',
    ],
  },
];

function drawOverlayGrid(ctx: CanvasRenderingContext2D, W: number, H: number, step: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(80, 200, 194, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
}
