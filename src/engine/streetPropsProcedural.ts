export type StreetPropCategory = 'poste' | 'arvore' | 'banco' | 'equipamento';

export type StreetPropInteractionKind =
  | 'sit'
  | 'toggle_light'
  | 'grow_tree'
  | 'terminal'
  | 'vending'
  | 'rummage'
  | 'valve'
  | 'sign';

export interface PropSeatSlot {
  id: string;
  /** Offset horizontal em relação ao centerX em coordenadas 1× */
  offsetX: number;
  /** Offset vertical da âncora footY em relação ao groundY em coordenadas 1× */
  footOffsetY: number;
  pose: 'seated_front' | 'seated_back';
  facing: 1 | -1;
}

export interface PropSignSlot {
  id: string;
  /** Posição em relação ao canto superior-esquerdo do prop em 1× */
  ox: number;
  oy: number;
  w: number;
  h: number;
  defaultText: string;
  textColor: string;
}

export interface PropLightSlot {
  /** Posição relativa ao canto superior-esquerdo do prop em 1× */
  ox: number;
  oy: number;
  r: number;
  alpha: number;
  color: string;
  cone?: { topW: number; botW: number; height: number };
}

export interface PropHitboxLocal {
  /** Retângulo relativo ao centro horizontal (0) e linha do chão (0, negativo para cima) em 1× */
  ox: number;
  oy: number;
  w: number;
  h: number;
}

export interface InteractiveStreetPropDef {
  id: string;
  name: string;
  category: StreetPropCategory;
  logicalW: number;
  logicalH: number;
  interactionKind: StreetPropInteractionKind;
  promptLabel: string;
  approachRadius: number;
  interactHitbox: PropHitboxLocal;
  seatSlots?: PropSeatSlot[];
  signSlots?: PropSignSlot[];
  hasFrontLayer: boolean;
  description: string;
  improvements: string[];
}

export interface StreetPropRuntimeState {
  powered: boolean;
  activeTimer: number;
  rummaged: boolean;
  customSignText?: string;
  occupiedSeatId?: string | null;
}

export interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const OUTLINE = '#141013';

