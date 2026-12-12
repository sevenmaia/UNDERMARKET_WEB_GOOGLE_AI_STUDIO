# UNDERMARKET — Documento Mestre de Universo, Regras e Arquitetura

> **Objetivo deste arquivo:** Manter na memória do projeto todas as regras **Confirmadas**, **Propostas** e **Em aberto** de UNDERMARKET para orientar a construção contínua da cidade subterrânea, lojas, sistemas econômicos e interfaces sem quebrar a identidade do jogo.

---

## 1. Regra de Decisão
- **Confirmado:** Deve ser respeitado. Não invente exceções.
- **Proposta:** Pode virar sugestão ou alternativa, mas não é decisão final.
- **Em aberto:** Não escolha um caminho como se o criador já tivesse aprovado.
- Quando uma solicitação entrar em conflito com algo **Confirmado**, explicar o conflito antes de alterar regras ou construir.
- Textos iniciam em `pt-BR`, mantendo compatibilidade com tradução (`src/i18n.ts`).

---

## 2. O que é UNDERMARKET & Premissa
- Simulação de loja de sucata e objetos recuperados misturada com exploração lateral em 2D e sobrevivência econômica leve.
- **Sem combate:** o desafio vem de dinheiro curto, oferta/demanda, qualidade, peças, reputação, confiança, informação e tempo de trabalho.
- **Cidade:** **Nova Liberdade** (maior cidade subterrânea da região, com cerca de **9.000 habitantes**; inspiração urbana brasileira/paulistana: comércio popular, placas de setor, trânsito sobre trilhos, infraestrutura pesada, letreiros em português e improviso urbano).
- **Papéis:** Coletores/caçadores sobem à superfície com roupas especiais; Lixeiros descartam resíduos fora das zonas habitadas; Mercadores e caravanas negociam entre cidades/abrigos regionais.
- **Sistemas já implementados no balcão (sessão atual):** Lupa com condição, preço atual de mercado, custo estimado de reparo e valor consertado; calculadora automática de lucro em tempo real ao digitar oferta; negociação até 3 tentativas com barra de Humor do cliente; diálogo ramificado com respostas pré-prontas (incluindo pedido/compra de peças com Coletores); menu superior com ficha retrátil do jogador e engrenagem de configurações (salvar, volume real, idioma).

---

## 3. Lore Completa, Cronologia & Tecnologia do Mundo (Confirmado)
- **2030 — A Invasão:** Começa a guerra contra invasores. Durante os 10 anos de conflito, países de outros continentes ainda se comunicavam entre si. Militares desenvolveram **grandes máquinas de abertura de túneis (tuneladoras)** para cavar galerias profundas e esconder suas bases subterrâneas dos invasores.
- **2040 — Fim da Guerra (10 anos de duração):** A humanidade vence após bombardeios massivos e derrota da última base inimiga. Oficialmente vencemos, mas **existem relatos de coletores que escaparam de confrontos com remanescentes** lá fora (parte da população acredita, parte acha que são só histórias).
- **2040 a ~2110 (~70 anos após a guerra / ~80 anos desde a invasão):** O calor extremo foi aumentando progressivamente. O calor intenso derreteu o gelo polar e **boa parte do mundo ficou debaixo d'água**. Ao longo desses 70 anos, os humanos foram se mudando **progressivamente** para o subsolo. As grandes tuneladoras militares foram reaproveitadas na mineração e para expandir essas antigas bases em cidades subterrâneas — tornando **Nova Liberdade** (~9.000 pessoas) a maior da região.
- **Comunicação, Redes Locais & Rádio:**
  - A tecnologia não morreu inteira; foi adaptada ao subsolo por causa do calor intenso na superfície.
  - **Notebooks e celulares** funcionam de forma limitada via **redes locais (intranet subterrânea)** dentro dos setores/cidade (sem internet global ou comunicação intercontinental).
  - **Longa distância:** feita principalmente por **rádio**. Apenas algumas cidades e abrigos regionais possuem **torres de rádio** e se comunicam entre si; outros assentamentos sem torre ficam isolados, dependendo de coletores e viajantes.
