import { cream, dark, bronze, trim, sill } from './facade.js'
import { ground } from './map.js'
import { lampAt } from './night.js'
const east = -Math.PI / 2,
  west = Math.PI / 2,
  north = Math.PI
const silver = 0xb9c5c9,
  steel = 0x505965,
  stone = 0xeee8db

export function lamp(solid, f, u, d) {
  const [x, , z] = f.pt(u, 0, d),
    y = ground(x, z)
  solid.rod(x, y, z, 0.17, 0.78, dark, 0.1)
  solid.rod(x, y + 0.75, z, 0.085, 3.15, dark, 0.056)
  solid.rod(x, y + 3.88, z, 0.12, 0.43, 0xffefc3, 0.25)
  solid.rod(x, y + 4.31, z, 0.26, 0.23, dark, 0.04)
  lampAt(false, x, y + 4.1, z)
}

export function arcCourt({ solid, panels, wall, flush }, { south, sign, doorway, railings, footprint }) {
  const y = ground(50, -385)
  function hedge(f, u, w, d) {
    f.block(u, -0.55, w, 0.88, d, 1.05, cream, wall)
    for (let i = 0; i < w; i++) {
      const [x, v, z] = f.pt(u - w / 2 + i + 0.5, 0.31, d - 0.55)
      solid.rod(x, v, z, 0.68, 0.48 + 0.17 * Math.sin(i * 31), [0x56713d, 0x425e36, 0x69824a][i % 3], 0.46, 7)
    }
    footprint(f, u, w, d, d - 1.05)
  }
  // North lobby, recessed between the two field houses.
  const lobby = south(50, -367, north + 0.08, y)
  lobby.block(0, -1, 16.5, 13.9, 0.32, 8, steel, panels)
  lobby.curtain(0, -0.25, 16.2, 12.7, 0.37, 8, 3, dark)
  for (let i = -3; i <= 3; i++) {
    lobby.window('fire', 2 * i, 4.3, 1.85, 7.7, 0.58)
    lobby.block(2 * i, 10.8, 1.36, 0.07, 0.6, 0.08, 0xffe5ac)
  }
  doorway(lobby, 0, -0.18, 7.6, 3.32, 0.75, 4)
  lobby.block(0, 3.4, 9, 0.99, 1.2, 1.4, dark)
  sign(lobby, 'QUEEN’S CENTRE', 3.42, 7.5, 1.23, 0, true)
  lobby.block(0, 12.2, 16.9, 0.66, 4.9, 5.4, steel, panels)
  for (let i = -7; i <= 7; i++) lobby.block(i, 12.09, 0.09, 0.13, 4.87, 4.6, silver)
  footprint(lobby, 0, 16, 0.85)
  for (const s of [-1, 1]) {
    lamp(solid, lobby, s * 5, 6)
    lamp(solid, lobby, s * 6, 22)
    lamp(solid, lobby, s * 7, 39)
  }
  const gym = south(60.2, -385.5, west + 0.079, y)
  gym.block(0, -1, 38, 11.4, 1.45, 2, steel, panels)
  for (let i = 0; i < 16; i++)
    for (let level = 0; level < 2; level++) {
      const u = (i - 7.5) * 2.36,
        v = 0.14 + level * 4.7
      gym.window('fire', u, v, 2.29, 4.26, 1.52)
      gym.block(u, v + 3.67, 1.24, 0.08, 1.58, 0.1, 0xffe1a2)
      gym.block(u - 1.15, v, 0.12, 4.5, 1.69, 0.26, dark)
    }
  for (const v of [4.35, 9.1]) gym.block(0, v, 38.3, 0.59, 1.97, 2.1, dark)
  hedge(gym, 0, 36, 3)
  const opposite = south(41.75, -388, east - 0.032, y)
  opposite.block(0, -1, 43, 11.15, 1, 2, stone, wall)
  opposite.block(0, 10, 43.3, 0.37, 1.44, 2.4, dark)
  for (let i = -3; i <= 3; i++) {
    opposite.window('opal', i * 5.85, 0.53, 4.55, 8.35, 1.09)
    opposite.block(i * 5.85, 0.39, 4.75, 0.2, 1.36, 0.48, sill)
  }
  for (let i = -8; i <= 8; i++) {
    const u = i * 1.15
    for (const d of [1.8, 2.65]) opposite.block(u, -0.3, 0.066, 1.22, d, 0.07, bronze)
    opposite.block(u, 0.89, 0.07, 0.069, 2.65, 0.92, bronze)
  }
  footprint(gym, 0, 38, 1.5)
  footprint(opposite, 0, 43, 1)
  flush()

  // The orange wing wraps the southwest corner, left of the main ARC entrance.
  const frontY = ground(8.5, -327.4)
  const court = south(8.5, -327.4, 0.083, frontY),
    street = south(8.5, -327.4, west + 0.083, frontY)
  // Close the roof and both returns behind the two street elevations.
  court.block(10.1, 10.2, 20.6, 9.1, 0.1, 27, steel, panels)
  court.block(10.1, 19.3, 20.6, 0.1, 0.1, 27, bronze)
  function bay(f, u, v, w, h) {
    f.block(u, v, w, h, 1.29, 0.5, dark)
    f.window('glass', u, v + 0.12, w - 0.25, h - 0.24, 1.33)
    for (const s of [-1, 1]) {
      f.block(u + s * (w / 2 - 0.06), v, 0.12, h, 1.69, 0.54, bronze)
      f.block(u + s * w * 0.26, v + 0.1, 0.066, h - 0.2, 1.41, 0.1, silver)
    }
    for (const a of [0, 0.13, 0.64, 0.9, 1])
      f.block(u, v + a * (h - 0.11), w, 0.11, a === 0.64 ? 1.7 : 1.5, 0.32, silver)
  }
  for (const [f, s, w, d] of [
    [court, 1, 20, 1],
    [street, -1, 27, 1],
  ]) {
    f.block(s * (w / 2 - 0.5), -1, w + 1, 6, d - 0.23, 3, stone, wall)
    f.block(s * (w / 2 - 0.5), 5, w + 1, 14.34, d, 4, 0xbc613e, panels)
    f.block(s * (w / 2 - 0.5), 19.34, w + 1, 0.19, d + 0.07, 4.1, silver)
    for (let i = 1; i < w; i += 1.25) f.block(s * i, 5, 0.032, 14.34, 1.024, 0.04, 0x89452e)
    for (let i = 7; i < 19; i += 2) f.block((s * w) / 2, i, w, 0.045, 1.026, 0.05, 0x89452e)
  }
  for (let i = 0; i < 4; i++) {
    const u = 2 + i * 3.72
    bay(court, u, 6.8, 3.05, 10.6)
    court.window('glass', u, 0.41, 3, 4.3, 0.83)
  }
  for (let j = 0; j < 9; j++) court.block(17.7, 5.5 + j * 0.53, 4, 0.078, 1.23, 0.25, silver)
  doorway(court, 2, 0.65, 3.3, 3.13, 1, 2, silver)
  court.block(2, 4.56, 4.7, 0.14, 3.21, 2.42, 0x93afb6)
  for (let i = 0; i <= 4; i++) court.block(i, 4.38, 0.1, 0.18, 3.25, 2.45, bronze)
  court.block(2, -0.36, 4.7, 1, 1.9, 1.3, sill)
  railings(court, 2, 0, 4.7, 0.65, 1.9, 4, [-0.48, 0, 0.48], silver)
  hedge(court, 11, 13, 2.45)
  bay(street, -2.55, 6.8, 4.16, 10.6)
  street.window('glass', -2.55, 0.1, 4.1, 4.74, 0.81)
  for (const u of [-12, -21]) bay(street, u, 7.2, 6.2, 3.52)
  for (let j = 0; j < 8; j++) street.block(-17, 14 + j * 0.53, 19, 0.083, 1.18, 0.21, silver)
  for (let j = 0; j < 5; j++) bay(street, -8.5 - j * 4, 13.95, 1.32, 2.95)
  street.block(-18, 19, 13, 4.76, -6, 10, silver, panels)
  for (let j = 0; j < 15; j++) street.block(-18, 19.55 + j * 0.26, 13, 0.095, -5.83, 0.23, bronze)
  footprint(street, -13, 28, 1)
  footprint(court, 9.5, 21, 1)
  flush()

  // Division Street elevation: dark high hall and a projecting low limestone wing.
  const side = south(132.1, -399.7, east + 0.077, y)
  side.block(-29, -1, 58, 20.3, 0.35, 2.7, steel, panels)
  for (let v = 3; v <= 19; v += 3.2) side.block(-29, v, 58, 0.12, 0.46, 0.25, 0x343c46)
  for (const u of [-14, -11]) side.window('vent', u, 13.3, 2.45, 4.65, 0.54)
  side.block(-41, 6.6, 9.2, 11.4, 0.96, 0.82, 0x202933)
  for (const v of [7, 13.75]) side.curtain(-41, v, 8.52, 3.88, 1, 4, 1, bronze)
  side.window('vent', -41, 1, 7.6, 3.3, 0.56)
  for (const u of [-32, -29]) doorway(side, u, -0.4, 1.9, 3.4, 0.57, 1)
  side.block(-12, -1, 24, 11, 3.42, 4, stone, wall)
  side.block(-12, 9.91, 24.2, 0.41, 3.54, 4.25, bronze)
  side.block(-12, -1, 24, 2, 3.5, 1.2, sill, wall)
  side.curtain(-9.5, 6.13, 17.3, 2.48, 3.53, 11, 1, dark)
  side.window('vent', -19, 4.6, 0.8, 4.6, 3.5)
  side.curtain(-22, 0.48, 3.84, 9.32, 3.5, 2, 2, bronze)
  const [x, , z] = side.pt(-24, 0, 0)
  south(x, z, 0.077, y).curtain(1.7, 0.48, 3.42, 9.32, 0.05, 2, 2, bronze)
  footprint(side, -12, 24, 3.45)
  hedge(side, -43, 22, 2.72)
  for (let i = -55; i <= -28; i++) side.block(i, -0.9, 0.056, 2.19, 1.43, 0.06, silver)
  side.block(-41.5, 1.25, 27, 0.08, 1.45, 0.11, silver)
  flush()
}

