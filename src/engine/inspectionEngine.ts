import type {
  ClientEncounter,
  GameState,
  GuardInspectionFinding,
  GuardInspectionReport,
  GuardWantedAlert,
  InventoryItem,
  LicenseState,
} from '../data/types';

export const HIDDEN_STASH_COST = 180;
export const HIDDEN_STASH_CAPACITY = 3;

export const LABELER_COSTS = {
  standard: 2,
  brand: 4,
  forge: 8,
} as const;

export const FORGED_SEAL_PRESETS = [
  'Selo de Isenção D-1',
  'Lote Civil Autorizado',
  'Sucata Reciclada Box 07',
  'Homologação Provisória D-3',
] as const;

export interface MissingLicenseInfo {
  key: keyof LicenseState;
  name: string;
}

export interface ItemLegalityStatus {
  code: 'legal' | 'unlicensed' | 'stolen' | 'forged_legal';
  label: string;
  color: string;
  detail: string;
}

export interface DismantleYield {
  partsGained: number;
  suppliesGained: number;
  summary: string;
}

export interface LabelerResult {
  updatedItem: InventoryItem;
  cost: number;
  heatDelta: number;
  toast: string;
}

export interface GuardInspectionOutcome {
  report: GuardInspectionReport;
  confiscatedIds: string[];
  stripFromVitrineIds: string[];
  nextHeat: number;
}

export interface SuspectReportOutcome {
  matchedAlert: boolean;
  rewardMoney: number;
  rewardReputation: number;
  heatDelta: number;
  stolenNames: string[];
}

const STOLEN_ORIGIN_PROFILES = [
  {
    district: 'Armazém D1',
    clue: 'Lacre oficial do Armazém D1 rompido com estilete.',
  },
  {
    district: 'Gabinete D2',
    clue: 'Nº de série patrimonial do Conselho raspado com lima.',
  },
  {
    district: 'Bloco B-04 (D4)',
    clue: 'Marcação residencial do Distrito 4 parcialmente lixada.',
  },
  {
    district: 'Comboio D5',
    clue: 'Etiqueta militar do Setor 05 arrancada às pressas.',
  },
] as const;

const WANTED_ALERT_POOL: Array<Omit<GuardWantedAlert, 'id' | 'dayIssued'>> = [
  {
    category: 'Rádio',
    originDistrict: 'Comboio D5',
    description: 'Desapareceu um lote de transceptores de patrulha do Setor 05. Desconfie de rádios muito baratos.',
    rewardMoney: 95,
    rewardReputation: 14,
  },
  {
    category: 'Eletrônico',
    originDistrict: 'Gabinete D2',
    description: 'Terminais e gravadores administrativos foram furtados do Distrito 2 durante a troca de turno.',
    rewardMoney: 110,
    rewardReputation: 15,
  },
  {
    category: 'Ferramenta',
    originDistrict: 'Armazém D1',
    description: 'Sumiram ferramentas pesadas e instrumentos de precisão do almoxarifado dos Celeiros.',
    rewardMoney: 85,
    rewardReputation: 12,
  },
  {
    category: 'Relíquia',
    originDistrict: 'Bloco B-04 (D4)',
    description: 'Moradores do Distrito 4 relataram furto de relíquias e relógios de família nesta semana.',
    rewardMoney: 120,
    rewardReputation: 16,
  },
  {
    category: 'Componente',
    originDistrict: 'Subestação D3',
    description: 'Bobinas, placas e componentes selados foram desviados da manutenção dos dutos.',
    rewardMoney: 75,
    rewardReputation: 12,
  },
];

/**
 * Generates thematic Portuguese commercial brand names for the Box 07 Labeler.
 */
export function getBrandSuggestions(item: InventoryItem): string[] {
  const baseName = item.name.replace(/\s+(Carvalho-X|Blindado D-3|Série Subsolo)$/i, '').trim();
  return [
    `${baseName} Carvalho-X`,
    `${baseName} Blindado D-3`,
    `${baseName} Série Subsolo`,
  ];
}

/**
 * Checks whether exposing or trading an item requires an unowned district license.
 */
