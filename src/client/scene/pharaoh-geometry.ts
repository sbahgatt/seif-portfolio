// Ramses, the agent: a stylised bust of Ramses II, sculpted as a signed distance field and meshed with
// surface nets. Nothing here is traced from a photo; every part is a simple shape blended into the next.
// Units: roughly one unit from chin to brow. Face looks down +z, y is up.

const sqrt = Math.sqrt, abs = Math.abs, max = Math.max, min = Math.min, sin = Math.sin

function smin(a: number, b: number, k: number) {
  const h = max(k - abs(a - b), 0) / k
  return min(a, b) - h * h * k * 0.25
}
function smax(a: number, b: number, k: number) { return -smin(-a, -b, k) }

function ellipsoid(x: number, y: number, z: number, rx: number, ry: number, rz: number) {
  const k0 = sqrt((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2)
  const k1 = sqrt((x / (rx * rx)) ** 2 + (y / (ry * ry)) ** 2 + (z / (rz * rz)) ** 2)
  return (k0 * (k0 - 1)) / (k1 || 1e-9)
}

/** Distance to a segment a→b with a radius that goes from r1 at a to r2 at b. Returns [distance, t along]. */
function roundSeg(x: number, y: number, z: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r1: number, r2: number) {
  const pax = x - ax, pay = y - ay, paz = z - az
  const bax = bx - ax, bay = by - ay, baz = bz - az
  const h = Math.min(1, Math.max(0, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)))
  const dx = pax - bax * h, dy = pay - bay * h, dz = paz - baz * h
  return sqrt(dx * dx + dy * dy + dz * dz) - (r1 + (r2 - r1) * h)
}

function box(x: number, y: number, z: number, bx: number, by: number, bz: number, r: number) {
  const qx = abs(x) - bx + r, qy = abs(y) - by + r, qz = abs(z) - bz + r
  return sqrt(max(qx, 0) ** 2 + max(qy, 0) ** 2 + max(qz, 0) ** 2) + min(max(qx, max(qy, qz)), 0) - r
}

// ---------------------------------------------------------------------------------------------
// Parts. Each returns a distance; the main field blends them.

function face(x: number, y: number, z: number) {
  const ax = abs(x)
  let d = ellipsoid(x, y - 0.05, z + 0.05, 0.56, 0.8, 0.66) // skull and face mass
  d = smin(d, ellipsoid(x, y + 0.08, z - 0.2, 0.52, 0.58, 0.46), 0.12) // full cheeks
  d = smin(d, ellipsoid(x, y + 0.5, z - 0.27, 0.34, 0.2, 0.3), 0.14) // jaw and chin
  // eye sockets, carved; the eyeball set back; full upper and lower lids make the almond
  d = smax(d, -ellipsoid(ax - 0.215, y - 0.2, z - 0.64, 0.17, 0.09, 0.12), 0.03)
  d = smin(d, eyeball(x, y, z), 0.008)
  d = smin(d, ellipsoid(ax - 0.215, y - 0.252, z - 0.566, 0.165, 0.03, 0.066), 0.02)
  d = smin(d, ellipsoid(ax - 0.215, y - 0.152, z - 0.562, 0.15, 0.022, 0.058), 0.02)
  // brow: a raised cosmetic line following the arch
  d = smin(d, roundSeg(ax, y, z, 0.07, 0.32, 0.572, 0.22, 0.35, 0.53, 0.022, 0.022), 0.06)
  d = smin(d, roundSeg(ax, y, z, 0.22, 0.35, 0.53, 0.38, 0.305, 0.395, 0.022, 0.016), 0.06)
  // nose: bridge to tip, then the wings
  d = smin(d, roundSeg(x, y, z, 0, 0.24, 0.6, 0, -0.1, 0.79, 0.045, 0.085), 0.06)
  d = smin(d, ellipsoid(x, y + 0.13, z - 0.69, 0.16, 0.075, 0.1), 0.05)
  d = smax(d, -ellipsoid(ax - 0.06, y + 0.19, z - 0.74, 0.035, 0.022, 0.04), 0.015) // nostrils
  // mouth: two lips and a line between them, corners lifted a touch
  d = smin(d, ellipsoid(x, y + 0.31, z - 0.62, 0.17, 0.045, 0.07), 0.05)
  d = smin(d, ellipsoid(x, y + 0.392, z - 0.605, 0.14, 0.05, 0.07), 0.05)
  const lineY = -0.348 + 0.25 * x * x
  d = smax(d, -box(x, y - lineY, z - 0.68, 0.155, 0.006, 0.06, 0.004), 0.012)
  // ears, with a hollow
  d = smin(d, ellipsoid(ax - 0.59, y - 0.13, z - 0.06, 0.07, 0.2, 0.12), 0.05)
  d = smax(d, -ellipsoid(ax - 0.63, y - 0.13, z - 0.08, 0.035, 0.12, 0.07), 0.02)
  return d
}

