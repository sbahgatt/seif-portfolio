// Ramses, the agent, as a 3D object. How it appears, in four beats:
//   1. data points gather into a slow swirling disc behind where the head will be (where the sun disc ends up);
//   2. they stream in and land on the surface, from the base up;
//   3. the shape is traced in glowing contour slices, and the clay fills in behind an uneven, glowing edge;
//   4. it wakes: the eyes and the cobra light up, a rim of light runs over it, and the sun disc of Ra behind
//      the head spins into place as a small network with signals running along it (the agent at work).
import * as THREE from 'three'
import { STRIPES, type PharaohMesh } from './pharaoh-geometry'

const MAG_SRGB = new THREE.Vector3(0.949, 0.239, 0.745) // #F23DBE, for shaders that write sRGB directly
export const BUST = { bottom: -1.8, top: 1.0 }

export type Pharaoh = {
  group: THREE.Group
  /** 0 to 1: the cloud gathers, streams in, the bust is traced and filled, then it wakes. */
  set(v: number): void
  tick(time: number): void
  dispose(): void
}

export function loadPharaohMesh(step: number): Promise<PharaohMesh> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('./pharaoh-worker.ts', import.meta.url), { type: 'module' })
    w.onmessage = (e: MessageEvent<PharaohMesh>) => { resolve(e.data); w.terminate() }
    w.onerror = (e) => { reject(e); w.terminate() }
    w.postMessage({ step })
  })
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x) }
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)

const NOISE = /* glsl */ `
float rHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(rHash(i), rHash(i + vec3(1, 0, 0)), f.x), mix(rHash(i + vec3(0, 1, 0)), rHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(rHash(i + vec3(0, 0, 1)), rHash(i + vec3(1, 0, 1)), f.x), mix(rHash(i + vec3(0, 1, 1)), rHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`
const SUN_Y = 0.42
const H0 = BUST.bottom.toFixed(2), HS = (1 / (BUST.top - BUST.bottom)).toFixed(4)

export function createPharaoh(m: PharaohMesh, pixelRatio: number): Pharaoh {
  const group = new THREE.Group()
  const u = {
    uScan: { value: 0 }, // 0..1: contour slices traced up the bust
    uFill: { value: 0 }, // 0..1: the clay filled in
    uWake: { value: 0 }, // 0..1: eyes, cobra, rim light, ring
    uFly: { value: 0 }, // 0..1: the points streaming in
    uOpacity: { value: 0 },
    uTime: { value: 0 },
    uSize: { value: 22 * pixelRatio },
    uMag: { value: MAG_SRGB },
  }

  // --- the clay bust ---------------------------------------------------------------------------
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(m.positions, 3))
  geo.setAttribute('normal', new THREE.BufferAttribute(m.normals, 3))
  geo.setAttribute('glow', new THREE.BufferAttribute(m.glow, 1))
  geo.setAttribute('inlay', new THREE.BufferAttribute(m.inlay, 1))
  geo.setAttribute('ao', new THREE.BufferAttribute(m.ao, 1))
  geo.setAttribute('cloth', new THREE.BufferAttribute(m.cloth, 1))
  geo.setIndex(new THREE.BufferAttribute(m.indices, 1))
  geo.computeBoundingSphere()
  const mat = new THREE.MeshStandardMaterial({ color: '#B4B7BE', roughness: 0.56, metalness: 0.02, envMapIntensity: 0.8, side: THREE.DoubleSide })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uScan: u.uScan, uFill: u.uFill, uWake: u.uWake, uTime: u.uTime })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
