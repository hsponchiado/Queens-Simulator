export const SPEED = 95,
  SLIDE_SPEED = 10.5,
  LANDING_SPEED = 12.5,
  EYE = 1.57,
  CROUCH_DROP = 0.6

// Tindall's pitch is rotated relative to the world axes. Both simulation and
// rendering use the same field frame, even when the server has no Three.js.
export const tindall = { x: -240.94, z: -75.62, angle: Math.atan2(96.87, 24.25) }
const a = Math.cos(tindall.angle),
  b = Math.sin(tindall.angle)
export function world(u, v) {
  return [tindall.x + a * u - b * v, tindall.z + b * u + a * v]
}
export function insideArena(x, z) {
  x -= tindall.x
  z -= tindall.z
  return Math.abs(a * x + b * z) <= 51 && Math.abs(a * z - b * x) <= 27.5
}

export const cover = []
function add(u, v, w, d, h, kind = 'wall') {
  cover.push({ u, v, w, d, h, kind })
}
// Open-backed forts, with low parapets for crouching between the towers.
for (const s of [-1, 1]) {
  for (const t of [-1, 1]) {
    const u = 32 * s,
      v = 14 * t
    add(u, v, 1.35, 8, 1.27)
    for (const side of [-1, 1]) {
      add(u, v + side * 5, 2.1, 2.1, 2.65, 'tower')
      add(u + s * 4, v + side * 5, 6, 1.3, 1.38)
    }
    add(15 * s, 20 * t, 7, 1.4, 1.32)
    add(10 * s, 8 * t, 1.5, 6, 1.22)
    add(23 * s, 4 * t, 4, 1.3, 1.33)
  }
  add(43 * s, 0, 1.5, 7, 1.4)
  add(s * 5, 0, 4, 1.65, 1.28)
  add(4 * s, -9 * s, 1.3, 1.3, 2, 'snowman')
}

export function coverAt(x, z, radius = 0) {
  x -= tindall.x
  z -= tindall.z
  const u = a * x + b * z,
    v = a * z - b * x
  if (Math.abs(u) > 51 + radius || Math.abs(v) > 27.5 + radius) return 0
  let height = 0
  for (const c of cover) {
    if (Math.abs(u - c.u) <= c.w / 2 + radius && Math.abs(v - c.v) <= c.d / 2 + radius)
      height = Math.max(height, c.h)
  }
  return height
}
