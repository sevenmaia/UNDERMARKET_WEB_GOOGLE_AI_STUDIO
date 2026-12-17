import React, { useEffect, useRef, useState } from 'react';
import { drawUnifiedCharacter } from '../engine/unifiedCharacter';
import { LIBRARY_CHARACTERS } from './libraryCatalog';

const W = 1366;
const H = 768;
const ROOT = '/sprites/interiores/bar_abrigo/';

interface LayerDef {
  id: string;
  src: string;
  x: number;
  y: number;
  h: number;
  order: number;
}

// Posições no espaço lógico 1366×768. A largura sempre deriva da altura natural.
const LAYERS: LayerDef[] = [
  { id: 'sala', src: 'sala_vazia.jpg', x: 0, y: 0, h: H, order: 0 },
  { id: 'equipamentos', src: 'equipamentos.png', x: 625, y: 310, h: 200, order: 1 },
  { id: 'prateleiras', src: 'prateleiras.png', x: 1085, y: 265, h: 150, order: 1 },
  { id: 'jukebox', src: 'jukebox.png', x: 505, y: 380, h: 190, order: 1 },
  { id: 'mesa_comunitaria', src: 'mesa_comunitaria.png', x: 80, y: 440, h: 200, order: 3 },
  { id: 'balcao', src: 'balcao_sem_bancos.png', x: 755, y: 415, h: 220, order: 3 },
  { id: 'banco_balcao', src: 'banco_balcao.png', x: 0, y: 500, h: 140, order: 4 },
];

const findProfile = (id: string) =>
  LIBRARY_CHARACTERS.find((entry) => entry.id === id)?.profile ?? LIBRARY_CHARACTERS[0].profile;

const hero = findProfile('hero_padrao');
const bartender = findProfile('d03_tiao');
const patronA = findProfile('client_lucia');
const patronB = findProfile('client_beto');

// Mesas e balcão compartilham a linha visual y≈485; bancos tocam o piso em y≈620.
// Os bancos do balcão são sprites independentes, repetidos nas posições abaixo.
const SEATS = [
  { id: 'mesa_centro', label: 'mesa comunitária', x: 385, footY: 560, zone: 'table', pose: 'seated_front' },
  { id: 'mesa_direita', label: 'mesa comunitária', x: 530, footY: 560, zone: 'table', pose: 'seated_front' },
  { id: 'balcao_centro', label: 'balcão', x: 1110, footY: 560, zone: 'bar', pose: 'seated_back' },
  { id: 'balcao_direita', label: 'balcão', x: 1270, footY: 560, zone: 'bar', pose: 'seated_back' },
] as const;
type SeatId = (typeof SEATS)[number]['id'];
const seatAt = (x: number, y: number) => SEATS.find((seat) => Math.abs(x - seat.x) <= 48 && y >= 500 && y <= 645);

