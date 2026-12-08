import { defineConfig, type Plugin } from 'vite'
import { mkdirSync, writeFileSync, rmSync, cpSync, existsSync, readFileSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { routes } from './src/pages'
import { MODE, SITE_URL, CAREER } from './src/config/site'

// The real site. Every page is rendered to plain HTML from src/templates at build time, so it shows before any
// JavaScript runs. In dev, the same templates render on each request.
const ROOT = import.meta.dirname
const GEN = resolve(ROOT, '.gen')
// npm run build:business writes to dist-business/, so both versions can sit side by side. On Netlify, each site builds
// into dist/ with its own SITE_AUDIENCE (LAUNCH-CHECKLIST.md).
const OUT = resolve(ROOT, process.env.SITE_OUT || 'dist')
// Files in public/ that only belong to the career version.
const CAREER_ONLY = ['seif-bahgat-cv.pdf', 'seif-bahgat-cv-fr.pdf', 'og.jpg']

function pages(): Plugin {
  return {
    name: 'seif-pages',
    config(_, env) {
      if (env.command !== 'build') return
      rmSync(GEN, { recursive: true, force: true })
      const input: Record<string, string> = {}
      for (const r of routes) {
        const file = join(GEN, r.file)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, r.render())
        input[r.file.replace(/\/?index\.html$|\.html$/, '').replace(/\W+/g, '-') || 'home'] = file
      }
      return { build: { rollupOptions: { input } } }
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '/').split('?')[0]
        if (req.method !== 'GET' || url.startsWith('/@') || url.startsWith('/src/') || url.startsWith('/node_modules/')) return next()
        if (/\.[a-z0-9]+$/i.test(url) && !url.endsWith('.html')) return next()
        try {
          const mod = await server.ssrLoadModule('/src/pages.ts')
          const route = mod.findRoute(url)
          const html = await server.transformIndexHtml(url, route ? route.render() : mod.notFoundRoute.render())
          res.statusCode = route ? 200 : 404
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch (e) {
          server.ssrFixStacktrace(e as Error)
          next(e)
        }
      })
    },
    closeBundle() {
      // Vite writes the pages under dist/.gen/; move them to the root of dist.
      const built = join(OUT, '.gen')
      if (!existsSync(built)) return
      cpSync(built, OUT, { recursive: true })
      rmSync(built, { recursive: true, force: true })
      rmSync(GEN, { recursive: true, force: true })
      // Business version: no CV, so the CV PDFs (and the career preview image) are not shipped.
      if (!CAREER) for (const f of CAREER_ONLY) rmSync(join(OUT, f), { force: true })
      // Launched (SITE_MODE=launched): open to search engines, with a sitemap. Hidden (default): public/ stays as is.
      if (MODE === 'launched') {
        writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
        const urls = routes.filter((r) => r.path !== '/404.html').map((r) => `  <url><loc>${SITE_URL}${r.path}</loc></url>`).join('\n')
        writeFileSync(join(OUT, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
        const headers = join(OUT, '_headers')
        if (existsSync(headers)) writeFileSync(headers, readFileSync(headers, 'utf8').replace(/^.*(X-Robots-Tag|# Hidden for now).*\r?\n/gm, ''))
      }
    },
  }
}

export default defineConfig({
  plugins: [pages()],
  appType: 'mpa',
  server: { port: CAREER ? 5200 : 5210, strictPort: true },
  preview: { port: CAREER ? 5201 : 5211, strictPort: true },
  build: { outDir: OUT, emptyOutDir: true, assetsInlineLimit: 2048, target: 'es2022' },
})
