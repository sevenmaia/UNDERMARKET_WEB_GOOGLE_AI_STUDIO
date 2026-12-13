import { shiftHex, type UnifiedCharacterProfile } from '../engine/unifiedCharacter';

export type WeaponId = 'pistol' | 'shotgun' | 'rifle';

export interface WeaponSpec {
  id: WeaponId;
  keyHint: string;
  name: string;
  subtitle: string;
  magSize: number;
  reloadSec: number;
  fireCooldown: number;
  dmg: number;
  critDmg: number;
  pellets: number;
  spreadRad: number;
  projectileSpeed: number;
  recoilPx: number;
  tracerColor: string;
  knockback: number;
}

export const WEAPON_SPECS: Record<WeaponId, WeaponSpec> = {
  pistol: {
    id: 'pistol',
    keyHint: '1',
    name: 'Pistola 9mm "Relé"',
    subtitle: 'Precisão alta · Recarga rápida',
    magSize: 12,
    reloadSec: 0.95,
    fireCooldown: 0.22,
    dmg: 26,
    critDmg: 58,
    pellets: 1,
    spreadRad: 0.025,
    projectileSpeed: 980,
    recoilPx: 4,
    tracerColor: '#fde68a',
    knockback: 18,
  },
  shotgun: {
    id: 'shotgun',
    keyHint: '2',
    name: 'Escopeta "Tubo-12"',
    subtitle: '6 balins · Impacto pesado de curta distância',
    magSize: 6,
    reloadSec: 1.35,
    fireCooldown: 0.66,
    dmg: 16,
    critDmg: 30,
    pellets: 6,
    spreadRad: 0.16,
    projectileSpeed: 820,
    recoilPx: 10,
    tracerColor: '#fb923c',
    knockback: 44,
  },
  rifle: {
    id: 'rifle',
    keyHint: '3',
    name: 'Carabina "Viga-30"',
    subtitle: 'Cadência automática · Pressão contínua',
    magSize: 24,
    reloadSec: 1.25,
    fireCooldown: 0.115,
    dmg: 19,
    critDmg: 42,
    pellets: 1,
    spreadRad: 0.048,
    projectileSpeed: 1120,
    recoilPx: 6,
    tracerColor: '#38bdf8',
    knockback: 15,
  },
};

export type DetailedMeleeState =
  | 'idle'
  | 'walk'
  | 'jab'
  | 'hook'
  | 'uppercut'
  | 'block'
  | 'dodge'
  | 'hit'
  | 'ko';

export type DetailedGunState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'crouch'
  | 'fire'
  | 'reload'
  | 'dodge'
  | 'hit'
  | 'ko';

export interface DetailedFighterDrawOpts {
  x: number;
  footY: number;
  scale?: number;
  dir?: 1 | -1;
  state: DetailedMeleeState;
  timeSec: number;
  actionProgress?: number; // 0..1 dentro do golpe / reação
  isCrit?: boolean;
  drawBoxingGloves?: boolean;
  hitFlash?: number; // 0..1 branco de impacto
  drawShadow?: boolean;
}

export interface DetailedGunnerDrawOpts {
  x: number;
  footY: number;
  scale?: number;
  dir: 1 | -1;
  state: DetailedGunState;
  timeSec: number;
  weapon: WeaponId;
  aimAngleRad: number; // ângulo mundo em radianos do ombro ao cursor/alvo
  actionProgress?: number; // 0..1 (recarga/esquiva)
  recoilProgress?: number; // 0..1 (1 = pico de recuo)
  muzzleFlash?: number; // 0..1 (1 = clarão máximo)
  isCritShot?: boolean;
  hitFlash?: number;
  drawShadow?: boolean;
}

export interface GunnerAnchorPoints {
  muzzleX: number;
  muzzleY: number;
  ejectX: number;
  ejectY: number;
  shoulderX: number;
  shoulderY: number;
}

const OUTLINE = '#141017';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function subRect(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  u: number,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(
    Math.round(ox + sx * u),
    Math.round(oy + sy * u),
    Math.max(1, Math.round(sw * u)),
    Math.max(1, Math.round(sh * u)),
  );
}

/**
 * Desenha luva de boxe ou punho enfaixado com detalhe em sub-pixels (2x resolução da grade 24x44).
 * Centro aproximado no punho em (cx, cy).
 */
