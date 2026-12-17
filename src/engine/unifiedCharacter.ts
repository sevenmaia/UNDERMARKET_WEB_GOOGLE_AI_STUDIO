import type { ClientEncounter, PlayerAppearance } from '../data/types';

export type CharacterPose =
  | 'front_idle'
  | 'back_idle'
  | 'side_idle'
  | 'side_walk'
  | 'side_run'
  | 'side_tired'
  | 'seated_front'
  | 'seated_back'
  | 'combat_guard'
  | 'combat_jab'
  | 'combat_hook'
  | 'combat_block'
  | 'combat_hit'
  | 'combat_ko'
  | 'silhouette_front'
  | 'silhouette_side';

export type HairStyleVariant = 'short' | 'quiff' | 'bun' | 'long' | 'bald' | 'curly' | 'braids';
export type HatStyleVariant = 'none' | 'cap' | 'guard' | 'operator' | 'baker' | 'beanie' | 'hood' | 'bandana';
export type BeardVariant = 'none' | 'stubble' | 'beard' | 'mustache';

export interface UnifiedCharacterProfile {
  id?: string;
  skinColor: string;
  coatColor: string;
  shirtColor?: string;
  pantsColor?: string;
  bootColor?: string;
  accentColor?: string;
  shoulderColor?: string;
  hairColor?: string;
  hairStyle?: HairStyleVariant;
  hatStyle?: HatStyleVariant;
  hatColor?: string;
  goggles?: boolean;
  glasses?: boolean;
  headphones?: boolean;
  respirator?: boolean;
  beard?: BeardVariant;
  apronColor?: string;
  scarfColor?: string;
  hasSatchel?: boolean;
  hasBackpack?: boolean;
  gloveColor?: string;
  trunksColor?: string;
  topColor?: string | null;
  silhouetteOnly?: boolean;
  silhouetteColor?: string;
}

export interface UnifiedSpriteSheet {
  width: number;
  height: number;
  frontIdle: HTMLCanvasElement[];
  backIdle: HTMLCanvasElement[];
  sideIdle: HTMLCanvasElement[];
  sideWalk: HTMLCanvasElement[];
  sideRun: HTMLCanvasElement[];
  sideTired: HTMLCanvasElement[];
  seatedFront: HTMLCanvasElement[];
  seatedBack: HTMLCanvasElement[];
  combatGuard: HTMLCanvasElement[];
  combatJab: HTMLCanvasElement[];
  combatHook: HTMLCanvasElement[];
  combatBlock: HTMLCanvasElement[];
  combatHit: HTMLCanvasElement[];
  combatKo: HTMLCanvasElement[];
  silhouetteFront: HTMLCanvasElement[];
  silhouetteSide: HTMLCanvasElement[];
  // Compatibility aliases matching playerSprite.js consumers (engine.js, District04Scene)
  idle: HTMLCanvasElement[];
  walk: HTMLCanvasElement[];
  run: HTMLCanvasElement[];
  tired: HTMLCanvasElement[];
}

export interface DrawUnifiedCharacterOptions {
  x: number;
  footY: number;
  scale?: number;
  pose?: CharacterPose;
  facing?: 1 | -1;
  frameIndex?: number;
  alpha?: number;
  shadow?: boolean;
  bobY?: number;
}

export const UNIFIED_BASE_PROPORTIONS = Object.freeze({
  logicalWidth: 24,
  logicalHeight: 44,
  head: { x: 6, y: 1, width: 12, height: 12 },
  torso: { x: 4, y: 13, width: 16, height: 14 },
  legs: { x: 5, y: 27, width: 14, height: 17 },
});

const OUTLINE = '#141017';
const DEFAULT_PANTS = '#25232E';
const DEFAULT_BOOT = '#5A341E';
const DEFAULT_BOOT_TRIM = '#B8763C';
const DEFAULT_ACCENT = '#E29A3C';
const DEFAULT_SHOULDER = '#3B4250';
const DEFAULT_HAIR = '#342118';
const DEFAULT_SILHOUETTE = '#2B2A38';

const spriteCache = new Map<string, UnifiedSpriteSheet>();
const MAX_CACHE_ENTRIES = 128;

/**
 * Adjusts a hex color lightness cleanly by delta (-255..255) for shading/highlights.
 */
export function shiftHex(hex: string, delta: number): string {
  const clean = (hex || '#473623').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return hex;
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((num >> 16) & 0xff) + delta);
  const g = clamp(((num >> 8) & 0xff) + delta);
  const b = clamp((num & 0xff) + delta);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createFrameCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = UNIFIED_BASE_PROPORTIONS.logicalWidth;
  canvas.height = UNIFIED_BASE_PROPORTIONS.logicalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function normalizeProfile(raw: UnifiedCharacterProfile) {
  const skin = raw.skinColor || '#D99E77';
  const coat = raw.coatColor || '#473623';
  const pants = raw.pantsColor || DEFAULT_PANTS;
  const shoulder = raw.shoulderColor || DEFAULT_SHOULDER;
  const hair = raw.hairColor || DEFAULT_HAIR;
  const boot = raw.bootColor || DEFAULT_BOOT;
  const accent = raw.accentColor || DEFAULT_ACCENT;
  const glove = raw.gloveColor || skin;
  const trunks = raw.trunksColor || '';
  return {
    ...raw,
    skin,
    skinLight: shiftHex(skin, 18),
    skinShadow: shiftHex(skin, -26),
    coat,
    coatLight: shiftHex(coat, 20),
    coatShadow: shiftHex(coat, -24),
    pants,
    pantsLight: shiftHex(pants, 18),
    pantsShadow: shiftHex(pants, -14),
    shoulder,
    shoulderLight: shiftHex(shoulder, 20),
    hair,
    hairLight: shiftHex(hair, 18),
    hairShadow: shiftHex(hair, -18),
    boot,
    bootTrim: shiftHex(boot, 36) === boot ? DEFAULT_BOOT_TRIM : DEFAULT_BOOT_TRIM,
    accent,
    glove,
    gloveLight: shiftHex(glove, 22),
    gloveShadow: shiftHex(glove, -26),
    trunks,
    trunksLight: trunks ? shiftHex(trunks, 22) : '',
    hasGloves: Boolean(raw.gloveColor),
    hatStyle: raw.hatStyle || 'none',
    hatColor: raw.hatColor || shiftHex(coat, -14),
    hairStyle: raw.hairStyle || 'short',
    beard: raw.beard || 'none',
    silhouetteColor: raw.silhouetteColor || DEFAULT_SILHOUETTE,
  };
}

type ResolvedProfile = ReturnType<typeof normalizeProfile>;

function drawShoulderRivetsFront(ctx: CanvasRenderingContext2D, p: ResolvedProfile, yOff: number) {
  // Left & right armored shoulder pads with 2 crisp light rivets each
  px(ctx, 5, 14 + yOff, 3, 5, p.shoulder);
  px(ctx, 16, 14 + yOff, 3, 5, p.shoulder);
  px(ctx, 6, 15 + yOff, 1, 1, '#CBD5E1');
  px(ctx, 6, 17 + yOff, 1, 1, '#94A3B8');
  px(ctx, 17, 15 + yOff, 1, 1, '#CBD5E1');
  px(ctx, 17, 17 + yOff, 1, 1, '#94A3B8');
}

