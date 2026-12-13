import type {
  BulletinItem,
  ClientDealEntry,
  ClientEncounter,
  DailyStats,
  DailyTask,
  GameState,
  InventoryItem,
  ItemCondition,
  NpcAffinityTier,
  NpcRelationship,
  OwnedProperty,
} from './types';
import { maybeInjectStolenItems } from '../engine/inspectionEngine';

export * from '../engine/tradeEngine';

export const SAVE_STORAGE_KEY = 'undermarket_setor07_save_v2';

export const COFFEE_CONFIG = {
  staminaGain: 18,
  maxSipsPerDay: 2,
} as const;

export const DEFAULT_DAILY_STATS: DailyStats = {
  repairedToday: 0,
  soldToday: 0,
  boughtPartsToday: 0,
  inspectedToday: 0,
  preparedToday: 0,
};

export const CONDITION_MULTIPLIER: Record<ItemCondition, number> = {
  broken: 0.48,
  worn: 0.78,
  good: 1.05,
  mint: 1.38,
};

export interface DistrictNode {
  number: number;
  name: string;
  role: string;
  status: 'active' | 'building';
  note?: string;
}

export const NOVA_LIBERDADE_DISTRICTS: DistrictNode[] = [
  {
    number: 1,
    name: 'Distrito 1',
    role: 'Armazéns, abastecimento, alimentos e casas simples',
    status: 'building',
  },
  {
    number: 2,
    name: 'Distrito 2',
    role: 'Moradias e prédios de gerenciamento administrativo',
    status: 'building',
  },
  {
    number: 3,
    name: 'Distrito 3',
    role: 'Coração comercial: prédios de 2–4 andares, lojas, praça verde com estátua, barracas de comida, ferro-velho e oficina',
    status: 'active',
    note: 'Maior cenário · plantações suspensas · luz natural por túneis · 2 elevadores (Meio e Final) + Mini Trem D3↔D4',
  },
  {
    number: 4,
    name: 'Distrito 4',
    role: 'Residencial familiar (classe média: comerciantes e militares), praças, bares, consultórios públicos, administração e cinema',
    status: 'active',
    note: 'Casa herdada do avô Carvalho',
  },
  {
    number: 5,
    name: 'Distrito 5',
    role: 'Segurança, hospital, laboratório, fábricas e construção',
    status: 'building',
    note: 'Separação física entre os Distritos 4 e 6',
  },
  {
    number: 6,
    name: 'Distrito 6',
    role: 'Maior zona popular, moradias, comércio, praças e bares',
    status: 'building',
  },
  {
    number: 7,
    name: 'Distrito 7',
    role: 'Maquinários e infraestrutura pesada',
    status: 'building',
  },
];

export const BULLETINS: BulletinItem[] = [
  {
    id: 'bol-01',
    date: 'Dia 01 · Boletim Municipal D03',
    headline: 'Oscilação na rede de relés aumenta procura por rádios portáteis',
    summary: 'Equipes de manutenção e moradores do Distrito 3 buscam rádios funcionais para comunicação entre túneis.',
    sector: 'Distrito 3',
    durationDays: 3,
    affectedCategory: 'Rádio',
    multiplier: 1.25,
    explanation: 'Demanda ativa: itens da categoria Rádio recebem +25% no valor de referência.',
  },
  {
    id: 'bol-02',
    date: 'Dia 02 · Aviso da Doca',
    headline: 'Caravana de suprimentos chega com foco em ferramentas de bancada',
    summary: 'Coletores procuram instrumentos revisados e embalados antes da próxima subida.',
    sector: 'Distrito 3',
    durationDays: 2,
    affectedCategory: 'Ferramenta',
    multiplier: 1.2,
    explanation: 'Demanda ativa: itens da categoria Ferramenta recebem +20% no valor de referência.',
  },
  {
    id: 'bol-03',
    date: 'Dia 03 · Fiscalização Distrital',
    headline: 'Aumento de inspeções em eletrônicos reaproveitados',
    summary: 'Compradores exigem eletrônicos escaneados e com etiqueta clara de procedência.',
    sector: 'Distrito 3',
    durationDays: 3,
    affectedCategory: 'Eletrônico',
    multiplier: 1.22,
    explanation: 'Demanda ativa: Eletrônicos etiquetados e escaneados têm +22% de procura.',
  },
  {
    id: 'bol-blackout',
    date: 'EMERGÊNCIA · Apagão Geral D03',
    headline: 'APAGÃO GERAL: Sobrecarga na subestação apaga os refletores do Distrito 3',
    summary: 'A rede de energia subterrânea entrou em colapso. Moradores e técnicos buscam rádios, lanternas e ferramentas.',
    sector: 'Distrito 3',
    durationDays: 2,
    affectedCategory: 'Ferramenta',
    multiplier: 1.45,
    explanation: 'Apagão ativo: demanda extrema por Ferramentas e Rádios (+45% no valor de referência).',
  },
];

export function getActiveBulletin(state: GameState): BulletinItem {
  return BULLETINS.find((b) => b.id === state.activeBulletinId) || BULLETINS[0];
}

export function computeItemValue(item: InventoryItem, bulletin?: BulletinItem): { total: number; reasons: string[] } {
  const reasons: string[] = [];
  let value = item.baseValue * CONDITION_MULTIPLIER[item.condition];
  reasons.push(`Base Cr$ ${item.baseValue} × estado (${Math.round(CONDITION_MULTIPLIER[item.condition] * 100)}%)`);

  if (!item.authentic) {
    value *= 0.65;
    reasons.push('Peça com sinal de adulteração (-35%)');
  }
  if (item.cleaned) {
    value *= 1.1;
    reasons.push('Limpeza externa (+10%)');
  }
  if (item.labeled) {
    value *= 1.15;
    reasons.push('Etiqueta de preço/origem (+15%)');
  }
  if (item.customBrandName) {
    value *= 1.1;
    reasons.push('Renomeação comercial (+10%)');
  }
  if (item.wrapped) {
    value *= 1.18;
    reasons.push('Embalagem protetora (+18%)');
  }
  if (bulletin && bulletin.affectedCategory === item.category) {
    value *= bulletin.multiplier;
    reasons.push(`Boletim (${item.category} +${Math.round((bulletin.multiplier - 1) * 100)}%)`);
  }

  return { total: Math.max(8, Math.round(value)), reasons };
}

export interface RepairEstimate {
  currentValue: number;
  needsRepair: boolean;
  repairCost: number;
  repairedCondition: ItemCondition;
  repairedValue: number;
  repairActionLabel: string;
}

export function computeRepairEstimate(item: InventoryItem, bulletin?: BulletinItem): RepairEstimate {
  const currentValue = computeItemValue(item, bulletin).total;
  const needsRepair = item.condition !== 'mint' || Boolean(item.internalFault);

  if (!needsRepair) {
    return {
      currentValue,
      needsRepair: false,
      repairCost: 0,
      repairedCondition: item.condition,
      repairedValue: currentValue,
      repairActionLabel: 'Sem reparo necessário',
    };
  }

  let repairCost = 10;
  let repairedCondition: ItemCondition = item.condition;
  let repairActionLabel = '1 Suprimento (Solda)';

  if (item.condition === 'broken') {
    repairCost = 16;
    repairedCondition = 'good';
    repairActionLabel = '1 Peça de reparo';
  } else if (item.condition === 'worn') {
    if (item.internalFault) {
      repairCost = 16;
      repairedCondition = 'mint';
      repairActionLabel = '1 Peça de reparo';
    } else {
      repairCost = 10;
      repairedCondition = 'good';
      repairActionLabel = '1 Suprimento (Solda)';
    }
  } else {
    // good -> mint
    repairCost = 10;
    repairedCondition = 'mint';
    repairActionLabel = '1 Suprimento (Solda)';
  }

  const repairedValue = computeItemValue(
    {
      ...item,
      condition: repairedCondition,
      repaired: true,
      internalFault: null,
    },
    bulletin,
  ).total;

  return {
    currentValue,
    needsRepair: true,
    repairCost,
    repairedCondition,
    repairedValue,
    repairActionLabel,
  };
}