- **Cultura & Escola:** Comunidades costumam manter a tradição de contar a história do mundo antes da guerra para as crianças. Em **Nova Liberdade**, existe uma **escola simples** que ensina aos jovens a história do mundo pré-guerra e dos conflitos.

---

## 4. Política, Economia, Energia e Alimentação em Nova Liberdade (Confirmado)
- **Governo e Conselho (Distrito 2):**
  - Há um **Administrador Geral (eleito)**, o **Chefe da Segurança**, **Representantes da Cidade** e **Representantes Distritais**, cada um com peso diferente na votação (`1, 2, 3...`). O **Administrador Geral tem o maior peso** (podendo acatar ou não decisões).
  - Ele é escolhido por um colégio/pequena elite composta por **elite, comerciantes, soldados, operadores de máquinas**, etc., precisando equilibrar interesses entre os **comerciantes** e a **Elite** (que normalmente controla os alimentos).
  - **Administrador Atual:** veio das zonas de maquinário; era um engenheiro simples que subiu na vida ao descobrir como aumentar a eficiência das máquinas sem causar desabamentos como ocorria antes na abertura de túneis.
  - **A Elite:** mora no distrito de luxo e descende de **médicos, militares de alta patente e ricos** que investiram dinheiro na criação dos abrigos durante a guerra.
- **Economia — Contribuição, *Moeda $PML (Placa Monetária de Liberdade)* & Cofre:**
  - **Não existem impostos:** o sistema é baseado em **contribuição** (*você recebe por aquilo que contribuiu*).
  - **Entre cidades:** trocas diretas de recursos (**escambo** de comida, eletrônicos, armas, peças), sem moeda única universal.
  - **Moeda de Nova Liberdade ($PML — Placa Monetária de Liberdade):** placas retangulares de metal com valores estampados:
    - Comuns: **`5, 10, 20, 50, 100 $PML`**
    - Especiais/Raras: **`500 e 1.000 $PML`**
  - **Âncora Econômica Mestre:** O salário de **1 dia de trabalho regular de um cidadão é 50 $PML**.
  - **Custo de Alimentos Básicos:** Barras nutritivas de proteína de inseto custam entre **1 e 7 $PML** (dependendo de peso e validade). Bebidas autênticas engarrafadas e tabaco/cigarros secos são itens raríssimos e caros.
  - **Cofre da Cidade:** local de armazenamento dessas moedas com **servidor próprio e energia independente** do restante da cidade para garantir estabilidade mesmo em crises/quedas de luz.
- **Energia e Água:**
  - **Placas solares gigantes na superfície** geram a energia de Nova Liberdade.
  - A cidade desenvolveu uma enorme **Dessalinizadora** (dessaliniza água do mar, abundante no mundo alagado). Ela faz muito barulho, funciona **24h por dia** e consome **quase 60% de toda a energia da cidade**.
- **Alimentação & Comércio Regional (*Lago Verde*):**
  - **Grande sistema de celeiros e hortas:** a principal proteína tradicional é o **frango** (galinhas foram levadas na guerra por serem fáceis de manter e fornecerem ovos), além de **verduras em plantações suspensas** nos distritos superiores.
  - **Comida processada de laboratório:** barras nutritivas, porém nada saborosas, feitas de **insetos** (baratas, gafanhotos, etc.).
  - **Cidade vizinha *Lago Verde*:** fica próxima a um lago e sua principal fonte econômica são os **peixes do lago**. Nova Liberdade realiza **escambo constante** com Lago Verde enviando comida/remessas em troca de peixes.
- **Engenharia dos Distritos Superiores:** Nos distritos superiores há **jogos de luzes naturais canalizados através de túneis/dutos refletores** (sem abrir céu direto) e uma pesada engenharia de ventilação para evitar falta de ar.

---