export function getMissingLicenseForItem(
  item: InventoryItem,
  licenses: LicenseState,
): MissingLicenseInfo | null {
  if (item.category === 'Eletrônico' && !licenses.eletronicos) {
    return {
      key: 'eletronicos',
      name: 'Autorização de Eletrônicos Recuperados',
    };
  }
  if ((item.category === 'Relíquia' || (item.category === 'Ferramenta' && item.baseValue >= 95)) && !licenses.reparo) {
    return {
      key: 'reparo',
      name: 'Alvará Técnico de Bancada & Solda',
    };
  }
  return null;
}

/**
 * Computes the legality badge and inspection hint for an item in stock or on the mat.
 */
export function getItemLegalityStatus(
  item: InventoryItem,
  licenses: LicenseState,
  revealStolen = true,
): ItemLegalityStatus {
  if (revealStolen && item.isStolen && !item.forgedLegalLabel) {
    return {
      code: 'stolen',
      label: 'ROUBADO',
      color: '#EF4444',
      detail: item.stolenClue || 'Origem suspeita / número de série raspado.',
    };
  }
  if (item.forgedLegalLabel) {
    return {
      code: 'forged_legal',
      label: 'LEGALIZADO VIA ETIQUETA',
      color: '#F59E0B',
      detail: item.forgedLabelTitle
        ? `Selo forjado: ${item.forgedLabelTitle} (risco em vistoria UV)`
        : 'Homologação forjada (risco em vistoria UV)',
    };
  }
  const missing = getMissingLicenseForItem(item, licenses);
  if (missing) {
    return {
      code: 'unlicensed',
      label: 'SEM ALVARÁ',
      color: '#F97316',
      detail: `Exige ${missing.name} (Serviço Público) ou etiqueta forjada.`,
    };
  }
  return {
    code: 'legal',
    label: 'REGULAR',
    color: '#7CC447',
    detail: 'Documentação compatível com os alvarás do Box 07.',
  };
}

/**
 * Occasionally injects a stolen/fenced item into a seller's lot with suspiciously low pricing
 * and hurried demeanor so the Lupa inspection reveals the theft clue.
 */
export function maybeInjectStolenItems(
  encounter: ClientEncounter,
  state: GameState,
): ClientEncounter {
  if (encounter.mode !== 'sell_to_shop' || encounter.items.length === 0) {
    return encounter;
  }

  const probability = state.wantedAlert ? 0.45 : 0.30;
  if (Math.random() >= probability) {
    return encounter;
  }

  let targetIdx = 0;
  if (state.wantedAlert) {
    const matchIdx = encounter.items.findIndex(
      (entry) => entry.item.category === state.wantedAlert?.category,
    );
    if (matchIdx >= 0) targetIdx = matchIdx;
  } else {
    targetIdx = Math.floor(Math.random() * encounter.items.length);
  }

  const profile = STOLEN_ORIGIN_PROFILES[Math.floor(Math.random() * STOLEN_ORIGIN_PROFILES.length)];

  const nextItems = encounter.items.map((entry, idx) => {
    if (idx !== targetIdx) return entry;
    const discountedAsk = Math.max(
      12,
      Math.round(entry.referenceValue * (0.48 + Math.random() * 0.12)),
    );
    return {
      ...entry,
      offerPrice: Math.min(entry.offerPrice, discountedAsk),
      item: {
        ...entry.item,
        authentic: true,
        isStolen: true,
        stolenOriginDistrict: profile.district,
        stolenClue: profile.clue,
      },
    };
  });

  const targetEntry = nextItems[targetIdx];
  const hurriedLine =
    nextItems.length > 1
      ? ` Preciso fechar rápido e sair da galeria — faço preço de urgência em ${targetEntry.item.name} (Cr$ ${targetEntry.offerPrice}).`
      : ` Preciso fechar rápido e sair da galeria. Topa levar por Cr$ ${targetEntry.offerPrice}?`;

  return {
    ...encounter,
    items: nextItems,
    urgency: 'Pressa anormal — olha para a porta',
    dialogue: `${encounter.dialogue}${hurriedLine}`,
    reasonNote: 'Vendedor com pressa incomum e preço baixo demais. Passe a Lupa no item.',
  };
}

/**
 * Calculates spare parts and supplies recovered when dismantling an item on the workbench.
 */
