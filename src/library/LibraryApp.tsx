import React, { useState } from 'react';
import { Building2, Layers, Package, ShieldCheck, Trees, Users } from 'lucide-react';
import { AssetGalleryTab } from './AssetGalleryTab';
import {
  LIBRARY_CHARACTERS,
  LIBRARY_ENV_ASSETS,
  LIBRARY_FACADES,
  LIBRARY_OBJECTS,
  LIBRARY_STREET_PROPS,
  type LibraryTabId,
} from './libraryCatalog';
import { NpcShowcaseTab } from './NpcShowcaseTab';

const TABS: {
  id: LibraryTabId;
  label: string;
  count: number;
  icon: React.ReactNode;
}[] = [
  {
    id: 'npcs',
    label: 'NPCs & Personagens (360° + Rosto)',
    count: LIBRARY_CHARACTERS.length,
    icon: <Users size={15} />,
  },
  {
    id: 'objetos',
    label: 'Objetos de Inventário',
    count: LIBRARY_OBJECTS.length,
    icon: <Package size={15} />,
  },
  {
    id: 'rua',
    label: 'Decorações da Rua',
    count: LIBRARY_STREET_PROPS.length,
    icon: <Trees size={15} />,
  },
  {
    id: 'fachadas',
    label: 'Fachadas (Prédios & Casas)',
    count: LIBRARY_FACADES.length,
    icon: <Building2 size={15} />,
  },
  {
    id: 'ambientes',
    label: 'Mercados, Box 07 & Referências',
    count: LIBRARY_ENV_ASSETS.length,
    icon: <Layers size={15} />,
  },
];

export const LibraryApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<LibraryTabId>('npcs');

  const streetWithoutRef = LIBRARY_STREET_PROPS.filter((p) => p.id !== 'rua_monumento_ref');

  return (
    <div className="lib-shell">
      <header className="lib-header">
        <div className="lib-brand">
          <div className="lib-kicker-row">
            <span className="lib-badge local">
              <ShieldCheck size={13} />
              Ambiente Local Independente · Bloqueado no Deploy de Playtest
            </span>
            <span className="lib-badge amber">UNDERMARKET · Nova Liberdade</span>
          </div>
          <h1 className="lib-title">Biblioteca Oficial de Assets &amp; Elenco</h1>
          <p className="lib-subtitle">
            Catálogo independente de produção para inspecionar NPCs (corpo inteiro em todos os
            lados + busto/rosto), objetos em todos os estados, decorações de rua, fachadas D03/D04 e
            cenas internas.
          </p>
        </div>

        <div className="lib-stats-bar">
          <div className="lib-stat-pill">
            <strong>{LIBRARY_CHARACTERS.length}</strong>
            <span>NPCs &amp; Perfis</span>
          </div>
          <div className="lib-stat-pill">
            <strong>{LIBRARY_OBJECTS.length}</strong>
            <span>Objetos / Itens</span>
          </div>
          <div className="lib-stat-pill">
            <strong>{streetWithoutRef.length}</strong>
            <span>Props da Rua</span>
          </div>
          <div className="lib-stat-pill">
            <strong>{LIBRARY_FACADES.length}</strong>
            <span>Fachadas D03/D04</span>
          </div>
          <div className="lib-stat-pill">
            <strong>{LIBRARY_ENV_ASSETS.length}</strong>
            <span>Box 07 / Mercados</span>
          </div>
        </div>
      </header>

      <nav className="lib-tabs" aria-label="Seções da Biblioteca">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`lib-tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
            <span className="lib-tab-count">{tab.count}</span>
          </button>
        ))}
      </nav>

      <main className="lib-content">
        {activeTab === 'npcs' && <NpcShowcaseTab />}

        {activeTab === 'objetos' && (
          <AssetGalleryTab
            tabId="objetos"
            title="Catálogo de Objetos de Inventário"
            description="Todos os itens do jogo com troca direta entre níveis/estados (nv0 sucata até nv3 obra-prima), tamanho de slot e zoom detalhado."
            items={LIBRARY_OBJECTS}
          />
        )}

        {activeTab === 'rua' && (
          <AssetGalleryTab
            tabId="rua"
            title="Decorações Urbanas da Rua (Estilo Monumento)"
            description="Props da rua em pixel art 16-bit frontal com faixa comparativa de escala ao lado do Monumento dos Trabalhadores."
            items={LIBRARY_STREET_PROPS}
            showStreetScaleStrip
            streetScaleItems={LIBRARY_STREET_PROPS}
          />
        )}

        {activeTab === 'fachadas' && (
          <AssetGalleryTab
            tabId="fachadas"
            title="Fachadas de Prédios, Casas & Serviços (Distritos 03 e 04)"
            description="Fachadas comerciais do Distrito 03 (com placas vazias para render dinâmico) + prédios, casas residenciais e fundos parallax do Distrito 04."
            items={LIBRARY_FACADES}
            largePreview
          />
        )}

        {activeTab === 'ambientes' && (
          <AssetGalleryTab
            tabId="ambientes"
            title="Mercados, Box 07, Ferramentas & Pranchas de Referência"
            description="Fundos de mercado, retratos de atendentes, peças do Box 07 e folhas de referência internas exclusivas deste servidor local."
            items={LIBRARY_ENV_ASSETS}
            largePreview
          />
        )}
      </main>
    </div>
  );
};
