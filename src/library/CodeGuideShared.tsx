import React, { useEffect, useRef, useState } from 'react';
import { Check, Code2, Copy, Sparkles, Wrench } from 'lucide-react';
import { syncHiDpiCanvas } from '../engine/canvasCrisp';

export function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackTextareaCopy(text));
  }
  return Promise.resolve(fallbackTextareaCopy(text));
}

function fallbackTextareaCopy(text: string): boolean {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', 'true');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export interface CopyActionButtonProps {
  text: string;
  label: string;
  variant?: 'default' | 'primary' | 'amber';
  className?: string;
}

export const CopyActionButton: React.FC<CopyActionButtonProps> = ({
  text,
  label,
  variant = 'default',
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextWithFallback(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const cls =
    variant === 'primary'
      ? 'lib-btn primary'
      : variant === 'amber'
        ? 'lib-btn ds-btn-amber'
        : 'lib-btn';

  return (
    <button type="button" className={`${cls} ${className}`.trim()} onClick={handleCopy}>
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? 'Copiado!' : label}</span>
    </button>
  );
};

export interface CrispShowcaseCanvasProps {
  logicalW: number;
  logicalH: number;
  drawFrame: (ctx: CanvasRenderingContext2D, W: number, H: number, elapsedSec: number) => void;
  paused?: boolean;
  speed?: number;
  ariaLabel: string;
  className?: string;
}

export const CrispShowcaseCanvas: React.FC<CrispShowcaseCanvasProps> = ({
  logicalW,
  logicalH,
  drawFrame,
  paused = false,
  speed = 1,
  ariaLabel,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(drawFrame);
  drawRef.current = drawFrame;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const speedRef = useRef(speed);
  speedRef.current = speed;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (!pausedRef.current) {
        elapsed += dt * speedRef.current;
      }
      syncHiDpiCanvas(canvas, ctx, logicalW, logicalH, canvas);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, logicalW, logicalH);
      drawRef.current(ctx, logicalW, logicalH, elapsed);
      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [logicalW, logicalH]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={ariaLabel}
      className={`ds-crisp-canvas ${className}`.trim()}
      style={{
        width: '100%',
        aspectRatio: `${logicalW} / ${logicalH}`,
        display: 'block',
        imageRendering: 'auto',
      }}
    />
  );
};

export interface CodeRecipePanelProps {
  codeSnippet: string;
  codexPrompt: string;
  improvements: string[];
  auditTargetHint?: string;
}

export const CodeRecipePanel: React.FC<CodeRecipePanelProps> = ({
  codeSnippet,
  codexPrompt,
  improvements,
  auditTargetHint,
}) => {
  const [tab, setTab] = useState<'code' | 'prompt' | 'improve'>('code');

  const activeCopyText =
    tab === 'code'
      ? codeSnippet
      : tab === 'prompt'
        ? codexPrompt
        : improvements.map((it, i) => `${i + 1}. ${it}`).join('\n');

  const copyLabel =
    tab === 'code' ? 'Copiar Código' : tab === 'prompt' ? 'Copiar Prompt Codex/GPT' : 'Copiar Melhorias';

  return (
    <div className="ds-recipe-panel">
      <div className="ds-recipe-tabs">
        <div className="ds-tab-group">
          <button
            type="button"
            className={`ds-tab-btn ${tab === 'code' ? 'is-active' : ''}`}
            onClick={() => setTab('code')}
          >
            <Code2 size={13} />
            <span>Código Real</span>
          </button>
          <button
            type="button"
            className={`ds-tab-btn ${tab === 'prompt' ? 'is-active' : ''}`}
            onClick={() => setTab('prompt')}
          >
            <Sparkles size={13} />
            <span>Prompt Codex/GPT</span>
          </button>
          <button
            type="button"
            className={`ds-tab-btn ${tab === 'improve' ? 'is-active' : ''}`}
            onClick={() => setTab('improve')}
          >
            <Wrench size={13} />
            <span>O que Melhorar</span>
          </button>
        </div>

        <CopyActionButton text={activeCopyText} label={copyLabel} variant={tab === 'prompt' ? 'amber' : 'default'} />
      </div>

      {tab === 'code' && (
        <pre className="ds-code-pre">
          <code>{codeSnippet}</code>
        </pre>
      )}

      {tab === 'prompt' && (
        <pre className="ds-code-pre is-prompt">
          <code>{codexPrompt}</code>
        </pre>
      )}

      {tab === 'improve' && (
        <div className="ds-improve-box">
          <ul>
            {improvements.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
          {auditTargetHint && <p className="ds-audit-note">{auditTargetHint}</p>}
        </div>
      )}
    </div>
  );
};
