import { DISTRICT_04_NPCS } from '../data/district04NpcsData';
import { CATALOG_SPRITE_DEFS } from '../data/itemSprites';
import type { ClientEncounter } from '../data/types';
import {
  deriveProfileFromClient,
  deriveProfileFromPlayerAppearance,
  type UnifiedCharacterProfile,
} from '../engine/unifiedCharacter';

export type LibraryTabId = 'npcs' | 'objetos' | 'rua' | 'fachadas' | 'ambientes';
export type LibraryPageId =
  | 'code-design-system'
  | 'code-fachadas'
  | 'code-interiores'
  | 'code-fundos-cenarios'
  | 'code-animacoes'
  | 'code-sprites'
  | 'code-veiculos-armas'
  | 'code-npcs'
  | 'studio-interior-lab'
  | 'studio-bar-abrigo'
  | 'studio-teatro-baixa'
  | 'studio-multinivel-lab'
  | 'studio-scene-builder'
  | 'npc-playground'
  | 'npc-combate'
  | 'npc-catalogo'
  | 'cen-salas-modulares'
  | 'cen-distritos-multinivel'
  | 'cen-inspiracao'
  | 'cen-inspiracao-fachadas'
  | 'cen-inspiracao-interiores'
  | 'obj-radios'
  | 'obj-eletronicos'
  | 'obj-ferramentas'
  | 'obj-reliquias'
  | 'obj-componentes'
  | 'mundo-rua'
  | 'mundo-fachadas-d03'
  | 'mundo-casas-d04'
  | 'mundo-servicos-d04'
  | 'cen-box07-estrutura'
  | 'cen-box07-mesa'
  | 'cen-mercados-fundos'
  | 'cen-mercados-retratos'
  | 'cen-referencias';
export type GalleryBgMode = 'dark' | 'checker' | 'subsolo';
export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export type CharacterGroupId = 'protagonista' | 'clientes' | 'd03' | 'd04' | 'cenas';

export interface LibraryCharacterPreset {
  id: string;
  group: CharacterGroupId;
  name: string;
  roleLabel: string;
  origin: string;
  note?: string;
  profile: UnifiedCharacterProfile;
}

export interface GalleryVariant {
  label: string;
  src: string;
}

export interface GalleryAssetEntry {
  id: string;
  name: string;
  shortLabel?: string;
  subgroup: string;
  badge?: string;
  src: string;
  previewHeightPx?: number;
  tags?: string[];
  variants?: GalleryVariant[];
}

export const CHARACTER_GROUPS: { id: CharacterGroupId; label: string }[] = [
  { id: 'protagonista', label: 'Protagonista (Davi Carvalho)' },
  { id: 'clientes', label: 'Clientes do Box 07' },
  { id: 'd03', label: 'Moradores & Rua (D03)' },
  { id: 'd04', label: 'Vizinhança (D04)' },
  { id: 'cenas', label: 'Trem, Elevador & Arena' },
];

function makeClientMock(
  id: string,
  name: string,
  archetype: string,
  coatColor: string,
  skinColor: string,
  goggles = false,
): ClientEncounter {
  return {
    id,
    name,
    archetype,
    coatColor,
    skinColor,
    goggles,
    patience: 3,
    trust: 2,
    mood: 72,
    negotiationAttempts: 0,
    maxNegotiationAttempts: 3,
    urgency: 'Média',
    prefersOriginal: false,
    mode: 'buy_from_vitrine',
    items: [],
    selectedItemId: '',
    dialogue: '',
    reasonNote: '',
    relId: id,
  };
}

function mapD04NpcProfile(npc: (typeof DISTRICT_04_NPCS)[number]): UnifiedCharacterProfile {
  if (npc.role === 'sindica') {
    return {
      id: npc.id,
      skinColor: npc.skinColor,
      coatColor: npc.coatColor,
      shirtColor: npc.shirtColor,
      pantsColor: npc.pantsColor,
      hairColor: npc.hairColor,
      hairStyle: 'bun',
      glasses: true,
    };
  }
  if (npc.role === 'padeiro') {
    return {
      id: npc.id,
      skinColor: npc.skinColor,
      coatColor: npc.coatColor,
      shirtColor: npc.shirtColor,
      pantsColor: npc.pantsColor,
      hairColor: npc.hairColor,
      hatStyle: 'baker',
      apronColor: '#E2E8F0',
      beard: 'mustache',
    };
  }
  if (npc.role === 'militar_reformado') {
    return {
      id: npc.id,
      skinColor: npc.skinColor,
      coatColor: npc.coatColor,
      shirtColor: npc.shirtColor,
      pantsColor: npc.pantsColor,
      hairColor: npc.hairColor,
      hatStyle: 'guard',
      hatColor: '#1E293B',
      accentColor: '#F59E0B',
      beard: 'mustache',
    };
  }
  if (npc.role === 'projecionista') {
    return {
      id: npc.id,
      skinColor: npc.skinColor,
      coatColor: npc.coatColor,
      shirtColor: npc.shirtColor,
      pantsColor: npc.pantsColor,
      hairColor: npc.hairColor,
      hairStyle: 'long',
      glasses: true,
    };
  }
  if (npc.role === 'musico') {
    return {
      id: npc.id,
      skinColor: npc.skinColor,
      coatColor: npc.coatColor,
      shirtColor: npc.shirtColor,
      pantsColor: npc.pantsColor,
      hairColor: npc.hairColor,
      hairStyle: 'quiff',
      scarfColor: '#F59E0B',
      hasSatchel: true,
    };
  }
  return {
    id: npc.id,
    skinColor: npc.skinColor,
    coatColor: npc.coatColor,
    shirtColor: npc.shirtColor,
    pantsColor: npc.pantsColor,
    hairColor: npc.hairColor,
    hairStyle: 'short',
  };
}

