// Birds on the ground and in the sky, squirrels by the trees, and steam from the manholes.
import * as T from 'three'
import { night } from './foliage.js'
import { blocked, free, ground, onWest, randGen } from './map.js'
import { manholes, STREET, surveys, WALK, YARD } from './paving.js'
import { bar, cube, model } from './props.js'
import { bare, frost, snow } from './winter.js'

const { sin, cos, min, max, hypot, atan2, PI, random } = Math
const ball = new T.SphereGeometry(1, 8, 6),
  cone = new T.ConeGeometry(1, 1, 5)
const white = 0xffffff,
  ink = 0x2c313c,
  beak = 0xe89a3c
// Faces +z. Wings lie along x and are folded or beaten in the vertex shader.
const bird = () =>
  model([
    [ball, white, [0, 0.2, -0.02], [-0.25, 0, 0], [0.105, 0.105, 0.2]],
    [ball, white, [0, 0.29, 0.1], [0.5, 0, 0], [0.062, 0.12, 0.062]],
    [ball, white, [0, 0.38, 0.14], [0, 0, 0], [0.072, 0.068, 0.078]],
    [cone, beak, [0, 0.37, 0.235], [PI / 2, 0, 0], [0.024, 0.075, 0.024]],
    ...[-1, 1].flatMap((s) => [
      bar(s * 0.062, 0.39, 0.165, 0.016, 0.024, 0.024, 0x11131a),
      bar(s * 0.045, 0.06, 0.01, 0.016, 0.13, 0.016, beak),
      bar(s * 0.045, 0.008, 0.035, 0.04, 0.014, 0.07, beak),
      [cube, white, [s * 0.24, 0.26, 0.02], [0, 0, 0], [0.3, 0.022, 0.19], 1],
      [cube, ink, [s * 0.47, 0.26, -0.02], [0, 0, 0], [0.17, 0.018, 0.13], 1],
      // The folded wing on the flank.
      bar(s * 0.098, 0.22, -0.07, 0.03, 0.1, 0.24, 0xb8b8b8, [-0.3, 0, 0]),
    ]),
    bar(0, 0.17, -0.25, 0.1, 0.022, 0.15, ink, [0.2, 0, 0]),
  ])
const squirrel = () =>
  model([
    [ball, white, [0, 0.13, -0.02], [0.15, 0, 0], [0.085, 0.09, 0.16]],
    [ball, white, [0, 0.22, 0.14], [0, 0, 0], [0.068, 0.065, 0.085]],
    [ball, 0xe8ddcb, [0, 0.115, 0.06], [0, 0, 0], [0.06, 0.07, 0.09]],
    [ball, 0x1a1512, [0, 0.215, 0.222], [0, 0, 0], [0.015, 0.013, 0.013]],
    [ball, white, [0, 0.22, -0.23], [-0.25, 0, 0], [0.06, 0.17, 0.07]],
    [ball, white, [0, 0.38, -0.29], [0.5, 0, 0], [0.066, 0.1, 0.09]],
    ...[-1, 1].flatMap((s) => [
      [cone, white, [s * 0.04, 0.295, 0.12], [0, 0, 0], [0.022, 0.05, 0.018]],
      bar(s * 0.058, 0.235, 0.18, 0.014, 0.024, 0.022, 0x11131a),
      bar(s * 0.055, 0.045, 0.09, 0.035, 0.09, 0.045, white),
      bar(s * 0.065, 0.045, -0.08, 0.045, 0.09, 0.09, white),
    ]),
  ])
// A handful of animals, placed anew each frame.
function herd(scene, geometry, count) {
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => {
    frost(shader)
    shader.vertexShader =
      'attribute float flap; attribute vec2 pose;\n' +
      shader.vertexShader
        .replace(
          '#include <color_vertex>',
          `#include <color_vertex>
if(color.b<.4||abs(color.r-color.b)>.01) vColor.rgb=color.rgb;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
if(flap>0.){
  float side=sign(position.x),far=max(abs(position.x)-.08,0.);
  transformed.x=side*(.05+far*pose.x*cos(pose.y*(.6+far)));
  transformed.y+=far*pose.x*sin(pose.y*(.6+far));
}`,
        )
    // Animals move too much for snow to settle.
    shader.uniforms.snow = { value: 0 }
  }
  material.customProgramCacheKey = () => 'critter'
  const m = new T.InstancedMesh(geometry, material, count),
    pose = new T.InstancedBufferAttribute(new Float32Array(count * 2), 2),
    o = new T.Object3D(),
    tint = new T.Color()
  geometry.setAttribute('pose', pose)
  o.rotation.order = 'YXZ'
  m.castShadow = true
  m.frustumCulled = false
  m.setColorAt(0, tint)
  scene.add(m)
  return {
    begin: () => (m.count = 0),
    draw(x, y, z, turn, pitch, size, color, spread = 0, beat = 0, roll = 0) {
      if (size <= 0.01) return
      o.position.set(x, y, z)
      o.rotation.set(pitch, turn, roll)
      o.scale.setScalar(size)
      o.updateMatrix()
      m.setMatrixAt(m.count, o.matrix)
      m.setColorAt(m.count, tint.set(color))
      pose.setXY(m.count++, spread, beat)
    },
    end() {
      m.visible = m.count > 0
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = pose.needsUpdate = true
    },
  }
}