export function computeDismantleYield(item: InventoryItem): DismantleYield {
  const valueParts = item.baseValue >= 140 ? 3 : item.baseValue >= 75 ? 2 : 1;
  const sizeBonus = item.slot === '2x2' || item.slot === '1x3' ? 1 : 0;
  const partsGained = valueParts + sizeBonus;
  const suppliesGained = item.category === 'Eletrônico' || item.category === 'Rádio' ? 1 : 0;

  return {
    partsGained,
    suppliesGained,
    summary:
      suppliesGained > 0
        ? `+${partsGained} Peças e +${suppliesGained} Suprimento (sucata limpa, sem rastreio)`
        : `+${partsGained} Peças (sucata limpa, sem rastreio)`,
  };
}

/**
 * Applies standard labeling, commercial rebranding, or forged certification to an item.
 */
export function applyLabelerAction(
  item: InventoryItem,
  mode: 'standard' | 'brand' | 'forge',
  customText?: string,
): LabelerResult {
  const cost = LABELER_COSTS[mode];

  if (mode === 'brand') {
    const fallback = getBrandSuggestions(item)[0];
    const cleanName = (customText ?? '').trim().slice(0, 44) || fallback;
    return {
      updatedItem: {
        ...item,
        name: cleanName,
        customBrandName: cleanName,
        labeled: true,
        serviceCost: (item.serviceCost ?? 0) + cost,
      },
      cost,
      heatDelta: 0,
      toast: `Renomeado para "${cleanName}" (+25% valor de vitrine).`,
    };
  }

  if (mode === 'forge') {
    const seal = (customText ?? '').trim().slice(0, 40) || FORGED_SEAL_PRESETS[0];
    return {
      updatedItem: {
        ...item,
        labeled: true,
        forgedLegalLabel: true,
        forgedLabelTitle: seal,
        serviceCost: (item.serviceCost ?? 0) + cost,
      },
      cost,
      heatDelta: 12,
      toast: `Selo "${seal}" forjado! Item agora consta como legalizado (Atenção da Guarda +12).`,
    };
  }

  return {
    updatedItem: {
      ...item,
      labeled: true,
      serviceCost: (item.serviceCost ?? 0) + cost,
    },
    cost,
    heatDelta: 0,
    toast: 'Etiqueta padrão aplicada (+15% valor de referência).',
  };
}

/**
 * Creates a guard theft alert matching one of Nova Liberdade's districts.
 */
export function generateWantedAlert(day: number): GuardWantedAlert {
  const picked = WANTED_ALERT_POOL[Math.floor(Math.random() * WANTED_ALERT_POOL.length)];
  return {
    id: `alert-${day}-${Date.now()}`,
    dayIssued: day,
    ...picked,
  };
}

/**
 * Determines whether calling the next customer should instead trigger a Guard Wanted Alert
 * or an unannounced Guard Inspection.
 */
export function shouldTriggerGuardEvent(
  state: GameState,
): 'none' | 'wanted_alert' | 'inspection' {
  const deals = state.dealsSinceInspection ?? 0;
  const heat = state.guardHeat ?? 0;

  if (deals < 2) {
    return 'none';
  }

  if (!state.wantedAlert && deals >= 2 && Math.random() < 0.34) {
    return 'wanted_alert';
  }

  const exposed = state.inventory.filter((i) => !i.inHiddenStash);
  if (exposed.length > 0 && ((state.lastInspectionDay ?? 0) < state.day || deals >= 4)) {
    const riskyCount = exposed.filter((item) => {
      if (item.isStolen || item.forgedLegalLabel) return true;
      if (item.inVitrine && getMissingLicenseForItem(item, state.licenses)) return true;
      return false;
    }).length;

    const chance = Math.min(0.78, 0.14 + (heat / 100) * 0.45 + (riskyCount > 0 ? 0.18 : 0));
    if (Math.random() < chance) {
      return 'inspection';
    }
  }

  return 'none';
}

/**
 * Runs a Guard inspection over all non-hidden stock and vitrine items.
 */
