# GUIA MESTRE DE GAME DESIGN & DIREÇÃO DE ARTE
## UNDERMARKET — O Mundo de Baixo (Nova Liberdade)

> **Documento Canônico de Design Visual, Paleta, Atmosfera e Arquitetura.**  
> **Objetivo:** Estabelecer a identidade estética unificada definitiva para o jogo, resolvendo o descompasso entre a arte do Menu Inicial, a exploração das Ruas e as Cenas Fixas.  
> **Uso Obrigatório:** Qualquer nova tela, cenário, NPC, objeto, interface ou elemento gráfico deve seguir rigorosamente as regras e paletas deste guia.

---

## 1. O Diagnóstico e a Visão Central

### A Ruptura que Precisava ser Corrigida
Havia uma desconexão evidente entre a promessa do jogo e a execução das ruas:
- **O Menu Inicial:** Apresentava um mundo acolhedor, sombrio, cinematográfico, com contrastes dramáticos de luz e sombra (*chiaroscuro*), fachadas detalhadas com toldos, silhuetas elegantes de pessoas conversando em mesinhas de café, fumaça/vapor volumétrico e o trem passando no viaduto.
- **A Rua Anterior do Jogo:** Parecia um protótipo geométrico cru ("programmer art"), dominado por caixotes cinzas de quatro andares, NPCs formados por três retângulos empilhados e vitrines pretas sem vida.

### A Regra de Ouro da Identidade
> **"A atmosfera do Menu Inicial é a alma visual de Nova Liberdade."**  
> Toda cena de exploração, loja ou transporte deve transmitir a mesma sensação: uma cidade subterrânea viva, densa, acolhedora, repleta de vapor, fios, luzes quentes de tungstênio, comércio improvisado e brasilidade adaptada ao subsolo.

---

## 2. Paleta Oficial de Cores (Cores Canônicas HEX)

A paleta de UNDERMARKET é baseada no contraste entre **estruturas frias de rocha e aço** contra **iluminação quente de sobrevivência**.

```
  FUNDAÇÕES (FRIO)                 ILUMINAÇÃO (QUENTE)              TECNOLOGIA / ALERTA
┌─────────────────────────┐      ┌─────────────────────────┐      ┌─────────────────────────┐
│ #09070E · Profundidade  │      │ #FEF3C7 · Filamento Luz │      │ #50C8C2 · Ciano Dados   │
│ #131826 · Marinho Base  │      │ #F59E0B · Âmbar Refletor│      │ #7CE8E2 · Ciano Brilho  │
│ #1E293B · Aço Azulado   │      │ #E29A3C · Âmbar Cobre   │      │ #7CC447 · Verde Fóssil  │
│ #2B3447 · Chapa Metálica│      │ #B45309 · Madeira / Fer │      │ #DC2626 · Vermelho Alerta│
│ #334155 · Concreto D03  │      │ #451A03 · Couro / Sombra│      │ #E8D7B6 · Letreiro Ocre │
└─────────────────────────┘      └─────────────────────────┘      └─────────────────────────┘
```

### 2.1. Estruturas & Fundações (Frio & Industrial)
- `#09070E` (Negro Profundo): Teto das abóbadas rochosas, vácuo dos poços de ventilação, sombras oclusas.
- `#131826` (Azul-Marinho Subterrâneo): Cor de atmosfera base do Menu Inicial; vigas de aço distantes e noite de túnel.
- `#1E293B` (Chapa de Aço Escovado): Estrutura de viadutos, pilares de sustentação e trilhos do metrô.
- `#2B3447` (Ardósia Industrial): Paredes de contenção, tubulações de esgoto e pisos antiderrapantes.
- `#334155` (Concreto Armado): Pilares de sustentação com marcações estêncil (`NL-07`, `D03`).

### 2.2. Iluminação & Vida Urbana (Calor & Acolhimento)
- `#FEF3C7` (Filamento Incandescente): Centro das lâmpadas e focos intensos de holofotes.
- `#F59E0B` / `#E29A3C` (Âmbar Canônico de Nova Liberdade): Cor dos cones de iluminação, vitrines acesas, letreiros principais e moeda local.
- `#B45309` (Ferrugem e Madeira Envelhecida): Toldos de lona, caixotes de sucata, balcões de madeira de demolição.
- `#78350F` / `#451A03` (Couro e Sombra Quente): Mochilas de coletores, estofados de bancos e sombras de interiores.
- `#E8D7B6` (Creme/Marfim Gasto): Tipografia de letreiros manuais, nomes de lojas pintados na parede e papéis de boletins.

### 2.3. Tecnologia, Redes & Indicadores Técnicos
- `#50C8C2` (Ciano CRT): **Uso exclusivo para dados técnicos:** telas de computadores, monitores da intranet, painéis eletrônicos de metrô e indicadores de status.
- `#7CC447` (Verde Hidropônico): Plantações suspensas do Distrito 01, musgo em calhas, status de energia ativa e barras de humor alto.
- `#DC2626` / `#991B1B` (Vermelho Carmesim): Alças de segurança do trem, faixas de perigo, avisos de corte de água e peças quebradas críticas.

