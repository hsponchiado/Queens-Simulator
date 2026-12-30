// After dark: street lamps and their pools of light, baked into a small map of each campus.
import * as T from 'three'
import { batch } from './mesh.js'
import { frost } from './winter.js'
import { onWest, segmentDistance } from './map.js'

const REACH = 20,
  FAR = 30
// lampMap holds the square root of the warm lamplight (red) and the floodlight (green) on the ground.
// lampNear holds the lantern nearest to each spot: x, height, z and 1.
const shared = {
  lampMap: { value: null },
  lampNear: { value: null },
  lampSize: { value: 1 },
  lampGlow: { value: 0 },
}
function field(size, n = 1024, m = 512) {
  const texture = (data, n, format, type, filter) => {
    const t = new T.DataTexture(data, n, n, format, type)
    t.magFilter = t.minFilter = filter
    return t
  }
  const near = new Float32Array(m * m * 4),
    pool = new Uint8Array(n * n * 2)
  return {
    size,
    n,
    m,
    near,
    pool,
    stale: true,
    map: texture(pool, n, T.RGFormat, T.UnsignedByteType, T.LinearFilter),
    nearMap: texture(near, m, T.RGBAFormat, T.FloatType, T.NearestFilter),
  }
}
const campuses = [field(1200), field(704)]
// Visit the cells of an n by n grid within reach of a box.
function visit(size, n, x, z, u, v, fn) {
  const from = (a) => Math.max(0, Math.floor((a / size + 0.5) * n)),
    to = (a) => Math.min(n - 1, Math.ceil((a / size + 0.5) * n)),
    point = (i) => ((i + 0.5) / n - 0.5) * size
  for (let j = from(z - v); j <= to(z + v); j++)
    for (let i = from(x - u); i <= to(x + u); i++) fn(j * n + i, point(i), point(j))
}
function shine(pool, o, light) {
  pool[o] = Math.min(255, Math.round(Math.sqrt((pool[o] / 255) ** 2 + light) * 255))
}
// Register a lantern at height y whose post is that high. It lights the ground and whatever stands near it.
export function lampAt(west, x, y, z, high = 4.2) {
  const { size, n, m, near, pool } = campuses[Number(west)]
  visit(size, n, x, z, REACH, REACH, (o, a, b) => {
    const q = (a - x) ** 2 + (b - z) ** 2
    if (q >= REACH * REACH) return
    const d = Math.sqrt(q)
    const light = 0.8 * Math.exp((-q * 0.36) / high) + 0.2 * Math.exp(-d * 0.17)
    shine(pool, 2 * o, light * Math.min(1, (REACH - d) / 6))
  })
  visit(size, m, x, z, FAR, FAR, (o, a, b) => {
    o *= 4
    if (near[o + 3] && (a - x) ** 2 + (b - z) ** 2 >= (a - near[o]) ** 2 + (b - near[o + 2]) ** 2) return
    near[o] = x
    near[o + 1] = y
    near[o + 2] = z
    near[o + 3] = 1
  })
}

// Distance to the nearest lantern, or Infinity when none is close.
function toLamp(west, x, z) {
  const { size, m, near } = campuses[Number(west)],
    cell = (a) => Math.max(0, Math.min(m - 1, Math.floor((a / size + 0.5) * m))),
    o = 4 * (cell(z) * m + cell(x))
  return near[o + 3] ? Math.hypot(near[o] - x, near[o + 2] - z) : Infinity
}
// True within a step of a lamp post, for the people walking around.
export const atPost = (west, x, z) => toLamp(west, x, z) < 0.55

