import { videoBoard } from './richardsonTeams.js'
import { gaels } from './fields.js'
import { batch, paint, white } from './mesh.js'
import {
  bowl,
  bank,
  depth,
  wall,
  south,
  seats,
  seatRows,
  obstacles,
  rearRails,
  cornerCut,
  pavilion,
} from './westPlan.js'
import { randGen } from './map.js'
import { floodAt, lit } from './night.js'

const navy = 0x17305c,
  gold = 0xffbc19,
  red = 0xc62841,
  steel = 0xb8c4cc,
  silver = 0xd9dee0,
  panel = 0xf3f4f3,
  concrete = 0xd2cec4,
  brick = 0x55585d,
  dark = 0x2d3a47
const { x: cx, z: cz, halfWidth: w, halfLength: d, rows, run } = bowl

function turf(c) {
  c.scale(14, 14)
  c.translate(w, d)
  const rnd = randGen(198)
  const rect = (x, z, w, d, k) => {
    c.fillStyle = k
    c.fillRect(x, z, w, d)
  }
  // Ochre surround with a bevelled green field inside it.
  rect(-w, -d, 2 * w, 2 * d, '#c98f3c')
  c.fillStyle = '#2f6d49'
  c.beginPath()
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const a = [x * 31, z * 74],
      b = [x * 36.4, z * 68.6]
    for (const p of x === z ? [b, a] : [a, b]) c.lineTo(...p)
  }
  c.fill()
  rect(-29.7, -50.3, 59.4, 100.6, '#377a4c')
  for (let i = -11; i < 11; i++) if (i % 2) rect(-29.7, i * 4.572, 59.4, 4.572, '#317146')
  // Soccer markings in thin yellow.
  c.strokeStyle = '#d8c24e'
  c.lineWidth = 0.13
  c.strokeRect(-33, -52.5, 66, 105)
  c.beginPath()
  c.arc(0, 0, 9.15, 0, 7)
  c.stroke()
  for (const s of [-1, 1]) {
    c.strokeRect(-20.15, s * 52.5, 40.3, -s * 16.5)
    c.strokeRect(-9.15, s * 52.5, 18.3, -s * 5.5)
  }
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const sign of [-1, 1]) {
    c.save()
    if (sign < 0) c.rotate(Math.PI)
    rect(-29.7, -68.6, 59.4, 18.3, '#14264a')
    for (const side of [-1, 1]) {
      c.lineWidth = 1.25
      c.strokeStyle = '#c4263f'
      c.beginPath()
      c.moveTo(side * 29.7, -51)
      c.lineTo(side * 19.5, -68.6)
      c.stroke()
      c.lineWidth = 0.6
      c.strokeStyle = '#f2b234'
      c.beginPath()
      c.moveTo(side * 20.5, -50.3)
      c.quadraticCurveTo(side * 23.5, -61, side * 29.7, -66.5)
      c.stroke()
    }
    c.font = 'italic 1000 9px Arial'
    c.fillStyle = '#ffb52b'
    c.strokeStyle = '#d2622f'
    c.lineWidth = 0.6
    c.strokeText('QUEEN’S', 0, -59, 36)
    c.fillText('QUEEN’S', 0, -59, 36)
    // The field names run along the sidelines at each corner.
    for (const [text, side, k] of [
      ['Cha Gheill', 1, '#f0ae35'],
      ['HAND FIELD', -1, '#7fae5c'],
    ]) {
      c.save()
      c.translate(side * 33.4, -58)
      c.rotate((side * Math.PI) / 2)
      c.font = 'bold italic 2.9px Arial'
      c.fillStyle = k
      c.fillText(text, 0, 0)
      c.restore()
    }
    rect(-30.6, -69.5, 61.2, 0.9, '#f4f3ea')
    rect(-30.6, -69.5, 0.9, 139, '#f4f3ea')
    c.restore()
  }
  for (let i = -55; i <= 55; i++) {
    const z = i * 0.9144
    if (i % 5 === 0) rect(-29.7, z - 0.08, 59.4, 0.16, '#f8f6eb')
    for (const sign of [-1, 1]) {
      rect(sign * 8.5 - 0.35, z, 0.7, 0.1, 'white')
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
  for (let i = 0; i < 260000; i++)
    rect(rnd() * 2 * w - w, rnd() * 2 * d - d, 0.08, 0.11, rnd() < 0.5 ? '#ffffff12' : '#000b1e1c')
  gaels(c, 0, 0, 15)
}

export function stadium({ scene, solid, glass, sign, lights }) {
  const { cube, rod } = solid
  const field = batch()
  field.quad(
    [cx - w, -depth, cz + d],
    [cx + w, -depth, cz + d],
    [cx + w, -depth, cz - d],
    [cx - w, -depth, cz - d],
    white,
  )
  // The turf is cleared for the match.
  field.mesh(scene, paint(1148, turf, 2212), { onBeforeCompile: lit }).castShadow = false
  floodAt(true, cx, cz, w + bank - 2, d + bank - 2)

  // Aisle steps on the three seated sides. The rows stand on top of them.
  const north = cz - d
  const outline = (o, y) => [
    [cx + w + o, y, north],
    [cx + w + o, y, cz + d + o - cornerCut * o],
    [cx + w + o - cornerCut * o, y, cz + d + o],
    [cx - w - o + cornerCut * o, y, cz + d + o],
    [cx - w - o, y, cz + d + o - cornerCut * o],
    [cx - w - o, y, north],
  ]
  for (let step = 0; step < 2 * rows; step++) {
    const o = (step * run) / 2,
      rise = depth / rows / 2,
      y = -depth + (step + 0.5) * rise
    const inner = outline(o, y),
      outer = outline(o + run / 2, y),
      lower = outline(o, y - rise)
    for (let i = 0; i < 5; i++) {
      solid.quad(inner[i], inner[i + 1], outer[i + 1], outer[i], step % 2 ? 0xc9cac5 : 0xdadbd4)
      solid.quad(lower[i], lower[i + 1], inner[i + 1], inner[i], 0xaeb4b6)
    }
  }
  stands(solid)
  for (const side of [-1, 1]) {
    const [a, b] = outline(bank, 0).slice(side > 0 ? 1 : 3, side > 0 ? 3 : 5)
    solid.face([a, [side > 0 ? a[0] : b[0], 0, south.start], b], concrete)
    const along = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]
    solid.quad(along(0, 0.06), along(1, 0.06), along(1, 1.3), along(0, 1.3), navy)
    solid.quad(along(0, 1.28), along(1, 1.28), along(1, 1.36), along(0, 1.36), steel)
    // Grass banks beside the pavilion, held by a stone wall at the end of each stand.
    const x = (o) => cx + side * o,
      edge = pavilion.width / 2,
      grass = 0x7f9c48
    solid.quad(
      [x(edge), -depth, north],
      [x(w), -depth, north],
      [x(w + bank), 0, north - bank],
      [x(edge), 0, north - bank],
      grass,
    )
    solid.face(
      [
        [x(w), -depth, north],
        [x(w + bank), 0, north],
        [x(w + bank), 0, north - bank],
      ],
      grass,
    )
    cube(x(w + bank / 2), -1.05, north - 0.2, bank, 3.2, 0.4, 0xb7ab94)
    obstacles.push([x(w + bank / 2), north - 0.2, bank, 0.4])
  }
  langPavilion(scene, solid, glass, sign)
  mediaTower(solid, glass, sign)
  eastBuilding(solid, glass, sign)
  southStand(scene, solid)
  sign(
    'N E V E R   S U R R E N D E R',
    cx,
    wall / 2 - depth,
    cz + d - 0.12,
    17,
    1.6,
    Math.PI,
    '#17305c',
    '#f0b531',
  )
  for (const side of [-1, 1])
    for (const [text, z] of [
      ['RICHARDSON STADIUM', -46],
      ['GO GAELS GO', -19.8],
      ['CHA GHEILL', 19.8],
      ['QUEEN’S GAELS', 46],
    ])
      sign(
        text,
        cx + side * (w - 0.12),
        wall / 2 - depth,
        cz + z,
        9.6,
        1.2,
        (-side * Math.PI) / 2,
        '#17305c',
        '#f3f4f3',
      )

  // Offices and team buildings along Stadium Lane.
  for (const [x, z, width, length] of [
    [-142.6, -228, 12.6, 21],
    [-142, -193, 15, 49],
    [-142.6, -163.5, 12, 10],
  ]) {
    cube(x, 1.9, z, width, 3.8, length, 0xaeb0ad)
    cube(x, 3.95, z, width + 0.5, 0.4, length + 0.5, 0x7c8084)
    for (let v = 3 - length / 2; v < length / 2 - 1; v += 5) {
      glass.cube(x + width / 2 + 0.03, 1.7, z + v, 0.1, 1.4, 2.6, 0x566d79)
      glass.cube(x - width / 2 - 0.03, 1.7, z + v, 0.1, 1.4, 2.6, 0x566d79)
    }
  }
  shed(solid)

  for (const s of [-1, 1]) {
    // Goalposts stand on the goal lines, padded in red at the base.
    const z = cz + s * 50.3
    rod(cx, -depth, z + s * 1.2, 0.25, 2.2, red)
    rod(cx, 2 - depth, z + s * 1.2, 0.092, 1.09, gold)
    cube(cx, 3.05 - depth, z + s * 0.6, 0.14, 0.14, 1.35, gold)
    cube(cx, 3.05 - depth, z, 5.66, 0.14, 0.14, gold)
    obstacles.push([cx, z + s * 1.2, 0.55, 0.55])
    for (const a of [-1, 1]) rod(cx + a * 2.8, 3 - depth, z, 0.071, 9.6, gold)
    // Four masts, two behind each side stand.
    for (const x of [-5, -126.6]) {
      const Z = cz + s * 42,
        a = Math.sign(cx - x)
      obstacles.push([x, Z, 0.8, 0.8])
      rod(x, 0, Z, 0.42, 32, steel, 0.2)
      cube(x, 33.6, Z, 0.3, 0.12, 6.6, steel)
      for (const v of [-2.4, 0, 2.4]) cube(x, 33, Z + v, 0.14, 5.2, 0.14, steel)
      for (let j = 0; j < 5; j++)
        for (let i = -3; i <= 3; i++) {
          cube(x + a * 0.2, 31 + j * 1.15, Z + i * 0.95, 0.3, 0.7, 0.7, 0xe3e6e6)
          lights.cube(x + a * 0.4, 31 + j * 1.15, Z + i * 0.95, 0.12, 0.56, 0.56, white)
        }
    }
    // Team benches on the ochre along each sideline.
    for (const v of [-9, 9]) {
      const x = cx + s * 38
      cube(x, 0.48 - depth, cz + v, 0.5, 0.1, 9, 0xe9ebe9)
      for (const e of [-3.8, 0, 3.8]) cube(x, 0.22 - depth, cz + v + e, 0.4, 0.44, 0.1, dark)
      obstacles.push([x, cz + v, 0.5, 9])
    }
  }
}

