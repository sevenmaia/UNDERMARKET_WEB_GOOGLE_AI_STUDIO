import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Film,
  Lightbulb,
  LightbulbOff,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trees,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { syncHiDpiCanvas } from '../engine/canvasCrisp';
import {
  STREET_PROPS_CATALOG,
  STREET_PROPS_CODEX_PROMPT,
  STREET_PROPS_CODE_SNIPPET,
  drawStreetPropBack,
  drawStreetPropFront,
  findNearestSeat,
  getPropWorldHitbox,
  type InteractiveStreetPropDef,
  type StreetPropCategory,
  type StreetPropRuntimeState,
} from '../engine/streetPropsProcedural';
import {
  UNIFIED_BASE_PROPORTIONS,
  deriveProfileFromPlayerAppearance,
  drawUnifiedCharacter,
  type BeardVariant,
  type CharacterPose,
  type HairStyleVariant,
  type HatStyleVariant,
  type UnifiedCharacterProfile,
} from '../engine/unifiedCharacter';
import {
  ANIMATION_SHOWCASE_ITEMS,
  SPRITE_SHOWCASE_ITEMS,
  drawSaggingCable,
  drawSubwayFloor,
  pRect,
  pStepLine,
} from './codeArtRenderers';
import { DS_MASTER_PROMPT } from './codeDesignTokens';
import { CodeRecipePanel, CopyActionButton, CrispShowcaseCanvas } from './CodeGuideShared';

