// Flower beds, bike racks, bins, benches and notice boards around the main entrances.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { lawns } from './foliage.js'
import { onTrack } from './fields.js'
import { benches, pavements } from './life.js'
import { addBlock, blocked, buildings, ground, inside, land, near, randGen, water } from './map.js'
import { STREET, surveys, WALK, YARD } from './paving.js'
import { insideArena } from './snowRules.js'
import { halls, lowObstacles, obstacles, pitches, turned, westBenches } from './westPlan.js'
import { bare, frost } from './winter.js'

const color = new T.Color()
// Joins [geometry, colour, position, rotation, scale, flap] into one. White and pale grey parts take the colour of
// each instance. flap marks what moves: the wings of a bird.
export function model(parts) {
  return mergeGeometries(
    parts.map(([shape, hex, at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1], flap = 0]) => {
      const geo = shape.index ? shape.toNonIndexed() : shape.clone()
      geo.deleteAttribute('uv')
      geo.applyMatrix4(
        new T.Matrix4().compose(
          new T.Vector3(...at),
          new T.Quaternion().setFromEuler(new T.Euler(...turn)),
          new T.Vector3(...scale),
        ),
      )
      color.set(hex)
      const n = geo.attributes.position.count
      const tint = Float32Array.from({ length: 3 * n }, (_, i) => color.toArray()[i % 3])
      geo.setAttribute('color', new T.BufferAttribute(tint, 3))
      geo.setAttribute('flap', new T.BufferAttribute(new Float32Array(n).fill(flap), 1))
      return geo
    }),
  )
}
export const cube = new T.BoxGeometry(1, 1, 1)
export const bar = (x, y, z, w, h, d, hex, turn) => [cube, hex, [x, y, z], turn, [w, h, d]]
const rodShape = new T.CylinderGeometry(1, 1, 1, 6, 1)
function tube([a, b, c], [x, y, z], r, hex) {
  const way = new T.Vector3(x - a, y - b, z - c),
    turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.clone().normalize()),
    { x: i, y: j, z: k } = new T.Euler().setFromQuaternion(turn)
  return [rodShape, hex, [(a + x) / 2, (b + y) / 2, (c + z) / 2], [i, j, k], [r, way.length(), r]]
}

const white = 0xffffff,
  navy = 0x15305a,
  gold = 0xffb81c,
  red = 0xc8102e,
  dark = 0x222833,
  steel = 0xb8c4cc
// A cushion of chrysanthemums. Its leaves stay green and the blooms take the colour of the plant.
function mum() {
  const parts = [
      [
        new T.SphereGeometry(1, 9, 5, 0, 6.2832, 0, 1.7),
        0x3d5a24,
        [0, 0.06, 0],
        [0, 0, 0],
        [0.31, 0.31, 0.31],
      ],
    ],
    bloom = new T.ShapeGeometry(
      new T.Shape(
        Array.from({ length: 6 }, (_, i) => new T.Vector2(Math.cos(i * 1.047), Math.sin(i * 1.047))),
      ),
    ),
    at = new T.Vector3(),
    way = new T.Quaternion(),
    lean = new T.Quaternion(),
    front = new T.Vector3(0, 0, 1),
    r = randGen(9),
    count = 52
  for (let i = 0; i < count; i++) {
    const y = 1 - (i + 0.5) / (count + 2),
      wide = Math.sqrt(1 - y * y),
      a = i * 2.39996 + r() * 0.3
    at.set(wide * Math.cos(a), y, wide * Math.sin(a))
    lean.setFromEuler(new T.Euler((r() - 0.5) * 0.9, (r() - 0.5) * 0.9, r() * 6))
    const {
      x: u,
      y: v,
      z: w,
    } = new T.Euler().setFromQuaternion(way.setFromUnitVectors(front, at).multiply(lean))
    at.multiplyScalar(0.33 + 0.045 * r())
    const s = 0.055 + 0.028 * r(),
      shade = color.setScalar(0.66 + 0.34 * r()).getHex()
    parts.push([bloom, shade, [at.x, at.y + 0.06, at.z], [u, v, w], [s, s, s]])
  }
  return model(parts)
}
const BED = [2.6, 1.3],
  RACK = [3.4, 2.1]