function stands(solid) {
  const { cube, quad } = solid
  // Work in a frame facing the field: u along the row, v back from the front.
  for (const [i, [x, z, y, length, heading]] of seatRows.entries()) {
    const s = Math.sin(heading),
      c = Math.cos(heading)
    const at = (u, h, v) => [x + u * c - v * s, h, z - u * s - v * c]
    const slab = (u, h, v, width, height, deep, k) => {
      const [a, b] = [u - width / 2, u + width / 2],
        [f, r] = [v - deep / 2, v + deep / 2],
        [l, t] = [h - height / 2, h + height / 2]
      quad(at(a, l, f), at(b, l, f), at(b, t, f), at(a, t, f), k)
      quad(at(a, t, f), at(b, t, f), at(b, t, r), at(a, t, r), k)
      for (const e of [a, b]) quad(at(e, l, f), at(e, l, r), at(e, t, r), at(e, t, f), k)
    }
    const southern = Math.abs(c) > 0.5,
      club = !southern && Math.abs(z - cz) < 26
    // Navy risers beside the field, red ones behind the south end zone.
    const drop = Math.max(0.4, y - (-depth + (((i % rows) + 0.5) * run * depth) / bank) + 0.7)
    slab(0, y - drop / 2, 0, length, drop, run, southern ? 0xa93a46 : 0x2c4270)
    slab(0, y + 0.012, 0.2, length, 0.03, 0.48, 0xc3c8ca)
    if (club) {
      // Gold chairs face midfield.
      slab(0, y + 0.3, 0.06, length, 0.09, 0.42, 0xe9ab32)
      slab(0, y + 0.55, 0.29, length, 0.42, 0.06, 0xe9ab32)
    } else {
      slab(0, y + 0.28, 0.06, length, 0.06, 0.32, silver)
      slab(0, y + 0.2, 0.06, length, 0.1, 0.1, 0x8d99a1)
    }
  }
  for (const [x, z, width, length] of seats) {
    const end = Math.abs(x - cx) < w,
      side = end ? 1 : Math.sign(x - cx),
      span = end ? width : length
    const part = (u, v, y, along, h, t, k) =>
      end ? cube(x + u, y, cz + d + v, along, h, t, k) : cube(cx + side * (w + v), y, z + u, t, h, along, k)
    part(0, 0.03, wall / 2 - depth, span, wall, 0.16, navy)
    part(0, 0.03, wall - depth + 0.02, span, 0.09, 0.22, steel)
    // Railings above the wall and beside the concourse.
    for (const [v, y] of [
      [0.03, wall - depth],
      [bank, 0],
    ]) {
      for (const h of [0.5, 1.02]) part(0, v, y + h, span, 0.05, 0.05, steel)
      for (let u = -span / 2; u <= span / 2 + 0.01; u += span / 12)
        part(u, v, y + 0.52, 0.045, 1.04, 0.045, steel)
    }
    // Aisle handrails follow the seats down.
    for (const u of [-span / 2, span / 2]) {
      const line = (v, h) =>
        end
          ? [x + u, wall - depth + (v / bank) * (depth - wall) + h, cz + d + v]
          : [cx + side * (w + v), wall - depth + (v / bank) * (depth - wall) + h, z + u]
      quad(line(0, 0.98), line(bank, 0.98), line(bank, 1.05), line(0, 1.05), steel)
    }
  }
}

