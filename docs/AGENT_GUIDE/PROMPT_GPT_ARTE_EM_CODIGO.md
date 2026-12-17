# PROMPT MESTRE & GUIA VISUAL EM CÓDIGO — UNDERMARKET (Nova Liberdade)

> **Como usar este arquivo:** anexe este `.md` inteiro (ou copie e cole todo o conteúdo) no **GPT** ou **Codex** sempre que for pedir fachadas, interiores, cenários parallax, props de rua/bancada ou animações em código Canvas 2D. No final há um **Template de Pedido Rápido** para você preencher só o que quer criar agora.

---

## 1. Papel da IA & Objetivo

Você está criando **arte modular 100% em código JavaScript/TypeScript (Canvas 2D)** para o jogo **UNDERMARKET — Nova Liberdade** (ficção pós-colapso com **brasilidade subterrânea**, pixel art 16-bit geométrica, câmera lateral/frontal ortogonal ou Top-Down `3/4` quando explicitamente solicitado).

**PROIBIDO:**
- Gerar imagens raster novas (`.png` / `.jpg`) como dependência — tudo nasce em funções Canvas 2D puras.
- Criar seu próprio boneco ou alterar proporções de personagens — o jogo já possui um sistema unificado (`drawUnifiedCharacter` em `24×44 px`).
- Desenhar céu aberto, sol, nuvens, árvores naturais ao ar livre ou horizonte externo.
- Embutir textos fixos (ex.: `"PADARIA"`, `"OFICINA"`, `"BOX 07"`) dentro de desenhos 1× estáticos.

---

## 2. Identidade Visual & Atmosfera ("Brasilidade Subterrânea")

O visual aprovado une **infraestrutura subterrânea pesada** (teto de basalto facetado, pilares de aço rebitados, tubulações aéreas, passarelas metálicas e turbinas de ventilação) com **arquitetura urbana popular brasileira**:
- Tijolinho aparente com variação sutil por bloco;
- Reboco desgastado e manchas de umidade/infiltração;
- Faixas de **azulejo azul e branco** na base de prédios e padarias;
- Toldos listrados em 2 tons, caixas d'água azuis de fibra no teto, aparelhos de ar-condicionado externos, tubos de PVC/ferro, prateleiras de venda, portas corta-fogo, portas de enrolar metálicas e luminárias arandelas com luz âmbar;
- **Vegetação apenas sob cultivo humano** (vasos, jardineiras, trepadeiras em sacada, estufas e hortas hidropônicas sob luz artificial/UV).

### Regras de Sombreamento e Traço
- **`ctx.imageSmoothingEnabled = false`** em todo desenho pixel/offscreen.
- Contornos escuros externos unificados (nunca usar `#000000` puro).
- Sombreamento em **2 a 3 tons chapados por material** (`shadow` + `base` + `topHighlight`).
- **Nunca** preencher paredes ou fachadas com gradientes suaves genéricos; usar gradientes radiais/lineares **somente** para cones de luz e halos com `globalCompositeOperation = 'lighter'` ou `'screen'`.
- Se usar textura com padrões repetidos (ex.: azulejos, tijolos), aplicar **sempre** `ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ... ctx.restore();` para nunca vazar pixels abaixo da calçada ou fora da parede.

---

## 3. Guia Completo de Cores Oficiais (`#HEX`)

Use exatamente os grupos abaixo (cores dessaturadas na arquitetura, reserva de saturação apenas para pontos focais e luzes):

### 3.1. Contornos, Caverna & Infraestrutura Escura
| Token | `#HEX` | Onde Usar |
| --- | --- | --- |
| Contorno Arquitetura / Props | `#141013` | Borda externa dura de fachadas, portas, placas, móveis e objetos |
| Contorno Personagem | `#141017` | Malha `24×44` de `unifiedCharacter.ts` |
| Fundo Profundo Caverna | `#17131E` / `#10131a` | Abóbada rochosa, nichos profundos, vãos internos escuros |
| Rocha Facetada (Base) | `#1a1d25`, `#21242c`, `#25262e`, `#2c2c34` | Facetas de pedra escavada em baixo contraste |
| Piso / Asfalto / Aço Escuro | `#1c1a24`, `#221f2d`, `#15171f` | Calçada base, chapas antiderrapantes, colunas de suporte |

