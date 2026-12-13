import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Relative asset paths: GitHub Pages serves the site from /schism/.
// The build goes to ../docs, which Pages publishes from the main branch.
export default defineConfig({
  base: './',
  // two entry pages: the film in English and in Italian (it/), sharing one bundle
  build: {
    target: 'es2022', assetsInlineLimit: 0, outDir: '../docs', emptyOutDir: true,
    rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), it: resolve(import.meta.dirname, 'it/index.html') } },
  },
});