// The white media tower on columns over the back of the west stand.
function mediaTower(solid, glass, sign) {
  const { cube } = solid
  const x = -122.6,
    width = 8.4,
    length = 53,
    front = x + width / 2
  cube(x, 5.2, cz, width, 1.6, length, panel)
  cube(x, 9.1, cz, width, 2.2, length, panel)
  cube(x, 10.26, cz, width - 0.5, 0.14, length - 0.5, 0x9da0a1)
  cube(x - 0.4, 7, cz, width - 1.8, 2, length - 1.2, 0x39434c)
  for (let i = 0; i <= 13; i++)
    cube(front - 0.25, 7, cz + (i - 6.5) * 4.03, 0.4, 2, i % 3 ? 0.18 : 0.5, panel)
  for (let i = 0; i < 13; i++) glass.cube(front - 0.62, 7, cz + (i - 6) * 4.03, 0.08, 1.95, 3.9, 0x4d7288)
  for (const s of [-1, 1]) {
    cube(x, 7, cz + s * (length / 2 - 0.2), width, 2, 0.4, panel)
    glass.cube(front - 1.3, 7, cz + s * (length / 2 + 0.02), 1.7, 1.6, 0.08, 0x4d7288)
  }
  for (let i = -3; i <= 3; i++) {
    const z = cz + i * 8.4
    cube(-119.4, 1.5, z, 0.36, 5.9, 0.36, steel)
    cube(-126.2, 2.2, z, 0.42, 4.4, 0.42, steel)
    obstacles.push([-126.2, z, 0.42, 0.42])
    cube(x, 4.2, z, width, 0.34, 0.24, steel)
    if (i % 3) glass.cube(x - width / 2 - 0.03, 7, z, 0.08, 1.1, 1.5, 0x4d7288)
  }
  // Stair and lift core behind.
  cube(-128.4, 5.6, cz, 3.2, 11.2, 6, 0xa4a6a5)
  obstacles.push([-128.4, cz, 3.2, 6])
  sign('RICHARDSON  STADIUM', front + 0.04, 9.1, cz, 24, 1.9, Math.PI / 2, null, '#23407a')
  sign(
    'THE BRITTON SMITH FOUNDATION MEDIA TOWER',
    front + 0.04,
    5.2,
    cz,
    14,
    0.7,
    Math.PI / 2,
    null,
    '#23407a',
  )
  sign('CHAMPIONSHIPS', x + 1, 9.1, cz + length / 2 + 0.05, 5.4, 0.9, 0, null, '#c62841')
  // The concourse behind the seats is fenced from the yard below.
  for (const s of [-1, 1]) cube(cx - w - bank - 0.5, 0.75, cz + s * 52, 0.1, 1.5, 50, navy)
}

