// A case study's hero: the devices are built with this project on the screens (or the Ramses bust).
import * as THREE from 'three'
import { gsap, ScrollTrigger, reducedMotion } from '../common'
import { createStage, cam } from './stage'
import { createDevices, type Slug } from './devices'

export function startCaseWorld(slug: string, lang: 'en' | 'fr') {
  const canvas = document.querySelector<HTMLCanvasElement>('.viewport')!
  const st = createStage(canvas)
  if (!st) return
  const { renderer, scene, gridMat, placeCam, ptr, size, camera } = st
  const devices = createDevices(renderer, { lang, phoneDpr: st.dpr, lite: false })
  scene.add(devices.group)
  devices.swap(slug as Slug)
  if (slug === 'ramses') devices.state.lap = 0
  const still = reducedMotion()
  const view = { canvas: 0, fade: 1 }
  ScrollTrigger.create({ trigger: '.case__hero', start: 'top top', end: 'bottom 30%', scrub: true, onUpdate: (s) => { view.fade = 1 - s.progress } })
  const C = cam(-2, 4.8, 0, 56, 77, 14, 0.22, 0.02)
  const tagsBox = document.querySelector<HTMLElement>('.tags')!
  const tags = devices.tags({ laptop: document.querySelector<HTMLElement>('[data-tag=laptop]')!, phone: document.querySelector<HTMLElement>('[data-tag=phone]')! })
  const v3 = new THREE.Vector3()
  gsap.ticker.add((time) => {
    const vis = view.canvas * view.fade
    canvas.style.opacity = vis.toFixed(3)
    tagsBox.style.opacity = vis.toFixed(3)
    if (vis < 0.005 || document.hidden) return
    devices.tick(time, still)
    gridMat.uniforms.uOpacity.value = Math.min(1, devices.state.p)
    ptr.sx += (ptr.x - ptr.sx) * 0.05; ptr.sy += (ptr.y - ptr.sy) * 0.05
    const c = { ...C }
    if (!still) { c.az += ptr.sx * 7; c.polar += ptr.sy * 3 }
    placeCam(c)
    renderer.render(scene, camera)
    for (const t of tags) {
      v3.copy(t.at).applyMatrix4(t.obj.matrixWorld).project(camera)
      t.el.style.opacity = t.op().toFixed(3)
      t.el.style.transform = `translate3d(${((v3.x * 0.5 + 0.5) * size.W).toFixed(1)}px, ${((-v3.y * 0.5 + 0.5) * size.H).toFixed(1)}px, 0)`
    }
  })
  gsap.to(view, { canvas: 1, duration: 0.8 })
  if (still) { devices.state.p = 4; devices.state.ramses = slug === 'ramses' ? 1 : 0; return }
  const tl = gsap.timeline({ delay: 0.1 })
    .to(devices.state, { p: 1, duration: 0.6, ease: 'none' })
    .to(devices.state, { p: 2, duration: 0.7, ease: 'none' })
    .to(devices.state, { p: 3, duration: 1.2, ease: 'none' })
    .to(devices.state, { p: 4, duration: 0.8, ease: 'none' })
  if (slug === 'ramses') tl.to(devices.state, { ramses: 1, duration: 3.6, ease: 'none' }, 1.3)
}
