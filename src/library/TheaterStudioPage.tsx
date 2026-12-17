import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clapperboard,
  DoorOpen,
  Film,
  Lightbulb,
  MessageSquare,
  Music,
  Sparkles,
  Theater,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  drawUnifiedCharacter,
  type CharacterPose,
  type UnifiedCharacterProfile,
} from '../engine/unifiedCharacter';
import { LIBRARY_CHARACTERS } from './libraryCatalog';
import {
  isTheaterAudioMuted,
  playApplauseSfx,
  playCurtainSfx,
  setTheaterAudioMuted,
  startTheaterMusic,
  stopTheaterMusic,
  type TheaterShowId,
} from './theaterAudio';

type RoomViewId = 'foyer' | 'teatro' | 'opera' | 'cine16mm';

interface RoomMetaDef {
  id: RoomViewId;
  keyHint: string;
  label: string;
  signText: string;
  subtitle: string;
  imgSrc: string;
  musicId?: TheaterShowId;
  doorX: number;
  signPos: { x: number; y: number; w: number; h: number; color: string };
}

interface FoyerNpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  scale: number;
  facing: 1 | -1;
  profile: UnifiedCharacterProfile;
  greeting: string;
  options: Array<{ q: string; a: string }>;
}

interface ReactionBubble {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingNote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  glyph: string;
  color: string;
  life: number;
}

const VIEW_W = 960;
const VIEW_H = 540;
const SCENE_IMG_H = 556; // 1344x756 nessa altura => 988px de largura (14px de folga para pan lateral sem bordas)

const FOYER_DOOR_META: Record<'teatro' | 'opera' | 'cine16mm', RoomMetaDef> = {
  teatro: {
    id: 'teatro',
    keyHint: '1',
    label: 'Sala de Teatro',
    signText: 'TEATRO',
    subtitle: 'Peça "Crônicas do Subsolo" · Cenário artesanal e tochas cênicas',
    imgSrc: '/sprites/interiores/centro_cultural/sala_teatro.jpg',
    musicId: 'peca',
    doorX: 252,
    signPos: { x: 252, y: 229, w: 96, h: 19, color: '#fde68a' },
  },
  opera: {
    id: 'opera',
    keyHint: '2',
    label: 'Sala de Ópera',
    signText: 'ÓPERA',
    subtitle: 'Orquestra da Baixa · Maestro, cordas, tímpanos e metais ao vivo',
    imgSrc: '/sprites/interiores/centro_cultural/sala_opera.jpg',
    musicId: 'orquestra',
    doorX: 480,
    signPos: { x: 480, y: 214, w: 112, h: 20, color: '#fbbf24' },
  },
  cine16mm: {
    id: 'cine16mm',
    keyHint: '3',
    label: 'Cine 16mm',
    signText: 'CINE 16MM',
    subtitle: 'Sessão de Memória · Rolos pré-colapso com projetor de carvão',
    imgSrc: '/sprites/interiores/centro_cultural/sala_cine16mm.jpg',
    musicId: 'cinema16mm',
    doorX: 710,
    signPos: { x: 710, y: 229, w: 98, h: 19, color: '#67e8f9' },
  },
};

const FOYER_IMG_SRC = '/sprites/interiores/centro_cultural/patio_foyer.jpg';

function getProfile(id: string, fallback: UnifiedCharacterProfile): UnifiedCharacterProfile {
  return LIBRARY_CHARACTERS.find((c) => c.id === id)?.profile ?? fallback;
}

