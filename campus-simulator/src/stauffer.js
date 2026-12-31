// Stauffer Library (KPMB with Moffat Kinoshita, 1994), after photographs of all its sides.
// Heights are metres above the ground floor. North is -z and University Avenue lies to the east.
import { RepeatWrapping } from 'three'
import {
  addBlock,
  arcade,
  box,
  ground,
  libraryBays,
  libraryColumns,
  libraryTowers,
  libraryTrees,
  randGen,
  rotunda,
} from './map.js'
import { bronze, dark, sill, tile } from './facade.js'
import { batch, paint } from './mesh.js'
import { lamp } from './university.js'

const stone = 0xfffaf0,
  smooth = 0xefe8da,
  zinc = 0x6b747c,
  silver = 0xc3ccd0,
  gravel = 0x8b837c,
  glassy = 0x95a87e,
  smoky = 0x8a967c,
  redwood = 0x7a3527,
  aqua = 0xc9e6df

// Small rough blocks of pale Kingston limestone, lighter and finer than the older halls.
function limestone() {
  const rnd = randGen(94)
  const map = paint(512, (c) => {
    c.fillStyle = '#c4bdb0'
    c.fillRect(0, 0, 512, 512)
    for (let row = 0; row < 16; row++)
      for (let x = -rnd() * 40; x < 512; ) {
        const w = 30 + rnd() * 44,
          v = 226 + rnd() * 29 - (rnd() < 0.12 ? 26 : 0)
        // The course wraps round where the texture repeats.
        for (const u of [x, x + 512]) {
          c.fillStyle = `rgb(${v},${v - 2},${v - 8})`
          c.fillRect(u + 1, row * 32 + 1, w - 2, 30)
          c.fillStyle = '#8d85721c'
          c.fillRect(u + 1, row * 32 + 27, w - 2, 4)
          for (let i = 0; i < 5; i++) c.fillRect(u + 2 + rnd() * (w - 14), row * 32 + 3 + rnd() * 22, 9, 3)
        }
        x += w
      }
  })
  map.wrapS = map.wrapT = RepeatWrapping
  return map
}
export function stauffer(scene, { solid, panels, facade, flush }, sign) {
  const wall = batch(),
    skin = limestone()
  // Each part becomes its own few meshes, so what lies out of view is not drawn.
  const finish = () => {
    flush()
    wall.mesh(scene, skin)
  }
  const y = rotunda.floor
  const cube = (b, x0, x1, z0, z1, h0, h1, k) =>
    b.cube((x0 + x1) / 2, y + (h0 + h1) / 2, (z0 + z1) / 2, x1 - x0, h1 - h0, z1 - z0, k)
  const south = (x, z) => facade(x, y, z)
  const north = (x, z) => facade(x, y, z, -1, 0)
  const east = (x, z) => facade(x, y, z, 0, -1)
  const west = (x, z) => facade(x, y, z, 0, 1)
  // A wall with a flat roof behind its parapet.
  function mass(b, x0, x1, z0, z1, h0, h1, k = stone) {
    cube(b, x0, x1, z0, z1, h0, h1, k)
    cube(solid, x0 - 0.06, x1 + 0.06, z0 - 0.06, z1 + 0.06, h1, h1 + 0.12, sill)
    cube(solid, x0 + 0.35, x1 - 0.35, z0 + 0.35, z1 - 0.35, h1, h1 + 0.16, gravel)
  }
  // Glass in long horizontal rows, held by thin silver bars.
  function rows(f, u, w, v, h, n, d, k = glassy) {
    for (let i = 0; i < n; i++) f.window('kinPane', u, v + (i * h) / n, w, h / n, d, i % 4 === 1 ? smoky : k)
    for (let i = 0; i <= n; i++) f.plane(solid, u, v + (i * h) / n - 0.045, w, 0.09, d + 0.04, silver)
  }
  function slit(f, u, v, w, h, d) {
    f.plane(solid, u, v - 0.1, w + 0.2, h + 0.2, d + 0.02, dark)
    f.window('kinPane', u, v, w, h, d + 0.04, glassy)
    f.plane(solid, u, v + h * 0.36, w, 0.09, d + 0.06, dark)
  }
  // The silver ribs that run up the stone and end above it as spikes.
  const rib = (f, u, v, top, d) => f.block(u, v, 0.11, top - v, d + 0.12, 0.2, silver)
  const door = (f, u, w, h, d) => {
    f.block(u, 0, w, h, d, 0.14, redwood)
    for (const s of [-1, 1]) {
      f.window('kinPane', u + (s * w) / 4, 0.28, w / 2 - 0.34, h - 0.5, d + 0.02, smoky)
      f.block(u + s * 0.11, 0.9, 0.05, 0.6, d + 0.1, 0.09, silver)
    }
  }

  function entrance() {
    const { x, z, face } = rotunda
    const at = (a, r = 0) => facade(x + r * Math.cos(a), y, z + r * Math.sin(a), Math.sin(a), -Math.cos(a))
    wall.rod(x, y - 3, z, 6.6, 18.1, stone, 6.6, 16)
    solid.rod(x, y + 15.1, z, 6.6, 0.1, gravel, 6.6, 16)
    for (const [a, w, deep, limestone] of rotunda.parts) {
      const f = at(a, face)
      if (limestone) {
        f.block(0, -3, w, 18.4, 0, deep, stone, wall)
        f.block(0, 15.4, w + 0.12, 0.12, 0.06, deep + 0.12, sill)
        // One tall stone standard rises from the face of each block and splits at the top.
        f.block(0, 15.4, 2.35, 7.7, 0.02, 1.7, stone, wall)
        for (const s of [-1, 1]) {
          f.block(s * 0.58, 23.1, 0.95, 1.1, -0.05, 1.5, smooth, wall)
          for (const t of [-0.3, 0.3]) f.block(s * 0.58 + t, 23.6, 0.09, 1.7, 0.04, 0.09, silver)
          slit(f, s * 1.95, 6.1, 0.92, 7.1, 0)
        }
        f.block(0, 5.7, 5.4, 0.22, 0.2, 0.3, sill)
        f.block(0, 0.75, 4.1, 2.9, 0.05, 0.1, dark)
        for (const s of [-1, 1]) f.window('kinPane', s * 1, 0.85, 1.9, 2.7, 0.07, smoky)
        f.block(0, 0.75, 0.12, 2.9, 0.12, 0.1, redwood)
        f.block(0, 0.6, 4.3, 0.16, 0.18, 0.25, sill)
      } else {
        f.block(0, -3, w, 18, 0, deep, zinc)
        rows(f, 0, w - 0.3, 3.9, 11.1, 12, 0.03)
        for (const s of [-1, 1]) {
          rib(f, s * (w / 2 - 0.1), 3.7, 16, 0)
          const [px, , pz] = f.pt((s * w) / 2, 0, -deep / 2 - 0.35)
          rows(
            facade(px, y, pz, s * Math.cos(a) * -1, s * Math.sin(a) * -1),
            0,
            deep - 0.9,
            0.4,
            14.6,
            16,
            0.03,
          )
        }
        f.block(0, 0, w + 0.08, 3.7, 0.12, 0.2, bronze)
        door(f, 0, 2.3, 2.6, 0.18)
        f.window('kinPane', 0, 2.75, 2.3, 0.75, 0.15, smoky)
      }
    }
    // The open lantern: a dark mesh drum with spokes across its top.
    for (let i = 0; i < 24; i++) {
      const f = at((i * Math.PI) / 12, 4.5)
      f.plane(solid, 0, 15.2, 1.2, 5.8, 0, i % 5 ? 0x747d83 : 0x656d74)
      if (i % 2) f.block(0.6, 15.2, 0.1, 6, 0.08, 0.16, bronze)
      for (const v of [16.4, 17.8, 19.2, 20.9]) f.plane(solid, 0, v, 1.2, v > 20 ? 0.3 : 0.11, 0.05, bronze)
    }
    for (let i = 0; i < 4; i++) at((i * Math.PI) / 4).block(0, 20.6, 0.16, 0.3, 4.42, 8.84, 0x6e5a50)
    // The glass canopy sweeps from the avenue round to Union Street, hung from the stone by rods.
    const from = -1.6,
      count = 32,
      step = (2.46 - from) / count
    const p = (i, r, h) => {
      const a = from + i * step
      return [x + r * Math.cos(a), y + h, z + r * Math.sin(a)]
    }
    const ring = (i, r, s, h, k, thick = 0.09) => {
      solid.quad(p(i + 1, r, h), p(i, r, h), p(i, s, h + 0.18), p(i + 1, s, h + 0.18), k)
      solid.quad(
        p(i, r, h - thick),
        p(i + 1, r, h - thick),
        p(i + 1, s, h + 0.18 - thick),
        p(i, s, h + 0.18 - thick),
        k,
      )
      for (const [q, v] of [
        [r, h],
        [s, h + 0.18],
      ])
        solid.quad(p(i, q, v - thick), p(i + 1, q, v - thick), p(i + 1, q, v), p(i, q, v), 0x5f8f8b)
    }
    for (let i = 0; i < count; i++) {
      ring(i, 8.75, 12.2, 4.15, aqua)
      ring(i, 10.6, 10.72, 4.3, silver, 0.12)
    }
    for (let i = 0; i <= count; i++) {
      const f = at(from + i * step)
      const bar = (d0, d1, h0, h1, t) => {
        const q = (u, d, v) => f.pt(u, v, d)
        for (const s of [-0.05, 0.05])
          solid.quad(q(s, d0, h0), q(s, d1, h1), q(s, d1, h1 + t), q(s, d0, h0 + t), 0x6f918d)
        solid.quad(q(-0.05, d0, h0), q(0.05, d0, h0), q(0.05, d1, h1), q(-0.05, d1, h1), 0x6f918d)
      }
      bar(8.75, 12, 3.78, 4.12, 0.24)
    }
    for (const [a, w, , limestone] of rotunda.parts)
      if (limestone)
        for (const s of [-1, 1])
          for (const turn of [0.12, 0.34]) {
            const b = a + s * turn,
              [ax, , az] = at(a, face).pt(s * (w / 2 - 0.25), 0, 0.05),
              end = [x + 10.9 * Math.cos(b), y + 4.4, z + 10.9 * Math.sin(b)]
            if (b < from || b > 2.46) continue
            for (const [u, v] of [
              [0.03, 0],
              [0, 0.03],
            ])
              solid.quad(
                [ax - u, y + 7.2, az - v],
                [ax + u, y + 7.2, az + v],
                [end[0] + u, end[1], end[2] + v],
                [end[0] - u, end[1], end[2] - v],
                silver,
              )
          }
    // Glazed links back to the arcade and to the avenue front.
    cube(solid, -68.6, -62, -246, -238.6, -3, 14, zinc)
    rows(south(-65.3, -238.6), 0, 6.4, 0.4, 13.4, 14, 0.03)
    rows(west(-68.6, -242.3), 0, 7, 5.6, 8.2, 8, 0.03)
    cube(solid, -66, -61, -252, -243, -3, 14, zinc)
    rows(east(-61, -247.5), 0, 8.8, 0.4, 13.4, 14, 0.03)
    for (const at of [
      [-68.6, -62, -246, -238.6],
      [-66, -61, -252, -243],
    ])
      cube(solid, ...at.map((v, i) => v + (i % 2 ? 0.08 : -0.08)), 14, 14.14, silver)
    // The steps follow ground(), which carries the player up them.
    for (let i = 0; i < 40; i++)
      for (let j = 0; j < 4; j++) {
        const q = (i, r, h) => {
          const a = -1.62 + (i * 4.12) / 40
          return [x + r * Math.cos(a), y + h, z + r * Math.sin(a)]
        }
        const r = 10.7 + 0.4 * (j - 1),
          h = -0.13 * j + 0.012
        solid.quad(
          q(i, r + 0.4, h),
          q(i + 1, r + 0.4, h),
          q(i + 1, j ? r : 8, h),
          q(i, j ? r : 8, h),
          0xd9d1c3,
        )
        solid.quad(
          q(i, r + 0.4, h - 0.5),
          q(i + 1, r + 0.4, h - 0.5),
          q(i + 1, r + 0.4, h),
          q(i, r + 0.4, h),
          0xb3aa9c,
        )
      }
  }

  function union() {
    const { x, z, dx, dz, end, bay } = arcade
    const f = facade(x, y, z, dx, dz)
    // The arcade turns the corner of Alfred Street for three more bays.
    const [cx, , cz] = f.pt(-end, 0, 0)
    const g = facade(cx, y, cz, -dz, dx)
    const frame = (f, u, w, first) => {
      f.block(u, 4.3, w, 1.6, -0.35, 1.36, stone, wall)
      f.block(u, 8.9, w, 1.25, -0.35, 1.36, stone, wall)
      f.block(u, 10.15, w, 0.08, -0.32, 1.42, sill)
      f.block(u, 5.82, w, 0.1, -0.28, 0.3, sill)
      const open = first ? w : w - 1.44
      for (const v of [6.05, 6.95]) f.block(u, v, open, 0.06, -0.7, 0.06, dark)
      for (let j = 0; j < 13; j++)
        f.plane(solid, u + open * ((j + 0.5) / 13 - 0.5), 5.9, 0.05, 1.05, -0.72, dark)
      f.block(u, 4.78, 0.26, 0.44, -0.1, 0.24, 0xeadfb9)
    }
    const pier = (f, u, k) => {
      f.block(u, -2, 1.36, 12.1, -0.02, 1.7, stone, wall)
      f.block(u, 10.1, 1.36, 0.95, -0.02, 1.7, k, wall)
    }
    for (let i = 0; i < 14; i++) pier(f, i * bay - end + 0.74, smooth)
    for (let i = 0; i < 13; i++) frame(f, (i + 0.5) * bay - end + 0.74, bay)
    for (let i = 1; i < 4; i++) {
      pier(g, -0.74 - i * 4.1, smooth)
      frame(g, -0.74 - (i - 0.5) * 4.1, 4.1)
    }
    // Ground floor behind the piers, and the terrace on its roof.
    const depth = -3.2
    f.block(1.5, -3, 49.4, 8.4, depth, 0.4, smooth, wall)
    g.block(-9.4, -3, 12.4, 8.4, depth, 0.4, smooth, wall)
    for (let i = 3; i < 13; i++) {
      const u = (i + 0.5) * bay - end + 0.74
      f.block(u, 0, 2.7, 4.1, depth + 0.06, 0.1, dark)
      door(f, u, 2.5, 2.65, depth + 0.12)
      f.window('kinPane', u, 2.75, 2.5, 1.2, depth + 0.1, smoky)
    }
    const deck = [f.pt(-end + 0.2, 0, -0.6), f.pt(end - 0.2, 0, -0.6), [-64, 0, -242], [-121, 0, -242.4]]
    for (const h of [5.3, 5.5])
      solid.face(
        deck.map(([a, , b]) => [a, y + h, b]),
        h > 5.4 ? 0xb9ab9b : smooth,
      )
    // Stone benches stand either side of the trees.
    for (const [a, b] of libraryTrees) {
      if (b < -232) continue
      const u = (a - x) * dx + (b - z) * dz,
        d = (b - z) * dx - (a - x) * dz
      for (const s of [-1, 1]) bench(f, u + s * 2, d, 0.55, 2.6)
    }
    // The low gallery and loading dock on Alfred Street.
    const dock = [
      [-120.5, -242],
      [-107.2, -242],
      [-107.2, -258.8],
      [-122.3, -255.1],
    ]
    dock.forEach(([a, b], i) => {
      const [c, d] = dock[(i + 1) % 4],
        w = Math.hypot(c - a, d - b)
      const F = facade((a + c) / 2, y, (b + d) / 2, (c - a) / w, (d - b) / w)
      F.plane(wall, 0, -3, w, 13.4, 0, stone)
      F.block(0, 10.4, w, 0.16, 0.08, 0.4, sill)
      if (i === 3) {
        F.block(-1.5, -0.4, 7, 4.3, 0.06, 0.1, zinc)
        for (let j = 1; j < 5; j++) F.block(-1.5, -0.4 + j * 0.86, 7, 0.05, 0.1, 0.06, bronze)
        F.block(4.2, -0.4, 3.2, 4.3, 0.05, 0.1, bronze)
        for (const u of [-4.8, -1.6, 1.6, 4.8]) small(F, u, 6.6, 1.7, 1.9)
      }
      if (i === 2) for (const u of [-3, 1, 5]) small(F, u, 6.6, 1.2, 1.7)
    })
    solid.face(
      dock.map(([a, b]) => [a, y + 10.42, b]),
      gravel,
    )
  }
  const small = (f, u, v, w, h, d = 0) => {
    f.plane(solid, u, v - 0.08, w + 0.16, h + 0.16, d + 0.02, dark)
    f.window('kinPane', u, v, w, h, d + 0.04, smoky)
    f.block(u, v - 0.22, w + 0.3, 0.14, d + 0.12, 0.16, sill)
  }
  // A thick stone slab on two feet, w across the facade and l along its depth.
  function bench(f, u, d, w, l) {
    const [x, , z] = f.pt(u, 0, d),
      v = ground(x, z) - y,
      [long, wide] = [Math.max(w, l), Math.min(w, l)]
    f.block(u, v + 0.34, w, 0.14, d + l / 2, l, smooth)
    for (const s of [-1, 1])
      if (l > w) f.block(u, v - 0.2, wide * 0.8, 0.56, d + s * long * 0.33 + 0.15, 0.3, sill)
      else f.block(u + s * long * 0.33, v - 0.2, 0.3, 0.56, d + wide * 0.4, wide * 0.8, sill)
    addBlock(
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([s, t]) => {
        const [a, , b] = f.pt(u + (s * w) / 2, 0, d + (t * l) / 2)
        return [a, b]
      }),
      true,
    )
  }

  // The tall stacks behind: a metal box between six pairs of stone stair towers.
  function stacks() {
    mass(panels, -103.4, -80.8, -318.7, -243.4, 5, 23, zinc)
    mass(wall, -101.7, -82.4, -319.5, -242.5, -3, 23.3)
    for (const side of [-1, 1]) {
      const middle = -92.1,
        f = side > 0 ? south(middle, -243.4) : north(middle, -318.7)
      for (const u of [-10.5, 10.5]) rows(f, u, 1.5, 5.6, 7.6, 6, 0.04)
    }
    const f = south(-92.05, -242.5)
    // The terrace bay window and the row of spikes above it.
    const bay = [
      [-4.2, 0],
      [-3, 1.9],
      [3, 1.9],
      [4.2, 0],
    ]
    for (let i = 0; i < 3; i++) {
      const [a, , b] = f.pt(bay[i][0], 0, bay[i][1]),
        [c, , d] = f.pt(bay[i + 1][0], 0, bay[i + 1][1]),
        w = Math.hypot(c - a, d - b)
      const F = facade((a + c) / 2, y, (b + d) / 2, (c - a) / w, (d - b) / w),
        n = i === 1 ? 4 : 1
      for (let j = 0; j < n; j++) {
        const u = w * ((j + 0.5) / n - 0.5)
        for (let k = 0; k < 4; k++)
          F.window('kinPane', u, 5.5 + 2.75 * k, w / n, 2.75, 0, k % 2 ? glassy : smoky)
      }
      for (let k = 0; k <= 4; k++) F.plane(solid, 0, 5.46 + 2.73 * k, w, 0.09, 0.04, dark)
      for (let j = 0; j <= n; j++) rib(F, w * (j / n - 0.5), 5.5, 17.5, 0)
    }
    solid.face(
      bay.map(([u, d]) => f.pt(u, 16.5, d)),
      dark,
    )
    for (let j = -3; j <= 3; j++) f.block(j * 1.05, 21.6, 0.08, 2.9, 0.16, 0.08, 0xf1f1ea)
    // The boxed window at the foot of the east tower.
    cube(solid, -75.6, -69.6, -242, -239.8, 5.5, 12.4, dark)
    for (const s of [-1, 1])
      for (const v of [5.7, 9]) south(-72.6, -239.8).window('kinPane', s * 1.45, v, 2.8, 3.2, 0.03, glassy)

    for (const z of libraryTowers)
      for (const s of [-1, 1]) {
        const inner = s < 0 ? -103.3 : -80.9,
          outer = inner + s * 5,
          foot = s < 0 ? -111.8 : -72,
          base = s < 0 ? -4 : 5,
          [z0, z1] = [z - 1.68, z + 1.68]
        const [low, high] = s < 0 ? [14.6, 18.4] : [13.6, 18.4]
        mass(wall, Math.min(inner, outer), Math.max(inner, outer), z0, z1, base, 26.4)
        // The buttress at its foot has a sloping metal back.
        for (const b of [z0, z1])
          wall.quad(
            [outer, y + base, b],
            [foot, y + base, b],
            [foot, y + low, b],
            [outer, y + high, b],
            stone,
            Math.abs(foot - outer) / 4,
            (high - base) / 4,
          )
        wall.quad(
          [foot, y + base, z0],
          [foot, y + base, z1],
          [foot, y + low, z1],
          [foot, y + low, z0],
          stone,
          0.84,
          (low - base) / 4,
        )
        solid.quad(
          [foot + s * 0.12, y + low, z0 - 0.08],
          [foot + s * 0.12, y + low, z1 + 0.08],
          [outer, y + high, z1 + 0.08],
          [outer, y + high, z0 - 0.08],
          0x4c5a66,
        )
        const face = s < 0 ? west(outer, z) : east(outer, z)
        for (const u of [-1.3, 1.3]) rib(face, u, 18.6, 27.6, 0)
        if (s < 0) for (const v of [0.2, 5.2, 10.2]) small(west(foot, z), 0, v, 0.6, 1)
      }
  }

  // Alfred Street: tall green glass between concrete fins, stepping back below the metal top.
  function alfred() {
    mass(solid, -107.6, -103, -319.4, -251.2, -4, 15, zinc)
    cube(solid, -105.6, -103, -318.4, -245, 15, 17.6, zinc)
    for (const [a, b] of [
      [-310.17, -285.33],
      [-276.12, -251.18],
    ]) {
      const f = west(-107.6, (a + b) / 2),
        w = b - a,
        n = 6
      for (let j = 0; j < n; j++) {
        const u = w * ((j + 0.5) / n - 0.5)
        rows(f, u, w / n, 0, 15, 10, 0.03, j % 2 ? glassy : 0xa2b88c)
        small(f, u, -2.1, 1.6, 0.9)
        rows(west(-105.6, (a + b) / 2), u, w / n, 15.2, 2.3, 2, 0.03)
      }
      f.plane(wall, 0, -4, w, 3.9, 0.01, stone)
      for (let j = 1; j < n; j++) {
        const u = w * (j / n - 0.5)
        f.block(u, -3, 0.62, 18.6, 0.75, 0.75, smooth)
        for (const s of [-0.12, 0.12]) rib(f, u + s, -0.5, 16.9, 0.75)
      }
    }
    for (const z of [-280.7, -314.9]) rows(west(-107.6, z), 0, 2.4, 0, 14.6, 10, 0.03)
    // A walled terrace fills the hollow in front of the northern half.
    const f = west(-111.6, -297.75)
    f.block(0, -4, 24.9, 3.1, 0, 0.4, stone, wall)
    f.block(0, -0.9, 24.9, 0.1, 0.06, 0.52, sill)
    for (const v of [-0.35, 0.1]) f.block(0, v, 24.9, 0.07, -0.17, 0.07, dark)
    for (let j = 0; j <= 16; j++) f.block((j / 16 - 0.5) * 24.7, -0.8, 0.07, 0.95, -0.17, 0.07, dark)
    cube(solid, -111.2, -107.6, -310.2, -285.3, -4, -1.6, sill)
  }

  // University Avenue: stone bays between fins, with deep glazed slots behind them.
  function avenue() {
    const top = 13.2,
      f = east(-60, -281.9)
    cube(solid, -81, -65.2, -312.8, -246, -4, top, zinc)
    cube(solid, -80.8, -65.6, -312.6, -246.2, top, top + 0.1, gravel)
    cube(solid, -65.45, -65.12, -312.8, -250, top, top + 0.25, sill)
    cube(wall, -66, -62, -312.8, -250, -4, 4.4, stone)
    cube(wall, -66, -60.9, -312.8, -250, 3.9, 5, stone)
    cube(solid, -66, -60.8, -312.8, -250, 5, 5.12, sill)
    const slots = [-251.7, ...libraryBays.slice(1).map((z) => z + 4.215), -309.9]
    for (const [i, z] of slots.entries()) {
      const w = i === 7 ? 1.4 : i ? 4.4 : 2.2
      rows(east(-65.2, z), 0, w + 1, 5.1, 7.6, 8, 0.04)
      small(east(-62, z), 0, 0.8, Math.min(3.3, w), 2.9)
      f.block(-281.9 - z, 4.35, 0.26, 0.4, -0.72, 0.18, 0xeadfb9)
    }
    for (const z of libraryBays) {
      const g = east(-60.9, z)
      cube(wall, -65.4, -60.9, z - 2, z + 2, 5, top, stone)
      cube(solid, -65.46, -60.84, z - 2.05, z + 2.05, top, top + 0.12, sill)
      small(g, 0, 8.3, 2.4, 3)
      g.block(0, 8.3, 0.08, 3, 0.09, 0.05, redwood)
      g.block(0, 9.9, 2.4, 0.08, 0.09, 0.05, redwood)
      slit(g, 0, 5.4, 0.45, 2.5, 0)
      small(east(-62, z), 0, 0.8, 2.3, 2.9)
      for (const s of [-1, 1]) {
        const u = s * 1.62
        g.block(u, -3, 0.76, 17.2, 0.9, 1.7, stone, wall)
        for (const t of [-0.14, 0.14]) rib(g, u + t, 0.3, 15.4, 0.9)
      }
    }
    // Low walls and benches face each other across the tree beds.
    for (const [x, z] of libraryTrees) {
      if (z > -232) continue
      const v = ground(-53, z) - y
      cube(wall, -53.4, -52.9, z - 2.2, z + 2.2, v - 0.4, v + 0.85, stone)
      cube(solid, -53.46, -52.84, z - 2.26, z + 2.26, v + 0.85, v + 0.97, sill)
      addBlock(box(-53.15, z, 0.5, 4.4), true)
      bench(f, -281.9 - z, 13.2, 3, 0.7)
    }
    for (const z of [-263, -280.3, -300]) lamp(solid, f, -281.9 - z, 15.6)
    // Sloping glass over the atrium, broken by the reading room in the middle.
    const pitch = [
      [-80.8, 18.2],
      [-74.6, 16.3],
      [-72, 13.2],
    ]
    for (const [a, b] of [
      [-310.2, -285.3],
      [-276.1, -251.2],
    ]) {
      const n = 12
      for (let i = 0; i < 2; i++) {
        const [[x0, h0], [x1, h1]] = [pitch[i], pitch[i + 1]]
        const q = (x, h, j, up = 0) => [x, y + h + up, a + ((b - a) * j) / n]
        for (let j = 0; j < n; j++)
          solid.quad(
            q(x0, h0, j),
            q(x0, h0, j + 1),
            q(x1, h1, j + 1),
            q(x1, h1, j),
            (i + j) % 3 ? 0x5f9c94 : 0x74b0a5,
          )
        for (let j = 0; j <= n; j++)
          solid.quad(
            q(x0, h0, j, 0.06),
            q(x0, h0, j + 0.06, 0.06),
            q(x1, h1, j + 0.06, 0.06),
            q(x1, h1, j, 0.06),
            silver,
          )
        for (const t of i ? [0, 0.97] : [0, 0.33, 0.66]) {
          const m = (s) => [x0 + (x1 - x0) * s, h0 + (h1 - h0) * s]
          solid.quad(
            q(...m(t), 0, 0.08),
            q(...m(t), n, 0.08),
            q(...m(t + 0.03), n, 0.08),
            q(...m(t + 0.03), 0, 0.08),
            silver,
          )
        }
      }
    }
    mass(panels, -76, -65.6, -285.6, -275.8, top, 19.4, zinc)
    rows(east(-65.6, -280.7), 0.4, 1.5, top + 0.3, 5.6, 6, 0.04)
    // Roof lights and the open well of the ventilation plant.
    for (const [x, z, w, d] of [
      [-96, -312.5, 5, 1.6],
      [-95.5, -306.5, 4.6, 2],
      [-95.5, -303, 4.6, 2],
      [-88, -281, 4.6, 1.6],
    ]) {
      cube(solid, x - w / 2, x + w / 2, z - d / 2, z + d / 2, 23.3, 23.9, silver)
      cube(
        solid,
        x - w / 2 + 0.15,
        x + w / 2 - 0.15,
        z - d / 2 + 0.15,
        z + d / 2 - 0.15,
        23.9,
        23.95,
        0x93b4bd,
      )
    }
    cube(solid, -94.5, -88, -268, -251, 23.3, 23.9, sill)
    cube(solid, -94.1, -88.4, -267.6, -251.4, 23.9, 23.94, dark)
    for (const z of [-263, -256]) solid.rod(-91.2, y + 23.9, z, 1.4, 0.4, zinc, 1.4, 12)
  }

  // The pavilion stands on open columns, with the lane and the public walk passing underneath.
  function pavilion() {
    const high = 11.7
    cube(wall, -69.4, -54.5, -325.6, -312.6, -3, 4.5, stone)
    mass(wall, -69.4, -50.5, -331, -312.7, 4.5, high)
    cube(solid, -69.3, -50.6, -330.9, -312.8, 4.42, 4.5, 0xbbb3a6)
    for (const z of [-315.6, -319.6, -323.4]) small(east(-54.5, z), 0, 0.8, z > -316 ? 2.4 : 3.2, 3)
    for (const x of [-57.8, -62, -66]) small(north(x, -325.6), 0, 0.8, 2.8, 3)
    // The western part steps down beside the towers.
    cube(wall, -79.4, -69.4, -326, -318, -3, 3.8, stone)
    mass(wall, -79.4, -69.4, -329, -318, 3.8, 11.2)
    for (const x of [-79, -72]) cube(wall, x - 0.35, x + 0.35, -329, -328.6, -2, 3.8, stone)
    for (const u of [-2.6, 2.6]) small(north(-74.4, -329), u, 6.6, 1.3, 2)

    for (const [x, z] of libraryColumns) {
      const corner = x === -50.4 && z === -331,
        lane = z === -331 && !corner,
        tall = z > -319,
        under = z < -320 && z > -324
      const topmost = under ? 4.6 : tall ? 15 : 12.7
      cube(wall, x - 0.5, x + 0.5, z - 0.5, z + 0.5, -3, topmost, stone)
      if (under) continue
      const faces = [...(lane ? [] : [east(x + 0.5, z)]), ...(lane || corner ? [north(x, z - 0.5)] : [])]
      for (const f of faces) for (const t of [-0.16, 0.16]) rib(f, t, 0.3, topmost + 1.1, 0)
    }
    const f = east(-50.5, -315.65)
    // A taller stone bay stands beside the avenue front.
    mass(wall, -56, -50.45, -318.1, -313.2, high, 14)
    f.block(0, 6, 4, 0.18, 0.2, 0.3, sill)
    slit(f, 0, 6.4, 0.55, 3.6, 0.06)
    small(f, 0, 12, 0.6, 0.7, 0.06)
    const end = east(-50.5, -328.6)
    end.block(0, 6, 3.7, 0.18, 0.2, 0.3, sill)
    slit(end, 0, 6.4, 0.5, 3.8, 0)
    for (const x of [-52.6, -60, -67.1]) {
      const g = north(x, -331)
      g.block(0, 6, 3.2, 0.18, 0.2, 0.3, sill)
      slit(g, 0, 6.4, 0.5, 3.8, 0)
    }
    // The glass box over the walk.
    const o = east(-50.5, -322.25)
    o.block(0, 4.7, 7.2, 7.9, 1.6, 1.8, zinc)
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 4; i++)
        o.window(
          'kinPane',
          (j - 2.5) * 1.16,
          6 + 1.6 * i,
          1.12,
          1.55,
          1.63,
          i === 1 || i === 2 ? glassy : 0x757a66,
        )
    for (let j = 0; j <= 6; j++) rib(o, (j - 3) * 1.16, 5.6, 13.5, 1.6)
    for (let i = 0; i <= 4; i++) o.plane(solid, 0, 5.95 + 1.6 * i, 7, 0.08, 1.66, silver)
    for (const g of [north(-49.7, -325.85), south(-49.7, -318.65)]) rows(g, 0, 1.3, 6, 6.4, 4, 0.03)
    // A blunt pyramid of metal with four small roof lights.
    const base = [
        [-65.1, -318.2],
        [-56.9, -318.2],
        [-56.9, -326.4],
        [-65.1, -326.4],
      ],
      apex = [-61, y + 16.2, -322.3]
    base.forEach(([a, b], i) => {
      const [c, d] = base[(i + 1) % 4]
      solid.face([[a, y + high + 0.1, b], [c, y + high + 0.1, d], apex], tile)
    })
    // Pickets close the north side between the columns.
    const fence = north(-59.7, -331.15)
    for (const v of [0.35, 1.45]) fence.block(0, v, 18.6, 0.07, 0, 0.07, bronze)
    for (let j = 0; j < 62; j++) fence.plane(solid, (j / 61 - 0.5) * 18.5, -0.4, 0.09, 2.1, 0.03, bronze)
  }

  function plaza() {
    const x = -52.2,
      z = -227.2,
      v = ground(x, z)
    const f = facade(x, v, z, Math.cos(-0.35), Math.sin(-0.35))
    f.block(0, -0.4, 4.2, 1.45, 0.3, 0.6, stone, wall)
    f.block(0, 1.05, 4.3, 0.12, 0.35, 0.7, sill)
    sign(f, 'Joseph S. Stauffer Library', 0.45, 3.8, 0.32)
    addBlock(
      [
        [-2.1, 0.3],
        [2.1, 0.3],
        [2.1, -0.3],
        [-2.1, -0.3],
      ].map(([u, d]) => {
        const [a, , b] = f.pt(u, 0, d)
        return [a, b]
      }),
      true,
    )
    for (const [x, z] of [
      [-60.5, -224.6],
      [-45.4, -227.6],
    ]) {
      solid.rod(x, ground(x, z) - 0.1, z, 0.62, 0.8, smooth, 0.82, 12)
      solid.rod(x, ground(x, z) + 0.68, z, 0.7, 0.35, 0x6f7f3d, 0.35, 8)
      addBlock(box(x, z, 1.3, 1.3), true)
    }
  }

  entrance()
  union()
  plaza()
  finish()
  stacks()
  alfred()
  finish()
  avenue()
  pavilion()
  finish()
}
