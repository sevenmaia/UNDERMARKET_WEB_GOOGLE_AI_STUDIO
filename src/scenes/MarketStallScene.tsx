import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid,
  Wrench,
  Settings,
  Utensils,
  Package,
  ShoppingCart,
  ArrowLeftRight,
  MessageSquare,
  X,
  Backpack,
  Archive,
  Check,
} from 'lucide-react';
import type {
  BulletinItem,
  GameState,
  InventoryItem,
  ItemCondition,
  ToolState,
} from '../data/types';
import { BACKPACK_CONFIG, DOCK_SUPPLIES, SCRAPYARD_LOTS, computeItemValue } from '../data/gameData';
import { CATALOG_SPRITE_DEFS, getItemSpriteUrl } from '../data/itemSprites';
import {
  playCoinChime,
  playErrorBuzz,
  playMenuHover,
  playMenuSelect,
  playRepairClink,
} from '../engine/sfx';

export type MarketLocationId =
  | 'ferro_velho'
  | 'oficina'
  | 'barracas_comida'
  | 'bar'
  | 'doca';

export type MarketCategoryTab = 'todos' | 'ferramentas' | 'pecas' | 'consumo' | 'diversos';

export interface MarketOffer {
  id: string;
  name: string;
  tab: Exclude<MarketCategoryTab, 'todos'>;
  cost: number;
  spriteUrl: string;
  summary: string;
  merchantPitch: string;
  kind: 'inventory_item' | 'bench_tool' | 'backpack_upgrade' | 'resource_pack' | 'consumable';
  // For inventory_item
  itemTemplate?: Omit<
    InventoryItem,
    | 'id'
    | 'inVitrine'
    | 'listedPrice'
    | 'inspectedLupa'
    | 'scanned'
    | 'cleaned'
    | 'repaired'
    | 'labeled'
    | 'wrapped'
  >;
  // For bench_tool
  toolKey?: keyof ToolState;
  // For backpack_upgrade
  targetBackpackTier?: 2 | 3;
  // For resource_pack
  partsGain?: number;
  suppliesGain?: number;
  // For consumable / resource_pack stamina bonus
  staminaGain?: number;
  hoursCost?: number;
}

interface MarketMerchantProfile {
  id: MarketLocationId;
  storeTitle: string;
  merchantName: string;
  merchantRole: string;
  boothImageUrl: string;
  portraitImageUrl: string;
  headerIcon: 'wrench' | 'food' | 'gear' | 'cargo';
  preferredBuyCategory: InventoryItem['category'];
  greeting: string;
  haggleReply: string;
  chatLines: string[];
  offers: MarketOffer[];
}

function makeInventoryOffer(
  id: string,
  catalogId: string,
  condition: ItemCondition,
  cost: number,
  baseValue: number,
  tab: Exclude<MarketCategoryTab, 'todos'>,
  origin: string,
  externalWear: string,
  internalFault: string | null,
  merchantPitch: string,
): MarketOffer {
  const def = CATALOG_SPRITE_DEFS[catalogId] || CATALOG_SPRITE_DEFS.TEC001;
  const spriteUrl = getItemSpriteUrl({ catalogId, condition, name: def.name, category: def.category }, def.category);
  const condLabel =
    condition === 'broken'
      ? 'Sucata'
      : condition === 'worn'
        ? 'Desgastado'
        : condition === 'good'
          ? 'Bom'
          : 'Íntegro';

  return {
    id,
    name: def.name,
    tab,
    cost,
    spriteUrl,
    summary: `Item p/ Mochila (${def.slot}) · Estado: ${condLabel} · Valor Base Cr$ ${baseValue}`,
    merchantPitch,
    kind: 'inventory_item',
    itemTemplate: {
      catalogId: def.catalogId,
      slot: def.slot,
      tierSprites: def.tierSprites,
      name: def.name,
      category: def.category,
      origin,
      condition,
      externalWear,
      internalFault,
      authentic: true,
      baseValue,
    },
  };
}