---

## 3. Os 5 Pilares de Composição Visual

### Pilar 1: O Efeito "Backlight" (Vitrines que Iluminam a Rua)
- **Como era o erro:** Janelas pretas ou retângulos de cor lisa que pareciam papelão colado no prédio.
- **A regra canônica:** Em Nova Liberdade, a rua é escura; são as lojas que iluminam a calçada. As vitrines devem ter brilho interno quente (`#E29A3C` / `#FEF3C7`) e exibir silhuetas reais no interior:
  - No Café: silhuetas de clientes sentados em mesas redondas com xícaras fumegantes.
  - No Comércio Geral: silhuetas de prateleiras apinhadas de caixas, garrafas e rádios.
  - Na Oficina: silhuetas de ferramentas penduradas em painéis perfurados e soldadores trabalhando.

### Pilar 2: Iluminação Cônica Volumétrica
- Todo refletor, luminária industrial de teto ou lâmpada de fachada projeta um **cone volumétrico suave de luz gradiente** em ângulo descendente (`rgba(245, 158, 11, 0.18)` no topo até `0` no chão).
- A luz corta o ambiente, ilumina partículas de poeira e reflete sutilmente no piso úmido de concreto.

### Pilar 3: Proporções Humanas e Silhuetas Expressivas
- **Proibição absoluta de bonecos em bloco retangular:** Nenhum NPC deve ser feito de caixas empilhadas.
- **Proporção Adulta Realista (1:6 a 1:7 cabeças):**
  - Cabeça definida com queixo, pescoço e cabelo ou touca/boina.
  - Tronco com camadas de roupa visíveis (casaco pesado, sobretudo, camisa, tiracolo).
  - Silhuetas de perfil expressivas: postura relaxada segurando caneca, postura inclinada lendo um jornal, coletor curvado pelo peso da mochila.
  - Micro-animações: respiração no peito, piscar ocasional de olhos e vapor saindo da respiração em áreas frias.

### Pilar 4: Arquitetura Subterrânea Acolhedora vs. Caixotes Monolíticos
- **Como era o erro:** Prédios genéricos de 4 andares com dezenas de janelas iguais de apartamento de superfície.
- **A regra canônica:** Nova Liberdade é construída dentro de cavernas escavadas por tuneladoras. Prédios não têm céu acima deles, têm rocha e tubulações:
  - Prédios têm no máximo 2 a 3 pavimentos visíveis, com vigas de travamento em X, escadas caracol de metal externas e passarelas suspensas.
  - Toldos de lona listrada (amarelo/marrom, vermelho/bege) com franjas dão escala humana.
  - Trepadeiras e caixas de cultivo hidropônico escorrendo pelas calhas superiores.
  - Chaminés industriais e tubos de alívio com vapor volumétrico suave saindo continuamente.
  - Detalhes de fiação improvisada suspensa entre postes e fachadas.

### Pilar 5: Brasilidade Adaptada ao Subsolo
- Nova Liberdade não é uma metrópole futurista genérica de vidro e néon roxo.
- É inspirada na infraestrutura de metrô e no comércio popular brasileiro:
  - Letreiros pintados à mão em chapas de madeira ou latão esmaltado.
  - Comércio de rua improvisado: quiosques de café com salgados em estufa de vidro, bancas de jornais da intranet, barracas de peixe defumado de Lago Verde e frango assado.
  - Palavras em português com tipografia característica ("LANCHE DO TÚNEL", "CAFÉ SUBSOLO", "OFICINA", "SUA LOJA · BOX 07").

---

## 4. Tipografia & Hierarquia de Textos

Para manter a harmonia entre o menu e as telas de jogo, usamos 3 famílias tipográficas consagradas:

| Família | Onde Usar | Estilo & Cores |
| :--- | :--- | :--- |
| **`"Pixelify Sans", monospace`** | Logotipo `UNDERMARKET`, nomes de estabelecimentos, placas de fachadas e botões principais do Menu. | Bold, tracking 1px a 2px, `#E8D7B6` (marfim) ou `#E29A3C` (âmbar). |
| **`"JetBrains Mono", monospace`** | Dados do HUD (Cr$ valores, relógio `14:00`, estatísticas, peças, fôlego e displays LED do trem). | Regular/Bold, legibilidade limpa, `#50C8C2` (dados) ou `#F59E0B` (créditos). |
| **`"Plus Jakarta Sans", sans-serif`** | Textos longos de diálogos, narrativas, descrições de itens e boletins informativos. | Peso 400/500, entrelinha 1.5, `#F8FAFC` ou `#E2E8F0` sobre fundos escuros. |

---

## 5. Interface de Usuário (UI / HUD) — O Padrão Industrial

