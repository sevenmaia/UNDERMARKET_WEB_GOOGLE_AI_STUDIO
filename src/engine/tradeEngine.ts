import type { GameState } from '../data/types';
import { applyReputationDelta } from '../data/gameData';

export type LoanCategory = 'agiota' | 'municipal';

declare module '../data/types' {
  interface GameState {
    activeLoans?: ActiveLoan[];
  }
}

export interface LoanOffer {
  id: string;
  name: string;
  category: LoanCategory;
  lenderName: string;
  lenderTitle: string;
  principal: number; // Valor concedido em Cr$
  interestRate: number; // Ex: 0.25 = 25% de juros
  totalRepayment: number; // principal * (1 + interestRate)
  durationDays: number; // Prazo máximo em dias para quitação
  minReputation: number; // 2 para agiota, 3 para municipal
  installmentsCount: number; // Número de parcelas diárias
  dailyInstallment: number; // Valor de cada parcela diária
  reputationBonusOnRepay: number; // Pontos de reputação ao quitar no prazo
  description: string;
  flavorQuote: string;
  badge: string;
}

export interface ActiveLoan {
  id: string; // ID único do contrato ativo
  offerId: string;
  name: string;
  category: LoanCategory;
  lenderName: string;
  principal: number;
  totalDue: number;
  remainingDue: number;
  dailyInstallment: number;
  installmentsPaid: number;
  totalInstallments: number;
  dayContracted: number;
  dueDay: number;
  reputationBonusOnRepay: number;
  status: 'active' | 'repaid' | 'overdue';
}

/**
 * Catálogo canônico de ofertas de empréstimo de Nova Liberdade.
 * - Categoria Agiota: Requer Reputação Nível 2 (★★☆☆☆ Loja Conhecida)
 * - Categoria Municipal: Requer Reputação Nível 3 (★★★☆☆ Loja Respeitada)
 */
