import React, { useState } from 'react';
import type { ClientEncounter, BulletinItem, NpcRelationship } from '../data/types';
import {
  getDialogueTopics,
  getDialogueNode,
  parseDialogueSegments,
  type DialogueTopic,
  type DialogueChoice,
} from '../data/dialogueData';
import { PixelDialoguePortrait, PixelPlayerPortrait } from './PixelSprites';
import { getReputationBargainBonus, REPUTATION_TIERS, computeAffinityTier } from '../data/gameData';

interface ClientDialogueModalProps {
  client: ClientEncounter | null;
  bulletin: BulletinItem;
  relationship?: NpcRelationship | null;
  reputationStars?: number;
  reputationPoints?: number;
  reputationPointsToNext?: number;
  onSelectChoice: (choice: DialogueChoice) => void;
  onStartTopic: (topic: DialogueTopic) => void;
  onResetTopic: () => void;
  onAccept: () => void;
  onDecline: () => void;
  onClose: () => void;
  onExpandMat?: () => void;
}

export function ClientDialogueModal({
  client,
  bulletin,
  relationship,
  reputationStars = 1,
  reputationPoints = 0,
  reputationPointsToNext = 100,
  onSelectChoice,
  onStartTopic,
  onResetTopic,
  onAccept,
  onDecline,
  onClose,
  onExpandMat,
}: ClientDialogueModalProps) {
  if (!client) return null;

  const topics = getDialogueTopics(client);
  const activeNode = client.activeNodeId ? getDialogueNode(client.activeNodeId, client, bulletin) : null;
  const talked = client.talkedTopics ?? [];
  const totalItemOffer = client.items.reduce((s, e) => s + e.offerPrice, 0);

  // Reputation & Bargain Bonus
  const stars = Math.max(1, Math.min(5, Math.floor(reputationStars)));
  const bargainBonusPct = Math.round(getReputationBargainBonus(stars) * 100);
  const tierInfo = REPUTATION_TIERS[stars] || REPUTATION_TIERS[1];

  // Preview State for Player Responses
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);

  // Text to render in the main dialogue bubble
  const rawNpcText = activeNode ? activeNode.npcText : client.dialogue;
  const textSegments = parseDialogueSegments(rawNpcText);

  // Available choices in current node
  const choices = activeNode?.choices ?? [];
  const activeSelectedChoice = choices.find((c) => c.id === selectedChoiceId) || choices[0] || null;

  const handleConfirmChoice = (choice: DialogueChoice) => {
    setSelectedChoiceId(null);
    onSelectChoice(choice);
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 8,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '96%',
        maxWidth: 780,
        zIndex: 65,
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
          padding: '16px 16px 12px 16px',
          position: 'relative',
          userSelect: 'none',
        }}
      >
        {/* Corner Rivet Details (Industrial Steampunk/Dieselpunk Vibe) */}
        <div style={{ position: 'absolute', top: 4, left: 4, width: 6, height: 6, background: '#D97724', borderRadius: '50%', boxShadow: '0 0 4px #000' }} />
        <div style={{ position: 'absolute', top: 4, right: 4, width: 6, height: 6, background: '#D97724', borderRadius: '50%', boxShadow: '0 0 4px #000' }} />
        <div style={{ position: 'absolute', bottom: 4, left: 4, width: 6, height: 6, background: '#D97724', borderRadius: '50%', boxShadow: '0 0 4px #000' }} />
        <div style={{ position: 'absolute', bottom: 4, right: 4, width: 6, height: 6, background: '#D97724', borderRadius: '50%', boxShadow: '0 0 4px #000' }} />

        {/* Top-Left: Hanging Metal Nameplate (Exactly like "BARKLEY" in the reference image) */}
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
            boxShadow: '0 4px 10px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.15)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>{client.name.toUpperCase()}</span>
          <span style={{ fontSize: 10, color: '#A39281', fontWeight: 500 }}>[{client.archetype}]</span>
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
                title={`Afinidade: ${relationship.affinity}% · ${tier.label} (+${Math.round(tier.bargainBonus * 100)}% barganha)`}
              >
                ♥ {tier.label} ({relationship.affinity}%)
              </span>
            );
          })()}
        </div>

        {/* Top-Right: Shop Reputation Star Bar (Requested by user) */}
        <div
          style={{
            position: 'absolute',
            top: -15,
            right: 24,
            background: 'linear-gradient(180deg, #241D2B 0%, #15111B 100%)',
            border: '2px solid #C87834',
            outline: '1px solid #140E0B',
            padding: '3px 12px',
            borderRadius: 3,
            fontFamily: 'Pixelify Sans, monospace',
            fontSize: 11,
            color: '#E8D7B6',
            boxShadow: '0 4px 10px rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
          title={`Reputação da Loja: ${reputationPoints}/${tierInfo.pointsNeeded} pts para o próximo nível.`}
        >
          <span style={{ color: '#D4AF37', fontWeight: 700 }}>REPUTAÇÃO:</span>
          <div style={{ display: 'flex', gap: 2, fontSize: 13, color: '#FCD34D' }}>
            {[1, 2, 3, 4, 5].map((lvl) => (
              <span
                key={lvl}
                style={{
                  color: lvl <= stars ? '#FCD34D' : '#4B5563',
                  textShadow: lvl <= stars ? '0 0 6px rgba(252, 211, 77, 0.6)' : 'none',
                }}
              >
                ★
              </span>
            ))}
          </div>
          <span
            style={{
              fontSize: 10,
              background: '#3A2718',
              color: bargainBonusPct > 0 ? '#58E088' : '#A99AA8',
              padding: '1px 6px',
              borderRadius: 2,
              fontWeight: 700,
              border: '1px solid #6D411C',
            }}
          >
            {bargainBonusPct > 0 ? `+${bargainBonusPct}% BARGANHA` : 'BARGANHA NEUTRA'}
          </span>

          {/* Expand Mat Button when multiple items are brought */}
          {client.items.length > 1 && onExpandMat && (
            <button
              type="button"
              onClick={onExpandMat}
              style={{
                marginLeft: 8,
                background: 'linear-gradient(180deg, #38281D 0%, #20150F 100%)',
                border: '1px solid #E29A3C',
                color: '#FFD078',
                borderRadius: 2,
                padding: '1px 8px',
                cursor: 'pointer',
                fontSize: 10,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                boxShadow: '0 0 8px rgba(226, 154, 60, 0.3)',
              }}
              title="Abrir a mesa expandida com todos os itens do lote"
            >
              <span>⤢</span>
              <span>EXPANDIR MESA ({client.items.length} ITENS)</span>
            </button>
          )}

          {/* Close / Minimize button */}
          <button
            type="button"
            onClick={onClose}
            style={{
              marginLeft: 6,
              background: '#2B1B15',
              border: '1px solid #6E4023',
              color: '#D97724',
              borderRadius: 2,
              padding: '0 5px',
              cursor: 'pointer',
              fontSize: 10,
              fontWeight: 700,
            }}
            title="Minimizar diálogo"
          >
            ✕
          </button>
        </div>

        {/* MAIN DIALOGUE FRAME (Matching Image: Left Portrait + Right Green Phosphor CRT Terminal) */}
        <div
          style={{
            display: 'flex',
            gap: 14,
            background: '#0F1318',
            border: '2px solid #5C3A24',
            borderRadius: 4,
            padding: 10,
            marginTop: 4,
            marginBottom: 12,
            boxShadow: 'inset 0 0 24px rgba(0, 0, 0, 0.85), 0 2px 8px rgba(0,0,0,0.5)',
            alignItems: 'stretch',
          }}
        >
          {/* NPC Pixel-Art Portrait with Scavenger Goggles & Twin-Filter Mask */}
          <div
            style={{
              flexShrink: 0,
              width: 100,
              height: 100,
              background: '#1A1622',
              border: '2px solid #6D411C',
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              boxShadow: 'inset 0 0 12px rgba(0,0,0,0.8)',
            }}
          >
            <PixelDialoguePortrait
              name={client.name}
              archetype={client.archetype}
              coatColor={client.coatColor}
              skinColor={client.skinColor}
              size={100}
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
              minHeight: 88,
            }}
          >
            {/* Scanline CRT overlay subtle effect */}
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
                fontSize: 14,
                lineHeight: 1.6,
                letterSpacing: '0.04em',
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

            {/* Pulsing Green Arrow Indicator (▼) as seen in bottom right of image */}
            <div
              style={{
                position: 'absolute',
                bottom: 6,
                right: 12,
                color: '#4ADE80',
                fontSize: 12,
                fontWeight: 900,
                textShadow: '0 0 8px rgba(74, 222, 128, 0.8)',
                animation: 'pulse 1.2s infinite ease-in-out',
                zIndex: 2,
              }}
            >
              ▼
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: PLAYER CHOICES & PREVIEW MECHANIC */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {activeNode ? (
            <>
              {/* Header for Active Node Responses */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: 'Pixelify Sans, monospace',
                    color: '#E29A3C',
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  }}
                >
                  Sua Resposta · Selecione para ver a prévia completa
                </span>
                <button
                  type="button"
                  style={{
                    background: '#231B15',
                    border: '1px solid #7B4A28',
                    color: '#E8D7B6',
                    padding: '2px 8px',
                    borderRadius: 3,
                    fontSize: 10,
                    cursor: 'pointer',
                    fontFamily: 'Pixelify Sans, monospace',
                  }}
                  onClick={() => {
                    setSelectedChoiceId(null);
                    onResetTopic();
                  }}
                >
                  ← Voltar aos Assuntos
                </button>
              </div>

              {/* Player Response Choice Buttons (Styled as the copper/bronze pill buttons in image) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {choices.map((ch) => {
                  const isSelected = selectedChoiceId === ch.id;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedChoiceId(ch.id)}
                      onDoubleClick={() => handleConfirmChoice(ch)}
                      style={{
                        padding: '10px 16px',
                        background: isSelected
                          ? 'linear-gradient(90deg, #3D2214 0%, #29170E 100%)'
                          : 'linear-gradient(90deg, #221A16 0%, #17120F 100%)',
                        border: isSelected ? '2px solid #E29A3C' : '1px solid #634026',
                        borderRadius: 5,
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        boxShadow: isSelected
                          ? '0 0 12px rgba(226, 154, 60, 0.35), inset 0 0 10px rgba(226, 154, 60, 0.15)'
                          : 'none',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span
                          style={{
                            color: isSelected ? '#FFB83D' : '#8A705E',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          {isSelected ? '▶' : '•'}
                        </span>
                        <span
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            fontSize: 12,
                            fontWeight: isSelected ? 700 : 500,
                            color: isSelected ? '#FFE8B3' : '#CBBBB0',
                            letterSpacing: '0.03em',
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

              {/* PREVIEW EXPANSION PANEL: When a choice is selected, user can inspect without rushing */}
              {activeSelectedChoice && (
                <div
                  style={{
                    background: '#19141E',
                    border: '1px solid #C87834',
                    borderRadius: 4,
                    padding: '10px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 10, color: '#E29A3C', fontWeight: 700, textTransform: 'uppercase' }}>
                      Prévia da Fala Selecionada
                    </span>
                    <span style={{ fontSize: 10, color: '#A99AA8' }}>
                      Bônus de Barganha da Loja: <b style={{ color: '#58E088' }}>+{bargainBonusPct}%</b>
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      background: '#110D15',
                      padding: '8px 10px',
                      borderRadius: 3,
                      border: '1px solid #3C291E',
                    }}
                  >
                    <div
                      style={{
                        flexShrink: 0,
                        width: 38,
                        height: 38,
                        borderRadius: 3,
                        overflow: 'hidden',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.6)',
                      }}
                      title="Sua expressão de resposta"
                    >
                      <PixelPlayerPortrait size={38} showFrame={true} />
                    </div>
                    <div
                      style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: 13,
                        lineHeight: 1.5,
                        color: '#FFE8B3',
                        flex: 1,
                      }}
                    >
                      “{activeSelectedChoice.label}”
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 2 }}>
                    <button
                      type="button"
                      onClick={() => handleConfirmChoice(activeSelectedChoice)}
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
                        boxShadow: '0 2px 8px rgba(226, 154, 60, 0.4)',
                      }}
                    >
                      ✓ Confirmar Resposta [Enter]
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* TOPICS & DIRECT PROPOSALS */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: 'Pixelify Sans, monospace',
                    color: '#A99AA8',
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  }}
                >
                  Assuntos & Negociação
                </span>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={onAccept}
                    style={{
                      background: 'linear-gradient(180deg, #2E7D32 0%, #1B5E20 100%)',
                      border: '1px solid #4ADE80',
                      color: '#FFF',
                      padding: '5px 14px',
                      borderRadius: 3,
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'Pixelify Sans, monospace',
                      boxShadow: '0 2px 8px rgba(46, 125, 50, 0.4)',
                    }}
                  >
                    {client.mode === 'sell_to_shop'
                      ? `Comprar por Cr$ ${totalItemOffer}`
                      : client.mode === 'buy_from_vitrine'
                        ? `Vender por Cr$ ${totalItemOffer}`
                        : `Aceitar Pedido de Reparo (Cr$ ${totalItemOffer})`}
                  </button>

                  <button
                    type="button"
                    onClick={onDecline}
                    style={{
                      background: 'linear-gradient(180deg, #7F1D1D 0%, #450A0A 100%)',
                      border: '1px solid #F87171',
                      color: '#FFF',
                      padding: '5px 10px',
                      borderRadius: 3,
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'Pixelify Sans, monospace',
                    }}
                  >
                    Recusar
                  </button>
                </div>
              </div>

              {/* List of Dialogue Topics */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {topics.map((top) => {
                  const already = talked.includes(top.id);
                  const isPriority = top.badge === 'Prioritário' || top.id === 'demand';

                  return (
                    <button
                      key={top.id}
                      type="button"
                      onClick={() => onStartTopic(top)}
                      style={{
                        padding: '10px 12px',
                        background: isPriority
                          ? 'linear-gradient(90deg, #3A2315 0%, #24160E 100%)'
                          : already
                            ? '#17131D'
                            : '#221A15',
                        border: isPriority
                          ? '2px solid #E29A3C'
                          : `1px solid ${already ? '#443A47' : '#734624'}`,
                        borderRadius: 4,
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                        boxShadow: isPriority ? '0 0 10px rgba(226, 154, 60, 0.2)' : 'none',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span
                          style={{
                            fontWeight: 700,
                            color: isPriority ? '#FFB83D' : already ? '#948796' : '#FCD34D',
                            fontFamily: 'Pixelify Sans, monospace',
                            fontSize: 12,
                          }}
                        >
                          {top.title}
                        </span>
                        {top.badge && (
                          <span
                            style={{
                              fontSize: 9,
                              background: isPriority ? '#7C3411' : '#2A1F2C',
                              color: isPriority ? '#FFE2B8' : '#D4B3DC',
                              padding: '1px 5px',
                              borderRadius: 2,
                              fontWeight: 700,
                            }}
                          >
                            {top.badge}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 10, color: '#A39281', lineHeight: 1.3 }}>
                        {top.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
