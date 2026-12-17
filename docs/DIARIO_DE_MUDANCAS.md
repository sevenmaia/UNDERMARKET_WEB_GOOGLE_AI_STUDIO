# Diário de Mudanças & Rastreio de Bugs — UNDERMARKET

## [2026-12-17 00:26] — Superfície V2 (+31 → 148), Deploy Studio na Vercel & Sync GitHub
- **Pedido:** Integrar `undermarket_superficie_v2.zip` na Biblioteca, fazer o deploy do Studio, organizar e subir tudo no GitHub atualizando o diário com economia de tokens.
- **Mudança:**
  - Extraído `surfaceBuildings.js` para [`src/engine/proceduralBuildings/`](src/engine/proceduralBuildings/index.ts) + [`surfaceBuildings.d.ts`](src/engine/proceduralBuildings/surfaceBuildings.d.ts), expandindo `core.d.ts` e `index.ts` com as 7 animações da Superfície (`wheel`, `scan`, `beacon`, `level`, `gateSteel`, `shutter`, `lift`) → **148 estruturas/fachadas modulares (`D01`–`D07` + `SUP`)** além dos **36 veículos/armas** (`#/codigo/veiculos-armas`) e **13 props urbanos interativos** (`#/codigo/sprites`).
  - Atualizados [`src/library/CodeFacadesAndWorldsPage.tsx`](src/library/CodeFacadesAndWorldsPage.tsx) (`Superfície V2` e filtro `SUP`) e [`src/library/libraryCatalog.ts`](src/library/libraryCatalog.ts) (`code-fachadas` = `154`).
  - Executado deploy de produção do Studio (`dist-library/`) na Vercel (`dpl_21YyTwU36fDEbggSWFZTwAHjcpCd`, status `READY` em `https://undermarket-studio-criacao.vercel.app`, `PROD_HTTP=200`) e sincronizado repositório completo com `origin/main`.
- **Arquivos:** `src/engine/proceduralBuildings/surfaceBuildings.js`, `src/engine/proceduralBuildings/surfaceBuildings.d.ts`, `src/engine/proceduralBuildings/core.d.ts`, `src/engine/proceduralBuildings/lot1Buildings.d.ts`, `src/engine/proceduralBuildings/index.ts`, `src/library/CodeFacadesAndWorldsPage.tsx`, `src/library/libraryCatalog.ts`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` com 0 erros (`dist/biblioteca.html=False`, `dist/referencias=False`, `dist-library/biblioteca.html=True`, `dist-library/index.html=True`), `http://localhost:3002/biblioteca.html` HTTP `200`, produção `https://undermarket-studio-criacao.vercel.app` HTTP `200`.

## [2026-12-17 00:01] — Favelas, Habitações, Infra, Circulação, Ferrovias (+59 → 117) + Veículos & Armas (36)
- **Pedido:** Auditar e integrar os 7 pacotes únicos recém-enviados (`undermarket_habitacoes.zip`, `undermarket_favela_v1_1.zip`, `undermarket_infraestrutura.zip`, `undermarket_circulacao.zip`, `undermarket_ferrovias.zip`, `undermarket_objetos_v1_1.zip`, `undermarket_armas_v2_1_(1).zip` + `undermarket_armas_v2_1_danos.csv`), descartando `undermarket_favela_v1_1_(1).zip` por ser duplicata SHA-256 idêntica.
- **Mudança:**
  - Extraídos os módulos `.js` para [`src/engine/proceduralBuildings/`](src/engine/proceduralBuildings/index.ts) (`housingBuildings.js`, `favelaBuildings.js`, `infraBuildings.js`, `circulationBuildings.js`, `railBuildings.js`) com `.d.ts` irmãos e suporte às novas animações (`slidingGate`, `liftDeck`, `railSignal`, `fan guard`) em [`index.ts`](src/engine/proceduralBuildings/index.ts), subindo para **117 estruturas modulares (`D01`–`D07`)**.
  - Criado o motor [`src/engine/proceduralObjects/`](src/engine/proceduralObjects/index.ts) (`vehiclesObjects.js`, `weaponsObjects.js`, `weaponsCombat.js`, `palette.js` + `.d.ts`) expondo **12 veículos/máquinas em até 4 vistas** (excluindo os 3 IDs de armas substituídos pela v2.1) e **24 armas com tabela de dano, cooldown, alcance, efeitos pixelados e status `stun`/`burn`**.
  - Atualizada `#/codigo/fachadas` em [`src/library/CodeFacadesAndWorldsPage.tsx`](src/library/CodeFacadesAndWorldsPage.tsx) com os 13 lotes + filtro `D07`, criada a página dedicada `#/codigo/veiculos-armas` em [`src/library/CodeVehiclesWeaponsPage.tsx`](src/library/CodeVehiclesWeaponsPage.tsx) (estande de tiro/ataque interativo `[Espaço]` + garagem de veículos) e atualizados `src/library/LibraryApp.tsx` e `src/library/libraryCatalog.ts`.
- **Arquivos:** `src/engine/proceduralBuildings/*`, `src/engine/proceduralObjects/*`, `src/library/CodeFacadesAndWorldsPage.tsx`, `src/library/CodeVehiclesWeaponsPage.tsx`, `src/library/LibraryApp.tsx`, `src/library/libraryCatalog.ts`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` + check `http://localhost:3002/biblioteca.html`.

## [2026-12-16 21:44] — Integração Completa dos Lotes 1, 3, 4A, 4B, 6 e Expansão Produtiva (+42 Fachadas → 58 no Studio)
- **Pedido:** Integrar todos os 6 novos pacotes únicos baixados do GPT (`undermarket_lote1.zip`, `undermarket_lote3_v1_3.zip`, `undermarket_lote4a.zip`, `undermarket_lote4b.zip`, `undermarket_lote6.zip`, `undermarket_expansao_produtiva.zip`) na Biblioteca e no motor procedural.
- **Mudança:**
  - Extraídos 6 módulos `.js` para [`src/engine/proceduralBuildings/`](src/engine/proceduralBuildings/) (`lot1Buildings.js`, `lot3Buildings.js`, `lot4aBuildings.js`, `lot4bBuildings.js`, `lot6Buildings.js`, `productiveBuildings.js`) com declarações `.d.ts` irmãs e expansão de `core.d.ts`.
  - Atualizado [`src/engine/proceduralBuildings/index.ts`](src/engine/proceduralBuildings/index.ts) registrando **58 fachadas modulares (`1× → 2×`)** dos distritos **D01–D06**, mais suporte completo às novas animações (`punchBag`, `marqueeBulbs`, `terminalBlink`, `miniTrain` com vagão `106×31` cacheado, `liftCar` + `liftIndicators`, `waterBubbles`, `reelSpin`) e propriedade `alwaysOn` para iluminação independente durante Apagão (Cofre / Servidores).
  - Atualizada a página [`src/library/CodeFacadesAndWorldsPage.tsx`](src/library/CodeFacadesAndWorldsPage.tsx) (`#/codigo/fachadas`) com filtros para os 8 lotes (`Lote 3`, `Lote 1`, `Lote 2`, `Lote 4A`, `Lote 4B`, `Lote 6`, `Expansão`, `Base V2`), distritos `D01`–`D06` e paginação leve (12 cards iniciais + expandir todos) mantendo fluidez a 60 FPS; `src/library/libraryCatalog.ts` atualizado (`count: 64`).
- **Arquivos:** `src/engine/proceduralBuildings/*`, `src/library/CodeFacadesAndWorldsPage.tsx`, `src/library/libraryCatalog.ts`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` + conferência do Studio em `http://localhost:3002/biblioteca.html`.

## [2026-12-16 19:16] — Catálogo Modular de Fachadas (Lote 2 + Base V2) Integrado no Studio
- **Pedido:** Enviar lista ordenada de criação de fachadas para o GPT e integrar os pacotes aprovados direto na Biblioteca (`#/codigo/fachadas`), aplicando os refinos técnicos no motor do jogo.
- **Mudança:**
  - Extraídos os módulos puros de `undermarket_lote2.zip` (`palette.js`, `core.js`, `lot2-buildings.js`) e `undermarket_arte_v2.zip` (`v2Architecture.js`) para [`src/engine/proceduralBuildings/`](src/engine/proceduralBuildings/) com declarações estritas `.d.ts` (`palette.d.ts`, `core.d.ts`, `lot2Buildings.d.ts`, `v2Architecture.d.ts`).
  - Criado runtime unificado [`src/engine/proceduralBuildings/index.ts`](src/engine/proceduralBuildings/index.ts) expondo as **16 fachadas modulares (`6 Lote 2 + 10 Base V2`)** com os refinos aplicados:
    - **Halos sem recorte artificial:** `lightSlots` desenhados fora do `ctx.clip()` do prédio para derramar luz suavemente na calçada e vielas, enquanto animações estruturais (`fan`, `vapor`, `laundry`, `irrigation`, `growGlow`) seguem confinadas ao prédio.
    - **Modo Apagão & Metadados Completos:** cache `1×` separado para `lights: true/false` e `getProceduralBuildingMeta()` sempre retornando `doorRects`, `signRects`, `lightSlots` e `motionSlots`.
    - **Suporte a escala flexível & auditoria:** blit `2×`, `1×` (prédio inteiro) ou `fitScale` dos cards, overlay verde/ciano para aberturas (`doorRects`) e letreiros (`signRects`) HiDPI `JetBrains Mono`.
  - Atualizada a página [`src/library/CodeFacadesAndWorldsPage.tsx`](src/library/CodeFacadesAndWorldsPage.tsx) (`#/codigo/fachadas`) com palco de rua jogável com o Davi real (`drawUnifiedCharacter` `24×44`), filtros por Lote (`Lote 2` / `Base V2` / `Todos`) e Distrito (`D02`/`D03`/`D04`/`D06`), Zoom `2×` vs `1×`, toggle Apagão, campo de placa global, leitura automática da porta sob o Davi e 16 cards individuais com placas editáveis e trecho copiável.
  - Atualizados `src/library/libraryCatalog.ts` (`code-fachadas` para `count: 22`) e `src/library/library.css`.
- **Arquivos:** `src/engine/proceduralBuildings/*`, `src/library/CodeFacadesAndWorldsPage.tsx`, `src/library/libraryCatalog.ts`, `src/library/library.css`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` + verificação do Studio em `http://localhost:3002/biblioteca.html`.

## [2026-12-16 18:31] — Decorações Urbanas Interativas em Código (Postes, Árvores UV, Bancos & Equipamentos)
- **Pedido:** Refinar em código os objetos de decoração urbana (postes, árvores sob cultivo subterrâneo, bancos e mobiliário) já preparados para interação real no jogo.
- **Mudança:**
  - Criado [`src/engine/streetPropsProcedural.ts`](src/engine/streetPropsProcedural.ts) com 13 props procedurais cacheados em buffer `1×` e renderizados em `2×` em **2 passagens (`drawStreetPropBack` → personagem → `drawStreetPropFront`)** para oclusão correta e cones de luz `lighter`:
    - **Postes (`poste_duplo_praca`, `poste_industrial_rua`, `balizador_calcada`)** com disjuntor e alternância de iluminação (prontos para apagão).
    - **Árvores & Cultivo Subterrâneo (`arvore_praca_uv`, `arvore_vaso_galeria`, `canteiro_hidroponico`)** com arco/haste UV, tubulação de irrigação, floreira com azulejo e gotas animadas ao acionar.
    - **Bancos Sentáveis (`banco_madeira_praca`, `banco_metal_estacao`)** com `seatSlots[]` (`esq`/`dir`), pose `seated_front` e camada frontal de braços para oclusão natural sobre o personagem.
    - **Equipamentos (`terminal_intranet`, `maquina_bebidas`, `lixeira_sucata`, `hidrante_pressao`, `placa_setor_dinamica`)** com partículas de interação, tampa articulada e placa vazia renderizada em HiDPI `JetBrains Mono`.
  - Atualizada a aba **`Sprites & Props em Código`** em `src/library/CodeMotionSpritesNpcsPage.tsx` com a **Praça Interativa Jogável** (andar com `A/D`, interagir com `E` ou clique no Canvas, simular apagão, depurar hitboxes/assentos e editar letreiro da placa ao vivo) + cards individuais comparando cada prop com o Davi.
  - Documentado o contrato na seção 6 do item técnico de [`docs/AGENT_GUIDE/PROMPT_GPT_ARTE_EM_CODIGO.md`](docs/AGENT_GUIDE/PROMPT_GPT_ARTE_EM_CODIGO.md) e atualizado `count` em `src/library/libraryCatalog.ts`.
- **Arquivos:** `src/engine/streetPropsProcedural.ts`, `src/library/CodeMotionSpritesNpcsPage.tsx`, `src/library/libraryCatalog.ts`, `src/library/library.css`, `docs/AGENT_GUIDE/PROMPT_GPT_ARTE_EM_CODIGO.md`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` com 0 erros (`dist-library/biblioteca.html = True`, `dist/biblioteca.html = False`, `dist/referencias = False`); servidor local `http://localhost:3002/biblioteca.html` respondeu HTTP `200`.

