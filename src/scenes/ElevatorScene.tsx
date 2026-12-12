import React, { useEffect, useRef, useState } from 'react';
import {
  Map,
  X,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  Info,
  Volume2,
  Sparkles,
  LogOut,
  Home,
  Lock,
} from 'lucide-react';
import { playDoorEnter, playErrorBuzz, playStepClick } from '../engine/sfx';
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
  const [hoveredNpcId, setHoveredNpcId] = useState<string | null>(null);
  const [npcTrust, setNpcTrust] = useState<Record<string, number>>({});
  const [showRumor, setShowRumor] = useState<boolean>(false);
  const [rumorIndex, setRumorIndex] = useState<number>(0);
  const [showHomeFallback, setShowHomeFallback] = useState<boolean>(false);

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
      const fc = opts.facing;
      const hipY = footY - 82;
      const shY = hipY - 58 + opts.breath;
      const headY = shY - 22;

      // Ground contact shadow
      pEllipse(ctx, cx, footY + 2, 26, 5, 'rgba(8, 6, 12, 0.55)');

      // Slender trousers & boots
      pTrap(ctx, cx - 10, 16, hipY, cx - 12, 14, footY - 12, OUT);
      pTrap(ctx, cx - 10, 12, hipY + 2, cx - 12, 10, footY - 12, opts.pants);
      pTrap(ctx, cx + 10, 16, hipY, cx + 12, 14, footY - 12, OUT);
      pTrap(ctx, cx + 10, 12, hipY + 2, cx + 12, 10, footY - 12, opts.pants);
      pBox(ctx, cx - 22, footY - 14, 18, 14, '#18141b', OUT, '#3a3245');
      pBox(ctx, cx + 4, footY - 14, 18, 14, '#18141b', OUT, '#3a3245');

      // Layered open coat / jacket over inner shirt
      pTrap(ctx, cx, 46, shY - 2, cx, 50, hipY + 14, OUT);
      pTrap(ctx, cx, 42, shY, cx, 46, hipY + 12, opts.coat);
      // Inner shirt visible through open coat lapels
      pTrap(ctx, cx + 2 * fc, 14, shY + 2, cx + 2 * fc, 12, hipY + 2, opts.shirt);
      // Warm overhead rim light on shoulders
      pRect(ctx, cx - 18, shY, 36, 2, 'rgba(254, 243, 199, 0.42)');
      // Brass buttons or collar accent
      if (opts.hat === 'operator_cap') {
        for (let by = shY + 12; by < hipY - 4; by += 12) {
          pRect(ctx, cx - 6, by, 4, 4, '#E29A3C');
          pRect(ctx, cx + 4, by, 4, 4, '#E29A3C');
        }
      } else if (opts.hat === 'player') {
        // Davi's iconic diagonal satchel strap
        pStepLine(ctx, cx - 16, shY + 4, cx + 14, hipY + 6, 4, '#4a2b16');
        pBox(ctx, cx + 10, hipY - 4, 18, 22, '#6e4527', OUT, '#8f5d38');
      } else if (opts.pose === 'bag') {
        pBox(ctx, cx + 14 * fc - 8, hipY - 2, 16, 24, '#593c28', OUT, '#7c553a');
      }

      // Arms based on posture
      if (opts.pose === 'lever') {
        // Reaching toward the mechanical control lever
        pStepLine(ctx, cx + 16, shY + 12, cx + 42, shY + 28, 10, OUT);
        pStepLine(ctx, cx + 16, shY + 12, cx + 42, shY + 28, 6, opts.coat);
        pEllipse(ctx, cx + 46, shY + 30, 5, 5, opts.skin);
        pRect(ctx, cx - 26, shY + 8, 8, 42, opts.coat);
      } else if (opts.pose === 'rail') {
        // One hand resting on brass handrail, other in pocket
        pStepLine(ctx, cx - 18, shY + 10, cx - 34, shY + 34, 10, OUT);
        pStepLine(ctx, cx - 18, shY + 10, cx - 34, shY + 34, 6, opts.coat);
        pEllipse(ctx, cx - 34, shY + 36, 5, 4, opts.skin);
        pRect(ctx, cx + 16, shY + 10, 8, 36, opts.coat);
      } else {
        pRect(ctx, cx - 24, shY + 8, 8, 42, opts.coat);
        pRect(ctx, cx + 16, shY + 8, 8, 42, opts.coat);
        pEllipse(ctx, cx - 20, shY + 52, 4, 4, opts.skin);
        pEllipse(ctx, cx + 20, shY + 52, 4, 4, opts.skin);
      }

      // Neck & slender head (Viselner minimal 2px eyes)
      pRect(ctx, cx - 5, shY - 8, 10, 10, opts.skin);
      pEllipse(ctx, cx, headY, 13, 15, OUT);
      pEllipse(ctx, cx, headY, 11, 13, opts.skin);
      // Subtle chin shadow
      pRect(ctx, cx - 6, headY + 8, 12, 3, 'rgba(20, 16, 19, 0.22)');
      // Minimal 2px eyes
      pRect(ctx, cx + (fc > 0 ? 1 : -7), headY - 2, 2, 2, OUT);
      pRect(ctx, cx + (fc > 0 ? 6 : -2), headY - 2, 2, 2, OUT);

      // Hair / Hat identity
      if (opts.hat === 'operator_cap' || opts.hat === 'guard_cap') {
        pTrap(ctx, cx, 24, headY - 18, cx, 26, headY - 8, opts.coat);
        pRect(ctx, cx - 12 + (fc > 0 ? 4 : -4), headY - 10, 24, 4, OUT);
        pRect(ctx, cx - 4, headY - 15, 8, 4, '#E29A3C'); // brass cap badge
      } else if (opts.hat === 'hardhat') {
        pEllipse(ctx, cx, headY - 10, 16, 10, '#d97706');
        pRect(ctx, cx - 18, headY - 8, 36, 4, '#b45309');
        pRect(ctx, cx - 4, headY - 16, 8, 5, '#FEF3C7'); // headlamp
      } else if (opts.hat === 'beanie') {
        pEllipse(ctx, cx, headY - 10, 14, 10, '#3b4d6b');
        pRect(ctx, cx - 14, headY - 6, 28, 4, '#64748b');
      } else if (opts.hat === 'bun') {
        pEllipse(ctx, cx, headY - 10, 13, 8, opts.hair);
        pEllipse(ctx, cx - 12 * fc, headY - 14, 7, 7, opts.hair);
      } else if (opts.hat === 'player') {
        // Davi's spiky brown hair
        pTrap(ctx, cx, 24, headY - 16, cx, 28, headY - 6, opts.hair);
        pRect(ctx, cx - 12, headY - 21, 6, 7, opts.hair);
        pRect(ctx, cx - 2, headY - 23, 6, 8, opts.hair);
        pRect(ctx, cx + 7, headY - 19, 6, 6, opts.hair);
      } else {
        pEllipse(ctx, cx, headY - 10, 13, 7, opts.hair);
      }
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
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      const cxOff = snap((W - 1024) / 2);

      const isMoving = phys.phase === 'moving_up' || phys.phase === 'moving_down';
      const shakeAmp = isMoving ? Math.min(2.2, Math.abs(phys.velocity) * 2.4) : 0;
      const vibX = shakeAmp > 0 ? snap((Math.random() - 0.5) * shakeAmp * 2) : 0;
      const vibY = shakeAmp > 0 ? snap((Math.random() - 0.5) * shakeAmp * 2) : 0;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(vibX, vibY);

      const winX = cxOff + 236;
      const winY = 124;
      const winW = 552;
      const winH = 340;
      const floorY = 468;

      // =====================================================================
      // 1. VERTICAL CAVERN SHAFT (3-LAYER PARALLAX) & DISTRICT LOBBY VIEW
      // =====================================================================
      pRect(ctx, winX - 10, winY - 10, winW + 20, winH + 20, '#090b10');

      ctx.save();
      ctx.beginPath();
      ctx.rect(winX, winY, winW, winH);
      ctx.clip();

      const curSpec = DISTRICTS[Math.max(0, Math.min(6, Math.round(phys.floorFloat) - 1))];

      // LAYER 1 (FAR): Cavern basalt rock wall, steam pipes & distant lights
      const farOff = ((phys.shaftScroll * 0.35) % 160 + 160) % 160;
      pRect(ctx, winX, winY, winW, winH, '#0d1018');
      for (let ry = winY - 160; ry < winY + winH + 160; ry += 80) {
        const y = snap(ry - farOff);
        pRect(ctx, winX, y, winW, 6, '#151a26');
        pRect(ctx, winX + 44, y + 18, 22, 12, '#1a2232');
        pRect(ctx, winX + winW - 76, y + 26, 26, 12, '#1a2232');
        // Distant tunnel amber / cyan cavern beacon
        pRect(ctx, winX + 52, y + 22, 6, 4, '#b45309');
        pRect(ctx, winX + winW - 66, y + 30, 6, 4, '#0891b2');
      }
      // Vertical distant pipes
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

      // Giant steel counterweight rushing in the OPPOSITE direction during transit
      if (isMoving) {
        const cwY = winY + (((phys.counterweightY % (winH + 260)) + (winH + 260)) % (winH + 260)) - 130;
        pBox(ctx, winX + winW - 96, cwY, 54, 128, '#2d3546', OUT, '#4b5873', '#171c26');
        for (let wy = cwY + 14; wy < cwY + 116; wy += 16) {
          pRect(ctx, winX + winW - 90, wy, 42, 4, '#1b202b');
        }
        pRect(ctx, winX + winW - 72, winY, 4, Math.max(0, cwY - winY), '#64748b');
      }

      // Floor level plaques (D1..D7) scrolling past in exact sync with floorFloat!
      for (const d of DISTRICTS) {
        const deltaFloors = d.num - phys.floorFloat;
        const levelY = winY + 120 + deltaFloors * 420;
        if (levelY > winY - 260 && levelY < winY + winH + 220) {
          // District Lobby Panorama (visible when docked or passing closely)
          const lobbyTop = snap(levelY - 120);
          pRect(ctx, winX, lobbyTop, winW, 340, d.lobbyBg);
          // Lobby overhead fluorescent strip & warm glow
          pBox(ctx, winX + 110, lobbyTop + 20, winW - 220, 12, d.accent, OUT, d.lobbyLight);
          const lGlow = ctx.createRadialGradient(winX + winW / 2, lobbyTop + 44, 10, winX + winW / 2, lobbyTop + 140, 260);
          lGlow.addColorStop(0, 'rgba(254, 243, 199, 0.22)');
          lGlow.addColorStop(1, 'rgba(254, 243, 199, 0)');
          ctx.fillStyle = lGlow;
          ctx.fillRect(winX, lobbyTop, winW, 340);

          // District-specific architectural details in the lobby
          if (d.num === 3) {
            // D3 Market archways & warm lanterns
            for (let lx = winX + 60; lx < winX + winW - 60; lx += 120) {
              pBox(ctx, lx, lobbyTop + 72, 76, 170, '#19141d', OUT, '#3a2e40');
              pRect(ctx, lx + 24, lobbyTop + 86, 28, 12, '#f59e0b');
            }
          } else if (d.num === 4) {
            // D4 Residential doors, corridor & clotheslines
            for (let lx = winX + 70; lx < winX + winW - 70; lx += 130) {
              pBox(ctx, lx, lobbyTop + 92, 66, 150, '#2c232d', OUT, '#473949');
              pBox(ctx, lx + 14, lobbyTop + 112, 38, 128, '#4a3528', OUT, '#6b4d3b');
              pRect(ctx, lx + 26, lobbyTop + 124, 14, 10, '#f59e0b');
            }
          } else {
            // Industrial / Restricted / Under-construction lobby with security grille
            for (let gx = winX + 40; gx < winX + winW - 20; gx += 44) {
              pRect(ctx, gx, lobbyTop + 60, 6, 210, '#242a38');
            }
            // Hazard construction stripe across gate
            const hzY = lobbyTop + 196;
            pBox(ctx, winX + 36, hzY, winW - 72, 20, '#141013', OUT);
            for (let hx = winX + 44; hx < winX + winW - 56; hx += 22) {
              pStepLine(ctx, hx, hzY + 16, hx + 10, hzY + 4, 6, d.accent);
            }
          }

          // Lobby floor platform
          pBox(ctx, winX, lobbyTop + 268, winW, 74, '#232733', OUT, '#3e4559');

          // Huge painted district plaque on lobby wall
          const plW = 290;
          const plX = snap(winX + (winW - plW) / 2);
          const plY = snap(lobbyTop + 46);
          pBox(ctx, plX, plY, plW, 44, '#14111d', d.accent, '#2a2438');
          ctx.fillStyle = d.lobbyLight;
          ctx.font = 'bold 16px "Pixelify Sans", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${d.code} · ${d.shortName.toUpperCase()}  (-${d.depthM}m)`, winX + winW / 2, plY + 22);
          ctx.fillStyle = d.openAccess ? '#7cc447' : '#f59e0b';
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.fillText(d.openAccess ? 'ACESSO LIBERADO' : 'SETOR EM OBRA / CREDENCIAL', winX + winW / 2, plY + 36);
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
      // Fast dust streaks when moving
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
      const closedSpan = winW / 2;
      const gateW = Math.max(26, snap(closedSpan * (1 - phys.doorOpen * 0.88)));

      const drawPantograph = (startX: number, width: number, fromLeft: boolean) => {
        const gx = fromLeft ? startX : startX - width;
        // Dark translucent screen behind closed gate
        ctx.fillStyle = 'rgba(12, 10, 18, 0.34)';
        ctx.fillRect(gx, winY, width, winH);
        // Vertical iron pickets & diamond scissor bars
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
        // Heavy leading edge stile
        const edgeX = fromLeft ? gx + width - 10 : gx;
        pBox(ctx, edgeX, winY, 10, winH, '#31394a', OUT, '#5b6782');
      };
      drawPantograph(winX, gateW, true);
      drawPantograph(winX + winW, gateW, false);

      ctx.restore(); // End shaft window clip

      // =====================================================================
      // 3. FULLSCREEN HEAVY INDUSTRIAL CABIN SHELL (NO BLACK SIDEBARS!)
      // =====================================================================
      // Top ceiling beam across full width W
      pBox(ctx, 0, 0, W, winY, '#1c1926', OUT, '#2f293d', '#110e17');
      // Left cabin wall (0 .. winX) & Right cabin wall (winX + winW .. W)
      pBox(ctx, 0, winY, winX, floorY - winY, '#221f2d', OUT, '#353045', '#13101a');
      pBox(ctx, winX + winW, winY, W - (winX + winW), floorY - winY, '#221f2d', OUT, '#353045', '#13101a');

      // Riveted vertical steel panel ribs across left & right walls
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

      // Heavy steel frame surrounding the shaft portal
      pBox(ctx, winX - 14, winY - 10, 14, winH + 14, '#2d293b', OUT, '#4a435e');
      pBox(ctx, winX + winW, winY - 10, 14, winH + 14, '#2d293b', OUT, '#4a435e');
      pBox(ctx, winX - 14, winY - 12, winW + 28, 12, '#2d293b', OUT, '#4a435e');

      // Oxidized brass handrail along both cabin walls
      const railY = 342;
      pBox(ctx, 12, railY, winX - 28, 10, '#a37b36', OUT, '#f5d487', '#5c4218');
      pBox(ctx, winX + winW + 16, railY, W - (winX + winW) - 28, 10, '#a37b36', OUT, '#f5d487', '#5c4218');

      // Mechanical Bronze Command Lever Box (next to Seu Arnaldo on left wall)
      const levX = cxOff + 206;
      const levY = 312;
      pBox(ctx, levX - 14, levY, 28, 56, '#2b2636', OUT, '#49415c');
      pRect(ctx, levX - 4, levY + 8, 8, 40, '#110e17');
      const handleY = snap(levY + 28 + phys.leverAngle * 14);
      pStepLine(ctx, levX, levY + 28, levX + 18, handleY, 4, '#b5934e');
      pEllipse(ctx, levX + 20, handleY, 6, 6, '#DC2626');

      // Industrial Diamond-Tread Steel Floor across full width W
      pBox(ctx, 0, floorY, W, H - floorY, '#1c1a24', OUT, '#353145', '#0e0c14');
      // Safety yellow/black hazard threshold strip right at the elevator door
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

      // Interpolated live depth in meters (-40m at D1 .. -380m at D7)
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

      // Left: District code & name
      ctx.textAlign = 'left';
      ctx.font = 'bold 24px "Pixelify Sans", monospace';
      ctx.fillStyle = curSpec.accent;
      ctx.fillText(curSpec.code, dispX + 20, dispY + 40);

      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#FEF3C7';
      ctx.fillText(curSpec.shortName.toUpperCase(), dispX + 66, dispY + 31);
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillStyle = arrowColor;
      ctx.fillText(arrowLabel, dispX + 66, dispY + 48);

      // Right: Depth meter & 7 LED dots
      ctx.textAlign = 'right';
      ctx.font = 'bold 18px "Pixelify Sans", monospace';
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

      // Rotating Amber-Red Giroflex Beacon on top-left of portal when doors close / moving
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
      // 5. SLENDER GUSTAVO VISELNER PASSENGERS, OPERATOR & PROTAGONIST
      // =====================================================================
      // Protagonist Davi Carvalho leaning on the right handrail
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

      // Operator (Seu Arnaldo) + dynamic floor passengers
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

        // Hover / Selection brackets
        const isHovered = hoveredNpcId === npc.id;
        const isSelected = selectedNpc?.id === npc.id;
        if (isHovered || isSelected) {
          const accent = isSelected ? '#50C8C2' : '#E29A3C';
          const bx = snap(nx - 34);
          const by = snap(floorY - 152);
          const bw = 68;
          const bh = 180;
          pRect(ctx, bx, by, 12, 2, accent);
          pRect(ctx, bx, by, 2, 12, accent);
          pRect(ctx, bx + bw - 12, by, 12, 2, accent);
          pRect(ctx, bx + bw - 2, by, 2, 12, accent);
          pRect(ctx, bx, by + bh - 2, 12, 2, accent);
          pRect(ctx, bx, by + bh - 12, 2, 12, accent);
          pRect(ctx, bx + bw - 12, by + bh - 2, 12, 2, accent);
          pRect(ctx, bx + bw - 2, by + bh - 12, 2, 12, accent);

          const tagW = Math.max(92, npc.name.length * 8 + 18);
          const tagX = snap(nx - tagW / 2);
          const tagY = by - 22;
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
  }, [activeNpcs, hoveredNpcId, selectedNpc, showHomeFallback, onAdvanceTime, onNotify, onArriveDistrict]);

  // Canvas NPC hover & click detection
  const getLogicalCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const W = logicalWidthRef.current;
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * 576;
    return { x, y, cxOff: snap((W - 1024) / 2) };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getLogicalCoords(e);
    if (!pt) return;
    const found = activeNpcs.find((npc) => {
      const nx = pt.cxOff + npc.slotX;
      return pt.x >= nx - 34 && pt.x <= nx + 34 && pt.y >= 316 && pt.y <= 500;
    });
    setHoveredNpcId(found ? found.id : null);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getLogicalCoords(e);
    if (!pt) return;
    const found = activeNpcs.find((npc) => {
      const nx = pt.cxOff + npc.slotX;
      return pt.x >= nx - 34 && pt.x <= nx + 34 && pt.y >= 316 && pt.y <= 500;
    });
    if (found) {
      setSelectedNpc(found);
      setDialogueReply(null);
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
    onNotify(`${spec.code}: ${spec.accessNote}`);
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
          onClick={handleCanvasClick}
          style={{ cursor: hoveredNpcId ? 'pointer' : 'default' }}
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

      {/* INDUSTRIAL DESTINATION BUTTON PANEL (D1–D7) & ACTIONS */}
      <div className="um-train-dock-bar">
        <div className="um-train-dock-content" style={{ flexWrap: 'wrap', gap: 6 }}>
          {/* D1 to D7 Tactile Push-Button Panel */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {DISTRICTS.map((d) => {
              const isHere = currentFloor === d.num && phase === 'docked';
              const isTarget = targetFloor === d.num && phase !== 'docked';
              return (
                <button
                  key={d.num}
                  type="button"
                  disabled={phase !== 'docked'}
                  onClick={() => handleSelectDestination(d.num)}
                  title={`${d.fullName} (-${d.depthM}m)`}
                  className="um-train-action-btn"
                  style={{
                    padding: '5px 8px',
                    fontSize: 11,
                    borderColor: isHere ? d.accent : isTarget ? '#50C8C2' : '#3a3248',
                    background: isHere ? 'rgba(226, 154, 60, 0.22)' : isTarget ? 'rgba(80, 200, 194, 0.18)' : '#171321',
                    color: isHere ? '#FEF3C7' : d.openAccess ? '#e2e8f0' : '#94a3b8',
                  }}
                >
                  {isTarget && (targetFloor < currentFloor ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
                  <span style={{ fontWeight: 800, color: d.accent }}>{d.code}</span>
                  <span>{d.shortName}</span>
                </button>
              );
            })}
          </div>

          <div className="um-train-dock-sep" />

          {/* Context-sensitive Disembark Button */}
          {currentFloor === 3 && (
            <button
              type="button"
              disabled={phase !== 'docked'}
              className="um-train-action-btn um-train-btn-amber"
              onClick={handleDisembark}
            >
              <LogOut size={13} />
              <span>SAIR NO DISTRITO 03 (RUA)</span>
            </button>
          )}
          {currentFloor === 4 && (
            <button
              type="button"
              disabled={phase !== 'docked'}
              className="um-train-action-btn um-train-btn-travel"
              onClick={handleDisembark}
            >
              <Home size={13} />
              <span>DESEMBARCAR NO D4 (MORADIAS)</span>
            </button>
          )}

          {onOpenMap && (
            <button
              type="button"
              className="um-train-action-btn um-train-btn-secondary"
              onClick={onOpenMap}
            >
              <Map size={13} />
              <span>MAPA GERAL</span>
            </button>
          )}

          <button
            type="button"
            className="um-train-action-btn um-train-btn-secondary"
            onClick={() => {
              setRumorIndex((prev) => (prev + 1) % ELEVATOR_RUMORS.length);
              setShowRumor(true);
            }}
          >
            <Volume2 size={13} />
            <span>RUMORES</span>
          </button>

          <div className="um-train-dock-spacer" />

          <button
            type="button"
            disabled={phase !== 'docked'}
            className="um-train-action-btn um-train-btn-disembark"
            onClick={onClose}
            title="Sair do elevador (ESC)"
          >
            <X size={13} />
            <span>SAIR [ESC]</span>
          </button>
        </div>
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
