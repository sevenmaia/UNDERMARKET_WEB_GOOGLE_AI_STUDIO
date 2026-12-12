# O MUNDO DE BAIXO / THE WORLD BELOW — Catálogo mestre de objetos e itens

> **Projeto:** UNDERMARKET (nome usado no protótipo); identidade bilíngue proposta: **O Mundo de Baixo / The World Below**.  
> **Versão:** 1.0 — 17/11/2026.  
> **Finalidade:** inventário inicial de produção de sprites, sistemas de mercado, coleta, conserto, consumo, loja e história.  
> **Escopo:** **311 itens** organizados em 18 grupos. **8 conceitos de objetos vieram do guia visual fornecido pelo criador**; os outros são propostas de catálogo para aprovar e balancear.  
> **Importante:** este arquivo é uma **especificação de conteúdo**, não uma afirmação de que os itens já estão implementados no código.

## 0. Como usar o catálogo

- **P0 (fundação):** criar primeiro; demonstra o loop principal de sucata → inspeção → reparo → estoque → venda e necessidades cotidianas.
- **P1 (expansão):** diversifica profissões, bairro, transportes, equipamentos, conforto e contratos.
- **P2 (avançado):** relíquias, equipamentos especiais, mercado clandestino, histórias e sistemas ainda não consolidados.
- **Slots:** `1x1` pequeno quadrado; `1x2` vertical; `2x1` horizontal; `1x3` longo vertical; `2x2` grande. **Dimensão de inventário, não tamanho real em centímetros.** Máquinas grandes, móveis e estruturas podem exigir estoque/carga, não mochila pessoal.
- **Fontes:** locais sugeridos; servem para alimentar tabelas de loot, fornecedores e agendas. Não fixar a posição de docas, lixão ou serviço público sem decisão posterior.
- **Status:** `★` marca os **8 objetos descritos pelo criador no guia visual**; não significa que a arte definitiva já existe. Os demais são ideias sujeitas à aprovação.
- **Itens de documento** (licenças, convites, boletins) podem existir no **diário/PC/carteira**, com sprite para visualização, sem consumir necessariamente espaço da mochila.
- **Armas, tabaco e produtos ilícitos** aparecem como **categorias narrativas de um jogo fictício**: acesso, fiscalização, procedência, reputação e riscos. Não se trata de guia de obtenção, uso ou produção real.

## 1. Normas obrigatórias de criação de sprites

1. Pixel art 2D **100% frontal/ortográfica**, sem perspectiva de cima, lateral ou 3D inclinado, conforme padrão definido pelo criador; silhouettes claras e pixels nítidos.
2. **Objeto isolado**, centralizado; arquivo do sprite com transparência; sem texto, letras, números falsos ou logos reais desenhados. Moldura de inventário **fora** do arquivo do objeto.
3. Contorno externo sólido `#111625`. Não renderizar fumaça, vapor, faíscas ou partículas paradas no ar.
4. A forma do objeto respeita seu slot. Armas e ferramentas longas usam pose frontal de apresentação vertical quando marcadas `1x3`, sem perspectivas diagonais.
5. Paleta-base do mundo: carvão `#17131E`, violeta industrial `#27212D`, metal `#49404A`, ferrugem `#74432A`, âmbar `#E29A3C`, creme `#E8D7B6`, verde oliva `#79883D`, vermelho oxidado `#A84742` e ciano técnico `#57C8C5`. Cada item pode variar materiais sem sair da identidade.
6. **Níveis visuais de itens restauráveis:** `N0 Sucata`, `N1 Básico`, `N2 Otimizado`, `N3 Obra-Prima Carvalho`. Preservar a silhueta reconhecível ao longo das variantes. Somente equipamentos duráveis elegíveis recebem quatro variantes; **comida, documentos, consumíveis e relíquias seladas não precisam delas**.
7. **Condição não é nível:** condição (`quebrado`, `desgastado`, `funcional`, `excelente`) descreve desgaste atual; nível visual descreve aprimoramento/restauração. Um item N2 pode estar danificado.
8. Uma imagem de referência não é um asset pronto: **não recortar screenshots, colar ilustrações inteiras como cenário de jogo ou chamar retângulos CSS de sprites**.

## 2. Padrão de atributos no jogo (proposta)

```ts
type InventorySlot = '1x1' | '1x2' | '2x1' | '1x3' | '2x2';
type ProductionPriority = 'P0' | 'P1' | 'P2';
type ItemState = 'quebrado' | 'desgastado' | 'funcional' | 'excelente';
type Provenance = 'fabricado_subsolo' | 'recuperado_superficie' | 'sucata' | 'desconhecido';
type LegalStatus = 'comum' | 'licenciado' | 'restrito' | 'clandestino';
interface ItemDefinition {
  id: string;                      // estável, nunca reutilizar
  nameKey: string;                 // i18n: pt-BR/en/es/de/zh-Hans
  slot: InventorySlot;
  category: string;
  stackable: boolean;
  maxStack?: number;
  tags: string[];                  // alimento, reparo, eletrônica, contrato...
  equipmentUpgradeEligible: boolean;
  legalStatus: LegalStatus;
  baseMarketCategory: string;      // sem preço fixo no catálogo
  spriteId: string;
}
interface ItemInstance {
  instanceId: string;
  definitionId: string;
  condition: ItemState;
  visualLevel?: 0 | 1 | 2 | 3;
  provenance: Provenance;
  authenticityKnown: boolean;
  purchaseCost?: number;
  repairCost?: number;
  locationId: string;
}
```

