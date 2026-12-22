import { gaels } from './fields.js'
import { batch, paint, white } from './mesh.js'
import { bowl, bank, depth, south, seats, obstacles, rearRails, cornerCut, pavilion } from './westPlan.js'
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
  c.fillStyle = '#d1a84f'
  c.font = 'bold italic 2.75px Arial'
  for (const side of [-1, 1]) {
    c.save()
    c.rotate(side < 0 ? Math.PI : 0)
    c.fillText('HAND FIELD', 22, 71)
    c.fillText('Cha Gheill', -22, -71)
    c.restore()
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

  const { x: cx, z: cz, halfWidth: w, halfLength: d, rows, run, rise } = bowl
  field.quad(
    [cx - w, -depth, cz + d],
    [cx + w, -depth, cz + d],
    [cx + w, -depth, cz - d],
    [cx - w, -depth, cz - d],
    white,
  )
  field.mesh(scene, paint(1216, turf, 2336)).castShadow = false
  const { cube, rod } = solid
  const concrete = 0xc9c6bd
  function corners(offset, y) {
    const cut = offset * cornerCut
    return [
      [cx - w - offset, y, cz - d - offset],
      [cx + w + offset, y, cz - d - offset],
      [cx + w + offset, y, cz + d + offset - cut],
      [cx + w + offset - cut, y, cz + d + offset],
      [cx - w - offset + cut, y, cz + d + offset],
      [cx - w - offset, y, cz + d + offset - cut],
    ]
  }
  // Each half-step follows the same bevel as the walking surface at the south corners.
  for (let step = 0; step < 2 * rows; step++) {
    const start = (step * run) / 2
    const y = -depth + ((step + 0.5) * rise) / 2
    const inner = corners(start, y)
    const outer = corners(start + run / 2, y)
    const lower = corners(start, y - rise / 2)
    for (let i = 0; i < inner.length; i++) {
      const j = (i + 1) % inner.length
      solid.quad(inner[i], inner[j], outer[j], outer[i], step % 2 ? 0xc1c2be : 0xd6d7cf)
      solid.quad(lower[i], lower[j], inner[j], inner[i], 0xaeb4b6)
    }
  }
  const rim = corners(bank, 0)
  for (const side of [-1, 1]) {
    const a = side > 0 ? rim[2] : rim[5],
      b = side > 0 ? rim[3] : rim[4]
    solid.face([a, [a[0], 0, south.start], b], concrete)
    const along = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]
    solid.quad(along(0, 0.06), along(1, 0.06), along(1, 0.93), along(0, 0.93), navy)
    solid.quad(along(0, 0.91), along(1, 0.91), along(1, 0.99), along(0, 0.99), steel)
    for (let i = 0; i <= 8; i++) {
      const [x, , z] = along(i / 8, 0)
      cube(x, 0.49, z, 0.07, 0.99, 0.07, steel)
    }
  }
  // Ochre walking track surrounds the turf at field level.
  const apron = 1.7
  for (const side of [-1, 1]) {
    cube(cx + side * (w - apron / 2), -depth + 0.015, cz, apron, 0.025, 2 * d, 0xb98b54)
    cube(cx, -depth + 0.015, cz + side * (d - apron / 2), 2 * (w - apron), 0.025, apron, 0xb98b54)
  }
  lanePavilion(solid, glass, sign)
  southStand(solid, sign)
  for (const [x, z, width, length, side, end] of seats) {
    const span = end ? width : length
    const color = !end && Math.abs(z - cz) < 19 ? 0xe4b356 : 0xd2d8d8
    const part = (v, y, h, t, k) =>
      end
        ? cube(x, y, z + side * (v - length / 2), span, h, t, k)
        : cube(x + side * (v - bank / 2), y, z, t, h, span, k)
    for (let i = 0; i < rows; i++) {
      const v = (i + 0.5) * run,
        y = -depth + (i + 0.5) * rise
      part(v, y + 0.11, 0.2, 0.37, 0x89949c)
      part(v, y + 0.25, 0.11, 0.51, color)
    }
    part(0.05, -depth + 0.44, 0.9, 0.14, navy)
    part(0.05, -depth + 0.91, 0.055, 0.16, steel)
    // Guard rail at the rim, broken at each stair opening.
    for (let j = -2; j <= 2; j++) {
      const u = (j * (span - 0.12)) / 4
      if (end) cube(x + u, 0.5, z + (side * length) / 2, 0.068, 1, 0.068, steel)
      else cube(x + (side * bank) / 2, 0.5, z + u, 0.068, 1, 0.068, steel)
    }
    for (const y of [0.54, 1]) part(end ? length : bank, y, 0.06, 0.06, steel)
  }
  // Concourse entry stays open at midfield under the ticket canopy.
  sign('RICHARDSON STADIUM', -29.86, 4.72, cz, 23, 0.55, Math.PI / 2, '#dddcd2', '#102847')
  // West press box and the opposite sheltered concourse.
  for (let s of [-1, 1]) {
    const x = -90 + 56 * s
    for (let i = -24; i <= 24; i += 8)
      if (i || s < 0) {
        cube(x, 2.35, -184 + i, 0.36, 4.7, 0.36, steel)
        obstacles.push([x, -184 + i, 0.36, 0.36])
      }
    cube(x, 4.7, -184, 7, 0.42, 51, 0xe6e6dd)
    if (s === 1) {
      for (const side of [-1, 1]) {
        const z = cz + side * 15.2
        cube(x, 1.88, z, 5.4, 3.76, 18.8, 0xd1cec1)
        cube(x + 2.77, 1.83, z, 0.15, 1.2, 16, 0x203738)
        for (let i = -2; i <= 2; i++) glass.cube(x + 2.86, 1.83, z + i * 3.15, 0.1, 1.03, 2.97, 0x56869d)
        obstacles.push([x, z, 5.4, 18.8])
      }
      for (const side of [-1, 1]) cube(x, 4.04, cz + side * 15.2, 7.8, 1.12, 18.8, 0xdeddd5)
      continue
    }
    cube(x, 6.6, -184, 6, 3.7, 50, 0xf1eee4)
    cube(x, 8.53, -184, 6.5, 0.18, 50.6, steel)
    for (let i = -6; i <= 6; i++) {
      glass.cube(x + 3, 6.3, -184 + i * 3.74, 0.14, 1.65, 3.49, 0x477592)
      cube(x + 3.09, 6.3, -184 + i * 3.74, 0.05, 0.065, 3.5, steel)
      for (let a of [-0.83, 0, 0.83]) cube(x + 3.09, 6.3, -184 + i * 3.74 + a, 0.05, 1.68, 0.055, steel)
    }
    sign(
      'R I C H A R D S O N   S T A D I U M',
      x + 3.12,
      7.78,
      -184,
      30,
      1.18,
      Math.PI / 2,
      '#e8e9e6',
      '#102847',
    )
  }
  // Low service buildings sit between the west car park and the tree line.
  for (const [z, length] of [
    [cz - 33, 24],
    [cz + 2, 37],
    [cz + 36, 22],
  ]) {
    cube(-168.2, 1.29, z, 7.6, 2.58, length, 0xaba9a2)
    cube(-168.2, 2.64, z, 8.04, 0.25, length + 0.45, 0x777b81)
    for (let v = -length / 2 + 3; v < length / 2 - 1; v += 6)
      glass.cube(-164.34, 1.45, z + v, 0.1, 1.32, 2.36, 0x566d79)
    obstacles.push([-168.2, z, 7.6, length])
  }
  for (let s of [-1, 1]) {
    const z = -184 + s * 50.3
    rod(-90, -depth, z + s * 1.2, 0.25, 2.2, red)
    rod(-90, 2 - depth, z + s * 1.2, 0.092, 1.09, gold)
    cube(-90, 3.05 - depth, z + s * 0.6, 0.14, 0.14, 1.35, gold)
    cube(-90, 3.05 - depth, z, 5.66, 0.14, 0.14, gold)
    obstacles.push([-90, z + s * 1.2, 0.55, 0.55])
    for (let a of [-1, 1]) {
      rod(-90 + a * 2.8, 3 - depth, z, 0.071, 9.6, gold)
      const X = -90 + a * 55,
        Z = -184 + s * 50
      obstacles.push([X, Z, 0.7, 0.7])
      rod(X, 0, Z, 0.35, 30, steel, 0.19)
      cube(X, 30, Z, 0.5, 3.15, 7, 0x344457)
      for (let i = -4; i <= 4; i++)
        for (let j = -1; j <= 1; j++) lights.cube(X - a * 0.35, 30 + j, Z + i * 0.76, 0.35, 0.75, 0.63, white)
      sign(
        'QUEEN’S   •   GAELS',
        -90 + a * 37.95,
        0.47 - depth,
        -184 + (s * d * 2.5) / 6,
        9,
        0.79,
        (-a * Math.PI) / 2,
      )
    }
  }
}

