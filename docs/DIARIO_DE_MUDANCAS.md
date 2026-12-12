# Diário de Mudanças & Rastreio de Bugs — UNDERMARKET

> **REGRA OBRIGATÓRIA PARA TODOS OS AGENTES E PROGRAMADORES:**  
> Toda alteração no projeto (código, assets, organização de pastas, correção de bug ou deploy) **DEVE** ser registrada no topo deste arquivo com **data, hora, pedido original, resumo da mudança, arquivos afetados e verificação**.  
> Este diário funciona como linha do tempo para diagnosticar rapidamente onde qualquer bug pode ter surgido.

---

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