export function libraryRoof({ solid, wall, panels, flush }, south, footprint) {
  const y = ground(-80, -280),
    f = south(-60, -281, east, y)
  // The long arcade faces University Avenue. The upper bays overhang the window line.
  f.block(0, -1, 64, 18.6, 0.5, 4, stone, wall)
  for (let i = -3; i <= 3; i++) {
    const u = i * 9
    f.window('pine', u, 0.9, 8.2, 4.41, 0.57)
    f.block(u, 0.73, 8.36, 0.23, 0.82, 0.37, bronze)
    f.block(u, 5.6, 9, 1, 2.9, 3.1, cream, wall)
    f.block(u, 6.6, 9, 10.9, 2.84, 3.4, stone, wall)
    f.window('glass', u, 7.3, 5.92, 9.35, 2.93)
    for (const a of [-1, 1]) {
      f.block(u + a * 4, -1, 0.72, 19.5, 3.35, 1.04, stone, wall)
      f.block(u + a * 4, 0.3, 0.12, 18.94, 3.49, 0.2, silver)
      footprint(f, u + a * 4, 0.72, 3.35, 2.31)
    }
    f.block(u, 17.49, 8.5, 0.23, 3, 0.63, sill)
  }
  // Northern bridge, flanked by stone standards and fine metal ribs.
  const bridge = south(-50, -322.3, east, y)
  bridge.block(0, -1, 19.1, 18.48, 1.26, 4, stone, wall)
  bridge.curtain(0, 0.64, 18.8, 5.17, 1.31, 6, 1, bronze)
  bridge.block(0, 5.9, 19.2, 1.12, 3.36, 2.6, silver)
  bridge.block(0, 7, 12, 9.8, 3.25, 2.5, bronze)
  for (let j = -2; j <= 2; j++) {
    bridge.window('aqua', j * 2.36, 7, 2.32, 9.78, 3.29)
    for (let v of [7, 9, 13, 15]) bridge.block(j * 2.36, v, 2.35, 1.68, 3.33, 0.15, 0x74919c)
  }
  for (let j = 0; j <= 5; j++) bridge.block((j - 2.5) * 2.36, 6.44, 0.12, 11.56, 3.58, 0.39, silver)
  for (let j = 0; j <= 5; j++) bridge.block(0, 7 + j * 1.95, 12, 0.1, 3.43, 0.18, silver)
  for (let s of [-1, 1]) {
    const u = s * 7.72
    bridge.block(u, 5.64, 3.63, 13.51, 3.65, 4.3, stone, wall)
    bridge.window('black', u, 8, 0.5, 5.47, 3.72)
    bridge.window('black', u, 16, 0.54, 0.69, 3.72)
    for (let a of [-1, 1]) {
      const b = u + a * 1.57
      bridge.block(b, -1, 0.58, 20.9, 3.95, 1.27, cream, wall)
      bridge.block(b, 0.3, 0.11, 20.28, 4.08, 0.22, silver)
      footprint(bridge, b, 0.6, 3.95, 2.68)
    }
  }
  for (let i = -2; i <= 2; i++) {
    lamp(solid, f, i * 12, 12)
    f.block(i * 12, 0.47, 3.3, 0.21, 8.44, 0.87, cream)
    for (let s of [-1, 1]) f.block(i * 12 + s * 1.23, -0.27, 0.41, 0.76, 8.36, 0.7, sill)
  }
  flush()
  // Roof coordinates: u runs north, d runs east from the east arcade.
  const cap = 0xb5a79d
  function deck(u, d, w, b, v) {
    f.block(u, 17, w, v - 17, d, b, steel, panels)
    f.block(u, v, w, 0.18, d, b, cap)
    for (const a of [-1, 1]) {
      f.block(u + a * (w / 2 - 0.11), v, 0.22, 0.53, d, b, sill)
      f.block(u, v, w, 0.53, d - ((a + 1) * (b - 0.22)) / 2, 0.22, sill)
    }
  }
  deck(2, -16, 73, 31, 23)
  deck(0, 2.85, 64, 19, 17.69)
  deck(41, 11, 18, 38, 17.55)
  for (let u of [-31, -26, 0, 5, 31, 36])
    for (let d of [-15, -46]) {
      const h = 27.5
      f.block(u, 16.96, 3.64, h - 17, d + 2.5, 5, stone, wall)
      f.block(u, h, 3.81, 0.32, d + 2.6, 5.2, sill)
      f.block(u, h + 0.32, 3.21, 0.06, d + 2.3, 4.6, cap)
      for (let a of [-1, 1]) {
        f.block(u + a * 1.59, 17.1, 0.36, 11.13, d + 2.74, 0.54, cream)
        f.block(u + a * 1.59, 17.1, 0.09, 11.7, d + 2.85, 0.16, silver)
      }
    }
  // Continuous sloping glass with raised glazing bars, split at the central core.
  for (let u of [-13, 18]) {
    const p = (a, t, h = 0) => f.pt(u + a, 21.66 - 3.65 * t + h, -16.1 + 9.2 * t)
    const strip = (a, b, s, t, h, k) => solid.quad(p(a, s, h), p(b, s, h), p(b, t, h), p(a, t, h), k)
    for (let j = -6; j < 6; j++) {
      strip(j * 1.82, (j + 1) * 1.82, 0, 1, 0, j % 2 ? 0x7194aa : 0x688ba3)
      strip(j * 1.82, j * 1.82 + 0.13, 0, 1, 0.05, silver)
    }
    for (let i = 0; i <= 6; i++) strip(-10.92, 10.92, i / 6, i / 6 + 0.014, 0.075, silver)
    for (let a of [-10.92, 10.92]) solid.quad(p(a, 0), p(a, 1), p(a, 1, -0.4), p(a, 0, -4), steel)
    f.curtain(u, 21.6, 21.8, 1.35, -15.97, 10, 1, silver)
  }
  deck(2.5, -3, 8, 12, 22)
  for (let [u, d, w, b] of [
    [-29, -32, 2, 5],
    [-4, -24, 2, 2],
    [5, -38, 2, 2],
    [17, -37, 8, 2],
    [20, -29, 2, 4],
    [23, -29, 2, 4],
    [26, -29, 2, 4],
    [32, -35, 2, 5],
  ]) {
    f.block(u, 23.16, w + 0.45, 0.38, d + 0.22, b + 0.45, silver)
    f.block(u, 23.54, w, 0.08, d, b, 0x7797ac)
  }
  const apex = f.pt(41, 21.8, 3)
  const corners = [
    [-4, -4],
    [4, -4],
    [4, 4],
    [-4, 4],
  ].map(([u, d]) => f.pt(41 + u, 17.79, d + 3))
  corners.forEach((p, i) => solid.face([p, corners[(i + 1) % 4], apex], steel))
  const end = south(-91.5, -320, north, y)
  end.block(0, -1, 28, 24.29, 0.32, 2.2, stone, wall)
  end.block(0, 1, 11, 19, 0.65, 0.54, dark)
  end.window('vent', 0, 16.4, 10.4, 3.43, 0.72)
  end.curtain(0, 1.35, 10.47, 14.95, 0.88, 6, 3, silver)
  flush()
}
