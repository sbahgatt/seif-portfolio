import { boot, whenReady, stacked, ScrollTrigger, reducedMotion } from './common'
import '../styles/home.css'

boot()

// "How I work": the step you're reading lights up.
const steps = [...document.querySelectorAll<HTMLElement>('.how__step')]
steps.forEach((el, i) => {
  ScrollTrigger.create({
    trigger: el, start: 'top 68%', end: i === steps.length - 1 ? 'bottom top' : 'bottom 68%',
    onToggle: (s) => el.classList.toggle('is-on', s.isActive || (i < steps.length - 1 && s.progress === 1)),
  })
})

// The 3D arrives when the browser is idle, or on phones at the first touch or scroll.
const lang = document.documentElement.lang === 'fr' ? 'fr' : 'en'
const q = new URLSearchParams(location.search)
whenReady(() => {
  import('./scene/world').then((m) => m.startWorld(lang))
}, !stacked() || q.has('section') || reducedMotion())
