import { ground, addBlock, box } from './map.js'
import { bronze, cream, dark, sill } from './facade.js'

const angle = 0.063
const lot = (x, z) => [
  140 + x * Math.cos(angle) - z * Math.sin(angle),
  -234 + z * Math.cos(angle) + x * Math.sin(angle),
]
const rows = [-15.5, -5.1, 0.45, 13.25]
const pitch = 2.87
export function divisionPaving(c) {
  c.save()
  c.fillStyle = '#e0d4c2'
  c.beginPath()
  for (let [x, z] of [
    [108, -227],
    [114, -306],
    [127, -305],
    [125, -269],
    [154, -267],
    [158, -311],
    [161, -311],
    [165, -254],
    [164, -208],
    [119, -210],
    [119, -224],
  ])
    c.lineTo(x, z)
  c.fill()
  c.save()
  c.clip()
  c.strokeStyle = '#8478664a'
  c.lineWidth = 0.08
  for (let i = 0; i < 34; i++) {
    c.beginPath()
    c.moveTo(100, -212 - i * 3)
    c.lineTo(166, -206.5 - i * 3)
    c.stroke()
  }
  for (let i = 0; i < 19; i++) {
    c.beginPath()
    c.moveTo(105 + i * 3, -208)
    c.lineTo(114 + i * 3, -312)
    c.stroke()
  }
  c.restore()
  c.fillStyle = '#918e8b'
  c.beginPath()
  for (let [x, z] of [
    [119, -218],
    [122, -254],
    [128, -253.5],
    [129, -260],
    [168, -257],
    [168, -251],
    [159, -251.7],
    [157, -214],
  ])
    c.lineTo(x, z)
  c.fill()
  c.translate(140, -234)
  c.rotate(angle)
  for (let x of rows) {
    c.fillStyle = '#817e7d'
    c.fillRect(x - 2.68, -17.26, 5.36, 34.5)
    for (let j = 0; j <= 12; j++) {
      c.fillStyle = '#efcb6e'
      c.fillRect(x - 2.66, pitch * (j - 6) - 0.09, 5.32, 0.18)
    }
  }
  c.fillStyle = '#e0bb5c'
  for (let j = 0; j < 10; j++) {
    c.beginPath()
    c.moveTo(10.56, -14 + j * 0.65)
    c.lineTo(15.93, -17 + j * 0.65)
    c.lineTo(15.93, -16.84 + j * 0.65)
    c.lineTo(10.56, -13.84 + j * 0.65)
    c.fill()
  }
  for (let [row, bay] of cars) {
    const x = rows[row],
      z = (bay - 5.5) * pitch
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#32273524'
      c.fillRect(x - 2.14 - i * 0.13, z - 0.87 - i * 0.12, 4.28 + i * 0.26, 1.74 + i * 0.24)
    }
  }
  c.fillStyle = '#e2d8c5'
  c.fillRect(-2.4, -17.45, 0.38, 34.88)
  c.fillRect(-18.63, -17.45, 0.51, 34.88)
  c.fillRect(16.09, -17.45, 0.42, 34.88)
  c.restore()
}

const cars = [
  [0, 0, 0x9da3ac],
  [0, 1, 0x2e4a6f, 1],
  [0, 2, 0xe4e5df],
  [0, 4, 0x404859, 1],
  [0, 5, 0x9a3934],
  [0, 7, 0x4e606a],
  [0, 8, 0xece9df, 1],
  [0, 10, 0x464f60],
  [1, 1, 0xe1e2d6],
  [1, 2, 0x314866, 1],
  [1, 4, 0x607377],
  [1, 5, 0xd2d2cc],
  [1, 6, 0x3b4755, 1],
  [1, 8, 0xa37757],
  [1, 9, 0xe3e2db, 1],
  [1, 11, 0x27334c],
  [2, 0, 0x516370, 1],
  [2, 2, 0x384254],
  [2, 3, 0xf1efea, 1],
  [2, 5, 0x3c689c],
  [2, 6, 0x2a3543, 1],
  [2, 7, 0x9da7ae],
  [2, 9, 0xeaede6],
  [2, 10, 0x8b3037],
  [3, 4, 0xf8f7ef, 1],
  [3, 5, 0x7c8292],
  [3, 7, 0xadbdc7],
  [3, 9, 0x2c4057, 1],
  [3, 10, 0x8b9aa2],
]

