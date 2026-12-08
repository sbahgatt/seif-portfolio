// 404: the empty stage, waiting for a brief.
import * as THREE from 'three'
import { gsap, reducedMotion } from '../common'
import { createStage, cam } from './stage'
import { createBrief } from './brief'

export function startLost() {
  const canvas = document.querySelector<HTMLCanvasElement>('.viewport')!
  const st = createStage(canvas)
  if (!st) return
  const { renderer, scene, gridMat, placeCam, ptr, camera, size } = st
  const brief = createBrief()
  scene.add(brief.group)
  const still = reducedMotion()
  const view = { canvas: 0, b: 0 }
  const C = cam(0, 4.6, 0, 60, 70, 30, 0.22, 0)
  const ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2()
  let cx = innerWidth * 0.7, cy = innerHeight * 0.6
  addEventListener('pointermove', (e) => { cx = e.clientX; cy = e.clientY }, { passive: true })
  gsap.ticker.add((time) => {
    canvas.style.opacity = view.canvas.toFixed(3)
    if (document.hidden) return
    brief.set(view.b)
    brief.tick(time, still)
    gridMat.uniforms.uOpacity.value = view.canvas
    gridMat.uniforms.uCenter.value.set(0, 0)
    ptr.sx += (ptr.x - ptr.sx) * 0.05; ptr.sy += (ptr.y - ptr.sy) * 0.05
    const c = { ...C }
    if (!still) { c.az += ptr.sx * 7; c.polar += ptr.sy * 3 }
    placeCam(c)
    ndc.set((cx / size.W) * 2 - 1, -(cy / size.H) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    if (ray.ray.intersectPlane(floor, hit)) brief.point(hit)
    renderer.render(scene, camera)
  })
  gsap.to(view, { canvas: 1, b: 1, duration: still ? 0 : 1.4, ease: 'power1.out' })
}
