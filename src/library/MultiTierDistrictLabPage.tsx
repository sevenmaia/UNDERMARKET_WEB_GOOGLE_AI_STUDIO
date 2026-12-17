import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Eye, Layers, MapPin, RefreshCw, TrainFront } from 'lucide-react';
import { drawUnifiedCharacter, type CharacterPose } from '../engine/unifiedCharacter';
import { LIBRARY_CHARACTERS } from './libraryCatalog';

type D05ZoneId = 'part1_urbano' | 'part2_mineracao' | 'd06_vielas' | 'd07_usina';
type TransitPhase = 'none' | 'to_part2' | 'to_part1';

interface Platform {
  id: string;
  tier: number;
  x1: number;
  x2: number;
  y: number;
}

interface DiagonalStair {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface VerticalLadder {
  id: string;
  x: number;
  yTop: number;
  yBottom: number;
}

interface PatrolNpc {
  id: string;
  zone: D05ZoneId;
  name: string;
  role: string;
  line: string;
  profileIdx: number;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  dir: 1 | -1;
  speed: number;
  walkPhase: number;
  pauseTimer: number;
}

const VIEW_H = 640;
const GROUND_Y = 552;
const CATWALK_Y = 324;
const CHAR_SCALE = 1.95;

const PART1_W = 5800;
const PART2_W = 4200;
const D06_W = 15200;
const D07_W = 5400;
const D06_T2_Y = 372;
const D06_T3_Y = 204;

const PART1_PLATFORMS: Platform[] = [
  { id: 'p1_ground', tier: 1, x1: 60, x2: 5720, y: GROUND_Y },
  { id: 'p1_mid_1', tier: 1, x1: 942, x2: 1026, y: 438 },
  { id: 'p1_mid_2', tier: 1, x1: 2982, x2: 3066, y: 438 },
  { id: 'p1_cat_west', tier: 2, x1: 468, x2: 2040, y: CATWALK_Y },
  { id: 'p1_cat_mid', tier: 2, x1: 2448, x2: 3684, y: CATWALK_Y },
  { id: 'p1_cat_east', tier: 2, x1: 3768, x2: 4284, y: CATWALK_Y },
];

const PART1_STAIRS: DiagonalStair[] = [
  { id: 'st1_1a', x1: 864, y1: GROUND_Y, x2: 984, y2: 438 },
  { id: 'st1_1b', x1: 984, y1: 438, x2: 900, y2: CATWALK_Y },
  { id: 'st1_fd', x1: 2034, y1: CATWALK_Y, x2: 2154, y2: GROUND_Y },
  { id: 'st1_2a', x1: 2904, y1: GROUND_Y, x2: 3024, y2: 438 },
  { id: 'st1_2b', x1: 3024, y1: 438, x2: 2940, y2: CATWALK_Y },
  { id: 'st1_be', x1: 3678, y1: CATWALK_Y, x2: 3774, y2: CATWALK_Y },
  { id: 'st1_el', x1: 4392, y1: GROUND_Y, x2: 4260, y2: CATWALK_Y },
];

const PART1_LADDERS: VerticalLadder[] = [
  { id: 'lad1_guard', x: 510, yTop: CATWALK_Y, yBottom: GROUND_Y },
  { id: 'lad1_foundry', x: 1680, yTop: CATWALK_Y, yBottom: GROUND_Y },
  { id: 'lad1_scrap', x: 2520, yTop: CATWALK_Y, yBottom: GROUND_Y },
  { id: 'lad1_ducts', x: 3960, yTop: CATWALK_Y, yBottom: GROUND_Y },
];

const PART2_PLATFORMS: Platform[] = [
  { id: 'p2_ground', tier: 1, x1: 60, x2: 4100, y: GROUND_Y },
  { id: 'p2_mid', tier: 1, x1: 1584, x2: 1668, y: 438 },
  { id: 'p2_cat_forge', tier: 2, x1: 840, x2: 2440, y: CATWALK_Y },
  { id: 'p2_cat_drill', tier: 2, x1: 2580, x2: 3660, y: CATWALK_Y },
];

const PART2_STAIRS: DiagonalStair[] = [
  { id: 'st2_1a', x1: 1500, y1: GROUND_Y, x2: 1626, y2: 438 },
  { id: 'st2_1b', x1: 1626, y1: 438, x2: 1542, y2: CATWALK_Y },
  { id: 'st2_br', x1: 2434, y1: CATWALK_Y, x2: 2586, y2: CATWALK_Y },
  { id: 'st2_dr', x1: 3780, y1: GROUND_Y, x2: 3648, y2: CATWALK_Y },
];

const PART2_LADDERS: VerticalLadder[] = [
  { id: 'lad2_forge', x: 900, yTop: CATWALK_Y, yBottom: GROUND_Y },
  { id: 'lad2_vent', x: 2220, yTop: CATWALK_Y, yBottom: GROUND_Y },
  { id: 'lad2_conv', x: 2940, yTop: CATWALK_Y, yBottom: GROUND_Y },
];

const PART1_LANDMARKS = [
  { id: 'metro', x: 96, w: 312, label: 'Metrô D05', full: 'ESTAÇÃO METRÔ D05' },
  { id: 'guarda', x: 468, w: 468, label: 'Quartel N-5', full: 'QUARTEL DA GUARDA · N-5' },
  { id: 'cantina', x: 1032, w: 336, label: 'Cantina', full: 'CANTINA DOS OPERÁRIOS' },
  { id: 'fundicao', x: 1416, w: 612, label: 'Fundição', full: 'GALPÃO DA FUNDIÇÃO' },
  { id: 'pecas', x: 2076, w: 324, label: 'Peças', full: 'PEÇAS & FERRAMENTAS D05' },
  { id: 'sucata', x: 2448, w: 636, label: 'Sucatas', full: 'DEPÓSITO DE SUCATAS D05' },
  { id: 'galpao_log', x: 3132, w: 540, label: 'Galpão Log.', full: 'GALPÃO LOGÍSTICO & TÁTICO' },
  { id: 'dutos', x: 3720, w: 516, label: 'Dutos Selados', full: 'ACESSO AOS DUTOS SELADOS' },
  { id: 'elevador', x: 4308, w: 336, label: 'Elevador', full: 'ELEVADOR INDUSTRIAL D05' },
  { id: 'trem_min', x: 4740, w: 940, label: 'Trem Mineração', full: 'ESTAÇÃO TREM DE MINERAÇÃO (➔ PARTE 2)' },
];

const PART2_LANDMARKS = [
  { id: 'chegada', x: 96, w: 680, label: 'Estação Mina', full: 'PLATAFORMA DE MINERAÇÃO (➔ PARTE 1)' },
  { id: 'forjas', x: 840, w: 720, label: 'Forjas', full: 'GRANDES FORJAS & FORNALHAS' },
  { id: 'espelhos', x: 1660, w: 760, label: 'Espelhos & Dutos', full: 'ESPELHOS SOLARES & DUTOS GIGANTES' },
  { id: 'esteiras', x: 2480, w: 720, label: 'Esteiras', full: 'PÁTIO DE ESTEIRAS & BRITADORES' },
  { id: 'tuneladora', x: 3280, w: 820, label: 'Tuneladora', full: 'MÁQUINA GIGANTE DE ESCAVAÇÃO "TATU-05"' },
];

const D06_PLATFORMS: Platform[] = [
  { id: 'd6_ground', tier: 1, x1: 60, x2: 15140, y: GROUND_Y },
  // 2nd Tier — Continuous tenement balconies & wooden alley bridges across all 15.200px!
  { id: 'd6_t2_1', tier: 2, x1: 400, x2: 1460, y: D06_T2_Y },
  { id: 'd6_t2_2', tier: 2, x1: 1620, x2: 2740, y: D06_T2_Y },
  { id: 'd6_t2_3', tier: 2, x1: 2900, x2: 3940, y: D06_T2_Y },
  { id: 'd6_t2_4', tier: 2, x1: 4100, x2: 5280, y: D06_T2_Y },
  { id: 'd6_t2_5', tier: 2, x1: 5440, x2: 6820, y: D06_T2_Y },
  { id: 'd6_t2_6', tier: 2, x1: 6980, x2: 8200, y: D06_T2_Y },
  { id: 'd6_t2_7', tier: 2, x1: 8360, x2: 9680, y: D06_T2_Y },
  { id: 'd6_t2_8', tier: 2, x1: 9840, x2: 11220, y: D06_T2_Y },
  { id: 'd6_t2_9', tier: 2, x1: 11380, x2: 12480, y: D06_T2_Y },
  { id: 'd6_t2_10', tier: 2, x1: 12640, x2: 14740, y: D06_T2_Y },
  // 3rd Tier — Rooftop lajes, community gardens, radio towers & high catwalks
  { id: 'd6_t3_1', tier: 3, x1: 540, x2: 1620, y: D06_T3_Y },
  { id: 'd6_t3_2', tier: 3, x1: 1880, x2: 3020, y: D06_T3_Y },
  { id: 'd6_t3_3', tier: 3, x1: 3280, x2: 4480, y: D06_T3_Y },
  { id: 'd6_t3_4', tier: 3, x1: 4740, x2: 6080, y: D06_T3_Y },
  { id: 'd6_t3_5', tier: 3, x1: 6340, x2: 7680, y: D06_T3_Y },
  { id: 'd6_t3_6', tier: 3, x1: 7940, x2: 9280, y: D06_T3_Y },
  { id: 'd6_t3_7', tier: 3, x1: 9540, x2: 10880, y: D06_T3_Y },
  { id: 'd6_t3_8', tier: 3, x1: 11140, x2: 12480, y: D06_T3_Y },
  { id: 'd6_t3_9', tier: 3, x1: 12740, x2: 14480, y: D06_T3_Y },
];

const D06_STAIRS: DiagonalStair[] = [
  // L1 -> L2 stairs positioned strictly in alley gaps (zero overlap with building signplates!)
  { id: 'd6_st_12a', x1: 402, y1: GROUND_Y, x2: 522, y2: D06_T2_Y },
  { id: 'd6_st_12b', x1: 1500, y1: GROUND_Y, x2: 1632, y2: D06_T2_Y },
  { id: 'd6_st_12c', x1: 2856, y1: GROUND_Y, x2: 2712, y2: D06_T2_Y },
  { id: 'd6_st_12d', x1: 3972, y1: GROUND_Y, x2: 3840, y2: D06_T2_Y },
  { id: 'd6_st_12e', x1: 5316, y1: GROUND_Y, x2: 5460, y2: D06_T2_Y },
  { id: 'd6_st_12f', x1: 6852, y1: GROUND_Y, x2: 6720, y2: D06_T2_Y },
  { id: 'd6_st_12g', x1: 8220, y1: GROUND_Y, x2: 8376, y2: D06_T2_Y },
  { id: 'd6_st_12h', x1: 9696, y1: GROUND_Y, x2: 9852, y2: D06_T2_Y },
  { id: 'd6_st_12i', x1: 11256, y1: GROUND_Y, x2: 11112, y2: D06_T2_Y },
  { id: 'd6_st_12j', x1: 12504, y1: GROUND_Y, x2: 12372, y2: D06_T2_Y },
  { id: 'd6_st_12k', x1: 14712, y1: GROUND_Y, x2: 14568, y2: D06_T2_Y },
  // Wooden footbridges connecting all 10 L2 spans!
  { id: 'd6_br_2a', x1: 1454, y1: D06_T2_Y, x2: 1626, y2: D06_T2_Y },
  { id: 'd6_br_2b', x1: 2734, y1: D06_T2_Y, x2: 2906, y2: D06_T2_Y },
  { id: 'd6_br_2c', x1: 3934, y1: D06_T2_Y, x2: 4106, y2: D06_T2_Y },
  { id: 'd6_br_2d', x1: 5274, y1: D06_T2_Y, x2: 5446, y2: D06_T2_Y },
  { id: 'd6_br_2e', x1: 6814, y1: D06_T2_Y, x2: 6986, y2: D06_T2_Y },
  { id: 'd6_br_2f', x1: 8194, y1: D06_T2_Y, x2: 8366, y2: D06_T2_Y },
  { id: 'd6_br_2g', x1: 9674, y1: D06_T2_Y, x2: 9846, y2: D06_T2_Y },
  { id: 'd6_br_2h', x1: 11214, y1: D06_T2_Y, x2: 11386, y2: D06_T2_Y },
  { id: 'd6_br_2i', x1: 12474, y1: D06_T2_Y, x2: 12646, y2: D06_T2_Y },
  // L2 -> L3 iron stairs (strictly inside both L2 and L3 platforms, well above L1 signs!)
  { id: 'd6_st_23a', x1: 828, y1: D06_T2_Y, x2: 684, y2: D06_T3_Y },
  { id: 'd6_st_23b', x1: 2148, y1: D06_T2_Y, x2: 2004, y2: D06_T3_Y },
  { id: 'd6_st_23c', x1: 3564, y1: D06_T2_Y, x2: 3420, y2: D06_T3_Y },
  { id: 'd6_st_23d', x1: 5028, y1: D06_T2_Y, x2: 4884, y2: D06_T3_Y },
  { id: 'd6_st_23e', x1: 6600, y1: D06_T2_Y, x2: 6456, y2: D06_T3_Y },
  { id: 'd6_st_23f', x1: 8160, y1: D06_T2_Y, x2: 8016, y2: D06_T3_Y },
  { id: 'd6_st_23g', x1: 9924, y1: D06_T2_Y, x2: 9780, y2: D06_T3_Y },
  { id: 'd6_st_23h', x1: 11544, y1: D06_T2_Y, x2: 11400, y2: D06_T3_Y },
  { id: 'd6_st_23i', x1: 13044, y1: D06_T2_Y, x2: 12900, y2: D06_T3_Y },
  // High footbridges connecting all 9 L3 rooftop spans!
  { id: 'd6_br_3a', x1: 1614, y1: D06_T3_Y, x2: 1886, y2: D06_T3_Y },
  { id: 'd6_br_3b', x1: 3014, y1: D06_T3_Y, x2: 3286, y2: D06_T3_Y },
  { id: 'd6_br_3c', x1: 4474, y1: D06_T3_Y, x2: 4746, y2: D06_T3_Y },
  { id: 'd6_br_3d', x1: 6074, y1: D06_T3_Y, x2: 6346, y2: D06_T3_Y },
  { id: 'd6_br_3e', x1: 7674, y1: D06_T3_Y, x2: 7946, y2: D06_T3_Y },
  { id: 'd6_br_3f', x1: 9274, y1: D06_T3_Y, x2: 9546, y2: D06_T3_Y },
  { id: 'd6_br_3g', x1: 10874, y1: D06_T3_Y, x2: 11146, y2: D06_T3_Y },
  { id: 'd6_br_3h', x1: 12474, y1: D06_T3_Y, x2: 12746, y2: D06_T3_Y },
];

const D06_LADDERS: VerticalLadder[] = [
  // L1 <-> L2 ladders strictly in alley gaps between buildings (never covering signplates!)
  { id: 'd6_lad_1', x: 972, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_2', x: 2136, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_3', x: 3366, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_4', x: 4494, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_5', x: 6138, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_6', x: 7356, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_7', x: 8976, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_8', x: 10440, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_9', x: 11838, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_10', x: 13008, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd6_lad_11', x: 13860, yTop: D06_T2_Y, yBottom: GROUND_Y },
  // L2 <-> L3 ladders strictly inside BOTH L2 and L3 platforms!
  { id: 'd6_lad_t3_1', x: 1392, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd6_lad_t3_2', x: 2676, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd6_lad_t3_3', x: 3876, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd6_lad_t3_4', x: 5220, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd6_lad_t3_5', x: 6744, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd6_lad_t3_6', x: 8112, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd6_lad_t3_7', x: 9612, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd6_lad_t3_8', x: 11160, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd6_lad_t3_9', x: 12420, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd6_lad_t3_10', x: 14376, yTop: D06_T3_Y, yBottom: D06_T2_Y },
];

const D06_LANDMARKS = [
  { id: 'metro_d6', x: 96, w: 300, label: 'Metrô D06', full: 'ESTAÇÃO METRÔ D06 · ENTRADA DAS VIELAS' },
  { id: 'oficina_d6', x: 480, w: 460, label: 'Oficinas', full: 'BECO DAS OFICINAS POPULARES' },
  { id: 'bar_ze', x: 1020, w: 420, label: 'Bar do Zé', full: 'BAR & BILHAR DO ZÉ OPERÁRIO' },
  { id: 'feira_d6', x: 1560, w: 540, label: 'Feira Livre', full: 'FEIRA LIVRE & MERCADO PARALELO' },
  { id: 'cortico_sul', x: 2180, w: 540, label: 'Vila Nova', full: 'CORTIÇOS VILA NOVA · BLOCO SUL (3F)' },
  { id: 'praca_mutirao', x: 2780, w: 560, label: 'Praça Mutirão', full: 'PRAÇA DOS MUTIRÕES & QUADRA DE PELADA' },
  { id: 'cozinha_salao', x: 3400, w: 500, label: 'Cozinha Sol.', full: 'SALÃO COMUNITÁRIO & COZINHA SOLIDÁRIA' },
  { id: 'lavanderia', x: 3980, w: 480, label: 'Lavanderia', full: 'LAVANDERIA COMUNITÁRIA D06' },
  { id: 'camelodromo', x: 4540, w: 720, label: 'Camelódromo', full: 'CAMELÓDROMO DA BAIXA · BARBEARIA, SAPATARIA & MIUDEZAS' },
  { id: 'arena_buracao', x: 5340, w: 760, label: 'Arena Buracão', full: 'ARENA POPULAR "O BURACÃO" · LUTA LIVRE & CAPOEIRA' },
  { id: 'cortico_norte', x: 6180, w: 620, label: 'Morro de Baixo', full: 'CORTIÇOS MORRO DE BAIXO & RÁDIO VOZ DA BAIXA' },
  { id: 'mercadinho_d6', x: 6880, w: 440, label: 'Padaria D06', full: 'MERCADINHO & PADARIA PÃO DA CAVERNA' },
  { id: 'largo_eventos', x: 7400, w: 780, label: 'Baile/Samba', full: 'LARGO DOS EVENTOS · PALCO DO SAMBA & BAILE DA BAIXA' },
  { id: 'cine_paredao', x: 8260, w: 680, label: 'Cine Paredão', full: 'CINE PAREDÃO SUBTERRÂNEO · PROJEÇÃO NA ROCHA' },
  { id: 'beco_comidas', x: 9020, w: 640, label: 'Espetinhos', full: 'BECO DOS ESPETINHOS, PASTEL & CALDO DE CANA' },
  { id: 'cortico_esperanca', x: 9740, w: 660, label: 'Vila Esperança', full: 'CORTIÇOS ESPERANÇA & HORTAS DE LAJE (3F)' },
  { id: 'feira_rolo', x: 10480, w: 720, label: 'Feira do Rolo', full: 'FEIRA DO ROLO & LEILÃO POPULAR DE PEÇAS' },
  { id: 'brecho_d6', x: 11280, w: 520, label: 'Brechó', full: 'BRECHÓ & PEÇAS USADAS ACHADOS DO SUBSOLO' },
  { id: 'escolinha', x: 11880, w: 580, label: 'Escolinha', full: 'ESCOLINHA COMUNITÁRIA & BIBLIOTECA POPULAR' },
  { id: 'posto_saude', x: 12540, w: 440, label: 'Posto Saúde', full: 'POSTO DE SAÚDE POPULAR D06' },
  { id: 'cortico_leste', x: 13060, w: 760, label: 'Pedra Branca', full: 'CORTIÇOS PEDRA BRANCA · BLOCO LESTE (3F)' },
  { id: 'bar_fim_linha', x: 13900, w: 540, label: 'Bar Fim Linha', full: 'BAR DO FIM DA LINHA & PONTO OPERÁRIO' },
  { id: 'elev_d6', x: 14760, w: 340, label: 'Elevador D06', full: 'ELEVADOR OPERÁRIO D06 (D1–D7)' },
];

const D07_PLATFORMS: Platform[] = [
  { id: 'd7_ground', tier: 1, x1: 60, x2: 5340, y: GROUND_Y },
  // 2nd Tier — Heavy industrial maintenance catwalks over pumps, cistern, turbines, control & geothermal core
  { id: 'd7_t2_1', tier: 2, x1: 420, x2: 1840, y: D06_T2_Y },
  { id: 'd7_t2_2', tier: 2, x1: 2000, x2: 3300, y: D06_T2_Y },
  { id: 'd7_t2_3', tier: 2, x1: 3460, x2: 4720, y: D06_T2_Y },
  // 3rd Tier — High inspection bridges over the cistern roof, turbines & Geothermal Core!
  { id: 'd7_t3_1', tier: 3, x1: 1120, x2: 2620, y: D06_T3_Y },
  { id: 'd7_t3_2', tier: 3, x1: 2860, x2: 4540, y: D06_T3_Y },
];

const D07_STAIRS: DiagonalStair[] = [
  // L1 <-> L2 stairs strictly in gaps between structures (zero signplate overlap!)
  { id: 'd7_st_12a', x1: 420, y1: GROUND_Y, x2: 552, y2: D06_T2_Y },
  { id: 'd7_st_12b', x1: 1920, y1: GROUND_Y, x2: 1788, y2: D06_T2_Y },
  { id: 'd7_st_12c', x1: 3372, y1: GROUND_Y, x2: 3240, y2: D06_T2_Y },
  { id: 'd7_st_12d', x1: 4728, y1: GROUND_Y, x2: 4596, y2: D06_T2_Y },
  // Horizontal steel bridges connecting L2 spans
  { id: 'd7_br_2a', x1: 1834, y1: D06_T2_Y, x2: 2006, y2: D06_T2_Y },
  { id: 'd7_br_2b', x1: 3294, y1: D06_T2_Y, x2: 3466, y2: D06_T2_Y },
  // L2 <-> L3 iron stairs (strictly inside L2 & L3 platforms!)
  { id: 'd7_st_23a', x1: 1320, y1: D06_T2_Y, x2: 1176, y2: D06_T3_Y },
  { id: 'd7_st_23b', x1: 3060, y1: D06_T2_Y, x2: 2916, y2: D06_T3_Y },
  // High L3 steel bridge connecting cistern/turbines to Geothermal Core!
  { id: 'd7_br_3a', x1: 2614, y1: D06_T3_Y, x2: 2866, y2: D06_T3_Y },
];

const D07_LADDERS: VerticalLadder[] = [
  // L1 <-> L2 ladders strictly in structure gaps
  { id: 'd7_lad_1', x: 1128, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd7_lad_2', x: 2604, yTop: D06_T2_Y, yBottom: GROUND_Y },
  { id: 'd7_lad_3', x: 4086, yTop: D06_T2_Y, yBottom: GROUND_Y },
  // L2 <-> L3 ladders strictly inside BOTH L2 and L3 platforms
  { id: 'd7_lad_t3_1', x: 2484, yTop: D06_T3_Y, yBottom: D06_T2_Y },
  { id: 'd7_lad_t3_2', x: 4452, yTop: D06_T3_Y, yBottom: D06_T2_Y },
];

const D07_LANDMARKS = [
  { id: 'elev_d7', x: 96, w: 320, label: 'Elevador -380m', full: 'ELEVADOR PROFUNDO D07 (-380m)' },
  { id: 'bombas', x: 500, w: 580, label: 'Bombas d’Água', full: 'ESTAÇÃO DE BOMBAS & FILTROS D’ÁGUA' },
  { id: 'cisterna', x: 1180, w: 640, label: 'Grande Cisterna', full: 'GRANDE CISTERNA & RESERVATÓRIO AQUÍFERO' },
  { id: 'turbinas', x: 1920, w: 640, label: 'Turbinas', full: 'GALERIA DAS TURBINAS HIDRELÉTRICAS' },
  { id: 'controle', x: 2660, w: 580, label: 'Central Controle', full: 'CENTRAL DE CONTROLE & TELEMETRIA DA USINA' },
  { id: 'nucleo', x: 3340, w: 700, label: 'Núcleo Geotérmico', full: 'NÚCLEO GEOTÉRMICO · CORAÇÃO DE NOVA LIBERDADE' },
  { id: 'subestacao', x: 4140, w: 520, label: 'Alta Tensão', full: 'SUBESTAÇÃO DE ALTA TENSÃO & TRANSFORMADORES' },
  { id: 'setor_zero', x: 4760, w: 540, label: 'Portão Setor 0', full: 'PORTÃO SELADO · TÚNEIS INEXPLORADOS (SETOR ZERO)' },
];

function createAllNpcs(): PatrolNpc[] {
  return [
    {
      id: 'guard_top',
      zone: 'part1_urbano',
      name: 'Cabo Nogueira',
      role: 'Patrulha da Passarela',
      line: 'Daqui de cima vigiamos do Quartel até a Fundição. O trem de mineração lá no fundo leva direto pras Grandes Forjas.',
      profileIdx: Math.min(3, LIBRARY_CHARACTERS.length - 1),
      x: 720,
      y: CATWALK_Y,
      minX: 540,
      maxX: 1380,
      dir: 1,
      speed: 58,
      walkPhase: 0,
      pauseTimer: 0,
    },
    {
      id: 'sucateiro',
      zone: 'part1_urbano',
      name: 'Tonhão da Prensa',
      role: 'Chefe do Depósito de Sucatas',
      line: 'O trem traz minério bruto da Parte 2 e a gente reaproveita tudo que sobra das escavadeiras aqui no pátio.',
      profileIdx: Math.min(6, LIBRARY_CHARACTERS.length - 1),
      x: 2740,
      y: GROUND_Y,
      minX: 2560,
      maxX: 2920,
      dir: 1,
      speed: 44,
      walkPhase: 0,
      pauseTimer: 0.4,
    },
    {
      id: 'maquinista',
      zone: 'part1_urbano',
      name: 'Maquinista Bento',
      role: 'Trilho de Mineração',
      line: 'Locomotiva carregada e trilhos livres! Encosta no vagão e aperta [E] pra seguirmos até as Forjas e Escavações.',
      profileIdx: Math.min(1, LIBRARY_CHARACTERS.length - 1),
      x: 4920,
      y: GROUND_Y,
      minX: 4840,
      maxX: 5020,
      dir: 1,
      speed: 32,
      walkPhase: 0,
      pauseTimer: 1.2,
    },
    {
      id: 'ferreiro_p2',
      zone: 'part2_mineracao',
      name: 'Mestra Iracema',
      role: 'Chefe das Fornalhas',
      line: 'Os espelhos lá no teto trazem luz refletida da superfície pra cá, e os dutos gigantes impedem a galeria de ferver.',
      profileIdx: Math.min(4, LIBRARY_CHARACTERS.length - 1),
      x: 1180,
      y: GROUND_Y,
      minX: 980,
      maxX: 1420,
      dir: 1,
      speed: 46,
      walkPhase: 0,
      pauseTimer: 0.6,
    },
    {
      id: 'eng_tatu',
      zone: 'part2_mineracao',
      name: 'Eng. Marcos',
      role: 'Operador da Tatu-05',
      line: 'A Tuneladora Tatu-05 avança 4 metros de granito por semana abrindo caminho pro novo setor de Nova Liberdade!',
      profileIdx: Math.min(7, LIBRARY_CHARACTERS.length - 1),
      x: 3180,
      y: CATWALK_Y,
      minX: 2760,
      maxX: 3560,
      dir: -1,
      speed: 50,
      walkPhase: 0,
      pauseTimer: 0.8,
    },
    {
      id: 'ze_bar',
      zone: 'd06_vielas',
      name: 'Seu Zé Operário',
      role: 'Dono do Bar da Viela',
      line: 'Bem-vindo ao D06! Aqui a cidade cresce pra cima: tem 3 camadas de moradia, ponte de madeira e gente boa em cada laje.',
      profileIdx: Math.min(1, LIBRARY_CHARACTERS.length - 1),
      x: 1180,
      y: GROUND_Y,
      minX: 1060,
      maxX: 1360,
      dir: 1,
      speed: 38,
      walkPhase: 0,
      pauseTimer: 0.9,
    },
    {
      id: 'binho_feira',
      zone: 'd06_vielas',
      name: 'Binho do Paralelo',
      role: 'Feirante da Viela',
      line: 'Aqui na Feira Paralela você acha válvula antiga, cobre reaproveitado e peça que nem o D03 tem no catálogo.',
      profileIdx: Math.min(5, LIBRARY_CHARACTERS.length - 1),
      x: 1840,
      y: GROUND_Y,
      minX: 1640,
      maxX: 2020,
      dir: -1,
      speed: 44,
      walkPhase: 0,
      pauseTimer: 0.5,
    },
    {
      id: 'dona_marlene',
      zone: 'd06_vielas',
      name: 'Dona Marlene',
      role: 'Moradora do 2º Nível',
      line: 'Cuidado com o varal na ponte! Do 2º andar você atravessa o bairro inteiro sem precisar descer pro beco.',
      profileIdx: Math.min(4, LIBRARY_CHARACTERS.length - 1),
      x: 2060,
      y: D06_T2_Y,
      minX: 1720,
      maxX: 2480,
      dir: 1,
      speed: 42,
      walkPhase: 0,
      pauseTimer: 1.0,
    },
    {
      id: 'sergio_laje',
      zone: 'd06_vielas',
      name: 'Sérgio Eletricista',
      role: 'Manutenção das Lajes (3º Andar)',
      line: 'Lá em cima no 3º nível a gente cuida das caixas d’água e dos transformadores que seguram a luz das vielas.',
      profileIdx: Math.min(6, LIBRARY_CHARACTERS.length - 1),
      x: 1220,
      y: D06_T3_Y,
      minX: 760,
      maxX: 1620,
      dir: 1,
      speed: 48,
      walkPhase: 0,
      pauseTimer: 0.7,
    },
    {
      id: 'mestre_tiao',
      zone: 'd06_vielas',
      name: 'Mestre Tião',
      role: 'Líder Comunitário da Praça',
      line: 'Mais da metade da população de Nova Liberdade mora aqui no D06! Tudo na Praça dos Mutirões foi erguido pelas nossas mãos.',
      profileIdx: Math.min(2, LIBRARY_CHARACTERS.length - 1),
      x: 2980,
      y: GROUND_Y,
      minX: 2800,
      maxX: 3260,
      dir: 1,
      speed: 40,
      walkPhase: 0,
      pauseTimer: 0.8,
    },
    {
      id: 'dona_socorro',
      zone: 'd06_vielas',
      name: 'Dona Socorro',
      role: 'Cozinha Solidária D06',
      line: 'Caldo quente de batata-doce e pão da caverna saindo agora! Operário de barriga vazia não aguenta o turno no D05.',
      profileIdx: Math.min(3, LIBRARY_CHARACTERS.length - 1),
      x: 3620,
      y: GROUND_Y,
      minX: 3440,
      maxX: 3820,
      dir: -1,
      speed: 36,
      walkPhase: 0,
      pauseTimer: 1.1,
    },
    {
      id: 'dona_lucia',
      zone: 'd06_vielas',
      name: 'Dona Lúcia',
      role: 'Lavanderia Comunitária',
      line: 'O vapor das caldeiras do D05 chega aqui encanado e seca a roupa de três quarteirões num piscar de olhos.',
      profileIdx: Math.min(4, LIBRARY_CHARACTERS.length - 1),
      x: 4180,
      y: GROUND_Y,
      minX: 4020,
      maxX: 4400,
      dir: 1,
      speed: 41,
      walkPhase: 0,
      pauseTimer: 0.6,
    },
    {
      id: 'seu_ramiro',
      zone: 'd06_vielas',
      name: 'Seu Ramiro',
      role: 'Padeiro do Pão da Caverna',
      line: 'Acordo às 4 da manhã pra assar fornada pro pessoal que pega o primeiro elevador lá na ponta leste.',
      profileIdx: Math.min(7, LIBRARY_CHARACTERS.length - 1),
      x: 5340,
      y: GROUND_Y,
      minX: 5200,
      maxX: 5520,
      dir: -1,
      speed: 38,
      walkPhase: 0,
      pauseTimer: 0.9,
    },
    {
      id: 'enf_camila',
      zone: 'd06_vielas',
      name: 'Enf. Camila',
      role: 'Posto de Saúde Popular',
      line: 'Atendemos todo mundo das vielas aqui, sem burocracia do D02. Se alguém voltar machucado das minas, traz direto pra cá.',
      profileIdx: Math.min(0, LIBRARY_CHARACTERS.length - 1),
      x: 5760,
      y: GROUND_Y,
      minX: 5620,
      maxX: 5910,
      dir: 1,
      speed: 35,
      walkPhase: 0,
      pauseTimer: 1.2,
    },
    {
      id: 'jeferson_entregador',
      zone: 'd06_vielas',
      name: 'Jeferson Entregador',
      role: 'Correio das Passarelas (2º Andar)',
      line: 'Atravessar o D06 pelo 2º andar é muito mais rápido que desviar da multidão na feira lá embaixo!',
      profileIdx: Math.min(5, LIBRARY_CHARACTERS.length - 1),
      x: 3420,
      y: D06_T2_Y,
      minX: 2980,
      maxX: 3880,
      dir: 1,
      speed: 62,
      walkPhase: 0,
      pauseTimer: 0.3,
    },
    {
      id: 'tia_cida',
      zone: 'd06_vielas',
      name: 'Tia Cida',
      role: 'Moradora do Morro de Baixo (2º Andar)',
      line: 'Aqui no Bloco Norte são quase duzentas famílias empilhadas em três andares. Todo mundo se conhece pelo nome.',
      profileIdx: Math.min(2, LIBRARY_CHARACTERS.length - 1),
      x: 4680,
      y: D06_T2_Y,
      minX: 4220,
      maxX: 5060,
      dir: -1,
      speed: 39,
      walkPhase: 0,
      pauseTimer: 0.8,
    },
    {
      id: 'bia_lajes',
      zone: 'd06_vielas',
      name: 'Bia das Lajes',
      role: 'Vigia das Hortas (3º Andar)',
      line: 'Olha a vista da Praça dos Mutirões daqui do 3º andar! É onde o ar circula melhor em toda a camada.',
      profileIdx: Math.min(3, LIBRARY_CHARACTERS.length - 1),
      x: 2480,
      y: D06_T3_Y,
      minX: 2020,
      maxX: 2900,
      dir: 1,
      speed: 45,
      walkPhase: 0,
      pauseTimer: 0.7,
    },
    {
      id: 'dj_renatinho',
      zone: 'd06_vielas',
      name: 'DJ Renatinho',
      role: 'Rádio Comunitária Voz da Baixa (3º Andar)',
      line: 'Essa antena pirata no 3º andar transmite boletim, samba e alerta de queda de energia do D06 inteiro até o D03!',
      profileIdx: Math.min(1, LIBRARY_CHARACTERS.length - 1),
      x: 4960,
      y: D06_T3_Y,
      minX: 4680,
      maxX: 5520,
      dir: -1,
      speed: 52,
      walkPhase: 0,
      pauseTimer: 0.5,
    },
    {
      id: 'pedrinho_viela',
      zone: 'd06_vielas',
      name: 'Pedrinho da Viela',
      role: 'Morador do 3º Nível',
      line: 'A gente corre pelas pontes do 3º andar brincando de pega-pega desde pequeno. Conheço cada escada de ferro daqui!',
      profileIdx: Math.min(6, LIBRARY_CHARACTERS.length - 1),
      x: 3820,
      y: D06_T3_Y,
      minX: 3340,
      maxX: 4320,
      dir: 1,
      speed: 58,
      walkPhase: 0,
      pauseTimer: 0.4,
    },
    // --- Novos moradores dos setores expandidos (4.500px -> 15.200px) ---
    {
      id: 'naldo_barbeiro',
      zone: 'd06_vielas',
      name: 'Naldo Barbeiro',
      role: 'Camelódromo da Baixa',
      line: 'Corte de cabelo, conserto de bota e pilha recarregada — no Camelódromo da Baixa a gente se vira com tudo!',
      profileIdx: Math.min(2, LIBRARY_CHARACTERS.length - 1),
      x: 4860,
      y: GROUND_Y,
      minX: 4600,
      maxX: 5180,
      dir: 1,
      speed: 40,
      walkPhase: 0,
      pauseTimer: 0.7,
    },
    {
      id: 'mestre_kobra',
      zone: 'd06_vielas',
      name: 'Mestre Kobra',
      role: 'Organizador da Arena "O Buracão"',
      line: 'Aqui não tem luxo igual à Arena do D03, mas a luta livre e a capoeira do Buracão lotam todo fim de turno!',
      profileIdx: Math.min(5, LIBRARY_CHARACTERS.length - 1),
      x: 5680,
      y: GROUND_Y,
      minX: 5400,
      maxX: 6020,
      dir: -1,
      speed: 46,
      walkPhase: 0,
      pauseTimer: 0.5,
    },
    {
      id: 'negrao_samba',
      zone: 'd06_vielas',
      name: 'Negrão do Surdo',
      role: 'Palco do Samba & Baile da Baixa',
      line: 'Todo sábado o Largo dos Eventos treme! Liga o paredão de caixas que o povo das vielas merece esquecer o turno.',
      profileIdx: Math.min(1, LIBRARY_CHARACTERS.length - 1),
      x: 7740,
      y: GROUND_Y,
      minX: 7460,
      maxX: 8100,
      dir: 1,
      speed: 44,
      walkPhase: 0,
      pauseTimer: 0.6,
    },
    {
      id: 'proj_valmir',
      zone: 'd06_vielas',
      name: 'Valmir do Projetor',
      role: 'Cine Paredão Subterrâneo',
      line: 'Hoje tem película antiga pré-guerra projetada direto na parede de rocha! Entrada franca, só trazer um caixote pra sentar.',
      profileIdx: Math.min(7, LIBRARY_CHARACTERS.length - 1),
      x: 8580,
      y: GROUND_Y,
      minX: 8320,
      maxX: 8880,
      dir: -1,
      speed: 35,
      walkPhase: 0,
      pauseTimer: 1.0,
    },
    {
      id: 'tia_nena_pastel',
      zone: 'd06_vielas',
      name: 'Tia Nena do Pastel',
      role: 'Beco dos Espetinhos & Pastel',
      line: 'Pastel de carne seca e espetinho na brasa! O cheiro sobe até o 3º andar e traz o bairro inteiro pra cá.',
      profileIdx: Math.min(4, LIBRARY_CHARACTERS.length - 1),
      x: 9320,
      y: GROUND_Y,
      minX: 9060,
      maxX: 9600,
      dir: 1,
      speed: 38,
      walkPhase: 0,
      pauseTimer: 0.8,
    },
    {
      id: 'leiloeiro_chico',
      zone: 'd06_vielas',
      name: 'Chico do Rolo',
      role: 'Feira do Rolo & Leilão Popular',
      line: 'Quem dá mais nesse motor de geladeira funcionando?! Na Feira do Rolo tudo gira sem precisar de licença do D02.',
      profileIdx: Math.min(6, LIBRARY_CHARACTERS.length - 1),
      x: 10820,
      y: GROUND_Y,
      minX: 10540,
      maxX: 11140,
      dir: -1,
      speed: 48,
      walkPhase: 0,
      pauseTimer: 0.4,
    },
    {
      id: 'prof_helena',
      zone: 'd06_vielas',
      name: 'Prof. Helena',
      role: 'Escolinha Comunitária D06',
      line: 'Ensinamos leitura, mecânica básica e história de Nova Liberdade pras crianças das vielas. O futuro nasce aqui!',
      profileIdx: Math.min(3, LIBRARY_CHARACTERS.length - 1),
      x: 12160,
      y: GROUND_Y,
      minX: 11920,
      maxX: 12420,
      dir: 1,
      speed: 36,
      walkPhase: 0,
      pauseTimer: 1.1,
    },
    {
      id: 'zezinho_fim_linha',
      zone: 'd06_vielas',
      name: 'Zezinho do Turno',
      role: 'Bar do Fim da Linha',
      line: 'Quem desce do Elevador Operário na ponta leste já para aqui pra tomar um café forte antes de encarar as escadarias.',
      profileIdx: Math.min(0, LIBRARY_CHARACTERS.length - 1),
      x: 14180,
      y: GROUND_Y,
      minX: 13940,
      maxX: 14420,
      dir: -1,
      speed: 42,
      walkPhase: 0,
      pauseTimer: 0.7,
    },
    {
      id: 'luan_passarela',
      zone: 'd06_vielas',
      name: 'Luan da Passarela',
      role: 'Vigia do Largo (2º Andar)',
      line: 'Do 2º andar dá pra assistir tanto a luta no Buracão quanto o baile no Largo dos Eventos de camarote!',
      profileIdx: Math.min(2, LIBRARY_CHARACTERS.length - 1),
      x: 7420,
      y: D06_T2_Y,
      minX: 7020,
      maxX: 8080,
      dir: 1,
      speed: 50,
      walkPhase: 0,
      pauseTimer: 0.6,
    },
    {
      id: 'dona_ivone_l2',
      zone: 'd06_vielas',
      name: 'Dona Ivone',
      role: 'Moradora da Vila Esperança (2º Andar)',
      line: 'A Vila Esperança cresceu tanto que a gente esticou ponte de madeira até o Bloco Pedra Branca.',
      profileIdx: Math.min(4, LIBRARY_CHARACTERS.length - 1),
      x: 10380,
      y: D06_T2_Y,
      minX: 9920,
      maxX: 11080,
      dir: -1,
      speed: 40,
      walkPhase: 0,
      pauseTimer: 0.9,
    },
    {
      id: 'marcos_l2_leste',
      zone: 'd06_vielas',
      name: 'Marcos Operário',
      role: 'Morador do Pedra Branca (2º Andar)',
      line: 'Daqui até a Estação Metrô D06 é quase meia hora andando — o D06 é uma cidade inteira dentro da caverna!',
      profileIdx: Math.min(1, LIBRARY_CHARACTERS.length - 1),
      x: 13480,
      y: D06_T2_Y,
      minX: 12920,
      maxX: 14420,
      dir: 1,
      speed: 52,
      walkPhase: 0,
      pauseTimer: 0.5,
    },
    {
      id: 'caio_horta_l3',
      zone: 'd06_vielas',
      name: 'Caio das Hortas',
      role: 'Horta Comunitária de Laje (3º Andar)',
      line: 'No 3º andar da Vila Esperança a gente aproveita o calor que sobe dos becos pra cultivar tempero e couve.',
      profileIdx: Math.min(5, LIBRARY_CHARACTERS.length - 1),
      x: 10040,
      y: D06_T3_Y,
      minX: 9600,
      maxX: 10760,
      dir: 1,
      speed: 44,
      walkPhase: 0,
      pauseTimer: 0.8,
    },
    {
      id: 'vitoria_l3_leste',
      zone: 'd06_vielas',
      name: 'Vitória das Lajes',
      role: 'Sentinela do Bloco Leste (3º Andar)',
      line: 'Lá embaixo tem feira, arena, samba e cine paredão... e aqui no 3º andar a brisa dos dutos acalma tudo.',
      profileIdx: Math.min(3, LIBRARY_CHARACTERS.length - 1),
      x: 13360,
      y: D06_T3_Y,
      minX: 12800,
      maxX: 14320,
      dir: -1,
      speed: 48,
      walkPhase: 0,
      pauseTimer: 0.7,
    },
    // --- DISTRITO 07 · INFRAESTRUTURA PROFUNDA & USINA (-380m) ---
    {
      id: 'd7_tec_josue',
      zone: 'd07_usina',
      name: 'Téc. Josué',
      role: 'Estação de Bombas d’Água',
      line: 'Esses pistões empurram 400 mil litros de água filtrada por hora até o D01! Se parar 10 minutos, a cidade seca.',
      profileIdx: Math.min(6, LIBRARY_CHARACTERS.length - 1),
      x: 780,
      y: GROUND_Y,
      minX: 540,
      maxX: 1020,
      dir: 1,
      speed: 42,
      walkPhase: 0,
      pauseTimer: 0.8,
    },
    {
      id: 'd7_caio_merg',
      zone: 'd07_usina',
      name: 'Mergulhador Caio',
      role: 'Manutenção da Grande Cisterna',
      line: 'A água do aquífero aqui embaixo brilha por causa dos minerais e das lâmpadas UV de purificação.',
      profileIdx: Math.min(1, LIBRARY_CHARACTERS.length - 1),
      x: 1480,
      y: GROUND_Y,
      minX: 1220,
      maxX: 1760,
      dir: -1,
      speed: 38,
      walkPhase: 0,
      pauseTimer: 1.0,
    },
    {
      id: 'd7_eng_helena',
      zone: 'd07_usina',
      name: 'Eng. Helena',
      role: 'Chefe da Central de Controle',
      line: 'Estamos a -380 metros de profundidade. Daqui equilibramos a carga elétrica entre as Turbinas e o Núcleo Geotérmico.',
      profileIdx: Math.min(3, LIBRARY_CHARACTERS.length - 1),
      x: 2920,
      y: GROUND_Y,
      minX: 2700,
      maxX: 3180,
      dir: 1,
      speed: 40,
      walkPhase: 0,
      pauseTimer: 0.9,
    },
    {
      id: 'd7_chefe_valderez',
      zone: 'd07_usina',
      name: 'Chefe Valderez',
      role: 'Guardião do Núcleo Geotérmico',
      line: 'O Coração de Nova Liberdade ferve logo abaixo dessa grade! O calor do manto terrestre é o que mantém a cidade viva.',
      profileIdx: Math.min(2, LIBRARY_CHARACTERS.length - 1),
      x: 3680,
      y: GROUND_Y,
      minX: 3420,
      maxX: 3980,
      dir: -1,
      speed: 36,
      walkPhase: 0,
      pauseTimer: 1.1,
    },
    {
      id: 'd7_vigia_salles',
      zone: 'd07_usina',
      name: 'Vigia Salles',
      role: 'Sentinela do Portão Selado',
      line: 'Ninguém abre o Portão do Setor Zero há doze anos. Dizem que os túneis além dessa porta descem pra algo bem mais antigo...',
      profileIdx: Math.min(5, LIBRARY_CHARACTERS.length - 1),
      x: 4980,
      y: GROUND_Y,
      minX: 4820,
      maxX: 5220,
      dir: 1,
      speed: 32,
      walkPhase: 0,
      pauseTimer: 1.4,
    },
    {
      id: 'd7_elet_tania',
      zone: 'd07_usina',
      name: 'Eletricista Tânia',
      role: 'Passarela das Turbinas (2º Andar)',
      line: 'Cuidado com a estática aqui no 2º andar! As três turbinas hidrelétricas estão rodando a 100% da capacidade.',
      profileIdx: Math.min(4, LIBRARY_CHARACTERS.length - 1),
      x: 2320,
      y: D06_T2_Y,
      minX: 2060,
      maxX: 3180,
      dir: 1,
      speed: 48,
      walkPhase: 0,
      pauseTimer: 0.6,
    },
    {
      id: 'd7_insp_rocha',
      zone: 'd07_usina',
      name: 'Inspetor Rocha',
      role: 'Ponte Alta do Núcleo (3º Andar)',
      line: 'Do 3º nível dá pra acompanhar os anéis de resfriamento do Núcleo Geotérmico e as barras de alta tensão sem derreter!',
      profileIdx: Math.min(7, LIBRARY_CHARACTERS.length - 1),
      x: 3680,
      y: D06_T3_Y,
      minX: 2960,
      maxX: 4380,
      dir: -1,
      speed: 46,
      walkPhase: 0,
      pauseTimer: 0.7,
    },
  ];
}

function snap(v: number, step = 3): number {
  return Math.round(v / step) * step;
}

function getStairYAtX(st: DiagonalStair, x: number): number {
  const t = Math.max(0, Math.min(1, (x - st.x1) / (st.x2 - st.x1 || 1)));
  return st.y1 + (st.y2 - st.y1) * t;
}

export const MultiTierDistrictLabPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zone, setZone] = useState<D05ZoneId>('part1_urbano');
  const [transit, setTransit] = useState<TransitPhase>('none');
  const [showOverlay, setShowOverlay] = useState(false);
  const [statusInfo, setStatusInfo] = useState({
    mode: 'Plataforma',
    tier: 1,
    sector: 'ESTAÇÃO METRÔ D05',
    hint: '',
  });
  const [activeSpeech, setActiveSpeech] = useState<{ name: string; role: string; line: string } | null>(null);

  const playerProfile = useMemo(() => LIBRARY_CHARACTERS[0]?.profile, []);
  const zoneRef = useRef<D05ZoneId>(zone);
  const transitRef = useRef<TransitPhase>(transit);
  const transitTimerRef = useRef<number>(0);
  const showOverlayRef = useRef<boolean>(showOverlay);

  useEffect(() => {
    zoneRef.current = zone;
  }, [zone]);
  useEffect(() => {
    transitRef.current = transit;
  }, [transit]);
  useEffect(() => {
    showOverlayRef.current = showOverlay;
  }, [showOverlay]);

  const playerRef = useRef({
    x: 240,
    y: GROUND_Y,
    facing: 1 as 1 | -1,
    pose: 'side_idle' as CharacterPose,
    walkPhase: 0,
    navMode: 'platform' as 'platform' | 'stair' | 'ladder',
    activeStairId: null as string | null,
    activeLadderId: null as string | null,
  });

  const camXRef = useRef(0);
  const npcsRef = useRef<PatrolNpc[]>(createAllNpcs());
  const keysRef = useRef({ left: false, right: false, up: false, down: false, shift: false });

  const startTrainTransit = (dir: 'to_part2' | 'to_part1') => {
    setActiveSpeech(null);
    setTransit(dir);
    transitRef.current = dir;
    transitTimerRef.current = 0;
  };

  const teleportTo = (targetZone: D05ZoneId, x: number, y = GROUND_Y) => {
    setZone(targetZone);
    zoneRef.current = targetZone;
    setTransit('none');
    transitRef.current = 'none';
    playerRef.current.x = x;
    playerRef.current.y = y;
    playerRef.current.navMode = 'platform';
    playerRef.current.activeStairId = null;
    playerRef.current.activeLadderId = null;
    setActiveSpeech(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (transitRef.current !== 'none') return;
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.left = true;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.right = true;
      if (k === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        keysRef.current.up = true;
      }
      if (k === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        keysRef.current.down = true;
      }
      if (e.key === 'Shift') keysRef.current.shift = true;
      if (k === 'e') {
        const pl = playerRef.current;
        const z = zoneRef.current;
        // 1. Mining train boarding!
        if (z === 'part1_urbano' && pl.x >= 5020 && pl.x <= 5640 && Math.abs(pl.y - GROUND_Y) < 30) {
          startTrainTransit('to_part2');
          return;
        }
        if (z === 'part2_mineracao' && pl.x >= 120 && pl.x <= 720 && Math.abs(pl.y - GROUND_Y) < 30) {
          startTrainTransit('to_part1');
          return;
        }
        // 2. Talk to nearby NPC
        const nearNpc = npcsRef.current.find(
          (n) => n.zone === z && Math.abs(n.x - pl.x) < 68 && Math.abs(n.y - pl.y) < 34,
        );
        if (nearNpc) {
          setActiveSpeech({ name: nearNpc.name, role: nearNpc.role, line: nearNpc.line });
        } else {
          setActiveSpeech(null);
        }
      }
      if (e.key === 'Escape') setActiveSpeech(null);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.left = false;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.right = false;
      if (k === 'w' || e.key === 'ArrowUp') keysRef.current.up = false;
      if (k === 's' || e.key === 'ArrowDown') keysRef.current.down = false;
      if (e.key === 'Shift') keysRef.current.shift = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dustMotes = Array.from({ length: 96 }, (_, i) => ({
      x: (i * 127) % PART1_W,
      y: 48 + ((i * 59) % 480),
      phase: i * 0.9,
    }));

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let hudTimer = 0;

    const pRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const drawMasonryShell = (
      sx: number,
      topY: number,
      w: number,
      h: number,
      wall: string,
      cornice: string,
      panel: string,
    ) => {
      pRect(sx - 3, topY - 3, w + 6, h + 3, '#141013');
      pRect(sx, topY, w, h, wall);
      for (let wy = topY + 21; wy < topY + h - 12; wy += 21) pRect(sx + 6, wy, w - 12, 3, panel);
      pRect(sx, topY, 6, h, cornice);
      pRect(sx + w - 6, topY, 6, h, cornice);
      pRect(sx - 3, topY - 3, w + 6, 9, '#141013');
      pRect(sx, topY, w, 6, cornice);
    };

    const drawAwning = (x: number, y: number, w: number, c1: string, c2: string) => {
      pRect(x - 3, y, w + 6, 18, '#141013');
      for (let ax = x; ax < x + w; ax += 12) {
        pRect(ax, y + 3, Math.min(12, x + w - ax), 12, Math.floor((ax - x) / 12) % 2 === 0 ? c1 : c2);
      }
    };

    const drawSignPlate = (
      x: number,
      y: number,
      w: number,
      h: number,
      border: string,
      text: string,
      textColor = '#FEF3C7',
    ) => {
      pRect(x - 3, y - 3, w + 6, h + 6, '#141013');
      pRect(x, y, w, h, '#16141f');
      pRect(x, y, w, 3, border);
      pRect(x, y + h - 3, w, 3, border);
      pRect(x, y, 3, h, border);
      pRect(x + w - 3, y, 3, h, border);
      ctx.save();
      ctx.fillStyle = textColor;
      ctx.font = 'bold 11px "Pixelify Sans", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, Math.round(x + w / 2), Math.round(y + h / 2));
      ctx.restore();
    };

    const drawLightCone = (cx: number, topY: number, bottomY: number, spread: number, color: string) => {
      pRect(cx - 15, topY - 6, 30, 9, '#141013');
      pRect(cx - 12, topY - 3, 24, 6, '#3b3747');
      pRect(cx - 9, topY + 3, 18, 3, '#fde68a');
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx - 12, topY + 6);
      ctx.lineTo(cx + 12, topY + 6);
      ctx.lineTo(cx + spread, bottomY);
      ctx.lineTo(cx - spread, bottomY);
      ctx.closePath();
      ctx.fill();
    };

    const drawSteelCatwalk = (x1: number, x2: number, y: number) => {
      const w = x2 - x1;
      pRect(x1 - 3, y - 3, w + 6, 18, '#141013');
      pRect(x1, y, w, 12, '#2d3240');
      pRect(x1, y, w, 3, '#646d82');
      for (let gx = x1 + 9; gx < x2 - 6; gx += 15) pRect(gx, y + 3, 3, 6, '#161822');
      pRect(x1, y - 30, w, 3, '#141013');
      pRect(x1, y - 27, w, 3, '#646d82');
      pRect(x1, y - 15, w, 3, '#3c4252');
      for (let rx = x1; rx <= x2; rx += 30) pRect(rx, y - 27, 3, 27, '#141013');
    };

    const drawPixelStair = (st: DiagonalStair) => {
      const steps = Math.max(6, Math.round(Math.hypot(st.x2 - st.x1, st.y2 - st.y1) / 15));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const sx = snap(st.x1 + (st.x2 - st.x1) * t, 3);
        const sy = snap(st.y1 + (st.y2 - st.y1) * t, 3);
        pRect(sx - 12, sy - 3, 24, 9, '#141013');
        pRect(sx - 9, sy, 18, 3, '#64748b');
        if (i % 2 === 0) pRect(sx, sy - 27, 3, 27, '#141013');
      }
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(st.x1, st.y1 - 27);
      ctx.lineTo(st.x2, st.y2 - 27);
      ctx.stroke();
    };

    const drawPixelLadder = (l: VerticalLadder) => {
      const h = l.yBottom - l.yTop;
      pRect(l.x - 15, l.yTop, 6, h, '#141013');
      pRect(l.x + 9, l.yTop, 6, h, '#141013');
      pRect(l.x - 12, l.yTop, 3, h, '#64748b');
      pRect(l.x + 12, l.yTop, 3, h, '#64748b');
      for (let ry = l.yTop + 12; ry < l.yBottom - 6; ry += 18) {
        pRect(l.x - 12, ry, 24, 6, '#141013');
        pRect(l.x - 9, ry, 18, 3, '#cbd5e1');
      }
    };

    const drawCrate = (x: number, bottomY: number, w = 48, h = 42) => {
      const y = bottomY - h;
      pRect(x - 3, y - 3, w + 6, h + 3, '#141013');
      pRect(x, y, w, h, '#784e2e');
      pRect(x + 3, y + 3, w - 6, h - 6, '#9c683e');
      pRect(x + 6, y + 6, w - 12, 3, '#54351e');
      pRect(x + 6, y + h - 9, w - 12, 3, '#54351e');
    };

    const drawOilDrum = (x: number, bottomY: number, color = '#3c505e', band = '#d97706') => {
      const y = bottomY - 45;
      pRect(x - 3, y - 3, 33, 48, '#141013');
      pRect(x, y, 27, 45, color);
      pRect(x, y + 15, 27, 9, band);
      pRect(x + 3, y + 3, 3, 39, 'rgba(255,255,255,0.16)');
    };

    const drawWindowRow = (x: number, y: number, count: number, gap: number, ww: number, wh: number, seed: number) => {
      for (let i = 0; i < count; i++) {
        const wx = x + i * gap;
        pRect(wx, y, ww, wh, '#141013');
        const lit = (i + seed) % 3;
        pRect(wx + 3, y + 3, ww - 6, wh - 6, lit === 0 ? '#e59c45' : lit === 1 ? '#294852' : '#1b1d29');
        pRect(wx + Math.floor(ww / 2) - 1, y + 3, 3, wh - 6, '#141013');
      }
    };

    // Detailed Mining Train (Locomotive + 2 Ore/Passenger Cars on Open Rails!)
    const drawMiningTrain = (x: number, railY: number, facingRight: boolean, moving: boolean, withPlayer: boolean) => {
      const bounce = moving ? Math.round(Math.sin(elapsed * 26) * 2) : 0;
      const y = railY - 12 + bounce;
      // Rails & wooden sleepers
      pRect(x - 60, railY - 3, 620, 6, '#586173');
      for (let rx = x - 54; rx < x + 550; rx += 24) pRect(rx, railY + 3, 12, 6, '#3b281c');

      const drawOreCar = (cx: number, passenger: boolean) => {
        pRect(cx - 3, y - 72, 138, 60, '#141013');
        pRect(cx, y - 69, 132, 54, passenger ? '#3d4a5c' : '#5c3c28');
        pRect(cx, y - 69, 132, 9, '#d97706');
        if (passenger) {
          // Open passenger mine car with safety bars + Carvalho Jr. riding inside!
          pRect(cx + 12, y - 60, 108, 27, '#1b202b');
          if (withPlayer && playerProfile) {
            drawUnifiedCharacter(ctx, playerProfile, {
              x: cx + 66,
              footY: y - 12,
              scale: 1.5,
              pose: 'side_idle',
              facing: facingRight ? 1 : -1,
              shadow: false,
            });
          }
          pRect(cx + 9, y - 45, 114, 6, '#94a3b8');
        } else {
          // Glowing copper/iron ore heap
          pRect(cx + 15, y - 87, 102, 18, '#47362b');
          pRect(cx + 30, y - 96, 72, 12, '#8c5332');
          pRect(cx + 42, y - 90, 12, 9, '#50C8C2');
          pRect(cx + 78, y - 84, 15, 9, '#f59e0b');
        }
        // Spinning iron wheels
        for (const wx of [cx + 24, cx + 108]) {
          pRect(wx - 12, y - 12, 24, 24, '#141013');
          pRect(wx - 9, y - 9, 18, 18, '#64748b');
          const sp = moving ? Math.floor(elapsed * 20) % 2 : 0;
          pRect(wx - 3 + sp * 3, y - 3, 6, 6, '#cbd5e1');
        }
        // Coupler bar
        pRect(cx + 132, y - 24, 24, 6, '#141013');
      };

      const drawLoco = (lx: number) => {
        pRect(lx - 3, y - 99, 186, 87, '#141013');
        pRect(lx, y - 96, 180, 81, '#8c4420');
        pRect(lx, y - 96, 180, 15, '#c97832');
        // Hazard stripes along lower bumper
        for (let hx = lx + 6; hx < lx + 170; hx += 18) pRect(hx, y - 27, 9, 9, '#f59e0b');
        // Driver cab window
        const cabX = facingRight ? lx + 18 : lx + 102;
        pRect(cabX, y - 84, 60, 39, '#141013');
        pRect(cabX + 3, y - 81, 54, 33, '#fde68a');
        // Exhaust smokestack + sparks
        const stackX = facingRight ? lx + 126 : lx + 30;
        pRect(stackX, y - 123, 24, 27, '#141013');
        pRect(stackX + 3, y - 120, 18, 24, '#334155');
        const puff = (elapsed * 32) % 36;
        pRect(stackX + 3, y - 138 - puff, 18, 12, 'rgba(203, 213, 225, 0.35)');
        // Powerful headlamp beam!
        const lampX = facingRight ? lx + 180 : lx;
        pRect(lampX - 6, y - 72, 12, 18, '#fef08a');
        ctx.fillStyle = 'rgba(254, 240, 138, 0.16)';
        ctx.beginPath();
        ctx.moveTo(lampX, y - 72);
        ctx.lineTo(lampX, y - 54);
        ctx.lineTo(lampX + (facingRight ? 240 : -240), y + 18);
        ctx.lineTo(lampX + (facingRight ? 240 : -240), y - 120);
        ctx.closePath();
        ctx.fill();
        // Wheels
        for (const wx of [lx + 30, lx + 90, lx + 150]) {
          pRect(wx - 15, y - 15, 30, 30, '#141013');
          pRect(wx - 12, y - 12, 24, 24, '#64748b');
        }
      };

      if (facingRight) {
        drawOreCar(x, false);
        drawOreCar(x + 156, true);
        drawLoco(x + 312);
      } else {
        drawLoco(x);
        drawOreCar(x + 198, true);
        drawOreCar(x + 354, false);
      }
    };

    const getActiveLayout = () => {
      if (zoneRef.current === 'part1_urbano') {
        return { w: PART1_W, platforms: PART1_PLATFORMS, stairs: PART1_STAIRS, ladders: PART1_LADDERS, landmarks: PART1_LANDMARKS, maxTier: 2 };
      }
      if (zoneRef.current === 'part2_mineracao') {
        return { w: PART2_W, platforms: PART2_PLATFORMS, stairs: PART2_STAIRS, ladders: PART2_LADDERS, landmarks: PART2_LANDMARKS, maxTier: 2 };
      }
      if (zoneRef.current === 'd07_usina') {
        return { w: D07_W, platforms: D07_PLATFORMS, stairs: D07_STAIRS, ladders: D07_LADDERS, landmarks: D07_LANDMARKS, maxTier: 3 };
      }
      return { w: D06_W, platforms: D06_PLATFORMS, stairs: D06_STAIRS, ladders: D06_LADDERS, landmarks: D06_LANDMARKS, maxTier: 3 };
    };

    const findBestPlatform = (x: number, y: number, platforms: Platform[]): Platform | null => {
      let best: Platform | null = null;
      let bestDist = 38;
      for (const p of platforms) {
        if (x >= p.x1 - 12 && x <= p.x2 + 12) {
          const dy = Math.abs(p.y - y);
          if (dy < bestDist) {
            bestDist = dy;
            best = p;
          }
        }
      }
      return best;
    };

    const update = (dt: number, cw: number) => {
      elapsed += dt;

      // CINEMATIC MINING TRAIN TRANSIT SEQUENCE!
      if (transitRef.current !== 'none') {
        transitTimerRef.current += dt;
        if (transitTimerRef.current >= 3.6) {
          const goingToP2 = transitRef.current === 'to_part2';
          const nextZone: D05ZoneId = goingToP2 ? 'part2_mineracao' : 'part1_urbano';
          setZone(nextZone);
          zoneRef.current = nextZone;
          setTransit('none');
          transitRef.current = 'none';
          playerRef.current.x = goingToP2 ? 420 : 5220;
          playerRef.current.y = GROUND_Y;
          playerRef.current.navMode = 'platform';
          camXRef.current = Math.max(0, Math.min((goingToP2 ? PART2_W : PART1_W) - cw, playerRef.current.x - cw * 0.45));
        }
        return;
      }

      const layout = getActiveLayout();
      const pl = playerRef.current;
      const k = keysRef.current;
      const moveX = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      const moveY = (k.down ? 1 : 0) - (k.up ? 1 : 0);
      const speed = k.shift ? 315 : 205;

      for (const npc of npcsRef.current) {
        if (npc.zone !== zoneRef.current) continue;
        if (npc.pauseTimer > 0) {
          npc.pauseTimer -= dt;
          continue;
        }
        npc.x += npc.dir * npc.speed * dt;
        npc.walkPhase += dt * 7;
        if (npc.x <= npc.minX) {
          npc.x = npc.minX;
          npc.dir = 1;
          npc.pauseTimer = 1.5;
        } else if (npc.x >= npc.maxX) {
          npc.x = npc.maxX;
          npc.dir = -1;
          npc.pauseTimer = 1.5;
        }
      }

      let hint = '';

      if (pl.navMode === 'ladder') {
        const lad = layout.ladders.find((l) => l.id === pl.activeLadderId);
        if (!lad) {
          pl.navMode = 'platform';
        } else {
          pl.x += (lad.x - pl.x) * Math.min(1, dt * 18);
          if (moveY !== 0) {
            pl.y = Math.max(lad.yTop, Math.min(lad.yBottom, pl.y + moveY * 185 * dt));
            pl.walkPhase += dt * 10;
          }
          pl.pose = 'back_idle';
          hint = 'Na Ladder · [W/S] Subir/Descer · [A/D] Sair';
          // Auto-exit smoothly when reaching top while holding W or bottom while holding S, or pressing A/D near ends
          if (
            (moveX !== 0 && (Math.abs(pl.y - lad.yTop) < 24 || Math.abs(pl.y - lad.yBottom) < 24)) ||
            (k.up && pl.y <= lad.yTop + 1) ||
            (k.down && pl.y >= lad.yBottom - 1)
          ) {
            pl.y = Math.abs(pl.y - lad.yTop) < Math.abs(pl.y - lad.yBottom) ? lad.yTop : lad.yBottom;
            pl.navMode = 'platform';
            pl.activeLadderId = null;
          }
        }
      } else if (pl.navMode === 'stair') {
        const st = layout.stairs.find((s) => s.id === pl.activeStairId);
        if (!st) {
          pl.navMode = 'platform';
        } else {
          const minX = Math.min(st.x1, st.x2);
          const maxX = Math.max(st.x1, st.x2);
          const isBridge = Math.abs(st.y1 - st.y2) < 4;
          let dirX = 0;
          if (!isBridge && moveY !== 0) {
            // Vertical input always climbs up toward higher end or descends toward lower end!
            const topIsRight = st.y2 < st.y1 ? st.x2 > st.x1 : st.x1 > st.x2;
            dirX = moveY < 0 ? (topIsRight ? 1 : -1) : topIsRight ? -1 : 1;
          } else if (moveX !== 0) {
            dirX = moveX;
          }
          if (dirX !== 0) {
            pl.facing = dirX > 0 ? 1 : -1;
            pl.x += dirX * (speed * (isBridge ? 1 : 0.85)) * dt;
            pl.walkPhase += dt * 11;
            pl.pose = 'side_walk';
          } else {
            pl.pose = 'side_idle';
          }
          // Only exit when actively moving past an endpoint (prevents instant kick-off on entry!)
          if (pl.x <= minX && dirX < 0) {
            pl.x = minX;
            pl.y = getStairYAtX(st, pl.x);
            pl.navMode = 'platform';
            pl.activeStairId = null;
          } else if (pl.x >= maxX && dirX > 0) {
            pl.x = maxX;
            pl.y = getStairYAtX(st, pl.x);
            pl.navMode = 'platform';
            pl.activeStairId = null;
          } else {
            pl.x = Math.max(minX, Math.min(maxX, pl.x));
            pl.y = getStairYAtX(st, pl.x);
          }
          hint = isBridge ? 'Na Ponte · [A/D] Atravessar' : 'Na Escada · [W/S] ou [A/D] Subir/Descer';
        }
      } else {
        const curPlat = findBestPlatform(pl.x, pl.y, layout.platforms) ?? layout.platforms[0];
        if (curPlat) {
          pl.y += (curPlat.y - pl.y) * Math.min(1, dt * 18);
          if (moveX !== 0) {
            pl.facing = moveX > 0 ? 1 : -1;
            const nx = pl.x + moveX * speed * dt;
            // Automatically cross horizontal bridges or climb stairs at platform edges
            const edgeStair = layout.stairs.find((s) => {
              const isBridge = Math.abs(s.y1 - s.y2) < 4;
              const d1 = Math.hypot(pl.x - s.x1, pl.y - s.y1);
              const d2 = Math.hypot(pl.x - s.x2, pl.y - s.y2);
              const wantsClimb = isBridge || moveY !== 0 || nx < curPlat.x1 || nx > curPlat.x2;
              if (d1 < 28 && Math.sign(s.x2 - s.x1) === Math.sign(moveX) && wantsClimb) return true;
              if (d2 < 28 && Math.sign(s.x1 - s.x2) === Math.sign(moveX) && wantsClimb) return true;
              return false;
            });
            if (edgeStair) {
              const d1 = Math.hypot(pl.x - edgeStair.x1, pl.y - edgeStair.y1);
              const d2 = Math.hypot(pl.x - edgeStair.x2, pl.y - edgeStair.y2);
              const startX = d1 <= d2 ? edgeStair.x1 : edgeStair.x2;
              const otherX = d1 <= d2 ? edgeStair.x2 : edgeStair.x1;
              pl.x = startX + Math.sign(otherX - startX) * 6;
              pl.y = getStairYAtX(edgeStair, pl.x);
              pl.navMode = 'stair';
              pl.activeStairId = edgeStair.id;
            } else {
              pl.x = Math.max(curPlat.x1, Math.min(curPlat.x2, nx));
            }
            pl.walkPhase += dt * (k.shift ? 15 : 10);
            pl.pose = k.shift ? 'side_run' : 'side_walk';
          } else {
            pl.pose = 'side_idle';
          }
        }

        // Check vertical ladders (both up from bottom AND down from top!)
        const nearLadder = layout.ladders.find(
          (l) => Math.abs(pl.x - l.x) < 34 && pl.y >= l.yTop - 18 && pl.y <= l.yBottom + 18,
        );
        if (nearLadder) {
          hint = 'Escada Vertical · [W/S] Subir/Descer';
          if (k.up && pl.y > nearLadder.yTop + 8) {
            pl.x = nearLadder.x;
            pl.y = Math.max(nearLadder.yTop, pl.y - 6);
            pl.navMode = 'ladder';
            pl.activeLadderId = nearLadder.id;
          } else if (k.down && pl.y < nearLadder.yBottom - 8) {
            pl.x = nearLadder.x;
            pl.y = Math.min(nearLadder.yBottom, pl.y + 6);
            pl.navMode = 'ladder';
            pl.activeLadderId = nearLadder.id;
          }
        }

        // Check diagonal stairs (ignore flat bridges so W/S always climbs or descends real stairs!)
        const nearStair = layout.stairs.find((s) => {
          if (Math.abs(s.y1 - s.y2) < 4) return false;
          return Math.hypot(pl.x - s.x1, pl.y - s.y1) < 38 || Math.hypot(pl.x - s.x2, pl.y - s.y2) < 38;
        });
        if (nearStair && pl.navMode === 'platform') {
          const d1 = Math.hypot(pl.x - nearStair.x1, pl.y - nearStair.y1);
          const d2 = Math.hypot(pl.x - nearStair.x2, pl.y - nearStair.y2);
          const nearEnd1 = d1 <= d2;
          const startX = nearEnd1 ? nearStair.x1 : nearStair.x2;
          const startY = nearEnd1 ? nearStair.y1 : nearStair.y2;
          const otherX = nearEnd1 ? nearStair.x2 : nearStair.x1;
          const otherY = nearEnd1 ? nearStair.y2 : nearStair.y1;
          hint = otherY < startY ? 'Escada · [W] Subir' : 'Escada · [S] Descer';
          if ((k.up && otherY < startY - 4) || (k.down && otherY > startY + 4)) {
            pl.x = startX + Math.sign(otherX - startX) * 6;
            pl.y = getStairYAtX(nearStair, pl.x);
            pl.navMode = 'stair';
            pl.activeStairId = nearStair.id;
          }
        }

        if (zoneRef.current === 'part1_urbano' && pl.x >= 5020 && pl.x <= 5640 && Math.abs(pl.y - GROUND_Y) < 30) {
          hint = '[E] EMBARCAR NO TREM DE MINERAÇÃO ➔ PARTE 2';
        } else if (zoneRef.current === 'part2_mineracao' && pl.x >= 120 && pl.x <= 720 && Math.abs(pl.y - GROUND_Y) < 30) {
          hint = '[E] EMBARCAR NO TREM DE VOLTA ➔ PARTE 1';
        } else {
          const nearNpc = npcsRef.current.find(
            (n) => n.zone === zoneRef.current && Math.abs(n.x - pl.x) < 68 && Math.abs(n.y - pl.y) < 34,
          );
          if (nearNpc) hint = `[E] Falar com ${nearNpc.name}`;
        }
      }

      const targetCam = Math.max(0, Math.min(layout.w - cw, pl.x - cw * 0.45));
      camXRef.current += (targetCam - camXRef.current) * Math.min(1, dt * 8);

      hudTimer += dt;
      if (hudTimer >= 0.12) {
        hudTimer = 0;
        const p = findBestPlatform(pl.x, pl.y, layout.platforms);
        const lm =
          layout.landmarks.find((l) => pl.x >= l.x - 40 && pl.x <= l.x + l.w + 40) ?? layout.landmarks[0];
        setStatusInfo({
          mode: pl.navMode === 'ladder' ? 'Ladder' : pl.navMode === 'stair' ? 'Escada' : 'Plataforma',
          tier: p ? p.tier : 2,
          sector: lm.full,
          hint,
        });
      }
    };

    const drawTransitCutscene = (cw: number, ch: number) => {
      const goingRight = transitRef.current === 'to_part2';
      const t = transitTimerRef.current;
      const speedPx = 560;
      const scroll = (t * speedPx) * (goingRight ? 1 : -1);

      pRect(0, 0, cw, ch, '#0a0b12');
      // High-speed subterranean mining tunnel parallax arches & glowing wall lamps
      const archStep = 220;
      const aOff = -(((scroll * 0.7) % archStep) + archStep) % archStep;
      for (let ax = aOff - archStep; ax < cw + archStep; ax += archStep) {
        pRect(ax, 40, 28, ch - 120, '#191d2b');
        pRect(ax + 28, 40, 6, ch - 120, '#2e3447');
        pRect(ax + 96, 120, 24, 12, '#f59e0b');
        ctx.fillStyle = 'rgba(253, 224, 138, 0.08)';
        ctx.beginPath();
        ctx.moveTo(ax + 96, 132);
        ctx.lineTo(ax + 120, 132);
        ctx.lineTo(ax + 168, GROUND_Y);
        ctx.lineTo(ax + 48, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      }
      // Fast-moving tunnel floor & sleepers
      pRect(0, GROUND_Y, cw, ch - GROUND_Y, '#20222e');
      pRect(0, GROUND_Y - 3, cw, 6, '#64748b');
      const slOff = -(((scroll * 1.4) % 30) + 30) % 30;
      for (let sx = slOff - 30; sx < cw + 30; sx += 30) pRect(sx, GROUND_Y + 3, 14, 6, '#3b281c');

      // Train centered with subtle vibration + rail sparks!
      const trainX = Math.round(cw / 2 - 250);
      drawMiningTrain(trainX, GROUND_Y, goingRight, true, true);
      for (let i = 0; i < 6; i++) {
        const spX = trainX + 60 + ((i * 79 + Math.floor(t * 420)) % 360);
        pRect(spX, GROUND_Y - 3 - (i % 4) * 3, 4, 3, '#fef08a');
      }

      // Cinematic HUD banner
      drawSignPlate(
        Math.round(cw / 2 - 210),
        34,
        420,
        34,
        '#E29A3C',
        goingRight ? 'TREM DE MINERAÇÃO ➔ PARTE 2 · FORJAS & ESCAVAÇÕES' : 'TREM DE MINERAÇÃO ➔ PARTE 1 · SETOR URBANO D05',
        '#FEF3C7',
      );
      // Fade in/out at edges
      const fade = t < 0.35 ? 1 - t / 0.35 : t > 3.25 ? (t - 3.25) / 0.35 : 0;
      if (fade > 0) {
        ctx.fillStyle = `rgba(9, 9, 13, ${Math.min(1, fade).toFixed(2)})`;
        ctx.fillRect(0, 0, cw, ch);
      }
    };

    const drawPart1 = (cw: number, ch: number, camX: number) => {
      // 1. Deep Cavern & Exhaust Fans (Parallax 0.16x)
      pRect(0, 0, cw, ch, '#0e0f17');
      const ribStep = 312;
      const ribOff = -((camX * 0.16) % ribStep);
      for (let rx = ribOff - ribStep; rx < cw + ribStep; rx += ribStep) {
        const bx = snap(rx, 3);
        pRect(bx, 0, 36, GROUND_Y, '#151724');
        pRect(bx + 36, 0, 6, GROUND_Y, '#232638');
      }
      pRect(0, 24, cw, 15, '#141013');
      pRect(0, 27, cw, 9, '#2e3445');

      ctx.save();
      ctx.translate(-camX, 0);

      // 1. ESTAÇÃO METRÔ D05 + TORRE
      {
        const sx = 96;
        drawMasonryShell(sx, 114, 312, GROUND_Y - 114, '#232e38', '#3c5061', '#1a232b');
        drawWindowRow(sx + 24, 144, 4, 69, 54, 42, 0);
        drawWindowRow(sx + 24, 216, 4, 69, 54, 42, 2);
        drawSignPlate(sx + 24, 342, 264, 27, '#50C8C2', 'ESTAÇÃO METRÔ D05', '#a5f3fc');
        pRect(sx + 84, 426, 144, 126, '#141013');
        pRect(sx + 90, 432, 132, 120, '#0f1722');
        pRect(sx + 102, 438, 108, 9, '#50C8C2');
      }

      // 2. QUARTEL DA GUARDA N-5 (4 andares!)
      {
        const sx = 468;
        const beacon = Math.floor(elapsed * 3) % 2 === 0;
        drawMasonryShell(sx, 60, 468, GROUND_Y - 60, '#2d3240', '#4b5369', '#222630');
        pRect(sx + 228, 24, 12, 36, beacon ? '#ef4444' : '#7f1d1d');
        pRect(sx + 36, 96, 396, 66, '#141013');
        pRect(sx + 42, 102, 384, 54, '#164e63');
        for (let mx = sx + 54; mx < sx + 414; mx += 48) pRect(mx, 114, 36, 27, '#50C8C2');
        drawWindowRow(sx + 36, 198, 5, 81, 63, 45, 1);
        pRect(sx, 390, 468, 15, '#b86228');
        drawSignPlate(sx + 84, 351, 300, 27, '#ef4444', 'QUARTEL DA GUARDA · N-5', '#fecaca');
        pRect(sx + 36, 438, 108, 114, '#141013');
        pRect(sx + 42, 444, 96, 108, '#4b5563');
        pRect(sx + 186, 444, 126, 108, '#141013');
        pRect(sx + 192, 450, 114, 102, '#1c212e');
        for (let gx = sx + 201; gx < sx + 300; gx += 12) pRect(gx, 450, 3, 102, '#475569');
        pRect(sx + 342, 456, 84, 96, '#141013');
        pRect(sx + 354, 468, 60, 36, '#fde68a');
      }

      // 3. CANTINA DOS OPERÁRIOS (Comércio)
      {
        const sx = 1032;
        drawMasonryShell(sx, 168, 336, GROUND_Y - 168, '#543528', '#82543f', '#3d261c');
        drawWindowRow(sx + 24, 198, 4, 75, 57, 45, 0);
        drawSignPlate(sx + 24, 354, 288, 27, '#f29544', 'CANTINA DOS OPERÁRIOS', '#fde68a');
        drawAwning(sx + 6, 387, 324, '#991b1b', '#e8d5b5');
        pRect(sx + 18, 414, 204, 102, '#141013');
        pRect(sx + 21, 417, 198, 96, '#422618');
        pRect(sx + 30, 426, 180, 9, '#fef08a');
        pRect(sx + 237, 456, 75, 96, '#141013');
        pRect(sx + 240, 459, 69, 93, '#6b3b22');
        pRect(sx + 249, 468, 51, 36, '#f5b041');
      }

      // 4. GALPÃO DA FUNDIÇÃO & CALDEIRAS
      {
        const sx = 1416;
        drawMasonryShell(sx, 54, 612, GROUND_Y - 54, '#2a2326', '#4a3d42', '#1f191c');
        for (let wx = sx + 36; wx < sx + 560; wx += 90) {
          pRect(wx, 96, 72, 114, '#141013');
          pRect(wx + 3, 99, 66, 108, '#4f2718');
          pRect(wx + 3, 150, 66, 57, '#b45309');
        }
        drawSignPlate(sx + 132, 354, 348, 27, '#E29A3C', 'GALPÃO DA FUNDIÇÃO & CALDEIRAS', '#fde68a');
        for (const bx of [sx + 36, sx + 324]) {
          pRect(bx - 3, 420, 234, 114, '#141013');
          pRect(bx, 423, 228, 108, '#694a36');
          pRect(bx + 126, 456, 72, 42, '#ea580c');
          pRect(bx + 138, 462, 48, 21, '#fde047');
          const puff = (elapsed * 28 + bx) % 54;
          pRect(bx + 42, 390 - puff, 21, 15, 'rgba(203, 213, 225, 0.34)');
        }
      }

      // 5. PEÇAS & FERRAMENTAS D05 (Comércio)
      {
        const sx = 2076;
        drawMasonryShell(sx, 186, 324, GROUND_Y - 186, '#26333d', '#3e5463', '#1c262e');
        drawWindowRow(sx + 24, 216, 3, 96, 78, 54, 2);
        drawSignPlate(sx + 18, 354, 288, 27, '#50C8C2', 'PEÇAS & FERRAMENTAS D05', '#a5f3fc');
        drawAwning(sx + 6, 387, 312, '#1d4e56', '#336b75');
        pRect(sx + 18, 417, 192, 99, '#141013');
        pRect(sx + 21, 420, 186, 93, '#1a2833');
        pRect(sx + 30, 432, 168, 6, '#67e8f9');
        pRect(sx + 225, 456, 78, 96, '#141013');
        pRect(sx + 228, 459, 72, 93, '#475569');
      }

      // 6. DEPÓSITO DE SUCATAS D05 (Pátio + Guindaste Magnético Animado)
      {
        const sx = 2448;
        pRect(sx, 270, 636, GROUND_Y - 270, '#1c1a22');
        pRect(sx + 18, 60, 24, GROUND_Y - 60, '#9c6828');
        pRect(sx + 594, 60, 24, GROUND_Y - 60, '#9c6828');
        pRect(sx + 12, 60, 612, 24, '#c98832');
        const craneX = sx + 260 + Math.round(Math.sin(elapsed * 0.7) * 140);
        pRect(craneX - 24, 84, 48, 24, '#d97706');
        pRect(craneX - 3, 108, 6, 96, '#64748b');
        pRect(craneX - 30, 204, 60, 18, '#475569');
        pRect(craneX - 24, 222, 48, 6, '#ef4444');
        drawSignPlate(sx + 168, 354, 300, 27, '#f59e0b', 'DEPÓSITO DE SUCATAS D05', '#fde68a');
        for (const [px, pw, ph] of [
          [sx + 48, 240, 120],
          [sx + 348, 228, 132],
        ]) {
          pRect(px, GROUND_Y - ph, pw, ph, '#141013');
          pRect(px + 6, GROUND_Y - ph + 6, pw - 12, ph - 6, '#3b3742');
          pRect(px + 24, GROUND_Y - ph - 24, pw - 48, 30, '#4f4857');
          pRect(px + 48, GROUND_Y - ph - 42, pw - 96, 24, '#69564b');
          pRect(px + 18, GROUND_Y - ph + 18, 36, 18, '#8c472b');
        }
        drawCrate(sx + 294, GROUND_Y, 48, 45);
        drawOilDrum(sx + 582, GROUND_Y, '#3c505e', '#d97706');
      }

      // 7. GALPÃO LOGÍSTICO & TÁTICO
      {
        const sx = 3132;
        drawMasonryShell(sx, 72, 540, GROUND_Y - 72, '#262b36', '#434c5e', '#1c2029');
        drawWindowRow(sx + 36, 108, 6, 81, 63, 45, 2);
        drawWindowRow(sx + 36, 192, 6, 81, 63, 45, 0);
        drawSignPlate(sx + 108, 354, 324, 27, '#f59e0b', 'GALPÃO LOGÍSTICO & TÁTICO', '#fde68a');
        for (const bx of [sx + 30, sx + 204]) {
          pRect(bx, 414, 156, 138, '#141013');
          pRect(bx + 6, 420, 144, 132, '#364152');
          for (let ry = 429; ry < 546; ry += 12) pRect(bx + 6, ry, 144, 3, '#1e2430');
        }
        pRect(sx + 378, 444, 138, 108, '#2e594d');
      }

      // 8. ACESSO AOS DUTOS SELADOS
      {
        const sx = 3720;
        const pulse = 0.65 + Math.sin(elapsed * 4) * 0.3;
        drawMasonryShell(sx, 96, 516, GROUND_Y - 96, '#1d2430', '#364459', '#151b24');
        pRect(sx + 78, 132, 360, 60, '#164e63');
        drawSignPlate(sx + 93, 354, 330, 27, '#50C8C2', 'ACESSO AOS DUTOS SELADOS', '#a5f3fc');
        pRect(sx + 162, 414, 192, 138, '#141013');
        pRect(sx + 168, 420, 180, 132, '#334155');
        ctx.save();
        ctx.globalAlpha = pulse;
        pRect(sx + 186, 441, 144, 12, '#50C8C2');
        pRect(sx + 252, 453, 12, 93, '#67e8f9');
        ctx.restore();
      }

      // 9. ELEVADOR INDUSTRIAL D05
      {
        const sx = 4308;
        drawMasonryShell(sx, 0, 336, GROUND_Y, '#2b303a', '#4b5563', '#1f232b');
        pRect(sx + 114, 0, 108, 336, '#141013');
        pRect(sx + 120, 0, 96, 330, '#1a1f29');
        pRect(sx + 150, 0, 6, 330, '#64748b');
        pRect(sx + 180, 0, 6, 330, '#64748b');
        drawSignPlate(sx + 24, 354, 288, 27, '#E29A3C', 'ELEVADOR INDUSTRIAL D05', '#fde68a');
        pRect(sx + 102, 426, 132, 126, '#1a202c');
        for (let gx = sx + 117; gx < sx + 222; gx += 12) pRect(gx, 426, 3, 126, '#64748b');
      }

      // 10. ESTAÇÃO DE TREM DE MINERAÇÃO A "CÉU" ABERTO (ABÓBADA ALTA DA CAVERNA! x: 4720..5760)
      {
        const sx = 4720;
        // High open cavern rock vault with bright overhead mirror floodlights!
        pRect(sx, 0, 1080, GROUND_Y, '#141926');
        // Steel open-air station truss columns & overhead catenary cable
        for (let cx = sx + 48; cx < sx + 960; cx += 240) {
          pRect(cx, 60, 18, GROUND_Y - 60, '#141013');
          pRect(cx + 3, 60, 12, GROUND_Y - 60, '#475569');
        }
        pRect(sx, 240, 1040, 6, '#64748b'); // overhead catenary wire
        drawLightCone(sx + 220, 48, GROUND_Y, 150, 'rgba(253, 230, 138, 0.085)');
        drawLightCone(sx + 620, 48, GROUND_Y, 150, 'rgba(103, 232, 249, 0.075)');
        drawSignPlate(sx + 168, 288, 420, 30, '#E29A3C', 'ESTAÇÃO TREM DE MINERAÇÃO · TRILHO ➔ PARTE 2', '#fde68a');
        // Dark rock mining tunnel portal at the far right end
        pRect(sx + 880, 312, 200, 240, '#07080d');
        pRect(sx + 874, 306, 12, 246, '#334155');
        // Parked Mining Train waiting for player!
        drawMiningTrain(sx + 340, GROUND_Y, true, false, false);
      }

      // Ground boulevard
      pRect(0, GROUND_Y, PART1_W, ch - GROUND_Y, '#262936');
      pRect(0, GROUND_Y, PART1_W, 6, '#585163');
      for (const p of PART1_PLATFORMS) {
        if (p.tier >= 2 || p.id.includes('mid')) drawSteelCatwalk(p.x1, p.x2, p.y);
      }
      for (const s of PART1_STAIRS) drawPixelStair(s);
      for (const l of PART1_LADDERS) drawPixelLadder(l);

      ctx.restore();
    };

    const drawPart2 = (cw: number, ch: number, camX: number) => {
      // Deep glowing forge & excavation cavern (warmer rock + dramatic mirror beams!)
      pRect(0, 0, cw, ch, '#120f14');
      const ribStep = 320;
      const ribOff = -((camX * 0.16) % ribStep);
      for (let rx = ribOff - ribStep; rx < cw + ribStep; rx += ribStep) {
        pRect(snap(rx, 3), 0, 42, GROUND_Y, '#1c161c');
      }

      ctx.save();
      ctx.translate(-camX, 0);

      // 1. PLATAFORMA DE CHEGADA DA MINERAÇÃO (x: 96..780)
      {
        const sx = 96;
        pRect(0, 312, 110, 240, '#07080d'); // tunnel entrance back to Part 1
        drawSignPlate(sx + 120, 288, 390, 30, '#E29A3C', 'PLATAFORMA DE MINERAÇÃO · TREM ➔ PARTE 1', '#fde68a');
        drawMiningTrain(sx + 120, GROUND_Y, false, false, false);
      }

      // 2. GRANDES FORJAS & FORNALHAS (x: 840..1560)
      {
        const sx = 840;
        drawMasonryShell(sx, 60, 720, GROUND_Y - 60, '#2e1d1c', '#573630', '#211414');
        drawSignPlate(sx + 186, 354, 348, 27, '#ea580c', 'GRANDES FORJAS & FORNALHAS D05', '#fde047');
        // 3 colossal blast furnaces pouring animated molten metal!
        for (let i = 0; i < 3; i++) {
          const fx = sx + 48 + i * 222;
          pRect(fx, 114, 168, 438, '#141013');
          pRect(fx + 6, 120, 156, 432, '#47302c');
          // Glowing blast furnace mouth
          pRect(fx + 36, 420, 96, 84, '#141013');
          pRect(fx + 42, 426, 84, 72, '#dc2626');
          pRect(fx + 54, 438, 60, 48, '#f59e0b');
          pRect(fx + 66, 450, 36, 24, '#fef08a');
          // Pouring molten stream from crucible above!
          const pour = Math.floor(elapsed * 18 + i * 7) % 12;
          pRect(fx + 78, 186, 12, 234, '#f97316');
          pRect(fx + 81, 186 + pour, 6, 210, '#fef08a');
          // Rising fiery sparks
          const spY = (elapsed * 42 + i * 31) % 90;
          pRect(fx + 60 + ((i * 19) % 40), 410 - spY, 4, 4, '#fde047');
        }
      }

      // 3. GALERIA DOS ESPELHOS GIGANTES & DUTOS DE VENTILAÇÃO (x: 1660..2420)
      {
        const sx = 1660;
        pRect(sx, 0, 760, GROUND_Y, '#141a24');
        drawSignPlate(sx + 170, 354, 420, 27, '#50C8C2', 'ESPELHOS SOLARES & DUTOS DE VENTILAÇÃO', '#a5f3fc');

        // Giant angled Overhead Solar Mirror Arrays reflecting bright diagonal light beams!
        for (const mx of [sx + 140, sx + 480]) {
          pRect(mx - 6, 24, 132, 30, '#141013');
          pRect(mx, 27, 120, 24, '#94a3b8');
          pRect(mx + 6, 33, 108, 12, '#e0f2fe');
          ctx.fillStyle = 'rgba(224, 242, 254, 0.11)';
          ctx.beginPath();
          ctx.moveTo(mx + 6, 54);
          ctx.lineTo(mx + 114, 54);
          ctx.lineTo(mx + 220, GROUND_Y);
          ctx.lineTo(mx - 80, GROUND_Y);
          ctx.closePath();
          ctx.fill();
        }

        // TWO COLOSSAL SPINNING VENTILATION DUCTS (diameter 168px!)
        for (const vx of [sx + 190, sx + 550]) {
          const vy = 438;
          ctx.save();
          ctx.fillStyle = '#141013';
          ctx.beginPath();
          ctx.arc(vx, vy, 88, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#2b3445';
          ctx.beginPath();
          ctx.arc(vx, vy, 80, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0c111a';
          ctx.beginPath();
          ctx.arc(vx, vy, 66, 0, Math.PI * 2);
          ctx.fill();
          // Rotating giant fan blades!
          ctx.translate(vx, vy);
          ctx.rotate(elapsed * 1.4);
          ctx.fillStyle = '#475569';
          for (let b = 0; b < 6; b++) {
            ctx.rotate(Math.PI / 3);
            ctx.fillRect(-10, -62, 20, 62);
          }
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 4. PÁTIO DE ESTEIRAS & BRITADORES (x: 2480..3200)
      {
        const sx = 2480;
        drawMasonryShell(sx, 114, 720, GROUND_Y - 114, '#242630', '#3d4254', '#1b1d26');
        drawSignPlate(sx + 180, 354, 360, 27, '#f59e0b', 'ESTEIRAS DE MINÉRIO & BRITADORES', '#fde68a');
        // Animated ore conveyor belt running across the yard!
        pRect(sx + 24, 468, 672, 24, '#141013');
        pRect(sx + 30, 474, 660, 12, '#334155');
        const beltOff = Math.floor(elapsed * 70) % 48;
        for (let ox = sx + 36 + beltOff; ox < sx + 660; ox += 48) {
          pRect(ox, 456, 21, 15, '#784e2e');
          pRect(ox + 6, 459, 9, 6, ox % 96 === 0 ? '#50C8C2' : '#f59e0b');
        }
        drawCrate(sx + 84, GROUND_Y, 48, 42);
        drawOilDrum(sx + 612, GROUND_Y, '#3c505e', '#d97706');
      }

      // 5. MÁQUINA GIGANTE DE ESCAVAÇÃO / TUNELADORA "TATU-05" (x: 3280..4180, h: 480px!)
      {
        const sx = 3280;
        // Jagged raw granite cavern rock face being excavated on far right!
        pRect(sx + 690, 0, 260, GROUND_Y, '#1c181d');
        pRect(sx + 714, 0, 236, GROUND_Y, '#2b242c');
        for (let ry = 40; ry < GROUND_Y; ry += 48) {
          pRect(sx + 678 + ((ry / 48) % 2) * 18, ry, 36, 42, '#362d38');
        }

        // Massive tracked chassis & hydraulic reactor body of the Giant Tunnel-Boring Machine!
        const vib = Math.round(Math.sin(elapsed * 28) * 2);
        // Giant caterpillar treads
        pRect(sx + 60, GROUND_Y - 66, 540, 66, '#141013');
        pRect(sx + 72, GROUND_Y - 54, 516, 42, '#2d323e');
        for (let wx = sx + 102; wx < sx + 560; wx += 66) {
          pRect(wx, GROUND_Y - 48, 36, 36, '#475569');
          pRect(wx + 9, GROUND_Y - 39, 18, 18, '#94a3b8');
        }
        // Colossal industrial hull (yellow/rust heavy mining armor)
        pRect(sx + 90, 120 + vib, 498, 366, '#141013');
        pRect(sx + 96, 126 + vib, 486, 354, '#8c5a24');
        pRect(sx + 96, 126 + vib, 486, 27, '#d99326');
        // Hazard stripes & glowing cyan operator bridge
        for (let hx = sx + 108; hx < sx + 560; hx += 24) pRect(hx, 444 + vib, 12, 18, '#141013');
        pRect(sx + 150, 174 + vib, 180, 72, '#141013');
        pRect(sx + 156, 180 + vib, 168, 60, '#164e63');
        pRect(sx + 168, 195 + vib, 144, 12, '#50C8C2');
        drawSignPlate(sx + 144, 288 + vib, 312, 27, '#f59e0b', 'TUNELADORA GIGANTE · TATU-05', '#fde68a');

        // COLOSSAL ROTATING CUTTERHEAD WHEEL chewing into the rock wall!
        const cx = sx + 636;
        const cy = 300 + vib;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(elapsed * 2.2);
        ctx.fillStyle = '#141013';
        ctx.beginPath();
        ctx.arc(0, 0, 168, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(0, 0, 156, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        for (let t = 0; t < 12; t++) {
          ctx.rotate(Math.PI / 6);
          ctx.fillRect(-12, -168, 24, 48);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(-6, -172, 12, 12);
          ctx.fillStyle = '#94a3b8';
        }
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Flying rock sparks where cutterhead hits the granite wall
        for (let i = 0; i < 8; i++) {
          const sy = 150 + ((i * 53 + Math.floor(elapsed * 220)) % 310);
          pRect(sx + 684 - (i % 3) * 8, sy, 6, 4, i % 2 === 0 ? '#fde047' : '#f97316');
        }
      }

      // Ground floor + navigable catwalks, stairs & ladders
      pRect(0, GROUND_Y, PART2_W, ch - GROUND_Y, '#241e24');
      pRect(0, GROUND_Y, PART2_W, 6, '#5c4d52');
      for (const p of PART2_PLATFORMS) {
        if (p.tier >= 2 || p.id.includes('mid')) drawSteelCatwalk(p.x1, p.x2, p.y);
      }
      for (const s of PART2_STAIRS) drawPixelStair(s);
      for (const l of PART2_LADDERS) drawPixelLadder(l);

      ctx.restore();
    };

    const drawD06Vielas = (cw: number, ch: number, camX: number) => {
      const visible = (x: number, w: number) => x + w >= camX - 180 && x <= camX + cw + 180;

      // Deep warm subterranean cavern vault with concrete arches + distant stacked housing silhouettes (Parallax)
      pRect(0, 0, cw, ch, '#12101a');
      const archStep = 340;
      const aOff = -((camX * 0.16) % archStep);
      for (let ax = aOff - archStep; ax < cw + archStep; ax += archStep) {
        const bx = snap(ax, 3);
        pRect(bx, 0, 42, GROUND_Y, '#1c1926');
        pRect(bx + 42, 0, 6, GROUND_Y, '#2e2a3d');
      }
      // Parallax 0.28x: Vast sea of distant stacked underground tenements clinging to the cavern wall!
      const bgStep = 210;
      const bgOff = -((camX * 0.28) % bgStep);
      for (let gx = bgOff - bgStep, idx = 0; gx < cw + bgStep; gx += bgStep, idx++) {
        const bx = snap(gx, 3);
        const bh = 220 + ((idx * 53) % 180);
        pRect(bx + 12, GROUND_Y - bh, 174, bh, '#171522');
        pRect(bx + 18, GROUND_Y - bh + 12, 162, 6, '#262236');
        for (let wy = GROUND_Y - bh + 27; wy < GROUND_Y - 36; wy += 30) {
          for (let wx = bx + 24; wx < bx + 168; wx += 30) {
            if ((wx + wy + idx * 17) % 5 !== 0) {
              pRect(wx, wy, 12, 15, (wx + wy) % 7 === 0 ? 'rgba(80, 200, 194, 0.28)' : 'rgba(253, 224, 138, 0.24)');
            }
          }
        }
      }

      ctx.save();
      ctx.translate(-camX, 0);

      // Festive warm amber string lights strung across the visible cavern ceiling!
      const lightStart = Math.max(240, Math.floor((camX - 360) / 360) * 360);
      const lightEnd = Math.min(D06_W - 200, camX + cw + 360);
      for (let lx = lightStart; lx < lightEnd; lx += 360) {
        for (let bx = lx; bx < lx + 300; bx += 30) {
          const sag = Math.sin(((bx - lx) / 300) * Math.PI) * 24;
          pRect(bx, snap(36 + sag, 3), 6, 6, '#fde68a');
        }
      }

      // Reusable stacked Brazilian underground worker house block
      const drawWorkerHouse = (
        x: number,
        bottomY: number,
        w: number,
        h: number,
        wall: string,
        roof: string,
        seed: number,
      ) => {
        if (!visible(x, w)) return;
        const y = bottomY - h;
        drawMasonryShell(x, y, w, h, wall, roof, 'rgba(0,0,0,0.2)');
        pRect(x - 6, y - 9, w + 12, 9, '#141013');
        pRect(x - 3, y - 6, w + 6, 6, roof);
        const cols = Math.max(2, Math.floor((w - 36) / 72));
        drawWindowRow(x + 21, y + 24, cols, 69, 48, 39, seed);
        pRect(x + Math.floor(w / 2) - 21, bottomY - 78, 42, 78, '#141013');
        pRect(x + Math.floor(w / 2) - 18, bottomY - 75, 36, 75, '#543220');
        pRect(x + Math.floor(w / 2) - 12, bottomY - 66, 24, 24, '#e59c45');
      };

      const drawWaterTank = (x: number, bottomY: number) => {
        if (!visible(x, 60)) return;
        pRect(x, bottomY - 48, 54, 48, '#141013');
        pRect(x + 3, bottomY - 45, 48, 42, '#2563eb');
        pRect(x + 9, bottomY - 39, 36, 6, '#60a5fa');
      };

      // =========================================================================
      // SETOR OESTE (0 – 3.900px): Metrô, Oficinas, Bar do Zé, Feira, Vila Nova, Praça
      // =========================================================================
      if (visible(96, 300)) {
        const sx = 96;
        drawMasonryShell(sx, 270, 300, GROUND_Y - 270, '#2a333d', '#495a6b', '#1f262e');
        drawSignPlate(sx + 18, 294, 264, 27, '#50C8C2', 'ESTAÇÃO METRÔ D06', '#a5f3fc');
        pRect(sx + 78, 426, 144, 126, '#141013');
        pRect(sx + 84, 432, 132, 120, '#0f1722');
        pRect(sx + 96, 438, 108, 9, '#50C8C2');
      }

      if (visible(480, 480)) {
        drawWorkerHouse(480, GROUND_Y, 444, 180, '#6e3b28', '#8c4c35', 0);
        drawSignPlate(546, 390, 312, 24, '#f59e0b', 'BECO DAS OFICINAS POPULARES', '#fde68a');
        drawAwning(486, 420, 210, '#7c2d12', '#d97706');
        drawOilDrum(498, GROUND_Y, '#1d4ed8', '#60a5fa');
        drawOilDrum(534, GROUND_Y, '#1d4ed8', '#60a5fa');
        drawWorkerHouse(528, D06_T2_Y, 210, 150, '#3b6b6e', '#783c24', 1);
        drawWorkerHouse(744, D06_T2_Y, 216, 156, '#a87d34', '#593622', 2);
        drawWorkerHouse(660, D06_T3_Y, 198, 114, '#544a5c', '#783c24', 0);
        drawWaterTank(894, D06_T3_Y);
      }

      if (visible(1020, 440)) {
        drawWorkerHouse(1020, GROUND_Y, 420, 180, '#593426', '#854d38', 2);
        drawSignPlate(1080, 390, 300, 24, '#E29A3C', 'BAR & BILHAR DO ZÉ OPERÁRIO', '#fde68a');
        drawAwning(1026, 420, 408, '#991b1b', '#e8d5b5');
        pRect(1044, 447, 240, 84, '#141013');
        pRect(1047, 450, 234, 78, '#472819');
        pRect(1056, 459, 216, 9, '#fef08a');
        drawWorkerHouse(1020, D06_T2_Y, 222, 150, '#78412b', '#4f3524', 0);
        drawWorkerHouse(1248, D06_T2_Y, 216, 156, '#386369', '#783c24', 1);
        drawWorkerHouse(1140, D06_T3_Y, 228, 114, '#8c6830', '#4f3524', 2);
      }

      if (visible(1560, 560)) {
        drawSignPlate(1680, 414, 300, 24, '#50C8C2', 'FEIRA LIVRE & MERCADO PARALELO', '#a5f3fc');
        for (let st = 0; st < 3; st++) {
          const bx = 1584 + st * 168;
          drawAwning(bx, 456, 144, st % 2 === 0 ? '#1d4e56' : '#8c4420', '#e8d5b5');
          pRect(bx + 6, 474, 132, 78, '#261e26');
          pRect(bx + 12, 510, 120, 42, '#593622');
          pRect(bx + 21, 498, 24, 12, '#50C8C2');
          pRect(bx + 57, 498, 24, 12, '#f59e0b');
          pRect(bx + 93, 498, 24, 12, '#4ade80');
        }
      }

      if (visible(2148, 600)) {
        drawWorkerHouse(2180, GROUND_Y, 258, 180, '#693927', '#4a3022', 1);
        drawWorkerHouse(2444, GROUND_Y, 264, 180, '#386369', '#783c24', 0);
        drawSignPlate(2260, 390, 324, 24, '#E29A3C', 'CORTIÇOS VILA NOVA · BLOCO SUL', '#fde68a');
        drawWorkerHouse(2148, D06_T2_Y, 264, 156, '#b58838', '#523426', 2);
        drawWorkerHouse(2418, D06_T2_Y, 264, 150, '#6e3b28', '#3b6b6e', 1);
        drawWorkerHouse(2220, D06_T3_Y, 228, 114, '#4a4352', '#783c24', 0);
        drawWorkerHouse(2460, D06_T3_Y, 210, 108, '#7a452d', '#543220', 2);
        drawWaterTank(2682, D06_T3_Y);
      }

      if (visible(2780, 560)) {
        const sx = 2780;
        pRect(sx + 18, 414, 524, 138, '#262130');
        pRect(sx + 24, 420, 512, 126, '#332c40');
        pRect(sx + 48, 438, 144, 66, '#15803d');
        pRect(sx + 78, 450, 84, 42, '#eab308');
        pRect(sx + 105, 459, 30, 24, '#1d4ed8');
        drawSignPlate(sx + 108, 390, 344, 24, '#4ade80', 'PRAÇA DOS MUTIRÕES · QUADRA D06', '#dcfce7');
        pRect(sx + 456, 396, 12, 156, '#475569');
        pRect(sx + 420, 408, 42, 30, '#e2e8f0');
        pRect(sx + 408, 429, 18, 6, '#ea580c');
        for (const bx of [sx + 96, sx + 264]) {
          pRect(bx, GROUND_Y - 21, 78, 6, '#94a3b8');
          pRect(bx + 9, GROUND_Y - 15, 9, 15, '#475569');
          pRect(bx + 60, GROUND_Y - 15, 9, 15, '#475569');
        }
        drawCrate(sx + 372, GROUND_Y, 36, 33);
      }

      // =========================================================================
      // SETOR CENTRO-OESTE (3.400 – 7.400px): Cozinha, Lavanderia, Camelódromo, ARENA POPULAR, Morro de Baixo
      // =========================================================================
      if (visible(3400, 520)) {
        drawWorkerHouse(3400, GROUND_Y, 492, 180, '#5e4033', '#8c5d47', 1);
        drawSignPlate(3468, 390, 356, 24, '#f59e0b', 'SALÃO & COZINHA SOLIDÁRIA D06', '#fde68a');
        drawAwning(3412, 420, 468, '#166534', '#e8d5b5');
        pRect(3480, GROUND_Y - 36, 48, 36, '#1f2937');
        pRect(3486, GROUND_Y - 30, 36, 9, '#f97316');
        const soupSteam = (elapsed * 22) % 36;
        pRect(3495, GROUND_Y - 48 - soupSteam, 18, 12, 'rgba(254, 243, 199, 0.32)');
        drawWorkerHouse(3420, D06_T2_Y, 234, 156, '#386369', '#593622', 0);
        drawWorkerHouse(3660, D06_T2_Y, 228, 150, '#8c6830', '#4f3524', 2);
        drawWorkerHouse(3480, D06_T3_Y, 240, 114, '#6e3b28', '#783c24', 1);
        drawWaterTank(3750, D06_T3_Y);
      }

      if (visible(3980, 480)) {
        drawWorkerHouse(3980, GROUND_Y, 468, 180, '#334e59', '#4c7585', 0);
        drawSignPlate(4044, 390, 340, 24, '#50C8C2', 'LAVANDERIA COMUNITÁRIA D06', '#a5f3fc');
        const puff = (elapsed * 24) % 42;
        pRect(4060, 420 - puff, 18, 12, 'rgba(224, 242, 254, 0.34)');
        pRect(4340, 420 - ((puff + 21) % 42), 18, 12, 'rgba(224, 242, 254, 0.34)');
        drawWorkerHouse(4020, D06_T2_Y, 228, 156, '#9c7233', '#593622', 2);
        drawWorkerHouse(4260, D06_T2_Y, 216, 150, '#6e3b28', '#47362b', 1);
        drawWorkerHouse(4060, D06_T3_Y, 210, 114, '#3b6b6e', '#783c24', 0);
      }

      // CAMELÓDROMO DA BAIXA (Barbearia, Sapataria, Borracharia & Miudezas)
      if (visible(4540, 740)) {
        const sx = 4540;
        const shops: Array<[string, string, string]> = [
          ['BARBEARIA', '#1d4ed8', '#ef4444'],
          ['SAPATARIA', '#7c2d12', '#f59e0b'],
          ['MIUDEZAS', '#0f766e', '#50C8C2'],
          ['BORRACHARIA', '#374151', '#eab308'],
        ];
        drawSignPlate(sx + 168, 384, 384, 24, '#f59e0b', 'CAMELÓDROMO DA BAIXA · COMÉRCIO POPULAR', '#fde68a');
        shops.forEach(([title, c1, c2], idx) => {
          const bx = sx + idx * 180;
          drawWorkerHouse(bx, GROUND_Y, 174, 150, '#3b3340', c1, idx);
          drawAwning(bx + 6, 426, 162, c1, '#e8d5b5');
          drawSignPlate(bx + 18, 405, 138, 18, c2, title, '#f8fafc');
        });
        // 2nd & 3rd tier worker apartments above Camelódromo
        drawWorkerHouse(sx + 24, D06_T2_Y, 228, 150, '#78412b', '#4f3524', 1);
        drawWorkerHouse(sx + 264, D06_T2_Y, 222, 156, '#386369', '#783c24', 2);
        drawWorkerHouse(sx + 498, D06_T2_Y, 210, 150, '#9c7233', '#593622', 0);
        drawWorkerHouse(sx + 190, D06_T3_Y, 240, 114, '#4a4352', '#783c24', 1);
        drawWaterTank(sx + 460, D06_T3_Y);
      }

      // ARENA POPULAR "O BURACÃO" (Luta Livre & Capoeira improvisada!)
      if (visible(5340, 760)) {
        const sx = 5340;
        // Back wall & floodlight rig
        pRect(sx + 18, 378, 724, 174, '#1b1624');
        pRect(sx + 24, 384, 712, 168, '#261e33');
        drawSignPlate(sx + 168, 390, 424, 27, '#ef4444', 'ARENA POPULAR "O BURACÃO" · LUTA & CAPOEIRA', '#fecaca');
        // Overhead gambiarra spotlights
        for (const lx of [sx + 220, sx + 380, sx + 540]) {
          pRect(lx - 12, 423, 24, 9, '#fde047');
          drawLightCone(lx, 432, GROUND_Y, 96, 'rgba(253, 224, 71, 0.08)');
        }
        // Crate bleachers on both sides
        for (const bx of [sx + 42, sx + 594]) {
          pRect(bx, GROUND_Y - 42, 120, 42, '#4a3022');
          pRect(bx + 12, GROUND_Y - 66, 96, 24, '#593a28');
          // Cheering crowd silhouettes
          for (let i = 0; i < 4; i++) {
            const bob = Math.round(Math.sin(elapsed * 5 + i * 1.4) * 3);
            pRect(bx + 18 + i * 24, GROUND_Y - 87 + bob, 14, 21, '#0f172a');
          }
        }
        // Improvised wooden ring & taut ropes
        const rx = sx + 210;
        pRect(rx, GROUND_Y - 30, 340, 30, '#3f2e26');
        pRect(rx + 6, GROUND_Y - 24, 328, 6, '#b45309');
        pRect(rx + 6, GROUND_Y - 96, 12, 96, '#dc2626');
        pRect(rx + 322, GROUND_Y - 96, 12, 96, '#2563eb');
        for (const ry of [GROUND_Y - 84, GROUND_Y - 66, GROUND_Y - 48]) {
          pRect(rx + 18, ry, 304, 3, '#e2e8f0');
        }
        // Two animated grassroots fighters sparring inside the ring!
        const lunge = Math.round(Math.sin(elapsed * 4.2) * 18);
        pRect(rx + 108 + lunge, GROUND_Y - 78, 18, 48, '#ef4444');
        pRect(rx + 111 + lunge, GROUND_Y - 90, 12, 12, '#fdba74');
        pRect(rx + 214 - lunge, GROUND_Y - 78, 18, 48, '#38bdf8');
        pRect(rx + 217 - lunge, GROUND_Y - 90, 12, 12, '#fcd34d');
      }

      // CORTIÇOS MORRO DE BAIXO & RÁDIO VOZ DA BAIXA
      if (visible(6180, 640)) {
        const sx = 6180;
        drawWorkerHouse(sx, GROUND_Y, 294, 180, '#78412b', '#4f3524', 0);
        drawWorkerHouse(sx + 300, GROUND_Y, 306, 180, '#44576b', '#2b3947', 2);
        drawSignPlate(sx + 102, 390, 396, 24, '#E29A3C', 'MORRO DE BAIXO · BLOCO NORTE (3F)', '#fde68a');
        drawWorkerHouse(sx + 24, D06_T2_Y, 276, 156, '#386369', '#783c24', 1);
        drawWorkerHouse(sx + 312, D06_T2_Y, 276, 150, '#b58838', '#523426', 0);
        drawWorkerHouse(sx + 120, D06_T3_Y, 222, 114, '#544a5c', '#783c24', 2);
        // Pirate Community Radio "Voz da Baixa" shack & blinking antenna on L3!
        drawWorkerHouse(sx + 360, D06_T3_Y, 210, 108, '#26333d', '#475569', 1);
        drawSignPlate(sx + 366, D06_T3_Y - 126, 198, 21, '#ef4444', 'RÁDIO VOZ DA BAIXA', '#fecaca');
        const radioBlink = Math.floor(elapsed * 4) % 2 === 0;
        pRect(sx + 462, 24, 6, D06_T3_Y - 132, '#94a3b8');
        pRect(sx + 444, 48, 42, 4, '#64748b');
        pRect(sx + 450, 68, 30, 4, '#64748b');
        pRect(sx + 459, 18, 12, 12, radioBlink ? '#ef4444' : '#7f1d1d');
      }

      // =========================================================================
      // SETOR CENTRO-LESTE (6.880 – 11.200px): Padaria, Baile/Samba, Cine Paredão, Espetinhos, Vila Esperança, Feira do Rolo
      // =========================================================================
      if (visible(6880, 460)) {
        const sx = 6880;
        drawWorkerHouse(sx, GROUND_Y, 432, 180, '#6b472b', '#96653d', 2);
        drawSignPlate(sx + 48, 390, 336, 24, '#f59e0b', 'PADARIA & MERCADO PÃO DA CAVERNA', '#fde68a');
        drawAwning(sx + 12, 420, 408, '#b45309', '#fef3c7');
        drawWorkerHouse(sx + 30, D06_T2_Y, 360, 150, '#6e3b28', '#4a3022', 1);
        drawWorkerHouse(sx + 96, D06_T3_Y, 228, 114, '#3b6b6e', '#783c24', 0);
        drawWaterTank(sx + 348, D06_T3_Y);
      }

      // LARGO DOS EVENTOS · PALCO DO SAMBA & BAILE DA BAIXA
      if (visible(7400, 780)) {
        const sx = 7400;
        pRect(sx + 12, 378, 756, 174, '#1c1729');
        drawSignPlate(sx + 168, 387, 444, 27, '#f59e0b', 'LARGO DOS EVENTOS · PALCO DO SAMBA & BAILE', '#fef3c7');
        // Colorful festa junina / samba paper pennants
        const flags = ['#ef4444', '#f59e0b', '#4ade80', '#38bdf8', '#a855f7'];
        for (let i = 0; i < 24; i++) {
          pRect(sx + 36 + i * 30, 423 + (i % 2) * 4, 15, 12, flags[i % flags.length]);
        }
        // Wooden stage & stacked sound-system speakers ("Paredão")!
        pRect(sx + 180, GROUND_Y - 36, 420, 36, '#593622');
        pRect(sx + 186, GROUND_Y - 42, 408, 6, '#92400e');
        const beat = Math.floor(elapsed * 6) % 2 === 0;
        for (const spx of [sx + 198, sx + 528]) {
          pRect(spx, GROUND_Y - 120, 54, 84, '#111827');
          pRect(spx + 9, GROUND_Y - 111, 36, 30, beat ? '#374151' : '#1f2937');
          pRect(spx + 9, GROUND_Y - 72, 36, 30, beat ? '#4b5563' : '#1f2937');
          pRect(spx + 18, GROUND_Y - 102, 18, 12, beat ? '#f59e0b' : '#92400e');
        }
        // Disco/party stage spotlights pulsing
        drawLightCone(sx + 300, 426, GROUND_Y - 36, 84, beat ? 'rgba(236, 72, 153, 0.12)' : 'rgba(56, 189, 248, 0.12)');
        drawLightCone(sx + 480, 426, GROUND_Y - 36, 84, beat ? 'rgba(250, 204, 21, 0.12)' : 'rgba(74, 222, 128, 0.12)');
      }

      // CINE PAREDÃO SUBTERRÂNEO (Projeção na parede de concreto da caverna!)
      if (visible(8260, 680)) {
        const sx = 8260;
        pRect(sx + 12, 378, 656, 174, '#12131f');
        drawSignPlate(sx + 144, 387, 392, 24, '#38bdf8', 'CINE PAREDÃO SUBTERRÂNEO · ENTRADA FRANCA', '#e0f2fe');
        // Big whitewashed concrete projection screen with flickering vintage film!
        const flicker = Math.floor(elapsed * 8) % 3;
        pRect(sx + 280, 420, 320, 108, '#1e293b');
        pRect(sx + 286, 426, 308, 96, flicker === 0 ? '#cbd5e1' : flicker === 1 ? '#e2e8f0' : '#bae6fd');
        // Film silhouette shapes moving on screen
        const fx = sx + 320 + Math.round(Math.sin(elapsed * 1.4) * 40);
        pRect(fx, 468, 42, 48, '#334155');
        pRect(fx + 90, 456, 54, 60, '#1e293b');
        // Old film projector on a wooden stand casting a volumetric beam!
        pRect(sx + 66, GROUND_Y - 48, 42, 48, '#4a3022');
        pRect(sx + 72, GROUND_Y - 69, 36, 21, '#334155');
        pRect(sx + 108, GROUND_Y - 63, 9, 9, '#fef08a');
        ctx.fillStyle = 'rgba(224, 242, 254, 0.11)';
        ctx.beginPath();
        ctx.moveTo(sx + 117, GROUND_Y - 60);
        ctx.lineTo(sx + 286, 426);
        ctx.lineTo(sx + 286, 522);
        ctx.closePath();
        ctx.fill();
        // Audience sitting on crates
        for (let i = 0; i < 5; i++) {
          pRect(sx + 150 + i * 42, GROUND_Y - 21, 24, 21, '#593a28');
          pRect(sx + 155 + i * 42, GROUND_Y - 39, 14, 18, '#0f172a');
        }
      }

      // BECO DOS ESPETINHOS, PASTEL & CALDO DE CANA
      if (visible(9020, 640)) {
        const sx = 9020;
        drawSignPlate(sx + 120, 396, 400, 24, '#f97316', 'BECO DOS ESPETINHOS, PASTEL & CALDO DE CANA', '#ffedd5');
        for (let st = 0; st < 3; st++) {
          const bx = sx + 24 + st * 204;
          drawAwning(bx, 444, 174, st === 1 ? '#dc2626' : '#d97706', '#fef3c7');
          pRect(bx + 9, 462, 156, 90, '#2b2022');
          pRect(bx + 15, 504, 144, 48, '#6b3b22');
          // Glowing charcoal grill & rising smoke!
          pRect(bx + 24, 495, 42, 9, '#f97316');
          const smk = (elapsed * 26 + st * 14) % 45;
          pRect(bx + 36, 480 - smk, 18, 12, 'rgba(226, 232, 240, 0.28)');
        }
        drawWorkerHouse(sx + 36, D06_T2_Y, 264, 150, '#78412b', '#4f3524', 0);
        drawWorkerHouse(sx + 324, D06_T2_Y, 276, 156, '#386369', '#783c24', 2);
        drawWorkerHouse(sx + 180, D06_T3_Y, 240, 114, '#8c6830', '#4f3524', 1);
      }

      // CORTIÇOS ESPERANÇA & HORTAS DE LAJE (3F)
      if (visible(9740, 680)) {
        const sx = 9740;
        drawWorkerHouse(sx, GROUND_Y, 312, 180, '#693927', '#4a3022', 2);
        drawWorkerHouse(sx + 324, GROUND_Y, 324, 180, '#386369', '#783c24', 0);
        drawSignPlate(sx + 120, 390, 412, 24, '#4ade80', 'CORTIÇOS VILA ESPERANÇA & HORTAS (3F)', '#dcfce7');
        drawWorkerHouse(sx + 18, D06_T2_Y, 294, 156, '#b58838', '#523426', 1);
        drawWorkerHouse(sx + 324, D06_T2_Y, 294, 150, '#6e3b28', '#3b6b6e', 2);
        // Rooftop community garden beds on L3!
        drawWorkerHouse(sx + 60, D06_T3_Y, 210, 108, '#4a4352', '#783c24', 0);
        for (let g = 0; g < 3; g++) {
          const gx = sx + 300 + g * 108;
          pRect(gx, D06_T3_Y - 21, 90, 21, '#593a28');
          pRect(gx + 6, D06_T3_Y - 33, 78, 12, '#22c55e');
        }
        drawWaterTank(sx + 600, D06_T3_Y);
      }

      // FEIRA DO ROLO & LEILÃO POPULAR DE PEÇAS
      if (visible(10480, 720)) {
        const sx = 10480;
        drawSignPlate(sx + 150, 396, 420, 24, '#eab308', 'FEIRA DO ROLO & LEILÃO POPULAR DE PEÇAS', '#fef9c3');
        // Improvised auction podium + piles of electronics/parts
        pRect(sx + 258, GROUND_Y - 42, 198, 42, '#4a3022');
        pRect(sx + 264, GROUND_Y - 48, 186, 6, '#b45309');
        drawCrate(sx + 78, GROUND_Y, 54, 48);
        drawCrate(sx + 144, GROUND_Y, 48, 39);
        drawOilDrum(sx + 504, GROUND_Y, '#b45309', '#f59e0b');
        drawCrate(sx + 552, GROUND_Y, 60, 48);
        drawWorkerHouse(sx + 60, D06_T2_Y, 276, 150, '#544a5c', '#783c24', 1);
        drawWorkerHouse(sx + 360, D06_T2_Y, 288, 156, '#78412b', '#4f3524', 0);
      }

      // =========================================================================
      // SETOR LESTE (11.280 – 15.200px): Brechó, Escolinha, Posto de Saúde, Pedra Branca, Bar Fim da Linha, Elevador
      // =========================================================================
      if (visible(11280, 540)) {
        const sx = 11280;
        drawWorkerHouse(sx, GROUND_Y, 510, 180, '#5c3d4f', '#855872', 0);
        drawSignPlate(sx + 72, 390, 366, 24, '#c084fc', 'BRECHÓ & PEÇAS ACHADOS DO SUBSOLO', '#f3e8ff');
        drawAwning(sx + 12, 420, 486, '#6b21a8', '#e8d5b5');
        drawWorkerHouse(sx + 36, D06_T2_Y, 222, 150, '#386369', '#783c24', 2);
        drawWorkerHouse(sx + 270, D06_T2_Y, 210, 156, '#9c7233', '#593622', 1);
        drawWorkerHouse(sx + 132, D06_T3_Y, 228, 114, '#6e3b28', '#4a3022', 0);
      }

      // ESCOLINHA COMUNITÁRIA & BIBLIOTECA POPULAR
      if (visible(11880, 580)) {
        const sx = 11880;
        drawMasonryShell(sx, 222, 564, GROUND_Y - 222, '#92400e', '#b45309', '#78350f');
        drawWindowRow(sx + 30, 258, 6, 84, 60, 42, 0);
        drawSignPlate(sx + 84, 384, 396, 24, '#4ade80', 'ESCOLINHA COMUNITÁRIA & BIBLIOTECA D06', '#dcfce7');
        pRect(sx + 228, 456, 108, 96, '#141013');
        pRect(sx + 234, 462, 96, 90, '#78350f');
        pRect(sx + 246, 474, 72, 30, '#fef3c7');
        drawWorkerHouse(sx + 120, D06_T3_Y, 252, 108, '#3b6b6e', '#783c24', 2);
        drawWaterTank(sx + 408, D06_T3_Y);
      }

      // POSTO DE SAÚDE POPULAR D06
      if (visible(12540, 440)) {
        const sx = 12540;
        drawMasonryShell(sx, 222, 420, GROUND_Y - 222, '#cbd5e1', '#94a3b8', '#475569');
        drawWindowRow(sx + 30, 258, 5, 72, 54, 42, 1);
        drawSignPlate(sx + 66, 384, 288, 24, '#0ea5e9', 'POSTO DE SAÚDE POPULAR D06', '#e0f2fe');
        pRect(sx + 192, 312, 36, 12, '#0ea5e9');
        pRect(sx + 204, 300, 12, 36, '#0ea5e9');
        pRect(sx + 162, 456, 96, 96, '#141013');
        pRect(sx + 168, 462, 84, 90, '#e0f2fe');
      }

      // CORTIÇOS PEDRA BRANCA · BLOCO LESTE (3F)
      if (visible(13060, 780)) {
        const sx = 13060;
        drawWorkerHouse(sx, GROUND_Y, 246, 180, '#6e3b28', '#8c4c35', 1);
        drawWorkerHouse(sx + 252, GROUND_Y, 252, 180, '#386369', '#783c24', 0);
        drawWorkerHouse(sx + 510, GROUND_Y, 246, 180, '#78412b', '#4f3524', 2);
        drawSignPlate(sx + 180, 390, 396, 24, '#E29A3C', 'CORTIÇOS PEDRA BRANCA · BLOCO LESTE (3F)', '#fde68a');
        drawWorkerHouse(sx + 18, D06_T2_Y, 240, 156, '#b58838', '#523426', 0);
        drawWorkerHouse(sx + 270, D06_T2_Y, 240, 150, '#544a5c', '#783c24', 1);
        drawWorkerHouse(sx + 522, D06_T2_Y, 222, 156, '#3b6b6e', '#783c24', 2);
        drawWorkerHouse(sx + 120, D06_T3_Y, 228, 114, '#6e3b28', '#4a3022', 1);
        drawWorkerHouse(sx + 372, D06_T3_Y, 216, 114, '#8c6830', '#4f3524', 0);
        drawWaterTank(sx + 618, D06_T3_Y);
        drawWaterTank(sx + 684, D06_T3_Y);
      }

      // BAR DO FIM DA LINHA & PONTO OPERÁRIO
      if (visible(13900, 560)) {
        const sx = 13900;
        drawWorkerHouse(sx, GROUND_Y, 528, 180, '#593426', '#854d38', 0);
        drawSignPlate(sx + 96, 390, 336, 24, '#E29A3C', 'BAR DO FIM DA LINHA & PONTO OPERÁRIO', '#fde68a');
        drawAwning(sx + 12, 420, 504, '#991b1b', '#e8d5b5');
        drawWorkerHouse(sx + 48, D06_T2_Y, 222, 150, '#386369', '#783c24', 1);
        drawWorkerHouse(sx + 288, D06_T2_Y, 210, 156, '#78412b', '#4f3524', 2);
        drawWorkerHouse(sx + 150, D06_T3_Y, 222, 108, '#4a4352', '#783c24', 0);
      }

      // ELEVADOR OPERÁRIO D06 (14.760..15.100)
      if (visible(14760, 340)) {
        const sx = 14760;
        drawMasonryShell(sx, 0, 340, GROUND_Y, '#2b303a', '#4b5563', '#1f232b');
        pRect(sx + 116, 0, 108, 336, '#141013');
        pRect(sx + 122, 0, 96, 330, '#1a1f29');
        pRect(sx + 152, 0, 6, 330, '#64748b');
        pRect(sx + 182, 0, 6, 330, '#64748b');
        drawSignPlate(sx + 30, 354, 280, 27, '#E29A3C', 'ELEVADOR OPERÁRIO D06', '#fde68a');
        pRect(sx + 104, 426, 132, 126, '#1a202c');
        for (let gx = sx + 119; gx < sx + 224; gx += 12) pRect(gx, 426, 3, 126, '#64748b');
      }

      // Swaying colorful laundry lines strung across alley gaps & bridges (viewport-culled!)
      const sway = Math.round(Math.sin(elapsed * 2.6) * 3);
      for (const [lx, ly, lw] of [
        [1470, 312, 180],
        [1670, 144, 260],
        [2740, 312, 180],
        [2960, 144, 300],
        [3940, 312, 160],
        [4460, 144, 260],
        [5260, 312, 180],
        [6780, 312, 180],
        [7640, 144, 280],
        [9660, 312, 180],
        [10840, 144, 300],
        [12660, 312, 180],
      ]) {
        if (!visible(lx, lw)) continue;
        pRect(lx, ly, lw, 3, '#141013');
        const cols = ['#ef4444', '#f8fafc', '#38bdf8', '#f59e0b', '#4ade80'];
        for (let i = 0; i < Math.floor(lw / 30); i++) {
          pRect(lx + 12 + i * 28 + sway, ly + 3, 14, 18, cols[i % cols.length]);
        }
      }

      // Cobblestone alley floor + warm lamps (viewport-culled!)
      pRect(camX - 30, GROUND_Y, cw + 60, ch - GROUND_Y, '#2e2b36');
      pRect(camX - 30, GROUND_Y, cw + 60, 6, '#585163');
      const lampStart = Math.max(360, Math.floor((camX - 520) / 520) * 520);
      const lampEnd = Math.min(D06_W - 200, camX + cw + 520);
      for (let lx = lampStart; lx < lampEnd; lx += 520) {
        drawLightCone(lx, 120, GROUND_Y, 84, 'rgba(253, 230, 138, 0.05)');
      }

      // Navigable 2nd & 3rd Tier Wooden/Iron Catwalks, Bridges, Stairs & Ladders (viewport-culled!)
      for (const p of D06_PLATFORMS) {
        if (p.tier >= 2 && visible(p.x1, p.x2 - p.x1)) drawSteelCatwalk(p.x1, p.x2, p.y);
      }
      for (const s of D06_STAIRS) {
        if (visible(Math.min(s.x1, s.x2), Math.abs(s.x2 - s.x1) + 40)) drawPixelStair(s);
      }
      for (const l of D06_LADDERS) {
        if (visible(l.x - 24, 48)) drawPixelLadder(l);
      }

      ctx.restore();
    };

    const drawD07Usina = (cw: number, ch: number, camX: number) => {
      const visible = (x: number, w: number) => x + w >= camX - 180 && x <= camX + cw + 180;

      // 1. Deep Obsidian Basalt Cavern + Giant Cooling Conduits (Parallax 0.16x)
      pRect(0, 0, cw, ch, '#080b12');
      const colStep = 360;
      const colOff = -((camX * 0.16) % colStep);
      for (let cx = colOff - colStep; cx < cw + colStep; cx += colStep) {
        const bx = snap(cx, 3);
        pRect(bx, 0, 54, GROUND_Y, '#101624');
        pRect(bx + 54, 0, 6, GROUND_Y, '#1e293b');
        // Vertical glowing cyan coolant conduit running down each colossal pillar
        pRect(bx + 21, 0, 12, GROUND_Y, '#0e7490');
        pRect(bx + 24, 0, 6, GROUND_Y, '#22d3ee');
      }
      // Horizontal high-pressure ceiling manifolds
      pRect(0, 24, cw, 24, '#0f172a');
      pRect(0, 30, cw, 12, '#334155');
      pRect(0, 33, cw, 4, '#22d3ee');

      ctx.save();
      ctx.translate(-camX, 0);

      // --- 1. ELEVADOR PROFUNDO D07 (-380m) (x: 96..416) ---
      if (visible(96, 320)) {
        const sx = 96;
        drawMasonryShell(sx, 0, 320, GROUND_Y, '#1e2633', '#334155', '#0f172a');
        pRect(sx + 106, 0, 108, 342, '#090d14');
        pRect(sx + 112, 0, 96, 336, '#131a26');
        pRect(sx + 142, 0, 6, 336, '#64748b');
        pRect(sx + 172, 0, 6, 336, '#64748b');
        const beacon = Math.floor(elapsed * 3) % 2 === 0;
        pRect(sx + 24, 348, 12, 12, beacon ? '#f59e0b' : '#78350f');
        pRect(sx + 284, 348, 12, 12, beacon ? '#f59e0b' : '#78350f');
        drawSignPlate(sx + 42, 348, 236, 27, '#22d3ee', 'ELEVADOR PROFUNDO D07 (-380m)', '#cffafe');
        pRect(sx + 94, 426, 132, 126, '#0f172a');
        for (let gx = sx + 109; gx < sx + 214; gx += 12) pRect(gx, 426, 3, 126, '#475569');
      }

      // --- 2. ESTAÇÃO DE BOMBAS & FILTROS D'ÁGUA (x: 500..1080) ---
      if (visible(500, 580)) {
        const sx = 500;
        drawMasonryShell(sx, 96, 580, GROUND_Y - 96, '#182433', '#2d435c', '#101824');
        drawSignPlate(sx + 116, 384, 348, 24, '#38bdf8', 'ESTAÇÃO DE BOMBAS & FILTROS D’ÁGUA', '#e0f2fe');
        // 3 Animated reciprocating hydraulic water pumps + cyan glass level columns!
        for (let i = 0; i < 3; i++) {
          const px = sx + 48 + i * 176;
          const stroke = Math.round(Math.sin(elapsed * 3.5 + i * 1.6) * 21);
          pRect(px, 150, 126, 222, '#0f172a');
          pRect(px + 6, 156, 114, 210, '#1e3a5f');
          // Water level inside glass cylinder
          pRect(px + 18, 210 + stroke, 90, 150 - stroke, '#06b6d4');
          pRect(px + 18, 210 + stroke, 90, 9, '#a5f3fc');
          // Heavy steel piston rod
          pRect(px + 54, 156, 18, 60 + stroke, '#94a3b8');
          // Lower pressurized manifold
          pRect(px + 12, 432, 102, 120, '#273647');
          pRect(px + 24, 456, 78, 24, '#0284c7');
        }
      }

      // --- 3. GRANDE CISTERNA & RESERVATÓRIO AQUÍFERO (x: 1180..1820) ---
      if (visible(1180, 640)) {
        const sx = 1180;
        drawMasonryShell(sx, 72, 640, GROUND_Y - 72, '#13222e', '#1f384a', '#0c161f');
        drawSignPlate(sx + 124, 384, 392, 24, '#22d3ee', 'GRANDE CISTERNA & RESERVATÓRIO AQUÍFERO', '#cffafe');
        // Colossal reinforced glass window revealing glowing turquoise subterranean aquifer!
        pRect(sx + 30, 114, 580, 252, '#091118');
        pRect(sx + 36, 150, 568, 210, '#0891b2');
        pRect(sx + 36, 228, 568, 132, '#0e7490');
        // Animated water surface waves & rising bubbles
        const wave = Math.round(Math.sin(elapsed * 2.2) * 6);
        for (let wx = sx + 42; wx < sx + 590; wx += 48) {
          pRect(wx, 147 + ((wx % 96 === 0 ? wave : -wave)), 36, 9, '#67e8f9');
        }
        for (let b = 0; b < 8; b++) {
          const by = 348 - ((elapsed * 32 + b * 41) % 186);
          pRect(sx + 72 + b * 68, snap(by, 3), 9, 9, 'rgba(165, 243, 252, 0.55)');
        }
        // Vertical steel reinforcement ribs over the glass
        for (let rx = sx + 144; rx < sx + 580; rx += 114) {
          pRect(rx, 114, 15, 252, '#1e293b');
        }
        // Lower intake gates
        for (let gx = sx + 60; gx < sx + 540; gx += 168) {
          pRect(gx, 432, 120, 120, '#0f172a');
          pRect(gx + 12, 444, 96, 96, '#0891b2');
          for (let bar = gx + 24; bar < gx + 104; bar += 18) pRect(bar, 444, 6, 96, '#334155');
        }
      }

      // --- 4. GALERIA DAS TURBINAS HIDRELÉTRICAS (x: 1920..2560) ---
      if (visible(1920, 640)) {
        const sx = 1920;
        drawMasonryShell(sx, 78, 640, GROUND_Y - 78, '#1a202c', '#334155', '#111827');
        drawSignPlate(sx + 136, 384, 368, 24, '#38bdf8', 'GALERIA DAS TURBINAS HIDRELÉTRICAS', '#e0f2fe');
        // 3 Giant spinning copper/steel hydroelectric turbine rotors!
        for (let i = 0; i < 3; i++) {
          const cx = sx + 114 + i * 206;
          const cy = 240;
          pRect(cx - 72, cy - 72, 144, 144, '#0f172a');
          pRect(cx - 66, cy - 66, 132, 132, '#1e293b');
          // Spinning blades
          const ang = elapsed * 4.6 + i * 1.1;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(-54, -9, 108, 18);
          ctx.fillRect(-9, -54, 18, 108);
          ctx.fillStyle = '#22d3ee';
          ctx.fillRect(-18, -18, 36, 36);
          ctx.restore();
          // Lower generator housing + crackling cyan arc
          pRect(cx - 54, 426, 108, 126, '#273242');
          pRect(cx - 36, 444, 72, 30, '#0284c7');
          if (Math.floor(elapsed * 9 + i * 3) % 4 === 0) {
            pRect(cx - 42, 438, 84, 6, '#e0f2fe');
          }
        }
      }

      // --- 5. CENTRAL DE CONTROLE & TELEMETRIA DA USINA (x: 2660..3240) ---
      if (visible(2660, 580)) {
        const sx = 2660;
        drawMasonryShell(sx, 114, 580, GROUND_Y - 114, '#1e2532', '#3b475c', '#131822');
        drawSignPlate(sx + 112, 384, 356, 24, '#10b981', 'CENTRAL DE CONTROLE & TELEMETRIA D07', '#d1fae5');
        // Panoramic control room glass wall with glowing telemetry monitors!
        pRect(sx + 36, 150, 508, 192, '#090d14');
        pRect(sx + 42, 156, 496, 180, '#0f292e');
        for (let m = 0; m < 6; m++) {
          const mx = sx + 60 + m * 78;
          pRect(mx, 180, 60, 42, '#022c22');
          pRect(mx + 6, 186, 48, 30, m % 2 === 0 ? '#10b981' : '#22d3ee');
          const blink = Math.floor(elapsed * 4 + m) % 2 === 0;
          pRect(mx + 12, 240, 12, 9, blink ? '#4ade80' : '#14532d');
          pRect(mx + 30, 240, 12, 9, blink ? '#f59e0b' : '#78350f');
        }
        // Main entrance airlock door
        pRect(sx + 228, 438, 124, 114, '#0f172a');
        pRect(sx + 234, 444, 112, 108, '#334155');
        pRect(sx + 252, 462, 76, 36, '#10b981');
      }

      // --- 6. NÚCLEO GEOTÉRMICO "CORAÇÃO DE NOVA LIBERDADE" (x: 3340..4040) ---
      if (visible(3340, 700)) {
        const sx = 3340;
        // Volcanic chamber backdrop with deep magma glow from below!
        pRect(sx, 36, 700, GROUND_Y - 36, '#1a0f10');
        drawLightCone(sx + 350, 60, GROUND_Y, 260, 'rgba(249, 115, 22, 0.14)');
        // Glowing magma fissure beneath the steel floor grates
        pRect(sx + 48, GROUND_Y - 12, 604, 12, '#ea580c');
        pRect(sx + 96, GROUND_Y - 9, 508, 6, '#fde047');

        // Colossal armored Geothermal Reactor Column!
        const rx = sx + 220;
        pRect(rx, 48, 260, GROUND_Y - 60, '#1c1917');
        pRect(rx + 18, 60, 224, GROUND_Y - 72, '#292524');
        // Pulsing geothermal plasma core window & cooling rings
        const pulse = Math.sin(elapsed * 4) * 0.5 + 0.5;
        pRect(rx + 54, 96, 152, 342, '#431407');
        pRect(rx + 72, 108, 116, 318, pulse > 0.5 ? '#f97316' : '#ea580c');
        pRect(rx + 96, 120, 68, 294, '#fde047');
        // Heavy horizontal containment rings
        for (let ry = 132; ry <= 390; ry += 60) {
          pRect(rx + 24, ry, 212, 18, '#44403c');
          pRect(rx + 36, ry + 6, 188, 6, '#22d3ee');
        }
        // Rising geothermal heat embers
        for (let e = 0; e < 10; e++) {
          const ey = GROUND_Y - 24 - ((elapsed * 56 + e * 47) % 420);
          pRect(sx + 96 + ((e * 67) % 520), snap(ey, 3), 6, 6, e % 2 === 0 ? '#fde047' : '#f97316');
        }
        drawSignPlate(sx + 136, 384, 428, 27, '#f97316', 'NÚCLEO GEOTÉRMICO · CORAÇÃO DE NOVA LIBERDADE', '#ffedd5');
      }

      // --- 7. SUBESTAÇÃO DE ALTA TENSÃO & TRANSFORMADORES (x: 4140..4660) ---
      if (visible(4140, 520)) {
        const sx = 4140;
        drawMasonryShell(sx, 126, 520, GROUND_Y - 126, '#1a222d', '#334155', '#0f172a');
        drawSignPlate(sx + 84, 384, 352, 24, '#eab308', 'SUBESTAÇÃO DE ALTA TENSÃO · 138kV', '#fef9c3');
        for (let t = 0; t < 3; t++) {
          const tx = sx + 54 + t * 156;
          pRect(tx, 210, 96, 156, '#334155');
          pRect(tx + 12, 162, 18, 48, '#64748b');
          pRect(tx + 66, 162, 18, 48, '#64748b');
          // Ceramic insulator discs + occasional electric arc!
          pRect(tx + 6, 174, 30, 6, '#cbd5e1');
          pRect(tx + 60, 174, 30, 6, '#cbd5e1');
          if (Math.floor(elapsed * 11 + t * 2) % 5 === 0) {
            pRect(tx + 24, 168, 48, 4, '#38bdf8');
          }
          pRect(tx + 6, 438, 84, 114, '#1e293b');
          pRect(tx + 18, 456, 60, 18, '#eab308');
        }
      }

      // --- 8. PORTÃO SELADO · TÚNEIS INEXPLORADOS (SETOR ZERO) (x: 4760..5300) ---
      if (visible(4760, 540)) {
        const sx = 4760;
        // Raw volcanic cavern end-wall
        pRect(sx, 0, 540, GROUND_Y, '#141118');
        pRect(sx + 24, 96, 492, GROUND_Y - 96, '#1f1b24');
        // Massive circular/octagonal blast vault door
        pRect(sx + 108, 222, 324, 330, '#090b10');
        pRect(sx + 120, 234, 300, 318, '#334155');
        pRect(sx + 138, 252, 264, 282, '#1e293b');
        // Hazard yellow/black stripes framing the sealed vault
        for (let hx = sx + 120; hx < sx + 408; hx += 24) {
          pRect(hx, 234, 12, 12, '#eab308');
          pRect(hx, 534, 12, 12, '#eab308');
        }
        // Heavy locking wheel & pulsing red lock light
        pRect(sx + 240, 396, 60, 60, '#475569');
        pRect(sx + 258, 414, 24, 24, '#0f172a');
        const redLock = Math.floor(elapsed * 2) % 2 === 0;
        pRect(sx + 264, 288, 12, 12, redLock ? '#ef4444' : '#7f1d1d');
        drawSignPlate(sx + 76, 174, 388, 27, '#ef4444', 'PORTÃO SELADO · SETOR ZERO (RESTRITO)', '#fecaca');
      }

      // Industrial grated floor with subtle cyan/amber underglow
      pRect(camX - 30, GROUND_Y, cw + 60, ch - GROUND_Y, '#121824');
      pRect(camX - 30, GROUND_Y, cw + 60, 6, '#334155');
      const lightStart = Math.max(360, Math.floor((camX - 520) / 520) * 520);
      const lightEnd = Math.min(D07_W - 200, camX + cw + 520);
      for (let lx = lightStart; lx < lightEnd; lx += 520) {
        drawLightCone(lx, 96, GROUND_Y, 84, lx > 3200 && lx < 4100 ? 'rgba(249, 115, 22, 0.08)' : 'rgba(34, 211, 238, 0.05)');
      }

      // Navigable 2nd & 3rd Tier Steel Catwalks, Bridges, Stairs & Ladders
      for (const p of D07_PLATFORMS) {
        if (p.tier >= 2 && visible(p.x1, p.x2 - p.x1)) drawSteelCatwalk(p.x1, p.x2, p.y);
      }
      for (const s of D07_STAIRS) {
        if (visible(Math.min(s.x1, s.x2), Math.abs(s.x2 - s.x1) + 40)) drawPixelStair(s);
      }
      for (const l of D07_LADDERS) {
        if (visible(l.x - 24, 48)) drawPixelLadder(l);
      }

      ctx.restore();
    };

    const draw = (cw: number, ch: number) => {
      ctx.imageSmoothingEnabled = false;

      if (transitRef.current !== 'none') {
        drawTransitCutscene(cw, ch);
        return;
      }

      const camX = Math.round(camXRef.current);
      if (zoneRef.current === 'part1_urbano') drawPart1(cw, ch, camX);
      else if (zoneRef.current === 'part2_mineracao') drawPart2(cw, ch, camX);
      else if (zoneRef.current === 'd07_usina') drawD07Usina(cw, ch, camX);
      else drawD06Vielas(cw, ch, camX);

      const layout = getActiveLayout();
      const pl = playerRef.current;

      ctx.save();
      ctx.translate(-camX, 0);

      // Floating Dust Motes
      for (const m of dustMotes) {
        if (m.x < camX - 20 || m.x > camX + cw + 20) continue;
        pRect(m.x, m.y + Math.sin(elapsed * 1.6 + m.phase) * 8, 3, 3, 'rgba(254, 243, 199, 0.16)');
      }

      // Optional Navigation Overlay
      if (showOverlayRef.current) {
        ctx.lineWidth = 3;
        for (const p of layout.platforms) {
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
          ctx.beginPath();
          ctx.moveTo(p.x1, p.y);
          ctx.lineTo(p.x2, p.y);
          ctx.stroke();
        }
        for (const s of layout.stairs) {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.92)';
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        for (const l of layout.ladders) {
          ctx.strokeStyle = 'rgba(80, 200, 194, 0.92)';
          ctx.beginPath();
          ctx.moveTo(l.x - 8, l.yTop);
          ctx.lineTo(l.x - 8, l.yBottom);
          ctx.moveTo(l.x + 8, l.yTop);
          ctx.lineTo(l.x + 8, l.yBottom);
          ctx.stroke();
        }
      }

      // Patrolling NPCs
      for (const npc of npcsRef.current) {
        if (npc.zone !== zoneRef.current || npc.x < camX - 80 || npc.x > camX + cw + 80) continue;
        const prof = LIBRARY_CHARACTERS[npc.profileIdx]?.profile ?? playerProfile;
        if (prof) {
          drawUnifiedCharacter(ctx, prof, {
            x: npc.x,
            footY: npc.y,
            scale: CHAR_SCALE,
            pose: npc.pauseTimer > 0 ? 'side_idle' : 'side_walk',
            facing: npc.dir,
            frameIndex: Math.floor(npc.walkPhase),
            shadow: true,
          });
        }
        if (Math.abs(npc.x - pl.x) < 68 && Math.abs(npc.y - pl.y) < 34) {
          const label = `[E] ${npc.name.toUpperCase()}`;
          const bw = Math.max(96, label.length * 6.8 + 14);
          pRect(npc.x - bw / 2, npc.y - 104, bw, 18, 'rgba(15, 23, 42, 0.94)');
          pRect(npc.x - bw / 2, npc.y - 104, bw, 3, '#50C8C2');
          ctx.fillStyle = '#FEF3C7';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, npc.x, npc.y - 91);
        }
      }

      // Train Boarding Pill
      if (zoneRef.current === 'part1_urbano' && pl.x >= 5020 && pl.x <= 5640 && Math.abs(pl.y - GROUND_Y) < 30) {
        drawSignPlate(pl.x - 140, pl.y - 122, 280, 24, '#E29A3C', '[E] PEGAR TREM DE MINERAÇÃO ➔ PARTE 2', '#FEF3C7');
      } else if (zoneRef.current === 'part2_mineracao' && pl.x >= 120 && pl.x <= 720 && Math.abs(pl.y - GROUND_Y) < 30) {
        drawSignPlate(pl.x - 130, pl.y - 122, 260, 24, '#E29A3C', '[E] VOLTAR DE TREM ➔ PARTE 1', '#FEF3C7');
      }

      // Protagonist
      if (playerProfile) {
        drawUnifiedCharacter(ctx, playerProfile, {
          x: pl.x,
          footY: pl.y,
          scale: CHAR_SCALE,
          pose: pl.pose,
          facing: pl.facing,
          frameIndex: Math.floor(pl.walkPhase),
          shadow: pl.navMode !== 'ladder',
        });
      }

      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const parent = canvas.parentElement;
      const cw = parent ? parent.clientWidth : 960;
      const ch = VIEW_H;
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      update(dt, cw);
      draw(cw, ch);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [playerProfile]);

  const activeLandmarks =
    zone === 'part1_urbano'
      ? PART1_LANDMARKS
      : zone === 'part2_mineracao'
        ? PART2_LANDMARKS
        : zone === 'd07_usina'
          ? D07_LANDMARKS
          : D06_LANDMARKS;
  const maxTierCount = zone === 'd06_vielas' || zone === 'd07_usina' ? 3 : 2;

  return (
    <section className="lib-section">
      <div className="lib-section-head">
        <div>
          <span className="lib-kicker">
            Estúdio ·{' '}
            {zone === 'part1_urbano'
              ? 'Distrito 05 · Parte 1 (5.800px · 2 Andares)'
              : zone === 'part2_mineracao'
                ? 'Distrito 05 · Parte 2 (4.200px · 2 Andares)'
                : zone === 'd07_usina'
                  ? 'Distrito 07 · Usina Profunda (-380m · 5.400px · 3 Andares)'
                  : 'Distrito 06 · As Grandes Vielas (15.200px · 3 Andares · Maior Distrito)'}
          </span>
          <h2>
            {zone === 'part1_urbano'
              ? 'D05 Parte 1 · Setor Urbano, Indústria, Sucatas & Trem de Mineração'
              : zone === 'part2_mineracao'
                ? 'D05 Parte 2 · Forjas, Espelhos Solares, Dutos Gigantes & Tuneladora'
                : zone === 'd07_usina'
                  ? 'D07 · Infraestrutura Profunda, Cisternas, Turbinas & Núcleo Geotérmico'
                  : 'D06 · Bairros Operários, Vielas Verticais & Mercado Paralelo (3 Camadas)'}
          </h2>
          <p>
            {zone === 'd06_vielas' ? (
              <>
                Explore as <strong>3 camadas verticais</strong> de Nova Liberdade: oficinas, comércios, Arena Popular e
                eventos no térreo, pontes e cortiços no <strong>2º andar</strong> e lajes/hortas no{' '}
                <strong>3º andar</strong>!
              </>
            ) : zone === 'd07_usina' ? (
              <>
                O ponto mais fundo da cidade (<strong>-380m</strong>): atravesse os <strong>3 níveis industriais</strong>{' '}
                entre Bombas d&apos;Água, Grande Cisterna, Turbinas Hidrelétricas,{' '}
                <strong>Núcleo Geotérmico</strong> e o misterioso <strong>Portão do Setor Zero</strong>!
              </>
            ) : (
              <>
                Vá até a <strong>Estação de Trem de Mineração</strong> (no fim da Parte 1) e aperte <code>[E]</code>{' '}
                para viajar nos trilhos até as{' '}
                <strong>Forjas, Espelhos, Dutos de Ventilação e Escavadeira Gigante</strong>!
              </>
            )}
          </p>
        </div>

        <div className="lib-controls-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button
            type="button"
            className={`lib-btn ${zone === 'part1_urbano' ? 'is-primary' : ''}`}
            onClick={() => teleportTo('part1_urbano', 5180, GROUND_Y)}
          >
            <TrainFront size={13} />
            <span>D05 · Parte 1</span>
          </button>
          <button
            type="button"
            className={`lib-btn ${zone === 'part2_mineracao' ? 'is-primary' : ''}`}
            onClick={() => teleportTo('part2_mineracao', 420, GROUND_Y)}
          >
            <TrainFront size={13} />
            <span>D05 · Parte 2 (Mina)</span>
          </button>
          <button
            type="button"
            className={`lib-btn ${zone === 'd06_vielas' ? 'is-primary' : ''}`}
            onClick={() => teleportTo('d06_vielas', 680, GROUND_Y)}
          >
            <Layers size={13} />
            <span>D06 · Vielas (3 Camadas)</span>
          </button>
          <button
            type="button"
            className={`lib-btn ${zone === 'd07_usina' ? 'is-primary' : ''}`}
            onClick={() => teleportTo('d07_usina', 320, GROUND_Y)}
          >
            <Layers size={13} />
            <span>D07 · Usina (-380m)</span>
          </button>
          {(zone === 'part1_urbano' || zone === 'part2_mineracao') && (
            <button
              type="button"
              className="lib-btn"
              onClick={() => startTrainTransit(zone === 'part1_urbano' ? 'to_part2' : 'to_part1')}
            >
              <TrainFront size={13} />
              <span>Viagem de Trem</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Sector Teleports + Live Status */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '10px 14px',
          background: 'rgba(20, 22, 34, 0.85)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 10,
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          {activeLandmarks.map((lm) => (
            <button
              key={lm.id}
              type="button"
              className="lib-btn"
              style={{ padding: '3px 8px', fontSize: 11 }}
              onClick={() => teleportTo(zone, lm.x + Math.min(260, lm.w / 2), GROUND_Y)}
            >
              <MapPin size={11} />
              <span>{lm.label}</span>
            </button>
          ))}
          <button
            type="button"
            className={`lib-btn ${showOverlay ? 'is-primary' : ''}`}
            style={{ padding: '3px 8px', fontSize: 11 }}
            onClick={() => setShowOverlay((v) => !v)}
          >
            <Eye size={12} />
            <span>Rotas</span>
          </button>
          <button
            type="button"
            className="lib-btn"
            style={{ padding: '3px 8px', fontSize: 11 }}
            onClick={() => teleportTo('part1_urbano', 240, GROUND_Y)}
          >
            <RefreshCw size={12} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 11,
            fontFamily: 'JetBrains Mono, monospace',
          }}
        >
          <span style={{ color: '#fde68a', fontWeight: 700 }}>{statusInfo.sector}</span>
          <span style={{ color: '#4ade80', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Layers size={12} /> Andar {statusInfo.tier}/{maxTierCount}
          </span>
          <span style={{ color: '#93c5fd', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ArrowUpDown size={12} /> {statusInfo.mode}
          </span>
          {statusInfo.hint && <span style={{ color: '#50C8C2' }}>{statusInfo.hint}</span>}
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: VIEW_H,
          borderRadius: 12,
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.12)',
          background: '#0e0f17',
        }}
      >
        <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />

        {activeSpeech && (
          <div
            style={{
              position: 'absolute',
              left: 16,
              right: 16,
              bottom: 48,
              maxWidth: 640,
              margin: '0 auto',
              padding: '12px 16px',
              background: 'rgba(12, 14, 22, 0.95)',
              border: '2px solid #50C8C2',
              borderRadius: 10,
              color: '#f8fafc',
              boxShadow: '0 12px 32px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <strong style={{ color: '#fde68a', fontSize: 13 }}>
                {activeSpeech.name}{' '}
                <span style={{ color: '#94a3b8', fontWeight: 400 }}>· {activeSpeech.role}</span>
              </strong>
              <button
                type="button"
                className="lib-btn"
                style={{ padding: '2px 8px', fontSize: 11 }}
                onClick={() => setActiveSpeech(null)}
              >
                Fechar
              </button>
            </div>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45 }}>{activeSpeech.line}</p>
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            left: 12,
            bottom: 12,
            padding: '6px 12px',
            background: 'rgba(10, 12, 20, 0.88)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 8,
            fontSize: 11,
            color: '#cbd5e1',
            fontFamily: 'JetBrains Mono, monospace',
            pointerEvents: 'none',
          }}
        >
          [A/D] Andar · [Shift] Correr · [W/S] Subir/Descer Escadas e Ladders · [E] Embarcar no Trem / Falar
        </div>
      </div>
    </section>
  );
};
