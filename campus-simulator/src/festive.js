// Lights, wreaths and a decorated tree on each campus from December to Epiphany.
import * as T from 'three'
import { branches, night, wind } from './foliage.js'
import { addBlock, box, ground, randGen } from './map.js'
import { bar, model, pool } from './props.js'
import { obstacles } from './westPlan.js'
import { frost, snow } from './winter.js'

export const isFestive = ({ month, day }) => month === 12 || (month === 1 && day <= 6)
// The spruces by Grant Hall and Duncan McArthur Hall. Their lawns stay free all year.
export const spruces = [
  [-19.5, -13, 7.6],
  [92, 231, 6.8],
]
// Wreaths: x, z, the way they face, height above the ground there and size.
// Swags: the same with the height of both ends and half their span.
const doors = [
  {
    wreaths: [
      [-13.05, 27.4, -Math.PI / 2, 3.4, 1.15],
      [-16.8, -62, -Math.PI / 2, 1.15, 0.7],
      [-9.8, -148, -Math.PI / 2, 3.7, 0.9],
      [-277.1, 81.95, 0.18, 3.3, 0.8],
      [25.5, 54.2, 0, 4.2, 1],
      [129.4, 54.95, 0, 3.8, 0.9],
      [213.4, 18.3, 0, 4, 0.8],
    ],
    swags: [
      [-13.05, 27.4, -Math.PI / 2, 7.3, 2.9],
      [-16.8, -62, -Math.PI / 2, 3.5, 2.6],
      [-9.8, -148, -Math.PI / 2, 6.5, 2],
      [25.5, 54.2, 0, 8.4, 3.2],
      [129.4, 54.95, 0, 6.6, 2.2],
      [213.4, 18.3, 0, 6, 1.6],
    ],
  },
  {
    wreaths: [
      [-57.75, 190, -Math.PI / 2, 1.8, 0.65],
      [-105.7, 82.45, 2.15, 1.8, 0.65],
      [77.2, 205.25, 0, 2, 0.75],
      [80.6, 205.25, 0, 2, 0.75],
      [65.85, 2.47, 1.13, 1.8, 0.65],
    ],
    swags: [
      [76.4, 205.3, 0, 3.7, 2.5],
      [81.4, 205.3, 0, 3.7, 2.5],
    ],
  },
]
const green = 0x24502f,
  red = 0xc8102e,
  gold = 0xffb81c
const wreath = () =>
  model([
    [new T.TorusGeometry(0.42, 0.13, 5, 12), green, [0, 0, 0.1]],
    ...Array.from({ length: 11 }, (_, i) => {
      const a = i * 0.5712 + 0.3
      return bar(0.42 * Math.cos(a), 0.42 * Math.sin(a), 0.14, 0.26, 0.17, 0.2, i % 2 ? 0x2f6238 : green, [
        0.3,
        0.4,
        a + 1,
      ])
    }),
    ...[-1, 1].flatMap((s) => [
      bar(s * 0.13, -0.38, 0.27, 0.24, 0.17, 0.08, red, [0, 0, s * 0.35]),
      bar(s * 0.09, -0.6, 0.25, 0.1, 0.36, 0.04, red, [0, 0, s * 0.25]),
    ]),
    bar(0, -0.38, 0.3, 0.09, 0.1, 0.08, gold),
  ])

