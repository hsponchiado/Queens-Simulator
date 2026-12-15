import { gaels } from './fields.js'
import { batch, paint, white } from './mesh.js'
import { bowl, bank, depth, south, seats, obstacles } from './westPlan.js'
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
  // Nested rectangular terraces meet at the corners with no vertical drops.
  for (let step = 0; step < 2 * rows; step++) {
    const start = (step * run) / 2
    const y = -depth + ((step + 0.5) * rise) / 2
    const mid = start + run / 4
    for (const side of [-1, 1]) {
      const shade = step % 2 ? 0xc2c6c7 : 0xd6d9d8
      cube(cx + side * (w + mid), y - 0.15, cz, run / 2, 0.3, 2 * (d + start), shade)
      cube(cx, y - 0.15, cz + side * (d + mid), 2 * (w + start + run / 2), 0.3, run / 2, shade)
    }
  }
  southStand(solid, sign)
  for (const [x, z, width, length, side, end] of seats) {
    const raised = end && side === 1
    const rim = raised ? south.height : 0
    const span = end ? width : length
    const color = end ? red : Math.abs(z - cz) < 19 ? gold : navy
    const part = (v, y, h, t, k) =>
      end
        ? cube(x, y, z + side * (v - length / 2), span, h, t, k)
        : cube(x + side * (v - bank / 2), y, z, t, h, span, k)
    for (let i = 0; i < rows + (raised ? south.rows : 0); i++) {
      const v = (i + 0.5) * run,
        y = -depth + (i + 0.5) * rise
      part(v, y + 0.06, 0.38, 0.48, 0x485363)
      part(v, y + 0.25, 0.13, 0.51, color)
      part(v + 0.23, y + 0.46, 0.41, 0.08, color)
    }
    part(0.05, -depth + 0.44, 0.9, 0.14, navy)
    part(0.05, -depth + 0.91, 0.055, 0.16, steel)
    // Guard rail at the rim, broken at each stair opening.
    for (let j = -2; j <= 2; j++) {
      const u = (j * (span - 0.12)) / 4
      if (end) cube(x + u, rim + 0.5, z + (side * length) / 2, 0.068, 1, 0.068, steel)
      else cube(x + (side * bank) / 2, 0.5, z + u, 0.068, 1, 0.068, steel)
    }
    for (const y of [0.54, 1]) part(end ? length : bank, rim + y, 0.06, 0.06, steel)
  }
  // Frame the open east access with tricolour piers and a deep fascia.
  for (const s of [-1, 1]) {
    cube(-35.8, 3.6, -184 + s * 5, 1.5, 7.2, 1.8, navy)
    cube(-34.98, 3.6, -184 + s * 5, 0.18, 7.2, 0.22, gold)
    cube(-34.98, 3.6, -184 + s * 5.35, 0.18, 7.2, 0.38, red)
    obstacles.push([-35.8, -184 + s * 5, 1.5, 1.8])
  }
  cube(-35.8, 6.6, -184, 2.5, 2.2, 19, navy)
  sign('RICHARDSON STADIUM', -34.49, 6.64, -184, 17, 1.75, Math.PI / 2)
  // West press box and the opposite sheltered concourse.
  for (let s of [-1, 1]) {
    const x = -90 + 56 * s
    for (let i = -24; i <= 24; i += 8)
      if (i || s < 0) {
        cube(x, 2.35, -184 + i, 0.36, 4.7, 0.36, steel)
        obstacles.push([x, -184 + i, 0.36, 0.36])
      }
    cube(x, 4.7, -184, 7, 0.42, 51, 0xe6e6dd)
    if (s === 1) continue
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

// The south seats climb on exposed steelwork above the lawn.
function southStand(solid, sign) {
  const { cube } = solid
  const { x, halfWidth: w, rise, run } = bowl
  const { height: h, start, back, deck, stairs, stairWidth, rows } = south
  const steel = 0xa4b1bb,
    dark = 0x445564,
    navy = 0x132f5d
  function brace(a, b, y, t, z, r = 0.06) {
    solid.quad([a, y - r, z], [b, t - r, z], [b, t + r, z], [a, y + r, z], steel)
  }
  for (let i = 0; i < 2 * rows; i++) {
    const y = ((i + 0.5) * rise) / 2,
      v = ((i + 0.5) * run) / 2
    cube(x, y - 0.15, start + v, 2 * w, 0.3, run / 2, i % 2 ? 0xc2c6c7 : 0xd6d9d8)
  }
  // Dark soffit and stringers in the shade beneath the upper treads.
  const bottom = start + 0.8,
    top = back - deck + 0.12
  solid.quad([x - w, 0, bottom], [x + w, 0, bottom], [x + w, h - 0.38, top], [x - w, h - 0.38, top], 0x273444)
  for (let j = 1; j <= 7; j++) cube(x, j * 0.4 - 0.05, bottom + j * 0.94, 2 * w, 0.09, 0.13, dark)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const u = x + side * (w + 1.8 + i * 2.55)
      const base = h * (1 - (1.8 + i * 2.55) / 18)
      const z = back - 1
      solid.rod(u, base - 0.1, z, 0.055, 5.5, steel)
      solid.quad(
        [u, base + 3.2, z],
        [u + 0.87, base + 3.05, z - 0.18],
        [u + 0.87, base + 5.18, z - 0.18],
        [u, base + 5.33, z],
        [navy, 0xf2ad19, 0xb42239, navy][i],
      )
      obstacles.push([u, z, 0.15, 0.15])
    }
  }
  cube(x, h - 0.14, back - deck / 2, 2 * w, 0.28, deck, steel)
  for (let i = 0; i <= 16; i++) {
    const u = x - w + (i * w) / 8
    for (const v of [back - 0.18, back - deck, start + south.run / 2]) {
      const top = v < back - deck ? h / 2 : h
      cube(u, top / 2, v, 0.14, top, 0.14, steel)
      cube(u, 0.11, v, 0.42, 0.22, 0.42, 0xb2aca2)
    }
    if (i < 16) {
      brace(u, u + w / 8, 0.18, h - 0.24, back - 0.2, 0.085)
      brace(u, u + w / 8, h - 0.24, 0.18, back - 0.2, 0.085)
    }
  }
  // Navy back panels, metal coping and openings at each exit stair.
  for (const [a, b] of [
    [-w, -stairs - stairWidth / 2],
    [-stairs + stairWidth / 2, stairs - stairWidth / 2],
    [stairs + stairWidth / 2, w],
  ]) {
    cube(x + (a + b) / 2, h + 0.56, back, b - a, 1.12, 0.13, navy)
    cube(x + (a + b) / 2, h + 1.14, back, b - a, 0.07, 0.17, steel)
    const n = Math.ceil((b - a) / 2.5)
    for (let i = 0; i <= n; i++) cube(x + a + ((b - a) * i) / n, h + 0.55, back, 0.075, 1.18, 0.2, steel)
  }
  for (const s of [-1, 1]) {
    const u = x + s * stairs
    for (let i = 0; i < rows * 2; i++) {
      const v = back + ((i + 0.5) * run) / 2,
        y = h - ((i + 0.5) * rise) / 2
      cube(u, y - 0.13, v, stairWidth, 0.26, run / 2, steel)
      if (i % 4 === 0) cube(u, y / 2, v, 0.16, y, 0.16, dark)
    }
    for (const a of [-1, 1]) {
      const X = u + (a * stairWidth) / 2
      for (let j = 0; j <= 5; j++)
        cube(X, h * (1 - j / 5) + 0.49, back + (south.run * j) / 5, 0.06, 1, 0.06, steel)
      for (const off of [0, 0.52, 1])
        solid.quad(
          [X, h + off - 0.05, back],
          [X, off - 0.05, back + south.run],
          [X, off + 0.05, back + south.run],
          [X, h + off + 0.05, back],
          steel,
        )
    }
  }
  // The board faces the pitch. Its braced rear is visible from practice.
  const z = back + 1.7
  cube(x, h + 6.7, z, 15, 8, 0.52, dark)
  cube(x, h + 6.7, z + 0.28, 14.75, 7.7, 0.08, 0xb5c0c6)
  for (let i = -3; i <= 3; i++) cube(x, h + 6.7 + i * 1.12, z + 0.38, 15, 0.09, 0.1, dark)
  for (let i = -6; i <= 6; i += 4) {
    cube(x + i, (h + 11) / 2, z + 0.51, 0.18, h + 11, 0.18, steel)
    if (i === 6) continue
    for (let j = 0; j < 4; j++) {
      brace(x + i, x + i + 4, j * 3, j * 3 + 3, z + 0.49, 0.085)
      brace(x + i, x + i + 4, j * 3 + 3, j * 3, z + 0.49, 0.085)
    }
  }
  sign('QUEEN’S  GAELS', x, h + 9, z - 0.3, 14, 2, Math.PI)
  sign('HOME    00      15:00      00    GUEST', x, h + 5.9, z - 0.3, 14, 3, Math.PI, '#101a2a', '#ffcb4d')
}