export function nextCondition(c: ItemCondition): ItemCondition {
  if (c === 'broken') return 'worn';
  if (c === 'worn') return 'good';
  if (c === 'good') return 'mint';
  return 'mint';
}

export const REPUTATION_TIERS: Record<number, { pointsNeeded: number; bargainBonus: number; label: string }> = {
  1: { pointsNeeded: 100, bargainBonus: 0.0, label: '★☆☆☆☆ Loja Iniciante (Neutro)' },
  2: { pointsNeeded: 250, bargainBonus: 0.05, label: '★★☆☆☆ Loja Conhecida (+5% Barganha)' },
  3: { pointsNeeded: 500, bargainBonus: 0.10, label: '★★★☆☆ Loja Respeitada (+10% Barganha)' },
  4: { pointsNeeded: 900, bargainBonus: 0.15, label: '★★★★☆ Referência no Distrito (+15% Barganha)' },
  5: { pointsNeeded: 999999, bargainBonus: 0.20, label: '★★★★★ Mestre dos Carvalhos (+20% Barganha)' },
};

export function getReputationBargainBonus(stars: number): number {
  const safeStars = Math.max(1, Math.min(5, Math.floor(stars || 1)));
  return REPUTATION_TIERS[safeStars]?.bargainBonus ?? (safeStars - 1) * 0.05;
}

export function applyReputationDelta(
  currentStars: number,
  currentPoints: number,
  delta: number,
): { nextStars: number; nextPoints: number; pointsToNext: number; leveledUp: boolean; leveledDown: boolean; log: string } {
  let stars = Math.max(1, Math.min(5, currentStars || 1));
  let points = (currentPoints || 0) + delta;
  let leveledUp = false;
  let leveledDown = false;
  let log = '';

  if (delta > 0) {
    while (stars < 5) {
      const tierTarget = REPUTATION_TIERS[stars].pointsNeeded;
      if (points >= tierTarget) {
        points -= tierTarget;
        stars += 1;
        leveledUp = true;
      } else {
        break;
      }
    }
    if (leveledUp) {
      log = `Sua reputação aumentou para ${stars} ESTRELAS! Bônus de barganha agora é +${Math.round(getReputationBargainBonus(stars) * 100)}%!`;
    } else {
      log = `+${delta} pts de Reputação (${points}/${REPUTATION_TIERS[stars].pointsNeeded})`;
    }
  } else if (delta < 0) {
    if (points < 0) {
      if (stars > 1) {
        stars -= 1;
        const prevTarget = REPUTATION_TIERS[stars].pointsNeeded;
        points = Math.max(0, prevTarget + points);
        leveledDown = true;
        log = `Reputação caiu para ${stars} estrelas devido a insatisfação!`;
      } else {
        points = 0;
        log = `${delta} pts de Reputação (Mínimo no nível 1)`;
      }
    } else {
      log = `${delta} pts de Reputação (${points}/${REPUTATION_TIERS[stars].pointsNeeded})`;
    }
  }

  const pointsToNext = stars >= 5 ? 0 : REPUTATION_TIERS[stars].pointsNeeded;

  return { nextStars: stars, nextPoints: points, pointsToNext, leveledUp, leveledDown, log };
}

export const INITIAL_NPC_RELATIONSHIPS: Record<string, NpcRelationship> = {
  julia_bar: {
    npcId: 'julia_bar',
    name: 'Júlia',
    profession: 'Frequentadora do Bar / Torneira Mecânica',
    district: 'Distrito 3',
    affinity: 35,
    tier: 'acquaintance',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Lembra de ver seu avô Carvalho tomando café nas tardes do Distrito 3.'],
  },
  lisa_muller: {
    npcId: 'lisa_muller',
    name: 'Lisa Muller',
    profession: 'Moradora do Distrito 03',
    district: 'Distrito 3',
    affinity: 32,
    tier: 'acquaintance',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Sabe que o Box 07 foi reaberto recentemente.'],
  },
  marcus_coletor: {
    npcId: 'marcus_coletor',
    name: 'Marcus',
    profession: 'Coletor de Sucata',
    district: 'Distrito 3',
    affinity: 28,
    tier: 'acquaintance',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Desconfia de comerciantes que não entendem de solda.'],
  },
  lucia_sup: {
    npcId: 'lucia_sup',
    name: 'Lúcia',
    profession: 'Coletora de Superfície',
    district: 'Distrito 3',
    affinity: 30,
    tier: 'acquaintance',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Trabalha com cargas salgadas da doca de Lago Verde.'],
  },
  joao_lixao: {
    npcId: 'joao_lixao',
    name: 'João',
    profession: 'Catador do Lixão',
    district: 'Distrito 3',
    affinity: 20,
    tier: 'stranger',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Separa fios e bobinas nos dutos de descarte.'],
  },
  guarda_distrito: {
    npcId: 'guarda_distrito',
    name: 'Sgt. Braga',
    profession: 'Guarda da Segurança Distrital',
    district: 'Distrito 3',
    affinity: 25,
    tier: 'stranger',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Fiscaliza licenças e toques de recolher no Elevador Central.'],
  },
  mendigo_subsolo: {
    npcId: 'mendigo_subsolo',
    name: 'Tião da Sucata',
    profession: 'Sobrevivente Veterano',
    district: 'Distrito 3',
    affinity: 20,
    tier: 'stranger',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Veterano das tuneladoras de 2038 sobrevivendo nos tubos de vapor.'],
  },
  vendedora_comida: {
    npcId: 'vendedora_comida',
    name: 'Dona Marlene',
    profession: 'Cozinheira da Praça',
    district: 'Distrito 3',
    affinity: 35,
    tier: 'acquaintance',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Serve caldo de peixe das caravanas de Lago Verde na feira.'],
  },
  seu_valter: {
    npcId: 'seu_valter',
    name: 'Seu Valter',
    profession: 'Arquivista de Túnel',
    district: 'Distrito 3',
    affinity: 50,
    tier: 'friendly',
    metOnStreet: false,
    invitedToShop: true,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Amigo de longa data do seu avô Carvalho. Valoriza peças originais.'],
  },
  maria_bar: {
    npcId: 'maria_bar',
    name: 'Maria',
    profession: 'Comerciante / Frequentadora do Bar',
    district: 'Distrito 3',
    affinity: 25,
    tier: 'stranger',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Negocia válvulas e baterias entre o Distrito 3 e o Distrito 4.'],
  },
  beto_linha: {
    npcId: 'beto_linha',
    name: 'Beto',
    profession: 'Técnico de Linha',
    district: 'Distrito 3',
    affinity: 30,
    tier: 'acquaintance',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Manutenção dos trilhos do mini trem subterrâneo.'],
  },
  nadia_mensageira: {
    npcId: 'nadia_mensageira',
    name: 'Nadia',
    profession: 'Mensageira dos Dutos',
    district: 'Distrito 3',
    affinity: 30,
    tier: 'acquaintance',
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 0,
    memories: ['Leva mensagens e cartas lacradas entre os distritos.'],
  },
};