// Low-poly vehicles share a single geometry batch. Local u follows the long axis.
export function parkedCar(solid, f, colour, tall) {
  const rubber = 0x242832,
    alloy = 0xb2bfc7,
    base = tall ? 0.99 : 0.88,
    roof = tall ? 1.71 : 1.46
  const pt = f.pt
  function ring(l, r, w, v, b) {
    return [
      [l + b, w],
      [r - b, w],
      [r, w - b],
      [r, b - w],
      [r - b, -w],
      [l + b, -w],
      [l, b - w],
      [l, w - b],
    ].map(([x, d]) => pt(x, v, d))
  }
  function join(a, b, paint) {
    for (let i = 0; i < 8; i++) solid.quad(a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i], paint)
  }
  const skirt = ring(-2.18, 2.19, 0.86, 0.19, 0.24),
    belt = ring(-2.28, 2.22, 0.94, 0.54, 0.23)
  const hood = ring(-2.21, 2.13, 0.89, base, 0.25),
    glass = ring(tall ? -2.04 : -1.72, 1.51, 0.86, base + 0.03, 0.16)
  const top = ring(tall ? -1.78 : -1.11, 0.75, 0.74, roof, 0.18)
  join(skirt, belt, colour)
  join(belt, hood, colour)
  join(hood, glass, colour)
  join(glass, top, 0x304c62)
  const cap = ring(tall ? -1.77 : -1.1, 0.73, 0.74, roof + 0.11, 0.22)
  join(top, cap, colour)
  solid.face(cap, colour)
  f.block(2.186, 0.55, 0.065, 0.22, 0.44, 0.88, 0x1d2631)
  f.block(0, 0.22, 4.38, 0.17, 0.936, 1.872, rubber)
  f.block(0, base, 0.1, roof - base, 0.817, 1.634, rubber)
  f.block(0, roof - 0.02, tall ? 2.34 : 1.56, 0.059, 0.787, 1.574, colour)
  for (let a of [-1, 1]) {
    f.block(0.92, base, 0.32, 0.128, a * 0.97 + 0.095, 0.22, colour)
    f.block(2.126, 0.6, 0.141, 0.155, a * 0.61 + 0.17, 0.34, 0xfbeec1)
    f.block(-2.14, 0.63, 0.22, 0.18, a * 0.57 + 0.19, 0.38, 0xca3229)
    f.block(a * 2.22, 0.41, 0.12, 0.169, 0.23, 0.46, 0xefe9d8)
    for (let x of [-1.44, 1.38]) {
      const circle = (i, r, d) =>
        pt(x + r * Math.cos((i * Math.PI) / 6), 0.35 + r * Math.sin((i * Math.PI) / 6), a * d)
      const disc = (r, d, k) =>
        solid.face(
          Array.from({ length: 12 }, (_, i) => circle(i, r, d)),
          k,
        )
      for (let i = 0; i < 12; i++)
        solid.quad(
          circle(i, 0.35, 0.81),
          circle(i + 1, 0.35, 0.81),
          circle(i + 1, 0.35, 0.982),
          circle(i, 0.35, 0.982),
          rubber,
        )
      disc(0.35, 0.982, rubber)
      disc(0.213, 0.994, alloy)
      disc(0.086, 1.003, bronze)
    }
  }
}

