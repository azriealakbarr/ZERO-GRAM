import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

import { cloudflare } from "@cloudflare/vite-plugin";

const fromRoot = (rel: string) =>
  decodeURIComponent(new URL(rel, import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
  resolve: {
    alias: {
      '@': fromRoot('./src'),
      '@pixelfx': fromRoot('./temp-pixelfx/src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor';
          if (id.includes('temp-pixelfx')) return 'pixelfx';
          if (id.includes('/src/modules/gov/')) return 'gov';
          if (id.includes('/src/modules/resident/') || id.includes('/src/modules/guardian/')) {
            return 'pwa-apps';
          }
        },
      },
    },
  },
});