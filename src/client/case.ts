import { boot, whenReady, stacked, gsap, reducedMotion } from './common'
import '../styles/case.css'

boot()

// Before and after: the range input drives the split, so it works with a keyboard too.
document.querySelectorAll<HTMLElement>('.compare').forEach((c) => {
  const r = c.querySelector<HTMLInputElement>('.compare__range')!
  const set = () => c.style.setProperty('--pos', `${r.value}%`)
  r.addEventListener('input', set)
  set()
})

// Numbers count up once, when they arrive.
const lang = document.documentElement.lang === 'fr' ? 'fr' : 'en'
const fmt = (n: number) => Math.round(n).toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR').replace(/ /g, ' ')
if (!reducedMotion()) {
  document.querySelectorAll<HTMLElement>('.num__to[data-count]').forEach((el) => {
    const to = Number(el.dataset.count)
    const o = { v: 0 }
    gsap.to(o, {
      v: to, duration: 1.4, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = fmt(o.v) },
    })
  })
}

// The hero's 3D, on wide screens only; phones get the recording instead.
// wide screens get the full-size walkthrough poster (phones keep the small one)
if (!stacked()) document.querySelectorAll<HTMLVideoElement>('video[data-poster-full]').forEach((v) => { v.poster = v.dataset.posterFull! })

if (!stacked()) {
  const slug = document.querySelector<HTMLElement>('.case')!.dataset.project!
  whenReady(() => { import('./scene/case-world').then((m) => m.startCaseWorld(slug, lang)) })
}