export function evaluateGuardInspection(
  state: GameState,
  computeValue: (item: InventoryItem) => number,
): GuardInspectionOutcome {
  const heat = state.guardHeat ?? 0;
  const exposed = state.inventory.filter((i) => !i.inHiddenStash);
  const hiddenCountSpared = state.inventory.length - exposed.length;

  const findings: GuardInspectionFinding[] = [];
  const confiscatedIds: string[] = [];
  const stripFromVitrineIds: string[] = [];
  let totalFine = 0;
  let reputationDelta = 0;

  for (const item of exposed) {
    const val = Math.max(20, computeValue(item));

    if (item.isStolen && !item.forgedLegalLabel) {
      const fineAmount = Math.max(40, Math.round(val * 1.4));
      findings.push({
        itemId: item.id,
        itemName: item.name,
        reason: 'stolen',
        reasonLabel: 'Mercadoria roubada sem origem legal',
        fineAmount,
        confiscated: true,
      });
      confiscatedIds.push(item.id);
      totalFine += fineAmount;
      reputationDelta -= 15;
      continue;
    }

    if (item.forgedLegalLabel) {
      const uvDetectChance = (item.inVitrine ? 0.55 : 0.32) + Math.min(0.25, heat / 250);
      if (Math.random() < uvDetectChance) {
        const fineAmount = Math.max(55, Math.round(val * 1.8));
        findings.push({
          itemId: item.id,
          itemName: item.name,
          reason: 'forged_label',
          reasonLabel: `Adulteração detectada sob luz UV (${item.forgedLabelTitle || 'Etiqueta forjada'})`,
          fineAmount,
          confiscated: true,
        });
        confiscatedIds.push(item.id);
        totalFine += fineAmount;
        reputationDelta -= 20;
      }
      continue;
    }

    if (item.inVitrine) {
      const missing = getMissingLicenseForItem(item, state.licenses);
      if (missing) {
        const fineAmount = Math.max(25, Math.round(val * 0.5));
        findings.push({
          itemId: item.id,
          itemName: item.name,
          reason: 'unlicensed',
          reasonLabel: `Exposto sem ${missing.name}`,
          fineAmount,
          confiscated: false,
        });
        stripFromVitrineIds.push(item.id);
        totalFine += fineAmount;
        reputationDelta -= 8;
      }
    }
  }

  const cleanPass = findings.length === 0;
  if (cleanPass) {
    reputationDelta = 6;
  }

  const nextHeat = cleanPass ? Math.max(0, heat - 22) : Math.min(100, heat + 10);
  const summary = cleanPass
    ? hiddenCountSpared > 0
      ? `Nenhuma irregularidade encontrada nas prateleiras visíveis (${hiddenCountSpared} item(ns) protegido(s) no Fundo Falso).`
      : 'Vistoria concluída sem irregularidades. Alavanca positiva na reputação do Box 07.'
    : `${findings.length} irregularidade(s) registrada(s) no auto de vistoria. Multa aplicada: Cr$ ${totalFine}.`;

  return {
    report: {
      id: `insp-${Date.now()}`,
      inspectorName: 'Sgt. Braga',
      inspectorTitle: 'Guarda da Segurança Distrital · Setor 05',
      heatAtInspection: heat,
      findings,
      hiddenCountSpared,
      totalFine,
      reputationDelta,
      cleanPass,
      summary,
    },
    confiscatedIds,
    stripFromVitrineIds,
    nextHeat,
  };
}

/**
 * Calculates the reward when the player discreetly reports a seller carrying inspected stolen goods.
 */
export function computeSuspectReportReward(
  client: ClientEncounter,
  wantedAlert?: GuardWantedAlert | null,
): SuspectReportOutcome {
  const inspectedStolen = client.items
    .map((entry) => entry.item)
    .filter((item) => item.inspectedLupa && item.isStolen);

  const matchedAlert = Boolean(
    wantedAlert && inspectedStolen.some((item) => item.category === wantedAlert.category),
  );

  const rewardMoney = matchedAlert ? wantedAlert!.rewardMoney : 45;
  const rewardReputation = matchedAlert ? wantedAlert!.rewardReputation : 8;

  return {
    matchedAlert,
    rewardMoney,
    rewardReputation,
    heatDelta: -18,
    stolenNames: inspectedStolen.map((i) => i.name),
  };
}
