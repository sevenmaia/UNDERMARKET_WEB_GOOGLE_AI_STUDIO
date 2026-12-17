import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Sparkles,
  Volume2,
  X,
  FastForward,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Info,
} from 'lucide-react';
import { playDoorEnter, playErrorBuzz, playTrainPassAudio } from '../engine/sfx';
import { syncHiDpiCanvas } from '../engine/canvasCrisp';
import {
  deriveProfileFromPlayerAppearance,
  drawUnifiedCharacter,
  type UnifiedCharacterProfile,
} from '../engine/unifiedCharacter';
import { PixelDialoguePortrait } from '../components/PixelSprites';
import { PlayerHomeScene } from './PlayerHomeScene';

export interface TrainCarriageSceneProps {
  money: number;
  hour: number;
  minute: number;
  day: number;
  playerName: string;
  onClose: () => void;
  onAdvanceTime: (hours: number) => void;
  onNotify: (msg: string) => void;
  onDisembarkD04?: () => void;
}

export type TrainTravelPhase = 'station_d03' | 'in_transit' | 'station_d04';
export type TrainCarNumber = 1 | 2 | 3;

interface TrainPassenger {
  id: string;
  carNumber: TrainCarNumber;
  name: string;
  profession: string;
  archetype: string;
  coatColor: string;
  skinColor: string;
  mood: number;
  trust: number;
  loreNote: string;
  seatType: 'standing' | 'seated';
  x: number; // Base coordinate in central 1024-wide carriage frame (shifted by cxOff)
  y: number;
  w: number;
  h: number;
  presentInPhases: TrainTravelPhase[];
  initialSpeech: string;
  dialogueChoices: {
    label: string;
    reply: string;
    gainTrust?: number;
  }[];
}

const CAR_TITLES: Record<TrainCarNumber, string> = {
  1: 'VAGÃO 01 · DIANTEIRO',
  2: 'VAGÃO 02 · CENTRAL',
  3: 'VAGÃO 03 · TRASEIRO',
};

const PASSENGERS_DATA: TrainPassenger[] = [
  // =========================================================================
  // VAGÃO 02 (CENTRAL — Vagão inicial padrão com todos os passageiros clássicos)
  // =========================================================================
  {
    id: 'otavio_tecnico',
    carNumber: 2,
    name: 'Otávio',
    profession: 'Técnico de Infraestrutura Hidráulica',
    archetype: 'Trabalhador Especializado',
    coatColor: '#253244',
    skinColor: '#d9a077',
    mood: 65,
    trust: 45,
    loreNote: 'Responsável pela manutenção das bombas de recalque da rede de abastecimento de água do Distrito 03.',
    seatType: 'seated',
    x: 106,
    y: 274,
    w: 78,
    h: 202,
    presentInPhases: ['station_d03', 'in_transit'],
    initialSpeech:
      'Mal terminei um plantão de catorze horas trocando juntas de vedação e já estou a caminho do Distrito 04 para inspecionar um vazamento. A cidade inteira é mantida por fios e solda velha.',
    dialogueChoices: [
      {
        label: 'As tubulações estão aguentando a pressão?',
        reply:
          'No Distrito 03 sim, o aço é de primeira. Mas quando a água desce para os setores populares, as bombas antigas sofrem. Se eu achar tubos de cobre no seu estoque, passarei na sua loja para comprar.',
        gainTrust: 5,
      },
      {
        label: 'O que você está lendo aí?',
        reply:
          'Um manual de engenharia hidráulica pré-2030 que comprei no Sebo do D03. Sem esses diagramas antigos, metade das válvulas de Nova Liberdade já teria explodido.',
        gainTrust: 5,
      },
    ],
  },
  {
    id: 'tais_estudante',
    carNumber: 2,
    name: 'Taís',
    profession: 'Operadora da Intranet & Estudante',
    archetype: 'Juventude Conectada',
    coatColor: '#241e2e',
    skinColor: '#e5a985',
    mood: 75,
    trust: 55,
    loreNote: 'Monitora os canais de rádio e mensagens criptografadas da rede local entre os distritos 3 e 4.',
    seatType: 'seated',
    x: 194,
    y: 280,
    w: 74,
    h: 196,
    presentInPhases: ['station_d03', 'in_transit', 'station_d04'],
    initialSpeech:
      'Oi! Espera só um instante... Tô salvando os boletins de oferta do mural antes do trem entrar na área de sombra rochosa entre os setores.',
    dialogueChoices: [
      {
        label: 'Quais peças estão mais procuradas no mercado?',
        reply:
          'Solda eletrônica, transistores intactos e capacitores de cerâmica! Os reparadores de filtros de ar do Distrito 05 estão pagando o dobro por peças revisadas e limpas.',
        gainTrust: 5,
      },
      {
        label: 'O que dizem os boletins sobre o racionamento de água?',
        reply:
          'A situação no Distrito 06 tá ficando tensa. A Dessalinizadora consumiu quase 65% da energia ontem, e os níveis inferiores ficaram mais de doze horas com as torneiras secas.',
      },
      {
        label: 'A intranet subterrânea pega bem durante a viagem?',
        reply:
          'Só perto das estações. Entre os paredões de basalto dos túneis, o sinal some completamente. Mas eu prefiro assim... Dá pra ler em paz.',
      },
    ],
  },
  {
    id: 'ernesto_auditor',
    carNumber: 2,
    name: 'Ernesto',
    profession: 'Auditor de Contribuição & Cofre',
    archetype: 'Funcionário Distrital',
    coatColor: '#475569',
    skinColor: '#e2b28f',
    mood: 60,
    trust: 50,
    loreNote: 'Confere os livros de contribuição comercial entre os setores 02, 03 e 04.',
    seatType: 'standing',
    x: 280,
    y: 222,
    w: 72,
    h: 254,
    presentInPhases: ['station_d03', 'in_transit', 'station_d04'],
    initialSpeech:
      'Ah, o jovem Carvalho do Box 07. Estou levando os relatórios de balanço comercial para o escritório do Distrito 04. Espero que suas licenças estejam em dia.',
    dialogueChoices: [
      {
        label: 'Como funciona a fiscalização das lojas no D03?',
        reply:
          'Toda mercadoria na vitrine precisa corresponder às licenças emitidas pelo Conselho. Sucata e mecânica básica são livres para sua família pelo legado do seu avô, mas cuidado com contrabando.',
        gainTrust: 5,
      },
      {
        label: 'O Cofre da Cidade realmente nunca fica sem luz?',
        reply:
          'Jamais. Temos bancos de baterias blindados e geradores independentes. Mesmo que a Dessalinizadora puxe toda a rede, as Moedas da Liberdade continuam protegidas.',
      },
    ],
  },
  {
    id: 'carmem_comerciante',
    carNumber: 2,
    name: 'Dona Carmem',
    profession: 'Distribuidora das Plantações Suspensas',
    archetype: 'Comerciante Veterana',
    coatColor: '#2d4a3e',
    skinColor: '#9c5a2e',
    mood: 85,
    trust: 65,
    loreNote: 'Coordena o envio semanal de verduras frescas do Distrito 01 e peixe seco trazido de Lago Verde.',
    seatType: 'seated',
    x: 664,
    y: 278,
    w: 78,
    h: 198,
    presentInPhases: ['station_d03', 'in_transit', 'station_d04'],
    initialSpeech:
      'Boa viagem, meu jovem! O cheiro de peixe defumado da doca não me larga nem no vagão do trem. Mas é o trabalho honesto que alimenta Nova Liberdade!',
    dialogueChoices: [
      {
        label: 'Como estão as colheitas sob as luzes dos túneis?',
        reply:
          'Maravilhosas! As plantações suspensas do Distrito 01 usam os túneis refletores de luz solar da superfície. As couves e tomates saem viçosos, muito melhores do que aquelas barras de proteína de inseto.',
        gainTrust: 5,
      },
      {
        label: 'O comércio do Distrito 03 costuma comprar bastante?',
        reply:
          'As barracas da praça compram tudo o que eu trago. O povo do subsolo gosta de comer bem quando as Moedas da Liberdade estão no bolso.',
      },
    ],
  },
  {
    id: 'vicente_pioneiro',
    carNumber: 2,
    name: 'Seu Vicente',
    profession: 'Pioneiro da Mineração (Aposentado)',
    archetype: 'Morador Antigo',
    coatColor: '#2d3748',
    skinColor: '#eab68c',
    mood: 80,
    trust: 75,
    loreNote: 'Trabalhou com seu avô Carvalho na escavação do Distrito 03 após a guerra de 2040.',
    seatType: 'seated',
    x: 748,
    y: 274,
    w: 80,
    h: 202,
    presentInPhases: ['station_d03', 'in_transit', 'station_d04'],
    initialSpeech:
      'Você tem os olhos do velho Carvalho, rapaz. Quando as tuneladoras abriram essas cavernas há 70 anos, seu avô garantiu que as abóbadas do Distrito 03 não desabassem sobre nossas cabeças. O que te traz à Linha 01 hoje?',
    dialogueChoices: [
      {
        label: 'O senhor lembra de como foi a construção?',
        reply:
          'Lembro de cada metro de rocha perfurada. Não tínhamos essas lâmpadas automáticas; usávamos tochas de querosene e cabos provisórios. Seu avô dizia que Nova Liberdade seria nosso refúgio seguro contra o calor mortal da superfície. Não deixe a memória dele morrer.',
        gainTrust: 5,
      },
      {
        label: 'Como está a convivência no Distrito 04?',
        reply:
          'O Distrito 04 é bem mais tranquilo que o comércio barulhento do 03. Prédios familiares, cinemas antigos e praças arborizadas sob os dutos de luz. É um bom lugar para descansar após um longo expediente na oficina.',
      },
      {
        label: 'O senhor tem algum conselho para quem assumiu a loja?',
        reply:
          'Nunca tente enganar um coletor experiente nem venda sucata enferrujada como peça nova. Em Nova Liberdade, a reputação de um homem vale mais que dez mil Moedas da Liberdade.',
        gainTrust: 5,
      },
    ],
  },
  {
    id: 'marcos_operario',
    carNumber: 2,
    name: 'Marcos',
    profession: 'Operário da Manutenção de Tuneladoras',
    archetype: 'Mecânico Pesado',
    coatColor: '#23202b',
    skinColor: '#d9a077',
    mood: 55,
    trust: 40,
    loreNote: 'Trabalha na divisão subterrânea de blindagens e ferramentas do Distrito 07.',
    seatType: 'standing',
    x: 912,
    y: 204,
    w: 88,
    h: 272,
    presentInPhases: ['station_d03', 'in_transit', 'station_d04'],
    initialSpeech:
      'Observando as vigas do teto? O aço desse vagão é da mesma liga que usamos nas esteiras do Distrito 07. Pesado, resistente e sem frescura.',
    dialogueChoices: [
      {
        label: 'O que significa o ideograma "自由" nas suas costas?',
        reply:
          'Significa "Liberdade". Meus pais vieram dos primeiros abrigos militares durante a guerra de 2030. Foi a palavra que nos manteve vivos nas trevas.',
        gainTrust: 10,
      },
      {
        label: 'Tem muita sucata interessante saindo das tuneladoras?',
        reply:
          'De vez em quando encontramos engrenagens titânicas que os coletores pagariam uma fortuna para examinar. Mas a segurança do Distrito 07 não deixa nada sair fácil.',
      },
    ],
  },

  // =========================================================================
  // VAGÃO 01 (DIANTEIRO — Carga Leve, Vigia Ferroviário & Cabine do Condutor)
  // =========================================================================
  {
    id: 'breno_vigia',
    carNumber: 1,
    name: 'Cabo Breno',
    profession: 'Vigia Ferroviário da Linha 01',
    archetype: 'Segurança Distrital',
    coatColor: '#1f2d3d',
    skinColor: '#c98a63',
    mood: 70,
    trust: 50,
    loreNote: 'Escolta os malotes oficiais e mantém a cabine dianteira isolada durante a travessia dos túneis.',
    seatType: 'standing',
    x: 276,
    y: 218,
    w: 76,
    h: 258,
    presentInPhases: ['station_d03', 'in_transit', 'station_d04'],
    initialSpeech:
      'Circulando com calma pelo primeiro vagão, cidadão. A porta da esquerda dá direto na cabine de comando do maquinista — área restrita da Linha 01.',
    dialogueChoices: [
      {
        label: 'Por que o primeiro vagão leva tantos caixotes lacrados?',
        reply:
          'Remessas prioritárias de válvulas e filtros entre as docas e os postos médicos do Distrito 04. Aqui na frente o balanço dos trilhos é menor.',
        gainTrust: 5,
      },
      {
        label: 'Os túneis entre o D03 e o D04 são seguros?',
        reply:
          'Na linha principal sim, revisamos os sensores toda madrugada. O perigo fica nos ramais secundários desativados, onde coletores imprudentes se perdem atrás de relíquias.',
        gainTrust: 5,
      },
    ],
  },
  {
    id: 'lucia_estafeta',
    carNumber: 1,
    name: 'Lúcia',
    profession: 'Estafeta Expressa das Docas',
    archetype: 'Coletora & Mensageira',
    coatColor: '#6b3e26',
    skinColor: '#e0a37e',
    mood: 82,
    trust: 60,
    loreNote: 'Transporta encomendas urgentes e pequenos lotes de componentes raros entre oficinas dos distritos.',
    seatType: 'seated',
    x: 706,
    y: 278,
    w: 76,
    h: 198,
    presentInPhases: ['station_d03', 'in_transit', 'station_d04'],
    initialSpeech:
      'Gosto de viajar no Vagão 01 porque sobra banco para apoiar minhas bolsas de entrega! Você é o relojoeiro e técnico do Box 07, não é?',
    dialogueChoices: [
      {
        label: 'O que costuma vir nas encomendas de Lago Verde?',
        reply:
          'Além do peixe conservado no sal, os mercadores trazem rádios valvulados e lentes intactas retiradas das ruínas costeiras. Limpos e embalados, valem ouro no D03!',
        gainTrust: 5,
      },
      {
        label: 'Dá para atravessar o trem inteiro pelas portas laterais?',
        reply:
          'Dá sim! As sanfonas de borracha entre os três vagões foram reforçadas no mês passado. Só a cabine na ponta dianteira e a cauda no Vagão 03 ficam trancadas.',
      },
    ],
  },

  // =========================================================================
  // VAGÃO 03 (TRASEIRO — Engenheiros de Turno & Vigia de Cauda)
  // =========================================================================
  {
    id: 'henrique_dessal',
    carNumber: 3,
    name: 'Henrique',
    profession: 'Engenheiro de Controle da Dessalinizadora',
    archetype: 'Engenheiro Técnico',
    coatColor: '#274447',
    skinColor: '#dfb08c',
    mood: 58,
    trust: 52,
    loreNote: 'Supervisiona os bancos de capacitores de alta tensão que alimentam as membranas de osmose.',
    seatType: 'seated',
    x: 148,
    y: 274,
    w: 78,
    h: 202,
    presentInPhases: ['station_d03', 'in_transit', 'station_d04'],
    initialSpeech:
      'Vim para o último vagão tentando cochilar longe do burburinho, mas ainda escuto o zumbido dos transformadores na cabeça. A carga elétrica hoje bateu recorde.',
    dialogueChoices: [
      {
        label: 'Por que a Dessalinizadora consome tanta energia?',
        reply:
          'Bombear água salobra lá do lençol profundo e ferver os minerais exige pressão brutal. Se um único relé falha, precisamos desligar a iluminação de meio setor para compensar.',
        gainTrust: 5,
      },
      {
        label: 'Vocês descartam muitos aparelhos queimados?',
        reply:
          'Toda semana vai um lote de multímetros e fontes com solda fria para o Ferro-Velho do D03. Para quem tem estação de solda na bancada, é lucro garantido.',
        gainTrust: 5,
      },
    ],
  },
  {
    id: 'neusa_costureira',
    carNumber: 3,
    name: 'Dona Neusa',
    profession: 'Mestra Tapeceira & Costureira de Lona',
    archetype: 'Artesã Veterana',
    coatColor: '#592836',
    skinColor: '#a86438',
    mood: 88,
    trust: 70,
    loreNote: 'Confecciona mochilas reforçadas de lona industrial para coletores e moradores do Distrito 04.',
    seatType: 'seated',
    x: 736,
    y: 276,
    w: 78,
    h: 200,
    presentInPhases: ['station_d03', 'in_transit', 'station_d04'],
    initialSpeech:
      'Olha só essa sua mochila de campo, menino! Costura dupla nas alças, fivela de latão... Dá gosto ver quem cuida bem do próprio equipamento.',
    dialogueChoices: [
      {
        label: 'A senhora costura mochilas para os coletores?',
        reply:
          'Há quarenta anos! Uso lona das antigas correias transportadoras e linha encerada. Uma mochila expandida permite trazer o dobro de achados do Lixão sem rasgar no caminho.',
        gainTrust: 5,
      },
      {
        label: 'Como é morar lá no Distrito 04?',
        reply:
          'Temos varais comunitários entre os blocos, cheiro de sopa à noite e crianças correndo nas galerias. Venha visitar quando o Conselho liberar a passarela residencial!',
        gainTrust: 5,
      },
    ],
  },
];

