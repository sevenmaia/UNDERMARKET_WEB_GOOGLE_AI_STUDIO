import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Sparkles,
  Volume2,
  X,
  Swords,
  Eye,
  Shield,
  Zap,
  Coins,
  ChevronRight,
  Info,
  Trophy,
} from 'lucide-react';
import { playCoinChime, playDoorEnter } from '../engine/sfx';
import { PixelDialoguePortrait } from '../components/PixelSprites';

export interface BoxingArenaSceneProps {
  money: number;
  hour: number;
  minute: number;
  day: number;
  stamina: number;
  maxStamina: number;
  playerName: string;
  onClose: () => void;
  onAdvanceTime: (hours: number) => void;
  onUpdateMoney: (delta: number) => void;
  onUpdateStamina: (nextStamina: number) => void;
  onNotify: (msg: string) => void;
}

export type ArenaMode = 'spectating' | 'fighting';

type BoxerAction = 'idle' | 'jab' | 'hook' | 'block' | 'hit' | 'ko';

interface ArenaNpc {
  id: string;
  name: string;
  profession: string;
  archetype: string;
  coatColor: string;
  skinColor: string;
  mood: number;
  trust: number;
  loreNote: string;
  x: number;
  y: number;
  w: number;
  h: number;
  initialSpeech: string;
  dialogueChoices: {
    label: string;
    reply: string;
    gainTrust?: number;
  }[];
}

const ARENA_NPCS: ArenaNpc[] = [
  {
    id: 'barman_tiao',
    name: 'Tião do Balcão',
    profession: 'Barman da Arena',
    archetype: 'Comerciante da Arena',
    coatColor: '#78350f',
    skinColor: '#d9a077',
    mood: 80,
    trust: 55,
    loreNote: 'Serve malte filtrado no balcão lateral e conhece todos os segredos das lutas do Setor N-3.',
    x: 64,
    y: 266,
    w: 76,
    h: 96,
    initialSpeech:
      'Bem-vindo ao balcão da Arena, Carvalho! Vai um malte filtrado gelado pra recuperar o fôlego, ou quer saber quem tá pagando bem hoje?',
    dialogueChoices: [
      {
        label: 'Onde o pessoal está fazendo as apostas?',
        reply:
          'Fala com o Seu Joaquim lá na ponta direita da plateia — o coroa de barba branca segurando a lata. Ele anota o bolão de cada luta na caderneta dele.',
        gainTrust: 5,
      },
      {
        label: 'O pessoal da Segurança do D05 não implica com o clube?',
        reply:
          'Que nada! Metade dos guardas de folga vem assistir às lutas da varanda superior. Enquanto ninguém puxar ferramenta cortante, o ringue é território neutro.',
      },
    ],
  },
  {
    id: 'velho_joaquim',
    name: 'Seu Joaquim',
    profession: 'Soldador Aposentado & Banca de Apostas',
    archetype: 'Torcedor Fiel',
    coatColor: '#64748b',
    skinColor: '#d9a077',
    mood: 85,
    trust: 65,
    loreNote: 'Anota as apostas da plateia em Moedas da Liberdade. Nunca perdeu uma noite de boxe desde que se aposentou do D07.',
    x: 874,
    y: 406,
    w: 96,
    h: 146,
    initialSpeech:
      'E aí, rapaz! Chegou na hora boa da Luta nº 12. Quer colocar umas Moedas da Liberdade na caderneta ou só apreciar o combate?',
    dialogueChoices: [
      {
        label: 'Em quem o senhor está apostando nesta luta?',
        reply:
          'A Valquíria tem uma esquiva afiada demais! O Trovão bate pesado igual marreta de tuneladora, mas se ele cansar no segundo round, ela leva por pontos.',
        gainTrust: 5,
      },
      {
        label: 'Seu avô Carvalho costumava vir aqui?',
        reply:
          'Seu avô não subia no ringue, mas foi ele quem soldou a estrutura dessa varanda esquerda e instalou aqueles três refletores do teto! Olhe só como continuam firmes.',
        gainTrust: 10,
      },
    ],
  },
];

interface RankedFighter {
  rank: number;
  name: string;
  district: string;
  record: string;
  style: string;
  purse: number;
  isChampion?: boolean;
  isChallengerSlot?: boolean;
}

const ARENA_RANKINGS: RankedFighter[] = [
  { rank: 1, name: 'Victor "Marreta" Kowalski', district: 'D07', record: '19V-0D (14 KO)', style: 'Demolidor', purse: 350, isChampion: true },
  { rank: 2, name: 'Helena "Sombra" Viana', district: 'D05', record: '16V-2D (9 KO)', style: 'Contra-golpe', purse: 260 },
  { rank: 3, name: 'Rogério "Caldeira" Mota', district: 'D06', record: '14V-3D (11 KO)', style: 'Peso Pesado', purse: 220 },
  { rank: 4, name: 'Kátia "Valquíria" Rocha', district: 'D03', record: '13V-2D (7 KO)', style: 'Esquiva & Jab', purse: 180 },
  { rank: 5, name: 'Bruno "Trilho" Santana', district: 'D07', record: '11V-4D (8 KO)', style: 'Pressão', purse: 160 },
  { rank: 6, name: 'Jonas "Trovão" Lima', district: 'D06', record: '10V-4D (6 KO)', style: 'Cruzado Pesado', purse: 140 },
  { rank: 7, name: 'Denise "Faísca" Nogueira', district: 'D04', record: '9V-5D (4 KO)', style: 'Velocidade', purse: 125 },
  { rank: 8, name: 'Marcos "Rebite" Ferreira', district: 'D03', record: '8V-5D (5 KO)', style: 'Guarda Fechada', purse: 115 },
  { rank: 9, name: 'Caio "Bomba" Teixeira', district: 'D06', record: '7V-6D (5 KO)', style: 'Agressivo', purse: 110 },
  { rank: 10, name: 'Taís "Lâmina" Prado', district: 'D04', record: '6V-5D (2 KO)', style: 'Técnico', purse: 100 },
  { rank: 11, name: 'Gilberto "Ferrugem" Alves', district: 'D06', record: '5V-7D (3 KO)', style: 'Resistência', purse: 95 },
  { rank: 12, name: 'Vaga do Desafiante', district: 'D03', record: 'Estreante', style: 'Box 07', purse: 110, isChallengerSlot: true },
];

const RANKING_BOARD_RECT = { x: 944, y: 112, w: 74, h: 106 };

const ARENA_RUMORS = [
  'Luta nº 12 da noite: Jonas "Trovão" (Canto Vermelho) enfrenta Kátia "Valquíria" (Canto Azul) pelo troféu dos operários do Setor N-3.',
  'Dizem que os campeões do torneio de sábado recebem convites até dos representantes do Distrito 02 para lutas de exibição.',
  'Treinar ou lutar na Arena exige fôlego em dia — mas uma vitória no ringue rende até Cr$ 120 de premiação imediata.',
  'O saco de pancadas no canto direito veio de um antigo quartel de treinamento de 2035 e foi remendado com lona de esteira.',
];

// ============================================================================
// PIXEL ART PRIMITIVES (2PX PIXEL GRID SNAP, THICK #141013 OUTLINES, ZERO VECTORS)
// ============================================================================
const P = 2;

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
  outline = '#141013',
  topHighlight?: string,
  bottomShadow?: string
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
    if (topHighlight) {
      ctx.fillStyle = topHighlight;
      ctx.fillRect(sx + P, sy + P, sw - P * 2, P);
    }
    if (bottomShadow) {
      ctx.fillStyle = bottomShadow;
      ctx.fillRect(sx + P, sy + sh - P * 2, sw - P * 2, P);
    }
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
    const cx = snap(x0 + (x1 - x0) * t);
    const cy = snap(y0 + (y1 - y0) * t);
    ctx.fillRect(cx, cy, tw, tw);
  }
}

function pPixelCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  outline?: string
) {
  const scx = snap(cx);
  const scy = snap(cy);
  const sr = snap(r);
  for (let dy = -sr; dy <= sr; dy += P) {
    for (let dx = -sr; dx <= sr; dx += P) {
      const distSq = dx * dx + dy * dy;
      if (distSq <= sr * sr) {
        if (outline && distSq >= (sr - P) * (sr - P)) {
          ctx.fillStyle = outline;
        } else {
          ctx.fillStyle = fill;
        }
        ctx.fillRect(scx + dx, scy + dy, P, P);
      }
    }
  }
}

// Synthesized brass boxing ring bell (1 = start round, 2 = end round, 3 = KO / end bout)
let bellAudioCtx: AudioContext | null = null;
function playBoxingBell(strikes: 1 | 2 | 3 = 1) {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!bellAudioCtx) bellAudioCtx = new AudioCtx();
    if (bellAudioCtx.state === 'suspended') {
      bellAudioCtx.resume().catch(() => {});
    }
    const partials = [
      { freq: 880, gain: 0.16, decay: 0.95 },
      { freq: 1345, gain: 0.11, decay: 0.72 },
      { freq: 2115, gain: 0.08, decay: 0.5 },
      { freq: 2980, gain: 0.05, decay: 0.34 },
    ];
    for (let s = 0; s < strikes; s++) {
      const t0 = bellAudioCtx.currentTime + s * 0.23;
      for (const p of partials) {
        const osc = bellAudioCtx.createOscillator();
        const gain = bellAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(p.gain, t0 + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + p.decay);
        osc.connect(gain);
        gain.connect(bellAudioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + p.decay + 0.02);
      }
    }
  } catch {
    // Ignore WebAudio errors if blocked before user gesture
  }
}

const DAILY_BOUT_LIMIT = 3;
// Persists daily card progress across scene re-entries during the same in-game day
const arenaDailyMemory: Record<number, { completed: number; playerFought: boolean }> = {};

function getDailyArenaRecord(day: number) {
  if (!arenaDailyMemory[day]) {
    arenaDailyMemory[day] = { completed: 0, playerFought: false };
  }
  return arenaDailyMemory[day];
}

type BoutPhase = 'round_intro' | 'fighting' | 'round_break' | 'post_fight' | 'card_closed';

interface SpeechBubble {
  speaker: 'bar' | 'joaquim' | 'ref' | 'crowd';
  x: number;
  y: number;
  text: string;
  timer: number;
  maxTimer: number;
  accent: string;
}

interface FightStats {
  leftHits: number;
  leftHeavy: number;
  leftBlocks: number;
  rightHits: number;
  rightHeavy: number;
  rightBlocks: number;
}

interface FightResultSummary {
  boutNumber: number;
  winner: 'red' | 'blue' | 'draw';
  winnerName: string;
  method: string;
  leftName: string;
  rightName: string;
  leftHits: number;
  rightHits: number;
  leftBlocks: number;
  rightBlocks: number;
  leftHp: number;
  rightHp: number;
  judge1Left: number;
  judge1Right: number;
  judge2Left: number;
  judge2Right: number;
  totalLeft: number;
  totalRight: number;
  payoutNote?: string;
}

