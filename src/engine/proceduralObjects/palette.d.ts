export interface OfficialObjectsPalette {
  outline: string;
  characterOutline: string;
  cavern: string;
  deep: string;
  rock: string[];
  pavement: string[];
  industrial: string[];
  concrete: string[];
  brick: string[];
  plaster: string[];
  tile: string[];
  greenPanel: string[];
  bluePanel: string[];
  wood: string[];
  bronze: string[];
  copper: string[];
  tank: string[];
  steel: string[];
  amber: string[];
  cyan: string[];
  hydro: string[];
  coral: string[];
  awning: string[];
  alarm: string;
}

export declare const PALETTE: OfficialObjectsPalette;

export declare function officialColor(value: string): string;
