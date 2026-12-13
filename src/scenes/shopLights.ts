import { getCachedSpriteImage } from '../data/itemSprites';

export type ShopPower = 'normal' | 'falha' | 'apagao';

export function lampLevel(mode: ShopPower, time: number, offset = 0) {
  if (mode === 'apagao') return 0;
  if (mode === 'normal') return 1;
  // Queda gradual com recuperação defasada por circuito.
  const phase = (time + offset) % 5;
  return Math.max(0, Math.min(1, (Math.abs(phase - 2) - 0.48) * 2.4));
}

export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, level: number) {
  if (!level) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, 'rgba(255,174,54,0.92)');
  light.addColorStop(0.42, 'rgba(250,130,20,0.45)');
  light.addColorStop(1, 'rgba(226,100,6,0)');
  ctx.globalAlpha = level;
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function pendant(ctx: CanvasRenderingContext2D, x: number, y: number, level: number) {
  glow(ctx, x, y + 15, 60, level);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#141013';
  ctx.fillRect(-2, -y, 4, y);
  ctx.fillStyle = '#986443';
  ctx.fillRect(-1, -y, 1, y);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#141013';
  ctx.beginPath();
  ctx.roundRect(-10, -3, 20, 11, 5);
  ctx.fillStyle = '#434049';
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = level;
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(-10,-3,20,11);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(-6,-2,12,8);
  ctx.restore();
  for (const dx of [-6, 0, 6]) ctx.fillRect(dx - 0.5, -3, 1, 11);
  ctx.fillStyle = '#261914';
  ctx.fillRect(-10, 3, 20, 1);
  ctx.fillRect(-12, -4, 24, 2);
  ctx.fillRect(-9, -7, 18, 3);
  ctx.fillRect(-5, -9, 10, 2);
  ctx.fillStyle = '#9A6334';
  ctx.fillRect(-8, -6, 16, 2);
  ctx.fillStyle = '#DCA763';
  ctx.fillRect(-6, -6, 5, 1);
  ctx.restore();
  glow(ctx, x, y, 17, level * 0.6);
}

export function frameRects(x: number, y: number, space: number) {
  const ratio = 603 / 383;
  const h = Math.min(32, Math.floor((space - 6) / ratio));
  const w = Math.round(h * ratio);
  const width = Math.min(20, Math.floor((space - 7) / 2));
  const height = Math.round(width * 1.32);
  return [
    { x: x - w / 2, y, w, h },
    ...[-width - 2, 2].map(dx => ({ x: x + dx, y: y + h + 5, w: width, h: height })),
  ];
}

export function familyWall(ctx: CanvasRenderingContext2D, x: number, y: number, space: number, certificates: number) {
  const img = getCachedSpriteImage('/sprites/box07/familia.png');
  if (!img) return;
  const [{h,w}, {w: width, h: height}] = frameRects(x, y, space);
  if (h < 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#100D13aa';
  ctx.fillRect(-w / 2 + 1, 2, w, h);
  ctx.drawImage(img, -w / 2, 0, w, h);
  // Dois suportes independentes para documentos em formato retrato.
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.translate(i ? 2 : -width - 2, h + 5);
    ctx.fillStyle = '#180F13';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#966034';
    ctx.fillRect(1, 1, width - 2, height - 2);
    ctx.fillStyle = '#342724';
    ctx.fillRect(2, 2, width - 4, height - 4);
    if (i < certificates) {
      ctx.fillStyle = '#E8D7B6';
      ctx.fillRect(2, 2, width - 4, height - 4);
      ctx.fillStyle = '#785238';
      for (let j = 0; j < 4; j++) ctx.fillRect(4, 5 + j * 2, width - 8, 0.7);
      ctx.fillStyle = i ? '#286469' : '#A84742';
      ctx.fillRect(width - 7, height - 7, 3, 3);
    } else {
      ctx.fillStyle = '#B88650';
      ctx.fillRect(width / 2 - 2, 2, 4, 2);
    }
    ctx.restore();
  }
  ctx.restore();
}