export const LIBRARY_CHARACTERS: LibraryCharacterPreset[] = [
  // PROTAGONISTA
  {
    id: 'hero_padrao',
    group: 'protagonista',
    name: 'Davi Carvalho (Padrão)',
    roleLabel: 'Jovem Herdeiro · Proprietário do Box 07',
    origin: 'Caixa Padrão · D03 / D04',
    note: 'Visual canônico principal usado no Menu, D03, D04, Trem e Elevador.',
    profile: {
      ...deriveProfileFromPlayerAppearance({
        skinTone: 'quente',
        hairStyle: 'topete',
        hairColor: 'castanho',
        faceShape: 'quadrado',
        bodyBuild: 'medio',
        height: 'padrao',
        jacketColor: 'oliva',
        accessory: 'nenhum',
      }),
      goggles: true,
    },
  },
  {
    id: 'hero_ferrugem',
    group: 'protagonista',
    name: 'Davi (Jaqueta Ferrugem + Bandana)',
    roleLabel: 'Variação Customizável do Jogador',
    origin: 'Personalização de Personagem',
    profile: deriveProfileFromPlayerAppearance({
      skinTone: 'castanho',
      hairStyle: 'crespo',
      hairColor: 'preto',
      faceShape: 'quadrado',
      bodyBuild: 'medio',
      height: 'padrao',
      jacketColor: 'ferrugem',
      accessory: 'bandana',
    }),
  },
  {
    id: 'hero_petroleo',
    group: 'protagonista',
    name: 'Davi (Azul Petróleo + Óculos)',
    roleLabel: 'Variação Customizável do Jogador',
    origin: 'Personalização de Personagem',
    profile: deriveProfileFromPlayerAppearance({
      skinTone: 'claro',
      hairStyle: 'tranças',
      hairColor: 'ruivo',
      faceShape: 'quadrado',
      bodyBuild: 'medio',
      height: 'padrao',
      jacketColor: 'azul_petroleo',
      accessory: 'oculos',
    }),
  },

  // CLIENTES DO BOX 07 (mesma função deriveProfileFromClient do balcão e entrada)
  {
    id: 'client_beto',
    group: 'clientes',
    name: 'Beto',
    roleLabel: 'Técnico de Linha',
    origin: 'Cliente do Box 07',
    profile: deriveProfileFromClient(
      makeClientMock('beto_linha', 'Beto', 'Técnico de Linha', '#2d3f4a', '#d99e77', true),
    ),
  },
  {
    id: 'client_lucia',
    group: 'clientes',
    name: 'Lúcia',
    roleLabel: 'Coletora de Superfície',
    origin: 'Cliente do Box 07',
    profile: deriveProfileFromClient(
      makeClientMock('lucia_sup', 'Lúcia', 'Coletora de Superfície', '#5c3c28', '#c98b63', true),
    ),
  },
  {
    id: 'client_valter',
    group: 'clientes',
    name: 'Seu Valter',
    roleLabel: 'Arquivista de Túnel',
    origin: 'Cliente do Box 07',
    profile: deriveProfileFromClient(
      makeClientMock('seu_valter', 'Seu Valter', 'Arquivista de Túnel', '#3a3447', '#e3b28e', false),
    ),
  },
  {
    id: 'client_nadia',
    group: 'clientes',
    name: 'Nadia',
    roleLabel: 'Mensageira',
    origin: 'Cliente do Box 07',
    profile: deriveProfileFromClient(
      makeClientMock('nadia_mensageira', 'Nadia', 'Mensageira', '#4a2e33', '#9c6848', false),
    ),
  },
  {
    id: 'client_marcos',
    group: 'clientes',
    name: 'Marcos',
    roleLabel: 'Coletor de Sucata',
    origin: 'Cliente do Box 07',
    profile: deriveProfileFromClient(
      makeClientMock('marcus_coletor', 'Marcos', 'Coletor de Sucata', '#3f4936', '#c78c62', true),
    ),
  },
  {
    id: 'client_julia',
    group: 'clientes',
    name: 'Júlia',
    roleLabel: 'Frequentadora do Bar',
    origin: 'Cliente do Box 07',
    profile: deriveProfileFromClient(
      makeClientMock('julia_bar', 'Júlia', 'Frequentadora do Bar', '#6a3b5a', '#e0a98b', false),
    ),
  },
  {
    id: 'client_lisa',
    group: 'clientes',
    name: 'Lisa Muller',
    roleLabel: 'Moradora do Distrito 03',
    origin: 'Cliente do Box 07',
    profile: deriveProfileFromClient(
      makeClientMock('lisa_muller', 'Lisa Muller', 'Moradora do Distrito 03', '#3d4d42', '#e8be9e', false),
    ),
  },
  {
    id: 'client_maria',
    group: 'clientes',
    name: 'Maria',
    roleLabel: 'Comerciante do Bar',
    origin: 'Cliente do Box 07',
    profile: deriveProfileFromClient(
      makeClientMock('maria_bar', 'Maria', 'Comerciante do Bar', '#583a2d', '#deb887', true),
    ),
  },

  // RUA D03 (engine.js STREET_NPC_PROFILES)
  {
    id: 'd03_braga',
    group: 'd03',
    name: 'Sgt. Braga',
    roleLabel: 'Guarda Sentinela da Praça',
    origin: 'Distrito 03 · Posto Central',
    profile: {
      id: 'guarda_distrito',
      skinColor: '#c98a65',
      coatColor: '#1e293b',
      pantsColor: '#0f172a',
      hatStyle: 'guard',
      hatColor: '#1e293b',
      accentColor: '#f59e0b',
      beard: 'mustache',
    },
  },
  {
    id: 'd03_tiao',
    group: 'd03',
    name: 'Tião da Sucata',
    roleLabel: 'Catador / Informante de Beco',
    origin: 'Distrito 03 · Dutos de Vapor',
    profile: {
      id: 'mendigo_subsolo',
      skinColor: '#8c583a',
      coatColor: '#453224',
      hairStyle: 'curly',
      hairColor: '#4b5563',
      hatStyle: 'beanie',
      hatColor: '#57534e',
      beard: 'beard',
    },
  },
  {
    id: 'd03_marlene',
    group: 'd03',
    name: 'Dona Marlene',
    roleLabel: 'Vendedora de Ensopado de Peixe',
    origin: 'Distrito 03 · Barracas da Praça',
    profile: {
      id: 'vendedora_comida',
      skinColor: '#e5b895',
      coatColor: '#991b1b',
      hairStyle: 'bun',
      hairColor: '#57534e',
      apronColor: '#f1f5f9',
      scarfColor: '#f59e0b',
    },
  },
  {
    id: 'd03_joao',
    group: 'd03',
    name: 'João do Lixão',
    roleLabel: 'Catador de Resíduos & Relés',
    origin: 'Distrito 03 · Acesso ao Lixão',
    profile: {
      id: 'joao_lixao',
      skinColor: '#8c583a',
      coatColor: '#365314',
      hairStyle: 'short',
      hairColor: '#1c1917',
      goggles: true,
      respirator: true,
      hasBackpack: true,
    },
  },
  {
    id: 'd03_lisa',
    group: 'd03',
    name: 'Lisa Muller (Rua D03)',
    roleLabel: 'Moradora em Trânsito',
    origin: 'Distrito 03 · Calçada Leste',
    profile: {
      id: 'lisa_muller_d03',
      skinColor: '#d9a077',
      coatColor: '#475569',
      hairStyle: 'long',
      hairColor: '#5b3a29',
      hasSatchel: true,
    },
  },
  {
    id: 'd03_marcus',
    group: 'd03',
    name: 'Marcus (Rua D03)',
    roleLabel: 'Coletor Patrulheiro',
    origin: 'Distrito 03 · Ferro-Velho',
    profile: {
      id: 'marcus_coletor_d03',
      skinColor: '#b97a57',
      coatColor: '#78350f',
      hairStyle: 'short',
      hairColor: '#291a12',
      goggles: true,
      hasBackpack: true,
    },
  },

  // DISTRITO 04 (dinâmico de district04NpcsData.ts)
  ...DISTRICT_04_NPCS.map((npc) => ({
    id: `d04_${npc.id}`,
    group: 'd04' as const,
    name: npc.name,
    roleLabel: npc.profession,
    origin: `Distrito 04 · ${npc.archetype}`,
    profile: mapD04NpcProfile(npc),
  })),

  // CENAS FIXAS (Trem, Elevador, Arena)
  {
    id: 'cena_arnaldo',
    group: 'cenas',
    name: 'Seu Arnaldo',
    roleLabel: 'Ascensorista Veterano · Poço Central',
    origin: 'Cena do Elevador (D1–D7)',
    profile: {
      id: 'ascensorista_arnaldo',
      skinColor: '#d9a077',
      coatColor: '#253142',
      shirtColor: '#cbd5e1',
      pantsColor: '#181e29',
      hairColor: '#94a3b8',
      hatStyle: 'operator',
      hatColor: '#253142',
      accentColor: '#E29A3C',
    },
  },
  {
    id: 'cena_helena',
    group: 'cenas',
    name: 'Cabo Helena',
    roleLabel: 'Patrulha de Controle Distrital',
    origin: 'Cena do Elevador (D2 / D3 / D5)',
    profile: {
      id: 'guarda_helena',
      skinColor: '#c9926b',
      coatColor: '#1e334a',
      pantsColor: '#131d2b',
      hairColor: '#271c19',
      hairStyle: 'bun',
      hatStyle: 'guard',
      hatColor: '#1e293b',
      accentColor: '#E29A3C',
    },
  },
  {
    id: 'cena_tais_trem',
    group: 'cenas',
    name: 'Taís (Metrô)',
    roleLabel: 'Operadora da Intranet & Estudante',
    origin: 'Trem Linha 01 · Vagão 02',
    profile: {
      id: 'tais_estudante',
      skinColor: '#e5a985',
      coatColor: '#241e2e',
      pantsColor: '#2d2338',
      hairColor: '#be123c',
      hairStyle: 'long',
      headphones: true,
      accentColor: '#50C8C2',
    },
  },
  {
    id: 'cena_otavio_trem',
    group: 'cenas',
    name: 'Otávio (Metrô)',
    roleLabel: 'Técnico de Infraestrutura Hidráulica',
    origin: 'Trem Linha 01 · Vagão 02',
    profile: {
      id: 'otavio_tecnico',
      skinColor: '#d9a077',
      coatColor: '#253244',
      pantsColor: '#6e6259',
      hairColor: '#241a16',
      hatStyle: 'beanie',
      hatColor: '#cbd5e1',
      beard: 'beard',
    },
  },
  {
    id: 'arena_arbitro',
    group: 'cenas',
    name: 'Árbitro do Ringue',
    roleLabel: 'Juiz Oficial do Clube Undermarket',
    origin: 'Arena de Boxe · Setor N-3',
    profile: {
      id: 'arena_referee',
      skinColor: '#D9A57B',
      coatColor: '#9AA4B2',
      pantsColor: '#1E222D',
      hairColor: '#271C19',
      hairStyle: 'short',
      beard: 'mustache',
      accentColor: '#141013',
    },
  },
  {
    id: 'arena_trovao',
    group: 'cenas',
    name: 'Jonas "Trovão" Lima',
    roleLabel: 'Lutador Canto Vermelho',
    origin: 'Arena de Boxe · Ranking #6',
    profile: {
      id: 'boxer_trovao',
      skinColor: '#e0a26e',
      coatColor: '#D97706',
      topColor: null,
      trunksColor: '#D97706',
      gloveColor: '#DC2626',
      accentColor: '#FEF3C7',
      hairColor: '#3a2116',
      hairStyle: 'quiff',
    },
  },
  {
    id: 'arena_valquiria',
    group: 'cenas',
    name: 'Kátia "Valquíria" Rocha',
    roleLabel: 'Lutadora Canto Azul',
    origin: 'Arena de Boxe · Ranking #4',
    profile: {
      id: 'boxer_valquiria',
      skinColor: '#a8673f',
      coatColor: '#272333',
      topColor: '#272333',
      trunksColor: '#b91c1c',
      gloveColor: '#2563EB',
      accentColor: '#ffffff',
      hairColor: '#1c1917',
      hairStyle: 'bun',
    },
  },
];

function formatTierLabel(path: string, idx: number, total: number): string {
  if (total <= 1) return 'Sprite Único';
  if (path.includes('_nv0')) return 'Nv.0 Sucata / Quebrado';
  if (path.includes('_nv1')) return 'Nv.1 Desgastado';
  if (path.includes('_nv2')) return 'Nv.2 Bom / Revisado';
  if (path.includes('_nv3')) return 'Nv.3 Obra-Prima / Novo';
  return `Variação ${idx + 1}`;
}

export const LIBRARY_OBJECTS: GalleryAssetEntry[] = [
  ...Object.values(CATALOG_SPRITE_DEFS).map((def) => ({
    id: def.catalogId,
    name: `${def.catalogId} · ${def.name}`,
    subgroup: def.category,
    badge: `Slot ${def.slot}`,
    src: def.tierSprites[def.tierSprites.length - 1] ?? def.tierSprites[0],
    tags: [def.catalogId, def.slot, def.category],
    variants: def.tierSprites.map((src, idx) => ({
      label: formatTierLabel(src, idx, def.tierSprites.length),
      src,
    })),
  })),
  {
    id: 'OBJ_MONUMENTO',
    name: 'Monumento dos Trabalhadores (Referência)',
    subgroup: 'Marco Urbano',
    badge: 'Praça Central D03',
    src: '/sprites/objetos/monumento_trabalhadores.png',
    tags: ['monumento', 'd03', 'estátua'],
  },
];