export function computeAffinityTier(affinity: number): {
  tier: NpcAffinityTier;
  label: string;
  color: string;
  bargainBonus: number;
} {
  if (affinity >= 90) return { tier: 'partner', label: 'Parceiro Fiel', color: '#58E088', bargainBonus: 0.10 };
  if (affinity >= 70) return { tier: 'trusted', label: 'Confiança Alta', color: '#57C8C5', bargainBonus: 0.07 };
  if (affinity >= 45) return { tier: 'friendly', label: 'Amigável', color: '#FCD34D', bargainBonus: 0.04 };
  if (affinity >= 20) return { tier: 'acquaintance', label: 'Conhecido', color: '#E29A3C', bargainBonus: 0.00 };
  return { tier: 'stranger', label: 'Estranho', color: '#9CA3AF', bargainBonus: -0.05 };
}

export function recordNpcRelationshipMemory(
  relationships: Record<string, NpcRelationship>,
  npcId: string,
  affinityDelta: number,
  memoryText: string,
  options?: { invitedToShop?: boolean; metOnStreet?: boolean; dealAmount?: number },
): { updatedRelationships: Record<string, NpcRelationship>; log: string } {
  const existing = relationships[npcId] || {
    npcId,
    name: 'Cidadão',
    profession: 'Morador',
    district: 'Distrito 3',
    affinity: 25,
    tier: 'stranger' as const,
    metOnStreet: false,
    invitedToShop: false,
    dealsCompleted: 0,
    totalSpentWithPlayer: 0,
    lastInteractionDay: 1,
    memories: [],
  };

  const nextAffinity = Math.max(0, Math.min(100, existing.affinity + affinityDelta));
  const tierInfo = computeAffinityTier(nextAffinity);
  const nextMemories = memoryText
    ? [memoryText, ...(existing.memories || []).filter((m) => m !== memoryText)].slice(0, 6)
    : existing.memories;

  const updated: NpcRelationship = {
    ...existing,
    affinity: nextAffinity,
    tier: tierInfo.tier,
    metOnStreet: options?.metOnStreet !== undefined ? options.metOnStreet : existing.metOnStreet,
    invitedToShop: options?.invitedToShop !== undefined ? options.invitedToShop : existing.invitedToShop,
    dealsCompleted: existing.dealsCompleted + (options?.dealAmount !== undefined ? 1 : 0),
    totalSpentWithPlayer: existing.totalSpentWithPlayer + (options?.dealAmount || 0),
    memories: nextMemories,
  };

  const log = affinityDelta > 0
    ? `Afinidade com ${existing.name} subiu (+${affinityDelta}%) · ${tierInfo.label}`
    : affinityDelta < 0
      ? `Afinidade com ${existing.name} caiu (${affinityDelta}%)`
      : '';

  return {
    updatedRelationships: {
      ...relationships,
      [npcId]: updated,
    },
    log,
  };
}

export const BACKPACK_CONFIG = {
  1: { name: 'Bolsa de Lona Simples', capacity: 6, upgradeCost: 0 },
  2: { name: 'Mochila de Coletor Robusta', capacity: 12, upgradeCost: 150 },
  3: { name: 'Mochila Tática de Campanha', capacity: 20, upgradeCost: 280 },
} as const;

export function createDefaultState(): GameState {
  return {
    playerName: 'Jovem Herdeiro',
    playerAge: 19,
    playerAppearance: {
      skinTone: 'quente',
      hairStyle: 'topete',
      hairColor: 'castanho',
      faceShape: 'quadrado',
      bodyBuild: 'medio',
      height: 'padrao',
      jacketColor: 'oliva',
      accessory: 'nenhum',
    },
    shopName: 'LOJA DO AVÔ · BOX 07',
    setupDone: false,
    day: 1,
    hour: 9,
    minute: 0,
    rentPerDay: 65,
    money: 320,
    parts: 3,
    supplies: 4,
    stamina: 100,
    maxStamina: 100,
    tired: false,
    coffeeSipsToday: 0,
    language: 'pt-BR',
    tools: {
      lupa: true,
      scanner: false,
      limpador: true,
      solda: false,
      kitReparo: false,
      etiquetadora: false,
      embaladora: false,
    },
    licenses: {
      comercial: true,
      eletronicos: false,
      reparo: false,
    },
    activeBulletinId: BULLETINS[0].id,
    shopOpen: true,
    radioOn: true,
    // Inviolable rule: Vitrine starts COMPLETELY EMPTY!
    // Inventory starts with inherited grandfather items in stock (not in vitrine).
    inventory: [
      {
        id: 'heirloom-radio',
        catalogId: 'TEC001',
        slot: '2x1',
        name: 'Rádio Transceptor Voz do Duto (Do Avô)',
        category: 'Rádio',
        origin: 'Distrito 3 · Herança',
        condition: 'worn',
        externalWear: 'Poeira mineral na grade e dial arranhado.',
        internalFault: 'Contato de bateria oxidado',
        authentic: true,
        baseValue: 135,
        inVitrine: false,
        listedPrice: 135,
        inspectedLupa: false,
        scanned: false,
        cleaned: false,
        repaired: false,
        labeled: false,
        wrapped: false,
        acquisitionCost: 0,
        serviceCost: 0,
      },
      {
        id: 'heirloom-journal',
        catalogId: 'MIS015',
        slot: '1x1',
        name: 'Caderneta do Avô Carvalho',
        category: 'Relíquia',
        origin: 'Distrito 3 · Herança',
        condition: 'good',
        externalWear: 'Capa de couro costurado com brasão de folha de carvalho.',
        internalFault: null,
        authentic: true,
        baseValue: 180,
        inVitrine: false,
        listedPrice: 180,
        inspectedLupa: true,
        scanned: true,
        cleaned: true,
        repaired: false,
        labeled: false,
        wrapped: false,
        prefersOriginal: true,
        acquisitionCost: 0,
        serviceCost: 0,
      },
    ],
    backpackTier: 1,
    backpackInventory: [],
    soldCount: 0,
    repairedCount: 0,
    dailyStats: { ...DEFAULT_DAILY_STATS },
    lastSummary: null,
    blackoutActive: false,
    reputationStars: 1,
    reputationPoints: 0,
    reputationPointsToNext: 100,
    properties: INITIAL_PROPERTIES.map(p => ({ ...p })),
    npcRelationships: { ...INITIAL_NPC_RELATIONSHIPS },
    activeLoans: [],
    hiddenStashUnlocked: false,
    guardHeat: 0,
    wantedAlert: null,
    lastInspectionDay: 0,
    dealsSinceInspection: 0,
  };
}

