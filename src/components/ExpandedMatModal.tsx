import React from 'react';
import { BulletinItem, ClientEncounter, InventoryItem } from '../data/types';
import { computeRepairEstimate } from '../data/gameData';
import { PixelCounterItem } from './PixelSprites';
import { playRepairClink, playMenuSelect, playCoinChime, playErrorBuzz } from '../engine/sfx';

export interface ExpandedMatModalProps {
  isOpen: boolean;
  client: ClientEncounter;
  bulletin: BulletinItem;
  selectedItemId: string | null;
  hasLupa: boolean;
  hasScanner: boolean;
  onClose: () => void;
  onSelectItem: (itemId: string) => void;
  onInspectLupa: () => void;
  onScan: () => void;
  onBuySingle: (itemId: string) => void;
  onBuyAll: () => void;
}

export const ExpandedMatModal: React.FC<ExpandedMatModalProps> = ({
  isOpen,
  client,
  bulletin,
  selectedItemId,
  hasLupa,
  hasScanner,
  onClose,
  onSelectItem,
  onInspectLupa,
  onScan,
  onBuySingle,
  onBuyAll,
}) => {
  if (!isOpen) return null;

  const items = client.items ?? [];
  const selectedEntry = items.find((e) => e.item.id === selectedItemId) ?? items[0] ?? null;
  const totalLotPrice = items.reduce((sum, e) => sum + e.offerPrice, 0);

  const getConditionColor = (cond: InventoryItem['condition']) => {
    switch (cond) {
      case 'broken':
        return '#EF4444';
      case 'worn':
        return '#F59E0B';
      case 'good':
        return '#10B981';
      case 'mint':
        return '#38BDF8';
      default:
        return '#9CA3AF';
    }
  };

  const getConditionLabel = (cond: InventoryItem['condition']) => {
    switch (cond) {
      case 'broken':
        return 'Danificado';
      case 'worn':
        return 'Gasto / Usado';
      case 'good':
        return 'Bom Estado';
      case 'mint':
        return 'Excelente';
      default:
        return cond;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        backgroundColor: 'rgba(10, 8, 14, 0.88)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        userSelect: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          maxHeight: '92vh',
          background: 'linear-gradient(180deg, #241D17 0%, #15111A 100%)',
          border: '3px solid #8F4A1E',
          outline: '2px solid #2B160B',
          borderRadius: 6,
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.95), inset 0 0 24px rgba(226, 154, 60, 0.14)',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: '"Pixelify Sans", monospace',
        }}
      >
        {/* Corner Rivet Details */}
        <div style={{ position: 'absolute', top: 5, left: 5, width: 6, height: 6, background: '#D97724', borderRadius: '50%', boxShadow: '0 0 4px #000' }} />
        <div style={{ position: 'absolute', top: 5, right: 5, width: 6, height: 6, background: '#D97724', borderRadius: '50%', boxShadow: '0 0 4px #000' }} />
        <div style={{ position: 'absolute', bottom: 5, left: 5, width: 6, height: 6, background: '#D97724', borderRadius: '50%', boxShadow: '0 0 4px #000' }} />
        <div style={{ position: 'absolute', bottom: 5, right: 5, width: 6, height: 6, background: '#D97724', borderRadius: '50%', boxShadow: '0 0 4px #000' }} />

        {/* Modal Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 20px',
            background: 'linear-gradient(90deg, #2B1E16 0%, #1A131F 100%)',
            borderBottom: '2px solid #6D411C',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 20 }}>⤢</span>
            <div>
              <div style={{ fontSize: 16, color: '#FFB83D', fontWeight: 700, letterSpacing: '0.08em' }}>
                MESA DE INSPEÇÃO · LOTE DE PEÇAS NA BANCADA
              </div>
              <div style={{ fontSize: 11, color: '#A99AA8' }}>
                Cliente: <strong style={{ color: '#E8D7B6' }}>{client.name}</strong> [{client.archetype}] ·{' '}
                <strong style={{ color: '#57C8C5' }}>{items.length} objetos</strong> dispostos no tapete
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playMenuSelect();
              onClose();
            }}
            style={{
              background: '#2B1B15',
              border: '1px solid #8F4A1E',
              color: '#FFB83D',
              borderRadius: 4,
              padding: '6px 12px',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 2px 6px rgba(0,0,0,0.6)',
            }}
          >
            <span>✕</span>
            <span>VOLTAR AO BALCÃO</span>
          </button>
        </div>

        {/* Main Inspection Mat View (The Grid from User Screenshot) */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 20,
            background: '#120F17',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {/* Mat Simulation Frame */}
          <div
            style={{
              position: 'relative',
              background: '#181422',
              border: '2px solid #3B3346',
              borderRadius: 6,
              padding: 16,
              boxShadow: 'inset 0 0 30px rgba(0, 0, 0, 0.8), 0 4px 16px rgba(0,0,0,0.6)',
            }}
          >
            {/* Golden Corner Brackets on the Mat (exactly like screenshot) */}
            <div style={{ position: 'absolute', top: 8, left: 8, width: 14, height: 14, borderTop: '2px solid #E29A3C', borderLeft: '2px solid #E29A3C' }} />
            <div style={{ position: 'absolute', top: 8, right: 8, width: 14, height: 14, borderTop: '2px solid #E29A3C', borderRight: '2px solid #E29A3C' }} />
            <div style={{ position: 'absolute', bottom: 8, left: 8, width: 14, height: 14, borderBottom: '2px solid #E29A3C', borderLeft: '2px solid #E29A3C' }} />
            <div style={{ position: 'absolute', bottom: 8, right: 8, width: 14, height: 14, borderBottom: '2px solid #E29A3C', borderRight: '2px solid #E29A3C' }} />

            {/* Grid Items List */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: items.length === 1 ? '1fr' : items.length === 2 ? '1fr 1fr' : 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: 14,
              }}
            >
              {items.map((entry, idx) => {
                const isSel = entry.item.id === selectedEntry?.item.id;
                const est = computeRepairEstimate(entry.item, bulletin);
                const condColor = getConditionColor(entry.item.condition);

                return (
                  <div
                    key={entry.item.id}
                    onClick={() => {
                      playRepairClink();
                      onSelectItem(entry.item.id);
                    }}
                    style={{
                      background: isSel
                        ? 'linear-gradient(180deg, #2A2133 0%, #1A1424 100%)'
                        : 'linear-gradient(180deg, #1C1726 0%, #130F1A 100%)',
                      border: `2px solid ${isSel ? '#E29A3C' : '#3E344A'}`,
                      borderRadius: 4,
                      padding: 12,
                      cursor: 'pointer',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      boxShadow: isSel
                        ? '0 0 16px rgba(226, 154, 60, 0.35), inset 0 0 10px rgba(226, 154, 60, 0.15)'
                        : '0 2px 8px rgba(0,0,0,0.4)',
                      transition: 'all 0.15s ease-in-out',
                    }}
                  >
                    {/* Item Badge & Index */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '1px 6px',
                          borderRadius: 2,
                          background: isSel ? '#E29A3C' : '#2A2236',
                          color: isSel ? '#17131E' : '#E8D7B6',
                        }}
                      >
                        #{idx + 1} · {entry.item.category.toUpperCase()}
                      </span>

                      {isSel && (
                        <span style={{ fontSize: 9, color: '#57C8C5', fontWeight: 700 }}>
                          ● SELECIONADO
                        </span>
                      )}
                    </div>

                    {/* Sprite Display Box */}
                    <div
                      style={{
                        height: 82,
                        background: '#0D0A12',
                        border: '1px solid #2B2336',
                        borderRadius: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        padding: 6,
                      }}
                    >
                      <PixelCounterItem item={entry.item} category={entry.item.category} size={68} showSlotBadge={true} />

                      {/* Scanned / Inspected Mini Indicators */}
                      <div style={{ position: 'absolute', bottom: 4, right: 6, display: 'flex', gap: 4 }}>
                        {entry.item.inspectedLupa && (
                          <span style={{ fontSize: 10 }} title="Inspecionado com Lupa">
                            🔍
                          </span>
                        )}
                        {entry.item.scanned && (
                          <span style={{ fontSize: 10 }} title="Escaneado">
                            ⚡
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Item Name */}
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#FFD078', lineHeight: 1.2 }}>
                      {entry.item.name}
                    </div>

                    {/* Condition Status */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10 }}>
                      <span style={{ color: '#A99AA8' }}>Estado:</span>
                      <span style={{ color: condColor, fontWeight: 700 }}>
                        {getConditionLabel(entry.item.condition)}
                      </span>
                    </div>

                    {/* Offer Price */}
                    <div
                      style={{
                        background: 'rgba(226, 154, 60, 0.12)',
                        border: '1px solid rgba(226, 154, 60, 0.3)',
                        padding: '4px 8px',
                        borderRadius: 3,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontSize: 10, color: '#E8D7B6' }}>Oferta do Cliente:</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#E29A3C' }}>
                        Cr$ {entry.offerPrice}
                      </span>
                    </div>

                    {/* Inspection Details (If Lupa was used) */}
                    {entry.item.inspectedLupa ? (
                      <div
                        style={{
                          background: '#13191D',
                          border: '1px solid #233D3B',
                          borderRadius: 3,
                          padding: '5px 8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 3,
                          fontSize: 9,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#889BA3' }}>Valor de Mercado:</span>
                          <span style={{ color: '#57C8C5', fontWeight: 700 }}>Cr$ {est.currentValue}</span>
                        </div>
                        {est.needsRepair && (
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#889BA3' }}>Custo Conserto:</span>
                            <span style={{ color: '#F59E0B' }}>Cr$ {est.repairCost}</span>
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#889BA3' }}>Após Conserto:</span>
                          <span style={{ color: '#10B981', fontWeight: 700 }}>Cr$ {est.repairedValue}</span>
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          background: '#1C1518',
                          border: '1px dashed #4A2B2D',
                          borderRadius: 3,
                          padding: '4px 6px',
                          fontSize: 9,
                          color: '#C4757A',
                          textAlign: 'center',
                        }}
                      >
                        🔍 Lupa pendente para avaliar detalhes internos
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Bar: Batch Actions & Totals */}
        <div
          style={{
            padding: '14px 20px',
            background: 'linear-gradient(180deg, #1C1722 0%, #120F16 100%)',
            borderTop: '2px solid #5C3A24',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          {/* Summary Column */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div>
              <div style={{ fontSize: 11, color: '#A99AA8' }}>RESUMO DO LOTE</div>
              <div style={{ fontSize: 15, color: '#E8D7B6', fontWeight: 700 }}>
                {items.length} {items.length === 1 ? 'Objeto' : 'Objetos na mesa'}
              </div>
            </div>

            <div style={{ height: 30, width: 1, background: '#3A2E44' }} />

            <div>
              <div style={{ fontSize: 11, color: '#A99AA8' }}>TOTAL PEDIDO PELO LOTE</div>
              <div style={{ fontSize: 18, color: '#E29A3C', fontWeight: 800 }}>
                Cr$ {totalLotPrice}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {selectedEntry && !selectedEntry.item.inspectedLupa && (
              <button
                type="button"
                onClick={() => {
                  if (!hasLupa) {
                    playErrorBuzz();
                    return;
                  }
                  playRepairClink();
                  onInspectLupa();
                }}
                style={{
                  background: '#23323B',
                  border: '1px solid #4D8A99',
                  color: '#7CE8E2',
                  padding: '7px 14px',
                  borderRadius: 4,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>🔍</span>
                <span>INSPECIONAR COM LUPA</span>
              </button>
            )}

            {selectedEntry && (
              <button
                type="button"
                onClick={() => {
                  playCoinChime();
                  onBuySingle(selectedEntry.item.id);
                }}
                style={{
                  background: 'linear-gradient(180deg, #3A2C21 0%, #251B14 100%)',
                  border: '1px solid #C87834',
                  color: '#FFB83D',
                  padding: '7px 14px',
                  borderRadius: 4,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                COMPRAR SELECIONADO (Cr$ {selectedEntry.offerPrice})
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playCoinChime();
                onBuyAll();
                onClose();
              }}
              style={{
                background: 'linear-gradient(180deg, #E29A3C 0%, #A35A19 100%)',
                border: '1px solid #FFD078',
                color: '#160E07',
                padding: '7px 18px',
                borderRadius: 4,
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(226, 154, 60, 0.4)',
              }}
            >
              📦 COMPRAR LOTE COMPLETO (Cr$ {totalLotPrice})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