const pigeons = [0x8791a4, 0x6d7688, 0x9aa2b2, 0x7c8496, 0xc9c4bb, 0x8a6a55],
  gulls = [0xf0efe9, 0xe4e6e6, 0xf0efe9],
  coats = [0x7d7468, 0x6e655b, 0x3a332e, 0x8a6a4c]
const pick = (list) => list[Math.floor(random() * list.length)]
const homes = [[], []],
  woods = [[], []]
// Open spots for birds near the arrival points, and trees for the squirrels.
// trees: [x, z, height]. taken: the props, [x, z, radius].
export function settle(west, places, trees, taken) {
  const id = Number(west),
    field = surveys[id],
    rnd = randGen(77)
  for (const { x, z } of places) {
    let best, score
    for (let i = 0; i < 60; i++) {
      const a = rnd() * 2 * PI,
        r = 8 + rnd() * 13,
        X = x + r * cos(a),
        Z = z + r * sin(a),
        y = ground(X, Z)
      if (
        [0, 1, 2, 3, 4, 5, 6, 7].some((k) => {
          const u = X + 2 * cos((k * PI) / 4),
            v = Z + 2 * sin((k * PI) / 4)
          return !free(u, v) || Math.abs(ground(u, v) - y) > 0.12 || field.at(u, v, STREET) > -0.8
        }) ||
        taken.some(([u, v, s]) => hypot(u - X, v - Z) < s + 2) ||
        homes[id].some(([u, v]) => hypot(u - X, v - Z) < 30)
      )
        continue
      // Best on a wide square, next best on the lawn beside a walk.
      const paved = max(field.at(X, Z, WALK), field.at(X, Z, YARD) - 1)
      const s = paved > 1.5 ? 2 + paved : paved < 0 ? 1 + paved : 0
      if (best && s <= score) continue
      best = [X, Z]
      score = s
    }
    if (best) homes[id].push(best)
  }
  // Every third tree, out of the street.
  woods[id].push(...trees.filter(([x, z], i) => i % 3 === 0 && field.at(x, z, STREET) < -1))
}

