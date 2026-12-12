# GDD — Sistema de Cenas Fixas Interativas, Transportes e Eventos
## UNDERMARKET — O Mundo de Baixo

> **Classificação:** `SISTEMA FUTURO — CENAS FIXAS INTERATIVAS`  
> **Status de Desenvolvimento:** **Planejado e ainda não implementado**  
> **Compatibilidade:** Expansão planejada sem alteração imediata da exploração lateral ou das mecânicas existentes.  
> **Data de Registro:** Novembro de 2026

---

## 1. Visão Geral & Objetivo

O objetivo deste documento é planejar e formalizar a expansão de **O Mundo de Baixo (UNDERMARKET)** com um sistema de **Cenários Fixos Interativos (Modo B)**. 

Esses cenários servirão para representar acontecimentos, atividades sociais, deslocamentos e momentos culturais ou esportivos que ganham mais riqueza quando apresentados em um enquadramento cinematográfico e focado, em vez de depender exclusivamente da exploração lateral tradicional em parallax.

A intenção é transformar **Nova Liberdade** em uma metrópole subterrânea vibrante e multifacetada, permitindo que o protagonista não seja apenas um comerciante de balcão, mas alguém que vive, se desloca, assiste a espetáculos, pratica esportes, viaja e constrói laços com outros moradores da cidade.

---

## 2. Conceito de Apresentação: Modo A vs. Modo B

O jogo operará com dois modos complementares de apresentação visual e mecânica:

```
+-----------------------------------------------------------------------------+
|                               NOVA LIBERDADE                                |
+------------------------------------+----------------------------------------+
|       MODO A: Exploração Lateral   |     MODO B: Cenas Fixas Interativas    |
|   (Mundo aberto por distritos)     |    (Transporte, Cultura, Lazer, Luta)  |
+------------------------------------+----------------------------------------+
| - Controle livre do personagem     | - Câmera com enquadramento fechado     |
| - Movimentação lateral (A/D/Setas) | - Ações contextuais via teclas/prompts |
| - Corrida, cansaço, parallax       | - Ambiente vivo com animações ricas    |
| - Fachadas de lojas e portas       | - Passageiros, plateia e NPCs dinâmicos|
| - Entrada e saída de setores       | - Eventos narrativos e escolhas        |
+------------------------------------+----------------------------------------+
```

### Modo A — Exploração Lateral (Sistema Existente)
É a espinha dorsal de navegação atual pelas ruas e avenidas dos distritos (ex.: Distrito 3).
- Movimento livre horizontal e vertical controlado pelo jogador.
- Sistema de camadas de parallax (profundidade, túneis distantes, passarelas).
- Animações de caminhada, corrida e fadiga.
- Interação física com portas, terminais e NPCs na calçada.

### Modo B — Cenas Fixas Interativas (Novo Sistema Planejado)
Ambientes específicos apresentados sob um enquadramento de câmera pré-definido e imersivo. O jogador não precisa caminhar de ponta a ponta pelo espaço; em vez disso, interage por meio de **ações contextuais**, observação, conversas e mecânicas específicas.

> [!IMPORTANT]
> **Cena fixa NÃO significa imagem estática.**  
> O cenário é construído com gráficos do motor em camadas independentes, personagens animados, iluminação oscilante, passageiros respirando, túneis correndo pelas janelas, diálogos dinâmicos, sonorização e eventos reativos. A diferença é que a câmera mantém um ponto de vista estruturado e o jogador atua contextualmente.

---

## 3. Sistema de Viagem de Trem Subterrâneo

Ao acessar as estações de trem subterrâneas espalhadas pela cidade, o jogador poderá embarcar e vivenciar a viagem no interior do vagão.

![Referência Visual - Interior do Trem](referencias/referencia_trem_vagao.jpg)

### 3.1. Fluxo de Jogo
1. **Acesso:** O jogador chega à estação de trem durante a exploração lateral (Modo A).
2. **Interação:** Pressiona `[E]` no ponto de embarque/catraca.
3. **Seleção de Destino:** Abre interface de itinerário das linhas subterrâneas.
4. **Validação:** Checagem de custo (em *Moedas da Liberdade* / créditos), horário de circulação e eventuais bloqueios de segurança entre distritos.
5. **Confirmação:** Ao confirmar, ocorre transição com fade suave para a cena fixa dentro do vagão.
6. **Viagem Ativa:** O vagão entra em movimento com animações de túneis passando pelas janelas e passageiros reagindo à trepidação dos trilhos.
7. **Desembarque:** Ao atingir o tempo de viagem, as portas se abrem e o jogador ressurge na estação do distrito de destino no Modo A.