attribute float glow;
attribute float inlay;
attribute float ao;
attribute float cloth;
varying float vCloth;
varying float vGlow;
varying float vInlay;
varying float vAo;
varying vec3 vObj;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vGlow = glow;
vInlay = inlay;
vAo = ao;
vCloth = cloth;
vObj = position;`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uScan, uFill, uWake, uTime;
varying float vGlow;
varying float vInlay;
varying float vAo;
varying float vCloth;
varying vec3 vObj;
const vec3 MAG = vec3(0.888, 0.047, 0.515);
${NOISE}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
float hN = (vObj.y - ${H0}) * ${HS};
float nz = rNoise(vObj * 4.5) * 0.65 + rNoise(vObj * 11.0) * 0.35;
float fillAt = hN * 0.78 + nz * 0.22;            // where the clay front reaches: uneven, not a flat cut
float filled = uFill * 1.04 - fillAt;              // > 0 once filled
float slice = smoothstep(0.74, 0.9, fract(vObj.y * 8.0)) * (1.0 - smoothstep(0.96, 1.0, fract(vObj.y * 8.0)));
bool traced = hN < uScan && slice > 0.02;
if (filled < 0.0 && !traced) discard;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float fres = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.6);
if (filled < 0.0) {
  // a contour slice, ahead of the clay: pure light, brightest at the scan front
  float front = 1.0 - smoothstep(0.0, 0.08, uScan - hN);
  diffuseColor.rgb = vec3(0.0);
  totalEmissiveRadiance = mix(vec3(0.95, 0.72, 0.9), MAG, 0.55) * (0.55 + 1.6 * front) * slice;
} else {
  float edge = 1.0 - smoothstep(0.0, 0.03, filled);
  float sweepY = mix(-0.2, 1.2, fract(uTime * 0.07));
  float idle = uWake * (1.0 - smoothstep(0.0, 0.012, abs(hN - sweepY))) * 0.22;
  float flash = sin(clamp(uWake, 0.0, 1.0) * 3.14159);
  float eyes = vInlay * uWake * (0.75 + 0.25 * sin(uTime * 1.6));
  // the headcloth's painted stripes: clay and graphite
  float band = smoothstep(-0.08, 0.08, sin(vObj.y * ${STRIPES.toFixed(1)}));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04, 0.052, 0.085), vCloth * band * 0.9);
  diffuseColor.rgb = mix(diffuseColor.rgb, MAG, vGlow * 0.6);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02, 0.02, 0.025), vInlay);
  diffuseColor.rgb *= mix(0.28, 1.0, vAo);
  totalEmissiveRadiance += MAG * (edge * 2.6 + idle + fres * (0.16 + 0.55 * flash) * uWake + vGlow * (0.2 + 0.75 * uWake) + eyes * 1.5);
  if (!gl_FrontFacing) { diffuseColor.rgb = vec3(0.035, 0.036, 0.042); totalEmissiveRadiance = MAG * (0.12 + edge * 1.8); }
}`)
  }
  mat.customProgramCacheKey = () => 'ramses-bust-v2'
  const bust = new THREE.Mesh(geo, mat)
  group.add(bust)

  // --- the data points: they gather, then stream in and land on the surface ---------------------
  const nv = m.positions.length / 3
  const stride = Math.max(1, Math.round(nv / 18000))
  const count = Math.floor(nv / stride)
  const pp = new Float32Array(count * 3), ps = new Float32Array(count * 3), pr = new Float32Array(count)
  const v3 = new THREE.Vector3()
  for (let i = 0, j = 0; i < count; i++, j += stride) {
    pp.set(m.positions.subarray(j * 3, j * 3 + 3), i * 3)
    pr[i] = Math.random()
    // a start point in a disc behind the head, where the sun disc will be: denser towards its rim
    const a = Math.random() * Math.PI * 2, r = 1.25 + Math.sqrt(Math.random()) * 1.05
    v3.set(Math.cos(a) * r, Math.sin(a) * r + SUN_Y, -0.95 + (Math.random() - 0.5) * 0.35)
    ps.set([v3.x, v3.y, v3.z], i * 3)
  }
  const pgeo = new THREE.BufferGeometry()
  pgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3))
  pgeo.setAttribute('start', new THREE.BufferAttribute(ps, 3))
  pgeo.setAttribute('rnd', new THREE.BufferAttribute(pr, 1))
  const pmat = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
