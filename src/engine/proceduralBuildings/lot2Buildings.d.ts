export interface Lot2BuildingSourceDef {
  readonly id: string;
  readonly name: string;
  readonly district: 'D02' | 'D03' | 'D04' | 'D06';
  readonly floors: number;
  readonly w: number;
  readonly h: number;
  readonly fn: string;
  readonly description: string;
}

export declare const LOT2_DEFS: readonly Lot2BuildingSourceDef[];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export declare function createLot2Architecture(core: Record<string, any>): Record<string, (x: number, y: number) => void>;
