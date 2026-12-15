import { ground } from './map.js'
import { cream, trim, grey, sill, bronze, dark, tile } from './facade.js'

// Entrances are oriented along their street elevations, with heights relative to the sidewalk.
export function moreHalls(kit, { south, sign, doorway, railings, footprint }) {
  const { wall, solid, panels, roof, flags, flush } = kit
  const pi = Math.PI,
    both = [-1, 1]
  const north = (x, z, angle = 0, y) => south(x, z, pi + angle, y)
  const east = (x, z, angle = 0, y) => south(x, z, -pi / 2 + angle, y)
  const west = (x, z, angle = 0, y) => south(x, z, pi / 2 + angle, y)
  function banner(f, u, v, d, w = 1.1, h = 2.5) {
    flags.quad(
      f.pt(u - w / 2, v, d),
      f.pt(u + w / 2, v, d),
      f.pt(u + w / 2, v + h, d),
      f.pt(u - w / 2, v + h, d),
      0xffffff,
    )
  }
  function light(f, u, v, d) {
    f.block(u, v, 0.37, 0.82, d, 0.33, dark)
    f.block(u, v + 0.13, 0.26, 0.57, d + 0.04, 0.42, 0xffe3ac)
    f.block(u, v + 0.77, 0.53, 0.11, d + 0.12, 0.5, bronze)
  }
  function stoneBay(f, u, v, w, h, d, kind = 'casement') {
    f.block(u, v - 0.14, w + 0.32, h + 0.29, d, 0.36, 0xbab1a3)
    f.window(kind, u, v, w, h, d + 0.06)
    f.block(u, v - 0.16, w + 0.48, 0.19, d + 0.22, 0.54, trim)
    f.block(u, v + h, w + 0.38, 0.13, d + 0.13, 0.35, cream)
  }
  function jeffery() {
    const y = ground(-78, 12),
      concrete = 0xc6b8a8
    // Folded precast piers. The returns slope back into the deep window recesses.
    for (const [f, w, n, entry] of [
      [east(-66.03, 12, 0, y), 36.82, 12, true],
      [west(-89.17, 12, 0, y), 26, 9, false],
      [north(-80.84, -0.86, 0, y), 16.4, 5, false],
      [south(-80.84, 24.77, 0, y), 16.4, 5, false],
    ]) {
      f.block(0, -1, w, 14.48, 0.08, 1.26, concrete)
      const step = (w - 3.06) / n
      for (let s of both) {
        const u = s * (w / 2 - 0.74)
        f.block(u, -0.6, 1.58, 14.26, 1.22, 2.5, concrete, panels)
        f.window('black', u - s * 0.58, 1.21, 0.19, 11.9, 1.28)
      }
      for (let l = 0; l < 3; l++) {
        const v = 0.5 + l * 4.32
        f.block(0, v + 3.51, w, 0.82, 1.19, 1.37, concrete)
        for (let j = 0; j < n; j++) {
          const u = (j - (n - 1) / 2) * step
          f.window('black', u, v, step - 0.12, 3.49, 0.16)
          f.block(u, v + 0.17, step - 0.43, 0.25, 0.73, 0.68, sill)
          if (!l && entry) continue
          for (let s of both) {
            const a = u + s * (step / 2 - 0.05),
              b = a - s * 0.71
            solid.quad(
              f.pt(a, v, 1.18),
              f.pt(a, v + 3.52, 1.18),
              f.pt(b, v + 3.21, 0.26),
              f.pt(b, v + 0.56, 0.26),
              s === 1 ? 0x9f8e80 : 0xd5c5ae,
            )
            solid.quad(
              f.pt(a, v, 1.18),
              f.pt(b, v + 0.56, 0.26),
              f.pt(u, v + 0.56, 0.26),
              f.pt(u, v, 1.18),
              0xa99a88,
            )
          }
          f.block(u - step / 2, v, 0.17, 3.62, 1.24, 1.33, 0xd1c5b3)
        }
      }
      f.block(0, 13.44, w + 0.28, 0.29, 1.35, 1.65, cream)
      if (entry) {
        f.block(0, -1, 24, 2.2, 1.33, 2.42, sill)
        for (let s of both) {
          f.block(s * 10.91, 0, 0.91, 4.35, 1.32, 2, concrete)
          doorway(f, s * 14.57, 0, 4.39, 3.25, 0.36)
          f.block(s * 14.44, 3.54, 8.57, 0.48, 3.16, 3.39, trim)
        }
        f.block(-2.71, -0.3, 13.45, 1.68, 4.32, 1.01, 0xd2c8b6)
        sign(f, 'Jeffery Hall', 0.48, 6.83, 4.36, -5)
        footprint(f, -2.71, 13.45, 4.32, 3.29)
        footprint(f, 0, w, 1.3)
      }
    }
    solid.cube(-77, y + 13.99, 11, 7, 1.22, 12, 0xaaa395)
    flush()
  }
  function ellis() {
    const f = east(-64.53, -34)
    f.block(0, -1, 45.33, 12.11, 0.41, 2.7, cream, wall)
    f.block(0, 10.98, 45.7, 0.4, 0.82, 4.4, trim)
    f.block(0, 11.24, 10.9, 3.81, -0.74, 7.53, grey, wall)
    for (const s of both) stoneBay(f, s * 1.44, 12.02, 1.17, 1.91, -0.65, 'sash')
    f.block(0, 14.96, 11.35, 0.27, -0.45, 8.17, trim)
    for (let j = -5; j <= 5; j++) {
      const u = j * 3.85
      for (let s of both) f.window('sash', u + 0.61 * s, 7.02, 1.26, 2.61, 0.56)
      f.block(u, 6.92, 2.81, 0.16, 0.77, 0.4, trim)
    }
    f.block(13.89, 6.46, 12.71, 4.61, 7.14, 7.71, cream, wall)
    for (let j = -1; j <= 1; j++) stoneBay(f, 13.89 + j * 3.71, 7.16, 2.29, 2.56, 7.24, 'dorm')
    f.block(13.89, 10.97, 13.06, 0.37, 7.41, 7.83, trim)
    // The north wing projects well beyond the recessed entrance.
    for (const s of both) {
      const u = s * 14.73,
        d = s === 1 ? 7.32 : 3.68
      f.block(u, -0.86, 15.82, 7.12, d, 8.6, grey, wall)
      f.block(u, 6.19, 16.41, 0.37, d + 0.53, 8.85, 0x726f64)
      for (let i = -2; i <= 2; i++) {
        f.window(s === 1 ? 'pine' : 'glass', u + 2.99 * i, 2.28, 2.89, 3.84, d + 0.08)
        f.block(u + 2.99 * i - 1.48, 2.11, 0.13, 4.11, d + 0.25, 0.27, bronze)
      }
      f.block(u, 2.02, 15.47, 0.22, d + 0.37, 0.47, sill)
      f.block(s * 6.47, 0.42, 0.76, 5.99, 2.18, 2.32, trim)
      light(f, s * 5.76, 3.62, 1.16)
    }
    f.curtain(0, 1.63, 13.05, 4.7, 0.61, 5, 1, trim)
    doorway(f, 0, 1.69, 6.36, 3.64, 0.94, 3, cream)
    f.block(0, 6.17, 14.32, 0.46, 2.69, 2.51, trim)
    f.block(0, 5.45, 6.41, 0.76, 2.65, 1, cream)
    sign(f, 'ELLIS HALL', 5.45, 6.17, 2.71)
    f.block(0, -0.52, 13.51, 2.21, 3.69, 3.44, grey, wall)
    railings(f, 0, -0.22, 12.97, 1.91, 3.69, 12, [-0.47, 0, 0.47])
    footprint(f, -14.73, 15.86, 3.7)
    footprint(f, 14.73, 15.86, 7.4)
    footprint(f, 0, 13.46, 3.68)
    flush()
  }
  function stirling() {
    const x = -209.52,
      z = 157.48,
      y = ground(x, z),
      r = 29.41
    const n = 44,
      step = (2 * pi) / n,
      w = 2 * r * Math.tan(step / 2)
    // Two staggered rings of window bays over the glazed ground floor.
    for (let j = 0; j < n; j++) {
      const t = j * step
      const f = south(x - r * Math.sin(t), z + r * Math.cos(t), t, y)
      f.block(0, -1, w + 0.08, 6.13, 0.05, 1.52, grey, wall)
      f.window('concreteBand', 0, 1.41, w - 0.18, 3.32, 0.13)
      f.block(0, 1.24, w, 0.17, 0.31, 0.39, sill)
      for (let l = 0; l < 2; l++) {
        const v = 5.03 + l * 4.13
        if ((l + j) % 2) {
          f.block(0, v, w + 0.07, 4.13, 0.54, 1.08, 0xcbbfae, wall)
          f.block(0, v, w + 0.11, 0.13, 0.61, 0.83, trim)
        } else {
          f.block(0, v, w, 4.13, 0.16, 0.63, 0xb0a28c)
          f.window('black', 0, v + 1.03, 3.37, 2.68, 0.24)
          f.block(0, v + 1.89, 3.45, 0.087, 0.3, 0.16, cream)
          f.block(0, v + 0.91, 3.63, 0.16, 0.49, 0.34, sill)
        }
      }
      f.block(0, 13.21, w + 0.13, 0.52, 0.72, 1.36, trim)
    }
    solid.rod(x, y + 13.24, z, 29.68, 0.43, tile, 29.68, 64)
    solid.rod(x, y + 13.66, z, 20.23, 0.51, sill, 20.23, 52)
    solid.rod(x, y + 14.17, z, 19.75, 0.25, 0x7e8788, 19.75, 52)
    solid.rod(x, y + 14.42, z, 6.47, 1.29, 0x939a96, 5.75, 24)
    for (let s of both) {
      const f = north(s === 1 ? -184.5 : -234.86, 137.54, s * 0.732)
      f.block(0, -1.42, 8, 5.87, 0.59, 7.66, 0xbaae92, wall)
      f.curtain(0, 0.54, 7.64, 3.6, 0.68, 3, 1, cream)
      doorway(f, 0, 0.76, 3.7, 3.18, 0.95)
      f.block(0, 4.14, 9.49, 0.4, 4.33, 5.41, cream)
      sign(f, 'STIRLING HALL', 3.99, 6.91, 4.39)
      for (let a of both) f.block(a * 4.12, -1, 0.21, 5.22, 3.96, 0.21, trim)
      f.block(0, -0.59, 8.89, 1.35, 4.41, 4.59, sill)
      railings(f, 0, -0.38, 8.45, 1.14, 4.41, 8)
      footprint(f, 0, 9, 4.39)
    }
    // Single-storey labs flanking the rotunda.
    for (const [X, Z, a, width] of [
      [-175.4, 152.2, -1.42, 19],
      [-238.97, 152.3, 1.55, 17],
      [-210.66, 191.79, 0.04, 18],
    ]) {
      const f = south(X, Z, a, y)
      f.block(0, -1.2, width, 6.23, 1.56, 6.7, 0xbcb19e, wall)
      f.curtain(0, 0.7, width - 0.73, 3.82, 1.62, 6, 1, trim)
      f.block(0, 4.7, width + 0.39, 0.46, 1.98, 7, cream)
    }
    flush()
  }
  function chernoff() {
    // Laboratory glazing is shaded by a second frame set forward of the glass.
    function lab(f, w, n, h, d) {
      f.block(0, -2, w, h + 2, d, 4.75, grey, wall)
      f.curtain(0, 0.33, w - 0.66, h - 1.28, d + 0.12, n, h > 14 ? 4 : 3, 0x546371)
      f.block(0, 3.54, w, 0.53, d + 0.36, 1.33, dark)
      for (let i = 0; i <= n; i++) {
        const u = w * (i / n - 0.5)
        f.block(u, -0.82, 0.72, h - 1.69, d + 1.14, 1.36, cream, wall)
        for (let j of both) f.block(u + j * 0.39, 4.39, 0.093, h - 6.41, d + 1.48, 0.27, bronze)
        for (let l = 0; l < 4; l++) f.block(u, 4.62 + (l * (h - 7)) / 3, 1.04, 0.084, d + 1.47, 1.54, bronze)
      }
      for (let v of [4.2, h - 3.26]) f.block(0, v, w, 0.14, d + 1.51, 0.19, dark)
      f.block(0, h - 0.35, w + 0.41, 0.37, d + 0.57, 4.97, bronze)
    }
    const f = north(-295.97, 151.68, -0.119)
    lab(f, 33, 6, 18.54, 1.11)
    f.block(-20.02, -1, 7.71, 20.72, 2.38, 10.63, grey, wall)
    f.curtain(-20.02, 0.38, 5.95, 18.67, 2.43, 3, 4, 0x436180)
    f.block(-20.02, 19.47, 8.37, 0.44, 2.96, 11.35, dark)
    doorway(f, 8.14, 0.22, 4.28, 3.19, 1.56)
    f.block(8.14, 3.45, 6.49, 0.32, 4.26, 3.46, dark)
    sign(f, 'CHERNOFF HALL', 3.74, 7.24, 4.29, 8.14, true)
    footprint(f, -3.28, 40, 2.29)
    const a = north(-251.83, 158.58, -0.132)
    lab(a, 19.68, 4, 12.94, 0.53)
    doorway(a, -1.88, -0.03, 4.31, 3.37, 0.95)
    a.block(-1.88, 3.43, 6, 0.37, 2.38, 2.18, bronze)
    sign(a, 'CHERNOFF AUDITORIUM', 3.71, 7.42, 2.41, -1.88, true)
    lab(east(-288.23, 190, 0.113), 41.31, 8, 18.94, 1.11)
    lab(south(-292.38, 239.87, -0.124), 20.24, 4, 19.83, 1.04)
    f.block(0, 18.46, 19, 2.34, -6.02, 8.32, 0x5a6266, panels)
    flush()
  }
  function maccorry() {
    const f = south(-149.76, 16.31, 0.012),
      clay = 0xbaac9b
    // Stair core with the multicolour banner next to the lower concourse.
    for (let j = 0; j < 2; j++) {
      const u = j === 0 ? -10.28 : 2.65
      f.block(u, 7.35, 12.83, 7.95, -5.94, 5.7, clay)
      for (let v of [8.87, 12.47]) {
        for (let i = -1; i <= 1; i++) f.window('concreteBand', u + i * 3.76, v, 3.69, 1.97, -5.86)
        f.block(u, v - 0.23, 12.87, 0.26, -5.39, 0.76, sill)
      }
    }
    f.block(-1.16, 8.11, 14.26, 6.78, 0.38, 7.98, clay)
    for (let v of [8.77, 12.04]) {
      for (let i = -1; i <= 1; i++) f.window('concreteBand', -1.16 + i * 4.49, v, 4.33, 2.15, 0.48)
      f.block(-1.16, v - 0.34, 14.33, 0.32, 0.66, 1.18, sill)
    }
    f.block(-1.16, 14.67, 14.46, 0.31, 0.71, 8.48, bronze)
    f.block(-4, -2, 24.74, 10.18, 0.45, 12.16, clay, panels)
    f.block(-4, 2.04, 24.69, 5.79, 0.62, 1.1, dark)
    for (let j = -3; j <= 3; j++) {
      for (let v of [1.25, 5.67]) f.window('glass', -4 + j * 3.44, v, 3.28, v > 4 ? 2.08 : 3.61, 0.73)
      f.block(-5.72 + j * 3.44, 0.75, 0.29, 7.37, 0.96, 0.51, 0xc6b9a1)
    }
    f.block(-4, 4.78, 25.28, 0.86, 1.42, 2.1, clay)
    f.block(-4, 7.71, 25.39, 0.65, 1.27, 1.64, sill)
    f.block(-4, 8.15, 25.42, 0.16, 1.34, 1.57, bronze)
    f.block(11.24, -2, 7.65, 22.18, 1.65, 12.68, clay, panels)
    f.block(8.67, -2, 4.88, 24.51, -0.21, 9.31, 0xaba295, panels)
    f.block(9.28, 20.43, 0.73, 0.91, -0.15, 0.46, dark)
    f.block(11.33, 2.11, 5.82, 15.61, 1.81, 0.22, 0x9b8274)
    for (let j = 0; j < 8; j++)
      for (let k = 0; k < 15; k++) {
        const u = 9.14 + j * 0.62,
          v = 2.63 + k * 0.72,
          d = 1.87
        solid.quad(
          f.pt(u, v - 0.31, d),
          f.pt(u + 0.27, v, d),
          f.pt(u, v + 0.31, d),
          f.pt(u - 0.27, v, d),
          [0xf0b957, 0xa84239, 0x778895, 0xdcdbbb, 0x3c7480, 0x68608a][(j * k + j + 3 * k) % 6],
        )
      }
    // Retain the multicolour diamond border around the central crest.
    banner(f, 11.31, 4.45, 1.92, 3.62, 6.43)
    sign(f, 'MACKINTOSH-CORRY HALL', 14.51, 5.63, 1.94, 11.33, true)
    banner(f, 11.33, 15.58, 1.94, 1.32, 1.69)
    doorway(f, -2.05, 1.37, 5.61, 3.41, 1.14)
    f.block(-2.05, 4.76, 10.56, 0.77, 4.41, 4.13, clay)
    f.block(-2.05, 1.13, 15.68, 0.24, 4.04, 3.6, trim)
    railings(f, -2.05, -0.15, 15.44, 1.52, 4.04, 10, [-0.47, 0, 0.47], dark)
    for (let s of both) f.block(-2.05 + s * 4.87, 0.5, 0.34, 4.45, 4.13, 0.36, sill)
    footprint(f, -4, 24.79, 1.29, -10)
    footprint(f, 11.24, 7.65, 1.68, -8)
    const g = west(-162, -72, 0.045)
    g.block(0, -1.4, 23.86, 7.3, 1.41, 3.23, clay)
    g.curtain(0, 0.87, 23.42, 4.16, 1.45, 8, 1, sill)
    doorway(g, 6.65, 0.63, 4.5, 3.67, 1.72)
    railings(g, 6.65, -0.19, 8.85, 0.82, 1.89, 6)
    sign(g, 'MACKINTOSH-CORRY HALL', 4.79, 8.08, 1.93, 6.65)
    flush()
  }
  function banRigh() {
    const y = ground(-94, 131),
      f = north(-94, 131.78, 0.006, y),
      limestone = 0xe0dace
    f.block(0, -2, 51.95, 17.42, 0.34, 4.8, limestone, wall)
    roof(-93, y + 15.41, 142.2, 53, 21.7, 5.3, tile, 0.86)
    roof(-110, y + 15.48, 154.4, 21.31, 34.28, 4.36)
    for (let j = -5; j <= 5; j++) {
      const u = j * 4.55
      for (let v of [1.6, 5.29, 8.82, 12.32]) {
        if (Math.abs(u - 9) < 3.2 && v < 8) continue
        stoneBay(f, u, v, 1.33, 2.01, 0.43, 'sash')
      }
      if (j % 2 === 0) {
        f.block(u, 15.41, 3.71, 2.58, 0.36, 6.77, limestone, wall)
        f.gable(u, 17.95, 3.82, 1.96, 0.42, 6.59, limestone)
        f.window('dorm', u, 15.76, 1.62, 1.93, 0.5)
      }
    }
    for (let v of [0.8, 4.4, 15.21]) f.block(0, v, 52.52, 0.31, 0.65, 1.08, trim)
    // Square residence tower, smaller stair tower and the projecting arched portal.
    for (let [u, w, d, h] of [
      [-30.54, 14.45, -0.33, 19.61],
      [-20.1, 6.2, 2.33, 17.49],
      [4.03, 5.69, 1.68, 17.93],
    ]) {
      f.block(u, -2, w, h + 2, d, 18.86, limestone, wall)
      f.block(u, h - 1.31, w + 0.22, 0.24, d + 0.22, 19.32, trim)
      f.block(u, h, w + 0.42, 0.22, d + 0.35, 19.44, bronze)
      for (let v of [1.6, 5.64, 9.71, 13.88]) {
        if (w > 10) for (let j = -1; j <= 1; j++) stoneBay(f, u + j * 3.45, v, 1.07, 1.97, d + 0.12, 'sash')
        else stoneBay(f, u, v, 1.16, 2.11, d + 0.11, 'dorm')
      }
    }
    const g = east(-55.26, 148, 0, y)
    g.block(0, -2, 28.87, 19.62, 0.1, 8, limestone, wall)
    for (let j = -3; j <= 3; j++) {
      const u = j * 3.82
      if (j % 2 === 0) g.block(u, 0, 0.76, 17.83, 0.67, 1, limestone, wall)
      else {
        g.window('gothic', u, 1.33, 3.18, 6.98, 0.28)
        for (let v of [9, 12.92]) stoneBay(g, u, v, 1.45, 2.67, 0.19)
      }
    }
    g.block(0, 17.52, 29.18, 0.39, 0.62, 2.91, sill)
    f.block(9.31, -1, 7.74, 8.51, 3.87, 4.69, grey, wall)
    f.block(9.31, 7.36, 8.04, 0.32, 4.17, 5.12, trim)
    f.window('wood', 9.31, 1.21, 3.34, 4.74, 3.98)
    f.arcade(9.31, 4.33, 1.68, 4.28, 0.51, cream)
    for (let s of both) {
      f.block(9.31 + s * 1.94, 1.16, 0.58, 3.25, 4.31, 0.76, trim)
      light(f, 9.31 + s * 2.81, 3.17, 4.18)
    }
    railings(f, 9.31, -0.07, 4.45, 1.28, 4.11, 8)
    sign(f, 'BAN RIGH HALL', 6.58, 5.33, 4.02, 9.31)
    footprint(f, 9.31, 7.79, 3.96)
    footprint(f, -20.1, 6.31, 2.32)
    flush()
  }
  function gordon() {
    const f = north(53.52, -173.32, 0.005),
      stone = 0xcfc6b5
    f.block(0, -2.1, 43.88, 17.94, 0.34, 4.26, stone, wall)
    // The added fourth storey sits above a continuous projecting stone course.
    f.block(0, 11.83, 44.47, 0.33, 0.74, 1.18, trim)
    f.block(0, 15.64, 44.32, 0.32, 0.51, 1.4, sill)
    f.block(0, 15.91, 44.46, 0.13, 0.58, 1.51, bronze)
    for (let j = -7; j <= 7; j++) {
      const u = j * 2.84
      for (let l = 0; l < 4; l++) {
        if (Math.abs(j) < 2 && l < 2) continue
        stoneBay(f, u, 0.38 + 3.93 * l, 1.33, l === 3 ? 2.04 : 2.44, 0.43, (j + l) % 4 ? 'sash' : 'blinds')
      }
      if (j % 3 === 0 && j) f.block(u + 1.42, 0.04, 0.41, 11.86, 0.67, 0.44, grey, wall)
    }
    f.block(0, 0.22, 8.97, 11.61, 1.13, 2.45, stone, wall)
    for (let s of both) {
      f.block(s * 4.21, 0.06, 0.75, 11.94, 1.64, 1.58, trim)
      stoneBay(f, s * 2.98, 2.98, 1.23, 3.15, 1.25, 'sash')
      light(f, s * 2.09, 4.55, 1.81)
    }
    for (let j = -1; j <= 1; j++) stoneBay(f, j * 2.72, 8.58, 1.49, 2.47, 1.31, 'sash')
    doorway(f, 0, 2.48, 3.34, 3.87, 1.52, 1, cream)
    f.block(0, 6.51, 9.66, 0.24, 2.13, 1.83, sill)
    sign(f, 'GORDON HALL', 6.76, 6.93, 1.39)
    f.block(0, -0.71, 8.36, 3.19, 3.31, 2.39, grey, wall)
    railings(f, 0, -0.11, 7.76, 2.59, 3.31, 16, [-0.48, 0, 0.48])
    doorway(f, -5.78, -0.09, 2.58, 2.87, 0.88, 1)
    f.block(-5.78, 2.98, 3.35, 0.18, 2.18, 2.36, bronze)
    f.block(-10.23, 15.61, 4.63, 1.69, -0.77, 4.19, stone, wall)
    footprint(f, 0, 8.24, 3.32)
    flush()
  }
  function miller() {
    const f = north(190.93, -159.82, 0.085),
      stone = 0xdad5c8
    f.block(0, -1.54, 40.24, 19.18, 0.46, 5, stone, wall)
    f.block(0, 17.49, 40.91, 0.41, 0.83, 2, trim)
    for (let j = -4; j <= 4; j++) {
      const u = j * 4.36
      if (j)
        for (let k = 0; k < 4; k++) {
          const v = 1.45 + 4.05 * k
          stoneBay(f, u, v, 2.83, 2.91, 0.58)
          for (let s of both) f.block(u + s * 0.47, v, 0.105, 2.91, 0.76, 0.29, trim)
        }
    }
    for (let s of both) {
      f.block(s * 27.25, -1.45, 14.21, 18.95, -2.63, 6.9, stone, wall)
      for (let j = -1; j <= 1; j++)
        for (let k = 0; k < 4; k++) stoneBay(f, s * 27.25 + j * 4.19, 1.45 + 4.05 * k, 2.73, 2.87, -2.46)
      f.block(s * 27.25, 17.35, 14.5, 0.42, -2.41, 7.32, trim)
    }
    f.block(0, -1.45, 7.46, 20.97, 1.28, 6.72, stone, wall)
    f.block(0, 18.83, 7.75, 0.36, 1.77, 2.41, cream)
    for (let v of [7.52, 11.64, 15.75]) stoneBay(f, 0, v, 3.29, 2.73, 1.39)
    for (let s of both) {
      for (let u of [3.4, 11, 19.84, 33.94]) {
        const h = u < 4 ? 20.31 : 18.43,
          d = u < 4 ? 2.29 : u > 30 ? -1.81 : 1.21
        f.block(s * u, -0.83, 0.99, h + 0.83, d, 2.14, grey, wall)
        for (let v of [1.03, 6.28, 13.46, h - 0.28]) f.block(s * u, v, 1.14, 0.26, d + 0.16, 1.57, trim)
        f.gable(s * u, h, 1.17, 1.16, d + 0.11, 1.54, cream, wall, sill)
      }
      light(f, s * 2.58, 3.64, 2.14)
    }
    f.block(0, 0.05, 5.83, 6.95, 2.03, 1.25, grey, wall)
    f.window('wood', 0, 1.62, 3.45, 4.27, 2.12)
    f.arcade(0, 4.26, 1.68, 2.47, 0.38, cream)
    for (let s of both) f.block(s * 1.9, 1.6, 0.41, 2.78, 2.51, 0.72, cream)
    sign(f, 'MILLER HALL', 6.38, 4.7, 2.12)
    railings(f, 0, -0.09, 5.22, 1.71, 2.44, 10)
    footprint(f, 0, 7.4, 2.41)
    flush()
  }
  function engineering() {
    const f = south(264, -201, 0.087),
      stone = 0xe1daca
    // Walter Light has a lower lecture wing in front of the tall laboratory block.
    f.block(10, -1, 35, 24.21, -4.82, 16.33, stone, panels)
    for (let i = 0; i < 6; i++) {
      const v = 1.21 + i * 3.63
      for (let j = 0; j < 9; j++) f.window('concreteBand', -5.31 + j * 3.83, v, 3.8, 2.07, -4.71)
      f.block(10, v - 0.24, 35.41, 0.21, -4.35, 0.77, cream)
    }
    f.block(10, 22.87, 35.62, 0.51, -4.41, 17.41, bronze)
    for (const s of both) {
      const [x, y, z] = f.pt(10 + s * 17.51, 0, -12.96)
      const side = south(x, z, 0.087 - (s * pi) / 2, y)
      for (let l = 3; l < 6; l++) {
        for (let i = -1; i <= 1; i++) side.window('concreteBand', i * 4.95, 1.23 + l * 3.63, 4.91, 1.96, 0.12)
        side.block(0, 0.98 + l * 3.63, 16.44, 0.22, 0.37, 0.46, cream)
      }
    }
    const [bx, by, bz] = f.pt(10, 0, -21.19)
    const rear = north(bx, bz, 0.087, by)
    for (let l = 3; l < 6; l++)
      for (let j = -4; j <= 4; j++) rear.window('concreteBand', j * 3.75, 1.23 + l * 3.63, 3.71, 1.96, 0.08)
    for (let i of [-5.78, 2.86]) {
      f.block(i, -1, 4.17, 24.97, -0.47, 6.27, stone, panels)
      f.block(i, 23.91, 4.37, 0.28, -0.33, 6.72, sill)
    }
    for (let l = 0; l < 6; l++) {
      f.window('glass', -1.44, 1.34 + l * 3.59, 4.55, 2.77, -0.71)
      f.block(-1.44, 4.1 + l * 3.59, 4.67, 0.83, -0.61, 4.54, trim)
    }
    f.block(-1.41, 1, 4.69, 21.27, -0.76, 5, stone)
    f.block(-1.44, 22.25, 4.85, 0.36, -0.61, 4.95, bronze)
    f.block(15.97, -1, 20.34, 11.88, 1.87, 8.36, stone, panels)
    for (let v of [1.21, 5.16]) {
      for (let i = 0; i < 5; i++) f.window('black', 7.94 + i * 4.03, v, 4, 2.93, 1.96)
      f.block(15.97, v + 2.91, 20.49, 0.38, 2.39, 0.61, trim)
    }
    f.block(15.97, 8.36, 20.48, 2.33, 2.28, 0.91, 0x776560, panels)
    for (let i = 0; i < 41; i++) f.block(6.11 + i * 0.49, 8.41, 0.06, 2.26, 2.35, 0.12, 0x695953)
    f.block(0, -1, 11.58, 12.42, 0.13, 4.29, stone, panels)
    for (let i = 0; i < 3; i++) {
      f.window('black', -0.07, 1.37 + i * 3.37, 10.72, 2.31, 0.19)
      f.block(0, 3.69 + i * 3.37, 11.93, 0.42, 1.05, 1.08, trim)
    }
    f.block(-4.81, 0, 2.76, 22.74, 1.69, 3.25, stone, panels)
    for (let i = 0; i < 3; i++) f.block(-4.81, 4.04 + 3.38 * i, 2.8, 1.17, 1.74, 0.19, dark)
    doorway(f, 0.51, 1.25, 5.43, 3.07, 0.74)
    f.block(0.58, 4.36, 8.53, 0.3, 3.17, 3.47, sill)
    sign(f, 'WALTER LIGHT HALL', 4.66, 8.47, 3.22, 0.58)
    railings(f, 0.54, -0.06, 7.67, 1.31, 1.01, 8)
    footprint(f, 15.97, 20.31, 1.91)
    footprint(f, 0, 11, 1.19)
    flush()

    const y = ground(181, -230)
    // Beamish-Munro wraps Division Street, with a glazed corner looking onto Union.
    const wing = (g, w, n, d, entry) => {
      g.block(0, -1.31, w, 15.87, d, 4.72, bronze)
      g.curtain(0, -0.36, w, 14.47, d + 0.1, n, 3, 0x304651)
      for (let i = 0; i < n; i++) {
        const u = w * ((i + 0.5) / n - 0.5)
        if (i % 4 === 1 || !entry) g.window('fire', u, 0.14, w / n - 0.17, 3.84, d + 0.33)
      }
      for (let v of [3.97, 8.33]) {
        g.block(0, v, w, 0.98, d + 0.41, 1.61, grey, wall)
        g.block(0, v + 0.99, w, 0.14, d + 0.52, 0.48, bronze)
      }
      g.block(0, 14.23, w + 0.61, 0.53, d + 0.77, 5.16, bronze)
      for (let j = 0; j <= n; j += 4) {
        const a = w * (j / n - 0.5)
        g.block(a, -0.73, 0.98, 15.77, d + 1.01, 2.22, trim, wall)
        g.block(a, 14.96, 1.14, 0.21, d + 1.11, 2.37, trim)
      }
      if (entry) {
        doorway(g, 5.12, 0.13, 5.18, 3.46, d + 0.63)
        g.block(5.12, 3.65, 8.31, 0.27, d + 3.64, 4.2, bronze)
        sign(g, 'BEAMISH-MUNRO HALL', 3.92, 8.31, d + 3.7, 5.12, true)
        g.block(5.12, 4.52, 7.47, 9.74, d + 0.65, 1.33, dark)
        g.curtain(5.12, 4.57, 7.47, 9.58, d + 0.72, 3, 2, sill)
      }
      footprint(g, 0, w, d + 0.49)
    }
    wing(west(181.88, -233.73, 0.051, y), 50.63, 16, 1.72, true)
    wing(south(187.48, -208.57, 0.077, y), 14.34, 4, 0.75, false)
    flush()
  }
  function jduc() {
    const y = ground(-12, -231)
    const finWing = (f, w, d, n, side) => {
      f.block(0, -1.83, w, 19.48, d, 5.15, 0x66584a, panels)
      f.curtain(0, -0.31, w, 17.83, d + 0.12, Math.round(w / 2.75), 4, 0x323f41)
      f.block(0, 17.43, w + 0.41, 0.38, d + 1.84, 7.12, cream)
      f.block(0, 3.81, w + 0.59, 0.42, d + 1.79, 4.16, trim)
      const start = -w / 2 + (side ? 5.23 : 1.53),
        end = w / 2 - (side ? 0.11 : 7.9)
      for (let i = 0; i <= n; i++) {
        const a = start + (i * (end - start)) / n
        f.block(a, 4.03, 0.46, 13.69, d + 1.83, 2.24, 0xf4f1e9)
        for (let s of both) {
          const p = (v, t) => f.pt(a + s * (t === 0 ? 0.67 : 0.23), v, d + (t === 0 ? 0.33 : 1.86))
          solid.quad(p(4, 0), p(4, 1), p(17.54, 1), p(17.54, 0), s < 0 ? 0xded9cd : 0xf6f5ec)
        }
      }
      for (let v of [7.58, 12.28]) f.block(0, v, w, 0.23, d + 0.34, 0.51, 0x453c33)
      footprint(f, 0, w, d + 0.31)
    }
    const f = south(-2.33, -230.66, 0.079, y),
      g = west(-13.43, -243.62, 0.079, y)
    finWing(f, 25.48, 1.33, 6, true)
    finWing(g, 26.57, 2.06, 6, false)
    doorway(g, 6.36, -0.14, 5.42, 3.3, 2.56, 3)
    g.block(6.36, 3.47, 9.48, 0.36, 5.33, 4.11, dark)
    sign(g, 'JOHN DEUTSCH UNIVERSITY CENTRE', 3.66, 9.42, 5.38, 6.36, true)
    doorway(f, -8.3, -0.18, 5.92, 3.51, 1.71, 3)
    f.block(-8.26, 3.38, 8.13, 0.38, 4.7, 4.02, bronze)
    sign(f, 'J D U C', 3.36, 4.83, 4.75, -8.3, true)
    // Limestone hall on Union and the glass joint between old and new construction.
    const corner = south(-16.42, -229.71, 0.079, y)
    corner.block(0, -1.24, 3.01, 18.79, 0.29, 3.01, dark)
    corner.curtain(0, -0.18, 3.01, 17.63, 0.33, 1, 4)
    corner.block(0, 17.43, 3.19, 0.38, 0.57, 3.32, trim)
    const old = south(21.32, -229.14, 0.079, y)
    old.block(0, -2, 22.3, 17.25, 0.68, 4.71, grey, wall)
    old.block(0, 15, 22.72, 0.45, 0.93, 5.11, trim)
    for (let i = -2; i <= 2; i++) {
      const u = 4.17 * i
      old.window('lancet', u, 4.26, 2.55, 8.77, 0.79)
      old.block(u, 4.09, 2.79, 0.21, 1.02, 0.51, cream)
      old.block(u - 2.09, -0.34, 0.69, 15.87, 1.48, 1.24, grey, wall)
      old.block(u - 2.09, 14.87, 0.84, 0.31, 1.59, 1.58, trim)
      if (i !== -1) stoneBay(old, u, 0.73, 2.12, 2.42, 0.81)
    }
    doorway(old, -4.17, 0.03, 3.02, 3.32, 1.02)
    old.block(-4.17, 3.36, 5.03, 0.34, 2.64, 2.14, bronze)
    const roofLight = south(6.87, -245.35, 0.079, y)
    roofLight.block(0, 16.44, 13.29, 2.61, 0, 9.47, 0x766c60, panels)
    roofLight.curtain(0, 17.81, 12.91, 1.19, 0.03, 5, 1)
    roofLight.block(0, 19.05, 13.63, 0.24, 0.18, 9.88, bronze)
    flush()
  }
  banRigh()
  gordon()
  miller()
  engineering()
  jduc()
  jeffery()
  ellis()
  stirling()
  chernoff()
  maccorry()
}
