# GUIA MESTRE DO GAME & DIREÇÃO VISUAL — UNDERMARKET

> **Documento Canônico Unificado (Visão do Jogo + Direção de Arte + Estilo dos Assets)**  
> **Público:** Criador, programadores, artistas, Codex, Antigravity e demais agentes de IA.  
> **Última atualização:** 12/12/2026

---

## 1. Visão Geral & Universo (Lore de Nova Liberdade)

* **Nome:** **UNDERMARKET — O Mundo de Baixo**
* **Gênero:** Simulação de loja de sucata, restauração e barganha em balcão + exploração lateral 2D + sobrevivência econômica leve (**sem combate**, desafio baseado em caixa curto, peças, reputação, confiança e tempo).
* **Cenário:** **Nova Liberdade**, maior cidade subterrânea da região (~9.000 habitantes), escavada por grandes tuneladoras militares entre 2030 e ~2110 após a guerra (2030–2040) e o aquecimento/alagamento extremo da superfície.
* **Protagonista:** **Carvalho Jr.** (~19 anos; primeiro nome escolhido pelo jogador, sobrenome fixo `Carvalho`). Herdou recentemente a pequena oficina/loja **Box 07 (`Reparos e Consertos dos Carvalhos`)** no Distrito 03 e o apartamento **Bloco B-04 · Apto 12** no Distrito 04.
* **Economia & Energia:**
  * Moeda oficial: **Cr$ / $PML (Placa Monetária de Liberdade)** com âncora em `1 dia de trabalho regular = 50 Cr$`. Sem impostos (sistema de contribuição).
  * Energia por placas solares na superfície; uma Dessalinizadora 24h consome ~60% da energia total. Quedas de luz e cortes de água nos níveis inferiores (D5–D7) alimentam tensões e boletins de rádio.
  * Comunicação por rádio de torre e intranet subterrânea local (sem internet global).

### Os Sete Distritos de Nova Liberdade

| Distrito | Função | Status Atual no Jogo |
| :--- | :--- | :--- |
| **D1** | Armazéns, abastecimento e celeiros | Em construção (visível no Elevador e Mapa) |
| **D2** | Elite residencial e Conselho Administrativo | Em construção (visível no Elevador e Mapa) |
| **D3** | **Coração Comercial:** Box 07, Ferro-Velho, Oficina, Doca, Lixão, Bar, Barracas, Arena de Boxe, Praça Central, Estação Metrô D03 e 2 Elevadores | **Jogável (`src/engine/engine.js`)** |
| **D4** | **Convivência e Moradias:** Bairro residencial familiar, Bloco B-04 (Sua Casa), Padaria, Praça, Consultório, Cinema/Teatro, Bar Familiar, Estação Metrô D04 e Elevador D04 | **Jogável (`src/scenes/District04Scene.tsx`)** |
| **D5** | Segurança, hospital, laboratório e fábricas | Em construção (visível no Elevador e Mapa) |
| **D6** | Bairros operários populosos (mais afetados por cortes de água) | Em construção (visível no Elevador e Mapa) |
| **D7** | Maquinários, tuneladoras e Dessalinizadora | Em construção (visível no Elevador e Mapa) |

---

## 2. Loop Principal de Gameplay

1. **Atendimento & Inspeção no Balcão (`ShopInteriorCanvas.tsx` + `ClientDialogueModal.tsx` + `ExpandedMatModal.tsx`):**
   * Clientes vêm **vender sucata/lotes**, **comprar da vitrine** ou **pedir reparo**.
   * **Lupa** revela condição (`broken`, `worn`, `good`, `mint`), autenticidade e estimativa de custo vs. lucro pós-reparo; **Scanner** detecta falhas internas.
   * **Diálogo Ramificado (`dialogueData.ts`):** Tópicos e escolhas com tags `<kw>TERMO</kw>` ajustam `mood`, `affinity` e memória (`NpcRelationship`), podendo liberar peças extras com coletores (`scrapClaimed`).
   * **Barganha (`tradeEngine.ts`):** Até 3 tentativas por cliente influenciadas por humor, estrelas de reputação (`+5%` por estrela) e afinidade. Se `mood <= 0`, o cliente abandona o balcão (`-10` pts de reputação).
2. **Bancada de Reparo & Preparo (Box 07):**
   * **Limpeza**, **Solda** (consome Suprimento), **Troca de Peça** (consome Peça), **Etiquetadora** e **Embaladora** agregam valor antes de colocar o item na **Vitrine** via **Terminal PC (`PcTerminalModal.tsx`)**.