// Box office and concessions between the east stand and the car park.
function eastBuilding(solid, glass, sign) {
  const { cube, rod } = solid
  const length = 65,
    outer = 5.4
  cube(0, 1.6, cz, 10.8, 3.2, length - 1.4, brick)
  cube(0, 4, cz, 13.4, 1.6, length + 1.6, panel)
  cube(0, 4.84, cz, 12.6, 0.1, length + 0.8, 0x9b9c9b)
  for (const [i, v] of [-9, -4, 1].entries()) {
    cube(outer + 0.05, 1.7, cz - v + 14, 0.12, 2.7, 3.6, panel)
    glass.cube(outer + 0.14, 1.45, cz - v + 14, 0.08, 1.2, 2.8, 0x6f93a4)
    sign(i === 1 ? 'TICKETS' : 'BOX OFFICE', outer + 0.16, 2.68, cz - v + 14, 3, 0.5, Math.PI / 2)
  }
  // The donor wall: pale stone set with small tiles in the three colours.
  cube(outer + 0.05, 1.6, cz - 17, 0.14, 3.1, 26, 0xe4dccb)
  const rnd = randGen(77)
  const laid = new Set()
  for (let i = 0; i < 90; i++) {
    const row = Math.floor(rnd() * 8),
      column = Math.round((rnd() + rnd() - 1) * 12),
      colour = [navy, red, gold, 0x8d99a1][Math.floor(rnd() * 4)]
    // Two tiles in one spot would flicker.
    if (laid.has(row + ',' + column)) continue
    laid.add(row + ',' + column)
    cube(outer + 0.14, 0.9 + row * 0.24, cz - 17 + (column + (row % 2) / 2) * 0.9, 0.05, 0.16, 0.8, colour)
  }
  for (let v = -28; v <= 28; v += 8) {
    cube(-outer - 0.05, 1.55, cz + v, 0.12, 2.3, 5.4, 0xcfd3d2)
    glass.cube(-outer - 0.13, 1.8, cz + v, 0.08, 1.2, 4.6, 0x6f93a4)
  }
  sign('RICHARDSON  STADIUM', 6.75, 4, cz - 17, 17, 1.2, Math.PI / 2, null, '#23407a')
  sign('RICHARDSON  STADIUM', -6.75, 4, cz, 17, 1.2, -Math.PI / 2, null, '#23407a')
  for (let i = 0; i < 6; i++) {
    const z = cz - 41 - i * 2.3
    rod(14.6, 0, z, 0.07, 8.5, 0xeef0f0, 0.04)
    cube(14.6, 7.7, z + 0.75, 0.04, 0.95, 1.45, [red, navy, gold][i % 3])
    obstacles.push([14.6, z, 0.2, 0.2])
  }
}

