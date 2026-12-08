// Lab page for the Ramses act. ?v=0..1 freezes the sequence; otherwise it loops.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createPharaoh, loadPharaohMesh } from '../../src/client/scene/pharaoh'

const q = new URLSearchParams(location.search)
const step = Number(q.get('step') ?? 0.024)
const az = Number(q.get('az') ?? 22), pol = Number(q.get('pol') ?? 82), dist = Number(q.get('dist') ?? 13)
const fixed = q.has('v') ? Number(q.get('v')) : null
const canvas = document.querySelector('canvas')!
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
const pr = Math.min(devicePixelRatio, 2)
renderer.setPixelRatio(pr)
renderer.setSize(innerWidth, innerHeight, false)
renderer.toneMapping = THREE.NeutralToneMapping
const scene = new THREE.Scene()
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.5
const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(-6, 9, 8); scene.add(key)
scene.add(new THREE.HemisphereLight(0xffffff, 0x2b2d32, 0.55))

const cam = new THREE.PerspectiveCamera(28, innerWidth / innerHeight, 0.1, 100)
const a = THREE.MathUtils.degToRad(az), p = THREE.MathUtils.degToRad(pol)
const target = new THREE.Vector3(0, Number(q.get('ty') ?? 0.35), 0)
cam.position.set(target.x + dist * Math.sin(p) * Math.sin(a), target.y + dist * Math.cos(p), target.z + dist * Math.sin(p) * Math.cos(a))
cam.lookAt(target)
// ?offx=0.2 slides the bust sideways in the frame (used for the link-preview image)
const offx = Number(q.get('offx') ?? 0)
if (offx) cam.setViewOffset(innerWidth, innerHeight, -offx * innerWidth, 0, innerWidth, innerHeight)

const t0 = performance.now()
const m = await loadPharaohMesh(step)
const ms = performance.now() - t0
const ph = createPharaoh(m, pr)
scene.add(ph.group)
document.getElementById('t')!.textContent = `${(m.positions.length / 3) | 0} verts, ${(m.indices.length / 3) | 0} tris, ${ms.toFixed(0)} ms in a worker, step ${step}`

// ?render: no clock; a script calls __frame(t, v, az) for each video frame.
if (q.has('render')) {
  document.getElementById('t')!.style.display = 'none'
  const place = (azDeg: number) => {
    const a2 = THREE.MathUtils.degToRad(azDeg)
    cam.position.set(target.x + dist * Math.sin(p) * Math.sin(a2), target.y + dist * Math.cos(p), target.z + dist * Math.sin(p) * Math.cos(a2))
    cam.lookAt(target)
  }
  ;(window as unknown as { __frame: (t: number, v: number, az: number) => void }).__frame = (t, v, azDeg) => {
    place(azDeg)
    ph.set(v)
    ph.tick(t)
    renderer.render(scene, cam)
  }
} else {
  const start = performance.now()
  renderer.setAnimationLoop(() => {
    const t = (performance.now() - start) / 1000
    ph.set(fixed ?? Math.min(1, (t % 12) / 9))
    ph.tick(t + (fixed !== null ? 20 : 0))
    renderer.render(scene, cam)
  })
}
;(window as unknown as { __ready: boolean }).__ready = true
