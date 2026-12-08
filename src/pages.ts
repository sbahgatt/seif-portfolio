// Every page of the site, rendered by the templates. Used by vite.config.ts in dev and at build time.
import { CAREER } from './config/site'
import { PROJECTS } from './data/projects'
import { paths } from './i18n'
import { home } from './templates/home'
import { caseStudy } from './templates/case'
import { cv } from './templates/cv'
import { notFound } from './templates/notfound'

export type Route = { path: string; file: string; render: () => string }

const fileFor = (path: string) => (path.endsWith('/') ? path.slice(1) + 'index.html' : path.slice(1))

const list: Omit<Route, 'file'>[] = [
  { path: paths.home('en'), render: () => home('en') },
  { path: paths.home('fr'), render: () => home('fr') },
  ...PROJECTS.flatMap((p) => [
    { path: paths.project('en', p.slug), render: () => caseStudy(p, 'en') },
    { path: paths.project('fr', p.slug), render: () => caseStudy(p, 'fr') },
  ]),
  // The CV only exists on the career version.
  ...(CAREER ? [{ path: paths.cv('en'), render: () => cv('en') }, { path: paths.cv('fr'), render: () => cv('fr') }] : []),
  { path: '/404.html', render: () => notFound() },
]

export const routes: Route[] = list.map((r) => ({ ...r, file: fileFor(r.path) }))
export const notFoundRoute = routes[routes.length - 1]

export function findRoute(url: string): Route | undefined {
  const u = url.endsWith('/') || url.endsWith('.html') ? url : url + '/'
  return routes.find((r) => r.path === u || (u === r.path.replace(/index\.html$/, '')))
}
