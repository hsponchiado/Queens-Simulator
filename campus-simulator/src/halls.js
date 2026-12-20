import { lamp } from './university.js'
import { ground, beamish, beamishGrade, ellis as ellisSite, ellisApproachHeight } from './map.js'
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
    const { x, z, ivy, approach } = ellisSite
    const y = ground(x, z)
    const f = east(x, z, 0, y)
    const limestone = 0xd9ccac,
      foundation = 0xb3ad99,
      coping = 0xdcd6c0,
      aluminum = 0xbcbeb6
    f.block(0, -1, 45.3, 12.18, 0.41, 3, limestone, wall)
    f.block(0, -1, 45.3, 2.88, 0.54, 0.47, foundation, wall)
    f.block(0, 1.88, 45.35, 0.22, 0.69, 0.53, coping)
    f.block(0, 10.97, 45.65, 0.44, 0.76, 4.4, coping)
    f.block(-4.5, 11.28, 11.7, 3.4, -0.78, 8.2, limestone, wall)
    f.block(-4.5, 14.68, 11.91, 0.23, -0.63, 8.48, coping)
    function pair(u, v, h, d) {
      f.block(u, v - 0.12, 2.44, h + 0.23, d, 0.26, 0xb9b198)
      for (const side of both) f.window('ellisSash', u + side * 0.6, v, 1.13, h, d + 0.03)
      f.block(u, v - 0.14, 2.45, 0.12, d + 0.12, 0.41, coping)
    }
    for (const u of [-6.0, -3.0]) pair(u, 11.56, 1.96, -0.66)
    for (let j = -5; j <= 5; j++) pair(j * 3.93 - 0.35, 7.07, 2.67, 0.56)
    for (const u of [-19.7, -17.67, -15.64, -11.78, -9.75, -7.72, -5.69]) {
      f.window('ellisSash', u, 2.55, 1.73, 3.02, 0.56)
      f.block(u, 2.44, 1.87, 0.11, 0.69, 0.36, coping)
    }
    for (const u of [-19.2, -16.5, -13.8, -11.1, -8.4]) f.window('sash', u, 0.38, 1.53, 0.91, 0.61)
    // The low projecting wing is a solid wall with ivy below a thin stone cap.
    const wing = (ivy.left + ivy.right) / 2
    f.block(wing, -0.95, ivy.right - ivy.left, ivy.top + 0.95, ivy.depth, 7.5, limestone, wall)
    f.block(wing, ivy.top, ivy.right - ivy.left + 0.3, 0.23, ivy.depth + 0.19, 7.76, coping)
    footprint(f, wing, ivy.right - ivy.left, ivy.depth)
    // Recessed aluminum storefront under a continuous limestone lintel.
    const entrance = -1.55
    f.block(entrance, 5.99, 13.12, 0.53, 1.31, 2.08, foundation, wall)
    for (const u of [-6.85, 3.85]) f.block(u, 1.88, 0.66, 4.42, 1.12, 1.17, limestone, wall)
    f.window('glass', entrance, 1.95, 10.28, 3.87, 0.57)
    doorway(f, entrance, 2.26 - y, 6.9, 3.14, 0.85, 4, aluminum)
    f.window('sky2', entrance, 5.2, 7.65, 0.62, 0.69)
    sign(f, 'ELLIS HALL', 5.3, 4.15, 0.75, entrance, 'letters')
    footprint(f, entrance, 7.22, 0.99, 0.14)
    // Broad front flights, a landing between them and a side approach along the ivy.
    function rail(point, length) {
      const count = Math.ceil(length / 1.6)
      for (let i = 0; i <= count; i++) {
        const [px, py, pz] = point(i / count, 0)
        solid.rod(px, py - 0.06, pz, 0.032, 0.99, aluminum)
      }
      for (const level of [0.51, 0.88]) {
        const a = point(0, level),
          b = point(1, level)
        solid.quad(a, b, [b[0], b[1] + 0.055, b[2]], [a[0], a[1] + 0.055, a[2]], aluminum)
      }
    }
    for (const section of approach) {
      const { left, right, back, front, steps, side, high, low } = section
      const count = steps || 1
      for (let i = 0; i < count; i++) {
        const a = left + (side ? (i * (right - left)) / count : 0)
        const b = side ? left + ((i + 1) * (right - left)) / count : right
        const end = front - (side ? 0 : (i * (front - back)) / count)
        const start = side ? back : front - ((i + 1) * (front - back)) / count
        if (side && !steps) {
          const top = (u, d) => f.pt(u, ellisApproachHeight(section, u, d) - y, d)
          for (const d of [start, end])
            solid.quad(top(a, d), top(b, d), f.pt(b, -1, d), f.pt(a, -1, d), foundation)
          solid.quad(top(a, start), top(b, start), top(b, end), top(a, end), coping)
        } else {
          const top = ellisApproachHeight(section, (a + b) / 2, (start + end) / 2) - y
          f.block((a + b) / 2, -1, b - a, top + 1, end, end - start, coping)
          if (steps && !side) f.block((a + b) / 2, top - 0.045, b - a, 0.045, end + 0.018, 0.17, foundation)
        }
      }
      if (side) {
        for (const d of [back + 0.1, front - 0.1]) {
          rail((t, h) => f.pt(left + (right - left) * t, high + (low - high) * t - y + h, d), right - left)
          footprint(f, (left + right) / 2, right - left, d + 0.06, d - 0.06)
        }
      } else if (steps) {
        const rails =
          front > 8 ? [left + 0.23, (left + right) / 2, right - 0.23] : [left + 0.18, right - 0.18]
        for (const u of rails) {
          rail((t, h) => f.pt(u, high + (low - high) * t - y + h, back + (front - back) * t), front - back)
          footprint(f, u, 0.11, front, back)
        }
      }
    }
    f.block(-7.59, -1, 0.38, 2.42, 7.14, 1.92, foundation, wall)
    f.block(4.08, -1, 0.36, 2.29, 9.4, 2.3, foundation, wall)
    footprint(f, -7.59, 0.38, 7.14, 5.22)
    footprint(f, 4.08, 0.36, 9.4, 7.1)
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
    // Beamish-Munro: the glazed atrium projects beyond the recessed Division Street doors.
    const front = west(beamish.x, beamish.z, beamish.angle, y)
    const steel = 0x344653
    function glazing(face, left, right, bottom, top, d, n) {
      const step = (right - left) / n
      for (let i = 0; i < n; i++) {
        face.window(
          'atrium',
          left + (i + 0.5) * step,
          bottom,
          step,
          top - bottom,
          d,
          i % 3 === 1 ? 0xa6c4ee : 0xc5d9ff,
        )
        face.block(left + i * step, bottom, 0.065, top - bottom, d + 0.05, 0.12, steel)
      }
      face.block(right, bottom, 0.065, top - bottom, d + 0.05, 0.12, steel)
    }
    // Full-height glass and the narrow return beside the lobby.
    front.block(-15, -1.2, 20.6, 16.4, 2.85, 6, steel)
    glazing(front, -25.3, -9.5, 0.85, 14.75, 2.93, 9)
    glazing(front, -9.5, -4.7, -0.6, 14.75, 2.93, 3)
    const [rx, , rz] = front.pt(-4.7, 0, 2.93)
    const side = south(rx, rz, beamish.angle, y)
    glazing(side, 0, 1.31, -0.6, 14.75, 0.045, 2)
    for (const h of [3.65, 7.7, 11.85]) {
      front.block(-15, h, 20.6, 0.13, 3.04, 0.22, steel)
      side.block(0.655, h, 1.31, 0.13, 0.12, 0.22, steel)
    }
    front.block(-17.4, 0.58, 15.8, 0.91, 3.1, 0.57, stone, wall)
    front.block(-15, 14.71, 20.9, 0.66, 3.2, 6.4, grey, panels)
    front.block(-15, 15.37, 21.2, 0.14, 3.43, 6.7, bronze)
    for (const u of [-25, -9.6, -8.58]) {
      front.block(u, -0.7, 0.8, 16.41, 3.54, 1.32, stone, wall)
      front.block(u, 15.71, 0.92, 0.13, 3.6, 1.46, sill)
    }
    footprint(front, -15, 20.6, 3.1)
    // Ribbon windows turn the corner onto Union.
    function ribbons(face, left, right, d, n) {
      const w = right - left,
        u = (right + left) / 2
      face.block(u, 3.76, w, 10.58, d, 4.9, steel)
      for (const h of [3.76, 9.05]) {
        face.block(u, h, w, 1.43, d + 0.32, 0.77, stone, panels)
        face.block(u, h + 1.43, w, 0.11, d + 0.43, 0.64, trim)
        glazing(face, left, right, h + 1.54, h + 5.29, d + 0.12, n)
        face.block(u, h + 3.16, w, 0.12, d + 0.57, 0.62, bronze)
        for (let j = 1; j < n; j += 3)
          face.block(left + (j * w) / n + 0.52, h + 1.54, 0.11, 1.62, d + 0.22, 0.17, sill)
      }
      face.block(u, 14.34, w + 0.45, 0.56, d + 1.23, 6.27, grey, panels)
      face.block(u, 14.9, w + 0.68, 0.13, d + 1.41, 6.51, bronze)
    }
    ribbons(front, -4.7, 25.3, 1.56, 16)
    ribbons(south(187.48, -208.57, 0.077, y), -8.58, 7.17, 0.75, 8)
    front.block(14.8, -1, 1.1, 16.45, 2.68, 2.1, stone, wall)
    front.block(14.8, 15.45, 1.19, 0.12, 2.74, 2.22, sill)
    // Recess the ground floor on both sides of the corner. The upper floors
    // continue over the walkway, supported by a round column and a stone pier.
    const landing = beamish.landing - y
    front.block(5.9, -1.3, 21.2, 5.06, 1.56, 4.9, steel)
    front.curtain(5.9, -0.6, 21.2, 4.4, 1.64, 6, 1, steel)
    footprint(front, 5.9, 21.2, 1.84)
    const [ax, , az] = front.pt(15.5, 0, 1.64)
    const lobby = south(ax, az, beamish.angle, y)
    lobby.block(5.6, -1, 11.2, 4.76, 1.63, 1.75, steel)
    glazing(lobby, 0, 11.2, -0.65, 3.76, 1.7, 6)
    footprint(lobby, 5.6, 11.2, 1.72)
    front.block(21.25, -1, 8.5, 4.76, -9.27, 5, stone, wall)
    glazing(front, 17.2, 23.4, -0.65, 3.55, -9.18, 4)
    footprint(front, 21.25, 8.5, -9.15, -9.6)
    front.block(21.25, 3.75, 8.5, 10.83, -3.25, 6.55, grey, panels)
    front.block(20.65, 3.55, 9.6, 0.26, 1.84, 11.55, trim)
    front.block(24.1, -1, 1.4, 4.62, -7.2, 2.22, stone, wall)
    footprint(front, 24.1, 1.4, -7.2, -9.42)
    const [cx, , cz] = front.pt(23.85, 0, 0.68)
    solid.rod(cx, y - 1, cz, 0.45, 4.6, grey, 0.45, 16)
    footprint(front, 23.85, 0.9, 1.13, 0.23)
    // The paved landing slopes back to sidewalk level at Union.
    const { edge, stairs, width, rise } = beamish
    const pave = (u, d) => front.pt(u, beamishGrade(u) - y, d)
    for (const [a, b, back] of [
      [5, 14, -0.25],
      [14, 16, -0.25],
      [16, 18.2, -9.5],
      [18.2, 25.3, -9.5],
    ]) {
      solid.quad(pave(a, edge), pave(b, edge), pave(b, back), pave(a, back), 0xc3c0b9)
      solid.quad(pave(a, edge), pave(b, edge), front.pt(b, -1, edge), front.pt(a, -1, edge), sill)
    }
    // Face the stair flight inward so the high end meets the sidewalk.
    const [sx, , sz] = front.pt(stairs, 0, edge + 0.96)
    const flight = east(sx, sz, beamish.angle, y)
    railings(flight, 0, landing, width, rise, 0, 3)
    for (let i = 1; i <= 3; i++)
      front.block(stairs, landing + (i * rise) / 3, width, 0.012, edge + (i - 1) * 0.32 + 0.05, 0.055, bronze)
    for (const s of both) {
      front.block(stairs + s * width * 0.47, landing - 0.18, 0.061, 1.17, edge, 0.077, bronze)
      footprint(front, stairs + (s * width) / 2, 0.38, edge + 0.96, edge)
      const u = stairs + s * (width / 2 + 2.25)
      front.block(u, -1, 4.35, 1 + landing + rise + 0.22, edge + 0.22, 0.48, grey)
      footprint(front, u, 4.35, edge + 0.22, edge - 0.26)
    }
    front.block(5, -1, 0.32, 1.02, edge, 3.26, grey)
    footprint(front, 5, 0.32, edge, 1.59)
    // Glass canopy, exposed steel ribs and raised lettering.
    doorway(front, 9.8, landing, 5.3, 3.84, 1.96)
    front.block(4.8, 3.62, 19.6, 0.17, 5, 4.2, 0x95c8ca)
    for (const d of [1.38, 4.98]) front.block(4.8, 3.36, 19.7, 0.29, d, 0.23, steel)
    for (let i = 0; i <= 10; i++) front.block(-5 + i * 1.96, 3.39, 0.12, 0.47, 5.07, 4.3, steel)
    for (const u of [-4.92, 4.8, 14.48]) {
      front.block(u, -0.9, 0.19, 4.27, 4.91, 0.19, steel)
      footprint(front, u, 0.22, 4.94, 4.7)
    }
    sign(front, 'BEAMISH-MUNRO HALL', 3.78, 14.6, 5.1, 4.8, 'letters')
    for (const u of [-20, -13, -6]) {
      front.block(u, -0.6, 6.8, 1.02, 4.47, 1.29, sill)
      front.block(u, 0.42, 6.84, 0.66, 4.51, 1.37, 0x506432)
    }
    footprint(front, -13, 20.84, 4.51)
    flush()
  }
  function jduc() {
    const y = ground(-12, -231)
    const f = south(-14.68, -231.02, 0.079, y)
    const g = west(-14.68, -231.02, 0.079, y)
    const stone = 0xffe4b8,
      cap = 0x68726b
    function wing(face, u, w, d, h) {
      face.block(u, -1.8, w, h + 1.8, d, 5, stone, wall)
      face.block(u, -1.81, w, 3.69, d + 0.06, 0.3, 0xc6b99f, wall)
      for (const v of [1.84, 12.49]) {
        face.block(u, v, w + 0.12, 0.23, d + 0.29, 0.47, trim)
        face.block(u, v - 0.14, w + 0.08, 0.14, d + 0.18, 0.39, 0xbba98a)
      }
      face.block(u, h, w + 0.2, 0.16, d + 0.12, 5.2, cap)
      footprint(face, u, w, d)
    }
    function sash(face, u, v, d, w = 1.85, h = 2.52) {
      face.block(u, v - 0.12, w + 0.29, h + 0.27, d + 0.1, 0.2, cream)
      face.window('sash', u, v, w, h, d + 0.13)
      face.block(u, v - 0.16, w + 0.47, 0.16, d + 0.26, 0.35, trim)
    }
    function lights(face, u, v, w, h, d, n) {
      const span = w / n
      for (let i = 0; i < n; i++) {
        const a = u + (i - (n - 1) / 2) * span
        face.window('narrow', a, v, span - 0.06, h - (0.82 * Math.abs(a - u)) / w, d + 0.06)
      }
      for (let i = 0; i <= n; i++) {
        const x = (i - n / 2) * span
        face.block(u + x, v, 0.135, h - (0.99 * Math.abs(x)) / w, d + 0.19, 0.24, cream)
      }
      for (const t of [1, 2]) face.block(u, v + (h * t) / 3, w, 0.12, d + 0.17, 0.21, cream)
      face.block(u, v - 0.2, w + 0.51, 0.21, d + 0.31, 0.43, trim)
      for (const s of both) face.beam(u, v + h + 0.1, u + s * w * 0.56, v + h - 0.46, d + 0.23, 0.11, trim)
    }
    function pier(face, u, d, h) {
      face.block(u, -1.6, 0.78, h + 1.6, d + 0.54, 0.78, stone, wall)
      face.block(u, -1.6, 1.05, 8.9, d + 0.92, 1, stone, wall)
      face.block(u, 1.84, 1.21, 0.23, d + 1.02, 1.09, trim)
      face.gable(u, 7.3, 1.14, 0.77, d + 0.97, 0.8, cream, wall, trim)
      face.gable(u, h, 0.93, 0.66, d + 0.58, 0.76, cream, wall, trim)
    }
    function entrance(face, u, d, base) {
      face.block(u, 1.85, 3.31, 3.79, d + 0.19, 0.5, stone, wall)
      face.window('wood', u, 1.85, 2.47, 3.13, d + 0.24)
      for (const s of both) {
        face.block(u + s * 1.3, 1.85, 0.2, 2.82, d + 0.36, 0.29, cream)
        face.beam(u + s * 1.48, 4.58, u, 5.27, d + 0.38, 0.13, cream)
        face.block(u + s * 1.92, 3.31, 0.28, 0.55, d + 0.47, 0.5, dark)
        face.block(u + s * 1.92, 3.4, 0.29, 0.36, d + 0.51, 0.25, 0xffdc96)
      }
      face.block(u, 6.49, 3.48, 5.81, d + 0.88, 1.06, stone, wall)
      for (const v of [6.36, 12.17]) face.block(u, v, 3.74, 0.25, d + 1, 1.2, trim)
      sash(face, u, 7.32, d + 0.88, 2.31, 3.68)
      face.block(u, -1.6, 4.45, 3.45, d + 1.78, 2, trim)
      railings(face, u, base, 3.74, 1.85 - base, d + 1.78, 12)
      footprint(face, u, 4.46, d + 5.55)
    }

    // Union Street, with projecting end bays and a setback tower.
    wing(f, 24, 46, 1, 15.75)
    wing(f, 4.64, 12.32, 1.86, 16.38)
    f.gable(4.64, 16.53, 10.9, 0.79, 1.89, 4, stone, wall, cap)
    lights(f, 4.64, 5.06, 5.36, 6.69, 1.86, 4)
    for (const u of [0.41, 8.87]) pier(f, u, 1.86, 16.49)
    for (const u of [3.18, 6.1]) sash(f, u, 0.4, 1.86, 1.34, 1.04)
    for (const u of [12.7, 16.36, 20.02, 23.68, 27.34, 31.5, 35.69]) {
      if (u !== 31.5) {
        sash(f, u, 0.45, 1, 1.42, 1.03)
        for (const v of [3.04, 8.04]) sash(f, u, v, 1)
      }
      sash(f, u, 13.04, 1, 1.31, 1.5)
    }
    entrance(f, 31.5, 1, 0.13)
    wing(f, 42.33, 9.38, 1.73, 15.77)
    for (const u of [38.82, 45.84]) pier(f, u, 1.73, 10.02)
    f.block(42.33, 2.09, 4.62, 6, 2.84, 1.26, stone, wall)
    lights(f, 42.33, 3.01, 3.68, 3.97, 2.84, 4)
    f.block(42.33, 8.08, 4.96, 0.23, 3, 1.43, trim)
    sash(f, 42.33, 9.04, 1.73)
    sash(f, 42.33, 13.04, 1.73, 1.31, 1.5)
    for (const [u, v, w, h, d] of [
      [33, 14, 10, 7, -3],
      [31, 21, 5, 2.5, -5],
    ]) {
      f.block(u, v, w, h, d, 9, stone, wall)
      f.block(u, v + h, w + 0.41, 0.2, d + 0.18, 9.4, cap)
    }
    for (const u of [30, 33, 36]) sash(f, u, 18.43, -3, 1.14, 1.53)
    // Glazed connection to Mitchell Hall.
    f.block(53.5, -1, 13, 14.64, 2.57, 17, 0x42545b)
    f.curtain(53.5, -0.32, 13, 13.97, 2.62, 6, 4, bronze)
    f.block(53.5, 13.65, 13.35, 0.2, 2.89, 17.42, trim)
    g.curtain(1.98, -0.32, 1.24, 13.97, -46.96, 1, 4, bronze)
    doorway(f, 53.5, 0.11, 3.96, 3.26, 2.89)
    footprint(f, 53.5, 13, 2.92, -14.43)

    // University Avenue, five banks of three lights above the basement.
    wing(g, -12.08, 27.84, 1.51, 16.38)
    for (let i = 0; i < 5; i++) {
      const u = -1.24 - 5.52 * i
      lights(g, u, 5.16, 3.26, 6.91, 1.51, 3)
      sash(g, u, 0.12, 1.51, 1.5, 1.24)
      if (i < 4) pier(g, u - 2.76, 1.51, 12.93)
    }
    wing(g, -34.51, 17.02, 1.12, 15.75)
    for (const u of [-40.73, -36.94, -32.44, -28.24]) {
      if (u !== -32.44) for (const v of [2.9, 7.84]) sash(g, u, v, 1.12)
      sash(g, u, 13, 1.12, 1.19, 1.52)
    }
    entrance(g, -32.44, 1.12, -0.61)
    function fence(face, u, w, d, v) {
      face.block(u, -1.5, w, 1.9 + v, d, 0.59, stone, wall)
      face.block(u, v + 0.39, w + 0.09, 0.11, d + 0.05, 0.7, trim)
      face.block(u, v + 1.44, w, 0.075, d - 0.24, 0.08, dark)
      for (let i = 0; i <= w * 4; i++)
        face.block(u - w / 2 + i / 4, v + 0.48, 0.038, 1.01, d - 0.24, 0.05, dark)
      footprint(face, u, w, d, d - 0.6)
    }
    fence(f, 11, 24, 5, 0.07)
    for (const u of [-21, -4]) {
      g.block(u, -1, 6, 1.86, 5, 0.76, stone, wall)
      g.block(u, 0.86, 6.16, 0.12, 5.09, 0.94, trim)
      footprint(g, u, 6, 5, 4.24)
    }
    fence(g, -12.5, 11, 5, -0.18)
    for (const u of [1, 21, 40, 56]) lamp(solid, f, u, 9)
    for (const u of [-38, -24, -9]) lamp(solid, g, u, 8)
    f.block(25.5, -0.5, 2.47, 3.42, 6, 0.44, grey, wall)
    sign(f, 'J D U C', 1.84, 2.5, 6.05, 25.5, true)
    banner(f, 25.5, 0.51, 6.06, 0.82, 1.25)
    footprint(f, 25.5, 2.47, 6, 5.56)
    const [x, , z] = g.pt(5, 0, 6)
    solid.rod(x, y - 0.54, z, 0.095, 10, grey, 0.061, 10)
    for (let i = 0; i < 3; i++) {
      const p = (j, h) => g.pt(5 - j, h, 6 + j * 0.21)
      solid.quad(p(i, 7.68), p(i + 1, 7.68), p(i + 1, 9.28), p(i, 9.28), [0x173a76, 0xffcb41, 0xc12339][i])
    }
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
