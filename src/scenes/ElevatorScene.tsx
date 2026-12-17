import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ChevronRight,
  Info,
  Sparkles,
  Lock,
} from 'lucide-react';
import { playDoorEnter, playErrorBuzz, playStepClick } from '../engine/sfx';
import { syncHiDpiCanvas } from '../engine/canvasCrisp';
import {
  deriveProfileFromPlayerAppearance,
  drawUnifiedCharacter,
  type UnifiedCharacterProfile,
} from '../engine/unifiedCharacter';
import { PixelDialoguePortrait, PixelPlayerPortrait } from '../components/PixelSprites';
import { PlayerHomeScene } from './PlayerHomeScene';

export interface ElevatorSceneProps {
  elevatorId?: 'elevador_meio' | 'elevador';
  initialDistrict?: number; // padrão: 3 (D3 Comércio)
  money: number;
  hour: number;
  minute: number;
  day: number;
  playerName: string;
  onClose: () => void;
  onOpenMap?: () => void;
  onAdvanceTime: (hours: number) => void;
  onNotify: (msg: string) => void;
  onDisembarkDistrict?: (districtNumber: number) => void;
  // Optional backward-compat props for SubterraneanMapModal
  targetDistrict?: number;
  onArriveDistrict?: (districtNumber: number) => void;
  stamina?: number;
  maxStamina?: number;
}

type ElevatorPhase = 'docked' | 'closing_doors' | 'moving_up' | 'moving_down' | 'opening_doors';

interface DistrictSpec {
  num: number;
  code: string;
  shortName: string;
  fullName: string;
  depthM: number;
  accent: string;
  lobbyBg: string;
  lobbyLight: string;
  openAccess: boolean;
  accessNote: string;
}

const DISTRICTS: DistrictSpec[] = [
  {
    num: 1,
    code: 'D1',
    shortName: 'Armazéns',
    fullName: 'DISTRITO 01 · ARMAZÉNS E ABASTECIMENTO',
    depthM: 40,
    accent: '#7cc447',
    lobbyBg: '#1c241b',
    lobbyLight: '#bef264',
    openAccess: false,
    accessNote: 'OBRAS DE REFORÇO NOS SILOS — ACESSO EXTERNO RESTRITO A CARAVANAS.',
  },
  {
    num: 2,
    code: 'D2',
    shortName: 'Elite',
    fullName: 'DISTRITO 02 · RESIDENCIAL SUPERIOR',
    depthM: 95,
    accent: '#50C8C2',
    lobbyBg: '#16242b',
    lobbyLight: '#a5f3fc',
    openAccess: false,
    accessNote: 'POSTO DE TRIAGEM DO CONSELHO — CREDENCIAL ADMINISTRATIVA EXIGIDA.',
  },
  {
    num: 3,
    code: 'D3',
    shortName: 'Comércio',
    fullName: 'DISTRITO 03 · COMÉRCIO E SERVIÇOS',
    depthM: 150,
    accent: '#E29A3C',
    lobbyBg: '#261d19',
    lobbyLight: '#fde68a',
    openAccess: true,
    accessNote: 'ACESSO LIBERADO — RUA COMERCIAL & BOX 07.',
  },
  {
    num: 4,
    code: 'D4',
    shortName: 'Moradias',
    fullName: 'DISTRITO 04 · MORADIAS E CONVIVÊNCIA',
    depthM: 205,
    accent: '#f05d4e',
    lobbyBg: '#241a22',
    lobbyLight: '#fca5a5',
    openAccess: true,
    accessNote: 'ACESSO LIBERADO — BLOCO HABITACIONAL B-04 (SUA CASA).',
  },
  {
    num: 5,
    code: 'D5',
    shortName: 'Segurança',
    fullName: 'DISTRITO 05 · SEGURANÇA E INDÚSTRIA',
    depthM: 260,
    accent: '#DC2626',
    lobbyBg: '#21181c',
    lobbyLight: '#f87171',
    openAccess: false,
    accessNote: 'ALA INDUSTRIAL EM VISTORIA — ACESSO RESTRITO À GUARDA DISTRITAL.',
  },
  {
    num: 6,
    code: 'D6',
    shortName: 'Operários',
    fullName: 'DISTRITO 06 · BAIRROS OPERÁRIOS',
    depthM: 320,
    accent: '#d97706',
    lobbyBg: '#211b18',
    lobbyLight: '#fbbf24',
    openAccess: false,
    accessNote: 'MANUTENÇÃO NA ADUTORA DO SETOR — PASSARELA EM OBRAS.',
  },
  {
    num: 7,
    code: 'D7',
    shortName: 'Profundo',
    fullName: 'DISTRITO 07 · INFRAESTRUTURA PROFUNDA',
    depthM: 380,
    accent: '#38bdf8',
    lobbyBg: '#121e28',
    lobbyLight: '#7dd3fc',
    openAccess: false,
    accessNote: 'SALA DE TURBINAS & DESSALINIZADORA — EXIGE EPI TÉCNICO.',
  },
];

interface ElevatorPassenger {
  id: string;
  name: string;
  profession: string;
  archetype: string;
  coatColor: string;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hairColor: string;
  hatStyle: 'operator_cap' | 'hardhat' | 'guard_cap' | 'bun' | 'beanie' | 'short_hair';
  mood: number;
  trust: number;
  loreNote: string;
  floors: number[]; // Floors where this NPC rides
  slotX: number; // Relative X inside 1024-wide central cabin
  initialSpeech: string;
  dialogueChoices: {
    label: string;
    reply: string;
    gainTrust?: number;
  }[];
}

const ELEVATOR_NPCS: ElevatorPassenger[] = [
  {
    id: 'ascensorista_arnaldo',
    name: 'Seu Arnaldo',
    profession: 'Ascensorista Veterano · Poço Central',
    archetype: 'Operador do Elevador',
    coatColor: '#253142',
    shirtColor: '#cbd5e1',
    pantsColor: '#181e29',
    skinColor: '#d9a077',
    hairColor: '#94a3b8',
    hatStyle: 'operator_cap',
    mood: 82,
    trust: 70,
    loreNote: 'Opera os cabos de aço do Poço D1–D7 há 28 anos. Conhece cada rangido da polia pelo ouvido.',
    floors: [1, 2, 3, 4, 5, 6, 7],
    slotX: 162,
    initialSpeech:
      'Segure no corrimão, jovem Carvalho! Os cabos foram engraxados de madrugada, mas entre o D4 e o D6 a corrente de ar sempre balança um pouco a gaiola.',
    dialogueChoices: [
      {
        label: 'Como está a carga de energia nos elevadores hoje?',
        reply:
          'A dessalinizadora do D7 puxou 60% da rede de manhã, então o motor dá uma piscada na luz quando passa pelo nível -320m. Nada que a alavanca manual não segure.',
        gainTrust: 5,
      },
      {
        label: 'Qual andar está mais movimentado hoje?',
        reply:
          'O Distrito 03 ferve com os mercadores da praça, e no fim da tarde o D4 enche de famílias voltando pra casa. O pessoal do D2 só desce de escolta.',
        gainTrust: 5,
      },
    ],
  },
  {
    id: 'operario_valdemar',
    name: 'Valdemar',
    profession: 'Operário de Tuneladora · D07',
    archetype: 'Trabalhador Pesado',
    coatColor: '#7c4324',
    shirtColor: '#475569',
    pantsColor: '#272c38',
    skinColor: '#9c5a2e',
    hairColor: '#1c1917',
    hatStyle: 'hardhat',
    mood: 64,
    trust: 50,
    loreNote: 'Sobe do nível -380m coberto de pó de basalto após 10 horas de turno nas turbinas.',
    floors: [1, 5, 6, 7],
    slotX: 676,
    initialSpeech:
      'Ufa... finalmente subindo desse forno lá de baixo. O barulho das turbinas do D7 fica zumbindo no ouvido até a hora de dormir.',
    dialogueChoices: [
      {
        label: 'Há peças sobrando lá embaixo no D7?',
        reply:
          'Peça boa tem de monte nos galpões, o difícil é passar na revista do D5 sem guia assinada. Quando sobra rolamento de bronze, eu vendo pros coletores do D3.',
        gainTrust: 6,
      },
      {
        label: 'O racionamento de água vai afetar o D6 de novo?',
        reply:
          'Se a bomba 4 não parar de vazar, hoje à noite o D6 fica seco até as cinco da manhã. A gente vive consertando tubo com arame e fé.',
      },
    ],
  },
  {
    id: 'guarda_helena',
    name: 'Cabo Helena',
    profession: 'Patrulha de Controle Distrital',
    archetype: 'Guarda Distrital',
    coatColor: '#1e334a',
    shirtColor: '#334155',
    pantsColor: '#131d2b',
    skinColor: '#c9926b',
    hairColor: '#271c19',
    hatStyle: 'guard_cap',
    mood: 58,
    trust: 45,
    loreNote: 'Monitora o trânsito entre os níveis administrativos do D2 e as oficinas do D5.',
    floors: [2, 3, 5],
    slotX: 774,
    initialSpeech:
      'Documentos em ordem, cidadão? O Conselho reforçou a vistoria nos acessos do Distrito 02 e nas fábricas do D5 nesta semana.',
    dialogueChoices: [
      {
        label: 'O comércio no Distrito 03 está tranquilo?',
        reply:
          'Dentro do normal. Só ficamos de olho nos leilões clandestinos perto da doca e no pessoal que tenta subir sucata sem registro pro D2.',
        gainTrust: 5,
      },
      {
        label: 'Quando liberam a passagem pros demais distritos?',
        reply:
          'Assim que a equipe técnica concluir a inspeção estrutural dos acessos. Por enquanto, o trânsito civil livre é entre o D3 e o D4.',
      },
    ],
  },
  {
    id: 'moradora_clara',
    name: 'Dona Clara',
    profession: 'Moradora do Bloco B-04 · D04',
    archetype: 'Vizinha do D04',
    coatColor: '#6e323c',
    shirtColor: '#e2d7c5',
    pantsColor: '#2a2433',
    skinColor: '#b57b52',
    hairColor: '#1e191a',
    hatStyle: 'bun',
    mood: 88,
    trust: 68,
    loreNote: 'Mora dois andares abaixo do apartamento herdado do Avô Carvalho no Bloco B-04.',
    floors: [3, 4, 6],
    slotX: 684,
    initialSpeech:
      'Oi, Davi! Voltando pro Bloco B-04? Comprei pão de cevada fresquinho nas barracas do Distrito 03 antes de subir.',
    dialogueChoices: [
      {
        label: 'Como estão as coisas no nosso bloco no D4?',
        reply:
          'Tudo em paz! Só o varal do fosso que balançou forte hoje quando ligaram o exaustor grande. Ah, deixaram o boletim do condomínio debaixo da sua porta.',
        gainTrust: 8,
      },
      {
        label: 'A senhora prefere o elevador ou o metrô?',
        reply:
          'O metrô é mais rápido quando estou sem sacola, mas no elevador com o Seu Arnaldo a gente sempre descobre as novidades de todos os sete andares!',
        gainTrust: 5,
      },
    ],
  },
  {
    id: 'comerciante_silvio',
    name: 'Sílvio da Doca',
    profession: 'Mercador de Peças & Suprimentos',
    archetype: 'Comerciante',
    coatColor: '#3e4d3a',
    shirtColor: '#d6c7a9',
    pantsColor: '#25262e',
    skinColor: '#d9a077',
    hairColor: '#3b2618',
    hatStyle: 'beanie',
    mood: 76,
    trust: 55,
    loreNote: 'Circula entre os armazéns do D1 e as bancas do D3 negociando válvulas e alimentos.',
    floors: [1, 2, 3, 4],
    slotX: 774,
    initialSpeech:
      'Olha só o dono do Box 07! Se aparecer algum relógio pré-guerra ou válvula de cobre na sua bancada, me avisa que pago bem.',
    dialogueChoices: [
      {
        label: 'Como está o abastecimento vindo do D1?',
        reply:
          'Os silos do Distrito 01 estão cheios, mas a fila nos túneis de carga atrasou duas caravanas hoje. Quem tem estoque no D3 vai lucrar bem.',
        gainTrust: 5,
      },
      {
        label: 'Algum rumor quente circulando nos elevadores?',
        reply:
          'Dizem que o campeão da Arena N-3 vai defender o cinturão no fim de semana — e que gente graúda do D2 já mandou apostar por baixo dos panos!',
        gainTrust: 5,
      },
    ],
  },
];

