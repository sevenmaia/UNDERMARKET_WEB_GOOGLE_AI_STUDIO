import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  TrainFront,
  Coffee,
  Stethoscope,
  Film,
  Beer,
  ChevronRight,
  Info,
  X,
  Sparkles,
  Zap,
  Clock,
  Coins,
  HelpCircle,
  Volume2,
  Music,
} from 'lucide-react';
import { createPlayerSpriteSheet } from '../engine/playerSprite.js';
import { drawUnifiedCharacter, type UnifiedCharacterProfile } from '../engine/unifiedCharacter';
import { DISTRICT_04_NPCS } from '../data/district04NpcsData';
import type { District04NpcProfile, District04NpcChoice } from '../data/district04NpcsData';
import { parseDialogueSegments } from '../data/dialogueData';
import { PixelDialoguePortrait, PixelPlayerPortrait } from '../components/PixelSprites';
import { MobileStreetControls } from '../components/MobileStreetControls';
import { PlayerHomeScene } from './PlayerHomeScene';
import { playCoinChime, playDoorEnter, playErrorBuzz, playStepClick } from '../engine/sfx';
import { syncHiDpiCanvas } from '../engine/canvasCrisp';

export interface District04SceneProps {
  money: number;
  hour: number;
  minute: number;
  day: number;
  stamina: number;
  maxStamina: number;
  supplies: number;
  playerName: string;
  spawnAt?: 'estacao_trem_d04' | 'elevador_d04' | 'bloco_carvalho';
  onEnterTrainToD03: () => void;
  onEnterElevator: () => void;
  onOpenMap: () => void;
  onAdvanceTime: (hours: number) => void;
  onUpdateMoney: (delta: number) => void;
  onRestoreStamina: (amount: number) => void;
  onNotify: (msg: string) => void;
  forceTouchControls?: boolean;
  onOpenGuide?: () => void;
}

const WORLD_WIDTH = 5440;

type D04LocationId =
  | 'estacao_trem_d04'
  | 'bloco_carvalho'
  | 'padaria_bairro'
  | 'consultorio_d04'
  | 'cinema_teatro_d04'
  | 'bar_familiar_d04'
  | 'elevador_d04';

type D04DecoType =
  | 'predio_estreito_5andar'
  | 'sobrado_vila_a'
  | 'casa_terrea_turquesa'
  | 'predio_4andar_azulejo'
  | 'sobrado_tijolo_3andar'
  | 'condominio_grande_5andar'
  | 'mercearia_amarela'
  | 'condominio_medio_4andar'
  | 'bloco_operario_4andar';

interface D04Location {
  id: D04LocationId;
  x: number;
  width: number;
  targetH: number;
  floors: number;
  sign: string;
  signColor?: string;
  color: string;
  prompt: string;
}

interface D04DecorativeBuilding {
  type: D04DecoType;
  x: number;
  width: number;
  targetH: number;
  floors: number;
  sign?: string;
  color: string;
}

// Strict 3px-grid procedural pixel-art buildings matching D03 engine.js style:
// All doorways = ~81px tall (matching ~68px Carvalho Jr. & ~65px Viselner NPCs)
// Real proportional floor heights: 1F 162–186px | 2F 234–264px | 3F 300–312px | 4F 366–378px | 5F 444–450px
const D04_LOCATIONS: D04Location[] = [
  {
    id: 'estacao_trem_d04',
    x: 204,
    width: 318,
    targetH: 180,
    floors: 1,
    sign: 'ESTAÇÃO METRÔ D04',
    signColor: '#a5f3fc',
    color: '#50C8C2',
    prompt: '[E] EMBARCAR NO TREM (D03)',
  },
  {
    id: 'bloco_carvalho',
    x: 1044,
    width: 300,
    targetH: 312,
    floors: 3,
    sign: 'BLOCO B-04 · APTO 12',
    signColor: '#FEF3C7',
    color: '#E29A3C',
    prompt: '[E] ENTRAR EM CASA',
  },
  {
    id: 'padaria_bairro',
    x: 1854,
    width: 288,
    targetH: 234,
    floors: 2,
    sign: 'PADARIA & CAFÉ DO BLOCO',
    signColor: '#fde68a',
    color: '#f29544',
    prompt: '[E] PADARIA & CAFÉ',
  },
  {
    id: 'consultorio_d04',
    x: 2926,
    width: 288,
    targetH: 174,
    floors: 1,
    sign: 'CONSULTÓRIO PÚBLICO D04',
    signColor: '#bae6fd',
    color: '#38bdf8',
    prompt: '[E] CONSULTÓRIO',
  },
  {
    id: 'cinema_teatro_d04',
    x: 3226,
    width: 324,
    targetH: 264,
    floors: 2,
    sign: 'CINE & TEATRO DA BAIXA',
    signColor: '#FEF3C7',
    color: '#a855f7',
    prompt: '[E] PROGRAMAÇÃO CULTURAL',
  },
  {
    id: 'bar_familiar_d04',
    x: 3910,
    width: 282,
    targetH: 174,
    floors: 1,
    sign: 'BAR FAMILIAR DA PRAÇA',
    signColor: '#fde68a',
    color: '#d97706',
    prompt: '[E] BAR FAMILIAR',
  },
  {
    id: 'elevador_d04',
    x: 5086,
    width: 300,
    targetH: 186,
    floors: 1,
    sign: 'ELEVADOR PRINCIPAL D04',
    signColor: '#fde68a',
    color: '#E29A3C',
    prompt: '[E] USAR ELEVADOR (D1–D7)',
  },
];

const D04_DECORATIVE_BUILDINGS: D04DecorativeBuilding[] = [
  { type: 'predio_estreito_5andar', x: 0, width: 192, targetH: 444, floors: 5, color: '#c47b4a' },
  { type: 'sobrado_vila_a', x: 534, width: 252, targetH: 240, floors: 2, sign: 'VILA RESIDENCIAL', color: '#d4a359' },
  { type: 'casa_terrea_turquesa', x: 798, width: 234, targetH: 162, floors: 1, color: '#3b8c8e' },
  { type: 'predio_4andar_azulejo', x: 1356, width: 246, targetH: 372, floors: 4, color: '#3d7c8a' },
  { type: 'sobrado_tijolo_3andar', x: 1614, width: 228, targetH: 300, floors: 3, color: '#b85c3a' },
  { type: 'condominio_grande_5andar', x: 3562, width: 336, targetH: 450, floors: 5, color: '#c46c43' },
  { type: 'mercearia_amarela', x: 4204, width: 258, targetH: 234, floors: 2, sign: 'EMPÓRIO DO BAIRRO', color: '#e5a93c' },
  { type: 'condominio_medio_4andar', x: 4474, width: 276, targetH: 378, floors: 4, color: '#7a6f82' },
  { type: 'bloco_operario_4andar', x: 4762, width: 312, targetH: 366, floors: 4, color: '#6b7b8c' },
];

const PLAZA_START_X = 2154;
const PLAZA_WIDTH = 760;

const BAR_RUMORS = [
  'Os mercadores do D03 estão pagando até 25% mais por relógios mecânicos e válvulas de bronze restauradas esta semana.',
  'O caminhão de grãos do Distrito 01 chegou hoje de manhã — o preço dos suprimentos no Mercado Central deve estabilizar.',
  'Na Arena Undermarket do D03, o Victor "Marreta" já soma 19 vitórias seguidas defendendo o cinturão do Setor N-3.',
  'A Dessalinizadora do Distrito 07 entrou em manutenção preventiva; filtros de água e selantes podem valorizar no Box 07.',
  'Moradores do Bloco A-02 juram ter achado fitas de cinema pré-colapso intactas num antigo abrigo lacrado do D05.',
];

const CULTURAL_SHOWS = [
  {
    id: 'pelicula_16mm',
    title: 'Sessão 16mm: "Horizonte de Verão (1954)"',
    subtitle: 'Película pré-guerra restaurada por Clara',
    cost: 18,
    staminaGain: 25,
    story:
      'As luzes da pequena sala se apagam e o projetor de arco de carvão começa a zumbir. Na tela de lona surgem praias ensolaradas e céu azul infinito — por uma hora inteira, toda a plateia do D04 esquece que vive a 205 metros sob a rocha.',
  },
  {
    id: 'sons_da_baixa',
    title: 'Ensaio Acústico: "Sons da Baixa"',
    subtitle: 'Mateus e trio autoral no palco do Teatro',
    cost: 18,
    staminaGain: 25,
    story:
      'O violão com cordas de cobre ressoa pelas galerias de pedra enquanto vizinhos batem palmas no compasso. A música autoral de Nova Liberdade renova o ânimo e alivia o peso da rotina comercial do Distrito 03.',
  },
];

const PROP_KEYS = [
  'fonte_praca',
  'poste_praca',
  'banco_praca',
  'canteiro_folhas',
  'vaso_calcada',
  'floreira_suspensa',
  'trepadeira_parede',
  'mesa_cadeiras_cafe',
] as const;

type StreetPropKey = (typeof PROP_KEYS)[number];

type ActiveModal =
  | null
  | 'padaria_bairro'
  | 'consultorio_d04'
  | 'cinema_teatro_d04'
  | 'bar_familiar_d04';

const SPAWN_X: Record<NonNullable<District04SceneProps['spawnAt']>, number> = {
  estacao_trem_d04: 363,
  bloco_carvalho: 1194,
  elevador_d04: 5236,
};

// Map each neighbor to sit naturally in front of their corresponding procedural facade
const NPC_ALIGNED_POSITIONS: Record<string, { x: number; minX: number; maxX: number }> = {
  dona_celeste: { x: 1122, minX: 1122, maxX: 1122 },
  seu_geraldo: { x: 1960, minX: 1935, maxX: 1985 },
  cap_henrique: { x: 2534, minX: 2350, maxX: 2720 },
  clara_projecionista: { x: 3350, minX: 3320, maxX: 3380 },
  mateus_musico: { x: 4045, minX: 3935, maxX: 4165 },
};

function snap(v: number, step = 3): number {
  return Math.round(v / step) * step;
}