function createOffscreen(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D context unavailable');
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function makeDrawPrimitives(ctx: CanvasRenderingContext2D) {
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  const box = (x: number, y: number, w: number, h: number, fill: string, topHi?: string, botSh?: string) => {
    r(x, y, w, h, OUTLINE);
    if (w > 2 && h > 2) {
      r(x + 1, y + 1, w - 2, h - 2, fill);
      if (topHi) r(x + 1, y + 1, w - 2, 1, topHi);
      if (botSh) r(x + 1, y + h - 2, w - 2, 1, botSh);
    }
  };

  const disk = (cx: number, cy: number, rad: number, color: string) => {
    ctx.fillStyle = color;
    for (let dy = -rad; dy <= rad; dy += 1) {
      const dx = Math.floor(Math.sqrt(Math.max(0, rad * rad - dy * dy)));
      ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
    }
  };

  return { r, box, disk };
}

interface PropVisualBuild {
  backCanvas: HTMLCanvasElement;
  frontCanvas: HTMLCanvasElement | null;
  lights: PropLightSlot[];
}

const propVisualCache = new Map<string, PropVisualBuild>();

function buildPropVisual(def: InteractiveStreetPropDef, powered: boolean, rummaged: boolean): PropVisualBuild {
  const cacheKey = `${def.id}:${powered ? 1 : 0}:${rummaged ? 1 : 0}`;
  const cached = propVisualCache.get(cacheKey);
  if (cached) return cached;

  const { logicalW: W, logicalH: H } = def;
  const back = createOffscreen(W, H);
  const { r, box, disk } = makeDrawPrimitives(back.ctx);
  let frontCanvas: HTMLCanvasElement | null = null;
  const lights: PropLightSlot[] = [];

  if (def.id === 'poste_duplo_praca') {
    const cx = Math.floor(W / 2);
    // Base rebitada em pedra ardósia e ferro fundido
    box(cx - 6, H - 14, 12, 14, '#2b2833', '#4b4859', '#1c1a24');
    box(cx - 4, H - 22, 8, 9, '#3e3a4a', '#635d73', '#221f2d');
    // Haste central chanfrada + caixa de disjuntor lateral clicável
    box(cx - 2, 14, 4, H - 35, '#2b2833', '#635d73', '#1c1a24');
    r(cx - 1, 16, 1, H - 38, '#635d73');
    // Disjuntor na altura da mão do personagem
    box(cx + 2, H - 34, 6, 10, '#3e3a4a', '#635d73', '#1c1a24');
    r(cx + 4, H - 31, 2, 2, powered ? '#7cc447' : '#DC2626');
    r(cx + 4, H - 28, 2, 3, powered ? '#E29A3C' : '#4b4859');
    // Braços ornamentados simétricos no topo
    box(3, 12, W - 6, 4, '#2b2833', '#635d73', '#1c1a24');
    r(cx - 7, 16, 4, 4, '#a37b36');
    r(cx + 3, 16, 4, 4, '#a37b36');
    // Lanternas esquerda e direita com capô de bronze
    for (const lx of [5, W - 5]) {
      box(lx - 4, 10, 8, 4, '#a37b36', '#d3ac60', '#5c4218');
      box(lx - 3, 14, 6, 9, powered ? '#E29A3C' : '#2e3340', powered ? '#FEF3C7' : '#475569', '#221f2d');
      if (powered) {
        r(lx - 2, 16, 4, 5, '#FEF3C7');
        lights.push({
          ox: lx,
          oy: 18,
          r: 22,
          alpha: 0.28,
          color: '#E29A3C',
          cone: { topW: 8, botW: 36, height: 68 },
        });
      }
    }
    // Pináculo central de bronze
    box(cx - 2, 5, 4, 7, '#a37b36', '#d3ac60');
  } else if (def.id === 'poste_industrial_rua') {
    const px = 4;
    box(px - 3, H - 12, 8, 12, '#221f2d', '#4b4859', '#141013');
    box(px - 1, 10, 4, H - 21, '#2b2833', '#635d73', '#1c1a24');
    // Cano de cobre paralelo (infraestrutura urbana)
    r(px + 3, 22, 2, H - 30, '#805637');
    r(px + 3, H - 34, 4, 6, '#3e3a4a');
    r(px + 4, H - 32, 2, 2, powered ? '#7cc447' : '#DC2626');
    // Braço inclinado à direita
    box(px + 1, 7, 13, 4, '#3e3a4a', '#635d73');
    box(11, 11, 8, 4, '#a37b36', '#d3ac60');
    box(12, 14, 6, 6, powered ? '#E29A3C' : '#262b36', powered ? '#FEF3C7' : '#475569');
    if (powered) {
      r(13, 15, 4, 4, '#FEF3C7');
      lights.push({
        ox: 15,
        oy: 17,
        r: 24,
        alpha: 0.28,
        color: '#E29A3C',
        cone: { topW: 7, botW: 34, height: 64 },
      });
    }
  } else if (def.id === 'balizador_calcada') {
    box(1, H - 4, W - 2, 4, '#2b2833', '#635d73');
    box(2, 6, W - 4, H - 10, '#221f2d', '#4b4859');
    box(1, 2, W - 2, 6, '#a37b36', '#d3ac60', '#5c361c');
    r(3, 4, W - 6, 3, powered ? '#FEF3C7' : '#3e3a4a');
    r(3, 10, W - 6, 2, '#a37b36');
    if (powered) {
      lights.push({ ox: W / 2, oy: 5, r: 12, alpha: 0.24, color: '#50C8C2' });
    }
  } else if (def.id === 'arvore_praca_uv') {
    const cx = Math.floor(W / 2);
    // Arco metálico traseiro com calha de iluminação de cultivo UV/âmbar (lore 100% subterrâneo!)
    box(6, 5, 4, H - 20, '#2b2833', '#4b4859');
    box(W - 10, 5, 4, H - 20, '#2b2833', '#4b4859');
    box(6, 3, W - 12, 6, '#3e3a4a', '#635d73', '#1c1a24');
    // Cano de cobre de irrigação subindo pela direita até a base
    r(W - 13, 30, 3, H - 44, '#805637');
    r(W - 12, 30, 1, H - 44, '#d3ac60');
    box(W - 15, H - 30, 7, 5, '#5c361c', '#a37b36');
    // Barra de lâmpada de cultivo artificial (ciano UV + espectro cálido)
    box(16, 8, W - 32, 4, '#221f2d', '#4b4859');
    r(18, 10, W - 36, 2, powered ? '#50C8C2' : '#384252');
    r(26, 10, W - 52, 2, powered ? '#FEF3C7' : '#384252');

    // Tronco orgânico segmentado (4 tons de madeira + raízes na terra)
    box(cx - 5, 52, 10, H - 64, '#4a2e1f', '#886448', '#2a1a12');
    r(cx - 3, 54, 3, H - 68, '#886448');
    r(cx - 8, H - 22, 5, 6, '#4a2e1f');
    r(cx + 3, H - 22, 5, 6, '#4a2e1f');
    // Galhos secundários
    r(cx - 12, 48, 8, 3, '#4a2e1f');
    r(cx + 4, 44, 10, 3, '#4a2e1f');

    // Copa frondosa pixel-art em 5 camadas com sombreamento de bloco e pequenas flores
    const canopyClusters: Array<[number, number, number, string]> = [
      [cx, 38, 22, '#141013'],
      [cx - 16, 44, 14, '#141013'],
      [cx + 16, 42, 14, '#141013'],
      [cx - 10, 26, 13, '#141013'],
      [cx + 10, 26, 13, '#141013'],
      [cx, 38, 20, '#2b4728'],
      [cx - 16, 44, 12, '#2b4728'],
      [cx + 16, 42, 12, '#2b4728'],
      [cx - 10, 26, 11, '#375931'],
      [cx + 10, 26, 11, '#375931'],
      [cx - 4, 34, 15, '#4c7838'],
      [cx - 15, 41, 9, '#4c7838'],
      [cx + 13, 39, 9, '#588a3e'],
      [cx, 24, 10, '#6ba344'],
      [cx - 8, 32, 8, '#7cc447'],
      [cx + 7, 30, 8, '#7cc447'],
      [cx - 2, 22, 6, powered ? '#a7df68' : '#7cc447'],
    ];
    for (const [bx, by, rad, col] of canopyClusters) disk(bx, by, rad, col);

    // Pequenas flores / frutos sob luz de cultivo
    for (const [fx, fy, fc] of [
      [cx - 12, 34, '#f05d4e'],
      [cx + 11, 35, '#FEF3C7'],
      [cx - 3, 27, '#E29A3C'],
      [cx + 4, 41, '#f05d4e'],
      [cx - 18, 43, '#FEF3C7'],
      [cx + 16, 39, '#E29A3C'],
    ] as Array<[number, number, string]>) {
      r(fx, fy, 2, 2, fc);
    }

    // Floreira robusta em concreto com faixa de azulejo brasileiro
    box(8, H - 17, W - 16, 17, '#565048', '#a39a84', '#2b2833');
    r(10, H - 15, W - 20, 3, '#3b2618'); // terra adubada
    // Faixa de azulejo #455978 / #c0b9a0
    for (let tx = 11; tx < W - 13; tx += 6) {
      r(tx, H - 10, 5, 5, '#c0b9a0');
      r(tx + 1, H - 9, 3, 3, '#455978');
    }

    if (powered) {
      lights.push({
        ox: cx,
        oy: 12,
        r: 32,
        alpha: 0.22,
        color: '#50C8C2',
        cone: { topW: W - 34, botW: W - 14, height: 56 },
      });
    }
  } else if (def.id === 'arvore_vaso_galeria') {
    const cx = Math.floor(W / 2) - 2;
    // Poste lateral acoplado ao vaso sustentando lâmpada UV de cultivo
    box(W - 9, 6, 4, H - 12, '#3e3a4a', '#635d73');
    box(cx - 4, 4, W - cx - 2, 4, '#2b2833', '#635d73');
    r(cx - 2, 8, 12, 2, powered ? '#7cc447' : '#384252');
    // Tronco fino sinuoso
    box(cx - 2, 34, 5, H - 48, '#5c361c', '#886448');
    for (const [bx, by, rad, col] of [
      [cx, 28, 14, '#141013'],
      [cx - 8, 33, 9, '#141013'],
      [cx + 8, 31, 9, '#141013'],
      [cx, 28, 12, '#2d4c2b'],
      [cx - 8, 33, 7, '#375931'],
      [cx + 8, 31, 7, '#4c7838'],
      [cx - 2, 24, 8, '#6ba344'],
      [cx + 2, 22, 6, '#7cc447'],
    ] as Array<[number, number, number, string]>) {
      disk(bx, by, rad, col);
    }
    r(cx - 5, 25, 2, 2, '#f05d4e');
    r(cx + 4, 29, 2, 2, '#E29A3C');
    // Vaso octogonal em concreto e latão
    box(cx - 11, H - 16, 22, 16, '#465663', '#687783', '#221f2d');
    box(cx - 13, H - 18, 26, 4, '#716b60', '#a39a84');
    r(cx - 10, H - 10, 20, 2, '#a37b36');
    if (powered) {
      lights.push({
        ox: cx + 4,
        oy: 9,
        r: 22,
        alpha: 0.2,
        color: '#7cc447',
        cone: { topW: 12, botW: 34, height: 42 },
      });
    }
  } else if (def.id === 'canteiro_hidroponico') {
    // Suportes traseiros + barra luminosa hidropônica
    box(4, 3, 3, H - 14, '#3e3a4a', '#635d73');
    box(W - 7, 3, 3, H - 14, '#3e3a4a', '#635d73');
    box(4, 2, W - 8, 4, '#2b2833', '#635d73');
    r(8, 6, W - 16, 2, powered ? '#50C8C2' : '#384252');
    // Arbustos e hortaliças densas
    for (let x = 10; x < W - 10; x += 8) {
      disk(x, H - 16, 7, '#141013');
      disk(x, H - 16, 6, '#375931');
      disk(x - 1, H - 18, 4, '#6ba344');
      if (x % 16 === 2) r(x, H - 18, 2, 2, '#f05d4e');
    }
    // Canteiro de alvenaria
    box(2, H - 13, W - 4, 13, '#3e3a4a', '#716b60', '#221f2d');
    r(4, H - 9, W - 8, 2, '#2b2833');
    if (powered) {
      lights.push({ ox: W / 2, oy: 7, r: 24, alpha: 0.18, color: '#50C8C2' });
    }
  } else if (def.id === 'banco_madeira_praca') {
    // Camada traseira: pés traseiros, encosto em 3 ripas e assento
    box(5, H - 22, 4, 22, '#221f2d', '#4b4859');
    box(W - 9, H - 22, 4, 22, '#221f2d', '#4b4859');
    // Ripas do encosto com brilho no topo e sombra inferior
    box(4, 3, W - 8, 4, '#886448', '#b58348', '#4a2e1f');
    box(4, 8, W - 8, 4, '#7a573e', '#a77b4e', '#4a2e1f');
    // Assento horizontal em y = H - 12 (altura exata para quadris de seated_front)
    box(3, H - 12, W - 6, 4, '#8c5a38', '#d3ac60', '#4a2e1f');
    // Camada frontal de oclusão: braços laterais e pernas dianteiras que cobrem as pernas nas bordas
    const front = createOffscreen(W, H);
    const f = makeDrawPrimitives(front.ctx);
    f.box(1, H - 15, 5, 4, '#63402c', '#a77b4e', '#38292b');
    f.box(W - 6, H - 15, 5, 4, '#63402c', '#a77b4e', '#38292b');
    f.box(2, H - 11, 4, 11, '#2b2833', '#635d73');
    f.box(W - 6, H - 11, 4, 11, '#2b2833', '#635d73');
    frontCanvas = front.canvas;
  } else if (def.id === 'banco_metal_estacao') {
    box(5, H - 20, 4, 20, '#221f2d', '#4b4859');
    box(W - 9, H - 20, 4, 20, '#221f2d', '#4b4859');
    box(3, 3, W - 6, 9, '#465663', '#687783', '#221f2d');
    for (let x = 7; x < W - 7; x += 5) {
      r(x, 5, 2, 5, '#221f2d');
    }
    box(2, H - 11, W - 4, 4, '#505a69', '#80838a', '#221f2d');
    // Camada frontal: apoios laterais e divisória central baixa (metrô)
    const front = createOffscreen(W, H);
    const f = makeDrawPrimitives(front.ctx);
    f.box(1, H - 14, 4, 4, '#3e3a4a', '#80838a');
    f.box(Math.floor(W / 2) - 2, H - 14, 4, 4, '#3e3a4a', '#80838a');
    f.box(W - 5, H - 14, 4, 4, '#3e3a4a', '#80838a');
    f.box(2, H - 10, 4, 10, '#2b2833', '#635d73');
    f.box(W - 6, H - 10, 4, 10, '#2b2833', '#635d73');
    frontCanvas = front.canvas;
  } else if (def.id === 'terminal_intranet') {
    // Pedestal e corpo blindado do terminal CRT público
    box(6, H - 5, W - 12, 5, '#2b2833', '#635d73');
    box(9, H - 18, W - 18, 14, '#3e3a4a', '#635d73', '#221f2d');
    box(2, 4, W - 4, 26, '#2b3240', '#635d73', '#1c1a24');
    // Antena superior
    r(W - 6, 0, 2, 5, '#4b4859');
    r(W - 6, 0, 2, 1, powered ? '#50C8C2' : '#DC2626');
    // Tela CRT
    box(5, 7, W - 10, 15, powered ? '#0c272d' : '#151820', '#4b4859');
    if (powered) {
      r(7, 9, W - 14, 2, '#50C8C2');
      r(7, 13, 10, 2, '#99d7c8');
      r(7, 17, 13, 2, '#E29A3C');
      lights.push({ ox: W / 2, oy: 14, r: 16, alpha: 0.22, color: '#50C8C2' });
    }
    // Mesa teclado inclinada
    box(4, 24, W - 8, 5, '#3e3a4a', '#80838a');
    r(7, 25, W - 14, 2, '#1c1a24');
  } else if (def.id === 'maquina_bebidas') {
    box(2, 2, W - 4, H - 4, '#2b3844', '#687783', '#1c1a24');
    r(4, H - 3, 5, 3, '#141013');
    r(W - 9, H - 3, 5, 3, '#141013');
    // Vitrine de refrigerantes e garrafas térmicas
    box(5, 6, W - 14, 28, powered ? '#16313a' : '#171c24', '#80838a');
    const drinkColors = ['#E29A3C', '#50C8C2', '#f05d4e', '#7cc447'];
    for (let row = 0; row < 3; row += 1) {
      const sy = 13 + row * 8;
      r(6, sy, W - 16, 1, '#635d73');
      for (let col = 0; col < 4; col += 1) {
        const dx = 7 + col * 4;
        const dc = drinkColors[(row + col) % drinkColors.length];
        r(dx, sy - 5, 3, 5, dc);
        r(dx, sy - 5, 3, 1, '#FEF3C7');
      }
    }
    // Painel lateral de moeda e seleção
    r(W - 8, 8, 4, 9, powered ? '#E29A3C' : '#3e3a4a');
    r(W - 7, 20, 2, 3, powered ? '#7cc447' : '#475569');
    // Gaveta de retirada
    box(6, H - 14, W - 12, 8, '#141013', '#4b4859');
    r(9, H - 11, W - 18, 3, '#221f2d');
    if (powered) {
      lights.push({ ox: W / 2 - 2, oy: 20, r: 22, alpha: 0.22, color: '#50C8C2' });
    }
  } else if (def.id === 'lixeira_sucata') {
    // Tampa fechada ou levemente articulada quando vasculhada
    box(2, rummaged ? 2 : 5, W - 4, 5, '#374b28', '#78924a', '#1c1a24');
    box(3, 9, W - 6, H - 11, '#2d4536', '#587236', '#1c1a24');
    r(5, 11, W - 10, 2, '#1c1a24');
    // Símbolo de reciclagem em blocos claros
    r(7, 16, 6, 2, '#c0b9a0');
    r(6, 18, 2, 4, '#c0b9a0');
    r(12, 18, 2, 4, '#c0b9a0');
    r(7, 22, 6, 2, '#c0b9a0');
    if (rummaged) {
      // Tampa entreaberta com sucata de cobre aparecendo
      r(6, 7, 4, 3, '#b5934e');
      r(10, 8, 3, 2, '#50C8C2');
    }
  } else if (def.id === 'hidrante_pressao') {
    box(2, H - 4, W - 4, 4, '#4b4859', '#80838a');
    box(5, 7, W - 10, H - 11, '#8f2d28', '#dc8473', '#4a1d17');
    box(4, 2, W - 8, 6, '#a84232', '#FEF3C7', '#4a1d17');
    r(7, 0, 4, 3, '#a37b36'); // porca superior
    box(1, 12, 5, 6, '#a84232', '#dc8473');
    box(W - 6, 12, 5, 6, '#a84232', '#dc8473');
  } else if (def.id === 'placa_setor_dinamica') {
    const cx = Math.floor(W / 2);
    box(cx - 4, H - 6, 8, 6, '#3e3a4a', '#635d73');
    box(cx - 2, 18, 4, H - 23, '#2b2833', '#635d73');
    // Placa superior VAZIA (texto dinâmico renderizado em HiDPI!)
    box(2, 2, W - 4, 16, '#17131E', '#E29A3C', '#2b2833');
    r(4, 4, 1, 1, '#a39a84');
    r(W - 5, 4, 1, 1, '#a39a84');
    r(4, 15, 1, 1, '#a39a84');
    r(W - 5, 15, 1, 1, '#a39a84');
    // Subplaca indicadora de direção ciano abaixo
    box(5, 21, W - 10, 12, '#16313a', '#50C8C2', '#1c1a24');
    r(10, 26, W - 24, 2, '#50C8C2');
    r(W - 14, 25, 3, 4, '#FEF3C7');
    if (powered) {
      lights.push({ ox: cx, oy: 10, r: 18, alpha: 0.18, color: '#E29A3C' });
    }
  }

  const built: PropVisualBuild = {
    backCanvas: back.canvas,
    frontCanvas,
    lights,
  };
  propVisualCache.set(cacheKey, built);
  return built;
}

export const STREET_PROPS_CATALOG: InteractiveStreetPropDef[] = [
  {
    id: 'poste_duplo_praca',
    name: 'Poste Duplo de Praça (Com Disjuntor)',
    category: 'poste',
    logicalW: 30,
    logicalH: 92,
    interactionKind: 'toggle_light',
    promptLabel: '[E] Ligar / Desligar Poste',
    approachRadius: 48,
    interactHitbox: { ox: -15, oy: -92, w: 30, h: 92 },
    hasFrontLayer: false,
    description: 'Poste ornamental de ferro fundido e bronze com disjuntor na base e dois cones de luz âmbar.',
    improvements: [
      'Conectar estado `powered` ao circuito de apagão do Distrito 03.',
      'Permitir piscar sutil em dia de tempestade elétrica ou sobrecarga da Usina D07.',
    ],
  },
  {
    id: 'poste_industrial_rua',
    name: 'Poste Industrial com Tubulação',
    category: 'poste',
    logicalW: 20,
    logicalH: 84,
    interactionKind: 'toggle_light',
    promptLabel: '[E] Alternar Luminária',
    approachRadius: 44,
    interactHitbox: { ox: -10, oy: -84, w: 20, h: 84 },
    hasFrontLayer: false,
    description: 'Poste estreito de calçada com tubo paralelo de cobre e braço assimétrico sobre a via.',
    improvements: [
      'Adicionar variação de lâmpada piscante (flicker) quando a rede estiver instável.',
    ],
  },
  {
    id: 'balizador_calcada',
    name: 'Balizador de Meio-Fio',
    category: 'poste',
    logicalW: 10,
    logicalH: 26,
    interactionKind: 'toggle_light',
    promptLabel: '[E] Alternar Balizador',
    approachRadius: 36,
    interactHitbox: { ox: -8, oy: -28, w: 16, h: 28 },
    hasFrontLayer: false,
    description: 'Balizador baixo para delimitar praças, cruzamentos e entradas de estação de metrô.',
    improvements: [
      'Mudar cor do halo para verde/ciano quando marcar rotas livres.',
    ],
  },
  {
    id: 'arvore_praca_uv',
    name: 'Árvore de Praça sob Arco UV',
    category: 'arvore',
    logicalW: 76,
    logicalH: 112,
    interactionKind: 'grow_tree',
    promptLabel: '[E] Acionar Irrigação / Luz UV',
    approachRadius: 68,
    interactHitbox: { ox: -36, oy: -112, w: 72, h: 112 },
    hasFrontLayer: false,
    description: 'Árvore ornamental cultivada sob arco metálico UV/âmbar com tubo de irrigação e floreira de azulejo.',
    improvements: [
      'Permitir colher folhas/ervas medicinais ou reparar a válvula de irrigação em missões do D04.',
    ],
  },
  {
    id: 'arvore_vaso_galeria',
    name: 'Árvore Compacta em Vaso com Haste UV',
    category: 'arvore',
    logicalW: 46,
    logicalH: 78,
    interactionKind: 'grow_tree',
    promptLabel: '[E] Irrigar & Pulsar Luz',
    approachRadius: 50,
    interactHitbox: { ox: -23, oy: -78, w: 46, h: 78 },
    hasFrontLayer: false,
    description: 'Árvore de pequeno porte para calçadas estreitas entre comércios, com lâmpada de cultivo integrada.',
    improvements: [
      'Criar variante com fruto cítrico hidropônico para barracas do D03.',
    ],
  },
  {
    id: 'canteiro_hidroponico',
    name: 'Canteiro Hidropônico de Rua',
    category: 'arvore',
    logicalW: 56,
    logicalH: 34,
    interactionKind: 'grow_tree',
    promptLabel: '[E] Ligar Cultivo / Regar',
    approachRadius: 54,
    interactHitbox: { ox: -28, oy: -36, w: 56, h: 36 },
    hasFrontLayer: false,
    description: 'Canteiro baixo modular de alvenaria com hortaliças e barra luminosa de cultivo.',
    improvements: [
      'Sincronizar produção com estoque de ingredientes das barracas do D03/D04.',
    ],
  },
  {
    id: 'banco_madeira_praca',
    name: 'Banco de Madeira Sentável (2 Lugares)',
    category: 'banco',
    logicalW: 56,
    logicalH: 26,
    interactionKind: 'sit',
    promptLabel: '[E] Sentar no Banco (Recuperar Fôlego)',
    approachRadius: 56,
    interactHitbox: { ox: -28, oy: -28, w: 56, h: 28 },
    seatSlots: [
      { id: 'esq', offsetX: -12, footOffsetY: 1, pose: 'seated_front', facing: 1 },
      { id: 'dir', offsetX: 12, footOffsetY: 1, pose: 'seated_front', facing: -1 },
    ],
    hasFrontLayer: true,
    description: 'Banco clássico de ripas com camada frontal de oclusão para braços laterais e dois assentos reais.',
    improvements: [
      'Permitir NPCs idosos e transeuntes sentarem automaticamente no segundo assento livre.',
    ],
  },
  {
    id: 'banco_metal_estacao',
    name: 'Banco Metálico de Estação (2 Lugares)',
    category: 'banco',
    logicalW: 52,
    logicalH: 24,
    interactionKind: 'sit',
    promptLabel: '[E] Sentar no Banco Metálico',
    approachRadius: 52,
    interactHitbox: { ox: -26, oy: -26, w: 52, h: 26 },
    seatSlots: [
      { id: 'esq', offsetX: -12, footOffsetY: 1, pose: 'seated_front', facing: 1 },
      { id: 'dir', offsetX: 12, footOffsetY: 1, pose: 'seated_front', facing: -1 },
    ],
    hasFrontLayer: true,
    description: 'Banco industrial perfurado com divisória central frontal e dois assentos para plataformas e praças.',
    improvements: [
      'Reutilizar diretamente nas plataformas do Metrô D03/D04 e saguões de elevador.',
    ],
  },
  {
    id: 'terminal_intranet',
    name: 'Terminal Público de Intranet',
    category: 'equipamento',
    logicalW: 28,
    logicalH: 46,
    interactionKind: 'terminal',
    promptLabel: '[E] Consultar Rede Local',
    approachRadius: 44,
    interactHitbox: { ox: -14, oy: -46, w: 28, h: 46 },
    hasFrontLayer: false,
    description: 'Terminal CRT com antena de rede local para consultar cotações e boatos do setor.',
    improvements: [
      'Abrir modal resumido da Intranet com preço do dia sem precisar voltar à loja.',
    ],
  },
  {
    id: 'maquina_bebidas',
    name: 'Máquina Automática de Bebidas',
    category: 'equipamento',
    logicalW: 34,
    logicalH: 52,
    interactionKind: 'vending',
    promptLabel: '[E] Comprar Tônico (+Fôlego)',
    approachRadius: 48,
    interactHitbox: { ox: -17, oy: -52, w: 34, h: 52 },
    hasFrontLayer: false,
    description: 'Máquina iluminada com latas e garrafas em blocos coloridos e bandeja inferior interativa.',
    improvements: [
      'Permitir compra rápida de energético/água na rua sem abrir loja inteira.',
    ],
  },
  {
    id: 'lixeira_sucata',
    name: 'Lixeira / Contêiner Vasculhável',
    category: 'equipamento',
    logicalW: 20,
    logicalH: 30,
    interactionKind: 'rummage',
    promptLabel: '[E] Vasculhar Lixeira',
    approachRadius: 40,
    interactHitbox: { ox: -10, oy: -30, w: 20, h: 30 },
    hasFrontLayer: false,
    description: 'Lixeira metálica com estado visual fechado e entreaberto revelando peças descartadas.',
    improvements: [
      'Sortear pequenas sucata/componentes gratuitos uma vez por dia no D03/D04.',
    ],
  },
  {
    id: 'hidrante_pressao',
    name: 'Hidrante de Pressão Subterrâneo',
    category: 'equipamento',
    logicalW: 18,
    logicalH: 28,
    interactionKind: 'valve',
    promptLabel: '[E] Abrir Válvula de Pressão',
    approachRadius: 38,
    interactHitbox: { ox: -10, oy: -28, w: 20, h: 28 },
    hasFrontLayer: false,
    description: 'Hidrante industrial com válvula interativa que libera névoa de pressão em blocos 2px.',
    improvements: [
      'Criar pequeno evento com Técnicos Hidráulicos pedindo reparo de vazamento.',
    ],
  },
  {
    id: 'placa_setor_dinamica',
    name: 'Placa Direcional de Setor (HiDPI)',
    category: 'equipamento',
    logicalW: 46,
    logicalH: 56,
    interactionKind: 'sign',
    promptLabel: '[E] Ler Placa Direcional',
    approachRadius: 48,
    interactHitbox: { ox: -23, oy: -56, w: 46, h: 56 },
    signSlots: [{ id: 'main', ox: 3, oy: 4, w: 40, h: 12, defaultText: 'D3 · PRAÇA →', textColor: '#FEF3C7' }],
    hasFrontLayer: false,
    description: 'Poste sinalizador com placa vazia no offscreen e texto nítido em JetBrains Mono (suporta 5 idiomas).',
    improvements: [
      'Permitir ao clicar mostrar mini-mapa rápido ou distância até o Metrô e Elevador.',
    ],
  },
];

export function getStreetPropById(id: string): InteractiveStreetPropDef | undefined {
  return STREET_PROPS_CATALOG.find((item) => item.id === id);
}

export function getPropWorldHitbox(
  def: InteractiveStreetPropDef,
  centerX: number,
  groundY: number,
  scale = 2,
): WorldRect {
  return {
    x: Math.round(centerX + def.interactHitbox.ox * scale),
    y: Math.round(groundY + def.interactHitbox.oy * scale),
    w: Math.round(def.interactHitbox.w * scale),
    h: Math.round(def.interactHitbox.h * scale),
  };
}

export function findNearestSeat(
  def: InteractiveStreetPropDef,
  centerX: number,
  groundY: number,
  actorX: number,
  scale = 2,
): { seat: PropSeatSlot; worldX: number; worldFootY: number } | null {
  if (!def.seatSlots || def.seatSlots.length === 0) return null;
  let best = def.seatSlots[0];
  let bestDist = Infinity;
  for (const s of def.seatSlots) {
    const dist = Math.abs(actorX - (centerX + s.offsetX * scale));
    if (dist < bestDist) {
      bestDist = dist;
      best = s;
    }
  }
  return {
    seat: best,
    worldX: Math.round(centerX + best.offsetX * scale),
    worldFootY: Math.round(groundY + best.footOffsetY * scale),
  };
}

export function drawStreetPropBack(
  ctx: CanvasRenderingContext2D,
  def: InteractiveStreetPropDef,
  centerX: number,
  groundY: number,
  state: StreetPropRuntimeState,
  elapsed: number,
  scale = 2,
) {
  const built = buildPropVisual(def, state.powered, state.rummaged);
  const drawW = def.logicalW * scale;
  const drawH = def.logicalH * scale;
  const left = Math.round(centerX - drawW / 2);
  const top = Math.round(groundY - drawH);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // Sombra suave ancorada no chão
  ctx.fillStyle = 'rgba(10, 8, 14, 0.36)';
  ctx.fillRect(left + 2 * scale, groundY - scale, drawW - 4 * scale, 2 * scale);

  ctx.drawImage(built.backCanvas, left, top, drawW, drawH);

  // Linha animada no terminal intranet quando ligado
  if (def.id === 'terminal_intranet' && state.powered) {
    const pulseW = 4 + (Math.floor(elapsed * 5) % 8);
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(left + 7 * scale, top + 11 * scale, pulseW * scale, scale);
  }
  ctx.restore();
}

export function drawStreetPropFront(
  ctx: CanvasRenderingContext2D,
  def: InteractiveStreetPropDef,
  centerX: number,
  groundY: number,
  state: StreetPropRuntimeState,
  elapsed: number,
  scale = 2,
  debug = false,
) {
  const built = buildPropVisual(def, state.powered, state.rummaged);
  const drawW = def.logicalW * scale;
  const drawH = def.logicalH * scale;
  const left = Math.round(centerX - drawW / 2);
  const top = Math.round(groundY - drawH);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Camada frontal de oclusão (ex: braços dos bancos cobrindo bordas das pernas sentadas)
  if (built.frontCanvas) {
    ctx.drawImage(built.frontCanvas, left, top, drawW, drawH);
  }

  // Cones de luz volumétricos & halos suaves em modo aditivo
  if (state.powered && built.lights.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const light of built.lights) {
      const lx = Math.round(left + light.ox * scale);
      const ly = Math.round(top + light.oy * scale);
      const lr = light.r * scale;
      const pulse = 0.92 + Math.sin(elapsed * 4 + centerX * 0.05) * 0.08;
      const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr);
      grad.addColorStop(0, `rgba(254, 243, 199, ${(light.alpha * pulse).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(226, 154, 60, ${(light.alpha * 0.55 * pulse).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(226, 154, 60, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);

      if (light.cone) {
        const cwTop = (light.cone.topW * scale) / 2;
        const cwBot = (light.cone.botW * scale) / 2;
        const ch = light.cone.height * scale;
        const coneGrad = ctx.createLinearGradient(0, ly, 0, ly + ch);
        coneGrad.addColorStop(0, `rgba(254, 243, 199, ${(light.alpha * 0.72 * pulse).toFixed(3)})`);
        coneGrad.addColorStop(1, 'rgba(226, 154, 60, 0)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(lx - cwTop, ly);
        ctx.lineTo(lx + cwTop, ly);
        ctx.lineTo(lx + cwBot, ly + ch);
        ctx.lineTo(lx - cwBot, ly + ch);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Efeitos temporários de interação (irrigação em árvores, vapor no hidrante, lata caindo na máquina)
  if (state.activeTimer > 0) {
    if (def.interactionKind === 'grow_tree') {
      for (let i = 0; i < 8; i += 1) {
        const progress = ((elapsed * 1.8 + i * 0.13) % 1);
        const dropX = Math.round(left + (14 + ((i * 7) % Math.max(12, def.logicalW - 28))) * scale);
        const dropY = Math.round(top + 12 * scale + progress * (def.logicalH - 28) * scale);
        ctx.fillStyle = '#50C8C2';
        ctx.fillRect(dropX, dropY, scale, 2 * scale);
      }
    } else if (def.interactionKind === 'valve') {
      for (let i = 0; i < 10; i += 1) {
        const p = (elapsed * 2.2 + i * 0.1) % 1;
        const sx = Math.round(centerX + (i % 2 === 0 ? 1 : -1) * (8 + p * 26) * scale);
        const sy = Math.round(groundY - 14 * scale - Math.sin(p * Math.PI) * 14 * scale);
        ctx.fillStyle = `rgba(226, 232, 240, ${(0.75 * (1 - p)).toFixed(2)})`;
        ctx.fillRect(sx, sy, 3 * scale, 2 * scale);
      }
    } else if (def.interactionKind === 'vending') {
      ctx.fillStyle = '#E29A3C';
      ctx.fillRect(left + 13 * scale, top + (def.logicalH - 11) * scale, 6 * scale, 4 * scale);
    }
  }

  // Letreiros dinâmicos HiDPI em JetBrains Mono
  if (def.signSlots) {
    for (const slot of def.signSlots) {
      const text = (state.customSignText?.trim() || slot.defaultText).toUpperCase();
      const sx = left + slot.ox * scale;
      const sy = top + slot.oy * scale;
      const sw = slot.w * scale;
      const sh = slot.h * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, sw, sh);
      ctx.clip();
      ctx.font = `bold ${Math.max(10, Math.min(13, Math.floor(sh * 0.56)))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0b0a10';
      ctx.fillText(text, sx + sw / 2 + 1, sy + sh / 2 + 1, sw - 6);
      ctx.fillStyle = slot.textColor;
      ctx.fillText(text, sx + sw / 2, sy + sh / 2, sw - 6);
      ctx.restore();
    }
  }

  // Depuração opcional de hitboxes, raio de aproximação e pontos de assento
  if (debug) {
    const hb = getPropWorldHitbox(def, centerX, groundY, scale);
    ctx.strokeStyle = 'rgba(226, 154, 60, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);

    ctx.strokeStyle = 'rgba(80, 200, 194, 0.4)';
    ctx.beginPath();
    ctx.moveTo(centerX - def.approachRadius, groundY + 4);
    ctx.lineTo(centerX + def.approachRadius, groundY + 4);
    ctx.stroke();

    if (def.seatSlots) {
      for (const s of def.seatSlots) {
        const sx = Math.round(centerX + s.offsetX * scale);
        const sy = Math.round(groundY + s.footOffsetY * scale);
        ctx.fillStyle = state.occupiedSeatId === s.id ? '#7cc447' : '#50C8C2';
        ctx.beginPath();
        ctx.arc(sx, sy - 10 * scale, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

export const STREET_PROPS_CODE_SNIPPET = `// Módulo Reutilizável de Decorações Urbanas Interativas (2 Passagens: Back -> Personagem -> Front)
import {
  getStreetPropById,
  findNearestSeat,
  drawStreetPropBack,
  drawStreetPropFront,
} from '../engine/streetPropsProcedural';

// 1. Renderizar camadas traseiras do prop (antes do personagem para sentar com oclusão):
drawStreetPropBack(ctx, benchDef, propX, groundY, propState, elapsed, 2);

// 2. Desenhar Davi / NPC (se sentado no banco, use seat.worldX, seat.worldFootY e pose 'seated_front'):
drawUnifiedCharacter(ctx, profile, {
  x: actorX,
  footY: actorFootY,
  scale: 2,
  pose: isSitting ? 'seated_front' : 'side_walk',
});

// 3. Renderizar braços frontais do banco, cones de luz, partículas e placa HiDPI:
drawStreetPropFront(ctx, benchDef, propX, groundY, propState, elapsed, 2);`;

export const STREET_PROPS_CODEX_PROMPT = `Crie novos props/decorações urbanas interativas compatíveis com src/engine/streetPropsProcedural.ts:
- Escala 1× offscreen cacheada + blit em 2× no mundo (imageSmoothingEnabled = false) alinhada ao Davi (24×44 em 1× = 48×88px em 2×).
- Contorno #141013 e cores oficiais (#E29A3C, #50C8C2, #7cc447, #4a2e1f, #886448, #3e3a4a).
- Árvores e plantas DEVEM ter floreira/vaso e estrutura artificial de iluminação UV/âmbar e irrigação (proibido árvore ao ar livre).
- Objetos sentáveis DEVEM declarar seatSlots[] (offsetX, footOffsetY, pose: 'seated_front') e camada frontal (frontCanvas) para cobrir braços laterais sobre o personagem.
- Objetos com texto (placas, totens) DEVEM desenhar fundo vazio no 1× e usar signSlots[] em HiDPI "JetBrains Mono".`;