export const LIBRARY_STREET_PROPS: GalleryAssetEntry[] = [
  {
    id: 'rua_monumento_ref',
    name: 'Monumento dos Trabalhadores (Referência de Estilo)',
    shortLabel: 'Monumento (Ref)',
    subgroup: 'Referência de Escala',
    badge: 'Estilo Base',
    src: '/sprites/objetos/monumento_trabalhadores.png',
    previewHeightPx: 148,
  },
  {
    id: 'rua_fonte_praca',
    name: 'Fonte da Praça Subterrânea',
    shortLabel: 'fonte_praca',
    subgroup: 'Praça & Água',
    badge: 'Decoração D03',
    src: '/sprites/rua/fonte_praca.png',
    previewHeightPx: 108,
  },
  {
    id: 'rua_poste_praca',
    name: 'Poste Industrial Duplo',
    shortLabel: 'poste_praca',
    subgroup: 'Iluminação',
    badge: 'Decoração D03',
    src: '/sprites/rua/poste_praca.png',
    previewHeightPx: 132,
  },
  {
    id: 'rua_banco_praca',
    name: 'Banco da Praça (Madeira & Ferro)',
    shortLabel: 'banco_praca',
    subgroup: 'Mobiliário Urbano',
    badge: 'Decoração D03',
    src: '/sprites/rua/banco_praca.png',
    previewHeightPx: 54,
  },
  {
    id: 'rua_mesa_cadeiras_cafe',
    name: 'Mesa e Cadeiras de Café',
    shortLabel: 'mesa_cafe',
    subgroup: 'Mobiliário Urbano',
    badge: 'Decoração D03',
    src: '/sprites/rua/mesa_cadeiras_cafe.png',
    previewHeightPx: 58,
  },
  {
    id: 'rua_canteiro_folhas',
    name: 'Canteiro Hidropônico de Pedra',
    shortLabel: 'canteiro',
    subgroup: 'Vegetação Subsolo',
    badge: 'Decoração D03',
    src: '/sprites/rua/canteiro_folhas.png',
    previewHeightPx: 52,
  },
  {
    id: 'rua_vaso_calcada',
    name: 'Vaso de Calçada Rebitado',
    shortLabel: 'vaso_calcada',
    subgroup: 'Vegetação Subsolo',
    badge: 'Decoração D03',
    src: '/sprites/rua/vaso_calcada.png',
    previewHeightPx: 44,
  },
  {
    id: 'rua_floreira_suspensa',
    name: 'Floreira Hidropônica Suspensa',
    shortLabel: 'floreira_susp',
    subgroup: 'Vegetação Subsolo',
    badge: 'Decoração D03',
    src: '/sprites/rua/floreira_suspensa.png',
    previewHeightPx: 56,
  },
  {
    id: 'rua_trepadeira_parede',
    name: 'Trepadeira e Musgo de Parede',
    shortLabel: 'trepadeira',
    subgroup: 'Vegetação Subsolo',
    badge: 'Decoração D03',
    src: '/sprites/rua/trepadeira_parede.png',
    previewHeightPx: 72,
  },
  {
    id: 'rua_caixote_madeira',
    name: 'Caixote de Carga Reforçado',
    shortLabel: 'caixote',
    subgroup: 'Carga & Logística',
    badge: 'Decoração D03',
    src: '/sprites/rua/caixote_madeira.png',
    previewHeightPx: 48,
  },
  {
    id: 'rua_tambor_industrial',
    name: 'Tambor Industrial Ardósia',
    shortLabel: 'tambor',
    subgroup: 'Carga & Logística',
    badge: 'Decoração D03',
    src: '/sprites/rua/tambor_industrial.png',
    previewHeightPx: 54,
  },
];

export const LIBRARY_FACADES: GalleryAssetEntry[] = [
  // DISTRITO 03 — FACHADAS
  { id: 'fac_d03_loja', name: 'Sua Loja · Box 07', subgroup: 'Fachadas D03 (Comércio)', badge: 'D03', src: '/sprites/fachadas/sua_loja.png' },
  { id: 'fac_d03_servico', name: 'Serviço Público & Cofre', subgroup: 'Fachadas D03 (Comércio)', badge: 'D03', src: '/sprites/fachadas/servico_publico.png' },
  { id: 'fac_d03_ferro_velho', name: 'Ferro-Velho D03', subgroup: 'Fachadas D03 (Comércio)', badge: 'D03', src: '/sprites/fachadas/ferro_velho.png' },
  { id: 'fac_d03_oficina', name: 'Oficina de Ferramentas', subgroup: 'Fachadas D03 (Comércio)', badge: 'D03', src: '/sprites/fachadas/oficina.png' },

  // DISTRITO 04 — PRÉDIOS, CASAS & PONTOS
  { id: 'fac_d04_bloco_carvalho', name: 'Bloco B-04 · Apto 12 (Casa do Herói)', subgroup: 'Fachadas D04 (Moradias & Bairro)', badge: 'D04 · Casa', src: '/sprites/d04/bloco_carvalho.png' },
  { id: 'fac_d04_casa_turquesa', name: 'Casa Térrea Turquesa', subgroup: 'Fachadas D04 (Moradias & Bairro)', badge: 'D04 · Casa', src: '/sprites/d04/casa_terrea_turquesa.png' },
  { id: 'fac_d04_sobrado_vila', name: 'Sobrado Vila A', subgroup: 'Fachadas D04 (Moradias & Bairro)', badge: 'D04 · Casa', src: '/sprites/d04/sobrado_vila_a.png' },
  { id: 'fac_d04_sobrado_tijolo', name: 'Sobrado Tijolo 3 Andares', subgroup: 'Fachadas D04 (Moradias & Bairro)', badge: 'D04 · 3F', src: '/sprites/d04/sobrado_tijolo_3andar.png' },
  { id: 'fac_d04_bloco_operario', name: 'Bloco Operário 4 Andares', subgroup: 'Fachadas D04 (Moradias & Bairro)', badge: 'D04 · 4F', src: '/sprites/d04/bloco_operario_4andar.png' },
  { id: 'fac_d04_predio_azulejo', name: 'Prédio 4 Andares Azulejo', subgroup: 'Fachadas D04 (Moradias & Bairro)', badge: 'D04 · 4F', src: '/sprites/d04/predio_4andar_azulejo.png' },
  { id: 'fac_d04_cond_medio', name: 'Condomínio Médio 4 Andares', subgroup: 'Fachadas D04 (Moradias & Bairro)', badge: 'D04 · 4F', src: '/sprites/d04/condominio_medio_4andar.png' },
  { id: 'fac_d04_predio_estreito', name: 'Prédio Estreito 5 Andares', subgroup: 'Fachadas D04 (Moradias & Bairro)', badge: 'D04 · 5F', src: '/sprites/d04/predio_estreito_5andar.png' },
  { id: 'fac_d04_cond_grande', name: 'Condomínio Grande 5 Andares', subgroup: 'Fachadas D04 (Moradias & Bairro)', badge: 'D04 · 5F', src: '/sprites/d04/condominio_grande_5andar.png' },
  { id: 'fac_d04_padaria', name: 'Padaria & Café do Bloco', subgroup: 'Fachadas D04 (Serviços & Lazer)', badge: 'D04 · Serviço', src: '/sprites/d04/padaria_bairro.png' },
  { id: 'fac_d04_mercearia', name: 'Mercearia Amarela do Bairro', subgroup: 'Fachadas D04 (Serviços & Lazer)', badge: 'D04 · Serviço', src: '/sprites/d04/mercearia_amarela.png' },
  { id: 'fac_d04_bar_familiar', name: 'Bar Familiar da Praça', subgroup: 'Fachadas D04 (Serviços & Lazer)', badge: 'D04 · Serviço', src: '/sprites/d04/bar_familiar_d04.png' },
  { id: 'fac_d04_consultorio', name: 'Consultório Público D04', subgroup: 'Fachadas D04 (Serviços & Lazer)', badge: 'D04 · Serviço', src: '/sprites/d04/consultorio_d04.png' },
  { id: 'fac_d04_cinema', name: 'Cine & Teatro da Baixa', subgroup: 'Fachadas D04 (Serviços & Lazer)', badge: 'D04 · Serviço', src: '/sprites/d04/cinema_teatro_d04.png' },
  { id: 'fac_d04_estacao', name: 'Estação Metrô D04', subgroup: 'Fachadas D04 (Transporte)', badge: 'D04 · Metrô', src: '/sprites/d04/estacao_trem_d04.png' },
  { id: 'fac_d04_elevador', name: 'Elevador Residencial D04', subgroup: 'Fachadas D04 (Transporte)', badge: 'D04 · Elevador', src: '/sprites/d04/elevador_d04.png' },

  // FUNDOS PARALLAX D04
  { id: 'bg_d04_v1', name: 'Fundo Parallax D04 (v1)', subgroup: 'Fundos Subterrâneos D04', badge: 'Parallax', src: '/sprites/d04/bg_d04_parallax.jpg' },
  { id: 'bg_d04_v2', name: 'Fundo Parallax D04 (v2)', subgroup: 'Fundos Subterrâneos D04', badge: 'Parallax', src: '/sprites/d04/bg_d04_parallax_v2.jpg' },
];

