import { insideArena } from './snowRules.js'
import { bare } from './winter.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { randGen, ground, roads, free, stops, extra, overlapsStreet } from './map.js'
import { halls, westStops, westExtra } from './westPlan.js'
import { crowd, stride, stance, RANGE } from './people.js'

// Busy pavements around Grant Hall which the mapped footpaths leave out.
const pavements = [
  [-28.48, -9, -28.82, 51],
  [-30.25, 55, -30.11, -25],
  [-43.5, -18, -44.1, 62],
  [-44.6, 67, -44.6, -40],
  [-25, -22, 26, -22],
  [-28.9, -40, -28.8, -145],
  [-28.8, -183, -28.74, -39],
  [-27, 27, -14, 27],
  [-29.7, 63, -30.8, 165],
  [-45, -185, -44, -38],
]
// The striped crossings painted over University Avenue in landscape(), kept a pace clear of the lamps.
const zebras = [-20.9, 27.6, -62, -185, -230].map((z) => [-44.6, z, -28.6, z])
// Lamp posts along University Avenue, spaced as in architecture(). They have no collision of their own.
const lamp = (x, z) =>
  (Math.abs(x + 31.99) < 0.5 || Math.abs(x + 41.9) < 0.5) &&
  z > -191 &&
  z < 175 &&
  Math.abs(((z + 202) % 24) - 12) < 0.5
// Positions match the wooden benches in landscape(). Their backs face east.
const benches = [
  [-25, 5],
  [-25, 18],
  [-25, -9],
  [-48, -16],
  [-24, -42],
  [-23, -85],
  [-28, -130],
  [-48, 56],
  [-25, 89],
  [102, 59],
  [191, 41],
].filter(([x, z]) => !overlapsStreet(x, z, 1.35))

const tint = (list) => list.map((k) => new T.Color(k))
const skins = tint([0xf4bf88, 0x905135, 0xe2a877, 0xb46a40, 0xffd2a6, 0x6d3d2a]),
  hairs = tint([0x27202a, 0x4d281a, 0xc28146, 0x7a4526, 0xe0b566, 0x9a3f22]),
  coats = tint([0x27365c, 0xaf2832, 0xd89b25, 0x27706a, 0xece0c6, 0x5b6f86, 0x6b4a7d, 0x3b3f48, 0xb8693d]),
  denims = tint([0x263451, 0x47628c, 0x2b2c33, 0xa58a62, 0x5a5d66, 0x59623f, 0x6b4636]),
  packs = tint([0x473737, 0x1f3358, 0xa4232f, 0xd9a02c, 0x3f5c50, 0x6c7480]),
  hats = tint([0xc82939, 0x1d3461, 0xffb621, 0xfff1ce, 0x3b3f48])
const [ivory, gold, red, navy, dark, white] = tint([
  0xfff1ce, 0xffb621, 0xc82939, 0x1d3461, 0x241e29, 0xf1e7cc,
])