**Economia:** valor médio depende de oferta, procura, escassez, boletins, distrito, condição, procedência e reputação. Lucro/prejuízo = venda − (aquisição + reparo + embalagens + outras despesas atribuíveis). Não confundir lucro com diferença entre preço sugerido e preço médio.

**Fonte/recuperação:** alguns objetos podem ser saqueados/obtidos legalmente em áreas de triagem, comprados, recebidos em encomendas a coletores, restaurados ou fornecidos como contrato. Itens de porte grande devem usar o fluxo de transporte/carga.

## 3. Lista completa de objetos por categoria

| Marcador | Significado |
|---|---|
| ★ | Objeto definido pelo usuário no guia visual |
| P0 | Fazer sprite e lógica antes |
| P1 | Segunda etapa |
| P2 | Avançado / condicional |

### 01 — Sucata, resíduos e matérias-primas (24 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `SUC001` | Parafusos sortidos | `1x1` | Consumo de pequenos reparos | Lixão/ferro-velho | P0 |
| `SUC002` | Porcas e arruelas | `1x1` | Fixação e reposição | Lixão/oficina | P0 |
| `SUC003` | Fios de cobre recuperados | `1x1` | Reparos elétricos e encomendas | Lixão/D7 | P0 |
| `SUC004` | Cabos isolados | `1x1` | Reparo de comunicação e energia | Lixão/D5 | P0 |
| `SUC005` | Chapa de ferro enferrujada | `2x1` | Reposição de carcaças e sucata | Lixão/D6 | P0 |
| `SUC006` | Retalhos de aço | `1x1` | Material de conserto | Lixão/D7 | P0 |
| `SUC007` | Sucata de alumínio | `1x1` | Material leve de troca | Lixão/D1 | P0 |
| `SUC008` | Placas de circuito quebradas | `1x1` | Desmanche para componentes | Lixão/coletor | P0 |
| `SUC009` | Plástico rígido rachado | `1x1` | Invólucros e embalagem | Lixão/D1 | P0 |
| `SUC010` | Borracha de vedação usada | `1x1` | Reparos de selagem | Lixão/D7 | P0 |
| `SUC011` | Vidro lascado | `1x1` | Reposição de visores simples | Lixão/oficina | P1 |
| `SUC012` | Lente riscada | `1x1` | Recuperar sensores/óptica | Lixão/D5 | P1 |
| `SUC013` | Engrenagem partida | `1x1` | Desmanchar ou restaurar | Lixão/D7 | P0 |
| `SUC014` | Molas fatigadas | `1x1` | Peças de mecanismos | Lixão/oficina | P0 |
| `SUC015` | Corrente velha | `2x1` | Mecanismos e pedidos de manutenção | D7/ferro-velho | P1 |
| `SUC016` | Tubo metálico curto | `2x1` | Reparos de tubulação | Lixão/D7 | P0 |
| `SUC017` | Tecido industrial rasgado | `1x1` | Remendos e comércio barato | D6/lixão | P1 |
| `SUC018` | Couro reaproveitado | `1x1` | Alças e proteção | D6/ferro-velho | P1 |
| `SUC019` | Papel velho e formulários | `1x1` | Reciclagem e documentos | D1/serviço público | P1 |
| `SUC020` | Pedaço de cerâmica técnica | `1x1` | Isolamento e filtros | Lixão/D5 | P1 |
| `SUC021` | Ferro fundido em bloco | `2x2` | Matéria-prima pesada (estoque) | D7/sucata | P2 |
| `SUC022` | Bobina de motor queimada | `1x1` | Desmanche elétrico | D7/lixão | P1 |
| `SUC023` | Ímãs de alto-falante | `1x1` | Componentes recuperados | Lixão/rádios | P1 |
| `SUC024` | Sucata eletrônica mista | `2x1` | Lote para triagem | Coletor/ferro-velho | P0 |

### 02 — Componentes eletrônicos e sensores (21 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `ELE001` | Resistor sortido | `1x1` | Reparos de circuitos | Oficina/lixão | P0 |
| `ELE002` | Capacitor recuperado | `1x1` | Reparos de circuitos | Oficina/lixão | P0 |
| `ELE003` | Fusível cerâmico | `1x1` | Troca de proteção elétrica | Oficina/D5 | P0 |
| `ELE004` | Diodo avulso | `1x1` | Conserto eletrônico | Oficina/lixão | P1 |
| `ELE005` | Transistor de potência | `1x1` | Conserto de rádio/fonte | Oficina/coletor | P1 |
| `ELE006` | Microchip não identificado | `1x1` | Inspecionar autenticidade | Coletor/lixão | P1 |
| `ELE007` | Circuito controlador | `1x1` | Substituição de módulo | Oficina/D5 | P1 |
| `ELE008` | Memória de dados antiga | `1x1` | Valor técnico e histórico | Coletor/mercado | P2 |
| `ELE009` | Módulo de rádio industrial | `1x1` | Reparo de comunicações | D5/coletor | P0 |
| `ELE010` | Sensor de temperatura | `1x1` | Pedidos de manutenção | Oficina/D7 | P0 |
| `ELE011` | Sensor de pressão | `1x1` | Equipamento de bombas | D7/oficina | P1 |
| `ELE012` | Sensor de umidade | `1x1` | Cultivo/ventilação | D3/D5 | P1 |
| `ELE013` | Sensor de movimento | `1x1` | Segurança e automação | D5/mercado | P1 |
| `ELE014` | Display LCD quebrado | `1x1` | Peça de reposição | Lixão/mercado | P1 |
| `ELE015` | Pequena tela CRT | `1x2` | Consertar equipamentos antigos | Coletor/ferro-velho | P2 |
| `ELE016` | Alto-falante portátil | `1x1` | Rádios e avisos | D3/oficina | P1 |
| `ELE017` | Microfone de mão | `1x2` | Comunicações e eventos | D3/oficina | P1 |
| `ELE018` | Conector coaxial | `1x1` | Reparos de rede | D5/oficina | P0 |
| `ELE019` | Placa de alimentação | `1x1` | Reparo de eletrônicos | D5/mercado | P1 |
| `ELE020` | Célula fotossensível | `1x1` | Instrumentos técnicos | Coletor/D5 | P2 |
| `ELE021` | Placa de identificação adulterada | `1x1` | Perícia/mercadoria suspeita | Ferro-velho/clandestino | P2 |

