import * as T from 'three'
import { onTrack } from './fields.js'
import { lamplight, night } from './foliage.js'
import { ground, onWest, randGen } from './map.js'
import { paint } from './mesh.js'
import { surveys, STREET, WALK, YARD } from './paving.js'
import { insideArena } from './snowRules.js'
import { bare, snow } from './winter.js'

const CELL = 45,
  SIGHT = 58
const drifts = []
// Autumn leaves: thick under each tree, swept into gutters and along the edges of the walks.
// trees: [x, z, height, colour].
export function litter(scene, trees, field, height, main) {
  const r = randGen(5150),
    cells = new Map(),
    colour = new T.Color()
  for (const [tx, tz, h, k] of trees) {
    if (Math.max(Math.abs(tx), Math.abs(tz)) > field.size / 2 - 12) continue
    for (let i = Math.round(h * 24); i > 0; i--) {
      const a = r() * 6.283,
        d = h * (0.08 + 0.62 * Math.pow(r(), 0.7))
      let x = tx + Math.cos(a) * d,
        z = tz + Math.sin(a) * d,
        y = 0.03 + r() * 0.09
      for (const kind of [STREET, WALK]) {
        const inside = field.at(x, z, kind)
        if (inside <= 0) continue
        y = 0.015
        if (inside < 0.25) break
        // Feet, tyres and wind clear the middle and leave the rest along the side.
        if (r() < (kind === STREET ? 0.12 : 0.3)) break
        const gx = field.at(x + 0.6, z, kind) - field.at(x - 0.6, z, kind),
          gz = field.at(x, z + 0.6, kind) - field.at(x, z - 0.6, kind),
          l = Math.hypot(gx, gz)
        if (inside > 2.6 || l < 0.3) y = -1
        const move = inside - 0.04 - 0.4 * r() * r()
        x -= (gx / l) * move
        z -= (gz / l) * move
        break
      }
      if (y < 0) continue
      const key = Math.floor(x / CELL) * 1000 + Math.floor(z / CELL)
      if (!cells.has(key))
        cells.set(key, {
          x: (Math.floor(x / CELL) + 0.5) * CELL,
          z: (Math.floor(z / CELL) + 0.5) * CELL,
          at: [],
          tint: [],
        })
      const cell = cells.get(key)
      cell.at.push(x, height(x, z) + y, z, r() * 6.283)
      colour.set(r() < 0.7 ? k : [0xffb31d, 0xe75c20, 0xb4622a, 0xffcc38][Math.floor(r() * 4)])
      // Green trees drop yellow leaves.
      if (colour.g > colour.r * 0.8) colour.set(0xe0b030)
      colour.multiplyScalar(0.72 + r() * 0.36)
      cell.tint.push(...colour.toArray().map((v) => Math.min(255, v * 255)), 110 + r() * 145)
    }
  }
  const material = new T.MeshLambertMaterial({ side: T.DoubleSide })
  material.customProgramCacheKey = () => 'litter' + !!main
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { snow, night })
    shader.vertexShader =
      'attribute vec4 leaf,tint; varying vec3 vLeaf; varying vec2 vSpot; uniform float snow;\n' +
      shader.vertexShader
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
        .replace(
          '#include <begin_vertex>',
          `float size=.17*tint.a*(1.-.8*snow)*(1.-smoothstep(${SIGHT - 25}.,${SIGHT}.,distance(leaf.xyz,cameraPosition)));
vec3 transformed=leaf.xyz+size*vec3(cos(leaf.w)*position.x-sin(leaf.w)*position.z,position.y,sin(leaf.w)*position.x+cos(leaf.w)*position.z);
vLeaf=tint.rgb*(1.+position.y*.6); vSpot=leaf.xz;`,
        )
    shader.fragmentShader =
      'varying vec3 vLeaf; varying vec2 vSpot; uniform float night;\n' +
      lamplight +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          'diffuseColor.rgb=vLeaf;' + (main ? 'totalEmissiveRadiance+=vLeaf*lamplight(vSpot);' : ''),
        )
        .replace(
          '#include <normal_fragment_begin>',
          'vec3 normal=normalize(vNormal);\nvec3 nonPerturbedNormal=normal;',
        )
  }
  // A pointed leaf, curled a little at the stem and the tip.
  const shape = new T.Float32BufferAttribute([-0.9, 0.22, 0, -0.1, 0, 0.55, 1, 0.3, 0, -0.1, 0.05, -0.55], 3)
  for (const { x, z, at, tint } of cells.values()) {
    const geo = new T.InstancedBufferGeometry()
    geo.setAttribute('position', shape)
    geo.setIndex([0, 1, 2, 0, 2, 3])
    geo.setAttribute('leaf', new T.InstancedBufferAttribute(new Float32Array(at), 4))
    geo.setAttribute('tint', new T.InstancedBufferAttribute(new Uint8Array(tint), 4, true))
    geo.instanceCount = at.length / 4
    geo.boundingSphere = new T.Sphere(new T.Vector3(x, height(x, z), z), CELL * 0.71 + 4)
    const m = new T.Mesh(geo, material)
    m.receiveShadow = true
    m.visible = false
    scene.add(m)
    drifts.push({ m, x, z, main })
  }
}
// Leaves lie only near the player, in autumn, and not on Low quality.
export function rustle(x, z, quality) {
  const show = quality >= 1 && !bare.value
  for (const d of drifts)
    d.m.visible = show && !!d.main !== onWest && Math.hypot(d.x - x, d.z - z) < SIGHT + CELL * 0.71
}

