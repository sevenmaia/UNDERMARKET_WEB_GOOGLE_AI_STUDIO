import React, { useState } from 'react';
import { Building2, ChevronLeft, ChevronRight, Compass, HelpCircle, SkipForward } from 'lucide-react';
import type { PlayerAppearance } from '../data/types';
import { PixelPlayerPortrait } from './PixelSprites';

export interface StorySlide {
  chapter: string;
  title: string;
  text: string;
  highlight: string;
}

export const STORY_INTRO_SLIDES: StorySlide[] = [
  {
    chapter: 'Capítulo 01 · Nova Liberdade',
    title: 'O Mundo de Baixo',
    text: 'Após as guerras de 2030–2040 e o calor extremo tornar a superfície quase inabitável, cerca de nove mil pessoas passaram a viver em Nova Liberdade: sete distritos escavados sob a rocha por antigas tuneladoras.',
    highlight: 'Energia vinda de painéis solares e túneis de luz mantém a cidade viva, mas apagões e racionamento mudam o comércio todos os dias.',
  },
  {
    chapter: 'Capítulo 02 · O Legado',
    title: 'A Herança do Avô Carvalho',
    text: 'Você sonhava em trabalhar como Coletor na superfície, mas após a partida do seu avô recebeu duas chaves: a pequena oficina e loja Box 07 no Distrito 03 e o apartamento no Bloco B-04 do Distrito 04.',
    highlight: 'Entre relíquias pré-colapso, rádios antigos e ferragens gastas, todo morador carrega uma história para negociar no balcão.',
  },
  {
    chapter: 'Capítulo 03 · Primeiro Expediente',
    title: 'Sobreviver e Crescer no D03',
    text: 'Sua loja começa sem dívidas e com a vitrine vazia, mas o aluguel diário precisa ser pago ao encerrar cada expediente. Examine com cuidado, repare o que estiver quebrado e negocie com firmeza.',
    highlight: 'Quando precisar descansar, pegar peças baratas ou comprar ferramentas novas, explore a rua do Distrito 03 ou pegue o Metrô e o Elevador.',
  },
];

export interface StoryIntroOnboardingProps {
  playerName: string;
  playerAge: number;
  shopName: string;
  rentPerDay: number;
  playerAppearance?: PlayerAppearance;
  onChangePlayerName: (name: string) => void;
  onChangePlayerAge: (age: number) => void;
  onChangeShopName: (name: string) => void;
  onComplete: (openGuideAfter: boolean) => void;
}

