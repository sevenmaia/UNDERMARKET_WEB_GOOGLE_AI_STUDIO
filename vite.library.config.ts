import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function serveBibliotecaAtRoot(): Plugin {
  return {
    name: 'serve-biblioteca-at-root',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url === '/index.html') {
          req.url = '/biblioteca.html';
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), serveBibliotecaAtRoot()],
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