### 3.2. Concreto, Alvenaria, Reboco & Materiais Brasileiros
| Token | `#HEX` | Onde Usar |
| --- | --- | --- |
| Alvenaria Escura D03 | `#2b2833`, `#2e2938`, `#3e3a4a`, `#4b4859` | Fachadas industriais/comerciais padrão, pilastras e frisos |
| Concreto Quente / Lajes | `#716b60`, `#a39a84`, `#565048`, `#343038` | Cornijas, marquises, batentes e meio-fio |
| Tijolo Aparente (Bloco) | `#79463a`, `#9d5743`, `#a85e47`, `#874737` | Prédios e casas de tijolinho (luz `#c37c59`, rejunte `#483934`) |
| Reboco Claro Desgastado | `#b3a084`, `#a59077`, `#c3af8e`, `#9f8971` | Casas e padarias rebocadas com manchas `#8b5a49` |
| Azulejo Brasileiro | `#c0b9a0`, `#a9ac99`, `#455978`, `#687a94` | Faixa inferior decorativa em prédios, cantinas e padarias |
| Painel Verde / Azul Industrial | `#445346` / `#69735d` e `#465663` / `#687783` | Edifícios modulares residenciais ou galpões metálicos |

### 3.3. Madeira, Metal, Cobre & Caixa d'Água
| Token | `#HEX` | Onde Usar |
| --- | --- | --- |
| Madeira Escura / Portas | `#4a2e1f`, `#63402c`, `#704025`, `#38292b` | Portas, batentes de vitrine, prateleiras e caixotes |
| Madeira Clara / Móveis | `#886448`, `#8c5a38`, `#a77b4e`, `#aa8157` | Bancos, balcões, tábuas e caixotes gastos |
| Latão / Bronze Envelhecido | `#a37b36`, `#b5934e`, `#d3ac60` | Corrimãos, maçanetas, ferragens e monumentos |
| Cobre / Ferro Oxidado | `#5c361c`, `#78350f`, `#805637` | Tubulações quentes, vigas de ferro-velho e ferrugem |
| Caixa d'Água de Fibra | `#294e78`, `#2f536d`, `#6786a0`, `#426d97` | Reservatório icônico nos telhados/platibandas |
| Aço / Canos / Tubulação | `#4b5158`, `#80838a`, `#31333d`, `#26252b` | Cano vertical de descida com abraçadeiras a cada `26px` (1×) |

### 3.4. Acentos, Luzes & Toldos
| Token | `#HEX` | Onde Usar |
| --- | --- | --- |
| **Âmbar Oficial** | **`#E29A3C`** / `#f5b041` | Acento principal do jogo, botões, letreiros quentes e pilotos |
| **Luz Quente / Filamento** | **`#FEF3C7`**, `#ffd47f`, `#d9933d`, `#b8762e` | Interior de arandelas, janelas acesas e lâmpadas |
| **Ciano Técnico / Intranet** | **`#50C8C2`**, `#3c848e`, `#67c4cb`, `#99d7c8` | Telas CRT, terminais públicos, metrô, sensores |
| **Verde Hidropônico / OK** | `#7cc447`, `#587236`, `#78924a`, `#374b28` | Estufas, hortas em janela, lixeiras e vegetação |
| **Coral D04 / Flores** | `#f05d4e`, `#bd6757`, `#dc8473` | Acentos residenciais D04 e flores em jardineiras |
| **Toldos (2 tons alternados)** | Carmesim `#8f2d28` / `#661c18` · Creme `#d5b899` / `#a58c74` · Petróleo `#245257` / `#17363a` | Faixas verticais de `9px` (1×) ou `9px` (3px grid) com sombra inferior |

> ⚠️ **Evitar cores fora da paleta:** nada de verde neon `#00FF00`, magenta `#FF00FF`, azul-céu `#87CEEB` ou tons pastéis lavados.

---

## 4. Tamanhos, Escalas & Proporções Normativas

### 4.1. Regra de Ouro de Escala (`1× Offscreen → 2× no Mundo`)
O protagonista e todos os NPCs do UNDERMARKET já têm tamanho fixo no motor (`unifiedCharacter.ts`):
- **Personagem lógico base (`1×`):** **`24 × 44 px`**
  - Cabeça: `12 × 12` (`y = 1..12`)
  - Tronco: `16 × 14` (`y = 13..26`)
  - Pernas: `14 × 17` (`y = 27..43`)
  - Âncora obrigatória no chão: **`footY`** (centro-inferior).
- **Personagem na rua (`scale = 2`):** **`48 × 88 px`** desenhados na tela.

Portanto, existem **duas formas válidas** de desenhar arquitetura e objetos para bater 100% com o Davi de **`88 px`** na rua:

1. **Padrão A — Canvas Offscreen `1×` blitado em `2×` no mundo (Recomendado para alto detalhe estilo GPT):**
   - Desenhe em buffer offscreen `1×` com pixels inteiros de `1 px` e blite no mundo com `scale = 2` e `ctx.imageSmoothingEnabled = false`.
   - **Proporções obrigatórias em `1×`** (ao multiplicar por `2×` casam perfeitamente com os `88 px` do Davi):

| Elemento | Medida em `1×` (Offscreen) | Medida Real na Rua (`2×`) | Observação |
| --- | --- | --- | --- |
| **Personagem referência** | `24 × 44 px` | `48 × 88 px` | Nunca recriar no código; usar `drawUnifiedCharacter()` |
| **Porta padrão (madeira/metal)** | `24–30 × 46–50 px` | `48–60 × 92–100 px` | Davi (`88 px`) **precisa caber** entrando pela porta sem bater a cabeça! |
| **Pé-direito de 1 andar** | `60–72 px` | `120–144 px` | Cada pavimento extra adiciona `+58 a +64 px` em `1×` |
| **Fachada Comercial 1 andar** | Largura `110–160 px` · Altura `78–92 px` | `220–320 × 156–184 px` | + platibanda/caixa d'água/AC de `14–22 px` (`1×`) |
| **Casa Térrea / Quiosque** | Largura `90–120 px` · Altura `78–96 px` | `180–240 × 156–192 px` | Mínimo `78 px` (`156 px` em `2×`) para o personagem não ficar maior que a casa |
| **Sobrado / Prédio 2–5 andares** | Altura `140–344 px` | `280–688 px` | Prédios residenciais grandes do D04/D06 |
| **Placa de Letreiro (Vazia)** | `w = 60..130 px` · `h = 14..18 px` | `120..260 × 28..36 px` | Retornar `signRect` para o jogo escrever em HiDPI |
| **Toldo Comercial** | `h = 10–14 px` | `20–28 px` | Sempre abaixo da placa, nunca tampando o texto |
| **Bancos (Madeira / Metal)** | `44–48 × 19–22 px` | `88–96 × 38–44 px` | Altura do assento ~`10–12 px` (`1×`) alinhada ao joelho do personagem |
| **Poste de Luz de Rua** | `16–20 × 74–88 px` | `32–40 × 148–176 px` | Ilumina acima da linha das portas |
| **Lixeira / Hidrante / Balizador** | `16–18 × 24–28 px` / `8 × 24 px` | `32–36 × 48–56 px` | Props baixos de calçada |
| **Terminal Público / Máquina** | `23–30 × 39–48 px` | `46–60 × 78–96 px` | Altura próxima da cintura/peito (`~40 px` em `1×`) |
| **Caixotes / Tambor / Jardineira** | `24–40 × 18–26 px` | `48–80 × 36–52 px` | Nunca obstruir totalmente uma porta |

2. **Padrão B — Desenho direto em tela na grade `3px` (Rua) ou `2px` (Interior):**
   - Já trabalha direto na escala final da tela usando `snap(v, 3)` para rua/fachadas (`162 px` loja, `57×99 px` porta) ou `snap(v, 2)` para interiores.

> 📌 **Dica Importante:** Se você produzir sprites no **Padrão A (`1×` offscreen + blitado em `2×`)**, mantenha as portas com **pelo menos `48 px` de altura em `1×`** (`96 px` na tela) e casas térreas com **pelo menos `80 px` de altura em `1×`** (`160 px` na tela), garantindo encaixe exato com o Davi de `88 px`.

---

## 5. Contratos Técnicos Obrigatórios (Para Passar na Auditoria)

1. **Performance 60 FPS — Separar Estático de Dinâmico:**
   - Tudo que for pesado (`bricks`, `plaster`, `flecks`, `rockFace` facetado) **DEVE** ser desenhado uma única vez num **Offscreen `<canvas>` cacheado**.
   - A função `drawFrame(ctx, ...)` de 60 FPS só faz: `ctx.drawImage(offscreenCanvas, ...)` + elementos vivos (turbinas girando `fan(cx, cy, r, angle)`, varal balançando, faíscas, luzes `lighter`/flicker, letreiros HiDPI).
