import { ground } from './map.js'
import { bronze, cream, dark, grey, sill, trim, tile } from './facade.js'

// Side and rear elevations use the same courses and storey heights as the street fronts.
const hall = (height, levels, color, pattern, pitch, width, finish = 'wall') => ({
  height,
  levels,
  color,
  pattern,
  pitch,
  width,
  finish,
})
const stock = {
  'Abramsky Hall': hall(13.1, 3, 0xd3bea7, 'blinds', 3.57, 1.55),
  'Agnes Queen’s Art Gallery': hall(8.62, 2, 0xd4c9b4, 'jade', 4.1, 2.5),
  'Botterell Hall': hall(35.8, 9, 0xaaa79d, 'band', 2.5, 1, 'panels'),
  'Cancer Research Institute': hall(16.4, 4, 0xe6ded1, 'strip', 3.24, 1),
  'Carruthers Hall': hall(11.45, 3, 0xe5e0d5, 'sash', 3.19, 1.47),
  'Cataraqui Building': hall(8.52, 2, 0xc4bcaa, 'slot', 3.4, 1),
  'Clark Hall': hall(9.48, 2, 0xe2ceb1, 'blinds', 3.95, 1.89),
  'Craine Building': hall(15.1, 4, 0xd0bc9c, 'sash', 3.82, 1.62),
  'Dupuis Hall': hall(14.48, 3, 0xc5b8a4, 'grooves', 4.88, 1.47, 'panels'),
  'Etherington Hall': hall(13.9, 3, 0xd4cbb8, 'dorm', 4.24, 1.85),
  'Harrison-LeCaine Hall': hall(8.81, 2, 0x938d82, 'slot', 3.87, 1, 'solid'),
  'Humphrey Hall': hall(15.7, 4, 0xcbb69e, 'screen', 3.19, 1, 'panels'),
  'Jackson Hall': hall(13.5, 3, 0xdfdbce, 'round', 3.88, 1.67),
  'Kathleen Ryan Hall': hall(13.5, 3, 0xd6cbb7, 'casement', 3.9, 2.37),
  'Kinesiology Building': hall(20.72, 5, 0xe1d9c5, 'strip', 3.51, 1),
  'LaSalle Building': hall(9.19, 2, 0xcfc6ab, 'slot', 3.5, 1),
  'Louise D. Acton Building': hall(11.83, 3, 0xae765b, 'pier', 3.43, 1.72, 'brick'),
  'MacGillivray-Brown Hall': hall(9.67, 2, 0xc37b59, 'tall', 4.07, 2.18, 'brick'),
  'McLaughlin Hall': hall(13.4, 3, 0xdbc8a8, 'sash', 3.45, 1.52),
  'Nicol Hall': hall(14.53, 3, 0xdacdb5, 'casement', 3.67, 2.11),
  'Old Medical Building': hall(11.9, 3, 0xe2ded5, 'sash', 3.91, 1.63),
  "Queen's School of Medicine": hall(17.25, 4, 0xe4e1d6, 'blade', 5.57, 1.38),
  'Richardson Laboratory': hall(16.82, 4, 0xd5cebb, 'casement', 4.09, 2.36),
  'Robert Sutherland Hall': hall(17.56, 4, 0xe6d9c5, 'band', 3.9, 1, 'panels'),
  'The Law Building': hall(13.9, 3, 0xbdae96, 'law', 3.36, 1.85, 'panels'),
  'Watson Hall': hall(18.95, 5, 0xbcb5ac, 'grid', 3.52, 2.3, 'solid'),
}
const jemmett = hall(14.74, 3, 0xdcd4c1, 'jemmett', 3.44, 1.86)
const pollock = hall(17.28, 5, 0xe0dbd3, 'dorm', 3.08, 1.2)
export function academicSpec(n, height) {
  return n === 'Fleming Hall' ? (height === 9 ? pollock : jemmett) : stock[n]
}
const pearl = 0xece9df,
  alloy = 0xadb9bb,
  slate = 0x41474f,
  oxide = 0x76543e,
  both = [-1, 1]
export function academicWall(
  { height: h, levels: n, color: k, pattern: t, pitch, width, finish },
  f,
  kit,
  w,
  bottom,
) {
  const { solid, wall } = kit,
    { block, plane, window } = f
  plane(kit[finish], 0, bottom, w, h - bottom, 0, k)
  if (w < 0.7) return
  const count = Math.max(1, Math.round(w / pitch)),
    bay = w / count,
    rise = h / n
  const continuous = ['slot', 'band', 'strip', 'screen'].includes(t)
  block(0, h - 0.17, w, 0.22, 0.21, 0.28, continuous || finish !== 'wall' ? bronze : trim)
  if (w < 1.57) return
  if (continuous) {
    if (t === 'screen') {
      plane(wall, 0, bottom, w, 3.12 - bottom, 0.034, 0xab9b86)
      block(0, h - 0.65, w, 0.45, 0.47, 0.5, sill)
    }
    for (let j = 0; j < n; j++) {
      const v = j * rise + (t === 'slot' ? 2.09 : 1.06),
        wh = t === 'slot' ? 1.1 : t === 'screen' ? 1.33 : t === 'strip' ? 1.69 : 2.13
      if (t === 'screen' && (j === 0 || j === 3)) continue
      const inset = t === 'strip' ? 0.54 : 0
      if (t !== 'screen') plane(solid, 0, v - 0.07, w - inset * 2, wh + 0.15, 0.04, dark)
      for (let i = 0; i < count; i++) {
        const step = (w - inset * 2) / count,
          u = (i + 0.5 - count / 2) * step
        window(
          t === 'screen' ? 'blinds' : t === 'slot' ? 'black' : t === 'strip' ? 'ribbon' : 'concreteBand',
          u,
          v,
          t === 'screen' ? 0.92 : step - 0.05,
          wh,
          0.093,
        )
      }
      if (t === 'screen') continue
      block(0, v - 0.13, w - inset * 2, 0.113, 0.24, 0.27, t === 'band' ? bronze : grey)
      if (t === 'band') block(0, v + wh, w, 0.28, 0.45, 0.49, 0x655f59)
    }
    return
  }
  const modern = ['grid', 'law', 'blade', 'grooves', 'pier'].includes(t)
  if (!modern) {
    plane(wall, 0, bottom, w, 1 - bottom, 0.019, 0xb3a793)
    for (let v of [0.92, h - 0.63]) block(0, v, w, 0.17, 0.26, 0.32, trim)
    if (t === 'jemmett' || t === 'casement' || t === 'round') block(0, rise - 0.28, w, 0.28, 0.31, 0.34, trim)
  }
  for (let i = 0; i < count; i++) {
    const u = bay * (i + 0.5 - count / 2),
      span = Math.min(width, bay * 0.68)
    if (t === 'blade') {
      plane(solid, u, 0.25, span + 0.17, h - 0.5, 0.041, dark)
      block(u + (bay - span) / 2, 0.1, 0.25, h - 0.15, 0.49, 0.55, grey)
    }
    if (t === 'grooves')
      for (let a = 0; a < 12; a++)
        plane(solid, u + (bay * (a - 5.5)) / 12, 3.65, 0.046, h - 3.91, 0.032, 0x897969)
    if (t === 'pier' || t === 'grid' || t === 'law') {
      block(
        u - bay / 2 + 0.12,
        -0.31,
        t === 'pier' ? 0.51 : 0.26,
        h + 0.26,
        0.52,
        0.57,
        t === 'pier' ? k : 0xd2c9b9,
        kit[finish],
      )
      if (t === 'grid') block(u - 0.23, 0, 0.115, h, 0.28, 0.31, grey)
    }
    for (let j = 0; j < n; j++) {
      const v = rise * j + (modern ? 0.79 : 1.12)
      const wh = rise * (t === 'blade' ? 0.82 : t === 'grid' ? 0.68 : t === 'tall' ? 0.72 : 0.55)
      const kind =
        t === 'jemmett'
          ? j === 2
            ? 'round'
            : 'casement'
          : modern
            ? t === 'blade'
              ? 'sky2'
              : t === 'grooves'
                ? 'dorm'
                : 'black'
            : t === 'round' && j !== 1
              ? 'sash'
              : t
      if (kind !== 'round' && kind !== 'tall')
        plane(solid, u, v - 0.05, span + 0.17, wh + 0.17, 0.066, 0x695f56)
      window(kind, u, v, span, wh, 0.101)
      if (t !== 'blade') block(u, v - 0.12, span + 0.29, 0.13, 0.235, 0.25, modern ? sill : trim)
      if (!modern && kind !== 'round' && kind !== 'tall')
        plane(solid, u, v + wh, span + 0.26, 0.147, 0.13, trim)
    }
  }
  if (t === 'grid' || t === 'law')
    for (let j = 1; j < n; j++)
      block(0, j * rise - 0.18, w, 0.41, 0.33, 0.36, t === 'grid' ? 0xe1dbcf : bronze)
}

