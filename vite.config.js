import { defineConfig } from 'vite';

// GitHub Pages serves this repo from https://<user>.github.io/ww2-roguelite/, so every
// asset URL is prefixed with the repo name. The same base is used in dev and preview so
// the local game runs under the identical path (http://localhost:5173/ww2-roguelite/).
export default defineConfig({
  base: '/ww2-roguelite/',
  build: {
    target: 'es2019',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks: { phaser: ['phaser'] },
      },
    },
  },
  server: { host: true, port: 5173 },
  preview: { port: 4173 },
});