## [2026-12-16 17:47] — Prompt Mestre e Guia Visual em `.md` para GPT / Codex
- **Pedido:** Organizar um prompt completo em `.md` com guia visual, tabela de cores, tamanhos e indicações para enviar ao GPT/Codex manter coerência nas criações em código.
- **Mudança:** Criado [`docs/AGENT_GUIDE/PROMPT_GPT_ARTE_EM_CODIGO.md`](docs/AGENT_GUIDE/PROMPT_GPT_ARTE_EM_CODIGO.md) consolidando as regras de brasilidade subterrânea, paleta `#HEX` oficial (contorno, rocha, concreto, tijolo, reboco, azulejo, madeira, caixa d'água e acentos), tabela de tamanhos em `1×` offscreen e `2×` no mundo (`24×44` → `88 px`, portas `>= 48 px` em `1×`), contratos de cache offscreen + `ctx.clip()` + `signRects` para texto HiDPI + parallax tileável, indicações por distrito (`D01`–`D07`), rubrica de 10 pontos e template de pedido rápido.
- **Arquivos:** `docs/AGENT_GUIDE/PROMPT_GPT_ARTE_EM_CODIGO.md`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Validação:** Verificado arquivo criado e executado `cmd /c "npx tsc --noEmit"` com 0 erros.

## [2026-12-16 17:38] — Design System & Guia Visual em Código na Biblioteca (Fluxo Codex / GPT)
- **Pedido:** Parar de gerar imagens e criar na Biblioteca um guia completo em código (Design System, fachadas, interiores, fundos/cenários, animações, sprites e NPCs) com prévia visual, blocos copiáveis, prompts e lista de melhorias para produzir novos assets com Codex/GPT mantendo coerência visual e permitindo auditoria.
- **Mudança:**
  - Criados [`src/library/codeDesignTokens.ts`](src/library/codeDesignTokens.ts) (paleta oficial em 6 grupos clicáveis, regras de escala `3px`/`2px`/`24×44`, kit de primitivas copiável, Prompt Mestre e rubrica de auditoria visual em 10 pontos) e [`src/library/codeArtRenderers.ts`](src/library/codeArtRenderers.ts) (renderizadores Canvas 2D 100% procedurais sem novas imagens).
  - Criados [`src/library/CodeGuideShared.tsx`](src/library/CodeGuideShared.tsx) (`CopyActionButton`, `CrispShowcaseCanvas` com `syncHiDpiCanvas` e `CodeRecipePanel` com abas Código Real / Prompt Codex/GPT / O que Melhorar), [`src/library/CodeDesignSystemPage.tsx`](src/library/CodeDesignSystemPage.tsx), [`src/library/CodeFacadesAndWorldsPage.tsx`](src/library/CodeFacadesAndWorldsPage.tsx) e [`src/library/CodeMotionSpritesNpcsPage.tsx`](src/library/CodeMotionSpritesNpcsPage.tsx).
  - Adicionado novo grupo **`Design System & Código (Codex / GPT)`** no topo de `src/library/libraryCatalog.ts`, rotas em `src/library/LibraryApp.tsx` (com `#/codigo/design-system` como entrada padrão) e estilos `.ds-*` em `src/library/library.css`.
  - Documentado o padrão oficial em `docs/AGENT_GUIDE/DESIGN_SYSTEM_CODIGO.md`.
- **Arquivos:** `src/library/codeDesignTokens.ts`, `src/library/codeArtRenderers.ts`, `src/library/CodeGuideShared.tsx`, `src/library/CodeDesignSystemPage.tsx`, `src/library/CodeFacadesAndWorldsPage.tsx`, `src/library/CodeMotionSpritesNpcsPage.tsx`, `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `src/library/library.css`, `docs/AGENT_GUIDE/DESIGN_SYSTEM_CODIGO.md`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` com 0 erros (`dist-library/biblioteca.html = True`, `dist/biblioteca.html = False`, `dist/referencias = False`); servidor local `http://localhost:3002/biblioteca.html` respondeu HTTP `200`.

## [2026-12-16 17:16] — Textos nítidos em HiDPI e legibilidade em todas as cenas do jogo
- **Pedido:** Corrigir textos borrados, serrilhados e ilegíveis em quase todas as cenas do jogo (como placas `D3 · COMÉRCIO (-150m)`, `CAP. 6` e botões de andar truncados no elevador).
- **Mudança:**
  - Criado `src/engine/canvasCrisp.ts` (`syncHiDpiCanvas`) para dimensionar o backing buffer dos `<canvas>` 2D à resolução física real da tela (`css * devicePixelRatio`, até `2.5x`) mantendo `ctx.imageSmoothingEnabled = false` para pixel art nítida e coordenadas lógicas preservadas via `ctx.setTransform(...)`.
  - Removido `image-rendering: pixelated` / `crisp-edges` dos elementos `<canvas>` em `src/styles/styles.css` (`.um-canvas` e `.um-train-main-canvas`), `src/scenes/MenuBackgroundCanvas.tsx`, `src/scenes/District04Scene.tsx`, `src/scenes/PlayerHomeScene.tsx` e `src/scenes/ShopInteriorCanvas.tsx`, substituindo por `image-rendering: auto` para evitar serrilhado vetorial nos textos.
  - Aplicado `syncHiDpiCanvas` em `ElevatorScene.tsx`, `TrainCarriageScene.tsx` (ajustando `getCanvasPointerCoords` para o tamanho lógico), `BoxingArenaScene.tsx` (preservando `hiDpi.scaleX`/`hiDpi.scaleY` no reset do screen shake), `District04Scene.tsx` e `PlayerHomeScene.tsx` (com `aspectRatio: '1024 / 540'` no CSS), além de ajuste de arredondamento e DPR `2.5x` em `src/engine/engine.js` e `src/scenes/ShopInteriorCanvas.tsx`.
  - Substituídos rótulos pequenos/ambíguos em `Pixelify Sans` (ex.: onde `C` parecia `O`, `5` parecia `8` e `07` parecia `01`) e fontes `< 10px` por `JetBrains Mono` com tamanhos legíveis; ampliado o painel esquerdo `ANDARES D1–D7` em `ElevatorScene.tsx` removendo o corte `.slice(0, 6)` dos nomes dos distritos.
- **Arquivos:** `src/engine/canvasCrisp.ts`, `src/styles/styles.css`, `src/scenes/MenuBackgroundCanvas.tsx`, `src/scenes/ElevatorScene.tsx`, `src/scenes/TrainCarriageScene.tsx`, `src/scenes/BoxingArenaScene.tsx`, `src/scenes/District04Scene.tsx`, `src/scenes/PlayerHomeScene.tsx`, `src/engine/engine.js`, `src/scenes/ShopInteriorCanvas.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build"` concluído com 0 erros (`dist/biblioteca.html = False`, `dist/referencias = False`); servidor local `http://localhost:3000/` respondeu HTTP `200`.

## [2026-12-15 16:50] — Pose sentada voltada para o bartender e regras visíveis na Biblioteca
- **Pedido:** Ao sentar no balcão, o personagem deve olhar para o bartender; guardar regras simples de interação na Biblioteca para evitar repetir o erro.
- **Mudança:** `unifiedCharacter` recebeu a pose `seated_back`, preservando anatomia, roupa e escala do personagem-base. Os assentos do balcão e o cliente ali usam essa pose; os assentos da mesa mantêm `seated_front`. A definição de cada assento agora inclui direção/pose. A página do Bar Abrigo apresenta “Regras de interação para novas salas”; as mesmas regras foram registradas na direção artística oficial.
- **Arquivos:** `src/engine/unifiedCharacter.ts`, `src/library/BarAbrigoStudioPage.tsx`, `docs/AGENT_GUIDE/DIRECAO_ARTISTICA_UNIFICADA.md`, este diário.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` com 0 erros. Inspeção visual no estúdio local mostrou personagem e cliente do balcão de costas para a câmera, voltados ao bartender. Deploy `dpl_C6i6R6Fi9HsPVwdmHMfxrLoKecdh` READY em `https://undermarket-studio-criacao.vercel.app`.

## [2026-12-15 16:42] — Bar Abrigo: balcão e bancos separados, móveis alinhados e assentos clicáveis
- **Pedido:** Corrigir balcão com bancos embutidos, cliques sem interação e desnível visual entre bar e mesas; permitir sentar nos assentos visíveis.
- **Mudança:** Criados `balcao_sem_bancos.png` e `banco_balcao.png` a partir da arte aprovada. O balcão, a mesa comunitária e seus bancos agora compartilham a mesma faixa visual do piso; a mesa dupla sobreposta foi retirada da composição. Quatro assentos livres têm posição e clique declarados, dois à mesa e dois no balcão; `E` senta no mais próximo, movimento/`E` levanta. O personagem usa `seated_front` e a ordem de desenho adequada a cada móvel. A regra de interação foi atualizada na direção artística oficial.
- **Arquivos:** `public/sprites/interiores/bar_abrigo/balcao_sem_bancos.png`, `public/sprites/interiores/bar_abrigo/banco_balcao.png`, `src/library/BarAbrigoStudioPage.tsx`, `docs/AGENT_GUIDE/DIRECAO_ARTISTICA_UNIFICADA.md`, este diário.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` com 0 erros. Estúdio local em `http://localhost:3005/biblioteca.html#/estudio/bar-abrigo`: inspeção visual de mesa/balcão alinhados e teste de clique nos dois tipos de assento. Deploy `dpl_5r9S3jURwVuVcxh5w38LH671SMtm` READY em `https://undermarket-studio-criacao.vercel.app`.

## [2026-12-15 16:32] — Banco interativo no Bar Abrigo
- **Pedido:** Fazer a arte interagir com a mecânica, como no simulador jogável de NPCs: sentar em uma cadeira real do cenário com visual coerente.
- **Mudança:** O banco direito do sprite `mesa_dupla.png` ganhou posição de assento e distância de aproximação. `E`, clique no banco ou botão do estúdio sentam/levantam o personagem; caminhar também levanta. Sentado, ele usa `seated_front` e é desenhado antes do móvel para que tampo e banco façam a cobertura visual. Ocultar os móveis desfaz o assento. A regra de assentos interativos entrou na direção artística oficial.
- **Arquivos:** `src/library/BarAbrigoStudioPage.tsx`, `docs/AGENT_GUIDE/DIRECAO_ARTISTICA_UNIFICADA.md`, este diário.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` com 0 erros. No estúdio local, teste visual confirmou posição no banco e cobertura pelo móvel; tecla `E` levantou o personagem. Deploy `dpl_DXpqavxRdQuen3Pr4bXVt3PuLpCn` READY em `https://undermarket-studio-criacao.vercel.app`.

## [2026-12-15 15:59] — Direção artística unificada e auditoria visual no Bar Abrigo
- **Pedido:** Preservar a identidade artística aprovada em imagens, sprites e código; comparar personagens, comércio e cenários na composição real, com instruções persistentes para Codex e Gemini.
- **Mudança:** Criada a fonte oficial `docs/AGENT_GUIDE/DIRECAO_ARTISTICA_UNIFICADA.md` com referências, regras, parâmetros observados e pendências verificadas. `AGENTS.md`, `GEMINI.md` e o guia de interiores apontam para ela. O Bar Abrigo recebeu comparação visual das referências de personagem e comércio no estúdio. A auditoria identificou pessoas pintadas nos JPGs de teatro/ópera/cinema, enquanto os NPCs controláveis usam `drawUnifiedCharacter`; esses elementos ainda exigem validação artística e separação futura em camadas.
- **Arquivos:** `docs/AGENT_GUIDE/DIRECAO_ARTISTICA_UNIFICADA.md`, `AGENTS.md`, `GEMINI.md`, `docs/AGENT_GUIDE/GUIA_CODEX_INTERIORES_E_ESTUDIO.md`, `src/library/BarAbrigoStudioPage.tsx`, este diário.
- **Validação:** `cmd /c "npx tsc --noEmit && npm run build:studio && npm run build"` concluído com 0 erros; estúdio local em `http://localhost:3003/biblioteca.html` respondeu HTTP 200; deploy de produção `dpl_39Wua7hsU7q6hvx1Ahk4TrskGd9A` READY em `https://undermarket-studio-criacao.vercel.app`. Aprovação artística pendente do usuário.

## [2026-12-13 21:55] — Centro Cultural D04 Interativo (Pátio Foyer + 3 Auditórios com Personagem de Costas)
- **Responsável:** Coordenador / Antigravity
- **Pedido:** Montar na Biblioteca o Pátio Interno com as 3 salas aprovadas (Teatro, Ópera e Cine 16mm) reutilizando o mesmo auditório base com variações e garantindo que o personagem olhe de costas para o palco enquanto assiste.
- **O que foi mudado:**
  - `public/sprites/interiores/centro_cultural/`: salvas as 4 artes 16-bit (`1344×756`, proporção `16:9` nativa): `patio_foyer.jpg`, `sala_opera.jpg`, `sala_teatro.jpg` e `sala_cine16mm.jpg`.
  - `src/library/libraryCatalog.ts`: cadastradas as 4 cenas em `SALAS_INDEPENDENTES` (disponíveis na galeria e no `+ Acervo UNDERMARKET` do Montador de Cenas) e atualizado o item `studio-teatro-baixa`.
  - `src/library/TheaterStudioPage.tsx`: reescrita completa da página `#/estudio/teatro-da-baixa` com transição entre **Pátio Interno (`foyer`)** (tapete caminhável `A/D`, placas dinâmicas em código `TEATRO` / `ÓPERA` / `CINE 16MM` nas molduras vazias, clique ou `[E]` na porta para entrar, 3 NPCs clicáveis com diálogo: **Dona Helena**, **Clara** e **Seu Augusto**) e os **3 Auditórios (`teatro`, `opera`, `cine16mm`)** (desenho proporcional sem esticar com pan parallax suave, notas/cintilação de tochas/tremulação de película 16mm por sala, cortinas animadas `[C]`, luzes `[L]`, aplausos `[E]`, música procedural e protagonista sempre usando `back_idle` quando parado ou sentado `[S]` para assistir voltado para o palco).
- **Arquivos afetados:** `public/sprites/interiores/centro_cultural/*`, `src/library/TheaterStudioPage.tsx`, `src/library/libraryCatalog.ts`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build` (`dist/` com `1619` módulos, livre de `referencias/` e `biblioteca.html`), `npm run build:studio` (`dist-library/` com `1596` módulos e `sala_opera.jpg` presente), HTTP `200` em `http://localhost:3002/` e deploy `READY` em `https://undermarket-studio-criacao.vercel.app` concluídos com saída `0`.

## [2026-12-13 21:40] — Artes Conceituais do Centro Cultural D04 (Pátio Foyer + Auditório em 3 Variações)
- **Responsável:** Coordenador / Antigravity
- **Pedido:** Criar primeiro em imagem um Pátio Interno com 3 salas (Ópera, Teatro e Cine 16mm) reutilizando o mesmo auditório base com variações no palco e corrigindo a visão da plateia para olhar de costas rumo ao palco recuado.
- **O que foi mudado:**
  - `public/referencias/centro_cultural/`: salvas as 4 artes conceituais 16-bit (`patio_cultural_foyer.jpg` com bilheteria, café e 3 portas de placas vazias; `sala_auditorio_opera.jpg` com palco recuado, orquestra e plateia estritamente de costas; `sala_auditorio_teatro.jpg` e `sala_auditorio_cine16mm.jpg` mantendo exatamente o mesmo auditório e alterando apenas o palco e a luz).
  - Artifact visual `centro_cultural_conceitos.md` gerado para aprovação do usuário antes de alterar qualquer código de cena.
- **Arquivos afetados:** `public/referencias/centro_cultural/patio_cultural_foyer.jpg`, `sala_auditorio_opera.jpg`, `sala_auditorio_teatro.jpg`, `sala_auditorio_cine16mm.jpg`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Inspeção visual via `read_file` nas 4 imagens confirmou 100% de consistência arquitetônica, zero texto embutido, zero céu aberto externo e plateia voltada exclusivamente para o palco; nenhum arquivo `.ts`/`.tsx`/`.css` foi modificado nesta etapa.

## [2026-12-13 21:25] — Cine & Teatro da Baixa (D04) em Ângulo Lateral Parallax (`#/estudio/teatro-da-baixa`)
- **Responsável:** Coordenador / Antigravity
- **Pedido:** Criar cena do Cine & Teatro na Biblioteca inspirada na interação da Arena de Boxe combinada ao ângulo lateral parallax com palco recuado, cortinas vermelhas e orquestra da referência enviada.
- **O que foi mudado:**
  - `src/library/theaterAudio.ts`: sintetizador procedural Web Audio com temas dedicados para `orquestra`, `acustico`, `cinema16mm` e `peca`, além de SFX de aplausos (`playApplauseSfx`) e cortinas (`playCurtainSfx`).
  - `src/library/TheaterStudioPage.tsx`: construída cena Canvas 2D `960×540` (proporção exata `16:9` via `.sb-canvas`) com 5 camadas de parallax lateral (teto subterrâneo + refletores, palco recuado clássico com colunas e holofote pixelado, cortinas de veludo carmesim animadas `[C]`, fileira traseira de poltronas com plateia reativa, corredor caminhável `A`/`D` + `Shift` com opção de sentar `[S]` e fileira de primeiro plano). Inclui 4 atrações animadas (`1` Orquestra da Baixa com maestro/tímpanos/violoncelos/violinos/metais, `2` Sons da Baixa Trio Acústico, `3` Cinema 16mm com rolo antigo projetado na tela e `4` Peça Teatral "Crônicas do Subsolo") e 3 NPCs clicáveis com diálogo (**Clara**, **Seu Augusto** e **Dona Helena**).
  - `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `src/library/library.css`: registrada a página `studio-teatro-baixa` em **Estúdio · Laboratórios ao Vivo** e estilização `.th-*`.
- **Arquivos afetados:** `src/library/theaterAudio.ts`, `src/library/TheaterStudioPage.tsx`, `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `src/library/library.css`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build` (`dist/` com `1619` módulos, livre de `referencias/` e `biblioteca.html`), `npm run build:studio` (`dist-library/` com `1596` módulos), HTTP `200` em `http://localhost:3002/` e deploy `READY` em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 21:08] — Correção de Proporção (`aspect-ratio`) e Barra de Status no Montador de Cenas
- **Responsável:** Coordenador / Antigravity
- **Pedido:** Corrigir cenário/personagem visualmente espremidos no Montador de Cenas.
- **O que foi mudado:**
  - `src/library/library.css` e `src/library/SceneBuilderLabPage.tsx`: criada a classe `.sb-canvas` sem o `aspect-ratio: 960 / 420` fixo herdado de `.pg-canvas`, aplicando `aspectRatio: "${viewW} / ${viewH}"` dinâmico (`4:3` em Top-Down `800×600` e `16:9` em Parallax `960×540`); movido o `.pg-hud-overlay` para `.sb-status-bar` acima do palco e adicionado fundo escuro no rótulo da camada selecionada no Canvas para evitar cortes e sobreposição.
- **Arquivos afetados:** `src/library/SceneBuilderLabPage.tsx`, `src/library/library.css`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build` (`dist/` limpo), `npm run build:studio` (`dist-library/`), HTTP `200` em `http://localhost:3002/` e deploy `READY` em `https://undermarket-studio-criacao.vercel.app` concluídos com saída `0`.

## [2026-12-13 20:51] — Montador Interativo de Cenas (Parallax, Top-Down 3/4, Camadas & Colisões)
- **Responsável:** Coordenador / Antigravity
- **Pedido:** Criar uma seção na Biblioteca/Estúdio para montar cenas a partir de imagens base e elementos gerados no GPT (ou do acervo), suportando rua parallax, interior parallax e interior top-down com organização de camadas e desenho de linhas/áreas onde o personagem anda e não anda.
- **O que foi mudado:**
  - `src/library/sceneBuilderTypes.ts`: definidos modelos de dados (`SceneProjectData`, `SceneLayerItem`, `WalkLine`, `WalkArea`, `BlockZone`), solucionadores puros de colisão/movimento (`resolveSideScrollStep` com pisos, rampas e bloqueios; `resolveTopDownMove` com zonas caminháveis, bloqueios e deslize em paredes), 3 templates prontos (`Rua Parallax`, `Top-Down 3/4`, `Cena em Branco`), persistência segura em `localStorage` e export/import JSON.
  - `src/library/SceneBuilderLabPage.tsx`: criado editor visual Canvas 2D completo na rota `#/estudio/montador-de-cenas` com upload múltiplo e Drag & Drop direto do PC, gaveta de inserção rápida do acervo UNDERMARKET (`Fundos`, `Fachadas`, `Rua`, `Box 07`), arraste e redimensionamento proporcional (`drawW = Math.round(height * (naturalWidth / naturalHeight))`), controle de plano/parallax X/Y-Sorting/opacidade/espelhamento/Tile X, desenho interativo de linhas verdes (`[G]` + `Shift` para linha reta) e áreas bloqueadas vermelhas (`[B]`), Spawn (`[P]`), desfazer (`Ctrl+Z`) e alternância instantânea para teste jogável com qualquer NPC do catálogo (`[Tab]` + `WASD`/`Setas`/`Shift`).
  - `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `src/library/library.css`: integrada a página `studio-scene-builder` no grupo **Estúdio · Laboratórios ao Vivo** e estilização responsiva `.sb-*`.
- **Arquivos afetados:** `src/library/sceneBuilderTypes.ts`, `src/library/SceneBuilderLabPage.tsx`, `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `src/library/library.css`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build` (`dist/` com `1619` módulos e livre de `referencias/` e `biblioteca.html`), `npm run build:studio` (`dist-library/` com `1594` módulos), HTTP `200` em `http://localhost:3002/` e deploy `READY` em `https://undermarket-studio-criacao.vercel.app` concluídos com saída `0`.

## [2026-12-13 20:29] — Bar Abrigo D04 construído em camadas no Estúdio
- **Responsável:** Codex
- **Pedido:** Criar um comércio inspirado no Bar Abrigo da referência, mantendo os NPCs do jogo e separando a sala dos móveis para organizar a composição.
- **O que foi mudado:** Criada sala lateral vazia em `sala_vazia.jpg`; balcão, equipamentos, jukebox, prateleiras e duas mesas em PNGs transparentes separados. Nova página do Estúdio compõe as peças por coordenadas, desenha o letreiro e a luz em código e usa `drawUnifiedCharacter` para os NPCs. Botões permitem ocultar móveis/NPCs e ligar/desligar luzes. Sala vazia cadastrada na galeria. O protótipo descartado do mercado foi removido antes da publicação.
- **Arquivos afetados:** `public/sprites/interiores/bar_abrigo/*`, `src/library/BarAbrigoStudioPage.tsx`, `src/library/LibraryApp.tsx`, `src/library/libraryCatalog.ts`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Composição e alternância de móveis conferidas visualmente no Estúdio local; `npx tsc --noEmit`, `npm run build:studio` e `npm run build` concluídos com código 0.
- **Commit / Deploy:** Sem commit; deploy de produção concluído em `https://undermarket-studio-criacao.vercel.app` (`dpl_BBtvs1vdr9vz44ui4AyLWcct8c3x`).

## [2026-12-13 20:14] — Acervo de Inspiração Visual na Biblioteca (`public/referencias/inspiracao/` + 2 Páginas Novas)
- **Responsável:** Coordenador / Antigravity
- **Pedido:** Reunir os 35 elementos de cenas, fachadas, interiores e referências de `C:\Users\soare\Downloads\Nova pasta` dentro da Biblioteca para inspiração.
- **O que foi mudado:**
  - `public/referencias/inspiracao/`: copiados os `29` arquivos únicos novos (`23` JPGs e `6` GIFs animados) com nomes normalizados em ASCII, deduplicando os `6` arquivos já existentes e elevando a pasta para `36` itens (`ref_topdown_comodos_conectados.gif` passou a variante animada do item já existente).
  - `src/library/libraryCatalog.ts` e `src/library/LibraryApp.tsx`:
    - Página **`cen-inspiracao`** (`#/inspiracao/angulos-e-referencias` · *Inspiração · Câmera, UI & Atmosfera*) ampliada de `7` para `13` referências (variante GIF em `insp_topdown_comodos`, multi-nível industrial, passarela stealth, bunker, escadaria com mira e UI diegética de jornal/celular).
    - Nova página **`cen-inspiracao-fachadas`** (`#/inspiracao/fachadas-e-ruas` · *Inspiração · Fachadas & Ruas*) criada com `7` referências de fachadas residenciais, lojas com toldo/vitrine/letreiro, oficinas e avenidas pós-colapso.
    - Nova página **`cen-inspiracao-interiores`** (`#/inspiracao/cenas-e-interiores` · *Inspiração · Cenas & Interiores*) criada com `15` referências de quartos improvisados, escritórios/baias, salão de vitrines, estande de tiro, apartamentos em corte lateral, bar noturno, fliperama, teatro, orquestra e casas de show (incluindo `5` GIFs animados novos).
- **Arquivos afetados:** `public/referencias/inspiracao/*` (29 novos arquivos), `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build` (`dist/` com `1619` módulos e livre de `referencias/` e `biblioteca.html`), `npm run build:studio` (`dist-library/` com `1591` módulos e `36` itens em `dist-library/referencias/inspiracao/`), `http://localhost:3002/` + assets com HTTP `200`, e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 19:34] — Distrito 07 · Infraestrutura Profunda & Usina (-380m · 5.400px · 3 Camadas em Código 3px)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Avançar para o próximo distrito no laboratório multinível em código pixel art (`3px`).
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`: adicionado o **Distrito 07 · Infraestrutura Profunda & Usina (`-380m` · `5.400px`, 3 camadas navegáveis)** acessível pelo botão `D07 · Usina (-380m)`. Inclui 8 setores monumentais com escadas/ladders limpas nos vãos: **Elevador Profundo D07 (-380m)**, **Estação de Bombas & Filtros d'Água** (pistões hidráulicos animados), **Grande Cisterna & Reservatório Aquífero** (tanque panorâmico ciano com ondas e bolhas), **Galeria das Turbinas Hidrelétricas** (3 rotores girando com arcos elétricos), **Central de Controle & Telemetria**, **Núcleo Geotérmico "Coração de Nova Liberdade"** (fissura de magma abaixo da grade, anéis de resfriamento e brasas subindo), **Subestação de Alta Tensão (138kV)** e **Portão Selado · Setor Zero**, mais **7 membros da equipe técnica** circulando pelos 3 andares.
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 19:14] — Fix Crítico na Física de Escadas/Ladders e Reposicionamento Fora dos Letreiros (D05 & D06)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Corrigir escadas bugadas (que não subiam ou subiam e não desciam) e remover escadas/ladders posicionadas na frente dos letreiros dos prédios.
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`:
    - **Física de Escadas & Pontes corrigida:** ao entrar numa escada (`[W]` ou `[S]`), o personagem avança `6px` para dentro da rampa e só sai para `'platform'` quando ultrapassa o topo/base na direção do movimento (eliminando a expulsão imediata no 1º frame); pontes horizontais (`y1 === y2`) foram separadas das escadas diagonais para atravessar direto com `[A/D]` sem conflitar com `[W/S]`; ladders agora entram e saem automaticamente nos extremos ao segurar `[W]` ou `[S]`.
    - **Alinhamento & Zero Letreiro Tampado no D06:** todas as 20 escadas diagonais e 21 escadas verticais foram movidas exclusivamente para os **vãos entre prédios** (nenhuma cruza letreiros!) e alinhadas com 100% dos topos e bases dentro das plataformas reais de L1, L2 e L3.
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 18:50] — Distrito 06 · As Grandes Vielas Megamapa (15.200px · 4× Maior · Comércios, Arena Popular, Eventos & 27 Moradores)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Ampliar as Vielas (D06) para ser o maior distrito do mapa (pelo menos 4× maior), abrigando a maior parte da população com comércios simples/populares, arena popular e espaços de eventos.
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`: `D06_W` expandido para **`15.200px`** (`4×` o protótipo original) com **viewport culling** (`visible(x, w)`) mantendo 60 FPS em todos os **23 setores** e **3 andares contínuos** (10 trechos de 2º andar + 9 trechos de 3º andar interligados por pontes, 20 escadas e 19 escadas de marinheiro). Adicionados: **Camelódromo da Baixa** (Barbearia, Sapataria, Miudezas, Borracharia), **Arena Popular "O Buracão"** (ringue improvisado de luta livre/capoeira com lutadores treinando e arquibancada de caixotes), **Largo dos Eventos · Palco do Samba & Baile da Baixa** (bandeirinhas, paredão de som e luzes pulsando), **Cine Paredão Subterrâneo** (projetor jogando filme na parede de rocha), **Beco dos Espetinhos & Pastel**, **Cortiços Vila Esperança + Hortas de Laje (3º andar)**, **Feira do Rolo & Leilão Popular**, **Brechó Achados do Subsolo**, **Escolinha Comunitária & Biblioteca**, **Cortiços Pedra Branca (Bloco Leste)** e **Bar do Fim da Linha**, com **27 moradores circulando pelos 3 níveis**.
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 18:10] — Expansão Populosa do Distrito 06 (6.400px · 12 Setores · 14 Moradores nos 3 Andares)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Ampliar o Distrito 06 (Vielas) para refletir seu papel como um dos maiores distritos da camada, onde vive a maior parte da população de Nova Liberdade.
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`: `D06_W` expandido de `3.800px` para **`6.400px`** com 3 camadas verticais completas (5 trechos de 2º andar + 4 trechos de 3º andar interligados por pontes de madeira/ferro, 9 escadas e 9 escadas de marinheiro), **camada parallax de fundo (`0.28x`) com silhuetas iluminadas de milhares de moradias empilhadas na rocha**, **12 setores** (incluindo os novos **Praça dos Mutirões & Quadra**, **Salão & Cozinha Solidária**, **Cortiços Morro de Baixo + Rádio Comunitária "Voz da Baixa"**, **Padaria Pão da Caverna** e **Posto de Saúde Popular D06**) e **14 moradores patrulhando simultaneamente nos 3 andares**.
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 17:41] — Distrito 06 · Bairros Operários & Vielas Verticais (3.800px · 3 Camadas Navegáveis em Código 3px)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Após aprovação do conceito inicial do Distrito 05, avançar para o próximo distrito no laboratório multinível em código pixel art (`3px`).
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`: adicionado o **Distrito 06 · Bairros Operários & Vielas Verticais (`3.800px`, 3 andares/camadas totalmente navegáveis)** acessível pelo seletor superior (`D06 · Vielas (3 Camadas)`). Inclui 7 setores conectados por escadas de alvenaria, passarelas de madeira (2º andar), escadas de ferro, ponte alta do 3º andar e 4 escadas de marinheiro: **Metrô D06**, **Oficinas Populares**, **Bar do Zé Operário**, **Mercado Paralelo da Viela**, **Cortiços Operários (3 andares empilhados com caixas d'água e telhados corrugados)**, **Lavanderia Comunitária** (com vapores) e **Elevador Operário D06**, além de varais de roupas balançando, cordões de luzes da caverna e **4 NPCs patrulhando nos 3 níveis** (`Seu Zé Operário`, `Binho do Paralelo`, `Dona Marlene` no 2º andar e `Sérgio Eletricista` no 3º andar).
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 17:07] — Distrito 05 em 2 Partes + Estação de Trem de Mineração Animada + Forjas, Espelhos, Dutos & Tuneladora Gigante
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Ampliar a altura da cena do D05, adicionar uma Estação de Trem de Mineração em abóbada aberta com viagem animada sobre os trilhos levando à Parte 2 do distrito (forjas e fornalhas, espelhos gigantes de luz, grandes dutos de ventilação, esteiras de minério e máquina gigante de escavação).
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`: altura do viewport ampliada para `640px`, Parte 1 expandida para `5.800px` com a **Estação de Trem de Mineração** (`[E]` embarca no vagão com locomotiva, farol e fumaça), sequência animada cinematográfica nos trilhos (`drawTransitCutscene` com túneis em parallax rápido e faíscas) e **Parte 2 (`4.200px`, 2 camadas navegáveis)** contendo **Grandes Forjas & Fornalhas** (metal fundido despejando), **Espelhos Solares Gigantes** + **2 Dutos Monumentais de Ventilação** girando, **Esteiras de Minério** e a **Tuneladora Gigante "Tatu-05"** com roda cortadora rotativa escavando o paredão rochoso, além de 5 NPCs entre as duas partes.
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 16:59] — Expansão Monumental do Distrito 05 (4.800px · Prédios 3–4 Andares, Galpões, Comércio & Depósito de Sucatas)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Adicionar prédios maiores (3–4 andares), mais galpões industriais, comércio local e um Depósito de Sucatas no Distrito 05.
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`: expandido o Distrito 05 para `4.800px` com **9 setores de altura monumental (`336–486px`)** atrás das passarelas de 2º andar: Estação Metrô D05 + Torre, Quartel da Guarda N-5 (3–4 andares com sala de monitores panorâmica), **Cantina dos Operários**, **Grande Galpão da Fundição & Caldeiras**, **Loja de Peças & Ferramentas D05**, **Depósito de Sucatas D05** (com montanhas de ferro-velho e ponte rolante magnética animada), **Galpão Logístico & Tático** (3 andares), Acesso aos Dutos Selados e Torre do Elevador Industrial D05, mais 4 NPCs patrulhando em ambos os níveis.
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 16:48] — Protótipo em Escala Real do Distrito 05 (3.600px · 2 Camadas · Código 3px)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Focar em um único distrito em escala real de jogo (em vez de caixas pequenas), mantendo 100% código pixel art 3px e navegação multi-camadas.
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`: reconstruído focado exclusivamente no **Distrito 05 · Segurança & Indústria Pesada** em rua horizontal de `3.600px` com câmera suave, parallax da caverna em 3 camadas, personagem em escala real (`CHAR_SCALE = 1.95`, `~86px`), 6 setores completos (Metrô D05, Posto da Guarda N-5, Fundição & Caldeiras, Depósito Tático, Acesso aos Dutos Selados e Elevador Industrial), passarela superior navegável por escadas diagonais e 3 ladders, e 3 NPCs patrulhando em cima e embaixo com diálogo (`[E]`).
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 16:35] — Distritos Multi-Nível 100% em Código Pixel Art 3px (Sem Imagem de Fundo)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Converter o Lab de Distritos Multi-Nível (`D05`, `D06`, `D07`, `D01`) de imagem de fundo para renderização 100% em código pixel art procedural no estilo do jogo.
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`: removidas as imagens JPG de fundo e criados 4 renderizadores procedurais em grade `3px` com contornos `#141013` (`drawD05Industria`, `drawD06Vielas`, `drawD07Usina`, `drawD01Armazens`), com passarelas gradeadas, escadas diagonais e ladders desenhadas em pixel art, vapor animado, faróis de alerta piscando, turbina girando no D07, varais balançando no D06 e cones de luz volumétrica.
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 15:47] — Lab Jogável Multi-Nível de Distritos (Escadas Diagonais & Ladders · D05, D06, D07 e D01)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Aplicar os conceitos multi-camadas dos distritos diretamente em código jogável no Estúdio de Criação, permitindo andar em 2 a 3 níveis com escadas diagonais, pontes e ladders verticais.
- **O que foi mudado:**
  - `src/library/MultiTierDistrictLabPage.tsx`: criado o motor jogável de corte transversal multi-nível (`#/estudio/distritos-multinivel`) para **D05 (Indústria · 2 níveis)**, **D06 (Vielas · 3 níveis)**, **D07 (Usina · 3 níveis)** e **D01 (Armazéns · 2 níveis)**, com `Platform[]`, `DiagonalStair[]`, `VerticalLadder[]`, interpolação suave em escadas/ladders (`A/D`, `Shift`, `W/S`) e overlay visual de debug (`Plataformas & Escadas`).
  - `src/library/libraryCatalog.ts` e `src/library/LibraryApp.tsx`: registradas as rotas `#/estudio/distritos-multinivel` (`studio-multinivel-lab`) e `#/distritos/conceitos-multinivel` (`cen-distritos-multinivel`).
