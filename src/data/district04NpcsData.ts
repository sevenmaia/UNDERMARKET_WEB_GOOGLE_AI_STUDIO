// ============================================================================
// UNDERMARKET · DISTRITO 04 (CONVIVÊNCIA & MORADIAS) - LORE E DIÁLOGOS DE NPCS
// Moradores do setor residencial: famílias de comerciantes, veteranos e artistas
// ============================================================================

export interface District04NpcChoice {
  id: string;
  label: string;
  reply: string;
  moodDelta?: number;
  affinityDelta?: number;
  memoryNote?: string;
}

export interface District04NpcProfile {
  id: string;
  name: string;
  profession: string;
  archetype: string;
  role: 'sindica' | 'militar_reformado' | 'projecionista' | 'musico' | 'padeiro' | 'morador';
  x: number; // coordenada na rua D04 (mundo de largura 5200px)
  minX: number;
  maxX: number;
  speed: number;
  isStationary: boolean;
  coatColor: string;
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  skinColor: string;
  greeting: string;
  rumor: string;
  choices: District04NpcChoice[];
}

export const DISTRICT_04_NPCS: District04NpcProfile[] = [
  // 1. Dona Celeste - Síndica do Bloco Habitacional B-04
  {
    id: 'dona_celeste',
    name: 'Dona Celeste',
    profession: 'Síndica do Bloco B-04',
    archetype: 'Guardiã Condominial',
    role: 'sindica',
    x: 1120,
    minX: 1120,
    maxX: 1120,
    speed: 0,
    isStationary: true,
    coatColor: '#6B4226',
    shirtColor: '#D97706',
    pantsColor: '#374151',
    hairColor: '#E5E7EB',
    skinColor: '#D9A077',
    greeting:
      'Menino Carvalho! Olhe essas <kw>samambaias de luz negra</kw> na portaria... Seu avô que me ajudou a soldar a calha d’água há vinte anos. Como vão as coisas lá no <kw>Box 07</kw>?',
    rumor:
      'Dizem que o terceiro andar do Bloco C está gastando o dobro de energia hidropônica. Se o conselho do distrito descobrir, vão racionar a lâmpada do corredor todo.',
    choices: [
      {
        id: 'celeste_grandfather',
        label: 'A senhora ainda lembra do meu avô aqui no Bloco B?',
        reply:
          'Se lembro? O velho Carvalho era quem regulava os aquecedores a vapor no inverno do colapso! Toda vez que descia pro D03, voltava com uma caixinha de fósforos e uma risada grossa. Você tem o mesmo olhar atento dele.',
        moodDelta: 6,
        affinityDelta: 12,
        memoryNote: 'Conversou com Dona Celeste sobre os reparos que o avô Carvalho fazia na tubulação do Bloco B-04.',
      },
      {
        id: 'celeste_condo_rumors',
        label: 'Tem algum vizinho precisando de reparos em eletrodomésticos?',
        reply:
          'A professora Leda do 204 está com o filtro de ar zumbindo como uma colmeia. Falei pra ela não comprar motor do D02, que é tudo plástico descartável. Vou mandar ela procurar seu balcão.',
        moodDelta: 4,
        affinityDelta: 8,
        memoryNote: 'Dona Celeste indicou possíveis clientes do Bloco B com filtros e aquecedores travados.',
      },
      {
        id: 'celeste_plants',
        label: 'Essas mudas de estufa parecem bem cuidadas para o subsolo.',
        reply:
          'Água reciclada da calha com pó de carvão ativado! Aqui no D04 a gente tenta manter um pedacinho verde pra lembrar que o mundo não é só concreto e fuligem. Cuide bem da sua saúde também, garoto.',
        moodDelta: 5,
        affinityDelta: 10,
        memoryNote: 'Elogiou as plantas hidropônicas que Dona Celeste cultiva na entrada do condomínio.',
      },
    ],
  },

  // 2. Seu Geraldo - Padeiro da Padaria & Mercearia do Bairro
  {
    id: 'seu_geraldo',
    name: 'Seu Geraldo',
    profession: 'Padeiro do Distrito 04',
    archetype: 'Artesão de Pães & Café',
    role: 'padeiro',
    x: 1860,
    minX: 1840,
    maxX: 1880,
    speed: 0,
    isStationary: true,
    coatColor: '#92400E',
    shirtColor: '#F3F4F6',
    pantsColor: '#4B5563',
    hairColor: '#4B5563',
    skinColor: '#C98A65',
    greeting:
      'Cheiro bom de fornalha, né? Pão fresquinho de <kw>farinha de cogumelo hidropônico</kw> e uma xícara fumegante de <kw>chicória tostada</kw>. O que manda hoje, vizinho?',
    rumor:
      'A caravana de cereais secos de Lago Verde atrasou três dias. Se não chegar amanhã, o quilo da levedura vai dobrar no mercado clandestino.',
    choices: [
      {
        id: 'geraldo_bread_secret',
        label: 'Qual é o segredo desse pão macio sem trigo de verdade?',
        reply:
          'Fermentação lenta com caldo de cana subterrânea e levedura pura dos tanques do D05. O povo da superfície acha que a gente passa fome, mas com paciência e calor de forno a vapor, sai uma crosta dourada de primeira!',
        moodDelta: 5,
        affinityDelta: 9,
        memoryNote: 'Descobriu com Seu Geraldo a receita da farinha fúngica levedada dos padeiros do subsolo.',
      },
      {
        id: 'geraldo_oven_parts',
        label: 'O termostato do seu forno a vapor anda aguentando a pressão?',
        reply:
          'Olha... tá oscilando uns dez graus desde terça. Se tiver uma <kw>válvula de alívio de bronze</kw> ou mola térmica sobrando no Box 07, me avisa. Pago em pão quente e créditos limpos.',
        moodDelta: 6,
        affinityDelta: 14,
        memoryNote: 'Seu Geraldo pediu para avisar se encontrar válvulas de alívio de bronze para a fornalha da padaria.',
      },
      {
        id: 'geraldo_neighborhood_life',
        label: 'O movimento das famílias parece mais calmo aqui do que na poeira do D03.',
        reply:
          'O D04 é o pulmão doméstico da cidade. Aqui as crianças brincam nos pilotis e os aposentados tomam café sem medo de empurrão. Se cuidarmos da vizinhança, o subsolo fica suportável.',
        moodDelta: 4,
        affinityDelta: 7,
        memoryNote: 'Conversou sobre a tranquilidade residencial e a rotina matinal das famílias do D04.',
      },
    ],
  },

  // 3. Cap. Henrique - Militar Reformado da Antiga Guarda dos Túneis
  {
    id: 'cap_henrique',
    name: 'Cap. Henrique',
    profession: 'Veterano da Guarda Distrital',
    archetype: 'Estrategista Aposentado',
    role: 'militar_reformado',
    x: 2560,
    minX: 2360,
    maxX: 2780,
    speed: 24,
    isStationary: false,
    coatColor: '#1E293B',
    shirtColor: '#334155',
    pantsColor: '#0F172A',
    hairColor: '#94A3B8',
    skinColor: '#B97A57',
    greeting:
      'Passo firme, rapaz. Olhando o tabuleiro da praça enquanto as turbinas de exaustão dão trégua. O que te traz aos bancos da <kw>Praça de Convivência</kw>?',
    rumor:
      'Rondas da noite encontraram marcas de solda oxidada nos dutos de emergência do Setor 9. Tem gente da superfície descendo sem passar pelo crivo das docas.',
    choices: [
      {
        id: 'henrique_chess_strategy',
        label: 'O senhor ainda joga partidas com os outros veteranos aqui?',
        reply:
          'Todo meio de tarde. Xadrez ensina duas regras fundamentais: controle o centro do túnel e nunca sacrifique um peão que ainda pode carregar suprimento. Na guerra civil dos abrigos foi exatamente assim que sobrevivemos.',
        moodDelta: 4,
        affinityDelta: 9,
        memoryNote: 'Ouviu ensinamentos táticos e analogias de xadrez militar do Capitão Henrique.',
      },
      {
        id: 'henrique_surface_ghosts',
        label: 'São verdadeiros os rumores sobre os "Fantasmas" rondando a superfície?',
        reply:
          'Não são assombrações, garoto. São saqueadores com trajes de vedação térmica e rádios militares modificados. Se você mexer com peças de alta frequência na sua bancada, mantenha a blindagem de chumbo em dia.',
        moodDelta: 6,
        affinityDelta: 13,
        memoryNote: 'Capitão Henrique alertou sobre os batedores térmicos da superfície e recomendou blindar rádios.',
      },
      {
        id: 'henrique_curfew_orders',
        label: 'A segurança do D04 anda mais rígida que a do centro comercial?',
        reply:
          'Aqui dormem os engenheiros das bombas e os mestres de obras. Se o D04 entrar em pânico, o oxigênio para em Nova Liberdade toda. Por isso mantenho meus olhos abertos mesmo reformado.',
        moodDelta: 5,
        affinityDelta: 8,
        memoryNote: 'Debateu sobre o valor estratégico do Distrito 04 para o bombeamento de ar e água da colônia.',
      },
    ],
  },

  // 4. Clara - Projecionista do Cinema Subterrâneo & Teatro Antigo
  {
    id: 'clara_projecionista',
    name: 'Clara',
    profession: 'Projecionista de Película',
    archetype: 'Guardiã da Memória Visual',
    role: 'projecionista',
    x: 3420,
    minX: 3380,
    maxX: 3460,
    speed: 0,
    isStationary: true,
    coatColor: '#4C1D95',
    shirtColor: '#A855F7',
    pantsColor: '#1F2937',
    hairColor: '#18181B',
    skinColor: '#E5B895',
    greeting:
      'Sente o cheiro de acetato e óleo mineral? Hoje à noite vou rodar uma comédia pré-colapso restaurada no <kw>Cinema Subterrâneo</kw>. A luz do arco de carvão é pura mágica.',
    rumor:
      'Achei três latas lacradas de 16mm nos escombros do arquivo norte. Se o celuloide não tiver virado vinagre, vai ter sessão inédita semana que vem.',
    choices: [
      {
        id: 'clara_projector_lamps',
        label: 'Como você mantém essa lâmpada de arco funcionando sem peças novas?',
        reply:
          'Com eletrodos de grafite reciclados de baterias velhas e lentes polidas na lixa d’água! Mas preciso sempre de <kw>lentes biconvexas</kw> e resistores de porcelana do D03. Se garimpar algo assim no seu box, corre aqui!',
        moodDelta: 6,
        affinityDelta: 14,
        memoryNote: 'Clara pediu para avisar se encontrar lentes biconvexas ou suportes de grafite para o projetor antigo.',
      },
      {
        id: 'clara_cinema_heritage',
        label: 'As pessoas ainda se importam em ver filmes de cem anos atrás?',
        reply:
          'Mais do que nunca! Quando a sala escurece e a tela de pano reflete o oceano ou uma floresta verde sob o céu azul, todo mundo esquece que estamos a sessenta metros embaixo da pedra. O cinema alimenta a alma.',
        moodDelta: 7,
        affinityDelta: 12,
        memoryNote: 'Conversou com Clara sobre o impacto emocional dos filmes de céu aberto nos moradores do subsolo.',
      },
      {
        id: 'clara_theatre_schedule',
        label: 'Qual é o filme programado para a matinê de amanhã?',
        reply:
          'Um clássico musical de 1952. O Mateus até ensaiou uma introdução no violão acústico pra tocar antes da fita rodar. Venha assistir, garanto que vai sair com outro ânimo pro balcão!',
        moodDelta: 5,
        affinityDelta: 8,
        memoryNote: 'Foi convidado por Clara para a matinê musical pré-sessão no Cinema Subterrâneo.',
      },
    ],
  },

  // 5. Mateus - Músico Acústico do Teatro da Baixa & Bar Familiar
  {
    id: 'mateus_musico',
    name: 'Mateus',
    profession: 'Violonista do Teatro da Baixa',
    archetype: 'Trovador Subterrâneo',
    role: 'musico',
    x: 3980,
    minX: 3820,
    maxX: 4180,
    speed: 26,
    isStationary: false,
    coatColor: '#164E63',
    shirtColor: '#06B6D4',
    pantsColor: '#1E293B',
    hairColor: '#78350F',
    skinColor: '#D9A077',
    greeting:
      'Opa! Escutou essa harmonia ressoando nos condutos de ar? O eco do <kw>corredor dos arcos</kw> dá uma reverberação natural que nenhum pedal eletrônico consegue imitar.',
    rumor:
      'O Bar Familiar vai receber uma caixa de licor de pera fermentada vinda de uma estufa secreta do D07. Quem chegar cedo consegue provar uma dose.',
    choices: [
      {
        id: 'mateus_acoustic_strings',
        label: 'Onde você consegue encordoamento com a umidade alta dos túneis?',
        reply:
          'Fios de cobre estirados para as três cordas graves e linha de náilon trançada pras agudas. Oxida rápido, mas se passar cera de abelha sintética dura mais uns dois meses de seresta.',
        moodDelta: 5,
        affinityDelta: 10,
        memoryNote: 'Mateus explicou como fabrica cordas de violão artesanais com fios de cobre e náilon reciclado.',
      },
      {
        id: 'mateus_cultural_nights',
        label: 'Como são as noites culturais aqui perto do bar familiar?',
        reply:
          'Sem brigas nem copos quebrados! A rapaziada dos laboratórios senta com os mecânicos e canta modas antigas até o toque de silêncio das dez. É o único momento do dia em que esquecemos as cotas de água.',
        moodDelta: 6,
        affinityDelta: 11,
        memoryNote: 'Conversou com Mateus sobre as noites de sarau e união comunitária em volta do Bar Familiar.',
      },
      {
        id: 'mateus_shop_tunes',
        label: 'Se passar pelo Box 07 no D03, traga o violão pra alegrar a oficina!',
        reply:
          'Fechado! Se você tiver uma solda boa pra consertar a cravelha de metal do meu violão reserva, toco duas canções na porta da sua vitrine pra atrair cliente curioso.',
        moodDelta: 7,
        affinityDelta: 15,
        memoryNote: 'Combinou com Mateus de revisar uma cravelha de violão em troca de música ao vivo na entrada da loja.',
      },
    ],
  },
];
