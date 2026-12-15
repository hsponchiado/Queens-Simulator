import { divisionLot } from './divisionLot.js'
import { batch, paint } from './mesh.js'
import { bronze, cream, dark, sill } from './facade.js'

const east = -Math.PI / 2,
  aluminium = 0xd8e0df,
  charcoal = 0x34434d,
  pearl = 0xfffdf4
const limestone = 0xfff3d8,
  steel = 0x909c9d

// This elevation faces the east lot. Its origin is the south end of the projecting atrium.
function mitchell({ solid, panels }, { south, sign, doorway, footprint, railings }) {
  const f = south(108.56, -227.24, east + 0.08344, 1.73)
  function atrium(g, start, end, d) {
    const n = Math.round((end - start) / 1.85),
      span = (end - start) / n
    g.block((end + start) / 2, -1, end - start, 17.94, d, 0.39, charcoal)
    for (let i = 0; i < n; i++) {
      const u = start + (i + 0.5) * span
      for (let j = 0; j < 3; j++) {
        const v = j * 5.37 + 0.39
        g.window(
          'atrium',
          u,
          v,
          span,
          5.36,
          d + 0.04,
          [0xd6f5ff, 0xf2fff7, 0xcde5eb, 0xfffeed][(i * 3 + j) % 4],
        )
        if (j > 0) {
          const t = (i * 3 + j) % 7
          if (t === 3 || t === 1 || t === 4)
            g.window(
              'shade',
              u,
              v + 1.19,
              span - 0.09,
              2.76 + t * 0.19,
              d + 0.053,
              t === 4 ? 0xd0d8ee : 0xfffef2,
            )
          if (t === 2 || t === 6) g.plane(solid, u, v + 0.07, span - 0.1, 0.61, d + 0.052, 0x4e6c76)
        }
        if (j === 0) g.window('glass', u, v, span, 3.25, d + 0.056)
      }
    }
    for (let j = 0; j <= n; j++)
      g.block(start + j * span, 0.16, 0.094, 16.71, d + 0.21, 0.24, j % 4 ? charcoal : aluminium)
    for (let v of [0.41, 4.07, 5.27, 5.84, 6.63, 10.63, 11.19, 11.93, 15.36, 16.47]) {
      g.block((end + start) / 2, v, end - start, 0.115, d + 0.22, 0.26, bronze)
    }
    g.block((end + start) / 2, 16.78, end - start + 0.24, 0.29, d + 0.28, 0.67, aluminium)
  }
  atrium(f, 0, 16.68, 0.17)
  atrium(f, 16.68, 28.32, -2.45)
  const [x, y, z] = f.pt(16.68, 0, 0.17)
  atrium(south(x, z, -Math.PI + 0.08344, y), 0, 2.62, 0.03)
  // Rows of full-height windows alternate with folded, ribbed white screens.
  const start = 28.32,
    end = 81.65,
    width = end - start,
    mid = (end + start) / 2
  f.block(mid, -1, width, 17.89, -2.49, 1.47, charcoal)
  for (let i = 0; i < 32; i++) {
    const u = start + ((i + 0.5) * width) / 32
    f.window('glass', u, 0.54, width / 32, 3.07, -2.4)
    f.block(u - width / 64, 0.4, 0.059, 3.29, -2.29, 0.25, aluminium)
  }
  f.block(mid, -0.82, width, 1.43, -2.14, 0.54, cream)
  const spans = [
    1.82, 2.13, 1.67, 2.14, 5.26, 2.09, 1.48, 2.12, 1.48, 2.12, 4.88, 2.15, 1.53, 2.12, 1.48, 2.12, 4.92,
    2.12, 1.5, 2.12, 3.83,
  ]
  const scale = width / spans.reduce((a, b) => a + b)
  let edge = start
  for (let [i, length] of spans.entries()) {
    const w = length * scale,
      u = edge + w / 2
    if (i % 2 === 0) {
      f.block(u, 3.46, w, 13.53, -1.86, 0.87, pearl, panels)
      // Vertical folded edges cast fine shadows into the adjacent glass.
      for (let s of [-1, 1]) f.block(u + s * (w / 2 - 0.05), 3.48, 0.1, 13.49, -1.73, 0.32, pearl)
      for (let j = 1; j < 60; j++) f.plane(solid, u, 3.5 + j * 0.222, w - 0.18, 0.027, -1.85, 0xc1c3ba)
    } else {
      for (let j = 0; j < 2; j++) {
        for (let a of [-1, 1])
          f.window(
            'atrium',
            u + (a * w) / 4,
            3.49 + j * 6.43,
            w / 2,
            6.43,
            -2.36,
            a < 0 ? 0xaccacf : 0xf3f5dc,
          )
        f.block(u, 3.53 + j * 6.43, w, 0.22, -2.19, 0.3, bronze)
        f.block(u, 4.81 + j * 6.43, w, 0.096, -2.21, 0.27, charcoal)
      }
      f.block(u, 3.44, 0.09, 13.47, -2.05, 0.48, aluminium)
      f.block(u, 16.29, w, 0.63, -2.14, 0.55, aluminium)
    }
    edge += w
  }
  f.block(mid, 16.87, width + 0.23, 0.24, -1.69, 1.07, pearl)
  // A low flight of stairs, wood soffit and long cantilever mark the doors.
  f.block(16.05, -1.13, 26.94, 1.59, 3.16, 6.02, sill)
  f.block(16.05, 0.34, 27.14, 0.16, 3.3, 6.14, cream)
  railings(f, 16.05, -0.57, 26.98, 1.07, 3.29, 6, [-0.48, -0.25, 0.07, 0.36, 0.48], steel)
  for (let u of [4.93, 8.25, 11.57, 14.89]) {
    f.window('glass', u, 0.53, 3.29, 3.33, 0.49)
    f.block(u - 1.65, 0.5, 0.069, 3.47, 0.56, 0.39, bronze)
  }
  for (let u of [19.21, 23.1, 26.74]) doorway(f, u, 0.51, 3.25, 3.11, -2.19, 2, bronze)
  f.block(16.18, 4.14, 24.25, 0.19, 4.2, 6.91, 0xbc7742)
  f.block(16.18, 4.33, 24.46, 0.61, 4.29, 7.13, 0x928d88)
  f.block(16.18, 4.91, 24.68, 0.12, 4.39, 7.22, steel)
  for (let i = 0; i < 8; i++) f.block(5.86 + i * 2.91, 4.108, 1.65, 0.04, 3.45, 0.13, 0xffebb4)
  for (let u of [4.32, 17.3, 28.04]) f.block(u, 0.49, 0.19, 3.67, 3.02, 0.22, bronze)
  sign(f, 'MITCHELL HALL', 4.28, 5.12, 4.35, 10.48)
  footprint(f, 16.05, 27.1, 3.29, -2.63)
  footprint(f, mid, width, -1.81, -2.75)
  // Louver banks and capped exhausts are visible above the screens from Division Street.
  f.block(54.8, 16.7, 36.8, 4.28, -6.42, 15.57, 0xbebdb5, panels)
  for (let u of [50.11, 66.08]) {
    f.block(u, 17.01, 10.86, 3.64, -6.26, 0.31, bronze)
    for (let i = 0; i < 18; i++) f.block(u, 17.13 + i * 0.19, 10.86, 0.068, -6.07, 0.34, aluminium)
    for (let i = -2; i <= 2; i++) f.block(u + i * 2.67, 17, 0.091, 3.69, -6.02, 0.39, cream)
  }
  f.block(54.8, 20.89, 37.19, 0.22, -6.21, 15.98, sill)
  // Narrow standing seams and access hatches on the roof enclosures.
  for (let j = -8; j <= 8; j++) f.block(54.8 + j * 2, 21.104, 0.047, 0.038, -6.26, 15.86, steel)
  for (let u of [54.8, 66.15]) {
    f.block(u, 21.105, 2.48, 0.22, -16, 2.82, bronze)
    f.block(u, 21.31, 2.64, 0.081, -15.92, 2.98, aluminium)
  }
  for (let u of [42.7, 44.26]) {
    solid.rod(...f.pt(u, 21, -9), 0.43, 1.36, steel, 0.45, 12)
    solid.rod(...f.pt(u, 22.19, -9), 0.61, 0.56, aluminium, 0.42, 12)
  }
  for (let u of [18.44, 32.63]) {
    f.block(u, 16.77, 10.72, 0.45, -9.62, 4.03, steel)
    for (let a = -2; a <= 2; a++) f.block(u + 2.08 * a, 17.2, 1.91, 0.075, -9.81, 3.62, 0x87acb7)
  }
}

