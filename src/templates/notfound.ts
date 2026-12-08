import { html } from './html'
import { page } from './layout'

// One 404 for both languages: Netlify serves /404.html for every missing page.
export function notFound(): string {
  const body = html`
<canvas class="viewport" aria-hidden="true"></canvas>
<main id="main" class="lost">
  <div class="lost__copy">
    <p class="lost__code" aria-hidden="true">404</p>
    <h1 class="h2">This page was never built.</h1>
    <p class="intro" lang="fr">Cette page n’a jamais été construite.</p>
    <div class="actions">
      <a class="btn btn--solid" href="/">Back to the portfolio</a>
      <a class="btn" href="/fr/" lang="fr">Retour au portfolio</a>
    </div>
  </div>
</main>`
  return page({
    lang: 'en',
    path: '/404.html',
    altPath: '/fr/',
    title: 'Page not found: Seif Bahgat',
    description: 'This page was never built.',
    entry: 'notfound',
    bodyClass: 'is-lost',
    body,
  })
}