export const LOAN_OFFERS: LoanOffer[] = [
  // ==========================================
  // LINHA CLANDESTINA · AGIOTAS DO SUBSOLO (REP 2+)
  // ==========================================
  {
    id: 'agiota-beco-01',
    name: 'Vale Emergencial da Sarjeta',
    category: 'agiota',
    lenderName: 'Valente do Duto',
    lenderTitle: 'Operador de Crédito Informal · Distrito 3',
    principal: 350,
    interestRate: 0.25, // 25%
    totalRepayment: 438,
    durationDays: 3,
    minReputation: 2,
    installmentsCount: 3,
    dailyInstallment: 146,
    reputationBonusOnRepay: 5,
    description: 'Crédito vivo entregue em notas gastas dentro de um cano de esgoto. Sem burocracia ou fiador, mas com cobrança implacável.',
    flavorQuote: 'Pega o bolo e some. Três dias para ver meu dinheiro de volta, ou meus rapazes vão recolher peças no seu Box.',
    badge: 'AGIOTAGEM · JUROS 25%',
  },
  {
    id: 'agiota-sucata-02',
    name: 'Adiantamento da Sucata',
    category: 'agiota',
    lenderName: 'Valente do Duto',
    lenderTitle: 'Operador de Crédito Informal · Distrito 3',
    principal: 800,
    interestRate: 0.30, // 30%
    totalRepayment: 1040,
    durationDays: 4,
    minReputation: 2,
    installmentsCount: 4,
    dailyInstallment: 260,
    reputationBonusOnRepay: 10,
    description: 'Capital rápido para fechar lotes raros no Ferro-Velho do Zeca ou na Doca antes dos outros coletores de Nova Liberdade.',
    flavorQuote: 'O lote bom dura uma hora na banca. Minha grana tá na mesa, mas custa trinta por cento a mais. Simples assim.',
    badge: 'AGIOTAGEM · JUROS 30%',
  },
  {
    id: 'agiota-pesado-03',
    name: 'Giro Pesado dos Túneis',
    category: 'agiota',
    lenderName: 'Valente do Duto',
    lenderTitle: 'Operador de Crédito Informal · Distrito 3',
    principal: 1600,
    interestRate: 0.35, // 35%
    totalRepayment: 2160,
    durationDays: 5,
    minReputation: 2,
    installmentsCount: 5,
    dailyInstallment: 432,
    reputationBonusOnRepay: 15,
    description: 'Volume expressivo de notas de alto valor do Distrito 1. Para quem tem coragem de alavancar a loja em grande escala no submundo.',
    flavorQuote: 'Isso é dinheiro de gente grande. Se você falhar, não adianta trancar a porta de ferro do Box 07.',
    badge: 'AGIOTAGEM · JUROS 35%',
  },

  // ==========================================
  // LINHA OFICIAL · COFRE MUNICIPAL DE NOVA LIBERDADE (REP 3+)
  // ==========================================
  {
    id: 'muni-micro-01',
    name: 'Microcrédito de Reabastecimento D03',
    category: 'municipal',
    lenderName: 'Conselho de Nova Liberdade',
    lenderTitle: 'Gabinete de Fomento Distrital · Setor Central',
    principal: 1200,
    interestRate: 0.10, // 10%
    totalRepayment: 1320,
    durationDays: 6,
    minReputation: 3,
    installmentsCount: 6,
    dailyInstallment: 220,
    reputationBonusOnRepay: 20,
    description: 'Linha oficial de apoio aos pequenos comerciantes com registro em dia. Taxa de juros subsidiada pelo Tesouro Municipal.',
    flavorQuote: 'O comércio formal é o coração de Nova Liberdade. Lojistas respeitados merecem crédito honesto e parcelas justas.',
    badge: 'OFICIAL D03 · TAXA 10%',
  },
  {
    id: 'muni-bancada-02',
    name: 'Fundo Municipal de Modernização Técnica',
    category: 'municipal',
    lenderName: 'Conselho de Nova Liberdade',
    lenderTitle: 'Gabinete de Fomento Distrital · Setor Central',
    principal: 3000,
    interestRate: 0.12, // 12%
    totalRepayment: 3360,
    durationDays: 8,
    minReputation: 3,
    installmentsCount: 8,
    dailyInstallment: 420,
    reputationBonusOnRepay: 35,
    description: 'Financiamento voltado para a compra de ferramentas de ponta, melhorias na bancada de trabalho e compra de componentes importados.',
    flavorQuote: 'Produtividade e peças restauradas fortalecem nossa colônia contra o isolamento dos túneis.',
    badge: 'OFICIAL D03 · TAXA 12%',
  },
  {
    id: 'muni-expansao-03',
    name: 'Crédito de Expansão e Concessões Imobiliárias',
    category: 'municipal',
    lenderName: 'Conselho de Nova Liberdade',
    lenderTitle: 'Gabinete de Fomento Distrital · Setor Central',
    principal: 6000,
    interestRate: 0.15, // 15%
    totalRepayment: 6900,
    durationDays: 12,
    minReputation: 3,
    installmentsCount: 12,
    dailyInstallment: 575,
    reputationBonusOnRepay: 50,
    description: 'Aporte de grande porte autorizado para comerciantes de alta reputação adquirirem novas propriedades, galpões e boxes comerciais.',
    flavorQuote: 'Aprovado pelo Conselho Superior para empresários do Distrito 3 expandirem seus domínios com solidez e legalidade.',
    badge: 'OFICIAL D03 · TAXA 15%',
  },
];

/**
 * Retorna as regras de desbloqueio com base no nível de reputação atual.
 */
export function getCreditSystemStatus(reputationStars: number) {
  const stars = Math.max(1, Math.floor(reputationStars || 1));
  const agiotaUnlocked = stars >= 2;
  const municipalUnlocked = stars >= 3;

  return {
    reputationStars: stars,
    agiotaUnlocked,
    municipalUnlocked,
    agiotaUnlockRequirement: 'Reputação Nível 2 (★★☆☆☆ Loja Conhecida)',
    municipalUnlockRequirement: 'Reputação Nível 3 (★★★☆☆ Loja Respeitada)',
    agiotaLockReason: 'Os operadores do submundo não negociam com desconhecidos. Alcance o Nível 2 de Reputação para liberar contato.',
    municipalLockReason: 'O Gabinete do Conselho Municipal exige cadastro comercial com Nível 3 de Reputação comprovada.',
  };
}

