import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The enquiry API runs as a small Node server (server/index.mjs).
// During development Vite forwards /api to it.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:8787', changeOrigin: true } },
  },
  preview: { port: 4173 },
  build: {
    target: 'es2020',
    // Never inline fonts as data: URIs; the server's Content Security Policy only allows fonts from this site.
    assetsInlineLimit: (file: string) => (/\.(woff2?|ttf|otf)$/i.test(file) ? false : undefined),
  },
});