const REACH = 80
export function critters(scene) {
  const birds = herd(scene, bird(), 64),
    squirrels = herd(scene, squirrel(), 6)
  let flocks = [],
    dens = [],
    lastX = Infinity,
    lastZ = Infinity,
    side
  function choose(x, z, fair) {
    const id = Number(onWest)
    if (side !== id) {
      flocks = []
      dens = []
      side = id
      for (const f of crossings) f.wait = f.wait < 0 ? random() * 6 : f.wait
    }
    const close = (list, count, range) =>
      list
        .map((at) => [hypot(at[0] - x, at[1] - z), at])
        .filter(([d]) => d < range)
        .sort((a, b) => a[0] - b[0])
        .slice(0, count)
        .map(([, at]) => at)
    const spots = close(homes[id], 3, REACH)
    flocks = flocks.filter((f) => spots.includes(f.home) || f.state === 'off')
    for (const home of spots) {
      if (flocks.some((f) => f.home === home)) continue
      // Gulls keep to the stadium side and the lake.
      const sea = onWest ? random() < 0.6 : home[1] > 180 && random() < 0.7
      flocks.push({
        home,
        // Nobody is about at night or in the rain.
        state: fair ? 'down' : 'off',
        since: 9,
        way: 0,
        birds: Array.from({ length: 4 + Math.floor(random() * 4) }, () => {
          const a = random() * 6.3,
            r = 1.7 * Math.sqrt(random()),
            x = home[0] + r * cos(a),
            z = home[1] + r * sin(a)
          return {
            x,
            z,
            u: x,
            v: z,
            turn: random() * 6,
            hop: 0,
            wait: random() * 3,
            delay: random() * 0.5,
            veer: random() - 0.5,
            seed: random() * 9,
            size: (sea ? 1.2 : 0.98) + random() * 0.15,
            color: pick(sea ? gulls : pigeons),
          }
        }),
      })
    }
    const trees = close(woods[id], 5, 48)
    dens = dens.filter((d) => trees.includes(d.tree))
    for (const tree of trees)
      if (!dens.some((d) => d.tree === tree))
        dens.push({
          tree,
          x: tree[0] + 0.8,
          z: tree[1],
          u: tree[0] + 0.8,
          v: tree[1],
          up: fair ? 0 : 9,
          turn: 0,
          wait: random() * 3,
          around: random() * 6,
          state: fair ? 'out' : 'up',
          color: pick(coats),
          size: 1 + random() * 0.2,
        })
  }

  // Flocks that cross the whole sky.
  const crossings = [0, 1].map((i) => ({ wait: 1 + i * 9, members: [] }))
  function launch(f, x, z) {
    const a = random() * 2 * PI,
      off = (random() - 0.5) * 130,
      kind = bare.value ? pick(['gulls', 'crows']) : pick(['geese', 'geese', 'gulls'])
    f.dx = sin(a)
    f.dz = cos(a)
    f.x = x - f.dx * 210 + f.dz * off
    f.z = z - f.dz * 210 - f.dx * off
    f.y = ground(x, z) + 27 + random() * 18
    f.speed = kind === 'geese' ? 13 : 9
    f.gone = 0
    f.turn = a
    f.members = Array.from({ length: kind === 'geese' ? 9 : 6 + Math.floor(random() * 4) }, (_, i) => {
      const arm = i % 2 ? 1 : -1,
        n = Math.ceil(i / 2)
      return {
        // Geese keep a V, the others a loose crowd.
        u: kind === 'geese' ? arm * n * 2.2 : (random() - 0.5) * 15,
        v: kind === 'geese' ? -n * 2 : (random() - 0.5) * 15,
        y: kind === 'geese' ? 0 : (random() - 0.5) * 5,
        seed: random() * 9,
        rate: kind === 'geese' ? 7 : 6 + random() * 2,
        size: kind === 'geese' ? 3.8 : 2.7,
        color: kind === 'geese' ? 0x6f5f50 : kind === 'crows' ? 0x272a33 : 0xe9eaea,
      }
    })
  }

  return (dt, time, x, z, rain, speed) => {
    const fair = rain < 0.35 && night.value === 0
    if (hypot(x - lastX, z - lastZ) > 5 || side !== Number(onWest)) {
      choose(x, z, fair)
      lastX = x
      lastZ = z
    }
    birds.begin()
    for (const f of flocks) {
      const d = hypot(f.home[0] - x, f.home[1] - z)
      f.since += dt
      if (f.state === 'down') {
        const near = f.birds.some((b) => hypot(b.x - x, b.z - z) < 3.2 + min(6, speed * 0.42))
        if (near || !fair) {
          f.state = 'off'
          f.since = 0
          // Leave away from the player, past as few walls as possible.
          const away = atan2(f.home[0] - x, f.home[1] - z)
          f.way = [0, 0.5, -0.5, 1, -1, 1.6, -1.6]
            .map((a) => {
              let walls = Math.abs(a) * 0.4
              for (const r of [7, 13, 20, 28])
                walls += blocked(f.home[0] + r * sin(away + a), f.home[1] + r * cos(away + a), 1)
              return [walls, away + a]
            })
            .sort((a, b) => a[0] - b[0])[0][1]
        }
      } else if (f.state === 'off' && f.since > 22 && fair && d > 13 && d < REACH) {
        f.state = 'back'
        f.since = 0
        for (const b of f.birds) {
          b.x = b.u = f.home[0] + (random() - 0.5) * 2.6
          b.z = b.v = f.home[1] + (random() - 0.5) * 2.6
        }
      } else if (f.state === 'back' && f.since > 6.2) f.state = 'down'
      for (const b of f.birds) {
        if (f.state === 'down') {
          // Potter about: a few hops, then a peck or two.
          b.wait -= dt
          const l = hypot(b.u - b.x, b.v - b.z)
          let lift = 0,
            nod = 0
          if (l > 0.06) {
            const step = min(l, 0.85 * dt)
            b.x += ((b.u - b.x) / l) * step
            b.z += ((b.v - b.z) / l) * step
            const turn = atan2(b.u - b.x, b.v - b.z) - b.turn
            b.turn += atan2(sin(turn), cos(turn)) * min(1, dt * 9)
            b.hop += dt * 9
            lift = 0.07 * Math.abs(sin(b.hop))
            b.wait = max(b.wait, 0.8)
          } else {
            nod = 0.75 * max(0, sin(time * 5 + b.seed)) * (sin(time * 0.9 + b.seed * 3) > 0 ? 1 : 0)
            if (b.wait < 0) {
              b.wait = 1 + random() * 4
              const a = random() * 6.3,
                r = 1.9 * Math.sqrt(random())
              b.u = f.home[0] + r * cos(a)
              b.v = f.home[1] + r * sin(a)
            }
          }
          birds.draw(b.x, ground(b.x, b.z) + lift, b.z, b.turn, nod, b.size, b.color)
          continue
        }
        // Landing is the same path as taking off, run backwards.
        const t = max(0, (f.state === 'off' ? f.since : 6.2 - f.since) - b.delay)
        if (t > 5.4) continue
        const way = f.way + b.veer * 0.7,
          out = 2.4 * t + 1.5 * t * t,
          up = 1.7 * t + 1.1 * t * t,
          open = min(1, t * 6)
        birds.draw(
          b.x + sin(way) * out,
          ground(b.x, b.z) + up,
          b.z + cos(way) * out,
          t ? (f.state === 'off' ? way : way + PI) : b.turn,
          (f.state === 'off' ? -0.35 : 0.1) * open,
          b.size * (1 - T.MathUtils.smoothstep(t, 4, 5.4)),
          b.color,
          open,
          0.15 + 0.95 * sin(time * 21 + b.seed),
        )
      }
    }
    for (const f of crossings) {
      if (f.wait >= 0) {
        f.wait -= dt
        if (f.wait < 0) {
          if (fair) launch(f, x, z)
          else f.wait = 5
        }
        continue
      }
      f.gone += f.speed * dt
      // Turn to the weather or the night: fade out quickly.
      f.ease = fair ? 1 : max(0, (f.ease ?? 1) - dt)
      const fade = min(1, f.gone / 25, (430 - f.gone) / 25) * f.ease
      if (fade <= 0 && f.gone > 1) {
        f.wait = 6 + random() * 16
        f.ease = 1
        continue
      }
      for (const b of f.members) {
        const u = b.u + 0.5 * sin(time * 0.7 + b.seed),
          v = b.v + 0.6 * sin(time * 0.5 + b.seed * 2)
        // Flap for a while, then glide.
        const glide = T.MathUtils.smoothstep(sin(time * 0.6 + b.seed), 0.3, 0.7)
        birds.draw(
          f.x + f.dx * (f.gone + v) + f.dz * u,
          f.y + b.y + 0.5 * sin(time * 0.8 + b.seed),
          f.z + f.dz * (f.gone + v) - f.dx * u,
          f.turn,
          0,
          b.size * fade,
          b.color,
          1,
          0.12 + 0.75 * sin(time * b.rate + b.seed) * (1 - glide),
        )
      }
    }
    birds.end()

    squirrels.begin()
    for (const s of dens) {
      const [tx, tz, h] = s.tree,
        d = hypot(s.x - x, s.z - z),
        trunk = h * 0.05 + 0.1
      if (s.state === 'out' && (d < 3.6 + min(4, speed * 0.3) || !fair)) s.state = 'flee'
      let nod = 0,
        lift = 0,
        pitch = 0
      if (s.state === 'up' || s.state === 'down') {
        s.up += (s.state === 'up' ? 3.1 : -1.7) * dt
        s.wait -= dt
        if (s.state === 'up') {
          s.up = min(s.up, h * 0.46)
          if (s.wait < 0 && fair && hypot(tx - x, tz - z) > 9) s.state = 'down'
        } else if (s.up <= 0) {
          s.up = 0
          s.state = 'out'
        }
        // Spiral up the bark, belly to the trunk.
        const a = s.around + s.up * 0.5,
          thin = trunk * (1 - 0.6 * min(1, s.up / h))
        s.x = tx + sin(a) * (thin + 0.06)
        s.z = tz + cos(a) * (thin + 0.06)
        s.turn = a + PI
        pitch = s.state === 'up' ? -PI / 2 : PI / 2
        if (s.state === 'down') s.turn = a
        squirrels.draw(
          s.x,
          ground(tx, tz) + s.up + 0.25,
          s.z,
          s.turn,
          pitch,
          s.size * T.MathUtils.smoothstep(h * 0.46 - s.up, 0, 0.5),
          s.color,
        )
        continue
      }
      if (s.state === 'flee') {
        const a = atan2(s.x - tx, s.z - tz)
        s.u = tx + sin(a) * (trunk + 0.1)
        s.v = tz + cos(a) * (trunk + 0.1)
      }
      const l = hypot(s.u - s.x, s.v - s.z)
      if (l > 0.08) {
        const step = min(l, (s.state === 'flee' ? 5.2 : 2.3) * dt)
        s.x += ((s.u - s.x) / l) * step
        s.z += ((s.v - s.z) / l) * step
        const turn = atan2(s.u - s.x, s.v - s.z) - s.turn
        s.turn += atan2(sin(turn), cos(turn)) * min(1, dt * 12)
        s.hop = (s.hop ?? 0) + dt * (s.state === 'flee' ? 19 : 12)
        lift = 0.1 * Math.abs(sin(s.hop))
        pitch = -0.3 * cos(s.hop * 2)
      } else if (s.state === 'flee') {
        s.state = 'up'
        s.around = atan2(s.x - tx, s.z - tz)
        s.wait = 9 + random() * 8
      } else {
        // Sit up and nibble.
        pitch = -0.55
        nod = 0.06 * sin(time * 17)
        s.wait -= dt
        if (s.wait < 0) {
          s.wait = 2 + random() * 5
          const a = random() * 6.3,
            r = trunk + 0.5 + random() * 2.8,
            u = tx + r * sin(a),
            v = tz + r * cos(a)
          // Stay on this side of the trunk and off the street.
          if (
            free(u, v) &&
            surveys[side].at(u, v, STREET) < -0.6 &&
            !blocked((u + s.x) / 2, (v + s.z) / 2, 0.1)
          ) {
            s.u = u
            s.v = v
          }
        }
      }
      squirrels.draw(s.x, ground(s.x, s.z) + lift, s.z, s.turn, pitch + nod, s.size, s.color)
    }
    squirrels.end()
  }
}