export const BoxingArenaScene: React.FC<BoxingArenaSceneProps> = ({
  money,
  hour,
  minute,
  day,
  stamina,
  maxStamina,
  playerName,
  onClose,
  onAdvanceTime,
  onUpdateMoney,
  onUpdateStamina,
  onNotify,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const initialDaily = getDailyArenaRecord(day);
  const [mode, setMode] = useState<ArenaMode>('spectating');
  const [boutsCompletedToday, setBoutsCompletedToday] = useState<number>(initialDaily.completed);
  const [boutNumber, setBoutNumber] = useState<number>(Math.min(DAILY_BOUT_LIMIT, initialDaily.completed + 1));
  const [boutPhase, setBoutPhase] = useState<BoutPhase>(
    initialDaily.completed >= DAILY_BOUT_LIMIT ? 'card_closed' : 'round_intro'
  );
  const [phaseTicks, setPhaseTicks] = useState<number>(initialDaily.completed >= DAILY_BOUT_LIMIT ? 0 : 3);
  const [round, setRound] = useState<number>(1);
  const [roundTimer, setRoundTimer] = useState<number>(25);
  const [leftHp, setLeftHp] = useState<number>(100);
  const [rightHp, setRightHp] = useState<number>(100);
  const [fightStamina, setFightStamina] = useState<number>(100);
  const [betCorner, setBetCorner] = useState<'red' | 'blue' | null>(null);
  const [betAmount] = useState<number>(40);
  const [fightResult, setFightResult] = useState<FightResultSummary | null>(null);

  const [selectedNpc, setSelectedNpc] = useState<ArenaNpc | null>(null);
  const [dialogueReply, setDialogueReply] = useState<string | null>(null);
  const [hoveredNpcId, setHoveredNpcId] = useState<string | null>(null);
  const [hoveredBoard, setHoveredBoard] = useState<boolean>(false);
  const [showRankingBoard, setShowRankingBoard] = useState<boolean>(false);
  const [lastFoughtDay, setLastFoughtDay] = useState<number | null>(initialDaily.playerFought ? day : null);
  const [playerWins, setPlayerWins] = useState<number>(0);
  const [rumorIndex, setRumorIndex] = useState<number>(0);
  const [showRumor, setShowRumor] = useState<boolean>(false);
  const [npcTrust, setNpcTrust] = useState<Record<string, number>>({});

  const cardClosedToday = boutsCompletedToday >= DAILY_BOUT_LIMIT;
  const canFightToday = lastFoughtDay !== day && !cardClosedToday;

  const fightStatsRef = useRef<FightStats>({
    leftHits: 0,
    leftHeavy: 0,
    leftBlocks: 0,
    rightHits: 0,
    rightHeavy: 0,
    rightBlocks: 0,
  });

  // Live fighter animation state in ref for 60fps canvas access
  const fightersRef = useRef<{
    leftX: number;
    rightX: number;
    leftAction: BoxerAction;
    rightAction: BoxerAction;
    leftActionTimer: number;
    rightActionTimer: number;
    hitSparks: { x: number; y: number; vx: number; vy: number; life: number; color: string }[];
    crowdCheerTimer: number;
    isHoldingBlock: boolean;
    comboCount: number;
    lastAttackTime: number;
    shakeTimer: number;
    leftHpTrail: number;
    rightHpTrail: number;
    bubbles: SpeechBubble[];
    roundCardTitle: string;
    roundCardSub: string;
    roundCardTimer: number;
    roundCardMax: number;
  }>({
    leftX: 468,
    rightX: 576,
    leftAction: 'idle',
    rightAction: 'idle',
    leftActionTimer: 0,
    rightActionTimer: 0,
    hitSparks: [],
    crowdCheerTimer: 0,
    isHoldingBlock: false,
    comboCount: 0,
    lastAttackTime: 0,
    shakeTimer: 0,
    leftHpTrail: 100,
    rightHpTrail: 100,
    bubbles: [],
    roundCardTitle: initialDaily.completed >= DAILY_BOUT_LIMIT ? '' : 'ROUND 1',
    roundCardSub:
      initialDaily.completed >= DAILY_BOUT_LIMIT
        ? ''
        : `CARD DO DIA ${day} · LUTA ${initialDaily.completed + 1}/${DAILY_BOUT_LIMIT}`,
    roundCardTimer: initialDaily.completed >= DAILY_BOUT_LIMIT ? 0 : 2.2,
    roundCardMax: 2.2,
  });

  const stateRef = useRef({
    mode,
    leftHp,
    rightHp,
    fightStamina,
    round,
    betCorner,
    boutPhase,
    boutNumber,
    phaseTicks,
    boutsCompletedToday,
  });
  useEffect(() => {
    stateRef.current = {
      mode,
      leftHp,
      rightHp,
      fightStamina,
      round,
      betCorner,
      boutPhase,
      boutNumber,
      phaseTicks,
      boutsCompletedToday,
    };
  }, [mode, leftHp, rightHp, fightStamina, round, betCorner, boutPhase, boutNumber, phaseTicks, boutsCompletedToday]);

  // Spawn an in-world speech bubble over the bar, Seu Joaquim, referee, or crowd (NEVER center screen)
  const pushBubble = (
    speaker: SpeechBubble['speaker'],
    text: string,
    duration = 2.4
  ) => {
    const f = fightersRef.current;
    const pos =
      speaker === 'bar'
        ? { x: 112, y: 244, accent: '#E29A3C' }
        : speaker === 'joaquim'
        ? { x: 896, y: 372, accent: '#50C8C2' }
        : speaker === 'ref'
        ? { x: 648, y: 170, accent: '#FEF3C7' }
        : { x: 260 + Math.floor(Math.random() * 480), y: 400, accent: '#F59E0B' };
    // Replace existing bubble from same speaker to keep scene crisp
    f.bubbles = f.bubbles.filter((b) => b.speaker !== speaker).slice(-2);
    f.bubbles.push({
      speaker,
      x: pos.x,
      y: pos.y,
      text,
      timer: duration,
      maxTimer: duration,
      accent: pos.accent,
    });
  };

  const showRoundCard = (title: string, sub: string, duration = 2.2) => {
    const f = fightersRef.current;
    f.roundCardTitle = title;
    f.roundCardSub = sub;
    f.roundCardTimer = duration;
    f.roundCardMax = duration;
  };

  const resetStats = () => {
    fightStatsRef.current = {
      leftHits: 0,
      leftHeavy: 0,
      leftBlocks: 0,
      rightHits: 0,
      rightHeavy: 0,
      rightBlocks: 0,
    };
  };

  const finalizeBout = (
    reason: 'ko_left' | 'ko_right' | 'decision',
    finalLeftHp: number,
    finalRightHp: number
  ) => {
    if (stateRef.current.boutPhase === 'post_fight') return;
    const st = fightStatsRef.current;
    const curMode = stateRef.current.mode;
    const curRound = stateRef.current.round;
    const curBout = stateRef.current.boutNumber;
    const curBet = stateRef.current.betCorner;
    const leftName = curMode === 'fighting' ? `${playerName} (Você)` : 'Jonas "Trovão"';
    const rightName = 'Kátia "Valquíria"';

    // Boxing judges scoring: points for hits (+3, heavy +2), blocks (+4), remaining HP (hp / 2)
    const baseLeft = st.leftHits * 3 + st.leftHeavy * 2 + st.leftBlocks * 4 + Math.round(finalLeftHp / 2);
    const baseRight = st.rightHits * 3 + st.rightHeavy * 2 + st.rightBlocks * 4 + Math.round(finalRightHp / 2);
    const judge1Left = baseLeft;
    const judge1Right = baseRight;
    const judge2Left = Math.max(0, baseLeft + (st.leftBlocks >= st.rightBlocks ? 2 : -1));
    const judge2Right = Math.max(0, baseRight + (st.rightHeavy >= st.leftHeavy ? 2 : -1));
    const totalLeft = judge1Left + judge2Left;
    const totalRight = judge1Right + judge2Right;

    let winner: 'red' | 'blue' | 'draw' = 'draw';
    let method = 'DECISÃO DOS JUÍZES';
    if (reason === 'ko_right') {
      winner = 'red';
      method = `NOCAUTE NO ROUND ${curRound}`;
    } else if (reason === 'ko_left') {
      winner = 'blue';
      method = `NOCAUTE NO ROUND ${curRound}`;
    } else {
      if (totalLeft > totalRight) winner = 'red';
      else if (totalRight > totalLeft) winner = 'blue';
      else if (finalLeftHp > finalRightHp) winner = 'red';
      else if (finalRightHp > finalLeftHp) winner = 'blue';
      else winner = 'draw';
      method = winner === 'draw' ? 'EMPATE POR PONTOS' : 'DECISÃO DOS JUÍZES';
    }

    const winnerName =
      winner === 'red' ? leftName : winner === 'blue' ? rightName : 'Empate Técnico';

    playBoxingBell(3);
    pushBubble('ref', reason === 'decision' ? 'FIM DE LUTA!' : 'NOCAUTE!', 2.6);
    fightersRef.current.crowdCheerTimer = 2.6;
    fightersRef.current.isHoldingBlock = false;

    let payoutNote: string | undefined;
    if (curMode === 'fighting') {
      onAdvanceTime(0.5);
      if (winner === 'red') {
        playCoinChime();
        onUpdateMoney(110);
        setPlayerWins((w) => w + 1);
        payoutNote = 'PRÊMIO DE VITÓRIA RECEBIDO: +Cr$ 110';
        onNotify(`${method}! Você venceu a Luta nº ${curBout} e recebeu Cr$ 110!`);
      } else if (winner === 'draw') {
        playCoinChime();
        onUpdateMoney(45);
        payoutNote = 'EMPATE TÉCNICO · BOLSA PARCIAL: +Cr$ 45';
        onNotify(`Empate técnico na Luta nº ${curBout}! Você recebeu Cr$ 45 de bolsa.`);
      } else {
        payoutNote = 'DERROTA NO RINGUE · MESTRE BRAGA RECOLHEU A TOALHA';
        onNotify(`Fim de combate na Luta nº ${curBout}! Você pode tentar novamente na próxima luta.`);
      }
    } else if (curBet) {
      if (winner === curBet) {
        playCoinChime();
        onUpdateMoney(betAmount * 2);
        payoutNote = `APOSTA VENCIDA! SEU JOAQUIM PAGOU +Cr$ ${betAmount * 2}`;
        onNotify(`Vitória de ${winnerName}! Você ganhou Cr$ ${betAmount * 2} na aposta!`);
      } else if (winner === 'draw') {
        onUpdateMoney(betAmount);
        payoutNote = `EMPATE · APOSTA DEVOLVIDA (+Cr$ ${betAmount})`;
        onNotify(`Empate técnico! Seu Joaquim devolveu seus Cr$ ${betAmount}.`);
      } else {
        payoutNote = `APOSTA PERDIDA (-Cr$ ${betAmount})`;
        onNotify(`${winnerName} venceu a Luta nº ${curBout}. Sua aposta foi perdida.`);
      }
      setBetCorner(null);
    }

    // Count this completed bout toward today's daily limit
    const rec = getDailyArenaRecord(day);
    rec.completed = Math.min(DAILY_BOUT_LIMIT, rec.completed + 1);
    setBoutsCompletedToday(rec.completed);

    setFightResult({
      boutNumber: curBout,
      winner,
      winnerName,
      method,
      leftName,
      rightName,
      leftHits: st.leftHits,
      rightHits: st.rightHits,
      leftBlocks: st.leftBlocks,
      rightBlocks: st.rightBlocks,
      leftHp: finalLeftHp,
      rightHp: finalRightHp,
      judge1Left,
      judge1Right,
      judge2Left,
      judge2Right,
      totalLeft,
      totalRight,
      payoutNote,
    });
    setBoutPhase('post_fight');
    setPhaseTicks(14);
  };

  const startNextBout = (targetMode: ArenaMode = 'spectating') => {
    const f = fightersRef.current;
    const rec = getDailyArenaRecord(day);
    if (targetMode === 'spectating' && rec.completed >= DAILY_BOUT_LIMIT) {
      setFightResult(null);
      setMode('spectating');
      setBoutPhase('card_closed');
      setPhaseTicks(0);
      f.leftAction = 'idle';
      f.rightAction = 'idle';
      f.isHoldingBlock = false;
      onNotify(
        `Programação do Dia ${day} encerrada (${DAILY_BOUT_LIMIT}/${DAILY_BOUT_LIMIT} lutas). O bar e o ranking seguem abertos!`
      );
      return;
    }

    const nextBout = Math.min(DAILY_BOUT_LIMIT, rec.completed + 1);
    resetStats();
    setFightResult(null);
    setMode(targetMode);
    setBoutNumber(nextBout);
    setRound(1);
    setRoundTimer(25);
    setLeftHp(100);
    setRightHp(100);
    setFightStamina(100);
    f.leftHpTrail = 100;
    f.rightHpTrail = 100;
    f.leftAction = 'idle';
    f.rightAction = 'idle';
    f.leftActionTimer = 0;
    f.rightActionTimer = 0;
    f.leftX = 468;
    f.rightX = 576;
    f.isHoldingBlock = false;
    f.comboCount = 0;
    setBoutPhase('round_intro');
    setPhaseTicks(3);
    playBoxingBell(1);
    showRoundCard('ROUND 1', `CARD DO DIA ${day} · LUTA ${nextBout}/${DAILY_BOUT_LIMIT}`, 2.2);
    pushBubble('ref', 'LUTEM!', 2.0);
  };

  const handleCheerCrowd = () => {
    const f = fightersRef.current;
    f.crowdCheerTimer = Math.max(f.crowdCheerTimer, 1.8);
    f.shakeTimer = Math.max(f.shakeTimer, 0.14);
    const cheerLines = betCorner === 'red'
      ? ['VAI, TROVÃO!', 'ACERTA ELE, TROVÃO!', 'FORÇA, CANTO VERMELHO!']
      : betCorner === 'blue'
      ? ['VAI, VALQUÍRIA!', 'ESQUIVA E BATE!', 'ISSO AÍ, VALQUÍRIA!']
      : ['BATE FORTE!', 'ISSO AÍ!', 'DERRUBA!', 'ARENA N-3!'];
    pushBubble('crowd', cheerLines[Math.floor(Math.random() * cheerLines.length)], 2.0);
  };

  const handleBuyBarDrink = () => {
    const cost = 15;
    if (money < cost) {
      onNotify(`Créditos insuficientes para pedir um malte filtrado (Cr$ ${cost}).`);
      return;
    }
    onUpdateMoney(-cost);
    onUpdateStamina(Math.min(maxStamina, stamina + 25));
    playCoinChime();
    setDialogueReply('Tá na mão, Carvalho! Malte filtrado bem gelado. Já dá um gás novo pro resto da noite!');
    onNotify('Você tomou um malte filtrado no Bar do Tião (-Cr$ 15 · +25 Fôlego).');
  };

  const spawnHitSparks = (x: number, y: number, isHeavy: boolean) => {
    const count = isHeavy ? 10 : 6;
    for (let i = 0; i < count; i++) {
      fightersRef.current.hitSparks.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 140,
        vy: -30 - Math.random() * 90,
        life: 0.35 + Math.random() * 0.2,
        color: i % 2 === 0 ? '#FEF3C7' : isHeavy ? '#DC2626' : '#F59E0B',
      });
    }
    if (isHeavy) {
      fightersRef.current.crowdCheerTimer = 1.2;
      fightersRef.current.shakeTimer = 0.22;
    }
  };

  // Player combat actions in 'fighting' mode
  const handlePlayerAction = (action: 'move_left' | 'move_right' | 'jab' | 'hook' | 'block') => {
    if (stateRef.current.mode !== 'fighting') return;
    if (stateRef.current.boutPhase !== 'fighting') return;
    const f = fightersRef.current;
    if (f.leftAction === 'ko' || f.rightAction === 'ko') return;

    if (action === 'move_left') {
      f.leftX = Math.max(356, f.leftX - 18);
      return;
    }
    if (action === 'move_right') {
      f.leftX = Math.min(f.rightX - 54, f.leftX + 18);
      return;
    }
    if (action === 'block') {
      f.leftAction = 'block';
      f.leftActionTimer = 0.55;
      setFightStamina((s) => Math.min(100, s + 12));
      return;
    }

    const cost = action === 'hook' ? 22 : 10;
    if (stateRef.current.fightStamina < cost) {
      onNotify('Fôlego curto! Segure Mouse 2 (Direito) para defender e recuperar o fôlego.');
      return;
    }

    setFightStamina((s) => Math.max(0, s - cost));
    f.leftAction = action;
    f.leftActionTimer = action === 'hook' ? 0.42 : 0.28;

    const dist = Math.abs(f.rightX - f.leftX);
    const reach = action === 'hook' ? 92 : 104;
    if (dist <= reach) {
      const blocked = f.rightAction === 'block';
      const dmg = blocked ? (action === 'hook' ? 5 : 2) : action === 'hook' ? 18 : 10;
      f.rightAction = blocked ? 'block' : 'hit';
      f.rightActionTimer = 0.3;
      f.rightX = Math.min(706, f.rightX + (action === 'hook' ? 14 : 6));
      spawnHitSparks(f.rightX - 10, 224, action === 'hook' && !blocked);
      if (blocked) {
        fightStatsRef.current.rightBlocks += 1;
        pushBubble('bar', 'Valquíria fechou a guarda!', 2.0);
      } else {
        fightStatsRef.current.leftHits += 1;
        if (action === 'hook') {
          fightStatsRef.current.leftHeavy += 1;
          pushBubble('joaquim', 'Cruzado limpo, garoto!', 2.2);
        }
      }

      setRightHp((prev) => {
        const next = Math.max(0, prev - dmg);
        if (next === 0) {
          f.rightAction = 'ko';
          f.rightActionTimer = 3.0;
          finalizeBout('ko_right', stateRef.current.leftHp, 0);
        }
        return next;
      });
    }
  };

  // Keyboard shortcuts for boxing mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.key === 'Escape') {
        e.preventDefault();
        if (showRankingBoard) {
          setShowRankingBoard(false);
        } else if (selectedNpc) {
          setSelectedNpc(null);
        } else if (stateRef.current.mode === 'fighting') {
          fightersRef.current.isHoldingBlock = false;
          setMode('spectating');
        } else {
          onClose();
        }
        return;
      }
      if (stateRef.current.mode === 'spectating') {
        if (k === 'f' && !selectedNpc && !showRankingBoard) {
          e.preventDefault();
          handleCheerCrowd();
        }
        return;
      }
      if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePlayerAction('move_left');
      } else if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        handlePlayerAction('move_right');
      } else if (k === 'f') {
        e.preventDefault();
        fightersRef.current.isHoldingBlock = false;
        setMode('spectating');
      } else if (k === 'j') {
        e.preventDefault();
        handlePlayerAction('jab');
      } else if (k === 'k') {
        e.preventDefault();
        handlePlayerAction('hook');
      } else if (k === 'l' || k === ' ') {
        e.preventDefault();
        handlePlayerAction('block');
      }
    };
    const onWindowMouseUp = (e: MouseEvent) => {
      if (e.button === 2 && fightersRef.current.isHoldingBlock) {
        fightersRef.current.isHoldingBlock = false;
        if (fightersRef.current.leftAction === 'block') {
          fightersRef.current.leftAction = 'idle';
          fightersRef.current.leftActionTimer = 0;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mouseup', onWindowMouseUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mouseup', onWindowMouseUp);
    };
  });

  // Initial opening bell for Round 1 when entering the arena (if today's card is still open)
  useEffect(() => {
    if (getDailyArenaRecord(day).completed < DAILY_BOUT_LIMIT) {
      playBoxingBell(1);
      pushBubble('ref', 'LUTEM!', 2.0);
    } else {
      pushBubble('bar', 'Lutas de hoje encerradas! Aceita um malte?', 3.0);
    }
  }, [day]);

  // Round clock, phase transitions (intro / fighting / round break / post-fight / card_closed) & AI bout simulation
  useEffect(() => {
    const barChatter = [
      'Olha a guarda dele!',
      'Mais um malte aí?',
      'Essa luta vai pros juízes!',
      'Trovão tá pesado hoje!',
      'Valquíria é rápida demais!',
      'Paga a rodada se der nocaute!',
    ];
    const joaquimChatter = [
      'Bate na linha de cintura!',
      'No meu tempo isso derrubava!',
      'Olha o contragolpe!',
      'Os juízes tão anotando tudo!',
      'Defesa limpa conta ponto!',
    ];

    const interval = setInterval(() => {
      const f = fightersRef.current;
      const curPhase = stateRef.current.boutPhase;

      // 0) CARD CLOSED FOR THE DAY (No endless loop!)
      if (curPhase === 'card_closed') {
        return;
      }

      // 1) ROUND INTRO PHASE (brief card display + fighters step in)
      if (curPhase === 'round_intro') {
        setPhaseTicks((pt) => {
          if (pt <= 1) {
            setBoutPhase('fighting');
            return 0;
          }
          return pt - 1;
        });
        return;
      }

      // 2) ROUND BREAK PHASE (interval between rounds: fighters step back to corners)
      if (curPhase === 'round_break') {
        f.leftX = Math.max(410, f.leftX - 18);
        f.rightX = Math.min(634, f.rightX + 18);
        f.leftAction = 'idle';
        f.rightAction = 'idle';
        setFightStamina((s) => Math.min(100, s + 12));
        setPhaseTicks((pt) => {
          if (pt <= 1) {
            const nextR = stateRef.current.round + 1;
            setRound(nextR);
            setRoundTimer(25);
            setBoutPhase('round_intro');
            playBoxingBell(1);
            showRoundCard(
              `ROUND ${nextR}`,
              nextR === 3 ? 'ÚLTIMO ROUND · TUDO OU NADA!' : `LUTA Nº ${stateRef.current.boutNumber} · LUTEM!`,
              2.2
            );
            pushBubble('ref', 'LUTEM!', 1.8);
            return 3;
          }
          return pt - 1;
        });
        return;
      }

      // 3) POST-FIGHT PHASE (scorecard & pause between fights)
      if (curPhase === 'post_fight') {
        setPhaseTicks((pt) => {
          if (pt <= 1) {
            startNextBout('spectating');
            return 3;
          }
          return pt - 1;
        });
        return;
      }

      // 4) ACTIVE FIGHTING PHASE
      if (f.leftAction === 'ko' || f.rightAction === 'ko') return;

      // Ambient bar & crowd bubbles during the bout (off to the sides, never center screen)
      if (Math.random() < 0.1) {
        if (Math.random() < 0.55) {
          pushBubble('bar', barChatter[Math.floor(Math.random() * barChatter.length)], 2.4);
        } else {
          pushBubble('joaquim', joaquimChatter[Math.floor(Math.random() * joaquimChatter.length)], 2.4);
        }
      }

      // Regenerate fight stamina slowly (faster while holding guard with Mouse 2)
      setFightStamina((s) => Math.min(100, s + (f.isHoldingBlock ? 10 : 5)));

      // AI movement & exchanges
      const dist = f.rightX - f.leftX;
      if (dist > 86) {
        if (stateRef.current.mode === 'spectating') {
          f.leftX = Math.min(f.rightX - 66, f.leftX + 12);
        }
        f.rightX = Math.max(f.leftX + 66, f.rightX - 12);
      } else if (dist < 62) {
        f.rightX = Math.min(700, f.rightX + 10);
      }

      // Right fighter AI attack/block
      if (f.rightActionTimer <= 0 && Math.random() < 0.62) {
        const roll = Math.random();
        if (roll < 0.28) {
          f.rightAction = 'block';
          f.rightActionTimer = 0.5;
        } else {
          const isHook = roll > 0.74;
          f.rightAction = isHook ? 'hook' : 'jab';
          f.rightActionTimer = isHook ? 0.4 : 0.28;
          if (Math.abs(f.rightX - f.leftX) <= 96) {
            const leftBlocked = f.leftAction === 'block';
            const dmg = leftBlocked ? 1 : isHook ? 10 : 6;
            if (!leftBlocked) {
              f.leftAction = 'hit';
              f.leftActionTimer = 0.25;
              fightStatsRef.current.rightHits += 1;
              if (isHook) fightStatsRef.current.rightHeavy += 1;
            } else {
              fightStatsRef.current.leftBlocks += 1;
            }
            spawnHitSparks(f.leftX + 28, 224, isHook && !leftBlocked);
            if (leftBlocked) {
              pushBubble('bar', 'Defesa firme na guarda!', 1.9);
            } else if (isHook) {
              pushBubble('joaquim', 'Cruzado seco da Valquíria!', 2.1);
            }
            setLeftHp((prev) => {
              const next = Math.max(0, prev - dmg);
              if (next === 0) {
                f.leftAction = 'ko';
                f.leftActionTimer = 2.5;
                finalizeBout('ko_left', 0, stateRef.current.rightHp);
              }
              return next;
            });
          }
        }
      }

      // Left fighter AI when in spectating mode
      if (stateRef.current.mode === 'spectating' && f.leftActionTimer <= 0 && Math.random() < 0.62) {
        const roll = Math.random();
        if (roll < 0.26) {
          f.leftAction = 'block';
          f.leftActionTimer = 0.5;
        } else {
          const isHook = roll > 0.72;
          f.leftAction = isHook ? 'hook' : 'jab';
          f.leftActionTimer = isHook ? 0.4 : 0.28;
          if (Math.abs(f.rightX - f.leftX) <= 96) {
            const rightBlocked = f.rightAction === 'block';
            const dmg = rightBlocked ? 1 : isHook ? 11 : 6;
            if (!rightBlocked) {
              f.rightAction = 'hit';
              f.rightActionTimer = 0.25;
              fightStatsRef.current.leftHits += 1;
              if (isHook) fightStatsRef.current.leftHeavy += 1;
            } else {
              fightStatsRef.current.rightBlocks += 1;
            }
            spawnHitSparks(f.rightX - 10, 224, isHook && !rightBlocked);
            if (rightBlocked) {
              pushBubble('joaquim', 'Valquíria bloqueou bonito!', 1.9);
            } else if (isHook) {
              pushBubble('bar', 'Marretada do Trovão!', 2.1);
            }
            setRightHp((prev) => {
              const next = Math.max(0, prev - dmg);
              if (next === 0) {
                f.rightAction = 'ko';
                f.rightActionTimer = 2.5;
                finalizeBout('ko_right', stateRef.current.leftHp, 0);
              }
              return next;
            });
          }
        }
      }

      // Tick down round clock
      setRoundTimer((t) => {
        if (t <= 1) {
          const curR = stateRef.current.round;
          if (curR < 3) {
            playBoxingBell(2);
            setBoutPhase('round_break');
            setPhaseTicks(5);
            showRoundCard(`FIM DO ROUND ${curR}`, `INTERVALO · PRÓXIMO: ROUND ${curR + 1}`, 3.0);
            pushBubble('ref', 'INTERVALO!', 2.2);
            pushBubble('bar', `Bom round! Vamos pro Round ${curR + 1}!`, 2.4);
          } else {
            finalizeBout('decision', stateRef.current.leftHp, stateRef.current.rightHp);
          }
          return 0;
        }
        return t - 1;
      });
    }, 650);

    return () => clearInterval(interval);
  }, [betCorner, betAmount, onAdvanceTime, onNotify, onUpdateMoney]);

  // ==========================================================================
  // MASTER PIXEL ART ARENA RENDER LOOP (MEDIUM-DISTANT CROWD PERSPECTIVE)
  // ==========================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    // ---------------------------------------------------------------------
    // LOCAL PIXEL HELPERS (organic silhouettes, trapezoids, limbs, wires)
    // ---------------------------------------------------------------------
    const OUT = '#141013';
    const H_ = 576;
    const hsh = (a: number, b: number): number => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const pEllipse = (cx: number, cy: number, rx: number, ry: number, color: string) => {
      if (rx <= 0 || ry <= 0) return;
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
    };
    const pTrap = (
      cxTop: number,
      wTop: number,
      yTop: number,
      cxBot: number,
      wBot: number,
      yBot: number,
      color: string
    ) => {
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
    };
    type Seg = [number, number, number, number, number, string];
    // Two-pass limbs: all outlines first, then all fills (clean joints)
    const limbs = (segs: Seg[], outline: string | null = OUT) => {
      if (outline) {
        for (const [x0, y0, x1, y1, th] of segs) {
          const o = th + 4;
          pStepLine(ctx, x0 - o / 2, y0 - o / 2, x1 - o / 2, y1 - o / 2, o, outline);
        }
      }
      for (const [x0, y0, x1, y1, th, col] of segs) {
        pStepLine(ctx, x0 - th / 2, y0 - th / 2, x1 - th / 2, y1 - th / 2, th, col);
      }
    };
    const pWire = (x0: number, y0: number, x1: number, y1: number, sag: number, color: string) => {
      const steps = Math.max(1, Math.ceil(Math.abs(x1 - x0) / P));
      ctx.fillStyle = color;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = x0 + (x1 - x0) * t;
        const y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
        ctx.fillRect(snap(x), snap(y), P, P);
      }
    };

    // ---------------------------------------------------------------------
    // PARTICLES: cigarette smoke, pipe steam, sweat, dust motes, hit flash
    // ---------------------------------------------------------------------
    interface Puff {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      life: number;
      max: number;
      kind: 'smoke' | 'steam';
    }
    const puffs: Puff[] = [];
    const spawnSmoke = (x: number, y: number) => {
      if (puffs.length > 180) return;
      puffs.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: -10 - Math.random() * 6, r: 2, life: 0, max: 3 + Math.random() * 2, kind: 'smoke' });
    };
    const spawnSteam = (x: number, y: number, dir: number) => {
      if (puffs.length > 180) return;
      puffs.push({ x, y, vx: dir * (10 + Math.random() * 10), vy: -14 - Math.random() * 10, r: 3, life: 0, max: 1.8 + Math.random(), kind: 'steam' });
    };
    const sweat: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    const LAMPS = [400, 540, 680];
    const motes = Array.from({ length: 72 }, (_, i) => ({
      lamp: i % 3,
      t: hsh(i, 3),
      off: hsh(i, 4) - 0.5,
      spd: 0.025 + hsh(i, 5) * 0.04,
      ph: i * 1.7,
    }));
    const inCone = (x: number, y: number): boolean => {
      if (y < 154 || y > 330) return false;
      const t = (y - 154) / 176;
      const half = 14 + t * 106;
      return LAMPS.some((lx) => Math.abs(x - lx) < half);
    };
    let prevSparks = 0;
    let flashT = 0;
    let flashX = 540;
    let flashY = 220;
    let prevLeftAct: BoxerAction = 'idle';
    let prevRightAct: BoxerAction = 'idle';

    // ---------------------------------------------------------------------
    // AUDIENCE SILHOUETTES (back view, backlit by the ring, thin amber rim)
    // ---------------------------------------------------------------------
    type HeadKind = 'hair' | 'afro' | 'bun' | 'cap' | 'beanie' | 'hat' | 'hood' | 'mohawk' | 'bald' | 'ponytail';
    const headShape = (kind: HeadKind, x: number, y: number, s: number, side: number, col: string) => {
      const hy = y - 16 * s;
      switch (kind) {
        case 'afro':
          pEllipse(x, hy - 3 * s, 17 * s, 16 * s, col);
          break;
        case 'bun':
          pEllipse(x, hy, 12.5 * s, 13 * s, col);
          pEllipse(x, hy - 13 * s, 6 * s, 5.5 * s, col);
          break;
        case 'cap':
          pEllipse(x, hy, 13 * s, 12.5 * s, col);
          pRect(ctx, side > 0 ? x + 5 * s : x - 19 * s, hy - 2 * s, 14 * s, 3.5 * s, col);
          break;
        case 'beanie':
          pEllipse(x, hy - 1 * s, 13 * s, 14 * s, col);
          pRect(ctx, x - 13.5 * s, hy + 2 * s, 27 * s, 4.5 * s, col);
          pEllipse(x, hy - 15 * s, 3.5 * s, 3.5 * s, col);
          break;
        case 'hat':
          pEllipse(x, hy + 2 * s, 11.5 * s, 10.5 * s, col);
          pRect(ctx, x - 20 * s, hy - 3 * s, 40 * s, 3.5 * s, col);
          pTrap(x, 16 * s, hy - 14 * s, x, 22 * s, hy - 2 * s, col);
          break;
        case 'hood':
          pEllipse(x, hy + 2 * s, 17 * s, 16 * s, col);
          pTrap(x, 30 * s, hy + 8 * s, x, 38 * s, y + 6 * s, col);
          break;
        case 'mohawk':
          pEllipse(x, hy, 12 * s, 13 * s, col);
          pEllipse(x - 12 * s, hy + 2 * s, 2.5 * s, 3.5 * s, col);
          pEllipse(x + 12 * s, hy + 2 * s, 2.5 * s, 3.5 * s, col);
          pEllipse(x, hy - 13 * s, 6 * s, 8 * s, col);
          break;
        case 'bald':
          pEllipse(x, hy, 12 * s, 13 * s, col);
          pEllipse(x - 12 * s, hy + 2 * s, 2.5 * s, 3.5 * s, col);
          pEllipse(x + 12 * s, hy + 2 * s, 2.5 * s, 3.5 * s, col);
          break;
        case 'ponytail':
          pEllipse(x, hy, 12.5 * s, 13 * s, col);
          pEllipse(x + 3 * s * side, hy + 11 * s, 5 * s, 9 * s, col);
          break;
        default:
          pEllipse(x, hy, 13 * s, 13.5 * s, col);
          pEllipse(x - 12.5 * s, hy + 2 * s, 2 * s, 3 * s, col);
          pEllipse(x + 12.5 * s, hy + 2 * s, 2 * s, 3 * s, col);
      }
    };

    interface Spectator {
      x: number;
      y: number;
      s: number;
      head: HeadKind;
      body: string;
      hair: string;
      extra?: 'raise' | 'bottle' | 'cup' | 'smoke' | 'none';
      bobK?: number;
      collar?: string;
      reachFloor?: boolean;
    }
    const rimFor = (x: number): string => {
      const d = Math.abs(x - 540) / 540;
      return d < 0.34 ? '#E29A3C' : d < 0.68 ? '#b8762c' : '#7a4d22';
    };
    const drawSpectator = (sp: Spectator, bob: number, cheering: boolean, rimOverride?: string) => {
      const side = sp.x < 540 ? 1 : -1;
      const s = sp.s;
      const x = sp.x;
      const y = sp.y + bob * (sp.bobK ?? 1);
      const rim = rimOverride ?? rimFor(x);
      const toFloor = sp.reachFloor === true;
      const shW = (toFloor ? 36 : 24) * s;
      const shH = (toFloor ? 15 : 11) * s;
      const torsoBot = toFloor ? H_ + 4 : y + 54 * s;
      const raise =
        sp.extra === 'raise' ||
        (toFloor && cheering && sp.extra !== 'bottle' && sp.extra !== 'cup' && hsh(sp.x, 7) > 0.6);
      const lift = cheering ? 8 * s : 0;
      const handX = x + (toFloor ? 30 : 22) * s * side;
      const handY = y - (raise ? 48 * s + lift : 4 * s);
      const hasArm = raise || sp.extra === 'bottle' || sp.extra === 'cup';

      // Standing legs for mid/background spectators (no infinite vertical pillars!)
      if (!toFloor) {
        const legTop = torsoBot - 4 * s;
        const legBot = legTop + 34 * s;
        pTrap(x - 7 * s, 10 * s, legTop, x - 8 * s, 9 * s, legBot, '#0c0912');
        pTrap(x + 7 * s, 10 * s, legTop, x + 8 * s, 9 * s, legBot, '#0c0912');
      }

      // 1) Subtle dark separation silhouette behind shoulders & head
      pEllipse(x, y + 13 * s, shW + P, shH + P, '#07050a');
      if (toFloor) {
        pTrap(x, shW * 2 + P * 2, y + 13 * s, x, shW * 2.26 + P * 2, torsoBot, '#07050a');
      } else {
        pTrap(x, shW * 2 + P * 2, y + 13 * s, x, shW * 1.72 + P * 2, torsoBot, '#07050a');
      }
      headShape(sp.head, x, y - P, s, side, '#07050a');

      // 2) Thin TOP-ONLY amber rim light (crown of head + top arc of shoulders + raised fist)
      headShape(sp.head, x, y - P, s, side, rim);
      pEllipse(x, y + 12 * s - P, shW - P, shH, rim);
      if (hasArm) {
        const elbowX = x + (shW + 4 * s) * side;
        const elbowY = raise ? y - 10 * s : y + 14 * s;
        if (raise) {
          pStepLine(ctx, elbowX - 4 * s, elbowY - P, handX - 4 * s, handY - P, 8 * s, rim);
          pEllipse(handX, handY - P, 6 * s, 6 * s, rim);
        }
        pStepLine(ctx, x + (shW - 8 * s) * side - 5 * s, y + 8 * s, elbowX - 5 * s, elbowY, 10 * s, sp.body);
        pStepLine(ctx, elbowX - 4 * s, elbowY, handX - 4 * s, handY, 8 * s, sp.body);
        pEllipse(handX, handY, 5.5 * s, 5.5 * s, sp.body);
      }

      // 3) Core dark silhouette body (organic rounded shoulders + wider trapezoid coat)
      pEllipse(x, y + 13 * s, shW, shH, sp.body);
      if (toFloor) {
        pTrap(x, shW * 2, y + 13 * s, x, shW * 2.24, torsoBot, sp.body);
        // Subtle coat back seam / fold for depth
        pRect(ctx, x - P, y + 22 * s, P, torsoBot - (y + 22 * s), 'rgba(0, 0, 0, 0.28)');
      } else {
        pTrap(x, shW * 2, y + 13 * s, x, shW * 1.7, torsoBot, sp.body);
      }

      // Neck (natural proportion + faint warm-dark nape)
      pRect(ctx, x - 6.5 * s, y - 6 * s, 13 * s, 10 * s, sp.head === 'hood' ? sp.body : '#261a18');
      if (sp.collar) {
        pTrap(x, 22 * s, y - 1 * s, x, 32 * s, y + 8 * s, sp.collar);
      }
      // Head/hair core covering lower rim
      headShape(sp.head, x, y, s, side, sp.hair);

      // Props: bottle, cup, cigarette
      if (sp.extra === 'bottle') {
        pRect(ctx, handX - 3 * s, handY - 18 * s, 6 * s, 15 * s, '#1f3a2a');
        pRect(ctx, handX - 1.5 * s, handY - 24 * s, 3 * s, 6 * s, '#1f3a2a');
        pRect(ctx, handX - 3 * s + (side > 0 ? 4 * s : 0), handY - 17 * s, P, 9 * s, '#E29A3C');
      } else if (sp.extra === 'cup') {
        pTrap(handX, 10 * s, handY - 15 * s, handX, 8 * s, handY - 2 * s, '#2a2632');
        pRect(ctx, handX - 5 * s, handY - 15 * s, 10 * s, P, '#FEF3C7');
        pRect(ctx, handX + (side > 0 ? 3 * s : -4 * s), handY - 13 * s, P, 8 * s, '#E29A3C');
      } else if (sp.extra === 'smoke') {
        const cx = x + 13 * s * side;
        pRect(ctx, cx, y - 14 * s, 6 * s, P, '#cbd5e1');
        pRect(ctx, cx + (side > 0 ? 6 * s : 0), y - 14 * s, P, P, Math.sin(time * 6 + x) > 0 ? '#f97316' : '#fbbf24');
        if (Math.random() < 0.18) spawnSmoke(cx + 4 * s * side, y - 16 * s);
      }
    };

    // Slender full-body standing spectators (Viselner 1:5.5 proportions, grounded on floor)
    interface StandingNpc {
      x: number;
      footY: number;
      h: number; // total height ~74..84px
      coat: string;
      pants: string;
      skin: string;
      hair: string;
      head: 'hair' | 'cap' | 'beanie' | 'bun' | 'hood';
      trim?: string;
      pose?: 'idle' | 'bar' | 'cheer';
      smoke?: boolean;
    }
    const drawStandingSpectator = (st: StandingNpc, bob: number, cheering: boolean) => {
      const side = st.x < 540 ? 1 : -1;
      const x = st.x;
      const fy = st.footY;
      const sc = st.h / 80;
      const legH = 34 * sc;
      const hipY = fy - legH;
      const shY = hipY - 28 * sc + bob;
      const headY = shY - 9 * sc;
      const rim = Math.abs(x - 540) < 340 ? '#b8762c' : '#7a4d22';

      // Grounded contact shadow on the arena floor
      pEllipse(x, fy, 13 * sc, 3 * sc, 'rgba(6, 4, 10, 0.55)');

      // Trousers & boots planted on footY
      limbs([
        [x - 4 * sc, hipY, x - 5 * sc, fy - 4 * sc, 6 * sc, st.pants],
        [x + 4 * sc, hipY, x + 5 * sc, fy - 4 * sc, 6 * sc, st.pants],
      ]);
      pRect(ctx, x - 8 * sc, fy - 4 * sc, 7 * sc, 4 * sc, '#0e0b14');
      pRect(ctx, x + 2 * sc, fy - 4 * sc, 7 * sc, 4 * sc, '#0e0b14');

      // Slender layered coat/jacket (Viselner silhouette) + subtle top rim
      pTrap(x, 22 * sc, shY - P, x, 24 * sc, hipY + 4 * sc, OUT);
      pRect(ctx, x - 9 * sc, shY - P, 18 * sc, P, rim);
      pTrap(x, 18 * sc, shY, x, 20 * sc, hipY + 3 * sc, st.coat);
      // Darker back/side fold
      pTrap(x - 5 * sc * side, 6 * sc, shY + 2 * sc, x - 6 * sc * side, 7 * sc, hipY + 2 * sc, 'rgba(0,0,0,0.28)');
      if (st.trim) {
        pStepLine(ctx, x - 7 * sc, shY + 5 * sc, x + 7 * sc, hipY - 4 * sc, 2, st.trim);
      }

      // Arms (resting on bar, raised in cheer, or relaxed at sides)
      if (st.pose === 'bar') {
        limbs([[x - 7 * sc, shY + 4 * sc, x - 16 * sc, shY + 12 * sc, 5 * sc, st.coat]]);
        pRect(ctx, x - 18 * sc, shY + 10 * sc, 4 * sc, 4 * sc, st.skin);
      } else if (st.pose === 'cheer' && cheering) {
        limbs([[x + 8 * sc * side, shY + 4 * sc, x + 13 * sc * side, shY - 14 * sc, 5 * sc, st.coat]]);
        pEllipse(x + 13 * sc * side, shY - 16 * sc, 3 * sc, 3 * sc, st.skin);
      } else {
        pRect(ctx, x - 11 * sc, shY + 3 * sc, 4 * sc, 20 * sc, st.coat);
        pRect(ctx, x + 7 * sc, shY + 3 * sc, 4 * sc, 20 * sc, st.coat);
      }

      // Neck & head with thin top rim
      pRect(ctx, x - 3 * sc, shY - 4 * sc, 6 * sc, 5 * sc, st.skin);
      pEllipse(x, headY - P, 6.5 * sc, 7 * sc, rim);
      pEllipse(x, headY, 6.5 * sc, 7 * sc, OUT);
      pEllipse(x, headY, 5.5 * sc, 6 * sc, st.skin);
      if (st.head === 'hood') {
        pEllipse(x, headY, 8 * sc, 8 * sc, st.coat);
        pRect(ctx, x - 6 * sc, headY - 8 * sc, 12 * sc, P, rim);
      } else if (st.head === 'cap') {
        pEllipse(x, headY - 2 * sc, 6.5 * sc, 5 * sc, st.hair);
        pRect(ctx, side > 0 ? x + 2 * sc : x - 10 * sc, headY - 3 * sc, 8 * sc, 2.5 * sc, st.hair);
      } else if (st.head === 'beanie') {
        pEllipse(x, headY - 2 * sc, 6.5 * sc, 6 * sc, st.hair);
        pRect(ctx, x - 7 * sc, headY - 1 * sc, 14 * sc, 2.5 * sc, st.hair);
      } else if (st.head === 'bun') {
        pEllipse(x, headY - 2 * sc, 6 * sc, 5.5 * sc, st.hair);
        pEllipse(x - 4 * sc * side, headY - 7 * sc, 3.5 * sc, 3.5 * sc, st.hair);
      } else {
        pEllipse(x, headY - 2 * sc, 6 * sc, 5.5 * sc, st.hair);
      }
      if (st.smoke) {
        const cx = x + 6 * sc * side;
        pRect(ctx, cx, headY + 2 * sc, 5 * sc, P, '#cbd5e1');
        pRect(ctx, cx + (side > 0 ? 4 * sc : 0), headY + 2 * sc, P, P, Math.sin(time * 6 + x) > 0 ? '#f97316' : '#fbbf24');
        if (Math.random() < 0.14) spawnSmoke(cx + 3 * sc * side, headY);
      }
    };

    // ---------------------------------------------------------------------
    // SLENDER BOXERS (Viselner proportions, real guard, torso lean, shadow)
    // ---------------------------------------------------------------------
    interface BoxerLook {
      skin: string;
      skinSh: string;
      trunks: string;
      trunksHi: string;
      top: string | null;
      topHi?: string;
      topLen?: number;
      hair: 'buzz' | 'spiky' | 'ponytail';
      hairCol: string;
      glove: string;
      gloveSh: string;
      gloveHi: string;
    }
    const drawBoxer = (
      hx0: number,
      facing: 1 | -1,
      look: BoxerLook,
      action: BoxerAction,
      bounce: number,
      breath: number,
      opponentFaceX: number
    ): { headX: number; headY: number } => {
      const fc = facing;
      const footY = 314;
      const glove = (g: { x: number; y: number }, base: string) => {
        pEllipse(g.x, g.y, 7, 6.5, OUT);
        pEllipse(g.x, g.y, 5.5, 5, base);
        pRect(ctx, g.x - 3, g.y - 3, 2, 2, look.gloveHi);
        pRect(ctx, g.x - 4 * fc - 1, g.y + 2, 3, 3, '#e2e8f0');
      };

      if (action === 'ko') {
        pEllipse(hx0, footY, 44, 5, 'rgba(8, 6, 12, 0.55)');
        const by = footY - 7;
        limbs([
          [hx0 + 4 * fc, by, hx0 + 38 * fc, by + 2, 7, look.skinSh],
          [hx0 + 4 * fc, by - 4, hx0 + 36 * fc, by - 6, 7, look.skin],
          [hx0 - 26 * fc, by - 2, hx0 + 2 * fc, by - 2, 14, look.top ?? look.skin],
          [hx0 - 2 * fc, by - 2, hx0 + 10 * fc, by - 2, 14, look.trunks],
        ]);
        pEllipse(hx0 - 34 * fc, by - 3, 8, 7, OUT);
        pEllipse(hx0 - 34 * fc, by - 3, 6.5, 5.5, look.skin);
        glove({ x: hx0 - 20 * fc, y: by - 12 }, look.glove);
        glove({ x: hx0 - 4 * fc, y: by + 2 }, look.gloveSh);
        return { headX: hx0 - 34 * fc, headY: by - 3 };
      }

      const punching = action === 'jab' || action === 'hook';
      const gap0 = Math.abs(opponentFaceX - (hx0 + 3 * fc));
      const lunge = punching ? Math.max(0, Math.min(22, gap0 - 58)) * fc : 0;
      const hx = hx0 + lunge;
      const crouch = action === 'block' ? 4 : action === 'hook' ? 2 : 0;
      const hipY = footY - 50 + crouch - bounce;
      const lean =
        (action === 'jab' ? 6 : action === 'hook' ? 8 : action === 'hit' ? -7 : action === 'block' ? -2 : 0) * fc;
      const shY = hipY - 36 + breath;
      const tx = hx + lean;
      const headX = tx + 3 * fc + (action === 'hit' ? -4 * fc : 0);
      const headY = shY - 11 + (action === 'hit' ? -2 : 0);

      const rearSh = { x: tx - 7 * fc, y: shY + 4 };
      const frontSh = { x: tx + 8 * fc, y: shY + 4 };
      let rearG = { x: headX + 7 * fc, y: headY + 9 };
      let frontG = { x: headX + 16 * fc, y: headY + 5 };
      let frontElbowY = shY + 16;
      const reachMax = Math.abs(opponentFaceX - headX);
      if (action === 'jab') {
        frontG = { x: headX + Math.max(16, Math.min(46, reachMax - 6)) * fc, y: headY + 1 };
        frontElbowY = shY + 6;
      } else if (action === 'hook') {
        frontG = { x: headX + Math.max(16, Math.min(42, reachMax - 4)) * fc, y: headY - 2 };
        frontElbowY = shY - 2;
      } else if (action === 'block') {
        rearG = { x: headX + 7 * fc, y: headY + 1 };
        frontG = { x: headX + 10 * fc, y: headY + 8 };
        frontElbowY = shY + 14;
      } else if (action === 'hit') {
        rearG = { x: headX + 5 * fc, y: headY + 15 };
        frontG = { x: headX + 13 * fc, y: headY + 14 };
      }
      const elbow = (sh: { x: number; y: number }, g: { x: number; y: number }, ey: number) => ({
        x: (sh.x + g.x) / 2 - 2 * fc,
        y: Math.max(ey, (sh.y + g.y) / 2),
      });
      const rearE = elbow(rearSh, rearG, shY + 16);
      const frontE = elbow(frontSh, frontG, frontElbowY);

      // Realistic contact shadow + secondary shadow cast by the neighbouring lamp
      pEllipse(hx, footY + 1, 26, 4, 'rgba(8, 6, 12, 0.55)');
      pEllipse(hx + 16, footY + 2, 30, 4, 'rgba(8, 6, 12, 0.22)');

      // Rear arm + glove (behind torso)
      limbs([
        [rearSh.x, rearSh.y, rearE.x, rearE.y, 6, look.skinSh],
        [rearE.x, rearE.y, rearG.x, rearG.y, 5, look.skinSh],
      ]);
      glove(rearG, look.gloveSh);

      // Legs in boxing stance (bent knees)
      const kneeY = hipY + 26;
      limbs([
        [hx - 5 * fc, hipY + 6, hx - 12 * fc, kneeY, 8, look.skinSh],
        [hx - 12 * fc, kneeY, hx - 20 * fc, footY - 7, 6, look.skinSh],
        [hx + 5 * fc, hipY + 6, hx + 13 * fc, kneeY - 2, 8, look.skin],
        [hx + 13 * fc, kneeY - 2, hx + 17 * fc, footY - 7, 6, look.skin],
      ]);
      pBox(ctx, hx - 20 * fc - 6, footY - 10, 13, 9, '#1c1924', OUT, '#e2e8f0');
      pBox(ctx, hx + 17 * fc - 6, footY - 10, 13, 9, '#1c1924', OUT, '#e2e8f0');

      // Trunks
      pTrap(hx, 23, hipY - 6, hx, 26, hipY + 14, OUT);
      pTrap(hx, 19, hipY - 4, hx, 22, hipY + 12, look.trunks);
      pRect(ctx, hx - 9, hipY - 4, 18, 3, look.trunksHi);
      pRect(ctx, hx + 6 * fc - 1, hipY, 3, 10, look.trunksHi);

      // V-shaped torso leaning with each punch
      pTrap(tx, 28, shY - 2, hx, 21, hipY - 3, OUT);
      pTrap(tx, 24, shY, hx, 17, hipY - 4, look.skin);
      pTrap(tx - 7 * fc, 6, shY + 2, hx - 5 * fc, 4, hipY - 5, look.skinSh);
      if (look.top) {
        const endY = look.topLen ? shY + look.topLen : hipY - 5;
        const tt = (endY - shY) / Math.max(1, hipY - 4 - shY);
        pTrap(tx, 22, shY + 2, tx + (hx - tx) * tt, 22 - 6 * tt, endY, look.top);
        pEllipse(tx + 2 * fc, shY + 2, 5, 3, look.skin);
        if (look.topHi) pRect(ctx, tx + 3 * fc - 2, shY + 10, 6, 5, look.topHi);
      } else {
        pRect(ctx, tx + 2 * fc, shY + 10, 2, 14, look.skinSh);
      }
      pRect(ctx, tx - 9, shY, 18, 2, 'rgba(254, 243, 199, 0.55)'); // shoulder rim light

      // Neck + head
      pRect(ctx, headX - 3, shY - 6, 7, 7, look.skinSh);
      pEllipse(headX, headY, 8, 9, OUT);
      pEllipse(headX, headY, 6.5, 7.5, look.skin);
      pRect(ctx, headX - 6 * fc - (fc > 0 ? 0 : 2), headY - 2, 3, 8, look.skinSh);
      if (look.hair === 'buzz') {
        pTrap(headX - fc, 12, headY - 8, headX - 2 * fc, 14, headY - 3, look.hairCol);
      } else if (look.hair === 'spiky') {
        pTrap(headX - fc, 14, headY - 9, headX - 2 * fc, 16, headY - 2, look.hairCol);
        pRect(ctx, headX - 7, headY - 13, 3, 5, look.hairCol);
        pRect(ctx, headX - 2, headY - 14, 3, 5, look.hairCol);
        pRect(ctx, headX + 3, headY - 12, 3, 4, look.hairCol);
        pRect(ctx, headX - 9 * fc, headY - 6, 4, 6, look.hairCol);
      } else {
        pTrap(headX - fc, 13, headY - 9, headX - 2 * fc, 15, headY - 3, look.hairCol);
        const sway = snap(Math.sin(time * 9) * 2);
        pEllipse(headX - 9 * fc, headY - 3 + sway, 3, 6, look.hairCol);
        pRect(ctx, headX - 7 * fc - 1, headY - 6, 3, 2, '#b91c1c');
      }
      pRect(ctx, headX + 3 * fc - 1, headY - 1, 2, 2, OUT); // minimal 2px eye
      pRect(ctx, headX - 4, headY - 9, 8, 2, 'rgba(254, 243, 199, 0.35)'); // hair rim

      // Front arm + glove
      limbs([
        [frontSh.x, frontSh.y, frontE.x, frontE.y, 6, look.skin],
        [frontE.x, frontE.y, frontG.x, frontG.y, 5, look.skin],
      ]);
      glove(frontG, look.glove);
      return { headX, headY };
    };

    const drawReferee = (rx: number, t: number) => {
      const footY = 298;
      const hipY = 256;
      const shY = 222 + snap(Math.sin(t * 4) * 1);
      pEllipse(rx, footY + 1, 18, 3, 'rgba(8, 6, 12, 0.45)');
      const handX = rx - 24;
      const handY = 230 + snap(Math.sin(t * 1.7) * 8);
      limbs([
        [rx - 4, hipY, rx - 12, footY - 6, 7, '#1e222d'],
        [rx + 4, hipY, rx + 12, footY - 6, 7, '#272c3a'],
        [rx + 8, shY + 4, rx + 14, shY + 20, 5, '#7d8796'],
        [rx + 14, shY + 20, rx + 8, hipY - 2, 5, '#b98762'],
      ]);
      pBox(ctx, rx - 19, footY - 8, 12, 7, '#141013', OUT, '#334155');
      pBox(ctx, rx + 7, footY - 8, 12, 7, '#141013', OUT, '#334155');
      pTrap(rx, 26, shY - 2, rx, 21, hipY + 2, OUT);
      pTrap(rx, 22, shY, rx, 17, hipY, '#9aa4b2');
      pTrap(rx + 6, 6, shY + 2, rx + 5, 5, hipY, '#6b7584');
      pRect(ctx, rx - 9, hipY - 3, 18, 3, OUT);
      pRect(ctx, rx - 3, shY + 1, 6, 3, OUT);
      pRect(ctx, rx - 1, shY + 6, 2, 16, '#6b7584');
      limbs([
        [rx - 8, shY + 4, rx - 16, shY + 12, 5, '#9aa4b2'],
        [rx - 16, shY + 12, handX, handY, 5, '#d9a57b'],
      ]);
      pEllipse(handX, handY, 3, 3, '#d9a57b');
      pRect(ctx, rx - 3, shY - 6, 6, 7, '#b98762');
      pEllipse(rx, shY - 13, 8, 9, OUT);
      pEllipse(rx, shY - 13, 6.5, 7.5, '#d9a57b');
      pTrap(rx, 13, shY - 22, rx, 14, shY - 17, '#271c19');
      pRect(ctx, rx - 4, shY - 9, 7, 2, '#271c19');
      pRect(ctx, rx - 4, shY - 14, 2, 2, OUT);
      pRect(ctx, rx + 2, shY - 14, 2, 2, OUT);
      pRect(ctx, rx - 9, shY, 18, 2, 'rgba(254, 243, 199, 0.4)');
    };

    const render = () => {
      const dt = 0.016;
      time += 0.03;

      const f = fightersRef.current;
      if (f.leftActionTimer > 0) {
        f.leftActionTimer -= dt;
        if (f.leftActionTimer <= 0 && f.leftAction !== 'ko') {
          f.leftAction = f.isHoldingBlock && stateRef.current.mode === 'fighting' ? 'block' : 'idle';
        }
      } else if (f.isHoldingBlock && stateRef.current.mode === 'fighting' && f.leftAction !== 'ko') {
        f.leftAction = 'block';
      }
      if (f.rightActionTimer > 0) {
        f.rightActionTimer -= dt;
        if (f.rightActionTimer <= 0 && f.rightAction !== 'ko') f.rightAction = 'idle';
      }
      if (f.crowdCheerTimer > 0) {
        f.crowdCheerTimer = Math.max(0, f.crowdCheerTimer - dt);
      }
      if (f.shakeTimer > 0) {
        f.shakeTimer = Math.max(0, f.shakeTimer - dt);
      }
      if (f.roundCardTimer > 0) {
        f.roundCardTimer = Math.max(0, f.roundCardTimer - dt);
      }
      for (let i = f.bubbles.length - 1; i >= 0; i--) {
        f.bubbles[i].timer -= dt;
        if (f.bubbles[i].timer <= 0) f.bubbles.splice(i, 1);
      }
      // Smoothly catch up delayed HP damage trails
      f.leftHpTrail += (stateRef.current.leftHp - f.leftHpTrail) * 0.08;
      f.rightHpTrail += (stateRef.current.rightHp - f.rightHpTrail) * 0.08;

      const W = 1024;
      const H = 576;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (f.shakeTimer > 0) {
        const amp = Math.ceil((f.shakeTimer / 0.22) * 3);
        ctx.translate(snap((Math.random() - 0.5) * amp * 2), snap((Math.random() - 0.5) * amp * 2));
      }

      const curMode = stateRef.current.mode;
      const cheering = f.crowdCheerTimer > 0;

      // =======================================================================
      // 1. CAVERN SHELL: WORN BRICK WALL, PLASTER PATCHES, GRIME, CEILING TRUSS
      // =======================================================================
      pRect(ctx, 0, 0, W, H, '#0c0a10');
      pRect(ctx, 0, 30, W, 304, '#19131d'); // mortar
      for (let row = 0; row < 25; row++) {
        const by = 34 + row * 12;
        const offs = row % 2 ? 14 : 0;
        for (let col = -1; col < 38; col++) {
          const bx = col * 28 + offs;
          const n = hsh(col, row);
          pRect(ctx, bx, by, 26, 10, n < 0.33 ? '#2b2130' : n < 0.66 ? '#30253a' : '#261d2b');
          if (n > 0.86) pRect(ctx, bx + 4, by + 2, 10, 2, '#3b2f45');
          if (n < 0.06) pRect(ctx, bx + 8, by + 4, 8, 6, '#19131d'); // chipped brick
        }
      }
      // Cracked concrete / plaster patches
      for (const [px, py, pw, ph] of [
        [430, 150, 90, 44],
        [612, 214, 74, 52],
        [262, 236, 62, 40],
        [868, 140, 70, 46],
        [20, 196, 60, 30],
      ] as [number, number, number, number][]) {
        pRect(ctx, px, py, pw, ph, '#2e2933');
        pRect(ctx, px, py, pw, 2, '#3d3744');
        pRect(ctx, px + 6, py + ph - 6, pw - 16, 2, '#24202a');
        pStepLine(ctx, px + pw * 0.3, py + 4, px + pw * 0.45, py + ph - 8, 2, '#1d1922');
      }
      // Damp grime streaks running down from the ceiling
      for (let i = 0; i < 12; i++) {
        const gx = 30 + i * 86 + hsh(i, 40) * 30;
        const gl = 70 + hsh(i, 41) * 140;
        const gg = ctx.createLinearGradient(0, 34, 0, 34 + gl);
        gg.addColorStop(0, 'rgba(6, 4, 8, 0.5)');
        gg.addColorStop(1, 'rgba(6, 4, 8, 0)');
        ctx.fillStyle = gg;
        ctx.fillRect(snap(gx), 34, snap(10 + hsh(i, 42) * 18), snap(gl));
      }
      // Warm bounce light from the ring onto the back wall
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const wallGlow = ctx.createRadialGradient(540, 210, 20, 540, 210, 320);
      wallGlow.addColorStop(0, 'rgba(226, 154, 60, 0.14)');
      wallGlow.addColorStop(1, 'rgba(226, 154, 60, 0)');
      ctx.fillStyle = wallGlow;
      ctx.fillRect(220, 26, 640, 320);
      ctx.restore();

      // Ceiling slab + main riveted truss beam
      pRect(ctx, 0, 26, W, 6, '#0a080d');
      pBox(ctx, 0, 30, W, 10, '#262030', OUT, '#3a3247');
      for (let rx = 8; rx < W; rx += 24) pRect(ctx, rx, 34, 2, 2, '#4d4459');

      // Steel I-beam pillars + X cross-bracing
      for (const [a, b] of [
        [120, 250],
        [250, 422],
        [684, 810],
        [810, 960],
      ] as [number, number][]) {
        limbs([
          [a + 9, 46, b + 9, 132, 5, '#2c2537'],
          [b + 9, 46, a + 9, 132, 5, '#2c2537'],
        ]);
        pBox(ctx, (a + b) / 2 + 3, 82, 14, 12, '#342c40', OUT, '#4a4058');
      }
      for (const px of [120, 250, 422, 684, 810, 960]) {
        pBox(ctx, px, 36, 18, 270, '#231c29', OUT, '#3a2f45');
        pRect(ctx, px + 7, 40, 4, 262, '#1a1520');
        for (let ry = 50; ry < 300; ry += 22) {
          pRect(ctx, px + 3, ry, 2, 2, '#4d4459');
          pRect(ctx, px + 13, ry, 2, 2, '#4d4459');
        }
      }

      // Stenciled "N-3" + hazard stripes + vintage boxing posters + weathered Brazilian Flag
      ctx.fillStyle = '#5c4b51';
      ctx.font = 'bold 24px "Pixelify Sans", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('N-3', 316, 170);
      pBox(ctx, 286, 184, 60, 14, OUT, OUT);
      for (let hx = 288; hx < 340; hx += 14) {
        pStepLine(ctx, hx, 194, hx + 8, 186, 4, '#B45309');
      }

      // Poster 1 (Far-left): Vintage "NOITE DE LUTA" fight bill with tape corners
      pBox(ctx, 276, 208, 40, 52, '#c8b89a', OUT, '#e2d4b8');
      pRect(ctx, 280, 212, 32, 10, '#8c2d25');
      pRect(ctx, 282, 226, 28, 22, '#231d29');
      pEllipse(296, 236, 7, 7, '#b45309');
      pRect(ctx, 282, 252, 28, 2, '#231d29');
      pRect(ctx, 274, 206, 8, 4, 'rgba(232, 215, 182, 0.55)'); // tape
      pRect(ctx, 310, 206, 8, 4, 'rgba(232, 215, 182, 0.55)');

      // Poster 2: Torn ochre boxer poster
      pBox(ctx, 366, 174, 42, 56, '#9a4a0b', OUT, '#c2650a');
      pRect(ctx, 372, 180, 30, 8, '#1e1714');
      pRect(ctx, 376, 192, 22, 24, '#271c19');
      pEllipse(387, 200, 5, 5, '#d97706');
      pRect(ctx, 374, 220, 26, 2, '#fef3c7');
      pRect(ctx, 398, 222, 10, 8, '#2b2130'); // torn corner

      // Poster 3: Championship Belt poster ("TORNEIO N-3")
      pBox(ctx, 444, 172, 36, 48, '#242031', OUT, '#6b5e7a');
      pRect(ctx, 448, 176, 28, 6, '#d97706');
      pEllipse(462, 198, 10, 8, '#b45309');
      pEllipse(462, 198, 6, 5, '#f59e0b');
      pRect(ctx, 448, 210, 28, 2, '#94a3b8');

      // Poster 4: Center Red Boxing Gloves Poster
      pBox(ctx, 488, 152, 46, 62, '#1e1b29', OUT, '#bfb6a3');
      pRect(ctx, 492, 156, 38, 6, '#991b1b');
      pPixelCircle(ctx, 504, 182, 8, '#b91c1c', OUT);
      pPixelCircle(ctx, 518, 186, 8, '#991b1b', OUT);
      pRect(ctx, 494, 202, 34, 2, '#bfb6a3');
      pRect(ctx, 498, 206, 26, 2, '#e29a3c');

      // WEATHERED BRAZILIAN FLAG (Bandeira do Brasil no fundo da caverna, com dobras e ilhoses)
      {
        const fx = 562;
        const fy = 152;
        const fw = 98;
        const fh = 60;
        // Metal grommets & shadow behind flag
        pRect(ctx, fx + 2, fy + 4, fw, fh, 'rgba(8, 6, 12, 0.55)');
        pBox(ctx, fx, fy, fw, fh, '#166534', OUT, '#1e7e42', '#0f4725');
        // Yellow ochre diamond (pixel-art diamond scanlines)
        const fcx = fx + fw / 2;
        const fcy = fy + fh / 2;
        const drx = 36;
        const dry = 21;
        for (let dy = -dry; dy <= dry; dy += P) {
          const halfW = Math.round(drx * (1 - Math.abs(dy) / dry));
          if (halfW > 0) {
            pRect(ctx, fcx - halfW, fcy + dy, halfW * 2, P, Math.abs(dy) < 6 ? '#d9a314' : '#ca8a04');
          }
        }
        // Navy blue globe + subtle curved white band + tiny stars
        pPixelCircle(ctx, fcx, fcy, 12, '#1e3a8a', '#14265c');
        pStepLine(ctx, fcx - 10, fcy - 2, fcx + 10, fcy + 2, 2, '#dfd8c8');
        pRect(ctx, fcx - 4, fcy + 4, 2, 2, '#fef3c7');
        pRect(ctx, fcx + 4, fcy + 6, 2, 2, '#fef3c7');
        pRect(ctx, fcx, fcy + 8, 2, 2, '#fef3c7');
        pRect(ctx, fcx + 2, fcy - 6, 2, 2, '#fef3c7');
        // Vertical cloth fold shading & slight aging
        for (const foldX of [fx + 18, fx + 44, fx + 72]) {
          pRect(ctx, foldX, fy + 2, 4, fh - 4, 'rgba(10, 8, 16, 0.22)');
          pRect(ctx, foldX + 4, fy + 2, 2, fh - 4, 'rgba(254, 243, 199, 0.08)');
        }
        // Grommets on top corners
        pRect(ctx, fx + 4, fy + 4, 4, 4, '#94a3b8');
        pRect(ctx, fx + fw - 8, fy + 4, 4, 4, '#94a3b8');
      }

      // Poster 5 & 6 & 7: Right-side fight bills & newspaper clippings
      pBox(ctx, 696, 144, 34, 46, '#7f1d1d', OUT, '#c26a6a');
      pRect(ctx, 702, 152, 22, 16, '#1e161d');
      pRect(ctx, 700, 174, 26, 2, '#fef3c7');
      pRect(ctx, 700, 180, 18, 2, '#e29a3c');
      pBox(ctx, 736, 158, 36, 48, '#b45309', OUT, '#e8c88a');
      pRect(ctx, 742, 166, 24, 18, '#261b17');
      pRect(ctx, 742, 190, 24, 2, '#fef3c7');
      pRect(ctx, 742, 196, 16, 2, '#1e161d');
      pBox(ctx, 702, 198, 28, 34, '#c4b59b', OUT, '#e2d5be');
      pRect(ctx, 706, 204, 20, 4, '#7f1d1d');
      pRect(ctx, 706, 212, 20, 2, '#2b2230');
      pRect(ctx, 706, 218, 14, 2, '#2b2230');

      // =======================================================================
      // 2. LEAKING PIPES (STEAM) + DRIPPING WATER
      // =======================================================================
      pBox(ctx, 232, 36, 12, 270, '#4a3324', OUT, '#6e4a33', '#2e1f15');
      pBox(ctx, 228, 146, 20, 10, '#3a281c', OUT, '#5c3d2a');
      pBox(ctx, 816, 26, 208, 22, '#5c3422', OUT, '#854d32', '#381e12');
      pBox(ctx, 846, 48, 26, 52, '#5c3422', OUT, '#854d32');
      pBox(ctx, 868, 76, 156, 24, '#6e3d28', OUT, '#9a583b', '#3d2014');
      pBox(ctx, 896, 72, 10, 32, '#47281a', OUT);
      pBox(ctx, 968, 72, 10, 32, '#47281a', OUT);
      for (let i = 0; i < 6; i++) pRect(ctx, 874 + i * 22, 84 + (i % 2) * 6, 6, 2, '#2e1a10'); // rust
      const dropT = (time * 1.2) % 1;
      pRect(ctx, 858, 102 + dropT * dropT * 74, 2, 4, '#7dd3fc');
      if (dropT > 0.9) {
        pRect(ctx, 852, 176, 4, 2, '#7dd3fc');
        pRect(ctx, 862, 176, 4, 2, '#7dd3fc');
      }

      // =======================================================================
      // 3. HANGING CATENARY WIRES (BEHIND ALL SIGNAGE)
      // =======================================================================
      const wSway = Math.sin(time * 0.8) * 2;
      const wires: [number, number, number, number, number][] = [
        [0, 44, 236, 70, 34 + wSway],
        [120, 42, 250, 44, 18 - wSway],
        [250, 40, 430, 46, 30 - wSway],
        [684, 40, 1024, 52, 44 + wSway],
        [810, 40, 1024, 112, 24 - wSway],
      ];
      for (const [x0, y0, x1, y1, sag] of wires) {
        pWire(x0, y0 - 2, x1, y1 - 2, sag, '#3b2b2a');
        pWire(x0, y0, x1, y1, sag, '#0e0b12');
      }

      // =======================================================================
      // 4. "UNDERMARKET" MARQUEE BANNER (INDUSTRIAL BULBS, SOME FLICKERING)
      // =======================================================================
      const banX = 368;
      const banY = 48;
      const banW = 408;
      const banH = 68;
      pRect(ctx, banX + 24, 40, 2, 10, '#1a1520');
      pRect(ctx, banX + banW - 26, 40, 2, 10, '#1a1520');
      pBox(ctx, banX - 12, banY - 10, banW + 24, banH + 20, '#1a1620', OUT, '#2a2433', '#0f0c14');
      const bulbs: [number, number][] = [];
      for (let bx = banX - 4; bx <= banX + banW + 4; bx += 12) {
        bulbs.push([bx, banY - 5]);
        bulbs.push([bx, banY + banH + 5]);
      }
      for (let by = banY + 7; by <= banY + banH - 5; by += 12) {
        bulbs.push([banX - 7, by]);
        bulbs.push([banX + banW + 7, by]);
      }
      const bulbTick = Math.floor(time * 3);
      bulbs.forEach(([bx, by], i) => {
        const dead = i % 23 === 7;
        const flick = hsh(i, bulbTick) > 0.93;
        if (dead || flick) {
          pRect(ctx, bx - 2, by - 2, 4, 4, '#4a3a2c');
          return;
        }
        const chase = (i + bulbTick) % 6 === 0;
        pRect(ctx, bx - 4, by - 4, 8, 8, chase ? 'rgba(254, 243, 199, 0.28)' : 'rgba(245, 158, 11, 0.16)');
        pRect(ctx, bx - 2, by - 2, 4, 4, chase ? '#FFFFFF' : '#FEF3C7');
      });
      pBox(ctx, banX, banY, banW, banH, '#231f2e', OUT, '#3b354a', '#15121d');
      pBox(ctx, banX + 12, banY + 10, 56, 48, '#2d222f', OUT);
      pPixelCircle(ctx, banX + 40, banY + 34, 18, '#b84a39', OUT);
      pRect(ctx, banX + 30, banY + 26, 20, 4, OUT);
      pRect(ctx, banX + 30, banY + 34, 20, 4, OUT);
      const titleDim = hsh(bulbTick, 9) > 0.95;
      ctx.save();
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = titleDim ? 0 : 10;
      ctx.fillStyle = titleDim ? '#7a6a55' : '#F3E3C3';
      ctx.font = 'bold 26px "Pixelify Sans", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('UNDERMARKET', banX + 178, banY + 38);
      ctx.restore();
      ctx.fillStyle = '#E29A3C';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('O MUNDO DE BAIXO', banX + 178, banY + 54);
      pStepLine(ctx, banX + 272, banY + 56, banX + 294, banY + 12, 8, '#b84a39');
      ctx.fillStyle = '#E8D7B6';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillText('LUTA LIVRE', banX + 346, banY + 34);
      ctx.fillStyle = '#E29A3C';
      ctx.fillText('DO SUBSOLO', banX + 346, banY + 48);

      // Lighting rig truss hung below the banner (lamps hang from here)
      pRect(ctx, 330, 40, 2, 84, '#1a1520');
      pRect(ctx, 790, 40, 2, 84, '#1a1520');
      pBox(ctx, 322, 122, 476, 6, '#2c2636', OUT, '#463d55');
      pBox(ctx, 322, 132, 476, 6, '#2c2636', OUT, '#463d55');
      for (let tx2 = 326; tx2 < 790; tx2 += 16) pStepLine(ctx, tx2, 126, tx2 + 8, 132, 2, '#3a3247');

      // =======================================================================
      // 5. LEFT: MEZZANINE (BACKLIT SILHOUETTES) + "NOVA LIBERDADE" BANNER
      // =======================================================================
      pStepLine(ctx, 0, 26, 250, 96, 10, OUT);
      pStepLine(ctx, 0, 26, 250, 96, 6, '#332d40');
      pBox(ctx, 188, 26, 16, 260, '#2a2536', OUT, '#3f384f');
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(250, 26);
      ctx.lineTo(250, 150);
      ctx.lineTo(0, 92);
      ctx.closePath();
      ctx.clip();
      drawSpectator({ x: 58, y: 98, s: 0.55, head: 'mohawk', body: '#1d1828', hair: '#2a2236' }, 0, cheering);
      drawSpectator({ x: 110, y: 108, s: 0.55, head: 'afro', body: '#1b1626', hair: '#120e19', extra: 'smoke' }, 0, false);
      drawSpectator({ x: 162, y: 118, s: 0.55, head: 'cap', body: '#1d1828', hair: '#2a2a3a' }, 0, cheering);
      ctx.restore();
      pStepLine(ctx, 0, 82, 242, 144, 6, OUT);
      pStepLine(ctx, 0, 82, 242, 144, 4, '#645c75');
      pStepLine(ctx, 0, 126, 242, 184, 12, OUT);
      pStepLine(ctx, 0, 126, 242, 184, 8, '#383046');
      for (let px = 20; px < 240; px += 28) {
        pRect(ctx, px, 86 + (px / 242) * 62, 2, 42, '#4a4358'); // railing balusters
      }
      ctx.save();
      ctx.translate(64, 118);
      ctx.rotate(0.24);
      pBox(ctx, 0, 0, 138, 56, '#c9b9a0', OUT, '#e2d6c2', '#8c342e');
      pRect(ctx, 4, 4, 130, 8, '#8c342e');
      pRect(ctx, 4, 44, 130, 8, '#8c342e');
      pRect(ctx, 16, 16, 12, 26, '#2b232e');
      pRect(ctx, 20, 10, 4, 6, '#2b232e');
      pRect(ctx, 10, 24, 6, 18, '#8c342e');
      pRect(ctx, 28, 24, 6, 18, '#8c342e');
      pRect(ctx, 96, 14, 10, 6, '#a8977e'); // water stain on fabric
      ctx.fillStyle = '#2b232e';
      ctx.font = 'bold 13px "Pixelify Sans", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('NOVA', 44, 28);
      ctx.fillText('LIBERDADE', 44, 41);
      ctx.restore();

      // =======================================================================
      // 6. BACKLIT SUBTERRANEAN BAR + TIÃO (DETAILED SILHOUETTE)
      // =======================================================================
      const barY = 212;
      pBox(ctx, 0, barY, 200, 170, '#1d161d', OUT);
      pBox(ctx, 18, barY + 14, 120, 86, '#3a2416', OUT);
      const shelfGlow = ctx.createLinearGradient(0, barY + 16, 0, barY + 98);
      shelfGlow.addColorStop(0, '#f59e0b');
      shelfGlow.addColorStop(0.35, '#b45309');
      shelfGlow.addColorStop(1, '#3a2416');
      ctx.fillStyle = shelfGlow;
      ctx.fillRect(20, barY + 16, 116, 82);
      pRect(ctx, 22, barY + 18, 112, 4, '#FEF3C7');
      for (const sy of [barY + 44, barY + 70]) {
        pRect(ctx, 20, sy, 116, 4, '#2b1b12');
        pRect(ctx, 20, sy, 116, 2, '#d97706');
      }
      const bottleCols = ['#14532d', '#7c2d12', '#f59e0b', '#1e3a8a', '#7f1d1d', '#d1d5db', '#065f46', '#92400e'];
      for (let shelf = 0; shelf < 2; shelf++) {
        const baseY = shelf === 0 ? barY + 44 : barY + 70;
        for (let i = 0; i < 9; i++) {
          const bx = 26 + i * 12 + (shelf ? 4 : 0);
          if (bx > 126) continue;
          const n = hsh(i, shelf + 11);
          const bh = 10 + Math.floor(n * 4) * 2;
          const col = bottleCols[(i + shelf * 3) % bottleCols.length];
          pRect(ctx, bx, baseY - bh, 8, bh, OUT);
          pRect(ctx, bx + 2, baseY - bh + 2, 4, bh - 2, col);
          pRect(ctx, bx + 2, baseY - bh - 6, 4, 8, OUT);
          pRect(ctx, bx + 2, baseY - bh - 4, 2, 6, col);
          pRect(ctx, bx + 2, baseY - bh + 3, 2, Math.max(2, bh - 7), 'rgba(254, 243, 199, 0.6)');
          if (n > 0.5) pRect(ctx, bx + 2, baseY - bh / 2, 4, 3, '#e8d7b6');
        }
      }
      // Flickering neon "BAR DO TIÃO"
      const neonOn = hsh(Math.floor(time * 6), 13) > 0.06;
      ctx.save();
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = neonOn ? 8 : 0;
      ctx.fillStyle = neonOn ? '#fda4af' : '#5b2a33';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BAR DO TIÃO', 78, barY + 11);
      ctx.restore();
      // Cooler with cyan glow
      pBox(ctx, 144, barY + 24, 40, 72, '#1e293b', OUT, '#50C8C2');
      pRect(ctx, 150, barY + 32, 28, 40, '#0e3a4a');
      for (let cy = barY + 36; cy < barY + 70; cy += 10) pRect(ctx, 152, cy, 24, 6, '#38bdf8');
      pRect(ctx, 150, barY + 32, 2, 40, '#bae6fd');

      // Tião: backlit by the shelves (crisp 2px warm top rim), wiping a glass
      {
        const tx0 = 100;
        const tY = 296;
        // Subtle 2px top rim only on cap & shoulders
        pEllipse(tx0, tY + 9, 20, 10, '#F59E0B');
        pRect(ctx, tx0 - 9, tY - 25, 18, 4, '#F59E0B');
        // Core body
        pEllipse(tx0, tY + 11, 20, 10, '#2a2230');
        pRect(ctx, tx0 - 20, tY + 11, 40, 20, '#2a2230');
        pRect(ctx, tx0 - 4, tY - 4, 8, 6, '#3a2a24');
        pEllipse(tx0, tY - 13, 8.5, 9.5, '#4a3328');
        pRect(ctx, tx0 - 9, tY - 23, 18, 5, '#1c1820');
        pRect(ctx, tx0 - 11, tY - 19, 22, 2, '#1c1820');
        pRect(ctx, tx0 - 5, tY - 9, 10, 2, '#1a1210');
        pRect(ctx, tx0 - 4, tY - 14, 2, 2, '#e8d7b6');
        pRect(ctx, tx0 + 2, tY - 14, 2, 2, '#e8d7b6');
        pTrap(tx0, 16, tY + 4, tx0, 20, tY + 31, '#5f594e');
        pRect(ctx, tx0 - 8, tY + 4, 16, 2, '#8b8577');
        const gx = tx0 + 22 + snap(Math.sin(time * 5) * 3);
        const gy = tY + 6 + snap(Math.cos(time * 5) * 2);
        limbs([[tx0 + 14, tY + 6, gx, gy, 6, '#2a2230']], OUT);
        pRect(ctx, gx - 3, gy - 12, 8, 12, 'rgba(186, 230, 253, 0.5)');
        pRect(ctx, gx - 3, gy - 12, 2, 12, '#ffffff');
        pRect(ctx, gx + 1, gy - 2, 6, 6, '#e2e8f0'); // cloth
      }
      // Counter (polished sheen) + stools + glasses
      pBox(ctx, 8, barY + 96, 182, 12, '#92400E', OUT, '#F59E0B');
      pBox(ctx, 12, barY + 108, 174, 58, '#3a1703', OUT, '#5c2a0a');
      for (let px = 30; px < 180; px += 26) pRect(ctx, px, barY + 112, 2, 50, '#2a1002');
      pRect(ctx, 12, barY + 160, 174, 2, '#1a0a00');
      for (const gx of [30, 52, 168]) {
        pRect(ctx, gx, barY + 86, 8, 10, 'rgba(186, 230, 253, 0.4)');
        pRect(ctx, gx, barY + 86, 2, 10, '#FEF3C7');
        pRect(ctx, gx + 2, barY + 92, 4, 4, '#d97706');
      }
      for (const sx of [68, 102, 160]) {
        pBox(ctx, sx, barY + 124, 22, 8, '#991b1b', OUT, '#ef4444');
        pBox(ctx, sx + 4, barY + 132, 4, 34, '#272330', OUT);
        pBox(ctx, sx + 14, barY + 132, 4, 34, '#272330', OUT);
      }
      // Bar patron grounded on the floor, leaning casually on the bar counter
      drawStandingSpectator(
        {
          x: 146,
          footY: barY + 166,
          h: 84,
          coat: '#252130',
          pants: '#1a2030',
          skin: '#b88462',
          hair: '#17141d',
          head: 'hood',
          trim: '#d97706',
          pose: 'bar',
          smoke: true,
        },
        0,
        false
      );

      // =======================================================================
      // 7. RIGHT: LOCKERS, CYAN NEON, HEAVY BAG, DUMBBELL RACK
      // =======================================================================
      const lockX = 788;
      const lockY = 178;
      pBox(ctx, lockX, lockY, 108, 156, '#252e3c', OUT, '#3d4a5e');
      for (let lx = lockX + 6; lx < lockX + 100; lx += 32) {
        pBox(ctx, lx, lockY + 6, 28, 144, '#2d3848', OUT, '#45536a');
        for (let vy = lockY + 16; vy < lockY + 34; vy += 4) pRect(ctx, lx + 6, vy, 16, 2, OUT);
        pRect(ctx, lx + 20, lockY + 70, 4, 10, '#94a3b8');
        if (hsh(lx, 8) > 0.5) pRect(ctx, lx + 8, lockY + 96, 10, 6, '#232b38'); // dent
      }
      pRect(ctx, lockX + 2, lockY + 2, 2, 152, '#64748b');
      pBox(ctx, 842, 118, 92, 8, '#50C8C2', OUT, '#C6FAF8');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const neon = ctx.createRadialGradient(888, 122, 4, 888, 122, 90);
      neon.addColorStop(0, 'rgba(80, 200, 194, 0.32)');
      neon.addColorStop(1, 'rgba(80, 200, 194, 0)');
      ctx.fillStyle = neon;
      ctx.fillRect(798, 32, 180, 180);
      ctx.restore();
      const bagSway = snap(Math.sin(time * 2.2) * 2);
      const bagX = 900 + bagSway;
      const bagY = 152;
      for (let cy = 104; cy < 152; cy += 6) pBox(ctx, 916 + snap(bagSway * ((cy - 104) / 48)), cy, 6, 6, '#64748b', OUT);
      pBox(ctx, bagX, bagY, 38, 112, '#5c1c22', OUT, '#8a2a30', '#3f1116');
      pBox(ctx, bagX + 2, bagY + 40, 34, 20, '#2f6676', OUT, '#50C8C2');
      pRect(ctx, bagX + 6, bagY + 8, 6, 96, '#7a252c');
      pRect(ctx, bagX + 30, bagY + 6, 4, 100, '#3f1116');
      pRect(ctx, bagX + 14, bagY + 78, 10, 6, '#3f1116'); // patched tear
      // Illuminated Top-12 Fighters Ranking Board on upper-right wall (clickable!)
      {
        const rb = RANKING_BOARD_RECT;
        pBox(ctx, rb.x, rb.y, rb.w, rb.h, '#16131f', OUT, '#3a3248', '#0d0a12');
        // Header strip with golden champion title
        pRect(ctx, rb.x + 4, rb.y + 4, rb.w - 8, 14, '#2a1f2d');
        pRect(ctx, rb.x + 4, rb.y + 18, rb.w - 8, 2, '#E29A3C');
        ctx.fillStyle = '#FEF3C7';
        ctx.font = 'bold 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('TOP 12 · N-3', rb.x + rb.w / 2, rb.y + 14);
        // Row #1 (Champion) highlighted in gold
        pRect(ctx, rb.x + 6, rb.y + 22, rb.w - 12, 8, 'rgba(245, 158, 11, 0.28)');
        pRect(ctx, rb.x + 8, rb.y + 24, 6, 4, '#F59E0B'); // gold crown/rank 1
        pRect(ctx, rb.x + 18, rb.y + 25, 42, 2, '#FEF3C7');
        // Rows #2 to #12 (mini pixel-art name lines)
        for (let i = 1; i < 12; i++) {
          const ly = rb.y + 26 + i * 6.5;
          pRect(ctx, rb.x + 8, ly, 4, 2, i <= 3 ? '#E29A3C' : '#64748b');
          const lineLen = 28 + ((i * 13) % 20);
          pRect(ctx, rb.x + 16, ly, lineLen, 2, i === 11 ? '#50C8C2' : '#94a3b8');
        }
        // Corner rivets
        pRect(ctx, rb.x + 2, rb.y + 2, 2, 2, '#64748b');
        pRect(ctx, rb.x + rb.w - 4, rb.y + 2, 2, 2, '#64748b');
        pRect(ctx, rb.x + 2, rb.y + rb.h - 4, 2, 2, '#64748b');
        pRect(ctx, rb.x + rb.w - 4, rb.y + rb.h - 4, 2, 2, '#64748b');
      }

      pBox(ctx, 946, 224, 74, 118, '#1e222d', OUT, '#334155');
      for (const ry of [246, 274, 302]) {
        pRect(ctx, 952, ry, 62, 4, '#475569');
        for (let wx = 956; wx < 1008; wx += 16) pPixelCircle(ctx, wx + 4, ry - 6, 6, '#27272a', OUT);
      }

      // Grounded standing aisle crowd on left & right of the ring (Viselner proportions)
      const aisleCrowd: StandingNpc[] = [
        { x: 196, footY: 364, h: 78, coat: '#262b3a', pants: '#171a24', skin: '#b98664', hair: '#18141c', head: 'hair' },
        { x: 222, footY: 372, h: 82, coat: '#352724', pants: '#1a1922', skin: '#9c6642', hair: '#272a38', head: 'cap', pose: 'cheer' },
        { x: 246, footY: 358, h: 74, coat: '#1f2633', pants: '#141720', skin: '#c99674', hair: '#1b1620', head: 'beanie' },
        { x: 826, footY: 362, h: 78, coat: '#252330', pants: '#161620', skin: '#b98664', hair: '#18141c', head: 'beanie' },
        { x: 858, footY: 354, h: 76, coat: '#2c3342', pants: '#181c26', skin: '#9c6642', hair: '#1a1520', head: 'bun' },
        { x: 892, footY: 368, h: 82, coat: '#2d2436', pants: '#171522', skin: '#c99674', hair: '#2a2d3d', head: 'cap', pose: 'cheer' },
        { x: 928, footY: 358, h: 78, coat: '#1f2937', pants: '#131722', skin: '#8d5b3a', hair: '#18141c', head: 'hair' },
      ];
      for (const st of aisleCrowd) {
        const b = cheering ? snap(Math.abs(Math.sin(time * 12 + st.x)) * 2) : 0;
        drawStandingSpectator(st, b, cheering);
      }

      // =======================================================================
      // 8. ELEVATED RING: WORN CANVAS, CORNER MARKS, APRON, BACK ROPES
      // =======================================================================
      const ringLeftTop = 342;
      const ringRightTop = 736;
      const ringLeftBot = 282;
      const ringRightBot = 796;
      const matTopY = 284;
      const matBotY = 342;
      const apronBotY = 382;
      const matX = (y: number): [number, number] => {
        const t = (y - matTopY) / (matBotY - matTopY);
        return [ringLeftTop + (ringLeftBot - ringLeftTop) * t, ringRightTop + (ringRightBot - ringRightTop) * t];
      };
      pBox(ctx, 250, 326, 76, 58, '#6a3a1c', OUT, '#8a5230', '#4a2810');
      pBox(ctx, 242, 346, 72, 38, '#5c3419', OUT, '#784421');
      pBox(ctx, 234, 366, 68, 22, '#4a2810', OUT, '#5c3419');
      for (let y = matTopY; y <= matBotY; y += P) {
        const t = (y - matTopY) / (matBotY - matTopY);
        const [lx, rx] = matX(y);
        const isEdge = y <= matTopY + 2 || y >= matBotY - 2;
        ctx.fillStyle = isEdge ? OUT : t < 0.12 ? '#26395a' : t < 0.5 ? '#2f4870' : t < 0.88 ? '#334f79' : '#2a4064';
        ctx.fillRect(snap(lx), y, snap(rx) - snap(lx), P);
      }
      for (let i = 0; i < 160; i++) {
        const y = matTopY + 6 + hsh(i, 2) * (matBotY - matTopY - 12);
        const [lx, rx] = matX(y);
        const x = lx + 6 + hsh(i, 1) * (rx - lx - 12);
        const n = hsh(i, 3);
        pRect(ctx, x, y, n > 0.7 ? 6 : 2, 2, n > 0.5 ? '#24365a' : '#43618f');
      }
      const lineC = 'rgba(226, 232, 240, 0.16)';
      pStepLine(ctx, ringLeftTop + 10, matTopY + 6, ringRightTop - 10, matTopY + 6, 2, lineC);
      pStepLine(ctx, ringLeftBot + 14, matBotY - 6, ringRightBot - 14, matBotY - 6, 2, lineC);
      pStepLine(ctx, ringLeftTop + 10, matTopY + 6, ringLeftBot + 14, matBotY - 6, 2, lineC);
      pStepLine(ctx, ringRightTop - 10, matTopY + 6, ringRightBot - 14, matBotY - 6, 2, lineC);
      pTrap(ringLeftTop + 14, 6, matTopY + 4, ringLeftTop + 10, 24, matTopY + 14, 'rgba(220, 38, 38, 0.55)');
      pTrap(ringRightTop - 14, 6, matTopY + 4, ringRightTop - 10, 24, matTopY + 14, 'rgba(37, 99, 235, 0.55)');
      pTrap(ringLeftBot + 26, 30, matBotY - 14, ringLeftBot + 24, 40, matBotY - 4, 'rgba(220, 38, 38, 0.3)');
      pTrap(ringRightBot - 26, 30, matBotY - 14, ringRightBot - 24, 40, matBotY - 4, 'rgba(226, 232, 240, 0.22)');
      pEllipse(540, 314, 58, 11, 'rgba(217, 119, 6, 0.28)');
      pEllipse(540, 314, 40, 7, 'rgba(36, 54, 88, 0.9)');
      pEllipse(540, 314, 26, 4, 'rgba(194, 106, 39, 0.4)');
      pRect(ctx, 588, 322, 4, 2, '#4a1d2a');
      pRect(ctx, 594, 324, 2, 2, '#4a1d2a');
      pRect(ctx, 470, 300, 2, 2, '#4a1d2a');
      pBox(ctx, ringLeftBot, matBotY, ringRightBot - ringLeftBot, apronBotY - matBotY, '#22304d', OUT, '#3b5482', '#141c2e');
      ctx.fillStyle = '#31466e';
      ctx.font = 'bold 14px "Pixelify Sans", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ARENA UNDERMARKET  ·  N-3', 539, 368);
      for (let i = 0; i < 14; i++) {
        const x = ringLeftBot + 10 + hsh(i, 21) * (ringRightBot - ringLeftBot - 30);
        pRect(ctx, x, apronBotY - 6 - hsh(i, 22) * 14, 6 + hsh(i, 23) * 10, 2, '#1a2440');
      }
      // Warm spotlight pools on the canvas
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const lx of LAMPS) {
        ctx.save();
        ctx.translate(lx, 314);
        ctx.scale(1, 0.2);
        const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, 130);
        pool.addColorStop(0, 'rgba(254, 220, 150, 0.22)');
        pool.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = pool;
        ctx.fillRect(-130, -130, 260, 260);
        ctx.restore();
      }
      ctx.restore();

      pBox(ctx, ringLeftTop - 6, 178, 14, 110, '#64748b', OUT, '#94a3b8');
      pBox(ctx, ringRightTop - 8, 178, 14, 110, '#cbd5e1', OUT, '#ffffff');
      const ropeOffsets = [
        { dyTop: -88, dyBot: -96, color: '#c24136' },
        { dyTop: -64, dyBot: -70, color: '#cbd5e1' },
        { dyTop: -40, dyBot: -44, color: '#476291' },
        { dyTop: -18, dyBot: -18, color: '#c24136' },
      ];
      for (const ro of ropeOffsets) {
        const yBack = matTopY + ro.dyTop;
        const yFront = matBotY + ro.dyBot;
        pRect(ctx, ringLeftTop, yBack - 2, ringRightTop - ringLeftTop, 6, OUT);
        pRect(ctx, ringLeftTop, yBack, ringRightTop - ringLeftTop, 2, ro.color);
        pStepLine(ctx, ringLeftBot, yFront, ringLeftTop + 4, yBack, 4, OUT);
        pStepLine(ctx, ringLeftBot, yFront, ringLeftTop + 4, yBack, 2, ro.color);
        pStepLine(ctx, ringRightTop - 4, yBack, ringRightBot, yFront, 4, OUT);
        pStepLine(ctx, ringRightTop - 4, yBack, ringRightBot, yFront, 2, ro.color);
      }

      // =======================================================================
      // 9. REFEREE + SLENDER BOXERS + SWEAT, SPARKS & IMPACT FLASH
      // =======================================================================
      const isCardClosed = stateRef.current.boutPhase === 'card_closed';
      if (!isCardClosed) {
        drawReferee(648 + snap(Math.sin(time * 1.3) * 8), time);

        const isDavi = curMode === 'fighting';
        const lX = f.leftX + 18 - (f.leftAction === 'hit' ? 6 : 0);
        const rX = f.rightX + 18 + (f.rightAction === 'hit' ? 6 : 0);
        const lookLeft: BoxerLook = isDavi
          ? { skin: '#e0a26e', skinSh: '#b87a4b', trunks: '#D97706', trunksHi: '#FEF3C7', top: null, hair: 'spiky', hairCol: '#3a2116', glove: '#DC2626', gloveSh: '#991b1b', gloveHi: '#fca5a5' }
          : { skin: '#e5b895', skinSh: '#b98a66', trunks: '#1e1b29', trunksHi: '#e2e8f0', top: '#e2e8f0', topHi: '#dc2626', hair: 'buzz', hairCol: '#1c1917', glove: '#DC2626', gloveSh: '#991b1b', gloveHi: '#fca5a5' };
        const lookRight: BoxerLook = { skin: '#a8673f', skinSh: '#7c4a2b', trunks: '#b91c1c', trunksHi: '#ffffff', top: '#272333', topLen: 14, hair: 'ponytail', hairCol: '#1c1917', glove: '#2563EB', gloveSh: '#1d4ed8', gloveHi: '#93c5fd' };
        const headL = drawBoxer(lX, 1, lookLeft, f.leftAction, snap(Math.abs(Math.sin(time * 7)) * 4), snap(Math.sin(time * 2.6)), rX - 3);
        const headR = drawBoxer(rX, -1, lookRight, f.rightAction, snap(Math.abs(Math.cos(time * 7)) * 4), snap(Math.cos(time * 2.4)), lX + 3);

        if (f.leftAction === 'hit' && prevLeftAct !== 'hit') {
          for (let i = 0; i < 8; i++) sweat.push({ x: headL.headX, y: headL.headY, vx: -40 - Math.random() * 90, vy: -40 - Math.random() * 90, life: 0.55 });
        }
        if (f.rightAction === 'hit' && prevRightAct !== 'hit') {
          for (let i = 0; i < 8; i++) sweat.push({ x: headR.headX, y: headR.headY, vx: 40 + Math.random() * 90, vy: -40 - Math.random() * 90, life: 0.55 });
        }
        prevLeftAct = f.leftAction;
        prevRightAct = f.rightAction;
        if (Math.random() < 0.04) {
          const hd = Math.random() < 0.5 ? headL : headR;
          sweat.push({ x: hd.headX, y: hd.headY - 4, vx: (Math.random() - 0.5) * 40, vy: -30, life: 0.4 });
        }
      }
      for (let i = sweat.length - 1; i >= 0; i--) {
        const d = sweat[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 320 * dt;
        d.life -= dt;
        if (d.life <= 0 || d.y > 318) {
          sweat.splice(i, 1);
          continue;
        }
        pRect(ctx, d.x, d.y, 2, 2, '#cfe8ff');
        if (d.life > 0.3) pRect(ctx, d.x - 2, d.y - 2, 2, 2, 'rgba(207, 232, 255, 0.4)');
      }

      if (f.hitSparks.length > prevSparks) {
        const last = f.hitSparks[f.hitSparks.length - 1];
        flashT = 0.14;
        flashX = last.x;
        flashY = last.y;
      }
      for (let i = f.hitSparks.length - 1; i >= 0; i--) {
        const sp = f.hitSparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 260 * dt;
        sp.life -= dt;
        if (sp.life <= 0) {
          f.hitSparks.splice(i, 1);
          continue;
        }
        pRect(ctx, sp.x - sp.vx * 0.02, sp.y - sp.vy * 0.02, 2, 2, sp.color);
        pRect(ctx, sp.x, sp.y, 4, 4, sp.color);
      }
      prevSparks = f.hitSparks.length;
      if (flashT > 0) {
        const k = flashT / 0.14;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const fl = ctx.createRadialGradient(flashX, flashY, 0, flashX, flashY, 70);
        fl.addColorStop(0, `rgba(255, 250, 230, ${(0.75 * k).toFixed(3)})`);
        fl.addColorStop(0.4, `rgba(245, 158, 11, ${(0.3 * k).toFixed(3)})`);
        fl.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = fl;
        ctx.fillRect(flashX - 70, flashY - 70, 140, 140);
        ctx.fillStyle = `rgba(255, 240, 210, ${(0.07 * k).toFixed(3)})`;
        ctx.fillRect(282, 150, 514, 240);
        ctx.restore();
        for (let r = 0; r < 8; r++) {
          const a = (r * Math.PI) / 4 + 0.3;
          const len = 8 + 10 * k;
          pStepLine(ctx, flashX + Math.cos(a) * 6, flashY + Math.sin(a) * 6, flashX + Math.cos(a) * (6 + len), flashY + Math.sin(a) * (6 + len), 2, '#FEF3C7');
        }
        flashT -= dt;
      }

      // Front posts, ropes & turnbuckles (symmetrical at ringLeftBot / ringRightBot)
      pBox(ctx, ringLeftBot - 14, 224, 18, 124, '#b91c1c', OUT, '#ef4444', '#7f1d1d');
      pBox(ctx, ringRightBot - 4, 224, 18, 124, '#e2e8f0', OUT, '#ffffff', '#94a3b8');
      for (const ro of ropeOffsets) {
        const yFront = matBotY + ro.dyBot;
        const ropeStartX = ringLeftBot + 4;
        const ropeSpanW = ringRightBot - 4 - ropeStartX;
        pRect(ctx, ropeStartX, yFront - 2, ropeSpanW, 6, OUT);
        pRect(ctx, ropeStartX, yFront, ropeSpanW, 2, ro.color);
        pRect(ctx, 400, yFront, 280, 2, 'rgba(254, 243, 199, 0.25)'); // spotlight sheen
        pBox(ctx, ropeStartX, yFront - 4, 12, 8, '#e2e8f0', OUT);
        pBox(ctx, ringRightBot - 16, yFront - 4, 12, 8, '#cbd5e1', OUT);
      }

      // Cornerman Mestre Braga leaning on the apron (rim-lit by the ring)
      pBox(ctx, 684, 344, 44, 48, '#7f1d1d', OUT, '#dc2626', '#450a0a');
      pRect(ctx, 690, 352, 32, 2, '#991b1b');
      pBox(ctx, 706, 314, 10, 30, '#38bdf8', OUT, '#e0f2fe');
      pRect(ctx, 708, 318, 2, 22, 'rgba(255, 255, 255, 0.7)');
      pRect(ctx, 694, 336, 10, 8, '#e2e8f0');
      {
        const bx = 758;
        const by = 330 + snap(Math.sin(time * 1.8));
        // Dark outline + trousers reaching behind foreground crowd (never floating)
        pTrap(bx + 2, 52, by + 62, bx + 2, 56, 452, '#141722');
        pEllipse(bx + 2, by + 20, 30, 19, OUT);
        pTrap(bx + 2, 60, by + 20, bx + 2, 54, by + 68, OUT);
        // Subtle 2px top amber rim on shoulders & bald crown only
        pEllipse(bx + 2, by + 18, 28, 17, '#E29A3C');
        pEllipse(bx - 2, by - 8, 12, 13, '#E29A3C');
        // Core shirt & neck & head
        pEllipse(bx + 2, by + 20, 28, 17, '#323a48');
        pTrap(bx + 2, 56, by + 20, bx + 2, 50, by + 66, '#323a48');
        pRect(ctx, bx - 4, by - 2, 12, 10, '#5a321c');
        pEllipse(bx - 2, by - 6, 11.5, 12.5, '#6e3e22');
        pEllipse(bx - 5, by - 11, 5, 4, '#8a5232');
        pRect(ctx, bx - 13, by - 6, 3, 6, '#5a321c');
        // White towel draped over left shoulder
        pTrap(bx - 14, 14, by + 4, bx - 16, 16, by + 46, '#d6d3cc');
        pRect(ctx, bx - 23, by + 4, 2, 42, '#FEF3C7');
        pRect(ctx, bx - 10, by + 8, 4, 36, '#a8a49c');
        // Arm resting on ring apron
        limbs([
          [bx - 22, by + 18, bx - 40, by + 14, 10, '#323a48'],
          [bx - 40, by + 14, bx - 52, by + 12, 8, '#7a4424'],
        ]);
        pEllipse(bx - 54, by + 12, 5, 4, '#7a4424');
        pRect(ctx, bx - 44, by + 8, 8, 2, '#E29A3C');
      }

      // =======================================================================
      // 10. THREE INDUSTRIAL LAMPS + SOFT VOLUMETRIC CONES + DUST + SMOKE
      // =======================================================================
      const lampK = LAMPS.map((_, i) => {
        let k = 0.9 + Math.sin(time * 2.4 + i * 2) * 0.06;
        if (i === 2 && hsh(Math.floor(time * 10), 5) > 0.95) k = 0.35;
        return k;
      });
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      LAMPS.forEach((lx, i) => {
        const k = lampK[i];
        for (const [wMul, a] of [
          [1, 0.07],
          [0.72, 0.08],
          [0.45, 0.09],
        ] as [number, number][]) {
          const cone = ctx.createLinearGradient(0, 154, 0, 334);
          cone.addColorStop(0, `rgba(254, 236, 180, ${(a * 2.2 * k).toFixed(3)})`);
          cone.addColorStop(0.55, `rgba(245, 158, 11, ${(a * k).toFixed(3)})`);
          cone.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = cone;
          ctx.beginPath();
          ctx.moveTo(lx - 12 * wMul - 4, 154);
          ctx.lineTo(lx + 12 * wMul + 4, 154);
          ctx.lineTo(lx + 120 * wMul, 334);
          ctx.lineTo(lx - 120 * wMul, 334);
          ctx.closePath();
          ctx.fill();
        }
        const halo = ctx.createRadialGradient(lx, 156, 0, lx, 156, 40);
        halo.addColorStop(0, `rgba(255, 244, 210, ${(0.55 * k).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(lx - 40, 116, 80, 80);
      });
      ctx.restore();
      LAMPS.forEach((lx, i) => {
        pRect(ctx, lx - 1, 138, 2, 6, '#1a1520');
        pTrap(lx, 12, 144, lx, 42, 157, OUT);
        pTrap(lx, 8, 146, lx, 38, 155, '#2f2a3a');
        pRect(ctx, lx - 6, 146, 8, 2, '#5a5168');
        pRect(ctx, lx - 16, 154, 32, 3, lampK[i] > 0.5 ? '#FEF3C7' : '#7a5a30');
      });

      for (const m of motes) {
        m.t -= m.spd * dt;
        if (m.t < 0) m.t += 1;
        const lx = LAMPS[m.lamp];
        const half = 14 + m.t * 104;
        const mx = lx + m.off * 2 * half * 0.9 + Math.sin(time + m.ph) * 3;
        const my = 158 + m.t * 170;
        const tw = 0.5 + 0.5 * Math.sin(time * 3 + m.ph);
        const a = (0.15 + 0.45 * tw) * (1 - Math.abs(m.off) * 1.4) * lampK[m.lamp];
        if (a <= 0.02) continue;
        ctx.fillStyle = `rgba(254, 243, 199, ${a.toFixed(3)})`;
        ctx.fillRect(snap(mx), snap(my), P, P);
      }

      if (Math.random() < 0.3) spawnSteam(246, 150, 1);
      if (Math.random() < 0.25) spawnSteam(972, 72, -1);
      if (Math.random() < 0.06) spawnSmoke(300 + Math.random() * 440, 400);
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life += dt;
        if (p.life >= p.max) {
          puffs.splice(i, 1);
          continue;
        }
        p.x += (p.vx + Math.sin(time * 1.5 + i) * 4) * dt;
        p.y += p.vy * dt;
        p.r += dt * (p.kind === 'steam' ? 7 : 3.5);
        const lifeK = 1 - p.life / p.max;
        const lit = inCone(p.x, p.y);
        const a = (p.kind === 'steam' ? 0.22 : 0.16) * lifeK * (lit ? 1.8 : 1);
        pEllipse(p.x, p.y, p.r, p.r * 0.8, lit ? `rgba(254, 226, 170, ${a.toFixed(3)})` : `rgba(180, 176, 186, ${a.toFixed(3)})`);
      }
      for (let i = 0; i < 3; i++) {
        const hzx = ((time * 6 + i * 380) % 1300) - 140;
        const hzy = 170 + i * 40;
        const hz = ctx.createRadialGradient(hzx, hzy, 0, hzx, hzy, 160);
        hz.addColorStop(0, 'rgba(120, 104, 96, 0.06)');
        hz.addColorStop(1, 'rgba(120, 104, 96, 0)');
        ctx.fillStyle = hz;
        ctx.fillRect(hzx - 160, hzy - 160, 320, 320);
      }

      // Dramatic vignette: cavern edges fall into darkness, ring stays lit
      const vg = ctx.createRadialGradient(540, 236, 170, 540, 236, 640);
      vg.addColorStop(0, 'rgba(4, 3, 8, 0)');
      vg.addColorStop(0.55, 'rgba(4, 3, 8, 0.42)');
      vg.addColorStop(1, 'rgba(4, 3, 8, 0.9)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
      const topShade = ctx.createLinearGradient(0, 26, 0, 110);
      topShade.addColorStop(0, 'rgba(4, 3, 8, 0.55)');
      topShade.addColorStop(1, 'rgba(4, 3, 8, 0)');
      ctx.fillStyle = topShade;
      ctx.fillRect(0, 26, W, 84);
      // Keep the bar's warm backlight readable through the vignette
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const barGlow = ctx.createRadialGradient(78, barY + 50, 6, 78, barY + 50, 110);
      barGlow.addColorStop(0, 'rgba(245, 158, 11, 0.2)');
      barGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = barGlow;
      ctx.fillRect(0, barY - 60, 200, 220);
      ctx.restore();

      // =======================================================================
      // 11. FOREGROUND AUDIENCE: DENSE OVERLAPPING SILHOUETTES + TOP AMBER RIM
      // =======================================================================
      const cheerBob = cheering ? snap(Math.abs(Math.sin(time * 14)) * 5) : snap(Math.sin(time * 2.5) * 2);
      const backRow: Spectator[] = [
        { x: 24, y: 444, s: 0.9, head: 'hair', body: '#1a1524', hair: '#110d17', reachFloor: true },
        { x: 96, y: 438, s: 0.92, head: 'cap', body: '#1d1828', hair: '#15111d', extra: 'cup', reachFloor: true },
        { x: 172, y: 446, s: 0.88, head: 'bun', body: '#191423', hair: '#100c16', reachFloor: true },
        { x: 248, y: 440, s: 0.92, head: 'hair', body: '#1c1727', hair: '#120e19', collar: '#251e32', reachFloor: true },
        { x: 326, y: 448, s: 0.88, head: 'beanie', body: '#1a1524', hair: '#1f1828', reachFloor: true },
        { x: 404, y: 442, s: 0.92, head: 'afro', body: '#191423', hair: '#0f0b15', extra: 'raise', reachFloor: true },
        { x: 484, y: 446, s: 0.9, head: 'hair', body: '#1c1727', hair: '#120e19', reachFloor: true },
        { x: 564, y: 442, s: 0.92, head: 'bald', body: '#1d1828', hair: '#1a1522', reachFloor: true },
        { x: 642, y: 446, s: 0.9, head: 'cap', body: '#1a1524', hair: '#15111d', extra: 'bottle', reachFloor: true },
        { x: 720, y: 440, s: 0.92, head: 'ponytail', body: '#191423', hair: '#100c16', reachFloor: true },
        { x: 798, y: 448, s: 0.88, head: 'hair', body: '#1c1727', hair: '#120e19', reachFloor: true },
        { x: 874, y: 444, s: 0.9, head: 'beanie', body: '#1a1524', hair: '#171220', reachFloor: true },
        { x: 996, y: 446, s: 0.94, head: 'hood', body: '#191423', hair: '#191423', reachFloor: true },
      ];
      backRow.forEach((sp, i) => drawSpectator(sp, cheerBob * (i % 2 ? 0.5 : 0.8), cheering));

      const frontRow: Spectator[] = [
        { x: 38, y: 502, s: 1.38, head: 'mohawk', body: '#0D0A14', hair: '#3b0f1f', collar: '#171220', reachFloor: true },
        { x: 158, y: 508, s: 1.34, head: 'hood', body: '#16121F', hair: '#16121F', extra: 'smoke', reachFloor: true },
        { x: 278, y: 498, s: 1.38, head: 'beanie', body: '#0D0A14', hair: '#1a1424', collar: '#1b1624', reachFloor: true },
        { x: 400, y: 510, s: 1.36, head: 'hair', body: '#16121F', hair: '#0a0810', reachFloor: true },
        { x: 522, y: 500, s: 1.4, head: 'cap', body: '#0D0A14', hair: '#17131f', extra: 'cup', reachFloor: true },
        { x: 646, y: 506, s: 1.34, head: 'ponytail', body: '#16121F', hair: '#0a0810', extra: 'raise', reachFloor: true },
        { x: 774, y: 500, s: 1.38, head: 'hat', body: '#0D0A14', hair: '#14101a', collar: '#1a1522', reachFloor: true },
      ];
      frontRow.forEach((sp, i) => drawSpectator(sp, cheerBob * (i % 2 ? 0.4 : 0.7), cheering));

      // Seu Joaquim (interactive): 3/4 profile toward the ring, white hair/beard catching amber light
      {
        const jx = 924;
        const jy = 452 + snap(cheerBob * 0.3);
        drawSpectator(
          { x: jx, y: jy, s: 1.34, head: 'bald', body: '#181b24', hair: '#181b24', extra: 'none', reachFloor: true },
          0,
          false,
          '#E29A3C'
        );
        pEllipse(jx - 6, jy - 20, 11, 13, '#3a2a22');
        pRect(ctx, jx - 19, jy - 23, 4, 6, '#3a2a22');
        pRect(ctx, jx - 18, jy - 30, 2, 12, '#F59E0B');
        pTrap(jx - 2, 24, jy - 37, jx + 2, 26, jy - 27, '#b8bec8');
        pRect(ctx, jx - 13, jy - 37, 16, 2, '#FEF3C7');
        pTrap(jx - 8, 19, jy - 16, jx - 6, 13, jy - 4, '#9aa1ab');
        pRect(ctx, jx - 17, jy - 16, 2, 10, '#E8D7B6');
        pRect(ctx, jx - 16, jy - 25, 10, 2, OUT);
        pRect(ctx, jx - 14, jy - 25, 2, 2, '#FEF3C7');
        limbs([[jx - 22, jy + 14, jx - 44, jy + 28, 11, '#181b24']], OUT);
        pRect(ctx, jx - 56, jy + 8, 12, 22, '#64748b');
        pRect(ctx, jx - 56, jy + 8, 12, 3, '#F59E0B');
        pRect(ctx, jx - 54, jy + 12, 2, 16, '#e2e8f0');
        pEllipse(jx - 48, jy + 26, 6, 5, '#3a2a22');
      }

      const floorFade = ctx.createLinearGradient(0, 500, 0, H);
      floorFade.addColorStop(0, 'rgba(4, 3, 8, 0)');
      floorFade.addColorStop(1, 'rgba(4, 3, 8, 0.7)');
      ctx.fillStyle = floorFade;
      ctx.fillRect(0, 500, W, H - 500);

      // Interactive Ranking Board Hover / Selection Bracket on right wall
      if (hoveredBoard || showRankingBoard) {
        const accent = showRankingBoard ? '#50C8C2' : '#E29A3C';
        const bx = snap(RANKING_BOARD_RECT.x - 4);
        const by = snap(RANKING_BOARD_RECT.y - 4);
        const bw = snap(RANKING_BOARD_RECT.w + 8);
        const bh = snap(RANKING_BOARD_RECT.h + 8);
        pRect(ctx, bx, by, 12, 2, accent);
        pRect(ctx, bx, by, 2, 12, accent);
        pRect(ctx, bx + bw - 12, by, 12, 2, accent);
        pRect(ctx, bx + bw - 2, by, 2, 12, accent);
        pRect(ctx, bx, by + bh - 2, 12, 2, accent);
        pRect(ctx, bx, by + bh - 12, 2, 12, accent);
        pRect(ctx, bx + bw - 12, by + bh - 2, 12, 2, accent);
        pRect(ctx, bx + bw - 2, by + bh - 12, 2, 12, accent);

        const tagW = 122;
        const tagX = snap(Math.min(W - tagW - 6, RANKING_BOARD_RECT.x + RANKING_BOARD_RECT.w / 2 - tagW / 2));
        const tagY = snap(RANKING_BOARD_RECT.y - 22);
        pBox(ctx, tagX, tagY, tagW, 18, '#14111d', accent);
        ctx.fillStyle = '#FEF3C7';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RANKING · TOP 12', tagX + tagW / 2, tagY + 13);
      }

      // Interactive NPC Hover / Selection Brackets
      for (const npc of ARENA_NPCS) {
        const isHovered = hoveredNpcId === npc.id;
        const isSelected = selectedNpc?.id === npc.id;
        if (isHovered || isSelected) {
          const accent = isSelected ? '#50C8C2' : '#E29A3C';
          const bx = snap(npc.x - 4);
          const by = snap(npc.y - 4);
          const bw = snap(npc.w + 8);
          const bh = snap(npc.h + 8);
          pRect(ctx, bx, by, 12, 2, accent);
          pRect(ctx, bx, by, 2, 12, accent);
          pRect(ctx, bx + bw - 12, by, 12, 2, accent);
          pRect(ctx, bx + bw - 2, by, 2, 12, accent);
          pRect(ctx, bx, by + bh - 2, 12, 2, accent);
          pRect(ctx, bx, by + bh - 12, 2, 12, accent);
          pRect(ctx, bx + bw - 12, by + bh - 2, 12, 2, accent);
          pRect(ctx, bx + bw - 2, by + bh - 12, 2, 12, accent);

          const tagW = Math.max(88, npc.name.length * 8 + 18);
          const tagX = snap(npc.x + npc.w / 2 - tagW / 2);
          const tagY = snap(npc.y - 22);
          pBox(ctx, tagX, tagY, tagW, 18, '#14111d', accent);
          ctx.fillStyle = '#FEF3C7';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(npc.name.toUpperCase(), tagX + tagW / 2, tagY + 13);
        }
      }

      // =======================================================================
      // 12. IN-WORLD SPEECH BUBBLES, ROUND CARD BANNER & VISUAL ARCADE HUD
      // =======================================================================
      // Reset any screen shake before drawing crisp bubbles & HUD overlays
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      // In-world speech bubbles over Bar, Seu Joaquim, Referee & Crowd (NEVER center screen!)
      for (const b of f.bubbles) {
        const alpha = Math.min(1, b.timer * 2.2, (b.maxTimer - b.timer + 0.15) * 4);
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        const bw = snap(Math.min(240, Math.max(82, b.text.length * 6.8 + 18)));
        const bh = 22;
        const bx = snap(Math.max(10, Math.min(W - bw - 10, b.x - bw / 2)));
        const by = snap(b.y - bh);
        pBox(ctx, bx, by, bw, bh, 'rgba(18, 14, 26, 0.94)', b.accent);
        // Speech tail pointing down toward the speaker
        const tailX = snap(Math.max(bx + 10, Math.min(bx + bw - 14, b.x - 4)));
        pRect(ctx, tailX, by + bh - 2, 8, 4, 'rgba(18, 14, 26, 0.94)');
        pRect(ctx, tailX + 2, by + bh + 2, 4, 2, b.accent);
        ctx.fillStyle = '#FEF3C7';
        ctx.textAlign = 'center';
        ctx.fillText(b.text, bx + bw / 2, by + 14);
        ctx.restore();
      }

      // Ring Card Banner for ROUND 1 / 2 / 3 & INTERVALO
      if (f.roundCardTimer > 0 && f.roundCardTitle) {
        const fadeOut = Math.min(1, f.roundCardTimer * 2.2);
        const fadeIn = Math.min(1, (f.roundCardMax - f.roundCardTimer) * 5);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(fadeIn, fadeOut));
        const cw = 290;
        const ch = 64;
        const cx = snap(W / 2 - cw / 2);
        const cy = 128;
        pBox(ctx, cx, cy, cw, ch, 'rgba(16, 12, 24, 0.94)', '#E29A3C', '#FEF3C7', '#991b1b');
        pRect(ctx, cx + 8, cy + 8, cw - 16, 2, '#991b1b');
        pRect(ctx, cx + 8, cy + ch - 10, cw - 16, 2, '#991b1b');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF3C7';
        ctx.font = 'bold 26px "Pixelify Sans", monospace';
        ctx.fillText(f.roundCardTitle, W / 2, cy + 36);
        ctx.fillStyle = '#E29A3C';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText(f.roundCardSub, W / 2, cy + 51);
        ctx.restore();
      }

      // Top Arcade Fight HUD Strip (50px tall, crisp HP & Stamina bars, or Card Closed banner)
      const hudH = isCardClosed ? 42 : stateRef.current.mode === 'fighting' ? 54 : 46;
      pRect(ctx, 0, 0, W, hudH, 'rgba(13, 10, 20, 0.94)');
      pRect(ctx, 0, hudH - 2, W, 2, '#3b2b3d');

      if (isCardClosed) {
        ctx.textAlign = 'center';
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#E29A3C';
        ctx.fillText(
          `CARD DO DIA ${day} ENCERRADO (${DAILY_BOUT_LIMIT}/${DAILY_BOUT_LIMIT} LUTAS) · NOVAS LUTAS NO DIA ${day + 1}`,
          W / 2,
          17
        );
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('Bar do Tião, conversas na plateia e Quadro de Ranking N-3 continuam abertos.', W / 2, 32);
      } else {

      const lHp = stateRef.current.leftHp;
      const rHp = stateRef.current.rightHp;
      const lTrail = Math.max(lHp, Math.round(f.leftHpTrail));
      const rTrail = Math.max(rHp, Math.round(f.rightHpTrail));
      const fStam = stateRef.current.fightStamina;
      const isFighting = stateRef.current.mode === 'fighting';
      const activeBet = stateRef.current.betCorner;

      const barW = 356;
      const leftBarX = 20;
      const rightBarX = W - 20 - barW;
      const hpBarY = 20;
      const hpBarH = 14;

      // LEFT CORNER: Name + HP% + Visual HP Bar (+ Stamina Bar in Fighting Mode)
      const redLabel = isFighting ? `${playerName.toUpperCase()} (VOCÊ)` : 'JONAS "TROVÃO" · VERM';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FCA5A5';
      ctx.fillText(redLabel, leftBarX, 14);
      ctx.textAlign = 'right';
      ctx.fillStyle = lHp <= 25 ? '#EF4444' : '#FEF3C7';
      ctx.fillText(`${lHp}%`, leftBarX + barW, 14);

      pBox(ctx, leftBarX, hpBarY, barW, hpBarH, '#1e1622', OUT);
      const lTrailW = Math.round(((barW - 4) * lTrail) / 100);
      const lFillW = Math.round(((barW - 4) * lHp) / 100);
      if (lTrailW > 0) pRect(ctx, leftBarX + 2, hpBarY + 2, lTrailW, hpBarH - 4, '#F59E0B');
      if (lFillW > 0) {
        pRect(ctx, leftBarX + 2, hpBarY + 2, lFillW, hpBarH - 4, lHp <= 25 ? '#b91c1c' : '#DC2626');
        pRect(ctx, leftBarX + 2, hpBarY + 2, lFillW, 3, '#FCA5A5');
      }

      if (isFighting) {
        // Prominent Stamina (Fôlego) Bar right below Player HP!
        const stY = hpBarY + hpBarH + 4;
        const stH = 10;
        const stFillW = Math.round(((barW - 4) * fStam) / 100);
        const lowStam = fStam < 20;
        const stamColor = lowStam
          ? Math.floor(time * 8) % 2 === 0
            ? '#EF4444'
            : '#F59E0B'
          : f.isHoldingBlock
          ? '#50C8C2'
          : '#7CC447';
        pBox(ctx, leftBarX, stY, barW, stH, '#141920', OUT);
        if (stFillW > 0) {
          pRect(ctx, leftBarX + 2, stY + 2, stFillW, stH - 4, stamColor);
          pRect(ctx, leftBarX + 2, stY + 2, stFillW, 2, '#FEF3C7');
        }
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#0d0a14';
        ctx.fillText(
          f.isHoldingBlock ? `GUARDA ATIVA · FÔLEGO ${fStam}%` : `FÔLEGO ${fStam}%`,
          leftBarX + 6,
          stY + 8
        );
      } else if (activeBet === 'red') {
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#F59E0B';
        ctx.fillText(`★ SUA APOSTA ATIVA: CR$ ${betAmount}`, leftBarX, hpBarY + hpBarH + 10);
      }

      // CENTER: Round & Countdown Clock Box
      const clkW = 148;
      const clkX = snap(W / 2 - clkW / 2);
      pBox(ctx, clkX, 4, clkW, hudH - 10, '#1c1624', '#E29A3C');
      ctx.textAlign = 'center';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#E29A3C';
      ctx.fillText(`ROUND ${stateRef.current.round}/3`, W / 2, 16);
      ctx.font = 'bold 18px "Pixelify Sans", monospace';
      ctx.fillStyle = roundTimer <= 10 ? '#EF4444' : '#FEF3C7';
      ctx.fillText(`${String(roundTimer).padStart(2, '0')}s`, W / 2, 35);

      // RIGHT CORNER: Valquíria Name + HP% + Mirrored Blue HP Bar
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = rHp <= 25 ? '#EF4444' : '#FEF3C7';
      ctx.fillText(`${rHp}%`, rightBarX, 14);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#93C5FD';
      ctx.fillText('KÁTIA "VALQUÍRIA" · AZUL', rightBarX + barW, 14);

      pBox(ctx, rightBarX, hpBarY, barW, hpBarH, '#1e1622', OUT);
      const rTrailW = Math.round(((barW - 4) * rTrail) / 100);
      const rFillW = Math.round(((barW - 4) * rHp) / 100);
      if (rTrailW > 0) pRect(ctx, rightBarX + barW - 2 - rTrailW, hpBarY + 2, rTrailW, hpBarH - 4, '#F59E0B');
      if (rFillW > 0) {
        pRect(ctx, rightBarX + barW - 2 - rFillW, hpBarY + 2, rFillW, hpBarH - 4, '#2563EB');
        pRect(ctx, rightBarX + barW - 2 - rFillW, hpBarY + 2, rFillW, 3, '#93C5FD');
      }

      if (!isFighting && activeBet === 'blue') {
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#50C8C2';
        ctx.fillText(`★ SUA APOSTA ATIVA: CR$ ${betAmount}`, rightBarX + barW, hpBarY + hpBarH + 10);
      } else if (isFighting) {
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('M1: ATACAR · M2: DEFENDER · A/D: MOVER', rightBarX + barW, hpBarY + hpBarH + 11);
      } else {
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(
          `CARD DIA ${day} · LUTA ${stateRef.current.boutNumber}/${DAILY_BOUT_LIMIT}`,
          rightBarX + barW,
          hpBarY + hpBarH + 10
        );
      }
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [roundTimer, playerName, hoveredNpcId, selectedNpc, hoveredBoard, showRankingBoard]);

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1024 / rect.width;
    const scaleY = 576 / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    const overBoard =
      mouseX >= RANKING_BOARD_RECT.x - 4 &&
      mouseX <= RANKING_BOARD_RECT.x + RANKING_BOARD_RECT.w + 4 &&
      mouseY >= RANKING_BOARD_RECT.y - 4 &&
      mouseY <= RANKING_BOARD_RECT.y + RANKING_BOARD_RECT.h + 4;
    setHoveredBoard(overBoard);

    const hovered = ARENA_NPCS.find(
      (n) => mouseX >= n.x && mouseX <= n.x + n.w && mouseY >= n.y && mouseY <= n.y + n.h
    );
    setHoveredNpcId(hovered ? hovered.id : null);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (stateRef.current.mode === 'fighting') {
      e.preventDefault();
      const f = fightersRef.current;
      if (e.button === 0) {
        // Mouse 1 (Left Click): Attack! (Shift+M1 or 3rd combo hit = Cruzado Forte, otherwise Jab)
        f.isHoldingBlock = false;
        const now = performance.now();
        if (now - f.lastAttackTime < 1100) {
          f.comboCount = (f.comboCount + 1) % 3;
        } else {
          f.comboCount = 1;
        }
        f.lastAttackTime = now;
        const useHook = e.shiftKey || f.comboCount === 0;
        handlePlayerAction(useHook ? 'hook' : 'jab');
      } else if (e.button === 2) {
        // Mouse 2 (Right Click): Hold Guard / Defend!
        f.isHoldingBlock = true;
        handlePlayerAction('block');
      }
      return;
    }

    if (e.button !== 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1024 / rect.width;
    const scaleY = 576 / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    if (
      clickX >= RANKING_BOARD_RECT.x - 4 &&
      clickX <= RANKING_BOARD_RECT.x + RANKING_BOARD_RECT.w + 4 &&
      clickY >= RANKING_BOARD_RECT.y - 4 &&
      clickY <= RANKING_BOARD_RECT.y + RANKING_BOARD_RECT.h + 4
    ) {
      setSelectedNpc(null);
      setShowRankingBoard(true);
      return;
    }

    const clicked = ARENA_NPCS.find(
      (n) => clickX >= n.x && clickX <= n.x + n.w && clickY >= n.y && clickY <= n.y + n.h
    );
    if (clicked) {
      setShowRankingBoard(false);
      setSelectedNpc(clicked);
      setDialogueReply(null);
    }
  };

  const handleCanvasContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (stateRef.current.mode === 'fighting') {
      e.preventDefault();
    }
  };

  const handlePlaceBet = (corner: 'red' | 'blue') => {
    if (betCorner) {
      onNotify('Você já tem uma aposta ativa nesta luta!');
      return;
    }
    if (money < betAmount) {
      onNotify(`Créditos insuficientes para apostar Cr$ ${betAmount}.`);
      return;
    }
    onUpdateMoney(-betAmount);
    setBetCorner(corner);
    playCoinChime();
    onNotify(
      `Aposta de Cr$ ${betAmount} registrada no ${corner === 'red' ? 'Canto Vermelho (Trovão)' : 'Canto Azul (Valquíria)'}!`
    );
  };

  const handleEnterRing = () => {
    if (!canFightToday) {
      setDialogueReply(`Você já lutou hoje no Dia ${day}, rapaz! Descanse e volte amanhã (Dia ${day + 1}) para negociarmos sua próxima luta.`);
      onNotify(`Sem vaga no card hoje: você já lutou no Dia ${day}. Volte amanhã!`);
      return;
    }
    if (stamina < 25) {
      setDialogueReply('Você está sem fôlego pra subir no ringue agora! Passa no Bar do Tião pra tomar um malte ou descanse antes.');
      onNotify('Você está exausto demais para subir no ringue! Descanse ou tome um malte no bar.');
      return;
    }
    playDoorEnter();
    getDailyArenaRecord(day).playerFought = true;
    setLastFoughtDay(day);
    onUpdateStamina(Math.max(10, stamina - 20));
    setSelectedNpc(null);
    setShowRankingBoard(false);
    startNextBout('fighting');
    onNotify('Luta negociada com Seu Joaquim! Mouse 1: Atacar (combo) · Mouse 2: Defender · A/D: Mover.');
  };

  const handleSelectChoice = (choice: { label: string; reply: string; gainTrust?: number }) => {
    setDialogueReply(choice.reply);
    if (selectedNpc && choice.gainTrust) {
      const added = choice.gainTrust;
      setNpcTrust((prev) => ({
        ...prev,
        [selectedNpc.id]: (prev[selectedNpc.id] || selectedNpc.trust) + added,
      }));
    }
  };

  return (
    <div className="um-train-fixed-scene">
      <div className="um-train-viewport">
        <canvas
          ref={canvasRef}
          className="um-train-main-canvas"
          onMouseMove={handleCanvasMouseMove}
          onMouseDown={handleCanvasMouseDown}
          onContextMenu={handleCanvasContextMenu}
          style={{
            cursor: mode === 'fighting' ? 'crosshair' : hoveredNpcId || hoveredBoard ? 'pointer' : 'default',
          }}
        />

        {/* Minimal Floating Exit / Back-to-Crowd Pill (Zero bottom navbar clutter) */}
        <div
          style={{
            position: 'absolute',
            right: 14,
            bottom: 12,
            display: 'flex',
            gap: 8,
            zIndex: 18,
          }}
        >
          {mode === 'fighting' && (
            <button
              type="button"
              className="um-train-action-btn um-train-btn-amber"
              style={{ padding: '5px 10px', fontSize: 11, opacity: 0.9 }}
              onClick={() => {
                fightersRef.current.isHoldingBlock = false;
                setMode('spectating');
              }}
            >
              <Eye size={13} />
              <span>PLATEIA [F]</span>
            </button>
          )}
          <button
            type="button"
            className="um-train-action-btn um-train-btn-disembark"
            style={{ padding: '5px 10px', fontSize: 11, opacity: 0.88 }}
            onClick={onClose}
          >
            <X size={13} />
            <span>SAIR [ESC]</span>
          </button>
        </div>

        {/* OFFICIAL TOP 12 FIGHTERS RANKING MODAL (Opened by clicking the wall board!) */}
        {showRankingBoard && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(8, 6, 14, 0.78)',
              zIndex: 30,
              padding: 16,
            }}
            onClick={() => setShowRankingBoard(false)}
          >
            <div
              style={{
                width: 'min(640px, 95%)',
                maxHeight: '88%',
                overflowY: 'auto',
                background: '#14101d',
                border: '2px solid #E29A3C',
                boxShadow: '0 16px 44px rgba(0,0,0,0.9)',
                padding: '16px 20px',
                fontFamily: '"JetBrains Mono", monospace',
                color: '#FEF3C7',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid #3a2e45',
                  paddingBottom: 10,
                  marginBottom: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: 10, color: '#E29A3C', letterSpacing: 1.4, fontWeight: 700 }}>
                    ARENA UNDERMARKET · SETOR N-3 · QUADRO OFICIAL
                  </div>
                  <div style={{ fontFamily: '"Pixelify Sans", monospace', fontSize: 22, fontWeight: 700, color: '#FEF3C7' }}>
                    RANKING DOS 12 LUTADORES
                  </div>
                </div>
                <button
                  type="button"
                  className="um-train-dialogue-close"
                  onClick={() => setShowRankingBoard(false)}
                  title="Fechar Ranking"
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {ARENA_RANKINGS.map((rf) => {
                  const isChamp = rf.isChampion;
                  const isPlayer = rf.isChallengerSlot;
                  return (
                    <div
                      key={rf.rank}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '44px 1.6fr 52px 1.1fr 0.9fr 74px',
                        alignItems: 'center',
                        gap: 8,
                        padding: isChamp ? '9px 10px' : '6px 10px',
                        background: isChamp
                          ? 'linear-gradient(90deg, rgba(245, 158, 11, 0.22), rgba(180, 83, 9, 0.08))'
                          : isPlayer
                          ? 'rgba(80, 200, 194, 0.12)'
                          : 'rgba(28, 23, 39, 0.72)',
                        border: isChamp
                          ? '1px solid #F59E0B'
                          : isPlayer
                          ? '1px solid #50C8C2'
                          : '1px solid #2b2338',
                        fontSize: 11,
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 800,
                          color: isChamp ? '#F59E0B' : rf.rank <= 3 ? '#E29A3C' : isPlayer ? '#50C8C2' : '#94a3b8',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        {isChamp && <Trophy size={13} />}
                        #{rf.rank}
                      </span>
                      <span style={{ fontWeight: isChamp || isPlayer ? 700 : 500, color: isChamp ? '#FEF3C7' : isPlayer ? '#50C8C2' : '#e2e8f0' }}>
                        {isPlayer ? `${playerName} (Você)` : rf.name}
                        {isChamp && (
                          <span style={{ marginLeft: 8, fontSize: 9, color: '#F59E0B', fontWeight: 800 }}>
                            ★ CAMPEÃO ATUAL
                          </span>
                        )}
                      </span>
                      <span style={{ color: '#94a3b8', fontSize: 10 }}>{rf.district}</span>
                      <span style={{ color: '#cbd5e1', fontSize: 10 }}>
                        {isPlayer ? `${playerWins}V-0D` : rf.record}
                      </span>
                      <span style={{ color: '#94a3b8', fontSize: 10 }}>{rf.style}</span>
                      <span style={{ color: '#E29A3C', fontWeight: 700, textAlign: 'right' }}>Cr$ {rf.purse}</span>
                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop: 10, fontSize: 10, color: '#94a3b8', textAlign: 'center' }}>
                Para negociar uma luta e subir no ranking, converse com o Seu Joaquim na plateia.
              </div>
            </div>
          </div>
        )}

        {fightResult && boutPhase === 'post_fight' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(8, 6, 14, 0.72)',
              zIndex: 25,
              padding: 16,
            }}
          >
            <div
              style={{
                width: 'min(520px, 94%)',
                background: '#15111f',
                border: '2px solid #E29A3C',
                boxShadow: '0 14px 40px rgba(0,0,0,0.85)',
                padding: '16px 20px',
                fontFamily: '"JetBrains Mono", monospace',
                color: '#FEF3C7',
              }}
            >
              <div style={{ textAlign: 'center', borderBottom: '1px solid #3a2e45', paddingBottom: 10, marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: '#E29A3C', letterSpacing: 1.5, fontWeight: 700 }}>
                  PLACAR OFICIAL · LUTA Nº {fightResult.boutNumber} · SETOR N-3
                </div>
                <div
                  style={{
                    fontFamily: '"Pixelify Sans", monospace',
                    fontSize: 24,
                    fontWeight: 700,
                    color:
                      fightResult.winner === 'red'
                        ? '#FCA5A5'
                        : fightResult.winner === 'blue'
                        ? '#93C5FD'
                        : '#FEF3C7',
                    marginTop: 4,
                  }}
                >
                  {fightResult.winner === 'draw'
                    ? 'EMPATE TÉCNICO'
                    : `VITÓRIA DE ${fightResult.winnerName.toUpperCase()}`}
                </div>
                <div style={{ fontSize: 11, color: '#50C8C2', marginTop: 2, fontWeight: 700 }}>
                  {fightResult.method}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto 1fr',
                  gap: '6px 12px',
                  fontSize: 12,
                  alignItems: 'center',
                }}
              >
                <div style={{ fontWeight: 700, color: '#FCA5A5' }}>{fightResult.leftName}</div>
                <div style={{ fontSize: 10, color: '#94a3b8', textAlign: 'center' }}>CRITÉRIO</div>
                <div style={{ fontWeight: 700, color: '#93C5FD', textAlign: 'right' }}>{fightResult.rightName}</div>

                <div>{fightResult.leftHits}</div>
                <div style={{ fontSize: 10, color: '#cbd5e1', textAlign: 'center' }}>GOLPES ACERTADOS</div>
                <div style={{ textAlign: 'right' }}>{fightResult.rightHits}</div>

                <div>{fightResult.leftBlocks}</div>
                <div style={{ fontSize: 10, color: '#cbd5e1', textAlign: 'center' }}>DEFESAS BEM-SUCEDIDAS</div>
                <div style={{ textAlign: 'right' }}>{fightResult.rightBlocks}</div>

                <div>{fightResult.leftHp}%</div>
                <div style={{ fontSize: 10, color: '#cbd5e1', textAlign: 'center' }}>VIDA RESTANTE</div>
                <div style={{ textAlign: 'right' }}>{fightResult.rightHp}%</div>

                <div style={{ color: '#E29A3C' }}>{fightResult.judge1Left} pts</div>
                <div style={{ fontSize: 10, color: '#94a3b8', textAlign: 'center' }}>JUIZ SIQUEIRA</div>
                <div style={{ color: '#E29A3C', textAlign: 'right' }}>{fightResult.judge1Right} pts</div>

                <div style={{ color: '#E29A3C' }}>{fightResult.judge2Left} pts</div>
                <div style={{ fontSize: 10, color: '#94a3b8', textAlign: 'center' }}>JUIZ ADEMAR</div>
                <div style={{ color: '#E29A3C', textAlign: 'right' }}>{fightResult.judge2Right} pts</div>

                <div
                  style={{
                    borderTop: '1px solid #3a2e45',
                    paddingTop: 6,
                    fontSize: 15,
                    fontWeight: 800,
                    color: '#FCA5A5',
                  }}
                >
                  {fightResult.totalLeft} PTS
                </div>
                <div
                  style={{
                    borderTop: '1px solid #3a2e45',
                    paddingTop: 6,
                    fontSize: 10,
                    color: '#E29A3C',
                    textAlign: 'center',
                    fontWeight: 700,
                  }}
                >
                  TOTAL DOS JUÍZES
                </div>
                <div
                  style={{
                    borderTop: '1px solid #3a2e45',
                    paddingTop: 6,
                    fontSize: 15,
                    fontWeight: 800,
                    color: '#93C5FD',
                    textAlign: 'right',
                  }}
                >
                  {fightResult.totalRight} PTS
                </div>
              </div>

              {fightResult.payoutNote && (
                <div
                  style={{
                    marginTop: 12,
                    padding: '6px 10px',
                    background: 'rgba(226, 154, 60, 0.14)',
                    border: '1px solid #E29A3C',
                    fontSize: 11,
                    textAlign: 'center',
                    color: '#FEF3C7',
                    fontWeight: 700,
                  }}
                >
                  {fightResult.payoutNote}
                </div>
              )}

              <div
                style={{
                  marginTop: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 11, color: '#94a3b8' }}>
                  {boutsCompletedToday >= DAILY_BOUT_LIMIT
                    ? `Card do Dia ${day} encerrado (${DAILY_BOUT_LIMIT}/${DAILY_BOUT_LIMIT}) · Fechando em ${Math.max(1, Math.ceil(phaseTicks * 0.65))}s...`
                    : `Intervalo · Luta ${boutsCompletedToday + 1}/${DAILY_BOUT_LIMIT} em ${Math.max(1, Math.ceil(phaseTicks * 0.65))}s...`}
                </span>
                <button
                  type="button"
                  className="um-train-action-btn um-train-btn-amber"
                  onClick={() => startNextBout('spectating')}
                >
                  <Swords size={13} />
                  <span>
                    {boutsCompletedToday >= DAILY_BOUT_LIMIT
                      ? 'ENCERRAR CARD DO DIA'
                      : 'PRÓXIMA LUTA AGORA'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {showRumor && (
          <div className="um-train-rumor-pill">
            <Sparkles size={14} className="text-amber" />
            <span className="um-train-rumor-txt">"{ARENA_RUMORS[rumorIndex]}"</span>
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

      {/* BOTTOM-DOCKED INDUSTRIAL DIALOGUE DRAWER */}
      {selectedNpc && (
        <div className="um-train-dialogue-drawer">
          <div className="um-train-dialogue-inner">
            <div className="um-train-rivet um-rivet-tl" />
            <div className="um-train-rivet um-rivet-tr" />
            <div className="um-train-rivet um-rivet-bl" />
            <div className="um-train-rivet um-rivet-br" />

            <div className="um-train-dialogue-content">
              <div className="um-train-dialogue-portrait-wrap">
                <PixelDialoguePortrait
                  name={selectedNpc.name}
                  archetype={selectedNpc.archetype}
                  coatColor={selectedNpc.coatColor}
                  skinColor={selectedNpc.skinColor}
                  size={84}
                />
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
                  <span className="um-train-choices-kicker">Ações & Respostas:</span>
                  <div className="um-train-choices-grid">
                    {selectedNpc.id === 'velho_joaquim' && mode === 'spectating' && (
                      <>
                        <button
                          type="button"
                          className="um-train-choice-btn"
                          style={{
                            borderColor: canFightToday ? '#E29A3C' : '#475569',
                            color: canFightToday ? '#FEF3C7' : '#94a3b8',
                          }}
                          onClick={handleEnterRing}
                        >
                          <Swords size={14} />
                          <span>
                            {canFightToday
                              ? `Negociar Luta Hoje (Dia ${day} · Bolsa Cr$ 110)`
                              : `Card Encerrado Hoje (Próxima vaga: Dia ${day + 1})`}
                          </span>
                        </button>
                        {!cardClosedToday && (
                          <>
                            <button
                              type="button"
                              className="um-train-choice-btn"
                              style={{ borderColor: '#DC2626', color: '#FCA5A5' }}
                              disabled={Boolean(betCorner)}
                              onClick={() => {
                                handlePlaceBet('red');
                                setDialogueReply(
                                  `Anotado na caderneta! Cr$ ${betAmount} no Trovão (Canto Vermelho). Se ele levar, te pago Cr$ ${betAmount * 2} na hora!`
                                );
                              }}
                            >
                              <Coins size={14} />
                              <span>
                                {betCorner === 'red'
                                  ? `Apostado no Trovão (Cr$ ${betAmount})`
                                  : `Apostar Cr$ ${betAmount} no Trovão (Vermelho)`}
                              </span>
                            </button>
                            <button
                              type="button"
                              className="um-train-choice-btn"
                              style={{ borderColor: '#3B82F6', color: '#93C5FD' }}
                              disabled={Boolean(betCorner)}
                              onClick={() => {
                                handlePlaceBet('blue');
                                setDialogueReply(
                                  `Fechado! Cr$ ${betAmount} na Valquíria (Canto Azul). Fica de olho no ringue que ela vem com tudo!`
                                );
                              }}
                            >
                              <Coins size={14} />
                              <span>
                                {betCorner === 'blue'
                                  ? `Apostado na Valquíria (Cr$ ${betAmount})`
                                  : `Apostar Cr$ ${betAmount} na Valquíria (Azul)`}
                              </span>
                            </button>
                          </>
                        )}
                      </>
                    )}

                    {selectedNpc.id === 'barman_tiao' && (
                      <button
                        type="button"
                        className="um-train-choice-btn"
                        style={{ borderColor: '#E29A3C', color: '#FEF3C7' }}
                        onClick={handleBuyBarDrink}
                      >
                        <Coins size={14} />
                        <span>Pedir Malte Filtrado (Cr$ 15 · +25 Fôlego)</span>
                      </button>
                    )}

                    {selectedNpc.dialogueChoices.map((choice, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="um-train-choice-btn"
                        onClick={() => handleSelectChoice(choice)}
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
