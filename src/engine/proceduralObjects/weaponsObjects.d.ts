import type { ObjectCanvasState, ObjectSourceDef } from './vehiclesObjects';

export declare const OBJECT_DEFS: readonly ObjectSourceDef[];

export declare function createObjectArt(
  g: CanvasRenderingContext2D,
  state: ObjectCanvasState,
): Record<string, (view: string) => void>;