## 5. Mundo Vivo & Eventos Diários (Direção Confirmada)
- O mundo deve parecer vivo durante o dia com eventos acontecendo ao redor sem participação direta do jogador em confrontos:
  - **Quedas de luz** temporárias / instabilidades na rede elétrica (enquanto o Cofre da Cidade mantém energia própria);
  - **Cortes e má distribuição de água:** quando é necessário cortar/racionar a Dessalinizadora, os **níveis mais baixos** ficam horas ou dias sem água — **esse é o estopim principal das revoltas nos níveis inferiores** que moradores do Distrito 3 apenas ouvem falar.
- *Em aberto:* catálogo completo de outros eventos diários, cadência por horário/dia e impacto mecânico detalhado na rua e nos preços.

---

## 6. Protagonista, Família Carvalho & Abertura do Jogo (Confirmado)
- **Sobrenome fixo:** **`Carvalho`** (o jogador escolhe livremente o **primeiro nome**).
- **Legado:** O avô foi um **soldado especialista em construção e manutenção** e os Carvalho estão entre as **primeiras famílias** de Nova Liberdade; ele ajudou a erguer a cidade. Por isso a família possui **um assento/participação nessa elite participativa** e **uma reputação a zelar**.
- **Pais:** Morreram há anos em uma **doença que afetou milhares de pessoas** na cidade, deixando apenas o avô como família próxima.
- **Situação no Dia 1:** O avô **morreu recentemente de velhice**. O protagonista (~19 anos) acabou de sair da escola simples de Nova Liberdade e assumiu a loja **faz menos de uma semana**.
- **A Loja — `Reparos e Consertos dos Carvalhos` (Box 07):** Fica na **parte principal do Distrito 3** — conseguir ponto comercial ali é muito difícil; apesar de pequena, a loja é muito importante e só existe ali graças ao legado do avô.
- **Moradia no Distrito 4:** Ao fim do expediente, o protagonista pega o **elevador** rumo à casa herdada do avô em um prédio residencial no **Distrito 4**.
- **Fluxo de Abertura e Primeiro Dia:**
  1. **Menu Principal do Game** → **Novo Jogo**.
  2. **História Narrada Clássica de Introdução** com **imagens surgindo e desaparecendo** (fade), contando os fatos do mundo, Nova Liberdade e a história da família até o momento atual.
  3. **Início jogável DENTRO DA LOJA**, com **guias de tutorial** passo a passo no balcão/bancada.
  4. Apenas **depois do final do expediente** o jogador **sai da loja** para explorar o Distrito 3.

---

## 7. Regras Físicas do Mundo (Confirmado)
- Caverna subterrânea ampla na horizontal e profunda na vertical.
- **Nunca mostrar:** céu, rua externa aberta ao clima, sol, árvores ao ar livre, vista de horizonte ou skyline.
- Todo cenário precisa exibir teto, lajes, pilares, túneis, poços, passarelas, tubos, trilhos ou infraestrutura equivalente (nos distritos superiores, jogos de luzes naturais entram apenas **canalizados por túneis refletores**).
- **Vegetação:** apenas sob cultivo artificial (caixas, jardins técnicos, estufas, hortas iluminadas e **plantações suspensas**).
- **Janelas:** nunca mostram exterior aberto; mostram apenas corredores, outros níveis, túneis, poços, estações, estruturas industriais ou silhuetas atrás de vidro.

---

## 8. Os Sete Distritos de Nova Liberdade
> **Atenção:** Documentos antigos chamavam a área inicial de "Setor 07". O nome atual confirmado da região comercial inicial é **Distrito 3**. Nunca confundir com o **Distrito 7** (área de maquinários).

