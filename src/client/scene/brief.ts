// Contact: an empty stage waiting for a brief. A dashed box marks the space, and a 3D cursor, like the one in a
// modelling tool, follows the pointer across the floor.
import * as THREE from 'three'
import { dashedBox, clamp01, eO } from './clay'

export function createBrief() {
  const group = new THREE.Group()
  const MAG = new THREE.Color('#F23DBE')
  const dashMat = new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.5, gapSize: 0.34, transparent: true, opacity: 0, depthWrite: false })
  const box = dashedBox(new THREE.Vector3(-8, 0.02, -5.5), new THREE.Vector3(8, 10, 5.5), dashMat)
  group.add(box)
  const dims = (a: THREE.Vector3, b: THREE.Vector3) => {
    const d = new THREE.Vector3().subVectors(b, a).normalize().multiplyScalar(0)
    const n = new THREE.Vector3(0, 0.36, 0)
    const pts = [a, b, a.clone().sub(n), a.clone().add(n), b.clone().sub(n), b.clone().add(n)].map((p) => p.clone().add(d))
    return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }))
  }
  const top = dims(new THREE.Vector3(-8, 11.2, 0), new THREE.Vector3(8, 11.2, 0))
  group.add(top)

  // The 3D cursor: a ring, half magenta and half white, with a cross through it.
  const cursor = new THREE.Group()
  const ringW = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.22, 48, 1, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: THREE.DoubleSide, transparent: true }))
  const ringM = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.22, 48, 1, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: MAG, toneMapped: false, side: THREE.DoubleSide, transparent: true }))
  const cross = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints([[-2, 0, 0], [-0.55, 0, 0], [0.55, 0, 0], [2, 0, 0], [0, -2, 0], [0, -0.55, 0], [0, 0.55, 0], [0, 2, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z))),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }),
  )
  cursor.add(ringW, ringM, cross)
  cursor.rotation.x = -Math.PI / 2
  cursor.position.set(5, 0.05, 3)
  group.add(cursor)

  const target = new THREE.Vector3(5, 0.05, 3)
  let built = 0
  const tagAt = new THREE.Vector3(0, 12, 0)
  return {
    group,
    set(b: number) { built = b },
    /** Where the pointer meets the floor, in the act's own coordinates. */
    point(p: THREE.Vector3) {
      target.set(THREE.MathUtils.clamp(p.x, -16, 16), 0.05, THREE.MathUtils.clamp(p.z, -12, 12))
    },
    tick(time: number, still: boolean) {
      group.visible = built > 0.001
      const b = eO(clamp01(built))
      dashMat.opacity = 0.75 * b
      ;(top.material as THREE.LineBasicMaterial).opacity = 0.6 * b
      cursor.position.lerp(target, still ? 1 : 0.12)
      cursor.rotation.z = still ? 0 : time * 0.6
      cursor.scale.setScalar(0.2 + 0.8 * b)
      for (const m of [ringW.material, ringM.material, cross.material] as THREE.Material[]) m.opacity = b
    },
    tags(el: HTMLElement) {
      return [{ el, obj: group as THREE.Object3D, at: tagAt, op: () => eO(clamp01(built)) }]
    },
  }
}
