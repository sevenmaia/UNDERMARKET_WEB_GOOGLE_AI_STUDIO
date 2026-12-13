/**
 * NPC-base procedural do UNDERMARKET.
 *
 * O modelo usa deliberadamente a mesma matriz de proporção do protagonista:
 * cabeça quadrada, tronco compacto, pernas curtas e contorno pixelado.
 * Variações futuras devem alterar apenas paleta/rosto/roupa, nunca a escala.
 */
import {
  deriveProfileFromPlayerAppearance,
  getUnifiedSpriteSheet,
  UNIFIED_BASE_PROPORTIONS,
} from './unifiedCharacter';

export const NPC_BASE_PROPORTIONS = Object.freeze({
  logicalWidth: UNIFIED_BASE_PROPORTIONS.logicalWidth,
  logicalHeight: UNIFIED_BASE_PROPORTIONS.logicalHeight,
  head: { x: 7, y: 0, width: 11, height: 11 },
  torso: { x: 4, y: 11, width: 16, height: 16 },
  legs: { x: 4, y: 27, width: 16, height: 17 },
});

/**
 * Retorna os frames do NPC-base em Canvas 2D gerados pelo motor unificado.
 */
export function createNpcSpriteSheet(appearance = {}) {
  const resolvedAppearance = {
    skinTone: appearance.skinTone || 'quente',
    hairStyle: appearance.hairStyle || 'topete',
    hairColor: appearance.hairColor || 'castanho',
    faceShape: appearance.faceShape || 'quadrado',
    bodyBuild: appearance.bodyBuild || 'medio',
    height: appearance.height || 'padrao',
    jacketColor: appearance.jacketColor || 'oliva',
    accessory: appearance.accessory || 'nenhum',
  };
  const baseProfile = deriveProfileFromPlayerAppearance(resolvedAppearance);
  const sheet = getUnifiedSpriteSheet({
    ...baseProfile,
    id: appearance.id || 'npc-base',
    scarfColor: appearance.scarfColor,
    hasSatchel: Boolean(appearance.hasSatchel),
    goggles: Boolean(appearance.goggles),
  });

  return {
    ...sheet,
    id: appearance.id || 'npc-base',
    appearance: {
      skinTone: resolvedAppearance.skinTone,
      hairStyle: resolvedAppearance.hairStyle,
      hairColor: resolvedAppearance.hairColor,
      bodyBuild: resolvedAppearance.bodyBuild,
      jacketColor: resolvedAppearance.jacketColor,
    },
    proportions: NPC_BASE_PROPORTIONS,
  };
}