export const INITIAL_PROPERTIES: OwnedProperty[] = [
  {
    id: 'box_08',
    name: 'Box 08 · Galeria Sul',
    type: 'shop',
    district: 'Distrito 3',
    cost: 350,
    incomePerHour: 14,
    level: 1,
    upgradeCost: 200,
    owned: false,
    description: 'Pequeno box comercial de eletrônicos usados com fluxo constante.',
  },
  {
    id: 'loja_galeria_norte',
    name: 'Galeria Norte · Loja 02',
    type: 'shop',
    district: 'Distrito 3',
    cost: 850,
    incomePerHour: 35,
    level: 1,
    upgradeCost: 450,
    owned: false,
    description: 'Ponto comercial movimentado para venda de rádios e relíquias.',
  },
  {
    id: 'armazem_doca',
    name: 'Armazém de Sucata · Doca',
    type: 'warehouse',
    district: 'Distrito 3',
    cost: 1400,
    incomePerHour: 60,
    level: 1,
    upgradeCost: 750,
    owned: false,
    description: 'Galpão de estocagem de peças vindas das caravanas do Lago Verde.',
  },
  {
    id: 'apartamento_arcos',
    name: 'Apartamento Executivo · Ed. Arcos',
    type: 'apartment',
    district: 'Distrito 3',
    cost: 2500,
    incomePerHour: 110,
    level: 1,
    upgradeCost: 1200,
    owned: false,
    description: 'Moradia de alto padrão com gerador autônomo e segurança.',
  },
  {
    id: 'oficina_mecanica',
    name: 'Oficina Automatizada · Subsolo',
    type: 'factory',
    district: 'Distrito 3',
    cost: 4200,
    incomePerHour: 185,
    level: 1,
    upgradeCost: 2000,
    owned: false,
    description: 'Mini fábrica subterrânea gerando peças e solda automaticamente.',
  },
];

export const SCRAPYARD_LOTS: Array<Omit<InventoryItem, 'id' | 'inVitrine' | 'listedPrice' | 'inspectedLupa' | 'scanned' | 'cleaned' | 'repaired' | 'labeled' | 'wrapped'> & { cost: number }> = [
  {
    catalogId: 'TEC004',
    slot: '1x2',
    name: 'Rádio Comunicador S04',
    category: 'Rádio',
    origin: 'Corredor Norte',
    condition: 'broken',
    externalWear: 'Carcaça verde-oliva riscada e antena torta.',
    internalFault: 'Solda solta no alto-falante',
    authentic: true,
    baseValue: 135,
    cost: 54,
  },
  {
    catalogId: 'TEC018',
    slot: '1x2',
    name: 'Lanterna de Sinalização',
    category: 'Ferramenta',
    origin: 'Registro de Superfície',
    condition: 'broken',
    externalWear: 'Lente frontal trincada e fuligem térmica.',
    internalFault: 'Chave seletora oxidada',
    authentic: true,
    baseValue: 110,
    cost: 48,
  },
  {
    catalogId: 'FER019',
    slot: '2x1',
    name: 'Multímetro de Bancada',
    category: 'Ferramenta',
    origin: 'Oficina Desativada',
    condition: 'broken',
    externalWear: 'Visor analógico trincado e ponteira exposta.',
    internalFault: 'Bobina interna descalibrada',
    authentic: true,
    baseValue: 145,
    cost: 62,
  },
  {
    catalogId: 'TEC001',
    slot: '2x1',
    name: 'Rádio Transceptor Voz do Duto',
    category: 'Rádio',
    origin: 'Subestação D03',
    condition: 'broken',
    externalWear: 'Grade amassada e dial escuro sem luz.',
    internalFault: 'Capacitor de sintonia estufado',
    authentic: true,
    baseValue: 160,
    cost: 68,
  },
  {
    catalogId: 'TEC002',
    slot: '2x2',
    name: 'Notebook Militar Getac 88',
    category: 'Eletrônico',
    origin: 'Depósito do Distrito 5',
    condition: 'broken',
    externalWear: 'Carcaça blindada arranhada e tela apagada.',
    internalFault: 'Trilha de alimentação rompida',
    authentic: true,
    baseValue: 240,
    cost: 105,
  },
  {
    catalogId: 'FER008',
    slot: '1x3',
    name: 'Chave Grifo Tuneladora MK-IV',
    category: 'Ferramenta',
    origin: 'Galeria de Escavação D07',
    condition: 'broken',
    externalWear: 'Ferrugem pesada na mandíbula e cabo com pano sujo.',
    internalFault: 'Rosca sem-fim travada',
    authentic: true,
    baseValue: 155,
    cost: 64,
  },
  {
    catalogId: 'EXP011',
    slot: '2x1',
    name: 'Óculos Táticos Visão Noturna NVG',
    category: 'Eletrônico',
    origin: 'Patrulha de Superfície',
    condition: 'broken',
    externalWear: 'Lente esquerda trincada e tira ressecada.',
    internalFault: 'Tubo intensificador com mau contato',
    authentic: false,
    baseValue: 230,
    cost: 92,
  },
  {
    catalogId: 'INF005',
    slot: '1x2',
    name: 'Sifão Portátil Osmose-X',
    category: 'Ferramenta',
    origin: 'Duto de Água D01',
    condition: 'broken',
    externalWear: 'Tubo acrílico turvo com lodo e fita.',
    internalFault: 'Membrana filtrante saturada',
    authentic: true,
    baseValue: 150,
    cost: 60,
  },
  {
    catalogId: 'ENE003',
    slot: '1x2',
    name: 'Bateria Industrial de Subestação',
    category: 'Eletrônico',
    origin: 'Casa de Bombas D07',
    condition: 'broken',
    externalWear: 'Crosta de ácido esverdeado nos bornes.',
    internalFault: 'Célula sulfatada sem carga',
    authentic: true,
    baseValue: 140,
    cost: 56,
  },
  {
    catalogId: 'CAS008',
    slot: '2x1',
    name: 'Ventilador Doméstico de Mesa',
    category: 'Eletrônico',
    origin: 'Bloco Residencial D06',
    condition: 'broken',
    externalWear: 'Grade torta e pá metálica amassada.',
    internalFault: 'Escova do motor queimada',
    authentic: true,
    baseValue: 125,
    cost: 52,
  },
  {
    catalogId: 'TEC010',
    slot: '2x1',
    name: 'Gravador de Fita Cassete',
    category: 'Relíquia',
    origin: 'Arquivo Antigo D02',
    condition: 'broken',
    externalWear: 'Fita magnética embolada saindo da tampa.',
    internalFault: 'Correia de tração arrebentada',
    authentic: true,
    baseValue: 165,
    cost: 68,
  },
  {
    catalogId: 'REL005',
    slot: '2x1',
    name: 'Console Portátil Pré-Guerra',
    category: 'Relíquia',
    origin: 'Ruínas da Superfície',
    condition: 'broken',
    externalWear: 'Tela LCD trincada e botão faltando.',
    internalFault: 'Flat cable oxidado',
    authentic: true,
    baseValue: 210,
    cost: 86,
  },
  {
    catalogId: 'INF009',
    slot: '1x1',
    name: 'Medidor de Qualidade do Ar',
    category: 'Eletrônico',
    origin: 'Túnel de Ventilação D07',
    condition: 'worn',
    externalWear: 'Poeira mineral na grade de latão.',
    internalFault: 'Sensor de gás descalibrado',
    authentic: true,
    baseValue: 150,
    cost: 62,
  },
  {
    catalogId: 'FER006',
    slot: '1x2',
    name: 'Alicate Universal de Bancada',
    category: 'Ferramenta',
    origin: 'Oficina Central D03',
    condition: 'worn',
    externalWear: 'Cabos isolados com marcas de graxa.',
    internalFault: 'Pino central duro',
    authentic: true,
    baseValue: 95,
    cost: 42,
  },
  {
    catalogId: 'FER005',
    slot: '1x2',
    name: 'Chave Combinada de Boca e Estrela',
    category: 'Ferramenta',
    origin: 'Casa de Máquinas D07',
    condition: 'worn',
    externalWear: 'Oxidação superficial no aço forjado.',
    internalFault: null,
    authentic: true,
    baseValue: 90,
    cost: 38,
  },
];

