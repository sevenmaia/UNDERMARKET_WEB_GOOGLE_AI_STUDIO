import type { Lot2BuildingSourceDef } from './lot2Buildings';

export interface PackBuildingSourceDef {
  readonly id: string;
  readonly name: string;
  readonly district?: string;
  readonly category?: string;
  readonly floors?: number;
  readonly w: number;
  readonly h: number;
  readonly fn: string;
  readonly description: string;
}

export declare const LOT1_DEFS: readonly (PackBuildingSourceDef | Lot2BuildingSourceDef)[];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export declare function createLot1Architecture(core: Record<string, any>): Record<string, (x: number, y: number) => void>;