function drawHeadFront(ctx: CanvasRenderingContext2D, p: ResolvedProfile, yOff: number, breathArm = 0) {
  // Base head silhouette & ears (square 16-bit style)
  px(ctx, 7, 2 + yOff, 10, 12, OUTLINE);
  px(ctx, 6, 7 + yOff, 1, 3, OUTLINE);
  px(ctx, 17, 7 + yOff, 1, 3, OUTLINE);
  px(ctx, 7, 7 + yOff, 1, 2, p.skinShadow);
  px(ctx, 16, 7 + yOff, 1, 2, p.skinShadow);

  // Face skin box
  px(ctx, 8, 4 + yOff, 8, 8, p.skin);
  px(ctx, 14, 5 + yOff, 2, 7, p.skinShadow);
  px(ctx, 8, 11 + yOff, 8, 1, p.skinShadow);

  // Minimalist brows + readable 2x2 eyes with glint + mouth
  px(ctx, 9, 6 + yOff, 2, 1, p.hairShadow);
  px(ctx, 13, 6 + yOff, 2, 1, p.hairShadow);
  px(ctx, 9, 7 + yOff, 2, 2, OUTLINE);
  px(ctx, 10, 7 + yOff, 1, 1, '#F1ECE1');
  px(ctx, 13, 7 + yOff, 2, 2, OUTLINE);
  px(ctx, 13, 7 + yOff, 1, 1, '#F1ECE1');
  px(ctx, 11, 9 + yOff, 2, 1, p.skinShadow);

  // Hair / Hat top
  if (p.hatStyle === 'baker') {
    px(ctx, 7, 0 + yOff, 10, 5, OUTLINE);
    px(ctx, 8, 1 + yOff, 8, 3, '#F1F5F9');
    px(ctx, 8, 4 + yOff, 8, 1, '#CBD5E1');
  } else if (p.hatStyle === 'guard' || p.hatStyle === 'operator' || p.hatStyle === 'cap') {
    px(ctx, 7, 1 + yOff, 10, 4, OUTLINE);
    px(ctx, 8, 2 + yOff, 8, 2, p.hatColor);
    px(ctx, 7, 4 + yOff, 10, 1, shiftHex(p.hatColor, -24));
    if (p.hatStyle === 'guard' || p.hatStyle === 'operator') {
      px(ctx, 11, 2 + yOff, 2, 1, p.accent);
    }
  } else if (p.hatStyle === 'beanie') {
    px(ctx, 7, 1 + yOff, 10, 4, OUTLINE);
    px(ctx, 8, 2 + yOff, 8, 2, p.hatColor);
    px(ctx, 8, 4 + yOff, 8, 1, shiftHex(p.hatColor, 18));
  } else if (p.hatStyle === 'hood') {
    px(ctx, 6, 1 + yOff, 12, 11, OUTLINE);
    px(ctx, 7, 2 + yOff, 10, 2, p.hatColor);
    px(ctx, 7, 4 + yOff, 1, 7, p.hatColor);
    px(ctx, 16, 4 + yOff, 1, 7, p.hatColor);
    px(ctx, 8, 4 + yOff, 8, 8, p.skin);
    px(ctx, 9, 6 + yOff, 2, 1, p.hairShadow);
    px(ctx, 13, 6 + yOff, 2, 1, p.hairShadow);
    px(ctx, 9, 7 + yOff, 2, 2, OUTLINE);
    px(ctx, 10, 7 + yOff, 1, 1, '#F1ECE1');
    px(ctx, 13, 7 + yOff, 2, 2, OUTLINE);
    px(ctx, 13, 7 + yOff, 1, 1, '#F1ECE1');
  } else if (p.hatStyle === 'bandana') {
    px(ctx, 7, 2 + yOff, 10, 3, OUTLINE);
    px(ctx, 8, 2 + yOff, 8, 2, '#B91C1C');
    px(ctx, 8, 4 + yOff, 8, 1, '#FCA5A5');
  } else if (p.hairStyle === 'bald') {
    px(ctx, 9, 3 + yOff, 6, 1, p.skinLight);
  } else {
    px(ctx, 7, 1 + yOff, 10, 4, OUTLINE);
    px(ctx, 8, 2 + yOff, 8, 2, p.hair);
    px(ctx, 9, 2 + yOff, 5, 1, p.hairLight);
    px(ctx, 8, 4 + yOff, 2, 1, p.hair);
    px(ctx, 14, 4 + yOff, 2, 1, p.hair);
    if (p.hairStyle === 'quiff') {
      px(ctx, 9, 1 + yOff, 5, 1, p.hairLight);
    } else if (p.hairStyle === 'bun') {
      px(ctx, 10, 0 + yOff, 4, 2, p.hair);
    } else if (p.hairStyle === 'curly') {
      px(ctx, 7, 1 + yOff, 10, 3, p.hair);
      px(ctx, 7, 4 + yOff, 1, 3, p.hairShadow);
      px(ctx, 16, 4 + yOff, 1, 3, p.hairShadow);
    } else if (p.hairStyle === 'long' || p.hairStyle === 'braids') {
      px(ctx, 7, 4 + yOff, 1, 7, p.hair);
      px(ctx, 16, 4 + yOff, 1, 7, p.hairShadow);
    }
  }

  // Tactical cyan forehead goggles (reference hero trademark)
  if (p.goggles) {
    px(ctx, 8, 2 + yOff, 8, 2, '#1E2430');
    px(ctx, 9, 2 + yOff, 2, 2, '#57C8C5');
    px(ctx, 13, 2 + yOff, 2, 2, '#57C8C5');
    px(ctx, 9, 2 + yOff, 1, 1, '#C6FAF8');
    px(ctx, 13, 2 + yOff, 1, 1, '#C6FAF8');
  }

  // Over-ear studio headphones (Train commuter style)
  if (p.headphones) {
    px(ctx, 7, 1 + yOff, 10, 1, '#E2E8F0');
    px(ctx, 5, 6 + yOff, 2, 5, OUTLINE);
    px(ctx, 17, 6 + yOff, 2, 5, OUTLINE);
    px(ctx, 5, 7 + yOff, 2, 3, '#F8FAFC');
    px(ctx, 17, 7 + yOff, 2, 3, '#CBD5E1');
  }

  // Reading glasses / respirator / beard / mouth
  if (p.glasses) {
    px(ctx, 8, 7 + yOff, 3, 2, '#1E293B');
    px(ctx, 13, 7 + yOff, 3, 2, '#1E293B');
    px(ctx, 11, 7 + yOff, 2, 1, '#64748B');
    px(ctx, 9, 7 + yOff, 2, 1, '#94A3B8');
    px(ctx, 13, 7 + yOff, 2, 1, '#94A3B8');
  }

  if (p.respirator) {
    px(ctx, 8, 9 + yOff, 8, 4, OUTLINE);
    px(ctx, 9, 10 + yOff, 6, 2, '#475569');
    px(ctx, 11, 10 + yOff, 2, 2, '#1E293B');
    px(ctx, 8, 10 + yOff, 1, 2, p.accent);
    px(ctx, 15, 10 + yOff, 1, 2, p.accent);
  } else if (p.beard === 'beard') {
    px(ctx, 8, 9 + yOff, 8, 3, p.hairShadow);
    px(ctx, 10, 10 + yOff, 4, 1, '#7A4633');
  } else if (p.beard === 'mustache') {
    px(ctx, 9, 10 + yOff, 6, 1, p.hairShadow);
    px(ctx, 10, 11 + yOff, 4, 1, '#7A4633');
  } else if (p.beard === 'stubble') {
    px(ctx, 8, 10 + yOff, 8, 2, 'rgba(30, 20, 18, 0.25)');
    px(ctx, 10, 11 + yOff, 4, 1, '#7A4633');
  } else {
    px(ctx, 10, 11 + yOff, 4, 1, '#7A4633');
  }

  // Neck shadow
  px(ctx, 10, 13 + yOff, 4, 1, p.skinShadow);
  void breathArm;
}

