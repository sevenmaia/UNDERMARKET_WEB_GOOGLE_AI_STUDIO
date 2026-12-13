import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, DoorOpen, MessageSquare, Zap } from 'lucide-react';

export interface MobileStreetControlsProps {
  visible: boolean;
  forceShow?: boolean;
  onMoveChange: (dir: -1 | 0 | 1, running: boolean) => void;
  onInteract?: () => void;
  interactLabel?: string | null;
  interactKind?: 'location' | 'npc' | null;
  tired?: boolean;
}

function detectTouchOrCompactDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  const compact = window.innerWidth <= 960;
  const hasTouch = 'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;
  return coarse || compact || hasTouch;
}

export const MobileStreetControls: React.FC<MobileStreetControlsProps> = ({
  visible,
  forceShow = false,
  onMoveChange,
  onInteract,
  interactLabel,
  interactKind = null,
  tired = false,
}) => {
  const [autoDetected, setAutoDetected] = useState<boolean>(detectTouchOrCompactDevice);
  const [activeDir, setActiveDir] = useState<-1 | 0 | 1>(0);
  const [running, setRunning] = useState<boolean>(false);

  const onMoveChangeRef = useRef(onMoveChange);
  onMoveChangeRef.current = onMoveChange;

  useEffect(() => {
    const update = () => setAutoDetected(detectTouchOrCompactDevice());
    update();
    const mq = window.matchMedia?.('(pointer: coarse)');
    mq?.addEventListener?.('change', update);
    window.addEventListener('resize', update);
    return () => {
      mq?.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const enabled = visible && (autoDetected || forceShow);

  useEffect(() => {
    if (!enabled) {
      setActiveDir(0);
      onMoveChangeRef.current(0, false);
      return;
    }
    onMoveChangeRef.current(activeDir, running);
  }, [enabled, activeDir, running]);

  useEffect(() => {
    if (!enabled) return;
    const resetMove = () => {
      setActiveDir(0);
      onMoveChangeRef.current(0, false);
    };
    const onVisibility = () => {
      if (document.hidden) resetMove();
    };
    window.addEventListener('blur', resetMove);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', resetMove);
      document.removeEventListener('visibilitychange', onVisibility);
      onMoveChangeRef.current(0, false);
    };
  }, [enabled]);

  if (!enabled) return null;

  const startMove = (dir: -1 | 1) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture
    }
    setActiveDir(dir);
  };

  const stopMove = (dir: -1 | 1) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setActiveDir((prev) => (prev === dir ? 0 : prev));
  };

  return (
    <div className="um-touch-controls" aria-label="Controles de Toque Mobile">
      <div className="um-touch-dpad">
        <button
          type="button"
          className={`um-touch-btn um-touch-dir ${activeDir === -1 ? 'is-pressed' : ''}`}
          aria-label="Andar para a esquerda"
          onPointerDown={startMove(-1)}
          onPointerUp={stopMove(-1)}
          onPointerCancel={stopMove(-1)}
          onLostPointerCapture={stopMove(-1)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <ChevronLeft size={28} strokeWidth={2.5} />
        </button>

        <button
          type="button"
          className={`um-touch-btn um-touch-dir ${activeDir === 1 ? 'is-pressed' : ''}`}
          aria-label="Andar para a direita"
          onPointerDown={startMove(1)}
          onPointerUp={stopMove(1)}
          onPointerCancel={stopMove(1)}
          onLostPointerCapture={stopMove(1)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <ChevronRight size={28} strokeWidth={2.5} />
        </button>
      </div>

      <div className="um-touch-actions">
        <button
          type="button"
          className={`um-touch-btn um-touch-run ${running && !tired ? 'is-active' : ''} ${tired ? 'is-tired' : ''}`}
          aria-label={running ? 'Desativar corrida' : 'Ativar corrida'}
          aria-pressed={running}
          onPointerDown={(e) => {
            e.preventDefault();
            setRunning((prev) => !prev);
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <Zap size={17} />
          <span>{tired ? 'EXAUSTO' : running ? 'CORRENDO' : 'CORRER'}</span>
        </button>

        {interactLabel && (
          <button
            type="button"
            className={`um-touch-btn um-touch-interact ${interactKind === 'npc' ? 'is-npc' : 'is-location'}`}
            aria-label={interactLabel}
            onPointerDown={(e) => {
              e.preventDefault();
              onInteract?.();
            }}
            onContextMenu={(e) => e.preventDefault()}
          >
            {interactKind === 'npc' ? <MessageSquare size={17} /> : <DoorOpen size={17} />}
            <span>
              {interactKind === 'npc' ? 'FALAR' : 'ENTRAR'} · {interactLabel}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
