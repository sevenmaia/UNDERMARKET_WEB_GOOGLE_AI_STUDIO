export type WeaponEffectKind =
  | 'flash'
  | 'scatter'
  | 'heavy'
  | 'arc'
  | 'burst'
  | 'slash'
  | 'electric'
  | 'shockSlash'
  | 'flame';

export interface WeaponStatusSpec {
  readonly kind: 'stun' | 'burn';
  readonly ms?: number;
  readonly ticks?: number;
  readonly hp?: number;
  readonly intervalMs?: number;
}

export interface WeaponCombatStat {
  readonly id: string;
  readonly damage: number;
  readonly cooldownMs: number;
  readonly reachCells: number;
  readonly effect: WeaponEffectKind;
  readonly durationMs: number;
  readonly impactMs: number;
  readonly emit: { readonly x: number; readonly y: number };
  readonly damageType: 'impacto' | 'corte' | 'elétrico' | 'térmico' | 'explosivo';
  readonly status: WeaponStatusSpec | null;
}

export interface WeaponDamageEvent {
  atMs: number;
  hp: number;
  type: string;
}

export interface WeaponsArtAdapter {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  prepareAsset: (id: string, opts?: { view?: string; lights?: boolean }) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  drawAsset: (g: CanvasRenderingContext2D, id: string, x: number, groundY: number, opts?: Record<string, any>) => any;
}

export declare const EFFECT_LABELS: Record<WeaponEffectKind, string>;
export declare const COMBAT_STATS: Record<string, WeaponCombatStat>;
export declare function getCombatStats(id: string): WeaponCombatStat;
export declare function damageEvents(id: string): WeaponDamageEvent[];
export declare function totalDamage(id: string): number;
export declare function attackEndMs(id: string): number;
export declare function attackFrame(
  id: string,
  elapsedMs: number,
): {
  t: number;
  u: number;
  active: boolean;
  shift: number;
  dy: number;
  impact: boolean;
  stunned: boolean;
  burning: boolean;
};
export declare function drawAttackFrame(
  g: CanvasRenderingContext2D,
  art: WeaponsArtAdapter,
  id: string,
  x: number,
  groundY: number,
  options?: {
    elapsedMs?: number;
    view?: 'side-right' | 'side-left';
    scale?: number;
    lights?: boolean;
    targetX?: number;
    targetY?: number;
    hit?: boolean;
    drawWeapon?: boolean;
  },
): {
  t: number;
  u: number;
  active: boolean;
  shift: number;
  dy: number;
  impact: boolean;
  stunned: boolean;
  burning: boolean;
  emit: { x: number; y: number };
  target: { x: number; y: number };
};
