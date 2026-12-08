// The home page's 3D: one viewport, one floor, and a scene per section placed along it. Moving to a new
// section flies the camera to its scene, the old one is taken apart and the new one is built by the seam.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { gsap, ScrollTrigger, reducedMotion, stacked } from '../common'
import { fitWide, shiftNarrowY, shiftWide } from './stage'
import { createDevices, type Slug } from './devices'
import { createHow } from './how'
import { createMap } from './map'
import { createBrief } from './brief'

type Cam = { tx: number; ty: number; tz: number; dist: number; polar: number; az: number; offX: number; offY: number }
type Section = 'hero' | 'work' | 'how' | 'about' | 'contact'

const X = { devices: 0, how: 110, about: 220, contact: 330 }
const C = (tx: number, ty: number, tz: number, dist: number, polar: number, az: number, offX: number, offY: number): Cam => ({ tx, ty, tz, dist, polar, az, offX, offY })
const CAMS: Record<Section, { wide: Cam; narrow: Cam }> = {
  hero: { wide: C(-2, 4.8, 0, 55, 77, 12, 0.205, 0.02), narrow: C(-2.4, 4.6, 0, 112, 74, 14, 0, -0.255) },
  work: { wide: C(-2, 4.8, 0, 60, 76, 16, 0.22, 0.02), narrow: C(-2.4, 4.6, 0, 112, 74, 14, 0, -0.255) },
  how: { wide: C(X.how + 1, 1, 0, 92, 55, -32, 0.22, 0.02), narrow: C(X.how + 1, 1, 0, 170, 50, -22, 0, -0.22) },
  about: { wide: C(X.about + 1, 0, 1.5, 106, 36, -6, 0.255, 0.03), narrow: C(X.about + 2.5, 0, 2, 196, 44, -20, 0, -0.2) },
  contact: { wide: C(X.contact, 4.6, 0, 60, 70, 30, 0.22, 0), narrow: C(X.contact, 4.6, 0, 125, 64, 26, 0, -0.22) },
}