// Students in toy proportions borrowed from the player, drawn as instanced blocks.
export function life(scene, paths = roads, canWalk = free) {
  const rnd = randGen(186),
    main = paths === roads
  const plan = main
    ? {
        extras: pavements,
        zebras,
        benches: benches.map(([x, z]) => [x, z, -Math.PI / 2]),
        places: [...stops, ...extra],
        spots: 110,
      }
    : {
        extras: [],
        zebras: [],
        benches: halls
          .filter((h) => h[5] === 'lobby')
          .flatMap(([x, z, , d]) => [-1, 1].map((s) => [x + s * 4, z + d / 2 + 11, (-s * Math.PI) / 2])),
        places: [...westStops, ...westExtra],
        spots: 24,
      }
  const open = main ? (x, z) => canWalk(x, z) && !lamp(x, z) && !(LOCAL_ROOM && insideArena(x, z)) : canWalk
  const { people, groups, update } = crowd(paths, open, rnd, plan)
  const pick = (list) => list[Math.floor(rnd() * list.length)]
  for (const p of people) {
    const coat = pick(coats),
      trousers = pick(denims)
    p.look = {
      skin: pick(skins),
      hair: pick(hairs),
      long: rnd() < 0.42,
      bun: rnd() < 0.14,
      hat: [null, null, null, null, null, 'toque', 'toque', 'toque', 'cap', 'cap'][Math.floor(rnd() * 10)],
      hatColor: pick(hats),
      band: rnd() < 0.5 ? gold : ivory,
      jacket: p.jog ? 'track' : pick(['varsity', 'varsity', 'puffer', 'puffer', 'hoodie', 'hoodie', 'track']),
      coat,
      trim: coat.clone().multiplyScalar(0.72),
      trousers,
      cuffs: trousers.clone().multiplyScalar(rnd() < 0.3 ? 1.5 : 0.82),
      shoes: pick([white, white, dark, red, navy]),
      pack: !p.jog && p.kind !== 'sit' && rnd() < 0.55 ? pick(packs) : null,
      scarf: !p.jog && rnd() < 0.18,
    }
    if (p.look.jacket === 'varsity') {
      p.look.coat = pick([navy, navy, red])
      p.look.trim = gold
    }
    p.look.sleeve = p.look.jacket === 'varsity' ? ivory : p.look.coat
  }
  // Nearby people have rounded blocks. In the distance plain boxes are enough.
  const pool = (geometry, size, shadows) => {
    const m = new T.InstancedMesh(geometry, new T.MeshLambertMaterial(), size)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(size * 3), 3).setUsage(
      T.DynamicDrawUsage,
    )
    m.castShadow = shadows
    m.receiveShadow = shadows
    m.frustumCulled = false
    m.count = 0
    scene.add(m)
    return m
  }
  const parts = pool(new RoundedBoxGeometry(1, 1, 1, 1, 0.2), 4200, true),
    distant = pool(new T.BoxGeometry(1, 1, 1), people.length * 10, false)
  const temp = new T.Object3D(),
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
  // World placement of the current person, and the pitched frame (torso or head) being drawn.
  let mesh, X, Y, Z, scale, sin, cos, frameY, frameZ, frameS, frameC
  function frame(y, z, angle) {
    frameY = y
    frameZ = z
    frameS = Math.sin(angle)
    frameC = Math.cos(angle)
  }
  // s and c pitch the block itself within the frame.
  function block(x, v, w, width, height, depth, k, s = 0, c = 1) {
    const i = mesh.count++,
      m = mesh.instanceMatrix.array,
      o = i * 16
    const y = frameY + v * frameC - w * frameS,
      z = frameZ + v * frameS + w * frameC,
      S = s * frameC + c * frameS,
      C = c * frameC - s * frameS
    width *= scale
    height *= scale
    depth *= scale
    m[o] = cos * width
    m[o + 1] = 0
    m[o + 2] = -sin * width
    m[o + 4] = sin * S * height
    m[o + 5] = C * height
    m[o + 6] = cos * S * height
    m[o + 8] = sin * C * depth
    m[o + 9] = -S * depth
    m[o + 10] = cos * C * depth
    m[o + 12] = X + (cos * x + sin * z) * scale
    m[o + 13] = Y + y * scale
    m[o + 14] = Z + (cos * z - sin * x) * scale
    m[o + 15] = 1
    k.toArray(mesh.instanceColor.array, i * 3)
  }
  function limb(x, y0, z0, y1, z1, width, depth, k, extra) {
    const y = y0 - y1,
      z = z0 - z1,
      l = Math.hypot(y, z)
    block(x, (y0 + y1) / 2, (z0 + z1) / 2, width, l + extra, depth, k, z / l, y / l)
  }
  function draw(p, time, close) {
    const { look } = p,
      sitting = p.kind === 'sit',
      amount = Math.min(1, p.rate / 0.35),
      span = stride(p) * amount,
      duty = stance(p),
      run = duty < 0.5 ? 1 : 0,
      breath = Math.sin(time * 1.9 + p.phase * 6 + p.size * 40)
    // Hips ride highest over the standing leg and dip as the feet part.
    const reach = Math.sqrt(0.64 ** 2 - (span * 0.94) ** 2) + 0.085,
      swing = Math.sin(2 * Math.PI * p.phase) ** 2
    let hip = sitting ? 0.645 : reach + (0.725 - reach) * swing - 0.05 * run + 0.003 * breath
    if (run) hip += 0.05 * (1 - Math.cos(4 * Math.PI * (p.phase - 0.16))) * 0.5
    const lean = sitting ? -0.04 : 0.05 * amount + 0.13 * run
    frame(0, 0, 0)
    for (let side = -1; side <= 1; side += 2) {
      const x = side * 0.122,
        t = (p.phase + (side > 0 ? 0.5 : 0)) % 1
      let z, y, tilt
      if (sitting) {
        z = 0.35 + side * 0.02
        y = 0.1
        tilt = 0
      } else if (t < duty) {
        // Planted: the foot slides back under the body exactly as fast as the body advances.
        const u = t / duty
        z = span * (1 - 2 * u)
        const heel = Math.max(0, u - 0.72) / 0.28
        y = 0.095 + 0.055 * heel * amount
        tilt = (0.5 * heel - 0.28 * Math.max(0, 1 - u * 7)) * amount
      } else {
        const u = (t - duty) / (1 - duty),
          ease = u * u * (3 - 2 * u)
        z = span * (2 * ease - 1)
        y = 0.095 + (0.055 * (1 - u) + (0.1 + 0.13 * run) * Math.sin(Math.PI * u)) * amount
        tilt = (0.5 - 0.78 * u) * amount
      }
      // The knee always bends forward between hip and ankle.
      let dy = y - hip,
        d = Math.hypot(dy, z)
      if (d > 0.645) {
        z *= 0.645 / d
        dy *= 0.645 / d
        d = 0.645
      }
      if (!close) {
        limb(x, hip, 0, hip + dy, z, 0.19, 0.23, look.trousers, 0.1)
        continue
      }
      const along = (0.31 ** 2 - 0.338 ** 2 + d * d) / (2 * d),
        out = Math.sqrt(Math.max(0, 0.31 ** 2 - along * along)),
        kneeY = hip + (dy * along + z * out) / d,
        kneeZ = (z * along - dy * out) / d
      limb(x, hip, 0, kneeY, kneeZ, 0.206, 0.25, look.trousers, 0.12)
      limb(x, kneeY, kneeZ, hip + dy, z, 0.184, 0.215, look.cuffs, 0.08)
      const s = Math.sin(tilt),
        c = Math.cos(tilt)
      block(x, hip + dy - 0.02, z + 0.05, 0.2, 0.125, 0.32, look.shoes, -s, c)
    }
    frame(hip, 0, lean)
    const puffy = look.jacket === 'puffer'
    block(0, 0.27, 0, puffy ? 0.57 : 0.51, 0.58, puffy ? 0.43 : 0.36, look.coat)
    if (close) {
      if (puffy) for (let i = 0; i < 2; i++) block(0, 0.17 + i * 0.2, 0, 0.585, 0.045, 0.445, look.trim)
      else block(0, 0.03, 0, 0.495, 0.085, 0.35, look.trim)
      if (look.jacket === 'varsity') block(-0.11, 0.36, 0.18, 0.13, 0.13, 0.02, ivory)
      if (look.jacket === 'track') {
        block(0, 0.38, 0, 0.518, 0.06, 0.368, ivory)
        block(0, 0.32, 0, 0.517, 0.03, 0.367, gold)
      }
      if (look.jacket === 'hoodie') {
        block(0, 0.52, -0.16, 0.4, 0.17, 0.18, look.trim)
        block(0, 0.14, 0.175, 0.3, 0.15, 0.04, look.trim)
      }
      if (look.scarf) {
        block(0, 0.55, 0.01, 0.42, 0.12, 0.4, red)
        block(0.1, 0.38, 0.2, 0.11, 0.27, 0.05, gold)
      }
    }
    if (look.pack) {
      block(0, 0.31, puffy ? -0.3 : -0.27, 0.37, 0.46, 0.21, look.pack)
      if (close) {
        block(0, 0.23, puffy ? -0.415 : -0.385, 0.27, 0.2, 0.06, look.pack)
        for (let s = -1; s <= 1; s += 2)
          block(s * 0.17, 0.37, puffy ? 0.205 : 0.17, 0.055, 0.33, 0.035, look.pack)
      }
    }
    for (let side = -1; side <= 1; side += 2) {
      const t = 2 * Math.PI * (p.phase + (side > 0 ? 0.5 : 0))
      let upper = -Math.cos(t) * amount * (0.12 + stride(p) * (1.2 + run)) - lean,
        lower = upper + 0.16 + 0.12 * amount + 1.15 * run
      if (sitting) {
        upper = 0.35
        lower = 1.15
      }
      if (p.chat && amount < 0.2) {
        // One hand at a time talks along with the conversation.
        const talk = Math.max(0, Math.sin(time * 0.55 + p.size * 60)) * (side > 0 ? 1 : 0.35)
        upper += 0.35 * talk
        lower += talk * (1.25 + 0.35 * Math.sin(time * 5.2 + p.size * 30))
      }
      if (p.phone && side < 0) {
        upper = 0.42
        lower = 1.95
      }
      const x = side * (puffy ? 0.335 : 0.302),
        elbowY = 0.47 - 0.235 * Math.cos(upper),
        elbowZ = 0.235 * Math.sin(upper),
        wristY = elbowY - 0.22 * Math.cos(lower),
        wristZ = elbowZ + 0.22 * Math.sin(lower),
        w = puffy ? 0.19 : 0.158
      if (!close) {
        limb(x, 0.47, 0, wristY, wristZ, w, 0.2, look.sleeve, 0.1)
        continue
      }
      limb(x, 0.47, 0, elbowY, elbowZ, w, w + 0.05, look.sleeve, 0.12)
      limb(x, elbowY, elbowZ, wristY, wristZ, w - 0.015, w + 0.025, look.sleeve, 0.06)
      const s = Math.sin(lower),
        c = Math.cos(lower)
      block(x * 0.97, wristY - 0.06 * c, wristZ + 0.06 * s, 0.125, 0.13, 0.155, look.skin, -s, c)
      if (p.phone && side < 0)
        block(x * 0.85, wristY + 0.06, wristZ + 0.1, 0.1, 0.2, 0.022, dark, -0.5, 0.866)
    }
    const nod = p.phone ? 0.38 : -lean * 0.8 + (p.chat ? 0.05 * Math.sin(time * 1.3 + p.size * 90) : 0)
    frame(hip + 0.55 * Math.cos(lean), 0.55 * Math.sin(lean), lean + nod)
    block(0, 0.19, 0, 0.438, 0.427, 0.4, look.skin)
    const covered = look.hat
    block(0, 0.33, -0.025, 0.462, covered ? 0.16 : 0.22, 0.425, look.hair)
    block(
      0,
      look.long ? 0.13 : 0.23,
      -0.15,
      look.long ? 0.47 : 0.455,
      look.long ? 0.55 : 0.32,
      0.17,
      look.hair,
    )
    if (covered === 'toque') {
      block(0, 0.41, -0.008, 0.486, 0.29, 0.456, look.hatColor)
      if (close) {
        block(0, 0.315, -0.004, 0.507, 0.1, 0.478, look.band)
        block(0, 0.59, -0.01, 0.15, 0.14, 0.15, look.band)
      }
    } else if (covered) {
      block(0, 0.4, -0.02, 0.482, 0.17, 0.45, look.hatColor)
      if (close) block(0, 0.345, 0.27, 0.36, 0.045, 0.22, look.hatColor)
    } else if (close) {
      if (look.bun) block(0, 0.47, -0.15, 0.2, 0.19, 0.2, look.hair)
      block(0.06, 0.365, 0.17, 0.32, 0.12, 0.09, look.hair)
    }
    if (close) for (let s = -1; s <= 1; s += 2) block(s * 0.09, 0.19, 0.198, 0.04, 0.066, 0.016, dark)
  }
  let last
  const animate = (time, x, z, busy = 1) => {
    update(last === undefined ? 0 : Math.max(0, Math.min(0.1, time - last)), x, z, busy)
    last = time
    parts.count = distant.count = 0
    for (const p of people) {
      if (!p.on) continue
      const d = Math.hypot(p.x - x, p.z - z)
      if (d > RANGE) continue
      const close = d < 62 && parts.count < 4170
      mesh = close ? parts : distant
      X = p.x
      Y = ground(X, p.z)
      Z = p.z
      scale = p.size
      sin = Math.sin(p.heading)
      cos = Math.cos(p.heading)
      draw(p, time, close)
    }
    for (const m of [parts, distant])
      for (const a of [m.instanceMatrix, m.instanceColor]) {
        a.clearUpdateRanges()
        a.addUpdateRange(0, m.count * a.itemSize)
        a.needsUpdate = true
      }
    leaves.visible = !bare.value && (!main || !LOCAL_ROOM || !insideArena(x, z))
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
  animate.people = people
  animate.groups = groups
  return animate
}