const bed = () =>
  model([
    bar(0, 0, 0, BED[0] - 0.2, 0.36, BED[1] - 0.2, 0x4a3426),
    ...[-1, 1].flatMap((s) => [
      bar(0, 0, s * (BED[1] / 2 - 0.09), BED[0], 0.5, 0.18, 0xd8cdb8),
      bar(s * (BED[0] / 2 - 0.09), 0, 0, 0.18, 0.5, BED[1] - 0.36, 0xcabfa9),
    ]),
  ])
const rack = () =>
  model([
    bar(0, -0.05, 0, RACK[0], 0.2, RACK[1], 0xc4bcae),
    ...[-1.2, -0.4, 0.4, 1.2].flatMap((x) => [
      tube([x, 0, -0.38], [x, 0.78, -0.38], 0.035, steel),
      tube([x, 0, 0.38], [x, 0.78, 0.38], 0.035, steel),
      tube([x, 0.78, -0.41], [x, 0.78, 0.41], 0.035, steel),
    ]),
  ])
// The lines of bicycle() in bike.js with fewer sides, since dozens stand parked at once.
function parked() {
  const seat = [0, 0.83, 0.15],
    stem = [0, 0.84, -0.42],
    crank = [0, 0.32, 0.035],
    tyre = new T.TorusGeometry(0.315, 0.036, 4, 16)
  return model([
    ...[-0.57, 0.57].flatMap((z) => [
      [tyre, dark, [0, 0.35, z], [0, Math.PI / 2, 0]],
      ...[0, 1, 2].map((i) => bar(0, 0.35, z, 0.012, 0.6, 0.014, steel, [(i * Math.PI) / 3, 0, 0])),
      tube(z > 0 ? seat : stem, [0, 0.35, z], 0.024, white),
    ]),
    tube(crank, [0, 0.35, 0.57], 0.02, white),
    tube(seat, stem, 0.032, white),
    tube(stem, crank, 0.032, white),
    tube(crank, seat, 0.032, white),
    tube(stem, [0, 1.05, -0.5], 0.028, white),
    tube([-0.32, 1.05, -0.5], [0.32, 1.05, -0.5], 0.026, dark),
    bar(0, 0.88, 0.17, 0.17, 0.07, 0.29, dark),
    bar(0, 0.32, 0.035, 0.34, 0.03, 0.12, dark),
  ])
}
const bin = () =>
  model(
    [
      [-0.32, navy, gold],
      [0.32, 0x2f6fae, white],
    ].flatMap(([x, k, band]) => [
      bar(x, 0.42, 0, 0.58, 0.94, 0.56, k),
      bar(x, 0.95, 0, 0.64, 0.12, 0.62, dark),
      bar(x, 0.78, 0, 0.42, 0.13, 0.575, 0x10151d),
      bar(x, 0.55, 0, 0.595, 0.09, 0.575, band === white ? 0xf1e7cc : band),
    ]),
  )
const board = () =>
  model([
    ...[-0.86, 0.86].map((x) => bar(x, 0.95, 0, 0.12, 2.2, 0.12, navy)),
    bar(0, 1.38, 0, 1.62, 1.05, 0.1, navy),
    bar(0, 2.12, 0, 2.1, 0.09, 0.5, dark),
    bar(0, 2.2, 0, 1.94, 0.09, 0.3, gold),
    ...[-1, 1].flatMap((s) => [
      bar(0, 1.38, s * 0.05, 1.46, 0.9, 0.03, 0xb98a55),
      ...[
        [-0.5, 1.5, 0.3, 0.42, 0xf5ecd4],
        [-0.13, 1.58, 0.3, 0.3, gold],
        [-0.15, 1.18, 0.36, 0.3, 0x8fb6d8],
        [0.26, 1.42, 0.32, 0.46, red],
        [0.58, 1.55, 0.2, 0.28, 0xf5ecd4],
        [0.56, 1.15, 0.24, 0.24, 0x9fc387],
        [-0.55, 1.1, 0.26, 0.2, 0xe9a0a8],
      ].map(([x, y, w, h, k]) => bar(x * s, y, s * 0.068, w, h, 0.012, k, [0, 0, 0.06 * Math.sin(x * 40)])),
    ]),
  ])
