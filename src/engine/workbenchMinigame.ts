import type { InventoryItem } from '../data/types';

export type InteractiveBenchTool =
  | 'lupa'
  | 'scanner'
  | 'spray'
  | 'cloth'
  | 'solder'
  | 'screwdriver';

export const TOOL_CURSOR_SPRITES: Record<
  InteractiveBenchTool,
  { label: string; spriteUrl: string; hint: string }
> = {
  lupa: {
    label: 'Lupa 2.2x',
    spriteUrl: '/sprites/objetos/lupa_fer001.png',
    hint: 'Passe a lente sobre os 3 pontos do objeto para ampliar detalhes, lacre e procedência.',
  },
  scanner: {
    label: 'Scanner Raio-X',
    spriteUrl: '/sprites/objetos/scanner_fer002.png',
    hint: 'Varra o objeto da esquerda para a direita com o leitor X-Ray até atingir 85% do circuito.',
  },
  spray: {
    label: 'Borrifador',
    spriteUrl: '/sprites/objetos/solucao_limpeza_fer016.png',
    hint: 'Segure o clique sobre a sujeira para borrifar solvente antes de passar o pano.',
  },
  cloth: {
    label: 'Pano de Limpeza',
    spriteUrl: '/sprites/objetos/pano_limpeza_fer015.png',
    hint: 'Segure o clique e esfregue o pano sobre o objeto até remover a fuligem e oxidação.',
  },
  solder: {
    label: 'Ferro de Solda',
    spriteUrl: '/sprites/objetos/ferro_solda_fer011.png',
    hint: 'Encoste a ponta quente e segure o clique em cada ponto de solda trincado até fundir.',
  },
  screwdriver: {
    label: 'Chave de Fenda',
    spriteUrl: '/sprites/objetos/chave_fenda_fer003.png',
    hint: 'Segure o clique nos 4 parafusos para abrir a tampa e depois clique para trocar o componente.',
  },
};

export interface LupaHotspot {
  id: string;
  nx: number;
  ny: number;
  title: string;
  clue: string;
  severity: 'ok' | 'warn' | 'danger';
  progress: number;
  revealed: boolean;
}

export interface SolderJoint {
  id: string;
  nx: number;
  ny: number;
  label: string;
  progress: number;
  done: boolean;
}

export interface ScrewPoint {
  id: string;
  nx: number;
  ny: number;
  angle: number;
  progress: number;
  removed: boolean;
}