/** The eyes: white stone with dark inlaid irises, as on many Egyptian statues, so they read as open. */
function eyeball(x: number, y: number, z: number) {
  return ellipsoid(abs(x) - 0.215, y - 0.2, z - 0.525, 0.14, 0.064, 0.085)
}

/** The kohl line that runs from each eye towards the temple. */
function kohl(x: number, y: number, z: number) {
  const ax = abs(x)
  return roundSeg(ax, y, z, 0.34, 0.205, 0.5, 0.46, 0.222, 0.33, 0.022, 0.016)
}

/** The band across the forehead. */
function band(x: number, y: number, z: number) {
  return ellipsoid(x, y - 0.55, z + 0.03, 0.645, 0.085, 0.735)
}

/** The nemes headcloth: a dome over the head, side panels to the shoulders, lappets onto the chest. */
function nemes(x: number, y: number, z: number) {
  const ax = abs(x)
  // the cloth over the head: a full dome, a little wider and higher than the skull
  let d = ellipsoid(x, y - 0.38, z + 0.06, 0.69, 0.6, 0.72)
  // the side panels: flaring from the temples to the shoulders, as deep as the head, edges rounded
  const top = 0.5, bot = -0.5, r = 0.09
  const t = Math.min(1, Math.max(0, (top - y) / (top - bot)))
  const outer = 0.66 + 0.44 * t
  const front = 0.03 - 0.16 * max(ax - 0.62, 0) // the cloth's face turns outwards as it widens
  const dx = ax - (outer - r), dz = max(z - (front - r), -0.62 + r - z), dy = max(y - top, bot - y)
  const panel = sqrt(max(dx, 0) ** 2 + max(dz, 0) ** 2 + max(dy, 0) ** 2) + min(max(dx, max(dz, dy)), 0) - r
  d = smin(d, panel, 0.16)
  // the lappets: the cloth's front ends, wide flat bands falling over the shoulders onto the chest
  const lt = Math.min(1, Math.max(0, (0.0 - y) / 1.5))
  const lappet = box(ax - (0.8 + 0.02 * lt), y + 0.74, z - (0.0 + 0.3 * lt * lt), 0.19, 0.8, 0.06, 0.05)
  d = smin(d, lappet, 0.08)
  // a shallow groove where each painted stripe meets the next
  const s = abs(sin(y * STRIPES))
  return d + 0.0035 * (s < 0.22 ? 1 - s / 0.22 : 0)
}
/** Stripes per unit of height, times 2π: the shader paints the cloth with the same frequency. */
export const STRIPES = 50

/** The cobra on the brow: the agent's watchful part, drawn in light. */
function uraeus(x: number, y: number, z: number) {
  let d = roundSeg(x, y, z, 0, 0.57, 0.69, 0, 0.71, 0.63, 0.04, 0.034) // body rising from the band
  const hz = z + 0.45 * (y - 0.76)
  d = smin(d, ellipsoid(x, y - 0.76, hz - 0.6, 0.1, 0.13, 0.03), 0.03) // hood, wide and flat
  d = smin(d, ellipsoid(x, y - 0.9, z + 0.45 * (y - 0.9) - 0.555, 0.045, 0.04, 0.06), 0.02) // head
  d = smin(d, roundSeg(x, y, z, 0, 0.62, 0.66, 0, 0.66, 0.32, 0.035, 0.03), 0.03) // coil over the band
  return d
}

function beard(x: number, y: number, z: number) {
  // runs from the chin down and slightly forward; ribbed like a plait; flat, flared end
  const ax0 = 0, ay0 = -0.56, az0 = 0.41, bx0 = 0, by0 = -1.16, bz0 = 0.54
  const dx = bx0 - ax0, dy = by0 - ay0, dz = bz0 - az0
  const L = sqrt(dx * dx + dy * dy + dz * dz)
  const ux = dx / L, uy = dy / L, uz = dz / L
  const px = x - ax0, py = y - ay0, pz = z - az0
  const t = px * ux + py * uy + pz * uz
  const qy = t - L / 2
  const ry = py - uy * t, rz = pz - uz * t
  const qz = sqrt(ry * ry + rz * rz) * Math.sign(rz || 1)
  const w = 0.1 + 0.025 * Math.min(1, Math.max(0, t / L))
  let d = box(x, qy, qz, w, L / 2, 0.085, 0.04)
  d += 0.01 * sin(t * 64)
  return d
}

