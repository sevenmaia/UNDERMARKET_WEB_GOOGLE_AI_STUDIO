import { createPlayerSpriteSheet } from './playerSprite.js';
import { createWorkersMonumentSprite } from './monumentSprite.js';

export const WORLD_WIDTH = 10440;

export const STREET_LOCATIONS = [
  { id: 'servico_publico', x: 240, width: 234, color: '#50C8C2', sign: 'SERVIÇO PÚBLICO', tag: 'GUICHÊ & COFRE' },
  { id: 'sua_loja', x: 1104, width: 252, color: '#f05d4e', sign: 'SUA LOJA', tag: 'BOX 07' },
  { id: 'ferro_velho', x: 2676, width: 240, color: '#f2b238', sign: 'FERRO-VELHO', tag: 'COMPONENTES' },
  { id: 'barracas_comida', x: 3012, width: 240, color: '#f29544', sign: 'BARRACAS DA PRAÇA', tag: 'COMIDA & PEIXE' },
  { id: 'estatua_trabalhadores', x: 3816, width: 270, color: '#E29A3C', sign: 'MEMORIAL PIONEIROS', tag: 'PRAÇA CENTRAL' },
  { id: 'mural_rede', x: 4176, width: 192, color: '#50C8C2', sign: 'REDE LOCAL D03', tag: 'BOLETINS' },
  { id: 'elevador_meio', x: 4716, width: 246, color: '#E29A3C', sign: 'ELEVADOR CENTRAL', tag: 'MEIO · D1–D7', isElevator: true },
  { id: 'oficina', x: 5364, width: 228, color: '#f29544', sign: 'OFICINA', tag: 'FERRAMENTAS' },
  { id: 'bar', x: 6564, width: 246, color: '#f2b238', sign: 'BAR COLETORES', tag: 'DESCANSO' },
  { id: 'arena_boxe', x: 6858, width: 234, color: '#DC2626', sign: 'ARENA UNDERMARKET', tag: 'LUTA LIVRE · SUBSOLO', isBoxing: true },
  { id: 'doca', x: 7782, width: 246, color: '#50C8C2', sign: 'DOCA · LAGO VERDE', tag: 'CARAVANAS' },
  { id: 'lixao', x: 8382, width: 270, color: '#7cc447', sign: 'ACESSO AO LIXÃO', tag: 'DESCARTE D03' },
  { id: 'estacao_trem', x: 9144, width: 252, color: '#50C8C2', sign: 'ESTAÇÃO METRÔ D03', tag: 'LINHA 01 ➔ D04 MORADIAS', isTrain: true },
  { id: 'elevador', x: 9810, width: 246, color: '#E29A3C', sign: 'ELEVADOR LESTE', tag: 'FINAL · D1–D7', isElevator: true },
];

export const STREET_NPC_PROFILES = [
  // 1. NPCs Móveis (em patrulha e caminhada contínua, NUNCA posicionados em frente a portas)
  {
    id: 'lisa_muller',
    name: 'Lisa Muller',
    role: 'moradora',
    x: 760,
    minX: 580,
    maxX: 980,
    speed: 30,
    coatColor: '#475569',
    skinColor: '#d9a077',
    isStationary: false,
    facing: 1,
    walkPhase: 0,
    pauseTimer: 0,
  },
  {
    id: 'marcus_coletor',
    name: 'Marcus',
    role: 'coletor',
    x: 2420,
    minX: 2280,
    maxX: 2560,
    speed: 28,
    coatColor: '#78350f',
    skinColor: '#b97a57',
    isStationary: false,
    facing: 1,
    walkPhase: 1.2,
    pauseTimer: 0,
  },
  {
    id: 'julia_bar',
    name: 'Júlia',
    role: 'moradora',
    x: 6240,
    minX: 6080,
    maxX: 6440,
    speed: 29,
    coatColor: '#6b21a8',
    skinColor: '#d9a077',
    isStationary: false,
    facing: -1,
    walkPhase: 2.1,
    pauseTimer: 0,
  },
  {
    id: 'maria_bar',
    name: 'Maria',
    role: 'comerciante',
    x: 6760,
    minX: 6680,
    maxX: 6940,
    speed: 25,
    coatColor: '#583a2d',
    skinColor: '#deb887',
    isStationary: false,
    facing: 1,
    walkPhase: 0.8,
    pauseTimer: 0,
  },
  {
    id: 'lucia_sup',
    name: 'Lúcia',
    role: 'coletora',
    x: 7380,
    minX: 7240,
    maxX: 7640,
    speed: 26,
    coatColor: '#1e3a5f',
    skinColor: '#e5b895',
    isStationary: false,
    facing: 1,
    walkPhase: 0.5,
    pauseTimer: 0,
  },
  {
    id: 'joao_lixao',
    name: 'João',
    role: 'catador',
    x: 8880,
    minX: 8740,
    maxX: 9080,
    speed: 24,
    coatColor: '#365314',
    skinColor: '#8c583a',
    isStationary: false,
    facing: -1,
    walkPhase: 1.8,
    pauseTimer: 0,
  },

  // 2. NPCs Estáticos com Função Clara (Guarda, Mendigo, Vendedora da Praça)
  {
    id: 'guarda_distrito',
    name: 'Sgt. Braga',
    role: 'guarda',
    x: 4560, // Posto fixo de guarda sentinela na Praça Central antes do elevador
    coatColor: '#1e293b',
    skinColor: '#c98a65',
    isStationary: true,
    facing: -1,
    walkPhase: 0,
    pauseTimer: 0,
  },
  {
    id: 'mendigo_subsolo',
    name: 'Tião da Sucata',
    role: 'mendigo',
    x: 1660, // Recuo escuro com tubos de vapor entre o Edifício Arcos e o Motel
    coatColor: '#453224',
    skinColor: '#8c583a',
    isStationary: true,
    facing: 1,
    walkPhase: 0,
    pauseTimer: 0,
  },
  {
    id: 'vendedora_comida',
    name: 'Dona Marlene',
    role: 'vendedora',
    x: 3180, // Fixa na barraca de ensopado de peixe da Praça Central
    coatColor: '#991b1b',
    skinColor: '#e5b895',
    isStationary: true,
    facing: 1,
    walkPhase: 0,
    pauseTimer: 0,
  },
];

// Decorative subterranean establishments & multi-story commercial buildings filling out Distrito 3
const DECORATIVE_BUILDINGS = [
  { type: 'galeria_3andar', x: 516, width: 300, color: '#50C8C2', sign: 'GALERIA NORTE · LOJAS' },
  { type: 'lanche', x: 858, width: 186, color: '#f29544', sign: 'LANCHE DO TÚNEL' },
  { type: 'predio_4andar', x: 1404, width: 330, color: '#E29A3C', sign: 'EDIFÍCIO ARCOS · 4F' },
  { type: 'motel2andar', x: 1782, width: 282, color: '#e85d75', sign: 'MOTEL SUBSOLO · 24H' },
  { type: 'loja_filtros', x: 2112, width: 228, color: '#7cc447', sign: 'FILTROS & TRAJES' },
  { type: 'sebo_livros', x: 2388, width: 240, color: '#d99326', sign: 'SEBO & FITAS 2030' },
  { type: 'predio_3andar_verde', x: 5022, width: 288, color: '#7cc447', sign: 'EDIFÍCIO HORTA VIVA' },
  { type: 'restaurante', x: 5652, width: 258, color: '#e29a3c', sign: 'RESTAURANTE NÍVEL -3' },
  { type: 'quiosque_lanche', x: 5964, width: 180, color: '#50C8C2', sign: 'SOPA & FICHAS' },
  { type: 'mercado_galeria', x: 6204, width: 300, color: '#f2b238', sign: 'MERCADO DA ABÓBADA' },
  { type: 'galeria_3andar', x: 7128, width: 300, color: '#f05d4e', sign: 'GALERIA SUL · BOXES' },
  { type: 'loja_filtros', x: 7482, width: 240, color: '#50C8C2', sign: 'SOLAR & BATERIAS' },
  { type: 'pensao2andar', x: 8088, width: 234, color: '#7cc447', sign: 'PENSÃO DA DOCA' },
  { type: 'subestacao_2andar', x: 9450, width: 270, color: '#50C8C2', sign: 'VENTILAÇÃO & REDE D03' },
];

// Open subterranean plazas with green beds, seating, and fountain
const PLAZA_ZONES = [
  { x: 3300, width: 1368, label: 'PRAÇA DOS TRABALHADORES', hasFountain: true },
  { x: 8700, width: 408, label: 'LARGO DA ESTAÇÃO', hasFountain: false },
];

// Angled subterranean light-reflector tunnel shafts channeling natural daylight (never open sky)
const LIGHT_SHAFTS = [
  { x: 1120, width: 140, slant: 84, alpha: 0.08, label: 'DUTO SOLAR 01' },
  { x: 3390, width: 150, slant: 90, alpha: 0.11, label: 'TÚNEL DE LUZ A' },
  { x: 3870, width: 174, slant: 96, alpha: 0.14, label: 'TÚNEL DE LUZ CENTRAL' },
  { x: 4440, width: 135, slant: 78, alpha: 0.10, label: 'TÚNEL DE LUZ B' },
  { x: 5680, width: 132, slant: 78, alpha: 0.09, label: 'DUTO HORTA' },
  { x: 6600, width: 138, slant: 82, alpha: 0.08, label: 'DUTO COMÉRCIO' },
  { x: 8820, width: 150, slant: 88, alpha: 0.11, label: 'DUTO ESTAÇÃO' },
];

// Hanging hydroponic planters suspended under cavern arches (over plazas & 1-story bays)
const SUSPENDED_PLANTERS = [
  { x: 960, w: 132 },
  { x: 2150, w: 138 },
  { x: 3370, w: 180 },
  { x: 3670, w: 168 },
  { x: 4160, w: 168 },
  { x: 4450, w: 162 },
  { x: 5400, w: 156 },
  { x: 6600, w: 162 },
  { x: 7520, w: 150 },
  { x: 8760, w: 168 },
];

