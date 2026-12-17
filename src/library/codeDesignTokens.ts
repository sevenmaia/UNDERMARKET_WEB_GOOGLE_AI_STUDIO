export interface PaletteToken {
  name: string;
  hex: string;
  role: string;
  sceneRef: string;
}

export interface PaletteGroup {
  id: string;
  title: string;
  subtitle: string;
  tokens: PaletteToken[];
}

export interface ScaleRuleItem {
  key: string;
  label: string;
  value: string;
  notes: string;
}

export interface AuditCriterion {
  id: number;
  title: string;
  rule: string;
  commonFailure: string;
}

export const DS_PALETTE_GROUPS: PaletteGroup[] = [
  {
    id: 'outline_base',
    title: 'Contorno & Base Subterrânea',
    subtitle: 'Tinta escura de contorno (sem preto puro #000000) e fundos de caverna/aço.',
    tokens: [
      { name: 'Contorno Rua/Prédios', hex: '#141013', role: 'Silhueta 3px/2px, molduras, juntas e sombra dura', sceneRef: 'engine.js / District04Scene' },
      { name: 'Contorno Personagem', hex: '#141017', role: 'Contorno canônico 1px na grade 24×44 do elenco', sceneRef: 'unifiedCharacter.ts' },
      { name: 'Fundo Caverna Box 07', hex: '#17131E', role: 'Base profunda da oficina e interiores escuros', sceneRef: 'ShopInteriorCanvas' },
      { name: 'Aço Piso / Passarela', hex: '#1c1a24', role: 'Chapa antiderrapante de elevador e mezanino', sceneRef: 'ElevatorScene' },
      { name: 'Cabine / Concreto Escuro', hex: '#221f2d', role: 'Chapas industriais rebitadas de cabines e cofres', sceneRef: 'ElevatorScene' },
    ],
  },
  {
    id: 'concrete_masonry',
    title: 'Concreto & Alvenaria',
    subtitle: 'Parede principal, frisos horizontais (a cada 18px) e pilastras chanfradas.',
    tokens: [
      { name: 'Alvenaria Padrão D03', hex: '#2b2833', role: 'Corpo de lojas comerciais da galeria', sceneRef: 'engine.js' },
      { name: 'Alvenaria Box 07', hex: '#2e2938', role: 'Bloco reforçado da fachada da Loja do Avô', sceneRef: 'engine.js' },
      { name: 'Cornija / Pilastra', hex: '#3e3a4a', role: 'Realce de topo, pilastra lateral e moldura metálica', sceneRef: 'engine.js' },
      { name: 'Rebite / Friso Superior', hex: '#4b4859', role: 'Parafusos 3×3, trilhos e batentes de ferro', sceneRef: 'engine.js' },
      { name: 'Aço Escovado Claro', hex: '#635d73', role: 'Borda luminosa de vigas e pilares do Box 07', sceneRef: 'engine.js' },
    ],
  },
  {
    id: 'wood_brass',
    title: 'Madeira, Ferro & Latão',
    subtitle: 'Materiais quentes de bancada, portas de madeira, tubulações e monumentos.',
    tokens: [
      { name: 'Madeira Escura Porta', hex: '#4a2e1f', role: 'Folha principal de porta pesada da oficina', sceneRef: 'engine.js' },
      { name: 'Madeira Realce Tampo', hex: '#63402c', role: 'Friso superior de porta e bancadas gastas', sceneRef: 'engine.js / ShopInteriorCanvas' },
      { name: 'Colcha / Marcenaria Média', hex: '#8c5a38', role: 'Móveis residenciais quentes do D04 / Apto 12', sceneRef: 'PlayerHomeScene' },
      { name: 'Corrimão de Latão', hex: '#a37b36', role: 'Barras metálicas de elevador e luminárias', sceneRef: 'ElevatorScene' },
      { name: 'Bronze Envelhecido', hex: '#b5934e', role: 'Alavanca de comando, relógios e troféus', sceneRef: 'ElevatorScene / PlayerHomeScene' },
      { name: 'Cobre / Ferro Oxidado', hex: '#5c361c', role: 'Caixas de carga, vigas de ferro-velho e flanges', sceneRef: 'engine.js / TrainCarriage' },
    ],
  },
  {
    id: 'accents_lights',
    title: 'Acentos & Luzes Subterrâneas',
    subtitle: 'Pontos focais funcionais: âmbar quente de oficina e ciano técnico de terminais.',
    tokens: [
      { name: 'Âmbar Undermarket', hex: '#E29A3C', role: 'Destaque principal, placas, botões e ouro de HUD', sceneRef: 'styles.css / Todas as cenas' },
      { name: 'Âmbar Piloto / Brasão', hex: '#f5b041', role: 'Luzes indicadoras e emblema 07', sceneRef: 'engine.js' },
      { name: 'Luz Incandescente / Creme', hex: '#FEF3C7', role: 'Cones de luz, rótulos de alta leitura e filamentos', sceneRef: 'Todas as cenas' },
      { name: 'Ciano Intranet / Metrô', hex: '#50C8C2', role: 'Terminais CRT, Rede D03, Linha 01 e alertas de status', sceneRef: 'engine.js / TrainCarriage' },
      { name: 'Verde Hidroponia / OK', hex: '#7cc447', role: 'Estufas de rua, acesso liberado e barras de fôlego', sceneRef: 'ElevatorScene / engine.js' },
      { name: 'Coral Residencial D04', hex: '#f05d4e', role: 'Acento de bairros residenciais e totens de rua', sceneRef: 'District04Scene / PlayerHomeScene' },
      { name: 'Alerta / Canto Arena', hex: '#DC2626', role: 'Sinalizador de segurança, arena e emergência', sceneRef: 'BoxingArenaScene / ElevatorScene' },
    ],
  },
  {
    id: 'facades_awnings',
    title: 'Fachadas & Toldos',
    subtitle: 'Pares de contraste (claro/sombra) para listras de toldos e identidades de setor.',
    tokens: [
      { name: 'Toldo Carmesim (Claro)', hex: '#8f2d28', role: 'Listra principal de loja / oficina / arena', sceneRef: 'engine.js' },
      { name: 'Toldo Carmesim (Sombra)', hex: '#661c18', role: 'Listra alternada e recorte inferior de toldo', sceneRef: 'engine.js' },
      { name: 'Toldo Petróleo (Claro)', hex: '#245257', role: 'Setor técnico: Serviço Público, Doca e Metrô', sceneRef: 'engine.js' },
      { name: 'Toldo Petróleo (Sombra)', hex: '#17363a', role: 'Contraste escuro de toldos ciano/petróleo', sceneRef: 'engine.js' },
      { name: 'Toldo Musgo (Sucata)', hex: '#3b5724', role: 'Ferro-velho e áreas de reciclagem orgânica', sceneRef: 'engine.js' },
      { name: 'Parapeito Cívico D03', hex: '#283542', role: 'Prédios institucionais, cofre e guarita', sceneRef: 'engine.js' },
    ],
  },
  {
    id: 'characters',
    title: 'Personagens & Pele',
    subtitle: 'Tons base aprovados do elenco unificado (`unifiedCharacter.ts`).',
    tokens: [
      { name: 'Pele Clara Média', hex: '#D9A47C', role: 'Tom de referência de Davi Carvalho', sceneRef: 'unifiedCharacter.ts' },
      { name: 'Pele Morena Dourada', hex: '#B98664', role: 'Tom intermediário frequente no elenco D03/D04', sceneRef: 'unifiedCharacter.ts' },
      { name: 'Pele Retinta', hex: '#8D5B3A', role: 'Tom escuro com contraste preservado sob contorno #141017', sceneRef: 'unifiedCharacter.ts' },
      { name: 'Calça Cargo Carvão', hex: '#25232E', role: 'Padrão de calças do protagonista e trabalhadores', sceneRef: 'unifiedCharacter.ts' },
      { name: 'Bota Couro Gasto', hex: '#5A341E', role: 'Calçado angular com biqueira reforçada', sceneRef: 'unifiedCharacter.ts' },
      { name: 'Ombreira Aço Tático', hex: '#3B4250', role: 'Reforço de jaqueta operacional e guardas', sceneRef: 'unifiedCharacter.ts' },
    ],
  },
];