// A line study of a tumbling figure on Kin's pale stone inset.
function motionPanel(scene, f) {
  const texture = paint(768, (c) => {
    c.fillStyle = '#eee9df'
    c.fillRect(0, 0, 768, 768)
    for (let y = 0; y < 768; y += 16) {
      c.fillStyle = y % 48 ? '#e1dcd5' : '#d5d0c8'
      c.fillRect(0, y, 768, 1)
    }
    c.lineCap = 'round'
    c.lineJoin = 'round'
    for (let [x, y, angle] of [
      [104, 200, -0.6],
      [232, 371, 0.53],
      [365, 460, 1.67],
      [498, 497, 2.67],
      [643, 552, 3.95],
    ]) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      c.strokeStyle = '#535b61'
      c.lineWidth = 4
      const loop = (a, b, rx, ry, r) => {
        c.beginPath()
        c.ellipse(a, b, rx, ry, r, 0, Math.PI * 2)
        c.stroke()
      }
      for (let i = 0; i < 2; i++) {
        loop(1, -82, 18 + i * 3, 24, i * 0.35)
        loop(0, -18, 27 + i * 3, 53, 0.19 * i)
        loop(24, 40, 42, 19 + i * 4, -0.65)
        loop(-5, 66, 17, 37, 0.91 - i * 0.25)
        loop(-29, -11, 13, 48, 0.47 + i * 0.25)
        loop(19, -15, 16, 47, -0.71 + i * 0.3)
      }
      c.restore()
    }
  })
  const relief = batch()
  relief.quad(
    f.pt(-17.23, 13.01, 0.38),
    f.pt(-9.61, 13.01, 0.38),
    f.pt(-9.61, 20.69, 0.38),
    f.pt(-17.23, 20.69, 0.38),
    0xffffff,
  )
  relief.mesh(scene, texture)
}

