import { divisionPaving } from './divisionLot.js'
import { applyTurf, posts, nixonBleachers, onTrack } from './fields.js'
import * as T from 'three'
import { batch, tex, paint } from './mesh.js'
import {
  ground,
  beamish,
  staufferFront,
  heights,
  terrain,
  canvas,
  randGen,
  roads,
  overlapsStreet,
  land,
  buildings,
  trees,
  water,
  inside,
  path,
  stops,
  extra,
  blocked,
  addBlock,
  box,
} from './map.js'
const rnd = randGen(235)
export function landscape(scene) {
  const size = 4096,
    res = size / 1200
  const grass = '#a5bf60',
    walk = '#e7d5bb',
    asphalt = '#949092'
  const map = canvas(size, (c) => {
    c.scale(res, res)
    c.translate(600, 600)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.fillStyle = grass
    c.fillRect(-600, -600, 1200, 1200)
    for (let i = 0; i < 24000; i++) {
      c.fillStyle = ['#f2d74118', '#48803c19', '#e3cc811c'][i % 3]
      c.beginPath()
      c.ellipse(rnd() * 1200 - 600, rnd() * 1200 - 600, 4 + rnd() * 13, 3 + rnd() * 11, 0, 0, 7)
      c.fill()
    }
    for (let [k, p] of land) {
      path(c, p, k === 'lot' ? '#aaa39f' : k === 'plaza' ? walk : '#70af60')
      if (k === 'pitch' && Math.abs(p[0][0] + 16.37) > 1 && Math.abs(p[0][0] + 199.8) > 1) {
        path(c, p, null, '#f5efd6', 0.45)
        const xs = p.map((t) => t[0]),
          zs = p.map((t) => t[1]),
          x = Math.min(...xs),
          z = Math.min(...zs),
          w = Math.max(...xs) - x,
          d = Math.max(...zs) - z
        c.save()
        c.clip()
        for (let i = 0; i < 10; i += 2) {
          c.fillStyle = '#c4df783f'
          c.fillRect(x + (w * i) / 10, z, w / 10, d)
        }
        path(
          c,
          [
            [x + w / 2, z],
            [x + w / 2, z + d],
          ],
          null,
          '#ecedcb',
          0.35,
        )
        c.strokeStyle = '#fff6db'
        c.lineWidth = 0.4
        c.strokeRect(x + 6, z + 5, w - 12, d - 10)
        c.restore()
      }
    }
    for (let [w, p] of roads) if (w < 6) path(c, p, null, '#bba785', w + 0.62)
    path(
      c,
      [
        [303, -404],
        [317, -402],
        [317, -414.5],
        [324.7, -415],
        [325.5, -398.2],
        [303, -400],
      ],
      '#c8bfb1',
    )
    for (let [w, p] of roads) if (w < 6) path(c, p, null, walk, w)
    path(
      c,
      [
        [-29, 27],
        [-11, 27],
      ],
      null,
      walk,
      9.8,
    )
    path(
      c,
      [
        [-30, -61],
        [-12, -61],
      ],
      null,
      walk,
      8,
    )
    path(
      c,
      [
        [0.77, -6],
        [0.77, -22],
      ],
      null,
      walk,
      4.71,
    )
    for (const [x, z, X, Z, w] of [
      [-9, -148, -29, -148, 6.9],
      [-57, -240, -46, -222, 15],
      [-52, -244, -62, -226, 11],
      [-192, -205, -192, -199, 5],
      [-211, -221, -203, -201, 3.5],
      [-176.15, -234, -174.5, -200, 5.6],
      [-151, -189, -111, -188, 8],
      [-142, -188, -142, -195, 14],
      [129, 52, 129, 66, 4.76],
      [214, 20, 213, 42, 3.61],
      [25, 52, 25, 65, 5.5],
      [74, -222, 74, -205, 6],
      [23, -326, 24, -318, 11],
      [100, -225, 100, -205, 5],
      [338, -8, 349, -9, 14],
      [284, -8, 272, -7, 8],
      [-277, 78, -273, 98, 7],
      [241, -199, 240, -190, 10],
      [47, -339, 44, -318, 12],
      [48, -220, 103, -216, 11],
      [-59, -164, -43, -164, 6],
      [-59, -91, -44, -91, 6],
      [-63, -34, -47, -34, 9],
      [-67, 2, -46, 2, 8],
      [-67, 24, -46, 24, 8],
      [-103, 131, -103, 116, 6],
      [-184, 139, -177, 125, 7],
      [-235, 139, -239, 129, 6],
      [-304, 153, -306, 140, 8],
      [-150, 14, -150, 30, 12],
      [-3, -231, -3, -218, 11],
      [265, -201, 264, -192, 9],
      [183, -228, 168, -229, 9],
      [191, -159, 192, -173, 7],
      [53, -173, 53, -182, 8],
      [-24, -313, -24, -271, 13],
      [-23, -278, -8, -278, 6],
      [-58, 192, -42, 203, 5],
      [-152, 216, -151, 228, 6],
      [-366, 281, -356, 282, 6],
      [-307, 266, -309, 255, 5],
      [-394, -30, -379, -32, 6],
      [-460, 299, -473, 300, 7],
      [-203, -437, -203, -424, 6],
      [-210, 253, -212, 240, 6],
      [-423, 165, -424, 155, 6],
      [-387, 228, -376, 228, 6],
      [-372, 330, -358, 329, 6],
      [312, 338, 325, 353, 7],
      [-344, 200, -358, 202, 6],
      // Connect each academic entrance to the existing paths and plazas.
      [284, 49, 270, 49, 5],
      [-70, 70, -52, 71, 8],
      [-71, 89, -56, 93, 5],
      [276, 154, 276, 141, 8],
      [323, 248, 326, 261, 6],
      [114, -24, 114, -12, 5],
      [344, 51, 357, 50, 6],
      [110, -67, 110, -56, 5],
      [254, -42, 267, -43, 5],
      [178, -281, 164, -282, 6],
      [92, 183, 89, 169, 5],
      [64, -39, 64, -30, 6],
      [-145, 94, -150, 105, 9],
      [250, -122, 263, -122, 5],
      [151, -62, 138, -62, 7],
      [215, -55, 215, -40, 5],
      [155, -306, 168, -305, 7],
      [-72, 239, -73, 224, 5],
      [281, 244, 265, 248, 6],
      [322, -358, 334, -358, 5],
      [-28, 224, -28, 207, 6],
      [107, -124, 107, -112, 6],
      [158, -31, 142, -31, 5],
      [288, 116, 274, 117, 7],
      [123, 181, 121, 168, 5],
      [-181, -171, -184, -188, 7],
      [-143, -186, -143, -201, 8],
      [-188, 56, -184, 72, 7],
      [-24, -367, -35, -367, 3.4],
      [348, 102, 360, 101, 4.6],
      [-139, 136, -139, 118, 3.3],
      [116, -104, 130, -105, 4.9],
      [78, 356, 77, 339, 7],
      [-375, 107, -387, 109, 4.7],
      [331, -113, 347, -114, 4.7],
      [-265, -189, -256, -190, 3.5],
      [-202, 95, -201, 108, 3],
      [369, 330, 384, 330, 5],
      [-188, 209, -186, 226, 9],
      [-23, -341, -35, -341, 3.6],
      [-244, 232, -242, 244, 6],
      [328, -196, 341, -195, 5],
      [-121, 268, -127, 237, 5],
      [-52, 231, -53, 217, 3.6],
      [-243, -350, -262, -349, 7],
    ])
      path(
        c,
        [
          [x, z],
          [X, Z],
        ],
        null,
        walk,
        w,
      )
    // Paved approach from the north sidewalk to the Queen’s Centre lobby.
    c.fillStyle = '#d6cbbd'
    c.fillRect(40, -414, 22, 51)
    c.fillRect(7, -328, 48, 13)
    c.fillRect(40, -340, 12, 15)
    c.fillStyle = '#b6ada4'
    for (let z = -413; z < -363; z += 3) c.fillRect(40, z, 22, 0.09)
    for (let x of [45, 46, 56, 57]) c.fillRect(x, -414, 0.16, 51)
    // Athlete’s Walk and the paved apron below the JDUC overhang.
    c.fillStyle = '#d3ccc2'
    c.fillRect(-32, -325, 40, 14)
    c.fillRect(-31, -311, 12, 28)
    c.fillStyle = '#bbb6b1'
    for (let x = -30; x < 9; x += 5) c.fillRect(x, -325, 0.63, 14)
    for (let z of [-322, -316]) c.fillRect(-32, z, 40, 0.65)
    c.fillStyle = walk
    // JDUC plaza wraps the Union and University corner.
    c.save()
    c.translate(-14.68, -231.02)
    c.rotate(0.079)
    c.fillStyle = '#d6cfc2'
    c.fillRect(-18, -1, 78, 25)
    c.fillRect(-19, -49, 20, 50)
    c.fillStyle = '#bdb7ae'
    for (let u = -16; u < 60; u += 4) c.fillRect(u, u < 0 ? -49 : 0, 0.24, u < 0 ? 73 : 24)
    for (let d = -48; d < 24; d += 4) c.fillRect(-18, d, d < 0 ? 18 : 78, 0.24)
    c.restore()
    // Union Street's stone forecourt and the Division Street service walk.
    c.save()
    c.translate(staufferFront.x, staufferFront.z)
    c.rotate(-0.25)
    c.fillStyle = '#d5cbb5'
    c.fillRect(-29, -5, 57, 10.2)
    c.fillStyle = '#bcb39f'
    for (let u = -28; u < 28; u += 3.5) c.fillRect(u, -5, 0.09, 10.2)
    for (let d = -4; d < 5; d += 1.65) c.fillRect(-29, d, 57, 0.07)
    c.restore()
    c.fillRect(-61, -314, 21, 66)
    c.fillRect(-51, -333, 11, 20)
    c.fillRect(128, -398, 8, 54)
    c.fillRect(134, -373, 24, 4)
    divisionPaving(c)
    for (let [w, p] of roads) if (w >= 6) path(c, p, null, '#ede2ca', w + 1)
    for (let [w, p] of roads) if (w >= 6) path(c, p, null, asphalt, w)
    c.setLineDash([3.7, 5])
    for (let [w, p] of roads) if (w >= 7) path(c, p, null, '#ffdc84', 0.29)
    c.setLineDash([])
    for (let z of [-21.9, 27, -62, -185, -230])
      for (let j = 0; j < 8; j++) {
        c.fillStyle = '#fcf2da'
        c.fillRect(-40.9 + j * 1.1, z - 1.95, 0.6, 3.9)
      }
    for (let [, , p] of buildings) for (let w of [5, 2.5, 1]) path(c, p, null, '#44362524', w)
    path(c, water, '#62b7c9', '#ebd38b', 3)
    // Let the recessed Beamish landing and stairs show through the sidewalk.
    c.save()
    c.translate(beamish.x, beamish.z)
    c.rotate(Math.PI / 2 + beamish.angle)
    c.clearRect(5, -0.05, 13.2, beamish.edge + 0.16)
    c.clearRect(16, -9.35, 2.2, 9.4)
    c.clearRect(beamish.stairs - beamish.width / 2 - 0.12, beamish.edge, beamish.width + 0.24, 0.81)
    c.restore()
    // Opening in the terrain for the steps below the bookstore canopy.
    c.save()
    c.translate(116.12, -103.97)
    c.rotate(-0.038)
    c.clearRect(-12.96, -2.01, 12.87, 4.02)
    c.restore()
  })
  const c = map.getContext('2d')
  const pixels = c.getImageData(0, 0, size, size).data
  const pitches = land.filter(([kind]) => kind === 'pitch')
  function isGrass(x, z) {
    if (onTrack(x, z) || pitches.some(([, ring]) => inside(x, z, ring))) return false
    const i = 4 * (Math.floor(res * (z + 600)) * size + Math.floor(res * (x + 600)))
    return pixels[i + 1] > pixels[i] && pixels[i + 2] < 148 && pixels[i] > 125
  }
  const detail = paint(512, (c) => {
    c.fillStyle = '#8d9768'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 29000; i++) {
      const x = rnd() * 512,
        y = rnd() * 512
      c.strokeStyle = ['#b9c28c', '#68794e', '#9aab67', '#d3c18d', '#78894f'][i % 5]
      c.lineWidth = 0.6 + rnd() * 0.9
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + 2, y - 2, x - 2 + rnd() * 5, y - 2 - rnd() * 8)
      c.stroke()
    }
  })
  detail.wrapS = detail.wrapT = T.RepeatWrapping
  const floor = new T.PlaneGeometry(1200, 1200, heights.length - 1, heights.length - 1)
  floor.rotateX(-Math.PI / 2)
  const pos = floor.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setY(i, terrain(pos.getX(i), pos.getZ(i)))
  floor.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({ map: tex(map), alphaTest: 0.5 })
  applyTurf(mat, detail)
  const field = new T.Mesh(floor, mat)
  field.receiveShadow = true
  scene.add(field)
  const waterplane = new T.Mesh(new T.PlaneGeometry(2400, 1200), new T.MeshBasicMaterial({ color: 0x74bfd0 }))
  waterplane.rotation.x = -Math.PI / 2
  waterplane.position.set(0, -16.39, 712)
  scene.add(waterplane)
  const furniture = batch()
  posts(furniture)
  nixonBleachers(scene)
  for (let [x, z] of [
    [-25, 5],
    [-25, 18],
    [-25, -9],
    [-48, -16],
    [-24, -42],
    [-23, -85],
    [-28, -130],
    [-48, 56],
    [-25, 89],
    [102, 59],
    [191, 41],
  ]) {
    // Include the seat ends and backrest, not just the bench centre.
    if (overlapsStreet(x, z, 1.35)) continue
    const y = ground(x, z)
    for (let j = -2; j <= 2; j++) {
      furniture.cube(x + 0.13 * j, y + 0.5, z, 0.113, 0.09, 2.48, 0xa4582d)
      if (j > 0) furniture.cube(x + 0.33, y + 0.58 + 0.2 * j, z, 0.095, 0.168, 2.48, 0xb65a29)
    }
    for (let u of [-0.95, 0.95]) {
      furniture.cube(x, y + 0.26, z + u, 0.59, 0.48, 0.087, 0x283340)
      furniture.cube(x + 0.33, y + 0.66, z + u, 0.087, 0.79, 0.085, 0x283340)
    }
    addBlock(box(x, z, 0.62, 2.44))
  }
  furniture.mesh(scene)
  c.scale(res, res)
  c.translate(600, 600)
  function shadow(x, z, r) {
    let g = c.createRadialGradient(x, z, 0, x, z, r)
    g.addColorStop(0, '#37253770')
    g.addColorStop(1, '#40272a00')
    c.fillStyle = g
    c.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
  const planted = [],
    parts = new Map(),
    geom = new T.DodecahedronGeometry(1, 0),
    dummy = new T.Object3D()
  const palette = [0xffb31d, 0xe75c20, 0xbac632, 0xcb3925, 0xf28918, 0xffcc38, 0x83ac3e, 0x519453, 0xef7036]
  function cluster(x, z) {
    const key = Math.floor(x / 130) + 100 * Math.floor(z / 130)
    if (!parts.has(key)) parts.set(key, { foliage: [], trunks: batch() })
    return parts.get(key)
  }
  // Keep tree trunks and crowns away from entrances and the first few metres behind the camera.
  const approaches = stops.concat(extra).map(({ x, z, tx, tz }) => {
    const dx = tx - x,
      dz = tz - z,
      d = Math.hypot(dx, dz)
    return (a, b) => {
      const t = ((a - x) * dx + (b - z) * dz) / d
      return t >= -8 && t <= d + 1 && Math.abs((a - x) * dz - (b - z) * dx) / d < (t < 1 ? 3.4 : 5.4)
    }
  })
  function plant(x, z, h = 6 + rnd() * 7, color = palette[(rnd() * palette.length) | 0], forced = false) {
    if (
      !forced &&
      (!isGrass(x, z) ||
        // Keep the broad museum frontage and the glass stair and entrance towers visible.
        (x > -32 && x < 10 && z > -326 && z < -306) ||
        (x > -242 && x < -147 && z > -235 && z < -181) ||
        (x > -155 && x < -101 && z > -203 && z < -180) ||
        (x > 107 && x < 174 && z < -215 && z > -321) ||
        (x > -68 && x < -40 && z > 52 && z < 101) ||
        (x > -202 && x < -159 && z > -201 && z < -171) ||
        (x > 100 && x < 124 && z > -24 && z < 1) ||
        blocked(x, z, 2) ||
        planted.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 32) ||
        approaches.some((test) => test(x, z)) ||
        (x > -52 && x < 7 && z > -40 && z < 53))
    )
      return
    // Keep the Union Street doors visible from across the street.
    if (z > -179 && z < -159 && x > 181 && x < 203) x += x < 191 ? -13 : 14
    if (z > -278 && z < -202 && x > -34 && x < 46) return
    if (z > -226 && z < -201 && x > 164 && x < 182) z -= 19
    // Check the final trunk location even for hand-placed and shifted trees.
    if (overlapsStreet(x, z, h * 0.036 + 0.25)) return
    if (!forced && blocked(x, z, 0.45)) return
    if (!forced && x > -122 && x < -48 && z > -242 && z < -220) return
    let { foliage, trunks } = cluster(x, z),
      y = ground(x, z)
    planted.push([x, z])
    addBlock(box(x, z, h * 0.046, h * 0.046))
    shadow(x, z, h * 0.42)
    trunks.rod(x, y - 0.2, z, h * 0.036, h * 0.74, 0x65402c, h * 0.009, 7)
    for (let j = 0; j < 3; j++) {
      const a = j * 2.1 + rnd(),
        u = Math.cos(a) * h * 0.14,
        v = Math.sin(a) * h * 0.14
      for (let k of [0, 1]) {
        const t = (s, l) => [x + l * u + s * k, y + h * (0.26 + l * 0.33), z + l * v + s * (1 - k)]
        trunks.quad(t(-0.21, 0), t(0.21, 0), t(0.09, 1), t(-0.09, 1), 0x523128)
      }
    }
    const count = h > 9 ? 12 : 8
    for (let j = 0; j < count; j++) {
      const a = j * 2.399,
        dist = j ? h * (0.11 + rnd() * 0.107) : 0,
        r = h * (0.154 + rnd() * 0.095)
      dummy.position.set(
        x + Math.sin(a) * dist,
        y + h * (j ? 0.52 + rnd() * 0.28 : 0.86),
        z + Math.cos(a) * dist,
      )
      dummy.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3)
      dummy.scale.set(r, r * (1 + rnd() * 0.38), r)
      dummy.updateMatrix()
      foliage.push([
        dummy.matrix.clone(),
        new T.Color(color)
          .offsetHSL((rnd() - 0.5) * 0.034, 0.01, (rnd() - 0.5) * 0.11)
          .multiplyScalar(j ? 0.74 + rnd() * 0.36 : 1.08),
      ])
    }
  }
  for (let p of [
    [-13, -15, 10, 0xffa709],
    [-16, 0, 6, 0xc0c133],
    [-46, -3, 15, 0xcf4020],
    [-45, 28, 12, 0xf79516],
    [-22, 43, 13, 0xe04420],
    [-18, -31, 13, 0xc8431a],
    [-22, -38, 12, 0xf5ad16],
    [-51, -48, 11, 0xffb116],
  ])
    plant(...p, true)
  for (let [x, z] of trees) plant(x, z)
  for (let i = 0; i < 3800; i++) plant(rnd() * 1110 - 585, rnd() * 960 - 540)
  for (const [u, h, color] of [
    [-24, 3.8, 0x9eb04c],
    [-1, 5.3, 0xba7c45],
    [12, 4.1, 0xa8ab52],
  ]) {
    const { x, z, dx, dz } = staufferFront
    plant(x + u * dx - 3.4 * dz, z + u * dz + 3.4 * dx, h, color, true)
  }
  // Frame the Smith lawn without obscuring the new entrance or the sign.
  plant(-155, -212, 8.3, 0xb6b543, true)
  plant(-150, -220, 6.1, 0xd48629, true)
  // Small trees along Kin's Division Street hedge keep the glass corner open.
  plant(155.84, -276.74, 4.66, 0xc1b132, true)
  plant(156.61, -283.91, 5.54, 0xadbd54, true)
  for (let { foliage, trunks } of parts.values()) {
    trunks.mesh(scene)
    const m = new T.InstancedMesh(geom, new T.MeshLambertMaterial({ flatShading: true }), foliage.length)
    foliage.forEach(([mat, col], i) => {
      m.setMatrixAt(i, mat)
      m.setColorAt(i, col)
    })
    m.castShadow = m.receiveShadow = true
    scene.add(m)
  }
  // Little copper and yellow leaves on the paths
  const b = batch()
  for (let [x, z] of planted)
    if (Math.abs(x) < 333 && Math.abs(z) < 390) {
      for (let j = 0; j < 26; j++) {
        const a = rnd() * 6.28,
          d = rnd() * 6,
          u = x + Math.cos(a) * d,
          v = z + Math.sin(a) * d,
          y = ground(u, v) + 0.026,
          r = 0.04 + rnd() * 0.09
        b.quad(
          [u - r, y, v],
          [u, y + 0.03, v - r * 0.45],
          [u + r * 0.65, y, v + 0.01],
          [u + r * 0.2, y, v + r * 0.7],
          palette[(rnd() * 6) | 0],
        )
      }
    }
  b.mesh(scene).castShadow = false
}
export function sky(scene) {
  const material = new T.ShaderMaterial({
    uniforms: { zenith: { value: new T.Color(0x3589db) }, horizon: { value: new T.Color(0xfff4d1) } },
    side: T.BackSide,
    depthWrite: false,
    vertexShader:
      'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 zenith,horizon; varying vec3 v;
    void main(){float h=max(normalize(v).y,0.);gl_FragColor=vec4(mix(horizon,zenith,1.-exp(-4.2*h)),1.);
    #include <colorspace_fragment>
    }`,
  })
  const sky = new T.Mesh(new T.SphereGeometry(680, 36, 24), material)
  sky.renderOrder = -10
  scene.add(sky)
  const group = new T.Group(),
    cloud = new T.DodecahedronGeometry(1, 1),
    cm = new T.MeshLambertMaterial({ color: 0xfff8ec, fog: false })
  const clouds = new T.InstancedMesh(cloud, cm, 180),
    temp = new T.Object3D()
  for (let i = 0; i < 180; i++) {
    const a = ((i / 10) | 0) * 0.35,
      d = 440 + rnd() * 23,
      w = ((i % 10) - 5) * 10,
      h = 8 + rnd() * 18
    temp.position.set(
      Math.sin(a) * d + w * Math.cos(a),
      75 + Math.sin(((i / 10) | 0) * 43) * 44 + h * 0.5,
      Math.cos(a) * d - w * Math.sin(a),
    )
    temp.scale.set(18 + rnd() * 19, h * 0.7, 23)
    temp.updateMatrix()
    clouds.setMatrixAt(i, temp.matrix)
  }
  group.add(clouds)
  sky.add(group)
  return { sky, group, material }
}