- **Arquivos afetados:** `src/library/MultiTierDistrictLabPage.tsx`, `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio`, `npm run build` e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 15:42] — Destravamento do retorno do quarto no Apto 12
- **Responsável:** Codex
- **Pedido:** Corrigir personagem preso entre sofá e rack após entrar na sala vindo do quarto, agravado pela nova escala.
- **O que foi mudado:** Ponto de retorno do quarto movido para uma área livre da sala; hitboxes do sofá e do rack ajustadas para deixar passagem compatível com o personagem ampliado.
- **Arquivos afetados:** `src/library/InteriorStudioLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** No Estúdio local, modo `Covers` confirmou espaço livre; quarto → sala, deslocamento para baixo e volta à porta oeste → quarto por `[E]` testados. `npx tsc --noEmit`, `npm run build:studio` e `npm run build` concluídos com código 0.
- **Commit / Deploy:** Sem commit; redeploy de produção concluído em `https://undermarket-studio-criacao.vercel.app` (`dpl_GkKtKmyvubRHp9Znb3E8dRbqJRQC`).

## [2026-12-13 15:39] — Pranchas Conceituais Multi-Nível dos Distritos (D01, D05, D06 e D07)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Desenhar os distritos faltantes já com arquitetura multi-camadas navegável (2 a 3 andares com escadas, pontes e passarelas, especialmente em vielas e indústrias) para aprovação visual antes de refinar e implementar.
- **O que foi mudado:**
  - `public/sprites/distritos/`: salvas as 4 pranchas panorâmicas multi-nível (`d01_armazens_conceito.jpg`, `d05_industria_conceito.jpg`, `d06_vielas_conceito.jpg`, `d07_usina_conceito.jpg`). O `D02` ficou pendente por limite temporário de cota de geração de imagem (`429 RESOURCE_EXHAUSTED`).
