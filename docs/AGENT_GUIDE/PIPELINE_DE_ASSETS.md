# Pipeline de Assets, Sprites e Recorte Limpo

---

## 1. Organização de `public/`

* `public/sprites/objetos/` — **217 PNGs** de objetos e ferramentas (4 estágios `nv0` a `nv3` ou variantes únicas), mapeados por `src/data/itemSprites.ts`.
* `public/sprites/rua/` — **10 PNGs** de props de rua no estilo do `monumento_trabalhadores.png`:
  `fonte_praca`, `poste_praca`, `banco_praca`, `canteiro_folhas`, `vaso_calcada`, `floreira_suspensa`, `trepadeira_parede`, `mesa_cadeiras_cafe`, `caixote_madeira`, `tambor_industrial`.
* `public/sprites/d04/` — **18 arquivos** do Distrito 04 (`bg_d04_parallax.jpg`, `bg_d04_parallax_v2.jpg` e 16 fachadas PNG transparentes).
* `public/sprites/mercados/` — **10 JPGs** (fundos de banca + retratos de mercadores para `MarketStallScene.tsx`).
* `public/sprites/fachadas/` — Pasta reservada para futuras fachadas PNG do Distrito 03 (padrão placa vazia).
* `public/assets/aistudio/` — Som do trem (`freesound_community-train-horn-fades-25194_f84a890e.mp3`) e mapa cavernoso (`Mapa_subterr_neo_de_Nova_Liberdade_6f9a3585.png`).
* `public/objetos_refino.html` — Painel visual de revisão/aprovação (`/objetos_refino.html`).

> **Importante:** Imagens antigas não usadas pelo código em runtime ficam em `docs/referencias/` para não inflar o bundle de produção (`dist/`).

---

## 2. Padrão de Geração em Folhas `2×2` & Recorte sem Halo Branco

Sempre que gerar fachadas ou props em lote a partir de imagem JPEG sobre fundo branco (`#FFFFFF`):

1. **Placa Limpa Obrigatória:** Toda fachada deve ter placa retangular escura **completamente vazia** para o nome ser desenhado em código (`Pixelify Sans`).
2. **Proporção 2D Frontal:** Base reta apoiada na calçada, zero ângulo isométrico.
3. **Recorte em 4 Estágios (Descontaminação de Matte Branco):**
   * **Estágio 1 (BFS externo):** Flood-fill a partir das bordas da célula removendo pixels brancos/cinza-claros conectados (`min >= 214 && max-min <= 26`). Proteger regiões de fumaça suave (ex.: chaminé do `sobrado_vila_a`).
   * **Estágio 2 (Vãos internos seguros):** Limpar vãos fechados apenas nas zonas de gradil/equipamentos de telhado e cercas frontais — **nunca** furar camisas brancas em varais, azulejos, cobogós ou centros claros de lanternas quentes (checar calor da borda `R - B`).
   * **Estágio 3 (Defringe & Descontaminação):** Dois passes nos pixels de borda tocando transparência, substituindo halo claro de JPEG pelo contorno escuro `#141013` com alpha suavizado.
   * **Estágio 4 (PROVA EM FUNDO ESCURO OBRIGATÓRIA):** Compor todos os PNGs recortados **em cima de um fundo escuro real** (ex.: `bg_d04_parallax_v2.jpg`) e inspecionar visualmente antes de aprovar. Nunca confiar apenas em visualização sobre fundo branco.

---

## 3. Como Desenhar no Canvas Sem Distorcer

```ts
if (img && img.complete && img.naturalWidth > 0) {
  const drawW = Math.round(targetHeight * (img.naturalWidth / img.naturalHeight));
  const drawX = Math.round(centerX - drawW / 2);
  const drawY = Math.round(bottomY - targetHeight);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, drawX, drawY, drawW, targetHeight);
  ctx.restore();
  ctx.imageSmoothingEnabled = false;
}
```
