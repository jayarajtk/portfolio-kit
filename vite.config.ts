/// <reference types="vitest/config" />
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Relative base so both the editor and every exported site work under any sub-path
// (e.g. https://user.github.io/my-portfolio/).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // Read by the editor's "Download my site" (MANIFEST_PATH). Not under .vite/: some static
    // hosts and the GitHub Pages upload action skip hidden folders.
    manifest: 'build-manifest.json',
    // three.js (~860 kB) is only ever loaded lazily behind the hero text, so its size does not
    // block first paint; raise the limit so the warning flags genuinely unexpected large chunks.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        editor: resolve(import.meta.dirname, 'index.html'),
        site: resolve(import.meta.dirname, 'site/index.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
