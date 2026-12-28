import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build works on Vercel and from any sub-path.
// INLINE_ASSETS=1 inlines images into the bundle (used for the single-page preview build).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    assetsInlineLimit: process.env.INLINE_ASSETS ? 10_000_000 : 4096,
    // Drop Vite's inline module-preload polyfill so no un-hashed inline script
    // ships; modern browsers preload modules natively, and our CSP stays strict.
    modulePreload: { polyfill: false },
  },
});