function drawDetailedHandOrGlove(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  u: number,
  dir: 1 | -1,
  skinColor: string,
  gloveColor: string,
  useGlove: boolean,
  tilt: 'forward' | 'hook' | 'up' | 'guard',
  scaleBoost = 1,
): void {
  const su = u * scaleBoost;
  const px = (sx: number, sy: number, sw: number, sh: number, color: string) => {
    const xPos = dir === 1 ? cx + sx * su : cx - (sx + sw) * su;
    const yPos = cy + sy * su;
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(xPos),
      Math.round(yPos),
      Math.max(1, Math.round(sw * su)),
      Math.max(1, Math.round(sh * su)),
    );
  };

  if (!useGlove) {
    // Punho enfaixado / mão articulada com dedões e bandagem nos nós
    const wrapBase = '#e2dccd';
    const wrapShade = '#a69e8c';
    const skinDark = shiftHex(skinColor, -34);
    if (tilt === 'up') {
      px(-4, -5, 8, 9, OUTLINE);
      px(-3, -4, 6, 4, wrapBase);
      px(-3, -4, 2, 1, '#fff8eb');
      px(-3, 0, 6, 3, wrapShade);
      // Dedos dobrados
      px(-2, -3, 1, 2, OUTLINE);
      px(0, -3, 1, 2, OUTLINE);
      px(2, -3, 1, 2, OUTLINE);
      // Polegar lateral
      px(-4, -1, 2, 3, OUTLINE);
      px(-3, 0, 1, 2, skinColor);
      px(-2, 3, 4, 2, skinDark);
    } else {
      px(-5, -4, 10, 8, OUTLINE);
      px(-4, -3, 8, 6, skinColor);
      // Bandagem no pulso e nós dos dedos
      px(-4, -2, 5, 5, wrapBase);
      px(-4, 1, 5, 2, wrapShade);
      // 4 nós dos dedos na frente
      px(1, -3, 3, 5, skinColor);
      px(3, -2, 1, 1, skinDark);
      px(3, 0, 1, 1, skinDark);
      px(3, 2, 1, 1, skinDark);
      // Polegar travado por baixo
      px(-1, 2, 4, 2, skinDark);
    }
    return;
  }

  // Luva de Boxe esculpida em sub-pixel: contorno, couro, brilho specular, costura, polegar e punho enfaixado
  const gloveDark = shiftHex(gloveColor, -42);
  const gloveLight = shiftHex(gloveColor, 46);
  const gloveHi = shiftHex(gloveColor, 82);
  const cuffWhite = '#e5e0d5';
  const cuffTrim = '#262938';

  if (tilt === 'up') {
    // Uppercut apontando para cima
    px(-5, -8, 10, 14, OUTLINE);
    px(-4, -7, 8, 9, gloveColor);
    px(-4, -7, 6, 3, gloveLight);
    px(-3, -6, 3, 2, gloveHi); // brilho nos nós superiores
    px(1, -4, 3, 5, gloveDark); // sombra lateral
    // Polegar fechado na lateral
    px(-5, -3, 3, 5, OUTLINE);
    px(-4, -2, 2, 3, gloveLight);
    // Costura + punho branco
    px(-3, 1, 6, 1, gloveDark);
    px(-4, 2, 8, 3, cuffWhite);
    px(-4, 3, 8, 1, cuffTrim);
    return;
  }

  if (tilt === 'guard') {
    // Luva fechada verticalmente em guarda peek-a-boo
    px(-5, -6, 10, 12, OUTLINE);
    px(-4, -5, 8, 8, gloveColor);
    px(-4, -5, 4, 4, gloveLight);
    px(-3, -4, 2, 2, gloveHi);
    px(1, -3, 3, 5, gloveDark);
    // Polegar interno
    px(-3, -1, 3, 4, OUTLINE);
    px(-2, 0, 2, 2, gloveLight);
    // Punho
    px(-4, 3, 8, 3, cuffWhite);
    px(-4, 4, 8, 1, cuffTrim);
    return;
  }

  // Jab / Hook / Frente horizontal
  px(-6, -5, 13, 10, OUTLINE);
  // Corpo almofadado da luva
  px(-2, -4, 8, 8, gloveColor);
  px(0, -4, 5, 3, gloveLight);
  px(2, -3, 3, 2, gloveHi); // highlight nos nós
  px(-1, 2, 6, 2, gloveDark); // base escura
  // Polegar acoplado na parte inferior/frontal
  px(-1, 1, 5, 4, OUTLINE);
  px(0, 2, 4, 2, gloveLight);
  // Costura do polegar
  px(1, 0, 4, 1, gloveDark);
  // Punho com bandagem e cinta de velcro
  px(-5, -4, 3, 8, cuffWhite);
  px(-4, -3, 2, 6, '#cbc4b6');
  px(-5, -1, 3, 2, cuffTrim);
}

/**
 * Desenha traço de velocidade (smear arc / beam) no golpe para leitura clara da trajetória.
 */
