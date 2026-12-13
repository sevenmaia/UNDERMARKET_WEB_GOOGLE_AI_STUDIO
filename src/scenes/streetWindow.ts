import { getCachedSpriteImage } from '../data/itemSprites';
import { glow } from './shopLights';

// Vista interna da galeria, recortada pelo batente da porta.
export function streetWindow(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, light: number) {
  ctx.save();
  ctx.translate(x + 8, y + 8);
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  rect(-2, -2, 65, 59, '#151018');
  rect(-1, -1, 63, 57, '#94613d');
  ctx.beginPath();
  ctx.rect(0, 0, 61, 55);
  ctx.clip();
  rect(0, 0, 61, 55, '#151928');
  const facade = getCachedSpriteImage('/sprites/fachadas/servico_publico.png');
  if (facade) {
    const height = 57;
    const width = Math.round(height * facade.naturalWidth / facade.naturalHeight);
    ctx.drawImage(facade, -4, -12, width, height);
  }
  rect(0, 0, 61, 45, '#132234ae');
  rect(0, 45, 61, 10, '#334155');
  rect(0, 46, 61, 1, '#52606c');
  rect(0, 0, 61, 4, '#0e1320');
  rect(0, 4, 61, 1, '#765035');
  rect(47, 0, 3, 45, '#191923');
  rect(45, 10, 7, 7, '#17131e');
  if (light) {
    ctx.save();
    ctx.globalAlpha = light;
    rect(46, 11, 5, 5, '#ffe39e');
    glow(ctx, 48, 14, 17, 0.88);
    glow(ctx, 22, 32, 30, 0.62);
    rect(18, 48, 10, 1, '#b17744');
    rect(21, 50, 5, 1, '#8d623c');
    ctx.restore();
  }
  // Dois planos com ritmos diferentes. O pé de apoio fica parado durante a passada.
  function walker(period: number, phase: number, direction: number, scale: number, coat: string) {
    const progress = ((t + phase) % period) / period;
    const distance = progress * 132;
    if (distance > 90) return;
    const step = distance / (3.6 * scale);
    const swing = Math.sin(step);
    ctx.save();
    ctx.translate(direction > 0 ? distance - 14 : 75 - distance, 46 + scale * 7);
    ctx.scale(scale * direction, scale);
    ctx.fillStyle = '#08091488';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = coat;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const foot = swing * 7 * side;
      const lift = Math.max(0, Math.cos(step) * side) * 3;
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.lineTo(foot * 0.5 + lift, -9);
      ctx.lineTo(foot, -2 - lift);
      ctx.lineTo(foot + 2, -2 - lift);
      ctx.stroke();
    }
    ctx.translate(0, Math.abs(swing));
    rect(-5, -33, 10, 18, coat);
    rect(-6, -22, 12, 7, coat);
    rect(-2, -36, 5, 5, coat);
    rect(-4, -43, 8, 8, coat);
    rect(-3, -44, 6, 2, coat);
    rect(3, -40, 2, 2, coat);
    if (direction > 0) rect(-8, -29, 5, 11, coat);
    else rect(-5, -42, 11, 2, coat);
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(-swing * 6, -18);
    ctx.stroke();
    ctx.restore();
  }
  walker(8.7, 0.9, -1, 0.72, '#202332');
  walker(6.8, 2.1, 1, 1.04, '#0d0e18');
  rect(0, 0, 61, 55, 'rgba(7,15,29,' + (1 - light) * 0.63 + ')');
  rect(0, 0, 61, 55, '#7098b314');
  ctx.fillStyle = '#d6efff12';
  ctx.beginPath();
  ctx.moveTo(15, 0); ctx.lineTo(24, 0); ctx.lineTo(3, 55); ctx.lineTo(-6, 55);
  ctx.fill();
  ctx.restore();
}