### 03 — Peças mecânicas e de máquinas (19 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `MEC001` | Rolamento simples | `1x1` | Reparo de máquinas | D7/oficina | P0 |
| `MEC002` | Engrenagem íntegra | `1x1` | Reparo de mecanismos | D7/oficina | P0 |
| `MEC003` | Eixo pequeno | `1x2` | Reparo de máquinas | D7/lixão | P1 |
| `MEC004` | Válvula de pressão | `1x1` | Bombas e segurança | D7/oficina | P1 |
| `MEC005` | Junta de borracha nova | `1x1` | Vedação | D1/D7 | P0 |
| `MEC006` | Correia de transmissão | `2x1` | Reparo de ventilação | D7/oficina | P1 |
| `MEC007` | Ventoinha portátil | `1x1` | Ventilação de equipamentos | D5/oficina | P1 |
| `MEC008` | Pequeno motor elétrico | `1x2` | Reparo de aparelhos | D7/coletor | P1 |
| `MEC009` | Motor de bomba pequeno | `2x2` | Contrato de manutenção | D7/D5 | P2 |
| `MEC010` | Bomba manual danificada | `1x2` | Restauro de utilitário | Lixão/D7 | P1 |
| `MEC011` | Compressor compacto | `2x2` | Reparo técnico (estoque) | D7/mercado | P2 |
| `MEC012` | Mangueira pressurizada | `2x1` | Equipamento hidráulico | D7/D1 | P1 |
| `MEC013` | Regulador de fluxo | `1x1` | Água/ar | D7/oficina | P1 |
| `MEC014` | Manômetro analógico | `1x1` | Diagnóstico de pressão | D7/coletor | P1 |
| `MEC015` | Trava de porta industrial | `1x1` | Encomendas e segurança | D3/D5 | P1 |
| `MEC016` | Dobradiça reforçada | `1x1` | Conserto de portas | D3/ferro-velho | P0 |
| `MEC017` | Pistão de sustentação | `1x2` | Portas/cargas | D7/D5 | P2 |
| `MEC018` | Grade metálica curta | `2x1` | Reparo estrutural | D6/D7 | P2 |
| `MEC019` | Filtro mecânico de ventilador | `1x1` | Troca de filtro | D7/D1 | P1 |

### 04 — Ferramentas manuais e bancada (21 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `FER001` | Lupa de inspeção | `1x1` | Revelar desgaste/lacres | Oficina/D3 | P0 |
| `FER002` | Scanner portátil | `1x2` | Diagnóstico interno por nível | Oficina/D5 | P0 |
| `FER003` | Chave de fenda | `1x2` | Abrir equipamentos compatíveis | Oficina/mercado | P0 |
| `FER004` | Chave Phillips | `1x2` | Manutenção de carcaças | Oficina/mercado | P0 |
| `FER005` | Chave combinada | `1x2` | Soltar fixadores | Oficina/D7 | P0 |
| `FER006` | Alicate universal | `1x2` | Manutenção geral | Oficina/D3 | P0 |
| `FER007` | Alicate de corte | `1x2` | Fios e componentes | Oficina/D3 | P1 |
| `FER008` | Chave grifo Tuneladora MK-IV ★ | `1x3` | Desmanche de carcaças e extração | Oficina/D7 | P0 |
| `FER009` | Martelo de oficina | `1x2` | Reparo mecânico | Oficina/ferro-velho | P1 |
| `FER010` | Morsa portátil | `2x1` | Fixação de item para reparo | D3/D7 | P1 |
| `FER011` | Ferro de solda | `1x2` | Reparo eletrônico | Oficina/D5 | P0 |
| `FER012` | Estação de solda | `2x2` | Melhoria fixa da bancada | Oficina/D5 | P1 |
| `FER013` | Estilete industrial | `1x2` | Abrir embalagens/limpeza | D3/mercado | P1 |
| `FER014` | Escova metálica | `1x2` | Remover oxidação | D3/oficina | P0 |
| `FER015` | Pano de limpeza | `1x1` | Limpar equipamentos | Mercado/D3 | P0 |
| `FER016` | Frasco de solução técnica | `1x1` | Limpeza (consumível) | Oficina/mercado | P0 |
| `FER017` | Etiquetadora manual | `1x2` | Identificar e precificar | Oficina/D3 | P0 |
| `FER018` | Embaladora portátil | `2x1` | Preparar mercadorias | Mercado/D3 | P0 |
| `FER019` | Multímetro de bancada | `2x1` | Medição e item negociável | D3/oficina | P0 |
| `FER020` | Paquímetro mecânico | `1x2` | Medir peças | Oficina/D5 | P2 |
| `FER021` | Caixa de ferramentas | `2x1` | Organizar ferramentas e fretes | Oficina/D3 | P1 |

