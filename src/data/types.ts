export type Language = 'pt-BR' | 'en' | 'es' | 'de' | 'zh-CN';

export type ItemCondition = 'broken' | 'worn' | 'good' | 'mint';

export type LocationId =
  | 'sua_loja'
  | 'ferro_velho'
  | 'oficina'
  | 'bar'
  | 'doca'
  | 'lixao'
  | 'servico_publico'
  | 'barracas_comida'
  | 'estatua_trabalhadores'
  | 'mural_rede'
  | 'elevador_meio'
  | 'elevador'
  | 'estacao_trem'
  | 'arena_boxe';

export type ShopMode = 'balcao' | 'bancada' | 'estoque' | 'vitrine' | 'terminal';

export interface InventoryItem {
  id: string;
  catalogId?: string;
  slot?: '1x1' | '1x2' | '2x1' | '1x3' | '2x2';
  tierSprites?: string[];
  name: string;
  category: 'Rádio' | 'Eletrônico' | 'Ferramenta' | 'Relíquia' | 'Componente';
  origin: string;
  condition: ItemCondition;
  externalWear: string;
  internalFault: string | null;
  authentic: boolean;
  baseValue: number;
  inVitrine: boolean;
  listedPrice: number;
  inspectedLupa: boolean;
  scanned: boolean;
  cleaned: boolean;
  repaired: boolean;
  labeled: boolean;
  wrapped: boolean;
  prefersOriginal?: boolean;
  acquisitionCost?: number;
  serviceCost?: number;
  isStolen?: boolean;
  stolenClue?: string;
  stolenOriginDistrict?: string;
  forgedLegalLabel?: boolean;
  forgedLabelTitle?: string;
  customBrandName?: string;
  inHiddenStash?: boolean;
}

export interface ToolState {
  lupa: boolean;
  scanner: boolean;
  limpador: boolean;
  solda: boolean;
  kitReparo: boolean;
  etiquetadora: boolean;
  embaladora: boolean;
}

export interface LicenseState {
  comercial: boolean;
  eletronicos: boolean;
  reparo: boolean;
}

export interface BulletinItem {
  id: string;
  date: string;
  headline: string;
  summary: string;
  sector: string;
  durationDays: number;
  affectedCategory: InventoryItem['category'];
  multiplier: number;
  explanation: string;
}

export interface ClientDealEntry {
  item: InventoryItem;
  offerPrice: number;
  referenceValue: number;
}

export interface DialogueMessage {
  speaker: 'player' | 'npc';
  text: string;
}

export interface ClientEncounter {
  id: string;
  name: string;
  archetype: string;
  coatColor: string;
  skinColor: string;
  hatColor?: string;
  goggles?: boolean;
  patience: number;
  trust: number;
  mood: number;
  negotiationAttempts: number;
  maxNegotiationAttempts: number;
  urgency: string;
  prefersOriginal: boolean;
  mode: 'buy_from_vitrine' | 'sell_to_shop' | 'repair_request';
  items: ClientDealEntry[];
  selectedItemId: string;
  dialogue: string;
  reasonNote: string;
  talkedTopics?: string[];
  activeTopicId?: string | null;
  activeNodeId?: string | null;
  chatHistory?: DialogueMessage[];
  scrapClaimed?: boolean;
  relId?: string;
}

export type BenchObjectId =
  | 'pc'
  | 'door'
  | 'door_sign'
  | 'armario'
  | 'vitrine'
  | 'bancada'
  | 'balcao'
  | 'mug'
  | 'radio'
  | 'clipboard'
  | 'tray'
  | 'tool_lupa'
  | 'tool_scanner'
  | 'tool_limpador'
  | 'tool_solda'
  | 'tool_kitReparo'
  | 'tool_etiquetadora'
  | 'tool_embaladora'
  | 'client';

export type ContextualPanelFocus = 'auto' | 'tasks' | 'tray' | 'armario' | 'client_chat';

