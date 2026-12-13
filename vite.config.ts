import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],base:'./',build:{rollupOptions:{input:['index.html','box07.html']}},server:{host:'0.0.0.0',port:3000,allowedHosts:true}});