const ELEVATOR_RUMORS = [
  'Os cabos do Elevador Central suportam 14 toneladas, mas o contrapeso de ferro fundido treme toda vez que passa pelos túneis do D5.',
  'O Distrito 04 (Moradias) fica a -205m de profundidade, exatamente no mesmo nível geológico de ventilação da praça do D3.',
  'O Distrito 07 (-380m) abriga a Dessalinizadora 24h que abastece toda Nova Liberdade.',
  'Moradores dizem que há uma porta de manutenção selada entre o D1 e a superfície — só o Conselho tem a chave.',
];

// ============================================================================
// PIXEL ART PRIMITIVES (2PX GRID SNAP) & SYNTHESIZED ELEVATOR AUDIO
// ============================================================================
const P = 2;
const OUT = '#141013';

function snap(v: number): number {
  return Math.round(v / P) * P;
}

function pRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(snap(x), snap(y), Math.max(P, snap(w)), Math.max(P, snap(h)));
}

function pBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = OUT,
  topHl?: string,
  botSh?: string
) {
  const sx = snap(x);
  const sy = snap(y);
  const sw = Math.max(P * 2, snap(w));
  const sh = Math.max(P * 2, snap(h));
  ctx.fillStyle = outline;
  ctx.fillRect(sx, sy, sw, sh);
  if (sw > P * 2 && sh > P * 2) {
    ctx.fillStyle = fill;
    ctx.fillRect(sx + P, sy + P, sw - P * 2, sh - P * 2);
    if (topHl) {
      ctx.fillStyle = topHl;
      ctx.fillRect(sx + P, sy + P, sw - P * 2, P);
    }
    if (botSh) {
      ctx.fillStyle = botSh;
      ctx.fillRect(sx + P, sy + sh - P * 2, sw - P * 2, P);
    }
  }
}

function pTrap(
  ctx: CanvasRenderingContext2D,
  cxTop: number,
  wTop: number,
  yTop: number,
  cxBot: number,
  wBot: number,
  yBot: number,
  color: string
) {
  ctx.fillStyle = color;
  const ys = snap(yTop);
  const ye = snap(yBot);
  for (let y = ys; y < ye; y += P) {
    const t = (y - ys) / Math.max(P, ye - ys);
    const cx = cxTop + (cxBot - cxTop) * t;
    const w = wTop + (wBot - wTop) * t;
    const x0 = snap(cx - w / 2);
    const x1 = snap(cx + w / 2);
    if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, P);
  }
}

function pEllipse(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, color: string) {
  ctx.fillStyle = color;
  const y0 = snap(cy - ry);
  const y1 = snap(cy + ry);
  for (let y = y0; y <= y1; y += P) {
    const t = (y + P / 2 - cy) / ry;
    if (t < -1 || t > 1) continue;
    const half = rx * Math.sqrt(1 - t * t);
    const x0 = snap(cx - half);
    const x1 = snap(cx + half);
    if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, P);
  }
}

function pStepLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  color: string
) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / P));
  ctx.fillStyle = color;
  const tw = Math.max(P, snap(thickness));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    ctx.fillRect(snap(x0 + (x1 - x0) * t), snap(y0 + (y1 - y0) * t), tw, tw);
  }
}

// Synthesized Web Audio elevator arrival ding & motor hum controller
let elevAudioCtx: AudioContext | null = null;
function getElevAudioCtx(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!elevAudioCtx) elevAudioCtx = new AudioCtx();
    if (elevAudioCtx.state === 'suspended') {
      elevAudioCtx.resume().catch(() => {});
    }
    return elevAudioCtx;
  } catch {
    return null;
  }
}

function playElevatorDing() {
  const ctx = getElevAudioCtx();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime;
    const partials = [
      { freq: 1046.5, gain: 0.14, decay: 1.1 },
      { freq: 2093.0, gain: 0.06, decay: 0.7 },
      { freq: 3136.0, gain: 0.03, decay: 0.4 },
    ];
    for (const p of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(p.gain, t0 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + p.decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + p.decay + 0.02);
    }
  } catch {
    // Ignore audio errors
  }
}

type ElevatorHoverTarget =
  | `floor_${number}`
  | 'exit_btn'
  | 'map_poster'
  | 'info_board'
  | 'safety_poster'
  | 'doorway'
  | `npc:${string}`;

interface ElevatorRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ElevatorHotspots {
  winX: number;
  winY: number;
  winW: number;
  winH: number;
  floorY: number;
  leftPanel: ElevatorRect;
  floorButtons: Array<{ floorNum: number; id: `floor_${number}` } & ElevatorRect>;
  exitButton: { id: 'exit_btn' } & ElevatorRect;
  doorway: { id: 'doorway' } & ElevatorRect;
  mapPoster: { id: 'map_poster' } & ElevatorRect;
  infoBoard: { id: 'info_board' } & ElevatorRect;
  safetyPoster: { id: 'safety_poster'; compact: boolean } & ElevatorRect;
}

function getElevatorHotspots(W: number, cxOff: number): ElevatorHotspots {
  const winX = cxOff + 236;
  const winY = 124;
  const winW = 552;
  const winH = 340;
  const floorY = 468;

  // Left wall elevator floor panel (above Seu Arnaldo's cap y=323 and lever y=312)
  const maxLeftWall = Math.max(198, winX - 26);
  const panelW = snap(Math.min(244, maxLeftWall));
  const panelH = 166;
  const panelX = snap(Math.max(10, winX - 18 - panelW));
  const panelY = 140;

  const colGap = 8;
  const btnW = Math.floor((panelW - 20 - colGap) / 2);
  const btnH = 27;
  const startX = panelX + 10;
  const startY = panelY + 30;
  const rowGap = 6;

  const floorButtons: ElevatorHotspots['floorButtons'] = [];
  for (let i = 0; i < 7; i += 1) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const floorNum = i + 1;
    floorButtons.push({
      id: `floor_${floorNum}`,
      floorNum,
      x: startX + col * (btnW + colGap),
      y: startY + row * (btnH + rowGap),
      w: btnW,
      h: btnH,
    });
  }

  const exitButton: ElevatorHotspots['exitButton'] = {
    id: 'exit_btn',
    x: startX + (btnW + colGap),
    y: startY + 3 * (btnH + rowGap),
    w: btnW,
    h: btnH,
  };

  // Right wall posters & notice board (above handrail railY=342 and passengers)
  const rightStart = winX + winW + 24;
  const availRight = Math.max(194, W - rightStart - 16);
  const wideRight = availRight >= 292;

  const mapPoster: ElevatorHotspots['mapPoster'] = wideRight
    ? { id: 'map_poster', x: snap(rightStart), y: 142, w: 92, h: 152 }
    : { id: 'map_poster', x: snap(rightStart), y: 140, w: 88, h: 138 };

  const infoBoard: ElevatorHotspots['infoBoard'] = wideRight
    ? { id: 'info_board', x: snap(rightStart + 102), y: 142, w: 98, h: 152 }
    : { id: 'info_board', x: snap(rightStart + 96), y: 140, w: 92, h: 138 };

  const safetyPoster: ElevatorHotspots['safetyPoster'] = wideRight
    ? { id: 'safety_poster', compact: false, x: snap(rightStart + 210), y: 142, w: 84, h: 152 }
    : { id: 'safety_poster', compact: true, x: snap(rightStart), y: 284, w: 188, h: 24 };

  return {
    winX,
    winY,
    winW,
    winH,
    floorY,
    leftPanel: { x: panelX, y: panelY, w: panelW, h: panelH },
    floorButtons,
    exitButton,
    doorway: { id: 'doorway', x: winX + 28, y: winY + 12, w: winW - 56, h: winH - 16 },
    mapPoster,
    infoBoard,
    safetyPoster,
  };
}