const MARKET_CATALOGS: Record<MarketLocationId, MarketMerchantProfile> = {
  // =========================================================================
  // 1. FERRO-VELHO DO ZECA (BOX 12 — Sucata, Lotes Recuperados & Componentes)
  // =========================================================================
  ferro_velho: {
    id: 'ferro_velho',
    storeTitle: 'Comércio do Zeca',
    merchantName: 'Zeca',
    merchantRole: 'Comerciante & Sucateiro',
    boothImageUrl: '/sprites/mercados/mercado_ferro_velho.jpg',
    portraitImageUrl: '/sprites/mercados/portrait_ferro_velho.jpg',
    headerIcon: 'wrench',
    preferredBuyCategory: 'Rádio',
    greeting:
      'Bom te ver por aqui! Tem peça boa chegando hoje dos dutos norte, e umas raridades que não duram muito no balcão.',
    haggleReply:
      'Haha, puxou mesmo a lábia do velho Carvalho! Fechado: tiro uma beirada no preço pra você levar hoje.',
    chatLines: [
      'Os coletores desceram cedo da superfície com caixas cheias de rádios mudos. Quem tiver solda quente na bancada vai dobrar o caixa essa semana.',
      'Tá vendo esse gato rajado aí no balcão? Chama Faísca. Se ele cheirar uma peça e espirrar, pode saber que tem vazamento de capacitor ácido!',
      'Seu avô comprava bobina de cobre comigo toda terça-feira. Dizia que o segredo do Box 07 era nunca vender aparelho sem antes passar um pano e testar.',
      'Se a sua mochila encher de entulho do Lixão, traz pra cá no botão [R] VENDER que eu pago na moeda viva sem burocracia.',
      'Quer comprar lotes maiores de sucata? Com Nível 2 de reputação você já consegue adiantamento com o Valente do Duto no terminal do seu PC pra não perder peças raras.',
    ],
    offers: [
      ...SCRAPYARD_LOTS.map((lot, idx): MarketOffer => {
        const spriteUrl = getItemSpriteUrl(lot, lot.category);
        const mappedTab: Exclude<MarketCategoryTab, 'todos'> =
          lot.category === 'Ferramenta'
            ? 'ferramentas'
            : lot.catalogId === 'ENE003'
              ? 'pecas'
              : 'diversos';
        return {
          id: `fv-lot-${idx}-${lot.catalogId || lot.name}`,
          name: lot.name,
          tab: mappedTab,
          cost: lot.cost,
          spriteUrl,
          summary: `Lote Recuperado (${lot.slot || '1x2'}) · Ref. Base Cr$ ${lot.baseValue} · ${lot.internalFault || 'Requer revisão'}`,
          merchantPitch: `${lot.externalWear} Por dentro tá com ${lot.internalFault?.toLowerCase() || 'desgaste'}, mas limpo e soldado na sua vitrine rende fácil mais de Cr$ ${lot.baseValue}!`,
          kind: 'inventory_item',
          itemTemplate: {
            catalogId: lot.catalogId,
            slot: lot.slot,
            tierSprites: lot.tierSprites,
            name: lot.name,
            category: lot.category,
            origin: lot.origin,
            condition: lot.condition,
            externalWear: lot.externalWear,
            internalFault: lot.internalFault,
            authentic: lot.authentic,
            baseValue: lot.baseValue,
            prefersOriginal: lot.prefersOriginal,
          },
        };
      }),
      {
        id: 'fv-cobre',
        name: 'Bobina de Fios de Cobre',
        tab: 'pecas',
        cost: 26,
        spriteUrl: '/sprites/objetos/cobre_suc003.png',
        summary: '+3 Suprimentos de Solda & Fiação para sua bancada',
        merchantPitch: 'Cobre puro desencapado ontem! Rende três reparos elétricos limpos na estação de solda.',
        kind: 'resource_pack',
        partsGain: 0,
        suppliesGain: 3,
      },
      {
        id: 'fv-engrenagem',
        name: 'Engrenagens de Aço e Bronze',
        tab: 'pecas',
        cost: 34,
        spriteUrl: '/sprites/objetos/engrenagem_mec002.png',
        summary: '+2 Peças Mecânicas de Reparo imediato',
        merchantPitch: 'Dentes inteirinhos, sem trinca! Duas peças mecânicas prontas pra destravar sucata quebrada.',
        kind: 'resource_pack',
        partsGain: 2,
        suppliesGain: 0,
      },
      makeInventoryOffer(
        'fv-caneca',
        'BEB001',
        'broken',
        32,
        92,
        'consumo',
        ' Abrigo Setorial D03',
        'Esmalte descascado e pontos de ferrugem na borda.',
        'Anel térmico frouxo',
        'Caneca esmaltada clássica de operário. Polida na bancada vira peça disputada pelos coletores!',
      ),
    ],
  },

  // =========================================================================
  // 2. OFICINA DO MESTRE VÁLTER (Ferramentas de Bancada, Mochilas & Peças)
  // =========================================================================
  oficina: {
    id: 'oficina',
    storeTitle: 'Oficina do Mestre Válter',
    merchantName: 'Mestre Válter',
    merchantRole: 'Ferramenteiro & Armeiro',
    boothImageUrl: '/sprites/mercados/mercado_oficina.jpg',
    portraitImageUrl: '/sprites/mercados/portrait_oficina.jpg',
    headerIcon: 'gear',
    preferredBuyCategory: 'Ferramenta',
    greeting:
      'Bancada sem ferramenta calibrada é só mesa velha, garoto. Olhe o painel: tenho equipamentos definitivos pra sua oficina e mochilas reforçadas.',
    haggleReply:
      'Hmm... Ferramenta boa não costuma ter desconto, mas como é pro neto do Carvalho, ajusto a nota fiscal pra você.',
    chatLines: [
      'O Scanner Técnico evita que você pague caro em sucata falsificada no balcão. Se o lucro tá curto, é o primeiro investimento que se paga sozinho.',
      'Com a Etiquetadora (+15%) e a Embaladora (+18%), qualquer peça restaurada ganha preço de loja fina na vitrine.',
      'Vai descer pro Lixão ou garimpar no Ferro-velho? Expanda sua mochila pra 12 ou 20 espaços antes de perder achado raro por falta de bolso.',
      'Traga ferramentas repetidas ou consertadas no modo [R] VENDER — pago valor justo por aço bem cuidado.',
    ],
    offers: [
      {
        id: 'of-scanner',
        name: 'Scanner Técnico (FER002)',
        tab: 'ferramentas',
        cost: 110,
        spriteUrl: '/sprites/objetos/scanner_fer002.png',
        summary: 'Ferramenta Permanente de Bancada · Revela defeito interno, autenticidade e valor real',
        merchantPitch: 'Leitor óptico e indutivo calibrado. Mostra na hora se a peça do cliente é autêntica ou gato por lebre!',
        kind: 'bench_tool',
        toolKey: 'scanner',
      },
      {
        id: 'of-solda',
        name: 'Estação de Solda de Bancada (FER012)',
        tab: 'ferramentas',
        cost: 130,
        spriteUrl: '/sprites/objetos/estacao_solda_fer012.png',
        summary: 'Ferramenta Permanente de Bancada · Restaura contatos e placas usando 1 Suprimento',
        merchantPitch: 'Ponta cerâmica de aquecimento rápido. Indispensável pra recuperar rádios e placas oxidadas!',
        kind: 'bench_tool',
        toolKey: 'solda',
      },
      {
        id: 'of-morsa',
        name: 'Kit de Reparo & Morsa (FER010)',
        tab: 'ferramentas',
        cost: 165,
        spriteUrl: '/sprites/objetos/morsa_fer010.png',
        summary: 'Ferramenta Permanente de Bancada · Conserta sucatas quebradas usando Peças',
        merchantPitch: 'Morsa de ferro fundido com jogo de chaves de precisão. Levanta até carcaça condenada!',
        kind: 'bench_tool',
        toolKey: 'kitReparo',
      },
      {
        id: 'of-etiquetadora',
        name: 'Etiquetadora Manual (FER017)',
        tab: 'ferramentas',
        cost: 95,
        spriteUrl: '/sprites/objetos/etiquetadora_fer017.png',
        summary: 'Ferramenta Permanente de Bancada · Valoriza itens em +15% na venda',
        merchantPitch: 'Selo nítido de procedência e preço. Os moradores do Distrito 3 pagam +15% sem pestanejar.',
        kind: 'bench_tool',
        toolKey: 'etiquetadora',
      },
      {
        id: 'of-embaladora',
        name: 'Embaladora Portátil (FER018)',
        tab: 'ferramentas',
        cost: 140,
        spriteUrl: '/sprites/objetos/embaladora_fer018.png',
        summary: 'Ferramenta Permanente de Bancada · Protege contra umidade e valoriza em +18%',
        merchantPitch: 'Lacre termoencolhível contra a maresia dos túneis. Soma +18% direto no valor de vitrine!',
        kind: 'bench_tool',
        toolKey: 'embaladora',
      },
      {
        id: 'of-mochila-2',
        name: 'Mochila de Coletor Robusta',
        tab: 'diversos',
        cost: BACKPACK_CONFIG[2].upgradeCost,
        spriteUrl: '/sprites/objetos/mochila_exp001.png',
        summary: `Expansão Permanente de Mochila · Amplia capacidade para ${BACKPACK_CONFIG[2].capacity} itens`,
        merchantPitch: 'Lona dupla com costura de aço e alças acolchoadas. Dobra sua carga de rua para 12 espaços!',
        kind: 'backpack_upgrade',
        targetBackpackTier: 2,
      },
      {
        id: 'of-mochila-3',
        name: 'Mochila Tática de Campanha',
        tab: 'diversos',
        cost: BACKPACK_CONFIG[3].upgradeCost,
        spriteUrl: '/sprites/objetos/mochila_exp002.png',
        summary: `Expansão Máxima de Mochila · Amplia capacidade para ${BACKPACK_CONFIG[3].capacity} itens`,
        merchantPitch: 'Armação externa militar para expedição pesada: comporta até 20 equipamentos de uma só vez!',
        kind: 'backpack_upgrade',
        targetBackpackTier: 3,
      },
      {
        id: 'of-parafusos',
        name: 'Pote de Parafusos Sortidos',
        tab: 'pecas',
        cost: 32,
        spriteUrl: '/sprites/objetos/parafusos_suc001.png',
        summary: '+2 Peças de Reparo selecionadas na oficina',
        merchantPitch: 'Roscas métricas e arruelas de latão separadas no calibre certo. Rende 2 peças de bancada.',
        kind: 'resource_pack',
        partsGain: 2,
        suppliesGain: 0,
      },
      {
        id: 'of-fusivel',
        name: 'Fusíveis Cerâmicos Industriais',
        tab: 'pecas',
        cost: 28,
        spriteUrl: '/sprites/objetos/fusivel_ele003.png',
        summary: '+3 Suprimentos Elétricos para solda e revisão',
        merchantPitch: 'Lote testado no multímetro. Garante 3 suprimentos limpos pro seu estoque técnico.',
        kind: 'resource_pack',
        partsGain: 0,
        suppliesGain: 3,
      },
      {
        id: 'of-lampada',
        name: 'Lâmpada Âmbar de Filamento',
        tab: 'pecas',
        cost: 22,
        spriteUrl: '/sprites/objetos/lampada_ene010.png',
        summary: '+2 Suprimentos de Reposição Luminosa',
        merchantPitch: 'Bulbo reforçado contra vibração de metrô. Ótimo suprimento pra visores e lanternas.',
        kind: 'resource_pack',
        partsGain: 0,
        suppliesGain: 2,
      },
      {
        id: 'of-kit-medico',
        name: 'Maleta de Primeiros Socorros',
        tab: 'consumo',
        cost: 28,
        spriteUrl: '/sprites/objetos/kit_medico_sau007.png',
        summary: 'Uso Imediato · Recupera +45 Fôlego (curativos e tônico)',
        merchantPitch: 'Queimou o dedo no ferro de solda ou cansou na caminhada? Esse kit te põe de pé na hora (+45 Fôlego).',
        kind: 'consumable',
        staminaGain: 45,
        hoursCost: 0,
      },
      {
        id: 'of-garrafa-termica',
        name: 'Café Forte de Oficina',
        tab: 'consumo',
        cost: 18,
        spriteUrl: '/sprites/objetos/garrafa_termica_beb010.png',
        summary: 'Uso Imediato · Recupera +35 Fôlego instantâneo',
        merchantPitch: 'Gole quente da minha garrafa térmica de serviço pra manter o pulso firme (+35 Fôlego).',
        kind: 'consumable',
        staminaGain: 35,
        hoursCost: 0,
      },
      makeInventoryOffer(
        'of-manometro',
        'MEC014',
        'worn',
        56,
        130,
        'pecas',
        'Caldeira Setorial D03',
        'Vidro levemente embaçado por vapor.',
        'Agulha descalibrada',
        'Manômetro de bronze legítimo. Só pede ajuste fino e limpeza pra brilhar na vitrine!',
      ),
      makeInventoryOffer(
        'of-capacete',
        'EXP009',
        'worn',
        68,
        155,
        'diversos',
        'Equipe de Escavação D07',
        'Riscos de rocha na cúpula amarela.',
        'Fio do farol frouxo',
        'Capacete com farol frontal muito procurado pelos mineradores. Ótima margem depois de revisado!',
      ),
      makeInventoryOffer(
        'of-mascara',
        'EXP010',
        'worn',
        62,
        145,
        'diversos',
        'Filtro de Galeria',
        'Fuligem seca nas válvulas laterais.',
        'Cartucho pedindo vedação',
        'Máscara filtrante de coletor. Limpa e lacrada na embaladora sai rápido no Box 07!',
      ),
    ],
  },

  // =========================================================================
  // 3. BARRACAS DE COMIDA DA PRAÇA — DONA NEIDE (Alimentos, Conservas & Feira)
  // =========================================================================
  barracas_comida: {
    id: 'barracas_comida',
    storeTitle: 'Banca Popular da Praça',
    merchantName: 'Dona Neide',
    merchantRole: 'Feirante & Cozinheira',
    boothImageUrl: '/sprites/mercados/mercado_barracas.jpg',
    portraitImageUrl: '/sprites/mercados/portrait_barracas.jpg',
    headerIcon: 'food',
    preferredBuyCategory: 'Relíquia',
    greeting:
      'Chega mais, meu filho! Acabei de abrir as caixas das hortas suspensas e o caldeirão de ensopado tá fervendo no capricho!',
    haggleReply:
      'Ora, pra quem trabalha duro desde cedo no Box 07 eu faço preço de freguês antigo com todo carinho!',
    chatLines: [
      'As folhas verdes vêm fresquinhas pelos elevadores de carga do Distrito 01, cultivadas debaixo dos espelhos de luz solar!',
      'Quando a caravana de Lago Verde atraca na doca, o peixe em conserva some da banca antes do fim da tarde.',
      'Não deixe seu fôlego zerar andando pelos túneis, menino! Saco vazio não para em pé nem segura ferro de solda.',
      'Às vezes guardo umas louças esmaltadas e relíquias que os fregueses trocam por comida — dê uma olhada na aba Diversos!',
    ],
    offers: [
      {
        id: 'bc-barra',
        name: 'Barra Nutritiva de Subsolo',
        tab: 'consumo',
        cost: 10,
        spriteUrl: '/sprites/objetos/barra_com002.png',
        summary: 'Refeição Rápida · Recupera +25 Fôlego (instantâneo)',
        merchantPitch: 'Compacta, barata e honesta! Dá energia rápida pra continuar batendo perna no distrito (+25 Fôlego).',
        kind: 'consumable',
        staminaGain: 25,
        hoursCost: 0,
      },
      {
        id: 'bc-bolacha',
        name: 'Caixa de Bolacha Seca',
        tab: 'consumo',
        cost: 12,
        spriteUrl: '/sprites/objetos/bolacha_com004.png',
        summary: 'Lanche Crocante · Recupera +30 Fôlego (instantâneo)',
        merchantPitch: 'Assada nos fornos comunitários e bem lacrada contra umidade (+30 Fôlego).',
        kind: 'consumable',
        staminaGain: 30,
        hoursCost: 0,
      },
      {
        id: 'bc-racao',
        name: 'Ração Compacta de Trabalhador',
        tab: 'consumo',
        cost: 14,
        spriteUrl: '/sprites/objetos/racao_com001.png',
        summary: 'Pacote Kraft Lacrado · Recupera +35 Fôlego (instantâneo)',
        merchantPitch: 'Pacote reforçado de turno pesado com grãos prensados e sal mineral (+35 Fôlego).',
        kind: 'consumable',
        staminaGain: 35,
        hoursCost: 0,
      },
      {
        id: 'bc-cogumelos',
        name: 'Cogumelos em Pote de Vidro',
        tab: 'consumo',
        cost: 16,
        spriteUrl: '/sprites/objetos/cogumelos_pote_com010.png',
        summary: 'Conserva Temperada · Recupera +40 Fôlego (instantâneo)',
        merchantPitch: 'Colhidos nas grutas úmidas e curtidos no azeite com ervas (+40 Fôlego).',
        kind: 'consumable',
        staminaGain: 40,
        hoursCost: 0,
      },
      {
        id: 'bc-verduras',
        name: 'Verduras Hidropônicas Frescas',
        tab: 'consumo',
        cost: 17,
        spriteUrl: '/sprites/objetos/verduras_com011.png',
        summary: 'Colheita Solar D01 · Recupera +42 Fôlego (instantâneo)',
        merchantPitch: 'Olha o viço dessas folhas! Direto dos dutos solares para a praça (+42 Fôlego).',
        kind: 'consumable',
        staminaGain: 42,
        hoursCost: 0,
      },
      {
        id: 'bc-ensopado',
        name: 'Ensopado Enlatado de Cantina',
        tab: 'consumo',
        cost: 20,
        spriteUrl: '/sprites/objetos/ensopado_lata_com016.png',
        summary: 'Servido Quente · Recupera +50 Fôlego (instantâneo)',
        merchantPitch: 'Caldo grosso de raízes e cogumelos aquecido aqui no meu tacho de cobre (+50 Fôlego)!',
        kind: 'consumable',
        staminaGain: 50,
        hoursCost: 0,
      },
      {
        id: 'bc-carne',
        name: 'Carne Condensada em Conserva',
        tab: 'consumo',
        cost: 23,
        spriteUrl: '/sprites/objetos/carne_lata_com014.png',
        summary: 'Proteína Forte · Recupera +58 Fôlego (instantâneo)',
        merchantPitch: 'Lata reforçada de proteína temperada — sustenta um minerador o dia inteiro (+58 Fôlego).',
        kind: 'consumable',
        staminaGain: 58,
        hoursCost: 0,
      },
      {
        id: 'bc-marmita',
        name: 'Marmita Térmica Completa',
        tab: 'consumo',
        cost: 26,
        spriteUrl: '/sprites/objetos/marmita_com017.png',
        summary: 'Prato Feito na Hora · Recupera +65 Fôlego (+1h)',
        merchantPitch: 'Arroz de estufa, raízes assadas e folhas verdes servidos fumegando (+65 Fôlego).',
        kind: 'consumable',
        staminaGain: 65,
        hoursCost: 1,
      },
      {
        id: 'bc-peixe',
        name: 'Peixe de Lago Verde em Conserva',
        tab: 'consumo',
        cost: 36,
        spriteUrl: '/sprites/objetos/peixe_lata_com015.png',
        summary: 'Iguaria do Escambo · Recupera +90 Fôlego (+1h)',
        merchantPitch: 'Remessa nobre trazida pelas caravanas de Lago Verde! Restaura quase todo o fôlego (+90 Fôlego).',
        kind: 'consumable',
        staminaGain: 90,
        hoursCost: 1,
      },
      {
        id: 'bc-chocolate',
        name: 'Tablete de Chocolate Pré-Guerra',
        tab: 'consumo',
        cost: 48,
        spriteUrl: '/sprites/objetos/chocolate_com024.png',
        summary: 'Raridade Dourada · Recupera +100 Fôlego instantâneo!',
        merchantPitch: 'Cacau verdadeiro em papel alumínio dourado! Levanta o ânimo ao máximo num piscar de olhos (+100 Fôlego).',
        kind: 'consumable',
        staminaGain: 100,
        hoursCost: 0,
      },
      {
        id: 'bc-agua',
        name: 'Garrafa de Água Filtrada',
        tab: 'consumo',
        cost: 11,
        spriteUrl: '/sprites/objetos/agua_inf001.png',
        summary: 'Hidratação Limpa · Recupera +28 Fôlego (instantâneo)',
        merchantPitch: 'Passada três vezes no filtro de carvão ativado, fresquinha e sem gosto de ferro (+28 Fôlego).',
        kind: 'consumable',
        staminaGain: 28,
        hoursCost: 0,
      },
      {
        id: 'bc-graos',
        name: 'Saco de Grãos Selado',
        tab: 'pecas',
        cost: 22,
        spriteUrl: '/sprites/objetos/saco_graos_com006.png',
        summary: '+1 Suprimento Orgânico & +30 Fôlego',
        merchantPitch: 'Óleo e amido que servem tanto pra forrar o estômago quanto pra pasta de limpeza na oficina!',
        kind: 'resource_pack',
        partsGain: 0,
        suppliesGain: 1,
        staminaGain: 30,
      },
      makeInventoryOffer(
        'bc-chaleira',
        'CAS005',
        'worn',
        52,
        125,
        'diversos',
        'Cozinha Familiar D04',
        'Fuligem de fogão no fundo esmaltado.',
        null,
        'Uma vizinha trocou essa chaleira esmaltada por duas latas de peixe. Limpinha na sua loja vale um bom dinheiro!',
      ),
      makeInventoryOffer(
        'bc-caneca-boa',
        'BEB001',
        'worn',
        44,
        105,
        'ferramentas',
        'Cantina Central D03',
        'Marcas leves de uso na alça.',
        null,
        'Caneca Termo-Gole bem conservada. Só passar um polimento e etiquetar!',
      ),
      makeInventoryOffer(
        'bc-cigarro',
        'CLN001',
        'good',
        72,
        155,
        'diversos',
        'Estoque Antigo da Praça',
        'Selo de papel levemente amarelado.',
        null,
        'Maço Silver Creek guardado a sete chaves na lata de biscoito. Colecionador disputa a tapa!',
      ),
    ],
  },

  // =========================================================================
  // 4. BAR DOS COLETORES — VELHO BÓRIS (Bebidas, Doses & Relíquias de Balcão)
  // =========================================================================
  bar: {
    id: 'bar',
    storeTitle: 'Cantina do Velho Bóris',
    merchantName: 'Velho Bóris',
    merchantRole: 'Taberneiro & Ex-Escavador',
    boothImageUrl: '/sprites/mercados/mercado_bar.jpg',
    portraitImageUrl: '/sprites/mercados/portrait_bar.jpg',
    headerIcon: 'food',
    preferredBuyCategory: 'Relíquia',
    greeting:
      'Encosta no balcão, Carvalho! Vai um café quente pra firmar a mão na solda ou veio conferir o que os coletores deixaram empenhado?',
    haggleReply:
      'Hah! Seu avô também chorava desconto antes de pedir a segunda caneca. Tá valendo, fecho por menos pra você!',
    chatLines: [
      'Depois das 18h os coletores voltam do Lixão sedentos. Metade das relíquias raras desta prateleira pagou conta pendurada no caderno.',
      'A Dessalinizadora deu dois picos de tensão ontem à noite. Se pintar lanterna ou rádio na sua loja, segure pra vender caro!',
      'Meu destilado de tubérculo limpa até contato oxidado se faltar solvente, mas recomendo tomar no copo mesmo.',
      'Tem relógio antigo, garrafa rara ou gravador sobrando na mochila? Clica em [R] VENDER que eu compro pra minha vitrine do fundo.',
      'Precisa de grana viva pra expandir seu Box? O Valente do Duto opera crédito no submundo pelo seu PC com Reputação Nível 2... Só pague em dia pra não ter dor de cabeça!',
    ],
    offers: [
      {
        id: 'bar-cafe',
        name: 'Café Escuro na Termo-Gole',
        tab: 'consumo',
        cost: 24,
        spriteUrl: '/sprites/objetos/caneca_nv2.png',
        summary: 'Bebida Quente + Lanche · Recupera +60 Fôlego (+1h)',
        merchantPitch: 'Chicória torrada forte com caneca aquecida no vapor. Devolve +60 de Fôlego pro turno render!',
        kind: 'consumable',
        staminaGain: 60,
        hoursCost: 1,
      },
      {
        id: 'bar-suco',
        name: 'Suco Fermentado de Raiz',
        tab: 'consumo',
        cost: 14,
        spriteUrl: '/sprites/objetos/suco_beb009.png',
        summary: 'Garrafa Âmbar · Recupera +35 Fôlego (instantâneo)',
        merchantPitch: 'Refrescante, levemente frisante e direto do barril da cantina (+35 Fôlego).',
        kind: 'consumable',
        staminaGain: 35,
        hoursCost: 0,
      },
      {
        id: 'bar-refri',
        name: 'Lata de Refrigerante Pré-Guerra',
        tab: 'consumo',
        cost: 18,
        spriteUrl: '/sprites/objetos/refrigerante_beb013.png',
        summary: 'Gás Preservado · Recupera +45 Fôlego (instantâneo)',
        merchantPitch: 'Achado de abrigo selado a vácuo! Açúcar rápido pra espantar a fadiga na hora (+45 Fôlego).',
        kind: 'consumable',
        staminaGain: 45,
        hoursCost: 0,
      },
      {
        id: 'bar-destilado',
        name: 'Destilado Artesanal de Alambique',
        tab: 'consumo',
        cost: 30,
        spriteUrl: '/sprites/objetos/destilado_beb012.png',
        summary: 'Dose Dupla de Subsolo · Recupera +75 Fôlego (+1h)',
        merchantPitch: 'Esquenta até a alma nos túneis frios! Restaura +75 de Fôlego num gole certeiro.',
        kind: 'consumable',
        staminaGain: 75,
        hoursCost: 1,
      },
      {
        id: 'bar-proteina',
        name: 'Porção Quente de Balcão',
        tab: 'consumo',
        cost: 15,
        spriteUrl: '/sprites/objetos/proteina_pouch_com009.png',
        summary: 'Tira-Gosto Nutritivo · Recupera +36 Fôlego (instantâneo)',
        merchantPitch: 'Tira-gosto rápido na chapa pra forrar o estômago entre uma corrida e outra (+36 Fôlego).',
        kind: 'consumable',
        staminaGain: 36,
        hoursCost: 0,
      },
      {
        id: 'bar-ensopado',
        name: 'Tigela da Madrugada',
        tab: 'consumo',
        cost: 21,
        spriteUrl: '/sprites/objetos/ensopado_lata_com016.png',
        summary: 'Caldo Forte · Recupera +52 Fôlego (instantâneo)',
        merchantPitch: 'Receita dos tempos da escavação com pimenta do subsolo (+52 Fôlego).',
        kind: 'consumable',
        staminaGain: 52,
        hoursCost: 0,
      },
      {
        id: 'bar-alcool-limpeza',
        name: 'Álcool de Alambique (Uso Técnico)',
        tab: 'pecas',
        cost: 24,
        spriteUrl: '/sprites/objetos/antisseptico_sau003.png',
        summary: '+3 Suprimentos de Limpeza & Solvente para bancada',
        merchantPitch: 'Teor 92°! Melhor solvente que existe no Distrito 3 pra limpar placa e carcaça engordurada.',
        kind: 'resource_pack',
        partsGain: 0,
        suppliesGain: 3,
      },
      makeInventoryOffer(
        'bar-uisque',
        'BEB011',
        'worn',
        88,
        195,
        'diversos',
        'Adega Soterrada 2026',
        'Rótulo antigo com poeira mineral.',
        null,
        'Garrafa Uísque Reserva 2026 deixada como pagamento ontem. Depois de limpa e embalada vira joia de colecionador!',
      ),
      makeInventoryOffer(
        'bar-violao',
        'CAS014',
        'worn',
        82,
        180,
        'diversos',
        'Roda Musical D04',
        'Verniz gasto no tampo de madeira.',
        'Cravelha frouxa',
        'Violão compacto de galeria. Um ajuste simples na sua bancada e qualquer morador do D04 compra sorrindo!',
      ),
      makeInventoryOffer(
        'bar-relogio',
        'REL001',
        'broken',
        56,
        148,
        'ferramentas',
        'Bolso de Coletor',
        'Aro de latão oxidado e vidro riscado.',
        'Mola principal travada',
        'Relógio mecânico suíço pré-guerra! Pra quem tem lupa e pinça como você, o lucro na revenda é excelente.',
      ),
      makeInventoryOffer(
        'bar-bussola',
        'REL002',
        'worn',
        62,
        142,
        'ferramentas',
        'Túnel Leste',
        'Pátina esverdeada na tampa.',
        null,
        'Bússola de latão maciço usada pelos batedores de superfície. Limpa e etiquetada vale uma nota!',
      ),
      makeInventoryOffer(
        'bar-silver-creek',
        'CLN001',
        'worn',
        66,
        150,
        'diversos',
        'Reserva de Balcão',
        'Cantos levemente amassados.',
        null,
        'Maço clássico Silver Creek. Item pequeno (1x1) na mochila e venda garantida na vitrine!',
      ),
    ],
  },

  // =========================================================================
  // 5. DOCA DE SUPRIMENTOS — CAPITÃO JONAS (Caravanas Lago Verde, Peças & Carga)
  // =========================================================================
  doca: {
    id: 'doca',
    storeTitle: 'Entreposto da Doca · Lago Verde',
    merchantName: 'Capitão Jonas',
    merchantRole: 'Intendente das Caravanas',
    boothImageUrl: '/sprites/mercados/mercado_doca.jpg',
    portraitImageUrl: '/sprites/mercados/portrait_doca.jpg',
    headerIcon: 'cargo',
    preferredBuyCategory: 'Componente',
    greeting:
      'Comboio de Lago Verde acabou de descarregar na plataforma! Tenho caixas lacradas de peças, suprimentos no atacado e equipamentos de expedição.',
    haggleReply:
      'Trato firme como nos comboios da estrada! Dou baixa como tarifa de oficina parceira e reduzo os preços.',
    chatLines: [
      'Nossas caravanas cruzam os túneis de carga trocando eletrônicos revisados de Nova Liberdade por peixe e metais de Lago Verde.',
      'Comprar caixas fechadas de Peças e Suprimentos aqui na Doca sai bem mais em conta pra manter sua bancada rodando a semana toda.',
      'Também trouxemos dínamos manuais, câmeras antigas e botas reforçadas nos malotes de escambo.',
      'Se tiver lotes prontos ou componentes sobrando na mochila, use [R] VENDER — embarco tudo no próximo vagão de carga!',
      'O Conselho de Nova Liberdade só libera linhas oficiais do Cofre Municipal para comerciantes com Reputação Nível 3 ou superior. Até lá, gerencie bem o caixa!',
    ],
    offers: [
      ...DOCK_SUPPLIES.map((pack): MarketOffer => ({
        id: `doca-${pack.id}`,
        name: pack.name,
        tab: 'pecas',
        cost: pack.cost,
        spriteUrl: pack.spriteUrl || '/sprites/objetos/caixa_loj005.png',
        summary: `Suprimento de Atacado · ${pack.parts > 0 ? `+${pack.parts} Peças ` : ''}${pack.supplies > 0 ? `+${pack.supplies} Suprimentos` : ''}`.trim(),
        merchantPitch: `Remessa oficial da Doca: adiciona direto ${pack.parts > 0 ? `+${pack.parts} Peças` : ''}${pack.parts > 0 && pack.supplies > 0 ? ' e ' : ''}${pack.supplies > 0 ? `+${pack.supplies} Suprimentos` : ''} na sua oficina!`,
        kind: 'resource_pack',
        partsGain: pack.parts,
        suppliesGain: pack.supplies,
      })),
      {
        id: 'doca-heavy-gears',
        name: 'Lote Pesado de Engrenagens (+5 Peças)',
        tab: 'pecas',
        cost: 74,
        spriteUrl: '/sprites/objetos/engrenagem_mec002.png',
        summary: 'Caixa Industrial · Adiciona +5 Peças de Reparo ao estoque',
        merchantPitch: 'Cinco conjuntos mecânicos usinados em aço temperado para você consertar a semana inteira sem faltar peça!',
        kind: 'resource_pack',
        partsGain: 5,
        suppliesGain: 0,
      },
      {
        id: 'doca-galao-quimico',
        name: 'Galão Técnico de Solvente (+6 Supr.)',
        tab: 'pecas',
        cost: 52,
        spriteUrl: '/sprites/objetos/galao_agua_inf002.png',
        summary: 'Bombona Lacrada · Adiciona +6 Suprimentos de Limpeza/Solda',
        merchantPitch: 'Seis cargas completas de fluido desengraxante e fluxo para sua bancada render no máximo!',
        kind: 'resource_pack',
        partsGain: 0,
        suppliesGain: 6,
      },
      {
        id: 'doca-peixe-lote',
        name: 'Conserva Nobre de Lago Verde',
        tab: 'consumo',
        cost: 34,
        spriteUrl: '/sprites/objetos/peixe_lata_com015.png',
        summary: 'Direto da Caravana · Recupera +90 Fôlego (+1h)',
        merchantPitch: 'Preço direto do embarque antes de chegar nas bancas da praça! Restaura +90 de Fôlego.',
        kind: 'consumable',
        staminaGain: 90,
        hoursCost: 1,
      },
      {
        id: 'doca-racao-viagem',
        name: 'Ração de Comboio Selada',
        tab: 'consumo',
        cost: 13,
        spriteUrl: '/sprites/objetos/racao_com001.png',
        summary: 'Ração de Estrada · Recupera +35 Fôlego (instantâneo)',
        merchantPitch: 'Suprimento padrão dos guardas de caravana para manter o pique (+35 Fôlego).',
        kind: 'consumable',
        staminaGain: 35,
        hoursCost: 0,
      },
      makeInventoryOffer(
        'doca-dinamo',
        'ENE009',
        'worn',
        76,
        175,
        'ferramentas',
        'Comboio de Lago Verde',
        'Manivela com graxa ressecada.',
        'Escova do gerador suja',
        'Dínamo manual de emergência! Em dia de oscilação elétrica vale uma pequena fortuna na vitrine.',
      ),
      makeInventoryOffer(
        'doca-camera',
        'REL003',
        'worn',
        92,
        215,
        'diversos',
        'Ruínas Costeiras',
        'Couro lateral ressecado pela maresia.',
        'Obturador lento',
        'Câmera fotográfica analógica TLR resgatada pela caravana. Relíquia raríssima pro seu mostruário!',
      ),
      makeInventoryOffer(
        'doca-jaqueta',
        'VES001',
        'worn',
        70,
        162,
        'diversos',
        'Guarda de Superfície',
        'Poeira avermelhada nos ombros.',
        null,
        'Jaqueta pesada de operário em lona impermeável. Limpa e etiquetada vende rápido no Distrito 3!',
      ),
      makeInventoryOffer(
        'doca-botas',
        'EXP008',
        'worn',
        62,
        145,
        'ferramentas',
        ' comboio Norte',
        'Solado com barro seco de túnel.',
        null,
        'Botas reforçadas com biqueira de aço. Todo coletor procura um par revisado!',
      ),
      makeInventoryOffer(
        'doca-colete',
        'SEG008',
        'broken',
        78,
        190,
        'diversos',
        'Posto de Escolta',
        'Fivelas oxidadas e costura aberta.',
        'Placa frontal solta',
        'Colete balístico de escolta. Se você tiver a morsa de reparo na bancada, tira um lucro pesado!',
      ),
      makeInventoryOffer(
        'doca-bastao',
        'SEG001',
        'worn',
        54,
        128,
        'ferramentas',
        'Patrulha Ferroviária',
        'Empunhadura gasta de borracha.',
        null,
        'Bastão de vigilância setorial sólido e autêntico.',
      ),
      makeInventoryOffer(
        'doca-campainha',
        'LOJ011',
        'good',
        44,
        104,
        'diversos',
        'Hotel Antigo da Superfície',
        'Leves marcas de dedo no domo de latão.',
        null,
        'Campainha clássica de balcão em latão sonoro. Pequena (1x1) e ótima pra revenda rápida!',
      ),
      makeInventoryOffer(
        'doca-lanterna-boa',
        'TEC018',
        'worn',
        58,
        134,
        'ferramentas',
        'Vigia de Plataforma',
        'Fuligem leve na grade metálica.',
        null,
        'Lanterna de sinalização muito mais inteira que as do ferro-velho!',
      ),
    ],
  },
};

