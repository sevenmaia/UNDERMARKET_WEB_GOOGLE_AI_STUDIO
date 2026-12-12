import React, { useEffect, useRef, useState } from 'react';
import {
  Bed,
  Coffee,
  Radio,
  BookOpen,
  LogOut,
  Sparkles,
  Volume2,
  Clock,
  Compass,
  Zap,
  Info,
  X,
  Check,
} from 'lucide-react';
import {
  playDoorEnter,
  playRadioNewsJingle,
  playRadioStaticClick,
  playRepairClink,
  startRadioMusic,
  stopRadioMusic,
} from '../engine/sfx';

export interface PlayerHomeSceneProps {
  money: number;
  hour: number;
  minute: number;
  day: number;
  stamina: number;
  maxStamina: number;
  supplies?: number;
  playerName: string;
  onClose: () => void;
  onAdvanceTime: (hours: number) => void;
  onRestoreStamina?: (amount: number) => void;
  onNotify: (msg: string) => void;
}

type HomeModalTab = 'none' | 'sleep' | 'cook' | 'radio' | 'memories';

interface RadioStation {
  id: string;
  name: string;
  frequency: string;
  district: string;
  broadcast: string;
}

const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'voz_subsolo',
    name: 'A Voz do Subsolo',
    frequency: '92.4 MHz',
    district: 'Distrito 06 · Operário',
    broadcast:
      'Atenção moradores da Linha Baixa: a cota de água da dessalinizadora sofrerá racionamento das 23h às 05h. Coletores de sucata reportam novas frentes de entulho no Túnel 9.',
  },
  {
    id: 'radio_municipal',
    name: 'Boletim Oficial de Nova Liberdade',
    frequency: '104.1 MHz',
    district: 'Distrito 02 · Administrativo',
    broadcast:
      'O Conselho Municipal informa: a circulação da Linha 01 do Metrô segue regularizada entre os Distritos 03 e 04. Vistorias sanitárias no Mercado Central ocorrem amanhã.',
  },
  {
    id: 'sons_baixa',
    name: 'Onda Sonora dos Túnéis',
    frequency: '88.7 MHz',
    district: 'Distrito 04 · Teatro',
    broadcast:
      'Transmissão ao vivo do ensaio acústico no Teatro da Baixa. Acordes de guitarra elétrica improvisada ecoando pelas galerias rochosas de Nova Liberdade.',
  },
];

const GRANDFATHER_LOGS = [
  {
    title: 'Registro de Fundação do Box 07 (Ano 42)',
    date: '14 de Outubro · Escavações do D03',
    text: 'Hoje finalizamos o reforço das sapatas do Box 07. As abóbadas de basalto do Distrito 3 são sólidas, mas a poeira de ferro corrói qualquer dobradiça desavisada. Deixo aqui minhas melhores ferramentas alemãs de relojoeiro para meu neto, na esperança de que este balcão nunca feche as portas.',
  },
  {
    title: 'A Construção da Linha 01 do Trem (Ano 49)',
    date: '03 de Março · Ramal D03 ➔ D04',
    text: 'Os engenheiros do conselho conseguiram unir o setor comercial ao condomínio residencial das moradias. Viajar 8 minutos pelo túnel é um alívio para quem antes precisava subir três lances de andaimes no escuro com sacos de mantimentos nas costas.',
  },
  {
    title: 'Carta Amarelada Guardada na Gaveta do Fundo',
    date: 'Sem data precisa',
    text: 'Davi, se você estiver lendo isto na nossa antiga quitinete do Bloco B-04, cuide bem deste rádio e da bancada. Nova Liberdade pode ser dura e escura, mas quem entende de engrenagens e respeita seus vizinhos sempre encontra luz no subsolo.',
  },
];