export const DS_SCALE_RULES: ScaleRuleItem[] = [
  {
    key: 'grid_street',
    label: 'Grade de Rua & Fachada',
    value: '3 px (snap(v, 3))',
    notes: 'Toda coordenada, largura e espessura em fachadas e rua alinha em múltiplos de 3px.',
  },
  {
    key: 'grid_interior',
    label: 'Grade de Interior & Bancada',
    value: '2 px (snap(v, 2))',
    notes: 'Cabines, móveis internos, props de mesa e placas de circuito usam grade de 2px.',
  },
  {
    key: 'char_canonical',
    label: 'Personagem Base Lógico',
    value: '24 × 44 px',
    notes: 'Cabeça 12×12 (y=1..12), Tronco 16×14 (y=13..26), Pernas 14×17 (y=27..43), âncora no pé (footY).',
  },
  {
    key: 'char_street',
    label: 'Personagem na Rua (D03/D04)',
    value: '88 px altura (escala 2.0)',
    notes: 'Na rua com loja de 162px, o protagonista ocupa ~54% da altura do térreo.',
  },
  {
    key: 'facade_height',
    label: 'Altura Padrão de Fachada 1P',
    value: '159–162 px (+ platibanda 27–30px)',
    notes: 'Térreo comercial de 1 andar; porta de 57×99px com soleira de 6px.',
  },
  {
    key: 'sign_plate',
    label: 'Placa de Letreiro Externa',
    value: 'h = 27 px · toldo = 12 px',
    notes: 'Fundo vazio para letreiro dinâmico em JetBrains Mono bold; nunca embutir texto estático fixo.',
  },
  {
    key: 'hidpi_text',
    label: 'Texto HiDPI + Pixel Art',
    value: 'syncHiDpiCanvas + image-rendering: auto',
    notes: 'Buffer físico css*dpr (máx 2.5x), ctx.imageSmoothingEnabled = false e JetBrains Mono >= 10px.',
  },
];