// ============================================================================
// MAIN ELEVATOR SCENE COMPONENT
// ============================================================================
export const ElevatorScene: React.FC<ElevatorSceneProps> = ({
  elevatorId = 'elevador_meio',
  initialDistrict = 3,
  money,
  hour,
  minute,
  day,
  playerName,
  onClose,
  onOpenMap,
  onAdvanceTime,
  onNotify,
  onDisembarkDistrict,
  targetDistrict,
  onArriveDistrict,
  stamina = 85,
  maxStamina = 100,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logicalWidthRef = useRef<number>(1280);

  const clampedInit = Math.max(1, Math.min(7, initialDistrict));
  const [currentFloor, setCurrentFloor] = useState<number>(clampedInit);
  const [targetFloor, setTargetFloor] = useState<number>(clampedInit);
  const [phase, setPhase] = useState<ElevatorPhase>('docked');
  const [selectedNpc, setSelectedNpc] = useState<ElevatorPassenger | null>(null);
  const [dialogueReply, setDialogueReply] = useState<string | null>(null);
  const [hoveredTarget, setHoveredTarget] = useState<ElevatorHoverTarget | null>(null);
  const [npcTrust, setNpcTrust] = useState<Record<string, number>>({});
  const [showRumor, setShowRumor] = useState<boolean>(false);
  const [rumorIndex, setRumorIndex] = useState<number>(0);
  const [showHomeFallback, setShowHomeFallback] = useState<boolean>(false);

  const hoveredTargetRef = useRef<ElevatorHoverTarget | null>(null);
  hoveredTargetRef.current = hoveredTarget;
  const selectedNpcRef = useRef<ElevatorPassenger | null>(null);
  selectedNpcRef.current = selectedNpc;

  // Continuous physics state stored in ref for 60fps canvas rendering
  const physRef = useRef<{
    phase: ElevatorPhase;
    floorFloat: number; // Continuous floor position (1.0 .. 7.0)
    targetFloor: number;
    velocity: number; // floors / sec (positive = down toward D7, negative = up toward D1)
    doorOpen: number; // 1 = fully open, 0 = fully closed
    shaftScroll: number; // Accumulated pixels for parallax
    counterweightY: number;
    leverAngle: number; // -1 up, 0 neutral, +1 down
    floorsCrossed: number;
  }>({
    phase: 'docked',
    floorFloat: clampedInit,
    targetFloor: clampedInit,
    velocity: 0,
    doorOpen: 1,
    shaftScroll: (clampedInit - 1) * 420,
    counterweightY: 0,
    leverAngle: 0,
    floorsCrossed: 0,
  });

  // Web Audio motor hum refs
  const motorRef = useRef<{ osc: OscillatorNode; gain: GainNode } | null>(null);

  const stopMotorAudio = () => {
    if (motorRef.current) {
      try {
        motorRef.current.gain.gain.exponentialRampToValueAtTime(0.0001, (elevAudioCtx?.currentTime || 0) + 0.15);
        motorRef.current.osc.stop((elevAudioCtx?.currentTime || 0) + 0.18);
      } catch {
        // ignore
      }
      motorRef.current = null;
    }
  };

  const updateMotorAudio = (speedAbs: number) => {
    const ctx = getElevAudioCtx();
    if (!ctx) return;
    if (speedAbs > 0.04) {
      if (!motorRef.current) {
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(48, ctx.currentTime);
          gain.gain.setValueAtTime(0.001, ctx.currentTime);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          motorRef.current = { osc, gain };
        } catch {
          return;
        }
      }
      try {
        const pitch = 44 + Math.min(1.6, speedAbs) * 46;
        const vol = Math.min(0.045, 0.012 + speedAbs * 0.025);
        motorRef.current.osc.frequency.setTargetAtTime(pitch, ctx.currentTime, 0.05);
        motorRef.current.gain.gain.setTargetAtTime(vol, ctx.currentTime, 0.06);
      } catch {
        // ignore
      }
    } else if (motorRef.current) {
      stopMotorAudio();
    }
  };

  useEffect(() => {
    return () => stopMotorAudio();
  }, []);

  // Trigger travel to a target floor
  const handleSelectDestination = (dest: number) => {
    const p = physRef.current;
    if (dest < 1 || dest > 7) return;
    if (p.phase !== 'docked') {
      playErrorBuzz();
      onNotify('Aguarde o elevador parar completamente antes de acionar outro andar.');
      return;
    }
    if (dest === Math.round(p.floorFloat)) {
      onNotify(`Você já está parado no Distrito 0${dest}.`);
      return;
    }
    p.targetFloor = dest;
    p.floorsCrossed = Math.abs(dest - Math.round(p.floorFloat));
    p.phase = 'closing_doors';
    setTargetFloor(dest);
    setPhase('closing_doors');
    setSelectedNpc(null);
    playStepClick();
    const spec = DISTRICTS[dest - 1];
    onNotify(
      `Portas pantográficas fechando... ${dest < currentFloor ? 'Subindo' : 'Descendo'} para ${spec.code} · ${spec.shortName}.`
    );
  };

  // Auto-travel if launched with a distinct targetDistrict (e.g. from SubterraneanMapModal)
  useEffect(() => {
    if (targetDistrict && targetDistrict !== clampedInit && targetDistrict >= 1 && targetDistrict <= 7) {
      const t = setTimeout(() => handleSelectDestination(targetDistrict), 260);
      return () => clearTimeout(t);
    }
  }, []);

  // Keyboard Escape handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showHomeFallback) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (selectedNpc) {
          setSelectedNpc(null);
        } else if (physRef.current.phase === 'docked') {
          onClose();
        } else {
          onNotify('Aguarde o elevador parar e abrir as portas antes de sair!');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedNpc, showHomeFallback, onClose, onNotify]);

  // Visible NPCs for current floor (Seu Arnaldo + up to 2 district-appropriate riders)
  const activeNpcs = React.useMemo(() => {
    const arnaldo = ELEVATOR_NPCS[0];
    const riders = ELEVATOR_NPCS.slice(1)
      .filter((n) => n.floors.includes(currentFloor))
      .slice(0, 2);
    return [arnaldo, ...riders];
  }, [currentFloor]);

  // ============================================================================
  // 100% FULLSCREEN PROCEDURAL PIXEL ART RENDER LOOP (60FPS)
  // ============================================================================
  useEffect(() => {
    if (showHomeFallback) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTs = performance.now();
    let time = 0;

    // Shaft dust & sparks
    const sparks = Array.from({ length: 28 }, (_, i) => ({
      xNorm: (i * 0.37) % 1,
      y: (i * 47) % 576,
      speedMul: 0.9 + (i % 4) * 0.25,
    }));

    // Street silhouettes walking across the exterior corridor visible through the open doorway
    const lobbyWalkers: Array<{
      x: number;
      dir: 1 | -1;
      speed: number;
      layer: 0 | 1;
      phaseOffset: number;
      hatStyle: UnifiedCharacterProfile['hatStyle'];
      hairStyle: UnifiedCharacterProfile['hairStyle'];
      hasSatchel?: boolean;
      hasBackpack?: boolean;
    }> = [
      { x: 310, dir: 1, speed: 34, layer: 0, phaseOffset: 0.2, hatStyle: 'cap', hairStyle: 'short' },
      { x: 520, dir: -1, speed: 42, layer: 1, phaseOffset: 1.5, hatStyle: 'none', hairStyle: 'bun', hasSatchel: true },
      { x: 660, dir: -1, speed: 29, layer: 0, phaseOffset: 2.3, hatStyle: 'beanie', hairStyle: 'short', hasBackpack: true },
      { x: 430, dir: 1, speed: 50, layer: 1, phaseOffset: 0.9, hatStyle: 'none', hairStyle: 'quiff' },
      { x: 760, dir: -1, speed: 38, layer: 0, phaseOffset: 3.1, hatStyle: 'none', hairStyle: 'long' },
      { x: 250, dir: 1, speed: 46, layer: 1, phaseOffset: 2.7, hatStyle: 'cap', hairStyle: 'short', hasSatchel: true },
    ];

    // Slender Gustavo Viselner full-body passenger renderer (1:5.5 proportion, ZERO boxy blocks!)
    const drawViselnerFigure = (
      cx: number,
      footY: number,
      opts: {
        coat: string;
        shirt: string;
        pants: string;
        skin: string;
        hair: string;
        hat: ElevatorPassenger['hatStyle'] | 'player';
        facing: 1 | -1;
        pose: 'lever' | 'rail' | 'bag' | 'idle';
        breath: number;
      }
    ) => {
      const basePlayer = opts.hat === 'player' ? deriveProfileFromPlayerAppearance() : null;
      const profile: UnifiedCharacterProfile = basePlayer
        ? { ...basePlayer, id: 'elevator_player' }
        : {
            id: `elevator_${opts.coat}_${opts.hat}`,
            skinColor: opts.skin,
            coatColor: opts.coat,
            shirtColor: opts.shirt,
            pantsColor: opts.pants,
            hairColor: opts.hair,
            hairStyle: opts.hat === 'bun' ? 'bun' : 'short',
            hatStyle:
              opts.hat === 'operator_cap'
                ? 'operator'
                : opts.hat === 'guard_cap'
                  ? 'guard'
                  : opts.hat === 'beanie'
                    ? 'beanie'
                    : opts.hat === 'hardhat'
                      ? 'cap'
                      : 'none',
            hatColor:
              opts.hat === 'hardhat'
                ? '#D97706'
                : opts.hat === 'beanie'
                  ? '#3B4D6B'
                  : opts.hat === 'guard_cap'
                    ? '#1E293B'
                    : opts.coat,
            accentColor: opts.hat === 'hardhat' ? '#FEF3C7' : '#E29A3C',
            hasSatchel: opts.pose === 'bag',
          };

      drawUnifiedCharacter(ctx, profile, {
        x: cx,
        footY: footY + 2,
        scale: 3.85,
        pose: 'front_idle',
        facing: opts.facing,
        frameIndex: opts.breath > 0 ? 1 : 0,
        shadow: true,
        bobY: opts.breath > 0 ? 1 : 0,
      });
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      time += dt;

      const phys = physRef.current;

      // =====================================================================
      // PHYSICS & STATE MACHINE UPDATE
      // =====================================================================
      if (phys.phase === 'closing_doors') {
        phys.doorOpen = Math.max(0, phys.doorOpen - dt * 1.45);
        if (phys.doorOpen <= 0) {
          phys.doorOpen = 0;
          const goingUp = phys.targetFloor < phys.floorFloat;
          phys.phase = goingUp ? 'moving_up' : 'moving_down';
          setPhase(phys.phase);
        }
        updateMotorAudio(0);
      } else if (phys.phase === 'moving_up' || phys.phase === 'moving_down') {
        const diff = phys.targetFloor - phys.floorFloat;
        const dir = diff > 0 ? 1 : -1;
        const dist = Math.abs(diff);

        // Smooth acceleration, cruise (0.85 floors/sec), and gentle deceleration
        const maxSpeed = 0.88;
        const desiredSpeed = Math.min(maxSpeed, Math.max(0.14, dist * 1.65));
        const accel = 1.4;
        const targetVel = dir * desiredSpeed;
        phys.velocity += Math.sign(targetVel - phys.velocity) * Math.min(Math.abs(targetVel - phys.velocity), accel * dt);

        phys.floorFloat += phys.velocity * dt;
        phys.shaftScroll += phys.velocity * 420 * dt;
        phys.counterweightY -= phys.velocity * 540 * dt;
        phys.leverAngle += (dir - phys.leverAngle) * Math.min(1, dt * 8);

        const rounded = Math.max(1, Math.min(7, Math.round(phys.floorFloat)));
        setCurrentFloor((prev) => (prev !== rounded ? rounded : prev));
        updateMotorAudio(Math.abs(phys.velocity));

        if (Math.abs(phys.targetFloor - phys.floorFloat) < 0.025) {
          phys.floorFloat = phys.targetFloor;
          phys.velocity = 0;
          phys.phase = 'opening_doors';
          setCurrentFloor(phys.targetFloor);
          setPhase('opening_doors');
          stopMotorAudio();
          playElevatorDing();
          onAdvanceTime(Math.max(0.08, phys.floorsCrossed * 0.08));
          const arrivedSpec = DISTRICTS[phys.targetFloor - 1];
          onNotify(`Chegada ao ${arrivedSpec.code} · ${arrivedSpec.shortName} (-${arrivedSpec.depthM}m).`);
          if (onArriveDistrict) onArriveDistrict(phys.targetFloor);
        }
      } else if (phys.phase === 'opening_doors') {
        phys.doorOpen = Math.min(1, phys.doorOpen + dt * 1.35);
        phys.leverAngle += (0 - phys.leverAngle) * Math.min(1, dt * 8);
        if (phys.doorOpen >= 1) {
          phys.doorOpen = 1;
          phys.phase = 'docked';
          setPhase('docked');
        }
      } else {
        phys.leverAngle += (0 - phys.leverAngle) * Math.min(1, dt * 6);
      }

      // Compute fullscreen logical width (no black sidebars!)
      const H = 576;
      const vp = viewportRef.current;
      let W = 1280;
      if (vp && vp.clientHeight > 0) {
        const aspect = vp.clientWidth / vp.clientHeight;
        W = Math.max(1024, Math.min(1720, snap(H * aspect)));
      }
      logicalWidthRef.current = W;
      syncHiDpiCanvas(canvas, ctx, W, H, vp ?? canvas);
      const cxOff = snap((W - 1024) / 2);

      const isMoving = phys.phase === 'moving_up' || phys.phase === 'moving_down';
      const shakeAmp = isMoving ? Math.min(2.2, Math.abs(phys.velocity) * 2.4) : 0;
      const vibX = shakeAmp > 0 ? snap((Math.random() - 0.5) * shakeAmp * 2) : 0;
      const vibY = shakeAmp > 0 ? snap((Math.random() - 0.5) * shakeAmp * 2) : 0;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(vibX, vibY);

      const hotspots = getElevatorHotspots(W, cxOff);
      const { winX, winY, winW, winH, floorY, leftPanel, floorButtons, exitButton, mapPoster, infoBoard, safetyPoster } = hotspots;

      // Update exterior street silhouettes walking past the doorway corridor
      for (const w of lobbyWalkers) {
        w.x += w.dir * w.speed * dt;
        if (w.dir > 0 && w.x > 840) w.x = 180;
        if (w.dir < 0 && w.x < 180) w.x = 840;
      }

      // =====================================================================
      // 1. VERTICAL CAVERN SHAFT (3-LAYER PARALLAX) & DISTRICT LOBBY VIEW
      // =====================================================================
      pRect(ctx, winX - 10, winY - 10, winW + 20, winH + 20, '#090b10');

      ctx.save();
      ctx.beginPath();
      ctx.rect(winX, winY, winW, winH);
      ctx.clip();

      const curSpec = DISTRICTS[Math.max(0, Math.min(6, Math.round(phys.floorFloat) - 1))];
      const closedSpan = winW / 2;
      const gateW = Math.max(26, snap(closedSpan * (1 - phys.doorOpen * 0.88)));
      const openLeft = winX + gateW;
      const openRight = winX + winW - gateW;
      const openSpan = openRight - openLeft;

      // LAYER 1 (FAR): Cavern basalt rock wall, steam pipes & distant lights
      const farOff = ((phys.shaftScroll * 0.35) % 160 + 160) % 160;
      pRect(ctx, winX, winY, winW, winH, '#0d1018');
      for (let ry = winY - 160; ry < winY + winH + 160; ry += 80) {
        const y = snap(ry - farOff);
        pRect(ctx, winX, y, winW, 6, '#151a26');
        pRect(ctx, winX + 44, y + 18, 22, 12, '#1a2232');
        pRect(ctx, winX + winW - 76, y + 26, 26, 12, '#1a2232');
        pRect(ctx, winX + 52, y + 22, 6, 4, '#b45309');
        pRect(ctx, winX + winW - 66, y + 30, 6, 4, '#0891b2');
      }
      pRect(ctx, winX + 94, winY, 14, winH, '#1a1d28');
      pRect(ctx, winX + winW - 112, winY, 16, winH, '#1a1d28');

      // LAYER 2 (MID): Steel X-bracing trusses, rushing counterweight & level plaques
      const midOff = ((phys.shaftScroll * 0.75) % 180 + 180) % 180;
      for (let my = winY - 180; my < winY + winH + 180; my += 180) {
        const y = snap(my - midOff);
        pRect(ctx, winX, y, winW, 10, '#1e2432');
        pStepLine(ctx, winX + 16, y + 10, winX + 124, y + 170, 4, '#242b3c');
        pStepLine(ctx, winX + 124, y + 10, winX + 16, y + 170, 4, '#242b3c');
        pStepLine(ctx, winX + winW - 124, y + 10, winX + winW - 16, y + 170, 4, '#242b3c');
        pStepLine(ctx, winX + winW - 16, y + 10, winX + winW - 124, y + 170, 4, '#242b3c');
      }

      if (isMoving) {
        const cwY = winY + (((phys.counterweightY % (winH + 260)) + (winH + 260)) % (winH + 260)) - 130;
        pBox(ctx, winX + winW - 96, cwY, 54, 128, '#2d3546', OUT, '#4b5873', '#171c26');
        for (let wy = cwY + 14; wy < cwY + 116; wy += 16) {
          pRect(ctx, winX + winW - 90, wy, 42, 4, '#1b202b');
        }
        pRect(ctx, winX + winW - 72, winY, 4, Math.max(0, cwY - winY), '#64748b');
      }

      // Floor level lobbies (D1..D7) with street silhouettes walking outside
      for (const d of DISTRICTS) {
        const deltaFloors = d.num - phys.floorFloat;
        const levelY = winY + 120 + deltaFloors * 420;
        if (levelY > winY - 260 && levelY < winY + winH + 220) {
          const lobbyTop = snap(levelY - 120);
          pRect(ctx, winX, lobbyTop, winW, 340, d.lobbyBg);

          // Warm subterranean street horizon strip behind the doorway so silhouettes read crisply
          pRect(ctx, winX, lobbyTop + 148, winW, 120, d.openAccess ? '#2e2524' : '#1b1e28');
          pBox(ctx, winX + 110, lobbyTop + 14, winW - 220, 10, d.accent, OUT, d.lobbyLight);
          const lGlow = ctx.createRadialGradient(winX + winW / 2, lobbyTop + 170, 18, winX + winW / 2, lobbyTop + 210, 260);
          lGlow.addColorStop(0, d.openAccess ? 'rgba(251, 191, 36, 0.24)' : 'rgba(148, 163, 184, 0.14)');
          lGlow.addColorStop(1, 'rgba(254, 243, 199, 0)');
          ctx.fillStyle = lGlow;
          ctx.fillRect(winX, lobbyTop, winW, 340);

          if (d.num === 3) {
            for (let lx = winX + 48; lx < winX + winW - 48; lx += 126) {
              pBox(ctx, lx, lobbyTop + 80, 82, 188, '#1e1824', OUT, '#3e3148');
              pRect(ctx, lx + 18, lobbyTop + 150, 46, 54, '#362724');
              pRect(ctx, lx + 26, lobbyTop + 94, 30, 10, '#f59e0b');
            }
          } else if (d.num === 4) {
            for (let lx = winX + 54; lx < winX + winW - 54; lx += 130) {
              pBox(ctx, lx, lobbyTop + 92, 74, 176, '#28202c', OUT, '#473949');
              pBox(ctx, lx + 16, lobbyTop + 118, 42, 134, '#3c2c24', OUT, '#6b4d3b');
              pRect(ctx, lx + 28, lobbyTop + 132, 18, 12, '#f59e0b');
            }
          } else {
            for (let gx = winX + 40; gx < winX + winW - 20; gx += 44) {
              pRect(ctx, gx, lobbyTop + 60, 6, 210, '#242a38');
            }
            const hzY = lobbyTop + 210;
            pBox(ctx, winX + 36, hzY, winW - 72, 18, '#141013', OUT);
            for (let hx = winX + 44; hx < winX + winW - 56; hx += 22) {
              pStepLine(ctx, hx, hzY + 14, hx + 10, hzY + 4, 6, d.accent);
            }
          }

          // Street sidewalk / lobby platform
          pBox(ctx, winX, lobbyTop + 268, winW, 74, '#232733', OUT, '#3e4559');
          pRect(ctx, winX, lobbyTop + 272, winW, 6, '#363d4f');

          // Walking street silhouettes clipped strictly inside the open doorway gap
          if (phys.doorOpen > 0.03 && openSpan > 4) {
            const walkersToDraw = d.openAccess ? lobbyWalkers : lobbyWalkers.slice(0, 2);
            const sortedWalkers = [...walkersToDraw].sort((a, b) => a.layer - b.layer);
            ctx.save();
            ctx.beginPath();
            ctx.rect(openLeft, winY, openSpan, winH);
            ctx.clip();

            for (let wi = 0; wi < sortedWalkers.length; wi += 1) {
              const w = sortedWalkers[wi];
              const worldWalkX = snap(cxOff + w.x);
              const silColor = d.openAccess
                ? w.layer === 0
                  ? '#1a1626'
                  : '#0b0811'
                : '#12151f';
              const silAlpha =
                Math.min(1, phys.doorOpen * 1.45) *
                (d.openAccess ? (w.layer === 0 ? 0.65 : 0.94) : 0.52);

              drawUnifiedCharacter(
                ctx,
                {
                  id: `elev_sil_${d.num}_${wi}_${w.hatStyle ?? 'none'}_${w.hairStyle ?? 'short'}`,
                  skinColor: silColor,
                  coatColor: silColor,
                  hatStyle: w.hatStyle,
                  hairStyle: w.hairStyle,
                  hasSatchel: w.hasSatchel,
                  hasBackpack: w.hasBackpack,
                  silhouetteOnly: true,
                  silhouetteColor: silColor,
                },
                {
                  x: worldWalkX,
                  footY: lobbyTop + (w.layer === 0 ? 275 : 292),
                  scale: w.layer === 0 ? 1.82 : 2.38,
                  pose: 'side_walk',
                  facing: w.dir,
                  frameIndex: Math.floor(time * 5.2 + w.phaseOffset) % 4,
                  alpha: silAlpha,
                  shadow: true,
                },
              );
            }
            ctx.restore();
          }

          // Top district plaque kept high so street walkers stay clearly visible below
          const plW = 316;
          const plX = snap(winX + (winW - plW) / 2);
          const plY = snap(lobbyTop + 26);
          pBox(ctx, plX, plY, plW, 42, '#14111d', d.accent, '#2a2438');
          ctx.fillStyle = d.lobbyLight;
          ctx.font = 'bold 15px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${d.code} · ${d.shortName.toUpperCase()} (-${d.depthM}m)`, winX + winW / 2, plY + 21, plW - 16);
          ctx.fillStyle = d.openAccess ? '#7cc447' : '#f59e0b';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.fillText(d.openAccess ? 'ACESSO LIBERADO' : 'SETOR EM OBRA / CREDENCIAL', winX + winW / 2, plY + 35, plW - 16);

          // Subtle doorway hover prompt when docked & open on D3/D4
          if (
            hoveredTargetRef.current === 'doorway' &&
            phys.phase === 'docked' &&
            phys.doorOpen > 0.85 &&
            d.num === phys.targetFloor &&
            d.openAccess
          ) {
            const hintW = 216;
            const hintX = snap(winX + (winW - hintW) / 2);
            const hintY = snap(lobbyTop + 298);
            pBox(ctx, hintX, hintY, hintW, 24, 'rgba(17, 13, 24, 0.92)', d.accent);
            ctx.fillStyle = '#FEF3C7';
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(
              d.num === 3 ? 'SAIR PARA O DISTRITO 03' : 'DESEMBARCAR NO DISTRITO 04',
              winX + winW / 2,
              hintY + 15,
            );
          }
        }
      }

      // LAYER 3 (NEAR): Tensioned steel hoist cables, vertical guide rails & fast dust/sparks
      const nearOff = ((phys.shaftScroll * 1.45) % 90 + 90) % 90;
      pRect(ctx, winX + 6, winY, 10, winH, '#252b38');
      pRect(ctx, winX + winW - 16, winY, 10, winH, '#252b38');
      for (let ny = winY - 90; ny < winY + winH + 90; ny += 45) {
        const y = snap(ny - nearOff);
        pRect(ctx, winX + 4, y, 14, 6, '#3f495e');
        pRect(ctx, winX + winW - 18, y, 14, 6, '#3f495e');
      }
      if (isMoving) {
        for (const sp of sparks) {
          sp.y = (sp.y - phys.velocity * 520 * sp.speedMul * dt + winH) % winH;
          const sx = snap(winX + 20 + sp.xNorm * (winW - 40));
          const sy = snap(winY + sp.y);
          pRect(ctx, sx, sy, 2, 10, 'rgba(254, 243, 199, 0.25)');
        }
      }

      // =====================================================================
      // 2. RETRACTABLE IRON PANTOGRAPHIC GATES (Left & Right Sliding Lattice)
      // =====================================================================
      const drawPantograph = (startX: number, width: number, fromLeft: boolean) => {
        const gx = fromLeft ? startX : startX - width;
        const veilAlpha = (0.34 + (1 - phys.doorOpen) * 0.56).toFixed(2);
        ctx.fillStyle = `rgba(12, 10, 18, ${veilAlpha})`;
        ctx.fillRect(gx, winY, width, winH);
        const cols = Math.max(2, Math.floor(width / 26));
        const step = width / cols;
        ctx.strokeStyle = '#3c4559';
        ctx.lineWidth = 2;
        for (let c = 0; c < cols; c++) {
          const x0 = snap(gx + c * step);
          const x1 = snap(gx + (c + 1) * step);
          pRect(ctx, x0, winY, 4, winH, '#1d222e');
          pRect(ctx, x0 + 2, winY, 2, winH, '#4a556e');
          for (let y = winY + 12; y < winY + winH - 24; y += 44) {
            ctx.beginPath();
            ctx.moveTo(x0 + 2, y);
            ctx.lineTo(x1, y + 40);
            ctx.moveTo(x1, y);
            ctx.lineTo(x0 + 2, y + 40);
            ctx.stroke();
          }
        }
        const edgeX = fromLeft ? gx + width - 10 : gx;
        pBox(ctx, edgeX, winY, 10, winH, '#31394a', OUT, '#5b6782');
      };
      drawPantograph(winX, gateW, true);
      drawPantograph(winX + winW, gateW, false);

      ctx.restore(); // End shaft window clip

      // =====================================================================
      // 3. FULLSCREEN HEAVY INDUSTRIAL CABIN SHELL (NO BLACK SIDEBARS!)
      // =====================================================================
      pBox(ctx, 0, 0, W, winY, '#1c1926', OUT, '#2f293d', '#110e17');
      pBox(ctx, 0, winY, winX, floorY - winY, '#221f2d', OUT, '#353045', '#13101a');
      pBox(ctx, winX + winW, winY, W - (winX + winW), floorY - winY, '#221f2d', OUT, '#353045', '#13101a');

      for (let x = 24; x < winX - 18; x += 68) {
        pRect(ctx, x, winY + 6, 4, floorY - winY - 12, '#15121d');
        pRect(ctx, x + 4, winY + 6, 2, floorY - winY - 12, '#342e42');
        for (let ry = winY + 24; ry < floorY - 24; ry += 42) {
          pRect(ctx, x - 2, ry, 4, 4, '#4e4761');
        }
      }
      for (let x = winX + winW + 24; x < W - 18; x += 68) {
        pRect(ctx, x, winY + 6, 4, floorY - winY - 12, '#15121d');
        pRect(ctx, x + 4, winY + 6, 2, floorY - winY - 12, '#342e42');
        for (let ry = winY + 24; ry < floorY - 24; ry += 42) {
          pRect(ctx, x - 2, ry, 4, 4, '#4e4761');
        }
      }

      pBox(ctx, winX - 14, winY - 10, 14, winH + 14, '#2d293b', OUT, '#4a435e');
      pBox(ctx, winX + winW, winY - 10, 14, winH + 14, '#2d293b', OUT, '#4a435e');
      pBox(ctx, winX - 14, winY - 12, winW + 28, 12, '#2d293b', OUT, '#4a435e');

      const railY = 342;
      pBox(ctx, 12, railY, winX - 28, 10, '#a37b36', OUT, '#f5d487', '#5c4218');
      pBox(ctx, winX + winW + 16, railY, W - (winX + winW) - 28, 10, '#a37b36', OUT, '#f5d487', '#5c4218');

      // Mechanical Bronze Command Lever Box (next to Seu Arnaldo)
      const levX = cxOff + 206;
      const levY = 312;
      pBox(ctx, levX - 14, levY, 28, 56, '#2b2636', OUT, '#49415c');
      pRect(ctx, levX - 4, levY + 8, 8, 40, '#110e17');
      const handleY = snap(levY + 28 + phys.leverAngle * 14);
      pStepLine(ctx, levX, levY + 28, levX + 18, handleY, 4, '#b5934e');
      pEllipse(ctx, levX + 20, handleY, 6, 6, '#DC2626');

      // =====================================================================
      // 3B. DIEGETIC LEFT WALL ELEVATOR FLOOR PANEL (D1..D7 + SAIR)
      // =====================================================================
      const hoverId = hoveredTargetRef.current;
      const activeFloorNum = Math.max(1, Math.min(7, Math.round(phys.floorFloat)));
      pBox(ctx, leftPanel.x, leftPanel.y, leftPanel.w, leftPanel.h, '#16131f', OUT, '#5b4d38', '#0c0a12');
      pBox(ctx, leftPanel.x + 6, leftPanel.y + 6, leftPanel.w - 12, 18, '#0d1018', '#3c3448');
      ctx.fillStyle = '#E29A3C';
      ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ANDARES D1–D7', leftPanel.x + leftPanel.w / 2, leftPanel.y + 18);

      for (const btn of floorButtons) {
        const spec = DISTRICTS[btn.floorNum - 1];
        const isCurrent = phys.phase === 'docked' && activeFloorNum === btn.floorNum;
        const isMovingDest = phys.phase !== 'docked' && phys.targetFloor === btn.floorNum;
        const isHov = hoverId === btn.id;
        const btnBg = isCurrent
          ? '#3b2b18'
          : isMovingDest
            ? '#133138'
            : isHov
              ? '#2a2538'
              : '#1b1826';
        const btnBorder = isCurrent
          ? spec.accent
          : isMovingDest
            ? '#50C8C2'
            : isHov
              ? '#E29A3C'
              : '#3d354a';

        pBox(ctx, btn.x, btn.y, btn.w, btn.h, btnBg, btnBorder, isHov || isCurrent ? '#4f4663' : '#2b2538');
        // Status indicator LED (left)
        const ledColor = isCurrent
          ? '#F59E0B'
          : isMovingDest && Math.floor(time * 7) % 2 === 0
            ? '#50C8C2'
            : spec.openAccess
              ? '#4ade80'
              : '#475569';
        pRect(ctx, btn.x + 6, btn.y + 9, 6, 8, ledColor);

        ctx.textAlign = 'left';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillStyle = isCurrent ? '#FEF3C7' : spec.openAccess ? '#E2E8F0' : '#94A3B8';
        ctx.fillText(spec.code, btn.x + 15, btn.y + 17);

        ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = isCurrent ? spec.accent : '#8E9AAF';
        ctx.fillText(spec.shortName.toUpperCase(), btn.x + 34, btn.y + 17, btn.w - 38);
      }

      // Tactile Exit / Disembark button in slot 8
      {
        const isExitReady = phys.phase === 'docked' && curSpec.openAccess;
        const isHov = hoverId === 'exit_btn';
        pBox(
          ctx,
          exitButton.x,
          exitButton.y,
          exitButton.w,
          exitButton.h,
          isExitReady ? (isHov ? '#235c47' : '#173e31') : isHov ? '#2b2434' : '#1a1724',
          isExitReady ? '#50C8C2' : '#4a3d4e',
          isExitReady ? '#7cc447' : '#2e2736',
        );
        ctx.textAlign = 'center';
        ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
        ctx.fillStyle = isExitReady ? '#FEF3C7' : '#94A3B8';
        ctx.fillText(isExitReady ? 'SAIR' : 'TRAVADO', exitButton.x + exitButton.w / 2, exitButton.y + 17);
      }

      // =====================================================================
      // 3C. DIEGETIC RIGHT WALL POSTERS & INFO BOARD (MAPA · AVISOS · NORMAS)
      // =====================================================================
      // 1) Cartaz MAPA D1–D7
      {
        const hov = hoverId === 'map_poster';
        pBox(
          ctx,
          mapPoster.x,
          mapPoster.y,
          mapPoster.w,
          mapPoster.h,
          '#131822',
          hov ? '#50C8C2' : '#4a435a',
          '#273145',
        );
        pRect(ctx, mapPoster.x + 6, mapPoster.y + 6, mapPoster.w - 12, 16, '#0d2228');
        ctx.fillStyle = '#50C8C2';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('MAPA D1–D7', mapPoster.x + mapPoster.w / 2, mapPoster.y + 17, mapPoster.w - 12);

        // Mini shaft map layers inside poster
        const rowTop = mapPoster.y + 28;
        const rowH = Math.floor((mapPoster.h - 52) / 7);
        for (let i = 0; i < 7; i += 1) {
          const ry = rowTop + i * rowH;
          const dSpec = DISTRICTS[i];
          const isHere = activeFloorNum === dSpec.num;
          pRect(ctx, mapPoster.x + 12, ry + 2, 14, Math.max(6, rowH - 5), isHere ? '#F59E0B' : dSpec.accent);
          pRect(ctx, mapPoster.x + 30, ry + 4, mapPoster.w - 42, Math.max(3, rowH - 8), isHere ? '#FEF3C7' : '#2d3748');
        }
        ctx.fillStyle = hov ? '#50C8C2' : '#94A3B8';
        ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
        ctx.fillText('[ABRIR MAPA]', mapPoster.x + mapPoster.w / 2, mapPoster.y + mapPoster.h - 10, mapPoster.w - 10);
      }

      // 2) Quadro AVISOS & RUMORES
      {
        const hov = hoverId === 'info_board';
        pBox(
          ctx,
          infoBoard.x,
          infoBoard.y,
          infoBoard.w,
          infoBoard.h,
          '#1f1916',
          hov ? '#E29A3C' : '#524438',
          '#3a2f26',
        );
        pRect(ctx, infoBoard.x + 6, infoBoard.y + 6, infoBoard.w - 12, 16, '#2b2015');
        ctx.fillStyle = '#E29A3C';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('AVISOS & REDE', infoBoard.x + infoBoard.w / 2, infoBoard.y + 17, infoBoard.w - 12);

        // Pinned notes inside cork/metal board
        pBox(ctx, infoBoard.x + 10, infoBoard.y + 28, Math.floor((infoBoard.w - 24) / 2), 44, '#dfd3b8', '#141013');
        pRect(ctx, infoBoard.x + 14, infoBoard.y + 26, 6, 4, '#DC2626');
        pRect(ctx, infoBoard.x + 14, infoBoard.y + 38, 22, 2, '#5c4b37');
        pRect(ctx, infoBoard.x + 14, infoBoard.y + 44, 20, 2, '#5c4b37');
        pRect(ctx, infoBoard.x + 14, infoBoard.y + 50, 16, 2, '#5c4b37');

        const note2X = infoBoard.x + 14 + Math.floor((infoBoard.w - 24) / 2);
        pBox(ctx, note2X, infoBoard.y + 32, Math.floor((infoBoard.w - 24) / 2), 40, '#bae6fd', '#141013');
        pRect(ctx, note2X + 10, infoBoard.y + 30, 6, 4, '#E29A3C');
        pRect(ctx, note2X + 6, infoBoard.y + 42, 20, 2, '#1e3a5f');
        pRect(ctx, note2X + 6, infoBoard.y + 48, 18, 2, '#1e3a5f');

        pBox(ctx, infoBoard.x + 12, infoBoard.y + 80, infoBoard.w - 24, 42, '#fde68a', '#141013');
        pRect(ctx, infoBoard.x + Math.floor(infoBoard.w / 2) - 4, infoBoard.y + 78, 8, 4, '#2563EB');
        pRect(ctx, infoBoard.x + 18, infoBoard.y + 92, infoBoard.w - 36, 3, '#78350f');
        pRect(ctx, infoBoard.x + 18, infoBoard.y + 100, infoBoard.w - 44, 2, '#92400e');
        pRect(ctx, infoBoard.x + 18, infoBoard.y + 106, infoBoard.w - 40, 2, '#92400e');

        ctx.fillStyle = hov ? '#FEF3C7' : '#cbd5e1';
        ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
        ctx.fillText('[VER RUMORES]', infoBoard.x + infoBoard.w / 2, infoBoard.y + infoBoard.h - 10, infoBoard.w - 10);
      }

      // 3) Cartaz NORMAS DO POÇO
      {
        const hov = hoverId === 'safety_poster';
        pBox(
          ctx,
          safetyPoster.x,
          safetyPoster.y,
          safetyPoster.w,
          safetyPoster.h,
          '#181620',
          hov ? '#f59e0b' : '#4a435a',
          '#2e283c',
        );
        if (safetyPoster.compact) {
          pRect(ctx, safetyPoster.x + 6, safetyPoster.y + 6, 10, 12, '#d97706');
          ctx.textAlign = 'left';
          ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#FEF3C7';
          ctx.fillText('POÇO CENTRAL · MÁX 6 PASSAG.', safetyPoster.x + 22, safetyPoster.y + 15, safetyPoster.w - 28);
        } else {
          // Hazard header stripe
          for (let sx = safetyPoster.x + 6; sx < safetyPoster.x + safetyPoster.w - 12; sx += 12) {
            pRect(ctx, sx, safetyPoster.y + 6, 6, 8, '#d97706');
          }
          ctx.textAlign = 'center';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.fillStyle = '#E29A3C';
          ctx.fillText('NORMAS', safetyPoster.x + safetyPoster.w / 2, safetyPoster.y + 30);
          ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#cbd5e1';
          ctx.fillText('POÇO N-S', safetyPoster.x + safetyPoster.w / 2, safetyPoster.y + 44, safetyPoster.w - 10);
          pBox(ctx, safetyPoster.x + 14, safetyPoster.y + 56, safetyPoster.w - 28, 34, '#0f131c', '#334155');
          ctx.fillStyle = '#50C8C2';
          ctx.font = 'bold 13px "JetBrains Mono", monospace';
          ctx.fillText('CAP. 6', safetyPoster.x + safetyPoster.w / 2, safetyPoster.y + 78, safetyPoster.w - 32);
          ctx.fillStyle = '#94a3b8';
          ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
          ctx.fillText('-40m/-380m', safetyPoster.x + safetyPoster.w / 2, safetyPoster.y + 108, safetyPoster.w - 10);
          ctx.fillText('LIBERDADE', safetyPoster.x + safetyPoster.w / 2, safetyPoster.y + 122, safetyPoster.w - 10);
          pRect(ctx, safetyPoster.x + 14, safetyPoster.y + 132, safetyPoster.w - 28, 4, '#4ade80');
        }
      }

      // Industrial Diamond-Tread Steel Floor across full width W
      pBox(ctx, 0, floorY, W, H - floorY, '#1c1a24', OUT, '#353145', '#0e0c14');
      pBox(ctx, winX - 6, floorY + 2, winW + 12, 14, OUT, OUT);
      for (let hx = winX; hx < winX + winW - 8; hx += 22) {
        pStepLine(ctx, hx, floorY + 12, hx + 8, floorY + 4, 4, '#d97706');
      }
      for (let fx = 16; fx < W - 16; fx += 28) {
        pRect(ctx, fx, floorY + 34, 8, 2, '#2d293b');
        pRect(ctx, fx + 14, floorY + 56, 8, 2, '#2d293b');
      }

      // =====================================================================
      // 4. TOP ANALOG / LED FLOOR & DEPTH DISPLAY + ROTATING GIROFLEX BEACON
      // =====================================================================
      const dispW = 460;
      const dispH = 74;
      const dispX = snap(W / 2 - dispW / 2);
      const dispY = 22;
      pBox(ctx, dispX, dispY, dispW, dispH, '#12101a', OUT, '#3e3752', '#0a0810');
      pRect(ctx, dispX + 8, dispY + 8, dispW - 16, dispH - 16, '#0b0e14');

      const liveDepth = Math.round(40 + ((phys.floorFloat - 1) / 6) * 340);
      const arrowLabel =
        phys.phase === 'moving_up'
          ? '▲ SUBINDO'
          : phys.phase === 'moving_down'
          ? '▼ DESCENDO'
          : phys.phase === 'closing_doors'
          ? '◄► FECHANDO'
          : phys.phase === 'opening_doors'
          ? '◄► ABRINDO'
          : '● PARADO';
      const arrowColor =
        phys.phase === 'moving_up' || phys.phase === 'moving_down'
          ? '#F59E0B'
          : phys.phase === 'docked'
          ? '#7cc447'
          : '#50C8C2';

      ctx.textAlign = 'left';
      ctx.font = 'bold 24px "JetBrains Mono", monospace';
      ctx.fillStyle = curSpec.accent;
      ctx.fillText(curSpec.code, dispX + 20, dispY + 41);

      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.fillStyle = '#FEF3C7';
      ctx.fillText(curSpec.shortName.toUpperCase(), dispX + 68, dispY + 31);
      ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = arrowColor;
      ctx.fillText(arrowLabel, dispX + 68, dispY + 48);

      ctx.textAlign = 'right';
      ctx.font = 'bold 19px "JetBrains Mono", monospace';
      ctx.fillStyle = '#50C8C2';
      ctx.fillText(`-${liveDepth}m`, dispX + dispW - 20, dispY + 36);

      for (let i = 0; i < 7; i++) {
        const dotX = dispX + dispW - 134 + i * 17;
        const dotY = dispY + 44;
        const isHere = i + 1 === Math.round(phys.floorFloat);
        const isDest = i + 1 === phys.targetFloor && isMoving;
        pBox(
          ctx,
          dotX,
          dotY,
          12,
          10,
          isHere ? '#F59E0B' : isDest && Math.floor(time * 6) % 2 === 0 ? '#50C8C2' : '#1f2533',
          OUT
        );
      }

      const giroX = winX + 26;
      const giroY = winY - 26;
      const giroActive = phys.phase !== 'docked';
      const giroFlash = giroActive ? Math.abs(Math.sin(time * 9)) : 0;
      pBox(ctx, giroX - 10, giroY, 20, 16, giroActive ? '#b91c1c' : '#3a1d22', OUT, '#fca5a5');
      if (giroActive) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gGrad = ctx.createRadialGradient(giroX, giroY + 6, 2, giroX, giroY + 6, 68);
        gGrad.addColorStop(0, `rgba(249, 115, 22, ${(0.55 * giroFlash).toFixed(3)})`);
        gGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = gGrad;
        ctx.fillRect(giroX - 68, giroY - 62, 136, 136);
        ctx.restore();
      }

      // =====================================================================
      // 5. PASSENGERS, OPERATOR & PROTAGONIST (UNIFIED 24x44 ENGINE)
      // =====================================================================
      drawViselnerFigure(cxOff + 318, floorY + 26, {
        coat: '#d97706',
        shirt: '#1e1b29',
        pants: '#3f4f3a',
        skin: '#e5b085',
        hair: '#3b2216',
        hat: 'player',
        facing: 1,
        pose: 'rail',
        breath: snap(Math.sin(time * 2.4)),
      });

      for (const npc of activeNpcs) {
        const nx = cxOff + npc.slotX;
        const isOp = npc.id === 'ascensorista_arnaldo';
        drawViselnerFigure(nx, floorY + (isOp ? 24 : 28), {
          coat: npc.coatColor,
          shirt: npc.shirtColor,
          pants: npc.pantsColor,
          skin: npc.skinColor,
          hair: npc.hairColor,
          hat: npc.hatStyle,
          facing: nx < W / 2 ? 1 : -1,
          pose: isOp ? 'lever' : npc.id === 'moradora_clara' ? 'bag' : 'idle',
          breath: snap(Math.sin(time * 2.2 + npc.slotX)),
        });

        const isHovered = hoveredTargetRef.current === `npc:${npc.id}`;
        const isSelected = selectedNpcRef.current?.id === npc.id;
        if (isHovered || isSelected) {
          const accent = isSelected ? '#50C8C2' : '#E29A3C';
          const tagW = Math.max(92, npc.name.length * 8 + 18);
          const tagX = snap(nx - tagW / 2);
          const tagY = snap(floorY - 172);
          pBox(ctx, tagX, tagY, tagW, 18, '#14111d', accent);
          ctx.fillStyle = '#FEF3C7';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(npc.name.toUpperCase(), nx, tagY + 13);
        }
      }

      // =====================================================================
      // 6. TWO OVERHEAD AMBER LAMPS + VOLUMETRIC CONES + SUBTLE VIGNETTE
      // =====================================================================
      const lampPositions = [cxOff + 148, cxOff + 876];
      const lampFlick = isMoving
        ? 0.86 + Math.sin(time * 11) * 0.08 + (Math.sin(time * 29) > 0.94 ? -0.22 : 0)
        : 0.95 + Math.sin(time * 2.2) * 0.03;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const lx of lampPositions) {
        const cone = ctx.createLinearGradient(0, winY, 0, floorY + 60);
        cone.addColorStop(0, `rgba(254, 243, 199, ${(0.22 * lampFlick).toFixed(3)})`);
        cone.addColorStop(0.55, `rgba(245, 158, 11, ${(0.09 * lampFlick).toFixed(3)})`);
        cone.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(lx - 24, winY - 4);
        ctx.lineTo(lx + 24, winY - 4);
        ctx.lineTo(lx + 150, floorY + 60);
        ctx.lineTo(lx - 150, floorY + 60);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      for (const lx of lampPositions) {
        pBox(ctx, lx - 36, winY - 14, 72, 14, '#2a2438', OUT, '#473e5c');
        pRect(ctx, lx - 28, winY - 4, 56, 4, lampFlick > 0.7 ? '#FEF3C7' : '#d97706');
      }

      // Subtle atmospheric vignette
      const vig = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, W * 0.65);
      vig.addColorStop(0, 'rgba(6, 5, 10, 0)');
      vig.addColorStop(1, 'rgba(6, 5, 10, 0.52)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [activeNpcs, showHomeFallback, onAdvanceTime, onNotify, onArriveDistrict]);

  const pointInRect = (x: number, y: number, r: ElevatorRect) =>
    x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

  // Map screen coordinates accurately even when aspect-ratio contained on mobile
  const getLogicalCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const W = logicalWidthRef.current;
    const H = 576;
    const canvasAspect = W / H;
    const rectAspect = rect.width / Math.max(1, rect.height);
    let drawW = rect.width;
    let drawH = rect.height;
    let offX = 0;
    let offY = 0;
    if (rectAspect > canvasAspect) {
      drawW = rect.height * canvasAspect;
      offX = (rect.width - drawW) / 2;
    } else if (rectAspect < canvasAspect) {
      drawH = rect.width / canvasAspect;
      offY = (rect.height - drawH) / 2;
    }
    const x = ((e.clientX - rect.left - offX) / Math.max(1, drawW)) * W;
    const y = ((e.clientY - rect.top - offY) / Math.max(1, drawH)) * H;
    return { x, y, W, cxOff: snap((W - 1024) / 2) };
  };

  const resolveCanvasHit = (pt: { x: number; y: number; W: number; cxOff: number }): ElevatorHoverTarget | null => {
    const npcFound = activeNpcs.find((npc) => {
      const nx = pt.cxOff + npc.slotX;
      return pt.x >= nx - 34 && pt.x <= nx + 34 && pt.y >= 318 && pt.y <= 502;
    });
    if (npcFound) return `npc:${npcFound.id}`;

    const hotspots = getElevatorHotspots(pt.W, pt.cxOff);
    for (const btn of hotspots.floorButtons) {
      if (pointInRect(pt.x, pt.y, btn)) return btn.id;
    }
    if (pointInRect(pt.x, pt.y, hotspots.exitButton)) return 'exit_btn';
    if (pointInRect(pt.x, pt.y, hotspots.mapPoster)) return 'map_poster';
    if (pointInRect(pt.x, pt.y, hotspots.infoBoard)) return 'info_board';
    if (pointInRect(pt.x, pt.y, hotspots.safetyPoster)) return 'safety_poster';

    if (
      physRef.current.phase === 'docked' &&
      physRef.current.doorOpen > 0.85 &&
      DISTRICTS[Math.max(0, Math.min(6, currentFloor - 1))]?.openAccess &&
      pointInRect(pt.x, pt.y, hotspots.doorway)
    ) {
      return 'doorway';
    }
    return null;
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getLogicalCoords(e);
    if (!pt) return;
    const hit = resolveCanvasHit(pt);
    setHoveredTarget((prev) => (prev === hit ? prev : hit));
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getLogicalCoords(e);
    if (!pt) return;
    const hit = resolveCanvasHit(pt);
    if (!hit) return;

    if (hit.startsWith('npc:')) {
      const npcId = hit.slice(4);
      const found = activeNpcs.find((n) => n.id === npcId);
      if (found) {
        playStepClick();
        setSelectedNpc(found);
        setDialogueReply(null);
      }
      return;
    }

    if (hit.startsWith('floor_')) {
      const floorNum = Number(hit.slice(6));
      handleSelectDestination(floorNum);
      return;
    }

    if (hit === 'exit_btn' || hit === 'doorway') {
      handleDisembark();
      return;
    }

    if (hit === 'map_poster') {
      playStepClick();
      if (onOpenMap) {
        onOpenMap();
      } else {
        onNotify('Mapa da rede subterrânea indisponível nesta vista.');
      }
      return;
    }

    if (hit === 'info_board') {
      playStepClick();
      setRumorIndex((prev) => (prev + 1) % ELEVATOR_RUMORS.length);
      setShowRumor(true);
      return;
    }

    if (hit === 'safety_poster') {
      playStepClick();
      onNotify('Poço Central · Capacidade máxima: 6 passageiros · Escolha D3 ou D4 no painel lateral.');
    }
  };

  const handleDisembark = () => {
    if (phase !== 'docked') {
      playErrorBuzz();
      onNotify('Desembarque bloqueado enquanto a cabine está em movimento!');
      return;
    }
    if (currentFloor === 3) {
      playDoorEnter();
      onNotify('Você desembarcou no Distrito 03 · Rua Comercial.');
      onClose();
      return;
    }
    if (currentFloor === 4) {
      playDoorEnter();
      if (onDisembarkDistrict) {
        onDisembarkDistrict(4);
      } else {
        setShowHomeFallback(true);
      }
      return;
    }
    const spec = DISTRICTS[currentFloor - 1];
    playErrorBuzz();
    onNotify(`${spec.code}: ${spec.accessNote} Selecione D3 ou D4 no painel da parede.`);
  };

  if (showHomeFallback) {
    return (
      <PlayerHomeScene
        money={money}
        hour={hour}
        minute={minute}
        day={day}
        stamina={stamina}
        maxStamina={maxStamina}
        playerName={playerName}
        onClose={() => setShowHomeFallback(false)}
        onAdvanceTime={onAdvanceTime}
        onNotify={onNotify}
      />
    );
  }

  const curSpec = DISTRICTS[currentFloor - 1];
  const elevatorTitle = elevatorId === 'elevador' ? 'ELEVADOR LESTE · D1–D7' : 'ELEVADOR CENTRAL · D1–D7';

  return (
    <div className="um-train-fixed-scene">
      {/* FULLSCREEN PROCEDURAL ELEVATOR VIEWPORT */}
      <div className="um-train-viewport" ref={viewportRef}>
        <canvas
          ref={canvasRef}
          className="um-train-main-canvas"
          onMouseMove={handleCanvasMouseMove}
          onMouseLeave={() => setHoveredTarget(null)}
          onClick={handleCanvasClick}
          style={{
            cursor: hoveredTarget ? 'pointer' : 'default',
            objectFit: 'contain',
            touchAction: 'manipulation',
          }}
        />

        {/* Compact top-left shaft label */}
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 14,
            background: 'rgba(14, 11, 20, 0.86)',
            border: '1px solid #3a3248',
            padding: '4px 10px',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 10,
            color: '#E29A3C',
            letterSpacing: 0.8,
            pointerEvents: 'none',
          }}
        >
          {elevatorTitle} · DIA {day} · {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
        </div>

        {/* Diegetic access notice when docked at construction/credential floors */}
        {phase === 'docked' && !curSpec.openAccess && (
          <div
            style={{
              position: 'absolute',
              top: 10,
              right: 14,
              background: 'rgba(20, 14, 24, 0.9)',
              border: `1px solid ${curSpec.accent}`,
              padding: '5px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 10,
              color: '#FEF3C7',
              maxWidth: 420,
            }}
          >
            <Lock size={12} color={curSpec.accent} />
            <span>{curSpec.accessNote}</span>
          </div>
        )}

        {showRumor && (
          <div className="um-train-rumor-pill">
            <Sparkles size={14} className="text-amber" />
            <span className="um-train-rumor-txt">"{ELEVATOR_RUMORS[rumorIndex]}"</span>
            <button
              type="button"
              className="um-train-close-btn"
              onClick={() => setShowRumor(false)}
              aria-label="Fechar boato"
            >
              <X size={12} />
            </button>
          </div>
        )}
      </div>

      {/* BOTTOM-DOCKED INDUSTRIAL DIALOGUE DRAWER (PixelDialoguePortrait + PixelPlayerPortrait) */}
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
                        <div className="um-stat-fill um-fill-mood" style={{ width: `${selectedNpc.mood}%` }} />
                      </div>
                      <span className="um-stat-val">{selectedNpc.mood}%</span>
                    </div>

                    <div className="um-train-stat-item">
                      <span className="um-stat-kicker">Confiança</span>
                      <div className="um-stat-bar">
                        <div
                          className="um-stat-fill um-fill-trust"
                          style={{ width: `${npcTrust[selectedNpc.id] || selectedNpc.trust}%` }}
                        />
                      </div>
                      <span className="um-stat-val">{npcTrust[selectedNpc.id] || selectedNpc.trust}%</span>
                    </div>

                    <button
                      type="button"
                      className="um-train-dialogue-close"
                      onClick={() => setSelectedNpc(null)}
                      title="Encerrar conversa"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>

                <div className="um-train-lore-note">
                  <Info size={12} className="text-amber" />
                  <span>{selectedNpc.loreNote}</span>
                </div>

                <div className="um-train-speech-bubble">
                  <p className="um-train-speech-text">"{selectedNpc.initialSpeech}"</p>

                  {dialogueReply && (
                    <div className="um-train-reply-box">
                      <span className="um-reply-speaker">{selectedNpc.name}:</span>
                      <p className="um-reply-text">"{dialogueReply}"</p>
                    </div>
                  )}
                </div>

                <div className="um-train-choices-wrap">
                  <span className="um-train-choices-kicker">Respostas disponíveis:</span>
                  <div className="um-train-choices-grid">
                    {selectedNpc.dialogueChoices.map((choice, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="um-train-choice-btn"
                        onClick={() => {
                          setDialogueReply(choice.reply);
                          if (choice.gainTrust) {
                            setNpcTrust((prev) => ({
                              ...prev,
                              [selectedNpc.id]: (prev[selectedNpc.id] || selectedNpc.trust) + (choice.gainTrust || 0),
                            }));
                          }
                        }}
                      >
                        <ChevronRight size={14} className="text-cyan" />
                        <span>{choice.label}</span>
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
  );
};