2. **Placas 100% Vazias no Offscreen + Texto em HiDPI:**
   - Nunca escrever texto fixo dentro da imagem offscreen (`1×`) com fontes minúsculas (`6px`/`8px`).
   - Cada edificação ou placa direcional retorna uma lista de áreas de letreiro:
     ```ts
     export interface DynamicSignSlot {
       id: string;
       x: number; // relativo à origem do asset (em 1x ou lógico)
       y: number;
       w: number;
       h: number;
       defaultText: string;
       defaultTag?: string;
       textColor: string;
     }
     ```
   - O renderizador de UI/HUD do jogo preenche esses retângulos na camada HiDPI com `bold "JetBrains Mono", monospace` (`>= 10px` reais na tela, com `maxWidth`), permitindo **5 idiomas** e **nome customizado da loja do jogador**.
3. **Fundos Parallax Tileáveis (`% tileW`) para Ruas de `4000px+`:**
   - Não hardcodar cenário em largura única fixa de `1380px`.
   - Exportar em 3 camadas repetíveis horizontalmente que recebem `camX` e `viewportW`:
     - **`L0` (`0.12x`)**: Teto de basalto irregular + rocha escura distante.
     - **`L1` (`0.35x`)**: Pilares de aço, dutos horizontais, passarelas e turbinas de ventilação (`fan` animável).
     - **`L2` (`0.60x`)**: Prédios e galerias distantes em baixo contraste (nunca disputar atenção com a rua na frente).
4. **Âncora Consistente:**
   - Todo prédio, prop e NPC usa âncora **`bottom-left`** ou **`footY` (centro-base)** apoiada na linha da calçada `groundY`.
   - Fundos parallax usam **`top-left` `(0, 0)`**.
5. **Interiores (Quando Solicitados):**
   - Sempre separados em 4 camadas explícitas (`{ bg, furniture, npc, lights }`) para suportar **Y-Sorting** (`actor.footY`) e oclusão (ex.: balcão desenhado após o atendente para cobrir as pernas; ou mesa em Top-Down `3/4`).
   - Se a cena for **Corte Lateral Frontal**, nunca misturar projeção isométrica/top-down. Se for **Top-Down `3/4`**, incluir `walkableRect` e `colliders[]` explícitos.
6. **Decorações & Props Urbanos Interativos (`src/engine/streetPropsProcedural.ts`):**
   - Toda decoração interativa de rua deve ser declarada com `InteractiveStreetPropDef` (`id`, `logicalW`, `logicalH`, `interactionKind`, `promptLabel`, `approachRadius`, `interactHitbox` em `1×`) e cacheada em offscreen `1×` para blit em `2×`.
   - **Renderização em 2 Passagens (Oclusão Real):** separar `backCanvas` (desenhado **antes** do personagem: encosto/assento do banco, tronco, poste) e `frontCanvas` + partículas/luzes/placas (desenhados **depois** do personagem: braços frontais de bancos cobrindo lateral das pernas sentadas, cones `lighter`, letreiros HiDPI).
   - **Bancos Sentáveis (`interactionKind: 'sit'`):** declarar `seatSlots[]` (`{ id, offsetX, footOffsetY, pose: 'seated_front', facing }`) alinhados ao assento em `y = H - 12` (`1×`), permitindo sentar com `[E]` ou clique e levantar com movimento/`[E]`.
   - **Árvores & Cultivo Subterrâneo (`interactionKind: 'grow_tree'`):** **PROIBIDO** desenhar árvore solta sem vaso/floreira e sem arco/haste de iluminação artificial UV/âmbar + tubulação de irrigação. Incluir efeito animado ao regar/alternar cultivo.
   - **Postes & Equipamentos (`toggle_light`, `terminal`, `vending`, `rummage`, `valve`, `sign`):** expor disjuntor/estado `powered` para suportar eventos de apagão e usar `signSlots[]` vazios no `1×` para placas direcionais em HiDPI.

---

## 6. Indicações por Distrito (Nova Liberdade — Para Dar Personalidade Certa)