const GRID_VS = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`
const GRID_FS = /* glsl */ `
uniform float uOpacity;
uniform vec2 uCenter;
uniform float uRadius;
varying vec3 vW;
float gridLine(vec2 p, float s, float w) {
  vec2 q = p / s;
  vec2 g = abs(fract(q - 0.5) - 0.5) / (fwidth(q) * w);
  return 1.0 - min(min(g.x, g.y), 1.0);
}
void main() {
  float minor = gridLine(vW.xz, 2.0, 1.0);
  float major = gridLine(vW.xz, 10.0, 1.5);
  float fade = 1.0 - smoothstep(uRadius * 0.2, uRadius, length(vW.xz - uCenter));
  float a = max(minor * 0.07, major * 0.17) * fade * uOpacity;
  if (a < 0.002) discard;
  gl_FragColor = vec4(vec3(1.0), a);
  #include <colorspace_fragment>
}`

export function startWorld(lang: 'en' | 'fr') {
  const params = new URLSearchParams(location.search)
  const canvas = document.querySelector<HTMLCanvasElement>('.viewport')!
  let renderer: THREE.WebGLRenderer
  try {
    if (params.has('nogl')) throw new Error('nogl')
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    document.documentElement.classList.add('no-gl')
    return
  }
  const narrow = stacked()
  const dpr = Math.min(devicePixelRatio, narrow ? 1.5 : 1.75)
  renderer.setPixelRatio(dpr)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.5
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 900)
  const sun = new THREE.DirectionalLight(0xffffff, 1.7)
  sun.position.set(-22, 34, 26)
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xffffff, 0x2b2d32, 0.55))

  const gridMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uCenter: { value: new THREE.Vector2() }, uRadius: { value: 66 } },
    vertexShader: GRID_VS, fragmentShader: GRID_FS, transparent: true, depthWrite: false,
  })
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(1400, 400), gridMat)
  grid.rotation.x = -Math.PI / 2
  grid.position.x = 160
  scene.add(grid)

  // ---- the acts ----
  const devices = createDevices(renderer, { lang, phoneDpr: dpr, lite: narrow })
  const how = createHow(renderer, X.how); how.group.position.x = X.how
  // the Paris tag is only on the career version; without it, the map ends in Lyon
  const map = createMap(X.about, !!document.querySelector('[data-tag=paris]')); map.group.position.x = X.about
  const brief = createBrief(); brief.group.position.x = X.contact
  scene.add(devices.group, how.group, map.group, brief.group)
  const amount = { devices: 1, how: 0, about: 0, contact: 0 }

  const still = reducedMotion()
  const info: Record<string, { name: string; status: string }> = {}
  document.querySelectorAll<HTMLElement>('.project').forEach((r) => {
    info[r.dataset.project!] = { name: r.querySelector('.project__name')!.textContent!, status: r.querySelector('.status')!.textContent! }
  })

  // ---- camera ----
  const cam: Cam = { ...CAMS.hero[narrow ? 'narrow' : 'wide'] }
  let W = 0, H = 0
  const resize = () => {
    W = innerWidth; H = innerHeight
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize', resize)
  const ptr = { x: 0, y: 0, sx: 0, sy: 0, cx: 0, cy: 0 }
  addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5; ptr.cx = e.clientX; ptr.cy = e.clientY }, { passive: true })
  const placeCam = (c: Cam) => {
    const pol = THREE.MathUtils.degToRad(c.polar), az = THREE.MathUtils.degToRad(c.az)
    const d = c.dist * fitWide(W, H)
    camera.position.set(c.tx + d * Math.sin(pol) * Math.sin(az), c.ty + d * Math.cos(pol), c.tz + d * Math.sin(pol) * Math.cos(az))
    camera.lookAt(c.tx, c.ty, c.tz)
    camera.setViewOffset(W, H, -(c.offX + (c.offX ? shiftWide(W) : 0)) * W, -(c.offY + (c.offY ? shiftNarrowY(W, H) : 0)) * H, W, H)
  }

  // ---- sections ----
  let section: Section = 'hero'
  let camTween: gsap.core.Tween | null = null
  const actOf = (s: Section) => (s === 'hero' || s === 'work' ? 'devices' : s)
  const view = { canvas: 0, tags: 0 }
  const canvasFor = (s: Section) => (narrow && s === 'work' ? 0 : 1)
  function setSection(s: Section, instant = false) {
    if (s === section && !instant) return
    const from = actOf(section), to = actOf(s)
    section = s
    const target = CAMS[s][narrow ? 'narrow' : 'wide']
    camTween?.kill()
    const far = from !== to
    if (instant || still) {
      Object.assign(cam, target)
      for (const k of Object.keys(amount) as (keyof typeof amount)[]) amount[k] = k === to ? 1 : 0
      view.canvas = canvasFor(s)
      return
    }
    camTween = gsap.to(cam, { ...target, duration: far ? 1.9 : 1.2, ease: 'power2.inOut' })
    for (const k of Object.keys(amount) as (keyof typeof amount)[]) {
      if (k === to) gsap.to(amount, { [k]: 1, duration: k === 'about' ? 2.6 : k === 'how' ? 1.6 : 1.4, delay: far ? 0.7 : 0, ease: 'power1.inOut', overwrite: 'auto' })
      else if (amount[k] > 0) gsap.to(amount, { [k]: 0, duration: far ? 0.5 : 0.7, ease: far ? 'power1.out' : 'power2.in', overwrite: 'auto' })
    }
    gsap.to(view, { canvas: canvasFor(s), duration: 0.5, overwrite: 'auto' })
  }
  document.querySelectorAll<HTMLElement>('[data-act]').forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (t) => { if (t.isActive) setSection(el.dataset.act as Section) } })
  })

  // ---- hero steps scrub the build ----
  const stepBtns = [...document.querySelectorAll<HTMLButtonElement>('.steps button')]
  let stepNow = -1
  const updateSteps = () => {
    const p = devices.state.p
    stepBtns.forEach((b, i) => b.style.setProperty('--f', Math.min(1, Math.max(0, p - i)).toFixed(3)))
    const idx = Math.min(3, Math.max(0, Math.ceil(p - 0.001) - 1))
    if (idx !== stepNow) {
      stepNow = idx
      stepBtns.forEach((b, i) => (i === idx ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')))
    }
  }
  let introTl: gsap.core.Timeline | null = null
  let switchTl: gsap.core.Timeline | null = null
  stepBtns.forEach((b, i) => b.addEventListener('click', () => {
    introTl?.kill(); switchTl?.kill()
    const to = i + 1
    gsap.to(devices.state, { p: to, duration: still ? 0 : Math.min(2.4, 0.45 + Math.abs(devices.state.p - to) * 0.8), ease: 'power1.inOut', overwrite: true })
  }))

  // ---- work: each project rebuilds the devices ----
  const rows = [...document.querySelectorAll<HTMLElement>('.project')]
  const setProject = (k: Slug) => {
    rows.forEach((r) => r.classList.toggle('is-on', r.dataset.project === k))
    if (k === devices.current) return
    introTl?.kill(); switchTl?.kill()
    switchTl = gsap.timeline()
    devices.switchTo(k, switchTl, still)
  }
  if (!narrow) {
    rows.forEach((row, i) => {
      const k = row.dataset.project as Slug
      const last = i === rows.length - 1
      ScrollTrigger.create({ trigger: row, start: 'top 62%', end: last ? 'bottom top' : 'bottom 62%', onToggle: (s) => { if (s.isActive) setProject(k) } })
      row.addEventListener('pointerenter', () => setProject(k))
      row.querySelector('a')?.addEventListener('focus', () => setProject(k))
    })
    ScrollTrigger.create({ trigger: '.work', start: 'top 62%', onLeaveBack: () => { setProject('rvrs'); rows.forEach((r) => r.classList.remove('is-on')) } })
  }

  // ---- how: the path follows your reading ----
  // (on phones the steps sit below the 3D window, so the path plays by itself when the scene arrives)
  const howP = { v: 0 }
  if (narrow) {
    ScrollTrigger.create({
      trigger: '#how', start: 'top 55%', once: true,
      onEnter: () => gsap.to(howP, { v: 1, duration: still ? 0 : 5.5, delay: still ? 0 : 1.2, ease: 'power1.inOut', onUpdate: () => how.setProgress(howP.v) }),
    })
  } else {
    ScrollTrigger.create({ trigger: '.how__steps', start: 'top 75%', end: 'bottom 45%', onUpdate: (s) => how.setProgress(s.progress) })
  }

  // ---- labels ----
  const tagEl = (k: string) => document.querySelector<HTMLElement>(`[data-tag=${k}]`)!
  const tagIf = (k: string) => document.querySelector<HTMLElement>(`[data-tag=${k}]`) ?? undefined
  const tagsBox = document.querySelector<HTMLElement>('.tags')!
  const devTags = devices.tags({ laptop: tagEl('laptop'), phone: tagEl('phone'), caption: tagEl('caption') })
  const capName = tagEl('caption').querySelector('strong')!, capStatus = tagEl('caption').querySelector('span')!
  const mapTags = map.tags({ alexandria: tagEl('alexandria'), lyon: tagEl('lyon'), paris: tagIf('paris') })
  const briefTags = brief.tags(tagEl('brief'))
  const v3 = new THREE.Vector3()
  const place = (t: { el: HTMLElement; obj: THREE.Object3D; at: THREE.Vector3; op: () => number }, scale: number) => {
    v3.copy(t.at).applyMatrix4(t.obj.matrixWorld).project(camera)
    const op = t.op() * scale
    t.el.style.opacity = op.toFixed(3)
    if (op < 0.01) return
    t.el.style.transform = `translate3d(${((v3.x * 0.5 + 0.5) * W).toFixed(1)}px, ${((-v3.y * 0.5 + 0.5) * H).toFixed(1)}px, 0)`
  }

  // ---- contact: the cursor follows the pointer on the floor ----
  const ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2()

  // ---- frame ----
  let lastCap = ''
  const frame = (time: number) => {
    const vis = view.canvas
    canvas.style.opacity = vis.toFixed(3)
    tagsBox.style.opacity = vis.toFixed(3)
    if (vis < 0.005 || document.hidden) return
    devices.setPresence(amount.devices)
    how.set(amount.how); map.set(amount.about); brief.set(amount.contact)
    devices.tick(time, still); how.tick(time, still); map.tick(time, still); brief.tick(time, still)
    devices.group.visible = amount.devices > 0.001
    updateSteps()

    ptr.sx += (ptr.x - ptr.sx) * 0.05; ptr.sy += (ptr.y - ptr.sy) * 0.05
    const c = { ...cam }
    if (!still) { c.az += ptr.sx * 7; c.polar += ptr.sy * 3 }
    placeCam(c)
    gridMat.uniforms.uCenter.value.set(cam.tx, cam.tz)
    gridMat.uniforms.uOpacity.value = Math.max(0.0, Math.min(1, devices.state.p))
    sun.position.set(cam.tx - 22, 34, 26); sun.target.position.set(cam.tx, 0, 0)

    if (amount.contact > 0.01) {
      ndc.set((ptr.cx / W) * 2 - 1, -(ptr.cy / H) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      if (ray.ray.intersectPlane(floor, hit)) brief.point(hit.sub(brief.group.position))
    }

    renderer.render(scene, camera)

    const k = devices.current
    if (info[k] && k !== lastCap) { lastCap = k; capName.textContent = info[k].name; capStatus.textContent = info[k].status }
    for (const t of devTags) place(t, amount.devices)
    for (const t of mapTags) place(t, amount.about)
    for (const t of briefTags) place(t, amount.contact)
  }
  gsap.ticker.add(frame)
  document.addEventListener('visibilitychange', () => { if (document.hidden) devices.pauseAll(); else devices.resume() })

  // ---- start ----
  const start = params.get('section') as Section | null
  const fixedP = params.get('p')
  const pk = params.get('project') as Slug | null
  const active = document.querySelector<HTMLElement>('[data-act].is-active')
  if (pk) { devices.swap(pk); if (pk === 'ramses') { devices.state.ramses = 1; devices.state.lap = 0 } rows.forEach((r) => r.classList.toggle('is-on', r.dataset.project === pk)) }
  if (start) setSection(start, true)
  else if (active) setSection(active.dataset.act as Section, true)
  else {
    // Find the section on screen now (after a reload or a link to #about, say).
    const mid = innerHeight * 0.55
    const now = [...document.querySelectorAll<HTMLElement>('[data-act]')].find((el) => { const r = el.getBoundingClientRect(); return r.top <= mid && r.bottom > mid })
    setSection((now?.dataset.act as Section) ?? 'hero', true)
  }
  view.canvas = 0
  gsap.to(view, { canvas: canvasFor(section), duration: 0.9, ease: 'power1.out' })
  if (fixedP !== null) devices.state.p = Number(fixedP)
  else if (still || section !== 'hero') devices.state.p = 4
  else {
    introTl = gsap.timeline({ delay: 0.15 })
      .to(devices.state, { p: 1, duration: 0.8, ease: 'none' })
      .to(devices.state, { p: 2, duration: 0.9, ease: 'none' })
      .to(devices.state, { p: 3, duration: 1.4, ease: 'none' })
      .to(devices.state, { p: 4, duration: 0.9, ease: 'none' })
  }
  ;(window as unknown as { __world: unknown }).__world = { devices, how, map, brief, amount, cam, setSection }
}