### 3.2. Composição Visual do Interior do Trem
- **Enquadramento:** Visão em corte lateral/perspectiva frontal ampla do vagão.
- **Passageiros:** Figuras sentadas em bancos de metal escovado, pessoas em pé segurando barras de apoio, moradores lendo jornais locais ou usando fones conectados a rádios portáteis.
- **Protagonista:** O personagem do jogador visível entre os passageiros (em pé junto à porta ou sentado).
- **Janelas Subterrâneas:** Sem visão de céu ou horizonte externo. Camadas animadas em loop com pilares de concreto, cabos elétricos, placas de sinalização metroviária (`NL-07`, etc.) e iluminação passando em alta velocidade.
- **Indicadores da Cabine:** Painel digital indicando a próxima estação (ex.: `PRÓXIMA: NOVA LIBERDADE >>`), iluminação âmbar industrial e portas automáticas bipartidas.

### 3.3. Interações Contextuais
Durante o trajeto, o menu inferior oferece opções como:
- `[E] VIAJAR: SEGUIR ATÉ O DESTINO` (aguardar ou acelerar o trajeto).
- `[CONVERSAR] PASSAGEIROS` (aproximar-se ou dialogar com quem está próximo).
- `[OBSERVAR]` (verificar detalhes do vagão, notícias em cartazes colados ou comportamento dos passageiros).
- `[PULAR ANIMAÇÃO]` (disponível quando o jogador deseja transição direta, mantendo a passagem de tempo e os custos correspondentes).

### 3.4. Eventos Aleatórios na Viagem
As viagens nem sempre são idênticas. Eventos contextuais podem ocorrer organicamente:
- **Discussões Cotidianas:** Moradores comentando a falta de água no Distrito 6 ou a alta de preços da comida processada.
- **Fiscalização da Guarda:** Agentes de segurança entram no vagão conferindo credenciais ou inspecionando mochilas.
- **Artistas de Vagão:** Um músico de rua tocando violão ou gaita improvisada por trocados de *Moedas da Liberdade*.
- **Encontros com Coletores:** Um coletor veterano com roupas sujas de fuligem compartilhando relatos de expedições ao mundo externo.
- **Falha Técnica / Atraso:** O trem reduz a velocidade ou para momentaneamente entre túneis por oscilação na rede elétrica da cidade.
- **Viagem Tranquila:** Em boa parte das vezes, a viagem decorre em silêncio suave, com o ritmo ritmado dos trilhos industriais.

### 3.5. Tempo, Economia e Continuidade
- A viagem consome minutos/horas no relógio global do jogo (`20:47`, `21:15`, etc.).
- O custo do bilhete é deduzido no momento do embarque.
- Não há teleporte prematuro sem processamento dos efeitos de horário, cansaço ou eventos pendentes.

---

## 4. Sistema de Elevadores Interativos

Os elevadores industriais são o pilar da mobilidade vertical entre os sete níveis de profundidade de Nova Liberdade.

### 4.1. Fluxo de Jogo
1. O jogador aproxima-se da porta do elevador (ex.: Elevador Central ou Leste do Distrito 3).
2. Pressiona `[E]` para chamar o elevador e abrir o seletor de níveis.
3. Escolhe o distrito de destino (de acordo com as credenciais ou autorizações desbloqueadas).
4. O jogo corta para o interior da cabine metálica.
5. Cabos puxam a cabine com ruídos mecânicos, vibração visual e marcador de profundidade em deslocamento.
6. Ao chegar, o indicador soa, as portas se abrem e ocorre a transição para a plataforma do nível escolhido.

### 4.2. Interior e Atmosfera
- Estrutura de chapa de aço reforçada, rebites, grades de segurança e cabos expostos.
- Painel de controle analógico/digital com botões dos distritos (D1 a D7).
- Lâmpadas de emergência e iluminação âmbar que oscilam durante a descida ou subida.
- Vibração de câmera suave e efeito sonoro de polias industriais pesadas.
- Presença de passageiros variando conforme o horário (vazio na madrugada, lotado nos horários de troca de turno das fábricas).