3. **Exploração, Mercados & Cenas Fixas:**
   * **D03 (`engine.js`):** Compra de suprimentos/peças/ferramentas e venda nas bancas (`MarketStallScene.tsx`), Arena de Boxe (`BoxingArenaScene.tsx` — modo espectador/apostas ou luta), conversas de rua (`StreetDialogueModal.tsx`).
   * **Transportes & D04:** Mini-Trem (`TrainCarriageScene.tsx` D03 ↔ D04) e Elevador Vertical (`ElevatorScene.tsx` D1–D7) dão acesso ao bairro residencial (`District04Scene.tsx`) e à sua quitinete (`PlayerHomeScene.tsx` — dormir/avançar tempo, café, rádio e cartas do avô).

---

## 3. Regras Invioláveis de Mundo & Identidade

1. **ZERO CÉU / 100% SUBTERRÂNEO:** Nunca desenhar céu aberto, sol, nuvens ou horizonte urbano. Toda cena mostra rocha, lajes, vigas, dutos, passarelas ou luz natural canalizada por túneis refletores.
2. **Brasilidade Subterrânea:** Evitar clichê genérico cyberpunk neon roxo. Usar referências brasileiras populares adaptadas ao subsolo: tijolinho aparente, reboco gasto, azulejo, caixa d'água azul de fibra, cobogó, toldo listrado, varal de roupas, letreiros em português (`pt-BR` como idioma base).
3. **Janelas & Vegetação:** Janelas mostram interiores quentes, corredores ou túneis; plantas aparecem apenas em cultivo artificial (canteiros, vasos, floreiras suspensas, trepadeiras em calhas).
4. **Enquadramento da Loja (`sua_loja`):** Cliente **frontal, imóvel, sem braços/pernas visíveis**, com objeto separado apoiado no tapete; PC à esquerda, porta com visor à esquerda, vitrine central, estoque ao fundo, bancada à direita e ferramentas embaixo.

---

## 4. Paleta Canônica, Tipografia & UI Industrial

### Paleta Oficial (HEX)
* **Fundações (Frio/Industrial):** `#09070E` (Negro Profundo), `#131826` (Azul-Marinho Base), `#1E293B` (Aço Azulado), `#2B3447` (Chapa Metálica), `#334155` (Concreto Armado), `#141013` / `#111625` (Contorno Pixel Art).
* **Iluminação & Vida Urbana (Quente):** `#FEF3C7` (Filamento Luz), `#F59E0B` / `#E29A3C` (Âmbar Nova Liberdade), `#B45309` (Madeira/Ferrugem), `#451A03` (Couro/Sombra), `#E8D7B6` (Creme/Marfim).
* **Tecnologia, Cultivo & Alerta:** `#50C8C2` / `#57C8C5` (Ciano CRT/Dados), `#7CC447` (Verde Hidropônico), `#DC2626` / `#991B1B` (Vermelho Alerta/Carmesim).

### Tipografia (`index.html`)
* **`Pixelify Sans`:** Títulos, placas de fachadas, letreiros e botões principais.
* **`JetBrains Mono`:** Créditos (`Cr$`), relógio, métricas, displays e terminais CRT.
* **`Plus Jakarta Sans`:** Textos longos, descrições de itens e boletins.

### Padrão de Interface (UI)
* Painéis em chapas escuras (`linear-gradient(180deg, #1C1825 0%, #120F17 100%)`), bordas metálicas/cobre (`#8F4A1E` / `#C87834`) com rebites nos 4 cantos (`#D97724`).
* Diálogos ancorados no **rodapé** para manter a cena de fundo visível sem blur excessivo.

---

## 5. Estilo Visual dos Assets (Guia Unificado)

