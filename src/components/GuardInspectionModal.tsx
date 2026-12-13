import React from 'react';
import { CheckCircle2, EyeOff, FileWarning, ShieldAlert } from 'lucide-react';
import type { GuardInspectionReport, GuardWantedAlert } from '../data/types';
import { PixelDialoguePortrait } from './PixelSprites';

export type GuardModalPayload =
  | { kind: 'alert'; alert: GuardWantedAlert }
  | { kind: 'inspection'; report: GuardInspectionReport };

export interface GuardInspectionModalProps {
  modal: GuardModalPayload | null;
  onClose: () => void;
}

export const GuardInspectionModal: React.FC<GuardInspectionModalProps> = ({ modal, onClose }) => {
  if (!modal) return null;

  const isAlert = modal.kind === 'alert';
  const accentColor = isAlert
    ? '#E29A3C'
    : modal.report.cleanPass
      ? '#7CC447'
      : '#EF4444';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 135,
        backgroundColor: 'rgba(9, 7, 14, 0.88)',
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
          maxWidth: 620,
          background: 'linear-gradient(180deg, #1A1721 0%, #110E16 100%)',
          border: `3px solid ${accentColor}`,
          outline: '2px solid #2B160B',
          borderRadius: 6,
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.96)',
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

        {/* Officer Header */}
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: 12 }}>
          <PixelDialoguePortrait
            name="Sgt. Braga"
            archetype="Guarda da Segurança Distrital"
            coatColor="#1E3A5F"
            skinColor="#D69E73"
            size={84}
          />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {isAlert ? (
                <FileWarning size={17} color="#E29A3C" />
              ) : modal.report.cleanPass ? (
                <CheckCircle2 size={17} color="#7CC447" />
              ) : (
                <ShieldAlert size={17} color="#EF4444" />
              )}
              <span style={{ fontFamily: 'Pixelify Sans, monospace', fontSize: 16, color: accentColor }}>
                {isAlert
                  ? 'INFORME OFICIAL DA GUARDA · D05'
                  : modal.report.cleanPass
                    ? 'VISTORIA SURPRESA · APROVADO'
                    : 'AUTO DE INFRAÇÃO · VISTORIA UV'}
              </span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#FEF3C7', marginTop: 4 }}>
              Sgt. Braga — Guarda da Segurança Distrital
            </div>
            <div style={{ fontSize: 12, color: '#A99AA8', marginTop: 2 }}>
              {isAlert
                ? '“Colega do Box 07, deixe o olho aberto no balcão hoje.”'
                : modal.report.cleanPass
                  ? '“Passamos a lanterna UV nas prateleiras e está tudo dentro da norma.”'
                  : '“Encontramos irregularidades no estoque exposto. O Conselho não tolera receptação.”'}
            </div>
          </div>
        </div>

        {/* Body */}
        {isAlert ? (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ padding: 12, background: '#110F18', border: '1px solid #8F4A1E', borderRadius: 4 }}>
              <div style={{ fontSize: 12, color: '#E29A3C', fontWeight: 700 }}>
                CARGA PROCURADA: {modal.alert.category.toUpperCase()} · ORIGEM: {modal.alert.originDistrict}
              </div>
              <p style={{ margin: '6px 0 0 0', fontSize: 13, lineHeight: 1.5, color: '#FEF3C7' }}>
                {modal.alert.description}
              </p>
            </div>
            <div style={{ fontSize: 12, color: '#CBD5E1', lineHeight: 1.5 }}>
              • Passe a <strong>Lupa</strong> nos lotes de clientes com pressa no balcão.<br />
              • Se encontrar um item marcado como <strong style={{ color: '#F87171' }}>[ ROUBADO ]</strong>, clique em{' '}
              <strong>&quot;Delatar Suspeito à Guarda&quot;</strong> para receber recompensa de{' '}
              <strong style={{ color: '#7CC447', fontFamily: 'JetBrains Mono, monospace' }}>
                Cr$ {modal.alert.rewardMoney}
              </strong>{' '}
              e <strong>+{modal.alert.rewardReputation} pts</strong> de reputação.
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 13, color: '#FEF3C7', lineHeight: 1.45 }}>
              {modal.report.summary}
            </div>

            {modal.report.hiddenCountSpared > 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  background: '#131C24',
                  border: '1px solid #57C8C5',
                  borderRadius: 4,
                  fontSize: 12,
                  color: '#57C8C5',
                }}
              >
                <EyeOff size={15} />
                <span>
                  O <strong>Fundo Falso do Balcão</strong> ocultou {modal.report.hiddenCountSpared} item(ns) da vistoria da Guarda.
                </span>
              </div>
            )}

            {modal.report.findings.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
                {modal.report.findings.map((finding) => (
                  <div
                    key={`${finding.itemId}-${finding.reason}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      background: '#1B1014',
                      border: '1px solid #991B1B',
                      borderRadius: 4,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#FCA5A5' }}>{finding.itemName}</div>
                      <div style={{ fontSize: 11, color: '#CBD5E1', marginTop: 2 }}>{finding.reasonLabel}</div>
                    </div>
                    <div style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
                      <div style={{ color: '#EF4444', fontWeight: 700 }}>-Cr$ {finding.fineAmount}</div>
                      <div style={{ fontSize: 10, color: finding.confiscated ? '#FCA5A5' : '#FDBA74' }}>
                        {finding.confiscated ? 'APREENDIDO' : 'RETIRADO DA VITRINE'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 10px',
                background: '#0F0D14',
                border: '1px solid #2B3447',
                borderRadius: 4,
                fontSize: 12,
                fontFamily: 'JetBrains Mono, monospace',
              }}
            >
              <span>
                Multa aplicada:{' '}
                <strong style={{ color: modal.report.totalFine > 0 ? '#EF4444' : '#7CC447' }}>
                  Cr$ {modal.report.totalFine}
                </strong>
              </span>
              <span>
                Reputação:{' '}
                <strong style={{ color: modal.report.reputationDelta >= 0 ? '#7CC447' : '#EF4444' }}>
                  {modal.report.reputationDelta >= 0 ? `+${modal.report.reputationDelta}` : modal.report.reputationDelta} pts
                </strong>
              </span>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <button type="button" className="um-btn um-btn-primary" onClick={onClose}>
            {isAlert ? 'Registrar Informe' : 'Assinar Auto e Continuar'}
          </button>
        </div>
      </div>
    </div>
  );
};