export function divisionLot({ solid }, { south, footprint }) {
  for (let [row, u] of rows.entries()) {
    const [x, z] = lot(u, 0)
    const f = south(x, z, angle)
    for (let j = 0; j < 12; j++) {
      const d = (j - 5.5) * pitch
      const [px, , pz] = f.pt(0, 0, d)
      const g = south(px, pz, angle + (row % 2 ? Math.PI : 0))
      g.block(-2.18, -0.038, 0.19, 0.19, 0.81, 1.62, sill)
    }
  }
  for (let [row, bay, k, tall] of cars) {
    const [x, z] = lot(rows[row], (bay - 5.5) * pitch)
    const f = south(x, z, angle + ((row + bay) % 3 ? Math.PI : 0))
    parkedCar(solid, f, k, tall)
    footprint(f, 0, 4.51, 0.96, -0.96)
  }
  // Cast lamp bases and globes line the pedestrian routes on both sides of the drive.
  for (let [x, z] of [
    [116, -232],
    [118, -257],
    [126, -263],
    [143, -264],
    [161.6, -261.5],
    [161, -283],
    [160, -302],
    [157, -251],
    [158, -216],
  ]) {
    const y = ground(x, z)
    for (let [v, r, h, k, r2] of [
      [-0.11, 0.29, 0.33, bronze, 0.26],
      [0.22, 0.19, 0.53, bronze, 0.106],
      [0.75, 0.096, 4.36, bronze, 0.068],
      [5.09, 0.12, 0.22, bronze, 0.22],
      [5.31, 0.19, 0.4, cream, 0.263],
      [5.71, 0.27, 0.16, cream, 0.13],
      [5.87, 0.15, 0.18, bronze, 0.02],
    ]) {
      solid.rod(x, y + v, z, r, h, k, r2, 10)
    }
    addBlock(box(x, z, 0.33, 0.33))
  }
  for (let [x, z, ang, n] of [
    [130.38, -265.42, 0.083, 5],
    [148.72, -263.72, 0.083, 5],
    [157.18, -291, -1.495, 5],
    [115.45, -273, -1.487, 7],
  ]) {
    const f = south(x, z, ang)
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) / 2) * 1.24
      for (let a of [-1, 1]) f.block(u + a * 0.37, -0.19, 0.068, 0.78, 0.04, 0.082, steel)
      for (let i = 0; i < 10; i++) {
        const p = (t) => [u + 0.37 * Math.cos((t * Math.PI) / 10), 0.58 + 0.37 * Math.sin((t * Math.PI) / 10)]
        f.beam(...p(i), ...p(i + 1), 0.035, 0.042, steel)
      }
    }
    footprint(f, 0, n * 1.24, 0.1, -0.1)
  }
  const p = south(158, -252.74, -0.95)
  p.block(0, -0.17, 0.58, 2.53, 0.18, 0.42, dark)
  p.block(0, 2.01, 0.62, 0.4, 0.19, 0.44, cream)
  p.block(-0.14, 1.36, 0.069, 0.47, 0.21, 0.06, pearl)
  for (let [a, b, c, d] of [
    [-0.14, 1.8, 0.1, 1.8],
    [0.1, 1.8, 0.1, 1.58],
    [0.1, 1.58, -0.14, 1.58],
    [-0.17, 1.15, 0.16, 1.15],
    [-0.17, 1.15, -0.04, 1.29],
    [-0.17, 1.15, -0.04, 1.01],
  ])
    p.beam(a, b, c, d, 0.216, 0.03, pearl)
  footprint(p, 0, 0.63, 0.23, -0.28)
  for (let [x, z, w, ang] of [
    [155.45, -273, 10, -1.494],
    [156.77, -286, 9, -1.494],
    [151.5, -265, 3, 0.08],
    [142.48, -266.23, 3.84, 0.08],
    [161, -224, 6, -1.61],
  ]) {
    const f = south(x, z, ang)
    f.block(0, -0.16, w, 0.31, 0.82, 1.64, sill)
    f.block(0, 0.14, w - 0.19, 0.12, 0.74, 1.46, 0x76674b)
    for (let i = 0; i < Math.floor(w / 0.54); i++)
      solid.rod(
        ...f.pt(-w / 2 + 0.4 + i * 0.54, 0.23, 0),
        0.66,
        0.58 + 0.08 * Math.cos(i),
        [0x889539, 0x6b843a, 0x657d2e][i % 3],
        0.51,
        7,
      )
    footprint(f, 0, w, 0.82, -0.82)
  }
}
const steel = 0xb2b7b9,
  pearl = 0xfffdf2