- **Arquivos afetados:** `public/sprites/distritos/*`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Arquivos salvos e inspecionados visualmente; sem impacto no código de build.

## [2026-12-13 15:36] — Escala dos personagens no Lab de interiores
- **Responsável:** Codex
- **Pedido:** Ajustar o tamanho do NPC/personagem no Apto 12 conforme captura do Estúdio.
- **O que foi mudado:** `CHAR_SCALE` do Lab elevado de `1.75` para `2.2` (personagem 24×44 passa de ~77 px para ~97 px). Área de colisão dos pés aumentada para acompanhar a largura do sprite; texto da interface atualizado.
- **Arquivos afetados:** `src/library/InteriorStudioLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Inspeção visual local da sala e do quarto com `Covers`; porta do quarto retornou à sala por `[E]`. `npx tsc --noEmit`, `npm run build:studio` e `npm run build` concluídos com código 0.
- **Commit / Deploy:** Sem commit; redeploy de produção concluído em `https://undermarket-studio-criacao.vercel.app` (`dpl_9WqJUBfvaswc8BtZDBdjV6rhbTBQ`).

## [2026-12-13 15:31] — Pôster da Copa 2034 e bandeira do Brasil no Apto 12
- **Responsável:** Codex
- **Pedido:** Na imagem da sala do Apto 12, trocar o pôster por comemoração do Brasil campeão da Copa de 2034 por 1 a 0 e acrescentar a bandeira brasileira na parede direita, preservando o restante.
- **O que foi mudado:** Arte da sala atualizada com pôster `BRASIL 1–0 · 2034` na parede norte e bandeira do Brasil na parede direita. Versão de cache da imagem alterada para `v=4` no Lab e na galeria.
- **Arquivos afetados:** `public/sprites/interiores/apto12_sala_rpg16.jpg`, `src/library/InteriorStudioLabPage.tsx`, `src/library/libraryCatalog.ts`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Inspeção visual da arte em 800×600; `npx tsc --noEmit`, `npm run build:studio` e `npm run build` concluídos com código 0.
- **Commit / Deploy:** Sem commit; redeploy de produção concluído em `https://undermarket-studio-criacao.vercel.app` (`dpl_DumUbQ5KaSLkeMpoToeqPkewgcsR`).

## [2026-12-13 15:26] — Portas distintas do quarto e da saída no Apto 12
- **Responsável:** Codex
- **Pedido:** Mostrar claramente onde ficam a porta do quarto e a porta de saída do apartamento.
- **O que foi mudado:** A arte da sala agora mostra duas portas fechadas e distintas: a oeste para o quarto e a sul para a saída. `RoomDef` recebeu dois hotspots separados; a saída retorna à galeria do Estúdio enquanto a integração ao jogo principal não ocorre. O retorno do quarto posiciona o personagem junto à porta oeste.
- **Arquivos afetados:** `public/sprites/interiores/apto12_sala_rpg16.jpg`, `src/library/InteriorStudioLabPage.tsx`, `src/library/libraryCatalog.ts`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Estúdio local: `Covers` conferido na sala; quarto → sala por `[E]` e saída sul → galeria por `[E]` testados. `npx tsc --noEmit`, `npm run build:studio` e `npm run build` concluídos com código 0.
- **Commit / Deploy:** Sem commit; redeploy de produção concluído em `https://undermarket-studio-criacao.vercel.app` (`dpl_4wd7g4rm3tKaKhNQHhukuczvpR6o`).

## [2026-12-13 15:22] — Correção visual do Apto 12 pixel 16-bit
- **Responsável:** Codex
- **Pedido:** Remover luzes acesas da arte, corrigir a porta projetada para fora da sala e substituir elementos incoerentes do quarto (baú de fantasia e mesa de rádio virada para a parede).
- **O que foi mudado:** As duas artes receberam telas/luminárias apagadas. A porta sul da sala foi substituída por uma porta de aço fechada e integrada à moldura; a porta oeste do quarto também ficou fechada. O baú virou arquivo de aço e a mesa do rádio foi movida para a parede norte, com cadeira voltada para ela. `RoomDef` e catálogo receberam novos pontos de colisão, hotspot da porta e versão de cache `v=2`.
- **Arquivos afetados:** `public/sprites/interiores/apto12_sala_rpg16.jpg`, `public/sprites/interiores/apto12_quarto_rpg16.jpg`, `src/library/InteriorStudioLabPage.tsx`, `src/library/libraryCatalog.ts`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Estúdio local em `http://localhost:3004/`: modo `Covers` conferido em sala e quarto; porta sala → quarto acionada por `[E]`. `npx tsc --noEmit`, `npm run build:studio` e `npm run build` concluídos com código 0.
- **Commit / Deploy:** Sem commit; redeploy de produção concluído em `https://undermarket-studio-criacao.vercel.app` (`dpl_373JsjHfh3C7WFNctxAmaE3H2Qrb`).

## [2026-12-13 15:17] — Variante RPG 16-bit do Apto 12 no Estúdio
- **Responsável:** Codex
- **Pedido:** Usar o estilo das referências em casas, apartamentos e prédios públicos, começando pelo Apto 12, com baixo custo de código; manter loja, arena e cinema/teatro em seu enquadramento atual.
- **O que foi mudado:** Criadas variantes independentes da sala/oficina e do quarto/arquivo do Apto 12 em pixel art 16-bit, 800×600, sem personagens ou texto. As variantes foram adicionadas à galeria e ao Lab como salas jogáveis conectadas, com `floorBounds`, `covers`, porta e TV calibrados. As imagens base continuam disponíveis para comparação.
- **Arquivos afetados:** `public/sprites/interiores/apto12_sala_rpg16.jpg`, `public/sprites/interiores/apto12_quarto_rpg16.jpg`, `src/library/libraryCatalog.ts`, `src/library/InteriorStudioLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio` e `npm run build` concluídos com código 0. Estúdio local em `http://localhost:3004/`: `Covers` conferido nas duas salas; retorno quarto → sala por `[E]` confirmado.
- **Commit / Deploy:** Sem commit; deploy de produção concluído em `https://undermarket-studio-criacao.vercel.app` (`dpl_F25WVb1h4aeLTL1bLtz4KwrDpwAn`).

## [2026-12-13 14:52] — Guia Técnico para Codex: Criação de Interiores 16-bit & Acesso ao Estúdio de Criação
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Criar um documento guia enxuto para o Codex criar novos cenários internos com economia de tokens e testar tudo diretamente no Estúdio de Criação.
- **O que foi mudado:**
  - `docs/AGENT_GUIDE/GUIA_CODEX_INTERIORES_E_ESTUDIO.md`: documentado o padrão visual 16-bit das salas independentes (paleta, moldura octogonal, escala `CHAR_SCALE = 1.75` e template de prompt), passo a passo de cadastro em `libraryCatalog.ts` e `InteriorStudioLabPage.tsx`, uso do modo debug `Covers`, comandos `npm run studio` / `build:studio` e deploy isolado de `dist-library/` na Vercel (`https://undermarket-studio-criacao.vercel.app`).
- **Arquivos afetados:** `docs/AGENT_GUIDE/GUIA_CODEX_INTERIORES_E_ESTUDIO.md`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Documentação criada em UTF-8 sem impacto no código de build.

## [2026-12-13 14:39] — Salas Independentes em Pixel Art 16-bit Autêntico (Paleta UNDERMARKET + Escala Real)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Substituir as salas pintadas por versões em **pixel art 16-bit autêntico** na paleta exata do game (`#141013`, `#262533`, `#3d3b4f`, `#E29A3C`, `#50C8C2`), mantendo economia de código/tokens e proporção real do personagem `24×44` frente às portas e móveis.
- **O que foi mudado:**
  - `public/sprites/interiores/`: substituídas as 3 salas por artes 16-bit crocantes e coesas (`apto12_sala_independente.jpg`, `apto12_quarto_independente.jpg`, `sala_tatica_deposito_independente.jpg`) com moldura octogonal dupla padronizada e zoom mais próximo.
  - `src/library/InteriorStudioLabPage.tsx`: plugadas as 3 novas artes com `imageSmoothingEnabled = false`, personagem em `CHAR_SCALE = 1.75` (`~42×77px`, proporcional às portas e móveis), hitboxes de piso/cover e hotspot da TV CRT recalibrados para os novos layouts 16-bit.
- **Arquivos afetados:** `public/sprites/interiores/*`, `src/library/InteriorStudioLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio` (`dist-library/`), `npm run build` (`dist/`) e deploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 14:24] — Lab Top-Down 3/4 em Pixel Art Procedural 3px (Escala Real ~86px + Y-Sorting)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Aproximar o visual das salas jogáveis do estilo pixel art em código do game (sem contraste com imagem pintada) e corrigir a proporção do personagem frente aos móveis e portas.
- **O que foi mudado:**
  - `src/library/InteriorStudioLabPage.tsx`: reconstruídas as 3 salas independentes (`Sala Apto 12`, `Quarto Apto 12` e `Depósito Tático`) 100% em pixel art procedural grade `3px` com contornos `#141013` no estilo do jogo, elevando o personagem para `CHAR_SCALE = 1.95` (`~47×86px`, proporcional a portas de `92px`, armário de `96px`, cama/sofá de `132px` e bancada/caixotes) e ativando **Y-sorting verdadeiro** para andar atrás e na frente de todos os móveis/covers.
- **Arquivos afetados:** `src/library/InteriorStudioLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio` (`dist-library/`) e redeploy em `https://undermarket-studio-criacao.vercel.app` concluídos com código `0`.

## [2026-12-13 14:12] — Salas Independentes Aprovadas (Top-Down 3/4) Integradas ao Estúdio de Criação
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Definir primeiro em imagem o visual modular de salas independentes em Top-Down 3/4 (Apto 12 Sala, Apto 12 Quarto e Depósito Tático) e, após aprovação, plugar as artes diretamente no Estúdio de Criação para exploração, transição entre portas, TV CRT e combate com cover/rendição.
- **O que foi mudado:**
  - `public/sprites/interiores/`: adicionadas as 3 artes aprovadas de salas independentes (`apto12_sala_independente.jpg`, `apto12_quarto_independente.jpg`, `sala_tatica_deposito_independente.jpg`).
  - `src/library/libraryCatalog.ts` e `src/library/LibraryApp.tsx`: criada a página **Salas Independentes · Base Modular** (`#/interiores/salas-independentes`) no grupo **Direção & Inspiração**.
  - `src/library/InteriorStudioLabPage.tsx`: atualizado o Lab Top-Down 3/4 para renderizar proporcionalmente as 3 artes reais das salas independentes com troca via abas ou portas (`[E]`), hitboxes de piso e cover calibrados (com botão `Covers` de visualização debug), seletor de parallax (`Plano`, `2.5D Sutil`, `2.5D Profundo`), TV CRT funcional na Sala e Modo Combate com cover e rendição de NPCs.
