import { smith, smithGrade } from './map.js'
import { bronze, trim, dark, sill, grey } from './facade.js'
import { batch, paint } from './mesh.js'

export function smithEntrance(
  scene,
  { solid, brick, wall, panels, flags, flush },
  { south, sign, doorway, railings, footprint },
) {
  const y = smith.base
  const f = south(smith.x, smith.z, smith.angle, y)
  const clay = 0xb86343,
    metal = 0x454b4a
  // The entrance axis follows the path up from Union Street.
  f.block(0, -1, 9.6, 14, 0.41, 6, metal)
  for (let j = -2; j <= 2; j++) {
    f.window('atrium', j * 1.7, 0.08, 1.69, 12.48, 0.45, 0xc9e1cd)
    f.block(j * 1.7 - 0.85, 0, 0.064, 12.7, 0.55, 0.13, bronze)
  }
  for (const v of [5.32, 9.65, 11.88, 12.59]) f.block(0, v, 8.66, 0.12, 0.58, 0.2, metal)
  f.block(0, 12.6, 9.1, 0.44, 0.94, 7, bronze)
  f.block(0, 13, 7.5, 1, -1, 4, grey, panels)
  for (const s of [-1, 1]) {
    f.block(s * 1.92, 0.2, 0.79, 8.06, 1.68, 1.44, clay, brick)
    f.block(s * 1.92, 8.19, 0.84, 0.24, 1.71, 1.51, sill, wall)
  }
  doorway(f, 0, 1.68, 2.78, 3.13, 1, 2, bronze)
  for (let j = 0; j < 6; j++) f.block(0, 5.62 + j * 0.37, 3.12, 0.17, 1.64, 1.3, metal)
  f.block(0, 5.08, 3.19, 0.33, 2.93, 2.61, bronze)
  f.block(0, 5.35, 3.3, 0.11, 3, 2.7, trim)
  sign(f, 'GOODES HALL', 5.46, 3.12, 2.94, 0, true)
  f.block(0, -0.5, 5.4, 2.18, 2.72, 3.3, sill, wall)
  railings(f, 0, 0.04, 5.4, 1.64, 2.72, 9, [-0.49, 0, 0.49], bronze)
  // Carry the pavement down the slope, with a solid edge into the lawn.
  const half = smith.width / 2
  const point = (u, d, offset = 0) => f.pt(u, smithGrade(d) - y + offset, d)
  const { start, end } = smith
  solid.quad(point(-half, end), point(half, end), point(half, start), point(-half, start), 0xd5c8b6)
  const toe = smith.bottom - y
  railings(f, 0, toe, smith.width, smith.landing - smith.bottom, end, 3, [-0.48, 0.48], bronze)
  for (const s of [-1, 1]) {
    const u = s * half
    solid.quad(point(u, start, -1), point(u, end, -1), point(u, end), point(u, start), sill)
    footprint(f, s * 2.95, 0.51, 29.12, 26.72)
    f.block(s * 2.95, toe - 0.48, 0.44, 1.42, 29.1, 2.3, sill, wall)
    f.block(s * 2.95, toe + 0.91, 0.51, 0.14, 29.12, 2.4, trim)
    f.block(s * 2.92, -0.4, 0.48, 2.13, 5.74, 3.18, sill, wall)
  }
  footprint(f, 0, 8.5, 0.56)
  footprint(f, 0, 5.95, 5.58, 0)
  // Brick colonnade, recessed dark panels and a limestone upper storey.
  const g = south(-173.4, -235.41, 0.254, y)
  g.block(13, -1, 26.3, 14.27, 0.67, 5, 0xc9bba1, wall)
  g.block(13, 12.87, 26.54, 0.54, 1, 5.5, bronze)
  g.block(13, 13.38, 26.62, 0.13, 1.05, 5.61, metal)
  for (let i = 0; i < 8; i++) {
    const u = 1.61 + i * 3.22
    g.block(u, 9.24, 2.6, 3.06, 1.14, 0.35, metal)
    g.window('ribbon', u, 9.32, 2.47, 1.6, 1.18)
    g.block(u, 9.27, 0.09, 1.75, 1.26, 0.15, trim)
  }
  g.block(10, -0.8, 20.2, 8.68, 1.25, 2, metal, panels)
  g.block(10, 7.55, 20.4, 1.76, 1.94, 1.72, clay, brick)
  g.block(10, 9.25, 20.52, 0.23, 2, 1.82, sill)
  for (let i = 0; i <= 7; i++) {
    const u = i * 2.85
    g.block(u, -1, 0.76, 10.21, 2.08, 1.49, clay, brick)
    g.block(u, -1, 0.8, 2.45, 2.11, 1.54, sill, wall)
    if (i === 7) break
    g.window('glass', u + 1.425, 4.12, 2.18, 2.94, 1.32)
    g.block(u + 1.425, 7.06, 2.14, 0.57, 1.92, 1.41, sill)
    g.block(u + 1.425, 1.64, 2.12, 2.43, 1.33, 0.18, 0x596362, panels)
  }
  g.curtain(23.1, 0.14, 5.35, 11.99, 1, 3, 3, bronze)
  for (let i = 0; i <= 3; i++) g.block(20.4 + i * 1.8, 2.2, 0.25, 10.52, 1.57, 1, grey, wall)
  g.block(23.1, 2.21, 5.94, 0.33, 1.69, 1.31, grey)
  footprint(g, 10, 20.7, 2.15)
  footprint(g, 23, 5.7, 1.35)
  // Freestanding school sign and flag on the east lawn.
  const h = south(-163.7, -206, -0.24)
  h.block(0, 0.52, 4.02, 2.34, 0.14, 0.38, 0x142948)
  for (const s of [-1, 1]) h.block(s * 2.13, -0.34, 0.33, 3.24, 0.23, 0.53, bronze)
  const face = batch()
  face.quad(h.pt(-2, 0.54, 0.16), h.pt(2, 0.54, 0.16), h.pt(2, 2.83, 0.16), h.pt(-2, 2.83, 0.16), 0xffffff)
  face.mesh(
    scene,
    paint(
      768,
      (c) => {
        c.fillStyle = '#102443'
        c.fillRect(0, 0, 768, 440)
        c.textAlign = 'center'
        c.fillStyle = '#f1e6c8'
        c.font = 'bold 178px Georgia'
        c.fillText('Smith', 384, 177)
        c.font = 'bold 41px Georgia'
        c.fillText('SCHOOL OF BUSINESS', 384, 237)
        c.fillRect(88, 263, 592, 4)
        c.font = '52px Georgia'
        c.fillText('Queen’s University', 384, 341)
        c.font = '22px Arial'
        c.fillText('G O O D E S   H A L L', 384, 406)
      },
      440,
    ),
  ).castShadow = false
  footprint(h, 0, 4.6, 0.27, -0.34)
  footprint(h, -4, 0.23, -0.38, -0.62)
  h.block(2.5, -0.46, 15, 0.89, 1.44, 0.39, sill, wall)
  h.block(2.5, 0.39, 15, 0.1, 1.48, 0.46, trim)
  footprint(h, 2.5, 15, 1.48, 1.02)
  solid.rod(...h.pt(-4, -0.3, -0.5), 0.104, 13.5, 0xb5b9b5, 0.056)
  solid.rod(...h.pt(-4, 13.18, -0.5), 0.14, 0.2, bronze)
  flags.quad(
    h.pt(-4, 9.03, -0.5),
    h.pt(-2.41, 8.68, -0.27),
    h.pt(-2.41, 12.58, -0.27),
    h.pt(-4, 12.93, -0.5),
    0xffffff,
  )
  flush()
}