export const DOCK_SUPPLIES = [
  { id: 'parts-pack', name: 'Caixa com 3 Peças de Reparo', cost: 48, parts: 3, supplies: 0, spriteUrl: '/sprites/objetos/caixa_loj005.png' },
  { id: 'supplies-pack', name: 'Kit de Solda e Limpeza (+4 Suprimentos)', cost: 38, parts: 0, supplies: 4, spriteUrl: '/sprites/objetos/cobre_suc003.png' },
  { id: 'combo-pack', name: 'Lote da Doca (2 Peças + 3 Suprimentos)', cost: 58, parts: 2, supplies: 3, spriteUrl: '/sprites/objetos/parafusos_suc001.png' },
];

export const DUMP_FINDS: Array<Omit<InventoryItem, 'id' | 'inVitrine' | 'listedPrice' | 'inspectedLupa' | 'scanned' | 'cleaned' | 'repaired' | 'labeled' | 'wrapped'>> = [
  {
    catalogId: 'TEC001',
    slot: '2x1',
    name: 'Rádio Transceptor Voz do Duto',
    category: 'Rádio',
    origin: 'Descarte Semanal',
    condition: 'broken',
    externalWear: 'Lama e ferrugem nas laterais.',
    internalFault: 'Bobina rompida',
    authentic: true,
    baseValue: 150,
  },
  {
    catalogId: 'TEC010',
    slot: '2x1',
    name: 'Gravador de Fita Cassete',
    category: 'Relíquia',
    origin: 'Abrigo Pré-Colapso',
    condition: 'broken',
    externalWear: 'Fita magnética mastigada e tampa trincada.',
    internalFault: 'Correia ressecada',
    authentic: true,
    baseValue: 160,
    prefersOriginal: true,
  },
  {
    catalogId: 'REL001',
    slot: '1x1',
    name: 'Relógio Mecânico Antigo',
    category: 'Relíquia',
    origin: 'Galeria Antiga D04',
    condition: 'broken',
    externalWear: 'Vidro trincado e ponteiro torto.',
    internalFault: 'Mola real destravada',
    authentic: true,
    baseValue: 175,
    prefersOriginal: true,
  },
  {
    catalogId: 'REL002',
    slot: '1x1',
    name: 'Bússola de Latão Antiga',
    category: 'Relíquia',
    origin: 'Expedição Superfície',
    condition: 'worn',
    externalWear: 'Zinabre no anel de latão.',
    internalFault: 'Eixo da agulha desalinhado',
    authentic: true,
    baseValue: 145,
    prefersOriginal: true,
  },
  {
    catalogId: 'REL003',
    slot: '1x2',
    name: 'Câmera Fotográfica Analógica TLR',
    category: 'Relíquia',
    origin: 'Espólio Pré-Guerra',
    condition: 'worn',
    externalWear: 'Couro ressecado e poeira nas lentes gêmeas.',
    internalFault: 'Obturador lento',
    authentic: true,
    baseValue: 195,
    prefersOriginal: true,
  },
  {
    catalogId: 'BEB001',
    slot: '1x1',
    name: 'Caneca Termo-Gole Esmaltada',
    category: 'Relíquia',
    origin: 'Cantina dos Operários',
    condition: 'broken',
    externalWear: 'Esmalte lascado e crosta de ferrugem.',
    internalFault: 'Camada térmica fissurada',
    authentic: true,
    baseValue: 95,
  },
  {
    catalogId: 'BEB011',
    slot: '1x2',
    name: 'Garrafa Uísque Reserva 2026',
    category: 'Relíquia',
    origin: 'Adega Soterrada',
    condition: 'good',
    externalWear: 'Rótulo creme intacto e lacre de cera.',
    internalFault: null,
    authentic: true,
    baseValue: 220,
    prefersOriginal: true,
  },
  {
    catalogId: 'CLN001',
    slot: '1x1',
    name: 'Maço de Cigarros Silver Creek',
    category: 'Relíquia',
    origin: 'Contrabando D05',
    condition: 'good',
    externalWear: 'Selo fiscal antigo levemente gasto.',
    internalFault: null,
    authentic: false,
    baseValue: 130,
  },
  {
    catalogId: 'SUC008',
    slot: '1x1',
    name: 'Placa de Circuito Recuperada',
    category: 'Componente',
    origin: 'Linha de Metrô',
    condition: 'worn',
    externalWear: 'Marcas de aquecimento nas trilhas de cobre.',
    internalFault: 'Capacitor cerâmico solto',
    authentic: true,
    baseValue: 95,
  },
  {
    catalogId: 'ELE003',
    slot: '1x1',
    name: 'Fusível Cerâmico Industrial',
    category: 'Componente',
    origin: 'Subestação D07',
    condition: 'worn',
    externalWear: 'Terminais de latão oxidados.',
    internalFault: 'Filamento interno fragilizado',
    authentic: true,
    baseValue: 85,
  },
  {
    catalogId: 'MEC014',
    slot: '1x1',
    name: 'Manômetro Analógico de Vapor',
    category: 'Componente',
    origin: 'Caldeira Central D07',
    condition: 'worn',
    externalWear: 'Fuligem no visor e rosca gasta.',
    internalFault: 'Mola Bourdon descalibrada',
    authentic: true,
    baseValue: 115,
  },
  {
    catalogId: 'MEC002',
    slot: '1x1',
    name: 'Engrenagem de Aço e Bronze',
    category: 'Componente',
    origin: 'Oficina de Bombas',
    condition: 'worn',
    externalWear: 'Graxa seca entre os dentes.',
    internalFault: 'Bucha central com folga',
    authentic: true,
    baseValue: 105,
  },
  {
    catalogId: 'ENE009',
    slot: '1x2',
    name: 'Dínamo Manual de Emergência',
    category: 'Eletrônico',
    origin: 'Túnel de Serviço',
    condition: 'worn',
    externalWear: 'Manivela dura e carcaça arranhada.',
    internalFault: 'Escova do rotor suja',
    authentic: true,
    baseValue: 140,
  },
  {
    catalogId: 'EXP010',
    slot: '1x1',
    name: 'Máscara Filtrante de Coletor',
    category: 'Ferramenta',
    origin: 'Posto de Subida',
    condition: 'worn',
    externalWear: 'Borracha marcada de poeira tóxica.',
    internalFault: 'Válvula lateral obstruída',
    authentic: true,
    baseValue: 130,
  },
  {
    catalogId: 'EXP009',
    slot: '1x1',
    name: 'Capacete de Proteção com Farol',
    category: 'Ferramenta',
    origin: 'Obra de Galeria D05',
    condition: 'worn',
    externalWear: 'Casco amarelo riscado.',
    internalFault: 'Fio do farol frontal frouxo',
    authentic: true,
    baseValue: 125,
  },
  {
    catalogId: 'SAU007',
    slot: '2x1',
    name: 'Maleta de Primeiros Socorros',
    category: 'Ferramenta',
    origin: 'Posto Médico D05',
    condition: 'good',
    externalWear: 'Pintura creme com leves riscos nos fechos.',
    internalFault: null,
    authentic: true,
    baseValue: 160,
  },
  {
    catalogId: 'CAS005',
    slot: '1x2',
    name: 'Chaleira de Metal Esmaltado',
    category: 'Relíquia',
    origin: 'Cozinha Comunitária D01',
    condition: 'worn',
    externalWear: 'Fundo de cobre escurecido pelo fogo.',
    internalFault: null,
    authentic: true,
    baseValue: 110,
  },
  {
    catalogId: 'CAS014',
    slot: '1x3',
    name: 'Violão Compacto de Galeria',
    category: 'Relíquia',
    origin: 'Bar Sons da Baixa D04',
    condition: 'worn',
    externalWear: 'Remendo de chapa de latão rebitada no tampo.',
    internalFault: 'Tarraxa desafinada',
    authentic: true,
    baseValue: 185,
    prefersOriginal: true,
  },
  {
    catalogId: 'VES001',
    slot: '2x2',
    name: 'Jaqueta Pesada de Operário',
    category: 'Ferramenta',
    origin: 'Vestiário Industrial D06',
    condition: 'worn',
    externalWear: 'Lona gasta nos cotovelos.',
    internalFault: 'Fecho de latão emperrado',
    authentic: true,
    baseValue: 150,
  },
  {
    catalogId: 'SEG008',
    slot: '2x2',
    name: 'Colete Balístico Desgastado',
    category: 'Ferramenta',
    origin: 'Guarita Abandonada D05',
    condition: 'worn',
    externalWear: 'Placas frontais com marcas de impacto.',
    internalFault: 'Fivela lateral trincada',
    authentic: false,
    baseValue: 215,
  },
];

