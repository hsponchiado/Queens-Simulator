// After dark: street lamps and their pools of light, rooms behind the windows, headlights and
// the floodlights of the stadium. Light is baked into a small map of each campus.
import * as T from 'three'
import { batch, paint } from './mesh.js'
import { frost } from './winter.js'
import { ground, onWest, segmentDistance } from './map.js'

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
const roomGlow = { value: new T.Color(0) }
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
// Even white light over a turned rectangle, fading out beyond its edges.
export function floodAt(west, x, z, u, v, { angle = 0, edge = 14, light = 1 } = {}) {
  const { size, n, pool } = campuses[Number(west)],
    c = Math.cos(angle),
    s = Math.sin(angle),
    r = angle ? Math.hypot(u, v) : 0
  visit(size, n, x, z, Math.max(r, u) + edge, Math.max(r, v) + edge, (o, a, b) => {
    const p = Math.abs((a - x) * c + (b - z) * s) - u,
      q = Math.abs((b - z) * c - (a - x) * s) - v,
      d = Math.hypot(Math.max(0, p), Math.max(0, q)) / edge
    if (d < 1) shine(pool, 2 * o + 1, (1 - d * d * (3 - 2 * d)) * light)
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
  // Against a low sun only a deeper colour still reads as lamplight.
  roomGlow.value.setRGB(
    ...[
      [0, 0, 0],
      [0, 0, 0],
      [0.95, 0.62, 0.32],
      [1, 1, 1],
    ][period],
  )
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
// A screen that brightens after dark, so that it reads from the far end of the field.
export function screenGlow(shader) {
  lampUniforms(shader)
  shader.fragmentShader =
    'uniform float lampGlow;\n' +
    shader.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\ndiffuseColor.rgb*=1.+.7*lampGlow;',
    )
}
// Lets a lit material catch the lamps around it.
export function lit(shader) {
  lampUniforms(shader)
  shader.fragmentShader =
    lamplight +
    shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
if(lampGlow>0.&&vViewPosition.z<160.) totalEmissiveRadiance+=diffuseColor.rgb*lampOn(cameraPosition-vViewPosition*mat3(viewMatrix),normalize(normal*mat3(viewMatrix)));`,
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

// Measure every pane of a batch of quads. Panes side by side look into the same room.
export function furnish(mesh, west) {
  const { position } = mesh.geometry.attributes,
    count = position.count,
    pane = new Float32Array(count * 4),
    seed = new Float32Array(count)
  const recent = [],
    quads = [],
    all = new Set()
  for (let i = 0; i < count; i += 4) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)],
      dx = position.getX(i + 1) - x,
      dz = position.getZ(i + 1) - z,
      w = Math.hypot(dx, dz) || 1,
      h = position.getY(i + 2) - y,
      c = dx / w,
      s = dz / w,
      from = x * c + z * s,
      off = z * c - x * s
    let room = recent.find(
      (r) =>
        Math.abs(r.y - y) + Math.abs(r.h - h) + Math.abs(r.off - off) < 0.1 &&
        Math.abs(r.c - c) + Math.abs(r.s - s) < 0.01 &&
        from - r.to < 0.6 &&
        r.from - from - w < 0.6 &&
        Math.max(r.to, from + w) - Math.min(r.from, from) < 5,
    )
    if (!room) {
      const noise = Math.sin(x * 12.99 + y * 37.7 + z * 78.23) * 43758.55
      room = { y, h, off, c, s, from, to: from + w, seed: noise - Math.floor(noise) }
      recent.unshift(room)
      recent.length = Math.min(recent.length, 4)
      all.add(room)
    }
    room.from = Math.min(room.from, from)
    room.to = Math.max(room.to, from + w)
    quads.push([room, from, w, h])
  }
  quads.forEach(([room, from, w, h], q) => {
    for (let k = 0; k < 4; k++) {
      const u = from + (k === 1 || k === 2 ? w : 0) - (room.from + room.to) / 2
      pane.set([u, k > 1 ? h : 0, room.to - room.from, h], (4 * q + k) * 4)
      // Skylights and window sills have no height and only glow.
      seed[4 * q + k] = h > 0.3 ? room.seed : -1
    }
  })
  // Lit rooms on the ground floor spill some light outside. The test is the one in roomAt().
  const { size, n, pool } = campuses[Number(west)]
  for (const { y, h, off, c, s, from, to, seed } of all) {
    if (h < 1 || (17.77 * seed + 0.17) % 1 > 0.7) continue
    const mid = (from + to) / 2,
      x = mid * c - (off + 1.3) * s,
      z = mid * s + (off + 1.3) * c,
      sill = y - (west ? 0 : ground(x, z))
    if (sill < -0.6 || sill > 2) continue
    visit(size, n, x, z, 6, 6, (o, a, b) => {
      const light = 0.2 * Math.exp(-((a - x) ** 2 + (b - z) ** 2) * 0.13)
      if (light > 0.003) shine(pool, 2 * o, light)
    })
  }
  mesh.geometry.setAttribute('pane', new T.BufferAttribute(pane, 4))
  mesh.geometry.setAttribute('seed', new T.BufferAttribute(seed, 1))
  return mesh
}
// A simple painted room behind each pane: walls in perspective, shelves or a picture at the back,
// a desk or a person near the window, and curtains or a blind.
const room = `
varying vec4 vPane; varying float vSeed; uniform vec3 roomGlow;
vec3 roomAt(vec3 look,float far){
  if(vSeed<0.) return vec3(.42,.27,.13);
  float floors=max(1.,floor(vPane.w/3.4+.5)),tall=vPane.w/floors,level=min(floor(vPane.y/tall),floors-1.);
  vec4 r=fract(vec4(7.13,17.77,41.31,93.7)*fract(vSeed+level*.371)+.17);
  vec3 tone=mix(vec3(1.,.42,.1),vec3(1.,.55,.21),r.x);
  if(r.x>.9) tone=vec3(.92,.72,.44);
  vec2 p=vec2(vPane.x,vPane.y-level*tall);
  float side=vPane.z*.5,soft=.004+far*.0016;
  if(r.y>.7){
    // Nobody home, or only a lamp left on in the corridor.
    float door=smoothstep(.5,.0,abs(p.x-side*.3))*step(.9,r.y);
    return tone*(.035+.2*door);
  }
  float detail=fine*smoothstep(70.,35.,far);
  vec3 plain=tone*.62;
  // A blind drawn part of the way down.
  float drop=r.z<.38?tall*(.25+r.w*.6):0.;
  float blind=smoothstep(-soft,soft,p.y-tall+drop)*step(.01,drop);
  vec3 shade=tone*(.5+.16*detail*step(.5,fract(p.y*5.)));
  if(detail<=0.) return mix(plain,shade,blind);
  float base=tall>2.4?0.:-.85,top=max(tall+.2,base+2.6),wide=side+.35+r.w*.8,deep=3.;
  float t=min(deep,min(((look.x>0.?wide:-wide)-p.x)/(abs(look.x)<.001?.001:look.x),((look.y>0.?top:base)-p.y)/(abs(look.y)<.001?.001:look.y)));
  vec2 q=p+look.xy*t;
  float high=q.y-base;
  vec3 c=tone*(.95-.05*dot(q-vec2(0.,top),q-vec2(0.,top))*.5);
  if(t<deep) c*=q.y>top-.02?.92:q.y<base+.02?.45:.72;
  else if(r.w<.45){
    // Shelves with books in the three colours.
    float n=floor(q.x*7.),book=fract(sin(n*12.9+floor(high/.42)*78.2+vSeed*40.)*4375.8);
    float shelf=smoothstep(.06,.02,fract(high/.42));
    vec3 cover=book<.3?vec3(.42,.08,.05):book<.55?vec3(.05,.09,.2):book<.8?vec3(.5,.29,.06):vec3(.38,.3,.2);
    float on=step(fract(high/.42),.55+.4*book)*step(high,2.1)*step(.2,high);
    c=mix(c,tone*mix(cover*1.5,vec3(.25),shelf),max(on,shelf*step(high,2.2))*.85);
  }else if(r.w<.75){
    vec2 f=abs(vec2(q.x-side*.2,high-1.6))-vec2(.55,.36);
    float edge=max(f.x,f.y);
    c=mix(c,edge>-.07?tone*.2:mix(vec3(.2,.3,.36),vec3(.7,.5,.2),r.z)*.8,smoothstep(soft,-soft,edge));
  }
  // Silhouettes a step behind the glass.
  vec2 s=p+look.xy*.9;
  float up=s.y-base,x=s.x-side*(r.x-.5)*.8,shape=9.;
  if(r.z>.5){
    // A desk with a screen, and a plant beside it.
    shape=max(abs(x)-.75,abs(up-.72)-.04);
    shape=min(shape,max(abs(abs(x)-.68)-.04,up-.7));
    shape=min(shape,max(abs(x+.2)-.27,abs(up-1.06)-.18));
    shape=min(shape,length(vec2(x-.55,up-1.))-.17);
  }
  if(r.w>.62){
    // Someone at the desk or on their feet.
    float at=x-.42+.1*r.z,size=r.z>.5?1.22:1.55;
    shape=min(shape,length(vec2(at,up-size))-.15);
    shape=min(shape,max(length(vec2(at,(up-size+.62)*.62))-.27,up-size+.15));
    if(r.z<=.5) shape=min(shape,max(abs(abs(at)-.1)-.08,up-.8));
  }
  c=mix(c,tone*vec3(.12,.13,.17),smoothstep(soft,-soft,shape));
  // Curtains on some of the windows.
  if(r.z>.72&&side>.5){
    float hang=side*.74-.07*sin(p.y*1.3),in1=smoothstep(-soft,soft,abs(p.x)-hang);
    vec3 cloth=r.y<.25?vec3(.5,.1,.07):r.y<.5?vec3(.55,.36,.14):vec3(.16,.2,.32);
    c=mix(c,cloth*(.62+.2*sin(p.x*42.)),in1);
  }
  return mix(plain,mix(c,shade,blind),detail);
}
`
// amount is a GLSL expression, 1 on the panes. Runs before glassy(), which declares fine.
export function rooms(shader, amount = '1.') {
  shader.uniforms.roomGlow = roomGlow
  shader.vertexShader =
    'attribute vec4 pane; attribute float seed; varying vec4 vPane; varying float vSeed;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPane=pane; vSeed=seed;')
  shader.fragmentShader =
    room +
    shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
if(roomGlow.r>0.){
  float glass=${amount};
  if(glass>0.){
    vec3 out3=normalize(normal*mat3(viewMatrix)),ray=-vViewPosition*mat3(viewMatrix);
    float far=length(ray);
    ray/=far;
    vec3 look=vec3(dot(ray,normalize(vec3(out3.z,0.,-out3.x)+1e-5)),ray.y,max(-dot(ray,out3),.22));
    totalEmissiveRadiance+=roomAt(look/look.z,far)*glass*roomGlow;
  }
}`,
    )
}

// Lights for moving cars, drawn as one glowing layer over them and over the road ahead.
export function carLights(scene, count) {
  const b = batch(),
    // The left half of the texture is plain white and the right half is the beam.
    dot = [0.1, 0.5]
  const patch = (pts, k, uv = pts.map(() => dot)) => b.face(pts, k, uv)
  for (const s of [-0.62, 0.62]) {
    patch(
      [
        [2.215, 0.58, s - 0.19],
        [2.215, 0.58, s + 0.19],
        [2.215, 0.79, s + 0.19],
        [2.215, 0.79, s - 0.19],
      ],
      0xffe6b4,
    )
    patch(
      [
        [-2.29, 0.62, s - 0.2],
        [-2.29, 0.62, s + 0.2],
        [-2.29, 0.82, s + 0.2],
        [-2.29, 0.82, s - 0.2],
      ],
      0xff2a14,
    )
  }
  const beam = (from, to, w, k) =>
    patch(
      [
        [from, 0.07, -w],
        [to, 0.07, -w],
        [to, 0.07, w],
        [from, 0.07, w],
      ],
      k,
      [
        [0.53, 0],
        [1, 0],
        [1, 1],
        [0.53, 1],
      ],
    )
  beam(2, 17, 3.8, 0xffe2b4)
  beam(-2, -5.5, 1.6, 0x8a1208)
  const map = paint(
    128,
    (c) => {
      const p = c.createImageData(128, 64)
      for (let j = 0; j < 64; j++)
        for (let i = 0; i < 128; i++) {
          // Two overlapping cones that widen and fade with distance.
          const t = Math.max(0, (i - 68) / 59),
            v = (j - 31.5) / 32,
            wide = 0.13 + 0.42 * t,
            cone = (s) => Math.exp(-(((v - s * (0.2 + 0.08 * t)) / wide) ** 2) * 2),
            edge = Math.max(0, 1 - v * v) * Math.min(1, t * 9) * (1 - t) ** 1.4,
            k = i < 64 ? 255 : 205 * Math.min(1, cone(-1) + cone(1)) * edge
          p.data.set([k, k, k, 255], 4 * (j * 128 + i))
        }
      c.putImageData(p, 0, 0)
    },
    64,
  )
  map.generateMipmaps = false
  map.minFilter = T.LinearFilter
  const { geometry } = b.mesh(new T.Group())
  const material = new T.MeshBasicMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    // Added light must fade out in the fog instead of adding its colour.
    onBeforeCompile(shader) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nmvPosition.xyz*=.992; gl_Position=projectionMatrix*mvPosition;',
      )
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <fog_fragment>',
        'float hazeDeep=fogDensity*length(vHaze); gl_FragColor.rgb*=exp(-hazeDeep*hazeDeep*hazeDeep);',
      )
    },
  })
  const m = new T.InstancedMesh(geometry, material, count)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled = false
  m.count = 0
  scene.add(m)
  return {
    set: (i, matrix) => m.setMatrixAt(i, matrix),
    show(n) {
      m.visible = shared.lampGlow.value > 0 && n > 0
      m.count = n
      m.instanceMatrix.needsUpdate = m.visible
      material.color.setScalar(Math.sqrt(shared.lampGlow.value))
    },
  }
}