export const District04Scene: React.FC<District04SceneProps> = ({
  money,
  hour,
  minute,
  day,
  stamina,
  maxStamina,
  supplies,
  playerName,
  spawnAt = 'estacao_trem_d04',
  onEnterTrainToD03,
  onEnterElevator,
  onOpenMap,
  onAdvanceTime,
  onUpdateMoney,
  onRestoreStamina,
  onNotify,
  forceTouchControls = false,
  onOpenGuide,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showHomeScene, setShowHomeScene] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [culturalStory, setCulturalStory] = useState<string | null>(null);
  const [barRumor, setBarRumor] = useState<string | null>(null);

  const [selectedNpc, setSelectedNpc] = useState<District04NpcProfile | null>(null);
  const [dialogueReply, setDialogueReply] = useState<string | null>(null);
  const [npcAffinity, setNpcAffinity] = useState<Record<string, number>>({});
  const [npcMood, setNpcMood] = useState<Record<string, number>>({});

  const [nearbyLoc, setNearbyLoc] = useState<D04Location | null>(null);
  const [nearbyNpc, setNearbyNpc] = useState<District04NpcProfile | null>(null);

  // Mutable live refs for 60fps loop
  const playerRef = useRef({
    x: SPAWN_X[spawnAt] ?? 330,
    vx: 0,
    facing: 1,
    state: 'idle' as 'idle' | 'walk' | 'run',
    frame: 0,
    frameTimer: 0,
  });
  const camXRef = useRef<number>(0);
  const keysRef = useRef({ left: false, right: false, shift: false });
  const touchInputRef = useRef<{ dir: -1 | 0 | 1; run: boolean }>({ dir: 0, run: false });
  const npcsRuntimeRef = useRef(
    DISTRICT_04_NPCS.map((n) => {
      const override = NPC_ALIGNED_POSITIONS[n.id];
      return {
        ...n,
        x: override ? override.x : n.x,
        minX: override ? override.minX : n.minX,
        maxX: override ? override.maxX : n.maxX,
        curX: override ? override.x : n.x,
        dir: 1 as 1 | -1,
        walkPhase: 0,
        pauseTimer: 0,
      };
    })
  );
  const pausedRef = useRef<boolean>(false);
  useEffect(() => {
    const isPaused = Boolean(showHomeScene || activeModal || selectedNpc);
    pausedRef.current = isPaused;
    if (isPaused) {
      keysRef.current = { left: false, right: false, shift: false };
      touchInputRef.current = { dir: 0, run: false };
    }
  }, [showHomeScene, activeModal, selectedNpc]);

  const openLocation = (loc: D04Location) => {
    playDoorEnter();
    if (loc.id === 'estacao_trem_d04') {
      onEnterTrainToD03();
      return;
    }
    if (loc.id === 'elevador_d04') {
      onEnterElevator();
      return;
    }
    if (loc.id === 'bloco_carvalho') {
      setShowHomeScene(true);
      return;
    }
    setCulturalStory(null);
    setBarRumor(null);
    setActiveModal(loc.id);
  };

  const triggerD04Interact = () => {
    if (pausedRef.current) return;
    const px = playerRef.current.x;
    const closeNpc = npcsRuntimeRef.current.find((n) => Math.abs(n.curX - px) < 58);
    const closeLoc = D04_LOCATIONS.find((l) => px >= l.x - 16 && px <= l.x + l.width + 16);
    if (closeNpc && (!closeLoc || Math.abs(closeNpc.curX - px) < 42)) {
      playStepClick();
      setSelectedNpc(closeNpc);
      setDialogueReply(null);
    } else if (closeLoc) {
      openLocation(closeLoc);
    }
  };

  // Keyboard controls (A/D, Arrows, Shift, E, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showHomeScene) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();

      if (e.key === 'Escape') {
        if (selectedNpc) {
          setSelectedNpc(null);
          setDialogueReply(null);
        } else if (activeModal) {
          setActiveModal(null);
        }
        return;
      }

      if (pausedRef.current) return;

      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.left = true;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.right = true;
      if (e.key === 'Shift') keysRef.current.shift = true;
      if (k === 'e') {
        e.preventDefault();
        triggerD04Interact();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.left = false;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.right = false;
      if (e.key === 'Shift') keysRef.current.shift = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [showHomeScene, selectedNpc, activeModal]);

  // ============================================================================
  // MASTER FULLSCREEN CANVAS 2D ENGINE (CRISP 3PX PROCEDURAL PIXEL ART — D03 STYLE)
  // ============================================================================
  useEffect(() => {
    if (showHomeScene) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const spriteSheet = createPlayerSpriteSheet();

    // Preload approved street props from /sprites/rua/ (exact D03 native sizes)
    const propSprites: Partial<Record<StreetPropKey, HTMLImageElement>> = {};
    for (const key of PROP_KEYS) {
      const img = new Image();
      img.src = `/sprites/rua/${key}.png?v=1`;
      propSprites[key] = img;
    }

    // Floating warm dust motes drifting through the cavern mirror-light beams
    const dustMotes = Array.from({ length: 54 }, (_, i) => ({
      x: (i * 107) % WORLD_WIDTH,
      yNorm: 0.1 + ((i * 0.29) % 0.72),
      phase: i * 1.1,
    }));

    // Distant hillside residential houses (crisp pixel-art cavern parallax)
    const hillsideHouses = Array.from({ length: 34 }, (_, i) => ({
      x: i * 114 + ((i * 29) % 36),
      tier: i % 3,
      w: 54 + (i % 3) * 18,
      h: 36 + (i % 2) * 15,
      wall: ['#262333', '#2d2633', '#242b33', '#302729'][i % 4],
      roof: ['#452d27', '#3a3447', '#2b3e42', '#4a3529'][i % 4],
      litMask: (i * 7) % 11,
    }));

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let lastNearbyLocId: D04LocationId | null = null;
    let lastNearbyNpcId: string | null = null;

    const pRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const drawStreetProp = (
      key: StreetPropKey,
      centerX: number,
      anchorY: number,
      targetHeight: number,
      align: 'bottom' | 'top' | 'center' = 'bottom'
    ): boolean => {
      const img = propSprites[key];
      if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) return false;
      const drawH = Math.round(targetHeight);
      const drawW = Math.round(targetHeight * (img.naturalWidth / img.naturalHeight));
      const drawX = Math.round(centerX - drawW / 2);
      const drawY =
        align === 'top'
          ? Math.round(anchorY)
          : align === 'center'
            ? Math.round(anchorY - drawH / 2)
            : Math.round(anchorY - drawH);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      ctx.restore();
      ctx.imageSmoothingEnabled = false;
      return true;
    };

    // Strict 3px-grid masonry shell matching src/engine.js
    const drawMasonryShell = (
      sx: number,
      topY: number,
      width: number,
      totalH: number,
      wallColor: string,
      corniceColor: string,
      panelColor: string
    ) => {
      pRect(sx - 3, topY - 3, width + 6, totalH + 3, '#141013');
      pRect(sx, topY, width, totalH, wallColor);
      // Subtle horizontal masonry mortar lines every 18px
      for (let wy = topY + 18; wy < topY + totalH - 12; wy += 18) {
        pRect(sx + 6, wy, width - 12, 3, panelColor);
      }
      // Corner pilasters
      pRect(sx, topY, 6, totalH, corniceColor);
      pRect(sx + width - 6, topY, 6, totalH, corniceColor);
      // Stepped top cornice with 3x3 rivets
      pRect(sx - 3, topY - 3, width + 6, 9, '#141013');
      pRect(sx, topY, width, 6, corniceColor);
      for (let rx = sx + 9; rx < sx + width - 9; rx += 27) {
        pRect(rx, topY + 3, 3, 3, '#141013');
      }
    };

    // Striped awning matching src/engine.js
    const drawAwning = (x: number, y: number, width: number, c1: string, c2: string) => {
      pRect(x - 3, y, width + 6, 18, '#141013');
      for (let ax = x; ax < x + width; ax += 12) {
        const sw = Math.min(12, x + width - ax);
        pRect(ax, y + 3, sw, 12, Math.floor((ax - x) / 12) % 2 === 0 ? c1 : c2);
      }
      pRect(x, y + 15, width, 3, 'rgba(0, 0, 0, 0.35)');
    };

    // Crisp metal/neon sign plate matching src/engine.js
    const drawSignPlate = (
      x: number,
      y: number,
      w: number,
      h: number,
      borderColor: string,
      text: string,
      textColor = '#FEF3C7',
      glowAlpha = 1
    ) => {
      pRect(x - 3, y - 3, w + 6, h + 6, '#141013');
      pRect(x, y, w, h, '#17131f');
      pRect(x, y, w, 3, borderColor);
      pRect(x, y + h - 3, w, 3, borderColor);
      pRect(x, y, 3, h, borderColor);
      pRect(x + w - 3, y, 3, h, borderColor);
      ctx.save();
      let fontSize = 11;
      ctx.font = `bold ${fontSize}px "JetBrains Mono", monospace`;
      while (fontSize > 8.5 && ctx.measureText(text).width > w - 12) {
        fontSize -= 0.5;
        ctx.font = `bold ${fontSize}px "JetBrains Mono", monospace`;
      }
      ctx.globalAlpha = glowAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0c0910';
      ctx.fillText(text, Math.round(x + w / 2) + 1, Math.round(y + h / 2) + 1);
      ctx.fillStyle = textColor;
      ctx.fillText(text, Math.round(x + w / 2), Math.round(y + h / 2));
      ctx.restore();
    };

    // Rooftop blue fiber water tank + feed pipe
    const drawWaterTank = (x: number, topY: number, tankColor = '#2b6cb0', hiColor = '#63b3ed') => {
      pRect(x, topY - 27, 42, 24, '#141013');
      pRect(x + 3, topY - 24, 36, 18, tankColor);
      pRect(x + 6, topY - 21, 30, 3, hiColor);
      pRect(x + 3, topY - 15, 36, 3, '#1e4e8c');
      pRect(x + 9, topY - 6, 6, 6, '#141013');
      pRect(x + 27, topY - 6, 6, 6, '#141013');
    };

    // Wall-mounted AC condenser box
    const drawAcUnit = (x: number, y: number) => {
      pRect(x, y, 27, 18, '#141013');
      pRect(x + 3, y + 3, 21, 12, '#64748b');
      pRect(x + 6, y + 6, 9, 6, '#1e293b');
      pRect(x + 18, y + 6, 3, 3, '#cbd5e1');
    };

    // Standard residential doorway (ALWAYS 81px tall so it matches ~68px Carvalho Jr. & ~65px NPCs!)
    const drawDoorway = (
      x: number,
      groundY: number,
      doorW: number,
      woodColor = '#5c3622',
      glassColor = '#e59c45',
      isDouble = false
    ) => {
      const doorH = 81;
      const dy = groundY - doorH;
      pRect(x, dy, doorW, doorH, '#141013');
      pRect(x + 3, dy + 3, doorW - 6, doorH - 3, woodColor);
      if (isDouble) {
        const mid = Math.floor(doorW / 2);
        pRect(x + mid - 1, dy + 3, 3, doorH - 3, '#141013');
        const pw = mid - 9;
        pRect(x + 6, dy + 9, pw, 36, '#141013');
        pRect(x + 9, dy + 12, Math.max(3, pw - 6), 30, glassColor);
        pRect(x + mid + 3, dy + 9, pw, 36, '#141013');
        pRect(x + mid + 6, dy + 12, Math.max(3, pw - 6), 30, glassColor);
        // Brass handles
        pRect(x + mid - 6, dy + 51, 3, 9, '#f2b238');
        pRect(x + mid + 3, dy + 51, 3, 9, '#f2b238');
      } else {
        pRect(x + 9, dy + 9, doorW - 18, 33, '#141013');
        pRect(x + 12, dy + 12, doorW - 24, 27, glassColor);
        pRect(x + 12, dy + 24, doorW - 24, 3, '#141013');
        pRect(x + doorW - 12, dy + 48, 3, 9, '#f2b238');
      }
      // Warm porch lamp above doorway
      pRect(x + Math.floor(doorW / 2) - 6, dy - 9, 12, 6, '#141013');
      pRect(x + Math.floor(doorW / 2) - 3, dy - 6, 6, 3, '#fef08a');
    };

    // Residential window with shutters/blinds & optional planter box
    const drawResWindow = (
      x: number,
      y: number,
      ww: number,
      wh: number,
      litMode: number,
      withPlanter = false
    ) => {
      pRect(x, y, ww, wh, '#141013');
      const fill = litMode === 0 ? '#e59c45' : litMode === 1 ? '#d98236' : litMode === 2 ? '#345159' : '#1b1826';
      pRect(x + 3, y + 3, ww - 6, wh - 6, fill);
      // Curtains / blinds
      if (litMode <= 1) {
        pRect(x + 3, y + 3, ww - 6, 6, '#8f471e');
        pRect(x + 3, y + 3, 6, wh - 6, 'rgba(20, 16, 19, 0.42)');
        pRect(x + ww - 9, y + 3, 6, wh - 6, 'rgba(20, 16, 19, 0.42)');
      }
      pRect(x + Math.floor(ww / 2) - 1, y + 3, 3, wh - 6, '#141013');
      pRect(x + 3, y + Math.floor(wh / 2) - 1, ww - 6, 3, '#141013');
      // Sill
      pRect(x - 3, y + wh, ww + 6, 3, '#585163');
      if (withPlanter) {
        pRect(x + 3, y + wh - 3, ww - 6, 9, '#141013');
        pRect(x + 6, y + wh, ww - 12, 3, '#7a4526');
        pRect(x + 6, y + wh - 9, ww - 12, 6, '#4d7c0f');
        pRect(x + 12, y + wh - 12, 9, 6, '#84cc16');
        if (ww >= 42) pRect(x + ww - 21, y + wh - 12, 9, 6, '#7cc447');
      }
    };

    const drawSaggingLine = (x1: number, y1: number, x2: number, y2: number, sag: number, color: string) => {
      const steps = Math.max(8, Math.ceil(Math.abs(x2 - x1) / 4));
      ctx.fillStyle = color;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = snap(x1 + (x2 - x1) * t, 3);
        const y = snap(y1 + (y2 - y1) * t + 4 * t * (1 - t) * sag, 3);
        ctx.fillRect(x, y, 3, 3);
      }
    };

    // Multi-story residential balcony row with iron railing & laundry
    const drawBalconyRow = (sx: number, y: number, width: number, seed: number) => {
      pRect(sx + 6, y, width - 12, 6, '#141013');
      pRect(sx + 9, y + 3, width - 18, 3, '#585163');
      pRect(sx + 9, y - 15, width - 18, 3, '#141013');
      pRect(sx + 9, y - 12, width - 18, 3, '#6b6378');
      for (let rx = sx + 15; rx < sx + width - 15; rx += 15) {
        pRect(rx, y - 12, 3, 12, '#141013');
      }
      // Swaying laundry items hanging on the balcony rail
      const sway = Math.round(Math.sin(elapsed * 2 + seed) * 2);
      const colors = ['#c94a4a', '#e2b144', '#50a6c2', '#e8dfd1', '#65a30d'];
      if (seed % 2 === 0 && width >= 180) {
        const lx = sx + 24 + ((seed * 37) % Math.max(24, width - 96));
        pRect(lx + sway, y - 12, 15, 12, colors[seed % colors.length]);
        pRect(lx + 18 + sway, y - 12, 12, 9, colors[(seed + 2) % colors.length]);
      }
    };

    // Draw all 9 decorative residential buildings (1F to 5F, strict 3px grid, 81px doorways!)
    const drawProceduralDecoBuilding = (
      b: D04DecorativeBuilding,
      camX: number,
      w: number,
      groundY: number
    ) => {
      const sx = snap(b.x - camX, 3);
      if (sx + b.width < -100 || sx > w + 100) return;
      const topY = groundY - b.targetH;
      const gfH = 114;
      const gfY = groundY - gfH;

      // Ground shadow
      pRect(sx + 6, groundY, b.width - 12, 4, 'rgba(8, 6, 12, 0.45)');

      if (b.type === 'casa_terrea_turquesa') {
        drawMasonryShell(sx, topY, b.width, b.targetH, '#29565c', '#45838a', '#1f4247');
        // Stepped parapet pediment
        pRect(sx + 36, topY - 12, b.width - 72, 12, '#141013');
        pRect(sx + 39, topY - 9, b.width - 78, 9, '#39737a');
        // Terracotta wainscot band
        pRect(sx + 6, groundY - 30, b.width - 12, 30, '#1c3a40');
        drawDoorway(sx + 24, groundY, 54, '#6e3f26', '#f2b238', false);
        drawResWindow(sx + 96, groundY - 78, 54, 42, 0, true);
        drawResWindow(sx + 162, groundY - 78, 51, 42, 2, true);
        drawStreetProp('vaso_calcada', sx + 18, groundY + 2, 34, 'bottom');
        return;
      }

      if (b.type === 'sobrado_vila_a') {
        drawMasonryShell(sx, topY + 24, b.width, b.targetH - 24, '#594433', '#8c6e4e', '#453427');
        // Stepped terracotta pitched roof + chimney
        for (let step = 0; step < 4; step++) {
          const inset = step * 15;
          pRect(sx - 3 + inset, topY + 21 - step * 6, b.width + 6 - inset * 2, 9, '#141013');
          pRect(sx + inset, topY + 24 - step * 6, b.width - inset * 2, 6, step % 2 === 0 ? '#8c3b27' : '#a84a32');
        }
        pRect(sx + b.width - 48, topY - 9, 18, 24, '#141013');
        pRect(sx + b.width - 45, topY - 6, 12, 18, '#6e3628');
        // 2nd floor windows + balcony
        drawResWindow(sx + 24, topY + 42, 57, 45, 0, true);
        drawResWindow(sx + 99, topY + 42, 54, 45, 1, false);
        drawResWindow(sx + 171, topY + 42, 57, 45, 2, true);
        drawBalconyRow(sx, gfY - 6, b.width, 2);
        // Sign plate above entrance
        if (b.sign) {
          drawSignPlate(sx + 54, gfY + 6, 144, 21, '#d4a359', b.sign, '#fde68a', 1);
        }
        drawDoorway(sx + 96, groundY, 60, '#593320', '#e59c45', true);
        drawResWindow(sx + 21, groundY - 75, 57, 42, 0, true);
        drawResWindow(sx + 174, groundY - 75, 57, 42, 1, true);
        return;
      }

      if (b.type === 'mercearia_amarela') {
        drawMasonryShell(sx, topY, b.width, b.targetH, '#7d6029', '#b58d3d', '#634a1e');
        drawWaterTank(sx + 24, topY);
        drawAcUnit(sx + b.width - 42, topY + 24);
        // 2nd floor residential windows
        drawResWindow(sx + 24, topY + 24, 57, 45, 0, true);
        drawResWindow(sx + 99, topY + 24, 57, 45, 2, true);
        drawBalconyRow(sx, gfY - 9, b.width, 5);
        // Ground floor Empório storefront
        drawAwning(sx + 6, gfY, 156, '#2d6a3e', '#1d4729');
        if (b.sign) {
          drawSignPlate(sx + 150, gfY - 6, 102, 21, '#e5a93c', b.sign, '#fde68a', 1);
        }
        // Display window stocked with jars & produce
        pRect(sx + 15, gfY + 21, 138, 66, '#141013');
        pRect(sx + 18, gfY + 24, 132, 60, '#3d281c');
        for (let sh = 0; sh < 3; sh++) {
          pRect(sx + 24, gfY + 33 + sh * 15, 120, 3, '#78482a');
          for (let j = 0; j < 6; j++) {
            const jc = ['#f59e0b', '#84cc16', '#ef4444', '#fde68a', '#38bdf8', '#d97706'][(sh + j) % 6];
            pRect(sx + 27 + j * 18, gfY + 27 + sh * 15, 9, 6, jc);
          }
        }
        // Blue azulejo base
        pRect(sx + 12, groundY - 24, 144, 24, '#1e3a5f');
        for (let ax = sx + 18; ax < sx + 150; ax += 12) {
          pRect(ax, groundY - 18, 6, 6, '#93c5fd');
        }
        drawDoorway(sx + 174, groundY, 57, '#5c341d', '#f2b238', false);
        return;
      }

      // Multi-story apartment blocks (3F, 4F, 5F) — razor-sharp stacked floors + 81px ground entrance!
      const paletteMap: Record<string, [string, string, string]> = {
        predio_estreito_5andar: ['#59342b', '#824e40', '#42261f'],
        predio_4andar_azulejo: ['#25454d', '#3e6f7a', '#1b343b'],
        sobrado_tijolo_3andar: ['#633326', '#8f4c38', '#4a251c'],
        condominio_grande_5andar: ['#5e382b', '#8c5642', '#472a20'],
        condominio_medio_4andar: ['#3b3645', '#5a5269', '#2c2833'],
        bloco_operario_4andar: ['#303a45', '#4c5c6e', '#242c36'],
      };
      const [wallC, cornC, panC] = paletteMap[b.type] ?? ['#3b3645', '#5a5269', '#2c2833'];
      drawMasonryShell(sx, topY, b.width, b.targetH, wallC, cornC, panC);

      // Rooftop water tanks & antennas
      drawWaterTank(sx + 18, topY);
      if (b.width >= 260) {
        drawWaterTank(sx + b.width - 72, topY, '#334155', '#64748b');
      }
      // Rooftop antenna
      pRect(sx + Math.floor(b.width / 2), topY - 30, 3, 27, '#475569');
      pRect(sx + Math.floor(b.width / 2) - 9, topY - 24, 21, 3, '#64748b');

      // Upper residential floors (each floor ~72px tall, crisp ledges, windows, balconies)
      const upperFloors = Math.max(1, b.floors - 1);
      const upperSpan = gfY - (topY + 15);
      const floorH = snap(Math.floor(upperSpan / upperFloors), 3);
      const cols = b.width >= 300 ? 4 : b.width >= 220 ? 3 : 2;
      const winW = b.width >= 300 ? 54 : 48;
      const winH = Math.min(42, Math.max(27, floorH - 24));
      const padX = Math.floor((b.width - cols * winW) / (cols + 1));

      for (let fl = 0; fl < upperFloors; fl++) {
        const fy = topY + 15 + fl * floorH;
        // Concrete floor slab ledge
        pRect(sx - 3, fy + floorH - 6, b.width + 6, 6, '#141013');
        pRect(sx, fy + floorH - 3, b.width, 3, cornC);

        for (let col = 0; col < cols; col++) {
          const wx = sx + padX + col * (winW + padX);
          const lit = (fl * 3 + col + b.x) % 4;
          drawResWindow(wx, fy + 9, winW, winH, lit, (fl + col) % 2 === 0);
        }

        if (b.type === 'condominio_grande_5andar' || b.type === 'predio_estreito_5andar' || b.type === 'condominio_medio_4andar') {
          drawBalconyRow(sx, fy + floorH - 6, b.width, fl + b.x);
        }
        if (fl === upperFloors - 1 && b.width >= 220) {
          drawAcUnit(sx + b.width - 39, fy + 12);
        }
      }

      // Ground floor lobby (ALWAYS 81px doorway aligned to groundY!)
      pRect(sx + 6, gfY, b.width - 12, gfH, panC);
      pRect(sx - 3, gfY - 3, b.width + 6, 6, '#141013');
      pRect(sx, gfY, b.width, 3, cornC);
      const doorW = b.width >= 270 ? 66 : 54;
      const doorX = sx + Math.floor((b.width - doorW) / 2);
      drawDoorway(doorX, groundY, doorW, '#523020', '#e59c45', b.width >= 270);

      // Flanking ground-floor residential windows
      if (doorX - sx >= 72) {
        drawResWindow(sx + 15, groundY - 75, Math.min(54, doorX - sx - 27), 42, 0, true);
        drawResWindow(doorX + doorW + 12, groundY - 75, Math.min(54, sx + b.width - (doorX + doorW) - 27), 42, 1, true);
      }
      drawStreetProp('vaso_calcada', doorX - 10, groundY + 2, 32, 'bottom');
      drawStreetProp('vaso_calcada', doorX + doorW + 10, groundY + 2, 32, 'bottom');
    };

    // Draw all 7 interactive District 04 landmarks (strict 3px grid, aligned ~81px doorways!)
    const drawProceduralInteractiveLocation = (
      loc: D04Location,
      camX: number,
      w: number,
      groundY: number
    ): { sx: number; sy: number; drawW: number; drawH: number } | null => {
      const sx = snap(loc.x - camX, 3);
      if (sx + loc.width < -100 || sx > w + 100) return null;
      const sy = groundY - loc.targetH;
      const blink = Math.sin(elapsed * 3.5 + loc.x * 0.01) > -0.92 ? 1 : 0.72;

      pRect(sx + 6, groundY, loc.width - 12, 4, 'rgba(8, 6, 12, 0.48)');

      if (loc.id === 'estacao_trem_d04') {
        drawMasonryShell(sx, sy, loc.width, loc.targetH, '#25323b', '#415a6b', '#1b252c');
        // Art-deco stepped metro crown + illuminated clock
        pRect(sx + 96, sy - 24, 126, 24, '#141013');
        pRect(sx + 99, sy - 21, 120, 21, '#314654');
        pRect(sx + 147, sy - 18, 24, 15, '#141013');
        pRect(sx + 150, sy - 15, 18, 9, '#a5f3fc');
        drawSignPlate(sx + 21, sy + 12, loc.width - 42, 27, '#50C8C2', loc.sign, '#a5f3fc', 1);
        // Wide arched metro tunnel portal (87px tall!)
        const archW = 144;
        const archX = sx + Math.floor((loc.width - archW) / 2);
        const archY = groundY - 87;
        pRect(archX, archY, archW, 87, '#141013');
        pRect(archX + 6, archY + 6, archW - 12, 81, '#0f1722');
        // Stepped arch corners
        pRect(archX + 6, archY + 6, 12, 9, '#25323b');
        pRect(archX + archW - 18, archY + 6, 12, 9, '#25323b');
        // Warm illuminated metro stairs & ticket turnstiles inside
        pRect(archX + 18, archY + 12, archW - 36, 9, '#50C8C2');
        pRect(archX + 24, groundY - 36, 96, 36, '#1e293b');
        for (let tx = archX + 33; tx < archX + archW - 33; tx += 24) {
          pRect(tx, groundY - 30, 12, 30, '#475569');
          pRect(tx + 3, groundY - 24, 6, 3, '#4ade80');
        }
        // Side metro route map boards
        pRect(sx + 18, groundY - 75, 54, 48, '#141013');
        pRect(sx + 21, groundY - 72, 48, 42, '#164e63');
        pRect(sx + 27, groundY - 54, 36, 3, '#50C8C2');
        pRect(sx + loc.width - 72, groundY - 75, 54, 48, '#141013');
        pRect(sx + loc.width - 69, groundY - 72, 48, 42, '#164e63');
        pRect(sx + loc.width - 63, groundY - 54, 36, 3, '#f2b238');
        return { sx, sy, drawW: loc.width, drawH: loc.targetH };
      }

      if (loc.id === 'bloco_carvalho') {
        // Carvalho Jr.'s 3-story residential home block!
        const gfH = 114;
        const gfY = groundY - gfH;
        drawMasonryShell(sx, sy, loc.width, loc.targetH, '#4f3a2e', '#785a47', '#3d2c23');
        drawWaterTank(sx + 24, sy);
        drawWaterTank(sx + loc.width - 66, sy, '#3b4a54', '#647d8c');

        // 2 upper residential floors (Apto 12 warmly glowing on 2nd floor center!)
        const floorH = snap(Math.floor((gfY - (sy + 15)) / 2), 3);
        for (let fl = 0; fl < 2; fl++) {
          const fy = sy + 15 + fl * floorH;
          pRect(sx - 3, fy + floorH - 6, loc.width + 6, 6, '#141013');
          pRect(sx, fy + floorH - 3, loc.width, 3, '#785a47');
          for (let col = 0; col < 3; col++) {
            const wx = sx + 24 + col * 90;
            const isApto12 = fl === 1 && col === 1;
            drawResWindow(wx, fy + 9, 60, 42, isApto12 ? 0 : (fl + col) % 3, true);
            if (isApto12) {
              pRect(wx + 12, fy + 15, 36, 27, 'rgba(254, 240, 138, 0.28)');
            }
          }
          drawBalconyRow(sx, fy + floorH - 6, loc.width, fl + 3);
        }

        // Entrance marquee & sign plate
        drawSignPlate(sx + 36, gfY - 3, loc.width - 72, 24, '#E29A3C', loc.sign, '#FEF3C7', 1);
        drawAwning(sx + 84, gfY + 21, 132, '#8c3b27', '#592317');
        drawDoorway(sx + 114, groundY, 72, '#5e351f', '#f5b041', true);
        drawResWindow(sx + 21, groundY - 75, 66, 42, 0, true);
        drawResWindow(sx + loc.width - 87, groundY - 75, 66, 42, 1, true);
        drawStreetProp('vaso_calcada', sx + 98, groundY + 2, 34, 'bottom');
        drawStreetProp('vaso_calcada', sx + 202, groundY + 2, 34, 'bottom');
        return { sx, sy, drawW: loc.width, drawH: loc.targetH };
      }

      if (loc.id === 'padaria_bairro') {
        const gfH = 117;
        const gfY = groundY - gfH;
        drawMasonryShell(sx, sy, loc.width, loc.targetH, '#5c3c28', '#8c5d3f', '#472d1e');
        // Baker's oven chimney with rising steam puff
        pRect(sx + loc.width - 36, sy - 33, 18, 33, '#141013');
        pRect(sx + loc.width - 33, sy - 30, 12, 30, '#4c4959');
        const puff = snap(Math.sin(elapsed * 2.5) * 4, 3);
        pRect(sx + loc.width - 30 + puff, sy - 45, 9, 6, 'rgba(254, 243, 199, 0.28)');

        // 2nd floor cozy apartment above bakery
        drawResWindow(sx + 24, sy + 21, 63, 45, 0, true);
        drawResWindow(sx + 111, sy + 21, 63, 45, 1, true);
        drawResWindow(sx + 198, sy + 21, 63, 45, 0, true);
        drawBalconyRow(sx, gfY - 12, loc.width, 7);

        // Ground floor bakery sign, awning, pastry display window & 81px door
        drawSignPlate(sx + 18, gfY - 9, loc.width - 36, 24, '#f29544', loc.sign, '#fde68a', 1);
        drawAwning(sx + 6, gfY + 15, loc.width - 12, '#c25921', '#e8d5b5');
        // Warm pastry display window
        pRect(sx + 15, gfY + 33, 168, 66, '#141013');
        pRect(sx + 18, gfY + 36, 162, 60, '#593622');
        pRect(sx + 24, gfY + 42, 150, 9, '#fef08a');
        // Shelves of golden loaves & cakes
        pRect(sx + 24, gfY + 60, 150, 3, '#a16207');
        for (let px = sx + 30; px < sx + 165; px += 24) {
          pRect(px, gfY + 51, 15, 9, '#d97706');
          pRect(px + 3, gfY + 51, 9, 3, '#fde68a');
        }
        pRect(sx + 24, gfY + 78, 150, 3, '#a16207');
        for (let px = sx + 30; px < sx + 165; px += 27) {
          pRect(px, gfY + 69, 18, 9, '#f59e0b');
        }
        pRect(sx + 15, groundY - 21, 168, 21, '#7c2d12');
        drawDoorway(sx + 198, groundY, 63, '#6b3b22', '#fde68a', false);
        drawCafeTable(sx + 78, groundY);
        return { sx, sy, drawW: loc.width, drawH: loc.targetH };
      }

      if (loc.id === 'consultorio_d04') {
        drawMasonryShell(sx, sy, loc.width, loc.targetH, '#2e404d', '#4c697d', '#22303a');
        // Glowing cyan medical cross emblem on rooftop parapet
        pRect(sx + Math.floor(loc.width / 2) - 18, sy - 27, 36, 27, '#141013');
        pRect(sx + Math.floor(loc.width / 2) - 15, sy - 24, 30, 21, '#0f2937');
        pRect(sx + Math.floor(loc.width / 2) - 3, sy - 21, 6, 15, '#38bdf8');
        pRect(sx + Math.floor(loc.width / 2) - 9, sy - 15, 18, 6, '#38bdf8');
        drawSignPlate(sx + 18, sy + 12, loc.width - 36, 24, '#38bdf8', loc.sign, '#bae6fd', 1);
        // Clean glazed clinic reception window + double glass door (81px)
        drawDoorway(sx + 24, groundY, 69, '#334155', '#7dd3fc', true);
        pRect(sx + 108, groundY - 78, 156, 54, '#141013');
        pRect(sx + 111, groundY - 75, 150, 48, '#164e63');
        pRect(sx + 117, groundY - 69, 138, 6, '#bae6fd');
        pRect(sx + 123, groundY - 45, 48, 15, '#0c4a6e');
        pRect(sx + 186, groundY - 54, 60, 24, '#1e3a5f');
        pRect(sx + 108, groundY - 24, 156, 24, '#334155');
        return { sx, sy, drawW: loc.width, drawH: loc.targetH };
      }

      if (loc.id === 'cinema_teatro_d04') {
        const gfH = 123;
        const gfY = groundY - gfH;
        drawMasonryShell(sx, sy + 24, loc.width, loc.targetH - 24, '#4a232e', '#783b4c', '#361821');
        // Ornate Art-Deco theater crown pediment
        pRect(sx + 48, sy + 9, loc.width - 96, 18, '#141013');
        pRect(sx + 51, sy + 12, loc.width - 102, 15, '#783b4c');
        pRect(sx + 108, sy - 3, loc.width - 216, 15, '#141013');
        pRect(sx + 111, sy, loc.width - 222, 12, '#d97706');
        // Upper arched theater foyer windows
        for (let c = 0; c < 3; c++) {
          const wx = sx + 36 + c * 96;
          drawResWindow(wx, sy + 42, 60, 51, 0, false);
        }
        // Luminous Broadway-style marquee with animated chasing bulbs!
        pRect(sx + 6, gfY - 12, loc.width - 12, 36, '#141013');
        pRect(sx + 9, gfY - 9, loc.width - 18, 30, '#2a1626');
        drawSignPlate(sx + 18, gfY - 6, loc.width - 36, 24, '#f59e0b', loc.sign, '#FEF3C7', blink);
        const bulbPhase = Math.floor(elapsed * 5) % 2;
        for (let bx = sx + 12; bx < sx + loc.width - 12; bx += 12) {
          const on = ((bx / 12) + bulbPhase) % 2 === 0;
          pRect(bx, gfY - 12, 4, 4, on ? '#fef08a' : '#78350f');
          pRect(bx, gfY + 21, 4, 4, !on ? '#fef08a' : '#78350f');
        }
        // Golden ticket booth on left + red velvet double doors (84px) + movie poster showcase on right
        pRect(sx + 18, groundY - 78, 54, 78, '#141013');
        pRect(sx + 21, groundY - 75, 48, 75, '#92400e');
        pRect(sx + 27, groundY - 66, 36, 33, '#fde68a');
        pRect(sx + 27, groundY - 33, 36, 33, '#78350f');
        // Grand double entrance with red curtains
        pRect(sx + 87, groundY - 84, 138, 84, '#141013');
        pRect(sx + 90, groundY - 81, 132, 81, '#991b1b');
        drawDoorway(sx + 114, groundY, 84, '#5c2b1c', '#f5b041', true);
        // Illuminated movie poster frame
        pRect(sx + 240, groundY - 75, 63, 57, '#141013');
        pRect(sx + 243, groundY - 72, 57, 51, '#1e1b4b');
        pRect(sx + 249, groundY - 66, 45, 24, '#f59e0b');
        pRect(sx + 255, groundY - 39, 33, 12, '#ec4899');
        return { sx, sy, drawW: loc.width, drawH: loc.targetH };
      }

      if (loc.id === 'bar_familiar_d04') {
        drawMasonryShell(sx, sy, loc.width, loc.targetH, '#543526', '#82523c', '#3d251a');
        // Terracotta roof ridge
        pRect(sx - 3, sy - 9, loc.width + 6, 12, '#141013');
        pRect(sx, sy - 6, loc.width, 6, '#9a3412');
        drawSignPlate(sx + 21, sy + 12, loc.width - 42, 24, '#d97706', loc.sign, '#fde68a', 1);
        drawAwning(sx + 6, sy + 39, loc.width - 12, '#2d5a34', '#1d3b22');
        // Warm illuminated bar window with backlit bottle shelves + pendant lamps
        pRect(sx + 15, sy + 57, 174, 96, '#141013');
        pRect(sx + 18, sy + 60, 168, 90, '#3b2417');
        // 3 warm brass pendant lights
        for (const lx of [48, 96, 144]) {
          pRect(sx + lx, sy + 60, 3, 9, '#141013');
          pRect(sx + lx - 6, sy + 69, 15, 6, '#fef08a');
        }
        // Colorful backlit bottles
        for (let bx = sx + 27; bx < sx + 174; bx += 12) {
          const bc = ['#f59e0b', '#22c55e', '#ef4444', '#eab308', '#38bdf8'][(bx / 12) % 5];
          pRect(bx, sy + 84, 6, 12, bc);
        }
        pRect(sx + 18, groundY - 33, 168, 33, '#1e3a5f');
        for (let ax = sx + 24; ax < sx + 180; ax += 12) {
          pRect(ax, groundY - 27, 6, 6, '#bae6fd');
          pRect(ax + 6, groundY - 15, 6, 6, '#bae6fd');
        }
        drawDoorway(sx + 201, groundY, 63, '#5c321d', '#f59e0b', false);
        drawCafeTable(sx + 92, groundY);
        return { sx, sy, drawW: loc.width, drawH: loc.targetH };
      }

      // elevador_d04 — Heavy industrial steel shaft portal
      drawMasonryShell(sx, sy, loc.width, loc.targetH, '#2b303a', '#4b5563', '#1f232b');
      // Overhead steel beam & animated amber beacon
      pRect(sx + 36, sy - 18, loc.width - 72, 18, '#141013');
      pRect(sx + 39, sy - 15, loc.width - 78, 12, '#374151');
      pRect(sx + Math.floor(loc.width / 2) - 18, sy - 12, 36, 6, blink > 0.8 ? '#f59e0b' : '#92400e');
      drawSignPlate(sx + 18, sy + 12, loc.width - 36, 24, '#E29A3C', loc.sign, '#fde68a', 1);
      // LED floor indicator "D04" above shaft gate
      pRect(sx + Math.floor(loc.width / 2) - 30, sy + 42, 60, 18, '#141013');
      pRect(sx + Math.floor(loc.width / 2) - 27, sy + 45, 54, 12, '#1f1612');
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('▲ D04 ▼', sx + Math.floor(loc.width / 2), sy + 55);
      // Heavy double pantographic elevator gate (87px tall!)
      const gateW = 132;
      const gateX = sx + Math.floor((loc.width - gateW) / 2);
      const gateY = groundY - 87;
      pRect(gateX, gateY, gateW, 87, '#141013');
      pRect(gateX + 6, gateY + 6, gateW - 12, 81, '#1e242e');
      for (let gx = gateX + 12; gx < gateX + gateW - 12; gx += 12) {
        pRect(gx, gateY + 6, 3, 81, '#64748b');
      }
      // Hazard yellow/black stripes flanking gate
      for (let hy = gateY + 6; hy < groundY - 6; hy += 12) {
        pRect(gateX - 15, hy, 9, 6, '#d97706');
        pRect(gateX + gateW + 6, hy, 9, 6, '#d97706');
      }
      return { sx, sy, drawW: loc.width, drawH: loc.targetH };
    };

    const drawCafeTable = (cx: number, groundY: number) => {
      if (drawStreetProp('mesa_cadeiras_cafe', cx, groundY + 2, 46, 'bottom')) {
        pRect(cx - 38, groundY, 76, 3, 'rgba(10, 8, 14, 0.38)');
        const ph = (elapsed * 1.4 + cx * 0.02) % 1;
        pRect(cx - 5, groundY - 28 - ph * 11, 2, 3, `rgba(254, 243, 199, ${(0.36 * (1 - ph)).toFixed(2)})`);
        pRect(cx + 5, groundY - 26 - ((ph + 0.5) % 1) * 11, 2, 3, `rgba(254, 243, 199, ${(0.32 * (1 - ((ph + 0.5) % 1))).toFixed(2)})`);
      }
    };

    // Low stone/brick connecting wall & garden fence so there are never empty dark holes between buildings
    const drawConnectorWall = (x0: number, x1: number, camX: number, w: number, groundY: number) => {
      const sx0 = Math.round(x0 - camX);
      const sx1 = Math.round(x1 - camX);
      const cw = sx1 - sx0;
      if (cw <= 0 || sx1 < -40 || sx0 > w + 40) return;
      const wallH = 54;
      const wy = groundY - wallH;
      pRect(sx0 - 2, wy, cw + 4, wallH, '#141013');
      pRect(sx0, wy + 2, cw, wallH - 2, '#3c312e');
      pRect(sx0, wy + 2, cw, 6, '#5c4b45');
      pRect(sx0, wy - 14, cw, 2, '#2b303d');
      for (let rx = sx0 + 6; rx < sx1 - 4; rx += 10) {
        pRect(rx, wy - 12, 2, 12, '#2b303d');
      }
    };

    const neighborProfile = (npc: (typeof npcsRuntimeRef.current)[number]): UnifiedCharacterProfile => {
      if (npc.role === 'sindica') {
        return {
          id: npc.id,
          skinColor: npc.skinColor,
          coatColor: npc.coatColor,
          shirtColor: npc.shirtColor,
          pantsColor: npc.pantsColor,
          hairColor: npc.hairColor,
          hairStyle: 'bun',
          glasses: true,
        };
      }
      if (npc.role === 'padeiro') {
        return {
          id: npc.id,
          skinColor: npc.skinColor,
          coatColor: npc.coatColor,
          shirtColor: npc.shirtColor,
          pantsColor: npc.pantsColor,
          hairColor: npc.hairColor,
          hatStyle: 'baker',
          apronColor: '#E2E8F0',
          beard: 'mustache',
        };
      }
      if (npc.role === 'militar_reformado') {
        return {
          id: npc.id,
          skinColor: npc.skinColor,
          coatColor: npc.coatColor,
          shirtColor: npc.shirtColor,
          pantsColor: npc.pantsColor,
          hairColor: npc.hairColor,
          hatStyle: 'guard',
          hatColor: '#1E293B',
          accentColor: '#F59E0B',
          beard: 'mustache',
        };
      }
      if (npc.role === 'projecionista') {
        return {
          id: npc.id,
          skinColor: npc.skinColor,
          coatColor: npc.coatColor,
          shirtColor: npc.shirtColor,
          pantsColor: npc.pantsColor,
          hairColor: npc.hairColor,
          hairStyle: 'long',
          glasses: true,
        };
      }
      if (npc.role === 'musico') {
        return {
          id: npc.id,
          skinColor: npc.skinColor,
          coatColor: npc.coatColor,
          shirtColor: npc.shirtColor,
          pantsColor: npc.pantsColor,
          hairColor: npc.hairColor,
          hairStyle: 'quiff',
          scarfColor: '#F59E0B',
          hasSatchel: true,
        };
      }
      return {
        id: npc.id,
        skinColor: npc.skinColor,
        coatColor: npc.coatColor,
        shirtColor: npc.shirtColor,
        pantsColor: npc.pantsColor,
        hairColor: npc.hairColor,
        hairStyle: 'short',
      };
    };

    // Standardized 24x44 canonical neighbor sprite matching D03 & Box 07 base body
    const drawViselnerNeighbor = (
      sx: number,
      groundY: number,
      npc: (typeof npcsRuntimeRef.current)[number],
      isNear: boolean
    ) => {
      const isWalking = !npc.isStationary && npc.pauseTimer <= 0;
      const headY = groundY - 62;
      drawUnifiedCharacter(ctx, neighborProfile(npc), {
        x: sx,
        footY: groundY + 1,
        scale: 1.55,
        pose: isWalking ? 'side_walk' : npc.isStationary ? 'front_idle' : 'side_idle',
        facing: npc.dir >= 0 ? 1 : -1,
        frameIndex: isWalking ? Math.floor(npc.walkPhase * 1.1) % 4 : Math.floor(elapsed * 1.4 + npc.x) % 2,
        shadow: true,
      });

      if (isNear) {
        const label = `[E] ${npc.name.toUpperCase()}`;
        const bw = Math.max(84, label.length * 7 + 14);
        pRect(sx - bw / 2 - 2, headY - 32, bw + 4, 20, '#141013');
        pRect(sx - bw / 2, headY - 30, bw, 16, '#1a1624');
        pRect(sx - bw / 2, headY - 30, bw, 2, '#50C8C2');
        ctx.fillStyle = '#FEF3C7';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, sx, headY - 19);
      }
    };

    const draw = (w: number, h: number) => {
      const groundY = h - 72;
      const camX = camXRef.current;

      // =====================================================================
      // 1. CRISP PROCEDURAL SUBTERRANEAN CAVERN & TERRACED HILLSIDE PARALLAX
      // =====================================================================
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      skyGrad.addColorStop(0, '#0e111b');
      skyGrad.addColorStop(0.45, '#181d2c');
      skyGrad.addColorStop(1, '#232030');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, groundY);

      // Subterranean cavern rock ribs & overhead mirror-light shafts (parallax 0.14)
      const ribStep = 288;
      const ribOff = -((camX * 0.14) % ribStep);
      for (let rx = ribOff - ribStep; rx < w + ribStep; rx += ribStep) {
        const bx = snap(rx, 3);
        pRect(bx, 0, 36, groundY, '#121521');
        pRect(bx + 36, 0, 6, groundY, '#1c2133');
        // Overhead mirror-reflector fixture casting a soft sunbeam down
        pRect(bx + 120, 0, 72, 12, '#141013');
        pRect(bx + 126, 9, 60, 6, '#fde68a');
        ctx.save();
        ctx.fillStyle = 'rgba(253, 230, 138, 0.045)';
        ctx.beginPath();
        ctx.moveTo(bx + 126, 15);
        ctx.lineTo(bx + 186, 15);
        ctx.lineTo(bx + 260, groundY);
        ctx.lineTo(bx + 54, groundY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Distant terraced underground hillside neighborhood (parallax 0.24)
      const hillBaseY = Math.round(groundY * 0.42);
      pRect(0, hillBaseY, w, groundY - hillBaseY, '#171926');
      for (const hh of hillsideHouses) {
        const hx = snap(hh.x - camX * 0.24, 3);
        if (hx + hh.w < -40 || hx > w + 40) continue;
        const hy = snap(hillBaseY + hh.tier * 54 + 18, 3);
        // Stone terrace ledge & foliage tufts
        pRect(hx - 18, hy + hh.h, hh.w + 36, 9, '#1f2733');
        pRect(hx - 12, hy + hh.h - 6, 15, 9, '#24422a');
        pRect(hx + hh.w - 3, hy + hh.h - 6, 18, 9, '#2c5232');
        // House body + roof + tiny warm lit windows
        pRect(hx - 3, hy - 3, hh.w + 6, hh.h + 3, '#110f17');
        pRect(hx, hy, hh.w, hh.h, hh.wall);
        pRect(hx - 3, hy - 9, hh.w + 6, 9, hh.roof);
        for (let wx = hx + 9; wx < hx + hh.w - 12; wx += 15) {
          const isLit = ((wx + hh.litMask) % 3) !== 0;
          pRect(wx, hy + 9, 9, 12, isLit ? '#d99338' : '#141621');
        }
      }

      // Upper residential viaduct catwalk (parallax 0.48)
      const catwalkY = Math.max(84, Math.round(groundY * 0.28));
      pRect(0, catwalkY, w, 12, '#141013');
      pRect(0, catwalkY + 3, w, 6, '#2e3342');
      pRect(0, catwalkY - 12, w, 3, '#252936');
      const railOff = -((camX * 0.48) % 24);
      for (let rx = railOff; rx < w + 24; rx += 24) {
        pRect(snap(rx, 3), catwalkY - 12, 3, 12, '#252936');
      }

      // Subtle floating dust motes catching the cavern overhead floodlights
      for (const m of dustMotes) {
        const sx = Math.round(m.x - camX * 0.72);
        if (sx < -10 || sx > w + 10) continue;
        const my = Math.round(m.yNorm * groundY + Math.sin(elapsed * 1.4 + m.phase) * 8);
        const alpha = (0.14 + 0.16 * Math.abs(Math.sin(elapsed * 2 + m.phase))).toFixed(2);
        pRect(sx, my, 2, 2, `rgba(254, 243, 199, ${alpha})`);
      }

      // =====================================================================
      // 2. PRAÇA DE CONVIVÊNCIA DO D04 (x: 2154 .. 2914) + STONE GARDEN WALL
      // =====================================================================
      const plazaX = Math.round(PLAZA_START_X - camX);
      if (plazaX + PLAZA_WIDTH > -120 && plazaX < w + 120) {
        const wallH = 62;
        const wallY = groundY - wallH;
        pRect(plazaX - 10, wallY - 3, PLAZA_WIDTH + 20, wallH + 3, '#141013');
        pRect(plazaX - 8, wallY, PLAZA_WIDTH + 16, wallH, '#2e2b36');
        pRect(plazaX - 8, wallY, PLAZA_WIDTH + 16, 7, '#585366');
        for (let bx = plazaX; bx < plazaX + PLAZA_WIDTH; bx += 42) {
          pRect(bx, wallY + 7, 2, wallH - 7, '#1d1a24');
        }
        pRect(plazaX - 6, wallY - 18, PLAZA_WIDTH + 12, 3, '#252a38');
        for (let rx = plazaX; rx < plazaX + PLAZA_WIDTH; rx += 16) {
          pRect(rx, wallY - 16, 2, 16, '#252a38');
        }

        // Lush subterranean plaza tree rising behind the left-center garden wall
        const treeX = plazaX + 162;
        const treeY = groundY - 46;
        pRect(treeX - 10, treeY - 72, 20, 74, '#3b2418');
        pRect(treeX - 6, treeY - 70, 6, 70, '#593725');
        ctx.fillStyle = '#1b3b24';
        ctx.beginPath();
        ctx.arc(treeX, treeY - 96, 56, 0, Math.PI * 2);
        ctx.arc(treeX - 42, treeY - 78, 38, 0, Math.PI * 2);
        ctx.arc(treeX + 42, treeY - 80, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2d5c34';
        ctx.beginPath();
        ctx.arc(treeX - 8, treeY - 104, 44, 0, Math.PI * 2);
        ctx.arc(treeX + 26, treeY - 88, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4d8a42';
        ctx.beginPath();
        ctx.arc(treeX - 16, treeY - 114, 24, 0, Math.PI * 2);
        ctx.arc(treeX + 14, treeY - 106, 20, 0, Math.PI * 2);
        ctx.fill();

        // Hanging hydroponic planters above the plaza (floreira_suspensa.png)
        const hangY = Math.max(46, Math.round(h * 0.16));
        for (const ho of [190, 380, 570]) {
          const hx = plazaX + ho;
          pRect(hx - 24, 0, 2, hangY + 10, '#272433');
          pRect(hx + 24, 0, 2, hangY + 10, '#272433');
          drawStreetProp('floreira_suspensa', hx, hangY, 68, 'top');
        }

        // Plaza lampposts (poste_praca.png) + warm festive string lights
        const lampOffsets = [68, 248, 512, 692];
        let prevLX: number | null = null;
        for (const lo of lampOffsets) {
          const lx = plazaX + lo;
          drawStreetProp('poste_praca', lx, groundY + 2, 138, 'bottom');
          if (prevLX !== null) {
            drawSaggingLine(prevLX + 16, groundY - 116, lx - 16, groundY - 116, 16, '#141013');
            for (let bx = prevLX + 32; bx < lx - 24; bx += 28) {
              const t = (bx - prevLX) / Math.max(1, lx - prevLX);
              const by = Math.round(groundY - 116 + 4 * t * (1 - t) * 16);
              pRect(bx, by + 3, 4, 4, '#fef08a');
            }
          }
          prevLX = lx;
        }

        // Flower beds + park benches
        for (const bo of [112, 648]) {
          drawStreetProp('canteiro_folhas', plazaX + bo, groundY + 2, 46, 'bottom');
          drawStreetProp('banco_praca', plazaX + bo, groundY + 2, 38, 'bottom');
        }

        // Chess & coffee tables in the plaza
        drawCafeTable(plazaX + 260, groundY);
        drawCafeTable(plazaX + 500, groundY);

        // Tiered central fountain + animated cyan water sparkles
        const fCx = plazaX + 380;
        drawStreetProp('fonte_praca', fCx, groundY + 2, 104, 'bottom');
        pRect(fCx - 54, groundY, 108, 4, 'rgba(10, 8, 14, 0.45)');
        const spl = Math.floor(elapsed * 6) % 3;
        pRect(fCx - 2, groundY - 96 - spl * 2, 3, 4, 'rgba(165, 243, 252, 0.85)');
        pRect(fCx - 18, groundY - 68 + spl * 3, 3, 3, 'rgba(103, 232, 249, 0.72)');
        pRect(fCx + 16, groundY - 66 + ((spl + 1) % 3) * 3, 3, 3, 'rgba(103, 232, 249, 0.72)');

        // Corner sidewalk potted plants
        drawStreetProp('vaso_calcada', plazaX + 22, groundY + 2, 34, 'bottom');
        drawStreetProp('vaso_calcada', plazaX + PLAZA_WIDTH - 22, groundY + 2, 34, 'bottom');
      }

      // =====================================================================
      // 3. CONNECTING LOW STONE/BRICK GARDEN WALLS IN SMALL GAPS
      // =====================================================================
      drawConnectorWall(190, 206, camX, w, groundY);
      drawConnectorWall(520, 536, camX, w, groundY);
      drawConnectorWall(784, 800, camX, w, groundY);
      drawConnectorWall(1030, 1046, camX, w, groundY);
      drawConnectorWall(1342, 1358, camX, w, groundY);
      drawConnectorWall(1600, 1616, camX, w, groundY);
      drawConnectorWall(1840, 1856, camX, w, groundY);
      drawConnectorWall(2140, 2156, camX, w, groundY);
      drawConnectorWall(2912, 2928, camX, w, groundY);
      drawConnectorWall(3212, 3228, camX, w, groundY);
      drawConnectorWall(3548, 3564, camX, w, groundY);
      drawConnectorWall(3896, 3912, camX, w, groundY);
      drawConnectorWall(4190, 4206, camX, w, groundY);
      drawConnectorWall(4460, 4476, camX, w, groundY);
      drawConnectorWall(4748, 4764, camX, w, groundY);
      drawConnectorWall(5072, 5088, camX, w, groundY);

      // =====================================================================
      // 4. DECORATIVE RESIDENTIAL BUILDINGS (CRISP 3PX PROCEDURAL PIXEL ART)
      // =====================================================================
      for (const b of D04_DECORATIVE_BUILDINGS) {
        drawProceduralDecoBuilding(b, camX, w, groundY);
      }

      // =====================================================================
      // 5. INTERACTIVE DISTRITO 04 LANDMARKS (CRISP 3PX PROCEDURAL PIXEL ART)
      // =====================================================================
      for (const loc of D04_LOCATIONS) {
        const res = drawProceduralInteractiveLocation(loc, camX, w, groundY);

        // [E] Interaction Pill cleanly ABOVE the roofline
        if (nearbyLoc?.id === loc.id) {
          const sx = res ? res.sx : Math.round(loc.x - camX);
          const dw = res ? res.drawW : loc.width;
          const topY = res ? res.sy : groundY - loc.targetH;
          const bw = Math.max(154, loc.prompt.length * 7.6 + 22);
          const bx = Math.round(sx + dw / 2 - bw / 2);
          const by = Math.max(10, topY - 28);
          pRect(bx - 2, by - 2, bw + 4, 24, '#141013');
          pRect(bx, by, bw, 20, 'rgba(20, 16, 28, 0.94)');
          pRect(bx, by, bw, 3, loc.color);
          ctx.fillStyle = '#FEF3C7';
          ctx.font = 'bold 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(loc.prompt, Math.round(sx + dw / 2), by + 14);
        }
      }

      // =====================================================================
      // 6. CONTINUOUS SOLID STONE SIDEWALK & CURB
      // =====================================================================
      pRect(0, groundY, w, h - groundY, '#2e2c36');
      pRect(0, groundY, w, 4, '#5a5568');
      pRect(0, groundY + 4, w, 2, '#141013');
      const tileW = 48;
      const tileOff = -(camX % tileW);
      for (let tx = tileOff - tileW; tx < w + tileW; tx += tileW) {
        pRect(tx, groundY + 6, tileW - 2, 16, '#383542');
        pRect(tx + 24, groundY + 24, tileW - 2, 16, '#322f3c');
      }
      pRect(0, groundY + 42, w, 4, '#524e5e');
      pRect(0, groundY + 46, w, 2, '#141013');
      pRect(0, groundY + 48, w, Math.max(0, h - (groundY + 48)), '#1b1922');

      // =====================================================================
      // 7. DISTRICT 04 NEIGHBORS (Gustavo Viselner Silhouettes — Full ~65px Scale)
      // =====================================================================
      for (const npc of npcsRuntimeRef.current) {
        const sx = Math.round(npc.curX - camX);
        if (sx < -60 || sx > w + 60) continue;
        drawViselnerNeighbor(sx, groundY, npc, nearbyNpc?.id === npc.id);
      }

      // =====================================================================
      // 8. PROTAGONIST CARVALHO JR. (createPlayerSpriteSheet — Exact D03 ~68px Scale)
      // =====================================================================
      {
        const pl = playerRef.current;
        const sx = Math.round(pl.x - camX);
        const PX = 1.55;
        const drawW = spriteSheet.width * PX;
        const drawH = spriteSheet.height * PX;
        const frames = spriteSheet[pl.state] || spriteSheet.idle;
        let frameIdx = 0;
        if (pl.state === 'walk' || pl.state === 'run') {
          frameIdx = Math.floor((pl.frame / 16) * frames.length) % frames.length;
        } else {
          frameIdx = pl.frame >= 8 ? 1 : 0;
        }
        pRect(sx - 16, groundY, 32, 4, 'rgba(0, 0, 0, 0.45)');
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(sx, Math.round(groundY - drawH + 2));
        if (pl.facing < 0) ctx.scale(-1, 1);
        ctx.drawImage(frames[frameIdx], -Math.floor(drawW / 2), 0, drawW, drawH);
        ctx.restore();
      }
    };

    const update = (dt: number, w: number) => {
      elapsed += dt;

      // Move patrolling D04 neighbors
      for (const npc of npcsRuntimeRef.current) {
        if (npc.isStationary || npc.speed <= 0) continue;
        if (npc.pauseTimer > 0) {
          npc.pauseTimer -= dt;
          continue;
        }
        npc.curX += npc.dir * npc.speed * dt;
        npc.walkPhase += dt * 7;
        if (npc.curX <= npc.minX) {
          npc.curX = npc.minX;
          npc.dir = 1;
          npc.pauseTimer = 1.4;
        } else if (npc.curX >= npc.maxX) {
          npc.curX = npc.maxX;
          npc.dir = -1;
          npc.pauseTimer = 1.4;
        }
      }

      // Player horizontal movement
      const pl = playerRef.current;
      if (!pausedRef.current) {
        const k = keysRef.current;
        const t = touchInputRef.current;
        const keyDir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
        const moveDir = keyDir !== 0 ? keyDir : t.dir;
        const running = k.shift || t.run;
        if (moveDir !== 0) {
          pl.facing = moveDir;
          const speed = running ? 285 : 175;
          pl.vx = moveDir * speed;
          pl.x = Math.max(80, Math.min(WORLD_WIDTH - 80, pl.x + pl.vx * dt));
          pl.state = running ? 'run' : 'walk';
          pl.frameTimer += dt * (running ? 18 : 12);
          if (pl.frameTimer >= 1) {
            pl.frame = (pl.frame + 1) % 16;
            pl.frameTimer = 0;
          }
        } else {
          pl.vx = 0;
          pl.state = 'idle';
          pl.frameTimer += dt * 3;
          if (pl.frameTimer >= 1) {
            pl.frame = (pl.frame + 1) % 16;
            pl.frameTimer = 0;
          }
        }
      }

      // Smooth camera follow
      const targetCam = Math.max(0, Math.min(WORLD_WIDTH - w, pl.x - w * 0.45));
      camXRef.current += (targetCam - camXRef.current) * Math.min(1, dt * 8);

      // Detect nearby location & neighbor
      const foundLoc = D04_LOCATIONS.find((l) => pl.x >= l.x - 16 && pl.x <= l.x + l.width + 16) || null;
      if ((foundLoc?.id ?? null) !== lastNearbyLocId) {
        lastNearbyLocId = foundLoc?.id ?? null;
        setNearbyLoc(foundLoc);
      }
      const foundNpc = npcsRuntimeRef.current.find((n) => Math.abs(n.curX - pl.x) < 58) || null;
      if ((foundNpc?.id ?? null) !== lastNearbyNpcId) {
        lastNearbyNpcId = foundNpc?.id ?? null;
        setNearbyNpc(foundNpc);
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const parent = canvas.parentElement;
      const w = Math.max(1, parent ? parent.clientWidth : window.innerWidth);
      const h = Math.max(1, parent ? parent.clientHeight : window.innerHeight - 46);
      syncHiDpiCanvas(canvas, ctx, w, h, parent ?? canvas);

      update(dt, w);
      draw(w, h);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [showHomeScene, nearbyLoc, nearbyNpc]);

  // Click on canvas to interact with visible NPCs or buildings
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (pausedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const worldX = e.clientX - rect.left + camXRef.current;
    const clickY = e.clientY - rect.top;
    const groundY = rect.height - 72;

    const clickedNpc = npcsRuntimeRef.current.find(
      (n) => Math.abs(worldX - n.curX) <= 28 && clickY >= groundY - 76 && clickY <= groundY + 10
    );
    if (clickedNpc) {
      playStepClick();
      setSelectedNpc(clickedNpc);
      setDialogueReply(null);
      return;
    }

    const clickedLoc = D04_LOCATIONS.find(
      (l) => worldX >= l.x && worldX <= l.x + l.width && clickY >= groundY - l.targetH && clickY <= groundY + 12
    );
    if (clickedLoc) {
      openLocation(clickedLoc);
    }
  };

  // Shop / Service handlers
  const handleBuyItem = (label: string, cost: number, stamGain: number, hours = 0) => {
    if (money < cost) {
      playErrorBuzz();
      onNotify(`Créditos insuficientes para ${label} (custa Cr$ ${cost}).`);
      return;
    }
    onUpdateMoney(-cost);
    onRestoreStamina(stamGain);
    if (hours > 0) onAdvanceTime(hours);
    playCoinChime();
    onNotify(`${label} adquirido! (-Cr$ ${cost} · +${stamGain} Fôlego${hours > 0 ? ` · +${hours}h` : ''}).`);
  };

  const handleSelectNpcChoice = (choice: District04NpcChoice) => {
    if (!selectedNpc) return;
    setDialogueReply(choice.reply);
    if (choice.affinityDelta) {
      setNpcAffinity((prev) => ({
        ...prev,
        [selectedNpc.id]: Math.min(100, (prev[selectedNpc.id] ?? 55) + (choice.affinityDelta || 0)),
      }));
    }
    if (choice.moodDelta) {
      setNpcMood((prev) => ({
        ...prev,
        [selectedNpc.id]: Math.min(100, (prev[selectedNpc.id] ?? 75) + (choice.moodDelta || 0)),
      }));
    }
  };

  if (showHomeScene) {
    return (
      <PlayerHomeScene
        money={money}
        hour={hour}
        minute={minute}
        day={day}
        stamina={stamina}
        maxStamina={maxStamina}
        supplies={supplies}
        playerName={playerName}
        onClose={() => setShowHomeScene(false)}
        onAdvanceTime={onAdvanceTime}
        onRestoreStamina={onRestoreStamina}
        onNotify={onNotify}
      />
    );
  }

  const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  const renderHighlightedText = (raw: string) =>
    parseDialogueSegments(raw).map((seg, i) =>
      seg.isKeyword ? (
        <span key={i} style={{ color: '#50C8C2', fontWeight: 700 }}>
          {seg.text}
        </span>
      ) : (
        <React.Fragment key={i}>{seg.text}</React.Fragment>
      )
    );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 850,
        display: 'flex',
        flexDirection: 'column',
        background: '#0f121c',
      }}
    >
      {/* COMPACT TOP HUD BAR */}
      <header
        className="um-d04-header"
        style={{
          height: 46,
          background: 'rgba(15, 13, 22, 0.96)',
          borderBottom: '2px solid #352e44',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 12,
          color: '#FEF3C7',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: '"Pixelify Sans", monospace', fontSize: 15, fontWeight: 700, color: '#f05d4e' }}>
            DISTRITO 04 · CONVIVÊNCIA E MORADIAS
          </span>
          <span style={{ color: '#475569' }}>|</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#50C8C2' }}>
            <Clock size={13} />
            Dia {day} · {formattedTime}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#E29A3C', fontWeight: 700 }}>
            <Coins size={13} />
            Cr$ {money.toLocaleString('pt-BR')}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Zap size={13} color="#7cc447" />
            <span style={{ width: 68, height: 8, background: '#141013', border: '1px solid #475569', display: 'inline-block' }}>
              <span
                style={{
                  display: 'block',
                  height: '100%',
                  width: `${Math.min(100, Math.round((stamina / Math.max(1, maxStamina)) * 100))}%`,
                  background: stamina < 25 ? '#ef4444' : '#7cc447',
                }}
              />
            </span>
            <span style={{ fontSize: 11 }}>{Math.round(stamina)}%</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="um-d04-kbd-hint" style={{ fontSize: 10, color: '#94a3b8', marginRight: 6 }}>
            [A/D] Andar · [Shift] Correr · [E] Entrar/Falar
          </span>
          {onOpenGuide && (
            <button type="button" className="um-train-action-btn um-train-btn-secondary" onClick={onOpenGuide}>
              <HelpCircle size={13} />
              <span>Guia</span>
            </button>
          )}
          <button type="button" className="um-train-action-btn um-train-btn-secondary" onClick={onOpenMap}>
            <MapPin size={13} />
            <span>Mapa</span>
          </button>
          <button type="button" className="um-train-action-btn um-train-btn-amber" onClick={onEnterTrainToD03}>
            <TrainFront size={13} />
            <span>Voltar p/ Metrô (D03)</span>
          </button>
        </div>
      </header>

      {/* FULLSCREEN EXPLORABLE CANVAS */}
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden', touchAction: 'manipulation' }}>
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          style={{ width: '100%', height: '100%', display: 'block', imageRendering: 'auto', cursor: 'pointer', touchAction: 'manipulation' }}
        />

        {(() => {
          const npcRuntime = nearbyNpc ? npcsRuntimeRef.current.find((n) => n.id === nearbyNpc.id) : null;
          const prioritizeNpc = Boolean(
            npcRuntime && (!nearbyLoc || Math.abs(npcRuntime.curX - playerRef.current.x) < 42)
          );
          const interactLabel = prioritizeNpc
            ? (nearbyNpc?.name ?? null)
            : nearbyLoc
              ? nearbyLoc.sign
              : (nearbyNpc?.name ?? null);
          const interactKind = prioritizeNpc
            ? ('npc' as const)
            : nearbyLoc
              ? ('location' as const)
              : nearbyNpc
                ? ('npc' as const)
                : null;
          return (
            <MobileStreetControls
              visible={!showHomeScene && !activeModal && !selectedNpc}
              forceShow={forceTouchControls}
              onMoveChange={(dir, running) => {
                touchInputRef.current = { dir, run: running };
              }}
              onInteract={triggerD04Interact}
              interactLabel={interactLabel}
              interactKind={interactKind}
              tired={false}
            />
          );
        })()}

        {/* SERVICE MODALS (Padaria, Consultório, Cinema/Teatro, Bar Familiar) */}
        {activeModal && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(8, 6, 14, 0.76)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 40,
              padding: 16,
            }}
            onClick={() => setActiveModal(null)}
          >
            <div
              style={{
                width: 'min(520px, 94%)',
                background: '#161221',
                border: '2px solid #E29A3C',
                boxShadow: '0 16px 40px rgba(0,0,0,0.85)',
                padding: '18px 22px',
                fontFamily: '"JetBrains Mono", monospace',
                color: '#FEF3C7',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {activeModal === 'padaria_bairro' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f29544', fontFamily: '"Pixelify Sans", monospace', fontSize: 20 }}>
                      <Coffee size={20} />
                      <span>PADARIA & CAFÉ DO BLOCO</span>
                    </div>
                    <button type="button" className="um-train-dialogue-close" onClick={() => setActiveModal(null)}>
                      <X size={15} />
                    </button>
                  </div>
                  <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5, marginBottom: 14 }}>
                    Aroma de fornalha a vapor e chicória recém-tostada. Ideal para recarregar as energias antes de voltar ao Box 07.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button
                      type="button"
                      className="um-train-choice-btn"
                      onClick={() => handleBuyItem('Café de Chicória', 12, 35)}
                    >
                      <Coffee size={14} className="text-amber" />
                      <span>Café de Chicória Tostada — Cr$ 12 (+35 Fôlego)</span>
                    </button>
                    <button
                      type="button"
                      className="um-train-choice-btn"
                      onClick={() => handleBuyItem('Pão Quente do Subsolo', 20, 60)}
                    >
                      <Sparkles size={14} className="text-amber" />
                      <span>Pão Quente do Subsolo — Cr$ 20 (+60 Fôlego)</span>
                    </button>
                  </div>
                </>
              )}

              {activeModal === 'consultorio_d04' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#38bdf8', fontFamily: '"Pixelify Sans", monospace', fontSize: 20 }}>
                      <Stethoscope size={20} />
                      <span>CONSULTÓRIO PÚBLICO D04</span>
                    </div>
                    <button type="button" className="um-train-dialogue-close" onClick={() => setActiveModal(null)}>
                      <X size={15} />
                    </button>
                  </div>
                  <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5, marginBottom: 14 }}>
                    Atendimento comunitário do setor residencial: inalação de oxigênio filtrado, soro mineral e descanso clínico supervisionado.
                  </p>
                  <button
                    type="button"
                    className="um-train-choice-btn"
                    style={{ width: '100%', borderColor: '#38bdf8', color: '#bae6fd' }}
                    onClick={() => {
                      handleBuyItem('Descanso Clínico Total', 25, maxStamina, 1);
                      setActiveModal(null);
                    }}
                  >
                    <Stethoscope size={14} />
                    <span>Descanso Clínico Completo — Cr$ 25 (100% Fôlego · +1h)</span>
                  </button>
                </>
              )}

              {activeModal === 'cinema_teatro_d04' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#c084fc', fontFamily: '"Pixelify Sans", monospace', fontSize: 20 }}>
                      <Film size={20} />
                      <span>CINE & TEATRO DA BAIXA</span>
                    </div>
                    <button type="button" className="um-train-dialogue-close" onClick={() => setActiveModal(null)}>
                      <X size={15} />
                    </button>
                  </div>
                  <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5, marginBottom: 12 }}>
                    Programação cultural de Nova Liberdade. Escolha uma sessão para relaxar e mergulhar na memória cultural da cidade:
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {CULTURAL_SHOWS.map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        className="um-train-choice-btn"
                        style={{ borderColor: '#a855f7' }}
                        onClick={() => {
                          if (money < sh.cost) {
                            playErrorBuzz();
                            onNotify(`Créditos insuficientes para o ingresso (Cr$ ${sh.cost}).`);
                            return;
                          }
                          onUpdateMoney(-sh.cost);
                          onRestoreStamina(sh.staminaGain);
                          onAdvanceTime(1);
                          playCoinChime();
                          setCulturalStory(sh.story);
                          onNotify(`Você assistiu "${sh.title}" (-Cr$ ${sh.cost} · +${sh.staminaGain} Fôlego · +1h).`);
                        }}
                      >
                        {sh.id === 'pelicula_16mm' ? <Film size={14} /> : <Music size={14} />}
                        <span>
                          {sh.title} — Cr$ {sh.cost} (+{sh.staminaGain} Fôlego · +1h)
                        </span>
                      </button>
                    ))}
                  </div>
                  {culturalStory && (
                    <div
                      style={{
                        marginTop: 14,
                        padding: 12,
                        background: 'rgba(168, 85, 247, 0.12)',
                        border: '1px solid #a855f7',
                        fontSize: 12,
                        lineHeight: 1.55,
                        color: '#f3e8ff',
                      }}
                    >
                      "{culturalStory}"
                    </div>
                  )}
                </>
              )}

              {activeModal === 'bar_familiar_d04' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f59e0b', fontFamily: '"Pixelify Sans", monospace', fontSize: 20 }}>
                      <Beer size={20} />
                      <span>BAR FAMILIAR DA PRAÇA</span>
                    </div>
                    <button type="button" className="um-train-dialogue-close" onClick={() => setActiveModal(null)}>
                      <X size={15} />
                    </button>
                  </div>
                  <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5, marginBottom: 12 }}>
                    Ambiente tranquilo onde mecânicos, comerciantes e moradores trocam novidades sobre os sete distritos.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button
                      type="button"
                      className="um-train-choice-btn"
                      onClick={() => handleBuyItem('Suco / Chope Artesanal', 15, 20)}
                    >
                      <Beer size={14} className="text-amber" />
                      <span>Pedir Suco / Chope Artesanal — Cr$ 15 (+20 Fôlego)</span>
                    </button>
                    <button
                      type="button"
                      className="um-train-choice-btn"
                      onClick={() => {
                        playStepClick();
                        setBarRumor(BAR_RUMORS[Math.floor(Math.random() * BAR_RUMORS.length)]);
                      }}
                    >
                      <Volume2 size={14} className="text-cyan" />
                      <span>Ouvir Rumores do Mercado (D03 & outros distritos)</span>
                    </button>
                  </div>
                  {barRumor && (
                    <div
                      style={{
                        marginTop: 14,
                        padding: 12,
                        background: 'rgba(226, 154, 60, 0.12)',
                        border: '1px solid #E29A3C',
                        fontSize: 12,
                        lineHeight: 1.55,
                        color: '#FEF3C7',
                      }}
                    >
                      "{barRumor}"
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* BOTTOM-DOCKED INDUSTRIAL NEIGHBOR DIALOGUE DRAWER */}
        {selectedNpc && (
          <div className="um-train-dialogue-drawer">
            <div className="um-train-dialogue-inner">
              <div className="um-train-rivet um-rivet-tl" />
              <div className="um-train-rivet um-rivet-tr" />
              <div className="um-train-rivet um-rivet-bl" />
              <div className="um-train-rivet um-rivet-br" />

              <div className="um-train-dialogue-content">
                <div className="um-train-dialogue-portrait-wrap" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
                  <PixelDialoguePortrait
                    name={selectedNpc.name}
                    archetype={selectedNpc.archetype}
                    coatColor={selectedNpc.coatColor}
                    skinColor={selectedNpc.skinColor}
                    size={84}
                  />
                  <div style={{ opacity: 0.85 }}>
                    <PixelPlayerPortrait size={44} name={playerName} showFrame />
                  </div>
                </div>

                <div className="um-train-dialogue-main">
                  <div className="um-train-dialogue-header">
                    <div className="um-train-dialogue-title-grp">
                      <span className="um-train-npc-name">{selectedNpc.name}</span>
                      <span className="um-train-npc-prof">{selectedNpc.profession}</span>
                    </div>

                    <div className="um-train-npc-stats">
                      <div className="um-train-stat-item">
                        <span className="um-stat-kicker">Humor</span>
                        <div className="um-stat-bar">
                          <div className="um-stat-fill um-fill-mood" style={{ width: `${npcMood[selectedNpc.id] ?? 75}%` }} />
                        </div>
                        <span className="um-stat-val">{npcMood[selectedNpc.id] ?? 75}%</span>
                      </div>
                      <div className="um-train-stat-item">
                        <span className="um-stat-kicker">Afinidade</span>
                        <div className="um-stat-bar">
                          <div className="um-stat-fill um-fill-trust" style={{ width: `${npcAffinity[selectedNpc.id] ?? 55}%` }} />
                        </div>
                        <span className="um-stat-val">{npcAffinity[selectedNpc.id] ?? 55}%</span>
                      </div>
                      <button
                        type="button"
                        className="um-train-dialogue-close"
                        onClick={() => {
                          setSelectedNpc(null);
                          setDialogueReply(null);
                        }}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="um-train-lore-note">
                    <Info size={12} className="text-amber" />
                    <span>Rumor local: {selectedNpc.rumor}</span>
                  </div>

                  <div className="um-train-speech-bubble">
                    <p className="um-train-speech-text">"{renderHighlightedText(selectedNpc.greeting)}"</p>
                    {dialogueReply && (
                      <div className="um-train-reply-box">
                        <span className="um-reply-speaker">{selectedNpc.name}:</span>
                        <p className="um-reply-text">"{renderHighlightedText(dialogueReply)}"</p>
                      </div>
                    )}
                  </div>

                  <div className="um-train-choices-wrap">
                    <span className="um-train-choices-kicker">Conversar com {selectedNpc.name}:</span>
                    <div className="um-train-choices-grid">
                      {selectedNpc.choices.map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          className="um-train-choice-btn"
                          onClick={() => handleSelectNpcChoice(ch)}
                        >
                          <ChevronRight size={14} className="text-cyan" />
                          <span>{ch.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
