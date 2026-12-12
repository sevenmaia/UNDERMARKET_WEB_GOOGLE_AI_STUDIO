import { createDistrictEngine } from './engine/engine.js';

const root = document.getElementById('root');
if (root) {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.display = 'block';
  root.appendChild(canvas);
  createDistrictEngine(canvas, {});
}
