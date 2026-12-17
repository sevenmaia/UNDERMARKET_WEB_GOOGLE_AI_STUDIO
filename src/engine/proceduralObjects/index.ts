import { PALETTE as P } from './palette.js';
import {
  OBJECT_DEFS as VEHICLE_SOURCE_DEFS,
  createObjectArt as createVehicleArt,
  type ObjectCanvasState,
  type ObjectSourceDef,
} from './vehiclesObjects.js';
import {
  OBJECT_DEFS as WEAPON_SOURCE_DEFS,
  createObjectArt as createWeaponArt,
} from './weaponsObjects.js';
import {
  COMBAT_STATS,
  EFFECT_LABELS,
  attackEndMs,
  attackFrame,
  damageEvents,
  drawAttackFrame,
  getCombatStats,
  totalDamage,
  type WeaponCombatStat,
  type WeaponsArtAdapter,
} from './weaponsCombat.js';

export {
  COMBAT_STATS,
  EFFECT_LABELS,
  attackEndMs,
  attackFrame,
  damageEvents,
  drawAttackFrame,
  getCombatStats,
  totalDamage,
};
export type { WeaponCombatStat, WeaponsArtAdapter };

export type ObjectView = 'side-right' | 'side-left' | 'front' | 'rear';
export type ObjectSourceKind = 'vehicle' | 'weapon';

export interface ProceduralObjectDef {
  id: string;
  name: string;
  category: string;
  w: number;
  h: number;
  frontW?: number;
  views: ObjectView[];
  source: ObjectSourceKind;
  description: string;
}

export interface ProceduralWeaponDef extends ProceduralObjectDef {
  source: 'weapon';
  combat: WeaponCombatStat;
  totalDamage: number;
  effectLabel: string;
  attackEndMs: number;
}

export interface PreparedObjectEntry {
  id: string;
  source: ObjectSourceKind;
  view: ObjectView;
  w: number;
  h: number;
  canvas: HTMLCanvasElement;
  def: ProceduralObjectDef;
  motionSlots: Array<Record<string, unknown>>;
  lightSlots: Array<{ x: number; y: number; w: number; h: number; color: string }>;
  mountSlots: Array<Record<string, unknown>>;
  signRects: Array<{ id: string; x: number; y: number; w: number; h: number; defaultText: string; textColor: string }>;
  doorRects: Array<Record<string, unknown>>;
  decalSlots: Array<Record<string, unknown>>;
}

export interface DrawProceduralObjectOptions {
  view?: ObjectView;
  scale?: number;
  lights?: boolean;
  time?: number;
  animate?: boolean;
  moving?: boolean;
  showSigns?: boolean;
  signTexts?: Record<string, string>;
}

const REPLACED_WEAPON_IDS = new Set([
  'arma_curta_ficticia',
  'arma_longa_ficticia',
  'bastao_industrial',
]);

function toDef(d: ObjectSourceDef, source: ObjectSourceKind): ProceduralObjectDef {
  const views: ObjectView[] = d.frontW
    ? ['side-right', 'side-left', 'front', 'rear']
    : ['side-right', 'side-left'];
  return {
    id: d.id,
    name: d.name,
    category: d.category,
    w: d.w,
    h: d.h,
    frontW: d.frontW,
    views,
    source,
    description: d.description ?? `${d.category} procedural 1× → 2×.`,
  };
}

export const VEHICLES_CATALOG: readonly ProceduralObjectDef[] = VEHICLE_SOURCE_DEFS
  .filter((d) => !REPLACED_WEAPON_IDS.has(d.id))
  .map((d) => toDef(d, 'vehicle'));

export const WEAPONS_CATALOG: readonly ProceduralWeaponDef[] = WEAPON_SOURCE_DEFS.map((d) => {
  const combat = getCombatStats(d.id);
  return {
    ...toDef(d, 'weapon'),
    source: 'weapon' as const,
    combat,
    totalDamage: totalDamage(d.id),
    effectLabel: EFFECT_LABELS[combat.effect] ?? combat.effect,
    attackEndMs: attackEndMs(d.id),
  };
});

const VEHICLE_DEF_MAP = new Map<string, { def: ProceduralObjectDef; fn: string }>(
  VEHICLE_SOURCE_DEFS
    .filter((d) => !REPLACED_WEAPON_IDS.has(d.id))
    .map((d) => [d.id, { def: toDef(d, 'vehicle'), fn: d.fn }]),
);

const WEAPON_DEF_MAP = new Map<string, { def: ProceduralObjectDef; fn: string }>(
  WEAPON_SOURCE_DEFS.map((d) => [d.id, { def: toDef(d, 'weapon'), fn: d.fn }]),
);