### 05 — Rádios, computadores e aparelhos (20 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `TEC001` | Rádio Transceptor Voz do Duto ★ | `2x1` | Boletins, avisos e comunicação | Coletor/D3 | P0 |
| `TEC002` | Notebook/PC militar Getac 88 ★ | `2x2` | Rede distrital, mercado e arquivos | Coletor/D5 | P1 |
| `TEC003` | Rádio de emergência oxidado | `2x1` | Restauro e revenda | Coletor/ferro-velho | P0 |
| `TEC004` | Rádio comunicador S04 | `1x2` | Equipamento de troca | D3/coletor | P0 |
| `TEC005` | Módulo de relé industrial | `1x1` | Reparar rede de comunicação | D5/ferro-velho | P0 |
| `TEC006` | Walkie-talkie barato | `1x2` | Comunicação curta | Mercado/D3 | P1 |
| `TEC007` | Telefone de parede antigo | `1x2` | Relíquia funcional | Coletor/D2 | P2 |
| `TEC008` | Pager de manutenção | `1x1` | Receber chamados técnicos | D5/D7 | P1 |
| `TEC009` | Receptor de boletins | `2x1` | Notícias e contratos | D1/D3 | P1 |
| `TEC010` | Gravador de fita | `2x1` | Registro e colecionismo | Coletor/mercado | P1 |
| `TEC011` | Fita cassete | `1x1` | Música, dados e memória | Coletor/mercado | P1 |
| `TEC012` | Player portátil antigo | `1x1` | Lazer e valor de revenda | Coletor/mercado | P1 |
| `TEC013` | Monitor industrial pequeno | `2x1` | Peça de PC e encomenda | D5/D7 | P1 |
| `TEC014` | Teclado compacto | `2x1` | Reparo e revenda | Coletor/oficina | P1 |
| `TEC015` | Unidade de armazenamento | `1x1` | Dados antigos e contratos | Coletor/D5 | P2 |
| `TEC016` | Terminal de pagamento usado | `1x1` | Negócio e fraude narrativa | D3/mercado | P1 |
| `TEC017` | Calculadora mecânica | `1x1` | Comércio e relíquia | Coletor/D2 | P2 |
| `TEC018` | Lanterna de sinalização | `1x2` | Expedição e manutenção | D3/D5 | P0 |
| `TEC019` | Cronômetro eletrônico | `1x1` | Eventos esportivos e trabalho | D3/D4 | P2 |
| `TEC020` | Câmera de vigilância | `1x1` | Segurança de comércio | D5/mercado | P1 |

### 06 — Energia, baterias e iluminação (16 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `ENE001` | Pilha comum | `1x1` | Alimentar eletrônicos | Mercado/D1 | P0 |
| `ENE002` | Bateria compacta | `1x1` | Energia de aparelhos | D3/D5 | P0 |
| `ENE003` | Bateria industrial pequena | `1x2` | Energia de equipamentos | D5/D7 | P1 |
| `ENE004` | Bateria de emergência | `2x1` | Alimentar máquinas por turno | D7/coletor | P1 |
| `ENE005` | Carregador universal | `1x1` | Uso doméstico e oficina | Mercado/D3 | P0 |
| `ENE006` | Fonte de alimentação | `1x1` | Reparar PC e rádio | D5/oficina | P1 |
| `ENE007` | Painel de fusíveis | `2x1` | Reparo de instalações | D5/D7 | P1 |
| `ENE008` | Inversor portátil | `2x1` | Energia controlada de bancada | D7/mercado | P2 |
| `ENE009` | Dínamo manual | `1x2` | Energia de emergência | D1/coletor | P1 |
| `ENE010` | Lâmpada âmbar | `1x1` | Iluminação e troca | Mercado/D1 | P0 |
| `ENE011` | Tubo fluorescente antigo | `1x3` | Reparo de luzes de túnel | D7/ferro-velho | P1 |
| `ENE012` | Luminária de bancada | `2x1` | Melhoria de oficina | D3/oficina | P1 |
| `ENE013` | Lanterna de cabeça | `1x1` | Expedição e exploração | D3/coletores | P0 |
| `ENE014` | Sinalizador eletrônico | `1x1` | Localização de emergência | D5/coletores | P1 |
| `ENE015` | Kit de cabos de energia | `1x1` | Consertos elétricos | D1/D5 | P0 |
| `ENE016` | Gerador portátil compacto | `2x2` | Reserva de energia (estoque) | D7/coletor | P2 |

### 07 — Água, ar, filtragem e infraestrutura (14 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `INF001` | Garrafa de água filtrada | `1x2` | Hidratação e comércio | D1/mercado | P0 |
| `INF002` | Galão selado de água | `2x1` | Abastecimento familiar | D1/mercado | P0 |
| `INF003` | Filtro de carvão ativado | `1x1` | Reparar purificadores | D1/D7 | P0 |
| `INF004` | Cartucho cerâmico de filtro | `1x1` | Filtragem | D1/D7 | P1 |
| `INF005` | Sifão portátil Osmose-X ★ | `1x2` | Purificar água em emergências | D7/mercado | P1 |
| `INF006` | Kit de vedação de dutos | `1x1` | Reparo de ventilação | D7/oficina | P1 |
| `INF007` | Filtro respiratório usado | `1x1` | Revisar proteção | Coletor/mercado | P0 |
| `INF008` | Filtro respiratório novo | `1x1` | Equipar coletor/guarda | D5/mercado | P0 |
| `INF009` | Medidor de qualidade do ar | `1x1` | Segurança em túneis | D5/D7 | P1 |
| `INF010` | Medidor de radiação | `1x2` | Coletores de superfície | D5/coletores | P2 |
| `INF011` | Manômetro de água | `1x1` | Contratos da rede | D7/oficina | P1 |
| `INF012` | Garrafa de oxigênio compacta | `1x2` | Missões e suporte técnico | D5 | P2 |
| `INF013` | Máscara de emergência | `1x1` | Proteção situacional | D1/D5 | P1 |
| `INF014` | Kit de desumidificação | `2x1` | Reparos e moradia | D3/D7 | P2 |