Toda interface do jogo segue a estética de **Painéis de Aço com Rebites de Cobre**:

```
+--------------------------------------------------------------------------+
| (o)                                                                  (o) |
|      TÍTULO DO PAINEL EM PIXELIFY SANS / CIANO                           |
|      --------------------------------------------------------------      |
|      [Retrato Pixel Art]  "Fala imersiva do personagem sobre o mundo...  |
|                           Histórico e relacionamento detalhados."        |
|      [Barra de Humor: 80%]  [Barra de Confiança: 65%]                    |
|      --------------------------------------------------------------      |
|      > [Resposta 1 com Chevron Ciano]                                    |
|      > [Resposta 2 com Chevron Ciano]                                    |
| (o)                                                                  (o) |
+--------------------------------------------------------------------------+
```

### Especificações Técnicas de Estilo:
- **Fundo do Painel:** Gradiente vertical escuro `linear-gradient(180deg, #1C1825 0%, #120F17 100%)`.
- **Bordas:** Moldura grossa de metal industrial `3px solid #8F4A1E` com contorno escuro `outline: 2px solid #2B160B`.
- **Rebites de Cobre:** Quatro pontos circulares de cobre oxidado (`#D97724`) posicionados nos 4 cantos internos.
- **Sem Modais Flutuantes Brancos ou Caixas Modernas Lisas:** Todo modal ou gaveta deve parecer um equipamento do subsolo.
- **Posicionamento de Diálogos:** Sempre na **parte inferior da tela**, permitindo que o jogador continue vendo a cena, os pedestres e a iluminação ao fundo, sem desfoque artificial (*blur*).

---

## 6. O Cenário da Rua (Distrito 03) — Plano de Alinhamento com o Menu

Para que a rua atinja o mesmo nível visual do Menu Inicial, a arquitetura deve seguir estas diretrizes:

1. **Substituição dos Edifícios Monolíticos:**
   - Remover as caixas gigantescas cinzentas de 4 andares.
   - Adicionar o **Café Subsolo** (com sua marquise listrada, mesinha de calçada, trepadeiras e xícara luminosa fumegante).
   - Adicionar o **Comércio Geral** (com suas prateleiras repletas de silhuetas de mercadorias).
   - Dar à **Sua Loja (Box 07)** a vitrine iluminada de madeira e latão, com o letreiro herdado do avô Carvalho.
2. **Pedestres da Rua (Substituição dos Três Blocos):**
   - Substituir os retângulos cinzas e marrons por silhuetas expressivas inspiradas nos personagens do menu e do trem (clientes com sobretudo, coletores com mochilas de armação e moradores em passo calmo).
3. **Iluminação da Avenida:**
   - Adicionar os cones de luz volumétrica âmbar projetados dos postes e das vigas do teto da caverna sobre as portas de cada loja.
4. **Viaduto Superior do Metrô:**
   - O trem que cruza o nível superior em parallax deve ter a mesma silhueta do menu: vagões compactos com janelas quadradas amarelas iluminadas e faixa vermelha industrial.

---

## 7. Cenas Fixas Interativas (Trem, Arena, Teatro)

Quando o jogo transita para o Modo B (cenas com câmera fechada):
- **100% de Elementos Gráficos Independentes:** Nunca utilizar ilustrações completas como fundo estático.
- **Portas e Mecanismos Funcionais:** Portas que abrem e fecham de verdade com ciclos mecânicos.
- **Túneis Dinâmicos:** As janelas revelam o ambiente externo em parallax contínuo (pilares `NL-07`, cabos, luzes piscando), sem mover a cabine interna.
- **NPCs Autônomos:** Personagens com identidade, que entram, sentam, conversam e desembarcam nas estações correspondentes.

---

## 8. Check-list Obrigatório para Novas Criações

Antes de aprovar qualquer novo asset, cenário ou tela no jogo:

- [ ] **Tem luz de dentro para fora?** As vitrines e janelas brilham em tom quente revelando vida no interior?
- [ ] **Tem cones de luz volumétrica?** As fontes de iluminação rasgam a escuridão com gradientes âmbar?
- [ ] **A paleta está dentro do guia?** Fundo em azul-marinho/carvão frio, iluminação em âmbar/dourado e ciano restrito a telas técnicas?
- [ ] **Os personagens têm proporções adultas?** As figuras humanas têm postura, roupas e silhueta definida (zero blocos simplórios)?
- [ ] **A tipografia respeita a hierarquia?** Pixelify para títulos, JetBrains para dados, Jakarta para leitura de fala?
- [ ] **Não há faixas pretas artificiais?** A arte e a estrutura se adaptam organicamente à largura do monitor?
- [ ] **A identidade de Nova Liberdade está presente?** Fios, vapor, toldos, rebites, letreiros em português e sensação de subterrâneo?

---

> **Aprovação:** Documento homologado para orientar todas as implementações visuais e de design de *UNDERMARKET — O Mundo de Baixo*.