export const LIBRARY_ENV_ASSETS: GalleryAssetEntry[] = [
  // MERCADOS (FUNDOS & RETRATOS)
  { id: 'mkt_bg_bar', name: 'Mercado · Fundo do Bar', subgroup: 'Mercados D03 (Fundos)', badge: 'Fundo', src: '/sprites/mercados/mercado_bar.jpg' },
  { id: 'mkt_bg_barracas', name: 'Mercado · Fundo das Barracas', subgroup: 'Mercados D03 (Fundos)', badge: 'Fundo', src: '/sprites/mercados/mercado_barracas.jpg' },
  { id: 'mkt_bg_doca', name: 'Mercado · Fundo da Doca', subgroup: 'Mercados D03 (Fundos)', badge: 'Fundo', src: '/sprites/mercados/mercado_doca.jpg' },
  { id: 'mkt_bg_ferro', name: 'Mercado · Fundo Ferro-Velho', subgroup: 'Mercados D03 (Fundos)', badge: 'Fundo', src: '/sprites/mercados/mercado_ferro_velho.jpg' },
  { id: 'mkt_bg_oficina', name: 'Mercado · Fundo Oficina', subgroup: 'Mercados D03 (Fundos)', badge: 'Fundo', src: '/sprites/mercados/mercado_oficina.jpg' },
  { id: 'mkt_pt_bar', name: 'Retrato Atendente · Bar', subgroup: 'Mercados D03 (Retratos)', badge: 'Retrato', src: '/sprites/mercados/portrait_bar.jpg' },
  { id: 'mkt_pt_barracas', name: 'Retrato Atendente · Barracas', subgroup: 'Mercados D03 (Retratos)', badge: 'Retrato', src: '/sprites/mercados/portrait_barracas.jpg' },
  { id: 'mkt_pt_doca', name: 'Retrato Atendente · Doca', subgroup: 'Mercados D03 (Retratos)', badge: 'Retrato', src: '/sprites/mercados/portrait_doca.jpg' },
  { id: 'mkt_pt_ferro', name: 'Retrato Atendente · Ferro-Velho', subgroup: 'Mercados D03 (Retratos)', badge: 'Retrato', src: '/sprites/mercados/portrait_ferro_velho.jpg' },
  { id: 'mkt_pt_oficina', name: 'Retrato Atendente · Oficina', subgroup: 'Mercados D03 (Retratos)', badge: 'Retrato', src: '/sprites/mercados/portrait_oficina.jpg' },

  // BOX 07 — ESTRUTURA INTERNA
  { id: 'box_parede', name: 'Box 07 · Parede Fundo', subgroup: 'Box 07 (Estrutura)', badge: 'Cenário', src: '/sprites/box07/parede.webp' },
  { id: 'box_porta', name: 'Box 07 · Porta Entrada', subgroup: 'Box 07 (Estrutura)', badge: 'Interativo', src: '/sprites/box07/porta.png' },
  { id: 'box_armario', name: 'Box 07 · Armário & Vitrine', subgroup: 'Box 07 (Estrutura)', badge: 'Interativo', src: '/sprites/box07/armario.png' },
  { id: 'box_bancada', name: 'Box 07 · Bancada Ferramentas', subgroup: 'Box 07 (Estrutura)', badge: 'Interativo', src: '/sprites/box07/bancada.png' },
  { id: 'box_tampo', name: 'Box 07 · Tampo Principal', subgroup: 'Box 07 (Estrutura)', badge: 'Cenário', src: '/sprites/box07/tampo.webp' },
  { id: 'box_familia', name: 'Box 07 · Quadro Família', subgroup: 'Box 07 (Estrutura)', badge: 'Interativo', src: '/sprites/box07/familia.png' },

  // BOX 07 — MESA & FERRAMENTAS
  { id: 'mesa_bandeja', name: 'Mesa Box 07 · Bandeja', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Mesa', src: '/sprites/box07/mesa/bandeja.png' },
  { id: 'mesa_caneca', name: 'Mesa Box 07 · Caneca Café', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Mesa', src: '/sprites/box07/mesa/caneca.png' },
  { id: 'mesa_embaladora', name: 'Mesa Box 07 · Embaladora', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Ferramenta', src: '/sprites/box07/mesa/embaladora.png' },
  { id: 'mesa_etiquetadora', name: 'Mesa Box 07 · Etiquetadora', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Ferramenta', src: '/sprites/box07/mesa/etiquetadora.png' },
  { id: 'mesa_kit', name: 'Mesa Box 07 · Kit de Reparo', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Ferramenta', src: '/sprites/box07/mesa/kitReparo.png' },
  { id: 'mesa_limpador', name: 'Mesa Box 07 · Pano & Borrifador', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Ferramenta', src: '/sprites/box07/mesa/limpador.png' },
  { id: 'mesa_lupa', name: 'Mesa Box 07 · Lupa', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Ferramenta', src: '/sprites/box07/mesa/lupa.png' },
  { id: 'mesa_monitor', name: 'Mesa Box 07 · Monitor PC', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'PC Terminal', src: '/sprites/box07/mesa/monitor.png' },
  { id: 'mesa_prancheta', name: 'Mesa Box 07 · Prancheta', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Tarefas', src: '/sprites/box07/mesa/prancheta.png' },
  { id: 'mesa_radio', name: 'Mesa Box 07 · Rádio Balcão', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Interativo', src: '/sprites/box07/mesa/radio.png' },
  { id: 'mesa_scanner', name: 'Mesa Box 07 · Scanner Portátil', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Ferramenta', src: '/sprites/box07/mesa/scanner.png' },
  { id: 'mesa_solda', name: 'Mesa Box 07 · Ferro de Solda', subgroup: 'Box 07 (Mesa & Ferramentas)', badge: 'Ferramenta', src: '/sprites/box07/mesa/solda.png' },

  // PRANCHAS DE REFERÊNCIA INTERNA (EXCLUÍDAS DO DEPLOY)
  { id: 'ref_personagem_poses', name: 'Folha Base · Personagem & Poses Box 07', subgroup: 'Referências Internas (Local)', badge: 'Guia Codex', src: '/referencias/personagem_base_poses_box07.png' },
  { id: 'ref_garrafas', name: 'Referência · Garrafas e Bebidas', subgroup: 'Referências Internas (Local)', badge: 'Ref Arte', src: '/sprites/referencias/ref_garrafas.jpg' },
  { id: 'ref_itens', name: 'Referência · Itens e Equipamentos', subgroup: 'Referências Internas (Local)', badge: 'Ref Arte', src: '/sprites/referencias/ref_itens.jpg' },
  { id: 'ref_posters', name: 'Referência · Cartazes e Placas', subgroup: 'Referências Internas (Local)', badge: 'Ref Arte', src: '/sprites/referencias/ref_posters.jpg' },
];

export interface LibraryPageDef {
  id: LibraryPageId;
  hash: string;
  label: string;
  title: string;
  description: string;
  count: number;
  items?: GalleryAssetEntry[];
  largePreview?: boolean;
  showStreetScaleStrip?: boolean;
}

export interface LibraryPageSection {
  groupTitle: string;
  pages: LibraryPageDef[];
}

const bySubgroup = (list: GalleryAssetEntry[], subgroups: string[]): GalleryAssetEntry[] =>
  list.filter((item) => subgroups.includes(item.subgroup));

const RADIO_ITEMS = bySubgroup(LIBRARY_OBJECTS, ['Rádio']);
const ELETRONICO_ITEMS = bySubgroup(LIBRARY_OBJECTS, ['Eletrônico']);
const FERRAMENTA_ITEMS = bySubgroup(LIBRARY_OBJECTS, ['Ferramenta']);
const RELIQUIA_ITEMS = bySubgroup(LIBRARY_OBJECTS, ['Relíquia']);
const COMPONENTE_ITEMS = bySubgroup(LIBRARY_OBJECTS, ['Componente']);

const FACHADAS_D03 = bySubgroup(LIBRARY_FACADES, ['Fachadas D03 (Comércio)']);
const CASAS_D04 = bySubgroup(LIBRARY_FACADES, ['Fachadas D04 (Moradias & Bairro)']);
const SERVICOS_PARALLAX_D04 = bySubgroup(LIBRARY_FACADES, [
  'Fachadas D04 (Serviços & Lazer)',
  'Fachadas D04 (Transporte)',
  'Fundos Subterrâneos D04',
]);

const BOX07_ESTRUTURA = bySubgroup(LIBRARY_ENV_ASSETS, ['Box 07 (Estrutura)']);
const BOX07_MESA = bySubgroup(LIBRARY_ENV_ASSETS, ['Box 07 (Mesa & Ferramentas)']);
const MERCADOS_FUNDOS = bySubgroup(LIBRARY_ENV_ASSETS, ['Mercados D03 (Fundos)']);
const MERCADOS_RETRATOS = bySubgroup(LIBRARY_ENV_ASSETS, ['Mercados D03 (Retratos)']);
const REFERENCIAS_LOCAIS = bySubgroup(LIBRARY_ENV_ASSETS, ['Referências Internas (Local)']);

export const DISTRITOS_MULTINIVEL_CONCEITOS: GalleryAssetEntry[] = [
  {
    id: 'dist_d05_industria',
    name: 'D05 · Segurança & Indústria Pesada (2 Camadas)',
    subgroup: 'Distritos Multi-Nível · Corte Transversal',
    badge: '2 Níveis · Escada + Ladder',
    src: '/sprites/distritos/d05_industria_conceito.jpg',
    tags: ['d05', 'indústria', 'multi-nível', 'escadas', 'cover'],
  },
  {
    id: 'dist_d06_vielas',
    name: 'D06 · Bairros Operários & Vielas Verticais (3 Camadas)',
    subgroup: 'Distritos Multi-Nível · Corte Transversal',
    badge: '3 Níveis · Vielas + Pontes',
    src: '/sprites/distritos/d06_vielas_conceito.jpg',
    tags: ['d06', 'vielas', '3 camadas', 'pontes', 'operário'],
  },
  {
    id: 'dist_d07_usina',
    name: 'D07 · Infraestrutura Profunda & Usina (3 Camadas)',
    subgroup: 'Distritos Multi-Nível · Corte Transversal',
    badge: '3 Níveis · Ladders + Turbinas',
    src: '/sprites/distritos/d07_usina_conceito.jpg',
    tags: ['d07', 'usina', '3 camadas', 'dessalinizadora', 'ladders'],
  },
  {
    id: 'dist_d01_armazens',
    name: 'D01 · Armazéns & Abastecimento (2 Camadas)',
    subgroup: 'Distritos Multi-Nível · Corte Transversal',
    badge: '2 Níveis · Docas + Passarela',
    src: '/sprites/distritos/d01_armazens_conceito.jpg',
    tags: ['d01', 'armazéns', 'docas', 'guindaste', 'suprimentos'],
  },
];

export const SALAS_INDEPENDENTES: GalleryAssetEntry[] = [
  {
    id: 'centro_cultural_foyer',
    name: 'Centro Cultural D04 · Pátio Interno / Foyer (3 Portas)',
    subgroup: 'Centro Cultural D04 · Lateral Parallax',
    badge: 'Aprovado · 16-bit',
    src: '/sprites/interiores/centro_cultural/patio_foyer.jpg',
    tags: ['pátio', 'foyer', 'teatro', 'ópera', 'cine', 'd04', 'lateral parallax'],
  },
  {
    id: 'centro_cultural_opera',
    name: 'Centro Cultural D04 · Auditório Ópera & Orquestra',
    subgroup: 'Centro Cultural D04 · Lateral Parallax',
    badge: 'Aprovado · 16-bit',
    src: '/sprites/interiores/centro_cultural/sala_opera.jpg',
    tags: ['ópera', 'orquestra', 'palco', 'plateia', 'd04', 'lateral parallax'],
  },
  {
    id: 'centro_cultural_teatro',
    name: 'Centro Cultural D04 · Auditório Sala de Teatro',
    subgroup: 'Centro Cultural D04 · Lateral Parallax',
    badge: 'Aprovado · 16-bit',
    src: '/sprites/interiores/centro_cultural/sala_teatro.jpg',
    tags: ['teatro', 'peça', 'palco', 'plateia', 'd04', 'lateral parallax'],
  },
  {
    id: 'centro_cultural_cine16mm',
    name: 'Centro Cultural D04 · Auditório Cine 16mm',
    subgroup: 'Centro Cultural D04 · Lateral Parallax',
    badge: 'Aprovado · 16-bit',
    src: '/sprites/interiores/centro_cultural/sala_cine16mm.jpg',
    tags: ['cinema', '16mm', 'tela', 'plateia', 'd04', 'lateral parallax'],
  },
  {
    id: 'sala_bar_abrigo_d04',
    name: 'Bar Abrigo D04 · Sala vazia (visão lateral)',
    subgroup: 'Comércio D04 · Interiores em Camadas',
    badge: 'Novo · Camadas',
    src: '/sprites/interiores/bar_abrigo/sala_vazia.jpg',
    tags: ['bar', 'd04', 'visão lateral', 'sala vazia', 'camadas'],
  },
  {
    id: 'sala_apto12_principal_rpg16',
    name: 'Apto 12 · Sala & Oficina (variante pixel 16-bit)',
    subgroup: 'Apto 12 · Residencial',
    badge: 'Novo · Teste visual',
    src: '/sprites/interiores/apto12_sala_rpg16.jpg?v=4',
    tags: ['top-down 3/4', 'apto 12', 'pixel 16-bit', 'tv crt', 'oficina'],
  },
  {
    id: 'sala_apto12_quarto_rpg16',
    name: 'Apto 12 · Quarto & Arquivo (variante pixel 16-bit)',
    subgroup: 'Apto 12 · Residencial',
    badge: 'Novo · Teste visual',
    src: '/sprites/interiores/apto12_quarto_rpg16.jpg?v=2',
    tags: ['top-down 3/4', 'apto 12', 'pixel 16-bit', 'quarto', 'arquivo'],
  },
  {
    id: 'sala_apto12_principal',
    name: 'Apto 12 · Sala & Oficina (Top-Down 3/4 Independente)',
    subgroup: 'Apto 12 · Residencial',
    badge: 'Aprovado · Base v1',
    src: '/sprites/interiores/apto12_sala_independente.jpg',
    tags: ['top-down 3/4', 'apto 12', 'tv crt', 'bancada', 'modular'],
  },
  {
    id: 'sala_apto12_quarto',
    name: 'Apto 12 · Quarto & Arquivo do Avô (Top-Down 3/4 Independente)',
    subgroup: 'Apto 12 · Residencial',
    badge: 'Aprovado · Base v1',
    src: '/sprites/interiores/apto12_quarto_independente.jpg',
    tags: ['top-down 3/4', 'apto 12', 'quarto', 'rádio', 'modular'],
  },
  {
    id: 'sala_deposito_tatico',
    name: 'Depósito Subterrâneo · Sala Tática de Combate & Cover',
    subgroup: 'Setores Táticos · Combate',
    badge: 'Aprovado · Cover',
    src: '/sprites/interiores/sala_tatica_deposito_independente.jpg',
    tags: ['top-down 3/4', 'combate', 'cover', 'depósito', 'modular'],
  },
];

export const INSPIRACAO_REFERENCIAS: GalleryAssetEntry[] = [
  {
    id: 'insp_topdown_oficina',
    name: 'Oficina & Bancada · Top-Down 3/4 (Parede Norte + Cabos)',
    subgroup: 'Top-Down 3/4 · Interiores',
    badge: 'Ângulo Apto / Loja',
    src: '/referencias/inspiracao/ref_topdown_oficina_bancada.jpg',
    tags: ['top-down 3/4', 'parede norte', 'bancada', 'cabos', 'iluminação'],
  },
  {
    id: 'insp_topdown_terminal',
    name: 'Sala Técnica / Terminal · Top-Down 3/4 (Moldura Chanfrada)',
    subgroup: 'Top-Down 3/4 · Interiores',
    badge: 'Ângulo Técnico',
    src: '/referencias/inspiracao/ref_topdown_sala_terminal.jpg',
    tags: ['top-down 3/4', 'terminais', 'piso gradeado', 'moldura'],
  },
  {
    id: 'insp_topdown_comodos',
    name: 'Cômodos Conectados · Top-Down 3/4 (Refeitório + Vestiário Animado)',
    subgroup: 'Top-Down 3/4 · Interiores',
    badge: 'Multi-Cômodos · GIF',
    src: '/referencias/inspiracao/ref_topdown_comodos_conectados.gif',
    variants: [
      { label: 'GIF Animado', src: '/referencias/inspiracao/ref_topdown_comodos_conectados.gif' },
      { label: 'PNG Estático', src: '/referencias/inspiracao/ref_topdown_comodos_conectados.png' },
    ],
    tags: ['top-down 3/4', 'corredor', 'portas', 'vitrines', 'azulejos', 'gif'],
  },
  {
    id: 'insp_topdown_combate_cover',
    name: 'Combate Tático em Interiores · Cover + Linha de Visão',
    subgroup: 'Top-Down 3/4 · Combate & Cover',
    badge: 'Combate + Cover',
    src: '/referencias/inspiracao/ref_topdown_combate_cover.jpg',
    tags: ['combate', 'cover', 'ia tática', 'fog of war', 'iluminação'],
  },
  {
    id: 'insp_sidescroll_escadas',
    name: 'Side-Scroll 2.5D · Escadas + Cones de Luz Volumétrica',
    subgroup: 'Side-Scroll 2.5D · Escadas & Parallax',
    badge: 'Parallax Vertical',
    src: '/referencias/inspiracao/ref_sidescroll_escadas_luz.jpg',
    tags: ['side-scroll', 'parallax', 'escadas', 'luz volumétrica', 'stealth'],
  },
  {
    id: 'insp_sidescroll_metro',
    name: 'Side-Scroll Cinematográfico · Metrô & Ação em Escadaria',
    subgroup: 'Side-Scroll 2.5D · Escadas & Parallax',
    badge: 'Ação Subterrânea',
    src: '/referencias/inspiracao/ref_sidescroll_metro_acao.jpg',
    tags: ['side-scroll', 'metrô', 'escadaria', 'ação', 'subterrâneo'],
  },
  {
    id: 'insp_sidescroll_escadaria_combate',
    name: 'Side-Scroll 2.5D · Escadaria em Zigue-Zague & Tiroteio',
    subgroup: 'Side-Scroll 2.5D · Escadas & Parallax',
    badge: 'Escada + Mira',
    src: '/referencias/inspiracao/insp_sidescroll_escadaria_combate.jpg',
    tags: ['side-scroll', 'escadaria', 'mira', 'bunker', 'combate'],
  },
  {
    id: 'insp_multinivel_fabrica_industrial',
    name: 'Infraestrutura Multi-Nível · Rampas, Cabos & Holofotes (Ender Magnolia)',
    subgroup: 'Side-Scroll 2.5D · Escadas & Parallax',
    badge: 'Atmosfera Usina',
    src: '/referencias/inspiracao/insp_multinivel_fabrica_industrial.jpg',
    tags: ['multi-nível', 'fábrica', 'neblina', 'rampas', 'industrial'],
  },
  {
    id: 'insp_stealth_passarela_holofotes',
    name: 'Stealth Subterrâneo · Passarela, Silhueta & Holofotes',
    subgroup: 'Side-Scroll 2.5D · Escadas & Parallax',
    badge: 'Stealth + Luz',
    src: '/referencias/inspiracao/insp_stealth_passarela_holofotes.jpg',
    tags: ['stealth', 'passarela', 'holofote', 'silhueta', 'subterrâneo'],
  },
  {
    id: 'insp_bunker_subterraneo_vegetacao',
    name: 'Bunker Subterrâneo · Grade Metálica, Raízes & Acesso Biométrico',
    subgroup: 'Side-Scroll 2.5D · Escadas & Parallax',
    badge: 'Setor Subsolo',
    src: '/referencias/inspiracao/insp_bunker_subterraneo_vegetacao.jpg',
    tags: ['bunker', 'grades', 'raízes', 'neon', 'subterrâneo'],
  },
  {
    id: 'insp_tv_boletim',
    name: 'TV CRT Funcional · Boletins & Telejornal Subterrâneo',
    subgroup: 'Mecânicas · TV & UI Diegética',
    badge: 'TV Funcional',
    src: '/referencias/inspiracao/ref_tv_boletim_noticias.jpg',
    tags: ['tv funcional', 'boletim', 'âncora', 'crt', 'lore'],
  },
  {
    id: 'insp_ui_jornal_inicio_dia',
    name: 'UI Diegética · Jornal da Manhã & Xícara ("Start The Day")',
    subgroup: 'Mecânicas · TV & UI Diegética',
    badge: 'Jornal / Transição',
    src: '/referencias/inspiracao/insp_ui_jornal_inicio_dia.jpg',
    tags: ['jornal', 'ui', 'notícias', 'início de dia', 'pixel art'],
  },
  {
    id: 'insp_ui_celular_retro_inspecao',
    name: 'UI & Inspeção de Item · Comunicador Retrô (Onkai 3310)',
    subgroup: 'Mecânicas · TV & UI Diegética',
    badge: 'Lupa / Item',
    src: '/referencias/inspiracao/insp_ui_celular_retro_inspecao.jpg',
    tags: ['celular', 'inspeção', 'retrato crt', 'item', 'ui'],
  },
];

export const INSPIRACAO_FACHADAS: GalleryAssetEntry[] = [
  {
    id: 'insp_fachada_predio_tijolo_pixel',
    name: 'Prédio Residencial 3 Andares · Escada Lateral & Janelas Pixel Art',
    subgroup: 'Fachadas · Residenciais',
    badge: 'Pixel Art 3 Andares',
    src: '/referencias/inspiracao/insp_fachada_predio_tijolo_pixel.jpg',
    tags: ['fachada', 'prédio', 'escada incêndio', 'residencial', 'pixel art'],
  },
  {
    id: 'insp_fachada_livraria_azul',
    name: 'Livraria Azul & Sobrado · Vitrine + Placa Horizontal + Degraus',
    subgroup: 'Fachadas · Comércio',
    badge: 'Comércio + Letreiro',
    src: '/referencias/inspiracao/insp_fachada_livraria_azul.jpg',
    tags: ['fachada', 'livraria', 'vitrine', 'letreiro', 'comércio'],
  },
  {
    id: 'insp_fachada_lanchonete_toldo',
    name: 'Lanchonete & Tijolo Aparente · Toldo, Arcos & Vitrine Iluminada',
    subgroup: 'Fachadas · Comércio',
    badge: 'Vitrine + Toldo',
    src: '/referencias/inspiracao/insp_fachada_lanchonete_toldo.jpg',
    tags: ['fachada', 'toldo', 'tijolos', 'vitrine', 'comércio'],
  },
  {
    id: 'insp_fachadas_duplas_esquina',
    name: 'Conjunto Geminado · Cafeteria & Restaurante com Escada de Ferro',
    subgroup: 'Fachadas · Conjunto Urbano',
    badge: 'Composição Rua',
    src: '/referencias/inspiracao/insp_fachadas_duplas_esquina.jpg',
    tags: ['fachada', 'esquina', 'cafeteria', 'escada ferro', 'urbano'],
  },
  {
    id: 'insp_rua_garagem_pos_colapso',
    name: 'Oficina & Garagem Dupla · Portões Verdes, Grades & Poças no Piso',
    subgroup: 'Ruas & Setores · Pós-Colapso',
    badge: 'Oficina / Garagem',
    src: '/referencias/inspiracao/insp_rua_garagem_pos_colapso.jpg',
    tags: ['oficina', 'garagem', 'portões', 'poças', 'rua'],
  },
  {
    id: 'insp_rua_blocos_carros_abandonados',
    name: 'Avenida de Blocos Habitacionais · Veículos & Vegetação de Rua',
    subgroup: 'Ruas & Setores · Pós-Colapso',
    badge: 'Blocos D04 / Parallax',
    src: '/referencias/inspiracao/insp_rua_blocos_carros_abandonados.jpg',
    tags: ['rua', 'blocos', 'sucata', 'parallax', 'distrito'],
  },
  {
    id: 'insp_fachada_mercado_univermag_acao',
    name: 'Supermercado Univermag · Fachada Ancha com Placa Grande & Vitrine Quebrada',
    subgroup: 'Ruas & Setores · Pós-Colapso',
    badge: 'Mercado / Ação',
    src: '/referencias/inspiracao/insp_fachada_mercado_univermag_acao.jpg',
    tags: ['fachada', 'mercado', 'vitrine', 'letreiro grande', 'rua'],
  },
];

export const INSPIRACAO_CENAS_INTERIORES: GalleryAssetEntry[] = [
  {
    id: 'insp_topdown_quarto_improvisado',
    name: 'Quarto Improvisado · Caixotes como Estante & Bloco de Concreto',
    subgroup: 'Top-Down 3/4 · Moradias & Lojas',
    badge: 'Mobília Improvisada',
    src: '/referencias/inspiracao/insp_topdown_quarto_improvisado.jpg',
    tags: ['top-down 3/4', 'quarto', 'caixotes', 'estante', 'moradia'],
  },
  {
    id: 'insp_topdown_escritorio_terminais',
    name: 'Escritório & Guichês · Baias Separadas, Terminais & Máquina de Venda',
    subgroup: 'Top-Down 3/4 · Moradias & Lojas',
    badge: 'Atendimento / Baias',
    src: '/referencias/inspiracao/insp_topdown_escritorio_terminais.jpg',
    tags: ['top-down 3/4', 'escritório', 'baias', 'terminais', 'comércio'],
  },
  {
    id: 'insp_topdown_museu_vitrines',
    name: 'Salão de Vitrines & Exposições · Salas Laterais + Ilhas Centrais',
    subgroup: 'Top-Down 3/4 · Moradias & Lojas',
    badge: 'Vitrines / Relíquias',
    src: '/referencias/inspiracao/insp_topdown_museu_vitrines.jpg',
    tags: ['top-down 3/4', 'vitrines', 'museu', 'relíquias', 'salão'],
  },
  {
    id: 'insp_topdown_estande_tiro',
    name: 'Estande de Tiro Subterrâneo · Cabines, Alvos Móveis & Balcão',
    subgroup: 'Top-Down 3/4 · Moradias & Lojas',
    badge: 'Estande / Combate',
    src: '/referencias/inspiracao/insp_topdown_estande_tiro.jpg',
    tags: ['top-down 3/4', 'estande', 'tiro', 'alvos', 'arena'],
  },
  {
    id: 'insp_topdown_acougue_animado',
    name: 'Comércio em 2 Câmaras · Câmara Fria & Balcão de Venda (Animado)',
    subgroup: 'Top-Down 3/4 · Moradias & Lojas',
    badge: 'Comércio · GIF',
    src: '/referencias/inspiracao/insp_topdown_acougue_animado.gif',
    tags: ['top-down 3/4', 'comércio', 'balcão', 'depósito', 'gif'],
  },
  {
    id: 'insp_sidescroll_apartamento_quente',
    name: 'Apartamento 3 Cômodos em Corte · Luminárias Pendentes & Luz Quente',
    subgroup: 'Corte Lateral · Apartamentos & Balcões',
    badge: 'Corte Lateral 3 Salas',
    src: '/referencias/inspiracao/insp_sidescroll_apartamento_quente.jpg',
    tags: ['corte lateral', 'apartamento', 'iluminação', 'estante', 'apto 12'],
  },
  {
    id: 'insp_sidescroll_quarto_pc_animado',
    name: 'Quarto & Estação de PC · Piso com Tapete, Guitarra & Monitor (Animado)',
    subgroup: 'Corte Lateral · Apartamentos & Balcões',
    badge: 'Quarto · GIF',
    src: '/referencias/inspiracao/insp_sidescroll_quarto_pc_animado.gif',
    tags: ['corte lateral', 'quarto', 'pc', 'gif', 'apto 12'],
  },
  {
    id: 'insp_cena_mesa_computador_lateral',
    name: 'Sala de Trabalho & Estante Iluminada · Mesa Frontal de Madeira',
    subgroup: 'Corte Lateral · Apartamentos & Balcões',
    badge: 'Mesa / Oficina',
    src: '/referencias/inspiracao/insp_cena_mesa_computador_lateral.jpg',
    tags: ['corte lateral', 'mesa', 'estante', 'escritório'],
  },
  {
    id: 'insp_cena_escritorio_atendimento',
    name: 'Escritório Iluminado · Arquivo Metálico, Quadro de Avisos & Balcão',
    subgroup: 'Corte Lateral · Apartamentos & Balcões',
    badge: 'Escritório / D04',
    src: '/referencias/inspiracao/insp_cena_escritorio_atendimento.jpg',
    tags: ['escritório', 'arquivo', 'balcão', 'serviço'],
  },
  {
    id: 'insp_cena_fliperama_neon',
    name: 'Fliperama & Lazer Subterrâneo · Cabines Arcade, Tijolos & Banquetas',
    subgroup: 'Corte Lateral · Lazer, Cultura & Palcos',
    badge: 'Arcade / Lazer',
    src: '/referencias/inspiracao/insp_cena_fliperama_neon.jpg',
    tags: ['arcade', 'fliperama', 'neon', 'lazer', 'subsolo'],
  },
  {
    id: 'insp_cena_balcao_restaurante_noturno',
    name: 'Balcão de Restaurante Noturno · Placas Luminosas, Bebidas & Banquinhos',
    subgroup: 'Corte Lateral · Lazer, Cultura & Palcos',
    badge: 'Balcão / Bar',
    src: '/referencias/inspiracao/insp_cena_balcao_restaurante_noturno.jpg',
    tags: ['balcão', 'bar', 'cardápio', 'noturno', 'pixel art'],
  },
  {
    id: 'insp_cena_teatro_palco_escuro',
    name: 'Cine-Teatro Subterrâneo · Cortinas Escuras, Tochas & Plateia',
    subgroup: 'Corte Lateral · Lazer, Cultura & Palcos',
    badge: 'Teatro / D04',
    src: '/referencias/inspiracao/insp_cena_teatro_palco_escuro.jpg',
    tags: ['teatro', 'palco', 'plateia', 'cortinas', 'd04'],
  },
  {
    id: 'insp_cena_orquestra_palco_animado',
    name: 'Palco Cultural · Orquestra com Cortinas & Holofote Central (Animado)',
    subgroup: 'Corte Lateral · Lazer, Cultura & Palcos',
    badge: 'Palco · GIF',
    src: '/referencias/inspiracao/insp_cena_orquestra_palco_animado.gif',
    tags: ['palco', 'orquestra', 'evento', 'gif', 'd04'],
  },
  {
    id: 'insp_cena_show_subterraneo_animado',
    name: 'Casa de Shows Subterrânea · Treliças, Holofotes & Tubulação Sob o Palco (GIF)',
    subgroup: 'Corte Lateral · Lazer, Cultura & Palcos',
    badge: 'Show / Tubulação · GIF',
    src: '/referencias/inspiracao/insp_cena_show_subterraneo_animado.gif',
    tags: ['show', 'tubulação', 'holofotes', 'público', 'gif'],
  },
  {
    id: 'insp_cena_clube_neon_voodoo_animado',
    name: 'Beco & Clube Noturno "Voodoo" · Letreiro Neon, Grades & Feixes de Luz (GIF)',
    subgroup: 'Corte Lateral · Lazer, Cultura & Palcos',
    badge: 'Clube Neon · GIF',
    src: '/referencias/inspiracao/insp_cena_clube_neon_voodoo_animado.gif',
    tags: ['clube', 'neon', 'viela', 'grades', 'gif'],
  },
];

export const LIBRARY_PAGE_SECTIONS: LibraryPageSection[] = [
  {
    groupTitle: 'Design System & Código (Codex / GPT)',
    pages: [
      {
        id: 'code-design-system',
        hash: '/codigo/design-system',
        label: 'Design System & Direção Visual',
        title: 'Design System em Código · Paleta, Escala 24×44 & Auditoria',
        description:
          'Paleta clicável, régua de escala ao vivo, kit base em Canvas 2D HiDPI, Prompt Mestre e rubrica de 10 pontos para auditar código criado por Codex/GPT.',
        count: 10,
      },
      {
        id: 'code-fachadas',
        hash: '/codigo/fachadas',
        label: 'Fachadas em Código (Rua D03/D04)',
        title: 'Fachadas em Código · 148 Estruturas Modulares (D01–D07 + SUP) & Tira 3px',
        description:
          '148 fachadas e estruturas modulares integradas (Superfície V2, Favela, Habitações, Infra, Circulação, Ferrovias, Lotes 1–6, Expansão e Base V2 em 1× → 2×) com portões, elevadores, torres, veículos e Davi (88px) + 6 receitas base 3px.',
        count: 154,
      },
      {
        id: 'code-interiores',
        hash: '/codigo/interiores',
        label: 'Interiores em Código (Camadas)',
        title: 'Interiores em Código · Corte Lateral & Top-Down 3/4',
        description:
          'Box 07, Apto 12, Cabine de Elevador e Base Modular Top-Down 3/4 com toggles de camadas (fundo, móveis, personagem e luzes).',
        count: 4,
      },
      {
        id: 'code-fundos-cenarios',
        hash: '/codigo/fundos-cenarios',
        label: 'Fundos & Cenários Parallax',
        title: 'Fundos & Cenários Subterrâneos · Parallax L0–L4',
        description:
          'Palco interativo em 5 camadas subterrâneas (sem céu aberto) com temas D03, D04 e D06 e câmera ajustável.',
        count: 5,
      },
      {
        id: 'code-animacoes',
        hash: '/codigo/animacoes',
        label: 'Animações & Efeitos (60 FPS)',
        title: 'Animações, Partículas & Luzes Procedurais em Código',
        description:
          'Flicker, cone de luz, vapor 2px, faíscas balísticas, exaustor/giroflex, poeira e ciclos de personagem com pausa e controle de velocidade.',
        count: 6,
      },
      {
        id: 'code-sprites',
        hash: '/codigo/sprites',
        label: 'Sprites & Props em Código',
        title: 'Praça Interativa · Postes, Árvores UV, Bancos & Bancada',
        description:
          '13 decorações urbanas interativas (bancos sentáveis com oclusão, árvores sob luz UV, postes com disjuntor, terminal e placa HiDPI) + bancada 2px + Monumento.',
        count: 15,
      },
      {
        id: 'code-veiculos-armas',
        hash: '/codigo/veiculos-armas',
        label: 'Veículos, Máquinas & Armas',
        title: 'Veículos, Máquinas Pesadas & Armas com Estande de Combate (36)',
        description:
          '12 veículos/máquinas em 4 vistas (motoneta, tuk-tuks, trens, escavadeira, tuneladora) + 24 armas com dano, efeitos em pixels, stun/burn e estande interativo com Davi.',
        count: 36,
      },
      {
        id: 'code-npcs',
        hash: '/codigo/npcs',
        label: 'NPCs em Código (24×44 + Gerador)',
        title: 'Blueprint Anatômico 24×44, 16 Poses & Gerador de Perfis',
        description:
          'Anatomia fixa de unifiedCharacter.ts, matriz viva das 16 poses e gerador interativo de UnifiedCharacterProfile pronto para copiar.',
        count: 16,
      },
    ],
  },
  {
    groupTitle: 'Estúdio · Laboratórios ao Vivo',
    pages: [
      {
        id: 'studio-interior-lab',
        hash: '/estudio/interior-apto12',
        label: 'Apto 12 · Top-Down 3/4 + TV + Cover',
        title: 'Lab de Interiores Top-Down 3/4 · Apto 12, TV Funcional & Combate Cover',
        description:
          'Protótipo jogável em Top-Down 3/4 com parallax de teto 2.5D, Y-sorting, TV CRT funcional com boletins de Nova Liberdade e modo combate clássico (mira no mouse, cobertura em móveis, IA de cover e rendição de NPCs com vida baixa).',
        count: 5,
      },
      {
        id: 'studio-bar-abrigo',
        hash: '/estudio/bar-abrigo',
        label: 'Bar Abrigo D04 · Camadas + NPCs',
        title: 'Bar Abrigo D04 · Comércio em Camadas',
        description: 'Sala lateral composta por cenário, móveis, luzes e NPCs independentes para teste ao vivo.',
        count: 7,
      },
      {
        id: 'studio-teatro-baixa',
        hash: '/estudio/teatro-da-baixa',
        label: 'Centro Cultural D04 · Pátio + 3 Salas',
        title: 'Centro Cultural D04 · Pátio Interno, Teatro, Ópera & Cine 16mm',
        description:
          'Pátio interno com bilheteria, bombonière e 3 portas com letreiros dinâmicos dando acesso às 3 salas sobre o mesmo auditório base (Teatro, Ópera e Cine 16mm) com plateia e personagem voltados para o palco.',
        count: 4,
      },
      {
        id: 'studio-multinivel-lab',
        hash: '/estudio/distritos-multinivel',
        label: 'Distritos Multi-Nível (Escadas & Ladders)',
        title: 'Lab Multi-Nível · D05, D06, D07 e D01 (2 a 3 Camadas)',
        description:
          'Protótipo jogável em corte transversal com plataformas em 2 a 3 níveis, escadas diagonais, pontes e ladders verticais.',
        count: 4,
      },
      {
        id: 'studio-scene-builder',
        hash: '/estudio/montador-de-cenas',
        label: 'Montador de Cenas (Parallax & Top-Down)',
        title: 'Montador de Cenas · Camadas, Parallax, Top-Down & Colisões',
        description:
          'Importe cenários base e elementos do GPT ou do acervo, organize camadas com parallax/Y-Sort, desenhe linhas onde o personagem anda ou bloqueia e teste ao vivo.',
        count: 3,
      },
      {
        id: 'npc-playground',
        hash: '/npcs/simulador',
        label: 'Simulador Jogável (Rua / Arena / Balcão)',
        title: 'Simulador Jogável de NPCs',
        description: 'Controle qualquer NPC ao vivo: andar, correr, cansar, sentar, entrar no balcão e lutar na Arena.',
        count: LIBRARY_CHARACTERS.length,
      },
      {
        id: 'npc-combate',
        hash: '/combate/arena-armas',
        label: 'Lab de Combate (Boxe & Armas)',
        title: 'Laboratório de Combate & Tiro',
        description: 'Boxe detalhado na Arena (luvas, jab/cruzado/uppercut, bloqueio e críticos) + combate com armas de fogo em corredor subterrâneo.',
        count: 3,
      },
      {
        id: 'npc-catalogo',
        hash: '/npcs/turnaround',
        label: 'Catálogo 360° + Rosto + Editor',
        title: 'Catálogo 360° & Editor de Elenco',
        description: 'Visualização simultânea de frente, costas, perfis, busto e laboratório de cores/acessórios.',
        count: LIBRARY_CHARACTERS.length,
      },
    ],
  },
  {
    groupTitle: 'Direção & Inspiração',
    pages: [
      {
        id: 'cen-salas-modulares',
        hash: '/interiores/salas-independentes',
        label: 'Salas Independentes · Base Modular',
        title: 'Salas Independentes Modulares · Interiores 16-bit',
        description:
          'Bases visuais de interiores do UNDERMARKET: Apto 12 e Depósito em Top-Down 3/4; Bar Abrigo em visão lateral com sala e móveis separados para composição no Estúdio.',
        count: SALAS_INDEPENDENTES.length,
        items: SALAS_INDEPENDENTES,
        largePreview: true,
      },
      {
        id: 'cen-distritos-multinivel',
        hash: '/distritos/conceitos-multinivel',
        label: 'Distritos Multi-Nível (D01, D05–D07)',
        title: 'Conceitos Panorâmicos Multi-Nível · Nova Liberdade',
        description:
          'Pranchas conceituais dos distritos em corte transversal de 2 a 3 camadas navegáveis (D01 Armazéns, D05 Indústria, D06 Vielas e D07 Usina).',
        count: DISTRITOS_MULTINIVEL_CONCEITOS.length,
        items: DISTRITOS_MULTINIVEL_CONCEITOS,
        largePreview: true,
      },
      {
        id: 'cen-inspiracao',
        hash: '/inspiracao/angulos-e-referencias',
        label: 'Inspiração · Câmera, UI & Atmosfera',
        title: 'Mural de Inspiração · Câmera, Multi-Nível, Stealth & UI',
        description:
          'Referências de projeções Top-Down 3/4, side-scroll 2.5D com escadas/holofotes, atmosferas industriais/subterrâneas e telas diegéticas (TV CRT, jornal diário e comunicador).',
        count: INSPIRACAO_REFERENCIAS.length,
        items: INSPIRACAO_REFERENCIAS,
        largePreview: true,
      },
      {
        id: 'cen-inspiracao-fachadas',
        hash: '/inspiracao/fachadas-e-ruas',
        label: 'Inspiração · Fachadas & Ruas',
        title: 'Mural de Inspiração · Fachadas, Lojas & Ruas',
        description:
          'Referências selecionadas para fachadas de comércio/prédios, vitrines, placas externas, oficinas, vielas pós-colapso e composição urbana da rua.',
        count: INSPIRACAO_FACHADAS.length,
        items: INSPIRACAO_FACHADAS,
        largePreview: true,
      },
      {
        id: 'cen-inspiracao-interiores',
        hash: '/inspiracao/cenas-e-interiores',
        label: 'Inspiração · Cenas & Interiores',
        title: 'Mural de Inspiração · Interiores, Palcos & GIFs',
        description:
          'Referências de interiores Top-Down 3/4 e corte lateral: apartamentos, quartos com PC, escritórios, vitrines, comércios animados, bar noturno, fliperama, teatro e casas de show (com GIFs).',
        count: INSPIRACAO_CENAS_INTERIORES.length,
        items: INSPIRACAO_CENAS_INTERIORES,
        largePreview: true,
      },
    ],
  },
  {
    groupTitle: 'Objetos de Inventário',
    pages: [
      {
        id: 'obj-ferramentas',
        hash: '/objetos/ferramentas',
        label: 'Ferramentas & Oficina',
        title: 'Objetos · Ferramentas & Oficina',
        description: 'Ferramentas manuais, instrumentos de bancada, lupas, etiquetadoras e chaves com níveis Nv.0–Nv.3.',
        count: FERRAMENTA_ITEMS.length,
        items: FERRAMENTA_ITEMS,
      },
      {
        id: 'obj-componentes',
        hash: '/objetos/componentes',
        label: 'Componentes & Sucata',
        title: 'Objetos · Componentes & Sucata',
        description: 'Peças eletrônicas, válvulas, bobinas, placas e sucata recuperável de reparo.',
        count: COMPONENTE_ITEMS.length,
        items: COMPONENTE_ITEMS,
      },
      {
        id: 'obj-reliquias',
        hash: '/objetos/reliquias',
        label: 'Relíquias & Bebidas',
        title: 'Objetos · Relíquias & Bebidas',
        description: 'Relíquias pré-colapso, garrafas antigas, relógios, itens raros e colecionáveis.',
        count: RELIQUIA_ITEMS.length,
        items: RELIQUIA_ITEMS,
      },
      {
        id: 'obj-eletronicos',
        hash: '/objetos/eletronicos',
        label: 'Eletrônicos',
        title: 'Objetos · Eletrônicos',
        description: 'Notebooks militares, visores táticos NVG, scanners portáteis e eletrônicos de precisão.',
        count: ELETRONICO_ITEMS.length,
        items: ELETRONICO_ITEMS,
      },
      {
        id: 'obj-radios',
        hash: '/objetos/radios',
        label: 'Rádios',
        title: 'Objetos · Rádios',
        description: 'Rádios transceptores de duto e aparelhos de comunicação subterrânea (Nv.0–Nv.3).',
        count: RADIO_ITEMS.length,
        items: RADIO_ITEMS,
      },
    ],
  },
  {
    groupTitle: 'Mundo & Arquitetura',
    pages: [
      {
        id: 'mundo-rua',
        hash: '/mundo/decoracoes-rua',
        label: 'Decorações da Rua',
        title: 'Decorações Urbanas da Rua (Estilo Monumento)',
        description: 'Props da rua em pixel art 16-bit frontal alinhados proporcionalmente ao Monumento dos Trabalhadores.',
        count: LIBRARY_STREET_PROPS.length,
        items: LIBRARY_STREET_PROPS,
        showStreetScaleStrip: true,
      },
      {
        id: 'mundo-fachadas-d03',
        hash: '/mundo/fachadas-d03',
        label: 'Fachadas D03 (Comércio)',
        title: 'Fachadas Comerciais · Distrito 03',
        description: 'Fachadas comerciais do Distrito 03 com placas vazias para letreiro dinâmico.',
        count: FACHADAS_D03.length,
        items: FACHADAS_D03,
        largePreview: true,
      },
      {
        id: 'mundo-casas-d04',
        hash: '/mundo/casas-d04',
        label: 'Prédios & Casas D04',
        title: 'Prédios & Casas Residenciais · Distrito 04',
        description: 'Blocos habitacionais, sobrados, condomínios de 3 a 5 andares e a casa herdada do Bloco B-04.',
        count: CASAS_D04.length,
        items: CASAS_D04,
        largePreview: true,
      },
      {
        id: 'mundo-servicos-d04',
        hash: '/mundo/servicos-parallax-d04',
        label: 'Serviços, Metrô & Fundos D04',
        title: 'Serviços, Transporte & Parallax · Distrito 04',
        description: 'Padaria, bar familiar, consultório, cine-teatro, estação de metrô, elevador e fundos parallax.',
        count: SERVICOS_PARALLAX_D04.length,
        items: SERVICOS_PARALLAX_D04,
        largePreview: true,
      },
    ],
  },
  {
    groupTitle: 'Box 07, Mercados & Refs',
    pages: [
      {
        id: 'cen-box07-estrutura',
        hash: '/cenarios/box07-estrutura',
        label: 'Box 07 · Estrutura Interna',
        title: 'Box 07 · Estrutura & Móveis Internos',
        description: 'Parede, porta blindada, armário/vitrine, bancada, tampo e quadro da família.',
        count: BOX07_ESTRUTURA.length,
        items: BOX07_ESTRUTURA,
        largePreview: true,
      },
      {
        id: 'cen-box07-mesa',
        hash: '/cenarios/box07-mesa',
        label: 'Box 07 · Mesa & Ferramentas',
        title: 'Box 07 · Mesa & Ferramentas Táteis',
        description: 'Lupa, scanner, limpador, solda, kit de reparo, monitor PC, prancheta, rádio e caneca.',
        count: BOX07_MESA.length,
        items: BOX07_MESA,
      },
      {
        id: 'cen-mercados-fundos',
        hash: '/cenarios/mercados-fundos',
        label: 'Mercados D03 · Fundos',
        title: 'Mercados D03 · Cenários de Fundo',
        description: 'Fundos de tela dos mercados: Ferro-Velho, Oficina, Doca, Barracas e Bar.',
        count: MERCADOS_FUNDOS.length,
        items: MERCADOS_FUNDOS,
        largePreview: true,
      },
      {
        id: 'cen-mercados-retratos',
        hash: '/cenarios/mercados-retratos',
        label: 'Mercados D03 · Retratos',
        title: 'Mercados D03 · Retratos de Mercadores',
        description: 'Retratos dos atendentes usados nas cenas de negociação dos mercados do D03.',
        count: MERCADOS_RETRATOS.length,
        items: MERCADOS_RETRATOS,
      },
      {
        id: 'cen-referencias',
        hash: '/referencias/pranchas-internas',
        label: 'Pranchas de Referência (Local)',
        title: 'Pranchas de Referência Interna (Exclusivo Local)',
        description: 'Guias visuais de estilo e pose para produção de arte — bloqueados em produção.',
        count: REFERENCIAS_LOCAIS.length,
        items: REFERENCIAS_LOCAIS,
        largePreview: true,
      },
    ],
  },
];

