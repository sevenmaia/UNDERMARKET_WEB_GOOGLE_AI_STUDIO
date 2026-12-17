import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  DoorOpen,
  Eye,
  Hand,
  Home,
  Layers,
  RefreshCw,
  Shield,
  Tv,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { drawUnifiedCharacter, type CharacterPose } from '../engine/unifiedCharacter';
import { playGunSfx, playHitImpactSfx, setCombatAudioMuted } from './combatAudio';
import { LIBRARY_CHARACTERS } from './libraryCatalog';

type RoomId = 'apto12_sala' | 'apto12_quarto' | 'apto12_sala_rpg16' | 'apto12_quarto_rpg16' | 'deposito_tatico';
type InteriorMode = 'exploracao' | 'combate';
type ParallaxPreset = 'plano' | 'sutil_25d' | 'profundo_25d';

interface CoverBox {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

type DoorPortal = {
  x: number;
  y: number;
  label: string;
} & (
  | { targetRoom: RoomId; targetSpawn: { x: number; y: number }; exitHash?: never }
  | { exitHash: string; targetRoom?: never; targetSpawn?: never }
);

interface RoomDef {
  id: RoomId;
  name: string;
  shortName: string;
  imageSrc: string;
  defaultMode: InteriorMode;
  floorBounds: { minX: number; maxX: number; minY: number; maxY: number };
  spawn: { x: number; y: number };
  covers: CoverBox[];
  tvSpot?: { x: number; y: number };
  doors: DoorPortal[];
  enemySpawns: Array<{ x: number; y: number; name: string; profileIdx: number; hp: number }>;
  lightPools: Array<{ x: number; y: number; r: number; color: string }>;
}

const ROOM_LOGICAL_W = 800;
const ROOM_LOGICAL_H = 600;
// Personagem 24×44 ampliado para casar com portas e móveis dos interiores 16-bit.
const CHAR_SCALE = 2.2;

const ROOMS: Record<RoomId, RoomDef> = {
  apto12_sala_rpg16: {
    id: 'apto12_sala_rpg16', name: 'Apto 12 · Sala & Oficina (pixel 16-bit)', shortName: 'Sala Pixel 16-bit',
    imageSrc: '/sprites/interiores/apto12_sala_rpg16.jpg?v=4', defaultMode: 'exploracao',
    floorBounds: { minX: 112, maxX: 688, minY: 244, maxY: 494 }, spawn: { x: 336, y: 424 },
    covers: [
      { id: 'sofa', label: 'Sofá', x: 100, y: 285, w: 78, h: 133 },
      { id: 'tv_rack', label: 'Rack da TV CRT', x: 225, y: 217, w: 87, h: 60 },
      { id: 'estante', label: 'Estante de Rádios', x: 314, y: 188, w: 102, h: 89 },
      { id: 'bancada', label: 'Bancada de Reparo', x: 462, y: 282, w: 195, h: 100 },
    ],
    tvSpot: { x: 270, y: 294 },
    doors: [
      { x: 130, y: 266, label: '[E] IR PARA O QUARTO', targetRoom: 'apto12_quarto_rpg16', targetSpawn: { x: 190, y: 352 } },
      { x: 316, y: 480, label: '[E] SAIR DO APTO 12', exitHash: '/interiores/salas-independentes' },
    ],
    enemySpawns: [],
    lightPools: [{ x: 270, y: 232, r: 88, color: 'rgba(103, 232, 249, 0.09)' }],
  },
  apto12_quarto_rpg16: {
    id: 'apto12_quarto_rpg16', name: 'Apto 12 · Quarto & Arquivo (pixel 16-bit)', shortName: 'Quarto Pixel 16-bit',
    imageSrc: '/sprites/interiores/apto12_quarto_rpg16.jpg?v=2', defaultMode: 'exploracao',
    floorBounds: { minX: 136, maxX: 666, minY: 290, maxY: 514 }, spawn: { x: 190, y: 352 },
    covers: [
      { id: 'armario', label: 'Armário de Aço', x: 184, y: 206, w: 84, h: 89 },
      { id: 'arquivo_aco', label: 'Arquivo de Aço', x: 270, y: 224, w: 124, h: 78 },
      { id: 'cama', label: 'Cama', x: 546, y: 224, w: 112, h: 184 },
      { id: 'mesa_radio', label: 'Mesa do Rádio', x: 395, y: 236, w: 105, h: 87 },
    ],
    doors: [{ x: 160, y: 352, label: '[E] VOLTAR PARA A SALA', targetRoom: 'apto12_sala_rpg16', targetSpawn: { x: 205, y: 300 } }],
    enemySpawns: [],
    lightPools: [{ x: 518, y: 274, r: 90, color: 'rgba(253, 224, 138, 0.10)' }],
  },
  apto12_sala: {
    id: 'apto12_sala',
    name: 'Apto 12 · Sala & Oficina (16-bit)',
    shortName: 'Sala Apto 12',
    imageSrc: '/sprites/interiores/apto12_sala_independente.jpg?v=2',
    defaultMode: 'exploracao',
    floorBounds: { minX: 126, maxX: 676, minY: 256, maxY: 472 },
    spawn: { x: 304, y: 428 },
    covers: [
      { id: 'sofa', label: 'Sofá', x: 120, y: 276, w: 68, h: 176 },
      { id: 'tv_rack', label: 'Rack da TV CRT', x: 238, y: 230, w: 78, h: 42 },
      { id: 'estante', label: 'Estante de Rádios', x: 326, y: 230, w: 74, h: 42 },
      { id: 'bancada', label: 'Bancada de Reparo', x: 456, y: 288, w: 158, h: 80 },
    ],
    tvSpot: { x: 277, y: 284 },
    doors: [
      {
        x: 304,
        y: 468,
        label: '[E] IR PARA O QUARTO',
        targetRoom: 'apto12_quarto',
        targetSpawn: { x: 196, y: 344 },
      },
    ],
    enemySpawns: [
      { x: 616, y: 288, name: 'Saqueador "Beto"', profileIdx: 2, hp: 95 },
      { x: 604, y: 438, name: 'Batedor "Rato"', profileIdx: 5, hp: 85 },
    ],
    lightPools: [
      { x: 277, y: 244, r: 95, color: 'rgba(103, 232, 249, 0.10)' },
      { x: 304, y: 468, r: 95, color: 'rgba(253, 224, 138, 0.10)' },
    ],
  },
  apto12_quarto: {
    id: 'apto12_quarto',
    name: 'Apto 12 · Quarto & Arquivo (16-bit)',
    shortName: 'Quarto Apto 12',
    imageSrc: '/sprites/interiores/apto12_quarto_independente.jpg?v=2',
    defaultMode: 'exploracao',
    floorBounds: { minX: 148, maxX: 654, minY: 278, maxY: 506 },
    spawn: { x: 196, y: 344 },
    covers: [
      { id: 'armario', label: 'Armário de Aço', x: 180, y: 248, w: 84, h: 48 },
      { id: 'bau', label: 'Baú & Caixas', x: 270, y: 248, w: 144, h: 48 },
      { id: 'cama', label: 'Cama', x: 550, y: 256, w: 112, h: 150 },
      { id: 'mesa_radio', label: 'Mesa do Rádio', x: 266, y: 428, w: 132, h: 80 },
    ],
    doors: [
      {
        x: 156,
        y: 344,
        label: '[E] VOLTAR PARA A SALA',
        targetRoom: 'apto12_sala',
        targetSpawn: { x: 304, y: 430 },
      },
    ],
    enemySpawns: [
      { x: 486, y: 344, name: 'Invasor do Bloco', profileIdx: 4, hp: 90 },
      { x: 520, y: 468, name: 'Vigía do D05', profileIdx: 8, hp: 100 },
    ],
    lightPools: [{ x: 520, y: 244, r: 105, color: 'rgba(253, 224, 138, 0.12)' }],
  },
  deposito_tatico: {
    id: 'deposito_tatico',
    name: 'Depósito Subterrâneo · Sala Tática (16-bit)',
    shortName: 'Depósito Tático',
    imageSrc: '/sprites/interiores/sala_tatica_deposito_independente.jpg?v=2',
    defaultMode: 'combate',
    floorBounds: { minX: 126, maxX: 676, minY: 214, maxY: 486 },
    spawn: { x: 400, y: 458 },
    covers: [
      { id: 'gerador', label: 'Gerador Central', x: 344, y: 294, w: 112, h: 74 },
      { id: 'cx_l', label: 'Caixotes & Tambores Oeste', x: 244, y: 306, w: 76, h: 108 },
      { id: 'cx_r', label: 'Caixotes & Tambor Leste', x: 480, y: 268, w: 78, h: 88 },
      { id: 'bar_l', label: 'Barreira Oeste', x: 124, y: 312, w: 74, h: 48 },
      { id: 'bar_r', label: 'Barreira Leste', x: 602, y: 312, w: 74, h: 48 },
    ],
    doors: [
      {
        x: 400,
        y: 482,
        label: '[E] VOLTAR AO APTO 12',
        targetRoom: 'apto12_sala',
        targetSpawn: { x: 304, y: 428 },
      },
    ],
    enemySpawns: [
      { x: 220, y: 256, name: 'Saqueador "Beto"', profileIdx: 2, hp: 100 },
      { x: 584, y: 256, name: 'Batedor "Rato"', profileIdx: 5, hp: 90 },
      { x: 616, y: 424, name: 'Vigía do D05', profileIdx: 8, hp: 110 },
    ],
    lightPools: [
      { x: 400, y: 180, r: 115, color: 'rgba(103, 232, 249, 0.10)' },
      { x: 260, y: 145, r: 90, color: 'rgba(253, 224, 138, 0.09)' },
      { x: 540, y: 145, r: 90, color: 'rgba(253, 224, 138, 0.09)' },
    ],
  },
};

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fromPlayer: boolean;
  life: number;
  damage: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface EnemyNpc {
  id: string;
  name: string;
  profileIdx: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  pose: CharacterPose;
  aiState: 'seek_cover' | 'in_cover' | 'peeking' | 'surrendered' | 'pacified' | 'down';
  stateTimer: number;
  fireCooldown: number;
  coverTarget: { x: number; y: number; coverId: string } | null;
  callout: string | null;
  calloutTimer: number;
  hitFlash: number;
  walkPhase: number;
}

interface TvChannel {
  id: string;
  code: string;
  name: string;
  anchor: string;
  accent: string;
  bulletins: string[];
}

const TV_CHANNELS: TvChannel[] = [
  {
    id: 'ch1',
    code: 'CH 01',
    name: 'Boletim Nova Liberdade',
    anchor: 'Helena Vasconcelos · Redação D04',
    accent: '#50C8C2',
    bulletins: [
      'Boa noite, Nova Liberdade. Equipes de manutenção confirmaram oscilações de energia no corredor leste do Distrito 05 após atividade anômala próxima aos dutos selados.',
      'A associação de moradores do Bloco B-04 informa que o abastecimento de água filtrada foi normalizado. O Cinema da Baixa exibe hoje a película restaurada "Horizonte de Verão".',
      'Comerciantes do Distrito 03 relatam aumento na procura por rádios transceptores de longo alcance e válvulas pré-colapso em bom estado.',
    ],
  },
  {
    id: 'ch2',
    code: 'CH 02',
    name: 'Cotação do Subsolo D03',
    anchor: 'Painel Econômico · Mercado Central',
    accent: '#E29A3C',
    bulletins: [
      'ALTA DO DIA: Relógios mecânicos e peças de bronze sobem +22% na banca do Ferro-Velho e no Box 07.',
      'ESTÁVEL: Suprimentos agrícolas da Estufa Hidropônica do D04 mantêm preço médio de Cr$ 14 por lote.',
      'OPORTUNIDADE: Colecionadores do Distrito 02 pagam prêmio por notebooks militares calibrados acima de Nv. 2.',
    ],
  },
  {
    id: 'ch3',
    code: 'CH 03',
    name: 'Alerta da Guarda & Túneis',
    anchor: 'Central de Segurança · Setor N-3',
    accent: '#ef4444',
    bulletins: [
      'ATENÇÃO MORADORES: Saqueadores foram avistados tentando arrombar depósitos no limite entre o D03 e o D05. Em caso de invasão, busque cobertura imediata.',
      'DIRETRIZ DE RENDIÇÃO: Invasores feridos frequentemente largam as armas ao perderem vantagem tática. Indivíduos rendidos podem ser interrogados pela Guarda.',
      'Toque de recolher parcial nos túneis de carga após as 23h00. Utilize apenas o Metrô Linha 01 ou o Elevador Principal.',
    ],
  },
];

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

function pointInRect(px: number, py: number, r: CoverBox): boolean {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: CoverBox,
): boolean {
  const steps = Math.max(4, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 14));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (pointInRect(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r)) return true;
  }
  return false;
}

