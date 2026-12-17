/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// API_TARGET is used only by the dev and preview proxies; it is never bundled (no VITE_ prefix).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const demo = env.VITE_DEMO_PREVIEW === 'true';
  const proxy = { '/api': { target: env.API_TARGET || 'http://localhost:4000', changeOrigin: false } };
  return {
    plugins: [react(), tailwindcss()],
    // College demonstration preview (CLAUDE_MASTER_PROMPT §5): on only with VITE_DEMO_PREVIEW=true. Otherwise
    // src/demo/entry is replaced by an empty stub, so no /demo route, fixture or text reaches the bundle
    // (`npm run check` verifies it with scripts/verify-no-demo.mjs).
    resolve: demo ? {} : { alias: [{ find: /^(.*)\/demo\/entry$/, replacement: '$1/demo/entry.off' }] },
    server: { port: 5273, strictPort: true, proxy },
    preview: { port: 4273, strictPort: true, proxy },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
    },
  };
});
