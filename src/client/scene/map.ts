// About: the Mediterranean in clay, built from east to west, with the route Cairo → Lyon in magenta and
// the next stop, Paris, dashed. The business version has no next stop (next: false): it ends in Lyon.
import * as THREE from 'three'
import med from './med.json'
import { clay, seam, clamp01, eIO, eO } from './clay'

const LON0 = 16, LAT0 = 39.5
const K = Math.cos((LAT0 * Math.PI) / 180)
const px = (lon: number) => (lon - LON0) * K
const pz = (lat: number) => -(lat - LAT0)

type Place = 'cairo' | 'lyon' | 'paris'
const PLACES: Record<Place, [number, number]> = { cairo: [31.24, 30.04], lyon: [4.83, 45.76], paris: [2.35, 48.86] }
const LAND_DEPTH = 0.32, BEVEL = 0.06
const LAND_TOP = LAND_DEPTH + BEVEL * 2

// Up the Nile delta, the sea crossing, then up the Rhône. Heights are above the land surface.
const ROUTE: [number, number, number][] = [
  [31.24, 30.04, 0.04], [30.7, 30.85, 0.22], [29.4, 31.75, 0.5], [27.6, 32.6, 0.85], [25.5, 33.6, 1.15], [21.0, 34.9, 1.5], [16.5, 36.0, 1.5],
  [12.0, 37.25, 1.25], [9.7, 38.55, 1.0], [7.6, 41.2, 0.7], [5.6, 42.9, 0.3], [5.0, 43.38, 0.06],
  [4.63, 43.68, 0.04], [4.81, 43.95, 0.04], [4.75, 44.56, 0.04], [4.89, 44.93, 0.04], [4.87, 45.52, 0.04],
  [4.83, 45.76, 0.04],
]

export function createMap(originX: number, next = true) {
  const group = new THREE.Group()
  const inner = new THREE.Group()
  // centre the map on the route
  inner.position.set(-px(17), 0, -pz(40))
  group.add(inner)
  const S = seam([-1, 0, 0], -30, [originX, 0, 0])
  // the plate is cut a little inside its edges, with round corners: a clay tablet
  const land = clay('#B9BBC0', S, { glow: 1.2, tablet: [originX + 0.2, 2.2, 18.6, 12.9, 4.5] })

  const shapes = (med.rings as [number, number][][]).map((ring) => {
    const s = new THREE.Shape()
    ring.forEach(([lo, la], i) => (i ? s.lineTo(px(lo), la - LAT0) : s.moveTo(px(lo), la - LAT0)))
    s.closePath()
    return s
  })
  const landGeo = new THREE.ExtrudeGeometry(shapes, {
    depth: LAND_DEPTH, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: 0.06, bevelSegments: 2, curveSegments: 1,
  })
  landGeo.rotateX(-Math.PI / 2)
  landGeo.translate(0, BEVEL, 0)
  inner.add(new THREE.Mesh(landGeo, land))

  const MAG = new THREE.Color('#F23DBE')
  const routeCurve = new THREE.CatmullRomCurve3(ROUTE.map(([lo, la, h]) => new THREE.Vector3(px(lo), LAND_TOP + h, pz(la))), false, 'centripetal')
  const SEG = 320
  const routeGeo = new THREE.TubeGeometry(routeCurve, SEG, 0.08, 6)
  const routeMat = new THREE.MeshBasicMaterial({ color: MAG, toneMapped: false })
  inner.add(new THREE.Mesh(routeGeo, routeMat))
  const perSeg = routeGeo.index!.count / SEG
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), routeMat)
  inner.add(head)

  // Lyon → Paris: dashed, it's the next stop.
  const at = (p: Place, h = LAND_TOP) => new THREE.Vector3(px(PLACES[p][0]), h, pz(PLACES[p][1]))
  const nextCurve = new THREE.QuadraticBezierCurve3(at('lyon', LAND_TOP + 0.05), at('lyon', LAND_TOP + 1.4).lerp(at('paris'), 0.5).setY(LAND_TOP + 1.1), at('paris', LAND_TOP + 0.05))
  const dashMat = new THREE.LineDashedMaterial({ color: MAG, dashSize: 0.28, gapSize: 0.2, transparent: true, opacity: 0, depthWrite: false })
  const dash = new THREE.Line(new THREE.BufferGeometry().setFromPoints(nextCurve.getPoints(40)), dashMat)
  dash.computeLineDistances()
  if (next) inner.add(dash)

  // Pins: a stem and a bead.
  const pinMat = new THREE.MeshStandardMaterial({ color: '#2A2D33', roughness: 0.5 })
  const pinHot = new THREE.MeshBasicMaterial({ color: MAG, toneMapped: false })
  const pins = {} as Record<Place, THREE.Group>
  const places = (Object.keys(PLACES) as Place[]).filter((p) => next || p !== 'paris')
  for (const p of places) {
    const g = new THREE.Group()
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6), pinMat)
    stem.position.y = 0.65
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), p === 'paris' ? pinHot : pinMat)
    bead.position.y = 1.3
    g.add(stem, bead)
    g.position.copy(at(p))
    g.scale.y = 0.001
    inner.add(g)
    pins[p] = g
  }
  const tagAt = (p: Place) => at(p, LAND_TOP + 1.55)

  let built = 0
  const op = { cairo: 0, lyon: 0, paris: 0 }
  return {
    group,
    set(b: number) { built = b },
    tick(time: number, still: boolean) {
      group.visible = built > 0.001
      const land = clamp01(built * 1.6)
      S.uBuild.value = -22 + 46 * eIO(land)
      S.uSolid.value = land >= 1 ? 1 : 0
      const r = eIO(clamp01((built - 0.45) / 0.45))
      const segs = Math.round(SEG * r)
      routeGeo.setDrawRange(0, Math.floor(segs * perSeg / 3) * 3)
      head.visible = segs > 1
      head.position.copy(routeCurve.getPointAt(r))
      const n = clamp01((built - 0.88) / 0.12)
      dashMat.opacity = 0.95 * n
      pins.cairo.scale.y = Math.max(0.001, eO(clamp01((built - 0.3) / 0.15)))
      pins.lyon.scale.y = Math.max(0.001, eO(clamp01((built - 0.85) / 0.12)))
      if (pins.paris) pins.paris.scale.y = Math.max(0.001, eO(n))
      op.cairo = pins.cairo.scale.y
      op.lyon = pins.lyon.scale.y
      op.paris = n
    },
    tags(el: Partial<Record<Place, HTMLElement>>) {
      return places.filter((p) => el[p]).map((p) => ({ el: el[p]!, obj: inner as THREE.Object3D, at: tagAt(p), op: () => op[p] }))
    },
  }
}
