export interface RawSignSlot {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  defaultText: string;
  textColor: string;
}

export interface RawDoorRect {
  id?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: string;
}

export interface RawLightSlot {
  x: number;
  y: number;
  r: number;
  alpha: number;
  color?: string;
  alwaysOn?: boolean;
}

export type ProceduralMotionKind =
  | 'fan'
  | 'vapor'
  | 'laundry'
  | 'irrigation'
  | 'growGlow'
  | 'punchBag'
  | 'marqueeBulbs'
  | 'terminalBlink'
  | 'miniTrain'
  | 'liftCar'
  | 'liftIndicators'
  | 'waterBubbles'
  | 'reelSpin'
  | 'slidingGate'
  | 'liftDeck'
  | 'railSignal'
  | 'wheel'
  | 'scan'
  | 'beacon'
  | 'level'
  | 'gateSteel'
  | 'shutter'
  | 'lift';

export interface RawMotionSlot {
  id?: string;
  kind: ProceduralMotionKind;
  x: number;
  y: number;
  w: number;
  h: number;
  speed?: number;
  step?: number;
  radius?: number;
  alwaysOn?: boolean;
  powered?: boolean;
  guard?: boolean;
  style?: string;
  top?: number;
  bottom?: number;
  deckX?: number;
  deckW?: number;
  color?: string;
  phase?: number;
  bagW?: number;
  bagH?: number;
  chain?: number;
  garments?: Array<{ x: number; w: number; h: number; color: string }>;
}

export interface ProceduralCoreState {
  seed: number;
  lights: boolean;
  signSlots: RawSignSlot[];
  doorRects: RawDoorRect[];
  lightSlots: RawLightSlot[];
  motionSlots?: RawMotionSlot[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export declare function createCore(ctx: CanvasRenderingContext2D, state: ProceduralCoreState): Record<string, any>;