export const BarAbrigoStudioPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef({ left: false, right: false });
  const playerXRef = useRef(685);
  const seatedRef = useRef<SeatId | null>(null);
  const [activeSeat, setActiveSeat] = useState<SeatId | null>(null);
  const [lightsOn, setLightsOn] = useState(true);
  const lightsRef = useRef(lightsOn);
  const [showNpcs, setShowNpcs] = useState(true);
  const npcsRef = useRef(showNpcs);
  const [showFurniture, setShowFurniture] = useState(true);
  const furnitureRef = useRef(showFurniture);
  const [message, setMessage] = useState('A/D ou ←/→: caminhar · E perto de um banco ou clique no banco para sentar.');

  const setSeat = (id: SeatId | null) => {
    seatedRef.current = id;
    setActiveSeat(id);
    const seat = SEATS.find((item) => item.id === id);
    if (seat) playerXRef.current = seat.x;
    setMessage(seat ? `Sentado ${seat.zone === 'table' ? 'à' : 'no'} ${seat.label}. Pressione E ou caminhe para levantar.` : 'Você se levantou.');
  };

  useEffect(() => { lightsRef.current = lightsOn; }, [lightsOn]);
  useEffect(() => { npcsRef.current = showNpcs; }, [showNpcs]);
  useEffect(() => { furnitureRef.current = showFurniture; }, [showFurniture]);

  useEffect(() => {
    const images = Object.fromEntries(LAYERS.map((layer) => [layer.id, new Image()])) as Record<string, HTMLImageElement>;
    LAYERS.forEach((layer) => { images[layer.id].src = ROOT + layer.src; });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'a' || event.key === 'ArrowLeft') keysRef.current.left = true;
      if (event.key.toLowerCase() === 'd' || event.key === 'ArrowRight') keysRef.current.right = true;
      if (event.key.toLowerCase() === 'e' && !event.repeat) {
        if (seatedRef.current) {
          setSeat(null);
        } else if (furnitureRef.current && SEATS.some((seat) => Math.abs(playerXRef.current - seat.x) <= 70)) {
          const nearest = SEATS.filter((seat) => Math.abs(playerXRef.current - seat.x) <= 70)
            .sort((a, b) => Math.abs(playerXRef.current - a.x) - Math.abs(playerXRef.current - b.x))[0];
          setSeat(nearest.id);
        } else if (playerXRef.current < 170) {
          window.location.hash = '/interiores/salas-independentes';
        } else if (playerXRef.current > 850) {
          setMessage('O atendente recebe você no balcão do Abrigo.');
        } else {
          setMessage('Aproxime-se de um banco para sentar, do balcão para atendimento ou da saída à esquerda.');
        }
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'a' || event.key === 'ArrowLeft') keysRef.current.left = false;
      if (event.key.toLowerCase() === 'd' || event.key === 'ArrowRight') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return () => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); };
    let frame = 0;
    let previous = performance.now();
    let walkFrame = 0;
    const drawLayer = (layer: LayerDef) => {
      const img = images[layer.id];
      if (!img.complete || img.naturalWidth === 0) return;
      const drawW = Math.round(layer.h * (img.naturalWidth / img.naturalHeight));
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, layer.x, layer.y, drawW, layer.h);
    };
    const render = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      const direction = Number(keysRef.current.right) - Number(keysRef.current.left);
      if (seatedRef.current && direction !== 0) setSeat(null);
      playerXRef.current = Math.max(70, Math.min(1300, playerXRef.current + direction * 235 * dt));
      if (direction !== 0) walkFrame += dt * 9;
      ctx.clearRect(0, 0, W, H);
      drawLayer(LAYERS[0]);
      if (furnitureRef.current) LAYERS.filter((layer) => layer.order === 1).forEach(drawLayer);

      if (lightsRef.current) {
        for (const x of [399, 862, 986, 1255]) {
          const light = ctx.createRadialGradient(x, 285, 0, x, 285, 105);
          light.addColorStop(0, 'rgba(253, 230, 138, 0.20)');
          light.addColorStop(1, 'rgba(253, 230, 138, 0)');
          ctx.fillStyle = light;
          ctx.fillRect(x - 105, 180, 210, 210);
          ctx.fillStyle = '#fde68a';
          ctx.fillRect(x - 5, 279, 10, 13);
        }
      }
      ctx.fillStyle = lightsRef.current ? '#fde68a' : '#8f5d38';
      ctx.textAlign = 'center';
      ctx.font = 'bold 44px "Pixelify Sans", monospace';
      ctx.fillText('ABRIGO', 1075, 235);

      if (npcsRef.current) drawUnifiedCharacter(ctx, bartender, { x: 1080, footY: 570, scale: 3.8, pose: 'front_idle' });
      const seat = SEATS.find((item) => item.id === seatedRef.current);
      if (seat?.zone === 'table' && furnitureRef.current) {
        drawUnifiedCharacter(ctx, hero, { x: seat.x, footY: seat.footY, scale: 3.8, pose: seat.pose, shadow: false });
      }
      if (npcsRef.current && furnitureRef.current) {
        drawUnifiedCharacter(ctx, patronA, { x: 240, footY: 560, scale: 3.5, pose: 'seated_front', facing: 1, shadow: false });
      }
      if (furnitureRef.current) {
        drawLayer(LAYERS.find((layer) => layer.id === 'mesa_comunitaria')!);
        drawLayer(LAYERS.find((layer) => layer.id === 'balcao')!);
        const stool = LAYERS.find((layer) => layer.id === 'banco_balcao')!;
        for (const x of [950, 1110, 1270]) drawLayer({ ...stool, x: x - 47 });
        if (npcsRef.current) drawUnifiedCharacter(ctx, patronB, { x: 950, footY: 560, scale: 3.6, pose: 'seated_back', shadow: false });
        if (seat?.zone === 'bar') {
          drawUnifiedCharacter(ctx, hero, { x: seat.x, footY: seat.footY, scale: 3.8, pose: seat.pose, shadow: false });
        }
      }
      if (!seat || !furnitureRef.current) {
        drawUnifiedCharacter(ctx, hero, {
          x: playerXRef.current, footY: 650, scale: 3.8,
          pose: direction ? 'side_walk' : 'front_idle', facing: direction < 0 ? -1 : 1,
          frameIndex: Math.floor(walkFrame),
        });
      }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <div>
        <div style={{ color: '#50C8C2', fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>ESTÚDIO · COMÉRCIO EM CAMADAS</div>
        <h2 style={{ margin: '6px 0 8px' }}>Bar Abrigo · Distrito 04</h2>
        <p style={{ margin: 0 }}>Mesa e balcão estão na mesma faixa do piso. Aproxime-se de um banco e pressione E, ou clique diretamente nele.</p>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button type="button" className="lib-btn" onClick={() => setLightsOn((value) => !value)}>{lightsOn ? 'Apagar luzes' : 'Acender luzes'}</button>
        <button type="button" className="lib-btn" onClick={() => { if (showFurniture && activeSeat) setSeat(null); setShowFurniture((value) => !value); }}>{showFurniture ? 'Ocultar móveis' : 'Mostrar móveis'}</button>
        <button type="button" className="lib-btn" onClick={() => setShowNpcs((value) => !value)}>{showNpcs ? 'Ocultar NPCs' : 'Mostrar NPCs'}</button>
        <button type="button" className="lib-btn" onClick={() => { if (activeSeat) setSeat(null); else if (showFurniture) setSeat('balcao_centro'); }} disabled={!showFurniture}>{activeSeat ? 'Levantar' : 'Testar banco do balcão'}</button>
      </div>
      <canvas ref={canvasRef} width={W} height={H} aria-label="Bar Abrigo em camadas, com bancos de mesa e balcão interativos" onClick={(event) => { const bounds = event.currentTarget.getBoundingClientRect(); const x = ((event.clientX - bounds.left) / bounds.width) * W; const y = ((event.clientY - bounds.top) / bounds.height) * H; const seat = seatAt(x, y); if (showFurniture && seat) setSeat(seatedRef.current === seat.id ? null : seat.id); }} style={{ width: '100%', height: 'auto', imageRendering: 'pixelated', border: '1px solid #3d3b4f', background: '#09090d', cursor: 'pointer' }} />
      <p role="status" style={{ margin: 0, color: '#fde68a' }}>{message}</p>
      <details style={{ border: '1px solid #3d3b4f', padding: 12 }}>
        <summary style={{ cursor: 'pointer', color: '#50C8C2' }}>Regras de interação para novas salas</summary>
        <ol style={{ marginBottom: 0 }}>
          <li>Um assento visível tem posição, área clicável e direção de olhar definidos junto ao móvel.</li>
          <li>Quem senta no balcão olha para o atendente; quem senta à mesa olha para a mesa.</li>
          <li>O móvel cobre apenas as partes do corpo que ficam atrás dele, mantendo cabeça e tronco legíveis.</li>
          <li>Clique ou E perto do assento senta; E novamente ou caminhar levanta. Ocultar o móvel também levanta.</li>
          <li>Personagens, bancos, balcão e luzes continuam em camadas independentes.</li>
        </ol>
      </details>
      <details style={{ border: '1px solid #3d3b4f', padding: 12 }}>
        <summary style={{ cursor: 'pointer', color: '#fde68a' }}>Comparar com a direção artística oficial</summary>
        <p style={{ maxWidth: 800 }}>Compare os NPCs e os móveis da cena acima com as referências aprovadas. Cabeça, corpo, contorno, escala e densidade de pixels devem coincidir antes da aprovação artística.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
          <figure style={{ margin: 0 }}><img src="/referencias/personagem_base_poses_box07.png" alt="Personagem-base aprovado, com anatomia angular" style={{ width: '100%', imageRendering: 'pixelated' }} /><figcaption>Personagem-base · anatomia e contornos</figcaption></figure>
          <figure style={{ margin: 0 }}><img src="/sprites/mercados/mercado_bar.jpg" alt="Referência de comércio brasileiro subterrâneo" style={{ width: '100%', imageRendering: 'pixelated' }} /><figcaption>Comércio · materiais e objetos</figcaption></figure>
        </div>
        <p style={{ color: '#fde68a' }}>Estado: comparação aberta. A aprovação técnica da cena ainda não confirma a coerência artística dos NPCs.</p>
      </details>
    </section>
  );
};
