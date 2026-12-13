import { getCachedSpriteImage } from '../data/itemSprites';
import type { ToolState } from '../data/types';

type Asset = keyof ToolState | 'monitor' | 'radio' | 'caneca' | 'bandeja' | 'prancheta';

export function deskRenderer(ctx: CanvasRenderingContext2D) {
  function surfaceDetails(x: number, y: number, w: number, h: number, matX: number, matW: number) {
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#2B1716';
    for (let row = 0; row < 3; row++) {
      const yy = y + 18 + row * Math.max(20, Math.floor((h - 32) / 3));
      for (let seam = x + 18 + (row % 2) * 31; seam < w - 12; seam += 74) {
        if (seam > matX - 8 && seam < matX + matW + 8) continue;
        ctx.fillRect(seam, yy, 9 + (row % 3) * 4, 1);
      }
    }
    ctx.fillStyle = '#C17A3B';
    for (const px of [x + 26, x + 48, w - 31, w - 17]) {
      ctx.fillRect(px, y + 7, 2, 2);
      ctx.fillRect(px, y + h - 8, 2, 2);
    }
    ctx.fillStyle = '#6C3F2A';
    ctx.fillRect(Math.max(x + 12, matX - 34), y + 11, 16, 1);
    ctx.fillRect(Math.min(w - 28, matX + matW + 14), y + h - 22, 12, 1);
    ctx.restore();
  }

  function place(name: Asset, center: number, bottom: number, height: number) {
    const img = getCachedSpriteImage('/sprites/box07/mesa/' + name + '.png');
    if (!img) return false;
    const width = Math.round(height * (img.naturalWidth / img.naturalHeight));
    ctx.save();
    ctx.fillStyle = '#180e17a8';
    ctx.beginPath();
    ctx.ellipse(center + 1, bottom, width * 0.51, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, center - width / 2, bottom - height, width, height);
    ctx.restore();
    return true;
  }

  function monitor(x: number, y: number, t: number, off: boolean) {
    if (!place('monitor', x + 41, y + 74, 74) || off) return;
    ctx.save();
    ctx.translate(x + 5, y + 4);
    const bg = ctx.createLinearGradient(0, 0, 72, 40);
    bg.addColorStop(0, '#15313e');
    bg.addColorStop(1, '#091321');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 72, 40);
    ctx.fillStyle = '#234654';
    ctx.fillRect(1, 1, 70, 5);
    ctx.fillStyle = '#80e5db';
    ctx.fillRect(3, 3, 11, 1);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#72b9ae','#e4a348','#b75543'][i];
      ctx.fillRect(60 + 4*i, 3, 2, 1);
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i === 1 ? '#53c7c0' : '#39636d';
      ctx.fillRect(3, 9 + 5*i, 11 - i%3 * 2, 2);
    }
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = '#1a3945';
      ctx.fillRect(18, 9 + i*13, 27, 11);
      ctx.fillStyle = i ? '#e8a240' : '#5edbd2';
      ctx.fillRect(20, 11 + i*13, 9, 1);
      for (let j = 0; j < 11; j++) {
        const h = 3 + Math.sin(t * 2 + j * 0.78 + i) * 2;
        ctx.fillRect(20 + j*2, 18 + i*13 - h, 1.4, h);
      }
    }
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#20414c';
      ctx.fillRect(48, 10 + 6*i, 20, 3);
      ctx.fillStyle = i === 3 ? '#e29a3c' : '#50bcb7';
      ctx.fillRect(48, 10 + 6*i, 14 - i*2 + 3*Math.sin(t*2+i), 2);
    }
    ctx.fillStyle = '#6adbd0';
    ctx.fillRect(3, 36, 5, 1);
    if (Math.sin(t*7) > 0) ctx.fillRect(10, 35, 1, 2);
    ctx.fillStyle = '#adfffd0d';
    ctx.fillRect(0, (t * 11) % 38, 72, 2);
    ctx.restore();
  }

  function radio(x: number, y: number, t: number, on: boolean, news: boolean) {
    if (!place('radio', x + 22, y + 26, 31) || !on) return;
    ctx.save();
    ctx.translate(x + 23, y + 9);
    ctx.fillStyle = news ? '#4a260b' : '#0c383c';
    ctx.fillRect(0, 0, 12, 5);
    for (let i = 0; i < 9; i++) {
      const h = 2.4 + Math.sin(t*9 + i*1.4)*1.6;
      ctx.fillStyle = news || i > 6 ? '#ffb84d' : '#72f1df';
      ctx.fillRect(1 + i*1.15, 4.6-h, 0.8, h);
    }
    ctx.fillStyle = '#98d763';
    ctx.fillRect(4, 6, 1, 1);
    for (let i = 0; i < 2; i++) {
      const rise = (t * 4 + i * 4) % 8;
      ctx.globalAlpha = 1 - rise/9;
      ctx.fillStyle = news || i ? '#ffbd55' : '#7cf2ee';
      ctx.fillRect(-16 + i*6, -10-rise, 1.5, 3);
      ctx.fillRect(-16 + i*6, -10-rise, 3, 1);
    }
    ctx.restore();
  }

  function mug(x: number, y: number, t: number, full: boolean, metro: boolean) {
    if (!place('caneca', x + 9, y + 18, 19)) return;
    ctx.save();
    ctx.translate(x + 6, y + 2.5);
    if (!full) {
      ctx.fillStyle = '#a7774c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 1.5, 0, 0, Math.PI*2);
      ctx.fill();
    } else {
      if (metro) {
        ctx.fillStyle = '#e1ad70';
        ctx.fillRect(Math.sin(t*22)*2 - 1, 0, 3, 0.5);
      }
      for (let i = 0; i < 2; i++) {
        const rise = (t * 7 + i * 6) % 12;
        ctx.strokeStyle = 'rgba(255,241,207,' + (0.7 - rise / 18) + ')';
        ctx.beginPath();
        for (let k = 0; k < 7; k++) ctx.lineTo(i * 3 - 2 + Math.sin(t*3+k*0.7), -rise-k);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  return { place, monitor, radio, mug, surfaceDetails };
}
