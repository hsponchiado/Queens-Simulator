import { ground, randGen } from './map.js'
import { paint, batch } from './mesh.js'
import { trim, bronze, dark } from './facade.js'

// A full-height running-bond masonry panel. The gradient picks out the
// recessed edge even from the shady side of the street.
function limestone() {
  const random = randGen(68)
  return paint(
    512,
    (c) => {
      c.fillStyle = '#b6b2a8'
      c.fillRect(0, 0, 512, 2048)
      for (let row = 0; row < 160; row++)
        for (let j = -1; j < 7; j++) {
          const x = ((j + (row % 2) * 0.5) * 512) / 7,
            y = row * 12.8
          const grey = 218 + ((random() * 22) | 0)
          c.fillStyle = 'rgb(' + grey + ',' + (grey - 1) + ',' + (grey - 6) + ')'
          c.fillRect(x, y, 72.5, 11.9)
          c.fillStyle = '#ffffff59'
          c.fillRect(x, y, 72, 1.3)
        }
      const shadow = c.createLinearGradient(0, 0, 512, 0)
      shadow.addColorStop(0, '#ffffff23')
      shadow.addColorStop(0.42, '#6767750c')
      shadow.addColorStop(0.93, '#3a384674')
      shadow.addColorStop(1, '#2d2d3d9a')
      c.fillStyle = shadow
      c.fillRect(0, 0, 512, 2048)
      const soffit = c.createLinearGradient(0, 0, 0, 245)
      soffit.addColorStop(0, '#21222c88')
      soffit.addColorStop(1, '#24273400')
      c.fillStyle = soffit
      c.fillRect(0, 0, 512, 245)
    },
    2048,
  )
}

