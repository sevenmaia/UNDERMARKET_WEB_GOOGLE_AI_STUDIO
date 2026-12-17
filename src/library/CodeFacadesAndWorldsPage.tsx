import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Building2, Compass, Eye, Layers, Mountain, Store, Zap } from 'lucide-react';
import {
  BACKGROUND_LAYER_RECIPES,
  FACADE_SHOWCASE_ITEMS,
  INTERIOR_SHOWCASE_ITEMS,
  drawFacadeComparisonStreet,
  drawSaggingCable,
  drawSubterraneanParallaxScene,
  drawSubwayFloor,
  pRect,
  pStepLine,
  type InteriorLayerFlags,
  type ParallaxLayerFlags,
  type ParallaxThemeId,
} from './codeArtRenderers';
import { DS_MASTER_PROMPT } from './codeDesignTokens';
import { CodeRecipePanel, CopyActionButton, CrispShowcaseCanvas } from './CodeGuideShared';
import { syncHiDpiCanvas } from '../engine/canvasCrisp';
import {
  PROCEDURAL_BUILDINGS_CATALOG,
  drawProceduralBuilding,
  getProceduralBuildingMeta,
  getProceduralBuildingSnippet,
  type ProceduralBuildingDef,
  type ProceduralBuildingLot,
  type ProceduralDistrict,
} from '../engine/proceduralBuildings';
import {
  deriveProfileFromPlayerAppearance,
  drawUnifiedCharacter,
  type CharacterPose,
} from '../engine/unifiedCharacter';

const MOD_STAGE_W = 1160;
const MOD_STAGE_H = 440;
const MOD_STAGE_GROUND_Y = MOD_STAGE_H - 36;
const MOD_GAP_1X = 26;
const MOD_START_X_1X = 34;

interface StreetPlacement {
  def: ProceduralBuildingDef;
  x1x: number;
}

const LOT_ORDER: readonly ProceduralBuildingLot[] = [
  'superficie',
  'favela',
  'habitacoes',
  'infra',
  'circulacao',
  'ferrovias',
  'lote3',
  'lote1',
  'lote2',
  'lote4a',
  'lote4b',
  'lote6',
  'produtiva',
  'v2',
];

const LOT_META: Record<ProceduralBuildingLot, { label: string; color: string; border: string }> = {
  superficie: { label: 'Superfície V2', color: '#fde68a', border: '#f59e0b' },
  favela: { label: 'Favela D06/D07', color: '#fdba74', border: '#ea580c' },
  habitacoes: { label: 'Habitações', color: '#fcd34d', border: '#d97706' },
  infra: { label: 'Infra D06/D07', color: '#67e8f9', border: '#0891b2' },
  circulacao: { label: 'Circulação', color: '#c4b5fd', border: '#8b5cf6' },
  ferrovias: { label: 'Ferrovias', color: '#93c5fd', border: '#3b82f6' },
  lote3: { label: 'Lote 3 · Comércio D03', color: '#fde68a', border: '#E29A3C' },
  lote1: { label: 'Lote 1 · Arena & Lazer', color: '#fca5a5', border: '#f05d4e' },
  lote2: { label: 'Lote 2 · Prédios Grandes', color: '#fcd34d', border: '#f5b041' },
  lote4a: { label: 'Lote 4A · Público & Transp.', color: '#a5f3fc', border: '#50C8C2' },
  lote4b: { label: 'Lote 4B · D02 & D05', color: '#bae6fd', border: '#38bdf8' },
  lote6: { label: 'Lote 6 · Fazendas D01', color: '#bbf7d0', border: '#7cc447' },
  produtiva: { label: 'Expansão D01 & D05', color: '#c4b5fd', border: '#a78bfa' },
  v2: { label: 'Base V2 · Casas/Lojas', color: '#99f6e4', border: '#3c848e' },
};

