import { bronze, cream, dark, grey, sill, trim, tile } from './facade.js'

// The lengths of the original survey edges vary from a few centimetres
// at a corner to an entire wing. Lay out whole bays between the two ends.
const residences = {
  'Adelaide Hall': { style: 'adelaide', height: 15.2, floors: 4, spacing: 3.45, color: 0xe4ddca },
  'Chown Hall': { style: 'chown', height: 18.8, floors: 5, spacing: 3.87, color: 0xd2ccbb },
  'Brant House': { style: 'brant', height: 23.1, floors: 6, spacing: 4.6, color: 0xefd09a, finish: 'brick' },
  'David C. Smith House': {
    style: 'smith',
    height: 18.8,
    floors: 5,
    spacing: 4.25,
    color: 0xe6c49b,
    finish: 'brick',
  },
  'Endaayaan – Tkanónsote': { style: 'endaayaan', height: 15.4, floors: 4, spacing: 3.84, color: 0xeee6d1 },
  'Gordon-Brockington House': { style: 'gordon', height: 18.8, floors: 5, spacing: 3.78, color: 0xdacdbb },
  'Harkness Hall': {
    style: 'harkness',
    height: 11.6,
    floors: 3,
    spacing: 3.82,
    color: 0xb56648,
    finish: 'brick',
  },
  'Leggett Hall': { style: 'leggett', height: 18.8, floors: 5, spacing: 5.25, color: 0xd6cebf },
  'Leonard Hall': { style: 'leonard', height: 18.8, floors: 5, spacing: 3.8, color: 0xd7cbb9 },
  'McNeill House': { style: 'mcneill', height: 14, floors: 4, spacing: 3.52, color: 0xd2c2af },
  'Morris Hall': { style: 'morris', height: 15.2, floors: 4, spacing: 3.66, color: 0xc9bdab },
  'Waldron Tower': { style: 'waldron', height: 40, color: 0xc77b54, finish: 'brick' },
  'Watts Hall': { style: 'watts', height: 22.3, floors: 6, spacing: 5.9, color: 0xe3ded9 },
}
export function residenceSpec(name, x, z, height) {
  const spec = residences[name]
  if (!spec) return
  // Separate the low links and dining rooms from the bedroom floors.
  if (spec.style === 'leonard' && z > 182)
    return { ...spec, style: 'annex', height: z > 220 ? 4.8 : x < -430 ? 7 : 8, floors: z > 220 ? 1 : 2 }
  if (spec.style === 'mcneill' && height < 10) return { ...spec, height: 7, floors: 2 }
  if (spec.style === 'waldron' && x > 310)
    return {
      style: 'annex',
      height: z < 315 ? 10.2 : 7.7,
      floors: z < 315 ? 3 : 2,
      color: 0xd8c9b4,
      spacing: 3.2,
    }
  return spec
}
const both = [-1, 1],
  silver = 0xb7c1c4,
  white = 0xf6f4ec