### 08 — Coletores, exploração e EPI (19 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `EXP001` | Mochila simples | `2x2` | Capacidade e equipamento | D3/D6 | P0 |
| `EXP002` | Mochila de coletor reforçada | `2x2` | Melhoria de transporte | Coletores/D5 | P1 |
| `EXP003` | Colete de trabalho | `2x2` | Proteção e profissão | D3/D6 | P0 |
| `EXP004` | Macacão resistente ao calor | `2x2` | Proteção para expedições | D5/coletor | P1 |
| `EXP005` | Casaco térmico remendado | `2x2` | Sobrevivência em túneis | D6/coletor | P1 |
| `EXP006` | Luvas de raspa | `1x1` | Manuseio de sucata | D3/oficina | P0 |
| `EXP007` | Luvas isolantes | `1x1` | Manutenção elétrica | D5/oficina | P1 |
| `EXP008` | Botas reforçadas | `1x2` | Segurança do trabalhador | D6/mercado | P1 |
| `EXP009` | Capacete de proteção | `1x1` | Obras e inspeções | D5/D7 | P0 |
| `EXP010` | Máscara filtrante de coletor | `1x1` | Proteção respiratória | D5/coletores | P1 |
| `EXP011` | Óculos táticos de visão noturna NVG ★ | `2x1` | Ver em locais sem iluminação | Coletor/D5 | P2 |
| `EXP012` | Óculos de proteção | `1x1` | Trabalho e oficina | D3/oficina | P0 |
| `EXP013` | Lanterna de mão | `1x2` | Exploração e reparos | Mercado/D3 | P0 |
| `EXP014` | Corda de segurança enrolada | `2x1` | Missões e transporte | D5/coletor | P1 |
| `EXP015` | Mosquetão resistente | `1x1` | Acessório de equipamento | D5/mercado | P1 |
| `EXP016` | Cantimplora | `1x2` | Hidratação portátil | D1/mercado | P0 |
| `EXP017` | Kit de primeiros socorros de coletor | `2x1` | Uso e comércio | D5/mercado | P1 |
| `EXP018` | Detector de passagem | `1x1` | Exploração de túneis | D5/coletor | P2 |
| `EXP019` | Selo de expedição | `1x1` | Comprovante de missão | Coletores/serviço público | P2 |

### 09 — Alimentos: básicos, refeições e conservas (24 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `COM001` | Ração de trabalhador | `1x1` | Refeição econômica e fôlego | D1/mercado | P0 |
| `COM002` | Barra nutritiva | `1x1` | Lanche portátil | D1/D3 | P0 |
| `COM003` | Pão de fermentação lenta | `1x1` | Alimento de consumo diário | Padaria/mercado | P0 |
| `COM004` | Bolacha seca | `1x1` | Ração durável | D1/mercado | P0 |
| `COM005` | Macarrão seco | `1x1` | Mantimento barato | D1/mercado | P0 |
| `COM006` | Arroz ensacado | `1x1` | Mantimento básico | D1/mercado | P0 |
| `COM007` | Feijão embalado | `1x1` | Mantimento básico | D1/mercado | P0 |
| `COM008` | Farinha de raiz | `1x1` | Mantimento e culinária | D1/mercado | P1 |
| `COM009` | Pacote de proteína cultivada | `1x1` | Alimento industrial | D1/D2 | P1 |
| `COM010` | Cogumelos de cultivo | `1x1` | Refeição local | D3/cultivo | P0 |
| `COM011` | Verduras hidropônicas | `1x1` | Alimento fresco raro | D3/cultivo | P0 |
| `COM012` | Folhas de tempero | `1x1` | Culinária de bairro | D3/cultivo | P1 |
| `COM013` | Tubérculo cultivado | `1x1` | Produção alimentar subterrânea | D1/D3 | P1 |
| `COM014` | Carne em conserva | `1x1` | Ração valorizada | D1/coletor | P1 |
| `COM015` | Peixe em lata pré-guerra | `1x1` | Conserva rara | Coletor/clandestino | P2 |
| `COM016` | Ensopado de cantina | `1x1` | Refeição pronta | D1/D6 | P0 |
| `COM017` | Marmita de manutenção | `1x1` | Comida para trabalhadores | D3/D7 | P0 |
| `COM018` | Sopa de cogumelo | `1x1` | Comida quente | Restaurante/D3 | P0 |
| `COM019` | Sanduíche do Túnel | `1x1` | Lanche comercial | Lanchonete D3 | P0 |
| `COM020` | Refeição de restaurante | `2x1` | Serviço de alimentação | D3/D4 | P1 |
| `COM021` | Pacote de sementes de cultivo | `1x1` | Plantio e comércio | D3/cultivo | P1 |
| `COM022` | Sal mineral culinário | `1x1` | Comida e conservação | D1/mercado | P1 |
| `COM023` | Doce de melado artificial | `1x1` | Conforto e presentes | D3/D4 | P1 |
| `COM024` | Chocolate pré-guerra selado | `1x1` | Relíquia com validade/risco | Coletor | P2 |