export function festive(scene, west, trees, places) {
  const id = Number(west),
    r = randGen(1225),
    bulbs = [],
    tints = [],
    colour = new T.Color()
  const warm = 0xffc46a
  const bulb = (x, y, z, size = 0.06, hex = warm) => {
    bulbs.push(x, y, z, size)
    tints.push(...colour.set(hex).toArray(), r())
  }
  // The lights lie along the bare limbs that foliage.js gives every tree in winter.
  const limbs = branches().attributes.position,
    spot = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    lit = []
  for (const place of places) {
    if (place.id === undefined) continue
    // Start with the trees in view on arrival.
    const l = Math.hypot(place.tx - place.x, place.tz - place.z),
      x = place.x + ((place.tx - place.x) * 14) / l,
      z = place.z + ((place.tz - place.z) * 14) / l
    const near = trees
      .filter(([a, b, h, k]) => {
        colour.set(k)
        const d = Math.hypot(a - x, b - z)
        // Evergreens would hide them.
        return d < 34 && h > 5.5 && colour.g <= 2.6 * colour.r && !lit.some(([u, v]) => u === a && v === b)
      })
      .sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z))
    lit.push(...near.slice(0, 5))
  }
  for (const [x, z, h] of lit) {
    const y = ground(x, z)
    for (let i = 0; i < 190; i++) {
      spot.fromBufferAttribute(limbs, Math.floor(r() * limbs.count)).multiplyScalar(h)
      spot.applyAxisAngle(up, x * 7 + z)
      bulb(x + spot.x, y + spot.y, z + spot.z)
    }
    for (let i = 0; i < 46; i++) {
      const t = i / 46,
        a = t * 44,
        wide = h * 0.036 * (1 - 0.55 * t) + 0.05
      bulb(x + wide * Math.cos(a), y + 0.3 + t * h * 0.42, z + wide * Math.sin(a), 0.05)
    }
  }
  const wreaths = doors[id].wreaths.map(([x, z, turn, up, size]) => ({
    x,
    y: ground(x, z) + up,
    z,
    turn,
    size,
  }))
  if (!west)
    // The lamp posts of University Avenue, spaced as in architecture().
    for (let z = -190; z < 175; z += 24)
      for (const x of [-31.99, -41.9])
        for (const turn of [0, Math.PI])
          wreaths.push({ x, y: ground(x, z) + 2.35, z: z + (turn ? -0.02 : 0.02), turn, size: 0.72 })
  for (const { x, y, z, turn, size } of wreaths)
    for (let i = 0; i < 9; i++) {
      const a = i * 0.698 + 0.2,
        u = 0.43 * size * Math.cos(a)
      bulb(
        x + u * Math.cos(turn) + 0.27 * size * Math.sin(turn),
        y + 0.43 * size * Math.sin(a),
        z - u * Math.sin(turn) + 0.27 * size * Math.cos(turn),
        0.045,
      )
    }
  const parts = []
  for (const [x, z, turn, high, half] of doors[id].swags) {
    const y = ground(x, z) + high,
      n = Math.round(half * 9)
    for (let i = 0; i <= n; i++) {
      // Three loops of greenery with a light at every step.
      const t = i / n,
        u = (t * 2 - 1) * half,
        sag = 0.42 * Math.abs(Math.sin(t * 3 * Math.PI)),
        X = x + u * Math.cos(turn),
        Z = z - u * Math.sin(turn)
      parts.push(
        bar(X, y - sag, Z, 0.3, 0.17, 0.17, i % 2 ? green : 0x2f6238, [
          0,
          turn,
          0.9 * Math.cos(t * 3 * Math.PI) * -Math.sign(Math.sin(t * 3 * Math.PI)),
        ]),
      )
      bulb(X + 0.13 * Math.sin(turn), y - sag - 0.05, Z + 0.13 * Math.cos(turn), 0.055)
      if (i % (n / 3) < 1)
        parts.push(
          bar(X + 0.08 * Math.sin(turn), y, Z + 0.08 * Math.cos(turn), 0.3, 0.26, 0.1, red, [0, turn, 0.785]),
        )
    }
  }
  // A spruce in six ragged tiers with baubles in the colours of the university.
  const [x, z, h] = spruces[id],
    y = ground(x, z)
  parts.push([new T.CylinderGeometry(0.2, 0.26, 1.4, 7), 0x5a3d2b, [x, y + 0.6, z]])
  const tiers = 6
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers,
      wide = h * 0.33 * (1 - t) + 0.25,
      tall = h * 0.3 * (1 - 0.35 * t),
      low = y + 0.9 + (h - 1.9) * t * 0.94,
      cone = new T.ConeGeometry(wide, tall, 14, 1, true),
      p = cone.attributes.position
    // Every other corner of the hem hangs lower and further out.
    for (let j = 0; j < p.count; j++)
      if (p.getY(j) < 0) {
        const k = Math.round((Math.atan2(p.getX(j), p.getZ(j)) / 6.2832) * 14 + 28) % 2 ? 1.08 : 0.86
        p.setXYZ(j, p.getX(j) * k, p.getY(j) - (k - 0.86) * 1.1, p.getZ(j) * k)
      }
    const turn = i * 1.3
    parts.push([cone, [0x1f4a2c, 0x27573a, 0x2d6340][i % 3], [x, low + tall / 2, z], [0, turn, 0]])
    const n = Math.round(wide * 5) + 2
    for (let j = 0; j < n; j++) {
      const a = (j / n) * 6.2832 + i,
        down = 0.12 + 0.5 * r(),
        out = wide * (1 - down) + 0.07
      parts.push([
        new T.IcosahedronGeometry(0.13 + 0.05 * r(), 1),
        [red, gold, 0x2b5fb0, 0xf3ead2][Math.floor(r() * 4)],
        [x + out * Math.sin(a), low + tall * down - 0.12, z + out * Math.cos(a)],
      ])
    }
    // The lights wind around the tiers.
    for (let j = 0; j < wide * 26; j++) {
      const a = r() * 6.2832,
        down = r() * 0.8,
        out = wide * (1 - down) * 0.98 + 0.06
      bulb(x + out * Math.sin(a), low + tall * down, z + out * Math.cos(a), 0.075, r() < 0.8 ? warm : pick(r))
    }
  }
  const star = new T.Shape(
    Array.from({ length: 10 }, (_, i) => {
      const s = i % 2 ? 0.2 : 0.48,
        a = (i * Math.PI) / 5
      return new T.Vector2(s * Math.sin(a), s * Math.cos(a))
    }),
  )
  const top = y + h + 0.12
  parts.push([
    new T.ExtrudeGeometry(star, { depth: 0.12, bevelEnabled: false }),
    gold,
    [x, top, z],
    [0, west ? 0 : 0.4, 0],
  ])
  for (let i = 0; i < 5; i++)
    bulb(x + 0.3 * Math.sin(i * 1.2566), top + 0.3 * Math.cos(i * 1.2566), z, 0.16, 0xffd98a)
  // Parcels under the lowest tier.
  for (const [a, w, tall, k, band] of [
    [0.4, 0.62, 0.44, red, gold],
    [1.6, 0.5, 0.6, 0x15305a, gold],
    [2.9, 0.7, 0.36, gold, red],
    [4.1, 0.5, 0.5, 0xf3ead2, red],
    [5.3, 0.56, 0.42, 0x2f6fae, 0xf3ead2],
  ]) {
    const X = x + 1.75 * Math.sin(a),
      Z = z + 1.75 * Math.cos(a),
      Y = ground(X, Z) + tall / 2
    parts.push(
      bar(X, Y, Z, w, tall, w, k, [0, a, 0]),
      bar(X, Y, Z, w + 0.02, tall + 0.02, 0.1, band, [0, a, 0]),
      bar(X, Y, Z, 0.1, tall + 0.02, w + 0.02, band, [0, a, 0]),
    )
  }
  if (west) obstacles.push([x, z, 3.4, 3.4])
  else addBlock(box(x, z, 3.4, 3.4))
  const m = new T.Mesh(
    model(parts),
    new T.MeshLambertMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      onBeforeCompile(shader) {
        frost(shader)
        // Only a dusting, so that the greens and the baubles still show.
        shader.uniforms.snow = {
          get value() {
            return snow.value * 0.3
          },
        }
      },
    }),
  )
  m.castShadow = m.receiveShadow = true
  scene.add(m)
  pool(scene, west, wreath(), wreaths, 95)
  scene.add(glow(bulbs, tints), pond(x, y, z))
}
const pick = (r) => [0xff3b2f, 0x4aa3ff, 0xffb020][Math.floor(r() * 3)]