function spawnEnemiesForRoom(room: RoomDef): EnemyNpc[] {
  return room.enemySpawns.map((sp, i) => ({
    id: `${room.id}_en_${i}`,
    name: sp.name,
    profileIdx: Math.min(sp.profileIdx, LIBRARY_CHARACTERS.length - 1),
    x: sp.x,
    y: sp.y,
    hp: sp.hp,
    maxHp: sp.hp,
    facing: -1,
    pose: 'side_idle',
    aiState: 'seek_cover',
    stateTimer: 0.35 + i * 0.25,
    fireCooldown: 1.2 + i * 0.45,
    coverTarget: null,
    callout: i === 0 ? 'Contato! Pega cobertura!' : null,
    calloutTimer: i === 0 ? 2.2 : 0,
    hitFlash: 0,
    walkPhase: 0,
  }));
}

export const InteriorStudioLabPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [roomId, setRoomId] = useState<RoomId>('apto12_sala_rpg16');
  const [mode, setMode] = useState<InteriorMode>('exploracao');
  const [parallaxPreset, setParallaxPreset] = useState<ParallaxPreset>('sutil_25d');
  const [showHitboxes, setShowHitboxes] = useState(false);
  const [muted, setMuted] = useState(false);

  const [tvOpen, setTvOpen] = useState(false);
  const [tvChannelIdx, setTvChannelIdx] = useState(0);
  const [tvBulletinIdx, setTvBulletinIdx] = useState(0);
  const [tvTypedChars, setTvTypedChars] = useState(0);

  const [hudState, setHudState] = useState({
    hp: 100,
    maxHp: 100,
    ammo: 8,
    maxAmmo: 8,
    reloading: false,
    inCover: false,
    nearTv: false,
    nearSurrenderedName: null as string | null,
    enemiesActive: 0,
    enemiesSurrendered: 0,
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const playerProfile = useMemo(() => LIBRARY_CHARACTERS[0]?.profile, []);

  const roomIdRef = useRef<RoomId>(roomId);
  const modeRef = useRef<InteriorMode>(mode);
  const parallaxRef = useRef<ParallaxPreset>(parallaxPreset);
  const showHitboxesRef = useRef<boolean>(showHitboxes);
  const tvOpenRef = useRef<boolean>(tvOpen);

  useEffect(() => {
    roomIdRef.current = roomId;
  }, [roomId]);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    parallaxRef.current = parallaxPreset;
  }, [parallaxPreset]);
  useEffect(() => {
    showHitboxesRef.current = showHitboxes;
  }, [showHitboxes]);
  useEffect(() => {
    tvOpenRef.current = tvOpen;
  }, [tvOpen]);

  const playerRef = useRef({
    x: ROOMS.apto12_sala_rpg16.spawn.x,
    y: ROOMS.apto12_sala_rpg16.spawn.y,
    hp: 100,
    maxHp: 100,
    ammo: 8,
    maxAmmo: 8,
    reloadTimer: 0,
    fireCooldown: 0,
    facing: 1 as 1 | -1,
    pose: 'front_idle' as CharacterPose,
    walkPhase: 0,
    crouchingCover: false,
    nearCoverId: null as string | null,
    hitFlash: 0,
  });

  const keysRef = useRef({ w: false, a: false, s: false, d: false, cover: false });
  const mouseRef = useRef({ roomX: 400, roomY: 320, screenX: 400, screenY: 320, down: false });
  const viewTransformRef = useRef({ offsetX: 0, offsetY: 0, scale: 1 });
  const shakeRef = useRef(0);
  const enemiesRef = useRef<EnemyNpc[]>(spawnEnemiesForRoom(ROOMS.apto12_sala_rpg16));
  const bulletsRef = useRef<Bullet[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatersRef = useRef<FloatingText[]>([]);

  const showToast = useCallback((msg: string) => setToastMsg(msg), []);
  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const switchRoom = useCallback(
    (nextId: RoomId, customSpawn?: { x: number; y: number }, forcedMode?: InteriorMode) => {
      const target = ROOMS[nextId];
      const nextMode = forcedMode ?? target.defaultMode;
      setRoomId(nextId);
      setMode(nextMode);
      setTvOpen(false);
      roomIdRef.current = nextId;
      modeRef.current = nextMode;
      playerRef.current.x = customSpawn?.x ?? target.spawn.x;
      playerRef.current.y = customSpawn?.y ?? target.spawn.y;
      playerRef.current.hp = 100;
      playerRef.current.ammo = 8;
      playerRef.current.reloadTimer = 0;
      bulletsRef.current = [];
      particlesRef.current = [];
      floatersRef.current = [];
      enemiesRef.current = spawnEnemiesForRoom(target);
      showToast(`Entrou em: ${target.name}`);
    },
    [showToast],
  );

  const activeChannel = TV_CHANNELS[tvChannelIdx];
  const activeBulletin = activeChannel.bulletins[tvBulletinIdx % activeChannel.bulletins.length];
  useEffect(() => {
    if (!tvOpen) return;
    setTvTypedChars(0);
    const id = window.setInterval(() => {
      setTvTypedChars((c) => {
        if (c >= activeBulletin.length) {
          window.clearInterval(id);
          return c;
        }
        return c + 2;
      });
    }, 22);
    return () => window.clearInterval(id);
  }, [tvOpen, tvChannelIdx, tvBulletinIdx, activeBulletin]);

  const resetCombatWave = useCallback(() => {
    const room = ROOMS[roomIdRef.current];
    playerRef.current.hp = 100;
    playerRef.current.ammo = 8;
    playerRef.current.reloadTimer = 0;
    playerRef.current.x = room.spawn.x;
    playerRef.current.y = room.spawn.y;
    enemiesRef.current = spawnEnemiesForRoom(room);
    bulletsRef.current = [];
    particlesRef.current = [];
    floatersRef.current = [];
    showToast('Onda reiniciada! Mouse 1 atira · [Espaço / Mouse 2] Cover · [E] Aceitar Rendição.');
  }, [showToast]);

  const handleToggleMode = (nextMode: InteriorMode) => {
    setMode(nextMode);
    modeRef.current = nextMode;
    if (nextMode === 'combate') {
      setTvOpen(false);
      resetCombatWave();
    } else {
      bulletsRef.current = [];
      showToast('Modo Exploração ativo: ande pela sala e interaja com portas ou a TV CRT.');
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setCombatAudioMuted(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();

      if (e.key === 'Escape' && tvOpenRef.current) {
        setTvOpen(false);
        return;
      }
      if (tvOpenRef.current) return;

      if (k === 'w' || e.key === 'ArrowUp') keysRef.current.w = true;
      if (k === 's' || e.key === 'ArrowDown') keysRef.current.s = true;
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.a = true;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.d = true;
      if (e.key === ' ' || e.key === 'Shift') {
        if (e.key === ' ') e.preventDefault();
        keysRef.current.cover = true;
      }

      if (k === 'r' && modeRef.current === 'combate') {
        const pl = playerRef.current;
        if (pl.ammo < pl.maxAmmo && pl.reloadTimer <= 0) {
          pl.reloadTimer = 1.05;
          floatersRef.current.push({
            x: pl.x,
            y: pl.y - 78,
            text: 'RECARREGANDO...',
            color: '#fde68a',
            life: 0.9,
            maxLife: 0.9,
          });
        }
      }

      if (k === 'e') {
        const pl = playerRef.current;
        const room = ROOMS[roomIdRef.current];

        if (modeRef.current === 'combate') {
          const surr = enemiesRef.current.find(
            (en) => en.aiState === 'surrendered' && Math.hypot(en.x - pl.x, en.y - pl.y) < 78,
          );
          if (surr) {
            surr.aiState = 'pacified';
            surr.callout = 'Certo! Eu conto tudo sobre o D05!';
            surr.calloutTimer = 3.0;
            floatersRef.current.push({
              x: surr.x,
              y: surr.y - 88,
              text: 'RENDIÇÃO ACEITA · +INFO',
              color: '#4ade80',
              life: 1.5,
              maxLife: 1.5,
            });
            showToast(`${surr.name} se rendeu e foi imobilizado!`);
            return;
          }
        }

        if (room.tvSpot && Math.hypot(pl.x - room.tvSpot.x, pl.y - room.tvSpot.y) < 74) {
          setTvOpen(true);
          return;
        }

        const nearDoor = room.doors.find((d) => Math.hypot(pl.x - d.x, pl.y - d.y) < 62);
        if (nearDoor?.exitHash) {
          window.location.hash = nearDoor.exitHash;
        } else if (nearDoor?.targetRoom) {
          switchRoom(nearDoor.targetRoom, nearDoor.targetSpawn);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') keysRef.current.w = false;
      if (k === 's' || e.key === 'ArrowDown') keysRef.current.s = false;
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.a = false;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.d = false;
      if (e.key === ' ' || e.key === 'Shift') keysRef.current.cover = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [showToast, switchRoom]);

  // Main 60fps Canvas Loop rendering the Approved 16-bit Pixel-Art Rooms
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const roomImgs: Record<RoomId, HTMLImageElement> = {
      apto12_sala: new Image(),
      apto12_quarto: new Image(),
      apto12_sala_rpg16: new Image(),
      apto12_quarto_rpg16: new Image(),
      deposito_tatico: new Image(),
    };
    (Object.keys(ROOMS) as RoomId[]).forEach((id) => {
      roomImgs[id].src = ROOMS[id].imageSrc;
    });

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let hudSyncTimer = 0;

    const pRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const canStandAt = (nx: number, ny: number, room: RoomDef): boolean => {
      const b = room.floorBounds;
      if (nx < b.minX || nx > b.maxX || ny < b.minY || ny > b.maxY) return false;
      const hw = 15;
      const hh = 9;
      for (const cov of room.covers) {
        if (rectsOverlap(nx - hw, ny - hh, hw * 2, hh * 2, cov.x, cov.y, cov.w, cov.h)) {
          return false;
        }
      }
      return true;
    };

    const findNearestCoverSpot = (
      npcX: number,
      npcY: number,
      threatX: number,
      threatY: number,
      room: RoomDef,
    ): { x: number; y: number; coverId: string } | null => {
      let best: { x: number; y: number; coverId: string; score: number } | null = null;
      for (const cov of room.covers) {
        const cx = cov.x + cov.w / 2;
        const cy = cov.y + cov.h / 2;
        const candidates = [
          { x: cx, y: cov.y - 16 },
          { x: cx, y: cov.y + cov.h + 18 },
          { x: cov.x - 18, y: cy },
          { x: cov.x + cov.w + 18, y: cy },
        ];
        for (const pt of candidates) {
          if (!canStandAt(pt.x, pt.y, room)) continue;
          const blocksThreat = segmentIntersectsRect(pt.x, pt.y, threatX, threatY, cov);
          const distToNpc = Math.hypot(pt.x - npcX, pt.y - npcY);
          const distToThreat = Math.hypot(pt.x - threatX, pt.y - threatY);
          const score = (blocksThreat ? 320 : 0) - distToNpc * 0.8 + Math.min(200, distToThreat) * 0.4;
          if (!best || score > best.score) {
            best = { x: pt.x, y: pt.y, coverId: cov.id, score };
          }
        }
      }
      return best ? { x: best.x, y: best.y, coverId: best.coverId } : null;
    };

    const spawnSparks = (x: number, y: number, color: string, count = 6) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 45 + Math.random() * 110;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color,
          size: 3,
          life: 0.2 + Math.random() * 0.2,
          maxLife: 0.4,
        });
      }
    };

    const firePlayerWeapon = () => {
      const pl = playerRef.current;
      if (pl.hp <= 0 || pl.reloadTimer > 0 || pl.fireCooldown > 0) return;
      if (pl.ammo <= 0) {
        pl.reloadTimer = 1.05;
        floatersRef.current.push({
          x: pl.x,
          y: pl.y - 78,
          text: 'RECARREGANDO...',
          color: '#fde68a',
          life: 0.9,
          maxLife: 0.9,
        });
        return;
      }
      const dx = mouseRef.current.roomX - pl.x;
      const dy = mouseRef.current.roomY - (pl.y - 30);
      const ang = Math.atan2(dy, dx);
      const spread = (Math.random() - 0.5) * (pl.crouchingCover ? 0.04 : 0.09);
      const speed = 600;
      bulletsRef.current.push({
        x: pl.x + Math.cos(ang) * 18,
        y: pl.y - 30 + Math.sin(ang) * 18,
        vx: Math.cos(ang + spread) * speed,
        vy: Math.sin(ang + spread) * speed,
        fromPlayer: true,
        life: 1.2,
        damage: 26,
      });
      pl.ammo -= 1;
      pl.fireCooldown = 0.24;
      shakeRef.current = Math.min(6, shakeRef.current + 2.8);
      spawnSparks(pl.x + Math.cos(ang) * 18, pl.y - 30 + Math.sin(ang) * 18, '#fef08a', 5);
      playGunSfx('pistol');
    };

    const update = (dt: number) => {
      elapsed += dt;
      const room = ROOMS[roomIdRef.current];
      const pl = playerRef.current;

      if (!tvOpenRef.current) {
        const k = keysRef.current;
        let mx = (k.d ? 1 : 0) - (k.a ? 1 : 0);
        let my = (k.s ? 1 : 0) - (k.w ? 1 : 0);
        if (mx !== 0 && my !== 0) {
          mx *= 0.7071;
          my *= 0.7071;
        }

        let nearCov: CoverBox | null = null;
        for (const cov of room.covers) {
          const pad = 22;
          if (
            pl.x >= cov.x - pad &&
            pl.x <= cov.x + cov.w + pad &&
            pl.y >= cov.y - pad &&
            pl.y <= cov.y + cov.h + pad
          ) {
            nearCov = cov;
            break;
          }
        }
        pl.nearCoverId = nearCov ? nearCov.id : null;
        pl.crouchingCover = Boolean(modeRef.current === 'combate' && nearCov && k.cover);

        const moveSpeed = pl.crouchingCover ? 78 : 156;
        if ((mx !== 0 || my !== 0) && pl.hp > 0) {
          const nx = pl.x + mx * moveSpeed * dt;
          const ny = pl.y + my * moveSpeed * dt;
          if (canStandAt(nx, pl.y, room)) pl.x = nx;
          if (canStandAt(pl.x, ny, room)) pl.y = ny;
          pl.walkPhase += dt * 10;
          if (Math.abs(mx) >= Math.abs(my)) {
            pl.facing = mx >= 0 ? 1 : -1;
            pl.pose = 'side_walk';
          } else {
            pl.pose = my < 0 ? 'back_idle' : 'front_idle';
          }
        } else if (modeRef.current === 'combate') {
          const dx = mouseRef.current.roomX - pl.x;
          const dy = mouseRef.current.roomY - pl.y;
          pl.facing = dx >= 0 ? 1 : -1;
          pl.pose = Math.abs(dy) > Math.abs(dx) * 1.4 ? (dy < 0 ? 'back_idle' : 'front_idle') : 'side_idle';
        } else if (pl.pose === 'side_walk') {
          pl.pose = 'side_idle';
        }

        if (pl.fireCooldown > 0) pl.fireCooldown -= dt;
        if (pl.hitFlash > 0) pl.hitFlash -= dt;
        if (pl.reloadTimer > 0) {
          pl.reloadTimer -= dt;
          if (pl.reloadTimer <= 0) pl.ammo = pl.maxAmmo;
        }

        if (modeRef.current === 'combate' && mouseRef.current.down) {
          firePlayerWeapon();
        }

        if (modeRef.current === 'combate') {
          for (const en of enemiesRef.current) {
            if (en.calloutTimer > 0) en.calloutTimer -= dt;
            if (en.hitFlash > 0) en.hitFlash -= dt;
            if (en.aiState === 'down' || en.aiState === 'pacified') continue;
            if (en.aiState === 'surrendered') {
              en.pose = 'front_idle';
              continue;
            }

            en.stateTimer -= dt;
            en.fireCooldown -= dt;
            en.facing = pl.x >= en.x ? 1 : -1;

            if (en.aiState === 'seek_cover') {
              if (!en.coverTarget) en.coverTarget = findNearestCoverSpot(en.x, en.y, pl.x, pl.y, room);
              if (en.coverTarget) {
                const dx = en.coverTarget.x - en.x;
                const dy = en.coverTarget.y - en.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 8) {
                  const spd = 114;
                  const nx = en.x + (dx / dist) * spd * dt;
                  const ny = en.y + (dy / dist) * spd * dt;
                  if (canStandAt(nx, en.y, room)) en.x = nx;
                  if (canStandAt(en.x, ny, room)) en.y = ny;
                  en.walkPhase += dt * 9;
                  en.pose = 'side_walk';
                } else {
                  en.aiState = 'in_cover';
                  en.stateTimer = 1.0 + Math.random() * 0.9;
                  en.pose = 'side_idle';
                }
              } else {
                en.aiState = 'peeking';
                en.stateTimer = 1.4;
              }
            } else if (en.aiState === 'in_cover') {
              en.pose = 'side_idle';
              if (en.stateTimer <= 0) {
                en.aiState = 'peeking';
                en.stateTimer = 1.3;
              }
            } else if (en.aiState === 'peeking') {
              en.pose = 'side_idle';
              if (en.fireCooldown <= 0 && pl.hp > 0) {
                const ang = Math.atan2(pl.y - 30 - (en.y - 30), pl.x - en.x);
                const spread = (Math.random() - 0.5) * 0.16;
                bulletsRef.current.push({
                  x: en.x + Math.cos(ang) * 16,
                  y: en.y - 30 + Math.sin(ang) * 16,
                  vx: Math.cos(ang + spread) * 395,
                  vy: Math.sin(ang + spread) * 395,
                  fromPlayer: false,
                  life: 1.5,
                  damage: 14,
                });
                spawnSparks(en.x + Math.cos(ang) * 16, en.y - 30 + Math.sin(ang) * 16, '#fb923c', 4);
                playGunSfx('rifle');
                en.fireCooldown = 1.35 + Math.random() * 0.75;
              }
              if (en.stateTimer <= 0) {
                en.aiState = 'seek_cover';
                en.coverTarget = findNearestCoverSpot(en.x, en.y, pl.x, pl.y, room);
                en.stateTimer = 1.7;
              }
            }
          }
        }

        const nextBullets: Bullet[] = [];
        for (const b of bulletsRef.current) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.life -= dt;
          if (b.life <= 0) continue;

          const fb = room.floorBounds;
          if (b.x < fb.minX - 18 || b.x > fb.maxX + 18 || b.y < fb.minY - 50 || b.y > fb.maxY + 18) {
            spawnSparks(b.x, b.y, '#cbd5e1', 4);
            continue;
          }

          let hitCover = false;
          for (const cov of room.covers) {
            if (pointInRect(b.x, b.y, cov)) {
              const interceptChance = !b.fromPlayer && pl.crouchingCover ? 0.82 : 0.45;
              if (Math.random() < interceptChance) {
                spawnSparks(b.x, b.y, '#e2a359', 5);
                hitCover = true;
                break;
              }
            }
          }
          if (hitCover) continue;

          if (b.fromPlayer) {
            let hitEnemy = false;
            for (const en of enemiesRef.current) {
              if (en.aiState === 'down' || en.aiState === 'pacified') continue;
              if (Math.hypot(b.x - en.x, b.y - (en.y - 30)) < 22) {
                const coverReduce = en.aiState === 'in_cover' ? 0.45 : 1;
                const dmg = Math.round(b.damage * coverReduce);
                en.hp = Math.max(0, en.hp - dmg);
                en.hitFlash = 0.16;
                spawnSparks(b.x, b.y, '#ef4444', 6);
                playHitImpactSfx(dmg >= 20 ? 'crit' : 'hit');
                floatersRef.current.push({
                  x: en.x,
                  y: en.y - 74,
                  text: coverReduce < 1 ? `-${dmg} (COVER)` : `-${dmg}`,
                  color: coverReduce < 1 ? '#93c5fd' : '#fca5a5',
                  life: 0.75,
                  maxLife: 0.75,
                });

                if (en.hp > 0 && en.hp <= en.maxHp * 0.28 && en.aiState !== 'surrendered') {
                  en.aiState = 'surrendered';
                  en.callout = 'PARE! EU ME RENDO!';
                  en.calloutTimer = 4.2;
                  floatersRef.current.push({
                    x: en.x,
                    y: en.y - 92,
                    text: '🙌 RENDEU-SE!',
                    color: '#4ade80',
                    life: 1.4,
                    maxLife: 1.4,
                  });
                } else if (en.hp <= 0) {
                  en.aiState = 'down';
                  en.callout = null;
                } else if (en.aiState === 'peeking') {
                  en.aiState = 'seek_cover';
                  en.coverTarget = findNearestCoverSpot(en.x, en.y, pl.x, pl.y, room);
                }
                hitEnemy = true;
                break;
              }
            }
            if (hitEnemy) continue;
          } else if (pl.hp > 0) {
            if (Math.hypot(b.x - pl.x, b.y - (pl.y - 30)) < 20) {
              const dmg = pl.crouchingCover ? Math.max(3, Math.round(b.damage * 0.3)) : b.damage;
              pl.hp = Math.max(0, pl.hp - dmg);
              pl.hitFlash = 0.18;
              shakeRef.current = Math.min(7, shakeRef.current + 3.5);
              spawnSparks(b.x, b.y, '#ef4444', 5);
              playHitImpactSfx(pl.crouchingCover ? 'block' : 'hit');
              floatersRef.current.push({
                x: pl.x,
                y: pl.y - 74,
                text: pl.crouchingCover ? `-${dmg} 🛡️` : `-${dmg}`,
                color: pl.crouchingCover ? '#67e8f9' : '#f87171',
                life: 0.75,
                maxLife: 0.75,
              });
              if (pl.hp <= 0) showToast('Você foi derrubado! Clique em "Reiniciar".');
              continue;
            }
          }
          nextBullets.push(b);
        }
        bulletsRef.current = nextBullets;
      }

      shakeRef.current = Math.max(0, shakeRef.current - dt * 16);
      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });
      floatersRef.current = floatersRef.current.filter((f) => {
        f.y -= 26 * dt;
        f.life -= dt;
        return f.life > 0;
      });

      hudSyncTimer += dt;
      if (hudSyncTimer >= 0.1) {
        hudSyncTimer = 0;
        const nearTv = Boolean(room.tvSpot && Math.hypot(pl.x - room.tvSpot.x, pl.y - room.tvSpot.y) < 74);
        const nearSurr =
          modeRef.current === 'combate'
            ? enemiesRef.current.find(
                (en) => en.aiState === 'surrendered' && Math.hypot(en.x - pl.x, en.y - pl.y) < 78,
              )
            : null;
        setHudState({
          hp: pl.hp,
          maxHp: pl.maxHp,
          ammo: pl.ammo,
          maxAmmo: pl.maxAmmo,
          reloading: pl.reloadTimer > 0,
          inCover: pl.crouchingCover,
          nearTv,
          nearSurrenderedName: nearSurr ? nearSurr.name : null,
          enemiesActive: enemiesRef.current.filter(
            (e) => e.aiState === 'seek_cover' || e.aiState === 'in_cover' || e.aiState === 'peeking',
          ).length,
          enemiesSurrendered: enemiesRef.current.filter((e) => e.aiState === 'surrendered').length,
        });
      }
    };

    const draw = (cw: number, ch: number) => {
      pRect(0, 0, cw, ch, '#09090d');

      const room = ROOMS[roomIdRef.current];
      const pl = playerRef.current;

      // Fit 800x600 16-bit room proportionally inside viewport with zero stretch!
      const scale = Math.min(cw / ROOM_LOGICAL_W, ch / ROOM_LOGICAL_H);
      const drawW = ROOM_LOGICAL_W * scale;
      const drawH = ROOM_LOGICAL_H * scale;
      const pStrength =
        parallaxRef.current === 'plano' ? 0 : parallaxRef.current === 'sutil_25d' ? 0.045 : 0.1;
      const pShiftX = (ROOM_LOGICAL_W / 2 - pl.x) * pStrength;
      const pShiftY = (ROOM_LOGICAL_H / 2 - pl.y) * pStrength;
      const shakeX = shakeRef.current > 0 ? (Math.random() - 0.5) * shakeRef.current * 2 : 0;
      const shakeY = shakeRef.current > 0 ? (Math.random() - 0.5) * shakeRef.current * 2 : 0;

      const offsetX = Math.round((cw - drawW) / 2 + pShiftX * scale + shakeX);
      const offsetY = Math.round((ch - drawH) / 2 + pShiftY * scale + shakeY);
      viewTransformRef.current = { offsetX, offsetY, scale };

      mouseRef.current.roomX = (mouseRef.current.screenX - offsetX) / scale;
      mouseRef.current.roomY = (mouseRef.current.screenY - offsetY) / scale;

      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      // 1. DRAW 16-BIT PIXEL-ART INDEPENDENT ROOM (Crisp!)
      const img = roomImgs[room.id];
      if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, ROOM_LOGICAL_W, ROOM_LOGICAL_H);
        ctx.restore();
      }

      // 2. OPTIONAL HITBOX / COVER OVERLAY
      if (showHitboxesRef.current) {
        const fb = room.floorBounds;
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.7)';
        ctx.lineWidth = 2;
        ctx.strokeRect(fb.minX, fb.minY, fb.maxX - fb.minX, fb.maxY - fb.minY);
        for (const cov of room.covers) {
          ctx.fillStyle = 'rgba(80, 200, 194, 0.22)';
          ctx.fillRect(cov.x, cov.y, cov.w, cov.h);
          ctx.strokeStyle = '#50C8C2';
          ctx.strokeRect(cov.x, cov.y, cov.w, cov.h);
          ctx.fillStyle = '#FEF3C7';
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(cov.label, cov.x + cov.w / 2, cov.y + cov.h / 2 + 3);
        }
      }

      if (modeRef.current === 'combate' && pl.nearCoverId) {
        const cov = room.covers.find((c) => c.id === pl.nearCoverId);
        if (cov) {
          ctx.strokeStyle = pl.crouchingCover ? '#50C8C2' : 'rgba(254, 243, 199, 0.55)';
          ctx.lineWidth = 2;
          ctx.strokeRect(cov.x, cov.y, cov.w, cov.h);
        }
      }

      // 3. Personagens 24×44 com escala proporcional e ordenação por Y.
      type Drawable = { sortY: number; render: () => void };
      const drawables: Drawable[] = [];

      drawables.push({
        sortY: pl.y,
        render: () => {
          if (playerProfile) {
            ctx.save();
            if (pl.crouchingCover) {
              ctx.translate(pl.x, pl.y);
              ctx.scale(1, 0.82);
              ctx.translate(-pl.x, -pl.y);
            }
            drawUnifiedCharacter(ctx, playerProfile, {
              x: pl.x,
              footY: pl.y,
              scale: CHAR_SCALE,
              pose: pl.hp <= 0 ? 'combat_ko' : pl.hitFlash > 0 ? 'combat_hit' : pl.pose,
              facing: pl.facing,
              frameIndex: Math.floor(pl.walkPhase),
              shadow: true,
            });
            ctx.restore();
          }

          if (pl.crouchingCover) {
            pRect(pl.x - 36, pl.y - 86, 72, 16, 'rgba(15, 23, 42, 0.94)');
            pRect(pl.x - 36, pl.y - 86, 72, 2, '#50C8C2');
            ctx.fillStyle = '#a5f3fc';
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('COVER 70%', pl.x, pl.y - 75);
          } else if (room.tvSpot && Math.hypot(pl.x - room.tvSpot.x, pl.y - room.tvSpot.y) < 74) {
            pRect(pl.x - 54, pl.y - 88, 108, 16, 'rgba(15, 23, 42, 0.94)');
            pRect(pl.x - 54, pl.y - 88, 108, 2, '#50C8C2');
            ctx.fillStyle = '#FEF3C7';
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('[E] ASSISTIR TV', pl.x, pl.y - 77);
          } else {
            const nearDoor = room.doors.find((d) => Math.hypot(pl.x - d.x, pl.y - d.y) < 62);
            if (nearDoor) {
              const bw = Math.max(122, nearDoor.label.length * 6.4 + 14);
              pRect(pl.x - bw / 2, pl.y - 88, bw, 16, 'rgba(15, 23, 42, 0.94)');
              pRect(pl.x - bw / 2, pl.y - 88, bw, 2, '#E29A3C');
              ctx.fillStyle = '#FEF3C7';
              ctx.font = 'bold 9px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.fillText(nearDoor.label, pl.x, pl.y - 77);
            }
          }
        },
      });

      if (modeRef.current === 'combate') {
        for (const en of enemiesRef.current) {
          drawables.push({
            sortY: en.y,
            render: () => {
              const prof = LIBRARY_CHARACTERS[en.profileIdx]?.profile ?? playerProfile;
              if (prof) {
                ctx.save();
                if (en.aiState === 'in_cover') {
                  ctx.translate(en.x, en.y);
                  ctx.scale(1, 0.8);
                  ctx.translate(-en.x, -en.y);
                }
                drawUnifiedCharacter(ctx, prof, {
                  x: en.x,
                  footY: en.y,
                  scale: CHAR_SCALE,
                  pose:
                    en.aiState === 'down'
                      ? 'combat_ko'
                      : en.hitFlash > 0
                        ? 'combat_hit'
                        : en.pose,
                  facing: en.facing,
                  frameIndex: Math.floor(en.walkPhase),
                  shadow: true,
                });
                ctx.restore();
              }

              if (en.aiState === 'surrendered' || en.aiState === 'pacified') {
                pRect(en.x + 16, en.y - 5, 11, 4, '#64748b');
                pRect(en.x - 18, en.y - 64, 4, 14, '#f1c29b');
                pRect(en.x + 14, en.y - 64, 4, 14, '#f1c29b');
                const tag =
                  en.aiState === 'pacified'
                    ? 'IMOBILIZADO ✓'
                    : Math.hypot(en.x - pl.x, en.y - pl.y) < 78
                      ? '[E] ACEITAR RENDIÇÃO'
                      : '🙌 RENDEU-SE!';
                const bw = Math.max(92, tag.length * 6.2 + 12);
                pRect(en.x - bw / 2, en.y - 94, bw, 16, 'rgba(15, 23, 42, 0.94)');
                pRect(en.x - bw / 2, en.y - 94, bw, 2, '#4ade80');
                ctx.fillStyle = '#bbf7d0';
                ctx.font = 'bold 9px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(tag, en.x, en.y - 83);
              } else if (en.aiState !== 'down') {
                const barW = 42;
                pRect(en.x - barW / 2 - 2, en.y - 84, barW + 4, 7, '#141013');
                const ratio = en.hp / en.maxHp;
                pRect(
                  en.x - barW / 2,
                  en.y - 82,
                  Math.round(barW * ratio),
                  3,
                  ratio <= 0.35 ? '#f59e0b' : '#ef4444',
                );
                if (en.aiState === 'in_cover') {
                  ctx.fillStyle = '#93c5fd';
                  ctx.font = 'bold 8.5px "JetBrains Mono", monospace';
                  ctx.textAlign = 'center';
                  ctx.fillText('🛡️ COVER', en.x, en.y - 89);
                }
              }

              if (en.callout && en.calloutTimer > 0) {
                const bw = Math.min(200, en.callout.length * 6.0 + 14);
                pRect(en.x - bw / 2, en.y - 112, bw, 16, 'rgba(12, 10, 18, 0.94)');
                ctx.fillStyle = '#FEF3C7';
                ctx.font = 'bold 9px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(en.callout, en.x, en.y - 101);
              }
            },
          });
        }
      }

      drawables.sort((a, b) => a.sortY - b.sortY);
      for (const d of drawables) d.render();

      // 4. BULLETS, SPARKS & SUBTLE DYNAMIC LIGHT POOLS
      for (const b of bulletsRef.current) {
        ctx.strokeStyle = b.fromPlayer ? '#fef08a' : '#fb923c';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.024, b.y - b.vy * 0.024);
        ctx.stroke();
      }
      for (const p of particlesRef.current) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        pRect(p.x, p.y, p.size, p.size, p.color);
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(-pShiftX * 0.6, -pShiftY * 0.6);
      for (const lp of room.lightPools) {
        const grad = ctx.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, lp.r);
        grad.addColorStop(0, lp.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(lp.x - lp.r, lp.y - lp.r, lp.r * 2, lp.r * 2);
      }
      ctx.restore();

      // 5. AIM LINE & RETICLE
      if (modeRef.current === 'combate' && pl.hp > 0 && !tvOpenRef.current) {
        const mx = mouseRef.current.roomX;
        const my = mouseRef.current.roomY;
        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pl.x, pl.y - 30);
        ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = '#E29A3C';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mx, my, 8, 0, Math.PI * 2);
        ctx.stroke();
        pRect(mx - 1, my - 12, 2, 5, '#FEF3C7');
        pRect(mx - 1, my + 7, 2, 5, '#FEF3C7');
        pRect(mx - 12, my - 1, 5, 2, '#FEF3C7');
        pRect(mx + 7, my - 1, 5, 2, '#FEF3C7');
        ctx.restore();
      }

      for (const f of floatersRef.current) {
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        ctx.fillStyle = f.color;
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const parent = canvas.parentElement;
      const cw = parent ? parent.clientWidth : 920;
      const ch = 580;
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      update(dt);
      draw(cw, ch);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [playerProfile, showToast]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.screenX = e.clientX - rect.left;
    mouseRef.current.screenY = e.clientY - rect.top;
    const vt = viewTransformRef.current;
    mouseRef.current.roomX = (mouseRef.current.screenX - vt.offsetX) / vt.scale;
    mouseRef.current.roomY = (mouseRef.current.screenY - vt.offsetY) / vt.scale;
  };

  const currentRoom = ROOMS[roomId];

  return (
    <section className="lib-section">
      <div className="lib-section-head">
        <div>
          <span className="lib-kicker">Estúdio · Salas Independentes 16-bit (Paleta UNDERMARKET · Escala Real)</span>
          <h2>{currentRoom.name}</h2>
          <p>
            Artes <strong>pixel art 16-bit autênticas</strong> na paleta do game com personagem em{' '}
            <strong>escala proporcional (~97px)</strong>, troca pelas portas (<code>[E]</code>), TV CRT funcional e
            combate com cover e rendição.
          </p>
        </div>

        <div className="lib-controls-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(Object.values(ROOMS) as RoomDef[]).map((r) => (
            <button
              key={r.id}
              type="button"
              className={`lib-btn ${roomId === r.id ? 'is-primary' : ''}`}
              onClick={() => switchRoom(r.id)}
            >
              <DoorOpen size={14} />
              <span>{r.shortName}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mode + Parallax + Debug Toolbar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '10px 14px',
          background: 'rgba(20, 22, 34, 0.85)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 10,
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`lib-btn ${mode === 'exploracao' ? 'is-primary' : ''}`}
            style={{ padding: '4px 10px', fontSize: 12 }}
            onClick={() => handleToggleMode('exploracao')}
          >
            <Home size={13} />
            <span>Exploração</span>
          </button>
          <button
            type="button"
            className={`lib-btn ${mode === 'combate' ? 'is-primary' : ''}`}
            style={{ padding: '4px 10px', fontSize: 12 }}
            onClick={() => handleToggleMode('combate')}
          >
            <Crosshair size={13} />
            <span>Combate Cover</span>
          </button>
          <button
            type="button"
            className="lib-btn"
            style={{ padding: '4px 10px', fontSize: 12 }}
            onClick={() => setTvOpen(true)}
          >
            <Tv size={13} />
            <span>TV CRT</span>
          </button>
          {mode === 'combate' && (
            <button
              type="button"
              className="lib-btn"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={resetCombatWave}
            >
              <RefreshCw size={13} />
              <span>Reiniciar</span>
            </button>
          )}
          <button
            type="button"
            className={`lib-btn ${showHitboxes ? 'is-primary' : ''}`}
            style={{ padding: '4px 10px', fontSize: 12 }}
            onClick={() => setShowHitboxes((v) => !v)}
          >
            <Eye size={13} />
            <span>Covers</span>
          </button>
          <button type="button" className="lib-btn" style={{ padding: '4px 8px' }} onClick={toggleMute}>
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Layers size={13} /> Parallax:
          </span>
          {(
            [
              ['plano', 'Plano'],
              ['sutil_25d', '2.5D Sutil'],
              ['profundo_25d', '2.5D Profundo'],
            ] as [ParallaxPreset, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`lib-btn ${parallaxPreset === id ? 'is-primary' : ''}`}
              style={{ padding: '3px 9px', fontSize: 11 }}
              onClick={() => setParallaxPreset(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Playable Canvas Viewport */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 580,
          borderRadius: 12,
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.12)',
          background: '#09090d',
          cursor: mode === 'combate' && !tvOpen ? 'crosshair' : 'default',
        }}
      >
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseDown={(e) => {
            if (e.button === 0) mouseRef.current.down = true;
            if (e.button === 2) keysRef.current.cover = true;
          }}
          onMouseUp={(e) => {
            if (e.button === 0) mouseRef.current.down = false;
            if (e.button === 2) keysRef.current.cover = false;
          }}
          onMouseLeave={() => {
            mouseRef.current.down = false;
          }}
          onContextMenu={(e) => e.preventDefault()}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />

        {mode === 'combate' && (
          <div
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              display: 'flex',
              gap: 12,
              padding: '6px 12px',
              background: 'rgba(10, 12, 20, 0.90)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 8,
              fontSize: 11,
              fontFamily: 'JetBrains Mono, monospace',
            }}
          >
            <span style={{ color: hudState.hp > 35 ? '#4ade80' : '#f87171', fontWeight: 700 }}>
              HP {hudState.hp}/{hudState.maxHp}
            </span>
            <span style={{ color: '#fde68a' }}>
              {hudState.reloading ? 'RECARREGANDO...' : `BALAS ${hudState.ammo}/${hudState.maxAmmo}`}
            </span>
            <span style={{ color: hudState.inCover ? '#50C8C2' : '#64748b', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Shield size={12} /> {hudState.inCover ? 'COVER' : 'EXPOSTO'}
            </span>
            <span style={{ color: '#93c5fd' }}>
              Hostis {hudState.enemiesActive} · Rendidos {hudState.enemiesSurrendered}
            </span>
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            left: 12,
            bottom: 12,
            padding: '6px 12px',
            background: 'rgba(10, 12, 20, 0.88)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 8,
            fontSize: 11,
            color: '#cbd5e1',
            fontFamily: 'JetBrains Mono, monospace',
            pointerEvents: 'none',
          }}
        >
          {mode === 'combate'
            ? '[WASD] Mover · [Mouse 1] Mirar/Atirar · [Espaço / Mouse 2] Cover · [R] Recarregar · [E] Rendição / Porta'
            : '[WASD] Andar na sala · [E] Porta / TV CRT'}
        </div>

        {toastMsg && (
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '8px 16px',
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid #50C8C2',
              borderRadius: 8,
              color: '#FEF3C7',
              fontSize: 12,
              fontWeight: 600,
              boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
            }}
          >
            {toastMsg}
          </div>
        )}

        {hudState.nearSurrenderedName && !tvOpen && (
          <div
            style={{
              position: 'absolute',
              right: 14,
              bottom: 12,
              padding: '7px 12px',
              background: 'rgba(20, 83, 45, 0.92)',
              border: '1px solid #4ade80',
              borderRadius: 8,
              color: '#dcfce7',
              fontSize: 12,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Hand size={14} />
            <span>
              <strong>[E]</strong> Aceitar rendição de {hudState.nearSurrenderedName}
            </span>
          </div>
        )}

        {tvOpen && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(5, 7, 12, 0.84)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
              zIndex: 20,
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: 660,
                background: '#2a2220',
                border: '4px solid #141013',
                borderRadius: 16,
                padding: 18,
                boxShadow: '0 24px 60px rgba(0,0,0,0.75)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 4,
                      background: activeChannel.accent,
                      color: '#0f172a',
                      fontWeight: 800,
                      fontSize: 11,
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  >
                    {activeChannel.code}
                  </span>
                  <strong style={{ color: '#FEF3C7', fontSize: 14 }}>{activeChannel.name}</strong>
                </div>
                <button type="button" className="lib-btn" onClick={() => setTvOpen(false)}>
                  <X size={14} />
                  <span>Desligar TV</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 150px', gap: 14 }}>
                <div
                  style={{
                    position: 'relative',
                    background: 'linear-gradient(180deg, #122933 0%, #0d1c24 100%)',
                    border: '4px solid #141013',
                    borderRadius: 12,
                    padding: 16,
                    minHeight: 240,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 78,
                        height: 78,
                        borderRadius: 10,
                        background: '#1e3a47',
                        border: `2px solid ${activeChannel.accent}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ textAlign: 'center' }}>
                        <div
                          style={{
                            width: 30,
                            height: 30,
                            margin: '0 auto 4px',
                            borderRadius: 6,
                            background: '#f1c29b',
                            border: '2px solid #141013',
                            position: 'relative',
                          }}
                        >
                          <div style={{ position: 'absolute', top: -4, left: -3, right: -3, height: 12, background: '#1e1b24', borderRadius: '4px 4px 0 0' }} />
                          <div style={{ position: 'absolute', top: 12, left: 7, width: 4, height: 4, background: '#141013' }} />
                          <div style={{ position: 'absolute', top: 12, right: 7, width: 4, height: 4, background: '#141013' }} />
                        </div>
                        <div
                          style={{
                            width: 48,
                            height: 20,
                            margin: '0 auto',
                            background: '#f8fafc',
                            border: '2px solid #141013',
                            borderRadius: '6px 6px 0 0',
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: activeChannel.accent, fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                        AO VIVO · TRANSMISSÃO SUBTERRÂNEA
                      </div>
                      <div style={{ color: '#FEF3C7', fontWeight: 700, fontSize: 14, marginTop: 2 }}>
                        {activeChannel.anchor}
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 4 }}>
                        Boletim {(tvBulletinIdx % activeChannel.bulletins.length) + 1} de {activeChannel.bulletins.length}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: 14,
                      background: 'rgba(8, 10, 16, 0.88)',
                      border: `1px solid ${activeChannel.accent}`,
                      borderRadius: 8,
                      padding: '10px 12px',
                      color: '#f8fafc',
                      fontSize: 13,
                      lineHeight: 1.5,
                      fontFamily: 'JetBrains Mono, monospace',
                      minHeight: 84,
                    }}
                  >
                    {activeBulletin.slice(0, tvTypedChars)}
                    <span style={{ opacity: 0.7 }}>▌</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 11, color: '#cbd5e1', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
                    SELETOR DE CANAL
                  </div>
                  {TV_CHANNELS.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      className={`lib-btn ${idx === tvChannelIdx ? 'is-primary' : ''}`}
                      style={{ justifyContent: 'flex-start', fontSize: 11, padding: '7px 10px' }}
                      onClick={() => {
                        setTvChannelIdx(idx);
                        setTvBulletinIdx(0);
                      }}
                    >
                      <span>{ch.code} · {ch.name.split(' ')[0]}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="lib-btn"
                    style={{ marginTop: 'auto', fontSize: 11 }}
                    onClick={() => setTvBulletinIdx((i) => (i + 1) % activeChannel.bulletins.length)}
                  >
                    Próximo Boletim →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
