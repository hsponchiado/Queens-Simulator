import { ground } from './map.js'
import { bronze, cream, dark, sill, trim, tile } from './facade.js'

export const stack = { x: 54.3, z: 388.1, h: 54 }
const slateRoof = 0x544d4a,
  chalk = 0xf6f2e7,
  green = 0x195344,
  mahogany = 0x583932,
  iron = 0x354048,
  cherry = 0x9b3c35,
  terracotta = 0xb85d42,
  ochre = 0xddb275,
  alloy = 0xa5aeb2
const house = (height, color = terracotta, finish = 'brick', pattern = 'sash') => ({
  height,
  color,
  finish,
  pattern,
})
const sites = {
  'ASUS Offices': house(7.5),
  'Abramsky House': house(8.78, 0xc27456),
  'Ban Righ Centre': house(7.16, 0xa65139),
  'Campus Bookstore (underground entrance)': house(1.04, sill, 'solid', 'entrance'),
  "Central Heating Plant - Queen's University & KGH": house(13.71, 0xbdbcb4, 'panels', 'plant'),
  'Environmental Health & Safety Building': house(7.95, 0xc18a64),
  'Four Directions Indigenous Student Centre': house(4.97, 0xb4583d),
  'Geneva House': house(7.81, 0xad4e39),
  'Grey House': house(8.37, 0xaab7c3, 'panels'),
  'Macklem House': house(9.44, 0xf0e7d6, 'panels'),
  'Physical Plant Services Shed': house(4.52, 0x96928a, 'panels', 'garage'),
  "Queen's Community Housing": house(7.94, 0xbb644a),
  'Rideau Building': house(11.86, 0x57737c, 'panels', 'rideau'),
  'The Grad Club': house(10.74, 0x9d4836, 'brick', 'pub'),
  'University Club': house(7.82, 0xf0d4ac, 'solid', 'timber'),
  'Yellow House': house(4.77, 0xf5dcac, 'wall'),
  'former Kingston Collegiate Vocational Institute': house(14.89, 0xb6694c, 'brick', 'school'),
}
export const serviceSpec = (name) => sites[name]
const both = [-1, 1]
export function serviceWall({ height: h, color, finish, pattern: t }, f, kit, w, bottom) {
  const { solid, wall } = kit
  const { plane, block, window } = f
  plane(kit[finish], 0, bottom, w, h - bottom, 0, color)
  if (t === 'entrance' || w < 0.58) return
  const low = t === 'rideau' ? 2.47 : t === 'school' ? 1.23 : 0.72
  plane(wall, 0, bottom, w, low - bottom, 0.019, t === 'school' ? 0xc8bdac : 0xbcb5aa)
  block(0, h - 0.14, w, 0.17, 0.17, 0.25, t === 'timber' ? mahogany : trim)
  if (w < 1.76) return
  if (t === 'plant' || t === 'garage') {
    const n = Math.ceil(w / 4.36)
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5 - n / 2) * w) / n
      block(u - w / (2 * n), 0, 0.11, h, 0.18, 0.23, alloy)
      if (t === 'plant') {
        window('vent', u, h - 3.35, w / n - 0.04, 2.67, 0.09)
        if (w > 9) window('glass', u, 2.56, w / n - 0.57, 4.05, 0.08)
      } else if (w > 7) window('blinds', u, 2.93, w / n - 0.51, 0.81, 0.08)
    }
    return
  }
  const floors = t === 'school' || t === 'pub' ? 3 : h > 6 ? 2 : 1
  const pitch = t === 'school' ? 6.64 : t === 'rideau' ? 5.64 : 3.39
  const n = Math.max(1, Math.round(w / pitch)),
    bay = w / n,
    step = (h - low) / floors
  for (let i = 0; i < n; i++) {
    const u = bay * (i + 0.5 - n / 2)
    if (t === 'rideau') {
      const width = Math.min(2.82, bay * 0.65)
      plane(solid, u, low, width + 0.19, h - low - 0.21, 0.07, alloy)
      for (let j = 0; j < 2; j++) {
        window('dorm', u, low + step * j + 0.47, width, 3.22, 0.12)
        block(u, low + step * j + 3.75, width + 0.05, 0.69, 0.19, 0.23, pearlGrey)
      }
      for (let j = 0; j < 6; j++)
        plane(solid, u - bay / 2 + (j * (bay - width)) / 12, low, 0.044, h - low - 0.2, 0.09, 0x34515e)
      continue
    }
    if (t === 'school' || t === 'timber') {
      block(
        u - bay / 2 + 0.17,
        0.1,
        t === 'school' ? 0.58 : 0.17,
        h - 0.12,
        0.31,
        0.34,
        t === 'school' ? color : mahogany,
        kit[finish],
      )
      if (t === 'school') block(u - bay / 2 + 0.17, h - 0.25, 0.79, 0.33, 0.42, 0.48, trim)
    }
    for (let j = 0; j < floors; j++) {
      const span = Math.min(bay * 0.65, t === 'school' ? 4.24 : t === 'timber' ? 2.61 : 1.39)
      const v = low + step * j + 0.49,
        wh = step * 0.64
      if (t === 'school') {
        window('casement', u, v, span, wh, 0.094)
        for (let a of [-0.25, 0, 0.25]) block(u + span * a, v, 0.072, wh, 0.126, 0.15, cream)
      } else window(t === 'timber' ? 'casement' : 'sash', u, v, span, wh, 0.085)
      block(u, v - 0.14, span + 0.21, 0.15, 0.216, 0.26, t === 'timber' ? mahogany : trim)
      if (t === 'pub' || t === 'school') block(u, v + wh, span + 0.21, 0.16, 0.194, 0.21, trim)
    }
  }
  if (t === 'timber') block(0, 3.89, w, 0.26, 0.34, 0.36, mahogany)
}
const pearlGrey = 0xd7d9d3
export function serviceFronts(kit, { south, sign, doorway, railings, footprint }) {
  const { solid, wall, panels, brick, flush } = kit
  const N = Math.PI,
    W = N / 2,
    E = -W
  // Local coordinates keep the ridges and the returns parallel to the survey.
  function hip(f, u, v, w, depth, rise, d = 0.41, col = tile, ridge = 0.62) {
    const p = f.pt,
      l = u - w / 2,
      r = u + w / 2,
      b = d - depth
    const a = p(l, v, d),
      c = p(r, v, d),
      e = p(r, v, b),
      g = p(l, v, b)
    const run = (Math.abs(w - depth) * ridge) / 2
    const top = (s) => p(u + (w >= depth ? s * run : 0), v + rise, d - depth / 2 + (depth > w ? s * run : 0))
    const L = top(-1),
      R = top(1)
    if (w >= depth) {
      solid.quad(a, c, R, L, col)
      solid.quad(e, g, L, R, col)
      solid.face([g, a, L], col)
      solid.face([c, e, R], col)
    } else {
      solid.quad(c, e, L, R, col)
      solid.quad(g, a, R, L, col)
      solid.face([a, c, R], col)
      solid.face([e, g, L], col)
    }
    f.block(u, v - 0.21, w, 0.24, d, depth, col)
  }
  function sash(f, u, v, w, h, d, kind = 'sash', k = chalk) {
    f.block(u, v - 0.079, w + 0.18, h + 0.16, d, 0.2, k)
    f.window(kind, u, v, w, h, d + 0.036)
    f.block(u, v - 0.17, w + 0.37, 0.16, d + 0.17, 0.36, k)
  }
  function chimney(f, u, v, d, rise, k = terracotta) {
    f.block(u, v, 1.05, rise, d, 1.05, k, brick)
    f.block(u, v + rise - 0.17, 1.29, 0.26, d + 0.12, 1.29, sill)
    for (const a of both) f.block(u + a * 0.25, v + rise, 0.31, 0.39, d - 0.27, 0.39, 0x844130)
  }
  function door(f, u, v, d, k = mahogany, w = 1.41) {
    f.block(u, v, w + 0.36, 2.91, d, 0.27, trim)
    f.block(u, v, w, 2.76, d + 0.083, 0.11, k)
    f.window('pine', u, v + 1.07, w - 0.28, 1.48, d + 0.13)
    for (let a of both) f.block(u + a * w * 0.219, v + 0.12, w * 0.37, 0.76, d + 0.11, 0.06, k)
    f.block(u + w * 0.35, v + 1, 0.064, 0.24, d + 0.22, 0.14, ochre)
  }
  function stairs(f, u, v, w, d, k = bronze) {
    const [x, y, z] = f.pt(u, 0, d + 0.81),
      base = ground(x, z) - y - 0.08
    if (v <= base) return
    const n = 2 * Math.max(1, Math.round((v - base) / 0.34))
    railings(f, u, base, w, v - base, d, n, [-0.46, 0.46], k)
  }
  function fence(f, u, v, w, d, k = chalk, cross = false) {
    const n = Math.max(1, Math.round(w / (cross ? 1.37 : 0.23)))
    for (let h of [0.11, 1.04]) f.block(u, v + h, w, 0.11, d, 0.11, k)
    for (let i = 0; i <= n; i++) {
      const a = u - w / 2 + (i * w) / n
      f.block(a, v, 0.071, 1.1, d, 0.08, k)
      if (cross && i < n)
        for (let dir of both)
          f.beam(a, v + 0.54 + 0.44 * dir, a + w / n, v + 0.54 - 0.44 * dir, d + 0.012, 0.031, k)
    }
  }
  function porch(f, u, v, w, d, k = chalk, n = 2) {
    f.block(u, -1.07, w, v + 1.07, d, d + 0.12, 0xb7afa1, wall)
    f.block(u, v - 0.14, w + 0.14, 0.15, d + 0.09, d + 0.42, k)
    for (let j = 0; j < n; j++) {
      const x = u + (j / (n - 1) - 0.5) * (w - 0.49)
      f.block(x, v, 0.16, 3.41, d - 0.14, 0.18, k)
      for (let b of [0, 3.12]) f.block(x, v + b, 0.31, 0.31, d - 0.07, 0.32, k)
    }
    f.block(u, v + 3.3, w + 0.41, 0.29, d + 0.23, d + 0.61, k)
    footprint(f, u, w, d)
  }
  function planting(f, u, v, d, w) {
    f.block(u, v - 0.11, w, 0.46, d, 0.81, 0x958273, wall)
    const n = Math.ceil(w / 0.59)
    for (let j = 0; j < n; j++) {
      const x = u + w * ((j + 0.5) / n - 0.5)
      solid.rod(
        ...f.pt(x, v + 0.32, d - 0.42),
        0.45,
        0.54 + 0.13 * (j % 2),
        j % 2 ? 0x5e7332 : 0x526527,
        0.32,
        7,
      )
    }
  }
  // University Avenue, the red ASUS entrance and its half-round attic window.
  {
    const f = south(-23.81, -364.9, W - 0.02, 2.87)
    f.block(0, -0.94, 7.94, 8.46, 0.34, 3.6, terracotta, brick)
    hip(f, 0, 7.5, 8.56, 19.25, 2.69)
    f.block(1.62, 0.12, 4.32, 7.57, 0.77, 2.23, terracotta, brick)
    f.gable(1.62, 7.59, 4.79, 2.53, 0.93, 7.44, terracotta, brick)
    f.window('fan', 1.62, 7.84, 1.67, 1.41, 1.01)
    f.window('tall', 1.62, 1.19, 2.29, 2.58, 0.88)
    f.arcade(1.62, 2.62, 1.15, 1.02, 0.16, trim)
    for (let a of both) sash(f, 1.62 + a * 0.61, 4.76, 1.03, 2.17, 0.94)
    sash(f, -2.25, 4.87, 1.43, 1.87, 0.44)
    porch(f, -2.18, 0.92, 3.14, 2.25, cherry)
    door(f, -2.18, 0.93, 0.57, cherry)
    sign(f, 'ASUS CORE', 3.72, 2.69, 0.84, -2.18, true)
    stairs(f, -2.18, 0.92, 2.64, 2.26)
    flush()
  }
  // The paired gables, upper balcony and white gingerbread along Barrie Street.
  {
    const f = south(347.66, 101.54, E - 0.069, -6.19)
    f.block(0, -0.97, 16.76, 9.74, 0.98, 4.83, 0xc47555, brick)
    hip(f, 0, 8.78, 17.51, 18.41, 3.66, 1.39)
    hip(f, 0, 8.78, 9.41, 14.62, 2.41, -16.39)
    for (let a of both) {
      const u = a * 4.73
      f.block(u, 0.09, 5.84, 8.73, 1.71, 2.51, 0xc47555, brick)
      f.gable(u, 8.75, 6.51, 3.85, 2.04, 9.61, 0xc47555, brick)
      sash(f, u, 9.15, 1.23, 1.69, 2.16)
      for (let dir of both) {
        for (let v of [1.56, 5.56]) sash(f, u + dir * 0.91, v, 1.49, 2.55, 1.87)
        for (let j = 0; j < 9; j++)
          f.block(u + dir * (j + 0.45) * 0.34, 12.09 - j * 0.398, 0.2, 0.29, 2.16, 0.18, cream)
      }
      f.block(u, 0.92, 6.12, 0.29, 1.97, 1.38, trim)
      f.block(u, 4.57, 6.12, 0.19, 1.98, 1.37, trim)
    }
    door(f, 0, 1.02, 1.23)
    porch(f, 0, 1, 3.75, 3.23)
    stairs(f, 0, 1, 2.96, 3.24)
    f.gable(0, 4.56, 4.19, 1.27, 3.52, 2.73, trim, wall)
    sash(f, 0, 6.27, 1.51, 1.84, 1.17)
    f.gable(0, 8.72, 2.66, 2, 1.49, 4.86, cream)
    sash(f, 0, 8.97, 1.07, 1.24, 1.62)
    const [x, y, z] = f.pt(-8.37, 0, -5.38)
    const g = south(x, z, E - 0.069 + W, y)
    porch(g, 0, 0.94, 10.3, 2.47, chalk, 5)
    fence(g, 0, 4.52, 10.31, 2.46)
    for (let j = 0; j < 4; j++) sash(g, (j - 1.5) * 2.42, 5.81, 1.37, 2.27, 0.51)
    sign(f, 'ABRAMSKY HOUSE', 4.33, 3.65, 3.7)
    footprint(f, 0, 16.83, 1.71)
    flush()
  }
  {
    const f = south(-137.72, 136.89, N - 0.093, -6.05)
    f.block(0, -1, 14.79, 8.19, 0.54, 2.53, 0x994834, brick)
    hip(f, 0, 7.16, 15.91, 13.41, 3.61, 0.98, slateRoof, 0.98)
    const u = -2.09
    f.block(u, -0.51, 3.96, 7.98, 2.93, 3.67, 0x914632, brick)
    f.gable(u, 7.38, 4.51, 2.26, 3.11, 7.63, 0x914632, brick, slateRoof)
    for (let v of [1.27, 4.76]) sash(f, u, v, 1.61, 2.34, 3.04)
    for (let a of both) {
      f.block(u + a * 1.17, 1, 0.44, 6.29, 3.03, 0.19, mahogany)
      sash(f, 5.13 * a, 4.64, 1.41, 1.92, 0.72)
    }
    sash(f, 5.03, 1.26, 2.14, 2.06, 0.72)
    door(f, 1.32, 0.71, 0.85, mahogany)
    porch(f, 1.32, 0.66, 4.19, 3.14, mahogany)
    f.gable(1.32, 4.11, 5.43, 2.35, 3.58, 4.34, mahogany, solid, slateRoof)
    for (let a of both) {
      f.beam(1.32 + a * 2.72, 4.11, 1.32, 6.48, 3.73, 0.17, mahogany)
      f.block(1.32 + a * 1.8, 0.09, 0.65, 2.62, 3.33, 0.69, 0xa35039, brick)
    }
    sign(f, 'BAN RIGH CENTRE', 3.89, 3.84, 3.78, 1.32)
    stairs(f, 1.32, 0.66, 3.02, 3.14)
    footprint(f, u, 4.01, 2.96)
    flush()
  }
  // The bookstore is below grade. The footprint remains a walking barrier
  // like other entrances, with real treads visible from the street and sky.
  {
    const f = south(116.12, -103.97, E - 0.038, -0.218)
    for (const dir of both) {
      const u = dir * 2.18
      f.block(u, -4.5, 0.59, 5.29, 0.33, 14.49, 0xbcb7a7, wall)
      f.block(u, 0.75, 0.67, 0.19, 0.42, 14.57, trim)
      for (let j = 0; j < 6; j++) f.block(u, 0.87, 0.113, 1.87, -j * 2.54, 0.14, iron)
      f.block(u, 2.69, 0.28, 0.24, 0.38, 13.92, bronze)
    }
    f.block(0, -4.51, 4.89, 5.34, -12.69, 1.33, 0xcbbda9, wall)
    f.block(0, -4.51, 4.89, 0.43, 0.22, 13.48, dark)
    for (let i = 0; i < 23; i++) {
      const depth = 0.17 - i * 0.363 - (i >= 12 ? 1.31 : 0)
      const top = 0.075 - i * 0.171
      f.block(0, -4.26, 4.41, 4.26 + top, depth, 0.38, i % 2 ? 0xaba69b : 0xbcb8b3)
      if (i === 11) f.block(0, -4.2, 4.3, 4.2 + top, depth - 0.36, 1.36, sill)
      if (i % 2 === 0) f.block(0, top, 0.068, 1.04, depth, 0.068, bronze)
      if (i < 22) {
        const drop = i === 11 ? 0 : 0.171
        for (let u of [-1.76, 0, 1.76]) {
          const point = (x, v, d) => f.pt(u + x, top + 1.05 + v, depth + d)
          solid.quad(
            point(-0.04, 0, 0),
            point(0.04, 0, 0),
            point(0.04, -drop, -0.37),
            point(-0.04, -drop, -0.37),
            bronze,
          )
          if (i === 11) f.block(u, top + 0.93, 0.078, 0.081, depth, 1.69, bronze)
        }
      }
    }
    f.block(0, -4.19, 4.25, 0.48, -9.41, 3.67, sill)
    doorway(f, 0, -3.7, 3.43, 2.87, -12.29, 2)
    f.block(0, 2.87, 5.41, 0.23, 0.76, 14.59, bronze)
    for (let i = 0; i < 6; i++) f.block(0, 3.1, 4.92, 0.071, 0.43 - i * 2.29, 2.09, 0x789da9)
    f.block(0, 2.46, 5.61, 0.76, 0.87, 0.33, dark)
    sign(f, 'CAMPUS BOOKSTORE', 2.51, 5.35, 0.93, 0, true)
    const side = south(109.17, -101.26, -0.038, -0.218)
    side.block(0, 2.47, 10.47, 0.67, 0.57, 0.27, dark)
    sign(side, 'CAMPUS BOOKSTORE', 2.49, 5.15, 0.62, 0, true)
    flush()
  }
  // The limestone original and metal-clad boiler hall share a waterfront site.
  {
    const f = south(91.23, 354.5, N - 0.019, -14.38)
    footprint(f, 0, 46.54, 0.42)
    f.block(0, -2, 46.54, 16.1, 0.39, 3.16, 0xc2c3bb, panels)
    for (let i = -6; i <= 6; i++) {
      const u = i * 3.5
      f.window('loft', u, 2.78, 2.65, 5.51, 0.47)
      f.block(u - 1.73, 0.98, 0.21, 12.91, 0.74, 0.44, alloy)
      f.window('vent', u, 10.56, 3.28, 2.95, 0.49)
    }
    f.block(0, 13.79, 47.31, 0.53, 0.93, 4.12, bronze)
    f.block(14.46, -0.72, 11.1, 7.97, 1.17, 4.5, 0x9d998e, wall)
    doorway(f, 14.46, 1.03, 4.69, 3.43, 1.48, 3)
    sign(f, 'CENTRAL HEATING PLANT', 5.16, 7.08, 1.26, 14.46, true)
    for (let i = 0; i < 3; i++) {
      const u = -14.31 + i * 12.43
      f.block(u, 13.68, 9.83, 3.76, -7.66, 14.27, alloy, panels)
      f.window('vent', u, 14.33, 8.56, 2.61, -7.55)
      for (const d of [-11, -17]) solid.rod(...f.pt(u, 17.31, d), 2.95, 1.83, 0x8f999b, 2.33, 16)
    }
    const g = south(44.91, 379.51, W - 0.026, -14.38)
    g.block(0, -2, 29.1, 9.14, 5.21, 9.77, 0xcfc9bb, wall)
    for (let i = -4; i <= 4; i++) sash(g, i * 3.11, 1.33, 1.82, 3.78, 5.28, 'round')
    g.block(0, 7.05, 29.79, 0.33, 5.45, 10.35, trim)
    const end = south(44.81, 365.02, N - 0.026, -14.38)
    end.block(0, -2, 10.19, 9.33, 0.64, 29.77, 0xdcd5c6, wall)
    end.gable(0, 7.28, 10.73, 3.55, 0.99, 30.46, 0xdcd5c6, wall, slateRoof)
    for (let i of [-1, 0, 1]) sash(end, i * 2.38, 2.05, 1.69, 3.65, 0.76, 'tall')
    // The low enclosed service run joins the limestone wing to the boiler hall.
    const link = south(61.39, 386.87, 0.141, -14.38)
    link.block(0, -1.1, 26.12, 5.87, 0.46, 6.04, alloy, panels)
    link.block(0, 4.63, 26.34, 0.31, 0.62, 6.29, bronze)
    footprint(link, 0, 26.12, 0.49, -5.57)
    // Reserve the independent shaft footprint and keep the flight camera clear of its rim.
    const { x, z, h } = stack,
      y = ground(x, z)
    solid.rod(x, y - 0.88, z, 4.29, h + 0.88, 0xd8d5c8, 2.85, 36)
    for (let j = 1; j < 18; j++)
      solid.rod(x, y + j * 3, z, 4.33 - j * 0.08, 0.098, 0xbdbcb4, 4.33 - j * 0.08, 36)
    solid.rod(x, y + h - 0.31, z, 3.04, 0.37, 0x878684, 3.04, 36)
    solid.rod(x, y + h + 0.051, z, 2.71, 0.021, iron, 2.71, 36)
    for (let i = 0; i < 3; i++)
      solid.rod(
        x + 1.37 * Math.cos((2 * N * i) / 3),
        y + h,
        z + 1.37 * Math.sin((2 * N * i) / 3),
        0.85,
        0.93,
        dark,
        0.86,
        16,
      )
    footprint(south(x, z, 0), 0, 8.62, 4.3, -4.3)
    flush()
  }
  // Albert Street and the two houses of Four Directions.
  {
    const f = south(-375.91, 109.16, W - 0.178, -4.75)
    hip(f, 0, 7.95, 12.94, 19.3, 3.72, 0.96, slateRoof)
    f.block(0, -1, 11.39, 8.95, 0.72, 4.51, 0xbb7552, brick)
    for (let u of [-3.56, 0, 3.56]) {
      sash(f, u, 4.92, 1.81, 2.22, 0.87)
      if (u) sash(f, u, 1.36, 1.86, 2.32, 0.88)
    }
    f.gable(0, 7.89, 4.64, 2.84, 1.08, 5.11, 0xc68664, brick)
    sash(f, 0, 8.17, 1.31, 1.52, 1.24, 'vent')
    door(f, 0, 0.69, 0.95, iron)
    porch(f, 0, 0.66, 4.91, 3.11, bronze)
    sign(f, 'ENVIRONMENTAL HEALTH & SAFETY', 3.75, 5.63, 3.46, 0, true)
    stairs(f, 0, 0.66, 3.22, 3.11)
    flush()
  }
  for (const northern of [false, true]) {
    const f = northern ? south(331.07, -119.94, E - 0.065, -1.98) : south(331.96, -106.58, E - 0.074, -2.13)
    const w = 10.58
    f.block(0, -1, w, 6.02, 0.33, 4.24, northern ? 0xb96850 : 0xa24b37, brick)
    hip(f, 0, 4.97, 11.36, northern ? 19.53 : 16.87, 3.69, 0.72, slateRoof)
    f.gable(0, 4.91, 11.53, 4.13, 0.85, 8.81, northern ? 0xbe6c52 : 0xa64a38, brick, slateRoof)
    for (let side of both) {
      for (let j = 0; j < 16; j++) {
        const u = side * (j + 0.48) * 0.35,
          v = 8.73 - j * 0.253
        f.block(u, v, 0.19, 0.23, 0.99, 0.13, chalk)
      }
      f.block(side * 1.69, 5.87, 0.79, 1.83, 1.01, 0.24, green)
      sash(f, side * 2.37, 1.57, 1.92, 1.97, 0.41)
    }
    sash(f, 0, 5.79, 2.49, 1.85, 0.93, 'dorm')
    door(f, northern ? -4.09 : 4.09, 0.58, 0.46, green)
    porch(f, 0, 0.57, 10.97, 2.89, green, 5)
    hip(f, 0, 4.14, 11.68, 3.85, 1.08, 3.36, green)
    for (let j = -1; j <= 1; j++) fence(f, j * 2.63, 0.62, 2.52, 2.83, green, true)
    stairs(f, northern ? -4.41 : 4.41, 0.57, 2.03, 2.89, green)
    if (northern) sign(f, 'FOUR DIRECTIONS', 3.54, 4.37, 3.18, 0, true)
    flush()
  }
  // Geneva House, with the arched upper sash above the broad brick lintel.
  {
    const f = south(-264.79, -187.18, E - 0.074, 2.19)
    f.block(0, -1, 8.41, 8.85, 0.61, 3.41, 0xb6573c, brick)
    hip(f, 0, 7.8, 9.19, 14.1, 3.26, 0.87, iron)
    f.gable(-1.61, 7.77, 5.72, 3.25, 1.13, 7.79, 0xb6573c, brick, iron)
    sash(f, -1.61, 8.18, 1.49, 1.57, 1.24, 'dorm')
    f.window('tall', -1.61, 4.7, 2.11, 2.7, 0.76)
    f.arcade(-1.61, 6.43, 1.04, 0.97, 0.17, cream)
    sash(f, -1.61, 1.09, 2.13, 2.55, 0.74, 'dorm')
    sash(f, 2.09, 5.02, 1.38, 1.93, 0.76)
    door(f, 2.03, 0.97, 0.86, mahogany)
    porch(f, 2.03, 0.96, 3.73, 2.8)
    f.block(2.03, 4.47, 4.05, 0.79, 3.04, 0.15, dark)
    sign(f, 'GENEVA HOUSE', 4.54, 3.97, 3.11, 2.03, true)
    stairs(f, 2.03, 0.96, 2.64, 2.81, chalk)
    flush()
  }
  // Grey House. The shallow side porch returns along the chimney wall.
  {
    const f = south(-204.3, 95.15, -0.12, -4.01)
    f.block(0, -1.1, 12.58, 9.47, 1.13, 4.8, 0xa6b3bf, panels)
    f.block(0, -0.97, 12.71, 1.9, 1.28, 1.61, 0xd1c4ae, wall)
    hip(f, 0, 8.37, 14.36, 16.74, 4.04, 1.96, slateRoof)
    f.block(0, 7.94, 14.29, 0.41, 1.98, 16.73, chalk)
    f.block(-0.28, 8.33, 4.35, 2.34, 0.14, 5.51, chalk)
    f.gable(-0.28, 10.66, 4.88, 1.49, 0.51, 6.61, chalk, solid, slateRoof)
    for (let a of [-1, 0, 1]) sash(f, -0.28 + a * 1.21, 8.57, 1, 1.86, 0.27, 'dorm')
    f.window('tall', -2.18, 1.61, 1.69, 3.39, 1.29)
    f.arcade(-2.18, 4.14, 0.9, 1.45, 0.15, chalk)
    for (let a of both) {
      sash(f, -2.18 + a * 1.57, 1.61, 1.14, 2.41, 1.32)
      sash(f, -2.18 + a * 1.41, 5.33, 1.09, 2.18, 1.35)
      f.block(-2.18 + a * 2.43, 1.52, 0.39, 2.55, 1.34, 0.18, dark)
      f.block(a * 6.23, 0.88, 0.21, 7.15, 1.32, 0.44, chalk)
    }
    f.block(-2.18, 5.21, 0.09, 2.66, 1.21, 0.15, chalk)
    chimney(f, -6.3, 0.09, -3.57, 12.26)
    const [x, y, z] = f.pt(-6.21, 0, -3.51),
      g = south(x, z, W - 0.12, y)
    porch(g, 0, 0.81, 9.83, 2.16, chalk, 4)
    fence(g, 0, 0.81, 9.63, 2.08)
    porch(f, 3.51, 0.86, 5.47, 3.32, chalk, 3)
    door(f, 2.23, 0.86, 1.41, dark)
    sash(f, 4.78, 1.62, 1.39, 2.41, 1.26)
    sash(f, 3.52, 5.22, 2.43, 2.14, 1.26, 'casement')
    fence(f, 3.51, 4.43, 5.43, 3.39)
    fence(f, 4.93, 0.86, 2.49, 3.32)
    stairs(f, 2.17, 0.86, 2.77, 3.32, chalk)
    footprint(f, 0, 12.58, 1.15)
    flush()
  }
  // The four tapered columns of Macklem House frame two tiers of arched sidelights.
  {
    const f = south(369.7, 329.4, E - 0.045, -8.25)
    const plaster = 0xf3eadb,
      roof = 0x68605e
    f.block(0, -1, 11.62, 10.44, 0.61, 6.61, plaster, panels)
    hip(f, -1.85, 9.44, 28.81, 18.34, 3.58, -2.57, roof)
    f.block(-1.55, 12.48, 10.93, 0.35, -8.73, 5.91, roof)
    fence(f, -1.55, 12.83, 10.93, -8.75, trim)
    for (let a of both) {
      const u = a * 9.41
      f.block(u, -0.95, 8.84, 10.36, -2.51, 6.66, plaster, panels)
      f.block(u, 9.06, 9.56, 0.41, -1.94, 6.73, chalk)
      for (let v of [1.76, 5.83]) {
        sash(f, u, v, 3.31, 2.52, -2.32, 'casement')
        for (let dx of both) sash(f, u + dx * 3.22, v, 1.31, 2.52, -2.32)
      }
      for (let v of [1.53, 5.57]) {
        f.window('tall', a * 3.16, v, 1.49, 2.83, 0.74)
        f.arcade(a * 3.16, v + 2.11, 0.77, 0.91, 0.167, chalk)
      }
      for (let u of [1.97, 4.72]) {
        const pt = (h) => f.pt(a * u, h, 3.24)
        solid.rod(...pt(1.01), 0.42, 8.08, chalk, 0.329, 18)
        for (let v of [1.02, 8.49]) {
          f.block(a * u, v, 0.99, 0.24, 3.72, 1, trim)
          solid.rod(...pt(v + 0.21), 0.497, 0.17, chalk, 0.523, 18)
        }
      }
    }
    porch(f, -10.81, 1.01, 11.36, 1.46, chalk, 5)
    f.block(-10.81, 4.52, 11.94, 0.19, 1.89, 5.44, roof)
    fence(f, -10.81, 1.04, 11.22, 1.4)
    f.block(0, -0.88, 11.24, 1.91, 3.96, 4.97, sill, wall)
    door(f, 0, 1.04, 0.97, dark, 2.02)
    f.window('round', 0, 3.67, 2.16, 1.09, 0.86)
    sash(f, 0, 5.65, 2.17, 2.89, 0.82, 'casement')
    f.block(0, 8.89, 11.64, 0.71, 4.16, 7.34, chalk)
    f.gable(0, 9.54, 12.07, 2.68, 4.43, 12.53, plaster, panels, roof)
    for (let a of both) f.beam(a * 6.04, 9.58, 0, 12.26, 4.57, 0.22, chalk)
    stairs(f, 0, 1.03, 4.14, 3.97)
    for (let a of both) planting(f, a * 8.86, 0.07, 4.66, 10.37)
    footprint(f, 0, 11.27, 3.97)
    for (let a of both) footprint(f, a * 8.86, 10.37, 4.66, 3.85)
    flush()
  }
  {
    const f = south(-185.96, 210, -0.162, -8.42)
    f.block(0, -0.61, 12.28, 5.13, 0.41, 1.27, alloy, panels)
    f.block(0, 4.39, 12.85, 0.26, 0.96, 9.18, iron)
    f.gable(0, 4.56, 12.69, 0.99, 0.89, 9.09, alloy, panels, bronze)
    for (let u of [-3.48, 0.85]) {
      f.block(u, 0.02, 4.17, 3.84, 0.58, 0.24, bronze)
      f.block(u, 0.06, 3.85, 3.59, 0.61, 0.13, pearlGrey, panels)
      for (let i = 1; i < 12; i++) f.block(u, 0.05 + i * 0.3, 3.89, 0.026, 0.65, 0.07, alloy)
      for (let i = -1; i <= 1; i++) f.window('black', u + i * 1.19, 2.48, 1.13, 0.52, 0.68)
    }
    door(f, 4.57, 0.07, 0.51, iron, 1.19)
    sign(f, 'PLANT SERVICES', 3.13, 2.39, 0.57, 4.53, true)
    footprint(f, 0, 12.28, 0.65)
    for (let u of [-5.76, -1.34, 3.12]) solid.rod(...f.pt(u, -0.25, 1.04), 0.127, 1.39, 0xf8be43)
    flush()
  }
  // Bay windows are built as three glazed walls, with angled returns at both ends.
  function bay(f, angle, u, v, w, h, d, k, levels) {
    const nose = w * 0.55,
      run = (w - nose) / 2
    f.block(u, v, nose, h, d, run + 1.21, k, brick)
    const glazing = (g, span, t) => {
      for (let j = 0; j < levels; j++)
        sash(g, 0, v + (h / levels) * j + 0.61, span - 0.29, h / levels - 1.21, t, 'dorm', cream)
      for (let j = 0; j <= levels; j++)
        g.block(0, v + (j * h) / levels - 0.14, span + 0.12, 0.21, t + 0.11, 0.32, trim)
    }
    const [x, y, z] = f.pt(u, 0, d)
    glazing(south(x, z, angle, y), nose, 0.04)
    for (let a of both) {
      const [x, y, z] = f.pt(u + a * (nose + run) * 0.5, 0, d - run * 0.5)
      const g = south(x, z, angle - (a * N) / 4, y)
      g.block(0, v, run * Math.SQRT2, h, 0, run, k, brick)
      glazing(g, run * Math.SQRT2, 0.04)
    }
    hip(f, u, v + h + 0.07, w + 0.05, run + 1.38, 0.94, d + 0.13, slateRoof)
  }
  {
    const f = south(-23.6, -338, W - 0.012, 2.85)
    f.block(0, -0.78, 14.36, 8.72, 0.24, 3.83, 0xb55c42, brick)
    hip(f, 0, 7.94, 15.15, 18.49, 3.94, 0.81, slateRoof)
    f.gable(1.53, 7.88, 7.2, 4.03, 1.11, 9.67, terracotta, brick, slateRoof)
    sash(f, 1.53, 8.31, 1.77, 2.14, 1.23)
    bay(f, W - 0.012, 1.53, 0.76, 5.47, 6.58, 1.97, terracotta, 2)
    for (let v of [1.24, 4.91]) sash(f, 5.76, v, 1.55, 2.27, 0.38)
    sash(f, -3.94, 4.99, 2.34, 2.22, 0.43, 'dorm')
    porch(f, -3.78, 0.83, 5.2, 2.99, cream)
    door(f, -3.78, 0.84, 0.54, green)
    sign(f, 'COMMUNITY HOUSING', 3.95, 4.53, 3.34, -3.78, true)
    stairs(f, -3.78, 0.83, 3.18, 2.98)
    chimney(f, -5.94, 7.29, -7.12, 4.76)
    const g = south(-16, -330, -0.012, 2.85)
    door(g, 0, 0.39, 0.45, green)
    stairs(g, 0, 0.39, 1.81, 0.55)
    footprint(f, 1.53, 5.47, 1.99)
    flush()
  }
  // Rideau's deep blue folded metal alternates with paired windows above a high stone plinth.
  {
    const f = south(-237, 232.93, -0.128, -8.67)
    f.block(0, -1, 31.68, 3.52, 0.51, 2.32, 0xccc5b6, wall)
    f.block(0, 2.49, 31.73, 9.37, 0.63, 2.43, 0x526f7a, panels)
    for (let j = -2; j <= 2; j++) {
      const u = j * 6.13
      f.block(u, 2.51, 3.36, 9.14, 0.86, 0.41, pearlGrey, panels)
      for (let v of [2.84, 7.37]) {
        for (let a of both) sash(f, u + 0.78 * a, v, 1.38, 3.3, 0.92, 'dorm', pearlGrey)
        f.block(u, v + 2.16, 3.29, 0.17, 1.02, 0.17, pearlGrey)
      }
      if (j > -2) f.window('ribbon', u, 1.51, 3.02, 0.73, 0.57)
      for (let i = 0; i < 15; i++) {
        const x = u + 1.78 + i * 0.18
        if (x < 15.79) f.block(x, 2.51, 0.079, 9.29, 0.97, 0.41, 0x41616b)
      }
    }
    f.block(0, 11.73, 32.23, 0.34, 1.16, 1.74, pearlGrey)
    doorway(f, -12.26, 0.37, 3.36, 2.5, 1.07, 2)
    f.block(-12.26, 2.91, 5.72, 0.24, 3.59, 3.16, bronze)
    sign(f, 'RIDEAU BUILDING', 2.68, 3.9, 3.62, -12.26, true)
    f.block(-12.26, -0.51, 5.7, 0.91, 3.46, 3.31, sill)
    stairs(f, -12.26, 0.4, 3.77, 3.49)
    for (let i = 0; i < 20; i++) {
      const x = -9.19 + i * 0.44,
        top = 0.4 - i * 0.033
      f.block(x, -0.88, 0.45, 0.88 + top, 3.44, 1.94, sill)
      for (let d of [1.55, 3.4]) {
        if (i % 4 === 0) f.block(x, top, 0.08, 1.04, d, 0.08, bronze)
        f.beam(x - 0.22, top + 1.04, x + 0.22, top + 1.007, d, 0.047, bronze)
      }
    }
    footprint(f, 0, 31.64, 0.91)
    footprint(f, -7.91, 14.41, 3.46, 0.9)
    flush()
  }
  // The Grad Club's paired red doors, iron balconies and Union Street patio.
  {
    const f = south(327.54, -196.71, E + 0.069, 0.26),
      red = 0xa0282b
    f.block(0, -1.13, 18.62, 11.87, 0.44, 3.44, 0x9e4836, brick)
    hip(f, 0, 10.74, 19.44, 13.13, 3.38, 0.97, slateRoof)
    hip(f, 0, 10.74, 9.1, 10.7, 2.28, -11.41, slateRoof)
    for (let a of both) {
      const u = 6.16 * a,
        x = 1.74 * a
      bay(f, E + 0.069, u, 0.81, 5.24, 6.71, 2.03, 0xac543d, 2)
      f.gable(u, 10.61, 6.54, 3.27, 1.03, 6.3, 0xa3543c, brick, slateRoof)
      sash(f, u, 8.74, 2.2, 1.62, 0.56, 'casement')
      sash(f, u, 11.04, 1.33, 1.34, 1.17)
      for (let v of [4.93, 8.27]) sash(f, x, v, 1.94, 2.36, 0.59, 'sash', mahogany)
      f.block(x, 0.99, 2.91, 3.61, 0.73, 0.48, cream)
      door(f, x, 1.05, 0.88, red, 1.94)
      for (let b of both) {
        f.block(x + b * 1.22, 1.03, 0.22, 3.56, 0.98, 0.37, trim)
        f.block(x + b * 1.22, 4.15, 0.38, 0.46, 1.14, 0.47, cream)
      }
      f.block(x, 4.42, 3.23, 0.22, 1.51, 1.17, cream)
      fence(f, x, 4.61, 3.04, 1.43, iron)
      f.block(x, 3.8, 2.09, 0.55, 0.84, 0.18, green)
      sign(f, a < 0 ? '162' : '160', 3.9, 1.52, 0.89, x, true)
    }
    f.block(0, -0.57, 6.98, 1.62, 3.16, 3.04, 0x9a7262, brick)
    stairs(f, 0, 1.06, 5.41, 3.16, iron)
    for (let a of both) planting(f, a * 6.31, 0.15, 3.93, 4.25)
    sign(f, 'THE GRAD CLUB', 7.48, 5.17, 0.77, 0, true)
    footprint(f, 0, 18.51, 2.14)
    for (let a of both) footprint(f, a * 6.31, 4.25, 3.93, 3.12)
    const g = south(320.46, -187.62, 0.069, 0.26)
    g.block(0, -0.4, 13.81, 0.83, 6.72, 7.24, 0x98745a)
    fence(g, 0, 0.43, 13.8, 6.72, mahogany, true)
    for (let i = -1; i <= 1; i++) {
      let u = i * 4.34
      solid.rod(...g.pt(u, 0.43, 3.85), 0.127, 0.97, bronze)
      solid.rod(...g.pt(u, 1.38, 3.85), 1.05, 0.14, ochre, 1.05, 12)
      for (let a of both) g.block(u, 0.47, 1.94, 0.46, 4.13 + a * 1.27, 0.56, 0x79543f)
      g.block(u, 0.44, 0.089, 3.98, 6.69, 0.09, iron)
    }
    for (let j = 0; j < 24; j++) {
      const u = (j - 12) * 0.36,
        v = (i) => 4.42 - 0.49 * Math.sin((i * N) / 12) ** 2
      g.beam(u, v(j), u + 0.36, v(j + 1), 6.69, 0.021, iron)
      solid.rod(...g.pt(u, v(j) - 0.16, 6.67), 0.085, 0.16, 0xffdc95)
    }
    footprint(g, 0, 13.83, 6.74)
    flush()
  }
  // The offset ridge and timber posts turn the corner onto the long glazed gallery.
  {
    const f = south(-120.4, 267.5, N - 0.17, -9.61),
      wood = 0x533830,
      stucco = 0xe3c5a2
    const g = south(-120.4, 267.5, N - 0.3, -9.61)
    hip(g, 0, 7.83, 17.72, 40.1, 3.87, 0.26, slateRoof, 0.87)
    f.block(0, -1.09, 16.69, 8.91, 1.29, 5.19, stucco)
    const left = f.pt(-8.65, 7.81, 1.37),
      peak = f.pt(-4.18, 11.92, 1.37),
      right = f.pt(8.76, 7.81, 1.37)
    solid.face([left, right, peak], stucco)
    for (let [u, edge] of [
      [-8.65, left],
      [8.76, right],
    ]) {
      solid.quad(edge, peak, f.pt(-4.18, 11.92, -8.5), f.pt(u, 7.81, -8.5), slateRoof)
      f.beam(u, 7.81, -4.18, 11.92, 1.48, 0.19, wood)
    }
    for (let v of [3.14, 6.29, 7.74]) f.block(0, v, 16.89, 0.17, 1.56, 0.37, wood)
    for (let i = -2; i <= 6; i++) {
      const u = -4.18 + i * 2.05
      f.block(u, 3.12, 0.17, 8.71 - Math.abs(i) * (i < 0 ? 1.89 : 0.651), 1.55, 0.31, wood)
    }
    sash(f, -4.18, 8.81, 1.55, 1.92, 1.6, 'vent', wood)
    sash(f, 1.99, 4.44, 1.58, 1.77, 1.6, 'dorm', wood)
    f.curtain(4.27, 0.19, 7.39, 3.51, 1.69, 5, 1, wood)
    doorway(f, 3.79, 0.17, 2.88, 2.99, 1.98, 2, wood)
    f.gable(3.3, 3.79, 11.43, 1.89, 5.66, 4.8, stucco, solid, slateRoof)
    f.block(3.3, 3.64, 11.73, 0.29, 5.91, 4.74, wood)
    for (let a of both) {
      f.block(3.3 + a * 5.26, -0.71, 0.29, 4.47, 5.78, 0.34, wood)
      f.beam(3.3 + a * 5.71, 3.81, 3.3, 5.69, 5.89, 0.17, wood)
      f.beam(3.3 + a * 5.26, 2.19, 3.3 + a * 3.94, 3.71, 5.79, 0.12, wood)
      planting(f, 3.3 + a * 3.91, -0.13, 5.56, 1.76)
    }
    for (let j = -2; j <= 2; j++)
      f.block(3.3 + j * 1.57, 3.81, 0.14, 1.84 - Math.abs(j) * 0.52, 5.76, 0.32, wood)
    sign(f, 'UNIVERSITY CLUB', 3.51, 4.21, 5.98, 3.3)
    f.block(3.3, -0.92, 10.62, 1.11, 5.8, 5.16, pearlGrey)
    footprint(f, 3.3, 10.72, 5.8)
    footprint(f, 0, 16.75, 1.44)
    flush()
  }
  // Yellow House has three barrel-roof dormers rather than triangular gables.
  {
    const f = south(-52.19, 230.71, N - 0.054, -7.63)
    const honey = 0xf2d498
    f.block(0, -1, 11.78, 5.77, 0.67, 3.82, honey, wall)
    hip(f, 0, 4.77, 12.71, 14.95, 5.07, 1.13, tile, 0.17)
    f.block(0, 4.47, 12.37, 0.31, 1.07, 1.33, cream)
    for (let a of [-1, 0, 1]) {
      const u = 3.61 * a
      f.block(u, 5.02, 2.06, 1.48, 0.09, 5.53, cream)
      f.block(u, 4.91, 2.33, 0.19, 0.31, 5.44, iron)
      for (let j = 0; j < 16; j++) {
        const p = (n, d) => f.pt(u + 1.14 * Math.cos((n * N) / 16), 6.49 + 1.05 * Math.sin((n * N) / 16), d)
        solid.quad(p(j, 0.27), p(j + 1, 0.27), p(j + 1, -5.29), p(j, -5.29), slateRoof)
        solid.face([p(j, 0.25), p(j + 1, 0.25), f.pt(u, 6.44, 0.25)], cream)
      }
      f.window('round', u, 5.13, 1.81, 2.24, 0.28)
      f.arcade(u, 6.49, 0.92, 0.37, 0.14, trim)
      if (!a) continue
      sash(f, u, 1.32, 1.97, 2.58, 0.82, 'dorm')
      for (let b of both) f.block(u + b * 1.27, 1.29, 0.48, 2.68, 0.9, 0.18, green)
      f.block(a * 2.28, -0.3, 0.46, 1.22, 7.28, 6.76, 0xada89e, wall)
      f.block(a * 2.28, 0.89, 0.57, 0.17, 7.36, 6.92, sill)
      chimney(f, a * 3.52, 6.18, -5.71, 3.36, 0xb8ad94)
    }
    door(f, 0, 0.58, 1.12, green, 1.5)
    f.window('dorm', 0, 3.37, 1.52, 0.56, 1.2)
    f.block(0, 4.03, 3.17, 0.42, 1.83, 0.95, chalk)
    for (let a of both) f.block(1.21 * a, 0.17, 0.3, 3.91, 1.54, 0.48, chalk)
    stairs(f, 0, 0.58, 3.42, 1.63)
    footprint(f, 0, 11.78, 0.74)
    for (let a of both) footprint(f, a * 2.28, 0.47, 7.3)
    flush()
  }
  // KCVI on Frontenac Street. The central stair windows, lettered parapet
  // and shallow stone arch tie the three levels together.
  {
    const f = south(-242.8, -350, W - 0.05, 3.07),
      red = 0xad6048,
      stone = 0xe1d4bf,
      oak = 0xb67b46
    f.block(0, -1, 101.16, 15.89, 0.54, 2.44, red, brick)
    f.block(0, -0.88, 101.27, 2.48, 0.84, 1.5, 0xbead99, wall)
    f.block(0, 1.54, 101.34, 0.24, 1.09, 1.71, stone)
    f.block(0, 14.49, 101.32, 0.26, 0.96, 1.69, stone)
    function light(u, v, w, h, d, n) {
      f.block(u, v - 0.16, w + 0.39, h + 0.35, d, 0.29, 0x7d4333, brick)
      for (let i = 0; i < n; i++) {
        const x = u + ((i + 0.5 - n / 2) * w) / n
        f.window('casement', x, v, w / n - 0.11, h, d + 0.042)
        f.block(x - w / (2 * n), v, 0.083, h, d + 0.095, 0.18, cream)
      }
      f.block(u, v - 0.15, w + 0.47, 0.16, d + 0.23, 0.48, stone)
      f.block(u, v + h * 0.76, w, 0.078, d + 0.11, 0.14, stone)
    }
    for (let a of both) {
      for (let i = 0; i < 6; i++) {
        const u = a * (9.16 + i * 7.53)
        for (let j = 0; j < 3; j++) light(u, 2.16 + j * 4.13, 5.86, 2.97, 0.79, 3)
        f.window('casement', u, 0.13, 3.81, 1.18, 0.92)
        f.block(u, 0.23, 0.2, 1.2, 1.01, 0.17, stone)
        const x = u - a * 3.71
        f.block(x, 0.94, 0.96, 14.22, 1.42, 1.12, red, brick)
        f.block(x, 15.06, 1.12, 0.21, 1.56, 1.42, stone)
        f.block(x, 13.49, 0.35, 1.37, 1.51, 0.18, stone)
      }
      const u = a * 4.09
      f.block(u, 1.06, 1.77, 15.88, 2.09, 2.28, red, brick)
      f.block(u, 16.82, 2.03, 0.21, 2.23, 2.56, stone)
      f.block(u, 15.46, 0.51, 1.03, 2.19, 0.18, trim)
      f.block(u, 1.04, 1.63, 4.85, 2.97, 2.39, stone, wall)
      f.block(u, 1.11, 1.79, 0.87, 3.12, 2.58, sill, wall)
      for (let j = 0; j < 5; j++)
        f.block(u, 5.85 + j * 0.21, 1.31 - j * 0.24, 0.23, 2.96 - j * 0.12, 1.34 - j * 0.22, stone)
      f.block(u, 14.91, 6.94, 0.89, -6.66, 8.61, bronze, panels)
    }
    f.block(0, 0.34, 7.96, 16.68, 1.42, 5.88, red, brick)
    for (let v of [6.29, 10.72]) light(0, v, 5.83, 3.82, 1.63, 4)
    f.block(0, 14.86, 6.64, 0.27, 2.13, 0.92, stone)
    f.block(0, 15.14, 6.42, 1.73, 1.89, 0.63, dark)
    sign(f, 'KINGSTON COLLEGIATE', 15.99, 6.19, 1.92, 0, true)
    sign(f, 'VOCATIONAL INSTITUTE', 15.21, 6.19, 1.92, 0, true)
    for (let j = 0; j < 3; j++) f.block(0, 16.88 + j * 0.24, 7.09 - j * 1.72, 0.26, 1.92, 4.94, red, brick)
    f.block(0, 17.52, 3.97, 0.21, 2.01, 5.11, stone)
    f.block(0, 0.02, 9.87, 1.14, 3.41, 3.57, sill, wall)
    stairs(f, 0, 1.14, 7.87, 3.41, iron)
    f.block(0, 1.14, 6.53, 4.54, 1.68, 0.51, mahogany)
    f.block(0, 5.63, 9.88, 0.39, 3.22, 2.89, stone, wall)
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 1.15
      f.block(u, 1.15, 1.12, 2.94, 1.82, 0.21, oak)
      f.window('glass', u, 1.56, 0.91, 2.29, 1.87)
      for (let a of [-1, 0, 1]) f.block(u, 2.69 + a * 0.55, 1, 0.044, 1.93, 0.09, oak)
      f.block(u, 1.54, 0.04, 2.33, 1.93, 0.08, oak)
      f.window('narrow', u, 4.16, 0.99, i === 0 || i === 3 ? 0.8 : 1.04, 1.79)
    }
    for (let j = 0; j < 24; j++) {
      const p = (j, h, d) => f.pt((j - 12) * 0.25, 4.46 + Math.sin((j * N) / 24) * 0.91 + h, d)
      solid.quad(
        p(j, 0, 2.96),
        p(j + 1, 0, 2.96),
        p(j + 1, 0.31, 2.96),
        p(j, 0.31, 2.96),
        j % 2 ? stone : cream,
      )
      solid.quad(p(j, 0, 2.96), p(j + 1, 0, 2.96), p(j + 1, 0, 1.71), p(j, 0, 1.71), sill)
      solid.quad(
        p(j, 0.31, 2.92),
        p(j + 1, 0.31, 2.92),
        f.pt((j - 11) * 0.25, 5.75, 2.92),
        f.pt((j - 12) * 0.25, 5.75, 2.92),
        stone,
      )
    }
    for (let a of both) {
      f.block(a * 2.94, 1.17, 0.52, 3.49, 2.92, 1.23, stone)
      const u = a * 4.57
      solid.rod(...f.pt(u, 1.17, 3.41), 0.087, 3.04, iron)
      solid.rod(...f.pt(u, 4.19, 3.41), 0.19, 0.58, chalk, 0.26)
      solid.rod(...f.pt(u, 4.74, 3.41), 0.31, 0.19, iron, 0.049)
    }
    // Raised roof edges and vent monitors on the classroom and rear wings.
    for (const [u, d, w, len] of [
      [1, -9, 101, 17],
      [-31, -53, 30, 20],
      [2, -36, 14, 44],
    ]) {
      for (const a of both) {
        f.block(u, 14.83, w, 0.37, d + (a * len) / 2, 0.19, sill)
        f.block(u + (a * w) / 2, 14.83, 0.19, 0.37, d + len / 2, len, sill)
      }
      for (const a of both) {
        const x = u + a * w * 0.27
        f.block(x, 14.87, 5.91, 1.15, d, 4.15, alloy, panels)
        f.block(x, 15.96, 6.27, 0.17, d + 0.19, 4.53, bronze)
        f.window('vent', x, 15.04, 5.38, 0.79, d + 0.06)
      }
    }
    footprint(f, 0, 101.18, 1.44)
    footprint(f, 0, 9.87, 3.43)
    flush()
  }
}
