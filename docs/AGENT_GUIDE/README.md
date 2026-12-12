# Guia Rápido para Agentes (Codex / IA) & Desenvolvedores

> **Tempo de leitura: ~2 minutos.** Este diretório concentra tudo que um novo agente ou desenvolvedor precisa para entender o código, respeitar a direção visual e alterar o projeto sem introduzir regressões.

---

## 1. Índice do Guia Rápido

| Arquivo | O que você encontra lá |
| :--- | :--- |
| [`ARQUITETURA_E_PASTAS.md`](./ARQUITETURA_E_PASTAS.md) | Árvore completa de pastas, ciclo de vida de `App.tsx`, motores D03 vs. D04 e como adicionar novos distritos/cenas. |
| [`CONTRATOS_DE_DADOS.md`](./CONTRATOS_DE_DADOS.md) | Interfaces TypeScript (`GameState`, `InventoryItem`, `ClientEncounter`, `NpcRelationship`), props das cenas e formato de save. |
| [`PIPELINE_DE_ASSETS.md`](./PIPELINE_DE_ASSETS.md) | Organização de `public/sprites/`, recorte de folhas `2×2` sem halo branco, padrão de placa vazia e aprovação em `objetos_refino.html`. |
| [`REGRAS_E_DIARIO.md`](./REGRAS_E_DIARIO.md) | Regras de acoplamento zero para trabalho paralelo e modelo obrigatório de registro em `docs/DIARIO_DE_MUDANCAS.md`. |

Leitura complementar obrigatória de produto/arte: [`docs/GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md`](../GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md).

---

## 2. Onde Mexer Para Cada Tipo de Tarefa

| Se o pedido for sobre... | Abra primeiro estes arquivos |
| :--- | :--- |
| **Loja / Balcão / Bancada / Reparos** | `src/scenes/ShopInteriorCanvas.tsx`, `src/App.tsx`, `src/engine/tradeEngine.ts` |
| **Negociação / Barganha / Empréstimos** | `src/engine/tradeEngine.ts`, `src/data/gameData.ts`, `src/components/ExpandedMatModal.tsx` |
| **Diálogos / Humor / Memória de NPCs** | `src/data/dialogueData.ts`, `src/components/ClientDialogueModal.tsx`, `src/components/StreetDialogueModal.tsx` |
| **Rua do Distrito 03 (Comércio)** | `src/engine/engine.js`, `src/engine/engine.d.ts`, `src/engine/playerSprite.js` |
| **Rua do Distrito 04 (Casas)** | `src/scenes/District04Scene.tsx`, `src/data/district04NpcsData.ts` |
| **Trem / Elevador / Arena / Mercados / Casa** | `src/scenes/TrainCarriageScene.tsx`, `ElevatorScene.tsx`, `BoxingArenaScene.tsx`, `MarketStallScene.tsx`, `PlayerHomeScene.tsx` |
| **Retratos / Bustos / Sprites de Itens** | `src/components/PixelSprites.tsx`, `src/data/itemSprites.ts`, `public/sprites/` |
| **Traduções / Boletins / Textos** | `src/data/i18n.ts` |
| **Rastreio de Bugs & Histórico** | `docs/DIARIO_DE_MUDANCAS.md` |

---

## 3. Checklist Antes de Finalizar Qualquer Mudança

1. Conferir se `engineRef.current?.setPaused(...)` não foi quebrado ao adicionar novos modais/cenas.
2. Conferir se novos assets usados em runtime estão dentro de `public/` e referenciados com caminho absoluto a partir da raiz (`'/sprites/...'` ou `'/assets/...'`).
3. Rodar `cmd /c "npx tsc --noEmit"` e `cmd /c "npm run build"` com **0 erros**.
4. Registrar a mudança no topo de [`docs/DIARIO_DE_MUDANCAS.md`](../DIARIO_DE_MUDANCAS.md) com data, hora, pedido e arquivos alterados.
