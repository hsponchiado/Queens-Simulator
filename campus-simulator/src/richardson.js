import { gaels } from './fields.js'
import { batch, paint, white } from './mesh.js'
import { stands, obstacles } from './westPlan.js'
import { randGen } from './map.js'
function turf(c) {
  c.scale(16, 16)
  c.translate(38, 73)
  const rnd = randGen(198)
  const rect = (x, z, w, d, k) => {
    c.fillStyle = k
    c.fillRect(x, z, w, d)
  }
  rect(-38, -73, 76, 146, '#367757')
  for (let i = -11; i < 11; i++) if (i % 2) rect(-29.7, i * 4.572, 59.4, 4.572, '#326d50')
  for (let i = 0; i < 290000; i++)
    rect(rnd() * 76 - 38, rnd() * 146 - 73, 0.08, 0.11, rnd() < 0.5 ? '#ffffff14' : '#000b1e20')
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const sign of [-1, 1]) {
    c.save()
    if (sign < 0) c.rotate(Math.PI)
    rect(-29.7, -68.6, 59.4, 18.3, '#11284e')
    for (const side of [-1, 1]) {
      c.save()
      c.translate(25 * side, -60)
      c.rotate(-side * 0.46)
      rect(-0.72, -12, 1.44, 24, '#b6223e')
      rect(-0.21, -12, 0.42, 24, '#ffc038')
      c.restore()
    }
    c.font = 'italic 1000 9px Arial'
    c.fillStyle = '#ffbd22'
    c.strokeStyle = '#b02136'
    c.lineWidth = 0.52
    c.strokeText('QUEEN’S', 0, -59, 40)
    c.fillText('QUEEN’S', 0, -59, 40)
    rect(-29.9, -68.9, 59.8, 0.34, 'white')
    rect(-30, -69, 0.32, 138, 'white')
    c.restore()
  }
  for (let i = -55; i <= 55; i++) {
    const z = i * 0.9144
    if (i % 5 === 0) rect(-29.7, z - 0.08, 59.4, 0.16, '#f8f6eb')
    for (const sign of [-1, 1]) {
      rect(sign * 10 - 0.35, z, 0.7, 0.1, 'white')
      rect(sign * 29 - 0.36, z, 0.72, 0.1, 'white')
      if ((55 - Math.abs(i)) % 10 === 0 && Math.abs(i) < 55) {
        c.save()
        c.translate(sign * 21, z)
        c.rotate((-sign * Math.PI) / 2)
        c.fillStyle = '#fff'
        c.font = 'bold 2.1px Arial'
        c.fillText(55 - Math.abs(i), 0, 0)
        c.restore()
      }
    }
  }
  c.rotate(Math.PI / 2)
  gaels(c, 0, 0, 14)
}
export function stadium({ scene, solid, glass, sign, lights }) {
  const navy = 0x122c55,
    gold = 0xffbc19,
    red = 0xc62841,
    steel = 0xb8c4cc
  const field = batch()
  field.quad([-128, 0.024, -111], [-52, 0.024, -111], [-52, 0.024, -257], [-128, 0.024, -257], white)
  field.mesh(scene, paint(1216, turf, 2336)).castShadow = false
  const { cube, rod } = solid
  for (const [x, z, w, d] of stands) {
    const side = w < d,
      dir = side ? Math.sign(x + 90) : Math.sign(z + 184),
      length = Math.max(w, d),
      depth = Math.min(w, d)
    const part = (u, y, v, a, b, h, k) =>
      side
        ? cube(x + dir * (v - depth / 2), y, z + u, h, b, a, k)
        : cube(x + u, y, z + dir * (v - depth / 2), a, b, h, k)
    part(0, 0.81, depth / 2, length, 1.62, depth, navy)
    const n = Math.round(length / 11),
      bay = length / n
    for (let row = 0; row < 14; row++) {
      const y = 1.65 + row * 0.34,
        v = 0.46 + row * 0.86
      part(0, y / 2, v, length, y, 0.87, 0xbfc4c5)
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) * bay - length / 2
        const colour = !side ? red : Math.abs(z + u + 184) < 19 ? gold : navy
        part(u, y + 0.16, v, bay - 1.12, 0.22, 0.55, colour)
        part(u, y + 0.37, v + 0.24, bay - 1.12, 0.44, 0.09, colour)
        part(u, y + 0.04, v - 0.37, bay - 0.9, 0.06, 0.08, steel)
      }
    }
    for (let u = -length / 2; u <= length / 2 + 0.1; u += bay) {
      for (let j = 0; j < 14; j += 2) part(u, 2.15 + 0.34 * j, 0.48 + 0.86 * j, 0.055, 1, 0.055, steel)
      part(u, 6.58, 12, 0.07, 1.4, 0.07, steel)
    }
    part(0, 6.1, 12, length, 0.9, 0.12, navy)
    part(0, 7.24, 12, length, 0.07, 0.08, steel)
    part(0, 6.84, 12, length, 0.06, 0.08, steel)
    part(0, 1.6, 0, length, 0.09, 0.13, steel)
  }
  // Frame the open east access with tricolour piers and a deep fascia.
  for (const s of [-1, 1]) {
    cube(-35.8, 3.6, -184 + s * 5, 1.5, 7.2, 1.8, navy)
    cube(-34.98, 3.6, -184 + s * 5, 0.18, 7.2, 0.22, gold)
    cube(-34.98, 3.6, -184 + s * 5.35, 0.18, 7.2, 0.38, red)
    for (let i = 0; i < 10; i++) cube(-34.8, 2.95, -184 + s * (9 + i * 6), 0.4, 5.9, 0.34, steel)
  }
  cube(-35.8, 6.6, -184, 2.5, 2.2, 19, navy)
  sign('RICHARDSON STADIUM', -34.49, 6.64, -184, 17, 1.75, Math.PI / 2)
  // West press box and the opposite sheltered concourse.
  for (let s of [-1, 1]) {
    const x = -90 + 51 * s
    for (let i = -24; i <= 24; i += 8) if (i || s < 0) cube(x, 4, -184 + i, 0.36, 8, 0.36, steel)
    cube(x, 8.1, -184, 7, 0.42, 51, 0xe6e6dd)
    if (s === 1) continue
    cube(x, 10, -184, 6, 3.7, 50, 0xf1eee4)
    cube(x, 11.93, -184, 6.5, 0.18, 50.6, steel)
    for (let i = -6; i <= 6; i++) {
      glass.cube(x + 3, 9.7, -184 + i * 3.74, 0.14, 1.65, 3.49, 0x477592)
      cube(x + 3.09, 9.7, -184 + i * 3.74, 0.05, 0.065, 3.5, steel)
      for (let a of [-0.83, 0, 0.83]) cube(x + 3.09, 9.7, -184 + i * 3.74 + a, 0.05, 1.68, 0.055, steel)
    }
    sign(
      'R I C H A R D S O N   S T A D I U M',
      x + 3.12,
      11.18,
      -184,
      30,
      1.18,
      Math.PI / 2,
      '#e8e9e6',
      '#102847',
    )
  }
  for (let s of [-1, 1]) {
    const z = -184 + s * 50.3
    rod(-90, 0, z + s * 1.2, 0.25, 2.2, red)
    rod(-90, 2, z + s * 1.2, 0.092, 1.09, gold)
    cube(-90, 3.05, z + s * 0.6, 0.14, 0.14, 1.35, gold)
    cube(-90, 3.05, z, 5.66, 0.14, 0.14, gold)
    obstacles.push([-90, z + s * 1.2, 0.55, 0.55])
    for (let a of [-1, 1]) {
      rod(-90 + a * 2.8, 3, z, 0.071, 9.6, gold)
      const X = -90 + a * 55,
        Z = -184 + s * 50
      rod(X, 0, Z, 0.35, 30, steel, 0.19)
      cube(X, 30, Z, 0.5, 3.15, 7, 0x344457)
      for (let i = -4; i <= 4; i++)
        for (let j = -1; j <= 1; j++) lights.cube(X - a * 0.35, 30 + j, Z + i * 0.76, 0.35, 0.75, 0.63, white)
      sign('QUEEN’S   •   GAELS', -90 + a * 38.39, 0.84, -184 + s * 28, 10, 1.1, (-a * Math.PI) / 2)
    }
  }
}
