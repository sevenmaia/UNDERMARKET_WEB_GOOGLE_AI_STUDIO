import React, { useEffect, useState } from 'react';
import {
  Folder,
  Globe,
  List,
  LogOut,
  Play,
  Plus,
  RotateCcw,
  Settings as SettingsIcon,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MenuBackgroundCanvas } from './MenuBackgroundCanvas';
import {
  getMasterVolume,
  isSfxMuted,
  playMenuBack,
  playMenuHover,
  playMenuSelect,
  playTrainPassAudio,
  setMasterVolume,
  setSfxMuted,
  startRadioMusic,
  stopRadioMusic,
  unlockAudioContext,
} from '../engine/sfx';
import { SAVE_STORAGE_KEY } from '../data/gameData';
import type { GameState, Language } from '../data/types';

interface MainMenuProps {
  onContinue: () => void;
  onNewGame: () => void;
  onLoadGame: (state: GameState) => void;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

type MenuAction = 'continue' | 'new_game' | 'load' | 'settings' | 'language' | 'credits' | 'exit';

interface MenuItem {
  id: MenuAction;
  label: Record<Language, string>;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'continue',
    label: {
      'pt-BR': 'Continuar',
      en: 'Continue',
      es: 'Continuar',
      de: 'Fortsetzen',
      'zh-CN': '继续游戏',
    },
    icon: Play,
  },
  {
    id: 'new_game',
    label: {
      'pt-BR': 'Novo Jogo',
      en: 'New Game',
      es: 'Nueva Partida',
      de: 'Neues Spiel',
      'zh-CN': '新游戏',
    },
    icon: Plus,
  },
  {
    id: 'load',
    label: {
      'pt-BR': 'Carregar',
      en: 'Load Game',
      es: 'Cargar',
      de: 'Laden',
      'zh-CN': '载入存档',
    },
    icon: Folder,
  },
  {
    id: 'settings',
    label: {
      'pt-BR': 'Configurações',
      en: 'Settings',
      es: 'Configuración',
      de: 'Einstellungen',
      'zh-CN': '设置',
    },
    icon: SettingsIcon,
  },
  {
    id: 'language',
    label: {
      'pt-BR': 'Idioma',
      en: 'Language',
      es: 'Idioma',
      de: 'Sprache',
      'zh-CN': '语言',
    },
    icon: Globe,
  },
  {
    id: 'credits',
    label: {
      'pt-BR': 'Créditos',
      en: 'Credits',
      es: 'Créditos',
      de: 'Mitwirkende',
      'zh-CN': '制作人员',
    },
    icon: List,
  },
  {
    id: 'exit',
    label: {
      'pt-BR': 'Sair',
      en: 'Exit',
      es: 'Salir',
      de: 'Beenden',
      'zh-CN': '退出',
    },
    icon: LogOut,
  },
];

