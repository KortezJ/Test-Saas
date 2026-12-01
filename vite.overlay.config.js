import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

/** Standalone overlay build — outputs to study-overlay/ (no link to DeskApp-Vis). */
export default defineConfig({
  plugins: [react()],
  root: resolve(rootDir, 'overlay-src'),
  base: './',
  build: {
    outDir: resolve(rootDir, 'study-overlay/renderer'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 1000,
  },
  envDir: rootDir,
  envPrefix: ['VITE_', 'EXPO_PUBLIC_'],
  resolve: {
    alias: {
      '@': resolve(rootDir, 'overlay-src'),
    },
  },
});
