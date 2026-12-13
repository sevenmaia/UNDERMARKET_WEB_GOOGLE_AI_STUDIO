import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ShopInteriorCanvas } from './scenes/ShopInteriorCanvas';
import { SCRAPYARD_LOTS } from './data/gameData';
import type { BenchObjectId, InventoryItem, ShopMode } from './data/types';

const samples: InventoryItem[] = SCRAPYARD_LOTS.slice(0, 4).map((lot, index) => ({
  ...lot, id: String(index), inVitrine: false, listedPrice: lot.cost,
  inspectedLupa: false, scanned: false, cleaned: false, repaired: false, labeled: false, wrapped: false,
}));
const labels = {
  mug: 'Café', radio: 'Rádio', clipboard: 'Tarefas', tray: 'Recepção', pc: 'Terminal',
  door: 'Porta', doorOpen: 'ABERTA', doorClosed: 'FECHADA', armario: 'PEÇAS & ESTOQUE',
  vitrine: 'VITRINE', bancada: 'Oficina', bancadaSign: 'BANCADA · OFICINA', balcao: 'Balcão',
  tools: { lupa: 'Lupa', scanner: 'Scanner', limpador: 'Limpar', solda: 'Soldar',
    kitReparo: 'Trocar peça', etiquetadora: 'Etiquetar', embaladora: 'Embalar' },
  lockedTag: 'Bloqueado', radioOnTag: 'RÁDIO ON', radioOffTag: 'RÁDIO OFF',
  radioStation: 'D03', radioNewsPrefix: 'Boletim',
};
const tools = { lupa: true, scanner: true, limpador: true, solda: true,
  kitReparo: true, etiquetadora: true, embaladora: true };

function Preview() {
  const [power, setPower] = useState<'normal' | 'falha' | 'apagao'>('normal');
  const [certificates, setCertificates] = useState(0);
  const [name, setName] = useState('Loja do avô · Box 07');
  const [open, setOpen] = useState(true);
  const [radio, setRadio] = useState(true);
  const [coffee, setCoffee] = useState(3);
  const [mode, setMode] = useState<ShopMode>('balcao');
  const [message, setMessage] = useState('Clique na porta, no rádio ou nos equipamentos.');
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [display, setDisplay] = useState<InventoryItem[]>([]);
  const stock = samples.filter(s => s.id !== item?.id && !display.some(d => d.id === s.id));

  function interact(id: BenchObjectId) {
    if (id === 'door_sign' || id === 'door') {
      setOpen(!open);
      return setMessage(open ? 'Loja fechada' : 'Loja aberta');
    }
    if (id === 'radio') {
      setRadio(!radio);
      return setMessage(radio ? 'Rádio desligado' : 'Rádio ligado');
    }
    if (id === 'mug') {
      setCoffee(Math.max(0, coffee - 1));
      return setMessage(coffee ? 'Café restante · ' + (coffee - 1) : 'Caneca vazia');
    }
    if (id === 'pc' || id === 'clipboard') {
      setMode('terminal');
      return setMessage('Estoque · ' + stock.length + ' | Vitrine · ' + display.length + ' | Bancada · ' + Number(!!item));
    }
    if (id === 'vitrine') {
      setMode('vitrine');
      if (item) {
        setDisplay([...display, item]);
        setItem(null);
        return setMessage(item.name + ' na vitrine');
      }
      if (!display.length) return setMessage('Pegue um objeto no armário primeiro.');
      setItem(display[0]);
      setDisplay(display.slice(1));
      return setMessage(display[0].name + ' no tapete');
    }
    if (id.startsWith('tool_')) {
      if (!item) return setMessage('Pegue um objeto no armário primeiro.');
      const tool = id.slice(5) as keyof typeof tools;
      const changes = {
        lupa: { inspectedLupa: true }, scanner: { scanned: true }, limpador: { cleaned: true },
        solda: { repaired: true, condition: 'good' as const }, kitReparo: { repaired: true, condition: 'mint' as const },
        etiquetadora: { labeled: true }, embaladora: { wrapped: true },
      };
      setItem({ ...item, ...changes[tool] });
      return setMessage(labels.tools[tool] + ' · ' + item.name);
    }
    setMode(id === 'armario' ? 'estoque' : 'bancada');
    if (item) return setMessage(item.name + ' · Selecione uma ferramenta ou a vitrine.');
    if (!stock.length) return setMessage('Retire um objeto da vitrine.');
    setItem(stock[0]);
    setMessage(stock[0].name + ' no tapete');
  }

  return <>
    <header>
      <label>Letreiro <input maxLength={30} value={name} onChange={e => setName(e.target.value)} /></label>
      <button onClick={() => interact('door')}>{open ? 'Fechar' : 'Abrir'} loja</button>
      <button onClick={() => interact('armario')}>Pegar do estoque</button>
      <button onClick={() => interact('vitrine')}>{item ? 'Expor na vitrine' : 'Retirar da vitrine'}</button>
      <label>Energia <select value={power} onChange={e => setPower(e.target.value as typeof power)}>
        <option value="normal">Normal</option><option value="falha">Falha</option><option value="apagao">Apagão</option>
      </select></label>
      <label>Certificados <select value={certificates} onChange={e => setCertificates(Number(e.target.value))}>
        {[0, 1, 2].map(n => <option key={n}>{n}</option>)}
      </select></label>
      <button onClick={() => location.reload()}>Reiniciar prévia</button>
    </header>
    <article><main>
      <ShopInteriorCanvas power={power} certificates={certificates} shopName={name} shopOpen={open} radioOn={radio} radioNews={null}
        mode={mode} panelFocus={mode === 'estoque' ? 'armario' : 'auto'} tools={tools}
        vitrineItems={display} matItems={item ? [{ item }] : []} selectedMatItemId={item?.id ?? null}
        client={null} stockCount={stock.length} partsCount={4} suppliesCount={3}
        pendingTrayCount={stock.length} coffeeSipsLeft={coffee} tasksCompleted={display.length}
        tasksTotal={samples.length} scanPulse={!!item?.scanned} taskPulse={false} labels={labels}
        onInteractObject={interact} onSelectMatItem={() => interact('balcao')} />
    </main></article>
    <footer><strong>DEMONSTRAÇÃO</strong><output>{message}</output></footer>
  </>;
}
createRoot(document.getElementById('root')!).render(<Preview />);
