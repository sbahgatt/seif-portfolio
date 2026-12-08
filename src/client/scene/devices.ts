// The hero and work act: a clay laptop and phone, built in four steps (Brief, Design, Build, Ship).
// p runs 0 → 4 through the steps. Each project rebuilds the screens; Ramses replaces the laptop with the bust.
import * as THREE from 'three'
import { clay, seam, slab, dashedBox, shadowPlane, clamp01, eIO, eO } from './clay'
import { drawLayout, drawPlaceholder, drawRamsesChat, canvasTexture, videoScreen, type ScreenMedia } from './textures'
import { createPharaoh, loadPharaohMesh, type Pharaoh } from './pharaoh'

export type Slug = 'ramses' | 'rvrs' | 'byzahdeh' | 'milk-and-pug'

const SCREEN_VS = /* glsl */ `
varying vec2 vUv;
varying float vWY;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWY = wp.y;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`
const SCREEN_FS = /* glsl */ `
uniform sampler2D uFinal;
uniform sampler2D uLayout;
uniform float uLayoutOn;
uniform float uBuild;
uniform vec3 uSeam;
uniform vec2 uSize;
uniform float uR;
varying vec2 vUv;
varying float vWY;
void main() {
  vec2 q = abs((vUv - 0.5) * uSize) - (uSize * 0.5 - uR);
  if (length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uR > 0.0) discard;
  float built = step(vWY, uBuild);
  vec3 col = mix(texture2D(uLayout, vUv).rgb, texture2D(uFinal, vUv).rgb, built);
  col += uSeam * smoothstep(0.16, 0.0, abs(uBuild - vWY)) * 0.9;
  gl_FragColor = vec4(col, max(uLayoutOn, built));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

export type DevicesAct = ReturnType<typeof createDevices>

export function createDevices(renderer: THREE.WebGLRenderer, opts: { lang: 'en' | 'fr'; phoneDpr: number; lite: boolean }) {
  const group = new THREE.Group()
  const S = seam([0, 1, 0], -1)
  const U = { uBuild: S.uBuild, uSeam: { value: new THREE.Color('#F23DBE') }, uLayoutOn: { value: 0 } }
  const clayA = clay('#B9BBC0', S), clayB = clay('#8E9097', S)
  // The laptop has its own seam: when Ramses takes its place, the cut runs back down through it.
  const SL = seam([0, 1, 0], -1)
  const UL = { uBuild: SL.uBuild, uLayoutOn: { value: 0 } }
  const lapA = clay('#B9BBC0', SL), lapB = clay('#8E9097', SL), lapC = clay('#5E6067', SL)

  const layoutL = canvasTexture(drawLayout(false), renderer), layoutP = canvasTexture(drawLayout(true), renderer)
  const screenMat = (lay: THREE.Texture, w: number, h: number, r: number, u: { uBuild: { value: number }; uLayoutOn: { value: number } }) => new THREE.ShaderMaterial({
    uniforms: {
      uFinal: { value: lay }, uLayout: { value: lay }, uLayoutOn: u.uLayoutOn, uBuild: u.uBuild, uSeam: U.uSeam,
      uSize: { value: new THREE.Vector2(w, h) }, uR: { value: r },
    },
    vertexShader: SCREEN_VS, fragmentShader: SCREEN_FS, transparent: true, toneMapped: false,
  })
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })
  const edgeMatL = edgeMat.clone()
  const dashMat = new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.42, gapSize: 0.3, transparent: true, opacity: 0, depthWrite: false })
  const dimMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })

  const edges: THREE.LineSegments[] = []
  const part = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, em = edgeMat) => {
    const m = new THREE.Mesh(geo, mat)
    parent.add(m)
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), em)
    m.add(e); edges.push(e)
    return m
  }

  // Laptop: a thin base with a keyboard well, real rows of keys and a trackpad; a slim lid on a hinge bar,
  // with narrow bezels around a 16:10 screen.
  const laptop = new THREE.Group()
  group.add(laptop)
  const BASE_T = 0.42
  const base = part(slab(16.8, 11.6, BASE_T, 0.62, 0.14), lapA, laptop, edgeMatL)
  base.rotation.x = -Math.PI / 2; base.position.y = BASE_T / 2
  const well = part(slab(15.3, 6.1, 0.04, 0.34, 0.012), lapC, laptop, edgeMatL)
  well.rotation.x = -Math.PI / 2; well.position.set(0, BASE_T + 0.005, -2.45)
  const pad = part(slab(6.6, 4.1, 0.04, 0.32, 0.012), lapB, laptop, edgeMatL)
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, BASE_T + 0.004, 2.95)
  // keys: six rows in key units, like a real layout (function row, four rows, the space bar row)
  const ROWS: { h: number; keys: number[] }[] = [
    { h: 0.46, keys: [1.4, ...Array(12).fill(1), 1.5] },
    { h: 0.86, keys: [...Array(13).fill(1), 1.9] },
    { h: 0.86, keys: [1.5, ...Array(12).fill(1), 1.4] },
    { h: 0.86, keys: [1.8, ...Array(11).fill(1), 2.1] },
    { h: 0.86, keys: [2.3, ...Array(10).fill(1), 2.6] },
    { h: 0.86, keys: [1, 1, 1, 1.3, 5.3, 1.3, 1, 1, 1, 1] },
  ]
  const KU = 0.98, GAP = 0.13
  const keyGeo = slab(1, 1, 0.1, 0.16, 0.025)
  keyGeo.rotateX(-Math.PI / 2)
  const keyCount = ROWS.reduce((n, r) => n + r.keys.length, 0)
  const keys = new THREE.InstancedMesh(keyGeo, lapA, keyCount)
  const km = new THREE.Matrix4(), kq = new THREE.Quaternion(), kv = new THREE.Vector3(), ks = new THREE.Vector3()
  let ki = 0, kz = -2.45 - 6.1 / 2 + 0.32
  for (const r of ROWS) {
    let kx = -(r.keys.reduce((a, b) => a + b, 0) * KU) / 2
    for (const w of r.keys) {
      km.compose(kv.set(kx + (w * KU) / 2, BASE_T + 0.06, kz + r.h / 2), kq, ks.set(w * KU - GAP, 1, r.h))
      keys.setMatrixAt(ki++, km)
      kx += w * KU
    }
    kz += r.h + GAP
  }
  laptop.add(keys)
  const hingeBar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 13.8, 20), lapB)
  hingeBar.rotation.z = Math.PI / 2; hingeBar.position.set(0, BASE_T + 0.02, -5.62)
  laptop.add(hingeBar)
  const hinge = new THREE.Group()
  hinge.position.set(0, BASE_T + 0.02, -5.62); hinge.rotation.x = -0.2
  laptop.add(hinge)
  // lid: 16.8 × 10.9; the screen sits 0.4 in from the sides and top, 0.5 from the bottom
  part(slab(16.8, 10.9, 0.24, 0.62, 0.07), lapA, hinge, edgeMatL).position.set(0, 5.45, -0.12)
  const screenL = screenMat(layoutL, 16, 10, 0.16, UL)
  const lscreen = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), screenL)
  lscreen.position.set(0, 5.5, 0.004)
  hinge.add(lscreen)

  // Phone, floating in front at the 390 × 844 ratio: thin body, narrow bezels, buttons, a camera on the back.
  const phone = new THREE.Group()
  phone.position.set(-10.4, 0, 5.2); phone.rotation.set(-0.06, 0.34, 0)
  group.add(phone)
  part(slab(4.56, 9.56, 0.32, 0.74, 0.1), clayA, phone).position.y = 5.2
  const screenP = screenMat(layoutP, 4.3, 9.3, 0.58, U)
  const pscreen = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 9.3), screenP)
  pscreen.position.set(0, 5.2, 0.164)
  phone.add(pscreen)
  const bump = new THREE.Mesh(slab(1.7, 1.7, 0.14, 0.46, 0.04), clayB)
  bump.position.set(-1.05, 5.2 + 3.5, -0.2)
  phone.add(bump)
  for (const [y, h] of [[7.6, 1.2], [6.0, 0.7], [5.1, 0.7]]) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.14), clayB)
    btn.position.set(y === 7.6 ? 2.3 : -2.3, y, 0)
    phone.add(btn)
  }
  for (const s of [lscreen, pscreen]) {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(s.geometry), s === lscreen ? edgeMatL : edgeMat)
    s.add(e); edges.push(e)
  }

  const lShadow = shadowPlane(27, 19); lShadow.position.set(0, 0.01, -0.8); group.add(lShadow)
  const pShadow = shadowPlane(7.4, 3); pShadow.position.set(phone.position.x, 0.012, phone.position.z); pShadow.rotation.z = phone.rotation.y; group.add(pShadow)

  // Brief: dashed boxes for the volumes to fill, and the two screen sizes.
  const boxAround = (obj: THREE.Object3D) => {
    const p = obj.position.clone(), r = obj.rotation.clone()
    obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0); obj.updateMatrixWorld(true)
    const b = new THREE.Box3().setFromObject(obj).expandByScalar(0.4)
    b.min.y = Math.max(b.min.y, 0.02)
    obj.position.copy(p); obj.rotation.copy(r)
    const l = dashedBox(b.min, b.max, dashMat)
    obj.add(l)
    return l
  }
  const laptopBox = boxAround(laptop)
  boxAround(phone)
  const dimLine = (parent: THREE.Object3D, y: number, half: number, z: number) => {
    const t = 0.36
    const pts = [[-half, y, z], [half, y, z], [-half, y - t, z], [-half, y + t, z], [half, y - t, z], [half, y + t, z]].map(([x, y, z]) => new THREE.Vector3(x, y, z))
    const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), dimMat)
    parent.add(l)
    return [l, new THREE.Vector3(0, y + 0.2, z)] as const
  }
  const [lDim, lDimAt] = dimLine(hinge, 11.6, 8, 0)
  const [, pDimAt] = dimLine(phone, 10.5, 2.15, 0.17)
  const capAt = new THREE.Vector3(1.5, 0, 7.4)

  // ---- the projects on the screens ----
  const SCREENS = {} as Record<Slug, { laptop?: ScreenMedia; phone: ScreenMedia }>
  const FILES = new Set((document.querySelector<HTMLElement>('.viewport')?.dataset.screens ?? '').split(' ').filter(Boolean))
  const chatScreen = drawRamsesChat(opts.lang)
  const chat = canvasTexture(chatScreen.canvas, renderer)
  let chatFrom = -1 // when the chat started playing (seconds), or -1
  const media = (slug: Slug) => {
    if (!SCREENS[slug]) {
      if (slug === 'ramses') SCREENS[slug] = { phone: { texture: chat, play() {}, pause() {} } }
      else {
        const name = slug === 'milk-and-pug' ? 'Milk & Pug' : slug === 'rvrs' ? 'RVRS' : 'ByZahdeh'
        // Only ask for files the page says exist (data-screens), so a project still being recorded never 404s.
        const has = (f: string) => FILES.has(`${slug}/${f}`)
        const screen = (kind: 'desktop' | 'phone') => videoScreen(`/media/${slug}/loop-${kind}`, {
          webm: has(`loop-${kind}.webm`), mp4: has(`loop-${kind}.mp4`), poster: has(`poster-${kind}.webp`) ? `/media/${slug}/poster-${kind}.webp` : '',
        }, drawPlaceholder(name, kind === 'phone'), renderer)
        SCREENS[slug] = { laptop: screen('desktop'), phone: screen('phone') }
      }
    }
    return SCREENS[slug]
  }

  // ---- Ramses: the bust stands where the laptop was ----
  let pharaoh: Pharaoh | null = null
  const bust = new THREE.Group()
  const BS = 4.1 // the bust's scale: its base sits on the floor
  bust.position.set(0.7, 1.8 * BS + 0.05, -1.2)
  bust.scale.setScalar(BS)
  bust.rotation.y = -0.12
  group.add(bust)
  const bustShadow = shadowPlane(13, 9); bustShadow.position.set(0.5, 0.012, -1.2); group.add(bustShadow)
  const pharaohReady = loadPharaohMesh(opts.lite ? 0.03 : 0.024).then((m) => {
    pharaoh = createPharaoh(m, opts.phoneDpr)
    bust.add(pharaoh.group)
    pharaoh.set(ramsesV)
  })
  let ramsesV = 0

  // ---- state ----
  let current: Slug = 'rvrs'
  let presence = 1
  let lift = 0, dimOn = 0, capOn = 0
  /** lap: 1 while the laptop is there, 0 once Ramses has taken its place. */
  const state = { p: 0, ramses: 0, lap: 1 }

  const apply = () => {
    const p = state.p
    const brief = eO(clamp01(p)), design = clamp01(p - 1), build = clamp01(p - 2), ship = eO(clamp01(p - 3))
    const pr = presence
    dashMat.opacity = 0.55 * brief * (1 - 0.7 * eO(design)) * (1 - clamp01(build * 2)) * pr
    dimOn = brief * (1 - ship) * pr
    dimMat.opacity = 0.6 * dimOn
    const reveal = eIO(design)
    for (const e of edges) {
      const n = e.geometry.attributes.position.count
      e.geometry.setDrawRange(0, Math.ceil((n * reveal) / 2) * 2)
    }
    edgeMat.opacity = 0.7 * (1 - ship) * pr
    edgeMatL.opacity = edgeMat.opacity * state.lap
    U.uLayoutOn.value = eIO(clamp01(design * 1.5 - 0.5)) * (pr < 1 ? eIO(pr) : 1)
    const fromP = build <= 0 ? -1 : build >= 1 ? 99 : -0.3 + 12.4 * eIO(build)
    const fromPresence = pr >= 1 ? 99 : -1 + 13.4 * eIO(pr)
    U.uBuild.value = Math.min(fromP, fromPresence)
    S.uSolid.value = U.uBuild.value > 50 ? 1 : 0
    const lap = state.lap
    UL.uLayoutOn.value = U.uLayoutOn.value * eIO(lap)
    UL.uBuild.value = Math.min(U.uBuild.value, lap >= 1 ? 99 : -1 + 13.4 * eIO(lap))
    SL.uSolid.value = UL.uBuild.value > 50 ? 1 : 0
    const b = eIO(build) * pr
    ;(lShadow.material as THREE.MeshBasicMaterial).opacity = 0.8 * b * (1 - 0.3 * ship) * lap
    ;(pShadow.material as THREE.MeshBasicMaterial).opacity = 0.6 * b * (1 - 0.4 * ship)
    lift = ship
    capOn = ship * pr
    // Ramses: the bust replaces the laptop and its dashed box and dimension.
    const r = state.ramses
    laptop.visible = lap > 0.001
    laptopBox.visible = lDim.visible = lap > 0.5
    ramsesV = r * pr
    pharaoh?.set(ramsesV)
    bust.visible = ramsesV > 0.001
    ;(bustShadow.material as THREE.MeshBasicMaterial).opacity = 0.7 * clamp01((ramsesV - 0.5) * 3)
  }

  const swap = (k: Slug) => {
    for (const [slug, s] of Object.entries(SCREENS)) if (slug !== k) { s.laptop?.pause(); s.phone.pause() }
    const m = media(k)
    m.laptop?.play(); m.phone.play()
    if (k === 'ramses' && current !== 'ramses') chatFrom = -2 // starts on the next tick
    current = k
  }
  swap(current)

  const ramsesEase = (x: number) => x
  return {
    group,
    state,
    pharaohReady,
    get current() { return current },
    swap,
    setPresence(v: number) { presence = v },
    /** Switch project, with the rebuild: back to the design stage, swap, build again. */
    switchTo(k: Slug, tl: gsap.core.Timeline, instant: boolean) {
      if (k === current) return
      const toRamses = k === 'ramses', fromRamses = current === 'ramses'
      if (instant) { swap(k); state.p = 4; state.ramses = toRamses ? 1 : 0; state.lap = toRamses ? 0 : 1; return }
      // the bust is taken apart (ring off, the cut runs down, the points scatter and fade)
      if (fromRamses) tl.to(state, { ramses: 0, duration: 0.8, ease: 'power2.in' }, 0)
      // the laptop is cut away from the top down and stays away: the bust takes its place
      if (toRamses) tl.to(state, { lap: 0, duration: 0.75, ease: 'power2.in' }, 0)
      if (state.p > 1.7) tl.to(state, { p: 1.7, duration: 0.55, ease: 'power2.in' }, 0)
      tl.call(() => { swap(k); if (fromRamses) state.lap = 1 })
      if (toRamses) tl.to(state, { ramses: 1, duration: 3.6, ease: ramsesEase }, '<')
      tl.to(state, { p: 4, duration: 1.7, ease: 'power1.out' }, '<')
    },
    tick(time: number, still: boolean) {
      const m = SCREENS[current]
      if (m) {
        if (m.laptop) screenL.uniforms.uFinal.value = m.laptop.texture
        screenP.uniforms.uFinal.value = m.phone.texture
      }
      apply()
      const bob = still ? 0 : lift
      laptop.position.y = lift * 0.7 + Math.sin(time * 0.8) * 0.08 * bob
      phone.position.y = lift * 1.1 + Math.sin(time * 0.8 + 1.4) * 0.14 * bob
      phone.rotation.y = 0.34 - lift * 0.06
      pShadow.scale.setScalar(1 + lift * 0.25)
      bust.position.y = 1.8 * BS + 0.05 + (still ? 0 : Math.sin(time * 0.7) * 0.1 * clamp01(ramsesV * 4 - 3))
      pharaoh?.tick(time)
      if (current === 'ramses') {
        if (chatFrom === -2) chatFrom = time + 1.2 // after the bust has started to form
        if (chatScreen.draw(still ? Infinity : time - chatFrom)) chat.needsUpdate = true
      }
    },
    tags(el: { laptop: HTMLElement; phone: HTMLElement; caption?: HTMLElement }) {
      return [
        { el: el.laptop, obj: hinge as THREE.Object3D, at: lDimAt, op: () => dimOn * state.lap },
        { el: el.phone, obj: phone as THREE.Object3D, at: pDimAt, op: () => dimOn },
        ...(el.caption ? [{ el: el.caption, obj: laptop as THREE.Object3D, at: capAt, op: () => capOn }] : []),
      ]
    },
    pauseAll() { for (const s of Object.values(SCREENS)) { s.laptop?.pause(); s.phone.pause() } },
    resume() { const m = SCREENS[current]; m?.laptop?.play(); m?.phone.play() },
  }
}
