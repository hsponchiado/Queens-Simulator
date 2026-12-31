import { divisionPaving, divisionPlaza, divisionLane, divisionStripes } from './divisionLot.js'
import { streetworks, WALK, YARD } from './paving.js'
import { litter } from './underfoot.js'
import { applyTurf, posts, nixonBleachers, onTrack, trackRing } from './fields.js'
import * as T from 'three'
import { batch, tex, paint } from './mesh.js'
import { insideArena } from './snowRules.js'
import { rim, streetLamps } from './night.js'
import { lawn, lawnMask, leafy, night, wind } from './foliage.js'
import {
  ground,
  beamish,
  arcade,
  libraryTrees,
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
  free,
  segmentDistance,
  addBlock,
  box,
  clamp,
} from './map.js'
const rnd = randGen(235)
// Paved strips to the doors that the mapped paths leave out: both ends and a width.
const courts = [
  [-29, 27, -11, 27, 9.8],
  [-30, -61, -12, -61, 8],
  [0.77, -6, 0.77, -22, 4.71],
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
]
const turnedBox = (x, z, angle, u, v, w, d) =>
  box(u + w / 2, v + d / 2, w, d).map(([a, b]) => [
    x + a * Math.cos(angle) - b * Math.sin(angle),
    z + a * Math.sin(angle) + b * Math.cos(angle),
  ])
