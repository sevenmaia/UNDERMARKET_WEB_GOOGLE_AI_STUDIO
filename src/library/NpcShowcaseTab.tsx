import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Pause, Play, RotateCcw, Search } from 'lucide-react';
import {
  drawUnifiedCharacter,
  drawUnifiedCounterBust,
  type BeardVariant,
  type CharacterPose,
  type HairStyleVariant,
  type HatStyleVariant,
  type UnifiedCharacterProfile,
} from '../engine/unifiedCharacter';
import {
  CHARACTER_GROUPS,
  LIBRARY_CHARACTERS,
  type CharacterGroupId,
  type GalleryBgMode,
  type LibraryCharacterPreset,
} from './libraryCatalog';

const PRIMARY_ANGLES: { label: string; pose: CharacterPose; facing: 1 | -1 }[] = [
  { label: 'Frente', pose: 'front_idle', facing: 1 },
  { label: 'Costas', pose: 'back_idle', facing: 1 },
  { label: 'Perfil Dir.', pose: 'side_idle', facing: 1 },
  { label: 'Perfil Esq.', pose: 'side_idle', facing: -1 },
];

const EXTRA_POSES: { label: string; pose: CharacterPose; facing: 1 | -1 }[] = [
  { label: 'Caminhada Dir.', pose: 'side_walk', facing: 1 },
  { label: 'Caminhada Esq.', pose: 'side_walk', facing: -1 },
  { label: 'Corrida', pose: 'side_run', facing: 1 },
  { label: 'Cansado', pose: 'side_tired', facing: 1 },
  { label: 'Sentado', pose: 'seated_front', facing: 1 },
  { label: 'Silhueta Frente', pose: 'silhouette_front', facing: 1 },
  { label: 'Silhueta Lado', pose: 'silhouette_side', facing: 1 },
];

const COMBAT_POSES: { label: string; pose: CharacterPose; facing: 1 | -1 }[] = [
  { label: 'Guarda', pose: 'combat_guard', facing: 1 },
  { label: 'Jab', pose: 'combat_jab', facing: 1 },
  { label: 'Hook', pose: 'combat_hook', facing: 1 },
  { label: 'Bloqueio', pose: 'combat_block', facing: 1 },
  { label: 'Hit', pose: 'combat_hit', facing: 1 },
  { label: 'K.O.', pose: 'combat_ko', facing: 1 },
];

const HAIR_OPTIONS: { value: HairStyleVariant; label: string }[] = [
  { value: 'short', label: 'Curto' },
  { value: 'quiff', label: 'Topete' },
  { value: 'curly', label: 'Crespo / Cacheado' },
  { value: 'bun', label: 'Coque' },
  { value: 'long', label: 'Longo' },
  { value: 'braids', label: 'Tranças' },
  { value: 'bald', label: 'Careca' },
];

const HAT_OPTIONS: { value: HatStyleVariant; label: string }[] = [
  { value: 'none', label: 'Sem Chapéu' },
  { value: 'cap', label: 'Boné / Capacete' },
  { value: 'guard', label: 'Quepe Guarda' },
  { value: 'operator', label: 'Quepe Operador' },
  { value: 'baker', label: 'Gorro Padeiro' },
  { value: 'beanie', label: 'Toca / Gorro' },
  { value: 'bandana', label: 'Bandana' },
  { value: 'hood', label: 'Capuz' },
];

const BEARD_OPTIONS: { value: BeardVariant; label: string }[] = [
  { value: 'none', label: 'Sem Barba' },
  { value: 'stubble', label: 'Barba Rala' },
  { value: 'mustache', label: 'Bigode' },
  { value: 'beard', label: 'Barba Cheia' },
];

function paintStageBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgMode: GalleryBgMode,
  showFloor: boolean,
) {
  ctx.clearRect(0, 0, w, h);
  if (bgMode === 'checker') {
    const cell = 8;
    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w; x += cell) {
        ctx.fillStyle = ((x / cell + y / cell) & 1) === 0 ? '#1b2232' : '#131926';
        ctx.fillRect(x, y, cell, cell);
      }
    }
  } else if (bgMode === 'subsolo') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#141926');
    grad.addColorStop(0.75, '#1d2434');
    grad.addColorStop(0.75, '#2b241f');
    grad.addColorStop(1, '#1a1512');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = '#0a0d14';
    ctx.fillRect(0, 0, w, h);
  }

  if (showFloor) {
    ctx.fillStyle = 'rgba(226, 154, 60, 0.25)';
    ctx.fillRect(8, h - 14, w - 16, 1);
  }
}

