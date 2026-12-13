import React, { useEffect, useState } from 'react';
import { ShieldAlert, Sparkles, Tag, X } from 'lucide-react';
import type { InventoryItem, LicenseState } from '../data/types';
import { PixelCounterItem } from './PixelSprites';
import {
  FORGED_SEAL_PRESETS,
  getBrandSuggestions,
  getItemLegalityStatus,
  LABELER_COSTS,
} from '../engine/inspectionEngine';

export interface LabelerModalProps {
  isOpen: boolean;
  item: InventoryItem | null;
  licenses: LicenseState;
  money: number;
  onClose: () => void;
  onApply: (mode: 'standard' | 'brand' | 'forge', customText?: string) => void;
}

export const LabelerModal: React.FC<LabelerModalProps> = ({
  isOpen,
  item,
  licenses,
  money,
  onClose,
  onApply,
}) => {
  const [brandInput, setBrandInput] = useState('');
  const [selectedSeal, setSelectedSeal] = useState<string>(FORGED_SEAL_PRESETS[0]);

  useEffect(() => {
    if (isOpen && item) {
      setBrandInput(item.customBrandName || getBrandSuggestions(item)[0]);
      setSelectedSeal(item.forgedLabelTitle || FORGED_SEAL_PRESETS[0]);
    }
  }, [isOpen, item?.id]);

  if (!isOpen || !item) return null;

  const legality = getItemLegalityStatus(item, licenses, true);
  const suggestions = getBrandSuggestions(item);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 130,
        backgroundColor: 'rgba(9, 7, 14, 0.86)',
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
          maxWidth: 640,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'linear-gradient(180deg, #1E1924 0%, #120F17 100%)',
          border: '3px solid #8F4A1E',
          outline: '2px solid #2B160B',
          borderRadius: 6,
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.95), inset 0 0 22px rgba(226, 154, 60, 0.14)',
          padding: 18,
          position: 'relative',
          color: '#E8D7B6',
        }}
      >
        {/* Corner Rivets */}
        <div style={{ position: 'absolute', top: 6, left: 6, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', top: 6, right: 6, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: 6, left: 6, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: 6, right: 6, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid #334155', paddingBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Tag size={18} color="#E29A3C" />
            <div>
              <div style={{ fontFamily: 'Pixelify Sans, monospace', fontSize: 16, color: '#FEF3C7', letterSpacing: 0.6 }}>
                ETIQUETADOR MECÂNICO · BOX 07
              </div>
              <div style={{ fontSize: 12, color: '#A99AA8' }}>
                Caixa atual: <strong style={{ color: '#E29A3C', fontFamily: 'JetBrains Mono, monospace' }}>Cr$ {money}</strong>
              </div>
            </div>
          </div>
          <button type="button" className="um-btn" style={{ padding: '4px 10px' }} onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        {/* Selected Item Summary */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 12,
            padding: '10px 12px',
            background: '#0F0D14',
            border: '1px solid #2B3447',
            borderRadius: 4,
          }}
        >
          <div className="um-ctx-item-thumb" style={{ width: 48, height: 48 }}>
            <PixelCounterItem item={item} category={item.category} size={44} showSlotBadge={true} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#FEF3C7' }}>{item.name}</div>
            <div style={{ fontSize: 12, color: '#A99AA8', marginTop: 2 }}>
              {item.category} · {item.origin}
            </div>
            <div style={{ fontSize: 11, marginTop: 4, color: legality.color, fontWeight: 700 }}>
              [{legality.label}] <span style={{ fontWeight: 400, color: '#CBD5E1' }}>— {legality.detail}</span>
            </div>
          </div>
        </div>

        {/* Mode Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
          {/* 1. Etiqueta Padrão */}
          <div style={{ padding: 12, background: '#15121C', border: '1px solid #334155', borderRadius: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div style={{ fontFamily: 'Pixelify Sans, monospace', fontSize: 14, color: '#57C8C5' }}>
                  1. Etiqueta de Preço e Origem
                </div>
                <div style={{ fontSize: 12, color: '#A99AA8', marginTop: 2 }}>
                  +15% no valor de referência · Registro limpo e sem risco em vistorias.
                </div>
              </div>
              <button
                type="button"
                className="um-btn um-btn-cyan"
                disabled={item.labeled || money < LABELER_COSTS.standard}
                onClick={() => onApply('standard')}
              >
                {item.labeled ? 'Já etiquetado' : `Aplicar (Cr$ ${LABELER_COSTS.standard})`}
              </button>
            </div>
          </div>

          {/* 2. Renomeação Comercial */}
          <div style={{ padding: 12, background: '#15121C', border: '1px solid #8F4A1E', borderRadius: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'Pixelify Sans, monospace', fontSize: 14, color: '#E29A3C' }}>
              <Sparkles size={14} />
              <span>2. Renomeação Comercial (Apelo de Vitrine)</span>
            </div>
            <div style={{ fontSize: 12, color: '#A99AA8', marginTop: 2 }}>
              Substitui o nome comum por uma marca atrativa dos Carvalhos (+25% no valor total, sem risco legal).
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {suggestions.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  className="um-btn"
                  style={{ fontSize: 11, padding: '4px 8px' }}
                  onClick={() => setBrandInput(sug)}
                >
                  {sug}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                type="text"
                maxLength={44}
                className="um-input"
                style={{ flex: 1 }}
                value={brandInput}
                onChange={(e) => setBrandInput(e.target.value)}
                placeholder="Nome comercial na etiqueta..."
              />
              <button
                type="button"
                className="um-btn um-btn-primary"
                disabled={money < LABELER_COSTS.brand || !brandInput.trim()}
                onClick={() => onApply('brand', brandInput)}
              >
                Gravar (Cr$ {LABELER_COSTS.brand})
              </button>
            </div>
          </div>

          {/* 3. Falsificação / Branqueamento */}
          <div style={{ padding: 12, background: '#1A1115', border: '1px solid #991B1B', borderRadius: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'Pixelify Sans, monospace', fontSize: 14, color: '#F87171' }}>
              <ShieldAlert size={14} />
              <span>3. Forjar Selo de Legalidade (&quot;Branqueamento&quot;)</span>
            </div>
            <div style={{ fontSize: 12, color: '#E5B8B8', marginTop: 2 }}>
              Mascara itens <strong style={{ color: '#FCA5A5' }}>ROUBADOS</strong> ou <strong style={{ color: '#FDBA74' }}>SEM ALVARÁ</strong> como <em>[ LEGALIZADO VIA ETIQUETA ]</em> para vender normalmente na vitrine. Aumenta a <strong>Atenção da Guarda (+12)</strong> e gera multa pesada se pego na luz UV.
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {FORGED_SEAL_PRESETS.map((seal) => (
                <button
                  key={seal}
                  type="button"
                  className={`um-btn ${selectedSeal === seal ? 'um-btn-danger' : ''}`}
                  style={{ fontSize: 11, padding: '4px 8px' }}
                  onClick={() => setSelectedSeal(seal)}
                >
                  {seal}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
              <button
                type="button"
                className="um-btn um-btn-danger"
                disabled={item.forgedLegalLabel || money < LABELER_COSTS.forge}
                onClick={() => onApply('forge', selectedSeal)}
              >
                {item.forgedLegalLabel
                  ? 'Selo já forjado neste item'
                  : `Forjar Selo (Cr$ ${LABELER_COSTS.forge})`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