| Distrito | Função Confirmada | Leitura Visual e de Jogo | Status Atual |
| --- | --- | --- | --- |
| **Distrito 1** | Armazéns, abastecimento, celeiros/alimentos e casas simples | Entrada de mercadorias e vida cotidiana básica | Em construção |
| **Distrito 2** | Moradias de luxo da Elite e prédios administrativos/gerenciamento | Área administrativa, conselho e residencial de alto padrão | Em construção |
| **Distrito 3** | Coração comercial: prédios de 2–4 andares, lojas, mercado, motel, bar, restaurante, ferro-velho, oficina, serviço público, doca, lixão, barracas de comida e **2 elevadores** (meio e final) | **Maior cenário do game** (2x–3x o tamanho anterior); **Grande Praça Central** com **Estátua dos Trabalhadores**, **Terminal de Rede Local**, **plantações suspensas**, **jogos de luzes naturais por túneis**, e pracinha leste com Mini-Trem (sem escola no D3) | **Jogável (Área Inicial)** |
| **Distrito 4** | Predominantemente residencial (classe média: comerciantes e militares), praças, bares, consultórios públicos, prédios administrativos e um **cinema** | Lugar mais familiar que o Distrito 3; abriga a **casa herdada do avô Carvalho** | Em construção |
| **Distrito 5** | Segurança, hospital, laboratório, fábricas e construção | Ativa 24h, mais protegida e com forte separação física entre o 4 e o 6 | Em construção |
| **Distrito 6** | Maior e mais pobre zona: moradias populares, comércio, praças e bares | Bairro muito denso, sofre primeiro nos cortes de água e concentra revoltas | Em construção |
| **Distrito 7** | Maquinários, tuneladoras antigas e infraestrutura pesada (Dessalinizadora/energia) | Motores, manutenção estrutural e sistemas vitais da cidade | Em construção |

---

## 9. Elevadores, Mini Trem e Mapa Subterrâneo
- **Dois Elevadores no Distrito 3:** O Distrito 3 possui **dois elevadores** — um **Elevador Central no meio da avenida (junto à Praça Central)** e um **Elevador Leste no final da rua** — facilitando acesso e troca de cena para os 7 distritos ao longo do cenário ampliado.
- **Mini Trem:** mini trem de mineração adaptado ligando o mercado/estação do **Distrito 3** ao centro de convivência do **Distrito 4** (conexão curta específica, não substitui os elevadores).
- **Em aberto (NÃO inventar como fato):** tarifa, combustível, bilhete, guarda, senha, duração de viagem, regras de desbloqueio e desenho final da estação.

---

## 10. Camadas de Parallax na Rua (`src/engine.js`)
- `0,15x` (fundo remoto): túneis, abóbadas, pilares, plataformas distantes, pequenas luzes.
- `0,4x` (fundo intermediário): passarelas, silhuetas, metrô/trem, trilhos, vigas e vegetação suspensa.
- `1,0x` (plano jogável): piso, fachadas, portas, placas, estabelecimentos, coletores/NPCs e colisão.
- `1,2x` (primeiro plano): grades, cabos, tubos e bordas sem obstruir portas ou jogador.
- Escala lock 1:1 (`VIRTUAL_H = 540`) para evitar esticamento em qualquer resolução de monitor.

---

## 11. A Loja do Protagonista & Restrições Invioláveis (`src/ShopInteriorCanvas.tsx`)
Disposição fixa (nunca redesenhar quando entra cliente):
- Porta lateral esquerda com visor (silhuetas e luzes passando atrás) e placa clicável (`ABERTA`/`FECHADO`).
- PC de gestão CRT no lado esquerdo + rádio retrô de bancada.
- Vitrine central **completamente vazia no início** (sem produtos decorativos falsos; reflete apenas itens reais colocados do estoque).
- Armário / prateleiras de peças e estoque ao fundo.
- Letreiro personalizável (`Reparos e Consertos dos Carvalhos · Box 07` — legado do avô).
- Bancada de reparos no lado direito + barra inferior de ferramentas (`Lupa`, `Scanner`, `Limpador`, `Solda`, `Kit de reparo`, `Etiquetadora`, `Embaladora`).
- **Primeira pessoa ampla:** nunca mostrar mãos, braços, pernas ou corpo do jogador em balcão, inspeção ou bancada.
- **Cliente:** busto/tronco superior sem gesto exagerado; o objeto fica sempre pousado sobre o tapete de inspeção (nunca na mão do cliente).
- Não abrir corredor lateral na loja ou no ferro-velho; não transformar lixão em sala de balcão; não transformar simulação em combate.