const MiniRosterAvatar: React.FC<{ profile: UnifiedCharacterProfile }> = ({ profile }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#090c12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawUnifiedCharacter(ctx, profile, {
      x: Math.round(canvas.width / 2),
      footY: canvas.height - 3,
      scale: 0.9,
      pose: 'front_idle',
      facing: 1,
      frameIndex: 0,
      shadow: false,
    });
  }, [profile]);

  return (
    <canvas
      ref={ref}
      width={30}
      height={44}
      style={{
        borderRadius: 3,
        border: '1px solid #2a3447',
        flexShrink: 0,
        imageRendering: 'pixelated',
      }}
    />
  );
};

interface PoseCanvasProps {
  profile: UnifiedCharacterProfile;
  pose: CharacterPose;
  facing: 1 | -1;
  zoom: number;
  frameIndex: number;
  bgMode: GalleryBgMode;
}

const PoseCanvas: React.FC<PoseCanvasProps> = ({
  profile,
  pose,
  facing,
  zoom,
  frameIndex,
  bgMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const w = Math.max(96, Math.round(38 * zoom));
  const h = Math.max(120, Math.round(52 * zoom));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    paintStageBackground(ctx, canvas.width, canvas.height, bgMode, true);
    drawUnifiedCharacter(ctx, profile, {
      x: Math.round(canvas.width / 2),
      footY: canvas.height - 14,
      scale: zoom * 0.85,
      pose,
      facing,
      frameIndex,
      shadow: true,
    });
  }, [profile, pose, facing, zoom, frameIndex, bgMode, w, h]);

  return <canvas ref={canvasRef} width={w} height={h} />;
};

const BustCanvas: React.FC<{
  profile: UnifiedCharacterProfile;
  zoom: number;
  timeSec: number;
  bgMode: GalleryBgMode;
}> = ({ profile, zoom, timeSec, bgMode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    paintStageBackground(ctx, canvas.width, canvas.height, bgMode, false);

    // Draw wooden counter ledge at bottom so counter bust looks authentic
    const counterY = Math.round(canvas.height - 18);
    ctx.save();
    const scale = Math.max(1.5, zoom * 0.68);
    ctx.translate(Math.round(canvas.width / 2), counterY);
    ctx.scale(scale, scale);
    drawUnifiedCounterBust(ctx, profile, 0, 0, timeSec);
    ctx.restore();

    ctx.fillStyle = '#3f2818';
    ctx.fillRect(0, counterY, canvas.width, 18);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(0, counterY, canvas.width, 3);
  }, [profile, zoom, timeSec, bgMode]);

  return <canvas ref={canvasRef} width={236} height={240} />;
};

