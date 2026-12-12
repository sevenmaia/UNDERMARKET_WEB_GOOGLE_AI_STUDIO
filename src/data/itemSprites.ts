import type { InventoryItem, ItemCondition } from './types';

export type SlotSize = '1x1' | '1x2' | '2x1' | '1x3' | '2x2';

export interface CatalogSpriteDef {
  catalogId: string;
  name: string;
  category: InventoryItem['category'];
  slot: SlotSize;
  /**
   * Ordered from broken/scrap (index 0) -> worn (index 1) -> good (index 2) -> mint/masterpiece (index 3).
   * If an item only has 1 sprite, it is used for all conditions.
   * If an item has 2 sprites, index 0 = broken, index 1 = worn/good/mint.
   * If an item has 3 sprites, index 0 = broken, index 1 = worn/good, index 2 = mint.
   * If an item has 4 sprites, index 0 = broken, index 1 = worn, index 2 = good, index 3 = mint.
   */
  tierSprites: string[];
}

export const CATALOG_SPRITE_DEFS: Record<string, CatalogSpriteDef> = {
  // 8 ÂNCORAS PRINCIPAIS (MULTI-NÍVEL)
  TEC001: {
    catalogId: 'TEC001',
    name: 'Rádio Transceptor Voz do Duto',
    category: 'Rádio',
    slot: '2x1',
    tierSprites: [
      '/sprites/objetos/radio_nv0.png',
      '/sprites/objetos/radio_nv1.png',
      '/sprites/objetos/radio_nv2.png',
      '/sprites/objetos/radio_nv3.png',
    ],
  },
  BEB001: {
    catalogId: 'BEB001',
    name: 'Caneca Termo-Gole',
    category: 'Relíquia',
    slot: '1x1',
    tierSprites: [
      '/sprites/objetos/caneca_nv0.png',
      '/sprites/objetos/caneca_nv1.png',
      '/sprites/objetos/caneca_nv2.png',
      '/sprites/objetos/caneca_nv3.png',
    ],
  },
  TEC002: {
    catalogId: 'TEC002',
    name: 'Notebook Militar Getac 88',
    category: 'Eletrônico',
    slot: '2x2',
    tierSprites: [
      '/sprites/objetos/pc_nv0.png',
      '/sprites/objetos/pc_nv1.png',
      '/sprites/objetos/pc_nv2.png',
      '/sprites/objetos/pc_nv3.png',
    ],
  },
  FER008: {
    catalogId: 'FER008',
    name: 'Chave Grifo Tuneladora MK-IV',
    category: 'Ferramenta',
    slot: '1x3',
    tierSprites: [
      '/sprites/objetos/wrench_nv0.png',
      '/sprites/objetos/wrench_nv1.png',
      '/sprites/objetos/wrench_nv2.png',
      '/sprites/objetos/wrench_nv3.png',
    ],
  },
  BEB011: {
    catalogId: 'BEB011',
    name: 'Garrafa Uísque Reserva 2026',
    category: 'Relíquia',
    slot: '1x2',
    tierSprites: [
      '/sprites/objetos/uisque_reserva.png',
      '/sprites/objetos/uisque_var_preto.png',
      '/sprites/objetos/uisque_var_medalhao.png',
    ],
  },
  CLN001: {
    catalogId: 'CLN001',
    name: 'Maço de Cigarros Silver Creek',
    category: 'Relíquia',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/maco_silver_creek.png'],
  },
  EXP011: {
    catalogId: 'EXP011',
    name: 'Óculos Táticos Visão Noturna NVG',
    category: 'Eletrônico',
    slot: '2x1',
    tierSprites: [
      '/sprites/objetos/oculos_nvg_nv0.png',
      '/sprites/objetos/oculos_nvg.png',
      '/sprites/objetos/oculos_nvg_nv2.png',
    ],
  },
  INF005: {
    catalogId: 'INF005',
    name: 'Sifão Portátil Osmose-X',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: [
      '/sprites/objetos/sifao_osmose_nv0.png',
      '/sprites/objetos/sifao_osmose.png',
      '/sprites/objetos/sifao_osmose_nv2.png',
    ],
  },

  // LOTE 3 — FERRAMENTAS, ELETRÔNICOS E P0
  FER019: {
    catalogId: 'FER019',
    name: 'Multímetro de Bancada',
    category: 'Ferramenta',
    slot: '2x1',
    tierSprites: [
      '/sprites/objetos/multimetro_nv0.png',
      '/sprites/objetos/multimetro_nv1.png',
    ],
  },
  TEC018: {
    catalogId: 'TEC018',
    name: 'Lanterna de Sinalização',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: [
      '/sprites/objetos/lanterna_nv0.png',
      '/sprites/objetos/lanterna_nv1.png',
    ],
  },
  FER017: {
    catalogId: 'FER017',
    name: 'Etiquetadora Manual',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/etiquetadora_fer017.png'],
  },
  FER001: {
    catalogId: 'FER001',
    name: 'Lupa de Inspeção',
    category: 'Ferramenta',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/lupa_fer001.png'],
  },
  FER002: {
    catalogId: 'FER002',
    name: 'Scanner Portátil',
    category: 'Eletrônico',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/scanner_fer002.png'],
  },
  FER011: {
    catalogId: 'FER011',
    name: 'Ferro de Solda',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/ferro_solda_fer011.png'],
  },
  SUC008: {
    catalogId: 'SUC008',
    name: 'Placa de Circuito Recuperada',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/placa_suc008.png'],
  },
  ELE003: {
    catalogId: 'ELE003',
    name: 'Fusível Cerâmico Industrial',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/fusivel_ele003.png'],
  },
  INF001: {
    catalogId: 'INF001',
    name: 'Garrafa de Água Filtrada',
    category: 'Componente',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/agua_inf001.png'],
  },

  // LOTE 4 — BEBIDAS, EMBALAGENS, RELÓGIO E SUCATA
  BEB012: {
    catalogId: 'BEB012',
    name: 'Destilado Artesanal de Alambique',
    category: 'Relíquia',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/destilado_beb012.png'],
  },
  BEB013: {
    catalogId: 'BEB013',
    name: 'Lata de Refrigerante Antiga',
    category: 'Relíquia',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/refrigerante_beb013.png'],
  },
  BEB009: {
    catalogId: 'BEB009',
    name: 'Suco Fermentado de Raiz',
    category: 'Componente',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/suco_beb009.png'],
  },
  BEB010: {
    catalogId: 'BEB010',
    name: 'Garrafa Térmica de Serviço',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/garrafa_termica_beb010.png'],
  },
  FER018: {
    catalogId: 'FER018',
    name: 'Embaladora Portátil',
    category: 'Ferramenta',
    slot: '2x1',
    tierSprites: ['/sprites/objetos/embaladora_fer018.png'],
  },
  LOJ005: {
    catalogId: 'LOJ005',
    name: 'Caixa de Encomenda Reforçada',
    category: 'Componente',
    slot: '2x1',
    tierSprites: ['/sprites/objetos/caixa_loj005.png'],
  },
  REL001: {
    catalogId: 'REL001',
    name: 'Relógio Mecânico Antigo',
    category: 'Relíquia',
    slot: '1x1',
    tierSprites: [
      '/sprites/objetos/relogio_rel001_nv0.png',
      '/sprites/objetos/relogio_rel001_nv1.png',
    ],
  },
  SUC001: {
    catalogId: 'SUC001',
    name: 'Pote de Parafusos Sortidos',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/parafusos_suc001.png'],
  },
  SUC003: {
    catalogId: 'SUC003',
    name: 'Bobina de Fios de Cobre',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/cobre_suc003.png'],
  },

  // LOTE 5 — ALIMENTOS, CONSERVAS E EMBALAGENS
  COM002: {
    catalogId: 'COM002',
    name: 'Barra Nutritiva de Subsolo',
    category: 'Componente',
    slot: '1x1',
    tierSprites: [
      '/sprites/objetos/barra_com002.png',
      '/sprites/objetos/barra_var_emergencia.png',
    ],
  },
  COM001: {
    catalogId: 'COM001',
    name: 'Ração Compacta de Trabalhador',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/racao_com001.png'],
  },
  COM024: {
    catalogId: 'COM024',
    name: 'Chocolate Raro Pré-Guerra',
    category: 'Relíquia',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/chocolate_com024.png'],
  },
  COM004: {
    catalogId: 'COM004',
    name: 'Caixa de Bolacha Seca',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/bolacha_com004.png'],
  },
  COM014: {
    catalogId: 'COM014',
    name: 'Carne Condensada em Conserva',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/carne_lata_com014.png'],
  },
  COM015: {
    catalogId: 'COM015',
    name: 'Peixe de Lago Verde em Conserva',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/peixe_lata_com015.png'],
  },
  COM016: {
    catalogId: 'COM016',
    name: 'Ensopado Enlatado de Cantina',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/ensopado_lata_com016.png'],
  },
  COM010: {
    catalogId: 'COM010',
    name: 'Cogumelos em Pote de Vidro',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/cogumelos_pote_com010.png'],
  },
  COM006: {
    catalogId: 'COM006',
    name: 'Saco de Grãos Selado',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/saco_graos_com006.png'],
  },
  COM009: {
    catalogId: 'COM009',
    name: 'Proteína Cultivada a Vácuo',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/proteina_pouch_com009.png'],
  },
  COM017: {
    catalogId: 'COM017',
    name: 'Marmita Térmica de Manutenção',
    category: 'Ferramenta',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/marmita_com017.png'],
  },
  COM011: {
    catalogId: 'COM011',
    name: 'Verduras Hidropônicas Frescas',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/verduras_com011.png'],
  },

  // LOTE 6 — ENERGIA, EPI, SAÚDE, MECÂNICA, VESTUÁRIO, CASA, SEGURANÇA E LORE
  ENE003: {
    catalogId: 'ENE003',
    name: 'Bateria Industrial de Subestação',
    category: 'Eletrônico',
    slot: '1x2',
    tierSprites: [
      '/sprites/objetos/bateria_ene003_nv0.png',
      '/sprites/objetos/bateria_ene003_nv1.png',
    ],
  },
  ENE009: {
    catalogId: 'ENE009',
    name: 'Dínamo Manual de Emergência',
    category: 'Eletrônico',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/dinamo_ene009.png'],
  },
  ENE010: {
    catalogId: 'ENE010',
    name: 'Lâmpada Âmbar de Filamento',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/lampada_ene010.png'],
  },
  EXP001: {
    catalogId: 'EXP001',
    name: 'Mochila de Coletor Reforçada',
    category: 'Ferramenta',
    slot: '2x2',
    tierSprites: [
      '/sprites/objetos/mochila_exp001.png',
      '/sprites/objetos/mochila_exp002.png',
    ],
  },
  EXP010: {
    catalogId: 'EXP010',
    name: 'Máscara Filtrante de Coletor',
    category: 'Ferramenta',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/mascara_exp010.png'],
  },
  EXP009: {
    catalogId: 'EXP009',
    name: 'Capacete de Proteção com Farol',
    category: 'Ferramenta',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/capacete_exp009.png'],
  },
  SAU007: {
    catalogId: 'SAU007',
    name: 'Maleta de Primeiros Socorros',
    category: 'Ferramenta',
    slot: '2x1',
    tierSprites: ['/sprites/objetos/kit_medico_sau007.png'],
  },
  SAU003: {
    catalogId: 'SAU003',
    name: 'Frasco de Antisséptico',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/antisseptico_sau003.png'],
  },
  MEC014: {
    catalogId: 'MEC014',
    name: 'Manômetro Analógico de Vapor',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/manometro_mec014.png'],
  },
  MEC002: {
    catalogId: 'MEC002',
    name: 'Engrenagem de Aço e Bronze',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/engrenagem_mec002.png'],
  },
  VES001: {
    catalogId: 'VES001',
    name: 'Jaqueta Pesada de Operário',
    category: 'Ferramenta',
    slot: '2x2',
    tierSprites: [
      '/sprites/objetos/jaqueta_ves001.png',
      '/sprites/objetos/jaqueta_ves002.png',
    ],
  },
  EXP008: {
    catalogId: 'EXP008',
    name: 'Botas Reforçadas com Biqueira',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/botas_exp008.png'],
  },
  CAS008: {
    catalogId: 'CAS008',
    name: 'Ventilador Doméstico de Mesa',
    category: 'Eletrônico',
    slot: '2x1',
    tierSprites: [
      '/sprites/objetos/ventilador_cas008_nv0.png',
      '/sprites/objetos/ventilador_cas008_nv1.png',
    ],
  },
  CAS005: {
    catalogId: 'CAS005',
    name: 'Chaleira de Metal Esmaltado',
    category: 'Relíquia',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/chaleira_cas005.png'],
  },
  CAS014: {
    catalogId: 'CAS014',
    name: 'Violão Compacto de Galeria',
    category: 'Relíquia',
    slot: '1x3',
    tierSprites: ['/sprites/objetos/violao_cas014.png'],
  },
  SEG008: {
    catalogId: 'SEG008',
    name: 'Colete Balístico Desgastado',
    category: 'Ferramenta',
    slot: '2x2',
    tierSprites: ['/sprites/objetos/colete_seg008.png'],
  },
  SEG001: {
    catalogId: 'SEG001',
    name: 'Bastão de Vigilância Setorial',
    category: 'Ferramenta',
    slot: '1x3',
    tierSprites: ['/sprites/objetos/bastao_seg001.png'],
  },
  REL003: {
    catalogId: 'REL003',
    name: 'Câmera Fotográfica Analógica TLR',
    category: 'Relíquia',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/camera_rel003.png'],
  },
  MIS001: {
    catalogId: 'MIS001',
    name: 'Licença Oficial de Comércio',
    category: 'Relíquia',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/licenca_mis001.png'],
  },
  MIS015: {
    catalogId: 'MIS015',
    name: 'Caderneta do Avô Carvalho',
    category: 'Relíquia',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/caderneta_mis015.png'],
  },

  // LOTE 7 — GRAVADOR, CONSOLE PORTÁTIL, WALKIE-TALKIE S04, BÚSSOLA, ESTAÇÃO DE SOLDA, MORSA, CAMPAINHA E GALÃO
  TEC010: {
    catalogId: 'TEC010',
    name: 'Gravador de Fita Cassete',
    category: 'Relíquia',
    slot: '2x1',
    tierSprites: [
      '/sprites/objetos/gravador_tec010_nv0.png',
      '/sprites/objetos/gravador_tec010_nv1.png',
    ],
  },
  REL005: {
    catalogId: 'REL005',
    name: 'Console Portátil Pré-Guerra',
    category: 'Relíquia',
    slot: '2x1',
    tierSprites: [
      '/sprites/objetos/console_rel005_nv0.png',
      '/sprites/objetos/console_rel005_nv1.png',
    ],
  },
  TEC004: {
    catalogId: 'TEC004',
    name: 'Rádio Comunicador S04',
    category: 'Rádio',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/radio_s04_tec004.png'],
  },
  REL002: {
    catalogId: 'REL002',
    name: 'Bússola de Latão Antiga',
    category: 'Relíquia',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/bussola_rel002.png'],
  },
  FER012: {
    catalogId: 'FER012',
    name: 'Estação de Solda de Bancada',
    category: 'Ferramenta',
    slot: '2x2',
    tierSprites: ['/sprites/objetos/estacao_solda_fer012.png'],
  },
  FER010: {
    catalogId: 'FER010',
    name: 'Morsa Portátil de Bancada',
    category: 'Ferramenta',
    slot: '2x1',
    tierSprites: ['/sprites/objetos/morsa_fer010.png'],
  },
  LOJ011: {
    catalogId: 'LOJ011',
    name: 'Campainha de Balcão',
    category: 'Ferramenta',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/campainha_loj011.png'],
  },
  INF002: {
    catalogId: 'INF002',
    name: 'Galão Selado de Água',
    category: 'Componente',
    slot: '2x1',
    tierSprites: ['/sprites/objetos/galao_agua_inf002.png'],
  },

  // LOTE 8 — FERRAMENTAS MANUAIS, LIMPEZA & OPERAÇÃO DA LOJA
  LOJ009: {
    catalogId: 'LOJ009',
    name: 'Prancheta de Tarefas do Dia',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/prancheta_loj009.png'],
  },
  INF009: {
    catalogId: 'INF009',
    name: 'Medidor de Qualidade do Ar',
    category: 'Eletrônico',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/medidor_ar_inf009.png'],
  },
  FER003: {
    catalogId: 'FER003',
    name: 'Chave de Fenda de Oficina',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/chave_fenda_fer003.png'],
  },
  FER004: {
    catalogId: 'FER004',
    name: 'Chave Phillips Isolada',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/chave_phillips_fer004.png'],
  },
  FER005: {
    catalogId: 'FER005',
    name: 'Chave Combinada de Boca e Estrela',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/chave_combinada_fer005.png'],
  },
  FER006: {
    catalogId: 'FER006',
    name: 'Alicate Universal de Bancada',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/alicate_fer006.png'],
  },
  FER014: {
    catalogId: 'FER014',
    name: 'Escova Metálica de Oficina',
    category: 'Ferramenta',
    slot: '1x2',
    tierSprites: ['/sprites/objetos/escova_metalica_fer014.png'],
  },
  FER015: {
    catalogId: 'FER015',
    name: 'Pano de Limpeza de Microfibra',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/pano_limpeza_fer015.png'],
  },
  FER016: {
    catalogId: 'FER016',
    name: 'Frasco de Solução Técnica Limpadora',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/solucao_limpeza_fer016.png'],
  },
  LOJ012: {
    catalogId: 'LOJ012',
    name: 'Bandeja Metálica de Recebimento',
    category: 'Ferramenta',
    slot: '2x1',
    tierSprites: ['/sprites/objetos/bandeja_loj012.png'],
  },
  LOJ002: {
    catalogId: 'LOJ002',
    name: 'Rolo de Etiquetas de Preço',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/rolo_etiquetas_loj002.png'],
  },
  LOJ007: {
    catalogId: 'LOJ007',
    name: 'Fita de Lacre Industrial',
    category: 'Componente',
    slot: '1x1',
    tierSprites: ['/sprites/objetos/fita_lacre_loj007.png'],
  },
};

