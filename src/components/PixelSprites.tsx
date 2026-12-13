import React from 'react';
import type { InventoryItem, PlayerAppearance } from '../data/types';
import { getItemSlotSize, getItemSpriteUrl } from '../data/itemSprites';

interface PixelClientBustProps {
  coatColor?: string;
  skinColor?: string;
  hairColor?: string;
  goggles?: boolean;
  name: string;
}

/**
 * Canonical 16-bit frontal bust matching Row 3 Col 4 of the approved NPC base sheet:
 * square jaw with outer ears, readable 2x2 eyes, riveted shoulder pads, center zipper & amber seams.
 */
export const PixelClientBust: React.FC<PixelClientBustProps> = ({
  coatColor = '#4E3829',
  skinColor = '#D89B72',
  hairColor = '#3B281E',
  goggles = false,
  name,
}) => {
  return (
    <svg
      width="96"
      height="96"
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      role="img"
      aria-label={name}
      style={{ imageRendering: 'pixelated', display: 'block' }}
    >
      {/* 1. Hair Block */}
      <rect x="10" y="2" width="12" height="5" fill="#141013" />
      <rect x="11" y="3" width="10" height="4" fill={hairColor} />
      <rect x="12" y="3" width="6" height="1" fill="#5A3E2E" opacity="0.6" />

      {/* Tactical Goggles on forehead when equipped */}
      {goggles && (
        <>
          <rect x="11" y="4" width="10" height="2" fill="#1E2430" />
          <rect x="12" y="4" width="3" height="2" fill="#57C8C5" />
          <rect x="17" y="4" width="3" height="2" fill="#57C8C5" />
          <rect x="12" y="4" width="1" height="1" fill="#C6FAF8" />
          <rect x="17" y="4" width="1" height="1" fill="#C6FAF8" />
        </>
      )}

      {/* 2. Stepped Ears + Head Box */}
      <rect x="9" y="10" width="2" height="4" fill="#141013" />
      <rect x="21" y="10" width="2" height="4" fill="#141013" />
      <rect x="10" y="6" width="12" height="11" fill="#141013" />
      <rect x="11" y="7" width="10" height="9" fill={skinColor} />
      <rect x="11" y="7" width="10" height="2" fill={hairColor} />
      <rect x="18" y="9" width="3" height="7" fill="rgba(90, 44, 30, 0.28)" />
      <rect x="11" y="14" width="10" height="2" fill="rgba(90, 44, 30, 0.28)" />

      {/* 3. Brows & 2x2 Eyes with Glint */}
      <rect x="12" y="10" width="3" height="1" fill="#221611" />
      <rect x="17" y="10" width="3" height="1" fill="#221611" />
      <rect x="12" y="11" width="2" height="2" fill="#141013" />
      <rect x="13" y="11" width="1" height="1" fill="#F8FAFC" />
      <rect x="17" y="11" width="2" height="2" fill="#141013" />
      <rect x="18" y="11" width="1" height="1" fill="#D9E0EB" />

      {/* 4. Nose & Firm Mouth */}
      <rect x="15" y="12" width="1" height="2" fill="rgba(90, 44, 30, 0.45)" />
      <rect x="14" y="15" width="4" height="1" fill="#753528" />

      {/* 5. High Collar & Neck */}
      <rect x="13" y="16" width="6" height="4" fill="#141013" />
      <rect x="14" y="16" width="4" height="3" fill="rgba(90, 44, 30, 0.35)" />
      <rect x="11" y="18" width="10" height="3" fill="#141013" />
      <rect x="12" y="19" width="8" height="2" fill="#3B2B23" />

      {/* 6. Structured Torso, Riveted Shoulders & Amber Trim */}
      <rect x="6" y="20" width="20" height="12" fill="#141013" />
      <rect x="7" y="21" width="18" height="11" fill={coatColor} />
      <rect x="15" y="20" width="2" height="12" fill="#1A1C20" />

      {/* Riveted Shoulder Pads */}
      <rect x="7" y="22" width="3" height="6" fill="#38414E" />
      <rect x="8" y="23" width="1" height="1" fill="#CBD5E1" />
      <rect x="8" y="26" width="1" height="1" fill="#94A3B8" />
      <rect x="22" y="22" width="3" height="6" fill="#303844" />
      <rect x="23" y="23" width="1" height="1" fill="#CBD5E1" />
      <rect x="23" y="26" width="1" height="1" fill="#94A3B8" />

      {/* Signature Amber Cross + Pocket Detail */}
      <rect x="11" y="24" width="1" height="5" fill="#E29A3C" />
      <rect x="10" y="26" width="3" height="1" fill="#E29A3C" />
      <rect x="18" y="26" width="4" height="1" fill="#E29A3C" />
    </svg>
  );
};