### 4.3. Situações Especiais no Elevador
- **Horário de Pico:** Cabine cheia de operários do Distrito 7 ou comerciantes do Distrito 3, gerando conversas sobre trabalho e cansaço.
- **Abordagem Policial:** Patrulha de controle distrital conferindo autorização de trânsito para distritos restritos (ex.: Distrito 2 ou 5).
- **Oscilação Elétrica:** Queda momentânea de luz, acionando lâmpadas vermelhas de emergência e diálogos tensos entre os ocupantes.
- **Encontros Sociais:** Cruzar casualmente com NPCs conhecidos que estejam indo para casa ou para o trabalho.

---

## 5. Arenas de Boxe e Esportes Subterrâneos

Nova Liberdade abriga arenas clandestinas e ginásios comunitários de luta livre e boxe no subsolo, onde operários, comerciantes e apostadores se reúnem à noite.

![Referência Visual - Arena de Boxe](referencias/referencia_arena_boxe.jpg)

### 5.1. Modos de Experiência

#### Modo 1: ASSISTIR (Espectador)
- **Câmera:** Posicionada na plateia, em perspectiva frontal para o ringue iluminado por refletores suspensos.
- **Ação:** O jogador senta-se na arquibancada ou fica de pé junto ao balcão de bebidas. A luta entre NPCs ocorre com regras, golpes e inteligência artificial/animações próprias.
- **Interações:**
  - `[F] ASSISTIR`: Acompanhar os rounds da luta.
  - Conversar com apostadores e espectadores ao redor.
  - Fazer apostas informais em lutadores com *Moedas da Liberdade*.
  - Comprar petiscos ou bebidas no balcão ao lado do ringue.

#### Modo 2: PARTICIPAR (Combate Controlável)
- O protagonista sobe ao ringue para competir em lutas amadoras ou torneios.
- A cena fixa ganha controles diretos de movimentação e combate restritos aos limites das cordas:
  - **Movimentação Lateral:** Passos curtos, aproximação e recuo dentro do ringue.
  - **Ataques:** Jab, direto, cruzado.
  - **Defesa & Esquiva:** Guarda alta e pêndulo/esquiva rápida.
  - **Estâmina / Fôlego:** Barra de energia que se esgota com golpes contínuos e recupera na defensiva.
  - **Resistência & Dano:** Medidor de saúde física.
  - **Estrutura de Round:** Tempo regressivo, gongo, intervalo no córner para recuperação de fôlego e orientações do treinador.
  - **Resolução:** Vitória por pontos (decisão dos juízes) ou nocaute (KO).

### 5.2. Carreira Esportiva Opcional e Integração
- O boxe não substitui o núcleo de simulação de comércio e reparos do jogo; é uma **atividade opcional de subsistência e prestígio**.
- O protagonista pode treinar em sacos de pancada, aprimorar vigor físico, construir reputação com treinadores locais e ganhar bolsas em dinheiro.
- Lutas deixam consequências: cansaço elevado no dia seguinte, necessidade de curativos ou descanso prolongado na residência antes de abrir a loja.

---

## 6. Teatros, Apresentações Musicais e Cultura

Espaços dedicados à arte, música autoral e entretenimento comunitário em Nova Liberdade (ex.: "Teatro da Baixa").

![Referência Visual - Teatro e Show](referencias/referencia_teatro_show.jpg)

### 6.1. O Cenário Teatral
- **Visão Geral:** Palco iluminado com cortinas vermelhas pesadas, estrutura metálica aparente, letreiros luminosos e instrumentos musicais (bateria, guitarras, teclados, microfones).
- **Plateia:** Centenas de cabeças e silhuetas de moradores assistindo de costas para a câmera, reagindo, batendo palmas ou balançando com o som.
- **HUD Integrado:** Indicador de evento ao vivo (ex.: `AO VIVO: Sons da Baixa - Música Autoral de Nova Liberdade`), relógio da cidade e prompt `[E] ASSISTIR`.

### 6.2. Tipos de Apresentações Culturais
- **Shows Musicais:** Bandas subterrâneas tocando estilos acústicos, rock de garagem industrial, música brasileira adaptada e canções sobre a vida no subsolo.
- **Peças de Teatro:** Espetáculos comunitários recontando a memória da guerra de 2030, a migração para as cavernas ou sátiras da política distrital.
- **Comédia e Declamações:** Apresentações de poetas e cronistas da cidade.
- **Cerimônias Cívicas:** Discursos e comemorações da administração municipal ou dos sindicatos de trabalhadores.

