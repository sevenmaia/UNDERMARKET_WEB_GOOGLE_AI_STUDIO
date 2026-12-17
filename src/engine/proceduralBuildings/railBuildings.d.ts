import type { PackBuildingSourceDef } from './lot1Buildings';

export declare const RAIL_DEFS: readonly PackBuildingSourceDef[];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export declare function createRailArchitecture(core: Record<string, any>): Record<string, (x: number, y: number) => void>;