/**
 * Pixel-art object icon resting separately on the counter surface or shown in the contextual panel.
 */
export const PixelCounterItem: React.FC<{
  category?: string;
  item?: Partial<InventoryItem> | null;
  spriteUrl?: string;
  size?: number;
  showSlotBadge?: boolean;
}> = ({ category = 'Eletrônico', item, spriteUrl, size = 42, showSlotBadge = false }) => {
  const resolvedUrl = spriteUrl || getItemSpriteUrl(item, category);
  const slotSize = getItemSlotSize(item, category);

  return (
    <div
      style={{
        width: size,
        height: size,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <img
        src={resolvedUrl}
        alt={item?.name || category}
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          imageRendering: 'pixelated',
          filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.85))',
        }}
      />
      {showSlotBadge && slotSize && slotSize !== '1x1' && (
        <span
          style={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            background: '#E29A3C',
            color: '#100D16',
            fontSize: '8px',
            fontWeight: 800,
            fontFamily: 'Consolas, monospace',
            padding: '0 3px',
            borderRadius: '2px',
            lineHeight: '11px',
            border: '1px solid #100D16',
          }}
        >
          {slotSize}
        </span>
      )}
    </div>
  );
};

export const PixelPlayerPortrait: React.FC<{ size?: number; name?: string; showFrame?: boolean; appearance?: PlayerAppearance }> = ({
  size = 110,
  name = 'Protagonista',
  showFrame = true,
  appearance,
}) => {
  const skin = { claro: '#F1B58A', quente: '#D89B72', castanho: '#B97852', escuro: '#875338' }[appearance?.skinTone ?? 'quente'];
  const skinShadow = { claro: '#C98662', quente: '#B5734C', castanho: '#8E513A', escuro: '#663A2C' }[appearance?.skinTone ?? 'quente'];
  const jacket = { oliva: '#3F4D38', ferrugem: '#70402F', azul_petroleo: '#294651', vinho: '#63333E' }[appearance?.jacketColor ?? 'oliva'];
  const hair = { castanho: '#3B281E', preto: '#17131E', ruivo: '#713A28', platinado: '#B9A98A' }[appearance?.hairColor ?? 'castanho'];
  const faceRadius = appearance?.faceShape === 'redondo' ? 3 : appearance?.faceShape === 'longo' ? 1 : 0;
  const bodyScale = appearance?.bodyBuild === 'forte' ? 1.08 : appearance?.bodyBuild === 'magro' ? 0.92 : 1;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Retrato de ${name}`}
      style={{ imageRendering: 'pixelated', display: 'block' }}
    >
      {/* Moldura Rústica Diegética de Madeira com Rebites de Latão */}
      {showFrame ? (
        <>
          <rect x="0" y="0" width="64" height="64" fill="#382215" />
          <rect x="2" y="2" width="60" height="60" fill="#24140B" />
          <rect x="4" y="4" width="56" height="56" fill="#17131E" />
          {/* Rebites de latão nas 4 quinas */}
          <rect x="2" y="2" width="3" height="3" fill="#D49638" /><rect x="3" y="3" width="1" height="1" fill="#F5D68B" />
          <rect x="59" y="2" width="3" height="3" fill="#D49638" /><rect x="60" y="3" width="1" height="1" fill="#F5D68B" />
          <rect x="2" y="59" width="3" height="3" fill="#D49638" /><rect x="3" y="60" width="1" height="1" fill="#F5D68B" />
          <rect x="59" y="59" width="3" height="3" fill="#D49638" /><rect x="60" y="60" width="1" height="1" fill="#F5D68B" />
        </>
      ) : (
        <rect x="0" y="0" width="64" height="64" fill="#17131E" />
      )}

      {/* Iluminação subterrânea chiaroscuro de fundo */}
      <rect x="5" y="5" width="26" height="54" fill="rgba(226,154,60,0.06)" />

      {/* Jaqueta & Busto (Largura de ombros padronizada: 48px) */}
      <rect x="8" y="44" width="48" height="16" fill="#141013" />
      <g transform={`translate(${32 - 32 * bodyScale} 0) scale(${bodyScale} 1)`}>
      <rect x="9" y="45" width="46" height="15" fill={jacket} />
      <rect x="12" y="47" width="20" height="13" fill={jacket} opacity="0.82" />
      <rect x="34" y="47" width="18" height="13" fill="#333F2E" />

      {/* Ombreiras com rebites duplos */}
      <rect x="9" y="46" width="6" height="12" fill="#2E3828" />
      <rect x="49" y="46" width="6" height="12" fill="#242C20" />
      <rect x="11" y="48" width="2" height="2" fill="#9EAF97" />
      <rect x="11" y="54" width="2" height="2" fill="#9EAF97" />
      <rect x="51" y="48" width="2" height="2" fill="#7D8B76" />
      <rect x="51" y="54" width="2" height="2" fill="#7D8B76" />

      {/* Alça de couro diagonal com fivela dourada */}
      <rect x="16" y="45" width="5" height="15" fill="#634027" />
      <rect x="16" y="51" width="6" height="5" fill="#D49638" />
      <rect x="18" y="53" width="2" height="2" fill="#24140B" />

      {/* LUPA ARTICULADA DE RELOJOEIRO NA LAPELA (ADEREÇO ICÔNICO) */}
      <rect x="40" y="47" width="8" height="8" fill="#141013" />
      <rect x="41" y="48" width="6" height="6" fill="#CFA24B" />
      <rect x="42" y="49" width="4" height="4" fill="#57C8C5" />
      <rect x="43" y="49" width="2" height="2" fill="#B6F3F1" />

      {/* Lenço Carmesim Dobrado Reto */}
      <rect x="20" y="39" width="24" height="7" fill="#141013" />
      <rect x="22" y="40" width="20" height="5" fill="#8A2C34" />
      <rect x="24" y="40" width="10" height="4" fill="#A83A44" />

      {/* Pescoço com chiaroscuro */}
      <rect x="26" y="34" width="12" height="7" fill="#B5734C" />
      <rect x="27" y="34" width="6" height="6" fill="#D89B72" />

      {/* Rosto Padronizado: Caixa Retangular 20x22px (x=22, y=14) */}
      <rect x="21" y="13" width="22" height="23" fill="#141013" />
      <rect x="22" y="14" width="20" height="21" rx={faceRadius} fill={skin} />
      {/* Sombra lateral chiaroscuro na face */}
      <rect x="34" y="14" width="8" height="21" fill={skinShadow} />
      <rect x="39" y="14" width="3" height="21" fill={skinShadow} opacity="0.8" />

      {/* Cabelo bloco volumoso com topete geométrico */}
      <rect x="20" y="8" width="24" height="9" fill="#141013" />
      <rect x="21" y="9" width="22" height="7" fill={hair} />
      <rect x="24" y="7" width="12" height="4" fill="#4D3527" />
      <rect x="26" y="9" width="7" height="2" fill="#694A38" />

      {/* Sobrancelhas retas de bloco */}
      <rect x="24" y="21" width="6" height="2" fill="#221611" />
      <rect x="34" y="21" width="6" height="2" fill="#221611" />

      {/* Olhos em bloco 3x2 com ponto de luz */}
      <rect x="25" y="24" width="4" height="3" fill="#141013" />
      <rect x="26" y="24" width="2" height="2" fill="#F2EAD9" />
      <rect x="27" y="24" width="1" height="2" fill="#141013" />
      <rect x="35" y="24" width="4" height="3" fill="#141013" />
      <rect x="36" y="24" width="2" height="2" fill="#D9CBB4" />
      <rect x="37" y="24" width="1" height="2" fill="#141013" />

      {/* Nariz minimalista reto com sombra */}
      <rect x="30" y="26" width="2" height="5" fill="#9E5E3B" />
      <rect x="32" y="28" width="2" height="3" fill="#854432" />

      {/* Boca reta firme */}
      <rect x="28" y="32" width="7" height="2" fill="#141013" />
      <rect x="29" y="32" width="5" height="1" fill="#753528" />

      {/* Queixo sombreado em bloco horizontal */}
      <rect x="25" y="33" width="14" height="2" fill={skinShadow} />
      </g>
      {appearance?.accessory === 'oculos' && <><rect x="22" y="23" width="10" height="5" fill="#141013" /><rect x="34" y="23" width="10" height="5" fill="#141013" /><rect x="31" y="24" width="4" height="2" fill="#141013" /></>}
      {appearance?.accessory === 'brinco' && <rect x="40" y="29" width="2" height="3" fill="#D49638" />}
    </svg>
  );
};

export const PixelPlayerAvatar: React.FC<{ size?: number; name?: string; appearance?: PlayerAppearance }> = ({
  size = 28,
  name = 'Protagonista',
  appearance,
}) => {
  return <PixelPlayerPortrait size={size} name={name} showFrame={size > 34} appearance={appearance} />;
};

export interface PixelDialoguePortraitProps {
  name: string;
  archetype?: string;
  coatColor?: string;
  skinColor?: string;
  size?: number;
}

/**
 * Detailed Pixel-Art NPC portrait with diegetic rustic frames and chiaroscuro lighting.
 * Directly detects the canonical characters of Nova Liberdade (Barkley, Seu Valter, Lisa, Beto, etc.)
 * or renders a standardized Pixel Brutalista character adhering strictly to docs/DIRECAO_VISUAL_NPCS.md.
 */
export const PixelDialoguePortrait: React.FC<PixelDialoguePortraitProps> = ({
  name,
  archetype = 'Cidadão',
  coatColor = '#473623',
  skinColor = '#EDA067',
  size = 110,
}) => {
  const normName = (name || '').toLowerCase();
  const normArch = (archetype || '').toLowerCase();

  const isBarkley = normName.includes('barkley') || normArch.includes('coletor');
  const isValter = normName.includes('valter') || normName.includes('ratão') || normArch.includes('mercador') || normArch.includes('antiquário');
  const isLisa = normName.includes('lisa') || normName.includes('muller') || normArch.includes('informante');
  const isBeto = normName.includes('beto') || normName.includes('trilho') || normArch.includes('mecânico') || normArch.includes('soldador');
  const isGuarda = normName.includes('braga') || normArch.includes('guarda') || normArch.includes('militar') || normArch.includes('segurança');

  // --- BARKLEY (O COLETOR DA SUPERFÍCIE) ---
  if (isBarkley) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`${name} (${archetype})`}
        style={{ imageRendering: 'pixelated', display: 'block' }}
      >
        <rect x="0" y="0" width="64" height="64" fill="#23272E" />
        <rect x="2" y="2" width="60" height="60" fill="#14171D" />
        <rect x="4" y="4" width="56" height="56" fill="#101217" />
        <rect x="2" y="2" width="3" height="3" fill="#606D7D" /><rect x="3" y="3" width="1" height="1" fill="#9AB0C7" />
        <rect x="59" y="2" width="3" height="3" fill="#606D7D" /><rect x="60" y="3" width="1" height="1" fill="#9AB0C7" />
        <rect x="2" y="59" width="3" height="3" fill="#606D7D" /><rect x="3" y="60" width="1" height="1" fill="#9AB0C7" />
        <rect x="59" y="59" width="3" height="3" fill="#606D7D" /><rect x="60" y="60" width="1" height="1" fill="#9AB0C7" />

        <rect x="8" y="44" width="48" height="16" fill="#141013" />
        <rect x="9" y="45" width="46" height="15" fill="#7A6C53" />
        <rect x="12" y="47" width="20" height="13" fill="#8F8064" />
        <rect x="34" y="47" width="18" height="13" fill="#544837" />

        <rect x="8" y="42" width="5" height="18" fill="#3E474F" />
        <rect x="51" y="42" width="5" height="18" fill="#2A3036" />

        <rect x="20" y="37" width="24" height="10" fill="#141013" />
        <rect x="22" y="38" width="20" height="8" fill="#20262E" />
        <rect x="25" y="40" width="14" height="4" fill="#353F4D" />
        <rect x="23" y="41" width="3" height="4" fill="#E29A3C" />
        <rect x="38" y="41" width="3" height="4" fill="#E29A3C" />

        <rect x="21" y="13" width="22" height="23" fill="#141013" />
        <rect x="22" y="14" width="20" height="21" fill="#C48A60" />
        <rect x="34" y="14" width="8" height="21" fill="#9C633D" />
        <rect x="22" y="27" width="20" height="8" fill="#7D4B29" />
        <rect x="25" y="24" width="2" height="6" fill="#E07567" />

        <rect x="18" y="9" width="28" height="7" fill="#141013" />
        <rect x="19" y="10" width="26" height="5" fill="#242C36" />
        <rect x="22" y="11" width="7" height="3" fill="#E29A3C" /><rect x="23" y="11" width="2" height="1" fill="#FEF08A" />
        <rect x="34" y="11" width="7" height="3" fill="#E29A3C" /><rect x="35" y="11" width="2" height="1" fill="#FEF08A" />

        <rect x="24" y="21" width="6" height="2" fill="#20150D" />
        <rect x="34" y="21" width="6" height="2" fill="#20150D" />
        <rect x="25" y="23" width="4" height="2" fill="#141013" />
        <rect x="35" y="23" width="4" height="2" fill="#141013" />
      </svg>
    );
  }

  // --- SEU VALTER / DOM RATÃO ---
  if (isValter) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`${name} (${archetype})`}
        style={{ imageRendering: 'pixelated', display: 'block' }}
      >
        <rect x="0" y="0" width="64" height="64" fill="#2B1A11" />
        <rect x="2" y="2" width="60" height="60" fill="#1C0F08" />
        <rect x="4" y="4" width="56" height="56" fill="#12151E" />
        <rect x="2" y="2" width="3" height="3" fill="#C47D33" />
        <rect x="59" y="2" width="3" height="3" fill="#C47D33" />
        <rect x="2" y="59" width="3" height="3" fill="#C47D33" />
        <rect x="59" y="59" width="3" height="3" fill="#C47D33" />

        <rect x="8" y="44" width="48" height="16" fill="#141013" />
        <rect x="9" y="45" width="46" height="15" fill="#151D2B" />
        <rect x="20" y="45" width="24" height="15" fill="#5B1E2C" />
        <rect x="31" y="46" width="2" height="14" fill="#D49638" />

        <rect x="26" y="38" width="12" height="8" fill="#E8D7B6" />
        <rect x="30" y="39" width="4" height="4" fill="#8A2C34" />

        <rect x="21" y="15" width="22" height="23" fill="#141013" />
        <rect x="22" y="16" width="20" height="21" fill="#E0B292" />
        <rect x="34" y="16" width="8" height="21" fill="#BA8060" />

        <rect x="14" y="10" width="36" height="5" fill="#141013" />
        <rect x="15" y="11" width="34" height="3" fill="#181C24" />
        <rect x="20" y="0" width="24" height="11" fill="#232936" />
        <rect x="20" y="8" width="24" height="3" fill="#8A2C34" />

        <rect x="39" y="5" width="8" height="6" fill="#141013" />
        <rect x="40" y="6" width="6" height="4" fill="#8C8D94" />
        <rect x="44" y="7" width="2" height="2" fill="#FFB3BE" />
        <rect x="41" y="6" width="1" height="1" fill="#141013" />

        <rect x="24" y="31" width="16" height="2" fill="#261711" />
        <rect x="22" y="30" width="2" height="2" fill="#261711" />
        <rect x="40" y="30" width="2" height="2" fill="#261711" />

        <rect x="28" y="34" width="8" height="2" fill="#141013" />
        <rect x="30" y="34" width="2" height="2" fill="#F5D68B" />

        <rect x="24" y="21" width="7" height="7" fill="#D49638" />
        <rect x="25" y="22" width="5" height="5" fill="#E0B292" />
        <rect x="26" y="23" width="3" height="3" fill="#F8FAFC" />
        <rect x="27" y="24" width="1" height="1" fill="#141013" />

        <rect x="35" y="24" width="4" height="2" fill="#141013" />
      </svg>
    );
  }

  // --- LISA MULLER ---
  if (isLisa) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`${name} (${archetype})`}
        style={{ imageRendering: 'pixelated', display: 'block' }}
      >
        <rect x="0" y="0" width="64" height="64" fill="#36281E" />
        <rect x="2" y="2" width="60" height="60" fill="#211812" />
        <rect x="4" y="4" width="56" height="56" fill="#14121A" />
        <rect x="2" y="2" width="3" height="3" fill="#C86D49" />
        <rect x="59" y="2" width="3" height="3" fill="#C86D49" />
        <rect x="2" y="59" width="3" height="3" fill="#C86D49" />
        <rect x="59" y="59" width="3" height="3" fill="#C86D49" />

        <rect x="8" y="44" width="48" height="16" fill="#141013" />
        <rect x="9" y="45" width="46" height="15" fill="#932C38" />
        <rect x="22" y="45" width="20" height="15" fill="#1A1C23" />
        <rect x="11" y="46" width="4" height="14" fill="#4D3220" />

        <rect x="24" y="36" width="16" height="10" fill="#1A1C23" />

        <rect x="21" y="14" width="22" height="23" fill="#141013" />
        <rect x="22" y="15" width="20" height="21" fill="#DFA785" />
        <rect x="34" y="15" width="8" height="21" fill="#B87856" />

        <rect x="17" y="7" width="30" height="10" fill="#1C1B24" />
        <rect x="16" y="12" width="6" height="18" fill="#1C1B24" />
        <rect x="42" y="12" width="6" height="18" fill="#14131A" />

        <rect x="18" y="28" width="3" height="7" fill="#E29A3C" />
        <rect x="18" y="30" width="3" height="1" fill="#57C8C5" />
        <rect x="18" y="32" width="3" height="1" fill="#A84742" />

        <rect x="24" y="22" width="5" height="1" fill="#2B1F1A" />
        <rect x="34" y="22" width="5" height="1" fill="#2B1F1A" />
        <rect x="25" y="24" width="4" height="3" fill="#141013" />
        <rect x="26" y="24" width="2" height="2" fill="#F8FAFC" />
        <rect x="35" y="24" width="4" height="3" fill="#141013" />
        <rect x="36" y="24" width="2" height="2" fill="#D9E0EB" />

        <rect x="31" y="27" width="2" height="4" fill="#B87856" />
        <rect x="29" y="33" width="6" height="2" fill="#A83A44" />
      </svg>
    );
  }

  // --- BETO DO TRILHO ---
  if (isBeto) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`${name} (${archetype})`}
        style={{ imageRendering: 'pixelated', display: 'block' }}
      >
        <rect x="0" y="0" width="64" height="64" fill="#262C33" />
        <rect x="2" y="2" width="60" height="60" fill="#171B20" />
        <rect x="4" y="4" width="56" height="56" fill="#101418" />
        <rect x="2" y="2" width="3" height="3" fill="#8592A3" />
        <rect x="59" y="2" width="3" height="3" fill="#8592A3" />
        <rect x="2" y="59" width="3" height="3" fill="#8592A3" />
        <rect x="59" y="59" width="3" height="3" fill="#8592A3" />

        <rect x="8" y="44" width="48" height="16" fill="#141013" />
        <rect x="9" y="45" width="46" height="15" fill="#454B54" />
        <rect x="9" y="52" width="46" height="8" fill="#264453" />

        <rect x="21" y="14" width="22" height="23" fill="#141013" />
        <rect x="22" y="15" width="20" height="21" fill="#CB9168" />
        <rect x="34" y="15" width="8" height="21" fill="#A46D4A" />

        <rect x="18" y="9" width="28" height="7" fill="#141013" />
        <rect x="19" y="10" width="26" height="5" fill="#1F2429" />
        <rect x="22" y="11" width="7" height="3" fill="#57C8C5" /><rect x="23" y="11" width="2" height="1" fill="#C4FFFD" />
        <rect x="34" y="11" width="7" height="3" fill="#57C8C5" /><rect x="35" y="11" width="2" height="1" fill="#C4FFFD" />

        <rect x="36" y="26" width="4" height="2" fill="#1A1C20" />
        <rect x="38" y="28" width="2" height="1" fill="#1A1C20" />

        <rect x="27" y="32" width="10" height="3" fill="#141013" />
        <rect x="28" y="33" width="8" height="2" fill="#FFFFFF" />
        <rect x="30" y="33" width="2" height="2" fill="#E6AF3A" />

        <rect x="24" y="22" width="6" height="2" fill="#221611" />
        <rect x="34" y="22" width="6" height="2" fill="#221611" />
        <rect x="25" y="24" width="4" height="2" fill="#141013" />
        <rect x="35" y="24" width="4" height="2" fill="#141013" />
      </svg>
    );
  }

  // --- SGT. BRAGA / GUARDA DISTRITAL ---
  if (isGuarda) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`${name} (${archetype})`}
        style={{ imageRendering: 'pixelated', display: 'block' }}
      >
        <rect x="0" y="0" width="64" height="64" fill="#1E232B" />
        <rect x="2" y="2" width="60" height="60" fill="#12161C" />
        <rect x="4" y="4" width="56" height="56" fill="#0E1116" />
        <rect x="2" y="2" width="3" height="3" fill="#94A3B8" />
        <rect x="59" y="2" width="3" height="3" fill="#94A3B8" />
        <rect x="2" y="59" width="3" height="3" fill="#94A3B8" />
        <rect x="59" y="59" width="3" height="3" fill="#94A3B8" />

        {/* Jaqueta Militar Balística Azul-Noite */}
        <rect x="8" y="44" width="48" height="16" fill="#141013" />
        <rect x="9" y="45" width="46" height="15" fill="#1E293B" />
        <rect x="12" y="47" width="20" height="13" fill="#334155" />
        {/* Distintivo de latão polido */}
        <rect x="38" y="48" width="6" height="6" fill="#D49638" />
        <rect x="40" y="50" width="2" height="2" fill="#FDE047" />

        {/* Rosto severo com queixo quadrado */}
        <rect x="21" y="16" width="22" height="23" fill="#141013" />
        <rect x="22" y="17" width="20" height="21" fill="#C48A60" />
        <rect x="34" y="17" width="8" height="21" fill="#9C633D" />

        {/* Quepe Rígido Militar projetando sombra */}
        <rect x="14" y="12" width="36" height="5" fill="#0F172A" />
        <rect x="17" y="5" width="30" height="9" fill="#1E293B" />
        <rect x="17" y="12" width="30" height="2" fill="#D49638" /> {/* Faixa dourada */}
        <rect x="30" y="7" width="4" height="4" fill="#D49638" /> {/* Brasão */}
        <rect x="20" y="17" width="24" height="4" fill="rgba(0,0,0,0.55)" /> {/* Sombra dos olhos */}

        {/* Olhar severo */}
        <rect x="24" y="23" width="6" height="2" fill="#141013" />
        <rect x="34" y="23" width="6" height="2" fill="#141013" />
        <rect x="28" y="32" width="8" height="2" fill="#141013" />
      </svg>
    );
  }

  // --- GENERIC / PADRÃO PROCEDURAL BRUTALISTA REFINADO ---
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${name} (${archetype})`}
      style={{ imageRendering: 'pixelated', display: 'block' }}
    >
      <rect x="0" y="0" width="64" height="64" fill="#2E241E" />
      <rect x="2" y="2" width="60" height="60" fill="#1A1410" />
      <rect x="4" y="4" width="56" height="56" fill="#15121A" />
      <rect x="2" y="2" width="3" height="3" fill="#CFA24B" />
      <rect x="59" y="2" width="3" height="3" fill="#CFA24B" />
      <rect x="2" y="59" width="3" height="3" fill="#CFA24B" />
      <rect x="59" y="59" width="3" height="3" fill="#CFA24B" />

      {/* Busto com coatColor */}
      <rect x="8" y="44" width="48" height="16" fill="#141013" />
      <rect x="9" y="45" width="46" height="15" fill={coatColor} />
      <rect x="11" y="46" width="5" height="11" fill="rgba(0,0,0,0.25)" />
      <rect x="48" y="46" width="5" height="11" fill="rgba(0,0,0,0.35)" />
      <rect x="12" y="48" width="2" height="2" fill="#9EAF97" />
      <rect x="50" y="48" width="2" height="2" fill="#7C8A76" />

      {/* Rosto com skinColor */}
      <rect x="21" y="14" width="22" height="23" fill="#141013" />
      <rect x="22" y="15" width="20" height="21" fill={skinColor} />
      <rect x="34" y="15" width="8" height="21" fill="rgba(0,0,0,0.18)" />

      {/* Cabelo em bloco escuro */}
      <rect x="20" y="8" width="24" height="8" fill="#141013" />
      <rect x="21" y="9" width="22" height="6" fill="#241B18" />

      {/* Olhos e sobrancelhas retas */}
      <rect x="24" y="22" width="6" height="2" fill="#141013" />
      <rect x="34" y="22" width="6" height="2" fill="#141013" />
      <rect x="25" y="24" width="4" height="2" fill="#141013" />
      <rect x="26" y="24" width="2" height="2" fill="#F8FAFC" />
      <rect x="35" y="24" width="4" height="2" fill="#141013" />
      <rect x="36" y="24" width="2" height="2" fill="#D9E0EB" />

      <rect x="30" y="27" width="2" height="4" fill="rgba(0,0,0,0.2)" />
      <rect x="28" y="33" width="8" height="2" fill="#141013" />
    </svg>
  );
};