// Both street fronts of Stauffer Library are paved, leaving a square bed round each tree.
function libraryPaving() {
  const { x, z, dx, dz, angle } = arcade,
    turned = (u, v, w, d) => [turnedBox(x, z, -angle, u, v, w, d), -angle],
    along = (a, b) => (a - x) * dx + (b - z) * dz,
    union = libraryTrees.filter(([, b]) => b > -232).map(([a, b]) => along(a, b)),
    avenue = libraryTrees.filter(([, b]) => b < -232).map(([, b]) => b)
  const strips = [
    turned(-27, -4, 54, 8),
    turned(-27, 8, 54, 3.6),
    turned(-27, -15.5, 4.5, 14),
    [box(-57, -281, 9, 66)],
    [box(-43.9, -281, 7.8, 66)],
    [box(-54, -322.5, 28, 19)],
    [box(-52, -235, 20, 28)],
  ]
  // The gaps between neighbouring beds, and the ends of each row.
  const gaps = (at, from, to) => {
    const beds = at.sort((a, b) => a - b).flatMap((t) => [t - 1.65, t + 1.65])
    return [from, ...beds, to].flatMap((a, i, all) => (i % 2 ? [] : [[a, all[i + 1] - a]]))
  }
  for (const [u, w] of gaps(union, -27, 27)) strips.push(turned(u, -4, w, 15.6))
  for (const [v, d] of gaps(avenue, -314, -248)) strips.push([box(-50.5, v + d / 2, 21, d)])
  return strips
}
// Plazas painted as plain shapes, with the direction of their paving.
const plazas = [
  [box(51, -388.5, 22, 51)],
  [box(31, -321.5, 48, 13)],
  [box(46, -332.5, 12, 15)],
  [box(-12, -318, 40, 14)],
  [box(-25, -297, 12, 28)],
  [box(132, -371, 8, 54)],
  [box(146, -371, 24, 4)],
  [turnedBox(-14.68, -231.02, 0.079, -18, -1, 78, 25), 0.079],
  [turnedBox(-14.68, -231.02, 0.079, -19, -49, 20, 50), 0.079],
  ...libraryPaving(),
  [divisionPlaza, 0.063],
]
// The middle of an outline and how far it reaches.
function spread(p) {
  const [xs, zs] = [0, 1].map((i) => p.map((q) => q[i])),
    [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
  return [(a + b) / 2, (c + d) / 2, Math.max(b - a, d - c) / 2]
}
export function landscape(scene) {
  const size = 4096,
    res = size / 1200
  const grass = '#a5bf60',
    walk = '#e7d5bb',
    asphalt = '#949092'
  const works = streetworks(roads, {
    size: 1200,
    main: true,
    height: terrain,
    clear: (x, z) => !blocked(x, z, 0.1) && !(z > 260 && inside(x, z, water)) && !onTrack(x, z, 1),
    zebras: [-21.9, 27, -62, -185, -230].map((z) => [-37, z, 9, 3.9, Math.PI / 2]),
    crossing: 2.2,
    stripes: divisionStripes,
  })
  const { field: areas } = works
  for (const [x, z, X, Z, w] of courts)
    areas.line(WALK, w, [
      [x, z],
      [X, Z],
    ])
  for (const [p, angle] of plazas) areas.ring(WALK, p, angle)
  areas.ring(WALK, divisionLane, 0, true)
  areas.ring(YARD, divisionLane)
  for (const [k, p] of land) if (k !== 'pitch') areas.ring(k === 'lot' ? YARD : WALK, p)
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
    for (const [x, z, X, Z, w] of courts)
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
    // Athlete’s Walk and the paved apron below the JDUC overhang.
    c.fillStyle = '#d3ccc2'
    c.fillRect(-32, -325, 40, 14)
    c.fillRect(-31, -311, 12, 28)
    c.fillStyle = walk
    // JDUC plaza wraps the Union and University corner.
    c.save()
    c.translate(-14.68, -231.02)
    c.rotate(0.079)
    c.fillStyle = '#d6cfc2'
    c.fillRect(-18, -1, 78, 25)
    c.fillRect(-19, -49, 20, 50)
    c.restore()
    // The fronts of Stauffer Library and the Division Street service walk.
    for (const [p] of libraryPaving()) path(c, p, '#d5cbb5')
    c.fillStyle = '#d5cbb5'
    c.fillRect(128, -398, 8, 54)
    c.fillRect(134, -373, 24, 4)
    divisionPaving(c)
    for (let [w, p] of roads) if (w >= 6) path(c, p, null, '#ede2ca', w + 1)
    for (let [w, p] of roads) if (w >= 6) path(c, p, null, asphalt, w)
    works.paint(c)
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
  const green = (r, g, b) => g > r && b < 148 && r > 125
  // Dry yellow patches are still lawn, unlike the kerbs beside them.
  const blades = (r, g, b) => g > r * 0.94 && b < g * 0.72 && r > 90
  function isGrass(x, z) {
    if (onTrack(x, z) || pitches.some(([, ring]) => inside(x, z, ring))) return false
    const i = 4 * (Math.floor(res * (z + 600)) * size + Math.floor(res * (x + 600)))
    return green(pixels[i], pixels[i + 1], pixels[i + 2])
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
  const surface = tex(map)
  const mat = new T.MeshLambertMaterial({ map: surface, alphaTest: 0.5 })
  works.build(scene)
  applyTurf(mat, detail, areas, asphalt, grass)
  const field = new T.Mesh(floor, mat)
  field.receiveShadow = true
  scene.add(field)
  const solids = [...buildings.map(([, , p]) => p), ...land.map(([, p]) => p), trackRing]
  lawn(scene, surface, 1200, lawnMask(pixels, 1200, blades, solids, areas), true)
  const waterplane = new T.Mesh(
    new T.PlaneGeometry(2400, 1200),
    new T.MeshLambertMaterial({ color: 0x74bfd0 }),
  )
  waterplane.rotation.x = -Math.PI / 2
  waterplane.position.set(0, -16.39, 712)
  scene.add(waterplane)
  const furniture = batch()
  posts(furniture, scene)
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
    parts = new Map()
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
    planted.push([x, z, h, color])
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
    // Vary the habit by location: round, upright or spreading, always inside the same envelope.
    const [wide, tall] = [
      [1, 1],
      [0.78, 1.14],
      [1.08, 0.86],
    ][Math.abs(Math.floor(x * 7 + z * 13)) % 3]
    const crown = [x, y + h * 0.7, z, h * 0.4]
    const count = h > 9 ? 12 : 8
    for (let j = 0; j < count; j++) {
      const a = j * 2.399,
        dist = j ? h * wide * (0.14 + rnd() * 0.1) : 0,
        r = h * (0.13 + rnd() * 0.08)
      const puff = {
        x: x + Math.sin(a) * dist,
        y: y + h * (0.7 + (j ? rnd() * 0.32 - 0.19 : 0.17) * tall),
        z: z + Math.cos(a) * dist,
        turn: rnd() * 3 + rnd() * 3 + rnd() * 3,
        w: r,
        h: r * (0.9 + rnd() * 0.3),
        crown,
        color: new T.Color(color).offsetHSL((rnd() - 0.25) * 0.045, 0.01, (rnd() - 0.5) * 0.09),
      }
      if (j) puff.color.multiplyScalar(0.84 + rnd() * 0.3)
      foliage.push(puff)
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
  for (const t of trees) if (!libraryTrees.includes(t)) plant(...t)
  for (let i = 0; i < 3800; i++) plant(rnd() * 1110 - 585, rnd() * 960 - 540)
  // The young maples that line both fronts of Stauffer Library.
  for (const [x, z] of libraryTrees)
    plant(x, z, 4.6 + (Math.abs(x + z) % 1.3), z > -231 ? 0xc3a23c : 0xd9702a, true)
  // Frame the Smith lawn without obscuring the new entrance or the sign.
  plant(-155, -212, 8.3, 0xb6b543, true)
  plant(-150, -220, 6.1, 0xd48629, true)
  // Small trees along Kin's Division Street hedge keep the glass corner open.
  plant(155.84, -276.74, 4.66, 0xc1b132, true)
  plant(156.61, -283.91, 5.54, 0xadbd54, true)
  for (let { foliage, trunks } of parts.values()) {
    trunks.mesh(scene)
    leafy(scene, foliage)
  }
  litter(scene, planted, areas, terrain, true)
  const views = [...stops, ...extra],
    keep = land.filter(([k]) => k !== 'plaza').map(([, p]) => [p, ...spread(p)])
  streetLamps(scene, false, [...roads, ...rim(land.filter(([k]) => k === 'lot').map(([, p]) => p))], {
    height: ground,
    clear: (x, z) =>
      free(x, z) &&
      !insideArena(x, z) &&
      !views.some((p) => segmentDistance(x, z, [p.x, p.z], [p.tx, p.tz]) < 2.4) &&
      !keep.some(([p, cx, cz, r]) => Math.abs(x - cx) < r && Math.abs(z - cz) < r && inside(x, z, p)),
  })
  return planted
}
// Four towering clouds modelled as heaps of lit spheres with a noisy outline.
// Red carries the light and green the coverage, so the sky can recolour lit and shaded sides.
function cumulus() {
  const r = randGen(77),
    n = 512,
    grid = Array.from({ length: 1024 }, r)
  const smooth = (t) => t * t * (3 - 2 * t)
  function noise(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y),
      a = smooth(x - i),
      at = (u, v) => grid[((v & 31) << 5) | (u & 31)]
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * a,
      low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * a
    return top + (low - top) * smooth(y - j)
  }
  const fray = (x, y) => (noise(x / 30, y / 30) - 0.5) * 13 + (noise(x / 9, y / 9) - 0.5) * 9
  const drift = new Float32Array(n * n)
  for (let i = 0; i < n * n; i++) drift[i] = fray(i % n, Math.floor(i / n))
  return paint(2 * n, (c) => {
    for (let k = 0; k < 4; k++) {
      const depth = new Float32Array(n * n),
        image = c.createImageData(n, n)
      for (let i = 3; i < image.data.length; i += 4) image.data[i] = 255
      const ball = (x, y, z, size, level) => {
        for (let j = Math.max(0, Math.floor(y - size - 25)); j < Math.min(n, y + size + 25); j++)
          for (let i = Math.max(0, Math.floor(x - size - 25)); i < Math.min(n, x + size + 25); i++) {
            const p = j * n + i,
              u = (i + drift[p] - x) / size,
              v = (j + drift[(p + 9999) % (n * n)] - y) / size,
              q = 1 - u * u - v * v
            if (q <= 0) continue
            const w = Math.sqrt(q),
              tone = 0.42 - 0.3 * u - 0.5 * v + 0.16 * w - (0.3 * (j - 150)) / 260
            image.data[4 * p + 1] = Math.max(
              image.data[4 * p + 1],
              255 *
                smooth(Math.min(1, q * 2.4)) *
                smooth(clamp((425 - j - drift[p]) / 50, 0, 1)) *
                smooth(clamp((250 - Math.abs(i - 256)) / 40, 0, 1)),
            )
            const near = z + w * size - depth[p]
            if (near <= 0) continue
            depth[p] += near
            // Blend across each crease for a brushed rather than a faceted surface.
            const mix = depth[p] === near ? 1 : Math.min(1, near / 16)
            image.data[4 * p] += (255 * clamp(tone, 0, 1) - image.data[4 * p]) * mix
          }
        if (level)
          for (let i = 0; i < 6; i++) {
            const a = -0.35 - r() * 2.45
            ball(
              x + Math.cos(a) * size * 0.82,
              y + Math.sin(a) * size * 0.7,
              z + (r() - 0.3) * size * 0.8,
              size * (0.36 + r() * 0.22),
              level - 1,
            )
          }
      }
      const peak = [250, 190, 310, 225][k]
      for (let i = 0; i < 7; i++) {
        const x = 95 + i * 54,
          tall = Math.exp(-(((x - peak) / [95, 120, 80, 150][k]) ** 2))
        for (let y = 395; y > 380 - tall * [215, 120, 170, 75][k]; y -= 48)
          ball(x + (r() - 0.5) * 24, y, 60 * tall, 34 + tall * 34, 2)
      }
      c.putImageData(image, (k % 2) * n, (k >> 1) * n)
    }
  })
}
function wisps() {
  const r = randGen(501)
  const t = paint(512, (c) => {
    c.fillStyle = '#000'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 520; i++) {
      const x = r() * 512,
        y = r() * 512,
        w = 26 + r() * 70,
        k = 0.12 + r() * 0.25
      for (const a of [-512, 0, 512])
        for (const b of [-512, 0, 512]) {
          if (Math.abs(x + a - 256) > 360 || Math.abs(y + b - 256) > 360) continue
          c.save()
          c.translate(x + a, y + b + 26 * Math.sin((x / 512) * 6.283))
          c.scale(1, k)
          const g = c.createRadialGradient(0, 0, 0, 0, 0, w)
          g.addColorStop(0, i % 3 ? '#ffffff24' : '#00000030')
          g.addColorStop(1, i % 3 ? '#ffffff00' : '#00000000')
          c.fillStyle = g
          c.fillRect(-w, -w, 2 * w, 2 * w)
          c.restore()
        }
    }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
export function sky(scene) {
  // The old clouds drew these numbers before the trees did. Skip them to keep every tree in place.
  for (let i = 0; i < 540; i++) rnd()
  const uniforms = {
    zenith: { value: new T.Color(0x3589db) },
    horizon: { value: new T.Color(0xfff4d1) },
    sunColor: { value: new T.Color(0xffedc9) },
    sunDir: { value: new T.Vector3(0, 1, 0) },
    cloudColor: { value: new T.Color(0xffffff) },
    cloudShade: { value: new T.Color(0x9fb2d0) },
    cloudOpacity: { value: 1 },
    cover: { value: 0 },
    night,
    wind,
  }
  const material = new T.ShaderMaterial({
    uniforms: { ...uniforms, wisps: { value: wisps() } },
    side: T.BackSide,
    depthWrite: false,
    vertexShader:
      'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 zenith,horizon,sunColor,sunDir,cloudColor; uniform float night,wind,cloudOpacity,cover;
    uniform sampler2D wisps; varying vec3 v;
    void main(){
      vec3 d=normalize(v); float h=max(d.y,0.),s=max(dot(d,sunDir),0.);
      vec3 k=mix(horizon,zenith,1.-exp(-3.6*h));
      k=mix(k,zenith*.72,smoothstep(.35,1.,h)*.6);
      // Warm the air around the sun, most of all near the horizon.
      k+=sunColor*(pow(s,6.)*.16*(1.-h)+pow(s,48.)*.22)*(1.-night*.75)*(1.-cover);
      vec2 cell=d.xz/(1.+d.y)*210.,id=floor(cell);
      vec3 star=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9))))*43758.5453);
      float twinkle=.7+.3*sin(wind*(1.+star.y*2.)+star.x*40.);
      k+=night*(1.-cover)*smoothstep(.02,.3,h)*step(.965,star.z)*twinkle*(.2+1.1*star.x*star.x)*smoothstep(.26,.04,distance(fract(cell),.3+.4*star.xy));
      vec2 u=d.xz/(d.y+.16);
      float w=texture2D(wisps,u*.16+wind*vec2(.0011,.0006)).r*1.25+texture2D(wisps,u.yx*.37-wind*vec2(.0008,.0017)).r*.5;
      w=smoothstep(.42,1.05,w)*smoothstep(.02,.3,h)*cloudOpacity;
      k=mix(k,cloudColor,w*.62*(1.-night*.55));
      // A crisp disc: the sun by day, a softly mottled moon at night.
      float disc=smoothstep(mix(.99925,.9994,night),mix(.9995,.99955,night),dot(d,sunDir));
      float craters=.86+.14*sin(d.x*190.+sin(d.y*230.))*sin(d.z*210.);
      k=mix(k,mix(sunColor*2.6+.12,vec3(.95,.96,1.)*craters,night),disc*(1.-w*.6)*(1.-cover));
      gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
    }`,
  })
  const sky = new T.Mesh(new T.SphereGeometry(680, 36, 24), material)
  // Fill only the pixels that no building or tree has covered.
  sky.renderOrder = 10
  scene.add(sky)
  const group = new T.Group(),
    r = randGen(31),
    dummy = new T.Object3D(),
    count = 27
  const card = new T.PlaneGeometry(1, 1)
  const clouds = new T.InstancedMesh(
    card,
    new T.ShaderMaterial({
      uniforms: { ...uniforms, map: { value: cumulus() } },
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float kind; varying vec2 vUv; varying vec3 v;
      void main(){ vUv=(uv+vec2(mod(kind,2.),1.-floor(kind/2.)))*.5;
      vec4 p=instanceMatrix*vec4(position,1.); v=(modelMatrix*p).xyz-cameraPosition;
      gl_Position=projectionMatrix*modelViewMatrix*p; }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 cloudColor,cloudShade,horizon,sunColor,sunDir;
      uniform float cloudOpacity,cover; varying vec2 vUv; varying vec3 v;
      void main(){
        vec4 t=texture2D(map,vUv); vec3 d=normalize(v);
        vec3 k=mix(cloudShade,cloudColor,smoothstep(.08,.6,t.r));
        k+=sunColor*pow(max(dot(d,sunDir),0.),12.)*.3*(1.-cover);
        k=mix(horizon,k,smoothstep(-.02,.2,d.y)*.8+.12);
        gl_FragColor=vec4(k,t.g*cloudOpacity);
        #include <colorspace_fragment>
      }`,
    }),
    count,
  )
  const kinds = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const high = i % 3 === 0,
      a = (i / count) * 6.283 + (r() - 0.5) * 0.25,
      d = high ? 430 : 520 - i,
      w = (high ? 170 : 300) + r() * 170,
      h = w * (high ? 0.62 : 0.86)
    kinds[i] = high ? 1 + 2 * (i % 2) : (i * 7) % 4
    dummy.position.set(Math.sin(a) * d, (high ? 130 + r() * 90 : 4 + r() * 26) + h * 0.3, Math.cos(a) * d)
    dummy.lookAt(0, dummy.position.y, 0)
    dummy.scale.set(w * (r() < 0.5 ? -1 : 1), h, 1)
    dummy.updateMatrix()
    clouds.setMatrixAt(i, dummy.matrix)
  }
  card.setAttribute('kind', new T.InstancedBufferAttribute(kinds, 1))
  clouds.material.side = T.DoubleSide
  clouds.frustumCulled = false
  clouds.renderOrder = -9
  group.add(clouds)
  sky.add(group)
  return { sky, group, material }
}
