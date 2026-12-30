import { richardsonCrowd } from './richardsonCrowd.js'
import { footballTeams } from './richardsonTeams.js'
import { bowl, bank, pavilion, south, southApronHeight } from './westPlan.js'
import { gaels } from './fields.js'
import * as T from 'three'
import { batch, paint, white } from './mesh.js'
import { path, box, randGen, segmentDistance, inside, near } from './map.js'
import { life } from './life.js'
import { lawn, lawnMask, leafy } from './foliage.js'
import { glassy } from './shine.js'
import { snowyMap } from './winter.js'
import { traffic, frame } from './traffic.js'
import { litter } from './underfoot.js'
import { dress } from './smallLife.js'
import { streetworks, pavedMap, WALK, YARD } from './paving.js'
import { parkedCar } from './divisionLot.js'
import {
  westRoads,
  halls,
  footprints,
  lots,
  yards,
  turned,
  wood,
  westBenches,
  pitches,
  westFree,
  westBlocked,
  obstacles,
  westStops,
  westExtra,
} from './westPlan.js'
import { stadium } from './richardson.js'
import { westHalls } from './westHalls.js'
const asphalt = '#787980',
  grass = '#9db95e'
// The concrete around the stadium and the lane behind its west stand.
const concrete = [
  box(bowl.x, bowl.z, 2 * (bowl.halfWidth + bank) + 14, 2 * (bowl.halfLength + bank) + 8),
  box(2, bowl.z, 28, 150),
  box(bowl.x, south.back + 5, 2 * south.width, 13),
  box(pavilion.x, pavilion.back - 1, pavilion.width + 4, 18),
]
const lane = box(-138, bowl.z, 33, 205)
const court = box(78.9, 221.5, 12, 32)
function surface(c, map, works) {
  const rnd = randGen(723)
  c.fillStyle = map ? '#a9c995' : grass
  c.fillRect(-600, -600, 1200, 1200)
  if (!map) {
    for (let i = 0; i < 24000; i++) {
      c.fillStyle = rnd() < 0.5 ? '#50702d0e' : '#fff38a13'
      c.beginPath()
      c.arc(rnd() * 800 - 400, rnd() * 800 - 400, rnd() * 9, 0, 7)
      c.fill()
    }
    for (let i = 0; i < 530000; i++) {
      c.fillStyle = rnd() < 0.5 ? '#3e592728' : '#fffbb132'
      c.fillRect(rnd() * 500 - 250, rnd() * 660 - 330, 0.16, 0.31)
    }
  }
  for (const p of yards) path(c, p, map ? '#dedacc' : '#888786')
  if (map) path(c, wood, '#8db07c')
  for (const [x, z, w, d] of pitches) {
    path(c, box(x, z, w, d), map ? '#548d65' : '#79a248')
    c.strokeStyle = '#fffee1'
    c.lineWidth = map ? 0.9 : 0.16
    c.strokeRect(x - w / 2 + 2, z - d / 2 + 2, w - 4, d - 4)
    c.beginPath()
    c.arc(x, z, 9, 0, 7)
    c.moveTo(x - w / 2 + 2, z)
    c.lineTo(x + w / 2 - 2, z)
    c.stroke()
    for (const s of [-1, 1]) c.strokeRect(x - 20, z + s * (d / 2 - 2), 40, -s * 16)
  }
  if (!map) {
    path(c, concrete[0], '#c9c3b4')
    path(c, concrete[1], '#d3cdbf')
    path(c, lane, '#8f8e8c')
    path(c, concrete[2], '#b2ad9b')
    path(c, concrete[3], '#d3cdbf')
  }
  c.lineCap = c.lineJoin = 'round'
  // The entrance court of Duncan McArthur Hall is one slab of concrete.
  path(c, court, map ? '#fffdf2' : '#cfc9bb')
  for (let [w, p] of westRoads) path(c, p, null, map ? '#fffdf2' : '#e2d2b6', w + (w >= 6 ? 3 : 0))
  if (!map) {
    for (let [w, p] of westRoads) if (w >= 6) path(c, p, null, asphalt, w)
    works.paint(c)
  }
  if (map)
    for (const [p, , kind] of footprints)
      path(
        c,
        p,
        kind === 'stand'
          ? '#344e70'
          : /house|stair|link/.test(kind)
            ? '#c4685a'
            : kind === 'limestone'
              ? '#9aa3a5'
              : '#cfc6b4',
        '#766d64',
        0.5,
      )
}
export function westMap(c) {
  surface(c, true)
  // Show tree cover and the two playing surfaces at map scale.
  for (const [x, z, w] of obstacles)
    if (w === 0.52) {
      c.fillStyle = '#65925d88'
      c.beginPath()
      c.arc(x, z, 3.4, 0, 7)
      c.fill()
    }
  for (const side of [-1, 1]) {
    c.fillStyle = '#193451'
    c.fillRect(bowl.x - 30, bowl.z + side * 59 - 9, 60, 18)
  }
  gaels(c, bowl.x, bowl.z, 18)
}
export function buildWest(scene) {
  const solid = batch(),
    glass = batch(),
    lights = batch(),
    rnd = randGen(228)
  const { cube, rod } = solid,
    navy = 0x162c4b,
    cream = 0xf1e6d2
  const works = streetworks(westRoads, {
    size: 704,
    height: () => 0,
    clear: (x, z) => !westBlocked(x, z, 0.1),
    crossing: 5,
    // Bay lines in the car parks.
    stripes: lots.flatMap(([x, z, w, d, turn = 0]) => {
      const c = Math.cos(turn),
        s = Math.sin(turn),
        lines = []
      for (let a = 2 - w / 2; a < w / 2 - 2; a += 3)
        for (let b = 4.5 - d / 2; b < d / 2 - 2.5; b += 13)
          lines.push([x + a * c - b * s, z + a * s + b * c, -s, c, 5, 0.13])
      return lines
    }),
  })
  const { field: areas } = works
  for (const p of [...concrete, court]) areas.ring(WALK, p)
  for (const [w, p] of westRoads) if (w >= 6) areas.line(WALK, w + 3, p, false)
  for (const p of [...yards, lane]) areas.ring(YARD, p)
  const texture = paint(4096, (c) => {
    c.scale(4096 / 704, 4096 / 704)
    c.translate(352, 352)
    surface(c, false, works)
  })

  // Mown practice turf, lots, buildings and the whole stadium stay clear of long grass.
  const pixels = texture.image.getContext('2d').getImageData(0, 0, 4096, 4096).data
  const solids = [...pitches.map((p) => box(...p)), ...yards, ...footprints.map(([p]) => p)]
  solids.push(box(bowl.x, bowl.z + 10, 2 * (bowl.halfWidth + bank) + 14, 2 * (bowl.halfLength + bank) + 46))
  lawn(
    scene,
    texture,
    704,
    lawnMask(pixels, 704, (r, g, b) => g > r + 6 && g > b + 30, solids, areas),
  )

  works.build(scene)
  const ground = pavedMap(areas, asphalt, grass)
  // Cut through both the textured ground and the distant grass fallback.
  const { x, z, halfWidth: w, halfLength: d } = bowl
  const apron = batch()
  const bound = w + bank
  const left = x - bound,
    right = x + bound
  const columns = [left, left + 7, right - 7, right]
  const levels = [south.start, south.back, south.apronEnd - 10, south.apronEnd]
  for (let j = 1; j < levels.length; j++) {
    for (let i = 1; i < columns.length; i++) {
      const a = columns[i - 1],
        b = columns[i],
        front = levels[j - 1],
        back = levels[j]
      const pts = [
        [a, front],
        [a, back],
        [b, back],
        [b, front],
      ].map(([u, v]) => [u, southApronHeight(u, v), v])
      apron.face(
        pts,
        0xffffff,
        pts.map(([u, , v]) => [0.5 + u / 704, 0.5 - v / 704]),
      )
    }
  }
  apron.mesh(scene, texture, { onBeforeCompile: ground })
  const north = z - d - bank
  for (const size of [704, 1800]) {
    const shape = new T.Shape(box(0, 0, size, size).map(([u, v]) => new T.Vector2(u, v)))
    const hole = box(x, -(north + south.apronEnd) / 2, 2 * bound, south.apronEnd - north)
    shape.holes.push(new T.Path(hole.map(([u, v]) => new T.Vector2(u, v))))
    const geo = new T.ShapeGeometry(shape)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / size + 0.5, uv.getY(i) / size + 0.5)
    const plane = new T.Mesh(
      geo,
      new T.MeshLambertMaterial({
        ...(size === 704 ? { map: texture } : { color: 0x9db95e }),
        onBeforeCompile: size === 704 ? ground : snowyMap,
      }),
    )
    plane.rotation.x = -Math.PI / 2
    plane.position.y = size === 704 ? 0 : -0.035
    plane.receiveShadow = true
    scene.add(plane)
  }
  function sign(text, x, y, z, w, h, angle = 0, bg = '#102747', fg = '#ffcc4d') {
    const t = paint(
      1024,
      (c) => {
        // Without a background only the letters show, as if fixed to the wall.
        if (bg) {
          c.fillStyle = bg
          c.fillRect(0, 0, 1024, 128)
        }
        c.fillStyle = fg
        c.font = 'bold 91px Arial'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(text, 512, 68, 971)
      },
      128,
    )
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: !bg }))
    m.position.set(x, y, z)
    m.rotation.y = angle
    scene.add(m)
  }
  stadium({ scene, solid, glass, sign, lights })
  const shrubs = []
  const animateTeams = footballTeams(scene)
  const animateCrowd = richardsonCrowd(scene)
  westHalls(scene, solid, glass, sign)
  for (const [x, z] of westBenches) {
    cube(x, 0.52, z, 0.6, 0.14, 3, 0x97512e)
    for (const t of [-1, 1]) cube(x, 0.25, z + t, 0.51, 0.5, 0.11, navy)
  }
  // Clipped hedges along the library front and beside the residence walk.
  for (const [x, z, a, b] of [
    [3, 236.6, 68, 236.6],
    [-64, 184.2, -64, 188],
    [-64, 192, -64, 196.5],
  ]) {
    const length = Math.hypot(a - x, b - z)
    for (let i = 0; i < length; i += 0.8)
      shrubs.push({
        x: x + ((a - x) * i) / length,
        y: 0.5,
        z: z + ((b - z) * i) / length + 0.2 * Math.sin(i * 7),
        w: 0.95,
        h: 0.6 + 0.12 * Math.sin(i * 3),
        turn: i,
        color: new T.Color(rnd() < 0.5 ? 0x587038 : 0x6c853c),
        crown: [x + ((a - x) * i) / length, 0.2, z + ((b - z) * i) / length, 0.9],
      })
  }
  const byRoad = (x, z, gap) =>
    westRoads.some(([width, line]) =>
      line.slice(1).some((p, i) => segmentDistance(x, z, line[i], p) < width / 2 + gap),
    )
  for (const [x, z, w, d, turn = 0] of lots) {
    const c = Math.cos(turn),
      s = Math.sin(turn)
    for (let u = 3.5 - w / 2; u < w / 2 - 2; u += 3)
      for (let v = 4.5 - d / 2; v < d / 2 - 3; v += 13) {
        const a = x + u * c - v * s,
          b = z + u * s + v * c
        if (rnd() > 0.45 || byRoad(a, b, 3)) continue
        parkedCar(
          solid,
          frame(solid, a, b, turn + Math.PI / 2),
          [0xb23e44, 0x38516b, 0xdfe6e8, 0x50575b][Math.floor(rnd() * 4)],
          rnd() < 0.3,
        )
        // ponytail: collision boxes cannot turn, so angled cars get a square one.
        obstacles.push(turn ? [a, b, 3.6, 3.6] : [a, b, 2, 4.8])
      }
  }
  const crowns = [],
    puffs = randGen(612)
  const firm = [...pitches.map((p) => turned(...p)), ...yards]
  for (let i = 0; i < 1900 && crowns.length < 620; i++) {
    // The belt between the practice field and John Orr Tower is real woodland.
    const belt = i < 260,
      x = belt ? rnd() * 42 - 14 : rnd() * 610 - 305,
      z = belt ? rnd() * 136 - 85 : rnd() * 690 - 345
    if (
      (belt
        ? !inside(x, z, wood)
        : firm.some((p) => near(x, z, p, 4)) || halls.some((b) => near(x, z, b.p, 5))) ||
      obstacles.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + 3.4 && Math.abs(z - b) < d / 2 + 3.4) ||
      byRoad(x, z, belt ? 1.5 : 3) ||
      [...westStops, ...westExtra].some((p) => segmentDistance(x, z, [p.x, p.z], [p.tx, p.tz]) < 6) ||
      (x > -160 && x < 14 && z < -78 && z > -306)
    )
      continue
    const h = 5 + rnd() * 6,
      k = [0xd89718, 0xca4b23, 0x799637, 0xa9b536, 0xaf3433][Math.floor(rnd() * 5)]
    rod(x, 0, z, 0.24, h * 0.8, 0x624132, 0.1)
    obstacles.push([x, z, 0.52, 0.52])
    // Keep the seeded sequence that places the remaining trees and lamps.
    crowns.push([x, z, h, k])
    for (let j = 0; j < 6; j++) rnd()
  }
  const foliage = crowns.flatMap(([x, z, h, k]) => {
    const wide = 0.8 + puffs() * 0.35
    return Array.from({ length: 8 }, (_, j) => {
      const a = j * 2.399,
        dist = j ? h * wide * (0.13 + puffs() * 0.1) : 0,
        r = h * (0.15 + puffs() * 0.07)
      return {
        x: x + Math.sin(a) * dist,
        y: h * (j ? 0.55 + puffs() * 0.3 : 0.88),
        z: z + Math.cos(a) * dist,
        w: r,
        h: r,
        turn: puffs() * 6,
        crown: [x, h * 0.7, z, h * 0.4],
        color: new T.Color(k)
          .offsetHSL((puffs() - 0.25) * 0.045, 0, (puffs() - 0.5) * 0.09)
          .multiplyScalar(0.84 + puffs() * 0.3),
      }
    })
  })
  leafy(scene, foliage)
  litter(scene, crowns, areas, () => 0)
  leafy(scene, shrubs, true)
  for (const [width, line] of westRoads)
    if (width === 4)
      for (let i = 1; i < line.length; i++) {
        const [x, z] = line[i - 1],
          [a, b] = line[i],
          len = Math.hypot(a - x, b - z)
        for (let j = 12; j < len - 5; j += 26) {
          const u = x + ((a - x) * j + (b - z) * 2.4) / len,
            v = z + ((b - z) * j - (a - x) * 2.4) / len
          if (
            !westFree(u, v) ||
            (v < -100 && u < 0) ||
            westRoads.some(
              ([width, line]) =>
                width >= 6 && line.slice(1).some((p, i) => segmentDistance(u, v, line[i], p) < width / 2 + 1),
            )
          )
            continue
          rod(u, 0, v, 0.09, 4, navy)
          rod(u, 4, v, 0.21, 0.48, cream, 0.29)
          rod(u, 4.48, v, 0.36, 0.31, navy, 0.02)
        }
      }
  solid.mesh(scene)
  const windows = glass.mesh(scene, null, { onBeforeCompile: (shader) => glassy(shader) }).material,
    bulbs = lights.mesh(scene).material
  dress(scene, true, crowns)
  const people = life(scene, westRoads, westFree),
    cars = traffic(scene, westRoads)
  return {
    animate(t, x, z, busy) {
      people(t, x, z, busy)
      cars(t, x, z)
      animateTeams(t)
      animateCrowd(t)
    },
    light(id) {
      windows.emissive.setHex([0x18232b, 0x0c141c, 0x7e4920, 0xdf9740][id])
      bulbs.emissive.setHex(id > 1 ? 0xffefcf : 0x222222)
    },
  }
}