function lanePavilion(solid, glass, sign) {
  const { x, z, width, length } = pavilion
  const { cube } = solid
  const stone = 0xd4d1c5,
    fascia = 0xf0eee2,
    metal = 0x5d6872
  const base = -depth + 0.05
  cube(x, (base + 1.4) / 2, z, width, 1.4 - base, length, stone)
  cube(x, 1.45, z + 1.6, width + 0.8, 0.42, length + 3.3, fascia)
  cube(x, 1.69, z + 1.6, width - 0.18, 0.11, length + 2.3, 0xa8aca9)
  cube(x, 2.55, z - 3.3, width - 7.4, 1.84, 4.2, stone)
  cube(x, 3.53, z - 3.3, width - 6.8, 0.2, 4.75, fascia)
  for (let i = -10; i <= 10; i++) {
    const u = x + i * 2.67
    glass.cube(u, base + 1.85, z + length / 2 + 0.09, 2.46, 2.62, 0.14, 0x50819d)
    cube(u, base + 0.94, z + length / 2 + 0.17, 2.44, 0.08, 0.07, metal)
    for (const side of [-1, 1])
      glass.cube(u, 0.68, z + side * (length / 2 + 0.09), 2.43, 1.28, 0.14, 0x42677e)
    if (Math.abs(i) < 9) glass.cube(u, 2.62, z - 5.45, 2.37, 1.23, 0.12, 0x5b8396)
  }
  sign('L A N E   P A V I L I O N', x, 2.64, z - 5.53, 25, 0.69, Math.PI, '#f0eee2', '#19304c')
}

