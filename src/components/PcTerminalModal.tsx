import React, { useState } from 'react';
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  Coins,
  Download,
  FileText,
  Hammer,
  Home,
  Landmark,
  Lock,
  Newspaper,
  Package,
  Power,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
  Tag,
  Trash2,
  Unlock,
  Upload,
  Users,
  Heart,
  Wrench,
} from 'lucide-react';
import type { BulletinItem, GameState, InventoryItem, ShopMode } from '../data/types';
import { computeAffinityTier, SAVE_STORAGE_KEY } from '../data/gameData';
import { PixelCounterItem } from './PixelSprites';
import {
  LOAN_OFFERS,
  getCreditSystemStatus,
  canTakeLoan,
  executeTakeLoan,
  executePayLoanInstallment,
  executePayLoanInFull,
  type ActiveLoan,
  type LoanOffer,
} from '../engine/tradeEngine';
import { playCoinChime, playErrorBuzz } from '../engine/sfx';

export type PcTab =
  | 'geral'
  | 'estoque'
  | 'vitrine'
  | 'contatos'
  | 'boletins'
  | 'relatorios'
  | 'emprestimos'
  | 'imoveis'
  | 'config';

interface PcTerminalModalProps {
  state: GameState;
  clockText: string;
  bulletin: BulletinItem;
  allBulletins: BulletinItem[];
  vitrineItems: InventoryItem[];
  initialTab?: PcTab;
  onClose: () => void;
  onGoMode: (mode: ShopMode) => void;
  onSendToWorkbench: (itemId: string) => void;
  onToggleVitrine: (itemId: string) => void;
  onUpdateShopName: (name: string) => void;
  onEndShift: () => void;
  onExportJson: () => void;
  onImportClick: () => void;
  onResetSave: () => void;
  onBuyProperty: (propertyId: string) => void;
  onUpgradeProperty: (propertyId: string) => void;
  computeValue: (item: InventoryItem) => { total: number; reasons: string[] };
  conditionLabel: (c: InventoryItem['condition']) => string;
}