export const DS_AUDIT_RUBRIC: AuditCriterion[] = [
  {
    id: 1,
    title: 'Zero Céu Aberto / Sol',
    rule: 'Cenário 100% subterrâneo: teto em abóbada de basalto, treliças, passarelas metálicas ou dutos.',
    commonFailure: 'Deixar fundo vazio azul, horizonte plano ou degradê claro simulando céu.',
  },
  {
    id: 2,
    title: 'Snap Rígido na Grade (3px Rua / 2px Interior)',
    rule: 'Usar snap(v, 3) em fachadas/rua e snap(v, 2) em interiores/objetos — sem coordenadas decimais nos blocos.',
    commonFailure: 'Subpixels quebrando alinhamento de tijolos ou bordas finas de 1px perdidas na tela.',
  },
  {
    id: 3,
    title: 'Contorno Escuro Unificado (#141013 / #141017)',
    rule: 'Todo volume arquitetônico ou sprite fechado recebe borda externa sólida de 3px (rua) ou 2px (interior).',
    commonFailure: 'Usar preto puro #000000 ou deixar formas "flutuando" sem recorte de borda.',
  },
  {
    id: 4,
    title: 'Sombreamento em 2–3 Blocos (Sem Gradiente Genérico)',
    rule: 'Usar topHighlight + preenchimento base + bottomShadow em faixas chapadas. Gradiente só em luz volumétrica.',
    commonFailure: 'Preencher paredes inteiras com linearGradient liso que foge do pixel art 16-bit.',
  },
  {
    id: 5,
    title: 'Escala Humana Ancorada no Personagem 24×44',
    rule: 'Testar com Davi (88px na rua / escala declarada no interior). Porta >= 92px; balcão ~36–46px de altura.',
    commonFailure: 'Porta menor que a cabeça do NPC ou móveis gigantes fora de proporção.',
  },
  {
    id: 6,
    title: 'Câmera Ortogonal Consistente',
    rule: 'Fachadas e interiores laterais em projeção frontal plana (ou Top-Down 3/4 quando explicitamente pedido).',
    commonFailure: 'Misturar ponto de fuga isométrico ou perspectiva diagonal 45° no meio de cena frontal.',
  },
  {
    id: 7,
    title: 'Placa Estática Vazia + Texto em Código',
    rule: 'Desenhar placa metálica limpa via drawSignPlate() e passar label/tag como parâmetros em JetBrains Mono.',
    commonFailure: 'Desenhar letras em pixels fixos dentro da fachada (quebra tradução e nome customizado).',
  },
  {
    id: 8,
    title: 'Separação de Camadas Jogáveis',
    rule: 'Expor parâmetros/toggles de camadas (fundo, móveis, personagens, luzes/efeitos) para Y-sort e oclusão.',
    commonFailure: 'Desenhar NPC ou luminária colado irreversivelmente sobre a camada de fundo.',
  },
  {
    id: 9,
    title: 'Texto Nítido em HiDPI (>= 9.5px)',
    rule: 'Usar syncHiDpiCanvas + CSS imageRendering: "auto" + JetBrains Mono bold >= 10px (nunca Pixelify <= 18px).',
    commonFailure: 'Canvas 1x esticado com image-rendering: pixelated ou fontes de 6px–8px ilegíveis.',
  },
  {
    id: 10,
    title: 'Paleta Subterrânea Brasileira Coerente',
    rule: 'Usar tokens oficiais de concreto (#2b2833), madeira (#4a2e1f), âmbar (#E29A3C) e ciano (#50C8C2).',
    commonFailure: 'Cores neon puras (#00ff00, #ff00ff) ou tons pastéis lavados fora da paleta.',
  },
];

