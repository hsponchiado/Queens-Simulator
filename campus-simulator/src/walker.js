import { options, outfit } from './outfits.js'
import { bicycle } from './bike.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paint } from './mesh.js'
import { lit } from './night.js'
import { ground, onWest } from './map.js'
const gold = 0xffb621,
  ivory = 0xfff1ce,
  red = 0xc82939
export function walker(scene, appearance) {
  const hat = red,
    coat = 'coat',
    skin = 'skin'
  const dye = [],
    variants = []
  function style(parent, key, name) {
    const group = new T.Group()
    parent.add(group)
    variants.push({ group, key, name })
    return group
  }
  function dress(value) {
    const selected = outfit(value)
    for (const { group, key, name } of variants) group.visible = selected[key] === name
    for (const { material, key, shade } of dye)
      material.color.setHex(options[key][selected[key]]).multiplyScalar(shade)
  }
  const body = new T.Group(),
    root = new T.Group(),
    head = new T.Group()
  scene.add(root)
  const jumper = new T.Group()
  root.add(jumper)
  jumper.add(body)
  body.add(head)
  head.position.y = 1.37
  const box = (p, x, y, z, w, h, d, k, r = 0.04, shade = 1) => {
    const m = new T.Mesh(
      new RoundedBoxGeometry(w, h, d, 1, r),
      new T.MeshLambertMaterial({ color: typeof k === 'string' ? 0xffffff : k, onBeforeCompile: lit }),
    )
    if (typeof k === 'string') dye.push({ material: m.material, key: k, shade })
    p.add(m)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    return m
  }
  box(body, 0, 1.016, 0, 0.51, 0.58, 0.36, coat, 0.11)
  const varsity = style(body, 'jacket', 'Varsity'),
    puffer = style(body, 'jacket', 'Puffer'),
    track = style(body, 'jacket', 'Track')
  box(varsity, 0, 0.78, 0, 0.48, 0.11, 0.33, coat)
  box(varsity, 0, 0.8, 0, 0.49, 0.035, 0.341, gold)
  box(varsity, 0, 1.285, 0, 0.39, 0.115, 0.36, red)
  box(varsity, 0, 1.307, 0, 0.395, 0.04, 0.37, gold)
  box(varsity, 0, 1.004, -0.183, 0.018, 0.45, 0.018, ivory)

  for (let i = 0; i < 4; i++)
    box(puffer, 0, 0.805 + i * 0.14, 0, 0.57, 0.165, 0.44, coat, 0.068, i % 2 ? 0.9 : 1)
  box(puffer, 0, 1.29, 0.04, 0.49, 0.16, 0.42, coat, 0.07, 0.7)
  box(puffer, 0, 1.01, -0.224, 0.023, 0.56, 0.014, 0x232c3b)
  box(puffer, 0, 1.22, -0.24, 0.04, 0.068, 0.02, gold)
  box(track, 0, 1.29, 0, 0.395, 0.11, 0.355, coat)
  box(track, 0, 0.77, 0, 0.49, 0.09, 0.35, coat, 0.03, 0.6)
  box(track, 0, 1.005, -0.187, 0.016, 0.54, 0.014, ivory)
  for (const side of [-1, 1]) {
    box(track, side * 0.117, 1.125, -0.177, 0.246, 0.065, 0.026, ivory, 0.008).rotation.z = side * 0.35
    box(track, side * 0.117, 1.06, -0.177, 0.246, 0.029, 0.026, gold, 0.008).rotation.z = side * 0.35
    box(track, side * 0.117, 1.125, 0.177, 0.246, 0.065, 0.026, ivory, 0.008).rotation.z = side * 0.35
  }
  box(head, 0, 0.105, 0, 0.438, 0.427, 0.4, skin, 0.11)
  box(head, 0, 0.145, 0.074, 0.46, 0.416, 0.336, 'hair', 0.109)
  for (let i = -2; i <= 2; i++)
    box(
      head,
      i * 0.083,
      -0.015,
      0.187,
      0.135,
      0.14 + Math.cos(i * 3) * 0.04,
      0.103,
      'hair',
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
  varsity.add(badge)
  const patch = badge.clone()
  patch.scale.setScalar(0.32)
  patch.rotation.y = Math.PI
  patch.position.set(-0.122, 1.14, -0.185)
  varsity.add(patch)
  const sides = []
  // Parent the snowball to the throwing arm so it follows the hand in every pose.
  let heldBall,
    ready = 0,
    throwTime = 1
  function throwBall() {
    throwTime = 0
  }
  for (let sign of [-1, 1]) {
    box(head, sign * 0.222, 0.064, 0, 0.081, 0.13, 0.095, skin)
    box(head, sign * 0.09, 0.086, -0.201, 0.038, 0.065, 0.018, 0x241e29)
    box(head, sign * 0.182, 0.136, -0.14, 0.067, 0.126, 0.087, 'hair')
    const arm = new T.Group(),
      leg = new T.Group(),
      shin = new T.Group()
    body.add(arm, leg)
    leg.add(shin)
    arm.position.set(sign * 0.277, 1.21, 0)
    leg.position.set(sign * 0.126, 0.74, 0)
    shin.position.y = -0.31
    arm.rotation.z = sign * 0.099
    const sleeve = style(arm, 'jacket', 'Varsity'),
      padded = style(arm, 'jacket', 'Puffer'),
      sport = style(arm, 'jacket', 'Track')
    box(sleeve, 0, -0.16, 0, 0.165, 0.474, 0.222, ivory, 0.082)
    box(sleeve, 0, -0.36, 0, 0.16, 0.102, 0.212, coat)
    box(sleeve, 0, -0.362, 0, 0.164, 0.032, 0.214, gold)
    for (let i = 0; i < 3; i++)
      box(padded, sign * 0.027, -0.014 - i * 0.153, 0, 0.204, 0.19, 0.284, coat, 0.073, i === 1 ? 0.85 : 1)
    box(padded, sign * 0.018, -0.393, 0, 0.172, 0.07, 0.213, 0x222b38)
    box(sport, 0, -0.16, 0, 0.165, 0.474, 0.222, coat, 0.066)
    for (const d of [-0.04, 0.04]) box(sport, sign * 0.081, -0.155, d, 0.014, 0.386, 0.026, ivory)
    box(sport, 0, -0.375, 0, 0.164, 0.063, 0.222, coat, 0.02, 0.6)
    box(arm, 0, -0.438, -0.012, 0.134, 0.143, 0.178, skin, 0.06)
    if (sign === 1) {
      heldBall = new T.Mesh(
        new T.IcosahedronGeometry(0.149, 2),
        new T.MeshLambertMaterial({ color: 0xf4fbff, emissive: 0x8497ac, flatShading: true }),
      )
      heldBall.position.set(0, -0.475, -0.184)
      heldBall.visible = false
      arm.add(heldBall)
    }
    box(leg, 0, -0.147, 0, 0.206, 0.395, 0.255, 'denim', 0.062)
    const jeans = style(shin, 'pants', 'Jeans')
    box(jeans, 0, -0.133, 0, 0.19, 0.356, 0.221, 'denim', 0.048, 0.82)
    box(jeans, 0, -0.271, 0, 0.2, 0.066, 0.232, 'denim', 0.025, 1.35)
    const pocket = style(leg, 'pants', 'Cargo')
    box(pocket, sign * 0.106, -0.202, 0, 0.084, 0.183, 0.222, 'denim', 0.025, 0.76)
    box(pocket, sign * 0.12, -0.15, 0, 0.084, 0.064, 0.23, 'denim', 0.018, 1.23)
    box(pocket, sign * 0.15, -0.202, 0, 0.018, 0.036, 0.04, 0x30313a)
    box(style(shin, 'pants', 'Cargo'), 0, -0.133, 0, 0.223, 0.356, 0.246, 'denim', 0.045)
    const jog = style(shin, 'pants', 'Joggers')
    box(jog, 0, -0.113, 0, 0.175, 0.31, 0.205, 'denim', 0.06)
    box(jog, 0, -0.26, 0, 0.156, 0.084, 0.198, 'denim', 0.023, 0.55)
    box(style(leg, 'pants', 'Joggers'), sign * 0.103, -0.169, 0, 0.012, 0.29, 0.048, ivory)
    box(jog, sign * 0.087, -0.101, 0, 0.012, 0.244, 0.048, ivory)
    const foot = new T.Group()
    shin.add(foot)
    foot.position.y = -0.338
    box(foot, 0, 0, -0.041, 0.205, 0.134, 0.301, ivory)
    box(foot, 0, -0.016, 0.067, 0.209, 0.071, 0.104, red)
    box(foot, 0, -0.06, -0.045, 0.22, 0.054, 0.319, ivory, 0.021)
    sides.push({ arm, leg, shin, foot, sign })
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
  const ride = bicycle(jumper, box)
  let phase = 0,
    weight = 0,
    sprint = 0,
    previousTime = 0
  function move(x, z, yaw, dist, time, run = false, riding = false, lift = 0, crouch = 0, armed = false) {
    jumper.position.y = lift
    shadow.material.opacity = 1 - 0.55 * lift
    const tuck = riding ? 0 : lift
    const blend = 1 - Math.exp(-22 * Math.max(0, time - previousTime))
    throwTime = Math.min(1, throwTime + Math.max(0, time - previousTime) / 0.4)
    ready += (Number(armed && !riding && throwTime > 0.45) - ready) * blend
    heldBall.visible = armed && !riding && throwTime > 0.6 && ready > 0.45
    previousTime = time
    const low = riding ? 0 : crouch
    sprint += (Number(run) * (1 - low) - sprint) * blend
    weight += (Number(dist > 0.0001) - weight) * blend
    phase += dist * (4.08 - 1.18 * sprint + 1.8 * low)
    root.position.set(x, ground(x, z), z)
    // Pitch the bicycle between its wheel contacts on Main Campus slopes.
    let grade = 0
    if (riding && !onWest) {
      const dx = Math.sin(yaw) * 0.65,
        dz = Math.cos(yaw) * 0.65
      grade = Math.atan2(ground(x + dx, z + dz) - ground(x - dx, z - dz), 1.3)
    }
    root.rotation.set(grade, yaw + Math.PI, 0, 'YXZ')
    const swing = weight * (1 - 0.72 * tuck) * (run ? 1 - low : 1)
    const bob = 0.008 + 0.007 * Math.sin(time * 2) + swing * (0.063 * Math.abs(Math.sin(phase)) - 0.03)
    const lean = 0.12 * swing * (1 - low) + 0.76 * low
    const hipY = 0.735 - 0.425 * low + (bob + 0.005) * Math.max(0, 1 - 5 * low)
    const hipZ = 0.29 * low
    body.rotation.x = -lean
    body.position.y = hipY - 0.74 * Math.cos(lean)
    head.rotation.y = Math.sin(time * 0.75) * 0.087 * (1 - weight)
    ride(body, head, sides, dist, riding)
    if (!riding) {
      body.position.z = hipZ + 0.74 * Math.sin(lean)
      head.rotation.x = lean * 0.92
    }
    // Solve both links from hip to ankle, then keep the sole level during the squat.
    for (const { arm, leg, shin, foot, sign } of sides) {
      arm.rotation.z = sign * (0.099 + tuck * 1.08 + low * 0.12)
      foot.rotation.x = 0
      if (riding) continue
      const a = phase + (sign < 0 ? Math.PI : 0)
      const stride = Math.sin(a) * swing * (0.64 + 0.34 * sprint)
      const step = low * swing
      const dy = 0.648 - 0.425 * low - 0.055 * step * Math.max(0, Math.cos(a))
      const dz = hipZ + 0.14 * step * Math.sin(a)
      const bend = Math.acos(
        T.MathUtils.clamp((dy * dy + dz * dz - 0.31 ** 2 - 0.338 ** 2) / (2 * 0.31 * 0.338), -1, 1),
      )
      const thigh = Math.atan2(dz, dy) + Math.atan2(0.338 * Math.sin(bend), 0.31 + 0.338 * Math.cos(bend))
      arm.rotation.x = lean + 0.065 + 0.6 * low - stride * (0.84 - 0.5 * low)
      if (sign === 1) {
        arm.rotation.x = T.MathUtils.lerp(arm.rotation.x, lean + 1.46 + bob, ready)
        arm.rotation.z = T.MathUtils.lerp(arm.rotation.z, 0.59, ready)
      }
      leg.rotation.x = lean + thigh + stride * (1 - low) + tuck * (0.52 + sign * 0.14)
      shin.rotation.x =
        -bend - Math.max(0, -Math.cos(a)) * (0.85 + 0.47 * sprint) * swing * (1 - low) - tuck * 0.91
      foot.rotation.x = bend - thigh
    }
  }
  dress(appearance)
  return { move, root, dress, throwBall }
}
