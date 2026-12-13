# Diário de Mudanças & Rastreio de Bugs — UNDERMARKET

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
