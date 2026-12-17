import { PALETTE } from './palette.js';
import { createCore, type ProceduralCoreState, type ProceduralMotionKind } from './core.js';
import { LOT1_DEFS, createLot1Architecture, type PackBuildingSourceDef } from './lot1Buildings.js';
import { LOT2_DEFS, createLot2Architecture, type Lot2BuildingSourceDef } from './lot2Buildings.js';
import { LOT3_DEFS, createLot3Architecture } from './lot3Buildings.js';
import { LOT4A_DEFS, createLot4AArchitecture } from './lot4aBuildings.js';
import { LOT4B_DEFS, createLot4BArchitecture } from './lot4bBuildings.js';
import { LOT6_DEFS, createLot6Architecture } from './lot6Buildings.js';
import { PRODUCTIVE_DEFS, createProductiveArchitecture } from './productiveBuildings.js';
import { HOUSING_DEFS, createHousingArchitecture } from './housingBuildings.js';
import { FAVELA_DEFS, createFavelaArchitecture } from './favelaBuildings.js';
import { INFRA_DEFS, createInfraArchitecture } from './infraBuildings.js';
import { CIRCULATION_DEFS, createCirculationArchitecture } from './circulationBuildings.js';
import { RAIL_DEFS, createRailArchitecture } from './railBuildings.js';
import { SURFACE_DEFS, createSurfaceArchitecture } from './surfaceBuildings.js';
import { createArchitecture } from './v2Architecture.js';

export { PALETTE };

export type ProceduralBuildingLot =
  | 'superficie'
  | 'lote1'
  | 'lote2'
  | 'lote3'
  | 'lote4a'
  | 'lote4b'
  | 'lote6'
  | 'produtiva'
  | 'habitacoes'
  | 'favela'
  | 'infra'
  | 'circulacao'
  | 'ferrovias'
  | 'v2';

export type ProceduralDistrict = 'D01' | 'D02' | 'D03' | 'D04' | 'D05' | 'D06' | 'D07' | 'SUP';

export interface BuildingSignRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  defaultText: string;
  textColor: string;
}

export interface BuildingDoorRect {
  id?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: string;
}

export interface BuildingLightSlot {
  x: number;
  y: number;
  r: number;
  alpha: number;
  color?: string;
  alwaysOn?: boolean;
}

export interface BuildingMotionSlot {
  id?: string;
  kind: ProceduralMotionKind;
  x: number;
  y: number;
  w: number;
  h: number;
  speed?: number;
  step?: number;
  radius?: number;
  alwaysOn?: boolean;
  powered?: boolean;
  guard?: boolean;
  style?: string;
  top?: number;
  bottom?: number;
  deckX?: number;
  deckW?: number;
  color?: string;
  phase?: number;
  bagW?: number;
  bagH?: number;
  chain?: number;
  garments?: Array<{ x: number; w: number; h: number; color: string }>;
}

export interface ProceduralBuildingDef {
  id: string;
  name: string;
  lot: ProceduralBuildingLot;
  district: string;
  category?: string;
  floors: number;
  w: number;
  h: number;
  description: string;
  pad: [number, number, number, number];
  clipStatic: boolean;
  defaultSeed: number;
}

export interface PreparedBuildingEntry {
  id: string;
  canvas: HTMLCanvasElement;
  def: ProceduralBuildingDef;
  signRects: BuildingSignRect[];
  doorRects: BuildingDoorRect[];
  lightSlots: BuildingLightSlot[];
  motionSlots: BuildingMotionSlot[];
}

