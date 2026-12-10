import { defineConfig } from 'vite';

/**
 * GitHub Pages user site: https://zunairaalifsd.github.io/
 * The repository is a *user* site served from the domain root, so the base is "/".
 * All runtime asset URLs go through import.meta.env.BASE_URL so the bundle would
 * keep working if the site were ever moved to a project sub-path.
 */
export default defineConfig({
  base: '/',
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
