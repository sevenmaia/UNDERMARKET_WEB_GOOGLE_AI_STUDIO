import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function removeRecursiveMaps(dirPath: string) {
  if (!fs.existsSync(dirPath)) return;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      removeRecursiveMaps(fullPath);
    } else if (entry.isFile() && entry.name.endsWith('.map')) {
      fs.rmSync(fullPath, { force: true });
    }
  }
}

function stripNonGameAssetsFromDist(): Plugin {
  return {
    name: 'strip-non-game-assets-from-dist',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      if (!fs.existsSync(distDir)) return;

      const blockedEntries = [
        'objetos_refino.html',
        'biblioteca.html',
        'box07.html',
        'preview.html',
        'referencias',
        path.join('sprites', 'referencias'),
        path.join('sprites', 'fachadas', 'README.md'),
      ];

      for (const rel of blockedEntries) {
        const target = path.join(distDir, rel);
        if (fs.existsSync(target)) {
          fs.rmSync(target, { recursive: true, force: true });
        }
      }

      removeRecursiveMaps(distDir);
    },
  };
}

export default defineConfig(({ command }) => ({
  plugins: [react(), stripNonGameAssetsFromDist()],
  base: './',
  esbuild:
    command === 'build'
      ? {
          drop: ['console', 'debugger'],
          legalComments: 'none',
        }
      : undefined,
  build: {
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      input: 'index.html',
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
}));
