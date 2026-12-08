import { MODE, SITE_URL, PERSON, CAREER } from '../config/site'
import type { Lang } from '../data/projects'
import { paths, s } from '../i18n'
import { html, raw, type Html } from './html'

export type PageOpts = {
  lang: Lang
  path: string
  altPath: string
  title: string
  description: string
  entry: 'home' | 'case' | 'cv' | 'notfound'
  body: Html
  bodyClass?: string
  jsonLd?: object
  nav?: boolean
}

export function page(o: PageOpts): string {
  const other: Lang = o.lang === 'en' ? 'fr' : 'en'
  const url = SITE_URL + o.path
  const en = o.lang === 'en' ? o.path : o.altPath
  const fr = o.lang === 'fr' ? o.path : o.altPath
  const home = paths.home(o.lang)
  const doc = html`<!doctype html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${o.title}</title>
<meta name="description" content="${o.description}">
${MODE === 'hidden' ? raw('<meta name="robots" content="noindex, nofollow">\n') : ''}<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${SITE_URL + en}">
<link rel="alternate" hreflang="fr" href="${SITE_URL + fr}">
<link rel="alternate" hreflang="x-default" href="${SITE_URL + en}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${PERSON.name}">
<meta property="og:title" content="${o.title}">
<meta property="og:description" content="${o.description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}/${CAREER ? 'og.jpg' : 'og-business.jpg'}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${PERSON.name}: websites, apps and AI agents">
<meta property="og:locale" content="${o.lang === 'en' ? 'en_GB' : 'fr_FR'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2B2D32">
<meta name="color-scheme" content="dark">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>document.documentElement.classList.add('js')</script>
${o.jsonLd ? raw(`<script type="application/ld+json">${JSON.stringify(o.jsonLd).replace(/</g, '\\u003c')}</script>`) : ''}
<script type="module" src="/src/client/${o.entry}.ts"></script>
</head>
<body class="${o.bodyClass ?? ''}">
<a class="skip" href="#main">${s('skip', o.lang)}</a>
${o.nav === false ? '' : html`<header class="nav">
  <a class="nav__name" href="${home}">${PERSON.name}</a>
  <nav class="nav__links" aria-label="${s('navLabel', o.lang)}">
    <a href="${home}#work">${s('work', o.lang)}</a>
    <a href="${home}#about">${s(CAREER ? 'about' : 'services', o.lang)}</a>
    ${CAREER ? html`<a href="${paths.cv(o.lang)}">${s('cv', o.lang)}</a>` : ''}
    <a href="${home}#contact">${s('contact', o.lang)}</a>
  </nav>
  <a class="nav__lang" href="${o.altPath}" hreflang="${other}" lang="${other}" aria-label="${s('langSwitchLabel', o.lang)}">${s('langSwitch', o.lang)}</a>
</header>`}
${o.body}
<footer class="foot">
  <p>${s('footer', o.lang)}</p>
  <p>© 2026 ${PERSON.name}</p>
</footer>
</body>
</html>
`
  return doc.__html
}