### 6.3. Interação Social e Conexões
- Comprar ingressos na bilheteria com antecedência.
- Convidar amigos, clientes frequentes ou interesses românticos para acompanhar o show.
- Encontrar conhecidos no saguão antes ou após a apresentação para discutir a qualidade do espetáculo, gerando pontos de amizade e novas pistas de negócios.

### 6.4. Sistema de Calendário Semanal
Os eventos não acontecem ininterruptamente; eles respondem a uma agenda pública de Nova Liberdade:
- **Terças e Quintas:** Apresentações acústicas e saraus intimistas.
- **Sextas-feiras (20h):** Shows ao vivo de grandes bandas locais no Teatro do Distrito 4.
- **Sábados (19h):** Noites de luta e torneios na Arena do Distrito 3/6.
- **Domingos (16h):** Peças teatrais e peças infantis da escola de Nova Liberdade.

---

## 7. Outras Oportunidades para Cenas Fixas Futuras

A mesma arquitetura de cena fixa contextual poderá atender a múltiplos outros momentos da rotina em Nova Liberdade:

| Local / Cenário | Enquadramento Proposto | Ações e Finalidade |
| --- | --- | --- |
| **Restaurante / Lanchonete** | Mesa com pratos de comida de celeiro/frango e refeições de laboratório | Almoços de negócios, encontros a dois, recuperação de energia. |
| **Bar / Boteco Subterrâneo** | Balcão com banquetas e copos de cachaça/bebida artesanal | Ouvir boatos do subsolo, conversar com garçom, desestressar. |
| **Cinema (Distrito 4)** | Tela de projeção antiga com poltronas de cinema | Sessões de clássicos em película pré-guerra recuperadas por coletores. |
| **Consultório / Hospital (D5)** | Maca clínica, instrumentos médicos simples e luz fria | Tratamento de lesões de boxe, exames ou recuperação de fadiga. |
| **Cassino Clandestino** | Mesas de cartas, dados ou jogos de peças de sucata | Minigames de aposta de risco, agiotas e tramas policiais. |
| **Residência do Jogador (D4)** | Cama, mesa de jantar, rádio e janela para poço residencial | Dormir para salvar, descanso, cozinhar, momentos de reflexão pessoal. |
| **Praças em Comemoração** | Largo central com faixas e luzes suspensas | Festas de aniversário da fundação de Nova Liberdade. |

---

## 8. Sistema Social Integrado & Continuidade de NPCs

As cenas fixas não funcionam como instâncias desconectadas; elas estão amarradas ao banco de dados vivo dos NPCs de Nova Liberdade.

```
       [NPC: Júlia - Coletora]
                 │
  ┌──────────────┼──────────────┐
  ▼              ▼              ▼
Lixão (D3)   Vagão do Trem   Teatro da Baixa
Troca de     Comenta sobre   Convidada para show;
peças de     o pedido no     fortalece relação
sucata       dia anterior    pessoal
```

- **Reconhecimento de Histórico:** Se o jogador atendeu um cliente pela manhã na loja de reparos, ao encontrá-lo à noite no trem ou na arena de boxe, o diálogo reconhecerá a transação anterior.
- **Rotinas Reais:** NPCs têm horários para trabalhar, se deslocar de metrô, frequentar bares e voltar para suas casas residenciais.
- **Preservação de Reputação:** Decisões tomadas em conversas no trem ou no teatro impactam os preços e a disposição do cliente em negociar no balcão da loja.

---

## 9. Diretrizes de Arte e Identidade Visual

Todas as cenas fixas devem seguir rigorosamente o manual de identidade visual de UNDERMARKET:

1. **Pixel Art 2D com Proporção Realista:** Personagens adultos, traços expressivos, proporções corporais autênticas (sem estilo chibi exagerado).
2. **Paleta Subterrânea:**
   - **Tons Dominantes:** Carvão, violeta profundo, ferrugem, aço desgastado e fuligem.
   - **Iluminação Âmbar:** Lâmpadas incandescentes industriais, luminárias quentes de tungstênio e néon alaranjado.
   - **Ciano Restrito:** Utilizado **exclusivamente** para dados de HUD, painéis técnicos, relógio e interfaces eletrônicas.
