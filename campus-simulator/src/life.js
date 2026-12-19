import { insideArena } from './snowRules.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { randGen, ground, roads, free, mix } from './map.js'

// A small set of shared shapes for students following walkable sections of paths.
export function life(scene, paths = roads, canWalk = free) {
  const rnd = randGen(186)
  const routes =
    paths === roads
      ? [
          [-28.48, -9, -28.82, 51, 0.115],
          [-30.25, 55, -30.11, -25, 0.33],
          [-43.5, -18, -44.1, 62, 0.28],
          [-44.6, 67, -44.6, -40, 0.63],
          [-25, -22, 26, -22, 0.16],
          [-28.9, -40, -28.8, -145, 0.49],
          [-28.8, -183, -28.74, -39, 0.4],
          [-27, 27, -14, 27, 0.3],
          [-29.7, 63, -30.8, 165, 0.4],
          [-45, -185, -44, -38, 0.37],
        ]
      : []
  for (let [width, line] of paths)
    if (width <= 5) {
      for (let i = 1; i < line.length; i++) {
        let [x, z] = line[i - 1],
          [a, b] = line[i],
          len = Math.hypot(x - a, z - b)
        if (len < 13 || rnd() < 0.16 || Math.abs(x) > 400 || Math.abs(z) > 410) continue
        let ok = true
        for (let j = 0; j < 1; j += 0.02)
          if (!canWalk(mix(x, a, j), mix(z, b, j))) {
            ok = false
            break
          }
        if (ok) routes.push([x, z, a, b, rnd()])
      }
    }
  const crowded = routes.flatMap((r) =>
    Array.from(
      { length: Math.max(2, Math.min(7, Math.floor(Math.hypot(r[2] - r[0], r[3] - r[1]) / 13))) },
      (_, i) => [...r.slice(0, 4), (r[4] + i * 0.34) % 2],
    ),
  )
  const people = crowded.map(([x, z, a, b, t]) => ({
    x,
    z,
    a,
    b,
    t,
    dist: Math.hypot(a - x, b - z),
    speed: 1.05 + rnd() * 0.57,
    size: 0.9 + rnd() * 0.15,
    skin: [0xf4bf88, 0x905135, 0xe2a877, 0xb46a40][(rnd() * 4) | 0],
    hair: [0x27202a, 0x4d281a, 0xc28146][(rnd() * 3) | 0],
    shirt: [0x27365c, 0xaf2832, 0xd89b25, 0x27706a, 0xece0c6][(rnd() * 5) | 0],
  }))
  const parts = new T.InstancedMesh(
    new RoundedBoxGeometry(1, 1, 1, 1, 0.18),
    new T.MeshLambertMaterial(),
    people.length * 15,
  )
  parts.castShadow = parts.receiveShadow = true
  parts.frustumCulled = false
  scene.add(parts)
  const temp = new T.Object3D(),
    root = new T.Object3D(),
    mat = new T.Matrix4(),
    color = new T.Color()
  const count = 90,
    leaves = new T.InstancedMesh(
      new T.OctahedronGeometry(1),
      new T.MeshLambertMaterial({ side: T.DoubleSide }),
      count,
    )
  leaves.frustumCulled = false
  scene.add(leaves)
  const drift = Array.from({ length: count }, (_, i) => {
    leaves.setColorAt(i, color.set([0xffbc33, 0xe0821e, 0xd3420b, 0xff9c1b][i % 4]))
    return [rnd() * 32, rnd() * 32, rnd() * 13, rnd() * 0.05 + 0.035]
  })
  return (time, x, z) => {
    let i = 0
    function block(a, b, c, w, h, d, k, r = 0) {
      temp.position.set(a, b, c)
      temp.rotation.set(r, 0, 0)
      temp.scale.set(w, h, d)
      temp.updateMatrix()
      parts.setMatrixAt(i, mat.multiplyMatrices(root.matrix, temp.matrix))
      parts.setColorAt(i++, color.set(k))
    }
    for (let p of people) {
      const u = ((time * p.speed) / p.dist + p.t) % 2,
        v = 1 - Math.abs(1 - u),
        X = mix(p.x, p.a, v),
        Z = mix(p.z, p.b, v)
      let dist = Math.hypot(X - x, Z - z)
      if (dist > 210 || dist < 1.2 || (paths === roads && LOCAL_ROOM && insideArena(X, Z))) continue
      let f = Math.sin(time * p.speed * 4.25)
      root.position.set(X, ground(X, Z) + 0.044 * Math.abs(f), Z)
      root.rotation.y = Math.atan2(p.a - p.x, p.b - p.z) + (u > 1 ? Math.PI : 0)
      root.scale.setScalar(p.size)
      root.updateMatrix()
      block(0, 1, 0, 0.49, 0.68, 0.33, p.shirt)
      block(0, 1.51, 0, 0.39, 0.425, 0.37, p.skin)
      block(0, 1.67, -0.03, 0.43, 0.25, 0.42, p.hair)
      block(0, 1.5, -0.14, 0.41, 0.25, 0.19, p.hair)
      block(0, 0.99, -0.2, 0.37, 0.44, 0.21, 0x473737)
      for (let s of [-1, 1]) {
        let a = f * s * 0.49
        block(s * 0.121, 0.39, -0.33 * Math.sin(a), 0.188, 0.68, 0.21, 0x263451, a)
        block(s * 0.121, 0.077 + 0.09 * Math.abs(f), -0.59 * Math.sin(a) + 0.04, 0.195, 0.114, 0.31, 0xf1e7cc)
        block(s * 0.289, 0.982, 0.26 * Math.sin(a), 0.139, 0.57, 0.187, p.shirt, -a)
        block(s * 0.29, 0.712, 0.51 * Math.sin(a), 0.135, 0.16, 0.167, p.skin)
      }
    }
    parts.count = i
    parts.instanceMatrix.needsUpdate = true
    if (parts.instanceColor) parts.instanceColor.needsUpdate = true
    leaves.visible = paths !== roads || !LOCAL_ROOM || !insideArena(x, z)
    for (let [j, [a, b, t, r]] of drift.entries()) {
      const h = (t + 13 - ((time * 0.97) % 13)) % 13
      const X = a + 32 * Math.round((x - a) / 32) + Math.sin(time + t) * 1.2,
        Z = b + 32 * Math.round((z - b) / 32) + Math.cos(time + t)
      temp.position.set(X, ground(X, Z) + h, Z)
      temp.scale.set(r, 0.084 * r, r * 0.61)
      temp.rotation.set(time + t, 2 * time + b, a + time)
      temp.updateMatrix()
      leaves.setMatrixAt(j, temp.matrix)
    }
    leaves.instanceMatrix.needsUpdate = true
  }
}
