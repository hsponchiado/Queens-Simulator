import { insideArena } from './snowRules.js'
import { onTrack } from './fields.js'
import * as T from 'three'
import { streetLife } from './people.js'
import { parkedCar } from './divisionLot.js'
import { batch } from './mesh.js'
import { carLights } from './night.js'
import {
  roads,
  segmentDistance,
  land,
  inside,
  free,
  ground,
  addBlock,
  box,
  stops,
  extra,
  randGen,
  blocked,
  water,
} from './map.js'
const colors = [0xe3e5df, 0x425875, 0x9ba8af, 0x9b3d3a, 0x364048, 0xc3b5a0, 0x54716b]
const random = randGen(771)
const destinations = [...stops, ...extra]
const division = (x, z) => x > 118 && x < 165 && z > -270 && z < -207
const pitches = land.filter(([k]) => k === 'pitch').map(([, p]) => p)
const surfaceFree = (x, z) =>
  !blocked(x, z, 0.45) && !inside(x, z, water) && !pitches.some((p) => inside(x, z, p))
export function frame(solid, x = 0, z = 0, angle = 0, y = 0) {
  const pt = (u, v, d) => [
    x + Math.cos(angle) * u - Math.sin(angle) * d,
    y + v,
    z + Math.sin(angle) * u + Math.cos(angle) * d,
  ]
  return {
    pt,
    block(u, v, w, h, d, depth, k) {
      const a = u - w / 2,
        b = u + w / 2,
        r = d - depth
      for (let D of [d, r]) solid.quad(pt(a, v, D), pt(b, v, D), pt(b, v + h, D), pt(a, v + h, D), k)
      for (let U of [a, b]) solid.quad(pt(U, v, d), pt(U, v, r), pt(U, v + h, r), pt(U, v + h, d), k)
      for (let V of [v, v + h]) solid.quad(pt(a, V, d), pt(b, V, d), pt(b, V, r), pt(a, V, r), k)
    },
  }
}
// The mapped garage extends under both pedestrian approaches to the ARC.
function arcCourt(x, z) {
  return (x > 37 && x < 65 && z > -416 && z < -354) || (x > 5 && x < 56 && z > -344 && z < -312)
}
export function parking(scene) {
  const solid = batch()
  let count = 0,
    covered = 0
  const skipped = []
  for (const [lotId, [, ring]] of land.filter(([k]) => k === 'lot').entries()) {
    let edge = [ring[0], ring[1]],
      long = 0
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length],
        d = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (d > long) {
        long = d
        edge = [a, b]
      }
    })
    let angle = Math.atan2(edge[1][1] - edge[0][1], edge[1][0] - edge[0][0]) + Math.PI / 2,
      c = Math.cos(angle),
      s = Math.sin(angle)
    let local = ring.map(([x, z]) => [x * c + z * s, -x * s + z * c]),
      us = local.map((p) => p[0]),
      vs = local.map((p) => p[1])
    if (Math.max(...us) - Math.min(...us) < 5.5) {
      angle -= Math.PI / 2
      c = Math.cos(angle)
      s = Math.sin(angle)
      local = ring.map(([x, z]) => [x * c + z * s, -x * s + z * c])
      us = local.map((p) => p[0])
      vs = local.map((p) => p[1])
    }
    let n = 0
    for (let u = Math.min(...us) + 2.8; u < Math.max(...us) - 2; u += 11.8)
      for (let v = Math.min(...vs) + 1.8; v < Math.max(...vs) - 1; v += 2.9) {
        const x = u * c - v * s,
          z = u * s + v * c
        if (division(x, z)) {
          n++
          continue
        }
        if (arcCourt(x, z) || onTrack(x, z, 3.1)) continue
        if (destinations.some((p) => Math.hypot(p.x - x, p.z - z) < 5)) continue
        if (
          ![-2.65, 2.65].every((U) =>
            [-1.3, 1.3].every((V) => {
              const X = x + U * c - V * s,
                Z = z + U * s + V * c
              return inside(X, Z, ring) && surfaceFree(X, Z)
            }),
          )
        )
          continue
        if (roads.some(([w, p]) => p.slice(1).some((b, i) => segmentDistance(x, z, p[i], b) < w / 2 + 2.1)))
          continue
        const f = frame(solid, x, z, angle, ground(x, z))
        for (let d of [-1.42, 1.42]) f.block(0, 0.026, 5.3, 0.025, d, 0.1, 0xe6cf8b)
        if (random() < 0.22 && n > 0) continue
        parkedCar(solid, f, colors[Math.floor(random() * colors.length)], random() > 0.64)
        addBlock(
          [
            [-2.3, -1],
            [2.3, -1],
            [2.3, 1],
            [-2.3, 1],
          ].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]),
        )
        n++
        count++
      }
    if (!n) {
      outer: for (let u = Math.min(...us) + 2.4; u < Math.max(...us) - 2; u += 1.4)
        for (let v = Math.min(...vs) + 1.2; v < Math.max(...vs) - 1; v += 1.3) {
          const x = u * c - v * s,
            z = u * s + v * c
          if (arcCourt(x, z) || onTrack(x, z, 3.1)) continue
          if (destinations.some((p) => Math.hypot(p.x - x, p.z - z) < 5)) continue
          if (
            ![-2.4, 2.4].every((U) =>
              [-1.05, 1.05].every((V) => {
                const X = x + U * c - V * s,
                  Z = z + U * s + V * c
                return inside(X, Z, ring) && surfaceFree(X, Z)
              }),
            )
          )
            continue
          if (
            roads.some(
              ([w, p]) => w >= 6 && p.slice(1).some((b, i) => segmentDistance(x, z, p[i], b) < w / 2 + 1.5),
            )
          )
            continue
          parkedCar(solid, frame(solid, x, z, angle, ground(x, z)), colors[lotId % colors.length], false)
          addBlock(
            [
              [-2.3, -1],
              [2.3, -1],
              [2.3, 1],
              [-2.3, 1],
            ].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]),
          )
          n++
          count++
          break outer
        }
    }
    if (n) covered++
    else skipped.push(lotId)
  }
  solid.mesh(scene)
  console.info(
    'Parking populated',
    covered,
    'of',
    land.filter(([k]) => k === 'lot').length,
    'lots;',
    count,
    'additional cars; skipped',
    skipped,
  )
}
export function traffic(scene, streets = roads) {
  const variants = colors.map((k, i) => {
    const b = batch()
    parkedCar(b, frame(b), k, i % 3 === 0)
    const temp = new T.Group()
    return b.mesh(temp)
  })
  const paths = streets
    .filter(([w, p]) => w >= 6 && p.length > 2)
    .map(([w, p, oneWay]) => {
      const length = [0]
      for (let i = 1; i < p.length; i++)
        length.push(length.at(-1) + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
      return { p, length, oneWay, total: length.at(-1), lane: Math.min(2.3, w * 0.23) }
    })
    .filter((p) => p.total > 110)
  const cars = []
  for (let path of paths)
    for (let direction of path.oneWay ? [1] : [-1, 1])
      for (let i = 0; i < Math.ceil(path.total / 120); i++)
        cars.push({
          path,
          direction,
          distance: ((i + 0.32) * path.total) / Math.ceil(path.total / 120),
          variant: cars.length % variants.length,
          speed: 7.8,
          held: 0,
          on: false,
          x: 0,
          z: 0,
          dx: 0,
          dz: 0,
        })
  const street = streetLife(streets)
  street.cars = cars
  // Someone in the lane ahead, or about to step into it.
  function yields(car) {
    for (let i = 0; i < street.count; i++) {
      const w = street.walkers[i],
        x = w.x - car.x,
        z = w.z - car.z,
        along = x * car.dx + z * car.dz
      if (along < 1.5 || along > 10) continue
      const side = z * car.dx - x * car.dz,
        drift = w.v * (Math.cos(w.heading) * car.dx - Math.sin(w.heading) * car.dz)
      if (Math.abs(side) < 1.75 || (along > 4.5 && Math.abs(side + drift) < 1.5)) return true
    }
    return false
  }
  const meshes = variants.map((v) => {
    const m = new T.InstancedMesh(v.geometry, v.material, cars.length)
    m.castShadow = true
    m.receiveShadow = true
    m.frustumCulled = false
    scene.add(m)
    return m
  })
  const lights = carLights(scene, cars.length)
  const dummy = new T.Object3D()
  function sample(path, d, dir) {
    let i = 1
    while (i < path.length.length - 1 && path.length[i] < d) i++
    const a = path.p[i - 1],
      b = path.p[i],
      len = path.length[i] - path.length[i - 1] || 1,
      t = (d - path.length[i - 1]) / len,
      dx = (b[0] - a[0]) / len,
      dz = (b[1] - a[1]) / len
    return {
      x: a[0] + (b[0] - a[0]) * t - dz * path.lane * dir,
      z: a[1] + (b[1] - a[1]) * t + dx * path.lane * dir,
      angle: Math.atan2(dz, dx) + (dir < 0 ? Math.PI : 0),
    }
  }
  let last = 0
  return (time, x, z) => {
    const dt = Math.min(0.05, Math.max(0, time - last))
    last = time
    const counts = meshes.map(() => 0),
      occupied = []
    let driving = 0
    for (let car of cars) {
      const { path, direction } = car,
        p = sample(path, car.distance, direction)
      const future = sample(path, Math.max(0, Math.min(path.total, car.distance + direction * 7)), direction)
      const nearPlayer = Math.hypot(future.x - x, future.z - z) < 3
      const conflict = occupied.some((q) => Math.hypot(future.x - q.x, future.z - q.z) < 5.7)
      car.x = p.x
      car.z = p.z
      car.dx = Math.cos(p.angle)
      car.dz = Math.sin(p.angle)
      const yielding = yields(car)
      car.held = yielding ? car.held + dt : Math.max(0, car.held - dt * 3)
      car.speed =
        nearPlayer || conflict || yielding
          ? Math.max(0, car.speed - 14 * dt)
          : Math.min(7.8, car.speed + 4 * dt)
      car.distance = (car.distance + direction * car.speed * dt + path.total) % path.total
      occupied.push(p)
      car.on = false
      if (
        Math.hypot(p.x - x, p.z - z) > 260 ||
        (streets === roads && (onTrack(p.x, p.z, 2.6) || (LOCAL_ROOM && insideArena(p.x, p.z)))) ||
        !free(p.x, p.z)
      )
        continue
      const scale = Math.min(1, car.distance / 8, (path.total - car.distance) / 8)
      // Cars shrink away at the ends of a street. Too small to be an obstacle there.
      car.on = scale > 0.5
      dummy.position.set(p.x, ground(p.x, p.z), p.z)
      let incline = 0
      if (streets === roads) {
        const dx = Math.cos(p.angle) * 1.4,
          dz = Math.sin(p.angle) * 1.4
        incline = Math.atan2(ground(p.x + dx, p.z + dz) - ground(p.x - dx, p.z - dz), 2.8)
      }
      dummy.rotation.set(0, -p.angle, incline, 'YXZ')
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      meshes[car.variant].setMatrixAt(counts[car.variant]++, dummy.matrix)
      lights.set(driving++, dummy.matrix)
    }
    lights.show(driving)
    meshes.forEach((m, i) => {
      m.count = counts[i]
      m.instanceMatrix.needsUpdate = true
    })
  }
}
