import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  Flame,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { drawUnifiedCharacter } from '../engine/unifiedCharacter';
import {
  playGunSfx,
  playHitImpactSfx,
  playPunchSfx,
  setCombatAudioMuted,
} from './combatAudio';
import {
  drawDetailedFighter,
  drawDetailedGunner,
  WEAPON_SPECS,
  type DetailedGunState,
  type DetailedMeleeState,
  type GunnerAnchorPoints,
  type WeaponId,
} from './combatRenderer';
import { LIBRARY_CHARACTERS, type LibraryCharacterPreset } from './libraryCatalog';

type CombatMode = 'arena' | 'armas';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  lineWidth: number;
}

interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

interface ShellCasing {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  bounces: number;
  color: string;
  life: number;
}

interface BulletTracer {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  width: number;
  life: number;
  maxLife: number;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fromPlayer: boolean;
  dmg: number;
  isCrit: boolean;
  color: string;
  knockback: number;
  life: number;
}

interface ArenaFighterRuntime {
  x: number;
  vx: number;
  dir: 1 | -1;
  hp: number;
  maxHp: number;
  trailHp: number;
  stamina: number;
  maxStamina: number;
  critCharge: number; // 0..100
  state: DetailedMeleeState;
  stateTimer: number;
  stateDur: number;
  hasHitApplied: boolean;
  activeCrit: boolean;
  hitFlash: number;
  comboCount: number;
  comboResetTimer: number;
  aiDecisionTimer: number;
  koLockTimer: number;
}

interface CoverProp {
  id: string;
  kind: 'crate' | 'drum';
  x: number; // centro X
  targetH: number;
  width: number; // caixa de colisão
}

interface RaiderRuntime {
  id: number;
  preset: LibraryCharacterPreset;
  x: number;
  dir: 1 | -1;
  hp: number;
  maxHp: number;
  trailHp: number;
  state: DetailedGunState;
  stateTimer: number;
  stateDur: number;
  recoil: number;
  muzzleFlash: number;
  hitFlash: number;
  fireCooldown: number;
  aimTelegraph: number;
  aiSpeed: number;
  preferredRange: number;
  weapon: WeaponId;
  koTimer: number;
}

interface GunnerPlayerRuntime {
  x: number;
  dir: 1 | -1;
  hp: number;
  maxHp: number;
  trailHp: number;
  stamina: number;
  maxStamina: number;
  critCharge: number;
  state: DetailedGunState;
  dodgeTimer: number;
  dodgeDir: 1 | -1;
  hitFlash: number;
  ammo: Record<WeaponId, number>;
  reloadTimer: number;
  reloadTotal: number;
  fireCooldown: number;
  recoil: number;
  muzzleFlash: number;
  lastAnchors: GunnerAnchorPoints;
  kills: number;
  wave: number;
}

const CANVAS_W = 960;
const CANVAS_H = 440;
const ARENA_FLOOR_Y = 342;
const MISSION_FLOOR_Y = 354;

const MELEE_ACTIONS = {
  jab: { dur: 0.28, hitAt: 0.28, reach: 108, dmg: 14, stamina: 10, critGain: 25 },
  hook: { dur: 0.44, hitAt: 0.38, reach: 118, dmg: 22, stamina: 18, critGain: 34 },
  uppercut: { dur: 0.5, hitAt: 0.4, reach: 104, dmg: 26, stamina: 24, critGain: 40 },
} as const;

const COVER_LAYOUT: CoverProp[] = [
  { id: 'c1', kind: 'crate', x: 255, targetH: 56, width: 64 },
  { id: 'd1', kind: 'drum', x: 465, targetH: 60, width: 46 },
  { id: 'c2', kind: 'crate', x: 675, targetH: 56, width: 64 },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function MiniRosterChipAvatar({ preset }: { preset: LibraryCharacterPreset }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, c.width, c.height);
    drawUnifiedCharacter(ctx, preset.profile, {
      x: c.width / 2,
      footY: c.height - 2,
      scale: 0.88,
      pose: 'front_idle',
      facing: 1,
      frameIndex: 0,
      shadow: false,
    });
  }, [preset]);
  return <canvas ref={ref} width={28} height={42} />;
}

