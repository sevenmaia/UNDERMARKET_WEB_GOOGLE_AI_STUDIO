# DIRETRIZ OFICIAL DE ARTE: SISTEMA DUAL DE NPCs
## UNDERMARKET — Nova Liberdade (Distrito 03)

> **Documento Canônico de Design de Personagens.**  
> Define a divisão estética entre os dois níveis de representação dos NPCs no jogo:
> 1. **Nível 1 (Corpo Inteiro / Rua / Cenas):** Pixel Art Minimalista & Silhuetas Marcantes (Estilo Gustavo Viselner).
> 2. **Nível 2 (Retratos em Close / Diálogos & Balcão):** Busto de Alta Expressividade & Enquadramento Rústico (Estilo Retro Adventure / LucasArts).

---

## 1. Nível 1: Corpo Inteiro na Rua e Cenários (Estilo Gustavo Viselner)

### 1.1. Filosofia Visual
Na exploração de rua e nos cenários de média/longa distância, o excesso de micro-detalhes polui a tela e dificulta a leitura em movimento. O foco é a **elegância da silhueta, o caimento das roupas e a postura corporal**.

```
[VISÃO DE CORPO INTEIRO — 48x18px até 54x22px]
      O       <- Cabeça limpa, formato do cabelo marcante, olhos em 2 pixels sutis
     /|\      <- Camadas de roupa: jaqueta aberta sobre camisa xadrez, ou sobretudo longo
     / \      <- Calças retas, botas ou sapatos com sola contrastante
   -------    <- Sombra oval suave no chão
```

### 1.2. Regras Técnicas de Construção
1. **Proporção:** 1:5.5 a 1:6 (esguio, realista e elegante, nunca "chibi" ou boneco cabeçudo). Altura entre **48px e 54px**.
2. **Rosto Minimalista:**
   - Pele em 2 tons (base + sombra sutil no queixo/franja).
   - Olhos formados por **2 pontos escuros de 1 ou 2 pixels**, sem esclera branca chamativa ou boca desenhada na escala de rua.
   - A identidade facial na rua vem do **formato e cor do cabelo**, chapéu, touca ou óculos na testa.
3. **Diferenciação por Camadas de Roupa (Costume Design):**
   - Casacos abertos com camisas de estampa visível por baixo (ex: flanela vermelha, camisa pólo branca, listras).
   - Peças longas com movimento: sobretudo escuro com bolsa tiracolo cruzada no peito, saias compridas de cintura alta com botas de cano alto.
   - Jaquetas esportivas de época (varsity jackets) com mangas de cor diferente do tronco.
4. **Postura Corporal:**
   - Personagens não ficam todos na mesma pose: alguns com mãos nos bolsos, braços cruzados, curvados pelo peso de mochilas ou encostados em postes.
5. **Paleta de Cores:** Cores sólidas com sombreamento suave em no máximo 2 a 3 etapas de tonalidade por peça.

---

## 2. Nível 2: Retratos em Close para Diálogos e Balcão (Estilo Aventura Retrô)

### 2.1. Filosofia Visual
Quando o jogador entra em um diálogo (`ClientDialogueModal`, `StreetDialogueModal`) ou atende um cliente na loja, o jogo faz o "zoom emocional". Aqui o NPC ganha **vida, psicologia, carisma e marcas do submundo**.

```
+------------------------------------+
|  [ MOLDURA DE MADEIRA / AÇO ]      |
|   .---.                            |
|  /     \     <- Chapéu excêntrico com adereço (ex: rato, engrenagem)
| (| o o |)    <- Olhar expressivo, rugas, sobrancelhas grossas
|  |  =  |     <- Sorriso sarcástico, dentes expostos, bigode marcado
|   \___/      <- Pêlos no peito, cicatriz, gola de linho aberta
|  /     \     <- Colete com listras, paletó clássico ou couro rebitado
+------------------------------------+
```

### 2.2. Regras Técnicas de Construção
1. **Resolução do Retrato:** Busto de **80x80px a 128x128px** em canvas/SVG pixel-art com contornos nítidos.
2. **Enquadramento em Moldura Temática:**
   - O retrato não é solto na tela; ele fica contido numa moldura física diegética:
     - *Madeira entalhada e desgastada* para personagens clássicos, mercadores e aristocratas do submundo.
     - *Chapa de aço rebitada com óleo e ferrugem* para coletores, mecânicos e operários.