| Categoria | Pasta Oficial | Padrão Obrigatório | Regra de Ouro |
| :--- | :--- | :--- | :--- |
| **Objetos e Refinos (4 níveis)** | `public/sprites/objetos/` | **2D 100% Frontal Ortográfico** (`1x1`, `1x2`, `2x1`, `1x3`, `2x2`) | Contorno `#111625`, **zero** fumaça/faísca congelada, **zero** texto dentro do sprite; 4 estágios visuais (`N0 Sucata` → `N3 Obra-Prima Carvalho`). |
| **Decorações de Rua (Estilo Monumento)** | `public/sprites/rua/` | Pixel art 16-bit frontal side-scroller alinhada a `monumento_trabalhadores.png` | Contorno `#141013`, pedra ardósia chanfrada, latão oxidado com pátina verde, PNG transparente limpo; proporção real (`naturalWidth / naturalHeight`). |
| **Fachadas & Prédios (Modelo Híbrido)** | `public/sprites/d04/` (e `fachadas/` p/ D03) | PNG transparente recortado de folhas `2×2` sobre fundo branco + **placa de letreiro vazia** | **Zero texto pintado pela IA.** O nome do estabelecimento é desenhado em código sobre a placa escura vazia para suportar `customShopSign` e os 5 idiomas. |
| **Mercados & Retratos de Banca** | `public/sprites/mercados/` | Ilustrações dedicadas de cada banca + retrato de mercador | Consumido por `MarketStallScene.tsx`. |
| **NPCs Nível 1 (Corpo Inteiro / Rua)** | `src/engine/playerSprite.js`, `engine.js`, `District04Scene.tsx` | **Estilo Gustavo Viselner:** esguio (`1:5.5` a `1:6`, `48–54px`), rosto limpo com olhos de 2 pixels, identidade por cabelo e camadas de roupa | Proibido boneco retangular sem proporção ou cabeçudo ("chibi"). |
| **NPCs Nível 2 (Retratos em Close / Diálogos)** | `src/components/PixelSprites.tsx` | **Estilo Retro Adventure / LucasArts:** busto `48×48`+ em **moldura rústica diegética** (madeira ou aço rebitado) | Iluminação chiaroscuro dramática, expressão marcante e adereço único (ex.: lupa na lapela, óculos cibernéticos, rato na cartola). |

---

## 6. Índice dos Documentos Detalhados

* **Design & Regras:**
  * [`docs/design/UNDERMARKET_SPEC.md`](./design/UNDERMARKET_SPEC.md) — Lore completa, cronologia, economia `$PML` e regras invioláveis.
  * [`docs/design/STYLE_GUIDE_DIRECAO_DE_ARTE_E_DESIGN.md`](./design/STYLE_GUIDE_DIRECAO_DE_ARTE_E_DESIGN.md) — Paleta, iluminação cônica, backlight e direção visual.
  * [`docs/design/DIRECAO_VISUAL_NPCS.md`](./design/DIRECAO_VISUAL_NPCS.md) — Especificação do Sistema Dual de NPCs (Rua vs. Retratos).
  * [`docs/design/DIRECAO_VISUAL_OBJETOS_PARA_CRIACAO.md`](./design/DIRECAO_VISUAL_OBJETOS_PARA_CRIACAO.md) — Direção dos objetos 16-bit e os 8 objetos-âncora.
  * [`docs/design/GDD_CENAS_FIXAS_TRANSPORTES_E_EVENTOS.md`](./design/GDD_CENAS_FIXAS_TRANSPORTES_E_EVENTOS.md) — Trem, Elevadores, Arenas, Teatro e Cenas Fixas.
  * [`docs/design/GDD_OBJETOS_E_REFINOS.md`](./design/GDD_OBJETOS_E_REFINOS.md) — Mecânica de evolução de refinos N0–N3.
  * [`docs/design/GDD_SISTEMA_LICENCAS_REPAROS_ETIQUETADOR.md`](./design/GDD_SISTEMA_LICENCAS_REPAROS_ETIQUETADOR.md) — Licenças, bancada, reparos e etiquetagem.
* **Catálogos & Planejamento:**
  * [`docs/catalogos/CATALOGO_MESTRE_311_ITENS.md`](./catalogos/CATALOGO_MESTRE_311_ITENS.md)
  * [`docs/catalogos/CATALOGO_MESTRE_DE_OBJETOS_GRID.md`](./catalogos/CATALOGO_MESTRE_DE_OBJETOS_GRID.md)
  * [`docs/catalogos/CATALOGO_VISUAL_NPCS.md`](./catalogos/CATALOGO_VISUAL_NPCS.md)
  * [`docs/catalogos/IDEIAS_E_MECANICAS.md`](./catalogos/IDEIAS_E_MECANICAS.md)
* **Rastreio & Guia Técnico:**
  * [`docs/DIARIO_DE_MUDANCAS.md`](./DIARIO_DE_MUDANCAS.md) — Histórico cronológico obrigatório de todas as alterações.
  * [`docs/AGENT_GUIDE/README.md`](./AGENT_GUIDE/README.md) — Guia rápido para Codex, agentes de IA e desenvolvedores.