export function academicFronts(kit, { south, sign, doorway, railings, footprint }) {
  const { solid, wall, brick, panels, flags, flush } = kit
  const N = Math.PI,
    W = N / 2,
    E = -W
  function sash(f, u, v, w, h, d, kind = 'sash') {
    f.window(kind, u, v, w, h, d + 0.081)
    f.block(u, v - 0.15, w + 0.34, 0.16, d + 0.26, 0.32, trim)
    if (!['round', 'tall', 'gothic'].includes(kind)) f.block(u, v + h, w + 0.19, 0.13, d + 0.15, 0.22, cream)
  }
  function cornice(f, u, v, w, d) {
    f.block(u, v, w, 0.27, d, 0.52, sill)
    f.block(u, v + 0.24, w + 0.38, 0.19, d + 0.17, 0.71, cream)
    for (let i = 0; i < Math.floor(w / 0.69); i++)
      f.block(u + 0.69 * (i + 0.5 - Math.floor(w / 0.69) / 2), v - 0.17, 0.22, 0.2, d - 0.05, 0.31, trim)
  }
  function arch(f, u, v, r, d, kind = 'wood') {
    f.window(kind, u, v, 2 * r, 2.13 + r, d + 0.07)
    for (let a of both) f.block(u + a * (r + 0.13), v, 0.28, 2.16, d + 0.34, 0.46, trim)
    f.arcade(u, v + 2.13, r, d + 0.34, 0.29, trim)
    f.block(u, v + 2.05 + r, 0.34, 0.51, d + 0.41, 0.53, cream)
  }
  function lamps(f, u, v, d) {
    for (let a of both) {
      f.block(a * u, v, 0.28, 0.56, d, 0.37, dark)
      f.block(a * u, v + 0.06, 0.21, 0.38, d + 0.067, 0.23, 0xffe7b5)
      f.block(a * u, v + 0.51, 0.41, 0.11, d + 0.15, 0.49, bronze)
    }
  }
  function landing(f, u, v, w, d, count = 6) {
    const [x, y, z] = f.pt(u, 0, d)
    const start = ground(x, z) - y - 0.14
    f.block(u, start - 0.48, w, v - start + 0.48, d, 1.56, 0xb4afa7)
    railings(f, u, start, w, v - start, d, count)
  }
  function portico(f, name, v, w, d) {
    f.block(0, -1, w, 5.56 + v, d, 1.59, 0xdacbb4, wall)
    arch(f, 0, v, 1.19, d)
    for (let a of both) {
      const u = a * (w / 2 - 0.38)
      f.block(u, v, 0.49, 3.93, d + 0.44, 0.56, cream)
      for (let h of [v, v + 3.49]) f.block(u, h, 0.76, 0.36, d + 0.55, 0.76, sill)
    }
    cornice(f, 0, v + 3.82, w + 0.34, d + 0.67)
    sign(f, name, v + 3.54, w - 0.86, d + 0.71)
    lamps(f, w / 2 - 0.39, v + 1.87, d + 0.84)
    landing(f, 0, v, w, d + 0.77)
    footprint(f, 0, w, d + 0.11)
  }
  // Recessed service penthouses and intake vents on the flat roofs.
  function plantRoom(f, u, v, d, w, length, h) {
    f.block(u, v - 0.06, w, h, d, length, 0x94938e, panels)
    f.block(u, v + h - 0.09, w + 0.41, 0.23, d + 0.23, length + 0.46, slate)
    const n = Math.max(1, Math.round(w / 4.3))
    for (let i = 0; i < n; i++)
      f.window('vent', u + w * ((i + 0.5) / n - 0.5), v + 0.29, w / n - 0.59, h - 0.69, d + 0.05)
    for (let j of both) f.block(u + j * w * 0.37, v + h, 0.66, 0.58, d - length * 0.33, 0.72, alloy)
  }
  // Stuart Street and the medical quadrangle.
  {
    const f = south(284.27, 48.73, W - 0.049, -4.72)
    f.block(0, -1, 8.46, 14.16, 0.82, 4, 0xd2bea6, wall)
    for (let j of [5.21, 9.16]) for (let i of [-1, 0, 1]) sash(f, i * 2.67, j, 1.5, 2.27, 0.83, 'blinds')
    for (let u of [-6.22, -3.12, 3.12, 6.22]) f.block(u, 4.15, 2.77, 0.28, 0.96, 1.74, sill)
    f.gable(0, 12.89, 9.51, 1.92, 1.29, 3.67, cream, wall, bronze)
    cornice(f, 0, 12.56, 9.2, 1.34)
    f.gable(0, 7.66, 2.38, 0.62, 1.22, 0.91, trim)
    f.plane(flags, 0, 13.13, 0.68, 0.87, 1.48, 0xffffff)
    portico(f, 'ABRAMSKY HALL', 0.79, 4.77, 1.07)
    flush()
  }
  {
    const f = south(92.47, 183.11, N - 0.206, -9.59)
    f.block(0, -1, 6.45, 14.95, 1.05, 2.97, 0xd1c6b3, wall)
    f.curtain(0, 1.72, 5.39, 11.65, 1.14, 3, 3, alloy)
    for (let v of [5.36, 9.44]) f.block(0, v, 5.52, 0.78, 1.41, 0.57, bronze)
    doorway(f, 0, 1.55, 4.15, 3.21, 1.61, 3)
    f.block(0, 4.92, 7.14, 0.39, 3.66, 3.58, alloy)
    sign(f, 'ETHERINGTON HALL', 4.79, 5.04, 3.73, 0, true)
    landing(f, 0, 1.68, 5.4, 2.56, 3)
    footprint(f, 0, 6.52, 1.42)
    flush()
  }
  {
    const f = south(123.04, 180.74, N - 0.208, -8.47)
    // Rusticated lower storeys and groups of three lights above a weighty belt course.
    f.block(0, -1, 29.8, 17.92, 1.02, 3.66, 0xc9bfa7, wall)
    for (let j = 0; j < 4; j++) {
      if (j < 2)
        for (let l = 0; l < 11; l++) f.block(0, j * 4.07 + l * 0.37, 29.82, 0.045, 1.11, 0.15, 0xa99f92)
      for (let i = -3; i <= 3; i++) {
        if (i === 0 && j === 0) continue
        for (let m = -1; m <= 1; m++) sash(f, i * 4.13 + m * 0.84, j * 4.04 + 1.19, 0.76, 2.21, 1.13)
      }
    }
    for (let v of [8.11, 16.48]) cornice(f, 0, v, 30.1, 1.53)
    portico(f, 'RICHARDSON LAB', 0.86, 4.94, 1.68)
    flush()
  }
  {
    const f = south(157.66, -30.62, W - 0.011, -1.69)
    f.block(0, -1, 6.42, 13.03, 0.75, 5.15, 0xdad7cf, wall)
    for (let u of [-1.42, 1.42]) for (let v of [5.25, 8.95]) sash(f, u, v, 1.42, 2.23, 0.84, 'dorm')
    portico(f, 'OLD MEDICAL', 0.72, 4.87, 1.38)
    f.window('fan', 0, 0.77, 2.23, 3.25, 1.48)
    for (let a of both) f.block(a * 0.54, 0.77, 0.98, 2.31, 1.55, 0.06, 0xb5c7cf)
    for (let a of both) f.window('pine', a * 0.54, 1.55, 0.64, 1.29, 1.59)
    cornice(f, 0, 11.61, 6.99, 1.05)
    flush()
  }
  // The historic science buildings around the field.
  {
    const f = south(64.11, -38.99, 0.007, -0.78)
    f.block(0, -1, 21.57, 17.29, 0.77, 17.88, 0xded6c6, wall)
    f.block(0, 16.28, 21.79, 0.18, 0.89, 18.1, tile)
    for (let u of [-10.73, 10.73]) f.block(u, 16.41, 0.28, 0.21, 0.98, 18.25, trim)
    for (let d of [0.98, -17.03]) f.block(0, 16.41, 21.72, 0.21, d, 0.24, trim)
    for (let i = -3; i <= 3; i++) {
      const u = i * 2.93
      for (let j = 0; j < 3; j++) {
        if (!j && !i) continue
        sash(f, u, 1.34 + j * 4.64, 1.86, j === 2 ? 3.64 : 2.61, 0.83, j === 2 ? 'round' : 'casement')
        if (j === 2) f.arcade(u, 13.33, 0.94, 1.11, 0.17, trim)
      }
    }
    for (let v of [4.65, 9.36, 15.88]) cornice(f, 0, v, 21.79, 1.23)
    portico(f, 'FLEMING HALL', 0.74, 5.1, 1.26)
    const g = south(62.44, -67.83, 0, -0.17)
    plantRoom(g, 0, 17.28, -5, 8.51, 9.14, 1.81)
    g.block(0, -1, 5.15, 18.52, 0.79, 4.47, 0xe3ded4, wall)
    for (let j = 1; j < 5; j++) sash(g, 0, j * 3.44 + 0.36, 2.12, 2.33, 0.85, 'dorm')
    doorway(g, 0, 0.02, 3.37, 2.72, 1.04)
    g.block(0, 2.87, 5.86, 0.35, 2.57, 2.84, bronze)
    sign(g, 'STEWART-POLLOCK', 2.74, 4.69, 2.63, 0, true)
    for (let u of [-2.39, 2.39]) g.block(u, -0.6, 0.37, 18.28, 1.31, 1.33, grey)
    flush()
  }
  {
    const f = south(114.1, -23.41, -0.067, -1.15)
    f.block(0, -1, 10.46, 12.51, 0.67, 8.45, 0xdddcd3, wall)
    f.gable(0, 11.38, 10.73, 4.61, 0.82, 15.93, grey)
    for (let i = -1; i <= 1; i++) {
      sash(f, i * 1.21, 12.16, 1.02, 1.76, 0.94)
      sash(f, i * 2.43, 6.41, 1.32, 3.71, 0.78, 'round')
    }
    for (let a of both) {
      sash(f, a * 3.39, 2.18, 1.2, 2.19, 0.83, 'tall')
      const d = a < 0 ? -2.24 : -1.33
      f.gable(a * 7.45, 11.37, 5.97, 3.81, d, 11, grey)
      sash(f, a * 7.45, 11.68, 1.45, 1.83, d + 0.04)
    }
    arch(f, 0, 1.34, 1.27, 0.89, 'fan')
    lamps(f, 1.93, 3.14, 1.2)
    sign(f, 'CARRUTHERS', 5.31, 3.79, 1.21)
    landing(f, 0, 1.36, 4.66, 1.63, 8)
    footprint(f, 0, 10.44, 0.69)
    flush()
  }
  {
    const f = south(109.39, -65.43, -0.042, -0.61)
    f.block(0, -1, 5.23, 10.53, 1.81, 5.69, 0xd9c4a6, wall)
    sash(f, 0, 5.77, 2.74, 2.64, 1.86, 'blinds')
    f.block(0, -0.41, 3.53, 4.1, 2.13, 0.47, cream)
    f.window('wood', 0, 0.04, 2.97, 3.69, 2.21)
    for (let u of [-1.73, 1.73]) f.block(u, 0, 0.25, 3.73, 2.38, 0.39, sill)
    f.block(0, 3.63, 4.38, 0.33, 2.66, 0.79, trim)
    sign(f, 'CLARK HALL', 3.6, 3.59, 2.71)

    f.block(0, 9.38, 5.56, 0.24, 2.01, 5.96, grey)
    f.block(-2.83, 9.47, 24.91, 0.19, 0.07, 21.36, tile)
    footprint(f, 0, 5.25, 2.18)
    flush()
  }
  {
    const f = south(151.34, -62.02, W - 0.019, -1.17)
    f.block(0, -1, 18.46, 14.59, 0.58, 3.07, 0xd7d4cb, wall)
    for (let a of both) {
      const u = a * 5.77
      f.arcade(u, 5.49, 2.99, 0.91, 0.23, grey)
      for (let side of both) {
        f.block(u + side * 3.09, -0.51, 0.28, 6.06, 0.92, 0.42, grey)
        sash(f, u + side * 1.23, 2.48, 1.56, 2.83, 0.69, 'round')
        sash(f, u + side * 1.23, 10.11, 1.77, 2.22, 0.69, 'dorm')
      }
    }
    f.block(0, 0, 5.59, 9.25, 0.99, 0.71, 0xe6dac4, wall)
    arch(f, 0, 1.38, 1.76, 1.08)
    lamps(f, 2.46, 3.24, 1.35)
    sash(f, 0, 6.69, 2.51, 1.83, 1.07, 'dorm')
    sash(f, 0, 10.11, 2.55, 2.22, 0.83, 'dorm')
    sign(f, 'JACKSON HALL', 5.62, 4.06, 0.99, 5.64)
    f.block(0, 9.01, 18.65, 0.27, 1.28, 0.79, sill)
    landing(f, 0, 1.38, 5.62, 1.77, 8)
    footprint(f, 0, 18.4, 0.64)
    flush()
  }
  {
    const f = south(214.79, -54.8, -0.033, -1.56)
    f.block(0, -1, 28.06, 14.57, 1.06, 3.32, 0xd6ccb9, wall)
    for (let i = -3; i <= 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (!i && !j) continue
        const u = i * 3.98
        if (i || j !== 1) for (let a of both) sash(f, u + a * 0.63, j * 4.25 + 1.17, 1.14, 2.64, 1.14)
        else sash(f, u, 5.07, 3.19, 3.32, 1.19, 'fan')
      }
    }
    for (let l = 0; l < 10; l++) f.block(0, l * 0.46, 28.19, 0.08, 1.16, 0.14, 0x948677)
    for (let u of [-13.69, -5.63, 5.63, 13.69]) f.block(u, 4.36, 0.53, 9.04, 1.47, 0.61, cream)
    cornice(f, 0, 13.26, 28.3, 1.65)
    f.gable(0, 13.65, 12.74, 3.26, 1.81, 6.36, trim, wall, tile)
    f.gable(0, 13.89, 9.82, 2.27, 1.91, 0.42, sill, wall, trim)
    f.window('fan', 0, 14.13, 2.08, 1.34, 2.02)
    for (let a of both) {
      const u = a * 9.51
      f.block(u, 13.51, 2.91, 1.61, 0.7, 3.42, cream)
      f.gable(u, 15.08, 3.32, 1.14, 0.82, 3.68, trim)
      sash(f, u, 13.7, 1.76, 1.21, 0.81)
    }
    portico(f, 'KATHLEEN RYAN HALL', 0.42, 5.81, 1.73)
    flush()
  }
  {
    const f = south(107.42, -123.73, -0.006, -0.04)
    f.gable(0, 14.45, 19.14, 6.37, 0.39, 28.99, 0xded1bc, wall, 0x534c42)
    f.block(0, -1, 9.35, 15.52, 1.53, 6.5, 0xdacdb7, wall)
    f.gable(0, 14.48, 9.65, 5.08, 1.73, 6.93, 0xe0d6c0)
    for (let j = 0; j < 3; j++)
      for (let i = -1; i <= 1; i++)
        sash(f, i * 1.77, 5.76 + j * 4.12, 1.59, 2.58, j === 2 ? 1.88 : 1.61, 'casement')
    for (let a of both) {
      f.block(a * 9.34, 12.74, 0.68, 2.86, 0.72, 1.18, trim)
      const u = a * 6.58
      f.block(u, 14.45, 2.45, 1.76, 0.61, 4.41, 0xe3decc, wall)
      f.gable(u, 16.16, 2.83, 1.61, 0.91, 4.74, cream)
      sash(f, u, 14.49, 1.56, 1.7, 0.68, 'round')
    }
    cornice(f, 0, 4.98, 9.53, 1.91)
    portico(f, 'NICOL HALL', 1.29, 5.42, 2.05)
    footprint(f, 0, 9.44, 1.54)
    flush()
  }
  {
    const f = south(-17.06, 228.06, N - 0.009, -8.37)
    f.gable(0, 13.33, 36.37, 5.25, 0.49, 16.33, 0xdbc9ae)
    const t = south(-27.61, 224.11, N - 0.014, -8.37)
    t.block(0, -1, 6.08, 18.38, 0.73, 8.56, 0xd4bfa3, wall)
    for (let j = 0; j < 3; j++) sash(t, 0, 6.51 + j * 3.64, 1.66, 2.21, 0.86)
    t.gable(0, 17.27, 6.36, 2.38, 0.94, 8.91, 0xdac5a6)
    cornice(t, 0, 5.6, 6.23, 1.32)
    portico(t, 'McLAUGHLIN HALL', 2.02, 5.62, 1.19)
    for (let u of [-13.6, -8.92, -4.24, 0.44]) {
      f.block(u, 13.36, 2.87, 1.63, 0.71, 3.5, trim)
      f.gable(u, 14.94, 3.36, 1.23, 0.9, 3.87, cream)
      sash(f, u, 13.49, 1.69, 1.23, 0.79)
    }
    flush()
  }
  {
    const f = south(253.93, -41.97, E - 0.022, -2.19)
    f.block(0, -1, 29.3, 16.16, 0.7, 3.45, 0xd5bf9f, wall)
    for (let i = -4; i <= 4; i++) {
      const u = i * 3.24
      for (let j = 0; j < 4; j++) {
        if (!i && !j) continue
        sash(f, u, 0.86 + j * 3.64, 1.56, j === 3 ? 1.98 : 2.41, 0.78, 'dorm')
        if (j === 2) f.block(u, 10.84, 1.93, 0.28, 1.08, 0.34, trim)
      }
    }
    cornice(f, 0, 11.43, 29.73, 1.25)
    portico(f, 'CRAINE BUILDING', 0.16, 4.33, 1.33)
    flush()
  }
  // Agnes Reimagined. Sweep three independent outlines so the upper
  // galleries have their own setbacks and the sun screen turns the corners.
  {
    const y = -2.26
    function gallery(cx, cz, rx, rz, base, h, screen) {
      const sides = 56
      const point = (i) => {
        const a = (2 * N * i) / sides,
          r = 1 + 0.056 * Math.sin(3 * a + 0.8)
        return [cx + rx * Math.cos(a) * r, cz + rz * Math.sin(a) * r]
      }
      for (let j = 0; j < sides; j++) {
        const [x, z] = point(j),
          [X, Z] = point(j + 1)
        const w = Math.hypot(X - x, Z - z)
        const f = south((x + X) / 2, (z + Z) / 2, Math.atan2(z - Z, x - X), y)
        f.window(
          j % 6 === 1 ? 'sky2' : screen ? 'sky' : 'glass',
          0,
          base,
          w + 0.03,
          h,
          0.01,
          screen ? 0xf7ebce : 0xfcffff,
        )
        f.block(-w / 2, base, 0.09, h, 0.135, 0.18, oxide)
        if (screen) {
          const blades = Math.max(1, Math.round(w / 0.67))
          for (let i = 0; i < blades; i++)
            f.block(
              ((i + 0.5 - blades / 2) * w) / blades,
              base,
              0.084,
              h,
              0.32,
              0.36,
              j % 4 === 0 ? 0xba895b : 0xe4b886,
            )
        }
        for (let v of [base, base + h - 0.21])
          f.block(0, v, w + 0.13, 0.22, screen ? 0.42 : 0.24, 0.84, screen ? 0xba936c : alloy)
        solid.face([[cx, y + base + h, cz], f.pt(-w / 2, base + h), f.pt(w / 2, base + h)], 0x6a7171)
        if (base > 0) solid.face([[cx, y + base, cz], f.pt(w / 2, base), f.pt(-w / 2, base)], 0x9f754f)
        else footprint(f, 0, w, 0.07, -2)
      }
    }
    gallery(-84, 83, 18.47, 15.56, -1.58, 7.95, false)
    gallery(-84, 83, 19.77, 16.77, 6.36, 5.18, true)
    gallery(-88.5, 83, 13.11, 11.46, 11.53, 5.15, true)
    for (let j = -2; j <= 2; j++) {
      const u = -88.36 + j * 3.81
      solid.cube(u, y + 16.75, 83, 2.61, 0.2, 6.12, alloy)
      solid.cube(u, y + 16.87, 83, 2.32, 0.06, 5.89, 0x779099)
    }
    const link = south(-69.28, 70.03, E - 0.051, y)
    link.block(0, -1, 10.26, 10.59, 0.36, 15.88, bronze)
    link.curtain(0, -0.49, 10.21, 9.91, 0.46, 5, 2, alloy)
    doorway(link, 0, 0.05, 4.17, 3.45, 0.81, 3)
    link.block(0, 3.69, 8.82, 0.22, 3.49, 3.97, oxide)
    sign(link, 'A G N E S', 3.51, 4.53, 3.55, 0, true)
    footprint(link, 0, 10.24, 0.74, -6.6)
    const f = south(-61.45, 58.82, E - 0.052, y)
    f.block(0, -1, 18.4, 10.79, 1.32, 18.83, 0xb25b3e, brick)
    f.block(0, 9.67, 19.25, 0.39, 1.77, 19.83, cream)
    kit.roof(-69.61, y + 10.04, 58.79, 19.71, 19.43, 3.28, slate, 0.23)
    for (let a of both) {
      f.block(a * 7.88, 9.66, 1.36, 4.65, -2.26, 1.47, 0xb45b38, brick)
      f.block(a * 7.88, 14.27, 1.59, 0.24, -2.15, 1.76, cream)
      for (let u of [3.81, 7.13])
        for (let v of [1.66, 5.95]) {
          sash(f, a * u, v, 1.35, 2.61, 1.42)
          for (let b of both) f.block(a * u + b * 0.96, v, 0.46, 2.62, 1.57, 0.16, 0x2f4145)
        }
    }
    f.gable(0, 10.05, 6.71, 2.08, 2.47, 5.7, cream, wall, slate)
    sash(f, 0, 5.95, 1.52, 2.64, 1.52)
    f.window('wood', 0, 1.17, 2.29, 3.41, 1.61)
    for (let a of both) solid.rod(...f.pt(a * 1.71, 1.09, 2.83), 0.21, 3.79, cream, 0.17)
    f.block(0, 4.77, 4.56, 0.44, 3.49, 2.52, cream)
    landing(f, 0, 1.18, 4.28, 3.39, 7)
    footprint(f, 0, 18.47, 1.37)
    flush()
  }
  // Medical and research buildings. The hospital axis is rotated from the campus grid.
  {
    const f = south(279.61, 153.59, N - 0.205, -7.6)
    f.block(0, 35.71, 30.69, 3.19, -5.3, 24.66, 0x9f9e96, panels)
    f.block(0, 38.89, 31.03, 0.27, -5.12, 25.04, tile)
    for (let u of [-11, -5.5, 0, 5.5, 11]) f.window('vent', u, 36.18, 4.77, 2.17, -5.15)
    f.block(-17.55, -1, 6.72, 38.57, 1.28, 5.39, 0xb9b5a8, panels)
    f.block(-15.16, 0.08, 1.11, 36.75, 1.44, 0.63, dark)
    for (let j = 0; j < 9; j++) f.window('jade', -15.16, j * 3.98 + 0.22, 0.83, 3.11, 1.56)
    f.block(2.56, -1.49, 26.13, 5.31, 1.21, 2.58, bronze)
    f.curtain(2.56, -0.6, 25.73, 4.44, 1.28, 9, 1)
    doorway(f, 4.75, 0.58, 5.66, 3.09, 1.58, 4)
    for (let i of [-1, 0, 1, 2]) f.block(-0.19 + i * 8.31, -0.33, 0.73, 4.12, 3.12, 0.78, sill)
    f.block(2.98, 3.73, 28.33, 0.49, 4.12, 4.61, 0xaaa497)
    sign(f, 'BOTTERELL HALL', 3.59, 5.97, 4.19, 4.75, true)
    footprint(f, 2.56, 26.18, 1.35)
    const g = south(295.5, 207.09, -0.206, -7.6)
    g.block(0, -1.71, 10.33, 5.02, 1.06, 2.31, 0x948e83, panels)
    doorway(g, 0, -0.59, 5.16, 3.34, 1.23, 4)
    g.block(0, 2.92, 11.29, 0.48, 3.77, 4.23, bronze)
    sign(g, 'BOTTERELL HALL', 2.85, 5.52, 3.83, 0, true)
    flush()
  }
  {
    const f = south(319.41, 249.09, -0.215, -7.89)
    plantRoom(f, 0.3, 16.4, -8.6, 12.44, 14.72, 2.28)
    f.block(-4.21, -1, 13.23, 17.85, 2.49, 6.85, 0xece3d0, wall)
    f.block(6.87, -1, 9.61, 17.09, 1.33, 3.77, 0xb6c4c5, panels)
    f.curtain(6.79, -0.26, 9.59, 16.29, 1.44, 4, 4, alloy)
    for (let j = 0; j < 4; j++) {
      const v = j * 4.01
      f.window('ribbon', -3.42, v + 1.14, 8.86, 1.71, 2.61)
      f.block(-3.42, v + 2.84, 9.01, 0.21, 2.96, 0.56, bronze)
      f.block(6.87, v + 2.77, 9.62, 1.17, 1.79, 0.42, 0xc3cfd1, panels)
    }
    f.block(-4.12, 16.69, 13.54, 0.22, 2.67, 7.21, sill)
    doorway(f, 4.57, -0.28, 3.81, 3.11, 1.92)
    sign(f, 'SINCLAIR CANCER RESEARCH', 3.11, 6.86, 2.12, 6.06, true)
    footprint(f, -4.21, 13.24, 2.51)
    footprint(f, 6.87, 9.68, 1.68)
    flush()
  }
  {
    const f = south(287.67, 92.75, W - 0.041, -5.85)
    plantRoom(f, -2.13, 17.25, -7.41, 24.87, 9.67, 2.18)
    // Stone blades stand proud of the recessed strips of glass on Stuart Street.
    f.block(0, -1, 58.46, 18.33, 1.04, 2.19, 0xdad9d0, wall)
    f.curtain(0, 3.86, 58.47, 13.22, 1.07, 18, 3, dark)
    for (let j = 0; j < 6; j++) {
      const u = -25.26 + j * 8.36
      f.block(u, 3.82, 6.93, 13.46, 2.18, 1.36, 0xeceae2, wall)
      f.block(u, -0.89, 6.17, 4.69, 1.46, 1.27, 0xd9d4c6, wall)
      f.window('glass', u + 3.89, -0.78, 1.41, 4.64, 1.58)
      f.block(u + 3.39, 3.91, 0.11, 13.39, 2.32, 0.42, alloy)
    }
    f.block(0, 3.69, 58.97, 0.34, 2.57, 2.93, grey)
    f.block(0, 17.01, 59.16, 0.53, 2.34, 2.87, bronze)
    f.curtain(24.84, 3.91, 8.57, 13.22, 2.18, 4, 3, dark)
    f.curtain(24.84, -0.42, 8.63, 4.11, 1.24, 4, 1)
    doorway(f, 23.89, -0.42, 4.37, 3.37, 1.63, 3)
    f.block(28.99, -1.04, 0.47, 18.58, 2.43, 4.93, pearl)
    f.block(24.85, 3.55, 8.72, 0.52, 3.37, 4.71, bronze)
    sign(f, 'SCHOOL OF MEDICINE', 3.48, 5.48, 3.41, 24.95, true)
    footprint(f, 0, 58.48, 1.48)
    const atrium = south(313.21, 52.69, N - 0.041, -5.85)
    atrium.block(0, -1, 7.18, 19.24, 0.32, 9.95, bronze)
    atrium.curtain(0, -0.16, 7.16, 18.24, 0.43, 4, 5, bronze)
    doorway(atrium, 0, 0.64, 3.52, 3.34, 0.76)
    flush()
  }
  {
    const f = south(280.45, 244.37, W - 0.235, -8.9)
    f.block(0, -1.88, 9.71, 13.61, 1.81, 4.95, bronze)
    f.curtain(0, -0.78, 9.46, 11.99, 1.89, 4, 3, alloy)
    for (let v of [3.16, 7.33, 11.32]) f.block(0, v, 10.18, 0.56, 2.27, 0.8, grey)
    for (let a of both) {
      f.block(a * 4.87, -1, 0.86, 13.02, 2.49, 4.76, 0xad6f51, brick)
      f.block(a * 4.87, 11.92, 1.02, 0.21, 2.59, 4.93, grey)
    }
    doorway(f, 0, 0.41, 3.39, 2.81, 2.11)
    f.block(0, 3.13, 6.89, 0.29, 4.08, 3.25, bronze)
    sign(f, 'LOUISE D. ACTON', 3.02, 4.55, 4.17, 0, true)
    landing(f, 0, 0.41, 5.58, 3.17)
    footprint(f, 0, 9.92, 2.26)
    flush()
  }
  // Low concrete pavilions with high slit windows. Cataraqui has a
  // central glass notch, LaSalle a broad roof and diagonal entry court.
  for (const cat of [true, false]) {
    const f = cat ? south(344.64, 51.22, E - 0.043, -4.68) : south(-71.74, 238.71, N - 0.092, -8.42)
    const h = cat ? 8.52 : 9.19,
      w = cat ? 31.37 : 23.37
    const gap = cat ? 4.02 : 6.56
    f.block(0, -1, w, h + 0.97, 0.64, 3.46, bronze)
    f.curtain(0, 0.11, gap, h - 0.32, 0.74, cat ? 2 : 3, 2, bronze)
    for (let dir of both) {
      const u = (dir * (w + gap)) / 4,
        b = (w - gap) / 2,
        d = cat ? 1.38 : dir === 1 ? 2.48 : 1.41
      f.block(u, -1, b, h + 1, d, 4.17, cat ? 0xc9c0ae : 0xd6ccb3, wall)
      for (let v of [h * 0.44, h - 1.31]) {
        f.window('ribbon', u, v, b - 0.06, 1.03, d + 0.065, 0xabc5d1)
        f.block(u, v + 1.01, b, 0.23, d + 0.34, 0.44, bronze)
      }
      f.block(u, h - 0.18, b + 0.28, 0.23, d + 0.29, 3.97, sill)
      footprint(f, u, b, d)
    }
    doorway(f, 0, cat ? 0.24 : 0.86, gap - 0.61, 2.71, 1.09)
    f.block(0, cat ? 3.03 : 3.84, gap + 1.13, 0.31, 3.49, 3.62, bronze)
    sign(f, cat ? 'CATARAQUI' : 'LASALLE BUILDING', cat ? 2.94 : 3.68, cat ? 3.97 : 5.14, 3.55, 0, true)
    if (cat) for (let j = 0; j < 3; j++) f.block(-3.76 + j * 3.76, 8.49, 1.62, 1.12, -3.01, 2.41, alloy)
    flush()
  }
  {
    const f = south(-145.26, 94.27, 0.53, -3)
    f.block(0, -1.36, 15.29, 10.31, 1.46, 7.33, 0x837c71, panels)
    f.curtain(0, -0.86, 12.22, 8.49, 1.59, 5, 2, bronze)
    f.block(-8.51, -1.34, 3.4, 14.82, 3.71, 5.94, 0x9e9488, panels)
    f.block(-6.34, -1, 0.94, 14.43, 2.61, 4.21, 0x4c433f)
    f.block(-7.82, 13.41, 5.46, 0.29, 4, 6.26, bronze)
    f.block(-7.82, 13.56, 5.41, 0.12, 4, 6.26, grey)
    f.block(0, 3.85, 14.02, 1.25, 4.03, 4.28, 0x80593e, panels)
    doorway(f, 1.12, 0.51, 5.65, 3.18, 2.03, 4)
    sign(f, 'HARRISON-LECAINE HALL', 4.14, 6.49, 4.1, 1.12, true)
    landing(f, 1.12, 0.54, 10.97, 3.84, 8)
    footprint(f, 0, 15.42, 1.97)
    footprint(f, -8.51, 3.54, 3.72)
    const [x, , z] = f.pt(1, 0, 10.47),
      v = ground(x, z)
    for (let i = 0; i < 5; i++)
      solid.rod(
        x,
        v + 0.034 + i * 0.012,
        z,
        3.53 - i * 0.62,
        0.016,
        [bronze, trim, oxide, cream, bronze][i],
        3.53 - i * 0.62,
        36,
      )
    flush()
  }
  {
    const f = south(178.64, -276.05, W + 0.076, 1.88)
    plantRoom(f, -13.88, 14.48, -7.24, 19.57, 14.51, 2.68)
    f.block(6.37, -1.47, 14.32, 7.23, 1.71, 3.44, 0xc6b8a1, panels)
    f.block(6.37, 5.74, 14.53, 6.53, 2.45, 4.54, 0xaea28f, panels)
    for (let j = 0; j < 62; j++) f.block(-0.69 + j * 0.231, 5.72, 0.078, 6.58, 2.59, 0.18, 0xded5c1)
    for (let j = 0; j < 3; j++) f.window('black', 2.09 + j * 4.5, 6.48, 1.13, 5.81, 2.71)
    sign(f, 'DUPUIS HALL', 3.17, 6.17, 1.81, 6.11)
    f.block(-7.98, -1, 14.42, 5.91, 1.82, 4.31, 0x68645c)
    f.curtain(-7.98, 0.14, 14.33, 4.47, 1.91, 5, 1)
    doorway(f, -4.7, 0.89, 4.43, 3.14, 2.13, 3)
    f.block(-7.98, 4.69, 14.75, 9.81, 3.36, 6.99, 0xc7bba4, panels)
    for (let i = 0; i < 5; i++) {
      const u = -14.42 + i * 3.26
      f.block(u, -0.27, 0.43, 5.04, 3.24, 0.59, trim)
      for (let v of [5.71, 10.27]) sash(f, u, v, 1.69, 2.84, 3.41, 'dorm')
    }
    f.block(-7.98, 4.66, 15.01, 0.33, 3.58, 4.39, sill)
    landing(f, -4.58, 0.95, 5.86, 3.37)
    footprint(f, 0, 28, 2.17)
    flush()
  }
  {
    const f = south(250.21, -93.41, E - 0.015, -1.36)
    plantRoom(f, -3.68, 15.7, -5.39, 26.51, 9.54, 1.57)
    f.block(0, -1, 53.31, 16.8, 1.06, 3.48, 0xd5c3a8, panels)
    for (let i = -8; i <= 8; i++) {
      const u = i * 3.03
      for (let j = 1; j < 3; j++)
        sash(f, u, 1.09 + 3.83 * j, j ? 1.27 : 1.01, j ? 1.56 : 1.13, 1.14, 'blinds')
      f.block(u + 1.51, 2.92, 0.038, 12.82, 1.11, 0.19, 0x9c917c)
    }
    for (let j = 0; j < 9; j++) f.block(0, j * 0.324, 53.43, 0.29, 1.27, 0.42, j % 2 ? 0x9e9484 : 0xa9a194)
    f.block(0, 15.49, 54.33, 0.49, 1.65, 4.22, bronze)
    f.block(28.92, -1, 5.16, 17.24, 1.47, 4.11, dark)
    f.curtain(28.92, -0.71, 5, 16.94, 1.62, 2, 4)
    doorway(f, 28.81, -0.51, 4.61, 3.17, 1.93, 4, grey)
    f.block(28.81, 2.77, 7.23, 0.44, 4.03, 4.54, bronze)
    sign(f, 'HUMPHREY HALL', 2.66, 5.11, 4.09, 28.81, true)
    footprint(f, 0, 53.39, 1.31)
    flush()
  }
  {
    const f = south(321.78, -358.18, E + 0.044, 2.86)
    f.block(0, -1, 7.42, 11.09, 1.31, 3.53, 0xb56845, brick)
    f.gable(0, 9.97, 8.17, 2.31, 1.56, 4.72, 0xb56845, brick)
    for (let j = -1; j <= 1; j++) sash(f, j * 1.72, 5.53, 1.31, 3.21, 1.39, 'tall')
    portico(f, 'MACGILLIVRAY-BROWN', 0.92, 5.89, 1.75)
    const g = south(311.77, -366.77, N + 0.046, 2.86)
    doorway(g, 0, 0.82, 2.75, 2.78, 0.42)
    g.block(0, 3.78, 4.77, 0.29, 2.75, 3.26, bronze)
    for (let i = 0; i < 19; i++) {
      const u = i * 0.62,
        v = 0.82 - i * 0.049
      g.block(u, v - 0.18, 0.64, 0.21, 2.7, 2.44, 0x986937)
      if (i % 2 === 0) g.block(u, v, 0.1, 1.12, 2.7, 0.13, oxide)
      g.beam(u, v + 1.05, u + 0.62, v + 1, 2.69, 0.054, oxide)
    }
    footprint(g, 5.65, 12, 2.74)
    flush()
  }
  // Union Street. The stair lantern sits at the change in angle between
  // the long west elevation and the suspended upper floors of Sutherland.
  {
    const f = south(-177.13, -172.36, N - 0.234, 2.06)
    f.block(0, -1, 35.16, 18.64, 1.09, 6.54, 0xddd1bf, panels)
    for (let j = 0; j < 4; j++) {
      const v = j * 4.37 + 0.74
      f.window('ribbon', -4, v, 22.47, j === 0 ? 2.95 : 1.94, 1.18)
      for (let i = 0; i <= 10; i++) f.block(-15.2 + 2.24 * i, v, 0.073, 2.02, 1.3, 0.14, bronze)
      if (j > 1) f.block(-4, v - 1.55, 26.57, 1.47, 1.86, 1.03, 0xf0e8df, panels)
    }
    f.block(-4, 8.18, 27.19, 0.69, 2.18, 1.43, cream)
    f.block(-4, 17.14, 27.18, 0.53, 2.06, 1.21, trim)
    f.block(-12.83, -1, 4.15, 9.23, 1.61, 2.17, 0xe7decb, wall)
    f.block(12.11, -1, 7.84, 21.91, 3.31, 7.82, dark)
    f.curtain(12.11, -0.43, 7.89, 21.23, 3.41, 4, 6, alloy)
    for (let a of both) {
      const [x, y, z] = f.pt(12.11 + a * 3.92, 0, 3.31)
      south(x, z, N - 0.234 - a * W, y).curtain(a * 3.79, -0.38, 7.64, 21.16, 0.08, 4, 6, alloy)
    }
    f.block(12.11, 20.85, 8.33, 0.27, 3.81, 8.69, slate)
    for (let j = 0; j < 7; j++) f.block(8.23 + j * 1.28, 20.91, 0.13, 0.21, 3.68, 8.13, alloy)
    doorway(f, 2.42, 0.22, 5.74, 3.34, 1.51, 4)
    f.block(2.42, 3.76, 10.16, 0.38, 4.14, 4.28, bronze)
    sign(f, 'ROBERT SUTHERLAND HALL', 3.52, 7.09, 4.21, 2.42, true)
    footprint(f, 0, 35, 1.11)
    footprint(f, 12.11, 7.93, 3.44)
    flush()
  }
  {
    // Union Street: limestone basement, two window courses and fluted upper cladding.
    const f = south(-143.74, -186.65, N + 0.029, 2.83)
    const centre = -23.2,
      width = 33.2
    f.block(centre, -1.2, width, 5.1, -0.46, 2.9, 0xc8b495, wall)
    f.block(centre, 3.5, width, 4.29, -0.48, 3, 0xcabb9e)
    f.block(centre, 7.74, width, 6.36, -0.45, 3, 0xb5a892)
    for (let i = 0; i < 164; i++)
      f.block(centre - width / 2 + i * 0.202, 7.76, 0.048, 6.15, -0.36, 0.13, 0xd1c4ad)
    for (const v of [3.52, 7.68, 13.86]) f.block(centre, v, width + 0.12, 0.19, -0.21, 0.44, 0xd5cbb8)
    for (let j = 0; j < 18; j++) {
      const u = centre + ((j - 8.5) * width) / 18
      f.window('black', u, 0.34, 1.04, 0.96, -0.38)
      for (const v of [3.87, 9.35]) {
        const accent = v > 9 && (j === 5 || j === 12)
        const frame = accent ? dark : pearl
        if (accent) f.block(u, v - 0.25, 1.41, 4.48, -0.15, 0.4, 0x423d37)
        f.block(u, v, 1.32, 3.14, -0.06, 0.55, frame)
        f.window(v > 9 ? 'atrium' : 'kinPane', u, v + 0.09, 1.16, 2.95, 0.01, j % 4 ? 0xd1d1bb : 0xa4a7a6)
        for (const t of [0.8, 2.34]) f.block(u, v + t, 1.23, 0.075, 0.09, 0.15, frame)
        f.block(u, v - 0.08, 1.4, 0.14, 0.12, 0.42, frame)
      }
    }
    for (let i = 0; i <= 180; i++) f.block(-39.6 + i * 0.18, -0.1, 0.038, 1.7, 0.65, 0.05, dark)
    f.block(centre, 1.58, width, 0.08, 0.68, 0.1, dark)
    for (let j = 0; j < 7; j++) f.block(-12.5, 14.18 + j * 0.263, 11.9, 0.14, -1.4, 0.68, dark)
    for (let j = 0; j <= 6; j++) f.block(-18.4 + j * 1.96, 13.96, 0.093, 1.99, -1.32, 0.84, bronze)

    // Two planes of glass meet at a projecting corner above the vestibule.
    f.block(0, -1, 13.45, 17.55, 0.72, 7.7, bronze)
    const apex = 1.61
    for (const [a, b, da, db, n] of [
      [-6.75, apex, 0.83, 3.12, 7],
      [apex, 6.75, 3.12, 0.83, 4],
    ]) {
      const [x, y, z] = f.pt(a, 0, da)
      const g = south(x, z, N + 0.029 + Math.atan2(db - da, b - a), y)
      const w = Math.hypot(b - a, db - da)
      g.block(w / 2, 5.04, w, 11.47, 0, 2.6, bronze)
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * w) / n
        g.window('kinPane', u, 5.12, w / n, 11.14, 0.041, i % 3 ? 0xe0eada : 0xcad9d5)
        g.block(u - w / n / 2, 5, 0.057, 11.43, 0.1, 0.15, bronze)
      }
      for (const v of [5.2, 8.44, 10.1, 14.21, 16.22]) g.block(w / 2, v, w, 0.103, 0.15, 0.21, alloy)
      for (const u of [0, w]) g.block(u, 5, 0.19, 11.48, 0.2, 0.31, alloy)
      g.block(w / 2, 16.45, w + 0.16, 0.23, 0.21, 2.95, slate)
      if (a === apex) {
        for (const v of [9.82, 11.85, 13.34]) g.block(3.25, v, 2.56, 0.16, 0.35, 0.39, dark)
        for (const u of [2.03, 4.47]) g.block(u, 9.82, 0.14, 3.68, 0.36, 0.35, dark)
      }
    }
    f.curtain(0, -0.14, 13.4, 5.18, 0.79, 9, 1, alloy)
    f.block(0, 3.52, 13.47, 0.47, 1.05, 0.36, bronze)
    f.block(0, 4.63, 15.39, 0.52, 5.09, 5.84, 0x3c3836)
    for (const u of [-6.92, -0.21, 6.94]) {
      solid.rod(...f.pt(u, -0.34, 4.53), 0.117, 5, alloy)
      f.block(u, -0.31, 0.5, 0.46, 4.82, 0.59, sill)
      f.block(u, 4.54, 0.29, 0.12, 4.93, 4.5, bronze)
    }
    for (let i = -3; i <= 3; i++) f.block(i * 1.91, 4.596, 0.23, 0.049, 3.91, 0.23, 0xffefc6)
    f.block(-3.58, -0.38, 4.38, 3.76, 3.96, 3.8, alloy)
    f.curtain(-3.58, -0.07, 4.31, 2.82, 3.99, 4, 1, pearl)
    doorway(f, -3.58, -0.01, 2.43, 2.66, 4.21, 1, pearl)
    f.block(-3.58, 2.92, 4.53, 0.52, 4.44, 3.85, grey)
    for (const u of [3.55, 5.33]) f.block(u, -0.24, 0.092, 1.47, 4.74, 0.12, alloy)
    sign(f, 'LAW BUILDING', 0.51, 2.17, 4.8, 4.44, true)
    f.block(4.44, 0.42, 2.22, 0.47, 4.77, 0.18, 0x142948)
    footprint(f, 0, 13.44, 1.02)
    footprint(f, -3.58, 4.46, 4.28)
    for (const u of [-20, -31]) {
      f.block(u, 0.48, 3.22, 0.13, 4.48, 0.69, bronze)
      f.block(u, 0.72, 3.22, 0.47, 3.91, 0.11, bronze)
      for (const t of [-1, 1]) f.block(u + t, -0.22, 0.09, 1.37, 4, 0.11, dark)
      footprint(f, u, 3.23, 4.5, 3.75)
    }
    for (const u of [-13, -33]) {
      solid.rod(...f.pt(u, -0.2, 5.31), 0.077, 4.37, bronze)
      solid.rod(...f.pt(u, 3.98, 5.31), 0.158, 0.52, 0xfff6de, 0.29)
      solid.rod(...f.pt(u, 4.5, 5.31), 0.31, 0.2, bronze, 0.045)
    }
    flush()
  }
  {
    const f = south(-187.58, 56.44, -0.197, -2.36)
    plantRoom(f, -14.71, 18.95, -4.26, 11.54, 8.55, 2.38)
    f.block(0, -1.09, 12.7, 21.47, 1.51, 7.71, 0xbfb6a8, panels)
    f.block(0, -0.84, 7.88, 20.21, 1.83, 3.81, 0x564f48)
    f.curtain(0, 0.19, 7.44, 18.84, 1.92, 3, 5, bronze)
    for (let s of both) f.block(5.14 * s, -1.04, 2.61, 21.64, 3.07, 6.51, 0xccc5bb, panels)
    for (let v of [3.64, 7.51, 11.38, 15.25, 19.12]) {
      f.block(0, v, 8.77, 0.62, 4.97, 4.29, grey)
      f.block(0, v + 0.59, 8.51, 0.73, 4.89, 0.41, 0xafa89b)
      f.block(0, v + 1.31, 8.66, 0.11, 4.93, 0.43, bronze)
    }
    doorway(f, 0, -0.32, 4.98, 3.36, 2.21, 4)
    sign(f, 'JOHN WATSON HALL', 3.69, 5.78, 5.04)
    footprint(f, 0, 12.74, 2.86)
    flush()
  }
}