const NPC_ARCHETYPES = [
  {
    relId: 'beto_linha',
    name: 'Beto',
    archetype: 'Técnico de Linha',
    coatColor: '#2d3f4a',
    skinColor: '#d99e77',
    goggles: true,
    patience: 3,
    trust: 2,
    initialMood: 74,
    urgency: 'Alta',
    prefersOriginal: false,
  },
  {
    relId: 'lucia_sup',
    name: 'Lúcia',
    archetype: 'Coletora de Superfície',
    coatColor: '#5c3c28',
    skinColor: '#c98b63',
    goggles: true,
    patience: 3,
    trust: 3,
    initialMood: 68,
    urgency: 'Média',
    prefersOriginal: false,
  },
  {
    relId: 'seu_valter',
    name: 'Seu Valter',
    archetype: 'Arquivista de Túnel',
    coatColor: '#3a3447',
    skinColor: '#e3b28e',
    goggles: false,
    patience: 3,
    trust: 2,
    initialMood: 82,
    urgency: 'Baixa',
    prefersOriginal: true,
  },
  {
    relId: 'nadia_mensageira',
    name: 'Nadia',
    archetype: 'Mensageira',
    coatColor: '#4a2e33',
    skinColor: '#9c6848',
    goggles: false,
    patience: 3,
    trust: 2,
    initialMood: 60,
    urgency: 'Alta',
    prefersOriginal: false,
  },
  {
    relId: 'marcus_coletor',
    name: 'Marcos',
    archetype: 'Coletor de Sucata',
    coatColor: '#3f4936',
    skinColor: '#c78c62',
    goggles: true,
    patience: 3,
    trust: 2,
    initialMood: 64,
    urgency: 'Média',
    prefersOriginal: false,
  },
  {
    relId: 'julia_bar',
    name: 'Júlia',
    archetype: 'Frequentadora do Bar',
    coatColor: '#6a3b5a',
    skinColor: '#e0a98b',
    goggles: false,
    patience: 4,
    trust: 3,
    initialMood: 78,
    urgency: 'Média',
    prefersOriginal: false,
  },
  {
    relId: 'lisa_muller',
    name: 'Lisa Muller',
    archetype: 'Moradora do Distrito 03',
    coatColor: '#3d4d42',
    skinColor: '#e8be9e',
    goggles: false,
    patience: 3,
    trust: 2,
    initialMood: 70,
    urgency: 'Baixa',
    prefersOriginal: true,
  },
  {
    relId: 'maria_bar',
    name: 'Maria',
    archetype: 'Comerciante do Bar',
    coatColor: '#583a2d',
    skinColor: '#deb887',
    goggles: true,
    patience: 3,
    trust: 2,
    initialMood: 65,
    urgency: 'Média',
    prefersOriginal: false,
  },
];

