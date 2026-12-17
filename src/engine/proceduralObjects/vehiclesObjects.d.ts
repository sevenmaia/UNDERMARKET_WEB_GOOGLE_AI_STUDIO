export interface ObjectSourceDef {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly w: number;
  readonly h: number;
  readonly frontW?: number;
  readonly fn: string;
  readonly description?: string;
}

export interface ObjectCanvasState {
  lights: boolean;
  motionSlots: Array<Record<string, unknown>>;
  lightSlots: Array<{ x: number; y: number; w: number; h: number; color: string }>;
  mountSlots: Array<Record<string, unknown>>;
  signRects: Array<{ id: string; x: number; y: number; w: number; h: number; defaultText: string; textColor: string }>;
  doorRects: Array<Record<string, unknown>>;
  decalSlots: Array<Record<string, unknown>>;
}

export declare const OBJECT_DEFS: readonly ObjectSourceDef[];

export declare function createObjectArt(
  g: CanvasRenderingContext2D,
  state: ObjectCanvasState,
): Record<string, (view: string) => void>;