| Distrito | Profundidade | Atmosfera, Arquitetura & Materiais | Acentos & Props Típicos |
| --- | --- | --- | --- |
| **D01 · Armazéns & Abastecimento** | `-40m` | Silos de grãos, docas internas, vigas pesadas de aço, pontes rolantes e hortas UV suspensas. | Verde folha `#7cc447`, lona militar, caixotes empilhados, balanças de carga, dutos de luz refletida. |
| **D02 · Residencial Superior (Elite)** | `-95m` | Concreto polido e claro, grades limpas, jardins bem cuidados, guaritas do Conselho. | Ciano administrativo `#50C8C2`, latão limpo `#d3ac60`, luminárias simétricas, azulejo preservado. |
| **D03 · Comércio & Serviços (Principal)** | `-150m` | **Rua do Box 07:** mistura intensa de oficinas, ferro-velho, barracas de caldo/espeto, bares e metrô. | Âmbar `#E29A3C`, toldos listrados, placas de metal rebitadas, lambe-lambes, medidores de luz, fiação entre postes. |
| **D04 · Moradias & Convivência** | `-205m` | **Bairro brasileiro subterrâneo:** sobrados de tijolo, prédios `ED.` com varandas, caixa d'água azul, padaria, cine 16mm e teatro. | Coral `#f05d4e`, tijolo `#9d5743`, reboco `#b3a084`, azulejo, roupas no varal, samambaias em vasos. |
| **D05 · Segurança & Indústria** | `-260m` | Muros blindados, portões de enrolar fechados, torres de vigia, dutos de vapor e oficinas pesadas. | Aço `#465663`, faixas de alerta amarelo/preto, vermelho alerta `#DC2626`, armários técnicos, giroflex. |
| **D06 · Bairros Operários** | `-320m` | Moradias compactas, vielas estreitas, umidade nas paredes, encanamento exposto, cantinas simples. | Cobre oxidado `#805637`, reboco manchado, cabos improvisados, lâmpadas falhando (flicker), poças d'água. |
| **D07 · Infraestrutura Profunda & Usina** | `-380m` | Turbinas gigantes, dessalinizadora, bombas hidráulicas de cobre e concreto maciço sob calor intenso. | Turbinas giratórias, vapor denso, manômetros ciano/âmbar, passarelas elevadas com grade de ferro. |

---

## 7. Rubrica de Auditoria Visual (10 Pontos Obrigatórios)

Antes de enviar o código final, cheque você mesmo estes 10 itens:
1. **Zero céu aberto / sol** (100% subterrâneo com teto rochoso ou estrutural).
2. **Escala casada com Davi (`24×44` → `88 px` na rua)** e portas `>= 48 px` em `1×` (`96 px` em `2×`).
3. **Grade consistente** (`1×` inteiro para cache offscreen `2×` OU `snap 3px / 2px` direto).
4. **Contorno escuro `#141013`** (sem `#000000` puro).
5. **Sombreamento em blocos de 2–3 tons** (gradiente apenas em luz `lighter`/`screen`).
6. **`ctx.clip()` em texturas repetidas** (azulejos, tijolos e rocha não vazam da borda).
7. **Placas vazias + `signRects`** (zero texto hardcoded `6px/8px`; texto dinâmico em `JetBrains Mono`).
8. **Cache offscreen para texturas pesadas** (desempenho suave a 60 FPS).
9. **Fundos com repetição parallax (`camX`) e contraste menor que a rua da frente**.
10. **Brasilidade subterrânea respeitada** (paleta `#HEX` oficial + materiais reconhecíveis sem clichê neon roxo).

---

## 8. Template de Pedido Rápido (Copie, Preencha e Cole Junto Acima)

```text
Seguindo integralmente o GUIA VISUAL & DESIGN SYSTEM EM CÓDIGO (UNDERMARKET) anexado/acima:

O QUE QUERO QUE VOCÊ CRIE AGORA:
- Tipo de asset: [Fachada Comercial | Edifício Residencial D04 | Fundo Parallax | Interior em Camadas | Props de Rua/Bancada | Efeito/Animação]
- Nome e função no jogo: [Ex: "Clínica Subterrânea do D04" ou "Fundo Parallax do Distrito 06 (Operários)"]
- Distrito / Profundidade: [Ex: D03 Comércio / D04 Moradias / D06 Operários]
- Padrão de escala: Padrão A (Canvas offscreen 1× estático cacheado + blitado em 2× no mundo com porta >= 48px em 1×)
- Largura e altura desejadas em 1×: [Ex: 160 × 96 px para loja 1 andar, ou 220 × 210 px para prédio de 3 andares]
- Elementos obrigatórios na cena/fachada: [Ex: azulejo na base, toldo listrado, placa vazia com signRect retornado, janela iluminada, caixa d'água azul, vaso de planta, tubo lateral]
- Formato de entrega:
  1. Função JavaScript/TypeScript pura usando ES Modules, sem imagens externas e sem criar arquivo characters.js;
  2. Cache em canvas offscreen 1× para partes estáticas + método de renderização dinâmica separada para luzes/animação e preenchimento das placas (signRects) em HiDPI.
```