- **Arquivos afetados:** `public/sprites/interiores/*`, `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `src/library/InteriorStudioLabPage.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio` (`dist-library/`) e `npm run build` (`dist/`) validados com código `0`.

## [2026-12-13 13:58] — Estúdio de Criação · UNDERMARKET + Mural de Inspiração + Lab Top-Down 3/4 (Apto 12, TV CRT & Combate Cover/Rendição)
- **Responsável:** Agente / Estúdio de Criação
- **Pedido:** Transformar a Biblioteca no **Estúdio de Criação** oficial do game (pronto para deploy), adicionar uma seção de inspiração com as 7 referências visuais de ângulos de câmera/parallax/TV enviadas e iniciar o protótipo de interiores Top-Down 3/4 pelo Apto 12, incluindo TV funcional com boletins e modo combate clássico (mira no mouse, cover em móveis, IA de cover para NPCs e rendição quando a vida cai).
- **O que foi mudado:**
  - `biblioteca.html`, `src/library/LibraryApp.tsx`, `package.json`, `vite.library.config.ts`: renomeada a Biblioteca para **Estúdio de Criação · UNDERMARKET**, adicionados scripts `npm run studio`, `npm run build:studio` e `npm run preview:studio`, e configurado `closeBundle()` no `vite.library.config.ts` para gerar `dist-library/index.html` pronto para deploy direto em `/` (Vercel/Netlify/CF Pages).
  - `public/referencias/inspiracao/*` + `src/library/libraryCatalog.ts`: salvas as 7 referências visuais únicas (`ref_topdown_oficina_bancada.jpg`, `ref_topdown_sala_terminal.jpg`, `ref_topdown_comodos_conectados.png`, `ref_topdown_combate_cover.jpg`, `ref_sidescroll_escadas_luz.jpg`, `ref_sidescroll_metro_acao.jpg`, `ref_tv_boletim_noticias.jpg`) e criada a página dedicada **Inspiração & Ângulos de Câmera** (`#/inspiracao/angulos-e-referencias`) no grupo **Direção & Inspiração**.
  - `src/library/InteriorStudioLabPage.tsx`: criado o protótipo jogável **Apto 12 · Top-Down 3/4 + TV + Cover** (`#/estudio/interior-apto12`) com 3 cômodos conectados, seletor de ângulo parallax (`Clássico Plano`, `Top-Down 2.5D Sutil`, `2.5D Profundo`), Y-sorting com `drawUnifiedCharacter`, **TV CRT funcional** com 3 canais de boletins digitados ao vivo (`[E]` na TV) e **Modo Combate** com mira no mouse (`Mouse 1`), recarga (`R`), sistema de cobertura (`Espaço` / `Mouse 2`), IA inimiga que busca cover e se esconde sob fogo, e **mecânica de rendição** (NPCs com HP ≤ 28% largam a arma, levantam as mãos e podem ser imobilizados/interrogados com `[E]`).
- **Arquivos afetados:** `biblioteca.html`, `package.json`, `vite.library.config.ts`, `src/library/LibraryApp.tsx`, `src/library/libraryCatalog.ts`, `src/library/InteriorStudioLabPage.tsx`, `public/referencias/inspiracao/*`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build:studio` (`dist-library/index.html`) e `npm run build` (`dist/`) validados.

## [2026-12-13 13:32] — Laboratório de Combate & Tiro na Biblioteca (`#/combate/arena-armas`)
- **Responsável:** Coordenador / Antigravity
- **Pedido:** Detalhar o combate da arena (mãos/luvas de boxe, golpes com fases e efeitos visuais de impacto/crítico) e criar uma mecânica de combate com armas de fogo e tiro para missões subterrâneas, tudo primeiro dentro da Biblioteca para aprovação antes de integrar ao jogo principal.
- **O que foi mudado:**
  - `src/library/combatRenderer.ts`: criado renderizador de combate em sub-pixels (`drawDetailedFighter` com luvas esculpidas/polegar/bandagens ou punhos enfaixados, golpes multi-fase `jab`, `hook`, `uppercut` com smear arcs, `block`, pós-imagem de `dodge`, `hit` flash e estrelas de `ko`; `drawDetailedGunner` e `WEAPON_SPECS` com `Pistola 9mm "Relé"`, `Escopeta "Tubo-12"` e `Carabina "Viga-30"`, mira orientada ao cursor, agachamento de cobertura, recuo, muzzle flash em múltiplas camadas e âncoras exatas de cano/ejeção).
  - `src/library/combatAudio.ts`: sintetizador procedural Web Audio para socos, bloqueios, impactos normais/críticos, sino de K.O., disparos distintos por arma, recarga, clique seco e estojos no chão (com botão de mudo).
  - `src/library/CombatLabPage.tsx`: criada página interativa (`960×440`) com alternância entre **Arena de Boxe Detalhada** (barras de HP/Fôlego/Crítico, combo, `hitstop`, tremor direcional, ondas de choque, faíscas, `Forçar Crítico`, `Auto-Sparring`, câmera lenta `1×/0.5×/0.25×` e seletor de lutadores) e **Combate com Armas & Tiro** (corredor subterrâneo com cobertura proporcional via `caixote_madeira.png` e `tambor_industrial.png`, saqueadores com mira telegrafada, headshots críticos, estojos quicando e ondas dinâmicas), mantendo o jogo principal inalterado até aprovação.
  - `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `src/library/library.css`: registrada rota `#/combate/arena-armas` (`npc-combate`) no grupo **Elenco & Teste ao Vivo** e estilos do painel de combate.
- **Arquivos afetados:** `src/library/combatAudio.ts`, `src/library/combatRenderer.ts`, `src/library/CombatLabPage.tsx`, `src/library/libraryCatalog.ts`, `src/library/LibraryApp.tsx`, `src/library/library.css`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `npx tsc --noEmit`, `npm run build` (`dist/` limpo, sem `biblioteca.html`) e `npm run build:library` (`dist-library/`) aprovados com código `0`; `http://localhost:3002/` respondeu HTTP `200`.

## [2026-12-13 13:10] — Bíblia Canônica de Lore & Mundo para NotebookLM (`docs/LORE_MUNDO.md`)
- **Responsável:** Chat 02 · Lore do Game & Mundo
- **Pedido:** Organizar toda a lore do jogo e a história geral em um documento pronto para criar um notebook no Gemini (Google NotebookLM).
- **O que foi mudado:**
  - `docs/LORE_MUNDO.md`: criada a Bíblia Canônica de Lore em 12 seções otimizada para NotebookLM (sem caixas/diagramas ASCII e com marcações `[CÂNONE CONFIRMADO]`, `[PROPOSTA / EM DESENVOLVIMENTO]` e `[EM ABERTO / EXPANSÃO PLANEJADA]`), consolidando regras invioláveis, linha do tempo (2030–~2110 e marcos locais), dossiê dos "Fantasmas", geopolítica regional (Nova Liberdade, Lago Verde, Forte de Ferro, Sem Bandeiras, nômades menores, abrigos familiares e 6 cidades em aberto), política/economia `$PML`, licenças e mercado paralelo, os 7 distritos e transportes, legado da Família Carvalho e Box 07, cultura/profissões, galeria completa de NPCs (canônicos do código + novos arquétipos e economia viva), boletins/rumores e guia de prompts prontos para o NotebookLM.
- **Arquivos afetados:** `docs/LORE_MUNDO.md`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com código `0` (`1619` módulos transformados, `dist/index.html` e assets gerados); validação UTF-8 de `docs/LORE_MUNDO.md` confirmou `346` linhas sem caracteres de diagramação ASCII.
- **Commit / Deploy:** Não realizados (escopo exclusivo de documentação).

## [2026-12-13 13:06] — Biblioteca Multi-Páginas por Categoria + Simulador Interativo Jogável de NPCs
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Reorganizar a biblioteca independente em páginas reais por categoria (sem filtro genérico de categorias) e transformar a inspeção de NPCs em um simulador visual jogável onde seja possível testar andar, correr, cansar, ficar parado, sentar e lutar na arena ao vivo.
- **O que foi mudado:**
  - `src/library/NpcPlaygroundPage.tsx`: criado simulador interativo em Canvas 2D conectado ao motor `24×44` (`drawUnifiedCharacter` / `drawUnifiedCounterBust`) com 3 cenários selecionáveis:
    - **Rua Subterrânea:** câmera seguindo o NPC entre props reais (`/sprites/rua/`), controles de andar (`A/D`), correr com poeira e barra de fôlego (`Shift`), estado cansado/exausto com gotas de suor (`C` ou automático ao zerar fôlego), sentar (`S`), frente (`F`), costas (`B`) e modo silhueta (`V`);
    - **Ringue da Arena:** luta ao vivo com seleção de oponente, botão `Luvas de Boxe`, toggle `Auto-Sparring`, passos em guarda (`combat_guard`), `Jab [J]`, `Hook [K]`, `Bloqueio [L]`, `Hit [H]` com faíscas de impacto e `K.O. [O]`;
    - **Balcão Box 07:** animação completa porta abrindo → caminhada até o balcão → busto frontal animado com slider manual de progresso e replay;
    - Inclui seletor rápido de todos os NPCs do elenco, velocidade (`0.25x` / `0.5x` / `1x`), zoom/escala e overlay da matriz `24×44`.
  - `src/library/libraryCatalog.ts`, `src/library/AssetGalleryTab.tsx`, `src/library/LibraryApp.tsx`, `src/library/library.css`:
    - Substituídas as 5 abas com filtro `<select>` por **16 páginas dedicadas com menu lateral fixo e roteamento por URL hash (`#/...`)**: Simulador Jogável, Catálogo 360°, Ferramentas, Componentes, Relíquias, Eletrônicos, Rádios, Decorações da Rua, Fachadas D03, Prédios & Casas D04, Serviços/Parallax D04, Box 07 Estrutura, Box 07 Mesa, Mercados Fundos, Mercados Retratos e Pranchas de Referência.
- **Arquivos afetados:** `src/library/NpcPlaygroundPage.tsx`, `src/library/libraryCatalog.ts`, `src/library/AssetGalleryTab.tsx`, `src/library/LibraryApp.tsx`, `src/library/library.css`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build && npm run build:library"` aprovado com `0` erros (`1619` módulos em `dist/` e `1586` módulos em `dist-library/`); `dist/` mantido limpo sem biblioteca; servidor independente respondendo HTTP `200` em `http://localhost:3002/`.
- **Commit / Deploy:** Somente local (`http://localhost:3002/`, fora do deploy de produção) + GitHub `main`.

## [2026-12-13 00:58] — Intro Curta da História, Guia Visual Prático & Edição de Nome/Loja
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Adicionar tutoriais/guias simples explicando onde fica cada coisa e o que faz, introdução curta com a história do jogo, e opção clara para mudar o nome do personagem e o nome/letreiro da loja.
- **O que foi mudado:**
  - `src/components/StoryIntroOnboarding.tsx`: criada introdução inicial em 2 etapas no fluxo `!state.setupDone` (3 slides curtos da história de Nova Liberdade + botão `Pular intro`, seguida pela tela de escolha de `playerName`, idade e letreiro da loja `shopName` com prévia ao vivo do retrato e placa, além dos botões `Entrar + Abrir Guia` e `Abrir portas do Distrito 3`);
  - `src/components/QuickGuide.tsx` e `src/components/quickGuide.css`: reformulado o Guia Rápido em modal limpo de 4 abas (`Começo`, `Na Loja (Box 07)`, `Na Rua & Controles` e `História`), explicando em linguagem simples onde clicar dentro da loja, o papel de cada ferramenta, controles no PC/celular, lugares dos distritos e atalho direto `Editar Nome / Loja`. Removido o antigo botão flutuante do canto inferior para não conflitar com os controles touch no mobile;
  - `src/App.tsx` e `src/scenes/District04Scene.tsx`: adicionado botão compacto `Guia` na barra superior (`.um-actions` e `.um-d04-header`) e formulário inline **`Editar nome / loja`** dentro da Ficha do Jogador (`showProfileMenu`, canto superior esquerdo), permitindo renomear personagem e fachada a qualquer momento sem perder o save.
- **Arquivos afetados:** `src/components/StoryIntroOnboarding.tsx`, `src/components/QuickGuide.tsx`, `src/components/quickGuide.css`, `src/App.tsx`, `src/scenes/District04Scene.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com `0` erros (`1619` módulos); auditoria em `dist/` confirmou ausência de arquivos bloqueados; produção ao vivo em `https://undermarket-web.vercel.app/` retornou HTTP `200` (bundle `index-CNVqYwuR.js`) e `404` em `/objetos_refino.html`.
- **Commit / Deploy:** Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_6mChSKwdhAJEox4MDb4oAsL9g3M3`) + GitHub `main`.

## [2026-12-13 00:48] — Elevador Diegético (Painel na Parede + Cartazes + Silhuetas na Porta) & Controles Touch Mobile
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Remover a barra inferior de informações/botões do Elevador, colocar painel de andares em uma parede, cartazes e informações na outra parede, silhuetas de pessoas andando na rua através da porta do elevador até o fechamento da porta, e adaptar controles por toque para caminhar na rua no mobile.
- **O que foi mudado:**
  - `src/scenes/ElevatorScene.tsx`:
    - Removida toda a barra inferior HTML (`.um-train-dock-bar`);
    - Adicionado painel tátil diegético na parede esquerda (`ANDARES D1–D7` + botão `SAIR`, acima do corrimão e do Seu Arnaldo) com LEDs de andar atual/destino/acesso e hit-testing preciso com `object-fit: contain`;
    - Adicionados na parede direita 3 quadros/cartazes interativos: `MAPA D1–D7` (abre o mapa geral), `AVISOS & REDE` (exibe/alterna boatos do poço) e `NORMAS / POÇO N-S` (exibe capacidade e regras);
    - Adicionadas silhuetas em 2 camadas (`lobbyWalkers` via `drawUnifiedCharacter` com `silhouetteOnly: true`) caminhando pela rua através da abertura da porta e cobertas progressivamente pelas grades pantográficas até o fechamento total, além de clique direto na abertura da porta para desembarcar em D03/D04;
    - Hover/seleção movidos para refs para nunca reiniciar o loop de animação ao mover o mouse.
  - `src/components/MobileStreetControls.tsx`, `src/engine/engine.js`, `src/engine/engine.d.ts`, `src/scenes/District04Scene.tsx`, `src/App.tsx`:
    - Expostos `setMoveInput(dir, run)` e `triggerInteract()` no motor do D03 (com zeramento seguro em `setPaused`), integrados também no loop do D04;
    - Criado `MobileStreetControls` com botões táteis multi-touch (`◀`, `▶`, toggle `CORRER` e botão contextual `ENTRAR / FALAR`), exibição automática em telas touch/mobile e toggle opcional `📱 Controles Touch: Auto/Visível` em `Menu & Sistema` do `App.tsx`;
  - `index.html` e `src/styles/styles.css`: viewport touch (`viewport-fit=cover`), `overscroll-behavior: none`, `touch-action: manipulation`, classes `.um-touch-*` e ajustes responsivos na topbar (`.um-topbar`, `.um-hud-strip`, `.um-d04-header`).
- **Arquivos afetados:** `src/scenes/ElevatorScene.tsx`, `src/components/MobileStreetControls.tsx`, `src/engine/engine.js`, `src/engine/engine.d.ts`, `src/scenes/District04Scene.tsx`, `src/App.tsx`, `index.html`, `src/styles/styles.css`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com `0` erros (`1618` módulos); auditoria de `dist/` confirmou ausência de biblioteca/referências; produção ao vivo em `https://undermarket-web.vercel.app/` validada com HTTP `200` (bundle `index-Dc-W6Gcj.js`) e `404` em `/objetos_refino.html` e `/biblioteca.html`.
- **Commit / Deploy:** Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_3d2xBPGSnKSoHe5tsxnh2BdEaKkw`) + GitHub `main`.

## [2026-12-13 00:35] — Guia rápido responsivo
- **Responsável:** Codex
- **Pedido:** Adicionar tutorial simples, adaptado ao navegador de celular e independente das mecânicas.
- **O que foi mudado:** Botão Guia após configuração inicial, com seis etapas sobre loja, clientes, ferramentas, estoque, exploração e encerramento do dia. Painel responsivo, controles de toque de 44px, navegação por etapas e fechamento por Escape. Sem alterações no save ou nas regras de jogo; a partida continua durante a consulta.
- **Arquivos afetados:** `src/components/QuickGuide.tsx`, `src/components/quickGuide.css`, `src/App.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** TypeScript e build executados; servidor Vite iniciado em localhost:3004 (portas 3000–3003 ocupadas). Verificação visual em dispositivo físico não realizada.
- **Commit / Deploy:** Não realizados.

## [2026-12-13 00:18] — Biblioteca Visual Independente (NPCs 360° + Rosto + Assets) & Blindagem para Playtest
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Organizar a biblioteca de assets como um site independente (mostrando corpo inteiro dos NPCs em todos os lados + rosto, além de objetos, decorações da rua e fachadas de prédios e casas) e bloquear/remover do site de produção o acesso à biblioteca e ao código para envio seguro a testadores.
- **O que foi mudado:**
  - **Biblioteca Independente (`biblioteca.html`, `vite.library.config.ts`, `package.json`, `scripts/ABRIR_BIBLIOTECA.bat`, `src/library/*`):** criado portal isolado rodando via `npm run library` (fora do build de produção `dist/`):
    - `src/library/NpcShowcaseTab.tsx`: estúdio 2D em tempo real usando `drawUnifiedCharacter` e `drawUnifiedCounterBust` para exibir **rosto/busto de balcão** + **corpo inteiro em todos os lados** (`Frente`, `Costas`, `Perfil Dir.`, `Perfil Esq.`, `Caminhada Dir./Esq.`, `Corrida`, `Cansado`, `Sentado`, `Silhuetas` e todas as poses de combate da Arena), com Play/Pause, zoom (`2x`–`5x`), fundo ajustável e laboratório de customização ao vivo (paleta, cabelo, chapéu, barba e acessórios) + exportação JSON;
    - `src/library/libraryCatalog.ts` e `src/library/AssetGalleryTab.tsx`: galerias pesquisáveis com filtros, troca de estado/nível, dimensões reais, alinhamento proporcional de rua ao lado do Monumento e parecer salvo em `localStorage` para **Objetos de Inventário (106 + Monumento)**, **Decorações da Rua (10 props + Ref)**, **Fachadas D03 & Prédios/Casas D04 (22 itens incluindo 2 fundos parallax)** e **Mercados, Box 07 & Referências Locais (36 itens)**;
    - `src/library/LibraryApp.tsx`, `src/library/library.css`, `src/library/main.tsx`.
  - **Blindagem de Produção (`vite.config.ts`, `vercel.json`, `src/main.tsx`, `src/App.tsx`, `src/scenes/ShopFrames.tsx`, `.gitignore`):**
    - `src/App.tsx`: removido do menu `Menu & Sistema` o link direto `<a href="/objetos_refino.html">`;
    - `src/scenes/ShopFrames.tsx`: ajustada a frase do modal para não citar `"biblioteca"`;
    - `src/main.tsx`: adicionado bloqueio leve em produção (`import.meta.env.PROD`) contra menu de contexto, arraste de mídia e atalhos de inspeção (`F12`, `Ctrl+Shift+I/J/C/K`, `Ctrl+U`, `Ctrl+S`), mantendo intactas as teclas de jogo e digitação;
    - `vite.config.ts`: removido `box07.html` do build (entrada única `index.html`), desabilitado `sourcemap`, ativado `drop: ['console', 'debugger']` e `legalComments: 'none'`, e adicionado plugin `stripNonGameAssetsFromDist` (`closeBundle`) para apagar de `dist/` qualquer cópia de `objetos_refino.html`, `biblioteca.html`, `box07.html`, `preview.html`, `referencias/`, `sprites/referencias/`, `sprites/fachadas/README.md` e `*.map`;
    - `vercel.json`: adicionados cabeçalhos `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex, nofollow` e `Permissions-Policy`.
- **Arquivos afetados:** `src/App.tsx`, `src/scenes/ShopFrames.tsx`, `src/main.tsx`, `vite.config.ts`, `vercel.json`, `.gitignore`, `package.json`, `biblioteca.html`, `vite.library.config.ts`, `scripts/ABRIR_BIBLIOTECA.bat`, `src/library/main.tsx`, `src/library/library.css`, `src/library/libraryCatalog.ts`, `src/library/NpcShowcaseTab.tsx`, `src/library/AssetGalleryTab.tsx`, `src/library/LibraryApp.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build && npm run build:library"` aprovado com `0` erros (`1615` módulos no jogo, `1585` módulos na biblioteca); auditoria em `dist/` confirmou ausência de arquivos bloqueados/referências/sourcemaps e apenas `index-BjSk_LB_.js` em `dist/assets/`; biblioteca local validada com HTTP `200` em `http://localhost:3003/`; produção ao vivo em `https://undermarket-web.vercel.app/` retornou HTTP `200` na raiz com cabeçalhos de segurança e HTTP `404` nas rotas `/objetos_refino.html`, `/biblioteca.html`, `/box07.html`, `/referencias/personagem_base_poses_box07.png`, `/sprites/referencias/ref_garrafas.jpg` e `/sprites/fachadas/README.md`.
- **Commit / Deploy:** Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_AfYEzjMUSeBGfVK2485Esz568WGY`) + GitHub `main`.

## [2026-12-12 23:53] — Padronização Visual Completa no Metrô, Arena de Boxe e Apartamento (Poses de Combate + Sentado)
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Estender o padrão corporal canônico `24×44` para o restante das cenas do jogo (Metrô, Arena de Boxe e Apartamento do Protagonista) com poses de combate e sentado.
- **O que foi mudado:**
  - `src/engine/unifiedCharacter.ts`: adicionadas as poses oficiais `seated_front`, `combat_guard` (2 frames), `combat_jab`, `combat_hook`, `combat_block`, `combat_hit` (com traços de impacto — Fileira 3 Col 3) e `combat_ko`, suporte a `headphones`, `gloveColor`, `trunksColor` e `topColor`, e helper compartilhado `drawSideHead`;
  - `src/scenes/TrainCarriageScene.tsx`: todos os passageiros sentados e em pé dos 3 vagões (ambientais e interativos), além do protagonista Davi Carvalho, convertidos para `drawUnifiedCharacter` mantendo acessórios/adereços característicos (fones, óculos, livros, tablet, encomendas e bengala);
  - `src/scenes/BoxingArenaScene.tsx`: público lateral em pé (`drawStandingSpectator`), juiz (`drawReferee`) e boxeadores no ringue (`drawBoxer` usando `combat_guard`/`jab`/`hook`/`block`/`hit`/`ko` + avanço de golpe `lunge` e retorno de `headX`/`headY` para suor/faíscas) padronizados com a base `24×44`, mantendo as silhuetas escuras da plateia de fundo;
  - `src/scenes/PlayerHomeScene.tsx`: sprite do protagonista no apartamento migrado para `drawUnifiedCharacter`.
- **Arquivos afetados:** `src/engine/unifiedCharacter.ts`, `src/scenes/TrainCarriageScene.tsx`, `src/scenes/BoxingArenaScene.tsx`, `src/scenes/PlayerHomeScene.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com `0` erros (`1618` módulos, `11.91s`); HTTP `200` validado em `https://undermarket-web.vercel.app/` e `http://localhost:3000/`.
- **Commit / Deploy:** Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_YKnS5ghQX7W5F9nmF5EVQtCJdvoZ`) + GitHub `main`.

## [2026-12-12 23:30] — Motor Corporal Unificado 24×44 + Entrada Real Porta → Balcão no Box 07
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Substituir a animação antiga de entrada do cliente no Box 07 (card flutuante sobre o monitor) por movimento real da porta até o balcão, e replicar como padrão visual único no jogo a base corporal pixel art 16-bit aprovada pelo Codex (`24×44`, cabeça quadrada com orelhas, ombreiras rebitadas, calça cargo, botas com barra caramelo), variando apenas rosto, cabelo/chapéu, roupas e cores.
- **O que foi mudado:**
  - `src/engine/unifiedCharacter.ts`: criado o renderizador canônico unificado (`getUnifiedSpriteSheet`, `drawUnifiedCharacter`, `drawUnifiedCounterBust`, `deriveProfileFromClient`, `deriveProfileFromPlayerAppearance`) com matriz fixa `24×44`, poses `front_idle`, `back_idle`, `side_idle`, `side_walk` (4 frames), `side_run`, `side_tired` e `silhouette`, além do busto de balcão em close-up sincronizado;
  - `src/engine/playerSprite.js` e `src/engine/npcSprite.js`: conectados diretamente ao motor unificado mantendo `createPlayerSpriteSheet(appearance)` e `createNpcSpriteSheet(appearance)`;
  - `src/engine/engine.js`, `src/scenes/District04Scene.tsx` e `src/scenes/ElevatorScene.tsx`: NPCs das ruas D03/D04, cidadãos, silhuetas do menu e passageiros/operador do Elevador padronizados com `drawUnifiedCharacter` (preservando badges, acessórios, silhueta da arena do menu e interações);
  - `src/scenes/ShopInteriorCanvas.tsx`: porta blindada agora gira abrindo o corredor escuro na chegada (`arrivingClient`), o cliente entra caminhando em `side_walk` real **atrás do monitor e do balcão** crescendo suavemente até o centro (`cx`), vira de frente e encaixa no busto `drawUnifiedCounterBust`; placa `ABERTA/FECHADO` reduz opacidade enquanto a porta abre;
  - `src/components/ClientArrivalOverlay.tsx`, `src/styles/styles.css`, `src/App.tsx` e `src/components/PixelSprites.tsx`: removido o card HTML voador antigo, sincronizado timer para `1350ms` com passos em `[260, 500, 740, 980]` ms e alinhado `PixelClientBust` ao busto canônico.
- **Arquivos afetados:** `src/engine/unifiedCharacter.ts`, `src/engine/playerSprite.js`, `src/engine/npcSprite.js`, `src/engine/engine.js`, `src/scenes/District04Scene.tsx`, `src/scenes/ElevatorScene.tsx`, `src/scenes/ShopInteriorCanvas.tsx`, `src/components/ClientArrivalOverlay.tsx`, `src/components/PixelSprites.tsx`, `src/styles/styles.css`, `src/App.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com `0` erros (`1618` módulos, `7.86s`); HTTP `200` validado em `https://undermarket-web.vercel.app/` e `http://localhost:3000/`.
- **Commit / Deploy:** Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_4G23fbUN559NDPuTqfsvkqJ554aL`) + GitHub `main`.

## [2026-12-12 22:30] — Remoção de Bordas Retangulares de Hover e Foco no Box 07
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Remover as bordas retangulares feias ao passar o mouse e clicar em elementos dentro da loja Box 07 (porta sobrepondo monitor, slots de ferramenta desalinhados e caixas de seleção sobre objetos).
- **O que foi mudado:**
  - `src/scenes/ShopInteriorCanvas.tsx`: removido o retângulo `ctx.strokeRect` de hover em `render()` e os `ctx.strokeRect` de foco/seleção ativa (armário, bancada, vitrine, cliente, slots do tapete, prancheta e sweep da lupa), substituindo por brilho interno discreto ou apenas pelos cantos dourados no item selecionado;
  - `src/scenes/ShopInteriorCanvas.tsx`: alinhadas as hitboxes das ferramentas do balcão às docas `toolSlot` para centralizar o tooltip flutuante, adicionado `outline: none` / `userSelect: none` no `<canvas>` e refinado o tooltip HiDPI com filete inferior colorido e sombra limpa;
  - `src/scenes/shopFrames.css`: trocado o `outline: 2px solid #ffbe54` de `.box-frame` ao passar o mouse por brilho suave e remoção de foco nativo ao clicar;
  - `src/styles/styles.css`: adicionado `outline: none` em `button:focus:not(:focus-visible)` e `canvas:focus`.
- **Arquivos afetados:** `src/scenes/ShopInteriorCanvas.tsx`, `src/scenes/shopFrames.css`, `src/styles/styles.css`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com `0` erros (`1617` módulos, `9.70s`); HTTP `200` validado em `https://undermarket-web.vercel.app/` e `http://localhost:3000/`.
- **Commit / Deploy:** Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_HwivJ9nGguDwsY4Mb7VMRY1iQANv`) + GitHub `main`.

## [2026-12-12 22:52] — Prévia Canvas real do NPC na biblioteca
- **Responsável:** Codex
- **Pedido:** A biblioteca não deveria apenas exibir a imagem; era necessário mostrar o NPC feito em código.
- **O que foi mudado:** A aba `NPC Base em Código` agora renderiza uma prévia Canvas 2D procedural com poses-base, proporção 24×44 lógica e legenda técnica. A imagem aprovada permanece abaixo apenas como comparação.
- **Arquivos afetados:** `public/objetos_refino.html`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Prévia ligada ao `switchView('npc-base')`; imagem e Canvas ficam separados para distinguir referência de runtime.

## [2026-12-12 22:03] — Correção de Escala HiDPI no Canvas do Box 07
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Corrigir bug visual em que o Canvas do Box 07 encolhia para o canto superior esquerdo enquanto os letreiros ficavam espalhados na tela inteira (`o game esta bugando`).
- **Causa raiz:** `updateSize()` em `src/scenes/ShopInteriorCanvas.tsx` reatribuía `canvas.width` / `canvas.height` durante o `ResizeObserver` (disparado ao recolher/abrir o painel lateral), resetando a matriz de transformação 2D para identidade (`1:1`), enquanto `ctx.setTransform(canvas.width / W, ...)` só rodava fora do loop `render`.
- **O que foi mudado:**
  - `updateSize()` passa a atualizar `canvas.width`/`canvas.height` apenas quando há mudança real e reaplica `setTransform` imediatamente;
  - `render(now)` reaplica `ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)` em todo frame, garantindo escala 100% responsiva sem distorção.
- **Arquivos afetados:** `src/scenes/ShopInteriorCanvas.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com `0` erros (`1617` módulos, `8.13s`); HTTP `200` validado em `https://undermarket-web.vercel.app/` e `http://localhost:3000/`.
- **Commit / Deploy:** Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_CycTt2hE9fQxzhxead9jHcfcSvRA`) + GitHub `main`.

## [2026-12-12 22:45] — NPC-base adicionado à biblioteca visual
- **Responsável:** Codex
- **Pedido:** Tornar o NPC-base visível na biblioteca do projeto.
- **O que foi mudado:** Adicionada a aba **🧍 NPC Base em Código** em `public/objetos_refino.html`, com a folha de poses aprovada, descrição da implementação Canvas 2D e caminho do módulo procedural.
- **Arquivos afetados:** `public/objetos_refino.html`, `public/referencias/personagem_base_poses_box07.png`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Aba conectada ao roteador `switchView('npc-base')` e imagem carregada a partir de `public/referencias/`.

## [2026-12-12 22:38] — NPC-base procedural em código
- **Responsável:** Codex
- **Pedido:** Converter o NPC padrão aprovado em uma base feita em código.
- **O que foi mudado:** Criado `createNpcSpriteSheet`, reutilizando a matriz procedural de frames do personagem da bancada e expondo proporções fixas e opções de aparência para futuras variações. Nenhum sprite externo foi introduzido.
- **Arquivos afetados:** `src/engine/npcSprite.js`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Validação de tipos e build de produção executados após a alteração.

## [2026-12-12 22:31] — Correção da folha de NPC para a referência aprovada
- **Responsável:** Codex
- **Pedido:** A primeira folha não correspondia ao estilo combinado.
- **O que foi mudado:** Substituída a folha por uma versão refeita a partir direta da referência aprovada `personagem_base_poses_box07.png`, preservando cabeça quadrada, corpo compacto, jaqueta marrom, ombreiras azul-acinzentadas, detalhes laranja, goggles ciano e fundo preto uniforme.
- **Arquivos afetados:** `docs/referencias/npc_base_padrao_poses.png`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Comparação visual direta com a referência aprovada; removidos cenário, iluminação ambiental e acabamento de RPG da versão anterior.

## [2026-12-12 22:25] — NPC padrão-base e folha de poses
- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Criar o visual padrão-base dos NPCs antes de montar o grupo completo.
- **O que foi mudado:** Gerada uma folha 4×3 com o mesmo NPC subterrâneo em frente, costas, perfis, silhuetas, caminhada, elevador, luta, reação e retrato. A matriz estabelece proporção corporal, rosto quadrado, contorno, paleta e leitura para os próximos NPCs.
- **Arquivos afetados:** `docs/referencias/npc_base_padrao_poses.png`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Conferência visual da coerência de escala, poses e estilo industrial subterrâneo. Asset gerado com fundo escuro e sem texto embutido.

## [2026-12-12 22:18] — Plano de atualizações para o Antigravity
- **Responsável:** Codex
- **Pedido:** Consolidar em um documento as melhorias visuais, técnicas e de consistência discutidas para aplicação pelo Antigravity.
- **O que foi mudado:** Criado o handoff `docs/PLANO_ATUALIZACOES_ANTIGRAVITY.md`, com direção visual, customização do protagonista, iluminação procedural, Loja do Avô, padronização corporal de NPCs, fachadas D03, critérios de aceitação e ordem de execução.
- **Arquivos afetados:** `docs/PLANO_ATUALIZACOES_ANTIGRAVITY.md`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** Documento revisado quanto à coerência com as decisões visuais e técnicas registradas no projeto.

## [2026-12-12 22:10] — Base de customização do protagonista
- **Responsável:** Codex
- **Pedido:** Priorizar o personagem do jogador antes de criar um grupo de NPCs, permitindo customizar rosto, corpo e identidade visual.
- **O que foi mudado:** Adicionado `PlayerAppearance` opcional ao `GameState`, com fallback para saves antigos e aparência padrão do Carvalho Jr. Retratos e avatares agora aceitam pele, cabelo, formato de rosto, porte, jaqueta e acessórios sem perder o sprite procedural original.
- **Arquivos afetados:** `src/data/types.ts`, `src/data/gameData.ts`, `src/components/PixelSprites.tsx`, `src/App.tsx`.
- **Verificação:** Em execução nesta alteração: `cmd /c "npx tsc --noEmit"` e `cmd /c "npm run build"`.

## [2026-12-12 21:38] — Chegada Animada do Cliente, Gaveta Recolhível, Faxina do Painel Lateral e Relógio Inteiro
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Evitar poluição visual na chegada do cliente (adicionar caminhada da porta até a bancada sem abrir mil telas na cara), tornar o painel lateral recolhível e reduzir repetição/rolagem nos cards da loja.
- **O que foi mudado:**
  - Criado `src/components/ClientArrivalOverlay.tsx` com `ClientArrivalAnimation` (brilho na porta + passos sonoros + sprite caminhando da porta esquerda até trás do balcão em `1.08s`) e `CounterClientRibbon` (faixa fina no rodapé com resumo da fala + botões `Lupa`, `Conversar`, `Negociar` e dispensar, deixando o balcão e o rosto do cliente visíveis).
  - Atualizados `src/styles/styles.css` e `src/App.tsx`:
    - Removida a abertura forçada simultânea de `ClientDialogueModal` e do painel lateral dentro de `setClient`; implantada exclusão mútua ("1 painel por vez").
    - Adicionado botão flutuante **Recolher / Painel [Tab]** e atalho `Tab` (além de botão de recolher no topo da gaveta).
    - Limpeza do card lateral na **Bancada** (removido título duplicado, linhas de custo consolidadas na grade `.um-metric-grid` de 3 colunas + expansão opcional `Ver custos e detalhes`) e no **Balcão** (removida fala duplicada do cliente).
    - Corrigido o relógio fracionado (`8.32:00` → `08:19`) em `formatClock`, `loadInitialState` e `advanceTime` convertendo horas fracionadas em minutos inteiros. Nenhum arquivo do Codex (`ShopInteriorCanvas.tsx`) foi tocado.
- **Arquivos afetados:** `src/components/ClientArrivalOverlay.tsx`, `src/styles/styles.css`, `src/App.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com `0` erros (`1617` módulos); HTTP `200` verificado em `https://undermarket-web.vercel.app/` (`/` `/objetos_refino.html` `/box07.html`) e `http://localhost:3000/`.
- **Commit / Deploy:** Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_EBfEVWMRvUPRaqoHzpU8UJJNQ2P5`) + GitHub `main`.

## [2026-12-12 21:45] — Folha de poses do personagem-base

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Criar uma imagem de referência com as poses padronizadas dos NPCs a partir do estilo da bancada.
- **O que foi mudado:** Criada uma folha com frente, costas, perfis, silhuetas, transporte, elevador, luta, reação e retrato do mesmo personagem-base.
- **Arquivos afetados:** docs/referencias/personagem_base_poses_box07.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Conferência visual da proporção corporal, rosto quadrado, olhos pequenos, roupa e coerência entre poses. Nenhum código de runtime alterado.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 21:32] — Bancada funcional e PC moderno no Canvas

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Usar imagem no computador, manter os demais ícones em código, melhorar disposição e tamanhos e reforçar energia e sombras.
- **O que foi mudado:** Monitor plano com imagem modular e tela animada, slots uniformes para ferramentas, áreas de clique ampliadas, silhuetas da porta preservadas e estado de apagão conectado ao App.tsx.
- **Arquivos afetados:** src/scenes/ShopInteriorCanvas.tsx, src/App.tsx, docs/referencias/box07_bancada_refinada.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** TypeScript sem erros, build aprovado com aviso de chunk acima de 500 kB e captura visual conferida no preview da oficina. A imagem do monitor já existente em public/sprites/box07/mesa/monitor.png foi reutilizada.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 21:18] — Atmosfera dark procedural do Box 07

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Refinar o cenário em código com uma atmosfera mais dark.
- **O que foi mudado:** Adicionada camada procedural de profundidade com vinheta suave, sombra sob o teto e separação escura sobre o balcão. A escala, a composição e o desenho original do Canvas foram preservados.
- **Arquivos afetados:** src/scenes/ShopInteriorCanvas.tsx, docs/referencias/box07_dark_refinado.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** TypeScript sem erros, build aprovado com aviso de chunk acima de 500 kB e captura visual conferida em http://localhost:3000/box07.html.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 21:12] — Retorno ao Canvas original refinado

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Reaproximar a oficina do visual original criado em código pelo Antigravity.
- **O que foi mudado:** O Canvas procedural voltou a ser a camada visual principal. Foram preservados os quadros interativos, certificados, silhuetas da porta, estados de energia e renderização em alta densidade. A composição compacta, os blocos de cor e a escala original foram restaurados.
- **Arquivos afetados:** src/scenes/ShopInteriorCanvas.tsx, docs/referencias/box07_codigo_original_refinado.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** TypeScript sem erros. Build aprovado com aviso de chunk acima de 500 kB. Captura conferida em http://localhost:3000/box07.html.
- **Commit / Deploy:** GitHub `main` (commit conjunto) · Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_5N2fNUiH3xFD3iTZrNxLz4pqZnrp`).

## [2026-12-12 21:03] — Mesa Tátil Interativa com Cursor-Ferramenta Real (Lupa, Scanner, Borrifador+Pano, Solda e Chave de Fenda)
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Transformar o mouse nas próprias ferramentas físicas da loja ao pegar Lupa, Limpeza (Borrifador + Pano), Soldador e Chave de Fenda para interagir diretamente sobre os objetos.
- **O que foi mudado:**
  - Adicionados 5 efeitos sonoros Web Audio táteis com throttle em `src/engine/sfx.ts` (`playSprayMist`, `playClothRub`, `playSolderSizzle`, `playScrewTurn`, `playFocusPing`).
  - Criado o motor determinístico `src/engine/workbenchMinigame.ts` com mapeamento dos sprites físicos (`lupa_fer001.png`, `scanner_fer002.png`, `solucao_limpeza_fer016.png`, `pano_limpeza_fer015.png`, `ferro_solda_fer011.png`, `chave_fenda_fer003.png`) e geradores de pontos da Lupa, trincas de solda, 4 parafusos e manchas orgânicas de sujeira/ferrugem.
  - Criado `src/components/InteractiveToolBenchModal.tsx`: bancada interativa em Canvas 2D a 60fps onde `cursor: none` substitui o ponteiro pela ferramenta física na mão — Lupa com lente real 2.2x, Scanner Raio-X com varredura de PCB, Borrifador que umidifica a sujeira + Pano que esfrega em `destination-out` com brilhos, Ferro de Solda com ponta incandescente/fumaça/faíscas fundindo pontos, e Chave de Fenda que gira/solta 4 parafusos, abre a carcaça e permite trocar o componente queimado. Inclui troca rápida `[1]`–`[6]` e botão `Concluir Rápido`.
  - Plugado no `src/App.tsx`: clicar nas ferramentas do balcão/bancada, na barra inferior, em `ExpandedMatModal` ou no botão **Mesa Tátil** abre a bancada mantendo todas as regras econômicas e de estoque existentes intactas e sem tocar em nenhum arquivo visual do Codex.
- **Arquivos afetados:** `src/engine/sfx.ts`, `src/engine/workbenchMinigame.ts`, `src/components/InteractiveToolBenchModal.tsx`, `src/App.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com `0` erros (`1616` módulos transformados, `dist/` gerado em `13.65s`); HTTP `200` verificado em `https://undermarket-web.vercel.app/` (`/` `/objetos_refino.html` `/box07.html`) e `http://localhost:3000/`.
- **Commit / Deploy:** GitHub `main` (commit conjunto) · Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_5N2fNUiH3xFD3iTZrNxLz4pqZnrp`).

## [2026-12-12 21:03] — Refinamento procedural do Box 07

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Manter o estilo pixel art subterrâneo em código e refiná-lo como a linguagem do jogo.
- **O que foi mudado:** Acrescentados detalhes procedurais de uso na mesa, juntas, parafusos, riscos e sombras de contato. Monitor, rádio, caneca, ferramentas e prancheta continuam sendo desenhados por código com animações preservadas.
- **Arquivos afetados:** src/scenes/shopDesk.ts, src/scenes/ShopInteriorCanvas.tsx, docs/referencias/box07_refino_codigo.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** TypeScript sem erros, build aprovado com aviso de chunk acima de 500 kB e captura visual conferida em http://localhost:3000/box07.html.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 20:57] — Bancada sem iluminação fixa

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Manter o novo estilo subterrâneo e deixar as luzes controladas pelo código.
- **O que foi mudado:** Substituída a bancada por uma versão com a luminária fisicamente presente, porém apagada. O brilho e a iluminação continuam sob controle do Canvas.
- **Arquivos afetados:** public/sprites/box07/bancada.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Conferência visual do PNG transparente em fundo escuro. Nenhum código de runtime alterado.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 20:52] — Pixel art subterrânea madura do Box 07

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Refazer a direção pixel art quadrada com atmosfera adulta e claramente subterrânea.
- **O que foi mudado:** Criada uma nova referência com teto baixo, lajes, dutos, ferrugem, fuligem, sombras profundas e âmbar restrito às luminárias. A composição funcional foi preservada.
- **Arquivos afetados:** docs/referencias/box07_pixel_subterraneo_maduro.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Comparação visual com a captura atual, conferindo porta, silhuetas, retrato, certificados, estoque, bancada, mesa, objetos e tapete.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 20:48] — Pixel art quadrada para o cenário do Box 07

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Aplicar ao cenário a mesma linguagem pixel art quadrada usada nos personagens.
- **O que foi mudado:** Criada uma referência visual integral do Box 07 com blocos de cor maiores, silhuetas modulares, contornos fortes e paleta reduzida. Nenhum runtime foi substituído nesta etapa.
- **Arquivos afetados:** docs/referencias/box07_pixel_quadrado.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Comparação visual com a captura atual, conferindo porta, retrato, certificados, estoque, bancada, mesa, objetos e tapete de reparo.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 20:44] — Comparação de direção visual do Box 07

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Criar duas imagens da loja para comparar uma direção 100% pixel art com uma direção de xilogravura japonesa.
- **O que foi mudado:** Geradas e arquivadas duas referências independentes da mesma composição. A pixel art foi tratada como possível linguagem funcional de jogo. A xilogravura foi tratada apenas como estudo de direção artística.
- **Arquivos afetados:** docs/referencias/box07_direcao_pixel_art.png, docs/referencias/box07_direcao_xilogravura.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Comparação visual da composição, paleta, leitura das áreas de interação e coerência subterrânea. Nenhum código de runtime foi alterado.
- **Commit / Deploy:** Não realizados.

> **REGRA OBRIGATÓRIA PARA TODOS OS AGENTES E PROGRAMADORES:**  
> Toda alteração no projeto (código, assets, organização de pastas, correção de bug ou deploy) **DEVE** ser registrada no topo deste arquivo com **data, hora, pedido original, resumo da mudança, arquivos afetados e verificação**.  
> Este diário funciona como linha do tempo para diagnosticar rapidamente onde qualquer bug pode ter surgido.

---

## [2026-12-12 20:43] — Mesa e eletrônicos da oficina

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Modernizar o computador de acordo com a cronologia, melhorar a mesa, o rádio, a caneca e os demais objetos mantendo as animações.
- **O que foi mudado:** Monitor plano, teclado, gráficos animados, rádio digital com medidor de áudio, café com vapor, bandeja, ferramentas e prancheta. Acabamento do tampo e tapete atualizado. O monitor acompanha o apagão e o rádio mantém o estado do jogador.
- **Arquivos afetados:** src/scenes/{ShopInteriorCanvas.tsx,shopDesk.ts}, public/sprites/box07/mesa/{monitor,radio,caneca,bandeja,lupa,scanner,limpador,solda,kitReparo,etiquetadora,embaladora,prancheta}.png, docs/referencias/box07_{mesa,cenario,apagao,certificados}.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Prova dos recortes em fundo escuro, Chrome no servidor de desenvolvimento em tela larga e 16:9, biblioteca em 2× com cliques no computador, rádio, café, sete ferramentas, tarefas e vitrine. TypeScript sem erros e build aprovado com aviso de chunk acima de 500 kB.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 20:42] — Sistema de Contrabando, Itens Roubados, Etiquetador, Fundo Falso & Vistorias da Guarda
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Implementar a próxima grande mecânica funcional de gameplay escolhida pelo momento do projeto ("pode fazer a que voce acha que faz sentido pro momento").
- **O que foi mudado:**
  - Estendidos `InventoryItem` e `GameState` em `src/data/types.ts` (compatível com saves existentes em `localStorage`) e criados tipos `GuardWantedAlert`, `GuardInspectionFinding` e `GuardInspectionReport`.
  - Criado o motor puro `src/engine/inspectionEngine.ts` com regras de legalidade por alvará (`REGULAR`, `SEM ALVARÁ`, `ROUBADO`, `LEGALIZADO VIA ETIQUETA`), injeção de itens roubados com pressa e desconto suspeito (`maybeInjectStolenItems`), desmanche em peças limpas (`computeDismantleYield`), ações do Etiquetador (`applyLabelerAction`: padrão, renomeação comercial `+10%`, selo falso `+12` atenção da Guarda), geração de alertas policiais, gatilho de eventos da Guarda (`shouldTriggerGuardEvent`), avaliação de vistoria com luz UV (`evaluateGuardInspection`) e recompensa por delação (`computeSuspectReportReward`).
  - Integrado ao `src/data/gameData.ts`: bônus comercial por renomeação, proteção do Fundo Falso fora da vitrine/visão de compradores e geração de ofertas suspeitas no balcão.
  - Criados os modais industriais diegéticos `src/components/LabelerModal.tsx` (Etiquetador Mecânico com 3 modos) e `src/components/GuardInspectionModal.tsx` (Informe de Carga Procurada e Auto de Vistoria UV do Sgt. Braga).
  - Plugado no `src/App.tsx`: indicador de Atenção da Guarda e Alerta Procurado no inspetor do Box 07, aviso vermelho da Lupa e botão **"Delatar Suspeito à Guarda"** no balcão, botões de **Etiquetador**, **Desmanchar** e **Fundo Falso** (`Cr$ 180`, até 3 slots) na bancada e armário, além de resfriamento de atenção ao encerrar o expediente. Nenhum arquivo visual do Codex foi tocado.
- **Arquivos afetados:** `src/data/types.ts`, `src/engine/inspectionEngine.ts`, `src/data/gameData.ts`, `src/components/LabelerModal.tsx`, `src/components/GuardInspectionModal.tsx`, `src/App.tsx`, `docs/DIARIO_DE_MUDANCAS.md`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com `0` erros (`1615` módulos transformados, `dist/` gerado em `12.02s`); servidor local `http://localhost:3000/` validado com HTTP `200`.
- **Commit / Deploy:** Pendente de commit/deploy conjunto quando encerrar a rodada visual do Codex.

## [2026-12-12 20:33] — Visor da galeria e quadros interativos

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Mostrar silhuetas pela porta e ampliar o retrato e os certificados, permitindo adicionar imagens.
- **O que foi mudado:** Visor amplo com reflexos, iluminação e pedestres em dois planos. Ampliação por clique, dois espaços para imagens PNG, JPEG ou WebP armazenadas em IndexedDB no navegador, com troca e remoção.
- **Arquivos afetados:** src/scenes/{ShopInteriorCanvas.tsx,streetWindow.ts,shopLights.ts,ShopFrames.tsx,shopFrames.css}, docs/referencias/box07_cenario.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Chrome no servidor de desenvolvimento, ampliação e Esc, duas imagens de teste, recarga, remoção individual e leitura pela biblioteca. TypeScript sem erros e build aprovado com aviso de chunk acima de 500 kB.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 20:27] — Retrato, certificados e iluminação do Box 07

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Incluir a foto de família, reservar espaço para certificados e controlar a iluminação por código para falhas e apagões.
- **O que foi mudado:** Retrato em sépia, dois suportes vazios no jogo e documentos de demonstração na biblioteca. Parede, porta e bancada sem luz pintada. Iluminação no Canvas vinculada à classe de apagão do D03. Simulação de falha e apagão na prévia.
- **Arquivos afetados:** public/sprites/box07/{parede.webp,porta.png,bancada.png,familia.png}, src/scenes/{ShopInteriorCanvas.tsx,shopLights.ts}, src/box07Preview.tsx, box07.html, docs/referencias/{box07_cenario.png,box07_apagao.png,box07_certificados.png} e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Servidor de desenvolvimento, Chrome na biblioteca e em /box07.html com três estados elétricos, quadros vazios e preenchidos, formatos largo e 16:9 e cliques em 2×. TypeScript sem erros, build aprovado com aviso de chunk acima de 500 kB. Apagão testado na demonstração.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 20:21] — Armário inteiro no Box 07

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Corrigir o corte da prateleira de estoque.
- **O que foi mudado:** Desenho integral do PNG, gaveteiros laterais, placa acima da moldura e itens alinhados às tábuas.
- **Arquivos afetados:** src/scenes/ShopInteriorCanvas.tsx, docs/referencias/box07_cenario.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Chrome no servidor de desenvolvimento, 1904 e 760 px, vitrine cheia e movimentação de estoque. Cliques em 2×. TypeScript sem erros e build aprovado com aviso de chunk acima de 500 kB.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 20:16] — Nitidez da oficina do Box 07

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Recuperar detalhes perdidos ao aplicar a arte na oficina.
- **O que foi mudado:** Canvas dimensionado pela área exibida e densidade de tela até 2×. Coordenadas lógicas preservadas e filtragem de alta qualidade nos sprites. Captura atualizada.
- **Arquivos afetados:** src/scenes/ShopInteriorCanvas.tsx, docs/referencias/box07_cenario.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Chrome no servidor de desenvolvimento, larguras 760, 1310 e 1906 em 1× e 2×. Cliques em porta, rádio, PC, café, estoque, lupa, solda e vitrine em 2×. TypeScript sem erros. Build passou com aviso de chunk acima de 500 kB.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 19:48] — Oficina interativa na biblioteca

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Montar o cenário híbrido do Box 07 na biblioteca a partir do conceito aprovado.
- **O que foi mudado:** Camadas de parede, porta, armário, bancada e tampo no Canvas compartilhado com o jogo. Iluminação de vitrine e CRT, osciloscópio animado e desenho anterior como reserva. Aba com simulação local de estoque e ferramentas sem acessar a partida.
- **Arquivos afetados:** public/sprites/box07/{parede.webp,tampo.webp,porta.png,armario.png,bancada.png}, src/scenes/ShopInteriorCanvas.tsx, src/box07Preview.tsx, box07.html, public/objetos_refino.html, vite.config.ts, docs/referencias/box07_cenario.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** TypeScript sem erros, build aprovado com aviso de chunk acima de 500 kB. Servidor de desenvolvimento e prévia de produção conferidos no Chrome em /objetos_refino.html#box07 e /box07.html. Prova visual da composição, cliques na porta, rádio, PC, café, armário, lupa, solda e vitrine. Sem simulação de negociação com cliente.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 18:41] — Conceito do interior do Box 07

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Imaginar a oficina a partir da captura do jogo.
- **O que foi mudado:** Adicionada referência visual do balcão, vitrine e bancada interna. Interface ilustrativa, sem integração.
- **Arquivos afetados:** docs/referencias/box07_interior_conceito.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Comparação visual com a captura original.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 18:35] — Oficina fechada do D03

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Refazer a oficina sem ferramentas expostas à rua subterrânea.
- **O que foi mudado:** Fachada de 228 × 174 px com porta de enrolar fechada, acesso lateral, visor iluminado, ventilação, laje, cobre e placa vazia.
- **Arquivos afetados:** public/sprites/fachadas/oficina.png, docs/referencias/d03_lote1_prova.png e docs/DIARIO_DE_MUDANCAS.md.
- **Verificação:** Prova em fundo escuro e aba Fachadas D03 conferidas no Chrome em localhost:3000/objetos_refino.html. TypeScript sem erros e build aprovado com aviso de chunk acima de 500 kB.
- **Commit / Deploy:** Não realizados.

## [2026-12-12 18:11] — Limpeza dos objetos e fachadas do D03, lote 1

- **Responsável:** Codex (Direção Visual & Assets)
- **Pedido:** Retirar JPGs sem uso, corrigir contagens e preparar quatro fachadas para aprovação antes da integração.
- **O que foi mudado:** Conferidos os nomes e caminhos no código. Removidos 106 JPGs com PNG homônimo e movidas quatro folhas para referências (41,2 MiB retirados de public). Recorte por BFS, limpeza dos vãos de telhado, descontaminação de borda e prova em #131826. Nova aba 🏪 Fachadas D03 com placas vazias. Motor preservado.
- **Arquivos afetados:** README.md, docs/AGENT_GUIDE/PIPELINE_DE_ASSETS.md, docs/DIARIO_DE_MUDANCAS.md, public/objetos_refino.html, public/sprites/objetos/*.jpg, docs/referencias/{caneca,pc,radio,wrench}_stages.jpg, docs/referencias/d03_lote1_prova.png e public/sprites/fachadas/{README.md,sua_loja.png,servico_publico.png,ferro_velho.png,oficina.png}.
- **Verificação:** npx tsc --noEmit sem erros. npm run build passou com aviso de chunk acima de 500 kB. dist/sprites/objetos contém apenas 107 PNGs. npm run dev e teste no Chrome em http://localhost:3000/objetos_refino.html com troca de abas e conferência visual das quatro fachadas.
- **Commit / Deploy:** Não realizados.

## Modelo de Nova Entrada (Copiar e Preencher no Topo)

```markdown
## [AAAA-MM-DD HH:MM] — Título Curto da Alteração
- **Responsável:** Nome do agente / desenvolvedor
- **Pedido:** O que o usuário pediu
- **O que foi mudado:** Resumo objetivo do que foi implementado/corrigido
- **Arquivos afetados:** `caminho/arquivo1`, `caminho/arquivo2`
- **Verificação:** `npx tsc --noEmit`, `npm run build`, teste em browser/URL
- **Commit / Deploy:** Hash Git e/ou link Vercel
```

---

## [2026-12-12 16:40] — Reorganização Completa de Pastas, Guias, GitHub e Deploy Vercel
- **Responsável:** Agente Mestre / Orquestrador
- **Pedido:** Organizar pastas do projeto, organizar o repositório no GitHub, fazer deploy em produção, criar guia mestre do game/direção visual, criar pasta de guia rápido para Codex/agentes/devs e criar diário obrigatório de mudanças com data e hora.
- **O que foi mudado:**
  - Estrutura `src/` modularizada em `src/engine/`, `src/data/`, `src/scenes/`, `src/components/` e `src/styles/` com atualização de todos os imports relativos (incluindo `declare module '../data/types'` em `tradeEngine.ts`).
  - Removidos duplicados/lixo (`objetos_refino.html.bak` e pasta duplicada `sprites/` na raiz).
  - Movido `objetos_refino.html` para `public/objetos_refino.html` (servido tanto em `/objetos_refino.html` local quanto na Vercel).
  - Separados ~16 MB de screenshots/conceitos não referenciados de `public/assets/` para `docs/referencias/aistudio/`, mantendo em `public/assets/aistudio/` apenas os 2 arquivos usados em runtime (`freesound_community-train-horn-fades-25194_f84a890e.mp3` e `Mapa_subterr_neo_de_Nova_Liberdade_6f9a3585.png`).
  - Documentos organizados em `docs/design/` e `docs/catalogos/`; scripts `.bat`/`.sh` agrupados em `scripts/`.
  - Criados [`docs/GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md`](./GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md), [`AGENTS.md`](../AGENTS.md), [`docs/AGENT_GUIDE/`](./AGENT_GUIDE/README.md), este diário e [`vercel.json`](../vercel.json), além de atualizado [`README.md`](../README.md) e [`.gitignore`](../.gitignore).
  - Repositório local sincronizado e enviado ao GitHub (`main`) + deploy de produção na Vercel validado.
- **Arquivos afetados:** `src/**`, `public/objetos_refino.html`, `docs/**`, `scripts/**`, `AGENTS.md`, `README.md`, `vercel.json`, `.gitignore`.
- **Verificação:** `cmd /c "npx tsc --noEmit && npm run build"` aprovado com 0 erros (`dist/` ~64 MB); validação HTTP 200 na Vercel e localhost.
- **Commit / Deploy:** GitHub `main` (`122d2a9`, `29a1d17`, `a321c41` + commit de registro dos links) · Vercel Produção: https://undermarket-web.vercel.app (deploy `dpl_AAbi1quDTm3X38wAnp1J7p4mrmBC`, validado HTTP 200 em `/`, `/objetos_refino.html` e `/sprites/d04/bloco_carvalho.png`).

---

## [2026-11-24 17:08] — Artes Finais e Integração Completa do Distrito 04 (Bairro das Casas)
- **Responsável:** Mestre (`App.tsx`) + Chat 03 (`district04NpcsData.ts`) + Chat 04 (`District04Scene.tsx`)
- **Pedido:** Criar o Distrito 04 explorável (bairro residencial) com vizinhos próprios, fundo subterrâneo em terraços e fachadas em pixel art 16-bit com placas vazias para texto em código, conectado ao Trem e ao Elevador.
- **O que foi mudado:**
  - Salvos 2 fundos parallax (`bg_d04_parallax.jpg`, `bg_d04_parallax_v2.jpg`) e recortadas 16 fachadas PNG transparentes de folhas `2×2` com descontaminação de halo branco e prova visual em fundo escuro (`public/sprites/d04/`).
  - Criado catálogo de 5 vizinhos do D04 (`Dona Celeste`, `Seu Geraldo`, `Cap. Henrique`, `Clara`, `Mateus`) em `src/data/district04NpcsData.ts`.
  - Criada cena explorável `src/scenes/District04Scene.tsx` com parallax, os 16 prédios PNG, letreiros em código nas placas vazias, acesso direto à casa do jogador (`PlayerHomeScene`), Padaria, Consultório, Cinema/Teatro e Bar Familiar.
  - Conectados Trem, Elevador e Mapa Subterrâneo ao `activeDistrict` (`3 | 4`) e `d04SpawnAt` em `src/App.tsx`, ativando `Distrito 4` em `src/data/gameData.ts`.
- **Arquivos afetados:** `src/scenes/District04Scene.tsx`, `src/data/district04NpcsData.ts`, `src/App.tsx`, `src/data/gameData.ts`, `public/sprites/d04/*`, `docs/referencias/referencia_distrito04.jpg`.
- **Verificação:** `npx tsc --noEmit` e `npm run build` aprovados (`1605` módulos); prova visual `preview_d04_all16_dark.png` verificada.

---

## [2026-11-23 23:39] — Elevador Vertical Interativo D1–D7 e Decorações de Rua PNG
- **Responsável:** Chat 06 (Sprites Rua) + Chat 04 (`ElevatorScene.tsx` / `engine.js`) + Mestre (`App.tsx`)
- **Pedido:** Gerar decorações da rua seguindo o estilo do Monumento dos Fundadores e substituir o modal simples do elevador por uma cena animada de cabine com subida/descida entre D1 e D7.
- **O que foi mudado:**
  - Gerados e aprovados 10 props de rua em PNG transparente (`public/sprites/rua/`: fonte, postes, bancos, canteiros, mesas de café, floreiras suspensas, vasos, trepadeiras, caixote, tambor) e plugados em `src/engine/engine.js`.
  - Criado `src/scenes/ElevatorScene.tsx` com física vertical de cabine, portas pantográficas, parallax no poço, mostrador de profundidade (`-40m` a `-380m`), áudio sintetizado e ascensorista Seu Arnaldo.
  - Plugado `<ElevatorScene />` no `src/App.tsx` ao entrar em `elevador_meio` ou `elevador`.
- **Arquivos afetados:** `src/scenes/ElevatorScene.tsx`, `src/engine/engine.js`, `src/App.tsx`, `public/sprites/rua/*`, `public/objetos_refino.html`.
- **Verificação:** `npx tsc --noEmit` e `npm run build` sem erros (`1603` módulos).

---

## [2026-11-21 14:05] — Sistema Dual de Arte do Protagonista, Motor de Trocas & Mercados
- **Responsável:** Mestre (`PixelSprites.tsx` / `playerSprite.js`) + Chat 05 (`tradeEngine.ts` / `MarketStallScene.tsx`)
- **Pedido:** Definir direção artística dual para personagens (estilo minimalista Gustavo Viselner na rua + retrato expressivo emoldurado nos diálogos) e atualizar o protagonista, além de padronizar bancas de mercado e motor transacional.
- **O que foi mudado:**
  - Criado `docs/design/DIRECAO_VISUAL_NPCS.md` e `docs/catalogos/CATALOGO_VISUAL_NPCS.md`.
  - Atualizado sprite do protagonista em `src/engine/playerSprite.js` (olhos minimalistas 2px) e criado `PixelPlayerPortrait` em `src/components/PixelSprites.tsx` (moldura de madeira com lupa na lapela), conectado em `App.tsx`, `ClientDialogueModal.tsx` e `StreetDialogueModal.tsx`.
  - Consolidado `src/engine/tradeEngine.ts` e `src/scenes/MarketStallScene.tsx` com ilustrações em `public/sprites/mercados/`.
- **Arquivos afetados:** `src/engine/playerSprite.js`, `src/components/PixelSprites.tsx`, `src/components/ClientDialogueModal.tsx`, `src/components/StreetDialogueModal.tsx`, `src/engine/tradeEngine.ts`, `src/scenes/MarketStallScene.tsx`, `src/App.tsx`.
- **Verificação:** `npx tsc --noEmit` e `npm run build` aprovados (`1602` módulos).

---

## [2026-11-18 03:49] — Arena de Boxe, Menu Vivo, Relacionamentos e Lotes de Objetos
- **Responsável:** Equipe multi-chat (`01` a `06`) + Mestre (`00`)
- **Pedido:** Implementar Arena/Clube de Luta, menu principal vivo com silhuetas, sistema de humor/memória social dos NPCs, mesa de inspeção expandida e geração em lote dos 217 sprites de objetos.
- **O que foi mudado:**
  - Criados `src/scenes/BoxingArenaScene.tsx`, `src/scenes/TrainCarriageScene.tsx`, `src/scenes/PlayerHomeScene.tsx`, `src/components/SubterraneanMapModal.tsx`, `src/components/ExpandedMatModal.tsx`.
  - Implementado sistema de afinidade, humor e memórias (`NpcRelationship`) em `gameData.ts` e `dialogueData.ts`.
  - Populados `public/sprites/objetos/` (217 PNGs) e `src/data/itemSprites.ts`.
- **Verificação:** `npx tsc --noEmit` e `npm run build` aprovados (`1600` módulos).

---

## [2026-11-14 21:57] — Commit Inicial no GitHub (`4161788`)
- **Responsável:** Criador / Importação inicial Google AI Studio
- **Pedido:** Subir protótipo inicial jogável do Distrito 03 (Nova Liberdade) em React + TypeScript + Canvas 2D.
- **O que foi mudado:** Base inicial de exploração lateral do D03, loja Box 07, inventário, reparos, áudio base e internacionalização em 5 idiomas.
- **Commit / Deploy:** GitHub `4161788` (base `e80939e`).