uniform float uFly, uFill, uTime, uSize;
attribute vec3 start;
attribute float rnd;
varying float vA;
varying float vHot;
void main() {
  float hN = (position.y - ${H0}) * ${HS};
  float k = clamp((uFly - (hN * 0.55 + rnd * 0.3) * 0.62) / 0.38, 0.0, 1.0);   // this point's flight, 0 -> 1
  float e = 1.0 - pow(1.0 - k, 3.0);
  // while waiting, the point circles in the disc; in flight it spirals in
  float a = (1.0 - e) * (0.9 * rnd + uTime * 0.35) + e * 0.0;
  vec3 s = start;
  s.y -= ${SUN_Y.toFixed(2)};
  s.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * s.xy * (1.0 - 0.25 * k);
  s.y += ${SUN_Y.toFixed(2)};
  vec3 p = mix(s, position, e);
  p += vec3(sin(uTime * 0.9 + rnd * 40.0), cos(uTime * 0.8 + rnd * 31.0), sin(uTime * 0.7 + rnd * 23.0)) * 0.03 * (1.0 - e);
  vHot = k * (1.0 - k) * 4.0;
  // landed points fade as the clay reaches them
  vA = (0.25 + 0.45 * rnd + 0.3 * vHot) * (1.0 - smoothstep(-0.02, 0.06, uFill * 1.04 - hN * 0.9));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (0.55 + 0.45 * rnd + 0.45 * vHot) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: /* glsl */ `
uniform vec3 uMag;
uniform float uOpacity;
varying float vA;
varying float vHot;
void main() {
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5 || vA <= 0.001) discard;
  vec3 c = mix(vec3(0.86, 0.87, 0.92), uMag, clamp(0.15 + 0.7 * vHot, 0.0, 1.0));
  gl_FragColor = vec4(c, smoothstep(0.5, 0.15, r) * vA * uOpacity);
}`,
  })
  const cloud = new THREE.Points(pgeo, pmat)
  cloud.frustumCulled = false
  group.add(cloud)

  // --- the sun disc as a network --------------------------------------------------------------
  const sun = new THREE.Group()
  sun.position.set(0, SUN_Y, -0.95)
  group.add(sun)
  const OUT = 36, INN = 16, R1 = 1.62, R2 = 1.1
  const nodes: THREE.Vector3[] = []
  for (let i = 0; i < OUT; i++) { const a = (i / OUT) * Math.PI * 2; nodes.push(new THREE.Vector3(Math.cos(a) * R1, Math.sin(a) * R1, 0)) }
  for (let i = 0; i < INN; i++) { const a = (i / INN) * Math.PI * 2 + 0.11; nodes.push(new THREE.Vector3(Math.cos(a) * R2, Math.sin(a) * R2, 0.02)) }
  const edges: [number, number][] = []
  for (let i = 0; i < OUT; i++) edges.push([i, (i + 1) % OUT])
  for (let i = 0; i < INN; i++) edges.push([OUT + i, OUT + ((i + 1) % INN)])
  for (let i = 0; i < INN; i++) {
    const o = Math.round((i / INN) * OUT)
    edges.push([OUT + i, o % OUT])
    if (i % 2 === 0) edges.push([OUT + i, (o + 2) % OUT])
  }
  for (let i = 0; i < OUT; i += 4) edges.push([i, (i + 9) % OUT])
  const neighbours = nodes.map(() => [] as number[])
  for (const [a, b] of edges) { neighbours[a].push(b); neighbours[b].push(a) }

  // the lines draw themselves round the circle as the ring wakes (each vertex knows its angle)
  const lpos = new Float32Array(edges.length * 6), lang = new Float32Array(edges.length * 2)
  edges.forEach(([a, b], i) => {
    nodes[a].toArray(lpos, i * 6); nodes[b].toArray(lpos, i * 6 + 3)
    const ang = (n: THREE.Vector3) => (Math.atan2(n.y, n.x) / (Math.PI * 2) + 1.25) % 1
    lang[i * 2] = ang(nodes[a]); lang[i * 2 + 1] = ang(nodes[b])
  })
  const lgeo = new THREE.BufferGeometry()
  lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3))
  lgeo.setAttribute('ang', new THREE.BufferAttribute(lang, 1))
  const lmat = new THREE.ShaderMaterial({
    uniforms: { uDraw: { value: 0 }, uOpacity: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute float ang; varying float vAng; void main() { vAng = ang; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uDraw, uOpacity; varying float vAng; void main() { if (vAng > uDraw) discard; gl_FragColor = vec4(0.84, 0.85, 0.88, uOpacity); }`,
  })
  sun.add(new THREE.LineSegments(lgeo, lmat))

  const dotMat = (size: number, col: THREE.Vector3) => new THREE.ShaderMaterial({
    uniforms: { uSize: { value: size * pixelRatio }, uCol: { value: col }, uOpacity: { value: 0 } },
    transparent: true, depthWrite: false,
    vertexShader: `uniform float uSize; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uOpacity; void main() { float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(uCol, smoothstep(0.5, 0.32, r) * uOpacity); }`,
  })
  const ngeo = new THREE.BufferGeometry().setFromPoints(nodes)
  const nmat = dotMat(5, new THREE.Vector3(0.9, 0.91, 0.93))
  sun.add(new THREE.Points(ngeo, nmat))

  // signals: each runs along an edge, then picks a neighbour of the node it reached
  const PULSES = 11
  const pulses = Array.from({ length: PULSES }, (_, i) => {
    const a = (i * 7) % nodes.length
    return { a, b: neighbours[a][0], t: Math.random(), speed: 0.6 + Math.random() * 0.55 }
  })
  const spos = new Float32Array(PULSES * 3)
  const sgeo = new THREE.BufferGeometry()
  sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3))
  const smat = dotMat(9, MAG_SRGB)
  const signals = new THREE.Points(sgeo, smat)
  signals.frustumCulled = false
  sun.add(signals)

  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(R1 * 1.05, 72),
    new THREE.ShaderMaterial({
      uniforms: { uMag: { value: MAG_SRGB }, uOpacity: { value: 0 } }, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 uMag; uniform float uOpacity; varying vec2 vUv; void main() { float r = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(uMag, (0.03 + 0.12 * smoothstep(0.55, 1.0, r)) * smoothstep(1.0, 0.95, r) * uOpacity); }`,
    }),
  )
  disc.position.z = -0.03
  sun.add(disc)

  let ring = 0
  let last = 0
  return {
    group,
    set(v) {
      u.uOpacity.value = ease(v / 0.08) * (1 - ease((v - 0.8) / 0.12))
      u.uFly.value = ease((v - 0.04) / 0.46)
      u.uScan.value = ease((v - 0.22) / 0.3)
      u.uFill.value = ease((v - 0.36) / 0.42)
      u.uWake.value = ease((v - 0.76) / 0.22)
      ring = easeOut((v - 0.74) / 0.26)
      lmat.uniforms.uDraw.value = ring * 1.001
      lmat.uniforms.uOpacity.value = 0.34 * ring
      nmat.uniforms.uOpacity.value = ease((ring - 0.3) / 0.7)
      smat.uniforms.uOpacity.value = ease((ring - 0.6) / 0.4)
      disc.material.uniforms.uOpacity.value = ring
      sun.scale.setScalar(0.7 + 0.3 * ring)
    },
    tick(time) {
      const dt = Math.min(0.1, Math.max(0, time - last)); last = time
      u.uTime.value = time
      sun.rotation.z = time * 0.035 + (1 - ring) * 1.4
      for (let i = 0; i < PULSES; i++) {
        const p = pulses[i]
        p.t += dt * p.speed / nodes[p.a].distanceTo(nodes[p.b])
        if (p.t >= 1) {
          const options = neighbours[p.b].filter((n) => n !== p.a)
          p.a = p.b; p.b = options[(Math.random() * options.length) | 0]; p.t = 0
        }
        const A = nodes[p.a], B = nodes[p.b]
        spos[i * 3] = A.x + (B.x - A.x) * p.t
        spos[i * 3 + 1] = A.y + (B.y - A.y) * p.t
        spos[i * 3 + 2] = A.z + (B.z - A.z) * p.t + 0.01
      }
      sgeo.attributes.position.needsUpdate = true
    },
    dispose() {
      group.traverse((o) => {
        const x = o as THREE.Mesh
        x.geometry?.dispose()
        const mm = x.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mm)) mm.forEach((q) => q.dispose()); else mm?.dispose()
      })
    },
  }
}
