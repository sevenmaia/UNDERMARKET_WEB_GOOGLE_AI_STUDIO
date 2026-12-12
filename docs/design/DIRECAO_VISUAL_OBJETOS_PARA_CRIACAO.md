# Guia de Direção Visual e Conceitual dos Objetos (UNDERMARKET / O Mundo de Baixo)

Este documento descreve **o que é cada objeto**, **para que serve no subsolo de Nova Liberdade** e **como deve ser a aparência e evolução visual** em Pixel Art 2D 100% frontal.

---

## 1. Regras Mestras de Direção Visual (Obrigatórias)

1. **Ângulo 100% Frontal (2D Ortográfico):** Sempre visto totalmente de frente e reto — nada de visão de cima, lateral ou 3D isométrico/inclinado. Armas e ferramentas longas (`1x3`) ficam em pé na vertical ou na horizontal plana, sem inclinação diagonal.
2. **Estático Real:** **Sem fumaça, sem vapor, sem faíscas ou partículas congeladas no ar.** Como os sprites de inventário e vitrine são imagens estáticas, efeitos flutuantes parados parecem artificiais.
3. **Objeto Isolado e Sem Texto:** Objeto centralizado, com contorno externo sólido `#111625`, sem letras, números falsos ou logotipos reais escritos dentro do sprite. A moldura de inventário fica fora do arquivo do sprite.
4. **Proporção por Slots de Grid:**
   - `1x1`: Quadrado pequeno (caneca, maço, componentes, parafusos, relógio, fusível)
   - `1x2`: Vertical médio (garrafa de uísque/água, sifão, lanterna, walkie-talkie, scanner)
   - `2x1`: Horizontal médio (rádio de bancada, óculos NVG, multímetro, morsa, caixa)
   - `1x3`: Vertical longo (chave grifo, bastão, tubo fluorescente, violão, espingarda inerte)
   - `2x2`: Quadrado grande (notebook/PC militar, mochila, colete, estação de solda, bateria pesada)
5. **Paleta-Base do Mundo:**
   - Carvão `#17131E` | Violeta industrial `#27212D` | Metal `#49404A` | Ferrugem `#74432A`
   - Âmbar `#E29A3C` | Creme `#E8D7B6` | Verde oliva `#79883D` | Vermelho oxidado `#A84742` | Ciano técnico `#57C8C5`

---

## 2. Os 8 Objetos-Âncora Definidos pelo Criador (★)

### 1. Rádio Transceptor "Voz do Duto" (`TEC001`) — Slot `2x1`
- **O que é no jogo:** O meio de comunicação vital de Nova Liberdade. Sintoniza boletins de abastecimento, avisos de racionamento de água, blecautes elétricos e transmissões de caravanas.
- **Evolução Visual (4 PNGs isolados de mesma silhueta):**
  - **N0 (Sucata):** Carcaça de baquelite marrom rachada, visor apagado e trincado, pedaço de antena quebrada no topo e botões gastos.
  - **N1 (Básico):** Carcaça de madeira escura polida, seletor analógico aceso em luz âmbar quente, grade de latão íntegra e antena de cobre reta.
  - **N2 (Otimizado):** Chassi de metal cinza reforçado com parafusos nos cantos, visor luminoso verde e medidor analógico de agulha (VU meter).
  - **N3 (Obra-Prima Carvalho):** Chassi blindado em aço negro com detalhes em latão/ouro, tela circular verde tipo radar, antena dupla e plaqueta dourada lisa (sem texto).

### 2. Caneca Térmica de Coletor "Termo-Gole" (`BEB001`) — Slot `1x1`
- **O que é no jogo:** Recipiente térmico de operários e coletores. Mantém café de chicória ou caldo concentrado aquecido, ajudando no foco e fôlego durante o turno.
- **Evolução Visual (4 PNGs isolados):**
  - **N0 (Sucata):** Caneca de esmalte lascada com trinca na lateral, manchas de ferrugem e alça frouxa rebitada.
  - **N1 (Básico):** Corpo cilíndrico verde-oliva com cinta de aço escovado, tampa preta vedada e alça em formato de mosquetão.
  - **N2 (Otimizado):** Acabamento azul cobalto industrial com base de bateria acoplada, pequeno visor de temperatura e ponto de LED ciano.
  - **N3 (Obra-Prima Carvalho):** Corpo preto fosco com anéis horizontais de cobre polido, tampa hermética com trava âmbar e símbolo de folha de carvalho dourada no centro.

