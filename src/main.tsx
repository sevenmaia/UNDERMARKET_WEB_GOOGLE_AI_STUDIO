/// <reference types="vite/client" />
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './styles/styles.css';

if (import.meta.env.PROD) {
  window.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  window.addEventListener('dragstart', (e) => {
    e.preventDefault();
  });

  window.addEventListener(
    'keydown',
    (e) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        Boolean(target?.isContentEditable);

      const key = e.key.toUpperCase();
      const hasCtrlOrMeta = e.ctrlKey || e.metaKey;

      if (key === 'F12') {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (hasCtrlOrMeta && e.shiftKey && (key === 'I' || key === 'J' || key === 'C' || key === 'K')) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (hasCtrlOrMeta && (key === 'U' || key === 'S') && !isEditable) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { capture: true },
  );
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