export function westWing(scene, kit, { doorway, footprint }) {
  const { facade, brick, panels, wall, solid, flush } = kit
  const y = ground(-20, -296)
  const f = facade(-19.78, y, -296.1, 0, 1),
    p = f.pt,
    folds = batch()
  const pale = 0xf7f5ef,
    graphite = 0x414952,
    aluminium = 0x848b92
  const lobby = 4.27,
    top = 18.41
  const left = -15.48,
    end = 15.34,
    apex = 2.06
  const step = 3.08,
    count = 8,
    stop = left + count * step
  // The ground floor is recessed. Its wedge of brick meets the raked underside of the overhang.
  f.block(0.53, -1.26, 29.3, 5.58, -0.34, 27.26, dark)
  f.curtain(0.13, -0.41, 28.96, 4.65, -0.31, 10, 1, 0x354449)
  f.block(4.01, -1.11, 12.37, 5.34, 0.18, 1.85, pale, brick)
  const a = p(-11.54, -0.68, 0.18),
    b = p(-2.17, -0.68, 0.18),
    c = p(-2.17, lobby, 0.18)
  brick.face([a, b, c], pale, [
    [0, 0],
    [2.34, 0],
    [2.34, 1.24],
  ])
  f.beam(-11.54, -0.68, -2.17, lobby, 0.22, 0.057, graphite)
  // Narrow north-facing windows sit between the projecting brick panels.
  for (let i = 0; i < count; i++) {
    const l = left + i * step,
      r = l + step
    const inset = 1.03
    folds.quad(p(l, lobby, apex), p(r, lobby, inset), p(r, top, inset), p(l, top, apex), 0xffffff)
    if (i > 0) {
      const g = facade(-19.78 - (apex + inset) / 2, y, -296.1 + l, -1, 0)
      g.block(0, lobby, apex - inset, top - lobby, 0.008, 0.21, 0x18293c)
      for (let j = 0; j < 3; j++) {
        g.window('kinPane', 0, lobby + j * 4.67, 0.93, 4.59, 0.018, 0x59636a)
        g.block(0, lobby + j * 4.67 + 3.1, 0.61, 0.043, 0.045, 0.08, 0xead5a5)
      }
    }
    f.block(l, lobby, 0.052, top - lobby, apex + 0.02, 0.085, 0xf8f4ea)
    // Shadowed soffits across the tapered reveals above and below each blade.
    for (const h of [lobby, top])
      solid.face([p(l, h, apex), p(r, h, inset), p(r, h, apex)], h === top ? 0x65686b : 0x888783)
  }
  const stone = limestone()
  folds.mesh(scene, stone)
  // Continue the same brick coursing around the last, wider, flush panel.
  const endWall = batch()
  for (let i = 0; i < 2; i++) {
    const a = stop + ((end - stop) * i) / 2,
      b = a + (end - stop) / 2
    endWall.quad(
      p(a, lobby, apex + 0.015),
      p(b, lobby, apex + 0.015),
      p(b, top, apex + 0.015),
      p(a, top, apex + 0.015),
      0xffffff,
      0.56,
      1,
    )
  }
  // Smaller running-bond courses on the base, including the ramped side.
  for (let i = 0; i < 4; i++) {
    const u = -2.175 + i * 3.09
    endWall.quad(
      p(u, -1, 0.19),
      p(u + 3.09, -1, 0.19),
      p(u + 3.09, 4.22, 0.19),
      p(u, 4.22, 0.19),
      0xfaf9f7,
      0.53,
      0.344,
    )
  }
  endWall.face([p(-11.54, -0.68, 0.196), p(-2.17, -0.68, 0.196), p(-2.17, lobby, 0.196)], 0xfaf9f7, [
    [0, 0],
    [0.65, 0],
    [0.65, 0.33],
  ])
  endWall.mesh(scene, stone)
  // End panel and dark, ribbed corner glazing facing the old wing.
  f.block((stop + end) / 2, lobby, end - stop, top - lobby, apex, 3.1, 0xfffdf9, brick)
  f.block((stop + end) / 2, lobby, 0.038, top - lobby, apex + 0.025, 0.05, 0xc6c3b8)
  f.block(-0.07, top, 30.98, 0.14, apex + 0.11, 3.22, graphite)
  f.block(-0.07, lobby - 0.17, 30.94, 0.17, apex + 0.05, 3.19, aluminium)
  f.block(0.79, lobby, 29.03, top - lobby, -0.15, 26.78, 0xeceae6, brick)
  const g = facade(-8.04, y, -280.65)
  g.block(0.3, -0.89, 26.7, 19.33, 0.05, 1.05, pale, brick)
  g.block(-11.49, -0.87, 4.48, 19.16, 0.13, 1.73, graphite)
  g.curtain(-11.49, -0.44, 4.4, 18.66, 0.17, 2, 3, graphite)
  for (let j = 0; j < 15; j++) g.block(-13.6 + 0.302 * j, lobby, 0.047, 14.12, 0.36, 0.063, 0x95a3a6)
  for (let v of [4.15, 9.22, 14.52]) g.block(-11.47, v, 4.53, 0.062, 0.391, 0.08, aluminium)
  g.block(-6.11, 0, 6.2, 18.36, 0.35, 1.19, pale, brick)
  g.block(-3.05, 0.29, 0.086, 17.96, 0.45, 0.38, bronze)
  // Glass infill between the concertina and the historic stone volume.
  const link = facade(-13.14, y, -277.24, 0, 1)
  link.block(0, -0.91, 6.45, 13.43, -0.16, 18.31, 0x334250)
  link.curtain(0, -0.31, 6.46, 12.66, -0.06, 3, 3, 0x243747)
  doorway(link, -0.56, -0.36, 3.52, 3.78, 0.11, 2)
  link.block(0, 12.32, 6.74, 0.21, 0.34, 18.74, dark)
  footprint(link, 0, 6.48, 0.18, -12.9)
  const old = facade(-12.39, y, -264.65, 0.083, 0.9965)
  old.block(0, -1.72, 18.47, 16.88, 0.36, 4.38, 0xd0c4a9, wall)
  for (let j = -2; j <= 2; j++) {
    for (let v of [1.19, 5.74, 10.25]) {
      old.window('casement', j * 3.58, v, 1.92, 2.65, 0.47)
      old.block(j * 3.58, v - 0.15, 2.13, 0.16, 0.7, 0.45, trim)
    }
  }
  for (let v of [0.64, 4.57, 14.88]) old.block(0, v, 18.86, 0.3, 0.63, 0.56, trim)
  old.block(0, 15.14, 18.89, 0.18, 0.79, 4.12, bronze)
  // Athlete’s Walk. The returns face west, so the brick blades read as an
  // uninterrupted wall when walking towards University Avenue.
  const north = facade(-6.35, y, -311.55, -1, 0)
  const q = north.pt
  const corner = 15.49,
    seam = 5.45,
    start = -9.35,
    recess = 0.94
  north.block(0.05, -1, 26.8, 5.27, -0.82, 3.68, dark)
  north.block(0.05, lobby, 26.8, top - lobby, -1.42, 3.71, pale, brick)
  north.block(-11.38, -1, 4.19, 19.41, 0.048, 4.3, pale, brick)
  north.block(-8.47, -1, 1.91, 5.24, -0.12, 2.5, pale, brick)
  footprint(north, -10.5, 5.98, 0.05, -2.3)
  const blades = batch(),
    glass = batch()
  blades.quad(
    q(-13.47, lobby, 0.064),
    q(start, lobby, 0.064),
    q(start, top, 0.064),
    q(-13.47, top, 0.064),
    0xffffff,
    0.64,
    1,
  )
  for (let i = 0; i < 4; i++) {
    const l = start + i * 3.7,
      r = l + 3.7
    blades.quad(q(l, lobby, -recess), q(r, lobby, 0), q(r, top, 0), q(l, top, -recess), 0xffffff)
    for (const h of [lobby, top]) solid.face([q(l, h, 0), q(l, h, -recess), q(r, h, 0)], graphite)
    const [x, , z] = q(l, 0, 0)
    const slot = facade(x, y, z, 0, 1)
    glass.quad(slot.pt(0, lobby), slot.pt(recess, lobby), slot.pt(recess, top), slot.pt(0, top), 0x87949e)
    for (const h of [8.91, 13.54]) slot.block(recess / 2, h, recess, 0.071, 0.04, 0.08, graphite)
    north.block(l, lobby, 0.115, top - lobby, 0.044, 0.17, pale, brick)
  }
  blades.mesh(scene, stone)
  // A continuous reflection across the corner panes, with darker lower
  // floors and bright interior light strips behind the mullions.
  const glazing = paint(
    768,
    (c) => {
      const tint = c.createLinearGradient(0, 0, 110, 1024)
      for (const [t, k] of [
        [0, '#2869ae'],
        [0.34, '#438ed1'],
        [0.48, '#294667'],
        [0.73, '#183954'],
        [1, '#52777c'],
      ])
        tint.addColorStop(t, k)
      c.fillStyle = tint
      c.fillRect(0, 0, 768, 1024)
      for (let i = 0; i < 14; i++) {
        const x = i * 56,
          h = 390 + 65 * Math.sin(i * 0.24)
        c.fillStyle = i % 2 ? '#1223345e' : '#a1c5d52d'
        c.fillRect(x, h, 43, 1024 - h)
        c.fillStyle = '#13213160'
        c.fillRect(x, h, 56, 40)
        c.fillRect(x, h + 275, 56, 22)
        c.fillStyle = '#f6e5ab69'
        c.fillRect(x + 4, 932, 33, 92)
      }
      for (let i = 0; i < 7; i++) {
        c.fillStyle = '#faf6dcb8'
        c.fillRect(i * 110 + 16, 261, 76, 6)
        c.fillRect(i * 110 + 26, 711, 48, 4)
      }
    },
    1024,
  )
  glass.quad(
    q(seam, lobby, 0.015),
    q(corner, lobby, 0.015),
    q(corner, top, 0.015),
    q(seam, top, 0.015),
    0xffffff,
  )
  const reflection = glass.mesh(scene, glazing)
  reflection.material.emissiveMap = glazing
  reflection.material.emissive.setHex(0x676767)
  for (let i = 0; i <= 7; i++)
    north.block(seam + (i * (corner - seam)) / 7, lobby, 0.069, top - lobby, 0.089, 0.14, 0x253341)
  north.block((corner + seam) / 2, 11.3, corner - seam, 0.055, 0.082, 0.1, graphite)
  for (const u of [seam, corner]) north.block(u, lobby, 0.17, top - lobby, 0.108, 0.3, pale, brick)
  north.block(1, top, 29.2, 0.16, 0.116, 3.82, aluminium)
  north.block(1, lobby - 0.18, 29.2, 0.18, 0.15, 3.8, graphite)
  north.curtain(2.95, -0.27, 20.98, 4.43, -0.74, 10, 1, 0x263335)
  for (let i = 0; i < 10; i++) {
    const u = -6.49 + i * 2.098
    north.window(i % 3 === 0 ? 'fire' : 'glass', u, 0.18, 1.97, 3.87, -0.54)
    north.block(u, 3.36, 1.23, 0.047, -0.49, 0.08, 0xffdfa4)
  }
  north.block(2.94, 3.16, 20.97, 0.088, -0.43, 0.28, 0x243237)
  north.block(13.47, -0.72, 0.19, 4.88, -0.39, 0.72, graphite)
  doorway(north, -4.73, 0.08, 4.39, 2.86, -0.3, 2, 0x202830)
  north.block(-0.31, 4.01, 15.09, 0.23, 1.28, 2.25, graphite)
  for (let u = -7; u < 7; u += 1.4) north.block(u, 3.98, 0.17, 0.042, 0.89, 0.19, trim)
  const letters = batch()
  letters.quad(q(-6.85, 3.47, 1.29), q(6.26, 3.47, 1.29), q(6.26, 4.06, 1.29), q(-6.85, 4.06, 1.29), 0xffffff)
  const fascia = letters.mesh(
    scene,
    paint(
      2048,
      (c) => {
        c.fillStyle = '#ffebce'
        c.textAlign = 'center'
        c.font = 'bold 86px Arial'
        c.fillText('THE KATHLEEN BEAUMONT HILL WING', 1024, 79, 2020)
      },
      96,
    ),
    { alphaTest: 0.45 },
  )
  fascia.castShadow = false
  fascia.material.emissive.setHex(0x6a5741)
  footprint(north, -4.73, 4.7, -0.12, -1.55)
  footprint(north, 3, 21, -0.62, -2.6)
  // Keep a clear route between the seat walls and the doors.
  for (const u of [-10.6, 0.42, 5.12, 9.82]) {
    const [x, , z] = q(u, 0, 1.2),
      v = ground(x, z) - y
    north.block(u, v - 0.23, 4.28, 0.38, 1.73, 1.17, 0x665749)
    for (let j = 0; j < 8; j++)
      solid.rod(
        ...q(u - 1.88 + j * 0.53, v + 0.12, 1.13),
        0.34,
        0.23 + 0.1 * (j % 3),
        j % 2 ? 0x536636 : 0x83843a,
        0.22,
        6,
      )
    north.block(u, v - 0.1, 3.09, 0.54, 2.28, 0.67, 0xdcd5c9)
    footprint(north, u, 4.29, 2.28, 0.55)
  }
  for (const u of [-11.2, 7.65, 12.76]) {
    const [x, , z] = q(u, 0, 3.38),
      v = ground(x, z) - y
    north.block(u, v - 0.17, 1.22, 0.21, 3.99, 1.22, graphite)
    solid.rod(x, y + v, z, 0.071, 3.67, 0x655143, 0.029)
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4
      const cx = x + 0.53 * Math.cos(a),
        cz = z + 0.53 * Math.sin(a),
        cy = y + v + 2.75 + i * 0.36
      solid.rod(cx, cy - 0.64, cz, 0.24, 0.65, i % 2 ? 0x617539 : 0x819348, 0.72, 6)
      solid.rod(cx, cy, cz, 0.72, 0.81, i % 2 ? 0x829b48 : 0xb0b953, 0.24, 6)
    }
    footprint(north, u, 0.22, 3.49, 3.27)
  }
  const rear = facade(7.19, y, -295.98, 0, -1)
  rear.block(0, -1, 30.97, 19.41, 0.11, 1.49, pale, brick)
  rear.curtain(1.31, -0.36, 24.42, 17.64, 0.19, 8, 4, bronze)
  // Roof coping, recessed plant room, skylights and the thin perimeter flashing.
  f.block(-0.03, 18.41, 31.14, 0.12, 2.16, 29.41, 0x767e84)
  for (let u of [-15.55, 15.45]) f.block(u, 18.51, 0.18, 0.19, 2.18, 29.43, aluminium)
  for (let d of [2.18, -27.02]) f.block(0, 18.5, 31.17, 0.17, d, 0.17, aluminium)
  f.block(-2, 18.48, 14.7, 2.42, -12.9, 9.26, 0xa8a8a3, panels)
  f.block(-2, 20.88, 14.95, 0.17, -12.78, 9.54, bronze)
  for (let u of [-6.86, -2.91, 1.04]) f.window('vent', u, 19.02, 3.28, 1.36, -12.75)
  for (let j = 0; j < 5; j++) {
    f.block(-10 + j * 4.32, 18.54, 3.2, 0.21, -5.28, 1.75, aluminium)
    f.block(-10 + j * 4.32, 18.74, 3.04, 0.05, -5.36, 1.61, 0x698797)
  }
  // Planter edge, pale benches and staggered handrails on the approach.
  for (const u of [-11, -6.84, -2.68, 1.48, 5.64, 9.8]) {
    const h = ground(-24.5, -296.1 + u) - y
    f.block(u, h - 0.18, 3.93, 0.45, 3.62, 1.12, 0x78716a)
    for (let j = 0; j < 6; j++) {
      const q = p(u - 1.52 + j * 0.6, h + 0.27, 3.09)
      solid.rod(...q, 0.44, 0.36 + 0.06 * (j % 3), j % 2 ? 0x586838 : 0x718348, 0.28, 7)
    }
    f.block(u, h - 0.07, 3.44, 0.55, 4.62, 0.72, 0xdedcd3)
  }
  footprint(f, -0.6, 24.33, 4.62, 2.5)
  for (let u of [13.7, 16.05, 18.4, 20.75]) {
    for (let d of [4.85, 7.72]) f.block(u, -0.64, 0.065, 1.38, d, 0.075, 0xe0ded7)
    f.block(u, 0.71, 0.069, 0.069, 7.75, 2.95, trim)
  }
  // A hydrant beside the last railing and slender saplings along the bench line.
  const [hx, , hz] = p(22.6, 0, 6.41),
    hy = ground(hx, hz)
  solid.rod(hx, hy, hz, 0.18, 0.7, 0xd89926, 0.16)
  solid.rod(hx, hy + 0.69, hz, 0.24, 0.12, 0x435361, 0.23)
  solid.rod(hx, hy + 0.8, hz, 0.21, 0.18, 0xffc439, 0.065)
  solid.cube(hx, hy + 0.56, hz, 0.47, 0.154, 0.58, 0xe2a220)
  solid.cube(hx - 0.24, hy + 0.56, hz, 0.053, 0.16, 0.16, bronze)
  for (let u of [-10.79, -1.72, 6.84, 19.46]) {
    const [x, , z] = p(u, 0, 5.06),
      v = ground(x, z) - y
    solid.rod(x, y + v, z, 0.074, 3.97, 0x604838, 0.021)
    for (let j = 0; j < 7; j++) {
      const a = v + 1.55 + j * 0.29,
        b = a + 0.59,
        r = (1 - j * 0.078) * (j % 2 ? 1 : -1)
      f.beam(u, a, u + r * 0.72, b, 5.06, 0.027, 0x574438)
      f.beam(u + r * 0.72, b, u + r * 0.98, b + 0.51, 5.06, 0.018, 0x574438)
      f.beam(u + r * 0.56, b - 0.14, u + r * 0.57, b + 0.39, 5.06, 0.013, 0x574438)
    }
  }
  for (let u of [-7.54, 4.97]) {
    const [x, , z] = p(u, 0, 6.11),
      v = ground(x, z)
    solid.rod(x, v - 0.1, z, 0.19, 1.11, bronze, 0.128)
    solid.rod(x, v + 0.85, z, 0.112, 4.68, dark, 0.068)
    solid.rod(x, v + 5.4, z, 0.14, 0.35, bronze, 0.26)
    solid.rod(x, v + 5.75, z, 0.233, 0.45, 0xfff7e5, 0.34)
    solid.rod(x, v + 6.2, z, 0.34, 0.31, 0xfff7e5, 0.095)
    solid.rod(x, v + 6.51, z, 0.06, 0.12, bronze, 0.02)
  }
  flush()
}
