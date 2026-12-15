import * as T from 'three'
import { buildings, ground, randGen } from './map.js'
import { arch, batch, crestBanner, masonry, paint, white } from './mesh.js'
const limestone = 0xf2e7d6,
  cap = 0xf6edda,
  base = 0xb9ad9e,
  slate = 0x40546a,
  copper = 0x467c78,
  iron = 0x293241
export function architecture(scene) {
  const stone = masonry(),
    square = arch('square'),
    round = arch('arch'),
    door = arch('door'),
    banner = crestBanner(),
    rng = randGen(16)
  const wall = batch(),
    solid = batch(),
    glass = batch(),
    arches = batch(),
    doors = batch(),
    flags = batch()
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
  let clockMat
  function clockTexture(hours, minutes) {
    return paint(512, (c) => {
      c.translate(256, 256)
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
      c.rotate((hours * Math.PI) / 6)
      c.fillRect(-10, -133, 20, 152)
      c.rotate((minutes * Math.PI) / 30 - (hours * Math.PI) / 6)
      c.fillRect(-6, -182, 12, 200)
      c.beginPath()
      c.arc(0, 0, 18, 0, 7)
      c.fill()
    })
  }
  function clockFace() {
    const m = (clockMat = new T.MeshBasicMaterial({
      map: clockTexture(2.5, 30),
      side: T.DoubleSide,
      transparent: true,
    }))
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        mesh = new T.Mesh(new T.PlaneGeometry(3.45, 3.45), m)
      mesh.rotation.y = a
      mesh.position.set(-9.35 + 3.4 * Math.sin(a), 24.9, 27.4 + 3.4 * Math.cos(a))
      scene.add(mesh)
    }
  }
  function grant() {
    // Long hall and octagonal end bays
    wall.cube(0.78, 5.15, 7.7, 24.8, 15.3, 26.2, limestone)
    roof(0.78, 12.93, 7.7, 25.9, 27.3, 5.5, slate, 0.46)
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
        for (let j = -1; j <= 1; j++) front(arches, x + sign * 0.04, 6.1, z + j * 1.49, 1.45, 4.75)
        for (let j of [-1, 1]) front(arches, x + sign * 0.05, 0.9, z + j * 0.84, 1.63, 3.46)
        for (let j = 0; j < 5; j++) cube(x, 11.67, z - 2 + j * 1.13, 0.48, 0.52, 0.4, cap)
      }
      wall.rod(x - sign * 1.45, -1.5, -2.25, 3.93, 14.55, limestone, 3.93, 8)
      rod(x - sign * 1.45, 12.93, -2.25, 4.25, 3.4, slate, 0.12, 8)
      for (let y of [0, 5, 12.35]) rod(x - sign * 1.45, y, -2.25, 4.03, 0.32, cap, 4.03, 8)
      for (let i = 0; i < 8; i++) {
        let a = ((i + 0.5) * Math.PI) / 4
        for (let y of [1, 6.2])
          front(arches, x - sign * 1.45 - 3.68 * Math.cos(a), y, -2.25 + 3.68 * Math.sin(a), 1.62, 3.76, a)
      }
    }
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 2; j++) front(arches, 0.8 + i * 3.3, j * 5 + 1, -5.44, 2.4, 4.32, -Math.PI / 2)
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
      function detail(b, r, u, y, w, h) {
        front(b, x - r * Math.cos(a) + u * Math.sin(a), y, z + r * Math.sin(a) + u * Math.cos(a), w, h, a)
      }
      for (let j = -1; j <= 1; j++) {
        detail(arches, 3.087, j * 1.39, 28.15, 1.36, 3.9)
        detail(arches, 3.39, j * 0.96, 6.3, 0.98, 2.92)
      }
      detail(arches, 3.39, 0, 18.18, 1.05, 3.24)
      detail(doors, 3.415, 0, -0.85, 4.58, 6)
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
    clockFace()
  }
  grant()
  function ontario() {
    roof(3, 14.25, -61, 26.8, 47.3, 6.2, slate, 0.82)
    for (let z of [-51.6, -72.6]) {
      wall.rod(-10, 0, z, 2.98, 16.6, limestone, 2.98)
      for (let y of [4, 11, 16.25]) rod(-10, y, z, 3.18, 0.32, cap)
      rod(-10, 16.67, z, 3.4, 5.82, slate, 0.04)
      for (let y of [5.6, 11.65]) front(arches, -13, y, z, 1.63, 3.56)
    }
    for (let z of [-43.7, -79.55]) {
      face(
        [
          [-9.04, 14, z - 5],
          [-9.04, 19.8, z],
          [-9.04, 14, z + 5],
        ],
        limestone,
      )
      roof(2, 14.2, z, 22.5, 10.7, 5.8, slate, 1)
      for (let i = -1; i <= 1; i++) front(arches, -9.35, 14.35, z + i * 1.65, 1.42, 2.52)
    }
    for (let j = -1; j <= 1; j++) {
      let z = -62 + j * 5.24
      front(arches, -11.18, 2.47, z, 5.4, 6.6)
      cube(-12.1, 9.21, z, 3.88, 0.56, 5.3, cap)
      for (let i of [-1, 1]) wall.cube(-13.27, 5, z + 2.6 * i, 1.03, 8, 1.03, limestone)
    }
    for (let i = 0; i < 12; i++) cube(-17.15 + i * 0.36, 0.14 + i * 0.085, -62, 0.42, 1 + i * 0.17, 10, base)
  }
  ontario()
  const chunks = new Map()
  for (let [name, height, p] of buildings) {
    if (name === 'Grant Hall') continue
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
    wall.mesh(scene, stone)
    solid.mesh(scene)
    for (let [b, t] of [
      [glass, square],
      [arches, round],
      [doors, door],
      [flags, banner],
    ]) {
      const m = b.mesh(scene, t, { alphaTest: 0.48 })
      if (m) {
        m.castShadow = false
        if (b === arches || b === glass) m.material.onBeforeCompile = warmWindows
      }
    }
  }
  flush()
  for (let group of chunks.values()) {
    for (let [name, height, p, x, z] of group) {
      const y = ground(x, z),
        historic =
          /Ontario Hall|Kingston Hall|Douglas|Theological|Richardson Hall|Jackson Hall|Carruthers Hall|Gordon Hall|Summerhill|Ban Righ|Nicol Hall/.test(
            name,
          )
      let modern = /Stauffer|Centre|Mitchell|Biosciences|Goodes|Beamish/.test(name)
      let h = height
      if (name === 'Ontario Hall') h = 14 - y
      if (name === 'Stauffer Library') h = 21
      if (name === 'Summerhill') h = 10
      if (name === 'Douglas Library') h = 17
      const tint = historic
        ? limestone
        : modern
          ? 0xfff0d4
          : !name || /Goodwin|Dupuis|Watts|Leonard|Chown|Brant|McNeill/.test(name)
            ? [0xcb8265, 0xc7b9a7, 0xc3765e, 0xdec19d][(rng() * 4) | 0]
            : [0xe5d5bd, 0xf5e5cc, 0xd4cebf, 0xd4bba7][(rng() * 4) | 0]
      const levels = Math.max(1, Math.round(h / (historic ? 4.55 : 3.7))),
        level = h / levels
      const top = y + h
      const area = T.ShapeUtils.area(p.map(([a, b]) => new T.Vector2(a, b)))
      if (area < 0) p.reverse()
      const tris = T.ShapeUtils.triangulateShape(
        p.map(([a, b]) => new T.Vector2(a, b)),
        [],
      )
      solid.face(
        p.map(([a, b]) => [a, top, b]),
        modern ? 0x87969d : slate,
        null,
        tris.flat().reverse(),
      )
      for (let i = 0; i < p.length; i++) {
        const [a, b] = p[i],
          [u, v] = p[(i + 1) % p.length]
        let w = Math.hypot(u - a, v - b)
        if (w < 0.02) continue
        let dx = (u - a) / w,
          dz = (v - b) / w
        const pt = (s, l, r) => [a + s * dx + dz * r, y + l, b + s * dz - dx * r]
        function band(builder, s, t, l, L, r, color, U = 1, V = 1) {
          builder.quad(pt(t, l, r), pt(s, l, r), pt(s, L, r), pt(t, L, r), color, U, V)
        }
        band(wall, w, 0, -4, h, 0, tint, w / 4, (h + 4) / 4) // stone texture
        const segment = (s, t, l, L, r, color) => band(solid, s, t, l, L, r, color)
        segment(0, w, h - 0.52, h + 0.1, 0.04, base)
        segment(0, w, h - 0.27, h, 0.07, cap)
        segment(0, w, -2, 0.57, 0.03, base)
        if (historic) for (let l = 1; l < levels; l++) segment(0, w, l * level, l * level + 0.22, 0.06, cap)
        let n = Math.floor(w / (modern ? 2.65 : 3.16))
        if (w > 2.3) n = Math.max(1, n)
        for (let j = 0; j < n; j++) {
          let center = ((j + 0.5) * w) / n,
            m = Math.min((w / n) * 0.41, modern ? 1.16 : 0.87)
          for (let l = 0; l < levels; l++) {
            const entrance = l === 0 && j === Math.floor(n / 2) && w > 10 && name
            band(
              entrance ? doors : historic ? arches : glass,
              center + m,
              center - m,
              entrance ? ground(a + dx * center, b + dz * center) - y - 0.07 : l * level + 0.81,
              (l + 1) * level - 0.5,
              0.09,
              white,
            )
          }
          if (historic && j % 3 === 0)
            cube(a + dx * center, top + 0.32, b + dz * center, 0.91, 0.73, 0.91, cap)
        }
      }
      if (name === 'Kingston Hall') {
        roof(25, top + 0.11, 41, 52, 22, 6)
        roof(2, top + 0.12, 28, 27, 15, 4.4)
      }
      if (name === 'Theological Hall') {
        roof(132, top + 0.2, 40, 47, 25, 7.5)
        for (let X of [108, 146]) {
          wall.rod(X, y - 2, 43, 7.3, 19, limestone, 7.3)
          rod(X, y + 17, 43, 7.9, 11, slate, 0.18)
          for (let j = 0; j < 8; j++)
            front(
              arches,
              X - 6.83 * Math.cos(((j + 0.5) * Math.PI) / 4),
              y + 9,
              43 + 6.83 * Math.sin(((j + 0.5) * Math.PI) / 4),
              2.4,
              5.5,
              ((j + 0.5) * Math.PI) / 4,
            )
        }
      }
      if (name === 'Summerhill') {
        roof(213, top + 0.2, 0, 54, 28, 4.9)
        for (let i = -2; i <= 2; i++) rod(213 + 3 * i, y, 17, 0.48, h, cap)
      }
      if (name === 'Douglas Library')
        for (let Z of [-176, -120]) {
          wall.cube(-6, y + 8.5, Z, 6.6, 20, 6.8, limestone)
          cube(-6, y + 18.6, Z, 7, 0.48, 7, cap)
          for (let j = -2; j <= 2; j++)
            for (let i of [-1, 1]) cube(-6 + j * 1.46, y + 19.4, Z + i * 3, 0.8, 1.2, 1, cap)
          for (let j of [-1, 0, 1]) front(arches, -9.39, y + 7, Z + j * 1.65, 1.48, 8)
        }
      if (name === 'Stauffer Library') {
        rod(-57, top, -241, 8.7, 1.1, copper)
        rod(-57, top + 1.1, -241, 8.9, 4.2, copper, 1.8, 24)
      }
      if (name === 'Goodes Hall' && x < -220) roof(x, top + 0.1, z, 41, 52, 5)
    }
    flush()
  }
  const lamps = batch()
  for (let z = -190; z < 190; z += 24)
    for (let x of [-31.99, -41.9]) {
      const y = ground(x, z)
      rod(x, y - 0.2, z, 0.12, 6.6, iron, 0.066)
      rod(x, y, z, 0.24, 0.62, iron, 0.16)
      lamps.rod(x, 6.12 + y, z, 0.34, 0.69, 0xffe7ad, 0.46, 6)
      rod(x, 6.81 + y, z, 0.57, 0.42, iron, 0.05)
      rod(x, 6 + y, z, 0.21, 0.19, iron, 0.38)
      if (x > -40) {
        cube(x + 0.72, y + 5.9, z, 1.53, 0.085, 0.09, iron)
        front(flags, x + 0.77, y + 2.77, z, 1.21, 3.08, -Math.PI / 2)
      }
    }
  flush()
  const lights = lamps.mesh(scene)
  return (id) => {
    lights.material.emissive.set([0x161008, 0x171209, 0xffbc59, 0xffd582][id])
    glow.value = [0, 0, 0.46, 1.4][id]
    clockMat.map.dispose()
    clockMat.map = clockTexture([8, 2.5, 6.25, 9][id], [0, 30, 15, 0][id])
  }
}