/**
 * Pick the appropriate tier sprite index based on item condition.
 */
export function selectTierSprite(sprites: string[], condition: ItemCondition = 'worn'): string {
  if (!sprites || sprites.length === 0) return '/sprites/objetos/radio_nv1.png';
  if (sprites.length === 1) return sprites[0];
  if (sprites.length === 2) {
    return condition === 'broken' ? sprites[0] : sprites[1];
  }
  if (sprites.length === 3) {
    if (condition === 'broken') return sprites[0];
    if (condition === 'mint') return sprites[2];
    return sprites[1];
  }
  // 4 tiers (nv0, nv1, nv2, nv3)
  if (condition === 'broken') return sprites[0];
  if (condition === 'worn') return sprites[1];
  if (condition === 'good') return sprites[2];
  return sprites[3];
}

/**
 * Resolve catalog definition from an InventoryItem or name/category.
 */
export function resolveCatalogDef(item?: Partial<InventoryItem> | null, fallbackCategory?: string): CatalogSpriteDef {
  if (item?.catalogId && CATALOG_SPRITE_DEFS[item.catalogId]) {
    return CATALOG_SPRITE_DEFS[item.catalogId];
  }

  const nm = (item?.name || '').toLowerCase();
  if (nm) {
    if (nm.includes('s04') || nm.includes('walkie')) return CATALOG_SPRITE_DEFS.TEC004;
    if (nm.includes('rádio') || nm.includes('radio') || nm.includes('transceptor')) return CATALOG_SPRITE_DEFS.TEC001;
    if (nm.includes('notebook') || nm.includes('getac') || nm.includes('pc') || nm.includes('computador')) return CATALOG_SPRITE_DEFS.TEC002;
    if (nm.includes('fenda')) return CATALOG_SPRITE_DEFS.FER003;
    if (nm.includes('phillips')) return CATALOG_SPRITE_DEFS.FER004;
    if (nm.includes('combinada')) return CATALOG_SPRITE_DEFS.FER005;
    if (nm.includes('alicate')) return CATALOG_SPRITE_DEFS.FER006;
    if (nm.includes('escova')) return CATALOG_SPRITE_DEFS.FER014;
    if (nm.includes('pano')) return CATALOG_SPRITE_DEFS.FER015;
    if (nm.includes('solução') || nm.includes('solucao')) return CATALOG_SPRITE_DEFS.FER016;
    if (nm.includes('bandeja')) return CATALOG_SPRITE_DEFS.LOJ012;
    if (nm.includes('rolo de etiqueta')) return CATALOG_SPRITE_DEFS.LOJ002;
    if (nm.includes('lacre')) return CATALOG_SPRITE_DEFS.LOJ007;
    if (nm.includes('prancheta')) return CATALOG_SPRITE_DEFS.LOJ009;
    if (nm.includes('qualidade do ar') || nm.includes('medidor de ar')) return CATALOG_SPRITE_DEFS.INF009;
    if (nm.includes('grifo') || nm.includes('chave')) return CATALOG_SPRITE_DEFS.FER008;
    if (nm.includes('lanterna')) return CATALOG_SPRITE_DEFS.TEC018;
    if (nm.includes('multímetro') || nm.includes('multimetro') || nm.includes('dosímetro') || nm.includes('dosimetro')) return CATALOG_SPRITE_DEFS.FER019;
    if (nm.includes('gravador') || nm.includes('fita')) return CATALOG_SPRITE_DEFS.TEC010;
    if (nm.includes('console') || nm.includes('game')) return CATALOG_SPRITE_DEFS.REL005;
    if (nm.includes('relógio') || nm.includes('relogio')) return CATALOG_SPRITE_DEFS.REL001;
    if (nm.includes('bússola') || nm.includes('bussola')) return CATALOG_SPRITE_DEFS.REL002;
    if (nm.includes('câmera') || nm.includes('camera')) return CATALOG_SPRITE_DEFS.REL003;
    if (nm.includes('óculos') || nm.includes('oculos') || nm.includes('nvg')) return CATALOG_SPRITE_DEFS.EXP011;
    if (nm.includes('sifão') || nm.includes('sifao') || nm.includes('osmose')) return CATALOG_SPRITE_DEFS.INF005;
    if (nm.includes('bateria')) return CATALOG_SPRITE_DEFS.ENE003;
    if (nm.includes('dínamo') || nm.includes('dinamo')) return CATALOG_SPRITE_DEFS.ENE009;
    if (nm.includes('lâmpada') || nm.includes('lampada')) return CATALOG_SPRITE_DEFS.ENE010;
    if (nm.includes('ventilador')) return CATALOG_SPRITE_DEFS.CAS008;
    if (nm.includes('chaleira')) return CATALOG_SPRITE_DEFS.CAS005;
    if (nm.includes('violão') || nm.includes('violao')) return CATALOG_SPRITE_DEFS.CAS014;
    if (nm.includes('caneca')) return CATALOG_SPRITE_DEFS.BEB001;
    if (nm.includes('uísque') || nm.includes('uisque')) return CATALOG_SPRITE_DEFS.BEB011;
    if (nm.includes('destilado')) return CATALOG_SPRITE_DEFS.BEB012;
    if (nm.includes('refrigerante')) return CATALOG_SPRITE_DEFS.BEB013;
    if (nm.includes('suco')) return CATALOG_SPRITE_DEFS.BEB009;
    if (nm.includes('térmica') || nm.includes('termica')) return CATALOG_SPRITE_DEFS.BEB010;
    if (nm.includes('cigarro') || nm.includes('silver creek') || nm.includes('maço')) return CATALOG_SPRITE_DEFS.CLN001;
    if (nm.includes('placa') || nm.includes('circuito')) return CATALOG_SPRITE_DEFS.SUC008;
    if (nm.includes('fusível') || nm.includes('fusivel') || nm.includes('relé') || nm.includes('rele')) return CATALOG_SPRITE_DEFS.ELE003;
    if (nm.includes('cobre') || nm.includes('bobina') || nm.includes('fio')) return CATALOG_SPRITE_DEFS.SUC003;
    if (nm.includes('parafuso')) return CATALOG_SPRITE_DEFS.SUC001;
    if (nm.includes('manômetro') || nm.includes('manometro')) return CATALOG_SPRITE_DEFS.MEC014;
    if (nm.includes('engrenagem')) return CATALOG_SPRITE_DEFS.MEC002;
    if (nm.includes('máscara') || nm.includes('mascara')) return CATALOG_SPRITE_DEFS.EXP010;
    if (nm.includes('capacete')) return CATALOG_SPRITE_DEFS.EXP009;
    if (nm.includes('bota')) return CATALOG_SPRITE_DEFS.EXP008;
    if (nm.includes('jaqueta') || nm.includes('casaco')) return CATALOG_SPRITE_DEFS.VES001;
    if (nm.includes('colete')) return CATALOG_SPRITE_DEFS.SEG008;
    if (nm.includes('bastão') || nm.includes('bastao')) return CATALOG_SPRITE_DEFS.SEG001;
    if (nm.includes('socorros') || nm.includes('médico') || nm.includes('medico')) return CATALOG_SPRITE_DEFS.SAU007;
    if (nm.includes('antisséptico') || nm.includes('antisseptico')) return CATALOG_SPRITE_DEFS.SAU003;
    if (nm.includes('morsa')) return CATALOG_SPRITE_DEFS.FER010;
    if (nm.includes('estação de solda') || nm.includes('estacao de solda')) return CATALOG_SPRITE_DEFS.FER012;
    if (nm.includes('solda')) return CATALOG_SPRITE_DEFS.FER011;
    if (nm.includes('scanner')) return CATALOG_SPRITE_DEFS.FER002;
    if (nm.includes('lupa')) return CATALOG_SPRITE_DEFS.FER001;
    if (nm.includes('etiquetadora')) return CATALOG_SPRITE_DEFS.FER017;
    if (nm.includes('embaladora')) return CATALOG_SPRITE_DEFS.FER018;
    if (nm.includes('campainha')) return CATALOG_SPRITE_DEFS.LOJ011;
    if (nm.includes('galão') || nm.includes('galao')) return CATALOG_SPRITE_DEFS.INF002;
    if (nm.includes('água') || nm.includes('agua')) return CATALOG_SPRITE_DEFS.INF001;
    if (nm.includes('caderneta') || nm.includes('diário')) return CATALOG_SPRITE_DEFS.MIS015;
    if (nm.includes('licença') || nm.includes('alvará')) return CATALOG_SPRITE_DEFS.MIS001;
  }

  const cat = (item?.category || fallbackCategory || '').toLowerCase();
  if (cat.includes('rádio') || cat.includes('radio')) return CATALOG_SPRITE_DEFS.TEC001;
  if (cat.includes('ferramenta')) return CATALOG_SPRITE_DEFS.FER008;
  if (cat.includes('relíquia') || cat.includes('reliquia')) return CATALOG_SPRITE_DEFS.REL001;
  if (cat.includes('componente')) return CATALOG_SPRITE_DEFS.SUC008;
  return CATALOG_SPRITE_DEFS.TEC002;
}