function drawTorsoAndLegsFront(ctx: CanvasRenderingContext2D, p: ResolvedProfile, yOff: number) {
  // Torso outline & coat block
  px(ctx, 4, 14 + yOff, 16, 13, OUTLINE);
  px(ctx, 5, 14 + yOff, 14, 12, p.coat);
  px(ctx, 8, 15 + yOff, 8, 10, p.coat);
  px(ctx, 11, 14 + yOff, 2, 11, p.coatShadow); // center jacket seam

  // High collar or crimson scarf
  if (p.scarfColor) {
    px(ctx, 8, 13 + yOff, 8, 3, OUTLINE);
    px(ctx, 9, 14 + yOff, 6, 2, p.scarfColor);
    px(ctx, 10, 14 + yOff, 3, 1, shiftHex(p.scarfColor, 20));
  } else {
    px(ctx, 8, 13 + yOff, 8, 2, OUTLINE);
    px(ctx, 9, 14 + yOff, 6, 1, p.shirtColor || '#8E6446');
  }

  drawShoulderRivetsFront(ctx, p, yOff);

  // Amber jacket accents (vertical badge + pocket bar)
  px(ctx, 8, 17 + yOff, 2, 2, p.accent);
  px(ctx, 9, 16 + yOff, 1, 4, p.accent);
  px(ctx, 13, 18 + yOff, 3, 1, p.accent);

  // Apron override if vendor/baker
  if (p.apronColor) {
    px(ctx, 8, 20 + yOff, 8, 7, p.apronColor);
  }

  // Belt + brass buckle
  px(ctx, 7, 24 + yOff, 10, 2, '#4A2B18');
  px(ctx, 11, 24 + yOff, 2, 2, p.accent);

  // Arms & hands at sides
  px(ctx, 5, 19 + yOff, 2, 5, p.coatShadow);
  px(ctx, 17, 19 + yOff, 2, 5, p.coatShadow);
  px(ctx, 5, 24 + yOff, 2, 1, '#54301C');
  px(ctx, 17, 24 + yOff, 2, 1, '#54301C');
  px(ctx, 5, 25 + yOff, 2, 2, p.skin);
  px(ctx, 17, 25 + yOff, 2, 2, p.skin);

  // Optional crossbody leather satchel (Row 2 Col 3)
  if (p.hasSatchel) {
    for (let s = 0; s < 9; s += 1) {
      px(ctx, 15 - s, 15 + yOff + s, 2, 1, '#6E4326');
    }
    px(ctx, 4, 24 + yOff, 5, 6, OUTLINE);
    px(ctx, 5, 25 + yOff, 3, 4, '#6E4326');
    px(ctx, 6, 26 + yOff, 1, 1, p.accent);
    // Right forearm bent gently holding strap
    px(ctx, 8, 21 + yOff, 2, 2, p.skin);
  }

  // Cargo pants (y = 27..38) + boots (y = 39..43)
  px(ctx, 7, 27, 10, 4, OUTLINE);
  px(ctx, 8, 27, 8, 4, p.pants);
  // Left & right legs
  px(ctx, 7, 31, 4, 9, OUTLINE);
  px(ctx, 13, 31, 4, 9, OUTLINE);
  px(ctx, 8, 31, 3, 8, p.pants);
  px(ctx, 13, 31, 3, 8, p.pants);
  // Cargo pockets
  px(ctx, 7, 32, 1, 3, p.pantsLight);
  px(ctx, 16, 32, 1, 3, p.pantsLight);
  // Boots + amber top trim + sole
  px(ctx, 7, 39, 4, 5, OUTLINE);
  px(ctx, 13, 39, 4, 5, OUTLINE);
  px(ctx, 8, 39, 3, 1, DEFAULT_BOOT_TRIM);
  px(ctx, 13, 39, 3, 1, DEFAULT_BOOT_TRIM);
  px(ctx, 8, 40, 3, 2, p.boot);
  px(ctx, 13, 40, 3, 2, p.boot);
  px(ctx, 7, 42, 4, 2, '#1A1318');
  px(ctx, 13, 42, 4, 2, '#1A1318');
}

function drawBackFrame(ctx: CanvasRenderingContext2D, p: ResolvedProfile) {
  px(ctx, 7, 2, 10, 12, OUTLINE);
  if (p.hatStyle !== 'none') {
    px(ctx, 8, 2, 8, 4, p.hatColor);
    px(ctx, 8, 6, 8, 7, p.hair);
  } else if (p.hairStyle === 'bald') {
    px(ctx, 8, 3, 8, 10, p.skinShadow);
  } else {
    px(ctx, 8, 2, 8, 11, p.hair);
    px(ctx, 9, 3, 6, 2, p.hairLight);
  }
  px(ctx, 8, 12, 8, 1, p.hairShadow);

  // Torso back
  px(ctx, 4, 14, 16, 13, OUTLINE);
  px(ctx, 5, 14, 14, 12, p.coat);
  drawShoulderRivetsFront(ctx, p, 0);
  px(ctx, 8, 19, 8, 1, p.accent);
  px(ctx, 7, 24, 10, 2, '#4A2B18');
  px(ctx, 5, 19, 2, 5, p.coatShadow);
  px(ctx, 17, 19, 2, 5, p.coatShadow);
  px(ctx, 5, 25, 2, 2, p.skinShadow);
  px(ctx, 17, 25, 2, 2, p.skinShadow);

  // Legs back
  px(ctx, 7, 27, 10, 4, OUTLINE);
  px(ctx, 8, 27, 8, 4, p.pantsShadow);
  px(ctx, 7, 31, 4, 13, OUTLINE);
  px(ctx, 13, 31, 4, 13, OUTLINE);
  px(ctx, 8, 31, 3, 8, p.pantsShadow);
  px(ctx, 13, 31, 3, 8, p.pantsShadow);
  px(ctx, 8, 39, 3, 1, DEFAULT_BOOT_TRIM);
  px(ctx, 13, 39, 3, 1, DEFAULT_BOOT_TRIM);
  px(ctx, 8, 40, 3, 2, p.boot);
  px(ctx, 13, 40, 3, 2, p.boot);
}

function drawSideHead(
  ctx: CanvasRenderingContext2D,
  p: ResolvedProfile,
  hx: number,
  yOff: number,
  opts: { tired?: boolean; closedEyes?: boolean; intenseBrow?: boolean; hitSparks?: boolean } = {}
) {
  px(ctx, 7 + hx, 2 + yOff, 9, 12, OUTLINE);
  px(ctx, 15 + hx, 7 + yOff, 2, 3, OUTLINE);
  px(ctx, 8 + hx, 4 + yOff, 7, 8, p.skin);
  px(ctx, 15 + hx, 8 + yOff, 1, 2, p.skin);
  px(ctx, 8 + hx, 11 + yOff, 7, 1, p.skinShadow);
  px(ctx, 9 + hx, 7 + yOff, 2, 2, p.skinShadow);

  px(ctx, 13 + hx, 6 + yOff, 2, 1, opts.intenseBrow ? OUTLINE : p.hairShadow);
  if (opts.closedEyes) {
    px(ctx, 12 + hx, 8 + yOff, 3, 1, OUTLINE);
  } else {
    px(ctx, 13 + hx, 7 + yOff, 2, 2, OUTLINE);
    px(ctx, 13 + hx, 7 + yOff, 1, 1, '#F1ECE1');
  }

  if (p.hatStyle === 'baker') {
    px(ctx, 7 + hx, 0 + yOff, 9, 5, OUTLINE);
    px(ctx, 8 + hx, 1 + yOff, 7, 3, '#F1F5F9');
  } else if (p.hatStyle === 'guard' || p.hatStyle === 'operator' || p.hatStyle === 'cap') {
    px(ctx, 7 + hx, 1 + yOff, 9, 4, OUTLINE);
    px(ctx, 8 + hx, 2 + yOff, 7, 2, p.hatColor);
    px(ctx, 12 + hx, 4 + yOff, 6, 1, OUTLINE);
  } else if (p.hatStyle === 'hood') {
    px(ctx, 6 + hx, 1 + yOff, 10, 11, OUTLINE);
    px(ctx, 7 + hx, 2 + yOff, 8, 2, p.hatColor);
    px(ctx, 7 + hx, 4 + yOff, 4, 8, p.hatColor);
    px(ctx, 11 + hx, 4 + yOff, 4, 8, p.skin);
    px(ctx, 13 + hx, 7 + yOff, 2, 2, OUTLINE);
    px(ctx, 13 + hx, 7 + yOff, 1, 1, '#F1ECE1');
  } else if (p.hatStyle === 'bandana') {
    px(ctx, 7 + hx, 2 + yOff, 9, 3, OUTLINE);
    px(ctx, 8 + hx, 2 + yOff, 7, 2, '#B91C1C');
  } else if (p.hairStyle !== 'bald') {
    px(ctx, 7 + hx, 1 + yOff, 9, 4, OUTLINE);
    px(ctx, 8 + hx, 2 + yOff, 7, 2, p.hair);
    px(ctx, 8 + hx, 4 + yOff, 3, 6, p.hair);
    if (p.hairStyle === 'bun') {
      px(ctx, 5 + hx, 3 + yOff, 3, 3, p.hair);
    } else if (p.hairStyle === 'quiff') {
      px(ctx, 9 + hx, 1 + yOff, 5, 1, p.hairLight);
    }
  }

  if (p.goggles) {
    px(ctx, 11 + hx, 2 + yOff, 5, 2, '#1E2430');
    px(ctx, 12 + hx, 2 + yOff, 3, 2, '#57C8C5');
    px(ctx, 13 + hx, 2 + yOff, 1, 1, '#C6FAF8');
  }
  if (p.respirator) {
    px(ctx, 12 + hx, 9 + yOff, 4, 3, '#475569');
    px(ctx, 13 + hx, 10 + yOff, 2, 1, p.accent);
  } else if (p.beard === 'beard') {
    px(ctx, 11 + hx, 10 + yOff, 4, 2, p.hairShadow);
  }
  if (opts.tired) {
    px(ctx, 10 + hx, 5 + yOff, 1, 2, '#38BDF8');
  }
  if (opts.hitSparks) {
    px(ctx, 18 + hx, 3 + yOff, 2, 1, '#E2E8F0');
    px(ctx, 19 + hx, 5 + yOff, 3, 1, '#FEF3C7');
    px(ctx, 18 + hx, 7 + yOff, 2, 1, '#E2E8F0');
  }
}

