import React, { useState } from 'react';
import type { StreetNpcProfile, DialogueChoice } from '../data/dialogueData';
import { getDialogueNode, parseDialogueSegments } from '../data/dialogueData';
import { PixelDialoguePortrait, PixelPlayerPortrait } from './PixelSprites';
import type { NpcRelationship } from '../data/types';
import { computeAffinityTier } from '../data/gameData';

interface StreetDialogueModalProps {
  npc: StreetNpcProfile | null;
  relationship?: NpcRelationship | null;
  currentNodeId: string;
  onSelectChoice: (choice: DialogueChoice) => void;
  onClose: () => void;
}

export function StreetDialogueModal({
  npc,
  relationship,
  currentNodeId,
  onSelectChoice,
  onClose,
}: StreetDialogueModalProps) {
  if (!npc) return null;

  const dummyBulletin = {
    id: 'b1',
    date: 'Hoje',
    headline: 'Circulação normal nos túneis',
    summary: 'Boletim distrital regular',
    sector: 'Distrito 3',
    durationDays: 1,
    affectedCategory: 'Ferramenta' as const,
    multiplier: 1,
    explanation: 'Estável',
  };

  const dummyClient = {
    id: npc.id,
    name: npc.name,
    archetype: npc.profession,
    coatColor: npc.coatColor,
    skinColor: npc.skinColor,
    patience: 3,
    trust: 50,
    mood: 70,
    negotiationAttempts: 0,
    maxNegotiationAttempts: 3,
    urgency: 'baixa',
    mode: 'buy_from_vitrine' as const,
    items: [],
    selectedItemId: '',
    dialogue: '',
    reasonNote: '',
    prefersOriginal: true,
    scrapClaimed: false,
  };

  const activeNode = getDialogueNode(currentNodeId, dummyClient, dummyBulletin);
  const rawNpcText = activeNode ? activeNode.npcText : 'Conversa encerrada.';
  const textSegments = parseDialogueSegments(rawNpcText);

  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const choices = activeNode?.choices ?? [];
  const activeSelectedChoice = choices.find((c) => c.id === selectedChoiceId) || choices[0] || null;

  const handleConfirmChoice = (ch: DialogueChoice) => {
    setSelectedChoiceId(null);
    onSelectChoice(ch);
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 12,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '95%',
        maxWidth: 820,
        zIndex: 70,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'auto',
      }}
    >
      <div
        style={{
          width: '100%',
          background: 'linear-gradient(180deg, #1A1721 0%, #121017 100%)',
          border: '3px solid #8F4A1E',
          outline: '2px solid #2B160B',
          borderRadius: 6,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.95), inset 0 0 20px rgba(226, 154, 60, 0.12)',
          display: 'flex',
          flexDirection: 'column',
          padding: '16px 16px 14px 16px',
          position: 'relative',
          userSelect: 'none',
        }}
      >
        {/* Corner Rivet Details */}
        <div style={{ position: 'absolute', top: 4, left: 4, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', top: 4, right: 4, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: 4, left: 4, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: 4, right: 4, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />

        {/* Hanging Nameplate Tab */}
        <div
          style={{
            position: 'absolute',
            top: -15,
            left: 24,
            background: 'linear-gradient(180deg, #2D221B 0%, #1A1310 100%)',
            border: '2px solid #C87834',
            outline: '1px solid #140E0B',
            padding: '3px 14px',
            borderRadius: 3,
            fontFamily: 'Pixelify Sans, monospace',
            fontSize: 13,
            fontWeight: 700,
            color: '#FFB83D',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            boxShadow: '0 4px 10px rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>{npc.name.toUpperCase()}</span>
          <span style={{ fontSize: 10, color: '#A39281', fontWeight: 500 }}>[{npc.profession}]</span>
          {relationship && (() => {
            const tier = computeAffinityTier(relationship.affinity);
            return (
              <span
                style={{
                  fontSize: 10,
                  color: tier.color,
                  fontWeight: 700,
                  background: 'rgba(0,0,0,0.6)',
                  border: `1px solid ${tier.color}77`,
                  padding: '1px 6px',
                  borderRadius: 2,
                  marginLeft: 4,
                  textTransform: 'none',
                  letterSpacing: '0.02em',
                }}
                title={`Afinidade: ${relationship.affinity}% · ${tier.label}`}
              >
                ♥ {tier.label} ({relationship.affinity}%)
              </span>
            );
          })()}
        </div>

        {/* Close Button Top Right */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: -15,
            right: 24,
            background: '#2B1B15',
            border: '2px solid #C87834',
            color: '#FFB83D',
            borderRadius: 3,
            padding: '2px 10px',
            cursor: 'pointer',
            fontSize: 11,
            fontWeight: 700,
            fontFamily: 'Pixelify Sans, monospace',
          }}
          title="Encerrar conversa (Esc)"
        >
          ✕ Fechar [ESC]
        </button>

        {/* Main Dialogue Frame (Left Portrait + Right CRT Screen) */}
        <div
          style={{
            display: 'flex',
            gap: 14,
            background: '#0F1318',
            border: '2px solid #5C3A24',
            borderRadius: 4,
            padding: 10,
            marginTop: 4,
            marginBottom: 10,
            alignItems: 'stretch',
          }}
        >
          {/* NPC Portrait */}
          <div
            style={{
              flexShrink: 0,
              width: 90,
              height: 90,
              background: '#1A1622',
              border: '2px solid #6D411C',
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <PixelDialoguePortrait
              name={npc.name}
              archetype={npc.profession}
              coatColor={npc.coatColor}
              skinColor={npc.skinColor}
              size={90}
            />
          </div>

          {/* CRT Terminal Text Box */}
          <div
            style={{
              flex: 1,
              background: 'radial-gradient(circle at 50% 50%, #0D1C16 0%, #060E0B 100%)',
              border: '1px solid #1C4D3E',
              borderRadius: 3,
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              position: 'relative',
              boxShadow: 'inset 0 0 18px rgba(34, 197, 94, 0.08)',
              minHeight: 80,
            }}
          >
            {/* Scanline CRT overlay */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%)',
                backgroundSize: '100% 4px',
                pointerEvents: 'none',
                opacity: 0.45,
              }}
            />

            {/* Glowing Green Phosphor Text with Golden Keywords */}
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 13,
                lineHeight: 1.6,
                letterSpacing: '0.03em',
                color: '#4ADE80',
                textShadow: '0 0 5px rgba(74, 222, 128, 0.4)',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                zIndex: 2,
              }}
            >
              {textSegments.map((seg, idx) =>
                seg.isKeyword ? (
                  <span
                    key={idx}
                    style={{
                      color: '#FCD34D',
                      fontWeight: 700,
                      textShadow: '0 0 7px rgba(252, 211, 77, 0.65)',
                    }}
                  >
                    {seg.text}
                  </span>
                ) : (
                  <span key={idx}>{seg.text}</span>
                )
              )}
            </div>

            {/* Pulsing Green Arrow Indicator */}
            <div
              style={{
                position: 'absolute',
                bottom: 6,
                right: 12,
                color: '#4ADE80',
                fontSize: 12,
                fontWeight: 900,
                animation: 'pulse 1.2s infinite ease-in-out',
                zIndex: 2,
              }}
            >
              ▼
            </div>
          </div>
        </div>

        {/* Choices & Preview Section */}
        {choices.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span
              style={{
                fontFamily: 'Pixelify Sans, monospace',
                color: '#E29A3C',
                fontSize: 11,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              Sua Resposta · Selecione para prévia
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {choices.map((ch) => {
                const isSelected = selectedChoiceId === ch.id;

                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChoiceId(ch.id)}
                    onDoubleClick={() => handleConfirmChoice(ch)}
                    style={{
                      padding: '8px 14px',
                      background: isSelected
                        ? 'linear-gradient(90deg, #3D2214 0%, #29170E 100%)'
                        : 'linear-gradient(90deg, #221A16 0%, #17120F 100%)',
                      border: isSelected ? '2px solid #E29A3C' : '1px solid #634026',
                      borderRadius: 4,
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      boxShadow: isSelected
                        ? '0 0 10px rgba(226, 154, 60, 0.3)'
                        : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: isSelected ? '#FFB83D' : '#8A705E', fontSize: 11, fontWeight: 700 }}>
                        {isSelected ? '▶' : '•'}
                      </span>
                      <span
                        style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: 12,
                          fontWeight: isSelected ? 700 : 500,
                          color: isSelected ? '#FFE8B3' : '#CBBBB0',
                        }}
                      >
                        {ch.label}
                      </span>
                    </div>

                    {ch.hint && (
                      <span
                        style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: 10,
                          color: isSelected ? '#58E088' : '#7C675B',
                          background: isSelected ? '#162E23' : '#1D1612',
                          border: `1px solid ${isSelected ? '#2A614A' : '#3E2A1E'}`,
                          padding: '2px 6px',
                          borderRadius: 3,
                        }}
                      >
                        {ch.hint}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Preview Box */}
            {activeSelectedChoice && (
              <div
                style={{
                  background: '#19141E',
                  border: '1px solid #C87834',
                  borderRadius: 4,
                  padding: '8px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      flexShrink: 0,
                      width: 34,
                      height: 34,
                      borderRadius: 3,
                      overflow: 'hidden',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.6)',
                    }}
                    title="Carvalho Jr."
                  >
                    <PixelPlayerPortrait size={34} showFrame={true} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 9, color: '#E29A3C', textTransform: 'uppercase', fontWeight: 700 }}>
                      Prévia da Resposta:
                    </div>
                    <div
                      style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: 12,
                        color: '#FFE8B3',
                        marginTop: 2,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      “{activeSelectedChoice.label}”
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleConfirmChoice(activeSelectedChoice)}
                  style={{
                    background: 'linear-gradient(180deg, #E29A3C 0%, #A35A19 100%)',
                    border: '1px solid #FFD078',
                    color: '#160E07',
                    fontWeight: 700,
                    fontFamily: 'Pixelify Sans, monospace',
                    fontSize: 11,
                    padding: '6px 14px',
                    borderRadius: 3,
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  ✓ Falar [Enter]
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'linear-gradient(180deg, #E29A3C 0%, #A35A19 100%)',
                border: '1px solid #FFD078',
                color: '#160E07',
                fontWeight: 700,
                fontFamily: 'Pixelify Sans, monospace',
                fontSize: 12,
                padding: '6px 16px',
                borderRadius: 3,
                cursor: 'pointer',
              }}
            >
              Encerrar Conversa
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