function kinesiology(scene, { solid, wall, panels }, { south, sign, doorway, footprint }) {
  const s = south(153.14, -267.02, 0.08347, 1.85)
  const e = south(153.14, -267.02, east + 0.0761, 1.85)
  // Continue all five ribbons around the corner. Two pairs of floors are
  // joined by taller panes with dark spandrel glass between the sashes.
  function ribbon(f, l, r, v, h, d, phase = 0) {
    const n = Math.max(1, Math.round((r - l) / 1.26)),
      w = (r - l) / n
    f.plane(solid, (r + l) / 2, v - 0.052, r - l, h + 0.11, d, charcoal)
    for (let i = 0; i < n; i++) {
      const u = l + (i + 0.5) * w,
        t = (i * 3 + phase * 7) % 11
      f.window(
        'kinPane',
        u,
        v,
        w - 0.04,
        h,
        d + 0.026,
        [
          0xb3c4db, 0xc0daeb, 0x8793b4, 0xffffff, 0x7a83a6, 0xcad8ea, 0xdbffff, 0xa8b9cb, 0x8194b0, 0xbecde5,
          0x778aaa,
        ][t],
      )
      if (t === 3 || t === 8)
        f.plane(solid, u, v + h * 0.26, w - 0.035, h * 0.74, d + 0.052, t === 3 ? 0xacbfc5 : 0x7d939e)
      f.block(u - w / 2, v, 0.043, h, d + 0.075, 0.091, aluminium)
    }
    for (let a of [v - 0.11, v + h]) f.block((l + r) / 2, a, r - l, 0.109, d + 0.12, 0.25, aluminium)
  }
  function bridge(f, l, r, v) {
    const n = 4,
      w = (r - l) / n
    for (let i = 0; i < n; i++) {
      const u = l + w * (i + 0.5)
      f.plane(solid, u, v, w, 2.74, 0.285, i === 0 ? 0x4c687c : 0x33425b)
      f.window('kinPane', u, v + 1.48, w, 1.25, 0.3, 0x9ac5ce)
      f.block(u - w / 2, v, 0.067, 2.79, 0.395, 0.16, aluminium)
    }
    f.block(r, v, 0.067, 2.79, 0.395, 0.16, aluminium)
    for (let y of [v + 0.71, v + 1.46]) f.block((l + r) / 2, y, r - l, 0.06, 0.42, 0.17, aluminium)
  }
  const back = south(155.45, -312.8, Math.PI + 0.076, 1.85)
  const inset = south(155.05, -307.91, east + 0.0816, 1.85)
  for (let [f, l, r] of [
    [s, -27.95, 0.32],
    [e, -0.32, 40.91],
    [back, 0, 29.38],
    [inset, 0, 4.91],
  ]) {
    const left = f === e ? 0 : l,
      right = f === s ? 0 : r
    f.block((right + left) / 2, -1.24, right - left, 21.96, 0.14, 0.75, limestone, wall)
    f.block((right + left) / 2, -0.69, right - left, 1.45, 0.21, 0.47, 0xb6ac9e, wall)
    for (let j = 0; j < 5; j++) ribbon(f, l, r, 0.96 + 4.04 * j, 1.38, 0.261, j)
    f.block((l + r) / 2, 20.62, r - l + 0.26, 0.22, 0.37, 0.57, cream)
    footprint(f, (l + r) / 2, r - l, 0.28)
  }
  bridge(s, -5.31, 0.32, 6.35)
  bridge(e, -0.32, 5.36, 6.35)
  bridge(e, 14.14, 19.51, 14.43)
  for (let f of [s, e]) {
    f.block(f === s ? 0.35 : -0.35, 4.89, 0.095, 5.71, 0.414, 0.11, pearl)
    for (let j of [0, 3, 4])
      f.block(f === s ? 0.31 : -0.31, 0.9 + j * 4.04, 0.11, 1.54, 0.39, 0.15, aluminium)
  }
  s.block(-13.42, -0.57, 7.63, 6.97, 0.36, 0.26, 0xe6d8c4, panels)
  s.block(-13.42, 9, 7.63, 1.52, 0.36, 0.26, 0xeadfcd, panels)
  s.block(-13.42, 13.01, 7.63, 7.68, 0.35, 0.29, cream)
  motionPanel(scene, s)
  doorway(s, -14.73, -0.1, 1.61, 2.62, 0.51, 1, steel)
  s.block(-14.73, 2.78, 2.24, 0.145, 1.05, 0.88, bronze)
  s.block(-14.73, 2.74, 1.67, 0.045, 0.99, 0.41, 0xffecbe)
  // Glazed lobby on Division Street, returning around the north corner.
  const [cx, cy, cz] = e.pt(47.4, 0, 0.92)
  const g = south(cx, cz, Math.PI + 0.0761, cy)
  g.block(7.44, -1, 14.68, 8.92, -0.1, 3.77, dark)
  g.curtain(7.34, -0.29, 14.68, 8.24, 0.03, 6, 2, steel)
  g.block(7.34, 8.03, 14.98, 0.26, 0.22, 4.57, cream)
  footprint(g, 7.34, 14.68, 0.12, -2.43)
  e.block(38.02, -1, 18.76, 9.07, 0.81, 3.84, dark)
  e.curtain(38.02, -0.07, 18.76, 8.14, 0.92, 9, 2, aluminium)
  e.block(38.02, 8.04, 19.01, 0.26, 1.17, 4.31, cream)
  for (let i = -4; i <= 4; i++) e.block(38.02 + i * 2.33, -0.26, 0.074, 8.38, 1.11, 0.24, aluminium)
  doorway(e, 38.37, 0.04, 5.36, 3.31, 1.33, 4, bronze)
  e.block(38.37, 3.61, 9.98, 0.17, 3.65, 2.73, 0x96b8bd)
  for (let i = -4; i <= 4; i++) e.block(38.37 + i * 1.2, 3.43, 0.083, 0.29, 3.76, 2.89, steel)
  sign(e, 'KINESIOLOGY & HEALTH STUDIES', 3.19, 7.78, 3.85, 38.37, true)
  footprint(e, 38.02, 18.76, 1.36)
  // Raised mechanical screen, ribbed on all sides.
  const roof = south(138.91, -291.18, 0.08, 1.85)
  roof.block(0, 20.67, 14.74, 4.23, 9.84, 19.68, steel, panels)
  for (let k = 0; k < 4; k++) {
    const g = south(138.91, -291.18, 0.08 + (k * Math.PI) / 2, 1.85)
    const w = k % 2 ? 19.68 : 14.74,
      d = k % 2 ? 7.37 : 9.84
    g.block(0, 20.93, w, 3.84, d + 0.025, 0.18, 0x697778)
    for (let i = 0; i < 23; i++) g.block(0, 21.03 + i * 0.17, w, 0.079, d + 0.12, 0.19, aluminium)
    for (let j = -1; j <= 1; j++) g.block(j * (w / 2 - 0.08), 20.74, 0.17, 4.23, d + 0.18, 0.32, pearl)
  }
  roof.block(0, 24.84, 15.12, 0.14, 10.04, 20.08, aluminium)
  for (let j = -6; j <= 6; j++) roof.block(j * 1.12, 24.97, 0.045, 0.047, 9.98, 19.96, steel)
  for (let u of [-4.43, 4.43]) {
    roof.block(u, 24.98, 1.13, 0.33, -6.4, 1.39, steel)
    roof.block(u, 25.29, 1.32, 0.11, -6.33, 1.53, cream)
  }
}

export function divisionStreet(scene, kit, helpers) {
  mitchell(kit, helpers)
  kit.flush()
  kinesiology(scene, kit, helpers)
  kit.flush()
  divisionLot(kit, helpers)
  kit.flush()
}
