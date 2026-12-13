import React from 'react';
import { MessageSquare, Search, SlidersHorizontal, X } from 'lucide-react';
import type { ClientEncounter, InventoryItem } from '../data/types';
import { PixelClientBust } from './PixelSprites';

export interface ClientArrivalAnimationProps {
  client: ClientEncounter | null;
}

/**
 * Overlay animation inside .um-shop-viewport showing the customer entering
 * through the Box 07 door on the left and walking smoothly to the counter.
 */
export const ClientArrivalAnimation: React.FC<ClientArrivalAnimationProps> = ({ client }) => {
  if (!client) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 48,
        overflow: 'hidden',
      }}
    >
      {/* Warm doorway light pulse on the left shop door */}
      <div className="um-door-flash" />

      {/* Walking customer track from door (14%) to counter center (43%) */}
      <div className="um-client-walk-track">
        <div className="um-client-walk-bob">
          <div
            style={{
              background: 'rgba(12, 10, 16, 0.72)',
              border: '1px solid #8F4A1E',
              borderRadius: 4,
              padding: 4,
              boxShadow: '0 8px 20px rgba(0,0,0,0.75)',
            }}
          >
            <PixelClientBust
              coatColor={client.coatColor}
              skinColor={client.skinColor}
              name={client.name}
            />
          </div>
          <div
            style={{
              marginTop: 4,
              textAlign: 'center',
              fontFamily: 'Pixelify Sans, monospace',
              fontSize: 11,
              color: '#FEF3C7',
              background: 'rgba(18, 15, 23, 0.9)',
              border: '1px solid #C87834',
              borderRadius: 2,
              padding: '1px 6px',
              whiteSpace: 'nowrap',
            }}
          >
            {client.name}
          </div>
        </div>
      </div>

      {/* Subtle bottom status pill during 1.1s walk */}
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(18, 15, 23, 0.92)',
          border: '1px solid #8F4A1E',
          borderRadius: 3,
          padding: '5px 14px',
          fontFamily: 'Pixelify Sans, monospace',
          fontSize: 12,
          color: '#E29A3C',
          boxShadow: '0 6px 18px rgba(0,0,0,0.8)',
          whiteSpace: 'nowrap',
        }}
      >
        🔔 {client.name} abriu a porta e está indo até o balcão...
      </div>
    </div>
  );
};

export interface CounterClientRibbonProps {
  client: ClientEncounter;
  selectedItem: InventoryItem | null;
  inspectorOpen: boolean;
  onInspectLupa: () => void;
  onOpenDialogue: () => void;
  onToggleNegotiate: () => void;
  onDismiss: () => void;
}

/**
 * Compact, single-row greeting bar anchored to the very bottom of the viewport
 * so the counter, client bust, and inspection mat remain unobstructed upon arrival.
 */
export const CounterClientRibbon: React.FC<CounterClientRibbonProps> = ({
  client,
  selectedItem,
  inspectorOpen,
  onInspectLupa,
  onOpenDialogue,
  onToggleNegotiate,
  onDismiss,
}) => {
  const totalValue = client.items.reduce((sum, entry) => sum + entry.offerPrice, 0);
  const modeTag =
    client.mode === 'buy_from_vitrine'
      ? `Compra · Cr$ ${totalValue}`
      : `Oferta · Cr$ ${totalValue}`;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 8,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 58,
        width: '96%',
        maxWidth: 740,
        background: 'linear-gradient(180deg, rgba(28, 22, 34, 0.96) 0%, rgba(15, 12, 20, 0.96) 100%)',
        border: '2px solid #8F4A1E',
        outline: '1px solid #1E130B',
        borderRadius: 4,
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.85)',
        padding: '7px 11px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        pointerEvents: 'auto',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              fontFamily: 'Pixelify Sans, monospace',
              fontSize: 13,
              fontWeight: 700,
              color: '#FEF3C7',
            }}
          >
            {client.name}
          </span>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10,
              fontWeight: 700,
              color: client.mode === 'buy_from_vitrine' ? '#7CC447' : '#E29A3C',
              background: 'rgba(9, 7, 14, 0.7)',
              border: '1px solid #334155',
              padding: '1px 6px',
              borderRadius: 2,
            }}
          >
            {modeTag}
          </span>
          {selectedItem && (
            <span
              style={{
                fontSize: 10,
                color: selectedItem.inspectedLupa ? '#57C8C5' : '#94A3B8',
                whiteSpace: 'nowrap',
              }}
            >
              {selectedItem.inspectedLupa ? '✓ Lupa ok' : '• Não avaliado'}
            </span>
          )}
        </div>
        <div
          style={{
            fontSize: 11,
            color: '#CBD5E1',
            marginTop: 2,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={client.dialogue}
        >
          “{client.dialogue}”
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <button
          type="button"
          className="um-btn"
          style={{ padding: '5px 9px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}
          onClick={onInspectLupa}
          title="Abrir Lupa tátil neste objeto"
        >
          <Search size={12} color="#E29A3C" />
          <span>Lupa</span>
        </button>
        <button
          type="button"
          className="um-btn um-btn-cyan"
          style={{ padding: '5px 9px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}
          onClick={onOpenDialogue}
        >
          <MessageSquare size={12} />
          <span>Conversar</span>
        </button>
        <button
          type="button"
          className={`um-btn ${inspectorOpen ? '' : 'um-btn-primary'}`}
          style={{ padding: '5px 10px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}
          onClick={onToggleNegotiate}
        >
          <SlidersHorizontal size={12} />
          <span>{inspectorOpen ? 'Ocultar Ficha' : 'Negociar'}</span>
        </button>
        <button
          type="button"
          className="um-btn um-btn-danger"
          style={{ padding: '5px 7px', fontSize: 11 }}
          onClick={onDismiss}
          title="Dispensar cliente"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  );
};
