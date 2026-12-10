import { defineConfig } from 'vite';

/**
 * GitHub Pages user site: https://alizunaira606-create.github.io/
 * The repository is a *user* site served from the domain root, so the base is "/".
 * All runtime asset URLs go through import.meta.env.BASE_URL so the bundle keeps
 * working if the site is ever served from a project sub-path
 * (`BASE_PATH=/repo/ npm run build`). GitHub Pages itself decides which of the
 * two it uses, so both builds have to be correct.
 */
const base = process.env.BASE_PATH?.replace(/\/*$/, '/') || '/';

export default defineConfig({
  base,
  build: {
    target: 'es2020',
    // The chatbot's styles live with its lazily imported module rather than on
    // the critical path, so CSS is split per async chunk.
    cssCodeSplit: true,
    assetsInlineLimit: 0,
    sourcemap: false,
    rollupOptions: {
      output: {
        // three.js is large and version-stable: give it its own long-lived chunk
        // so app updates don't invalidate it in the browser cache.
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false,
    // Sandbox previews arrive through a proxied host; allow it (and any
    // e2b.app preview domain) so the in-editor preview works.
    allowedHosts: ['.e2b.app', 'localhost', '127.0.0.1'],
    cors: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: ['.e2b.app', 'localhost', '127.0.0.1'],
    cors: true,
  },
});
