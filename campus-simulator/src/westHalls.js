import * as T from 'three'
import { batch, masonry, paint } from './mesh.js'
import { inside, randGen } from './map.js'
import { frame } from './traffic.js'
import { lampAt } from './night.js'
import { halls, obstacles } from './westPlan.js'

const red = 0xb23330,
  pale = 0xcfd0ca,
  trim = 0xe6d9b4,
  concrete = 0xf0ece0,
  shade = 0xcbc7bb,
  navy = 0x162c4b,
  dark = 0x2c3a44,
  white = 0xf2f1ea
const panels = [0x2b4675, 0xdfe0da, 0x2b4675, 0xe6b43c, 0xb93a35, 0xdfe0da, 0x8f9aa3, 0xe6b43c]

// Four boards to a tile. Run up the wall it is siding, turned sideways it is ribbed metal or concrete.
function boards() {
  const t = paint(64, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 64, 64)
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#0000000a'
      c.fillRect(0, i * 16 + 9, 64, 7)
      c.fillStyle = '#00000036'
      c.fillRect(0, i * 16 + 14, 64, 2)
    }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
// Walls of an outline in the order that makes frame() face outward.
function edges(p) {
  let area = 0
  p.forEach(([x, z], i) => {
    const [a, b] = p[(i + 1) % p.length]
    area += x * b - a * z
  })
  const ring = area > 0 ? p.slice().reverse() : p
  return ring.map(([x, z], i) => {
    const [a, b] = ring[(i + 1) % ring.length]
    return { x, z, a, b, length: Math.hypot(a - x, b - z), angle: Math.atan2(b - z, a - x) }
  })
}
// Moves every wall of a square-cornered outline inward.
function inset(p, by) {
  const walls = edges(p)
  return walls.map((e, i) => {
    const o = walls.at(i - 1)
    return [
      e.x + by * (Math.sin(e.angle) + Math.sin(o.angle)),
      e.z - by * (Math.cos(e.angle) + Math.cos(o.angle)),
    ]
  })
}

