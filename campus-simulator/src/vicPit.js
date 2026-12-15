import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { randGen, ground, free, overlapsStreet } from './map.js'

const cx = -273,
  cz = 101
export function vicPit(scene) {
  const group = new T.Group()
  group.visible = false
  scene.add(group)
  let dance
  return (time, x, z, night) => {
    group.visible = night && Math.hypot(x - cx, z - cz) < 120
    if (!group.visible) return
    dance ??= createParty(group)
    dance(time, x, z)
  }
}

function createParty(group) {
  const rnd = randGen(314),
    pick = (colors) => colors[Math.floor(rnd() * colors.length)]
  const crowd = []
  // Rotate the oval along the frontage and leave room for each dancer's arms.
  for (let i = 0; i < 4000 && crowd.length < 128; i++) {
    const angle = rnd() * Math.PI * 2,
      radius = Math.sqrt(rnd())
    const x = cx + 11 * radius * Math.cos(angle),
      z = cz + 5.9 * radius * Math.sin(angle) - (x - cx) * 0.18
    if (crowd.some((p) => Math.hypot(p.x - x, p.z - z) < 0.91) || !free(x, z) || overlapsStreet(x, z, 0.85))
      continue
    crowd.push({
      x,
      z,
      y: ground(x, z),
      yaw: rnd() * Math.PI * 2,
      size: 0.91 + rnd() * 0.16,
      phase: rnd() * 2 * Math.PI,
      tempo: 1.32 + 0.48 * rnd(),
      height: rnd() < 0.25 ? 0 : 0.21 + 0.29 * rnd(),
      side: rnd() < 0.5 ? -1 : 1,
      lift: rnd(),
      skin: pick([0xf4bf88, 0x905135, 0xe2a877, 0xb46a40]),
      shirt: pick([0xffbf26, 0xd62a40, 0x304777, 0xffeacd, 0x279993, 0x9264ac, 0xed7044]),
      hair: pick([0x27202a, 0x4d281a, 0xc28146, 0x321c18]),
    })
  }
  function batch(shape, material, n = 1) {
    const mesh = new T.InstancedMesh(shape, material, crowd.length * n)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    group.add(mesh)
    return mesh
  }
  const bodies = batch(new RoundedBoxGeometry(1, 1, 1, 1, 0.16), new T.MeshLambertMaterial(), 17)
  const cups = batch(
    new T.CylinderGeometry(0.119, 0.078, 0.26, 12),
    new T.MeshBasicMaterial({ color: 0xff1833 }),
  )
  const rims = batch(
    new T.TorusGeometry(0.115, 0.014, 5, 12).rotateX(Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xfff3df }),
  )
  const root = new T.Object3D(),
    part = new T.Object3D(),
    matrix = new T.Matrix4(),
    color = new T.Color()
  let index
  function pose(x, y, z, w = 1, h = 1, d = 1, r = 0) {
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    part.rotation.x = r
    part.updateMatrix()
    return matrix.multiplyMatrices(root.matrix, part.matrix)
  }
  function block(x, y, z, w, h, d, tint, r = 0) {
    bodies.setMatrixAt(index, pose(x, y, z, w, h, d, r))
    bodies.setColorAt(index++, color.set(tint).multiplyScalar(1.65))
  }
  return (time, x, z) => {
    index = 0
    let count = 0
    for (const p of crowd) {
      if (Math.hypot(p.x - x, p.z - z) < 0.85) continue
      const beat = time * p.tempo + p.phase,
        sway = Math.sin(beat * Math.PI),
        wave = Math.sin(beat * 2 * Math.PI)
      // Short parabolic hops with planted beats between bursts.
      const t = Math.min(1, (beat % 1) / 0.78),
        hop = Math.sin(Math.floor(beat) * 1.25) > -0.55 ? 4 * t * (1 - t) * p.height : 0
      root.position.set(p.x + 0.085 * sway, p.y + hop, p.z)
      root.rotation.y = p.yaw + 0.28 * sway
      root.scale.setScalar(p.size)
      root.updateMatrix()
      const y = 1 + 0.035 * wave
      block(0, y, 0, 0.49, 0.68, 0.33, p.shirt)
      block(0, y - 0.24, 0, 0.5, 0.047, 0.34, 0xffca46)
      block(0, y + 0.51, 0, 0.39, 0.425, 0.37, p.skin)
      block(0, y + 0.67, -0.03, 0.43, 0.25, 0.42, p.hair)
      block(0, y + 0.5, -0.14, 0.41, 0.25, 0.19, p.hair)
      for (const s of [-1, 1]) {
        block(s * 0.091, y + 0.49, 0.19, 0.037, 0.064, 0.02, 0x211823)
        const kick = s * hop * 0.78
        block(s * 0.125, 0.38, 0, 0.21, 0.62, 0.245, 0x253152, kick)
        block(
          s * 0.125,
          0.078 + 0.3 * (1 - Math.cos(kick)),
          0.04 - 0.3 * Math.sin(kick),
          0.22,
          0.15,
          0.33,
          0xf5eee1,
          kick,
        )
        // Pivot from shoulder to elbow to fist. Keep the cup upright through the toast.
        const toast = s === p.side
        const a = toast ? 1.4 + p.lift + wave * 0.55 : 1.15 + 1.2 * sway
        const b = toast ? 2.73 + 0.3 * wave : a + 0.52
        const ax = s * 0.32,
          ey = y + 0.2 - 0.32 * Math.cos(a),
          ez = 0.32 * Math.sin(a)
        const hy = ey - 0.31 * Math.cos(b),
          hz = ez + 0.31 * Math.sin(b)
        block(ax, (y + 0.2 + ey) / 2, ez / 2, 0.18, 0.37, 0.18, p.shirt, -a)
        block(ax, (ey + hy) / 2, (ez + hz) / 2, 0.165, 0.32, 0.165, p.shirt, -b)
        block(ax, hy, hz, 0.18, 0.18, 0.18, p.skin)
        if (toast) {
          cups.setMatrixAt(count, pose(ax, hy + 0.085, hz + 0.102))
          rims.setMatrixAt(count++, pose(ax, hy + 0.215, hz + 0.102))
        }
      }
    }
    bodies.count = index
    cups.count = rims.count = count
    for (const mesh of group.children) mesh.instanceMatrix.needsUpdate = true
    bodies.instanceColor.needsUpdate = true
  }
}
