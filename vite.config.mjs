import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: '.',
  // Relative paths so the built index.html works when loaded from file://
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    // Keep 5173 as the preferred port, but let Vite select the next free
    // port when another local app is already using it.
    port: 5173,
    strictPort: false,
  },
});
