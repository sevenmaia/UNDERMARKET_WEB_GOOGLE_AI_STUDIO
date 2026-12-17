import React, { useState } from 'react';
import { Check, CheckCircle2, ClipboardCheck, Layers, Palette, Ruler, ShieldCheck, Sparkles, Type } from 'lucide-react';
import { deriveProfileFromPlayerAppearance, drawUnifiedCharacter } from '../engine/unifiedCharacter';
import {
  BACKGROUND_LAYER_RECIPES,
  FACADE_SHOWCASE_ITEMS,
  pRect,
  snap,
  drawSubwayFloor,
} from './codeArtRenderers';
import {
  DS_AUDIT_RUBRIC,
  DS_CORE_PRIMITIVES_SNIPPET,
  DS_MASTER_PROMPT,
  DS_PALETTE_GROUPS,
  DS_SCALE_RULES,
} from './codeDesignTokens';
import { CopyActionButton, CrispShowcaseCanvas, copyTextWithFallback } from './CodeGuideShared';

export const CodeDesignSystemPage: React.FC = () => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showRuler, setShowRuler] = useState(true);
  const [animatePreview, setAnimatePreview] = useState(true);

  const handleCopyHex = async (hex: string) => {
    const ok = await copyTextWithFallback(hex);
    if (ok) {
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1400);
    }
  };

  const auditChecklistText = DS_AUDIT_RUBRIC.map(
    (c) => `[${c.id}/10] ${c.title}: ${c.rule} (Evitar: ${c.commonFailure})`,
  ).join('\n');

  const drawScaleBenchmark = (ctx: CanvasRenderingContext2D, W: number, H: number, elapsed: number) => {
    const groundY = H - 36;
    const t = animatePreview ? elapsed : 0;
    pRect(ctx, 0, 0, W, groundY, '#12101a', 3);
    pRect(ctx, 0, 0, W, 21, '#0b0a10', 3);
    pRect(ctx, 0, 21, W, 6, '#231f2e', 3);
    drawSubwayFloor(ctx, W, groundY, H);

    // Box 07 canônico centralizado à esquerda
    const box07 = FACADE_SHOWCASE_ITEMS[0];
    const fx = 66;
    box07.draw(ctx, fx, groundY, t, { animate: animatePreview, showSignText: true });

    // Davi à direita da fachada para comparar escala 88px vs 162px e porta 99px
    const prof = deriveProfileFromPlayerAppearance();
    const daviX = fx + box07.width + 66;
    drawUnifiedCharacter(ctx, prof, {
      x: daviX,
      footY: groundY + 3,
      scale: 2,
      pose: animatePreview ? 'front_idle' : 'side_idle',
      facing: -1,
      frameIndex: animatePreview ? Math.floor(t * 2) % 2 : 0,
      shadow: true,
    });

    // Davi em escala 1x canônica (24x44) à extrema direita + card de zoom 4x
    const unitX = daviX + 126;
    pRect(ctx, unitX - 24, groundY - 54, 48, 54, '#181422', 2);
    drawUnifiedCharacter(ctx, prof, {
      x: unitX,
      footY: groundY - 2,
      scale: 1,
      pose: 'front_idle',
      facing: 1,
      frameIndex: 0,
      shadow: false,
    });

    if (showRuler) {
      ctx.save();
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      const drawMeasure = (x: number, y0: number, y1: number, label: string, color: string, side: 'left' | 'right') => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.lineTo(x, y1);
        ctx.moveTo(x - 4, y0);
        ctx.lineTo(x + 4, y0);
        ctx.moveTo(x - 4, y1);
        ctx.lineTo(x + 4, y1);
        ctx.stroke();
        const tw = Math.ceil(ctx.measureText(label).width) + 12;
        const bx = side === 'right' ? x + 6 : x - tw - 6;
        const by = Math.round((y0 + y1) / 2 - 9);
        ctx.fillStyle = 'rgba(13, 15, 22, 0.92)';
        ctx.fillRect(bx, by, tw, 17);
        ctx.fillStyle = color;
        ctx.textAlign = 'left';
        ctx.fillText(label, bx + 6, by + 12);
      };
      drawMeasure(fx - 14, groundY - 162, groundY, 'Loja 162px', '#E29A3C', 'right');
      drawMeasure(fx + 27, groundY - 99, groundY, 'Porta 99px', '#7cc447', 'right');
      drawMeasure(daviX + 26, groundY - 88, groundY, 'Davi 88px (2x)', '#50C8C2', 'right');
      drawMeasure(unitX + 26, groundY - 46, groundY - 2, 'Base 24x44 (1x)', '#f05d4e', 'right');
      ctx.restore();
    }

    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(80, 200, 194, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += snap(12, 3)) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += snap(12, 3)) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  return (
    <div className="ds-page">
      <div className="lib-section-header">
        <div>
          <span className="lib-eyebrow">Design System Oficial · 100% Código Canvas 2D</span>
          <h2 className="lib-page-title">Direção Visual & Protocolo Codex / GPT</h2>
          <p className="lib-page-desc">
            Fonte única para criar fachadas, interiores, cenários parallax, animações, sprites e NPCs diretamente em
            código TypeScript/Canvas — sem gerar novas imagens e mantendo a identidade subterrânea de Nova Liberdade.
          </p>
        </div>

        <div className="ds-hero-actions">
          <CopyActionButton
            text={DS_MASTER_PROMPT}
            label="Copiar Prompt Mestre (Design System Completo)"
            variant="amber"
          />
          <CopyActionButton text={DS_CORE_PRIMITIVES_SNIPPET} label="Copiar Kit de Primitivas TS" variant="primary" />
        </div>
      </div>

      {/* PROTOCOLO DE TRABALHO */}
      <section className="ds-workflow-banner">
        <div className="ds-workflow-step">
          <span className="ds-step-num">1</span>
          <div>
            <strong>Copie o Prompt Mestre + Receita da Aba</strong>
            <p>Envie ao Codex ou GPT junto com o exemplo em código da seção desejada (Fachadas, Interiores, Sprites...).</p>
          </div>
        </div>
        <div className="ds-workflow-step">
          <span className="ds-step-num">2</span>
          <div>
            <strong>Traga o Código Gerado para Auditoria</strong>
            <p>Eu comparo o resultado com a rubrica de 10 pontos (escala 24×44, grade 3px/2px, paleta e texto HiDPI).</p>
          </div>
        </div>
        <div className="ds-workflow-step">
          <span className="ds-step-num">3</span>
          <div>
            <strong>Aprove Aqui Antes de Ir para o Jogo</strong>
            <p>Com coerência visual validada, plugamos o código direto nas cenas e distritos reais do UNDERMARKET.</p>
          </div>
        </div>
      </section>

      {/* SEÇÃO 1: PALETA OFICIAL */}
      <section className="ds-section">
        <div className="ds-section-head">
          <div>
            <h3 className="ds-section-title">
              <Palette size={17} />
              <span>1. Paleta Oficial (Clique no Bloco para Copiar #HEX)</span>
            </h3>
            <p className="ds-section-sub">
              Tons dessaturados de concreto, alvenaria e madeira aquecidos por âmbar (#E29A3C) e ciano técnico (#50C8C2).
            </p>
          </div>
          {copiedHex && (
            <span className="ds-copy-pill">
              <Check size={13} />
              Cor {copiedHex} copiada!
            </span>
          )}
        </div>

        <div className="ds-palette-grid">
          {DS_PALETTE_GROUPS.map((group) => (
            <div key={group.id} className="ds-panel-card">
              <div className="ds-card-head">
                <strong>{group.title}</strong>
                <span>{group.subtitle}</span>
              </div>
              <div className="ds-swatch-list">
                {group.tokens.map((tk) => (
                  <button
                    key={tk.hex + tk.name}
                    type="button"
                    className={`ds-swatch-btn ${copiedHex === tk.hex ? 'is-copied' : ''}`}
                    onClick={() => handleCopyHex(tk.hex)}
                    title={`Copiar ${tk.hex} — ${tk.role}`}
                  >
                    <span className="ds-swatch-color" style={{ backgroundColor: tk.hex }} />
                    <span className="ds-swatch-info">
                      <strong>{tk.name}</strong>
                      <code>{tk.hex}</code>
                      <small>{tk.role}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SEÇÃO 2: RÉGUA DE ESCALA & GRADE AO VIVO */}
      <section className="ds-section">
        <div className="ds-section-head">
          <div>
            <h3 className="ds-section-title">
              <Ruler size={17} />
              <span>2. Régua de Escala & Grade ao Vivo</span>
            </h3>
            <p className="ds-section-sub">
              Proporção normativa entre o protagonista (24×44 em 1x / 88px na rua) e uma fachada padrão (162px + 27px platibanda).
            </p>
          </div>
          <div className="ds-toggle-row">
            <label className="ds-toggle-pill">
              <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
              <span>Grade 12px (4×3px)</span>
            </label>
            <label className="ds-toggle-pill">
              <input type="checkbox" checked={showRuler} onChange={(e) => setShowRuler(e.target.checked)} />
              <span>Cotas de Medida</span>
            </label>
            <label className="ds-toggle-pill">
              <input type="checkbox" checked={animatePreview} onChange={(e) => setAnimatePreview(e.target.checked)} />
              <span>Animação</span>
            </label>
          </div>
        </div>

        <div className="ds-stage-wrap">
          <CrispShowcaseCanvas
            logicalW={780}
            logicalH={270}
            drawFrame={drawScaleBenchmark}
            paused={!animatePreview}
            ariaLabel="Benchmark visual de escala entre fachada Box 07 e personagem 24x44"
          />
        </div>

        <div className="ds-scale-cards">
          {DS_SCALE_RULES.map((rule) => (
            <div key={rule.key} className="ds-scale-card">
              <span className="ds-scale-label">{rule.label}</span>
              <strong className="ds-scale-val">{rule.value}</strong>
              <p>{rule.notes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SEÇÃO 3: KIT DE PRIMITIVAS & TIPOGRAFIA HIDPI */}
      <section className="ds-section">
        <div className="ds-section-head">
          <div>
            <h3 className="ds-section-title">
              <Type size={17} />
              <span>3. Kit de Primitivas & Regra de Texto Nítido (HiDPI)</span>
            </h3>
            <p className="ds-section-sub">
              Como evitar texto borrado em telas Retina/Windows: buffer físico em DPR + CSS auto + `JetBrains Mono`.
            </p>
          </div>
          <CopyActionButton text={DS_CORE_PRIMITIVES_SNIPPET} label="Copiar Kit Base TypeScript" variant="primary" />
        </div>

        <div className="ds-two-col">
          <div className="ds-panel-card">
            <div className="ds-card-head">
              <strong>Regras de Renderização Nítida (obrigatório)</strong>
              <span>src/engine/canvasCrisp.ts</span>
            </div>
            <ul className="ds-bullet-list">
              <li>
                <strong>Canvas HiDPI:</strong> chamar <code>syncHiDpiCanvas(canvas, ctx, logicalW, logicalH)</code> no início de todo frame (DPR até 2.5x).
              </li>
              <li>
                <strong>CSS do &lt;canvas&gt;:</strong> usar sempre <code>imageRendering: 'auto'</code>; nunca colocar <code>pixelated</code> no CSS do elemento.
              </li>
              <li>
                <strong>Contexto 2D:</strong> manter <code>ctx.imageSmoothingEnabled = false</code> para os blocos retangulares ficarem 100% afiados.
              </li>
              <li>
                <strong>Tipografia de leitura (&lt;= 18px):</strong> usar <code>bold "JetBrains Mono", monospace</code> com no mínimo <code>9.5px–10px</code> e <code>maxWidth</code>. Reservar <code>Pixelify Sans</code> apenas para títulos gigantes (`&gt;= 22px`).
              </li>
              <li>
                <strong>Shake / Transform:</strong> após <code>ctx.translate</code> de tremor, restaurar com <code>ctx.setTransform(hiDpi.scaleX, 0, 0, hiDpi.scaleY, 0, 0)</code>.
              </li>
            </ul>
            <div className="ds-layer-chips">
              <span>
                <Layers size={13} /> Camadas Parallax: {BACKGROUND_LAYER_RECIPES.map((b) => b.factor).join(' · ')}
              </span>
            </div>
          </div>

          <div className="ds-panel-card">
            <div className="ds-card-head">
              <strong>Primitivas Compartilhadas (`snap`, `pRect`, `pBox`, `drawSignPlate`)</strong>
              <span>Copiar e colar no topo do novo módulo</span>
            </div>
            <pre className="ds-code-pre is-compact">
              <code>{DS_CORE_PRIMITIVES_SNIPPET}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* SEÇÃO 4: RUBRICA DE AUDITORIA VISUAL */}
      <section className="ds-section">
        <div className="ds-section-head">
          <div>
            <h3 className="ds-section-title">
              <ShieldCheck size={17} />
              <span>4. Rubrica de Auditoria Visual (Checklist de 10 Pontos)</span>
            </h3>
            <p className="ds-section-sub">
              Critérios exatos que vou usar para aprovar ou apontar correções em qualquer código criado pelo Codex ou GPT.
            </p>
          </div>
          <CopyActionButton text={auditChecklistText} label="Copiar Checklist de Auditoria" />
        </div>

        <div className="ds-audit-grid">
          {DS_AUDIT_RUBRIC.map((crit) => (
            <div key={crit.id} className="ds-audit-card">
              <div className="ds-audit-head">
                <span className="ds-audit-idx">
                  <ClipboardCheck size={13} />#{crit.id}
                </span>
                <strong>{crit.title}</strong>
              </div>
              <p className="ds-audit-rule">
                <CheckCircle2 size={13} /> {crit.rule}
              </p>
              <p className="ds-audit-fail">Evitar: {crit.commonFailure}</p>
            </div>
          ))}
        </div>

        <div className="ds-master-prompt-card">
          <div className="ds-card-head">
            <strong>
              <Sparkles size={15} /> Prompt Mestre Completo (Cole Antes de Pedir Nova Arte em Código)
            </strong>
            <CopyActionButton text={DS_MASTER_PROMPT} label="Copiar Prompt Mestre" variant="amber" />
          </div>
          <pre className="ds-code-pre is-prompt">
            <code>{DS_MASTER_PROMPT}</code>
          </pre>
        </div>
      </section>
    </div>
  );
};