export const PlayerHomeScene: React.FC<PlayerHomeSceneProps> = ({
  money,
  hour,
  minute,
  day,
  stamina,
  maxStamina,
  supplies = 3,
  playerName,
  onClose,
  onAdvanceTime,
  onRestoreStamina,
  onNotify,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const [activeTab, setActiveTab] = useState<HomeModalTab>('none');
  const [radioOn, setRadioOn] = useState<boolean>(false);
  const [currentStationIdx, setCurrentStationIdx] = useState<number>(0);
  const [kettleSteamTimer, setKettleSteamTimer] = useState<number>(0);
  const [lampFlicker, setLampFlicker] = useState<number>(1);
  const [selectedLogIdx, setSelectedLogIdx] = useState<number>(0);

  // Time formatting
  const formattedTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  const periodText = hour >= 6 && hour < 12 ? 'Manhã' : hour >= 12 && hour < 18 ? 'Tarde' : 'Noite';

  // Keyboard accessibility
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Escape') {
        if (activeTab !== 'none') {
          setActiveTab('none');
        } else {
          onClose();
        }
      } else if (e.key === 'e' || e.key === 'E') {
        setActiveTab((prev) => (prev === 'sleep' ? 'none' : 'sleep'));
      } else if (e.key === 'c' || e.key === 'C') {
        setActiveTab((prev) => (prev === 'cook' ? 'none' : 'cook'));
      } else if (e.key === 'r' || e.key === 'R') {
        toggleRadio();
      } else if (e.key === 'm' || e.key === 'M') {
        setActiveTab((prev) => (prev === 'memories' ? 'none' : 'memories'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, radioOn, onClose]);

  // Radio toggle
  const toggleRadio = () => {
    const nextState = !radioOn;
    setRadioOn(nextState);
    playRadioStaticClick(nextState);
    if (nextState) {
      playRadioNewsJingle();
      startRadioMusic();
      onNotify('Rádio valvulado ligado: sintonizando frequências de Nova Liberdade...');
    } else {
      stopRadioMusic();
      onNotify('Rádio desligado.');
    }
  };

  // Next radio station
  const nextRadioStation = () => {
    const nextIdx = (currentStationIdx + 1) % RADIO_STATIONS.length;
    setCurrentStationIdx(nextIdx);
    playRadioStaticClick(true);
    playRadioNewsJingle();
    onNotify(`Sintonizado em: ${RADIO_STATIONS[nextIdx].name} (${RADIO_STATIONS[nextIdx].frequency})`);
  };

  // Actions
  const handleSleepShort = () => {
    onAdvanceTime(1);
    if (onRestoreStamina) {
      onRestoreStamina(25);
    }
    setActiveTab('none');
    onNotify('Você descansou por 1 hora na cama. Fôlego restaurado (+25%).');
  };

  const handleSleepFull = () => {
    // Calculate hours until 07:00 tomorrow
    let hoursToMorning = 7 - hour;
    if (hoursToMorning <= 0) {
      hoursToMorning += 24;
    }
    onAdvanceTime(hoursToMorning);
    if (onRestoreStamina) {
      onRestoreStamina(maxStamina);
    }
    setActiveTab('none');
    onNotify(
      `Você dormiu até as 07:00 da manhã do Dia seguinte. Fôlego e energia 100% renovados para o trabalho no Box 07!`
    );
  };

  const handleCookCoffee = () => {
    setKettleSteamTimer(Date.now() + 6000);
    playRepairClink();
    if (onRestoreStamina) {
      onRestoreStamina(15);
    }
    setActiveTab('none');
    onNotify('Você passou um café quente de cevada torrada do D01. O aroma preenche a quitinete (+15% Fôlego)!');
  };

  // 100% Procedural Pixel Art Canvas Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let tick = 0;

    // Strict 2px integer grid rendering
    const pRect = (x: number, y: number, w: number, h: number, fill: string) => {
      ctx.fillStyle = fill;
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    };

    const pBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      fill: string,
      border = '#141013',
      topHl?: string,
      bottomSh?: string
    ) => {
      pRect(x, y, w, h, fill);
      if (topHl) pRect(x + 2, y + 2, w - 4, 2, topHl);
      if (bottomSh) pRect(x + 2, y + h - 4, w - 4, 2, bottomSh);
      if (border) {
        ctx.strokeStyle = border;
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.floor(x) + 1, Math.floor(y) + 1, Math.floor(w) - 2, Math.floor(h) - 2);
      }
    };

    const render = () => {
      tick++;
      animId = requestAnimationFrame(render);

      // Subtle ambient fluctuations
      const lampFlick = 0.94 + Math.sin(tick * 0.08) * 0.04 + (tick % 80 === 0 ? 0.06 : 0);
      setLampFlicker(lampFlick);

      const w = 1024;
      const h = 540;
      canvas.width = w;
      canvas.height = h;

      // 1. VOID BACKGROUND & CONCRETE APARTMENT WALLS
      pRect(0, 0, w, h, '#12141a');

      // Concrete wall with subtle horizontal courses and masonry seams
      for (let y = 0; y < 400; y += 40) {
        pRect(0, y, w, 2, '#181b22');
        pRect(0, y + 2, w, 2, '#21252f');
      }
      // Vertical seams
      for (let x = 40; x < w; x += 120) {
        pRect(x, 0, 2, 400, '#171920');
      }

      // Overhead industrial conduits & ventilation pipe
      pRect(0, 18, w, 14, '#232733');
      pRect(0, 20, w, 4, '#343a4c');
      pRect(0, 28, w, 4, '#15171e');
      for (let px = 80; px < w; px += 160) {
        pBox(px, 14, 12, 22, '#4a5368', '#141013');
      }

      // 2. CENTRAL SHAFT WINDOW (Vista para o Fosso Residencial do D04)
      const winX = 390;
      const winY = 60;
      const winW = 244;
      const winH = 220;

      // Outer window masonry reveal
      pBox(winX - 10, winY - 10, winW + 20, winH + 20, '#1b1e26', '#141013', '#2a2f3d', '#0d0f13');
      // Shaft void exterior
      pRect(winX, winY, winW, winH, '#090b0e');

      // Building across the residential shaft (distrito habitacional)
      pRect(winX + 24, winY + 16, winW - 48, winH - 16, '#141820');
      // Opposite windows with warm amber and cyan cozy lights
      const oppWindows = [
        { x: winX + 40, y: winY + 36, w: 32, h: 44, color: '#f59e0b', lit: true },
        { x: winX + 90, y: winY + 36, w: 32, h: 44, color: '#3b82f6', lit: false },
        { x: winX + 140, y: winY + 36, w: 32, h: 44, color: '#50c8c2', lit: true },
        { x: winX + 40, y: winY + 110, w: 32, h: 44, color: '#50c8c2', lit: false },
        { x: winX + 90, y: winY + 110, w: 32, h: 44, color: '#f59e0b', lit: true },
        { x: winX + 140, y: winY + 110, w: 32, h: 44, color: '#f59e0b', lit: false },
      ];
      for (const ow of oppWindows) {
        pBox(ow.x, ow.y, ow.w, ow.h, ow.lit ? ow.color : '#0d1017', '#141013');
        if (ow.lit) {
          // Warm interior curtain silhouette
          pRect(ow.x + 4, ow.y + 4, ow.w - 8, 8, 'rgba(255,255,255,0.25)');
          pRect(ow.x + 8, ow.y + 16, 12, ow.h - 20, 'rgba(20,16,19,0.5)');
        }
      }

      // External clotheslines hanging across the shaft with animated fluttering
      const wave = Math.sin(tick * 0.04) * 2;
      ctx.strokeStyle = '#2d3342';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(winX + 10, winY + 84);
      ctx.quadraticCurveTo(winX + 120, winY + 98 + wave, winX + winW - 10, winY + 86);
      ctx.stroke();

      // Hanging laundry (shirt, towel)
      pRect(winX + 70, winY + 92 + wave * 0.8, 14, 20, '#d97a1e');
      pRect(winX + 110, winY + 96 + wave, 22, 28, '#2a6a68');
      pRect(winX + 154, winY + 93 + wave * 0.6, 16, 22, '#ede6da');

      // Shaft iron window grates & frame
      pRect(winX, winY, winW, 8, '#232833');
      pRect(winX, winY + winH - 8, winW, 8, '#232833');
      pRect(winX, winY, 8, winH, '#232833');
      pRect(winX + winW - 8, winY, 8, winH, '#232833');
      pRect(winX + winW / 2 - 4, winY, 8, winH, '#232833');
      pRect(winX, winY + winH / 2 - 4, winW, 8, '#232833');

      // Subtle cyan night mist coming from the window
      const winGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
      winGrad.addColorStop(0, 'rgba(80, 200, 194, 0.08)');
      winGrad.addColorStop(1, 'rgba(20, 24, 32, 0)');
      ctx.fillStyle = winGrad;
      ctx.fillRect(winX + 8, winY + 8, winW - 16, winH - 16);

      // 3. APARTMENT FLOOR (Hardwood floor with dark Brazilian peroba boards)
      const floorY = 380;
      pRect(0, floorY, w, h - floorY, '#1c1511');
      // Planks
      for (let fy = floorY; fy < h; fy += 18) {
        pRect(0, fy, w, 2, '#141013');
        pRect(0, fy + 2, w, 2, '#2b2019');
      }
      for (let fx = 20; fx < w; fx += 90) {
        pRect(fx, floorY, 2, h - floorY, '#15100d');
      }

      // Baseboard
      pBox(0, floorY - 10, w, 12, '#3b2c22', '#141013', '#4d3b2e', '#241a14');

      // 4. LEFT SECTION: GRANDFATHER'S BED & SLEEP CORNER
      // Vintage bedside rug (rag rug with green, ochre and crimson stripes)
      const rugX = 40;
      const rugY = 410;
      pBox(rugX, rugY, 220, 100, '#3a4a3c', '#141013');
      pRect(rugX + 8, rugY + 8, 204, 84, '#6b4d35');
      pRect(rugX + 20, rugY + 20, 180, 60, '#8c3a32');
      pRect(rugX + 40, rugY + 36, 140, 28, '#d97a1e');

      // Iron Bedstead (cama tubular preta clássica)
      const bedX = 54;
      const bedY = 286;
      const bedW = 192;
      const bedH = 120;

      // Headboard posts and rails
      pBox(bedX, bedY - 40, 8, 140, '#262933', '#141013');
      pBox(bedX + bedW - 16, bedY - 20, 8, 120, '#262933', '#141013');
      pBox(bedX, bedY - 30, bedW - 10, 6, '#383d4c', '#141013');
      pBox(bedX, bedY - 14, bedW - 10, 4, '#2a2e3a', '#141013');

      // Bed Mattress & Patchwork Quilt
      pBox(bedX + 4, bedY + 20, bedW - 14, 60, '#4d5d4a', '#141013', '#62775e', '#394637');
      // Quilt folded top fold
      pBox(bedX + 50, bedY + 12, bedW - 60, 68, '#8c5a38', '#141013', '#a36d47', '#633d23');
      // Plaid quilt pattern stripes
      for (let qx = bedX + 60; qx < bedX + bedW - 20; qx += 24) {
        pRect(qx, bedY + 14, 4, 64, '#394637');
      }
      pRect(bedX + 50, bedY + 34, bedW - 60, 4, '#b97a22');
      pRect(bedX + 50, bedY + 54, bedW - 60, 4, '#b97a22');

      // Pillows (rustic unbleached cotton)
      pBox(bedX + 10, bedY + 10, 42, 28, '#dfd6c5', '#141013', '#ede6da', '#bfb5a2');
      pBox(bedX + 16, bedY + 24, 38, 22, '#cfc6b5', '#141013', '#dfd6c5', '#ada492');

      // Bed wooden legs
      pBox(bedX + 4, bedY + 80, 8, 24, '#1b1d24', '#141013');
      pBox(bedX + bedW - 18, bedY + 80, 8, 24, '#1b1d24', '#141013');

      // Bedside Table (criado-mudo de caixote de madeira reciclada)
      const bsX = 264;
      const bsY = 320;
      const bsW = 54;
      const bsH = 74;
      pBox(bsX, bsY, bsW, bsH, '#4a382b', '#141013', '#664d3b', '#2e2219');
      // Drawer handle
      pBox(bsX + 16, bsY + 22, 22, 6, '#141013', '');
      pBox(bsX + 18, bsY + 23, 18, 4, '#b5934e', '');

      // Warm Amber Articulated Lamp on bedside table
      pBox(bsX + 14, bsY - 32, 6, 32, '#8c7853', '#141013');
      pBox(bsX + 8, bsY - 42, 18, 12, '#d97a1e', '#141013');
      // Light bulb
      pRect(bsX + 12, bsY - 30, 10, 6, '#fffbeb');

      // Volumetric Lamp Cone over bed and table
      const lampGrad = ctx.createRadialGradient(bsX + 17, bsY - 26, 4, bsX + 17, bsY - 26, 140);
      lampGrad.addColorStop(0, `rgba(254, 243, 199, ${0.45 * lampFlicker})`);
      lampGrad.addColorStop(0.5, `rgba(245, 158, 11, ${0.18 * lampFlicker})`);
      lampGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = lampGrad;
      ctx.beginPath();
      ctx.arc(bsX + 17, bsY - 26, 140, 0, Math.PI * 2);
      ctx.fill();

      // Floating dust particles in lamp light
      const pCount = 8;
      for (let i = 0; i < pCount; i++) {
        const px = bsX - 40 + ((tick * 0.3 + i * 28) % 110);
        const py = bsY - 60 + ((tick * 0.2 + i * 35) % 100);
        pRect(px, py, 2, 2, 'rgba(254, 243, 199, 0.7)');
      }

      // Grandfather's alarm clock on bedside table
      pBox(bsX + 32, bsY - 14, 16, 14, '#b5934e', '#141013');
      pRect(bsX + 34, bsY - 12, 12, 10, '#ffffff');
      pRect(bsX + 39, bsY - 8, 3, 3, '#141013');

      // 5. CENTER: WINDOW SIDEBOARD & VINTAGE TUBE RADIO
      const sbX = 404;
      const sbY = 286;
      const sbW = 216;
      const sbH = 104;

      // Wooden Sideboard Table under window
      pBox(sbX, sbY, sbW, sbH, '#3f3024', '#141013', '#564232', '#261c15');
      // Cabinet doors
      pBox(sbX + 8, sbY + 12, 94, 82, '#35281e', '#141013');
      pBox(sbX + 114, sbY + 12, 94, 82, '#35281e', '#141013');
      pRect(sbX + 90, sbY + 48, 4, 10, '#c7a760');
      pRect(sbX + 122, sbY + 48, 4, 10, '#c7a760');

      // Vintage Tube Radio (Modelo 1958) on sideboard
      const radX = sbX + 32;
      const radY = sbY - 42;
      const radW = 76;
      const radH = 42;
      pBox(radX, radY, radW, radH, '#543d2b', '#141013', '#73533a', '#34251a');

      // Speaker grille
      pBox(radX + 6, radY + 8, 32, 26, '#382a1e', '#141013');
      for (let ry = radY + 12; ry < radY + 32; ry += 4) {
        pRect(radX + 8, ry, 28, 2, '#735a43');
      }

      // Tuning Dial
      pBox(radX + 44, radY + 8, 26, 16, radioOn ? '#103828' : '#141c16', '#141013');
      if (radioOn) {
        // Glowing fluorescent dial indicator
        pRect(radX + 46, radY + 12, 22, 6, '#34d399');
        const dialPos = radX + 48 + ((tick * 0.1) % 18);
        pRect(dialPos, radY + 10, 2, 10, '#ef4444');
      } else {
        pRect(radX + 46, radY + 14, 22, 4, '#1b3b2b');
      }

      // Knobs
      pBox(radX + 44, radY + 28, 10, 8, '#d4af37', '#141013');
      pBox(radX + 58, radY + 28, 10, 8, '#d4af37', '#141013');

      // Radio Antenna
      ctx.strokeStyle = '#8c93a3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(radX + 64, radY);
      ctx.lineTo(radX + 78, radY - 32);
      ctx.stroke();

      // Glowing radio tubes if turned on
      if (radioOn) {
        pRect(radX + 2, radY + 2, 4, 4, '#f59e0b');
        // Music notes floating
        if (tick % 60 < 30) {
          ctx.fillStyle = '#50C8C2';
          ctx.font = '10px "Pixelify Sans", monospace';
          ctx.fillText('♪', radX + 82, radY - 14 - (tick % 30) * 0.4);
        }
      }

      // Old books and rolled maps next to radio
      pBox(sbX + 130, sbY - 18, 38, 18, '#8c3a32', '#141013', '#a84a40');
      pBox(sbX + 134, sbY - 26, 30, 8, '#2a4a3e', '#141013', '#3d6355');
      pBox(sbX + 176, sbY - 28, 12, 28, '#d6cbb8', '#141013'); // Rolled map cylinder

      // 6. RIGHT SECTION: KITCHNETTE, STOVE & DINING TABLE
      const kitX = 670;
      const kitY = 270;
      const kitW = 120;
      const kitH = 120;

      // Small kitchen counter with stainless steel sink
      pBox(kitX, kitY, kitW, kitH, '#2b303a', '#141013', '#3d4452', '#191c22');
      pBox(kitX, kitY - 8, kitW, 10, '#667085', '#141013', '#8e9ab2', '#475061'); // Stainless top
      // Small sink basin
      pBox(kitX + 12, kitY - 6, 42, 6, '#1a1c22', '#141013');
      // Goose neck faucet
      pBox(kitX + 30, kitY - 22, 4, 16, '#94a3b8', '#141013');
      pBox(kitX + 22, kitY - 22, 10, 4, '#94a3b8', '#141013');

      // Electric hotplate / stove with red heating coil
      const stoveX = kitX + 66;
      const stoveY = kitY - 12;
      pBox(stoveX, stoveY, 44, 6, '#181b22', '#141013');
      pRect(stoveX + 6, stoveY + 2, 32, 2, '#ef4444'); // glowing red coil

      // Classic Enamelled Blue/Red Brazilian Tea Kettle (Chaleira clássica esmaltada)
      const ketX = stoveX + 10;
      const ketY = stoveY - 24;
      pBox(ketX, ketY + 6, 24, 18, '#2563eb', '#141013', '#3b82f6', '#1d4ed8');
      pBox(ketX + 4, ketY + 2, 16, 6, '#1d4ed8', '#141013');
      pBox(ketX + 10, ketY - 2, 4, 4, '#141013'); // Lid knob
      // Spout
      pBox(ketX + 24, ketY + 6, 6, 8, '#2563eb', '#141013');

      // Animated Steam wisps from kettle
      const isSteaming = kettleSteamTimer > Date.now() || tick % 90 < 50;
      if (isSteaming) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        for (let s = 0; s < 4; s++) {
          const sy = ketY - 4 - ((tick * 0.4 + s * 8) % 24);
          const sx = ketX + 30 + Math.sin(tick * 0.1 + s) * 3;
          pRect(sx, sy, 3, 3, 'rgba(255, 255, 255, 0.4)');
        }
      }

      // Small Dining Table (Mesa de fórmica) & Chairs
      const tabX = 810;
      const tabY = 320;
      const tabW = 88;
      const tabH = 70;

      // Tabletop with checkered plastic tablecloth (marrom e bege)
      pBox(tabX, tabY, tabW, 10, '#8c5332', '#141013');
      for (let tx = tabX; tx < tabX + tabW; tx += 8) {
        pRect(tx, tabY, 4, 10, '#e29a3c');
      }
      // Table legs
      pBox(tabX + 8, tabY + 10, 6, 60, '#383d4c', '#141013');
      pBox(tabX + tabW - 14, tabY + 10, 6, 60, '#383d4c', '#141013');

      // Coffee mug and enamel plate with ration biscuit
      pBox(tabX + 18, tabY - 10, 10, 10, '#EDE6DA', '#141013'); // mug
      pBox(tabX + 36, tabY - 4, 18, 4, '#3b82f6', '#141013'); // plate
      pBox(tabX + 41, tabY - 8, 8, 4, '#b5844a', '#141013'); // biscuit

      // Two wooden chairs
      // Left chair
      pBox(tabX - 22, tabY + 12, 22, 6, '#4d392b', '#141013');
      pBox(tabX - 22, tabY - 20, 4, 38, '#4d392b', '#141013'); // backrest
      pBox(tabX - 22, tabY + 18, 4, 52, '#2e2219', '#141013');
      pBox(tabX - 6, tabY + 18, 4, 52, '#2e2219', '#141013');
      // Right chair
      pBox(tabX + tabW, tabY + 12, 22, 6, '#4d392b', '#141013');
      pBox(tabX + tabW + 18, tabY - 20, 4, 38, '#4d392b', '#141013');
      pBox(tabX + tabW, tabY + 18, 4, 52, '#2e2219', '#141013');
      pBox(tabX + tabW + 18, tabY + 18, 4, 52, '#2e2219', '#141013');

      // 7. APARTMENT STEEL ENTRANCE DOOR (Porta Corta-Fogo para o Bloco B-04)
      const doorX = 930;
      const doorY = 160;
      const doorW = 74;
      const doorH = 230;

      // Heavy industrial door frame
      pBox(doorX - 6, doorY - 6, doorW + 12, doorH + 6, '#181b22', '#141013');
      // Reinforced steel door slab
      pBox(doorX, doorY, doorW, doorH, '#2b303a', '#141013', '#3c4352', '#191b22');
      // Rivets along edges
      for (let dy = doorY + 16; dy < doorY + doorH - 20; dy += 28) {
        pRect(doorX + 6, dy, 4, 4, '#545d6e');
        pRect(doorX + doorW - 10, dy, 4, 4, '#545d6e');
      }

      // Yellow Stencil "12" on door (Apartment 12 - Bloco B-04)
      pBox(doorX + 22, doorY + 36, 30, 20, '#1c1f26', '#141013');
      ctx.fillStyle = '#E29A3C';
      ctx.font = 'bold 12px "Pixelify Sans", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('12', doorX + 37, doorY + 50);

      // Heavy industrial door lever latch
      pBox(doorX + 8, doorY + 110, 16, 8, '#e29a3c', '#141013');
      pBox(doorX + 18, doorY + 118, 6, 12, '#383d4c', '#141013');

      // Door mat outside/inside
      pBox(doorX + 4, doorY + doorH - 6, doorW - 8, 8, '#3d281a', '#141013');

      // 8. WALL SHELVES & GRANDFATHER'S MEMORABILIA
      // Hanging wooden shelf on left wall
      pBox(70, 140, 150, 8, '#543f30', '#141013', '#735843', '#2e2118');
      pBox(84, 148, 6, 14, '#1b1d24', '#141013');
      pBox(196, 148, 6, 14, '#1b1d24', '#141013');
      // Preserves jar & brass gear clock on shelf
      pBox(86, 118, 14, 22, '#4d7c6f', '#141013');
      pBox(108, 114, 18, 26, '#8c7853', '#141013');
      pBox(140, 124, 22, 16, '#8c3a32', '#141013');
      // Grandfather's fedora felt hat on shelf
      pBox(170, 126, 36, 14, '#38281d', '#141013');

      // Framed Photograph on wall (Superfície Pré-Guerra)
      pBox(250, 140, 48, 42, '#2e241c', '#141013', '#4a3a2e');
      pRect(254, 144, 40, 34, '#d8cfbe');
      pRect(264, 156, 12, 16, '#8c7e6b'); // Silhouette in sepia photo
      pRect(278, 152, 10, 20, '#5a5043');

      // Blueprints & Subway Line 01 map pinned with thumbtacks
      pBox(310, 146, 54, 46, '#1e3a5f', '#141013');
      ctx.strokeStyle = '#50C8C2';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(316, 172);
      ctx.lineTo(334, 160);
      ctx.lineTo(354, 178);
      ctx.stroke();
      pRect(316, 170, 3, 3, '#f59e0b');
      pRect(354, 176, 3, 3, '#f59e0b');

      // 9. PLAYER SPRITE (Davi Carvalho in his home clothes)
      // Standing thoughtfully near the center table/window
      const px = 642;
      const py = 250;

      // Legs / work trousers (olive military green)
      pBox(px + 4, py + 70, 12, 60, '#3d4d38', '#141013');
      pBox(px + 18, py + 70, 12, 60, '#354231', '#141013');
      // Boots
      pBox(px + 2, py + 124, 16, 10, '#1a1614', '#141013');
      pBox(px + 18, py + 124, 16, 10, '#141210', '#141013');

      // Torso: Davi's iconic warm yellow tunic/vest over grey knit shirt
      pBox(px + 4, py + 26, 26, 48, '#2d333f', '#141013');
      pBox(px + 2, py + 30, 8, 40, '#d97a1e', '#141013', '#f29544');
      pBox(px + 24, py + 30, 8, 40, '#c76e19', '#141013', '#d97a1e');

      // Arms (left resting on hip, right hanging relaxed)
      pBox(px - 2, py + 32, 6, 34, '#2d333f', '#141013');
      pBox(px + 30, py + 32, 6, 34, '#2d333f', '#141013');

      // Head & Spiky brown hair
      pBox(px + 8, py + 4, 18, 20, '#d69e6b', '#141013'); // face
      pBox(px + 4, py - 6, 26, 14, '#4a2b16', '#141013'); // spiky hair
      pBox(px + 2, py - 2, 8, 12, '#3b2211', '#141013');
      pBox(px + 24, py - 2, 8, 10, '#3b2211', '#141013');
      // Eyes (looking towards window/radio)
      pRect(px + 12, py + 10, 3, 3, '#141013');
      pRect(px + 20, py + 10, 3, 3, '#141013');

      // 10. LIGHT VIGNETTE OVERLAY
      const vigGrad = ctx.createRadialGradient(w / 2, h / 2, 220, w / 2, h / 2, 580);
      vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
      vigGrad.addColorStop(1, 'rgba(10, 12, 16, 0.65)');
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, w, h);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [radioOn, kettleSteamTimer]);

  return (
    <div className="um-fixed-scene-container" style={{ position: 'fixed', inset: 0, zIndex: 900, background: '#0a0d12' }}>
      {/* TOP SUBTERRANEAN HUD */}
      <header
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 48,
          background: 'rgba(18, 21, 28, 0.95)',
          borderBottom: '2px solid #2a313d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 20px',
          zIndex: 910,
          fontFamily: 'Pixelify Sans, monospace',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#f05d4e', fontWeight: 700 }}>
            <Compass size={18} />
            <span style={{ fontSize: 14, letterSpacing: '0.05em' }}>
              DISTRITO 04 · RESIDENCIAL & MORADIAS
            </span>
          </div>
          <span style={{ color: '#4b5563' }}>|</span>
          <span style={{ fontSize: 13, color: '#EDE6DA' }}>
            Bloco Habitacional B-04 · Apto 12 (Família Carvalho)
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#50C8C2' }}>
            <Clock size={16} />
            <span>
              {formattedTime} · {periodText} (Dia {day})
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Zap size={15} />
              FÔLEGO:
            </span>
            <div
              style={{
                width: 90,
                height: 10,
                background: '#141013',
                border: '1px solid #4a5568',
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.min(100, (stamina / maxStamina) * 100)}%`,
                  height: '100%',
                  background: stamina > 30 ? '#50c8c2' : '#ef4444',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <span style={{ color: '#ede6da', fontSize: 12 }}>
              {stamina}/{maxStamina}
            </span>
          </div>

          <div style={{ color: '#E29A3C', fontWeight: 700 }}>
            CR$ {money.toLocaleString('pt-BR')}
          </div>

          <button
            type="button"
            className="um-btn"
            style={{
              padding: '4px 12px',
              fontSize: 12,
              background: '#242a36',
              borderColor: '#4a5568',
              color: '#ede6da',
            }}
            onClick={() => {
              playDoorEnter();
              onClose();
            }}
            title="Sair do apartamento e voltar à estação de metrô"
          >
            <LogOut size={14} />
            SAIR DE CASA (ESC)
          </button>
        </div>
      </header>

      {/* MAIN PROCEDURAL CANVAS VIEWPORT */}
      <div
        ref={viewportRef}
        style={{
          position: 'absolute',
          top: 48,
          bottom: 72,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          background: '#090b0e',
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            imageRendering: 'pixelated',
            boxShadow: '0 0 50px rgba(0,0,0,0.8)',
          }}
        />

        {/* INTERACTIVE CLICKABLE HOTSPOTS OVER CANVAS */}
        {/* Hotspot Bed */}
        <button
          type="button"
          onClick={() => setActiveTab('sleep')}
          style={{
            position: 'absolute',
            left: '8%',
            bottom: '22%',
            background: 'rgba(20, 24, 32, 0.75)',
            border: '1px solid #e29a3c',
            color: '#fffbeb',
            padding: '6px 12px',
            borderRadius: 3,
            cursor: 'pointer',
            fontFamily: 'Pixelify Sans, monospace',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 4px 12px rgba(0,0,0,0.6)',
          }}
        >
          <Bed size={14} color="#e29a3c" />
          <span>[E] DORMIR / CAMA</span>
        </button>

        {/* Hotspot Radio */}
        <button
          type="button"
          onClick={toggleRadio}
          style={{
            position: 'absolute',
            left: '42%',
            bottom: '44%',
            background: radioOn ? 'rgba(16, 56, 40, 0.85)' : 'rgba(20, 24, 32, 0.75)',
            border: radioOn ? '1px solid #34d399' : '1px solid #50c8c2',
            color: radioOn ? '#6ee7b7' : '#ede6da',
            padding: '6px 12px',
            borderRadius: 3,
            cursor: 'pointer',
            fontFamily: 'Pixelify Sans, monospace',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Radio size={14} color={radioOn ? '#34d399' : '#50c8c2'} />
          <span>[R] RÁDIO {radioOn ? '(LIGADO)' : '(DESLIGADO)'}</span>
        </button>

        {/* Hotspot Kitchen */}
        <button
          type="button"
          onClick={() => setActiveTab('cook')}
          style={{
            position: 'absolute',
            left: '68%',
            bottom: '44%',
            background: 'rgba(20, 24, 32, 0.75)',
            border: '1px solid #f29544',
            color: '#fffbeb',
            padding: '6px 12px',
            borderRadius: 3,
            cursor: 'pointer',
            fontFamily: 'Pixelify Sans, monospace',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Coffee size={14} color="#f29544" />
          <span>[C] PASSAR CAFÉ / FOGÃO</span>
        </button>

        {/* Hotspot Memorabilia / Blueprint */}
        <button
          type="button"
          onClick={() => setActiveTab('memories')}
          style={{
            position: 'absolute',
            left: '26%',
            top: '28%',
            background: 'rgba(20, 24, 32, 0.75)',
            border: '1px solid #94a3b8',
            color: '#e2e8f0',
            padding: '6px 12px',
            borderRadius: 3,
            cursor: 'pointer',
            fontFamily: 'Pixelify Sans, monospace',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <BookOpen size={14} color="#94a3b8" />
          <span>[M] MEMÓRIAS DO AVÔ</span>
        </button>
      </div>

      {/* BOTTOM ACTION DOCK BAR */}
      <footer
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 72,
          background: 'rgba(18, 21, 28, 0.98)',
          borderTop: '2px solid #2a313d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          zIndex: 910,
          fontFamily: 'Pixelify Sans, monospace',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className="um-btn"
            style={{
              background: activeTab === 'sleep' ? '#b97a22' : '#242a36',
              borderColor: '#e29a3c',
              color: '#fff',
              padding: '8px 16px',
            }}
            onClick={() => setActiveTab((prev) => (prev === 'sleep' ? 'none' : 'sleep'))}
          >
            <Bed size={16} />
            [E] DORMIR / DESCANSAR
          </button>

          <button
            type="button"
            className="um-btn"
            style={{
              background: activeTab === 'cook' ? '#b97a22' : '#242a36',
              borderColor: '#f29544',
              color: '#fff',
              padding: '8px 16px',
            }}
            onClick={() => setActiveTab((prev) => (prev === 'cook' ? 'none' : 'cook'))}
          >
            <Coffee size={16} />
            [C] CAFÉ & LANCHE
          </button>

          <button
            type="button"
            className="um-btn"
            style={{
              background: radioOn ? 'rgba(16, 56, 40, 0.9)' : '#242a36',
              borderColor: radioOn ? '#34d399' : '#50c8c2',
              color: '#fff',
              padding: '8px 16px',
            }}
            onClick={toggleRadio}
          >
            <Radio size={16} />
            [R] RÁDIO: {radioOn ? 'LIGADO' : 'DESLIGADO'}
          </button>

          {radioOn && (
            <button
              type="button"
              className="um-btn"
              style={{
                background: '#1e2430',
                borderColor: '#34d399',
                color: '#34d399',
                padding: '8px 12px',
                fontSize: 12,
              }}
              onClick={nextRadioStation}
            >
              MUDAR ESTAÇÃO
            </button>
          )}

          <button
            type="button"
            className="um-btn"
            style={{
              background: activeTab === 'memories' ? '#b97a22' : '#242a36',
              borderColor: '#94a3b8',
              color: '#fff',
              padding: '8px 16px',
            }}
            onClick={() => setActiveTab((prev) => (prev === 'memories' ? 'none' : 'memories'))}
          >
            <BookOpen size={16} />
            [M] DIÁRIO DO AVÔ
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)' }}>
            <div>Porta de Saída ➔ Linha 01 do Trem</div>
            <div style={{ color: '#50C8C2' }}>Retornar ao Distrito 03 (Box 07)</div>
          </div>
          <button
            type="button"
            className="um-btn um-btn-primary"
            style={{ padding: '8px 18px' }}
            onClick={() => {
              playDoorEnter();
              onClose();
            }}
          >
            <LogOut size={16} />
            PEGAR TREM DE VOLTA (D03)
          </button>
        </div>
      </footer>

      {/* POPUP MODAL PANELS FOR INTERACTIVE ACTIONS */}
      {activeTab === 'sleep' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(9, 11, 15, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 950,
          }}
        >
          <div
            style={{
              width: 440,
              background: '#1a1f29',
              border: '2px solid #e29a3c',
              borderRadius: 4,
              padding: 24,
              fontFamily: 'Pixelify Sans, monospace',
              boxShadow: '0 12px 32px rgba(0,0,0,0.9)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#e29a3c', fontSize: 18 }}>
                <Bed size={20} />
                <span>CAMA DO AVÔ CARVALHO</span>
              </div>
              <button
                type="button"
                className="um-btn"
                style={{ padding: 4 }}
                onClick={() => setActiveTab('none')}
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: 13, color: '#c5bfae', lineHeight: 1.5, marginBottom: 20 }}>
              O colchão é firme e a colcha de retalhos isola a umidade das cavernas do Distrito 04. Descanse para
              recuperar seu fôlego antes de voltar a gerenciar a oficina no Distrito 03.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button
                type="button"
                className="um-btn"
                style={{
                  padding: '12px 16px',
                  justifyContent: 'space-between',
                  background: '#242c3b',
                  borderColor: '#50c8c2',
                }}
                onClick={handleSleepShort}
              >
                <span>Descanso Rápido (1 Hora)</span>
                <span style={{ color: '#50c8c2', fontWeight: 700 }}>+25% Fôlego</span>
              </button>

              <button
                type="button"
                className="um-btn um-btn-primary"
                style={{
                  padding: '12px 16px',
                  justifyContent: 'space-between',
                }}
                onClick={handleSleepFull}
              >
                <span>Dormir até as 07:00 da Manhã</span>
                <span style={{ color: '#fffbeb', fontWeight: 700 }}>100% Fôlego & Novo Dia</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cook' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(9, 11, 15, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 950,
          }}
        >
          <div
            style={{
              width: 440,
              background: '#1a1f29',
              border: '2px solid #f29544',
              borderRadius: 4,
              padding: 24,
              fontFamily: 'Pixelify Sans, monospace',
              boxShadow: '0 12px 32px rgba(0,0,0,0.9)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f29544', fontSize: 18 }}>
                <Coffee size={20} />
                <span>FOGÃO ELÉTRICO & CHALEIRA</span>
              </div>
              <button
                type="button"
                className="um-btn"
                style={{ padding: 4 }}
                onClick={() => setActiveTab('none')}
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: 13, color: '#c5bfae', lineHeight: 1.5, marginBottom: 20 }}>
              A chaleira esmaltada ferve a água subterrânea filtrada. Uma xícara de café de cevada torrada e biscoitos de
              farinha processada do D01 ajudam a clarear as ideias.
            </p>

            <button
              type="button"
              className="um-btn um-btn-primary"
              style={{
                width: '100%',
                padding: '12px 16px',
                justifyContent: 'center',
              }}
              onClick={handleCookCoffee}
            >
              <Coffee size={16} />
              Passar Café Quente (+15% Fôlego)
            </button>
          </div>
        </div>
      )}

      {activeTab === 'memories' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(9, 11, 15, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 950,
          }}
        >
          <div
            style={{
              width: 580,
              background: '#1a1f29',
              border: '2px solid #94a3b8',
              borderRadius: 4,
              padding: 24,
              fontFamily: 'Pixelify Sans, monospace',
              boxShadow: '0 12px 32px rgba(0,0,0,0.9)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94a3b8', fontSize: 18 }}>
                <BookOpen size={20} />
                <span>ARQUIVO PESSOAL DO AVÔ CARVALHO</span>
              </div>
              <button
                type="button"
                className="um-btn"
                style={{ padding: 4 }}
                onClick={() => setActiveTab('none')}
              >
                <X size={16} />
              </button>
            </div>

            {/* Log Tabs */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
              {GRANDFATHER_LOGS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="um-btn"
                  style={{
                    flex: 1,
                    fontSize: 11,
                    padding: '6px 8px',
                    background: selectedLogIdx === idx ? '#334155' : '#1e2430',
                    borderColor: selectedLogIdx === idx ? '#50c8c2' : '#334155',
                    color: selectedLogIdx === idx ? '#50c8c2' : '#94a3b8',
                  }}
                  onClick={() => setSelectedLogIdx(idx)}
                >
                  Documento 0{idx + 1}
                </button>
              ))}
            </div>

            <div
              style={{
                background: '#12151c',
                border: '1px solid #334155',
                padding: 16,
                borderRadius: 2,
                minHeight: 140,
                marginBottom: 16,
              }}
            >
              <h4 style={{ margin: '0 0 4px 0', fontSize: 15, color: '#e29a3c' }}>
                {GRANDFATHER_LOGS[selectedLogIdx].title}
              </h4>
              <div style={{ fontSize: 11, color: '#50c8c2', marginBottom: 12 }}>
                {GRANDFATHER_LOGS[selectedLogIdx].date}
              </div>
              <p style={{ margin: 0, fontSize: 13, color: '#EDE6DA', lineHeight: 1.6 }}>
                "{GRANDFATHER_LOGS[selectedLogIdx].text}"
              </p>
            </div>

            <button
              type="button"
              className="um-btn"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setActiveTab('none')}
            >
              Fechar Arquivo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
