import React, { useState } from 'react';
import './quickGuide.css';

const steps = [
  ['Conheça o Box 07', 'Sua loja é o ponto de partida. Confira dinheiro, horário e fôlego na barra superior. No celular, use os botões por toque; virar a tela pode dar mais espaço.'],
  ['Atenda um cliente', 'Na loja, use Atender. Leia a conversa e examine a proposta antes de comprar ou negociar. Você pode fechar este guia a qualquer momento.'],
  ['Examine e repare', 'Selecione um objeto e confira seu estado. Use as ferramentas disponíveis: lupa, scanner, limpeza e solda. Algumas precisam ser adquiridas ou liberadas.'],
  ['Organize suas vendas', 'Use o estoque, a bancada e a vitrine para organizar os objetos. Confira os custos antes de reparar e o preço antes de vender. A mochila ajuda a transportar itens.'],
  ['Explore o subsolo', 'Abra o Mapa para conhecer os distritos. Na rua, o teclado usa A/D para andar, Shift para correr e E para interagir. Metrô e elevador conectam áreas; siga os botões e avisos da cena.'],
  ['Cuide do seu dia', 'Acompanhe fôlego, gastos e tarefas. Consulte o computador e os avisos da loja. Quando terminar, use Encerrar Dia e confira o resultado. O guia pode ser reaberto pelo botão Guia.'],
];

export function QuickGuide() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  return <div className="um-guide" onKeyDown={e => { e.stopPropagation(); if (e.key === 'Escape') setOpen(false); }} onKeyUp={e => e.stopPropagation()}>
    <button className="um-guide-launch" onClick={() => setOpen(p => !p)} aria-expanded={open} aria-controls="um-guide-card">? Guia</button>
    {open && <section id="um-guide-card" className="um-guide-card" role="region" aria-label="Guia rápido do jogo">
      <header><span>PRIMEIROS PASSOS · {step + 1}/{steps.length}</span><button onClick={() => setOpen(false)} aria-label="Fechar guia">×</button></header>
      <h2>{steps[step][0]}</h2><p aria-live="polite">{steps[step][1]}</p>
      <small>Guia de consulta: sua partida continua enquanto você lê.</small>
      <nav aria-label="Etapas do guia"><button disabled={step === 0} onClick={() => setStep(p => p - 1)}>Voltar</button><button onClick={() => step === steps.length - 1 ? setOpen(false) : setStep(p => p + 1)}>{step === steps.length - 1 ? 'Entendi' : 'Próximo'}</button></nav>
    </section>}
  </div>;
}
