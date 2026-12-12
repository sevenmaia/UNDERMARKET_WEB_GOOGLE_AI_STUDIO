import type { BulletinItem, ClientEncounter } from './types';

export interface DialogueChoice {
  id: string;
  label: string;
  hint?: string;
  nextNodeId: string | null;
  moodDelta?: number;
  grantParts?: number;
  costMoney?: number;
  minMood?: number;
  affinityDelta?: number;
  inviteToShop?: boolean;
  memoryNote?: string;
  repBonus?: number;
}

export interface DialogueNode {
  id: string;
  npcText: string;
  choices: DialogueChoice[];
}

export interface DialogueTopic {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  collectorOnly?: boolean;
  openerText: string;
  rootNodeId: string;
}

export function parseDialogueSegments(rawText: string): Array<{ text: string; isKeyword: boolean }> {
  const parts: Array<{ text: string; isKeyword: boolean }> = [];
  const regex = /<kw>(.*?)<\/kw>/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(rawText)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: rawText.substring(lastIndex, match.index), isKeyword: false });
    }
    parts.push({ text: match[1], isKeyword: true });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < rawText.length) {
    parts.push({ text: rawText.substring(lastIndex), isKeyword: false });
  }

  return parts;
}

export function isCollectorClient(client: ClientEncounter): boolean {
  return client.archetype.toLowerCase().includes('coletor');
}

export function getDialogueTopics(client: ClientEncounter): DialogueTopic[] {
  const isCollector = isCollectorClient(client);
  const totalOffer = client.items.reduce((s, e) => s + e.offerPrice, 0);

  const topics: DialogueTopic[] = [
    {
      id: 'demand',
      title: 'Demanda & O que você precisa',
      subtitle: client.mode === 'repair_request'
        ? 'Entender o defeito e a urgência do conserto'
        : client.mode === 'sell_to_shop'
          ? `Negociar o lote de sucata trazido (Cr$ ${totalOffer})`
          : 'Descobrir para que o cliente quer o item da vitrine',
      badge: 'Prioritário',
      openerText: `O que te traz ao Box dos Carvalhos hoje, ${client.name}? O que você está precisando?`,
      rootNodeId: 'demand_1',
    },
    {
      id: 'smalltalk',
      title: 'Movimento no Distrito 3',
      subtitle: 'Puxar assunto sobre os túneis, o mini trem e o box',
      openerText: `Como anda o movimento por aí hoje, ${client.name}?`,
      rootNodeId: 'smalltalk_1',
    },
    {
      id: 'rumors',
      title: 'Rumores e procura do dia',
      subtitle: 'Descobrir o que os moradores estão comprando mais',
      openerText: 'Tem ouvido alguma conversa sobre o que o pessoal tá procurando pelos corredores?',
      rootNodeId: 'rumors_1',
    },
    {
      id: 'craft',
      title: `Rotina de ${client.archetype}`,
      subtitle: 'Conversar sobre o trabalho e o estado dos equipamentos',
      openerText: `Como anda o trabalho como ${client.archetype.toLowerCase()} ultimamente?`,
      rootNodeId: 'craft_1',
    },
  ];

  if (isCollector) {
    topics.push(
      {
        id: 'collector_products',
        title: 'Produtos da superfície',
        subtitle: 'Falar sobre achados, conservação e itens em alta lá fora',
        badge: 'Coletor',
        collectorOnly: true,
        openerText: 'Esses produtos que vocês trazem da superfície ainda têm bastante coisa inteira por dentro?',
        rootNodeId: 'collector_products_1',
      },
      {
        id: 'collector_scrap',
        title: 'Pedir peças de sucata',
        subtitle: 'Tentar conseguir peças soltas para consertar equipamentos na bancada',
        badge: 'Peças',
        collectorOnly: true,
        openerText: 'Na subida sobrou alguma peça solta de sucata que dê pra usar em consertos aqui na bancada?',
        rootNodeId: 'collector_scrap_1',
      },
    );
  }

  return topics;
}

