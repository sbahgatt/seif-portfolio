import { PROJECTS, type Lang, type Project } from '../data/projects'
import { media, STILLS } from '../data/media'
import { paths, s, t } from '../i18n'
import { html, hasPublic, type Html } from './html'
import { page } from './layout'
import { bustAlt, cartouche, firstPublic, loop, screenFiles, srcset, statusTag, still } from './parts'

const fmt = (n: number, l: Lang) => n.toLocaleString(l === 'en' ? 'en-GB' : 'fr-FR').replace(/ /g, ' ')

function walkthrough(p: Project, l: Lang): Html {
  const m = media(p.slug)
  if (!hasPublic(`${m.walk}.mp4`)) return html``
  const poster = firstPublic(m.posterWalk)
  // phones get the small poster; case.ts swaps in the full one on wide screens
  const small = poster && hasPublic(poster.replace(/\.webp$/, '-720.webp')) ? poster.replace(/\.webp$/, '-720.webp') : poster
  return html`<figure class="walk">
    <video controls playsinline preload="none" ${poster ? html`poster="${small}" data-poster-full="${poster}"` : ''} aria-label="${s('walkthrough', l)}: ${p.name}">
      ${hasPublic(`${m.walk}.webm`) ? html`<source src="${m.walk}.webm" type="video/webm">` : ''}
      <source src="${m.walk}.mp4" type="video/mp4">
      <track kind="captions" src="/captions/${p.slug}-${l}.vtt" srclang="${l}" label="${l === 'en' ? 'English' : 'Français'}">
    </video>
    <figcaption>${s('walkthrough', l)}. ${l === 'en' ? 'Screen recording, no sound.' : 'Enregistrement d’écran, sans son.'}</figcaption>
  </figure>`
}

function ramsesHow(l: Lang): Html {
  const nodes = l === 'en'
    ? [['Message', 'on Telegram'], ['AI model', 'reads and decides'], ['Tools', '10 of them'], ['Memory', 'SQLite'], ['Reply', 'on Telegram']]
    : [['Message', 'sur Telegram'], ['Modèle IA', 'lit et décide'], ['Outils', '10 au total'], ['Mémoire', 'SQLite'], ['Réponse', 'sur Telegram']]
  // the same example chat as on the 3D phone: a request, a plan, a change, and the agent setting a reminder
  type Line = { who: 'me' | 'bot' | 'chip'; text: string; plan?: [string, string][] }
  const chat: Line[] = l === 'en'
    ? [
        { who: 'me', text: 'Plan my Tuesday around the 14:00 class.' },
        { who: 'bot', text: 'Here’s a plan:', plan: [['09:00', 'Two hours on the app'], ['14:00', 'Class'], ['18:30', 'Training'], ['21:00', 'Revise for Thursday']] },
        { who: 'me', text: 'Move training to 19:30.' },
        { who: 'chip', text: 'Reminder set for 19:00' },
        { who: 'bot', text: 'Done. I’ll remind you at 19:00.' },
      ]
    : [
        { who: 'me', text: 'Organise mon mardi autour du cours de 14 h.' },
        { who: 'bot', text: 'Voici un plan :', plan: [['9 h', 'Deux heures sur l’appli'], ['14 h', 'Cours'], ['18 h 30', 'Sport'], ['21 h', 'Réviser pour jeudi']] },
        { who: 'me', text: 'Décale le sport à 19 h 30.' },
        { who: 'chip', text: 'Rappel prévu à 19 h' },
        { who: 'bot', text: 'C’est fait. Je te le rappelle à 19 h.' },
      ]
  return html`<section class="case__block ramses-how" aria-labelledby="how-title">
    <h2 id="how-title" class="h3 seam-in">${s('howItWorks', l)}</h2>
    <ol class="flow play-in">
      ${nodes.map(([a, b], i) => html`<li class="flow__node${i === 1 ? ' is-hot' : ''}" style="--i:${i}"><strong>${a}</strong><span>${b}</span></li>`)}
    </ol>
    <p class="flow__loop">${l === 'en' ? 'The model can call tools up to 6 times before it answers.' : 'Le modèle peut appeler des outils jusqu’à 6 fois avant de répondre.'}</p>
    <div class="ramses-how__grid">
      <div class="chat play-in" role="group" aria-label="${s('exampleChat', l)}">
        <p class="chat__head"><span class="chat__avatar" aria-hidden="true"></span><span class="chat__who"><strong>Ramses</strong><span>${l === 'en' ? 'AI agent' : 'Agent IA'}</span></span><span class="chat__tag">${s('exampleChat', l)}</span></p>
        <ul class="chat__list">
          ${chat.map((m, i) => m.who === 'chip'
            ? html`<li class="chat__chip" style="--i:${i}">${m.text}</li>`
            : html`<li class="bubble bubble--${m.who}" style="--i:${i}">${m.text}${m.plan ? html`<span class="plan">${m.plan.map(([time, what]) => html`<span class="plan__row"><b>${time}</b>${what}</span>`)}</span>` : ''}</li>`)}
        </ul>
      </div>
      <div class="ramses-how__own">
        <h3 class="h4">${l === 'en' ? 'It also works on its own' : 'Il travaille aussi seul'}</h3>
        ${cartouche(l, 'lg')}
        <ul class="own">
          <li>${l === 'en' ? 'A plan every morning at 08:00.' : 'Un plan chaque matin à 8 h.'}</li>
          <li>${l === 'en' ? 'A review every Sunday at 18:00, then the week’s top three priorities.' : 'Un bilan chaque dimanche à 18 h, puis les trois priorités de la semaine.'}</li>
          <li>${l === 'en' ? 'Reminders, checked every minute.' : 'Des rappels, vérifiés chaque minute.'}</li>
        </ul>
      </div>
    </div>
  </section>`
}

