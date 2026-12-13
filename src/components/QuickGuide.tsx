import React, { useState } from 'react';
import { BookOpen, Compass, MapPin, PencilLine, Store, X } from 'lucide-react';
import { STORY_INTRO_SLIDES } from './StoryIntroOnboarding';
import './quickGuide.css';

export type GuideTabId = 'comeco' | 'loja' | 'rua' | 'historia';

export interface QuickGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRename?: () => void;
}

const START_STEPS = [
  {
    num: '1',
    title: 'Entre no Box 07',
    desc: 'Sua loja fica logo à direita do início da rua. Clique na porta (ou aperte E / toque em ENTRAR) para abrir o expediente.',
  },
  {
    num: '2',
    title: 'Chame ou compre itens',
    desc: 'No balcão, clique em Atender para negociar com quem aparece. Também dá para comprar sucata barata no Ferro-Velho ou achar coisas no Lixão.',
  },
  {
    num: '3',
    title: 'Examine e conserte na bancada',
    desc: 'Use a Lupa para ver estado real e autenticidade, limpe, solde defeitos e embale antes de colocar na vitrine para lucrar mais.',
  },
  {
    num: '4',
    title: 'Coloque à venda no Monitor PC',
    desc: 'Clique no Monitor à esquerda do balcão para mandar itens do estoque para a Vitrine, ajustar preços e comprar upgrades ou ferramentas.',
  },
  {
    num: '5',
    title: 'Cuide do fôlego e encerre o dia',
    desc: 'Tome café, coma nas barracas ou vá para casa pelo Metrô/Elevador. No fim do expediente, clique em Encerrar Dia para pagar o aluguel.',
  },
];

const SHOP_SPOTS = [
  { name: 'Monitor PC (Esquerda)', role: 'Colocar itens na Vitrine, definir preços, ver boletins do dia, comprar ferramentas e pedir empréstimos.' },
  { name: 'Porta Blindada (Esquerda)', role: 'Abre ou fecha o Box 07 para receber clientes, ou volta para a rua do Distrito 03.' },
  { name: 'Armário & Vitrine (Fundo)', role: 'Guarda seu estoque de oficina e mostra o que está exposto para os compradores da rua.' },
  { name: 'Bancada (Direita)', role: 'Abre o tapete de trabalho tátil para examinar, limpar e consertar qualquer objeto.' },
  { name: 'Prancheta & Caneca (Balcão)', role: 'A Prancheta mostra as tarefas do dia; a Caneca dá um gole rápido de café para recuperar fôlego.' },
];

const TOOLS_INFO = [
  { name: 'Lupa', desc: 'Revela o estado real (Quebrado/Desgastado/Bom/Novo), lacre e estimativa de lucro pós-reparo.' },
  { name: 'Scanner', desc: 'Detecta defeitos internos ocultos para saber se vale consertar antes de comprar ou reparar.' },
  { name: 'Limpeza (Pano)', desc: 'Remove poeira e manchas da carcaça, dando +10% de valor no objeto.' },
  { name: 'Ferro de Solda / Kit de Reparo', desc: 'Conserta falhas e melhora a condição usando Suprimentos ou Peças.' },
  { name: 'Etiquetadora & Embaladora', desc: 'Aumentam o valor comercial final (+15% e +18%) antes de ir à vitrine.' },
];

const STREET_PLACES = [
  { name: 'Box 07 (Sua Loja)', where: 'Começo do D03', desc: 'Seu balcão, estoque, vitrine e bancada de conserto.' },
  { name: 'Ferro-Velho & Lixão', where: 'Centro / Leste do D03', desc: 'Compre sucata e peças de reparo baratas ou garimpe no descarte.' },
  { name: 'Oficina', where: 'Após a Praça D03', desc: 'Vende ferramentas melhores (Scanner, Solda, Embaladora) e peças.' },
  { name: 'Serviço Público', where: 'Esquerda da rua D03', desc: 'Compra licenças comerciais e permite depositar dinheiro seguro no Cofre.' },
  { name: 'Barracas & Bar + Arena', where: 'Praça / Leste D03', desc: 'Comida e descanso para recuperar fôlego, rumores e lutas/apostas na Arena.' },
  { name: 'Elevador & Metrô', where: 'Meio e fim do D03', desc: 'Conectam o Distrito 03 ao Distrito 04 (onde fica sua casa no Bloco B-04, padaria e cinema).' },
];