const FOYER_NPCS: FoyerNpcDef[] = [
  {
    id: 'helena_bilheteria',
    name: 'Dona Helena',
    role: 'Bilheteria do Pátio',
    x: 156,
    y: 462,
    scale: 2.38,
    facing: 1,
    profile: getProfile('d04_helena', {
      skinColor: '#d9a47e',
      coatColor: '#6b2737',
      pantsColor: '#1f2937',
      bootColor: '#18181b',
      accentColor: '#fbbf24',
      hairColor: '#451a03',
      hairStyle: 'bun',
    }),
    greeting:
      'Bem-vindo ao Centro Cultural da Baixa! Entre pela porta do Teatro, da Ópera ou do Cine 16mm quando quiser.',
    options: [
      {
        q: 'Como funciona a programação das 3 salas?',
        a: 'O Pátio distribui o público entre a Sala de Teatro à esquerda, o Grande Auditório da Ópera no centro e o Cine 16mm da Clara à direita.',
      },
      {
        q: 'Meu avô Carvalho frequentava este pátio?',
        a: 'Sim! Ele sempre parava para tomar um café ali no balcão da direita antes de assistir à Orquestra às sextas.',
      },
    ],
  },
  {
    id: 'clara_projecionista',
    name: 'Clara',
    role: 'Projecionista 16mm',
    x: 618,
    y: 462,
    scale: 2.38,
    facing: -1,
    profile: getProfile('client_clara', {
      skinColor: '#e5b899',
      coatColor: '#3b4d63',
      pantsColor: '#1e293b',
      bootColor: '#27272a',
      accentColor: '#c084fc',
      hairColor: '#3f2a1d',
      hairStyle: 'long',
      glasses: true,
    }),
    greeting:
      'Acabei de alinhar o rolo de 16mm lá dentro. Se entrar na porta à direita, vai ver o farol da antiga costa rodando na tela.',
    options: [
      {
        q: 'Como os rolos sobreviveram ao colapso?',
        a: 'Estavam lacrados em caixas de zinco num cofre do D05. Com grafite reciclado e lentes polidas, mantemos o projetor vivo sem céu aberto.',
      },
      {
        q: 'Qual o melhor lugar para assistir?',
        a: 'Você pode caminhar pelo corredor vermelho entre as poltronas ou apertar [S] para sentar e observar o palco com o pessoal!',
      },
    ],
  },
  {
    id: 'augusto_veterano',
    name: 'Seu Augusto',
    role: 'Veterano & Crítico D04',
    x: 808,
    y: 462,
    scale: 2.38,
    facing: -1,
    profile: getProfile('client_valter', {
      skinColor: '#dfb08a',
      coatColor: '#5c3c24',
      pantsColor: '#292524',
      bootColor: '#1c1917',
      accentColor: '#eab308',
      hairColor: '#94a3b8',
      hairStyle: 'short',
      beard: 'beard',
      glasses: true,
    }),
    greeting:
      'Um cafezinho quente no pátio antes da cortina subir faz maravilhas. Só escolher a sala e entrar!',
    options: [
      {
        q: 'Por que os três auditórios são tão parecidos?',
        a: 'Aproveitaram a antiga galeria abobadada do Distrito 04! Mudando apenas o cenário do palco e a luz, cada sessão vira um mundo novo.',
      },
      {
        q: 'Vale a pena ver a peça no Teatro?',
        a: 'Vale demais — os atores penduram até uma lua de papelão por corda pra lembrar as noites da superfície!',
      },
    ],
  },
];

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const TheaterStudioPage: React.FC = () => {
  const [room, setRoom] = useState<RoomViewId>('foyer');
  const [curtainsTargetOpen, setCurtainsTargetOpen] = useState<boolean>(true);
  const [houseLightsDim, setHouseLightsDim] = useState<boolean>(true);
  const [isSeated, setIsSeated] = useState<boolean>(false);
  const [audioOn, setAudioOn] = useState<boolean>(() => !isTheaterAudioMuted());
  const [playerId, setPlayerId] = useState<string>('protagonista_padrao');
  const [selectedNpc, setSelectedNpc] = useState<FoyerNpcDef | null>(null);
  const [dialogueAnswer, setDialogueAnswer] = useState<string | null>(null);
  const [hoveredNpcId, setHoveredNpcId] = useState<string | null>(null);
  const [hoveredDoorId, setHoveredDoorId] = useState<'teatro' | 'opera' | 'cine16mm' | null>(null);
  const [nearDoorId, setNearDoorId] = useState<'teatro' | 'opera' | 'cine16mm' | null>(null);
  const [hudNotice, setHudNotice] = useState<string>(
    'Pátio Interno: ande até uma porta [A/D] e aperte [E] (ou clique nos botões acima) para entrar.',
  );
  const [, setImgTick] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const npcHitboxesRef = useRef<Array<{ npc: FoyerNpcDef; sx: number; sy: number }>>([]);
  const lastDoorRef = useRef<'teatro' | 'opera' | 'cine16mm'>('opera');

  const simRef = useRef({
    timeSec: 0,
    playerX: 480,
    facing: 1 as 1 | -1,
    pose: 'front_idle' as CharacterPose,
    walkAccum: 0,
    curtainOpen: 1,
    applauseTimer: 0,
    noteTimer: 0,
    fadeAlpha: 0,
    dramaSpeechIdx: 0,
    dramaSpeechTimer: 0,
    bubbles: [] as ReactionBubble[],
    notes: [] as FloatingNote[],
  });

  // Pré-carrega as 4 imagens 1344x756
  useEffect(() => {
    const sources = [
      FOYER_IMG_SRC,
      FOYER_DOOR_META.teatro.imgSrc,
      FOYER_DOOR_META.opera.imgSrc,
      FOYER_DOOR_META.cine16mm.imgSrc,
    ];
    for (const src of sources) {
      if (!imagesRef.current[src]) {
        const img = new Image();
        img.onload = () => setImgTick((t) => t + 1);
        img.src = src;
        imagesRef.current[src] = img;
      }
    }
  }, []);

  const playerPreset = useMemo(
    () => LIBRARY_CHARACTERS.find((c) => c.id === playerId) ?? LIBRARY_CHARACTERS[0],
    [playerId],
  );

  const snapRef = useRef({
    room,
    curtainsTargetOpen,
    houseLightsDim,
    isSeated,
    playerPreset,
    hoveredNpcId,
    selectedNpcId: selectedNpc?.id ?? null,
    hoveredDoorId,
  });
  snapRef.current = {
    room,
    curtainsTargetOpen,
    houseLightsDim,
    isSeated,
    playerPreset,
    hoveredNpcId,
    selectedNpcId: selectedNpc?.id ?? null,
    hoveredDoorId,
  };

  // Música procedural apenas dentro das salas de apresentação
  useEffect(() => {
    setTheaterAudioMuted(!audioOn);
    if (audioOn && room !== 'foyer') {
      const musicId = FOYER_DOOR_META[room].musicId ?? 'orquestra';
      startTheaterMusic(musicId);
    } else {
      stopTheaterMusic();
    }
    return () => {
      stopTheaterMusic();
    };
  }, [audioOn, room]);

  const enterRoom = useCallback((next: RoomViewId) => {
    const sim = simRef.current;
    sim.fadeAlpha = 1;
    sim.notes = [];
    sim.bubbles = [];
    setSelectedNpc(null);
    setDialogueAnswer(null);
    setHoveredNpcId(null);
    setIsSeated(false);

    if (next === 'foyer') {
      sim.playerX = FOYER_DOOR_META[lastDoorRef.current].doorX;
      sim.pose = 'front_idle';
      setRoom('foyer');
      setHudNotice('De volta ao Pátio Interno. Escolha outra sala ou converse com a equipe.');
    } else {
      lastDoorRef.current = next;
      sim.playerX = 480;
      sim.pose = 'back_idle';
      sim.curtainOpen = 1;
      setCurtainsTargetOpen(true);
      setRoom(next);
      playCurtainSfx();
      const meta = FOYER_DOOR_META[next];
      setHudNotice(`${meta.label}: ${meta.subtitle} · [S] sentar · [E] aplaudir · [Esc] sair`);
    }
  }, []);

  const triggerApplause = useCallback(() => {
    if (snapRef.current.room === 'foyer') return;
    const sim = simRef.current;
    sim.applauseTimer = 2.4;
    playApplauseSfx();
    const cheers = ['BRAVO!', 'LINDO!', 'BIS!', 'INCRÍVEL!'];
    for (let i = 0; i < 4; i++) {
      sim.bubbles.push({
        x: 210 + i * 180 + (Math.random() - 0.5) * 35,
        y: 365 + (Math.random() - 0.5) * 16,
        vy: -24 - Math.random() * 14,
        text: cheers[i % cheers.length],
        color: i % 2 === 0 ? '#fde68a' : '#fda4af',
        life: 1.5,
        maxLife: 1.5,
      });
    }
    setHudNotice('Auditório aplaudindo em pé!');
  }, []);

  const toggleCurtains = useCallback(() => {
    if (snapRef.current.room === 'foyer') return;
    setCurtainsTargetOpen((prev) => {
      const next = !prev;
      playCurtainSfx();
      setHudNotice(next ? 'Cortinas abertas para o palco.' : 'Cortinas fechadas para o intervalo.');
      return next;
    });
  }, []);

  // Controles de teclado
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      keysRef.current[e.code] = true;
      if (e.repeat) return;

      const curRoom = snapRef.current.room;

      if (e.code === 'Digit0' || (curRoom !== 'foyer' && (e.code === 'Escape' || e.code === 'KeyQ'))) {
        if (curRoom !== 'foyer') enterRoom('foyer');
        return;
      }
      if (e.code === 'Digit1') {
        enterRoom('teatro');
        return;
      }
      if (e.code === 'Digit2') {
        enterRoom('opera');
        return;
      }
      if (e.code === 'Digit3') {
        enterRoom('cine16mm');
        return;
      }

      if (e.code === 'KeyE') {
        if (curRoom === 'foyer') {
          const px = simRef.current.playerX;
          const door = (['teatro', 'opera', 'cine16mm'] as const).find(
            (id) => Math.abs(px - FOYER_DOOR_META[id].doorX) <= 62,
          );
          if (door) enterRoom(door);
        } else {
          const px = simRef.current.playerX;
          if (!snapRef.current.isSeated && (px <= 115 || px >= 845)) {
            enterRoom('foyer');
          } else {
            triggerApplause();
          }
        }
      } else if (curRoom !== 'foyer') {
        if (e.code === 'KeyC') toggleCurtains();
        else if (e.code === 'KeyL') {
          setHouseLightsDim((v) => !v);
        } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
          setIsSeated((v) => {
            const next = !v;
            setHudNotice(next ? 'Sentado na plateia olhando para o palco.' : 'De pé no corredor vermelho.');
            return next;
          });
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [enterRoom, toggleCurtains, triggerApplause]);

  // Loop principal 60fps
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let nearDoorTick = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const snap = snapRef.current;
      const sim = simRef.current;
      sim.timeSec += dt;
      if (sim.fadeAlpha > 0) sim.fadeAlpha = Math.max(0, sim.fadeAlpha - dt * 3.2);
      if (sim.applauseTimer > 0) sim.applauseTimer = Math.max(0, sim.applauseTimer - dt);

      const k = keysRef.current;
      let move = 0;
      if (k.KeyA || k.ArrowLeft) move -= 1;
      if (k.KeyD || k.ArrowRight) move += 1;

      if (snap.room !== 'foyer' && snap.isSeated) {
        // Sentado olhando DE COSTAS para o palco!
        sim.pose = 'back_idle';
        sim.walkAccum += dt * 2;
      } else if (move !== 0) {
        const running = Boolean(k.ShiftLeft || k.ShiftRight);
        const speed = running ? 225 : 138;
        const minX = snap.room === 'foyer' ? 115 : 88;
        const maxX = snap.room === 'foyer' ? 845 : 872;
        sim.playerX = clamp(sim.playerX + move * speed * dt, minX, maxX);
        sim.facing = move > 0 ? 1 : -1;
        sim.pose = running ? 'side_run' : 'side_walk';
        sim.walkAccum += dt * (running ? 11 : 7);
      } else {
        // IMPORTANTE: nos auditórios, parado olha DE COSTAS ('back_idle') para assistir ao palco!
        sim.pose = snap.room === 'foyer' ? 'front_idle' : 'back_idle';
        sim.walkAccum += dt * 2.4;
      }

      // Detecta proximidade com portas no Pátio
      nearDoorTick += dt;
      if (nearDoorTick >= 0.08) {
        nearDoorTick = 0;
        if (snap.room === 'foyer') {
          const near = (['teatro', 'opera', 'cine16mm'] as const).find(
            (id) => Math.abs(sim.playerX - FOYER_DOOR_META[id].doorX) <= 62,
          );
          setNearDoorId(near ?? null);
        } else {
          setNearDoorId(null);
        }
      }

      const targetCurtain = snap.curtainsTargetOpen ? 1 : 0;
      sim.curtainOpen += (targetCurtain - sim.curtainOpen) * Math.min(1, dt * 4.5);

      if (snap.room === 'opera' && sim.curtainOpen > 0.35) {
        sim.noteTimer -= dt;
        if (sim.noteTimer <= 0) {
          sim.noteTimer = 0.58;
          sim.notes.push({
            x: 330 + Math.random() * 300,
            y: 270 - Math.random() * 20,
            vx: (Math.random() - 0.5) * 16,
            vy: -22 - Math.random() * 12,
            glyph: Math.random() > 0.45 ? '♪' : '♫',
            color: Math.random() > 0.5 ? '#fde68a' : '#fca5a5',
            life: 1.7,
          });
        }
      }

      sim.dramaSpeechTimer -= dt;
      if (sim.dramaSpeechTimer <= 0) {
        sim.dramaSpeechTimer = 3.2;
        sim.dramaSpeechIdx = (sim.dramaSpeechIdx + 1) % 3;
      }

      sim.notes = sim.notes.filter((n) => {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        n.life -= dt;
        return n.life > 0;
      });
      sim.bubbles = sim.bubbles.filter((b) => {
        b.y += b.vy * dt;
        b.vy *= 0.96;
        b.life -= dt;
        return b.life > 0;
      });

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.imageSmoothingEnabled = false;
        const camNorm = (sim.playerX - VIEW_W / 2) / 380; // -1..+1
        const bgShift = -camNorm * 12; // parallax suave sem vazar bordas
        const fgShift = -camNorm * 18;

        if (snap.room === 'foyer') {
          drawFoyerRoom(ctx, {
            img: imagesRef.current[FOYER_IMG_SRC],
            timeSec: sim.timeSec,
            bgShift,
            fgShift,
            playerX: sim.playerX,
            playerPose: sim.pose,
            playerFacing: sim.facing,
            playerFrame: Math.floor(sim.walkAccum),
            playerProfile: snap.playerPreset.profile,
            hoveredNpcId: snap.hoveredNpcId,
            selectedNpcId: snap.selectedNpcId,
            hoveredDoorId: snap.hoveredDoorId,
            hitboxesOut: npcHitboxesRef.current,
          });
        } else {
          const meta = FOYER_DOOR_META[snap.room];
          drawAuditoriumRoom(ctx, {
            room: snap.room,
            img: imagesRef.current[meta.imgSrc],
            timeSec: sim.timeSec,
            bgShift,
            fgShift,
            curtainOpen: sim.curtainOpen,
            houseLightsDim: snap.houseLightsDim,
            isSeated: snap.isSeated,
            dramaSpeechIdx: sim.dramaSpeechIdx,
            notes: sim.notes,
            bubbles: sim.bubbles,
            playerX: sim.playerX,
            playerPose: sim.pose,
            playerFacing: sim.facing,
            playerFrame: Math.floor(sim.walkAccum),
            playerProfile: snap.playerPreset.profile,
          });
          npcHitboxesRef.current.length = 0;
        }

        if (sim.fadeAlpha > 0.01) {
          ctx.fillStyle = `rgba(6, 8, 13, ${sim.fadeAlpha})`;
          ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const mapPointer = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((e.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  const findNpcAt = (px: number, py: number): FoyerNpcDef | null => {
    for (const item of npcHitboxesRef.current) {
      if (Math.abs(px - item.sx) <= 28 && py >= item.sy - 110 && py <= item.sy + 10) {
        return item.npc;
      }
    }
    return null;
  };

  const findDoorAt = (px: number, py: number): 'teatro' | 'opera' | 'cine16mm' | null => {
    if (room !== 'foyer' || py < 200 || py > 430) return null;
    const camNorm = (simRef.current.playerX - VIEW_W / 2) / 380;
    const bgShift = -camNorm * 12;
    for (const id of ['teatro', 'opera', 'cine16mm'] as const) {
      if (Math.abs(px - (FOYER_DOOR_META[id].doorX + bgShift)) <= 62) {
        return id;
      }
    }
    return null;
  };

  return (
    <section className="lib-panel th-page">
      {/* Navegação entre Pátio Interno e as 3 Salas */}
      <div className="th-top-bar">
        <div className="th-shows-strip">
          <button
            type="button"
            className={`lib-btn ${room === 'foyer' ? 'is-primary' : ''}`}
            onClick={() => enterRoom('foyer')}
          >
            {room !== 'foyer' && <ArrowLeft size={14} />}
            <DoorOpen size={14} />
            <span>Pátio Interno (Foyer) [0]</span>
          </button>

          {(['teatro', 'opera', 'cine16mm'] as const).map((id) => {
            const meta = FOYER_DOOR_META[id];
            const active = room === id;
            return (
              <button
                key={id}
                type="button"
                className={`lib-btn ${active ? 'is-primary' : ''}`}
                onClick={() => enterRoom(id)}
                title={meta.subtitle}
              >
                {id === 'teatro' && <Theater size={14} />}
                {id === 'opera' && <Music size={14} />}
                {id === 'cine16mm' && <Film size={14} />}
                <span>
                  [{meta.keyHint}] {meta.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="th-auditorium-actions">
          {room !== 'foyer' && (
            <>
              <button type="button" className="lib-btn is-primary" onClick={triggerApplause}>
                <Sparkles size={14} /> <span>Aplaudir [E]</span>
              </button>
              <button type="button" className="lib-btn" onClick={toggleCurtains}>
                <Clapperboard size={14} />{' '}
                <span>{curtainsTargetOpen ? 'Fechar Cortinas [C]' : 'Abrir Cortinas [C]'}</span>
              </button>
              <button
                type="button"
                className={`lib-btn ${houseLightsDim ? '' : 'is-active'}`}
                onClick={() => setHouseLightsDim((v) => !v)}
              >
                <Lightbulb size={14} />{' '}
                <span>{houseLightsDim ? 'Luz: Sessão [L]' : 'Luz: Intervalo [L]'}</span>
              </button>
              <button
                type="button"
                className={`lib-btn ${isSeated ? 'is-active' : ''}`}
                onClick={() => setIsSeated((v) => !v)}
              >
                <span>{isSeated ? 'Levantar [S]' : 'Sentar na Plateia [S]'}</span>
              </button>
            </>
          )}

          {room === 'foyer' && nearDoorId && (
            <button
              type="button"
              className="lib-btn is-primary"
              onClick={() => enterRoom(nearDoorId)}
            >
              <DoorOpen size={14} />{' '}
              <span>Entrar: {FOYER_DOOR_META[nearDoorId].label} [E]</span>
            </button>
          )}

          <button
            type="button"
            className={`lib-btn ${audioOn ? 'is-primary' : ''}`}
            onClick={() => setAudioOn((v) => !v)}
          >
            {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{audioOn ? 'Música: ON' : 'Música: OFF'}</span>
          </button>
        </div>
      </div>

      {/* Faixa de Status fora da arte */}
      <div className="sb-status-bar">
        <span className="lib-badge amber">
          {room === 'foyer' ? 'CENTRO CULTURAL D04 · PÁTIO' : FOYER_DOOR_META[room].label.toUpperCase()}
        </span>
        <span className="combat-hud-event">{hudNotice}</span>
      </div>

      {/* Palco Canvas 960x540 (Proporção 16:9 exata sem achatar) */}
      <div className="pg-stage-wrap">
        <canvas
          ref={canvasRef}
          width={VIEW_W}
          height={VIEW_H}
          className="sb-canvas"
          style={{
            aspectRatio: `${VIEW_W} / ${VIEW_H}`,
            cursor: hoveredNpcId || hoveredDoorId ? 'pointer' : 'default',
          }}
          onMouseMove={(e) => {
            const p = mapPointer(e);
            const hitNpc = findNpcAt(p.x, p.y);
            setHoveredNpcId(hitNpc?.id ?? null);
            setHoveredDoorId(hitNpc ? null : findDoorAt(p.x, p.y));
          }}
          onMouseLeave={() => {
            setHoveredNpcId(null);
            setHoveredDoorId(null);
          }}
          onClick={(e) => {
            const p = mapPointer(e);
            const hitNpc = findNpcAt(p.x, p.y);
            if (hitNpc) {
              setSelectedNpc(hitNpc);
              setDialogueAnswer(null);
              return;
            }
            const hitDoor = findDoorAt(p.x, p.y);
            if (hitDoor) {
              enterRoom(hitDoor);
            }
          }}
        />
      </div>

      {/* Seletor de Personagem & Diálogo dos NPCs do Pátio */}
      <div className="th-bottom-row">
        <label className="sb-inline-field">
          <span>Personagem Controlado:</span>
          <select
            className="lib-select"
            value={playerId}
            onChange={(e) => setPlayerId(e.target.value)}
          >
            {LIBRARY_CHARACTERS.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.name} ({ch.roleLabel})
              </option>
            ))}
          </select>
        </label>

        {room === 'foyer' ? (
          <div className="th-npc-pills">
            <span style={{ fontSize: 12, color: 'var(--lib-muted)' }}>Conversar no Pátio:</span>
            {FOYER_NPCS.map((npc) => (
              <button
                key={npc.id}
                type="button"
                className={`lib-btn ${selectedNpc?.id === npc.id ? 'is-primary' : ''}`}
                onClick={() => {
                  setSelectedNpc(npc);
                  setDialogueAnswer(null);
                }}
              >
                <MessageSquare size={13} /> <span>{npc.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="th-npc-pills">
            <span style={{ fontSize: 12, color: 'var(--lib-muted)' }}>
              Dica: Parado ou sentado, o personagem fica de costas assistindo ao palco.
            </span>
          </div>
        )}
      </div>

      {selectedNpc && room === 'foyer' && (
        <div className="th-dialogue-card">
          <div className="th-dialogue-head">
            <div>
              <strong>{selectedNpc.name}</strong>{' '}
              <span className="lib-badge muted">{selectedNpc.role}</span>
            </div>
            <button
              type="button"
              className="lib-btn"
              onClick={() => {
                setSelectedNpc(null);
                setDialogueAnswer(null);
              }}
            >
              <X size={14} /> <span>Fechar</span>
            </button>
          </div>
          <p className="th-dialogue-speech">"{dialogueAnswer ?? selectedNpc.greeting}"</p>
          <div className="th-dialogue-choices">
            {selectedNpc.options.map((opt) => (
              <button
                key={opt.q}
                type="button"
                className="lib-btn"
                onClick={() => setDialogueAnswer(opt.a)}
              >
                {opt.q}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

// ============================================================
// DESENHO PROPORCIONAL DAS CENAS APROVADAS + CAMADAS DINÂMICAS
// ============================================================

function drawProportionalBackdrop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  bgShift: number,
): void {
  if (!img || !img.complete || img.naturalWidth <= 0) {
    ctx.fillStyle = '#0e131d';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    return;
  }
  const drawW = Math.round(SCENE_IMG_H * (img.naturalWidth / img.naturalHeight));
  const baseX = Math.round((VIEW_W - drawW) / 2 + bgShift);
  const baseY = Math.round((VIEW_H - SCENE_IMG_H) / 2);
  ctx.drawImage(img, baseX, baseY, drawW, SCENE_IMG_H);
}

function drawFoyerRoom(
  ctx: CanvasRenderingContext2D,
  st: {
    img: HTMLImageElement | undefined;
    timeSec: number;
    bgShift: number;
    fgShift: number;
    playerX: number;
    playerPose: CharacterPose;
    playerFacing: 1 | -1;
    playerFrame: number;
    playerProfile: UnifiedCharacterProfile;
    hoveredNpcId: string | null;
    selectedNpcId: string | null;
    hoveredDoorId: 'teatro' | 'opera' | 'cine16mm' | null;
    hitboxesOut: Array<{ npc: FoyerNpcDef; sx: number; sy: number }>;
  },
): void {
  drawProportionalBackdrop(ctx, st.img, st.bgShift);

  // Brilho suave nos pendentes + vapor sutil na caneca do café
  for (const bx of [181, 342, 606, 879]) {
    const gx = Math.round(bx + st.bgShift);
    const pulse = 0.08 + Math.sin(st.timeSec * 2.4 + bx) * 0.025;
    const rad = ctx.createRadialGradient(gx, 188, 2, gx, 188, 64);
    rad.addColorStop(0, `rgba(253, 224, 138, ${pulse})`);
    rad.addColorStop(1, 'rgba(253, 224, 138, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(gx - 64, 124, 128, 128);
  }

  // Letreiros dinâmicos em código dentro das 3 placas vazias acima das portas
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const id of ['teatro', 'opera', 'cine16mm'] as const) {
    const meta = FOYER_DOOR_META[id];
    const sx = Math.round(meta.signPos.x + st.bgShift);
    const sy = meta.signPos.y;
    const isNear = Math.abs(st.playerX - meta.doorX) <= 62 || st.hoveredDoorId === id;

    if (isNear) {
      ctx.save();
      ctx.strokeStyle = meta.signPos.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - meta.signPos.w / 2 - 2, sy - meta.signPos.h / 2 - 2, meta.signPos.w + 4, meta.signPos.h + 4);
      ctx.restore();
    }

    ctx.font = 'bold 12px "Pixelify Sans", ui-monospace, monospace';
    ctx.fillStyle = isNear ? '#ffffff' : meta.signPos.color;
    ctx.fillText(meta.signText, sx, sy);

    if (isNear) {
      const hint = `[E] ENTRAR · ${meta.signText}`;
      ctx.font = 'bold 11px ui-monospace, monospace';
      const tw = Math.ceil(ctx.measureText(hint).width) + 14;
      ctx.fillStyle = 'rgba(10, 12, 18, 0.9)';
      ctx.fillRect(sx - tw / 2, 260, tw, 20);
      ctx.strokeStyle = meta.signPos.color;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx - tw / 2, 260, tw, 20);
      ctx.fillStyle = meta.signPos.color;
      ctx.fillText(hint, sx, 270);
    }
  }
  ctx.textBaseline = 'alphabetic';

  // NPCs clicáveis no Pátio
  st.hitboxesOut.length = 0;
  for (const npc of FOYER_NPCS) {
    const drawX = Math.round(npc.x + st.fgShift * 0.5);
    const drawY = npc.y;
    st.hitboxesOut.push({ npc, sx: drawX, sy: drawY });
    const isHover = st.hoveredNpcId === npc.id || st.selectedNpcId === npc.id;

    if (isHover) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(drawX, drawY + 2, 24, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawUnifiedCharacter(ctx, npc.profile, {
      x: drawX,
      footY: drawY,
      scale: npc.scale,
      pose: 'front_idle',
      facing: npc.facing,
      frameIndex: Math.floor(st.timeSec * 3),
      shadow: true,
    });

    if (isHover) {
      const label = `${npc.name} · ${npc.role}`;
      ctx.font = 'bold 11px ui-monospace, monospace';
      const tw = Math.ceil(ctx.measureText(label).width) + 12;
      ctx.fillStyle = 'rgba(10, 12, 18, 0.9)';
      ctx.fillRect(drawX - tw / 2, drawY - 122, tw, 18);
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText(label, drawX, drawY - 109);
    }
  }

  // Protagonista caminhando no tapete bordô do Pátio
  drawUnifiedCharacter(ctx, st.playerProfile, {
    x: Math.round(st.playerX + st.fgShift * 0.5),
    footY: 474,
    scale: 2.52,
    pose: st.playerPose,
    facing: st.playerFacing,
    frameIndex: st.playerFrame,
    shadow: true,
  });
}

function drawAuditoriumRoom(
  ctx: CanvasRenderingContext2D,
  st: {
    room: 'teatro' | 'opera' | 'cine16mm';
    img: HTMLImageElement | undefined;
    timeSec: number;
    bgShift: number;
    fgShift: number;
    curtainOpen: number;
    houseLightsDim: boolean;
    isSeated: boolean;
    dramaSpeechIdx: number;
    notes: FloatingNote[];
    bubbles: ReactionBubble[];
    playerX: number;
    playerPose: CharacterPose;
    playerFacing: 1 | -1;
    playerFrame: number;
    playerProfile: UnifiedCharacterProfile;
  },
): void {
  drawProportionalBackdrop(ctx, st.img, st.bgShift);

  // Efeitos vivos específicos sobre o palco recuado de cada sala
  if (st.room === 'opera') {
    for (const n of st.notes) {
      ctx.save();
      ctx.globalAlpha = clamp(n.life / 1.7, 0, 1);
      ctx.fillStyle = n.color;
      ctx.font = 'bold 15px ui-monospace, monospace';
      ctx.fillText(n.glyph, Math.round(n.x + st.bgShift), Math.round(n.y));
      ctx.restore();
    }
  } else if (st.room === 'teatro') {
    // Cintilação quente nas tochas laterais do palco + falas dos atores
    for (const tx of [332, 628]) {
      const fx = Math.round(tx + st.bgShift);
      const rad = ctx.createRadialGradient(fx, 250, 2, fx, 250, 42);
      const alpha = 0.2 + Math.sin(st.timeSec * 14 + tx) * 0.06;
      rad.addColorStop(0, `rgba(251, 146, 60, ${alpha})`);
      rad.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(fx - 42, 208, 84, 84);
    }
    if (st.curtainOpen > 0.6) {
      const lines = [
        { x: 446, text: '"Dizem que lá em cima o mar ainda brilha..."' },
        { x: 520, text: '"Mas é aqui embaixo que guardamos a coragem!"' },
        { x: 446, text: '"Sob as estrelas pintadas, Nova Liberdade resiste."' },
      ];
      const cur = lines[st.dramaSpeechIdx % lines.length];
      ctx.font = 'bold 10.5px ui-monospace, monospace';
      const tw = Math.ceil(ctx.measureText(cur.text).width) + 12;
      const lx = Math.round(cur.x + st.bgShift);
      ctx.fillStyle = 'rgba(12, 14, 22, 0.85)';
      ctx.fillRect(lx - tw / 2, 188, tw, 17);
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText(cur.text, lx, 200);
    }
  } else if (st.room === 'cine16mm') {
    // Tremulação sutil e riscos verticais estritamente dentro da tela 16mm
    const scX = Math.round(355 + st.bgShift);
    const scY = 175;
    const scW = 250;
    const scH = 132;
    ctx.save();
    ctx.beginPath();
    ctx.rect(scX, scY, scW, scH);
    ctx.clip();
    if (Math.sin(st.timeSec * 23) > 0.35) {
      const rx = scX + ((Math.floor(st.timeSec * 79) * 37) % scW);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(rx, scY, 1, scH);
    }
    ctx.fillStyle = `rgba(186, 230, 253, ${0.04 + Math.sin(st.timeSec * 19) * 0.025})`;
    ctx.fillRect(scX, scY, scW, scH);
    ctx.restore();
  }

  // Cortinas extras animadas quando o usuário fecha/abre manualmente com [C]
  if (st.curtainOpen < 0.99) {
    const coverW = Math.round((1 - clamp(st.curtainOpen, 0, 1)) * 204);
    const leftX = Math.round(276 + st.bgShift);
    const rightEnd = Math.round(684 + st.bgShift);
    const topY = 148;
    const h = 198;
    for (const [cx, cw] of [
      [leftX, coverW],
      [rightEnd - coverW, coverW],
    ]) {
      ctx.fillStyle = '#8b1e2d';
      ctx.fillRect(cx, topY, cw, h);
      for (let fx = cx + 4; fx < cx + cw - 4; fx += 16) {
        ctx.fillStyle = '#691421';
        ctx.fillRect(fx, topY, 6, h);
        ctx.fillStyle = '#b42c3c';
        ctx.fillRect(fx + 6, topY, 6, h);
      }
    }
  }

  // Modo Intervalo (acende luz suave no auditório) vs Espetáculo
  if (!st.houseLightsDim) {
    ctx.fillStyle = 'rgba(253, 224, 138, 0.11)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  // Protagonista no corredor vermelho ou sentado na fileira — SEMPRE olhando DE COSTAS para o palco!
  const charScreenX = Math.round(st.playerX + st.fgShift * 0.5);
  const charFootY = st.isSeated ? 426 : 454;
  const charScale = st.isSeated ? 1.82 : 2.02;

  drawUnifiedCharacter(ctx, st.playerProfile, {
    x: charScreenX,
    footY: charFootY,
    scale: charScale,
    pose: st.isSeated ? 'back_idle' : st.playerPose,
    facing: st.playerFacing,
    frameIndex: st.playerFrame,
    shadow: !st.isSeated,
  });

  // Quando sentado, desenha o topo da poltrona em frente à parte inferior para encaixar no assento
  if (st.isSeated) {
    ctx.fillStyle = '#6b1929';
    ctx.fillRect(charScreenX - 15, charFootY - 12, 30, 14);
    ctx.fillStyle = '#8c2338';
    ctx.fillRect(charScreenX - 13, charFootY - 10, 26, 4);
  }

  // Aviso discreto de saída nas bordas do corredor
  if (!st.isSeated && (st.playerX <= 122 || st.playerX >= 838)) {
    const label = '[E] SAIR P/ PÁTIO';
    ctx.font = 'bold 11px ui-monospace, monospace';
    const tw = Math.ceil(ctx.measureText(label).width) + 12;
    const lx = clamp(charScreenX, tw / 2 + 8, VIEW_W - tw / 2 - 8);
    ctx.fillStyle = 'rgba(10, 12, 18, 0.9)';
    ctx.fillRect(lx - tw / 2, charFootY - 110, tw, 18);
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx, charFootY - 97);
  }

  // Balões de aplauso
  for (const b of st.bubbles) {
    ctx.save();
    ctx.globalAlpha = clamp((b.life / b.maxLife) * 1.4, 0, 1);
    ctx.font = 'bold 12px ui-monospace, monospace';
    ctx.textAlign = 'center';
    const w = Math.ceil(ctx.measureText(b.text).width) + 12;
    ctx.fillStyle = 'rgba(10, 12, 18, 0.86)';
    ctx.fillRect(b.x - w / 2, b.y - 14, w, 18);
    ctx.fillStyle = b.color;
    ctx.fillText(b.text, b.x, b.y);
    ctx.restore();
  }
}
