import { PERSON, SITE_URL, CAREER, CONTACT } from '../config/site'
import { PROJECTS, type Lang } from '../data/projects'
import { ROLE, OPEN_TO, LOOKING_FOR, EXPERIENCE, LANGUAGES } from '../data/cv'
import { BASED, START, SERVICES, WHO, startHref } from '../data/audience'
import { media } from '../data/media'
import { paths, s, t } from '../i18n'
import { html } from './html'
import { page } from './layout'
import { bustAlt, cartouche, contactLinks, loop, screenFiles, statusTag } from './parts'

const HOW = [
  {
    name: 'brief',
    text: {
      en: 'I start from the business: what it sells, who buys, what the site or app has to achieve, and how we’ll know it works.',
      fr: 'Je pars du business : ce qu’il vend, qui achète, ce que le site ou l’appli doit accomplir, et comment on saura que ça marche.',
    },
  },
  {
    name: 'design',
    text: {
      en: 'One idea from the brand’s own world, then the layout, type and motion around it. Never a template.',
      fr: 'Une idée tirée de l’univers de la marque, puis la mise en page, la typo et le mouvement autour. Jamais un template.',
    },
  },
  {
    name: 'build',
    text: {
      en: 'Code, 3D and content, built in small steps and checked as I go.',
      fr: 'Le code, la 3D et le contenu, construits par petites étapes et vérifiés au fur et à mesure.',
    },
  },
  {
    name: 'ship',
    text: {
      en: 'Measured before it goes live: speed, accessibility, phones to ultrawide screens, keyboard and reduced motion.',
      fr: 'Mesuré avant la mise en ligne : vitesse, accessibilité, du téléphone à l’écran ultra-large, clavier et animations réduites.',
    },
  },
] as const

const STEP_NAME = { brief: 'brief', design: 'design', build: 'build', ship: 'ship' } as const
const STEP_WHAT = { brief: 'briefWhat', design: 'designWhat', build: 'buildWhat', ship: 'shipWhat' } as const

