import { arcCourt, libraryRoof } from './university.js'
import { divisionStreet } from './division.js'
import { serviceFronts } from './services.js'
import { academicFronts } from './academic.js'
import { residenceFronts } from './residences.js'
import { ground, addBlock } from './map.js'
import { trim, grey, cream, sill, dark, bronze, tile } from './facade.js'
import { paint, batch } from './mesh.js'
import { westWing } from './jduc.js'
import { moreHalls } from './halls.js'
import { gaels } from './fields.js'

export function campusFronts(scene, kit, sign) {
  const { facade, solid, panels, wall, flags, flush } = kit
  const both = [-1, 1]
  const south = (x, z, angle = 0.083, y = ground(x, z)) => facade(x, y, z, Math.cos(angle), Math.sin(angle))
  function footprint(f, u, width, d, back = -0.1) {
    addBlock(
      [
        [-1, d],
        [1, d],
        [1, back],
        [-1, back],
      ].map(([s, t]) => {
        const [x, , z] = f.pt(u + (s * width) / 2, 0, t)
        return [x, z]
      }),
    )
  }
  function railings(f, u, v, w, h, d, n, rails = [-0.47, 0.47], k = bronze) {
    f.stairs(u, v, w, h, d, n)
    for (let m of rails) {
      const x = u + w * m
      for (let j = 0; j <= n; j += 2)
        f.block(x, v + h * (1 - j / n) - 0.18, 0.061, 1.17, d + 0.32 * j, 0.077, k)
      for (let a of [0.53, 0.99])
        for (let s of both) {
          const p = (j, b) => f.pt(x + s * 0.035, v + h * (1 - j / n) + a + b, d + j * 0.32)
          solid.quad(p(0, 0), p(n, 0), p(n, 0.066), p(0, 0.066), k)
        }
    }
  }
  function doorway(f, u, v, w, h, d, n = 2, k = bronze) {
    f.block(u, v, w + 0.32, h + 0.18, d, 0.35, k)
    for (let j = 0; j < n; j++) {
      const a = u + ((j + 0.5 - n / 2) * w) / n
      f.window('portal', a, v, w / n - 0.07, h, d + 0.039)
      for (let s of both) f.block(a + s * 0.12, v + 0.92, 0.045, 0.51, d + 0.126, 0.087, trim)
    }
    f.block(u, v + h + 0.025, w + 0.45, 0.12, d + 0.13, 0.22, k)
  }
  function goodwin() {
    const f = south(241.47, -198.65, 0.09)
    const k = 0xd5ccbb
    // Stair and lift cores step up independently above the slab.
    f.block(0, -1, 9, 8, 0.12, 9, k, panels)
    for (let s of both) {
      const u = s * 2.29,
        h = s < 0 ? 28.9 : 27.5,
        d = s < 0 ? -0.38 : -1.13
      f.block(u, 5.6, 4.29, h - 5.6, d, 10, k, panels)
      f.block(u, h, 4.51, 0.29, d + 0.13, 10.23, bronze)
      f.block(u, 5.62, 4.34, 0.36, d + 0.17, 1.12, sill)
      for (let j = 0; j < 6; j++) {
        f.window('black', s * 4.57, 7.94 + j * 3.29, 0.62, 1.64, d - 0.34)
      }
      f.block(s * 4.27, -1, 0.41, 6.49, 0.47, 5, 0xc5bda9)
    }
    f.block(0, 6, 0.43, 19.88, -1.25, 6, dark)
    for (let i = 0; i < 6; i++) f.window('black', 0, 7.33 + i * 3.18, 0.35, 1.72, -1.18)
    f.block(0, 5.43, 9.15, 0.28, 0.64, 2.39, bronze)
    f.block(0, 5.51, 8.98, 0.21, 0.7, 2.42, trim)
    doorway(f, 0, 2.06, 5.52, 3.1, 0.32, 3)
    f.block(0, 5.33, 10, 0.29, 2.49, 2.64, trim)
    f.block(0, 5.62, 10, 0.09, 2.55, 2.69, dark)
    f.block(0, 5.7, 7.2, 0.96, 1.83, 2.46, k)
    sign(f, 'GOODWIN HALL', 5.75, 6.78, 1.85)
    f.block(0, -0.58, 8.71, 2.64, 1.47, 2, sill)
    railings(f, 0, -0.18, 8.3, 2.24, 1.47, 14, [-0.49, -0.16, 0.16, 0.49])
    footprint(f, 0, 8.8, 1.47)
    const link = south(252.47, -211.35)
    link.block(0, 4.4, 9.52, 4.31, 0.55, 4.41, k, panels)
    link.curtain(0, 5.04, 9.48, 2.97, 0.61, 4, 1, sill)
    link.block(0, 8.65, 9.82, 0.22, 0.79, 4.9, dark)
    flush()
  }
  function victoria() {
    const f = south(-277.38, 78.55, -0.18, ground(-274.43, 58.89))
    f.block(0, -2, 11.82, 27.14, 0.16, 2.4, 0xd5cab7, wall)
    f.block(0, 24.84, 12.05, 0.29, 0.38, 0.61, trim)
    for (let j = -2; j <= 2; j++)
      for (let l = 1; l <= 6; l++) {
        const u = j * 2.46,
          v = 3.586 * l + 0.89
        if (l === 1 && Math.abs(j) < 2) continue
        f.window((j + l) % 4 ? 'vic' : 'vicShade', u, v, 1.48, 1.79, 0.23)
        f.block(u, v - 0.13, 1.64, 0.14, 0.41, 0.26, trim)
        f.block(u, v + 1.79, 1.62, 0.11, 0.33, 0.18, trim)
      }
    f.block(0, -2, 9.52, 7.41, 2.39, 3.4, 0xcabda7, wall)
    f.block(0, 5.4, 9.83, 0.21, 2.65, 3.36, trim)
    f.block(0, 0.71, 6.98, 4.54, 2.7, 1, 0xb4a58d)
    for (let s of both) {
      f.block(s * 3.21, 0.59, 0.71, 4.43, 3.22, 0.68, trim)
      f.block(s * 4.12, 1.25, 0.48, 2.92, 2.49, 0.26, bronze)
      f.window('vic', s * 4.12, 1.28, 0.36, 2.85, 2.53)
      f.block(s * 3.19, 3.37, 0.46, 0.61, 3.41, 0.22, dark)
      f.block(s * 3.19, 3.47, 0.29, 0.42, 3.43, 0.14, 0xffdf91)
    }
    doorway(f, 0, 0.85, 5.62, 3.27, 2.87, 3, cream)
    f.block(0, 4.35, 7.16, 0.83, 3.25, 0.91, trim)
    sign(f, 'VICTORIA HALL', 4.36, 6.48, 3.29)
    f.block(0, -1.9, 10.46, 2.75, 4.4, 2.4, sill)
    railings(f, 0, -1.36, 10.12, 2.21, 4.4, 14, [-0.48, -0.16, 0.16, 0.48], dark)
    footprint(f, 0, 10.25, 4.37)
    for (let s of both) {
      f.block(5.02 * s, 0.85, 0.119, 6.6, 4.21, 0.12, bronze)
      const p = f.pt(s * 5.02, 5.26, 4.19)
      solid.rod(...p, 0.18, 0.23, trim)
      flags.quad(
        f.pt(s * 5.02 - 0.45, 5.3, 4.3),
        f.pt(s * 5.02 + 0.45, 5.3, 4.3),
        f.pt(s * 5.02 + 0.45, 7.36, 4.3),
        f.pt(s * 5.02 - 0.45, 7.36, 4.3),
        0xffffff,
      )
    }
    flush()
  }
  function biosciences() {
    const stone = 0xe3d5bf,
      frame = 0xc5d1c9
    for (const side of [1, -1]) {
      const f = side > 0 ? south(338.57, -8.62, -1.633) : south(284.31, -7.67, 1.51)
      // Glass stair column, recessed entrance and staggered laboratory bays.
      const panes = (u, v, w, h, d, n, levels) => {
        f.block(u, v, w, h, d, 1.32, 0x214244)
        for (let row = 0; row < levels; row++) {
          const y = v + (h * row) / levels
          for (let i = 0; i < n; i++)
            f.window(
              'jade',
              u + w * ((i + 0.5) / n - 0.5),
              y,
              w / n,
              h / levels,
              d + 0.06,
              (i + row) % 3 ? 0xffffff : 0xd2edec,
            )
          f.block(u, y, w, 0.13, d + 0.19, 0.23, frame)
        }
        for (let i = 0; i <= n; i++) f.block(u + w * (i / n - 0.5), v, 0.1, h, d + 0.16, 0.21, frame)
      }
      f.block(0, -1.55, 18.22, 20.64, 0.33, 6, stone, panels)
      panes(3.58, -0.28, 3.01, 19.39, 0.61, 1, 5)
      panes(-4.91, 0.59, 6.02, 8.86, 0.53, 2, 2)
      doorway(f, -0.41, 1.04, 3.38, 3.85, 0.78, 1, frame)
      for (let [u, w, d, base] of [
        [-7.92, 5.54, 2.68, 9.16],
        [-0.36, 4.78, 1.85, 4.92],
        [7.48, 4.63, 2.74, 0.01],
        [12.72, 5.91, 1.21, 0],
      ]) {
        f.block(u, base, w, 19.36 - base, d, 5, stone, panels)
        if (base > 0) f.block(u, base, w + 0.14, 0.15, d + 0.21, 5, sill)
        for (let s of both) f.block(u + s * (w / 2 - 0.27), base, 0.57, 19.37 - base, d + 0.16, 3.81, stone)
        for (let i = 0; i < 4; i++) {
          const v = 0.41 + i * 4.68
          if (v < base - 0.08) continue
          panes(u, v, w - 1.03, 3.72, d + 0.05, 1, 1)
          f.block(u, v - 0.15, w - 0.81, 0.19, d + 0.39, 0.72, cream)
        }
        f.block(u, 19.3, w + 0.17, 0.24, d + 0.25, 5.48, cream)
      }
      // The glass corner projects forward of the concrete, with a glazed return.
      const tower = 7.48
      for (let l = 0; l < 4; l++) {
        const v = 4.68 * l + 0.15
        panes(tower, v, 4.22, 4.36, 3.36, 1, 1)
        f.block(tower, v - 0.17, 4.56, 0.23, 3.74, 1.34, trim)
      }
      f.block(tower, 18.66, 4.53, 0.68, 3.68, 1.29, stone)
      const [X, Y, Z] = f.pt(tower - 2.11, 0, 2.29)
      const returnFace = south(X, Z, (side > 0 ? -1.633 : 1.51) + Math.PI / 2, Y)
      for (let l = 0; l < 4; l++) returnFace.window('jade', 0, 0.15 + 4.68 * l, 2.31, 4.36, 0.06)
      doorway(f, tower, 0.09, 1.65, 3.14, 3.64, 1, frame)
      footprint(f, tower, 4.27, 3.65, 2)
      f.block(-8.55, -1, 1.12, 10.2, 2.59, 1.52, stone)
      f.block(-5.59, -1, 0.48, 10.2, 2.66, 0.67, stone)
      panes(-10.64, -0.52, 3.16, 9.61, 0.89, 1, 2)
      panes(-3.54, 9.23, 1.93, 9.93, 0.71, 1, 2)
      f.block(-0.42, 4.95, 4.89, 1.39, 2.24, 2.31, stone)
      sign(f, 'BIOSCIENCES COMPLEX', 5.25, 4.96, 2.28, -0.42)
      f.block(-2.21, -0.94, 8.21, 1.98, 2.31, 2.4, 0xcac2b6)
      railings(f, -2.21, -0.24, 8, 1.28, 2.31, 8, [-0.48, 0.48])
      footprint(f, 1.96, 27.06, 2.29)
      const [lx, ly, lz] = f.pt(4.34, 0, 5.7)
      solid.rod(lx, ly - 0.52, lz, 0.088, 4.93, bronze)
      solid.rod(lx, ly - 0.54, lz, 0.19, 1.36, dark, 0.115)
      solid.rod(lx, ly + 4.31, lz, 0.21, 0.51, 0xfff4d9, 0.27)
      solid.rod(lx, ly + 4.8, lz, 0.36, 0.24, dark, 0.06)
      for (let u of [-8.35, 12.26]) {
        const [x, y, z] = f.pt(u, 0, 5.19)
        solid.rod(x, y - 0.66, z, 0.82, 1.36, sill, 1.11, 12)
        solid.rod(x, y + 0.7, z, 1.05, 0.48, 0x47652b, 0.78, 12)
        solid.rod(x, y + 1.18, z, 0.78, 0.28, 0x759335, 0.25, 12)
      }
      // Set-back rooftop greenhouse.
      f.block(2.4, 18.4, 13.24, 4.91, -2.2, 8.61, frame)
      f.curtain(2.4, 19.46, 13.07, 3.76, -2.15, 6, 1, frame)
      f.block(2.4, 23.22, 13.55, 0.18, -1.91, 9, trim)
    }
    flush()
  }
  function mitchell() {
    const f = south(73.18, -220.02)
    // The original gym sits between two taller curtain-wall additions.
    const stone = 0xd8cfc4
    f.block(0, -1.4, 33.64, 16.84, 0.33, 2.43, stone, wall)
    f.block(0, 14.96, 33.81, 0.54, 0.79, 2.23, 0x685f59)
    f.block(0, 15.44, 34, 0.25, 1.06, 2.74, dark)
    f.block(0, -0.64, 33.8, 1.2, 0.51, 1.54, sill)
    f.block(0, 4.54, 33.8, 0.15, 0.56, 1, 0xbeb1a3)
    for (let j = -2; j <= 2; j++) {
      const u = j * 6.28
      f.window('gymnasium', u, 6.09, 3.48, 7.99, 0.43, j % 2 ? 0xffe7ca : 0xffffff)
      f.block(u, 6, 3.74, 0.22, 0.61, 0.57, trim)
      for (let s of both) f.block(u + 1.73 * s, 6.23, 0.136, 7.08, 0.58, 0.28, 0xb4a696)
      if (j)
        for (let l of [-1, 0, 1]) {
          const a = u + l * 1.12
          f.window('gymnasium', a, 1.31, 1.13, 2.72, 0.45)
          f.block(a, 1.25, 1.13, 0.16, 0.61, 0.31, trim)
        }
      if (j < 2) {
        const k = u + 3.14
        f.block(k, 0.55, 0.088, 14.48, 0.61, 0.3, 0x625e5a)
        for (let h of [1.4, 4.9, 9, 13.1]) f.block(k, h, 0.23, 0.09, 0.72, 0.39, dark)
      }
    }
    // Slate courses run parallel to Union Street, including the overhang.
    for (let j = 0; j < 20; j++) {
      const p = (u, i) => f.pt(u, 15.65 + 0.284 * i, 1.13 - 0.351 * i)
      solid.quad(p(-16.99, j), p(16.99, j), p(16.99, j + 1), p(-16.99, j + 1), j % 2 ? 0x384252 : 0x414b59)
    }
    for (const s of both) {
      solid.face(
        [f.pt(16.96 * s, 15.57, 1.11), f.pt(16.96 * s, 21.33, -5.89), f.pt(16.96 * s, 15.57, -12.88)],
        stone,
      )
    }
    solid.quad(
      f.pt(-17, 21.33, -5.89),
      f.pt(17, 21.33, -5.89),
      f.pt(17, 15.57, -12.88),
      f.pt(-17, 15.57, -12.88),
      tile,
    )
    f.block(0, 21.31, 34.18, 0.16, -5.8, 0.22, dark)
    for (let s of both) {
      const u = s * 16.34
      f.block(u, -0.86, 2.36, 16.28, 1.56, 3.76, grey, wall)
      for (let l = 0; l < 28; l++) {
        for (let side of both) {
          const width = l % 2 ? 0.39 : 0.87
          f.block(
            u + side * (1.16 - width / 2),
            l * 0.52 + 0.35,
            width,
            0.5,
            1.6,
            0.34,
            [0x908578, 0xc4bcb3, 0xa29a92, 0x786f68, 0xc6beb4][(l * 3 + side + 1) % 5],
          )
        }
      }
      for (let v of [0.15, 13.49, 15.26, 16.84]) f.block(u, v, 2.65, 0.25, 1.77, 3.61, sill)
      f.block(u, 15.47, 2.03, 1.42, 1.45, 3.01, stone, wall)
      f.window('louver', u, 15.59, 0.53, 1.13, 1.54)
      f.gable(u, 17.08, 2.54, 1.21, 1.66, 3.45, stone, wall, sill)
      f.window('narrow', u, 1.74, 0.61, 1.51, 1.65)
      const w = s > 0 ? 13.53 : 11.72,
        d = s > 0 ? -4.42 : -6.1,
        a = s > 0 ? 25.8 : -22.17
      f.block(a, -1.4, w, 19.81, d, 4.86, dark)
      f.curtain(a, -0.19, w, 18.43, d + 0.05, Math.round(w / 2.84), 3, 0x465559)
      f.block(a, 18.23, w + 0.46, 0.23, d + 0.55, 6.48, bronze)
      for (let i = 0; i < 6; i++)
        f.block(a - w / 2 + ((i + 0.5) * w) / 6, 0, 0.046, 18.21, d + 0.29, 0.27, dark)
      // The glass returns into the recess at either side of the old gym.
      const [x, y, z] = f.pt(a + (s * w) / 2, 0, d - 2.43)
      south(x, z, 0.083 - (s * Math.PI) / 2, y).curtain(0, 0, 4.87, 18.3, 0.02, 2, 3)
      if (s > 0) {
        doorway(f, a + 2.77, 0, 4.11, 3.51, d + 0.31)
        f.block(a + 3.23, 3.73, 8.35, 0.32, d + 2.32, 2.81, bronze)
        f.block(a + 3.23, 3.65, 8.35, 0.08, d + 2.33, 2.89, 0xb57540)
      }
    }
    f.block(0, -0.35, 5.13, 6.27, 1.22, 1.44, stone, wall)
    f.gable(0, 5.85, 5.78, 1.19, 1.39, 1.92, grey, wall, sill)
    f.window('wood', 0, 0.15, 3.12, 4.4, 1.34)
    f.arcade(0, 2.98, 1.47, 1.68, 0.41, trim)
    for (let s of both) {
      f.block(s * 1.8, 0.05, 0.68, 3.14, 1.76, 0.62, trim)
      f.block(s * 1.8, 2.83, 0.87, 0.33, 1.9, 0.78, sill)
      f.block(s * 2.19, 0.03, 0.23, 3.96, 1.57, 0.49, sill)
      f.block(s * 2.51, 2.46, 0.32, 0.7, 1.63, 0.41, dark)
      f.block(s * 2.51, 2.58, 0.23, 0.42, 1.68, 0.13, 0xffda82)
    }
    f.block(0, 4.84, 3.97, 0.89, 1.51, 0.51, sill)
    sign(f, 'MITCHELL HALL', 4.99, 3.96, 1.53)
    f.block(0, 5.74, 1.03, 0.81, 1.59, 0.33, cream)
    flags.quad(
      f.pt(-0.31, 5.8, 1.63),
      f.pt(0.31, 5.8, 1.63),
      f.pt(0.31, 6.53, 1.63),
      f.pt(-0.31, 6.53, 1.63),
      0xffffff,
    )
    footprint(f, 0, 34.43, 1.61)
    flush()
  }
  function arc() {
    const f = south(46.86, -338.82),
      steel = 0x505761
    // Two-storey glazed link at the head of the Earl Street approach.
    f.block(0, -1.2, 11.2, 13.91, 0.21, 4.4, steel, panels)
    f.curtain(0, 0, 11.03, 10.42, 0.27, 4, 2, dark)
    for (let j = -2; j <= 2; j++) f.window('fire', j * 2.13, 5.04, 2.12, 4.96, 0.57)
    f.block(0, 10.15, 11.57, 2.51, 1.28, 4.53, steel, panels)
    f.block(0, 12.63, 11.89, 0.24, 1.42, 4.71, dark)
    for (let s of both) {
      f.block(5.05 * s, -1.3, 0.97, 5.36, 3.13, 3.34, steel, panels)
      f.block(5.05 * s, -1.3, 1.06, 2.42, 3.21, 3.56, grey, wall)
    }
    doorway(f, 0, -0.18, 7.62, 3.68, 0.79, 3)
    for (let j = -2; j <= 2; j++) {
      // Warm vestibule lighting behind the black entrance frames.
      const u = j * 1.53
      f.window('fire', u, 0.21, 1.43, 2.49, 0.89)
      f.block(u, 1.22, 1.43, 0.08, 0.99, 0.12, dark)
      f.block(u - 0.37, 1.05, 0.04, 0.54, 1.05, 0.1, trim)
      f.block(u, 2.76, 1.44, 0.49, 0.96, 0.24, 0xb78c4b)
      f.block(u, 3.09, 0.91, 0.052, 1, 0.07, 0xffefab)
    }
    f.block(0, 3.69, 10.89, 1.69, 3.33, 3.24, dark)
    for (let j = -2; j <= 2; j++) f.block(2 * j, 3.647, 0.33, 0.05, 2.63, 0.32, 0xffedab)
    const signboard = paint(
      1536,
      (c) => {
        c.fillStyle = '#0c244b'
        c.fillRect(0, 0, 1536, 256)
        for (let x = 0; x < 1950; x += 63) {
          c.strokeStyle = x % 5 ? '#ffffff12' : '#ffbe45a6'
          c.lineWidth = x % 5 ? 2 : 4
          c.beginPath()
          c.moveTo(x, 0)
          c.lineTo(x - 284, 256)
          c.stroke()
        }
        c.fillStyle = '#10274b'
        c.fillRect(376, 0, 799, 256)
        c.fillStyle = '#f9c442'
        c.fillRect(0, 0, 1536, 5)
        c.fillRect(0, 250, 1536, 6)
        gaels(c, 226, 128, 179)
        c.textAlign = 'center'
        c.font = 'italic 1000 141px Arial'
        c.fillStyle = '#b91a38'
        c.fillText('QUEEN’S', 788, 135, 775)
        c.fillStyle = '#ffc329'
        c.fillText('QUEEN’S', 784, 130, 775)
        c.font = 'bold 69px Arial'
        c.fillStyle = '#fff'
        c.fillText('ATHLETICS AND RECREATION CENTRE', 841, 216, 923)
      },
      256,
    )
    const fascia = batch()
    fascia.quad(
      f.pt(-5.43, 3.72, 3.36),
      f.pt(5.43, 3.72, 3.36),
      f.pt(5.43, 5.35, 3.36),
      f.pt(-5.43, 5.35, 3.36),
      0xffffff,
    )
    fascia.mesh(scene, signboard).castShadow = false
    for (let s of both) {
      const [x, y, z] = f.pt(s * 3.52, 0, s < 0 ? 12.12 : 8.1)
      solid.rod(x, y - 0.64, z, 0.09, 4.36, dark)
      solid.rod(x, y - 0.65, z, 0.18, 1.11, bronze, 0.12)
      solid.rod(x, y + 3.63, z, 0.15, 0.47, 0xffefc1, 0.27)
      solid.rod(x, y + 4.1, z, 0.34, 0.23, dark, 0.07)
    }
    footprint(f, 0, 7.64, 1.02)
    // Views into the fitness floors and the frosted glazing of the opposite wing.
    for (let s of both) {
      const left = s < 0
      const [x, y, z] = f.pt(left ? -5.29 : 4.88, 0, left ? 7.33 : 5.61)
      const g = south(x, z, left ? -1.486 : 1.7289, y)
      const w = left ? 14.76 : 11.48
      if (left) g.block(0, -1.3, w, 11.99, 0.31, 3.41, steel, panels)
      if (left) {
        g.curtain(0, -0.46, w, 9.44, 0.36, 6, 2, steel)
        for (let j = 0; j < 6; j++)
          for (let l = 0; l < 2; l++) {
            const a = w * ((j + 0.5) / 6 - 0.5)
            g.window(l ? 'opal' : 'fire', a, l * 4.61 - 0.33, w / 6 - 0.13, 4.27, 0.56)
            g.block(a, 3.1 + 4.55 * l, 0.97, 0.073, 0.6, 0.08, 0xffe4a1)
          }
        // Treadmill silhouettes and handrails at the windows.
        for (let i = 0; i < 7; i++) {
          const u = (i - 3) * 1.9
          g.block(u, 0.32, 1.49, 0.17, 0.66, 0.08, 0x363a3a)
          g.beam(u + 0.11, 0.45, u + 0.48, 1.58, 0.68, 0.056, dark)
          g.beam(u + 0.26, 1.13, u - 0.34, 1.06, 0.69, 0.042, dark)
          g.block(u + 0.43, 1.47, 0.48, 0.28, 0.71, 0.08, dark)
          g.block(u + 0.41, 1.55, 0.26, 0.11, 0.73, 0.03, 0x97a59d)
        }
        g.block(0, 4.06, w, 0.82, 0.69, 0.71, dark)
        g.block(0, 9, w, 1.07, 0.85, 1.03, trim)
      } else {
        g.block(0, -1.3, w, 11.61, 0.39, 1.98, grey, wall)
        for (let i = 0; i < 3; i++) {
          const a = ((i - 1) * w) / 3
          g.window('opal', a, 0.61, w / 3 - 0.38, 8.17, 0.46)
          g.block(a, 0.39, w / 3 - 0.24, 0.24, 0.73, 0.43, sill)
        }
      }
      g.block(0, 10.19, w + 0.16, 0.62, 0.89, 1.37, dark)
      if (!left)
        for (let j = -3; j <= 3; j++) {
          for (let t of both) g.block(j * 1.26, -0.59, 0.055, 1.42, 1.68 + t * 0.38, 0.055, dark)
          g.block(j * 1.26, 0.79, 0.056, 0.058, 2.07, 0.84, dark)
        }
      const outer = left ? south(24.45, -326.1) : south(86.03, -324.75)
      const width = left ? 32.1 : 71.62
      if (left) outer.block(0, -1.5, width, 12.31, 0.46, 3.21, steel, panels)
      if (left) {
        outer.curtain(0, -0.22, width, 9.96, 0.54, 12, 2)
        outer.block(0, 4.18, width, 0.72, 1.03, 1.31, dark)
        outer.block(0, 9.79, width, 0.86, 1.06, 1.71, cream)
        doorway(outer, 3, 0, 5.82, 3.77, 1.02, 3)
        sign(outer, 'QUEEN’S CENTRE', 4.15, 7.82, 1.1, 3, true)
        outer.block(-0.44, 10.77, 25, 8.45, -11, 18, steel, panels)
        for (let j of [-8, 5]) outer.window('black', j, 11.04, 1.13, 6.84, -10.89)
      } else {
        outer.block(0, -1.2, width, 12.89, 0.55, 4, grey, wall)
        for (let i = -5; i <= 5; i++) {
          outer.window(i % 3 ? 'opal' : 'glass', i * 6.39, 0.88, 5.24, 7.97, 0.68)
          outer.block(i * 6.39, 0.53, 5.59, 0.31, 0.83, 0.67, sill)
        }
        outer.block(0, 11.56, width, 0.45, 0.89, 1.25, dark)
        doorway(outer, -15.25, 0.09, 4.79, 3.98, 0.96)
      }
    }
    flush()
  }
  serviceFronts(kit, { south, sign, doorway, railings, footprint })
  academicFronts(kit, { south, sign, doorway, railings, footprint })
  residenceFronts(kit, { south, sign, doorway, railings, footprint })
  westWing(scene, kit, { sign, doorway, footprint })
  moreHalls(kit, { south, sign, doorway, railings, footprint })
  mitchell()
  divisionStreet(scene, kit, { south, sign, doorway, footprint, railings })
  arc()
  arcCourt(kit, { south, sign, doorway, railings, footprint })
  libraryRoof(kit, south, footprint)
  goodwin()
  victoria()
  biosciences()
}