function gallery(p: Project, l: Lang): Html {
  const m = media(p.slug)
  const list = (STILLS[p.slug] ?? []).filter((st) => hasPublic(`${m.dir}/${st.file}`))
  if (!list.length) return html``
  return html`<ul class="shots" aria-label="${l === 'en' ? 'Screens' : 'Écrans'}">
    ${list.map((st, i) => html`<li class="shot${st.phone ? ' shot--phone' : ''}">${still(m.dir, st, l, 'shot__img seam-in', i === 0)}<p class="shot__cap">${t(st.alt, l)}</p></li>`)}
  </ul>`
}

function inAction(p: Project, l: Lang): Html {
  const inner = html`${walkthrough(p, l)}${gallery(p, l)}`
  if (!inner.__html.trim()) return html``
  return html`<section class="case__block case__media" aria-labelledby="media-title">
    <h2 id="media-title" class="h3 seam-in">${s('inAction', l)}</h2>
    ${inner}
  </section>`
}

function beforeAfter(p: Project, l: Lang): Html {
  const m = media(p.slug)
  if (!p.before) return html``
  const imgs = hasPublic(m.before) && hasPublic(m.after)
  return html`<section class="case__block" aria-labelledby="ba-title">
    <h2 id="ba-title" class="h3 seam-in">${s('beforeAfter', l)}</h2>
    <p>${t(p.before.intro, l)}</p>
    ${p.before.fixed.length ? html`<ul class="fixed">${p.before.fixed.map((f) => html`<li>${t(f, l)}</li>`)}</ul>` : ''}
    ${imgs ? html`<div class="compare" style="--pos: 50%">
      <img class="compare__img" src="${m.after}" srcset="${srcset(m.after)}" sizes="(max-width: 899px) 92vw, 62vw" alt="${s('after', l)}: ${p.name}" loading="lazy" decoding="async">
      <div class="compare__before"><img class="compare__img" src="${m.before}" srcset="${srcset(m.before)}" sizes="(max-width: 899px) 92vw, 62vw" alt="${s('before', l)}: ${p.name}" loading="lazy" decoding="async"></div>
      <span class="compare__label compare__label--before" aria-hidden="true">${s('before', l)}</span>
      <span class="compare__label compare__label--after" aria-hidden="true">${s('after', l)}</span>
      <span class="compare__handle" aria-hidden="true"></span>
      <input class="compare__range" type="range" min="0" max="100" value="50" aria-label="${s('compareLabel', l)}">
    </div>
    <p class="hint">${s('dragCompare', l)}</p>` : ''}
  </section>`
}

function numbers(p: Project, l: Lang): Html {
  if (!p.numbers) return html``
  return html`<section class="case__block" aria-labelledby="num-title">
    <h2 id="num-title" class="h3 seam-in">${s('numbers', l)}</h2>
    <ul class="nums">
      ${p.numbers.map((n) => html`<li class="num">
        <span class="num__label">${t(n.label, l)}</span>
        <span class="num__val">${n.from !== undefined ? html`<span class="num__from">${fmt(n.from, l)}</span><span class="num__arrow" aria-label="${l === 'en' ? 'to' : 'à'}">→</span>` : ''}<span class="num__to" data-count="${n.to}">${fmt(n.to, l)}</span>${n.unit ? html`<span class="num__unit">${n.unit}</span>` : ''}</span>
      </li>`)}
    </ul>
    ${p.numbersNote ? html`<p class="note">${t(p.numbersNote, l)}</p>` : ''}
  </section>`
}

