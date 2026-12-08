import { CONTACT, PERSON, SITE_URL } from '../config/site'
import { PROJECTS, type Lang } from '../data/projects'
import { ROLE, OPEN_TO, EXPERIENCE, EDUCATION, LANGUAGES, TOOLS } from '../data/cv'
import { paths, s, t } from '../i18n'
import { html, hasPublic } from './html'
import { page } from './layout'

export const CV_PDF = { en: '/seif-bahgat-cv.pdf', fr: '/seif-bahgat-cv-fr.pdf' }

export function cv(l: Lang): string {
  const other: Lang = l === 'en' ? 'fr' : 'en'
  const site = SITE_URL.replace(/^https?:\/\//, '')
  const contact = (label: string, value: string, href: string) =>
    value ? html`<li><a href="${href}">${value}</a></li>` : html`<li class="todo">${label}${l === 'fr' ? ' : ' : ': '}${s('toAdd', l)}</li>`
  const body = html`
<main id="main" class="cv">
  <div class="cv__tools no-print">
    <a class="back" href="${paths.home(l)}">${l === 'en' ? 'Back to the portfolio' : 'Retour au portfolio'}</a>
    <div class="cv__actions">
      <button class="btn" type="button" data-print>${s('printCv', l)}</button>
      ${hasPublic(CV_PDF[l]) ? html`<a class="btn btn--solid" href="${CV_PDF[l]}" download>${s('downloadCv', l)}</a>` : ''}
    </div>
  </div>

  <article class="sheet">
    <header class="sheet__head">
      <h1 class="sheet__name">${PERSON.name}</h1>
      <p class="sheet__role">${t(ROLE, l)}</p>
      <ul class="sheet__contact">
        ${contact(s('email', l), CONTACT.email, `mailto:${CONTACT.email}`)}
        ${contact(s('phone', l), CONTACT.phone, `tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`)}
        ${contact(s('linkedin', l), CONTACT.linkedin.replace(/^https?:\/\/(www\.)?/, ''), CONTACT.linkedin)}
        <li><a href="${SITE_URL}${paths.home(l)}">${site}</a></li>
        <li>Lyon, France</li>
      </ul>
    </header>

    <section class="sheet__block sheet__looking">
      <h2>${s('lookingFor', l)}</h2>
      <p>${t(OPEN_TO, l)}</p>
    </section>

    <section class="sheet__block">
      <h2>${s('experience', l)}</h2>
      <ul class="sheet__list">
        ${EXPERIENCE.map((x) => html`<li>
          <p class="sheet__line"><strong>${x.org}</strong><span>${t(x.role, l)}</span><span class="sheet__when">${t(x.when, l)}, ${t(x.where, l)}</span></p>
          ${x.what ? html`<p class="sheet__what">${t(x.what, l)}</p>` : ''}
        </li>`)}
      </ul>
    </section>

    <section class="sheet__block">
      <h2>${s('projects', l)}</h2>
      <ul class="sheet__list">
        ${PROJECTS.map((p) => html`<li>
          <p class="sheet__line"><strong>${p.name}</strong><span>${t(p.kind, l)}</span><span class="sheet__when">${t(p.statusText, l)}</span></p>
          <p class="sheet__what">${t(p.line, l)}</p>
        </li>`)}
      </ul>
    </section>

    <div class="sheet__cols">
      <section class="sheet__block">
        <h2>${s('education', l)}</h2>
        ${EDUCATION.map((e) => html`<p class="sheet__line"><strong>${e.school}</strong></p><p class="sheet__what">${t(e.what, l)}. ${t(e.when, l)}.</p>`)}
      </section>
      <section class="sheet__block">
        <h2>${s('languages', l)}</h2>
        <p class="sheet__what">${LANGUAGES.map((x) => t(x, l)).join(', ')}</p>
      </section>
    </div>

    <section class="sheet__block">
      <h2>${s('tools', l)}</h2>
      <ul class="sheet__tools">
        ${TOOLS.map((g) => html`<li><strong>${t(g.group, l)}</strong>${g.items.map((x) => (typeof x === 'string' ? x : t(x, l))).join(', ')}</li>`)}
      </ul>
    </section>
  </article>
</main>`

  return page({
    lang: l,
    path: paths.cv(l),
    altPath: paths.cv(other),
    title: l === 'en' ? 'CV: Seif Bahgat' : 'CV : Seif Bahgat',
    description: t(ROLE, l) + ' ' + t(OPEN_TO, l),
    entry: 'cv',
    bodyClass: 'is-cv',
    body,
  })
}