export function westHalls(scene, solid, glass, sign) {
  const cladding = batch(),
    stone = batch(),
    rnd = randGen(417)
  const { cube, rod } = solid
  const pane = (mat, f, u, y, d, w, h, k) =>
    mat.quad(
      f.pt(u - w / 2, y, d),
      f.pt(u + w / 2, y, d),
      f.pt(u + w / 2, y + h, d),
      f.pt(u - w / 2, y + h, d),
      k,
    )
  function wall(mat, f, u, y, w, h, k, board = 0.6, ribbed = false, d = 0) {
    const tile = board * 4,
      at = (a, b) => (ribbed ? [b / tile, a / tile] : [a / tile, b / tile])
    mat.face([f.pt(u, y, d), f.pt(u + w, y, d), f.pt(u + w, y + h, d), f.pt(u, y + h, d)], k, [
      at(u, y),
      at(u + w, y),
      at(u + w, y + h),
      at(u, y + h),
    ])
  }
  function deck(p, y, k) {
    const index = T.ShapeUtils.triangulateShape(
      p.map(([x, z]) => new T.Vector2(x, z)),
      [],
    ).flatMap(([a, b, c]) => {
      const turn = (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0])
      return turn > 0 ? [a, c, b] : [a, b, c]
    })
    solid.face(
      p.map(([x, z]) => [x, y, z]),
      k,
      null,
      index,
    )
  }
  const view = () => (rnd() < 0.35 ? 0x7f9dab : 0x3d5563)
  // Nothing is drawn where a taller neighbour covers the wall.
  const covered = (self, f, u, y) => {
    const [x, , z] = f.pt(u, 0, 0.3)
    return halls.some(
      (b) => b !== self && b.h > y + 1.5 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && inside(x, z, b.p),
    )
  }

  const styles = {
    house(b, f, length) {
      wall(cladding, f, 0, 0, length, 5, pale)
      wall(cladding, f, 0, 5, length, 6.4, red, 0.3)
      wall(cladding, f, 0, 11.4, length, b.h - 11.4, 0xb9bbb1, 0.28, true)
      if (length < 3) return
      const count = Math.max(1, Math.floor(length / 3.4)),
        bay = length / count
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) * bay
        if (length > 9 && i === 0 && !covered(b, f, u, 8))
          for (const side of [-1, 1])
            wall(cladding, f, u + side * 1.25 - 0.4, 5, 0.8, 6.4, white, 0.2, true, 0.06)
        for (let j = 0; j < 4; j++) {
          const y = 0.95 + j * 3
          if (covered(b, f, u, y)) continue
          f.block(u, y - 0.18, 1.7, 1.96, 0.1, 0.1, trim)
          pane(glass, f, u, y, 0.13, 1.34, 1.6, view())
          pane(solid, f, u, y, 0.16, 0.12, 1.6, white)
          pane(solid, f, u, y + 0.76, 0.16, 1.34, 0.08, white)
        }
      }
    },
    stair(b, f, length) {
      wall(cladding, f, 0, 0, length, b.h - 0.9, 0xa92f2d, 0.28, true)
      wall(cladding, f, 0, b.h - 0.9, length, 0.9, 0xb9bbb1, 0.28, true)
    },
    link(b, f, length) {
      wall(cladding, f, 0, 0, length, b.h, 0xa92f2d, 0.28, true)
      if (length < 6) return
      for (let u = 2; u < length - 1; u += 3)
        if (!covered(b, f, u, 1)) {
          f.block(u, 0.9, 1.9, 1.7, 0.08, 0.08, white)
          pane(glass, f, u, 1.02, 0.11, 1.66, 1.46, view())
        }
    },
    commons(b, f, length) {
      wall(cladding, f, 0, 0, length, b.h, 0xb5a78f, 0.4)
      f.block(length / 2, b.h - 0.85, length + 0.9, 0.95, 0.6, 0.6, 0x6b5242)
      ribbon(b, f, length, 1, 2.4)
    },
    hut(b, f, length) {
      wall(cladding, f, 0, 0, length, b.h, 0xc9bda3, 0.4)
      f.block(length / 2, b.h - 0.4, length + 0.4, 0.45, 0.25, 0.25, 0x6d6a66)
      ribbon(b, f, length, 1.2, 1.3)
    },
    low(b, f, length) {
      wall(cladding, f, 0, 0, length, b.h, concrete, 1.1, true)
      ribbon(b, f, length, 0.9, 2.3)
    },
    // Two or three storeys of ribbed concrete standing on square columns.
    wing(b, f, length) {
      const base = 3.9,
        rows = b.h > 13 ? 3 : 2,
        storey = (b.h - base - 0.9) / rows
      wall(cladding, f, 0, base, length, b.h - base, concrete, 1.15, true)
      f.block(length / 2, b.h - 0.5, length + 0.3, 0.55, 0.15, 0.15, shade)
      if (length < 8) return
      const columns = Math.round(length / 6)
      for (let i = 0; i <= columns; i++)
        f.block(0.5 + ((length - 1) * i) / columns, 0, 0.8, base, -0.1, 0.8, concrete)
      const groups = Math.floor((length - 4) / 6.6),
        start = (length - groups * 6.6) / 2
      for (let i = 0; i < groups; i++) {
        // The photographs show long blank stretches at one end of each front.
        if (length > 30 && i >= groups * 0.7) continue
        for (let j = 0; j < rows; j++) {
          const y = base + 0.75 + j * storey
          if (covered(b, f, start + (i + 0.5) * 6.6, y)) continue
          for (let n = 0; n < 5; n++) {
            const u = start + i * 6.6 + 1 + n * 1.15
            f.block(u - 0.4, y - 0.15, 0.24, storey - 0.65, 0.34, 0.34, concrete)
            if (n < 4) pane(glass, f, u + 0.17, y, 0.05, 0.82, storey - 0.95, view())
          }
        }
      }
    },
    // The student street: doors, coloured panels and a glazed upper floor.
    street(b, f, length) {
      wall(cladding, f, 0, 0, length, b.h, concrete, 1.1, true)
      const count = Math.round(length / 0.82),
        bay = length / count
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) * bay
        if (covered(b, f, u, 1)) continue
        pane(glass, f, u, 0.1, 0.06, bay, 3, 0x35505c)
        pane(solid, f, u, 3.5, 0.08, bay - 0.07, 1.5, panels[(i * 5 + (i >> 2)) % panels.length])
        pane(glass, f, u, 5.15, 0.06, bay, 2.7, view())
        f.block(u - bay / 2, 3.2, 0.09, 4.8, 0.2, 0.2, white)
        if (i % 2) f.block(u - bay / 2, 0, 0.1, 3.2, 0.16, 0.16, dark)
      }
      f.block(length / 2, 3.1, length, 0.3, 0.3, 0.3, shade)
    },
    tower(b, f, length) {
      const plain = length < 10
      wall(cladding, f, 0, 0, length, b.h, plain ? 0xf0f0ec : 0xdfe1de, plain ? 2.75 : 0.7, false)
      if (plain) return
      const storey = b.h / 16,
        bay = (length - 1.4) / 4
      for (let j = 1; j < 16; j++)
        for (let i = 0; i < 4; i++) {
          const u = 0.7 + (i + 0.5) * bay,
            y = j * storey
          if (i % 2) {
            pane(glass, f, u, y + 0.15, 0.05, bay - 0.5, 2.2, 0x34454f)
            f.block(u, y - 0.1, bay, 0.18, 1.35, 1.35, white)
            f.block(u, y + 0.12, bay, 0.92, 1.35, 0.06, 0x59656c)
            for (const side of [-1, 1])
              f.block(u + side * (bay / 2 - 0.03), y + 0.12, 0.06, 0.92, 1.3, 1.3, 0x59656c)
          } else {
            f.block(u, y + 0.75, bay - 0.5, 1.5, 0.06, 0.06, white)
            pane(glass, f, u, y + 0.85, 0.09, bay - 0.7, 1.3, view())
          }
        }
    },
    // The Kingston Penitentiary water tower of the 1890s: three blind arches on every side.
    limestone(b, f, length) {
      const k = 0xc6c2b5,
        top = 15.2,
        bay = (length - 1.3) / 3,
        r = (bay - 1.3) / 2,
        spring = top - 1.2 - r
      wall(stone, f, 0, 0, length, b.h, 0xa8a59b, 1, false, -0.45)
      wall(stone, f, 0, top, length, b.h - top, k)
      f.block(length / 2, 0, length + 0.3, 1.1, 0.25, 0.7, 0xb1ada1)
      f.block(length / 2, top - 0.1, length + 0.5, 0.4, 0.3, 0.75, 0xb9b5a8)
      f.block(length / 2, b.h - 0.5, length + 1, 0.6, 0.6, 1, 0xb9b5a8)
      for (let i = 0; i < 4; i++) {
        wall(stone, f, i * bay, 0, 1.3, spring, k)
        for (const side of [0, 1.3])
          stone.quad(
            f.pt(i * bay + side, 0, 0),
            f.pt(i * bay + side, 0, -0.45),
            f.pt(i * bay + side, spring, -0.45),
            f.pt(i * bay + side, spring, 0),
            0xaaa699,
            0.1,
            spring / 4,
          )
        for (let y = 1.4; y < spring - 0.5; y += 1.3)
          f.block(i * bay + 0.65, y, 1.34, 0.62, 0.09, 0.09, 0xaeaa9d)
        if (i === 3) continue
        const u = i * bay + 1.3 + r
        wall(stone, f, i * bay, spring, 1.3, top - spring, k)
        for (let n = 0; n < 8; n++) {
          const [a, e] = [n, n + 1].map((q) => (q * Math.PI) / 8),
            [x, y, X, Y] = [
              u - Math.cos(a) * r,
              spring + Math.sin(a) * r,
              u - Math.cos(e) * r,
              spring + Math.sin(e) * r,
            ]
          stone.face([f.pt(x, y, 0), f.pt(X, Y, 0), f.pt(X, top, 0), f.pt(x, top, 0)], k, [
            [x / 4, y / 4],
            [X / 4, Y / 4],
            [X / 4, top / 4],
            [x / 4, top / 4],
          ])
          stone.quad(f.pt(x, y, 0), f.pt(X, Y, 0), f.pt(X, Y, -0.45), f.pt(x, y, -0.45), 0xaaa699, 0.2, 0.1)
        }
        for (const y of [3, 9]) pane(solid, f, u, y, -0.4, 0.95, 1.7, dark)
        if (i !== 1) pane(solid, f, u, top + 1.1, 0.03, 0.8, 1.2, dark)
      }
      wall(stone, f, 3 * bay, spring, 1.3, top - spring, k)
    },
  }
  function ribbon(b, f, length, y, h) {
    if (length < 5) return
    const count = Math.floor((length - 1) / 2.6),
      start = (length - count * 2.6) / 2
    for (let i = 0; i < count; i++) {
      const u = start + (i + 0.5) * 2.6
      if (covered(b, f, u, y)) continue
      f.block(u, y - 0.1, 2.4, h + 0.2, 0.07, 0.07, dark)
      pane(glass, f, u, y, 0.1, 2.2, h, view())
    }
  }

  for (const b of halls) {
    for (const e of edges(b.p)) styles[b.kind](b, frame(solid, e.x, e.z, e.angle), e.length)
    if (b.kind === 'wing') {
      const back = inset(b.p, 2.4)
      deck(b.p, 3.9, shade)
      for (const e of edges(back)) {
        const f = frame(solid, e.x, e.z, e.angle)
        wall(cladding, f, 0, 0, e.length, 3.9, 0xbfb6a6, 1.1, true)
        for (let u = 1.5; u < e.length - 1; u += 2.4)
          if (Math.floor(u / 12) % 4 !== 2) pane(glass, f, u, 0.3, 0.05, 2.2, 3, 0x3a525e)
      }
    }
    if (b.kind === 'limestone') {
      const [x, z] = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2],
        r = (b.x1 - b.x0) / 2 + 0.8,
        roof = [
          [-r, r],
          [r, r],
          [r, -r],
          [-r, -r],
        ].map(([u, v]) => [x + u, b.h, z + v])
      roof.forEach((p, i) => solid.face([p, roof[(i + 1) % 4], [x, b.h + 3.4, z]], 0x8b9aa5))
      stone.cube(b.x0 + 1.6, b.h + 2, b.z0 + 1.6, 1.3, 4, 1.3, 0xa27c66)
      continue
    }
    deck(b.p, b.h, b.kind === 'wing' || b.kind === 'low' ? 0xa9a69f : 0x8c8d8c)
  }

  // Roof plant and the grid of skylights over the library.
  cube(31.7, 13.1, 168, 21, 2.2, 27, concrete)
  for (let x = 8; x < 68; x += 8)
    for (let z = 208; z < 230; z += 8) glass.cube(x, 12.2, z, 3, 0.5, 3, 0x7f9dab)
  cube(104, 15, 172, 14, 2, 26, concrete)
  const tower = halls.find((b) => b.kind === 'tower')
  const [tx, tz] = [(tower.x0 + tower.x1) / 2, (tower.z0 + tower.z1) / 2]
  const mast = frame(solid, tx, tz, 0.435)
  mast.block(0, tower.h, 11, 3.6, 4.5, 9, 0xd0d2cf)
  deck(
    [
      [-5.5, -4.5],
      [5.5, -4.5],
      [5.5, 4.5],
      [-5.5, 4.5],
    ].map(([u, v]) => {
      const [x, , z] = mast.pt(u, 0, v)
      return [x, z]
    }),
    tower.h + 3.6,
    0x8c8d8c,
  )
  rod(tx, tower.h + 3.6, tz, 0.09, 7, dark)

  // Covered walks beside both residences and the garden court.
  for (const [x, z, w, d] of [
    [70, 153.1, 29.6, 3],
    [-11.3, 231.4, 22, 4.6],
    [-20, 221, 4.6, 16.2],
  ]) {
    cube(x, 3.2, z, w, 0.3, d, shade)
    for (const s of [-1, 1])
      for (const e of [-1, 1])
        cube(x + s * (w / 2 - 0.3), 1.55, z + e * (d / 2 - 0.3), 0.25, 3.1, 0.25, concrete)
  }

  // Doors in the wall at x, z, looking out along the frame.
  function entrance(x, z, angle, name, k = navy) {
    const f = frame(solid, x, z, angle)
    f.block(0, 0, 4.6, 3, 0.25, 0.3, k)
    for (const u of [-1.4, 0, 1.4]) {
      pane(glass, f, u, 0.12, 0.29, 1.24, 2.7, 0x5b7c8a)
      f.block(u + 0.4, 1, 0.06, 0.6, 0.36, 0.08, white)
    }
    f.block(0, 3.05, 5.6, 0.28, 2.4, 2.4, k)
    // The doorway spills light over its steps.
    const [u, , v] = f.pt(0, 0, 1.6)
    lampAt(true, u, 2.9, v, 3)
    for (const u of [-2.5, 2.5]) f.block(u, 0, 0.16, 3.05, 2.2, 0.16, white)
    const [a, y, b] = f.pt(0, 3.75, 2.2)
    sign(name, a, y, b, 5.6, 0.7, -angle, '#102747', '#ffffff')
  }
  entrance(-57.3, 190, Math.PI / 2, 'JEAN ROYCE HALL')
  entrance(-106, 82.7, Math.atan2(-0.83, -0.55), 'JEAN ROYCE HALL')
  entrance(65.7, 1.85, -1.126, 'JOHN ORR TOWER')
  // Low concrete walls carrying the building names beside the approaches.
  for (const [x, z, angle, w, name] of [
    [122, 246.5, -0.5, 5.4, 'DUNCAN McARTHUR HALL'],
    [-78.4, 194.5, Math.PI / 2, 3.6, 'JEAN ROYCE HALL'],
    [73.5, 19.5, -0.6, 3.2, 'JOHN ORR TOWER'],
  ]) {
    const f = frame(solid, x, z, angle)
    f.block(0, 0, w + 0.5, 1.5, 0.2, 0.45, shade)
    obstacles.push([x, z, w * Math.abs(Math.cos(angle)) + 0.5, w * Math.abs(Math.sin(angle)) + 0.5])
    const [a, y, b] = f.pt(0, 0.95, 0.23)
    sign(name, a, y, b, w, w / 8 + 0.15, -angle, '#102747', '#ffffff')
  }
  cladding.mesh(scene, boards())
  stone.mesh(scene, masonry())
}
