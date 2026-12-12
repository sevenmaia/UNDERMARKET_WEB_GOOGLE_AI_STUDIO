import React, { useState } from 'react';
import { MapPin, X, ArrowRight, Compass } from 'lucide-react';
import { ElevatorScene } from '../scenes/ElevatorScene';

interface SubterraneanMapModalProps {
  isOpen: boolean;
  mode: 'query' | 'elevator';
  currentDistrictNumber: number;
  onClose: () => void;
  onTravel?: (targetDistrictNumber: number) => void;
  money?: number;
  hour?: number;
  minute?: number;
  day?: number;
  playerName?: string;
}

interface DistrictDetail {
  number: number;
  name: string;
  subtitle: string;
  depth: string;
  role: string;
  description: string;
  pois: string[];
  transport: string[];
  status: 'active' | 'building';
  color: string;
  x: number; // Percent on map
  y: number;
}

const DISTRICT_DETAILS: DistrictDetail[] = [
  {
    number: 1,
    name: 'Distrito 01 · Armazéns e Abastecimento',
    subtitle: 'Silos, Depósitos e Alimentos',
    depth: 'Profundidade Média (Nível -1)',
    role: 'Armazéns, abastecimento, alimentos e casas simples',
    description: 'Grande central de estocagem de suprimentos, celeiros de frango e armazéns que alimentam os primeiros setores da cidade.',
    pois: ['Galpões de Grãos', 'Celeiros de Proteína', 'Casas Simples', 'Posto de Entrada'],
    transport: ['Elevador Principal (D1–D7)', 'Túneis de Carga'],
    status: 'building',
    color: '#7cc447',
    x: 52,
    y: 22,
  },
  {
    number: 2,
    name: 'Distrito 02 · Residencial Superior',
    subtitle: 'Administração & Moradia da Elite',
    depth: 'Profundidade Média (Nível -1)',
    role: 'Moradias de luxo e prédios de gerenciamento administrativo',
    description: 'Setor mais limpo e seguro onde reside a elite da cidade, descendentes de médicos e oficiais que financiaram os abrigos na guerra.',
    pois: ['Conselho Municipal', 'Prefeitura de Nova Liberdade', 'Residências da Elite', 'Cofre Central da Cidade'],
    transport: ['Elevador Principal', 'Passarela Administrativa'],
    status: 'building',
    color: '#50C8C2',
    x: 78,
    y: 26,
  },
  {
    number: 3,
    name: 'Distrito 03 · Comércio e Serviços',
    subtitle: 'Coração Comercial & Loja dos Carvalhos',
    depth: 'Profundidade Intermediária (Nível -2)',
    role: 'Comércio, lojas, mercado, motel, bar, restaurante, ferro-velho e oficina',
    description: 'A zona comercial mais agitada de Nova Liberdade. Contém a Loja dos Carvalhos (Box 07), praça verde com estátua dos pioneiros e plantações suspensas.',
    pois: ['Loja dos Carvalhos (Box 07)', 'Ferro-Velho', 'Oficina de Ferramentas', 'Bar dos Coletores', 'Arena Undermarket (Clube de Luta)', 'Doca de Suprimentos (Lago Verde)', 'Estação Metrô D03 (Linha 01)', 'Praça Central & Estátua'],
    transport: ['Elevador Central (Meio)', 'Elevador Leste (Final)', 'Metrô Subterrâneo (Linha 01 ➔ D04)'],
    status: 'active',
    color: '#E29A3C',
    x: 58,
    y: 52,
  },
  {
    number: 4,
    name: 'Distrito 4 · Convivência e Moradias',
    subtitle: 'Classe Média, Praças e Residencial',
    depth: 'Profundidade Intermediária (Nível -2)',
    role: 'Residencial familiar (comerciantes e militares), praças, bares, consultórios, administração e cinema',
    description: 'Região residencial de classe média e familiar. Abriga o apartamento herdado do seu avô (Bloco Habitacional B-04 · Apto 12), praças de convivência, consultórios e o cinema do subsolo.',
    pois: ['Apartamento Carvalho (Bloco B-04 · Apto 12)', 'Praça de Convivência', 'Cinema Subterrâneo', 'Consultórios Públicos', 'Bares Familiares'],
    transport: ['Metrô Subterrâneo Linha 01 (D3 ↔ D4)', 'Elevador Principal (D1–D7)'],
    status: 'active',
    color: '#f05d4e',
    x: 28,
    y: 45,
  },
  {
    number: 5,
    name: 'Distrito 5 · Segurança e Indústria',
    subtitle: 'Complexo Médico, Lab & Fábricas',
    depth: 'Profundidade Profunda (Nível -3)',
    role: 'Segurança, hospital, laboratório, fábricas e construção',
    description: 'Zona altamente vigiada e ativa 24h. abriga o hospital principal, laboratórios de processamento proteico e fábricas de equipamentos.',
    pois: ['Hospital Central de Nova Liberdade', 'Laboratório de Síntese', 'Posto de Guarda & Segurança', 'Fábricas de Peças'],
    transport: ['Elevador Principal', 'Corredor Restrito D5↔D6'],
    status: 'building',
    color: '#A84742',
    x: 32,
    y: 75,
  },
  {
    number: 6,
    name: 'Distrito 6 · Bairros Operários',
    subtitle: 'Zona Popular & Densidade Máxima',
    depth: 'Profundidade Profunda (Nível -3)',
    role: 'Maior zona popular, moradias populares, comércio e praças',
    description: 'O maior e mais densamente populoso bairro operário. Sofre primeiro nos cortes de água da dessalinizadora e concentra as revoltas locais.',
    pois: ['Habitações Populares Sobrepostas', 'Mercado Informal do Túnel', 'Oficinas de Sucata', 'Praças dos Trabalhadores'],
    transport: ['Elevador Industrial', 'Passarelas Inferiores'],
    status: 'building',
    color: '#79883D',
    x: 75,
    y: 70,
  },
  {
    number: 7,
    name: 'Distrito 7 · Infraestrutura Profunda',
    subtitle: 'Maquinaria Pesada & Dessalinizadora',
    depth: 'Nível Inferior Absoluto (Nível -4)',
    role: 'Maquinários, tuneladoras antigas e infraestrutura pesada',
    description: 'A zona mais profunda e barulhenta de Nova Liberdade. Abriga as grandes placas solares, geradores e a Dessalinizadora 24h que consome 60% da energia da cidade.',
    pois: ['Sala de Motores & Tuneladoras', 'Central da Dessalinizadora', 'Subestação de Energia Solar', 'Posto de Controle do Elevador'],
    transport: ['Elevador Principal (Acesso Absoluto)'],
    status: 'building',
    color: '#57C8C5',
    x: 50,
    y: 91,
  },
];