// Whatever is painted in the pale colour of a lantern glows after dark.
export function lantern(shader) {
  frost(shader)
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\nif(vColor.r>.9) totalEmissiveRadiance+=vec3(1.05,vColor.g*.77,vColor.b*.48)*min(1.,lampGlow*2.5);',
  )
}
// Outlines to line with lamps, such as those of car parks.
export const rim = (rings) => rings.map((p) => [1, [...p, p[0]]])
// Lamps along every street and path of a campus, wherever there is room beside it.
export function streetLamps(scene, west, roads, { height, clear }) {
  const posts = [],
    CELL = 20,
    cells = new Map()
  // Look up the streets around a spot by square.
  for (const [w, p] of roads)
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]],
        m = w / 2 + 2,
        [x0, x1, z0, z1] = [
          Math.min(a[0], b[0]) - m,
          Math.max(a[0], b[0]) + m,
          Math.min(a[1], b[1]) - m,
          Math.max(a[1], b[1]) + m,
        ].map((v) => Math.floor(v / CELL))
      for (let u = x0; u <= x1; u++)
        for (let v = z0; v <= z1; v++) {
          const key = u * 1000 + v
          if (!cells.has(key)) cells.set(key, [])
          cells.get(key).push([w / 2 + (w < 6 ? 0.3 : west ? 1.75 : 0.7), a, b])
        }
    }
  const edge = campuses[Number(west)].size / 2 - 5
  const open = (x, z) =>
    Math.max(Math.abs(x), Math.abs(z)) < edge &&
    (cells.get(Math.floor(x / CELL) * 1000 + Math.floor(z / CELL)) || []).every(
      ([gap, a, b]) => segmentDistance(x, z, a, b) > gap,
    ) &&
    [0, 1, 2, 3].every((i) => clear(x + 0.7 * Math.cos(i * 1.571), z + 0.7 * Math.sin(i * 1.571)))
  // Paths come first: their lamps also light the street beside them.
  for (const street of [false, true])
    for (const [w, p] of roads) {
      if (w >= 6 !== street) continue
      let next = 7,
        side = 1
      for (let i = 1; i < p.length; i++) {
        const [x, z] = p[i - 1],
          dx = p[i][0] - x,
          dz = p[i][1] - z,
          length = Math.hypot(dx, dz) || 1
        for (; next < length; next += street ? 27 : 21) {
          search: for (const slip of [0, 3, -3, 6])
            for (const out of street ? [0.95, 1.95, 3.4] : [0.5, 0.9])
              for (const s of [side, -side]) {
                const o = (s * (w / 2 + out)) / length,
                  t = (next + slip) / length,
                  u = x + dx * t - dz * o,
                  v = z + dz * t + dx * o
                if (toLamp(west, u, v) < 15 || !open(u, v)) continue
                const size = street ? 1.34 : 1,
                  y = height(u, v)
                lampAt(west, u, y + 4.1 * size, v, 4.1 * size)
                posts.push([u, v, y, size])
                side = -side
                break search
              }
        }
        next -= length
      }
    }
  const { rod, mesh } = batch(),
    iron = 0x293241
  rod(0, -0.15, 0, 0.17, 0.8, iron, 0.1, 6)
  rod(0, 0.65, 0, 0.075, 3.2, iron, 0.055, 6)
  rod(0, 3.83, 0, 0.12, 0.09, iron, 0.2, 6)
  rod(0, 3.9, 0, 0.17, 0.46, 0xffefcf, 0.27, 6)
  rod(0, 4.36, 0, 0.35, 0.26, iron, 0.04, 6)
  const one = mesh(new T.Group(), null, { onBeforeCompile: lantern })
  const all = new T.InstancedMesh(one.geometry, one.material, posts.length)
  all.frustumCulled = false
  all.castShadow = all.receiveShadow = true
  scene.add(all)
  let u, v
  const o = new T.Object3D()
  // Draw the posts that stand out of the fog. Refreshed every few steps.
  campuses[Number(west)].follow = (x, z) => {
    if (Math.hypot(x - u, z - v) < 10) return
    u = x
    v = z
    all.count = 0
    for (const [a, b, y, size] of posts) {
      if (Math.hypot(a - x, b - z) > 270) continue
      o.position.set(a, y, b)
      o.scale.setScalar(size)
      o.updateMatrix()
      all.setMatrixAt(all.count++, o.matrix)
    }
    all.instanceMatrix.needsUpdate = true
  }
  return posts
}
export const lampPosts = (x, z) => campuses[Number(onWest)].follow(x, z)
// Set the lights for the time of day on the campus the player is on.
export function nightfall(period) {
  const here = campuses[Number(onWest)]
  // Upload whatever was registered since the last visit.
  if (here.stale) here.map.needsUpdate = here.nearMap.needsUpdate = true
  here.stale = false
  shared.lampMap.value = here.map
  shared.lampNear.value = here.nearMap
  shared.lampSize.value = here.size
  shared.lampGlow.value = [0, 0, 0.4, 1][period]
}

// lamplight(): light on the ground. lampOn(): light on anything else, from the side of the nearest lamp.
// Shaders that use them need lampUniforms().
export const lamplight = `
#ifndef LAMPS
#define LAMPS
uniform sampler2D lampMap; uniform highp sampler2D lampNear; uniform float lampSize,lampGlow;
const vec3 LAMP=vec3(1.1,.66,.27),FLOOD=vec3(.82,.86,.86);
vec3 lamplight(vec2 p){
  if(lampGlow<=0.) return vec3(0.);
  vec2 s=texture2D(lampMap,p/lampSize+.5).rg;
  return (LAMP*s.r*s.r+FLOOD*s.g*s.g)*lampGlow;
}
vec4 nearestLamp(vec2 p){
  ivec2 n=textureSize(lampNear,0);
  return texelFetch(lampNear,clamp(ivec2((p/lampSize+.5)*float(n.x)),ivec2(0),n-1),0);
}
vec3 lampOn(vec3 at,vec3 up){
  vec2 s=texture2D(lampMap,at.xz/lampSize+.5).rg;
  s*=s;
  vec3 light=FLOOD*s.g*(.42+.4*max(up.y,0.)+.32*abs(up.x))*smoothstep(26.,8.,at.y);
  if(s.r>.002){
    vec4 lamp=nearestLamp(at.xz);
    vec3 to=lamp.w>0.?lamp.xyz-at:vec3(0.,1.,0.);
    light+=LAMP*s.r*(.3+.8*max(dot(up,normalize(to)),0.))*exp(-.45*max(-to.y-.4,0.));
  }
  return light*lampGlow;
}
#endif
`
export const lampUniforms = (shader) => Object.assign(shader.uniforms, shared)

// Lets a lit material catch the lamps around it.
export function lit(shader) {
  lampUniforms(shader)
  shader.fragmentShader =
    lamplight +
    shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
if(lampGlow>0.) totalEmissiveRadiance+=diffuseColor.rgb*lampOn(cameraPosition-vViewPosition*mat3(viewMatrix),normalize(normal*mat3(viewMatrix)));`,
    )
}

// The same for leaves, worked out at the corners of each card to save time where many overlap.
export function litLeaves(shader) {
  lampUniforms(shader)
  shader.vertexShader =
    lamplight +
    'varying vec3 vLamp;\n' +
    shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
vLamp=lampGlow>0.?lampOn((modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz,normalize(transformedNormal*mat3(viewMatrix))):vec3(0.);`,
    )
  shader.fragmentShader =
    'varying vec3 vLamp;\n' +
    shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      'totalEmissiveRadiance+=diffuseColor.rgb*vLamp;',
    )
}