function shuffledCopy<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateClientEncounter(state: GameState): ClientEncounter {
  const rels = state.npcRelationships || {};
  // Weight NPC selection so that invited NPCs or friends come more often
  const weightedNpcs: typeof NPC_ARCHETYPES[number][] = [];
  for (const arch of NPC_ARCHETYPES) {
    const rel = arch.relId ? rels[arch.relId] : null;
    let weight = 1;
    if (rel) {
      if (rel.invitedToShop) weight += 3;
      if (rel.affinity >= 70) weight += 2;
      if (rel.dealsCompleted > 0) weight += 1;
    }
    for (let w = 0; w < weight; w++) {
      weightedNpcs.push(arch);
    }
  }
  const npc = weightedNpcs[Math.floor(Math.random() * weightedNpcs.length)] || NPC_ARCHETYPES[0];
  const rel = npc.relId ? rels[npc.relId] : null;

  // Affinity bonus to starting mood
  let affinityMoodBonus = 0;
  if (rel) {
    if (rel.affinity >= 80) affinityMoodBonus = 18;
    else if (rel.affinity >= 60) affinityMoodBonus = 10;
    else if (rel.affinity >= 45) affinityMoodBonus = 4;
    else if (rel.affinity < 25) affinityMoodBonus = -8;
  }

  const bulletin = getActiveBulletin(state);
  const vitrineItems = state.inventory.filter((i) => i.inVitrine && !i.inHiddenStash);

  // If the player has placed real items in the vitrine, customers often come to buy 1 or more items
  if (vitrineItems.length > 0 && Math.random() < 0.62) {
    const maxBuy = Math.min(4, vitrineItems.length);
    const wantCount =
      maxBuy >= 2 && Math.random() < 0.78
        ? Math.min(maxBuy, 2 + Math.floor(Math.random() * Math.max(1, maxBuy - 1)))
        : 1;
    const pickedList = shuffledCopy(vitrineItems).slice(0, wantCount);

    let note = 'Proposta alinhada ao valor de referência.';
    const entries: ClientDealEntry[] = pickedList.map((picked) => {
      const appraisal = computeItemValue(picked, bulletin);
      let multiplier = 1.0;
      if (picked.isStolen && !picked.forgedLegalLabel) {
        multiplier = 0.72;
        note = 'Cliente desconfiou da origem suspeita (-28%).';
      } else if (npc.prefersOriginal && picked.repaired) {
        multiplier = 0.86;
        note = 'Arquivista prefere peças originais sem reparo (-14%).';
      } else if (picked.forgedLegalLabel && picked.labeled) {
        multiplier = 1.05;
        note = 'Etiqueta de procedência convenceu o comprador (+5%).';
      } else if (picked.wrapped && picked.labeled) {
        multiplier = 1.1;
        note = 'Cliente valorizou a etiqueta e embalagem (+10%).';
      }
      const offer = Math.max(12, Math.round(appraisal.total * multiplier));
      return {
        item: picked,
        offerPrice: offer,
        referenceValue: appraisal.total,
      };
    });

    const totalOffer = entries.reduce((sum, e) => sum + e.offerPrice, 0);
    const startingMood = Math.max(35, Math.min(96, npc.initialMood + affinityMoodBonus + Math.floor(Math.random() * 11) - 5));

    let greeting =
      entries.length > 1
        ? `Separei ${entries.length} itens da sua vitrine na bancada. Fecho tudo por Cr$ ${totalOffer} ou podemos negociar individualmente.`
        : `Vi esse item na sua vitrine. Fecho por Cr$ ${totalOffer} agora.`;

    if (rel?.invitedToShop && rel.dealsCompleted === 0) {
      greeting = `Oi! Você me chamou pra conhecer seu box quando nos cruzamos na rua. Achei isso aqui na vitrine e fecho por Cr$ ${totalOffer}!`;
    } else if (rel && rel.dealsCompleted > 0) {
      greeting = `E aí! Voltei ao Box 07. Separei ${entries.length > 1 ? `${entries.length} itens` : 'esse item'} da sua vitrine. Fecho por Cr$ ${totalOffer}!`;
    }

    return {
      id: `cli-${Date.now()}`,
      relId: npc.relId,
      name: npc.name,
      archetype: npc.archetype,
      coatColor: npc.coatColor,
      skinColor: npc.skinColor,
      goggles: npc.goggles,
      patience: 3,
      trust: npc.trust,
      mood: startingMood,
      negotiationAttempts: 0,
      maxNegotiationAttempts: 3,
      urgency: npc.urgency,
      prefersOriginal: npc.prefersOriginal,
      mode: 'buy_from_vitrine',
      items: entries,
      selectedItemId: entries[0].item.id,
      dialogue: greeting,
      reasonNote: note,
    };
  }

  // Otherwise customer brings 1 to 4 items and lays them on the inspection mat
  const samplePool = shuffledCopy([...SCRAPYARD_LOTS.map((x) => ({ ...x })), ...DUMP_FINDS]);
  const roll = Math.random();
  const lotCount = roll < 0.18 ? 1 : roll < 0.62 ? 2 : roll < 0.88 ? 3 : 4;
  const uniqueTemplates: typeof samplePool = [];
  for (const tpl of samplePool) {
    if (!uniqueTemplates.some((u) => u.name === tpl.name)) {
      uniqueTemplates.push(tpl);
    }
    if (uniqueTemplates.length >= lotCount) break;
  }

  const now = Date.now();
  const entries: ClientDealEntry[] = uniqueTemplates.map((tpl, idx) => {
    const item: InventoryItem = {
      id: `npc-obj-${now}-${idx}`,
      catalogId: tpl.catalogId,
      slot: tpl.slot,
      tierSprites: tpl.tierSprites,
      name: tpl.name,
      category: tpl.category,
      origin: tpl.origin,
      condition: tpl.condition,
      externalWear: tpl.externalWear,
      internalFault: tpl.internalFault,
      authentic: tpl.authentic,
      baseValue: tpl.baseValue,
      inVitrine: false,
      listedPrice: tpl.baseValue,
      inspectedLupa: false,
      scanned: false,
      cleaned: false,
      repaired: false,
      labeled: false,
      wrapped: false,
      prefersOriginal: tpl.prefersOriginal,
    };
    const estimate = computeRepairEstimate(item, bulletin);
    const askMultiplier = item.authentic
      ? 1.06 + Math.random() * 0.14
      : 1.12 + Math.random() * 0.14;
    const rawAsk = Math.round(estimate.currentValue * askMultiplier);
    const maxReasonableAsk = estimate.needsRepair
      ? Math.max(estimate.currentValue + 4, estimate.repairedValue - Math.max(4, Math.round(estimate.repairCost * 0.6)))
      : Math.round(estimate.currentValue * 1.18);
    const ask = Math.max(15, Math.min(rawAsk, maxReasonableAsk));
    return {
      item,
      offerPrice: ask,
      referenceValue: estimate.currentValue,
    };
  });

  const totalAsk = entries.reduce((sum, e) => sum + e.offerPrice, 0);
  const startingMood = Math.max(35, Math.min(96, npc.initialMood + affinityMoodBonus + Math.floor(Math.random() * 11) - 5));

  let greeting =
    entries.length > 1
      ? `Coloquei ${entries.length} peças na sua bancada. Peço Cr$ ${totalAsk} por tudo, ou você pode escolher uma por uma.`
      : `Deixei na mesa. Esse ${entries[0].item.name} parou de funcionar direito — peço Cr$ ${totalAsk}.`;

  if (rel?.invitedToShop && rel.dealsCompleted === 0) {
    greeting = `Olá! Você me falou na rua pra passar no Box 07 quando tivesse sucata boa. Trouxe ${entries.length > 1 ? `${entries.length} peças` : 'essa peça'} pra você ver.`;
  } else if (rel && rel.dealsCompleted > 0) {
    greeting = `Bom te ver de novo! Trouxe mais material do subsolo pro seu box. Peço Cr$ ${totalAsk} no lote todo.`;
  }

  const encounter: ClientEncounter = {
    id: `cli-${now}`,
    relId: npc.relId,
    name: npc.name,
    archetype: npc.archetype,
    coatColor: npc.coatColor,
    skinColor: npc.skinColor,
    goggles: npc.goggles,
    patience: 3,
    trust: npc.trust,
    mood: startingMood,
    negotiationAttempts: 0,
    maxNegotiationAttempts: 3,
    urgency: npc.urgency,
    prefersOriginal: npc.prefersOriginal,
    mode: 'sell_to_shop',
    items: entries,
    selectedItemId: entries[0].item.id,
    dialogue: greeting,
    reasonNote: 'Use a Lupa para avaliar estado e preço de mercado atual antes de propor um valor.',
  };

  return maybeInjectStolenItems(encounter, state);
}

function taskStatus(progress: number, target: number): DailyTask['status'] {
  if (progress >= target) return 'completed';
  if (progress > 0) return 'in_progress';
  return 'pending';
}