export function MainMenu({
  onContinue,
  onNewGame,
  onLoadGame,
  currentLanguage,
  onLanguageChange,
}: MainMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeModal, setActiveModal] = useState<MenuAction | null>(null);
  const [savedData, setSavedData] = useState<Partial<GameState> | null>(null);
  const [hasSave, setHasSave] = useState(false);
  const [volume, setVolumeState] = useState(() => Math.round(getMasterVolume() * 100));
  const [muted, setMutedState] = useState(() => isSfxMuted());
  const [radioMusicActive, setRadioMusicActive] = useState(false);
  const [crtEffect, setCrtEffect] = useState(true);

  // Check saved game in localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setSavedData(parsed);
        setHasSave(true);
      } else {
        setHasSave(false);
        setSavedData(null);
      }
    } catch {
      setHasSave(false);
    }
  }, [activeModal]);

  // Keyboard navigation for menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If a modal is open, let modal handle its keys
      if (activeModal) {
        if (e.key === 'Escape') {
          playMenuBack();
          setActiveModal(null);
        }
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        unlockAudioContext();
        playMenuHover();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : MENU_ITEMS.length - 1));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        unlockAudioContext();
        playMenuHover();
        setSelectedIndex((prev) => (prev < MENU_ITEMS.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        executeAction(MENU_ITEMS[selectedIndex].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, activeModal, hasSave]);

  const executeAction = (actionId: MenuAction) => {
    unlockAudioContext();
    playMenuSelect();

    switch (actionId) {
      case 'continue':
        onContinue();
        break;
      case 'new_game':
        if (hasSave) {
          setActiveModal('new_game');
        } else {
          onNewGame();
        }
        break;
      case 'load':
        setActiveModal('load');
        break;
      case 'settings':
        setActiveModal('settings');
        break;
      case 'language':
        setActiveModal('language');
        break;
      case 'credits':
        setActiveModal('credits');
        break;
      case 'exit':
        setActiveModal('exit');
        break;
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolumeState(newVol);
    setMasterVolume(newVol / 100);
  };

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setSfxMuted(next);
  };

  const toggleRadioMusic = () => {
    if (radioMusicActive) {
      stopRadioMusic();
      setRadioMusicActive(false);
    } else {
      unlockAudioContext();
      startRadioMusic();
      setRadioMusicActive(true);
    }
  };

  return (
    <div className={`um-main-menu-root ${crtEffect ? 'crt-scanlines' : ''}`}>
      {/* 1. Living Distrito 3 Engine Background with Passing 4-Car Metro Train & Walking Silhouettes */}
      <MenuBackgroundCanvas shopName={savedData?.shopName} />

      {/* 2. Top Bar Header */}
      <header className="um-menu-topbar">
        {/* Brand & Subtitle */}
        <div className="um-menu-brand-group">
          {/* Pixel UnderMarket Shelter / Temple Emblem */}
          <div className="um-menu-logo-symbol" aria-hidden="true">
            <svg width="48" height="44" viewBox="0 0 48 44" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="16" y="2" width="16" height="4" fill="#DC2626" />
              <rect x="12" y="7" width="24" height="4" fill="#EF4444" />
              <rect x="6" y="13" width="36" height="5" fill="#E29A3C" />
              <rect x="9" y="18" width="5" height="13" fill="#E29A3C" />
              <rect x="18" y="18" width="5" height="13" fill="#E29A3C" />
              <rect x="26" y="18" width="5" height="13" fill="#E29A3C" />
              <rect x="34" y="18" width="5" height="13" fill="#E29A3C" />
              <rect x="4" y="31" width="40" height="5" fill="#E29A3C" />
              <rect x="8" y="38" width="32" height="4" fill="#DC2626" />
            </svg>
          </div>

          <div className="um-menu-brand-divider" aria-hidden="true" />

          <div className="um-menu-title-block">
            <div className="um-menu-main-title">UNDERMARKET</div>
            <div className="um-menu-subtitle-row">
              <span className="um-menu-sub-badge">0</span>
              <span className="um-menu-sub-text">Mundo de Baixo</span>
            </div>
            <div className="um-menu-district-row">
              <span className="um-menu-sub-line" />
              <span className="um-menu-sub-district">Nova Liberdade</span>
              <span className="um-menu-sub-line" />
            </div>
          </div>
        </div>

        {/* Top-Right: Language toggle & Version tag */}
        <div className="um-menu-top-right">
          {/* Language selector pill */}
          <div className="um-menu-lang-pill">
            <button
              type="button"
              className={`um-menu-lang-opt ${currentLanguage === 'pt-BR' ? 'is-active' : ''}`}
              onClick={() => {
                unlockAudioContext();
                playMenuHover();
                onLanguageChange('pt-BR');
              }}
            >
              PT-BR
            </button>
            <span className="um-menu-lang-slash">/</span>
            <button
              type="button"
              className={`um-menu-lang-opt ${currentLanguage === 'en' ? 'is-active' : ''}`}
              onClick={() => {
                unlockAudioContext();
                playMenuHover();
                onLanguageChange('en');
              }}
            >
              EN
            </button>
          </div>

          {/* Version badge */}
          <div className="um-menu-version-tag">v0.1</div>
        </div>
      </header>

      {/* 3. Left Industrial Terminal Housing (Menu Items) */}
      <main className="um-menu-terminal-housing">
        <div className="um-terminal-cap" aria-hidden="true">
          <div className="um-terminal-cap-top" />
          <div className="um-terminal-cap-mid" />
        </div>
        <div className="um-terminal-frame">
          <div className="um-terminal-screen-bezel">
            {/* Vertical Menu Buttons */}
            <nav className="um-terminal-button-stack" aria-label="Menu Principal">
              {MENU_ITEMS.map((item, idx) => {
                const isSelected = selectedIndex === idx;
                const Icon = item.icon;

                return (
                  <div
                    key={item.id}
                    className={`um-terminal-btn-wrap ${isSelected ? 'is-selected' : ''}`}
                  >
                    {isSelected && (
                      <>
                        <span className="um-btn-corner tl" aria-hidden="true" />
                        <span className="um-btn-corner tr" aria-hidden="true" />
                        <span className="um-btn-corner bl" aria-hidden="true" />
                        <span className="um-btn-corner br" aria-hidden="true" />
                      </>
                    )}
                    <button
                      type="button"
                      className={`um-terminal-btn ${isSelected ? 'is-selected is-continue-active' : ''}`}
                      onMouseEnter={() => {
                        if (selectedIndex !== idx) {
                          unlockAudioContext();
                          playMenuHover();
                          setSelectedIndex(idx);
                        }
                      }}
                      onClick={() => executeAction(item.id)}
                    >
                      <span className="um-terminal-btn-icon">
                        <Icon size={17} />
                      </span>
                      <span className="um-terminal-btn-label">
                        {item.label[currentLanguage] || item.label['pt-BR']}
                      </span>
                    </button>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Bottom Ventilation Slots and Status LEDs */}
          <div className="um-terminal-bottom-deck">
            <div className="um-terminal-vents">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="um-terminal-leds">
              <span className="um-terminal-led led-cyan" title="Sinal do Distrito 03 ativo" />
              <span className="um-terminal-led led-orange" title="Linha subterrânea operacional" />
            </div>
          </div>
        </div>
      </main>

      {/* 4. Bottom Center Prompt */}
      <footer className="um-menu-footer-prompt">
        <div className="um-menu-prompt-bar">
          <span className="um-menu-prompt-line">—</span>
          <span className="um-menu-prompt-text">
            {currentLanguage === 'pt-BR'
              ? 'Pressione Enter para selecionar'
              : 'Press Enter to select'}
          </span>
          <span className="um-menu-prompt-line">—</span>
        </div>
        <div className="um-menu-controls-legend">
          <span>[↑ / ↓] {currentLanguage === 'pt-BR' ? 'Navegar' : 'Navigate'}</span>
          <span>•</span>
          <span>[Enter] {currentLanguage === 'pt-BR' ? 'Confirmar' : 'Confirm'}</span>
          <span>•</span>
          <span>[Esc] {currentLanguage === 'pt-BR' ? 'Voltar' : 'Back'}</span>
        </div>
      </footer>

      {/* ============================================================== */}
      {/* SUB-MODALS (Novo Jogo, Carregar, Configurações, Idioma, Créditos) */}
      {/* ============================================================== */}

      {/* Modal: NOVO JOGO (Confirmação se já houver save) */}
      {activeModal === 'new_game' && (
        <div className="um-menu-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="um-menu-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="um-menu-modal-header">
              <span className="um-menu-modal-title">
                {currentLanguage === 'pt-BR' ? 'INICIAR NOVA JORNADA' : 'START NEW JOURNEY'}
              </span>
              <button
                type="button"
                className="um-menu-modal-close"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="um-menu-modal-body">
              <p>
                {currentLanguage === 'pt-BR'
                  ? 'Já existe um progresso salvo no Box 07 de Nova Liberdade:'
                  : 'An existing save game was detected in Box 07 of Nova Liberdade:'}
              </p>
              {savedData && (
                <div className="um-menu-save-preview">
                  <div><strong>{savedData.shopName || 'Loja do Avô'}</strong></div>
                  <div>Dia {savedData.day ?? 1} · Cr$ {savedData.money ?? 0} · Rep: {savedData.reputationStars ?? 0}★</div>
                  <div>Itens no inventário: {savedData.inventory?.length ?? 0}</div>
                </div>
              )}
              <p style={{ color: '#F87171', fontSize: 13, marginTop: 12 }}>
                {currentLanguage === 'pt-BR'
                  ? 'Iniciar um novo jogo substituirá esse progresso. Tem certeza?'
                  : 'Starting a new game will overwrite this saved progress. Are you sure?'}
              </p>
            </div>
            <div className="um-menu-modal-actions">
              <button
                type="button"
                className="um-menu-action-btn btn-danger"
                onClick={() => {
                  playMenuSelect();
                  setActiveModal(null);
                  onNewGame();
                }}
              >
                {currentLanguage === 'pt-BR' ? 'Sim, Começar Novo Jogo' : 'Yes, Start New Game'}
              </button>
              <button
                type="button"
                className="um-menu-action-btn"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                {currentLanguage === 'pt-BR' ? 'Cancelar' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: CARREGAR JOGO */}
      {activeModal === 'load' && (
        <div className="um-menu-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="um-menu-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="um-menu-modal-header">
              <span className="um-menu-modal-title">
                {currentLanguage === 'pt-BR' ? 'REGISTROS DO TERMINAL' : 'TERMINAL RECORDS'}
              </span>
              <button
                type="button"
                className="um-menu-modal-close"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="um-menu-modal-body">
              {hasSave && savedData ? (
                <div className="um-menu-slot-card">
                  <div className="um-menu-slot-top">
                    <span className="um-menu-slot-tag">SLOT 01 · AUTO-SAVE</span>
                    <span className="um-menu-slot-time">Setor 07</span>
                  </div>
                  <div className="um-menu-slot-title">{savedData.shopName || 'Loja do Avô'}</div>
                  <div className="um-menu-slot-details">
                    <span>Lojista: {savedData.playerName || 'Herdeiro'}</span>
                    <span>Dia {savedData.day ?? 1}</span>
                    <span>Cr$ {savedData.money ?? 0}</span>
                    <span>{savedData.inventory?.length ?? 0} itens guardados</span>
                  </div>
                  <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      className="um-menu-action-btn btn-primary"
                      onClick={() => {
                        playMenuSelect();
                        setActiveModal(null);
                        onLoadGame(savedData as GameState);
                      }}
                    >
                      <Play size={14} style={{ marginRight: 6 }} />
                      {currentLanguage === 'pt-BR' ? 'Carregar Este Registro' : 'Load This Save'}
                    </button>
                    <button
                      type="button"
                      className="um-menu-action-btn"
                      onClick={() => {
                        try {
                          const blob = new Blob([JSON.stringify(savedData, null, 2)], {
                            type: 'application/json',
                          });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `undermarket_save_day${savedData.day || 1}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                        } catch {
                          // ignore
                        }
                      }}
                    >
                      {currentLanguage === 'pt-BR' ? 'Exportar Backup' : 'Export Backup'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="um-menu-no-save">
                  <p>{currentLanguage === 'pt-BR' ? 'Nenhum registro de jogo salvo foi encontrado.' : 'No saved game records found.'}</p>
                  <button
                    type="button"
                    className="um-menu-action-btn btn-primary"
                    style={{ marginTop: 12 }}
                    onClick={() => {
                      playMenuSelect();
                      setActiveModal(null);
                      onNewGame();
                    }}
                  >
                    {currentLanguage === 'pt-BR' ? 'Começar Primeiro Jogo' : 'Start First Game'}
                  </button>
                </div>
              )}
            </div>
            <div className="um-menu-modal-actions">
              <button
                type="button"
                className="um-menu-action-btn"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                {currentLanguage === 'pt-BR' ? 'Voltar' : 'Back'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: CONFIGURAÇÕES */}
      {activeModal === 'settings' && (
        <div className="um-menu-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="um-menu-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="um-menu-modal-header">
              <span className="um-menu-modal-title">
                {currentLanguage === 'pt-BR' ? 'CONFIGURAÇÕES DO SISTEMA' : 'SYSTEM SETTINGS'}
              </span>
              <button
                type="button"
                className="um-menu-modal-close"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="um-menu-modal-body">
              {/* Volume Slider */}
              <div className="um-menu-config-row">
                <div className="um-menu-config-label">
                  <Volume2 size={16} />
                  <span>{currentLanguage === 'pt-BR' ? 'Volume Geral' : 'Master Volume'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    className="um-menu-range"
                  />
                  <span style={{ minWidth: 36, textAlign: 'right', fontFamily: 'monospace' }}>
                    {volume}%
                  </span>
                </div>
              </div>

              {/* SFX Mute */}
              <div className="um-menu-config-row">
                <div className="um-menu-config-label">
                  {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  <span>{currentLanguage === 'pt-BR' ? 'Efeitos Sonoros (SFX)' : 'Sound Effects'}</span>
                </div>
                <button
                  type="button"
                  className={`um-menu-toggle-btn ${!muted ? 'is-on' : ''}`}
                  onClick={toggleMute}
                >
                  {!muted
                    ? (currentLanguage === 'pt-BR' ? 'Ligado' : 'ON')
                    : (currentLanguage === 'pt-BR' ? 'Mudo' : 'MUTED')}
                </button>
              </div>

              {/* Ambient Underground Music */}
              <div className="um-menu-config-row">
                <div className="um-menu-config-label">
                  <span>📻</span>
                  <span>{currentLanguage === 'pt-BR' ? 'Música Lo-Fi do Rádio' : 'Radio Music'}</span>
                </div>
                <button
                  type="button"
                  className={`um-menu-toggle-btn ${radioMusicActive ? 'is-on' : ''}`}
                  onClick={toggleRadioMusic}
                >
                  {radioMusicActive
                    ? (currentLanguage === 'pt-BR' ? 'Tocando' : 'PLAYING')
                    : (currentLanguage === 'pt-BR' ? 'Pausado' : 'PAUSED')}
                </button>
              </div>

              {/* Train Audio test */}
              <div className="um-menu-config-row">
                <div className="um-menu-config-label">
                  <span>🚇</span>
                  <span>{currentLanguage === 'pt-BR' ? 'Buzina do Trem Subterrâneo' : 'Train Horn'}</span>
                </div>
                <button
                  type="button"
                  className="um-menu-action-btn"
                  onClick={() => {
                    unlockAudioContext();
                    playTrainPassAudio();
                  }}
                >
                  {currentLanguage === 'pt-BR' ? 'Testar Som' : 'Test Sound'}
                </button>
              </div>

              {/* CRT Scanline Toggle */}
              <div className="um-menu-config-row">
                <div className="um-menu-config-label">
                  <span>📺</span>
                  <span>{currentLanguage === 'pt-BR' ? 'Filtro CRT Scanlines' : 'CRT Scanlines Effect'}</span>
                </div>
                <button
                  type="button"
                  className={`um-menu-toggle-btn ${crtEffect ? 'is-on' : ''}`}
                  onClick={() => setCrtEffect((prev) => !prev)}
                >
                  {crtEffect
                    ? (currentLanguage === 'pt-BR' ? 'Ativado' : 'ENABLED')
                    : (currentLanguage === 'pt-BR' ? 'Desativado' : 'DISABLED')}
                </button>
              </div>
            </div>
            <div className="um-menu-modal-actions">
              <button
                type="button"
                className="um-menu-action-btn btn-primary"
                onClick={() => {
                  playMenuSelect();
                  setActiveModal(null);
                }}
              >
                {currentLanguage === 'pt-BR' ? 'Salvar & Fechar' : 'Save & Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: IDIOMA */}
      {activeModal === 'language' && (
        <div className="um-menu-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="um-menu-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="um-menu-modal-header">
              <span className="um-menu-modal-title">
                {currentLanguage === 'pt-BR' ? 'SELECIONE O IDIOMA' : 'SELECT LANGUAGE'}
              </span>
              <button
                type="button"
                className="um-menu-modal-close"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="um-menu-modal-body">
              <div className="um-menu-lang-grid">
                {[
                  { code: 'pt-BR' as Language, name: 'Português (Brasil)', flag: '🇧🇷' },
                  { code: 'en' as Language, name: 'English (US)', flag: '🇺🇸' },
                  { code: 'es' as Language, name: 'Español', flag: '🇪🇸' },
                  { code: 'de' as Language, name: 'Deutsch', flag: '🇩🇪' },
                  { code: 'zh-CN' as Language, name: '简体中文', flag: '🇨🇳' },
                ].map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    className={`um-menu-lang-choice ${currentLanguage === l.code ? 'is-active' : ''}`}
                    onClick={() => {
                      unlockAudioContext();
                      playMenuSelect();
                      onLanguageChange(l.code);
                      setActiveModal(null);
                    }}
                  >
                    <span style={{ fontSize: 18 }}>{l.flag}</span>
                    <span style={{ fontWeight: 600 }}>{l.name}</span>
                    {currentLanguage === l.code && <span style={{ marginLeft: 'auto', color: '#E29A3C' }}>✓</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: CRÉDITOS */}
      {activeModal === 'credits' && (
        <div className="um-menu-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="um-menu-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="um-menu-modal-header">
              <span className="um-menu-modal-title">UNDERMARKET · CRÉDITOS</span>
              <button
                type="button"
                className="um-menu-modal-close"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="um-menu-modal-body" style={{ maxHeight: 380, overflowY: 'auto' }}>
              <div className="um-credits-block">
                <div className="um-credits-role">CONCEITO & DESENVOLVIMENTO</div>
                <div className="um-credits-name">UnderMarket Studio & Nova Liberdade</div>

                <div className="um-credits-role" style={{ marginTop: 14 }}>ARTE & DESIGN DE INTERFACE</div>
                <div className="um-credits-name">Visual Pixel Art Subterrâneo · Cyberpunk Retrô</div>

                <div className="um-credits-role" style={{ marginTop: 14 }}>ÁUDIO & DESIGN SONORO</div>
                <div className="um-credits-name">Web Audio API Sintetizada · Freesound Train Horn</div>

                <div className="um-credits-role" style={{ marginTop: 14 }}>MOTOR & TECNOLOGIA</div>
                <div className="um-credits-name">React 19 · TypeScript · Vite · HTML5 Canvas 2D</div>

                <div className="um-credits-role" style={{ marginTop: 14 }}>AMBIENTAÇÃO</div>
                <div className="um-credits-name">Distrito 03 — O Mercado que Nunca Dorme</div>
              </div>
            </div>
            <div className="um-menu-modal-actions">
              <button
                type="button"
                className="um-menu-action-btn btn-primary"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                {currentLanguage === 'pt-BR' ? 'Fechar' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: SAIR */}
      {activeModal === 'exit' && (
        <div className="um-menu-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="um-menu-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="um-menu-modal-header">
              <span className="um-menu-modal-title">
                {currentLanguage === 'pt-BR' ? 'DESCONECTAR TERMINAL' : 'DISCONNECT TERMINAL'}
              </span>
              <button
                type="button"
                className="um-menu-modal-close"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="um-menu-modal-body">
              <p>
                {currentLanguage === 'pt-BR'
                  ? 'Você está conectado à rede central do Distrito 03. Para sair da simulação, você pode fechar esta aba do navegador.'
                  : 'You are connected to District 03 central hub. To exit, you can close this browser tab.'}
              </p>
              <div style={{ marginTop: 14, padding: 12, background: 'rgba(0,0,0,0.3)', borderRadius: 4, fontFamily: 'monospace', fontSize: 13, color: '#A99AA8' }}>
                &gt; TERMINAL STATUS: STANDBY<br />
                &gt; COMÉRCIO SUBTERRÂNEO CONTINUA OPERANDO...<br />
                &gt; ATÉ A PRÓXIMA JORNADA.
              </div>
            </div>
            <div className="um-menu-modal-actions">
              <button
                type="button"
                className="um-menu-action-btn"
                onClick={() => {
                  playMenuBack();
                  setActiveModal(null);
                }}
              >
                {currentLanguage === 'pt-BR' ? 'Voltar ao Menu' : 'Back to Menu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