export function caseStudy(p: Project, l: Lang): string {
  const other: Lang = l === 'en' ? 'fr' : 'en'
  const i = PROJECTS.indexOf(p)
  const next = PROJECTS[(i + 1) % PROJECTS.length]
  const m = media(p.slug)
  const body = html`
<canvas class="viewport" aria-hidden="true" data-screens="${screenFiles()}"></canvas>
<div class="tags" aria-hidden="true">
  <span class="tag tag--dim" data-tag="laptop">1440 × 900</span>
  <span class="tag tag--dim" data-tag="phone">390 × 844</span>
</div>
<main id="main" class="case" data-project="${p.slug}">
  <header class="case__hero" data-act="case">
    <div class="case__intro">
      <a class="back" href="${paths.home(l)}#work">${s('allWork', l)}</a>
      <h1 class="case__name" style="view-transition-name: name-${p.slug}">${p.name}</h1>
      <p class="case__line">${t(p.line, l)}</p>
      <dl class="facts">
        <div><dt>${s('status', l)}</dt><dd>${statusTag(p, l)}</dd></div>
        <div><dt>${s('type', l)}</dt><dd>${t(p.kind, l)}</dd></div>
        <div><dt>${s('year', l)}</dt><dd>${p.year}</dd></div>
      </dl>
    </div>
    ${p.slug === 'ramses'
      ? loop(m.loopBust, m.posterBust, bustAlt(l), 'loop--bust case__phone')
      : loop(m.loopPhone, m.posterPhone, `${p.name}: ${t(p.kind, l)}`, 'loop--phone case__phone')}
  </header>

  <div class="case__body">
    <section class="case__block" aria-labelledby="problem-title">
      <h2 id="problem-title" class="h3 seam-in">${s('problem', l)}</h2>
      <p class="big">${t(p.problem, l)}</p>
    </section>

    <section class="case__block" aria-labelledby="did-title">
      <h2 id="did-title" class="h3 seam-in">${s('did', l)}</h2>
      <ul class="did">${p.did.map((d) => html`<li>${t(d, l)}</li>`)}</ul>
      <p class="stack"><span class="stack__label">${s('stack', l)}</span>${p.stack.map((x) => html`<span class="chip">${x}</span>`)}</p>
    </section>

    ${p.slug === 'ramses' ? ramsesHow(l) : inAction(p, l)}

    ${beforeAfter(p, l)}
    ${numbers(p, l)}

    ${p.extra ? html`<section class="case__block extra" aria-labelledby="extra-title">
      <h2 id="extra-title" class="h3 seam-in">${t(p.extra.title, l)}</h2>
      <p class="extra__status"><span class="status status--soon">${t(p.extra.status, l)}</span></p>
      <p>${t(p.extra.text, l)}</p>
    </section>` : ''}

    <section class="case__block case__result" aria-labelledby="result-title">
      <h2 id="result-title" class="h3 seam-in">${s('result', l)}</h2>
      <p class="big">${t(p.result, l)}</p>
      <h2 class="h3">${s('next', l)}</h2>
      <p>${t(p.next, l)}</p>
      ${p.note ? html`<p class="note">${t(p.note, l)}</p>` : ''}
    </section>
  </div>

  <nav class="case__next" aria-label="${s('nextProject', l)}">
    <a href="${paths.project(l, next.slug)}">
      <span class="case__next-label">${s('nextProject', l)}</span>
      <span class="case__next-name" style="view-transition-name: name-${next.slug}">${next.name}</span>
      <span class="case__next-line">${t(next.kind, l)}</span>
    </a>
  </nav>
</main>`

  return page({
    lang: l,
    path: paths.project(l, p.slug),
    altPath: paths.project(other, p.slug),
    title: `${p.name}: ${t(p.kind, l)}${l === 'en' ? ', by' : ', par'} Seif Bahgat`,
    description: t(p.line, l),
    entry: 'case',
    bodyClass: `is-case is-${p.slug}`,
    body,
  })
}