export const StoryIntroOnboarding: React.FC<StoryIntroOnboardingProps> = ({
  playerName,
  playerAge,
  shopName,
  rentPerDay,
  playerAppearance,
  onChangePlayerName,
  onChangePlayerAge,
  onChangeShopName,
  onComplete,
}) => {
  const [stage, setStage] = useState<'intro' | 'setup'>('intro');
  const [slideIdx, setSlideIdx] = useState(0);

  const slide = STORY_INTRO_SLIDES[slideIdx];
  const isLastSlide = slideIdx === STORY_INTRO_SLIDES.length - 1;

  return (
    <div className="um-modal-backdrop" role="dialog" aria-modal="true" aria-label="Introdução e Configuração da Loja">
      <div className="um-modal" style={{ maxWidth: 580, maxHeight: '92dvh', overflowY: 'auto' }}>
        <div className="um-modal-header">
          <div className="um-modal-title">
            {stage === 'intro' ? (
              <>
                <Compass size={18} color="#57C8C5" />
                <span>UNDERMARKET · {slide.chapter}</span>
              </>
            ) : (
              <>
                <Building2 size={18} color="#E29A3C" />
                <span>Distrito 3 · Seu Nome e Letreiro</span>
              </>
            )}
          </div>

          {stage === 'intro' && (
            <button
              type="button"
              className="um-btn"
              style={{ padding: '4px 10px', fontSize: 11 }}
              onClick={() => setStage('setup')}
            >
              <SkipForward size={13} />
              <span>Pular intro</span>
            </button>
          )}
        </div>

        <div className="um-modal-body">
          {stage === 'intro' ? (
            <>
              <div style={{ display: 'flex', gap: 6 }}>
                {STORY_INTRO_SLIDES.map((s, idx) => (
                  <div
                    key={s.chapter}
                    style={{
                      flex: 1,
                      height: 4,
                      borderRadius: 2,
                      background: idx <= slideIdx ? '#E29A3C' : '#2f2836',
                    }}
                  />
                ))}
              </div>

              <div className="um-section" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 19, color: '#FEF3C7', fontFamily: '"Pixelify Sans", monospace' }}>
                    {slide.title}
                  </h2>
                  <span style={{ fontSize: 11, color: '#57C8C5', fontFamily: '"JetBrains Mono", monospace' }}>
                    {slideIdx + 1}/{STORY_INTRO_SLIDES.length}
                  </span>
                </div>

                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-main)', lineHeight: 1.6 }}>
                  {slide.text}
                </p>

                <div
                  style={{
                    padding: '10px 12px',
                    background: 'rgba(87, 200, 197, 0.08)',
                    borderLeft: '3px solid #57C8C5',
                    fontSize: 12,
                    color: '#bfe8e6',
                    lineHeight: 1.5,
                  }}
                >
                  {slide.highlight}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="um-btn"
                  disabled={slideIdx === 0}
                  onClick={() => setSlideIdx((p) => Math.max(0, p - 1))}
                >
                  <ChevronLeft size={14} />
                  <span>Voltar</span>
                </button>

                <button
                  type="button"
                  className="um-btn um-btn-primary"
                  onClick={() => {
                    if (isLastSlide) {
                      setStage('setup');
                    } else {
                      setSlideIdx((p) => p + 1);
                    }
                  }}
                >
                  <span>{isLastSlide ? 'Definir nome e loja' : 'Próximo'}</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </>
          ) : (
            <>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.55 }}>
                Escolha como quer ser chamado em Nova Liberdade e o nome no letreiro do Box 07. O aluguel diário é de{' '}
                <strong style={{ color: '#E29A3C' }}>Cr$ {rentPerDay}</strong> — se quiser alterar nomes depois, basta clicar no seu retrato no canto superior esquerdo.
              </p>

              <div
                className="um-section"
                style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}
              >
                <div style={{ borderRadius: 4, overflow: 'hidden', flexShrink: 0 }}>
                  <PixelPlayerPortrait size={64} name={playerName} showFrame={true} appearance={playerAppearance} />
                </div>

                <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 10, color: '#57C8C5', fontFamily: '"JetBrains Mono", monospace', letterSpacing: 0.6 }}>
                    PRÉVIA DA FACHADA · DISTRITO 03
                  </span>
                  <div
                    style={{
                      padding: '8px 12px',
                      background: '#120f17',
                      border: '2px solid #E29A3C',
                      fontFamily: '"Pixelify Sans", monospace',
                      fontSize: 16,
                      color: '#FEF3C7',
                      textAlign: 'center',
                      letterSpacing: 0.8,
                      wordBreak: 'break-word',
                    }}
                  >
                    {shopName.trim() || 'SUA LOJA'}
                  </div>
                </div>
              </div>

              <div className="um-section" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label htmlFor="player-name" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Nome do personagem
                    </label>
                    <input
                      id="player-name"
                      className="um-input"
                      maxLength={28}
                      placeholder="Ex: Davi Carvalho"
                      value={playerName}
                      onChange={(e) => onChangePlayerName(e.target.value)}
                    />
                  </div>

                  <div style={{ width: 96, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label htmlFor="player-age" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Idade
                    </label>
                    <input
                      id="player-age"
                      type="number"
                      min={14}
                      max={85}
                      className="um-input"
                      value={playerAge}
                      onChange={(e) =>
                        onChangePlayerAge(Math.max(14, Math.min(85, Number(e.target.value) || 19)))
                      }
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label htmlFor="shop-sign" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Nome / Letreiro da loja
                  </label>
                  <input
                    id="shop-sign"
                    className="um-input"
                    maxLength={36}
                    placeholder="Ex: REPAROS DOS CARVALHOS"
                    value={shopName}
                    onChange={(e) => onChangeShopName(e.target.value)}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <button type="button" className="um-btn" onClick={() => setStage('intro')}>
                  <ChevronLeft size={14} />
                  <span>Rever história</span>
                </button>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button type="button" className="um-btn um-btn-cyan" onClick={() => onComplete(true)}>
                    <HelpCircle size={14} />
                    <span>Entrar + Abrir Guia</span>
                  </button>
                  <button type="button" className="um-btn um-btn-primary" onClick={() => onComplete(false)}>
                    <span>Abrir portas do Distrito 3</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