---

## 12. Expansões Futuras — Sistema de Cenas Fixas Interativas, Transportes e Eventos (Planejado)
- **Status:** `SISTEMA FUTURO — CENAS FIXAS INTERATIVAS` (Planejado e ainda não implementado).
- **Documento de Especificação Completo:** Consulte [`docs/GDD_CENAS_FIXAS_TRANSPORTES_E_EVENTOS.md`](file:///c:/Users/soare/Downloads/UNDERMARKET_WEB_GOOGLE_AI_STUDIO/docs/GDD_CENAS_FIXAS_TRANSPORTES_E_EVENTOS.md).
- **Conceito:** O jogo mantém o **Modo A (Exploração Lateral)** para caminhada livre, lojas e calçadas de Nova Liberdade, e introduzirá no futuro o **Modo B (Cenas Fixas Interativas)** com enquadramento de câmera definido para viagens e eventos sociais.
- **Cenas Planejadas:**
  - **Interior de Trem Subterrâneo:** Viagem entre estações com passagem do tempo, passageiros vivos, túneis passando em velocidade e eventos contextuais.
  - **Interior de Elevadores:** Mobilidade vertical entre os 7 distritos com vibração mecânica, ruído e eventos de horário de pico ou segurança.
  - **Arenas de Boxe e Lutas:** Modo espectador (assistir e apostar) e modo atleta (combate com rounds, estamina, golpes e carreira opcional sem substituir o simulador de comércio).
  - **Teatros e Casas de Espetáculo:** Apresentações musicais autorais ("Sons da Baixa"), peças e eventos culturais com calendário semanal e convites para NPCs.
  - **Locais Sociais:** Restaurantes, botecos subterrâneos, cinema do Distrito 4, consultórios médicos e moradia do jogador.
- **Ordem de Implementação Futura:** Fase 1 (Trem) ➔ Fase 2 (Elevadores) ➔ Fase 3 (Teatro) ➔ Fase 4 (Boxe) ➔ Fase 5 (Eventos e Social).
- **Regra:** Não implementar de imediato no código da engine; manter a exploração lateral atual e estabilidade do protótipo inalteradas.

---

## 13. Sistema de Licenças Comerciais, Máquinas de Oficina e o Etiquetador (Confirmado)
- **Documento Mestre Detalhado:** Consulte [`docs/GDD_SISTEMA_LICENCAS_REPAROS_ETIQUETADOR.md`](file:///c:/Users/soare/Downloads/UNDERMARKET_WEB_GOOGLE_AI_STUDIO/docs/GDD_SISTEMA_LICENCAS_REPAROS_ETIQUETADOR.md).
- **Licenças de Venda (Conselho do D-2):**
  - *Sucata e Mecânica Básica:* Grátis (legado Carvalho).
  - *Alimentos e Ração:* 250 $PML (Distrito 1).
  - *Eletrônicos e Redes Locais:* 500 $PML (Distrito 3).
  - *Remédios e Filtros:* 800 $PML (Distrito 5).
  - *Vícios e Luxo (Cigarros/Uísque):* 1.000 $PML (Distrito 2).
  - *Armas e Blindagens:* 2.000 $PML (Distrito 5 - Segurança).
- **Licenças de Reparo (Kits com Máquina de Bancada):**
  - Cada licença técnica vem acompanhada de sua estação de trabalho pesada instalada na oficina:
  - *Solda & Caldeiraria (350 $PML):* Maçarico / Máquina de solda a arco para canecas furadas, ferramentas e estruturas metálicas.
  - *Eletrônica e Circuitos Finos (500 $PML):* Multímetro, ferro fino e testador de válvulas para rádios, terminais CRT e modems.
  - *Óptica e Relojoaria (400 $PML):* Mini-torno mecânico e lupa de braço para relógios, prismas e lentes.
  - *Purificação Química e Hidráulica (600 $PML):* Autoclave e teste hidrostático para dessalinizadores e filtros.
- **O Etiquetador de Balcão & A Mecânica de Falsificação ("Branqueamento"):**
  - **Renomeação Comercial:** Permite alterar o nome do item para valorizá-lo na vitrine (ex: de `Rádio Comum` para `Transceptor Turbo Carvalho-X`).
  - **Falsificação de Procedência:** Itens sem licença aparecem com tag vermelha `[ ILEGAL / CONTRABANDO ]` para o jogador, consumidor e patrulhas. O jogador pode usar o etiquetador para aplicar selos falsificados de homologação civil, alterando o status para `[ LEGAL ]`.
  - **Risco e Lucro:** Permite vender contrabando na vitrine com lucros inflados (+20% a +60%) sem perder vendas. Se uma patrulha ou auditor com luz UV inspecionar o produto e descobrir a farsa, o jogador toma multa dobrada e perde o item.
- **Itens Roubados, Vistorias da Guarda & Boletins de Ocorrência (Confirmado):**
  - Objetos furtados de residências do Distrito 4 ou armazéns do Distrito 1 chegam à loja com a tag **`[ ROUBADO ]`** e número de série raspado/alterado.
  - Guardas e fiscais podem vir à loja tanto para **avisar de itens procurados** (permitindo ao jogador delatar o ladrão em troca de recompensa em $PML e reputação) quanto para **fazer vistorias no balcão e no estoque**.
  - Se itens roubados forem pegos na vitrine ou estoque aberto: o jogador recebe **multa pesada em $PML**, tem a **mercadoria confiscada** e sofre **perda drástica de reputação**.
  - Saídas do jogador: recusar a compra, desmanchar a peça na bancada (peças soltas não têm rastreio), forjar nova numeração no etiquetador ou ocultar o item no **Fundo Falso do Balcão**.

---

## 14. Guia Mestre de Game Design, Estilo Visual e Paleta de Cores (Confirmado)
- **Documento Canônico Completo:** Consulte [`docs/STYLE_GUIDE_DIRECAO_DE_ARTE_E_DESIGN.md`](file:///c:/Users/soare/Downloads/UNDERMARKET_WEB_GOOGLE_AI_STUDIO/docs/STYLE_GUIDE_DIRECAO_DE_ARTE_E_DESIGN.md).
- **Diretriz de Ouro:** A atmosfera, iluminação e silhuetas do **Menu Inicial** são a referência estética definitiva para as ruas, lojas e transportes de Nova Liberdade.
- **Paleta Canônica HEX:**
  - *Fundações e Frio:* `#09070E` (vácuo/abóbadas), `#131826` (marinho base do menu), `#1E293B` (aço azulado), `#2B3447` (ardósia industrial), `#334155` (concreto armado).
  - *Iluminação e Calor:* `#FEF3C7` (filamento quente), `#F59E0B` / `#E29A3C` (âmbar canônico de Nova Liberdade), `#B45309` (ferrugem e madeira), `#78350F` / `#451A03` (couro e sombras quentes), `#E8D7B6` (marfim de letreiros manuais).
  - *Tecnologia e Sinalização:* `#50C8C2` (ciano restrito a dados/telas CRT), `#7CC447` (verde hidropônico/status), `#DC2626` (vermelho de alerta/segurança).
- **Regras Visuais Obrigatórias:**
  - *Backlight:* Vitrines e janelas devem brilhar de dentro para fora, projetando silhuetas de pessoas e mercadorias (nunca retângulos opacos vazios).
  - *Cones de Luz Volumétrica:* Lâmpadas e refletores projetam feixes gradientes suaves que cortam o ar da caverna.
  - *Personagens Adultos:* Silhuetas orgânicas expressivas com proporção humana (1:6 a 1:7 cabeças); proibido o uso de bonecos formados por blocos retangulares crus.
  - *Arquitetura:* Prédios de no máximo 2 a 3 pavimentos com toldos listrados, calhas com trepadeiras, chaminés com vapor volumétrico e letreiros com brasilidade adaptada ao subsolo.