export interface DrawProceduralBuildingOptions {
  scale?: number;
  lights?: boolean;
  showSigns?: boolean;
  signTexts?: Record<string, string>;
  seed?: number;
  time?: number;
  animate?: boolean;
  flicker?: boolean;
  showAudit?: boolean;
  trainOffset?: number;
  liftPosition?: number;
  floorIndex?: number;
  gateOpen?: number;
  signalAspect?: 'red' | 'amber' | 'green' | Record<string, 'red' | 'amber' | 'green'>;
  waterLevel?: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CoreArchitecture = Record<string, any>;
type PainterFn = (arch: CoreArchitecture, x: number, y: number) => void;

interface PackRegistration {
  def: ProceduralBuildingDef;
  createArch: (core: CoreArchitecture) => Record<string, (x: number, y: number) => void>;
  fnName: string;
}

function registerPack(
  lot: Exclude<ProceduralBuildingLot, 'v2'>,
  defs: readonly (PackBuildingSourceDef | Lot2BuildingSourceDef)[],
  createArch: (core: CoreArchitecture) => Record<string, (x: number, y: number) => void>,
  seedBase: number,
): PackRegistration[] {
  return defs.map((d, i) => ({
    def: {
      id: d.id,
      name: d.name,
      lot,
      district: d.district ?? 'SUP',
      category: 'category' in d ? d.category : undefined,
      floors: d.floors ?? 1,
      w: d.w,
      h: d.h,
      description: d.description,
      pad: [0, 0, 0, 0],
      clipStatic: true,
      defaultSeed: seedBase + 9137 * i,
    },
    createArch,
    fnName: d.fn,
  }));
}

const MODERN_PACK_ENTRIES: PackRegistration[] = [
  ...registerPack('superficie', SURFACE_DEFS, createSurfaceArchitecture, 20262301),
  ...registerPack('favela', FAVELA_DEFS, createFavelaArchitecture, 20261901),
  ...registerPack('habitacoes', HOUSING_DEFS, createHousingArchitecture, 20261801),
  ...registerPack('infra', INFRA_DEFS, createInfraArchitecture, 20262001),
  ...registerPack('circulacao', CIRCULATION_DEFS, createCirculationArchitecture, 20262101),
  ...registerPack('ferrovias', RAIL_DEFS, createRailArchitecture, 20262201),
  ...registerPack('lote3', LOT3_DEFS, createLot3Architecture, 20261301),
  ...registerPack('lote1', LOT1_DEFS, createLot1Architecture, 20261101),
  ...registerPack('lote2', LOT2_DEFS, createLot2Architecture, 20261216),
  ...registerPack('lote4a', LOT4A_DEFS, createLot4AArchitecture, 20261401),
  ...registerPack('lote4b', LOT4B_DEFS, createLot4BArchitecture, 20261501),
  ...registerPack('lote6', LOT6_DEFS, createLot6Architecture, 20261601),
  ...registerPack('produtiva', PRODUCTIVE_DEFS, createProductiveArchitecture, 20261701),
];

const V2_RAW_SPECS: Array<{
  id: string;
  name: string;
  district: ProceduralDistrict;
  floors: number;
  w: number;
  h: number;
  seedOffset: number;
  description: string;
  paint: PainterFn;
}> = [
  {
    id: 'casa_01',
    name: 'Casa térrea verde',
    district: 'D04',
    floors: 1,
    w: 110,
    h: 91,
    seedOffset: 0,
    description: 'Moradia compacta de um pavimento, com painel metálico, grade e ventilação.',
    paint: (a, x, y) => a.smallHouse(x, y, 110, 91, a.themes.olive, '12'),
  },
  {
    id: 'casa_02',
    name: 'Sobrado de dois pavimentos',
    district: 'D04',
    floors: 2,
    w: 135,
    h: 153,
    seedOffset: 1,
    description: 'Residência de dois andares com revestimento claro, jardineiras e caixa d’água.',
    paint: (a, x, y) => a.twoStorey(x, y, 135, 153, a.themes.cream, 'RESIDÊNCIA'),
  },
  {
    id: 'padaria',
    name: 'Padaria · 2 pavimentos',
    district: 'D04',
    floors: 2,
    w: 151,
    h: 157,
    seedOffset: 5,
    description: 'Comércio de bairro com toldo listrado, telhado de barro, vitrine e plantas.',
    paint: (a, x, y) => a.cafe(x, y, 151, 157),
  },
  {
    id: 'lanchonete',
    name: 'Lanchonete térrea',
    district: 'D03',
    floors: 1,
    w: 91,
    h: 112,
    seedOffset: 8,
    description: 'Pequeno quiosque/lanchonete com balcão frontal, prateleira e produtos aparentes.',
    paint: (a, x, y) => a.kiosk(x, y, 91, 112, a.themes.brick),
  },
  {
    id: 'oficina_01',
    name: 'Oficina mecânica aberta',
    district: 'D03',
    floors: 1,
    w: 151,
    h: 127,
    seedOffset: 3,
    description: 'Oficina aberta com painel de ferramentas, estante de peças e bancada visível.',
    paint: (a, x, y) => a.mechanic(x, y, 151, 127, a.themes.gray, 'OFICINA', true),
  },
  {
    id: 'oficina_02',
    name: 'Oficina de manutenção fechada',
    district: 'D03',
    floors: 1,
    w: 135,
    h: 118,
    seedOffset: 7,
    description: 'Fachada industrial de manutenção com portão metálico de enrolar fechado.',
    paint: (a, x, y) => a.mechanic(x, y, 135, 118, a.themes.blue, 'MANUTENÇÃO', false),
  },
  {
    id: 'oficina_industrial',
    name: 'Loja de equipamentos',
    district: 'D03',
    floors: 1,
    w: 183,
    h: 135,
    seedOffset: 9,
    description: 'Fachada industrial de módulos técnicos com terminal CRT lateral e compartimentos.',
    paint: (a, x, y) => a.shop(x, y, 183, 135),
  },
  {
    id: 'residencial_03',
    name: 'Sobrado de tijolos · 3 pavimentos',
    district: 'D04',
    floors: 3,
    w: 169,
    h: 231,
    seedOffset: 4,
    description: 'Moradia de tijolo aparente com sacadas, faixa de azulejo, vasos e caixa d’água.',
    paint: (a, x, y) => a.apartment(x, y, 169, 231),
  },
  {
    id: 'residencial_04',
    name: 'Ed. Horta Viva · 4 pavimentos',
    district: 'D04',
    floors: 4,
    w: 159,
    h: 282,
    seedOffset: 6,
    description: 'Residencial verde com janelas de cultivo hidropônico, varandas e tubulação.',
    paint: (a, x, y) => a.residential(x, y, 159, 4, a.themes.olive, 'ED. HORTA VIVA', 282),
  },
  {
    id: 'residencial_05',
    name: 'Ed. Horizonte · 5 pavimentos',
    district: 'D04',
    floors: 5,
    w: 163,
    h: 344,
    seedOffset: 2,
    description: 'Edifício residencial alto em painéis azul-acinzentados com varandas alternadas.',
    paint: (a, x, y) => a.residential(x, y, 163, 5, a.themes.blue, 'ED. HORIZONTE', 344),
  },
];

const V2_PAD: [number, number, number, number] = [34, 34, 34, 30];

export const PROCEDURAL_BUILDINGS_CATALOG: readonly ProceduralBuildingDef[] = [
  ...MODERN_PACK_ENTRIES.map((e) => e.def),
  ...V2_RAW_SPECS.map((s) => ({
    id: s.id,
    name: s.name,
    lot: 'v2' as const,
    district: s.district,
    floors: s.floors,
    w: s.w,
    h: s.h,
    description: s.description,
    pad: V2_PAD,
    clipStatic: false,
    defaultSeed: 20261216 + s.seedOffset * 9137,
  })),
];

const DEF_BY_ID = new Map<string, ProceduralBuildingDef>(
  PROCEDURAL_BUILDINGS_CATALOG.map((d) => [d.id, d]),
);
const MODERN_BY_ID = new Map<string, PackRegistration>(
  MODERN_PACK_ENTRIES.map((e) => [e.def.id, e]),
);
const V2_PAINTER_BY_ID = new Map<string, PainterFn>(
  V2_RAW_SPECS.map((s) => [s.id, s.paint]),
);

const buildingCache = new Map<string, PreparedBuildingEntry>();
const haloCache = new Map<string, HTMLCanvasElement>();
const fanCache = new Map<string, HTMLCanvasElement>();
const trainCarCache = new Map<number, HTMLCanvasElement>();

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getHaloBitmap(radiusPx: number, color: string, alpha: number): HTMLCanvasElement {
  const r = Math.max(2, Math.round(radiusPx));
  const key = `${r}:${color.toLowerCase()}:${alpha.toFixed(3)}`;
  const cached = haloCache.get(key);
  if (cached) return cached;

  const c = makeCanvas(r * 2, r * 2);
  const hctx = c.getContext('2d');
  if (hctx) {
    const cleanHex = /^#[0-9a-f]{6}$/i.test(color) ? color : PALETTE.amber[0];
    const rr = parseInt(cleanHex.slice(1, 3), 16);
    const gg = parseInt(cleanHex.slice(3, 5), 16);
    const bb = parseInt(cleanHex.slice(5, 7), 16);
    const g = hctx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, ${alpha})`);
    g.addColorStop(0.35, `rgba(${rr}, ${gg}, ${bb}, ${(alpha * 0.48).toFixed(4)})`);
    g.addColorStop(1, `rgba(${rr}, ${gg}, ${bb}, 0)`);
    hctx.fillStyle = g;
    hctx.fillRect(0, 0, c.width, c.height);
  }
  haloCache.set(key, c);
  return c;
}

function getFanBitmap(size: number, frame: number): HTMLCanvasElement {
  const s = Math.max(4, Math.round(size));
  const f = ((frame % 32) + 32) % 32;
  const key = `${s}:${f}`;
  const cached = fanCache.get(key);
  if (cached) return cached;

  const c = makeCanvas(s, s);
  const fctx = c.getContext('2d');
  if (fctx) {
    fctx.imageSmoothingEnabled = false;
    const r = s / 2;
    const cx = (s - 1) / 2;
    const cy = cx;
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > r - 1) continue;
        const a = Math.atan2(dy, dx) - (f * Math.PI) / 16;
        const phase = (((a / (Math.PI / 2) + (dist / r) * 0.36) % 1) + 1) % 1;
        if (dist < r * 0.23 || phase < 0.43) {
          fctx.fillStyle = dist < r * 0.23 ? PALETTE.steel[0] : PALETTE.deep;
          fctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  fanCache.set(key, c);
  return c;
}

function getTrainCarBitmap(lit: boolean): HTMLCanvasElement {
  const key = lit ? 1 : 0;
  const cached = trainCarCache.get(key);
  if (cached) return cached;

  const car = makeCanvas(106, 31);
  const q = car.getContext('2d');
  if (q) {
    q.imageSmoothingEnabled = false;
    const r = (x: number, y: number, w: number, h: number, c: string) => {
      q.fillStyle = c;
      q.fillRect(x, y, w, h);
    };
    const p = PALETTE;
    r(4, 1, 98, 3, p.steel[3]);
    r(1, 4, 104, 23, p.outline);
    r(3, 5, 100, 19, p.bluePanel[0]);
    r(3, 5, 100, 2, p.steel[1]);
    r(4, 8, 98, 2, p.bluePanel[1]);
    for (const x of [8, 23, 67, 82]) {
      r(x, 11, 12, 10, p.steel[3]);
      r(x + 2, 12, 8, 7, lit ? p.amber[4] : p.industrial[2]);
      r(x + 2, 12, 8, 1, lit ? p.amber[2] : p.steel[0]);
      r(x + 6, 13, 1, 6, p.steel[3]);
    }
    r(42, 10, 20, 15, p.steel[3]);
    r(44, 11, 7, 12, p.bluePanel[1]);
    r(53, 11, 7, 12, p.bluePanel[1]);
    r(45, 12, 5, 7, lit ? p.amber[2] : p.industrial[2]);
    r(54, 12, 5, 7, lit ? p.amber[2] : p.industrial[2]);
    r(3, 22, 38, 2, p.amber[0]);
    r(63, 22, 40, 2, p.amber[0]);
    r(3, 24, 38, 1, p.brick[1]);
    r(63, 24, 40, 1, p.brick[1]);
    r(7, 27, 92, 2, p.steel[3]);
    for (const x of [14, 77]) {
      r(x, 27, 15, 3, p.steel[2]);
      r(x + 3, 28, 3, 3, p.steel[1]);
      r(x + 10, 28, 3, 3, p.steel[1]);
    }
    r(0, 26, 3, 2, p.steel[0]);
    r(103, 26, 3, 2, p.steel[0]);
  }
  trainCarCache.set(key, car);
  return car;
}

export function prepareProceduralBuilding(
  id: string,
  { lights = true, seed }: { lights?: boolean; seed?: number } = {},
): PreparedBuildingEntry {
  const def = DEF_BY_ID.get(id);
  if (!def) {
    throw new Error(`Prédio procedural inválido: ${id}`);
  }
  const effectiveSeed = seed ?? def.defaultSeed;
  const cacheKey = `${id}:${lights ? 1 : 0}:${effectiveSeed}`;
  const existing = buildingCache.get(cacheKey);
  if (existing) return existing;

  const [padL, padT, padR, padB] = def.pad;
  const canvas = makeCanvas(def.w + padL + padR, def.h + padT + padB);
  const offCtx = canvas.getContext('2d');
  if (!offCtx) {
    throw new Error(`Falha ao criar contexto 2D offscreen para ${id}`);
  }
  offCtx.imageSmoothingEnabled = false;

  const state: ProceduralCoreState = {
    seed: effectiveSeed,
    lights,
    signSlots: [],
    doorRects: [],
    lightSlots: [],
    motionSlots: [],
  };

  const core = createCore(offCtx, state);
  offCtx.save();
  if (def.clipStatic) {
    offCtx.beginPath();
    offCtx.rect(padL, padT, def.w, def.h);
    offCtx.clip();
  }

  const modern = MODERN_BY_ID.get(id);
  if (modern) {
    const arch = modern.createArch(core);
    if (arch[modern.fnName]) {
      arch[modern.fnName](padL, padT);
    }
  } else {
    const painter = V2_PAINTER_BY_ID.get(id);
    const arch = createArchitecture(core);
    if (painter) {
      painter(arch, padL, padT);
    }
  }
  offCtx.restore();

  const shift = <T extends { x: number; y: number }>(arr: T[] | undefined): T[] =>
    (arr ?? []).map((item) => ({
      ...item,
      x: item.x - padL,
      y: item.y - padT,
    }));

  const prepared: PreparedBuildingEntry = {
    id,
    canvas,
    def,
    signRects: shift(state.signSlots),
    doorRects: shift(state.doorRects),
    lightSlots: shift(state.lightSlots),
    motionSlots: shift(state.motionSlots),
  };

  buildingCache.set(cacheKey, prepared);
  return prepared;
}

export function getProceduralBuildingMeta(id: string): PreparedBuildingEntry {
  return prepareProceduralBuilding(id, { lights: true });
}

export function drawProceduralBuildingDynamic(
  ctx: CanvasRenderingContext2D,
  entry: PreparedBuildingEntry,
  topX: number,
  topY: number,
  {
    scale = 2,
    lights = true,
    time = 0,
    animate = true,
    showSigns = true,
    signTexts = {},
    flicker = false,
    showAudit = false,
    trainOffset,
    liftPosition,
    floorIndex,
    gateOpen,
    signalAspect,
    waterLevel,
  }: DrawProceduralBuildingOptions = {},
): void {
  const X = (lx: number) => Math.round((topX + lx) * scale);
  const Y = (ly: number) => Math.round((topY + ly) * scale);
  const S = (size: number) => Math.max(1, Math.round(size * scale));

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // 1) Animações estruturais presas ao recorte nominal do prédio
  if (entry.motionSlots.length > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(X(0), Y(0), entry.def.w * scale, entry.def.h * scale);
    ctx.clip();

    for (const s of entry.motionSlots) {
      if (s.kind === 'wheel') {
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          if (rw <= 0 || rh <= 0) return;
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        pr(s.x, s.y, s.w, s.h, PALETTE.steel[0]);
        const phase = animate ? Math.floor(time * 9) % 8 : 0;
        const pts: ReadonlyArray<readonly [number, number]> = [
          [4, 1],
          [7, 2],
          [8, 5],
          [7, 7],
          [4, 8],
          [2, 7],
          [1, 5],
          [2, 2],
        ];
        for (let i = 0; i < 4; i++) {
          const q = pts[(phase + i * 2) % 8];
          pr(s.x + q[0], s.y + q[1], 2, 2, PALETTE.steel[1]);
        }
        pr(s.x + 4, s.y + 4, 2, 2, PALETTE.steel[2]);
        ctx.restore();
      } else if (s.kind === 'scan') {
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          if (rw <= 0 || rh <= 0) return;
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        pr(s.x, s.y, s.w, s.h, PALETTE.cyan[1]);
        if (lights) {
          const q = animate ? Math.floor((time * 14) % Math.max(1, s.w)) : 2;
          pr(s.x + q, s.y, 2, s.h, PALETTE.cyan[2]);
        }
        ctx.restore();
      } else if (s.kind === 'beacon') {
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          if (rw <= 0 || rh <= 0) return;
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        pr(
          s.x,
          s.y,
          s.w,
          s.h,
          lights && (!animate || Math.floor(time * 2) % 2 === 0) ? (s.color ?? PALETTE.coral[0]) : PALETTE.brick[0],
        );
        if (lights) pr(s.x, s.y, 1, 1, PALETTE.amber[2]);
        ctx.restore();
      } else if (s.kind === 'level') {
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          if (rw <= 0 || rh <= 0) return;
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        pr(s.x, s.y, s.w, s.h, PALETTE.tank[0]);
        const p = clamp((waterLevel ?? 0.72) + (animate ? Math.sin(time * 1.5) * 0.015 : 0), 0, 1);
        const hh = Math.round(s.h * p);
        pr(s.x, s.y + s.h - hh, s.w, hh, PALETTE.cyan[1]);
        pr(s.x, s.y + s.h - hh, s.w, 1, PALETTE.cyan[2]);
        ctx.restore();
      } else if (s.kind === 'gateSteel') {
        const openVal =
          gateOpen !== undefined && Number.isFinite(gateOpen)
            ? clamp(gateOpen, 0, 1)
            : animate
              ? 0.5 + 0.5 * Math.sin(time * 0.8)
              : 0;
        const leaf = Math.ceil((s.w * (1 - openVal)) / 2);
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          if (rw <= 0 || rh <= 0) return;
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        for (const xx of [s.x, s.x + s.w - leaf]) {
          if (leaf <= 0) continue;
          pr(xx, s.y, leaf, s.h, PALETTE.steel[0]);
          pr(xx, s.y, leaf, 3, PALETTE.steel[1]);
          for (let yy = 8; yy < s.h - 6; yy += 22) {
            pr(xx, s.y + yy, leaf, 3, PALETTE.steel[2]);
            pr(xx, s.y + yy + 3, leaf, 1, PALETTE.steel[1]);
            for (let k = 4; k < leaf - 3; k += 17) pr(xx + k, s.y + yy + 7, 2, 2, PALETTE.steel[3]);
          }
          pr(xx, s.y, Math.min(3, leaf), s.h, PALETTE.steel[2]);
          if (leaf >= 3) pr(xx + leaf - 3, s.y, 3, s.h, PALETTE.steel[2]);
          pr(xx, s.y + s.h - 9, leaf, 7, PALETTE.steel[2]);
          for (let k = 2; k < leaf; k += 12) pr(xx + k, s.y + s.h - 7, Math.min(6, leaf - k), 3, PALETTE.amber[0]);
        }
        ctx.restore();
      } else if (s.kind === 'shutter') {
        const openVal =
          gateOpen !== undefined && Number.isFinite(gateOpen)
            ? clamp(gateOpen, 0, 1)
            : animate
              ? 0.5 + 0.5 * Math.sin(time * 0.8)
              : 0;
        const hh = Math.round(s.h * (1 - openVal));
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          if (rw <= 0 || rh <= 0) return;
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        pr(s.x, s.y, s.w, hh, PALETTE.steel[0]);
        for (let yy = 0; yy < hh; yy += 6) {
          pr(s.x, s.y + yy, s.w, 1, PALETTE.steel[1]);
          pr(s.x, s.y + yy + 4, s.w, 1, PALETTE.steel[2]);
        }
        if (hh > 4) {
          pr(s.x, s.y + hh - 4, s.w, 4, PALETTE.steel[2]);
          for (let xx = 0; xx < s.w; xx += 12) pr(s.x + xx, s.y + hh - 3, Math.min(6, s.w - xx), 2, PALETTE.amber[0]);
        }
        ctx.restore();
      } else if (s.kind === 'lift') {
        const p =
          liftPosition !== undefined && Number.isFinite(liftPosition)
            ? clamp(liftPosition, 0, 1)
            : animate
              ? 0.5 + 0.45 * Math.sin(time * 0.6)
              : 1;
        const ph = 8;
        const py = s.y + 28 + Math.round((s.h - ph - 28) * p);
        const rail = PALETTE.steel[1];
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          if (rw <= 0 || rh <= 0) return;
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        for (const xx of [s.x + 6, s.x + s.w - 8]) pr(xx, s.y, 2, py - s.y, rail);
        pr(s.x + 2, py, s.w - 4, ph, PALETTE.steel[0]);
        pr(s.x + 2, py, s.w - 4, 2, rail);
        for (let xx = 4; xx < s.w - 5; xx += 13) pr(s.x + xx, py + 4, 6, 2, PALETTE.amber[0]);
        for (const [xx, ww, hh] of [
          [s.x + 29, 29, 22],
          [s.x + 66, 37, 25],
        ] as const) {
          pr(xx, py - hh, ww, hh, PALETTE.wood[3]);
          pr(xx + 1, py - hh + 1, ww - 2, hh - 2, PALETTE.wood[4]);
          pr(xx + 3, py - hh + 3, ww - 6, hh - 6, PALETTE.wood[1]);
          pr(xx + 3, py - hh + 1, 2, hh - 3, PALETTE.wood[7]);
          pr(xx + ww - 5, py - hh + 1, 2, hh - 3, PALETTE.wood[7]);
          pr(xx + 1, py - hh + 1, ww - 2, 2, PALETTE.wood[7]);
        }
        ctx.restore();
      } else if (s.kind === 'slidingGate') {
        const openVal =
          gateOpen !== undefined && Number.isFinite(gateOpen)
            ? clamp(gateOpen, 0, 1)
            : animate
              ? 0.5 + 0.5 * Math.sin(time * 0.9)
              : 0;
        const remaining = Math.ceil((s.w * (1 - openVal)) / 2);
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        for (const side of ['left', 'right'] as const) {
          if (remaining <= 0) continue;
          const xx = side === 'left' ? s.x : s.x + s.w - remaining;
          ctx.save();
          ctx.beginPath();
          ctx.rect(X(xx), Y(s.y), remaining * scale, s.h * scale);
          ctx.clip();
          if (s.style === 'bars') {
            for (let j = 0; j < remaining; j += 8) {
              pr(xx + j, s.y, 4, s.h, PALETTE.steel[2]);
              pr(xx + j + 1, s.y, 1, s.h, PALETTE.steel[1]);
            }
            for (const yy of [s.y + 3, s.y + Math.floor(s.h * 0.49), s.y + s.h - 5]) {
              pr(xx, yy, remaining, 4, PALETTE.steel[2]);
              pr(xx, yy, remaining, 1, PALETTE.steel[1]);
            }
          } else {
            pr(xx, s.y, remaining, s.h, PALETTE.steel[3]);
            if (remaining > 2) pr(xx + 1, s.y + 2, remaining - 2, s.h - 4, PALETTE.bluePanel[0]);
            for (let j = 3; j < remaining - 1; j += 9) {
              pr(xx + j, s.y + 3, 2, s.h - 6, PALETTE.steel[2]);
              pr(xx + j + 2, s.y + 3, 1, s.h - 6, PALETTE.bluePanel[1]);
            }
            for (const yy of [s.y + 8, s.y + s.h - 12]) {
              pr(xx, yy, remaining, 6, PALETTE.steel[2]);
              pr(xx, yy, remaining, 1, PALETTE.steel[1]);
              for (let j = 3; j < remaining - 2; j += 10) pr(xx + j, yy + 2, 3, 2, PALETTE.amber[0]);
            }
            pr(side === 'left' ? xx + remaining - 2 : xx, s.y, 2, s.h, PALETTE.steel[1]);
          }
          ctx.restore();
        }
        ctx.restore();
      } else if (s.kind === 'liftDeck') {
        const pos =
          liftPosition !== undefined && Number.isFinite(liftPosition)
            ? clamp(liftPosition, 0, 1)
            : animate
              ? 0.5 + 0.45 * Math.sin(time * 0.6)
              : 0.5;
        const top = s.top ?? s.y;
        const bottom = s.bottom ?? s.y + s.h;
        const yy = Math.round(top + (bottom - top) * pos);
        const xx = s.deckX ?? s.x;
        const dw = s.deckW ?? s.w;
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        if (yy - 29 > 53) pr(xx + Math.floor(dw / 2) - 1, 53, 2, yy - 29 - 53, PALETTE.steel[0]);
        pr(xx, yy, dw, 10, PALETTE.outline);
        pr(xx, yy, dw, 2, PALETTE.steel[1]);
        pr(xx + 1, yy + 2, dw - 2, 6, PALETTE.steel[2]);
        for (let i = 4; i < dw - 2; i += 10) {
          pr(xx + i, yy + 3, 5, 2, PALETTE.amber[0]);
          pr(xx + i, yy + 5, 5, 2, PALETTE.steel[3]);
        }
        for (let i = 0; i < dw; i += 13) {
          pr(xx + i, yy - 26, 3, 26, PALETTE.steel[2]);
          pr(xx + i + 1, yy - 25, 1, 24, PALETTE.steel[1]);
        }
        pr(xx, yy - 26, dw, 3, PALETTE.steel[0]);
        pr(xx, yy - 26, dw, 1, PALETTE.steel[1]);
        pr(xx, yy - 13, dw, 2, PALETTE.steel[2]);
        pr(xx + Math.floor(dw / 2) - 2, yy - 29, 4, 4, PALETTE.bronze[1]);
      } else if (s.kind === 'railSignal') {
        const valid = ['red', 'amber', 'green'] as const;
        let aspect: 'red' | 'amber' | 'green' = 'red';
        if (typeof signalAspect === 'string' && valid.includes(signalAspect)) {
          aspect = signalAspect;
        } else if (signalAspect && typeof signalAspect === 'object' && s.id && signalAspect[s.id]) {
          aspect = signalAspect[s.id];
        } else if (animate) {
          aspect = valid[Math.floor(time / 2) % 3] ?? 'red';
        }
        const colors = [PALETTE.coral[0], PALETTE.amber[1], PALETTE.hydro[0]];
        const k = valid.indexOf(aspect);
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = lights && i === k ? colors[i] : PALETTE.rock[2];
          ctx.fillRect(X(s.x + 1), Y(s.y + 1 + i * 8), S(4), S(3));
          if (lights && i === k) {
            ctx.fillStyle = PALETTE.amber[2];
            ctx.fillRect(X(s.x + 1), Y(s.y + 1 + i * 8), S(1), S(1));
          }
        }
      } else if (s.kind === 'fan') {
        const phase = animate && lights ? Math.floor(time * 12 * (s.speed ?? 1)) % 32 : 0;
        const rotor = getFanBitmap(s.w, phase);
        ctx.drawImage(rotor, X(s.x), Y(s.y), S(s.w), S(s.h));
        if (s.guard) {
          const rr = s.w / 2;
          const cx = s.x + rr;
          const cy = s.y + rr;
          ctx.fillStyle = PALETTE.steel[3];
          for (let offset = -Math.floor(rr) + 8; offset < rr - 5; offset += 12) {
            const span = Math.floor(Math.sqrt(Math.max(0, (rr - 2) ** 2 - offset ** 2)));
            ctx.fillRect(X(cx + offset), Y(cy - span), S(1), S(span * 2));
          }
          ctx.fillStyle = PALETTE.steel[0];
          ctx.fillRect(X(cx - rr + 2), Y(cy - 1), S(s.w - 4), S(2));
          ctx.fillRect(X(cx - 1), Y(cy - rr + 2), S(2), S(s.h - 4));
          ctx.fillStyle = PALETTE.steel[1];
          ctx.fillRect(X(cx - 3), Y(cy - 3), S(6), S(6));
        }
      } else if (s.kind === 'vapor' && s.h > 0 && (!s.powered || lights)) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        for (let i = 0; i < 3; i++) {
          const p = (((animate ? time : 0) * (s.speed ?? 0.5) + i / 3) % 1 + 1) % 1;
          ctx.globalAlpha = (1 - p) * 0.21;
          ctx.fillStyle = PALETTE.steel[1];
          const px = X(s.x + Math.round(s.w / 2 - 2 + Math.sin(p * 4 + i) * 3));
          const py = Y(s.y + Math.min(s.h - 2, Math.floor((1 - p) * s.h)));
          ctx.fillRect(px, py, S(2 + Math.round(p * 5)), S(2));
        }
        ctx.restore();
      } else if (s.kind === 'punchBag') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        const sway = animate ? Math.round(Math.sin(time * (s.speed ?? 1) + (s.phase ?? 0)) * 5) : 0;
        const center = s.x + Math.floor(s.w / 2);
        const bw = s.bagW ?? 14;
        const bh = s.bagH ?? 24;
        const chain = s.chain ?? 10;
        const bx = center - Math.floor(bw / 2) + sway;
        const by = s.y + chain;
        const pr = (rx: number, ry: number, rw: number, rh: number, c: string) => {
          ctx.fillStyle = c;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        for (let j = 0; j < chain; j++) {
          const px = center + Math.round((sway * j) / Math.max(1, chain));
          pr(px, s.y + j, 1, 1, j % 2 ? PALETTE.steel[0] : PALETTE.steel[1]);
        }
        pr(bx + 3, by, bw - 6, 2, PALETTE.outline);
        pr(bx + 1, by + 2, bw - 2, bh - 4, PALETTE.outline);
        pr(bx + 2, by + 3, bw - 4, bh - 6, PALETTE.awning[0]);
        pr(bx + 3, by + 4, 2, bh - 9, PALETTE.brick[4]);
        pr(bx + bw - 5, by + 4, 2, bh - 9, PALETTE.awning[1]);
        pr(bx + 3, by + bh - 4, bw - 6, 2, PALETTE.awning[1]);
        pr(bx + 3, by + 3, bw - 6, 1, PALETTE.plaster[1]);
        pr(bx + 5, by + bh - 5, Math.max(1, bw - 10), 1, PALETTE.brick[1]);
        ctx.restore();
      } else if (s.kind === 'marqueeBulbs' && lights) {
        const step = Math.max(1, s.step ?? 6);
        ctx.save();
        for (let k = 0; k < s.w - 2; k += step) {
          const phase = animate ? Math.floor(time * 3 + k / step) % 4 : 0;
          ctx.globalAlpha = phase === 0 ? 0.45 : 0.1;
          ctx.fillStyle = PALETTE.amber[2];
          ctx.fillRect(X(s.x + k), Y(s.y), S(3), S(s.h));
        }
        ctx.restore();
      } else if (s.kind === 'miniTrain') {
        const car = getTrainCarBitmap(lights);
        const stride = 110;
        const cycle = 510;
        const offset =
          trainOffset !== undefined && Number.isFinite(trainOffset)
            ? trainOffset
            : animate
              ? time * (s.speed ?? 30)
              : 0;
        const phase = ((offset + 30) % cycle + cycle) % cycle;
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        for (let n = -1; n <= 1; n++) {
          for (let k = 0; k < 3; k++) {
            const px = s.x + Math.floor(phase + n * cycle + k * stride - 30);
            if (px + car.width > s.x && px < s.x + s.w) {
              ctx.drawImage(car, X(px), Y(s.y), S(car.width), S(car.height));
            }
          }
        }
        for (let k = 6; k < s.w - 8; k += 68) {
          ctx.fillStyle = PALETTE.steel[3];
          ctx.fillRect(X(s.x + k), Y(s.y), S(4), S(s.h));
          ctx.fillStyle = PALETTE.steel[0];
          ctx.fillRect(X(s.x + k + 1), Y(s.y), S(1), S(s.h));
        }
        ctx.restore();
      } else if (s.kind === 'liftCar') {
        const t =
          liftPosition !== undefined && Number.isFinite(liftPosition)
            ? clamp(liftPosition, 0, 1)
            : animate
              ? 0.5 + 0.43 * Math.sin(time * 0.55)
              : 0.5;
        const cy = s.y + Math.round(t * (s.h - 62));
        const cx = s.x + 12;
        const bw = s.w - 24;
        const bh = 58;
        const pr = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          ctx.fillStyle = col;
          ctx.fillRect(X(rx), Y(ry), S(rw), S(rh));
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        const wy = s.y + Math.round((1 - t) * (s.h - 35));
        pr(s.x + 8, s.y, 1, Math.max(0, wy - s.y), PALETTE.steel[0]);
        pr(s.x + 6, wy, 6, 30, PALETTE.steel[3]);
        pr(s.x + 7, wy + 1, 4, 27, PALETTE.steel[0]);
        for (let j = 3; j < 27; j += 6) pr(s.x + 7, wy + j, 4, 1, PALETTE.steel[1]);

        pr(s.x + Math.floor(s.w / 2) - 1, s.y, 2, Math.max(0, cy - s.y), PALETTE.steel[1]);
        pr(cx, cy, bw, bh, PALETTE.outline);
        pr(cx + 2, cy + 2, bw - 4, bh - 4, PALETTE.bluePanel[0]);
        pr(cx + 2, cy + 2, bw - 4, 2, PALETTE.steel[1]);
        pr(cx + 4, cy + 5, bw - 8, 4, PALETTE.steel[2]);
        pr(cx + 7, cy + 13, bw - 14, bh - 19, PALETTE.steel[2]);
        for (let k = 0; k < 2; k++) {
          const xx = cx + 9 + k * Math.floor((bw - 17) / 2);
          pr(xx, cy + 15, Math.floor((bw - 22) / 2), bh - 23, PALETTE.bluePanel[1]);
          pr(
            xx + 4,
            cy + 19,
            Math.max(2, Math.floor((bw - 30) / 2)),
            15,
            lights ? PALETTE.amber[5] : PALETTE.industrial[2],
          );
          pr(
            xx + 4,
            cy + 19,
            Math.max(2, Math.floor((bw - 30) / 2)),
            2,
            lights ? PALETTE.amber[2] : PALETTE.steel[0],
          );
        }
        pr(cx + Math.floor(bw / 2) - 1, cy + 13, 2, bh - 19, PALETTE.steel[3]);
        pr(cx + 4, cy + bh - 4, bw - 8, 2, PALETTE.steel[1]);

        for (const xx of [s.x + 3, s.x + s.w - 5]) {
          pr(xx, s.y, 2, s.h, PALETTE.steel[1]);
          pr(xx + 2, s.y, 1, s.h, PALETTE.steel[3]);
        }
        for (let j = 40; j < s.h; j += 42) {
          pr(s.x, s.y + j, s.w, 2, PALETTE.steel[3]);
          pr(s.x, s.y + j, s.w, 1, PALETTE.steel[0]);
        }
        ctx.restore();
      } else if (s.kind === 'liftIndicators' && lights) {
        const idx =
          floorIndex !== undefined && Number.isFinite(floorIndex)
            ? clamp(Math.floor(floorIndex), 0, 6)
            : animate
              ? Math.floor(time * 0.7) % 7
              : 2;
        const px = s.x + (idx % 2) * 12;
        const py = s.y + Math.floor(idx / 2) * 7;
        ctx.fillStyle = PALETTE.cyan[0];
        ctx.fillRect(X(px), Y(py), S(7), S(4));
      } else if (s.kind === 'waterBubbles' && (lights || s.alwaysOn)) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.clip();
        for (let i = 0; i < 5; i++) {
          const p = (((animate ? time : 0) * (s.speed ?? 0.5) + i * 0.21) % 1 + 1) % 1;
          const xx = s.x + 3 + Math.floor(((i + 0.5) * (s.w - 6)) / 5) + Math.round(Math.sin(p * 5 + i) * 2);
          const yy = s.y + Math.min(s.h - 2, Math.floor((1 - p) * s.h));
          ctx.globalAlpha = 0.25 + 0.26 * (1 - p);
          ctx.fillStyle = PALETTE.cyan[2];
          ctx.fillRect(X(xx), Y(yy), S(1), S(1));
          if (i % 2 === 0) ctx.fillRect(X(xx + 1), Y(yy - 1), S(1), S(1));
        }
        ctx.restore();
      } else if (s.kind === 'reelSpin' && lights) {
        const a = animate ? time * (s.speed ?? 0.6) * Math.PI : 0;
        const r = s.w * 0.28;
        const c = s.w / 2;
        ctx.fillStyle = s.color ?? PALETTE.bronze[2];
        for (let k = 0; k < 2; k++) {
          const theta = a + k * Math.PI;
          const xx = s.x + Math.round(c + Math.cos(theta) * r) - 1;
          const yy = s.y + Math.round(c + Math.sin(theta) * r) - 1;
          ctx.fillRect(X(xx), Y(yy), S(2), S(2));
        }
      } else if (s.kind === 'terminalBlink' && (lights || s.alwaysOn)) {
        const pulse = animate ? Math.sin(time * (s.speed ?? 1) * 4) : 0;
        ctx.save();
        ctx.globalAlpha = 0.18 + 0.1 * pulse;
        ctx.fillStyle = s.color ?? PALETTE.cyan[2];
        ctx.fillRect(X(s.x), Y(s.y), s.w * scale, s.h * scale);
        ctx.restore();
      } else if (s.kind === 'laundry' && s.garments) {
        for (const garment of s.garments) {
          const shiftX = animate ? Math.round(Math.sin(time * 1.8 + garment.x) * 1.5) : 0;
          ctx.fillStyle = garment.color;
          ctx.fillRect(X(s.x + garment.x), Y(s.y), S(garment.w), S(4));
          ctx.fillRect(X(s.x + garment.x + shiftX), Y(s.y + 4), S(garment.w), S(garment.h - 4));
          ctx.fillStyle = PALETTE.steel[2];
          ctx.fillRect(X(s.x + garment.x + shiftX), Y(s.y + 4), S(1), S(garment.h - 4));
        }
      } else if (s.kind === 'irrigation' && lights) {
        const step = Math.max(1, s.step ?? 6);
        ctx.fillStyle = PALETTE.tank[2];
        for (let k = 0; k < s.w; k += step) {
          const shiftY = animate ? Math.floor((((time * 3 + k * 0.14) % 1) + 1) % 1 * s.h) : 1;
          ctx.fillRect(X(s.x + k), Y(s.y + shiftY), S(1), S(1));
        }
      } else if (s.kind === 'growGlow' && lights) {
        const r = Math.max(2, Math.round((s.radius ?? 16) * scale));
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(getHaloBitmap(r, PALETTE.hydro[0], 0.11), X(s.x) - r, Y(s.y) - r);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // 2) Halos de arandelas/postes SEM clip no prédio (+ suporte a alwaysOn durante Apagão!)
  if ((lights || entry.lightSlots.some((l) => l.alwaysOn)) && entry.lightSlots.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const l of entry.lightSlots) {
      if (!lights && !l.alwaysOn) continue;
      const r = Math.max(2, Math.round(l.r * scale));
      const halo = getHaloBitmap(r, l.color ?? PALETTE.amber[0], l.alpha);
      ctx.globalAlpha = flicker && animate ? 0.9 + 0.1 * Math.sin(time * 5 + l.x) : 1;
      ctx.drawImage(halo, X(l.x) - r, Y(l.y) - r);
    }
    ctx.restore();
  }

  // 3) Letreiros HiDPI em JetBrains Mono bold
  if (showSigns && entry.signRects.length > 0) {
    for (const s of entry.signRects) {
      const hasCustom = Object.prototype.hasOwnProperty.call(signTexts, s.id);
      const rawValue = hasCustom ? signTexts[s.id] : s.defaultText;
      if (rawValue == null || rawValue === '') continue;

      const sx = (topX + s.x) * scale;
      const sy = (topY + s.y) * scale;
      const sw = s.w * scale;
      const sh = s.h * scale;
      const fontSize = Math.max(9, Math.min(22, Math.floor(sh * 0.72)));

      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, sw, sh);
      ctx.clip();
      ctx.font = `bold ${fontSize}px "JetBrains Mono", monospace`;
      ctx.fillStyle = s.textColor || PALETTE.amber[2];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(rawValue), sx + sw / 2, sy + sh / 2 + 0.5, Math.max(4, sw - 4));
      ctx.restore();
    }
  }

  // 4) Overlay de auditoria técnica (aberturas/portas em verde e placas em ciano)
  if (showAudit) {
    ctx.save();
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);

    for (const d of entry.doorRects) {
      const dx = Math.round((topX + d.x) * scale) + 0.5;
      const dy = Math.round((topY + d.y) * scale) + 0.5;
      const dw = Math.max(2, Math.round(d.w * scale) - 1);
      const dh = Math.max(2, Math.round(d.h * scale) - 1);
      ctx.strokeStyle = PALETTE.hydro[0];
      ctx.strokeRect(dx, dy, dw, dh);
      if (scale >= 1.2) {
        ctx.fillStyle = 'rgba(12, 16, 22, 0.85)';
        ctx.fillRect(dx + 1, dy + 1, Math.min(dw - 2, 42), 11);
        ctx.fillStyle = PALETTE.hydro[0];
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`${d.w}×${d.h}`, dx + 3, dy + 2);
      }
    }

    for (const s of entry.signRects) {
      const sx = Math.round((topX + s.x) * scale) + 0.5;
      const sy = Math.round((topY + s.y) * scale) + 0.5;
      const sw = Math.max(2, Math.round(s.w * scale) - 1);
      const sh = Math.max(2, Math.round(s.h * scale) - 1);
      ctx.strokeStyle = PALETTE.cyan[0];
      ctx.strokeRect(sx, sy, sw, sh);
    }

    ctx.restore();
  }

  ctx.restore();
}

export function drawProceduralBuilding(
  ctx: CanvasRenderingContext2D,
  id: string,
  x: number,
  groundY: number,
  options: DrawProceduralBuildingOptions = {},
): PreparedBuildingEntry {
  const {
    scale = 2,
    lights = true,
    seed,
    time = 0,
    animate = true,
    showSigns = true,
    signTexts = {},
    flicker = false,
    showAudit = false,
    trainOffset,
    liftPosition,
    floorIndex,
    gateOpen,
    signalAspect,
    waterLevel,
  } = options;

  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error('Escala deve ser positiva e finita.');
  }

  const entry = prepareProceduralBuilding(id, { lights, seed });
  const topX = x;
  const topY = groundY - entry.def.h;
  const [padL, padT] = entry.def.pad;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    entry.canvas,
    Math.round((topX - padL) * scale),
    Math.round((topY - padT) * scale),
    Math.round(entry.canvas.width * scale),
    Math.round(entry.canvas.height * scale),
  );
  ctx.restore();

  drawProceduralBuildingDynamic(ctx, entry, topX, topY, {
    scale,
    lights,
    time,
    animate,
    showSigns,
    signTexts,
    flicker,
    showAudit,
    trainOffset,
    liftPosition,
    floorIndex,
    gateOpen,
    signalAspect,
    waterLevel,
  });

  return entry;
}

export function getProceduralBuildingSnippet(def: ProceduralBuildingDef): string {
  return `import { drawProceduralBuilding } from '../engine/proceduralBuildings';

// Ancorado na calçada em (worldX, groundY) no espaço 1× (blitado em 2× para casar com Davi 24×44 -> 48×88px):
drawProceduralBuilding(ctx, '${def.id}', worldX, groundY, {
  scale: 2,          // ${def.w}×${def.h} (1×) -> ${def.w * 2}×${def.h * 2} px (2× na rua)
  lights: true,      // false ativa o modo Apagão instantaneamente
  animate: true,     // turbinas, vapor, varais, irrigação, portões, trem e elevador em 60 FPS
  time: elapsedSec,
  showSigns: true,
  signTexts: { sign_1: 'NOME CUSTOMIZADO' },
});`;
}
