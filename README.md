# UNDERMARKET — O Mundo de Baixo (Nova Liberdade)

> Simulador de comércio de sucata, restauração em bancada e exploração urbana subterrânea em 2D (React 19 + TypeScript + Vite + Canvas 2D).

---

## 🌐 Links do Projeto

* 🚀 **Jogo Online (Produção Vercel):** [https://undermarket-web.vercel.app](https://undermarket-web.vercel.app)
* 🎨 **Painel de Sprites (Online):** [https://undermarket-web.vercel.app/objetos_refino.html](https://undermarket-web.vercel.app/objetos_refino.html)
* 📦 **Repositório GitHub:** [sevenmaia/UNDERMARKET_WEB_GOOGLE_AI_STUDIO](https://github.com/sevenmaia/UNDERMARKET_WEB_GOOGLE_AI_STUDIO)
* 💻 **Local Dev:** `http://localhost:3000/` · **Painel de Sprites:** `http://localhost:3000/objetos_refino.html`

---

## 🎮 O Que Já Funciona

* **Distrito 03 (Comércio e Serviços — `src/engine/engine.js`):** Avenida subterrânea em parallax, monumentos, decorações PNG estilo Monumento (`public/sprites/rua/`), Box 07, Arena de Boxe (`BoxingArenaScene`), Bancas de Compra/Venda (`MarketStallScene`), NPCs de rua e Boletins.
* **Loja Box 07 (`ShopInteriorCanvas.tsx` + `tradeEngine.ts`):** Balcão de atendimento, inspeção com Lupa & Scanner, mesa expandida de lotes (`ExpandedMatModal`), diálogos ramificados com humor/memória (`ClientDialogueModal`), bancada de limpeza/solda/reparo/etiquetagem/embalagem, vitrine e Terminal PC com empréstimos e imóveis.
* **Transportes Animados:**
  * **Mini-Trem Subterrâneo (`TrainCarriageScene.tsx`):** Viagem entre D03 e D04 com vagões exploráveis e passageiros.
  * **Elevador Vertical (`ElevatorScene.tsx`):** Cabine industrial D1–D7 com física de subida/descida e poço em parallax.
* **Distrito 04 (Convivência e Moradias — `District04Scene.tsx`):** Bairro residencial com 16 fachadas PNG brasileiras, fundo parallax cavernoso, 5 vizinhos, Padaria, Consultório, Cinema/Teatro, Bar Familiar e o apartamento herdado do avô (`PlayerHomeScene.tsx`).

### ⌨️ Controles
* `A` / `D` ou `Setas`: Mover na rua
* `Shift`: Correr (consome fôlego)
* `E`: Entrar em estabelecimentos / Falar com NPCs
* `1`–`4`: Atalhos da mochila · `B` / `I`: Abrir mochila · `Esc`: Voltar/Fechar

---

## 🗂️ Estrutura Organizada de Pastas

```text
UNDERMARKET_WEB_GOOGLE_AI_STUDIO/
├── AGENTS.md                        # Instruções rápidas para Codex e agentes de IA
├── README.md                        # Visão geral do projeto
├── vercel.json                      # Build estático Vite na Vercel
├── index.html / preview.html
├── scripts/                         # Atalhos locais (.bat / .sh)
├── public/
│   ├── objetos_refino.html          # Painel de revisão de sprites (/objetos_refino.html)
│   ├── assets/aistudio/             # Áudio do trem e mapa subterrâneo
│   └── sprites/                     # objetos/ (107 PNGs), fachadas/ (4 PNGs), d04/ (18), rua/ (10), mercados/ (10), referencias/ (3)
├── docs/
│   ├── GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md   # Guia mestre de gameplay, lore, paleta e estilo visual
│   ├── DIARIO_DE_MUDANCAS.md        # Registro obrigatório com data e hora de cada alteração
│   ├── AGENT_GUIDE/                 # Guia rápido para Codex, IAs e programadores
│   ├── design/                      # GDDs, UNDERMARKET_SPEC e guias visuais
│   ├── catalogos/                   # Catálogos de itens, grid, NPCs e ideias
│   └── referencias/                 # Imagens conceituais e arquivos históricos
└── src/
    ├── main.tsx / App.tsx / preview.js
    ├── engine/                      # engine.js, playerSprite.js, monumentSprite.js, tradeEngine.ts, sfx.ts
    ├── data/                        # types.ts, gameData.ts, dialogueData.ts, district04NpcsData.ts, i18n.ts, itemSprites.ts
    ├── scenes/                      # Menu, Loja, Distritos, Trem, Elevador, Arena, Mercados, Casa
    ├── components/                  # Modais de diálogo, PC, mochila, mesa expandida, mapa e PixelSprites
    └── styles/styles.css
```

---

## 🛠️ Como Rodar Localmente

```bash
npm install
cmd /c "npm run dev"        # Servidor local em http://localhost:3000/
cmd /c "npx tsc --noEmit"   # Verificação de tipos TypeScript
cmd /c "npm run build"      # Build de produção em dist/
```

---

## 📚 Documentação Essencial

* **Para entender o jogo e a direção visual:** [`docs/GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md`](./docs/GUIA_MESTRE_DO_GAME_E_DIRECAO_VISUAL.md)
* **Para Codex, agentes de IA e novos programadores:** [`AGENTS.md`](./AGENTS.md) e [`docs/AGENT_GUIDE/README.md`](./docs/AGENT_GUIDE/README.md)
* **Para rastrear mudanças e bugs por data/hora:** [`docs/DIARIO_DE_MUDANCAS.md`](./docs/DIARIO_DE_MUDANCAS.md)
