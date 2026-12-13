import type { LocationId } from '../data/types';

export interface EngineCallbacks {
  menuMode?: boolean;
  initialStamina?: number;
  maxStamina?: number;
  initialTired?: boolean;
  initialShopName?: string;
  onNearbyChange?: (locationId: LocationId | null) => void;
  onEnterLocation?: (locationId: LocationId) => void;
  onStaminaUpdate?: (stamina: number, tired: boolean) => void;
  onTrainPass?: () => void;
  onInteractStreetNpc?: (npcId: string) => void;
  onNearbyNpcChange?: (npcId: string | null) => void;
}

export interface DistrictEngineHandle {
  destroy: () => void;
  teleportTo: (locationId: LocationId) => void;
  setPaused: (paused: boolean) => void;
  setMoveInput: (dir: -1 | 0 | 1, run?: boolean) => void;
  triggerInteract: () => void;
  setStaminaState: (stamina: number, tired: boolean) => void;
  setShopSign: (name: string) => void;
}

export declare const WORLD_WIDTH: number;
export declare const STREET_LOCATIONS: Array<{
  id: LocationId;
  x: number;
  width: number;
  color: string;
  sign: string;
  tag: string;
  isElevator?: boolean;
}>;

export declare function createDistrictEngine(
  canvas: HTMLCanvasElement,
  callbacks: EngineCallbacks,
): DistrictEngineHandle;