function drawSidePoseFrame(
  ctx: CanvasRenderingContext2D,
  p: ResolvedProfile,
  opts: { legMode: 'idle' | 'strideA' | 'passA' | 'strideB' | 'passB' | 'runA' | 'runB'; yOff?: number; lean?: number; tired?: boolean }
) {
  const yOff = opts.yOff ?? 0;
  const hx = opts.lean ?? 0;

  // 1. Optional backpack on back side (left side since sprite faces RIGHT)
  if (p.hasBackpack) {
    px(ctx, 4 + hx, 15 + yOff, 4, 10, OUTLINE);
    px(ctx, 5 + hx, 16 + yOff, 2, 8, '#74432A');
    px(ctx, 5 + hx, 18 + yOff, 3, 1, p.accent);
  }

  // 2. Legs first so jacket hem sits cleanly over hips
  const legMode = opts.legMode;
  if (legMode === 'idle' || legMode === 'passA' || legMode === 'passB') {
    const split = legMode === 'idle' ? 0 : legMode === 'passA' ? 1 : -1;
    // Back leg
    px(ctx, 9 + split, 27, 5, 12, OUTLINE);
    px(ctx, 10 + split, 27, 3, 11, p.pantsShadow);
    px(ctx, 9 + split, 39, 6, 5, OUTLINE);
    px(ctx, 10 + split, 39, 4, 1, DEFAULT_BOOT_TRIM);
    px(ctx, 10 + split, 40, 4, 3, p.boot);
    // Front leg
    px(ctx, 10 - split, 27, 5, 12, OUTLINE);
    px(ctx, 11 - split, 27, 3, 11, p.pants);
    px(ctx, 11 - split, 32, 2, 3, p.pantsLight);
    px(ctx, 10 - split, 39, 6, 5, OUTLINE);
    px(ctx, 11 - split, 39, 4, 1, DEFAULT_BOOT_TRIM);
    px(ctx, 11 - split, 40, 4, 3, p.boot);
  } else {
    const wide = legMode === 'runA' || legMode === 'runB' ? 1 : 0;
    const isA = legMode === 'strideA' || legMode === 'runA';
    // Trailing leg
    for (let i = 0; i < 11; i += 1) {
      const lx = Math.round(10 - (i * (3 + wide)) / 10);
      px(ctx, lx, 27 + i, 4, 1, OUTLINE);
      px(ctx, lx + 1, 27 + i, 2, 1, isA ? p.pantsShadow : p.pants);
    }
    px(ctx, 6 - wide, 38, 5, 5, OUTLINE);
    px(ctx, 7 - wide, 38, 3, 1, DEFAULT_BOOT_TRIM);
    px(ctx, 7 - wide, 39, 3, 3, p.boot);

    // Leading leg forward
    for (let i = 0; i < 11; i += 1) {
      const rx = Math.round(11 + (i * (4 + wide)) / 10);
      px(ctx, rx, 27 + i, 4, 1, OUTLINE);
      px(ctx, rx + 1, 27 + i, 2, 1, isA ? p.pants : p.pantsShadow);
    }
    px(ctx, 14 + wide, 32, 2, 3, p.pantsLight);
    px(ctx, 14 + wide, 39, 6, 5, OUTLINE);
    px(ctx, 15 + wide, 39, 4, 1, DEFAULT_BOOT_TRIM);
    px(ctx, 15 + wide, 40, 4, 3, p.boot);
  }

  // 3. Back arm when swinging forward (behind torso)
  if (legMode === 'strideA' || legMode === 'runA') {
    px(ctx, 14 + hx, 17 + yOff, 4, 5, OUTLINE);
    px(ctx, 15 + hx, 18 + yOff, 2, 3, p.coatShadow);
    px(ctx, 16 + hx, 21 + yOff, 2, 2, p.skinShadow);
  }

  // 4. Side torso (structured rectangular jacket + shoulder pad + amber bar)
  px(ctx, 7 + hx, 14 + yOff, 9, 13, OUTLINE);
  px(ctx, 8 + hx, 14 + yOff, 7, 12, p.coat);
  if (p.scarfColor) {
    px(ctx, 8 + hx, 13 + yOff, 7, 3, OUTLINE);
    px(ctx, 9 + hx, 14 + yOff, 6, 2, p.scarfColor);
  } else {
    px(ctx, 8 + hx, 13 + yOff, 7, 2, OUTLINE);
  }
  px(ctx, 13 + hx, 18 + yOff, 2, 1, p.accent);
  if (p.apronColor) {
    px(ctx, 10 + hx, 20 + yOff, 5, 7, p.apronColor);
  }
  px(ctx, 8 + hx, 24 + yOff, 7, 2, '#4A2B18');
  px(ctx, 14 + hx, 24 + yOff, 1, 2, p.accent);

  // Side shoulder pad + rivets
  px(ctx, 9 + hx, 14 + yOff, 4, 4, p.shoulder);
  px(ctx, 10 + hx, 15 + yOff, 1, 1, '#CBD5E1');
  px(ctx, 12 + hx, 15 + yOff, 1, 1, '#94A3B8');

  // 5. Front arm swing (or relaxed side arm)
  if (legMode === 'strideA' || legMode === 'runA') {
    px(ctx, 6 + hx, 18 + yOff, 4, 7, OUTLINE);
    px(ctx, 7 + hx, 18 + yOff, 2, 5, p.coatShadow);
    px(ctx, 6 + hx, 23 + yOff, 2, 2, p.skin);
  } else if (legMode === 'strideB' || legMode === 'runB') {
    px(ctx, 13 + hx, 18 + yOff, 5, 6, OUTLINE);
    px(ctx, 14 + hx, 18 + yOff, 3, 4, p.coatLight);
    px(ctx, 16 + hx, 22 + yOff, 2, 2, p.skin);
  } else {
    px(ctx, 9 + hx, 18 + yOff, 4, 8, OUTLINE);
    px(ctx, 10 + hx, 18 + yOff, 2, 6, p.coatLight);
    px(ctx, 10 + hx, 24 + yOff, 2, 2, p.skin);
  }

  // 6. Side head (square profile facing RIGHT)
  drawSideHead(ctx, p, hx, yOff, { tired: opts.tired });
}

function drawSeatedFrontFrame(ctx: CanvasRenderingContext2D, p: ResolvedProfile, breathOff: number) {
  const yOff = 4 + breathOff;
  drawHeadFront(ctx, p, yOff);

  // Compact seated torso with same jacket, riveted shoulder pads & trims
  px(ctx, 4, 14 + yOff, 16, 12, OUTLINE);
  px(ctx, 5, 14 + yOff, 14, 11, p.coat);
  px(ctx, 11, 14 + yOff, 2, 10, p.coatShadow);
  if (p.scarfColor) {
    px(ctx, 8, 13 + yOff, 8, 3, OUTLINE);
    px(ctx, 9, 14 + yOff, 6, 2, p.scarfColor);
  } else {
    px(ctx, 8, 13 + yOff, 8, 2, OUTLINE);
    px(ctx, 9, 14 + yOff, 6, 1, p.shirtColor || '#8E6446');
  }
  drawShoulderRivetsFront(ctx, p, yOff);
  px(ctx, 8, 17 + yOff, 2, 2, p.accent);
  px(ctx, 9, 16 + yOff, 1, 3, p.accent);
  px(ctx, 13, 18 + yOff, 3, 1, p.accent);
  if (p.apronColor) {
    px(ctx, 8, 20 + yOff, 8, 5, p.apronColor);
  }
  px(ctx, 5, 19 + yOff, 2, 5, p.coatShadow);
  px(ctx, 17, 19 + yOff, 2, 5, p.coatShadow);

  // Bent lap & thighs + hands resting on knees
  px(ctx, 6, 29, 12, 6, OUTLINE);
  px(ctx, 7, 30, 10, 4, p.pants);
  px(ctx, 7, 30, 10, 1, p.pantsLight);
  px(ctx, 7, 27 + breathOff, 3, 2, p.skin);
  px(ctx, 14, 27 + breathOff, 3, 2, p.skin);

  // Shins dropping straight to work boots at y=43
  px(ctx, 7, 35, 4, 5, OUTLINE);
  px(ctx, 13, 35, 4, 5, OUTLINE);
  px(ctx, 8, 35, 3, 4, p.pants);
  px(ctx, 13, 35, 3, 4, p.pants);
  px(ctx, 7, 39, 4, 5, OUTLINE);
  px(ctx, 13, 39, 4, 5, OUTLINE);
  px(ctx, 8, 39, 3, 1, DEFAULT_BOOT_TRIM);
  px(ctx, 13, 39, 3, 1, DEFAULT_BOOT_TRIM);
  px(ctx, 8, 40, 3, 2, p.boot);
  px(ctx, 13, 40, 3, 2, p.boot);
  px(ctx, 7, 42, 4, 2, '#1A1318');
  px(ctx, 13, 42, 4, 2, '#1A1318');
}