const objectCache = new Map<string, PreparedObjectEntry>();

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function mirrorSlots<T extends Record<string, unknown>>(arr: T[], w: number): T[] {
  return arr.map((slot) => {
    const sx = typeof slot.x === 'number' ? slot.x : 0;
    const sw = typeof slot.w === 'number' ? slot.w : 0;
    const next: Record<string, unknown> = {
      ...slot,
      x: w - sx - sw,
    };
    if (typeof slot.cx === 'number') {
      next.cx = w - 1 - slot.cx;
    }
    if (slot.anchor && typeof slot.anchor === 'object') {
      const anch = slot.anchor as { x: number; y: number };
      next.anchor = { ...anch, x: w - anch.x };
    }
    return next as T;
  });
}

export function prepareProceduralObject(
  source: ObjectSourceKind,
  id: string,
  { view = 'side-right', lights = true }: { view?: ObjectView; lights?: boolean } = {},
): PreparedObjectEntry {
  const map = source === 'vehicle' ? VEHICLE_DEF_MAP : WEAPON_DEF_MAP;
  const reg = map.get(id);
  if (!reg) {
    throw new Error(`Objeto ${source} inválido: ${id}`);
  }
  const safeView: ObjectView = reg.def.views.includes(view) ? view : 'side-right';
  const cacheKey = `${source}:${id}:${safeView}:${lights ? 1 : 0}`;
  const cached = objectCache.get(cacheKey);
  if (cached) return cached;

  const w = safeView === 'front' || safeView === 'rear' ? (reg.def.frontW ?? reg.def.w) : reg.def.w;
  const h = reg.def.h;
  const canvas = makeCanvas(w, h);
  const g = canvas.getContext('2d');
  if (!g) {
    throw new Error(`Contexto 2D indisponível para ${id}`);
  }
  g.imageSmoothingEnabled = false;

  const state: ObjectCanvasState = {
    lights,
    motionSlots: [],
    lightSlots: [],
    mountSlots: [],
    signRects: [],
    doorRects: [],
    decalSlots: [],
  };

  if (safeView === 'side-left') {
    const rightEntry = prepareProceduralObject(source, id, { view: 'side-right', lights });
    g.save();
    g.translate(w, 0);
    g.scale(-1, 1);
    g.drawImage(rightEntry.canvas, 0, 0);
    g.restore();
    state.motionSlots = mirrorSlots(rightEntry.motionSlots, w);
    state.lightSlots = mirrorSlots(rightEntry.lightSlots, w);
    state.mountSlots = mirrorSlots(rightEntry.mountSlots, w);
    state.signRects = mirrorSlots(rightEntry.signRects, w);
    state.doorRects = mirrorSlots(rightEntry.doorRects, w);
    state.decalSlots = mirrorSlots(rightEntry.decalSlots, w);
  } else {
    const art = source === 'vehicle' ? createVehicleArt(g, state) : createWeaponArt(g, state);
    if (art[reg.fn]) {
      art[reg.fn](safeView);
    }
  }

  const entry: PreparedObjectEntry = {
    id,
    source,
    view: safeView,
    w,
    h,
    canvas,
    def: reg.def,
    motionSlots: state.motionSlots,
    lightSlots: state.lightSlots,
    mountSlots: state.mountSlots,
    signRects: state.signRects,
    doorRects: state.doorRects,
    decalSlots: state.decalSlots,
  };

  objectCache.set(cacheKey, entry);
  return entry;
}

