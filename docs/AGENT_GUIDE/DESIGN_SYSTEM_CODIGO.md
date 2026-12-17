# Design System & Arte em Código — UNDERMARKET (Nova Liberdade)

Fonte normativa complementar à [Direção Artística Unificada](./DIRECAO_ARTISTICA_UNIFICADA.md) para criar **fachadas, interiores, fundos parallax, animações, sprites e NPCs 100% em código (Canvas 2D TypeScript/JavaScript)**, sem depender de geração de novas imagens raster.

O catálogo interativo ao vivo com prévias HiDPI, botão de cópia de código, prompts e rubrica fica na **Biblioteca / Estúdio de Criação** (`src/library/` -> `#/codigo/design-system`).

---

## 1. Regras Invioláveis de Produção em Código

1. **Zero imagens raster novas** nas novas peças feitas por código: usar primitivas Canvas 2D (`snap`, `pRect`, `pBox`, `pStepLine`, `drawMasonryShell`, `drawAwning`, `drawSignPlate`, `drawUnifiedCharacter`) ou buffers offscreen 1x blitados com `ctx.imageSmoothingEnabled = false`.
2. **Cenário 100% subterrâneo**: nunca desenhar céu aberto, nuvens ou horizonte externo; fechar sempre o topo com abóbada de basalto, treliças metálicas, passarelas e dutos.
3. **Grade estrita de pixels**:
   - **Rua & Fachadas:** múltiplos de **`3px`** (`snap(v, 3)`).
   - **Interiores, Cabines, Móveis & Props de Bancada:** múltiplos de **`2px`** (`snap(v, 2)`).
   - **Personagens canônicos (`unifiedCharacter.ts`):** malha base **`24×44 px`**.
4. **Contorno escuro unificado**: `#141013` (arquitetura/props) e `#141017` (personagens) — evitar `#000000` puro.
5. **Placas vazias + texto dinâmico em código**: usar `drawSignPlate()` com texto e tag passados como parâmetro para preservar suporte a nome customizado da loja e 5 idiomas (`src/data/i18n.ts`).
6. **Texto nítido em telas HiDPI**:
   - Todo `<canvas>` deve usar `syncHiDpiCanvas(canvas, ctx, logicalW, logicalH, measureEl)` de [`src/engine/canvasCrisp.ts`](../../src/engine/canvasCrisp.ts).
   - CSS do `<canvas>` deve usar `image-rendering: auto;` (nunca `pixelated`), enquanto o contexto mantém `ctx.imageSmoothingEnabled = false`.
   - Rótulos e placas (`<= 18px`) devem usar `bold "JetBrains Mono", monospace` com tamanho `>= 9.5px–10px` e `maxWidth`.
   - Após `ctx.translate` de tremor de tela, restaurar `ctx.setTransform(hiDpi.scaleX, 0, 0, hiDpi.scaleY, 0, 0)` (nunca `(1, 0, 0, 1, 0, 0)`).

---

## 2. Paleta Oficial Subterrânea

| Grupo | Tokens Hex | Uso Principal |
| --- | --- | --- |
| **Contorno & Base** | `#141013`, `#141017`, `#17131E`, `#1c1a24`, `#221f2d` | Contornos, fundo da caverna, piso antiderrapante, chapas rebitadas |
| **Concreto & Alvenaria** | `#2b2833`, `#2e2938`, `#3e3a4a`, `#4b4859`, `#635d73` | Fachadas D03, Box 07, cornijas, pilastras e realces de aço |
| **Madeira & Latão** | `#4a2e1f`, `#63402c`, `#8c5a38`, `#a37b36`, `#b5934e`, `#5c361c` | Portas, bancadas, móveis D04, corrimão e bronze envelhecido |
| **Acentos & Luzes** | `#E29A3C`, `#f5b041`, `#FEF3C7`, `#50C8C2`, `#7cc447`, `#f05d4e`, `#DC2626` | Âmbar oficina, filamentos, CRT/metrô ciano, hidroponia, coral D04 |
| **Toldos** | `#8f2d28` / `#661c18`, `#245257` / `#17363a`, `#3b5724` / `#253816` | Listras de fachada em contraste 2-tons (carmesim, petróleo, musgo) |
| **Personagens** | `#D9A47C`, `#B98664`, `#8D5B3A`, `#25232E`, `#5A341E`, `#3B4250` | Peles, calça cargo, bota couro e ombreiras táticas |

---

## 3. Escala & Contratos por Tipo de Asset

- **Fachadas (`drawFacade...`)**:
  - Altura padrão 1-andar: `159–162 px` (+ platibanda `27–30 px`); prédios D04 `220–320 px`.
  - Protagonista na rua: `scale = 2` (`88 px` de altura total); porta `57×99 px`.
  - Aceitar `(ctx, sx, groundY, elapsed, { animate, showSignText })`.
- **Interiores (`drawInterior...`)**:
  - Grade `2px`, câmera lateral frontal ou Top-Down `3/4` com `walkableRect`.
  - Aceitar flags de camadas `{ bg, furniture, npc, lights }` para Y-Sort e oclusão de balcão sobre as pernas do personagem.
- **Fundos Parallax (`drawSubterraneanParallaxScene`)**:
  - 5 camadas ordenadas: `L0` Abóbada (`0.12x`), `L1` Treliças/Passarela/Dutos (`0.35x`), `L2` Edifícios distantes (`0.60x`), `L3` Cabos/Estufas/Feixes (`1.0x`), `L4` Calçada & Atores (`1.0x`).
- **Personagens & NPCs (`unifiedCharacter.ts`)**:
  - Proporção fixa `24×44 px` (Cabeça `12×12` em `y=1..12`, Tronco `16×14` em `y=13..26`, Pernas `14×17` em `y=27..43`, âncora `footY`).
  - Novos NPCs devem ser definidos via `UnifiedCharacterProfile` sem inventar nova anatomia.

---

## 4. Rubrica de Auditoria Visual (10 Pontos — Fluxo Codex/GPT)

Todo código gerado por Codex ou GPT deve passar nestes 10 critérios antes de entrar no jogo:

1. **Zero céu aberto / sol** (apenas abóbada e estrutura subterrânea).
2. **Snap rígido** na grade (`3px` rua / `2px` interior).
3. **Contorno escuro unificado** (`#141013` / `#141017`, sem `#000000`).
4. **Sombreamento em 2–3 blocos chapados** (gradientes apenas em luz aditiva).
5. **Escala humana ancorada em `24×44`** (testado com Davi lado a lado).
6. **Câmera ortogonal consistente** (frontal ou Top-Down `3/4`, sem misturar perspectivas).
7. **Placa estática vazia + texto dinâmico em código** (`drawSignPlate` + `JetBrains Mono`).
8. **Camadas separadas** (`bg`, `furniture`, `npc`, `lights`).
9. **Texto nítido em HiDPI** (`syncHiDpiCanvas` + `imageRendering: 'auto'` + fonte `>= 9.5px`).
10. **Paleta subterrânea coerente** (sem neons saturados ou tons lavados fora da tabela).