export const QuickGuide: React.FC<QuickGuideProps> = ({ isOpen, onClose, onOpenRename }) => {
  const [tab, setTab] = useState<GuideTabId>('comeco');

  if (!isOpen) return null;

  return (
    <div
      className="um-guide-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Guia Rápido do UNDERMARKET"
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') onClose();
      }}
      onKeyUp={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="um-guide-modal">
        <header className="um-guide-header">
          <div>
            <span className="um-guide-kicker">MANUAL SIMPLES · CONSULTA RÁPIDA</span>
            <h2>Onde Fica Cada Coisa &amp; Como Jogar</h2>
          </div>
          <button type="button" className="um-guide-close" onClick={onClose} aria-label="Fechar guia">
            <X size={16} />
          </button>
        </header>

        <nav className="um-guide-tabs" aria-label="Categorias do Guia">
          <button
            type="button"
            className={`um-guide-tab ${tab === 'comeco' ? 'is-active' : ''}`}
            onClick={() => setTab('comeco')}
          >
            <Compass size={14} />
            <span>Começo</span>
          </button>
          <button
            type="button"
            className={`um-guide-tab ${tab === 'loja' ? 'is-active' : ''}`}
            onClick={() => setTab('loja')}
          >
            <Store size={14} />
            <span>Na Loja (Box 07)</span>
          </button>
          <button
            type="button"
            className={`um-guide-tab ${tab === 'rua' ? 'is-active' : ''}`}
            onClick={() => setTab('rua')}
          >
            <MapPin size={14} />
            <span>Na Rua &amp; Controles</span>
          </button>
          <button
            type="button"
            className={`um-guide-tab ${tab === 'historia' ? 'is-active' : ''}`}
            onClick={() => setTab('historia')}
          >
            <BookOpen size={14} />
            <span>História</span>
          </button>
        </nav>

        <div className="um-guide-body">
          {tab === 'comeco' && (
            <div className="um-guide-list">
              {START_STEPS.map((st) => (
                <div key={st.num} className="um-guide-item">
                  <span className="um-guide-num">{st.num}</span>
                  <div>
                    <strong>{st.title}</strong>
                    <p>{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'loja' && (
            <div className="um-guide-columns">
              <div>
                <h3 className="um-guide-sub">Onde clicar dentro da loja</h3>
                <div className="um-guide-list">
                  {SHOP_SPOTS.map((spot) => (
                    <div key={spot.name} className="um-guide-card-row">
                      <strong>{spot.name}</strong>
                      <p>{spot.role}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="um-guide-sub">O que cada ferramenta faz</h3>
                <div className="um-guide-list">
                  {TOOLS_INFO.map((tool) => (
                    <div key={tool.name} className="um-guide-card-row">
                      <strong>{tool.name}</strong>
                      <p>{tool.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'rua' && (
            <div className="um-guide-columns">
              <div>
                <h3 className="um-guide-sub">Controles na rua (PC e Celular)</h3>
                <div className="um-guide-list">
                  <div className="um-guide-card-row">
                    <strong>Teclado (PC)</strong>
                    <p>
                      <kbd>A</kbd> / <kbd>D</kbd> ou setas andam, <kbd>Shift</kbd> corre, <kbd>E</kbd> entra em portas ou fala com NPCs, <kbd>B</kbd> abre a Mochila e <kbd>Esc</kbd> fecha janelas.
                    </p>
                  </div>
                  <div className="um-guide-card-row">
                    <strong>Toque (Celular / Tablet)</strong>
                    <p>
                      Use as setas <strong>◀ / ▶</strong> embaixo à esquerda, ligue/desligue <strong>CORRER</strong> e toque em <strong>ENTRAR / FALAR</strong> à direita. Você também pode testar isso no PC em <em>Menu → Controles Touch</em>.
                    </p>
                  </div>
                  <div className="um-guide-card-row">
                    <strong>Elevador &amp; Metrô</strong>
                    <p>
                      No Elevador, os botões de andar ficam na parede esquerda, os cartazes de mapa e boatos ficam na parede direita e clicar na porta aberta sai do elevador.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="um-guide-sub">Lugares importantes</h3>
                <div className="um-guide-list">
                  {STREET_PLACES.map((pl) => (
                    <div key={pl.name} className="um-guide-card-row">
                      <div className="um-guide-row-head">
                        <strong>{pl.name}</strong>
                        <span>{pl.where}</span>
                      </div>
                      <p>{pl.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'historia' && (
            <div className="um-guide-list">
              {STORY_INTRO_SLIDES.map((s) => (
                <div key={s.chapter} className="um-guide-card-row">
                  <span className="um-guide-chap">{s.chapter}</span>
                  <strong>{s.title}</strong>
                  <p>{s.text}</p>
                  <p className="um-guide-tip">{s.highlight}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <footer className="um-guide-footer">
          <small>Dica: para mudar seu nome ou o nome da loja, clique no retrato do canto superior esquerdo.</small>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {onOpenRename && (
              <button
                type="button"
                className="um-btn um-btn-cyan"
                onClick={() => {
                  onClose();
                  onOpenRename();
                }}
              >
                <PencilLine size={14} />
                <span>Editar Nome / Loja</span>
              </button>
            )}
            <button type="button" className="um-btn um-btn-primary" onClick={onClose}>
              Fechar e continuar jogando
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
};
