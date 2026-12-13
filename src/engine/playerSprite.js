/**
 * Protagonist 24x44 canonical sprite sheet adapter.
 * Delegates to the unified character renderer so hero and NPCs share identical proportions.
 */
import { deriveProfileFromPlayerAppearance, getUnifiedSpriteSheet } from './unifiedCharacter';

export function createPlayerSpriteSheet(appearance) {
  return getUnifiedSpriteSheet(deriveProfileFromPlayerAppearance(appearance));
}