### 10 — Bebidas, café e recipientes (14 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `BEB001` | Caneca térmica Termo-Gole ★ | `1x1` | Café/caldo, foco e fôlego | D3/coletor | P0 |
| `BEB002` | Caneca de esmalte lascada | `1x1` | Utensílio simples de loja | D3/D6 | P0 |
| `BEB003` | Café de chicória | `1x1` | Bebida de trabalho | D3/D4 | P0 |
| `BEB004` | Saquinho de chicória torrada | `1x1` | Preparo de café | D1/mercado | P0 |
| `BEB005` | Chá de folhas cultivadas | `1x1` | Bebida de descanso | D3/D4 | P0 |
| `BEB006` | Caldo concentrado | `1x1` | Alimento/bebida para turnos | D1/mercado | P1 |
| `BEB007` | Água mineral rara pré-guerra | `1x2` | Relíquia e comércio | Coletor | P2 |
| `BEB008` | Bebida energética de racionamento | `1x1` | Fôlego temporário com limite | D1/mercado | P1 |
| `BEB009` | Suco fermentado sem álcool | `1x2` | Lazer e restaurante | D3/D4 | P1 |
| `BEB010` | Garrafa térmica de serviço | `1x2` | Armazenar bebidas | D1/D3 | P1 |
| `BEB011` | Garrafa de uísque Reserva 2026 ★ | `1x2` | Luxo pré-guerra e contrabando | Coletor/clandestino | P2 |
| `BEB012` | Garrafa de destilado artesanal | `1x2` | Item ficcional sujeito a regras locais | D4/clandestino | P2 |
| `BEB013` | Lata de refrigerante pré-guerra | `1x1` | Colecionismo raro | Coletor | P2 |
| `BEB014` | Cartela de racionamento de água | `1x1` | Direito de abastecimento | Serviço público | P1 |

### 11 — Saúde, medicamentos e higiene (15 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `SAU001` | Bandagem esterilizada | `1x1` | Suporte médico básico | Hospital/mercado | P0 |
| `SAU002` | Curativo adesivo | `1x1` | Cuidado simples | Hospital/mercado | P0 |
| `SAU003` | Antisséptico | `1x1` | Higiene e atendimentos | Hospital/mercado | P0 |
| `SAU004` | Sabonete de racionamento | `1x1` | Higiene cotidiana | D1/mercado | P0 |
| `SAU005` | Pasta de higiene | `1x1` | Higiene de trabalhador | D1/mercado | P1 |
| `SAU006` | Filtro de máscara respiratória | `1x1` | Proteção e troca | D5/D1 | P1 |
| `SAU007` | Kit médico portátil | `2x1` | Suporte à exploração | Hospital/D5 | P1 |
| `SAU008` | Termômetro clínico | `1x1` | Medir estado de saúde | Hospital/D5 | P1 |
| `SAU009` | Medidor de oxigenação | `1x1` | Monitoramento e venda | Hospital/D5 | P2 |
| `SAU010` | Bolsa de gelo químico | `1x1` | Cuidados pós-esforço | Hospital/D4 | P1 |
| `SAU011` | Atadura de imobilização | `1x2` | Recuperação pós-acidente | Hospital/D5 | P1 |
| `SAU012` | Máscara médica | `1x1` | Higiene e proteção | Hospital/D1 | P0 |
| `SAU013` | Luvas descartáveis | `1x1` | Higiene de procedimento | Hospital/D1 | P1 |
| `SAU014` | Manual de primeiros socorros | `1x1` | Treinamento e livro | Serviço público/mercado | P2 |
| `SAU015` | Medicamento genérico selado | `1x1` | Produto regulado e escasso | Hospital/farmácia | P2 |

### 12 — Roupas, proteção e acessórios pessoais (14 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `VES001` | Jaqueta de operário | `2x2` | Vestuário e profissão | D6/mercado | P0 |
| `VES002` | Jaqueta de coletor | `2x2` | Roupa de trabalho reforçada | Coletores/D5 | P1 |
| `VES003` | Lenço de pescoço | `1x1` | Vestuário e identidade | D3/mercado | P1 |
| `VES004` | Cachecol velho | `1x2` | Proteção e estilo | D6/mercado | P1 |
| `VES005` | Boné de mecânico | `1x1` | Roupa de trabalho | D3/D7 | P1 |
| `VES006` | Óculos de segurança | `1x1` | Proteção e sprite de NPC | D3/oficina | P0 |
| `VES007` | Relógio de pulso | `1x1` | Acessório e comércio | Coletor/mercado | P1 |
| `VES008` | Cinto de ferramentas | `2x1` | Capacidade rápida de ferramentas | D3/oficina | P1 |
| `VES009` | Capa impermeável | `2x2` | Uso em dutos e condensação | D6/D7 | P1 |
| `VES010` | Colete refletivo | `2x2` | Trabalho nos túneis | D5/D7 | P0 |
| `VES011` | Bolsa tiracolo | `1x2` | Transporte pessoal | D3/D6 | P0 |
| `VES012` | Insígnia de funcionário | `1x1` | Profissão e acesso | Emprego/serviço público | P2 |
| `VES013` | Uniforme de segurança | `2x2` | Farda e identificação | D5 | P2 |
| `VES014` | Sapatos simples | `1x2` | Uso doméstico e comércio | D3/D6 | P1 |

