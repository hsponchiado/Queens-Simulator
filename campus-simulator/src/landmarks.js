import { campusFronts } from './fronts.js'
import { ground, addBlock, box, staufferFront } from './map.js'
import { trim, sill, grey, cream, red, dark, tile, bronze } from './facade.js'
import { batch, paint } from './mesh.js'
const tau = Math.PI * 2
export function landmarks(scene, kit) {
  const { wall, solid, facade, panels, brick, roof, flags, front, flush } = kit
  const { cube, rod } = solid
  const east = (x, z, y = ground(x, z)) => facade(x, y, z, 0, -1)
  const west = (x, z, y = ground(x, z)) => facade(x, y, z, 0, 1)
  const south = (x, z, y = ground(x, z)) => facade(x, y, z)
  const north = (x, z, y = ground(x, z)) => facade(x, y, z, -1, 0)
  function sign(f, name, v, w, d, u = 0, style = false) {
    const letters = style === 'letters',
      navy = style === true
    const t = paint(
      1024,
      (c) => {
        c.fillStyle = navy ? '#102f55' : '#d6cebb'
        if (!letters) c.fillRect(0, 0, 1024, 128)
        c.font = letters ? 'bold 83px Arial' : 'bold 76px Georgia'
        c.fillStyle = letters ? '#fff8e8' : navy ? '#ffd164' : '#494644'
        c.textAlign = 'center'
        if (letters) {
          c.lineWidth = 6
          c.strokeStyle = '#34424a'
          c.strokeText(name, 512, 119, 990)
        }
        c.fillText(name, 512, letters ? 119 : 91, letters ? 990 : 955)
      },
      128,
    )
    const b = batch()
    b.quad(
      f.pt(u - w / 2, v, d),
      f.pt(u + w / 2, v, d),
      f.pt(u + w / 2, v + w / 8, d),
      f.pt(u - w / 2, v + w / 8, d),
      0xffffff,
    )
    b.mesh(scene, t, letters ? { alphaTest: 0.42 } : {}).castShadow = false
  }
  function dormers(f, count, spacing, y, d) {
    for (let j = 0; j < count; j++) {
      const u = (j - (count - 1) / 2) * spacing
      f.block(u, y, 1.95, 1.96, d, 3.2, grey, wall)
      f.window('sash', u, y + 0.16, 1.32, 1.59, d + 0.1)
      f.gable(u, y + 1.93, 2.17, 0.88, d + 0.12, 3.6, grey)
    }
  }
  function portal(f, u, v, d, w = 3.2, kind = 'wood') {
    f.block(u, v - 0.1, w + 0.88, w * 1.36, d + 0.17, 0.38, trim)
    f.window(kind, u, v, w, w * 1.33, d + 0.24)
    f.arcade(u, v + w * 0.74, w * 0.51, d + 0.31, 0.32, trim)
    for (let s of [-1, 1]) {
      f.block(u + s * w * 0.55, v, 0.3, w * 0.8, d + 0.4, 0.53, sill)
      f.block(u + s * w * 0.55, v + w * 0.72, 0.51, 0.26, d + 0.47, 0.63, trim)
    }
  }
  function ontario() {
    const f = west(-10.96, -62, 0)
    f.block(0, -1, 16.7, 15, 0.07, 1.55, grey, wall)
    for (let s of [-1, 1]) {
      const z = -62 + s * 10.45
      wall.rod(-10, -1, z, 3.09, 17.75, grey, 3.09)
      for (let j = 0; j < 8; j++) {
        const a = ((j + 0.5) * tau) / 8,
          face = facade(-10 - Math.cos(a) * 2.88, 0, z + Math.sin(a) * 2.88, Math.sin(a), Math.cos(a))
        for (let y of [5.46, 11.41]) face.window('narrow', 0, y, 1.01, 3.24)
        for (let j of [-1, 0, 1]) face.block(j * 0.71, 15.71, 0.32, 0.55, 0.12, 0.25, trim)
      }
      for (let y of [3.25, 10.6, 15.05, 16.42]) rod(-10, y, z, 3.21, 0.26, trim)
      rod(-10, 16.75, z, 3.49, 5.95, tile, 0.04)
      rod(-10, 22.55, z, 0.07, 1, dark)
      const end = west(-9.01, -62 + s * 17.88, 0)
      end.block(0, -0.52, 10.57, 14.55, 0.07, 1.5, grey, wall)
      end.gable(0, 14, 10.68, 5.84, 0.12, 23, grey)
      for (let j of [-1, 0, 1]) {
        end.window('sash', j * 2.87, 0.57, 1.85, 2.52)
        end.window('round', j * 2.87, 4.38, 1.89, 3.18)
        end.window('tall', j * 2.12, 9.57, 1.92, j === 0 ? 5.9 : 4.38)
      }
      end.block(0, 8.7, 10.4, 0.22, 0.24, 0.35, trim)
    }
    roof(3, 14.17, -62, 26.8, 44, 6.15, tile, 0.8)
    for (let s of [-1, 1])
      for (let i = 0; i < 4; i++) f.window('round', s * (1.8 + 1.62 * i), 10.16, 1.58, 2.8, 0.19)
    // An open arcade with a recessed door and two flights rising to the landing.
    for (let j = -1; j <= 1; j++) {
      let a = j * 5.27
      if (j) for (let i of [-1, 1]) f.window('tall', a + i * 0.96, 3.98, 1.78, 3.31, 0.14)
      else f.window('wood', a, 3.19, 3.12, 4.12, 0.16)
      f.arcade(a, 6, 2.37, 3.5, 0.33, trim)
      for (let i = 0; i < 22; i++) {
        const point = (t, top) =>
          f.pt(
            a + 2.67 * Math.cos((t * Math.PI) / 22),
            top ? 9.12 : 6 + 2.67 * Math.sin((t * Math.PI) / 22),
            3.41,
          )
        solid.quad(point(i, false), point(i + 1, false), point(i + 1, true), point(i, true), grey)
      }
    }
    for (let j of [-1.5, -0.5, 0.5, 1.5]) {
      f.block(j * 5.27, 0.1, 0.72, 5.97, 3.5, 1, grey, wall)
      f.block(j * 5.27, 5.6, 1.05, 0.44, 3.66, 1.29, trim)
    }
    f.block(0, 9.03, 16.87, 0.41, 3.81, 4, tile)
    f.block(0, 9, 16.84, 0.18, 3.88, 4.02, trim)
    f.block(0, -0.4, 5.62, 3.63, 5.52, 5.62, grey, wall)
    f.block(0, 3.19, 5.84, 1.09, 5.6, 0.56, grey, wall)
    f.block(0, 4.15, 6.04, 0.22, 5.73, 0.74, trim)
    f.window('wood', 0, 0.41, 2.32, 2.57, 5.61)
    for (let s of [-1, 1])
      for (let j = 0; j < 15; j++) {
        let u = s * (2.98 + j * 0.33),
          H = 0.42 + (2.8 * (15 - j)) / 15
        f.block(u, -0.54, 0.35, H + 0.54, 5.37, 3.44, sill)
        f.block(u, H, 0.36, 0.79, 5.56, 0.43, grey, wall)
        f.block(u, H + 0.78, 0.38, 0.14, 5.61, 0.52, trim)
      }
    addBlock(box(-14, -62, 5.3, 15.2))
  }
  function readingRoom(f, u) {
    const base = 11.45,
      width = 5.8,
      height = 8.2
    const spring = base + height * (1 - 139 / 376)
    f.window('readingRoom', u, base, width, height, 1.43)
    // Project the limestone mullions forward from the glass.
    for (let i = 1; i < 5; i++) {
      f.block(u + ((i - 2.5) * width) / 5, base, 0.15, i === 1 || i === 4 ? 6.55 : 7.7, 1.56, 0.19, trim)
    }
    for (const s of [-1, 1]) {
      // Follow the window atlas's quadratic head with a stepped stone surround.
      const arch = (t, offset, depth) =>
        f.pt(
          u + s * (width / 2 + offset) * (2 * t - t * t),
          spring + (base + height + offset - spring) * (1 - t) * (1 + t - (120 / 139) * t),
          depth,
        )
      for (const [inner, outer, depth, color] of [
        [-0.06, 0.06, 1.58, sill],
        [0.06, 0.42, 1.72, trim],
        [0.42, 0.5, 1.81, cream],
      ]) {
        f.block(
          u + (s * (width + inner + outer)) / 2,
          base,
          outer - inner,
          spring - base,
          depth,
          depth - 1.3,
          color,
        )
        for (let i = 0; i < 16; i++) {
          const a = i / 16,
            b = (i + 1) / 16
          solid.quad(
            arch(a, inner, depth),
            arch(b, inner, depth),
            arch(b, outer, depth),
            arch(a, outer, depth),
            color,
          )
          for (const edge of [inner, outer]) {
            solid.quad(
              arch(a, edge, 1.33),
              arch(b, edge, 1.33),
              arch(b, edge, depth),
              arch(a, edge, depth),
              sill,
            )
          }
        }
      }
      f.block(u + s * 5.14, spring - 0.12, 3.5, 0.17, 1.82, 0.55, sill)
      f.block(u + s * 5.93, 0, 1.12, 8.8, 2.12, 0.6, grey, wall)
      f.gable(u + s * 5.93, 8.8, 1.17, 0.94, 2.16, 0.56, grey, wall, trim)
    }
    f.block(u, base - 0.22, 6.6, 0.25, 1.94, 0.72, trim)
    f.block(u, base - 0.39, 6.37, 0.17, 1.73, 0.5, sill)
    f.block(u, 3.22, 13.8, 0.42, 1.51, 0.28, trim)
    for (let i = -2; i <= 2; i++) {
      f.window('sash', u + i * 1.23, 7.71, 1.19, 2.42, 1.46)
      f.window('casement', u + i * 2.29, 0.73, 0.96, 1.76, 1.44)
    }
    for (const v of [7.55, 10.12]) f.block(u, v, 6.5, 0.19, 1.7, 0.47, trim)
    for (const i of [-1.5, -0.5, 0.5, 1.5]) f.window('casement', u + i * 2.69, 4.04, 1.34, 2.36, 1.44)
    f.window('narrow', u, 21.17, 0.45, 1.25, 1.47)
    f.block(u, 24.04, 0.28, 0.72, 1.36, 0.42, trim)
    f.block(u, 24.7, 0.62, 0.13, 1.41, 0.54, bronze)
  }
  function douglas() {
    const y = ground(-8, -150),
      f = west(-8.37, -148, y)
    f.block(0, -2, 65.9, 19.92, 0.04, 2, 0xd4cbbd, wall)
    roof(6, y + 17.96, -148, 29.6, 66.93, 7.44, 0x777e78, 1)
    for (let s of [-1, 1]) {
      const u = s * 25.85
      f.block(u, -1.3, 13.83, 19.37, 1.32, 1.4, grey, wall)
      f.gable(u, 17.92, 13.84, 6.22, 1.35, 19, grey)
      if (s < 0) readingRoom(f, u)
      else
        for (let l = 0; l < 4; l++) {
          f.window('casement', u, 0.45 + l * 4.57, 4.85, 2.55, 1.45)
          f.block(u, 0.31 + l * 4.57, 5.24, 0.24, 1.58, 0.42, trim)
        }
      for (let k of [-1, 1]) f.block(u + k * 5.93, -0.71, 1, 19.42, 1.74, 1, grey, wall)
      const z = -148 + s * 17
      cube(6, y + 25.9, z, 1.71, 3, 1.69, 0x3e6457)
      rod(6, y + 27, z, 1.32, 2.16, 0x446856, 0.01, 4)
    }
    for (let j = -2; j <= 2; j++) {
      const u = j * 7.48
      for (let l = 0; l < 3; l++) {
        if (!j && l === 1) continue
        f.window('casement', u, l * 4.16 + 0.15, 4.57, l ? 2.92 : 1.95, 0.17)
        f.block(u, l * 4.16, 4.87, 0.21, 0.34, 0.43, trim)
      }
      f.window('lead', u, 12.24, 4.87, 5.06, 0.21)
      f.block(u, 12.1, 5.22, 0.24, 0.41, 0.5, trim)
      f.block(u, 7.68, 5.3, 0.3, 0.4, 0.55, sill)
    }
    for (let j = -2.5; j < 3; j++) {
      const u = j * 7.48
      f.block(u, -1.9, 1.38, 20.7, 1.02, 1.2, 0xe0d9cb, wall)
      for (let l of [3, 8, 12, 17.8]) f.block(u, l, 1.58, 0.24, 1.17, 1.31, trim)
      f.gable(u, 18.8, 1.66, 1.39, 1.06, 1.47, cream)
    }
    f.block(0, 1.4, 6.43, 5.78, 0.89, 1.22, grey, wall)
    portal(f, 0, 2.2, 1, 3.83)
    f.gable(0, 7.16, 6.6, 1.38, 1.1, 2.61, grey)
    f.stairs(0, -0.1, 5.52, 2.32, 1.17, 12)
    const g = north(6, -181, y)
    g.block(0, -2, 28.5, 19.94, 0.12, 2, grey, wall)
    g.gable(0, 17.87, 29.25, 7.59, 0.2, 4, grey)
    g.window('lead', 0, 10, 7.41, 10.23, 0.25)
    for (let j of [-1, 0, 1]) g.window('sash', j * 2.25, 6.2, 1.65, 2.58, 0.26)
    g.curtain(0, -0.66, 16, 5, 0.25)
    g.block(0, 4.02, 18, 0.29, 4, 4, 0x608080)
    for (let j of [-8, 8]) g.block(j, -0.5, 0.24, 4.6, 3.7, 0.3, dark)
  }
  function stauffer() {
    const x = -57.75,
      z = -240.74,
      y = ground(x, z)
    const cyan = 0x9ecdc8,
      stone = 0xe6ddc9
    // Round corner staircase and its three soaring stone standards.
    rod(x, y + 16.97, z, 8.87, 4.19, 0x637178, 8.87, 32)
    for (let i = 0; i < 32; i++) {
      let a = (i * tau) / 32
      const f = facade(x + 8.94 * Math.cos(a), y, z + 8.94 * Math.sin(a), Math.sin(a), -Math.cos(a))
      f.window('aqua', 0, 17.1, 1.79, 3.97, 0.02, 0x85b0a7)
      for (const h of [17.21, 18.43, 19.66]) f.block(0, h, 1.79, 0.065, 0.15, 0.25, bronze)
      f.block(0, 20.82, 1.84, 0.39, 0.22, 0.41, bronze)
    }
    for (let j = 0; j < 12; j++) {
      const a = Math.PI / 4 + (j * Math.PI) / 6,
        F = facade(x + 8.88 * Math.cos(a), y, z + 8.88 * Math.sin(a), Math.sin(a), -Math.cos(a))
      const mast = j % 3 === 0 || j === 2 || j === 10
      if (mast) {
        F.block(0, -1, 4.87, 19.5, 0.94, 2.12, stone, wall)
        F.block(0, 16.9, 1.89, 7.21, 1.12, 2, cream, wall)
        for (let k of [-1, 0, 1]) F.block(k * 0.59, 23.75, 0.19, 1.42, 1.14, 0.48, trim)
        for (const slit of [-1.08, 1.08]) {
          F.window('aqua', slit, 5.35, 0.81, 8.75, 1.01, 0x9dc7be)
          F.block(slit, 5.29, 0.92, 0.13, 1.19, 0.34, trim)
        }
        if (j <= 3) {
          F.window(j === 0 || j === 3 ? 'portal' : 'aqua', 0, 0.15, 3.92, 4.26, 1.11, 0xb2cfc5)
          F.block(0, 4.56, 4.71, 0.23, 1.33, 0.54, bronze)
        }
      } else {
        F.block(0, -0.8, 4.99, 18.23, 1.07, 3, dark)
        F.curtain(0, -0.59, 4.93, 18, 1.15, 2, 5, 0x778990)
      }
    }
    // Cantilevered circular glass awning, bronze struts and rim.
    for (let j = 0; j < 34; j++) {
      const P = (i, r, h) => [x + r * Math.cos((i * tau) / 34), y + h, z + r * Math.sin((i * tau) / 34)]
      solid.quad(P(j, 8, 4.64), P(j + 1, 8, 4.64), P(j + 1, 14.36, 5.06), P(j, 14.36, 5.06), cyan)
      solid.quad(P(j, 14.36, 5.06), P(j + 1, 14.36, 5.06), P(j + 1, 14.36, 4.79), P(j, 14.36, 4.79), bronze)
      solid.quad(P(j, 8, 4.65), P(j, 14.38, 5.14), P(j, 14.38, 4.61), P(j, 8, 4.14), dark)
    }
    for (let s of [-1, 1]) {
      const a = Math.PI / 4 + s * 0.52
      rod(x + 11.31 * Math.cos(a), y - 0.39, z + 11.31 * Math.sin(a), 0.25, 5.24, bronze)
    }
    addBlock(box(-51, -234, 6, 6))

    const { x: fx, z: fz, dx, dz } = staufferFront
    const f = facade(fx, y, fz, dx, dz)
    const length = 55,
      bays = 12,
      spacing = length / bays
    const limestone = 0xece2c9,
      rail = 0x4a5451,
      wood = 0x855842
    // The upper openings look through to a setback terrace and the main library.
    f.block(0, -1.9, length + 1.03, 7.25, -2.72, 7.9, limestone, wall)
    f.block(0, 4.48, length + 1.04, 1.76, 0.64, 6, limestone, wall)
    f.block(0, 10.42, length + 1.03, 1.19, 0.63, 3.38, limestone, wall)
    f.block(0, 11.58, length + 1.16, 0.105, 0.69, 3.47, trim)
    for (let i = 0; i <= bays; i++) {
      const u = i * spacing - length / 2
      f.block(u, -2.05, 1.22, 13.77, 1.14, 2.3, limestone, wall)
      f.block(u, 11.69, 1.25, 0.91, 1.17, 1.19, 0xd8cfb7, panels)
      addBlock(
        [
          [-0.61, 1.14],
          [0.61, 1.14],
          [0.61, -1.16],
          [-0.61, -1.16],
        ].map(([a, d]) => {
          const [x, , z] = f.pt(u + a, 0, d)
          return [x, z]
        }),
      )
      if (i === bays) break
      const center = u + spacing / 2
      const opening = spacing - 1.25
      for (const h of [6.32, 7.36]) f.block(center, h, opening, 0.066, 0.25, 0.065, rail)
      for (let j = 0; j < 14; j++)
        f.block(center + opening * ((j + 0.5) / 14 - 0.5), 6.24, 0.044, 1.19, 0.26, 0.05, rail)
      if (i < 3) {
        f.block(center, 0.04, opening + 0.8, 4.42, -2.61, 0.4, 0xcec3a7)
      } else {
        f.block(center, 0.08, opening + 0.04, 4.21, -2.59, 0.34, wood)
        for (const side of [-1, 1]) {
          f.window('aqua', center + side * 0.77, 0.27, 1.42, 2.66, -2.52, 0x8cbab1)
          f.block(center + side * 0.12, 1.25, 0.045, 0.55, -2.43, 0.1, trim)
        }
        f.window('aqua', center, 3.08, 2.93, 1.01, -2.52, 0x8cbab1)
      }
      if (i % 2 === 0) f.block(center, 5.16, 0.25, 0.58, 0.77, 0.18, cream)
    }
    // Low stone benches frame the tree beds along Union.
    for (const u of [-24, -10, 1, 12, 21]) {
      for (const leg of [-0.95, 0.95]) f.block(u + leg, -0.34, 0.2, 0.62, 3.1, 0.48, sill)
      f.block(u, 0.27, 2.54, 0.15, 3.23, 0.7, trim)
    }
    // Pale blank stone and narrow stair towers rise behind the open colonnade.
    f.block(1.5, 5.5, 34.8, 14.85, -8.4, 19.2, limestone, wall)
    f.block(1.5, 20.35, 34.94, 0.18, -8.31, 19.29, sill)
    for (const side of [-1, 1]) {
      const u = 1.5 + side * 17.9
      f.block(u, 5.95, 4.12, 18.39, -7.9, 5.1, limestone, wall)
      f.block(u, 24.34, 4.22, 0.13, -7.83, 5.21, bronze)
      f.window('aqua', u - side * 2.61, 11.5, 0.82, 8.71, -8.22, 0x8eb5ad)
      const p = (a, h) => f.pt(u + side * a, h, -8.44)
      solid.face([p(1.7, 11), p(7.8, 11), p(1.7, 18.1)], limestone)
    }
    const bay = 3.0
    const glassBays = [
      [-3, -7.18],
      [-1.98, -6.8],
      [-0.68, -6.62],
      [0.68, -6.62],
      [1.98, -6.8],
      [3, -7.18],
    ]
    for (let i = 0; i < glassBays.length - 1; i++) {
      const [a, ad] = glassBays[i],
        [b, bd] = glassBays[i + 1]
      const [x, , z] = f.pt(bay + (a + b) / 2, 0, (ad + bd) / 2)
      const wx = f.pt(bay + b, 0, bd),
        ax = f.pt(bay + a, 0, ad)
      const width = Math.hypot(wx[0] - ax[0], wx[2] - ax[2])
      const pane = facade(x, y, z, (wx[0] - ax[0]) / width, (wx[2] - ax[2]) / width)
      pane.block(0, 11.45, width + 0.03, 5.47, 0.006, 2.08, 0x50635e)
      pane.window('aqua', 0, 12.15, width + 0.03, 4.38, 0.02, 0x89b5ac)
      pane.block(-width / 2, 11.89, 0.083, 5.7, 0.12, 0.17, 0xb8c9c6)
      pane.block(0, 14.08, width, 0.08, 0.087, 0.13, rail)
    }
    for (let i = -3; i <= 3; i++) f.block(bay + i * 1.04, 19.39, 0.06, 2.55, -8.34, 0.07, 0xe8e7d8)
  }
  function goodes() {
    const y = ground(-191, -208),
      f = facade(-191.1, y, -206.42, 0.997, -0.073)
    const terracotta = 0xbf5839
    roof(-192, y + 12.74, -236, 24, 58, 5.28, tile, 0.74)
    f.block(0, -1.74, 22.38, 14.65, 0.14, 4, terracotta, brick)
    f.block(0, -1.8, 22.7, 3.21, 0.3, 4, grey, wall)
    f.block(0, 12.43, 22.86, 0.52, 0.39, 2.5, 0x983e28)
    function schoolBay(g, u, d) {
      g.window('sash', u, 2.07, 1.47, 3.79, d)
      g.window('tall', u, 7.34, 1.54, 4.31, d)
      g.window('black', u, 0.15, 1.14, 0.94, d + 0.17)
      for (const v of [1.93, 7.18]) g.block(u, v, 1.76, 0.16, d + 0.18, 0.38, trim)
      for (let j = 0; j < 15; j++) {
        const t = (Math.PI * j) / 15
        g.beam(
          u + 0.9 * Math.cos(t),
          10.86 + 0.9 * Math.sin(t),
          u + 0.9 * Math.cos(t + 0.195),
          10.86 + 0.9 * Math.sin(t + 0.195),
          d + 0.055,
          0.107,
          j % 2 ? 0x95452d : 0xb65935,
        )
      }
    }
    function pediment(g, u, d) {
      g.gable(u, 12.81, 7.6, 2.28, d, 7, red, brick)
      for (const side of [-1, 1]) g.beam(u + side * 3.8, 12.83, u, 15.09, d + 0.19, 0.17, 0x903622)
      for (let j = -4; j <= 4; j++) {
        const t = 0.29 * j
        g.beam(
          u + 0.46 * Math.sin(t),
          12.86 + 0.46 * Math.cos(t),
          u + 1.64 * Math.sin(t),
          12.86 + 1.64 * Math.cos(t),
          d + 0.16,
          0.083,
          0xc78b64,
        )
      }
      g.block(u, 12.66, 7.91, 0.28, d + 0.25, 0.59, 0x963c27)
    }
    for (const i of [-1, 1]) {
      const u = i * 7.52
      pediment(f, u, 0.47)
      for (let j = -1; j <= 1; j++) schoolBay(f, u + 1.99 * j, 0.29)
    }
    for (let j = -21; j <= 21; j++) f.block(j * 0.51, 12.09, 0.23, 0.36, 0.36, 0.3, 0x9b452b)
    f.block(0, 6.59, 22.4, 0.21, 0.28, 0.18, 0x9a452e)
    // Red schoolhouse tower, four pointed corner pinnacles, pyramidal slate roof.
    const X = -191.09,
      Z = -210.25
    brick.cube(X, y + 11.13, Z, 8.06, 25.12, 8.3, red)
    roof(X, y + 23.69, Z, 8.46, 8.7, 8.5, 0x403942, 0)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      const g = facade(X + Math.sin(a) * 4.18, y, Z + Math.cos(a) * 4.18, Math.cos(a), -Math.sin(a))
      g.gable(0, 23.52, 7.81, 5.02, 0.08, 3.65, terracotta, brick)
      for (let k of [-1, 0, 1]) {
        g.window('tall', k * 1.88, 7.9, 1.61, 4.1, 0.1)
        g.window('round', k * 1.91, 13.45, 1.72, 4.12, 0.1)
        g.window('louver', k * 1.38, 22.06, 1.2, 3.51, 0.16)
      }
      g.arcade(0, 15.6, 2.82, 0.25, 0.27, trim)
      for (let v of [6.8, 12.62, 20.75]) g.block(0, v, 8.44, 0.25, 0.22, 0.57, 0x923e32)
      const [A, , B] = g.pt(3.67, 0, -0.5)
      brick.cube(A, y + 22.29, B, 0.87, 5.13, 0.87, terracotta)
      rod(A, y + 24.8, B, 0.74, 2.67, dark, 0.02, 4)
    }
    const entry = south(X, -206.04, y)
    portal(entry, 0, 1.23, 0.22, 3.67)
    entry.stairs(0, 0, 4.98, 1.22, 0.47)
    for (let j of [-1, 1]) {
      const g = facade(X + j * 11.35, y, -222.9, 0, -j)
      g.block(0, -1.1, 28.4, 13.92, 0.63, 3.34, terracotta, brick)
      g.block(0, -1.4, 28.6, 2.85, 0.8, 2.33, grey, wall)
      for (const u of [-11.8, -8.9, -6, -2.9, 0, 2.9, 6, 8.9, 11.8]) schoolBay(g, u, 0.88)
      for (const u of [-8.9, 8.9]) pediment(g, u, 1)
      for (const v of [6.56, 12.62]) g.block(0, v, 28.65, 0.24, 1.02, 0.61, 0x953b29)
      for (let k = -26; k <= 26; k++) g.block(k * 0.53, 12.11, 0.24, 0.47, 0.92, 0.34, 0xa44e32)
    }
    // West court: two-storey glazed link beneath the projecting metal roof.
    const g = facade(-222.15, y, -221.13, 0.998, -0.057)
    g.block(0, -1, 37.4, 13.86, 0.14, 3.81, dark)
    for (let j = 0; j < 9; j++) {
      const u = -5.2 + (j + 0.5) * 2.64
      for (let v of [0, 4.55]) {
        g.window(j % 3 === 1 ? 'opal' : 'fire', u, v, 2.63, v ? 7.78 : 4.54, 0.25)
        g.block(u, v + 3.37, 1.28, 0.064, 0.32, 0.07, 0xffedbe)
      }
      g.block(u - 1.32, 0, 0.091, 12.42, 0.45, 0.23, bronze)
    }
    g.block(6.51, 4.46, 23.68, 0.18, 0.74, 0.95, trim)
    g.block(6.51, 5.48, 23.68, 0.069, 0.36, 0.14, bronze)
    for (let i = 0; i < 38; i++) g.block(i * 0.62 - 5.1, 4.53, 0.036, 1, 0.35, 0.08, dark)
    g.block(0, 12.49, 38.7, 0.74, 1.85, 4.8, sill)
    for (let i = -7; i <= 7; i++) g.block(6.5 + i * 1.57, 12.37, 0.11, 0.15, 1.81, 2, bronze)
    g.block(-11.91, -1, 13.42, 14.33, 2.03, 6, grey, wall)
    for (const u of [-16.6, -11.9, -7.2]) {
      g.curtain(u, 0.37, 2.79, 11.9, 2.09, 2, 3, sill)
      g.block(u, 4.15, 2.86, 0.91, 2.37, 0.36, bronze)
    }
    g.window('portal', 14.7, 0, 4.18, 3.94, 0.51)
    g.block(14.7, 3.99, 5.58, 0.33, 2.54, 2.56, bronze)
    sign(g, 'GOODES HALL', 4.24, 4.61, 2.52, 14.7, true)
    addBlock(box(-234, -221, 13.4, 5.7))
    addBlock(box(-214, -222, 23.8, 3.1))
    // Low silver pickets along the Union Street edge, with a gap for the walk.
    const fence = facade(-223, ground(-223, -192), -192, 0.97, -0.243)
    for (const v of [0.34, 0.89]) fence.block(0, v, 32, 0.056, 0.03, 0.07, 0x909da2)
    for (let j = -48; j <= 48; j++) {
      const post = j % 6 === 0
      fence.block(j / 3, -0.55, post ? 0.11 : 0.047, post ? 1.78 : 1.61, 0.07, post ? 0.13 : 0.05, 0xa7b2b4)
    }
    addBlock(
      [
        [-16, -0.08],
        [16, -0.08],
        [16, 0.08],
        [-16, 0.08],
      ].map(([u, d]) => {
        const [x, , z] = fence.pt(u, 0, d)
        return [x, z]
      }),
    )
    addBlock(box(X, -206.4, 8, 0.83))
  }
  ontario()
  douglas()
  stauffer()
  goodes()
  flush()
  function theological() {
    const y = ground(130, 52),
      f = south(129.5, 53.18, y)
    f.block(0, -2, 49.7, 16.5, 0.01, 3.15, grey, wall)
    roof(129.6, y + 14.62, 42.9, 50.6, 21.2, 6.79, tile, 0.9)
    for (let l of [1.67, 6.83, 13.65]) f.block(0, l, 50, 0.23, 0.29, 0.42, trim)
    for (let s of [-1, 1]) {
      let u = s * 19.36
      f.block(u, -1.8, 10.85, 16.25, 1.14, 2.74, grey, wall)
      f.gable(u, 14.4, 11.24, 5.38, 1.22, 19.3, grey)
      for (let j of [-1, 0, 1]) {
        f.window('sash', u + j * 2.3, 2.18, 1.74, 3.85, 1.25)
        f.window('tall', u + j * 2.41, 7.66, j ? 1.96 : 2.78, j ? 4.28 : 5.63, 1.26)
        f.window('narrow', u + j * 1.61, 14.21, 1.08, j ? 1.74 : 2.76, 1.31)
      }
      for (let j = 0; j < 3; j++) {
        const a = s * (5.39 + j * 3.35)
        f.window('sash', a, 2.26, 1.76, 3.61)
        f.window('round', a, 7.66, 2.52, 4.69)
        f.arcade(a, 11.05, 1.35, 0.23, 0.24, trim)
      }
      for (let j = 0; j < 13; j++) f.block(s * (3.82 + j * 0.77), 13.21, 0.43, 0.45, 0.32, 0.49, trim)
      for (let k of [-1, 1]) f.block(u + k * 5.32, -0.4, 0.69, 15.4, 1.45, 1.64, grey, wall)
      cube(129.5 + u, y + 19.88, 54.4, 0.37, 1.26, 0.4, trim)
    }
    dormers(f, 4, 5.6, 14.49, -1.59)
    const x = 129.5,
      z = 50.49
    wall.cube(x, y + 11.1, z, 7.18, 25.82, 7.68, grey)
    for (let l of [1.64, 6.75, 13.61, 17.71, 23.78]) cube(x, y + l, z, 7.8, 0.32, 8.09, trim)
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4,
        F = facade(x + Math.sin(a) * 3.87, y, z + Math.cos(a) * 3.87, Math.cos(a), -Math.sin(a))
      for (let j of [-1, 0, 1]) F.window('narrow', j * 1.48, 14.5, 1.27, 2.86, 0.12)
      F.window('louver', 0, 18.45, 3.8, 5.31, 0.23)
      F.arcade(0, 21.9, 2.11, 0.27, 0.32, trim)
      F.gable(0, 23.87, 6.97, 2.42, 0.23, 2.65, grey)
      let [X, , Z] = F.pt(3.27, 0, -0.59)
      wall.cube(X, y + 21.38, Z, 1.04, 8.17, 1.04, grey)
      rod(X, y + 25.43, Z, 0.89, 1.79, tile, 0, 4)
    }
    roof(x, y + 24, z, 6.31, 6.28, 3.48, tile, 0)
    rod(x, y + 27.32, z, 0.061, 3.49, bronze)
    for (let s of [-1, 1]) f.window('tall', s * 1.02, 7.88, 1.93, 4.81, 1.27)
    portal(f, 0, 0.74, 1.31, 3.91)
    f.stairs(0, -0.31, 5.76, 1.1, 1.56)
    // Polygonal west apse, buttresses between the windows.
    for (let i = -2; i <= 2; i++) {
      const a = (i * Math.PI) / 6,
        F = facade(112 - 12.5 * Math.cos(a), y, 40 + 12.5 * Math.sin(a), Math.sin(a), Math.cos(a))
      F.block(0, -2, 6.81, 16.46, 0.13, 3, grey, wall)
      F.block(0, 6.79, 6.93, 0.24, 0.42, 0.52, trim)
      F.window('tall', 0, 7.61, 2.86, 5.34, 0.23)
      F.window('sash', 0, 1.95, 2.37, 3.96, 0.22)
      F.block(-3.26, 0, 0.77, 14.83, 0.78, 1.37, grey, wall)
      F.gable(0, 14.34, 6.89, 2.51, 0.19, 4.22, grey)
    }
    rod(112, y + 14.49, 40, 12.78, 5.53, tile, 0.11, 12)
    addBlock(box(129.5, 53, 49, 2.3))
  }
  function summerhill() {
    const y = ground(213, 17),
      x = 213.55,
      z = 8.72
    const ivory = 0xfffceb,
      butter = 0xffedc3,
      shutter = 0x3c4840
    const f = south(x, 17.8, y)
    // Two shallow flanking wings behind the rounded portico.
    for (let s of [-1, 1]) {
      const u = s * 18
      f.block(u, -2, 16.85, 11.87, -14.21, 9.1, butter, wall)
      f.block(u, 9.61, 17.9, 0.55, -13.74, 11.1, ivory)
      roof(x + u, y + 10.2, -2, 18.65, 12.91, 2.01, 0x515357)
      for (let i of [-1, 0, 1])
        for (let l of [2.01, 5.84]) {
          const a = u + i * 4.9
          f.window('sash', a, l, 2.06, 2.39, -14.11)
          for (let k of [-1, 1]) f.block(a + k * 1.31, l, 0.53, 2.4, -14.06, 0.19, shutter)
        }
      wall.cube(x + s * 7.1, y + 11.18, 3, 1.89, 3.9, 1.71, butter)
      cube(x + s * 7.1, y + 13.14, 3, 2.07, 0.31, 1.92, sill)
    }
    roof(x, y + 10.04, 4.1, 23.14, 23.44, 2.49, 0x4d5558)
    // The curved wall sits behind a separate white colonnade and balustrade.
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.282,
        F = facade(x + 9.24 * Math.sin(a), y, z + 9.24 * Math.cos(a), Math.cos(a), -Math.sin(a))
      F.block(0, -1.6, 2.69, 11.53, 0, 2.2, butter, wall)
      F.block(0, 9.69, 2.91, 0.46, 0.47, 0.65, ivory)
      if (j % 2 === 0 && j !== 0)
        for (let l of [2.11, 6.41]) {
          F.window('sash', 0, l, 1.84, 2.25, 0.1)
          for (let s of [-1, 1]) F.block(s * 1.08, l, 0.29, 2.32, 0.13, 0.24, shutter)
        }
    }
    f.window('fan', 0, 1.8, 2.89, 3.99, 0.35)
    f.window('round', 0, 6.64, 2.92, 2.41, 0.33)
    for (let i = 0; i < 32; i++) {
      const P = (j, r, h) => {
        const a = (j / 32 - 0.5) * 2.7
        return [x + r * Math.sin(a), y + h, z + r * Math.cos(a)]
      }
      solid.quad(P(i, 8, 1.91), P(i, 12.2, 1.91), P(i + 1, 12.2, 1.91), P(i + 1, 8, 1.91), sill)
      for (let h of [9.1, 9.53])
        solid.quad(P(i, 8, h), P(i, 12.38, h), P(i + 1, 12.38, h), P(i + 1, 8, h), ivory)
      for (let [h, H, r, k] of [
        [0, 1.71, 12.1, 0xaba595],
        [1.68, 1.94, 12.24, ivory],
        [9.11, 9.61, 12.34, ivory],
        [9.61, 9.78, 12.47, bronze],
      ]) {
        solid.quad(P(i, r, h), P(i, r, H), P(i + 1, r, H), P(i + 1, r, h), k)
      }
      if (i < 14 || i >= 18) {
        solid.quad(P(i, 12, 2.99), P(i, 12, 3.16), P(i + 1, 12, 3.16), P(i + 1, 12, 2.99), ivory)
        for (let j = 0; j < 4; j++) {
          let [X, Y, Z] = P(i + j / 4, 12, 1.91)
          rod(X, Y, Z, 0.072, 1.14, ivory, 0.049, 5)
        }
      }
    }
    for (let j of [-3, -2, -1, 1, 2, 3]) {
      const a = Math.sign(j) * (0.21 + (Math.abs(j) - 1) * 0.43),
        X = x + 11.68 * Math.sin(a),
        Z = z + 11.68 * Math.cos(a)
      rod(X, y + 1.85, Z, 0.271, 7.34, ivory, 0.197, 14)
      for (let l of [1.96, 8.85]) rod(X, y + l, Z, 0.37, 0.28, ivory, 0.34)
    }
    f.stairs(0, -0.19, 3.76, 2.15, 2.99, 12)
    for (let s of [-1, 1]) {
      for (let j = 0; j <= 12; j++)
        f.block(s * 1.97, 2.38 - j * 0.18, 0.12, 1.07, 3.14 + j * 0.32, 0.13, ivory)

      solid.quad(
        f.pt(s * 1.97, 3.47, 3.07),
        f.pt(s * 1.97, 3.33, 3.07),
        f.pt(s * 1.97, 1.17, 7.06),
        f.pt(s * 1.97, 1.34, 7.06),
        ivory,
      )
    }
    addBlock(box(x, 19.1, 11, 3.54))
  }
  function kingston() {
    const y = ground(25, 53),
      f = south(25.48, 54.43, y)
    f.block(0, -1.77, 51.85, 15.54, -1.96, 3, grey, wall)
    roof(25.48, y + 13.8, 41.2, 52.42, 24.48, 6.85, 0x505967, 0.8)
    for (let s of [-1, 1]) {
      const u = s * 20.34
      f.block(u, -1.74, 11.64, 15.55, 0.11, 3.89, grey, wall)
      f.gable(u, 13.71, 11.94, 5.85, 0.17, 23.49, grey)
      for (let i = -1; i <= 1; i++) {
        f.window('casement', u + i * 2.69, 1.72, 2.09, 4.31, 0.24)
        f.window('round', u + i * 2.69, 8.32, 2.3, i ? 3.96 : 5.32, 0.24)
      }
      f.block(u, 6.76, 11.87, 0.22, 0.43, 0.66, trim)
      for (let j = 0; j < 3; j++)
        for (let l of [2.17, 8.12]) {
          f.window('casement', s * (5.2 + j * 3.43), l, 2.14, 3.52, -1.78)
        }
    }
    dormers(f, 6, 4.25, 13.7, -3.38)
    f.block(0, 0.12, 8.72, 9, -0.54, 1.6, grey, wall)
    f.arcade(0, 4.25, 3.34, -0.23, 0.57, trim)
    f.window('fan', 0, 1.11, 6.62, 6.64, -0.38)
    f.stairs(0, -0.18, 7.92, 1.29, -0.48)
    f.window('casement', 0, 9.25, 4.47, 3.89, -1.72)
    const w = west(-0.86, 42.48, y)
    w.block(0, -1.4, 21.74, 14.94, 0.14, 2.3, grey, wall)
    for (let i = -2; i <= 2; i++) for (let l of [2.05, 7.74]) w.window('round', i * 3.96, l, 2.41, 3.83, 0.29)
    dormers(w, 4, 4.72, 13.52, -1.4)
    roof(3, y + 13.74, 27.61, 26, 14, 4)
  }
  theological()
  summerhill()
  kingston()
  flush()
  function avenue() {
    const rich = east(-56.64, -91.08)
    rich.block(0, -2, 33.89, 14.15, 0.11, 2, cream, wall)
    for (let i of [-3, -2, -1, 1, 2, 3])
      for (let l of [1, 4.77, 8.69]) rich.window('casement', i * 4.62, l, 2.39, 2.31, 0.31)
    rich.block(0, -1.5, 12.71, 14.53, 1.09, 2.8, cream, wall)
    rich.gable(0, 12.98, 12.81, 4.36, 1.17, 13, cream)
    rich.block(0, 6.16, 4.18, 5.65, 2.12, 2, trim)
    rich.window('casement', 0, 6.96, 3.84, 4.22, 2.31)
    for (let s of [-1, 1]) for (let l of [2.5, 7.71]) rich.window('casement', s * 4.37, l, 2.24, 3.32, 1.24)
    portal(rich, 0, 1.52, 1.1, 3.1)
    rich.stairs(0, -0.17, 5.48, 1.69, 1.53)
    sign(rich, 'RICHARDSON HALL', 5.36, 5.48, 1.68)
    const dun = east(-59.18, -164.44)
    dun.block(0, -2, 48.83, 18, 0.18, 2, cream, wall)
    for (let j = -5; j <= 5; j++)
      if (j)
        for (let l = 0; l < 4; l++)
          dun.window('sash', Math.sign(j) * (1.83 + 4.02 * Math.abs(j)), l * 3.88 + 0.57, 1.88, 2.51, 0.24)
    dun.block(0, -1, 7.38, 16.47, 0.4, 0.62, cream, wall)
    dun.curtain(0, 4.93, 3.77, 8.27, 0.5, 2, 3, trim)
    dun.window('portal', 0, 1.49, 3.87, 3.32, 0.75)
    dun.block(0, 4.62, 6.37, 0.35, 1.68, 1.8, sill)
    dun.stairs(0, -0.18, 7.36, 1.68, 0.84)
    sign(dun, 'DUNNING HALL', 13.72, 6.48, 0.59)
  }
  campusFronts(scene, kit, sign)
  avenue()
  flush()
}
