export type SceneBuilderMode = 'street_parallax' | 'interior_parallax' | 'interior_topdown';
export type LayerPlane = 'bg_far' | 'bg_mid' | 'world' | 'fg';
export type BuilderTool = 'select' | 'walk_line' | 'block_zone' | 'spawn';

export interface SceneLayerItem {
  id: string;
  name: string;
  src: string;
  plane: LayerPlane;
  x: number;
  y: number;
  /** Altura lógica em px (a largura é sempre calculada proporcionalmente à imagem natural). */
  height: number;
  parallaxX: number;
  tileX: boolean;
  flipX: boolean;
  opacity: number;
  visible: boolean;
  locked: boolean;
  /** Ajuste fino vertical em px da linha de pé usada no Y-Sorting (Top-Down). */
  ySortOffset: number;
}

export interface WalkLine {
  id: string;
  label: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface WalkArea {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BlockZone {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SceneProjectData {
  version: 1;
  id: string;
  name: string;
  mode: SceneBuilderMode;
  worldWidth: number;
  worldHeight: number;
  characterId: string;
  characterScale: number;
  topdownParallaxStrength: number;
  spawn: { x: number; y: number };
  layers: SceneLayerItem[];
  walkLines: WalkLine[];
  walkAreas: WalkArea[];
  blockZones: BlockZone[];
  updatedAt: string;
}

export const PLANE_LABELS: Record<LayerPlane, string> = {
  bg_far: 'Fundo Distante',
  bg_mid: 'Plano Médio',
  world: 'Cena / Piso (Y-Sort)',
  fg: 'Primeiro Plano (Frente)',
};

export const PLANE_ORDER: Record<LayerPlane, number> = {
  bg_far: 0,
  bg_mid: 1,
  world: 2,
  fg: 3,
};

export const DEFAULT_PLANE_PARALLAX: Record<LayerPlane, number> = {
  bg_far: 0.25,
  bg_mid: 0.6,
  world: 1.0,
  fg: 1.18,
};

export const MODE_LABELS: Record<SceneBuilderMode, string> = {
  street_parallax: 'Rua Parallax (Side-Scroll)',
  interior_parallax: 'Interior Parallax (Corte 2.5D)',
  interior_topdown: 'Interior Top-Down 3/4',
};

export function clampNum(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

// ============================================================
// FÍSICA DE MOVIMENTO & COLISÃO (PARALLAX & TOP-DOWN)
// ============================================================

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function isTopDownPointAllowed(
  px: number,
  py: number,
  worldW: number,
  worldH: number,
  walkAreas: WalkArea[],
  blockZones: BlockZone[],
): boolean {
  if (px < 22 || px > worldW - 22 || py < 46 || py > worldH - 14) return false;

  if (walkAreas.length > 0) {
    const insideWalk = walkAreas.some(
      (a) => px >= a.x && px <= a.x + a.w && py >= a.y && py <= a.y + a.h,
    );
    if (!insideWalk) return false;
  }

  // Caixa compacta ao redor dos pés do personagem
  const footX = px - 10;
  const footY = py - 9;
  const footW = 20;
  const footH = 12;
  for (const b of blockZones) {
    if (rectsOverlap(footX, footY, footW, footH, b.x, b.y, b.w, b.h)) {
      return false;
    }
  }
  return true;
}

export function resolveTopDownMove(
  curX: number,
  curY: number,
  nextX: number,
  nextY: number,
  worldW: number,
  worldH: number,
  walkAreas: WalkArea[],
  blockZones: BlockZone[],
): { x: number; y: number; blocked: boolean } {
  // Se por edição o ponto atual ficou preso dentro de um bloqueio, deixa escapar suavemente
  const currentlyValid = isTopDownPointAllowed(curX, curY, worldW, worldH, walkAreas, blockZones);
  if (!currentlyValid) {
    const cx = clampNum(nextX, 22, worldW - 22);
    const cy = clampNum(nextY, 46, worldH - 14);
    return { x: cx, y: cy, blocked: false };
  }

  let outX = curX;
  let outY = curY;
  let blocked = false;

  if (isTopDownPointAllowed(nextX, curY, worldW, worldH, walkAreas, blockZones)) {
    outX = nextX;
  } else if (Math.abs(nextX - curX) > 0.01) {
    blocked = true;
  }

  if (isTopDownPointAllowed(outX, nextY, worldW, worldH, walkAreas, blockZones)) {
    outY = nextY;
  } else if (Math.abs(nextY - curY) > 0.01) {
    blocked = true;
  }

  return { x: outX, y: outY, blocked };
}

function interpolateLineY(line: WalkLine, x: number): number {
  const dx = line.x2 - line.x1;
  if (Math.abs(dx) < 1) return Math.min(line.y1, line.y2);
  const t = clampNum((x - line.x1) / dx, 0, 1);
  return line.y1 + (line.y2 - line.y1) * t;
}

export function findSnapYOnWalkLines(x: number, preferredY: number, walkLines: WalkLine[]): number {
  if (walkLines.length === 0) return preferredY;
  let bestY = preferredY;
  let bestDist = Infinity;
  for (const line of walkLines) {
    const minX = Math.min(line.x1, line.x2) - 8;
    const maxX = Math.max(line.x1, line.x2) + 8;
    if (x >= minX && x <= maxX) {
      const y = interpolateLineY(line, x);
      const dist = Math.abs(y - preferredY);
      if (dist < bestDist) {
        bestDist = dist;
        bestY = y;
      }
    }
  }
  if (bestDist < Infinity) return bestY;
  // Fallback: pega a extremidade mais próxima caso o spawn esteja deslocado
  for (const line of walkLines) {
    const candidates = [
      { x: line.x1, y: line.y1 },
      { x: line.x2, y: line.y2 },
    ];
    for (const pt of candidates) {
      const dist = Math.hypot(pt.x - x, pt.y - preferredY);
      if (dist < bestDist) {
        bestDist = dist;
        bestY = pt.y;
      }
    }
  }
  return bestY;
}

export function resolveSideScrollStep(
  curX: number,
  curY: number,
  dx: number,
  dyIntent: number,
  worldW: number,
  worldH: number,
  walkLines: WalkLine[],
  blockZones: BlockZone[],
): { x: number; y: number; blocked: boolean } {
  const targetX = clampNum(curX + dx, 24, worldW - 24);

  // 1) Bloqueios vermelhos na altura do corpo em targetX
  const bodyW = 20;
  const bodyH = 44;
  const testLeft = targetX - bodyW / 2;
  const testTop = curY - bodyH - 4;
  const curLeft = curX - bodyW / 2;

  const isCurrentlyBlocked = blockZones.some((b) =>
    rectsOverlap(curLeft, testTop, bodyW, bodyH, b.x, b.y, b.w, b.h),
  );
  if (!isCurrentlyBlocked) {
    for (const b of blockZones) {
      if (rectsOverlap(testLeft, testTop, bodyW, bodyH, b.x, b.y, b.w, b.h)) {
        return { x: curX, y: curY, blocked: true };
      }
    }
  }

  // 2) Se não há linhas desenhadas, movimentação livre horizontal na altura atual
  if (walkLines.length === 0) {
    return { x: targetX, y: clampNum(curY, 60, worldH - 12), blocked: false };
  }

  const candidatesAtTarget: Array<{ y: number; dist: number }> = [];
  for (const line of walkLines) {
    const minX = Math.min(line.x1, line.x2) - 8;
    const maxX = Math.max(line.x1, line.x2) + 8;
    if (targetX >= minX && targetX <= maxX) {
      const y = interpolateLineY(line, targetX);
      candidatesAtTarget.push({ y, dist: Math.abs(y - curY) });
    }
  }

  // Troca vertical de plataforma/escada com W/S dentro do alcance de 115px
  if (dyIntent < 0) {
    const higher = candidatesAtTarget
      .filter((c) => c.y < curY - 4 && c.y >= curY - 120)
      .sort((a, b) => b.y - a.y);
    if (higher.length > 0) {
      return { x: targetX, y: higher[0].y, blocked: false };
    }
  } else if (dyIntent > 0) {
    const lower = candidatesAtTarget
      .filter((c) => c.y > curY + 4 && c.y <= curY + 120)
      .sort((a, b) => a.y - b.y);
    if (lower.length > 0) {
      return { x: targetX, y: lower[0].y, blocked: false };
    }
  }

  // Continua na linha conectada dentro da tolerância suave (inclui subidas diagonais contínuas)
  const continuous = candidatesAtTarget
    .filter((c) => c.dist <= 44)
    .sort((a, b) => a.dist - b.dist);

  if (continuous.length > 0) {
    return { x: targetX, y: continuous[0].y, blocked: false };
  }

  // Se não há piso na mesma altura no destino, segura na borda para não cair no vazio
  return { x: curX, y: curY, blocked: Math.abs(dx) > 0.1 };
}

// ============================================================
// TEMPLATES INICIAIS PRONTOS PARA COMEÇAR
// ============================================================

export function createStreetParallaxTemplate(): SceneProjectData {
  return {
    version: 1,
    id: uid('cena_rua'),
    name: 'Rua Subterrânea · Exemplo Parallax',
    mode: 'street_parallax',
    worldWidth: 2200,
    worldHeight: 540,
    characterId: 'protagonista_padrao',
    characterScale: 2.0,
    topdownParallaxStrength: 0,
    spawn: { x: 220, y: 468 },
    layers: [
      {
        id: uid('lyr'),
        name: 'Fundo Túnel D04 (Repetido)',
        src: '/sprites/d04/bg_d04_parallax_v2.jpg',
        plane: 'bg_far',
        x: 0,
        y: 0,
        height: 440,
        parallaxX: 0.28,
        tileX: true,
        flipX: false,
        opacity: 1,
        visible: true,
        locked: false,
        ySortOffset: 0,
      },
      {
        id: uid('lyr'),
        name: 'Condomínio 4 Andares D04',
        src: '/sprites/d04/condominio_medio_4andar.png',
        plane: 'bg_mid',
        x: 190,
        y: 96,
        height: 368,
        parallaxX: 0.72,
        tileX: false,
        flipX: false,
        opacity: 1,
        visible: true,
        locked: false,
        ySortOffset: 0,
      },
      {
        id: uid('lyr'),
        name: 'Bloco Carvalho D04',
        src: '/sprites/d04/bloco_carvalho.png',
        plane: 'bg_mid',
        x: 780,
        y: 120,
        height: 344,
        parallaxX: 0.72,
        tileX: false,
        flipX: false,
        opacity: 1,
        visible: true,
        locked: false,
        ySortOffset: 0,
      },
      {
        id: uid('lyr'),
        name: 'Padaria do Bairro D04',
        src: '/sprites/d04/padaria_bairro.png',
        plane: 'world',
        x: 1280,
        y: 230,
        height: 234,
        parallaxX: 1,
        tileX: false,
        flipX: false,
        opacity: 1,
        visible: true,
        locked: false,
        ySortOffset: 0,
      },
      {
        id: uid('lyr'),
        name: 'Fonte da Praça',
        src: '/sprites/rua/fonte_praca.png',
        plane: 'world',
        x: 560,
        y: 356,
        height: 112,
        parallaxX: 1,
        tileX: false,
        flipX: false,
        opacity: 1,
        visible: true,
        locked: false,
        ySortOffset: 0,
      },
      {
        id: uid('lyr'),
        name: 'Poste Industrial',
        src: '/sprites/rua/poste_praca.png',
        plane: 'fg',
        x: 960,
        y: 274,
        height: 218,
        parallaxX: 1.15,
        tileX: false,
        flipX: false,
        opacity: 1,
        visible: true,
        locked: false,
        ySortOffset: 0,
      },
    ],
    walkLines: [
      { id: uid('wk'), label: 'Calçada Principal', x1: 60, y1: 468, x2: 2140, y2: 468 },
      { id: uid('wk'), label: 'Rampa Padaria', x1: 1210, y1: 468, x2: 1320, y2: 432 },
      { id: uid('wk'), label: 'Patamar Padaria', x1: 1320, y1: 432, x2: 1620, y2: 432 },
    ],
    walkAreas: [],
    blockZones: [
      { id: uid('blk'), label: 'Limite Esquerdo', x: 0, y: 260, w: 60, h: 250 },
      { id: uid('blk'), label: 'Barreira Leste', x: 2140, y: 260, w: 60, h: 250 },
    ],
    updatedAt: new Date().toISOString(),
  };
}

export function createTopDownTemplate(): SceneProjectData {
  return {
    version: 1,
    id: uid('cena_td'),
    name: 'Interior Top-Down 3/4 · Base Sala',
    mode: 'interior_topdown',
    worldWidth: 800,
    worldHeight: 600,
    characterId: 'protagonista_padrao',
    characterScale: 2.15,
    topdownParallaxStrength: 14,
    spawn: { x: 336, y: 424 },
    layers: [
      {
        id: uid('lyr'),
        name: 'Sala Base 16-bit (Apto 12)',
        src: '/sprites/interiores/apto12_sala_rpg16.jpg?v=4',
        plane: 'bg_far',
        x: 0,
        y: 0,
        height: 600,
        parallaxX: 0.9,
        tileX: false,
        flipX: false,
        opacity: 1,
        visible: true,
        locked: false,
        ySortOffset: 0,
      },
      {
        id: uid('lyr'),
        name: 'Caixote Móvel (Y-Sort)',
        src: '/sprites/rua/caixote_madeira.png',
        plane: 'world',
        x: 376,
        y: 344,
        height: 46,
        parallaxX: 1,
        tileX: false,
        flipX: false,
        opacity: 1,
        visible: true,
        locked: false,
        ySortOffset: -4,
      },
    ],
    walkLines: [],
    walkAreas: [{ id: uid('wa'), label: 'Piso da Sala', x: 112, y: 244, w: 576, h: 250 }],
    blockZones: [
      { id: uid('blk'), label: 'Sofá', x: 100, y: 285, w: 78, h: 133 },
      { id: uid('blk'), label: 'Rack TV + Estante', x: 225, y: 195, w: 190, h: 80 },
      { id: uid('blk'), label: 'Bancada Direita', x: 462, y: 282, w: 195, h: 100 },
    ],
    updatedAt: new Date().toISOString(),
  };
}

export function createBlankTemplate(mode: SceneBuilderMode): SceneProjectData {
  const isTopDown = mode === 'interior_topdown';
  const worldWidth =
    mode === 'street_parallax' ? 2400 : mode === 'interior_parallax' ? 1280 : 800;
  const worldHeight = isTopDown ? 600 : 540;

  return {
    version: 1,
    id: uid('cena_nova'),
    name:
      mode === 'street_parallax'
        ? 'Nova Rua Parallax (GPT)'
        : mode === 'interior_parallax'
          ? 'Novo Interior Parallax (GPT)'
          : 'Novo Interior Top-Down 3/4 (GPT)',
    mode,
    worldWidth,
    worldHeight,
    characterId: 'protagonista_padrao',
    characterScale: isTopDown ? 2.15 : 2.0,
    topdownParallaxStrength: isTopDown ? 14 : 0,
    spawn: isTopDown ? { x: 400, y: 400 } : { x: 200, y: 468 },
    layers: [],
    walkLines: isTopDown
      ? []
      : [{ id: uid('wk'), label: 'Linha de Piso 1', x1: 40, y1: 468, x2: worldWidth - 40, y2: 468 }],
    walkAreas: isTopDown
      ? [{ id: uid('wa'), label: 'Área Caminhável 1', x: 96, y: 210, w: 608, h: 310 }]
      : [],
    blockZones: [],
    updatedAt: new Date().toISOString(),
  };
}

// ============================================================
// PERSISTÊNCIA LOCAL E JSON
// ============================================================

const STORAGE_KEY = 'undermarket_scene_builder_projects_v1';

export function loadSavedProjects(): SceneProjectData[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SceneProjectData =>
        Boolean(item && typeof item === 'object' && item.version === 1 && Array.isArray(item.layers)),
    );
  } catch {
    return [];
  }
}

export function saveProjectToStorage(
  project: SceneProjectData,
): { ok: boolean; error?: string; list: SceneProjectData[] } {
  const existing = loadSavedProjects();
  const stamped: SceneProjectData = {
    ...project,
    updatedAt: new Date().toISOString(),
  };
  const idx = existing.findIndex((p) => p.id === stamped.id);
  const next = [...existing];
  if (idx >= 0) next[idx] = stamped;
  else next.unshift(stamped);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return { ok: true, list: next };
  } catch {
    return {
      ok: false,
      error:
        'Imagens enviadas excederam a cota do navegador (~5MB). Use "Exportar JSON" para salvar este projeto sem limite de tamanho.',
      list: existing,
    };
  }
}

export function deleteProjectFromStorage(id: string): SceneProjectData[] {
  const next = loadSavedProjects().filter((p) => p.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function parseImportedProjectJson(raw: string): SceneProjectData | null {
  try {
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return null;
    if (
      p.mode !== 'street_parallax' &&
      p.mode !== 'interior_parallax' &&
      p.mode !== 'interior_topdown'
    ) {
      return null;
    }
    if (!Array.isArray(p.layers)) return null;
    return {
      version: 1,
      id: typeof p.id === 'string' && p.id ? p.id : uid('cena_imp'),
      name: typeof p.name === 'string' && p.name ? p.name : 'Cena Importada',
      mode: p.mode,
      worldWidth: typeof p.worldWidth === 'number' ? clampNum(p.worldWidth, 640, 8000) : 1600,
      worldHeight: typeof p.worldHeight === 'number' ? clampNum(p.worldHeight, 360, 1200) : 540,
      characterId: typeof p.characterId === 'string' ? p.characterId : 'protagonista_padrao',
      characterScale:
        typeof p.characterScale === 'number' ? clampNum(p.characterScale, 0.8, 4.5) : 2.0,
      topdownParallaxStrength:
        typeof p.topdownParallaxStrength === 'number' ? p.topdownParallaxStrength : 14,
      spawn:
        p.spawn && typeof p.spawn.x === 'number' && typeof p.spawn.y === 'number'
          ? { x: p.spawn.x, y: p.spawn.y }
          : { x: 240, y: 420 },
      layers: p.layers,
      walkLines: Array.isArray(p.walkLines) ? p.walkLines : [],
      walkAreas: Array.isArray(p.walkAreas) ? p.walkAreas : [],
      blockZones: Array.isArray(p.blockZones) ? p.blockZones : [],
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
