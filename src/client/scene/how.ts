// "How I work": four tiles on the floor, one per step. A magenta path runs across them as you read, and the
// same small laptop goes from a dashed box (Brief) to lines (Design) to clay (Build) to finished (Ship).
import * as THREE from 'three'
import { clay, seam, slab, dashedBox, shadowPlane, clamp01, eIO, eO } from './clay'
import { drawLayout, canvasTexture } from './textures'

export function createHow(renderer: THREE.WebGLRenderer, originX: number) {
  const group = new THREE.Group()
  const tileSeam = seam([0, 0, 1], -99, [originX, 0, 0])
  const tileMat = clay('#B9BBC0', tileSeam)
  const S3 = seam([0, 1, 0], 0) // the Build tile's laptop, built over and over
  const buildMat = clay('#B9BBC0', S3, { glow: 1.4 })
  const shipSeam = seam([0, 1, 0], 99); shipSeam.uSolid.value = 1
  const shipMat = clay('#B9BBC0', shipSeam)
  const shipDark = clay('#8E9097', shipSeam)
  const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false })
  const dashMat = new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.3, gapSize: 0.22, transparent: true, opacity: 0.7, depthWrite: false })

  // Brief is the farthest tile, Ship the nearest: the work comes towards you, in the order you read it.
  const N = 4
  const xs = [-2.2, 2.2, -2.2, 2.2]
  const zs = [-16.5, -5.5, 5.5, 16.5]
  const tiles: THREE.Group[] = []
  const items: THREE.Object3D[] = []

  // A small laptop, as geometry, for each stage.
  const baseGeo = slab(4.8, 3.3, 0.22, 0.24, 0.06)
  const lidGeo = slab(4.8, 3.1, 0.14, 0.24, 0.04)
  const miniLaptop = (mat: THREE.Material | null, withScreen: THREE.Texture | null) => {
    const g = new THREE.Group()
    const base = mat ? new THREE.Mesh(baseGeo, mat) : new THREE.LineSegments(new THREE.EdgesGeometry(baseGeo, 28), lineMat)
    base.rotation.x = -Math.PI / 2; base.position.y = 0.11
    const hinge = new THREE.Group(); hinge.position.set(0, 0.22, -1.6); hinge.rotation.x = -0.26
    const lid = mat ? new THREE.Mesh(lidGeo, mat) : new THREE.LineSegments(new THREE.EdgesGeometry(lidGeo, 28), lineMat)
    lid.position.set(0, 1.55, -0.07)
    hinge.add(lid)
    if (withScreen) {
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.75), new THREE.MeshBasicMaterial({ map: withScreen, toneMapped: false }))
      scr.position.set(0, 1.58, 0.005)
      hinge.add(scr)
    }
    g.add(base, hinge)
    return g
  }

  const layout = canvasTexture(drawLayout(false), renderer)
  for (let i = 0; i < N; i++) {
    const t = new THREE.Group()
    t.position.set(xs[i], 0, zs[i])
    const slabMesh = new THREE.Mesh(slab(9, 9, 0.5, 0.7, 0.12), tileMat)
    slabMesh.rotation.x = -Math.PI / 2; slabMesh.position.y = 0.25
    t.add(slabMesh)
    const top = new THREE.Group(); top.position.y = 0.5
    t.add(top)
    let item: THREE.Object3D
    if (i === 0) {
      item = dashedBox(new THREE.Vector3(-2.6, 0.02, -2.2), new THREE.Vector3(2.6, 3.4, 1.9), dashMat)
    } else if (i === 1) {
      item = miniLaptop(null, null)
      const lay = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.75), new THREE.MeshBasicMaterial({ map: layout, toneMapped: false, transparent: true, opacity: 0.9 }))
      ;(item.children[1] as THREE.Group).add(lay); lay.position.set(0, 1.58, 0.005)
    } else if (i === 2) {
      item = miniLaptop(buildMat, null)
    } else {
      item = miniLaptop(shipMat, layout)
      ;(item as THREE.Group).traverse((o) => { if (o instanceof THREE.Mesh && o.geometry === baseGeo) o.material = shipDark })
    }
    item.rotation.y = -0.45
    top.add(item)
    const sh = shadowPlane(8, 6); sh.position.y = 0.51; t.add(sh)
    items.push(item)
    tiles.push(t)
    group.add(t)
  }

  // The path, across the tiles.
  const pts = [new THREE.Vector3(xs[0] + 5.9, 0.03, zs[0] - 8)]
  xs.forEach((x, i) => { pts.push(new THREE.Vector3(x + 5.9, 0.03, zs[i] - 2.5)); pts.push(new THREE.Vector3(x + 5.9, 0.03, zs[i] + 2.5)) })
  pts.push(new THREE.Vector3(xs[N - 1] + 5.9, 0.03, zs[N - 1] + 9))
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
  const SEG = 400
  const pathGeo = new THREE.TubeGeometry(curve, SEG, 0.11, 6)
  const pathMat = new THREE.MeshBasicMaterial({ color: '#F23DBE', toneMapped: false })
  const path = new THREE.Mesh(pathGeo, pathMat)
  group.add(path)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), pathMat)
  group.add(head)
  const perStep = (pathGeo.index!.count / SEG)

  let built = 0, progress = 0, shown = 0
  return {
    group,
    /** 0 → 1 as the section arrives. */
    set(b: number) { built = b },
    /** 0 → 1 as you read through the four steps. */
    setProgress(p: number) { progress = p },
    tick(time: number, still: boolean) {
      shown += (progress - shown) * (still ? 1 : 0.08)
      tileSeam.uBuild.value = -24 + 48 * eIO(built)
      tileSeam.uSolid.value = built >= 1 ? 1 : 0
      const reach = clamp01(shown) * built
      const segs = Math.round(SEG * reach)
      pathGeo.setDrawRange(0, Math.floor(segs * perStep / 3) * 3)
      head.visible = segs > 2 && segs < SEG - 2
      head.position.copy(curve.getPointAt(clamp01(reach)))
      head.scale.setScalar(1 + 0.18 * Math.sin(time * 5))
      for (let i = 0; i < N; i++) {
        const on = eO(clamp01((reach * (N + 0.4) - i - 0.2) * 1.6))
        tiles[i].position.y = on * 0.6
        items[i].visible = on > 0.02
        items[i].scale.setScalar((0.6 + 0.4 * on) * 1.3)
      }
      dashMat.opacity = 0.7 * built
      lineMat.opacity = 0.8 * built
      S3.uBuild.value = still ? 2.6 : 0.4 + ((time * 0.4) % 1) * 5.4
      if (!still) items[3].position.y = 0.4 + Math.sin(time * 1.1) * 0.15
      group.visible = built > 0.001
    },
  }
}
