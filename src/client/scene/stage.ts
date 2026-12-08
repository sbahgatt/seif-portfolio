// The basics every 3D page shares: renderer, lights, the grid floor and an orbit-style camera.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { stacked } from '../common'

export type Cam = { tx: number; ty: number; tz: number; dist: number; polar: number; az: number; offX: number; offY: number }
/** Side-by-side layouts were framed at 16:10; on narrower windows the camera steps back so the scene stays in frame. */
export const fitWide = (w: number, h: number) =>
  w <= 899
    ? Math.min(1.06, Math.max(0.78, 0.52 / (w / h))) // stacked: framed for a phone with a margin; tablets come closer
    : Math.max(1, 1.6 / (w / h)) * (w < 1280 ? 1 + ((1280 - w) / 1280) * 0.5 : 1)
/** ...and below 1280 px the text column takes more of the width, so the scene moves a little further right. */
/** On tablets the stacked window is wider than tall, so the scene sits a little lower, clear of the navigation. */
export const shiftNarrowY = (w: number, h: number) => (w <= 899 ? Math.max(0, w / h - 0.46) * 0.12 : 0)
export const shiftWide = (w: number) => (w <= 899 || w >= 1280 ? 0 : ((1280 - w) / 1280) * 0.15)

export const cam = (tx: number, ty: number, tz: number, dist: number, polar: number, az: number, offX: number, offY: number): Cam => ({ tx, ty, tz, dist, polar, az, offX, offY })

export const GRID_VS = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`
export const GRID_FS = /* glsl */ `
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

export function createStage(canvas: HTMLCanvasElement) {
  let renderer: THREE.WebGLRenderer
  try {
    if (new URLSearchParams(location.search).has('nogl')) throw new Error('nogl')
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    document.documentElement.classList.add('no-gl')
    return null
  }
  const dpr = Math.min(devicePixelRatio, stacked() ? 1.5 : 1.75)
  renderer.setPixelRatio(dpr)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.5
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 900)
  const sun = new THREE.DirectionalLight(0xffffff, 1.7)
  sun.position.set(-22, 34, 26)
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x2b2d32, 0.55))
  const gridMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uCenter: { value: new THREE.Vector2(-3, 0) }, uRadius: { value: 66 } },
    vertexShader: GRID_VS, fragmentShader: GRID_FS, transparent: true, depthWrite: false,
  })
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), gridMat)
  grid.rotation.x = -Math.PI / 2
  scene.add(grid)

  const size = { W: 0, H: 0 }
  const resize = () => {
    size.W = innerWidth; size.H = innerHeight
    renderer.setSize(size.W, size.H, false)
    camera.aspect = size.W / size.H
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize', resize)
  const placeCam = (c: Cam) => {
    const pol = THREE.MathUtils.degToRad(c.polar), az = THREE.MathUtils.degToRad(c.az)
    const d = c.dist * fitWide(size.W, size.H)
    camera.position.set(c.tx + d * Math.sin(pol) * Math.sin(az), c.ty + d * Math.cos(pol), c.tz + d * Math.sin(pol) * Math.cos(az))
    camera.lookAt(c.tx, c.ty, c.tz)
    camera.setViewOffset(size.W, size.H, -(c.offX + (c.offX ? shiftWide(size.W) : 0)) * size.W, -(c.offY + (c.offY ? shiftNarrowY(size.W, size.H) : 0)) * size.H, size.W, size.H)
  }
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 }
  addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5 }, { passive: true })
  return { renderer, scene, camera, gridMat, size, placeCam, ptr, dpr }
}
