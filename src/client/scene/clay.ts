// The one material everything is made of: matte clay, cut by a moving plane with a magenta seam at the cut.
// The plane can sweep along any axis: up for objects, sideways for the map and the steps.
import * as THREE from 'three'

/** uSolid: 1 once the act is fully built; the inside faces are then dropped, so edges stay clean. */
export type Seam = { uBuild: { value: number }; uAxis: { value: THREE.Vector3 }; uOrigin: { value: THREE.Vector3 }; uSolid: { value: number } }

/** axis: the direction the cut moves in; origin: where 0 is (the act's place in the world). */
export const seam = (axis: [number, number, number] = [0, 1, 0], start = -1, origin: [number, number, number] = [0, 0, 0]): Seam => ({
  uBuild: { value: start },
  uAxis: { value: new THREE.Vector3(...axis).normalize() },
  uOrigin: { value: new THREE.Vector3(...origin) },
  uSolid: { value: 0 },
})

const MAG = '#F23DBE'

/** tablet: [cx, cz, halfX, halfZ, radius] in world units; anything outside that rounded rectangle is cut away
 *  (it turns the map into a clay tablet). */
export function clay(hex: string, s: Seam, opts: { glow?: number; offset?: boolean; tablet?: [number, number, number, number, number] } = {}) {
  const m = new THREE.MeshStandardMaterial({
    color: hex, roughness: 0.74, metalness: 0, side: THREE.DoubleSide,
    polygonOffset: opts.offset ?? true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  })
  // three.js caches programs by the onBeforeCompile source, which is the same for every clay material:
  // the glow and the tablet cut are baked into the shader text, so they must be part of the cache key.
  const key = `clay:${opts.glow ?? 1}:${opts.tablet?.join(',') ?? ''}`
  m.customProgramCacheKey = () => key
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBuild = s.uBuild
    sh.uniforms.uAxis = s.uAxis
    sh.uniforms.uOrigin = s.uOrigin
    sh.uniforms.uSolid = s.uSolid
    sh.uniforms.uSeam = { value: new THREE.Color(MAG) }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uAxis;\nuniform vec3 uOrigin;\nvarying float vH;\nvarying vec2 vXZ;')
      .replace('#include <project_vertex>', [
        '#include <project_vertex>',
        '#ifdef USE_INSTANCING',
        '  vec3 wpos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;',
        '#else',
        '  vec3 wpos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        '#endif',
        '  vH = dot(wpos - uOrigin, uAxis);',
        '  vXZ = wpos.xz;',
      ].join('\n'))
    const f = (n: number) => n.toFixed(2)
    const tb = opts.tablet
    const disc = tb
      ? `\n  { vec2 q = abs(vXZ - vec2(${f(tb[0])}, ${f(tb[1])})) - vec2(${f(tb[2] - tb[4])}, ${f(tb[3] - tb[4])});` +
        `\n    if (length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) > ${f(tb[4])}) discard; }`
      : ''
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uBuild;\nuniform float uSolid;\nuniform vec3 uSeam;\nvarying float vH;\nvarying vec2 vXZ;')
      .replace('void main() {', 'void main() {\n  if (vH > uBuild) discard;\n  if (uSolid > 0.5 && !gl_FrontFacing) discard;' + disc)
      .replace('#include <emissivemap_fragment>', [
        '#include <emissivemap_fragment>',
        '  if (!gl_FrontFacing) { diffuseColor.rgb *= 0.35; totalEmissiveRadiance += uSeam * 0.35; }',
        `  totalEmissiveRadiance += uSeam * smoothstep(0.18, 0.0, uBuild - vH) * ${(1.5 * (opts.glow ?? 1)).toFixed(2)};`,
      ].join('\n'))
  }
  return m
}

/** Rounded rectangle shape, centred. */
export function rrect(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** A bevelled slab, w × h, d deep along z, centred. */
export function slab(w: number, h: number, d: number, r: number, b: number) {
  const geo = new THREE.ExtrudeGeometry(rrect(w - 2 * b, h - 2 * b, Math.max(r - b, 0.02)), {
    depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8,
  })
  geo.translate(0, 0, -(d - 2 * b) / 2)
  return geo
}

/** Dashed outline of a box. */
export function dashedBox(min: THREE.Vector3, max: THREE.Vector3, mat: THREE.LineDashedMaterial) {
  const [x0, y0, z0] = min.toArray(), [x1, y1, z1] = max.toArray()
  const c = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]
  const idx = [0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5, 2, 6, 3, 7]
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(idx.flatMap((i) => c[i]), 3))
  const l = new THREE.LineSegments(g, mat)
  l.computeLineDistances()
  return l
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const eIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
export const eO = (x: number) => 1 - Math.pow(1 - x, 3)

/** Soft round shadow texture for contact shadows. */
let shadowTex: THREE.Texture | null = null
export function shadowPlane(w: number, d: number) {
  if (!shadowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, 'rgba(0,0,0,.62)'); grad.addColorStop(0.5, 'rgba(0,0,0,.26)'); grad.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128)
    shadowTex = new THREE.CanvasTexture(c)
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false }))
  m.rotation.x = -Math.PI / 2
  return m
}