export function getDailyTasks(state: GameState): DailyTask[] {
  const vitrineCount = state.inventory.filter((i) => i.inVitrine).length;
  const bulletin = getActiveBulletin(state);
  const lang = state.language;

  const repairTarget = state.tools.solda || state.tools.kitReparo ? 2 : 1;
  const repairProgress =
    state.tools.solda || state.tools.kitReparo
      ? Math.min(repairTarget, state.dailyStats.repairedToday)
      : Math.min(1, state.dailyStats.preparedToday);

  const sellTarget = state.day >= 3 ? 3 : 2;
  const sellProgress = Math.min(sellTarget, state.dailyStats.soldToday);

  const inspectTarget = 2;
  const inspectProgress = Math.min(inspectTarget, state.dailyStats.inspectedToday);

  const vitrineTarget = 2;
  const vitrineProgress = Math.min(vitrineTarget, vitrineCount);

  const licensedCount = (state.licenses.eletronicos ? 1 : 0) + (state.licenses.reparo ? 1 : 0);

  const copy = {
    'pt-BR': {
      t1Title: state.tools.solda || state.tools.kitReparo ? 'Consertar equipamentos' : 'Preparar mercadoria na bancada',
      t1Desc: state.tools.solda || state.tools.kitReparo
        ? `Realizar ${repairTarget} reparo(s) de bancada hoje.`
        : 'Limpar ou preparar 1 item na bancada.',
      t1Req: state.tools.solda || state.tools.kitReparo ? 'Solda / Kit de Reparo' : 'Kit de Limpeza',
      t2Title: 'Vender produtos no balcão',
      t2Desc: `Concluir ${sellTarget} venda(s) durante o expediente.`,
      t2Req: 'Expor itens na vitrine pelo PC',
      t3Title: 'Examinar objetos com ferramentas',
      t3Desc: `Inspecionar ${inspectTarget} item(ns) com Lupa ou Scanner.`,
      t4Title: 'Organizar vitrine da loja',
      t4Desc: `Manter ${vitrineTarget} produto(s) expostos na vitrine.`,
      t4Req: 'Gerenciar Vitrine no PC',
      t5Title: licensedCount < 2 ? 'Regularizar alvarás do box' : `Atender demanda: ${bulletin.affectedCategory}`,
      t5Desc: licensedCount < 2
        ? 'Emitir licenças de Eletrônicos e Reparo no Serviço Público.'
        : `Manter peças em estoque (${Math.min(3, state.parts)}/3) para ${bulletin.affectedCategory}.`,
      t5Req: licensedCount < 2 ? 'Serviço Público · Distrito 3' : 'Doca / Ferro-velho',
    },
    en: {
      t1Title: state.tools.solda || state.tools.kitReparo ? 'Repair equipment' : 'Prep goods at workbench',
      t1Desc: state.tools.solda || state.tools.kitReparo
        ? `Complete ${repairTarget} workbench repair(s) today.`
        : 'Clean or prep 1 item at the workbench.',
      t1Req: state.tools.solda || state.tools.kitReparo ? 'Soldering / Repair Kit' : 'Cleaning Kit',
      t2Title: 'Sell products at counter',
      t2Desc: `Close ${sellTarget} sale(s) during this shift.`,
      t2Req: 'Display items in showcase via PC',
      t3Title: 'Inspect objects with tools',
      t3Desc: `Inspect ${inspectTarget} item(s) with Loupe or Scanner.`,
      t4Title: 'Organize shop showcase',
      t4Desc: `Keep ${vitrineTarget} product(s) displayed in showcase.`,
      t4Req: 'Manage Showcase in PC',
      t5Title: licensedCount < 2 ? 'Renew box permits' : `Supply demand: ${bulletin.affectedCategory}`,
      t5Desc: licensedCount < 2
        ? 'Obtain Electronics and Repair permits at Public Office.'
        : `Keep spare parts stocked (${Math.min(3, state.parts)}/3).`,
      t5Req: licensedCount < 2 ? 'Public Office · District 3' : 'Supply Dock / Scrapyard',
    },
    es: {
      t1Title: state.tools.solda || state.tools.kitReparo ? 'Reparar equipos' : 'Preparar mercancía en mesa',
      t1Desc: state.tools.solda || state.tools.kitReparo
        ? `Realizar ${repairTarget} reparación(es) hoy.`
        : 'Limpiar o preparar 1 ítem en la mesa.',
      t1Req: state.tools.solda || state.tools.kitReparo ? 'Soldador / Kit' : 'Kit de Limpieza',
      t2Title: 'Vender productos en mostrador',
      t2Desc: `Cerrar ${sellTarget} venta(s) en el turno.`,
      t2Req: 'Exponer ítems en vitrina desde PC',
      t3Title: 'Examinar objetos con herramientas',
      t3Desc: `Inspeccionar ${inspectTarget} objeto(s) con Lupa o Escáner.`,
      t4Title: 'Organizar vitrina',
      t4Desc: `Mantener ${vitrineTarget} producto(s) expuestos.`,
      t4Req: 'Gestionar Vitrina en PC',
      t5Title: licensedCount < 2 ? 'Regularizar licencias' : `Atender demanda: ${bulletin.affectedCategory}`,
      t5Desc: licensedCount < 2
        ? 'Emitir licencias en Servicio Público.'
        : `Mantener piezas en stock (${Math.min(3, state.parts)}/3).`,
      t5Req: licensedCount < 2 ? 'Servicio Público' : 'Muelle / Chatarra',
    },
    de: {
      t1Title: state.tools.solda || state.tools.kitReparo ? 'Geräte reparieren' : 'Ware vorbereiten',
      t1Desc: state.tools.solda || state.tools.kitReparo
        ? `Heute ${repairTarget} Reparatur(en) abschließen.`
        : '1 Gegenstand an der Werkbank reinigen.',
      t1Req: state.tools.solda || state.tools.kitReparo ? 'Lötkolben / Kit' : 'Reinigungsset',
      t2Title: 'Produkte verkaufen',
      t2Desc: `${sellTarget} Verkauf/Verkäufe in dieser Schicht.`,
      t2Req: 'Ware per PC in Vitrine stellen',
      t3Title: 'Objekte prüfen',
      t3Desc: `${inspectTarget} Objekt(e) mit Lupe oder Scanner prüfen.`,
      t4Title: 'Vitrine bestücken',
      t4Desc: `${vitrineTarget} Produkt(e) in der Vitrine ausstellen.`,
      t4Req: 'Vitrine im PC verwalten',
      t5Title: licensedCount < 2 ? 'Gewerbescheine erneuern' : `Nachfrage: ${bulletin.affectedCategory}`,
      t5Desc: licensedCount < 2
        ? 'Genehmigungen im Bürgeramt einholen.'
        : `Ersatzteile vorrätig halten (${Math.min(3, state.parts)}/3).`,
      t5Req: licensedCount < 2 ? 'Bürgeramt' : 'Dock / Schrottplatz',
    },
    'zh-CN': {
      t1Title: state.tools.solda || state.tools.kitReparo ? '维修设备' : '整理台面货品',
      t1Desc: state.tools.solda || state.tools.kitReparo
        ? `今天完成 ${repairTarget} 次维修。`
        : '在维修台清洁或整理 1 件物品。',
      t1Req: state.tools.solda || state.tools.kitReparo ? '焊台 / 维修包' : '清洁套装',
      t2Title: '柜台销售商品',
      t2Desc: `本班次完成 ${sellTarget} 笔销售。`,
      t2Req: '在电脑中将物品放入橱窗',
      t3Title: '工具检查物品',
      t3Desc: `使用放大镜或扫描仪检查 ${inspectTarget} 件物品。`,
      t4Title: '整理店铺橱窗',
      t4Desc: `在橱窗保持展示 ${vitrineTarget} 件商品。`,
      t4Req: '电脑橱窗管理',
      t5Title: licensedCount < 2 ? '办理经营许可' : `备货需求: ${bulletin.affectedCategory}`,
      t5Desc: licensedCount < 2
        ? '前往市政柜台办理电子与维修许可。'
        : `保持库存零件充足 (${Math.min(3, state.parts)}/3)。`,
      t5Req: licensedCount < 2 ? '市政柜台' : '补给码头 / 废铁场',
    },
  }[lang];

  const tasks: DailyTask[] = [
    {
      id: 'task-repair',
      title: copy.t1Title,
      description: copy.t1Desc,
      progress: repairProgress,
      target: repairTarget,
      status: taskStatus(repairProgress, repairTarget),
      requirement: copy.t1Req,
    },
    {
      id: 'task-sell',
      title: copy.t2Title,
      description: copy.t2Desc,
      progress: sellProgress,
      target: sellTarget,
      status: taskStatus(sellProgress, sellTarget),
      requirement: copy.t2Req,
    },
    {
      id: 'task-inspect',
      title: copy.t3Title,
      description: copy.t3Desc,
      progress: inspectProgress,
      target: inspectTarget,
      status: taskStatus(inspectProgress, inspectTarget),
    },
    {
      id: 'task-vitrine',
      title: copy.t4Title,
      description: copy.t4Desc,
      progress: vitrineProgress,
      target: vitrineTarget,
      status: taskStatus(vitrineProgress, vitrineTarget),
      requirement: copy.t4Req,
    },
    {
      id: 'task-ops',
      title: copy.t5Title,
      description: copy.t5Desc,
      progress: licensedCount < 2 ? licensedCount : Math.min(3, state.parts),
      target: licensedCount < 2 ? 2 : 3,
      status: taskStatus(licensedCount < 2 ? licensedCount : Math.min(3, state.parts), licensedCount < 2 ? 2 : 3),
      requirement: copy.t5Req,
    },
  ];

  return tasks;
}
