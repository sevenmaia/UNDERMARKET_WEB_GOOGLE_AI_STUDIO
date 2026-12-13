import React from 'react';
import ReactDOM from 'react-dom/client';
import { LibraryApp } from './LibraryApp';
import './library.css';

ReactDOM.createRoot(document.getElementById('library-root') as HTMLElement).render(
  <React.StrictMode>
    <LibraryApp />
  </React.StrictMode>,
);
