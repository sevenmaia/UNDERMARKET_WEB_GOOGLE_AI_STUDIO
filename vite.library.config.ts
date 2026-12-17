import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function serveStudioAtRoot(): Plugin {
  return {
    name: 'serve-studio-at-root',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url === '/index.html') {
          req.url = '/biblioteca.html';
        }
        next();
      });
    },
    closeBundle() {
      // Garante index.html na raiz de dist-library/ para deploy direto (Vercel/Netlify/CF Pages)
      const outDir = path.resolve(process.cwd(), 'dist-library');
      const srcHtml = path.join(outDir, 'biblioteca.html');
      const indexHtml = path.join(outDir, 'index.html');
      if (fs.existsSync(srcHtml)) {
        fs.copyFileSync(srcHtml, indexHtml);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), serveStudioAtRoot()],
  base: './',
  build: {
    outDir: 'dist-library',
    emptyOutDir: true,
    rollupOptions: {
      input: 'biblioteca.html',
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3001,
    strictPort: false,
    allowedHosts: true,
  },
});