function torso(x: number, y: number, z: number) {
  let d = roundSeg(x, y, z, 0, -0.45, -0.04, 0, -1.2, -0.06, 0.34, 0.38) // neck
  d = smin(d, roundSeg(abs(x), y, z, 0, -1.22, -0.04, 1.0, -1.42, -0.04, 0.32, 0.27), 0.4) // shoulders, sloping
  d = smin(d, box(x, y + 1.6, z - 0.0, 0.92, 0.32, 0.3, 0.26), 0.2) // chest
  return smax(d, -(y + 1.78), 0.02) // cut flat underneath
}

export function pharaohSDF(x: number, y: number, z: number) {
  let d = face(x, y, z)
  d = smin(d, nemes(x, y, z), 0.03)
  d = smin(d, band(x, y, z), 0.03)
  d = smin(d, uraeus(x, y, z), 0.02)
  d = smin(d, kohl(x, y, z), 0.03)
  d = smin(d, beard(x, y, z), 0.04)
  d = smin(d, torso(x, y, z), 0.06)
  return d
}

/** 1 where the surface is drawn in light (the cobra), else 0. */
export function glowAt(x: number, y: number, z: number) {
  const g = uraeus(x, y, z)
  return g < 0.02 ? 1 : g < 0.05 ? 1 - (g - 0.02) / 0.03 : 0
}

/** 1 on the striped headcloth, else 0 (the band, face and body stay plain). */
export function clothAt(x: number, y: number, z: number) {
  const n = nemes(x, y, z)
  let o = min(face(x, y, z), band(x, y, z))
  o = min(o, min(uraeus(x, y, z), min(beard(x, y, z), torso(x, y, z))))
  return Math.min(1, Math.max(0, (o - n) / 0.03 + 0.5))
}

/** 1 on the inlaid irises, else 0. */
export function inlayAt(x: number, y: number, z: number) {
  const r = sqrt((abs(x) - 0.215) ** 2 + ((y - 0.196) * 1.1) ** 2)
  return z > 0.56 && eyeball(x, y, z) < 0.015 ? (r < 0.043 ? 1 : r < 0.052 ? (0.052 - r) / 0.009 : 0) : 0
}

export const BOUNDS = { min: [-1.62, -1.86, -0.9], max: [1.62, 1.12, 0.92] } as const

export type PharaohMesh = { positions: Float32Array; normals: Float32Array; glow: Float32Array; inlay: Float32Array; ao: Float32Array; cloth: Float32Array; indices: Uint32Array }

