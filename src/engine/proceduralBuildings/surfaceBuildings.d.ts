import type { PackBuildingSourceDef } from './lot1Buildings';

export declare const SURFACE_DEFS: readonly PackBuildingSourceDef[];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export declare function createSurfaceArchitecture(core: Record<string, any>): Record<string, (x?: number, y?: number) => void>;
