# Guia para Codex — Criação de Cenários Internos & Uso do Estúdio de Criação

Este guia permite que o **Codex** (ou qualquer agente) crie, calibre e teste novos cenários internos **Top-Down 3/4** para **UNDERMARKET — Nova Liberdade** com **baixo consumo de tokens**, usando o **Estúdio de Criação** como bancada de teste ao vivo antes de integrar ao jogo principal.

> **Escopo:** este guia trata das salas independentes top-down. Para direção artística em todas as câmeras, sprites e código, prevalece [`DIRECAO_ARTISTICA_UNIFICADA.md`](./DIRECAO_ARTISTICA_UNIFICADA.md). O `CHAR_SCALE = 1.75` citado abaixo é histórico; conferir o valor efetivo no código e testar contra o personagem-base antes de alterar escala.

---

## 1. Mapa Oficial de Câmeras do Jogo (Não Misturar Escopos)

1. **Box 07 (Sua Loja):** **MANTER INTACTO** (`ShopInteriorCanvas` — visão frontal tátil de mesa, ferramentas e atendimento). Não converter para Top-Down.
2. **Ruas dos Distritos (D03, D04):** Side-Scroll horizontal com parallax.
3. **Interiores Específicos (Apto 12, Quartos, Depósitos, Salas Fechadas):** **Top-Down 3/4 Modular** (salas independentes 16-bit em `#09090d`).
4. **Túneis, Estações & Passagens Multi-Nível (D03↔D05, Metrô, Dutos):** **Side-Scroll em Corte Transversal (Cross-Section)** com **escadas diagonais, passarelas, múltiplos andares (subir/descer), cones de luz volumétrica e sombras** (referências em `public/referencias/inspiracao/ref_sidescroll_escadas_luz.jpg` e `ref_sidescroll_metro_acao.jpg`).

---

## 2. Regra de Ouro (Economia de Tokens & Padrão Visual)

**NÃO desenhe salas inteiras em centenas de linhas de `pRect`.**
O padrão oficial de interiores do projeto é:
- **Arte 16-bit estática da sala independente** em `public/sprites/interiores/<id>.jpg` (proporção `4:3`, espaço lógico `800×600`, desenhada com `imageSmoothingEnabled = false`).
- **Configuração declarativa (~25 linhas)** em `ROOMS` dentro de `src/library/InteriorStudioLabPage.tsx` com `floorBounds`, `covers`, `doors`, `tvSpot`, `enemySpawns` e `lightPools`.

Assim, adicionar uma sala completa gasta pouquíssimos tokens e mantém 100% de fidelidade visual.

---

## 2. Padrão Visual Oficial das Salas Independentes (16-bit UNDERMARKET)

Todas as novas salas **devem** seguir exatamente a mesma identidade das 3 salas já aprovadas (`apto12_sala_independente.jpg`, `apto12_quarto_independente.jpg` e `sala_tatica_deposito_independente.jpg`):

- **Ângulo de câmera:** Top-Down 3/4 (oblíquo) — vê o piso, a face vertical da parede norte e a moldura dupla do topo das paredes.
- **Enquadramento:** Sala independente isolada em **fundo preto sólido `#09090d`**, com **moldura octogonal/chanfrada dupla em aço roxo-chumbo** (`#262533` / `#3d3b4f` / `#585163`) e contornos escuros `#141013`.
- **Paleta obrigatória:**
  - Void e contornos: `#09090d`, `#141013`
  - Paredes/estruturas subterrâneas: `#262533`, `#3d3b4f`, `#585163`
  - Madeira/tijolo/caixotes: `#4f3524`, `#6e4830`, `#8f5d38`
  - Luz quente/âmbar/segurança: `#b86228`, `#E29A3C`, `#fde68a`
  - Telas CRT/terminais/janelas de túnel: `#164e63`, `#50C8C2`, `#67e8f9`
