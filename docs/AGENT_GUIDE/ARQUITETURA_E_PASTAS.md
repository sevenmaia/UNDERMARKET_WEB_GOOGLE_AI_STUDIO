# Arquitetura do Projeto & Mapa de Pastas

---

## 1. Estrutura de Diretórios

```text
UNDERMARKET_WEB_GOOGLE_AI_STUDIO/
├── AGENTS.md                        # Regras rápidas descobertas automaticamente por Codex/agentes
├── README.md                        # Visão geral, links e setup do projeto
├── vercel.json                      # Configuração de build estático Vite na Vercel
├── index.html                       # Entrada React (carrega ./src/main.tsx)
├── preview.html                     # Redirecionamento leve para ./dist/index.html
├── package.json / tsconfig.json / vite.config.ts
├── scripts/
│   ├── ABRIR_OBJETOS_REFINO.bat     # Abre painel visual offline
│   ├── START_PREVIEW.bat            # Servidor local simples (porta 8000)
│   └── START_PREVIEW.sh
├── public/                          # Copiado 1:1 para dist/ no build e na Vercel
│   ├── objetos_refino.html          # Painel interativo de aprovação de sprites (/objetos_refino.html)
│   ├── assets/aistudio/             # Som do trem (.mp3) e mapa subterrâneo (.png)
│   └── sprites/
│       ├── objetos/                 # 217 sprites de itens (N0–N3 e variantes únicas)
│       ├── rua/                     # 10 props PNG da rua estilo Monumento
│       ├── d04/                     # 2 fundos parallax + 16 prédios PNG do Distrito 04
│       ├── mercados/                # 10 ilustrações de bancas e retratos de mercadores
│       ├── referencias/             # Referências usadas no catálogo HTML
│       └── fachadas/                # Reservado para fachadas PNG futuras do D03
├── docs/
│   ├── GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md
│   ├── DIARIO_DE_MUDANCAS.md        # Registro cronológico obrigatório de mudanças
│   ├── AGENT_GUIDE/                 # Guias técnicos rápidos para IAs e devs
│   ├── design/                      # GDDs, SPEC e guias de direção de arte
│   ├── catalogos/                   # Catálogos de 311 itens, grids, NPCs e ideias
│   └── referencias/                 # Conceitos, screenshots históricos e guias visuais
└── src/
    ├── main.tsx                     # Bootstrap React + estilos
    ├── App.tsx                      # Orquestrador central de estado e navegação
    ├── preview.js                   # Entrada isolada sem React para preview.html/engine
    ├── styles/styles.css            # Tema industrial escuro, variáveis CSS e HUD
    ├── engine/                      # Motor D03, áudio e regras transacionais puras
    ├── data/                        # Tipos, catálogos, diálogos, i18n e mapeamento de sprites
    ├── scenes/                      # Menu, loja, distritos e cenas fixas fullscreen
    └── components/                  # Modais, terminais e retratos PixelSprites
```

---

## 2. Como o `App.tsx` Orquestra o Jogo

* **Estado Persistido (`state: GameState`):** Salvo automaticamente no `localStorage` sob a chave `SAVE_STORAGE_KEY` (`'undermarket_setor07_save_v2'`).
* **Estados de Navegação:**
  * `inMainMenu: boolean` — Exibe `<MainMenu />` sobre o `<MenuBackgroundCanvas />` (que roda `engine.js` em `menuMode: true` apenas com silhuetas de fundo).
  * `activeDistrict: 3 | 4` — Alterna entre a rua do Distrito 03 (Canvas permanente em `engineRef`) e a rua do Distrito 04 (`<District04Scene />`).
  * `activeLoc: LocationId | null` — Abre a tela interna correspondente (`sua_loja`, `estacao_trem`, `elevador_meio`/`elevador`, `arena_boxe`, `ferro_velho`/`oficina`/`doca`/`bar`/`barracas_comida` ou modal simples de fallback).
  * `d04SpawnAt` e `elevatorStartDistrict` — Sincronizam em qual porta/andar o jogador aparece ao desembarcar do Trem ou do Elevador.
* **Pausa do Motor D03:** Sempre que `inMainMenu`, `activeDistrict !== 3`, `activeLoc`, `showMap`, `activeStreetNpcId` ou `!state.setupDone` for verdadeiro, `engineRef.current?.setPaused(true)` pausa física, teclado e áudio do trem no D03.

---

## 3. Como Adicionar Uma Nova Cena Fixa ou Novo Distrito

1. **Nova Cena Fixa (`src/scenes/MinhaCenaScene.tsx`):**
   * Exporte a interface `MinhaCenaSceneProps` recebendo apenas os dados e callbacks necessários (`money`, `onClose`, `onAdvanceTime`, `onNotify`, etc.).
   * Gerencie `Escape` internamente (fechando sub-diálogos antes de chamar `onClose()`).
2. **Novo Local no `LocationId` (`src/data/types.ts`):**
   * Adicione o ID ao union `LocationId` e exclua-o do modal genérico de fallback em `src/App.tsx` (bloco `{activeLoc && activeLoc !== ...}`).
3. **Atualize `src/App.tsx` e `docs/DIARIO_DE_MUDANCAS.md`:**
   * Conecte os callbacks no `App.tsx` (note que o helper de avanço de horas em `App.tsx` se chama `advanceTime(hours)`) e documente no diário.