export const NpcShowcaseTab: React.FC = () => {
  const [groupFilter, setGroupFilter] = useState<'all' | CharacterGroupId>('all');
  const [search, setSearch] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<LibraryCharacterPreset>(LIBRARY_CHARACTERS[0]);
  const [draftProfile, setDraftProfile] = useState<UnifiedCharacterProfile>({
    ...LIBRARY_CHARACTERS[0].profile,
  });
  const [playing, setPlaying] = useState(true);
  const [zoom, setZoom] = useState(3);
  const [bgMode, setBgMode] = useState<GalleryBgMode>('dark');
  const [tickMs, setTickMs] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      setTickMs(now - start);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const filteredCharacters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LIBRARY_CHARACTERS.filter((c) => {
      if (groupFilter !== 'all' && c.group !== groupFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.roleLabel.toLowerCase().includes(q) ||
        c.origin.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
      );
    });
  }, [groupFilter, search]);

  const handleSelectPreset = (preset: LibraryCharacterPreset) => {
    setSelectedPreset(preset);
    setDraftProfile({ ...preset.profile });
    setCopied(false);
  };

  const patchProfile = <K extends keyof UnifiedCharacterProfile>(
    key: K,
    value: UnifiedCharacterProfile[K],
  ) => {
    setDraftProfile((prev) => ({
      ...prev,
      id: `${selectedPreset.id}_custom`,
      [key]: value,
    }));
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(draftProfile, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard permissions are blocked
    }
  };

  const frameIndex = Math.floor(tickMs / 160);
  const timeSec = tickMs / 1000;

  return (
    <div className="npc-studio">
      <aside className="npc-sidebar">
        <div className="lib-section-head" style={{ marginBottom: 4 }}>
          <h3>Elenco ({filteredCharacters.length})</h3>
          <span className="lib-badge amber">Matriz 24×44</span>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, color: '#93a1b8' }} />
          <input
            type="text"
            className="lib-input"
            style={{ width: '100%', paddingLeft: 30 }}
            placeholder="Filtrar NPC, distrito, papel..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="lib-select"
          aria-label="Filtrar grupo de personagens"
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

        <div className="npc-list">
          {filteredCharacters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`npc-list-item ${selectedPreset.id === item.id ? 'is-selected' : ''}`}
              onClick={() => handleSelectPreset(item)}
            >
              <MiniRosterAvatar profile={item.profile} />
              <div className="npc-list-meta">
                <strong>{item.name}</strong>
                <span>{item.roleLabel}</span>
                <span>{item.origin}</span>
              </div>
            </button>
          ))}
        </div>
      </aside>

      <section className="npc-stage">
        <div className="lib-card-panel">
          <div className="lib-section-head">
            <div>
              <h2>{selectedPreset.name}</h2>
              <p className="lib-subtitle" style={{ marginTop: 4 }}>
                {selectedPreset.roleLabel} · {selectedPreset.origin}
                {selectedPreset.note ? ` — ${selectedPreset.note}` : ''}
              </p>
            </div>
            <div className="lib-toolbar-group">
              <button
                type="button"
                className={`lib-btn ${playing ? 'is-active' : ''}`}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
                <span>{playing ? 'Animando' : 'Pausado'}</span>
              </button>

              <label style={{ fontSize: 12, color: '#93a1b8', display: 'flex', alignItems: 'center', gap: 6 }}>
                Zoom {zoom}x
                <input
                  type="range"
                  min={2}
                  max={5}
                  step={1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                />
              </label>

              <button
                type="button"
                className={`lib-btn ${bgMode === 'dark' ? 'is-active' : ''}`}
                onClick={() => setBgMode('dark')}
              >
                Escuro
              </button>
              <button
                type="button"
                className={`lib-btn ${bgMode === 'checker' ? 'is-active' : ''}`}
                onClick={() => setBgMode('checker')}
              >
                Alpha
              </button>
              <button
                type="button"
                className={`lib-btn ${bgMode === 'subsolo' ? 'is-active' : ''}`}
                onClick={() => setBgMode('subsolo')}
              >
                Subsolo
              </button>
            </div>
          </div>

          <div className="npc-hero-grid">
            <div className="npc-bust-stage">
              <div className="lib-kicker-row">
                <span className="lib-badge local">Rosto / Busto de Balcão</span>
              </div>
              <BustCanvas profile={draftProfile} zoom={zoom} timeSec={timeSec} bgMode={bgMode} />
              <span className="npc-pose-label">
                drawUnifiedCounterBust() · Mesmo rosto e paleta do corpo inteiro
              </span>
            </div>

            <div>
              <div className="lib-section-head" style={{ marginBottom: 8 }}>
                <span className="lib-badge amber">Corpo Inteiro · Todos os Lados (360°)</span>
              </div>
              <div className="npc-turnaround-grid">
                {PRIMARY_ANGLES.map((item) => (
                  <div key={item.label} className="npc-pose-box">
                    <PoseCanvas
                      profile={draftProfile}
                      pose={item.pose}
                      facing={item.facing}
                      zoom={zoom}
                      frameIndex={frameIndex}
                      bgMode={bgMode}
                    />
                    <span className="npc-pose-label">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lib-card-panel">
          <div className="lib-section-head">
            <h3>Movimento, Estados &amp; Silhuetas</h3>
            <span className="lib-badge muted">Caminhada / Corrida / Cansaço / Banco</span>
          </div>
          <div className="npc-pose-grid">
            {EXTRA_POSES.map((item) => (
              <div key={item.label} className="npc-pose-box">
                <PoseCanvas
                  profile={draftProfile}
                  pose={item.pose}
                  facing={item.facing}
                  zoom={zoom}
                  frameIndex={frameIndex}
                  bgMode={bgMode}
                />
                <span className="npc-pose-label">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lib-card-panel">
          <div className="lib-section-head">
            <h3>Poses de Combate (Arena Subterrânea)</h3>
            <span className="lib-badge muted">Mesmo esqueleto 24×44</span>
          </div>
          <div className="npc-pose-grid">
            {COMBAT_POSES.map((item) => (
              <div key={item.label} className="npc-pose-box">
                <PoseCanvas
                  profile={draftProfile}
                  pose={item.pose}
                  facing={item.facing}
                  zoom={zoom}
                  frameIndex={frameIndex}
                  bgMode={bgMode}
                />
                <span className="npc-pose-label">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lib-card-panel">
          <div className="lib-section-head">
            <div>
              <h3>Laboratório de Variação Visual (Mesmo Corpo Base)</h3>
              <p className="lib-subtitle" style={{ marginTop: 2 }}>
                Teste alterações de rosto, cabelo, chapéu e paleta em tempo real nos dois modelos (corpo + busto).
              </p>
            </div>
            <div className="lib-toolbar-group">
              <button
                type="button"
                className="lib-btn"
                onClick={() => handleSelectPreset(selectedPreset)}
              >
                <RotateCcw size={13} />
                <span>Resetar Perfil</span>
              </button>
              <button type="button" className="lib-btn is-active" onClick={handleCopyJson}>
                <Copy size={13} />
                <span>{copied ? 'JSON Copiado!' : 'Copiar JSON'}</span>
              </button>
            </div>
          </div>

          <div className="npc-custom-grid">
            <div className="npc-field">
              <label htmlFor="npc-skin">Tom de Pele</label>
              <input
                id="npc-skin"
                type="color"
                value={draftProfile.skinColor || '#d99e77'}
                onChange={(e) => patchProfile('skinColor', e.target.value)}
              />
            </div>

            <div className="npc-field">
              <label htmlFor="npc-coat">Jaqueta / Casaco</label>
              <input
                id="npc-coat"
                type="color"
                value={draftProfile.coatColor || '#473623'}
                onChange={(e) => patchProfile('coatColor', e.target.value)}
              />
            </div>

            <div className="npc-field">
              <label htmlFor="npc-pants">Calça</label>
              <input
                id="npc-pants"
                type="color"
                value={draftProfile.pantsColor || '#25232e'}
                onChange={(e) => patchProfile('pantsColor', e.target.value)}
              />
            </div>

            <div className="npc-field">
              <label htmlFor="npc-hair-col">Cor do Cabelo</label>
              <input
                id="npc-hair-col"
                type="color"
                value={draftProfile.hairColor || '#342118'}
                onChange={(e) => patchProfile('hairColor', e.target.value)}
              />
            </div>

            <div className="npc-field">
              <label htmlFor="npc-accent">Cor Detalhe / Ombro</label>
              <input
                id="npc-accent"
                type="color"
                value={draftProfile.accentColor || '#e29a3c'}
                onChange={(e) => patchProfile('accentColor', e.target.value)}
              />
            </div>

            <div className="npc-field">
              <label htmlFor="npc-hair-style">Cabelo</label>
              <select
                id="npc-hair-style"
                className="lib-select"
                value={draftProfile.hairStyle ?? 'short'}
                onChange={(e) => patchProfile('hairStyle', e.target.value as HairStyleVariant)}
              >
                {HAIR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="npc-field">
              <label htmlFor="npc-hat-style">Chapéu / Capacete</label>
              <select
                id="npc-hat-style"
                className="lib-select"
                value={draftProfile.hatStyle ?? 'none'}
                onChange={(e) => patchProfile('hatStyle', e.target.value as HatStyleVariant)}
              >
                {HAT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="npc-field">
              <label htmlFor="npc-beard">Barba / Bigode</label>
              <select
                id="npc-beard"
                className="lib-select"
                value={draftProfile.beard ?? 'none'}
                onChange={(e) => patchProfile('beard', e.target.value as BeardVariant)}
              >
                {BEARD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="npc-toggle-row">
            <button
              type="button"
              className={`lib-btn ${draftProfile.goggles ? 'is-active' : ''}`}
              onClick={() => patchProfile('goggles', !draftProfile.goggles)}
            >
              Óculos Táticos (Testa)
            </button>
            <button
              type="button"
              className={`lib-btn ${draftProfile.glasses ? 'is-active' : ''}`}
              onClick={() => patchProfile('glasses', !draftProfile.glasses)}
            >
              Óculos de Grau
            </button>
            <button
              type="button"
              className={`lib-btn ${draftProfile.headphones ? 'is-active' : ''}`}
              onClick={() => patchProfile('headphones', !draftProfile.headphones)}
            >
              Fones / Abafador
            </button>
            <button
              type="button"
              className={`lib-btn ${draftProfile.respirator ? 'is-active' : ''}`}
              onClick={() => patchProfile('respirator', !draftProfile.respirator)}
            >
              Respirador
            </button>
            <button
              type="button"
              className={`lib-btn ${draftProfile.hasSatchel ? 'is-active' : ''}`}
              onClick={() => patchProfile('hasSatchel', !draftProfile.hasSatchel)}
            >
              Bolsa Tiracolo
            </button>
            <button
              type="button"
              className={`lib-btn ${draftProfile.hasBackpack ? 'is-active' : ''}`}
              onClick={() => patchProfile('hasBackpack', !draftProfile.hasBackpack)}
            >
              Mochila
            </button>
            <button
              type="button"
              className={`lib-btn ${draftProfile.gloveColor ? 'is-active' : ''}`}
              onClick={() => patchProfile('gloveColor', draftProfile.gloveColor ? undefined : '#DC2626')}
            >
              Luvas de Boxe
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
