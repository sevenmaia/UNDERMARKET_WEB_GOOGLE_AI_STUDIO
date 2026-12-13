import React, { useMemo, useState } from 'react';
import { Check, Search, X, ZoomIn, Download } from 'lucide-react';
import type { GalleryAssetEntry, GalleryBgMode, LibraryTabId, ReviewStatus } from './libraryCatalog';

interface AssetReviewRecord {
  status: ReviewStatus;
  note: string;
}

const REVIEWS_STORAGE_KEY = 'undermarket_library_reviews_v1';

function loadReviews(): Record<string, AssetReviewRecord> {
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

interface AssetGalleryTabProps {
  tabId: Exclude<LibraryTabId, 'npcs'>;
  title: string;
  description: string;
  items: GalleryAssetEntry[];
  largePreview?: boolean;
  showStreetScaleStrip?: boolean;
  streetScaleItems?: GalleryAssetEntry[];
}

export const AssetGalleryTab: React.FC<AssetGalleryTabProps> = ({
  tabId,
  title,
  description,
  items,
  largePreview = false,
  showStreetScaleStrip = false,
  streetScaleItems = [],
}) => {
  const [search, setSearch] = useState('');
  const [subgroupFilter, setSubgroupFilter] = useState<string>('Todos');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'approved' | 'rejected' | 'pending'>('all');
  const [bgMode, setBgMode] = useState<GalleryBgMode>('dark');
  const [reviews, setReviews] = useState<Record<string, AssetReviewRecord>>(loadReviews);
  const [selectedTiers, setSelectedTiers] = useState<Record<string, number>>({});
  const [dimensions, setDimensions] = useState<Record<string, string>>({});
  const [zoomItem, setZoomItem] = useState<GalleryAssetEntry | null>(null);

  const subgroups = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      set.add(item.subgroup);
    }
    return ['Todos', ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (subgroupFilter !== 'Todos' && item.subgroup !== subgroupFilter) return false;
      const st = reviews[item.id]?.status ?? 'pending';
      if (reviewFilter !== 'all' && st !== reviewFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.subgroup.toLowerCase().includes(q) ||
        item.src.toLowerCase().includes(q) ||
        (item.tags ?? []).some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [items, search, subgroupFilter, reviewFilter, reviews]);

  const stats = useMemo(() => {
    let approved = 0;
    let rejected = 0;
    for (const item of items) {
      const st = reviews[item.id]?.status;
      if (st === 'approved') approved += 1;
      else if (st === 'rejected') rejected += 1;
    }
    return {
      total: items.length,
      approved,
      rejected,
      pending: items.length - approved - rejected,
    };
  }, [items, reviews]);

  const updateReview = (id: string, patch: Partial<AssetReviewRecord>) => {
    setReviews((prev) => {
      const curr = prev[id] ?? { status: 'pending', note: '' };
      const next = {
        ...prev,
        [id]: { ...curr, ...patch },
      };
      try {
        window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors in local library mode
      }
      return next;
    });
  };

  const toggleStatus = (id: string, target: 'approved' | 'rejected') => {
    const current = reviews[id]?.status ?? 'pending';
    updateReview(id, { status: current === target ? 'pending' : target });
  };

  const handleExportReviews = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      section: tabId,
      summary: stats,
      entries: items.map((item) => ({
        id: item.id,
        name: item.name,
        subgroup: item.subgroup,
        src: item.src,
        status: reviews[item.id]?.status ?? 'pending',
        note: reviews[item.id]?.note ?? '',
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `undermarket_parecer_${tabId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const bgClass =
    bgMode === 'checker' ? 'bg-checker' : bgMode === 'subsolo' ? 'bg-subsolo' : 'bg-dark';

  const zoomReview = zoomItem ? reviews[zoomItem.id] ?? { status: 'pending' as ReviewStatus, note: '' } : null;
  const zoomActiveIdx = zoomItem ? selectedTiers[zoomItem.id] ?? 0 : 0;
  const zoomVariant = zoomItem?.variants?.[zoomActiveIdx] ?? null;
  const zoomSrc = zoomVariant?.src ?? zoomItem?.src ?? '';

  return (
    <div>
      <div className="lib-card-panel" style={{ marginBottom: 16 }}>
        <div className="lib-section-head">
          <div>
            <h2>{title}</h2>
            <p className="lib-subtitle" style={{ marginTop: 4 }}>
              {description}
            </p>
          </div>
          <div className="lib-toolbar-group">
            <span className="lib-badge muted">Total: {stats.total}</span>
            <span className="lib-badge local">Aprovados: {stats.approved}</span>
            <span className="lib-badge amber">Revisar: {stats.rejected}</span>
            <button type="button" className="lib-btn" onClick={handleExportReviews}>
              <Download size={14} />
              <span>Exportar Parecer</span>
            </button>
          </div>
        </div>

        <div className="lib-toolbar" style={{ marginBottom: 0 }}>
          <div className="lib-toolbar-group">
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, color: '#93a1b8' }} />
              <input
                type="text"
                className="lib-input"
                style={{ paddingLeft: 30, minWidth: 240 }}
                placeholder="Buscar por nome, ID, caminho..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="lib-select"
              aria-label="Filtrar subgrupo"
              value={subgroupFilter}
              onChange={(e) => setSubgroupFilter(e.target.value)}
            >
              {subgroups.map((sg) => (
                <option key={sg} value={sg}>
                  {sg}
                </option>
              ))}
            </select>

            <select
              className="lib-select"
              aria-label="Filtrar status"
              value={reviewFilter}
              onChange={(e) =>
                setReviewFilter(e.target.value as 'all' | 'approved' | 'rejected' | 'pending')
              }
            >
              <option value="all">Todos os status</option>
              <option value="approved">✓ Aprovados</option>
              <option value="rejected">✕ Para revisar</option>
              <option value="pending">Pendentes</option>
            </select>
          </div>

          <div className="lib-toolbar-group">
            <span style={{ fontSize: 12, color: '#93a1b8' }}>Fundo:</span>
            <button
              type="button"
              className={`lib-btn ${bgMode === 'dark' ? 'is-active' : ''}`}
              onClick={() => setBgMode('dark')}
            >
              Escuro
            </button>
            <button
              type="button"
              className={`lib-btn ${bgMode === 'checker' ? 'is-active' : ''}`}
              onClick={() => setBgMode('checker')}
            >
              Alpha
            </button>
            <button
              type="button"
              className={`lib-btn ${bgMode === 'subsolo' ? 'is-active' : ''}`}
              onClick={() => setBgMode('subsolo')}
            >
              Piso D03
            </button>
          </div>
        </div>
      </div>

      {showStreetScaleStrip && streetScaleItems.length > 0 && (
        <div className="lib-card-panel" style={{ marginBottom: 16 }}>
          <div className="lib-section-head">
            <h3>Comparativo de Alinhamento &amp; Escala no Piso da Rua (Estilo Monumento)</h3>
            <span className="lib-badge amber">Proporção Nativa Preservada (drawW automático)</span>
          </div>
          <div className={`street-scale-strip ${bgClass}`}>
            {streetScaleItems.map((entry) => (
              <div key={entry.id} className="street-scale-item">
                <img
                  src={entry.src}
                  alt={entry.name}
                  style={{ height: entry.previewHeightPx ?? 96 }}
                />
                <span>{entry.shortLabel ?? entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={`asset-grid ${largePreview ? 'is-large' : ''}`}>
        {filteredItems.map((item) => {
          const rev = reviews[item.id] ?? { status: 'pending' as ReviewStatus, note: '' };
          const activeVariantIdx = selectedTiers[item.id] ?? 0;
          const activeVariant = item.variants?.[activeVariantIdx] ?? null;
          const activeSrc = activeVariant?.src ?? item.src;
          const dimText = dimensions[activeSrc];

          return (
            <article
              key={item.id}
              className={`asset-card ${largePreview ? 'is-large-preview' : ''} ${
                rev.status === 'approved'
                  ? 'is-approved'
                  : rev.status === 'rejected'
                    ? 'is-rejected'
                    : ''
              }`}
            >
              <div
                className={`asset-preview ${bgClass}`}
                onClick={() => setZoomItem(item)}
                title="Clique para ampliar e anotar"
              >
                <img
                  src={activeSrc}
                  alt={item.name}
                  loading="lazy"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    const text = `${img.naturalWidth}×${img.naturalHeight}px`;
                    setDimensions((prev) => (prev[activeSrc] === text ? prev : { ...prev, [activeSrc]: text }));
                  }}
                />
                <span
                  className="lib-badge muted"
                  style={{ position: 'absolute', top: 8, left: 8 }}
                >
                  {item.badge ?? item.subgroup}
                </span>
                {dimText && (
                  <span
                    className="lib-badge muted"
                    style={{ position: 'absolute', bottom: 8, right: 8 }}
                  >
                    {dimText}
                  </span>
                )}
              </div>

              <div className="asset-card-body">
                <div>
                  <h4 className="asset-card-title">{item.name}</h4>
                  <div className="asset-card-meta">
                    {activeVariant ? `${activeVariant.label} · ` : ''}
                    {activeSrc}
                  </div>
                </div>

                {item.variants && item.variants.length > 1 && (
                  <div className="asset-tiers-strip">
                    {item.variants.map((variant, idx) => (
                      <button
                        key={variant.src}
                        type="button"
                        className={`asset-tier-thumb ${activeVariantIdx === idx ? 'is-active' : ''}`}
                        title={variant.label}
                        onClick={() =>
                          setSelectedTiers((prev) => ({ ...prev, [item.id]: idx }))
                        }
                      >
                        <img src={variant.src} alt={variant.label} loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="asset-actions">
                  <button
                    type="button"
                    className={`lib-btn approve ${rev.status === 'approved' ? 'is-active' : ''}`}
                    style={{ flex: 1 }}
                    onClick={() => toggleStatus(item.id, 'approved')}
                  >
                    <Check size={13} />
                    <span>Aprovado</span>
                  </button>
                  <button
                    type="button"
                    className={`lib-btn reject ${rev.status === 'rejected' ? 'is-active' : ''}`}
                    style={{ flex: 1 }}
                    onClick={() => toggleStatus(item.id, 'rejected')}
                  >
                    <X size={13} />
                    <span>Revisar</span>
                  </button>
                  <button
                    type="button"
                    className="lib-btn"
                    onClick={() => setZoomItem(item)}
                    title="Ampliar e adicionar nota"
                  >
                    <ZoomIn size={13} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="lib-card-panel" style={{ textAlign: 'center', color: '#93a1b8' }}>
          Nenhum asset encontrado com os filtros atuais.
        </div>
      )}

      {zoomItem && zoomReview && (
        <div
          className="lib-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomItem(null);
          }}
        >
          <div className="lib-modal" role="dialog" aria-label={zoomItem.name}>
            <div className="lib-section-head">
              <div>
                <h3>{zoomItem.name}</h3>
                <div className="asset-card-meta">
                  {zoomItem.subgroup} · {zoomSrc} {dimensions[zoomSrc] ? `· ${dimensions[zoomSrc]}` : ''}
                </div>
              </div>
              <button type="button" className="lib-btn" onClick={() => setZoomItem(null)}>
                Fechar ×
              </button>
            </div>

            <div className={`lib-modal-stage ${bgClass}`}>
              <img src={zoomSrc} alt={zoomItem.name} />
            </div>

            {zoomItem.variants && zoomItem.variants.length > 1 && (
              <div className="lib-toolbar-group">
                {zoomItem.variants.map((variant, idx) => (
                  <button
                    key={variant.src}
                    type="button"
                    className={`lib-btn ${zoomActiveIdx === idx ? 'is-active' : ''}`}
                    onClick={() =>
                      setSelectedTiers((prev) => ({ ...prev, [zoomItem.id]: idx }))
                    }
                  >
                    {variant.label}
                  </button>
                ))}
              </div>
            )}

            <div className="npc-field">
              <label htmlFor="lib-asset-note">Observações de arte / ajustes:</label>
              <textarea
                id="lib-asset-note"
                className="lib-notes-box"
                placeholder="Ex: ajustar sombra da base, placa vazia OK, alinhar altura da porta..."
                value={zoomReview.note}
                onChange={(e) => updateReview(zoomItem.id, { note: e.target.value })}
              />
            </div>

            <div className="lib-toolbar-group" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className={`lib-btn approve ${zoomReview.status === 'approved' ? 'is-active' : ''}`}
                onClick={() => toggleStatus(zoomItem.id, 'approved')}
              >
                <Check size={14} />
                <span>Aprovar Asset</span>
              </button>
              <button
                type="button"
                className={`lib-btn reject ${zoomReview.status === 'rejected' ? 'is-active' : ''}`}
                onClick={() => toggleStatus(zoomItem.id, 'rejected')}
              >
                <X size={14} />
                <span>Marcar para Revisão</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
