import { defineConfig } from 'vite';

// GitHub Pages serves this repo from https://<user>.github.io/ww2-roguelite/,
// so every asset URL must be prefixed with the repo name in production builds.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/ww2-roguelite/' : '/',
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
}));
