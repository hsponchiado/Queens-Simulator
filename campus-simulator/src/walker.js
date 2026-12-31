import { options, outfit, fixedCoat } from './outfits.js'
import { bicycle } from './bike.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paint } from './mesh.js'
import { lit } from './night.js'
import { ground, onWest } from './map.js'
const gold = 0xffb621,
  ivory = 0xfff1ce,
  red = 0xc82939,
  navy = 0x152b50,
  plum = 0x34175c
// Every walker shares these shapes and prints, which are slow to make.
const shapes = new Map(),
  prints = new Map()
function shared(cache, key, make) {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}
function print(text, font, y, fill, edge, width = 9) {
  return shared(prints, text, () =>
    paint(256, (c) => {
      c.textAlign = 'center'
      c.fillStyle = fill
      c.font = font
      c.fillText(text, 128, y, 244)
      c.strokeStyle = edge
      c.lineWidth = width
      c.strokeText(text, 128, y, 244)
    }),
  )
}
export function walker(scene, appearance) {
  const hat = red,
    coat = 'coat',
    skin = 'skin'
  const dye = [],
    parts = [],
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
      material.color
        .setHex((key === 'coat' && fixedCoat[selected.jacket]) || options[key][selected[key]])
        .multiplyScalar(shade)
    paintBike(selected.bike === 'Gold')
    // The scarf hangs over the thick front of the puffer.
    tail.position.z = selected.jacket === 'Puffer' ? -0.045 : 0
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
  const box = (p, x, y, z, w, h, d, k, r = 0.04, shade = 1, glossy = false) => {
    const m = new T.Mesh(
      shared(shapes, [w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r)),
      new (glossy ? T.MeshPhongMaterial : T.MeshLambertMaterial)({
        color: typeof k === 'string' ? 0xffffff : k,
        onBeforeCompile: lit,
        ...(glossy && { specular: 0x8a7a9c, shininess: 28 }),
      }),
    )
    parts.push(m.material)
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
  const toque = style(head, 'hat', 'Red toque'),
    striped = style(head, 'hat', 'Queen’s toque')
  box(toque, 0, 0.32, 0.008, 0.486, 0.311, 0.456, hat, 0.138)
  box(toque, 0, 0.233, 0.004, 0.507, 0.113, 0.478, hat, 0.043)
  for (let y of [0.22, 0.265]) box(toque, 0, y, 0.004, 0.514, 0.019, 0.48, gold)
  box(toque, 0, 0.5, 0.014, 0.15, 0.136, 0.147, hat, 0.069)
  box(striped, 0, 0.23, 0.004, 0.52, 0.13, 0.49, navy, 0.045)
  box(striped, 0, 0.32, 0.008, 0.498, 0.1, 0.468, gold, 0.035)
  box(striped, 0, 0.392, 0.008, 0.482, 0.1, 0.452, red, 0.045)
  box(striped, 0, 0.446, 0.008, 0.43, 0.12, 0.4, navy, 0.058)
  box(striped, 0, 0.585, 0.012, 0.25, 0.23, 0.25, ivory, 0.11)
  // Lettering on the back, or on the front with a negative z.
  function letters(parent, map, x, y, z, scale = 1) {
    const badge = new T.Mesh(
      shared(shapes, 'badge', () => new T.PlaneGeometry(0.322, 0.322)),
      new T.MeshLambertMaterial({ map, transparent: true, ...(map !== logo && { onBeforeCompile: lit }) }),
    )
    badge.position.set(x, y, z)
    badge.scale.setScalar(scale)
    if (z < 0) badge.rotation.y = Math.PI
    parent.add(badge)
  }
  const logo = print('Q', 'bold 216px Georgia', 193, '#fff5db', '#ffc338')
  letters(varsity, logo, 0, 1.058, 0.184)
  letters(varsity, logo, -0.122, 1.14, -0.185, 0.32)

  // A loose football jersey: gold shoulders, striped hem and the year Queen's was founded.
  const jersey = style(body, 'jacket', 'Gaels jersey')
  box(jersey, 0, 0.99, 0, 0.54, 0.54, 0.39, coat, 0.08)
  box(jersey, 0, 1.235, 0, 0.55, 0.15, 0.4, gold, 0.06)
  box(jersey, 0, 1.303, 0, 0.36, 0.05, 0.36, ivory, 0.02)
  for (const [y, k] of [
    [0.84, gold],
    [0.8, red],
    [0.76, gold],
  ])
    box(jersey, 0, y, 0, 0.55, 0.042, 0.4, k, 0.015)
  const number = print('41', '900 190px Arial', 196, '#fff5db', '#ffc338', 7)
  letters(jersey, number, 0, 1.01, 0.2, 0.95)
  letters(jersey, number, 0, 1.01, -0.2, 0.8)

  // Dyed leather, after the jackets of Queen's engineers.
  const purple = style(body, 'jacket', 'Purple')
  box(purple, 0, 1.02, 0, 0.53, 0.54, 0.38, coat, 0.09, 1, true)
  box(purple, 0, 0.765, 0, 0.5, 0.09, 0.36, plum, 0.035)
  box(purple, 0, 1.005, -0.192, 0.02, 0.46, 0.012, gold, 0.005)
  for (const side of [-1, 1]) {
    box(purple, side * 0.1, 1.255, -0.18, 0.19, 0.09, 0.05, plum, 0.02).rotation.z = side * 0.45
    box(purple, side * 0.15, 0.93, -0.19, 0.13, 0.024, 0.016, plum, 0.006).rotation.z = side * -0.5
  }
  box(purple, 0, 1.285, 0.04, 0.42, 0.11, 0.33, plum, 0.04)
  letters(purple, print('QUEEN’S', '900 70px Arial', 152, '#ffc338', '#ffc338', 1), 0, 1.09, 0.1925, 1.25)
  box(purple, 0, 0.985, 0.186, 0.3, 0.022, 0.014, gold, 0.005)

  const bands = [navy, gold, red]
  const flag = style(body, 'jacket', 'Tricolour')
  for (const [i, k] of bands.entries()) box(flag, 0, 1.2 - i * 0.18, 0, 0.55, 0.19, 0.4, k, 0.05)
  box(flag, 0, 1.29, 0.01, 0.43, 0.12, 0.38, ivory, 0.045)
  box(flag, 0, 1.0, -0.2, 0.026, 0.52, 0.016, ivory, 0.006)

  const scarf = style(body, 'scarf', 'Tricolour'),
    tail = new T.Group()
  scarf.add(tail)
  for (const [i, k] of bands.entries()) {
    box(scarf, 0, 1.345 - i * 0.05, 0, 0.5 + i * 0.02, 0.078, 0.462 + i * 0.02, k, 0.037)
    box(tail, -0.12, 1.185 - i * 0.085, -0.237, 0.13, 0.09, 0.05, k, 0.018)
  }
  box(tail, -0.12, 0.957, -0.237, 0.12, 0.035, 0.04, ivory, 0.012)
  box(tail, -0.12, 1.255, -0.245, 0.145, 0.09, 0.07, navy, 0.03)
  const sides = []
  // Parent the snowball to the throwing arm so it follows the hand in every pose.
  let heldBall,
    ready = 0,
    throwTime = 1,
    waving = 0
  function throwBall() {
    throwTime = 0
  }
  // Warm light on the whole figure, for the title at night. White shoes need less of it.
  function glow(amount) {
    for (const { color, emissive } of parts)
      emissive
        .setRGB(1, 0.82, 0.6)
        .multiply(color)
        .multiplyScalar(amount * (1 - 0.8 * color.g))
  }
  function wave() {
    waving = 3.2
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
    const loose = style(arm, 'jacket', 'Gaels jersey'),
      leather = style(arm, 'jacket', 'Purple'),
      banded = style(arm, 'jacket', 'Tricolour')
    box(loose, 0, -0.16, 0, 0.19, 0.46, 0.25, coat, 0.075)
    box(loose, 0, -0.03, 0, 0.2, 0.19, 0.26, gold, 0.07)
    for (const [i, k] of [gold, red, gold].entries())
      box(loose, 0, -0.21 - i * 0.045, 0, 0.2, 0.047, 0.26, k, 0.018)
    box(leather, 0, -0.155, 0, 0.175, 0.47, 0.235, coat, 0.075, 1, true)
    box(leather, 0, -0.372, 0, 0.165, 0.075, 0.222, plum, 0.025)
    for (const i of [0, 1]) box(leather, 0, -0.17 - i * 0.055, 0, 0.183, 0.028, 0.243, gold, 0.012)
    for (const [i, k] of bands.entries()) box(banded, 0, -0.03 - i * 0.135, 0, 0.19, 0.17, 0.25, k, 0.06)
    box(banded, 0, -0.385, 0, 0.165, 0.055, 0.222, ivory, 0.02)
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
  const { ride, paint: paintBike } = bicycle(jumper, box)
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
    waving = Math.max(0, waving - Math.max(0, time - previousTime))
    // After a short wait, the arm goes up and comes down again.
    const raised = T.MathUtils.smoothstep(Math.min(waving, 2.4 - waving), 0, 0.4)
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
        arm.rotation.z = T.MathUtils.lerp(arm.rotation.z, 2.55 + 0.3 * Math.sin(waving * 10), raised)
      }
      leg.rotation.x = lean + thigh + stride * (1 - low) + tuck * (0.52 + sign * 0.14)
      shin.rotation.x =
        -bend - Math.max(0, -Math.cos(a)) * (0.85 + 0.47 * sprint) * swing * (1 - low) - tuck * 0.91
      foot.rotation.x = bend - thigh
    }
  }
  dress(appearance)
  return { move, root, dress, throwBall, wave, glow }
}