export function getItemSpriteUrl(item?: Partial<InventoryItem> | null, fallbackCategory?: string): string {
  if (item?.tierSprites && item.tierSprites.length > 0) {
    return selectTierSprite(item.tierSprites, item.condition || 'worn');
  }
  const def = resolveCatalogDef(item, fallbackCategory);
  return selectTierSprite(def.tierSprites, item?.condition || 'worn');
}

export function getItemSlotSize(item?: Partial<InventoryItem> | null, fallbackCategory?: string): SlotSize {
  if (item?.slot) return item.slot;
  return resolveCatalogDef(item, fallbackCategory).slot;
}

// HTMLImageElement Cache for real-time Canvas 2D drawing (Inspection Mat & Vitrine)
const imageCache: Record<string, HTMLImageElement> = {};

export function getCachedSpriteImage(url: string): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  if (imageCache[url]) {
    return imageCache[url].complete && imageCache[url].naturalWidth > 0 ? imageCache[url] : null;
  }
  const img = new Image();
  img.src = url;
  imageCache[url] = img;
  return null;
}

// Preload all 94 sprites on startup so Canvas draws them without flicker
if (typeof window !== 'undefined') {
  Object.values(CATALOG_SPRITE_DEFS).forEach((def) => {
    def.tierSprites.forEach((url) => {
      if (!imageCache[url]) {
        const img = new Image();
        img.src = url;
        imageCache[url] = img;
      }
    });
  });
}
