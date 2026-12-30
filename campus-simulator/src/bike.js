import * as T from 'three'
import { lit } from './night.js'

// The earned bike: polished gold on cream tyres.
const polish = new T.MeshPhongMaterial({
    color: 0xffb014,
    specular: 0xffe9a8,
    shininess: 38,
    emissive: 0x3d2200,
    onBeforeCompile: lit,
  }),
  cream = new T.MeshLambertMaterial({ color: 0xfff1ce, onBeforeCompile: lit })
// Rider faces local -Z. Wheels turn with distance and the pedals drive the knee pose.
export function bicycle(root, box) {
  const bike = new T.Group()
  root.add(bike)
  bike.visible = false
  const navy = 0x15253c,
    gold = 0xffb922,
    silver = 0xc1cad1,
    red = 0xc12639
  // Every part and its two finishes.
  const parts = []
  function part(mesh, finish = polish) {
    parts.push([mesh, mesh.material, finish])
    return mesh
  }
  function tube(parent, a, b, r, k) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      axis = end.clone().sub(start)
    const mesh = new T.Mesh(
      new T.CylinderGeometry(r, r, axis.length(), 8),
      new T.MeshLambertMaterial({ color: k }),
    )
    mesh.position.lerpVectors(start, end, 0.5)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
    mesh.castShadow = true
    parent.add(part(mesh))
  }
  const wheels = [-0.57, 0.57].map((z) => {
    const wheel = new T.Group()
    bike.add(wheel)
    wheel.position.set(0, 0.35, z)
    for (const [radius, width, color] of [
      [0.315, 0.035, 0x222833],
      [0.28, 0.012, silver],
    ]) {
      const rim = new T.Mesh(new T.TorusGeometry(radius, width, 8, 36), new T.MeshLambertMaterial({ color }))
      rim.rotation.y = Math.PI / 2
      rim.castShadow = true
      wheel.add(part(rim, color === silver ? polish : cream))
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      tube(wheel, [0, 0, 0], [0, 0.28 * Math.sin(a), 0.28 * Math.cos(a)], 0.006, i === 0 ? gold : silver)
    }
    return wheel
  })
  const crank = [0, 0.32, 0.035],
    seat = [0, 0.83, 0.15],
    stem = [0, 0.84, -0.42]
  for (const [a, b] of [
    [seat, stem],
    [stem, crank],
    [crank, seat],
    [stem, [0, 1.05, -0.5]],
  ])
    tube(bike, a, b, 0.032, gold)
  for (const side of [-1, 1]) {
    const rear = [side * 0.055, 0.35, 0.57]
    for (const p of [seat, crank]) tube(bike, p, rear, 0.019, red)
    tube(bike, stem, [side * 0.055, 0.35, -0.57], 0.024, navy)
    tube(bike, [side * 0.19, 1.05, -0.5], [side * 0.35, 1.05, -0.5], 0.033, navy)
  }
  tube(bike, [-0.32, 1.05, -0.5], [0.32, 1.05, -0.5], 0.02, silver)
  part(box(bike, 0, 0.85, 0.15, 0.24, 0.07, 0.29, navy), cream)
  part(box(bike, 0, 0.73, 0.31, 0.12, 0.06, 0.05, red))
  const pedals = [-1, 1].map(() => part(box(bike, 0, 0, 0, 0.19, 0.034, 0.14, navy)))
  let spin = 0
  function paint(gold) {
    for (const [mesh, plain, finish] of parts) mesh.material = gold ? finish : plain
  }
  function ride(body, head, sides, distance, riding) {
    bike.visible = riding
    if (!riding) {
      body.position.z = 0
      head.rotation.x = 0
      for (const { arm } of sides) arm.scale.y = 1
      return
    }
    spin += distance / 0.35
    for (const w of wheels) w.rotation.x = -spin
    body.rotation.x = -0.31
    body.position.set(0, 0.87 - 0.74 * Math.cos(0.31), 0.15 + 0.74 * Math.sin(0.31))
    head.rotation.x = 0.26
    head.rotation.y = 0
    for (const [i, { arm, leg, shin, sign }] of sides.entries()) {
      const y = 0.32 + sign * 0.137 * Math.cos(spin * 0.31),
        z = 0.035 - sign * 0.137 * Math.sin(spin * 0.31)
      pedals[i].position.set(sign * 0.14, y, z)
      const dy = 0.87 - y - 0.098,
        dz = 0.15 - z
      const bend = Math.acos(
        T.MathUtils.clamp((dy * dy + dz * dz - 0.31 ** 2 - 0.338 ** 2) / (2 * 0.31 * 0.338), -1, 1),
      )
      leg.rotation.x =
        0.31 + Math.atan2(dz, dy) + Math.atan2(0.338 * Math.sin(bend), 0.31 + 0.338 * Math.cos(bend))
      shin.rotation.x = -bend
      arm.rotation.x = 1.39
      arm.scale.y = 1.29
    }
  }
  return { ride, paint }
}