export interface DirtBlotch {
  nx: number;
  ny: number;
  radius: number;
  alpha: number;
  color: string;
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates 3 well-spaced inspection zones for the magnifying lens on an item.
 */
export function generateLupaHotspots(item: InventoryItem): LupaHotspot[] {
  const rng = mulberry32(hashString(`${item.id}:${item.name}:lupa`));
  const jitter = () => (rng() - 0.5) * 0.08;

  const provenanceSeverity: 'ok' | 'warn' | 'danger' =
    item.isStolen && !item.forgedLegalLabel
      ? 'danger'
      : item.forgedLegalLabel
        ? 'warn'
        : 'ok';

  const provenanceClue =
    item.isStolen && !item.forgedLegalLabel
      ? `⚠️ ROUBADO (${item.stolenOriginDistrict ?? 'D03'}): ${item.stolenClue ?? 'Nº de série raspado!'}`
      : item.forgedLegalLabel
        ? `Selo forjado: ${item.forgedLabelTitle || 'Etiqueta irregular'}`
        : `Procedência: ${item.origin}`;

  const preRevealed = Boolean(item.inspectedLupa);

  return [
    {
      id: 'wear',
      nx: Math.max(0.22, Math.min(0.42, 0.30 + jitter())),
      ny: Math.max(0.24, Math.min(0.44, 0.34 + jitter())),
      title: 'Carcaça & Desgaste',
      clue: item.externalWear || 'Desgaste compatível com uso subterrâneo.',
      severity: item.condition === 'broken' || item.condition === 'worn' ? 'warn' : 'ok',
      progress: preRevealed ? 1 : 0,
      revealed: preRevealed,
    },
    {
      id: 'seal',
      nx: Math.max(0.56, Math.min(0.78, 0.68 + jitter())),
      ny: Math.max(0.26, Math.min(0.50, 0.38 + jitter())),
      title: 'Lacre Técnico',
      clue: item.authentic
        ? 'Lacre original íntegro — peça autêntica.'
        : 'Adulteração externa detectada no lacre!',
      severity: item.authentic ? 'ok' : 'danger',
      progress: preRevealed ? 1 : 0,
      revealed: preRevealed,
    },
    {
      id: 'serial',
      nx: Math.max(0.36, Math.min(0.66, 0.50 + jitter())),
      ny: Math.max(0.58, Math.min(0.78, 0.68 + jitter())),
      title: 'Marcação / Patrimônio',
      clue: provenanceClue,
      severity: provenanceSeverity,
      progress: preRevealed ? 1 : 0,
      revealed: preRevealed,
    },
  ];
}

/**
 * Generates 3–4 cracked solder joints over the item's silhouette with enforced spacing.
 */
export function generateSolderJoints(item: InventoryItem): SolderJoint[] {
  const rng = mulberry32(hashString(`${item.id}:${item.name}:solder`));
  const count = item.condition === 'broken' ? 4 : 3;
  const labels = ['Trilha A1', 'Terminal +, -', 'Conector Principal', 'Ponte de Aterramento'];
  const anchors = [
    { nx: 0.30, ny: 0.34 },
    { nx: 0.68, ny: 0.36 },
    { nx: 0.36, ny: 0.68 },
    { nx: 0.70, ny: 0.66 },
  ];

  const joints: SolderJoint[] = [];
  for (let i = 0; i < count; i++) {
    const base = anchors[i];
    const nx = Math.max(0.24, Math.min(0.76, base.nx + (rng() - 0.5) * 0.08));
    const ny = Math.max(0.26, Math.min(0.74, base.ny + (rng() - 0.5) * 0.08));
    joints.push({
      id: `joint-${i}`,
      nx,
      ny,
      label: labels[i] ?? `Ponto ${i + 1}`,
      progress: 0,
      done: false,
    });
  }
  return joints;
}

/**
 * Generates 4 corner housing screws for disassembly with the screwdriver.
 */
export function generateScrewPoints(item: InventoryItem): ScrewPoint[] {
  const rng = mulberry32(hashString(`${item.id}:${item.name}:screws`));
  const corners = [
    { nx: 0.22, ny: 0.24 },
    { nx: 0.78, ny: 0.24 },
    { nx: 0.22, ny: 0.76 },
    { nx: 0.78, ny: 0.76 },
  ];

  return corners.map((c, idx) => ({
    id: `screw-${idx}`,
    nx: Math.max(0.18, Math.min(0.82, c.nx + (rng() - 0.5) * 0.05)),
    ny: Math.max(0.18, Math.min(0.82, c.ny + (rng() - 0.5) * 0.05)),
    angle: rng() * Math.PI * 2,
    progress: 0,
    removed: false,
  }));
}

/**
 * Generates organic soot, mineral dust, and rust blotches over the item area.
 */
export function generateDirtBlotches(item: InventoryItem): DirtBlotch[] {
  const rng = mulberry32(hashString(`${item.id}:${item.name}:dirt`));
  const heavy = item.condition === 'broken' || item.condition === 'worn';
  const count = heavy ? 30 : 22;
  const palette = ['#2B2118', '#3B2B1E', '#4F3420', '#5A3A22', '#262321'];

  const blotches: DirtBlotch[] = [];
  for (let i = 0; i < count; i++) {
    blotches.push({
      nx: 0.20 + rng() * 0.60,
      ny: 0.20 + rng() * 0.60,
      radius: (heavy ? 18 : 14) + rng() * 18,
      alpha: (heavy ? 0.58 : 0.44) + rng() * 0.25,
      color: palette[Math.floor(rng() * palette.length)],
    });
  }
  return blotches;
}