export function getDialogueNode(
  nodeId: string,
  client: ClientEncounter,
  bulletin: BulletinItem,
): DialogueNode | null {
  const isCollector = isCollectorClient(client);

  switch (nodeId) {
    // 0. O que o cliente quer / Demanda do Cliente (como na imagem de referência)
    case 'demand_1': {
      const firstItem = client.items[0]?.item;
      const itemName = firstItem?.name || 'SENSORES';
      const offer = client.items.reduce((s, e) => s + e.offerPrice, 0);

      const npcText =
        client.mode === 'repair_request' || isCollector
          ? `PRECISO DESTES <kw>${itemName.toUpperCase()}</kw> CONSERTADOS, E RÁPIDO. OS <kw>SAQUEADORES</kw> DO SUBMUNDO ESTÃO SE APROXIMANDO.`
          : client.mode === 'sell_to_shop'
            ? `Trouxe um lote de <kw>${itemName.toUpperCase()}</kw> recuperado dos túneis escuros. Preciso de <kw>Cr$ ${offer}</kw> em dinheiro vivo pra pagar o passe do elevador.`
            : `Vi este equipamento na sua vitrine. Minha equipe no Distrito 3 precisa dele antes que comecem os cortes de energia.`;

      return {
        id: 'demand_1',
        npcText,
        choices: [
          {
            id: 'd_price',
            label: `QUANTO VOCÊ ESTÁ PAGANDO? [Cr$ ${offer > 0 ? offer : ''}]`,
            hint: 'Focar na proposta financeira e na margem de lucro',
            moodDelta: 2,
            nextNodeId: 'demand_price',
          },
          {
            id: 'd_promise',
            label: 'VOU DAR UMA OLHADA, MAS SEM PROMESSAS.',
            hint: '+5% Humor · Demonstra cautela e seriedade profissional',
            moodDelta: 5,
            nextNodeId: 'demand_inspect',
          },
          {
            id: 'd_danger',
            label: 'SAQUEADORES? DE ONDE VOCÊ TIROU ESSE EQUIPAMENTO?',
            hint: '+4% Humor · Investiga a procedência e os perigos da rota',
            moodDelta: 4,
            nextNodeId: 'demand_origin',
          },
        ],
      };
    }

    case 'demand_price': {
      const offer = client.items.reduce((s, e) => s + e.offerPrice, 0);
      return {
        id: 'demand_price',
        npcText: `Estou colocando <kw>Cr$ ${offer}</kw> na mesa. Se o trabalho for de primeira e não quebrar no primeiro solavanco, podemos fechar negócio regular toda semana.`,
        choices: [
          {
            id: 'dp_accept_deal',
            label: 'O preço parece razoável. Deixe na bancada que vou avaliar.',
            hint: '+4% Humor · Avançar para negociação',
            moodDelta: 4,
            nextNodeId: null,
          },
          {
            id: 'dp_bargain_hint',
            label: 'Com o risco dessas peças, meu preço normal seria mais alto, mas posso fazer uma exceção.',
            hint: '+2% Humor · Prepara terreno para barganha favorável',
            moodDelta: 2,
            nextNodeId: null,
          },
        ],
      };
    }

    case 'demand_inspect':
      return {
        id: 'demand_inspect',
        npcText:
          'Justo. Gosto de quem não promete milagres antes de abrir a carcaça. O importante é o circuito estar soldado e sem curto-circuito.',
        choices: [
          {
            id: 'di_tools',
            label: 'Tenho ferro de solda e peças originais na bancada. Vai ficar seguro.',
            hint: '+5% Humor · Inspira confiança',
            moodDelta: 5,
            nextNodeId: null,
          },
          {
            id: 'di_ready',
            label: 'Coloque na bandeja de inspeção. Vamos aos números.',
            hint: '+2% Humor · Ir para fechamento',
            moodDelta: 2,
            nextNodeId: null,
          },
        ],
      };

    case 'demand_origin':
      return {
        id: 'demand_origin',
        npcText:
          'Subi perto do poço de exaustão do <kw>Setor Leste</kw>. Os remanescentes e batedores ainda rondam os trilhos antigos. Esse sensor salvou minha pele duas vezes lá fora.',
        choices: [
          {
            id: 'do_respect',
            label: 'Você teve sorte de escapar com isso intacto. Vou cuidar bem dele.',
            hint: '+6% Humor · Ganha respeito do coletor',
            moodDelta: 6,
            nextNodeId: null,
          },
          {
            id: 'do_parts',
            label: 'Se tiver componentes extras ou carcaças quebradas da expedição, compro como sucata.',
            hint: '+3% Humor · Abre porta para peças',
            moodDelta: 3,
            nextNodeId: null,
          },
        ],
      };

    // 1. Movimento no Distrito 3
    case 'smalltalk_1':
      return {
        id: 'smalltalk_1',
        npcText:
          client.name === 'Beto'
            ? 'A obra do mini trem ali no Distrito 3 tá levantando poeira, mas quando ligar com o Distrito 4 vai passar gente o dia inteiro na frente desse box.'
            : client.name === 'Seu Valter'
              ? 'Seu avô mantinha essa bancada sempre acesa, mesmo nos dias de racionamento. Dá gosto ver o box aberto de novo.'
              : client.name === 'Nadia'
                ? 'Hoje os corredores estão lotados entre o bar e o ferro-velho. Parei aqui um segundo pra respirar fora do empurra-empurra.'
                : 'Lá fora o calor tá pesado como sempre. Entrar num box iluminado e organizado aqui no Distrito 3 já dá outro ânimo.',
        choices: [
          {
            id: 'st_warm',
            label: 'Tô tentando honrar o box do meu avô e manter o atendimento justo.',
            hint: '+6% Humor',
            moodDelta: 6,
            nextNodeId: 'smalltalk_2a',
          },
          {
            id: 'st_train',
            label: 'Quando o mini trem abrir até o Distrito 4, você acha que muda o comércio?',
            hint: '+4% Humor',
            moodDelta: 4,
            nextNodeId: 'smalltalk_2b',
          },
          {
            id: 'st_rush',
            label: 'Entendi. Vamos direto pros negócios então?',
            hint: '-2% Humor',
            moodDelta: -2,
            nextNodeId: null,
          },
        ],
      };

    case 'smalltalk_2a':
      return {
        id: 'smalltalk_2a',
        npcText:
          'Isso corre rápido pelos túneis. Comerciante que avalia direito e não tenta passar a perna vira referência no distrito.',
        choices: [
          {
            id: 'st_2a_done',
            label: 'Pode contar com honestidade por aqui sempre.',
            hint: '+3% Humor · Encerrar assunto',
            moodDelta: 3,
            nextNodeId: null,
          },
          {
            id: 'st_2a_shop',
            label: 'E o que faz um cliente voltar sempre na mesma loja pra você?',
            hint: '+3% Humor',
            moodDelta: 3,
            nextNodeId: 'smalltalk_3',
          },
        ],
      };

    case 'smalltalk_2b':
      return {
        id: 'smalltalk_2b',
        npcText:
          'Com certeza. Vai chegar gente da praça do Distrito 4 procurando ferramenta revisada, rádio limpo e coisa com garantia.',
        choices: [
          {
            id: 'st_2b_done',
            label: 'Bom saber, vou deixar a vitrine pronta pra isso.',
            hint: '+3% Humor · Encerrar assunto',
            moodDelta: 3,
            nextNodeId: null,
          },
        ],
      };

    case 'smalltalk_3':
      return {
        id: 'smalltalk_3',
        npcText:
          'Item bem limpo, preço claro e conversar sem pressa. Já faz metade do negócio fechado.',
        choices: [
          {
            id: 'st_3_done',
            label: 'Anotado. Obrigado pela dica!',
            hint: '+2% Humor · Encerrar assunto',
            moodDelta: 2,
            nextNodeId: null,
          },
        ],
      };

    // 2. Rumores e procura do dia
    case 'rumors_1':
      return {
        id: 'rumors_1',
        npcText: `Pelo que comentaram perto da Doca, ${bulletin.headline.toLowerCase()}. Muita gente tá disposta a pagar melhor por causa disso.`,
        choices: [
          {
            id: 'rm_detail',
            label: `E quanto exatamente isso valoriza a categoria ${bulletin.affectedCategory}?`,
            hint: '+4% Humor · Detalhe do boletim',
            moodDelta: 4,
            nextNodeId: 'rumors_2a',
          },
          {
            id: 'rm_other',
            label: 'E tem mais alguma coisa em falta nos outros boxes?',
            hint: '+4% Humor',
            moodDelta: 4,
            nextNodeId: 'rumors_2b',
          },
        ],
      };

    case 'rumors_2a':
      return {
        id: 'rumors_2a',
        npcText: `${bulletin.explanation} Se você tiver algo dessa linha revisado na bancada, não entregue barato.`,
        choices: [
          {
            id: 'rm_2a_done',
            label: 'Valeu pela informação, vou ficar de olho nos valores.',
            hint: '+2% Humor · Encerrar assunto',
            moodDelta: 2,
            nextNodeId: null,
          },
        ],
      };

    case 'rumors_2b':
      return {
        id: 'rumors_2b',
        npcText:
          'Peça de reposição sempre some rápido. Quem consegue consertar aparelho quebrado em vez de só revender sucata sai bem na frente.',
        choices: [
          {
            id: 'rm_2b_done',
            label: 'Faz todo sentido. Vou reforçar minha bancada.',
            hint: '+2% Humor · Encerrar assunto',
            moodDelta: 2,
            nextNodeId: null,
          },
        ],
      };

    // 3. Rotina & Ofício
    case 'craft_1':
      return {
        id: 'craft_1',
        npcText: isCollector
          ? 'Subir com traje térmico cansa bastante. Cada minuto lá fora exige escolher rápido o que cabe na mochila entre aparelhos inteiros e sucata.'
          : client.name === 'Beto'
            ? 'Passo o turno todo checando relés e fiação oxidada pela umidade do subsolo. Qualquer rádio com solda firme salva um turno inteiro.'
            : client.name === 'Seu Valter'
              ? 'Catalogo objetos antigos de antes dos abrigos. Às vezes um arranhão original conta mais história do que uma carcaça trocada.'
              : 'Cruzo três setores por dia carregando mensagens. Se o equipamento falha no túnel escuro, ninguém completa a entrega.',
        choices: [
          {
            id: 'cr_respect',
            label: 'Trabalho pesado o de vocês. Deve render boas histórias nos corredores.',
            hint: '+6% Humor',
            moodDelta: 6,
            nextNodeId: 'craft_2a',
          },
          {
            id: 'cr_tip',
            label: 'E o que você observa primeiro quando olha um equipamento usado?',
            hint: '+4% Humor',
            moodDelta: 4,
            nextNodeId: 'craft_2b',
          },
        ],
      };

    case 'craft_2a':
      return {
        id: 'craft_2a',
        npcText:
          'Rende sim — e cria parceria boa com quem sabe valorizar o que chega até aqui embaixo.',
        choices: [
          {
            id: 'cr_2a_done',
            label: 'Sempre que precisar passar por aqui, a porta tá aberta.',
            hint: '+3% Humor · Encerrar assunto',
            moodDelta: 3,
            nextNodeId: null,
          },
        ],
      };

    case 'craft_2b':
      return {
        id: 'craft_2b',
        npcText: client.prefersOriginal
          ? 'Primeiro bato a lupa no lacre pra ver se não foi adulterado. Em relíquia antiga, manter a originalidade conta muito.'
          : 'Primeiro vejo a carcaça com a lupa, depois checo se o circuito interno precisa de solda ou troca de peça. Item restaurado dobra de confiança.',
        choices: [
          {
            id: 'cr_2b_done',
            label: 'Boa dica! Vou sempre conferir com a lupa antes.',
            hint: '+2% Humor · Encerrar assunto',
            moodDelta: 2,
            nextNodeId: null,
          },
        ],
      };

    // 4. Coletor: Produtos da superfície
    case 'collector_products_1':
      return {
        id: 'collector_products_1',
        npcText:
          'Olha, lá fora o calor e a poeira castigam a carcaça, então quase tudo volta sujo ou com defeito. Mas muita coisa ainda tem circuito recuperável se você tiver ferramenta.',
        choices: [
          {
            id: 'cp_faults',
            label: 'Vale mais a pena comprar barato pra consertar aqui na bancada?',
            hint: '+5% Humor',
            moodDelta: 5,
            nextNodeId: 'collector_products_2a',
          },
          {
            id: 'cp_rare',
            label: 'Vocês costumam achar muita coisa adulterada ou sem lacre?',
            hint: '+4% Humor',
            moodDelta: 4,
            nextNodeId: 'collector_products_2b',
          },
        ],
      };

    case 'collector_products_2a':
      return {
        id: 'collector_products_2a',
        npcText:
          'Com certeza. Um aparelho avariado vale pouco no estado atual, mas depois de passar pelo reparo com peça certa o preço de mercado sobe bem — é assim que o ferro-velho e as lojas lucram.',
        choices: [
          {
            id: 'cp_2a_careful',
            label: 'E dá pra saber antes quanto vou gastar no conserto?',
            hint: '+3% Humor',
            moodDelta: 3,
            nextNodeId: 'collector_products_3',
          },
          {
            id: 'cp_2a_done',
            label: 'Show, vou usar isso pra avaliar melhor meus lucros.',
            hint: '+2% Humor · Encerrar assunto',
            moodDelta: 2,
            nextNodeId: null,
          },
        ],
      };

    case 'collector_products_2b':
      return {
        id: 'collector_products_2b',
        npcText:
          'Às vezes aparece peça remendada de qualquer jeito em abrigo abandonado. Passando a lupa você vê o lacre na hora e já desconta no valor.',
        choices: [
          {
            id: 'cp_2b_done',
            label: 'Boa, ninguém aqui quer pagar caro por peça adulterada.',
            hint: '+2% Humor · Encerrar assunto',
            moodDelta: 2,
            nextNodeId: null,
          },
        ],
      };

    case 'collector_products_3':
      return {
        id: 'collector_products_3',
        npcText:
          'Dá sim: bate a lupa, soma o custo estimado da peça ou solda com o que você vai me pagar, e compara com quanto ele vale consertado.',
        choices: [
          {
            id: 'cp_3_done',
            label: 'Perfeito! Assim não corro risco de sair no prejuízo.',
            hint: '+2% Humor · Encerrar assunto',
            moodDelta: 2,
            nextNodeId: null,
          },
        ],
      };

    // 5. Coletor: Pedir peças de sucata para conserto
    case 'collector_scrap_1':
      if (client.scrapClaimed) {
        return {
          id: 'collector_scrap_1',
          npcText:
            'Já passei tudo que tinha sobrando de peça solta na mochila hoje. Na próxima subida eu separo mais sucata pra você!',
          choices: [
            {
              id: 'cs_already_done',
              label: 'Combinado, já ajudou demais hoje!',
              nextNodeId: null,
            },
          ],
        };
      }
      return {
        id: 'collector_scrap_1',
        npcText:
          'Voltei com uns parafusos, bobinas e conectores soltos no fundo da mochila. Não é item de vitrine, mas serve pra consertar equipamento na bancada. O que você propõe?',
        choices: [
          {
            id: 'cs_ask_free',
            label: 'Tô começando o box e com caixa curto. Dá pra fortalecer com 1 ou 2 peças na parceria?',
            hint: client.mood >= 65 ? 'Humor bom (>=65%): recebe +2 Peças!' : 'Requer Humor >= 65%',
            minMood: 65,
            moodDelta: 4,
            grantParts: 2,
            nextNodeId: 'collector_scrap_free_ok',
          },
          {
            id: 'cs_offer_12',
            label: 'Te dou Cr$ 12 agora por 2 peças soltas dessa sucata — bem mais leve pra você carregar.',
            hint: 'Pagar Cr$ 12 → Receber +2 Peças',
            costMoney: 12,
            grantParts: 2,
            moodDelta: 5,
            nextNodeId: 'collector_scrap_bought',
          },
          {
            id: 'cs_chat_first',
            label: 'Só queria saber se você costuma guardar sucata sobressalente. Depois a gente vê isso.',
            hint: '+4% Humor · Não pedir agora',
            moodDelta: 4,
            nextNodeId: 'collector_scrap_later',
          },
        ],
      };

    case 'collector_scrap_free_ok':
      return {
        id: 'collector_scrap_free_ok',
        npcText:
          'Pelo papo franco e pelo respeito no balcão, toma essas 2 peças soltas de sucata. Usa na bancada pra salvar uns rádios e traz movimento pro setor!',
        choices: [
          {
            id: 'cs_free_thanks',
            label: 'Valeu mesmo! Quando precisar vender achados novos, passa direto aqui.',
            hint: '+3% Humor · Encerrar assunto',
            moodDelta: 3,
            nextNodeId: null,
          },
        ],
      };

    case 'collector_scrap_low_mood':
      return {
        id: 'collector_scrap_low_mood',
        npcText:
          'Calma lá — a gente mal trocou duas palavras e o clima ainda tá meio seco pra eu sair doando peça da subida. Se quiser, posso fazer por Cr$ 12 ou a gente conversa mais primeiro.',
        choices: [
          {
            id: 'cs_retry_buy',
            label: 'Fechado, então pago Cr$ 12 pelas 2 peças de sucata.',
            hint: 'Pagar Cr$ 12 → +2 Peças',
            costMoney: 12,
            grantParts: 2,
            moodDelta: 5,
            nextNodeId: 'collector_scrap_bought',
          },
          {
            id: 'cs_retry_later',
            label: 'Justo! Vamos conversar sobre outra coisa antes então.',
            hint: '+3% Humor · Voltar aos assuntos',
            moodDelta: 3,
            nextNodeId: null,
          },
        ],
      };

    case 'collector_scrap_bought':
      return {
        id: 'collector_scrap_bought',
        npcText:
          'Feito! Cr$ 12 bem pagos e menos ferro na mochila. Coloquei as 2 peças no seu estoque de reparo.',
        choices: [
          {
            id: 'cs_bought_done',
            label: 'Excelente negócio, vão direto pra bancada.',
            hint: 'Encerrar assunto',
            nextNodeId: null,
          },
        ],
      };

    case 'collector_scrap_later':
      return {
        id: 'collector_scrap_later',
        npcText:
          'Guardo sim, sempre sobra alguma coisa no fundo da bolsa. Se a gente se acertar bem na conversa ou você quiser pagar um simbólico, é só chamar.',
        choices: [
          {
            id: 'cs_later_done',
            label: 'Beleza, bom saber disso!',
            nextNodeId: null,
          },
        ],
      };

    // ==========================================
    // DIÁLOGOS DE RUA (STREET NPCS)
    // ==========================================

    // 1. Lisa Muller (Moradora em passeio comercial)
    case 'lisa_root':
      return {
        id: 'lisa_root',
        npcText:
          'Oi! Você é o neto do Seu Carvalho, né? Vi que o Box 07 reabriu. O Distrito 3 precisa de gente séria consertando as coisas sem cobrar o olho da cara.',
        choices: [
          {
            id: 'lisa_shop',
            label: 'Sou eu sim! Se precisar de qualquer reparo em rádio ou ferramenta, passe lá.',
            hint: 'Convidar Lisa para a loja (+12 Afinidade)',
            moodDelta: 4,
            affinityDelta: 12,
            inviteToShop: true,
            memoryNote: 'Convidou Lisa Muller na rua para conhecer o Box 07. Ela tem peças para consertar.',
            nextNodeId: 'lisa_shop_node',
          },
          {
            id: 'lisa_tips',
            label: 'Como está o movimento pela galeria hoje?',
            hint: 'Saber sobre o movimento do comércio (+5 Afinidade)',
            moodDelta: 2,
            affinityDelta: 5,
            memoryNote: 'Conversou com Lisa sobre o movimento e as novidades comerciais do Distrito 3.',
            nextNodeId: 'lisa_tips_node',
          },
          {
            id: 'lisa_leave',
            label: 'Preciso voltar ao trabalho agora. Até mais, Lisa!',
            nextNodeId: null,
          },
        ],
      };

    case 'lisa_shop_node':
      return {
        id: 'lisa_shop_node',
        npcText:
          'Com certeza! Tenho um aquecedor de água com a bobina chiando em casa. Qualquer dia desses levo na sua bancada.',
        choices: [
          {
            id: 'lisa_done',
            label: 'Será um prazer atender. Até logo!',
            nextNodeId: null,
          },
        ],
      };

    case 'lisa_tips_node':
      return {
        id: 'lisa_tips_node',
        npcText:
          'A lanchonete ao lado da galeria tá cheia. Dizem que os coletores trouxeram baterias recarregáveis lá de cima e o pessoal do ferro-velho tá disputando.',
        choices: [
          {
            id: 'lisa_tips_done',
            label: 'Obrigado pela dica, Lisa!',
            nextNodeId: null,
          },
        ],
      };

    // 2. Marcus (Coletor de Sucata em circulação)
    case 'marcus_root':
      return {
        id: 'marcus_root',
        npcText:
          'Respira fundo garoto... Carregar 30 quilos de sucata pelas escadarias de exaustão não é pra qualquer um. O calor lá fora tá infernal.',
        choices: [
          {
            id: 'marcus_loot',
            label: 'Trouxe alguma peça de valor hoje, Marcus? Passa lá no Box 07!',
            hint: 'Convidar Marcus a trazer seus lotes (+15 Afinidade)',
            moodDelta: 4,
            affinityDelta: 15,
            inviteToShop: true,
            memoryNote: 'Combinou com Marcus de trazer peças e circuitos da superfície para o Box 07.',
            nextNodeId: 'marcus_loot_node',
          },
          {
            id: 'marcus_safety',
            label: 'Ouvi dizer que ainda tem saqueadores perto das antigas tuneladoras.',
            hint: 'Checar perigos dos setores externos (+8 Afinidade)',
            moodDelta: 4,
            affinityDelta: 8,
            memoryNote: 'Discutiu rotas de segurança e saqueadores com Marcus.',
            nextNodeId: 'marcus_safety_node',
          },
          {
            id: 'marcus_bye',
            label: 'Bom descanso, Marcus. Cuidado com o peso.',
            nextNodeId: null,
          },
        ],
      };

    case 'marcus_loot_node':
      return {
        id: 'marcus_loot_node',
        npcText:
          'Achei uns circuitos militares e placas solares antigas. Deixei um lote no ferro-velho e passei na sua loja mais cedo. O que você consertar bem, o pessoal compra na hora.',
        choices: [
          {
            id: 'marcus_loot_done',
            label: 'Vou caprichar na solda. Valeu, Marcus!',
            nextNodeId: null,
          },
        ],
      };

    case 'marcus_safety_node':
      return {
        id: 'marcus_safety_node',
        npcText:
          'Tem sim. Ninguém sobe desarmado ou sem respirador com filtro duplo. Quem vai pro norte volta com a roupa cheia de fuligem.',
        choices: [
          {
            id: 'marcus_safety_done',
            label: 'Fique seguro por lá. Até mais.',
            nextNodeId: null,
          },
        ],
      };

    // 3. Guarda Distrital (Sgt. Braga - Posto Fixo de Sentinela)
    case 'guarda_root':
      return {
        id: 'guarda_root',
        npcText:
          'Atenção, cidadão. Posto de vigilância do <kw>ELEVADOR CENTRAL</kw>. Mantenha as galerias desobstruídas e não carregue sucata com radiação não declarada.',
        choices: [
          {
            id: 'guarda_orders',
            label: 'Tudo tranquilo na segurança do Distrito 3 hoje, Sargento?',
            hint: 'Demonstrar disciplina (+12 Afinidade)',
            moodDelta: 3,
            affinityDelta: 12,
            memoryNote: 'Mostrou cooperação e respeito aos horários de patrulha do Sgt. Braga no Elevador.',
            nextNodeId: 'guarda_orders_node',
          },
          {
            id: 'guarda_lower',
            label: 'Ouvi boatos de protestos por causa de cortes de água no Distrito 6...',
            hint: 'Investigar revoltas nos níveis inferiores (+6 Afinidade)',
            moodDelta: 2,
            affinityDelta: 6,
            memoryNote: 'Conversou com o Sargento sobre os cortes de água no D6.',
            nextNodeId: 'guarda_lower_node',
          },
          {
            id: 'guarda_salute',
            label: 'Entendido, Sargento. Bom serviço na guarda.',
            nextNodeId: null,
          },
        ],
      };

    case 'guarda_orders_node':
      return {
        id: 'guarda_orders_node',
        npcText:
          'Por enquanto estável. Mas com a sobrecarga na subestação, o Administrador Geral pediu reforço nas portas dos elevadores. Esteja com sua loja fechada antes do toque das 22h.',
        choices: [
          {
            id: 'guarda_orders_done',
            label: 'Pode deixar, fecho no horário. Obrigado.',
            nextNodeId: null,
          },
        ],
      };

    case 'guarda_lower_node':
      return {
        id: 'guarda_lower_node',
        npcText:
          'Os níveis inferiores sempre sofrem quando a Dessalinizadora reduz potência. A elite do Distrito 2 não gosta de barulho, então mandaram patrulhas pro D6 conter o tumulto.',
        choices: [
          {
            id: 'guarda_lower_done',
            label: 'Espero que a água volte logo por lá.',
            nextNodeId: null,
          },
        ],
      };

    // 4. Mendigo do Subsolo (Tião da Sucata - Posto Fixo nos Tubos de Vapor)
    case 'mendigo_root':
      return {
        id: 'mendigo_root',
        npcText:
          'E aí, jovem Carvalho... O vapor desse duto é o que mantém minhas juntas funcionando. Tem <kw>Cr$ 5</kw> sobrando no bolso pra um velho pioneiro da guerra?',
        choices: [
          {
            id: 'mendigo_give',
            label: 'Tome Cr$ 5. Vá comprar uma sopa quente na Dona Marlene.',
            hint: '-Cr$ 5 · +12 Reputação · +25 Afinidade com Tião',
            costMoney: 5,
            moodDelta: 8,
            affinityDelta: 25,
            repBonus: 12,
            memoryNote: 'Doou Cr$ 5 para Tião comprar sopa nos tubos de vapor. Ele revelou macetes de sucata.',
            nextNodeId: 'mendigo_thanks_node',
          },
          {
            id: 'mendigo_story',
            label: 'Você lembra do meu avô na época em que abriram esses túneis?',
            hint: 'Conversar sobre a história da família Carvalho (+10 Afinidade)',
            moodDelta: 4,
            affinityDelta: 10,
            memoryNote: 'Ouviu de Tião histórias sobre seu avô Carvalho reforçando as galerias em 2038.',
            nextNodeId: 'mendigo_story_node',
          },
          {
            id: 'mendigo_pass',
            label: 'O dinheiro tá curto hoje, Tião. Fica pra próxima.',
            nextNodeId: null,
          },
        ],
      };

    case 'mendigo_thanks_node':
      return {
        id: 'mendigo_thanks_node',
        npcText:
          'Deus te abençoe, menino! Seu avô tinha o mesmo coração bom. Escuta um conselho: os conectores de cobre oxidado do ferro-velho limpam fácil com álcool isopropílico. Não pague caro neles!',
        choices: [
          {
            id: 'mendigo_thanks_done',
            label: 'Obrigado pelo conselho, Tião! Fique aquecido.',
            nextNodeId: null,
          },
        ],
      };

    case 'mendigo_story_node':
      return {
        id: 'mendigo_story_node',
        npcText:
          'O velho Carvalho operava as tuneladoras militares em 2038. Quando os bombardeios sacudiam a terra, era ele quem reforçava os pilares de concreto pra abóbada não cair na nossa cabeça.',
        choices: [
          {
            id: 'mendigo_story_done',
            label: 'É uma honra carregar o nome dele. Até mais, Tião.',
            nextNodeId: null,
          },
        ],
      };

    // 5. Dona Marlene (Vendedora de Comida na Praça Central)
    case 'vendedora_root':
      return {
        id: 'vendedora_root',
        npcText:
          'Caldo de peixe e raízes fresquinho das caravanas de <kw>Lago Verde</kw>! Nada daquela massa seca de insetos que o laboratório vende. Quer uma concha quentinha?',
        choices: [
          {
            id: 'vendedora_lake',
            label: 'As caravanas de Lago Verde estão chegando no prazo?',
            hint: 'Saber notícias sobre a cidade vizinha (+8 Afinidade)',
            moodDelta: 3,
            affinityDelta: 8,
            memoryNote: 'Conversou com Dona Marlene sobre as caravanas de alimentos de Lago Verde.',
            nextNodeId: 'vendedora_lake_node',
          },
          {
            id: 'vendedora_crowd',
            label: 'O movimento da praça tá animado hoje, Dona Marlene!',
            hint: 'Elogiar o comércio e o trabalho dela (+10 Afinidade)',
            moodDelta: 4,
            affinityDelta: 10,
            memoryNote: 'Elogiou a comida e a alegria da barraca de Dona Marlene na praça.',
            nextNodeId: 'vendedora_crowd_node',
          },
          {
            id: 'vendedora_leave',
            label: 'O cheiro tá ótimo, mas preciso voltar pra bancada. Até mais!',
            nextNodeId: null,
          },
        ],
      };

    case 'vendedora_lake_node':
      return {
        id: 'vendedora_lake_node',
        npcText:
          'Estão sim! O escambo entre Nova Liberdade e Lago Verde é o que mantém nosso estômago cheio. Se as comportas de drenagem quebrarem, a gente só come frango sintético.',
        choices: [
          {
            id: 'vendedora_lake_done',
            label: 'Que o escambo continue firme! Bom trabalho, Dona Marlene.',
            nextNodeId: null,
          },
        ],
      };

    case 'vendedora_crowd_node':
      return {
        id: 'vendedora_crowd_node',
        npcText:
          'Tá sim! Toda tarde junta um pessoal em volta da estátua dos pioneiros pra negociar peças e notícias do rádio. Dá gosto de ver a cidade viva.',
        choices: [
          {
            id: 'vendedora_crowd_done',
            label: 'Verdade. Até mais, Dona Marlene!',
            nextNodeId: null,
          },
        ],
      };

    // 6. Júlia (Frequentadora do Bar)
    case 'julia_root':
      return {
        id: 'julia_root',
        npcText:
          'Depois de dez horas operando torno mecânico, só um copo d’água gelada ou uma cerveja no Bar dos Coletores pra tirar a graxa da garganta.',
        choices: [
          {
            id: 'julia_invite',
            label: 'Estou reabrindo o Box 07 dos Carvalhos! Se precisar de peças ou conserto, passa lá no meu balcão.',
            hint: 'Convidar Júlia para ser cliente (+18 Afinidade · Cliente Fiel)',
            moodDelta: 6,
            affinityDelta: 18,
            inviteToShop: true,
            memoryNote: 'Convidou Júlia na rua para conhecer o Box 07. Ela prometeu visitar para conferir a vitrine.',
            nextNodeId: 'julia_invite_node',
          },
          {
            id: 'julia_bar_chat',
            label: 'O bar fica bem movimentado no fim da tarde, né?',
            hint: 'Puxar assunto sobre o bar (+6 Afinidade)',
            moodDelta: 3,
            affinityDelta: 6,
            memoryNote: 'Conversou com Júlia sobre a rotina pós-expediente no Bar dos Coletores.',
            nextNodeId: 'julia_bar_node',
          },
          {
            id: 'julia_leave',
            label: 'Bom descanso, Júlia!',
            nextNodeId: null,
          },
        ],
      };

    case 'julia_invite_node':
      return {
        id: 'julia_invite_node',
        npcText:
          'O Box 07 dos Carvalhos?! Caramba, eu lembro do seu avô consertando válvulas e rádios militares quando eu era pequena. Pode deixar! Assim que largar o torno no turno da tarde, dou uma passada lá pra ver o que você tem na vitrine.',
        choices: [
          {
            id: 'julia_invite_done',
            label: 'Combinado, Júlia! As portas estarão abertas.',
            nextNodeId: null,
          },
        ],
      };

    case 'julia_bar_node':
      return {
        id: 'julia_bar_node',
        npcText:
          'Lota de coletores contando mentiras sobre o tamanho das carcaças que acharam lá fora. Mas o ambiente é bom e toca rádio de onda curta a noite toda.',
        choices: [
          {
            id: 'julia_bar_done',
            label: 'Quem sabe eu passo lá mais tarde. Até mais!',
            nextNodeId: null,
          },
        ],
      };

    // 7. Maria (Comerciante perto do Bar)
    case 'maria_root':
      return {
        id: 'maria_root',
        npcText:
          'Esperando a abertura do Bar dos Coletores pra negociar um carregamento de válvulas e sensores que veio do D4. Você é o novo técnico do Box 07, não é?',
        choices: [
          {
            id: 'maria_shop_partner',
            label: 'Sou eu sim! Estou restaurando peças e abastecendo a vitrine. Passa lá no box pra gente trocar mercadoria!',
            hint: 'Propor parceria comercial (+20 Afinidade · Parceira de negócios)',
            moodDelta: 5,
            affinityDelta: 20,
            inviteToShop: true,
            memoryNote: 'Conversou com Maria perto do bar. Combinaram de negociar válvulas e circuitos raros no Box 07.',
            nextNodeId: 'maria_partner_node',
          },
          {
            id: 'maria_bar_rumors',
            label: 'O que rola de mais interessante nas noites do bar?',
            hint: 'Saber sobre contatos noturnos (+7 Afinidade)',
            moodDelta: 3,
            affinityDelta: 7,
            memoryNote: 'Maria comentou sobre contrabandistas e técnicos que frequentam o bar à noite.',
            nextNodeId: 'maria_rumors_node',
          },
          {
            id: 'maria_bye',
            label: 'Boa sorte com a carga, Maria. Até mais!',
            nextNodeId: null,
          },
        ],
      };

    case 'maria_partner_node':
      return {
        id: 'maria_partner_node',
        npcText:
          'Gostei da atitude. Comerciante que tem iniciativa não passa fome no subsolo. Assim que eu descarregar no armazém, levo umas peças raras na sua bancada.',
        choices: [
          {
            id: 'maria_partner_done',
            label: 'Negócio fechado, Maria! Te vejo no balcão.',
            nextNodeId: null,
          },
        ],
      };

    case 'maria_rumors_node':
      return {
        id: 'maria_rumors_node',
        npcText:
          'Coletores que voltam da superfície trazem joias de titânio e módulos industriais. Quem tem dinheiro vivo ou solda nova faz fortuna aqui dentro.',
        choices: [
          {
            id: 'maria_rumors_done',
            label: 'Informação valiosa. Obrigado, Maria!',
            nextNodeId: null,
          },
        ],
      };

    // 8. Lúcia (Doca de Lago Verde)
    case 'lucia_root':
      return {
        id: 'lucia_root',
        npcText:
          'Os barcos de carga acabaram de atracar no poço sul. Trazendo peixe salgado e filtros de carvão ativado. Se você precisa de suprimentos, a doca é o lugar certo.',
        choices: [
          {
            id: 'lucia_invite',
            label: 'Se conseguir peças mecânicas ou relíquias nas barcaças, traga para o Box 07. Eu compro!',
            hint: 'Convidar Lúcia para negociar no box (+12 Afinidade)',
            moodDelta: 4,
            affinityDelta: 12,
            inviteToShop: true,
            memoryNote: 'Convidou Lúcia da Doca a trazer sucatas fluviais e filtros para o Box 07.',
            nextNodeId: null,
          },
          {
            id: 'lucia_doca_chat',
            label: 'Vou dar uma olhada nos suprimentos da doca. Valeu, Lúcia!',
            nextNodeId: null,
          },
        ],
      };

    // 9. João (Lixão do D03)
    case 'joao_root':
      return {
        id: 'joao_root',
        npcText:
          'O que a elite do Distrito 2 joga fora no duto de descarte, eu separo aqui no lixão. Às vezes acho bobinas de cobre e relés intactos.',
        choices: [
          {
            id: 'joao_invite',
            label: 'João, se achar componentes eletrônicos inteiros, traga no Box 07. Pago justo por sucata boa.',
            hint: 'Convidar João a fornecer peças (+14 Afinidade)',
            moodDelta: 5,
            affinityDelta: 14,
            inviteToShop: true,
            memoryNote: 'Acertou com João do Lixão a compra de bobinas e fios reaproveitáveis.',
            nextNodeId: null,
          },
          {
            id: 'joao_trash_chat',
            label: 'Lixo de uns é riqueza de outros na nossa bancada. Bom trabalho, João!',
            nextNodeId: null,
          },
        ],
      };

    default:
      return null;
  }
}