const seat = () =>
  model([
    ...[-0.24, -0.08, 0.08].map((z) => bar(0, 0.5, z, 2.3, 0.08, 0.13, 0xa4582d)),
    ...[0.74, 0.96].map((y) => bar(0, y, 0.24, 2.3, 0.16, 0.08, 0xb65a29)),
    ...[-0.9, 0.9].flatMap((x) => [
      bar(x, 0.22, -0.04, 0.09, 0.5, 0.5, 0x283340),
      bar(x, 0.6, 0.29, 0.09, 0.86, 0.08, 0x283340),
    ]),
  ])

// Many copies of one shape, of which only those near the player are drawn. They shrink into the
// ground at the edge of their range instead of popping.
const pools = []
export function pool(scene, west, geometry, items, range, adjust) {
  if (!items.length) return
  const reach = { value: range }
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    frost(shader)
    Object.assign(shader.uniforms, { reach, bare })
    shader.vertexShader =
      'uniform float reach,bare;\n' +
      shader.vertexShader
        .replace(
          '#include <color_vertex>',
          `#include <color_vertex>
// Only pale grey parts take the colour of the instance.
bool tinted=color.r>.6&&abs(color.r-color.b)<.01;
if(!tinted) vColor.rgb=color.rgb;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
transformed*=1.-smoothstep(reach*.85,reach,distance(instanceMatrix[3].xyz,cameraPosition));`,
        )
    adjust?.(shader)
  }
  material.customProgramCacheKey = () => 'prop' + (adjust || '')
  const m = new T.InstancedMesh(geometry, material, items.length)
  // The low cushions of flowers shade little more than their own bed.
  m.castShadow = !adjust
  m.receiveShadow = true
  m.frustumCulled = false
  m.count = 0
  m.setColorAt(0, color.set(white))
  scene.add(m)
  const matrix = new T.Matrix4(),
    spin = new T.Quaternion(),
    at = new T.Vector3(),
    grow = new T.Vector3(),
    way = new T.Euler()
  for (const item of items) {
    const { x, y, z, turn = 0, tilt = 0, size = 1 } = item
    spin.setFromEuler(way.set(0, turn, tilt, 'YXZ'))
    item.matrix = matrix.compose(at.set(x, y, z), spin, grow.setScalar(size)).toArray()
    item.rgb = color.set(item.color ?? white).toArray()
  }
  pools.push((x, z, onWest, fine) => {
    m.count = 0
    if (west === onWest) {
      reach.value = fine ? range : range * 0.55
      // The camera trails the player, who moves a little before the next refill.
      const far = (reach.value + 26) ** 2
      for (const item of items) {
        if ((item.x - x) ** 2 + (item.z - z) ** 2 > far || (item.away && bare.value)) continue
        m.instanceMatrix.array.set(item.matrix, m.count * 16)
        m.instanceColor.array.set(item.rgb, m.count++ * 3)
      }
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true
    }
    m.visible = m.count > 0
  })
}
export function refill(x, z, onWest, quality) {
  for (const fill of pools) fill(x, z, onWest, quality >= 1)
}

// Mums die back to brown mounds, which the snow then covers.
const wither = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace(
      '#include <project_vertex>',
      'transformed*=vec3(1.,.72,1.)*(tinted?1.-.3*bare:1.)*bare+1.-bare;\n#include <project_vertex>',
    )
    .replace(
      'if(!tinted) vColor.rgb=color.rgb;',
      'if(!tinted) vColor.rgb=mix(color.rgb,vec3(.12,.075,.04),bare);',
    )
}