export const DS_CORE_PRIMITIVES_SNIPPET = `// Kit Base de Desenho em Código — UNDERMARKET Design System
// Importar em cenas TS/React: import { syncHiDpiCanvas } from '../engine/canvasCrisp';

export const OUT = '#141013';

export const snap = (v: number, grid = 3): number => Math.round(v / grid) * grid;

export function pRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  grid = 3,
) {
  ctx.fillStyle = color;
  ctx.fillRect(snap(x, grid), snap(y, grid), Math.max(grid, snap(w, grid)), Math.max(grid, snap(h, grid)));
}

export function pBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  border = OUT,
  topHighlight?: string,
  bottomShadow?: string,
  grid = 3,
) {
  const bx = snap(x, grid);
  const by = snap(y, grid);
  const bw = snap(w, grid);
  const bh = snap(h, grid);
  pRect(ctx, bx - grid, by - grid, bw + grid * 2, bh + grid * 2, border, grid);
  pRect(ctx, bx, by, bw, bh, fill, grid);
  if (topHighlight) pRect(ctx, bx, by, bw, grid, topHighlight, grid);
  if (bottomShadow && bh > grid * 2) pRect(ctx, bx, by + bh - grid, bw, grid, bottomShadow, grid);
}

// Placa metálica dinâmica (nunca embutir texto fixo na estrutura da parede!)
export function drawSignPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor: string,
  text: string,
  textColor = '#FEF3C7',
  blink = 1,
) {
  const sx = snap(x, 3);
  const sy = snap(y, 3);
  const sw = snap(w, 3);
  const sh = snap(h, 3);
  pBox(ctx, sx, sy, sw, sh, '#1a1721', OUT, borderColor, '#2b2833', 3);
  // Rebites nos 4 cantos (3x3)
  pRect(ctx, sx + 3, sy + 3, 3, 3, '#4b4859', 3);
  pRect(ctx, sx + sw - 6, sy + 3, 3, 3, '#4b4859', 3);
  pRect(ctx, sx + 3, sy + sh - 6, 3, 3, '#4b4859', 3);
  pRect(ctx, sx + sw - 6, sy + sh - 6, 3, 3, '#4b4859', 3);

  ctx.save();
  ctx.globalAlpha = blink;
  const fontSize = text.length <= 16 ? 12 : text.length <= 20 ? 11 : 10;
  ctx.font = \`bold \${fontSize}px "JetBrains Mono", monospace\`;
  ctx.textAlign = 'center';
  const lx = Math.round(sx + sw / 2);
  const ly = Math.round(sy + sh - 7);
  ctx.fillStyle = '#0a080d';
  ctx.fillText(text, lx, ly + 1, sw - 12);
  ctx.fillStyle = textColor;
  ctx.fillText(text, lx, ly, sw - 12);
  ctx.restore();
}`;

