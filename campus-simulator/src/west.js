import { richardsonCrowd } from './richardsonCrowd.js'
import { footballTeams } from './richardsonTeams.js'
import { bowl, bank, south, southApronHeight } from './westPlan.js'
import { gaels } from './fields.js'
import * as T from 'three'
import { batch, masonry, paint, white } from './mesh.js'
import { path, box, randGen, segmentDistance } from './map.js'
import { life } from './life.js'
import { lawn, lawnMask, leafy } from './foliage.js'
import { snowyMap } from './winter.js'
import { traffic, frame } from './traffic.js'
import { parkedCar } from './divisionLot.js'
import {
  westRoads,
  halls,
  footprints,
  lots,
  pitches,
  westFree,
  obstacles,
  westStops,
  westExtra,
} from './westPlan.js'
import { stadium } from './richardson.js'
function surface(c, map) {
  const rnd = randGen(723)
  c.fillStyle = map ? '#a9c995' : '#9db95e'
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
  for (const [x, z, w, d] of lots) {
    path(c, box(x, z, w, d), map ? '#dedacc' : '#888786')
    c.fillStyle = '#e5d59f'
    for (let a = x - w / 2 + 2; a < x + w / 2 - 2; a += 3)
      for (let b = z - d / 2 + 2; b < z + d / 2 - 5; b += 13) c.fillRect(a, b, 0.12, 5)
  }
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
    path(
      c,
      box(bowl.x, bowl.z, 2 * (bowl.halfWidth + bank) + 14, 2 * (bowl.halfLength + bank) + 8),
      '#c9c3b4',
    )
    path(c, box(-17, -184, 26, 145), '#c9c3b4')
    path(c, box(bowl.x, south.back + 5, 2 * south.width, 13), '#b2ad9b')
    path(c, box(bowl.x, bowl.z - bowl.halfLength - bank - 10, 9, 26), '#d5cebd')
  }
  c.lineCap = c.lineJoin = 'round'
  for (let [w, p] of westRoads.slice().reverse()) {
    path(c, p, null, map ? '#fffdf2' : '#e2d2b6', w + (w >= 6 ? 3 : 0))
    if (w >= 6 && !map) {
      path(c, p, null, '#787980', w)
      c.setLineDash([3, 4])
      path(c, p, null, '#eed591', 0.19)
      c.setLineDash([])
    }
  }
  if (map)
    for (const [x, z, w, d, , kind] of footprints)
      path(
        c,
        box(x, z, w, d),
        kind === 'stand' ? '#344e70' : kind === 'house' ? '#b8705c' : '#c4b59e',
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
    c.fillRect(-120, -184 + side * 59 - 9, 60, 18)
  }
  gaels(c, -90, -184, 18)
}
export function buildWest(scene) {
  const solid = batch(),
    brick = batch(),
    glass = batch(),
    lights = batch(),
    rnd = randGen(228)
  const { cube, rod } = solid,
    navy = 0x162c4b,
    cream = 0xf1e6d2
  const texture = paint(4096, (c) => {
    c.scale(4096 / 704, 4096 / 704)
    c.translate(352, 352)
    surface(c, false)
  })

  // Mown practice turf, lots, buildings and the whole stadium stay clear of long grass.
  const pixels = texture.image.getContext('2d').getImageData(0, 0, 4096, 4096).data
  const solids = [...pitches, ...lots, ...footprints].map(([x, z, w, d]) => box(x, z, w, d))
  solids.push(box(bowl.x, bowl.z + 10, 2 * (bowl.halfWidth + bank) + 14, 2 * (bowl.halfLength + bank) + 46))
  lawn(
    scene,
    texture,
    704,
    lawnMask(pixels, 704, (r, g, b) => g > r + 6 && g > b + 30, solids),
  )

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
  apron.mesh(scene, texture, { onBeforeCompile: snowyMap })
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
        onBeforeCompile: snowyMap,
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
        c.fillStyle = bg
        c.fillRect(0, 0, 1024, 128)
        c.fillStyle = fg
        c.font = 'bold 91px Arial'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(text, 512, 68, 971)
      },
      128,
    )
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }))
    m.position.set(x, y, z)
    m.rotation.y = angle
    scene.add(m)
  }
  stadium({ scene, solid, glass, sign, lights })
  const shrubs = []
  const animateTeams = footballTeams(scene)
  const animateCrowd = richardsonCrowd(scene)
  for (const [x, z, w, d, h, kind] of halls) {
    const res = kind === 'house',
      tower = kind === 'tower',
      stair = kind === 'stair',
      entry = kind === 'lobby',
      link = kind === 'link' || entry
    brick.cube(x, h / 2, z, w, h, d, res ? 0xc96850 : stair ? 0x923c36 : link ? 0x763731 : 0xe6dccc)
    cube(x, h, z, w + 0.38, 0.38, d + 0.38, 0x55535a)
    cube(x, 0.38, z, w + 0.12, 0.76, d + 0.12, 0xaaa59e)
    if (stair) {
      glass.cube(x, h / 2, z + d / 2, 1.2, h - 1, 0.09, 0x3b5661)
      continue
    }
    const floors = tower ? 16 : Math.round(h / 3.3)
    for (const swap of [true, false])
      for (const side of [-1, 1]) {
        const length = swap ? d : w,
          edge = (swap ? w : d) / 2
        const panel = (u, y, v, a, b, t, k, mat = solid) =>
          swap
            ? mat.cube(x + side * (edge + v), y, z + u, t, b, a, k)
            : mat.cube(x + u, y, z + side * (edge + v), a, b, t, k)
        const count = Math.max(1, Math.floor(length / (res ? 3.8 : 4.2))),
          bay = length / count
        for (let i = 0; i < count; i++) {
          const u = (i + 0.5) * bay - length / 2
          if (res && swap) {
            if (i !== 1) continue
            panel(u, h / 2, 0.1, 1.9, h - 0.3, 0.25, 0x743b36)
          } else if (res && (i === 0 || i === count - 1)) continue
          if (!res && !link) panel(u - bay / 2, h / 2, 0.1, 0.32, h, 0.45, cream)
          for (let j = 0; j < floors; j++) {
            const y = ((j + 0.58) * h) / floors,
              a = swap && res ? 1.4 : bay * (res ? 0.67 : 0.84),
              b = link ? 2.95 : 1.87
            panel(u, y, 0.05, a + 0.23, b + 0.24, 0.15, res ? 0x582f32 : navy)
            panel(u, y, 0.145, a, b, 0.07, rnd() < 0.4 ? 0x7195a5 : 0x35576c, glass)
            panel(u, y, 0.19, 0.07, b, 0.06, cream)
            panel(u, y - 0.42, 0.19, a, 0.06, 0.06, cream)
            panel(u, y - b / 2, 0.19, a + 0.18, 0.1, 0.24, cream)
            if (tower && !swap) {
              panel(u, y - 1.6, 0.59, bay, 0.17, 1.35, cream)
              panel(u, y - 1, 1.17, bay, 0.92, 0.08, 0x65747b)
            }
          }
        }
      }
    if (entry) {
      const front = z + d / 2
      for (const side of [-1, 1]) {
        const u = x + side * 5
        cube(u, 0.18, front + 6, 2.5, 0.36, 6, 0xb9ada1)
        for (let i = 0; i < 8; i++)
          shrubs.push({
            x: u + 0.33 * Math.sin(i),
            y: 0.62,
            z: front + 3.35 + i * 0.74,
            w: 0.91,
            h: 0.45 + (i % 3) * 0.12,
            turn: i,
            color: new T.Color(i % 2 ? 0x587038 : 0x738b3e),
            crown: [u, 0.36, front + 3.35 + i * 0.74, 0.9],
          })
        cube(x + side * 4, 0.52, front + 11, 0.6, 0.14, 3, 0x97512e)
        for (let t of [-1, 1]) cube(x + side * 4, 0.25, front + 11 + t, 0.51, 0.5, 0.11, navy)
      }
    }
    if (entry || tower || (kind === 'education' && x === 37)) {
      const front = z + d / 2
      cube(x, 1.7, front + 0.33, 6, 3.4, 0.33, navy)
      for (let a of [-1, 1]) {
        glass.cube(x + a * 0.82, 1.43, front + 0.53, 1.54, 2.77, 0.14, 0x456675)
        cube(x + a * 0.17, 1.29, front + 0.64, 0.07, 0.58, 0.09, cream)
        rod(x + a * 3, 0, front + 2, 0.105, 3.4, cream)
      }
      cube(x, 3.44, front + 1.3, 7.8, 0.29, 2.7, navy)
      sign(
        entry ? 'JEAN ROYCE HALL' : tower ? 'JOHN ORR TOWER' : 'DUNCAN McARTHUR HALL',
        x,
        3.76,
        front + 2.68,
        7.8,
        0.78,
      )
    }
  }
  for (const [x, z, w, d] of lots) {
    for (let a = x - w / 2 + 3.5; a < x + w / 2 - 2; a += 3)
      for (let b = z - d / 2 + 4.5; b < z + d / 2 - 3; b += 13) {
        if (
          rnd() > 0.45 ||
          westRoads.some(([width, line]) =>
            line.slice(1).some((p, i) => segmentDistance(a, b, line[i], p) < width / 2 + 3),
          )
        )
          continue
        parkedCar(
          solid,
          frame(solid, a, b, Math.PI / 2),
          [0xb23e44, 0x38516b, 0xdfe6e8, 0x50575b][Math.floor(rnd() * 4)],
          rnd() < 0.3,
        )
        obstacles.push([a, b, 2, 4.8])
      }
  }
  const crowns = [],
    puffs = randGen(612)
  for (let i = 0; i < 1100 && crowns.length < 600; i++) {
    const x = rnd() * 610 - 305,
      z = rnd() * 690 - 345
    if (
      [...pitches, ...lots, ...obstacles].some(
        ([a, b, w, d]) => Math.abs(x - a) < w / 2 + 4 && Math.abs(z - b) < d / 2 + 4,
      ) ||
      westRoads.some(([width, line]) =>
        line.slice(1).some((p, i) => segmentDistance(x, z, line[i], p) < width / 2 + 3),
      ) ||
      [...westStops, ...westExtra].some((p) => segmentDistance(x, z, [p.x, p.z], [p.tx, p.tz]) < 6) ||
      (x > -160 && x < -20 && z < -74 && z > -280)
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
            (v < -100 && u < -34) ||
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
  brick.mesh(scene, masonry())
  solid.mesh(scene)
  const windows = glass.mesh(scene).material,
    bulbs = lights.mesh(scene).material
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