export function residenceWall(spec, f, kit, w, bottom, index) {
  const { height: h, style: s, floors, spacing, color, finish = 'wall' } = spec
  const { plane, block, window } = f,
    { solid, wall, brick } = kit
  plane(kit[finish], 0, bottom, w, h - bottom, 0, color)
  if (s === 'waldron') {
    // Preserve the alternating long and short faces of the sawtooth footprint.
    if (w < 0.44) return
    block(0, 39.64, w, 0.41, 0.35, 0.46, cream)
    block(0, 3.36, w, 0.35, 0.49, 0.53, trim)
    if (w < 1.17) return
    const span = w - 0.39
    window('pine', 0, -0.35, span, 3.71, 0.057)
    plane(solid, 0, 3.71, span, 35.93, 0.039, 0x604b46)
    for (let l = 0; l < 11; l++) {
      const v = 4 + l * 3.24
      window(w < 2.24 ? 'aqua' : l % 3 ? 'vic' : 'vicShade', 0, v, span - 0.1, 2.11, 0.086, 0xc5e7ef)
      block(0, v - 0.13, span + 0.02, 0.124, 0.194, 0.21, silver)
      plane(solid, 0, v + 2.11, span, 0.13, 0.115, silver)
    }
    block(-w / 2 + 0.12, 3.65, 0.35, 36.71, 0.24, 0.44, 0xc17952, brick)
    return
  }
  if (w < 0.48) return
  const narrow = s === 'watts' || s === 'leggett',
    buff = s === 'brant' || s === 'smith'
  const rows = h / floors,
    count = Math.max(1, Math.round(w / spacing)),
    bay = w / count
  block(0, h - 0.15, w, 0.21, 0.16, 0.23, narrow || buff || s === 'harkness' ? bronze : trim)
  if (w < 1.8) return
  if (s === 'annex') {
    if (w > 3) f.curtain(0, -0.28, w - 0.57, h - 0.68, 0.02, Math.ceil(w / 3.4), floors, silver)
    block(0, h - 0.38, w, 0.26, 0.44, 0.46, cream)
    return
  }
  if (s === 'harkness') {
    for (let l = 0; l < 3; l++) {
      const v = l * rows + 0.89
      plane(brick, 0, v, w, 1.77, 0.045, 0xedc491)
      for (let offset of [-0.12, 1.77]) block(0, v + offset, w, 0.12, 0.26, 0.27, trim)
      for (let j = 0; j < count; j++)
        window('blinds', (j + 0.5) * bay - w / 2, v + 0.02, bay * 0.57, 1.73, 0.11)
    }
    return
  }
  if (s === 'gordon' || s === 'leonard' || s === 'morris') {
    if (w > 3.2) f.curtain(0, -0.65, w - 0.59, 3.65, 0.025, count, 1, grey)
    block(0, 3, w, 0.39, 0.36, 0.42, trim)
    if (s === 'gordon') block(0, h - 0.48, w, 0.32, 0.96, 1.1, white)
  }
  if (s === 'mcneill' || s === 'adelaide' || s === 'chown') {
    plane(wall, 0, bottom, w, 3.3 - bottom, 0.015, 0xb3a89a)
    for (let v of [3.24, h - 1.05]) block(0, v, w, 0.17, 0.21, 0.24, trim)
  }
  if (s === 'endaayaan') {
    block(0, -1.42, w, 2.08, 0.18, 0.23, 0x806c62)
    block(0, 0.62, w, 0.23, 0.29, 0.36, cream)
  }
  for (let j = 0; j < count; j++) {
    const u = bay * (j + 0.5) - w / 2
    if (narrow || buff) {
      if (bay < 2.5) continue
      const width = Math.min(
        bay * 0.58,
        s === 'leggett' ? 1.89 : s === 'watts' ? 2.14 : s === 'smith' ? 1.36 : 1.7,
      )
      const low = buff ? 0.71 : 2.18
      plane(solid, u, low, width + 0.19, h - low - 0.14, 0.034, narrow ? 0x34353a : 0x69848d)
      for (let l = 0; l < floors; l++) {
        const v = l * rows + 0.81
        if (!l && !buff) continue
        window(buff ? 'aqua' : 'black', u, v, width, buff ? 2.58 : 2.16, 0.091)
        if (l) plane(solid, u, v - 0.87, width, 0.71, 0.099, narrow ? 0x665951 : 0x93a6ac)
        if (buff) block(u, v - 0.11, width + 0.04, 0.11, 0.17, 0.18, silver)
      }
      block(u, low, 0.09, h - low - 0.1, 0.17, 0.16, buff ? silver : grey)
      for (let dir of both)
        block(u + dir * (width / 2 + 0.13), low, 0.17, h - low, 0.31, 0.35, color, kit[finish])
      if (narrow) {
        const stone = bay - width - 0.42
        for (let dir of both)
          block(u + (dir * (bay - stone / 2)) / 2, -1, stone / 2, h + 1.06, 0.38, 0.39, color, wall)
      }
      continue
    }
    for (let l = 0; l < floors; l++) {
      if (l === 0 && ['gordon', 'leonard', 'morris'].includes(s)) continue
      const v = rows * l + 1,
        alt = (j * 5 + l * 3 + index) % 7
      if (s === 'endaayaan') {
        const span = Math.min(2.38, bay * 0.77)
        const copper = alt === 2 || alt === 6
        plane(solid, u, v - 0.09, span + 0.18, 2.05, 0.04, 0x68554a)
        window('black', u, v, span, 1.87, 0.09)
        if (copper) block(u + span * 0.32, v, span * 0.36, 1.88, 0.165, 0.18, alt === 2 ? 0xad5a40 : 0xd5a148)
        block(u, v - 0.13, span + 0.27, 0.14, 0.28, 0.31, grey)
        continue
      }
      let width = 1.78,
        kind = alt < 2 ? 'vicShade' : 'vic',
        height = 1.77
      if (s === 'adelaide') {
        width = 1.45
        kind = 'sash'
        height = 2.11
      }
      if (s === 'chown') {
        width = 2.19
        kind = 'casement'
        height = 2.06
      }
      if (s === 'morris' && j % 3 !== 0) {
        width = 1.24
        kind = 'dorm'
      }
      if (s === 'mcneill' && j % 3 === 1) width = 1.27
      if (s === 'leonard') {
        width = 2.71
        kind = 'concreteBand'
        height = 1.62
      }
      if (s === 'gordon') {
        width = 2.18
        if (l === 1) plane(wall, u, 3.39, width + 0.21, h - 3.95, 0.027, 0xe9dfce)
      }
      width = Math.min(width, bay * 0.73)
      plane(solid, u, v - 0.078, width + 0.19, height + 0.18, 0.055, 0x70675f)
      window(kind, u, v, width, height, 0.106)
      block(u, v - 0.15, width + 0.31, 0.14, 0.245, 0.26, trim)
      if (s === 'adelaide' || s === 'chown') block(u, v + height, width + 0.23, 0.13, 0.185, 0.2, cream)
      if (s === 'leonard' || s === 'gordon') plane(solid, u, v + height, width + 0.28, 0.106, 0.13, white)
    }
  }
}