// All the bulbs of a campus in one draw. They never shrink below a pixel or two but fade with the fog.
function glow(bulbs, tints) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array((bulbs.length / 4) * 3), 3))
  geo.setAttribute('bulb', new T.Float32BufferAttribute(bulbs, 4))
  geo.setAttribute('tint', new T.Float32BufferAttribute(tints, 4))
  const uniforms = { night, wind, pixels: { value: 800 } }
  const m = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float night,wind,pixels; attribute vec4 bulb,tint; varying vec3 vTint;
      void main(){
        vec4 v=modelViewMatrix*vec4(bulb.xyz,1.);
        float far=length(v.xyz),size=bulb.w*3.2*projectionMatrix[1][1]*pixels*.5/max(.1,-v.z);
        gl_PointSize=clamp(size,2.2,64.);
        // A bulb smaller than its sprite gives less light.
        float share=min(1.,size/2.2);
        float haze=far*.0059;
        float twinkle=.8+.2*sin(wind*(1.3+2.*tint.w)+tint.w*60.);
        vTint=tint.rgb*mix(.75,2.1,night)*twinkle*mix(.35,1.,share)*exp(-haze*haze);
        gl_Position=far>240.?vec4(2.,2.,2.,1.):projectionMatrix*v;
      }`,
      fragmentShader: `varying vec3 vTint;
      void main(){
        float l=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(vTint*(smoothstep(.5,.2,l)+.16*smoothstep(1.,.2,l)),1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  m.frustumCulled = false
  m.onBeforeRender = (renderer) => (uniforms.pixels.value = renderer.domElement.height)
  return m
}
// The light of the tree on the ground around it, by night.
function pond(x, y, z) {
  const m = new T.Mesh(
    new T.CircleGeometry(8, 32).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { night },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -30,
      vertexShader:
        'varying vec2 p; void main(){ p=position.xz/8.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float night; varying vec2 p;
      void main(){
        float l=1.-min(1.,length(p));
        gl_FragColor=vec4(vec3(1.,.62,.26)*.4*night*l*l,1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  m.position.set(x, y + 0.06, z)
  return m
}