function drawPunchSmear(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  fistX: number,
  fistY: number,
  u: number,
  dir: 1 | -1,
  state: 'jab' | 'hook' | 'uppercut',
  progress: number,
  isCrit: boolean,
): void {
  if (progress < 0.16 || progress > 0.62) return;
  const intensity = 1 - Math.abs(progress - 0.34) / 0.28;
  if (intensity <= 0) return;

  ctx.save();
  ctx.globalAlpha = clamp(intensity * (isCrit ? 0.92 : 0.72), 0.1, 0.95);
  const outerCol = isCrit ? '#f59e0b' : '#38bdf8';
  const coreCol = isCrit ? '#fef08a' : '#e0f2fe';

  if (state === 'jab') {
    const startX = shoulderX - dir * 2 * u;
    const len = fistX - startX;
    ctx.fillStyle = outerCol;
    ctx.fillRect(Math.round(Math.min(startX, fistX)), Math.round(fistY - 2.6 * u), Math.round(Math.abs(len)), Math.max(2, Math.round(5.2 * u)));
    ctx.fillStyle = coreCol;
    ctx.fillRect(Math.round(Math.min(startX, fistX)), Math.round(fistY - 1.1 * u), Math.round(Math.abs(len)), Math.max(1, Math.round(2.2 * u)));
  } else if (state === 'hook') {
    ctx.strokeStyle = outerCol;
    ctx.lineWidth = Math.max(3, u * (isCrit ? 4.5 : 3.2));
    ctx.beginPath();
    ctx.arc(
      shoulderX + dir * 2 * u,
      shoulderY + 2 * u,
      14 * u,
      dir === 1 ? -0.95 : Math.PI - 0.55,
      dir === 1 ? 0.55 : Math.PI + 0.95,
    );
    ctx.stroke();

    ctx.strokeStyle = coreCol;
    ctx.lineWidth = Math.max(1.5, u * 1.6);
    ctx.stroke();
  } else {
    // Uppercut vertical crescent
    ctx.strokeStyle = outerCol;
    ctx.lineWidth = Math.max(3, u * (isCrit ? 4.6 : 3.4));
    ctx.beginPath();
    ctx.moveTo(shoulderX + dir * 3 * u, shoulderY + 11 * u);
    ctx.quadraticCurveTo(fistX + dir * 7 * u, shoulderY + 2 * u, fistX, fistY - 3 * u);
    ctx.stroke();

    ctx.strokeStyle = coreCol;
    ctx.lineWidth = Math.max(1.5, u * 1.7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFighterHead(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  u: number,
  dir: 1 | -1,
  p: UnifiedCharacterProfile,
  state: DetailedMeleeState | DetailedGunState,
): void {
  const skin = p.skinColor;
  const skinShade = shiftHex(skin, -24);
  const hair = p.hairColor || '#2c221e';
  const hairLight = shiftHex(hair, 24);
  const hairStyle = p.hairStyle || 'short';
  const hatStyle = p.hatStyle || 'none';
  const hatColor = p.hatColor || p.accentColor || '#334155';

  const px = (sx: number, sy: number, sw: number, sh: number, col: string) => {
    const xPos = dir === 1 ? hx + sx * u : hx - (sx + sw) * u;
    ctx.fillStyle = col;
    ctx.fillRect(
      Math.round(xPos),
      Math.round(hy + sy * u),
      Math.max(1, Math.round(sw * u)),
      Math.max(1, Math.round(sh * u)),
    );
  };

  // Cabeça (grade de ~16x18 sub-pixels centrada em hx, hy sendo o topo da cabeça)
  px(-8, 0, 16, 18, OUTLINE);
  px(-6, 2, 12, 14, skin);
  px(-6, 13, 12, 3, skinShade); // sombra queixo
  px(-6, 2, 2, 12, skinShade); // sombra nuca

  // Orelha / fone
  if (p.headphones) {
    px(-7, 6, 4, 7, OUTLINE);
    px(-6, 7, 2, 5, '#475569');
    px(-5, 8, 1, 3, '#38bdf8');
  } else {
    px(-6, 8, 2, 4, skinShade);
  }

  // Cabelo
  if (hairStyle !== 'bald') {
    px(-7, 1, 13, 4, hair);
    px(-6, 2, 8, 2, hairLight);
    px(-7, 4, 4, 6, hair);
    if (hairStyle === 'quiff') {
      px(-2, -1, 8, 4, hair);
      px(0, -1, 5, 2, hairLight);
    } else if (hairStyle === 'bun') {
      px(-10, 2, 4, 5, OUTLINE);
      px(-9, 3, 3, 3, hair);
    } else if (hairStyle === 'long') {
      px(-8, 4, 5, 13, hair);
    } else if (hairStyle === 'curly') {
      px(-8, 0, 14, 5, hair);
      px(-8, 4, 5, 8, hair);
    } else if (hairStyle === 'braids') {
      px(-8, 4, 3, 14, hair);
      px(-6, 6, 2, 12, hairLight);
    }
  }

  // Olhos e expressão facial
  const isAttack = state === 'jab' || state === 'hook' || state === 'uppercut' || state === 'fire';
  if (state === 'ko') {
    // Olhos em X
    px(0, 7, 2, 1, OUTLINE);
    px(4, 7, 2, 1, OUTLINE);
    px(1, 8, 2, 1, OUTLINE);
    px(3, 8, 2, 1, OUTLINE);
    px(0, 9, 2, 1, OUTLINE);
    px(4, 9, 2, 1, OUTLINE);
  } else if (state === 'hit') {
    // Olho apertado de dor ><
    px(1, 7, 3, 1, OUTLINE);
    px(2, 8, 2, 1, OUTLINE);
    px(1, 9, 3, 1, OUTLINE);
    px(1, 12, 4, 2, '#991b1b'); // boca aberta de impacto
  } else {
    // Olhos nítidos de combate + sobrancelha inclinada
    px(-1, 6, 6, 1, OUTLINE); // sobrancelha
    if (isAttack) {
      px(3, 5, 3, 1, hair); // sobrancelha franzida
    }
    px(0, 7, 3, 3, '#f8fafc');
    px(2, 7, 2, 3, OUTLINE); // pupila focada à frente
    px(4, 7, 2, 3, OUTLINE);
    px(1, 12, 4, 1, isAttack ? OUTLINE : '#8f5e50');
  }

  // Óculos / Lupa / Respirador / Barba
  if (p.glasses) {
    px(-1, 7, 7, 3, '#94a3b8');
    px(1, 8, 2, 1, '#38bdf8');
  }
  if (p.beard && p.beard !== 'none') {
    const bCol = hair;
    if (p.beard === 'mustache') {
      px(0, 11, 5, 2, bCol);
    } else if (p.beard === 'stubble') {
      px(-2, 12, 8, 4, shiftHex(skin, -42));
    } else {
      px(-2, 11, 9, 6, bCol);
      px(-1, 14, 7, 3, shiftHex(bCol, -18));
    }
  }
  if (p.respirator) {
    px(0, 10, 7, 6, OUTLINE);
    px(1, 11, 5, 4, '#334155');
    px(3, 12, 2, 2, '#22d3ee');
  }

  // Chapéus e capacetes
  if (hatStyle === 'cap') {
    px(-8, 0, 16, 4, OUTLINE);
    px(-7, 1, 14, 2, hatColor);
    px(3, 2, 8, 2, OUTLINE);
    px(4, 3, 6, 1, shiftHex(hatColor, -22));
  } else if (hatStyle === 'guard' || hatStyle === 'operator') {
    px(-9, -1, 18, 5, OUTLINE);
    px(-8, 0, 16, 3, hatColor);
    px(2, 2, 7, 2, OUTLINE);
    px(1, 1, 3, 1, '#fbbf24');
  } else if (hatStyle === 'beanie') {
    px(-8, -1, 16, 5, OUTLINE);
    px(-7, 0, 14, 4, hatColor);
    px(-7, 3, 14, 1, shiftHex(hatColor, -28));
  } else if (hatStyle === 'bandana') {
    px(-8, 3, 16, 3, OUTLINE);
    px(-7, 4, 14, 2, hatColor);
    px(-10, 4, 3, 3, hatColor);
  } else if (hatStyle === 'hood') {
    px(-9, -1, 17, 17, OUTLINE);
    px(-8, 0, 14, 4, hatColor);
    px(-8, 4, 4, 11, shiftHex(hatColor, -18));
  }

  if (p.goggles) {
    px(-8, 2, 16, 3, OUTLINE);
    px(0, 1, 6, 4, OUTLINE);
    px(1, 2, 4, 2, '#38bdf8');
    px(2, 2, 1, 1, '#e0f2fe');
  }
}

export function drawDetailedFighter(
  ctx: CanvasRenderingContext2D,
  profile: UnifiedCharacterProfile,
  opts: DetailedFighterDrawOpts,
): void {
  const scale = opts.scale ?? 4;
  const u = scale / 2; // sub-pixel (half logical unit of 24x44)
  const dir: 1 | -1 = opts.dir ?? 1;
  const prog = clamp(opts.actionProgress ?? 0, 0, 1);
  const useGloves = opts.drawBoxingGloves !== false;
  const isCrit = Boolean(opts.isCrit);

  const skin = profile.skinColor;
  const skinShade = shiftHex(skin, -28);
  const topCol = profile.topColor === null ? null : (profile.topColor || profile.coatColor);
  const pants = profile.trunksColor || profile.pantsColor || '#262b38';
  const pantsShade = shiftHex(pants, -26);
  const boot = profile.bootColor || '#2c221e';
  const accent = profile.accentColor || '#f59e0b';
  const gloveColor = profile.gloveColor || accent;

  ctx.save();

  // Sombra aterrada no ringue
  if (opts.drawShadow !== false) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    const shadowRx = opts.state === 'ko' ? 22 * u : 14 * u;
    ctx.beginPath();
    ctx.ellipse(opts.x, opts.footY + 1.5 * u, shadowRx, 3.6 * u, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pós-imagem de esquiva (Dodge afterimage)
  if (opts.state === 'dodge' && prog > 0.05 && prog < 0.85) {
    const ghostAlpha = (1 - prog) * 0.42;
    ctx.save();
    ctx.globalAlpha = ghostAlpha;
    ctx.fillStyle = '#38bdf8';
    const gx = opts.x + dir * 10 * u;
    ctx.fillRect(Math.round(gx - 7 * u), Math.round(opts.footY - 68 * u), Math.round(14 * u), Math.round(58 * u));
    ctx.restore();
  }

  // K.O. no chão
  if (opts.state === 'ko') {
    const fallAngle = (dir === 1 ? -1 : 1) * Math.min(1, prog * 2.1) * (Math.PI / 2 - 0.06);
    const dropY = Math.min(1, prog * 2.1) * 10 * u;
    ctx.translate(opts.x, opts.footY - 6 * u + dropY);
    ctx.rotate(fallAngle);
    ctx.translate(-opts.x, -(opts.footY - 6 * u));
  }

  // Cinemática corporal por estado e fase
  let torsoShiftX = 0; // em sub-pixels no sentido `dir`
  let bodyDropY = 0;
  let bob = Math.sin(opts.timeSec * 6.5) * 1.1;
  let stride = 0;

  // Coordenadas relativas à âncora (em sub-pixels frente = +dir, cima = -Y)
  let leadShoulder = { sx: 2, sy: -54 };
  let rearShoulder = { sx: -5, sy: -54 };
  let leadHand = { sx: 13, sy: -54, tilt: 'guard' as 'forward' | 'hook' | 'up' | 'guard', boost: 1 };
  let rearHand = { sx: 4, sy: -58, tilt: 'guard' as 'forward' | 'hook' | 'up' | 'guard', boost: 1 };

  if (opts.state === 'idle') {
    bob = Math.sin(opts.timeSec * 5.8) * 1.2;
    leadHand = { sx: 14, sy: -55 + bob * 0.7, tilt: 'guard', boost: 1.05 };
    rearHand = { sx: 5, sy: -59 - bob * 0.5, tilt: 'guard', boost: 1.0 };
  } else if (opts.state === 'walk') {
    stride = Math.sin(opts.timeSec * 10) * 5;
    bob = Math.abs(Math.cos(opts.timeSec * 10)) * -1.4;
    leadHand = { sx: 13 + stride * 0.25, sy: -54 + bob, tilt: 'guard', boost: 1.02 };
    rearHand = { sx: 4 - stride * 0.2, sy: -58 + bob, tilt: 'guard', boost: 1.0 };
  } else if (opts.state === 'block') {
    bodyDropY = 3.5;
    torsoShiftX = -1.5;
    bob = 0;
    leadHand = { sx: 10, sy: -60, tilt: 'guard', boost: 1.18 };
    rearHand = { sx: 6, sy: -62, tilt: 'guard', boost: 1.16 };
  } else if (opts.state === 'dodge') {
    const lean = Math.sin(prog * Math.PI);
    torsoShiftX = -8 * lean;
    bodyDropY = 4 * lean;
    bob = 0;
    leadHand = { sx: 8, sy: -56, tilt: 'guard', boost: 1.0 };
    rearHand = { sx: 2, sy: -59, tilt: 'guard', boost: 1.0 };
  } else if (opts.state === 'hit') {
    const snap = Math.sin(prog * Math.PI);
    torsoShiftX = -5 * snap;
    bodyDropY = 1.5 * snap;
    bob = 0;
    leadHand = { sx: 6, sy: -47, tilt: 'guard', boost: 1.0 };
    rearHand = { sx: -7, sy: -45, tilt: 'guard', boost: 1.0 };
  } else if (opts.state === 'jab') {
    // 0..0.18 coil, 0.18..0.48 snap extension, 0.48..1 recover
    let ext = 0;
    if (prog < 0.18) {
      ext = -(prog / 0.18) * 0.22;
    } else if (prog < 0.44) {
      ext = -0.22 + ((prog - 0.18) / 0.26) * 1.22;
    } else {
      ext = 1 - (prog - 0.44) / 0.56;
    }
    torsoShiftX = Math.max(0, ext) * 4.5;
    bodyDropY = Math.max(0, ext) * 1.2;
    bob = 0;
    leadShoulder = { sx: 3 + ext * 3, sy: -54 };
    leadHand = {
      sx: 13 + ext * 22,
      sy: -57 - Math.max(0, ext) * 1.5,
      tilt: ext > 0.35 ? 'forward' : 'guard',
      boost: ext > 0.35 ? 1.18 : 1.05,
    };
    rearHand = { sx: 3, sy: -59, tilt: 'guard', boost: 1.0 };
  } else if (opts.state === 'hook') {
    // 0..0.24 wind-up back, 0.24..0.56 wide horizontal sweep, 0.56..1 recover
    let arc = 0;
    if (prog < 0.24) {
      const k = prog / 0.24;
      torsoShiftX = -4 * k;
      bodyDropY = 2.5 * k;
      rearShoulder = { sx: -8, sy: -53 };
      rearHand = { sx: -11, sy: -53, tilt: 'forward', boost: 1.05 };
    } else if (prog < 0.58) {
      arc = (prog - 0.24) / 0.34;
      torsoShiftX = -3 + arc * 10;
      bodyDropY = 2.5 - arc * 1.5;
      const punchX = -6 + Math.sin(arc * Math.PI * 0.68) * 38;
      const punchY = -51 - Math.sin(arc * Math.PI) * 9;
      rearHand = { sx: punchX, sy: punchY, tilt: 'forward', boost: 1.25 };
    } else {
      const rec = (prog - 0.58) / 0.42;
      torsoShiftX = 7 * (1 - rec);
      rearHand = { sx: 28 * (1 - rec) + 4, sy: -58, tilt: 'guard', boost: 1.1 };
    }
    bob = 0;
    leadHand = { sx: 8, sy: -60, tilt: 'guard', boost: 1.02 };
  } else if (opts.state === 'uppercut') {
    // 0..0.26 deep dip, 0.26..0.58 rising blast, 0.58..1 recover
    if (prog < 0.26) {
      const k = prog / 0.26;
      bodyDropY = 8 * k;
      torsoShiftX = 2 * k;
      rearHand = { sx: 5, sy: -38 + k * 4, tilt: 'up', boost: 1.06 };
    } else if (prog < 0.6) {
      const up = (prog - 0.26) / 0.34;
      bodyDropY = 8 - up * 13;
      torsoShiftX = 2 + up * 6;
      rearHand = {
        sx: 12 + up * 16,
        sy: -36 - up * 34,
        tilt: 'up',
        boost: 1.26,
      };
    } else {
      const rec = (prog - 0.6) / 0.4;
      bodyDropY = -5 * (1 - rec);
      torsoShiftX = 8 * (1 - rec);
      rearHand = { sx: 22 * (1 - rec) + 4, sy: -70 + rec * 12, tilt: 'up', boost: 1.12 };
    }
    bob = 0;
    leadHand = { sx: 9, sy: -58 + bodyDropY * 0.3, tilt: 'guard', boost: 1.0 };
  }

  const ox = opts.x + dir * torsoShiftX * u;
  const oy = opts.footY + (bodyDropY + bob) * u;

  const pRect = (sx: number, sy: number, sw: number, sh: number, col: string) => {
    const xPos = dir === 1 ? ox + sx * u : ox - (sx + sw) * u;
    subRect(ctx, 0, 0, 1, Math.round(xPos), Math.round(oy + sy * u), Math.max(1, Math.round(sw * u)), Math.max(1, Math.round(sh * u)), col);
  };

  // --- PERNAS E BOTAS DE BOXE (ancoradas firmemente em stance aberta) ---
  const stanceBackX = -9 - stride * 0.5;
  const stanceLeadX = 5 + stride * 0.5;
  const legTopY = -30;
  const legLen = Math.max(12, 28 - bodyDropY);

  // Perna de trás
  pRect(stanceBackX - 2, legTopY, 8, legLen, OUTLINE);
  pRect(stanceBackX - 1, legTopY, 6, 12, pants);
  pRect(stanceBackX, legTopY + 10, 4, legLen - 16, skinShade);
  pRect(stanceBackX - 2, legTopY + legLen - 7, 9, 7, OUTLINE);
  pRect(stanceBackX - 1, legTopY + legLen - 6, 7, 5, boot);
  pRect(stanceBackX, legTopY + legLen - 5, 5, 1, accent);

  // Braço/luva da frente se for soco cruzado (atrás do tronco se recuado)
  const drawLimbLine = (
    sx0: number,
    sy0: number,
    sx1: number,
    sy1: number,
    thickness: number,
    col: string,
  ) => {
    const wx0 = ox + dir * sx0 * u;
    const wy0 = oy + sy0 * u;
    const wx1 = ox + dir * sx1 * u;
    const wy1 = oy + sy1 * u;
    ctx.lineCap = 'round';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = (thickness + 2) * u;
    ctx.beginPath();
    ctx.moveTo(wx0, wy0);
    ctx.lineTo(wx1, wy1);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = thickness * u;
    ctx.beginPath();
    ctx.moveTo(wx0, wy0);
    ctx.lineTo(wx1, wy1);
    ctx.stroke();
  };

  const armBaseColor = topCol ? shiftHex(topCol, -12) : skinShade;

  // Braço de fundo
  if (opts.state === 'jab') {
    drawLimbLine(rearShoulder.sx, rearShoulder.sy, rearHand.sx, rearHand.sy, 4.4, armBaseColor);
    drawDetailedHandOrGlove(
      ctx,
      ox + dir * rearHand.sx * u,
      oy + rearHand.sy * u,
      u,
      dir,
      skin,
      gloveColor,
      useGloves,
      rearHand.tilt,
      rearHand.boost,
    );
  }

  // Perna da frente
  pRect(stanceLeadX - 2, legTopY, 8, legLen, OUTLINE);
  pRect(stanceLeadX - 1, legTopY, 6, 13, pants);
  pRect(stanceLeadX, legTopY + 11, 4, legLen - 17, skin);
  pRect(stanceLeadX - 2, legTopY + legLen - 7, 10, 7, OUTLINE);
  pRect(stanceLeadX - 1, legTopY + legLen - 6, 8, 5, boot);
  pRect(stanceLeadX + 1, legTopY + legLen - 5, 5, 1, accent);

  // Calção / Cinto
  pRect(-10, -35, 20, 10, OUTLINE);
  pRect(-9, -34, 18, 8, pants);
  pRect(-9, -34, 18, 2, accent); // cós do calção
  pRect(-9, -29, 4, 3, pantsShade);

  // --- TRONCO MUSCULAR / CAMISETA / JAQUETA ---
  pRect(-10, -59, 20, 26, OUTLINE);
  if (topCol === null) {
    // Sem camisa (lutador de arena): peitoral, clavícula e abdômen esculpidos
    pRect(-9, -58, 18, 24, skin);
    pRect(-9, -58, 5, 24, skinShade);
    pRect(-4, -52, 11, 2, skinShade); // linha peitoral
    pRect(-2, -47, 7, 2, skinShade);
    pRect(-2, -43, 7, 2, skinShade);
    pRect(-2, -39, 7, 2, skinShade);
    pRect(1, -56, 7, 3, shiftHex(skin, 20));
  } else {
    pRect(-9, -58, 18, 24, topCol);
    pRect(-9, -58, 5, 24, shiftHex(topCol, -28));
    pRect(-3, -55, 9, 2, accent);
    if (profile.scarfColor) {
      pRect(-8, -59, 16, 4, OUTLINE);
      pRect(-7, -58, 14, 3, profile.scarfColor);
    }
    if (profile.apronColor) {
      pRect(-7, -46, 15, 14, profile.apronColor);
    }
  }

  // --- CABEÇA ---
  const headShiftX = opts.state === 'hit' ? -3 : opts.state === 'dodge' ? -3 : 0;
  const headShiftY = opts.state === 'block' ? 2 : 0;
  drawFighterHead(
    ctx,
    ox + dir * headShiftX * u,
    oy + (-78 + headShiftY) * u,
    u,
    dir,
    profile,
    opts.state,
  );

  // --- BRAÇO ATIVO & LUVAS + RASTRO DE GOLPE ---
  if (opts.state === 'jab') {
    drawPunchSmear(
      ctx,
      ox + dir * leadShoulder.sx * u,
      oy + leadShoulder.sy * u,
      ox + dir * leadHand.sx * u,
      oy + leadHand.sy * u,
      u,
      dir,
      'jab',
      prog,
      isCrit,
    );
    drawLimbLine(leadShoulder.sx, leadShoulder.sy, leadHand.sx, leadHand.sy, 4.8, topCol ? topCol : skin);
    drawDetailedHandOrGlove(
      ctx,
      ox + dir * leadHand.sx * u,
      oy + leadHand.sy * u,
      u,
      dir,
      skin,
      gloveColor,
      useGloves,
      leadHand.tilt,
      leadHand.boost,
    );
  } else {
    // Guarda da frente primeiro
    drawLimbLine(leadShoulder.sx, leadShoulder.sy, leadHand.sx, leadHand.sy, 4.5, armBaseColor);
    drawDetailedHandOrGlove(
      ctx,
      ox + dir * leadHand.sx * u,
      oy + leadHand.sy * u,
      u,
      dir,
      skin,
      gloveColor,
      useGloves,
      leadHand.tilt,
      leadHand.boost,
    );

    // Braço de trás (ou golpe Hook / Uppercut vindo por cima!)
    if (opts.state === 'hook' || opts.state === 'uppercut') {
      drawPunchSmear(
        ctx,
        ox + dir * rearShoulder.sx * u,
        oy + rearShoulder.sy * u,
        ox + dir * rearHand.sx * u,
        oy + rearHand.sy * u,
        u,
        dir,
        opts.state,
        prog,
        isCrit,
      );
    }
    drawLimbLine(rearShoulder.sx, rearShoulder.sy, rearHand.sx, rearHand.sy, 4.8, topCol ? topCol : skin);
    drawDetailedHandOrGlove(
      ctx,
      ox + dir * rearHand.sx * u,
      oy + rearHand.sy * u,
      u,
      dir,
      skin,
      gloveColor,
      useGloves,
      rearHand.tilt,
      rearHand.boost,
    );
  }

  // Aura visual de bloqueio
  if (opts.state === 'block') {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = Math.max(2, u * 1.4);
    ctx.beginPath();
    ctx.arc(ox + dir * 10 * u, oy - 54 * u, 16 * u, dir === 1 ? -1.1 : Math.PI - 1.1, dir === 1 ? 1.1 : Math.PI + 1.1);
    ctx.stroke();
  }

  // Estrelinhas orbitando em K.O.
  if (opts.state === 'ko' && prog > 0.35) {
    for (let i = 0; i < 3; i++) {
      const a = opts.timeSec * 5 + i * ((Math.PI * 2) / 3);
      const starX = ox + Math.cos(a) * 10 * u;
      const starY = oy - 83 * u + Math.sin(a) * 3.5 * u;
      ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#fef08a';
      ctx.fillRect(Math.round(starX - u), Math.round(starY - u), Math.max(2, Math.round(2.4 * u)), Math.max(2, Math.round(2.4 * u)));
    }
  }

  // Hit-flash luminoso ao sofrer impacto
  if ((opts.hitFlash ?? 0) > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(opts.hitFlash ?? 0, 0, 0.85);
    ctx.fillStyle = isCrit ? '#fef08a' : '#ffffff';
    ctx.fillRect(Math.round(ox - 13 * u), Math.round(oy - 80 * u), Math.round(26 * u), Math.round(78 * u));
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Desenha arma detalhada + mãos segurando empunhadura e guarda, retornando posições da boca do cano e janela de ejeção.
 */
function drawWeaponAssembly(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  u: number,
  dir: 1 | -1,
  localAngle: number,
  weapon: WeaponId,
  skin: string,
  recoilProg: number,
  muzzleFlash: number,
  isCritShot: boolean,
  isReloading: boolean,
  reloadProg: number,
): GunnerAnchorPoints {
  const recoilKick = recoilProg * (weapon === 'shotgun' ? 0.24 : weapon === 'rifle' ? 0.1 : 0.14);
  const recoilSlideBack = recoilProg * (weapon === 'shotgun' ? 4 : weapon === 'rifle' ? 2.5 : 3);
  const theta = localAngle - recoilKick + (isReloading ? 0.28 * Math.sin(reloadProg * Math.PI) : 0);

  let barrelLocalX = 24;
  let barrelLocalY = -2;
  let ejectLocalX = 11;
  let ejectLocalY = -3;

  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  if (dir === -1) ctx.scale(-1, 1);
  ctx.rotate(theta);

  const rx = (sx: number, sy: number, sw: number, sh: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(
      Math.round((sx - recoilSlideBack) * u),
      Math.round(sy * u),
      Math.max(1, Math.round(sw * u)),
      Math.max(1, Math.round(sh * u)),
    );
  };

  // Braço traseiro indo até o punho da arma
  rx(-1, -2, 11, 5, OUTLINE);
  rx(0, -1, 9, 3, skin);

  if (weapon === 'pistol') {
    barrelLocalX = 22 - recoilSlideBack;
    barrelLocalY = -2.5;
    ejectLocalX = 13 - recoilSlideBack;
    ejectLocalY = -4;

    // Empunhadura & ferrolho
    rx(9, -1, 5, 7, OUTLINE);
    rx(10, 0, 3, 5, '#2b2523');
    rx(9, -5, 14, 5, OUTLINE);
    rx(10, -4, 12, 2, '#64748b'); // ferrolho aço
    rx(10, -2, 11, 1, '#334155');
    rx(14, -4, 3, 1, '#cbd5e1'); // janela de ejeção
    rx(20, -6, 2, 1, '#f59e0b'); // mira frontal luminescente
    // Duas mãos na empunhadura
    rx(9, -1, 4, 4, skin);
    rx(11, 0, 4, 3, shiftHex(skin, -20));
  } else if (weapon === 'shotgun') {
    barrelLocalX = 32 - recoilSlideBack;
    barrelLocalY = -2.5;
    ejectLocalX = 14 - recoilSlideBack;
    ejectLocalY = -3.5;

    // Coronha de madeira gasta
    rx(1, -2, 10, 6, OUTLINE);
    rx(2, -1, 8, 4, '#7c3f23');
    // Caixa da culatra & cano duplo pesado
    rx(10, -5, 11, 5, OUTLINE);
    rx(11, -4, 9, 3, '#475569');
    rx(14, -4, 3, 1, '#f8fafc');
    rx(19, -5, 14, 4, OUTLINE);
    rx(20, -4, 12, 2, '#94a3b8'); // cano superior
    rx(20, -2, 10, 1, '#334155'); // tubo inferior de cartuchos
    // Telha pump-action de madeira + mão esquerda segurando à frente
    rx(20, -1, 7, 3, '#9a512d');
    rx(21, -1, 5, 3, shiftHex(skin, -16));
    rx(10, -1, 4, 4, skin);
  } else {
    // Carabina "Viga-30"
    barrelLocalX = 31 - recoilSlideBack;
    barrelLocalY = -2.5;
    ejectLocalX = 15 - recoilSlideBack;
    ejectLocalY = -4;

    // Coronha tática + carregador curvo
    rx(1, -2, 9, 5, OUTLINE);
    rx(2, -1, 7, 3, '#1e293b');
    // Carregador inserindo na recarga ou encaixado
    const magDrop = isReloading ? Math.sin(reloadProg * Math.PI) * 7 : 0;
    rx(14, 0 + magDrop, 5, 8, OUTLINE);
    rx(15, 1 + magDrop, 3, 6, '#334155');
    rx(16, 2 + magDrop, 1, 4, '#f59e0b');
    // Corpo & trilho
    rx(9, -5, 15, 6, OUTLINE);
    rx(10, -4, 13, 3, '#334155');
    rx(12, -7, 6, 2, OUTLINE);
    rx(13, -6, 4, 1, '#38bdf8'); // mira holográfica ciano
    // Cano perfurado longo
    rx(23, -4, 9, 3, OUTLINE);
    rx(24, -3, 7, 1, '#94a3b8');
    // Mãos no gatilho e guarda-mão
    rx(10, -1, 4, 4, skin);
    rx(19, -1, 5, 3, shiftHex(skin, -16));
  }

  // Muzzle flash multi-camada na ponta exata do cano
  if (muzzleFlash > 0.05) {
    const fScale = 0.7 + muzzleFlash * 0.75;
    const tipX = barrelLocalX * u;
    const tipY = barrelLocalY * u;
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.globalAlpha = clamp(muzzleFlash * 1.15, 0.15, 1);
    ctx.fillStyle = isCritShot ? '#f97316' : '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(0, -4.5 * u * fScale);
    ctx.lineTo(14 * u * fScale, 0);
    ctx.lineTo(0, 4.5 * u * fScale);
    ctx.lineTo(3 * u * fScale, 0);
    ctx.closePath();
    ctx.fill();

    // Feixes verticais do flash
    ctx.fillRect(Math.round(-1 * u), Math.round(-7 * u * fScale), Math.max(2, Math.round(2.5 * u)), Math.round(14 * u * fScale));

    // Núcleo branco incandescente
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(0, -2.2 * u * fScale);
    ctx.lineTo(8 * u * fScale, 0);
    ctx.lineTo(0, 2.2 * u * fScale);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // Converte pontos locais da boca do cano e janela de ejeção para coordenadas do canvas
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const toWorld = (lx: number, ly: number) => {
    const rxW = lx * u * cos - ly * u * sin;
    const ryW = lx * u * sin + ly * u * cos;
    return {
      x: shoulderX + dir * rxW,
      y: shoulderY + ryW,
    };
  };

  const muzzle = toWorld(barrelLocalX, barrelLocalY);
  const eject = toWorld(ejectLocalX, ejectLocalY);
  return {
    muzzleX: muzzle.x,
    muzzleY: muzzle.y,
    ejectX: eject.x,
    ejectY: eject.y,
    shoulderX,
    shoulderY,
  };
}

export function drawDetailedGunner(
  ctx: CanvasRenderingContext2D,
  profile: UnifiedCharacterProfile,
  opts: DetailedGunnerDrawOpts,
): GunnerAnchorPoints {
  const scale = opts.scale ?? 4;
  const u = scale / 2;
  const dir = opts.dir;
  const prog = clamp(opts.actionProgress ?? 0, 0, 1);
  const recoil = clamp(opts.recoilProgress ?? 0, 0, 1);

  const skin = profile.skinColor;
  const coat = profile.coatColor;
  const coatShade = shiftHex(coat, -28);
  const pants = profile.pantsColor || '#262b38';
  const boot = profile.bootColor || '#2c221e';
  const accent = profile.accentColor || '#f59e0b';

  const isCrouch = opts.state === 'crouch';
  const isDodge = opts.state === 'dodge';

  let bob = 0;
  let stride = 0;
  let crouchDrop = isCrouch ? 16 : 0;
  let shiftX = -recoil * 2.5;

  if (opts.state === 'walk') {
    stride = Math.sin(opts.timeSec * 11) * 5.5;
    bob = Math.abs(Math.cos(opts.timeSec * 11)) * -1.5;
  } else if (opts.state === 'run') {
    stride = Math.sin(opts.timeSec * 16) * 8.5;
    bob = Math.abs(Math.cos(opts.timeSec * 16)) * -2.6;
  } else if (opts.state === 'idle') {
    bob = Math.sin(opts.timeSec * 3.8) * 0.8;
  } else if (isDodge) {
    const lean = Math.sin(prog * Math.PI);
    crouchDrop = 10 * lean;
    shiftX = -4 * lean;
  }

  ctx.save();

  if (opts.drawShadow !== false) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(opts.x, opts.footY + 1.5 * u, isCrouch ? 15 * u : 13 * u, 3.4 * u, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isDodge && prog > 0.05 && prog < 0.85) {
    ctx.save();
    ctx.globalAlpha = (1 - prog) * 0.38;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(Math.round(opts.x - 8 * u), Math.round(opts.footY - 66 * u), Math.round(16 * u), Math.round(58 * u));
    ctx.restore();
  }

  if (opts.state === 'ko') {
    const fallAngle = (dir === 1 ? -1 : 1) * Math.min(1, prog * 2.2) * (Math.PI / 2 - 0.05);
    ctx.translate(opts.x, opts.footY - 6 * u + Math.min(1, prog * 2.2) * 8 * u);
    ctx.rotate(fallAngle);
    ctx.translate(-opts.x, -(opts.footY - 6 * u));
  }

  const ox = opts.x + dir * shiftX * u;
  const oy = opts.footY + (crouchDrop + bob) * u;

  const pRect = (sx: number, sy: number, sw: number, sh: number, col: string) => {
    const xPos = dir === 1 ? ox + sx * u : ox - (sx + sw) * u;
    ctx.fillStyle = col;
    ctx.fillRect(
      Math.round(xPos),
      Math.round(oy + sy * u),
      Math.max(1, Math.round(sw * u)),
      Math.max(1, Math.round(sh * u)),
    );
  };

  // Pernas (compactas se agachado em cobertura)
  const legLen = isCrouch ? 14 : 29;
  const legTop = -legLen - 1;
  const backLegX = -8 - stride * 0.55;
  const frontLegX = 4 + stride * 0.55;

  pRect(backLegX - 2, legTop, 8, legLen, OUTLINE);
  pRect(backLegX - 1, legTop, 6, legLen - 6, shiftHex(pants, -18));
  pRect(backLegX - 2, legTop + legLen - 7, 9, 7, OUTLINE);
  pRect(backLegX - 1, legTop + legLen - 6, 7, 5, boot);

  pRect(frontLegX - 2, legTop, 8, legLen, OUTLINE);
  pRect(frontLegX - 1, legTop, 6, legLen - 6, pants);
  pRect(frontLegX - 2, legTop + legLen - 7, 10, 7, OUTLINE);
  pRect(frontLegX - 1, legTop + legLen - 6, 8, 5, boot);

  // Tronco / Jaqueta tática com bolso e alça de mochila
  const torsoBottom = legTop + 3;
  const torsoTop = torsoBottom - 26;
  pRect(-10, torsoTop - 1, 20, 27, OUTLINE);
  pRect(-9, torsoTop, 18, 25, coat);
  pRect(-9, torsoTop, 5, 25, coatShade);
  pRect(-2, torsoTop + 5, 9, 2, accent);
  pRect(-9, torsoBottom - 4, 18, 3, '#1f2937'); // cinto tático

  if (profile.hasBackpack) {
    pRect(-13, torsoTop + 2, 5, 19, OUTLINE);
    pRect(-12, torsoTop + 3, 3, 17, '#5c4b3b');
  }

  // Cabeça
  drawFighterHead(ctx, ox, oy + (torsoTop - 19) * u, u, dir, profile, opts.state);

  // Ombro frontal & montagem da arma apontada
  const shoulderX = ox + dir * 2 * u;
  const shoulderY = oy + (torsoTop + 6) * u;

  // Converte aimAngleRad (mundo) para ângulo local de mira (em torno do eixo da direção atual)
  const cosA = Math.cos(opts.aimAngleRad);
  const sinA = Math.sin(opts.aimAngleRad);
  const localDx = dir === 1 ? cosA : -cosA;
  const localAngle = clamp(Math.atan2(sinA, Math.max(0.2, localDx)), -0.78, 0.72);

  const anchors = drawWeaponAssembly(
    ctx,
    shoulderX,
    shoulderY,
    u,
    dir,
    localAngle,
    opts.weapon,
    skin,
    recoil,
    opts.muzzleFlash ?? 0,
    Boolean(opts.isCritShot),
    opts.state === 'reload',
    prog,
  );

  // Hit-flash ao levar tiro
  if ((opts.hitFlash ?? 0) > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(opts.hitFlash ?? 0, 0, 0.8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(ox - 12 * u), Math.round(oy + (torsoTop - 20) * u), Math.round(24 * u), Math.round((20 + 26 + legLen) * u));
    ctx.restore();
  }

  ctx.restore();
  return anchors;
}