export interface DailyStats {
  repairedToday: number;
  soldToday: number;
  boughtPartsToday: number;
  inspectedToday: number;
  preparedToday: number;
}

export type DailyTaskStatus = 'pending' | 'in_progress' | 'completed';

export interface DailyTask {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  status: DailyTaskStatus;
  requirement?: string;
}

export interface GuardWantedAlert {
  id: string;
  dayIssued: number;
  category: InventoryItem['category'];
  originDistrict: string;
  description: string;
  rewardMoney: number;
  rewardReputation: number;
}

export interface GuardInspectionFinding {
  itemId: string;
  itemName: string;
  reason: 'stolen' | 'forged_label' | 'unlicensed';
  reasonLabel: string;
  fineAmount: number;
  confiscated: boolean;
}

export interface GuardInspectionReport {
  id: string;
  inspectorName: string;
  inspectorTitle: string;
  heatAtInspection: number;
  findings: GuardInspectionFinding[];
  hiddenCountSpared: number;
  totalFine: number;
  reputationDelta: number;
  cleanPass: boolean;
  summary: string;
}

export interface GameState {
  playerName: string;
  playerAge?: number;
  /** Aparência do protagonista; opcional para manter saves anteriores compatíveis. */
  playerAppearance?: PlayerAppearance;
  shopName: string;
  setupDone: boolean;
  day: number;
  hour: number;
  minute: number;
  rentPerDay: number;
  money: number;
  parts: number;
  supplies: number;
  stamina: number;
  maxStamina: number;
  tired: boolean;
  coffeeSipsToday: number;
  language: Language;
  tools: ToolState;
  licenses: LicenseState;
  activeBulletinId: string;
  shopOpen: boolean;
  radioOn: boolean;
  inventory: InventoryItem[];
  backpackTier: 1 | 2 | 3;
  backpackInventory: InventoryItem[];
  soldCount: number;
  repairedCount: number;
  dailyStats: DailyStats;
  lastSummary: string | null;
  blackoutActive: boolean;
  reputationStars: number;
  reputationPoints: number;
  reputationPointsToNext: number;
  properties: OwnedProperty[];
  npcRelationships: Record<string, NpcRelationship>;
  hiddenStashUnlocked?: boolean;
  guardHeat?: number;
  wantedAlert?: GuardWantedAlert | null;
  lastInspectionDay?: number;
  dealsSinceInspection?: number;
}

export type PlayerAppearance = {
  skinTone: 'claro' | 'quente' | 'castanho' | 'escuro';
  hairStyle: 'topete' | 'crespo' | 'raspado' | 'tranças';
  hairColor: 'castanho' | 'preto' | 'ruivo' | 'platinado';
  faceShape: 'quadrado' | 'longo' | 'redondo';
  bodyBuild: 'magro' | 'medio' | 'forte';
  height: 'baixo' | 'padrao' | 'alto';
  jacketColor: 'oliva' | 'ferrugem' | 'azul_petroleo' | 'vinho';
  accessory: 'nenhum' | 'oculos' | 'bandana' | 'brinco';
};

export type NpcAffinityTier = 'stranger' | 'acquaintance' | 'friendly' | 'trusted' | 'partner';

export interface NpcRelationship {
  npcId: string;
  name: string;
  profession: string;
  district: string;
  affinity: number; // 0 to 100
  tier: NpcAffinityTier;
  metOnStreet: boolean;
  invitedToShop: boolean;
  dealsCompleted: number;
  totalSpentWithPlayer: number;
  lastInteractionDay: number;
  memories: string[];
}

export interface OwnedProperty {
  id: string;
  name: string;
  type: 'shop' | 'warehouse' | 'apartment' | 'factory';
  district: string;
  cost: number;
  incomePerHour: number;
  level: number;
  upgradeCost: number;
  owned: boolean;
  description: string;
}