### 3. Notebook / PC Militar "Getac 88" (`TEC002`) — Slot `2x2`
- **O que é no jogo:** Terminal portátil robusto para acesso à intranet distrital, consulta de cotações do mercado, encomendas e leitura de mídias antigas.
- **Evolução Visual (4 PNGs isolados, maleta aberta vista de frente):**
  - **N0 (Sucata):** Carcaça militar amassada, tela de vidro escura e trincada, teclado com teclas faltando e fios aparentes.
  - **N1 (Básico):** Carcaça verde-militar íntegra, monitor monocromático verde aceso com linhas gráficas simples, teclado completo e cabo coaxial lateral.
  - **N2 (Otimizado):** Gabinete azul-marinho industrial, tela ciano com gráfico de barras/linhas e indicadores luminosos na moldura.
  - **N3 (Obra-Prima Carvalho):** Maleta blindada preta e dourada, duas telas âmbar lado a lado, chaves seletoras metálicas e insígnia dourada da família.

### 4. Chave Grifo de Tuneladora MK-IV (`FER008`) — Slot `1x3`
- **O que é no jogo:** Ferramenta pesada de oficina usada no desmanche de sucatas e extração de componentes sem destruir a carcaça.
- **Evolução Visual (4 PNGs isolados, pose 100% vertical em pé):**
  - **N0 (Sucata):** Ferro fundido coberto de ferrugem laranja, dentes gastos na mandíbula, rosca travada e fita cinza rasgada no cabo.
  - **N1 (Básico):** Aço carbono escovado e limpo, dentes afiados paralelos, rosca de ajuste em latão polido e cabo emborrachado preto.
  - **N2 (Otimizado):** Aço negro oxidado com faixas amarelas de alerta no corpo, mordentes dourados de tungstênio e junta com catraca circular.
  - **N3 (Obra-Prima Carvalho):** Chassi negro com detalhes dourados, pequeno cilindro pneumático lateral com mini-manômetro ciano e plaqueta dourada sem letras.

### 5. Garrafa de Uísque "Reserva 2026" (`BEB011`) — Slot `1x2`
- **O que é no jogo:** Relíquia pré-guerra de altíssimo valor comercial e social, disputada no Distrito 2 e em negociações delicadas.
- **Direção Visual (Variante única):** Garrafa vertical de vidro espesso com ombros quadrados, líquido âmbar dourado com reflexos verticais nítidos, rótulo de papel envelhecido sem letras legíveis e gargalo fechado com lacre de cera.

### 6. Maço "Silver Creek" Lacrado (`CLN001`) — Slot `1x1`
- **O que é no jogo:** Artigo de tabaco pré-guerra preservado a seco, mercadoria controlada e visada no comércio clandestino.
- **Direção Visual (Variante única):** Embalagem quadrada retrô nas cores creme e vermelho oxidado, reflexo de celofane transparente, tira de papel alumínio no topo e selo de lacre gráfico (sem texto escrito).

### 7. Óculos Táticos de Visão Noturna NVG (`EXP011`) — Slot `2x1`
- **O que é no jogo:** Equipamento de exploração para galerias sem luz e expedições de coletores.
- **Direção Visual (Variante única):** Visor horizontal preto fosco visto de frente, duas lentes circulares simétricas com brilho ótico ciano/esbranquiçado contido, tiras laterais ajustáveis e compartimento superior de bateria.

### 8. Sifão Portátil "Osmose-X" (`INF005`) — Slot `1x2`
- **O que é no jogo:** Purificador e dessalinizador manual de emergência para crises de abastecimento de água.
- **Direção Visual (Variante única):** Cilindro vertical acrílico transparente exibindo camadas internas de filtragem (carvão escuro e cerâmica clara), base com água limpa azulada e haste superior em "T" cromada.
