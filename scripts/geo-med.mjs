// Clips Natural Earth land (public domain) to the Mediterranean and simplifies it.
// Usage: node scripts/geo-med.mjs <ne_50m_land.geojson> <out.json>
import { readFileSync, writeFileSync } from 'node:fs'

const [src, out] = process.argv.slice(2)
const BOX = { w: -8, e: 42.5, s: 24, n: 51.5 }
const TOL = 0.025

const clipEdge = (pts, inside, cut) => {
  const res = []
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]
    const ia = inside(a), ib = inside(b)
    if (ia && ib) res.push(b)
    else if (ia && !ib) res.push(cut(a, b))
    else if (!ia && ib) { res.push(cut(a, b)); res.push(b) }
  }
  return res
}
const lerpAt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const clip = (ring) => {
  let p = ring.slice(0, -1)
  p = clipEdge(p, (q) => q[0] >= BOX.w, (a, b) => lerpAt(a, b, (BOX.w - a[0]) / (b[0] - a[0])))
  p = clipEdge(p, (q) => q[0] <= BOX.e, (a, b) => lerpAt(a, b, (BOX.e - a[0]) / (b[0] - a[0])))
  p = clipEdge(p, (q) => q[1] >= BOX.s, (a, b) => lerpAt(a, b, (BOX.s - a[1]) / (b[1] - a[1])))
  p = clipEdge(p, (q) => q[1] <= BOX.n, (a, b) => lerpAt(a, b, (BOX.n - a[1]) / (b[1] - a[1])))
  return p
}
const perp = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const l = Math.hypot(dx, dy)
  if (l < 1e-12) return Math.hypot(p[0] - a[0], p[1] - a[1])
  return Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / l
}
const dp = (pts, tol) => {
  if (pts.length < 3) return pts
  let idx = 0, max = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const d = perp(pts[i], pts[0], pts[pts.length - 1])
    if (d > max) { max = d; idx = i }
  }
  if (max <= tol) return [pts[0], pts[pts.length - 1]]
  const l = dp(pts.slice(0, idx + 1), tol), r = dp(pts.slice(idx), tol)
  return l.slice(0, -1).concat(r)
}
const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1] } return s / 2 }

const geo = JSON.parse(readFileSync(src, 'utf8'))
const rings = []
for (const f of geo.features) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const poly of polys) {
    const outer = clip(poly[0])
    if (outer.length < 3) continue
    let s = dp(outer.concat([outer[0]]), TOL).slice(0, -1)
    if (s.length < 3 || Math.abs(area(s)) < 0.02) continue
    rings.push(s.map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]))
  }
}
writeFileSync(out, JSON.stringify({ box: BOX, rings }))
console.log('rings', rings.length, 'points', rings.reduce((n, r) => n + r.length, 0))