export function home(l: Lang): string {
  const other: Lang = l === 'en' ? 'fr' : 'en'
  const body = html`
<canvas class="viewport" aria-hidden="true" data-screens="${screenFiles()}"></canvas>
<div class="tags" aria-hidden="true">
  <span class="tag tag--dim" data-tag="laptop">1440 × 900</span>
  <span class="tag tag--dim" data-tag="phone">390 × 844</span>
  <span class="tag tag--cap" data-tag="caption"><strong></strong><span></span></span>
  <span class="tag tag--place" data-tag="cairo">Cairo</span>
  <span class="tag tag--place" data-tag="lyon">Lyon</span>
  ${CAREER ? html`<span class="tag tag--place tag--next" data-tag="paris">Paris</span>` : ''}
  <span class="tag tag--brief" data-tag="brief">${CAREER ? (l === 'en' ? 'Next step' : 'La suite') : l === 'en' ? 'Your project' : 'Votre projet'}</span>
</div>

<main id="main">
  <section class="hero" id="top" data-act="hero" aria-labelledby="hero-title">
    <div class="hero__copy">
      <h1 id="hero-title" class="name"><span>${PERSON.first}</span> <span>${PERSON.last}</span></h1>
      <p class="lede">${t(ROLE, l)}</p>
      <div class="actions">
        <a class="btn btn--solid" href="#work">${s('seeWork', l)}</a>
        ${CAREER
          ? html`<a class="btn" href="${paths.cv(l)}">${l === 'en' ? 'Open my CV' : 'Ouvrir mon CV'}</a>`
          : html`<a class="btn" href="#contact">${t(START, l)}</a>`}
      </div>
      <p class="open">${t(CAREER ? OPEN_TO : BASED, l)}</p>
    </div>
    <ol class="steps" aria-label="${s('steps', l)}">
      ${HOW.map((h) => html`<li><button type="button"><span class="steps__name">${s(STEP_NAME[h.name], l)}</span><span class="steps__what">${s(STEP_WHAT[h.name], l)}</span></button></li>`)}
    </ol>
  </section>

  <section class="work" id="work" data-act="work" aria-labelledby="work-title">
    <div class="work__head">
      <h2 id="work-title" class="h2 seam-in">${s('workTitle', l)}</h2>
      <p class="intro">${s('workIntro', l)}</p>
    </div>
    <ul class="list">
      ${PROJECTS.map((p) => {
        const m = media(p.slug)
        return html`<li class="project" data-project="${p.slug}">
        <a class="project__link" href="${paths.project(l, p.slug)}">
          <h3 class="project__name" style="view-transition-name: name-${p.slug}">${p.name}</h3>
          <p class="project__what">${t(p.line, l)}</p>
          <p class="project__meta">${statusTag(p, l)}<span>${t(p.kind, l)}</span><span class="project__open">${s('openCase', l)}</span></p>
        </a>
        ${p.slug === 'ramses' ? cartouche(l) : ''}
        ${p.slug === 'ramses'
          ? loop(m.loopBust, m.posterBust, bustAlt(l), 'loop--bust project__media')
          : loop(m.loopPhone, m.posterPhone, `${p.name}: ${t(p.kind, l)}`, 'loop--phone project__media')}
      </li>`
      })}
    </ul>
  </section>

  <section class="how" id="how" data-act="how" aria-labelledby="how-title">
    <div class="section__window" aria-hidden="true"></div>
    <div class="how__copy">
      <h2 id="how-title" class="h2 seam-in">${l === 'en' ? 'From brief to launch' : 'Du brief à la mise en ligne'}</h2>
      <p class="intro">${l === 'en'
        ? 'I take each project from the brief to a finished, tested product, and the design calls and the final word stay mine.'
        : 'Je mène chaque projet du brief à un produit fini et testé, et les choix de design comme le dernier mot me reviennent.'}</p>
      <ol class="how__steps">
        ${HOW.map((h, i) => html`<li class="how__step" data-step="${i}">
          <h3>${s(STEP_NAME[h.name], l)}</h3>
          <p>${t(h.text, l)}</p>
        </li>`)}
      </ol>
    </div>
  </section>

  ${CAREER ? aboutCareer(l) : aboutBusiness(l)}

  <section class="contact" id="contact" data-act="contact" aria-labelledby="contact-title">
    <div class="section__window" aria-hidden="true"></div>
    <div class="contact__copy">
      ${CAREER
        ? html`<h2 id="contact-title" class="h2 h2--big seam-in">${l === 'en' ? 'Let’s talk about 2027.' : 'Parlons de 2027.'}</h2>
      <p class="intro">${l === 'en'
        ? 'Recruiters, admissions teams and companies hiring in alternance: email or call me. My CV is one click away.'
        : 'Recruteurs, écoles et entreprises qui recrutent en alternance : écrivez-moi ou appelez-moi. Mon CV est à un clic.'}</p>
      ${contactLinks(l, paths.cv(l))}`
        : html`<h2 id="contact-title" class="h2 h2--big seam-in">${l === 'en' ? 'Your brief goes here.' : 'Votre brief ici.'}</h2>
      <p class="intro">${l === 'en'
        ? 'Tell me what it has to do. “Start a project” opens an email with six short questions: answer what you can.'
        : 'Dites-moi ce qu’il doit faire. « Démarrer un projet » ouvre un e-mail avec six questions courtes : répondez à ce que vous pouvez.'}</p>
      <div class="actions contact__start"><a class="btn btn--solid" href="${startHref(l)}">${t(START, l)}</a></div>
      ${contactLinks(l)}`}
    </div>
  </section>
</main>`

  return page({
    lang: l,
    path: paths.home(l),
    altPath: paths.home(other),
    title: CAREER
      ? l === 'en' ? 'Seif Bahgat: websites, apps and AI agents' : 'Seif Bahgat : sites, applis et agents IA'
      : l === 'en' ? 'Seif Bahgat: websites, apps and AI agents for brands' : 'Seif Bahgat : sites, applis et agents IA pour les marques',
    description: t(ROLE, l) + ' ' + t(CAREER ? OPEN_TO : BASED, l),
    entry: 'home',
    bodyClass: 'is-home',
    body,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: PERSON.name,
      url: SITE_URL + '/',
      jobTitle: l === 'en' ? 'Web, app and AI agent developer' : 'Développeur web, applis et agents IA',
      homeLocation: { '@type': 'Place', name: 'Lyon, France' },
      ...(CAREER ? { alumniOf: { '@type': 'CollegeOrUniversity', name: 'Université Lumière Lyon 2' } } : {}),
      knowsLanguage: ['ar', 'en', 'fr', 'es'],
      sameAs: [CONTACT.linkedin, CONTACT.github],
    },
  })
}