const PRINTS = 320,
  AGE = 45
// Boot prints and tyre marks behind the player on snowy lawns. A fixed ring of marks is reused,
// and each fades with age or as its turn to be reused comes up.
export function footprints(scene) {
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 1, 1, 0, 1, 1, 0, -1, -1, 0, -1], 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  // Place and heading, then time, serial number and 1 for a tyre.
  const place = new T.InstancedBufferAttribute(new Float32Array(PRINTS * 4), 4),
    mark = new T.InstancedBufferAttribute(new Float32Array(PRINTS * 3), 3)
  geo.setAttribute('place', place)
  geo.setAttribute('mark', mark)
  geo.instanceCount = 0
  const clock = { value: new T.Vector2() }
  const boot = paint(
    64,
    (c) => {
      const sole = (k, dx, dy, grow) => {
        c.fillStyle = k
        c.beginPath()
        c.ellipse(32 + dx, 42 + dy, 19 + grow, 30 + grow, 0, 0, 7)
        c.ellipse(32 + dx, 100 + dy, 14 + grow, 17 + grow, 0, 0, 7)
        c.fill()
      }
      sole('#ffffffb0', 3, 4, 4)
      sole('#6f86ad', 0, 0, 0)
      sole('#8398bb', 2, 3, -4)
      c.fillStyle = '#6780a8'
      for (let y = 22; y < 112; y += 11) c.fillRect(20, y, 24, 4)
    },
    128,
  )
  const material = new T.MeshLambertMaterial({ map: boot, transparent: true, depthWrite: false })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { snow, clock })
    shader.vertexShader =
      'attribute vec4 place; attribute vec3 mark; uniform vec2 clock; varying vec2 vMark;\n' +
      shader.vertexShader
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
        .replace(
          '#include <begin_vertex>',
          `vec2 span=mark.z>0.?vec2(.045,.3):vec2(.1,.19);
vec2 q=position.xz*span; float s=sin(place.w),c=cos(place.w);
vec3 transformed=place.xyz+vec3(c*q.x+s*q.y,0.,c*q.y-s*q.x);
vMark=vec2(1.-max(smoothstep(.45,1.,(clock.x-mark.x)/${AGE}.),smoothstep(.75,1.,(clock.y-mark.y)/${PRINTS}.)),mark.z);`,
        )
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nmvPosition.xyz*=.994; gl_Position=projectionMatrix*mvPosition;',
        )
    shader.fragmentShader =
      'varying vec2 vMark; uniform float snow;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
if(vMark.y>0.) diffuseColor=vec4(.2,.27,.42,.75);
diffuseColor.a*=vMark.x*smoothstep(.3,.9,snow);`,
      )
  }
  const m = new T.Mesh(geo, material)
  m.frustumCulled = false
  m.receiveShadow = true
  scene.add(m)
  let serial = 0,
    since = 0,
    side = 1,
    west = false
  const snowy = (x, z) => {
    if (snow.value < 0.5) return false
    if (!onWest && LOCAL_ROOM && insideArena(x, z)) return true
    const field = surveys[onWest ? 1 : 0]
    return (
      field.at(x, z, WALK) < -0.1 &&
      field.at(x, z, STREET) < -0.5 &&
      field.at(x, z, YARD) < -0.1 &&
      (onWest || !onTrack(x, z))
    )
  }
  return (time, x, z, yaw, dist, riding, stride) => {
    clock.value.set(time, serial)
    if (west !== onWest) {
      west = onWest
      serial = 0
      geo.instanceCount = 0
    }
    m.visible = snow.value > 0 && serial > 0
    since += dist
    if (since < (riding ? 0.55 : stride)) return
    since = 0
    side = -side
    const off = riding ? 0 : side * 0.12,
      u = x + Math.cos(yaw) * off,
      v = z - Math.sin(yaw) * off
    if (!snowy(u, v)) return
    const i = serial % PRINTS,
      lift = !onWest && LOCAL_ROOM && insideArena(u, v) ? 0.07 : 0.015
    place.setXYZW(i, u, ground(u, v) + lift, v, yaw + (riding ? 0 : side * 0.12))
    mark.setXYZ(i, time, serial++, Number(riding))
    place.needsUpdate = mark.needsUpdate = true
    geo.instanceCount = Math.min(PRINTS, serial)
  }
}