export const PcTerminalModal: React.FC<PcTerminalModalProps> = ({
  state,
  clockText,
  bulletin,
  allBulletins,
  vitrineItems,
  initialTab = 'geral',
  onClose,
  onGoMode,
  onSendToWorkbench,
  onToggleVitrine,
  onUpdateShopName,
  onEndShift,
  onExportJson,
  onImportClick,
  onResetSave,
  onBuyProperty,
  onUpgradeProperty,
  computeValue,
  conditionLabel,
}) => {
  const [tab, setTab] = useState<PcTab>(initialTab);
  const [loanFeedback, setLoanFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [, setLoansTrigger] = useState(0);

  const activeLoans = (state.activeLoans || []).filter((l) => l.status === 'active');
  const activeLoansCount = activeLoans.length;
  const hasUrgentLoan = activeLoans.some((l) => l.dueDay <= state.day);
  const totalDebt = activeLoans.reduce((acc, l) => acc + l.remainingDue, 0);

  const creditStatus = getCreditSystemStatus(state.reputationStars || 1);

  const pendingLicensesCount =
    (!state.licenses.eletronicos ? 1 : 0) + (!state.licenses.reparo ? 1 : 0);

  const navItems: Array<{ id: PcTab; label: string; icon: React.ComponentType<{ size?: number }>; alert?: boolean }> = [
    { id: 'geral', label: 'Visão Geral', icon: Home },
    { id: 'estoque', label: `Estoque (${state.inventory.length})`, icon: Package },
    { id: 'vitrine', label: `Vitrine (${vitrineItems.length})`, icon: Tag },
    { id: 'contatos', label: 'Relações & Afinidade', icon: Users },
    { id: 'boletins', label: 'Boletins & Licenças', icon: FileText, alert: pendingLicensesCount > 0 },
    { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
    {
      id: 'emprestimos',
      label: `Crédito & Empréstimos${activeLoansCount > 0 ? ` (${activeLoansCount})` : ''}`,
      icon: Landmark,
      alert: hasUrgentLoan,
    },
    { id: 'imoveis', label: 'Imóveis & Império', icon: Building2 },
    { id: 'config', label: 'Configurações', icon: Settings },
  ];

  const handleTakeLoan = (offerId: string) => {
    const res = executeTakeLoan(state, offerId);
    if (!res.success) {
      playErrorBuzz();
      setLoanFeedback({ type: 'error', text: res.message });
      return;
    }
    playCoinChime();
    setLoanFeedback({ type: 'success', text: res.message });
    if (res.updatedState) {
      state.money = res.updatedState.money;
      state.activeLoans = res.updatedState.activeLoans;
      try {
        window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore
      }
      onUpdateShopName(state.shopName);
      setLoansTrigger((prev) => prev + 1);
    }
  };

  const handlePayInstallment = (loanId: string) => {
    const res = executePayLoanInstallment(state, loanId);
    if (!res.success) {
      playErrorBuzz();
      setLoanFeedback({ type: 'error', text: res.message });
      return;
    }
    playCoinChime();
    setLoanFeedback({ type: 'success', text: res.message });
    if (res.updatedState) {
      state.money = res.updatedState.money;
      state.reputationStars = res.updatedState.reputationStars;
      state.reputationPoints = res.updatedState.reputationPoints;
      state.reputationPointsToNext = res.updatedState.reputationPointsToNext;
      state.activeLoans = res.updatedState.activeLoans;
      try {
        window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore
      }
      onUpdateShopName(state.shopName);
      setLoansTrigger((prev) => prev + 1);
    }
  };

  const handlePayInFull = (loanId: string) => {
    const res = executePayLoanInFull(state, loanId);
    if (!res.success) {
      playErrorBuzz();
      setLoanFeedback({ type: 'error', text: res.message });
      return;
    }
    playCoinChime();
    setLoanFeedback({ type: 'success', text: res.message });
    if (res.updatedState) {
      state.money = res.updatedState.money;
      state.reputationStars = res.updatedState.reputationStars;
      state.reputationPoints = res.updatedState.reputationPoints;
      state.reputationPointsToNext = res.updatedState.reputationPointsToNext;
      state.activeLoans = res.updatedState.activeLoans;
      try {
        window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore
      }
      onUpdateShopName(state.shopName);
      setLoansTrigger((prev) => prev + 1);
    }
  };

  return (
    <div className="um-pc-overlay" role="dialog" aria-modal="true" aria-label="Terminal de Gestão da Loja">
      <div className="um-pc-bezel">
        {/* Corner screws on rusted steel monitor bezel */}
        <span className="um-pc-bolt um-pc-bolt-tl" aria-hidden="true" />
        <span className="um-pc-bolt um-pc-bolt-tr" aria-hidden="true" />
        <span className="um-pc-bolt um-pc-bolt-bl" aria-hidden="true" />
        <span className="um-pc-bolt um-pc-bolt-br" aria-hidden="true" />

        {/* Phosphor CRT Screen */}
        <div className="um-pc-crt">
          <div className="um-pc-scanlines" aria-hidden="true" />

          {/* CRT Top Bar */}
          <header className="um-pc-header">
            <div className="um-pc-title">
              <ShoppingCart size={20} color="#57C8C5" />
              <span>{state.shopName || 'SUA LOJA'}</span>
            </div>

            <div className="um-pc-header-meta">
              <span>
                Dia {state.day} · {clockText}
              </span>
              <span className="um-pc-meta-sep">|</span>
              <span style={{ color: '#E29A3C', fontWeight: 700 }}>Cr$ {state.money}</span>
              <button type="button" className="um-pc-exit-btn" onClick={onClose}>
                <Power size={14} />
                <span>Voltar ao Balcão</span>
              </button>
            </div>
          </header>

          {/* CRT Body: Left PC OS Menu + Right Content */}
          <div className="um-pc-body">
            <nav className="um-pc-nav" aria-label="Menu do Terminal PC">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`um-pc-nav-btn ${active ? 'active' : ''}`}
                    onClick={() => setTab(item.id)}
                  >
                    <span className="um-pc-nav-left">
                      <Icon size={15} />
                      <span>{item.label}</span>
                    </span>
                    {item.alert && <span className="um-pc-alert-badge">!</span>}
                  </button>
                );
              })}
            </nav>

            <section className="um-pc-content">
              {tab === 'geral' && (
                <>
                  <h2 className="um-pc-heading">Visão Geral</h2>

                  <div className="um-pc-kpi-row">
                    <div className="um-pc-card">
                      <Package size={24} color="#57C8C5" />
                      <div>
                        <div className="um-pc-kpi-label">Estoque</div>
                        <div className="um-pc-kpi-val">{state.inventory.length} itens</div>
                      </div>
                    </div>

                    <div className="um-pc-card">
                      <Coins size={24} color="#E29A3C" />
                      <div>
                        <div className="um-pc-kpi-label">Caixa (Vendas: {state.soldCount})</div>
                        <div className="um-pc-kpi-val">Cr$ {state.money}</div>
                      </div>
                    </div>

                    <div className="um-pc-card">
                      <Wrench size={24} color="#57C8C5" />
                      <div>
                        <div className="um-pc-kpi-label">Reparos & Insumos</div>
                        <div className="um-pc-kpi-val">
                          {state.repairedCount} feitos · {state.parts}p / {state.supplies}s
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="um-pc-mid-grid">
                    <div className="um-pc-panel">
                      <div className="um-pc-panel-title">Boletim do Distrito 3</div>
                      <div className="um-pc-muted">{bulletin.date}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#E8D7B6', marginTop: 4 }}>
                        {bulletin.headline}
                      </div>
                      <div className="um-pc-cyan-note" style={{ marginTop: 6 }}>
                        {bulletin.explanation}
                      </div>
                    </div>

                    <div className="um-pc-panel">
                      <div className="um-pc-panel-title">Pendências & Aluguel</div>
                      <button
                        type="button"
                        className="um-pc-list-link"
                        onClick={() => setTab('relatorios')}
                      >
                        <span>Aluguel diário (fim do turno)</span>
                        <span style={{ color: '#E29A3C' }}>Cr$ {state.rentPerDay} &gt;</span>
                      </button>
                      <button
                        type="button"
                        className="um-pc-list-link"
                        onClick={() => setTab('vitrine')}
                      >
                        <span>Vitrine central</span>
                        <span style={{ color: vitrineItems.length === 0 ? '#E29A3C' : '#57C8C5' }}>
                          {vitrineItems.length === 0 ? 'Vazia' : `${vitrineItems.length} exposto(s)`} &gt;
                        </span>
                      </button>
                      <button
                        type="button"
                        className="um-pc-list-link"
                        onClick={() => setTab('boletins')}
                      >
                        <span>Licenças setoriais</span>
                        <span style={{ color: pendingLicensesCount > 0 ? '#E29A3C' : '#79883D' }}>
                          {pendingLicensesCount > 0 ? `${pendingLicensesCount} pendente(s)` : 'Em dia'} &gt;
                        </span>
                      </button>
                      <button
                        type="button"
                        className="um-pc-list-link"
                        onClick={() => setTab('emprestimos')}
                      >
                        <span>Crédito & Empréstimos</span>
                        <span style={{ color: activeLoansCount > 0 ? (hasUrgentLoan ? '#ff5b5b' : '#E29A3C') : '#57C8C5' }}>
                          {activeLoansCount > 0
                            ? `${activeLoansCount} ativo(s) · Cr$ ${totalDebt}`
                            : (creditStatus.agiotaUnlocked ? 'Disponível' : 'Bloqueado (Rep 2)')} &gt;
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="um-pc-panel-title" style={{ marginTop: 4 }}>
                    Ações Rápidas
                  </div>
                  <div className="um-pc-quick-row">
                    <button
                      type="button"
                      className="um-pc-quick-btn"
                      onClick={() => onGoMode('balcao')}
                    >
                      <ShoppingCart size={22} color="#57C8C5" />
                      <span>Atender Balcão</span>
                    </button>
                    <button
                      type="button"
                      className="um-pc-quick-btn"
                      onClick={() => onGoMode('bancada')}
                    >
                      <Hammer size={22} color="#57C8C5" />
                      <span>Ir à Bancada</span>
                    </button>
                    <button
                      type="button"
                      className="um-pc-quick-btn"
                      onClick={() => setTab('vitrine')}
                    >
                      <Sparkles size={22} color="#57C8C5" />
                      <span>Gerenciar Vitrine</span>
                    </button>
                    <button
                      type="button"
                      className="um-pc-quick-btn"
                      onClick={onEndShift}
                    >
                      <Package size={22} color="#E29A3C" />
                      <span>Encerrar Turno (-Cr$ {state.rentPerDay})</span>
                    </button>
                  </div>
                </>
              )}

              {tab === 'estoque' && (
                <>
                  <h2 className="um-pc-heading">Estoque da Loja ({state.inventory.length})</h2>
                  <div className="um-pc-panel" style={{ flex: 1, overflowY: 'auto' }}>
                    {state.inventory.length === 0 && (
                      <div className="um-pc-muted">Estoque vazio. Visite o Ferro-velho ou o Lixão no Distrito 3.</div>
                    )}
                    {state.inventory.map((item) => {
                      const val = computeValue(item);
                      return (
                        <div key={item.id} className="um-pc-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <PixelCounterItem item={item} category={item.category} size={38} showSlotBadge={true} />
                            <div>
                              <div style={{ fontWeight: 700, color: '#E8D7B6' }}>{item.name}</div>
                              <div className="um-pc-muted">
                                {conditionLabel(item.condition)} · {item.category} · {item.origin} · Ref.: Cr$ {val.total}
                              </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              className="um-pc-action-btn"
                              onClick={() => onSendToWorkbench(item.id)}
                            >
                              Bancada
                            </button>
                            <button
                              type="button"
                              className={`um-pc-action-btn ${item.inVitrine ? 'amber' : ''}`}
                              onClick={() => onToggleVitrine(item.id)}
                            >
                              {item.inVitrine ? 'Retirar Vitrine' : 'Expor na Vitrine'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'vitrine' && (
                <>
                  <h2 className="um-pc-heading">Vitrine Central ({vitrineItems.length} expostos)</h2>
                  <div className="um-pc-panel">
                    <div className="um-pc-cyan-note">
                      A vitrine começa vazia. Itens colocados aqui aparecem no vidro central atrás do balcão e atraem clientes interessados.
                    </div>
                  </div>
                  <div className="um-pc-panel" style={{ flex: 1, overflowY: 'auto' }}>
                    {vitrineItems.length === 0 && (
                      <div className="um-pc-muted">Nenhum item exposto no momento. Selecione itens na aba Estoque.</div>
                    )}
                    {vitrineItems.map((item) => {
                      const ref = computeValue(item).total;
                      return (
                        <div key={item.id} className="um-pc-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <PixelCounterItem item={item} category={item.category} size={38} showSlotBadge={true} />
                            <div>
                              <div style={{ fontWeight: 700, color: '#E8D7B6' }}>{item.name}</div>
                              <div className="um-pc-muted">
                                {conditionLabel(item.condition)} · Ref.: Cr$ {ref} · Etiqueta: Cr$ {item.listedPrice}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="um-pc-action-btn"
                            onClick={() => onToggleVitrine(item.id)}
                          >
                            Retirar da Vitrine
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'contatos' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    <div>
                      <h2 className="um-pc-heading" style={{ margin: 0 }}>Rede de Contatos & Memória Social</h2>
                      <div className="um-pc-muted" style={{ fontSize: 12, marginTop: 4 }}>
                        Afinidade individual dos moradores e clientes com você e o Box 07. Conversas e negócios moldam a reputação.
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <div className="um-pc-card" style={{ padding: '6px 12px' }}>
                        <Users size={16} color="#58E088" />
                        <div>
                          <div className="um-pc-kpi-label" style={{ fontSize: 9 }}>Contatos Registrados</div>
                          <div className="um-pc-kpi-val" style={{ fontSize: 13, color: '#58E088' }}>
                            {Object.keys(state.npcRelationships || {}).length}
                          </div>
                        </div>
                      </div>
                      <div className="um-pc-card" style={{ padding: '6px 12px' }}>
                        <Heart size={16} color="#FCD34D" />
                        <div>
                          <div className="um-pc-kpi-label" style={{ fontSize: 9 }}>Média de Afinidade</div>
                          <div className="um-pc-kpi-val" style={{ fontSize: 13, color: '#FCD34D' }}>
                            {Math.round(
                              Object.values(state.npcRelationships || {}).reduce((s, r) => s + r.affinity, 0) /
                                Math.max(1, Object.keys(state.npcRelationships || {}).length)
                            )}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {Object.values(state.npcRelationships || {}).map((rel) => {
                      const tier = computeAffinityTier(rel.affinity);
                      return (
                        <div
                          key={rel.npcId}
                          className="um-pc-panel"
                          style={{
                            border: `1px solid ${tier.color}55`,
                            background: 'rgba(18, 24, 20, 0.75)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                              <div style={{ fontWeight: 700, color: '#E8D7B6', fontSize: 14 }}>
                                {rel.name}
                              </div>
                              <div className="um-pc-muted" style={{ fontSize: 11 }}>
                                {rel.profession} · <span style={{ color: '#57C8C5' }}>{rel.district}</span>
                              </div>
                            </div>
                            <span
                              style={{
                                padding: '2px 8px',
                                borderRadius: 3,
                                fontSize: 10,
                                fontWeight: 700,
                                background: `${tier.color}22`,
                                border: `1px solid ${tier.color}`,
                                color: tier.color,
                                fontFamily: 'monospace',
                              }}
                            >
                              {tier.label}
                            </span>
                          </div>

                          {/* Affinity Progress Bar */}
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4, fontFamily: 'monospace' }}>
                              <span style={{ color: '#9CA3AF' }}>Afinidade com você:</span>
                              <span style={{ color: tier.color, fontWeight: 700 }}>
                                {rel.affinity}% {tier.bargainBonus > 0 && `(+${Math.round(tier.bargainBonus * 100)}% barganha)`}
                              </span>
                            </div>
                            <div style={{ height: 6, background: 'rgba(0,0,0,0.6)', borderRadius: 3, overflow: 'hidden' }}>
                              <div
                                style={{
                                  width: `${Math.max(4, Math.min(100, rel.affinity))}%`,
                                  height: '100%',
                                  background: tier.color,
                                  transition: 'width 0.3s ease',
                                }}
                              />
                            </div>
                          </div>

                          {/* Quick Stats Badges */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 10 }}>
                            {rel.invitedToShop ? (
                              <span style={{ padding: '2px 6px', background: 'rgba(74, 222, 128, 0.15)', color: '#4ADE80', border: '1px solid #4ADE8055', borderRadius: 2 }}>
                                ✓ Convidado ao Box 07
                              </span>
                            ) : (
                              <span style={{ padding: '2px 6px', background: 'rgba(156, 163, 175, 0.1)', color: '#9CA3AF', borderRadius: 2 }}>
                                Não convidado à loja
                              </span>
                            )}
                            {rel.dealsCompleted > 0 && (
                              <span style={{ padding: '2px 6px', background: 'rgba(242, 178, 56, 0.15)', color: '#F2B238', border: '1px solid #F2B23855', borderRadius: 2 }}>
                                ★ {rel.dealsCompleted} {rel.dealsCompleted === 1 ? 'negócio' : 'negócios'} (Cr$ {rel.totalSpentWithPlayer})
                              </span>
                            )}
                            {rel.metOnStreet && (
                              <span style={{ padding: '2px 6px', background: 'rgba(87, 200, 197, 0.15)', color: '#57C8C5', border: '1px solid #57C8C555', borderRadius: 2 }}>
                                Encontrado na Rua
                              </span>
                            )}
                          </div>

                          {/* Social Memory Log */}
                          <div
                            style={{
                              marginTop: 4,
                              background: 'rgba(0, 0, 0, 0.4)',
                              border: '1px solid rgba(80, 200, 194, 0.15)',
                              borderRadius: 4,
                              padding: '6px 8px',
                              fontSize: 11,
                              color: '#B8C2B8',
                              lineHeight: 1.4,
                            }}
                          >
                            <div style={{ fontSize: 9, fontWeight: 700, color: '#D4AF37', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>
                              Memórias & Conversas Gravadas
                            </div>
                            {rel.memories && rel.memories.length > 0 ? (
                              <ul style={{ margin: 0, paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 3 }}>
                                {rel.memories.slice(-3).map((mem, mi) => (
                                  <li key={mi} style={{ color: '#E8D7B6' }}>{mem}</li>
                                ))}
                              </ul>
                            ) : (
                              <div style={{ color: '#6B7280', fontStyle: 'italic' }}>
                                Nenhuma memória registrada ainda. Fale com este morador na rua ou atenda-o no balcão.
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'boletins' && (
                <>
                  <h2 className="um-pc-heading">Boletins Municipais & Licenças</h2>
                  <div className="um-pc-mid-grid">
                    <div className="um-pc-panel">
                      <div className="um-pc-panel-title">Situação de Licenças (Serviço Público)</div>
                      <div className="um-pc-row">
                        <span>Alvará Comercial</span>
                        <span style={{ color: '#79883D', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <CheckCircle2 size={14} /> Ativo
                        </span>
                      </div>
                      <div className="um-pc-row">
                        <span>Eletrônicos Recuperados</span>
                        <span style={{ color: state.licenses.eletronicos ? '#79883D' : '#E29A3C', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {state.licenses.eletronicos ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
                          {state.licenses.eletronicos ? 'Ativo' : 'Pendente'}
                        </span>
                      </div>
                      <div className="um-pc-row">
                        <span>Alvará Técnico de Bancada</span>
                        <span style={{ color: state.licenses.reparo ? '#79883D' : '#E29A3C', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {state.licenses.reparo ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
                          {state.licenses.reparo ? 'Ativo' : 'Pendente'}
                        </span>
                      </div>
                      <div className="um-pc-muted" style={{ marginTop: 8 }}>
                        Emissões de licença são feitas presencialmente no guichê do Serviço Público no Distrito 3.
                      </div>
                    </div>

                    <div className="um-pc-panel" style={{ overflowY: 'auto' }}>
                      <div className="um-pc-panel-title">Boletins Registrados</div>
                      {allBulletins.map((b) => (
                        <div key={b.id} className="um-pc-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
                          <div style={{ fontSize: 11, color: b.id === bulletin.id ? '#57C8C5' : '#E29A3C', display: 'flex', alignItems: 'center', gap: 5 }}>
                            <Newspaper size={12} />
                            <span>{b.date} {b.id === bulletin.id ? '· ATIVO' : ''}</span>
                          </div>
                          <div style={{ fontWeight: 700, fontSize: 12, color: '#E8D7B6' }}>{b.headline}</div>
                          <div className="um-pc-muted">{b.explanation}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {tab === 'relatorios' && (
                <>
                  <h2 className="um-pc-heading">Relatórios & Fechamento de Caixa</h2>
                  <div className="um-pc-panel">
                    <div className="um-pc-row">
                      <span>Responsável</span>
                      <strong>{state.playerName}</strong>
                    </div>
                    <div className="um-pc-row">
                      <span>Saldo atual em caixa</span>
                      <strong style={{ color: '#E29A3C' }}>Cr$ {state.money}</strong>
                    </div>
                    <div className="um-pc-row">
                      <span>Aluguel diário (Box 07)</span>
                      <strong>Cr$ {state.rentPerDay}</strong>
                    </div>
                    <div className="um-pc-row">
                      <span>Total de vendas / reparos</span>
                      <strong>{state.soldCount} vendas · {state.repairedCount} reparos</strong>
                    </div>
                    {state.lastSummary && (
                      <div className="um-pc-cyan-note" style={{ marginTop: 8 }}>
                        Último fechamento: {state.lastSummary}
                      </div>
                    )}
                    <div style={{ marginTop: 12 }}>
                      <button type="button" className="um-pc-action-btn amber" onClick={onEndShift}>
                        Encerrar Expediente (-Cr$ {state.rentPerDay} aluguel)
                      </button>
                    </div>
                  </div>
                </>
              )}

              {tab === 'emprestimos' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h2 className="um-pc-heading" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Landmark size={20} color="#57C8C5" />
                        <span>Crédito Comercial & Empréstimos de Nova Liberdade</span>
                      </h2>
                      <div className="um-pc-muted" style={{ marginTop: 2 }}>
                        Linhas de financiamento do Distrito 3 · Subsolo & Tesouro Central
                      </div>
                    </div>
                  </div>

                  {loanFeedback && (
                    <div className={`um-pc-loan-feedback-banner ${loanFeedback.type}`}>
                      <span>{loanFeedback.text}</span>
                      <button
                        type="button"
                        style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 800 }}
                        onClick={() => setLoanFeedback(null)}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Top Status & Reputation Card */}
                  <div className="um-pc-loan-header-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 4,
                          background: 'rgba(87, 200, 197, 0.15)',
                          border: '1px solid rgba(87, 200, 197, 0.4)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 22,
                        }}
                      >
                        ⭐
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#E8D7B6' }}>
                          Reputação Comercial: {state.reputationStars} {state.reputationStars === 1 ? 'Estrela' : 'Estrelas'}
                        </div>
                        <div className="um-pc-muted" style={{ fontSize: 11, marginTop: 2 }}>
                          {state.reputationStars === 1 && '★☆☆☆☆ Loja Iniciante · Desbloqueia Agiota no Nível 2'}
                          {state.reputationStars === 2 && '★★☆☆☆ Loja Conhecida · Agiotagem Liberada · Cofre no Nível 3'}
                          {state.reputationStars >= 3 && `★★★☆☆ Loja Respeitada (${state.reputationStars} Estrelas) · Acesso Total ao Crédito Municipal`}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <div className={`um-pc-rep-badge ${creditStatus.agiotaUnlocked ? 'lvl2' : 'lvl1'}`}>
                        {creditStatus.agiotaUnlocked ? <Unlock size={12} /> : <Lock size={12} />}
                        <span>Agiota (Rep 2)</span>
                      </div>
                      <div className={`um-pc-rep-badge ${creditStatus.municipalUnlocked ? 'lvl3' : 'lvl1'}`}>
                        {creditStatus.municipalUnlocked ? <Unlock size={12} /> : <Lock size={12} />}
                        <span>Conselho D03 (Rep 3)</span>
                      </div>
                    </div>
                  </div>

                  {/* Active Loans Section */}
                  <div className="um-pc-loan-section">
                    <div className="um-pc-loan-section-title">
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#E8D7B6', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={15} color="#E29A3C" />
                        <span>Contratos Ativos & Pendências ({activeLoans.length})</span>
                      </span>
                      {totalDebt > 0 && (
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#E29A3C', fontFamily: 'JetBrains Mono, monospace' }}>
                          Dívida Restante Total: Cr$ {totalDebt}
                        </span>
                      )}
                    </div>

                    {activeLoans.length === 0 ? (
                      <div className="um-pc-panel" style={{ textAlign: 'center', padding: '16px 20px', color: '#82BFB6' }}>
                        Nenhum contrato ativo no momento. Seu nome está limpo em Nova Liberdade! Escolha uma linha abaixo para financiar a evolução da sua loja.
                      </div>
                    ) : (
                      <div className="um-pc-loan-active-container">
                        {activeLoans.map((loan) => {
                          const daysLeft = loan.dueDay - state.day;
                          const isOverdue = daysLeft <= 0;
                          const paidAmount = loan.totalDue - loan.remainingDue;
                          const progressPct = Math.min(100, Math.round((paidAmount / loan.totalDue) * 100));
                          const canPayInstallment = state.money >= loan.dailyInstallment;
                          const payoffDiscount = Math.round(loan.remainingDue * 0.05);
                          const payoffCost = Math.max(1, loan.remainingDue - payoffDiscount);
                          const canPayoff = state.money >= payoffCost;

                          return (
                            <div key={loan.id} className="um-pc-loan-active-item">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <span className={`um-pc-loan-badge-tag ${loan.category}`}>
                                    {loan.category === 'agiota' ? '💀 Clandestino / Agiota' : '🏛️ Fundo Municipal'}
                                  </span>
                                  <span style={{ fontSize: 13, fontWeight: 700, color: '#E8D7B6' }}>
                                    {loan.name}
                                  </span>
                                </div>
                                <span
                                  style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    padding: '2px 8px',
                                    borderRadius: 3,
                                    background: isOverdue ? 'rgba(220, 53, 69, 0.25)' : 'rgba(87, 200, 197, 0.15)',
                                    color: isOverdue ? '#ff5b5b' : '#57C8C5',
                                    border: `1px solid ${isOverdue ? '#ff5b5b' : 'rgba(87, 200, 197, 0.3)'}`,
                                  }}
                                >
                                  {isOverdue ? '⚠️ VENCIDO / VENCE HOJE!' : `Vence no Dia ${loan.dueDay} (${daysLeft} dias restantes)`}
                                </span>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, fontSize: 11, background: 'rgba(0,0,0,0.3)', padding: '8px 12px', borderRadius: 3 }}>
                                <div>
                                  <span className="um-pc-muted">Emprestado:</span>{' '}
                                  <strong style={{ color: '#E8D7B6' }}>Cr$ {loan.principal}</strong>
                                </div>
                                <div>
                                  <span className="um-pc-muted">Total com Juros:</span>{' '}
                                  <strong style={{ color: '#E8D7B6' }}>Cr$ {loan.totalDue}</strong>
                                </div>
                                <div>
                                  <span className="um-pc-muted">Saldo Devedor:</span>{' '}
                                  <strong style={{ color: '#E29A3C' }}>Cr$ {loan.remainingDue}</strong>
                                </div>
                                <div>
                                  <span className="um-pc-muted">Parcela Diária:</span>{' '}
                                  <strong style={{ color: '#57C8C5' }}>Cr$ {loan.dailyInstallment}</strong>
                                </div>
                              </div>

                              {/* Progress bar */}
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#82BFB6', marginBottom: 4 }}>
                                  <span>Progresso de Quitação: {progressPct}%</span>
                                  <span>{loan.installmentsPaid} de {loan.totalInstallments} parcelas pagas</span>
                                </div>
                                <div className="um-pc-loan-progress-track">
                                  <div
                                    className={`um-pc-loan-progress-fill ${isOverdue ? 'overdue' : ''}`}
                                    style={{ width: `${progressPct}%` }}
                                  />
                                </div>
                              </div>

                              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
                                <button
                                  type="button"
                                  className="um-pc-action-btn"
                                  disabled={!canPayInstallment}
                                  onClick={() => handlePayInstallment(loan.id)}
                                  title={!canPayInstallment ? 'Saldo insuficiente no caixa' : undefined}
                                  style={{
                                    opacity: canPayInstallment ? 1 : 0.45,
                                    borderColor: '#57C8C5',
                                    color: '#57C8C5',
                                  }}
                                >
                                  Pagar Parcela (Cr$ {loan.dailyInstallment})
                                </button>
                                <button
                                  type="button"
                                  className="um-pc-action-btn amber"
                                  disabled={!canPayoff}
                                  onClick={() => handlePayInFull(loan.id)}
                                  title={!canPayoff ? 'Saldo insuficiente no caixa' : undefined}
                                  style={{
                                    opacity: canPayoff ? 1 : 0.45,
                                  }}
                                >
                                  Quitar Total (Cr$ {payoffCost}) <span style={{ fontSize: 9, opacity: 0.85 }}>[-5% desc.]</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Section A: Agiotagem do Subsolo */}
                  <div className="um-pc-loan-section">
                    <div className="um-pc-loan-section-title">
                      <div className="um-pc-loan-category-title agiota">
                        <span>💀</span>
                        <span>Agiotagem do Subsolo · Operador Valente do Duto</span>
                      </div>
                      <span className="um-pc-rep-badge lvl2">Requer Reputação ⭐⭐ (Nível 2)</span>
                    </div>

                    {!creditStatus.agiotaUnlocked ? (
                      <div className="um-pc-loan-locked-box">
                        <div className="um-pc-loan-locked-icon">
                          <Lock size={22} />
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#ff9187' }}>
                            Acesso Clandestino Bloqueado (Requer Reputação Nível 2)
                          </div>
                          <div className="um-pc-muted" style={{ fontSize: 11, marginTop: 4 }}>
                            {creditStatus.agiotaLockReason}
                          </div>
                          <div style={{ marginTop: 8, fontSize: 11, color: '#E29A3C' }}>
                            Progresso Atual: Nível {state.reputationStars} de 2 Estrelas. Atenda clientes e faça reparos para subir de nível!
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="um-pc-loan-grid">
                        {LOAN_OFFERS.filter((o) => o.category === 'agiota').map((offer) => {
                          const canTake = canTakeLoan(state, offer.id);
                          const isAlreadyActive = activeLoans.some((l) => l.offerId === offer.id);

                          return (
                            <div key={offer.id} className="um-pc-loan-card agiota">
                              <div>
                                <div className="um-pc-loan-badge-tag agiota">{offer.badge}</div>
                                <div className="um-pc-loan-card-name">{offer.name}</div>
                                <div className="um-pc-loan-card-lender">{offer.lenderTitle}</div>

                                <div className="um-pc-loan-stat-box">
                                  <div className="um-pc-loan-stat-row">
                                    <span className="um-pc-loan-stat-label">Valor Imediato:</span>
                                    <span className="um-pc-loan-stat-val" style={{ color: '#E29A3C' }}>
                                      +Cr$ {offer.principal}
                                    </span>
                                  </div>
                                  <div className="um-pc-loan-stat-row">
                                    <span className="um-pc-loan-stat-label">Total a Pagar:</span>
                                    <span className="um-pc-loan-stat-val" style={{ color: '#f7ca7d' }}>
                                      Cr$ {offer.totalRepayment}
                                    </span>
                                  </div>
                                  <div className="um-pc-loan-stat-row">
                                    <span className="um-pc-loan-stat-label">Prazo de Quitação:</span>
                                    <span className="um-pc-loan-stat-val" style={{ color: '#88CFC4' }}>
                                      {offer.durationDays} dias ({offer.dailyInstallment}/dia)
                                    </span>
                                  </div>
                                </div>

                                <div className="um-pc-loan-flavor">"{offer.flavorQuote}"</div>
                              </div>

                              <button
                                type="button"
                                className="um-pc-action-btn amber"
                                disabled={!canTake.allowed}
                                onClick={() => handleTakeLoan(offer.id)}
                                title={!canTake.allowed ? canTake.reason : undefined}
                                style={{
                                  width: '100%',
                                  opacity: canTake.allowed ? 1 : 0.5,
                                  marginTop: 8,
                                }}
                              >
                                {isAlreadyActive ? 'Contrato em Andamento' : `Contratar Linha (+Cr$ ${offer.principal})`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Section B: Fundo Municipal de Nova Liberdade */}
                  <div className="um-pc-loan-section">
                    <div className="um-pc-loan-section-title">
                      <div className="um-pc-loan-category-title municipal">
                        <span>🏛️</span>
                        <span>Fundo Municipal de Fomento · Conselho de Nova Liberdade D03</span>
                      </div>
                      <span className="um-pc-rep-badge lvl3">Requer Reputação ⭐⭐⭐ (Nível 3+)</span>
                    </div>

                    {!creditStatus.municipalUnlocked ? (
                      <div className="um-pc-loan-locked-box" style={{ borderColor: 'rgba(87, 200, 197, 0.4)', background: 'rgba(10, 25, 28, 0.65)' }}>
                        <div className="um-pc-loan-locked-icon" style={{ background: 'rgba(87, 200, 197, 0.15)', borderColor: '#57C8C5', color: '#57C8C5' }}>
                          <Lock size={22} />
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#57C8C5' }}>
                            Crédito Municipal Não Aprovado (Requer Reputação Nível 3)
                          </div>
                          <div className="um-pc-muted" style={{ fontSize: 11, marginTop: 4 }}>
                            {creditStatus.municipalLockReason}
                          </div>
                          <div style={{ marginTop: 8, fontSize: 11, color: '#E8D7B6' }}>
                            Progresso Atual: Nível {state.reputationStars} de 3 Estrelas. Conquiste o respeito da colônia para liberar verbas públicas!
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="um-pc-loan-grid">
                        {LOAN_OFFERS.filter((o) => o.category === 'municipal').map((offer) => {
                          const canTake = canTakeLoan(state, offer.id);
                          const isAlreadyActive = activeLoans.some((l) => l.offerId === offer.id);

                          return (
                            <div key={offer.id} className="um-pc-loan-card municipal">
                              <div>
                                <div className="um-pc-loan-badge-tag municipal">{offer.badge}</div>
                                <div className="um-pc-loan-card-name">{offer.name}</div>
                                <div className="um-pc-loan-card-lender">{offer.lenderTitle}</div>

                                <div className="um-pc-loan-stat-box">
                                  <div className="um-pc-loan-stat-row">
                                    <span className="um-pc-loan-stat-label">Aporte Imediato:</span>
                                    <span className="um-pc-loan-stat-val" style={{ color: '#57C8C5' }}>
                                      +Cr$ {offer.principal}
                                    </span>
                                  </div>
                                  <div className="um-pc-loan-stat-row">
                                    <span className="um-pc-loan-stat-label">Total a Devolver:</span>
                                    <span className="um-pc-loan-stat-val" style={{ color: '#E8D7B6' }}>
                                      Cr$ {offer.totalRepayment}
                                    </span>
                                  </div>
                                  <div className="um-pc-loan-stat-row">
                                    <span className="um-pc-loan-stat-label">Prazo & Parcela:</span>
                                    <span className="um-pc-loan-stat-val" style={{ color: '#88CFC4' }}>
                                      {offer.durationDays} dias ({offer.dailyInstallment}/dia)
                                    </span>
                                  </div>
                                  <div className="um-pc-loan-stat-row" style={{ marginTop: 2 }}>
                                    <span className="um-pc-loan-stat-label">Bônus de Quitação:</span>
                                    <span className="um-pc-loan-stat-val" style={{ color: '#79883D' }}>
                                      +{offer.reputationBonusOnRepay} pts Reputação
                                    </span>
                                  </div>
                                </div>

                                <div className="um-pc-loan-flavor">"{offer.flavorQuote}"</div>
                              </div>

                              <button
                                type="button"
                                className="um-pc-action-btn"
                                disabled={!canTake.allowed}
                                onClick={() => handleTakeLoan(offer.id)}
                                title={!canTake.allowed ? canTake.reason : undefined}
                                style={{
                                  width: '100%',
                                  borderColor: '#57C8C5',
                                  color: '#57C8C5',
                                  opacity: canTake.allowed ? 1 : 0.5,
                                  marginTop: 8,
                                }}
                              >
                                {isAlreadyActive ? 'Contrato em Andamento' : `Aprovar Financiamento (+Cr$ ${offer.principal})`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}

              {tab === 'imoveis' && (
                <>
                  <h2 className="um-pc-heading">Imóveis & Império Comercial</h2>
                  <div className="um-pc-card" style={{ marginBottom: 16 }}>
                    <Building2 size={24} color="#E29A3C" />
                    <div>
                      <div className="um-pc-kpi-label">Rendimento Passivo Total do Império</div>
                      <div className="um-pc-kpi-val" style={{ color: '#E29A3C' }}>
                        Cr$ {(state.properties || []).filter(p => p.owned).reduce((s, p) => s + (p.incomePerHour * p.level), 0)} / hora
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {(state.properties || []).map((prop) => (
                      <div key={prop.id} className="um-pc-panel" style={{ border: prop.owned ? '1px solid #57C8C5' : '1px solid #64534B' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 700, color: prop.owned ? '#57C8C5' : '#E8D7B6', fontSize: 13 }}>
                            {prop.name}
                          </span>
                          <span className="um-pc-muted" style={{ fontSize: 10 }}>{prop.district}</span>
                        </div>
                        <div className="um-pc-muted" style={{ fontSize: 11, marginTop: 4 }}>{prop.description}</div>
                        
                        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>
                          <span>Rendimento: +Cr$ {prop.incomePerHour * prop.level}/h</span>
                          <span>{prop.owned ? `Nível ${prop.level}` : `Preço: Cr$ ${prop.cost}`}</span>
                        </div>

                        <div style={{ marginTop: 12 }}>
                          {prop.owned ? (
                            <button
                              type="button"
                              className="um-pc-action-btn amber"
                              style={{ width: '100%' }}
                              onClick={() => onUpgradeProperty(prop.id)}
                            >
                              Expandir Nível {prop.level + 1} (Cr$ {prop.upgradeCost})
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="um-pc-action-btn"
                              style={{ width: '100%', borderColor: '#57C8C5', color: '#57C8C5' }}
                              onClick={() => onBuyProperty(prop.id)}
                            >
                              Comprar Imóvel (Cr$ {prop.cost})
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {tab === 'config' && (
                <>
                  <h2 className="um-pc-heading">Configurações da Loja & Dados</h2>
                  <div className="um-pc-panel">
                    <label htmlFor="pc-terminal-shop-name" className="um-pc-muted">
                      Texto do Letreiro da Loja
                    </label>
                    <input
                      id="pc-terminal-shop-name"
                      className="um-input"
                      style={{ marginTop: 6, marginBottom: 12, borderColor: '#57C8C5', background: '#071414' }}
                      value={state.shopName}
                      onChange={(e) => onUpdateShopName(e.target.value)}
                    />

                    <div className="um-pc-panel-title" style={{ marginTop: 6 }}>
                      Backup Local do Save
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                      <button type="button" className="um-pc-action-btn" onClick={onExportJson}>
                        <Download size={14} />
                        <span>Exportar JSON</span>
                      </button>
                      <button type="button" className="um-pc-action-btn" onClick={onImportClick}>
                        <Upload size={14} />
                        <span>Importar JSON</span>
                      </button>
                      <button type="button" className="um-pc-action-btn danger" onClick={onResetSave}>
                        <Trash2 size={14} />
                        <span>Reiniciar Save</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>
        </div>

        {/* Lower Monitor Bezel Bar */}
        <div className="um-pc-bezel-footer">
          <div className="um-pc-brand-stamp">TERMINAL DE GESTÃO · DISTRITO 3</div>
          <div className="um-pc-leds">
            <span className="um-pc-led-box">
              <span className="um-pc-led active" />
              <span className="um-pc-led" />
            </span>
            <button type="button" className="um-pc-hw-btn" onClick={onClose} title="Voltar ao Balcão">
              ESC
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
