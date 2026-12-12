# Contratos de Dados, Estado & Props (`src/data/types.ts` e Cenas)

---

## 1. Interfaces Globais (`src/data/types.ts`)

### `LocationId` (Locais do Distrito 03)
`'sua_loja' | 'ferro_velho' | 'oficina' | 'bar' | 'doca' | 'lixao' | 'servico_publico' | 'barracas_comida' | 'estatua_trabalhadores' | 'mural_rede' | 'elevador_meio' | 'elevador' | 'estacao_trem' | 'arena_boxe'`

### `InventoryItem`
```ts
export interface InventoryItem {
  id: string;
  catalogId?: string;
  slot?: '1x1' | '1x2' | '2x1' | '1x3' | '2x2';
  tierSprites?: string[];
  name: string;
  category: 'Rádio' | 'Eletrônico' | 'Ferramenta' | 'Relíquia' | 'Componente';
  origin: string;
  condition: 'broken' | 'worn' | 'good' | 'mint';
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
}
```

### `ClientEncounter` (Atendimento no Balcão)
Campos-chave em `src/data/types.ts`:
* Identidade e emoção: `id`, `name`, `archetype`, `coatColor`, `skinColor`, `mood` (`0..100`), `patience`, `trust`, `relId?: string`.
* Negociação: `mode: 'buy_from_vitrine' | 'sell_to_shop' | 'repair_request'`, `items: ClientDealEntry[]`, `selectedItemId`, `negotiationAttempts`, `maxNegotiationAttempts`.
* Diálogo ramificado: `activeTopicId`, `activeNodeId`, `talkedTopics?: string[]`, `chatHistory?: DialogueMessage[]`, `scrapClaimed?: boolean`.

### `GameState` & Persistência
* Salvo no `localStorage` com a chave `SAVE_STORAGE_KEY = 'undermarket_setor07_save_v2'` (`src/data/gameData.ts`).
* Contém: `playerName`, `shopName`, `setupDone`, `day`, `hour`, `minute`, `money`, `parts`, `supplies`, `stamina`, `maxStamina`, `tired`, `coffeeSipsToday`, `language`, `tools`, `licenses`, `activeBulletinId`, `shopOpen`, `radioOn`, `inventory`, `backpackTier` (`1|2|3`), `backpackInventory`, `soldCount`, `repairedCount`, `dailyStats`, `reputationStars`, `reputationPoints`, `reputationPointsToNext`, `properties`, `npcRelationships`, e `activeLoans` (estendido via module augmentation em `src/engine/tradeEngine.ts`).

---

## 2. Contratos de Props das Cenas Principais

### `District04SceneProps` (`src/scenes/District04Scene.tsx`)
```ts
export interface District04SceneProps {
  money: number;
  hour: number;
  minute: number;
  day: number;
  stamina: number;
  maxStamina: number;
  supplies: number;
  playerName: string;
  spawnAt?: 'estacao_trem_d04' | 'elevador_d04' | 'bloco_carvalho';
  onEnterTrainToD03: () => void;
  onEnterElevator: () => void;
  onOpenMap: () => void;
  onAdvanceTime: (hours: number) => void;
  onUpdateMoney: (delta: number) => void;
  onRestoreStamina: (amount: number) => void;
  onNotify: (msg: string) => void;
}
```

### `ElevatorSceneProps` (`src/scenes/ElevatorScene.tsx`)
```ts
export interface ElevatorSceneProps {
  elevatorId?: 'elevador_meio' | 'elevador';
  initialDistrict?: number; // padrão: 3
  money: number;
  hour: number;
  minute: number;
  day: number;
  playerName: string;
  onClose: () => void;
  onOpenMap?: () => void;
  onAdvanceTime: (hours: number) => void;
  onNotify: (msg: string) => void;
  onDisembarkDistrict?: (districtNumber: number) => void;
  targetDistrict?: number;
  onArriveDistrict?: (districtNumber: number) => void;
  stamina?: number;
  maxStamina?: number;
}
```

### `TrainCarriageSceneProps` (`src/scenes/TrainCarriageScene.tsx`)
```ts
export interface TrainCarriageSceneProps {
  money: number;
  hour: number;
  minute: number;
  day: number;
  playerName: string;
  onClose: () => void;
  onAdvanceTime: (hours: number) => void;
  onNotify: (msg: string) => void;
  onDisembarkD04?: () => void;
}
```

### `BoxingArenaSceneProps` (`src/scenes/BoxingArenaScene.tsx`)
`money`, `hour`, `minute`, `day`, `stamina`, `maxStamina`, `playerName`, `onClose`, `onAdvanceTime`, `onUpdateMoney`, `onUpdateStamina`, `onNotify`.

### `MarketStallSceneProps` (`src/scenes/MarketStallScene.tsx`)
`marketId` (`'ferro_velho' | 'oficina' | 'barracas_comida' | 'bar' | 'doca'`), `state`, `bulletin`, `conditionLabels`, `onUpdateState`, `onSyncStamina`, `onAdvanceTime`, `onNotify`, `onClose`.