- **Regras invioláveis:**
  1. **100% subterrâneo:** nunca desenhar céu aberto, sol ou janelas externas.
  2. **Sem texto, sem HUD e sem personagens** dentro da imagem da sala.
  3. **Zoom próximo (escala humana):** móveis e portas grandes o bastante para casar com o personagem `24×44` renderizado em `CHAR_SCALE = 1.75` (`~42×77px` no espaço `800×600`).

### Template de Prompt para Gerar Novas Salas
```text
Authentic, chunky 16-bit SNES/GBA/Eastward pixel art standalone top-down 3/4 oblique interior room for UNDERMARKET — Nova Liberdade.
Bold visible square pixels, thick #141013 outlines, flat cel-shaded clusters and subtle dithering ONLY (NO smooth airbrush gradients, NO HD painting blur).
Octagonal chamfered double-rimmed slate-plum steel wall border (#262533 / #3d3b4f) framed cleanly in solid #09090d void on all 4 sides.
Closer human-scaled room zoom matching 24x44 pixel characters. 100% underground (NO sky or sunlight).
[DESCREVER AQUI OS MÓVEIS, PISO, PAREDE NORTE, ILUMINAÇÃO ÂMBAR/CIANO E PORTAS]
NO text, NO letters, NO HUD, NO characters inside the room.
```

---

## 3. Passo a Passo para Adicionar uma Nova Sala no Estúdio

### Passo 1 — Salvar a imagem
Coloque o arquivo em:
`public/sprites/interiores/<nome_da_sala>.jpg`

### Passo 2 — Catalogar na Galeria do Estúdio
Edite `src/library/libraryCatalog.ts` e adicione o item em `SALAS_INDEPENDENTES`:
```ts
{
  id: 'sala_bar_familiar',
  name: 'Bar Familiar · Interior (16-bit)',
  subgroup: 'Serviços D04 · Interiores',
  badge: 'Novo · 16-bit',
  src: '/sprites/interiores/bar_familiar_interior.jpg',
  tags: ['top-down 3/4', 'bar', 'd04', 'modular'],
},
```

### Passo 3 — Registrar a Sala Jogável no Lab Top-Down 3/4
Edite `src/library/InteriorStudioLabPage.tsx`:
1. Adicione o novo ID em `type RoomId = 'apto12_sala' | 'apto12_quarto' | 'deposito_tatico' | '<novo_id>';`
2. Adicione a imagem no objeto `roomImgs` dentro do `useEffect`.
3. Adicione o objeto `RoomDef` em `ROOMS`:
```ts
novo_id: {
  id: 'novo_id',
  name: 'Nome Completo da Sala (16-bit)',
  shortName: 'Botão Curto',
  imageSrc: '/sprites/interiores/<nome_da_sala>.jpg?v=1',
  defaultMode: 'exploracao', // ou 'combate'
  floorBounds: { minX: 130, maxX: 670, minY: 240, maxY: 480 },
  spawn: { x: 400, y: 440 },
  covers: [
    { id: 'balcao', label: 'Balcão', x: 260, y: 270, w: 220, h: 52 },
  ],
  tvSpot: { x: 280, y: 260 }, // opcional: ativa TV CRT funcional com [E]
  doors: [
    {
      x: 400,
      y: 478,
      label: '[E] VOLTAR AO APTO 12',
      targetRoom: 'apto12_sala',
      targetSpawn: { x: 304, y: 428 },
    },
  ],
  enemySpawns: [
    { x: 560, y: 310, name: 'Invasor', profileIdx: 2, hp: 95 },
  ],
  lightPools: [
    { x: 400, y: 260, r: 110, color: 'rgba(253, 224, 138, 0.10)' },
  ],
},
```

### Passo 4 — Calibrar Hitboxes e Covers Visualmente no Estúdio
1. Abra o Estúdio (`npm run studio`).
2. Entre na aba da nova sala e clique no botão **`Covers`** (ícone de olho na barra superior).
3. O retângulo **verde** mostra `floorBounds` (onde o personagem pode andar) e os retângulos **ciano** mostram cada `cover` (bloqueia movimento, bloqueia tiros e ativa cobertura com `[Espaço]` / `Mouse 2`).
4. Ajuste `x, y, w, h` até alinhar perfeitamente aos móveis da arte.