const ModularBuildingsShowcaseSection: React.FC = () => {
  const [lotFilter, setLotFilter] = useState<'all' | ProceduralBuildingLot>('superficie');
  const [districtFilter, setDistrictFilter] = useState<'all' | ProceduralDistrict>('all');
  const [showAllCards, setShowAllCards] = useState(false);
  const [lightsOn, setLightsOn] = useState(true);
  const [modAnimate, setModAnimate] = useState(true);
  const [modShowSigns, setModShowSigns] = useState(true);
  const [showAudit, setShowAudit] = useState(false);
  const [zoomMode, setZoomMode] = useState<'2x' | '1x'>('2x');
  const [globalSignOverride, setGlobalSignOverride] = useState('');
  const [cardSignTexts, setCardSignTexts] = useState<Record<string, Record<string, string>>>({});
  const [streetStatus, setStreetStatus] = useState(
    'Use A / D ou Setas (Shift corre) para caminhar com o Davi em frente às fachadas modulares 1× → 2×.',
  );

  const filteredBuildings = useMemo(() => {
    return PROCEDURAL_BUILDINGS_CATALOG.filter((def) => {
      if (lotFilter !== 'all' && def.lot !== lotFilter) return false;
      if (districtFilter !== 'all' && !def.district.includes(districtFilter)) return false;
      return true;
    });
  }, [lotFilter, districtFilter]);

  const streetLayout = useMemo<{ items: StreetPlacement[]; worldW1x: number }>(() => {
    let cursor = MOD_START_X_1X;
    const items: StreetPlacement[] = [];
    for (const def of filteredBuildings) {
      items.push({ def, x1x: cursor });
      cursor += def.w + MOD_GAP_1X;
    }
    return { items, worldW1x: Math.max(cursor + 48, 360) };
  }, [filteredBuildings]);

  const layoutRef = useRef(streetLayout);
  layoutRef.current = streetLayout;
  const lightsRef = useRef(lightsOn);
  lightsRef.current = lightsOn;
  const animateRef = useRef(modAnimate);
  animateRef.current = modAnimate;
  const signsRef = useRef(modShowSigns);
  signsRef.current = modShowSigns;
  const auditRef = useRef(showAudit);
  auditRef.current = showAudit;
  const zoomRef = useRef(zoomMode);
  zoomRef.current = zoomMode;
  const globalSignRef = useRef(globalSignOverride);
  globalSignRef.current = globalSignOverride;
  const cardSignsRef = useRef(cardSignTexts);
  cardSignsRef.current = cardSignTexts;

  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef({
    x1x: 84,
    camX1x: 0,
    facing: 1 as 1 | -1,
    moving: false,
    running: false,
  });
  const keysRef = useRef({ left: false, right: false, shift: false });

  useEffect(() => {
    const pl = playerRef.current;
    const { items, worldW1x } = streetLayout;
    if (items.length === 0) {
      pl.x1x = 60;
      pl.camX1x = 0;
      setStreetStatus('Nenhum prédio neste filtro. Selecione outro Lote ou Distrito.');
      return;
    }
    if (pl.x1x > worldW1x - 24 || pl.x1x < 24) {
      pl.x1x = Math.min(worldW1x - 24, items[0].x1x + Math.round(items[0].def.w * 0.4));
      pl.camX1x = Math.max(0, pl.x1x - 160);
    }
  }, [streetLayout]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.left = true;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.right = true;
      if (e.key === 'Shift') keysRef.current.shift = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.left = false;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.right = false;
      if (e.key === 'Shift') keysRef.current.shift = false;
    };

    const clearKeys = () => {
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.shift = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, []);

  useEffect(() => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let lastStatusKey = '';
    const daviProfile = deriveProfileFromPlayerAppearance();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (animateRef.current) {
        elapsed += dt;
      }

      const scale = zoomRef.current === '2x' ? 2 : 1;
      const viewW1x = MOD_STAGE_W / scale;
      const { items, worldW1x } = layoutRef.current;
      const maxX1x = Math.max(48, worldW1x - 24);

      const pl = playerRef.current;
      const dir = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
      if (dir !== 0) {
        pl.facing = dir > 0 ? 1 : -1;
        pl.moving = true;
        pl.running = keysRef.current.shift;
        const speed1x = pl.running ? 145 : 92;
        pl.x1x = Math.max(24, Math.min(maxX1x, pl.x1x + dir * speed1x * dt));
      } else {
        pl.moving = false;
        pl.running = false;
      }

      const maxCam1x = Math.max(0, worldW1x - viewW1x);
      const targetCam1x = Math.max(0, Math.min(maxCam1x, pl.x1x - viewW1x * 0.45));
      pl.camX1x += (targetCam1x - pl.camX1x) * Math.min(1, dt * 8);

      // Detecta prédio e porta em frente ao Davi para barra de status
      let activeItem: StreetPlacement | null = null;
      for (const item of items) {
        if (pl.x1x >= item.x1x - 8 && pl.x1x <= item.x1x + item.def.w + 8) {
          activeItem = item;
          break;
        }
      }

      let statusKey = 'walk';
      let nextStatus =
        'Corredor entre quadras · Use A / D (ou Setas) para explorar as fachadas modulares ao lado do Davi (24×44 → 48×88px).';

      if (activeItem) {
        const meta = getProceduralBuildingMeta(activeItem.def.id);
        const relX = pl.x1x - activeItem.x1x;
        const doorHit = meta.doorRects.find((d) => relX >= d.x - 4 && relX <= d.x + d.w + 4);
        if (doorHit) {
          statusKey = `${activeItem.def.id}:${doorHit.x}:${doorHit.w}`;
          const fitNote = doorHit.w >= 28 ? 'Davi 24×44 cabe com folga' : 'largura justa para Davi 24px';
          nextStatus = `${activeItem.def.name} (${activeItem.def.district}) · ${activeItem.def.w}×${activeItem.def.h}px (1×) → ${activeItem.def.w * 2}×${activeItem.def.h * 2}px (2×) · Abertura ${doorHit.kind} ${doorHit.w}×${doorHit.h}px (${doorHit.w * 2}×${doorHit.h * 2}px em 2× — ${fitNote})`;
        } else {
          statusKey = activeItem.def.id;
          nextStatus = `${activeItem.def.name} (${activeItem.def.district} · ${activeItem.def.floors}F) · ${activeItem.def.w}×${activeItem.def.h}px (1×) → ${activeItem.def.w * 2}×${activeItem.def.h * 2}px (2×) · ${meta.doorRects.length} abertura(s), ${meta.signRects.length} placa(s)`;
        }
      }

      if (statusKey !== lastStatusKey) {
        lastStatusKey = statusKey;
        setStreetStatus(nextStatus);
      }

      syncHiDpiCanvas(canvas, ctx, MOD_STAGE_W, MOD_STAGE_H, canvas);
      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // Fundo 100% subterrâneo fechado (zero céu aberto!)
      pRect(ctx, 0, 0, MOD_STAGE_W, MOD_STAGE_GROUND_Y, '#100f18', 3);
      pRect(ctx, 0, 0, MOD_STAGE_W, 24, '#0b0a10', 3);
      pRect(ctx, 0, 24, MOD_STAGE_W, 6, '#231f2e', 3);
      const colOff = -Math.round((pl.camX1x * scale * 0.35) % 264);
      for (let gx = colOff - 264; gx < MOD_STAGE_W + 264; gx += 264) {
        pRect(ctx, gx, 27, 15, MOD_STAGE_GROUND_Y - 27, '#171422', 3);
        pStepLine(ctx, gx + 15, 27, gx + 132, 57, 3, '#211d30', 3);
      }
      pRect(ctx, 0, 54, MOD_STAGE_W, 6, '#262134', 3);
      drawSaggingCable(ctx, 0, 42, MOD_STAGE_W, 44, 12, '#141013');
      drawSubwayFloor(ctx, MOD_STAGE_W, MOD_STAGE_GROUND_Y, MOD_STAGE_H);

      const groundYIn1x = MOD_STAGE_GROUND_Y / scale;
      const gOverride = globalSignRef.current.trim();

      // Renderiza apenas prédios visíveis no viewport
      for (const item of items) {
        const leftScreen = (item.x1x - pl.camX1x - 40) * scale;
        const rightScreen = (item.x1x - pl.camX1x + item.def.w + 40) * scale;
        if (rightScreen < -40 || leftScreen > MOD_STAGE_W + 40) continue;

        const baseCardSigns = cardSignsRef.current[item.def.id] ?? {};
        const mergedSigns = gOverride ? { ...baseCardSigns, sign_1: gOverride } : baseCardSigns;

        drawProceduralBuilding(ctx, item.def.id, item.x1x - pl.camX1x, groundYIn1x, {
          scale,
          lights: lightsRef.current,
          animate: animateRef.current,
          time: elapsed,
          showSigns: signsRef.current,
          signTexts: mergedSigns,
          flicker: lightsRef.current,
          showAudit: auditRef.current,
        });
      }

      // Davi real (drawUnifiedCharacter 24×44) na MESMA escala da rua
      const pose: CharacterPose = pl.moving ? (pl.running ? 'side_run' : 'side_walk') : 'front_idle';
      const frameIndex = pl.moving
        ? Math.floor(elapsed * (pl.running ? 11 : 7)) % 4
        : Math.floor(elapsed * 2) % 2;

      drawUnifiedCharacter(ctx, daviProfile, {
        x: Math.round((pl.x1x - pl.camX1x) * scale),
        footY: MOD_STAGE_GROUND_Y + (scale === 2 ? 2 : 1),
        scale,
        pose,
        facing: pl.facing,
        frameIndex,
        shadow: true,
      });

      // Modo Apagão sutil sem apagar placas HiDPI
      if (!lightsRef.current) {
        ctx.fillStyle = 'rgba(7, 8, 16, 0.24)';
        ctx.fillRect(0, 0, MOD_STAGE_W, MOD_STAGE_GROUND_Y);
      }

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const updateCardSign = (buildingId: string, slotId: string, value: string) => {
    setCardSignTexts((prev) => ({
      ...prev,
      [buildingId]: {
        ...(prev[buildingId] ?? {}),
        [slotId]: value,
      },
    }));
  };

  const lotCounts = useMemo(() => {
    const counts: Record<ProceduralBuildingLot, number> = {
      superficie: 0,
      favela: 0,
      habitacoes: 0,
      infra: 0,
      circulacao: 0,
      ferrovias: 0,
      lote1: 0,
      lote2: 0,
      lote3: 0,
      lote4a: 0,
      lote4b: 0,
      lote6: 0,
      produtiva: 0,
      v2: 0,
    };
    for (const def of PROCEDURAL_BUILDINGS_CATALOG) {
      counts[def.lot] += 1;
    }
    return counts;
  }, []);

  const visibleCards = useMemo(
    () => (showAllCards || filteredBuildings.length <= 12 ? filteredBuildings : filteredBuildings.slice(0, 12)),
    [filteredBuildings, showAllCards],
  );

  return (
    <section className="ds-section ds-modular-section">
      <div className="ds-section-head">
        <div>
          <span className="ds-badge-pill">
            <Zap size={12} /> Refino Ativo no Motor · Cache 1× → Blit 2×
          </span>
          <h3 className="ds-section-title" style={{ marginTop: 6 }}>
            <Building2 size={17} />
            <span>
              Catálogo Modular Integrado · D01–D07 + Superfície ({PROCEDURAL_BUILDINGS_CATALOG.length} Estruturas & Fachadas 1× → 2×)
            </span>
          </h3>
          <p className="ds-section-sub">
            Módulos reais em <code>src/engine/proceduralBuildings/</code> já com os refinos do motor: halos derramando na
            calçada sem recorte reto, energia independente <code>alwaysOn</code> no Apagão, trem animado, elevador, sacos
            de pancada, letreiros HiDPI e Davi canônico (24×44).
          </p>
        </div>

        <div className="ds-toggle-row">
          <button
            type="button"
            className={`ds-chip-btn ${zoomMode === '2x' ? 'is-active' : ''}`}
            onClick={() => setZoomMode('2x')}
          >
            Zoom 2× (Rua Real)
          </button>
          <button
            type="button"
            className={`ds-chip-btn ${zoomMode === '1x' ? 'is-active' : ''}`}
            onClick={() => setZoomMode('1x')}
          >
            Zoom 1× (Prédio Inteiro)
          </button>
        </div>
      </div>

      {/* BARRA DE FILTROS + CONTROLES AO VIVO */}
      <div className="ds-plaza-toolbar">
        <div className="ds-highlight-bar">
          <span>Lote:</span>
          {LOT_ORDER.map((lot) => (
            <button
              key={lot}
              type="button"
              className={`ds-chip-btn ${lotFilter === lot ? 'is-active' : ''}`}
              onClick={() => {
                setLotFilter(lot);
                setShowAllCards(false);
              }}
            >
              {LOT_META[lot].label.split(' · ')[0]} ({lotCounts[lot]})
            </button>
          ))}
          <button
            type="button"
            className={`ds-chip-btn ${lotFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => {
              setLotFilter('all');
              setShowAllCards(false);
            }}
          >
            Todos ({PROCEDURAL_BUILDINGS_CATALOG.length})
          </button>

          <span style={{ marginLeft: 8 }}>Distrito:</span>
          {(['all', 'D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'SUP'] as const).map((dist) => (
            <button
              key={dist}
              type="button"
              className={`ds-chip-btn ${districtFilter === dist ? 'is-active' : ''}`}
              onClick={() => {
                setDistrictFilter(dist);
                setShowAllCards(false);
              }}
            >
              {dist === 'all' ? 'Todos' : dist}
            </button>
          ))}
        </div>

        <div className="ds-toggle-row">
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={lightsOn} onChange={(e) => setLightsOn(e.target.checked)} />
            <span>Luzes (Apagão)</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={modAnimate} onChange={(e) => setModAnimate(e.target.checked)} />
            <span>Animações 60 FPS</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={modShowSigns} onChange={(e) => setModShowSigns(e.target.checked)} />
            <span>Placas HiDPI</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={showAudit} onChange={(e) => setShowAudit(e.target.checked)} />
            <span>Auditar Portas & Placas</span>
          </label>
          <label className="ds-plaza-sign-input">
            <span>Placa 1 Global:</span>
            <input
              type="text"
              value={globalSignOverride}
              onChange={(e) => setGlobalSignOverride(e.target.value)}
              placeholder="ex: BOX 07 / VIP"
              maxLength={28}
            />
          </label>
        </div>
      </div>

      {/* PALCO JOGÁVEL DE RUA COM O DAVI REAL */}
      <div className="ds-stage-wrap">
        <canvas
          ref={stageCanvasRef}
          tabIndex={0}
          onClick={(e) => e.currentTarget.focus()}
          aria-label="Rua jogável com fachadas modulares Lotes 1-6, Expansão e Base V2 e protagonista Davi"
          style={{ width: '100%', height: 'auto', display: 'block', imageRendering: 'auto', cursor: 'crosshair' }}
        />
      </div>

      <div className="ds-mod-stage-hint">
        <div className="ds-plaza-status">
          <Compass size={14} />
          <span>{streetStatus}</span>
        </div>
        <span className="ds-source-ref">
          Clique no palco para focar · Teclas: <code>A</code>/<code>D</code> ou <code>←</code>/<code>→</code> +{' '}
          <code>Shift</code>
        </span>
      </div>

      {/* GRADE DE CARDS INDIVIDUAIS DOS PRÉDIOS FILTRADOS */}
      {filteredBuildings.length === 0 ? (
        <div className="ds-master-prompt-card">
          <p style={{ margin: 0, color: '#fde68a' }}>
            Nenhuma fachada combina o filtro <strong>{lotFilter.toUpperCase()}</strong> com o distrito{' '}
            <strong>{districtFilter}</strong>. Troque o distrito ou selecione <strong>Todos</strong> para inspecionar.
          </p>
        </div>
      ) : (
        <>
          <div className="ds-cards-2col">
            {visibleCards.map((def) => {
              const meta = getProceduralBuildingMeta(def.id);
              const cardTexts = cardSignTexts[def.id] ?? {};
              const daviProfile = deriveProfileFromPlayerAppearance();
              const lotStyle = LOT_META[def.lot];

              return (
                <article key={def.id} className="ds-showcase-card">
                  <div className="ds-card-top">
                    <div>
                      <div className="ds-mod-meta-pills">
                        <span
                          className="ds-badge-pill"
                          style={{
                            borderColor: lotStyle.border,
                            color: lotStyle.color,
                          }}
                        >
                          {lotStyle.label.split(' · ')[0]} · {def.district}
                        </span>
                        <span className="ds-badge-pill">{def.floors} pavimentos</span>
                      </div>
                      <h3>{def.name}</h3>
                      <small className="ds-source-ref">
                        ID: <code>{def.id}</code> · {def.w}×{def.h}px (1×) → {def.w * 2}×{def.h * 2}px (2×) ·{' '}
                        {meta.doorRects.length} abertura(s) · {meta.signRects.length} placa(s) · {meta.lightSlots.length}{' '}
                        luz(es) · {meta.motionSlots.length} efeito(s)
                      </small>
                    </div>
                    <CopyActionButton
                      text={getProceduralBuildingSnippet(def)}
                      label="Copiar Uso"
                      variant="default"
                    />
                  </div>

                  <div className="ds-card-canvas">
                    <CrispShowcaseCanvas
                      logicalW={480}
                      logicalH={300}
                      paused={!modAnimate}
                      ariaLabel={`Prévia modular de ${def.name} ao lado do Davi na mesma escala`}
                      drawFrame={(ctx, W, H, elapsed) => {
                        const groundY = H - 26;
                        pRect(ctx, 0, 0, W, groundY, '#100f18', 3);
                        drawSubwayFloor(ctx, W, groundY, H);

                        const extraTop = def.lot === 'v2' ? 24 : 8;
                        const fitScale = Math.min(2, (W - 96) / (def.w + 36), (H - 52) / (def.h + extraTop));
                        const drawX1x = (W / fitScale - (def.w + 34)) / 2;
                        const groundY1x = groundY / fitScale;

                        drawProceduralBuilding(ctx, def.id, drawX1x, groundY1x, {
                          scale: fitScale,
                          lights: lightsOn,
                          animate: modAnimate,
                          time: modAnimate ? elapsed : 0,
                          showSigns: modShowSigns,
                          signTexts: cardTexts,
                          flicker: lightsOn,
                          showAudit,
                        });

                        drawUnifiedCharacter(ctx, daviProfile, {
                          x: Math.round((drawX1x + def.w + 18) * fitScale),
                          footY: groundY + (fitScale >= 1.5 ? 2 : 1),
                          scale: fitScale,
                          pose: 'front_idle',
                          facing: -1,
                          frameIndex: modAnimate ? Math.floor(elapsed * 2) % 2 : 0,
                          shadow: true,
                        });

                        if (!lightsOn) {
                          ctx.fillStyle = 'rgba(7, 8, 16, 0.22)';
                          ctx.fillRect(0, 0, W, groundY);
                        }
                      }}
                    />
                  </div>

                  <p className="ds-section-sub" style={{ margin: 0 }}>
                    {def.description}
                  </p>

                  {meta.signRects.length > 0 && (
                    <div className="ds-mod-signs-grid">
                      {meta.signRects.map((slot) => (
                        <label key={slot.id} className="ds-plaza-sign-input">
                          <span>{slot.id.replace('sign_', 'Placa ')}:</span>
                          <input
                            type="text"
                            value={cardTexts[slot.id] ?? slot.defaultText}
                            onChange={(e) => updateCardSign(def.id, slot.id, e.target.value)}
                            maxLength={36}
                          />
                        </label>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {!showAllCards && filteredBuildings.length > 12 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
              <button type="button" className="lib-btn ds-btn-amber" onClick={() => setShowAllCards(true)}>
                Mostrar todos os {filteredBuildings.length} cards (agora exibindo 12 para fluidez)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export const CodeFacadesPage: React.FC = () => {
  const [showGrid, setShowGrid] = useState(false);
  const [showRuler, setShowRuler] = useState(true);
  const [animate, setAnimate] = useState(true);
  const [walkDavi, setWalkDavi] = useState(true);
  const [showSignText, setShowSignText] = useState(true);
  const [highlightId, setHighlightId] = useState<string | 'all'>('all');

  return (
    <div className="ds-page">
      <div className="lib-section-header">
        <div>
          <span className="lib-eyebrow">Guia de Fachadas em Código · Grade 3px & Cache 1× → 2×</span>
          <h2 className="lib-page-title">Fachadas em Código (Comércio D03, Residencial D04 & Lotes Modulares)</h2>
          <p className="lib-page-desc">
            Todas as fachadas abaixo são renderizadas 100% em Canvas 2D procedural (sem imagens). Caminhe com o Davi na
            rua ao vivo para validar escala (24×44 → 88px), aberturas e letreiros dinâmicos.
          </p>
        </div>
        <CopyActionButton text={DS_MASTER_PROMPT} label="Copiar Prompt Mestre" variant="amber" />
      </div>

      {/* CATÁLOGO MODULAR INTEGRADO (LOTE 2 + BASE V2) */}
      <ModularBuildingsShowcaseSection />

      {/* TIRA COMPARATIVA DE COERÊNCIA DA RUA */}
      <section className="ds-section">
        <div className="ds-section-head">
          <div>
            <h3 className="ds-section-title">
              <Store size={17} />
              <span>Tira Comparativa de Coerência (6 Fachadas na Mesma Rua + Davi)</span>
            </h3>
            <p className="ds-section-sub">
              Verifique alturas equivalentes (162px + platibanda), cores de calçada, toldos e proporção do personagem.
            </p>
          </div>
          <div className="ds-toggle-row">
            <label className="ds-toggle-pill">
              <input type="checkbox" checked={showRuler} onChange={(e) => setShowRuler(e.target.checked)} />
              <span>Régua 162/88px</span>
            </label>
            <label className="ds-toggle-pill">
              <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
              <span>Grade 12px</span>
            </label>
            <label className="ds-toggle-pill">
              <input type="checkbox" checked={walkDavi} onChange={(e) => setWalkDavi(e.target.checked)} />
              <span>Caminhada Davi</span>
            </label>
            <label className="ds-toggle-pill">
              <input type="checkbox" checked={animate} onChange={(e) => setAnimate(e.target.checked)} />
              <span>Animações</span>
            </label>
            <label className="ds-toggle-pill">
              <input type="checkbox" checked={showSignText} onChange={(e) => setShowSignText(e.target.checked)} />
              <span>Letreiros Dinâmicos</span>
            </label>
          </div>
        </div>

        <div className="ds-highlight-bar">
          <span>Destacar Fachada:</span>
          <button
            type="button"
            className={`ds-chip-btn ${highlightId === 'all' ? 'is-active' : ''}`}
            onClick={() => setHighlightId('all')}
          >
            Todas (6)
          </button>
          {FACADE_SHOWCASE_ITEMS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`ds-chip-btn ${highlightId === f.id ? 'is-active' : ''}`}
              onClick={() => setHighlightId(f.id)}
            >
              {f.name.split(' (')[0]}
            </button>
          ))}
        </div>

        <div className="ds-stage-wrap">
          <CrispShowcaseCanvas
            logicalW={1560}
            logicalH={320}
            paused={!animate}
            ariaLabel="Tira comparativa das 6 fachadas em código na mesma rua subterrânea"
            drawFrame={(ctx, W, H, elapsed) =>
              drawFacadeComparisonStreet(ctx, W, H, elapsed, {
                showGrid,
                showRuler,
                animate,
                walkDavi,
                highlightId,
              })
            }
          />
        </div>
      </section>

      {/* CARDS INDIVIDUAIS COM CÓDIGO, PROMPT E MELHORIAS */}
      <section className="ds-section">
        <div className="ds-cards-2col">
          {FACADE_SHOWCASE_ITEMS.map((facade) => (
            <article key={facade.id} className="ds-showcase-card">
              <div className="ds-card-top">
                <div>
                  <span className="ds-badge-pill" style={{ borderColor: facade.accent, color: facade.accent }}>
                    {facade.district}
                  </span>
                  <h3>{facade.name}</h3>
                  <small className="ds-source-ref">Referência no código: {facade.sourceRef} · {facade.width}×{facade.height}px</small>
                </div>
              </div>

              <div className="ds-card-canvas">
                <CrispShowcaseCanvas
                  logicalW={420}
                  logicalH={280}
                  paused={!animate}
                  ariaLabel={`Prévia em código da fachada ${facade.name}`}
                  drawFrame={(ctx, W, H, elapsed) => {
                    const groundY = H - 28;
                    pRect(ctx, 0, 0, W, groundY, '#12101a', 3);
                    drawSubwayFloor(ctx, W, groundY, H);
                    const drawX = Math.round((W - facade.width) / 2) - 18;
                    facade.draw(ctx, drawX, groundY, animate ? elapsed : 0, {
                      animate,
                      showSignText,
                    });
                    drawUnifiedCharacter(ctx, deriveProfileFromPlayerAppearance(), {
                      x: drawX + facade.width + 26,
                      footY: groundY + 3,
                      scale: 2,
                      pose: 'front_idle',
                      facing: -1,
                      frameIndex: animate ? Math.floor(elapsed * 2) % 2 : 0,
                      shadow: true,
                    });
                  }}
                />
              </div>

              <CodeRecipePanel
                codeSnippet={facade.codeSnippet}
                codexPrompt={facade.codexPrompt}
                improvements={facade.improvements}
                auditTargetHint="Checar: grade 3px (snap), altura 162px (1 andar), placa sem texto fixo e contorno #141013."
              />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export const CodeInteriorsPage: React.FC = () => {
  const [layers, setLayers] = useState<InteriorLayerFlags>({
    bg: true,
    furniture: true,
    npc: true,
    lights: true,
  });
  const [showGrid, setShowGrid] = useState(false);

  const toggle = (key: keyof InteriorLayerFlags) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="ds-page">
      <div className="lib-section-header">
        <div>
          <span className="lib-eyebrow">Guia de Interiores em Código · Grade 2px</span>
          <h2 className="lib-page-title">Interiores em Código (Camadas, Oclusão & Top-Down 3/4)</h2>
          <p className="lib-page-desc">
            Inspectores interativos dos 4 padrões de interiores do jogo. Ligue e desligue camadas para o Codex/GPT enxergar
            como separar parede, móveis traseiros, personagens, balcão de oclusão e luz aditiva.
          </p>
        </div>
        <div className="ds-toggle-row">
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={layers.bg} onChange={() => toggle('bg')} />
            <span>1. Fundo</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={layers.furniture} onChange={() => toggle('furniture')} />
            <span>2. Móveis / Balcão</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={layers.npc} onChange={() => toggle('npc')} />
            <span>3. Personagem</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={layers.lights} onChange={() => toggle('lights')} />
            <span>4. Luzes</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
            <span>Grade 2px</span>
          </label>
        </div>
      </div>

      <div className="ds-cards-2col">
        {INTERIOR_SHOWCASE_ITEMS.map((item) => (
          <article key={item.id} className="ds-showcase-card">
            <div className="ds-card-top">
              <div>
                <span className="ds-badge-pill">
                  <Building2 size={12} /> {item.camera}
                </span>
                <h3>{item.name}</h3>
                <small className="ds-source-ref">Referência: {item.sourceRef}</small>
              </div>
            </div>

            <div className="ds-card-canvas">
              <CrispShowcaseCanvas
                logicalW={460}
                logicalH={250}
                ariaLabel={`Interior em código ${item.name}`}
                drawFrame={(ctx, W, H, elapsed) => {
                  item.draw(ctx, W, H, elapsed, layers);
                  if (showGrid) {
                    ctx.save();
                    ctx.strokeStyle = 'rgba(80, 200, 194, 0.08)';
                    for (let x = 0; x < W; x += 8) {
                      ctx.beginPath();
                      ctx.moveTo(x, 0);
                      ctx.lineTo(x, H);
                      ctx.stroke();
                    }
                    for (let y = 0; y < H; y += 8) {
                      ctx.beginPath();
                      ctx.moveTo(0, y);
                      ctx.lineTo(W, y);
                      ctx.stroke();
                    }
                    ctx.restore();
                  }
                }}
              />
            </div>

            <CodeRecipePanel
              codeSnippet={item.codeSnippet}
              codexPrompt={item.codexPrompt}
              improvements={item.improvements}
              auditTargetHint="Checar: separação das 4 camadas (bg/furniture/npc/lights), grade 2px e oclusão correta."
            />
          </article>
        ))}
      </div>
    </div>
  );
};

export const CodeBackgroundsPage: React.FC = () => {
  const [theme, setTheme] = useState<ParallaxThemeId>('d03_comercio');
  const [autoScroll, setAutoScroll] = useState(true);
  const [manualCamX, setManualCamX] = useState(140);
  const [layers, setLayers] = useState<ParallaxLayerFlags>({
    l0Vault: true,
    l1Trusses: true,
    l2Distant: true,
    l3MidProps: true,
    l4Sidewalk: true,
  });

  const toggleLayer = (key: keyof ParallaxLayerFlags) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const fullComposerCode = `// Compositor Subterrâneo em 5 Camadas (SEM CÉU ABERTO)
drawSubterraneanParallaxScene(ctx, W, H, camX, elapsed, '${theme}', {
  l0Vault: ${layers.l0Vault},      // Abóbada de basalto (0.12x)
  l1Trusses: ${layers.l1Trusses},    // Treliças, passarela & dutos (0.35x)
  l2Distant: ${layers.l2Distant},    // Edifícios ao fundo (0.60x)
  l3MidProps: ${layers.l3MidProps},   // Cabos, estufas & feixes (1.00x)
  l4Sidewalk: ${layers.l4Sidewalk},   // Calçada, meio-fio & Davi (1.00x)
});`;

  return (
    <div className="ds-page">
      <div className="lib-section-header">
        <div>
          <span className="lib-eyebrow">Fundos & Cenários Parallax · Zero Céu Aberto</span>
          <h2 className="lib-page-title">Fundos, Profundidade & Cenários em 5 Camadas</h2>
          <p className="lib-page-desc">
            Teste em tempo real o comportamento de cada profundidade parallax (0.12x até 1.0x) e alterne entre as
            atmosferas dos distritos D03 Comércio, D04 Residencial e D06 Operários/Industrial.
          </p>
        </div>
        <CopyActionButton text={fullComposerCode} label="Copiar Configuração Parallax" variant="primary" />
      </div>

      <section className="ds-section">
        <div className="ds-section-head">
          <div className="ds-highlight-bar">
            <span>
              <Mountain size={15} /> Tema do Distrito:
            </span>
            <button
              type="button"
              className={`ds-chip-btn ${theme === 'd03_comercio' ? 'is-active' : ''}`}
              onClick={() => setTheme('d03_comercio')}
            >
              D03 · Comércio (Âmbar)
            </button>
            <button
              type="button"
              className={`ds-chip-btn ${theme === 'd04_residencial' ? 'is-active' : ''}`}
              onClick={() => setTheme('d04_residencial')}
            >
              D04 · Residencial (Coral)
            </button>
            <button
              type="button"
              className={`ds-chip-btn ${theme === 'd06_industrial' ? 'is-active' : ''}`}
              onClick={() => setTheme('d06_industrial')}
            >
              D06 · Operário / Industrial
            </button>
          </div>

          <div className="ds-toggle-row">
            <label className="ds-toggle-pill">
              <input type="checkbox" checked={autoScroll} onChange={(e) => setAutoScroll(e.target.checked)} />
              <span>Scroll Automático</span>
            </label>
            {!autoScroll && (
              <label className="ds-range-pill">
                <span>Câmera ({manualCamX}px)</span>
                <input
                  type="range"
                  min={0}
                  max={1200}
                  value={manualCamX}
                  onChange={(e) => setManualCamX(Number(e.target.value))}
                />
              </label>
            )}
          </div>
        </div>

        <div className="ds-highlight-bar" style={{ marginBottom: 10 }}>
          <span>
            <Layers size={14} /> Camadas Ativas:
          </span>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={layers.l0Vault} onChange={() => toggleLayer('l0Vault')} />
            <span>L0 Basalto (0.12x)</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={layers.l1Trusses} onChange={() => toggleLayer('l1Trusses')} />
            <span>L1 Treliças (0.35x)</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={layers.l2Distant} onChange={() => toggleLayer('l2Distant')} />
            <span>L2 Fundos (0.60x)</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={layers.l3MidProps} onChange={() => toggleLayer('l3MidProps')} />
            <span>L3 Cabos & Luzes (1.0x)</span>
          </label>
          <label className="ds-toggle-pill">
            <input type="checkbox" checked={layers.l4Sidewalk} onChange={() => toggleLayer('l4Sidewalk')} />
            <span>L4 Calçada & Davi (1.0x)</span>
          </label>
        </div>

        <div className="ds-stage-wrap">
          <CrispShowcaseCanvas
            logicalW={980}
            logicalH={320}
            ariaLabel="Palco interativo de parallax subterrâneo em 5 camadas"
            drawFrame={(ctx, W, H, elapsed) => {
              const cam = autoScroll ? elapsed * 90 : manualCamX;
              drawSubterraneanParallaxScene(ctx, W, H, cam, elapsed, theme, layers);
            }}
          />
        </div>
      </section>

      <div className="ds-cards-2col">
        {BACKGROUND_LAYER_RECIPES.map((recipe) => (
          <article key={recipe.id} className="ds-showcase-card">
            <div className="ds-card-top">
              <div>
                <span className="ds-badge-pill">
                  <Eye size={12} /> Fator {recipe.factor}
                </span>
                <h3>{recipe.title}</h3>
                <small className="ds-source-ref">{recipe.description}</small>
              </div>
            </div>
            <CodeRecipePanel
              codeSnippet={recipe.codeSnippet}
              codexPrompt={recipe.codexPrompt}
              improvements={recipe.improvements}
            />
          </article>
        ))}
      </div>
    </div>
  );
};