export function createDistrictEngine(canvas, callbacks) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      destroy: () => {},
      teleportTo: () => {},
      setPaused: () => {},
      setStaminaState: () => {},
      setShopSign: () => {},
    };
  }

  const spriteSheet = createPlayerSpriteSheet();
  const workersMonument = createWorkersMonumentSprite();
  const monumentPng = new Image();
  let monumentPngReady = false;
  monumentPng.onload = () => {
    monumentPngReady = true;
  };
  monumentPng.src = '/sprites/objetos/monumento_trabalhadores.png?v=2';

  const STREET_PROP_KEYS = [
    'fonte_praca',
    'poste_praca',
    'banco_praca',
    'canteiro_folhas',
    'vaso_calcada',
    'floreira_suspensa',
    'trepadeira_parede',
    'mesa_cadeiras_cafe',
    'caixote_madeira',
    'tambor_industrial',
  ];
  const streetPropSprites = {};
  for (const key of STREET_PROP_KEYS) {
    const img = new Image();
    img.src = `/sprites/rua/${key}.png?v=1`;
    streetPropSprites[key] = img;
  }

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let paused = false;
  const menuMode = Boolean(callbacks && callbacks.menuMode);
  let customShopSign = (callbacks && callbacks.initialShopName) || 'SUA LOJA';

  const keys = {
    left: false,
    right: false,
    shift: false,
  };

  // Start centered in front of Sua Loja (x = 1104 + 252/2 = 1230)
  const player = {
    x: 1230,
    vx: 0,
    facing: 1,
    state: 'idle',
    frame: 0,
    frameTimer: 0,
    stamina: callbacks.initialStamina ?? 100,
    maxStamina: callbacks.maxStamina ?? 100,
    tired: Boolean(callbacks.initialTired),
  };

  const dustPuffs = [];
  const steamParticles = [];
  const waterDrops = Array.from({ length: 24 }, (_, idx) => ({
    x: 210 + idx * 425,
    yOffset: (idx * 0.37) % 1,
    speed: 145 + (idx % 3) * 35,
  }));
  let steamTimer = 0;
  let nearbyLocationId = null;
  let nearbyStreetNpcId = null;

  const train = {
    x: menuMode ? -420 : -1120,
    speed: 270,
    cooldown: 2.0,
    active: true,
    passSoundTriggered: false,
  };

  const silhouettes = Array.from({ length: menuMode ? 44 : 34 }, (_, idx) => {
    if (menuMode && idx >= 34) {
      const mIdx = idx - 34;
      return {
        x: 180 + mIdx * 115,
        minWrap: 120,
        maxWrap: 1620,
        speed: (mIdx % 2 === 0 ? 1 : -1) * (18 + (mIdx % 4) * 5),
        height: 24 + (mIdx % 3) * 5,
        phase: mIdx * 0.95,
        hasBag: mIdx % 2 === 0,
      };
    }
    return {
      x: idx * 295 + (idx % 3) * 35,
      speed: (idx % 2 === 0 ? 1 : -1) * (16 + (idx % 4) * 5),
      height: 24 + (idx % 3) * 5,
      phase: idx * 0.85,
      hasBag: idx % 3 === 0,
    };
  });

  const CITIZEN_COATS = ['#475569', '#78350f', '#365314', '#1e3a5f', '#6b21a8', '#854d0e', '#334155'];
  const CITIZEN_SKINS = ['#d9a077', '#b97a57', '#e5b895', '#8c583a'];
  const streetCitizens = Array.from({ length: menuMode ? 40 : 28 }, (_, idx) => {
    if (menuMode) {
      return {
        x: 520 + idx * 92 + (idx % 3) * 18,
        minX: 460,
        maxX: 2040,
        speed: (idx % 2 === 0 ? 1 : -1) * (20 + (idx % 5) * 6),
        coat: '#120f1a',
        skin: '#120f1a',
        hasPack: idx % 2 === 0,
        hasHat: idx % 3 === 0,
        phase: idx * 0.95,
        facing: idx % 2 === 0 ? 1 : -1,
      };
    }
    const isPlazaResident = idx >= 10 && idx <= 19;
    const minX = isPlazaResident ? 3280 : 320;
    const maxX = isPlazaResident ? 4640 : WORLD_WIDTH - 480;
    const baseX = isPlazaResident
      ? 3340 + (idx - 10) * 130
      : 380 + idx * 340;
    const rawStationary = idx % 5 === 0;
    const blocksMonument = baseX >= 3790 && baseX <= 4110;
    const stationary = rawStationary && !blocksMonument;
    return {
      x: Math.min(maxX, Math.max(minX, baseX)),
      minX,
      maxX,
      speed: stationary ? 0 : (idx % 2 === 0 ? 1 : -1) * (20 + (idx % 4) * 7),
      coat: CITIZEN_COATS[idx % CITIZEN_COATS.length],
      skin: CITIZEN_SKINS[idx % CITIZEN_SKINS.length],
      hasPack: idx % 3 === 0,
      hasHat: idx % 4 === 1,
      phase: idx * 0.9,
      facing: idx % 2 === 0 ? 1 : -1,
    };
  });

  const VIRTUAL_H = 540;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    // Uniform 1:1 scale locked to canonical virtual scene height (prevents vertical/horizontal stretching on any monitor)
    const zoom = Math.max(h / VIRTUAL_H, w / WORLD_WIDTH);
    const vw = w / zoom;
    const vh = h / zoom;
    ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);
    ctx.imageSmoothingEnabled = false;
    return { w: vw, h: vh };
  }

  function handleKeyDown(e) {
    if (paused || menuMode) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const code = e.code;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.left = true;
    if (code === 'KeyD' || code === 'ArrowRight') keys.right = true;
    if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = true;
    if (code === 'KeyE') {
      // 1. Prioridade máxima: se o jogador estiver em frente a uma loja/elevador, SEMPRE ENTRA PRIMEIRO!
      if (nearbyLocationId) {
        callbacks.onEnterLocation?.(nearbyLocationId);
        return;
      }
      // 2. Se NÃO estiver na frente de uma porta, interage com o NPC de rua
      if (nearbyStreetNpcId) {
        callbacks.onInteractStreetNpc?.(nearbyStreetNpcId);
        return;
      }
    }
  }

  function handleKeyUp(e) {
    if (menuMode) return;
    const code = e.code;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.left = false;
    if (code === 'KeyD' || code === 'ArrowRight') keys.right = false;
    if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = false;
  }

  if (!menuMode) {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
  }

  function snap(val, grid = 3) {
    return Math.round(val / grid) * grid;
  }

  function pRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawStreetProp(key, centerX, bottomY, targetHeight, align = 'bottom') {
    const img = streetPropSprites[key];
    if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
      return false;
    }
    const drawH = Math.round(targetHeight);
    const drawW = Math.round(targetHeight * (img.naturalWidth / img.naturalHeight));
    const drawX = Math.round(centerX - drawW / 2);
    const drawY =
      align === 'top'
        ? Math.round(bottomY)
        : align === 'center'
          ? Math.round(bottomY - drawH / 2)
          : Math.round(bottomY - drawH);

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();
    ctx.imageSmoothingEnabled = false;
    return true;
  }

  function drawCafeTableWithSteam(centerX, groundY) {
    if (!drawStreetProp('mesa_cadeiras_cafe', centerX, groundY + 2, 46, 'bottom')) {
      return false;
    }
    // Subtle ground contact shadow
    pRect(centerX - 38, groundY, 76, 3, 'rgba(10, 8, 14, 0.42)');
    // Subtle animated rising steam from coffee mugs on table
    const phase = (elapsed * 1.4 + centerX * 0.03) % 1;
    const steamY1 = Math.round(groundY - 28 - phase * 12);
    const steamY2 = Math.round(groundY - 26 - ((phase + 0.5) % 1) * 12);
    const drift1 = Math.round(Math.sin(elapsed * 3.2 + centerX) * 2);
    const drift2 = Math.round(Math.cos(elapsed * 2.8 + centerX) * 2);
    pRect(centerX - 6 + drift1, steamY1, 2, 3, `rgba(254, 243, 199, ${(0.38 * (1 - phase)).toFixed(2)})`);
    pRect(centerX + 5 + drift2, steamY2, 2, 3, `rgba(254, 243, 199, ${(0.34 * (1 - ((phase + 0.5) % 1))).toFixed(2)})`);
    return true;
  }

  function drawCrate(x, y) {
    if (drawStreetProp('caixote_madeira', x + 10.5, y + 21, 32, 'bottom')) {
      pRect(x - 4, y + 19, 28, 3, 'rgba(10, 8, 14, 0.35)');
      return;
    }
    pRect(x, y, 21, 21, '#141013');
    pRect(x + 3, y + 3, 15, 15, '#7a4b2a');
    pRect(x + 6, y + 6, 9, 9, '#5c361c');
    pRect(x + 6, y + 9, 9, 3, '#966039');
  }

  function drawOilDrum(x, y, bodyColor = '#3f5d6b', stripeColor = '#d99326') {
    if (drawStreetProp('tambor_industrial', x + 9, y + 27, 38, 'bottom')) {
      pRect(x - 3, y + 25, 24, 3, 'rgba(10, 8, 14, 0.38)');
      return;
    }
    pRect(x, y, 18, 27, '#141013');
    pRect(x + 3, y + 3, 12, 21, bodyColor);
    pRect(x + 3, y + 3, 12, 3, '#6e8a99');
    pRect(x + 3, y + 12, 12, 3, stripeColor);
    pRect(x + 3, y + 18, 12, 3, '#253842');
  }

  function drawVineCluster(x, y) {
    if (drawStreetProp('trepadeira_parede', x + 9, y, 38, 'top')) {
      return;
    }
    pRect(x, y, 18, 9, '#141013');
    pRect(x + 3, y, 12, 9, '#4e7a27');
    pRect(x + 6, y + 3, 9, 9, '#73a83b');
    pRect(x + 3, y + 9, 6, 15, '#3b5e1c');
    pRect(x + 12, y + 9, 6, 9, '#5e912e');
  }

  function drawShrubPlanter(x, groundY) {
    if (drawStreetProp('vaso_calcada', x + 21, groundY + 2, 36, 'bottom')) {
      pRect(x + 4, groundY, 34, 3, 'rgba(10, 8, 14, 0.42)');
      return;
    }
    const py = groundY - 21;
    pRect(x, py + 9, 42, 12, '#141013');
    pRect(x + 3, py + 12, 36, 6, '#4a4754');
    pRect(x + 3, py + 12, 36, 3, '#6c6878');
    pRect(x + 6, py, 30, 12, '#141013');
    pRect(x + 9, py + 3, 24, 9, '#4e7a27');
    pRect(x + 12, py, 9, 6, '#73a83b');
    pRect(x + 24, py + 3, 9, 6, '#73a83b');
  }

  function drawAcUnit(x, y) {
    pRect(x, y, 27, 18, '#141013');
    pRect(x + 3, y + 3, 21, 12, '#4a4754');
    pRect(x + 6, y + 6, 9, 6, '#23202b');
    // Spinning pixel fan inside AC
    const phase = Math.floor(elapsed * 8) % 2;
    pRect(x + 9, y + (phase ? 6 : 9), 3, 3, '#6e6a7c');
    pRect(x + 18, y + 6, 3, 6, '#363342');
  }

  // Gooseneck industrial lamp with stepped 3px pixel warm light cone
  function drawGooseneckLamp(x, y, glowColor = '#fef08a') {
    const lx = snap(x, 3);
    const ly = snap(y, 3);
    // Curved iron arm (strict 3px grid)
    pRect(lx, ly - 9, 3, 9, '#141013');
    pRect(lx + 3, ly - 12, 9, 3, '#141013');
    pRect(lx + 9, ly - 9, 3, 3, '#141013');
    // Dark metal shade
    pRect(lx + 6, ly - 6, 9, 3, '#3b3747');
    // Glowing warm bulb
    pRect(lx + 9, ly - 3, 3, 3, glowColor);
    // Stepped 3px pixel ambient glow downward (does not obscure sign text)
    ctx.save();
    ctx.fillStyle = glowColor;
    ctx.globalAlpha = 0.08;
    pRect(lx + 6, ly, 9, 3, glowColor);
    pRect(lx + 3, ly + 3, 15, 6, glowColor);
    ctx.globalAlpha = 0.04;
    pRect(lx, ly + 9, 21, 9, glowColor);
    ctx.restore();
  }

  // Brazilian standard electrical meter box (caixa de luz de ferro / medidor de energia)
  function drawElectricMeter(x, y, groundY) {
    const mx = snap(x, 3);
    const my = snap(y, 3);
    // Metal conduit pipe coming from above
    pRect(mx + 6, my - 15, 3, 15, '#4a4654');
    // Enclosed steel box
    pRect(mx, my, 15, 21, '#141013');
    pRect(mx + 3, my + 3, 9, 15, '#383542');
    // Glass display meter
    pRect(mx + 3, my + 3, 9, 6, '#e2e8f0');
    // Status disc / blinking red led
    const discPhase = Math.floor(elapsed * 6) % 2;
    pRect(mx + 6, my + 6, 3, 3, discPhase ? '#dc2626' : '#1e293b');
    // Yellow utility seal / warning tag
    pRect(mx + 6, my + 12, 3, 3, '#f59e0b');
    // Lower conduit pipe running to ground
    if (groundY && groundY > my + 21) {
      pRect(mx + 6, my + 21, 3, groundY - (my + 21), '#2b2733');
    }
  }

  // Wheatpaste posters / lambe-lambe on shop pillars (strict 3px grid)
  function drawLambeLambe(x, y, w = 18, h = 24, paperColor = '#f5efe0', inkColor = '#b91c1c', variant = 0) {
    const px = snap(x, 3);
    const py = snap(y, 3);
    const pw = snap(w, 3);
    const ph = snap(h, 3);
    pRect(px, py, pw, ph, '#141013');
    pRect(px + 3, py + 3, pw - 6, ph - 6, paperColor);
    if (variant === 0) {
      // Peeling corner
      pRect(px + pw - 6, py, 6, 3, '#1b1822');
      pRect(px + pw - 6, py + 3, 3, 3, '#d4cbb8');
    }
    // Block printed faux typography lines
    pRect(px + 3, py + 3, pw - 6, 3, inkColor);
    pRect(px + 3, py + 9, pw - 9, 3, '#374151');
    if (ph >= 21) {
      pRect(px + 3, py + 15, pw - 6, 3, '#374151');
    }
    if (ph >= 24) {
      pRect(px + 3, py + 18, pw - 9, 3, inkColor);
    }
  }

  // Drain downspout pipe with moisture stain at sidewalk (strict 3px grid)
  function drawDrainPipe(x, topY, groundY) {
    const dx = snap(x, 3);
    const dy = snap(topY, 3);
    const pipeH = groundY - dy;
    pRect(dx, dy, 6, pipeH, '#1e2430');
    pRect(dx, dy, 3, pipeH, '#505a69');
    for (let by = dy + 15; by < groundY - 6; by += 30) {
      pRect(dx - 3, by, 9, 3, '#141013');
    }
    // Outlet elbow
    pRect(dx - 3, groundY - 6, 9, 6, '#384252');
    // Wet condensation puddle on sidewalk
    pRect(dx - 9, groundY, 21, 3, 'rgba(40, 55, 75, 0.40)');
  }

  // Corrugated steel roller shutter door (porta de enrolar metálica, strict 3px grid)
  function drawRollerDoor(x, y, w, h, openFraction = 0.8, rustAmount = 0.4) {
    const rx = snap(x, 3);
    const ry0 = snap(y, 3);
    const rw = snap(w, 3);
    const rh = snap(h, 3);
    // Overhead drum coil box
    pRect(rx - 3, ry0, rw + 6, 9, '#141013');
    pRect(rx, ry0 + 3, rw, 3, '#3b3747');
    // Side vertical steel guide tracks
    pRect(rx - 3, ry0 + 9, 3, rh - 9, '#1a1722');
    pRect(rx + rw, ry0 + 9, 3, rh - 9, '#1a1722');

    const closedH = snap(Math.round(rh * (1 - openFraction)), 3);
    if (closedH > 9) {
      pRect(rx, ry0 + 9, rw, closedH, '#1e1b24');
      for (let ry = ry0 + 9; ry < ry0 + 9 + closedH - 3; ry += 6) {
        pRect(rx + 3, ry, rw - 6, 3, '#3f3b4d');
        if (rustAmount > 0.3 && ry % 18 === 0) {
          pRect(rx + snap(Math.floor(rw * 0.35), 3), ry, 15, 3, '#78350f');
        }
      }
      pRect(rx, ry0 + 9 + closedH - 3, rw, 3, '#141013');
      pRect(rx + snap(Math.floor(rw / 2) - 3, 3), ry0 + 9 + closedH - 3, 9, 3, '#a16207');
    }
  }

  // Overhead sagging utility cable rendered as pixelated 3px-high catenary steps
  function drawSaggingCable(x1, y1, x2, y2, sag = 15, color = '#100e14') {
    const startX = snap(x1, 3);
    const endX = snap(x2, 3);
    const totalDx = endX - startX;
    if (totalDx <= 0) return;
    const midY = (y1 + y2) / 2 + sag;
    for (let cx = startX; cx < endX; cx += 6) {
      const t = (cx - startX) / totalDx;
      const cy = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
      const segW = Math.min(6, endX - cx);
      pRect(cx, snap(cy, 3), segW, 3, color);
    }
  }

  function drawSignPlate(x, y, w, h, borderColor, text, textColor, blink = 1, tag = null) {
    const sx = snap(x, 3);
    const sy = snap(y, 3);
    const sw = snap(w, 3);
    const sh = snap(h, 3);
    pRect(sx - 3, sy - 3, sw + 6, sh + 6, '#141013');
    pRect(sx, sy, sw, sh, '#1a1721');
    pRect(sx, sy, sw, 3, borderColor);
    pRect(sx, sy + sh - 3, sw, 3, '#2b2833');
    // Corner mounting screws / rivets (3x3)
    pRect(sx + 3, sy + 3, 3, 3, '#4b4859');
    pRect(sx + sw - 6, sy + 3, 3, 3, '#4b4859');
    pRect(sx + 3, sy + sh - 6, 3, 3, '#4b4859');
    pRect(sx + sw - 6, sy + sh - 6, 3, 3, '#4b4859');

    // Warm gooseneck lamps mounted over sign
    if (sw >= 72) {
      drawGooseneckLamp(sx + 15, sy, '#fef08a');
      drawGooseneckLamp(sx + sw - 27, sy, '#fef08a');
    } else if (sw >= 42) {
      drawGooseneckLamp(sx + snap(Math.floor(sw / 2) - 6, 3), sy, '#fef08a');
    }

    ctx.save();
    ctx.globalAlpha = blink;
    const fontSize = text.length <= 16 ? 12 : text.length <= 20 ? 11 : text.length <= 24 ? 10 : 9;
    ctx.font = `bold ${fontSize}px "Pixelify Sans", monospace`;
    ctx.textAlign = 'center';
    const lx = Math.round(sx + sw / 2);
    const ly = tag ? Math.round(sy + sh - 9) : Math.round(sy + sh - 7);
    ctx.fillStyle = '#0a080d';
    ctx.fillText(text, lx, ly + 1, sw - 12);
    ctx.fillStyle = textColor;
    ctx.fillText(text, lx, ly, sw - 12);

    // Optional riveted metal tag plate along bottom edge of sign
    if (tag) {
      ctx.font = 'bold 9px "Pixelify Sans", monospace';
      const measuredW = Math.ceil(ctx.measureText(tag).width);
      const tagW = snap(Math.min(sw - 24, Math.max(54, measuredW + 14)), 3);
      const tagX = snap(sx + Math.floor((sw - tagW) / 2), 3);
      const tagY = sy + sh - 3;
      pRect(tagX - 3, tagY, tagW + 6, 15, borderColor);
      pRect(tagX, tagY + 3, tagW, 9, '#141013');
      if (tagW >= 69) {
        pRect(tagX + 3, tagY + 6, 3, 3, '#4b4859');
        pRect(tagX + tagW - 6, tagY + 6, 3, 3, '#4b4859');
      }
      ctx.fillStyle = textColor;
      ctx.fillText(tag, lx, tagY + 11, tagW - 12);
    }
    ctx.restore();
  }

  function drawAwning(x, y, w, c1 = '#8f2d28', c2 = '#661c18') {
    const ax0 = snap(x, 3);
    const ay0 = snap(y, 3);
    const aw = snap(w, 3);
    // Steel awning mount bar + scalloped 3px pixel stripes + warm under-shadow
    pRect(ax0 - 3, ay0, aw + 6, 12, '#141013');
    pRect(ax0, ay0, aw, 3, '#3b3747');
    pRect(ax0, ay0 + 3, aw, 6, c1);
    for (let ax = ax0; ax < ax0 + aw; ax += 18) {
      pRect(ax, ay0 + 3, 9, 6, c2);
      // Scalloped fringe teeth along bottom edge
      pRect(ax, ay0 + 9, 6, 3, c2);
      if (ax + 9 < ax0 + aw) {
        pRect(ax + 9, ay0 + 9, 6, 3, c1);
      }
    }
    pRect(ax0 + 3, ay0 + 12, aw - 6, 3, 'rgba(10, 8, 14, 0.45)');
  }

  function drawStool(x, groundY, seatColor = '#9e5230') {
    const sx = snap(x, 3);
    pRect(sx, groundY - 15, 15, 6, '#141013');
    pRect(sx + 3, groundY - 12, 9, 3, seatColor);
    pRect(sx + 3, groundY - 9, 3, 9, '#2e2b38');
    pRect(sx + 9, groundY - 9, 3, 9, '#2e2b38');
    pRect(sx + 3, groundY - 6, 9, 3, '#141013');
  }

  function drawVendingMachine(x, groundY, accent = '#50C8C2') {
    const vx = snap(x, 3);
    const vy = groundY - 54;
    pRect(vx, vy, 30, 54, '#141013');
    pRect(vx + 3, vy + 3, 24, 48, '#2b3240');
    pRect(vx + 3, vy + 3, 24, 3, '#475569');
    // Backlit glass drink display
    pRect(vx + 6, vy + 9, 12, 24, '#13242b');
    pRect(vx + 6, vy + 9, 12, 21, accent);
    pRect(vx + 9, vy + 12, 6, 3, '#fef3c7');
    pRect(vx + 9, vy + 18, 6, 3, '#f29544');
    pRect(vx + 9, vy + 24, 6, 3, '#e04f44');
    // Coin slot & selection buttons on right
    pRect(vx + 21, vy + 12, 3, 6, '#f59e0b');
    pRect(vx + 21, vy + 21, 3, 3, '#4ade80');
    // Pickup flap at bottom
    pRect(vx + 6, vy + 39, 18, 9, '#141013');
    pRect(vx + 9, vy + 42, 12, 3, '#474354');
  }

  // Helper to paint subtle 3px masonry/panel courses & riveted corner pilasters on any building shell
  function drawMasonryShell(sx, topY, width, totalH, wallColor, corniceColor, panelColor) {
    pRect(sx - 3, topY - 3, width + 6, totalH + 3, '#141013');
    pRect(sx, topY, width, totalH, wallColor);
    for (let wy = topY + 18; wy < topY + totalH - 6; wy += 18) {
      pRect(sx + 6, wy, width - 12, 3, panelColor);
    }
    // Corner pilasters with 3x3 rivets
    pRect(sx, topY, 6, totalH, corniceColor);
    pRect(sx + width - 6, topY, 6, totalH, corniceColor);
    // Stepped top cornice with rivets
    pRect(sx - 3, topY - 3, width + 6, 9, '#141013');
    pRect(sx, topY, width, 6, corniceColor);
    for (let rx = sx + 9; rx < sx + width - 9; rx += 27) {
      pRect(rx, topY + 3, 3, 3, '#141013');
    }
  }

  function drawDecorativeBuilding(b, camX, w, groundY, shopH) {
    const sx = snap(b.x - camX, 3);
    if (sx + b.width < -100 || sx > w + 100) return;

    const blink = Math.sin(elapsed * 3.6 + b.x * 0.017) > -0.93 ? 1 : 0.65;

    if (b.type === 'motel2andar') {
      const totalH = snap(Math.round(shopH * 1.52), 3);
      const topY = groundY - totalH;
      const gfH = snap(Math.round(totalH * 0.46), 3);
      const floor2Y = groundY - gfH;

      // Main 2-story structure shell with masonry courses
      drawMasonryShell(sx, topY, b.width, totalH, '#2c2532', '#42394a', '#221c27');

      // Rooftop cylindrical fiber water tank + copper feed pipe + ventilation box
      pRect(sx + 18, topY - 27, 45, 24, '#141013');
      pRect(sx + 21, topY - 24, 39, 18, '#3b4a54');
      pRect(sx + 24, topY - 21, 33, 3, '#647d8c');
      pRect(sx + 21, topY - 15, 39, 3, '#26323a');
      pRect(sx + 27, topY - 6, 6, 6, '#141013');
      pRect(sx + 48, topY - 6, 6, 6, '#141013');
      pRect(sx + 63, topY - 18, 12, 3, '#783c24');
      pRect(sx + 72, topY - 18, 3, 18, '#783c24');

      pRect(sx + 186, topY - 18, 48, 15, '#141013');
      pRect(sx + 189, topY - 15, 42, 9, '#393342');
      pRect(sx + 195, topY - 12, 12, 3, '#1b1722');
      pRect(sx + 213, topY - 12, 12, 3, '#1b1722');

      // Vertical pink/amber neon totem strip on left edge
      pRect(sx - 9, topY + 18, 9, 54, '#141013');
      pRect(sx - 6, topY + 21, 3, 48, blink > 0.8 ? '#e85d75' : '#881337');

      // Neon-style Motel sign on upper facade
      drawSignPlate(sx + 12, topY + 12, 198, 27, b.color, b.sign, '#ffd0d8', blink);

      // 2nd Floor Walkway / Balcony & Iron Railing
      const balcY = floor2Y - 6;
      const deckW = snap(b.width - 54, 3);
      pRect(sx, balcY, deckW, 9, '#141013');
      pRect(sx + 3, balcY + 3, deckW - 6, 3, '#4f4859');
      pRect(sx, balcY - 15, deckW, 3, '#141013');
      pRect(sx, balcY - 12, deckW, 3, '#62596e');
      for (let rx = sx + 6; rx < sx + deckW - 3; rx += 18) {
        pRect(rx, balcY - 12, 3, 12, '#141013');
      }
      // Hanging towels / laundry on railing
      pRect(sx + 96, balcY - 12, 15, 12, '#9e3b38');
      pRect(sx + 99, balcY - 12, 9, 3, '#c95b57');
      pRect(sx + 114, balcY - 12, 12, 9, '#c7b899');

      // 2nd Floor Rooms (3 room bays with numbered doors + curtained moody windows)
      const roomY = topY + 45;
      const roomH = snap(Math.max(48, balcY - roomY), 3);
      const winH = snap(Math.min(30, roomH - 18), 3);
      for (let r = 0; r < 3; r++) {
        const rx = sx + 12 + r * 72;
        pRect(rx, roomY + 6, 24, roomH - 6, '#141013');
        pRect(rx + 3, roomY + 9, 18, roomH - 9, '#593624');
        pRect(rx + 6, roomY + 12, 12, 6, '#f5b041');
        pRect(rx + 6, roomY + 21, 12, 12, '#3b2014');
        pRect(rx + 15, roomY + snap(Math.floor(roomH * 0.55), 3), 3, 6, '#e5a93c');
        // Room Window with curtains & moody lights
        pRect(rx + 30, roomY + 6, 33, winH, '#141013');
        const winGlow = r === 0 ? '#e59c45' : r === 1 ? '#b84258' : '#3a5a63';
        pRect(rx + 33, roomY + 9, 27, winH - 6, winGlow);
        pRect(rx + 33, roomY + 9, 6, winH - 6, '#241822');
        pRect(rx + 54, roomY + 9, 6, winH - 6, '#241822');
        if (r === 1) {
          pRect(rx + 42, roomY + 15, 9, Math.max(6, winH - 12), '#1a1118');
        }
      }

      // AC unit mounted on 1st/2nd floor junction
      drawAcUnit(sx + 195, floor2Y + 9);

      // Exterior Iron Staircase on the right side ascending from Ground -> 2nd Floor (strict 3px grid)
      const stairX = sx + b.width - 51;
      pRect(stairX, balcY, 45, groundY - balcY, '#1b1722');
      const steps = 8;
      const stepDx = 36 / steps;
      const stepDy = (groundY - balcY) / steps;
      for (let st = 0; st < steps; st++) {
        const stx = snap(stairX + 36 - (st + 1) * stepDx, 3);
        const sty = snap(balcY + st * stepDy, 3);
        pRect(stx, sty, 15, 6, '#141013');
        pRect(stx + 3, sty + 3, 9, 3, '#585163');
      }
      pRect(sx + b.width - 9, balcY, 6, groundY - balcY, '#141013');

      // Ground floor Motel Reception Lobby
      pRect(sx + 12, floor2Y + 9, 174, gfH - 9, '#17131e');
      drawAwning(sx + 9, floor2Y + 6, 180, '#692434', '#471521');
      // Lobby double glass doors
      const doorGlassH = snap(Math.min(36, gfH - 39), 3);
      pRect(sx + 21, floor2Y + 21, 54, gfH - 21, '#141013');
      pRect(sx + 24, floor2Y + 24, 48, gfH - 24, '#5c3c2a');
      pRect(sx + 27, floor2Y + 30, 18, doorGlassH, '#d98c45');
      pRect(sx + 51, floor2Y + 30, 18, doorGlassH, '#d98c45');
      pRect(sx + 45, floor2Y + 24, 3, gfH - 24, '#141013');
      // Reception window + night clerk silhouette + neon key rack
      const recWinH = snap(Math.min(54, gfH - 36), 3);
      pRect(sx + 87, floor2Y + 24, 90, recWinH, '#141013');
      pRect(sx + 90, floor2Y + 27, 84, recWinH - 6, '#33242b');
      pRect(sx + 93, floor2Y + 30, 78, 6, '#f2b238');
      // Key rack behind clerk
      pRect(sx + 96, floor2Y + 39, 21, 12, '#1e161b');
      pRect(sx + 99, floor2Y + 42, 3, 3, '#e5a93c');
      pRect(sx + 105, floor2Y + 42, 3, 3, '#e5a93c');
      pRect(sx + 111, floor2Y + 42, 3, 3, '#e5a93c');
      // Night clerk silhouette + glowing pink "24H" sign
      pRect(sx + 126, floor2Y + 42, 18, snap(Math.max(12, recWinH - 24), 3), '#1a141c');
      pRect(sx + 129, floor2Y + 33, 12, 9, '#1a141c');
      pRect(sx + 150, floor2Y + 39, 18, 9, '#141013');
      pRect(sx + 153, floor2Y + 42, 12, 3, '#e85d75');
      pRect(sx + 30, groundY + 15, 120, 9, 'rgba(232, 93, 117, 0.20)');
      return;
    }

    if (b.type === 'pensao2andar') {
      const totalH = snap(Math.round(shopH * 1.48), 3);
      const topY = groundY - totalH;
      const gfH = snap(Math.round(totalH * 0.48), 3);
      const floor2Y = groundY - gfH;

      drawMasonryShell(sx, topY, b.width, totalH, '#25292d', '#3d454d', '#1c2024');
      // Rooftop chimney & cistern
      pRect(sx + b.width - 54, topY - 21, 36, 18, '#141013');
      pRect(sx + b.width - 51, topY - 18, 30, 12, '#4c5863');
      pRect(sx + 24, topY - 15, 12, 12, '#141013');
      pRect(sx + 27, topY - 12, 6, 9, '#5c3a27');

      drawSignPlate(sx + 12, topY + 12, b.width - 24, 27, b.color, b.sign, '#b9eb9b', blink);

      // 2nd floor workers quarters windows with curtains + hydroponic window boxes
      const wH = snap(Math.min(36, Math.max(24, floor2Y - topY - 54)), 3);
      for (let wIdx = 0; wIdx < 2; wIdx++) {
        const wx = sx + 24 + wIdx * 96;
        pRect(wx, topY + 45, 66, wH, '#141013');
        pRect(wx + 3, topY + 48, 60, wH - 6, wIdx === 0 ? '#d98f3f' : '#2f4b4f');
        pRect(wx + 3, topY + 48, 9, wH - 6, 'rgba(20, 16, 19, 0.45)');
        pRect(wx + 54, topY + 48, 9, wH - 6, 'rgba(20, 16, 19, 0.45)');
        pRect(wx + 30, topY + 48, 3, wH - 6, '#141013');
        // Planter box with lush greens
        pRect(wx + 6, topY + 45 + wH - 3, 54, 9, '#141013');
        pRect(wx + 9, topY + 45 + wH, 48, 3, '#593622');
        pRect(wx + 12, topY + 45 + wH - 9, 42, 6, '#4e7a27');
        pRect(wx + 18, topY + 45 + wH - 12, 12, 6, '#7cc447');
        pRect(wx + 36, topY + 45 + wH - 12, 12, 6, '#7cc447');
      }

      // Concrete ledge + boiler pipes between floors
      pRect(sx - 3, floor2Y, b.width + 6, 9, '#141013');
      pRect(sx, floor2Y + 3, b.width, 3, '#4f5861');

      // Ground floor boarding entrance door + utility substation
      pRect(sx + 15, floor2Y + 12, 54, gfH - 12, '#141013');
      pRect(sx + 18, floor2Y + 15, 48, gfH - 15, '#4a3224');
      pRect(sx + 24, floor2Y + 21, 36, 18, '#141013');
      pRect(sx + 27, floor2Y + 24, 30, 12, '#e59c45');
      pRect(sx + 54, floor2Y + 48, 3, 9, '#f5b041');
      // Humming transformer cabinet, gauges & copper/steel pipes
      pRect(sx + 81, floor2Y + 18, 129, gfH - 18, '#17191f');
      pRect(sx + 87, floor2Y + 24, 54, snap(Math.min(57, gfH - 30), 3), '#2e343d');
      pRect(sx + 93, floor2Y + 30, 12, 9, '#141013');
      pRect(sx + 96, floor2Y + 33, 6, 3, '#7cc447');
      pRect(sx + 114, floor2Y + 30, 12, 9, '#141013');
      pRect(sx + 117, floor2Y + 33, 6, 3, '#f2b238');
      pRect(sx + 93, floor2Y + 45, 36, 3, '#1b2026');
      pRect(sx + 93, floor2Y + 51, 36, 3, '#1b2026');
      pRect(sx + 156, floor2Y + 21, 12, gfH - 21, '#783c24');
      pRect(sx + 159, floor2Y + 21, 3, gfH - 21, '#b45309');
      pRect(sx + 177, floor2Y + 21, 12, gfH - 21, '#4c6670');
      drawOilDrum(sx + 186, groundY - 27, '#4c6670', '#7cc447');
      return;
    }

    if (b.type === 'galeria_3andar' || b.type === 'predio_3andar_verde') {
      const totalH = snap(Math.round(shopH * 1.88), 3);
      const topY = groundY - totalH;
      const gfH = snap(Math.round(totalH * 0.36), 3);
      const midH = snap(Math.round((totalH - gfH) * 0.5), 3);
      const floor2Y = groundY - gfH;
      const floor3Y = floor2Y - midH;
      const isGreen = b.type === 'predio_3andar_verde';

      drawMasonryShell(
        sx,
        topY,
        b.width,
        totalH,
        isGreen ? '#222b26' : '#262533',
        isGreen ? '#3d5446' : '#3d3b4f',
        isGreen ? '#19211d' : '#1d1c28',
      );

      // Rooftop hydroponic nutrient tanks + blinking relay antenna mast
      pRect(sx + 24, topY - 21, 60, 18, '#141013');
      pRect(sx + 27, topY - 18, 54, 12, isGreen ? '#4e7a27' : '#3a4a59');
      pRect(sx + 30, topY - 15, 48, 3, isGreen ? '#7cc447' : '#586e80');
      pRect(sx + b.width - 45, topY - 30, 6, 27, '#474354');
      pRect(sx + b.width - 51, topY - 24, 18, 3, '#6e6a7c');
      pRect(sx + b.width - 45, topY - 33, 6, 3, Math.sin(elapsed * 4 + b.x) > 0 ? '#50C8C2' : '#164e63');

      drawSignPlate(sx + 12, topY + 9, b.width - 24, 27, b.color, b.sign, isGreen ? '#c2f09c' : '#e6f7f6', blink);

      // 3rd & 2nd floor bays with detailed interiors, UV grow-lamps (if green) & hanging planters
      const drawUpperRow = (ry, rh, warmShift) => {
        const winH = snap(Math.max(21, rh - 21), 3);
        for (let col = 0; col < 3; col++) {
          const wx = snap(sx + 18 + col * Math.floor((b.width - 66) / 3), 3);
          pRect(wx, ry + 12, 48, winH, '#141013');
          const glow = isGreen
            ? col === 1
              ? '#a855f7'
              : '#3f6212'
            : (col + warmShift) % 3 === 0
              ? '#e59c45'
              : (col + warmShift) % 3 === 1
                ? '#50C8C2'
                : '#2e3a42';
          pRect(wx + 3, ry + 15, 42, winH - 6, glow);
          // Interior shelf/grow-rack silhouette
          pRect(wx + 6, ry + 18, 36, 3, isGreen ? '#d8b4fe' : 'rgba(20, 16, 19, 0.35)');
          pRect(wx + 21, ry + 15, 3, winH - 6, '#141013');
          if (isGreen || col === 1) {
            pRect(wx + 3, ry + rh - 12, 42, 6, '#593622');
            pRect(wx + 6, ry + rh - 18, 36, 6, '#5e912e');
            pRect(wx + 12, ry + rh - 21, 12, 3, '#84cc16');
          }
        }
      };

      drawUpperRow(topY + 36, floor3Y - (topY + 36), 0);
      pRect(sx - 3, floor3Y, b.width + 6, 6, '#141013');
      pRect(sx, floor3Y + 3, b.width, 3, '#4f4b5e');
      drawUpperRow(floor3Y + 6, floor2Y - (floor3Y + 6), 1);

      // Side steel fire-escape ladder & AC units
      drawAcUnit(sx + b.width - 39, floor3Y + 15);
      pRect(sx + b.width - 30, floor2Y, 21, gfH, '#1b1824');
      pRect(sx + b.width - 27, floor2Y, 3, gfH, '#3b3747');
      pRect(sx + b.width - 15, floor2Y, 3, gfH, '#3b3747');
      for (let st = 0; st < 7; st++) {
        pRect(sx + b.width - 27, floor2Y + 9 + st * 12, 15, 3, '#585163');
      }

      // Ground floor twin boutique storefronts with lit display shelves
      pRect(sx - 3, floor2Y, b.width + 6, 6, '#141013');
      drawAwning(sx + 6, floor2Y + 6, b.width - 42, isGreen ? '#2d5c36' : '#244b57', '#162c33');
      const bayTop = floor2Y + 21;
      const bayH = groundY - bayTop;
      for (let s = 0; s < 2; s++) {
        const gx = snap(sx + 12 + s * Math.floor((b.width - 54) / 2), 3);
        const gw = snap(Math.floor((b.width - 66) / 2), 3);
        pRect(gx, bayTop, gw, bayH, '#14111a');
        // Boutique door on left of each bay + lit showcase on right
        pRect(gx + 6, bayTop + 9, 27, bayH - 9, '#3b2820');
        pRect(gx + 12, bayTop + 15, 15, 18, '#f5b041');
        pRect(gx + 39, bayTop + 9, gw - 45, bayH - 18, isGreen ? '#1b3022' : '#1b2630');
        pRect(gx + 42, bayTop + 24, gw - 51, 3, '#5c402e');
        pRect(gx + 42, bayTop + 42, gw - 51, 3, '#5c402e');
        pRect(gx + 45, bayTop + 15, 12, 9, s === 0 ? '#f2b238' : '#7cc447');
        pRect(gx + 63, bayTop + 18, 12, 6, '#50C8C2');
        pRect(gx + 48, bayTop + 33, 15, 9, '#e0574f');
      }
      pRect(sx + 24, groundY + 15, b.width - 48, 9, isGreen ? 'rgba(124, 196, 71, 0.2)' : 'rgba(80, 200, 194, 0.18)');
      return;
    }

    if (b.type === 'predio_4andar') {
      const totalH = snap(Math.round(shopH * 2.18), 3);
      const topY = groundY - totalH;
      const floorH = snap(Math.round((totalH - 27) / 4), 3);

      drawMasonryShell(sx, topY, b.width, totalH, '#292330', '#443b52', '#1f1a26');

      // Rooftop twin water reservoirs, pipes & HVAC unit
      pRect(sx + 27, topY - 24, 69, 21, '#141013');
      pRect(sx + 30, topY - 21, 63, 15, '#3d4c59');
      pRect(sx + 33, topY - 18, 57, 3, '#647d8c');
      pRect(sx + 135, topY - 18, 81, 15, '#141013');
      pRect(sx + 138, topY - 15, 75, 9, '#4f4859');
      drawAcUnit(sx + b.width - 54, topY - 21);

      drawSignPlate(sx + 15, topY + 12, b.width - 30, 24, b.color, b.sign, '#fef3c7', blink);

      // Upper 3 commercial/residential floors with strict 3px ledges, blinds & silhouettes
      for (let fl = 0; fl < 3; fl++) {
        const fy = snap(topY + 39 + fl * floorH, 3);
        pRect(sx - 3, fy + floorH - 6, b.width + 6, 6, '#141013');
        pRect(sx, fy + floorH - 3, b.width, 3, '#4a4357');
        for (let col = 0; col < 4; col++) {
          const wx = sx + 18 + col * 75;
          const wh = snap(Math.max(24, floorH - 18), 3);
          pRect(wx, fy + 6, 51, wh, '#141013');
          const lit = (fl + col) % 3 === 0 ? '#e59c45' : (fl + col) % 3 === 1 ? '#4a6b73' : '#1b1824';
          pRect(wx + 3, fy + 9, 45, wh - 6, lit);
          // Venetian blinds / transoms in lit windows
          if ((fl + col) % 3 === 0) {
            pRect(wx + 3, fy + 9, 45, 6, '#b45309');
          }
          pRect(wx + 24, fy + 9, 3, wh - 6, '#141013');
          pRect(wx - 3, fy + 6 + wh, 57, 3, '#585163');
        }
      }

      // Ground arcade gallery ("Edifício Arcos" — 3 arched commercial bays)
      const gfY = snap(topY + 39 + 3 * floorH, 3);
      const gfH = groundY - gfY;
      drawAwning(sx + 3, gfY, b.width - 6, '#7a3520', '#4f2012');
      pRect(sx + 12, gfY + 15, b.width - 24, gfH - 15, '#16121b');
      for (let bay = 0; bay < 3; bay++) {
        const bx = sx + 21 + bay * 99;
        const bw = 84;
        pRect(bx, gfY + 21, bw, gfH - 21, '#141013');
        // Stepped pixel arch corners at top of each bay
        pRect(bx + 3, gfY + 24, bw - 6, gfH - 24, bay === 1 ? '#4f2e1e' : '#1f2b33');
        pRect(bx + 3, gfY + 24, 9, 6, '#141013');
        pRect(bx + bw - 12, gfY + 24, 9, 6, '#141013');
        // Interior shop counter & hanging lamp
        pRect(bx + 39, gfY + 24, 6, 6, '#fef08a');
        pRect(bx + 12, gfY + 36, bw - 24, 6, bay === 1 ? '#f2b238' : '#50C8C2');
        pRect(bx + 9, groundY - 18, bw - 18, 18, '#2b211c');
      }
      pRect(sx + 24, groundY + 15, b.width - 48, 9, 'rgba(226, 154, 60, 0.22)');
      return;
    }

    if (b.type === 'mercado_galeria') {
      const totalH = snap(Math.round(shopH * 1.48), 3);
      const topY = groundY - totalH;
      const midY = snap(groundY - Math.round(shopH * 0.72), 3);

      drawMasonryShell(sx, topY, b.width, totalH, '#2b2420', '#4d3e35', '#211b18');
      // Rooftop vent cupola
      pRect(sx + 96, topY - 18, 108, 15, '#141013');
      pRect(sx + 99, topY - 15, 102, 9, '#3d332d');

      drawSignPlate(sx + 9, topY + 9, b.width - 18, 27, b.color, b.sign, '#fde68a', blink);

      // Upper warehouse arched windows
      for (let wIdx = 0; wIdx < 3; wIdx++) {
        const wx = sx + 21 + wIdx * 90;
        pRect(wx, topY + 42, 69, 36, '#141013');
        pRect(wx + 3, topY + 45, 63, 30, wIdx === 1 ? '#e59c45' : '#2d474d');
        pRect(wx + 33, topY + 45, 3, 30, '#141013');
        pRect(wx + 3, topY + 60, 63, 3, '#141013');
      }

      // Ground floor bustling market stalls with produce crates & hanging bulbs
      drawAwning(sx + 3, midY, b.width - 6, '#8f471e', '#592910');
      pRect(sx + 12, midY + 15, b.width - 24, groundY - midY - 15, '#17141c');
      for (let st = 0; st < 3; st++) {
        const bx = sx + 21 + st * 87;
        const stallH = groundY - (midY + 21);
        pRect(bx, midY + 21, 75, stallH, '#241e29');
        pRect(bx + 36, midY + 24, 3, 6, '#fef08a');
        // Tilted colorful produce / grain / poultry crates on counter
        pRect(bx + 6, groundY - 24, 63, 24, '#4a2e1f');
        pRect(bx + 9, groundY - 33, 18, 9, st === 0 ? '#7cc447' : st === 1 ? '#f2b238' : '#e0574f');
        pRect(bx + 30, groundY - 33, 18, 9, st === 0 ? '#4ade80' : st === 1 ? '#fde68a' : '#50C8C2');
        pRect(bx + 51, groundY - 33, 15, 9, '#d97706');
      }
      pRect(sx + 24, groundY + 15, b.width - 48, 9, 'rgba(242, 178, 56, 0.20)');
      return;
    }

    if (b.type === 'subestacao_2andar') {
      const totalH = snap(Math.round(shopH * 1.48), 3);
      const topY = groundY - totalH;
      drawMasonryShell(sx, topY, b.width, totalH, '#202630', '#394557', '#171c24');

      // Rooftop ceramic high-voltage insulator bushings & transformer fins
      for (let ix = sx + 30; ix <= sx + 90; ix += 30) {
        pRect(ix, topY - 21, 9, 18, '#141013');
        pRect(ix + 3, topY - 18, 3, 15, '#50C8C2');
        pRect(ix, topY - 15, 9, 3, '#94a3b8');
        pRect(ix, topY - 9, 9, 3, '#94a3b8');
      }
      pRect(sx + 27, topY - 24, 75, 3, '#475569');

      drawSignPlate(sx + 12, topY + 12, b.width - 24, 24, b.color, b.sign, '#8cf0eb', blink);

      // Heavy cooling louvers with animated spinning turbine behind slats + control room monitors
      pRect(sx + 21, topY + 48, 96, 54, '#141013');
      const subFan = Math.floor(elapsed * 10) % 2;
      pRect(sx + 54, topY + 57, 30, 36, subFan ? '#1e293b' : '#0f172a');
      for (let ly = topY + 54; ly < topY + 99; ly += 9) {
        pRect(sx + 27, ly, 84, 3, '#475569');
      }
      pRect(sx + 132, topY + 48, 114, 54, '#131d24');
      pRect(sx + 138, topY + 54, 30, 18, '#0f292e');
      pRect(sx + 141, topY + 60, 24, 3, '#50C8C2');
      pRect(sx + 174, topY + 54, 30, 18, '#142918');
      pRect(sx + 177, topY + 60, 24, 3, '#7cc447');
      pRect(sx + 210, topY + 54, 30, 18, '#291f12');
      pRect(sx + 213, topY + 60, 24, 3, '#f2b238');
      pRect(sx + 138, topY + 81, 102, 12, '#1e293b');
      // Ground armored turbine bay doors with hazard chevrons
      const gfY = snap(groundY - Math.round(shopH * 0.65), 3);
      pRect(sx + 24, gfY, b.width - 48, groundY - gfY, '#141013');
      pRect(sx + 30, gfY + 6, b.width - 60, groundY - gfY - 6, '#2b3440');
      pRect(sx + Math.floor(b.width / 2) - 3, gfY + 6, 3, groundY - gfY - 6, '#141013');
      pRect(sx + 36, gfY + 12, b.width - 72, 6, '#d99326');
      for (let hx = sx + 42; hx < sx + b.width - 42; hx += 18) {
        pRect(hx, gfY + 12, 9, 6, '#141013');
      }
      return;
    }

    // Standard 1-story decorative buildings (with masonry texture, rooftop details & 3px grid)
    const shopY = groundY - shopH;
    const wallTone = b.type === 'sebo_livros' ? '#2c221f' : b.type === 'loja_filtros' ? '#222b30' : '#292431';
    const corniceTone = b.type === 'sebo_livros' ? '#473630' : b.type === 'loja_filtros' ? '#384752' : '#3e384a';
    drawMasonryShell(sx, shopY, b.width, shopH, wallTone, corniceTone, '#1e1a26');

    if (b.type === 'lanche') {
      // Rooftop grease-hood vent duct
      pRect(sx + 24, shopY - 18, 36, 15, '#141013');
      pRect(sx + 27, shopY - 15, 30, 9, '#4a4754');
      drawAwning(sx, shopY + 36, b.width, '#b55622', '#7d3612');
      drawSignPlate(sx + 9, shopY + 6, b.width - 18, 27, b.color, b.sign, b.color, blink);
      drawDrainPipe(sx + 3, shopY + 33, groundY);
      drawElectricMeter(sx + b.width - 15, shopY + 48, groundY);

      const bayX = sx + 12;
      const bayY = shopY + 51;
      const bayW = b.width - 24;
      const bayH = groundY - bayY;
      pRect(bayX, bayY, bayW, bayH, '#16121b');
      // Illuminated serving counter & warm menu board
      pRect(bayX + 6, bayY + 9, bayW - 45, 51, '#141013');
      pRect(bayX + 9, bayY + 12, bayW - 51, 45, '#593b28');
      // Menu board + hanging incandescent bulb
      pRect(bayX + 15, bayY + 15, 30, 18, '#1b1822');
      pRect(bayX + 18, bayY + 18, 24, 3, '#f2b238');
      pRect(bayX + 18, bayY + 24, 18, 3, '#e8d7b6');
      pRect(bayX + 63, bayY + 12, 3, 6, '#141013');
      pRect(bayX + 60, bayY + 18, 9, 6, '#fef08a');
      // Brazilian glass estufa de salgados (snack warmer with golden pastéis/coxinhas!)
      pRect(bayX + 15, bayY + 42, 33, 15, '#141013');
      pRect(bayX + 18, bayY + 45, 27, 9, '#7dd3fc');
      pRect(bayX + 21, bayY + 48, 9, 6, '#f59e0b');
      pRect(bayX + 33, bayY + 48, 9, 6, '#d97706');
      // Espresso / broth boiler + ketchup/mustard squeeze bottles
      pRect(bayX + 54, bayY + 39, 18, 18, '#475569');
      pRect(bayX + 57, bayY + 42, 12, 6, '#cbd5e1');
      pRect(bayX + 78, bayY + 48, 6, 9, '#e04f44');
      pRect(bayX + 87, bayY + 48, 6, 9, '#f2b238');
      // Stainless steel counter & tiled azulejo base
      pRect(bayX + 6, bayY + 57, bayW - 42, 6, '#94a3b8');
      pRect(bayX + 6, bayY + 63, bayW - 42, bayH - 63, '#7c2d12');
      for (let tx = bayX + 12; tx < bayX + bayW - 42; tx += 12) {
        pRect(tx, bayY + 69, 6, 6, '#9a3412');
      }
      // Glowing beverage fridge on right
      pRect(bayX + bayW - 33, bayY + 12, 27, bayH - 18, '#141013');
      pRect(bayX + bayW - 30, bayY + 15, 21, bayH - 24, '#164e63');
      pRect(bayX + bayW - 27, bayY + 18, 15, 9, '#67e8f9');
      pRect(bayX + bayW - 27, bayY + 30, 15, 9, '#f97316');
      pRect(bayX + bayW - 27, bayY + 42, 15, 9, '#4ade80');
      if (!drawCafeTableWithSteam(bayX + 56, groundY)) {
        drawStool(bayX + 18, groundY);
        drawStool(bayX + 57, groundY);
      }
      pRect(sx + 18, groundY + 15, b.width - 36, 9, 'rgba(242, 149, 68, 0.22)');
    } else if (b.type === 'restaurante') {
      // Kitchen exhaust chimney pipe going up with animated steam puff
      pRect(sx + b.width - 30, shopY - 45, 18, 42, '#141013');
      pRect(sx + b.width - 27, shopY - 42, 12, 39, '#4c4959');
      pRect(sx + b.width - 33, shopY - 48, 24, 9, '#141013');
      const puffOff = snap(Math.sin(elapsed * 3) * 3, 3);
      pRect(sx + b.width - 24 + puffOff, shopY - 60, 9, 6, 'rgba(203, 213, 225, 0.25)');

      drawAwning(sx, shopY + 36, b.width, '#7d2825', '#d9c39e');
      drawSignPlate(sx + 9, shopY + 6, b.width - 18, 27, b.color, b.sign, b.color, blink);
      drawDrainPipe(sx + 3, shopY + 33, groundY);
      drawElectricMeter(sx + b.width - 15, shopY + 48, groundY);

      const bayX = sx + 12;
      const bayY = shopY + 51;
      const bayW = b.width - 24;
      const bayH = groundY - bayY;
      pRect(bayX, bayY, bayW, bayH, '#1e161d');

      // Left double wood-and-brass entrance door
      pRect(bayX + 9, bayY + 12, 48, bayH - 12, '#141013');
      pRect(bayX + 12, bayY + 15, 42, bayH - 15, '#593221');
      pRect(bayX + 33, bayY + 15, 3, bayH - 15, '#141013');
      pRect(bayX + 18, bayY + 24, 12, 30, '#f2b238');
      pRect(bayX + 39, bayY + 24, 12, 30, '#f2b238');

      // Panoramic warm-lit dining window with checkered tablecloths & pendant lamps
      const rwX = bayX + 66;
      const rwW = bayW - 75;
      const rwH = bayH - 30;
      pRect(rwX, bayY + 12, rwW, rwH, '#141013');
      pRect(rwX + 3, bayY + 15, rwW - 6, rwH - 6, '#4a2e20');
      // Brick Wainscoting below window
      pRect(rwX, bayY + 12 + rwH, rwW, bayH - 12 - rwH, '#3b231b');
      // Brass pendant lights inside
      pRect(rwX + 27, bayY + 15, 3, 12, '#141013');
      pRect(rwX + 21, bayY + 27, 15, 6, '#f5c56b');
      pRect(rwX + 87, bayY + 15, 3, 12, '#141013');
      pRect(rwX + 81, bayY + 27, 15, 6, '#f5c56b');
      // Tables with red/cream checkered cloths + diner silhouettes
      pRect(rwX + 15, bayY + 54, 36, 9, '#991b1b');
      pRect(rwX + 21, bayY + 54, 6, 6, '#fef3c7');
      pRect(rwX + 33, bayY + 54, 6, 6, '#fef3c7');
      pRect(rwX + 27, bayY + 45, 6, 9, '#fef08a');
      pRect(rwX + 75, bayY + 54, 36, 9, '#991b1b');
      pRect(rwX + 81, bayY + 54, 6, 6, '#fef3c7');
      pRect(rwX + 93, bayY + 54, 6, 6, '#fef3c7');

      // Chalkboard A-frame menu stand outside
      pRect(bayX + 63, groundY - 30, 18, 30, '#141013');
      pRect(bayX + 66, groundY - 27, 12, 18, '#14532d');
      pRect(bayX + 69, groundY - 24, 6, 3, '#fef08a');
      pRect(bayX + 69, groundY - 18, 6, 3, '#e8d7b6');
      pRect(sx + 24, groundY + 15, b.width - 48, 9, 'rgba(226, 154, 60, 0.22)');
    } else if (b.type === 'quiosque_lanche') {
      drawAwning(sx, shopY + 36, b.width, '#2c5b63', '#1d3c42');
      drawSignPlate(sx + 9, shopY + 6, b.width - 18, 27, b.color, b.sign, b.color, blink);
      drawDrainPipe(sx + 3, shopY + 33, groundY);

      const bayX = sx + 12;
      const bayY = shopY + 51;
      const bayH = groundY - bayY;
      pRect(bayX, bayY, b.width - 24, bayH, '#14121b');
      // Hanging paper lanterns with tassels
      pRect(bayX + 15, bayY + 6, 12, 15, '#d9483b');
      pRect(bayX + 18, bayY + 9, 6, 9, '#fde68a');
      pRect(bayX + 21, bayY + 21, 3, 3, '#f59e0b');
      pRect(bayX + 45, bayY + 6, 12, 15, '#e29a3c');
      pRect(bayX + 48, bayY + 9, 6, 9, '#fef08a');
      pRect(bayX + 51, bayY + 21, 3, 3, '#d9483b');
      // Noren cloth flaps + steaming broth pot & bowls on counter
      pRect(bayX + 9, bayY + 24, 66, 36, '#3b2c25');
      pRect(bayX + 12, bayY + 24, 18, 12, '#8f2d28');
      pRect(bayX + 33, bayY + 24, 18, 12, '#8f2d28');
      pRect(bayX + 54, bayY + 24, 18, 12, '#8f2d28');
      pRect(bayX + 21, bayY + 45, 18, 12, '#64748b');
      pRect(bayX + 45, bayY + 51, 9, 6, '#fef3c7');
      pRect(bayX + 9, bayY + 57, 66, 9, '#7a5136');
      drawStool(bayX + 24, groundY, '#6e4933');
      drawStool(bayX + 51, groundY, '#6e4933');
      // Glowing vending machine beside kiosk
      drawVendingMachine(bayX + 93, groundY, '#50C8C2');
      pRect(sx + 24, groundY + 15, b.width - 48, 9, 'rgba(80, 200, 194, 0.2)');
    } else if (b.type === 'boteco') {
      drawAwning(sx, shopY + 36, b.width, '#66381c', '#452410');
      drawSignPlate(sx + 9, shopY + 6, b.width - 18, 27, b.color, b.sign, b.color, blink);
      drawDrainPipe(sx + 3, shopY + 33, groundY);
      drawLambeLambe(sx + b.width - 18, groundY - 33, 15, 21, '#fef3c7', '#b91c1c', 0);

      const bayX = sx + 12;
      const bayY = shopY + 51;
      const bayW = b.width - 24;
      const bayH = groundY - bayY;
      pRect(bayX, bayY, bayW, bayH, '#17131c');
      // Half-raised corrugated shutter (strict 3px grid)
      drawRollerDoor(bayX + 3, bayY, bayW - 6, bayH, 0.72, 0.45);
      // Brazilian blue-and-white azulejo counter + backlit cachaça shelf + green fridge
      pRect(bayX + 12, bayY + 33, 81, bayH - 33, '#40291b');
      pRect(bayX + 18, bayY + 36, 69, 15, '#2b1b12');
      pRect(bayX + 24, bayY + 39, 6, 9, '#f59e0b');
      pRect(bayX + 36, bayY + 39, 6, 9, '#22c55e');
      pRect(bayX + 48, bayY + 39, 6, 9, '#ef4444');
      pRect(bayX + 60, bayY + 39, 6, 9, '#eab308');
      // Azulejo counter front
      pRect(bayX + 12, groundY - 30, 81, 30, '#1e3a5f');
      for (let ax = bayX + 15; ax < bayX + 90; ax += 12) {
        pRect(ax, groundY - 24, 6, 6, '#bae6fd');
        pRect(ax + 6, groundY - 12, 6, 6, '#bae6fd');
      }
      // Commercial green glass refrigerator + stacked yellow bottle crates
      pRect(bayX + 102, bayY + 33, 42, bayH - 33, '#14532d');
      pRect(bayX + 108, bayY + 39, 30, 24, '#66ba8c');
      pRect(bayX + 150, groundY - 24, 21, 24, '#ca8a04');
      pRect(bayX + 153, groundY - 21, 15, 6, '#713f12');
      pRect(bayX + 153, groundY - 9, 15, 6, '#713f12');
      // Sidewalk bistro table + stools
      pRect(bayX + 42, groundY - 24, 30, 6, '#141013');
      pRect(bayX + 45, groundY - 21, 24, 3, '#8f5936');
      pRect(bayX + 54, groundY - 18, 6, 18, '#141013');
      pRect(bayX + 51, groundY - 30, 6, 6, '#22c55e');
      drawStool(bayX + 21, groundY);
      drawStool(bayX + 75, groundY);
      pRect(sx + 18, groundY + 15, b.width - 36, 9, 'rgba(242, 178, 56, 0.22)');
    } else if (b.type === 'loja_filtros' || b.type === 'sebo_livros') {
      const isSebo = b.type === 'sebo_livros';
      if (!isSebo) {
        // Rooftop air-purifier filter canister & solar panel
        pRect(sx + 21, shopY - 21, 48, 18, '#141013');
        pRect(sx + 24, shopY - 18, 42, 12, '#1e3a5f');
        pRect(sx + 27, shopY - 15, 36, 3, '#38bdf8');
      }
      drawAwning(sx, shopY + 36, b.width, isSebo ? '#6b3b24' : '#245448', isSebo ? '#422213' : '#162925');
      drawSignPlate(sx + 9, shopY + 6, b.width - 18, 27, b.color, b.sign, b.color, blink);
      drawDrainPipe(sx + 3, shopY + 33, groundY);
      drawElectricMeter(sx + b.width - 15, shopY + 48, groundY);
      drawLambeLambe(sx + b.width - 18, groundY - 33, 15, 21, '#f1f5f9', '#dc2626', b.x % 2);

      const bayX = sx + 12;
      const bayY = shopY + 51;
      const bayW = b.width - 24;
      const bayH = groundY - bayY;
      pRect(bayX, bayY, bayW, bayH, '#14121b');

      // Left shop door
      pRect(bayX + 6, bayY + 12, 45, bayH - 12, '#141013');
      pRect(bayX + 9, bayY + 15, 39, bayH - 15, isSebo ? '#4a2e1f' : '#2b3945');
      pRect(bayX + 15, bayY + 21, 27, 18, isSebo ? '#e59c45' : '#50C8C2');
      pRect(bayX + 42, bayY + 51, 3, 9, '#f5b041');

      // Right showcase window with distinct themed interior
      const wx = bayX + 57;
      const ww = bayW - 63;
      const wh = bayH - 18;
      pRect(wx, bayY + 12, ww, wh, '#141013');
      pRect(wx + 3, bayY + 15, ww - 6, wh - 6, isSebo ? '#241a17' : '#162029');
      pRect(wx - 3, bayY + 12 + wh, ww + 6, 6, '#3e3a4a');

      if (isSebo) {
        // Tall wooden bookshelves packed with colorful 3px book spines + vintage CRT & cassettes
        for (let row = 0; row < 3; row++) {
          const sy = bayY + 30 + row * 21;
          pRect(wx + 6, sy, ww - 12, 3, '#6e452b');
          for (let bk = wx + 9; bk < wx + ww - 15; bk += 9) {
            const bCol = (bk + row * 7) % 3 === 0 ? '#d97706' : (bk + row * 7) % 3 === 1 ? '#dc2626' : '#50C8C2';
            pRect(bk, sy - 12, 6, 12, bCol);
          }
        }
        // Bargain book crate outside
        pRect(wx + 12, groundY - 15, 36, 15, '#141013');
        pRect(wx + 15, groundY - 12, 30, 9, '#78350f');
        pRect(wx + 18, groundY - 15, 9, 3, '#fde68a');
        pRect(wx + 30, groundY - 15, 9, 3, '#ef4444');
      } else {
        // Surface collector suit/respirator display stand + rows of HEPA filter canisters & battery banks
        pRect(wx + 12, bayY + 24, 18, 15, '#eab308');
        pRect(wx + 15, bayY + 27, 12, 6, '#0f172a'); // visor
        pRect(wx + 9, bayY + 39, 24, 33, '#ca8a04'); // hazard suit torso
        // Filter canisters & batteries on right shelves
        pRect(wx + 42, bayY + 36, ww - 48, 3, '#475569');
        pRect(wx + 42, bayY + 60, ww - 48, 3, '#475569');
        pRect(wx + 45, bayY + 24, 12, 12, '#7cc447');
        pRect(wx + 63, bayY + 24, 12, 12, '#50C8C2');
        pRect(wx + 81, bayY + 24, 12, 12, '#7cc447');
        pRect(wx + 45, bayY + 48, 18, 12, '#3b82f6');
        pRect(wx + 69, bayY + 48, 18, 12, '#f59e0b');
      }
      pRect(wx + 6, bayY + 18, 9, 3, 'rgba(226, 232, 240, 0.16)');
      pRect(wx + 6, bayY + 21, 3, 3, 'rgba(226, 232, 240, 0.16)');
    }
  }

  function drawPlazaZone(plaza, camX, w, groundY, wallTop) {
    const px = snap(plaza.x - camX, 3);
    if (px + plaza.width < -120 || px > w + 120) return;

    // Recessed subterranean colonnade wall with masonry courses & upper cornice (strict 3px grid)
    const backH = groundY - wallTop;
    pRect(px, wallTop, plaza.width, backH, '#171922');
    for (let wy = wallTop + 21; wy < groundY - 12; wy += 21) {
      pRect(px, wy, plaza.width, 3, '#13141c');
    }
    pRect(px, wallTop, plaza.width, 9, '#313647');
    pRect(px, wallTop + 9, plaza.width, 3, '#141013');

    // Raised stone plaza promenade curb with tile joints
    pRect(px, groundY - 9, plaza.width, 9, '#494759');
    pRect(px + 3, groundY - 6, plaza.width - 6, 3, '#68667d');
    for (let tx = px + 24; tx < px + plaza.width - 12; tx += 36) {
      pRect(tx, groundY - 9, 3, 9, '#2e2c38');
    }

    // Stepped pixel archway niches, warm string lights & ornate iron lampposts along back promenade
    let prevLampX = null;
    for (let ax = px + 36; ax < px + plaza.width - 90; ax += 156) {
      const archH = backH - 30;
      pRect(ax, wallTop + 21, 96, archH, '#101118');
      // Stepped pixel arch corners
      pRect(ax, wallTop + 21, 96, 6, '#2b3040');
      pRect(ax, wallTop + 27, 12, 6, '#2b3040');
      pRect(ax + 84, wallTop + 27, 12, 6, '#2b3040');
      // Subtle recessed bench/pipe detail inside niche
      pRect(ax + 15, groundY - 24, 66, 3, '#232736');

      // Ornate iron plaza lamp post with twin lantern globes
      const lx = ax + 114;
      const lampPulse = (0.11 + Math.sin(elapsed * 2.6 + lx * 0.02) * 0.03).toFixed(2);
      if (drawStreetProp('poste_praca', lx + 3, groundY + 2, 138, 'bottom')) {
        // Subtle base shadow + pulsing amber halos aligned to the twin lantern globes
        pRect(lx - 14, groundY, 34, 3, 'rgba(10, 8, 14, 0.45)');
        ctx.save();
        const haloL = ctx.createRadialGradient(lx - 17, groundY - 118, 2, lx - 17, groundY - 118, 26);
        haloL.addColorStop(0, `rgba(253, 230, 138, ${lampPulse})`);
        haloL.addColorStop(1, 'rgba(253, 230, 138, 0)');
        ctx.fillStyle = haloL;
        ctx.fillRect(lx - 43, groundY - 144, 52, 52);

        const haloR = ctx.createRadialGradient(lx + 23, groundY - 118, 2, lx + 23, groundY - 118, 26);
        haloR.addColorStop(0, `rgba(253, 230, 138, ${lampPulse})`);
        haloR.addColorStop(1, 'rgba(253, 230, 138, 0)');
        ctx.fillStyle = haloR;
        ctx.fillRect(lx - 3, groundY - 144, 52, 52);
        ctx.restore();
      } else {
        pRect(lx - 3, groundY - 15, 12, 6, '#2b2836');
        pRect(lx, groundY - 123, 6, 114, '#141013');
        pRect(lx + 3, groundY - 120, 3, 108, '#585369');
        pRect(lx - 9, groundY - 123, 24, 3, '#3b3747');
        pRect(lx - 12, groundY - 132, 12, 9, '#141013');
        pRect(lx - 9, groundY - 129, 6, 6, '#fde68a');
        pRect(lx + 6, groundY - 132, 12, 9, '#141013');
        pRect(lx + 9, groundY - 129, 6, 6, '#fde68a');
        // Stepped pixel warm lamp halo
        pRect(lx - 18, groundY - 120, 42, 24, 'rgba(253, 230, 138, 0.06)');
        pRect(lx - 24, groundY - 96, 54, 48, 'rgba(253, 230, 138, 0.04)');
      }

      // Festive plaza string lights (varal de lâmpadas) anchored to the twin lantern cross-arms
      if (prevLampX !== null) {
        const stringAnchorY = groundY - 116;
        drawSaggingCable(prevLampX + 20, stringAnchorY, lx - 14, stringAnchorY, 15, '#141013');
        for (let bx = prevLampX + 34; bx < lx - 22; bx += 28) {
          const t = (bx - (prevLampX + 20)) / Math.max(1, lx - 14 - (prevLampX + 20));
          const sagY = snap(stringAnchorY + 4 * t * (1 - t) * 15, 3);
          pRect(bx, sagY + 3, 3, 3, '#fef08a');
        }
      }
      prevLampX = lx;
    }

    // Hydroponic plaza benches & lush multi-tone planter beds
    const benchOffsets = plaza.hasFountain
      ? [72, 345, 762, 1131]
      : [42, 234];
    for (const bo of benchOffsets) {
      const bx = snap(px + bo, 3);
      const centerBenchX = bx + 33;
      const bedDrawn = drawStreetProp('canteiro_folhas', centerBenchX, groundY + 2, 46, 'bottom');
      if (bedDrawn) {
        pRect(centerBenchX - 50, groundY, 100, 3, 'rgba(10, 8, 14, 0.42)');
      } else {
        // Stone planter bed behind bench (fallback)
        pRect(bx - 12, groundY - 30, 90, 21, '#141013');
        pRect(bx - 9, groundY - 27, 84, 15, '#3b4248');
        pRect(bx - 9, groundY - 27, 84, 3, '#58636b');
        // Multi-layered pixel foliage & small blossoms
        pRect(bx - 6, groundY - 42, 78, 15, '#365314');
        pRect(bx, groundY - 48, 27, 12, '#4d7c0f');
        pRect(bx + 36, groundY - 48, 30, 12, '#65a30d');
        pRect(bx + 9, groundY - 51, 12, 6, '#84cc16');
        pRect(bx + 45, groundY - 51, 12, 6, '#a3e635');
        pRect(bx + 15, groundY - 45, 3, 3, '#f59e0b');
        pRect(bx + 54, groundY - 42, 3, 3, '#f05d4e');
      }
      const benchDrawn = drawStreetProp('banco_praca', centerBenchX, groundY + 2, 38, 'bottom');
      if (benchDrawn) {
        pRect(centerBenchX - 38, groundY, 76, 3, 'rgba(10, 8, 14, 0.45)');
      } else {
        // Slatted wooden & cast-iron park bench (fallback)
        pRect(bx + 6, groundY - 21, 54, 6, '#141013');
        pRect(bx + 9, groundY - 18, 48, 3, '#8f5936');
        pRect(bx + 6, groundY - 12, 54, 6, '#141013');
        pRect(bx + 9, groundY - 9, 48, 3, '#b47248');
        pRect(bx + 12, groundY - 6, 6, 6, '#141013');
        pRect(bx + 48, groundY - 6, 6, 6, '#141013');
      }
    }

    // Cozy sidewalk cafe tables in the Central Plaza
    if (plaza.hasFountain) {
      drawCafeTableWithSteam(px + 945, groundY);
    }

    // Recycled-water tiered plaza fountain in the Central Plaza
    if (plaza.hasFountain) {
      const fx = px + 204;
      const fCenterX = fx + 54;
      if (drawStreetProp('fonte_praca', fCenterX, groundY + 2, 104, 'bottom')) {
        pRect(fCenterX - 54, groundY, 108, 4, 'rgba(10, 8, 14, 0.48)');
        // Subtle animated cyan water droplets & jet sparkles over the fountain
        const splash = Math.floor(elapsed * 6) % 3;
        pRect(fCenterX - 2, groundY - 96 - splash * 2, 3, 4, 'rgba(165, 243, 252, 0.85)');
        pRect(fCenterX - 18, groundY - 68 + splash * 3, 3, 3, 'rgba(103, 232, 249, 0.72)');
        pRect(fCenterX + 16, groundY - 66 + ((splash + 1) % 3) * 3, 3, 3, 'rgba(103, 232, 249, 0.72)');
        pRect(fCenterX - 30, groundY - 42 + ((splash + 2) % 3) * 3, 3, 3, 'rgba(80, 200, 194, 0.68)');
        pRect(fCenterX + 28, groundY - 40 + splash * 3, 3, 3, 'rgba(80, 200, 194, 0.68)');
      } else {
        // Outer stone basin (fallback)
        pRect(fx - 3, groundY - 27, 114, 18, '#141013');
        pRect(fx, groundY - 24, 108, 12, '#4a5568');
        pRect(fx, groundY - 24, 108, 3, '#718096');
        pRect(fx + 6, groundY - 27, 96, 6, '#0891b2');
        pRect(fx + 12, groundY - 27, 84, 3, '#67e8f9');
        // Upper tier bowl & central column
        pRect(fx + 45, groundY - 54, 18, 27, '#141013');
        pRect(fx + 48, groundY - 51, 12, 24, '#64748b');
        pRect(fx + 33, groundY - 45, 42, 9, '#141013');
        pRect(fx + 36, groundY - 42, 36, 3, '#94a3b8');
        // Animated pixel water jets & falling droplets
        const splash = Math.floor(elapsed * 6) % 2;
        pRect(fx + 51, groundY - 69 - splash * 3, 6, 18, '#a5f3fc');
        pRect(fx + 39, groundY - 57 + splash * 3, 9, 6, '#50C8C2');
        pRect(fx + 60, groundY - 57 + splash * 3, 9, 6, '#50C8C2');
        pRect(fx + 33, groundY - 36 + splash * 3, 3, 9, '#67e8f9');
        pRect(fx + 72, groundY - 36 + (1 - splash) * 3, 3, 9, '#67e8f9');
      }
    }

    // Plaza overhead title banner
    drawSignPlate(
      px + snap(Math.floor(plaza.width / 2) - 126, 3),
      wallTop + 12,
      252,
      27,
      '#7cc447',
      plaza.label,
      '#d9f99d',
      1,
    );
  }

  function drawSuspendedPlanterRack(rack, camX, w, catwalkY) {
    const rx = snap(rack.x - camX, 3);
    if (rx + rack.w < -40 || rx > w + 40) return;
    const rw = snap(rack.w, 3);
    const rackY = snap(catwalkY + 12, 3);

    const img = streetPropSprites.floreira_suspensa;
    if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const modH = 68;
      const modW = Math.round(modH * (img.naturalWidth / img.naturalHeight));
      const count = rw >= modW * 1.75 ? 2 : 1;
      const gap = 8;
      const totalW = count * modW + (count - 1) * gap;
      const startX = Math.round(rx + (rw - totalW) / 2);
      const uvPulse = (0.09 + Math.sin(elapsed * 2.2 + rack.x * 0.01) * 0.025).toFixed(3);

      for (let i = 0; i < count; i++) {
        const cx = startX + i * (modW + gap) + modW / 2;
        // Thin suspension chains up to catwalk beam
        pRect(cx - modW * 0.34, catwalkY - 22, 2, rackY - (catwalkY - 22) + 8, '#272433');
        pRect(cx + modW * 0.34, catwalkY - 22, 2, rackY - (catwalkY - 22) + 8, '#272433');
        // Soft UV grow-light halo beneath module
        pRect(cx - modW * 0.42, rackY + 18, modW * 0.84, 24, `rgba(190, 242, 100, ${uvPulse})`);
        drawStreetProp('floreira_suspensa', cx, rackY, modH, 'top');
      }
      return;
    }

    const fallbackY = snap(catwalkY + 30, 3);
    // Steel suspension chains attached up to viaduct/arch ceiling (fallback)
    pRect(rx + 12, catwalkY - 24, 3, 54, '#272433');
    pRect(rx + rw - 15, catwalkY - 24, 3, 54, '#272433');
    // UV / full-spectrum grow-light hood with downward glow
    pRect(rx + 6, fallbackY - 15, rw - 12, 9, '#141013');
    pRect(rx + 9, fallbackY - 12, rw - 18, 3, '#475569');
    pRect(rx + 12, fallbackY - 9, rw - 24, 3, '#fde68a');
    pRect(rx + 9, fallbackY - 6, rw - 18, 6, 'rgba(253, 230, 138, 0.08)');
    // Riveted steel hydroponic trough & irrigation pipe
    pRect(rx, fallbackY + 9, rw, 15, '#141013');
    pRect(rx + 3, fallbackY + 12, rw - 6, 9, '#3e4754');
    pRect(rx + 3, fallbackY + 12, rw - 6, 3, '#64748b');
    // Lush layered greens & cascading vines
    pRect(rx + 6, fallbackY, rw - 12, 12, '#365314');
    for (let lx = rx + 12; lx < rx + rw - 18; lx += 24) {
      pRect(lx, fallbackY - 3, 15, 9, '#65a30d');
      pRect(lx + 3, fallbackY - 6, 9, 3, '#a3e635');
      pRect(lx + 6, fallbackY + 24, 3, 9, '#4d7c0f');
      pRect(lx + 9, fallbackY + 30, 3, 6, '#365314');
    }
  }

  function drawTunnelLightShaft(shaft, camX, w, groundY) {
    const sx = snap(shaft.x - camX, 3);
    if (sx + shaft.width + shaft.slant < -80 || sx > w + 80) return;
    const sw = snap(shaft.width, 3);

    // Enclosed concrete reflector mirror duct mouth in cavern ceiling (strictly subterranean, zero sky!)
    pRect(sx - 9, 0, sw + 18, 27, '#141013');
    pRect(sx - 3, 0, sw + 6, 21, '#2a2636');
    pRect(sx, 3, sw, 3, '#474259');
    // Mirror louvers channeling reflected surface sunlight
    pRect(sx + 6, 9, sw - 12, 12, '#f5d487');
    pRect(sx + 12, 12, sw - 24, 6, '#fef3c7');
    for (let mx = sx + 24; mx < sx + sw - 18; mx += 24) {
      pRect(mx, 9, 3, 12, '#b45309');
    }

    // Stepped 3px-grid pixel light beam (replaces smooth vector polygon for 100% pixel-art purity!)
    const startY = 21;
    const spanY = groundY - startY;
    const bandH = 12;
    ctx.save();
    for (let by = startY; by < groundY; by += bandH) {
      const t = (by - startY) / spanY;
      const bh = Math.min(bandH, groundY - by);
      const outerL = snap(sx + 6 + (-18 + shaft.slant * 0.55) * t, 3);
      const outerR = snap(sx + sw - 6 + (6 + shaft.slant) * t, 3);
      ctx.fillStyle = `rgba(253, 230, 138, ${(shaft.alpha * (1 - t * 0.22)).toFixed(3)})`;
      ctx.fillRect(outerL, by, Math.max(6, outerR - outerL), bh);

      const coreL = snap(sx + sw * 0.25 + (shaft.slant * 0.65 - sw * 0.05) * t, 3);
      const coreR = snap(sx + sw * 0.72 + (shaft.slant * 0.85 + sw * 0.06) * t, 3);
      ctx.fillStyle = `rgba(254, 249, 195, ${(shaft.alpha * 0.52 * (1 - t * 0.25)).toFixed(3)})`;
      ctx.fillRect(coreL, by, Math.max(6, coreR - coreL), bh);
    }

    // Floating 3x3 golden pixel dust motes drifting inside the channeled light shaft
    for (let m = 0; m < 7; m++) {
      const mt = ((m * 0.143 + elapsed * 0.035 + shaft.x * 0.001) % 1);
      const my = snap(startY + 18 + mt * (spanY - 36), 3);
      const sway = Math.sin(elapsed * 1.6 + m * 2.1) * 12;
      const mx = snap(sx + sw * (0.22 + ((m * 0.29) % 0.56)) + shaft.slant * 0.72 * mt + sway, 3);
      const moteAlpha = Math.sin(mt * Math.PI) * 0.55;
      ctx.fillStyle = `rgba(254, 243, 199, ${moteAlpha.toFixed(2)})`;
      ctx.fillRect(mx, my, 3, 3);
    }
    ctx.restore();

    // Stepped warm daylight pool on the concrete ground
    const poolX = snap(sx - 12 + shaft.slant * 0.55, 3);
    const poolW = snap(sw + shaft.slant * 0.45, 3);
    pRect(poolX, groundY, poolW, 9, `rgba(253, 230, 138, ${(shaft.alpha * 1.35).toFixed(3)})`);
  }

  function drawStreetNpc(npc, camX, w, groundY, isNear) {
    const cx = snap(npc.x - camX, 3);
    if (cx < -42 || cx > w + 42) return;

    const isWalking = !npc.isStationary && (npc.pauseTimer || 0) <= 0;
    const step = isWalking ? snap(Math.sin(npc.walkPhase || 0) * 6, 3) : 0;
    const bob = isWalking && Math.sin(npc.walkPhase || 0) > 0 ? 3 : 0;
    const isCrouched = npc.role === 'mendigo';
    const topY = snap(groundY - 69 + (isCrouched ? 15 : bob), 3);

    // Sombra no chão (grade 3px)
    pRect(cx - 12, groundY, 24, 3, 'rgba(0,0,0,0.42)');

    if (isCrouched) {
      // MENDIGO (Tião da Sucata): Encostado num caixote, com manta marrom remendada e lata de moedas (3px grid)
      pRect(cx - 12, groundY - 15, 24, 15, '#1b140f');
      pRect(cx - 15, topY + 15, 30, 24, '#141013');
      pRect(cx - 12, topY + 18, 24, 18, npc.coatColor);
      pRect(cx - 6, topY + 24, 9, 6, '#6e4730'); // remendo na manta
      pRect(cx - 9, topY + 3, 18, 15, '#141013');
      pRect(cx - 6, topY + 6, 12, 12, npc.skinColor);
      pRect(cx - 9, topY, 18, 6, '#2b1b14'); // capuz
      const canX = npc.facing > 0 ? cx + 15 : cx - 21;
      pRect(canX, groundY - 9, 6, 9, '#52525b');
      pRect(canX, groundY - 9, 6, 3, '#d4d4d8');
    } else {
      // PERNAS e botas (3px grid)
      pRect(cx - 6 - step, groundY - 24, 6, 24, '#1b1924');
      pRect(cx + step, groundY - 24, 6, 24, '#252230');
      pRect(cx - 6 - step, groundY - 6, 6, 6, '#141013');
      pRect(cx + step, groundY - 6, 6, 6, '#141013');

      // Tronco e Casaco
      pRect(cx - 12, topY + 21, 24, 27, '#141013');
      pRect(cx - 9, topY + 24, 18, 21, npc.coatColor);
      pRect(cx - 9, topY + 24, 3, 21, 'rgba(255,255,255,0.08)');

      if (npc.role === 'guarda') {
        // GUARDA (Sgt. Braga): Ombreiras táticas, cinto e distintivo dourado
        pRect(cx - 15, topY + 21, 6, 6, '#475569');
        pRect(cx + 9, topY + 21, 6, 6, '#475569');
        pRect(cx - 9, topY + 39, 18, 3, '#1e293b');
        pRect(cx + 3, topY + 27, 3, 3, '#f59e0b');
      } else if (npc.role === 'vendedora') {
        // VENDEDORA (Dona Marlene): Avental claro sobre o casaco
        pRect(cx - 6, topY + 27, 12, 18, '#f1f5f9');
      }

      // Cabeça, Rosto e Olhar
      pRect(cx - 9, topY + 3, 18, 18, '#141013');
      pRect(cx - 6, topY + 6, 12, 12, npc.skinColor);
      const eyeX = npc.facing >= 0 ? cx + 3 : cx - 6;
      pRect(eyeX, topY + 9, 3, 3, '#141013');

      if (npc.role === 'guarda') {
        pRect(cx - 9, topY, 18, 6, '#0f172a');
        pRect(cx - 12, topY + 3, 24, 3, '#334155');
        pRect(npc.facing >= 0 ? cx : cx - 9, topY + 6, 9, 3, '#020617');
      } else if (npc.role === 'coletor' || npc.role === 'coletora' || npc.role === 'catador') {
        // Óculos de proteção na testa + mochila pesada de sucata nas costas
        pRect(cx - 9, topY + 3, 18, 3, '#3b2818');
        pRect(cx - 6, topY + 3, 6, 3, '#38bdf8');
        const packX = npc.facing > 0 ? cx - 18 : cx + 12;
        pRect(packX, topY + 21, 6, 21, '#141013');
        pRect(packX + (npc.facing > 0 ? 3 : 0), topY + 24, 3, 15, '#784421');
        pRect(packX, topY + 27, 6, 3, '#e29a3c');
      } else if (npc.role === 'vendedora') {
        // Lenço vermelho de cozinheira
        pRect(cx - 9, topY, 18, 6, '#b91c1c');
        pRect(cx - 6, topY + 3, 12, 3, '#fca5a5');
      } else {
        // Cabelo pixel art
        pRect(cx - 9, topY, 18, 6, '#271c19');
      }
    }

    if (isNear) {
      const badgeW = 120;
      const badgeX = snap(cx - badgeW / 2, 3);
      const badgeY = snap(topY - 33, 3);
      const badgeColor =
        npc.role === 'guarda' ? '#3b82f6' : npc.role === 'mendigo' ? '#f59e0b' : '#57c8c5';
      const roleTag =
        npc.role === 'guarda'
          ? ' [Guarda]'
          : npc.role === 'mendigo'
            ? ' [Pedinte]'
            : npc.role === 'vendedora'
              ? ' [Caldos]'
              : '';

      pRect(badgeX - 3, badgeY - 3, badgeW + 6, 27, '#141013');
      pRect(badgeX, badgeY, badgeW, 21, '#1b1822');
      pRect(badgeX, badgeY, badgeW, 3, badgeColor);
      ctx.fillStyle = '#E8D7B6';
      ctx.font = 'bold 11px "Pixelify Sans", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`[E] ${npc.name}${roleTag}`, Math.round(cx), Math.round(badgeY + 15), badgeW - 6);
    }
  }

  function drawStreetCitizen(c, camX, w, groundY) {
    const cx = snap(c.x - camX, 3);
    if (cx < -36 || cx > w + 36) return;
    const walking = c.speed !== 0;
    const bob = walking && Math.sin(elapsed * 8 + c.phase) > 0 ? 3 : 0;
    const step = walking ? snap(Math.sin(elapsed * 8 + c.phase) * 3, 3) : 0;
    const topY = snap(groundY - 69 + bob, 3);

    if (menuMode) {
      // Pure dark silhouette walker for the Main Menu
      pRect(cx - 9, groundY, 18, 3, 'rgba(0,0,0,0.45)');
      // Striding legs & boots
      pRect(cx - 6 - step, groundY - 24, 6, 24, '#0d0b12');
      pRect(cx + step, groundY - 24, 6, 24, '#13101b');
      // Dark coat / torso
      pRect(cx - 12, topY + 21, 24, 27, '#0a080f');
      pRect(cx - 9, topY + 24, 18, 21, '#120f1a');
      pRect(cx - 9, topY + 21, 18, 3, '#1d1829');
      if (c.hasPack) {
        const packX = c.facing > 0 ? cx - 15 : cx + 9;
        pRect(packX, topY + 24, 6, 18, '#0a080f');
        pRect(packX, topY + 24, 6, 3, '#1d1829');
      }
      // Dark head silhouette + hat/hood
      pRect(cx - 9, topY + 3, 18, 18, '#0a080f');
      pRect(cx - 6, topY + 6, 12, 12, '#120f1a');
      if (c.hasHat) {
        pRect(cx - 9, topY, 18, 6, '#0a080f');
        pRect(c.facing >= 0 ? cx - 6 : cx - 12, topY + 3, 18, 3, '#1d1829');
      } else {
        pRect(cx - 6, topY, 12, 6, '#0d0b12');
      }
      return;
    }

    // Ground shadow
    pRect(cx - 9, groundY, 18, 3, 'rgba(0,0,0,0.38)');
    // Legs
    pRect(cx - 6 - step, groundY - 24, 6, 24, '#1b1924');
    pRect(cx + step, groundY - 24, 6, 24, '#252230');
    // Coat / torso
    pRect(cx - 12, topY + 21, 24, 27, '#141013');
    pRect(cx - 9, topY + 24, 18, 21, c.coat);
    if (c.hasPack) {
      const packX = c.facing > 0 ? cx - 15 : cx + 9;
      pRect(packX, topY + 24, 6, 18, '#5c3d28');
      pRect(packX, topY + 27, 6, 3, '#d99326');
    }
    // Head & eye
    pRect(cx - 9, topY + 3, 18, 18, '#141013');
    pRect(cx - 6, topY + 6, 12, 12, c.skin);
    pRect(c.facing >= 0 ? cx + 3 : cx - 6, topY + 9, 3, 3, '#141013');
    // Hair or cap
    if (c.hasHat) {
      pRect(cx - 9, topY, 18, 6, '#3b3747');
      pRect(c.facing >= 0 ? cx - 6 : cx - 12, topY + 3, 18, 3, '#4f4a61');
    } else {
      pRect(cx - 6, topY + 3, 12, 6, '#241c18');
    }
  }

  function update(dt) {
    elapsed += dt;

    if (train.active) {
      train.x += train.speed * dt;
      const resetLimit = menuMode ? 1560 : Math.ceil(WORLD_WIDTH * 0.42) + 1800;
      if (train.x > resetLimit) {
        train.active = false;
        train.cooldown = menuMode ? 2.2 : 5.5 + Math.random() * 4.5;
      }
    } else {
      train.cooldown -= dt;
      if (train.cooldown <= 0) {
        train.active = true;
        train.x = menuMode ? -680 : -1120;
        train.passSoundTriggered = false;
      }
    }

    for (const s of silhouettes) {
      s.x += s.speed * dt;
      const minW = s.minWrap ?? -60;
      const maxW = s.maxWrap ?? WORLD_WIDTH + 60;
      if (s.x < minW) s.x = maxW - 20;
      if (s.x > maxW) s.x = minW + 20;
    }

    for (const c of streetCitizens) {
      if (c.speed === 0) continue;
      c.x += c.speed * dt;
      if (c.x < c.minX) {
        c.x = c.minX;
        c.speed = Math.abs(c.speed);
      } else if (c.x > c.maxX) {
        c.x = c.maxX;
        c.speed = -Math.abs(c.speed);
      }
      c.facing = c.speed >= 0 ? 1 : -1;
    }

    // UPDATE STREET NPCS: Walking, patrol ranges, pausing to browse shops, and leg step cycle
    for (const npc of STREET_NPC_PROFILES) {
      if (npc.isStationary) continue;

      if (npc.pauseTimer > 0) {
        npc.pauseTimer -= dt;
        npc.walkPhase = 0;
        continue;
      }

      npc.x += npc.speed * dt;
      npc.walkPhase = (npc.walkPhase || 0) + dt * 6.5;

      if (npc.x <= npc.minX) {
        npc.x = npc.minX;
        npc.speed = Math.abs(npc.speed);
        npc.facing = 1;
        npc.pauseTimer = 2.0 + Math.random() * 2.5; // pausa para olhar vitrines
      } else if (npc.x >= npc.maxX) {
        npc.x = npc.maxX;
        npc.speed = -Math.abs(npc.speed);
        npc.facing = -1;
        npc.pauseTimer = 2.0 + Math.random() * 2.5; // pausa para olhar a rua
      }
    }

    // Subterranean pipe steam puffs spread across the whole avenue
    steamTimer += dt;
    if (steamTimer >= 0.22) {
      steamTimer = 0;
      const ventPositions = [
        495, 1080, 1755, 2650, 3260, 4690, 5340, 6180, 7100, 7755, 8355, 9420, 9780,
      ];
      for (const vx of ventPositions) {
        if (Math.random() < 0.42) {
          steamParticles.push({
            x: vx + (Math.random() - 0.5) * 12,
            y: 0,
            vx: (Math.random() - 0.5) * 14,
            vy: -24 - Math.random() * 18,
            life: 0.9,
            size: Math.random() > 0.5 ? 6 : 3,
          });
        }
      }
    }

    for (let i = steamParticles.length - 1; i >= 0; i--) {
      const sp = steamParticles[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt;
      if (sp.life <= 0) steamParticles.splice(i, 1);
    }

    for (let i = dustPuffs.length - 1; i >= 0; i--) {
      const puff = dustPuffs[i];
      puff.x += puff.vx * dt;
      puff.y += puff.vy * dt;
      puff.life -= dt;
      if (puff.life <= 0) dustPuffs.splice(i, 1);
    }

    if (paused) return;

    const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const wantsRun = keys.shift && moveDir !== 0 && !player.tired && player.stamina > 2;

    if (wantsRun) {
      player.stamina = Math.max(0, player.stamina - 28 * dt);
      if (player.stamina <= 0.5) {
        player.tired = true;
      }
    } else {
      const regenRate = moveDir === 0 ? 18 : 9;
      player.stamina = Math.min(player.maxStamina, player.stamina + regenRate * dt);
      if (player.tired && player.stamina >= 32) {
        player.tired = false;
      }
    }

    const speed = wantsRun ? 305 : player.tired ? 115 : 185;
    player.vx = moveDir * speed;
    player.x = Math.max(90, Math.min(WORLD_WIDTH - 90, player.x + player.vx * dt));

    if (moveDir !== 0) {
      player.facing = moveDir;
      player.state = wantsRun ? 'run' : player.tired ? 'tired' : 'walk';
    } else {
      player.state = player.tired ? 'tired' : 'idle';
    }

    const animFps = player.state === 'run' ? 22 : player.state === 'walk' ? 14 : 6;
    const prevFrame = player.frame;
    player.frameTimer += dt * animFps;
    if (player.frameTimer >= 1) {
      player.frame = (player.frame + Math.floor(player.frameTimer)) % 16;
      player.frameTimer %= 1;
    }

    if (player.state === 'run' && player.frame !== prevFrame && (player.frame === 2 || player.frame === 10)) {
      dustPuffs.push({
        x: player.x - player.facing * 9,
        y: -3,
        vx: -player.facing * (20 + Math.random() * 14),
        vy: -12 - Math.random() * 8,
        life: 0.32,
        size: 3,
      });
    }

    let found = null;
    if (!menuMode) {
      for (const loc of STREET_LOCATIONS) {
        const center = loc.x + loc.width / 2;
        if (Math.abs(player.x - center) <= loc.width * 0.55) {
          found = loc.id;
          break;
        }
      }
    }
    if (found !== nearbyLocationId) {
      nearbyLocationId = found;
      callbacks.onNearbyChange?.(found);
    }

    let foundNpc = null;
    // Se o jogador estiver na porta de uma loja, NUNCA sobrepor o NPC para não bloquear a entrada
    if (!menuMode && !nearbyLocationId) {
      for (const npc of STREET_NPC_PROFILES) {
        if (Math.abs(player.x - npc.x) <= 52) {
          foundNpc = npc.id;
          break;
        }
      }
    }
    if (foundNpc !== nearbyStreetNpcId) {
      nearbyStreetNpcId = foundNpc;
      callbacks.onNearbyNpcChange?.(foundNpc);
    }

    if (!menuMode) {
      callbacks.onStaminaUpdate?.(player.stamina, player.tired);
    }
  }

  function draw(w, h) {
    const baseCam = Math.max(0, Math.min(Math.max(0, WORLD_WIDTH - w), player.x - w * 0.45));
    const camX = menuMode
      ? Math.max(0, Math.min(Math.max(0, WORLD_WIDTH - w), baseCam + Math.sin(elapsed * 0.22) * 54))
      : baseCam;
    // Subtle 1px subterranean vibration when the heavy 4-car metro train thunders overhead!
    let trainShakeY = 0;
    if (train.active && !paused) {
      const txScreen = train.x - camX * 0.42;
      const totalTW = 4 * 234;
      if (txScreen + totalTW > 0 && txScreen < w) {
        trainShakeY = Math.sin(elapsed * 42) > 0.45 ? 1 : 0;
      }
    }
    const groundY = snap(Math.floor(h * 0.81), 3) + trainShakeY;

    // Subterranean soil & rock cavern strata backdrop (zero sky)
    pRect(0, 0, w, h, '#100d17');
    pRect(0, 0, w, snap(h * 0.07, 3), '#0a080f');
    pRect(0, snap(h * 0.07, 3), w, snap(h * 0.14, 3), '#171322');
    pRect(0, snap(h * 0.21, 3), w, snap(h * 0.22, 3), '#201b2d');

    // LAYER 1 (0.16x): Subterranean vaulted cavern ceiling, concrete ribs, recessed fans & sagging cables
    const archSpacing = 264;
    const archOffset = snap(-(camX * 0.16) % archSpacing, 3);
    for (let x = archOffset - archSpacing; x < w + archSpacing; x += archSpacing) {
      // Heavy ribbed vertical concrete pillar
      pRect(x, 0, 39, groundY, '#1b1724');
      pRect(x + 3, 0, 9, groundY, '#282235');
      pRect(x + 33, 0, 6, groundY, '#110e17');

      // Vaulted ceiling concrete arch beam & stepped ribs
      pRect(x + 39, 3, archSpacing - 39, 15, '#231e2e');
      pRect(x + 39, 18, 42, 9, '#231e2e');
      pRect(x + archSpacing - 42, 18, 42, 9, '#231e2e');
      pRect(x + 39, 27, 18, 9, '#231e2e');
      pRect(x + archSpacing - 18, 27, 18, 9, '#231e2e');

      // Sagging electrical cable loops between pillars
      pRect(x + 39, 24, 36, 3, '#0e0b13');
      pRect(x + 75, 27, 114, 3, '#0e0b13');
      pRect(x + 189, 24, 36, 3, '#0e0b13');

      // Distant cavern tunnel beacons & ventilation louvers high on arch wall
      pRect(x + 60, 42, 12, 6, '#d97a1e');
      pRect(x + 195, 48, 9, 6, '#50C8C2');
      pRect(x + 15, 36, 9, 9, '#e59c45');
    }

    // Overhead continuous subterranean utility conduits (parallax 0.25x)
    const conduitY = snap(h * 0.05, 3);
    pRect(0, conduitY, w, 9, '#5e3220');
    pRect(0, conduitY + 3, w, 3, '#854a30');
    pRect(0, conduitY + 12, w, 6, '#2b474a');

    // LAYER 2 (0.42x): Heavy Viaduct, LARGER Underground Metro Train, Catwalk & Commuter Silhouettes
    const viaductY = snap(Math.floor(h * 0.14), 3);
    const catwalkY = snap(Math.floor(h * 0.35), 3);

    // Viaduct catenary wire & signal masts
    pRect(0, viaductY - 18, w, 3, '#2d2838');
    const mastStep = 330;
    const mastOff = snap(-(camX * 0.42) % mastStep, 3);
    for (let mx = mastOff - mastStep; mx < w + mastStep; mx += mastStep) {
      pRect(mx, viaductY - 24, 6, 75, '#141013');
      pRect(mx + 3, viaductY - 21, 3, 69, '#3f394d');
      pRect(mx + 3, viaductY - 21, 24, 3, '#3f394d');
      // Track signal semaphore
      pRect(mx + 21, viaductY - 15, 9, 15, '#141013');
      pRect(mx + 24, viaductY - 12, 3, 3, Math.sin(elapsed * 2 + mx) > 0 ? '#7cc447' : '#e59c45');
      pRect(mx + 24, viaductY - 6, 3, 3, '#b8352e');
    }

    // Steel rail line + riveted concrete viaduct girder beam
    pRect(0, viaductY + 48, w, 3, '#76728a');
    pRect(0, viaductY + 51, w, 18, '#241f2e');
    pRect(0, viaductY + 51, w, 3, '#3f374f');
    pRect(0, viaductY + 69, w, 6, '#141013');

    // LARGER, DETAILED UNDERGROUND METRO TRAIN (4 articulated heavy cars, 228x54 each, strict 3px grid)
    if (train.active) {
      const tx = snap(train.x - camX * 0.42, 3);
      const carW = 228;
      const carH = 54;
      const carY = viaductY - 6;
      const totalTrainW = 4 * (carW + 6);

      if (!paused && !train.passSoundTriggered && tx + totalTrainW > -120 && tx < w + 240) {
        train.passSoundTriggered = true;
        callbacks.onTrainPass?.();
      }

      // Stepped pixel forward headlight beam cone & tail red glow
      const noseX = tx + totalTrainW;
      pRect(noseX, carY + 18, 60, 21, 'rgba(254, 243, 199, 0.20)');
      pRect(noseX + 60, carY + 12, 84, 33, 'rgba(245, 158, 11, 0.12)');
      pRect(noseX + 144, carY + 6, 96, 45, 'rgba(245, 158, 11, 0.06)');
      pRect(tx - 36, carY + 21, 36, 15, 'rgba(220, 38, 38, 0.18)');

      for (let c = 0; c < 4; c++) {
        const cx = tx + c * (carW + 6);
        const isLeadCar = c === 3;
        const isTailCar = c === 0;

        // Accordion coupler gangway between cars with ribbed folds
        if (c > 0) {
          pRect(cx - 6, carY + 6, 6, carH - 12, '#141013');
          pRect(cx - 3, carY + 9, 3, carH - 18, '#262130');
        }

        // Roof AC pods, ventilation louvers & pantograph with occasional overhead catenary spark
        pRect(cx + 27, carY - 6, 51, 6, '#141013');
        pRect(cx + 30, carY - 3, 45, 3, '#475569');
        pRect(cx + 147, carY - 6, 51, 6, '#141013');
        pRect(cx + 150, carY - 3, 45, 3, '#475569');
        if (c === 1 || c === 2) {
          pRect(cx + 102, carY - 15, 3, 15, '#64748b');
          pRect(cx + 108, carY - 12, 3, 12, '#475569');
          pRect(cx + 96, carY - 15, 21, 3, '#94a3b8');
          if (Math.sin(elapsed * 26 + c * 4) > 0.88) {
            pRect(cx + 105, carY - 18, 6, 6, '#fef3c7');
            pRect(cx + 102, carY - 15, 3, 3, '#50C8C2');
          }
        }

        // Main heavy car body (Canonical Style Guide slate-steel & brushed roof crown, strict 3px grid)
        pRect(cx, carY, carW, carH, '#141013');
        pRect(cx + 3, carY + 3, carW - 6, carH - 9, '#2B3447');
        // Brushed steel upper roof crown & highlight
        pRect(cx + 3, carY + 3, carW - 6, 6, '#64748b');
        pRect(cx + 6, carY + 3, carW - 12, 3, '#94a3b8');
        // Lower corrugated dark steel skirt
        pRect(cx + 3, carY + 39, carW - 6, 9, '#1A202C');
        // Signature crimson + amber metro livery stripe
        pRect(cx + 3, carY + 33, carW - 6, 6, '#DC2626');
        pRect(cx + 3, carY + 33, carW - 6, 3, '#F59E0B');

        // Vertical riveted panel seams along car body
        pRect(cx + 48, carY + 9, 3, 24, '#1E293B');
        pRect(cx + 87, carY + 9, 3, 24, '#1E293B');
        pRect(cx + 132, carY + 9, 3, 24, '#1E293B');
        pRect(cx + 171, carY + 9, 3, 24, '#1E293B');

        // Undercarriage & steel bogie wheels + wheel rail sparks
        pRect(cx + 15, carY + carH - 6, 48, 6, '#141013');
        pRect(cx + 21, carY + carH - 6, 9, 6, '#64748b');
        pRect(cx + 33, carY + carH - 3, 6, 3, '#334155');
        pRect(cx + 45, carY + carH - 6, 9, 6, '#64748b');
        pRect(cx + carW - 63, carY + carH - 6, 48, 6, '#141013');
        pRect(cx + carW - 57, carY + carH - 6, 9, 6, '#64748b');
        pRect(cx + carW - 45, carY + carH - 3, 6, 3, '#334155');
        pRect(cx + carW - 33, carY + carH - 6, 9, 6, '#64748b');
        if (Math.sin(elapsed * 31 + c * 2.3) > 0.86) {
          pRect(cx + 21, carY + carH, 6, 3, '#fef3c7');
        }

        // Tall illuminated passenger windows + head-and-shoulder commuter silhouettes
        const winOffsets = [15, 54, 138, 177];
        for (let wIdx = 0; wIdx < winOffsets.length; wIdx++) {
          if (isLeadCar && wIdx === 3) continue; // reserved for driver cab on lead car
          const wx = cx + winOffsets[wIdx];
          pRect(wx, carY + 12, 30, 18, '#141013');
          pRect(wx + 3, carY + 15, 24, 12, '#F59E0B');
          pRect(wx + 3, carY + 15, 24, 3, '#FEF3C7');
          // Expressive head + shoulders passenger silhouettes inside window
          if ((c + wIdx) % 2 === 0) {
            pRect(wx + 9, carY + 18, 6, 3, '#1a1423');
            pRect(wx + 6, carY + 21, 12, 6, '#1a1423');
          }
          if ((c * 3 + wIdx) % 3 === 0) {
            pRect(wx + 18, carY + 18, 6, 3, '#261e30');
            pRect(wx + 15, carY + 21, 9, 6, '#261e30');
          }
          // Warm window glow cast onto viaduct deck
          pRect(wx + 3, viaductY + 48, 24, 3, 'rgba(245, 158, 11, 0.25)');
        }

        // Lead Car Aerodynamic Driver Cab, Windshield & Destination LED
        if (isLeadCar) {
          const cabX = cx + 177;
          pRect(cabX, carY + 12, 42, 18, '#141013');
          pRect(cabX + 3, carY + 15, 21, 12, '#E29A3C'); // side cab window
          pRect(cabX + 9, carY + 18, 6, 9, '#1a1423'); // driver silhouette
          pRect(cabX + 27, carY + 15, 12, 12, '#50C8C2'); // cyan instrument windshield glow
          pRect(cabX + 27, carY + 15, 12, 3, '#7CE8E2');
          // Front hazard cowcatcher bumper
          pRect(cx + carW - 6, carY + 39, 9, 9, '#E29A3C');
          pRect(cx + carW - 3, carY + 42, 6, 3, '#141013');
        }

        // Tail Car Rear Cabin Window
        if (isTailCar) {
          pRect(cx + 6, carY + 15, 6, 12, '#50C8C2');
        }

        // Center double sliding doors with rubber seam & warm backlit windows (strict 3px grid)
        const doorX = cx + 93;
        pRect(doorX, carY + 9, 36, carH - 15, '#141013');
        pRect(doorX + 3, carY + 12, 15, carH - 21, '#475569');
        pRect(doorX + 18, carY + 12, 15, carH - 21, '#475569');
        pRect(doorX + 15, carY + 12, 6, carH - 21, '#141013');
        pRect(doorX + 6, carY + 15, 9, 12, '#FEF3C7');
        pRect(doorX + 21, carY + 15, 9, 12, '#FEF3C7');
        pRect(doorX + 3, carY + carH - 12, 30, 3, '#E29A3C'); // door threshold hazard strip
      }

      // Front bright twin locomotive lamps & rear red tail lamps
      pRect(tx + 4 * (carW + 6) - 3, carY + 21, 9, 12, '#FEF3C7');
      pRect(tx + 4 * (carW + 6) - 3, carY + 33, 6, 6, '#F59E0B');
      pRect(tx - 3, carY + 21, 6, 12, '#DC2626');
    }

    // Catwalk & subterranean retaining wall behind street
    pRect(0, catwalkY, w, groundY - catwalkY, '#201d28');
    pRect(0, catwalkY, w, 6, '#474354');
    pRect(0, catwalkY + 6, w, 6, '#141013');
    pRect(0, catwalkY - 15, w, 3, '#141013');
    pRect(0, catwalkY - 12, w, 3, '#3b3747');

    const railStep = 48;
    const railOff = snap(-(camX * 0.42) % railStep, 3);
    for (let rx = railOff - railStep; rx < w + railStep; rx += railStep) {
      pRect(rx, catwalkY - 15, 3, 15, '#141013');
    }

    const lampStep = 342;
    const lampOff = snap(-(camX * 0.42) % lampStep, 3);
    for (let lx = lampOff - lampStep; lx < w + lampStep; lx += lampStep) {
      pRect(lx, catwalkY - 48, 6, 48, '#141013');
      pRect(lx + 3, catwalkY - 45, 3, 45, '#3b3747');
      pRect(lx + 3, catwalkY - 48, 21, 6, '#141013');
      pRect(lx + 15, catwalkY - 42, 9, 6, '#f5b041');
      pRect(lx + 9, catwalkY - 36, 21, 36, 'rgba(245, 176, 65, 0.08)');
      drawVineCluster(lx + 90, catwalkY + 6);
      drawVineCluster(lx + 216, catwalkY + 6);
    }

    for (const s of silhouettes) {
      const sx = snap(s.x - camX * 0.42, 3);
      if (sx < -36 || sx > w + 36) continue;
      const stepBob = Math.sin(elapsed * 5 + s.phase) > 0 ? 3 : 0;
      pRect(sx - 6, catwalkY - s.height + stepBob, 12, s.height - 9, '#0d0b12');
      pRect(sx - 3, catwalkY - s.height - 9 + stepBob, 9, 9, '#0d0b12');
      if (s.hasBag) {
        pRect(sx + 6, catwalkY - s.height + 6 + stepBob, 6, 9, '#0d0b12');
      }
      pRect(sx - 6, catwalkY - 9, 3, 9, '#0d0b12');
      pRect(sx + 3, catwalkY - 9, 3, 9, '#0d0b12');
    }

    // LAYER 3 (1.0x): Subterranean retaining wall, exhaust fans, pipes, dripping water, storefronts & player
    const wallTop = catwalkY + 12;
    // Horizontal subterranean pipe line along upper retaining wall
    pRect(0, wallTop + 9, w, 9, '#4c2c1f');
    pRect(0, wallTop + 12, w, 3, '#78442f');

    const pillarStep = 408;
    const pillarOff = snap(-camX % pillarStep, 3);
    for (let px = pillarOff - pillarStep; px < w + pillarStep; px += pillarStep) {
      // Concrete structural pilaster
      pRect(px, wallTop, 39, groundY - wallTop, '#2d2a37');
      pRect(px, wallTop, 3, groundY - wallTop, '#141013');
      pRect(px + 36, wallTop, 3, groundY - wallTop, '#141013');
      // Hazard stripe collar on pilaster
      pRect(px + 3, groundY - 42, 33, 6, '#d99326');
      pRect(px + 12, groundY - 42, 6, 6, '#141013');
      pRect(px + 24, groundY - 42, 6, 6, '#141013');

      // Wall sodium strip lamp with living-world power grid fluctuation
      const lampFlicker = Math.sin(elapsed * 1.8 + px * 0.07) > 0.94 ? 0.35 : 1.0;
      pRect(px + 102, wallTop + 18, 36, 6, '#141013');
      pRect(px + 105, wallTop + 21, 30, 3, lampFlicker > 0.5 ? '#f5b041' : '#b45309');
      pRect(px + 99, wallTop + 24, 42, 30, `rgba(245, 176, 65, ${0.06 * lampFlicker})`);

      // Giant Spinning Underground Exhaust Fan on retaining wall above 1-story roofs!
      const fanX = px + 195;
      const fanY = wallTop + 18;
      pRect(fanX, fanY, 54, 48, '#110e17');
      pRect(fanX + 3, fanY + 3, 48, 42, '#282334');
      pRect(fanX + 9, fanY + 9, 36, 30, '#14111c');
      pRect(fanX + 12, fanY + 12, 30, 24, 'rgba(226, 154, 60, 0.14)');
      const fanPhase = Math.floor(elapsed * 9 + px * 0.01) % 2;
      if (fanPhase === 0) {
        pRect(fanX + 24, fanY + 12, 6, 24, '#474259');
        pRect(fanX + 15, fanY + 21, 24, 6, '#474259');
      } else {
        pRect(fanX + 15, fanY + 12, 9, 9, '#474259');
        pRect(fanX + 30, fanY + 27, 9, 9, '#474259');
        pRect(fanX + 30, fanY + 12, 9, 9, '#474259');
        pRect(fanX + 15, fanY + 27, 9, 9, '#474259');
      }
      pRect(fanX + 9, fanY + 18, 36, 3, '#1b1724');
      pRect(fanX + 9, fanY + 27, 36, 3, '#1b1724');

      // Vertical rust drain pipe + pressure gauge
      pRect(px + 300, wallTop, 12, groundY - wallTop, '#141013');
      pRect(px + 303, wallTop, 6, groundY - wallTop, '#783c24');
      pRect(px + 297, wallTop + 36, 18, 12, '#141013');
      pRect(px + 300, wallTop + 39, 12, 6, '#e8d7b6');
    }

    // Dripping subterranean condensation drops
    for (const drop of waterDrops) {
      const dx = snap(drop.x - camX, 3);
      if (dx < -12 || dx > w + 12) continue;
      const span = Math.max(40, groundY - wallTop);
      const dy = snap(wallTop + ((elapsed * drop.speed + drop.yOffset * span) % span), 3);
      pRect(dx, dy, 3, 6, 'rgba(130, 210, 224, 0.55)');
    }

    // Left entrance Distrito 3 plaque & heavy main pipe (plus menu wall plaque at x = 948)
    const plaquePositions = menuMode ? [36, 948] : [36];
    for (const pWorldX of plaquePositions) {
      const plaqueX = snap(pWorldX - camX, 3);
      if (plaqueX > -280 && plaqueX < w + 80) {
        const py = snap(wallTop + 15, 3);
        if (pWorldX === 36) {
          pRect(plaqueX - 24, 0, 21, groundY, '#141013');
          pRect(plaqueX - 21, 0, 15, groundY, '#783c24');
          pRect(plaqueX - 18, 0, 6, groundY, '#9e5230');
        }

        pRect(plaqueX, py, 162, 66, '#141013');
        pRect(plaqueX + 3, py + 3, 156, 60, '#2a2833');
        pRect(plaqueX + 9, py + 9, 144, 30, '#1b1a22');
        ctx.fillStyle = '#ede6da';
        ctx.font = 'bold 16px "Pixelify Sans", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('DISTRITO 3', Math.round(plaqueX + 81), Math.round(py + 29));
        pRect(plaqueX + 18, py + 42, 126, 18, '#d97a1e');
        ctx.fillStyle = '#141013';
        ctx.font = 'bold 11px "Pixelify Sans", monospace';
        ctx.fillText('GALERIA COMERCIAL', Math.round(plaqueX + 81), Math.round(py + 55));
      }
    }

    // Proportional 1-story storefront height (~162-216px) so 88px character looks human-scaled!
    const shopH = snap(Math.max(159, Math.round(h * 0.30)), 3);

    // Draw open Plaza zones (Central Workers Plaza & East Station Plaza)
    for (const plaza of PLAZA_ZONES) {
      drawPlazaZone(plaza, camX, w, groundY, wallTop);
    }

    // Draw suspended hydroponic vegetable racks above the street & plazas
    for (const rack of SUSPENDED_PLANTERS) {
      drawSuspendedPlanterRack(rack, camX, w, catwalkY);
    }

    // Overhead sagging electrical & intranet cables strung between different commercial facades (behind storefronts/signs)
    const facadePoints = [];
    const cableAnchorY = groundY - shopH - 6;
    for (let bIdx = 0; bIdx < DECORATIVE_BUILDINGS.length; bIdx++) {
      const b = DECORATIVE_BUILDINGS[bIdx];
      const sx = snap(b.x - camX, 3);
      const idTag = `dec_${bIdx}`;
      facadePoints.push({ bIdx: idTag, x: sx + Math.floor(b.width * 0.15), y: cableAnchorY, worldX: b.x });
      facadePoints.push({ bIdx: idTag, x: sx + Math.floor(b.width * 0.85), y: cableAnchorY, worldX: b.x + b.width });
    }
    for (const loc of STREET_LOCATIONS) {
      if (loc.id === 'estatua_trabalhadores' || loc.id === 'mural_rede') continue;
      const sx = snap(loc.x - camX, 3);
      const idTag = `loc_${loc.id}`;
      facadePoints.push({ bIdx: idTag, x: sx + Math.floor(loc.width * 0.12), y: cableAnchorY, worldX: loc.x });
      facadePoints.push({ bIdx: idTag, x: sx + Math.floor(loc.width * 0.88), y: cableAnchorY, worldX: loc.x + loc.width });
    }
    facadePoints.sort((a, b) => a.worldX - b.worldX);
    for (let i = 0; i < facadePoints.length - 1; i++) {
      const p1 = facadePoints[i];
      const p2 = facadePoints[i + 1];
      if (p1.bIdx === p2.bIdx) continue;
      const dist = p2.worldX - p1.worldX;
      if (dist > 15 && dist < 750) {
        if ((p1.x > -150 && p1.x < w + 150) || (p2.x > -150 && p2.x < w + 150)) {
          drawSaggingCable(p1.x, p1.y, p2.x, p2.y, 15, '#141013');
          drawSaggingCable(p1.x, p1.y + 6, p2.x, p2.y + 6, 24, '#1e1a24');
        }
      }
    }

    // Draw decorative subterranean buildings (1 to 4 stories)
    for (const b of DECORATIVE_BUILDINGS) {
      drawDecorativeBuilding(b, camX, w, groundY, shopH);
    }

    // Draw all interactive Distrito 3 storefronts, plaza landmarks & dual Elevators
    for (const loc of STREET_LOCATIONS) {
      const sx = snap(loc.x - camX, 3);
      if (sx + loc.width < -90 || sx > w + 90) continue;

      const isNear = nearbyLocationId === loc.id;
      const blink = Math.sin(elapsed * 4 + loc.x * 0.02) > -0.94 ? 1 : 0.7;

      // Custom open-air Plaza Landmarks (Workers Monument & Local Network Terminal)
      if (loc.id === 'estatua_trabalhadores') {
        if (monumentPngReady) {
          const monSize = 196;
          const monX = Math.round(sx + (loc.width - monSize) / 2);
          const monY = Math.round(groundY - monSize + 4); // aligns bottom stone step cleanly onto groundY

          // Warm memorial uplight & brazier fire glow halos
          const firePulse = (0.14 + Math.sin(elapsed * 7.5) * 0.04).toFixed(2);
          pRect(monX + 42, monY + 36, monSize - 84, 108, 'rgba(245, 176, 65, 0.06)');
          pRect(monX + 14, monY + 122, 34, 28, `rgba(249, 115, 22, ${firePulse})`);
          pRect(monX + monSize - 48, monY + 122, 34, 28, `rgba(249, 115, 22, ${firePulse})`);

          ctx.save();
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(monumentPng, monX, monY, monSize, monSize);
          ctx.restore();
          ctx.imageSmoothingEnabled = false;
          pRect(monX + 10, groundY, monSize - 20, 4, 'rgba(10, 8, 14, 0.5)');

          if (isNear) {
            const badgeX = snap(sx + Math.floor(loc.width / 2) - 66, 3);
            const badgeY = monY - 22;
            pRect(badgeX - 3, badgeY - 3, 132, 27, '#141013');
            pRect(badgeX, badgeY, 126, 21, '#1b1822');
            pRect(badgeX, badgeY, 126, 3, loc.color);
            ctx.fillStyle = '#fef3c7';
            ctx.font = 'bold 13px "Pixelify Sans", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('[E] INSPECIONAR', Math.round(sx + loc.width / 2), Math.round(badgeY + 15));
          }
          continue;
        }

        const MON_SCALE = 2;
        const monW = workersMonument.width * MON_SCALE; // 232px
        const monH = workersMonument.height * MON_SCALE; // 184px
        const monX = Math.round(sx + (loc.width - monW) / 2);
        const monY = Math.round(groundY - monH);

        // Warm memorial uplight aura behind the cast-bronze sculptural trio
        pRect(monX + 44, monY + 24, monW - 88, 92, 'rgba(245, 176, 65, 0.06)');
        pRect(monX + 60, monY + 46, monW - 120, 68, 'rgba(254, 240, 138, 0.08)');

        // Blit crisp 2x integer pixel-art Monument (3 bronze pioneers, giant borer gear, carved granite pedestal)
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(workersMonument.canvas, monX, monY, monW, monH);

        // Draped wrought-iron chains linking outer bollards to granite plinth
        drawSaggingCable(monX + 8, monY + 152, monX + 30, monY + 146, 8, '#141013');
        drawSaggingCable(monX + 202, monY + 146, monX + 224, monY + 152, 8, '#141013');

        // Live flickering Eternal Brazier Flames on left & right bronze urns
        const fShiftL = Math.floor(elapsed * 8) % 3;
        const fShiftR = Math.floor(elapsed * 8 + 1.5) % 3;
        const drawBrazierFlame = (bx, by, phase) => {
          pRect(bx - 6, by - 14, 20, 16, 'rgba(245, 158, 11, 0.18)');
          pRect(bx, by - 8 - (phase === 1 ? 2 : 0), 8, 8, '#EA580C');
          pRect(bx + (phase === 0 ? 0 : 2), by - 12 - (phase === 2 ? 2 : 0), 4, 6, '#F97316');
          pRect(bx + 2, by - 6, 4, 6, '#FDE047');
          pRect(bx + 2, by - 4, 2, 2, '#FFFFFF');
        };
        drawBrazierFlame(monX + 17 * MON_SCALE, monY + 48 * MON_SCALE, fShiftL);
        drawBrazierFlame(monX + 95 * MON_SCALE, monY + 48 * MON_SCALE, fShiftR);

        // Pulsing warm glow on the Chief Engineer's Brass Tunnel Lantern
        const lanternAlpha = (0.2 + Math.sin(elapsed * 4.5) * 0.06).toFixed(2);
        pRect(monX + 21 * MON_SCALE, monY + 30 * MON_SCALE, 12 * MON_SCALE, 10 * MON_SCALE, `rgba(254, 240, 138, ${lanternAlpha})`);
        pRect(monX + 26 * MON_SCALE, monY + 34 * MON_SCALE, 4, 4, fShiftL === 0 ? '#FFFBEB' : '#FDE047');

        // Tiny flickering Votive Candle Flames beside the floral tributes on the steps
        pRect(monX + 14 * MON_SCALE, monY + 76 * MON_SCALE + (fShiftL === 2 ? 2 : 0), 4, 4, '#FDE047');
        pRect(monX + 100 * MON_SCALE, monY + 76 * MON_SCALE + (fShiftR === 2 ? 2 : 0), 4, 4, '#FDE047');

        pRect(monX + 6, groundY, monW - 12, 4, 'rgba(10, 8, 14, 0.5)');

        if (isNear) {
          const badgeX = snap(sx + Math.floor(loc.width / 2) - 66, 3);
          const badgeY = monY - 30;
          pRect(badgeX - 3, badgeY - 3, 132, 27, '#141013');
          pRect(badgeX, badgeY, 126, 21, '#1b1822');
          pRect(badgeX, badgeY, 126, 3, loc.color);
          ctx.fillStyle = '#fef3c7';
          ctx.font = 'bold 13px "Pixelify Sans", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('[E] INSPECIONAR', Math.round(sx + loc.width / 2), Math.round(badgeY + 15));
        }
        continue;
      }

      if (loc.id === 'mural_rede') {
        const kx = snap(sx + 24, 3);
        const kw = snap(loc.width - 48, 3);
        const ky = groundY - 138;
        // Sloped corrugated shelter roof + blinking intranet relay mast
        pRect(kx + kw - 21, ky - 27, 6, 24, '#3b4252');
        pRect(kx + kw - 21, ky - 30, 6, 3, Math.sin(elapsed * 5) > 0 ? '#50C8C2' : '#164e63');
        pRect(kx - 9, ky - 9, kw + 18, 9, '#141013');
        pRect(kx - 6, ky - 6, kw + 12, 3, '#475569');
        // Weatherproof subterranean intranet kiosk & cork bulletin board
        pRect(kx - 3, ky, kw + 6, 132, '#141013');
        pRect(kx, ky + 3, kw, 126, '#262b36');
        drawSignPlate(kx + 6, ky + 9, kw - 12, 24, '#50C8C2', 'REDE LOCAL D03', '#9ef2ed', blink);
        // Glowing CRT intranet terminal screen + keyboard shelf on left
        pRect(kx + 9, ky + 42, 54, 42, '#141013');
        pRect(kx + 12, ky + 45, 48, 36, '#0d2629');
        const tickerShift = Math.floor(elapsed * 4) % 2;
        pRect(kx + 15, ky + 51, 36, 3, '#50C8C2');
        pRect(kx + 15, ky + 57, tickerShift ? 30 : 42, 3, '#9ef2ed');
        pRect(kx + 15, ky + 63, 27, 3, '#f2b238');
        pRect(kx + 15, ky + 69, 39, 3, '#4ade80');
        pRect(kx + 9, ky + 84, 54, 6, '#475569');
        // Corkboard with pinned colorful paper bulletins on right
        pRect(kx + 69, ky + 42, kw - 78, 54, '#141013');
        pRect(kx + 72, ky + 45, kw - 84, 48, '#5c3d24');
        pRect(kx + 75, ky + 48, 21, 15, '#ede6da');
        pRect(kx + 84, ky + 48, 3, 3, '#dc2626');
        pRect(kx + 102, ky + 51, 21, 18, '#fde68a');
        pRect(kx + 111, ky + 51, 3, 3, '#2563eb');
        pRect(kx + 78, ky + 69, 24, 18, '#bbf7d0');
        pRect(kx + 108, ky + 72, 18, 15, '#fca5a5');

        if (isNear) {
          const badgeX = snap(sx + Math.floor(loc.width / 2) - 54, 3);
          const badgeY = ky - 39;
          pRect(badgeX - 3, badgeY - 3, 108, 27, '#141013');
          pRect(badgeX, badgeY, 102, 21, '#1b1822');
          pRect(badgeX, badgeY, 102, 3, loc.color);
          ctx.fillStyle = '#fef3c7';
          ctx.font = 'bold 13px "Pixelify Sans", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('[E] LER REDE', Math.round(sx + loc.width / 2), Math.round(badgeY + 15));
        }
        continue;
      }

      const shopY = groundY - shopH;
      const signLabel = loc.id === 'sua_loja' ? customShopSign.slice(0, 28) : loc.sign;

      // Exterior facade frame + subtle 3px masonry courses & corner pilasters for ALL interactive storefronts
      const facadeWallColor =
        loc.id === 'sua_loja'
          ? '#2e2938'
          : loc.id === 'servico_publico'
            ? '#232b36'
            : loc.id === 'bar'
              ? '#2e2126'
              : loc.id === 'estacao_trem'
                ? '#1f2836'
                : '#2b2833';
      drawMasonryShell(sx, shopY, loc.width, shopH, facadeWallColor, '#3e3a4a', '#211e29');

      // Custom rooftop architectural crowns per establishment!
      if (loc.id === 'servico_publico') {
        // Brutalist civic parapet + armored battery busbars for independent City Vault power
        pRect(sx + 18, shopY - 21, loc.width - 36, 18, '#141013');
        pRect(sx + 21, shopY - 18, loc.width - 42, 12, '#283542');
        pRect(sx + Math.floor(loc.width / 2) - 18, shopY - 15, 36, 6, '#50C8C2');
        pRect(sx + loc.width - 45, wallTop, 12, shopY - 21 - wallTop, '#141013');
        pRect(sx + loc.width - 42, wallTop, 6, shopY - 21 - wallTop, '#0891b2');
      } else if (loc.id === 'ferro_velho') {
        // Rusted scrapyard steel girder & pulley wheel on roof
        pRect(sx + 15, shopY - 18, 96, 15, '#141013');
        pRect(sx + 18, shopY - 15, 90, 9, '#5c361c');
        pRect(sx + 135, shopY - 24, 21, 21, '#141013');
        pRect(sx + 138, shopY - 21, 15, 15, '#78350f');
      } else if (loc.id === 'barracas_comida') {
        // Twin galvanized grill chimneys puffing warm steam
        pRect(sx + 36, shopY - 27, 18, 24, '#141013');
        pRect(sx + 39, shopY - 24, 12, 21, '#475569');
        pRect(sx + 33, shopY - 30, 24, 6, '#141013');
      } else if (loc.id === 'oficina') {
        // Rooftop exhaust louver & pixel wrench crest
        pRect(sx + 24, shopY - 21, 54, 18, '#141013');
        pRect(sx + 27, shopY - 18, 48, 12, '#3b3747');
        pRect(sx + loc.width - 66, shopY - 18, 42, 15, '#141013');
        pRect(sx + loc.width - 60, shopY - 12, 30, 3, '#f29544');
      } else if (loc.id === 'bar') {
        // Neon pixel mug sign on tavern parapet
        const mugX = snap(sx + Math.floor(loc.width / 2) - 12, 3);
        pRect(mugX, shopY - 27, 24, 24, '#141013');
        pRect(mugX + 3, shopY - 18, 15, 12, '#f59e0b');
        pRect(mugX + 3, shopY - 24, 15, 6, '#fef3c7'); // foam
        pRect(mugX + 18, shopY - 15, 3, 9, '#f59e0b'); // handle
      } else if (loc.id === 'doca') {
        // Cargo crane boom & hazard counterweight on dock roof
        pRect(sx + 18, shopY - 24, 108, 18, '#141013');
        pRect(sx + 21, shopY - 21, 102, 6, '#d99326');
        pRect(sx + 21, shopY - 12, 45, 6, '#27404f');
      } else if (loc.id === 'estacao_trem') {
        // Illuminated subterranean Metro Line 01 crown ("[M]")
        const mCrestX = snap(sx + Math.floor(loc.width / 2) - 36, 3);
        pRect(mCrestX, shopY - 24, 72, 21, '#141013');
        pRect(mCrestX + 3, shopY - 21, 66, 15, '#0f292e');
        pRect(mCrestX + 9, shopY - 18, 54, 9, '#50C8C2');
        pRect(mCrestX + 15, shopY - 15, 42, 3, '#0f292e');
      } else if (loc.id === 'arena_boxe') {
        // Neon pixel crossed boxing gloves crest on Arena Undermarket parapet
        const gloveX = snap(sx + Math.floor(loc.width / 2) - 27, 3);
        pRect(gloveX, shopY - 27, 54, 24, '#141013');
        pRect(gloveX + 3, shopY - 24, 48, 18, '#281822');
        pRect(gloveX + 9, shopY - 21, 15, 12, '#DC2626');
        pRect(gloveX + 12, shopY - 18, 9, 6, '#ef4444');
        pRect(gloveX + 30, shopY - 21, 15, 12, '#E29A3C');
        pRect(gloveX + 33, shopY - 18, 9, 6, '#FEF3C7');
      }

      if (loc.id === 'sua_loja') {
        // Textured wall courses & riveted side corner pillars (strict 3px grid)
        for (let wy = shopY + 18; wy < groundY; wy += 18) {
          pRect(sx, wy, loc.width, 3, '#221e2b');
        }
        pRect(sx, shopY, 9, shopH, '#383345');
        pRect(sx + loc.width - 9, shopY, 9, shopH, '#383345');
        for (let py = shopY + 12; py < groundY - 12; py += 24) {
          pRect(sx + 3, py, 3, 3, '#635d73');
          pRect(sx + loc.width - 6, py, 3, 3, '#635d73');
        }

        // Exclusive architectural mezzanine / parapet crown above Sua Loja (shopY - 27 to shopY)
        pRect(sx - 3, shopY - 27, loc.width + 6, 27, '#141013');
        pRect(sx, shopY - 24, loc.width, 24, '#241f2c');
        pRect(sx - 6, shopY - 30, loc.width + 12, 6, '#141013');
        pRect(sx - 3, shopY - 27, loc.width + 6, 3, '#4b4557');
        for (let rx = sx + 6; rx < sx + loc.width - 6; rx += 24) {
          pRect(rx, shopY - 27, 3, 3, '#767085');
        }

        // Animated mechanical exhaust fan on left of parapet
        pRect(sx + 18, shopY - 21, 30, 18, '#141013');
        pRect(sx + 21, shopY - 18, 24, 12, '#1b1724');
        const exPhase = Math.floor(elapsed * 8) % 2;
        if (exPhase === 0) {
          pRect(sx + 30, shopY - 18, 6, 12, '#585266');
          pRect(sx + 24, shopY - 15, 18, 6, '#585266');
        } else {
          pRect(sx + 24, shopY - 18, 6, 6, '#585266');
          pRect(sx + 36, shopY - 12, 6, 6, '#585266');
          pRect(sx + 36, shopY - 18, 6, 6, '#585266');
          pRect(sx + 24, shopY - 12, 6, 6, '#585266');
        }

        // Copper pipes rising into the upper cavern shadow on right
        const pipeTop = Math.max(wallTop, shopY - 60);
        pRect(sx + loc.width - 54, pipeTop, 9, shopY - 27 - pipeTop, '#141013');
        pRect(sx + loc.width - 51, pipeTop, 3, shopY - 27 - pipeTop, '#b45309');
        pRect(sx + loc.width - 36, pipeTop + 9, 9, shopY - 27 - (pipeTop + 9), '#141013');
        pRect(sx + loc.width - 33, pipeTop + 9, 3, shopY - 27 - (pipeTop + 9), '#d97706');
        pRect(sx + loc.width - 57, shopY - 24, 15, 6, '#5c361c');
        pRect(sx + loc.width - 39, shopY - 24, 15, 6, '#5c361c');

        // Central crest plate "07" flanked by amber pilot lamps
        const crestX = snap(sx + Math.floor(loc.width / 2) - 24, 3);
        pRect(crestX, shopY - 24, 48, 21, '#141013');
        pRect(crestX + 3, shopY - 21, 42, 15, '#2d2536');
        pRect(crestX + 6, shopY - 18, 36, 9, '#1a1721');
        // Pixel "07" in 3px blocks
        pRect(crestX + 12, shopY - 18, 9, 3, '#f5b041');
        pRect(crestX + 12, shopY - 12, 9, 3, '#f5b041');
        pRect(crestX + 12, shopY - 18, 3, 9, '#f5b041');
        pRect(crestX + 18, shopY - 18, 3, 9, '#f5b041');
        pRect(crestX + 24, shopY - 18, 9, 3, '#f5b041');
        pRect(crestX + 30, shopY - 15, 3, 3, '#f5b041');
        pRect(crestX + 27, shopY - 12, 3, 3, '#f5b041');
        // Amber pilot lights
        const pilotBlink = Math.sin(elapsed * 3) > -0.6 ? '#f5b041' : '#78350f';
        pRect(crestX - 9, shopY - 15, 6, 6, '#141013');
        pRect(crestX - 6, shopY - 12, 3, 3, pilotBlink);
        pRect(crestX + 51, shopY - 15, 6, 6, '#141013');
        pRect(crestX + 51, shopY - 12, 3, 3, pilotBlink);

        // Illuminated vertical street-side totem / banner on left facade edge
        pRect(sx - 6, shopY + 18, 6, 3, '#141013');
        pRect(sx - 6, shopY + 51, 6, 3, '#141013');
        pRect(sx - 12, shopY + 12, 12, 48, '#141013');
        pRect(sx - 9, shopY + 15, 6, 42, '#241b29');
        pRect(sx - 9, shopY + 18, 3, 18, blink > 0.8 ? '#f05d4e' : '#991b1b');
        pRect(sx - 9, shopY + 39, 3, 15, '#f5b041');
      }

      // Location-specific awning color (drawn before sign plate so riveted tag plate overlaps awning rim cleanly)
      const awningC1 =
        loc.id === 'servico_publico' || loc.id === 'doca' || loc.id === 'estacao_trem'
          ? '#245257'
          : loc.id === 'lixao'
            ? '#3b5724'
            : loc.id === 'barracas_comida'
              ? '#9c431f'
              : loc.id === 'bar'
                ? '#6b2c1a'
                : '#8f2d28';
      const awningC2 =
        loc.id === 'servico_publico' || loc.id === 'doca' || loc.id === 'estacao_trem'
          ? '#17363a'
          : loc.id === 'lixao'
            ? '#253816'
            : loc.id === 'barracas_comida'
              ? '#5c2610'
              : loc.id === 'bar'
                ? '#451a0f'
                : '#661c18';
      drawAwning(sx, shopY + 36, loc.width, awningC1, awningC2);

      // Enhanced dual-line sign plate with sector tag and gooseneck lamps
      drawSignPlate(sx + 9, shopY + 6, loc.width - 18, 27, loc.color, signLabel, loc.color, blink, loc.tag);

      // Brazilian commercial street infrastructure: drain downspout, electric meter & lambe-lambe posters on pillars
      drawDrainPipe(sx + 3, shopY + 33, groundY);
      drawElectricMeter(sx + loc.width - 15, shopY + 45, groundY);
      drawLambeLambe(sx + loc.width - 18, groundY - 33, 15, 21, '#ede5d1', '#991b1b', loc.id.charCodeAt(0) % 2);

      const bayX = sx + 12;
      const bayW = loc.width - 24;
      const bayY = shopY + 51;
      const bayH = groundY - bayY;
      pRect(bayX - 3, bayY - 3, bayW + 6, bayH + 3, '#141013');

      if (loc.id === 'barracas_comida') {
        pRect(bayX, bayY, bayW, bayH, '#1a1319');
        // Left stall: Grilled Chicken Skewers, Greens & Protein Bars
        pRect(bayX + 6, bayY + 9, 96, bayH - 9, '#3d261a');
        pRect(bayX + 12, bayY + 15, 84, 21, '#141013');
        pRect(bayX + 15, bayY + 18, 24, 6, '#f2b238');
        pRect(bayX + 42, bayY + 18, 24, 6, '#7cc447');
        pRect(bayX + 69, bayY + 18, 24, 6, '#50C8C2');
        // Glowing red charcoal grill with sizzling skewers + tiled apron
        pRect(bayX + 15, bayY + 42, 36, 9, '#dc2626');
        pRect(bayX + 21, bayY + 45, 24, 3, '#fef08a');
        pRect(bayX + 57, bayY + 42, 33, 9, '#ea580c');
        pRect(bayX + 6, bayY + 51, 96, 6, '#94a3b8');
        pRect(bayX + 6, bayY + 57, 96, bayH - 57, '#7c2d12');
        for (let tx = bayX + 12; tx < bayX + 96; tx += 15) {
          pRect(tx, bayY + 63, 9, 6, '#b45309');
        }
        // Right stall: Lago Verde Fresh Fish on Crushed Ice + Hanging Brass Scale
        const fishStallX = bayX + 111;
        const fishStallW = bayW - 117;
        pRect(fishStallX, bayY + 9, fishStallW, bayH - 9, '#162830');
        pRect(fishStallX + 6, bayY + 15, fishStallW - 12, 18, '#0891b2');
        pRect(fishStallX + 12, bayY + 21, 30, 6, '#0f172a');
        // Hanging brass fish scale
        pRect(fishStallX + fishStallW - 24, bayY + 15, 3, 12, '#141013');
        pRect(fishStallX + fishStallW - 27, bayY + 27, 9, 6, '#f5b041');
        // Crushed ice bed with detailed silver/cyan 3px pixel fish
        pRect(fishStallX + 6, bayY + 48, fishStallW - 12, 9, '#cbd5e1');
        pRect(fishStallX + 12, bayY + 42, 18, 6, '#38bdf8');
        pRect(fishStallX + 30, bayY + 42, 3, 3, '#0284c7');
        pRect(fishStallX + 42, bayY + 42, 18, 6, '#94a3b8');
        pRect(fishStallX + 60, bayY + 42, 3, 3, '#475569');
        pRect(fishStallX + 6, bayY + 57, fishStallW - 12, bayH - 57, '#155e75');
        // String of warm 3px market light bulbs under awning
        for (let bx = bayX + 12; bx < bayX + bayW - 12; bx += 24) {
          pRect(bx, bayY + 3, 3, 3, '#141013');
          pRect(bx, bayY + 6, 3, 6, '#fef08a');
        }
        if (!drawCafeTableWithSteam(bayX + 54, groundY)) {
          drawStool(bayX + 24, groundY);
          drawStool(bayX + 66, groundY);
        }
        drawStool(bayX + 144, groundY);
      } else if (loc.id === 'lixao') {
        pRect(bayX, bayY, bayW, bayH, '#100d15');
        // Top hazard chevron gate lintel (strict 3px grid)
        pRect(bayX + 3, bayY + 3, bayW - 6, 9, '#ca8a04');
        for (let hx = bayX + 9; hx < bayX + bayW - 9; hx += 18) {
          pRect(hx, bayY + 3, 9, 9, '#141013');
        }
        // Cross-barred steel security gate & layered scrap mounds behind it
        pRect(bayX + 9, bayY + bayH - 36, 90, 36, '#34313d');
        pRect(bayX + 24, bayY + bayH - 45, 24, 12, '#78350f');
        pRect(bayX + 66, bayY + bayH - 54, 84, 54, '#24212b');
        pRect(bayX + 84, bayY + bayH - 63, 36, 12, '#475569');
        for (let gx = bayX + 12; gx < bayX + bayW - 12; gx += 18) {
          pRect(gx, bayY + 12, 3, bayH - 12, '#3b3747');
        }
        pRect(bayX + 6, bayY + 42, bayW - 12, 3, '#3b3747');
        drawOilDrum(bayX + bayW - 39, groundY - 27, '#3f5727', '#7cc447');
        drawOilDrum(bayX + bayW - 60, groundY - 27, '#4c382c', '#f59e0b');
        // Twin alternating hazard beacons above gate
        const hazPhase = Math.sin(elapsed * 6) > 0;
        pRect(bayX + snap(Math.floor(bayW / 2) - 18, 3), bayY - 3, 9, 9, hazPhase ? '#f2b238' : '#783c24');
        pRect(bayX + snap(Math.floor(bayW / 2) + 9, 3), bayY - 3, 9, 9, !hazPhase ? '#f2b238' : '#783c24');
      } else if (loc.id === 'sua_loja') {
        pRect(bayX, bayY, bayW, bayH, '#16131c');

        // Retracted roller shutter coil box at top of bay (strict 3px grid)
        drawRollerDoor(bayX + 3, bayY, bayW - 6, bayH, 0.94, 0.2);

        // Left side: Heavy workshop wood door (57px wide, strict 3px grid)
        const doorX = bayX + 6;
        const doorW = 57;
        const doorY = bayY + 12;
        const doorH = bayH - 12;
        // Stone threshold at base
        pRect(doorX - 3, groundY - 6, doorW + 6, 6, '#4f4859');
        pRect(doorX, groundY - 6, doorW, 3, '#6e6a7c');
        // Outer frame & heavy wood door slabs
        pRect(doorX, doorY, doorW, doorH - 6, '#141013');
        pRect(doorX + 3, doorY + 3, doorW - 6, doorH - 9, '#4a2e1f');
        pRect(doorX + 6, doorY + 6, doorW - 12, 3, '#63402c');
        // Lower recessed wood panel
        pRect(doorX + 9, doorY + 57, doorW - 18, 27, '#331e14');
        pRect(doorX + 12, doorY + 60, doorW - 24, 3, '#63402c');
        pRect(doorX + 12, doorY + 81, doorW - 24, 3, '#24140d');
        // Warm illuminated upper window with 3px iron security bars & diagonal glass shine
        pRect(doorX + 9, doorY + 9, 36, 24, '#141013');
        pRect(doorX + 12, doorY + 12, 30, 18, '#e59c45');
        pRect(doorX + 15, doorY + 15, 24, 12, '#f5b041');
        pRect(doorX + 15, doorY + 12, 6, 3, '#fde68a');
        pRect(doorX + 12, doorY + 15, 3, 6, '#fde68a');
        pRect(doorX + 21, doorY + 12, 3, 18, '#141013');
        pRect(doorX + 30, doorY + 12, 3, 18, '#141013');
        pRect(doorX + 12, doorY + 21, 30, 3, '#141013');
        // Pixel "ABERTO" illuminated plaque (strict 3px grid, no blurry small font)
        pRect(doorX + 12, doorY + 39, 30, 12, '#141013');
        pRect(doorX + 15, doorY + 42, 24, 6, '#14532d');
        pRect(doorX + 18, doorY + 42, 3, 3, '#4ade80');
        pRect(doorX + 24, doorY + 42, 9, 3, '#4ade80');
        pRect(doorX + 21, doorY + 45, 3, 3, '#4ade80');
        pRect(doorX + 30, doorY + 45, 6, 3, '#4ade80');
        // Brass door handle (3px grid)
        pRect(doorX + 48, doorY + 45, 3, 12, '#f59e0b');
        pRect(doorX + 45, doorY + 48, 6, 3, '#fde68a');

        // Right side: Panoramic showcase window with layered workshop interior (strict 3px grid)
        const winX = bayX + 69;
        const winW = bayW - 75;
        const winY = bayY + 12;
        const winH = bayH - 18;
        pRect(winX - 3, winY - 3, winW + 6, winH + 6, '#141013');
        pRect(winX, winY, winW, winH, '#1d1826');
        // Protruding 6px iron window sill at base
        pRect(winX - 3, winY + winH, winW + 6, 6, '#25222e');
        pRect(winX, winY + winH, winW, 3, '#4a4754');

        // Interior wall panels
        for (let wx = winX + 18; wx < winX + winW - 9; wx += 24) {
          pRect(wx, winY, 3, winH, '#251f30');
        }
        // Tool pegboard on upper-right back wall with hanging wrench/pliers silhouettes
        const pegX = winX + 96;
        const pegY = winY + 15;
        pRect(pegX, pegY, 48, 30, '#141013');
        pRect(pegX + 3, pegY + 3, 42, 24, '#32293d');
        pRect(pegX + 9, pegY + 6, 3, 18, '#94a3b8');
        pRect(pegX + 6, pegY + 6, 9, 3, '#cbd5e1');
        pRect(pegX + 21, pegY + 6, 3, 15, '#94a3b8');
        pRect(pegX + 18, pegY + 18, 9, 3, '#f97316');
        pRect(pegX + 33, pegY + 9, 3, 15, '#94a3b8');
        pRect(pegX + 30, pegY + 9, 9, 3, '#e2e8f0');

        // Hanging brass pendant lamp inside window ceiling
        pRect(winX + 45, winY, 3, 6, '#141013');
        pRect(winX + 39, winY + 6, 15, 3, '#f5b041');
        pRect(winX + 42, winY + 9, 9, 3, '#fef08a');
        ctx.save();
        ctx.fillStyle = '#fef08a';
        ctx.globalAlpha = 0.06;
        pRect(winX + 15, winY + 12, 69, 24, '#fef08a');
        pRect(winX + 6, winY + 36, 87, 36, '#fef08a');
        ctx.restore();

        // Interior counter desk on bottom-right supporting the CRT PC monitor
        const deskX = winX + 93;
        const deskW = 57;
        const deskY = winY + winH - 27;
        pRect(deskX, deskY, deskW, 27, '#141013');
        pRect(deskX + 3, deskY, deskW - 3, 6, '#5c3a27');
        pRect(deskX + 3, deskY + 6, deskW - 3, 21, '#3d261a');
        pRect(deskX + 9, deskY + 12, 42, 3, '#2a1810');
        // CRT Monitor resting directly on counter desk
        const crtX = deskX + 15;
        const crtY = deskY - 21;
        pRect(crtX, crtY, 27, 21, '#141013');
        pRect(crtX + 3, crtY + 3, 21, 15, '#0f291e');
        const crtFlicker = Math.sin(elapsed * 12) > 0 ? '#4ade80' : '#22c55e';
        pRect(crtX + 6, crtY + 6, 15, 3, crtFlicker);
        pRect(crtX + 6, crtY + 12, 9, 3, crtFlicker);
        pRect(crtX + 21, crtY + 15, 3, 3, Math.sin(elapsed * 6) > 0 ? '#f59e0b' : '#78350f');

        // Two full mahogany display shelves on left & center with iron brackets + 3px pixel items
        const shelfW = 81;
        const shelf1Y = winY + 27;
        const shelf2Y = winY + 57;
        pRect(winX + 6, shelf1Y, shelfW, 3, '#78350f');
        pRect(winX + 6, shelf1Y + 3, 6, 6, '#3f3b4d');
        pRect(winX + 6 + shelfW - 6, shelf1Y + 3, 6, 6, '#3f3b4d');
        pRect(winX + 6, shelf2Y, shelfW, 3, '#78350f');
        pRect(winX + 6, shelf2Y + 3, 6, 6, '#3f3b4d');
        pRect(winX + 6 + shelfW - 6, shelf2Y + 3, 6, 6, '#3f3b4d');

        // Shelf 1 items: Valve Radio (18x12), Lit Tube Amp (15x12), Brass Gauge (12x12)
        pRect(winX + 9, shelf1Y - 12, 18, 12, '#78350f');
        pRect(winX + 12, shelf1Y - 9, 9, 6, '#e8d7b6');
        pRect(winX + 24, shelf1Y - 18, 3, 6, '#9ca3af');
        pRect(winX + 33, shelf1Y - 6, 15, 6, '#27272a');
        pRect(winX + 36, shelf1Y - 12, 3, 6, '#f97316');
        pRect(winX + 42, shelf1Y - 12, 3, 6, '#fef08a');
        pRect(winX + 54, shelf1Y - 12, 12, 12, '#d97706');
        pRect(winX + 57, shelf1Y - 9, 6, 6, '#fef3c7');
        pRect(winX + 60, shelf1Y - 9, 3, 3, '#dc2626');

        // Shelf 2 items: Analog Oscilloscope (18x12), Circuit Board (15x9), Military Battery (15x12)
        pRect(winX + 9, shelf2Y - 12, 18, 12, '#334155');
        pRect(winX + 12, shelf2Y - 9, 9, 6, '#064e3b');
        pRect(winX + 15, shelf2Y - 6, 6, 3, '#4ade80');
        pRect(winX + 33, shelf2Y - 9, 15, 9, '#166534');
        pRect(winX + 36, shelf2Y - 6, 3, 3, '#fbbf24');
        pRect(winX + 42, shelf2Y - 6, 3, 3, '#f59e0b');
        pRect(winX + 54, shelf2Y - 12, 15, 12, '#991b1b');
        pRect(winX + 54, shelf2Y - 15, 3, 3, '#fbbf24');
        pRect(winX + 66, shelf2Y - 15, 3, 3, '#fbbf24');
        pRect(winX + 57, shelf2Y - 9, 9, 3, '#dc2626');

        // Crisp 3x3 stepped diagonal glass reflection highlights
        pRect(winX + 3, winY + 3, 9, 3, 'rgba(226, 232, 240, 0.16)');
        pRect(winX + 3, winY + 6, 6, 3, 'rgba(226, 232, 240, 0.16)');
        pRect(winX + 3, winY + 9, 3, 3, 'rgba(226, 232, 240, 0.16)');
        pRect(winX + winW - 12, winY + winH - 6, 9, 3, 'rgba(226, 232, 240, 0.16)');
        pRect(winX + winW - 9, winY + winH - 9, 6, 3, 'rgba(226, 232, 240, 0.16)');

        // Red metal toolbox resting on the sidewalk beside door (strict 3px grid)
        pRect(bayX - 18, groundY - 15, 15, 15, '#141013');
        pRect(bayX - 15, groundY - 12, 9, 12, '#991b1b');
        pRect(bayX - 12, groundY - 18, 6, 3, '#141013');
        pRect(bayX - 15, groundY - 9, 9, 3, '#450a0a');
      } else if (loc.id === 'ferro_velho') {
        pRect(bayX, bayY, bayW, bayH, '#17141d');
        // Overhead rusty steel I-beam gantry crane + pulley trolley (strict 3px grid)
        pRect(bayX + 6, bayY + 6, bayW - 12, 12, '#4c382c');
        pRect(bayX + 9, bayY + 9, bayW - 18, 3, '#9a3412');
        pRect(bayX + 36, bayY + 6, 21, 15, '#141013');
        pRect(bayX + 39, bayY + 9, 15, 9, '#64748b');
        // Steel hoist chain descending + heavy hook lifting salvaged chassis block
        for (let chY = bayY + 21; chY < bayY + 51; chY += 6) {
          pRect(bayX + 45, chY, 3, 3, '#94a3b8');
        }
        pRect(bayX + 42, bayY + 51, 9, 6, '#cbd5e1');
        pRect(bayX + 33, bayY + 57, 27, 18, '#334155');
        pRect(bayX + 36, bayY + 60, 21, 6, '#f59e0b');
        // Layered scrap piles: rusted tunnel-borer gears, copper coils & monitor shells
        pRect(bayX + 69, bayY + bayH - 45, 87, 45, '#342c38');
        pRect(bayX + 87, bayY + bayH - 60, 48, 21, '#5e493c');
        // Giant rusted gear teeth (strict 3px grid)
        pRect(bayX + 78, bayY + bayH - 39, 18, 18, '#78350f');
        pRect(bayX + 84, bayY + bayH - 45, 6, 6, '#9a3412');
        pRect(bayX + 84, bayY + bayH - 33, 6, 6, '#17141d');
        // Salvage bins on left
        pRect(bayX + 9, groundY - 24, 24, 24, '#451a03');
        pRect(bayX + 12, groundY - 30, 6, 6, '#b45309');
        pRect(bayX + 21, groundY - 27, 6, 3, '#50C8C2');
        // Stepped pixel arc-welding flash & flying 3x3 sparks inside bay
        const weldFlash = Math.sin(elapsed * 14) > 0.72;
        pRect(bayX + 162, bayY + 24, 33, 21, weldFlash ? '#fef08a' : '#ea580c');
        if (weldFlash) {
          pRect(bayX + 135, bayY + 12, 69, 48, 'rgba(254, 240, 138, 0.18)');
          pRect(bayX + 153, bayY + 15, 3, 3, '#ffffff');
          pRect(bayX + 195, bayY + 39, 3, 3, '#fde047');
        }
      } else if (loc.id === 'oficina') {
        pRect(bayX, bayY, bayW, bayH, '#16131c');
        // Half-open corrugated garage shutter door (strict 3px grid)
        drawRollerDoor(bayX + 3, bayY, bayW - 6, bayH, 0.62, 0.35);
        // Illuminated workbench with red bench vise + hanging task lamp
        pRect(bayX + 15, bayY + 60, 96, bayH - 60, '#2e2524');
        pRect(bayX + 15, bayY + 57, 96, 6, '#78350f');
        pRect(bayX + 21, bayY + 48, 12, 9, '#dc2626'); // bench vise
        pRect(bayX + 57, bayY + 36, 18, 6, '#f5b041');
        pRect(bayX + 60, bayY + 42, 12, 3, '#fef08a');
        pRect(bayX + 39, bayY + 45, 54, 15, 'rgba(254, 240, 138, 0.10)');
        // Pegboard with crisp 3px pixel tool silhouettes (wrenches, hammer, saw)
        pRect(bayX + 117, bayY + 36, 51, 30, '#252130');
        pRect(bayX + 123, bayY + 39, 3, 18, '#94a3b8');
        pRect(bayX + 120, bayY + 39, 9, 3, '#cbd5e1');
        pRect(bayX + 135, bayY + 42, 3, 15, '#94a3b8');
        pRect(bayX + 132, bayY + 54, 9, 3, '#f97316');
        pRect(bayX + 150, bayY + 39, 9, 12, '#cbd5e1');
        pRect(bayX + 153, bayY + 51, 3, 9, '#78350f');
        // Industrial red air compressor tank with 3px pressure gauge & coiled hose outside
        drawOilDrum(bayX + bayW - 33, groundY - 27, '#991b1b', '#e29a3c');
        pRect(bayX + bayW - 27, groundY - 33, 6, 6, '#fef3c7');
        pRect(bayX + bayW - 24, groundY - 33, 3, 3, '#dc2626');
      } else if (loc.id === 'bar') {
        pRect(bayX, bayY, bayW, bayH, '#1a1219');
        // Recessed timber pub door with brass-rimmed pixel porthole & iron studs (strict 3px grid)
        pRect(bayX + 9, bayY + 12, 57, bayH - 12, '#141013');
        pRect(bayX + 12, bayY + 15, 51, bayH - 15, '#4f2c1a');
        pRect(bayX + 15, bayY + 18, 45, bayH - 18, '#3b2014');
        pRect(bayX + 24, bayY + 24, 27, 27, '#141013');
        pRect(bayX + 27, bayY + 27, 21, 21, '#f59e0b');
        pRect(bayX + 30, bayY + 30, 15, 15, '#fef08a');
        pRect(bayX + 36, bayY + 27, 3, 21, '#78350f');
        pRect(bayX + 27, bayY + 36, 21, 3, '#78350f');
        pRect(bayX + 54, bayY + 60, 3, 12, '#f59e0b');
        // Warm backlit tavern window with 3 bottle shelves + bartender silhouette (strict 3px grid)
        const tavernWinX = bayX + 75;
        const tavernWinW = bayW - 87;
        pRect(tavernWinX, bayY + 15, tavernWinW, 60, '#141013');
        pRect(tavernWinX + 3, bayY + 18, tavernWinW - 6, 54, '#3b2416');
        pRect(tavernWinX, bayY + 75, tavernWinW, 6, '#4a3224');
        pRect(tavernWinX + 6, bayY + 33, tavernWinW - 12, 3, '#78350f');
        pRect(tavernWinX + 6, bayY + 51, tavernWinW - 12, 3, '#78350f');
        // Assorted pixel bottles (6x9 on strict 3px grid)
        pRect(tavernWinX + 9, bayY + 24, 6, 9, '#22c55e');
        pRect(tavernWinX + 21, bayY + 24, 6, 9, '#f59e0b');
        pRect(tavernWinX + 33, bayY + 24, 6, 9, '#ef4444');
        pRect(tavernWinX + 45, bayY + 24, 6, 9, '#38bdf8');
        pRect(tavernWinX + 12, bayY + 42, 6, 9, '#fbbf24');
        pRect(tavernWinX + 27, bayY + 42, 6, 9, '#10b981');
        pRect(tavernWinX + 42, bayY + 42, 6, 9, '#f97316');
        // Bartender silhouette on right side of tavern window
        pRect(tavernWinX + tavernWinW - 36, bayY + 42, 12, 12, '#1a1216');
        pRect(tavernWinX + tavernWinW - 39, bayY + 54, 18, 18, '#1a1216');
        // Sidewalk cafe table & chairs in front of Bar dos Coletores (with fallback)
        if (!drawCafeTableWithSteam(bayX + bayW - 46, groundY)) {
          pRect(bayX + bayW - 42, groundY - 27, 24, 27, '#141013');
          pRect(bayX + bayW - 39, groundY - 24, 18, 21, '#7a4b2a');
          pRect(bayX + bayW - 39, groundY - 18, 18, 3, '#d97706');
          pRect(bayX + bayW - 39, groundY - 9, 18, 3, '#d97706');
          pRect(bayX + bayW - 33, groundY - 33, 6, 6, '#f59e0b');
          drawStool(bayX + bayW - 63, groundY);
        }
      } else if (loc.id === 'servico_publico') {
        pRect(bayX, bayY, bayW, bayH, '#141821');
        // Left: Barred municipal ticket counter with clerk silhouette & stone ledge (strict 3px grid)
        pRect(bayX + 9, bayY + 15, 96, 57, '#141013');
        pRect(bayX + 12, bayY + 18, 90, 51, '#1b2b33');
        pRect(bayX + 21, bayY + 21, 72, 6, '#7ce8e2');
        // Clerk silhouette behind bars
        pRect(bayX + 51, bayY + 39, 12, 12, '#0f172a');
        pRect(bayX + 45, bayY + 51, 24, 18, '#0f172a');
        for (let bx = bayX + 24; bx < bayX + 99; bx += 15) {
          pRect(bx, bayY + 27, 3, 42, '#141013');
        }
        pRect(bayX + 6, bayY + 72, 102, 6, '#475569');
        // Right: Heavy armored City Vault door & independent server/battery bank
        const vX = bayX + 117;
        const vW = bayW - 126;
        pRect(vX, bayY + 12, vW, bayH - 12, '#141013');
        pRect(vX + 3, bayY + 15, vW - 6, bayH - 15, '#28323d');
        // Vault locking wheel
        pRect(vX + 12, bayY + 30, 21, 21, '#141013');
        pRect(vX + 15, bayY + 33, 15, 15, '#64748b');
        pRect(vX + 21, bayY + 36, 3, 9, '#e29a3c');
        pRect(vX + 18, bayY + 39, 9, 3, '#e29a3c');
        // Independent power status meters (always online even during city flickers!)
        pRect(vX + 42, bayY + 24, 33, 15, '#0f172a');
        pRect(vX + 45, bayY + 27, 27, 3, '#50C8C2');
        pRect(vX + 45, bayY + 33, 21, 3, '#4ade80');
        pRect(vX + 42, bayY + 45, 33, 15, '#14532d');
        pRect(vX + 45, bayY + 48, 27, 9, '#7cc447');
      } else if (loc.id === 'doca') {
        pRect(bayX, bayY, bayW, bayH, '#12171f');
        // Hazard loading bay header
        pRect(bayX + 6, bayY + 6, bayW - 12, 9, '#d99326');
        for (let hx = bayX + 12; hx < bayX + bayW - 12; hx += 18) {
          pRect(hx, bayY + 6, 9, 9, '#141013');
        }
        // Corrugated refrigerated Lago Verde shipping container + stacked wooden fish crates
        pRect(bayX + 12, bayY + 24, 84, bayH - 24, '#141013');
        pRect(bayX + 15, bayY + 27, 78, bayH - 27, '#1e3a5f');
        for (let cx = bayX + 24; cx < bayX + 87; cx += 12) {
          pRect(cx, bayY + 30, 3, bayH - 33, '#172554');
        }
        pRect(bayX + 24, bayY + 39, 36, 9, '#50C8C2');
        // Stacked wooden caravan crates
        pRect(bayX + 105, groundY - 42, 48, 42, '#141013');
        pRect(bayX + 108, groundY - 39, 42, 18, '#78350f');
        pRect(bayX + 108, groundY - 18, 42, 18, '#5c361c');
        pRect(bayX + 114, groundY - 60, 30, 18, '#9a3412');
        // Cyan manifest terminal pedestal on right
        pRect(bayX + bayW - 42, bayY + 36, 27, bayH - 36, '#141013');
        pRect(bayX + bayW - 39, bayY + 39, 21, 18, '#0f292e');
        pRect(bayX + bayW - 36, bayY + 42, 15, 3, '#50C8C2');
        pRect(bayX + bayW - 36, bayY + 48, 12, 3, '#fde68a');
      } else if (loc.id === 'elevador' || loc.id === 'elevador_meio') {
        // Tall industrial elevator shaft with cross-braced steel lattice rising to upper cavern levels
        const shaftX = sx + 18;
        const shaftW = loc.width - 36;
        pRect(shaftX, wallTop, shaftW, shopY - wallTop, '#16131f');
        pRect(shaftX, wallTop, 9, shopY - wallTop, '#3b3747');
        pRect(shaftX + shaftW - 9, wallTop, 9, shopY - wallTop, '#3b3747');
        for (let gy = wallTop + 18; gy < shopY - 12; gy += 30) {
          pRect(shaftX + 9, gy, shaftW - 18, 6, '#282436');
        }
        // Steel hoist cables + counterweight pulley inside upper shaft
        const midShaft = snap(sx + Math.floor(loc.width / 2), 3);
        pRect(midShaft - 18, wallTop, 3, shopY - wallTop, '#6e6a7c');
        pRect(midShaft + 15, wallTop, 3, shopY - wallTop, '#6e6a7c');
        // Heavy elevator bay, hazard threshold & folding cage doors
        pRect(bayX, bayY, bayW, bayH, '#14111a');
        pRect(bayX + 12, bayY + 9, bayW - 63, bayH - 9, '#2d2b38');
        pRect(bayX + 12, groundY - 6, bayW - 63, 6, '#d99326');
        for (let gx = bayX + 21; gx < bayX + bayW - 57; gx += 15) {
          pRect(gx, bayY + 15, 3, bayH - 21, '#141013');
        }
        // Warm cabin backlight window with brass grate
        pRect(bayX + 33, bayY + 24, 48, 24, '#e59c45');
        pRect(bayX + 39, bayY + 27, 36, 18, '#fef08a');
        pRect(bayX + 54, bayY + 24, 3, 24, '#141013');
        // Call panel + glowing D3 floor readout on right column
        pRect(bayX + bayW - 42, bayY + 18, 27, 51, '#141013');
        pRect(bayX + bayW - 39, bayY + 21, 21, 18, '#0f2026');
        pRect(bayX + bayW - 36, bayY + 24, 15, 12, '#E29A3C');
        pRect(bayX + bayW - 30, bayY + 45, 6, 6, '#50C8C2');
        pRect(bayX + bayW - 30, bayY + 57, 6, 6, '#7cc447');

        if (loc.id === 'elevador') {
          // Right end-of-street subterranean bulkhead concrete seal
          pRect(sx + loc.width + 24, wallTop, 342, groundY - wallTop, '#1b1724');
          pRect(sx + loc.width + 24, wallTop, 6, groundY - wallTop, '#141013');
          pRect(sx + loc.width + 36, groundY - 45, 96, 9, '#d99326');
        }
      } else if (loc.id === 'estacao_trem') {
        // Subterranean Metro Station Portal (Line 01 -> D04 Residential, strict 3px grid)
        pRect(bayX, bayY, bayW, bayH, '#0f141d');
        // Ceramic tiled station walls & cyan trim arch
        pRect(bayX + 6, bayY + 6, bayW - 12, 15, '#1e2d3b');
        pRect(bayX + 12, bayY + 9, bayW - 24, 6, '#50C8C2');
        // Electronic departure matrix board
        pRect(bayX + 21, bayY + 24, bayW - 42, 24, '#090d14');
        pRect(bayX + 24, bayY + 27, bayW - 48, 18, '#13202e');
        pRect(bayX + 30, bayY + 30, 12, 12, '#50C8C2');
        pRect(bayX + 48, bayY + 30, 84, 3, '#f5b041');
        pRect(bayX + 48, bayY + 39, 54, 3, '#4ade80');
        pRect(bayX + bayW - 45, bayY + 30, 15, 12, '#dc2626');
        // Stainless-steel turnstiles with card readers & status LEDs
        pRect(bayX + 15, bayY + 54, 42, bayH - 54, '#334155');
        pRect(bayX + 18, bayY + 57, 36, 6, '#94a3b8');
        pRect(bayX + 24, bayY + 66, 18, 6, '#4ade80');
        pRect(bayX + bayW - 57, bayY + 54, 42, bayH - 54, '#334155');
        pRect(bayX + bayW - 54, bayY + 57, 36, 6, '#94a3b8');
        pRect(bayX + bayW - 42, bayY + 66, 18, 6, '#4ade80');
        // Central descending stairwell with brass handrails & amber step strips
        pRect(bayX + 63, bayY + 54, bayW - 126, bayH - 54, '#090c12');
        pRect(bayX + 66, bayY + 54, 3, bayH - 54, '#d97706');
        pRect(bayX + bayW - 69, bayY + 54, 3, bayH - 54, '#d97706');
        for (let stepY = bayY + 63; stepY < groundY; stepY += 9) {
          pRect(bayX + 72, stepY, bayW - 144, 3, '#e29a3c');
        }
        // Blinking green clearance beacon
        const beaconBlink = Math.sin(elapsed * 4) > 0;
        pRect(bayX + snap(Math.floor(bayW / 2) - 6, 3), bayY + 9, 12, 6, beaconBlink ? '#7cc447' : '#14532d');
      } else if (loc.id === 'arena_boxe') {
        // Subterranean Fight Club & Boxing Arena Facade ("ARENA UNDERMARKET · LUTA LIVRE")
        drawAwning(sx + 6, shopY + 39, loc.width - 12, '#991b1b', '#5c1111');
        pRect(bayX, bayY, bayW, bayH, '#16111b');
        // Heavy riveted steel double entrance doors on left with red neon window
        pRect(bayX + 9, bayY + 12, 66, bayH - 12, '#141013');
        pRect(bayX + 12, bayY + 15, 27, bayH - 15, '#2b2433');
        pRect(bayX + 42, bayY + 15, 27, bayH - 15, '#2b2433');
        pRect(bayX + 18, bayY + 24, 15, 21, '#DC2626');
        pRect(bayX + 48, bayY + 24, 15, 21, '#DC2626');
        pRect(bayX + 21, bayY + 27, 9, 15, '#F59E0B');
        pRect(bayX + 51, bayY + 27, 9, 15, '#F59E0B');
        // Right panoramic gym window: backlit amber glow + hanging heavy punching bag + fighter silhouette
        const gymWinX = bayX + 84;
        const gymWinW = bayW - 96;
        pRect(gymWinX, bayY + 15, gymWinW, 63, '#141013');
        pRect(gymWinX + 3, bayY + 18, gymWinW - 6, 57, '#382218');
        pRect(gymWinX + 3, bayY + 18, gymWinW - 6, 9, '#F59E0B');
        // Hanging red/teal punching bag on chains inside gym window
        pRect(gymWinX + 24, bayY + 21, 3, 12, '#94a3b8');
        pRect(gymWinX + 18, bayY + 33, 15, 33, '#141013');
        pRect(gymWinX + 21, bayY + 36, 9, 27, '#991b1b');
        pRect(gymWinX + 21, bayY + 45, 9, 6, '#50C8C2');
        // Boxer silhouette sparring in window
        const sparBob = Math.sin(elapsed * 7) > 0 ? 3 : 0;
        pRect(gymWinX + 54, bayY + 36 + sparBob, 12, 12, '#141013');
        pRect(gymWinX + 51, bayY + 48 + sparBob, 18, 27, '#141013');
        pRect(gymWinX + 42, bayY + 45 + sparBob, 9, 9, '#DC2626'); // boxing glove
        // Fight posters pasted on outer pillar
        drawLambeLambe(sx + 9, shopY + 60, 15, 21, '#f59e0b', '#991b1b', 0);
      }

      drawCrate(sx - 24, groundY - 21);

      if (isNear) {
        const badgeW = loc.isTrain ? 144 : loc.isBoxing ? 132 : loc.isElevator ? 114 : 108;
        const badgeX = snap(sx + Math.floor(loc.width / 2) - Math.floor(badgeW / 2), 3);
        const hasRoofCrown =
          loc.id === 'sua_loja' ||
          loc.id === 'servico_publico' ||
          loc.id === 'ferro_velho' ||
          loc.id === 'barracas_comida' ||
          loc.id === 'oficina' ||
          loc.id === 'bar' ||
          loc.id === 'doca' ||
          loc.id === 'estacao_trem' ||
          loc.id === 'arena_boxe';
        const badgeY = hasRoofCrown ? shopY - 60 : shopY - 36;
        pRect(badgeX - 3, badgeY - 3, badgeW + 6, 27, '#141013');
        pRect(badgeX, badgeY, badgeW, 21, '#1b1822');
        pRect(badgeX, badgeY, badgeW, 3, loc.color);
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 13px "Pixelify Sans", monospace';
        ctx.textAlign = 'center';
        const promptLabel = loc.isTrain
          ? '[E] EMBARCAR NO TREM'
          : loc.isBoxing
            ? '[E] CLUBE DE LUTA'
            : loc.isElevator
              ? '[E] ELEVADOR'
              : '[E] ENTRAR';
        ctx.fillText(promptLabel, Math.round(sx + loc.width / 2), Math.round(badgeY + 15));
      }
    }

    // Natural daylight tunnel shafts channeled into the plazas & suspended gardens
    for (const shaft of LIGHT_SHAFTS) {
      drawTunnelLightShaft(shaft, camX, w, groundY);
    }

    // Animated rising subterranean pipe steam
    for (const sp of steamParticles) {
      const spx = snap(sp.x - camX, 3);
      const spy = snap(groundY - 45 + sp.y, 3);
      if (spx < -18 || spx > w + 18) continue;
      ctx.globalAlpha = Math.max(0, sp.life * 0.28);
      pRect(spx, spy, sp.size, sp.size, '#cbd5e1');
      ctx.globalAlpha = 1;
    }

    // Wet concrete floor + storm grates + curb bollards + shrub planters + puddle reflections
    pRect(0, groundY, w, 9, '#3e3b4a');
    pRect(0, groundY + 9, w, h - groundY - 9, '#191724');
    // Subtle stone curb joint ticks along the avenue
    const jointStep = 72;
    const jointOff = snap(-camX % jointStep, 3);
    for (let jx = jointOff - jointStep; jx < w + jointStep; jx += jointStep) {
      pRect(jx, groundY, 3, 9, '#2b2836');
    }

    const isClearOfStorefront = (worldPos, pad = 24) => {
      for (const loc of STREET_LOCATIONS) {
        if (worldPos > loc.x - pad && worldPos < loc.x + loc.width + pad) return false;
      }
      return true;
    };

    const bollardStep = 360;
    const bollardOff = snap(-camX % bollardStep, 3);
    for (let bx = bollardOff - bollardStep; bx < w + bollardStep; bx += bollardStep) {
      const bollardWorldX = bx + camX;
      if (isClearOfStorefront(bollardWorldX, 18)) {
        pRect(bx, groundY - 21, 12, 24, '#141013');
        pRect(bx + 3, groundY - 18, 6, 18, '#3b3747');
        pRect(bx + 3, groundY - 18, 6, 6, '#f5b041');
        pRect(bx, groundY + 15, 12, 24, 'rgba(245, 176, 65, 0.20)');
      }
      // Storm drain grate on sidewalk
      pRect(bx + 90, groundY + 12, 36, 9, '#0d0b12');
      pRect(bx + 96, groundY + 12, 3, 9, '#2e2b38');
      pRect(bx + 108, groundY + 12, 3, 9, '#2e2b38');
      pRect(bx + 120, groundY + 12, 3, 9, '#2e2b38');
      // Never spawn generic shrub planters blocking any interactive shop door or display window!
      const shrubWorldX = bx + 186 + camX;
      if (isClearOfStorefront(shrubWorldX + 21, 36)) {
        drawShrubPlanter(bx + 186, groundY);
      }
    }

    for (const loc of STREET_LOCATIONS) {
      const rx = snap(loc.x - camX + 24, 3);
      if (rx + loc.width < 0 || rx > w) continue;
      ctx.fillStyle = loc.color;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(rx, groundY + 15, loc.width - 48, 9);
      ctx.fillRect(rx + 21, groundY + 27, loc.width - 90, 6);
      ctx.globalAlpha = 1;
    }

    // Ground-level Distrito 3 citizens & shoppers (or pure dark silhouettes in menuMode)
    for (const citizen of streetCitizens) {
      drawStreetCitizen(citizen, camX, w, groundY);
    }

    if (!menuMode) {
      for (const npc of STREET_NPC_PROFILES) {
        drawStreetNpc(npc, camX, w, groundY, npc.id === nearbyStreetNpcId);
      }
    }

    for (const puff of dustPuffs) {
      const px = snap(puff.x - camX, 3);
      const py = snap(groundY + puff.y, 3);
      ctx.globalAlpha = Math.max(0, puff.life * 2.2);
      pRect(px, py, puff.size, puff.size, '#94a3b8');
      ctx.globalAlpha = 1;
    }

    if (!menuMode) {
      drawPixelProtagonist(snap(player.x - camX, 2), groundY);
    }

    // LAYER 4 (1.2x): Foreground iron rail & rust-brown subterranean floor conduit
    const fgY = h - 24;
    pRect(0, fgY, w, 6, '#0d0b12');
    const fgStep = 96;
    const fgOff = snap(-(camX * 1.2) % fgStep, 3);
    for (let fx = fgOff - fgStep; fx < w + fgStep; fx += fgStep) {
      pRect(fx, fgY - 6, 6, 30, '#0d0b12');
    }
    pRect(0, h - 12, w, 12, '#141013');
    pRect(0, h - 9, w, 6, '#5c2d19');
  }

  function drawPixelProtagonist(centerX, groundY) {
    // Proportional human scale (PX = 1.55 -> ~68px against citizen 69px height)
    const PX = 1.55;
    const flip = player.facing < 0;
    const drawW = spriteSheet.width * PX;
    const drawH = spriteSheet.height * PX;

    const frames = spriteSheet[player.state] || spriteSheet.idle;
    let frameIdx = 0;
    if (player.state === 'walk' || player.state === 'run') {
      frameIdx = Math.floor((player.frame / 16) * frames.length) % frames.length;
    } else {
      frameIdx = player.frame >= 8 ? 1 : 0;
    }

    const frameCanvas = frames[frameIdx];

    pRect(centerX - 16, groundY, 32, 4, 'rgba(0, 0, 0, 0.45)');

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(centerX), Math.round(groundY - drawH + 2));
    if (flip) {
      ctx.scale(-1, 1);
    }
    ctx.drawImage(frameCanvas, -Math.floor(drawW / 2), 0, drawW, drawH);
    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    try {
      const { w, h } = resizeCanvas();
      update(dt);
      draw(w, h);
    } catch (err) {
      console.error('[UNDERMARKET engine render error]', err);
    }

    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    },
    teleportTo(locationId) {
      const target = STREET_LOCATIONS.find((l) => l.id === locationId);
      if (target) {
        player.x = target.x + target.width / 2;
        nearbyLocationId = target.id;
        callbacks.onNearbyChange?.(target.id);
      }
    },
    setPaused(nextPaused) {
      paused = Boolean(nextPaused);
      if (paused) {
        keys.left = false;
        keys.right = false;
        keys.shift = false;
      }
    },
    setStaminaState(stamina, tired) {
      player.stamina = Math.max(0, Math.min(player.maxStamina, stamina));
      player.tired = Boolean(tired);
    },
    setShopSign(name) {
      customShopSign = name || 'SUA LOJA';
    },
  };
}