3. **Brasilidade Subterrânea:** Placas indicativas, letreiros pintados à mão, cartazes comunitários, cabos improvisados e arquitetura inspirada em infraestrutura urbana de transportes sobre trilhos.
4. **Sem Luz Natural Direta / Sem Céu:** Janelas mostram apenas túneis cavados na rocha, tubulações, vigas de sustentação e outros níveis iluminados artificialmente.
5. **Originalidade:** As referências visuais servem de guia de composição e clima; todos os assets finais devem ser autorais e integrados ao motor do jogo.

---

## 10. Arquitetura de Dados Conceitual (Engenharia Futura)

Para manter a engine limpa e modular sem reescrever o loop principal, a implementação das cenas fixas seguirá uma estrutura padronizada:

```typescript
// Estrutura conceitual planejada para as cenas fixas
interface FixedSceneDefinition {
  id: string;                      // Ex: "scene_train_carriage_01"
  type: FixedSceneType;            // 'TRANSPORT_TRAIN' | 'TRANSPORT_ELEVATOR' | 'SPORTS_BOXING' | etc.
  districtId: string;              // Distrito de contexto ou "TRANSIT"
  cameraFraming: {
    virtualWidth: 960;             // Compatível com resolução base
    virtualHeight: 540;
    viewportOffset: { x: number; y: number };
  };
  visualLayers: {
    layerId: string;
    assetUrl: string;
    depth: number;
    speedFactor?: number;          // Ex: túneis correndo em alta velocidade
    animationLoop?: string;
  }[];
  npcSlots: {
    slotId: string;
    position: { x: number; y: number };
    allowedRoles: string[];
    currentNpcId?: string;
  }[];
  contextualActions: {
    keyPrompt: string;             // Ex: "[E] VIAJAR", "[CONVERSAR]"
    label: string;
    actionHandler: string;
    condition?: () => boolean;
  }[];
  onEnterScene: (gameState: any) => void;
  onExitScene: (gameState: any) => void;
}
```

### Princípios Técnicos Invioláveis:
- **Não destruir o GameState:** Estado financeiro, relógio, inventário, relacionamentos e variáveis de missões permanecem intactos.
- **Sem vídeos falsos estáticos:** Todas as camadas e elementos visuais são sprites e canvas desenhados pelo pipeline do jogo, permitindo eventos e personagens dinâmicos.
- **Transição Limpa:** Efeitos de fade out/in sonoros e visuais elegantes ao transitar entre o Modo A e o Modo B.

---

## 11. Roadmap de Implementação por Fases

O sistema de cenas fixas está planejado em 5 fases sequenciais para desenvolvimento futuro:

```
[FASE 1: Trem e Viagens] ──► [FASE 2: Elevadores Distritais] ──► [FASE 3: Cultura e Teatro]
                                                                        │
                                                                        ▼
[FASE 5: Eventos & Social] ◄────────────────────────────────── [FASE 4: Arenas de Luta]
```

1. **Fase 1 — Interior do Trem & Viagens:** Criação da cena de vagão em movimento, janelas com túneis em parallax acelerado, bilheteria na estação e avanço de tempo.
2. **Fase 2 — Interior dos Elevadores:** Cabine de transporte vertical entre os sete distritos, trepidação mecânica, indicador de nível e eventos casuais de subida/descida.
3. **Fase 3 — Teatros & Apresentações:** Palco cultural, agenda de espetáculos, plateia animada e convites sociais para NPCs.
4. **Fase 4 — Arenas de Boxe & Ginásios:** Modo espectador com apostas e modo combate jogável com barra de estamina e rounds.
5. **Fase 5 — Cenas Sociais Expandidas:** Restaurantes, bares, cinema do Distrito 4, consultas hospitalares e residência do jogador.

---

## 12. Conclusão

Com o **Sistema de Cenas Fixas Interativas**, *O Mundo de Baixo / UNDERMARKET* dará um salto de maturidade como simulação social e econômica. O jogador não apenas administra seu negócio no Distrito 3, mas ganha motivos para pegar o trem, frequentar eventos culturais, assistir ou disputar combates, convidar conhecidos e viver a realidade pulsante e densa de Nova Liberdade.