/** Surface nets over the field: one vertex per cell that the surface crosses, one quad per crossing edge. */
export function meshPharaoh(step: number): PharaohMesh {
  const [x0, y0, z0] = BOUNDS.min, [x1, y1, z1] = BOUNDS.max
  const nx = Math.ceil((x1 - x0) / step) + 1, ny = Math.ceil((y1 - y0) / step) + 1, nz = Math.ceil((z1 - z0) / step) + 1
  const field = new Float32Array(nx * ny * nz)
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k)
  // Evaluate the field only near the surface: a block whose centre is far from it gets the sign alone.
  const B = 6, reach = Math.sqrt(3) * (B / 2) * step * 1.6
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
    const ei = min(bi + B, nx - 1), ej = min(bj + B, ny - 1), ek = min(bk + B, nz - 1)
    const c = pharaohSDF(x0 + ((bi + ei) / 2) * step, y0 + ((bj + ej) / 2) * step, z0 + ((bk + ek) / 2) * step)
    const far = abs(c) > reach
    for (let k = bk; k <= ek; k++) for (let j = bj; j <= ej; j++) for (let i = bi; i <= ei; i++) {
      field[at(i, j, k)] = far ? c : pharaohSDF(x0 + i * step, y0 + j * step, z0 + k * step)
    }
  }

  const cellVert = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1)
  const cell = (i: number, j: number, k: number) => i + (nx - 1) * (j + (ny - 1) * k)
  const pos: number[] = []
  const corners = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]]
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  const v = new Float32Array(8)
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0
    for (let c = 0; c < 8; c++) {
      const [a, b, e] = corners[c]
      v[c] = field[at(i + a, j + b, k + e)]
      if (v[c] < 0) mask |= 1 << c
    }
    if (mask === 0 || mask === 255) continue
    let sx = 0, sy = 0, sz = 0, n = 0
    for (const [a, b] of edges) {
      if ((v[a] < 0) === (v[b] < 0)) continue
      const t = v[a] / (v[a] - v[b])
      const ca = corners[a], cb = corners[b]
      sx += ca[0] + (cb[0] - ca[0]) * t; sy += ca[1] + (cb[1] - ca[1]) * t; sz += ca[2] + (cb[2] - ca[2]) * t
      n++
    }
    cellVert[cell(i, j, k)] = pos.length / 3
    pos.push(x0 + (i + sx / n) * step, y0 + (j + sy / n) * step, z0 + (k + sz / n) * step)
  }

  const idx: number[] = []
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return
    if (flip) idx.push(a, d, c, a, c, b); else idx.push(a, b, c, a, c, d)
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const inside = field[at(i, j, k)] < 0
    // edge along x from (i,j,k) to (i+1,j,k): shared by cells (i, j-1..j, k-1..k)
    if (i < nx - 1 && inside !== field[at(i + 1, j, k)] < 0) {
      quad(cellVert[cell(i, j - 1, k - 1)], cellVert[cell(i, j, k - 1)], cellVert[cell(i, j, k)], cellVert[cell(i, j - 1, k)], !inside)
    }
    if (j < ny - 1 && inside !== field[at(i, j + 1, k)] < 0) {
      quad(cellVert[cell(i - 1, j, k - 1)], cellVert[cell(i - 1, j, k)], cellVert[cell(i, j, k)], cellVert[cell(i, j, k - 1)], !inside)
    }
    if (k < nz - 1 && inside !== field[at(i, j, k + 1)] < 0) {
      quad(cellVert[cell(i - 1, j - 1, k)], cellVert[cell(i, j - 1, k)], cellVert[cell(i, j, k)], cellVert[cell(i - 1, j, k)], !inside)
    }
  }

  const positions = new Float32Array(pos)
  const normals = new Float32Array(positions.length)
  const glow = new Float32Array(positions.length / 3)
  const inlay = new Float32Array(positions.length / 3)
  const ao = new Float32Array(positions.length / 3)
  const cloth = new Float32Array(positions.length / 3)
  const e = step * 0.5
  for (let p = 0; p < positions.length; p += 3) {
    const x = positions[p], y = positions[p + 1], z = positions[p + 2]
    const gx = pharaohSDF(x + e, y, z) - pharaohSDF(x - e, y, z)
    const gy = pharaohSDF(x, y + e, z) - pharaohSDF(x, y - e, z)
    const gz = pharaohSDF(x, y, z + e) - pharaohSDF(x, y, z - e)
    const l = sqrt(gx * gx + gy * gy + gz * gz) || 1
    normals[p] = gx / l; normals[p + 1] = gy / l; normals[p + 2] = gz / l
    glow[p / 3] = glowAt(x, y, z)
    inlay[p / 3] = inlayAt(x, y, z)
    cloth[p / 3] = clothAt(x, y, z)
    // ambient occlusion: how much of the field closes in along the normal (eye sockets, under the nose and cloth)
    let occ = 0, w = 1
    for (const h of [0.03, 0.07, 0.13, 0.22]) {
      occ += w * max(0, h - pharaohSDF(x + normals[p] * h, y + normals[p + 1] * h, z + normals[p + 2] * h))
      w *= 0.6
    }
    ao[p / 3] = Math.min(1, Math.max(0, 1 - 3.2 * occ))
  }
  // Make every triangle face the way the field's gradient points, so lighting and culling agree.
  const indices = new Uint32Array(idx)
  for (let t = 0; t < indices.length; t += 3) {
    const a = indices[t] * 3, b = indices[t + 1] * 3, c = indices[t + 2] * 3
    const ux = positions[b] - positions[a], uy = positions[b + 1] - positions[a + 1], uz = positions[b + 2] - positions[a + 2]
    const vx = positions[c] - positions[a], vy = positions[c + 1] - positions[a + 1], vz = positions[c + 2] - positions[a + 2]
    const nx2 = uy * vz - uz * vy, ny2 = uz * vx - ux * vz, nz2 = ux * vy - uy * vx
    const dot = nx2 * (normals[a] + normals[b] + normals[c]) + ny2 * (normals[a + 1] + normals[b + 1] + normals[c + 1]) + nz2 * (normals[a + 2] + normals[b + 2] + normals[c + 2])
    if (dot < 0) { const tmp = indices[t + 1]; indices[t + 1] = indices[t + 2]; indices[t + 2] = tmp }
  }
  return { positions, normals, glow, inlay, ao, cloth, indices }
}
