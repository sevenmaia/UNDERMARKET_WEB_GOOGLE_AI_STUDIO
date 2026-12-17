import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, Flame, Heart, Play, RotateCcw, ShieldAlert, Truck, Zap } from 'lucide-react';
import { syncHiDpiCanvas } from '../engine/canvasCrisp';
import {
  VEHICLES_CATALOG,
  WEAPONS_CATALOG,
  WEAPONS_COMBAT_ADAPTER,
  attackEndMs,
  damageEvents,
  drawAttackFrame,
  drawProceduralObject,
  type ObjectView,
  type ProceduralObjectDef,
  type ProceduralWeaponDef,
} from '../engine/proceduralObjects';
import { deriveProfileFromPlayerAppearance, drawUnifiedCharacter } from '../engine/unifiedCharacter';
import { CopyActionButton, CrispShowcaseCanvas } from './CodeGuideShared';
import { drawSubwayFloor, pRect } from './codeArtRenderers';
import { LIBRARY_CHARACTERS } from './libraryCatalog';

interface FloatingHit {
  id: number;
  text: string;
  color: string;
  createdAt: number;
  xOffset: number;
}

const RANGE_W = 960;
const RANGE_H = 290;
const GARAGE_W = 960;
const GARAGE_H = 310;

const WEAPON_CATEGORIES = [
  'Todas',
  ...Array.from(new Set(WEAPONS_CATALOG.map((w) => w.category))),
];

const VIEW_LABELS: Record<ObjectView, string> = {
  'side-right': 'Lateral Direita',
  'side-left': 'Lateral Esquerda',
  front: 'Frente',
  rear: 'Traseira',
};

function makeSnippet(kind: 'weapon' | 'vehicle', id: string, view: ObjectView): string {
  if (kind === 'weapon') {
    return `import { WEAPONS_COMBAT_ADAPTER, drawAttackFrame } from '../engine/proceduralObjects';

drawAttackFrame(ctx, WEAPONS_COMBAT_ADAPTER, '${id}', x1x, groundY1x, {
  elapsedMs,
  view: '${view === 'side-left' ? 'side-left' : 'side-right'}',
  scale: 2,
  lights: true,
  targetX,
  targetY,
});`;
  }
  return `import { drawProceduralObject } from '../engine/proceduralObjects';

drawProceduralObject(ctx, 'vehicle', '${id}', x1x, groundY1x, {
  view: '${view}',
  scale: 2,
  lights: true,
  animate: true,
  moving: true,
  time: elapsedSec,
});`;
}

export const CodeVehiclesWeaponsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'weapons' | 'vehicles'>('weapons');

  // --- Estado Aba Armas ---
  const [weaponCategory, setWeaponCategory] = useState<string>('Todas');
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>(WEAPONS_CATALOG[0]?.id ?? 'arma_curta_ficticia');
  const [weaponMirrored, setWeaponMirrored] = useState(false);
  const [lightsOn, setLightsOn] = useState(true);
  const [targetHp, setTargetHp] = useState(100);
  const [combatNote, setCombatNote] = useState('Pressione [Espaço] ou clique em Disparar / Atacar para testar o efeito e o dano.');

  const filteredWeapons = useMemo(
    () => (weaponCategory === 'Todas' ? WEAPONS_CATALOG : WEAPONS_CATALOG.filter((w) => w.category === weaponCategory)),
    [weaponCategory],
  );

  const selectedWeapon: ProceduralWeaponDef = useMemo(
    () => WEAPONS_CATALOG.find((w) => w.id === selectedWeaponId) ?? WEAPONS_CATALOG[0],
    [selectedWeaponId],
  );

  const rangeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const weaponRef = useRef(selectedWeapon);
  weaponRef.current = selectedWeapon;
  const mirroredRef = useRef(weaponMirrored);
  mirroredRef.current = weaponMirrored;
  const lightsRef = useRef(lightsOn);
  lightsRef.current = lightsOn;

  const attackStateRef = useRef<{
    active: boolean;
    startedAt: number;
    weaponId: string;
    firedIndices: Set<number>;
    endMs: number;
  }>({
    active: false,
    startedAt: 0,
    weaponId: selectedWeapon.id,
    firedIndices: new Set(),
    endMs: selectedWeapon.attackEndMs,
  });
  const floatingHitsRef = useRef<FloatingHit[]>([]);
  const hitSeqRef = useRef(1);

  const triggerAttack = (weaponToFire: ProceduralWeaponDef = weaponRef.current) => {
    attackStateRef.current = {
      active: true,
      startedAt: performance.now(),
      weaponId: weaponToFire.id,
      firedIndices: new Set(),
      endMs: attackEndMs(weaponToFire.id),
    };
    setTargetHp((prev) => (prev <= 0 ? 100 : prev));
    setCombatNote(
      `${weaponToFire.name} — ${weaponToFire.effectLabel} (${weaponToFire.combat.damageType.toUpperCase()} · ${weaponToFire.totalDamage} HP total)`,
    );
  };

  useEffect(() => {
    if (activeTab !== 'weapons') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        triggerAttack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'weapons') return;
    const canvas = rangeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const daviProfile = deriveProfileFromPlayerAppearance();
    const targetProfile =
      LIBRARY_CHARACTERS.find((c) => c.id !== 'davi_carvalho')?.profile ?? daviProfile;

    const frame = (now: number) => {
      const w = weaponRef.current;
      const mirror = mirroredRef.current;
      const lit = lightsRef.current;
      const att = attackStateRef.current;

      let elapsedMs = 99999;
      let isAttacking = false;
      if (att.active && att.weaponId === w.id) {
        elapsedMs = Math.max(0, now - att.startedAt);
        if (elapsedMs <= att.endMs) {
          isAttacking = true;
          const evs = damageEvents(w.id);
          evs.forEach((ev, idx) => {
            if (elapsedMs >= ev.atMs && !att.firedIndices.has(idx)) {
              att.firedIndices.add(idx);
              setTargetHp((prev) => Math.max(0, (prev <= 0 ? 100 : prev) - ev.hp));
              const col =
                ev.type === 'elétrico'
                  ? '#50C8C2'
                  : ev.type === 'térmico'
                    ? '#f05d4e'
                    : ev.type === 'explosivo'
                      ? '#fde047'
                      : '#fef3c7';
              floatingHitsRef.current.push({
                id: hitSeqRef.current++,
                text: `-${ev.hp} HP`,
                color: col,
                createdAt: now,
                xOffset: (idx % 2 === 0 ? -1 : 1) * (idx * 9),
              });
            }
          });
        } else {
          att.active = false;
        }
      }

      floatingHitsRef.current = floatingHitsRef.current.filter((h) => now - h.createdAt < 900);

      syncHiDpiCanvas(canvas, ctx, RANGE_W, RANGE_H, canvas);
      ctx.save();
      ctx.imageSmoothingEnabled = false;

      const groundY = RANGE_H - 40;
      const groundY1x = groundY / 2;
      pRect(ctx, 0, 0, RANGE_W, groundY, '#100f18', 3);
      pRect(ctx, 0, 0, RANGE_W, 18, '#0b0a10', 3);
      for (let gx = 48; gx < RANGE_W; gx += 180) {
        pRect(ctx, gx, 18, 12, groundY - 18, '#171422', 3);
      }
      drawSubwayFloor(ctx, RANGE_W, groundY, RANGE_H);

      const scale = 2;
      const playerX1x = mirror ? 360 : 112;
      const targetNpcX1x = mirror
        ? Math.max(92, 336 - Math.min(w.combat.reachCells, 10) * 23)
        : Math.min(392, 136 + Math.min(w.combat.reachCells, 10) * 23);

      // Régua visual de alcance em células
      const p1Screen = playerX1x * scale;
      const p2Screen = targetNpcX1x * scale;
      ctx.strokeStyle = 'rgba(80, 200, 194, 0.25)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(p1Screen, groundY - 8);
      ctx.lineTo(p2Screen, groundY - 8);
      ctx.stroke();
      ctx.setLineDash([]);

      // Alvo NPC
      drawUnifiedCharacter(ctx, targetProfile, {
        x: targetNpcX1x * scale,
        footY: groundY + 2,
        scale,
        pose: 'front_idle',
        facing: mirror ? 1 : -1,
        frameIndex: 0,
        shadow: true,
      });

      // Protagonista Davi
      drawUnifiedCharacter(ctx, daviProfile, {
        x: playerX1x * scale,
        footY: groundY + 2,
        scale,
        pose: isAttacking ? 'side_walk' : 'front_idle',
        facing: mirror ? -1 : 1,
        frameIndex: isAttacking ? Math.floor(elapsedMs / 80) % 4 : 0,
        shadow: true,
      });

      // Arma empunhada + efeito em tempo real via combat.js (coordenadas 1× -> scale 2 inteiro)
      const view: 'side-right' | 'side-left' = mirror ? 'side-left' : 'side-right';
      const weaponX1x = mirror ? playerX1x - w.w - 4 : playerX1x + 4;
      const weaponGroundY1x = groundY1x - 18 + Math.floor(w.h / 2);
      const targetY1x = groundY1x - 24;

      const frameInfo = drawAttackFrame(ctx, WEAPONS_COMBAT_ADAPTER, w.id, weaponX1x, weaponGroundY1x, {
        elapsedMs: isAttacking ? elapsedMs : 99999,
        view,
        scale,
        lights: lit,
        targetX: targetNpcX1x,
        targetY: targetY1x,
        hit: true,
        drawWeapon: true,
      });

      // Status ativo sobre alvo (STUN / BURN)
      if (isAttacking && (frameInfo.stunned || frameInfo.burning)) {
        const badgeText = frameInfo.stunned ? '⚡ ATORDOADO' : '🔥 QUEIMANDO';
        const badgeColor = frameInfo.stunned ? '#50C8C2' : '#fb923c';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = badgeColor;
        ctx.fillText(badgeText, targetNpcX1x * scale, groundY - 98);
      }

      // Números flutuantes de dano
      for (const hit of floatingHitsRef.current) {
        const age = (now - hit.createdAt) / 900;
        ctx.globalAlpha = Math.max(0, 1 - age);
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#09070E';
        ctx.fillText(hit.text, targetNpcX1x * scale + hit.xOffset + 1, groundY - 96 - age * 26 + 1);
        ctx.fillStyle = hit.color;
        ctx.fillText(hit.text, targetNpcX1x * scale + hit.xOffset, groundY - 96 - age * 26);
      }
      ctx.globalAlpha = 1;

      if (!lit) {
        ctx.fillStyle = 'rgba(7, 8, 16, 0.28)';
        ctx.fillRect(0, 0, RANGE_W, groundY);
      }

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab]);

  // --- Estado Aba Veículos & Máquinas ---
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(VEHICLES_CATALOG[0]?.id ?? 'motoneta_urbana');
  const [vehicleView, setVehicleView] = useState<ObjectView>('side-right');
  const [vehicleMoving, setVehicleMoving] = useState(true);

  const selectedVehicle: ProceduralObjectDef = useMemo(
    () => VEHICLES_CATALOG.find((v) => v.id === selectedVehicleId) ?? VEHICLES_CATALOG[0],
    [selectedVehicleId],
  );

  const activeVehicleView: ObjectView = selectedVehicle.views.includes(vehicleView)
    ? vehicleView
    : 'side-right';

  return (
    <div className="ds-page">
      <div className="lib-section-header">
        <div>
          <span className="lib-eyebrow">Arsenal & Frota Subterrânea · Objetos 1× → 2×</span>
          <h2 className="lib-page-title">Veículos, Máquinas Pesadas & Armas com Combate (36)</h2>
          <p className="lib-page-desc">
            12 veículos/máquinas com múltiplas vistas e animação de rodas/esteiras + 24 armas integradas a{' '}
            <code>combat.js</code> com dano real, velocidade, alcance, status (<code>stun</code>/<code>burn</code>) e
            estande de teste com o Davi.
          </p>
        </div>
        <div className="ds-toggle-row">
          <button
            type="button"
            className={`ds-chip-btn ${activeTab === 'weapons' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('weapons')}
          >
            <Crosshair size={14} /> Armas & Combate ({WEAPONS_CATALOG.length})
          </button>
          <button
            type="button"
            className={`ds-chip-btn ${activeTab === 'vehicles' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('vehicles')}
          >
            <Truck size={14} /> Veículos & Máquinas ({VEHICLES_CATALOG.length})
          </button>
        </div>
      </div>

      {activeTab === 'weapons' ? (
        <>
          <section className="ds-section">
            <div className="ds-plaza-toolbar" style={{ marginBottom: 12 }}>
              <div className="ds-highlight-bar">
                <span>Categoria:</span>
                {WEAPON_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`ds-chip-btn ${weaponCategory === cat ? 'is-active' : ''}`}
                    onClick={() => setWeaponCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="ds-toggle-row">
                <label className="ds-toggle-pill">
                  <input
                    type="checkbox"
                    checked={weaponMirrored}
                    onChange={(e) => setWeaponMirrored(e.target.checked)}
                  />
                  <span>Espelhar (Esquerda)</span>
                </label>
                <label className="ds-toggle-pill">
                  <input type="checkbox" checked={lightsOn} onChange={(e) => setLightsOn(e.target.checked)} />
                  <span>Luzes (Apagão)</span>
                </label>
                <button
                  type="button"
                  className="lib-btn ds-btn-amber"
                  onClick={() => triggerAttack(selectedWeapon)}
                >
                  <Play size={14} /> Disparar / Atacar [Espaço]
                </button>
                <button type="button" className="lib-btn" onClick={() => setTargetHp(100)}>
                  <RotateCcw size={14} /> Curar Alvo ({targetHp} HP)
                </button>
              </div>
            </div>

            <div className="ds-stage-wrap">
              <canvas
                ref={rangeCanvasRef}
                tabIndex={0}
                onClick={() => triggerAttack(selectedWeapon)}
                aria-label="Estande de tiro e combate corpo a corpo com Davi e alvo NPC"
                style={{ width: '100%', height: 'auto', display: 'block', imageRendering: 'auto', cursor: 'pointer' }}
              />
            </div>

            <div className="ds-mod-stage-hint">
              <div className="ds-plaza-status">
                <Heart size={14} color={targetHp > 40 ? '#7cc447' : '#f05d4e'} />
                <span>
                  Alvo: {targetHp}/100 HP · {combatNote}
                </span>
              </div>
              <div className="ds-mod-meta-pills">
                <span className="ds-badge-pill">Dano base: {selectedWeapon.combat.damage}</span>
                <span className="ds-badge-pill">Dano total: {selectedWeapon.totalDamage}</span>
                <span className="ds-badge-pill">Intervalo: {selectedWeapon.combat.cooldownMs}ms</span>
                <span className="ds-badge-pill">Alcance: {selectedWeapon.combat.reachCells} cél.</span>
                <span className="ds-badge-pill">Tipo: {selectedWeapon.combat.damageType}</span>
                {selectedWeapon.combat.status?.kind === 'stun' && (
                  <span className="ds-badge-pill" style={{ borderColor: '#50C8C2', color: '#a5f3fc' }}>
                    <ShieldAlert size={11} /> Stun {selectedWeapon.combat.status.ms}ms
                  </span>
                )}
                {selectedWeapon.combat.status?.kind === 'burn' && (
                  <span className="ds-badge-pill" style={{ borderColor: '#f05d4e', color: '#fdba74' }}>
                    <Flame size={11} /> Burn {selectedWeapon.combat.status.ticks}×{selectedWeapon.combat.status.hp} HP
                  </span>
                )}
              </div>
            </div>
          </section>

          <section className="ds-section">
            <div className="ds-cards-2col">
              {filteredWeapons.map((weapon) => {
                const isSelected = weapon.id === selectedWeapon.id;
                return (
                  <article
                    key={weapon.id}
                    className="ds-showcase-card"
                    style={isSelected ? { borderColor: '#E29A3C' } : undefined}
                  >
                    <div className="ds-card-top">
                      <div>
                        <div className="ds-mod-meta-pills">
                          <span className="ds-badge-pill">{weapon.category}</span>
                          <span className="ds-badge-pill" style={{ borderColor: '#E29A3C', color: '#fde68a' }}>
                            {weapon.totalDamage} HP · {weapon.combat.cooldownMs}ms
                          </span>
                        </div>
                        <h3>{weapon.name}</h3>
                        <small className="ds-source-ref">
                          ID: <code>{weapon.id}</code> · {weapon.w}×{weapon.h}px (1×) → {weapon.w * 2}×{weapon.h * 2}px
                          (2×) · Alcance {weapon.combat.reachCells} · {weapon.effectLabel}
                        </small>
                      </div>
                      <div className="ds-toggle-row">
                        <button
                          type="button"
                          className="lib-btn ds-btn-amber"
                          onClick={() => {
                            setSelectedWeaponId(weapon.id);
                            triggerAttack(weapon);
                          }}
                        >
                          <Zap size={13} /> Testar
                        </button>
                        <CopyActionButton
                          text={makeSnippet('weapon', weapon.id, weaponMirrored ? 'side-left' : 'side-right')}
                          label="Uso"
                        />
                      </div>
                    </div>

                    <div
                      className="ds-card-canvas"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setSelectedWeaponId(weapon.id);
                        triggerAttack(weapon);
                      }}
                    >
                      <CrispShowcaseCanvas
                        logicalW={380}
                        logicalH={120}
                        paused={false}
                        ariaLabel={`Sprite ${weapon.name}`}
                        drawFrame={(ctx, W, H, elapsed) => {
                          const groundY = H - 22;
                          pRect(ctx, 0, 0, W, groundY, '#100f18', 2);
                          drawSubwayFloor(ctx, W, groundY, H);
                          const scale = 2;
                          const drawX1x = Math.round((W / scale - weapon.w) / 2);
                          const weaponGroundY1x = Math.round((groundY - 12) / scale);
                          drawProceduralObject(ctx, 'weapon', weapon.id, drawX1x, weaponGroundY1x, {
                            view: weaponMirrored ? 'side-left' : 'side-right',
                            scale,
                            lights: lightsOn,
                            animate: true,
                            time: elapsed,
                          });
                        }}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="ds-section">
            <div className="ds-plaza-toolbar" style={{ marginBottom: 12 }}>
              <div className="ds-highlight-bar">
                <span>Vista:</span>
                {(['side-right', 'side-left', 'front', 'rear'] as const).map((v) => {
                  const enabled = selectedVehicle.views.includes(v);
                  return (
                    <button
                      key={v}
                      type="button"
                      disabled={!enabled}
                      className={`ds-chip-btn ${activeVehicleView === v ? 'is-active' : ''}`}
                      style={!enabled ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
                      onClick={() => setVehicleView(v)}
                    >
                      {VIEW_LABELS[v]}
                    </button>
                  );
                })}
              </div>

              <div className="ds-toggle-row">
                <label className="ds-toggle-pill">
                  <input
                    type="checkbox"
                    checked={vehicleMoving}
                    onChange={(e) => setVehicleMoving(e.target.checked)}
                  />
                  <span>Motor & Esteiras em Movimento</span>
                </label>
                <label className="ds-toggle-pill">
                  <input type="checkbox" checked={lightsOn} onChange={(e) => setLightsOn(e.target.checked)} />
                  <span>Faróis (Apagão)</span>
                </label>
                <CopyActionButton
                  text={makeSnippet('vehicle', selectedVehicle.id, activeVehicleView)}
                  label="Copiar Uso"
                  variant="amber"
                />
              </div>
            </div>

            <div className="ds-stage-wrap">
              <CrispShowcaseCanvas
                logicalW={GARAGE_W}
                logicalH={GARAGE_H}
                paused={false}
                ariaLabel={`Garagem interativa exibindo ${selectedVehicle.name}`}
                drawFrame={(ctx, W, H, elapsed) => {
                  const groundY = H - 38;
                  pRect(ctx, 0, 0, W, groundY, '#100f18', 3);
                  pRect(ctx, 0, 0, W, 18, '#0b0a10', 3);
                  for (let gx = 42; gx < W; gx += 200) {
                    pRect(ctx, gx, 18, 12, groundY - 18, '#171422', 3);
                  }
                  drawSubwayFloor(ctx, W, groundY, H);

                  const scale = 2;
                  const viewW =
                    activeVehicleView === 'front' || activeVehicleView === 'rear'
                      ? (selectedVehicle.frontW ?? selectedVehicle.w)
                      : selectedVehicle.w;
                  const drawX1x = Math.round((W / scale - viewW + 32) / 2);

                  drawUnifiedCharacter(ctx, deriveProfileFromPlayerAppearance(), {
                    x: Math.round((drawX1x - 26) * scale),
                    footY: groundY + 2,
                    scale,
                    pose: 'front_idle',
                    facing: 1,
                    frameIndex: Math.floor(elapsed * 2) % 2,
                    shadow: true,
                  });

                  drawProceduralObject(ctx, 'vehicle', selectedVehicle.id, drawX1x, groundY / scale, {
                    view: activeVehicleView,
                    scale,
                    lights: lightsOn,
                    animate: true,
                    moving: vehicleMoving,
                    time: elapsed,
                  });

                  if (!lightsOn) {
                    ctx.fillStyle = 'rgba(7, 8, 16, 0.25)';
                    ctx.fillRect(0, 0, W, groundY);
                  }
                }}
              />
            </div>

            <div className="ds-mod-stage-hint">
              <div className="ds-plaza-status">
                <Truck size={14} />
                <span>
                  {selectedVehicle.name} ({selectedVehicle.category}) · {selectedVehicle.w}×{selectedVehicle.h}px (1×) →{' '}
                  {selectedVehicle.w * 2}×{selectedVehicle.h * 2}px (2×) · Vistas: {selectedVehicle.views.length}
                </span>
              </div>
              <span className="ds-source-ref">{selectedVehicle.description}</span>
            </div>
          </section>

          <section className="ds-section">
            <div className="ds-cards-2col">
              {VEHICLES_CATALOG.map((veh) => {
                const isSelected = veh.id === selectedVehicle.id;
                const cardView: ObjectView = veh.views.includes(activeVehicleView) ? activeVehicleView : 'side-right';
                return (
                  <article
                    key={veh.id}
                    className="ds-showcase-card"
                    style={isSelected ? { borderColor: '#50C8C2', cursor: 'pointer' } : { cursor: 'pointer' }}
                    onClick={() => setSelectedVehicleId(veh.id)}
                  >
                    <div className="ds-card-top">
                      <div>
                        <div className="ds-mod-meta-pills">
                          <span className="ds-badge-pill">{veh.category}</span>
                          <span className="ds-badge-pill">{veh.views.length} vistas</span>
                        </div>
                        <h3>{veh.name}</h3>
                        <small className="ds-source-ref">
                          ID: <code>{veh.id}</code> · {veh.w}×{veh.h}px (1×) → {veh.w * 2}×{veh.h * 2}px (2×)
                        </small>
                      </div>
                      <CopyActionButton text={makeSnippet('vehicle', veh.id, cardView)} label="Uso" />
                    </div>

                    <div className="ds-card-canvas">
                      <CrispShowcaseCanvas
                        logicalW={460}
                        logicalH={210}
                        paused={false}
                        ariaLabel={`Prévia de ${veh.name}`}
                        drawFrame={(ctx, W, H, elapsed) => {
                          const groundY = H - 24;
                          pRect(ctx, 0, 0, W, groundY, '#100f18', 2);
                          drawSubwayFloor(ctx, W, groundY, H);
                          const fitScale = Math.min(2, (W - 76) / (veh.w + 28), (H - 36) / (veh.h + 6));
                          const drawX1x = (W / fitScale - veh.w + 18) / 2;

                          drawUnifiedCharacter(ctx, deriveProfileFromPlayerAppearance(), {
                            x: Math.round((drawX1x - 16) * fitScale),
                            footY: groundY + (fitScale >= 1.5 ? 2 : 1),
                            scale: fitScale,
                            pose: 'front_idle',
                            facing: 1,
                            frameIndex: 0,
                            shadow: true,
                          });

                          drawProceduralObject(ctx, 'vehicle', veh.id, drawX1x, groundY / fitScale, {
                            view: cardView,
                            scale: fitScale,
                            lights: lightsOn,
                            animate: true,
                            moving: vehicleMoving,
                            time: elapsed,
                          });
                        }}
                      />
                    </div>

                    <p className="ds-section-sub" style={{ margin: 0 }}>
                      {veh.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
