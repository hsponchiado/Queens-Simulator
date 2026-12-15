import { bicycle } from './bike.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paint } from './mesh.js'
import { ground, onWest } from './map.js'
const navy = 0x152b50,
  gold = 0xffb621,
  ivory = 0xfff1ce,
  red = 0xc82939
export function walker(scene, coat = navy, hat = red, skin = 0xd48c58) {
  const body = new T.Group(),
    root = new T.Group(),
    head = new T.Group()
  scene.add(root)
  root.add(body)
  body.add(head)
  head.position.y = 1.37
  const box = (p, x, y, z, w, h, d, k, r = 0.04) => {
    const m = new T.Mesh(new RoundedBoxGeometry(w, h, d, 1, r), new T.MeshLambertMaterial({ color: k }))
    p.add(m)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    return m
  }
  box(body, 0, 1.016, 0, 0.51, 0.58, 0.36, coat, 0.11)
  box(body, 0, 0.78, 0, 0.48, 0.11, 0.33, coat)
  box(body, 0, 0.8, 0, 0.49, 0.035, 0.341, gold)
  box(body, 0, 1.285, 0, 0.39, 0.115, 0.36, red)
  box(body, 0, 1.307, 0, 0.395, 0.04, 0.37, gold)
  box(body, 0, 1.004, -0.183, 0.018, 0.45, 0.018, ivory)
  box(head, 0, 0.105, 0, 0.438, 0.427, 0.4, skin, 0.11)
  box(head, 0, 0.145, 0.074, 0.46, 0.416, 0.336, 0x462821, 0.109)
  for (let i = -2; i <= 2; i++)
    box(
      head,
      i * 0.083,
      -0.015,
      0.187,
      0.135,
      0.14 + Math.cos(i * 3) * 0.04,
      0.103,
      0x41241d,
      0.052,
    ).rotation.z = i * 0.14
  box(head, 0, 0.32, 0.008, 0.486, 0.311, 0.456, hat, 0.138)
  box(head, 0, 0.233, 0.004, 0.507, 0.113, 0.478, hat, 0.043)
  for (let y of [0.22, 0.265]) box(head, 0, y, 0.004, 0.514, 0.019, 0.48, gold)
  box(head, 0, 0.5, 0.014, 0.15, 0.136, 0.147, hat, 0.069)
  const logo = paint(256, (c) => {
    c.textAlign = 'center'
    c.fillStyle = '#fff5db'
    c.font = 'bold 216px Georgia'
    c.fillText('Q', 128, 193)
    c.strokeStyle = '#ffc338'
    c.lineWidth = 9
    c.strokeText('Q', 128, 193)
  })
  const badge = new T.Mesh(
    new T.PlaneGeometry(0.322, 0.322),
    new T.MeshLambertMaterial({ map: logo, transparent: true }),
  )
  badge.position.set(0, 1.058, 0.184)
  body.add(badge)
  const sides = []
  for (let sign of [-1, 1]) {
    box(head, sign * 0.222, 0.064, 0, 0.081, 0.13, 0.095, skin)
    box(head, sign * 0.09, 0.086, -0.201, 0.038, 0.065, 0.018, 0x241e29)
    box(head, sign * 0.182, 0.136, -0.14, 0.067, 0.126, 0.087, 0x462821)
    const arm = new T.Group(),
      leg = new T.Group(),
      shin = new T.Group()
    body.add(arm, leg)
    leg.add(shin)
    arm.position.set(sign * 0.277, 1.21, 0)
    leg.position.set(sign * 0.126, 0.74, 0)
    shin.position.y = -0.31
    arm.rotation.z = sign * 0.099
    box(arm, 0, -0.16, 0, 0.165, 0.474, 0.222, ivory, 0.082)
    box(arm, 0, -0.36, 0, 0.16, 0.102, 0.212, coat)
    box(arm, 0, -0.362, 0, 0.164, 0.032, 0.214, gold)
    box(arm, 0, -0.438, -0.012, 0.134, 0.143, 0.178, skin, 0.06)
    box(leg, 0, -0.147, 0, 0.206, 0.395, 0.255, 0x374663, 0.062)
    box(shin, 0, -0.133, 0, 0.18, 0.356, 0.208, 0x2c3954, 0.048)
    box(shin, 0, -0.271, 0, 0.19, 0.066, 0.222, 0x4b6080)
    box(shin, 0, -0.338, -0.041, 0.205, 0.134, 0.301, ivory)
    box(shin, 0, -0.354, 0.067, 0.209, 0.071, 0.104, red)
    box(shin, 0, -0.398, -0.045, 0.22, 0.054, 0.319, ivory, 0.021)
    sides.push({ arm, leg, shin, sign })
  }
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.23, 0.89),
    new T.MeshBasicMaterial({
      map: paint(64, (c) => {
        const grad = c.createRadialGradient(32, 32, 2, 32, 32, 32)
        grad.addColorStop(0, '#29162b9c')
        grad.addColorStop(1, '#29162b00')
        c.fillStyle = grad
        c.fillRect(0, 0, 64, 64)
      }),
      transparent: true,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.022
  root.add(shadow)
  const ride = bicycle(root, box)
  let phase = 0,
    weight = 0
  function move(x, z, yaw, dist, time, run = false, riding = false) {
    phase += dist * (run ? 2.9 : 4.08)
    weight += (Number(dist > 0.0001) - weight) * 0.32
    root.position.set(x, ground(x, z), z)
    // Pitch the bicycle between its wheel contacts on Main Campus slopes.
    let grade = 0
    if (riding && !onWest) {
      const dx = Math.sin(yaw) * 0.65,
        dz = Math.cos(yaw) * 0.65
      grade = Math.atan2(ground(x + dx, z + dz) - ground(x - dx, z - dz), 1.3)
    }
    root.rotation.set(grade, yaw + Math.PI, 0, 'YXZ')
    body.position.y = 0.008 + 0.007 * Math.sin(time * 2) + weight * (0.063 * Math.abs(Math.sin(phase)) - 0.03)
    body.rotation.x = -0.12 * weight
    head.rotation.y = Math.sin(time * 0.75) * 0.087 * (1 - weight)
    for (const { arm, leg, shin, sign } of sides) {
      const a = phase + (sign < 0 ? Math.PI : 0),
        stride = Math.sin(a) * weight * (run ? 0.98 : 0.64)
      arm.rotation.x = -stride * 0.84 + 0.065
      leg.rotation.x = stride + 0.14 * weight
      shin.rotation.x = -Math.max(0, -Math.cos(a)) * (run ? 1.32 : 0.85) * weight
    }
    ride(body, head, sides, dist, riding)
  }
  return { move, root }
}
