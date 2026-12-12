import React from 'react';
import { Package, Shield, ArrowUpRight, Trash2, ArrowRight } from 'lucide-react';
import type { GameState, InventoryItem, ItemCondition } from '../data/types';
import { BACKPACK_CONFIG } from '../data/gameData';
import { PixelCounterItem } from './PixelSprites';

interface BackpackModalProps {
  isOpen: boolean;
  state: GameState;
  onClose: () => void;
  onUpgradeBackpack: () => void;
  onTransferToShop: (itemId: string) => void;
  onTransferAllToShop: () => void;
  onDiscardItem: (itemId: string) => void;
  computeValue: (item: InventoryItem) => { total: number; reasons: string[] };
  conditionLabel: (c: ItemCondition) => string;
}

export function BackpackModal({
  isOpen,
  state,
  onClose,
  onUpgradeBackpack,
  onTransferToShop,
  onTransferAllToShop,
  onDiscardItem,
  computeValue,
  conditionLabel,
}: BackpackModalProps) {
  if (!isOpen) return null;

  const currentTierConfig = BACKPACK_CONFIG[state.backpackTier];
  const items = state.backpackInventory;
  const isFull = items.length >= currentTierConfig.capacity;
  const nextTier = state.backpackTier < 3 ? ((state.backpackTier + 1) as 1 | 2 | 3) : null;
  const nextTierConfig = nextTier ? BACKPACK_CONFIG[nextTier] : null;
  const canUpgrade = nextTierConfig && state.money >= nextTierConfig.upgradeCost;

  const conditionClass = (c: ItemCondition) => {
    if (c === 'broken') return 'um-state-broken';
    if (c === 'worn') return 'um-state-worn';
    if (c === 'good') return 'um-state-good';
    return 'um-state-mint';
  };

  return (
    <div className="um-modal-backdrop">
      <div className="um-modal" style={{ maxWidth: 640 }}>
        <div className="um-modal-header">
          <div className="um-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <PixelCounterItem
              spriteUrl={state.backpackTier >= 2 ? '/sprites/objetos/mochila_exp002.png' : '/sprites/objetos/mochila_exp001.png'}
              size={30}
            />
            <span>Mochila Evolutiva · {currentTierConfig.name}</span>
          </div>
          <button type="button" className="um-btn" onClick={onClose}>
            Fechar
          </button>
        </div>

        <div className="um-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Capacity Bar & Tier Upgrade Banner */}
          <div
            style={{
              padding: '10px 12px',
              background: 'var(--bg-void)',
              border: '1px solid var(--border-steel)',
              borderRadius: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-main)' }}>
                Capacidade: {items.length} / {currentTierConfig.capacity} slots
              </span>
              <span className="um-meta-line" style={{ marginTop: 0, color: isFull ? '#DF7B75' : '#57C8C5' }}>
                {isFull ? 'Mochila Cheia!' : 'Espaço Disponível'}
              </span>
            </div>
            <div className="um-stamina-track" style={{ width: '100%', height: 8 }}>
              <div
                className="um-stamina-fill"
                style={{
                  width: `${Math.min(100, Math.round((items.length / currentTierConfig.capacity) * 100))}%`,
                  backgroundColor: isFull ? '#DF7B75' : '#57C8C5',
                }}
              />
            </div>

            {nextTierConfig && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 4,
                  paddingTop: 8,
                  borderTop: '1px dashed var(--border-steel)',
                }}
              >
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-amber)' }}>
                    Próximo Nível: {nextTierConfig.name} ({nextTierConfig.capacity} slots)
                  </div>
                  <div className="um-meta-line" style={{ marginTop: 1 }}>
                    Custo de evolução: Cr$ {nextTierConfig.upgradeCost}
                  </div>
                </div>
                <button
                  type="button"
                  className={`um-btn ${canUpgrade ? 'um-btn-primary' : ''}`}
                  disabled={!canUpgrade}
                  onClick={onUpgradeBackpack}
                  style={{ fontSize: 11, padding: '5px 10px' }}
                >
                  <ArrowUpRight size={13} />
                  Evoluir Mochila (Cr$ {nextTierConfig.upgradeCost})
                </button>
              </div>
            )}
          </div>

          {/* Action Header for Items */}
          {items.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="um-ctx-kicker" style={{ color: 'var(--text-muted)' }}>
                Itens guardados na mochila ({items.length})
              </span>
              <button
                type="button"
                className="um-btn um-btn-cyan"
                style={{ fontSize: 11, padding: '4px 10px' }}
                onClick={onTransferAllToShop}
              >
                <ArrowRight size={13} />
                Descarregar Tudo na Loja
              </button>
            </div>
          )}

          {/* Items List */}
          {items.length === 0 ? (
            <div
              style={{
                padding: '32px 16px',
                textAlign: 'center',
                background: 'var(--bg-void)',
                border: '1px solid var(--border-steel)',
                borderRadius: 2,
                color: 'var(--text-muted)',
                fontSize: 13,
              }}
            >
              Sua mochila está vazia. Explore o Distrito 3, visite o Ferro-velho ou vasculhe o Lixão para coletar equipamentos e peças!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, overflowY: 'auto' }}>
              {items.map((it) => {
                const refVal = computeValue(it).total;
                return (
                  <div
                    key={it.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      background: 'var(--bg-void)',
                      border: '1px solid var(--border-steel)',
                      borderRadius: 2,
                    }}
                  >
                    <div style={{ width: 42, height: 42, flexShrink: 0 }}>
                      <PixelCounterItem item={it} category={it.category} size={40} showSlotBadge={true} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {it.name}
                      </div>
                      <div className="um-meta-line" style={{ marginTop: 2 }}>
                        <span className={conditionClass(it.condition)}>{conditionLabel(it.condition)}</span> · {it.category} · Ref. Cr$ {refVal}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        className="um-btn um-btn-primary"
                        style={{ fontSize: 11, padding: '5px 8px' }}
                        onClick={() => onTransferToShop(it.id)}
                      >
                        Enviar p/ Loja
                      </button>
                      <button
                        type="button"
                        className="um-btn um-btn-danger"
                        style={{ fontSize: 11, padding: '5px 8px' }}
                        onClick={() => onDiscardItem(it.id)}
                        title="Descartar item"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