3. **Expressividade Facial Intensa:**
   - Mímica facial exagerada e carismática: sorrisos com dentes visíveis, cantos de boca caídos, esbugalhar de olhos, olhares desconfiados ou piscadelas.
   - Marcas de vivência: olheiras de trabalho noturno no subsolo, rugas na testa, sobrancelhas desalinhadas, cicatrizes sutis, barba por fazer (*stubble*).
4. **Iluminação Dramática (Chiaroscuro):**
   - Luz principal quente vinda de um lado (simulando a lâmpada do balcão ou lanterna de túnel).
   - Luz de recorte (rim-light) ou sombra azulada/roxa no lado oposto para destacar o volume da mandíbula e do pescoço.
5. **Adereços Excêntricos de Personalidade:**
   - Cada NPC marcante possui um detalhe memorável:
     - Uma cartola com um rato espiando por uma portinhola.
     - Um monóculo com lente de scanner ciano piscante.
     - Um cigarro artesanal de folhas hidropônicas aceso com fumaça subindo.
     - Um respirador de filtro duplo pendurado no pescoço aberto.
     - Broches de corporações antigas ou baralhos de cartas no bolso do colete.

---

## 3. Matriz de Aplicação nos Arquétipos de UNDERMARKET

| Arquétipo | Nível 1: Na Rua / Balcão em Pé (Viselner) | Nível 2: Retrato em Close no Diálogo (LucasArts) |
| :--- | :--- | :--- |
| **O Coletor da Superfície (Ex: Barkley / Marcus)** | Casaco corta-vento cáqui, calça cargo volumosa, mochila pesada de armação metálica nas costas, óculos na testa. Postura cansada e firme. | Rosto marcado pelo vento tóxico, queixo quadrado com barba rala, óculos ópticos com lente verde/âmbar, máscara de respiração no pescoço e cicatriz na bochecha. |
| **O Mercador Extravagante (Ex: Dom Ratão / Seu Valter)** | Sobretudo longo azul-marinho, cartola alta esguia, bengala com ponta esférica de latão, colete listrado vinho e calça risca de giz. | Cartola desgastada com um filhote de rato ou indicador a vapor acoplado, bigode fino curvado, sorriso de marfim mostrando dentes e gola aberta com medalhão. |
| **A Moradora / Informante (Ex: Lisa Muller)** | Casaco vermelho sobre suéter escuro, bolsa tiracolo transversal de lona, saia rodada longa e botas de cano médio. Postura curiosa. | Olhar perspicaz, cabelo volumoso com mechas soltas, brincos feitos de resistores eletrônicos reciclados, sorriso acolhedor mas atento aos boatos. |
| **O Mecânico / Engenheiro (Ex: Beto do Trilho)** | Macacão azul-petróleo com a parte superior amarrada na cintura, camiseta cinza de manga curta, chave inglesa no bolso da perna. | Rosto manchado de graxa, óculos de solda levantados nos cabelos desgrenhados, dente de ouro e sorriso confiante de quem sabe montar qualquer circuito. |
| **O Guarda Distrital (Ex: Sgt. Braga)** | Quepe rígido militar escuro, jaqueta com ombreiras de proteção balística, cinto de couro com coldre e rádio, postura ereta imponente. | Olhar severo com pálpebras pesadas, queixo proeminente com fenda, quepe projetando sombra sobre os olhos e distintivo de latão polido na gola. |
| **O Mendigo / Vendedor de Segredos (Ex: Tião da Sucata)** | Silhueta encolhida sentado sobre um caixote de madeira, coberto por manta de estopa marrom remendada com uma lata de moedas no chão. | Olhos brilhantes e atentos por baixo de um capuz puído, dentes espaçados, sorriso enigmático e dedos sujos segurando um chip reluzente. |

---

## 4. Próximos Passos de Integração no Código

1. **Rua ([`src/engine.js`](file:///c:/Users/soare/Downloads/UNDERMARKET_WEB_GOOGLE_AI_STUDIO/src/engine.js)):** Refinar as funções `drawStreetNpc` e `drawStreetCitizen` para desenhar as silhuetas no padrão de proporções esguias, casacos com caimento e olhos minimalistas de 2 pixels do Estilo Viselner.
2. **Retratos de Diálogo ([`src/PixelSprites.tsx`](file:///c:/Users/soare/Downloads/UNDERMARKET_WEB_GOOGLE_AI_STUDIO/src/PixelSprites.tsx)):** Criar o componente `PixelFramedPortrait` que renderiza o retrato detalhado dentro da moldura rústica diegética (madeira ou metal rebitado) com as variações dos arquétipos para uso no `ClientDialogueModal` e `StreetDialogueModal`.
