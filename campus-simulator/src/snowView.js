import * as T from 'three'

export function snowView(scene, camera) {
  if (!camera.parent) scene.add(camera)
  const hand = new T.Group()
  camera.add(hand)
  hand.visible = false

  const wool = (color) => new T.MeshLambertMaterial({ color, flatShading: true })
  const navy = wool(0x132857),
    red = wool(0xc2183b),
    gold = wool(0xffbe26),
    cream = wool(0xffefd1)
  const snow = wool(0xf2fbff)
  snow.emissive.setHex(0x687e94)
  const ball = new T.IcosahedronGeometry(0.074, 2)
  const held = new T.Mesh(ball, snow)
  held.position.set(-0.012, 0.092, -0.014)
  hand.add(held)

  const knit = new T.SphereGeometry(1, 16, 10)
  function mitten(material, x, y, z, w, h, d) {
    const mesh = new T.Mesh(knit, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    hand.add(mesh)
    return mesh
  }
  mitten(red, 0, 0, 0, 0.085, 0.041, 0.119)
  mitten(red, -0.016, 0.024, -0.077, 0.078, 0.046, 0.059).rotation.x = 0.45
  mitten(red, 0.069, 0.05, 0.021, 0.032, 0.069, 0.036).rotation.z = -0.34

  // The cuff and sleeve run back from the palm toward the right elbow.
  const axis = new T.Vector3(0.61, -0.31, 0.74).normalize()
  function band(material, start, end, radius, flare = radius) {
    const mesh = new T.Mesh(new T.CylinderGeometry(flare, radius, end - start, 16), material)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis)
    mesh.position.copy(axis).multiplyScalar((start + end) / 2)
    hand.add(mesh)
  }
  band(navy, 0.065, 0.15, 0.069, 0.076)
  band(cream, 0.073, 0.081, 0.072)
  band(gold, 0.088, 0.112, 0.075)
  band(red, 0.112, 0.129, 0.076)
  band(navy, 0.14, 0.65, 0.089, 0.12)

  const shots = [],
    flakes = []
  const dust = new T.InstancedMesh(new T.IcosahedronGeometry(1), snow, 512)
  dust.frustumCulled = false
  dust.count = 0
  scene.add(dust)
  const transform = new T.Matrix4()
  let time = 0,
    throwing = 1,
    scooping = 1

  function removeShot(index) {
    scene.remove(shots[index].mesh)
    shots.splice(index, 1)
  }
  function event(msg) {
    const { snow: kind, id, x, y, z, vx, vy, vz } = msg
    if (kind === 'myThrow') throwing = 0
    if (kind === 'myReload') scooping = 0
    if (kind === 'shot') {
      const mesh = new T.Mesh(ball, snow)
      mesh.position.set(x, y, z)
      mesh.scale.setScalar(1.35)
      scene.add(mesh)
      shots.push({ id, mesh, velocity: new T.Vector3(vx, vy, vz), age: 0 })
    }
    if (kind !== 'impact') return
    // One player can have several shots airborne, arriving out of order.
    let closest = -1,
      distance = Infinity
    shots.forEach((shot, i) => {
      if (shot.id !== id) return
      const d = shot.mesh.position.distanceToSquared(msg)
      if (d < distance) {
        closest = i
        distance = d
      }
    })
    if (closest >= 0) removeShot(closest)
    for (let i = 0; i < (msg.target ? 32 : 18); i++) {
      flakes.push({
        position: new T.Vector3(x, y, z),
        velocity: new T.Vector3(Math.random() * 6 - 3, Math.random() * 4, Math.random() * 6 - 3),
        life: 0.24 + Math.random() * 0.26,
      })
    }
    if (flakes.length > 512) flakes.splice(0, flakes.length - 512)
  }

  function advanceFlake(position, velocity, dt) {
    const gravity = 12
    position.addScaledVector(velocity, dt)
    position.y -= 0.5 * gravity * dt * dt
    velocity.y -= gravity * dt
  }
  function update(dt, active, ammo, crouch = 0) {
    time += dt
    hand.visible = active
    throwing = Math.min(1, throwing + dt / 0.42)
    scooping = Math.min(1, scooping + dt / 0.85)
    const reach = Math.sin(Math.PI * Math.sqrt(throwing))
    const dip = Math.sin(Math.PI * scooping)
    const height = 0.56 * Math.tan((camera.fov * Math.PI) / 360)
    hand.position.set(
      height * Math.min(0.53 * camera.aspect, 1.15) - reach * 0.13 - dip * 0.07 - crouch * 0.018,
      -height * 0.63 + 0.005 * Math.sin(time * 2.8) + reach * 0.1 - dip * 0.38 - crouch * 0.022,
      -0.56 - reach * 0.22 + dip * 0.06,
    )
    hand.rotation.set(reach * 0.42 + dip * 0.6, 0, 0.12 + dip * 0.5 + crouch * 0.12)
    held.visible = ammo > 0 && throwing > 0.72 && scooping > 0.5

    for (let i = shots.length - 1; i >= 0; i--) {
      const shot = shots[i]
      shot.mesh.position.addScaledVector(shot.velocity, dt)
      shot.age += dt
      if (shot.age > 1.5) removeShot(i)
    }
    dust.count = 0
    for (let i = flakes.length - 1; i >= 0; i--) {
      const flake = flakes[i]
      flake.life -= dt
      if (flake.life <= 0) {
        flakes.splice(i, 1)
        continue
      }
      advanceFlake(flake.position, flake.velocity, dt)
      const r = flake.life * 0.09
      dust.setMatrixAt(dust.count++, transform.makeScale(r, r, r).setPosition(flake.position))
    }
    if (dust.count) dust.instanceMatrix.needsUpdate = true
  }
  function clear() {
    while (shots.length) removeShot(shots.length - 1)
    flakes.length = dust.count = 0
    throwing = scooping = 1
    hand.visible = false
  }
  return { event, update, clear }
}