// Changing rooms at field level, a public terrace on the roof and a canopied clubhouse behind it.
function langPavilion(scene, solid, glass, sign) {
  const { cube, quad } = solid
  const { x, front, back, width } = pavilion
  const middle = (front + back) / 2,
    length = front - back
  cube(x, -0.13, middle, width, 0.26, length, 0xcfcac0)
  cube(x, -depth / 2 - 0.3, front - 0.3, width, depth - 0.6, 0.5, brick)
  cube(x, -0.55, front - 0.2, width + 0.3, 1, 0.8, panel)
  for (const s of [-1, 1]) {
    cube(x + s * (width / 2 - 0.2), -depth / 2 - 0.1, middle, 0.5, depth - 0.2, length, brick)
    cube(x + s * (width / 2 - 0.1), 0.02, front - 7, 0.5, 0.3, 14, panel)
    for (const y of [0.35, 0.6, 0.85]) cube(x + s * (width / 2 - 0.1), y, front - 7, 0.03, 0.03, 14, steel)
    cube(x + s * (width / 2 - 0.1), 1.14, front - 7, 0.08, 0.06, 14, steel)
    // Doors onto the field at both ends of the changing rooms.
    cube(x + s * 25.5, 1.25 - depth, front - 0.02, 2.4, 2.5, 0.1, dark)
  }
  // The long ribbon of changing-room windows.
  cube(x - 2, 2.1 - depth, front - 0.03, 41, 2.3, 0.08, 0xc9cfd1)
  for (let i = 0; i < 20; i++)
    glass.cube(x - 21.5 + i * 2.05, 2.1 - depth, front + 0.03, 1.85, 2.05, 0.08, 0x54809a)
  for (const y of [0.35, 0.6, 0.85]) cube(x, y, front - 0.2, width, 0.03, 0.03, steel)
  cube(x, 1.12, front - 0.2, width, 0.06, 0.08, steel)
  for (let i = 0; i <= 24; i++)
    cube(x + (i / 24 - 0.5) * (width - 0.3), 0.55, front - 0.2, 0.05, 1.1, 0.07, steel)
  // Gold bunting under the rail.
  for (let i = 0; i < 20; i++) {
    const a = x - 30 + i * 3
    for (let j = 0; j < 6; j++) {
      const sag = (t) => -0.05 - 0.5 * Math.sin((t * Math.PI) / 6)
      quad(
        [a + j / 2, sag(j), front + 0.24],
        [a + (j + 1) / 2, sag(j + 1), front + 0.24],
        [a + (j + 1) / 2, -0.05, front + 0.24],
        [a + j / 2, -0.05, front + 0.24],
        gold,
      )
    }
  }
  // Clubhouse, canopy and the louvred screen around the roof plant.
  const club = back + 5
  cube(x, 1.7, club, 46, 3.4, 8, 0x6d7176)
  for (let i = -7; i <= 7; i++) glass.cube(x + i * 3, 1.55, club + 4.03, 2.7, 2.7, 0.08, 0x5c8295)
  for (const i of [-6, -5, -4, -1, 0, 1, 4, 5, 6])
    glass.cube(x + i * 3, 1.5, club - 4.03, 2.7, 2.8, 0.08, 0x5c8295)
  cube(x, 4.1, club + 1.4, 58, 1.4, 14, panel)
  cube(x, 4.84, club + 1.4, 57, 0.1, 13, 0xa9abab)
  cube(x + 3, 6.5, club - 0.4, 40, 3.2, 8, 0xc4c9cb)
  for (let y = 5.3; y < 8; y += 0.4) cube(x + 3, y, club - 0.4, 40.12, 0.07, 8.12, 0xa8aeb1)
  for (let i = -4; i <= 4; i++) {
    cube(x + i * 6.9, 1.7, club + 7.8, 0.42, 3.4, 0.42, panel)
    obstacles.push([x + i * 6.9, club + 7.8, 0.42, 0.42])
  }
  sign('LANG  PAVILION', x - 14, 4.1, club + 8.45, 12, 1.1, 0, null, '#23407a')
  sign('LANG  PAVILION', x, 4.1, club - 5.65, 14, 1.2, Math.PI, null, '#23407a')
  // Scoreboard on the brick beside the windows.
  cube(x + 24.8, 3.6 - depth, front + 0.05, 7.6, 1.3, 0.1, gold)
  sign('HOME 45   VISITOR 7   QTR 4', x + 24.8, 3.6 - depth, front + 0.12, 7.3, 1.1, 0, '#1b2027', '#ff6a3d')

  // Gaels tents for the game-day crowd.
  const canopy = batch()
  for (const u of [-22, -17, -12, 12, 17, 22]) {
    const X = x + u,
      Z = front - 4.7,
      r = 1.75
    const ring = [
      [-r, r],
      [r, r],
      [r, -r],
      [-r, -r],
    ]
    ring.forEach(([a, b], i) => {
      const [e, f] = ring[(i + 1) % 4]
      canopy.face(
        [
          [X + a, 2.3, Z + b],
          [X + e, 2.3, Z + f],
          [X, 3.5, Z],
        ],
        white,
        [
          [0, 0.25],
          [1, 0.25],
          [0.5, 1],
        ],
      )
      canopy.quad(
        [X + a, 1.98, Z + b],
        [X + e, 1.98, Z + f],
        [X + e, 2.3, Z + f],
        [X + a, 2.3, Z + b],
        white,
        1,
        0.2,
      )
      cube(X + a, 1.1, Z + b, 0.06, 2.2, 0.06, steel)
    })
    cube(X, 0.42, Z, 1.8, 0.84, 0.8, 0xeceeed)
    obstacles.push([X, Z, 1.8, 0.8])
  }
  canopy.mesh(
    scene,
    paint(256, (c) => {
      c.fillStyle = '#1b356a'
      c.fillRect(0, 0, 256, 256)
      gaels(c, 128, 130, 62)
    }),
  )
}

