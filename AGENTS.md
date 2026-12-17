# AGENTS.md — Instruções Rápidas para Agentes de IA & Desenvolvedores

Projeto: **UNDERMARKET — Nova Liberdade** (React 19 + TypeScript + Vite 7 + Canvas 2D).  
Idioma padrão do jogo e da documentação: **pt-BR** (mantendo chaves de tradução em `src/data/i18n.ts`).

---

## 1. Comandos Obrigatórios de Validação

Antes de considerar qualquer tarefa concluída (use `cmd /c` no Windows PowerShell caso scripts `.ps1` estejam bloqueados):

```bash
cmd /c "npx tsc --noEmit"   # Checagem estrita de tipos (0 erros)
cmd /c "npm run build"      # Build de produção Vite em dist/
cmd /c "npm run dev"        # Servidor local em http://localhost:3000/
```

---

## 2. Mapa Rápido de Pastas

* `src/App.tsx` — Orquestrador principal (estado `GameState`, save `localStorage`, roteamento entre D03, D04 e Cenas Fixas).
* `src/engine/` — Motor da rua D03 (`engine.js`, `engine.d.ts`), sprites procedurais (`playerSprite.js`, `monumentSprite.js`), lógica pura de transação/empréstimo (`tradeEngine.ts`) e áudio (`sfx.ts`).
* `src/data/` — Tipos (`types.ts`), catálogo/regras (`gameData.ts`), árvores de diálogo (`dialogueData.ts`), NPCs do D04 (`district04NpcsData.ts`), traduções (`i18n.ts`) e mapa de sprites (`itemSprites.ts`).
* `src/scenes/` — Cenas fixas e distritos (`MainMenu`, `MenuBackgroundCanvas`, `ShopInteriorCanvas`, `TrainCarriageScene`, `ElevatorScene`, `BoxingArenaScene`, `MarketStallScene`, `District04Scene`, `PlayerHomeScene`).
* `src/components/` — UI e modais (`PixelSprites`, `ClientDialogueModal`, `StreetDialogueModal`, `BackpackModal`, `ExpandedMatModal`, `PcTerminalModal`, `SubterraneanMapModal`).
* `src/styles/` — `styles.css`.
* `public/sprites/` — Assets servidos em `/sprites/...` (`objetos/`, `rua/`, `d04/`, `mercados/`, `referencias/`, `fachadas/`).
* `public/objetos_refino.html` — Painel interativo de aprovação visual de sprites (`/objetos_refino.html`).
* `docs/` — Documentação mestre, GDDs (`docs/design/`), catálogos (`docs/catalogos/`), guias técnicos (`docs/AGENT_GUIDE/`) e diário (`docs/DIARIO_DE_MUDANCAS.md`).

---

## 3. Regras Invioláveis

**Direção artística oficial:** antes de qualquer mudança visual em imagens, sprites ou código, ler [`docs/AGENT_GUIDE/DIRECAO_ARTISTICA_UNIFICADA.md`](./docs/AGENT_GUIDE/DIRECAO_ARTISTICA_UNIFICADA.md). Conteúdo novo é permitido; a identidade visual aprovada não pode ser reinventada.

1. **Cenário 100% subterrâneo:** Nunca desenhar céu aberto, sol ou horizonte externo.
2. **Proporções & Escala de Sprites:** Ao desenhar imagens no Canvas (`drawImage`), calcular sempre `drawW = Math.round(targetH * (img.naturalWidth / img.naturalHeight))` — nunca esticar imagens.
3. **Fachadas com Placa Vazia:** Não gerar texto dentro de imagens de fachadas/objetos; renderizar nomes dinamicamente em código para suportar nome customizado da loja e 5 idiomas.
4. **Edição Segura:** Respeitar contratos de props das cenas fixas ao mexer em componentes isolados; atualizações no `src/App.tsx` devem preservar a pausa do motor D03 (`engineRef.current?.setPaused(...)`) quando uma cena fixa ou outro distrito estiver ativo.
5. **Diário Obrigatório (`docs/DIARIO_DE_MUDANCAS.md`):** **TODA alteração relevante (feature, fix, refatoração, nova arte ou deploy) DEVE ser registrada no topo de [`docs/DIARIO_DE_MUDANCAS.md`](./docs/DIARIO_DE_MUDANCAS.md)** com data, hora, o que o usuário pediu, o que foi mudado, os arquivos afetados e a validação executada.

---

## 4. Documentação Complementar (Leia Antes de Codar)

* **Guia Rápido Completo:** [`docs/AGENT_GUIDE/README.md`](./docs/AGENT_GUIDE/README.md)
* **Arquitetura & Fluxos:** [`docs/AGENT_GUIDE/ARQUITETURA_E_PASTAS.md`](./docs/AGENT_GUIDE/ARQUITETURA_E_PASTAS.md)
* **Contratos de Dados & Props:** [`docs/AGENT_GUIDE/CONTRATOS_DE_DADOS.md`](./docs/AGENT_GUIDE/CONTRATOS_DE_DADOS.md)
* **Pipeline de Sprites & Recorte:** [`docs/AGENT_GUIDE/PIPELINE_DE_ASSETS.md`](./docs/AGENT_GUIDE/PIPELINE_DE_ASSETS.md)
* **Regras de Multi-Agentes & Diário:** [`docs/AGENT_GUIDE/REGRAS_E_DIARIO.md`](./docs/AGENT_GUIDE/REGRAS_E_DIARIO.md)
* **Direção Visual & Lore:** [`docs/GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md`](./docs/GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md)