export interface MarketStallSceneProps {
  marketId: MarketLocationId;
  state: GameState;
  bulletin: BulletinItem;
  conditionLabels: Record<ItemCondition, string>;
  onUpdateState: React.Dispatch<React.SetStateAction<GameState>>;
  onSyncStamina: (stamina: number, tired: boolean) => void;
  onAdvanceTime: (hours: number) => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

export const MarketStallScene: React.FC<MarketStallSceneProps> = ({
  marketId,
  state,
  bulletin,
  conditionLabels,
  onUpdateState,
  onSyncStamina,
  onAdvanceTime,
  onNotify,
  onClose,
}) => {
  const profile = MARKET_CATALOGS[marketId];

  const [tradeMode, setTradeMode] = useState<'buy' | 'sell'>('buy');
  const [activeTab, setActiveTab] = useState<MarketCategoryTab>('todos');
  const [sellSource, setSellSource] = useState<'backpack' | 'shop'>('backpack');
  const [selectedOfferId, setSelectedOfferId] = useState<string>(profile.offers[0]?.id ?? '');
  const [selectedSellItemId, setSelectedSellItemId] = useState<string | null>(null);
  const [negotiated, setNegotiated] = useState<boolean>(false);
  const [chatIndex, setChatIndex] = useState<number>(-1);
  const [customSpeech, setCustomSpeech] = useState<string | null>(null);

  // Reputation-scaled haggle discount (5% at 1★ up to 15% at 5★)
  const hagglePct = Math.min(15, 5 + Math.max(0, (state.reputationStars || 1) - 1) * 3);

  // Reset local selection cleanly if marketId changes
  useEffect(() => {
    setTradeMode('buy');
    setActiveTab('todos');
    setSelectedOfferId(MARKET_CATALOGS[marketId].offers[0]?.id ?? '');
    setSelectedSellItemId(null);
    setNegotiated(false);
    setChatIndex(-1);
    setCustomSpeech(null);
  }, [marketId]);

  const filteredOffers = useMemo(() => {
    if (activeTab === 'todos') return profile.offers;
    return profile.offers.filter((o) => o.tab === activeTab);
  }, [profile.offers, activeTab]);

  // Keep selectedOfferId valid when switching category tabs
  useEffect(() => {
    if (tradeMode === 'buy' && filteredOffers.length > 0) {
      if (!filteredOffers.some((o) => o.id === selectedOfferId)) {
        setSelectedOfferId(filteredOffers[0].id);
      }
    }
  }, [filteredOffers, selectedOfferId, tradeMode]);

  const sellableItems = useMemo(() => {
    return sellSource === 'backpack' ? state.backpackInventory : state.inventory;
  }, [sellSource, state.backpackInventory, state.inventory]);

  useEffect(() => {
    if (tradeMode === 'sell') {
      if (sellableItems.length > 0 && !sellableItems.some((i) => i.id === selectedSellItemId)) {
        setSelectedSellItemId(sellableItems[0].id);
      } else if (sellableItems.length === 0) {
        setSelectedSellItemId(null);
      }
    }
  }, [tradeMode, sellableItems, selectedSellItemId]);

  const getDiscountedCost = (rawCost: number): number => {
    if (!negotiated) return rawCost;
    return Math.max(5, Math.round(rawCost * (1 - hagglePct / 100)));
  };

  const getSellOfferPrice = (item: InventoryItem): number => {
    const refVal = computeItemValue(item, bulletin).total;
    const specialtyBonus = item.category === profile.preferredBuyCategory ? 0.08 : 0;
    const haggleBonus = negotiated ? hagglePct / 200 : 0;
    const mult = 0.66 + specialtyBonus + haggleBonus;
    return Math.max(8, Math.round(refVal * mult));
  };

  const isOfferOwned = (offer: MarketOffer): boolean => {
    if (offer.kind === 'bench_tool' && offer.toolKey) {
      return Boolean(state.tools[offer.toolKey]);
    }
    if (offer.kind === 'backpack_upgrade' && offer.targetBackpackTier) {
      return state.backpackTier >= offer.targetBackpackTier;
    }
    return false;
  };

  const selectedOffer =
    filteredOffers.find((o) => o.id === selectedOfferId) ?? filteredOffers[0] ?? null;
  const selectedSellItem =
    sellableItems.find((i) => i.id === selectedSellItemId) ?? sellableItems[0] ?? null;

  // Buy Action
  const handleBuySelected = (explicitOffer?: MarketOffer) => {
    if (tradeMode === 'sell') {
      handleSellSelected();
      return;
    }

    const offer = explicitOffer ?? selectedOffer;
    if (!offer) return;

    if (isOfferOwned(offer)) {
      playErrorBuzz();
      setCustomSpeech(`Você já possui "${offer.name}" equipado! Escolha outra mercadoria no painel.`);
      onNotify(`${offer.name} já está equipado.`);
      return;
    }

    const price = getDiscountedCost(offer.cost);
    if (state.money < price) {
      playErrorBuzz();
      setCustomSpeech(
        `Faltam Moedas da Liberdade no seu bolso, jovem (custa Cr$ ${price} e você tem Cr$ ${state.money}). Você pode vender itens usando [R] VENDER!`,
      );
      onNotify(`Caixa insuficiente (necessário Cr$ ${price}).`);
      return;
    }

    if (offer.kind === 'inventory_item' && offer.itemTemplate) {
      const capacity = BACKPACK_CONFIG[state.backpackTier].capacity;
      if (state.backpackInventory.length >= capacity) {
        playErrorBuzz();
        setCustomSpeech(
          `Sua mochila está lotada (${state.backpackInventory.length}/${capacity})! Descarregue itens na sua loja ou venda algo antes de levar mais carga.`,
        );
        onNotify('Mochila cheia! Esvazie itens na loja ou evolua sua mochila na Oficina.');
        return;
      }

      const newItem: InventoryItem = {
        ...offer.itemTemplate,
        id: `mkt-${marketId}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        inVitrine: false,
        listedPrice: offer.itemTemplate.baseValue,
        acquisitionCost: price,
        serviceCost: 0,
        inspectedLupa: false,
        scanned: false,
        cleaned: false,
        repaired: false,
        labeled: false,
        wrapped: false,
      };

      onUpdateState((prev) => ({
        ...prev,
        money: prev.money - price,
        backpackInventory: [newItem, ...prev.backpackInventory],
      }));
      playCoinChime();
      setCustomSpeech(
        `Ótimo negócio! Coloquei "${offer.name}" bem protegido na sua mochila por Cr$ ${price}.`,
      );
      onNotify(`Comprado: ${offer.name} por Cr$ ${price} (guardado na Mochila).`);
      return;
    }

    if (offer.kind === 'bench_tool' && offer.toolKey) {
      const key = offer.toolKey;
      onUpdateState((prev) => ({
        ...prev,
        money: prev.money - price,
        tools: { ...prev.tools, [key]: true },
      }));
      playCoinChime();
      setCustomSpeech(
        `Excelente escolha! "${offer.name}" já vai direto para a bancada do Box 07 pronta para operar.`,
      );
      onNotify(`Ferramenta equipada na sua oficina: ${offer.name}!`);
      return;
    }

    if (offer.kind === 'backpack_upgrade' && offer.targetBackpackTier) {
      const tier = offer.targetBackpackTier;
      onUpdateState((prev) => ({
        ...prev,
        money: prev.money - price,
        backpackTier: tier,
      }));
      playCoinChime();
      setCustomSpeech(
        `Costura reforçada no ombro! Agora você carrega até ${BACKPACK_CONFIG[tier].capacity} itens nas expedições pelo Distrito 3.`,
      );
      onNotify(
        `Mochila evoluída para ${BACKPACK_CONFIG[tier].name} (${BACKPACK_CONFIG[tier].capacity} espaços)!`,
      );
      return;
    }

    if (offer.kind === 'resource_pack') {
      const pGain = offer.partsGain || 0;
      const sGain = offer.suppliesGain || 0;
      const stamGain = offer.staminaGain || 0;
      const nextStam = Math.min(state.maxStamina, state.stamina + stamGain);

      onUpdateState((prev) => ({
        ...prev,
        money: prev.money - price,
        parts: prev.parts + pGain,
        supplies: prev.supplies + sGain,
        stamina: stamGain > 0 ? nextStam : prev.stamina,
        tired: stamGain > 0 ? false : prev.tired,
        dailyStats: {
          ...prev.dailyStats,
          boughtPartsToday: prev.dailyStats.boughtPartsToday + pGain + sGain,
        },
      }));
      if (stamGain > 0) {
        onSyncStamina(nextStam, false);
      }
      playCoinChime();
      setCustomSpeech(`Separado e conferido! Seu estoque de bancada já recebeu "${offer.name}".`);
      onNotify(`Adquirido: ${offer.name} por Cr$ ${price}.`);
      return;
    }

    if (offer.kind === 'consumable') {
      const gain = offer.staminaGain || 30;
      const nextStam = Math.min(state.maxStamina, state.stamina + gain);
      onUpdateState((prev) => ({
        ...prev,
        money: prev.money - price,
        stamina: nextStam,
        tired: false,
      }));
      onSyncStamina(nextStam, false);
      if (offer.hoursCost && offer.hoursCost > 0) {
        onAdvanceTime(offer.hoursCost);
      }
      playCoinChime();
      setCustomSpeech(
        `Servido no capricho! Deu pra ver a cor voltar pro seu rosto (+${gain} Fôlego).`,
      );
      onNotify(`Consumido: ${offer.name} (+${gain} Fôlego).`);
    }
  };

  // Sell Action (when in [R] VENDER mode)
  const handleSellSelected = (explicitItem?: InventoryItem) => {
    const target = explicitItem ?? selectedSellItem;
    if (!target) {
      playErrorBuzz();
      onNotify('Nenhum item selecionado para vender.');
      return;
    }

    const payout = getSellOfferPrice(target);
    onUpdateState((prev) => ({
      ...prev,
      money: prev.money + payout,
      backpackInventory:
        sellSource === 'backpack'
          ? prev.backpackInventory.filter((i) => i.id !== target.id)
          : prev.backpackInventory,
      inventory:
        sellSource === 'shop'
          ? prev.inventory.filter((i) => i.id !== target.id)
          : prev.inventory,
      dailyStats: {
        ...prev.dailyStats,
        soldToday: prev.dailyStats.soldToday + 1,
      },
    }));
    playCoinChime();
    setCustomSpeech(
      `Negócio fechado! Tome aqui seus Cr$ ${payout} em Moedas da Liberdade por "${target.name}".`,
    );
    onNotify(`Vendido para ${profile.merchantName}: ${target.name} (+Cr$ ${payout}).`);
  };

  const handleToggleSellMode = () => {
    playMenuSelect();
    if (tradeMode === 'buy') {
      setTradeMode('sell');
      if (state.backpackInventory.length === 0 && state.inventory.length > 0) {
        setSellSource('shop');
      } else {
        setSellSource('backpack');
      }
      setCustomSpeech(
        `Quer fazer dinheiro rápido? Mostre o que trouxe na mochila ou no estoque que eu avalio na hora!`,
      );
    } else {
      setTradeMode('buy');
      setCustomSpeech(profile.greeting);
    }
  };

  const handleConverse = () => {
    playMenuHover();
    const nextIdx = (chatIndex + 1) % profile.chatLines.length;
    setChatIndex(nextIdx);
    setCustomSpeech(profile.chatLines[nextIdx]);
  };

  const handleNegotiate = () => {
    if (negotiated) {
      playRepairClink();
      setCustomSpeech(
        `Nosso acordo de -${hagglePct}% já está valendo em todas as mercadorias do balcão hoje!`,
      );
      return;
    }
    playRepairClink();
    setNegotiated(true);
    setCustomSpeech(profile.haggleReply);
    onNotify(
      `Acordo fechado com ${profile.merchantName}: -${hagglePct}% nos preços de compra e bônus na venda!`,
    );
  };

  // Keyboard shortcuts matching bottom bar ([E], [R], [C], [T], [ESC] + Arrow Grid Navigation)
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      const tag = (ev.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = ev.key.toLowerCase();
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        onClose();
        return;
      }
      if (key === 'e') {
        ev.preventDefault();
        handleBuySelected();
        return;
      }
      if (key === 'r') {
        ev.preventDefault();
        handleToggleSellMode();
        return;
      }
      if (key === 'c') {
        ev.preventDefault();
        handleConverse();
        return;
      }
      if (key === 't') {
        ev.preventDefault();
        handleNegotiate();
        return;
      }

      // Grid arrow navigation (5 columns)
      if (
        ev.key === 'ArrowRight' ||
        ev.key === 'ArrowLeft' ||
        ev.key === 'ArrowDown' ||
        ev.key === 'ArrowUp'
      ) {
        ev.preventDefault();
        const cols = 5;
        if (tradeMode === 'buy' && filteredOffers.length > 0) {
          const curIdx = Math.max(
            0,
            filteredOffers.findIndex((o) => o.id === selectedOfferId),
          );
          const delta =
            ev.key === 'ArrowRight'
              ? 1
              : ev.key === 'ArrowLeft'
                ? -1
                : ev.key === 'ArrowDown'
                  ? cols
                  : -cols;
          const nextIdx = Math.max(0, Math.min(filteredOffers.length - 1, curIdx + delta));
          const nextOffer = filteredOffers[nextIdx];
          if (nextOffer) {
            playMenuHover();
            setSelectedOfferId(nextOffer.id);
            setCustomSpeech(nextOffer.merchantPitch);
          }
        } else if (tradeMode === 'sell' && sellableItems.length > 0) {
          const curIdx = Math.max(
            0,
            sellableItems.findIndex((i) => i.id === selectedSellItemId),
          );
          const delta =
            ev.key === 'ArrowRight'
              ? 1
              : ev.key === 'ArrowLeft'
                ? -1
                : ev.key === 'ArrowDown'
                  ? cols
                  : -cols;
          const nextIdx = Math.max(0, Math.min(sellableItems.length - 1, curIdx + delta));
          const nextItem = sellableItems[nextIdx];
          if (nextItem) {
            playMenuHover();
            setSelectedSellItemId(nextItem.id);
            setCustomSpeech(null);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  // Active speech line in bottom-left merchant box
  const displayedSpeech = useMemo(() => {
    if (customSpeech) return customSpeech;
    if (tradeMode === 'sell') {
      if (selectedSellItem) {
        const offerVal = getSellOfferPrice(selectedSellItem);
        return `Esse "${selectedSellItem.name}" (${conditionLabels[selectedSellItem.condition]}) me interessa. Pago Cr$ ${offerVal} à vista agora mesmo!`;
      }
      return 'Sua mochila está vazia no momento. Pressione [R] para voltar às minhas mercadorias!';
    }
    if (selectedOffer) {
      return selectedOffer.merchantPitch;
    }
    return profile.greeting;
  }, [
    customSpeech,
    tradeMode,
    selectedSellItem,
    selectedOffer,
    profile.greeting,
    conditionLabels,
    negotiated,
  ]);

  const renderHeaderIcon = () => {
    if (profile.headerIcon === 'food') return <Utensils size={19} className="um-market-title-icon" />;
    if (profile.headerIcon === 'gear') return <Settings size={19} className="um-market-title-icon" />;
    if (profile.headerIcon === 'cargo') return <Package size={19} className="um-market-title-icon" />;
    return <Wrench size={19} className="um-market-title-icon" />;
  };

  const capacity = BACKPACK_CONFIG[state.backpackTier].capacity;

  return (
    <div className="um-market-scene" role="dialog" aria-label={profile.storeTitle}>
      {/* ===================================================================
          MAIN SPLIT STAGE: LEFT BOOTH + DIALOGUE | RIGHT MERCHANDISE GRID
          =================================================================== */}
      <div className="um-market-main">
        {/* LEFT COLUMN: PIXEL-ART MERCHANT BOOTH + INTEGRATED COUNTER DIALOGUE */}
        <section className="um-market-left-col">
          <div className="um-market-booth-stage">
            <img
              src={profile.boothImageUrl}
              alt={`${profile.storeTitle} — ${profile.merchantName}`}
              className="um-market-booth-img"
            />
            {/* Warm flickering tungsten lamp & atmospheric vignette overlay */}
            <div className="um-market-lamp-glow" aria-hidden="true" />
            <div className="um-market-booth-vignette" aria-hidden="true" />
          </div>

          {/* Integrated Counter-Front Dialogue Box */}
          <div className="um-market-dialogue-wrap">
            <div className="um-market-dialogue-box">
              <span className="um-market-rivet is-tl" aria-hidden="true" />
              <span className="um-market-rivet is-tr" aria-hidden="true" />
              <span className="um-market-rivet is-bl" aria-hidden="true" />
              <span className="um-market-rivet is-br" aria-hidden="true" />

              <div className="um-market-portrait-frame">
                <img
                  src={profile.portraitImageUrl}
                  alt={profile.merchantName}
                  className="um-market-portrait-img"
                />
              </div>

              <div className="um-market-speech-content">
                <div className="um-market-speaker-header">
                  <div className="um-market-speaker-id">
                    <span className="um-market-speaker-name">{profile.merchantName}</span>
                    <span className="um-market-speaker-sep">–</span>
                    <span className="um-market-speaker-role">{profile.merchantRole}</span>
                  </div>
                  <div className="um-market-speaker-badges">
                    {negotiated && (
                      <span className="um-market-mini-pill is-green">-{hagglePct}% ACORDO</span>
                    )}
                    {tradeMode === 'sell' && (
                      <span className="um-market-mini-pill is-cyan">COMPRANDO DE VOCÊ</span>
                    )}
                  </div>
                </div>
                <p className="um-market-speech-text">{displayedSpeech}</p>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: RIVETED INDUSTRIAL MERCHANDISE SHOWCASE PANEL */}
        <section className="um-market-right-col">
          <span className="um-market-rivet is-tl" aria-hidden="true" />
          <span className="um-market-rivet is-tr" aria-hidden="true" />
          <span className="um-market-rivet is-bl" aria-hidden="true" />
          <span className="um-market-rivet is-br" aria-hidden="true" />

          {/* Top Industrial Signboard with Hazard End-Plates */}
          <header className="um-market-signboard">
            <div className="um-market-hazard-cap is-left" aria-hidden="true" />
            <div className="um-market-signboard-inner">
              {renderHeaderIcon()}
              <h2 className="um-market-store-title">{profile.storeTitle}</h2>
            </div>
            <div className="um-market-hazard-cap is-right" aria-hidden="true" />
          </header>

          {/* Category Filter Tabs (Buy Mode) OR Inventory Source Tabs (Sell Mode) */}
          <div className="um-market-tabs-bar" role="tablist">
            {tradeMode === 'buy' ? (
              <>
                {(
                  [
                    { id: 'todos', label: 'Todos', Icon: LayoutGrid },
                    { id: 'ferramentas', label: 'Ferramentas', Icon: Wrench },
                    { id: 'pecas', label: 'Peças', Icon: Settings },
                    { id: 'consumo', label: 'Consumo', Icon: Utensils },
                    { id: 'diversos', label: 'Diversos', Icon: Package },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const count =
                    id === 'todos'
                      ? profile.offers.length
                      : profile.offers.filter((o) => o.tab === id).length;
                  if (id !== 'todos' && count === 0) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === id}
                      className={`um-market-tab ${activeTab === id ? 'is-active' : ''}`}
                      onClick={() => {
                        playMenuHover();
                        setActiveTab(id);
                        setCustomSpeech(null);
                      }}
                    >
                      <Icon size={13} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </>
            ) : (
              <>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sellSource === 'backpack'}
                  className={`um-market-tab ${sellSource === 'backpack' ? 'is-active' : ''}`}
                  onClick={() => {
                    playMenuHover();
                    setSellSource('backpack');
                  }}
                >
                  <Backpack size={13} />
                  <span>Mochila ({state.backpackInventory.length}/{capacity})</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sellSource === 'shop'}
                  className={`um-market-tab ${sellSource === 'shop' ? 'is-active' : ''}`}
                  onClick={() => {
                    playMenuHover();
                    setSellSource('shop');
                  }}
                >
                  <Archive size={13} />
                  <span>Estoque da Loja ({state.inventory.length})</span>
                </button>
                <button
                  type="button"
                  className="um-market-tab"
                  style={{ marginLeft: 'auto' }}
                  onClick={handleToggleSellMode}
                >
                  <ShoppingCart size={13} />
                  <span>Voltar às Mercadorias</span>
                </button>
              </>
            )}
          </div>

          {/* 5x3 Pixel-Art Merchandise Showcase Grid */}
          <div className="um-market-grid-scroll">
            {tradeMode === 'buy' ? (
              <div className="um-market-grid">
                {filteredOffers.map((offer) => {
                  const isSelected = selectedOffer?.id === offer.id;
                  const owned = isOfferOwned(offer);
                  const finalCost = getDiscountedCost(offer.cost);
                  const cantAfford = !owned && state.money < finalCost;

                  return (
                    <button
                      key={offer.id}
                      type="button"
                      className={`um-market-card ${isSelected ? 'is-selected' : ''} ${owned ? 'is-owned' : ''} ${cantAfford ? 'is-expensive' : ''}`}
                      onClick={() => {
                        playMenuHover();
                        setSelectedOfferId(offer.id);
                        setCustomSpeech(offer.merchantPitch);
                      }}
                      onDoubleClick={() => handleBuySelected(offer)}
                      title={`${offer.name} — ${offer.summary} (Duplo clique ou [E] para comprar)`}
                    >
                      {isSelected && (
                        <>
                          <span className="um-card-bracket is-tl" aria-hidden="true" />
                          <span className="um-card-bracket is-tr" aria-hidden="true" />
                          <span className="um-card-bracket is-bl" aria-hidden="true" />
                          <span className="um-card-bracket is-br" aria-hidden="true" />
                        </>
                      )}

                      {owned && <span className="um-market-card-tag is-owned">EQUIPADO</span>}

                      <div className="um-market-card-stage">
                        <span className="um-market-card-shadow" aria-hidden="true" />
                        <img
                          src={offer.spriteUrl}
                          alt={offer.name}
                          className="um-market-card-img"
                        />
                      </div>

                      <div className="um-market-card-price">
                        {owned ? (
                          <span className="um-price-owned">ATIVO</span>
                        ) : (
                          <span className={negotiated ? 'um-price-discounted' : ''}>
                            Cr$ {finalCost}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : sellableItems.length === 0 ? (
              <div className="um-market-empty-sell">
                <Package size={28} />
                <strong>Nenhum item disponível nesta aba para venda.</strong>
                <span>
                  Colete sucatas no Lixão ou traga itens na Mochila para vender direto no balcão, ou pressione{' '}
                  <kbd>R</kbd> para voltar às mercadorias da banca.
                </span>
              </div>
            ) : (
              <div className="um-market-grid">
                {sellableItems.map((item) => {
                  const isSelected = selectedSellItem?.id === item.id;
                  const sellPrice = getSellOfferPrice(item);
                  const spriteUrl = getItemSpriteUrl(item, item.category);
                  const condColor =
                    item.condition === 'broken'
                      ? '#DF7B75'
                      : item.condition === 'worn'
                        ? '#E29A3C'
                        : item.condition === 'good'
                          ? '#9CD672'
                          : '#57C8C5';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`um-market-card ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        playMenuHover();
                        setSelectedSellItemId(item.id);
                        setCustomSpeech(null);
                      }}
                      onDoubleClick={() => handleSellSelected(item)}
                      title={`${item.name} (${conditionLabels[item.condition]}) — Receber Cr$ ${sellPrice}`}
                    >
                      {isSelected && (
                        <>
                          <span className="um-card-bracket is-tl" aria-hidden="true" />
                          <span className="um-card-bracket is-tr" aria-hidden="true" />
                          <span className="um-card-bracket is-bl" aria-hidden="true" />
                          <span className="um-card-bracket is-br" aria-hidden="true" />
                        </>
                      )}

                      <span
                        className="um-market-cond-dot"
                        style={{ backgroundColor: condColor }}
                        aria-hidden="true"
                      />

                      <div className="um-market-card-stage">
                        <span className="um-market-card-shadow" aria-hidden="true" />
                        <img src={spriteUrl} alt={item.name} className="um-market-card-img" />
                      </div>

                      <div className="um-market-card-price">
                        <span className="um-price-sell">+Cr$ {sellPrice}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sleek Selected Item Detail Footer Strip */}
          <footer className="um-market-item-strip">
            {tradeMode === 'buy' && selectedOffer ? (
              <>
                <div className="um-strip-main">
                  <strong className="um-strip-name">{selectedOffer.name}</strong>
                  <span className="um-strip-sep">·</span>
                  <span className="um-strip-desc">{selectedOffer.summary}</span>
                </div>
                <div className="um-strip-meta">
                  <span>
                    Mochila {state.backpackInventory.length}/{capacity}
                  </span>
                  <span>·</span>
                  <span>Peças {state.parts}</span>
                  <span>·</span>
                  <span>Supr. {state.supplies}</span>
                </div>
              </>
            ) : tradeMode === 'sell' && selectedSellItem ? (
              <>
                <div className="um-strip-main">
                  <strong className="um-strip-name">{selectedSellItem.name}</strong>
                  <span className="um-strip-sep">·</span>
                  <span className="um-strip-desc">
                    Estado: {conditionLabels[selectedSellItem.condition]} · Origem:{' '}
                    {selectedSellItem.origin} · Oferta à vista:{' '}
                    <strong style={{ color: '#9CD672' }}>
                      Cr$ {getSellOfferPrice(selectedSellItem)}
                    </strong>
                  </span>
                </div>
                <div className="um-strip-meta">
                  <span>Duplo clique ou [E] para vender</span>
                </div>
              </>
            ) : (
              <span className="um-strip-desc">Selecione uma mercadoria para inspecionar.</span>
            )}
          </footer>
        </section>
      </div>

      {/* ===================================================================
          BOTTOM FULL-WIDTH INDUSTRIAL ACTION DOCK (EXACT REFERENCE BAR)
          =================================================================== */}
      <div className="um-market-bottom-dock">
        <div className="um-market-dock-inner">
          {/* [E] COMPRAR (or Confirm Sale when in Sell mode) */}
          <button
            type="button"
            className="um-market-dock-btn is-primary"
            onClick={() => handleBuySelected()}
            disabled={
              tradeMode === 'buy'
                ? !selectedOffer || isOfferOwned(selectedOffer)
                : !selectedSellItem
            }
          >
            <ShoppingCart size={16} />
            <span className="um-market-kbd">E</span>
            <span>
              {tradeMode === 'buy'
                ? selectedOffer && !isOfferOwned(selectedOffer)
                  ? `COMPRAR (Cr$ ${getDiscountedCost(selectedOffer.cost)})`
                  : 'COMPRAR'
                : selectedSellItem
                  ? `CONFIRMAR VENDA (+Cr$ ${getSellOfferPrice(selectedSellItem)})`
                  : 'COMPRAR'}
            </span>
          </button>

          {/* [R] VENDER */}
          <button
            type="button"
            className={`um-market-dock-btn ${tradeMode === 'sell' ? 'is-active-mode' : ''}`}
            onClick={handleToggleSellMode}
          >
            <ArrowLeftRight size={15} />
            <span className="um-market-kbd">R</span>
            <span>
              {tradeMode === 'sell'
                ? 'MODO COMPRA'
                : `VENDER (${state.backpackInventory.length})`}
            </span>
          </button>

          {/* [C] CONVERSAR */}
          <button type="button" className="um-market-dock-btn" onClick={handleConverse}>
            <MessageSquare size={15} />
            <span className="um-market-kbd">C</span>
            <span>CONVERSAR</span>
          </button>

          {/* [T] NEGOCIAR (-5% .. -15%) */}
          <button
            type="button"
            className={`um-market-dock-btn is-negotiate ${negotiated ? 'is-negotiated' : ''}`}
            onClick={handleNegotiate}
          >
            {negotiated ? <Check size={15} /> : <ArrowLeftRight size={15} />}
            <span className="um-market-kbd">T</span>
            <span>
              {negotiated ? `ACORDO (-${hagglePct}%)` : `NEGOCIAR (-${hagglePct}%)`}
            </span>
          </button>

          {/* [ESC] SAIR */}
          <button
            type="button"
            className="um-market-dock-btn is-exit"
            onClick={onClose}
          >
            <X size={15} />
            <span className="um-market-kbd">ESC</span>
            <span>SAIR</span>
          </button>
        </div>
      </div>
    </div>
  );
};