const TRAIN_RUMORS = [
  'A Dessalinizadora de Nova Liberdade consome quase 60% de toda a energia gerada na superfície. Quando ela oscila, o Distrito 06 sente na hora.',
  'Dizem que um coletor achou uma estação de rádio pré-guerra abandonada em um túnel lacrado a leste. O Conselho já mandou guardas inspecionarem.',
  'O preço do cobre e de soldas térmicas disparou no Distrito 03 após o último lote de caravanas de Lago Verde.',
  'O Administrador Geral eleito veio das zonas de maquinário e foi quem descobriu como estabilizar as tuneladoras sem causar desabamentos.',
  'No Distrito 04, as noites de cinema exibem rolos de película restaurados que mostram como eram os mares azuis antes do derretimento polar.',
];

// ============================================================================
// PIXEL ART PRIMITIVES (2PX PIXEL GRID SNAP, THICK #141013 OUTLINES, ZERO VECTORS)
// ============================================================================
const P = 2; // 2px base pixel unit on H=576 canvas (288p native vertical pixel art resolution)
const LOGICAL_H = 576;

function snap(v: number): number {
  return Math.round(v / P) * P;
}

function pRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(snap(x), snap(y), Math.max(P, snap(w)), Math.max(P, snap(h)));
}

function pBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#141013',
  topHighlight?: string,
  bottomShadow?: string
) {
  const sx = snap(x);
  const sy = snap(y);
  const sw = Math.max(P * 2, snap(w));
  const sh = Math.max(P * 2, snap(h));
  ctx.fillStyle = outline;
  ctx.fillRect(sx, sy, sw, sh);
  if (sw > P * 2 && sh > P * 2) {
    ctx.fillStyle = fill;
    ctx.fillRect(sx + P, sy + P, sw - P * 2, sh - P * 2);
    if (topHighlight) {
      ctx.fillStyle = topHighlight;
      ctx.fillRect(sx + P, sy + P, sw - P * 2, P);
    }
    if (bottomShadow) {
      ctx.fillStyle = bottomShadow;
      ctx.fillRect(sx + P, sy + sh - P * 2, sw - P * 2, P);
    }
  }
}

function pStepLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  color: string
) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / P));
  ctx.fillStyle = color;
  const tw = Math.max(P, snap(thickness));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = snap(x0 + (x1 - x0) * t);
    const cy = snap(y0 + (y1 - y0) * t);
    ctx.fillRect(cx, cy, tw, tw);
  }
}

function pPixelCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  outline?: string
) {
  const scx = snap(cx);
  const scy = snap(cy);
  const sr = snap(r);
  for (let dy = -sr; dy <= sr; dy += P) {
    for (let dx = -sr; dx <= sr; dx += P) {
      const distSq = dx * dx + dy * dy;
      if (distSq <= sr * sr) {
        if (outline && distSq >= (sr - P) * (sr - P)) {
          ctx.fillStyle = outline;
        } else {
          ctx.fillStyle = fill;
        }
        ctx.fillRect(scx + dx, scy + dy, P, P);
      }
    }
  }
}

interface WindowRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function buildExtensionWindows(startX: number, endX: number): WindowRect[] {
  const avail = endX - startX;
  if (avail < 104) return [];

  if (avail <= 296) {
    const w = snap(Math.min(256, avail - 24));
    const x = snap(startX + (avail - w) / 2);
    return [{ x, y: 176, w, h: 164 }];
  }

  const count = Math.min(3, Math.max(2, Math.floor((avail + 24) / 224)));
  const gap = 34;
  const rawW = (avail - 24 - gap * (count - 1)) / count;
  const w = snap(Math.max(116, Math.min(248, rawW)));
  const totalUsed = w * count + gap * (count - 1);
  let curX = snap(startX + (avail - totalUsed) / 2);
  const wins: WindowRect[] = [];
  for (let i = 0; i < count; i++) {
    wins.push({ x: curX, y: 176, w, h: 164 });
    curX = snap(curX + w + gap);
  }
  return wins;
}