export interface StreetNpcProfile {
  id: string;
  name: string;
  profession: string;
  district: string;
  x: number;
  coatColor: string;
  skinColor: string;
  expression: 'neutral' | 'happy' | 'suspicious' | 'tired' | 'surprised';
  rootNodeId: string;
}

export const STREET_NPCS: StreetNpcProfile[] = [
  // NPCs em movimento
  {
    id: 'lisa_muller',
    name: 'Lisa Muller',
    profession: 'Moradora do Distrito 03',
    district: 'Distrito 3',
    x: 760,
    coatColor: '#475569',
    skinColor: '#d9a077',
    expression: 'happy',
    rootNodeId: 'lisa_root',
  },
  {
    id: 'marcus_coletor',
    name: 'Marcus',
    profession: 'Coletor de Sucata',
    district: 'Distrito 3',
    x: 2420,
    coatColor: '#78350f',
    skinColor: '#b97a57',
    expression: 'neutral',
    rootNodeId: 'marcus_root',
  },
  {
    id: 'julia_bar',
    name: 'Júlia',
    profession: 'Frequentadora do Bar',
    district: 'Distrito 3',
    x: 6240,
    coatColor: '#6b21a8',
    skinColor: '#d9a077',
    expression: 'happy',
    rootNodeId: 'julia_root',
  },
  {
    id: 'maria_bar',
    name: 'Maria',
    profession: 'Comerciante do Bar',
    district: 'Distrito 3',
    x: 6760,
    coatColor: '#583a2d',
    skinColor: '#deb887',
    expression: 'neutral',
    rootNodeId: 'maria_root',
  },
  {
    id: 'lucia_sup',
    name: 'Lúcia',
    profession: 'Coletora de Superfície',
    district: 'Distrito 3',
    x: 7380,
    coatColor: '#1e3a5f',
    skinColor: '#e5b895',
    expression: 'surprised',
    rootNodeId: 'lucia_root',
  },
  {
    id: 'joao_lixao',
    name: 'João',
    profession: 'Catador do Lixão',
    district: 'Distrito 3',
    x: 8880,
    coatColor: '#365314',
    skinColor: '#8c583a',
    expression: 'tired',
    rootNodeId: 'joao_root',
  },

  // NPCs com função específica (Guarda, Mendigo, Vendedora da Praça)
  {
    id: 'guarda_distrito',
    name: 'Sgt. Braga',
    profession: 'Guarda da Segurança Distrital',
    district: 'Distrito 3',
    x: 4560,
    coatColor: '#1e293b',
    skinColor: '#c98a65',
    expression: 'neutral',
    rootNodeId: 'guarda_root',
  },
  {
    id: 'mendigo_subsolo',
    name: 'Tião da Sucata',
    profession: 'Sobrevivente Veterano',
    district: 'Distrito 3',
    x: 1660,
    coatColor: '#453224',
    skinColor: '#8c583a',
    expression: 'tired',
    rootNodeId: 'mendigo_root',
  },
  {
    id: 'vendedora_comida',
    name: 'Dona Marlene',
    profession: 'Cozinheira da Praça',
    district: 'Distrito 3',
    x: 3180,
    coatColor: '#991b1b',
    skinColor: '#e5b895',
    expression: 'happy',
    rootNodeId: 'vendedora_root',
  },
];