### 13 — Utensílios domésticos, moradia e lazer (18 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `CAS001` | Prato esmaltado | `1x1` | Casa e comida | D1/mercado | P0 |
| `CAS002` | Talheres reaproveitados | `1x1` | Casa e restaurante | D1/mercado | P0 |
| `CAS003` | Panela pequena | `2x1` | Cozinhar e vender | D1/D3 | P1 |
| `CAS004` | Frigideira restaurada | `2x1` | Cozinha e comércio | D1/mercado | P1 |
| `CAS005` | Chaleira de metal | `1x2` | Café e casa | D1/mercado | P1 |
| `CAS006` | Termo de alimentos | `1x2` | Conservar refeições | D1/coletor | P1 |
| `CAS007` | Rádio doméstico | `2x1` | Lazer e boletins | D3/mercado | P1 |
| `CAS008` | Ventilador doméstico | `2x1` | Conforto e reparo | D3/D7 | P1 |
| `CAS009` | Luminária de mesa | `1x2` | Moradia e reparo | D3/mercado | P1 |
| `CAS010` | Caixa de fotografias | `1x1` | Memórias e relacionamentos | Coletor/morador | P2 |
| `CAS011` | Retrato em moldura | `1x1` | Decoração e valor afetivo | Moradores/mercado | P2 |
| `CAS012` | Livro de histórias | `1x1` | Lazer, coleção, presente | D2/D4 | P1 |
| `CAS013` | Disco de música antigo | `1x1` | Cultura e colecionismo | Coletor/D4 | P2 |
| `CAS014` | Violão compacto usado | `1x3` | Música e reparo | D4/coletor | P2 |
| `CAS015` | Teclado musical portátil | `2x1` | Eventos de música | D4/coletor | P2 |
| `CAS016` | Jogo de tabuleiro gasto | `2x1` | Atividade social | D4/mercado | P2 |
| `CAS017` | Planta hidropônica em vaso | `1x2` | Decoração cultivada | D3/cultivo | P1 |
| `CAS018` | Cadeira dobrável | `2x2` | Moradia/infraestrutura (carga) | D6/D1 | P2 |

### 14 — Comércio, embalagens e suprimentos de loja (14 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `LOJ001` | Etiqueta de preço | `1x1` | Identificar valor de vitrine | Mercado/D3 | P0 |
| `LOJ002` | Rolo de etiquetas | `1x1` | Consumível da etiquetadora | D3/oficina | P0 |
| `LOJ003` | Papel de recibos | `1x1` | Registrar venda | D1/mercado | P0 |
| `LOJ004` | Caixa pequena de papelão | `1x1` | Embalar item pequeno | D1/mercado | P0 |
| `LOJ005` | Caixa reforçada | `2x1` | Embalar mercadoria | D1/mercado | P1 |
| `LOJ006` | Plástico-bolha reaproveitado | `1x1` | Proteger entrega | D1/mercado | P1 |
| `LOJ007` | Fita de lacre | `1x1` | Selar embalagem | D1/mercado | P0 |
| `LOJ008` | Selo de autenticidade | `1x1` | Registrar inspeção real | Serviço público/oficina | P2 |
| `LOJ009` | Prancheta de tarefas | `1x2` | Consultar tarefas diárias | Sua Loja | P0 |
| `LOJ010` | Bloco de encomendas | `1x1` | Registrar contratos | Sua Loja | P0 |
| `LOJ011` | Campainha de balcão | `1x1` | Chamar/receber cliente | Sua Loja | P0 |
| `LOJ012` | Bandeja de recebimento | `2x1` | Receber e triar itens | Sua Loja | P0 |
| `LOJ013` | Carimbo de inspeção | `1x1` | Formalizar processo | Serviço público | P1 |
| `LOJ014` | Pasta de documentos | `1x2` | Guardar licenças | Serviço público | P1 |

### 15 — Equipamentos de segurança e armas (ficção) (15 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `SEG001` | Bastão de vigilância | `1x3` | Item de segurança com autorização | D5/guardas | P1 |
| `SEG002` | Escudo de proteção compacto | `2x2` | Equipamento defensivo (carga) | D5 | P2 |
| `SEG003` | Lanterna tática | `1x2` | Iluminar e inspecionar | D5/coletores | P1 |
| `SEG004` | Algemas de serviço | `1x1` | Equipamento institucional | D5/guardas | P2 |
| `SEG005` | Apito de emergência | `1x1` | Sinalização | D5/mercado | P1 |
| `SEG006` | Alarme pessoal | `1x1` | Avisar perigo | D5/mercado | P1 |
| `SEG007` | Rádio criptografado de guarda | `1x2` | Comunicação restrita | D5/guardas | P2 |
| `SEG008` | Colete balístico desgastado | `2x2` | Equipamento protegido/controle legal | D5/clandestino | P2 |
| `SEG009` | Pistola de serviço lacrada | `1x2` | Arma restrita em enredo/fiscalização | D5/mercado clandestino | P2 |
| `SEG010` | Revólver pré-guerra inerte | `1x2` | Relíquia e perícia | Coletor/mercado restrito | P2 |
| `SEG011` | Espingarda antiga inerte | `1x3` | Relíquia de coleção controlada | Coletor/mercado restrito | P2 |
| `SEG012` | Carabina de patrulha | `1x3` | Equipamento militar controlado | D5/institucional | P2 |
| `SEG013` | Dispositivo de choque de segurança | `1x2` | Item institucional controlado | D5 | P2 |
| `SEG014` | Caixa selada de munição | `1x1` | Mercadoria restrita para rastreio | D5/institucional | P2 |
| `SEG015` | Sinalizador de emergência | `1x2` | Comunicação em situações críticas | D5/coletores | P1 |