// The white arched equipment shed beside the south-west corner.
function shed(solid) {
  const [x, z, r, length] = [-138.5, -93.5, 6, 13]
  const arc = (i) => [x - Math.cos((i * Math.PI) / 12) * r, Math.sin((i * Math.PI) / 12) * r * 0.85]
  for (let i = 0; i < 12; i++) {
    const [a, y] = arc(i),
      [b, v] = arc(i + 1)
    solid.quad(
      [a, y, z + length / 2],
      [b, v, z + length / 2],
      [b, v, z - length / 2],
      [a, y, z - length / 2],
      0xf0f1ef,
    )
  }
  for (const s of [-1, 1])
    solid.face(
      Array.from({ length: 13 }, (_, i) => [...arc(i), z + (s * length) / 2]),
      0xe0e2e1,
    )
  obstacles.push([x, z, 2 * r, length])
}

function southStand(scene, solid) {
  const { cube } = solid
  const { start, back, deck, stairs, stairWidth, width, drop, run } = south
  const x = cx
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
    cube(x + (a + b) / 2, 0.65, back, b - a, 1.3, 0.13, navy)
    cube(x + (a + b) / 2, 1.33, back, b - a, 0.065, 0.17, steel)
  }
  for (const side of [-1, 1]) {
    cube(x + side * width, 0.65, (start + back) / 2, 0.12, 1.3, deck, navy)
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
  // Video board on a braced frame, crowned by an arched truss.
  const z = back + 2.7
  cube(x, 8.4, z, 15.2, 11, 0.7, 0x1b2430)
  for (const u of [-6, -2, 2, 6]) cube(x + u, (13.6 - drop) / 2, z + 0.6, 0.24, 13.6 + drop, 0.24, steel)
  for (const u of [-6, -2, 2])
    for (let j = 0; j < 5; j++) {
      const bottom = -drop + j * 3.2
      brace(x + u, x + u + 4, bottom, bottom + 3.2, z + 0.62, 0.08)
      brace(x + u, x + u + 4, bottom + 3.2, bottom, z + 0.62, 0.08)
    }
  const arch = (i) => 14.6 + Math.sin((i * Math.PI) / 12) * 1.3
  for (let i = 0; i < 12; i++) {
    const a = x - 7.6 + (i * 15.2) / 12,
      b = a + 15.2 / 12
    brace(a, b, arch(i), arch(i + 1), z, 0.08)
    brace(a, b, 14, i % 2 ? arch(i + 1) : arch(i), z, 0.05)
    cube(a, (13.9 + arch(i)) / 2, z, 0.09, arch(i) - 13.9, 0.09, steel)
  }
  obstacles.push([x, z, 14, 1.4])
  videoBoard(scene, x, 8.4, z - 0.38)
}
