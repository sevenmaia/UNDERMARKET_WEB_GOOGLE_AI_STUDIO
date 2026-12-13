import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Grid,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  UserCheck,
  Zap,
} from 'lucide-react';
import {
  drawUnifiedCharacter,
  drawUnifiedCounterBust,
  type CharacterPose,
  type UnifiedCharacterProfile,
} from '../engine/unifiedCharacter';
import {
  CHARACTER_GROUPS,
  LIBRARY_CHARACTERS,
  type CharacterGroupId,
  type LibraryCharacterPreset,
} from './libraryCatalog';

type PlaygroundSceneMode = 'rua' | 'arena' | 'balcao';
type StreetOverridePose = 'auto' | 'front_idle' | 'back_idle' | 'seated_front';
type CombatAnimState = 'guard' | 'jab' | 'hook' | 'block' | 'hit' | 'ko';

interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const STREET_PROP_SPECS = [
  { key: 'poste', src: '/sprites/rua/poste_praca.png', x: 260, h: 158 },
  { key: 'canteiro', src: '/sprites/rua/canteiro_folhas.png', x: 520, h: 52 },
  { key: 'banco', src: '/sprites/rua/banco_praca.png', x: 640, h: 58 },
  { key: 'poste2', src: '/sprites/rua/poste_praca.png', x: 960, h: 158 },
  { key: 'vaso', src: '/sprites/rua/vaso_calcada.png', x: 1180, h: 48 },
  { key: 'banco2', src: '/sprites/rua/banco_praca.png', x: 1420, h: 58 },
  { key: 'caixote', src: '/sprites/rua/caixote_madeira.png', x: 1640, h: 52 },
  { key: 'poste3', src: '/sprites/rua/poste_praca.png', x: 1860, h: 158 },
] as const;

const MiniSelectAvatar: React.FC<{ profile: UnifiedCharacterProfile }> = ({ profile }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#090c12';
    ctx.fillRect(0, 0, c.width, c.height);
    drawUnifiedCharacter(ctx, profile, {
      x: Math.round(c.width / 2),
      footY: c.height - 2,
      scale: 0.85,
      pose: 'front_idle',
      facing: 1,
      frameIndex: 0,
      shadow: false,
    });
  }, [profile]);
  return (
    <canvas
      ref={ref}
      width={28}
      height={40}
      style={{ borderRadius: 3, border: '1px solid #2a3447', imageRendering: 'pixelated', flexShrink: 0 }}
    />
  );
};

