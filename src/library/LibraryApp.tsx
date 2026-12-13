import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Cpu,
  Crosshair,
  Gamepad2,
  Gem,
  Home,
  Image as ImageIcon,
  Menu,
  Package,
  Radio,
  ShieldCheck,
  Store,
  Trees,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { AssetGalleryTab } from './AssetGalleryTab';
import { CombatLabPage } from './CombatLabPage';
import {
  LIBRARY_CHARACTERS,
  LIBRARY_PAGE_SECTIONS,
  type LibraryPageDef,
  type LibraryPageId,
} from './libraryCatalog';
import { NpcPlaygroundPage } from './NpcPlaygroundPage';
import { NpcShowcaseTab } from './NpcShowcaseTab';

const PAGE_ICONS: Record<LibraryPageId, React.ReactNode> = {
  'npc-playground': <Gamepad2 size={15} />,
  'npc-combate': <Crosshair size={15} />,
  'npc-catalogo': <Users size={15} />,
  'obj-radios': <Radio size={15} />,
  'obj-eletronicos': <Cpu size={15} />,
  'obj-ferramentas': <Wrench size={15} />,
  'obj-reliquias': <Gem size={15} />,
  'obj-componentes': <Package size={15} />,
  'mundo-rua': <Trees size={15} />,
  'mundo-fachadas-d03': <Store size={15} />,
  'mundo-casas-d04': <Home size={15} />,
  'mundo-servicos-d04': <Building2 size={15} />,
  'cen-box07-estrutura': <Store size={15} />,
  'cen-box07-mesa': <Wrench size={15} />,
  'cen-mercados-fundos': <ImageIcon size={15} />,
  'cen-mercados-retratos': <Users size={15} />,
  'cen-referencias': <ImageIcon size={15} />,
};

const ALL_PAGES: Array<LibraryPageDef & { groupTitle: string }> = LIBRARY_PAGE_SECTIONS.flatMap(
  (group) => group.pages.map((p) => ({ ...p, groupTitle: group.groupTitle })),
);

function resolvePageFromHash(): LibraryPageId {
  const hash = window.location.hash.replace(/^#/, '');
  const found = ALL_PAGES.find((p) => p.hash === hash || p.id === hash);
  return found ? found.id : 'npc-playground';
}

export const LibraryApp: React.FC = () => {
  const [activePageId, setActivePageId] = useState<LibraryPageId>(resolvePageFromHash);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => setActivePageId(resolvePageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const currentPage = useMemo(
    () => ALL_PAGES.find((p) => p.id === activePageId) ?? ALL_PAGES[0],
    [activePageId],
  );

  const navigateTo = (page: LibraryPageDef) => {
    window.location.hash = page.hash;
    setActivePageId(page.id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="lib-shell">
      <header className="lib-header">
        <div className="lib-brand">
          <div className="lib-kicker-row">
            <span className="lib-badge local">
              <ShieldCheck size={13} />
              Ambiente Local Independente · Bloqueado no Deploy de Playtest
            </span>
            <span className="lib-badge amber">UNDERMARKET · Biblioteca por Páginas</span>
          </div>
          <h1 className="lib-title">Biblioteca Oficial de Assets &amp; Simulador de NPCs</h1>
          <p className="lib-subtitle">
            Cada categoria possui sua própria página dedicada — teste NPCs jogando ao vivo na Rua,
            na Arena e no Box 07 ou navegue pelos sprites organizados por seção.
          </p>
        </div>

        <div className="lib-stats-bar">
          <div className="lib-stat-pill">
            <strong>{LIBRARY_CHARACTERS.length}</strong>
            <span>NPCs Jogáveis</span>
          </div>
          <div className="lib-stat-pill">
            <strong>{ALL_PAGES.length}</strong>
            <span>Páginas</span>
          </div>
          <button
            type="button"
            className="lib-btn lib-mobile-menu-btn"
            onClick={() => setMobileMenuOpen((p) => !p)}
          >
            {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
            <span>Páginas</span>
          </button>
        </div>
      </header>

      <div className="lib-portal">
        <aside className={`lib-sidebar ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Páginas da Biblioteca">
          {LIBRARY_PAGE_SECTIONS.map((group) => (
            <div key={group.groupTitle} className="lib-nav-group">
              <span className="lib-nav-group-title">{group.groupTitle}</span>
              <div className="lib-nav-list">
                {group.pages.map((page) => {
                  const isActive = page.id === currentPage.id;
                  return (
                    <a
                      key={page.id}
                      href={`#${page.hash}`}
                      className={`lib-nav-item ${isActive ? 'is-active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo(page);
                      }}
                    >
                      <span className="lib-nav-item-left">
                        {PAGE_ICONS[page.id]}
                        <span>{page.label}</span>
                      </span>
                      <span className="lib-tab-count">{page.count}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        <main className="lib-main-area">
          {currentPage.id === 'npc-playground' && <NpcPlaygroundPage />}
          {currentPage.id === 'npc-combate' && <CombatLabPage />}
          {currentPage.id === 'npc-catalogo' && <NpcShowcaseTab />}
          {currentPage.items && (
            <AssetGalleryTab
              key={currentPage.id}
              pageId={currentPage.id}
              sectionLabel={currentPage.groupTitle}
              title={currentPage.title}
              description={currentPage.description}
              items={currentPage.items}
              largePreview={currentPage.largePreview}
              showStreetScaleStrip={currentPage.showStreetScaleStrip}
              streetScaleItems={currentPage.items}
            />
          )}
        </main>
      </div>
    </div>
  );
};
