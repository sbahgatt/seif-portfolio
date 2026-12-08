import { CONTACT, PERSON } from '../config/site'
import { projectBySlug, type Lang, type T } from '../data/projects'
import { ROLE, TITLE, PROFILE, OPEN_TO, EXPERIENCE, CV_PROJECTS, EDUCATION, LANGUAGES, SKILLS, ACTIVITIES } from '../data/cv'
import { paths, s, t } from '../i18n'
import { html, hasPublic } from './html'
import { page } from './layout'

export const CV_PDF = { en: '/seif-bahgat-cv.pdf', fr: '/seif-bahgat-cv-fr.pdf' }

export function cv(l: Lang): string {
  const other: Lang = l === 'en' ? 'fr' : 'en'
  const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '')
  const contact = (label: string, value: string, href: string) =>
    value ? html`<li><a href="${href}">${value}</a></li>` : html`<li class="todo">${label}${l === 'fr' ? ' : ' : ': '}${s('toAdd', l)}</li>`
  const points = (list: T[]) => (list.length ? html`<ul class="sheet__points">${list.map((x) => html`<li>${t(x, l)}</li>`)}</ul>` : '')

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
      <p class="sheet__title">${t(TITLE, l)}</p>
      <p class="sheet__role">${t(PROFILE, l)}</p>
      <ul class="sheet__contact">
        ${contact(s('email', l), CONTACT.email, `mailto:${CONTACT.email}`)}
        ${contact(s('phone', l), CONTACT.phone, `tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`)}
        ${contact(s('linkedin', l), bare(CONTACT.linkedin), CONTACT.linkedin)}
        ${contact(s('github', l), bare(CONTACT.github), CONTACT.github)}
        <li>Lyon, France</li>
      </ul>
    </header>

    <div class="sheet__grid">
      <div class="sheet__main">
        <section class="sheet__block">
          <h2>${s('experience', l)}</h2>
          <ul class="sheet__list">
            ${EXPERIENCE.map((x) => html`<li>
              <p class="sheet__line"><strong>${x.org}</strong><span class="sheet__when">${t(x.when, l)}</span></p>
              <p class="sheet__sub">${t(x.role, l)}, ${t(x.where, l)}</p>
              ${points(x.points)}
            </li>`)}
          </ul>
        </section>

        <section class="sheet__block">
          <h2>${s('projects', l)}</h2>
          <ul class="sheet__list">
            ${CV_PROJECTS.map(({ slug, points: list }) => {
              const p = projectBySlug(slug)!
              return html`<li>
              <p class="sheet__line"><strong>${p.name}</strong><span class="sheet__when">${t(p.statusText, l)}</span></p>
              <p class="sheet__sub">${t(p.kind, l)}${list.length ? html`<span class="sheet__stack">${p.stack.join(', ')}</span>` : ''}</p>
              ${list.length ? points(list) : html`<p class="sheet__what">${t(p.line, l)}</p>`}
            </li>`
            })}
          </ul>
        </section>

        <section class="sheet__block">
          <h2>${s('activities', l)}</h2>
          ${ACTIVITIES.map((x) => html`<p class="sheet__what">${t(x, l)}</p>`)}
        </section>
      </div>

      <aside class="sheet__side">
        <section class="sheet__block sheet__looking" aria-label="${s('lookingFor', l)}">
          <p>${t(OPEN_TO, l)}</p>
        </section>

        <section class="sheet__block">
          <h2>${s('education', l)}</h2>
          <ul class="sheet__list">
            ${EDUCATION.map((e) => html`<li>
              <p class="sheet__line"><strong>${e.school}</strong></p>
              <p class="sheet__what">${t(e.what, l)}. ${t(e.when, l)}.</p>
              ${e.coursework ? html`<p class="sheet__what sheet__course"><span>${s('coursework', l)}</span>${t(e.coursework, l)}.</p>` : ''}
            </li>`)}
          </ul>
        </section>

        <section class="sheet__block">
          <h2>${s('skills', l)}</h2>
          <dl class="sheet__skills">
            ${SKILLS.map((g) => html`<div><dt>${t(g.group, l)}</dt><dd>${g.items.map((x) => (typeof x === 'string' ? x : t(x, l))).join(', ')}</dd></div>`)}
          </dl>
        </section>

        <section class="sheet__block">
          <h2>${s('languages', l)}</h2>
          <ul class="sheet__langs">
            ${LANGUAGES.map((x) => html`<li><strong>${t(x.name, l)}</strong><span>${t(x.level, l)}</span></li>`)}
          </ul>
        </section>
      </aside>
    </div>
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
