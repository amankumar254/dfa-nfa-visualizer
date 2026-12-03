import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite + React + Tailwind v4. Vitest shares this config so tests resolve the same way.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Cytoscape is the bulk of the bundle (about 450 kB). That is expected for a graph library.
  build: { chunkSizeWarningLimit: 900 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}'],
  },
});