export const NpcPlaygroundPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [sceneMode, setSceneMode] = useState<PlaygroundSceneMode>('rua');
  const [groupFilter, setGroupFilter] = useState<'all' | CharacterGroupId>('all');
  const [selectedId, setSelectedId] = useState<string>(LIBRARY_CHARACTERS[0].id);
  const [opponentId, setOpponentId] = useState<string>('arena_trovao');
  const [speedMul, setSpeedMul] = useState<number>(1);
  const [charScale, setCharScale] = useState<number>(2.4);
  const [showMatrixBox, setShowMatrixBox] = useState<boolean>(false);

  // Interactive toggles / UI-mirrored state
  const [running, setRunning] = useState<boolean>(false);
  const [forceTired, setForceTired] = useState<boolean>(false);
  const [silhouetteMode, setSilhouetteMode] = useState<boolean>(false);
  const [streetOverride, setStreetOverride] = useState<StreetOverridePose>('auto');
  const [forceGloves, setForceGloves] = useState<boolean>(true);
  const [autoSparring, setAutoSparring] = useState<boolean>(true);
  const [isKo, setIsKo] = useState<boolean>(false);
  const [hudReadout, setHudReadout] = useState<{
    pose: string;
    frame: number;
    stamina: number;
    speedPx: number;
    stateLabel: string;
  }>({
    pose: 'side_idle',
    frame: 0,
    stamina: 100,
    speedPx: 0,
    stateLabel: 'Parado',
  });

  // Counter timeline state (Box 07)
  const [counterProgress, setCounterProgress] = useState<number>(0);
  const [counterPlaying, setCounterPlaying] = useState<boolean>(true);

  const selectedPreset = useMemo<LibraryCharacterPreset>(
    () => LIBRARY_CHARACTERS.find((c) => c.id === selectedId) ?? LIBRARY_CHARACTERS[0],
    [selectedId],
  );

  const opponentPreset = useMemo<LibraryCharacterPreset>(
    () => LIBRARY_CHARACTERS.find((c) => c.id === opponentId) ?? LIBRARY_CHARACTERS[LIBRARY_CHARACTERS.length - 1],
    [opponentId],
  );

  const filteredRoster = useMemo(
    () =>
      groupFilter === 'all'
        ? LIBRARY_CHARACTERS
        : LIBRARY_CHARACTERS.filter((c) => c.group === groupFilter),
    [groupFilter],
  );

  // Live mutable sim ref
  const simRef = useRef({
    // Movement input
    moveLeft: false,
    moveRight: false,
    shiftHeld: false,
    // Street sim
    worldX: 680,
    camX: 200,
    facing: 1 as 1 | -1,
    stamina: 100,
    exhaustedAuto: false,
    frameFloat: 0,
    // Arena sim
    arenaX: 330,
    arenaOppX: 610,
    pState: 'guard' as CombatAnimState,
    pTimer: 0,
    oState: 'guard' as CombatAnimState,
    oTimer: 0,
    oAiClock: 0.9,
    // Counter arrival sim
    counterElapsed: 0,
    dustPuffs: [] as DustPuff[],
    sparks: [] as DustPuff[],
  });

  // Preload street prop images once
  const propImgsRef = useRef<Record<string, HTMLImageElement>>({});
  useEffect(() => {
    for (const spec of STREET_PROP_SPECS) {
      if (!propImgsRef.current[spec.src]) {
        const img = new Image();
        img.src = spec.src;
        propImgsRef.current[spec.src] = img;
      }
    }
  }, []);

  // Trigger arena moves safely
  const triggerCombatAction = (action: CombatAnimState) => {
    const s = simRef.current;
    if (action === 'ko') {
      setIsKo((prev) => {
        const next = !prev;
        s.pState = next ? 'ko' : 'guard';
        s.pTimer = 0;
        return next;
      });
      return;
    }
    setIsKo(false);
    s.pState = action;
    s.pTimer = action === 'block' ? 0.55 : action === 'hit' ? 0.34 : 0.36;

    if ((action === 'jab' || action === 'hook') && s.oState !== 'ko') {
      const dist = Math.abs(s.arenaOppX - s.arenaX);
      if (dist <= 132) {
        const isBlocked = s.oState === 'block';
        s.oState = isBlocked ? 'block' : 'hit';
        s.oTimer = 0.32;
        const hitX = (s.arenaX + s.arenaOppX) / 2;
        for (let i = 0; i < (isBlocked ? 5 : 9); i += 1) {
          s.sparks.push({
            x: hitX + (Math.random() - 0.5) * 18,
            y: 230 + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 140,
            vy: -40 - Math.random() * 90,
            life: 0.28,
            color: isBlocked ? '#57C8C5' : i % 2 === 0 ? '#FEF3C7' : '#E29A3C',
          });
        }
      }
    }
  };

  const replayCounterArrival = () => {
    simRef.current.counterElapsed = 0;
    setCounterProgress(0);
    setCounterPlaying(true);
  };

  // Keyboard bindings scoped away from inputs
  useEffect(() => {
    const isInput = (t: EventTarget | null) =>
      t instanceof HTMLInputElement ||
      t instanceof HTMLTextAreaElement ||
      t instanceof HTMLSelectElement;

    const onKeyDown = (e: KeyboardEvent) => {
      if (isInput(e.target)) return;
      const k = e.key.toLowerCase();
      const s = simRef.current;

      if (k === 'a' || e.key === 'ArrowLeft') {
        s.moveLeft = true;
        setStreetOverride('auto');
      } else if (k === 'd' || e.key === 'ArrowRight') {
        s.moveRight = true;
        setStreetOverride('auto');
      } else if (e.key === 'Shift') {
        s.shiftHeld = true;
      } else if (sceneMode === 'rua') {
        if (k === 'c') setForceTired((p) => !p);
        if (k === 'v') setSilhouetteMode((p) => !p);
        if (k === 's') setStreetOverride((p) => (p === 'seated_front' ? 'auto' : 'seated_front'));
        if (k === 'f') setStreetOverride((p) => (p === 'front_idle' ? 'auto' : 'front_idle'));
        if (k === 'b') setStreetOverride((p) => (p === 'back_idle' ? 'auto' : 'back_idle'));
      } else if (sceneMode === 'arena') {
        if (k === 'j') triggerCombatAction('jab');
        if (k === 'k') triggerCombatAction('hook');
        if (k === 'l') triggerCombatAction('block');
        if (k === 'h') triggerCombatAction('hit');
        if (k === 'o') triggerCombatAction('ko');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const s = simRef.current;
      if (k === 'a' || e.key === 'ArrowLeft') s.moveLeft = false;
      if (k === 'd' || e.key === 'ArrowRight') s.moveRight = false;
      if (k === 'Shift') s.shiftHeld = false;
    };

    const onBlur = () => {
      simRef.current.moveLeft = false;
      simRef.current.moveRight = false;
      simRef.current.shiftHeld = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [sceneMode]);

  // Ref snapshot of React controls for jitter-free 60fps loop
  const controlsSnapshotRef = useRef({
    sceneMode,
    selectedPreset,
    opponentPreset,
    speedMul,
    charScale,
    showMatrixBox,
    running,
    forceTired,
    silhouetteMode,
    streetOverride,
    forceGloves,
    autoSparring,
    isKo,
    counterPlaying,
  });
  controlsSnapshotRef.current = {
    sceneMode,
    selectedPreset,
    opponentPreset,
    speedMul,
    charScale,
    showMatrixBox,
    running,
    forceTired,
    silhouetteMode,
    streetOverride,
    forceGloves,
    autoSparring,
    isKo,
    counterPlaying,
  };

  // Master 60fps Interactive Simulation & Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTs = performance.now();
    let hudTimer = 0;

    const renderFrame = (now: number) => {
      const rawDt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const cfg = controlsSnapshotRef.current;
      const dt = rawDt * cfg.speedMul;
      const s = simRef.current;

      const W = 960;
      const H = 420;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, W, H);

      const activeProfile: UnifiedCharacterProfile = {
        ...cfg.selectedPreset.profile,
        silhouetteOnly: cfg.sceneMode === 'rua' && cfg.silhouetteMode,
        silhouetteColor: '#2B2A38',
        gloveColor:
          cfg.sceneMode === 'arena' && cfg.forceGloves
            ? cfg.selectedPreset.profile.gloveColor ?? '#DC2626'
            : cfg.selectedPreset.profile.gloveColor,
      };

      let reportedPose = 'side_idle';
      let reportedFrame = 0;
      let reportedSpeed = 0;
      let reportedLabel = 'Parado';

      if (cfg.sceneMode === 'rua') {
        // 1. Physics update
        const dir = (s.moveRight ? 1 : 0) - (s.moveLeft ? 1 : 0);
        const wantsRun = (s.shiftHeld || cfg.running) && dir !== 0;
        const isTired = cfg.forceTired || s.exhaustedAuto;

        if (wantsRun && !isTired && s.stamina > 1) {
          s.stamina = Math.max(0, s.stamina - 28 * dt);
          if (s.stamina <= 0.5) s.exhaustedAuto = true;
        } else {
          s.stamina = Math.min(100, s.stamina + (dir === 0 ? 22 : 10) * dt);
          if (s.exhaustedAuto && s.stamina >= 32) s.exhaustedAuto = false;
        }

        const canRun = wantsRun && !isTired && s.stamina > 1;
        const spd = dir === 0 ? 0 : canRun ? 290 : isTired ? 105 : 175;
        s.worldX = Math.max(100, Math.min(2100, s.worldX + dir * spd * dt));
        if (dir !== 0) s.facing = dir as 1 | -1;

        const targetCam = Math.max(0, Math.min(2200 - W, s.worldX - W / 2));
        s.camX += (targetCam - s.camX) * Math.min(1, dt * 8);

        let pose: CharacterPose = 'side_idle';
        if (cfg.silhouetteMode && dir === 0 && cfg.streetOverride === 'front_idle') {
          pose = 'silhouette_front';
          reportedLabel = 'Silhueta Frontal';
        } else if (cfg.silhouetteMode && dir === 0 && cfg.streetOverride === 'auto') {
          pose = 'silhouette_side';
          reportedLabel = 'Silhueta Lateral';
        } else if (dir !== 0) {
          pose = canRun ? 'side_run' : 'side_walk';
          reportedLabel = canRun ? 'Correndo' : isTired ? 'Andando (Cansado)' : 'Andando';
        } else if (cfg.streetOverride !== 'auto') {
          pose = cfg.streetOverride;
          reportedLabel =
            cfg.streetOverride === 'seated_front'
              ? 'Sentado'
              : cfg.streetOverride === 'front_idle'
                ? 'Frente Parado'
                : 'Costas Parado';
        } else if (isTired) {
          pose = 'side_tired';
          reportedLabel = 'Exausto / Cansado';
        } else {
          pose = 'side_idle';
          reportedLabel = 'Parado';
        }

        const fps = pose === 'side_run' ? 14 : pose === 'side_walk' ? 9 : pose === 'side_tired' ? 5 : 2.5;
        const prevIdx = Math.floor(s.frameFloat);
        s.frameFloat += dt * fps;
        const currIdx = Math.floor(s.frameFloat);
        if (canRun && currIdx !== prevIdx && currIdx % 2 === 0) {
          s.dustPuffs.push({
            x: s.worldX - s.facing * 12,
            y: 356,
            vx: -s.facing * (35 + Math.random() * 25),
            vy: -18 - Math.random() * 14,
            life: 0.34,
            color: '#948673',
          });
        }

        reportedPose = pose;
        reportedFrame = currIdx % 4;
        reportedSpeed = spd;

        // 2. Render subterranean cavern background (100% underground, zero sky)
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, '#090b12');
        grad.addColorStop(0.7, '#161b29');
        grad.addColorStop(1, '#10131d');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Distant steel beams & mirror light shafts (parallax 0.35x)
        const pxOff = -(s.camX * 0.35);
        ctx.fillStyle = '#0d1019';
        ctx.fillRect(0, 0, W, 38);
        for (let bx = ((pxOff % 240) + 240) % 240 - 240; bx < W + 240; bx += 240) {
          ctx.fillStyle = '#1b2233';
          ctx.fillRect(Math.round(bx), 38, 22, 260);
          ctx.fillStyle = 'rgba(226, 154, 60, 0.05)';
          ctx.beginPath();
          ctx.moveTo(bx + 70, 0);
          ctx.lineTo(bx + 150, 0);
          ctx.lineTo(bx + 230, 358);
          ctx.lineTo(bx + 90, 358);
          ctx.closePath();
          ctx.fill();
        }

        // Brick dado behind street
        ctx.fillStyle = '#1c1824';
        ctx.fillRect(0, 290, W, 68);
        ctx.fillStyle = '#2c2536';
        ctx.fillRect(0, 288, W, 4);

        // World Props from /sprites/rua/ (strict natural aspect ratio!)
        const groundY = 358;
        for (const spec of STREET_PROP_SPECS) {
          const sx = Math.round(spec.x - s.camX);
          if (sx < -220 || sx > W + 220) continue;
          const img = propImgsRef.current[spec.src];
          if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
            const drawH = spec.h;
            const drawW = Math.round(drawH * (img.naturalWidth / img.naturalHeight));
            ctx.drawImage(img, Math.round(sx - drawW / 2), groundY - drawH + 2, drawW, drawH);
          }
        }

        // Sidewalk floor & distance markers
        ctx.fillStyle = '#25212e';
        ctx.fillRect(0, groundY, W, H - groundY);
        ctx.fillStyle = '#473d52';
        ctx.fillRect(0, groundY, W, 4);

        ctx.fillStyle = 'rgba(147, 161, 184, 0.45)';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        for (let mx = 200; mx <= 2000; mx += 200) {
          const tickX = Math.round(mx - s.camX);
          if (tickX < -40 || tickX > W + 40) continue;
          ctx.fillRect(tickX, groundY + 8, 2, 8);
          ctx.fillText(`${Math.round(mx / 20)}m`, tickX, groundY + 28);
        }

        // Update & draw dust puffs
        for (let i = s.dustPuffs.length - 1; i >= 0; i -= 1) {
          const p = s.dustPuffs[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) {
            s.dustPuffs.splice(i, 1);
          } else {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, p.life * 2.5);
            ctx.fillRect(Math.round(p.x - s.camX), Math.round(p.y), 4, 4);
            ctx.globalAlpha = 1;
          }
        }

        const charScreenX = Math.round(s.worldX - s.camX);
        drawUnifiedCharacter(ctx, activeProfile, {
          x: charScreenX,
          footY: groundY + 2,
          scale: cfg.charScale,
          pose,
          facing: s.facing,
          frameIndex: currIdx,
          shadow: true,
        });

        // Sweat drops when tired
        if (isTired && dir === 0 && cfg.streetOverride === 'auto' && !cfg.silhouetteMode) {
          const headTop = groundY + 2 - Math.round(44 * cfg.charScale);
          const drip = Math.round((now * 0.015) % 8);
          ctx.fillStyle = '#57C8C5';
          ctx.fillRect(charScreenX + 16, headTop + drip, 3, 5);
        }

        if (cfg.showMatrixBox) {
          const bw = Math.round(24 * cfg.charScale);
          const bh = Math.round(44 * cfg.charScale);
          ctx.strokeStyle = 'rgba(87, 200, 197, 0.8)';
          ctx.lineWidth = 1;
          ctx.strokeRect(charScreenX - Math.round(bw / 2), groundY + 2 - bh, bw, bh);
        }
      } else if (cfg.sceneMode === 'arena') {
        // 1. Update fighter & opponent combat state
        const moveDir = cfg.isKo ? 0 : (s.moveRight ? 1 : 0) - (s.moveLeft ? 1 : 0);
        if (!cfg.isKo && s.pState !== 'hit') {
          s.arenaX = Math.max(165, Math.min(s.arenaOppX - 52, s.arenaX + moveDir * 145 * dt));
        }
        if (s.pState !== 'guard' && s.pState !== 'ko') {
          s.pTimer -= dt;
          if (s.pTimer <= 0) s.pState = 'guard';
        } else if (cfg.isKo) {
          s.pState = 'ko';
        }
        if (s.oState !== 'guard' && s.oState !== 'ko') {
          s.oTimer -= dt;
          if (s.oTimer <= 0) s.oState = 'guard';
        }

        // Auto-sparring AI for opponent
        if (cfg.autoSparring && !cfg.isKo) {
          const gap = s.arenaOppX - s.arenaX;
          if (s.oState === 'guard') {
            if (gap > 110) {
              s.arenaOppX -= 70 * dt;
            } else if (gap < 74) {
              s.arenaOppX += 60 * dt;
            }
            s.oAiClock -= dt;
            if (s.oAiClock <= 0 && gap <= 122) {
              const roll = Math.random();
              if (roll < 0.4) {
                s.oState = 'jab';
                s.oTimer = 0.34;
              } else if (roll < 0.72) {
                s.oState = 'hook';
                s.oTimer = 0.38;
              } else {
                s.oState = 'block';
                s.oTimer = 0.55;
              }
              if ((s.oState === 'jab' || s.oState === 'hook') && gap <= 116) {
                const blocked = s.pState === 'block';
                if (!blocked && s.pState === 'guard') {
                  s.pState = 'hit';
                  s.pTimer = 0.28;
                }
                for (let i = 0; i < 6; i += 1) {
                  s.sparks.push({
                    x: (s.arenaX + s.arenaOppX) / 2,
                    y: 230 + (Math.random() - 0.5) * 16,
                    vx: (Math.random() - 0.5) * 120,
                    vy: -40 - Math.random() * 80,
                    life: 0.25,
                    color: blocked ? '#57C8C5' : '#F87171',
                  });
                }
              }
              s.oAiClock = 1.15 + Math.random() * 1.1;
            }
          }
        }

        s.frameFloat += dt * 4;
        const animIdx = Math.floor(s.frameFloat);

        // 2. Render Subterranean Fight Club Ring
        const ringBg = ctx.createLinearGradient(0, 0, 0, H);
        ringBg.addColorStop(0, '#0a070e');
        ringBg.addColorStop(0.75, '#191322');
        ringBg.addColorStop(1, '#100c17');
        ctx.fillStyle = ringBg;
        ctx.fillRect(0, 0, W, H);

        // Overhead spotlight cone
        ctx.save();
        const spot = ctx.createRadialGradient(W / 2, 40, 12, W / 2, 230, 380);
        spot.addColorStop(0, 'rgba(254, 243, 199, 0.22)');
        spot.addColorStop(0.5, 'rgba(226, 154, 60, 0.08)');
        spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();

        const ringFloorY = 344;
        // Ring ropes behind fighters
        ctx.fillStyle = '#33293e';
        ctx.fillRect(100, 194, W - 200, 3);
        ctx.fillRect(100, 232, W - 200, 3);
        ctx.fillRect(100, 270, W - 200, 3);

        // Corner posts (Red left, Blue right)
        ctx.fillStyle = '#141017';
        ctx.fillRect(92, 174, 18, 176);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(95, 178, 12, 92);

        ctx.fillStyle = '#141017';
        ctx.fillRect(W - 110, 174, 18, 176);
        ctx.fillStyle = '#2563EB';
        ctx.fillRect(W - 107, 178, 12, 92);

        // Canvas mat
        ctx.fillStyle = '#231e2c';
        ctx.fillRect(88, ringFloorY - 26, W - 176, 42);
        ctx.fillStyle = '#352e42';
        ctx.fillRect(88, ringFloorY - 28, W - 176, 4);
        ctx.fillStyle = '#141019';
        ctx.fillRect(88, ringFloorY + 14, W - 176, 80);

        const stateToPose: Record<CombatAnimState, CharacterPose> = {
          guard: 'combat_guard',
          jab: 'combat_jab',
          hook: 'combat_hook',
          block: 'combat_block',
          hit: 'combat_hit',
          ko: 'combat_ko',
        };
        const pPose = stateToPose[s.pState];
        const oPose = stateToPose[s.oState];
        const pLunge = s.pState === 'jab' || s.pState === 'hook' ? 18 : s.pState === 'hit' ? -8 : 0;
        const oLunge = s.oState === 'jab' || s.oState === 'hook' ? -18 : s.oState === 'hit' ? 8 : 0;

        // Draw Opponent (right facing left)
        const oppProfile: UnifiedCharacterProfile = {
          ...cfg.opponentPreset.profile,
          gloveColor: cfg.opponentPreset.profile.gloveColor ?? '#2563EB',
        };
        drawUnifiedCharacter(ctx, oppProfile, {
          x: Math.round(s.arenaOppX + oLunge),
          footY: ringFloorY,
          scale: cfg.charScale,
          pose: oPose,
          facing: -1,
          frameIndex: animIdx % 2,
          shadow: true,
        });

        // Draw Controlled NPC (left facing right)
        drawUnifiedCharacter(ctx, activeProfile, {
          x: Math.round(s.arenaX + pLunge),
          footY: ringFloorY,
          scale: cfg.charScale,
          pose: pPose,
          facing: 1,
          frameIndex: animIdx % 2,
          shadow: true,
        });

        // Front foreground rope accent subtly translucent
        ctx.fillStyle = 'rgba(226, 154, 60, 0.28)';
        ctx.fillRect(100, 314, W - 200, 3);

        // Hit sparks
        for (let i = s.sparks.length - 1; i >= 0; i -= 1) {
          const sp = s.sparks[i];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 260 * dt;
          sp.life -= dt;
          if (sp.life <= 0) {
            s.sparks.splice(i, 1);
          } else {
            ctx.fillStyle = sp.color;
            ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 4, 4);
          }
        }

        if (cfg.showMatrixBox) {
          const bw = Math.round(24 * cfg.charScale);
          const bh = Math.round(44 * cfg.charScale);
          ctx.strokeStyle = 'rgba(226, 154, 60, 0.85)';
          ctx.strokeRect(Math.round(s.arenaX + pLunge - bw / 2), ringFloorY - bh, bw, bh);
        }

        reportedPose = pPose;
        reportedFrame = animIdx % 2;
        reportedSpeed = Math.abs(moveDir) * 145;
        reportedLabel =
          s.pState === 'ko'
            ? 'Nocauteado (K.O.)'
            : s.pState === 'jab'
              ? 'Golpe: Jab'
              : s.pState === 'hook'
                ? 'Golpe: Cruzado (Hook)'
                : s.pState === 'block'
                  ? 'Defendendo'
                  : s.pState === 'hit'
                    ? 'Sofrendo Impacto'
                    : moveDir !== 0
                      ? 'Passo em Guarda'
                      : 'Guarda de Ringue';
      } else {
        // balcao mode: Animated entrance from armored door behind counter -> Close-up bust
        if (cfg.counterPlaying) {
          s.counterElapsed = (s.counterElapsed + dt) % 4.6;
        }
        const totalDur = 4.6;
        const pct = Math.max(0, Math.min(1, s.counterElapsed / totalDur));
        const timeSec = now / 1000;

        // Shop interior backdrop
        ctx.fillStyle = '#18141f';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#251e2c';
        ctx.fillRect(0, 240, W, 60);
        // Header sign above counter
        ctx.fillStyle = '#110d17';
        ctx.fillRect(W / 2 - 150, 26, 300, 32);
        ctx.strokeStyle = '#E29A3C';
        ctx.lineWidth = 2;
        ctx.strokeRect(W / 2 - 150, 26, 300, 32);
        ctx.fillStyle = '#FEF3C7';
        ctx.font = 'bold 14px "Pixelify Sans", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BOX 07 · BALCÃO DE ATENDIMENTO', W / 2, 47);

        // Armored Door (Left side)
        const doorX = 148;
        const doorY = 98;
        const doorW = 86;
        const doorH = 196;
        const doorSwing = pct < 0.2 ? Math.min(1, pct / 0.16) : pct > 0.85 ? Math.max(0, (1 - pct) / 0.15) : 1;

        ctx.fillStyle = '#0a0810';
        ctx.fillRect(doorX, doorY, doorW, doorH);
        // Corridor warm light inside door opening
        ctx.fillStyle = `rgba(226, 154, 60, ${(0.22 * doorSwing).toFixed(2)})`;
        ctx.fillRect(doorX + 6, doorY + 8, doorW - 12, doorH - 12);
        // Swinging door leaf
        const leafW = Math.max(10, Math.round(doorW * (1 - doorSwing * 0.82)));
        ctx.fillStyle = '#2e3444';
        ctx.fillRect(doorX, doorY, leafW, doorH);
        ctx.strokeStyle = '#141017';
        ctx.strokeRect(doorX, doorY, leafW, doorH);

        // Walk phase vs Counter bust phase
        const counterY = 294;
        if (pct < 0.56) {
          const walkT = Math.max(0, Math.min(1, (pct - 0.12) / 0.44));
          const cx = Math.round(doorX + doorW / 2 + walkT * (W / 2 - (doorX + doorW / 2)));
          const scale = 1.65 + walkT * 0.65;
          drawUnifiedCharacter(ctx, activeProfile, {
            x: cx,
            footY: 298,
            scale,
            pose: walkT > 0.92 ? 'front_idle' : 'side_walk',
            facing: 1,
            frameIndex: Math.floor(s.counterElapsed * 6) % 4,
            shadow: true,
          });
          reportedPose = walkT > 0.92 ? 'front_idle' : 'side_walk';
          reportedFrame = Math.floor(s.counterElapsed * 6) % 4;
          reportedSpeed = 120;
          reportedLabel = 'Caminhando da Porta ao Balcão';
        } else {
          ctx.save();
          ctx.translate(W / 2, counterY);
          ctx.scale(2.15, 2.15);
          drawUnifiedCounterBust(ctx, activeProfile, 0, 0, timeSec);
          ctx.restore();
          reportedPose = 'counter_bust';
          reportedFrame = 0;
          reportedSpeed = 0;
          reportedLabel = 'Busto Frontal no Balcão (Close-Up)';
        }

        // Foreground Wooden Counter
        ctx.fillStyle = '#5c3b23';
        ctx.fillRect(0, counterY, W, H - counterY);
        ctx.fillStyle = '#9a6334';
        ctx.fillRect(0, counterY, W, 10);
        ctx.fillStyle = '#141017';
        ctx.fillRect(0, counterY, W, 3);
        ctx.fillRect(0, counterY + 10, W, 2);

        if (cfg.counterPlaying && hudTimer + rawDt > 0.08) {
          setCounterProgress(Math.round(pct * 100));
        }
      }

      ctx.restore();

      hudTimer += rawDt;
      if (hudTimer >= 0.08) {
        hudTimer = 0;
        setHudReadout({
          pose: reportedPose,
          frame: reportedFrame,
          stamina: Math.round(s.stamina),
          speedPx: reportedSpeed,
          stateLabel: reportedLabel,
        });
      }

      raf = requestAnimationFrame(renderFrame);
    };

    raf = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const holdMove = (dir: -1 | 1) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      setStreetOverride('auto');
      simRef.current.moveLeft = dir < 0;
      simRef.current.moveRight = dir > 0;
    },
    onPointerUp: () => {
      simRef.current.moveLeft = false;
      simRef.current.moveRight = false;
    },
    onPointerCancel: () => {
      simRef.current.moveLeft = false;
      simRef.current.moveRight = false;
    },
    onLostPointerCapture: () => {
      simRef.current.moveLeft = false;
      simRef.current.moveRight = false;
    },
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* HEADER + SCENE MODE SWITCHER */}
      <div className="lib-card-panel">
        <div className="lib-section-head">
          <div>
            <h2>Simulador Interativo de NPCs (Teste Jogável em Tempo Real)</h2>
            <p className="lib-subtitle" style={{ marginTop: 4 }}>
              Escolha qualquer personagem do elenco e teste ao vivo como dentro do jogo: andar, correr, cansar, sentar, entrar no Box 07 e lutar na Arena.
            </p>
          </div>
          <div className="lib-toolbar-group">
            <button
              type="button"
              className={`lib-btn ${sceneMode === 'rua' ? 'is-active' : ''}`}
              onClick={() => setSceneMode('rua')}
            >
              <Sparkles size={14} />
              <span>Rua Subterrânea</span>
            </button>
            <button
              type="button"
              className={`lib-btn ${sceneMode === 'arena' ? 'is-active' : ''}`}
              onClick={() => setSceneMode('arena')}
            >
              <Swords size={14} />
              <span>Ringue da Arena</span>
            </button>
            <button
              type="button"
              className={`lib-btn ${sceneMode === 'balcao' ? 'is-active' : ''}`}
              onClick={() => {
                setSceneMode('balcao');
                replayCounterArrival();
              }}
            >
              <UserCheck size={14} />
              <span>Balcão Box 07</span>
            </button>
          </div>
        </div>

        {/* PLAYABLE CANVAS VIEWPORT */}
        <div className="pg-stage-wrap">
          <div className="pg-hud-overlay">
            <span className="lib-badge amber">{selectedPreset.name}</span>
            <span className="lib-badge local">Estado: {hudReadout.stateLabel}</span>
            <span className="lib-badge muted">
              Pose: {hudReadout.pose} (F{hudReadout.frame})
            </span>
            <span className="lib-badge muted">Vel: {hudReadout.speedPx} px/s</span>
            {sceneMode === 'rua' && (
              <span className="lib-badge muted">Fôlego: {hudReadout.stamina}%</span>
            )}
          </div>
          <canvas ref={canvasRef} className="pg-canvas" />
        </div>

        {/* CONTEXTUAL CONTROLS UNDER CANVAS */}
        <div className="pg-controls-bar">
          {sceneMode === 'rua' && (
            <div className="lib-toolbar-group">
              <button type="button" className="lib-btn" {...holdMove(-1)}>
                ◀ Esquerda [A]
              </button>
              <button type="button" className="lib-btn" {...holdMove(1)}>
                Direita ▶ [D]
              </button>
              <button
                type="button"
                className={`lib-btn ${running ? 'is-active' : ''}`}
                onClick={() => setRunning((p) => !p)}
              >
                <Zap size={13} />
                <span>Correr [Shift]</span>
              </button>
              <button
                type="button"
                className={`lib-btn ${forceTired ? 'is-active' : ''}`}
                onClick={() => setForceTired((p) => !p)}
              >
                Cansado [C]
              </button>
              <button
                type="button"
                className={`lib-btn ${streetOverride === 'seated_front' ? 'is-active' : ''}`}
                onClick={() =>
                  setStreetOverride((p) => (p === 'seated_front' ? 'auto' : 'seated_front'))
                }
              >
                Sentar [S]
              </button>
              <button
                type="button"
                className={`lib-btn ${streetOverride === 'front_idle' ? 'is-active' : ''}`}
                onClick={() =>
                  setStreetOverride((p) => (p === 'front_idle' ? 'auto' : 'front_idle'))
                }
              >
                Frente [F]
              </button>
              <button
                type="button"
                className={`lib-btn ${streetOverride === 'back_idle' ? 'is-active' : ''}`}
                onClick={() =>
                  setStreetOverride((p) => (p === 'back_idle' ? 'auto' : 'back_idle'))
                }
              >
                Costas [B]
              </button>
              <button
                type="button"
                className={`lib-btn ${silhouetteMode ? 'is-active' : ''}`}
                onClick={() => setSilhouetteMode((p) => !p)}
              >
                Silhueta [V]
              </button>
            </div>
          )}

          {sceneMode === 'arena' && (
            <div className="lib-toolbar-group">
              <button type="button" className="lib-btn" {...holdMove(-1)}>
                ◀ Recuar [A]
              </button>
              <button type="button" className="lib-btn" {...holdMove(1)}>
                Avançar ▶ [D]
              </button>
              <button type="button" className="lib-btn is-active" onClick={() => triggerCombatAction('jab')}>
                Jab [J]
              </button>
              <button type="button" className="lib-btn is-active" onClick={() => triggerCombatAction('hook')}>
                Cruzado / Hook [K]
              </button>
              <button type="button" className="lib-btn" onClick={() => triggerCombatAction('block')}>
                <Shield size={13} />
                <span>Bloqueio [L]</span>
              </button>
              <button type="button" className="lib-btn" onClick={() => triggerCombatAction('hit')}>
                Tomar Hit [H]
              </button>
              <button
                type="button"
                className={`lib-btn ${isKo ? 'reject is-active' : ''}`}
                onClick={() => triggerCombatAction('ko')}
              >
                {isKo ? 'Levantar [O]' : 'K.O. [O]'}
              </button>
              <button
                type="button"
                className={`lib-btn ${autoSparring ? 'is-active' : ''}`}
                onClick={() => setAutoSparring((p) => !p)}
              >
                Auto-Sparring
              </button>
              <button
                type="button"
                className={`lib-btn ${forceGloves ? 'is-active' : ''}`}
                onClick={() => setForceGloves((p) => !p)}
              >
                Luvas de Boxe
              </button>
              <select
                className="lib-select"
                aria-label="Selecionar oponente da Arena"
                value={opponentId}
                onChange={(e) => setOpponentId(e.target.value)}
              >
                {LIBRARY_CHARACTERS.map((opp) => (
                  <option key={opp.id} value={opp.id}>
                    Vs: {opp.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {sceneMode === 'balcao' && (
            <div className="lib-toolbar-group" style={{ flex: 1 }}>
              <button type="button" className="lib-btn is-active" onClick={replayCounterArrival}>
                <Play size={13} />
                <span>Repetir Entrada (Porta → Balcão)</span>
              </button>
              <button
                type="button"
                className="lib-btn"
                onClick={() => setCounterPlaying((p) => !p)}
              >
                {counterPlaying ? 'Pausar Linha' : 'Continuar Linha'}
              </button>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#93a1b8' }}>
                Progresso ({counterProgress}%):
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={counterProgress}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setCounterPlaying(false);
                    setCounterProgress(v);
                    simRef.current.counterElapsed = (v / 100) * 4.6;
                  }}
                />
              </label>
            </div>
          )}

          <div className="lib-toolbar-group">
            <label style={{ fontSize: 11, color: '#93a1b8', display: 'flex', alignItems: 'center', gap: 6 }}>
              Vel:
              <select
                className="lib-select"
                value={speedMul}
                onChange={(e) => setSpeedMul(Number(e.target.value))}
              >
                <option value={0.25}>0.25x (Lento)</option>
                <option value={0.5}>0.5x</option>
                <option value={1}>1x Normal</option>
              </select>
            </label>
            <label style={{ fontSize: 11, color: '#93a1b8', display: 'flex', alignItems: 'center', gap: 6 }}>
              Escala {charScale.toFixed(1)}x
              <input
                type="range"
                min={1.6}
                max={3.4}
                step={0.2}
                value={charScale}
                onChange={(e) => setCharScale(Number(e.target.value))}
              />
            </label>
            <button
              type="button"
              className={`lib-btn ${showMatrixBox ? 'is-active' : ''}`}
              onClick={() => setShowMatrixBox((p) => !p)}
            >
              <Grid size={13} />
              <span>Caixa 24×44</span>
            </button>
            <button
              type="button"
              className="lib-btn"
              onClick={() => {
                simRef.current.worldX = 680;
                simRef.current.stamina = 100;
                simRef.current.exhaustedAuto = false;
                simRef.current.arenaX = 330;
                simRef.current.arenaOppX = 610;
                simRef.current.pState = 'guard';
                simRef.current.oState = 'guard';
                setForceTired(false);
                setIsKo(false);
                setStreetOverride('auto');
              }}
            >
              <RotateCcw size={13} />
              <span>Resetar</span>
            </button>
          </div>
        </div>
      </div>

      {/* CHARACTER PICKER STRIP */}
      <div className="lib-card-panel">
        <div className="lib-section-head">
          <div>
            <h3>Escolher Personagem para Testar ({filteredRoster.length})</h3>
            <p className="lib-subtitle" style={{ marginTop: 2 }}>
              Clique em qualquer NPC abaixo para assumir o corpo dele na hora no simulador acima.
            </p>
          </div>
          <select
            className="lib-select"
            aria-label="Filtrar grupo do elenco"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value as 'all' | CharacterGroupId)}
          >
            <option value="all">Todos os Grupos ({LIBRARY_CHARACTERS.length})</option>
            {CHARACTER_GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        <div className="pg-roster-strip">
          {filteredRoster.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`pg-roster-chip ${selectedId === c.id ? 'is-selected' : ''}`}
              onClick={() => setSelectedId(c.id)}
            >
              <MiniSelectAvatar profile={c.profile} />
              <div className="npc-list-meta">
                <strong>{c.name}</strong>
                <span>{c.roleLabel}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
