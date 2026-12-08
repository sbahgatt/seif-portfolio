// Shared by every page: fonts, smooth scroll, the navigation, magnetic buttons, headings built by the seam,
// and video loops that only play while they're on screen.
import '@fontsource-variable/funnel-display/wght.css'
import '@fontsource-variable/funnel-sans/wght.css'
import '../styles/site.css'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** Tablets and phones: text and scene stacked rather than side by side. */
export const stacked = () => matchMedia('(max-width: 899px)').matches
export const touchOnly = () => matchMedia('(hover: none)').matches

let lenis: Lenis | null = null

export function boot() {
  if (!reducedMotion()) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.9, anchors: true })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis!.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
  }

  const nav = document.querySelector<HTMLElement>('.nav')
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 40)
    addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    // Mark where you are.
    const here = location.pathname
    nav.querySelectorAll<HTMLAnchorElement>('.nav__links a').forEach((a) => {
      if (new URL(a.href).pathname === here && !a.hash) a.setAttribute('aria-current', 'page')
    })
  }

  document.querySelectorAll<HTMLElement>('.btn, .nav__lang').forEach((b) => magnetic(b))
  seamHeadings()
  loops()
}

/** Magnetic pull: the element follows the pointer a little while hovered. */
export function magnetic(el: HTMLElement, strength = 0.26) {
  if (reducedMotion() || touchOnly()) return
  const qx = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
  const qy = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect()
    qx((e.clientX - (r.left + r.width / 2)) * strength)
    qy((e.clientY - (r.top + r.height / 2)) * strength)
  })
  el.addEventListener('pointerleave', () => { qx(0); qy(0) })
}

/** Headings rise into view behind a magenta seam, like the 3D. */
function seamHeadings() {
  // .play-in: things that play once on screen (Ramses' example chat), without the seam wipe
  const els = document.querySelectorAll<HTMLElement>('.seam-in, .play-in')
  if (reducedMotion()) { els.forEach((e) => e.classList.add('is-in')); return }
  // One observer and a CSS transition on --b (registered with @property): no scroll handler per heading.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
  }, { rootMargin: '0px 0px -10% 0px' })
  els.forEach((el) => io.observe(el))
}

const canWebm = () => document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== ''

/** .loop[data-loop]: a silent video that plays only while visible. The poster stays until it can play. */
function loops() {
  const items = document.querySelectorAll<HTMLElement>('.loop[data-loop]')
  // With reduced motion the posters stay; nothing is downloaded.
  if (!items.length || reducedMotion()) return
  // Videos wait for the page to finish loading and go idle, so decoding never competes with the first paint.
  // On touch screens they start with the first touch or scroll, like the 3D.
  const begin = () => whenReady(() => watch(items), !touchOnly(), 2500)
  if (document.readyState === 'complete') begin()
  else addEventListener('load', begin, { once: true })
}

function watch(items: NodeListOf<HTMLElement>) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement
      if (!el.offsetParent) continue
      let v = el.querySelector('video')
      if (e.isIntersecting) {
        if (!v) {
          v = document.createElement('video')
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'
          v.setAttribute('aria-hidden', 'true')
          v.src = `${el.dataset.loop}.${el.dataset.webm !== undefined && canWebm() ? 'webm' : 'mp4'}`
          v.addEventListener('playing', () => el.classList.add('is-playing'))
          el.append(v)
        }
        v.play().catch(() => {})
      } else v?.pause()
    }
  }, { rootMargin: '120px 0px' })
  items.forEach((el) => io.observe(el))
}

/** Runs once when the browser is idle or on the first interaction, whichever comes first.
 *  idle = false waits for an interaction only (used on phones, so the 3D never slows the first load). */
export function whenReady(fn: () => void, idle = true, timeout = 1600) {
  let done = false
  const go = () => {
    if (done) return
    done = true
    events.forEach((e) => removeEventListener(e, go))
    fn()
  }
  const events = ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart', 'scroll'] as const
  events.forEach((e) => addEventListener(e, go, { once: true, passive: true }))
  if (!idle) return
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
  if (ric) ric(go, { timeout }); else setTimeout(go, 900)
}