/**
 * Verifica se o jogador pode contratar uma oferta de empréstimo específica.
 */
export function canTakeLoan(
  state: GameState,
  offerId: string,
): { allowed: boolean; reason?: string } {
  const offer = LOAN_OFFERS.find((o) => o.id === offerId);
  if (!offer) {
    return { allowed: false, reason: 'Oferta de empréstimo não encontrada.' };
  }

  const currentStars = state.reputationStars || 1;
  if (currentStars < offer.minReputation) {
    return {
      allowed: false,
      reason: `Reputação insuficiente. Requer Nível ${offer.minReputation} (você possui Nível ${currentStars}).`,
    };
  }

  const activeLoans = (state.activeLoans || []).filter((l) => l.status === 'active');

  // Não permitir acumular mais de 2 empréstimos simultâneos
  if (activeLoans.length >= 2) {
    return {
      allowed: false,
      reason: 'Limite de 2 contratos simultâneos atingido. Quite um empréstimo antes de abrir novo crédito.',
    };
  }

  // Não permitir duplicar exatamente o mesmo contrato
  const alreadyActive = activeLoans.some((l) => l.offerId === offerId);
  if (alreadyActive) {
    return {
      allowed: false,
      reason: 'Você já possui este contrato em andamento. Quite-o antes de renovar.',
    };
  }

  return { allowed: true };
}

/**
 * Contrata um empréstimo: Credita o principal imediatamente na conta do jogador
 * e registra o contrato ativo.
 */
