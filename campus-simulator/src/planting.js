import * as T from 'three'
import { batch, paint } from './mesh.js'
import { ground, randGen, ellis } from './map.js'

// Leaf clusters on the masonry, with the stems and autumn colours generated locally.
export function planting(scene, facade) {
  const rnd = randGen(1912)
  const leaves = paint(256, (c) => {
    for (let i = 0; i < 440; i++) {
      const a = rnd() * Math.PI * 2,
        r = 110 * Math.sqrt(rnd()),
        x = 128 + r * Math.cos(a),
        y = 128 + r * Math.sin(a)
      c.save()
      c.translate(x, y)
      c.rotate(rnd() * 6.28)
      const v = 80 + Math.floor(150 * rnd())
      c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
      c.beginPath()
      c.moveTo(-7, -7)
      c.lineTo(4, -13)
      c.lineTo(13, -2)
      c.lineTo(3, 4)
      c.lineTo(0, 16)
      c.lineTo(-10, 1)
      c.fill()
      c.restore()
    }
  })
  const ivy = batch()
  function vine(f, u, d, h, twist, col) {
    const leaf = (x, y, w) => {
      const z = d + 0.14 * rnd()
      ivy.quad(
        f.pt(x - w * 0.54, y - w * 0.58, z),
        f.pt(x + w * 0.5, y - w * 0.44, z),
        f.pt(x + w * 0.4, y + w * 0.5, z),
        f.pt(x - w * 0.47, y + w * 0.43, z),
        col,
      )
    }
    // Irregular offshoots cling to window surrounds and thin out toward their tips.
    const base = rnd() * 6
    for (let j = 0; j < h * 3.4; j++) {
      const v = j / 3.4,
        t = v / h,
        a = u + Math.sin(base + v * 1.18) * 0.25 + t * twist
      leaf(a + (rnd() - 0.5) * 0.84, v, 1.9 - t * 0.91 + rnd() * 0.67)
      if (rnd() < 0.46) {
        let s = rnd() < 0.5 ? -1 : 1
        const l = 3 + rnd() * 6,
          direction = rnd() * 1.85 - 0.69
        for (let k = 1; k <= l; k++) {
          const X = a + s * k * (0.17 + rnd() * 0.13),
            Y = v + k * 0.19 * direction
          leaf(X + (rnd() - 0.5) * 0.48, Y + (rnd() - 0.5) * 0.59, 1.55 - k / l + 0.37 * rnd())
        }
      }
    }
  }
  const west = (x, z) => facade(x, ground(x, z), z, 0, 1)
  vine(west(-14.6, -2), 0, 0.12, 7.83, -0.32, 0x7e9a38)
  vine(west(-12.04, 12), 0, 0.18, 6.7, 0.7, 0xba5427)
  vine(facade(0.77, 0, -5.44, -1, 0), 7.08, 1.49, 8.54, -0.48, 0x8c9a32)
  vine(west(-10.96, -62), 7.75, 3.75, 10.26, -0.49, 0x8fb637)
  vine(west(-10.96, -62), -8, 3.74, 9.56, 1.78, 0xa3b338)
  vine(west(-9.2, -44), 3.99, 0.4, 7.39, -0.83, 0xb84d23)
  vine(west(-8.37, -148), -18.56, 1.31, 10.08, -0.62, 0xc54226)
  vine(west(-8.37, -148), -20.16, 1.51, 8.06, -0.29, 0x849837)
  vine(facade(129.5, ground(130, 52), 53.18), 13.6, 1.54, 9.35, 0.45, 0x879e2b)
  vine(facade(129.5, ground(130, 52), 53.18), 24.31, 1.56, 13.46, -0.69, 0x789037)
  const { x, z, ivy: wing } = ellis
  const y = ground(x, z)
  function ivyWall(face, left, right, depth) {
    const greens = [0x4c662a, 0x657f35, 0x364f22, 0x7b8f40]
    for (let row = 0; row < 13; row++) {
      for (let col = left + 0.33; col < right; col += 0.57) {
        const u = col + (rnd() - 0.5) * 0.44
        const top = wing.top - 0.08 + 0.21 * Math.sin(col * 2.4)
        const v = 0.37 + (row * (top - 0.37)) / 12 + (rnd() - 0.5) * 0.34
        const w = 0.46 + rnd() * 0.48
        const d = depth + 0.06 + rnd() * 0.15
        ivy.quad(
          face.pt(Math.max(left, u - w), v - w, d),
          face.pt(Math.min(right, u + w), v - w, d),
          face.pt(Math.min(right, u + w), Math.min(top + 0.09, v + w), d),
          face.pt(Math.max(left, u - w), Math.min(top + 0.09, v + w), d),
          greens[Math.floor(rnd() * greens.length)],
        )
      }
    }
  }
  ivyWall(facade(x, y, z, 0, -1), wing.left + 0.1, wing.right + 0.06, wing.depth)
  ivyWall(facade(x, y, z - wing.right, -1, 0), -wing.depth, -1.0, 0)
  ivy.mesh(scene, leaves, { alphaTest: 0.49 }).castShadow = false
  const shrubs = []
  for (let [x, z, endX, endZ, height] of [
    [-15.31, 2, -15.31, 18, 1.5],
    [-11.1, -8.14, -3.14, -8.14, 0.89],
    [4.28, -8.1, 11.91, -8.1, 1.04],
    [-13, -83, -13, -75, 0.95],
    [-11, -47, -11, -40, 0.92],
    [-13, -173, -13, -155, 0.77],
    [-13, -142, -13, -120, 0.81],
    [-240, -216, -228, -216, 0.82],
    [-171, -231, -156, -227, 1.05],
    [-179, -210, -180, -224, 0.73],
    [-168, -203, -160, -205, 0.49],
    [-201, -206, -196, -206, 0.69],
    [-184, -206, -180, -206, 0.81],
    [109, 55, 122, 55, 0.92],
    [136, 55, 151, 55, 1.07],
    [202, 15, 209.84, 20, 1.18],
    [217, 20, 225, 15, 1.17],
    [6.6, 55, 17, 55, 0.95],
    [34, 55, 49, 55, 0.82],
    [-246, 27, -255, 40, 0.81],
    [61, -216, 68, -216, 0.73],
    [81, -215, 90, -215, 0.68],
    [343, -38, 344, -34, 0.88],
    [41.24, -325, 42.12, -334, 0.56],
    [342, 1, 342, -2, 0.9],
    [-269, 86, -257, 94, 0.91],
    [-295, 98, -285, 85, 0.77],
  ]) {
    const n = Math.ceil(Math.hypot(endX - x, endZ - z) * 2.1)
    for (let j = 0; j <= n; j++) {
      const a = x + ((endX - x) * j) / n,
        b = z + ((endZ - z) * j) / n,
        r = 0.48 + rnd() * 0.47
      for (let k = 0; k < 2; k++) {
        let X = a + (rnd() - 0.5) * 0.51,
          Z = b + (rnd() - 0.5) * 0.54
        shrubs.push([X, ground(X, Z) + 0.31 * height, Z, r, (k === 0 ? 0.5 : 0.8) * height * r])
      }
    }
  }
  const m = new T.InstancedMesh(new T.DodecahedronGeometry(1), new T.MeshLambertMaterial(), shrubs.length)
  const temp = new T.Object3D()
  shrubs.forEach(([x, y, z, w, h], i) => {
    temp.position.set(x, y, z)
    temp.rotation.y = rnd() * 6
    temp.scale.set(w, h, w * 0.84)
    temp.updateMatrix()
    m.setMatrixAt(i, temp.matrix)
    m.setColorAt(i, new T.Color([0x5b792d, 0x465e31, 0x68813b, 0x718831, 0x405933][(rnd() * 5) | 0]))
  })
  m.castShadow = m.receiveShadow = true
  scene.add(m)
}