function drawSeatedBackFrame(ctx: CanvasRenderingContext2D, p: ResolvedProfile, breathOff: number) {
  ctx.save();
  ctx.translate(0, 4 + breathOff);
  drawBackFrame(ctx, p);
  ctx.restore();
  ctx.clearRect(0, 27, 24, 17);
  // Coxas dobradas e pernas apoiadas no banco, vistas por trás.
  px(ctx, 6, 27, 12, 8, OUTLINE);
  px(ctx, 7, 28, 10, 6, p.pantsShadow);
  px(ctx, 7, 35, 4, 5, OUTLINE);
  px(ctx, 13, 35, 4, 5, OUTLINE);
  px(ctx, 8, 35, 3, 4, p.pantsShadow);
  px(ctx, 13, 35, 3, 4, p.pantsShadow);
  px(ctx, 7, 39, 4, 5, OUTLINE);
  px(ctx, 13, 39, 4, 5, OUTLINE);
  px(ctx, 8, 39, 3, 1, DEFAULT_BOOT_TRIM);
  px(ctx, 13, 39, 3, 1, DEFAULT_BOOT_TRIM);
  px(ctx, 8, 40, 3, 2, p.boot);
  px(ctx, 13, 40, 3, 2, p.boot);
}

function drawCombatPoseFrame(
  ctx: CanvasRenderingContext2D,
  p: ResolvedProfile,
  variant: 'guard' | 'jab' | 'hook' | 'block' | 'hit',
  yOff: number
) {
  const lean = variant === 'jab' ? 1 : variant === 'hook' ? 2 : variant === 'hit' ? -2 : 0;
  const bodyY = yOff + (variant === 'block' || variant === 'hit' ? 1 : 0);
  const fw = p.hasGloves ? 4 : 3;
  const fh = p.hasGloves ? 4 : 3;

  const drawFist = (fx: number, fy: number, shaded: boolean) => {
    px(ctx, fx, fy, fw, fh, OUTLINE);
    px(ctx, fx + 1, fy + 1, fw - 2, fh - 2, shaded ? p.gloveShadow : p.glove);
    if (p.hasGloves) {
      px(ctx, fx + 1, fy + 1, 1, 1, p.gloveLight);
    }
  };

  // 1. Athletic boxing / combat stance legs (Row 3 Col 1..3 silhouette)
  const backLegCol = p.trunks ? p.skinShadow : p.pantsShadow;
  const frontLegCol = p.trunks ? p.skin : p.pants;
  for (let i = 0; i < 12; i += 1) {
    const lx = Math.round(9 + lean * 0.5 - (i * 3) / 11);
    const rx = Math.round(12 + lean * 0.5 + (i * 4) / 11);
    px(ctx, lx, 27 + i, 4, 1, OUTLINE);
    px(ctx, lx + 1, 27 + i, 2, 1, backLegCol);
    px(ctx, rx, 27 + i, 4, 1, OUTLINE);
    px(ctx, rx + 1, 27 + i, 2, 1, frontLegCol);
  }
  if (p.trunks) {
    px(ctx, 7 + lean, 25 + bodyY, 9, 5, OUTLINE);
    px(ctx, 8 + lean, 26 + bodyY, 7, 3, p.trunks);
    px(ctx, 8 + lean, 26 + bodyY, 7, 1, p.accent);
  } else {
    px(ctx, 7 + lean, 27, 9, 3, OUTLINE);
    px(ctx, 8 + lean, 27, 7, 3, p.pants);
    px(ctx, 14, 32, 2, 3, p.pantsLight);
  }
  // Combat / work boots planted at y=43
  px(ctx, 5, 39, 6, 5, OUTLINE);
  px(ctx, 6, 39, 4, 1, p.trunks ? '#E2E8F0' : DEFAULT_BOOT_TRIM);
  px(ctx, 6, 40, 4, 2, p.boot);
  px(ctx, 14, 39, 6, 5, OUTLINE);
  px(ctx, 15, 39, 4, 1, p.trunks ? '#E2E8F0' : DEFAULT_BOOT_TRIM);
  px(ctx, 15, 40, 4, 2, p.boot);

  // 2. Rear arm + fist/glove behind torso
  if (variant === 'hit') {
    px(ctx, 5 + lean, 16 + bodyY, 4, 6, OUTLINE);
    px(ctx, 6 + lean, 17 + bodyY, 2, 4, p.topColor === null ? p.skinShadow : p.coatShadow);
    drawFist(4 + lean, 20 + bodyY, true);
  } else {
    const ry = variant === 'block' ? 9 + bodyY : 11 + bodyY;
    const rx = variant === 'jab' || variant === 'hook' ? 12 + lean : 15 + lean;
    px(ctx, 11 + lean, 14 + bodyY, 4, 4, OUTLINE);
    drawFist(rx, ry, true);
  }

  // 3. Upper torso (bare-chested fighter, singlet top, or armored street jacket)
  px(ctx, 7 + lean, 14 + bodyY, 9, 12, OUTLINE);
  if (p.topColor === null) {
    px(ctx, 8 + lean, 14 + bodyY, 7, 11, p.skin);
    px(ctx, 8 + lean, 14 + bodyY, 2, 11, p.skinShadow);
    px(ctx, 12 + lean, 17 + bodyY, 3, 1, p.skinShadow);
  } else if (p.topColor) {
    px(ctx, 8 + lean, 14 + bodyY, 7, 11, p.topColor);
    px(ctx, 10 + lean, 14 + bodyY, 3, 2, p.skin);
    px(ctx, 12 + lean, 18 + bodyY, 3, 1, p.accent);
  } else {
    px(ctx, 8 + lean, 14 + bodyY, 7, 11, p.coat);
    px(ctx, 9 + lean, 14 + bodyY, 4, 4, p.shoulder);
    px(ctx, 10 + lean, 15 + bodyY, 1, 1, '#CBD5E1');
    px(ctx, 13 + lean, 18 + bodyY, 2, 1, p.accent);
    px(ctx, 8 + lean, 23 + bodyY, 7, 2, '#4A2B18');
  }

  // 4. Head (same canonical square 24x44 proportions)
  drawSideHead(ctx, p, lean, bodyY, {
    intenseBrow: variant !== 'hit',
    closedEyes: variant === 'hit',
    hitSparks: variant === 'hit',
  });

  // 5. Front arm + fist/glove
  const sleeveCol = p.topColor !== undefined ? p.skin : p.coatLight;
  if (variant === 'jab') {
    px(ctx, 10 + lean, 13 + bodyY, 10, 4, OUTLINE);
    px(ctx, 11 + lean, 14 + bodyY, 8, 2, sleeveCol);
    drawFist(19 + lean, 12 + bodyY, false);
  } else if (variant === 'hook') {
    px(ctx, 10 + lean, 13 + bodyY, 7, 3, OUTLINE);
    px(ctx, 11 + lean, 14 + bodyY, 5, 2, sleeveCol);
    px(ctx, 16 + lean, 10 + bodyY, 4, 5, OUTLINE);
    px(ctx, 17 + lean, 11 + bodyY, 2, 3, sleeveCol);
    drawFist(18 + lean, 9 + bodyY, false);
  } else if (variant === 'block') {
    px(ctx, 10 + lean, 14 + bodyY, 6, 4, OUTLINE);
    px(ctx, 11 + lean, 15 + bodyY, 4, 2, sleeveCol);
    drawFist(14 + lean, 9 + bodyY, false);
  } else if (variant === 'hit') {
    px(ctx, 13 + lean, 15 + bodyY, 5, 5, OUTLINE);
    px(ctx, 14 + lean, 16 + bodyY, 3, 3, sleeveCol);
    drawFist(17 + lean, 19 + bodyY, false);
  } else {
    px(ctx, 9 + lean, 15 + bodyY, 5, 5, OUTLINE);
    px(ctx, 10 + lean, 16 + bodyY, 3, 3, sleeveCol);
    px(ctx, 13 + lean, 13 + bodyY, 4, 4, OUTLINE);
    px(ctx, 14 + lean, 14 + bodyY, 2, 2, sleeveCol);
    drawFist(15 + lean, 10 + bodyY, false);
  }
}

