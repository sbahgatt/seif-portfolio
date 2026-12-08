import { defineConfig } from 'vite'
import { resolve } from 'node:path'

// The Ramses render lab (directions/ramses): renders the bust frame by frame for its video and the link-preview
// images (scripts/render-ramses.mjs, scripts/make-icons.mjs). Run it with npm run directions.
const page = (p: string) => resolve(import.meta.dirname, 'directions', p)

export default defineConfig({
  root: 'directions',
  publicDir: false,
  server: { port: 5190, strictPort: true },
  preview: { port: 5191, strictPort: true },
  build: {
    outDir: '../dist-directions',
    emptyOutDir: true,
    rollupOptions: {
      input: { ramses: page('ramses/index.html') },
    },
  },
})