export const TrainCarriageScene: React.FC<TrainCarriageSceneProps> = ({
  money = 2500,
  hour = 14,
  minute = 30,
  day = 1,
  playerName = 'Davi Carvalho',
  onClose,
  onAdvanceTime,
  onNotify,
  onDisembarkD04,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logicalWidthRef = useRef<number>(1384);

  const [phase, setPhase] = useState<TrainTravelPhase>('station_d03');
  const [carNumber, setCarNumber] = useState<TrainCarNumber>(2);
  const [progress, setProgress] = useState<number>(0);
  const [selectedPassenger, setSelectedPassenger] = useState<TrainPassenger | null>(null);
  const [dialogueReply, setDialogueReply] = useState<string | null>(null);
  const [hoveredPassengerId, setHoveredPassengerId] = useState<string | null>(null);
  const [hoveredGangway, setHoveredGangway] = useState<'left' | 'right' | null>(null);
  const [rumorIndex, setRumorIndex] = useState<number>(0);
  const [showRumor, setShowRumor] = useState<boolean>(false);
  const [passengerTrust, setPassengerTrust] = useState<Record<string, number>>({});
  const [showHomeScene, setShowHomeScene] = useState<boolean>(false);

  // Smooth door & inter-car wipe refs
  const targetDoorRatioRef = useRef<number>(1);
  const currentDoorRatioRef = useRef<number>(1);
  const carTransitionAlphaRef = useRef<number>(0);
  const lastCarEntrySideRef = useRef<'center' | 'left' | 'right'>('center');

  // Sync live UI state into a ref so the 60fps render loop never restarts or stutters
  const liveStateRef = useRef({
    phase,
    carNumber,
    progress,
    selectedPassengerId: selectedPassenger?.id ?? null,
    hoveredPassengerId,
    hoveredGangway,
  });
  liveStateRef.current = {
    phase,
    carNumber,
    progress,
    selectedPassengerId: selectedPassenger?.id ?? null,
    hoveredPassengerId,
    hoveredGangway,
  };

  // Observe viewport size for 1:1 square pixel aspect across 100% of screen width
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const updateWidth = () => {
      const rect = vp.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        const rawW = (rect.width * LOGICAL_H) / rect.height;
        logicalWidthRef.current = Math.max(1040, Math.round(rawW / 4) * 4);
      }
    };

    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(vp);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    playTrainPassAudio();
  }, [phase]);

  useEffect(() => {
    if (phase !== 'in_transit') {
      targetDoorRatioRef.current = 1;
      return;
    }

    targetDoorRatioRef.current = 0;

    let p = 0;
    const interval = setInterval(() => {
      p += 2;
      setProgress(p);

      if (p >= 100) {
        clearInterval(interval);
        setPhase('station_d04');
        setProgress(100);
        targetDoorRatioRef.current = 1;
        onAdvanceTime(0.25);
        playTrainPassAudio();
        onNotify(
          'O trem atracou na plataforma da Estação Distrito 04 · Residencial (+15 min). Otávio desembarcou para seu turno.'
        );
      }
    }, 120);

    return () => clearInterval(interval);
  }, [phase, onAdvanceTime, onNotify]);

  const handleSwitchCar = (direction: 'left' | 'right') => {
    if (direction === 'left') {
      if (carNumber <= 1) {
        playErrorBuzz();
        onNotify('Cabine de condução da Linha 01 trancada — acesso restrito aos maquinistas do Conselho.');
        return;
      }
      const nextCar = (carNumber - 1) as TrainCarNumber;
      playDoorEnter();
      carTransitionAlphaRef.current = 0.92;
      lastCarEntrySideRef.current = 'right';
      setSelectedPassenger(null);
      setDialogueReply(null);
      setHoveredPassengerId(null);
      setCarNumber(nextCar);
      onNotify(`Você atravessou a porta de interligação para o ${CAR_TITLES[nextCar]}.`);
    } else {
      if (carNumber >= 3) {
        playErrorBuzz();
        onNotify('Porta de cauda bloqueada — fim da composição de 3 vagões da Linha 01.');
        return;
      }
      const nextCar = (carNumber + 1) as TrainCarNumber;
      playDoorEnter();
      carTransitionAlphaRef.current = 0.92;
      lastCarEntrySideRef.current = 'left';
      setSelectedPassenger(null);
      setDialogueReply(null);
      setHoveredPassengerId(null);
      setCarNumber(nextCar);
      onNotify(`Você atravessou a porta de interligação para o ${CAR_TITLES[nextCar]}.`);
    }
  };

  // ==========================================================================
  // MASTER FULL-VIEWPORT PIXEL ART RENDER LOOP (ZERO BLACK SIDEBARS)
  // ==========================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;
    let tunnelOffset = 0;

    // Normalized dust motes across full carriage width
    const dustMotes = Array.from({ length: 42 }, (_, idx) => ({
      xNorm: ((idx * 37 + 13) % 100) / 100,
      y: 90 + ((idx * 53) % 340),
      speedY: -4 - (idx % 5) * 1.5,
      speedX: ((idx % 3) - 1) * 3,
      phase: idx * 0.7,
    }));

    const render = () => {
      time += 0.03;

      const {
        phase: curPhase,
        carNumber: curCar,
        progress: curProgress,
        selectedPassengerId,
        hoveredPassengerId: curHoveredId,
        hoveredGangway: curHoveredGangway,
      } = liveStateRef.current;

      // Measure viewport live so resize has zero frame delay
      const vp = viewportRef.current;
      if (vp) {
        const vr = vp.getBoundingClientRect();
        if (vr.width > 40 && vr.height > 40) {
          logicalWidthRef.current = Math.max(1040, Math.round(((vr.width * LOGICAL_H) / vr.height) / 4) * 4);
        }
      }

      const W = logicalWidthRef.current;
      const H = LOGICAL_H;
      syncHiDpiCanvas(canvas, ctx, W, H, vp ?? canvas);

      const cxOff = snap((W - 1024) / 2);
      const gangwayW = W >= 1180 ? 96 : Math.max(60, snap((W - 900) / 2));
      const bellowsW = gangwayW >= 88 ? 24 : 16;

      // Smoothly slide station doors
      const targetDoor = targetDoorRatioRef.current;
      currentDoorRatioRef.current += (targetDoor - currentDoorRatioRef.current) * 0.12;
      if (Math.abs(targetDoor - currentDoorRatioRef.current) < 0.005) {
        currentDoorRatioRef.current = targetDoor;
      }
      const doorOpenRatio = currentDoorRatioRef.current;

      // Decay inter-car transition flash
      if (carTransitionAlphaRef.current > 0.01) {
        carTransitionAlphaRef.current *= 0.82;
      } else {
        carTransitionAlphaRef.current = 0;
      }

      const isMoving = curPhase === 'in_transit';
      const tunnelSpeed = isMoving ? 640 : 0;
      tunnelOffset = (tunnelOffset + tunnelSpeed * 0.016) % 1440;

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // Subtle rhythmic rail cadence shake (snapped to 2px pixel grid)
      const rawShakeY = isMoving ? Math.sin(time * 13) * 2.0 + Math.cos(time * 25) * 0.8 : 0;
      const rawShakeX = isMoving ? Math.sin(time * 8) * 1.0 : 0;
      const shakeY = snap(rawShakeY);
      const shakeX = snap(rawShakeX);
      // Coupled adjacent car oscillates slightly out of phase for authentic articulated motion
      const adjShakeY = isMoving ? snap(Math.sin(time * 12.5 + 1.8) * 2.0) : 0;

      // Base subterranean rock void
      pRect(ctx, 0, 0, W, H, '#09070E');

      const floorY = 472;

      // Main central windows + dynamic widescreen extension windows
      const winLeft: WindowRect = { x: 64 + cxOff, y: 176, w: 284, h: 164 };
      const winRight: WindowRect = { x: 676 + cxOff, y: 176, w: 284, h: 164 };

      const leftExtWindows = buildExtensionWindows(gangwayW + 10, winLeft.x - 36);
      const rightExtWindows = buildExtensionWindows(winRight.x + winRight.w + 36, W - gangwayW - 10);
      const allWindows: WindowRect[] = [...leftExtWindows, winLeft, winRight, ...rightExtWindows];

      // =======================================================================
      // LAYER 1: SUBTERRANEAN TUNNEL / STATION PLATFORM OUTSIDE WINDOWS & ENDS
      // =======================================================================
      const drawExteriorWindow = (win: WindowRect, idx: number) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(win.x, win.y, win.w, win.h);
        ctx.clip();

        // Deep tunnel backdrop
        pRect(ctx, win.x, win.y, win.w, win.h, '#131622');
        pRect(ctx, win.x, win.y, win.w, 34, '#0d1018');
        pRect(ctx, win.x, win.y + win.h - 32, win.w, 32, '#1b1722');

        if (curPhase === 'station_d03' || curPhase === 'station_d04') {
          // STATION PLATFORM VIEW (Warm amber recessed lights, tiled gallery beams, pillars)
          pRect(ctx, win.x, win.y + 34, win.w, 10, '#272333');
          pRect(ctx, win.x, win.y + 44, win.w, 4, '#141013');

          for (let lx = win.x + 18; lx < win.x + win.w - 16; lx += 76) {
            pRect(ctx, lx - 4, win.y + 24, 36, 8, '#141013');
            pRect(ctx, lx, win.y + 26, 28, 4, '#FEF3C7');
            pRect(ctx, lx - 8, win.y + 32, 44, 18, 'rgba(245, 158, 11, 0.16)');
          }

          // Mid-ground gallery horizontal catwalk & railing
          const midY = win.y + 92;
          pRect(ctx, win.x, midY, win.w, 12, '#221e2d');
          pRect(ctx, win.x, midY - 12, win.w, 2, '#3d374f');
          for (let rx = win.x + 8; rx < win.x + win.w; rx += 20) {
            pRect(ctx, rx, midY - 12, 2, 12, '#2d283b');
          }

          // Heavy station concrete pillar with yellow/black hazard stripes & stencil
          if (win.w >= 120) {
            const colOffset = idx % 2 === 1 ? Math.min(104, snap(win.w * 0.36)) : Math.min(118, snap(win.w * 0.4));
            const colX = win.x + colOffset;
            pBox(ctx, colX, win.y - 4, 58, win.h + 8, '#383346', '#141013');
            pRect(ctx, colX + 4, win.y, 12, win.h, '#474157');
            pRect(ctx, colX + 44, win.y, 10, win.h, '#262230');

            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            const colCode = curPhase === 'station_d03' ? 'NL-03' : 'NL-04';
            ctx.fillText(colCode, colX + 29, win.y + 66);

            const bandY = win.y + 84;
            pBox(ctx, colX + 2, bandY, 54, 24, '#141013', '#141013');
            for (let hx = colX + 4; hx < colX + 50; hx += 14) {
              pStepLine(ctx, hx, bandY + 18, hx + 8, bandY + 4, 4, '#E29A3C');
            }
          }

          // Station platform safety ledge at bottom
          pRect(ctx, win.x, win.y + win.h - 18, win.w, 4, '#E29A3C');
        } else {
          // IN-TRANSIT HIGH SPEED TUNNEL PARALLAX (Global X phase so pillars pass seamlessly from window to window!)
          const farSpan = 96;
          const farOff = snap((tunnelOffset * 0.35) % farSpan);
          pRect(ctx, win.x, win.y + 34, win.w, 12, '#211d2b');
          pRect(ctx, win.x, win.y + 96, win.w, 10, '#1c1826');

          const firstFar = Math.floor((win.x + farOff) / farSpan) * farSpan - farOff;
          for (let fx = firstFar - farSpan; fx < win.x + win.w + farSpan; fx += farSpan) {
            pRect(ctx, fx, win.y + 12, 14, win.h - 24, '#1a1724');
            pRect(ctx, fx + 28, win.y + 24, 32, 6, '#141013');
            pRect(ctx, fx + 30, win.y + 26, 28, 4, '#F59E0B');
            pRect(ctx, fx + 24, win.y + 30, 40, 28, 'rgba(245, 158, 11, 0.14)');
          }

          const midSpan = 160;
          const midOff = snap((tunnelOffset * 0.75) % midSpan);
          pRect(ctx, win.x, win.y + 58, win.w, 6, '#2a2436');
          pRect(ctx, win.x, win.y + 64, win.w, 2, '#141013');
          const firstMid = Math.floor((win.x + midOff) / midSpan) * midSpan - midOff;
          for (let cx = firstMid - midSpan; cx < win.x + win.w + midSpan; cx += midSpan) {
            pStepLine(ctx, cx, win.y + 42, cx + 48, win.y + 56, 2, '#0d0a14');
            pStepLine(ctx, cx + 48, win.y + 56, cx + 112, win.y + 56, 2, '#0d0a14');
            pStepLine(ctx, cx + 112, win.y + 56, cx + 160, win.y + 42, 2, '#0d0a14');
          }

          const nearSpan = 240;
          const nearOff = snap(tunnelOffset % nearSpan);
          const firstNear = Math.floor((win.x + nearOff) / nearSpan) * nearSpan - nearOff;
          for (let px = firstNear - nearSpan; px < win.x + win.w + nearSpan; px += nearSpan) {
            pBox(ctx, px, win.y - 4, 54, win.h + 8, '#353042', '#141013');
            pRect(ctx, px + 4, win.y, 10, win.h, '#453f54');
            pRect(ctx, px + 42, win.y, 8, win.h, '#231f2d');

            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('NL-07', px + 27, win.y + 64);

            const bandY = win.y + 82;
            pRect(ctx, px + 2, bandY, 50, 22, '#141013');
            for (let hx = px + 4; hx < px + 46; hx += 14) {
              pStepLine(ctx, hx, bandY + 16, hx + 8, bandY + 4, 4, '#E29A3C');
            }

            pBox(ctx, px + 18, win.y + 26, 18, 12, '#F59E0B', '#141013', '#FEF3C7');
            ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
            ctx.fillRect(px - 24, win.y + 16, 102, 48);
          }
        }

        // Glass window tint + stepped specular diagonal reflection streaks
        ctx.fillStyle = 'rgba(226, 154, 60, 0.06)';
        ctx.fillRect(win.x, win.y, win.w, win.h);
        pStepLine(ctx, win.x + 24, win.y + win.h - 12, win.x + 88, win.y + 12, 2, 'rgba(254, 243, 199, 0.14)');
        pStepLine(ctx, win.x + 38, win.y + win.h - 12, win.x + 102, win.y + 12, 2, 'rgba(254, 243, 199, 0.08)');
        if (win.w >= 190) {
          pStepLine(
            ctx,
            win.x + win.w - 96,
            win.y + win.h - 12,
            win.x + win.w - 36,
            win.y + 12,
            2,
            'rgba(80, 200, 194, 0.10)'
          );
        }

        // Inner window glass shadow
        pRect(ctx, win.x, win.y, win.w, 6, 'rgba(10, 8, 14, 0.55)');
        pRect(ctx, win.x, win.y + win.h - 4, win.w, 4, 'rgba(10, 8, 14, 0.45)');

        ctx.restore();
      };

      allWindows.forEach((w, idx) => drawExteriorWindow(w, idx));

      // Subterranean railbed & tunnel arch visible at the outer coupling gaps (0..bellowsW & W-bellowsW..W)
      pRect(ctx, 0, 26, bellowsW + 8, H - 26, '#12101a');
      pRect(ctx, W - bellowsW - 8, 26, bellowsW + 8, H - 26, '#12101a');
      // Steel rails & sleepers at very bottom under the carriage & couplers
      pRect(ctx, 0, H - 22, W, 22, '#0f0c16');
      pRect(ctx, 0, H - 18, W, 4, '#52525b');
      pRect(ctx, 0, H - 14, W, 2, '#94a3b8');

      // =======================================================================
      // LAYER 2: FULL CARRIAGE STRUCTURAL SHELL + INTER-CAR GANGWAY DOORS
      // =======================================================================
      ctx.save();
      ctx.translate(shakeX, shakeY);

      const bodyLeft = bellowsW;
      const bodyRight = W - bellowsW;
      const bodyW = bodyRight - bodyLeft;

      // --- 2A. UPPER CEILING RIBS & INDUSTRIAL BULKHEAD (Spans entire carriage!) ---
      pRect(ctx, bodyLeft, 26, bodyW, 90, '#141013');
      pRect(ctx, bodyLeft + 2, 28, bodyW - 4, 20, '#262230');
      pRect(ctx, bodyLeft + 2, 28, bodyW - 4, 4, '#353042');
      for (let rx = bodyLeft + 28; rx < bodyRight - 16; rx += 64) {
        pRect(ctx, rx, 28, 6, 20, '#1b1824');
        pRect(ctx, rx + 6, 28, 2, 20, '#383247');
      }

      // Mid-ceiling light cove fascia
      pRect(ctx, bodyLeft + 2, 48, bodyW - 4, 30, '#312b3d');
      pRect(ctx, bodyLeft + 2, 48, bodyW - 4, 4, '#463e57');
      pRect(ctx, bodyLeft + 2, 74, bodyW - 4, 4, '#141013');

      // Lower bulkhead beam above windows & doors
      pRect(ctx, bodyLeft + 2, 78, bodyW - 4, 38, '#3b3548');
      pRect(ctx, bodyLeft + 2, 78, bodyW - 4, 4, '#4e465e');
      pRect(ctx, bodyLeft + 2, 112, bodyW - 4, 4, '#141013');

      // Ventilation slots & rivets along lower bulkhead
      for (let vx = bodyLeft + 84; vx < bodyRight - 110; vx += 132) {
        if (vx > 330 + cxOff && vx < 670 + cxOff) continue;
        pBox(ctx, vx, 86, 56, 16, '#1f1b29', '#141013');
        for (let gx = vx + 6; gx < vx + 50; gx += 6) {
          pRect(ctx, gx, 90, 2, 8, '#352f42');
        }
      }

      // --- 2B. RECESSED INDUSTRIAL AMBER CEILING LAMPS (Central + Extension Bays) ---
      const lampPositions: number[] = [
        ...leftExtWindows.map((w) => snap(w.x + w.w / 2)),
        154 + cxOff,
        512 + cxOff,
        870 + cxOff,
        ...rightExtWindows.map((w) => snap(w.x + w.w / 2)),
      ];
      const lampPulse = Math.sin(time * 3.5) * 0.02 + 0.16;
      for (const lx of lampPositions) {
        pBox(ctx, lx - 84, 48, 168, 24, '#543c2e', '#141013', '#78553a', '#2b1e16');
        pBox(ctx, lx - 74, 52, 148, 16, '#F59E0B', '#141013', '#FEF3C7', '#D97706');
        pRect(ctx, lx - 66, 56, 132, 8, '#FEF3C7');
      }

      // Compact warm vestibule ceiling sconces right above both gangway doors
      const gangwaySconces = [snap(bellowsW + (gangwayW - bellowsW) / 2), snap(W - gangwayW + (gangwayW - bellowsW) / 2)];
      for (const sx of gangwaySconces) {
        pBox(ctx, sx - 24, 50, 48, 20, '#4a362a', '#141013', '#6e503b');
        pBox(ctx, sx - 18, 54, 36, 12, '#F59E0B', '#141013', '#FEF3C7');
      }

      // --- 2C. SEAMLESS WALL BANDS, PILASTERS & CHAMFERED WINDOW FRAMES ---
      const interiorLeft = gangwayW;
      const interiorRight = W - gangwayW;

      // Upper & lower continuous wall bands across all window bays
      for (const win of allWindows) {
        pBox(ctx, win.x - 2, 114, win.w + 4, win.y - 114, '#332e40', '#141013', '#453e54');
        pBox(ctx, win.x - 2, win.y + win.h, win.w + 4, floorY - (win.y + win.h), '#2d2838', '#141013', '#3d374c');
      }

      // Solid structural wall pilasters filling every interval outside windows & center doors
      const doorPortalX = 416 + cxOff;
      const doorPortalY = 158;
      const doorPortalW = 192;
      const doorPortalH = floorY - doorPortalY;

      const cutouts = [
        ...leftExtWindows.map((w) => ({ start: w.x, end: w.x + w.w })),
        { start: winLeft.x, end: winLeft.x + winLeft.w },
        { start: doorPortalX, end: doorPortalX + doorPortalW },
        { start: winRight.x, end: winRight.x + winRight.w },
        ...rightExtWindows.map((w) => ({ start: w.x, end: w.x + w.w })),
      ].sort((a, b) => a.start - b.start);

      let cursorX = interiorLeft;
      for (const cut of cutouts) {
        if (cut.start > cursorX) {
          const pw = cut.start - cursorX;
          const isDoorPillar = Math.abs(cut.start - doorPortalX) < 4;
          pBox(
            ctx,
            cursorX - 2,
            114,
            pw + 4,
            floorY - 114,
            isDoorPillar ? '#453e52' : '#3a3446',
            '#141013',
            isDoorPillar ? '#585068' : '#4a4359'
          );

          // If this is a wide non-door wall bay (narrow screen without ext window), add framed technical plaque
          if (!isDoorPillar && pw >= 44 && pw < 108) {
            const px = snap(cursorX + pw / 2 - 16);
            pBox(ctx, px, 198, 32, 46, '#231f2e', '#141013', '#3d364f');
            pRect(ctx, px + 6, 206, 20, 4, '#50C8C2');
            pRect(ctx, px + 6, 214, 16, 2, '#94a3b8');
            pRect(ctx, px + 6, 220, 20, 2, '#94a3b8');
            pRect(ctx, px + 6, 228, 14, 8, '#E29A3C');
          }
        }
        cursorX = cut.end;
      }
      if (interiorRight > cursorX) {
        const pw = interiorRight - cursorX;
        pBox(ctx, cursorX - 2, 114, pw + 4, floorY - 114, '#3a3446', '#141013', '#4a4359');
        if (pw >= 44 && pw < 108) {
          const px = snap(cursorX + pw / 2 - 16);
          pBox(ctx, px, 198, 32, 46, '#231f2e', '#141013', '#3d364f');
          pRect(ctx, px + 6, 206, 20, 4, '#E29A3C');
          pRect(ctx, px + 6, 214, 18, 2, '#94a3b8');
          pRect(ctx, px + 6, 220, 14, 2, '#94a3b8');
          pRect(ctx, px + 6, 228, 16, 8, '#50C8C2');
        }
      }

      // Explicitly reinforce Center-Right Door Pillar so its bevel matches Center-Left
      pBox(ctx, 608 + cxOff, 114, 70, floorY - 114, '#453e52', '#141013', '#585068');
      // Wall band above center doors
      pBox(ctx, doorPortalX - 4, 114, doorPortalW + 8, doorPortalY - 114, '#3b3548', '#141013', '#4e465e');

      // Chamfered steel window frames with rivets
      const drawWindowFrame = (win: WindowRect) => {
        pRect(ctx, win.x - 8, win.y - 8, win.w + 16, 8, '#141013');
        pRect(ctx, win.x - 8, win.y + win.h, win.w + 16, 10, '#141013');
        pRect(ctx, win.x - 8, win.y - 8, 8, win.h + 18, '#141013');
        pRect(ctx, win.x + win.w, win.y - 8, 8, win.h + 18, '#141013');

        pRect(ctx, win.x - 6, win.y - 6, win.w + 12, 4, '#474056');
        pRect(ctx, win.x - 6, win.y + win.h + 2, win.w + 12, 6, '#524a63');
        pRect(ctx, win.x - 6, win.y - 6, 4, win.h + 8, '#3b3548');
        pRect(ctx, win.x + win.w + 2, win.y - 6, 4, win.h + 8, '#3b3548');

        for (let rx = win.x + 8; rx < win.x + win.w - 4; rx += 36) {
          pRect(ctx, rx, win.y - 6, 2, 2, '#141013');
          pRect(ctx, rx, win.y + win.h + 4, 2, 2, '#141013');
        }
      };
      allWindows.forEach(drawWindowFrame);

      // Overhead steel luggage racks with pixel-art crates & packs above extension windows
      const drawOverheadLuggageRack = (win: WindowRect, seed: number) => {
        const rx = win.x + 6;
        const rw = win.w - 12;
        if (rw < 84) return;
        const ry = 132;
        // Steel brackets & mesh bar
        pBox(ctx, rx, ry, rw, 8, '#524b63', '#141013', '#716887');
        pRect(ctx, rx + 8, ry - 12, 4, 12, '#3b3548');
        pRect(ctx, rx + rw - 12, ry - 12, 4, 12, '#3b3548');
        // Salvaged parcel / toolbox resting on rack
        pBox(ctx, rx + 14, ry - 18, 42, 18, seed % 2 === 0 ? '#6e5036' : '#3d4f48', '#141013', '#8c6849');
        pRect(ctx, rx + 26, ry - 18, 6, 18, '#E29A3C'); // hazard strap
        if (rw >= 148) {
          pBox(ctx, rx + rw - 64, ry - 16, 46, 16, '#47362b', '#141013', '#614b3c');
          pRect(ctx, rx + rw - 46, ry - 12, 10, 6, '#94a3b8');
        }
      };
      leftExtWindows.forEach((w, i) => drawOverheadLuggageRack(w, i));
      rightExtWindows.forEach((w, i) => drawOverheadLuggageRack(w, i + 1));

      // --- 2D. SUBTERRANEAN METRO LINE MAP BOX (Above Left Main Window) ---
      const mapBoxX = 180 + cxOff;
      const mapBoxY = 122;
      const mapBoxW = 126;
      const mapBoxH = 44;
      pBox(ctx, mapBoxX - 4, mapBoxY - 4, mapBoxW + 8, mapBoxH + 8, '#3f384d', '#141013', '#585069', '#252030');
      pBox(ctx, mapBoxX, mapBoxY, mapBoxW, mapBoxH, '#161924', '#141013');
      pStepLine(ctx, mapBoxX + 10, mapBoxY + 28, mapBoxX + 34, mapBoxY + 14, 2, '#7CC447');
      pStepLine(ctx, mapBoxX + 34, mapBoxY + 14, mapBoxX + 64, mapBoxY + 14, 2, '#7CC447');
      pStepLine(ctx, mapBoxX + 34, mapBoxY + 14, mapBoxX + 52, mapBoxY + 28, 2, '#E29A3C');
      pStepLine(ctx, mapBoxX + 52, mapBoxY + 28, mapBoxX + 90, mapBoxY + 20, 2, '#DC2626');
      pRect(ctx, mapBoxX + 10, mapBoxY + 26, 4, 4, '#FEF3C7');
      pRect(ctx, mapBoxX + 32, mapBoxY + 12, 4, 4, '#FEF3C7');
      pRect(ctx, mapBoxX + 50, mapBoxY + 26, 4, 4, '#50C8C2');
      pRect(ctx, mapBoxX + 88, mapBoxY + 18, 4, 4, '#FEF3C7');
      pBox(ctx, mapBoxX + mapBoxW - 26, mapBoxY + 8, 20, 26, '#2a2436', '#141013');
      ctx.fillStyle = '#E8D7B6';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('M', mapBoxX + mapBoxW - 16, mapBoxY + 26);

      // --- 2E. CENTER SLIDING DOUBLE DOORS, CAR NUMBER STENCIL, POSTER & INTERCOM ---
      ctx.fillStyle = '#1e1a28';
      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`0${curCar}`, 392 + cxOff, 198);

      // Door recess cavity
      pBox(ctx, doorPortalX - 6, doorPortalY - 6, doorPortalW + 12, doorPortalH + 6, '#141013', '#141013');
      pRect(ctx, doorPortalX, doorPortalY, doorPortalW, doorPortalH, '#120f1a');

      // Exterior view through open doors when at station
      if (doorOpenRatio > 0.02) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(doorPortalX, doorPortalY, doorPortalW, doorPortalH);
        ctx.clip();
        pRect(ctx, doorPortalX, doorPortalY, doorPortalW, doorPortalH, '#191522');
        pRect(ctx, doorPortalX, doorPortalY + 36, doorPortalW, 8, '#2b2438');
        pBox(ctx, doorPortalX + 46, doorPortalY + 18, 100, 10, '#F59E0B', '#141013', '#FEF3C7');
        pRect(ctx, doorPortalX, doorPortalY + doorPortalH - 36, doorPortalW, 36, '#2f293d');
        pRect(ctx, doorPortalX, doorPortalY + doorPortalH - 32, doorPortalW, 4, '#E29A3C');
        ctx.restore();
      }

      // Sliding Left & Right Door Leaves
      ctx.save();
      ctx.beginPath();
      ctx.rect(doorPortalX, doorPortalY, doorPortalW, doorPortalH);
      ctx.clip();

      const leafW = doorPortalW / 2 - 2;
      const slidePx = snap(leafW * 0.84 * doorOpenRatio);

      const drawDoorLeaf = (lx: number) => {
        pBox(ctx, lx, doorPortalY, leafW, doorPortalH, '#474157', '#141013', '#5c546e', '#2d2838');
        pBox(ctx, lx + 8, doorPortalY + 10, leafW - 16, doorPortalH - 52, '#3a3448', '#141013');
        const winX = lx + 20;
        const winW = leafW - 40;
        const winY = doorPortalY + 22;
        const winH = 164;
        pBox(ctx, winX, winY, winW, winH, '#1a1826', '#141013', '#2d283b');
        pRect(ctx, winX + 4, winY + 42, winW - 8, 8, '#E29A3C');
        pRect(ctx, winX + 4, winY + 108, winW - 8, 6, '#784421');
        pStepLine(ctx, winX + 8, winY + winH - 16, winX + winW - 8, winY + 24, 2, 'rgba(254, 243, 199, 0.16)');

        const kickY = doorPortalY + doorPortalH - 34;
        pBox(ctx, lx + 4, kickY, leafW - 8, 28, '#2b2638', '#141013');
        for (let sx = lx + 6; sx < lx + leafW - 12; sx += 16) {
          pStepLine(ctx, sx, kickY + 22, sx + 10, kickY + 6, 4, '#E29A3C');
        }
      };

      drawDoorLeaf(doorPortalX - slidePx);
      drawDoorLeaf(doorPortalX + leafW + 4 + slidePx);

      if (doorOpenRatio < 0.1) {
        pRect(ctx, doorPortalX + leafW - 2, doorPortalY, 8, doorPortalH, '#141013');
        pRect(ctx, doorPortalX + leafW, doorPortalY, 4, doorPortalH, '#262130');
      }
      ctx.restore();

      // --- 2F. DESTINATION LED MATRIX SIGN (Above Center Doors) ---
      const signX = 360 + cxOff;
      const signY = 98;
      const signW = 304;
      const signH = 52;
      pBox(ctx, signX, signY, signW, signH, '#4b4459', '#141013', '#645c75', '#2b2638');
      pBox(ctx, signX + 8, signY + 8, signW - 16, signH - 16, '#141820', '#141013');
      pRect(ctx, signX + 4, signY + 4, 2, 2, '#141013');
      pRect(ctx, signX + signW - 6, signY + 4, 2, 2, '#141013');
      pRect(ctx, signX + 4, signY + signH - 6, 2, 2, '#141013');
      pRect(ctx, signX + signW - 6, signY + signH - 6, 2, 2, '#141013');

      const iconX = signX + 18;
      const iconY = signY + 14;
      pBox(ctx, iconX, iconY, 22, 22, '#E29A3C', '#141013', '#FEF3C7');
      pRect(ctx, iconX + 4, iconY + 4, 14, 6, '#141820');
      pRect(ctx, iconX + 4, iconY + 14, 4, 4, '#FEF3C7');
      pRect(ctx, iconX + 14, iconY + 14, 4, 4, '#FEF3C7');

      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      if (curPhase === 'station_d03') {
        ctx.fillStyle = '#E8D7B6';
        ctx.fillText('PRÓXIMA:', iconX + 30, signY + 29);
        ctx.fillStyle = '#7CC447';
        ctx.fillText('DISTRITO 04   >>', iconX + 96, signY + 29);
      } else if (curPhase === 'in_transit') {
        ctx.fillStyle = '#E29A3C';
        ctx.fillText('TÚNEL D03➔D04:', iconX + 30, signY + 29);
        ctx.fillStyle = '#7CC447';
        ctx.fillText(`${Math.round(curProgress)}% >>`, iconX + 146, signY + 29);
      } else {
        ctx.fillStyle = '#50C8C2';
        ctx.fillText('ESTAÇÃO:', iconX + 30, signY + 29);
        ctx.fillStyle = '#FEF3C7';
        ctx.fillText('DISTRITO 04 [OK]', iconX + 96, signY + 29);
      }

      // --- 2G. "NOVA LIBERDADE" PROPAGANDA POSTER ON RIGHT PILLAR ---
      const postX = 618 + cxOff;
      const postY = 186;
      const postW = 46;
      const postH = 74;
      pBox(ctx, postX, postY, postW, postH, '#d97724', '#141013', '#f59e0b', '#8f4a1e');
      pRect(ctx, postX + 4, postY + 4, postW - 8, 22, '#991b1b');
      pStepLine(ctx, postX + 4, postY + 26, postX + postW - 6, postY + 10, 6, '#e29a3c');
      pRect(ctx, postX + 18, postY + 20, 10, 26, '#141013');
      pRect(ctx, postX + 22, postY + 14, 4, 6, '#141013');
      pRect(ctx, postX + 10, postY + 28, 8, 18, '#141013');
      pRect(ctx, postX + 28, postY + 26, 8, 20, '#141013');
      pRect(ctx, postX + 6, postY + 46, postW - 12, 22, '#1c1624');
      ctx.fillStyle = '#E8D7B6';
      ctx.font = 'bold 7.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NOVA', postX + postW / 2, postY + 55, postW - 10);
      ctx.fillText('LIBERDADE', postX + postW / 2, postY + 63, postW - 10);

      pStepLine(ctx, 622 + cxOff, 396, 646 + cxOff, 388, 2, '#585068');
      pStepLine(ctx, 626 + cxOff, 404, 650 + cxOff, 396, 2, '#585068');

      // --- 2H. ERGONOMIC METALLIC PASSENGER BENCHES (Main + Extension Bays) ---
      const drawBench = (bx: number, bw: number) => {
        const backY = 348;
        const seatY = 396;
        pBox(ctx, bx, backY, bw, 48, '#322d40', '#141013', '#463f57', '#211d2b');
        const seatCount = Math.max(2, Math.round(bw / 86));
        const step = Math.floor(bw / seatCount);
        for (let i = 1; i < seatCount; i++) {
          const dx = snap(bx + i * step);
          pRect(ctx, dx, backY + 4, 4, 40, '#211d2b');
          pRect(ctx, dx + 4, backY + 4, 2, 40, '#463f57');
        }
        pBox(ctx, bx - 4, seatY, bw + 8, 22, '#474157', '#141013', '#645c78', '#2a2536');
        pBox(ctx, bx - 8, backY + 18, 10, 44, '#524b63', '#141013', '#716887');
        pBox(ctx, bx + bw - 2, backY + 18, 10, 44, '#524b63', '#141013', '#716887');
        pBox(ctx, bx + 4, seatY + 22, bw - 8, floorY - (seatY + 22), '#171420', '#141013');
        for (let hx = bx + 20; hx < bx + bw - 30; hx += 56) {
          pBox(ctx, hx, seatY + 30, 36, 16, '#231e2e', '#141013');
          pRect(ctx, hx + 4, seatY + 36, 28, 4, '#5c3422');
        }
      };

      for (const win of allWindows) {
        drawBench(win.x - 4, win.w + 8);
      }

      // --- 2I. TEXTURED INDUSTRIAL CARRIAGE FLOOR & UNDERCARRIAGE BOGIES ---
      pBox(ctx, bodyLeft, floorY, bodyW, H - floorY - 18, '#231f2e', '#141013', '#3b354a', '#141013');
      pRect(ctx, bodyLeft + 4, floorY + 6, bodyW - 8, 4, '#16131f');
      for (const lx of lampPositions) {
        pRect(ctx, lx - 72, floorY + 2, 144, 4, 'rgba(245, 158, 11, 0.22)');
        pRect(ctx, lx - 90, floorY + 14, 180, 12, 'rgba(245, 158, 11, 0.08)');
      }
      for (let fy = floorY + 18; fy < H - 28; fy += 10) {
        pRect(ctx, bodyLeft + 4, fy, bodyW - 8, 2, '#1b1724');
        pRect(ctx, bodyLeft + 4, fy + 2, bodyW - 8, 2, '#2c2738');
      }
      // Heavy steel undercarriage chassis skirt & wheel bogies along bottom edge
      pBox(ctx, bodyLeft + 8, H - 24, bodyW - 16, 10, '#1a1724', '#141013', '#2d283d');

      // --- 2J. CONTINUOUS COPPER-ORANGE OVERHEAD GRAB RAILS, STRAPS & STANCHION POLES ---
      const railY = 148;
      const leftRailStart = interiorLeft + 10;
      const leftRailEnd = 360 + cxOff;
      const rightRailStart = 664 + cxOff;
      const rightRailEnd = interiorRight - 10;

      pBox(ctx, leftRailStart, railY, leftRailEnd - leftRailStart, 8, '#D97706', '#141013', '#FEF3C7', '#92400E');
      pBox(ctx, rightRailStart, railY, rightRailEnd - rightRailStart, 8, '#D97706', '#141013', '#FEF3C7', '#92400E');

      // Preserve exact central strap coordinates (+cxOff) for NPC hands, plus extended straps along widescreen bays
      const strapXs: number[] = [
        78 + cxOff,
        156 + cxOff,
        232 + cxOff,
        308 + cxOff,
        712 + cxOff,
        788 + cxOff,
        864 + cxOff,
        948 + cxOff,
      ];
      for (let sx = 78 + cxOff - 78; sx >= leftRailStart + 28; sx -= 78) {
        strapXs.push(snap(sx));
      }
      for (let sx = 948 + cxOff + 78; sx <= rightRailEnd - 28; sx += 78) {
        strapXs.push(snap(sx));
      }

      const strapSway = isMoving ? snap(Math.sin(time * 9) * 2) : 0;
      for (const sx of strapXs) {
        const onLeftRail = sx >= leftRailStart + 16 && sx <= leftRailEnd - 12;
        const onRightRail = sx >= rightRailStart + 12 && sx <= rightRailEnd - 16;
        if (!onLeftRail && !onRightRail) continue;
        pBox(ctx, sx - 4, railY - 2, 10, 12, '#94a3b8', '#141013');
        pBox(ctx, sx - 2 + strapSway, railY + 8, 6, 18, '#5c3a21', '#141013');
        pBox(ctx, sx - 8 + strapSway, railY + 24, 18, 14, '#64748b', '#141013', '#cbd5e1');
        pRect(ctx, sx - 4 + strapSway, railY + 28, 10, 6, '#1c1926');
      }

      // Vertical brushed-steel stanchion poles flanking center doors & both gangway vestibules
      const polePositions: number[] = [
        interiorLeft + 6,
        354 + cxOff,
        600 + cxOff,
        interiorRight - 16,
      ];
      for (const px of polePositions) {
        pBox(ctx, px, 114, 10, floorY - 114, '#94a3b8', '#141013');
        pRect(ctx, px + 2, 116, 2, floorY - 118, '#e2e8f0');
        pRect(ctx, px + 6, 116, 2, floorY - 118, '#475569');
      }
      // Red emergency intercom box on center-right pole
      pBox(ctx, 594 + cxOff, 324, 22, 26, '#DC2626', '#141013', '#FCA5A5', '#7F1D1D');
      pRect(ctx, 602 + cxOff, 332, 6, 6, '#FEF3C7');

      // --- 2K. LEFT & RIGHT INTER-CAR GANGWAY VESTIBULES ("PORTAS DE TROCA DE VAGÃO") ---
      const drawInterCarGangway = (side: 'left' | 'right') => {
        const isLeft = side === 'left';
        const hasAdjacentCar = isLeft ? curCar > 1 : curCar < 3;
        const targetCarNum = isLeft ? curCar - 1 : curCar + 1;
        const isHovered = curHoveredGangway === side;

        // 1. OUTER COUPLING / ACCORDION RUBBER BELLOWS ("SANFONA") OR LOCOMOTIVE END
        if (hasAdjacentCar) {
          // Coupled next carriage nose edge peeking at the extreme border (0..6 or W-6..W)
          const noseX = isLeft ? -2 : W - 6;
          pBox(ctx, noseX, 30 + adjShakeY, 8, floorY - 24, '#353042', '#141013', '#4e465e');
          pRect(ctx, isLeft ? 0 : W - 6, 168 + adjShakeY, 6, 6, '#E29A3C');

          // Corrugated dark-rubber accordion bellows ("sanfona de interligação")
          const belX = isLeft ? 6 : W - bellowsW;
          const belW = bellowsW - 6;
          const belTop = 40;
          const belBot = floorY + 4;
          pBox(ctx, belX, belTop, belW, belBot - belTop, '#181422', '#141013');

          // Vertical pleated accordion folds & sawtooth top/bottom ridges
          for (let fx = belX + 2; fx < belX + belW - 2; fx += 6) {
            const ribOff = snap((adjShakeY * (isLeft ? fx - belX : belX + belW - fx)) / Math.max(8, belW));
            pRect(ctx, fx, belTop + 2 + ribOff, 2, belBot - belTop - 4, '#2d263d');
            pRect(ctx, fx + 2, belTop + 4 + ribOff, 2, belBot - belTop - 8, '#110e18');
            // Sawtooth bellows crest at top
            pRect(ctx, fx, belTop - 2 + ribOff, 4, 4, '#262033');
          }
          // Horizontal tension reinforcement bands across accordion rubber
          for (const ry of [124, 218, 312, 404]) {
            pRect(ctx, belX + 2, ry, belW - 4, 4, '#141013');
            pRect(ctx, belX + 2, ry + 2, belW - 4, 2, '#3a324d');
          }

          // Heavy mechanical steel coupler & hydraulic buffer below floor
          const coupX = isLeft ? 0 : W - bellowsW - 4;
          pBox(ctx, coupX, floorY + 8, bellowsW + 6, 18, '#475569', '#141013', '#94a3b8', '#1e293b');
          pBox(ctx, isLeft ? 8 : W - 16, floorY + 4, 8, 24, '#E29A3C', '#141013', '#FEF3C7');
        } else if (isLeft) {
          // Front of Vagão 01: Heavy armored locomotive nose + warm headlight beam cutting into tunnel
          pBox(ctx, 4, 42, bellowsW - 2, floorY - 36, '#2d283b', '#141013', '#474059');
          pBox(ctx, 0, 318, 12, 34, '#FEF3C7', '#141013');
          ctx.fillStyle = 'rgba(254, 243, 199, 0.25)';
          ctx.fillRect(0, 292, 24, 86);
        } else {
          // Rear of Vagão 03: Tail buffer + glowing red tail marker lamp
          pBox(ctx, W - bellowsW - 2, 42, bellowsW - 2, floorY - 36, '#2d283b', '#141013', '#474059');
          pBox(ctx, W - 12, 322, 12, 28, '#DC2626', '#141013', '#FCA5A5');
          ctx.fillStyle = 'rgba(220, 38, 38, 0.26)';
          ctx.fillRect(W - 24, 304, 24, 64);
        }

        // 2. END BULKHEAD WALL PARTITION
        const bulkX = isLeft ? bellowsW : W - gangwayW;
        const bulkW = gangwayW - bellowsW; // typically 72px
        pBox(ctx, bulkX, 78, bulkW + 2, floorY - 78, '#383247', '#141013', '#4e465e', '#241f30');

        // Structural rivets along bulkhead seam
        const seamX = isLeft ? bulkX + bulkW - 6 : bulkX + 4;
        for (let ry = 122; ry < floorY - 12; ry += 32) {
          pRect(ctx, seamX, ry, 2, 2, '#141013');
          pRect(ctx, seamX, ry + 2, 2, 2, '#585068');
        }

        // 3. OVERHEAD ILLUMINATED CAR-TRANSFER SIGN ("◄ VAG 01" / "VAG 03 ►")
        const badgeW = Math.min(64, bulkW - 6);
        const badgeX = snap(bulkX + (bulkW - badgeW) / 2);
        const badgeY = 118;
        pBox(ctx, badgeX, badgeY, badgeW, 26, '#4b4459', '#141013', '#645c75');
        pBox(ctx, badgeX + 4, badgeY + 4, badgeW - 8, 18, '#141820', '#141013');

        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        if (hasAdjacentCar) {
          ctx.fillStyle = isHovered ? '#FEF3C7' : '#50C8C2';
          const label = isLeft ? `◄ VAG 0${targetCarNum}` : `VAG 0${targetCarNum} ►`;
          ctx.fillText(label, badgeX + badgeW / 2, badgeY + 16, badgeW - 6);
        } else {
          ctx.fillStyle = '#E29A3C';
          ctx.fillText(isLeft ? 'CABINE' : 'CAUDA', badgeX + badgeW / 2, badgeY + 16, badgeW - 6);
        }

        // 4. HEAVY SLIDING INTER-CAR GANGWAY DOOR ("PORTA DE TROCA DE VAGÃO")
        const doorW = Math.min(46, bulkW - 22);
        const doorX = isLeft ? bulkX + 4 : bulkX + bulkW - doorW - 4;
        const doorY = 154;
        const doorH = floorY - doorY;

        // Recessed dark steel doorframe
        pBox(ctx, doorX - 2, doorY - 2, doorW + 4, doorH + 2, '#141013', '#141013');
        // Brushed metallic sliding door leaf
        pBox(
          ctx,
          doorX,
          doorY,
          doorW,
          doorH,
          isHovered && hasAdjacentCar ? '#524b66' : '#474157',
          '#141013',
          '#645c78',
          '#2b2638'
        );
        pBox(ctx, doorX + 4, doorY + 8, doorW - 8, doorH - 44, '#3a3448', '#141013');

        // Vertical wire-reinforced porthole window peeking into the NEXT lit carriage!
        const pWinW = Math.max(16, doorW - 20);
        const pWinX = snap(doorX + (doorW - pWinW) / 2);
        const pWinY = doorY + 20;
        const pWinH = 136;
        pBox(ctx, pWinX, pWinY, pWinW, pWinH, '#161320', '#141013', '#2d283b');

        ctx.save();
        ctx.beginPath();
        ctx.rect(pWinX + 2, pWinY + 2, pWinW - 4, pWinH - 4);
        ctx.clip();

        if (hasAdjacentCar) {
          // Warm interior glimpse of the next carriage across the accordion gangway!
          pRect(ctx, pWinX, pWinY, pWinW, pWinH, '#241e30');
          // Next car's glowing ceiling tungsten lamp
          pBox(ctx, pWinX + 2, pWinY + 10 + adjShakeY, pWinW - 4, 8, '#F59E0B', '#141013', '#FEF3C7');
          pRect(ctx, pWinX, pWinY + 18 + adjShakeY, pWinW, 38, 'rgba(245, 158, 11, 0.22)');
          // Next car's copper grab rail & vertical pole
          pRect(ctx, pWinX, pWinY + 34 + adjShakeY, pWinW, 4, '#D97706');
          pRect(ctx, pWinX + snap(pWinW * 0.6), pWinY + 18 + adjShakeY, 4, pWinH, '#64748b');
          // Subtle distant commuter silhouette swaying in next car
          pBox(ctx, pWinX + 4, pWinY + 64 + adjShakeY, 12, 68, '#181422', '#141013');
          pBox(ctx, pWinX + 6, pWinY + 50 + adjShakeY, 8, 14, '#2a2236', '#141013');
        } else if (isLeft) {
          // Driver's cab instrument console glow
          pRect(ctx, pWinX, pWinY, pWinW, pWinH, '#121822');
          pRect(ctx, pWinX + 4, pWinY + 78, pWinW - 8, 6, '#50C8C2');
          pRect(ctx, pWinX + 6, pWinY + 90, 6, 4, '#7CC447');
          pRect(ctx, pWinX + 14, pWinY + 90, 6, 4, '#F59E0B');
        } else {
          // Rear tail window looking out into the dark receding tunnel
          pRect(ctx, pWinX, pWinY, pWinW, pWinH, '#0f0c18');
          pRect(ctx, pWinX + 4, pWinY + 32, pWinW - 8, 4, '#DC2626');
          if (isMoving) {
            const streakY = pWinY + 56 + snap((time * 24) % 40);
            pRect(ctx, pWinX + 6, streakY, pWinW - 12, 2, '#E29A3C');
          }
        }
        // Specular glass reflection streak on porthole
        pStepLine(ctx, pWinX + 4, pWinY + pWinH - 14, pWinX + pWinW - 4, pWinY + 18, 2, 'rgba(254, 243, 199, 0.2)');
        ctx.restore();

        // Brass/steel vertical latch handle & lock indicator LED
        const handleX = isLeft ? doorX + doorW - 10 : doorX + 4;
        pBox(ctx, handleX, doorY + 168, 6, 38, '#E29A3C', '#141013', '#FEF3C7', '#92400E');
        pBox(
          ctx,
          handleX - 2,
          doorY + 154,
          10,
          10,
          hasAdjacentCar ? '#7CC447' : '#DC2626',
          '#141013',
          hasAdjacentCar ? '#ECFCCB' : '#FCA5A5'
        );

        // Lower hazard chevron kickplate on gangway door
        const kickY = floorY - 32;
        pBox(ctx, doorX + 4, kickY, doorW - 8, 26, '#262130', '#141013');
        for (let sx = doorX + 6; sx < doorX + doorW - 10; sx += 12) {
          pStepLine(ctx, sx, kickY + 20, sx + 8, kickY + 6, 4, '#E29A3C');
        }

        // Steel anti-slip threshold plate
        pBox(ctx, doorX - 2, floorY - 4, doorW + 4, 6, '#94a3b8', '#141013', '#e2e8f0');

        // 5. INNER BULKHEAD JAMB SAFETY GEAR (Fire Extinguisher on Left, Emergency Brake on Right)
        if (bulkW >= 62) {
          const jambX = isLeft ? doorX + doorW + 4 : bulkX + 4;
          if (isLeft) {
            // Wall-mounted Red Fire Extinguisher
            pBox(ctx, jambX + 2, 286, 14, 8, '#64748b', '#141013'); // valve & gauge
            pRect(ctx, jambX + 6, 288, 4, 4, '#FEF3C7');
            pBox(ctx, jambX, 294, 16, 46, '#DC2626', '#141013', '#FCA5A5', '#7F1D1D');
            pRect(ctx, jambX + 4, 308, 8, 12, '#FEF3C7'); // instruction label
            pRect(ctx, jambX - 2, 314, 20, 4, '#141013'); // steel strap
          } else {
            // Emergency Brake Lever Box
            pBox(ctx, jambX, 284, 16, 52, '#241f30', '#141013', '#474059');
            pBox(ctx, jambX + 4, 292, 8, 22, '#DC2626', '#141013', '#FCA5A5');
            pRect(ctx, jambX + 2, 322, 12, 6, '#E29A3C');
          }
        }

        // 6. HOVER BRACKETS & FLOATING PIXEL PROMPT FOR INTER-CAR TRANSFER
        if (isHovered) {
          const accent = hasAdjacentCar ? '#50C8C2' : '#E29A3C';
          const hx = snap(bulkX - 2);
          const hy = 114;
          const hw = snap(bulkW + 4);
          const hh = floorY - 114;
          pRect(ctx, hx, hy, 14, 2, accent);
          pRect(ctx, hx, hy, 2, 14, accent);
          pRect(ctx, hx + hw - 14, hy, 14, 2, accent);
          pRect(ctx, hx + hw - 2, hy, 2, 14, accent);
          pRect(ctx, hx, hy + hh - 2, 14, 2, accent);
          pRect(ctx, hx, hy + hh - 14, 2, 14, accent);
          pRect(ctx, hx + hw - 14, hy + hh - 2, 14, 2, accent);
          pRect(ctx, hx + hw - 2, hy + hh - 14, 2, 14, accent);

          const tipText = hasAdjacentCar
            ? isLeft
              ? `◄ IR PARA VAGÃO 0${targetCarNum}`
              : `IR PARA VAGÃO 0${targetCarNum} ►`
            : isLeft
            ? 'CABINE [TRANCADA]'
            : 'CAUDA [BLOQUEADA]';
          const tipW = tipText.length * 7 + 18;
          const tipX = isLeft ? snap(bulkX + 4) : snap(bulkX + bulkW - tipW - 4);
          const tipY = 86;
          pBox(ctx, tipX, tipY, tipW, 22, '#14111d', accent);
          ctx.fillStyle = '#FEF3C7';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(tipText, tipX + tipW / 2, tipY + 15);
        }
      };

      drawInterCarGangway('left');
      drawInterCarGangway('right');

      // =======================================================================
      // LAYER 3: CANONICAL 24x44 PIXEL-ART PASSENGERS & PROTAGONIST
      // =======================================================================
      const trainPassengerProfile = (tp: TrainPassenger): UnifiedCharacterProfile => {
        switch (tp.id) {
          case 'otavio_tecnico':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#6E6259',
              hairColor: '#241A16',
              hairStyle: 'short',
              hatStyle: 'beanie',
              hatColor: '#CBD5E1',
              beard: 'beard',
            };
          case 'tais_estudante':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#2D2338',
              hairColor: '#BE123C',
              hairStyle: 'long',
              accentColor: '#50C8C2',
            };
          case 'ernesto_auditor':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#282C38',
              hairColor: '#94A3B8',
              hairStyle: 'short',
              glasses: true,
              hasSatchel: true,
              accentColor: '#7CE8E2',
            };
          case 'carmem_comerciante':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#273D33',
              hairColor: '#26201E',
              hairStyle: 'curly',
              apronColor: '#5C3824',
            };
          case 'vicente_pioneiro':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#474554',
              hairColor: '#E2E8F0',
              hairStyle: 'short',
              beard: 'beard',
              scarfColor: '#991B1B',
              glasses: true,
            };
          case 'marcos_operario':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#282533',
              hairColor: '#1C1917',
              hairStyle: 'short',
              scarfColor: '#D97706',
              hasSatchel: true,
            };
          case 'breno_vigia':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#1E293B',
              hairColor: '#241C18',
              hatStyle: 'guard',
              hatColor: '#172554',
              accentColor: '#F59E0B',
            };
          case 'lucia_estafeta':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#332D29',
              hairColor: '#3B2316',
              hairStyle: 'bun',
              goggles: true,
              hasSatchel: true,
            };
          case 'henrique_dessal':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#2D3748',
              hairColor: '#29221E',
              hairStyle: 'short',
              accentColor: '#50C8C2',
            };
          case 'neusa_costureira':
            return {
              id: tp.id,
              skinColor: tp.skinColor,
              coatColor: tp.coatColor,
              pantsColor: '#2E2532',
              hairColor: '#94A3B8',
              hairStyle: 'bun',
              scarfColor: '#7A384B',
            };
          default:
            return { id: tp.id, skinColor: tp.skinColor, coatColor: tp.coatColor };
        }
      };

      const idleFrame = Math.floor(time * 1.4) % 2;

      // --- 3.1. AMBIENT COMMUTERS ON WIDESCREEN EXTENSION BENCHES ---
      if (leftExtWindows.length > 0 && leftExtWindows[0].w >= 132) {
        const ew = leftExtWindows[0];
        const mx = snap(ew.x + 22);
        const mBob = snap(Math.sin(time * 2.4 + 1.1) * 1.2);
        drawUnifiedCharacter(
          ctx,
          {
            id: 'train_amb_miner',
            skinColor: '#C98A63',
            coatColor: '#4A4238',
            pantsColor: '#3D394A',
            hatStyle: 'cap',
            hatColor: '#1E1B24',
            accentColor: '#E29A3C',
          },
          {
            x: mx + 36,
            footY: floorY,
            scale: 4.5,
            pose: 'seated_front',
            facing: 1,
            frameIndex: idleFrame,
            shadow: true,
            bobY: mBob,
          }
        );
        // Hard hat on lap + strapped supply crate beside bench
        const hatY = 282 + mBob;
        pBox(ctx, mx + 20, hatY + 94, 28, 16, '#F59E0B', '#141013', '#FEF3C7', '#B45309');
        pBox(ctx, mx + 30, hatY + 96, 8, 7, '#FEF3C7', '#141013');
        if (ew.w >= 186) {
          const cx = snap(ew.x + ew.w - 68);
          pBox(ctx, cx, 358, 48, 40, '#6E4E32', '#141013', '#8C6543', '#47311F');
          pRect(ctx, cx + 6, 366, 36, 4, '#47311F');
          pRect(ctx, cx + 18, 358, 8, 40, '#E29A3C');
        }
      }

      if (rightExtWindows.length > 0 && rightExtWindows[rightExtWindows.length - 1].w >= 132) {
        const ew = rightExtWindows[rightExtWindows.length - 1];
        const bx = snap(ew.x + ew.w - 92);
        const bBob = snap(Math.sin(time * 2.7 + 2.3) * 1.2);
        drawUnifiedCharacter(
          ctx,
          {
            id: 'train_amb_botanist',
            skinColor: '#E5A985',
            coatColor: '#3F5444',
            pantsColor: '#2D3B36',
            hairColor: '#291D18',
            hairStyle: 'bun',
            glasses: true,
          },
          {
            x: bx + 34,
            footY: floorY,
            scale: 4.5,
            pose: 'seated_front',
            facing: 1,
            frameIndex: idleFrame,
            shadow: true,
            bobY: bBob,
          }
        );
        // Hydroponics sprout jar on lap
        const jarY = 282 + bBob;
        pBox(ctx, bx + 24, jarY + 80, 20, 26, '#1A2E2B', '#141013', '#50C8C2');
        pBox(ctx, bx + 26, jarY + 76, 16, 5, '#854D27', '#141013');
        pRect(ctx, bx + 31, jarY + 88, 6, 11, '#7CC447');
        pRect(ctx, bx + 28, jarY + 90, 4, 5, '#A3E635');
      }

      // --- 3.2. VAGÃO 02 CLASSIC AMBIENT COMMUTERS ---
      if (curCar === 2) {
        const wx = Math.max(gangwayW + 6, 18 + cxOff);
        const wBob = snap(Math.sin(time * 2.8) * 1.5);
        drawUnifiedCharacter(
          ctx,
          {
            id: 'train_amb_commuter_w',
            skinColor: '#D9A077',
            coatColor: '#6B5E52',
            pantsColor: '#1E1B29',
            hairColor: '#1C1917',
            hairStyle: 'bun',
            hasSatchel: true,
          },
          {
            x: wx + 32,
            footY: floorY,
            scale: 5.4,
            pose: 'front_idle',
            facing: 1,
            frameIndex: idleFrame,
            shadow: true,
            bobY: wBob,
          }
        );

        const gx = 836 + cxOff;
        const gBob = snap(Math.sin(time * 2.9 + 2) * 1.2);
        drawUnifiedCharacter(
          ctx,
          {
            id: 'train_amb_girl_phones',
            skinColor: '#F0C8A8',
            coatColor: '#574C4F',
            pantsColor: '#1C1924',
            hairColor: '#1C1924',
            hairStyle: 'long',
            headphones: true,
            accentColor: '#50C8C2',
          },
          {
            x: gx + 34,
            footY: floorY,
            scale: 4.5,
            pose: 'seated_front',
            facing: 1,
            frameIndex: idleFrame,
            shadow: true,
            bobY: gBob,
          }
        );
      } else if (curCar === 1) {
        // Vagão 01 Cargo Crates strapped on Left Main Bench
        const crateX = 96 + cxOff;
        pBox(ctx, crateX, 340, 86, 58, '#5c422c', '#141013', '#7d5b3e', '#382719');
        pBox(ctx, crateX + 12, 304, 62, 38, '#3b4a47', '#141013', '#526662', '#232e2c');
        pRect(ctx, crateX + 26, 304, 8, 94, '#E29A3C');
        pRect(ctx, crateX + 54, 340, 8, 58, '#E29A3C');
        ctx.fillStyle = '#FEF3C7';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('DOCA-01', crateX + 43, 372, 74);
      } else if (curCar === 3) {
        // Vagão 03 Maintenance Tool Chests & Cable Spool near Right Main Bench
        const spoolX = 842 + cxOff;
        pBox(ctx, spoolX, floorY - 56, 62, 56, '#334155', '#141013', '#475569', '#1e293b');
        pRect(ctx, spoolX + 8, floorY - 40, 46, 8, '#E29A3C');
        pBox(ctx, spoolX + 14, floorY - 78, 34, 24, '#991b1b', '#141013', '#dc2626');
      }

      // --- 3.3. DYNAMIC INTERACTIVE PASSENGERS FOR CURRENT CAR ---
      for (const p of PASSENGERS_DATA) {
        if (p.carNumber !== curCar || !p.presentInPhases.includes(curPhase)) continue;

        const px = p.x + cxOff;
        const isHovered = curHoveredId === p.id;
        const isSelected = selectedPassengerId === p.id;
        const pBob = snap(Math.sin(time * 2.6 + p.x * 0.05) * 1.2);
        const py = p.y + pBob;

        drawUnifiedCharacter(ctx, trainPassengerProfile(p), {
          x: px + p.w / 2,
          footY: floorY,
          scale: p.seatType === 'standing' ? 5.5 : 4.5,
          pose: p.seatType === 'standing' ? 'front_idle' : 'seated_front',
          facing: 1,
          frameIndex: Math.floor(time * 1.4 + p.x * 0.03) % 2,
          shadow: true,
          bobY: pBob,
        });

        // Subtle lap/hand props preserving passenger story cues
        if (p.id === 'otavio_tecnico') {
          pBox(ctx, px + 18, py + 76, 42, 26, '#FEF3C7', '#141013');
          pRect(ctx, px + 38, py + 78, 2, 22, '#B45309');
        } else if (p.id === 'tais_estudante') {
          pBox(ctx, px + 22, py + 84, 26, 16, '#13242B', '#141013', '#50C8C2');
          pRect(ctx, px + 25, py + 87, 20, 10, '#7CE8E2');
        } else if (p.id === 'vicente_pioneiro') {
          pBox(ctx, px + 38, py + 92, 6, floorY - (py + 92), '#D97706', '#141013', '#F59E0B');
        } else if (p.id === 'lucia_estafeta') {
          pBox(ctx, px + 18, py + 84, 40, 26, '#D97706', '#141013', '#FEF3C7', '#92400E');
          pRect(ctx, px + 34, py + 84, 8, 26, '#50C8C2');
        } else if (p.id === 'henrique_dessal') {
          pBox(ctx, px + 20, py + 82, 38, 24, '#141820', '#141013', '#50C8C2');
          pStepLine(ctx, px + 24, py + 96, px + 52, py + 88, 2, '#7CC447');
        } else if (p.id === 'neusa_costureira') {
          pBox(ctx, px + 18, py + 84, 42, 22, '#8C7355', '#141013', '#B0936E');
          pRect(ctx, px + 35, py + 84, 6, 22, '#E29A3C');
        }

        // Discreet Hover / Selection Highlight
        if (isHovered || isSelected) {
          ctx.save();
          const accent = isSelected ? '#50C8C2' : '#E29A3C';
          const bx = snap(px - 4);
          const by = snap(p.y - 4);
          const bw = snap(p.w + 8);
          const bh = snap(p.h + 8);
          pRect(ctx, bx, by, 12, 2, accent);
          pRect(ctx, bx, by, 2, 12, accent);
          pRect(ctx, bx + bw - 12, by, 12, 2, accent);
          pRect(ctx, bx + bw - 2, by, 2, 12, accent);
          pRect(ctx, bx, by + bh - 2, 12, 2, accent);
          pRect(ctx, bx, by + bh - 12, 2, 12, accent);
          pRect(ctx, bx + bw - 12, by + bh - 2, 12, 2, accent);
          pRect(ctx, bx + bw - 2, by + bh - 12, 2, 12, accent);

          const tagW = Math.max(76, p.name.length * 8 + 16);
          const tagX = snap(px + p.w / 2 - tagW / 2);
          const tagY = snap(p.y - 24);
          pBox(ctx, tagX, tagY, tagW, 18, '#14111d', accent);
          ctx.fillStyle = '#FEF3C7';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(p.name.toUpperCase(), tagX + tagW / 2, tagY + 13);
          ctx.restore();
        }
      }

      // --- 3.4. PROTAGONIST DAVI CARVALHO ---
      {
        const dBaseX = curCar === 1 ? 520 : curCar === 3 ? 384 : 388;
        const dx = dBaseX + cxOff;
        const dBob = snap(Math.sin(time * 3.0) * 1.5);
        drawUnifiedCharacter(ctx, deriveProfileFromPlayerAppearance(), {
          x: dx + 38,
          footY: floorY,
          scale: 5.5,
          pose: 'side_idle',
          facing: 1,
          frameIndex: idleFrame,
          shadow: true,
          bobY: dBob,
        });
      }

      // =======================================================================
      // LAYER 4: VOLUMETRIC AMBER LIGHT CONES & FLOATING DUST MOTES
      // =======================================================================
      for (const lx of lampPositions) {
        const coneGrad = ctx.createRadialGradient(lx, 68, 12, lx, 260, 220);
        coneGrad.addColorStop(0, `rgba(254, 243, 199, ${lampPulse})`);
        coneGrad.addColorStop(0.45, `rgba(245, 158, 11, ${lampPulse * 0.48})`);
        coneGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = coneGrad;
        ctx.fillRect(lx - 180, 64, 360, 390);
      }

      const spanW = Math.max(400, W - gangwayW * 2);
      for (const mote of dustMotes) {
        const baseX = gangwayW + mote.xNorm * spanW;
        const mx = snap(
          gangwayW + ((((baseX - gangwayW + Math.sin(time * 1.5 + mote.phase) * 12 + time * mote.speedX) % spanW) + spanW) % spanW)
        );
        const my = snap(70 + ((mote.y + time * Math.abs(mote.speedY) * 4) % 360));
        const alpha = 0.25 + Math.sin(time * 3 + mote.phase) * 0.15;
        ctx.fillStyle = `rgba(254, 243, 199, ${alpha.toFixed(2)})`;
        ctx.fillRect(mx, my, P, P);
      }

      ctx.restore(); // restore carriage shake

      // Brief dark accordion transition flash when crossing inter-car gangway doors
      if (carTransitionAlphaRef.current > 0.01) {
        ctx.fillStyle = `rgba(9, 7, 14, ${carTransitionAlphaRef.current.toFixed(2)})`;
        ctx.fillRect(0, 26, W, H - 26);
      }

      // =======================================================================
      // LAYER 5: FULL-WIDTH ON-BOARD ROUTE & CARRIAGE STATUS STRIP (TOP 26PX)
      // =======================================================================
      pRect(ctx, 0, 0, W, 26, '#13101b');
      pRect(ctx, 0, 24, W, 2, '#2c2538');

      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#50C8C2';
      ctx.fillText('LINHA 01 METRÔ SUBTERRÂNEO', 18, 17);

      ctx.fillStyle = '#94a3b8';
      ctx.fillText('·', 210, 17);
      ctx.fillStyle = '#FEF3C7';
      ctx.fillText(CAR_TITLES[curCar], 222, 17);

      ctx.fillStyle = '#94a3b8';
      ctx.fillText('·', 382, 17);
      ctx.fillStyle = '#E29A3C';
      ctx.fillText('D03 COMÉRCIO', 394, 17);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('➔', 490, 17);
      ctx.fillStyle = '#50C8C2';
      ctx.fillText('D04 RESIDENCIAL', 510, 17);

      ctx.textAlign = 'right';
      ctx.fillStyle = isMoving ? '#7CC447' : '#E29A3C';
      const statusTitle =
        curPhase === 'station_d03'
          ? 'ESTADO: PARADO NA ESTAÇÃO D03'
          : curPhase === 'in_transit'
          ? `EM TRÂNSITO PELO TÚNEL (${Math.round(curProgress)}%)`
          : 'ESTADO: ATRACADO NO DISTRITO 04';
      ctx.fillText(statusTitle, W - 18, 17);

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Hit-testing helper for dynamic widescreen canvas coordinates
  const getCanvasPointerCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const W = logicalWidthRef.current;
    const H = LOGICAL_H;
    const x = (e.clientX - rect.left) * (W / rect.width);
    const y = (e.clientY - rect.top) * (H / rect.height);
    const cxOff = snap((W - 1024) / 2);
    const gangwayW = W >= 1180 ? 96 : Math.max(60, snap((W - 900) / 2));
    return { x, y, W, H, cxOff, gangwayW };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPointerCoords(e);
    if (!pt) return;

    if (pt.y >= 114 && pt.y <= 476) {
      if (pt.x >= 0 && pt.x <= pt.gangwayW) {
        setHoveredGangway('left');
        setHoveredPassengerId(null);
        return;
      }
      if (pt.x >= pt.W - pt.gangwayW && pt.x <= pt.W) {
        setHoveredGangway('right');
        setHoveredPassengerId(null);
        return;
      }
    }
    setHoveredGangway(null);

    const hovered = PASSENGERS_DATA.find(
      (p) =>
        p.carNumber === carNumber &&
        p.presentInPhases.includes(phase) &&
        pt.x >= p.x + pt.cxOff &&
        pt.x <= p.x + pt.cxOff + p.w &&
        pt.y >= p.y &&
        pt.y <= p.y + p.h
    );

    setHoveredPassengerId(hovered ? hovered.id : null);
  };

  const handleCanvasMouseLeave = () => {
    setHoveredPassengerId(null);
    setHoveredGangway(null);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPointerCoords(e);
    if (!pt) return;

    if (pt.y >= 114 && pt.y <= 476) {
      if (pt.x >= 0 && pt.x <= pt.gangwayW) {
        handleSwitchCar('left');
        return;
      }
      if (pt.x >= pt.W - pt.gangwayW && pt.x <= pt.W) {
        handleSwitchCar('right');
        return;
      }
    }

    const clicked = PASSENGERS_DATA.find(
      (p) =>
        p.carNumber === carNumber &&
        p.presentInPhases.includes(phase) &&
        pt.x >= p.x + pt.cxOff &&
        pt.x <= p.x + pt.cxOff + p.w &&
        pt.y >= p.y &&
        pt.y <= p.y + p.h
    );

    if (clicked) {
      setSelectedPassenger(clicked);
      setDialogueReply(null);
    }
  };

  const handleStartTravel = () => {
    if (phase === 'in_transit') return;
    setPhase('in_transit');
    setProgress(0);
    playTrainPassAudio();
    onNotify('O trem fechou as portas e acelerou pelos túneis em direção ao Distrito 04 · Residencial...');
  };

  const handleSkipTravel = () => {
    if (phase !== 'in_transit') return;
    setPhase('station_d04');
    setProgress(100);
    targetDoorRatioRef.current = 1;
    onAdvanceTime(0.25);
    playTrainPassAudio();
    onNotify('Viagem adiantada: o trem chegou à plataforma do Distrito 04 · Residencial (+15 min).');
  };

  const handleReturnToD03 = () => {
    if (phase === 'in_transit') return;
    setPhase('in_transit');
    setProgress(0);
    playTrainPassAudio();
    onNotify('O trem iniciou o trajeto de retorno rumo ao Distrito 03 · Comércio e Serviços...');
    setTimeout(() => {
      setPhase('station_d03');
      setProgress(100);
      targetDoorRatioRef.current = 1;
      onAdvanceTime(0.25);
      onNotify('Retorno concluído: você está novamente na Estação Metrô do Distrito 03 (+15 min).');
    }, 3200);
  };

  const handleNextRumor = () => {
    setRumorIndex((prev) => (prev + 1) % TRAIN_RUMORS.length);
    setShowRumor(true);
  };

  const handleSelectChoice = (choice: { label: string; reply: string; gainTrust?: number }) => {
    setDialogueReply(choice.reply);
    if (selectedPassenger && choice.gainTrust) {
      const added = choice.gainTrust;
      setPassengerTrust((prev) => ({
        ...prev,
        [selectedPassenger.id]: (prev[selectedPassenger.id] || selectedPassenger.trust) + added,
      }));
    }
  };

  const canDisembark = phase === 'station_d03' || phase === 'station_d04';

  const handleDisembark = () => {
    if (!canDisembark) {
      onNotify('Atenção: desembarque bloqueado enquanto o trem trafega em alta velocidade pelos túneis!');
      return;
    }
    if (phase === 'station_d04') {
      if (onDisembarkD04) {
        onNotify('Você desembarcou na plataforma do Distrito 04 · Residencial e seguiu até seu apartamento no Bloco B-04.');
        onDisembarkD04();
        return;
      }
      playDoorEnter();
      setShowHomeScene(true);
      onNotify('Você desembarcou no Distrito 04 e subiu até seu apartamento herdado (Bloco B-04 · Apto 12).');
      return;
    } else {
      onNotify('Você desembarcou na estação do Distrito 03 · Comércio e Serviços.');
    }
    onClose();
  };

  const activePassengers = PASSENGERS_DATA.filter(
    (p) => p.carNumber === carNumber && p.presentInPhases.includes(phase)
  );

  if (showHomeScene) {
    return (
      <PlayerHomeScene
        money={money}
        hour={hour}
        minute={minute}
        day={day}
        stamina={85}
        maxStamina={100}
        playerName={playerName}
        onClose={() => {
          setShowHomeScene(false);
          setPhase('station_d04');
        }}
        onAdvanceTime={onAdvanceTime}
        onNotify={onNotify}
      />
    );
  }

  return (
    <div className="um-train-fixed-scene">
      {/* 100% Full-Viewport Procedural Pixel-Art Carriage Canvas */}
      <div className="um-train-viewport" ref={viewportRef}>
        <canvas
          ref={canvasRef}
          className="um-train-main-canvas"
          onMouseMove={handleCanvasMouseMove}
          onMouseLeave={handleCanvasMouseLeave}
          onClick={handleCanvasClick}
          style={{ cursor: hoveredPassengerId || hoveredGangway ? 'pointer' : 'default' }}
        />

        {/* Floating Rumor Pill */}
        {showRumor && (
          <div className="um-train-rumor-pill">
            <Sparkles size={14} className="text-amber" />
            <span className="um-train-rumor-txt">"{TRAIN_RUMORS[rumorIndex]}"</span>
            <button
              type="button"
              className="um-train-close-btn"
              onClick={() => setShowRumor(false)}
              aria-label="Fechar boato"
            >
              <X size={12} />
            </button>
          </div>
        )}
      </div>

      {/* BOTTOM CONTEXTUAL ACTIONS DOCK */}
      <div className="um-train-dock-bar">
        <div className="um-train-dock-content">
          {/* Main Travel Controls */}
          {phase === 'station_d03' && (
            <button
              type="button"
              className="um-train-action-btn um-train-btn-travel"
              onClick={handleStartTravel}
            >
              <span className="um-train-keybadge">E</span>
              <span>INICIAR VIAGEM (D03 ➔ D04)</span>
            </button>
          )}

          {phase === 'in_transit' && (
            <div className="um-train-transit-group">
              <div className="um-train-transit-indicator">
                <span className="um-train-transit-spin" />
                <span>VIAJANDO... {Math.round(progress)}%</span>
              </div>
              <button
                type="button"
                className="um-train-action-btn um-train-btn-amber"
                onClick={handleSkipTravel}
              >
                <FastForward size={14} />
                <span>PULAR VIAGEM</span>
              </button>
            </div>
          )}

          {phase === 'station_d04' && (
            <button
              type="button"
              className="um-train-action-btn um-train-btn-amber"
              onClick={handleReturnToD03}
            >
              <ArrowRight size={14} />
              <span>RETORNAR AO DISTRITO 03</span>
            </button>
          )}

          <div className="um-train-dock-sep" />

          {/* Inter-Car Gangway Switcher ("Troca de Vagão") */}
          <div className="um-train-car-switcher" role="group" aria-label="Troca de vagão">
            <button
              type="button"
              className="um-train-car-btn"
              onClick={() => handleSwitchCar('left')}
              disabled={carNumber <= 1}
              title={carNumber > 1 ? `Ir para o Vagão 0${carNumber - 1}` : 'Cabine dianteira trancada'}
            >
              <ChevronLeft size={12} />
              <span>{carNumber > 1 ? `V0${carNumber - 1}` : 'CAB'}</span>
            </button>
            <span className="um-train-car-badge">VAGÃO 0{carNumber}</span>
            <button
              type="button"
              className="um-train-car-btn"
              onClick={() => handleSwitchCar('right')}
              disabled={carNumber >= 3}
              title={carNumber < 3 ? `Ir para o Vagão 0${carNumber + 1}` : 'Fim da composição'}
            >
              <span>{carNumber < 3 ? `V0${carNumber + 1}` : 'FIM'}</span>
              <ChevronRight size={12} />
            </button>
          </div>

          <div className="um-train-dock-sep" />

          {/* Passenger Selector */}
          <div className="um-train-passenger-quick-select">
            <span className="um-train-dock-label">
              <MessageSquare size={13} />
              <span>CONVERSAR:</span>
            </span>
            {activePassengers.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`um-train-commuter-btn ${selectedPassenger?.id === p.id ? 'is-active' : ''}`}
                onClick={() => {
                  setSelectedPassenger(p);
                  setDialogueReply(null);
                }}
                title={`${p.name} (${p.profession})`}
              >
                <span>{p.name}</span>
              </button>
            ))}
          </div>

          <div className="um-train-dock-sep" />

          {/* Listen to City Rumors */}
          <button
            type="button"
            className="um-train-action-btn um-train-btn-secondary"
            onClick={handleNextRumor}
          >
            <Volume2 size={14} />
            <span>RUMORES ({rumorIndex + 1}/{TRAIN_RUMORS.length})</span>
          </button>

          <div className="um-train-dock-spacer" />

          {/* Disembark Button (Only enabled in stations) */}
          <button
            type="button"
            className={`um-train-action-btn ${canDisembark ? 'um-train-btn-disembark' : 'um-train-btn-disabled'}`}
            onClick={handleDisembark}
            disabled={!canDisembark}
            title={
              canDisembark
                ? 'Desembarcar do trem na estação'
                : 'Desembarque bloqueado enquanto o trem viaja pelos túneis'
            }
          >
            <X size={14} />
            <span>
              {phase === 'station_d03'
                ? 'DESEMBARCAR NO D03'
                : phase === 'station_d04'
                ? 'IR PARA CASA (D04)'
                : 'BLOQUEADO EM TÚNEL'}
            </span>
          </button>
        </div>
      </div>

      {/* IMMERSIVE STREET-STYLE DIALOGUE DRAWER */}
      {selectedPassenger && (
        <div className="um-train-dialogue-drawer">
          <div className="um-train-dialogue-inner">
            <div className="um-train-rivet um-rivet-tl" />
            <div className="um-train-rivet um-rivet-tr" />
            <div className="um-train-rivet um-rivet-bl" />
            <div className="um-train-rivet um-rivet-br" />

            <div className="um-train-dialogue-content">
              {/* NPC Portrait */}
              <div className="um-train-dialogue-portrait-wrap">
                <PixelDialoguePortrait
                  name={selectedPassenger.name}
                  archetype={selectedPassenger.archetype}
                  coatColor={selectedPassenger.coatColor}
                  skinColor={selectedPassenger.skinColor}
                  size={84}
                />
              </div>

              {/* Main Dialogue Content */}
              <div className="um-train-dialogue-main">
                <div className="um-train-dialogue-header">
                  <div className="um-train-dialogue-title-grp">
                    <span className="um-train-npc-name">{selectedPassenger.name}</span>
                    <span className="um-train-npc-prof">{selectedPassenger.profession}</span>
                  </div>

                  <div className="um-train-npc-stats">
                    <div className="um-train-stat-item">
                      <span className="um-stat-kicker">Humor</span>
                      <div className="um-stat-bar">
                        <div
                          className="um-stat-fill um-fill-mood"
                          style={{ width: `${selectedPassenger.mood}%` }}
                        />
                      </div>
                      <span className="um-stat-val">{selectedPassenger.mood}%</span>
                    </div>

                    <div className="um-train-stat-item">
                      <span className="um-stat-kicker">Confiança</span>
                      <div className="um-stat-bar">
                        <div
                          className="um-stat-fill um-fill-trust"
                          style={{
                            width: `${passengerTrust[selectedPassenger.id] || selectedPassenger.trust}%`,
                          }}
                        />
                      </div>
                      <span className="um-stat-val">
                        {passengerTrust[selectedPassenger.id] || selectedPassenger.trust}%
                      </span>
                    </div>

                    <button
                      type="button"
                      className="um-train-dialogue-close"
                      onClick={() => setSelectedPassenger(null)}
                      title="Encerrar conversa"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>

                {/* Lore Background Note */}
                <div className="um-train-lore-note">
                  <Info size={12} className="text-amber" />
                  <span>{selectedPassenger.loreNote}</span>
                </div>

                {/* Speech Bubble */}
                <div className="um-train-speech-bubble">
                  <p className="um-train-speech-text">"{selectedPassenger.initialSpeech}"</p>

                  {dialogueReply && (
                    <div className="um-train-reply-box">
                      <span className="um-reply-speaker">{selectedPassenger.name}:</span>
                      <p className="um-reply-text">"{dialogueReply}"</p>
                    </div>
                  )}
                </div>

                {/* Prepared Response Choices */}
                <div className="um-train-choices-wrap">
                  <span className="um-train-choices-kicker">Respostas disponíveis:</span>
                  <div className="um-train-choices-grid">
                    {selectedPassenger.dialogueChoices.map((choice, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="um-train-choice-btn"
                        onClick={() => handleSelectChoice(choice)}
                      >
                        <ChevronRight size={14} className="text-cyan" />
                        <span>{choice.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