function drawKoPoseFrame(ctx: CanvasRenderingContext2D, p: ResolvedProfile) {
  // Grounded KO silhouette along bottom mat y=34..43
  px(ctx, 2, 34, 8, 9, OUTLINE);
  px(ctx, 3, 35, 6, 7, p.skin);
  px(ctx, 2, 35, 3, 6, p.hair);
  px(ctx, 5, 37, 2, 1, OUTLINE);

  px(ctx, 9, 35, 7, 8, OUTLINE);
  px(ctx, 10, 36, 5, 6, p.topColor === null ? p.skin : p.topColor || p.coat);

  px(ctx, 15, 36, 7, 7, OUTLINE);
  px(ctx, 16, 37, 3, 5, p.trunks || p.pants);
  px(ctx, 19, 37, 3, 5, p.trunks ? p.skin : p.pantsShadow);

  px(ctx, 21, 36, 3, 7, OUTLINE);
  px(ctx, 22, 37, 1, 5, p.boot);

  px(ctx, 10, 32, 4, 4, OUTLINE);
  px(ctx, 11, 33, 2, 2, p.glove);
}

function toFlatSilhouette(source: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const { canvas, ctx } = createFrameCanvas();
  ctx.drawImage(source, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';
  return canvas;
}

/**
 * Builds or retrieves a cached 24x44 canonical sprite sheet for any protagonist or NPC.
 */
export function getUnifiedSpriteSheet(profile: UnifiedCharacterProfile): UnifiedSpriteSheet {
  const cacheKey = JSON.stringify(profile);
  const hit = spriteCache.get(cacheKey);
  if (hit) return hit;

  const p = normalizeProfile(profile);

  const f0 = createFrameCanvas();
  drawHeadFront(f0.ctx, p, 0);
  drawTorsoAndLegsFront(f0.ctx, p, 0);

  const f1 = createFrameCanvas();
  drawHeadFront(f1.ctx, p, 1);
  drawTorsoAndLegsFront(f1.ctx, p, 1);

  const b0 = createFrameCanvas();
  drawBackFrame(b0.ctx, p);

  const si0 = createFrameCanvas();
  drawSidePoseFrame(si0.ctx, p, { legMode: 'idle', yOff: 0 });
  const si1 = createFrameCanvas();
  drawSidePoseFrame(si1.ctx, p, { legMode: 'idle', yOff: 1 });

  const sw0 = createFrameCanvas();
  drawSidePoseFrame(sw0.ctx, p, { legMode: 'strideA', yOff: 0 });
  const sw1 = createFrameCanvas();
  drawSidePoseFrame(sw1.ctx, p, { legMode: 'passA', yOff: -1 });
  const sw2 = createFrameCanvas();
  drawSidePoseFrame(sw2.ctx, p, { legMode: 'strideB', yOff: 0 });
  const sw3 = createFrameCanvas();
  drawSidePoseFrame(sw3.ctx, p, { legMode: 'passB', yOff: -1 });

  const sr0 = createFrameCanvas();
  drawSidePoseFrame(sr0.ctx, p, { legMode: 'runA', yOff: 0, lean: 1 });
  const sr1 = createFrameCanvas();
  drawSidePoseFrame(sr1.ctx, p, { legMode: 'passA', yOff: -1, lean: 1 });
  const sr2 = createFrameCanvas();
  drawSidePoseFrame(sr2.ctx, p, { legMode: 'runB', yOff: 0, lean: 1 });
  const sr3 = createFrameCanvas();
  drawSidePoseFrame(sr3.ctx, p, { legMode: 'passB', yOff: -1, lean: 1 });

  const st0 = createFrameCanvas();
  drawSidePoseFrame(st0.ctx, p, { legMode: 'idle', yOff: 1, tired: true });
  const st1 = createFrameCanvas();
  drawSidePoseFrame(st1.ctx, p, { legMode: 'idle', yOff: 2, tired: true });

  const sf0 = createFrameCanvas();
  drawSeatedFrontFrame(sf0.ctx, p, 0);
  const sf1 = createFrameCanvas();
  drawSeatedFrontFrame(sf1.ctx, p, 1);

  const sb0 = createFrameCanvas();
  drawSeatedBackFrame(sb0.ctx, p, 0);
  const sb1 = createFrameCanvas();
  drawSeatedBackFrame(sb1.ctx, p, 1);

  const cg0 = createFrameCanvas();
  drawCombatPoseFrame(cg0.ctx, p, 'guard', 0);
  const cg1 = createFrameCanvas();
  drawCombatPoseFrame(cg1.ctx, p, 'guard', 1);

  const cjab = createFrameCanvas();
  drawCombatPoseFrame(cjab.ctx, p, 'jab', 0);
  const chook = createFrameCanvas();
  drawCombatPoseFrame(chook.ctx, p, 'hook', 0);
  const cblk = createFrameCanvas();
  drawCombatPoseFrame(cblk.ctx, p, 'block', 0);
  const chit = createFrameCanvas();
  drawCombatPoseFrame(chit.ctx, p, 'hit', 0);
  const cko = createFrameCanvas();
  drawKoPoseFrame(cko.ctx, p);

  const silF = toFlatSilhouette(f0.canvas, p.silhouetteColor);
  const silS = toFlatSilhouette(si0.canvas, p.silhouetteColor);

  const makeFlatList = (list: HTMLCanvasElement[]) => list.map((c) => toFlatSilhouette(c, p.silhouetteColor));

  const frontIdle = p.silhouetteOnly ? [silF, silF] : [f0.canvas, f1.canvas];
  const backIdle = p.silhouetteOnly ? [silF] : [b0.canvas];
  const sideIdle = p.silhouetteOnly ? [silS, silS] : [si0.canvas, si1.canvas];
  const sideWalk = p.silhouetteOnly
    ? makeFlatList([sw0.canvas, sw1.canvas, sw2.canvas, sw3.canvas])
    : [sw0.canvas, sw1.canvas, sw2.canvas, sw3.canvas];
  const sideRun = p.silhouetteOnly
    ? makeFlatList([sr0.canvas, sr1.canvas, sr2.canvas, sr3.canvas])
    : [sr0.canvas, sr1.canvas, sr2.canvas, sr3.canvas];
  const sideTired = p.silhouetteOnly ? [silS, silS] : [st0.canvas, st1.canvas];
  const seatedFront = p.silhouetteOnly ? [silF, silF] : [sf0.canvas, sf1.canvas];
  const seatedBack = p.silhouetteOnly ? [silF, silF] : [sb0.canvas, sb1.canvas];
  const combatGuard = p.silhouetteOnly ? [silS, silS] : [cg0.canvas, cg1.canvas];
  const combatJab = p.silhouetteOnly ? [silS] : [cjab.canvas];
  const combatHook = p.silhouetteOnly ? [silS] : [chook.canvas];
  const combatBlock = p.silhouetteOnly ? [silS] : [cblk.canvas];
  const combatHit = p.silhouetteOnly ? [silS] : [chit.canvas];
  const combatKo = p.silhouetteOnly ? [silS] : [cko.canvas];

  const sheet: UnifiedSpriteSheet = {
    width: UNIFIED_BASE_PROPORTIONS.logicalWidth,
    height: UNIFIED_BASE_PROPORTIONS.logicalHeight,
    frontIdle,
    backIdle,
    sideIdle,
    sideWalk,
    sideRun,
    sideTired,
    seatedFront,
    seatedBack,
    combatGuard,
    combatJab,
    combatHook,
    combatBlock,
    combatHit,
    combatKo,
    silhouetteFront: [silF],
    silhouetteSide: [silS],
    idle: sideIdle,
    walk: sideWalk,
    run: sideRun,
    tired: sideTired,
  };

  if (spriteCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = spriteCache.keys().next().value;
    if (oldestKey) spriteCache.delete(oldestKey);
  }
  spriteCache.set(cacheKey, sheet);
  return sheet;
}

/**
 * Draws any character in world/scene canvas coordinates aligned by foot baseline.
 */
export function drawUnifiedCharacter(
  ctx: CanvasRenderingContext2D,
  profile: UnifiedCharacterProfile,
  opts: DrawUnifiedCharacterOptions
) {
  const sheet = getUnifiedSpriteSheet(profile);
  const scale = opts.scale ?? 1.55;
  const pose = opts.pose ?? 'side_idle';
  const facing = opts.facing ?? 1;
  const frameMap: Record<CharacterPose, HTMLCanvasElement[]> = {
    front_idle: sheet.frontIdle,
    back_idle: sheet.backIdle,
    side_idle: sheet.sideIdle,
    side_walk: sheet.sideWalk,
    side_run: sheet.sideRun,
    side_tired: sheet.sideTired,
    seated_front: sheet.seatedFront,
    seated_back: sheet.seatedBack,
    combat_guard: sheet.combatGuard,
    combat_jab: sheet.combatJab,
    combat_hook: sheet.combatHook,
    combat_block: sheet.combatBlock,
    combat_hit: sheet.combatHit,
    combat_ko: sheet.combatKo,
    silhouette_front: sheet.silhouetteFront,
    silhouette_side: sheet.silhouetteSide,
  };
  const frames = frameMap[pose] || sheet.sideIdle;
  const idx = Math.abs(Math.floor(opts.frameIndex ?? 0)) % frames.length;
  const frame = frames[idx];
  const drawW = Math.round(sheet.width * scale);
  const drawH = Math.round(sheet.height * scale);
  const cx = Math.round(opts.x);
  const footY = Math.round(opts.footY);
  const bobY = Math.round(opts.bobY ?? 0);

  if (opts.shadow !== false) {
    const sw = Math.round(drawW * 0.72);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.fillRect(cx - Math.round(sw / 2), footY - 1, sw, Math.max(3, Math.round(scale * 2.2)));
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  ctx.translate(cx, footY - drawH + 1 + bobY);
  if (facing < 0) ctx.scale(-1, 1);
  ctx.drawImage(frame, -Math.floor(drawW / 2), 0, drawW, drawH);
  ctx.restore();
}

/**
 * Draws the large close-up frontal bust behind the Box 07 counter (Row 3 Col 4 style).
 * Shares the exact identity & clothing palette from UnifiedCharacterProfile.
 */
export function drawUnifiedCounterBust(
  ctx: CanvasRenderingContext2D,
  profile: UnifiedCharacterProfile,
  cx: number,
  counterY: number,
  t: number,
  opts?: { alpha?: number; offsetY?: number }
) {
  const p = normalizeProfile(profile);
  const baseY = Math.round(counterY + (opts?.offsetY ?? 0));
  const breathY = Math.sin(t * 2.1) > 0.55 ? -1 : 0;
  const blinking = t % 4.6 < 0.13;

  ctx.save();
  if (opts?.alpha !== undefined) ctx.globalAlpha = opts.alpha;

  // 1. Structured jacket torso (same shoulder rivets, central zipper & amber accents as sheet)
  px(ctx, cx - 26, baseY - 35 + breathY, 52, 35 - breathY, OUTLINE);
  px(ctx, cx - 24, baseY - 33 + breathY, 48, 33 - breathY, p.coat);
  px(ctx, cx - 24, baseY - 33 + breathY, 12, 2, 'rgba(232, 215, 182, 0.22)');
  px(ctx, cx + 12, baseY - 33 + breathY, 12, 2, 'rgba(232, 215, 182, 0.22)');
  px(ctx, cx + 12, baseY - 31 + breathY, 12, 31 - breathY, p.coatShadow);

  // Riveted shoulder pads (steel slate + 2 bright rivets each)
  px(ctx, cx - 25, baseY - 31 + breathY, 9, 13, OUTLINE);
  px(ctx, cx - 24, baseY - 30 + breathY, 7, 11, p.shoulder);
  px(ctx, cx - 22, baseY - 28 + breathY, 2, 2, '#CBD5E1');
  px(ctx, cx - 22, baseY - 23 + breathY, 2, 2, '#94A3B8');

  px(ctx, cx + 16, baseY - 31 + breathY, 9, 13, OUTLINE);
  px(ctx, cx + 17, baseY - 30 + breathY, 7, 11, p.shoulder);
  px(ctx, cx + 20, baseY - 28 + breathY, 2, 2, '#CBD5E1');
  px(ctx, cx + 20, baseY - 23 + breathY, 2, 2, '#94A3B8');

  // Vertical jacket center zipper/seam + amber cross & horizontal chest line (Row 3 Col 4)
  px(ctx, cx - 2, baseY - 33 + breathY, 4, 33 - breathY, OUTLINE);
  px(ctx, cx - 1, baseY - 32 + breathY, 2, 32 - breathY, '#35303C');
  px(ctx, cx - 12, baseY - 23 + breathY, 2, 10, p.accent);
  px(ctx, cx - 15, baseY - 19 + breathY, 8, 2, p.accent);
  px(ctx, cx + 5, baseY - 18 + breathY, 10, 2, p.accent);

  if (p.hasSatchel) {
    px(ctx, cx - 11, baseY - 32 + breathY, 3, 32 - breathY, '#6E3F27');
    px(ctx, cx - 11, baseY - 24 + breathY, 3, 3, p.accent);
  }
  if (p.apronColor) {
    px(ctx, cx - 13, baseY - 12 + breathY, 26, 12 - breathY, p.apronColor);
  }

  // High structured collar / scarf
  px(ctx, cx - 12, baseY - 39 + breathY, 24, 8, OUTLINE);
  if (p.scarfColor) {
    px(ctx, cx - 10, baseY - 38 + breathY, 20, 6, p.scarfColor);
  } else {
    px(ctx, cx - 10, baseY - 38 + breathY, 20, 6, '#4C362B');
    px(ctx, cx - 8, baseY - 38 + breathY, 16, 2, '#7D5841');
  }

  // 2. Neck & Square Head (exact Row 3 Col 4 proportions)
  px(ctx, cx - 5, baseY - 43, 10, 6, OUTLINE);
  px(ctx, cx - 4, baseY - 42, 8, 5, p.skinShadow);

  // Outer ears
  px(ctx, cx - 15, baseY - 60, 3, 8, OUTLINE);
  px(ctx, cx - 14, baseY - 59, 2, 6, p.skinShadow);
  px(ctx, cx + 12, baseY - 60, 3, 8, OUTLINE);
  px(ctx, cx + 12, baseY - 59, 2, 6, p.skinShadow);

  // Square jawline head box
  px(ctx, cx - 13, baseY - 72, 26, 30, OUTLINE);
  px(ctx, cx - 11, baseY - 70, 22, 26, p.skin);
  px(ctx, cx + 5, baseY - 66, 6, 22, p.skinShadow); // right cheek chiaroscuro
  px(ctx, cx - 11, baseY - 47, 22, 3, 'rgba(90, 44, 30, 0.34)'); // chin shadow

  // Hair / Hat top
  if (p.hatStyle === 'baker') {
    px(ctx, cx - 13, baseY - 82, 26, 13, OUTLINE);
    px(ctx, cx - 11, baseY - 80, 22, 9, '#F1F5F9');
    px(ctx, cx - 11, baseY - 72, 22, 2, '#CBD5E1');
  } else if (p.hatStyle === 'guard' || p.hatStyle === 'operator' || p.hatStyle === 'cap') {
    px(ctx, cx - 13, baseY - 78, 26, 10, OUTLINE);
    px(ctx, cx - 11, baseY - 77, 22, 7, p.hatColor);
    px(ctx, cx - 14, baseY - 71, 28, 3, OUTLINE);
    px(ctx, cx - 12, baseY - 70, 24, 2, shiftHex(p.hatColor, -22));
    if (p.hatStyle === 'guard' || p.hatStyle === 'operator') {
      px(ctx, cx - 3, baseY - 75, 6, 3, p.accent);
    }
  } else if (p.hatStyle === 'beanie') {
    px(ctx, cx - 13, baseY - 78, 26, 10, OUTLINE);
    px(ctx, cx - 11, baseY - 77, 22, 8, p.hatColor);
    px(ctx, cx - 11, baseY - 71, 22, 2, shiftHex(p.hatColor, 20));
  } else if (p.hatStyle === 'bandana') {
    px(ctx, cx - 13, baseY - 77, 26, 9, OUTLINE);
    px(ctx, cx - 11, baseY - 76, 22, 7, '#B91C1C');
    px(ctx, cx - 9, baseY - 72, 18, 2, '#FCA5A5');
  } else if (p.hairStyle !== 'bald') {
    px(ctx, cx - 13, baseY - 77, 26, 10, OUTLINE);
    px(ctx, cx - 11, baseY - 76, 22, 8, p.hair);
    px(ctx, cx - 8, baseY - 75, 11, 3, p.hairLight);
    px(ctx, cx - 11, baseY - 69, 4, 2, p.hair);
    px(ctx, cx + 7, baseY - 69, 4, 2, p.hairShadow);
    if (p.hairStyle === 'long' || p.hairStyle === 'braids') {
      px(ctx, cx - 13, baseY - 68, 2, 16, p.hair);
      px(ctx, cx + 11, baseY - 68, 2, 16, p.hairShadow);
    } else if (p.hairStyle === 'bun') {
      px(ctx, cx - 5, baseY - 82, 10, 6, OUTLINE);
      px(ctx, cx - 4, baseY - 81, 8, 5, p.hair);
    }
  }

  // Tactical goggles resting on hair/forehead (Row 3 Col 4 centerpiece)
  if (p.goggles) {
    px(ctx, cx - 12, baseY - 74, 24, 3, '#2D3440');
    px(ctx, cx - 10, baseY - 76, 9, 6, OUTLINE);
    px(ctx, cx + 1, baseY - 76, 9, 6, OUTLINE);
    px(ctx, cx - 9, baseY - 75, 7, 4, '#566170');
    px(ctx, cx + 2, baseY - 75, 7, 4, '#566170');
    px(ctx, cx - 8, baseY - 74, 5, 2, '#57C8C5');
    px(ctx, cx + 3, baseY - 74, 5, 2, '#57C8C5');
    px(ctx, cx - 7, baseY - 74, 2, 1, '#C6FAF8');
    px(ctx, cx + 4, baseY - 74, 2, 1, '#C6FAF8');
  }

  // Eyebrows & crisp square 16-bit eyes
  px(ctx, cx - 8, baseY - 64, 5, 1, '#241512');
  px(ctx, cx + 3, baseY - 64, 5, 1, '#241512');
  if (blinking) {
    px(ctx, cx - 8, baseY - 60, 4, 1, OUTLINE);
    px(ctx, cx + 4, baseY - 60, 4, 1, OUTLINE);
  } else {
    px(ctx, cx - 8, baseY - 61, 4, 3, OUTLINE);
    px(ctx, cx - 7, baseY - 61, 1, 2, '#E8D7B6');
    px(ctx, cx + 4, baseY - 61, 4, 3, OUTLINE);
    px(ctx, cx + 5, baseY - 61, 1, 2, '#E8D7B6');
  }
  if (p.glasses) {
    px(ctx, cx - 9, baseY - 62, 6, 5, '#475569');
    px(ctx, cx - 8, baseY - 61, 4, 3, 'rgba(148, 226, 255, 0.22)');
    px(ctx, cx + 3, baseY - 62, 6, 5, '#475569');
    px(ctx, cx + 4, baseY - 61, 4, 3, 'rgba(148, 226, 255, 0.22)');
    px(ctx, cx - 3, baseY - 60, 6, 1, '#475569');
  }

  // Minimal nose bridge + mouth / respirator / beard
  px(ctx, cx - 1, baseY - 58, 2, 4, 'rgba(110, 56, 38, 0.65)');
  if (p.respirator) {
    px(ctx, cx - 8, baseY - 55, 16, 10, OUTLINE);
    px(ctx, cx - 6, baseY - 54, 12, 8, '#363F4A');
    px(ctx, cx - 2, baseY - 53, 4, 6, '#1B2028');
    px(ctx, cx - 11, baseY - 53, 4, 6, OUTLINE);
    px(ctx, cx - 10, baseY - 50, 2, 1, p.accent);
    px(ctx, cx + 7, baseY - 53, 4, 6, OUTLINE);
    px(ctx, cx + 8, baseY - 50, 2, 1, p.accent);
  } else {
    if (p.beard === 'beard') {
      px(ctx, cx - 11, baseY - 54, 22, 10, p.hairShadow);
    } else if (p.beard === 'mustache') {
      px(ctx, cx - 6, baseY - 53, 12, 2, p.hairShadow);
    }
    px(ctx, cx - 4, baseY - 50, 8, 2, '#6A362C');
    px(ctx, cx - 3, baseY - 50, 6, 1, '#8A4B3E');
  }

  ctx.restore();
}

/**
 * Maps custom protagonist PlayerAppearance into the canonical hero profile.
 */
export function deriveProfileFromPlayerAppearance(appearance?: PlayerAppearance): UnifiedCharacterProfile {
  const skinMap: Record<PlayerAppearance['skinTone'], string> = {
    claro: '#F1B58A',
    quente: '#EDA067',
    castanho: '#B97852',
    escuro: '#875338',
  };
  const coatMap: Record<PlayerAppearance['jacketColor'], string> = {
    oliva: '#695338',
    ferrugem: '#783B28',
    azul_petroleo: '#294651',
    vinho: '#63333E',
  };
  const hairColorMap: Record<PlayerAppearance['hairColor'], string> = {
    castanho: '#382119',
    preto: '#1A161E',
    ruivo: '#7C3923',
    platinado: '#B9A98A',
  };
  const hairStyleMap: Record<PlayerAppearance['hairStyle'], HairStyleVariant> = {
    topete: 'quiff',
    crespo: 'curly',
    raspado: 'short',
    tranças: 'braids',
  };

  return {
    id: 'protagonist',
    skinColor: skinMap[appearance?.skinTone ?? 'quente'],
    coatColor: coatMap[appearance?.jacketColor ?? 'oliva'],
    hairColor: hairColorMap[appearance?.hairColor ?? 'castanho'],
    hairStyle: hairStyleMap[appearance?.hairStyle ?? 'topete'],
    scarfColor: '#9E2A35',
    hasSatchel: true,
    accentColor: '#E29A3C',
    glasses: appearance?.accessory === 'oculos',
    hatStyle: appearance?.accessory === 'bandana' ? 'bandana' : 'none',
    goggles: false,
  };
}

/**
 * Deterministically maps any ClientEncounter so its walking arrival sprite and
 * frontal counter bust share the exact same silhouette, hair, clothing & accessories.
 */
export function deriveProfileFromClient(client: ClientEncounter): UnifiedCharacterProfile {
  const arch = (client.archetype || '').toLowerCase();
  const normName = (client.name || '').toLowerCase();
  const h = stableHash(`${client.name}|${client.archetype}|${client.coatColor}`);

  const hairPalette = ['#2B1B14', '#17141C', '#4A2C1D', '#6D4C3D', '#7C8594'];
  const isFemale =
    normName.includes('lisa') ||
    normName.includes('clara') ||
    normName.includes('marlene') ||
    normName.includes('helena') ||
    normName.includes('maria') ||
    normName.includes('celeste') ||
    normName.includes('taís') ||
    normName.includes('tais');

  const hairStyle: HairStyleVariant = isFemale
    ? (['bun', 'long', 'braids'] as HairStyleVariant[])[h % 3]
    : (['short', 'quiff', 'curly', 'short'] as HairStyleVariant[])[h % 4];

  const isTech = arch.includes('técnic') || arch.includes('tecnic') || arch.includes('relojo') || arch.includes('engen');
  const isCollector = arch.includes('coletor') || arch.includes('sucat');
  const isGuard = arch.includes('guarda') || arch.includes('segur') || normName.includes('braga');

  return {
    id: `client:${client.name}:${client.archetype}`,
    skinColor: client.skinColor || '#D99E77',
    coatColor: client.coatColor || '#473623',
    hairColor: hairPalette[h % hairPalette.length],
    hairStyle,
    hatStyle: isGuard ? 'guard' : client.hatColor ? 'cap' : 'none',
    hatColor: client.hatColor,
    goggles: Boolean(client.goggles),
    glasses: isTech && !client.goggles && h % 2 === 0,
    respirator: (isCollector || arch.includes('túnel')) && h % 2 === 1,
    beard: !isFemale && h % 3 === 0 ? (h % 2 === 0 ? 'beard' : 'mustache') : 'none',
    hasSatchel: isCollector || h % 4 === 1,
    accentColor: isGuard ? '#F59E0B' : '#E29A3C',
  };
}