export const CombatLabPage: React.FC = () => {
  const [mode, setMode] = useState<CombatMode>('arena');
  const [playerId, setPlayerId] = useState<string>('protagonista_padrao');
  const [enemyId, setEnemyId] = useState<string>('arena_trovao');
  const [useGloves, setUseGloves] = useState<boolean>(true);
  const [autoSparring, setAutoSparring] = useState<boolean>(true);
  const [forceCrit, setForceCrit] = useState<boolean>(false);
  const [weaponId, setWeaponId] = useState<WeaponId>('pistol');
  const [enemiesShoot, setEnemiesShoot] = useState<boolean>(true);
  const [slowMo, setSlowMo] = useState<1 | 0.5 | 0.25>(1);
  const [muted, setMuted] = useState<boolean>(false);

  // Estado reativo resumido para HUD / botões ao redor do canvas
  const [hudState, setHudState] = useState({
    ammoCur: WEAPON_SPECS.pistol.magSize,
    ammoMax: WEAPON_SPECS.pistol.magSize,
    reloading: false,
    kills: 0,
    wave: 1,
    activeRaiders: 3,
    playerHp: 140,
    enemyHp: 140,
    combo: 0,
    lastEvent: 'Pronto no ringue. Ataque com J, K, U ou clique nos botões!',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const mouseRef = useRef<{ x: number; y: number; down: boolean; inside: boolean }>({
    x: 680,
    y: 255,
    down: false,
    inside: false,
  });

  const playerPreset = useMemo(
    () => LIBRARY_CHARACTERS.find((c) => c.id === playerId) || LIBRARY_CHARACTERS[0],
    [playerId],
  );
  const enemyPreset = useMemo(
    () =>
      LIBRARY_CHARACTERS.find((c) => c.id === enemyId) ||
      LIBRARY_CHARACTERS.find((c) => c.id === 'arena_trovao') ||
      LIBRARY_CHARACTERS[1],
    [enemyId],
  );
  const raiderPool = useMemo(() => {
    const preferred = ['d03_fiscal', 'arena_trovao', 'npc_guarda', 'd04_operario', 'cli_ferreiro'];
    const found = preferred
      .map((id) => LIBRARY_CHARACTERS.find((c) => c.id === id))
      .filter((c): c is LibraryCharacterPreset => Boolean(c));
    return found.length > 0 ? found : LIBRARY_CHARACTERS.slice(0, 4);
  }, []);

  // Imagens de cobertura do D03 (sempre desenhadas proporcionalmente sem esticar)
  const coverImagesRef = useRef<{ crate: HTMLImageElement | null; drum: HTMLImageElement | null }>({
    crate: null,
    drum: null,
  });
  useEffect(() => {
    const loadImg = (src: string, key: 'crate' | 'drum') => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        coverImagesRef.current[key] = img;
      };
    };
    loadImg('/sprites/rua/caixote_madeira.png', 'crate');
    loadImg('/sprites/rua/tambor_industrial.png', 'drum');
  }, []);

  // Snapshot mutável para o loop RAF nunca ler closures desatualizados
  const snapshotRef = useRef({
    mode,
    playerPreset,
    enemyPreset,
    useGloves,
    autoSparring,
    forceCrit,
    weaponId,
    enemiesShoot,
    slowMo,
    raiderPool,
  });
  snapshotRef.current = {
    mode,
    playerPreset,
    enemyPreset,
    useGloves,
    autoSparring,
    forceCrit,
    weaponId,
    enemiesShoot,
    slowMo,
    raiderPool,
  };

  // Estado completo da simulação em refs de alta frequência
  const simRef = useRef({
    timeSec: 0,
    hitstop: 0,
    shakeX: 0,
    shakeY: 0,
    shakeTime: 0,
    critFlashAlpha: 0,
    particles: [] as Particle[],
    shockwaves: [] as Shockwave[],
    callouts: [] as FloatingCallout[],
    casings: [] as ShellCasing[],
    tracers: [] as BulletTracer[],
    projectiles: [] as Projectile[],
    nextRaiderId: 10,
    lastEvent: 'Pronto no ringue.',
    arenaPlayer: {
      x: 340,
      vx: 0,
      dir: 1 as 1 | -1,
      hp: 140,
      maxHp: 140,
      trailHp: 140,
      stamina: 100,
      maxStamina: 100,
      critCharge: 35,
      state: 'idle' as DetailedMeleeState,
      stateTimer: 0,
      stateDur: 0.3,
      hasHitApplied: false,
      activeCrit: false,
      hitFlash: 0,
      comboCount: 0,
      comboResetTimer: 0,
      aiDecisionTimer: 0,
      koLockTimer: 0,
    } as ArenaFighterRuntime,
    arenaEnemy: {
      x: 610,
      vx: 0,
      dir: -1 as 1 | -1,
      hp: 140,
      maxHp: 140,
      trailHp: 140,
      stamina: 100,
      maxStamina: 100,
      critCharge: 0,
      state: 'idle' as DetailedMeleeState,
      stateTimer: 0,
      stateDur: 0.3,
      hasHitApplied: false,
      activeCrit: false,
      hitFlash: 0,
      comboCount: 0,
      comboResetTimer: 0,
      aiDecisionTimer: 0.7,
      koLockTimer: 0,
    } as ArenaFighterRuntime,
    gunPlayer: {
      x: 165,
      dir: 1 as 1 | -1,
      hp: 120,
      maxHp: 120,
      trailHp: 120,
      stamina: 100,
      maxStamina: 100,
      critCharge: 30,
      state: 'idle' as DetailedGunState,
      dodgeTimer: 0,
      dodgeDir: 1 as 1 | -1,
      hitFlash: 0,
      ammo: {
        pistol: WEAPON_SPECS.pistol.magSize,
        shotgun: WEAPON_SPECS.shotgun.magSize,
        rifle: WEAPON_SPECS.rifle.magSize,
      },
      reloadTimer: 0,
      reloadTotal: WEAPON_SPECS.pistol.reloadSec,
      fireCooldown: 0,
      recoil: 0,
      muzzleFlash: 0,
      lastAnchors: {
        muzzleX: 210,
        muzzleY: 265,
        ejectX: 190,
        ejectY: 262,
        shoulderX: 168,
        shoulderY: 268,
      },
      kills: 0,
      wave: 1,
    } as GunnerPlayerRuntime,
    raiders: [] as RaiderRuntime[],
  });

  const spawnCallout = useCallback(
    (x: number, y: number, text: string, color: string, scale = 1) => {
      simRef.current.callouts.push({
        x,
        y,
        vy: -42,
        text,
        color,
        scale,
        life: 0.85,
        maxLife: 0.85,
      });
    },
    [],
  );

  const spawnSparks = useCallback(
    (x: number, y: number, count: number, color: string, dirBias = 0, speedBase = 180) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.random() - 0.5) * 2.2 + (dirBias >= 0 ? 0 : Math.PI);
        const spd = speedBase * (0.45 + Math.random() * 0.95);
        simRef.current.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          size: 2 + Math.random() * 3.5,
          color,
          life: 0.25 + Math.random() * 0.3,
          maxLife: 0.55,
          gravity: 520,
        });
      }
    },
    [],
  );

  const spawnShockwave = useCallback((x: number, y: number, maxRadius: number, color: string, lineWidth = 4) => {
    simRef.current.shockwaves.push({
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      life: 0.26,
      maxLife: 0.26,
      lineWidth,
    });
  }, []);

  const triggerShake = useCallback((magX: number, magY: number, dur = 0.16) => {
    simRef.current.shakeX = magX;
    simRef.current.shakeY = magY;
    simRef.current.shakeTime = Math.max(simRef.current.shakeTime, dur);
  }, []);

  const spawnRaiderWave = useCallback((count = 3, advanceWave = true) => {
    const sim = simRef.current;
    const pool = snapshotRef.current.raiderPool;
    if (advanceWave) sim.gunPlayer.wave += 1;
    const weapons: WeaponId[] = ['pistol', 'rifle', 'shotgun'];
    for (let i = 0; i < count; i++) {
      const preset = pool[(sim.nextRaiderId + i) % pool.length];
      const w = weapons[(sim.gunPlayer.wave + i) % weapons.length];
      const hp = 85 + sim.gunPlayer.wave * 15;
      sim.raiders.push({
        id: sim.nextRaiderId++,
        preset,
        x: 780 + i * 74 + Math.random() * 25,
        dir: -1,
        hp,
        maxHp: hp,
        trailHp: hp,
        state: 'walk',
        stateTimer: 0,
        stateDur: 0.3,
        recoil: 0,
        muzzleFlash: 0,
        hitFlash: 0,
        fireCooldown: 0.9 + i * 0.45,
        aimTelegraph: 0,
        aiSpeed: 58 + (i % 3) * 16,
        preferredRange: 250 + i * 70,
        weapon: w,
        koTimer: 0,
      });
    }
    sim.lastEvent = `Onda ${sim.gunPlayer.wave}: ${count} saqueadores avançando no túnel!`;
  }, []);

  const resetArenaFight = useCallback(() => {
    const sim = simRef.current;
    sim.arenaPlayer = {
      ...sim.arenaPlayer,
      x: 340,
      vx: 0,
      dir: 1,
      hp: 140,
      trailHp: 140,
      stamina: 100,
      critCharge: 35,
      state: 'idle',
      stateTimer: 0,
      hasHitApplied: false,
      activeCrit: false,
      hitFlash: 0,
      comboCount: 0,
      koLockTimer: 0,
    };
    sim.arenaEnemy = {
      ...sim.arenaEnemy,
      x: 610,
      vx: 0,
      dir: -1,
      hp: 140,
      trailHp: 140,
      stamina: 100,
      critCharge: 0,
      state: 'idle',
      stateTimer: 0,
      hasHitApplied: false,
      activeCrit: false,
      hitFlash: 0,
      comboCount: 0,
      aiDecisionTimer: 0.65,
      koLockTimer: 0,
    };
    sim.particles = [];
    sim.shockwaves = [];
    sim.callouts = [];
    sim.lastEvent = 'Luta resetada! Ataque com Jab [J], Hook [K] ou Uppercut [U].';
  }, []);

  const resetMission = useCallback(() => {
    const sim = simRef.current;
    sim.gunPlayer = {
      ...sim.gunPlayer,
      x: 165,
      dir: 1,
      hp: 120,
      trailHp: 120,
      stamina: 100,
      critCharge: 30,
      state: 'idle',
      dodgeTimer: 0,
      hitFlash: 0,
      ammo: {
        pistol: WEAPON_SPECS.pistol.magSize,
        shotgun: WEAPON_SPECS.shotgun.magSize,
        rifle: WEAPON_SPECS.rifle.magSize,
      },
      reloadTimer: 0,
      fireCooldown: 0,
      recoil: 0,
      muzzleFlash: 0,
      kills: 0,
      wave: 1,
    };
    sim.raiders = [];
    sim.projectiles = [];
    sim.tracers = [];
    sim.casings = [];
    sim.particles = [];
    sim.callouts = [];
    spawnRaiderWave(3, false);
    sim.lastEvent = 'Missão reiniciada! Mire com o mouse e atire com Clique ou [J].';
  }, [spawnRaiderWave]);

  // Inicializa onda inicial do modo Missões uma única vez
  useEffect(() => {
    if (simRef.current.raiders.length === 0) {
      spawnRaiderWave(3, false);
    }
  }, [spawnRaiderWave]);

  const startPlayerPunch = useCallback(
    (kind: 'jab' | 'hook' | 'uppercut') => {
      const sim = simRef.current;
      const p = sim.arenaPlayer;
      if (p.state === 'ko' || p.state === 'hit') return;
      if (p.state === 'jab' || p.state === 'hook' || p.state === 'uppercut') return;
      const spec = MELEE_ACTIONS[kind];
      if (p.stamina < spec.stamina * 0.5) {
        spawnCallout(p.x, ARENA_FLOOR_Y - 175, 'SEM FÔLEGO!', '#94a3b8', 0.9);
        return;
      }

      const willCrit = snapshotRef.current.forceCrit || p.critCharge >= 100 || Math.random() < 0.2;
      if (p.critCharge >= 100) p.critCharge = 0;

      p.stamina = Math.max(0, p.stamina - spec.stamina);
      p.state = kind;
      p.stateTimer = 0;
      p.stateDur = spec.dur;
      p.hasHitApplied = false;
      p.activeCrit = willCrit;
      playPunchSfx(kind);
    },
    [spawnCallout],
  );

  const startPlayerDodge = useCallback(() => {
    const sim = simRef.current;
    if (snapshotRef.current.mode === 'arena') {
      const p = sim.arenaPlayer;
      if (p.state === 'ko' || p.state === 'dodge') return;
      p.state = 'dodge';
      p.stateTimer = 0;
      p.stateDur = 0.34;
      p.stamina = Math.max(0, p.stamina - 10);
      playPunchSfx('dodge');
    } else {
      const g = sim.gunPlayer;
      if (g.state === 'ko' || g.dodgeTimer > 0) return;
      g.dodgeTimer = 0.34;
      g.dodgeDir = keysRef.current.KeyA || keysRef.current.ArrowLeft ? -1 : keysRef.current.KeyD || keysRef.current.ArrowRight ? 1 : (-g.dir as 1 | -1);
      g.state = 'dodge';
      playPunchSfx('dodge');
    }
  }, []);

  const triggerReload = useCallback(() => {
    const sim = simRef.current;
    const g = sim.gunPlayer;
    const w = snapshotRef.current.weaponId;
    const spec = WEAPON_SPECS[w];
    if (g.reloadTimer > 0 || g.ammo[w] >= spec.magSize || g.state === 'ko') return;
    g.reloadTimer = spec.reloadSec;
    g.reloadTotal = spec.reloadSec;
    g.state = 'reload';
    playGunSfx('reload');
    spawnCallout(g.x, MISSION_FLOOR_Y - 175, 'RECARREGANDO...', '#38bdf8', 0.9);
  }, [spawnCallout]);

  const firePlayerGun = useCallback(() => {
    const sim = simRef.current;
    const g = sim.gunPlayer;
    const w = snapshotRef.current.weaponId;
    const spec = WEAPON_SPECS[w];
    if (g.state === 'ko' || g.dodgeTimer > 0 || g.reloadTimer > 0 || g.fireCooldown > 0) return;
    if (g.ammo[w] <= 0) {
      g.fireCooldown = 0.25;
      playGunSfx('empty');
      triggerReload();
      return;
    }

    g.ammo[w] -= 1;
    g.fireCooldown = spec.fireCooldown;
    g.recoil = 1;
    g.muzzleFlash = 1;

    const isCrit = snapshotRef.current.forceCrit || g.critCharge >= 100 || Math.random() < 0.16;
    if (g.critCharge >= 100) g.critCharge = 0;

    playGunSfx(w);
    triggerShake(w === 'shotgun' ? 9 : 4.5, w === 'shotgun' ? 5 : 2.5, 0.1);

    const mx = g.lastAnchors.muzzleX;
    const my = g.lastAnchors.muzzleY;
    const dx = mouseRef.current.x - g.lastAnchors.shoulderX;
    const dy = mouseRef.current.y - g.lastAnchors.shoulderY;
    const baseAngle = Math.atan2(dy, dx);

    for (let i = 0; i < spec.pellets; i++) {
      const ang = baseAngle + (Math.random() - 0.5) * spec.spreadRad;
      sim.projectiles.push({
        x: mx,
        y: my,
        vx: Math.cos(ang) * spec.projectileSpeed,
        vy: Math.sin(ang) * spec.projectileSpeed,
        fromPlayer: true,
        dmg: isCrit ? spec.critDmg : spec.dmg,
        isCrit,
        color: isCrit ? '#fef08a' : spec.tracerColor,
        knockback: spec.knockback,
        life: 1.2,
      });
    }

    // Estojo de munição ejetado
    sim.casings.push({
      x: g.lastAnchors.ejectX,
      y: g.lastAnchors.ejectY,
      vx: -g.dir * (55 + Math.random() * 55),
      vy: -135 - Math.random() * 65,
      angle: Math.random() * Math.PI,
      vAngle: (Math.random() - 0.5) * 18,
      bounces: 0,
      color: w === 'shotgun' ? '#dc2626' : '#f59e0b',
      life: 1.8,
    });

    if (g.ammo[w] === 0) {
      setTimeout(() => {
        if (snapshotRef.current.mode === 'armas') triggerReload();
      }, 220);
    }
  }, [triggerReload, triggerShake]);

  // Listeners globais de teclado isolados de inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      if (
        ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)
      ) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;

      if (e.repeat) return;
      const curMode = snapshotRef.current.mode;

      if (curMode === 'arena') {
        if (e.code === 'KeyJ') startPlayerPunch('jab');
        else if (e.code === 'KeyK') startPlayerPunch('hook');
        else if (e.code === 'KeyU') startPlayerPunch('uppercut');
        else if (e.code === 'Space') startPlayerDodge();
        else if (e.code === 'KeyR') resetArenaFight();
        else if (e.code === 'KeyH') {
          const p = simRef.current.arenaPlayer;
          if (p.state !== 'ko') {
            p.hp = Math.max(0, p.hp - 18);
            p.state = p.hp <= 0 ? 'ko' : 'hit';
            p.stateTimer = 0;
            p.stateDur = 0.35;
            p.hitFlash = 1;
            playHitImpactSfx(p.hp <= 0 ? 'ko' : 'hit');
            triggerShake(6, 4, 0.14);
            spawnCallout(p.x, ARENA_FLOOR_Y - 170, '-18', '#ef4444', 1);
          }
        } else if (e.code === 'KeyO') {
          const foe = simRef.current.arenaEnemy;
          foe.hp = 0;
          foe.state = 'ko';
          foe.stateTimer = 0;
          foe.stateDur = 1.6;
          foe.koLockTimer = 2.6;
          foe.hitFlash = 1;
          simRef.current.hitstop = 0.16;
          simRef.current.critFlashAlpha = 0.5;
          triggerShake(12, 8, 0.25);
          playHitImpactSfx('ko');
          spawnShockwave(foe.x, ARENA_FLOOR_Y - 105, 110, '#fbbf24', 6);
          spawnCallout(foe.x, ARENA_FLOOR_Y - 185, 'K.O.!', '#fbbf24', 1.55);
        }
      } else {
        if (e.code === 'Digit1') setWeaponId('pistol');
        else if (e.code === 'Digit2') setWeaponId('shotgun');
        else if (e.code === 'Digit3') setWeaponId('rifle');
        else if (e.code === 'KeyR') triggerReload();
        else if (e.code === 'Space') startPlayerDodge();
        else if (e.code === 'KeyJ') firePlayerGun();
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
  }, [
    firePlayerGun,
    resetArenaFight,
    spawnCallout,
    spawnShockwave,
    startPlayerDodge,
    startPlayerPunch,
    triggerReload,
    triggerShake,
  ]);

  // Loop principal 60fps Canvas 2D
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAccum = 0;

    const applyArenaHit = (
      attacker: ArenaFighterRuntime,
      defender: ArenaFighterRuntime,
      kind: 'jab' | 'hook' | 'uppercut',
      isPlayerAttacking: boolean,
    ) => {
      const spec = MELEE_ACTIONS[kind];
      const dist = Math.abs(defender.x - attacker.x);
      if (dist > spec.reach || defender.state === 'ko') return;

      const impactX = (attacker.x + defender.x) / 2 + attacker.dir * 8;
      const impactY =
        kind === 'uppercut'
          ? ARENA_FLOOR_Y - 140
          : kind === 'hook'
          ? ARENA_FLOOR_Y - 130
          : ARENA_FLOOR_Y - 122;

      // Esquiva anula golpe
      if (defender.state === 'dodge' && defender.stateTimer < 0.28) {
        spawnCallout(defender.x, ARENA_FLOOR_Y - 180, 'ESQUIVA!', '#38bdf8', 1.05);
        simRef.current.lastEvent = isPlayerAttacking
          ? 'Oponente esquivou do golpe!'
          : 'Você esquivou no timing exato!';
        return;
      }

      const isBlocked = defender.state === 'block';
      const isCrit = attacker.activeCrit && !isBlocked;
      let dmg: number = spec.dmg;
      if (isBlocked) dmg = Math.max(2, Math.round(spec.dmg * 0.25));
      else if (isCrit) dmg = Math.round(spec.dmg * 2.1);

      defender.hp = Math.max(0, defender.hp - dmg);
      defender.hitFlash = isBlocked ? 0.25 : 1;

      if (!isBlocked) {
        defender.x = clamp(defender.x + attacker.dir * (isCrit ? 34 : 18), 115, CANVAS_W - 115);
        attacker.comboCount += 1;
        attacker.comboResetTimer = 1.65;
        attacker.critCharge = Math.min(100, attacker.critCharge + spec.critGain);
      }

      if (defender.hp <= 0) {
        defender.state = 'ko';
        defender.stateTimer = 0;
        defender.stateDur = 1.8;
        defender.koLockTimer = 2.8;
        simRef.current.hitstop = 0.16;
        simRef.current.critFlashAlpha = 0.52;
        triggerShake(attacker.dir * 12, 8, 0.26);
        playHitImpactSfx('ko');
        spawnShockwave(impactX, impactY, 120, '#fbbf24', 6);
        spawnSparks(impactX, impactY, 26, '#fbbf24', attacker.dir, 260);
        spawnCallout(defender.x, ARENA_FLOOR_Y - 185, 'K.O.!', '#fbbf24', 1.6);
        simRef.current.lastEvent = isPlayerAttacking
          ? 'NOCAUTE! Vitória absoluta no ringue!'
          : 'Você foi nocauteado! Recuperando em 3s...';
        return;
      }

      if (isBlocked) {
        simRef.current.hitstop = 0.03;
        triggerShake(attacker.dir * 3, 2, 0.08);
        playHitImpactSfx('block');
        spawnShockwave(impactX, impactY, 42, '#38bdf8', 3);
        spawnSparks(impactX, impactY, 8, '#93c5fd', attacker.dir, 140);
        spawnCallout(defender.x, ARENA_FLOOR_Y - 172, `BLOQUEIO -${dmg}`, '#38bdf8', 0.95);
        simRef.current.lastEvent = 'Golpe absorvido pela guarda fechada!';
      } else if (isCrit) {
        defender.state = 'hit';
        defender.stateTimer = 0;
        defender.stateDur = 0.38;
        simRef.current.hitstop = 0.115;
        simRef.current.critFlashAlpha = 0.42;
        triggerShake(attacker.dir * 11, 7, 0.2);
        playHitImpactSfx('crit');
        spawnShockwave(impactX, impactY, 96, '#fbbf24', 5);
        spawnShockwave(impactX, impactY, 64, '#fef08a', 3);
        spawnSparks(impactX, impactY, 22, '#fef08a', attacker.dir, 250);
        spawnCallout(defender.x, ARENA_FLOOR_Y - 184, `CRÍTICO! -${dmg}`, '#fbbf24', 1.38);
        simRef.current.lastEvent = `IMPACTO CRÍTICO com ${kind.toUpperCase()} (-${dmg} HP)!`;
      } else {
        defender.state = 'hit';
        defender.stateTimer = 0;
        defender.stateDur = 0.25;
        simRef.current.hitstop = 0.045;
        triggerShake(attacker.dir * 5.5, 3.5, 0.12);
        playHitImpactSfx('hit');
        spawnShockwave(impactX, impactY, 54, '#f87171', 3);
        spawnSparks(impactX, impactY, 12, '#fb923c', attacker.dir, 180);
        spawnCallout(defender.x, ARENA_FLOOR_Y - 172, `-${dmg}`, '#f87171', 1.05);
        simRef.current.lastEvent = `${kind.toUpperCase()} conectado (-${dmg} HP · Combo x${attacker.comboCount})`;
      }
    };

    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const snap = snapshotRef.current;
      const sim = simRef.current;

      // Shake & hitstop decaem em tempo real (sem ficar preso no slowMo)
      if (sim.shakeTime > 0) {
        sim.shakeTime = Math.max(0, sim.shakeTime - rawDt);
      } else {
        sim.shakeX = 0;
        sim.shakeY = 0;
      }
      sim.critFlashAlpha = Math.max(0, sim.critFlashAlpha - rawDt * 2.8);

      let dt = rawDt * snap.slowMo;
      if (sim.hitstop > 0) {
        sim.hitstop = Math.max(0, sim.hitstop - rawDt);
        dt = rawDt * 0.04; // quase congelado durante impacto crítico!
      }
      sim.timeSec += dt;

      // Atualiza partículas, shockwaves, estojos, tracers e callouts
      sim.particles = sim.particles.filter((pt) => {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.gravity * dt;
        pt.life -= dt;
        return pt.life > 0;
      });
      sim.shockwaves = sim.shockwaves.filter((sw) => {
        sw.life -= dt;
        const p = 1 - sw.life / sw.maxLife;
        sw.radius = 8 + (sw.maxRadius - 8) * p;
        return sw.life > 0;
      });
      sim.callouts = sim.callouts.filter((co) => {
        co.y += co.vy * dt;
        co.vy *= 0.94;
        co.life -= dt;
        return co.life > 0;
      });
      sim.tracers = sim.tracers.filter((tr) => {
        tr.life -= dt;
        return tr.life > 0;
      });
      sim.casings = sim.casings.filter((cs) => {
        cs.x += cs.vx * dt;
        cs.y += cs.vy * dt;
        cs.vy += 680 * dt;
        cs.angle += cs.vAngle * dt;
        const floor = snap.mode === 'arena' ? ARENA_FLOOR_Y : MISSION_FLOOR_Y;
        if (cs.y >= floor - 2) {
          cs.y = floor - 2;
          if (cs.bounces < 2) {
            cs.vy = -Math.abs(cs.vy) * 0.42;
            cs.vx *= 0.65;
            cs.bounces += 1;
            if (cs.bounces === 1) playGunSfx('shell');
          } else {
            cs.vy = 0;
            cs.vx *= 0.85;
            cs.vAngle = 0;
          }
        }
        cs.life -= dt;
        return cs.life > 0;
      });

      if (snap.mode === 'arena') {
        const p = sim.arenaPlayer;
        const e = sim.arenaEnemy;
        const k = keysRef.current;

        p.hitFlash = Math.max(0, p.hitFlash - rawDt * 4.5);
        e.hitFlash = Math.max(0, e.hitFlash - rawDt * 4.5);
        p.trailHp += (p.hp - p.trailHp) * Math.min(1, rawDt * 4.2);
        e.trailHp += (e.hp - e.trailHp) * Math.min(1, rawDt * 4.2);

        if (p.comboResetTimer > 0) {
          p.comboResetTimer -= dt;
          if (p.comboResetTimer <= 0) p.comboCount = 0;
        }
        if (e.comboResetTimer > 0) {
          e.comboResetTimer -= dt;
          if (e.comboResetTimer <= 0) e.comboCount = 0;
        }

        // Auto-respawn após K.O.
        if (e.state === 'ko') {
          e.stateTimer += dt;
          e.koLockTimer -= dt;
          if (e.koLockTimer <= 0) {
            e.hp = e.maxHp;
            e.trailHp = e.maxHp;
            e.state = 'idle';
            e.x = 620;
            spawnCallout(e.x, ARENA_FLOOR_Y - 175, 'NOVO ROUND!', '#22c55e', 1.15);
          }
        }
        if (p.state === 'ko') {
          p.stateTimer += dt;
          p.koLockTimer -= dt;
          if (p.koLockTimer <= 0) {
            p.hp = p.maxHp;
            p.trailHp = p.maxHp;
            p.state = 'idle';
            p.x = 340;
          }
        }

        // Jogador na Arena
        if (p.state !== 'ko') {
          p.dir = e.x >= p.x ? 1 : -1;
          const isBlocking = Boolean(k.KeyL);
          const isAttacking = p.state === 'jab' || p.state === 'hook' || p.state === 'uppercut';

          if (isAttacking || p.state === 'dodge' || p.state === 'hit') {
            p.stateTimer += dt;
            if (isAttacking && !p.hasHitApplied) {
              const spec = MELEE_ACTIONS[p.state as 'jab' | 'hook' | 'uppercut'];
              if (p.stateTimer >= p.stateDur * spec.hitAt) {
                p.hasHitApplied = true;
                applyArenaHit(p, e, p.state as 'jab' | 'hook' | 'uppercut', true);
              }
            }
            if (p.state === 'dodge') {
              p.x = clamp(p.x - p.dir * 165 * dt, 105, CANVAS_W - 105);
            }
            if (p.stateTimer >= p.stateDur) {
              p.state = isBlocking ? 'block' : 'idle';
              p.stateTimer = 0;
            }
          } else {
            p.stamina = Math.min(p.maxStamina, p.stamina + 20 * dt);
            if (isBlocking) {
              p.state = 'block';
            } else {
              let moveDir = 0;
              if (k.KeyA || k.ArrowLeft) moveDir -= 1;
              if (k.KeyD || k.ArrowRight) moveDir += 1;
              if (moveDir !== 0) {
                p.x = clamp(p.x + moveDir * 175 * dt, 105, CANVAS_W - 105);
                p.state = 'walk';
              } else {
                p.state = 'idle';
              }
            }
          }
        }

        // Oponente na Arena (IA Sparring)
        if (e.state !== 'ko') {
          e.dir = p.x <= e.x ? -1 : 1;
          const isAttacking = e.state === 'jab' || e.state === 'hook' || e.state === 'uppercut';
          if (isAttacking || e.state === 'hit' || e.state === 'dodge') {
            e.stateTimer += dt;
            if (isAttacking && !e.hasHitApplied) {
              const spec = MELEE_ACTIONS[e.state as 'jab' | 'hook' | 'uppercut'];
              if (e.stateTimer >= e.stateDur * spec.hitAt) {
                e.hasHitApplied = true;
                applyArenaHit(e, p, e.state as 'jab' | 'hook' | 'uppercut', false);
              }
            }
            if (e.state === 'dodge') {
              e.x = clamp(e.x - e.dir * 150 * dt, 105, CANVAS_W - 105);
            }
            if (e.stateTimer >= e.stateDur) {
              e.state = 'idle';
              e.stateTimer = 0;
            }
          } else if (snap.autoSparring && p.state !== 'ko') {
            e.stamina = Math.min(e.maxStamina, e.stamina + 16 * dt);
            const dist = Math.abs(e.x - p.x);
            e.aiDecisionTimer -= dt;

            if (dist > 105) {
              e.x = clamp(e.x + e.dir * 125 * dt, 105, CANVAS_W - 105);
              e.state = 'walk';
            } else if (e.aiDecisionTimer <= 0) {
              e.aiDecisionTimer = 0.55 + Math.random() * 0.7;
              const roll = Math.random();
              if (roll < 0.25) {
                e.state = 'block';
                e.stateDur = 0.48;
                e.stateTimer = 0;
              } else if (roll < 0.4) {
                e.state = 'dodge';
                e.stateDur = 0.34;
                e.stateTimer = 0;
                playPunchSfx('dodge');
              } else {
                const pick: 'jab' | 'hook' | 'uppercut' =
                  roll < 0.68 ? 'jab' : roll < 0.88 ? 'hook' : 'uppercut';
                e.state = pick;
                e.stateTimer = 0;
                e.stateDur = MELEE_ACTIONS[pick].dur * 1.15; // leve telegrafia legível
                e.hasHitApplied = false;
                e.activeCrit = e.critCharge >= 100 || Math.random() < 0.14;
                if (e.critCharge >= 100) e.critCharge = 0;
                playPunchSfx(pick);
              }
            } else if (e.state === 'block') {
              e.stateTimer += dt;
              if (e.stateTimer >= e.stateDur) e.state = 'idle';
            } else {
              e.state = 'idle';
            }
          } else {
            e.state = 'idle';
          }
        }
      } else {
        // ============================================================
        // MODO ARMAS & TIRO (MISSÕES SUBTERRÂNEAS)
        // ============================================================
        const g = sim.gunPlayer;
        const k = keysRef.current;
        const w = snap.weaponId;
        const spec = WEAPON_SPECS[w];

        g.hitFlash = Math.max(0, g.hitFlash - rawDt * 4.5);
        g.trailHp += (g.hp - g.trailHp) * Math.min(1, rawDt * 4.2);
        g.fireCooldown = Math.max(0, g.fireCooldown - dt);
        g.recoil = Math.max(0, g.recoil - dt * 8.5);
        g.muzzleFlash = Math.max(0, g.muzzleFlash - dt * 13);

        if (g.state !== 'ko') {
          // Direção para o cursor
          g.dir = mouseRef.current.x >= g.x ? 1 : -1;

          // Tiro automático segurando o botão com Carabina ou clique contínuo
          if ((mouseRef.current.down || k.KeyJ) && w === 'rifle') {
            firePlayerGun();
          }

          if (g.reloadTimer > 0) {
            g.reloadTimer -= dt;
            g.state = 'reload';
            if (g.reloadTimer <= 0) {
              g.reloadTimer = 0;
              g.ammo[w] = spec.magSize;
              g.state = 'idle';
              spawnCallout(g.x, MISSION_FLOOR_Y - 172, 'CARREGADO!', '#22c55e', 0.95);
            }
          } else if (g.dodgeTimer > 0) {
            g.dodgeTimer -= dt;
            g.state = 'dodge';
            g.x = clamp(g.x + g.dodgeDir * 285 * dt, 58, CANVAS_W - 58);
            if (g.dodgeTimer <= 0) {
              g.dodgeTimer = 0;
              g.state = 'idle';
            }
          } else {
            const crouching = Boolean(k.KeyS || k.ArrowDown);
            let moveDir = 0;
            if (k.KeyA || k.ArrowLeft) moveDir -= 1;
            if (k.KeyD || k.ArrowRight) moveDir += 1;

            if (crouching) {
              g.state = 'crouch';
              if (moveDir !== 0) g.x = clamp(g.x + moveDir * 95 * dt, 58, CANVAS_W - 58);
            } else if (moveDir !== 0) {
              const sprinting = Boolean(k.ShiftLeft || k.ShiftRight);
              g.x = clamp(g.x + moveDir * (sprinting ? 235 : 145) * dt, 58, CANVAS_W - 58);
              g.state = sprinting ? 'run' : 'walk';
            } else {
              g.state = g.muzzleFlash > 0.15 ? 'fire' : 'idle';
            }
          }
        } else {
          // Respawn automático após K.O. em missão
          g.dodgeTimer += dt;
          if (g.dodgeTimer > 2.2) {
            g.hp = g.maxHp;
            g.trailHp = g.maxHp;
            g.dodgeTimer = 0;
            g.state = 'idle';
            spawnCallout(g.x, MISSION_FLOOR_Y - 175, 'RECUPERADO!', '#22c55e', 1.1);
          }
        }

        // Atualiza Saqueadores (Raiders)
        sim.raiders = sim.raiders.filter((r) => {
          r.hitFlash = Math.max(0, r.hitFlash - rawDt * 5);
          r.recoil = Math.max(0, r.recoil - dt * 8);
          r.muzzleFlash = Math.max(0, r.muzzleFlash - dt * 12);
          r.trailHp += (r.hp - r.trailHp) * Math.min(1, rawDt * 4.5);

          if (r.state === 'ko') {
            r.stateTimer += dt;
            r.koTimer += dt;
            return r.koTimer < 1.3;
          }

          r.dir = g.x >= r.x ? 1 : -1;
          const dist = Math.abs(r.x - g.x);
          if (r.state === 'hit') {
            r.stateTimer += dt;
            if (r.stateTimer >= r.stateDur) {
              r.state = 'idle';
              r.stateTimer = 0;
            }
          } else if (dist > r.preferredRange) {
            r.x = clamp(r.x + r.dir * r.aiSpeed * dt, 100, CANVAS_W - 40);
            r.state = 'walk';
          } else {
            r.state = 'idle';
          }

          if (snap.enemiesShoot && g.state !== 'ko' && r.state !== 'hit') {
            r.fireCooldown -= dt;
            if (r.fireCooldown <= 0.45 && r.fireCooldown > 0) {
              r.aimTelegraph = 1 - r.fireCooldown / 0.45;
            } else {
              r.aimTelegraph = 0;
            }
            if (r.fireCooldown <= 0) {
              r.fireCooldown = 1.6 + Math.random() * 1.1;
              r.aimTelegraph = 0;
              r.recoil = 1;
              r.muzzleFlash = 1;
              playGunSfx(r.weapon);
              const shoulderX = r.x + r.dir * 8;
              const shoulderY = MISSION_FLOOR_Y - 110;
              const targetY = MISSION_FLOOR_Y - (g.state === 'crouch' ? 76 : 108);
              const ang = Math.atan2(targetY - shoulderY, g.x - shoulderX) + (Math.random() - 0.5) * 0.08;
              sim.projectiles.push({
                x: shoulderX + r.dir * 38,
                y: shoulderY,
                vx: Math.cos(ang) * 690,
                vy: Math.sin(ang) * 690,
                fromPlayer: false,
                dmg: 14,
                isCrit: false,
                color: '#ef4444',
                knockback: 10,
                life: 1.6,
              });
            }
          }
          return true;
        });

        // Colisão e movimentação dos projéteis
        const nextProjectiles: Projectile[] = [];
        for (const pr of sim.projectiles) {
          const prevX = pr.x;
          const prevY = pr.y;
          pr.x += pr.vx * dt;
          pr.y += pr.vy * dt;
          pr.life -= dt;

          // Rastro luminoso do projétil
          sim.tracers.push({
            x0: prevX,
            y0: prevY,
            x1: pr.x,
            y1: pr.y,
            color: pr.color,
            width: pr.isCrit ? 3.5 : 2.2,
            life: 0.065,
            maxLife: 0.065,
          });

          let consumed = pr.life <= 0 || pr.x < 0 || pr.x > CANVAS_W || pr.y < 30 || pr.y > MISSION_FLOOR_Y;

          // Checa colisão com cobertura (caixas/tambores protegem disparos inimigos ou tiros muito baixos)
          if (!consumed) {
            for (const cov of COVER_LAYOUT) {
              const halfW = cov.width * 0.42;
              const topY = MISSION_FLOOR_Y - cov.targetH;
              if (
                Math.abs(pr.x - cov.x) <= halfW &&
                pr.y >= topY &&
                pr.y <= MISSION_FLOOR_Y
              ) {
                // Projétil do player só bate na caixa se ele estiver atirando de dentro/para baixo na cobertura distante
                const playerBehindThis = Math.abs(g.x - cov.x) < 42 && pr.fromPlayer;
                if (!playerBehindThis) {
                  consumed = true;
                  spawnSparks(
                    pr.x,
                    pr.y,
                    6,
                    cov.kind === 'crate' ? '#d97706' : '#94a3b8',
                    pr.vx > 0 ? -1 : 1,
                    120,
                  );
                  break;
                }
              }
            }
          }

          if (!consumed && pr.fromPlayer) {
            for (const r of sim.raiders) {
              if (r.state === 'ko') continue;
              const bodyTop = MISSION_FLOOR_Y - 156;
              const headBottom = MISSION_FLOOR_Y - 118;
              if (Math.abs(pr.x - r.x) <= 24 && pr.y >= bodyTop && pr.y <= MISSION_FLOOR_Y - 10) {
                consumed = true;
                const isHeadshot = pr.y <= headBottom;
                const finalCrit = pr.isCrit || isHeadshot;
                const finalDmg = finalCrit && !pr.isCrit ? Math.round(pr.dmg * 1.9) : pr.dmg;

                r.hp = Math.max(0, r.hp - finalDmg);
                r.hitFlash = 1;
                r.x = clamp(r.x + Math.sign(pr.vx) * pr.knockback * 0.35, 65, CANVAS_W - 35);
                g.critCharge = Math.min(100, g.critCharge + (isHeadshot ? 30 : 14));

                spawnSparks(
                  pr.x,
                  pr.y,
                  finalCrit ? 16 : 8,
                  finalCrit ? '#fef08a' : '#f87171',
                  Math.sign(pr.vx),
                  finalCrit ? 240 : 150,
                );

                if (r.hp <= 0) {
                  r.state = 'ko';
                  r.stateTimer = 0;
                  r.stateDur = 1.1;
                  g.kills += 1;
                  sim.hitstop = finalCrit ? 0.08 : 0.035;
                  playHitImpactSfx(finalCrit ? 'crit' : 'ko');
                  spawnShockwave(pr.x, pr.y, finalCrit ? 70 : 48, '#fbbf24', 4);
                  spawnCallout(
                    r.x,
                    MISSION_FLOOR_Y - 178,
                    isHeadshot ? `HEADSHOT! -${finalDmg}` : `ELIMINADO -${finalDmg}`,
                    '#fbbf24',
                    1.3,
                  );
                  sim.lastEvent = `Saqueador abatido (${isHeadshot ? 'Headshot!' : 'Tiro certeiro'}) · Abates: ${g.kills}`;
                } else {
                  r.state = 'hit';
                  r.stateTimer = 0;
                  r.stateDur = 0.16;
                  playHitImpactSfx(finalCrit ? 'crit' : 'hit');
                  if (finalCrit) {
                    sim.critFlashAlpha = Math.max(sim.critFlashAlpha, 0.25);
                    spawnShockwave(pr.x, pr.y, 52, '#fef08a', 3);
                  }
                  spawnCallout(
                    r.x,
                    MISSION_FLOOR_Y - 168,
                    finalCrit ? `CRÍTICO! -${finalDmg}` : `-${finalDmg}`,
                    finalCrit ? '#fbbf24' : '#f87171',
                    finalCrit ? 1.2 : 0.95,
                  );
                }
                break;
              }
            }
          } else if (!consumed && !pr.fromPlayer && g.state !== 'ko') {
            // Projétil inimigo contra player (agachar atrás de cobertura protege!)
            const pHeight = g.state === 'crouch' ? 92 : 152;
            const pTop = MISSION_FLOOR_Y - pHeight;
            if (Math.abs(pr.x - g.x) <= 20 && pr.y >= pTop && pr.y <= MISSION_FLOOR_Y - 12) {
              if (g.dodgeTimer > 0) {
                consumed = true;
                spawnCallout(g.x, MISSION_FLOOR_Y - 165, 'ESQUIVA!', '#38bdf8', 0.95);
              } else {
                consumed = true;
                g.hp = Math.max(0, g.hp - pr.dmg);
                g.hitFlash = 1;
                playHitImpactSfx(g.hp <= 0 ? 'ko' : 'hit');
                triggerShake(-Math.sign(pr.vx) * 5, 3, 0.12);
                spawnSparks(pr.x, pr.y, 7, '#ef4444', Math.sign(pr.vx), 140);
                spawnCallout(g.x, MISSION_FLOOR_Y - 170, `-${pr.dmg}`, '#ef4444', 1);
                if (g.hp <= 0) {
                  g.state = 'ko';
                  g.dodgeTimer = 0;
                  spawnCallout(g.x, MISSION_FLOOR_Y - 185, 'ABATIDO!', '#ef4444', 1.35);
                }
              }
            }
          }

          if (!consumed) nextProjectiles.push(pr);
        }
        sim.projectiles = nextProjectiles;
      }

      // ============================================================
      // RENDERIZAÇÃO CANVAS 2D
      // ============================================================
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.imageSmoothingEnabled = false;
        ctx.save();
        if (sim.shakeTime > 0) {
          const jx = (Math.random() * 2 - 1) * sim.shakeX;
          const jy = (Math.random() * 2 - 1) * sim.shakeY;
          ctx.translate(jx, jy);
        }

        if (snap.mode === 'arena') {
          drawArenaBackdrop(ctx, sim.timeSec);

          // Sombra de contato & lutadores (player + oponente)
          drawDetailedFighter(ctx, snap.enemyPreset.profile, {
            x: sim.arenaEnemy.x,
            footY: ARENA_FLOOR_Y,
            scale: 4,
            dir: sim.arenaEnemy.dir,
            state: sim.arenaEnemy.state,
            timeSec: sim.timeSec + 0.4,
            actionProgress:
              sim.arenaEnemy.stateDur > 0 ? sim.arenaEnemy.stateTimer / sim.arenaEnemy.stateDur : 0,
            isCrit: sim.arenaEnemy.activeCrit,
            drawBoxingGloves: snap.useGloves,
            hitFlash: sim.arenaEnemy.hitFlash,
          });

          drawDetailedFighter(ctx, snap.playerPreset.profile, {
            x: sim.arenaPlayer.x,
            footY: ARENA_FLOOR_Y,
            scale: 4,
            dir: sim.arenaPlayer.dir,
            state: sim.arenaPlayer.state,
            timeSec: sim.timeSec,
            actionProgress:
              sim.arenaPlayer.stateDur > 0 ? sim.arenaPlayer.stateTimer / sim.arenaPlayer.stateDur : 0,
            isCrit: sim.arenaPlayer.activeCrit,
            drawBoxingGloves: snap.useGloves,
            hitFlash: sim.arenaPlayer.hitFlash,
          });

          drawArenaRopesForeground(ctx);
        } else {
          drawMissionBackdrop(ctx, sim.timeSec);

          // Props de cobertura proporcionais (caixas & tambores)
          for (const cov of COVER_LAYOUT) {
            const img = cov.kind === 'crate' ? coverImagesRef.current.crate : coverImagesRef.current.drum;
            if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
              const drawW = Math.round(cov.targetH * (img.naturalWidth / img.naturalHeight));
              ctx.drawImage(
                img,
                Math.round(cov.x - drawW / 2),
                Math.round(MISSION_FLOOR_Y - cov.targetH),
                drawW,
                cov.targetH,
              );
            } else {
              ctx.fillStyle = cov.kind === 'crate' ? '#78350f' : '#334155';
              ctx.fillRect(Math.round(cov.x - cov.width / 2), Math.round(MISSION_FLOOR_Y - cov.targetH), cov.width, cov.targetH);
            }
          }

          // Saqueadores
          for (const r of sim.raiders) {
            const shoulderY = MISSION_FLOOR_Y - 110;
            const aimRad = Math.atan2(MISSION_FLOOR_Y - 106 - shoulderY, sim.gunPlayer.x - r.x);
            drawDetailedGunner(ctx, r.preset.profile, {
              x: r.x,
              footY: MISSION_FLOOR_Y,
              scale: 3.7,
              dir: r.dir,
              state: r.state,
              timeSec: sim.timeSec + r.id * 0.3,
              weapon: r.weapon,
              aimAngleRad: aimRad,
              actionProgress: r.stateDur > 0 ? r.stateTimer / r.stateDur : 0,
              recoilProgress: r.recoil,
              muzzleFlash: r.muzzleFlash,
              hitFlash: r.hitFlash,
            });

            // Mira laser telegrafando disparo inimigo + barra de HP
            if (r.state !== 'ko') {
              if (r.aimTelegraph > 0.15) {
                ctx.save();
                ctx.strokeStyle = `rgba(239, 68, 68, ${0.25 + r.aimTelegraph * 0.55})`;
                ctx.setLineDash([5, 4]);
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(r.x + r.dir * 26, shoulderY);
                ctx.lineTo(sim.gunPlayer.x, MISSION_FLOOR_Y - (sim.gunPlayer.state === 'crouch' ? 76 : 108));
                ctx.stroke();
                ctx.restore();
              }

              const bw = 54;
              const bx = Math.round(r.x - bw / 2);
              const by = MISSION_FLOOR_Y - 170;
              ctx.fillStyle = 'rgba(10, 12, 18, 0.85)';
              ctx.fillRect(bx - 1, by - 1, bw + 2, 8);
              ctx.fillStyle = '#f8fafc';
              ctx.fillRect(bx, by, Math.round(bw * (r.trailHp / r.maxHp)), 6);
              ctx.fillStyle = '#ef4444';
              ctx.fillRect(bx, by, Math.round(bw * (r.hp / r.maxHp)), 6);
            }
          }

          // Jogador atirador
          const playerShoulderApproxY = MISSION_FLOOR_Y - (sim.gunPlayer.state === 'crouch' ? 76 : 108);
          const aimRad = Math.atan2(mouseRef.current.y - playerShoulderApproxY, mouseRef.current.x - sim.gunPlayer.x);
          sim.gunPlayer.lastAnchors = drawDetailedGunner(ctx, snap.playerPreset.profile, {
            x: sim.gunPlayer.x,
            footY: MISSION_FLOOR_Y,
            scale: 3.85,
            dir: sim.gunPlayer.dir,
            state: sim.gunPlayer.state,
            timeSec: sim.timeSec,
            weapon: snap.weaponId,
            aimAngleRad: aimRad,
            actionProgress:
              sim.gunPlayer.reloadTimer > 0
                ? 1 - sim.gunPlayer.reloadTimer / sim.gunPlayer.reloadTotal
                : sim.gunPlayer.dodgeTimer > 0
                ? 1 - sim.gunPlayer.dodgeTimer / 0.34
                : 0,
            recoilProgress: sim.gunPlayer.recoil,
            muzzleFlash: sim.gunPlayer.muzzleFlash,
            isCritShot: snap.forceCrit || sim.gunPlayer.critCharge >= 100,
            hitFlash: sim.gunPlayer.hitFlash,
          });

          // Barra de recarga acima do jogador
          if (sim.gunPlayer.reloadTimer > 0) {
            const p = 1 - sim.gunPlayer.reloadTimer / sim.gunPlayer.reloadTotal;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(Math.round(sim.gunPlayer.x - 28), MISSION_FLOOR_Y - 176, 56, 7);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(Math.round(sim.gunPlayer.x - 27), MISSION_FLOOR_Y - 175, Math.round(54 * p), 5);
          }

          // Linha tênue de mira + retículo tático no cursor
          if (mouseRef.current.inside) {
            ctx.save();
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
            ctx.setLineDash([4, 6]);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(sim.gunPlayer.lastAnchors.muzzleX, sim.gunPlayer.lastAnchors.muzzleY);
            ctx.lineTo(mouseRef.current.x, mouseRef.current.y);
            ctx.stroke();
            ctx.setLineDash([]);

            const mx = mouseRef.current.x;
            const my = mouseRef.current.y;
            const critReady = snap.forceCrit || sim.gunPlayer.critCharge >= 100;
            ctx.strokeStyle = critReady ? '#fbbf24' : '#38bdf8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(mx, my, 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(mx - 15, my);
            ctx.lineTo(mx - 6, my);
            ctx.moveTo(mx + 6, my);
            ctx.lineTo(mx + 15, my);
            ctx.moveTo(mx, my - 15);
            ctx.lineTo(mx, my - 6);
            ctx.moveTo(mx, my + 6);
            ctx.lineTo(mx, my + 15);
            ctx.stroke();
            ctx.fillStyle = critReady ? '#fef08a' : '#f8fafc';
            ctx.fillRect(Math.round(mx - 1.5), Math.round(my - 1.5), 3, 3);
            ctx.restore();
          }
        }

        // Tracers & Projéteis
        for (const tr of sim.tracers) {
          ctx.save();
          ctx.globalAlpha = clamp(tr.life / tr.maxLife, 0, 1);
          ctx.strokeStyle = tr.color;
          ctx.lineWidth = tr.width;
          ctx.beginPath();
          ctx.moveTo(tr.x0, tr.y0);
          ctx.lineTo(tr.x1, tr.y1);
          ctx.stroke();
          ctx.restore();
        }
        for (const pr of sim.projectiles) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(pr.x - 3), Math.round(pr.y - 1.5), 6, 3);
        }

        // Estojos de cápsula
        for (const cs of sim.casings) {
          ctx.save();
          ctx.translate(cs.x, cs.y);
          ctx.rotate(cs.angle);
          ctx.fillStyle = cs.color;
          ctx.fillRect(-3, -1.5, 6, 3);
          ctx.restore();
        }

        // Ondas de choque & partículas
        for (const sw of sim.shockwaves) {
          ctx.save();
          ctx.globalAlpha = clamp(sw.life / sw.maxLife, 0, 1);
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = sw.lineWidth;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        for (const pt of sim.particles) {
          ctx.save();
          ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
          ctx.fillStyle = pt.color;
          ctx.fillRect(Math.round(pt.x - pt.size / 2), Math.round(pt.y - pt.size / 2), Math.round(pt.size), Math.round(pt.size));
          ctx.restore();
        }

        // Callouts flutuantes (-14, CRÍTICO!, HEADSHOT!, K.O.!)
        for (const co of sim.callouts) {
          ctx.save();
          ctx.globalAlpha = clamp((co.life / co.maxLife) * 1.4, 0, 1);
          ctx.font = `900 ${Math.round(14 * co.scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#090b10';
          ctx.lineWidth = 4;
          ctx.strokeText(co.text, co.x, co.y);
          ctx.fillStyle = co.color;
          ctx.fillText(co.text, co.x, co.y);
          ctx.restore();
        }

        // Flash radial de crítico no frame
        if (sim.critFlashAlpha > 0.01) {
          ctx.fillStyle = `rgba(251, 191, 36, ${sim.critFlashAlpha * 0.45})`;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        }

        // HUD Superior embutido no Canvas (HP, Stamina, Crítico, Munição)
        drawCombatHudOverlay(ctx, snap, sim);

        ctx.restore();
      }

      hudSyncAccum += rawDt;
      if (hudSyncAccum >= 0.08) {
        hudSyncAccum = 0;
        const w = snap.weaponId;
        setHudState({
          ammoCur: sim.gunPlayer.ammo[w],
          ammoMax: WEAPON_SPECS[w].magSize,
          reloading: sim.gunPlayer.reloadTimer > 0,
          kills: sim.gunPlayer.kills,
          wave: sim.gunPlayer.wave,
          activeRaiders: sim.raiders.filter((r) => r.state !== 'ko').length,
          playerHp: snap.mode === 'arena' ? sim.arenaPlayer.hp : sim.gunPlayer.hp,
          enemyHp: sim.arenaEnemy.hp,
          combo: sim.arenaPlayer.comboCount,
          lastEvent: sim.lastEvent,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [firePlayerGun, spawnCallout, spawnShockwave, spawnSparks, triggerShake]);

  return (
    <section className="lib-panel combat-lab-page">
      <div className="combat-top-tabs">
        <div className="combat-mode-pills">
          <button
            type="button"
            className={`combat-mode-btn ${mode === 'arena' ? 'is-active' : ''}`}
            onClick={() => setMode('arena')}
          >
            <Swords size={15} />
            <span>Arena de Boxe Detalhada (Luvas, Golpes & Críticos)</span>
          </button>
          <button
            type="button"
            className={`combat-mode-btn ${mode === 'armas' ? 'is-active' : ''}`}
            onClick={() => setMode('armas')}
          >
            <Crosshair size={15} />
            <span>Combate com Armas & Tiro (Missões Subsolo)</span>
          </button>
        </div>

        <div className="combat-quick-toggles">
          <div className="combat-slowmo-group" title="Velocidade de simulação para analisar quadros de ataque">
            {[1, 0.5, 0.25].map((v) => (
              <button
                key={v}
                type="button"
                className={`lib-btn ${slowMo === v ? 'is-primary' : ''}`}
                onClick={() => setSlowMo(v as 1 | 0.5 | 0.25)}
              >
                {v === 1 ? '1×' : `${v}× Lento`}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`lib-btn ${muted ? '' : 'is-primary'}`}
            onClick={() => {
              const next = !muted;
              setMuted(next);
              setCombatAudioMuted(next);
            }}
            title="Ligar ou silenciar efeitos sonoros procedurais de combate"
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            <span>{muted ? 'Mudo' : 'Som'}</span>
          </button>
        </div>
      </div>

      {/* Palco 2D Interativo */}
      <div className={`pg-stage-wrap ${mode === 'armas' ? 'is-aiming' : ''}`}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="pg-canvas"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
            mouseRef.current.y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
            mouseRef.current.inside = true;
          }}
          onMouseLeave={() => {
            mouseRef.current.inside = false;
            mouseRef.current.down = false;
          }}
          onMouseDown={(e) => {
            if (e.button !== 0) return;
            const rect = e.currentTarget.getBoundingClientRect();
            mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
            mouseRef.current.y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
            mouseRef.current.down = true;
            if (mode === 'armas') {
              firePlayerGun();
            } else {
              startPlayerPunch('jab');
            }
          }}
          onMouseUp={() => {
            mouseRef.current.down = false;
          }}
        />
        <div className="pg-hud-overlay">
          <span className="lib-badge">
            {mode === 'arena' ? 'ARENA D03 · BOXE' : `TÚNEL DE MISSÃO · ONDA ${hudState.wave}`}
          </span>
          <span className="combat-hud-event">{hudState.lastEvent}</span>
        </div>
      </div>

      {/* Painel de Ações e Controles abaixo do palco */}
      {mode === 'arena' ? (
        <div className="combat-controls-grid">
          <div className="combat-action-group">
            <span className="combat-group-label">Golpes & Defesa (Teclado ou Clique)</span>
            <div className="combat-btn-row">
              <button type="button" className="lib-btn is-primary" onClick={() => startPlayerPunch('jab')}>
                <Zap size={14} /> Jab [J]
              </button>
              <button type="button" className="lib-btn is-primary" onClick={() => startPlayerPunch('hook')}>
                <Flame size={14} /> Cruzado [K]
              </button>
              <button type="button" className="lib-btn is-primary" onClick={() => startPlayerPunch('uppercut')}>
                <Sparkles size={14} /> Uppercut [U]
              </button>
              <button
                type="button"
                className="lib-btn"
                onMouseDown={() => {
                  keysRef.current.KeyL = true;
                }}
                onMouseUp={() => {
                  keysRef.current.KeyL = false;
                }}
                onMouseLeave={() => {
                  keysRef.current.KeyL = false;
                }}
              >
                <Shield size={14} /> Segurar Bloqueio [L]
              </button>
              <button type="button" className="lib-btn" onClick={startPlayerDodge}>
                Esquiva [Espaço]
              </button>
              <button type="button" className="lib-btn" onClick={resetArenaFight}>
                <RefreshCw size={14} /> Resetar [R]
              </button>
            </div>
          </div>

          <div className="combat-action-group">
            <span className="combat-group-label">Configuração do Ringue & Efeitos</span>
            <div className="combat-btn-row">
              <button
                type="button"
                className={`lib-btn ${forceCrit ? 'is-primary' : ''}`}
                onClick={() => setForceCrit((v) => !v)}
              >
                <Sparkles size={14} />
                {forceCrit ? 'Crítico Forçado: ON' : 'Forçar Crítico: OFF'}
              </button>
              <button
                type="button"
                className={`lib-btn ${autoSparring ? 'is-primary' : ''}`}
                onClick={() => setAutoSparring((v) => !v)}
              >
                {autoSparring ? 'Auto-Sparring: ON' : 'Oponente Parado'}
              </button>
              <button
                type="button"
                className={`lib-btn ${useGloves ? 'is-primary' : ''}`}
                onClick={() => setUseGloves((v) => !v)}
              >
                {useGloves ? 'Luvas de Boxe' : 'Punhos Enfaixados'}
              </button>

              <label className="combat-inline-select">
                <span>Oponente:</span>
                <select
                  className="lib-select"
                  value={enemyId}
                  onChange={(e) => setEnemyId(e.target.value)}
                >
                  {LIBRARY_CHARACTERS.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>
      ) : (
        <div className="combat-controls-grid">
          <div className="combat-action-group">
            <span className="combat-group-label">Arsenal Subterrâneo & Ações Táticas</span>
            <div className="combat-btn-row">
              {(Object.keys(WEAPON_SPECS) as WeaponId[]).map((wid) => {
                const w = WEAPON_SPECS[wid];
                return (
                  <button
                    key={wid}
                    type="button"
                    className={`lib-btn ${weaponId === wid ? 'is-primary' : ''}`}
                    onClick={() => setWeaponId(wid)}
                    title={w.subtitle}
                  >
                    <span>[{w.keyHint}] {w.name}</span>
                  </button>
                );
              })}
              <button type="button" className="lib-btn" onClick={triggerReload}>
                Recarregar [R] ({hudState.reloading ? '...' : `${hudState.ammoCur}/${hudState.ammoMax}`})
              </button>
              <button type="button" className="lib-btn" onClick={startPlayerDodge}>
                Esquiva [Espaço]
              </button>
            </div>
          </div>

          <div className="combat-action-group">
            <span className="combat-group-label">
              Controles: A/D mover · S agachar atrás da caixa · Mouse/Clique ou J atirar · Onda: {hudState.activeRaiders} vivos
            </span>
            <div className="combat-btn-row">
              <button
                type="button"
                className={`lib-btn ${forceCrit ? 'is-primary' : ''}`}
                onClick={() => setForceCrit((v) => !v)}
              >
                <Sparkles size={14} />
                {forceCrit ? 'Próximo Tiro Crítico: ON' : 'Crítico Manual: OFF'}
              </button>
              <button
                type="button"
                className={`lib-btn ${enemiesShoot ? 'is-primary' : ''}`}
                onClick={() => setEnemiesShoot((v) => !v)}
              >
                {enemiesShoot ? 'Inimigos Atiram: ON' : 'Modo Alvo (Passivo)'}
              </button>
              <button
                type="button"
                className="lib-btn is-primary"
                onClick={() => spawnRaiderWave(3, true)}
              >
                + Spawnar Onda (3 Saqueadores)
              </button>
              <button type="button" className="lib-btn" onClick={resetMission}>
                <RefreshCw size={14} /> Resetar Missão
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Seletor rápido de personagem controlado */}
      <div className="combat-roster-footer">
        <span className="combat-group-label">Seu Personagem Testado ({playerPreset.name}):</span>
        <div className="pg-roster-strip">
          {LIBRARY_CHARACTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={`pg-roster-chip ${ch.id === playerId ? 'is-active' : ''}`}
              onClick={() => setPlayerId(ch.id)}
              title={`${ch.name} · ${ch.roleLabel}`}
            >
              <MiniRosterChipAvatar preset={ch} />
              <span>{ch.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================
// FUNÇÕES DE CENÁRIO 100% SUBTERRÂNEO
// ============================================================

function drawArenaBackdrop(ctx: CanvasRenderingContext2D, timeSec: number): void {
  // Teto e vigas de aço do Distrito 03 (sem céu externo)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bgGrad.addColorStop(0, '#0a0b10');
  bgGrad.addColorStop(0.55, '#131622');
  bgGrad.addColorStop(1, '#1a120f');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Paredes de tijolo escuro + dutos horizontais ao fundo
  ctx.fillStyle = '#0e111a';
  ctx.fillRect(0, 52, CANVAS_W, 200);
  ctx.fillStyle = '#191d2b';
  for (let x = 0; x < CANVAS_W; x += 120) {
    ctx.fillRect(x, 0, 14, ARENA_FLOOR_Y);
  }
  ctx.fillStyle = '#262b3b';
  ctx.fillRect(0, 48, CANVAS_W, 10);
  ctx.fillRect(0, 118, CANVAS_W, 6);

  // Holofotes superiores da Arena iluminando o ringue
  const spotCenters = [280, 480, 680];
  for (let i = 0; i < spotCenters.length; i++) {
    const cx = spotCenters[i];
    const pulse = 0.08 + Math.sin(timeSec * 1.8 + i) * 0.015;
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(cx - 18, 10, 36, 10);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(cx - 10, 19, 20, 4);

    const cone = ctx.createLinearGradient(cx, 23, cx, ARENA_FLOOR_Y);
    cone.addColorStop(0, `rgba(254, 243, 199, ${pulse * 2.2})`);
    cone.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(cx - 12, 23);
    ctx.lineTo(cx + 12, 23);
    ctx.lineTo(cx + 140, ARENA_FLOOR_Y);
    ctx.lineTo(cx - 140, ARENA_FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Letreiro luminoso traseiro
  ctx.fillStyle = '#1e1b24';
  ctx.fillRect(350, 74, 260, 28);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  ctx.strokeRect(350, 74, 260, 28);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CLUBE SUBSOLO · ARENA D03', 480, 93);

  // Lona & Tablado do Ringue
  ctx.fillStyle = '#25212e';
  ctx.fillRect(60, ARENA_FLOOR_Y - 38, CANVAS_W - 120, 46);
  ctx.fillStyle = '#332d40';
  ctx.fillRect(72, ARENA_FLOOR_Y - 34, CANVAS_W - 144, 34);
  // Borda do tablado abaixo dos pés
  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(54, ARENA_FLOOR_Y + 4, CANVAS_W - 108, 14);
  ctx.fillStyle = '#0d0b10';
  ctx.fillRect(0, ARENA_FLOOR_Y + 18, CANVAS_W, CANVAS_H - (ARENA_FLOOR_Y + 18));

  // Corner posts do ringue atrás
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(74, ARENA_FLOOR_Y - 126, 16, 126);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(CANVAS_W - 90, ARENA_FLOOR_Y - 126, 16, 126);
}

function drawArenaRopesForeground(ctx: CanvasRenderingContext2D): void {
  // Cordas sutilmente abaixo do centro dos lutadores (dá profundidade sem cobrir rosto/golpes)
  const ropeYs = [ARENA_FLOOR_Y - 18, ARENA_FLOOR_Y + 2];
  for (const ry of ropeYs) {
    ctx.fillStyle = 'rgba(20, 16, 23, 0.85)';
    ctx.fillRect(74, ry - 2, CANVAS_W - 148, 5);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
    ctx.fillRect(74, ry - 1, CANVAS_W - 148, 2);
  }
}

function drawMissionBackdrop(ctx: CanvasRenderingContext2D, timeSec: number): void {
  // Corredor de serviço / túnel subterrâneo (zero céu)
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, '#07090e');
  grad.addColorStop(0.7, '#121722');
  grad.addColorStop(1, '#1a202c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Arcos de concreto e tubulações industriais
  ctx.fillStyle = '#181e2c';
  ctx.fillRect(0, 34, CANVAS_W, 14);
  ctx.fillStyle = '#283246';
  ctx.fillRect(0, 48, CANVAS_W, 6);
  ctx.fillStyle = '#422006';
  ctx.fillRect(0, 62, CANVAS_W, 8);

  for (let x = 80; x < CANVAS_W; x += 200) {
    ctx.fillStyle = '#161b26';
    ctx.fillRect(x, 0, 26, MISSION_FLOOR_Y);
    ctx.fillStyle = '#232a3b';
    ctx.fillRect(x + 4, 0, 6, MISSION_FLOOR_Y);

    // Luminária industrial âmbar piscando sutilmente
    const flicker = 0.85 + Math.sin(timeSec * 3.2 + x) * 0.1;
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x - 14, 24, 54, 8);
    ctx.fillStyle = `rgba(251, 191, 36, ${flicker})`;
    ctx.fillRect(x - 8, 31, 42, 4);

    const beam = ctx.createLinearGradient(x + 13, 35, x + 13, MISSION_FLOOR_Y);
    beam.addColorStop(0, `rgba(245, 158, 11, ${0.14 * flicker})`);
    beam.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 10, 35);
    ctx.lineTo(x + 36, 35);
    ctx.lineTo(x + 100, MISSION_FLOOR_Y);
    ctx.lineTo(x - 74, MISSION_FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Porta blindada de acesso ao fundo esquerda
  ctx.fillStyle = '#1e2433';
  ctx.fillRect(36, MISSION_FLOOR_Y - 146, 78, 146);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, MISSION_FLOOR_Y - 146, 78, 146);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(62, MISSION_FLOOR_Y - 160, 26, 6);

  // Piso de concreto marcado com faixa de segurança
  ctx.fillStyle = '#232936';
  ctx.fillRect(0, MISSION_FLOOR_Y - 14, CANVAS_W, 18);
  ctx.fillStyle = '#151922';
  ctx.fillRect(0, MISSION_FLOOR_Y + 4, CANVAS_W, CANVAS_H - (MISSION_FLOOR_Y + 4));
  ctx.fillStyle = '#b45309';
  for (let sx = 0; sx < CANVAS_W; sx += 38) {
    ctx.fillRect(sx, MISSION_FLOOR_Y + 2, 20, 4);
  }
}

function drawCombatHudOverlay(
  ctx: CanvasRenderingContext2D,
  snap: {
    mode: CombatMode;
    playerPreset: LibraryCharacterPreset;
    enemyPreset: LibraryCharacterPreset;
    weaponId: WeaponId;
    forceCrit: boolean;
  },
  sim: {
    arenaPlayer: ArenaFighterRuntime;
    arenaEnemy: ArenaFighterRuntime;
    gunPlayer: GunnerPlayerRuntime;
  },
): void {
  const drawBar = (
    x: number,
    y: number,
    w: number,
    h: number,
    pct: number,
    trailPct: number,
    fillCol: string,
    alignRight = false,
  ) => {
    ctx.fillStyle = 'rgba(8, 10, 16, 0.88)';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);

    const fillW = Math.max(0, Math.round(w * clamp(pct, 0, 1)));
    const trailW = Math.max(fillW, Math.round(w * clamp(trailPct, 0, 1)));
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(alignRight ? x + w - trailW : x, y, trailW, h);
    ctx.fillStyle = fillCol;
    ctx.fillRect(alignRight ? x + w - fillW : x, y, fillW, h);
  };

  ctx.textBaseline = 'top';
  ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';

  if (snap.mode === 'arena') {
    const p = sim.arenaPlayer;
    const e = sim.arenaEnemy;

    // Player esquerda
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`${snap.playerPreset.name.toUpperCase()} (${p.hp}/${p.maxHp})`, 24, 14);
    drawBar(24, 30, 290, 14, p.hp / p.maxHp, p.trailHp / p.maxHp, '#22c55e');
    drawBar(24, 48, 220, 7, p.stamina / p.maxStamina, p.stamina / p.maxStamina, '#38bdf8');
    drawBar(
      24,
      59,
      160,
      6,
      snap.forceCrit ? 1 : p.critCharge / 100,
      snap.forceCrit ? 1 : p.critCharge / 100,
      p.critCharge >= 100 || snap.forceCrit ? '#fbbf24' : '#f59e0b',
    );
    ctx.fillStyle = p.critCharge >= 100 || snap.forceCrit ? '#fef08a' : '#94a3b8';
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      p.critCharge >= 100 || snap.forceCrit ? '⚡ CRÍTICO CARREGADO!' : `Carga Crítico ${Math.round(p.critCharge)}%`,
      192,
      57,
    );

    // Enemy direita
    ctx.textAlign = 'right';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`${snap.enemyPreset.name.toUpperCase()} (${e.hp}/${e.maxHp})`, CANVAS_W - 24, 14);
    drawBar(CANVAS_W - 24 - 290, 30, 290, 14, e.hp / e.maxHp, e.trailHp / e.maxHp, '#ef4444', true);
    drawBar(CANVAS_W - 24 - 220, 48, 220, 7, e.stamina / e.maxStamina, e.stamina / e.maxStamina, '#fb923c', true);

    if (p.comboCount >= 2) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 18px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`COMBO x${p.comboCount}`, CANVAS_W / 2, 22);
    }
  } else {
    const g = sim.gunPlayer;
    const spec = WEAPON_SPECS[snap.weaponId];

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`SAÚDE ${g.hp}/${g.maxHp}`, 24, 14);
    drawBar(24, 30, 240, 13, g.hp / g.maxHp, g.trailHp / g.maxHp, '#22c55e');
    drawBar(
      24,
      47,
      170,
      6,
      snap.forceCrit ? 1 : g.critCharge / 100,
      snap.forceCrit ? 1 : g.critCharge / 100,
      '#fbbf24',
    );
    ctx.fillStyle = '#fef08a';
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      g.critCharge >= 100 || snap.forceCrit ? '⚡ TIRO CRÍTICO PRONTO' : `Crítico ${Math.round(g.critCharge)}% (Headshot = Crítico)`,
      202,
      45,
    );

    // HUD Munição & Abates direita
    ctx.textAlign = 'right';
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`${spec.name.toUpperCase()}`, CANVAS_W - 24, 14);
    ctx.fillStyle = g.reloadTimer > 0 ? '#38bdf8' : g.ammo[snap.weaponId] === 0 ? '#ef4444' : '#f8fafc';
    ctx.font = '900 16px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      g.reloadTimer > 0 ? 'RECARREGANDO...' : `${g.ammo[snap.weaponId]} / ${spec.magSize} BALAS`,
      CANVAS_W - 24,
      30,
    );
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`ONDA ${g.wave} · ABATES: ${g.kills}`, CANVAS_W - 24, 52);
  }
}