---

## 4. Acesso, Comandos e Deploy do Estúdio de Criação

### Rodar localmente (para Codex testar via browser ou usuário testar ao vivo)
```bash
cmd /c "npm run studio"
```
- Abre na porta `3001` (ou próxima livre: `3002`, `3003`).
- Rotas úteis do Estúdio:
  - `#/estudio/interior-apto12` — **Lab Top-Down 3/4** (Exploração, Portas, TV CRT, Combate Cover & Rendição, Seletor de Parallax)
  - `#/interiores/salas-independentes` — **Galeria das Salas Independentes 16-bit**
  - `#/inspiracao/angulos-e-referencias` — **Mural de Inspiração & Ângulos de Câmera**
  - `#/combate/arena-armas` — **Lab de Combate (Boxe & Armas)**
  - `#/npcs/simulador` — **Simulador Jogável de NPCs**

### Validação obrigatória antes de encerrar qualquer tarefa
```bash
cmd /c "npx tsc --noEmit"
cmd /c "npm run build:studio"
cmd /c "npm run build"
```
- `npm run build:studio` gera `dist-library/` já com `dist-library/index.html` pronto para hospedagem.
- `npm run build` gera `dist/` (jogo principal), removendo automaticamente `biblioteca.html` e `public/referencias/`.

### Deploy do Estúdio de Criação na Vercel (projeto separado do jogo principal)
```bash
cmd /c "cd dist-library && npx vercel deploy --prod --yes --name undermarket-studio-criacao"
```
- **URL Oficial do Estúdio:** `https://undermarket-studio-criacao.vercel.app`
- **Importante:** Sempre execute o deploy do Estúdio a partir de `dist-library/` para **nunca** sobrescrever o `.vercel` do jogo principal na raiz.

### Diário obrigatório
Toda nova sala ou mudança no Estúdio deve ser registrada no topo de `docs/DIARIO_DE_MUDANCAS.md` (conforme regra 5 do `AGENTS.md`).

---

## 5. Especificação: Cenários de Túneis & Passagens Multi-Nível (Corte Transversal com Escadas)

Quando a tarefa for um **túnel, estação subterrânea, galeria de manutenção ou passagem com desníveis** (inspirado em `ref_sidescroll_escadas_luz.jpg` e `ref_sidescroll_metro_acao.jpg`):

- **Formato visual:** Corte transversal 2D (`Cross-Section`) emoldurado por preto sólido `#09090d` nas áreas de rocha/estrutura sólida, revelando **2 a 3 níveis verticais** (andar inferior + mezanino/passarela superior) conectados por **escadas diagonais** ou **escadas verticais (ladders)**.
- **Iluminação:** Luminárias no teto com **cones de luz volumétrica** (âmbar `#E29A3C` ou fluorescente frio `#50C8C2`), criando zonas claras e sombras para exploração, furtividade ou combate.
- **Movimentação (especificação de código):**
  - Andar livre em cada plataforma horizontal (`A`/`D`).
  - **Escadas diagonais (rampas):** definidas por segmento `{ x1, y1, x2, y2 }` — ao caminhar sobre a escada (ou segurar `W`/`S` ao entrar nela), o `y` do personagem interpola suavemente ao longo da inclinação entre o andar inferior e o superior.
  - **Escadas verticais (ladders):** definidas por `{ x, yTop, yBottom }` — `W`/`S` sobe e desce verticalmente entre pisos.
  - **Combate / Ação:** compatível com o mesmo sistema de mira no mouse (`Mouse 1`), cobertura em muretas/caixotes e IA de patrulha/cover entre níveis.
- **Testes no Estúdio:** criar uma página dedicada (ex.: `TunnelCrossSectionLabPage.tsx`, rota `#/estudio/tuneis-multinivel`) no grupo **Estúdio · Laboratórios ao Vivo** seguindo o mesmo padrão de arte 16-bit + configuração declarativa de plataformas/escadas.