/** Career version: the journey, the degree, the experience, what Seif is looking for, and the CV. */
function aboutCareer(l: Lang) {
  return html`<section class="about" id="about" data-act="about" aria-labelledby="about-title">
    <div class="section__window" aria-hidden="true"></div>
    <div class="about__copy">
      <h2 id="about-title" class="h2 seam-in">${l === 'en' ? 'From Cairo to Lyon. Next stop, Paris.' : 'Du Caire à Lyon. Prochain arrêt, Paris.'}</h2>
      <p class="intro">${l === 'en'
        ? 'I grew up in Cairo, Egypt, and I’ve lived in Lyon since 2024. I’m in the final year of a dual degree at Université Lumière Lyon 2, with a Computer Science major and an Information & Communication minor, graduating in July 2027.'
        : 'J’ai grandi au Caire, en Égypte, et je vis à Lyon depuis 2024. Je suis en dernière année d’un double diplôme à l’Université Lumière Lyon 2, majeure informatique et mineure information et communication, diplôme en juillet 2027.'}</p>
      <p>${l === 'en'
        ? 'I work where technology meets business. Before building RVRS’s website, I worked on its marketing: campaigns, events and filming ads.'
        : 'Je travaille là où la technologie rencontre le business. Avant de construire le site de RVRS, j’ai travaillé sur son marketing : campagnes, événements et tournages de publicités.'}</p>
      <ul class="xp">
        ${EXPERIENCE.map((x) => html`<li><span class="xp__org">${x.org}</span><span class="xp__role">${t(x.role, l)}</span><span class="xp__when">${t(x.when, l)}, ${t(x.where, l)}</span></li>`)}
      </ul>
      <p class="about__langs">${languages(l)}</p>
      <h3 class="looking__title">${l === 'en' ? 'What I’m looking for' : 'Ce que je cherche'}</h3>
      <ul class="looking">
        ${LOOKING_FOR.map((x) => html`<li><span class="looking__what">${t(x.what, l)}</span><span class="looking__when">${t(x.when, l)}</span><span class="looking__note">${t(x.note, l)}</span></li>`)}
      </ul>
      <a class="btn" href="${paths.cv(l)}">${l === 'en' ? 'Open my CV' : 'Ouvrir mon CV'}</a>
    </div>
  </section>`
}

/** Business version: what Seif builds, each with the projects that show it, and two lines about him. No studies. */
function aboutBusiness(l: Lang) {
  const name = (slug: string) => PROJECTS.find((p) => p.slug === slug)!.name
  return html`<section class="about" id="about" data-act="about" aria-labelledby="about-title">
    <div class="section__window" aria-hidden="true"></div>
    <div class="about__copy">
      <h2 id="about-title" class="h2 seam-in">${l === 'en' ? 'What I can build for you' : 'Ce que je peux construire pour vous'}</h2>
      <ul class="services">
        ${SERVICES.map((x) => html`<li class="service">
          <h3 class="service__name">${t(x.name, l)}</h3>
          <p>${t(x.text, l)}</p>
          <p class="service__proof">${l === 'en' ? 'See ' : 'Voir '}${x.proof.map((p, i) => html`${i ? (i === x.proof.length - 1 ? (l === 'en' ? ' and ' : ' et ') : ', ') : ''}<a href="${paths.project(l, p.slug)}">${name(p.slug)}</a>${p.note ? ` (${t(p.note, l)})` : ''}`)}</p>
        </li>`)}
      </ul>
      <p class="about__who">${t(WHO, l)}</p>
      <p class="about__langs">${languages(l)}</p>
    </div>
  </section>`
}

const languages = (l: Lang) =>
  (l === 'en' ? 'I speak ' : 'Je parle ') +
  LANGUAGES.map((x) => (l === 'fr' ? t(x.name, l).toLowerCase() : t(x.name, l)) + (x.inline ? ` (${t(x.level, l)})` : '')).join(', ').replace(/, ([^,]*)$/, l === 'en' ? ' and $1' : ' et $1') +
  '.'
