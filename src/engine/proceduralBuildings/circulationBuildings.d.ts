import type { PackBuildingSourceDef } from './lot1Buildings';

export declare const CIRCULATION_DEFS: readonly PackBuildingSourceDef[];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export declare function createCirculationArchitecture(core: Record<string, any>): Record<string, (x: number, y: number) => void>;