### 16 — Contrabando e mercado clandestino (13 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `CLN001` | Maço Silver Creek lacrado ★ | `1x1` | Tabaco pré-guerra e risco legal | Coletor/atravessador | P2 |
| `CLN002` | Charutos pré-guerra selados | `1x1` | Colecionismo clandestino | Coletor/atravessador | P2 |
| `CLN003` | Garrafa de destilado sem procedência | `1x2` | Mercadoria duvidosa | Clandestino | P2 |
| `CLN004` | Cartão de acesso adulterado | `1x1` | Prova de fraude narrativa | Clandestino/D5 | P2 |
| `CLN005` | Chip de identificação falso | `1x1` | Verificação de autenticidade | Clandestino | P2 |
| `CLN006` | Rádio de frequência bloqueada | `2x1` | Contrabando e investigação | Clandestino/coletor | P2 |
| `CLN007` | Caixa lacrada sem manifesto | `2x1` | Risco desconhecido e escolhas | Doca/clandestino | P2 |
| `CLN008` | Peça militar não cadastrada | `1x1` | Procedência incerta | Coletor/clandestino | P2 |
| `CLN009` | Relíquia roubada identificável | `1x1` | Dilema, reputação e restituição | Clandestino | P2 |
| `CLN010` | Documento de carga falsificado | `1x1` | Perícia e missões | Doca/clandestino | P2 |
| `CLN011` | Equipamento de vigilância ilegal | `1x1` | Quest narrativa, fiscalização | Clandestino/D5 | P2 |
| `CLN012` | Bebida rara contrabandeada | `1x2` | Luxo e risco | Coletor/atravessador | P2 |
| `CLN013` | Maleta sem dono identificado | `2x2` | Entrega suspeita, investigação | Clandestino | P2 |

### 17 — Relíquias pré-guerra, antiguidades e colecionáveis (15 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `REL001` | Relógio mecânico antigo | `1x1` | Coleção e reparo fino | Coletor/mercado | P2 |
| `REL002` | Bússola de latão | `1x1` | Relíquia e navegação | Coletor | P2 |
| `REL003` | Câmera fotográfica analógica | `1x2` | Coleção e reparo | Coletor/D2 | P2 |
| `REL004` | Rolo de filme lacrado | `1x1` | Coleção de fotografia | Coletor | P2 |
| `REL005` | Console portátil antigo | `2x1` | Coleção e reparo | Coletor | P2 |
| `REL006` | Cartucho de jogo antigo | `1x1` | Coleção e cultura | Coletor | P2 |
| `REL007` | Miniatura de trem pré-guerra | `1x1` | Coleção | Coletor/D4 | P2 |
| `REL008` | Moeda antiga | `1x1` | Numismática | Coletor/D2 | P2 |
| `REL009` | Cartão postal da superfície | `1x1` | Memória do mundo anterior | Coletor | P2 |
| `REL010` | Mapa impresso do mundo antigo | `2x1` | Lore e coleção | Coletor/D2 | P2 |
| `REL011` | Fotografia de família recuperada | `1x1` | Missão e lembrança | Coletor/morador | P2 |
| `REL012` | Vinil de artista desconhecido | `2x1` | Música e história | Coletor/D4 | P2 |
| `REL013` | Máscara decorativa antiga | `1x2` | Arte de coleção | Coletor/D4 | P2 |
| `REL014` | Estátua pequena de metal | `1x2` | Decoração e avaliação | Coletor/D2 | P2 |
| `REL015` | Medalha de serviço pré-guerra | `1x1` | História e procedência | Coletor/D5 | P2 |

### 18 — Contratos, pistas e itens especiais de história (15 itens)

| ID | Objeto | Slot | Função no jogo | Fonte sugerida | Prioridade |
|---|---|:---:|---|---|:---:|
| `MIS001` | Licença de comércio | `1x1` | Autorizar certas atividades (registro) | Serviço público | P0 |
| `MIS002` | Licença de reparo | `1x1` | Desbloquear reparos regulados | Serviço público | P1 |
| `MIS003` | Licença de eletrônicos | `1x1` | Categoria comercial controlada | Serviço público | P1 |
| `MIS004` | Boletim de abastecimento | `1x1` | Alterar conhecimento do mercado | Serviço público | P0 |
| `MIS005` | Boletim de transporte | `1x1` | Informar rotas e interrupções | Serviço público | P1 |
| `MIS006` | Ordem de serviço | `1x1` | Contrato com cliente | Sua Loja/cliente | P0 |
| `MIS007` | Pedido de peça específica | `1x1` | Encomendar a coletor | Coletores | P1 |
| `MIS008` | Manifesto de expedição | `1x1` | Rastrear lote e origem | Doca/coletor | P2 |
| `MIS009` | Mapa de túnel antigo | `2x1` | Descobrir passagem ou mistério | Coletor/rumor | P2 |
| `MIS010` | Chave de depósito abandonado | `1x1` | Missão e acesso | Missões | P2 |
| `MIS011` | Bilhete de espetáculo | `1x1` | Acesso a evento cultural | Teatro/D4 | P2 |
| `MIS012` | Bilhete de trem | `1x1` | Transporte/registro de viagem | Estação D3/D4 | P1 |
| `MIS013` | Cartão de morador | `1x1` | Identidade e acesso social | Serviço público | P1 |
| `MIS014` | Convite para encontro | `1x1` | Agendamento de vida social | NPCs | P2 |
| `MIS015` | Caderneta do avô | `1x1` | Lore, loja e progresso | Herança/loja | P1 |