export const DS_MASTER_PROMPT = `Você está criando arte em CÓDIGO (Canvas 2D TypeScript/JavaScript) para o jogo UNDERMARKET — Nova Liberdade.
PROIBIDO gerar ou referenciar novas imagens raster: desenhe 100% proceduralmente mantendo coerência total com a direção visual aprovada.

REGRAS OBRIGATÓRIAS DO DESIGN SYSTEM:
1. Ambiente 100% subterrâneo brasileiro (abóbada de basalto, treliças de aço, concreto e alvenaria — NUNCA céu aberto ou sol).
2. Grade de pixel intencional:
   - Fachadas e rua: múltiplos de 3px usando snap(v, 3).
   - Interiores, móveis, cabines e props: múltiplos de 2px usando snap(v, 2).
   - Contorno externo escuro padrão: #141013 (arquitetura/props) ou #141017 (personagens) — evitar #000000 puro.
3. Paleta oficial (use exatamente estes tokens base):
   - Paredes & Aço: #2b2833, #2e2938, #3e3a4a, #4b4859, #635d73, #1c1a24, #221f2d
   - Madeira & Bronze: #4a2e1f, #63402c, #8c5a38, #a37b36, #b5934e, #5c361c
   - Acentos & Luzes: #E29A3C (âmbar), #f5b041 (piloto), #FEF3C7 (filamento), #50C8C2 (ciano CRT), #7cc447 (verde), #f05d4e (coral D04), #DC2626 (alerta)
   - Toldos: Carmesim (#8f2d28 / #661c18), Petróleo (#245257 / #17363a), Musgo (#3b5724 / #253816)
4. Escala Humana Obrigatória:
   - Protagonista canônico mede 24×44 px (Cabeça 12×12, Tronco 16×14, Pernas 14×17, âncora footY).
   - Na rua, o personagem usa scale = 2.0 (88px de altura); loja 1-andar tem height = 159–162px (+ platibanda 27–30px); porta = 57×99px.
5. Placas e Letreiros: NUNCA desenhar letras em blocos de pixel estáticos. Desenhar placa vazia com drawSignPlate() e renderizar o texto via parâmetro em bold "JetBrains Mono", monospace >= 10px com maxWidth.
6. Textos & Nitidez HiDPI: Sempre preparar o canvas com syncHiDpiCanvas(canvas, ctx, logicalW, logicalH), manter ctx.imageSmoothingEnabled = false durante os retângulos e style={{ imageRendering: 'auto' }} no <canvas>.
7. Sombreamento em 2–3 tons chapados por material + micro-detalhes arquitetônicos (frisos de alvenaria, rebites 3×3, cano de drenagem, medidor de luz, lambe-lambe, iluminação localizada). Gradiente apenas em feixes/cones de luz com globalCompositeOperation = 'lighter'.
8. Separação em camadas: para interiores ou cenários, aceitar flags { bg, furniture, npc, lights } para permitir Y-sort e oclusão limpa.

ENTREGÁVEL QUE QUERO DE VOCÊ:
- Entregue uma função TypeScript pura e tipada, usando snap(), pRect(), pBox(), drawSignPlate(), sem dependências externas, pronta para plugar em Canvas 2D e passar na Auditoria Visual de 10 pontos.`;