export const SubterraneanMapModal: React.FC<SubterraneanMapModalProps> = ({
  isOpen,
  mode,
  currentDistrictNumber,
  onClose,
  onTravel,
  money = 2500,
  hour = 14,
  minute = 30,
  day = 1,
  playerName = 'Davi Carvalho',
}) => {
  const [selectedDistNum, setSelectedDistNum] = useState<number>(currentDistrictNumber);
  const [showElevatorScene, setShowElevatorScene] = useState<boolean>(false);
  const [targetDistNum, setTargetDistNum] = useState<number>(4);

  if (!isOpen) return null;

  if (showElevatorScene) {
    return (
      <ElevatorScene
        money={money}
        hour={hour}
        minute={minute}
        day={day}
        playerName={playerName}
        initialDistrict={currentDistrictNumber}
        targetDistrict={targetDistNum}
        onClose={() => {
          setShowElevatorScene(false);
          onClose();
        }}
        onAdvanceTime={() => {}}
        onNotify={(msg) => console.log(msg)}
        onArriveDistrict={(dist) => {
          if (onTravel) onTravel(dist);
        }}
      />
    );
  }

  const selectedDist = DISTRICT_DETAILS.find((d) => d.number === selectedDistNum) || DISTRICT_DETAILS[2];
  const isCurrent = selectedDist.number === currentDistrictNumber;

  return (
    <div className="um-modal-backdrop" style={{ zIndex: 9999 }}>
      <div
        className="um-modal"
        style={{
          maxWidth: 1140,
          width: '95vw',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          background: '#120f17',
          border: '1px solid var(--border-warm)',
          boxShadow: '0 16px 48px rgba(0,0,0,0.85)',
        }}
      >
        {/* Header */}
        <div className="um-modal-header" style={{ borderBottom: '1px solid var(--border-steel)', padding: '14px 20px' }}>
          <div className="um-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <MapPin size={20} color="#E29A3C" />
            <div>
              <div style={{ fontFamily: 'Pixelify Sans, monospace', fontSize: 16, color: '#E29A3C', letterSpacing: '0.05em' }}>
                NOVA LIBERDADE · MAPA SUBTERRÂNEO
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {mode === 'elevator' ? 'MODO ELEVADOR: Selecione o destino para transporte' : 'MODO CONSULTA: Rede de Cavernas de Nova Liberdade'}
              </div>
            </div>
          </div>
          <button type="button" className="um-btn" onClick={onClose}>
            <X size={15} />
            Fechar
          </button>
        </div>

        {/* Body Layout: Interactive Reference Map (Left) + District Details Panel (Right) */}
        <div
          className="um-modal-body"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 360px',
            gap: 16,
            padding: 16,
            overflow: 'hidden',
            flex: 1,
          }}
        >
          {/* Left: Interactive Reference Image Map with Node Pins */}
          <div
            style={{
              position: 'relative',
              borderRadius: 4,
              overflow: 'hidden',
              border: '1px solid var(--border-steel)',
              background: '#0d0b12',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 520,
            }}
          >
            {/* Reference Artwork Background */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: 'url(/assets/aistudio/Mapa_subterr_neo_de_Nova_Liberdade_6f9a3585.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
            {/* Soft contrast gradient scrim */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'radial-gradient(circle at center, rgba(13,11,18,0.1) 0%, rgba(13,11,18,0.7) 100%)',
              }}
            />

            {/* Interactive District Nodes Positioned over the Reference Map */}
            {DISTRICT_DETAILS.map((dist) => {
              const isSelected = dist.number === selectedDistNum;
              const isHere = dist.number === currentDistrictNumber;

              return (
                <button
                  key={dist.number}
                  type="button"
                  onClick={() => setSelectedDistNum(dist.number)}
                  style={{
                    position: 'absolute',
                    left: `${dist.x}%`,
                    top: `${dist.y}%`,
                    transform: 'translate(-50%, -50%)',
                    background: isSelected ? 'rgba(226, 154, 60, 0.95)' : isHere ? 'rgba(240, 93, 78, 0.95)' : 'rgba(20, 16, 22, 0.9)',
                    border: isSelected ? '2px solid #fff' : isHere ? '2px solid #f05d4e' : `1px solid ${dist.color}`,
                    color: isSelected || isHere ? '#141013' : '#ede6da',
                    padding: '5px 10px',
                    borderRadius: 4,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    boxShadow: isSelected ? '0 0 16px rgba(226, 154, 60, 0.6)' : '0 4px 12px rgba(0,0,0,0.7)',
                    transition: 'all 0.2s ease',
                    zIndex: isSelected ? 10 : 2,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {isHere && <span style={{ width: 6, height: 6, background: '#fff', borderRadius: '50%' }} />}
                    <span style={{ fontFamily: 'Pixelify Sans, monospace', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
                      D{dist.number} · {dist.name.split('·')[1]?.trim() || dist.name}
                    </span>
                  </div>
                  <span style={{ fontSize: 9, opacity: 0.85, whiteSpace: 'nowrap' }}>
                    {dist.status === 'active' ? '● Ativo' : '○ Em obra'}
                  </span>
                </button>
              );
            })}

            {/* Legend Overlay (Bottom Left) */}
            <div
              style={{
                position: 'absolute',
                bottom: 12,
                left: 12,
                background: 'rgba(15, 12, 18, 0.92)',
                border: '1px solid var(--border-warm)',
                padding: '10px 14px',
                borderRadius: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
                fontSize: 11,
                color: '#ede6da',
                zIndex: 5,
              }}
            >
              <div style={{ fontFamily: 'Pixelify Sans, monospace', fontSize: 12, color: '#E29A3C' }}>
                LEGENDA · NOVA LIBERDADE
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, background: '#f05d4e', borderRadius: '50%' }} />
                <span>Sua Localização Atual</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, background: '#E29A3C', borderRadius: '50%' }} />
                <span>Distrito Selecionado</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 12, height: 2, background: '#E29A3C', display: 'inline-block' }} />
                <span>Túnel / Elevador Ativo</span>
              </div>
            </div>
          </div>

          {/* Right: District Contextual Info & Travel Action Panel */}
          <div
            style={{
              background: '#17131e',
              border: '1px solid var(--border-steel)',
              borderRadius: 4,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 16,
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    fontFamily: 'Pixelify Sans, monospace',
                    fontSize: 13,
                    color: selectedDist.color,
                    fontWeight: 700,
                  }}
                >
                  SETOR {selectedDist.number < 10 ? `0${selectedDist.number}` : selectedDist.number}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    padding: '2px 8px',
                    borderRadius: 2,
                    background: isCurrent ? 'rgba(240, 93, 78, 0.2)' : 'rgba(87, 200, 197, 0.15)',
                    color: isCurrent ? '#f05d4e' : '#57C8C5',
                    fontWeight: 700,
                  }}
                >
                  {isCurrent ? 'Localização Atual' : selectedDist.status === 'active' ? 'Disponível' : 'Em Construção'}
                </span>
              </div>

              <div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: 17, color: '#ede6da', fontFamily: 'Pixelify Sans, monospace' }}>
                  {selectedDist.name}
                </h3>
                <div style={{ fontSize: 12, color: '#E29A3C', fontWeight: 600 }}>{selectedDist.subtitle}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{selectedDist.depth}</div>
              </div>

              <p style={{ margin: 0, fontSize: 13, color: '#c5bfae', lineHeight: 1.55 }}>
                {selectedDist.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                <span style={{ fontSize: 11, fontFamily: 'Pixelify Sans, monospace', color: '#E29A3C' }}>
                  PONTOS DE INTERESSE CONHECIDOS:
                </span>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {selectedDist.pois.map((poi, idx) => (
                    <li key={idx}>{poi}</li>
                  ))}
                </ul>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                <span style={{ fontSize: 11, fontFamily: 'Pixelify Sans, monospace', color: '#57C8C5' }}>
                  FORMAS DE TRANSPORTE:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedDist.transport.map((tr, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: 11,
                        padding: '3px 8px',
                        background: 'var(--bg-void)',
                        border: '1px solid var(--border-steel)',
                        borderRadius: 2,
                        color: '#ede6da',
                      }}
                    >
                      {tr}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 12, borderTop: '1px solid var(--border-steel)' }}>
              {mode === 'elevator' ? (
                <button
                  type="button"
                  className="um-btn um-btn-primary"
                  disabled={!isCurrent && selectedDist.status !== 'active'}
                  style={{ width: '100%', justifyContent: 'center', padding: '10px 14px' }}
                  onClick={() => {
                    if (isCurrent) {
                      onClose();
                      return;
                    }
                    if (selectedDist.status === 'active') {
                      setTargetDistNum(selectedDist.number);
                      setShowElevatorScene(true);
                    }
                  }}
                >
                  <ArrowRight size={15} />
                  {isCurrent ? 'Você já está aqui' : selectedDist.status === 'active' ? `Viajar para ${selectedDist.name.split('·')[0].trim()}` : 'Setor em Construção (Indisponível)'}
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="um-btn"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setSelectedDistNum(currentDistrictNumber)}
                  >
                    Centralizar Local
                  </button>
                  <button
                    type="button"
                    className="um-btn um-btn-primary"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={onClose}
                  >
                    Entendido
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