export function residenceFronts(kit, { south, sign, doorway, railings, footprint }) {
  const { solid, wall, brick, panels, flags, flush } = kit
  const north = Math.PI,
    west = north / 2,
    east = -west
  function lamp(f, u, v, d) {
    f.block(u, v - 0.21, 0.36, 0.58, d, 0.26, bronze)
    f.block(u, v - 0.15, 0.28, 0.39, d + 0.06, 0.14, 0xffedbc)
    f.block(u, v + 0.24, 0.43, 0.12, d + 0.13, 0.49, dark)
  }
  // The Adelaide entrance has a shallow Tudor arch and a three-storey oriel.
  function adelaide() {
    const f = south(-56.39, 191.9, -0.81, -6.51)
    f.block(0, -1, 5.66, 16.76, 0.58, 4.77, 0xded3ba, wall)
    footprint(f, 0, 5.65, 0.68, -2.8)
    for (const side of both) {
      f.block(side * 2.62, -0.67, 0.51, 16.76, 0.89, 1.9, trim)
      f.block(side * 2.62, 15.78, 0.68, 0.38, 1.02, 2.21, cream)
      lamp(f, side * 2.05, 2.03, 1.16)
    }
    f.block(0, 0.02, 3.7, 4.16, 0.85, 0.86, 0xe2d4b9)
    f.window('wood', 0, 0.14, 2.56, 3.45, 0.91)
    for (let dir of both) {
      for (let i = 0; i < 4; i++) {
        const x = 1.33 + i * 0.125,
          d = 0.97 + i * 0.047,
          y = 2.91 + i * 0.106
        f.block(dir * x, 0.09, 0.126, 2.84, d, 0.26, i % 2 ? trim : 0xb6a78e)
        f.beam(dir * x, 2.91, dir * 0.88, y + 0.36, d, 0.074, cream)
        f.beam(dir * 0.88, y + 0.36, 0, y + 0.7, d, 0.074, trim)
      }
      f.block(dir * 0.641, 0.17, 1.23, 2.56, 0.946, 0.04, 0x99522d)
      f.window('pine', dir * 0.641, 1.57, 0.88, 0.96, 1.009)
      for (let v of [0.32, 0.97]) f.block(dir * 0.641, v, 0.87, 0.47, 1, 0.07, 0xc98547)
      f.block(dir * 0.145, 1.18, 0.062, 0.57, 1.09, 0.09, 0xe5b459)
    }
    f.block(0, 4.19, 5.33, 0.33, 1.18, 1.21, cream)
    f.block(0, 4.52, 4.45, 10.57, 1.08, 1.5, 0xe1d9c8, wall)
    for (let v of [4.89, 8.45, 12]) {
      for (let j = -1; j <= 1; j++) {
        f.window('sash', j * 1.24, v, 1.13, 2.51, 1.16)
        for (let d of both) f.block(j * 1.24 + d * 0.59, v, 0.08, 2.58, 1.27, 0.21, trim)
      }
      f.block(0, v - 0.2, 4.38, 0.2, 1.38, 0.38, cream)
      f.block(0, v + 2.51, 4.36, 0.15, 1.29, 0.34, trim)
    }
    f.block(0, 15.02, 4.79, 0.29, 1.3, 1.81, cream)
    for (let j = -2; j <= 2; j++) f.block(j * 0.987, 15.3, 0.66, 0.53, 1.19, 1.22, 0xdbd2be, wall)
    sign(f, 'ADELAIDE HALL', 3.78, 3.51, 1.19)
    railings(f, 0, -0.36, 4.49, 0.54, 1.14, 4)
    flush()
  }
  function chown() {
    const f = south(-150, 215.7, -0.087, -7.96)
    f.block(0, -1, 7.71, 20.8, 0.77, 6.78, 0xccc3ae, wall)
    f.block(0, 4, 4.96, 14.73, 1.24, 1.41, 0xe2d9c6, wall)
    for (let v of [4.24, 7.89, 11.54, 15.19]) {
      for (let j = -1; j <= 1; j++) f.window('sash', j * 1.32, v, 1.2, 2.58, 1.31)
      f.block(0, v - 0.19, 4.58, 0.21, 1.53, 0.48, trim)
    }
    for (let side of both) {
      f.block(side * 2.37, 3.53, 0.35, 15.25, 1.58, 0.96, trim)
      f.block(side * 3.66, 0.02, 0.45, 20.07, 1, 1.25, 0xe1d9c9, wall)
      f.block(side * 2.13, -0.53, 0.41, 3.47, 2.39, 1.71, cream)
      lamp(f, side * 2.13, 1.74, 2.65)
    }
    f.block(0, 19.68, 8.12, 0.31, 1.24, 7.53, cream)
    f.block(0, 2.88, 5.17, 0.27, 2.86, 2.79, trim)
    f.gable(0, 3.14, 5.52, 0.95, 2.91, 2.57, cream, wall, tile)
    doorway(f, 0, -0.14, 3.43, 2.78, 1.18)
    sign(f, 'CHOWN HALL', 2.84, 3.81, 2.94)
    railings(f, 0, -0.68, 4.85, 0.55, 2.44, 4)
    footprint(f, 0, 7.8, 1, -2)
    flush()
  }
  // Wrap both faces of a cantilever with the same floor lines and mullions.
  function studyCorner(brant) {
    const a = brant ? -0.076 : -0.12,
      y = brant ? -10.25 : -10.55
    const corner = south(brant ? -367.23 : -265.02, brant ? 265.23 : 259.44, north + a, y)
    const [x, , z] = corner.pt(-2.1, 0, 2.26)
    const w = brant ? 8.44 : 9.02,
      levels = brant ? 3 : 4
    const h = brant ? 11.4 : 14.63,
      v = brant ? 10.07 : 4.25
    const front = south(x, z, north + a, y),
      side = south(x, z, east + a, y)
    front.block(w / 2, v, w, h, 0, w, 0x43727a)
    for (const [f, dir] of [
      [front, 1],
      [side, -1],
    ]) {
      const u = (dir * w) / 2
      f.block(u, v - 0.31, w + 0.12, 0.36, 0.11, 1.94, bronze)
      f.block(u, v + h - 0.06, w + 0.18, 0.19, 0.16, 0.42, silver)
      for (let j = 0; j < levels; j++) {
        const base = v + (j * h) / levels
        for (let i = 0; i < 5; i++) {
          const mid = (dir * w * (i + 0.5)) / 5
          f.window(
            j === levels - 1 ? 'sky' : (i + j) % 2 ? 'sky2' : 'glass',
            mid,
            base,
            w / 5,
            h / levels,
            0.056,
            0xbfffff,
          )
          f.plane(solid, mid, base + 0.05, w / 5, 0.72, 0.075, j > 1 ? 0x649aa5 : 0x487c88)
        }
        for (let offset of [0.01, 0.83, 2.87]) f.block(u, base + offset, w, 0.068, 0.17, 0.21, silver)
      }
      for (let i = 0; i <= 5; i++) f.block((dir * i * w) / 5, v, 0.084, h, 0.18, 0.23, 0x819da9)
      f.block(u, -1, w - 2.04, v + 0.69, -1.54, 1.95, brant ? 0xe9cc98 : 0xe1b98c, brick)
    }
    if (brant) {
      // The upper common room is suspended over the long blank corner pier.
      front.block(5.5, -1, 8.2, 11, -1.2, 5.64, 0xeace9c, brick)
      front.block(5.5, 2.99, 8.2, 0.13, -1.07, 0.27, cream)
    } else {
      for (let [f, dir] of [
        [front, 1],
        [side, -1],
      ])
        f.curtain(dir * 5.6, 0.15, 6.51, 3.75, -1.24, 4, 1, bronze)
      doorway(front, 5.12, 0.72, 3.12, 2.93, -0.99)
      sign(front, 'DAVID C. SMITH HOUSE', 3.41, 5.54, -0.79, 5.09, true)
    }
    const f = brant ? south(-367.1, 280.3, east + a, y) : south(-307, 264.96, north + a, y)
    f.block(0, -1, 8.82, 5.25, 0.61, 2.54, bronze)
    f.curtain(0, 0.04, 8.62, 3.92, 0.65, 4, 1)
    doorway(f, 0, 0.33, 3.31, 3, 0.92)
    f.block(0, 3.57, 9.33, 0.33, 3.45, 4.04, bronze)
    for (const dir of both) f.block(dir * 4.28, -0.55, 0.24, 4.22, 3.04, 0.27, bronze)
    sign(f, brant ? 'BRANT HOUSE' : 'DAVID C. SMITH HOUSE', 3.43, 5.02, 3.54, 0, true)
    footprint(f, 0, 8.8, 0.94)
    const roof = brant ? south(-390, 274, north + a, y) : south(-306, 273, north + a, y)
    roof.block(0, brant ? 23 : 18.7, 18, 2.35, 3, 6, 0x90979c, panels)
    for (let i = -1; i <= 1; i++) roof.window('vent', i * 4.72, brant ? 23.42 : 19.13, 3.8, 1.5, 3.06)
    flush()
  }
  function endaayaan() {
    const f = south(-394.12, -31.44, east - 0.185, 0.6)
    f.block(0, -1, 7.34, 17.1, 1.21, 6.03, 0xd7b19a, brick)
    f.curtain(-0.51, 2.94, 5.72, 12.9, 1.28, 3, 4, dark)
    for (let j = -2; j <= 2; j++) {
      const u = 1.44 * j - 0.48
      f.block(u, 3.17, 0.49, 13.11, 2.09, 0.98, 0xc7825b, brick)
      f.block(u - 0.21, 3.19, 0.081, 13.15, 2.14, 0.48, 0xe3b275)
    }
    for (let u of [-3.26, 3.26]) f.block(u, -0.68, 0.58, 16.91, 1.87, 3.39, 0xf2e1c8, wall)
    f.block(0, 15.91, 7.55, 0.23, 1.44, 6.56, cream)
    f.curtain(0, -0.34, 6.19, 3.64, 1.36, 4, 1, grey)
    doorway(f, 0, -0.41, 3.19, 2.97, 1.65, 2, grey)
    f.block(0, 2.87, 8.36, 0.23, 4.36, 4.38, 0x88513d)
    f.block(0, 3.09, 8.47, 0.21, 4.44, 4.68, bronze)
    sign(f, 'Endaayaan – Tkanónsote', 2.77, 5.44, 4.51, 0, true)
    footprint(f, 0, 7.24, 1.72)
    flush()
  }
  adelaide()
  chown()
  studyCorner(true)
  studyCorner(false)
  endaayaan()
  // The broad roof spans a recessed centre flanked by two taller bedroom wings.
  function gordon() {
    const f = south(-461.68, 304.5, west - 0.04, -11.32)
    f.block(0, -1, 18.55, 19.42, 0.79, 5.36, 0xd3c4ad, wall)
    f.curtain(0, -0.43, 18.3, 3.77, 0.81, 7, 1, white)
    for (let i = -2; i <= 2; i++) {
      const u = i * 3.54
      for (let j = 1; j < 5; j++) {
        f.window(j % 3 ? 'vic' : 'vicShade', u, 3.57 * j + 0.91, 2.26, 1.83, 0.92)
        f.block(u, 3.57 * j + 0.75, 2.46, 0.16, 1.08, 0.33, white)
      }
    }
    f.block(0, 17.3, 18.48, 1.45, 0.88, 0.57, bronze)
    for (let i = -4; i <= 4; i++) f.block(2.21 * i, 17.28, 0.19, 1.58, 1.55, 1.01, white)
    f.block(0, 18.74, 22.42, 0.34, 2.9, 9.63, white)
    f.block(0, 18.59, 22.16, 0.16, 2.75, 9.3, sill)
    for (let dir of both) {
      const u = dir * 10.58
      f.block(u, 3.2, 2.53, 15.25, 1.36, 4.6, 0xdacbb7, wall)
      f.curtain(u, 3.64, 1.51, 14.3, 1.47, 1, 4, grey)
      f.block(u, 18.3, 3.27, 0.33, 1.81, 5.49, white)
    }
    doorway(f, 4.91, 0.05, 4.8, 2.8, 1.21, 4, grey)
    for (let i = -5; i <= 5; i++) f.block(i * 3.51, -1, 0.29, 4.17, 3.44, 0.4, cream)
    f.block(0, 3, 38, 0.32, 4.36, 6.53, cream)
    f.block(0, 3.31, 38.23, 0.2, 4.52, 6.79, white)
    sign(f, 'GORDON-BROCKINGTON HOUSE', 2.86, 6.01, 4.61, 4.94, true)
    footprint(f, 0, 19, 1.16)
    flush()
  }
  function harkness() {
    const f = south(-203.68, -437.24, -0.035, 3.86)
    f.block(-1.61, -1, 3.47, 12.93, 0.84, 3.92, 0x934c39, brick)
    f.block(-1.61, 11.84, 3.58, 0.19, 0.96, 4.12, bronze)
    f.block(1.38, -1, 8.96, 4.14, 1.07, 2.91, dark)
    f.curtain(1.38, 0.1, 8.62, 2.89, 1.17, 5, 1, silver)
    doorway(f, 1.39, 0.13, 2.97, 2.66, 1.35, 2, grey)
    for (let u of [-3.27, 6.03]) {
      f.block(u, -0.89, 0.55, 4.08, 2.47, 3.42, 0xb46147, brick)
      lamp(f, u, 1.81, 2.69)
    }
    f.block(1.38, 3.01, 10.27, 0.32, 2.99, 3.62, trim)
    sign(f, 'HARKNESS HALL', 2.92, 4.13, 3.07, 1.38, true)
    f.stairs(1.38, -0.22, 9.71, 0.38, 2.81, 3)
    footprint(f, 1.38, 9.71, 1.41)
    flush()
  }
  // Two related residence entrances, one with a projecting three-light
  // stair lantern, the other with deep stone fins over a covered walk.
  function stairTower(watts) {
    const f = watts
      ? south(-343.92, 199.02, west - 0.148, -8.36)
      : south(-209.68, 253.42, north - 0.132, -9.54)
    const h = watts ? 22.96 : 19.61,
      stone = watts ? 0xe8e2dd : 0xd9d2c4
    f.block(0, -1, 8.29, h + 1, 1.13, 6.46, stone, wall)
    f.block(0, 3.34, 5.51, h - 3.34, 1.41, 1.96, watts ? 0x73828b : 0xcabdaa, watts ? panels : wall)
    const rise = (h - 3.43) / (watts ? 5 : 4)
    for (let j = 0; j < (watts ? 5 : 4); j++) {
      const v = 3.57 + rise * j
      for (let i = -1; i <= 1; i++) {
        f.window(
          watts ? 'sky2' : 'black',
          i * 1.66,
          v + (watts ? 0.61 : 0.56),
          1.52,
          watts ? 2.92 : 2.33,
          1.48,
        )
        f.block(i * 1.66, v + 0.53, 1.6, 0.12, 1.67, 0.32, grey)
      }
    }
    for (let dir of both) {
      f.block(dir * 3.32, 0, 1.49, h + 0.56, 1.97, 3.03, stone, wall)
      f.block(dir * 3.32, h + 0.52, 1.58, 0.11, 2.01, 3.11, bronze)
      for (let i of [0.83, 2.49])
        f.block(dir * i, 3.21, watts ? 0.136 : 0.31, h - 2.59, watts ? 1.86 : 2.29, 1.14, cream)
    }
    f.block(0, h, 5.43, 0.23, 1.84, 4.98, bronze)
    f.curtain(0, -0.51, 5.6, 3.69, 1.29, 3, 1)
    doorway(f, 0, -0.19, 3.11, 2.94, 1.59, 2)
    const span = watts ? 10.53 : 14.79,
      mid = watts ? 0 : -2.37
    for (let i of [-1, 1]) f.block(i * 3.25, -0.91, 0.23, 3.91, 4.13, 0.24, bronze)
    f.block(mid, 2.94, span, 0.34, 4.83, 5.4, bronze)
    f.block(mid, 3.24, span + 0.17, 0.19, 4.97, 5.73, silver)
    sign(f, watts ? 'WATTS HALL' : 'LEGGETT HALL', 2.91, 4.12, 5.05, 0, true)
    footprint(f, 0, 8.28, 1.92)
    if (!watts) {
      for (let i = 0; i < 4; i++) f.block(-5.04 - 1.41 * i, -1, 0.46, 4.06, 3.15, 1.64, stone, wall)
    } else {
      f.block(0, h - 0.72, 11.82, 1.96, -3.89, 6.89, bronze, panels)
      f.block(0, h + 1.22, 12.11, 0.14, -3.78, 7.14, dark)
    }
    flush()
  }
  function leonard() {
    const f = south(-423.1, 165.42, north - 0.166, -6.51)
    // Rooftop clerestory and raised metal cap above the dining entrance.
    f.block(0, 18.72, 21.93, 2.41, -2.82, 8.29, 0x9e9588, panels)
    f.curtain(0, 19.01, 19.54, 1.87, -2.75, 9, 1, silver)
    f.block(0, 21.09, 23.57, 0.29, -2.11, 9.79, cream)
    f.block(0, 18.44, 29.17, 0.37, 1.33, 7.62, trim)
    f.block(0, -1, 10.92, 8.31, 1.22, 3.95, 0xcfc1ad, wall)
    f.curtain(0, -0.29, 8.51, 7.21, 1.33, 4, 2, silver)
    doorway(f, 0, 0.05, 5.12, 3.11, 1.63, 4)
    f.block(0, 3.34, 13.45, 0.28, 5.14, 6.56, 0x976b4a)
    f.block(0, 3.61, 13.68, 0.46, 5.28, 6.71, silver)
    sign(f, 'LEONARD HALL', 3.38, 5.17, 5.36, 0, true)
    for (let dir of both) f.block(dir * 5.92, -0.9, 0.46, 4.28, 4.34, 0.55, cream)
    footprint(f, 0, 11, 1.68)
    // A lower glazed pavilion turns the corner at the walk.
    f.block(-15, -1, 15.81, 7.29, 6.02, 9.42, 0xd2c4b2, wall)
    f.curtain(-15, -0.56, 13.21, 6.32, 6.11, 6, 2, silver)
    f.block(-15, 6.25, 16.91, 0.36, 6.73, 10.35, cream)
    f.block(-15, 6.07, 16.56, 0.18, 6.59, 10.13, 0x84664a)
    const [x, y, z] = f.pt(-7.07, 0, 6.02)
    south(x, z, north - west - 0.166, y).curtain(2.77, -0.43, 5.49, 6.16, 0.03, 3, 2, silver)
    footprint(f, -15, 15.92, 6.21, -3)
    railings(f, 0, -0.53, 8.14, 0.65, 4.27, 4)
    flush()
  }
  function mcneill() {
    const f = south(-386.35, 229.3, east - 0.059, -8.71)
    for (let dir of both) {
      f.block(dir * 9.94, -1, 2.67, 15.23, 1.02, 3.55, 0xafa18d, wall)
      f.curtain(dir * 9.94, 0.74, 1.69, 12.47, 1.08, 1, 5, bronze)
      f.block(dir * 9.94, 14.17, 2.91, 0.16, 1.17, 3.98, cream)
    }
    f.block(0, -1, 8.71, 4.45, 0.83, 2.25, 0xc2b39c, wall)
    f.curtain(0, 0.2, 6.91, 3.06, 0.89, 4, 1, grey)
    doorway(f, 0, 0.21, 3.01, 2.69, 1.14, 2, grey)
    f.block(0, 3.06, 9.42, 0.37, 3.07, 3.19, trim)
    f.block(0, 3.4, 9.76, 0.14, 3.22, 3.48, bronze)
    for (let dir of both) {
      f.block(dir * 3.81, -0.7, 0.78, 3.88, 2.57, 2.26, 0xcbbcaa, wall)
      lamp(f, dir * 3.81, 1.86, 2.84)
      f.block(dir * 6.22, -0.58, 3.54, 1.21, 4.29, 1.51, 0xb5ab95, wall)
      for (let i = -2; i <= 2; i++)
        solid.rod(...f.pt(dir * 6.22 + i * 0.67, 0.61, 3.49), 0.59, 0.52, 0x566831, 0.41)
      footprint(f, dir * 6.22, 3.54, 4.29, 2.76)
    }
    sign(f, 'McNEILL HOUSE', 3.04, 4.15, 3.31, 0, true)
    f.stairs(0, -0.47, 6.88, 0.74, 2.39, 5)
    footprint(f, 0, 8.71, 1.21)
    flush()
  }
  function morris() {
    const f = south(-371.75, 330, east - 0.066, -12.11)
    for (let dir of both) {
      const u = dir * 8.31
      f.block(u, -1, 2.87, 16.78, 2.35, 4.72, 0xb7ab9a, wall)
      f.curtain(u, 0.31, 1.58, 14.92, 2.43, 1, 5, bronze)
      for (let a of both) f.block(u + a * 1.11, -0.47, 0.47, 16.25, 2.79, 1.57, 0xc5bbaa, wall)
      f.block(u, 15.72, 3.16, 0.17, 2.99, 5.48, trim)
      footprint(f, u, 2.91, 2.82)
    }
    f.curtain(0, -0.22, 14.62, 3.74, 0.22, 7, 1, grey)
    doorway(f, 0, 0.13, 4.86, 2.94, 0.55, 4)
    for (let i of [-3, -2, -1, 1, 2, 3]) f.block(i * 2.68, -0.89, 0.43, 4.22, 2.45, 0.64, cream)
    f.block(0, 3.12, 16.84, 0.49, 2.73, 3.13, 0xc7b9a7, wall)
    f.block(0, 3.59, 16.97, 0.15, 2.82, 3.22, cream)
    sign(f, 'MORRIS HALL', 3.13, 4.76, 2.94, 0, true)
    railings(f, 0, -0.37, 5.09, 0.54, 2.61, 4)
    flush()
  }
  gordon()
  harkness()
  stairTower(false)
  stairTower(true)
  leonard()
  mcneill()
  morris()
  function waldron() {
    const y = -10.26
    const f = south(300.1, 319.6, west - 0.242, y)
    f.block(-1, 39.99, 55, 0.34, 5.27, 9.58, bronze)
    f.block(-4, 40.26, 22, 2.26, 4.46, 8.19, 0x95593e, brick)
    f.block(-4, 42.5, 22.56, 0.18, 4.72, 8.61, tile)
    for (let u of [-11, -4, 3]) f.window('vent', u, 40.6, 4.96, 1.43, 4.51)
    // Two storeys of glazing lead to the round bay on the lake side.
    const g = south(319.27, 337.94, 0.052, -9.3)
    g.block(-0.4, -2, 17.41, 9.81, 0.76, 8.93, 0xc7b6a2, wall)
    g.curtain(-0.51, -1.33, 16.62, 4.21, 0.89, 7, 1, grey)
    doorway(g, -4.87, -0.75, 4.02, 3.23, 1.22, 4, grey)
    for (let j = -2; j <= 2; j++) {
      g.window('vic', j * 3.27 - 0.4, 3.59, 2.07, 3.41, 0.89)
      g.block(j * 3.27 - 0.4, 5.19, 2.14, 0.27, 1.02, 0.22, silver)
    }
    g.block(-0.12, 7.65, 18, 0.27, 1.24, 9.67, trim)
    g.block(-0.03, 2.74, 20.27, 0.49, 3.41, 5.58, cream)
    for (let j of [-8, -1, 6]) g.block(j, -1.76, 0.38, 4.53, 2.83, 0.42, cream)
    footprint(g, 0, 17.6, 1.16, -3.1)
    const cx = 330.21,
      cz = 333.4
    solid.rod(cx, -11.36, cz, 5.98, 9.64, 0xc1b49f, 5.98, 24)
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * i) / 12
      const q = south(cx, cz, -a, -9.3)
      q.window('pine', 0, -1.63, 1.57, 4.49, 6.04)
      if (i % 3 === 0) q.block(0, -1.45, 0.36, 4.31, 7.17, 0.44, white)
      if (i % 2 === 0) {
        q.window('vic', 0, 3.42, 1.44, 3.98, 6.04)
        q.block(0, 5.2, 1.51, 0.22, 6.12, 0.27, silver)
      }
      for (let dir of both) q.block(dir * 0.75, 3.27, 0.14, 4.49, 6.29, 0.42, trim)
    }
    solid.rod(cx, -6.56, cz, 7.39, 0.49, cream, 7.46, 32)
    solid.rod(cx, -1.58, cz, 6.42, 0.36, trim, 6.42, 32)
    const plaque = south(324, 346, -0.43)
    plaque.block(0, -0.41, 3.81, 2.85, 0.3, 0.51, 0x184758)
    plaque.block(0, 2.4, 3.81, 0.85, 0.3, 0.53, cream)
    plaque.plane(flags, 0, 2.45, 0.62, 0.75, 0.35, white)
    sign(plaque, 'Waldron Tower', 1.42, 3.44, 0.36, 0, true)
    footprint(plaque, 0, 3.86, 0.32, -0.23)
    flush()
  }
  waldron()
}