export function executeTakeLoan(
  state: GameState,
  offerId: string,
): {
  success: boolean;
  message: string;
  updatedState?: GameState;
  newLoan?: ActiveLoan;
} {
  const check = canTakeLoan(state, offerId);
  if (!check.allowed) {
    return { success: false, message: check.reason || 'Operação não permitida.' };
  }

  const offer = LOAN_OFFERS.find((o) => o.id === offerId)!;
  const currentDay = state.day || 1;

  const newLoan: ActiveLoan = {
    id: `loan_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    offerId: offer.id,
    name: offer.name,
    category: offer.category,
    lenderName: offer.lenderName,
    principal: offer.principal,
    totalDue: offer.totalRepayment,
    remainingDue: offer.totalRepayment,
    dailyInstallment: offer.dailyInstallment,
    installmentsPaid: 0,
    totalInstallments: offer.installmentsCount,
    dayContracted: currentDay,
    dueDay: currentDay + offer.durationDays,
    reputationBonusOnRepay: offer.reputationBonusOnRepay,
    status: 'active',
  };

  const updatedActiveLoans = [...(state.activeLoans || []), newLoan];

  const updatedState: GameState = {
    ...state,
    money: state.money + offer.principal,
    activeLoans: updatedActiveLoans,
  };

  const prefix =
    offer.category === 'agiota'
      ? '💀 Crédito Clandestino liberado:'
      : '🏛️ Empréstimo Municipal aprovado:';

  return {
    success: true,
    message: `${prefix} +Cr$ ${offer.principal} creditados no caixa! Vencimento no Dia ${newLoan.dueDay}.`,
    updatedState,
    newLoan,
  };
}

/**
 * Paga uma parcela diária do empréstimo selecionado.
 */
export function executePayLoanInstallment(
  state: GameState,
  loanId: string,
): {
  success: boolean;
  message: string;
  updatedState?: GameState;
  isFullyPaid?: boolean;
} {
  const loans = state.activeLoans || [];
  const target = loans.find((l) => l.id === loanId && l.status === 'active');

  if (!target) {
    return { success: false, message: 'Contrato de empréstimo não encontrado ou já encerrado.' };
  }

  const amountToPay = Math.min(target.dailyInstallment, target.remainingDue);

  if (state.money < amountToPay) {
    return {
      success: false,
      message: `Caixa insuficiente. Você precisa de Cr$ ${amountToPay} para pagar a parcela (você tem Cr$ ${state.money}).`,
    };
  }

  const nextRemaining = target.remainingDue - amountToPay;
  const nextPaidCount = target.installmentsPaid + 1;
  const isFullyPaid = nextRemaining <= 0;

  let repBonus = 0;
  let repStars = state.reputationStars;
  let repPoints = state.reputationPoints;
  let repPointsToNext = state.reputationPointsToNext;

  if (isFullyPaid && target.reputationBonusOnRepay > 0) {
    repBonus = target.reputationBonusOnRepay;
    const repRes = applyReputationDelta(repStars, repPoints, repBonus);
    repStars = repRes.nextStars;
    repPoints = repRes.nextPoints;
    repPointsToNext = repRes.pointsToNext;
  }

  const updatedLoans = loans.map((l) => {
    if (l.id !== loanId) return l;
    return {
      ...l,
      remainingDue: Math.max(0, nextRemaining),
      installmentsPaid: nextPaidCount,
      status: (isFullyPaid ? 'repaid' : 'active') as ActiveLoan['status'],
    };
  });

  const updatedState: GameState = {
    ...state,
    money: state.money - amountToPay,
    reputationStars: repStars,
    reputationPoints: repPoints,
    reputationPointsToNext: repPointsToNext,
    activeLoans: updatedLoans,
  };

  const statusText = isFullyPaid
    ? `Contrato quitado com sucesso! ${repBonus > 0 ? `(+${repBonus} pts Reputação)` : ''}`
    : `Parcela de Cr$ ${amountToPay} paga! Saldo restante: Cr$ ${Math.max(0, nextRemaining)}.`;

  return {
    success: true,
    message: statusText,
    updatedState,
    isFullyPaid,
  };
}

/**
 * Quitação antecipada total do empréstimo com desconto especial de 5% sobre os juros remanescentes!
 */
export function executePayLoanInFull(
  state: GameState,
  loanId: string,
): {
  success: boolean;
  message: string;
  updatedState?: GameState;
  discount: number;
} {
  const loans = state.activeLoans || [];
  const target = loans.find((l) => l.id === loanId && l.status === 'active');

  if (!target) {
    return { success: false, message: 'Contrato não encontrado ou já quitado.', discount: 0 };
  }

  // Bônus de quitação antecipada: 5% de desconto no saldo devedor restante
  const discount = Math.round(target.remainingDue * 0.05);
  const payoffAmount = Math.max(1, target.remainingDue - discount);

  if (state.money < payoffAmount) {
    return {
      success: false,
      message: `Caixa insuficiente para quitação total. Valor necessário: Cr$ ${payoffAmount} (saldo em caixa: Cr$ ${state.money}).`,
      discount: 0,
    };
  }

  let repBonus = target.reputationBonusOnRepay + 10; // Bônus extra por quitação antecipada total!
  const repRes = applyReputationDelta(state.reputationStars, state.reputationPoints, repBonus);

  const updatedLoans = loans.map((l) => {
    if (l.id !== loanId) return l;
    return {
      ...l,
      remainingDue: 0,
      installmentsPaid: l.totalInstallments,
      status: 'repaid' as ActiveLoan['status'],
    };
  });

  const updatedState: GameState = {
    ...state,
    money: state.money - payoffAmount,
    reputationStars: repRes.nextStars,
    reputationPoints: repRes.nextPoints,
    reputationPointsToNext: repRes.pointsToNext,
    activeLoans: updatedLoans,
  };

  return {
    success: true,
    message: `🎉 Dívida de ${target.name} liquidada integralmente! Economia de Cr$ ${discount} em juros e +${repBonus} pts de Reputação!`,
    updatedState,
    discount,
  };
}
