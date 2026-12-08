// Small pieces shared by several pages.
import { CONTACT } from '../config/site'
import { PROJECTS, type Lang, type Project } from '../data/projects'
import { SCREEN_FILES, type Still } from '../data/media'
import { s, t } from '../i18n'
import { html, raw, hasPublic, type Html } from './html'

export const statusTag = (p: Project, l: Lang) => html`<span class="status status--${p.status}">${t(p.statusText, l)}</span>`

/** The tools Ramses uses, drawn as glyphs in a cartouche: hieroglyphs for an agent. */
const GLYPHS: { key: string; label: { en: string; fr: string }; svg: string }[] = [
  { key: 'sun', label: { en: 'Morning plan', fr: 'Plan du matin' }, svg: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/>' },
  { key: 'tasks', label: { en: 'Tasks', fr: 'Tâches' }, svg: '<rect x="4.5" y="4.5" width="15" height="15" rx="2"/><path d="M8.2 12.4l2.7 2.7 4.9-5.8"/>' },
  { key: 'training', label: { en: 'Training', fr: 'Sport' }, svg: '<path d="M3 12h18M6.2 8.2v7.6M9 6.5v11M15 6.5v11M17.8 8.2v7.6"/>' },
  { key: 'bell', label: { en: 'Reminders', fr: 'Rappels' }, svg: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.6 1.8H4.9z"/><path d="M10.2 20.2a1.9 1.9 0 0 0 3.6 0"/>' },
  { key: 'eye', label: { en: 'Memory', fr: 'Mémoire' }, svg: '<path d="M3 10.5c3.6-4.4 14.4-4.4 18 0-3.6 3.9-14.4 3.9-18 0z"/><circle cx="12" cy="10.3" r="2.1" fill="currentColor" stroke="none"/><path d="M10 13.6 8.4 19.5M13.6 13.4c1.3 1.6 2.2 4.4 4.6 4.1 1.6-.2 1.7-2.1.5-2.3"/>' },
  { key: 'review', label: { en: 'Weekly review', fr: 'Bilan de la semaine' }, svg: '<path d="M6 4.5h12v15H6z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>' },
]

export function cartouche(l: Lang, size: 'sm' | 'lg' = 'sm'): Html {
  return html`<figure class="cartouche cartouche--${size}">
  <figcaption class="sr-only">${s('glyphsLabel', l)}</figcaption>
  <ul class="cartouche__row">
    ${GLYPHS.map((g) => html`<li class="glyph" data-glyph="${g.key}">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${raw(g.svg)}</svg>
      <span>${g.label[l]}</span>
    </li>`)}
  </ul>
</figure>`
}

/** A video that plays only while on screen. Sources: <base>.webm and <base>.mp4, poster <base-poster>. */
export function loop(base: string, poster: string, alt: string, cls = ''): Html {
  if (!hasPublic(`${base}.mp4`)) return html``
  return html`<div class="loop ${cls}" data-loop="${base}"${hasPublic(`${base}.webm`) ? raw(' data-webm') : ''}>
  ${hasPublic(poster) ? html`<img class="loop__poster" src="${poster}" alt="${alt}" loading="lazy" decoding="async">` : html`<span class="sr-only">${alt}</span>`}
</div>`
}

/** A long address that may only wrap after an @ or a slash, never mid-word. */
const breakable = (v: string) => html`${v.split(/(?<=[@/])/).map((part, i) => html`${i ? html`<wbr>` : ''}${part}`)}`

/** Email, LinkedIn and phone, plus the CV on the career version (no cvHref on the business version). */
export function contactLinks(l: Lang, cvHref?: string): Html {
  const item = (label: string, value: string, href: string, cls: string) =>
    value
      ? html`<li><a class="contact__link ${cls}" href="${href}"><span class="contact__label">${label}</span><span class="contact__value">${breakable(value)}</span></a></li>`
      : html`<li><span class="contact__link contact__link--todo ${cls}"><span class="contact__label">${label}</span><span class="contact__value">${s('toAdd', l)}</span></span></li>`
  return html`<ul class="contact__list">
  ${item(s('email', l), CONTACT.email, `mailto:${CONTACT.email}`, 'is-email')}
  ${item(s('linkedin', l), CONTACT.linkedin.replace(/^https?:\/\/(www\.)?/, ''), CONTACT.linkedin, 'is-linkedin')}
  ${item(s('github', l), CONTACT.github.replace(/^https?:\/\//, ''), CONTACT.github, 'is-github')}
  ${item(s('phone', l), CONTACT.phone, `tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`, 'is-phone')}
  ${cvHref ? html`<li><a class="contact__link" href="${cvHref}"><span class="contact__label">${s('cv', l)}</span><span class="contact__value">${l === 'en' ? 'Open my CV' : 'Ouvrir mon CV'}</span></a></li>` : ''}
</ul>`
}

/** The first of these public files that exists. */
export const firstPublic = (list: string[]) => list.find(hasPublic)

/** Which screen recordings exist, for the 3D screens: "slug/file" separated by spaces (no requests for missing files). */
export const screenFiles = () =>
  PROJECTS.flatMap((p) => SCREEN_FILES.filter((f) => hasPublic(`/media/${p.slug}/${f}`)).map((f) => `${p.slug}/${f}`)).join(' ')

/** srcset for a still: the small copy (made by scripts/media-variants.mjs) and the full one, when they exist. */
export function srcset(src: string, ext: 'webp' | 'avif' = 'webp') {
  const phone = /-phone\.webp$/.test(src)
  const [small, full] = phone ? [390, 780] : [720, 1440]
  const base = src.replace(/\.webp$/, '')
  const list = [[`${base}-${small}.${ext}`, small], [`${base}.${ext}`, full]].filter(([f]) => hasPublic(f as string))
  return list.map(([f, w]) => `${f} ${w}w`).join(', ')
}

/** A still with its AVIF twin and a small copy for phones, when they exist. */
export function still(dir: string, st: Still, l: Lang, cls = '', lead = false): Html {
  const src = `${dir}/${st.file}`
  const [w, h] = st.phone ? [780, 1688] : [1440, 900]
  // lead: the first still of a gallery, which spans two columns.
  const sizes = st.phone ? '(max-width: 899px) 46vw, 26vw' : lead ? '(max-width: 899px) 92vw, 62vw' : '(max-width: 899px) 46vw, 30vw'
  const avif = srcset(src, 'avif')
  return html`<picture class="${cls}">
    ${avif ? html`<source srcset="${avif}" sizes="${sizes}" type="image/avif">` : ''}
    <img src="${src}" srcset="${srcset(src)}" sizes="${sizes}" alt="${t(st.alt, l)}" width="${w}" height="${h}" loading="lazy" decoding="async">
  </picture>`
}

/** What the Ramses render shows (it's my own 3D, not a screenshot). */
export const bustAlt = (l: Lang) => l === 'en'
  ? 'Ramses: points stream in from a swirling disc and form a clay bust of a pharaoh in a striped headcloth. Its eyes light up and a ring of connected nodes spins into place behind it, like a network thinking.'
  : 'Ramses : des points arrivent d’un disque qui tourne et forment un buste de pharaon en argile, coiffé d’un némès rayé. Ses yeux s’allument et un anneau de nœuds connectés se met en place derrière lui, comme un réseau qui réfléchit.'
