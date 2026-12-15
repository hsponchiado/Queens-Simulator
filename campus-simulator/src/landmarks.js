import { ground, addBlock, box } from './map.js'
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
  function sign(f, name, v, w, d, u = 0, navy = false) {
    const t = paint(
      1024,
      (c) => {
        c.fillStyle = navy ? '#102f55' : '#d6cebb'
        c.fillRect(0, 0, 1024, 128)
        c.font = 'bold 76px Georgia'
        c.fillStyle = navy ? '#ffd164' : '#494644'
        c.textAlign = 'center'
        c.fillText(name, 512, 91, 955)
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
    b.mesh(scene, t).castShadow = false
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
  function douglas() {
    const y = ground(-8, -150),
      f = west(-8.37, -148, y)
    f.block(0, -2, 65.9, 19.92, 0.04, 2, 0xd4cbbd, wall)
    roof(6, y + 17.96, -148, 29.6, 66.93, 7.44, 0x777e78, 1)
    for (let s of [-1, 1]) {
      const u = s * 25.85
      f.block(u, -1.3, 13.83, 19.37, 1.32, 1.4, grey, wall)
      f.gable(u, 17.92, 13.84, 6.22, 1.35, 19, grey)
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
    const cyan = 0x76aca7,
      stone = 0xe6ddc9
    // Round corner staircase and its three soaring stone standards.
    rod(x, y + 16.97, z, 8.87, 4.19, 0x637178, 8.87, 32)
    for (let i = 0; i < 32; i++) {
      let a = (i * tau) / 32
      const f = facade(x + 8.94 * Math.cos(a), y, z + 8.94 * Math.sin(a), Math.sin(a), -Math.cos(a))
      f.window('aqua', 0, 17.1, 1.79, 3.97, 0.02)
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
        if (!j) {
          F.block(0, 5.18, 5.46, 12.8, 1.38, 2.13, stone, wall)
          F.window('portal', 0, 0.11, 3.61, 4.62, 1.09)
          F.block(0, 4.53, 4.71, 0.26, 1.33, 0.54, bronze)
          const a = F.pt(0, 6.13, 1.52)
          front(flags, ...a, 3.71, 10.5, Math.PI * 0.75)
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
    for (const [f, len] of [
      [east(-59.45, -281, y), 64],
      [facade(-92.4, y, -232.4, 0.969, -0.247), 53],
    ]) {
      const n = Math.round(len / 6.38),
        w = len / n
      f.block(0, -2, len, 19.29, 0.37, 3.7, stone, wall)
      f.block(0, 15.13, len, 3.4, -0.04, 3.9, 0x647178, panels)
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) * w - len / 2
        f.window('glass', u, 0.1, w - 1.5, 4.51, 0.54)
        f.window('glass', u, 9.19, w - 2.55, 4.44, 0.54)
        f.block(u, 4.69, w - 0.41, 0.37, 0.69, 0.38, trim)
        f.block(u, 5.06, 0.23, 4.17, 0.69, 0.37, dark)
        f.block(u - w / 2, -1, 1.2, 18.92, 1.67, 2.88, stone, wall)
        f.block(u - w / 2, 17.78, 1.28, 0.21, 1.72, 2.99, trim)
      }
    }
  }
  function goodes() {
    const y = ground(-191, -208),
      f = facade(-191.1, y, -206.42, 0.997, -0.073)
    const terracotta = 0xbf5839
    roof(-192, y + 12.74, -236, 24, 58, 5.28, tile, 0.74)
    f.block(0, -1.74, 22.38, 14.65, 0.14, 4, terracotta, brick)
    f.block(0, -1.8, 22.7, 3.21, 0.3, 4, grey, wall)
    f.block(0, 12.43, 22.86, 0.52, 0.39, 2.5, 0x983e28)
    for (let i of [-1, 1]) {
      const u = i * 7.52
      f.gable(u, 12.81, 7.6, 2.72, 0.47, 10, red, brick)
      for (let j = -1; j <= 1; j++) {
        f.window('round', u + 1.99 * j, 2.13, 1.59, 3.91, 0.29)
        f.window('tall', u + 1.99 * j, 7.61, 1.59, 4.18, 0.29)
      }
    }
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
      g.block(0, -1.1, 28.4, 13.92, 0.63, 3.34, red, brick)
      for (let i = -3; i <= 3; i++)
        for (let k of [2.05, 7.48]) g.window('tall', i * 3.74, k, 1.83, 4.15, 0.79)
      g.block(0, -1.4, 28.6, 2.85, 0.8, 2.33, grey, wall)
    }
    const g = facade(-222.15, y, -221.13, 0.998, -0.057)
    g.block(0, -1, 37.4, 13.86, 0.14, 3.81, dark)
    g.curtain(0, 0, 36.8, 12.41, 0.19, 11, 3)
    g.block(0, 12.49, 38.7, 0.74, 1.85, 4.8, sill)
    g.block(0, 4.14, 36.9, 0.2, 0.95, 1.2, trim)
    g.window('portal', 12, 0.08, 4.18, 3.91, 0.42)
    sign(g, 'GOODES HALL', 4.44, 7.61, 1.26, 12, true)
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
  function mitchell() {
    const y = ground(73, -220),
      f = facade(73.96, y, -219.14, 0.998, 0.06)
    // The old Physical Education Centre is retained between the glazed additions.
    f.block(0, -2, 33.6, 16.84, 0.18, 4.4, grey, wall)
    f.block(0, -1.27, 33.66, 1.96, 0.28, 3, 0x989189, wall)
    f.block(0, 14.28, 34.13, 0.56, 0.42, 3.3, bronze)
    for (let i = -2; i <= 2; i++) {
      const u = i * 6.35
      f.window('loft', u, 6.2, 3.53, 7.24, 0.27)
      f.block(u, 6.08, 3.87, 0.19, 0.49, 0.41, trim)
      if (i) for (let k of [-1, 0, 1]) f.window('sash', u + k * 1.08, 1.31, 1.02, 2.38, 0.3)
      f.block(u + 2.91, 0.31, 0.41, 14.12, 0.33, 0.44, sill)
    }
    portal(f, 0, 0.09, 0.4, 3.27)
    f.gable(0, 4.94, 6.16, 1.58, 0.91, 2.02, grey)
    sign(f, 'MITCHELL HALL', 4.24, 5.13, 0.93)
    roof(74, y + 14.8, -225.4, 34.1, 13, 4.09, tile, 1)
    for (let s of [-1, 1]) {
      const [X, , Z] = f.pt(s * 16.41, 0, 0.59)
      wall.rod(X, y - 1.55, Z, 1.47, 17.26, grey)
      rod(X, y + 15.58, Z, 1.59, 2.03, sill, 0.18)
      for (let h of [1.04, 10.29, 14.32]) rod(X, y + h, Z, 1.55, 0.31, trim)
      const g = facade(s === 1 ? 98.44 : 51.47, y, s === 1 ? -222.69 : -227.04, 0.998, 0.059)
      const w = s === 1 ? 17.39 : 12.19
      g.block(0, -1.4, w, 18.19, 0.51, 5.27, 0x314958, panels)
      g.curtain(0, -0.62, w, 17.51, 0.6, Math.round(w / 2.5), 3, 0x3d626d)
      g.block(0, 16.84, w + 0.49, 0.26, 1.21, 4.26, dark)
      g.window('portal', 0, -0.24, 4.18, 3.75, 0.95)
      g.block(0, 3.53, 7, 0.22, 2.61, 2.1, 0x866249)
    }
    addBlock(box(74, -220, 32, 3))
  }
  function jduc() {
    const y = ground(-4, -232),
      f = facade(-3.42, y, -229.04, 0.997, 0.075)
    f.block(0, -1.3, 22, 18.4, 0.51, 3.36, dark)
    f.curtain(0, -0.18, 21.85, 17.34, 0.58, 8, 4)
    for (let j = 0; j <= 6; j++) f.block(-9.7 + j * 3.44, 4.25, 0.51, 13.26, 2.69, 2.48, 0xe3e2df)
    f.block(0.54, 17.32, 21.29, 0.31, 2.74, 3.28, 0xf1f0ed)
    f.block(0, 4.01, 23, 0.33, 3.16, 4.26, sill)
    const g = facade(-13.96, y, -244.47, 0.076, -0.997)
    g.block(0, -1, 28.51, 18.13, 0.53, 4.26, bronze)
    g.curtain(0, -0.11, 28.51, 17.26, 0.59, 10, 4)
    g.block(0, 3.96, 29, 0.31, 2.92, 4.13, 0x8d7e6c)
    sign(g, 'JOHN DEUTSCH UNIVERSITY CENTRE', 4.33, 11, 1.21)
    const e = facade(19.97, y, -228.06, 0.997, 0.075)
    e.block(0, -2, 25.8, 17.24, 0.73, 4, grey, wall)
    for (let j = -2; j <= 2; j++) {
      const u = j * 4.9
      e.window('lancet', u, 4.2, 2.68, 8.91, 0.86)
      e.window('sash', u, 0.71, 2.36, 2.61, 0.84)
      e.block(u - 2.31, -0.35, 0.87, 15.76, 1.39, 1, grey, wall)
    }
  }
  function queensCentre() {
    const y = ground(28, -325),
      f = facade(26.4, y, -325.04, 0.999, 0.046)
    f.block(0, -1.5, 31.3, 12.26, 0.09, 4.5, bronze)
    f.curtain(0, -0.22, 31.33, 10.44, 0.14, 9, 2)
    for (let h of [4.21, 10.21]) f.block(0, h, 32.5, 0.68, 0.82, 1.3, 0x545962)
    f.block(0, -0.67, 31.84, 1.3, 0.41, 0.76, sill, wall)
    for (let i of [-1, 0, 1]) f.window('portal', i * 2.47, -0.27, 2.49, 4.13, 0.66)
    f.block(0, 3.91, 12.5, 1.61, 2.39, 2.54, dark)
    sign(f, 'QUEEN’S  •  ARC', 3.99, 11.59, 2.44, 0, true)
    for (let s of [-1, 1]) f.block(s * 6.15, -0.33, 0.48, 4.48, 2.38, 1.1, bronze)
    const g = facade(85.97, y, -323.2, 0.997, 0.081)
    g.block(0, -1.2, 72, 16.32, 0.98, 4.4, 0x656068, panels)
    for (let i = 0; i < 3; i++) {
      const u = (i - 1) * 22
      g.curtain(u, 1.17, 19, 9.07, 1.1, 6, 2)
      g.block(u, 10.29, 19.55, 0.44, 1.32, 1.06, trim)
    }
    const bridge = south(45.46, -323.58, y)
    bridge.block(0, -1.1, 10.14, 10.27, 0.13, 2, 0x74757a, panels)
    bridge.curtain(0, 1, 10.21, 8.31, 0.24, 4, 2)
  }
  function bio() {
    const y = ground(340, -45),
      f = facade(339.9, y, -47, -0.042, -0.999)
    f.block(0, -1.8, 32.23, 20.27, 1.38, 5.5, 0xe4cbae, panels)
    for (let j of [-1, 0, 1]) {
      const u = j * 9.94
      f.curtain(u, -0.51, 8.95, 18.29, 1.48, 3, 4, 0x99aeaa)
      f.block(u - 4.69, -1, 0.65, 19.32, 2.31, 1.25, cream)
      if (j) for (let k of [4.32, 8.77, 13.23]) f.block(u, k, 9.44, 0.48, 2.4, 1.34, trim)
    }
    f.block(0, 17.7, 33.52, 0.69, 2.51, 4.22, trim)
    f.window('portal', 0, 0.04, 4.25, 3.57, 1.92)
    f.block(0, 3.58, 9.38, 0.34, 4.51, 3.31, cream)
    f.block(8.61, -0.46, 5.48, 18.6, 3.15, 2.31, 0x95b7b6)
    f.curtain(8.61, -0.15, 5.45, 18.13, 3.24, 2, 5, 0xc6d0c3)
    for (let h of [4.38, 8.73, 13.19, 17.74]) f.block(8.61, h, 5.79, 0.35, 3.61, 2.51, trim)
    f.stairs(0, -0.38, 6.8, 0.63, 1.94, 5)
    sign(f, 'BIOSCIENCES COMPLEX', 3.96, 9.2, 2.51)
    addBlock(box(340, -47, 4.45, 32))
  }
  function victoria() {
    const y = ground(-262, 48),
      f = facade(-261.94, y, 48.61, -0.117, -0.993)
    f.block(0, -1.36, 12, 7.42, 2.3, 5.45, 0xc8b79f, wall)
    f.block(0, 5.93, 12.47, 0.41, 2.68, 5.47, trim)
    f.window('portal', 0, 0.71, 5.6, 4.12, 2.51)
    f.stairs(0, -0.24, 7.33, 0.95, 2.65)
    sign(f, 'VICTORIA HALL', 4.87, 7.42, 2.54)
    for (let s of [-1, 1]) f.block(s * 3.61, 0.41, 0.41, 4.22, 2.83, 0.61, trim)
    addBlock(box(-261, 48.6, 3, 12))
  }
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
    const ellis = east(-64.53, -32.29)
    ellis.block(0, -1.43, 43.17, 12.46, 0.12, 2, cream, wall)
    ellis.block(0, 10.99, 9.94, 3.6, 0.36, 4.68, cream, wall)
    for (let j = -5; j <= 5; j++) {
      ellis.window('casement', j * 3.83, 6.99, 2.17, 2.78, 0.26)
      if (Math.abs(j) > 1) ellis.window('ribbon', j * 3.83, 2.28, 3.24, 2.72, 7.11)
    }
    for (let s of [-1, 1]) {
      ellis.block(s * 14.66, -0.84, 13.57, 6.31, 7.04, 8, grey, wall)
      ellis.block(s * 14.66, 5.34, 14.01, 0.42, 7.48, 9.12, bronze)
      ellis.window('sash', s * 1.44, 11.95, 1.61, 1.91, 0.49)
    }
    ellis.curtain(0, 1.37, 15.72, 4.16, 0.29, 6, 1)
    ellis.window('portal', 0, 1.48, 4, 3.59, 0.52)
    ellis.stairs(0, -0.13, 8.21, 1.62, 0.6)
    const g = north(53.75, -173.49)
    g.block(0, -1.5, 44.72, 15.73, 0.07, 3.13, grey, wall)
    roof(53, ground(53, -173) + 14.27, -164, 45.42, 18.92, 4.67)
    for (let j = -5; j <= 5; j++)
      for (let l = 0; l < 3; l++)
        if (j || l === 2) g.window('casement', j * 3.91, 1.84 + l * 4.11, 2.3, 2.77, 0.29)
    for (let k of [-17, 0, 17]) g.gable(k, 14.12, k ? 6.42 : 12, k ? 3.36 : 5.81, 0.32, 11.64, grey)
    portal(g, 0, 2.15, 0.53, 3.8)
    g.stairs(0, -0.18, 6.91, 2.33, 0.96, 12)
    sign(g, 'GORDON HALL', 7.26, 6, 0.91)
  }
  mitchell()
  jduc()
  queensCentre()
  bio()
  victoria()
  avenue()
  flush()
}