const PUFFS = 14
// Wisps over the three nearest manholes whenever it is cold. Off on Low quality.
export function steam(scene, tint) {
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const place = new T.InstancedBufferAttribute(new Float32Array(PUFFS * 3 * 4), 4)
  geo.setAttribute('place', place)
  const uniforms = { time: { value: 0 }, cold: { value: 0 }, tint: { value: new T.Color() } }
  const m = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float time,cold; attribute vec4 place; varying vec2 p; varying float a,s;
      void main(){
        p=position.xy; s=place.w;
        float t=fract(time*.17+s*7.31);
        vec3 c=place.xyz+vec3(.1+.9*t*t+.16*sin(time*.9+s*40.)*t,.1+2.5*t,.45*t*t+.16*cos(time*.7+s*30.)*t);
        vec4 v=viewMatrix*vec4(c,1.);
        float turn=s*50.+time*.2;
        v.xy+=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p*(.28+.95*t);
        // Thin out close to the camera and in the distance.
        a=cold*.6*smoothstep(0.,.12,t)*pow(1.-t,1.4)*smoothstep(1.2,4.,-v.z)*(1.-smoothstep(60.,85.,-v.z));
        gl_Position=projectionMatrix*v;
      }`,
      fragmentShader: `uniform vec3 tint; varying vec2 p; varying float a,s;
      void main(){
        float l=length(p)+.13*sin(p.x*5.+s*60.)*sin(p.y*6.+s*20.);
        gl_FragColor=vec4(tint,a*smoothstep(1.,.1,l));
        #include <colorspace_fragment>
      }`,
    }),
  )
  m.frustumCulled = false
  m.renderOrder = 4
  m.visible = false
  scene.add(m)
  let side, lastX, lastZ
  return (time, x, z, fine) => {
    uniforms.cold.value = max(bare.value, snow.value)
    m.visible = fine && uniforms.cold.value > 0.02 && geo.instanceCount > 0
    uniforms.time.value = time
    uniforms.tint.value.copy(tint).lerp(pale, 0.55 * min(1, tint.g * 1.6))
    if (side === onWest && hypot(x - lastX, z - lastZ) < 6) return
    side = onWest
    lastX = x
    lastZ = z
    let n = 0
    for (const [u, v] of manholes[Number(onWest)]
      .filter(([u, v]) => hypot(u - x, v - z) < 90)
      .sort((a, b) => hypot(a[0] - x, a[1] - z) - hypot(b[0] - x, b[1] - z))
      .slice(0, 3))
      for (let i = 0; i < PUFFS; i++) place.setXYZW(n++, u, ground(u, v), v, i / PUFFS + 0.013 * (n % 5))
    geo.instanceCount = n
    place.needsUpdate = true
  }
}
const pale = new T.Color(0xffffff)
