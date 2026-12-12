# Regras de Trabalho em Paralelo & Uso do Diário

---

## 1. Regras de Acoplamento Zero (Multi-Agentes / Chats Separados)

Para evitar que dois agentes sobrescrevam o trabalho um do outro na mesma pasta:

| Papel / Especialidade | Arquivos Exclusivos |
| :--- | :--- |
| **Mestre / Integrador (`App.tsx`)** | `src/App.tsx`, `src/data/types.ts`, `docs/DIARIO_DE_MUDANCAS.md` |
| **Motor & Cenas Avançadas** | `src/engine/engine.js`, `src/scenes/District04Scene.tsx`, `ElevatorScene.tsx`, `TrainCarriageScene.tsx`, `BoxingArenaScene.tsx` |
| **Economia & Modais Simples** | `src/data/gameData.ts`, `src/engine/tradeEngine.ts`, `src/scenes/MarketStallScene.tsx`, `src/components/*Modal.tsx` |
| **Lore de NPCs & Diálogos** | `src/data/dialogueData.ts`, `src/data/district04NpcsData.ts`, `ClientDialogueModal.tsx`, `StreetDialogueModal.tsx` |
| **Sprites & Artes** | `public/sprites/**`, `public/objetos_refino.html`, `src/data/itemSprites.ts`, `src/components/PixelSprites.tsx` |

* **Regra 1:** Um agente que cria uma cena nova (`src/scenes/*.tsx`) deve exportar a interface `*Props` e não editar `src/App.tsx` simultaneamente ao Mestre.
* **Regra 2:** Sempre validar `cmd /c "npx tsc --noEmit && npm run build"` após mover arquivos ou alterar interfaces compartilhadas.

---

## 2. Regra Obrigatória do Diário de Mudanças (`docs/DIARIO_DE_MUDANCAS.md`)

Toda vez que qualquer pedido do usuário resultar em mudança no código, assets, arquitetura, docs ou deploy:

1. Abra [`docs/DIARIO_DE_MUDANCAS.md`](../DIARIO_DE_MUDANCAS.md).
2. Insira uma nova entrada **no topo da lista cronológica** (mais recente primeiro) usando o modelo exato:

```markdown
## [YYYY-MM-DD HH:MM] — Título Curto da Alteração
- **Responsável:** (Ex: Mestre / Codex / Chat 04)
- **Pedido:** O que foi solicitado pelo usuário neste momento.
- **O que foi mudado:** Resumo objetivo das alterações implementadas.
- **Arquivos afetados:** Lista exata dos caminhos modificados/criados/removidos.
- **Verificação:** Resultado de `npx tsc --noEmit`, `npm run build` e testes visuais/URL.
- **Commit / Deploy:** Hash do commit no GitHub e URL de deploy (quando aplicável).
```

3. **Por que isso é obrigatório:** Caso apareça um bug dias depois, basta ler as últimas entradas de [`docs/DIARIO_DE_MUDANCAS.md`](../DIARIO_DE_MUDANCAS.md) + `git log` para saber exatamente o que mudou, por que mudou e qual arquivo reverter ou inspecionar primeiro.