const lawnOnly = /Field|Midfield|zone|terrace|Lake/
const busy =
  /ARC|JDUC|Stauffer|Douglas|Mitchell|Goodes|Victoria|Kingston Hall|Mackintosh|Beamish|Biosciences|Jeffery|Botterell|Chernoff|Stirling|Goodwin|Ellis|Leonard|Dupuis|Kinesiology|Walter Light|Royce|McArthur|Orr|Watson|Waldron|Bookstore|Humphrey|McNeill|Gordon Hall/
// Finds room for everything beside the entrances. Nothing may stand on a walk, on a street or in the
// line between an arrival point and its door. places: { name, x, z, tx, tz }.
// keep: the spot of the decorated tree, which stays clear all year.
export function furnish(scene, west, places, keep) {
  const field = surveys[west ? 1 : 0],
    rnd = randGen(1841),
    pick = (list) => list[Math.floor(rnd() * list.length)],
    walls = west ? halls.map((h) => h.p) : buildings.map(([, , p]) => p),
    turf = west ? pitches.map((p) => turned(...p)) : land.flatMap(([k, p]) => (k === 'pitch' ? [p] : []))
  const lines = places.map(({ x, z, tx, tz }) => {
    const l = Math.hypot(tx - x, tz - z)
    return [x, z, (tx - x) / l, (tz - z) / l, l]
  })
  // Only what lies around the entrance in hand, which saves most of the work.
  let approaches, grounds, facades
  const around = ({ x, z }, list) =>
    list.filter((p) => p.some(([a, b]) => Math.abs(a - x) < 75 && Math.abs(b - z) < 75))
  // Lamps stand just outside the walks, without collision of their own.
  const verge = west ? -0.95 : -0.5
  const open = (x, z) =>
    field.at(x, z, WALK) < verge &&
    field.at(x, z, STREET) < -1.2 &&
    field.at(x, z, YARD) < -0.6 &&
    !blocked(x, z, 0.45) &&
    !grounds.some((p) => near(x, z, p, 1)) &&
    !approaches.some(([a, b, dx, dz, l]) => {
      const t = (x - a) * dx + (z - b) * dz
      return t > -7 && t < l + 2 && Math.abs((x - a) * dz - (z - b) * dx) < 2.9
    }) &&
    (west ||
      (!onTrack(x, z, 1) &&
        !insideArena(x, z) &&
        !(z > 260 && inside(x, z, water)) &&
        // The lamps and banners of University Avenue.
        !(z > -205 && z < 185 && (Math.abs(x + 31.99) < 0.8 || Math.abs(x + 41.9) < 0.8)) &&
        !pavements.some(
          ([a, b, c, d]) =>
            x > Math.min(a, c) - 1.5 &&
            x < Math.max(a, c) + 1.5 &&
            z > Math.min(b, d) - 1.5 &&
            z < Math.max(b, d) + 1.5,
        )))
  const taken = [[keep[0], keep[1], 3]],
    sat = west ? westBenches : benches
  // Whether a w by d rectangle, turned so that its width runs along a, is clear.
  function room(x, z, w, d, a) {
    const c = Math.cos(a),
      s = -Math.sin(a),
      r = Math.hypot(w, d) / 2
    if (taken.some(([u, v, q]) => Math.hypot(u - x, v - z) < q + r + 0.5)) return false
    const y = ground(x, z)
    for (let i = 0; i <= Math.ceil(w / 0.7); i++)
      for (let j = 0; j <= Math.ceil(d / 0.7); j++) {
        const u = (i / Math.ceil(w / 0.7) - 0.5) * w,
          v = (j / Math.ceil(d / 0.7) - 0.5) * d,
          X = x + u * c - v * s,
          Z = z + u * s + v * c
        if (!open(X, Z) || Math.abs(ground(X, Z) - y) > 0.17) return false
      }
    return true
  }
  const { image } = lawns[west ? 1 : 0].uniforms.lawnMask.value,
    grain = image.width / field.size
  function claim(x, z, w, d, a, tall) {
    taken.push([x, z, Math.hypot(w, d) / 2])
    const ring = turned(x, z, w, d, -a)
    if (!west) addBlock(ring, !tall)
    else {
      const turnedAside = Math.abs(Math.sin(a)) > 0.7
      ;(tall ? obstacles : lowObstacles).push(turnedAside ? [x, z, d, w] : [x, z, w, d])
    }
    // No blades of grass through the paving.
    const r = Math.hypot(w, d) / 2 + 1
    for (let i = Math.floor((x - r + field.size / 2) * grain); i < (x + r + field.size / 2) * grain; i++)
      for (let j = Math.floor((z - r + field.size / 2) * grain); j < (z + r + field.size / 2) * grain; j++)
        if (near((i + 0.5) / grain - field.size / 2, (j + 0.5) / grain - field.size / 2, ring, 0.1))
          image.data[j * image.width + i] = 0
  }
  // West Campus only knows upright collision boxes, so everything there keeps to the compass.
  const square = (a) => (west ? (Math.round(a / (Math.PI / 2)) * Math.PI) / 2 : a)
  const beds = [],
    mums = [],
    racks = [],
    bikes = [],
    bins = [],
    boards = [],
    seats = []
  const schemes = [
    [gold, red],
    [red, 0x6a4bb5],
    [gold, 0x6a4bb5],
    [0xfff0d0, red],
    [0xf08a24, gold],
  ]
  function plant(x, z, a, count) {
    const scheme = pick(schemes),
      c = Math.cos(a),
      s = -Math.sin(a)
    for (let k = 0; k < count; k++) {
      const mid = (k - (count - 1) / 2) * BED[0],
        X = x + mid * c,
        Z = z + mid * s,
        y = ground(X, Z)
      beds.push({ x: X, y, z: Z, turn: a })
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) {
          const u = (i - 1.5) * 0.6 + (rnd() - 0.5) * 0.08,
            v = (j - 0.5) * 0.52 + (rnd() - 0.5) * 0.06
          mums.push({
            x: X + u * c - v * s,
            y: y + 0.15,
            z: Z + u * s + v * c,
            turn: rnd() * 6,
            size: 0.92 + rnd() * 0.24,
            color: color
              .set(scheme[j])
              .multiplyScalar(0.86 + rnd() * 0.24)
              .getHex(),
          })
        }
    }
  }
  for (const [n, place] of places.entries()) {
    if (lawnOnly.test(place.name)) continue
    // Walk up to the wall and take its direction, or face the arrival point where there is none.
    const [x, z, dx, dz, l] = lines[n]
    approaches = lines.filter(([a, b, , , far]) => Math.hypot(a - x, b - z) < far + 60)
    grounds = around(place, turf)
    facades = around(place, walls)
    let a = Math.atan2(-dx, -dz),
      wx = place.tx,
      wz = place.tz
    for (let t = 2; t < l + 26; t += 0.5) {
      const hit = facades.find((p) => inside(x + dx * t, z + dz * t, p))
      if (!hit) continue
      wx = x + dx * t
      wz = z + dz * t
      let best = 9
      hit.forEach(([p, q], i) => {
        const [u, v] = hit[(i + 1) % hit.length],
          len = Math.hypot(u - p, v - q),
          side = Math.abs((wx - p) * (v - q) - (wz - q) * (u - p)) / len,
          along = ((wx - p) * (u - p) + (wz - q) * (v - q)) / len
        if (side > best || along < -0.5 || along > len + 0.5) return
        best = side
        a = Math.atan2(v - q, -(u - p))
        if (Math.sin(a) * dx + Math.cos(a) * dz > 0) a += Math.PI
      })
      break
    }
    a = square(a)
    // The local frame at the door: u along the wall, v out from it.
    const spot = (u, v) => [wx + u * Math.cos(a) + v * Math.sin(a), wz - u * Math.sin(a) + v * Math.cos(a)]
    function fit(w, d, side, from, to, out, far) {
      for (let v = out; v < far; v += 0.6)
        for (let u = from; u < to; u += 0.6) {
          const [X, Z] = spot(side * (u + w / 2), v + d / 2)
          if (room(X, Z, w, d, a)) return [X, Z]
        }
    }
    for (const side of [-1, 1])
      for (const count of [2, 1]) {
        const at = fit(count * BED[0], BED[1], side, 2.6, 9.5, 1.4, 7.5)
        if (!at) continue
        claim(...at, count * BED[0], BED[1], a)
        plant(...at, a, count)
        break
      }
    if (busy.test(place.name))
      for (const side of rnd() < 0.5 ? [-1, 1] : [1, -1]) {
        const at = fit(...RACK, side, 5, 19, 1, 11)
        if (!at) continue
        claim(...at, ...RACK, a)
        racks.push({ x: at[0], y: ground(...at), z: at[1], turn: a })
        for (const u of [-1.2, -0.4, 0.4, 1.2])
          for (const s of [-1, 1]) {
            if (rnd() < 0.36) continue
            const U = u + s * 0.16,
              V = s * 0.1 + (rnd() - 0.5) * 0.16
            bikes.push({
              x: at[0] + U * Math.cos(a) + V * Math.sin(a),
              y: ground(...at) + 0.05,
              z: at[1] - U * Math.sin(a) + V * Math.cos(a),
              turn: a + (s > 0 ? Math.PI : 0) + (rnd() - 0.5) * 0.12,
              tilt: 0.05 * (rnd() - 0.5),
              size: 0.92 + rnd() * 0.12,
              color: pick([red, 0x2b5fb0, gold, 0x2f8a78, 0xe8e2d2, 0x40454f, 0xe0702a, 0x7a5bb0]),
              // Most people leave the bike at home in the snow.
              away: rnd() < 0.62,
            })
          }
        break
      }
    // Street furniture beside the walk near the arrival point, facing the people who pass.
    const main = place.id !== undefined
    for (const [list, w, d, min, tall] of [
      [boards, 1.9, 0.4, main ? 8 : Infinity, true],
      [seats, 2.3, 0.8, main ? 7 : Infinity],
      [bins, 1.3, 0.62, main || busy.test(place.name) ? 8 : Infinity],
    ]) {
      const apart = list === seats ? [...sat.map(([x, z]) => ({ x, z })), ...seats] : list
      search: for (let r = min; r < 19; r += 0.8)
        for (let k = 0; k < 24; k++) {
          const b = (k * 5 * Math.PI) / 12,
            X = x + r * Math.cos(b),
            Z = z + r * Math.sin(b),
            edge = field.at(X, Z, WALK)
          if (edge < verge - 0.95 || edge > verge - 0.25) continue
          const gx = field.at(X + 0.5, Z, WALK) - field.at(X - 0.5, Z, WALK),
            gz = field.at(X, Z + 0.5, WALK) - field.at(X, Z - 0.5, WALK),
            way = square(Math.atan2(gx, gz))
          if (Math.hypot(gx, gz) < 0.4 || !room(X, Z, w, d, way)) continue
          if (apart.some((o) => Math.hypot(o.x - X, o.z - Z) < 14)) continue
          claim(X, Z, w, d, way, tall)
          // The benches are modelled with the back toward positive z.
          list.push({ x: X, y: ground(X, Z), z: Z, turn: list === seats ? way + Math.PI : way })
          break search
        }
    }
  }
  pool(scene, west, bed(), beds, 100)
  pool(scene, west, mum(), mums, 62, wither)
  pool(scene, west, rack(), racks, 90)
  pool(scene, west, parked(), bikes, 75)
  pool(scene, west, bin(), bins, 85)
  pool(scene, west, board(), boards, 110)
  pool(scene, west, seat(), seats, 90)
  return { beds, racks, bikes, bins, boards, seats, taken }
}