function southStand(solid, sign) {
  const { cube } = solid
  const { x } = bowl
  const { start, back, deck, stairs, stairWidth, width, drop, run } = south
  const steel = 0xa4b1bb,
    dark = 0x445564,
    navy = 0x132f5d
  function brace(a, b, y, t, z, r = 0.06) {
    solid.quad([a, y - r, z], [b, t - r, z], [b, t + r, z], [a, y + r, z], steel)
  }
  cube(x, -0.12, back - deck / 2, 2 * width, 0.24, deck, 0xcecdc2)
  for (let i = 0; i <= 16; i++) {
    const u = x - width + (i * width) / 8
    cube(u, -drop / 2, back - 0.18, 0.17, drop, 0.21, steel)
    cube(u, -drop + 0.06, back - 0.18, 0.62, 0.34, 0.69, 0xbab4a8)
    if (i < 16) {
      brace(u, u + width / 8, -drop + 0.35, -0.26, back - 0.16, 0.075)
      brace(u, u + width / 8, -0.26, -drop + 0.35, back - 0.16, 0.075)
    }
  }
  cube(x, -0.35, start + 0.35, 2 * width, 0.65, 0.25, dark)
  for (const [a, b] of rearRails) {
    cube(x + (a + b) / 2, 0.43, back, b - a, 0.86, 0.13, navy)
    cube(x + (a + b) / 2, 0.88, back, b - a, 0.065, 0.17, steel)
  }
  for (const side of [-1, 1]) {
    cube(x + side * width, 0.47, (start + back) / 2, 0.12, 0.95, deck, navy)
    const u = x + side * stairs
    for (let i = 0; i < 20; i++) {
      const v = back + ((i + 0.5) * run) / 20
      const y = (-(i + 0.5) * drop) / 20
      cube(u, y - 0.11, v, stairWidth, 0.22, run / 20, 0xc2c6c7)
      if (i % 4 === 0) cube(u, (y - drop) / 2, v, 0.18, y + drop, 0.18, dark)
    }
    for (const edge of [-1, 1]) {
      const X = u + (edge * stairWidth) / 2
      for (let i = 0; i <= 5; i++) cube(X, 0.5 - (i * drop) / 5, back + (i * run) / 5, 0.07, 1, 0.07, steel)
      for (const height of [0.48, 0.98])
        solid.quad(
          [X, height, back],
          [X, height - drop, back + run],
          [X, height - drop + 0.06, back + run],
          [X, height + 0.06, back],
          steel,
        )
    }
  }
  const z = back + 2.7
  cube(x, 6.25, z, 15, 7.4, 0.56, dark)
  cube(x, 6.25, z + 0.31, 14.75, 7.16, 0.08, 0xb5c0c6)
  for (let i = -3; i <= 3; i++) cube(x, 6.25 + i * 1.04, z + 0.37, 15, 0.09, 0.1, dark)
  for (let i = -6; i <= 6; i += 4) {
    cube(x + i, (9 - drop) / 2, z + 0.46, 0.18, 9 + drop, 0.18, steel)
    if (i === 6) continue
    for (let j = 0; j < 4; j++) {
      const bottom = -drop + j * 3
      brace(x + i, x + i + 4, bottom, bottom + 3, z + 0.46, 0.08)
      brace(x + i, x + i + 4, bottom + 3, bottom, z + 0.46, 0.08)
    }
  }
  obstacles.push([x, z, 14, 1.05])
  sign('QUEEN’S  GAELS', x, 8.36, z - 0.3, 14, 1.6, Math.PI)
  sign('HOME    00      15:00      00    GUEST', x, 5.28, z - 0.3, 14, 3, Math.PI, '#101a2a', '#ffcb4d')
}
