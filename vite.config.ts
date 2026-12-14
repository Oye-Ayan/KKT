import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig(({ command }) => ({
  // Serve cleanly under GitHub Pages (/KKT/) in production while keeping / in local dev
  base: command === 'build' ? '/KKT/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    strictPort: false,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
}));