export function drawProceduralObject(
  ctx: CanvasRenderingContext2D,
  source: ObjectSourceKind,
  id: string,
  x: number,
  groundY: number,
  {
    view = 'side-right',
    scale = 2,
    lights = true,
    time = 0,
    animate = true,
    moving = true,
    showSigns = true,
    signTexts = {},
  }: DrawProceduralObjectOptions = {},
): PreparedObjectEntry {
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error('Escala deve ser positiva.');
  }

  const e = prepareProceduralObject(source, id, { view, lights });
  const topY = groundY - e.h;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    e.canvas,
    Math.round(x * scale),
    Math.round(topY * scale),
    Math.round(e.w * scale),
    Math.round(e.h * scale),
  );

  const X = (a: number) => Math.round((x + a) * scale);
  const Y = (b: number) => Math.round((topY + b) * scale);
  const S = (v: number) => Math.max(1, Math.round(v * scale));
  const rr = (a: number, b: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(X(a), Y(b), S(w), S(h));
  };
  const t = animate ? time : 0;

  ctx.beginPath();
  ctx.rect(X(0), Y(0), Math.round(e.w * scale), Math.round(e.h * scale));
  ctx.clip();

  for (const s of e.motionSlots) {
    const sx = Number(s.x ?? 0);
    const sy = Number(s.y ?? 0);
    const sw = Number(s.w ?? 0);
    const sh = Number(s.h ?? 0);
    const speed = Number(s.speed ?? 1);
    const kind = String(s.kind ?? '');

    ctx.save();
    ctx.beginPath();
    ctx.rect(X(sx), Y(sy), Math.round(sw * scale), Math.round(sh * scale));
    ctx.clip();

    const phase = t * speed * (e.view === 'side-left' ? -1 : 1);
    if (kind === 'wheelHub') {
      const a = moving ? phase * 5 : 0;
      const cx = Number(s.cx ?? 0);
      const cy = Number(s.cy ?? 0);
      const r = Math.max(1, Number(s.r ?? 2) - 1);
      for (let i = 0; i < 3; i++) {
        const angle = a + (i * 2 * Math.PI) / 3;
        rr(cx + Math.round(Math.cos(angle) * r), cy + Math.round(Math.sin(angle) * r), 1, 1, P.steel[1]);
      }
    } else if (kind === 'tread') {
      const shift = moving ? ((Math.floor(phase * 12) % 6) + 6) % 6 : 0;
      if (s.vertical) {
        for (let j = shift; j < sh; j += 6) rr(sx, sy + j, sw, 2, P.bluePanel[1]);
      } else {
        for (let j = shift; j < sw; j += 6) rr(sx + j, sy, 2, sh, P.bluePanel[1]);
      }
    } else if (kind === 'drillStripe') {
      const shift = moving ? ((Math.floor(phase * 10) % 6) + 6) % 6 : 0;
      if (s.vertical) {
        for (let j = shift; j < sh; j += 6) rr(sx, sy + j, sw, 2, P.steel[1]);
      } else {
        for (let j = shift; j < sw; j += 6) rr(sx + j, sy, 2, sh, P.steel[1]);
      }
    } else if (kind === 'shieldSpin') {
      const a = moving ? phase * 3 : 0;
      const cx = Number(s.cx ?? 0);
      const cy = Number(s.cy ?? 0);
      const r = Number(s.r ?? 4);
      for (let i = 0; i < 6; i++) {
        const theta = a + (i * Math.PI) / 3;
        rr(cx + Math.round(Math.cos(theta) * r) - 1, cy + Math.round(Math.sin(theta) * r) - 1, 3, 3, P.bronze[2]);
      }
    } else if (kind === 'terminalBlink' && lights) {
      ctx.globalAlpha = 0.3 + 0.2 * Math.sin(t * 4);
      rr(sx, sy, sw, sh, typeof s.color === 'string' ? s.color : P.cyan[0]);
    }
    ctx.restore();
  }

  if (lights) {
    for (const l of e.lightSlots) {
      ctx.save();
      ctx.globalAlpha = 0.12 + 0.04 * Math.sin(t * 4 + l.x);
      rr(l.x, l.y, l.w, l.h, l.color);
      ctx.restore();
    }
  }

  if (showSigns) {
    for (const s of e.signRects) {
      const hasCustom = Object.prototype.hasOwnProperty.call(signTexts, s.id);
      const text = hasCustom ? signTexts[s.id] : s.defaultText;
      if (!text) continue;
      const rectX = (x + s.x) * scale;
      const rectY = (topY + s.y) * scale;
      const rectW = s.w * scale;
      const rectH = s.h * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rectX, rectY, rectW, rectH);
      ctx.clip();
      let size = Math.max(8, Math.floor(rectH * 0.78));
      ctx.font = `bold ${size}px "JetBrains Mono", monospace`;
      const measured = ctx.measureText(String(text)).width;
      if (measured > rectW - 2 && measured > 0) {
        size = Math.max(7, Math.floor((size * Math.max(2, rectW - 2)) / measured));
        ctx.font = `bold ${size}px "JetBrains Mono", monospace`;
      }
      ctx.fillStyle = s.textColor || P.amber[2];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(text), rectX + rectW / 2, rectY + rectH / 2, Math.max(4, rectW - 2));
      ctx.restore();
    }
  }

  ctx.restore();
  return e;
}

export const WEAPONS_COMBAT_ADAPTER: WeaponsArtAdapter = {
  prepareAsset: (id, opts) =>
    prepareProceduralObject('weapon', id, {
      view: (opts?.view as ObjectView | undefined) ?? 'side-right',
      lights: opts?.lights ?? true,
    }),
  drawAsset: (g, id, x, groundY, opts) =>
    drawProceduralObject(g, 'weapon', id, x, groundY, opts as DrawProceduralObjectOptions),
};
