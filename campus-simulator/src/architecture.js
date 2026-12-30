import { lampAt } from './night.js'
import { market } from './market.js'
import { marketLot } from './map.js'
import { planting } from './planting.js'
import { facades } from './facade.js'
import { buildDistricts } from './buildings.js'
import { landmarks } from './landmarks.js'
import * as T from 'three'
import { buildings, ground } from './map.js'
import { batch, crestBanners, masonry, paint, white } from './mesh.js'
const limestone = 0xe5dfd5,
  cap = 0xf6edda,
  base = 0xb9ad9e,
  slate = 0x40546a,
  copper = 0x467c78,
  iron = 0x293241
export function drawClock(c, minutes) {
  c.setTransform(1, 0, 0, 1, 256, 256)
  for (let [r, k] of [
    [256, '#6e675f'],
    [245, '#ede0bf'],
    [233, '#78372b'],
    [222, '#172535'],
  ]) {
    c.fillStyle = k
    c.beginPath()
    c.arc(0, 0, r, 0, 7)
    c.fill()
  }
  c.fillStyle = '#ffe5ab'
  c.textAlign = 'center'
  c.font = 'bold 55px Georgia'
  for (let s of ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']) {
    c.fillText(s, 0, -152)
    for (let j = 0; j < 5; j++) {
      c.fillRect(-3, -216, 6, 11)
      c.rotate(Math.PI / 30)
    }
  }
  // The hour hand turns once in 720 minutes and the minute hand once in 60.
  for (const [period, x, y, w, h] of [
    [720, -10, -133, 20, 152],
    [60, -6, -182, 12, 200],
  ]) {
    c.save()
    c.rotate((minutes / period) * 2 * Math.PI)
    c.fillRect(x, y, w, h)
    c.restore()
  }
  c.beginPath()
  c.arc(0, 0, 18, 0, 7)
  c.fill()
}
export function architecture(scene, crest) {
  const stone = masonry()
  const wall = batch(),
    solid = batch(),
    flags = crestBanners(crest)
  const { cube, rod, face, quad } = solid
  function front(b, x, y, z, w, h, angle = 0) {
    let u = (Math.sin(angle) * w) / 2,
      v = (Math.cos(angle) * w) / 2
    b.quad([x - u, y, z - v], [x + u, y, z + v], [x + u, y + h, z + v], [x - u, y + h, z - v], white)
  }
  function roof(x, y, z, w, d, h, k = slate, ridge = 0.68) {
    const a = [x - w / 2, y, z - d / 2],
      b = [x + w / 2, y, z - d / 2],
      c = [x + w / 2, y, z + d / 2],
      e = [x - w / 2, y, z + d / 2]
    let u = w > d ? (w * ridge) / 2 : 0,
      v = w > d ? 0 : (d * ridge) / 2
    const f = [x - u, y + h, z - v],
      g = [x + u, y + h, z + v]
    if (w > d) {
      quad(b, a, f, g, k)
      quad(e, c, g, f, k)
      face([a, e, f], k)
      face([c, b, g], k)
    } else {
      quad(a, e, g, f, k)
      quad(c, b, f, g, k)
      face([b, a, f], k)
      face([e, c, g], k)
    }
    cube(x, y - 0.13, z, w, 0.26, d, iron)
    if (ridge) cube(x, y + h, z, u * 2 + 0.16, 0.18, v * 2 + 0.16, iron)
  }
  const dial = paint(512, (c) => drawClock(c, 0))
  function clockFace() {
    const m = new T.MeshBasicMaterial({ map: dial, side: T.DoubleSide, transparent: true })
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        mesh = new T.Mesh(new T.PlaneGeometry(3.45, 3.45), m)
      mesh.rotation.y = a
      mesh.position.set(-9.35 + 3.4 * Math.sin(a), 24.9, 27.4 + 3.4 * Math.cos(a))
      scene.add(mesh)
    }
  }
  const detail = facades(scene, solid, wall, warmWindows)
  function grant() {
    // Long hall and octagonal end bays
    wall.cube(0.78, 5.15, 7.7, 24.8, 15.3, 26.2, limestone)
    roof(0.78, 12.93, 7.7, 25.9, 27.3, 5.5, slate, 0.87)
    for (let sign of [-1, 1]) {
      let x = 0.78 + sign * 12.4
      for (let [y, h, col] of [
        [0.15, 1.2, base],
        [4.95, 0.31, cap],
        [11.94, 0.32, base],
        [12.34, 0.42, cap],
      ])
        cube(x, y, 8, 0.5, h, 26, col)
      for (let i = 0; i < 4; i++) {
        let z = 1 + i * 5.7
        const f = detail.facade(x, 0, z, 0, -sign)
        for (let j = -1; j <= 1; j++) f.window('narrow', j * 1.51, 6.26, 1.45, 4.38)
        for (let j of [-1, 1]) f.window('round', j * 0.81, 0.74, 1.57, 2.97)
        f.arcade(0, 2.56, 1.63, 0.14, 0.29, cap)
        f.window('round', 0, 3.38, 0.64, 0.72, 0.21)
        f.block(0, 6.1, 4.65, 0.18, 0.18, 0.25, cap)
        f.block(0, 0.48, 3.57, 0.21, 0.19, 0.29, cap)
        for (let j = 0; j < 5; j++) cube(x, 11.67, z - 2 + j * 1.13, 0.48, 0.52, 0.4, cap)
      }
      wall.rod(x - sign * 1.45, -1.5, -2.25, 3.93, 14.55, limestone, 3.93, 8)
      rod(x - sign * 1.45, 12.93, -2.25, 4.25, 3.4, slate, 0.12, 8)
      for (let y of [0, 5, 12.35]) rod(x - sign * 1.45, y, -2.25, 4.03, 0.32, cap, 4.03, 8)
      for (let i = 0; i < 8; i++) {
        let a = ((i + 0.5) * Math.PI) / 4
        const f = detail.facade(
          x - sign * 1.45 - 3.68 * Math.cos(a),
          0,
          -2.25 + 3.68 * Math.sin(a),
          Math.sin(a),
          Math.cos(a),
        )
        for (let y of [0.84, 6.21]) {
          f.window('narrow', 0, y, 1.37, 3.91)
          f.block(0, y - 0.13, 1.54, 0.18, 0.15, 0.34, cap)
        }
        for (let j of [-1, 0, 1]) f.block(j * 0.9, 11.47, 0.49, 0.6, 0.13, 0.32, cap)
      }
    }
    const north = detail.facade(0.77, 0, -5.44, -1, 0)
    for (let i = -1; i <= 1; i++) {
      const u = i * 4.79
      for (let j of [-1, 1]) north.window('tall', u + j * 0.92, 6.13, 1.81, 4.82)
      north.arcade(u, 9.09, 1.76, 0.133, 0.26, cap)
      north.block(u, 5.97, 4.11, 0.18, 0.23, 0.38, cap)
      north.window(i ? 'round' : 'wood', u, 0.19, i ? 2.11 : 3.37, 4.18)
      north.arcade(u, 2.98, i ? 1.14 : 1.66, 0.18, 0.24, cap)
    }
    north.stairs(0, -1.05, 4.4, 1.33, 0.2, 7)
    for (let y of [4.91, 11.81, 12.39]) north.block(0, y, 16, 0.28, 0.38, 0.59, cap)
    for (let s of [-1, 1]) {
      north.block(s * 7.06, -0.2, 1.73, 13.24, 1.31, 2.32, limestone, wall)
      north.block(s * 7.06, 12.63, 2.05, 0.42, 1.45, 2.47, cap)
      north.block(s * 7.06, 4.83, 1.94, 0.43, 1.43, 2.36, cap)
    }
    for (let j = -7; j <= 7; j++) north.block(j * 0.86, 11.36, 0.36, 0.51, 0.26, 0.45, cap)
    wall.cube(1, 5, 25.5, 26, 15, 10, limestone)
    roof(1, 12.6, 25.5, 27, 11, 4.5)
    // Clock tower with dressed stone courses and an open belfry
    const x = -9.35,
      z = 27.4
    wall.cube(x, 12.85, z, 6.72, 30, 6.72, limestone)
    for (let [y, w, h, k] of [
      [-0.54, 7.18, 1, base],
      [0.04, 7.12, 0.25, cap],
      [21.96, 6.89, 0.18, cap],
      [27.12, 7.04, 0.26, cap],
      [27.62, 7.37, 0.26, base],
      [27.87, 7.58, 0.24, cap],
      [32.96, 7.4, 0.28, cap],
    ])
      cube(x, y, z, w, h, w, k)
    wall.cube(x, 30.4, z, 6.12, 5.1, 6.12, limestone)
    for (let i = 0; i < 4; i++) {
      let a = (i * Math.PI) / 2
      const f = detail.facade(x, 0, z, Math.sin(a), Math.cos(a))
      for (let j = -1; j <= 1; j++) {
        f.window('louver', j * 1.35, 28.13, 1.37, 3.68, 3.12)
        f.window('narrow', j * 0.95, 6.29, 0.94, 2.95, 3.45)
      }
      f.window('narrow', 0, 18.24, 0.99, 3.14, 3.44)
      if (i === 0) {
        f.window('wood', 0, -0.84, 4.56, 6, 3.47)
        f.arcade(0, 2.91, 2.34, 3.53, 0.33, cap)
        for (let s of [-1, 1]) f.block(2.43 * s, -0.87, 0.37, 3.97, 3.54, 0.42, cap)
      }
      for (let j = -3; j <= 3; j++)
        cube(
          x - 3.41 * Math.cos(a) + j * 0.89 * Math.sin(a),
          27.41,
          z + 3.41 * Math.sin(a) + j * 0.89 * Math.cos(a),
          0.45,
          0.45,
          0.45,
          cap,
        )
    }
    for (let i of [-1, 1])
      for (let j of [-1, 1]) cube(x + 3.25 * i, 13.64, z + 3.25 * j, 0.37, 26.2, 0.37, 0xe1d4be)
    roof(x, 33.38, z, 8.4, 8.4, 2.48, copper, 0)
    rod(x, 35.8, z, 0.067, 2.4, iron)
    for (let j = 0; j < 8; j++) {
      const a = j / 8,
        b = a + 0.125
      const pt = (t, y) => [x + t * 2.95, y + 0.16 * Math.sin(t * 7), z + t * 0.91]
      for (let [s, k] of [0x244580, 0xffba24, 0xbf263b].entries())
        quad(
          pt(a, 37.1 + s * 0.49),
          pt(b, 37.1 + s * 0.49),
          pt(b, 37.6 + s * 0.49),
          pt(a, 37.6 + s * 0.49),
          k,
        )
    }
    front(flags, -12.8, 10.04, z, 3.38, 7.74)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        f = detail.facade(x, 0, z, Math.sin(a), Math.cos(a))
      for (let j = -3; j <= 3; j++) {
        f.block(0.81 * j, 32.47, 0.3, 0.45, 3.22, 0.39, base)
        f.block(0.83 * j, 26.86, 0.29, 0.34, 3.53, 0.44, cap)
      }
      for (let j = 0; j < 14; j++) {
        const v = 3.6 + j * 1.69
        for (let side of [-1, 1]) f.block(3 * side, v, 0.56, 0.42, 3.41, 0.56, 0xede7d7)
      }
    }
    clockFace()
  }
  const chunks = new Map()
  for (let [name, height, p] of buildings) {
    if (p === marketLot) p = [...p.slice(4), [303.45, -413.56]]
    if (name === 'Grant Hall' || name.startsWith('Campus Bookstore')) continue
    // Only the boiler hall needs a generic shell. The low limestone wing has its own pitched roof.
    if (name.startsWith('Central Heating Plant')) p = p.filter(([x]) => x >= 68)
    // The folded west wing has its own walls, podium and roof.
    if (name.includes('Deutsch') && p.some(([, z]) => z < -300)) continue
    const xs = p.map((t) => t[0]),
      zs = p.map((t) => t[1]),
      x = (Math.max(...xs) + Math.min(...xs)) / 2,
      z = (Math.max(...zs) + Math.min(...zs)) / 2
    let k = Math.floor(x / 125) * 100 + Math.floor(z / 125)
    if (!chunks.has(k)) chunks.set(k, [])
    chunks.get(k).push([name, height, p, x, z])
  }
  const glow = { value: 0 }
  function warmWindows(shader) {
    shader.uniforms.warmth = glow
    shader.fragmentShader =
      'uniform float warmth;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
    #include <emissivemap_fragment>
    float glass=smoothstep(.005,.036,diffuseColor.b-diffuseColor.r);
    totalEmissiveRadiance+=vec3(1.,.52,.139)*glass*warmth*(.34+diffuseColor.g*2.4);
    `,
      )
  }
  function flush() {
    detail.flush()
    wall.mesh(scene, stone)
    solid.mesh(scene)
    flags.flush(scene)
  }
  grant()
  flush()
  const kit = { ...detail, wall, solid, roof, flags, front, flush }
  buildDistricts(chunks, kit, flush)
  const lightMarket = market(scene, kit)
  landmarks(scene, kit)
  planting(scene, detail.facade)
  const lamps = batch()
  for (let z = -190; z < 190; z += 24)
    for (let x of [-31.99, -41.9]) {
      const y = ground(x, z)
      rod(x, y - 0.2, z, 0.12, 6.6, iron, 0.066)
      rod(x, y, z, 0.24, 0.62, iron, 0.16)
      lamps.rod(x, 6.12 + y, z, 0.34, 0.69, 0xffe7ad, 0.46, 6)
      rod(x, 6.81 + y, z, 0.57, 0.42, iron, 0.05)
      rod(x, 6 + y, z, 0.21, 0.19, iron, 0.38)
      lampAt(false, x, y + 6.4, z, 6.4)
      if (x > -40) {
        cube(x + 0.72, y + 5.9, z, 1.53, 0.085, 0.09, iron)
        front(flags, x + 0.77, y + 2.77, z, 1.21, 3.08, -Math.PI / 2)
      }
    }
  flush()
  const lights = lamps.mesh(scene)
  return {
    light(id) {
      lightMarket(id)
      lights.material.emissive.set([0x161008, 0x171209, 0xffbc59, 0xffd582][id])
      lights.material.emissiveIntensity = [1, 1, 1.3, 1][id]
      glow.value = [0, 0, 0.46, 1.4][id]
    },
    setClock(minutes) {
      drawClock(dial.image.getContext('2d'), minutes)
      dial.needsUpdate = true
    },
  }
}