export const CodeAnimationsPage: React.FC = () => {
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);

  return (
    <div className="ds-page">
      <div className="lib-section-header">
        <div>
          <span className="lib-eyebrow">Animações & Efeitos em Código · 60 FPS</span>
          <h2 className="lib-page-title">Animações, Partículas & Luzes Procedurais</h2>
          <p className="lib-page-desc">
            Controle velocidade e pausa em tempo real para estudar cada efeito pixel-art do UNDERMARKET e copiar o loop ou
            prompt para o Codex/GPT gerar novos efeitos sem perder a grade `2px`/`3px`.
          </p>
        </div>

        <div className="ds-toggle-row">
          <button
            type="button"
            className="lib-btn primary"
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
            <span>{paused ? 'Retomar' : 'Pausar'}</span>
          </button>
          {[0.25, 0.5, 1, 2].map((spd) => (
            <button
              key={spd}
              type="button"
              className={`ds-chip-btn ${speed === spd ? 'is-active' : ''}`}
              onClick={() => setSpeed(spd)}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>

      <div className="ds-cards-2col">
        {ANIMATION_SHOWCASE_ITEMS.map((anim) => (
          <article key={anim.id} className="ds-showcase-card">
            <div className="ds-card-top">
              <div>
                <span className="ds-badge-pill">
                  <Film size={12} /> {anim.category}
                </span>
                <h3>{anim.name}</h3>
                <small className="ds-source-ref">Referência: {anim.sourceRef}</small>
              </div>
            </div>

            <div className="ds-card-canvas">
              <CrispShowcaseCanvas
                logicalW={420}
                logicalH={210}
                paused={paused}
                speed={speed}
                ariaLabel={`Animação em código: ${anim.name}`}
                drawFrame={anim.draw}
              />
            </div>

            <CodeRecipePanel
              codeSnippet={anim.codeSnippet}
              codexPrompt={anim.codexPrompt}
              improvements={anim.improvements}
            />
          </article>
        ))}
      </div>
    </div>
  );
};

interface PlazaPlacement {
  instanceId: string;
  def: InteractiveStreetPropDef;
  x: number;
}

const PLAZA_WORLD_W = 1760;
const PLAZA_VIEW_W = 1140;
const PLAZA_VIEW_H = 330;
const PLAZA_GROUND_Y = PLAZA_VIEW_H - 54;

const PLAZA_LAYOUT: PlazaPlacement[] = [
  { instanceId: 'p1', def: STREET_PROPS_CATALOG[1], x: 110 },   // poste_industrial_rua
  { instanceId: 'p2', def: STREET_PROPS_CATALOG[6], x: 230 },   // banco_madeira_praca
  { instanceId: 'p3', def: STREET_PROPS_CATALOG[3], x: 400 },   // arvore_praca_uv
  { instanceId: 'p4', def: STREET_PROPS_CATALOG[10], x: 535 },  // lixeira_sucata
  { instanceId: 'p5', def: STREET_PROPS_CATALOG[0], x: 635 },   // poste_duplo_praca
  { instanceId: 'p6', def: STREET_PROPS_CATALOG[7], x: 770 },   // banco_metal_estacao
  { instanceId: 'p7', def: STREET_PROPS_CATALOG[8], x: 905 },   // terminal_intranet
  { instanceId: 'p8', def: STREET_PROPS_CATALOG[11], x: 1005 }, // hidrante_pressao
  { instanceId: 'p9', def: STREET_PROPS_CATALOG[5], x: 1125 },  // canteiro_hidroponico
  { instanceId: 'p10', def: STREET_PROPS_CATALOG[9], x: 1260 }, // maquina_bebidas
  { instanceId: 'p11', def: STREET_PROPS_CATALOG[4], x: 1390 }, // arvore_vaso_galeria
  { instanceId: 'p12', def: STREET_PROPS_CATALOG[2], x: 1495 }, // balizador_calcada
  { instanceId: 'p13', def: STREET_PROPS_CATALOG[12], x: 1610 },// placa_setor_dinamica
];

function buildInitialPlazaStates(customSign: string): Record<string, StreetPropRuntimeState> {
  const map: Record<string, StreetPropRuntimeState> = {};
  for (const item of PLAZA_LAYOUT) {
    map[item.instanceId] = {
      powered: true,
      activeTimer: 0,
      rummaged: false,
      customSignText: item.def.id === 'placa_setor_dinamica' ? customSign : undefined,
      occupiedSeatId: null,
    };
  }
  return map;
}

const INTERACTION_BADGE: Record<InteractiveStreetPropDef['interactionKind'], string> = {
  sit: 'Sentar (2 lugares)',
  toggle_light: 'Interruptor Luz',
  grow_tree: 'Cultivo UV / Irrigar',
  terminal: 'Terminal Intranet',
  vending: 'Máquina Bebidas',
  rummage: 'Vasculhar Tampa',
  valve: 'Válvula Pressão',
  sign: 'Placa Dinâmica',
};

export const CodeSpritesPage: React.FC = () => {
  const [showGrid, setShowGrid] = useState(false);
  const [globalBlackout, setGlobalBlackout] = useState(false);
  const [debugHitboxes, setDebugHitboxes] = useState(false);
  const [customSignText, setCustomSignText] = useState('D3 · BOX 07 →');
  const [catFilter, setCatFilter] = useState<'todos' | StreetPropCategory>('todos');
  const [statusMsg, setStatusMsg] = useState('Use [A/D] para andar pela praça, [E] ou clique em qualquer poste, árvore ou banco!');
  const [nearbyHint, setNearbyHint] = useState<string | null>(null);
  const [cardActiveMap, setCardActiveMap] = useState<Record<string, boolean>>({});

  const plazaCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const propStatesRef = useRef<Record<string, StreetPropRuntimeState>>(buildInitialPlazaStates('D3 · BOX 07 →'));
  const keysRef = useRef<{ left: boolean; right: boolean; shift: boolean }>({ left: false, right: false, shift: false });
  const playerRef = useRef<{
    x: number;
    footY: number;
    facing: 1 | -1;
    moving: boolean;
    running: boolean;
    sitInstanceId: string | null;
    sitSeatId: string | null;
    camX: number;
  }>({
    x: 300,
    footY: PLAZA_GROUND_Y + 2,
    facing: 1,
    moving: false,
    running: false,
    sitInstanceId: null,
    sitSeatId: null,
    camX: 0,
  });
  const debugRef = useRef(debugHitboxes);
  debugRef.current = debugHitboxes;
  const blackoutRef = useRef(globalBlackout);
  blackoutRef.current = globalBlackout;

  useEffect(() => {
    const p13 = propStatesRef.current.p13;
    if (p13) p13.customSignText = customSignText;
  }, [customSignText]);

  const standUpIfSeated = () => {
    const pl = playerRef.current;
    if (pl.sitInstanceId) {
      const prevState = propStatesRef.current[pl.sitInstanceId];
      if (prevState) prevState.occupiedSeatId = null;
      pl.sitInstanceId = null;
      pl.sitSeatId = null;
      pl.footY = PLAZA_GROUND_Y + 2;
    }
  };

  const triggerPropInteraction = (item: PlazaPlacement, pointerWorldX?: number) => {
    const pl = playerRef.current;
    const st = propStatesRef.current[item.instanceId];
    if (!st) return;

    const { def } = item;
    if (def.interactionKind === 'sit') {
      if (pl.sitInstanceId === item.instanceId) {
        standUpIfSeated();
        setStatusMsg(`Levantou do ${def.name}.`);
        return;
      }
      standUpIfSeated();
      const seatPick = findNearestSeat(def, item.x, PLAZA_GROUND_Y, pointerWorldX ?? pl.x, 2);
      if (seatPick) {
        pl.x = seatPick.worldX;
        pl.footY = seatPick.worldFootY;
        pl.facing = seatPick.seat.facing;
        pl.sitInstanceId = item.instanceId;
        pl.sitSeatId = seatPick.seat.id;
        st.occupiedSeatId = seatPick.seat.id;
        setStatusMsg(`Davi sentou em "${def.name}" (assento ${seatPick.seat.id}) — [E] ou A/D para levantar.`);
      }
      return;
    }

    if (def.interactionKind === 'toggle_light') {
      st.powered = !st.powered;
      setStatusMsg(`${def.name}: ${st.powered ? 'LIGADO (cone de luz ativo)' : 'DESLIGADO no disjuntor'}.`);
    } else if (def.interactionKind === 'grow_tree') {
      if (!st.powered) {
        st.powered = true;
      }
      st.activeTimer = 2.6;
      setStatusMsg(`${def.name}: irrigação acionada e barra de cultivo UV ativa!`);
    } else if (def.interactionKind === 'terminal') {
      st.powered = !st.powered || st.activeTimer === 0;
      st.activeTimer = 2.5;
      setStatusMsg('Terminal Intranet D03: "Cobre refinado em alta (+18%) · Lote novo na Doca às 14h."');
    } else if (def.interactionKind === 'vending') {
      st.activeTimer = 2.2;
      setStatusMsg(`${def.name}: lata liberada na bandeja (+Fôlego rápido na rua).`);
    } else if (def.interactionKind === 'rummage') {
      st.rummaged = !st.rummaged;
      setStatusMsg(
        st.rummaged
          ? 'Lixeira aberta: encontrou sucata de cobre e fusível recuperável!'
          : 'Tampa da lixeira fechada.',
      );
    } else if (def.interactionKind === 'valve') {
      st.activeTimer = 2.4;
      setStatusMsg('Hidrante aberto: descarga de vapor aliviando pressão da linha subterrânea.');
    } else if (def.interactionKind === 'sign') {
      setStatusMsg(`Placa Direcional: "${customSignText || 'D3 · PRAÇA →'}" (texto em HiDPI JetBrains Mono).`);
    }
  };

  useEffect(() => {
    const findClosestInteractable = (): PlazaPlacement | null => {
      const pl = playerRef.current;
      let best: PlazaPlacement | null = null;
      let bestDist = Infinity;
      for (const item of PLAZA_LAYOUT) {
        const dist = Math.abs(pl.x - item.x);
        if (dist <= item.def.approachRadius + 18 && dist < bestDist) {
          bestDist = dist;
          best = item;
        }
      }
      return best;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.left = true;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.right = true;
      if (e.key === 'Shift') keysRef.current.shift = true;
      if (k === 'e') {
        const nearby = findClosestInteractable();
        if (nearby) {
          triggerPropInteraction(nearby);
        }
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
  }, [customSignText]);

  useEffect(() => {
    const canvas = plazaCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let lastNearbyId: string | null = null;
    const daviProfile = deriveProfileFromPlayerAppearance();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      // Atualiza timers de partículas
      for (const item of PLAZA_LAYOUT) {
        const st = propStatesRef.current[item.instanceId];
        if (st && st.activeTimer > 0) {
          st.activeTimer = Math.max(0, st.activeTimer - dt);
        }
      }

      // Movimento de Davi + câmera acompanhando
      const pl = playerRef.current;
      const dir = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
      if (dir !== 0) {
        if (pl.sitInstanceId) {
          standUpIfSeated();
        }
        pl.facing = dir > 0 ? 1 : -1;
        pl.moving = true;
        pl.running = keysRef.current.shift;
        const speed = pl.running ? 265 : 165;
        pl.x = Math.max(48, Math.min(PLAZA_WORLD_W - 48, pl.x + dir * speed * dt));
      } else {
        pl.moving = false;
        pl.running = false;
      }

      const targetCam = Math.max(0, Math.min(PLAZA_WORLD_W - PLAZA_VIEW_W, pl.x - PLAZA_VIEW_W * 0.48));
      pl.camX += (targetCam - pl.camX) * Math.min(1, dt * 8);

      // Detecta prop mais próximo para exibir [E]
      let nearest: PlazaPlacement | null = null;
      let nearestDist = Infinity;
      for (const item of PLAZA_LAYOUT) {
        const dist = Math.abs(pl.x - item.x);
        if (dist <= item.def.approachRadius + 18 && dist < nearestDist) {
          nearestDist = dist;
          nearest = item;
        }
      }
      const nextHintId = nearest ? nearest.instanceId : null;
      if (nextHintId !== lastNearbyId) {
        lastNearbyId = nextHintId;
        setNearbyHint(nearest ? `${nearest.def.name} · ${nearest.def.promptLabel}` : null);
      }

      syncHiDpiCanvas(canvas, ctx, PLAZA_VIEW_W, PLAZA_VIEW_H, canvas);
      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // Fundo subterrâneo fechado (sem céu aberto!)
      pRect(ctx, 0, 0, PLAZA_VIEW_W, PLAZA_GROUND_Y, '#100f18', 3);
      pRect(ctx, 0, 0, PLAZA_VIEW_W, 24, '#0b0a10', 3);
      pRect(ctx, 0, 24, PLAZA_VIEW_W, 6, '#231f2e', 3);
      const colOff = -Math.round((pl.camX * 0.35) % 240);
      for (let gx = colOff - 240; gx < PLAZA_VIEW_W + 240; gx += 240) {
        pRect(ctx, gx, 27, 15, PLAZA_GROUND_Y - 27, '#171422', 3);
        pStepLine(ctx, gx + 15, 27, gx + 120, 54, 3, '#211d30', 3);
      }
      // Passarela distante e cabos com parallax
      pRect(ctx, 0, 54, PLAZA_VIEW_W, 6, '#262134', 3);
      drawSaggingCable(ctx, 0, 42, PLAZA_VIEW_W, 44, 12, '#141013');
      drawSubwayFloor(ctx, PLAZA_VIEW_W, PLAZA_GROUND_Y, PLAZA_VIEW_H);

      // 1ª PASSAGEM: Camada traseira de todos os props visíveis
      const visibleItems = PLAZA_LAYOUT.filter((it) => {
        const sx = it.x - pl.camX;
        return sx > -180 && sx < PLAZA_VIEW_W + 180;
      });
      for (const item of visibleItems) {
        const st = propStatesRef.current[item.instanceId];
        const effectiveState: StreetPropRuntimeState = blackoutRef.current
          ? { ...st, powered: false }
          : st;
        drawStreetPropBack(ctx, item.def, item.x - pl.camX, PLAZA_GROUND_Y, effectiveState, elapsed, 2);
      }

      // ATOR: Davi Carvalho canônico (24×44 em escala 2x = 88px; senta em seated_front!)
      const pose: CharacterPose = pl.sitInstanceId
        ? 'seated_front'
        : pl.moving
          ? pl.running
            ? 'side_run'
            : 'side_walk'
          : 'front_idle';
      const frameIndex = pl.sitInstanceId
        ? Math.floor(elapsed * 2) % 2
        : pl.moving
          ? Math.floor(elapsed * (pl.running ? 11 : 7)) % 4
          : Math.floor(elapsed * 2) % 2;

      drawUnifiedCharacter(ctx, daviProfile, {
        x: Math.round(pl.x - pl.camX),
        footY: pl.footY,
        scale: 2,
        pose,
        facing: pl.facing,
        frameIndex,
        shadow: !pl.sitInstanceId,
      });

      // 2ª PASSAGEM: Braços frontais de banco (oclusão), luzes, partículas e placas HiDPI
      for (const item of visibleItems) {
        const st = propStatesRef.current[item.instanceId];
        const effectiveState: StreetPropRuntimeState = blackoutRef.current
          ? { ...st, powered: false }
          : st;
        drawStreetPropFront(
          ctx,
          item.def,
          item.x - pl.camX,
          PLAZA_GROUND_Y,
          effectiveState,
          elapsed,
          2,
          debugRef.current,
        );
      }

      // Pill diegética [E] acima do prop mais próximo
      if (nearest) {
        const nx = Math.round(nearest.x - pl.camX);
        const ny = Math.max(26, PLAZA_GROUND_Y - nearest.def.logicalH * 2 - 22);
        const text = nearest.def.promptLabel.toUpperCase();
        ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
        const tw = Math.ceil(ctx.measureText(text).width) + 20;
        const bx = Math.max(8, Math.min(PLAZA_VIEW_W - tw - 8, Math.round(nx - tw / 2)));
        ctx.fillStyle = '#141013';
        ctx.fillRect(bx - 2, ny - 2, tw + 4, 24);
        ctx.fillStyle = 'rgba(17, 14, 26, 0.94)';
        ctx.fillRect(bx, ny, tw, 20);
        ctx.fillStyle = '#E29A3C';
        ctx.fillRect(bx, ny, tw, 2);
        ctx.fillStyle = '#FEF3C7';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + tw / 2, ny + 11, tw - 10);
      }

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePlazaClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = plazaCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const clickViewX = (e.clientX - rect.left) * (PLAZA_VIEW_W / rect.width);
    const clickViewY = (e.clientY - rect.top) * (PLAZA_VIEW_H / rect.height);
    const clickWorldX = clickViewX + playerRef.current.camX;

    const hit = PLAZA_LAYOUT.find((item) => {
      const hb = getPropWorldHitbox(item.def, item.x, PLAZA_GROUND_Y, 2);
      return (
        clickWorldX >= hb.x - 10 &&
        clickWorldX <= hb.x + hb.w + 10 &&
        clickViewY >= hb.y - 10 &&
        clickViewY <= hb.y + hb.h + 12
      );
    });

    if (hit) {
      if (hit.def.interactionKind !== 'sit') {
        standUpIfSeated();
        playerRef.current.x = Math.max(48, Math.min(PLAZA_WORLD_W - 48, hit.x - hit.def.logicalW - 12));
        playerRef.current.facing = 1;
      }
      triggerPropInteraction(hit, clickWorldX);
    } else if (playerRef.current.sitInstanceId) {
      standUpIfSeated();
      setStatusMsg('Levantou do banco.');
    }
  };

  const toggleBlackout = () => {
    const next = !globalBlackout;
    setGlobalBlackout(next);
    setStatusMsg(next ? 'Apagão Geral ativado na Praça (luzes desligadas).' : 'Energia restaurada na Praça.');
  };

  const resetPlaza = () => {
    propStatesRef.current = buildInitialPlazaStates(customSignText);
    playerRef.current.x = 300;
    playerRef.current.footY = PLAZA_GROUND_Y + 2;
    playerRef.current.sitInstanceId = null;
    playerRef.current.sitSeatId = null;
    setGlobalBlackout(false);
    setStatusMsg('Praça reiniciada: use [A/D] para andar e [E] ou clique nos objetos.');
  };

  const filteredProps =
    catFilter === 'todos' ? STREET_PROPS_CATALOG : STREET_PROPS_CATALOG.filter((p) => p.category === catFilter);

  const countByCat = (c: StreetPropCategory) => STREET_PROPS_CATALOG.filter((p) => p.category === c).length;

  return (
    <div className="ds-page">
      <div className="lib-section-header">
        <div>
          <span className="lib-eyebrow">Decorações Urbanas Interativas · Offscreen 1× → 2×</span>
          <h2 className="lib-page-title">Postes, Árvores UV, Bancos Sentáveis & Props (Em Código)</h2>
          <p className="lib-page-desc">
            Novos sprites procedurais refinados pensando em gameplay real: bancos com 2 assentos e oclusão frontal,
            árvores sob cultivo artificial UV/âmbar com irrigação, postes com disjuntor e equipamentos interativos.
          </p>
        </div>
        <div className="ds-toggle-row">
          <CopyActionButton text={STREET_PROPS_CODE_SNIPPET} label="Copiar Chamada 2 Passagens" variant="primary" />
          <CopyActionButton text={DS_MASTER_PROMPT} label="Copiar Prompt Mestre" variant="amber" />
        </div>
      </div>

      {/* PALCO INTERATIVO JOGÁVEL DA PRAÇA */}
      <section className="ds-section">
        <div className="ds-plaza-toolbar">
          <div className="ds-toggle-row">
            <button
              type="button"
              className={`lib-btn ${globalBlackout ? 'primary' : ''}`}
              onClick={toggleBlackout}
            >
              {globalBlackout ? <LightbulbOff size={14} /> : <Lightbulb size={14} />}
              <span>{globalBlackout ? 'Restaurar Energia' : 'Simular Apagão'}</span>
            </button>

            <label className="ds-toggle-pill">
              <input
                type="checkbox"
                checked={debugHitboxes}
                onChange={(e) => setDebugHitboxes(e.target.checked)}
              />
              <span>Hitboxes & Assentos</span>
            </label>

            <label className="ds-plaza-sign-input">
              <span>Placa:</span>
              <input
                type="text"
                maxLength={22}
                value={customSignText}
                onChange={(e) => setCustomSignText(e.target.value)}
                placeholder="D3 · BOX 07 →"
              />
            </label>

            <button type="button" className="lib-btn" onClick={resetPlaza}>
              <RotateCcw size={14} />
              <span>Resetar Praça</span>
            </button>
          </div>

          <span className="ds-plaza-status">
            <Sparkles size={13} />
            <span>{nearbyHint ? `Perto: ${nearbyHint}` : statusMsg}</span>
          </span>
        </div>

        <div className="ds-stage-wrap">
          <canvas
            ref={plazaCanvasRef}
            onClick={handlePlazaClick}
            aria-label="Praça interativa jogável com Davi e 13 decorações procedurais"
            className="ds-crisp-canvas"
            style={{
              width: '100%',
              aspectRatio: `${PLAZA_VIEW_W} / ${PLAZA_VIEW_H}`,
              display: 'block',
              imageRendering: 'auto',
              cursor: 'pointer',
            }}
          />
        </div>
        <p className="ds-source-ref">
          Controles: [A/D] ou Setas andar · [Shift] correr · [E] interagir (sentar/levantar, ligar/desligar poste,
          irrigar árvore UV, terminal, máquina, lixeira, hidrante) · Clique direto em qualquer objeto também testa a interação.
        </p>
      </section>

      {/* FILTRO & CATÁLOGO DOS 13 PROPS URBANOS INTERATIVOS */}
      <section className="ds-section">
        <div className="ds-section-head">
          <div className="ds-highlight-bar">
            <button
              type="button"
              className={`ds-chip-btn ${catFilter === 'todos' ? 'is-active' : ''}`}
              onClick={() => setCatFilter('todos')}
            >
              Todos ({STREET_PROPS_CATALOG.length})
            </button>
            <button
              type="button"
              className={`ds-chip-btn ${catFilter === 'poste' ? 'is-active' : ''}`}
              onClick={() => setCatFilter('poste')}
            >
              Postes ({countByCat('poste')})
            </button>
            <button
              type="button"
              className={`ds-chip-btn ${catFilter === 'arvore' ? 'is-active' : ''}`}
              onClick={() => setCatFilter('arvore')}
            >
              <Trees size={13} /> Árvores UV ({countByCat('arvore')})
            </button>
            <button
              type="button"
              className={`ds-chip-btn ${catFilter === 'banco' ? 'is-active' : ''}`}
              onClick={() => setCatFilter('banco')}
            >
              Bancos Sentáveis ({countByCat('banco')})
            </button>
            <button
              type="button"
              className={`ds-chip-btn ${catFilter === 'equipamento' ? 'is-active' : ''}`}
              onClick={() => setCatFilter('equipamento')}
            >
              Equipamentos ({countByCat('equipamento')})
            </button>
          </div>

          <label className="ds-toggle-pill">
            <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
            <span>Sobrepor Grade</span>
          </label>
        </div>

        <div className="ds-cards-2col">
          {filteredProps.map((prop) => {
            const toggled = Boolean(cardActiveMap[prop.id]);
            const daviProfile = deriveProfileFromPlayerAppearance();
            return (
              <article key={prop.id} className="ds-showcase-card">
                <div className="ds-card-top">
                  <div className="ds-plaza-card-row">
                    <div>
                      <span className="ds-badge-pill">{INTERACTION_BADGE[prop.interactionKind]}</span>
                      <h3>{prop.name}</h3>
                      <small className="ds-source-ref">
                        1×: {prop.logicalW}×{prop.logicalH}px → Mundo 2×: {prop.logicalW * 2}×{prop.logicalH * 2}px
                      </small>
                    </div>
                    <button
                      type="button"
                      className={`ds-chip-btn ${toggled ? 'is-active' : ''}`}
                      onClick={() => setCardActiveMap((prev) => ({ ...prev, [prop.id]: !prev[prop.id] }))}
                    >
                      {prop.interactionKind === 'sit'
                        ? toggled
                          ? 'Levantar Davi'
                          : 'Testar Sentado'
                        : prop.interactionKind === 'rummage'
                          ? toggled
                            ? 'Fechar Tampa'
                            : 'Abrir Tampa'
                          : toggled
                            ? 'Estado Ativo'
                            : 'Testar Ação'}
                    </button>
                  </div>
                </div>

                <div className="ds-card-canvas">
                  <CrispShowcaseCanvas
                    logicalW={360}
                    logicalH={252}
                    ariaLabel={`Prop urbano ${prop.name} com escala Davi`}
                    drawFrame={(ctx, W, H, elapsed) => {
                      const groundY = H - 24;
                      pRect(ctx, 0, 0, W, groundY, '#12101a', 2);
                      drawSubwayFloor(ctx, W, groundY, H);
                      const cx = Math.round(W * 0.44);
                      const isPowered = prop.interactionKind === 'toggle_light' ? !toggled : !globalBlackout;
                      const cardState: StreetPropRuntimeState = {
                        powered: isPowered,
                        activeTimer: toggled ? 1 : 0,
                        rummaged: prop.interactionKind === 'rummage' && toggled,
                        customSignText,
                        occupiedSeatId: prop.interactionKind === 'sit' && toggled ? 'esq' : null,
                      };
                      drawStreetPropBack(ctx, prop, cx, groundY, cardState, elapsed, 2);

                      const sitMode = prop.interactionKind === 'sit' && toggled;
                      const seat = sitMode ? findNearestSeat(prop, cx, groundY, cx - 20, 2) : null;
                      drawUnifiedCharacter(ctx, daviProfile, {
                        x: seat ? seat.worldX : Math.round(W * 0.78),
                        footY: seat ? seat.worldFootY : groundY + 2,
                        scale: 2,
                        pose: sitMode ? 'seated_front' : 'front_idle',
                        facing: sitMode ? 1 : -1,
                        frameIndex: Math.floor(elapsed * 2) % 2,
                        shadow: !sitMode,
                      });

                      drawStreetPropFront(ctx, prop, cx, groundY, cardState, elapsed, 2, debugHitboxes);
                    }}
                  />
                </div>

                <p className="ds-section-sub">{prop.description}</p>
                <div className="ds-improve-box">
                  <strong>O que melhorar na integração com o jogo:</strong>
                  <ul>
                    {prop.improvements.map((imp, idx) => (
                      <li key={idx}>{imp}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        <div style={{ marginTop: 14 }}>
          <CodeRecipePanel
            codeSnippet={STREET_PROPS_CODE_SNIPPET}
            codexPrompt={STREET_PROPS_CODEX_PROMPT}
            improvements={[
              'Substituir `drawStreetProp` baseado em PNG em `engine.js` e `District04Scene.tsx` por este módulo 100% em código.',
              'Conectar a energia global do D03 ao parâmetro `powered` de postes, árvores UV e terminais.',
              'Adicionar colisão/interação direta dos `seatSlots` nas praças do Distrito 03 e Distrito 04.',
            ]}
          />
        </div>
      </section>

      {/* PROPS DE BANCADA 2PX & MONUMENTO PROCEDURAL */}
      <section className="ds-section">
        <div className="ds-section-head">
          <div>
            <h3 className="ds-section-title">
              <Wrench size={17} />
              <span>Bancada (2px) & Sprite Offscreen Complexo (Monumento 116×92)</span>
            </h3>
            <p className="ds-section-sub">
              Padrões complementares para objetos internos de oficina e sprites complexos cacheados em buffer `1×`.
            </p>
          </div>
        </div>

        <div className="ds-cards-2col">
          {SPRITE_SHOWCASE_ITEMS.slice(1).map((item) => (
            <article key={item.id} className="ds-showcase-card">
              <div className="ds-card-top">
                <div>
                  <span className="ds-badge-pill">
                    <Box size={12} /> {item.gridLabel}
                  </span>
                  <h3>{item.name}</h3>
                  <small className="ds-source-ref">Referência: {item.sourceRef}</small>
                </div>
              </div>

              <div className="ds-card-canvas">
                <CrispShowcaseCanvas
                  logicalW={490}
                  logicalH={240}
                  ariaLabel={`Sprite em código: ${item.name}`}
                  drawFrame={(ctx, W, H, elapsed) => item.draw(ctx, W, H, elapsed, showGrid)}
                />
              </div>

              <CodeRecipePanel
                codeSnippet={item.codeSnippet}
                codexPrompt={item.codexPrompt}
                improvements={item.improvements}
              />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

const ALL_POSES: Array<{ pose: CharacterPose; label: string; facing: 1 | -1 }> = [
  { pose: 'front_idle', label: 'front_idle', facing: 1 },
  { pose: 'back_idle', label: 'back_idle', facing: 1 },
  { pose: 'side_idle', label: 'side_idle', facing: 1 },
  { pose: 'side_walk', label: 'side_walk', facing: 1 },
  { pose: 'side_run', label: 'side_run', facing: 1 },
  { pose: 'side_tired', label: 'side_tired', facing: 1 },
  { pose: 'seated_front', label: 'seated_front', facing: 1 },
  { pose: 'seated_back', label: 'seated_back', facing: 1 },
  { pose: 'combat_guard', label: 'combat_guard', facing: 1 },
  { pose: 'combat_jab', label: 'combat_jab', facing: 1 },
  { pose: 'combat_hook', label: 'combat_hook', facing: 1 },
  { pose: 'combat_block', label: 'combat_block', facing: 1 },
  { pose: 'combat_hit', label: 'combat_hit', facing: 1 },
  { pose: 'combat_ko', label: 'combat_ko', facing: 1 },
  { pose: 'silhouette_front', label: 'silhouette_front', facing: 1 },
  { pose: 'silhouette_side', label: 'silhouette_side', facing: 1 },
];

const NPC_PRESETS: Array<{ label: string; profile: UnifiedCharacterProfile }> = [
  {
    label: 'Davi Carvalho (Padrão)',
    profile: {
      id: 'davi_preset',
      skinColor: '#D9A47C',
      coatColor: '#6E4C31',
      shirtColor: '#8F4A24',
      pantsColor: '#25232E',
      hairColor: '#2C1C14',
      hairStyle: 'short',
      goggles: true,
      hasSatchel: true,
      accentColor: '#E29A3C',
    },
  },
  {
    label: 'Mecânico de Duto',
    profile: {
      id: 'mec_preset',
      skinColor: '#B98664',
      coatColor: '#3B4250',
      shirtColor: '#9A3412',
      pantsColor: '#1E293B',
      hairColor: '#1F1B18',
      hairStyle: 'short',
      hatStyle: 'cap',
      hatColor: '#92400E',
      beard: 'stubble',
      apronColor: '#475569',
      accentColor: '#F59E0B',
    },
  },
  {
    label: 'Guarda da Segurança',
    profile: {
      id: 'guarda_preset',
      skinColor: '#8D5B3A',
      coatColor: '#1E293B',
      shirtColor: '#334155',
      pantsColor: '#0F172A',
      hairColor: '#141013',
      hairStyle: 'short',
      hatStyle: 'guard',
      hatColor: '#1E293B',
      beard: 'mustache',
      respirator: false,
      accentColor: '#50C8C2',
    },
  },
  {
    label: 'Moradora / Feirante',
    profile: {
      id: 'feirante_preset',
      skinColor: '#B98664',
      coatColor: '#7C2D12',
      shirtColor: '#F59E0B',
      pantsColor: '#292524',
      hairColor: '#261812',
      hairStyle: 'bun',
      glasses: true,
      scarfColor: '#50C8C2',
      hasBackpack: true,
    },
  },
];

export const CodeNpcsPage: React.FC = () => {
  const [showZones, setShowZones] = useState(true);
  const [showPixelGrid, setShowPixelGrid] = useState(false);
  const [profile, setProfile] = useState<UnifiedCharacterProfile>(NPC_PRESETS[0].profile);

  const generatedProfileCode = useMemo(() => {
    const clean = Object.fromEntries(
      Object.entries(profile).filter(([, v]) => v !== undefined && v !== false && v !== 'none'),
    );
    return `import { drawUnifiedCharacter, type UnifiedCharacterProfile } from '../engine/unifiedCharacter';

export const CUSTOM_NPC_PROFILE: UnifiedCharacterProfile = ${JSON.stringify(clean, null, 2)};

// Uso em qualquer Canvas HiDPI:
drawUnifiedCharacter(ctx, CUSTOM_NPC_PROFILE, {
  x: npcX,
  footY: groundY,
  scale: 2, // Rua = 2 (88px) | Interior lateral = 2.3..3.5
  pose: 'front_idle',
  facing: 1,
  frameIndex: Math.floor(elapsed * 6) % 4,
  shadow: true,
});`;
  }, [profile]);

  const npcPrompt = `Crie um novo NPC para o UNDERMARKET retornando apenas um objeto UnifiedCharacterProfile compatível com src/engine/unifiedCharacter.ts (anatomia fixa 24x44).
- PROIBIDO inventar outra base corporal ou alterar proporções de cabeça/tronco/pernas.
- Use cores da paleta oficial (#6E4C31, #3B4250, #7C2D12, #1E293B, #25232E, #D9A47C, #B98664, #8D5B3A) e escolha hairStyle, hatStyle, beard, glasses/goggles, apronColor, scarfColor ou hasSatchel/hasBackpack coerentes com a profissão do NPC.`;

  return (
    <div className="ds-page">
      <div className="lib-section-header">
        <div>
          <span className="lib-eyebrow">NPCs & Personagens em Código · Grade Fixa 24×44</span>
          <h2 className="lib-page-title">Blueprint Anatômico, 16 Poses & Gerador de Perfis</h2>
          <p className="lib-page-desc">
            Todos os NPCs compartilham exatamente a mesma malha `24×44` de `unifiedCharacter.ts`. Codex/GPT gera novos
            personagens configurando `UnifiedCharacterProfile` ou adicionando roupas/poses sem quebrar a consistência.
          </p>
        </div>
        <div className="ds-toggle-row">
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={showZones} onChange={(e) => setShowZones(e.target.checked)} />
            <span>Mostrar Zonas 24×44</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={showPixelGrid} onChange={(e) => setShowPixelGrid(e.target.checked)} />
            <span>Grade 1px</span>
          </label>
        </div>
      </div>

      {/* BLUEPRINT ANATÔMICO + GERADOR AO VIVO */}
      <div className="ds-two-col">
        <section className="ds-panel-card">
          <div className="ds-card-head">
            <strong>
              <UserCheck size={15} /> Blueprint Normativo `24×44` (`UNIFIED_BASE_PROPORTIONS`)
            </strong>
            <span>Cabeça 12×12 · Tronco 16×14 · Pernas 14×17 · Âncora footY</span>
          </div>

          <CrispShowcaseCanvas
            logicalW={420}
            logicalH={320}
            ariaLabel="Blueprint anatômico 24x44 do personagem base"
            drawFrame={(ctx, W, H, elapsed) => {
              pRect(ctx, 0, 0, W, H, '#12101a', 2);
              const scale = 6;
              const charW = UNIFIED_BASE_PROPORTIONS.logicalWidth * scale; // 144
              const charH = UNIFIED_BASE_PROPORTIONS.logicalHeight * scale; // 264
              const cx = Math.round(W * 0.34);
              const leftX = cx - charW / 2;
              const topY = 24;
              const footY = topY + charH;

              if (showPixelGrid) {
                ctx.save();
                ctx.strokeStyle = 'rgba(255,255,255,0.06)';
                ctx.lineWidth = 1;
                for (let px = 0; px <= 24; px += 1) {
                  ctx.beginPath();
                  ctx.moveTo(leftX + px * scale, topY);
                  ctx.lineTo(leftX + px * scale, footY);
                  ctx.stroke();
                }
                for (let py = 0; py <= 44; py += 1) {
                  ctx.beginPath();
                  ctx.moveTo(leftX, topY + py * scale);
                  ctx.lineTo(leftX + charW, topY + py * scale);
                  ctx.stroke();
                }
                ctx.restore();
              }

              drawUnifiedCharacter(ctx, profile, {
                x: cx,
                footY,
                scale,
                pose: 'front_idle',
                facing: 1,
                frameIndex: Math.floor(elapsed * 2) % 2,
                shadow: true,
              });

              if (showZones) {
                const { head, torso, legs } = UNIFIED_BASE_PROPORTIONS;
                const drawZone = (z: { x: number; y: number; width: number; height: number }, color: string, label: string) => {
                  const zx = leftX + z.x * scale;
                  const zy = topY + z.y * scale;
                  const zw = z.width * scale;
                  const zh = z.height * scale;
                  ctx.strokeStyle = color;
                  ctx.lineWidth = 2;
                  ctx.strokeRect(zx, zy, zw, zh);
                  ctx.fillStyle = color;
                  ctx.font = 'bold 11px "JetBrains Mono", monospace';
                  ctx.textAlign = 'left';
                  ctx.fillText(label, leftX + charW + 14, Math.round(zy + zh / 2 + 4));
                };
                drawZone(head, '#50C8C2', `Cabeça: ${head.width}×${head.height} (y=${head.y})`);
                drawZone(torso, '#E29A3C', `Tronco: ${torso.width}×${torso.height} (y=${torso.y})`);
                drawZone(legs, '#7cc447', `Pernas: ${legs.width}×${legs.height} (y=${legs.y})`);

                // Linha footY
                ctx.strokeStyle = '#f05d4e';
                ctx.beginPath();
                ctx.moveTo(leftX - 16, footY);
                ctx.lineTo(leftX + charW + 16, footY);
                ctx.stroke();
                ctx.fillStyle = '#f05d4e';
                ctx.fillText('footY (âncora chão)', leftX + charW + 14, footY + 4);
              }
            }}
          />
        </section>

        <section className="ds-panel-card">
          <div className="ds-card-head">
            <strong>
              <Users size={15} /> Gerador Rápido de `UnifiedCharacterProfile`
            </strong>
            <span>Turnaround ao vivo + código pronto para copiar</span>
          </div>

          <div className="ds-highlight-bar" style={{ marginBottom: 10 }}>
            {NPC_PRESETS.map((pr) => (
              <button
                key={pr.label}
                type="button"
                className={`ds-chip-btn ${profile.id === pr.profile.id ? 'is-active' : ''}`}
                onClick={() => setProfile(pr.profile)}
              >
                {pr.label}
              </button>
            ))}
          </div>

          <CrispShowcaseCanvas
            logicalW={420}
            logicalH={126}
            ariaLabel="Turnaround animado do perfil selecionado"
            drawFrame={(ctx, W, H, elapsed) => {
              pRect(ctx, 0, 0, W, H, '#15121e', 2);
              pRect(ctx, 0, H - 18, W, 18, '#231f2e', 2);
              const slots: Array<{ x: number; pose: CharacterPose; label: string }> = [
                { x: 64, pose: 'front_idle', label: 'FRENTE' },
                { x: 164, pose: 'side_walk', label: 'ANDANDO' },
                { x: 264, pose: 'back_idle', label: 'COSTAS' },
                { x: 356, pose: 'combat_jab', label: 'LUTANDO' },
              ];
              for (const sl of slots) {
                drawUnifiedCharacter(ctx, profile, {
                  x: sl.x,
                  footY: H - 16,
                  scale: 2.0,
                  pose: sl.pose,
                  facing: 1,
                  frameIndex: Math.floor(elapsed * 6) % 4,
                  shadow: true,
                });
                ctx.fillStyle = '#93a1b8';
                ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(sl.label, sl.x, 14);
              }
            }}
          />

          <div className="ds-npc-controls">
            <label>
              Pele
              <input
                type="color"
                value={profile.skinColor}
                onChange={(e) => setProfile((p) => ({ ...p, skinColor: e.target.value }))}
              />
            </label>
            <label>
              Casaco
              <input
                type="color"
                value={profile.coatColor}
                onChange={(e) => setProfile((p) => ({ ...p, coatColor: e.target.value }))}
              />
            </label>
            <label>
              Calça
              <input
                type="color"
                value={profile.pantsColor || '#25232E'}
                onChange={(e) => setProfile((p) => ({ ...p, pantsColor: e.target.value }))}
              />
            </label>
            <label>
              Cabelo
              <select
                value={profile.hairStyle || 'short'}
                onChange={(e) => setProfile((p) => ({ ...p, hairStyle: e.target.value as HairStyleVariant }))}
              >
                {(['short', 'quiff', 'bun', 'long', 'bald', 'curly', 'braids'] as HairStyleVariant[]).map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Chapéu
              <select
                value={profile.hatStyle || 'none'}
                onChange={(e) => setProfile((p) => ({ ...p, hatStyle: e.target.value as HatStyleVariant }))}
              >
                {(['none', 'cap', 'guard', 'operator', 'baker', 'beanie', 'hood', 'bandana'] as HatStyleVariant[]).map(
                  (hat) => (
                    <option key={hat} value={hat}>
                      {hat}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label>
              Barba
              <select
                value={profile.beard || 'none'}
                onChange={(e) => setProfile((p) => ({ ...p, beard: e.target.value as BeardVariant }))}
              >
                {(['none', 'stubble', 'beard', 'mustache'] as BeardVariant[]).map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="ds-toggle-row" style={{ marginBottom: 10 }}>
            <label className="ds-toggle-pill">
              <input
                type="checkbox"
                checked={Boolean(profile.goggles)}
                onChange={(e) => setProfile((p) => ({ ...p, goggles: e.target.checked }))}
              />
              <span>Óculos Oficina</span>
            </label>
            <label className="ds-toggle-pill">
              <input
                type="checkbox"
                checked={Boolean(profile.glasses)}
                onChange={(e) => setProfile((p) => ({ ...p, glasses: e.target.checked }))}
              />
              <span>Óculos Leitura</span>
            </label>
            <label className="ds-toggle-pill">
              <input
                type="checkbox"
                checked={Boolean(profile.hasSatchel)}
                onChange={(e) => setProfile((p) => ({ ...p, hasSatchel: e.target.checked }))}
              />
              <span>Bolsa</span>
            </label>
            <label className="ds-toggle-pill">
              <input
                type="checkbox"
                checked={Boolean(profile.respirator)}
                onChange={(e) => setProfile((p) => ({ ...p, respirator: e.target.checked }))}
              />
              <span>Respirador</span>
            </label>
          </div>

          <CodeRecipePanel
            codeSnippet={generatedProfileCode}
            codexPrompt={npcPrompt}
            improvements={[
              'Unificar todos os NPCs legados do `ElevatorScene` (`drawViselnerFigure`) para usar diretamente `drawUnifiedCharacter`.',
              'Permitir expressões simples no busto de diálogo sem destoar dos olhos em blocos do sprite 24×44.',
            ]}
          />
        </section>
      </div>

      {/* MATRIZ AO VIVO DAS 16 POSES */}
      <section className="ds-section">
        <div className="ds-section-head">
          <div>
            <h3 className="ds-section-title">
              <span>Matriz Completa das 16 Poses Oficiais (`drawUnifiedCharacter`)</span>
            </h3>
            <p className="ds-section-sub">
              Todas as 16 poses suportadas pelo sistema unificado — cada uma animada ao vivo com o perfil atual acima.
            </p>
          </div>
          <CopyActionButton text={generatedProfileCode} label="Copiar Perfil & Chamada TS" variant="primary" />
        </div>

        <div className="ds-stage-wrap">
          <CrispShowcaseCanvas
            logicalW={960}
            logicalH={280}
            ariaLabel="Matriz das 16 poses oficiais de unifiedCharacter"
            drawFrame={(ctx, W, H, elapsed) => {
              pRect(ctx, 0, 0, W, H, '#111019', 2);
              const cols = 8;
              const cellW = W / cols;
              const cellH = H / 2;
              ALL_POSES.forEach((item, idx) => {
                const col = idx % cols;
                const row = Math.floor(idx / cols);
                const cx = Math.round(col * cellW + cellW / 2);
                const top = Math.round(row * cellH);
                pRect(ctx, col * cellW + 4, top + 4, cellW - 8, cellH - 8, '#171522', 2);
                pRect(ctx, col * cellW + 4, top + cellH - 26, cellW - 8, 22, '#1f1c2d', 2);
                drawUnifiedCharacter(ctx, profile, {
                  x: cx,
                  footY: top + cellH - 24,
                  scale: 1.95,
                  pose: item.pose,
                  facing: item.facing,
                  frameIndex: Math.floor(elapsed * 5 + idx) % 4,
                  shadow: true,
                });
                ctx.fillStyle = '#E29A3C';
                ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(item.label, cx, top + cellH - 11, cellW - 12);
              });
            }}
          />
        </div>
      </section>
    </div>
  );
};
